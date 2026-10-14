import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./VeckansDjurOverlay.tsx', import.meta.url), 'utf8');
const selection = source.slice(source.indexOf('const isVeckansDjurActive'), source.indexOf('// Visas ENDAST'));
const js = ts.transpileModule(selection, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const ren = JSON.parse(readFileSync(new URL('../assets/veckans-djur-insekt/veckans-djur-ren.png.asset.json', import.meta.url), 'utf8'));
const days = { 1: { image: 'monday' }, 5: { image: 'friday' } };
const { getDayImage } = new Function('ren', 'DAY_IMAGES', `${js}; return { getDayImage };`)(ren, days);

describe('TV3 weekly animal selection', () => {
  test('Friday 16 October switches from the schedule to the reindeer at 13:00', () => {
    expect(getDayImage(new Date(2026, 9, 16, 12, 59, 59)).image).toBe('friday');
    expect(getDayImage(new Date(2026, 9, 16, 13, 0, 0)).image).toBe(ren);
  });
  test('reindeer remains during Saturday and Sunday until 23:59', () => {
    expect(getDayImage(new Date(2026, 9, 17, 12)).image).toBe(ren);
    expect(getDayImage(new Date(2026, 9, 18, 23, 58, 59)).image).toBe(ren);
    expect(getDayImage(new Date(2026, 9, 18, 23, 59, 0)).image).toBe('monday');
  });
});