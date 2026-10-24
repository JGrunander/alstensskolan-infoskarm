import type { RiskView } from './precipRisk.mjs';
import type { RadarView } from './nowcastRadar.mjs';
import { useLayoutEffect, useRef, useState } from 'react';
import './PrecipRiskTile.css';

export function PrecipRiskTile({forecast,radar}: {forecast: RiskView;radar?: RadarView}) {
  const bodyRef=useRef<HTMLDivElement>(null);
  const valuesRef=useRef<HTMLDivElement>(null);
  const [scale,setScale]=useState(1);
  useLayoutEffect(()=>{
    const body=bodyRef.current,values=valuesRef.current;
    if(!body||!values)return;
    const measure=()=>{
      const tile=body.parentElement;if(!tile)return;
      const base=parseFloat(getComputedStyle(tile).fontSize);
      const img=body.querySelector('img');
      const room=body.clientWidth-(img?.getBoundingClientRect().width??0)-parseFloat(getComputedStyle(body).columnGap)-2;
      if(room<=0||body.clientHeight<=2)return;
      const probe=values.cloneNode(true) as HTMLDivElement;
      probe.style.cssText=`position:fixed;visibility:hidden;left:0;top:0;width:${room}px;font-size:${base}px`;
      document.body.appendChild(probe);
      let next=1;
      for(let i=0;i<12;i++){
        probe.style.fontSize=`${base*next}px`;
        const width=Math.max(...Array.from(probe.children).map(x=>x.scrollWidth));
        const height=probe.getBoundingClientRect().height;
        if(width<=room&&height<=body.clientHeight-2)break;
        next*=Math.min(.98,room/Math.max(width,1),(body.clientHeight-2)/Math.max(height,1));
      }
      probe.remove();setScale(prev=>Math.abs(prev-next)<.005?prev:next);
    };
    measure();const observer=new ResizeObserver(measure);observer.observe(body);
    let disposed=false;document.fonts.ready.then(()=>{if(!disposed)measure();});
    return()=>{disposed=true;observer.disconnect();};
  },[forecast.text,forecast.kind]);
  const parts = forecast.text.includes(' för ') ? forecast.text.split(/ (för .+)/).filter(Boolean) : forecast.text.split(' – ');
  const sourceDetail = `${forecast.level === 'radar' ? 'MET Norway • radarprognos' : 'Open-Meteo • prognos'}. ${radar?.detail ?? 'Radar ej tillgänglig'}`;
  return <div data-weather-tile data-precip-risk className="precip-risk" title={`${forecast.detail} ${sourceDetail}`}
    aria-label={`Nederbördsrisk närmaste timmen: ${forecast.text}. ${forecast.detail} ${sourceDetail}`}>
    <div className="precip-risk__title">Nederbördsrisk<br/>närmaste timmen</div>
    <div ref={bodyRef} className="precip-risk__body">
      <img className="precip-risk__icon" src={`/weather-icons/precip-risk/${forecast.kind}.svg`} alt=""/>
      <div ref={valuesRef} className="precip-risk__values" style={{fontSize:`${scale}em`}}>
        <div className="precip-risk__status">{parts.map((part,index)=><span key={index} style={{display:"block"}}>{part}</span>)}</div>
      </div>
    </div>
  </div>;
}
