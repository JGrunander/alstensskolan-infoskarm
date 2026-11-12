import { saturdayPrecipDemo, DEMO_END_MS } from './saturdayPrecipDemo.mjs';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { amountText, gaugeItems, gaugeScale, isTodayPrecipFresh, localStamp, rectanglesOverlap } from './todayPrecip.mjs';
import type { TodayPrecip } from './todayPrecip.mjs';
import './TodayPrecipGauge.css';

// A garden rain gauge: broad collecting funnel, transparent graduated cylinder,
// support stake and a waterline driven by the *actual model-derived daily amount*.
// SVG stays crisp on 1920×1080 TVs and never contains a hard-coded example value.
export function PrecipGaugeIcon({kind,value}:{kind:'rain'|'snow';value:number}) {
 const id=useId().replace(/:/g,'');
 const max=gaugeScale(value);
 const fraction=Math.min(1,Math.max(0,value/max));
 const waterY=76-48*fraction;
 if(kind==='snow'){
  const height=44*fraction, y=53-height;
  return <svg viewBox="0 0 48 64" aria-hidden="true" className="today-precip__icon today-precip__icon--snow">
   <defs><linearGradient id={id}><stop stopColor="var(--today-precip-snow-light)"/><stop offset="1" stopColor="var(--today-precip-snow-dark)"/></linearGradient></defs>
   <path d="M29 6h9v51h-9Z" fill="var(--today-precip-ruler)" stroke="var(--today-precip-outline)" strokeWidth="1.4"/>
   {[0,1,2,3,4].map(n=><path key={n} d={`M29 ${53-n*11}h${n%2?4:7}`} stroke="var(--today-precip-outline)" strokeWidth="1.2"/>)}
   {height>0&&<path d={`M3 57V${y+4}Q9 ${y-3} 16 ${y+1}Q22 ${y-4} 29 ${y+1}V57Z`} fill={`url(#${id})`} stroke="var(--today-precip-snow-outline)" strokeWidth="1.2"/>}
   <path d="M3 58h38" stroke="var(--today-precip-snow-outline)" strokeWidth="1.5"/>
   <text x="43" y="9" textAnchor="end" fill="var(--today-precip-scale-ink)" fontSize="6">{max}</text>
  </svg>;
 }
 return <svg viewBox="0 0 70 90" className="today-precip__icon today-precip__icon--rain" aria-hidden="true">
  <defs>
   <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
    <stop stopColor="#e6f8ff" stopOpacity=".97"/>
    <stop offset=".48" stopColor="#f6fcff" stopOpacity=".72"/>
    <stop offset="1" stopColor="#a5daf4" stopOpacity=".85"/>
   </linearGradient>
   <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
    <stop stopColor="#2dc5fa"/><stop offset="1" stopColor="#086bd2"/>
   </linearGradient>
   <linearGradient id={`${id}-funnel`} x1="0" y1="0" x2="0" y2="1">
    <stop stopColor="#81d5fb"/><stop offset="1" stopColor="#4486bb"/>
   </linearGradient>
   <clipPath id={`${id}-tube`}><rect x="23" y="21" width="27" height="56" rx="4"/></clipPath>
  </defs>
  {/* Dark mounting stake distinguishes this from a drink or laboratory glass. */}
  <rect x="8" y="29" width="7" height="57" rx="3" fill="#304d63"/>
  <rect x="7" y="34" width="17" height="14" rx="3" fill="#36556b" stroke="#173750" strokeWidth="2"/>
  <circle cx="13" cy="41" r="2.15" fill="#d9e9f3" stroke="#19354e" strokeWidth=".8"/>
  <rect x="20" y="17" width="33" height="64" rx="6" fill={`url(#${id}-glass)`} stroke="#123b61" strokeWidth="3"/>
  <g clipPath={`url(#${id}-tube)`}>
   {fraction>0&&<>
    <rect x="21" y={waterY} width="31" height={79-waterY} fill={`url(#${id}-water)`}/>
    <path d={`M22 ${waterY+1}q7 -3 14 0t16 0`} fill="none" stroke="#8fe7ff" strokeWidth="2"/>
   </>}
   <path d="M27 24v46" stroke="white" opacity=".7" strokeWidth="3.2" strokeLinecap="round"/>
  </g>
  {[0,1,2,3,4].map(n=><path key={n} d={`M${n%2===0?40:44} ${75-n*12}h7`} stroke="#16446e" strokeWidth="2.2" strokeLinecap="round"/>)}
  <text x="37" y="77.5" fontSize="6.4" fontWeight="800" textAnchor="end" fill="#173f65">0</text>
  <text x="37" y="29.5" fontSize="6.4" fontWeight="800" textAnchor="end" fill="#173f65">{max}</text>
  <path d="M6 9Q35 2 64 9L53 23H19Z" fill={`url(#${id}-funnel)`} stroke="#153f62" strokeWidth="2.8" strokeLinejoin="round"/>
  <path d="M9 9Q35 4 61 9" fill="none" stroke="#d5f4ff" strokeWidth="2.5" strokeLinecap="round"/>
  <path d="M19 23H53" stroke="#153f62" strokeWidth="3.3" strokeLinecap="round"/>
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
 const demo=saturdayPrecipDemo(clock,typeof window==='undefined'?'':window.location.search);
 const shown=demo??data;
 const ref=useRef<HTMLDivElement>(null);
 const [fits,setFits]=useState(true);
 const fresh=!!shown&&(!!demo||isTodayPrecipFresh(shown,Math.max(nowMs,clock)));
 const qualifying=shown&&fresh?gaugeItems(shown):[];
 // Keep the empty garden gauge visible on dry days, too, rather than
 // disappearing for totals below 1 mm. No fabricated rain is introduced.
 const items=qualifying.length?qualifying:(shown&&fresh?[{kind:'rain' as const,value:shown.rainMm,label:`Regnat ≈ ${amountText(shown.rainMm,'mm')}`}]:[]);
 useLayoutEffect(()=>{
  const el=ref.current, col=el?.parentElement;if(!el||!col)return;
  const icon=col.querySelector('.weather-summary-v2__icon');
  const chip=col.querySelector(':scope > span');
  if(!icon||!chip){setFits(false);return;}
  const measure=()=>{
   const a=el.getBoundingClientRect(),b=icon.getBoundingClientRect(),c=chip.getBoundingClientRect();
   setFits(!rectanglesOverlap(a,b)&&!rectanglesOverlap(a,c));
  };
  const ro=new ResizeObserver(measure);[col,el,icon,chip].forEach(target=>ro.observe(target));measure();
  let stopped=false;document.fonts.ready.then(()=>{if(!stopped)measure();});
  return ()=>{stopped=true;ro.disconnect();};
 },[shown?.date,shown?.rainMm,shown?.snowCm,items.length,!!demo]);
 if(!shown||items.length===0)return null;
 const through=localStamp(shown.throughMs).slice(11);
 const title=demo ? `TEST – påhittat exempel för placering lördag 24 oktober 2026. ${items.map(i=>i.label).join(" och ")}. Stängs automatiskt vid midnatt till söndag.` : `Beräknad nederbörd idag sedan midnatt till kl ${through}. ${items.map(i=>i.label).join(' och ')}. Vädermodell från ${shown.source}, ingen lokal mätning. Nysnö är dagens snöfall, inte snödjupet på marken.`;
 return <div ref={ref} className={`today-precip ${items.length>1?'today-precip--mixed':''}`} style={{visibility:fits?'visible':'hidden'}} title={title} aria-label={title}>
  {demo&&<span className="today-precip__test">TEST</span>}
  {items.map(item=><div className="today-precip__item" key={item.kind}>
   <PrecipGaugeIcon kind={item.kind} value={item.value}/>
   <span className="today-precip__amount">
    {items.length>1
      ? <span className="today-precip__mixed-label">{item.kind==='rain'?'Regn':'Snö'} ≈ {amountText(item.value,item.kind==='rain'?'mm':'cm')}</span>
      : <><span className="today-precip__kind">{item.kind==='rain'?'Regn idag':'Snö idag'}</span><span className="today-precip__value">≈ {amountText(item.value,item.kind==='rain'?'mm':'cm')}</span></>}
   </span>
  </div>)}
 </div>;
}

