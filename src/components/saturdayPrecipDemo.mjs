export const DEMO_START_MS = Date.parse('2026-10-24T00:00:00+02:00');
export const DEMO_END_MS = Date.parse('2026-10-25T00:00:00+02:00');
// This is a one-off calendar window, never a recurring every-Saturday override.
// Pure presentation data only: no fetch, storage, cache or weather mutations.
export function saturdayPrecipDemo(nowMs,search=''){
 if(!Number.isFinite(nowMs)||nowMs<DEMO_START_MS||nowMs>=DEMO_END_MS)return null;
 const mode=new URLSearchParams(search).get('nederbord-demo')||'regn';
 if(mode==='av')return null;
 const snow=mode==='sno',mixed=mode==='blandat';
 return {date:'2026-10-24',rainMm:snow?0:2.9,snowCm:snow||mixed?1.5:0,
  throughMs:Math.floor(nowMs/3600000)*3600000,receivedAtMs:nowMs,
  kind:'model',source:'Påhittat lördagsexempel'};
}
