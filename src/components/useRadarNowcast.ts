import {useEffect,useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {describeNowcast} from './nowcastRadar.mjs';

const REFRESH_MS=5*60_000;
const CACHE_KEY='alstensskolan_met_nowcast_v1';
/** A single shared browser-visible UI view. MET itself is called only by Edge Function. */
export function useRadarNowcast(){
  const [raw,setRaw]=useState<any>(null);
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{
    try {const c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(c?.json&&Date.now()-c.fetchedAtMs<12*60_000)setRaw(c);}catch{}
    let active=true,fetching=false;
    async function refresh(){
      if(!active||fetching)return;
      fetching=true;
      try{
        const {data,error}=await supabase.functions.invoke('weather-nowcast',{method:'GET'});
        if(error)throw error;
        if(!data || data.status!=='ok' || !data.json || !Number.isFinite(data.fetchedAtMs))throw new Error('Ingen godkänd radarprognos');
        // Treat an upstream 200+ cached response with an old generated timestamp as stale;
        // describeNowcast independently validates that the clock is recent.
        if(active){setRaw(data);try{localStorage.setItem(CACHE_KEY,JSON.stringify(data));}catch{}}
      }catch(error){console.warn('Radar Nowcast ej tillgängligt; riskprognos används:',error);}
      finally{fetching=false;if(active)setNow(Date.now());}
    }
    refresh();
    const t=setInterval(refresh,REFRESH_MS);
    const minute=setInterval(()=>setNow(Date.now()),60_000);
    const visible=()=>{if(!document.hidden){setNow(Date.now());refresh();}};
    document.addEventListener('visibilitychange',visible);
    return()=>{active=false;clearInterval(t);clearInterval(minute);document.removeEventListener('visibilitychange',visible);};
  },[]);
  return describeNowcast(raw?.json,raw?.fetchedAtMs,now);
}
