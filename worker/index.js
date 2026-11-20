// Cloudflare Worker: existing static assets plus a keyless school-weather API.
// MET Norway data is server-side cached; all public screen URLs remain unchanged.
import {getMetWeather} from './metWeather.js';

export default {
  async fetch(request,env) {
    const {pathname}=new URL(request.url);
    if(pathname==='/api/weather/met') {
      if(request.method!=='GET')return new Response('Method Not Allowed',{status:405,headers:{Allow:'GET'}});
      return getMetWeather(request,env);
    }
    if(pathname.startsWith('/api/'))return new Response('Not found',{status:404});
    return env.ASSETS.fetch(request);
  },
};
