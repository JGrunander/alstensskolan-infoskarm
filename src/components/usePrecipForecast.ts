import { useEffect, useState } from 'react';
import { riskUrl } from './precipRisk.mjs';

const CACHE_KEY = 'weather_one_hour_quarters_v1_' + riskUrl();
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
        url.searchParams.delete('hourly');
        url.searchParams.set('minutely_15', 'weather_code,is_day');
        url.searchParams.set('forecast_minutely_15', '12');
        const json = await get(url.toString());
        const rows = json.minutely_15;
        if (Array.isArray(rows?.time) && Array.isArray(rows.weather_code)) {
          publish({ receivedAtMs: Date.now(), rows });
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
  if (clock - forecast?.receivedAtMs > 1200000 || !Number.isInteger(rows?.weather_code?.[index])) return null;
  return {code: rows.weather_code[index] as number, night: rows.is_day?.[index] === 0};
}
