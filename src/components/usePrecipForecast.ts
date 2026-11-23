import { useEffect, useState } from 'react';
import { kindFor, riskUrl } from './precipRisk.mjs';

const CACHE_KEY = 'weather_one_hour_risk_v2_' + riskUrl();
const TEN_MINUTES = 600000;

export function usePrecipForecast() {
  const [forecast, setForecast] = useState<any>(null);
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    let stopped = false, busy = false;
    const controller = new AbortController();
    async function get(url: string) {
      const local = new AbortController();
      const abort = () => local.abort();
      controller.signal.addEventListener('abort', abort, { once: true });
      const timer = setTimeout(abort, 12000);
      try {
        const response = await fetch(url, { signal: local.signal });
        if (!response.ok) throw new Error(`Prognos HTTP ${response.status}`);
        return await response.json();
      } finally { clearTimeout(timer); controller.signal.removeEventListener('abort', abort); }
    }
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      // Old WeatherCard extras-cache has incompatible data and is deliberately not read.
      if (cached && cached.receivedAtMs && Date.now() - cached.receivedAtMs <= 1200000) setForecast(cached);
    } catch { /* cache optional */ }
    function publish(next: any) {
      if(stopped)return;
      setForecast(next);
      try {localStorage.setItem(CACHE_KEY,JSON.stringify(next));}catch{}
    }
    async function refresh() {
      if (busy || stopped) return;
      busy = true;
      try {
        const url = new URL(riskUrl());
        url.searchParams.set('hourly', 'precipitation_probability');
        url.searchParams.set('minutely_15', 'weather_code,rain,showers,snowfall');
        url.searchParams.set('forecast_minutely_15', '12');
        const json = await get(url.toString());
        const rows = json.minutely_15;
        if (Array.isArray(rows?.time) && Array.isArray(rows.weather_code)) {
          publish({ receivedAtMs: Date.now(), rows, hourly: json.hourly });
        }
      } catch {/* Preserve the original receivedAtMs on failure. */}
      finally {busy=false;if(!stopped)setClock(Date.now());}
    }
    refresh();
    const refreshTimer = setInterval(refresh, TEN_MINUTES);
    const clockTimer = setInterval(() => setClock(Date.now()), 60000);
    const onVisible = () => { if (!document.hidden) { setClock(Date.now()); refresh(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => { stopped = true; controller.abort(); clearInterval(refreshTimer); clearInterval(clockTimer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  const target = clock + 3600000;
  const rows = forecast?.rows;
  const index = rows?.time?.findIndex((seconds: number) =>
    seconds * 1000 <= target && target < seconds * 1000 + 900000);
  const hourly = forecast?.hourly;
  // Hourly probabilities are labelled by the end of the forecast hour.
  const endSeconds = Math.ceil(target / 3600000) * 3600;
  const hourIndex = hourly?.time?.indexOf(endSeconds);
  const probability = hourly?.precipitation_probability?.[hourIndex];
  const code = rows?.weather_code?.[index];
  if (clock - forecast?.receivedAtMs > 1200000 || !Number.isInteger(code) ||
      !Number.isFinite(probability) || probability < 0 || probability > 100) {
    return {level:'unknown', kind:'unknown', text:'Prognos saknas', detail:'Prognos saknas för måltiden.', percent:null, basis:''};
  }
  const kind = kindFor({code, rain:rows.rain?.[index], showers:rows.showers?.[index], snow:rows.snowfall?.[index]});
  const level = probability <= 5 ? 'minimal' : probability < 30 ? 'low' : probability < 60 ? 'medium' : 'high';
  const prefix = {minimal:'Liten', low:'Låg', medium:'Mellan', high:'Hög'}[level];
  const labels: Record<string,string> = {rain:'regn', snow:'snö', mixed:'snöblandat regn', hail:'hagel'};
  return {level, kind, percent:probability, basis:'',
    text:`${prefix} risk för ${labels[kind] ?? 'nederbörd'}`,
    detail:`Open-Meteo: ${probability} % nederbördsrisk för prognostimmen som omfattar måltiden. Typ från kvartprognosen vid måltiden.`};
}
