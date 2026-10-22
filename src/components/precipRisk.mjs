export const HOUR_MS = 3600000;
export const MAX_AGE_MS = 1200000;
export const SCHOOL_LOCATION = Object.freeze({ latitude: 59.3293, longitude: 17.9504 });
const number = n => typeof n === 'number' && Number.isFinite(n);
const amount = n => number(n) && n >= 0;
const probability = n => number(n) && n >= 0 && n <= 100;
export function riskUrl(location = SCHOOL_LOCATION) {
  const {latitude, longitude} = location;
  if (!number(latitude) || Math.abs(latitude)>90 || !number(longitude) || Math.abs(longitude)>180) throw new Error('Ogiltig position');
  return `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=precipitation_probability,precipitation,rain,showers,snowfall,weather_code&timeformat=unixtime&timezone=UTC&past_hours=1&forecast_hours=6`;
}
export function parseRisk(json, receivedAtMs, location = SCHOOL_LOCATION) {
  const h = json?.hourly;
  if (!number(receivedAtMs) || !Array.isArray(h?.time) || !h.time.length) throw new Error('Prognos saknas');
  // Probability is required; type fields may be absent without hiding a valid probability.
  if (json.hourly_units?.precipitation_probability !== '%' || json.hourly_units?.time !== 'unixtime') throw new Error('Fel enhet');
  if (!Array.isArray(h.precipitation_probability) || h.precipitation_probability.length !== h.time.length) throw new Error('Risk saknas');
  const typeField = (key, unit) => Array.isArray(h[key]) && h[key].length === h.time.length && json.hourly_units?.[key] === unit ? h[key] : [];
  const rain = typeField('rain', 'mm'), showers = typeField('showers', 'mm');
  const snow = typeField('snowfall', 'cm'), codes = typeField('weather_code', 'wmo code');
  const slots = h.time.map((time, i) => {
    if (!number(time)) throw new Error('Ogiltig tid');
    return {startMs: time*1000-HOUR_MS, endMs: time*1000, probability: h.precipitation_probability[i],
      rain: rain[i], showers: showers[i], snow: snow[i], code: codes[i]};
  });
  for(let i=1;i<slots.length;i++) if(slots[i].startMs!==slots[i-1].endMs) throw new Error('Prognoslucka');
  return {version: 1, source: 'open-meteo-hourly', receivedAtMs, location: {...location}, slots};
}
export function kindFor(slot) {
  // Hourly codes are instant conditions at the end timestamp, not a probability by type.
  if ([96,99].includes(slot.code)) return 'hail';
  const rain = (amount(slot.rain) ? slot.rain : 0) + (amount(slot.showers) ? slot.showers : 0);
  if(amount(slot.snow) && slot.snow>0) return rain>0 ? 'mixed' : 'snow';
  if(rain>0) return 'rain';
  if([71,73,75,77,85,86].includes(slot.code)) return 'snow';
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(slot.code)) return 'rain';
  return 'generic';
}
const missing = (text='Prognos saknas') => ({percent:null,kind:'unknown',text,basis:'',detail:text});
export function describeRisk(data, nowMs, location = SCHOOL_LOCATION) {
  if (!data || !number(nowMs)) return missing();
  if(data.version!==1 || data.source!=='open-meteo-hourly' || data.location?.latitude!==location.latitude || data.location?.longitude!==location.longitude) return missing();
  if(!number(data.receivedAtMs) || data.receivedAtMs>nowMs+60000 || nowMs-data.receivedAtMs>MAX_AGE_MS) return missing('Prognos inaktuell');
  if(!Array.isArray(data.slots)) return missing();
  const horizon=nowMs+HOUR_MS;
  const slots=data.slots.filter(s=>s && s.endMs>nowMs && s.startMs<horizon);
  if(!slots.length || slots[0].startMs>nowMs || slots.at(-1).endMs<horizon) return missing();
  for(let i=0;i<slots.length;i++) {
    const s=slots[i];
    if(!number(s.startMs)||!number(s.endMs)||s.endMs-s.startMs!==HOUR_MS||!probability(s.probability)||(i&&s.startMs!==slots[i-1].endMs)) return missing();
  }
  const maximum=Math.max(...slots.map(s=>s.probability));
  // A zero-risk hour must not supply the type for another hour with positive risk.
  const kinds=new Set(slots.filter(s=>s.probability>0).map(kindFor));
  // Only merge rain and snow into mixed; no invented hail from generic thunder.
  const kind=maximum===0 ? 'none' : kinds.has('hail') ? 'hail' : kinds.has('mixed') || (kinds.has('rain')&&kinds.has('snow')) ? 'mixed' : kinds.has('snow') ? 'snow' : kinds.has('rain') ? 'rain' : 'generic';
  const labels={rain:'Regn',hail:'Hagel möjligt',snow:'Snö',mixed:'Regn/snö',none:'Mycket låg risk',generic:'Nederbörd'};
  return {percent: maximum>0 && maximum<1 ? '<1' : Math.round(maximum),kind,text:labels[kind],basis:'Högsta timrisk',
    detail:'Högsta nederbördsrisken i hela prognostimmar som överlappar kommande 60 minuter. Avser mer än 0,1 mm nederbörd totalt, inte sannolikheten för en viss nederbördstyp. Typen är en separat modellprognos. Ingen exakt sannolikhet för ett rullande 60-minutersintervall.'};
}
