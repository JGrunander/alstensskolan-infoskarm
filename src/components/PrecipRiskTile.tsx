import type { RiskView } from './precipRisk.mjs';
import './PrecipRiskTile.css';

export function PrecipRiskTile({forecast}: {forecast: RiskView}) {
  return <div data-weather-tile data-precip-risk className="precip-risk" title={forecast.detail} aria-label={`Nederbördsrisk: ${forecast.percent===null ? forecast.text : `${forecast.percent} procent. ${forecast.text}. ${forecast.detail}`}`}>
    <div className="precip-risk__title">Nederbördsrisk<br/>närmaste timmen</div>
    <div className="precip-risk__body">
      <img className="precip-risk__icon" src={`/weather-icons/precip-risk/${forecast.kind}.svg`} alt=""/>
      <div className="precip-risk__values">
        <div className="precip-risk__percent">{forecast.percent===null ? '–' : `${forecast.percent} %`}</div>
        <div className="precip-risk__label">{forecast.text}</div>
      </div>
    </div>
    <div className="precip-risk__basis">{forecast.basis || '\u00a0'}</div>
  </div>;
}
