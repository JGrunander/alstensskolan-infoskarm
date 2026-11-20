// Shared weather interpretation. This module never invents observations:
 // only fresh, explicit weather types can override the current precipitation icon.
const SNOW = new Set([71,73,75,77,85,86]);
const MIXED = new Set([1001,1002]);
const finite = value => typeof value === 'number' && Number.isFinite(value);
const recent = (time,now,maxMinutes) => finite(time) && time<=now+60_000 && now-time<=maxMinutes*60_000;
const withinRange = t => finite(t) && t >= -80 && t <= 60;

export function compareCurrentTemperatures(primary,smhi,twc,now=Date.now()) {
  const values=[];
  const add=(source,temperatureC,validAtMs,maxAge)=>{
    if(withinRange(temperatureC)&&recent(validAtMs,now,maxAge))
      values.push({source,temperatureC,validAtMs});
  };
  if(primary) add(primary.source||'Open-Meteo',primary.today?.temperature,primary.forecastAtMs,primary.source==='SMHI'?35:20);
  if(smhi&&primary?.source!=='SMHI') add('SMHI',smhi.today?.temperature,smhi.forecastAtMs,35);
  if(twc?.source==='The Weather Company') add('The Weather Company',twc.temperatureC,twc.validAtMs,45);
  const temperatures=values.map(v=>v.temperatureC);
  return {values,spreadC:temperatures.length>1?Math.max(...temperatures)-Math.min(...temperatures):null};
}

export function blendCurrentSources(primary,smhi,twc,now=Date.now()) {
  if(!primary) return null;
  let code=primary.today.weatherCode;
  let selectedTypeSource=null;
  const twcFresh=twc?.source==='The Weather Company' && recent(twc.validAtMs,now,45);
  const smhiFresh=smhi?.source==='SMHI' && recent(smhi.forecastAtMs,now,35);
  // Explicit TWC snow has priority. Existing SVG icons are selected from the
  // same weather-code mapping, so neither the icons nor the layout change.
  if(twcFresh && twc.kind==='snow') {
    code=twc.weatherCode && SNOW.has(twc.weatherCode)?twc.weatherCode:73;
    selectedTypeSource='The Weather Company';
  } else if(smhiFresh && SNOW.has(smhi.today?.weatherCode)) {
    code=smhi.today.weatherCode;
    selectedTypeSource='SMHI';
  } else if(twcFresh && twc.kind==='mixed' && !SNOW.has(code)) {
    code=1001;
    selectedTypeSource='The Weather Company';
  } else if(smhiFresh && MIXED.has(smhi.today?.weatherCode) && !SNOW.has(code)) {
    code=1001;
    selectedTypeSource='SMHI';
  }
  return {
    ...primary,
    today:{...primary.today,weatherCode:code},
    source:selectedTypeSource ? `${primary.source} (NU kontrollerat mot ${selectedTypeSource})` : primary.source,
    temperatureComparison:compareCurrentTemperatures(primary,smhi,twc,now),
  };
}
