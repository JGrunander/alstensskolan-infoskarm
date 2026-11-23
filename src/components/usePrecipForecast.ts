import { sumTodayPrecip } from './todayPrecip.mjs';
import { useEffect, useState } from 'react';
import { smhiForecastUrl } from './smhiSnow.mjs';
import { describeTargetRisk, parseRisk, riskUrl, supplementRiskTypes, SCHOOL_LOCATION } from './precipRisk.mjs';

const CACHE_KEY = `precip_target_v1_${SCHOOL_LOCATION.latitude}_${SCHOOL_LOCATION.longitude}`;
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
        let json;
        try {
          json = await get('/api/weather/precipitation');
          if (!json?.hourly) throw Error('Timdata saknas');
        } catch {
          const url = new URL(riskUrl());
          url.searchParams.set('past_hours', '26');
          json = await get(url.toString());
        }
        let next: any = parseRisk(json, Date.now());
        next.daily = sumTodayPrecip(json, next.receivedAtMs);
        const view=describeTargetRisk(next,Date.now());
        if(view.kind==='unknown')return;
        // Show valid risk immediately; the SMHI type lookup runs separately.
        publish(next);
        if(typeof view.percent==='number' && view.percent>5 && !stopped) {
          try {
            const types=await get(smhiForecastUrl());
            next=supplementRiskTypes(next,types,Date.now());
            publish(next);
          }catch{/* Keep the approved temperature fallback if explicit type support is unavailable. */}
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
  return { risk: describeTargetRisk(forecast, clock), daily: forecast?.daily };
}
