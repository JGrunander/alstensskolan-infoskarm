/** Ålstensskolan – MET Norway Nowcast proxy.
 * No secrets in browser, fixed public-school coordinates, server User-Agent,
 * per-isolate caching + If-Modified-Since, no end-user-controlled URL.
 * The user MUST deploy this function before enabling radar in production.
 */
import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';

// MET Norway requests must have <= 4 coordinate decimals and app identity.
const MET_URL='https://api.met.no/weatherapi/nowcast/2.0/complete?lat=59.3258&lon=17.9575';
const UA='AlstensskolanInfoskarm/1.1 (https://grundskola.stockholm/hitta-grundskola/grundskola/alstensskolan/)';
const CORS={...corsHeaders,'Access-Control-Allow-Methods':'GET, OPTIONS','Content-Type':'application/json; charset=utf-8'};
const FIVE_MINUTES=5*60_000;
const MAX_STALE=12*60_000;
const timeoutMs=9000;
type State={json:unknown;fetchedAtMs:number;nextFetchMs:number;lastModified?:string;etag?:string};
let state:State|null=null;
let pending:Promise<State|null>|null=null;
let retryAtMs=0;
function cacheDeadline(header:string|null,now:number){
  // Respect upstream Expires; never query more often than every five minutes.
  const expires=header?Date.parse(header):NaN;
  return Math.max(now+FIVE_MINUTES,Number.isFinite(expires)?expires:0);
}
async function reload():Promise<State|null>{
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{
    const headers:Record<string,string>={'User-Agent':UA,'Accept':'application/json','Accept-Encoding':'gzip, deflate'};
    if(state?.etag)headers['If-None-Match']=state.etag;
    else if(state?.lastModified)headers['If-Modified-Since']=state.lastModified;
    const resp=await fetch(MET_URL,{headers,signal:controller.signal});
    const now=Date.now();
    if(resp.status===304&&state){
      state={...state,fetchedAtMs:now,nextFetchMs:cacheDeadline(resp.headers.get('Expires'),now)};
      // A 304 validates the previously retrieved content, but does not make old
      // forecast time slots become "now". Client validates actual time slots.
      return state;
    }
    if(!resp.ok)throw Error(`MET Nowcast HTTP ${resp.status}`);
    const json=await resp.json();
    if(!Array.isArray(json?.properties?.timeseries) || !json?.properties?.meta)throw Error('Ofullständig MET-JSON');
    state={json,fetchedAtMs:now,nextFetchMs:cacheDeadline(resp.headers.get('Expires'),now),lastModified:resp.headers.get('Last-Modified')||undefined,etag:resp.headers.get('ETag')||undefined};
    return state;
  }catch(error){console.warn('MET Nowcast:',String(error));
    // On error avoid instantly refetching with every TV request.
    retryAtMs=Date.now()+FIVE_MINUTES;
    if(state)state.nextFetchMs=retryAtMs;
    return state;
  }finally{clearTimeout(timer);}
}
Deno.serve(async(request)=>{
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
  if(request.method!=='GET')return new Response(JSON.stringify({status:'error',reason:'Method not allowed'}),{status:405,headers:CORS});
  if(new URL(request.url).search) return new Response(JSON.stringify({status:'error',reason:'No parameters accepted'}),{status:400,headers:CORS});
  if(Date.now()>=retryAtMs && (!state || Date.now()>=state.nextFetchMs)){
    if(!pending)pending=reload().finally(()=>{pending=null;});
    await pending;
  }
  if(!state || Date.now()-state.fetchedAtMs>MAX_STALE)return new Response(JSON.stringify({status:'unavailable',reason:'Nowcast stale or unavailable'}),{status:503,headers:{...CORS,'Cache-Control':'no-store'}});
  return new Response(JSON.stringify({status:'ok',fetchedAtMs:state.fetchedAtMs,json:state.json}),{headers:{...CORS,'Cache-Control':'public, max-age=60'}});
});
