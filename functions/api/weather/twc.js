// Server-only TWC handler imported by the school's Cloudflare Worker.
// Configure TWC_API_KEY as a Cloudflare secret, never in browser code or GitHub.
const LAT='59.32578', LON='17.957518';
const snowCodes={13:71,14:85,16:73,41:85,42:75,43:75,46:85};
const mixedCodes=new Set([5,6,7]);
const rainCodes=new Set([8,9,10,11,12,39,40,45]);
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const reply=(data,status=200)=>new Response(JSON.stringify(data),{
  status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}
});
export async function onRequestGet({env}) {
  if(!env?.TWC_API_KEY)return reply({error:'TWC not configured'},503);
  const u=new URL('https://api.weather.com/v3/wx/observations/current');
  u.searchParams.set('geocode',LAT+','+LON);
  u.searchParams.set('units','m');
  u.searchParams.set('language','en-US');
  u.searchParams.set('format','json');
  u.searchParams.set('apiKey',env.TWC_API_KEY);
  try {
    const response=await fetch(u.toString(),{headers:{Accept:'application/json'}});
    if(!response.ok)return reply({error:'TWC data unavailable'},502);
    const data=await response.json();
    const observation=Array.isArray(data)?data[0]:data;
    const icon=observation?.iconCode;
    const timestamp=observation?.validTimeUtc;
    const temp=observation?.temperature;
    const validAtMs=finite(timestamp)?timestamp*1000:NaN;
    if(!finite(validAtMs)||validAtMs>Date.now()+60_000||Date.now()-validAtMs>45*60_000)
      return reply({error:'TWC observation not current'},502);
    const kind=Object.hasOwn(snowCodes,icon)?'snow':mixedCodes.has(icon)?'mixed':rainCodes.has(icon)?'rain':'other';
    const code=kind==='snow'?snowCodes[icon]:kind==='mixed'?1001:null;
    return reply({source:'The Weather Company',validAtMs,
      temperatureC:finite(temp)&&temp>=-80&&temp<=60?temp:null,
      kind,weatherCode:code},200);
  } catch {
    return reply({error:'TWC request failed'},502);
  }
}
