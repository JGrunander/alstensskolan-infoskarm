// One complete school-day forecast, in Stockholm wall-clock time.
// Temperature samples include both endpoints; no nighttime hours enter the range.
const labels = {0:'Soligt',1:'Mestadels klart',2:'Delvis molnigt',3:'Mulet',45:'Dimma',48:'Frostdimma',51:'Duggregn',53:'Duggregn',55:'Duggregn',56:'Underkylt regn',57:'Underkylt regn',61:'Regn',63:'Regn',65:'Regn',66:'Underkylt regn',67:'Underkylt regn',71:'Snöfall',73:'Snöfall',75:'Snöfall',77:'Snökorn',80:'Regnskurar',81:'Regnskurar',82:'Regnskurar',85:'Snöbyar',86:'Snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel',1001:'Regn/snö'};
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
  const wetRows = selected.filter(row=>wet(row.weatherCode));
  // Do not hide a wet part of the school day behind a dry majority symbol.
  const thunder = wetRows.filter(row=>[95,96,99].includes(row.weatherCode));
  const icy = wetRows.filter(row=>[56,57,66,67].includes(row.weatherCode));
  const code=mode(thunder.length?thunder:icy.length?icy:wetRows.length?wetRows:selected);
  // Split at local noon. Only name a transition when each half has a consistent description.
  const consistentLabel = hours => {
    const descriptions = new Set(hours.map(row => labels[row.weatherCode]));
    return descriptions.size === 1 ? [...descriptions][0] : null;
  };
  const morning = consistentLabel(selected.slice(0, 4));
  const afternoon = consistentLabel(selected.slice(4));
  let periodDescription = labels[code];
  if (morning && afternoon && morning !== afternoon) {
    periodDescription = morning + ' fm, ' + afternoon.toLocaleLowerCase('sv-SE') + ' em';
  } else if (wetRows.length && wetRows.length < selected.length) {
    periodDescription += ' och uppehåll';
  }
  const temps=selected.map(row=>row.temperature), feels=selected.map(row=>row.feelsLike);
  const average = values => Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return {temperature:average(temps),feelsLike:average(feels),weatherCode:code,
    temperatureMin:Math.round(Math.min(...temps)),temperatureMax:Math.round(Math.max(...temps)),
    feelsLikeMin:Math.round(Math.min(...feels)),feelsLikeMax:Math.round(Math.max(...feels)),
    period:'08–17',periodDate:date,
    periodDescription};
}
