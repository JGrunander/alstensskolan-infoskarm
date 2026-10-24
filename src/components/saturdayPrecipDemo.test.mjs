import {test} from 'node:test';
import assert from 'node:assert/strict';
import {saturdayPrecipDemo,DEMO_START_MS,DEMO_END_MS} from './saturdayPrecipDemo.mjs';
test('demo covers exactly Stockholm Saturday October 24',()=>{
 assert.equal(saturdayPrecipDemo(DEMO_START_MS-1),null);
 assert.equal(saturdayPrecipDemo(DEMO_START_MS).rainMm,2.9);
 assert.equal(saturdayPrecipDemo(DEMO_END_MS-1).rainMm,2.9);
 assert.equal(saturdayPrecipDemo(DEMO_END_MS),null);
 assert.equal(saturdayPrecipDemo(Date.parse('2026-10-26T09:00:00+01:00')),null);
 assert.equal(saturdayPrecipDemo(Date.parse('2026-10-31T12:00:00+01:00')),null);
});
test('demo preserves tv parameters and supports optional snow/mixed/off',()=>{
 const t=DEMO_START_MS+12*3600000;
 assert.equal(saturdayPrecipDemo(t,'?tv=3').rainMm,2.9);
 assert.equal(saturdayPrecipDemo(t,'?tv=3&nederbord-demo=sno').snowCm,1.5);
 assert.equal(saturdayPrecipDemo(t,'?nederbord-demo=blandat').rainMm,2.9);
 assert.equal(saturdayPrecipDemo(t,'?nederbord-demo=av'),null);
 assert.equal(saturdayPrecipDemo(DEMO_END_MS,'?nederbord-demo=sno'),null);
});
