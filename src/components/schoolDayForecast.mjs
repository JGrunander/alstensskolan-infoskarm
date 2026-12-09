// One complete school-day forecast, in Stockholm wall-clock time.
// Temperature samples include both endpoints; no nighttime hours enter the range.
const labels = {0:'Soligt',1:'Mestadels klart',2:'Delvis molnigt',3:'Mulet',45:'Dimma',48:'Frostdimma',51:'Duggregn',53:'Duggregn',55:'Duggregn',56:'Underkylt regn',57:'Underkylt regn',61:'Regn',63:'Regn',65:'Regn',66:'Underkylt regn',67:'Underkylt regn',71:'Lätt snö',73:'Snöfall',75:'Snöfall',77:'Snökorn',80:'Regnskurar',81:'Regnskurar',82:'Regnskurar',85:'Snöbyar',86:'Snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel',1001:'Snöblandat regn'};
const wet = code => code >= 51;
const drizzleCodes = new Set([51,53,55]);
const showerCodes = new Set([80,81,82]);
const periodLabel = code => drizzleCodes.has(code) ? 'Duggregn'
  : showerCodes.has(code) ? 'Regnskurar'
  : [71,73,75].includes(code) ? 'Snö' : labels[code];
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
  const labelFor = ({weatherCode}) => wetRows.length && [2,3].includes(weatherCode) ? 'Uppehåll' : periodLabel(weatherCode);
  const summarizePeriod = periodRows => {
    const counts = new Map();
    for (const row of periodRows) {
      const label = labelFor(row);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1])[0][0];
  };
  const morning = summarizePeriod(intervals.slice(0, 5));
  // Vid lika många timmar speglar eftermiddagsraden vädret mot dagens slut.
  const afternoonRows = intervals.slice(5);
  const sustainedEnd = labelFor(afternoonRows[4]) === labelFor(afternoonRows[5]);
  const afternoon = summarizePeriod(sustainedEnd ? afternoonRows.reverse() : afternoonRows);
  const periodDescription = morning === afternoon ? morning : 'Förm: ' + morning + '\nEfterm: ' + afternoon;
  // Choose only among conditions named on the card. Show precipitation when
  // just one half-day is wet; otherwise use the morning condition.
  const iconLabel = !wet(intervals.find(row => labelFor(row) === morning).weatherCode)
    && wet(intervals.find(row => labelFor(row) === afternoon).weatherCode) ? afternoon : morning;
  const code = mode(intervals.filter(row => labelFor(row) === iconLabel));
  const temps=selected.map(row=>row.temperature), feels=selected.map(row=>row.feelsLike);
  const average = values => Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return {temperature:average(temps),feelsLike:average(feels),weatherCode:code,
    temperatureMin:Math.round(Math.min(...temps)),temperatureMax:Math.round(Math.max(...temps)),
    feelsLikeMin:Math.round(Math.min(...feels)),feelsLikeMax:Math.round(Math.max(...feels)),
    period:'07–18',periodDate:date,
    periodDescription};
}
