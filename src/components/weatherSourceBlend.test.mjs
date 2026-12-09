import test from 'node:test';
import assert from 'node:assert/strict';
import {blendCurrentSources,compareCurrentTemperatures} from './weatherSourceBlend.mjs';
const at=Date.parse('2026-11-20T14:50:00Z');
const open={source:'Open-Meteo',forecastAtMs:at-5*60_000,today:{weatherCode:53,temperature:1,feelsLike:-3}};
const smhi={source:'SMHI',forecastAtMs:at-10*60_000,today:{weatherCode:73,temperature:0}};
const met={source:'MET Norway',validAtMs:at-25*60_000,weatherCode:73,kind:'snow',temperatureC:1.4};
test('free MET Norway snow corrects Open-Meteo drizzle without changing temperature',()=>{
  const result=blendCurrentSources(open,smhi,met,at);
  assert.equal(result.today.weatherCode,73);
  assert.equal(result.today.temperature,1);
  assert.equal(result.currentTypeSource,'MET Norway');
  assert.equal(result.temperatureComparison.values.length,3);
  assert.equal(result.temperatureComparison.spreadC,1.4);
});
test('SMHI snow corrects drizzle when MET is unavailable',()=>{
  const result=blendCurrentSources(open,smhi,null,at);
  assert.equal(result.today.weatherCode,73);
  assert.equal(result.currentTypeSource,'SMHI');
});
test('stale MET Norway snow must not override current rain',()=>{
  const result=blendCurrentSources(open,null,{...met,validAtMs:at-2*60*60_000},at);
  assert.equal(result.today.weatherCode,53);
  assert.equal(result.temperatureComparison.values.length,1);
});
test('MET Norway sleet shows mixed precipitation, not rain from temperature',()=>{
  const result=blendCurrentSources(open,null,{...met,kind:'mixed',weatherCode:1001},at);
  assert.equal(result.today.weatherCode,1001);
});
test('free-source temperature comparison excludes invalid, old values',()=>{
  assert.equal(compareCurrentTemperatures(open,smhi,met,at).spreadC,1.4);
  assert.equal(compareCurrentTemperatures(open,null,{...met,temperatureC:null},at).spreadC,null);
});

test('tomorrow uses one provider for symbols, text and temperatures', () => {
  const date = '2026-11-21';
  const drizzle = {...open, tomorrow:{periodDate:date, weatherCode:51, temperature:2, periodDescription:'Duggregn'}};
  const snow = {...smhi, tomorrow:{periodDate:date, weatherCode:73, temperature:0, periodDescription:'Snöfall'}};
  const choose = source => blendCurrentSources(drizzle,source,null,at).tomorrow;
  assert.deepEqual(choose(snow), {...snow.tomorrow,forecastSource:'SMHI'});
  for (const unavailable of [null, {...snow,forecastAtMs:at-3600000}, {...snow,tomorrow:{periodDate:'2026-11-22'}}]) {
    assert.deepEqual(choose(unavailable), {...drizzle.tomorrow,forecastSource:'Open-Meteo'});
  }
});
