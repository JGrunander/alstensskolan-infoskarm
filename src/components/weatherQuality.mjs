import { summarizeSchoolDay } from './schoolDayForecast.mjs';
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
// Main weather always preserves the provider's current symbol. Other data has separate panels.
export function reconcileCurrentCode(code, ..._unused) {
  return Number.isInteger(code) && VALID_WMO.has(code) ? code : null;
}
export function parseWeatherResponse(json, receivedAtMs) {
  const forecastAtMs = typeof json?.current?.time === 'number' ? json.current.time * 1000 : NaN;
  if (!Number.isFinite(forecastAtMs) || forecastAtMs > receivedAtMs + 60000 || receivedAtMs - forecastAtMs > WEATHER_MAX_AGE_MS) throw Error('Inaktuell aktuellprognos');
  const precipitationToday = sumTodayPrecip(json, receivedAtMs);
  json = normalizeUnixWeather(json);
  const c=json?.current, h=json?.hourly;
  if (!c || !h || typeof c.time!=='string' || !Array.isArray(h.time)) throw Error('Ofullständig väderprognos');
  const stamp=c.time.slice(0,16);
  const currCode=reconcileCurrentCode(c.weather_code);
  if (!hasNumber(c.temperature_2m) || !hasNumber(c.apparent_temperature) || currCode===null) throw Error('Ofullständigt nuväder');
  const today={temperature:Math.round(c.temperature_2m),feelsLike:Math.round(c.apparent_temperature),weatherCode:currCode};
  const tomorrow=summarizeSchoolDay(h.time.map((time,i)=>{
    const weatherCode=h.weather_code?.[i];
    const snow=h.snowfall?.[i]>0;
    const showers=h.showers?.[i]>0;
    const rain=h.rain?.[i]>0;
    // Use amounts as support when the provider supplies no precipitation symbol.
    const precipitationCode=weatherCode>=51 ? weatherCode
      : snow && !(rain || showers) ? 71
      : !snow && showers ? 80
      : !snow && rain ? 61 : weatherCode;
    return {time,temperature:h.temperature_2m?.[i],feelsLike:h.apparent_temperature?.[i],weatherCode,precipitationCode};
  }),tomorrowLocalDate(receivedAtMs));
  const wind=hasNumber(c.wind_speed_10m)&&c.wind_speed_10m>=0?Math.round(c.wind_speed_10m):null;
  const extras=hasNumber(c.wind_direction_10m) && c.wind_direction_10m>=0 && c.wind_direction_10m<=360 && hasNumber(c.relative_humidity_2m) && c.relative_humidity_2m>=0 && c.relative_humidity_2m<=100 ?
    {wind,windRaw:wind===null?undefined:c.wind_speed_10m,windDir:c.wind_direction_10m,humidity:Math.round(c.relative_humidity_2m)} : undefined;
  return {today,tomorrow,extras,precipitationToday,source:'Open-Meteo',forecastTime:stamp,forecastAtMs,receivedAtMs};
}
export function isWeatherFresh(updatedAtMs, nowMs, forecastAtMs, source='Open-Meteo') {
  if (!hasNumber(nowMs) || !hasNumber(updatedAtMs) || !hasNumber(forecastAtMs)) return false;
  const horizon = source === 'SMHI' ? 35 * 60000 : WEATHER_MAX_AGE_MS;
  const future = source === 'SMHI' ? 35 * 60000 : 60000;
  return updatedAtMs<=nowMs+60000 && nowMs-updatedAtMs<=WEATHER_MAX_AGE_MS &&
    forecastAtMs<=nowMs+future && nowMs-forecastAtMs<=horizon;
}
