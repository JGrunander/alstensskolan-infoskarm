import {useEffect,useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {describeNowcast} from './nowcastRadar.mjs';
import {SCHOOL_LOCATION} from './weatherQuality.mjs';

// Enable only after the deployed endpoint passes scripts/check-weather-live.mjs.
const RADAR_ENABLED=import.meta.env.VITE_ENABLE_WEATHER_RADAR === 'true';
const REFRESH_MS=5*60_000;
const CACHE_KEY=`alstensskolan_met_nowcast_v2_${SCHOOL_LOCATION.latitude}_${SCHOOL_LOCATION.longitude}`;
/** A single shared browser-visible UI view. MET itself is called only by Edge Function. */
export function useRadarNowcast(){
  const [raw,setRaw]=useState<any>(null);
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{
    if(!RADAR_ENABLED)return; // No request, cached data, or timer while the server is not deployed.
    try {const c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(c?.json&&Date.now()-c.fetchedAtMs<12*60_000)setRaw(c);}catch{}
    let active=true,fetching=false;
    const controller=new AbortController();
    async function refresh(){
      if(!active||fetching)return;
      fetching=true;
      const local=new AbortController();
      const abort=()=>local.abort();
      controller.signal.addEventListener('abort',abort,{once:true});
      const timer=setTimeout(abort,12000);
      try{
        const {data,error}=await supabase.functions.invoke('weather-nowcast',{method:'GET',signal:local.signal});
        if(error)throw error;
        if(!data || data.status!=='ok' || !data.json || !Number.isFinite(data.fetchedAtMs))throw new Error('Ingen godkänd radarprognos');
        // Treat an upstream 200+ cached response with an old generated timestamp as stale;
        // describeNowcast independently validates that the clock is recent.
        if(active){setRaw(data);try{localStorage.setItem(CACHE_KEY,JSON.stringify(data));}catch{}}
      }catch(error){console.warn('Radar Nowcast ej tillgängligt; riskprognos används:',error);}
      finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort);fetching=false;if(active)setNow(Date.now());}
    }
    refresh();
    const t=setInterval(refresh,REFRESH_MS);
    const minute=setInterval(()=>setNow(Date.now()),60_000);
    const visible=()=>{if(!document.hidden){setNow(Date.now());refresh();}};
    document.addEventListener('visibilitychange',visible);
    return()=>{active=false;controller.abort();clearInterval(t);clearInterval(minute);document.removeEventListener('visibilitychange',visible);};
  },[]);
  const view=describeNowcast(raw?.json,raw?.fetchedAtMs,now);
  return RADAR_ENABLED?view:{...view,text:'Radar pausad',detail:'Radarhämtningen är pausad i väntan på verifierad driftsättning.'};
}
