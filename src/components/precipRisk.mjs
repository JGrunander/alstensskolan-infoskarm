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
  return `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=precipitation_probability,precipitation,rain,showers,snowfall,weather_code,temperature_2m&temperature_unit=celsius&timeformat=unixtime&timezone=UTC&past_hours=1&forecast_hours=6`;
}
export function parseRisk(json,receivedAtMs,location=SCHOOL_LOCATION){
  const h=json?.hourly;
  if(!num(receivedAtMs)||!Array.isArray(h?.time)||!h.time.length)throw Error('Prognos saknas');
  if(json.hourly_units?.precipitation_probability!=='%'||json.hourly_units?.time!=='unixtime')throw Error('Fel enhet');
  if(!Array.isArray(h.precipitation_probability)||h.precipitation_probability.length!==h.time.length)throw Error('Risk saknas');
  const field=(k,u)=>Array.isArray(h[k])&&h[k].length===h.time.length&&json.hourly_units?.[k]===u?h[k]:[];
  const total=field('precipitation','mm'),rain=field('rain','mm'),showers=field('showers','mm'),snow=field('snowfall','cm'),codes=field('weather_code','wmo code'),temperatures=field('temperature_2m','°C');
  const slots=h.time.map((t,i)=>{
    if(!num(t))throw Error('Ogiltig tid');
    // Open-Meteo hourly precipitation probability belongs to the PRECEDING hour.
    return {startMs:t*1000-HOUR_MS,endMs:t*1000,probability:h.precipitation_probability[i],precipitation:total[i],rain:rain[i],showers:showers[i],snow:snow[i],code:codes[i],temperature:temperatures[i]};
  });
  for(let i=1;i<slots.length;i++) if(slots[i].startMs!==slots[i-1].endMs)throw Error('Prognoslucka');
  return {version:4,source:'open-meteo-hourly',receivedAtMs,location:{...location},slots};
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
// User-approved fallback only; this does not turn temperature into an explicit weather-service type.
export function temperatureKind(value){
  if(!num(value)||value < -90 || value > 60)return 'generic';
  return value>1?'rain':value < -1?'snow':'mixed';
}
const labels={rain:'regn',hail:'hagel',snow:'snö',mixed:'regn/snö'};
// The risk percentage remains Open-Meteo's; optional SMHI data only resolves type.
export function supplementRiskTypes(data,json,nowMs,location=SCHOOL_LOCATION) {
  if(describeRisk(data,nowMs,location).kind==='unknown')return data;
  const created=Date.parse(json?.createdTime),reference=Date.parse(json?.referenceTime);
  if(![created,reference].every(num)||created>nowMs+60000||reference>nowMs+60000||nowMs-created>120*60000||nowMs-reference>120*60000)return data;
  const c=json?.geometry?.coordinates;
  if(json?.geometry?.type!=='Point'||!Array.isArray(c)||c.length!==2||!c.every(num))return data;
  const km=Math.hypot((c[1]-location.latitude)*111.2,(c[0]-location.longitude)*111.2*Math.cos(location.latitude*Math.PI/180));
  if(km>10||!Array.isArray(json?.timeSeries))return data;
  const snowCodes=new Set([15,16,17,25,26,27]),mixedCodes=new Set([12,13,14,22,23,24]),rainCodes=new Set([8,9,10,18,19,20]);
  const rows=json.timeSeries.map(row=>({start:Date.parse(row?.intervalParametersStartTime),end:Date.parse(row?.time),code:row?.data?.symbol_code})).filter(row=>num(row.start)&&num(row.end)&&row.end-row.start===HOUR_MS);
  let changed=false;
  const slots=data.slots.map(slot=>{
    if(slot.probability<=0||slot.endMs<=nowMs||slot.startMs>nowMs+2*HOUR_MS)return slot;
    const row=rows.find(row=>row.start===slot.startMs&&row.end===slot.endMs);
    const kind=snowCodes.has(row?.code)?'snow':mixedCodes.has(row?.code)?'mixed':rainCodes.has(row?.code)?'rain':null;
    if(!kind||(kind!=='mixed'&&kindFor(slot)!=='generic'))return slot;
    changed=true;return {...slot,typeKind:kind};
  });
  return changed?{...data,slots,typeSupport:{source:'SMHI SNOW',createdAtMs:created,referenceAtMs:reference}}:data;
}

const missing=(s='Prognos saknas')=>({percent:null,level:'unknown',kind:'unknown',text:s,basis:'',detail:s});
export function describeRisk(data,nowMs,location=SCHOOL_LOCATION,windowStart=nowMs){
  if(!data||!num(nowMs))return missing();
  if(data.version!==4||data.source!=='open-meteo-hourly'||data.location?.latitude!==location.latitude||data.location?.longitude!==location.longitude)return missing();
  if(!num(data.receivedAtMs)||data.receivedAtMs>nowMs+60000||nowMs-data.receivedAtMs>MAX_AGE_MS)return missing('Prognos inaktuell');
  if(!Array.isArray(data.slots))return missing();
  const until=windowStart+HOUR_MS;
  const slots=data.slots.filter(s=>s&&s.endMs>windowStart&&s.startMs<until);
  if(!slots.length||slots[0].startMs>windowStart||slots.at(-1).endMs<until)return missing();
  for(let i=0;i<slots.length;i++){
    const s=slots[i];if(!num(s.startMs)||!num(s.endMs)||s.endMs-s.startMs!==HOUR_MS||!probability(s.probability)||(i&&s.startMs!==slots[i-1].endMs))return missing();
  }
  // Deliberately conservative: this is a classification of overlapping *hourly*
  // probabilities, not a measured chance for an exact rolling sixty-minute window.
  const maximum=Math.max(...slots.map(s=>s.probability));
  const support=data.typeSupport;
  const supportFresh=support?.source==='SMHI SNOW'&&[support.createdAtMs,support.referenceAtMs].every(t=>num(t)&&t<=nowMs+60000&&nowMs-t<=120*60000);
  const resolved=slots.filter(s=>s.probability>0).map(s=>{
    if(supportFresh&&s.typeKind==='mixed')return {kind:'mixed',estimated:false,smhiMixed:true};
    const primary=kindFor(s);
    if(primary!=='generic')return {kind:primary,estimated:false};
    if(supportFresh&&['rain','snow','mixed'].includes(s.typeKind))return {kind:s.typeKind,estimated:false};
    const inferred=maximum>5?temperatureKind(s.temperature):'generic';
    return {kind:inferred,estimated:inferred!=='generic'};
  });
  const kinds=new Set(resolved.map(s=>s.kind));
  const kind=maximum<=5?'generic':kinds.has('hail')?'hail':kinds.has('mixed')||(kinds.has('rain')&&kinds.has('snow'))?'mixed':kinds.has('snow')?'snow':kinds.has('rain')?'rain':'generic';
  const estimated=maximum>5&&kind!=='hail'&&resolved.some(s=>s.estimated);
  const level=maximum<=5?'minimal':maximum<30?'low':maximum<60?'medium':'high';
  const prefix={minimal:'Liten risk',low:'Låg risk',medium:'Mellan risk',high:'Hög risk'}[level];
  const text=`${prefix} för ${labels[kind] || 'nederbörd'}`;
  const amounts=slots.map(s=>s.precipitation);
  const outlook=amounts.every(amount)?amounts.every(n=>n>=0.1)?'wet':amounts.every(n=>n<0.1)?'dry':'mixed':'unknown';
  return {outlook,percent: maximum>0&&maximum<1?'<1':Math.round(maximum),level,kind,text,estimated,smhiMixed:kind==='mixed'&&resolved.some(s=>s.smhiMixed),basis:'',
    detail:`Bedömning för närmaste timmen. Klassning från högsta sannolikheten i de hela prognostimmar som överlappar kommande 60 minuter. Det är INTE en uppmätt lokal nederbörd, en exakt sannolikhet för ett rullande 60-minutersintervall eller en observation. Modelltrösklar: 0–5 % liten, över 5 till under 30 % låg, 30 till under 60 % mellan, från 60 % hög. Vid 0–5 % visas nederbörd; över 5 % används prognosens typ i första hand; annars en temperaturbaserad reservbedömning för samma prognostimme (−1/+1 °C-gränser). Saknas giltig temperatur visas nederbörd. Prognosvärde: ${maximum} %. Sannolikheten avser all nederbörd, inte en separat sannolikhet för varje typ eller hagel. ${estimated?'Temperaturbaserad reservbedömning: över +1 °C regn, −1 till +1 °C regn/snö, under −1 °C snö. Detta är en uppskattning, inte vädertjänstens uttryckliga typangivelse.':''} ${supportFresh?'Kompletterande typstöd från SMHI SNOW för samma prognostimmar.':'Typ från Open-Meteos mängder/väderkoder när tillgänglig.'} Lokala skurar och lätt duggregn kan missas.`};
}

/** Describe ongoing precipitation using the main current-weather code.
 * Hourly amounts cannot establish an exact stopping minute. */
export function describeOngoingPrecip(risk, code) {
  const kind=[71,73,75,77,85,86,1003].includes(code)?'snow':[1001,1002].includes(code)?'mixed':[96,99].includes(code)?'hail':[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)?'rain':null;
  if(!kind)return risk;
  const label=[51,53,55,56,57].includes(code)?'Duggregn':kind==='rain'?'Regn':kind==='snow'?'Snö':kind==='hail'?'Hagel':'Regn/snö';
  const text=risk.outlook==='wet'?`${label} fortsätter`:risk.outlook==='dry'?`${label} väntas sluta`:risk.outlook==='mixed'?`${label} och uppehåll`:`${label} nu – fortsättning osäker`;
  return {...risk,kind,percent:null,level:'ongoing',text,
    detail:`Aktuell modellprognos anger ${label.toLowerCase()}. Fortsättningen bedöms från nederbördsmängder i prognostimmarna som överlappar kommande 60 minuter; ingen exakt sluttid eller lokal mätning. ${risk.detail}`};
}

/** Keep the hourly probability when the sources disagree on precipitation type. */
export function confirmRiskType(risk, currentKind, upcomingKinds = []) {
  if (risk.kind === 'mixed' && risk.smhiMixed) return risk;
  const types = ['rain', 'snow', 'mixed'];
  if (!types.includes(currentKind) || !types.includes(risk.kind) || currentKind === risk.kind) return risk;
  if (!risk.estimated && upcomingKinds.includes(risk.kind)) {
    return {...risk, detail: `En färsk 15-minutersprognos från MET Norway stöder ${labels[risk.kind]} senare under timmen. ${risk.detail}`};
  }
  return {...risk, kind: 'generic',
    text: risk.text.replace(/för (?:regn\/snö|regn|snö)$/i, 'för nederbörd'),
    detail: `Nu och timprognosen anger olika nederbördstyper. Korttidsprognosen ger inget tydligt stöd för den avvikande typen. ${risk.detail}`};
}

export function describeTargetRisk(data, nowMs) {
  const target = nowMs + HOUR_MS;
  const slot = data?.slots?.find(s => s.startMs < target && target <= s.endMs);
  const q = data?.quarters;
  const i = q?.time?.findIndex(t => t * 1000 <= target && target < t * 1000 + 900000);
  if (!slot || !Number.isInteger(q?.weather_code?.[i])) return missing();
  const sample = {...slot, code:q.weather_code[i], temperature:q.temperature_2m?.[i],
    rain:q.rain?.[i], showers:q.showers?.[i], snow:q.snowfall?.[i]};
  // Classify one selected hour using the existing levels and type rules.
  const view = describeRisk({...data, slots:[sample]}, nowMs, SCHOOL_LOCATION, slot.startMs);
  if (view.kind === 'unknown') return view;
  return {...view, detail:`Prognos en timme framåt. Open-Meteos nederbördsrisk för måltimens prognos är ${slot.probability} %. Nederbördstyp från måltidens kvartprognos med befintligt typstöd.`};
}
