import { sumTodayPrecip, normalizeUnixWeather } from './todayPrecip.mjs';
/* Ålstensskolan — coordinated *model forecast*, not a rain gauge or radar measurement. */
export const SCHOOL_LOCATION = Object.freeze({ latitude: 59.32578, longitude: 17.957518 });
export const WEATHER_MAX_AGE_MS = 20 * 60_000;
export const VALID_WMO = new Set([0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99,1001]);
export const hasNumber = n => typeof n === 'number' && Number.isFinite(n);
export function stockholmStamp(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export function tomorrowLocalDate(nowMs) {
  const today = stockholmStamp(nowMs).slice(0,10);
  const [year,month,day] = today.split('-').map(Number);
  const date = new Date(Date.UTC(year,month-1,day));
  date.setUTCDate(date.getUTCDate()+1);
  return date.toISOString().slice(0,10);
}
export function stockholmNoonTomorrow(nowMs) {
  const [y,m,d] = tomorrowLocalDate(nowMs).split('-').map(Number);
  const utc = Date.UTC(y,m-1,d,12);
  const localHour = Number(stockholmStamp(utc).slice(11,13));
  return utc - (localHour-12)*3600000;
}
export function weatherForecastUrl(location = SCHOOL_LOCATION) {
  const {latitude,longitude} = location;
  if (!hasNumber(latitude) || !hasNumber(longitude) || Math.abs(latitude)>90 || Math.abs(longitude)>180) throw Error('Ogiltiga koordinater');
  const u = new URL('https://api.open-meteo.com/v1/forecast');
  u.searchParams.set('latitude',String(latitude));u.searchParams.set('longitude',String(longitude));
  u.searchParams.set('current','temperature_2m,apparent_temperature,weather_code,precipitation,rain,showers,snowfall,wind_speed_10m,wind_direction_10m,relative_humidity_2m');
  u.searchParams.set('hourly','temperature_2m,apparent_temperature,weather_code,rain,showers,snowfall');
  u.searchParams.set('minutely_15','precipitation,rain,snowfall');
  u.searchParams.set('wind_speed_unit','ms');u.searchParams.set('timezone','Europe/Stockholm');
  u.searchParams.set('forecast_days','3');
  u.searchParams.set('past_days','1');
  u.searchParams.set('timeformat','unixtime');
  u.searchParams.set('precipitation_unit','mm');
  return u.toString();
}
// Current code is primary. A modelled CURRENT precipitation total can only correct a
// conflicting cloud-only code. Never infer observed precipitation or invent intensity.
export function reconcileCurrentCode(code, precip, rain, showers, snow) {
  if (!Number.isInteger(code) || code<0) return null;
  if (!VALID_WMO.has(code)) return null;
  if (code>3) return code;
  if (!hasNumber(precip) || precip < 0.1) return code;
  const liquid = (hasNumber(rain)?rain:0)+(hasNumber(showers)?showers:0);
  if (hasNumber(snow) && snow>0 && liquid>0) return 1001; // existing MIXED constant
  if (hasNumber(snow) && snow>0) return 71;
  if (liquid>0) return precip<0.3 ? 51 : 61;
  // Type missing: do not label cloud precipitation as rain just because it is wet.
  return code;
}
export function parseWeatherResponse(json, receivedAtMs) {
  const precipitationToday = sumTodayPrecip(json, receivedAtMs);
  json = normalizeUnixWeather(json);
  const c=json?.current, h=json?.hourly;
  if (!c || !h || typeof c.time!=='string' || !Array.isArray(h.time)) throw Error('Ofullständig väderprognos');
  const now=stockholmStamp(receivedAtMs);
  const stamp=c.time.slice(0,16);
  // Wall-clock difference handles local response timestamps (DST transition is rare but
  // still causes an explicit stale state rather than pretending to be up-to-date).
  const age=Math.abs(Date.parse(`${now}Z`)-Date.parse(`${stamp}Z`));
  if (!Number.isFinite(age) || age>WEATHER_MAX_AGE_MS) throw Error('Inaktuell aktuellprognos');
  // The 15-minute *model forecast* is not a rain-gauge reading. Use only the
  // latest interval that has ALREADY ended, and never one in the future.
  const m=json?.minutely_15;
  let recent=null;
  if(Array.isArray(m?.time) && Array.isArray(m?.precipitation)) {
    for(let i=0;i<m.time.length;i++) {
      const t=String(m.time[i]).slice(0,16);
      const ageMs=Date.parse(`${now}Z`)-Date.parse(`${t}Z`);
      if(Number.isFinite(ageMs)&&ageMs>=0&&ageMs<=15*60000 &&
         hasNumber(m.precipitation[i]) && (!recent || t>recent.time)) {
        recent={time:t, precipitation:m.precipitation[i], rain:m.rain?.[i], snowfall:m.snowfall?.[i]};
      }
    }
  }
  const fine=recent && recent.precipitation>=(hasNumber(c.precipitation)?c.precipitation:0)?recent:null;
  const currCode=reconcileCurrentCode(c.weather_code,
    fine?.precipitation??c.precipitation,
    fine?.rain??c.rain,
    fine ? 0 : c.showers, fine?.snowfall??c.snowfall);
  if (!hasNumber(c.temperature_2m) || !hasNumber(c.apparent_temperature) || currCode===null) throw Error('Ofullständigt nuväder');
  const target=`${tomorrowLocalDate(receivedAtMs)}T12:00`;
  const ix=h.time.findIndex(s=>s===target || s?.slice(0,16)===target);
  if (ix===-1 || ![h.temperature_2m?.[ix],h.apparent_temperature?.[ix]].every(hasNumber) || !VALID_WMO.has(h.weather_code?.[ix])) throw Error('Ingen giltig morgonprognos kl 12');
  const today={temperature:Math.round(c.temperature_2m),feelsLike:Math.round(c.apparent_temperature),weatherCode:currCode};
  const tomorrow={temperature:Math.round(h.temperature_2m[ix]),feelsLike:Math.round(h.apparent_temperature[ix]),weatherCode:h.weather_code[ix]};
  const wind=hasNumber(c.wind_speed_10m)&&c.wind_speed_10m>=0?Math.round(c.wind_speed_10m):null;
  const extras=hasNumber(c.wind_direction_10m) && c.wind_direction_10m>=0 && c.wind_direction_10m<=360 && hasNumber(c.relative_humidity_2m) && c.relative_humidity_2m>=0 && c.relative_humidity_2m<=100 ?
    {wind,windRaw:wind===null?undefined:c.wind_speed_10m,windDir:c.wind_direction_10m,humidity:Math.round(c.relative_humidity_2m)} : undefined;
  return {today,tomorrow,extras,precipitationToday,source:'Open-Meteo',forecastTime:stamp,receivedAtMs};
}
export function isWeatherFresh(updatedAtMs, nowMs) {
  return hasNumber(updatedAtMs) && updatedAtMs <= nowMs+60_000 && nowMs-updatedAtMs <= WEATHER_MAX_AGE_MS;
}
