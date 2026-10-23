import { useEffect, useState } from 'react';
import { describeRisk, parseRisk, riskUrl, SCHOOL_LOCATION } from './precipRisk.mjs';

const CACHE_KEY = `precip_risk_v2_${SCHOOL_LOCATION.latitude}_${SCHOOL_LOCATION.longitude}`;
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
        const json = await get(riskUrl());
        next = parseRisk(json, Date.now());
        if (describeRisk(next, Date.now()).kind === 'unknown') next = null;
      } catch { next = null;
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
  return describeRisk(forecast, clock);
}
