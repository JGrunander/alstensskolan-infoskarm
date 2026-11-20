// Cloudflare Worker entrypoint for the existing static-asset dashboard.
// Only /api/* calls execute application code; the dashboard stays unchanged.
import {onRequestGet as getTwcWeather} from '../functions/api/weather/twc.js';

export default {
  async fetch(request,env) {
    const {pathname}=new URL(request.url);
    if(pathname==='/api/weather/twc') {
      if(request.method!=='GET')return new Response('Method Not Allowed',{status:405,headers:{Allow:'GET'}});
      return getTwcWeather({env});
    }
    if(pathname.startsWith('/api/'))return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  },
};
