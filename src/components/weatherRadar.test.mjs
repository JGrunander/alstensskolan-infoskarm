import test from 'node:test';
import assert from 'node:assert/strict';
import {parseWeatherResponse,reconcileCurrentCode,isWeatherFresh,weatherForecastUrl,SCHOOL_LOCATION,tomorrowLocalDate,stockholmStamp,stockholmNoonTomorrow} from './weatherQuality.mjs';
import {parseRisk,describeRisk,kindFor,riskUrl} from './precipRisk.mjs';
const H=3600000;
const now=Date.parse('2026-10-22T13:52:00Z'); // 15:52 Stockholm
function weather(){return {current:{time:Date.parse('2026-10-22T13:45:00Z')/1000,temperature_2m:12.4,apparent_temperature:10.2,weather_code:3,precipitation:.12,rain:.12,showers:0,snowfall:0,wind_speed_10m:3.4,wind_direction_10m:215,relative_humidity_2m:82},hourly:{time:Array.from({length:10},(_,i)=>Date.parse('2026-10-23T06:00:00Z')/1000+i*3600),temperature_2m:Array(10).fill(13.6),apparent_temperature:Array(10).fill(11.9),weather_code:Array(10).fill(61)}};}
test('current cloud-only source code remains unchanged despite current precipitation',()=>{
 const d=parseWeatherResponse(weather(),now);
 assert.equal(d.today.weatherCode,3);assert.equal(d.tomorrow.weatherCode,61);
 assert.equal(d.today.temperature,12);assert.equal(d.extras.wind,3);assert.equal(d.extras.windDir,215);
});
test('no false rain when current model is dry and missing info',()=>{
 const j=weather();j.current.precipitation=0;j.current.rain=0;
 assert.equal(parseWeatherResponse(j,now).today.weatherCode,3);
 assert.equal(reconcileCurrentCode(3,0.05,.05,0,0),3);
 assert.equal(reconcileCurrentCode(3,.2,0,0,0),3);
 assert.equal(reconcileCurrentCode(80,.5,.5,0,0),80);
});
test('neither recent nor future precipitation quarters overwrite current weather',()=>{
 const j=weather();j.current.precipitation=0;j.current.rain=0;
 j.minutely_15={time:[Date.parse('2026-10-22T13:45:00Z')/1000,Date.parse('2026-10-22T14:00:00Z')/1000],precipitation:[.15,1.5],rain:[.15,1.5],snowfall:[0,0]};
 assert.equal(parseWeatherResponse(j,now).today.weatherCode,3);
 j.minutely_15.time=[Date.parse('2026-10-22T14:00:00Z')/1000]; j.minutely_15.precipitation=[1.5];j.minutely_15.rain=[1.5];j.minutely_15.snowfall=[0];
 assert.equal(parseWeatherResponse(j,now).today.weatherCode,3);
});
test('invalid/stale/partial upstream data rejected and cache ages out',()=>{
 const j=weather();j.current.time='2026-10-22T12:00';assert.throws(()=>parseWeatherResponse(j,now));
 const k=weather();k.hourly.time=[];assert.throws(()=>parseWeatherResponse(k,now));
 assert.equal(isWeatherFresh(now-19*60000,now,now-19*60000),true);assert.equal(isWeatherFresh(now-21*60000,now,now-21*60000),false);
 assert.equal(isWeatherFresh(undefined,now),false);
});
test('Stockholm date rollover, consistent coordinate for main and risk',()=>{
 assert.equal(stockholmStamp(now),'2026-10-22T15:52');
 assert.equal(tomorrowLocalDate(Date.parse('2026-12-31T22:58:00Z')),'2027-01-01');
 assert.match(weatherForecastUrl(),new RegExp('latitude='+SCHOOL_LOCATION.latitude));
 assert.match(riskUrl(),new RegExp('longitude='+SCHOOL_LOCATION.longitude));
});
const base=Date.parse('2026-10-22T13:00:00Z');const at=base+7*60000;
function risk(probs=[0,20,60,0]) {return {hourly_units:{time:'unixtime',precipitation_probability:'%',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code'},hourly:{time:[0,1,2,3].map(i=>(base+i*H)/1000),precipitation_probability:probs,rain:[0,.4,0,0],showers:[0,0,0,0],snowfall:[0,0,0,0],weather_code:[3,61,3,3]}};}
test('tier high / medium / low / zero, never show Högsta timrisk',()=>{
 let v=describeRisk(parseRisk(risk(),at),at);assert.equal(v.level,'high');assert.equal(v.text,'Hög risk för regn');assert.equal(v.basis,'');
 v=describeRisk(parseRisk(risk([0,20,45,0]),at),at);assert.equal(v.level,'medium');
 v=describeRisk(parseRisk(risk([0,1,25,0]),at),at);assert.equal(v.level,'low');
 v=describeRisk(parseRisk(risk([0,0,0,0]),at),at);assert.equal(v.level,'low');assert.equal(v.text,'Låg risk för nederbörd');
});
test('no invented rain if positive risk but no weather type; do not show old cache',()=>{
 let j=risk();j.hourly.rain=[0,0,0,0];j.hourly.weather_code=[3,3,3,3];let d=parseRisk(j,at);
 assert.equal(describeRisk(d,at).text,'Hög risk för nederbörd');
 assert.equal(describeRisk(d,at+21*60000).kind,'unknown');
});
test('mixed snow and rain, strict validation and bounds',()=>{
 let j=risk();j.hourly.snowfall[2]=1;let v=describeRisk(parseRisk(j,at),at);assert.equal(v.kind,'mixed');
 j=risk();j.hourly.precipitation_probability[1]=null;assert.equal(describeRisk(parseRisk(j,at),at).kind,'unknown');
 assert.equal(kindFor({code:99}),'hail');
});

import {describeNowcast,reconcileRadarRisk,radarWeatherCode,classifyRadarSymbol} from './nowcastRadar.mjs';
function nowcast({coverage='ok',wetNow=true,wetSoon=false,omitRate=false}={}){
 const t0=Date.parse('2026-10-22T13:05:00Z');
 return {properties:{meta:{radar_coverage:coverage,updated_at:'2026-10-22T13:05:00Z'},timeseries:Array.from({length:16},(_,i)=>({
  time:new Date(t0+i*5*60000).toISOString(),
  data:{instant:{details:omitRate?{}:{precipitation_rate:((i<=2&&wetNow)||(i>4&&wetSoon))?.3:0}},next_1_hours:{summary:{symbol_code:'lightrain_day'}}}
 }))}};
}
test('radar Nowcast valid coverage, precipitation rate and one hour',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z');
 const view=describeNowcast(nowcast(),t,t);
 assert.equal(view.available,true);assert.equal(view.currentWet,true);assert.equal(view.kind,'rain');
 assert.equal(view.text,'Regn enligt radar');assert.equal(radarWeatherCode(3,view),61);
});
test('radar showing nearby rain never fabricates probability',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z');
 const view=describeNowcast(nowcast({wetNow:false,wetSoon:true}),t,t);
 assert.equal(view.available,true);assert.equal(view.currentWet,false);assert.equal(view.nearWet,true);
 const baseline=describeRisk(parseRisk(risk([0,1,1,0]),at),at);
 const mixed=reconcileRadarRisk(baseline,view);
 assert.equal(mixed.level,'radar');assert.equal(mixed.percent,null);
 assert.equal(radarWeatherCode(3,view),3); // Not raining NOW
});
test('no radar coverage, stale radar and no rate do not mean dry',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z');
 for(const j of [nowcast({coverage:'temporarily unavailable'}),nowcast({coverage:'no coverage'}),nowcast({coverage:'unknown'}),nowcast({omitRate:true})]){
  const view=describeNowcast(j,t,t);assert.equal(view.available,false);
 }
 assert.equal(describeNowcast(nowcast(),t-13*60000,t).available,false);
 assert.equal(classifyRadarSymbol('lightsleet_day'),'mixed');
 assert.equal(classifyRadarSymbol('cloudy_day'),'generic');
});
test('no rain in radar forecast leaves model risk classification unchanged',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z');
 const j=nowcast({wetNow:false,wetSoon:false});const r=describeNowcast(j,t,t);
 assert.equal(r.available,true);assert.equal(r.nearWet,false);
 const baseline=describeRisk(parseRisk(risk(),at),at);
 assert.deepEqual(reconcileRadarRisk(baseline,r),baseline);
});
test('risk display thresholds preserve exact user-selected boundaries',()=>{
 for(const [percent,level] of [[0,'low'],[.1,'low'],[29.99,'low'],[30,'medium'],[59.99,'medium'],[60,'high'],[100,'high']]) {
  const d=parseRisk(risk([0,percent,percent,0]),at);
  assert.equal(describeRisk(d,at).level,level);
 }
});
test('school coordinates match the requested school point',()=>{
 assert.equal(SCHOOL_LOCATION.latitude,59.32578);assert.equal(SCHOOL_LOCATION.longitude,17.957518);
});
test('tomorrow noon uses Stockholm even across winter-time boundary',()=>{
 assert.equal(new Date(stockholmNoonTomorrow(Date.parse('2026-10-24T08:00:00Z'))).toISOString(),'2026-10-25T11:00:00.000Z');
});
test('old radar generation cannot become fresh by receiving it again',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z'),j=nowcast();
 j.properties.meta.updated_at='2026-10-22T12:00:00Z';
 assert.equal(describeNowcast(j,t,t).available,false);
});
test('future-only radar never claims precipitation right now',()=>{
 const t=Date.parse('2026-10-22T13:07:00Z'),j=nowcast();
 j.properties.timeseries=j.properties.timeseries.filter(s=>Date.parse(s.time)>t);
 assert.equal(describeNowcast(j,t,t).available,false);
});
