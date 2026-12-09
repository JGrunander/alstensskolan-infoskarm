import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeSchoolDay} from './schoolDayForecast.mjs';
import {parseWeatherResponse,stockholmNoonTomorrow} from './weatherQuality.mjs';
import {parseSmhiSnow} from './smhiSnow.mjs';
const date='2026-11-11';
const rows=()=>Array.from({length:24},(_,h)=>({time:date+'T'+String(h).padStart(2,'0')+':00',temperature:h<7||h>18?-20:h-5,feelsLike:h<7||h>18?-30:h-7,weatherCode:h===13?61:3}));
test('only 07 through 18 determine ranges, including both endpoints',()=>{
 const d=summarizeSchoolDay(rows(),date);
 assert.equal(d.temperatureMin,2);assert.equal(d.temperatureMax,13);
 assert.equal(d.feelsLikeMin,0);assert.equal(d.feelsLikeMax,11);
 assert.equal(d.period,'07–18');assert.equal(d.periodDate,date);
 assert.equal(d.weatherCode,63);assert.equal(d.periodDescription,'Förm: Uppehåll\nEfterm: Regn, sedan uppehåll');
});
test('all dry hours preserve most common source symbol; equal ranges collapse in display',()=>{
 const r=rows().map(x=>({...x,temperature:4,feelsLike:2,weatherCode:2}));
 const d=summarizeSchoolDay(r,date);assert.equal(d.weatherCode,2);assert.equal(d.temperatureMin,d.temperatureMax);
 assert.equal(d.periodDescription,'Förm: Delvis molnigt\nEfterm: Delvis molnigt');
});
test('missing, duplicate, null or invalid hour cannot be presented as full school-day forecast',()=>{
 for(const change of [r=>r.filter(x=>!x.time.endsWith('T18:00')),r=>[...r,r[8]],r=>r.map((x,i)=>i===8?{...x,temperature:null}:x),r=>r.map((x,i)=>i===9?{...x,weatherCode:999}:x)])
  assert.throws(()=>summarizeSchoolDay(change(rows()),date));
});
test('freezing rain and thunder cannot be hidden by more frequent dry hours',()=>{
 let r=rows();r[9].weatherCode=66;assert.equal(summarizeSchoolDay(r,date).weatherCode,66);
 r[10].weatherCode=95;assert.equal(summarizeSchoolDay(r,date).weatherCode,95);
});
test('Open-Meteo and SMHI summarize the same Stockholm period in summer, winter and DST changes',()=>{
 for(const nowIso of ['2026-11-10T12:00Z','2026-06-10T12:00Z','2026-10-24T12:00Z','2026-03-28T12:00Z']){
  const now=Date.parse(nowIso), noon=stockholmNoonTomorrow(now);
  const times=Array.from({length:12},(_,i)=>noon+(i-5)*3600000);
  const current={time:now/1000,temperature_2m:7,apparent_temperature:5,weather_code:0};
  const main=parseWeatherResponse({current,hourly:{time:times.map(t=>t/1000),temperature_2m:times.map((_,i)=>i),apparent_temperature:times.map((_,i)=>i-2),weather_code:times.map(()=>3)}},now);
  const data={air_temperature:7,wind_speed:0,symbol_code:1};
  const fallback=parseSmhiSnow({createdTime:new Date(now).toISOString(),referenceTime:new Date(now).toISOString(),geometry:{type:'Point',coordinates:[17.957518,59.32578]},timeSeries:[{time:new Date(now).toISOString(),data},...times.map((time,i)=>({time:new Date(time).toISOString(),data:{...data,air_temperature:i,symbol_code:6}}))]},now);
  assert.equal(main.tomorrow.temperatureMin,0);assert.equal(main.tomorrow.temperatureMax,11);
  assert.equal(fallback.tomorrow.temperatureMin,0);assert.equal(fallback.tomorrow.temperatureMax,11);
  assert.equal(fallback.tomorrow.periodDate,main.tomorrow.periodDate);
  assert.equal(main.today.weatherCode,0);assert.equal(fallback.today.weatherCode,0);
 }
});

test('school day changes at noon in either direction',()=>{
 for (const [fm,em,expected] of [[63,0,'Förm: Ihållande regn\nEfterm: Uppehåll, sedan soligt'],[0,61,'Förm: Soligt\nEfterm: Ihållande regn'],[3,0,'Förm: Mulet\nEfterm: Soligt']]) {
   const forecast=rows().map((row,h)=>({...row,weatherCode:h<=12?fm:em}));
   assert.equal(summarizeSchoolDay(forecast,date).periodDescription,expected);
 }
});

test('snow around lunch remains visible alongside morning drizzle',()=>{
  const sample=rows().map((row,h)=>({...row,weatherCode:h===13?71:h===8||h===9?51:3}));
  const result=summarizeSchoolDay(sample,date);
  assert.equal(result.periodDescription,'Förm: Duggregn, sedan uppehåll\nEfterm: Snö, sedan uppehåll');
  assert.equal(result.weatherCode,71);
});

test('continuous morning rain and afternoon showers have distinct wording', () => {
  const forecast = rows().map((row, hour) => ({
    ...row,
    weatherCode: hour <= 12 ? 63 : hour % 2 ? 80 : 3,
  }));
  assert.equal(summarizeSchoolDay(forecast, date).periodDescription,
    'Förm: Ihållande regn\nEfterm: Tidvis regnskurar');
});

test('precipitation ending at 07 is excluded and noon belongs to the morning', () => {
  const forecast = rows().map((row, hour) => ({
    ...row,
    weatherCode: hour === 7 ? 61 : hour >= 8 && hour <= 12 ? 73 : 3,
  }));
  assert.equal(summarizeSchoolDay(forecast, date).periodDescription,
    'Förm: Snö\nEfterm: Uppehåll');
});

test('ordinary rain and drizzle retain their own labels', () => {
  const forecast = rows().map((row, hour) => ({
    ...row,
    weatherCode: hour === 8 ? 51 : hour === 9 ? 61 : 3,
  }));
  assert.equal(summarizeSchoolDay(forecast, date).periodDescription,
    'Förm: Duggregn, sedan regn, sedan uppehåll\nEfterm: Uppehåll');
});

test('stable snow to drizzle around lunch uses two lines, early change is retained', () => {
  for (const hour of [9, 11, 12, 13]) {
    const forecast = rows().map((row, h) => ({...row, weatherCode: h <= hour ? 73 : 51}));
    const morning = hour === 9 ? 'Snö, sedan duggregn' : 'Snö';
    assert.equal(summarizeSchoolDay(forecast,date).periodDescription, 'Förm: ' + morning + '\nEfterm: Duggregn');
  }
});
test('rain on the school commute remains first', () => {
  const forecast = rows().map((row,h) => ({...row, weatherCode: h === 8 ? 61 : 0}));
  assert.match(summarizeSchoolDay(forecast,date).periodDescription, /^Förm: Regn,/);
});
