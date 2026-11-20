import test from 'node:test';
import assert from 'node:assert/strict';
import {parseMetWeather,getMetWeather} from './metWeather.js';

const now=Date.parse('2026-11-20T15:12:00Z');
const row=(when,symbol,temp=1)=>({time:new Date(when).toISOString(),
 data:{instant:{details:{air_temperature:temp}},
 next_1_hours:{summary:{symbol_code:symbol},details:{precipitation_amount:.3}}}});
const loc=rows=>({properties:{timeseries:rows}});
test('free MET Norway snow at +1 C selects existing snow code',()=>{
  const output=parseMetWeather(loc([row(now-12*60_000,'lightsnow_day')]),null,now);
  assert.equal(output.source,'MET Norway');
  assert.equal(output.kind,'snow');
  assert.equal(output.temperatureC,1);
  assert.equal(output.weatherCode,71);
});
test('snow showers and sleet mapped without relying on zero-degree threshold',()=>{
  assert.equal(parseMetWeather(loc([row(now-12*60_000,'lightsnowshowers_day',2)]),null,now).weatherCode,85);
  assert.equal(parseMetWeather(loc([row(now-12*60_000,'lightsleet_day',2)]),null,now).weatherCode,1001);
});
test('prefer current forecast instant over a future hour',()=>{
  const output=parseMetWeather(loc([row(now+10*60_000,'rain_day'),
   row(now-12*60_000,'snow_day')]),null,now);
  assert.equal(output.kind,'snow');
});
test('radar-supported snow may correct model rain only with coverage and fresh timestamp',()=>{
  const radar={properties:{meta:{updated_at:new Date(now-2*60_000).toISOString(),radar_coverage:'ok'},
    timeseries:[{time:new Date(now-2*60_000).toISOString(),data:{
      instant:{details:{precipitation_rate:.4}},
      next_1_hours:{summary:{symbol_code:'lightsnow_day'}}}}]}};
  const output=parseMetWeather(loc([row(now-12*60_000,'rain_day')]),radar,now);
  assert.equal(output.kind,'snow');
  assert.equal(output.typeSource,'Nowcast');
  assert.equal(output.radarCurrent,true);
  radar.properties.meta.radar_coverage='no coverage';
  assert.equal(parseMetWeather(loc([row(now-12*60_000,'rain_day')]),radar,now).kind,'rain');
});
test('reject stale main forecast rather than showing outdated snow',()=>{
  assert.throws(()=>parseMetWeather(loc([row(now-2*3600_000,'snow_day')]),null,now));
});
