import type { RiskView } from './precipRisk.mjs';
import type { RadarView } from './nowcastRadar.mjs';
import { useLayoutEffect, useRef, useState } from 'react';
import './PrecipRiskTile.css';


const drop = '<path d="M32 6C26 17 15 28 15 40a17 17 0 0 0 34 0C49 28 38 17 32 6Z" fill="#209ded"/>';
const snow = '<g stroke="#209ded" stroke-width="4" stroke-linecap="round"><path d="M32 8v48M11 20l42 24M11 44l42-24M24 13l8 8 8-8M24 51l8-8 8 8M12 29l11-3-3-11M52 35l-11 3 3 11M12 35l11 3-3 11M52 29l-11-3 3-11"/></g>';
const hail = '<circle cx="32" cy="32" r="19" fill="#e6f5ff" stroke="#209ded" stroke-width="4"/>';
function riskIconUrl(kind: string) {
  const shape = kind === 'rain' ? drop : kind === 'snow' ? snow : kind === 'hail' ? hail
    : kind === 'mixed' ? '<g transform="translate(0 8) scale(.65)">'+drop+'</g><g transform="translate(23 19) scale(.6)">'+snow+'</g>'
    : kind === 'generic' ? '<g fill="none" stroke="#209ded" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="9" rx="21" ry="5"/><path d="M11 9l12 16v33h18V25L53 9M23 25h18M35 34h6M35 42h6M35 50h6M19 58h26"/></g>'
    : '<text x="32" y="45" text-anchor="middle" font-family="sans-serif" font-size="40" fill="#209ded">?</text>';
  return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+shape+'</svg>');
}

const TITLE_EM = 1.524310326; // Short heading enlarged by another 10%; fitting still protects tile bounds.

export function PrecipRiskTile({forecast,radar,large=false}: {large?: boolean;forecast: RiskView;radar?: RadarView}) {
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
  const parts = forecast.text.includes(' för ') ? forecast.text.split(/ (för .+)/).filter(Boolean) : forecast.text.split(' – ');
  const sourceDetail = `${forecast.level === 'radar' ? 'MET Norway • radarprognos' : 'Open-Meteo • prognos'}. ${radar?.detail ?? 'Radar ej tillgänglig'}`;
  return <div data-weather-tile data-precip-risk className="precip-risk" title={`${forecast.detail} ${sourceDetail}`}
    aria-label={`Nederbördsrisk närmaste timmen: ${forecast.text}. ${forecast.detail} ${sourceDetail}`}>
    <div className="precip-risk__title" style={{whiteSpace:large?'nowrap':'normal',fontSize:`calc(${TITLE_EM*titleScale}em * var(--precip-text-boost, ${large?1.1:1}))`}}>NÄRMASTE 60MIN</div>
    <div ref={bodyRef} className="precip-risk__body">
      <img className="precip-risk__icon" src={riskIconUrl(forecast.kind)} alt=""/>
      <div ref={valuesRef} className="precip-risk__values" style={{fontSize:`${scale*(large ? 2.35 : 1.85)}em`}}>
        <div className="precip-risk__status">{parts.map((part,index)=><span key={index} style={{display:"block",whiteSpace:"nowrap"}}>{part}</span>)}</div>
      </div>
    </div>
  </div>;
}

