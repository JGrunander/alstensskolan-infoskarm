import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRisk,describeRisk,supplementRiskTypes,temperatureKind,riskUrl} from './precipRisk.mjs';
const H=3600000,base=Date.parse('2026-10-24T16:00:00Z'),now=base+39*60000;
function input(temp=11,p=45,code=3){return {hourly_units:{time:'unixtime',precipitation_probability:'%',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code',temperature_2m:'°C'},hourly:{time:[base,base+H,base+2*H].map(t=>t/1000),precipitation_probability:[0,p,p],rain:[0,0,0],showers:[0,0,0],snowfall:[0,0,0],weather_code:[3,code,code],temperature_2m:[35,temp,temp]}};}
const view=j=>describeRisk(parseRisk(j,now),now);
test('exact approved temperature boundaries apply only when type is absent',()=>{
 for(const [t,kind,word] of [[11,'rain','regn'],[1.01,'rain','regn'],[1,'mixed','regn/snö'],[0,'mixed','regn/snö'],[-1,'mixed','regn/snö'],[-1.01,'snow','snö']]){
  const v=view(input(t));assert.equal(v.kind,kind);assert.equal(v.text,`Medel risk för ${word}`);assert.equal(v.estimated,true);assert.ok(v.detail.includes('Temperaturbaserad reservbedömning'));
 }
});
test('all risk levels use the approved fallback above five percent; 0–5 remains generic',()=>{
 for(const p of [0,2,5]){const v=view(input(11,p));assert.equal(v.text,'Låg risk för nederbörd');assert.equal(v.kind,'generic');assert.equal(v.estimated,false);}
 for(const [p,prefix] of [[5.01,'Låg risk'],[29,'Låg risk'],[30,'Medel risk'],[59,'Medel risk'],[60,'Hög risk']])assert.equal(view(input(11,p)).text,`${prefix} för regn`);
});
test('express rain, snow, mixed and hail retain priority regardless of temperature',()=>{
 for(const [code,temp,kind] of [[61,-10,'rain'],[73,11,'snow'],[96,11,'hail'],[99,-5,'hail']]){
  const v=view(input(temp,45,code));assert.equal(v.kind,kind);assert.equal(v.estimated,false);
 }
 const j=input(11);j.hourly.rain[1]=.2;j.hourly.snowfall[1]=.1;assert.equal(view(j).kind,'mixed');
});
test('explicit SMHI phase overrides temperature fallback without changing risk',()=>{
 const data=parseRisk(input(11),now);assert.equal(describeRisk(data,now).kind,'rain');
 const smhi={createdTime:new Date(base).toISOString(),referenceTime:new Date(base).toISOString(),geometry:{type:'Point',coordinates:[17.9575,59.3258]},timeSeries:[1,2].map(i=>({time:new Date(base+i*H).toISOString(),intervalParametersStartTime:new Date(base+(i-1)*H).toISOString(),data:{symbol_code:25}}))};
 const v=describeRisk(supplementRiskTypes(data,smhi,now),now);assert.equal(v.kind,'snow');assert.equal(v.estimated,false);assert.equal(v.percent,45);
});
test('temperature follows overlapping forecast hours, never current/past temperature',()=>{
 const j=input(-4);j.hourly.temperature_2m[0]=20;assert.equal(view(j).kind,'snow');
 j.hourly.temperature_2m[1]=11;assert.equal(view(j).kind,'mixed');
 j.hourly.precipitation_probability[2]=0;assert.equal(view(j).kind,'rain');
});
test('missing, malformed, sentinel and wrong-unit temperatures never imply rain or snow',()=>{
 for(const temp of [null,undefined,'11',NaN,9999,-9999]){assert.equal(temperatureKind(temp),'generic');const bad=input();bad.hourly.temperature_2m.fill(temp);assert.equal(view(bad).kind,'generic');}
 const j=input();delete j.hourly.temperature_2m;assert.equal(view(j).kind,'generic');
 const k=input();k.hourly_units.temperature_2m='°F';assert.equal(view(k).kind,'generic');
 assert.match(riskUrl(),/temperature_2m/);assert.match(riskUrl(),/temperature_unit=celsius/);
});
test('temperature is never used as hail evidence; stale probability is still rejected',()=>{
 for(const t of [-20,0,11])assert.notEqual(view(input(t,45,95)).kind,'hail');
 assert.equal(describeRisk(parseRisk(input(11),now),now+21*60000).kind,'unknown');
 const old={...parseRisk(input(11),now),version:3};assert.equal(describeRisk(old,now).kind,'unknown');
});
