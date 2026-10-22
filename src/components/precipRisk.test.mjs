import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRisk,describeRisk,kindFor,riskUrl} from './precipRisk.mjs';
const hour=3600000, base=Date.UTC(2026,9,21,10), now=base+7*60000;
const json=()=>({hourly_units:{time:'unixtime',precipitation_probability:'%',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code'},hourly:{time:[0,1,2,3,4].map(i=>(base+i*hour)/1000),precipitation_probability:[0,20,60,90,0],rain:[0,1,0,0,0],showers:[0,0,0,0,0],snowfall:[0,0,1,0,0],weather_code:[3,61,73,3,3]}});
test('timestamp is END of probability interval, includes both overlapping hours',()=>{
 const d=parseRisk(json(),now),v=describeRisk(d,now);
 assert.equal(d.slots[1].startMs,base);
 assert.equal(v.percent,60);assert.equal(v.basis,'Högsta timrisk');assert.equal(v.kind,'mixed');
});
test('exact hour excludes ended interval and next nonoverlapping interval',()=>{
 const d=parseRisk(json(),base);assert.equal(describeRisk(d,base).percent,20);
});
test('null, string and out-of-range probabilities never become zero',()=>{
 for(const invalid of [null,undefined,'0',-1,101,NaN]){const j=json();j.hourly.precipitation_probability[1]=invalid;assert.equal(describeRisk(parseRisk(j,now),now).percent,null);}
});
test('stale, wrong position, future cache and missing coverage are unknown',()=>{
 const d=parseRisk(json(),now);
 assert.equal(describeRisk(d,now+21*60000).percent,null);
 assert.equal(describeRisk({...d,receivedAtMs:now+120000},now).percent,null);
 assert.equal(describeRisk(d,now,{latitude:0,longitude:0}).percent,null);
 assert.equal(describeRisk({...d,slots:d.slots.slice(0,2)},now).percent,null);
});
test('hail requires explicit hail code, thunder is not hail and showers count as rain',()=>{
 assert.equal(kindFor({code:95}),'generic');assert.equal(kindFor({code:99}),'hail');
 assert.equal(kindFor({showers:.2,snow:0}),'rain');assert.equal(kindFor({snow:.1,rain:.1}),'mixed');
});
test('positive probability survives dry deterministic forecast',()=>{
 const j=json();j.hourly.rain.fill(0);j.hourly.snowfall.fill(0);j.hourly.weather_code.fill(3);
 const v=describeRisk(parseRisk(j,now),now);assert.equal(v.percent,60);assert.equal(v.kind,'generic');
});
test('zero is preserved; sub-one risk cannot round to zero',()=>{
 const j=json();j.hourly.precipitation_probability.fill(0);assert.equal(describeRisk(parseRisk(j,now),now).percent,0);
 j.hourly.precipitation_probability[1]=.2;assert.equal(describeRisk(parseRisk(j,now),now).percent,'<1');
});
test('missing type is valid, gaps and wrong units rejected',()=>{
 const j=json();delete j.hourly.rain;delete j.hourly.snowfall;delete j.hourly.weather_code;
 assert.equal(describeRisk(parseRisk(j,now),now).percent,60);
 j.hourly.time[2]+=10;assert.throws(()=>parseRisk(j,now));
 const k=json();k.hourly_units.precipitation_probability='mm';assert.throws(()=>parseRisk(k,now));
 assert.match(riskUrl(),/latitude=59.3293/);assert.throws(()=>riskUrl({latitude:91,longitude:0}));
});

test('zero-risk hour cannot introduce hail into positive rain risk',()=>{
 const j=json();j.hourly.precipitation_probability[1]=60;j.hourly.precipitation_probability[2]=0;j.hourly.weather_code[2]=99;
 const v=describeRisk(parseRisk(j,now),now);assert.equal(v.kind,'rain');assert.equal(v.percent,60);
});
test('100 percent remains 100 and code 96 explicitly means hail',()=>{
 const j=json();j.hourly.precipitation_probability[1]=100;j.hourly.weather_code[1]=96;
 const v=describeRisk(parseRisk(j,now),now);assert.equal(v.percent,100);assert.equal(v.kind,'hail');
});
test('minute reevaluation drops ended hour without refreshing receipt time',()=>{
 const j=json();j.hourly.precipitation_probability=[0,90,20,0,0];const at=base+59*60000;
 const d=parseRisk(j,at);assert.equal(describeRisk(d,at).percent,90);
 assert.equal(describeRisk(d,base+hour).percent,20);
 assert.equal(describeRisk(d,at+20*60000).percent,20);
 assert.equal(describeRisk(d,at+20*60000+1).percent,null);
});
test('wrong timestamp units rejected; malformed optional type cannot invent precipitation type',()=>{
 const j=json();j.hourly_units.time='iso8601';assert.throws(()=>parseRisk(j,now));
 const k=json();k.hourly.rain={1:5};k.hourly.snowfall=[];k.hourly.weather_code='99999';
 const v=describeRisk(parseRisk(k,now),now);assert.equal(v.percent,60);assert.equal(v.kind,'generic');
});
