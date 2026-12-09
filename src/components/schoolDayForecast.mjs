// One complete school-day forecast, in Stockholm wall-clock time.
// Temperature samples include both endpoints; no nighttime hours enter the range.
const labels = {0:'Soligt',1:'Mestadels klart',2:'Delvis molnigt',3:'Mulet',45:'Dimma',48:'Frostdimma',51:'Duggregn',53:'Duggregn',55:'Duggregn',56:'Underkylt regn',57:'Underkylt regn',61:'Regn',63:'Regn',65:'Regn',66:'Underkylt regn',67:'Underkylt regn',71:'Lätt snö',73:'Snöfall',75:'Snöfall',77:'Snökorn',80:'Regnskurar',81:'Regnskurar',82:'Regnskurar',85:'Snöbyar',86:'Snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel',1001:'Snöblandat regn'};
const rainCodes = new Set([51,53,55,61,63,65,80,81,82]);
const summaryLabel = code => rainCodes.has(code) ? 'Regn' : labels[code];
const wet = code => code >= 51;
const drizzleCodes = new Set([51,53,55]);
const showerCodes = new Set([80,81,82]);
const periodLabel = code => drizzleCodes.has(code) ? 'Duggregn'
  : showerCodes.has(code) ? 'Regnskurar'
  : [71,73,75].includes(code) ? 'Snöfall' : labels[code];
const mode = rows => {
  const counts = new Map();
  for (const row of rows) counts.set(row.weatherCode, (counts.get(row.weatherCode) ?? 0) + 1);
  return [...counts].sort((a,b)=>b[1]-a[1])[0][0];
};
export function summarizeSchoolDay(rows, date) {
  const hours = Array.from({length:12},(_,i)=>date+'T'+String(i+7).padStart(2,'0')+':00');
  const selected = hours.map(time => {
    const matches = rows.filter(row=>row.time?.slice(0,16)===time);
    if (matches.length!==1) throw Error('Ofullständig prognos för imorgon 07–18');
    const row=matches[0];
    if (![row.temperature,row.feelsLike].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=-100&&n<=80) || labels[row.weatherCode]===undefined)
      throw Error('Ogiltig prognos för imorgon 07–18');
    return row;
  });
  // Precipitation codes describe the hour ending at their timestamp.
  // Cloud and fog codes describe conditions at the timestamp itself.
  const intervals = selected.slice(0,-1).map((start,index) => {
    const end = selected[index+1];
    const code = end.precipitationCode ?? end.weatherCode;
    return {weatherCode: wet(code) ? code : wet(start.weatherCode) ? 3 : start.weatherCode};
  });
  const wetRows = intervals.filter(row => wet(row.weatherCode));
  const groups = new Map();
  for (const row of wetRows) {
    const label = summaryLabel(row.weatherCode);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(row);
  }
  const priority = rows => {
    const code = rows[0].weatherCode;
    if ([95,96,99].includes(code)) return 4;
    if ([56,57,66,67].includes(code)) return 3;
    if ([71,73,75,77,85,86,1001].includes(code)) return 2;
    return 1;
  };
  const ranked = [...groups.values()].sort((a,b) => priority(b)-priority(a) || b.length-a.length);
  const representative = mode(ranked[0] ?? intervals);
  const code = rainCodes.has(representative) ? 63 : representative;
  const summarizePeriod = (periodRows, previousRows = []) => {
    const wetPeriod = periodRows.filter(row => wet(row.weatherCode));
    if (wetPeriod.length) {
      const kinds = [...new Set(wetPeriod.map(row => periodLabel(row.weatherCode)))];
      if (kinds.length === 1 && kinds[0] === 'Regn' && wetPeriod.length === periodRows.length) {
        return 'Ihållande regn';
      }
      const sequence = wetPeriod.map(row => periodLabel(row.weatherCode))
        .filter((label, index, list) => index === 0 || label !== list[index - 1]);
      if (sequence.length === 2) {
        const first = sequence[0];
        const prefix = wetPeriod.length < periodRows.length ? 'Tidvis ' + first.toLowerCase() : first;
        return prefix + ', sedan ' + sequence[1].toLowerCase();
      }
      const weather = kinds.join(' och ');
      return wetPeriod.length < periodRows.length ? 'Tidvis ' + weather.toLowerCase() : weather;
    }
    if (wetRows.length) return 'Uppehåll';
    const cloudy = row => [2,3].includes(row.weatherCode);
    const clear = row => [0,1].includes(row.weatherCode);
    if (periodRows.slice(-2).every(clear)
      && (periodRows.some(cloudy) || previousRows.slice(-2).some(cloudy))) return 'Klarnar upp';
    return labels[mode(periodRows)];
  };
  const morningRows = intervals.slice(0,5);
  const afternoonRows = intervals.slice(5);
  const morning = summarizePeriod(morningRows);
  const afternoon = summarizePeriod(afternoonRows, morningRows);
  const periodDescription = 'Förm: ' + morning + '\nEfterm: ' + afternoon;
  const temps=selected.map(row=>row.temperature), feels=selected.map(row=>row.feelsLike);
  const average = values => Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return {temperature:average(temps),feelsLike:average(feels),weatherCode:code,
    temperatureMin:Math.round(Math.min(...temps)),temperatureMax:Math.round(Math.max(...temps)),
    feelsLikeMin:Math.round(Math.min(...feels)),feelsLikeMax:Math.round(Math.max(...feels)),
    period:'07–18',periodDate:date,
    periodDescription};
}
