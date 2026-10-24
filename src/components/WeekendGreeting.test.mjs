import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getWeekendFrame,WEEKEND_FRAME_COLORS} from './weekendFrame.mjs';
const banner=readFileSync(new URL('./WeekendBanner.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('./WeekendGreeting.css',import.meta.url),'utf8');
const component=readFileSync(new URL('./WeekendGreeting.tsx',import.meta.url),'utf8');
const registry=readFileSync(new URL('./weekendArt.ts',import.meta.url),'utf8');
const rule=selector=>css.slice(css.indexOf(selector+' {')+selector.length+2,css.indexOf('}',css.indexOf(selector+' {')));
test('all 16 active originals keep their source viewport, proportions and six-to-one slot',()=>{
 assert.match(rule('.alsten-weekend'),/aspect-ratio:\s*6\s*\/\s*1/);
 const entries=[...registry.matchAll(/width:\s*(\d+), height:\s*(\d+), viewBox:\s*"([^"]+)"/g)];
 assert.equal(entries.length,16);
 for(const [,width,height,viewBox] of entries){const [x,y,w,h]=viewBox.split(/\s+/).map(Number);assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=Number(width)&&y+h<=Number(height));}
 assert.ok(banner.includes('preserveAspectRatio="xMidYMid meet"'));
});
test('both outer slot and SVG layer are transparent, easter retains its own background',()=>{
 for(const selector of ['.alsten-weekend','.alsten-weekend__banner'])assert.match(rule(selector),/background:\s*transparent/);
 assert.match(rule('.alsten-weekend'),/box-shadow:\s*none/);
 assert.match(rule('.alsten-weekend--easter'),/background:\s*#fbf4e6/);
});
test('fallback only hides when selected picture is loaded; load failures restore it',()=>{
 assert.ok(component.includes('loaded.has(selected.id)'));
 assert.match(css,/\.alsten-weekend--ready\s+\.alsten-weekend__fallback\s*\{\s*visibility:\s*hidden/);
 assert.ok(component.includes('next.delete(item.id)'));
 assert.ok(component.includes('getWeekendScene(now)'));
 assert.ok(component.includes('isEasterDay()'));
});

test('rounded frame and picture mask fit all 16 source viewports without stretching',()=>{
 const entries=[...registry.matchAll(/viewBox: "([^"]+)"/g)];assert.equal(entries.length,16);
 for(const [,viewBox] of entries){
  const [x,y,w,h]=viewBox.split(/\s+/).map(Number);const {outer,inner,picture}=getWeekendFrame(viewBox);
  for(const rect of [outer,inner,picture]){
   assert.ok(rect.x>x&&rect.y>y&&rect.x+rect.width<x+w&&rect.y+rect.height<y+h);
   assert.ok(rect.rx>0&&rect.rx<rect.height/2);
  }
  assert.ok(picture.x>inner.x&&inner.x>outer.x);
  assert.ok(picture.y>inner.y&&inner.y>outer.y);
  assert.ok(picture.width>w*.9&&picture.height>h*.8);
 }
 assert.deepEqual(Object.keys(WEEKEND_FRAME_COLORS),['host','vinter','var','sommar']);
 for(const invalid of ['', '0 0 0 2','0 0 4 NaN','0 0 4 2 9'])assert.throws(()=>getWeekendFrame(invalid));
});
