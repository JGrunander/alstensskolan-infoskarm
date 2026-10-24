import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('./WeekendGreeting.css',import.meta.url),'utf8');
const component=readFileSync(new URL('./WeekendGreeting.tsx',import.meta.url),'utf8');
const registry=readFileSync(new URL('./weekendArt.ts',import.meta.url),'utf8');
const rule=selector=>css.slice(css.indexOf(selector+' {')+selector.length+2,css.indexOf('}',css.indexOf(selector+' {')));
test('all 16 active originals keep their original crop, proportions and six-to-one slot',()=>{
 assert.match(rule('.alsten-weekend'),/aspect-ratio:\s*6\s*\/\s*1/);
 const entries=[...registry.matchAll(/width:\s*(\d+), height:\s*(\d+), viewBox:\s*"([^"]+)"/g)];
 assert.equal(entries.length,16);
 for(const [,width,height,viewBox] of entries){const [x,y,w,h]=viewBox.split(/\s+/).map(Number);assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=Number(width)&&y+h<=Number(height));}
 assert.ok(component.includes('preserveAspectRatio="xMidYMid meet"'));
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
