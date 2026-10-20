import { useEffect, useState } from 'react';
import { describeForecast, parseQuarterForecast, parseYrForecast } from './precipForecast.mjs';

const LAT = 59.3293, LON = 17.9504;
const CACHE_KEY = 'precip_forecast_v2';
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
    async function refresh() {
      if (busy || stopped) return;
      busy = true;
      let next: any = null;
      try {
        const json = await get(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&minutely_15=precipitation,rain,snowfall&timeformat=unixtime&timezone=UTC&past_minutely_15=1&forecast_minutely_15=8`);
        next = parseQuarterForecast(json, Date.now());
        if (describeForecast(next, Date.now()).kind === 'unknown') throw new Error('Prognosen täcker inte nästa timme');
      } catch {
        if (!stopped) {
          try {
            const json = await get(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`);
            next = parseYrForecast(json, Date.now());
          } catch { next = null; }
        }
      } finally { busy = false; }
      if (stopped) return;
      if (next) {
        setForecast(next);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch { /* optional */ }
      }
      // Keep original receivedAtMs on failure; stale data cannot become fresh.
      setClock(Date.now());
    }
    refresh();
    const refreshTimer = setInterval(refresh, TEN_MINUTES);
    const clockTimer = setInterval(() => setClock(Date.now()), 60000);
    const onVisible = () => { if (!document.hidden) { setClock(Date.now()); refresh(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => { stopped = true; controller.abort(); clearInterval(refreshTimer); clearInterval(clockTimer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  return describeForecast(forecast, clock);
}
