import { summarizeSchoolDay } from './schoolDayForecast.mjs';
import { SCHOOL_LOCATION, stockholmStamp, tomorrowLocalDate } from './weatherQuality.mjs';
const MINUTE = 60000;
const number = n => typeof n === 'number' && Number.isFinite(n) && n !== 9999;
const codes = {1:0,2:1,3:2,4:2,5:3,6:3,7:45,8:80,9:81,10:82,11:95,12:1001,13:1001,14:1001,15:85,16:85,17:86,18:61,19:63,20:65,21:95,22:1001,23:1001,24:1001,25:71,26:73,27:75};
export function smhiForecastUrl(location = SCHOOL_LOCATION) {
  const {latitude, longitude} = location;
  if (!number(latitude) || !number(longitude) || Math.abs(latitude)>90 || Math.abs(longitude)>180) throw Error('Ogiltig skolposition');
  return `https://opendata-download-metfcst.smhi.se/api/category/snow1g/version/1/geotype/point/lon/${longitude}/lat/${latitude}/data.json`;
}
export function parseSmhiSnow(json, nowMs) {
  const created = Date.parse(json?.createdTime), reference = Date.parse(json?.referenceTime);
  if (!number(nowMs) || ![created, reference].every(number) || created>nowMs+MINUTE || reference>nowMs+MINUTE || nowMs-created>120*MINUTE || nowMs-reference>120*MINUTE) throw Error('SMHI-prognos inaktuell');
  const coords = json?.geometry?.coordinates;
  if (json?.geometry?.type!=='Point' || !Array.isArray(coords) || !coords.every(number) || coords.length!==2) throw Error('SMHI-position saknas');
  // A forecast grid point is not the exact school position. Reject accidental remote grids.
  const km = Math.hypot((coords[1]-SCHOOL_LOCATION.latitude)*111.2, (coords[0]-SCHOOL_LOCATION.longitude)*111.2*Math.cos(SCHOOL_LOCATION.latitude*Math.PI/180));
  if (km>10) throw Error('SMHI-prognos för annan plats');
  const rows = json?.timeSeries;
  if (!Array.isArray(rows) || !rows.length) throw Error('SMHI saknar tidsserie');
  const valid = rows.filter(row=>Number.isFinite(Date.parse(row?.time)));
  const closest = target => valid.reduce((a,b)=>!a || Math.abs(Date.parse(b.time)-target)<Math.abs(Date.parse(a.time)-target)?b:a,null);
  // SNOW rows can mark the end of the current hour. Use the centre of
  // that interval for freshness so the whole current hour is eligible.
  const currentInterval = valid.find(row => {
    const start = Date.parse(row.intervalParametersStartTime);
    const end = Date.parse(row.time);
    return start <= nowMs && nowMs < end && end - start <= 60*MINUTE;
  });
  const current = currentInterval ?? closest(nowMs);
  const forecastAtMs = currentInterval
    ? (Date.parse(currentInterval.intervalParametersStartTime) + Date.parse(currentInterval.time)) / 2
    : Date.parse(current?.time);
  if (!current || Math.abs(forecastAtMs-nowMs)>35*MINUTE) throw Error('SMHI saknar aktuell prognostimme');
  function day(row) {
    const d=row.data, t=d?.air_temperature, ws=d?.wind_speed, code=codes[d?.symbol_code];
    if (!number(t) || t < -80 || t > 60 || !number(ws) || ws < 0 || ws > 100 || !Number.isInteger(code)) throw Error('SMHI saknar giltiga vädervärden');
    // This fallback has no supplied apparent temperature; retain the existing estimate.
    const v=Math.pow(ws*3.6,.16);
    const feels=ws>0 && t<=15 ? 13.12+.6215*t-11.37*v+.3965*t*v : t;
    return {temperature:Math.round(t),feelsLike:Math.round(feels),weatherCode:code};
  }
  const date=tomorrowLocalDate(nowMs);
  const schoolRows=valid.filter(row=>{const t=stockholmStamp(Date.parse(row.time));return t.slice(0,10)===date && t.slice(11,16)>='08:00' && t.slice(11,16)<='17:00';});
  const tomorrow=summarizeSchoolDay(schoolRows.map(row=>({time:stockholmStamp(Date.parse(row.time)),...day(row)})),date);
  const c=current.data;
  const extras=number(c.wind_from_direction) && c.wind_from_direction>=0 && c.wind_from_direction<=360 && number(c.relative_humidity) && c.relative_humidity>=0 && c.relative_humidity<=100 ?
    {wind:Math.round(c.wind_speed),windRaw:c.wind_speed,windDir:c.wind_from_direction,humidity:Math.round(c.relative_humidity)} : undefined;
  return {today:day(current),tomorrow,extras,source:'SMHI',location:SCHOOL_LOCATION,updatedAtMs:nowMs,forecastAtMs,forecastTime:current.time,generatedAtMs:created,precipitationToday:null};
}
