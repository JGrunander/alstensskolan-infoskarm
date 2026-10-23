import { SCHOOL_LOCATION } from './weatherQuality.mjs';
export { SCHOOL_LOCATION };
export const HOUR_MS=3_600_000;
export const MAX_AGE_MS=20*60_000;
const num=n=>typeof n==='number'&&Number.isFinite(n);
const amount=n=>num(n)&&n>=0;
const probability=n=>num(n)&&n>=0&&n<=100;
export function riskUrl(location=SCHOOL_LOCATION){
  const {latitude,longitude}=location;
  if(!num(latitude)||Math.abs(latitude)>90||!num(longitude)||Math.abs(longitude)>180)throw Error('Ogiltig position');
  return `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=precipitation_probability,precipitation,rain,showers,snowfall,weather_code&timeformat=unixtime&timezone=UTC&past_hours=1&forecast_hours=6`;
}
export function parseRisk(json,receivedAtMs,location=SCHOOL_LOCATION){
  const h=json?.hourly;
  if(!num(receivedAtMs)||!Array.isArray(h?.time)||!h.time.length)throw Error('Prognos saknas');
  if(json.hourly_units?.precipitation_probability!=='%'||json.hourly_units?.time!=='unixtime')throw Error('Fel enhet');
  if(!Array.isArray(h.precipitation_probability)||h.precipitation_probability.length!==h.time.length)throw Error('Risk saknas');
  const field=(k,u)=>Array.isArray(h[k])&&h[k].length===h.time.length&&json.hourly_units?.[k]===u?h[k]:[];
  const rain=field('rain','mm'),showers=field('showers','mm'),snow=field('snowfall','cm'),codes=field('weather_code','wmo code');
  const slots=h.time.map((t,i)=>{
    if(!num(t))throw Error('Ogiltig tid');
    // Open-Meteo hourly precipitation probability belongs to the PRECEDING hour.
    return {startMs:t*1000-HOUR_MS,endMs:t*1000,probability:h.precipitation_probability[i],rain:rain[i],showers:showers[i],snow:snow[i],code:codes[i]};
  });
  for(let i=1;i<slots.length;i++) if(slots[i].startMs!==slots[i-1].endMs)throw Error('Prognoslucka');
  return {version:2,source:'open-meteo-hourly',receivedAtMs,location:{...location},slots};
}
export function kindFor(s){
  if([96,99].includes(s.code))return 'hail';
  const liq=(amount(s.rain)?s.rain:0)+(amount(s.showers)?s.showers:0);
  if(amount(s.snow)&&s.snow>0)return liq>0?'mixed':'snow';
  if(liq>0)return 'rain';
  if([71,73,75,77,85,86].includes(s.code))return 'snow';
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(s.code))return 'rain';
  return 'generic';
}
const labels={rain:'regn',hail:'hagel',snow:'snö',mixed:'regn/snö',none:'nederbörd',generic:'nederbörd'};
const missing=(s='Prognos saknas')=>({percent:null,level:'unknown',kind:'unknown',text:s,basis:'',detail:s});
export function describeRisk(data,nowMs,location=SCHOOL_LOCATION){
  if(!data||!num(nowMs))return missing();
  if(data.version!==2||data.source!=='open-meteo-hourly'||data.location?.latitude!==location.latitude||data.location?.longitude!==location.longitude)return missing();
  if(!num(data.receivedAtMs)||data.receivedAtMs>nowMs+60000||nowMs-data.receivedAtMs>MAX_AGE_MS)return missing('Prognos inaktuell');
  if(!Array.isArray(data.slots))return missing();
  const until=nowMs+HOUR_MS;
  const slots=data.slots.filter(s=>s&&s.endMs>nowMs&&s.startMs<until);
  if(!slots.length||slots[0].startMs>nowMs||slots.at(-1).endMs<until)return missing();
  for(let i=0;i<slots.length;i++){
    const s=slots[i];if(!num(s.startMs)||!num(s.endMs)||s.endMs-s.startMs!==HOUR_MS||!probability(s.probability)||(i&&s.startMs!==slots[i-1].endMs))return missing();
  }
  // Deliberately conservative: this is a classification of overlapping *hourly*
  // probabilities, not a measured chance for an exact rolling sixty-minute window.
  const maximum=Math.max(...slots.map(s=>s.probability));
  const kinds=new Set(slots.filter(s=>s.probability>0).map(kindFor));
  const kind=maximum===0?'none':kinds.has('hail')?'hail':kinds.has('mixed')||(kinds.has('rain')&&kinds.has('snow'))?'mixed':kinds.has('snow')?'snow':kinds.has('rain')?'rain':'generic';
  const level=maximum===0?'verylow':maximum<30?'low':maximum<60?'medium':'high';
  const prefix={verylow:'Mycket låg risk',low:'Låg risk',medium:'Medelhög risk',high:'Hög risk'}[level];
  const text=kind==='hail'?'Hagel möjligt':kind==='none'?prefix:`${prefix} för ${labels[kind]}`;
  return {percent: maximum>0&&maximum<1?'<1':Math.round(maximum),level,kind,text,basis:'',
    detail:`Bedömning för närmaste timmen. Klassning från högsta sannolikheten i de hela prognostimmar som överlappar kommande 60 minuter. Det är INTE en uppmätt lokal nederbörd, en exakt sannolikhet för ett rullande 60-minutersintervall eller en observation. Modelltrösklar: 0 % mycket låg, över 0 till under 30 % låg, 30 till under 60 % medelhög, från 60 % hög. Prognosvärde: ${maximum} %. Lokala skurar och lätt duggregn kan missas.`};
}
