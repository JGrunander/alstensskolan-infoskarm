import type { RiskView } from './precipRisk.mjs';
import type { RadarView } from './nowcastRadar.mjs';
import { useLayoutEffect, useRef, useState } from 'react';
import './PrecipRiskTile.css';


import { riskIconUrl } from './weather-summary/precipIcons.mjs';

const TITLE_EM = 1.524310326; // Short heading enlarged by another 10%; fitting still protects tile bounds.

export function PrecipRiskTile({forecast,radar,large=false}: {large?: boolean;forecast: RiskView;radar?: RadarView}) {
  const iconKind = forecast.kind === 'generic' && ['medium', 'high'].includes(forecast.level)
    ? 'mixed'
    : forecast.kind;
  const bodyRef=useRef<HTMLDivElement>(null);
  const valuesRef=useRef<HTMLDivElement>(null);
  const [scale,setScale]=useState(1);
  const [titleScale,setTitleScale]=useState(1);
  useLayoutEffect(()=>{
    const body=bodyRef.current,values=valuesRef.current;
    if(!body||!values)return;
    const measure=()=>{
      const tile=body.parentElement;if(!tile)return;
      const tileStyle=getComputedStyle(tile);
      const boost=parseFloat(tileStyle.getPropertyValue('--precip-text-boost')) || (large?1.1:1);
      const base=parseFloat(tileStyle.fontSize)*boost;
      const title=tile.querySelector('.precip-risk__title') as HTMLElement;
      if(title){
        const probe=title.cloneNode(true) as HTMLElement;
        probe.style.cssText=`position:fixed;visibility:hidden;width:max-content;font-size:${base*TITLE_EM}px;white-space:nowrap`;
        document.body.appendChild(probe);
        const next=Math.min(1,body.clientWidth/Math.max(1,probe.getBoundingClientRect().width));
        probe.remove();setTitleScale(prev=>Math.abs(prev-next)<.005?prev:next);
      }
      // One target, with no second multiplier on the child status. Measure
      // an unfitted clone against the stable body, including both lines.
      const valuesBase=parseFloat(tileStyle.fontSize)*(large ? 2.35 : 1.85);
      const img=body.querySelector('img');
      const room=body.clientWidth-(img?.getBoundingClientRect().width??0)-parseFloat(getComputedStyle(body).columnGap)-2;
      if(room<=0||body.clientHeight<=2)return;
      const probe=values.cloneNode(true) as HTMLDivElement;
      probe.style.cssText=`position:fixed;visibility:hidden;left:0;top:0;width:${room}px;font-size:${valuesBase}px`;
      document.body.appendChild(probe);
      let next=1;
      for(let i=0;i<12;i++){
        probe.style.fontSize=`${valuesBase*next}px`;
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
  },[forecast.text,forecast.kind,large]);
  const displayText = forecast.kind === 'mixed'
    ? forecast.text.replace(/regn\/snö/gi, match => match[0] === 'R' ? 'Snöblandat regn' : 'snöblandat regn')
    : forecast.text;
  const parts = displayText.includes(' för ') ? displayText.split(/ (för .+)/).filter(Boolean) : displayText.split(' – ');
  const sourceDetail = `${forecast.level === 'radar' ? 'MET Norway • radarprognos' : 'Open-Meteo • prognos'}. ${radar?.detail ?? 'Radar ej tillgänglig'}`;
  return <div data-weather-tile data-precip-risk className="precip-risk" title={`${forecast.detail} ${sourceDetail}`}
    aria-label={`Nederbördsrisk om en timme: ${displayText}. ${forecast.detail} ${sourceDetail}`}>
    <div className="precip-risk__title" style={{whiteSpace:large?'nowrap':'normal',fontSize:`calc(${TITLE_EM*titleScale}em * var(--precip-text-boost, ${large?1.1:1}))`}}>NÄRMASTE 60MIN</div>
    <div ref={bodyRef} className="precip-risk__body">
      <img className="precip-risk__icon" src={riskIconUrl(iconKind === 'unknown' ? 'generic' : iconKind)} alt=""/>
      <div ref={valuesRef} className="precip-risk__values" style={{fontSize:`${scale*(large ? 2.35 : 1.85)}em`}}>
        <div className="precip-risk__status">{parts.map((part,index)=><span key={index} style={{display:"block",whiteSpace:"nowrap"}}>{part}</span>)}</div>
      </div>
    </div>
  </div>;
}

