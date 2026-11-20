import test from 'node:test';
import assert from 'node:assert/strict';
import {blendCurrentSources,compareCurrentTemperatures} from './weatherSourceBlend.mjs';

const at=Date.parse('2026-11-20T14:50:00Z');
const open={source:'Open-Meteo',forecastAtMs:at-5*60_000,today:{weatherCode:53,temperature:1,feelsLike:-3}};
const smhi={source:'SMHI',forecastAtMs:at-10*60_000,today:{weatherCode:73,temperature:0}};
const twc={source:'The Weather Company',validAtMs:at-3*60_000,weatherCode:73,kind:'snow',temperatureC:1};

test('TWC snow wins over Open-Meteo drizzle without changing temperatures',()=>{
  const result=blendCurrentSources(open,smhi,twc,at);
  assert.equal(result.today.weatherCode,73);
  assert.equal(result.today.temperature,1);
  assert.equal(result.currentTypeSource,'The Weather Company');
  assert.equal(result.temperatureComparison.values.length,3);
  assert.equal(result.temperatureComparison.spreadC,1);
});
test('SMHI snow corrects drizzle when TWC is not configured',()=>{
  const result=blendCurrentSources(open,smhi,null,at);
  assert.equal(result.today.weatherCode,73);
  assert.equal(result.currentTypeSource,'SMHI');
});
test('stale TWC snow is not allowed to override an otherwise valid model',()=>{
  const result=blendCurrentSources(open,null,{...twc,validAtMs:at-60*60_000},at);
  assert.equal(result.today.weatherCode,53);
  assert.equal(result.temperatureComparison.values.length,1);
});
test('mixed precipitation remains mixed and never becomes rain solely by temperature',()=>{
  const result=blendCurrentSources(open,null,{...twc,kind:'mixed',weatherCode:1001,temperatureC:1},at);
  assert.equal(result.today.weatherCode,1001);
});
test('temperature spread compares only recent, valid source readings',()=>{
  assert.equal(compareCurrentTemperatures(open,smhi,twc,at).spreadC,1);
  assert.equal(compareCurrentTemperatures(open,null,{...twc,temperatureC:null},at).spreadC,null);
});
