/** MET Norway Nowcast is a radar-assisted FORECAST, not a ground rain gauge.
 * Missing coverage or missing precipitation_rate MUST NOT become "no rain".
 */
export const NOWCAST_MAX_AGE_MS = 12 * 60_000;
const MAX_POINT_DRIFT_MS = 12 * 60_000;
const ONE_HOUR = 60 * 60_000;
const numeric = v => typeof v === 'number' && Number.isFinite(v);
const validRate = v => numeric(v) && v >= 0 && v <= 1000;
const unavailable = (reason='Radarprognos saknas') => ({available:false,currentWet:false,nearWet:false,kind:'unknown',text:reason,detail:reason,source:'MET Norway Nowcast'});

export function classifyRadarSymbol(symbol='') {
  const code=typeof symbol==='string' ? symbol.replace(/_(day|night|polartwilight)$/,'').toLowerCase():'';
  if(code.includes('sleet')) return 'mixed';
  if(code.includes('snow')) return 'snow';
  if(code.includes('rain') || code.includes('drizzle')) return 'rain';
  return 'generic';
}
const pretty={rain:'Regn',snow:'Snö',mixed:'Regn/snö',generic:'Typ osäker'};
/** Accept the raw JSON from the *server-side* MET proxy; no browser MET requests. */
export function describeNowcast(json, fetchedAtMs, nowMs) {
  if(!numeric(nowMs)||!numeric(fetchedAtMs)||fetchedAtMs>nowMs+60_000||nowMs-fetchedAtMs>NOWCAST_MAX_AGE_MS)return unavailable('Radarprognos inaktuell');
  const meta=json?.properties?.meta;
  const generatedAt=Date.parse(meta?.updated_at);
  if(!numeric(generatedAt)||generatedAt>nowMs+60_000||nowMs-generatedAt>NOWCAST_MAX_AGE_MS)return unavailable('Radarprognos inaktuell');
  const coverage=meta?.radar_coverage;
  if(coverage!=='ok')return unavailable(coverage==='no coverage'?'Ingen radartäckning':coverage==='temporarily unavailable'?'Radar tillfälligt nere':'Radartäckning ej verifierad');
  const raw=json?.properties?.timeseries;
  if(!Array.isArray(raw)||!raw.length)return unavailable('Radartidsserie saknas');
  const slots=raw.map(row=>{
    const ms=Date.parse(row?.time);
    const rate=row?.data?.instant?.details?.precipitation_rate;
    return {ms,rate,kind:classifyRadarSymbol(row?.data?.next_1_hours?.summary?.symbol_code ?? row?.data?.next_15_minutes?.summary?.symbol_code ?? ''),row};
  }).filter(s=>numeric(s.ms)&&validRate(s.rate)).sort((a,b)=>a.ms-b.ms);
  if(!slots.length)return unavailable('Radarmätning saknas');
  const past=slots.filter(s=>s.ms<=nowMs);
  const closest=past.at(-1);
  if(!closest||nowMs-closest.ms>MAX_POINT_DRIFT_MS)return unavailable('Radarprognos för gammal eller framtida');
  const next=slots.filter(s=>s.ms>=nowMs-2*60_000&&s.ms<=nowMs+ONE_HOUR);
  // Require coverage at least 45 min into the hour to claim something about next hour.
  if(next.length<3 || next.at(-1).ms < nowMs + 45*60_000 || next.some((s,i)=>i>0 && s.ms-next[i-1].ms>15*60_000))return unavailable('Otillräcklig radartidsserie');
  const currentWet=closest.rate>=0.1;
  const wet=next.filter(s=>s.rate>=0.1);
  const nearWet=wet.length>0;
  const upcomingKinds = [...new Set(wet.filter(s => s.ms > nowMs && s.ms <= nowMs + ONE_HOUR - 15 * 60_000)
    .map(s => classifyRadarSymbol(s.row?.data?.next_15_minutes?.summary?.symbol_code))
    .filter(kind => kind !== 'generic'))];
  const kind = currentWet ? closest.kind : (wet[0]?.kind ?? 'generic');
  const label=pretty[kind] || pretty.generic;
  const text=currentWet? `${label} enligt radar` : nearWet ? `${label} kan komma` : 'Ingen nederbörd i radarprognosen';
  const detail='Radarstödd korttidsprognos från MET Norway, bygger bland annat på svensk väderradar. Visar INTE en lokal markobservation eller statistisk sannolikhet. Lätt duggregn kan missas.';
  return {available:true,currentWet,nearWet,kind,upcomingKinds,text,detail,source:'MET Norway Nowcast',receivedAtMs:fetchedAtMs,rateMmH:closest.rate};
}
/** Merge TWO different evidence types; do not fabricate probabilities from radar rates. */
export function reconcileRadarRisk(risk,radar){
  if(!radar?.available || (!radar.currentWet&&!radar.nearWet))return risk;
  // Radar is evidence of precipitation NOW / near future, not a percentage.
  return {...risk,percent:null,kind:radar.kind==='generic'?'generic':radar.kind,
    text:radar.text,level:'radar', basis:'',
    detail:`${radar.detail} Övrig modelldata: ${risk.detail||'ej tillgänglig'}`};
}
/** Use radar to reconcile the TODAY icon only when a precipitation TYPE is explicit. */
export function radarWeatherCode(existing,radar){
  if(!radar?.available||!radar.currentWet || ![0,1,2,3].includes(existing))return existing;
  if(radar.kind==='rain')return 61;
  if(radar.kind==='snow')return 71;
  if(radar.kind==='mixed')return 1001;
  return existing; // unknown precipitation type: do not guess rain
}
