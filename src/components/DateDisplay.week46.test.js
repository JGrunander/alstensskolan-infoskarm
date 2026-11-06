import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./DateDisplay.tsx', import.meta.url), 'utf8');
const constants = source.slice(source.indexOf('export const RODKLOVER_START'), source.indexOf('// Optional pointer'));
const selection = source.slice(source.indexOf('export const getScheduledFlower'), source.indexOf('// Blåklocka'));
const js = ts.transpileModule((constants + selection).replaceAll('export const', 'const'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const ljungAsset = JSON.parse(readFileSync(new URL('../assets/vecka41-ljung.png.asset.json', import.meta.url), 'utf8'));
const rodkloverConfig = JSON.parse(readFileSync(new URL('../assets/vecka42-rodklover.config.json', import.meta.url), 'utf8'));
const { getScheduledFlower } = new Function('ljungAsset', 'rodkloverConfig', `${js}; return {getScheduledFlower};`)(ljungAsset, rodkloverConfig);
const K = '/krys.webp', B = '/blaklint.png';
const at = (iso, b = B) => getScheduledFlower(new Date(iso), 'r', 'p', 'w', K, b);

describe('Vecka 46 – Blåklint', () => {
  test('krysantemum till 8 nov 23:59:59.999', () => expect(at('2026-11-08T23:59:59.999+01:00').src).toBe(K));
  test('blåklint från 9 nov 00:00', () => expect(at('2026-11-09T00:00:00+01:00')).toEqual({ src: B, alt: 'Vecka 46 – Blåklint' }));
  test('blåklint till 15 nov 23:59:59.999', () => expect(at('2026-11-15T23:59:59.999+01:00').src).toBe(B));
  test('ingen blomma från 16 nov 00:00', () => expect(at('2026-11-16T00:00:00+01:00')).toBeNull());
  test('ej år 2027', () => expect(at('2027-11-10T12:00:00+01:00')).toBeNull());
  test('vecka 45 opåverkad', () => expect(at('2026-11-04T12:00:00+01:00').src).toBe(K));
});
