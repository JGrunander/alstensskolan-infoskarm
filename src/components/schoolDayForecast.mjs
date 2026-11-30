// One complete school-day forecast, in Stockholm wall-clock time.
// Temperature samples include both endpoints; no nighttime hours enter the range.
const labels = {0:'Soligt',1:'Mestadels klart',2:'Delvis molnigt',3:'Mulet',45:'Dimma',48:'Frostdimma',51:'Duggregn',53:'Duggregn',55:'Duggregn',56:'Underkylt regn',57:'Underkylt regn',61:'Regn',63:'Regn',65:'Regn',66:'Underkylt regn',67:'Underkylt regn',71:'Lätt snö',73:'Snöfall',75:'Snöfall',77:'Snökorn',80:'Regnskurar',81:'Regnskurar',82:'Regnskurar',85:'Snöbyar',86:'Snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel',1001:'Snöblandat regn'};
const rainCodes = new Set([51,53,55,61,63,65,80,81,82]);
const summaryLabel = code => rainCodes.has(code) ? 'Regn' : labels[code];
const wet = code => code >= 51;
const mode = rows => {
  const counts = new Map();
  for (const row of rows) counts.set(row.weatherCode, (counts.get(row.weatherCode) ?? 0) + 1);
  return [...counts].sort((a,b)=>b[1]-a[1])[0][0];
};
export function summarizeSchoolDay(rows, date) {
  const hours = Array.from({length:10},(_,i)=>date+'T'+String(i+8).padStart(2,'0')+':00');
  const selected = hours.map(time => {
    const matches = rows.filter(row=>row.time?.slice(0,16)===time);
    if (matches.length!==1) throw Error('Ofullständig prognos för imorgon 08–17');
    const row=matches[0];
    if (![row.temperature,row.feelsLike].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=-100&&n<=80) || labels[row.weatherCode]===undefined)
      throw Error('Ogiltig prognos för imorgon 08–17');
    return row;
  });
  const wetRows = selected.filter(row => wet(row.weatherCode));
  const groups = new Map();
  for (const [index, row] of selected.entries()) {
    if (!wet(row.weatherCode)) continue;
    const label = summaryLabel(row.weatherCode);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push({...row, hour: index + 8});
  }
  const priority = rows => {
    const code = rows[0].weatherCode;
    if ([95,96,99].includes(code)) return 4;
    if ([56,57,66,67].includes(code)) return 3;
    if ([71,73,75,77,85,86,1001].includes(code)) return 2;
    return 1;
  };
  const ranked = [...groups.values()].sort((a,b) => priority(b)-priority(a) || b.length-a.length);
  const representative = mode(ranked[0] ?? selected);
  const code = rainCodes.has(representative) ? 63 : representative;
  // Summarize each half from its own source hours: 08–11 and 12–17.
  const summarizePeriod = (periodRows, previousRows = []) => {
    const wetPeriod = periodRows.filter(row => wet(row.weatherCode));
    if (wetPeriod.length) {
      const kinds = [...new Set(wetPeriod.map(row => summaryLabel(row.weatherCode)))];
      // Preserve every precipitation type; dangerous weather goes first.
      kinds.sort((a,b) => priority(wetPeriod.filter(row => summaryLabel(row.weatherCode) === b))
        - priority(wetPeriod.filter(row => summaryLabel(row.weatherCode) === a)));
      if (wetPeriod.every(row => rainCodes.has(row.weatherCode))) {
        const continuousRain = wetPeriod.length === periodRows.length
          && wetPeriod.every(row => [61,63,65].includes(row.weatherCode));
        if (continuousRain) return 'Ihållande regn';
        if (wetPeriod.length < periodRows.length
          || wetPeriod.some(row => [80,81,82].includes(row.weatherCode))) return 'Regn till och från';
        return 'Duggregn';
      }
      const weather = kinds.join(' och ');
      return wetPeriod.length < periodRows.length ? weather + ', annars uppehåll' : weather;
    }
    // Once precipitation ends, dryness takes precedence over cloud cover.
    if (wetRows.length) return 'Uppehåll';
    const cloudy = row => [2,3].includes(row.weatherCode);
    const clear = row => [0,1].includes(row.weatherCode);
    // Require two final clear hours, plus cloudier weather earlier in this
    // period or the preceding morning; a single clear sample is insufficient.
    if (periodRows.slice(-2).every(clear)
      && (periodRows.some(cloudy) || previousRows.slice(-2).some(cloudy))) return 'Klarnar upp';
    return labels[mode(periodRows)];
  };
  const morningRows = selected.slice(0,4);
  const afternoonRows = selected.slice(4);
  const morning = summarizePeriod(morningRows);
  const afternoon = summarizePeriod(afternoonRows, morningRows);
  const periodDescription = morning === afternoon
    ? (morning.includes('annars uppehåll') ? morning : morning + ' hela dagen')
    : 'Förmiddag: ' + morning + '\nEftermiddag: ' + afternoon;
  const temps=selected.map(row=>row.temperature), feels=selected.map(row=>row.feelsLike);
  const average = values => Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return {temperature:average(temps),feelsLike:average(feels),weatherCode:code,
    temperatureMin:Math.round(Math.min(...temps)),temperatureMax:Math.round(Math.max(...temps)),
    feelsLikeMin:Math.round(Math.min(...feels)),feelsLikeMax:Math.round(Math.max(...feels)),
    period:'08–17',periodDate:date,
    periodDescription};
}
