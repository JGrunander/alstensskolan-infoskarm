// Free, keyless MET Norway Locationforecast and radar-supported Nowcast proxy.
// Fixed school coordinates only. Never proxies arbitrary visitor URLs/locations.
// Data © MET Norway, CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
// Derived precipitation labels are this app's calculations, not MET observations.
const LAT='59.3258', LON='17.9575';
const HOST='https://api.met.no';
const IDENTIFIER='Alstensskolan-Infoskarm/1.0 (https://alstensskolan-infoskarm.lovable.app)';
const LOCATION_URL=`${HOST}/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
const NOWCAST_URL=`${HOST}/weatherapi/nowcast/2.0/complete?lat=${LAT}&lon=${LON}`;
const number=n=>typeof n==='number'&&Number.isFinite(n);
const fresh=(time,now,maxAgeMs,maxFutureMs=60_000)=>number(time)&&time<=now+maxFutureMs&&now-time<=maxAgeMs;
const weatherKind=s=>{
  if(typeof s!=='string')return 'unknown';
  const code=s.toLowerCase().replace(/_(day|night|polartwilight)$/,'');
  if(code.includes('sleet'))return 'mixed';
  if(code.includes('snow'))return 'snow';
  if(code.includes('rain')||code.includes('drizzle'))return 'rain';
  return 'none';
};
const snowCode=s=>s?.includes('showers')?(s.includes('heavy')?86:85):s?.includes('heavy')?75:s?.includes('light')?71:73;
export function parseMetWeather(location,nowcast,now=Date.now()) {
  const rows=location?.properties?.timeseries;
  if(!Array.isArray(rows)||!rows.length)throw Error('MET Norway forecast missing');
  // next_1_hours covers the hour beginning at the time-series instant.
  // Do not infer that the symbol is a measured ground observation.
  const matches=rows.map(row=>({...row,ms:Date.parse(row?.time)}))
    .filter(row=>fresh(row.ms,now,75*60_000,15*60_000)&&row?.data?.next_1_hours?.summary?.symbol_code)
    .sort((a,b)=>(a.ms<=now?0:1)-(b.ms<=now?0:1) || (a.ms<=now?b.ms-a.ms:a.ms-b.ms));
  const current=matches[0];
  if(!current)throw Error('MET Norway current forecast missing or stale');
  const temp=current?.data?.instant?.details?.air_temperature;
  const symbol=current?.data?.next_1_hours?.summary?.symbol_code;
  const modelKind=weatherKind(symbol);
  if(!number(temp)||temp<-80||temp>60)throw Error('MET Norway temperature invalid');
  let kind=modelKind;
  let typeSource='Locationforecast';
  let radarCurrent=false;
  const radarRows=nowcast?.properties?.timeseries;
  const coverage=nowcast?.properties?.meta?.radar_coverage
    ??nowcast?.properties?.meta?.radarCoverage
    ??nowcast?.properties?.meta?.RadarCoverage;
  const issued=Date.parse(nowcast?.properties?.meta?.updated_at);
  if(coverage==='ok'&&fresh(issued,now,12*60_000)&&Array.isArray(radarRows)) {
    const closest=radarRows.map(row=>({
      ms:Date.parse(row?.time),
      rate:row?.data?.instant?.details?.precipitation_rate,
      symbol:row?.data?.next_1_hours?.summary?.symbol_code
        ??row?.data?.next_15_minutes?.summary?.symbol_code,
    })).filter(row=>fresh(row.ms,now,12*60_000)&&number(row.rate)&&row.rate>=0)
      .sort((a,b)=>b.ms-a.ms)[0];
    if(closest&&closest.rate>=0.1&&['snow','mixed','rain'].includes(weatherKind(closest.symbol))) {
      radarCurrent=true;
      // For snow close to freezing, the radar-associated snow classification
      // has precedence over a rain-only hourly model symbol.
      if(['snow','mixed'].includes(weatherKind(closest.symbol))) {
        kind=weatherKind(closest.symbol);
        typeSource='Nowcast';
      }
    }
  }
  const weatherCode=kind==='snow'?snowCode(symbol):kind==='mixed'?1001:null;
  return {source:'MET Norway',validAtMs:current.ms,temperatureC:temp,
    kind,weatherCode,typeSource,radarCurrent,sourceSymbol:symbol,
    attribution:'Forecast data from MET Norway; adapted by Alstensskolan',
    license:'https://creativecommons.org/licenses/by/4.0/'};
}
const json=(data,status=200)=>new Response(JSON.stringify(data),{
  status,headers:{'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});
// Respect MET Locationforecast's >=30min minimum refresh window. A shared
// Cloudflare Cache API key stops three or more kiosks multiplying traffic.
async function getMet(url,ttlSeconds,cache) {
  const key=new Request(url);
  if(cache) {
    const cached=await cache.match(key);
    if(cached)return cached.json();
  }
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),7000);
  try {
    const response=await fetch(url,{signal:controller.signal,headers:{
      'User-Agent':IDENTIFIER,Accept:'application/json'
    }});
    if(!response.ok)throw Error('MET upstream unavailable');
    const result=await response.json();
    if(cache)try {await cache.put(key,new Response(JSON.stringify(result),{
      headers:{'Content-Type':'application/json','Cache-Control':`public, max-age=${ttlSeconds}`}
    }));} catch { /* Cache failure must not hide a valid forecast. */ }
    return result;
  }finally{clearTimeout(timeout);}
}
export async function getMetWeather(_request,env) {
  try{
    const cache=typeof caches==='undefined'?null:caches.default;
    const [loc,rad]=await Promise.allSettled([
      getMet(LOCATION_URL,1920,cache),getMet(NOWCAST_URL,360,cache)
    ]);
    if(loc.status!=='fulfilled')return json({error:'MET forecast temporarily unavailable'},502);
    return json(parseMetWeather(loc.value,rad.status==='fulfilled'?rad.value:null));
  }catch{return json({error:'MET forecast could not be validated'},502);}
}
