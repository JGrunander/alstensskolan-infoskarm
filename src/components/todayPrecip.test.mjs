import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sumTodayPrecip,isTodayPrecipFresh,gaugeItems,normalizeUnixWeather,gaugeScale,rectanglesOverlap,gaugeFitScale} from './todayPrecip.mjs';
import {parseWeatherResponse,weatherForecastUrl} from './weatherQuality.mjs';
function fixture(start, count){
 const time=Array.from({length:count},(_,i)=>(Date.parse(start)+i*3600000)/1000);
 return {hourly:{time,temperature_2m:time.map(()=>3),rain:time.map(()=>1),showers:time.map(()=>.5),snowfall:time.map(()=>.2)},hourly_units:{time:'unixtime',rain:'mm',showers:'mm',snowfall:'cm'}};
}
test('sum completed hours since Stockholm midnight, exclude previous day and future',()=>{
 const now=Date.parse('2026-10-23T10:30:00Z');
 const d=sumTodayPrecip(fixture('2026-10-22T20:00Z',30),now);
 assert.equal(d.rainMm,18);assert.equal(d.snowCm,0);
 assert.equal(d.throughMs,Date.parse('2026-10-23T10:00Z'));
});
test('missing values or hours never become false zero',()=>{
 const f=fixture('2026-10-22T22:00Z',20),now=Date.parse('2026-10-23T10:30Z');
 f.hourly.rain[4]=null;assert.equal(sumTodayPrecip(f,now),null);
 f.hourly.rain[4]=1;f.hourly.time[4]+=1;assert.equal(sumTodayPrecip(f,now),null);
});
test('wrong unit rejected',()=>{const f=fixture('2026-10-22T22:00Z',20);f.hourly_units.snowfall='mm';assert.equal(sumTodayPrecip(f,Date.parse('2026-10-23T10:30Z')),null);});
test('DST autumn includes both repeated hours, spring excludes skipped hour',()=>{
 const fall=sumTodayPrecip(fixture('2026-10-24T22:00Z',30),Date.parse('2026-10-25T03:30Z'));
 assert.equal(fall.rainMm,7.5);
 const spring=sumTodayPrecip(fixture('2026-03-28T23:00Z',30),Date.parse('2026-03-29T03:30Z'));
 assert.equal(spring.rainMm,6);
});
test('midnight resets and stale model data is hidden',()=>{
 const now=Date.parse('2026-10-22T22:15Z');const d=sumTodayPrecip(fixture('2026-10-22T20:00Z',30),now);
 assert.equal(d.rainMm,0);assert.ok(isTodayPrecipFresh(d,now));assert.equal(isTodayPrecipFresh(d,now+21*60000),false);
 assert.equal(isTodayPrecipFresh({...d,date:'2026-10-22'},now),false);
});
test('qualifying rain and snow display their own units',()=>{
 assert.deepEqual(gaugeItems({rainMm:4,snowCm:3}).map(i=>i.label),['Regnat ≈ 4 mm','Snöat ≈ 3 cm']);
});
test('Unix normalization preserves legacy local current/tomorrow parsing',()=>{
 const t=Date.parse('2026-10-23T10:00Z')/1000;
 const f=normalizeUnixWeather({current:{time:t},hourly:{time:[t]},minutely_15:{time:[t]}});
 assert.equal(f.current.time,'2026-10-23T12:00');assert.equal(f.hourly.time[0],'2026-10-23T12:00');
});

test('rain threshold is exactly 2 mm before rounding',()=>{
 assert.equal(gaugeItems({rainMm:1.999,snowCm:0}).length,0);
 assert.deepEqual(gaugeItems({rainMm:2,snowCm:0}).map(i=>i.kind),['rain']);
});
test('snow threshold is exactly 0.5 cm before rounding',()=>{
 assert.equal(gaugeItems({rainMm:0,snowCm:.499}).length,0);
 assert.deepEqual(gaugeItems({rainMm:0,snowCm:.5}).map(i=>i.kind),['snow']);
});
test('dry totals show nothing and qualifying mixed totals show separately',()=>{
 assert.equal(gaugeItems({rainMm:0,snowCm:0}).length,0);
 assert.deepEqual(gaugeItems({rainMm:2,snowCm:.5}).map(i=>i.kind),['rain','snow']);
});
test('invalid units, arrays, duplicate hours and negative amounts are unavailable',()=>{
 const now=Date.parse('2026-10-23T10:30Z');
 for(const mutate of [f=>{f.hourly_units.time='iso8601'},f=>{f.hourly.showers.pop()},f=>{f.hourly.rain[4]=-1},f=>{f.hourly.time[4]=f.hourly.time[3]}]){
  const f=fixture('2026-10-22T22:00Z',20);mutate(f);assert.equal(sumTodayPrecip(f,now),null);
 }
});
test('full autumn day has 25 real hours and spring day has 23',()=>{
 // Local midnight is 22Z before autumn switch, 23Z before spring switch.
 const fall=sumTodayPrecip(fixture('2026-10-24T22:00Z',30),Date.parse('2026-10-25T22:59Z'));
 assert.equal(fall.rainMm,36); // 24 completed real hours, last hour still pending
 const spring=sumTodayPrecip(fixture('2026-03-28T23:00Z',30),Date.parse('2026-03-29T21:59Z'));
 assert.equal(spring.rainMm,33); // 22 completed real hours, last hour still pending
 assert.equal(normalizeUnixWeather({current:{time:1774746000},hourly:{time:[Date.parse('2026-03-29T00:00Z')/1000,Date.parse('2026-03-29T01:00Z')/1000]}}).hourly.time[1],'2026-03-29T03:00');
});
test('old accumulated amounts disappear at Stockholm midnight',()=>{
 const before=Date.parse('2026-10-23T21:59Z');const data=sumTodayPrecip(fixture('2026-10-22T22:00Z',30),before);
 assert.equal(isTodayPrecipFresh(data,before),true);
 assert.equal(isTodayPrecipFresh(data,Date.parse('2026-10-23T22:00Z')),false);
});
test('amount persists after dry last hour but a revised model can reduce it',()=>{
 const now=Date.parse('2026-10-23T10:30Z'),f=fixture('2026-10-22T22:00Z',20);
 f.hourly.rain[12]=0;f.hourly.showers[12]=0;
 assert.equal(sumTodayPrecip(f,now).rainMm,16.5);
 f.hourly.rain.fill(0);f.hourly.showers.fill(0);
 assert.equal(sumTodayPrecip(f,now).rainMm,0);
});
test('main Unix batch preserves wind, tomorrow and optional daily accumulation',()=>{
 const now=Date.parse('2026-10-23T10:30Z'),f=fixture('2026-10-22T22:00Z',48);
 f.current={time:now/1000,temperature_2m:10,apparent_temperature:8,weather_code:3,precipitation:0,rain:0,showers:0,snowfall:0,wind_speed_10m:3.4,wind_direction_10m:90,relative_humidity_2m:80};
 f.hourly.temperature_2m=f.hourly.time.map(()=>12);f.hourly.apparent_temperature=f.hourly.time.map(()=>11);f.hourly.weather_code=f.hourly.time.map(()=>61);
 const d=parseWeatherResponse(f,now);assert.equal(d.precipitationToday.rainMm,18);assert.equal(d.extras.windRaw,3.4);assert.equal(d.tomorrow.temperature,12);
 f.current.time-=3600;assert.throws(()=>parseWeatherResponse(f,now));
 const u=new URL(weatherForecastUrl());assert.equal(u.searchParams.get('timeformat'),'unixtime');assert.equal(u.searchParams.get('past_days'),'1');
});
test('large totals use an honest higher scale',()=>{
 assert.equal(gaugeScale(4),20);assert.equal(gaugeScale(20),20);assert.equal(gaugeScale(75),100);
});

test('corner gauge remains visible beside icon or label unless their actual rectangles intersect',()=>{
 const gauge={left:0,right:85,top:0,bottom:34};
 const badge={left:120,right:165,top:0,bottom:35};
 const icon={left:0,right:90,top:43,bottom:130};
 assert.equal(rectanglesOverlap(gauge,badge),false);
 assert.equal(rectanglesOverlap(gauge,icon),false);
 // Previously this geometry was treated as a collision despite no overlap.
 assert.equal(rectanglesOverlap({...gauge,bottom:50},{...icon,left:100,right:190}),false);
 assert.equal(rectanglesOverlap({...gauge,bottom:50},icon),true);
 assert.equal(rectanglesOverlap({...gauge,right:130},badge),true);
});

test('small daily rain totals stay hidden, including alongside qualifying snow',()=>{
 for(const rainMm of [0,.4,1,1.95,1.999]) {
  assert.deepEqual(gaugeItems({rainMm,snowCm:0}),[]);
  assert.deepEqual(gaugeItems({rainMm,snowCm:.5}).map(i=>i.kind),['snow']);
 }
});

test('gauge chooses a readable scale instead of vanishing on overlap',()=>{
 const origin={left:0,top:0}, size={width:100,height:50}, container={right:180,bottom:100};
 assert.equal(gaugeFitScale(origin,size,[],container),1);
 const chip={left:62,right:140,top:0,bottom:60};
 assert.equal(gaugeFitScale(origin,size,[chip],container),.6);
 assert.equal(gaugeFitScale(origin,size,[{left:10,right:140,top:0,bottom:60}],container),null);
 assert.equal(gaugeFitScale(origin,size,[],{right:39,bottom:100}),null);
});

test('only warm rain and cold snowfall count outside the inclusive pause',()=>{
 const f=fixture('2026-11-22T23:00Z',6);
 f.hourly.temperature_2m=[0,-1.1,-1,0,1,1.1];
 const d=sumTodayPrecip(f,Date.parse('2026-11-23T04:15Z'));
 assert.equal(d.rainMm,1.5);
 assert.equal(d.snowCm,.2);
});
