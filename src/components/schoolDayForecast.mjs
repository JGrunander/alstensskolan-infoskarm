// One complete school-day forecast, in Stockholm wall-clock time.
// Temperature samples include both endpoints; no nighttime hours enter the range.
const labels = {0:'Soligt',1:'Mestadels klart',2:'Delvis molnigt',3:'Mulet',45:'Dimma',48:'Frostdimma',51:'Duggregn',53:'Duggregn',55:'Duggregn',56:'Underkylt regn',57:'Underkylt regn',61:'Regn',63:'Regn',65:'Regn',66:'Underkylt regn',67:'Underkylt regn',71:'Lätt snö',73:'Snöfall',75:'Snöfall',77:'Snökorn',80:'Regnskurar',81:'Regnskurar',82:'Regnskurar',85:'Snöbyar',86:'Snöbyar',95:'Åska',96:'Åska med hagel',99:'Åska med hagel',1001:'Snöblandat regn'};
const rainCodes = new Set([51,53,55,61,63,65,80,81,82]);
const summaryLabel = code => rainCodes.has(code) ? 'Regn' : labels[code];
const dryPeriodLabel = (rows, period) => {
  if (!rows.length || rows.some(row => wet(row.weatherCode))) return null;
  if (rows.every(row => [0,1].includes(row.weatherCode))) return `Klart på ${period}`;
  // Clearing requires an actual change from cloudier weather to clear skies.
  if ([0,1].includes(rows.at(-1).weatherCode) && rows.some(row => [2,3,45,48].includes(row.weatherCode))) return `Klarnar upp på ${period}`;
  return `Uppehåll på ${period}`;
};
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
  const lines = [];
  if (ranked.length) {
    const shown = ranked.slice(0,2).sort((a,b) => a[0].hour-b[0].hour);
    for (const group of shown) {
      const first = group[0].hour;
      const last = group.at(-1).hour;
      let timing = '';
      if (group.length !== selected.length) {
        if (last-first+1 !== group.length) timing = rainCodes.has(group[0].weatherCode) ? '' : 'under delar av dagen';
        else if (first >= 11 && last <= 13) timing = 'kring lunch';
        else if (last <= 9) timing = 'på morgonen';
        else if (last < 12) timing = 'på fm';
        else if (first >= 12) timing = 'på em';
        else timing = 'kl. '+first+'–'+last;
      }
      const scatteredRain = rainCodes.has(group[0].weatherCode) && last-first+1 !== group.length;
      const majorityRain = rainCodes.has(group[0].weatherCode) && group.length >= 7 && group.length < selected.length;
      lines.push(scatteredRain && !majorityRain ? 'Skurar' : majorityRain ? 'Regn större delen av dagen' : [summaryLabel(group[0].weatherCode), timing].filter(Boolean).join(' '));
    }
    if (ranked.length === 1 && wetRows.length < selected.length) {
      const morning = selected.slice(0,4), afternoon = selected.slice(4);
      const dryMorning = dryPeriodLabel(morning, 'fm');
      const dryAfternoon = dryPeriodLabel(afternoon, 'em');
      if (dryAfternoon) lines.push(dryAfternoon);
      else if (dryMorning) lines.push(dryMorning);
      else if (lines[0] === 'Skurar') lines.splice(0, 1, 'Skurar, annars uppehåll');
      else lines.push('Annars uppehåll');
    }
  } else {
    const morning = new Set(selected.slice(0,4).map(row => labels[row.weatherCode]));
    const afternoon = new Set(selected.slice(4).map(row => labels[row.weatherCode]));
    if (morning.size === 1 && afternoon.size === 1 && !morning.has([...afternoon][0])) {
      lines.push([...morning][0]+' fm', [...afternoon][0]+' em');
    } else lines.push(labels[code]);
    // Clothing planning: explicitly confirm a dry school day before sky conditions.
    const sky = lines.join(', ');
    lines.splice(0, lines.length, 'Uppehåll hela skoldagen', sky);
  }
  // Present timed periods chronologically, even when precipitation was selected first.
  const periodOrder = line => /\bfm\b|på morgonen/.test(line) ? 0
    : /kring lunch/.test(line) ? 1 : /\bem\b/.test(line) ? 2 : 1;
  lines.sort((a, b) => periodOrder(a) - periodOrder(b));
  const periodDescription = lines.map(line => line
    .split(', ').map(part => part.replace(/^(.+?)(?: på)? (fm|em)$/, (_, weather, period) =>
      (period === 'fm' ? 'Förmiddag' : 'Eftermiddag') + ': ' + weather))
    .join(', ')).join('\n');
  const temps=selected.map(row=>row.temperature), feels=selected.map(row=>row.feelsLike);
  const average = values => Math.round(values.reduce((a,b)=>a+b,0)/values.length);
  return {temperature:average(temps),feelsLike:average(feels),weatherCode:code,
    temperatureMin:Math.round(Math.min(...temps)),temperatureMax:Math.round(Math.max(...temps)),
    feelsLikeMin:Math.round(Math.min(...feels)),feelsLikeMax:Math.round(Math.max(...feels)),
    period:'08–17',periodDate:date,
    periodDescription};
}
