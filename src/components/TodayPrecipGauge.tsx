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
 // Vector version of the approved garden rain collector (clear funnel,
 // graduated cylinder, dark mounting clamp and stake on the right).
 // Only the waterline is dynamic; it uses the existing daily total and scale.
 const waterTop=152-76*fraction;
 return <svg viewBox="0 0 120 180" className="today-precip__icon today-precip__icon--rain" aria-hidden="true">
  <defs>
   <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
    <stop stopColor="#a8dbf7" stopOpacity=".88"/>
    <stop offset=".32" stopColor="#effbff" stopOpacity=".95"/>
    <stop offset=".68" stopColor="#d6f1ff" stopOpacity=".78"/>
    <stop offset="1" stopColor="#81c6ed" stopOpacity=".9"/>
   </linearGradient>
   <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
    <stop stopColor="#64d5ff"/><stop offset=".3" stopColor="#1baded"/><stop offset="1" stopColor="#0878d8"/>
   </linearGradient>
   <linearGradient id={`${id}-funnel`} x1="0" y1="0" x2=".65" y2="1">
    <stop stopColor="#b8e6ff" stopOpacity=".98"/>
    <stop offset=".55" stopColor="#88c9f5" stopOpacity=".9"/>
    <stop offset="1" stopColor="#4297cf" stopOpacity=".96"/>
   </linearGradient>
   <linearGradient id={`${id}-post`} x1="0" y1="0" x2="1" y2="0">
    <stop stopColor="#092d4b"/><stop offset=".5" stopColor="#2d6388"/><stop offset="1" stopColor="#072e51"/>
   </linearGradient>
   <clipPath id={`${id}-tube`}><rect x="39" y="60" width="41" height="96" rx="12"/></clipPath>
  </defs>
  {/* The right-hand stake and screw mount match the approved garden design. */}
  <path d="M90 48q0-5 6-5h3q6 0 6 6v108l-8 17-7-17Z" fill={`url(#${id}-post)`} stroke="#06365c" strokeWidth="2.6"/>
  <path d="M95 51v103" fill="none" stroke="#7ab8db" strokeOpacity=".45" strokeWidth="2.5"/>
  <rect x="77" y="71" width="27" height="20" rx="5" fill="#376f99" stroke="#0a416d" strokeWidth="3"/>
  <circle cx="94" cy="81" r="7" fill="#e5f5ff" stroke="#164b71" strokeWidth="2.2"/>
  <path d="M90 81h8" stroke="#47769c" strokeWidth="1.8" strokeLinecap="round"/>
  {/* The graduated transparent collector. */}
  <rect x="35" y="55" width="49" height="106" rx="17" fill={`url(#${id}-glass)`} stroke="#074477" strokeWidth="4.8"/>
  <g clipPath={`url(#${id}-tube)`}>
   {fraction>0&&<>
    <rect x="36" y={waterTop} width="49" height={158-waterTop} fill={`url(#${id}-water)`}/>
    <path d={`M37 ${waterTop+1}q11 -4 22 0t24 0`} fill="none" stroke="#91e6ff" strokeWidth="2.6"/>
   </>}
   <path d="M44 64v80" stroke="#fff" strokeWidth="4" strokeOpacity=".72" strokeLinecap="round"/>
   <path d="M75 64v80" stroke="#76c7f2" strokeWidth="2" strokeOpacity=".48" strokeLinecap="round"/>
  </g>
  {[0,1,2,3,4,5].map(n=><path key={n} d={`M${n%2===0?57:62} ${148-n*14}h15`} stroke="#0a4979" strokeWidth="3.2" strokeLinecap="round"/>)}
  <path d="M35 149v1q0 11 24 11t24-11" fill="none" stroke="#a6e1ff" strokeWidth="2" opacity=".85"/>
  {/* Wide flared rain funnel with a bright rim. */}
  <path d="M8 26Q60 16 112 26L82 62Q60 70 38 62Z" fill={`url(#${id}-funnel)`} stroke="#074478" strokeWidth="5" strokeLinejoin="round"/>
  <path d="M25 29L49 61" stroke="white" strokeOpacity=".54" strokeWidth="8" strokeLinecap="round"/>
  <path d="M82 31L70 59" stroke="#e9f8ff" strokeOpacity=".46" strokeWidth="6" strokeLinecap="round"/>
  <ellipse cx="60" cy="25" rx="52" ry="11" fill="#8cd3fc" stroke="#054777" strokeWidth="5"/>
  <path d="M22 23Q60 12 98 23" stroke="white" strokeOpacity=".85" strokeWidth="4.2" fill="none" strokeLinecap="round"/>
  <path d="M39 63Q60 67 81 63" stroke="#0a4777" strokeWidth="5" fill="none" strokeLinecap="round"/>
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

