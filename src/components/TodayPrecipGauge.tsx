import { saturdayPrecipDemo, DEMO_END_MS } from './saturdayPrecipDemo.mjs';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { amountText, gaugeItems, gaugeScale, isTodayPrecipFresh, localStamp, rectanglesOverlap } from './todayPrecip.mjs';
import type { TodayPrecip } from './todayPrecip.mjs';
import './TodayPrecipGauge.css';

export function PrecipGaugeIcon({kind,value}:{kind:'rain'|'snow';value:number}) {
 const id=useId().replace(/:/g,'');
 const max=gaugeScale(value), height=44*Math.min(1,value/max), y=53-height;
 return <svg viewBox="0 0 48 64" aria-hidden="true" className="today-precip__icon">
  <defs><linearGradient id={id}><stop stopColor={kind==='rain'?'var(--today-precip-water-light)':'var(--today-precip-snow-light)'}/><stop offset="1" stopColor={kind==='rain'?'var(--today-precip-water-dark)':'var(--today-precip-snow-dark)'}/></linearGradient></defs>
  {kind==='rain'?<>
   <path d="M14 7h20v47q0 5-10 5t-10-5Z" fill="var(--today-precip-glass)" fillOpacity=".4" stroke="var(--today-precip-outline)" strokeWidth="1.7"/>
   {height>0&&<><path d={`M16 ${y}H32V53Q32 57 24 57T16 53Z`} fill={`url(#${id})`}/><ellipse cx="24" cy={y} rx="8" ry="1.3" fill="var(--today-precip-water-surface)"/></>}
   <ellipse cx="24" cy="7" rx="10" ry="2.5" fill="var(--today-precip-glass-rim)" stroke="var(--today-precip-outline)" strokeWidth="1.7"/>
   {[0,1,2,3,4].map(n=><path key={n} d={`M16 ${53-n*11}h${n%2?4:6}`} stroke="var(--today-precip-outline)" strokeWidth="1.2"/>)}
  </>:<>
   <path d="M29 6h9v51h-9Z" fill="var(--today-precip-ruler)" stroke="var(--today-precip-outline)" strokeWidth="1.4"/>
   {[0,1,2,3,4].map(n=><path key={n} d={`M29 ${53-n*11}h${n%2?4:7}`} stroke="var(--today-precip-outline)" strokeWidth="1.2"/>)}
   {height>0&&<path d={`M3 57V${y+4}Q9 ${y-3} 16 ${y+1}Q22 ${y-4} 29 ${y+1}V57Z`} fill={`url(#${id})`} stroke="var(--today-precip-snow-outline)" strokeWidth="1.2"/>}
   <path d="M3 58h38" stroke="var(--today-precip-snow-outline)" strokeWidth="1.5"/>
  </>}
  <text x="43" y="9" textAnchor="end" fill="var(--today-precip-scale-ink)" fontSize="6">{max}</text>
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
 const items=shown&&(demo||isTodayPrecipFresh(shown,Math.max(nowMs,clock)))?gaugeItems(shown):[];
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

