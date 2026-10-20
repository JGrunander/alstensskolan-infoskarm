import test from 'node:test';
import assert from 'node:assert/strict';
import { describeForecast, parseQuarterForecast, parseYrForecast } from './precipForecast.mjs';
const q=900000, now=Date.UTC(2026,9,20,10,7), base=Date.UTC(2026,9,20,10);
const make=(amounts=Array(8).fill(0))=>({minutely_15:{
 time:Array.from({length:8},(_,i)=>(base+i*q)/1000), precipitation:amounts,
 rain:[...amounts], snowfall:Array(8).fill(0)}});
test('dry forecast requires full upcoming hour',()=>{
 assert.equal(describeForecast(parseQuarterForecast(make(),now),now).text,'Uppehåll nästa timme');
 const d=parseQuarterForecast(make(),now);d.slots=d.slots.slice(0,5);
 assert.equal(describeForecast(d,now).kind,'unknown');
});
test('missing and null values never become dry weather',()=>{
 assert.throws(()=>parseQuarterForecast({},now));
 const j=make();j.minutely_15.precipitation[2]=null;
 assert.throws(()=>parseQuarterForecast(j,now));
 assert.equal(describeForecast(null,now).kind,'unknown');
});
test('quarter timestamp is interval end; onset is a window',()=>{
 const j=make([0,0,0.2,0.2,0.2,0,0,0]);
 const d=parseQuarterForecast(j,now);
 assert.equal(d.slots[2].startMs,base+q);
 assert.equal(describeForecast(d,now).text,'Regn väntas inom ca 30 min');
});
test('clock recomputes without another fetch',()=>{
 const d=parseQuarterForecast(make([0,0,0.2,0.2,0.2,0,0,0]),now);
 assert.equal(describeForecast(d,base+14*60000).text,'Regn väntas inom ca 30 min');
 assert.equal(describeForecast(d,base+16*60000).text,'Regn i perioder nästa timme');
});
test('small amounts remain visible rather than being forced to uppehåll',()=>{
 assert.equal(describeForecast(parseQuarterForecast(make(Array(8).fill(.02)),now),now).kind,'rain');
});
test('pure snow and mixed precipitation have distinct icons',()=>{
 const j=make(Array(8).fill(.2));j.minutely_15.snowfall=Array(8).fill(.1);j.minutely_15.rain=Array(8).fill(0);
 assert.equal(describeForecast(parseQuarterForecast(j,now),now).kind,'snow');
 j.minutely_15.rain=Array(8).fill(.1);
 assert.equal(describeForecast(parseQuarterForecast(j,now),now).kind,'mixed');
});
test('stale and gapped data cannot claim uppehåll',()=>{
 const d=parseQuarterForecast(make(),now);
 assert.equal(describeForecast(d,now+21*60000).text,'Prognos inaktuell');
 const j=make();j.minutely_15.time[3]+=900;
 assert.throws(()=>parseQuarterForecast(j,now));
});
test('YR hourly fallback has no invented start or stop minute',()=>{
 const j={properties:{timeseries:[{time:new Date(base).toISOString(),data:{next_1_hours:{details:{precipitation_amount:.2},summary:{symbol_code:'rain'}}}}]}};
 const d=parseYrForecast(j,now);
 assert.equal(describeForecast(d,now).text,'Regn i timprognosen');
 assert.equal(describeForecast(d,base+q*4).kind,'unknown');
});
test('dry and unknown use no misleading daily weather icon',()=>{
 assert.equal(describeForecast(null,now).icon,null);
 assert.equal(describeForecast(parseQuarterForecast(make(),now),now).icon,null);
});
