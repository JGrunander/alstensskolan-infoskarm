const HOUR = 3600000;
const MAX_AGE = 20 * 60000;
const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
export function localStamp(ms) {
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms)).map(p=>[p.type,p.value]));
 return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
// Converts the same validated API batch back to the existing main parser's format.
// Real Unix instants remain authoritative for the accumulation and DST boundaries.
export function normalizeUnixWeather(json) {
 if(typeof json?.current?.time !== 'number') return json;
 const r={...json,current:{...json.current,time:localStamp(json.current.time*1000)}};
 for(const key of ['hourly','minutely_15']) if(Array.isArray(json[key]?.time))
  r[key]={...json[key],time:json[key].time.map(t=>typeof t==='number'?localStamp(t*1000):t)};
 return r;
}
export function sumTodayPrecip(json, nowMs) {
 if(!valid(nowMs))return null;
 const h=json?.hourly, u=json?.hourly_units;
 if(!Array.isArray(h?.time)||u?.time!=='unixtime'||u?.rain!=='mm'||u?.showers!=='mm'||u?.snowfall!=='cm')return null;
 if(!['rain','showers','snowfall'].every(k=>Array.isArray(h[k])&&h[k].length===h.time.length))return null;
 const date=localStamp(nowMs).slice(0,10);
 // Find actual Stockholm midnight near now; this also covers 23/25-hour days.
 let midnight=null;
 for(let t=Math.floor(nowMs/HOUR)*HOUR;t>=nowMs-27*HOUR;t-=HOUR)
  if(localStamp(t)===`${date}T00:00`){midnight=t;break;}
 if(midnight===null)return null;
 const through=Math.floor(nowMs/HOUR)*HOUR;
 const rows=new Map();
 for(let i=0;i<h.time.length;i++){
  const end=h.time[i]*1000;
  if(typeof h.time[i]!=='number'||!Number.isFinite(end)||end<=midnight||end>through)continue;
  if(rows.has(end))return null;
  rows.set(end,i);
 }
 let rainMm=0,snowCm=0,rainHours=0,snowHours=0,mildHours=0;
 let temperaturesComplete=through>midnight,coldSnow=false;
 for(let end=midnight+HOUR;end<=through;end+=HOUR){
  const i=rows.get(end);
  if(i===undefined||![h.rain?.[i],h.showers?.[i],h.snowfall?.[i]].every(valid))return null;
  const rain=h.rain[i]+h.showers[i],snow=h.snowfall[i];
  const temperature=h.temperature_2m?.[i];
  rainMm+=rain;snowCm+=snow;
  if(rain>0&&snow===0)rainHours++;
  if(snow>0&&rain===0)snowHours++;
  if(!Number.isFinite(temperature))temperaturesComplete=false;
  if(temperature>=0&&temperature<=2)mildHours++;
  if(snow>0&&temperature<=-1)coldSnow=true;
 }
 const dominantKind=rainHours===snowHours?null:rainHours>snowHours?'rain':'snow';
 let confirmedKind=null;
 if(temperaturesComplete){
  if(dominantKind==='snow'&&coldSnow)confirmedKind='snow';
  if(dominantKind==='rain'&&mildHours>(through-midnight)/HOUR/2)confirmedKind='rain';
 }
 return {date,rainMm,snowCm,dominantKind,confirmedKind,throughMs:through,receivedAtMs:nowMs,kind:'model',source:'Open-Meteo'};
}
// Two actual rectangles collide only if their horizontal AND vertical ranges overlap.
// The previous check rejected a valid side-by-side gauge whenever its bottom
// extended below the weather icon's top, even without a visual intersection.
export function rectanglesOverlap(a,b,gap=2){
 return a.left < b.right+gap && a.right+gap > b.left && a.top < b.bottom+gap && a.bottom+gap > b.top;
}
// Prefer a smaller gauge over hiding it. Keep collision checks independent of
// CSS transforms so resizing does not create a feedback loop.
export function gaugeFitScale(origin,size,obstacles,container){
 if(!origin||!size||!container||![origin.left,origin.top,size.width,size.height,container.right,container.bottom].every(Number.isFinite))return null;
 for(let tenth=10;tenth>=5;tenth--){
  const scale=tenth/10;
  const area={left:origin.left,top:origin.top,right:origin.left+size.width*scale,bottom:origin.top+size.height*scale};
  if(area.right>container.right-2||area.bottom>container.bottom-2)continue;
  if(obstacles.some(other=>rectanglesOverlap(area,other,2)))continue;
  return scale;
 }
 return null;
}
export function isTodayPrecipFresh(d,nowMs){
 return valid(nowMs)&&!!d&&d.kind==='model'&&d.source==='Open-Meteo'&&d.date===localStamp(nowMs).slice(0,10)&&valid(d.rainMm)&&valid(d.snowCm)&&valid(d.receivedAtMs)&&nowMs>=d.receivedAtMs-60000&&nowMs-d.receivedAtMs<=MAX_AGE&&valid(d.throughMs)&&localStamp(d.throughMs).slice(0,10)===d.date&&d.throughMs%HOUR===0&&d.throughMs<=nowMs&&nowMs-d.throughMs<=80*60000;
}
const number = n => new Intl.NumberFormat('sv-SE',{maximumFractionDigits:1}).format(n);
export function amountText(n,unit){return n>0&&n<0.1?`<0,1 ${unit}`:`${number(n)} ${unit}`;}
export const RAIN_THRESHOLD_MM = 2;
export const SNOW_THRESHOLD_CM = 0.5;
export function gaugeItems(d){
 const rain={kind:'rain',value:d.rainMm,label:`Regnat ≈ ${amountText(d.rainMm,'mm')}`};
 const snow={kind:'snow',value:d.snowCm,label:`Snöat ≈ ${amountText(d.snowCm,'cm')}`};
 const items=[
  ...(rain.value>=RAIN_THRESHOLD_MM?[rain]:[]),
  ...(snow.value>=SNOW_THRESHOLD_CM?[snow]:[]),
 ];
 return items.length===2&&d.dominantKind?items.filter(item=>item.kind===d.dominantKind):items;
}
// Fixed 20-unit scale. Larger amounts use a 50, 100, ... scale with visible max.
export function gaugeScale(n){return n<=20?20:Math.ceil(n/50)*50;}

