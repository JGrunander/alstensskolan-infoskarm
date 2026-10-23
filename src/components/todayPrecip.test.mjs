import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sumTodayPrecip,isTodayPrecipFresh,gaugeItems,normalizeUnixWeather} from './todayPrecip.mjs';
function fixture(start, count){
 const time=Array.from({length:count},(_,i)=>(Date.parse(start)+i*3600000)/1000);
 return {hourly:{time,rain:time.map(()=>1),showers:time.map(()=>.5),snowfall:time.map(()=>.2)},hourly_units:{time:'unixtime',rain:'mm',showers:'mm',snowfall:'cm'}};
}
test('sum completed hours since Stockholm midnight, exclude previous day and future',()=>{
 const now=Date.parse('2026-10-23T10:30:00Z');
 const d=sumTodayPrecip(fixture('2026-10-22T20:00Z',30),now);
 assert.equal(d.rainMm,18);assert.ok(Math.abs(d.snowCm-2.4)<1e-9);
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
test('mixed precipitation shows both true quantities, no snow-to-water conversion',()=>{
 assert.deepEqual(gaugeItems({rainMm:4,snowCm:3}).map(i=>i.label),['Beräknat 4 mm regn','Beräknat 3 cm nysnö']);
});
test('Unix normalization preserves legacy local current/tomorrow parsing',()=>{
 const t=Date.parse('2026-10-23T10:00Z')/1000;
 const f=normalizeUnixWeather({current:{time:t},hourly:{time:[t]},minutely_15:{time:[t]}});
 assert.equal(f.current.time,'2026-10-23T12:00');assert.equal(f.hourly.time[0],'2026-10-23T12:00');
});

 test('visibility thresholds use raw daily totals and include exact boundaries',()=>{
  assert.deepEqual(gaugeItems({rainMm:0,snowCm:0}),[]);
  assert.deepEqual(gaugeItems({rainMm:0.999,snowCm:0.499}),[]);
  assert.deepEqual(gaugeItems({rainMm:1,snowCm:0.49}).map(i=>i.label),['Beräknat 1 mm regn']);
  assert.deepEqual(gaugeItems({rainMm:0.99,snowCm:0.5}).map(i=>i.label),['Beräknat 0,5 cm nysnö']);
  assert.equal(gaugeItems({rainMm:1,snowCm:0.5}).length,2);
 });
