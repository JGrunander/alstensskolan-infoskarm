import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseRisk,describeRisk,supplementRiskTypes} from './precipRisk.mjs';
const H=3600000,base=Date.parse('2026-10-24T12:00:00Z'),now=base+5*60000;
function input(code=3,p=45){return {hourly_units:{time:'unixtime',precipitation_probability:'%',rain:'mm',showers:'mm',snowfall:'cm',weather_code:'wmo code'},hourly:{time:[base,base+H,base+2*H].map(t=>t/1000),precipitation_probability:[0,p,p],rain:[0,0,0],showers:[0,0,0],snowfall:[0,0,0],weather_code:[3,code,code]}};}
function smhi(code=18){return {createdTime:new Date(base).toISOString(),referenceTime:new Date(base).toISOString(),geometry:{type:'Point',coordinates:[17.9575,59.3258]},timeSeries:[1,2].map(i=>({time:new Date(base+i*H).toISOString(),intervalParametersStartTime:new Date(base+(i-1)*H).toISOString(),data:{symbol_code:code}}))};}
test('exact approved medium risk text and matching type for rain, snow and explicit hail',()=>{
 for(const [code,kind,word] of [[61,'rain','regn'],[73,'snow','snö'],[96,'hail','hagel'],[99,'hail','hagel']]){
  const v=describeRisk(parseRisk(input(code),now),now);assert.equal(v.level,'medium');assert.equal(v.kind,kind);assert.equal(v.text,`Medel risk för ${word}`);
 }
});
test('low/high thresholds and mixed precipitation keep accurate wording',()=>{
 for(const [p,text] of [[20,'Låg risk för regn'],[30,'Medel risk för regn'],[59,'Medel risk för regn'],[60,'Hög risk för regn']])assert.equal(describeRisk(parseRisk(input(61,p),now),now).text,text);
 const j=input();j.hourly.rain[1]=.2;j.hourly.snowfall[1]=.1;assert.equal(describeRisk(parseRisk(j,now),now).text,'Medel risk för regn/snö');
});
test('positive probability without phase never defaults to rain or hail',()=>{
 for(const code of [3,95]){const v=describeRisk(parseRisk(input(code),now),now);assert.equal(v.percent,45);assert.equal(v.text,'Medel risk för nederbörd');assert.equal(v.kind,'generic');}
 assert.equal(describeRisk(parseRisk(input(3,0),now),now).text,'Låg risk för nederbörd');
});
test('SMHI same-hour symbols fill missing type without changing probability or receipt time',()=>{
 const d=parseRisk(input(),now);
 for(const [code,kind] of [[18,'rain'],[25,'snow'],[22,'mixed']]){const next=supplementRiskTypes(d,smhi(code),now);const v=describeRisk(next,now);assert.equal(v.kind,kind);assert.equal(v.percent,45);assert.equal(next.receivedAtMs,d.receivedAtMs);assert.ok(v.detail.includes('SMHI SNOW'));}
});
test('SMHI cannot overwrite explicit Open-Meteo rain/hail or use a zero-risk hour',()=>{
 for(const code of [61,99]){const d=parseRisk(input(code),now);assert.equal(supplementRiskTypes(d,smhi(25),now),d);}
 const d=parseRisk(input(3,0),now);assert.equal(supplementRiskTypes(d,smhi(),now),d);
});
test('missing, stale, other-location, future or mismatched SMHI type data is ignored',()=>{
 const d=parseRisk(input(),now);
 for(const change of [j=>j.createdTime=new Date(now-121*60000).toISOString(),j=>j.referenceTime=new Date(now+2*60000).toISOString(),j=>j.geometry.coordinates=[0,0],j=>j.timeSeries=j.timeSeries.map(r=>({...r,intervalParametersStartTime:new Date(base+10*H).toISOString()})),j=>j.timeSeries.forEach(r=>r.data.symbol_code=9999),j=>j.timeSeries.forEach(r=>r.data.symbol_code=11)]){const j=smhi();change(j);assert.equal(supplementRiskTypes(d,j,now),d);}
});
test('SMHI supplemental phase expires independently from a still fresh probability',()=>{
 const j=smhi();j.createdTime=new Date(now-119*60000).toISOString();j.referenceTime=j.createdTime;
 const d=supplementRiskTypes(parseRisk(input(),now),j,now);assert.equal(describeRisk(d,now).kind,'rain');assert.equal(describeRisk(d,now+2*60000).kind,'generic');
});
test('tile uses approved heading and renders forecast-specific status on two lines',()=>{
 const s=readFileSync(new URL('./PrecipRiskTile.tsx',import.meta.url),'utf8');assert.ok(s.includes('>Nederbördsrisk<br/>närmaste timmen<'));assert.ok(s.includes('parts.map('));
});

test('0–5 percent always uses generic precipitation regardless of model type',()=>{
 for(const p of [0,.1,2,4.99,5])for(const code of [3,61,73,96,99]){
  const v=describeRisk(parseRisk(input(code,p),now),now);
  assert.equal(v.level,'low');assert.equal(v.kind,'generic');assert.equal(v.text,'Låg risk för nederbörd');
 }
});
test('all three risk levels above five percent use the forecast precipitation type',()=>{
 for(const [p,prefix] of [[5.01,'Låg risk'],[15,'Låg risk'],[29.99,'Låg risk'],[30,'Medel risk'],[59.99,'Medel risk'],[60,'Hög risk'],[100,'Hög risk']]){
  for(const [code,kind,word] of [[61,'rain','regn'],[73,'snow','snö'],[96,'hail','hagel']]){
   const v=describeRisk(parseRisk(input(code,p),now),now);
   assert.equal(v.kind,kind);assert.equal(v.text,`${prefix} för ${word}`);
  }
  assert.equal(describeRisk(parseRisk(input(3,p),now),now).text,`${prefix} för nederbörd`);
 }
});
