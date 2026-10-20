const MINUTE = 60000;
const QUARTER = 15 * MINUTE;
const HOUR = 60 * MINUTE;
export const MAX_AGE_MS = 20 * MINUTE;
const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const unknown = text => ({ text, kind: 'unknown', icon: null });
const typeOf = slot => slot.snowCm > 0 ? (slot.rainMm > 0 ? 'mixed' : 'snow') : 'rain';
const names = { rain: 'Regn', snow: 'Snö', mixed: 'Regn/snö' };
const icons = { rain: '16_regn', snow: '23_snofall', mixed: '28_snoblandat_regn' };

/** Open-Meteo UNIX times mark the END of each preceding 15-minute accumulation. */
export function parseQuarterForecast(json, receivedAtMs) {
  const d = json?.minutely_15;
  if (!Array.isArray(d?.time) || !d.time.length ||
      !['precipitation', 'rain', 'snowfall'].every(k => Array.isArray(d[k]) && d[k].length === d.time.length)) {
    throw new Error('Ofullständig nederbördsprognos');
  }
  const slots = d.time.map((t, i) => {
    if (!valid(t) || !valid(d.precipitation[i]) || !valid(d.rain[i]) || !valid(d.snowfall[i])) {
      throw new Error('Ogiltigt prognosvärde');
    }
    return { startMs: t * 1000 - QUARTER, endMs: t * 1000,
      precipMm: d.precipitation[i], rainMm: d.rain[i], snowCm: d.snowfall[i] };
  });
  for (let i = 1; i < slots.length; i++) {
    if (slots[i].startMs !== slots[i - 1].endMs) throw new Error('Lucka eller dubbla prognostider');
  }
  return { source: 'open-meteo', receivedAtMs, slots };
}

/** YR's hourly summary is kept hourly. Never invent quarter-hour timing. */
export function parseYrForecast(json, receivedAtMs) {
  const entries = json?.properties?.timeseries;
  if (!Array.isArray(entries)) throw new Error('YR saknar tidsserie');
  // Only accept an hour already begun and ending in the future, not an old first row.
  const candidates = entries.map(entry => ({ entry, startMs: Date.parse(entry.time) }))
    .filter(x => Number.isFinite(x.startMs) && x.startMs <= receivedAtMs && x.startMs + HOUR > receivedAtMs)
    .sort((a, b) => b.startMs - a.startMs);
  const selected = candidates[0];
  const hour = selected?.entry?.data?.next_1_hours;
  const mm = hour?.details?.precipitation_amount;
  const symbol = hour?.summary?.symbol_code;
  if (!valid(mm) || typeof symbol !== 'string') throw new Error('YR saknar giltig timprognos');
  return { source: 'yr-hourly', receivedAtMs, startMs: selected.startMs,
    endMs: selected.startMs + HOUR, precipMm: mm,
    kind: symbol.includes('sleet') ? 'mixed' : symbol.includes('snow') ? 'snow' : 'rain' };
}

/** Pure clock-based display: valid coverage and freshness are rechecked every minute. */
export function describeForecast(data, nowMs) {
  if (!data) return unknown('Prognos saknas');
  if (!valid(data.receivedAtMs) || data.receivedAtMs > nowMs + MINUTE || nowMs - data.receivedAtMs > MAX_AGE_MS) {
    return unknown('Prognos inaktuell');
  }
  if (data.source === 'yr-hourly') {
    if (!(data.startMs <= nowMs && data.endMs > nowMs)) return unknown('Prognos inaktuell');
    // Do not claim that a partly elapsed hour covers the NEXT full hour.
    return data.precipMm > 0
      ? { text: `${names[data.kind]} i timprognosen`, kind: data.kind, icon: icons[data.kind] }
      : { text: 'Uppehåll i timprognosen', kind: 'none', icon: null };
  }
  const horizon = nowMs + HOUR;
  if (!Array.isArray(data.slots)) return unknown('Prognos saknas');
  const slots = data.slots.filter(s => s && s.endMs > nowMs && s.startMs < horizon);
  if (!slots.length || slots[0].startMs > nowMs || slots.at(-1).endMs < horizon) {
    return unknown('Prognos saknas');
  }
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (!valid(s.precipMm) || !valid(s.rainMm) || !valid(s.snowCm) ||
        (i && s.startMs !== slots[i - 1].endMs)) return unknown('Prognos saknas');
  }
  const wet = slots.filter(s => s.precipMm > 0);
  if (!wet.length) return { text: 'Uppehåll nästa timme', kind: 'none', icon: null };
  const first = wet[0];
  const kind = typeOf(first);
  const label = names[kind];
  // A model interval is not evidence that rain is observed "right now".
  // Give a window until the END of the first wet interval, not an exact start minute.
  if (first.startMs > nowMs) {
    const minutes = Math.min(60, Math.max(15, Math.ceil((first.endMs - nowMs) / QUARTER) * 15));
    return { text: `${label} väntas inom ca ${minutes} min`, kind, icon: icons[kind] };
  }
  const hasBreak = slots.some(s => s.precipMm === 0);
  const changesType = wet.some(s => typeOf(s) !== kind);
  const displayKind = changesType ? 'mixed' : kind;
  return { text: `${names[displayKind]}${hasBreak ? ' i perioder' : ''} nästa timme`,
    kind: displayKind, icon: icons[displayKind] };
}
