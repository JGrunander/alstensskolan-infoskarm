import type { RiskView } from './precipRisk.mjs';
import { useLayoutEffect, useRef, useState } from 'react';
import './PrecipRiskTile.css';

export function PrecipRiskTile({forecast}: {forecast: RiskView}) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const body = bodyRef.current, values = valuesRef.current;
    if (!body || !values) return;
    const measure = () => {
      const tile = body.parentElement;
      if (!tile) return;
      const base = parseFloat(getComputedStyle(tile).fontSize);
      const icon = body.querySelector('img');
      const room = body.clientWidth - (icon?.getBoundingClientRect().width ?? 0) - parseFloat(getComputedStyle(body).columnGap) - 2;
      if (room <= 0 || body.clientHeight <= 2) return;
      const probe = values.cloneNode(true) as HTMLDivElement;
      probe.style.cssText = `position:fixed;visibility:hidden;left:0;top:0;width:${room}px;font-size:${base}px;`;
      document.body.appendChild(probe);
      let next = 1;
      for (let i = 0; i < 12; i++) {
        probe.style.fontSize = `${base * next}px`;
        const width = Math.max(...Array.from(probe.children).map(x => x.scrollWidth));
        const height = probe.getBoundingClientRect().height;
        if (width <= room && height <= body.clientHeight - 2) break;
        next *= Math.min(.98, room / width, (body.clientHeight - 2) / height);
      }
      probe.remove();
      setScale(previous => Math.abs(previous - next) < .005 ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    let disposed = false;
    document.fonts.ready.then(() => { if (!disposed) measure(); });
    return () => { disposed = true; observer.disconnect(); };
  }, [forecast.percent, forecast.text]);
  return <div data-weather-tile data-precip-risk className="precip-risk" title={forecast.detail} aria-label={`Nederbördsrisk: ${forecast.percent===null ? forecast.text : `${forecast.percent} procent. ${forecast.text}. ${forecast.detail}`}`}>
    <div className="precip-risk__title">Nederbördsrisk<br/>närmaste timmen</div>
    <div ref={bodyRef} className="precip-risk__body">
      <img className="precip-risk__icon" src={`/weather-icons/precip-risk/${forecast.kind}.svg`} alt=""/>
      <div ref={valuesRef} className="precip-risk__values" style={{fontSize: `${scale}em`}}>
        <div className="precip-risk__percent">{forecast.percent===null ? '–' : `${forecast.percent} %`}</div>
        <div className="precip-risk__label">{forecast.text}</div>
      </div>
    </div>
    <div className="precip-risk__basis">{forecast.basis || '\u00a0'}</div>
  </div>;
}
