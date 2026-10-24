// Run with Node 20+. No secrets are written to stdout. Optional SUPABASE_ANON_KEY
// is only sent to the configured fixed Supabase URL, never to weather providers.
const school={latitude:59.32578,longitude:17.957518};
const meteo=`https://api.open-meteo.com/v1/forecast?latitude=${school.latitude}&longitude=${school.longitude}&current=temperature_2m,weather_code&timeformat=unixtime&timezone=Europe/Stockholm`;
const smhi=`https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/${school.longitude}/lat/${school.latitude}/data.json`;
const radar='https://gdxhvgjnraznbzondamm.supabase.co/functions/v1/weather-nowcast';
for(const [name,url] of [['Open-Meteo',meteo],['SMHI SNOW',smhi],['Radarserver',radar]]) {
 try {
  const headers={};
  if(name==='Radarserver' && process.env.SUPABASE_ANON_KEY){headers.apikey=process.env.SUPABASE_ANON_KEY;headers.Authorization=`Bearer ${process.env.SUPABASE_ANON_KEY}`;}
  const r=await fetch(url,{headers,signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error(`HTTP ${r.status}`);
  const d=await r.json();
  if(name==='Open-Meteo') {
   if(!Number.isInteger(d.current?.weather_code)||Math.abs(Date.now()-d.current.time*1000)>20*60000)throw Error('Ogiltigt eller gammalt aktuellt väder');
   console.log(name,'OK',JSON.stringify({time:new Date(d.current.time*1000).toISOString(),code:d.current.weather_code,grid:[d.latitude,d.longitude]}));
  } else if(name==='SMHI SNOW') {
   if(!Array.isArray(d.timeSeries)||!d.timeSeries.length||!Number.isFinite(Date.parse(d.createdTime))||Date.now()-Date.parse(d.createdTime)>120*60000)throw Error('Saknad eller gammal SNOW-prognos');
   console.log(name,'OK',JSON.stringify({createdTime:d.createdTime,rows:d.timeSeries.length,grid:d.geometry?.coordinates}));
  } else {
   const {describeNowcast}=await import('../src/components/nowcastRadar.mjs');
   const v=describeNowcast(d.json,d.fetchedAtMs,Date.now());
   if(d.status!=='ok'||!v.available)throw Error(v.text||'Radarprognos ej godkänd');
   console.log(name,'OK',JSON.stringify({coverage:d.json.properties.meta.radar_coverage,updated:d.json.properties.meta.updated_at,text:v.text}));
  }
 } catch(e) {console.error(name,'EJ GODKÄND:',e.message);process.exitCode=1;}
}
