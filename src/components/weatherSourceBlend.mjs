// Combine three independent free forecasts without converting temperature to
// precipitation type. Any fresh explicit snow classification wins over rain.
// Weather icons and forecast-card layout remain unchanged.
const SNOW = new Set([71,73,75,77,85,86]);
const MIXED = new Set([1001,1002]);
const finite = value => typeof value === 'number' && Number.isFinite(value);
const recent = (time,now,maxAge,maxFuture=60_000) =>
  finite(time) && time<=now+maxFuture && now-time<=maxAge;
const validTemp = t => finite(t) && t >= -80 && t <= 60;

export function compareCurrentTemperatures(primary,smhi,met,now=Date.now()) {
  const values=[];
  const add=(source,temperatureC,validAtMs,maxAge,maxFuture=60_000)=>{
    if(validTemp(temperatureC)&&recent(validAtMs,now,maxAge,maxFuture))
      values.push({source,temperatureC,validAtMs});
  };
  if(primary) add(primary.source||'Open-Meteo',primary.today?.temperature,
    primary.forecastAtMs,primary.source==='SMHI'?35*60_000:20*60_000);
  if(smhi&&primary?.source!=='SMHI')
    add('SMHI',smhi.today?.temperature,smhi.forecastAtMs,35*60_000);
  if(met?.source==='MET Norway')
    add('MET Norway',met.temperatureC,met.validAtMs,75*60_000,15*60_000);
  const temperatures=values.map(v=>v.temperatureC);
  return {values,spreadC:temperatures.length>1
    ?Math.round((Math.max(...temperatures)-Math.min(...temperatures))*10)/10:null};
}

export function blendCurrentSources(primary,smhi,met,now=Date.now()) {
  if(!primary)return null;
  let code=primary.today.weatherCode;
  let typeSource=primary.source;
  const metFresh=met?.source==='MET Norway'&&recent(met.validAtMs,now,75*60_000,15*60_000);
  const smhiFresh=smhi?.source==='SMHI'&&recent(smhi.forecastAtMs,now,35*60_000);
  if(metFresh&&met.kind==='snow'){
    code=SNOW.has(met.weatherCode)?met.weatherCode:73;
    typeSource='MET Norway';
  }else if(smhiFresh&&SNOW.has(smhi.today?.weatherCode)){
    code=smhi.today.weatherCode;
    typeSource='SMHI';
  }else if(metFresh&&met.kind==='mixed'&&!SNOW.has(code)){
    code=1001;
    typeSource='MET Norway';
  }else if(smhiFresh&&MIXED.has(smhi.today?.weatherCode)&&!SNOW.has(code)){
    code=1001;
    typeSource='SMHI';
  }
  // Both provider parsers require all twelve local hours for tomorrow.
  const dayForecastFresh = smhi?.source === 'SMHI' && recent(smhi.generatedAtMs, now, 120 * 60_000);
  const daySource = dayForecastFresh && smhi.tomorrow?.periodDate &&
    smhi.tomorrow.periodDate === primary.tomorrow?.periodDate ? smhi : primary;
  return {
    ...primary,
    tomorrow: daySource.tomorrow && {...daySource.tomorrow, forecastSource:daySource.source},
    today:{...primary.today,weatherCode:code},
    currentTypeSource:typeSource,
    temperatureComparison:compareCurrentTemperatures(primary,smhi,met,now),
  };
}
