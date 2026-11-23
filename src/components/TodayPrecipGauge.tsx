import { saturdayPrecipDemo, DEMO_END_MS } from './saturdayPrecipDemo.mjs';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { amountText, gaugeItems, gaugeScale, gaugeFitScale, isTodayPrecipFresh, localStamp } from './todayPrecip.mjs';
import type { TodayPrecip } from './todayPrecip.mjs';
import './TodayPrecipGauge.css';

// A garden rain gauge: broad collecting funnel, transparent graduated cylinder,
// support stake and a waterline driven by the *actual model-derived daily amount*.
// SVG stays crisp on 1920×1080 TVs and never contains a hard-coded example value.
export function PrecipGaugeIcon({kind,value}:{kind:'rain'|'snow';value:number}) {
 const id=useId().replace(/:/g,'');
 const max=gaugeScale(value);
 const fraction=Math.min(1,Math.max(0,value/max));
 if(kind==='snow'){
  // Approved option 1: snow mound, green measuring stick and blue snowflake.
  // Symbolic illustration; the label below reports today's snowfall, not ground depth.
  return <svg viewBox="0 0 90 120" aria-hidden="true" className="today-precip__icon today-precip__icon--snow">
   <defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#ffffff"/><stop offset="1" stopColor="#c5eafb"/></linearGradient></defs>
   <rect x="61" y="10" width="19" height="96" rx="3" fill="#a6d98a" stroke="#075237" strokeWidth="4"/>
   {[0,1,2,3,4].map(n=><path key={n} d={`M62 ${25+n*17}h${n%2?8:12}`} stroke="#075237" strokeWidth="4" strokeLinecap="round"/>)}
   <g stroke="#087fc5" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d="M30 12v38M14 21l32 20M14 41l32-20"/>
    <path d="m24 17 6 6 6-6m-12 27 6-6 6 6M15 28l8-2-1-8m16 26-1-8 8-2M14 35l8 2 1 8m14-26 1 8 8 2"/>
   </g>
   <path d="M7 104q0-12 13-14 1-19 17-22 16-4 24 14 17-3 21 13 8 2 6 12H10q-5 0-3-3Z" fill={`url(#${id})`} stroke="#075237" strokeWidth="4" strokeLinejoin="round"/>
   <path d="M14 101q12-12 23-4 12-10 25-1 8-5 18 5" fill="none" stroke="#b4e4fa" strokeWidth="5" strokeLinecap="round"/>
  </svg>;
 }
 // Compact garden gauge with the plastic mounting stake on the left.
 // Water fills the graduated tube using the real daily amount and scale.
 const waterTop=99-72*fraction;
 return <svg viewBox="0 0 90 120" className="today-precip__icon today-precip__icon--rain" aria-hidden="true">
  <defs>
   <linearGradient id={`${id}-glass`} x1="0" x2="1"><stop stopColor="#c5eafb" stopOpacity=".8"/><stop offset=".4" stopColor="#f5fcff" stopOpacity=".65"/><stop offset="1" stopColor="#a3d8ed" stopOpacity=".8"/></linearGradient>
   <linearGradient id={`${id}-water`} x2="0" y2="1"><stop stopColor="#45c9ff"/><stop offset="1" stopColor="#088cda"/></linearGradient>
   <linearGradient id={`${id}-post`}><stop stopColor="#087540"/><stop offset=".5" stopColor="#29a65b"/><stop offset="1" stopColor="#075b36"/></linearGradient>
   <clipPath id={`${id}-tube`}><path d="M38 25h31v68q0 9-15.5 9T38 93Z"/></clipPath>
  </defs>
  {/* Ground and grass keep the stake visibly planted, on the collector's left. */}
  <path d="M5 112q13-10 27-5q23-8 51 5Z" fill="#937045"/>
  <path d="M4 111l-3-9 9 6-1-14 8 13 4-11 3 13 8-7 2 9m34-1 6-12 1 11 9-8-3 12" fill="#65ab35" stroke="#65ab35" strokeWidth="2" strokeLinejoin="round"/>
  <rect x="14" y="29" width="11" height="80" rx="3" fill={`url(#${id}-post)`} stroke="#075237" strokeWidth="2.6"/>
  <ellipse cx="19.5" cy="29" rx="5.5" ry="3" fill="#31b769" stroke="#075237" strokeWidth="2"/>
  <rect x="19" y="48" width="24" height="14" rx="3" fill="#169252" stroke="#075237" strokeWidth="2.6"/>
  <circle cx="27" cy="55" r="4" fill="#d4e7db" stroke="#075237" strokeWidth="1.8"/>
  <path d="M25 55h4" stroke="#075237" strokeWidth="1.5"/>
  {/* Clear flared collector, a few bold ticks, and the dynamic blue waterline. */}
  <path d="M29 10h49L69 27v66q0 10-15.5 10T38 93V27Z" fill={`url(#${id}-glass)`} stroke="#075237" strokeWidth="3.2" strokeLinejoin="round"/>
  <g clipPath={`url(#${id}-tube)`}>
   {fraction>0&&<>
    <rect x="36" y={waterTop} width="36" height={105-waterTop} fill={`url(#${id}-water)`}/>
    <ellipse cx="53.5" cy={waterTop} rx="16" ry="2.7" fill="#79ddff" stroke="#168dce" strokeWidth="1"/>
   </>}
   <path d="M43 30v60" stroke="white" strokeOpacity=".85" strokeWidth="3.4" strokeLinecap="round"/>
  </g>
  {[0,1,2,3,4].map(n=><path key={n} d={`M51 ${99-n*18}h10`} stroke="#075237" strokeWidth="2.6" strokeLinecap="round"/>)}
  <ellipse cx="53.5" cy="10" rx="24.5" ry="5.2" fill="#e3f5ff" stroke="#075237" strokeWidth="3.2"/>
  <path d="M35 9q18-5 37 0" fill="none" stroke="white" strokeWidth="2.2"/>
 </svg>;
}

export function TodayPrecipGauge({data,nowMs}:{data?:TodayPrecip|null;nowMs:number}) {
 const [clock,setClock]=useState(()=>Date.now());
 useEffect(()=>{
  const update=()=>setClock(Date.now());
  const tick=setInterval(update,15000);
  const remaining=DEMO_END_MS-Date.now();
  const deadline=remaining>0&&remaining<2147483647?setTimeout(update,remaining+10):undefined;
  window.addEventListener('focus',update);document.addEventListener('visibilitychange',update);
  return ()=>{clearInterval(tick);if(deadline!==undefined)clearTimeout(deadline);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);};
 },[]);
 const search=typeof window==='undefined'?'':window.location.search;
 const demo=saturdayPrecipDemo(clock,search);
 const [saved,setSaved]=useState<TodayPrecip|null>(() => {
   try { return JSON.parse(localStorage.getItem('school_daily_accumulation') || 'null'); } catch { return null; }
 });
 useEffect(()=>{
   if (!data || !isTodayPrecipFresh(data,Date.now())) return;
   setSaved(data);
   try {localStorage.setItem('school_daily_accumulation',JSON.stringify(data));} catch {}
 },[data]);
 const time=Math.max(nowMs,clock);
 const previous=saved && Number.isFinite(saved.receivedAtMs) && saved.receivedAtMs<=time && saved.date===localStamp(time).slice(0,10) && isTodayPrecipFresh(saved,saved.receivedAtMs) ? saved : null;
 const shown=demo??(data && isTodayPrecipFresh(data,time) ? data : previous);
 const ref=useRef<HTMLDivElement>(null);
 const [fitScale,setFitScale]=useState<number|null>(1);
 const fresh=!!shown&&(!!demo||isTodayPrecipFresh(shown,Math.max(nowMs,clock)));
 const items=shown?gaugeItems(shown):[];
 const generalLabel=!demo&&(items.length!==1||shown?.confirmedKind!==items[0]?.kind);
 const sharedLabel=generalLabel&&items.length>1;
 // Missing or stale model data must never silently look like dry weather.
 const updatedAt=shown&&fresh?localStamp(shown.receivedAtMs).slice(11):null;
 const through=shown&&fresh?localStamp(shown.throughMs).slice(11):null;
 const title=demo
  ? 'TEST – påhittat exempel för placering lördag 24 oktober 2026.'
  : fresh && shown
  ? `Beräknad nederbörd från Open-Meteo sedan midnatt till kl ${through}, uppdaterad kl ${updatedAt}. Inte en lokal uppmätt mängd.${generalLabel && items.length===1 ? ` Beloppet visar den redovisade delmängden (${items[0].kind==='rain'?'regn i mm':'snö i cm'}).` : ''}`
  : shown ? `Senast beräknad mängd till kl ${localStamp(shown.throughMs).slice(11)}.` : 'Nederbördsuppgift saknas eller har blivit inaktuell. Inget nollvärde antas.';

 useLayoutEffect(()=>{
  const el=ref.current,col=el?.parentElement;
  if(!el||!col)return;
  const icon=col.querySelector('.weather-summary-v2__icon');
  const chip=col.querySelector(':scope > span');
  if(!icon||!chip){setFitScale(null);return;}
  const measure=()=>{
   const a=el.getBoundingClientRect(),bounds=col.getBoundingClientRect();
   const next=gaugeFitScale(
    {left:a.left,top:a.top},
    {width:Math.max(el.offsetWidth,el.scrollWidth),height:Math.max(el.offsetHeight,el.scrollHeight)},
    [icon.getBoundingClientRect(),chip.getBoundingClientRect()],bounds);
   setFitScale(current=>current===next?current:next);
  };
  const ro=new ResizeObserver(measure);
  [col,el,icon,chip].forEach(target=>ro.observe(target));
  measure();
  let stopped=false;
  document.fonts.ready.then(()=>{if(!stopped)measure();});
  return ()=>{stopped=true;ro.disconnect();};
 },[shown?.date,shown?.rainMm,shown?.snowCm,items.length,generalLabel,fresh,!!demo]);

 // Under the threshold (or with stale data), the corner stays clear.
 if(items.length===0)return null;
 return <div ref={ref} className={`today-precip ${items.length>1?'today-precip--mixed':generalLabel?'today-precip--general':''}`} style={{transform:`scale(${fitScale??1})`,transformOrigin:'top left',visibility:fitScale===null?'hidden':'visible'}} title={title} aria-label={`Idag. ${items.map(item=>item.label).join(', ')}. ${title}`}>
   <span className="today-precip__day">IDAG</span>
   {sharedLabel&&<span className="today-precip__heading">NEDERBÖRD</span>}
   {items.map(item=><div className="today-precip__item" key={item.kind}>
    <PrecipGaugeIcon kind={item.kind} value={item.value}/>
    <span className="today-precip__amount">
     <span className="today-precip__kind">{generalLabel&&!sharedLabel?'NEDERBÖRD':item.kind==='rain'?'REGN':'SNÖ'}</span>
     <span className="today-precip__value">≈ {amountText(item.value,item.kind==='rain'?'mm':'cm')}</span>
     {!fresh&&shown&&<small>t.o.m. {localStamp(shown.throughMs).slice(11)}</small>}
    </span>
   </div>)}
  </div>;
}
