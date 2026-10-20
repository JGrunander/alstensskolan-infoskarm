import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Matchar befintlig testmetod för veckorna 42–43. Ingen nätuppkoppling behövs.
const source = readFileSync(new URL('./DateDisplay.tsx', import.meta.url), 'utf8');
const constants = source.slice(source.indexOf('export const RODKLOVER_START'), source.indexOf('// Optional pointer'));
const selection = source.slice(source.indexOf('export const getScheduledFlower'), source.indexOf('// Blåklocka'));
const js = ts.transpileModule((constants + selection).replaceAll('export const', 'const'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const ljungAsset = JSON.parse(readFileSync(new URL('../assets/vecka41-ljung.png.asset.json', import.meta.url), 'utf8'));
const rodkloverConfig = JSON.parse(readFileSync(new URL('../assets/vecka42-rodklover.config.json', import.meta.url), 'utf8'));
const {getScheduledFlower, ROLLEKA_START, KARLEKSORT_START} = new Function(
  'ljungAsset','rodkloverConfig', `${js}; return {getScheduledFlower, ROLLEKA_START, KARLEKSORT_START};`
)(ljungAsset,rodkloverConfig);
const RED = '/rod-klover.png', PINK='/karleksort.png', WHITE='/vecka44-rolleka.png';
describe('Vecka 44 – Rölleka', () => {
  test('byter söndag 25 oktober 2026 kl 23:59 svensk VINTERTID (UTC+01)', () => {
    expect(ROLLEKA_START).toBe(Date.UTC(2026,9,25,22,59,0));
  });
  test('Kärleksört visas precis innan bryttid', () => {
    expect(getScheduledFlower(new Date(ROLLEKA_START-1),RED,PINK,WHITE).src).toBe(PINK);
  });
  test('Rölleka visas från och med bryttid om bild har laddats', () => {
    expect(getScheduledFlower(new Date(ROLLEKA_START),RED,PINK,WHITE)).toEqual({src: WHITE,alt:'Vecka 44 – Rölleka'});
    expect(getScheduledFlower(new Date('2026-10-26T08:00:00+01:00'),RED,PINK,WHITE).src).toBe(WHITE);
  });
  test('trasig eller otillgänglig röllekabild: visa vecka 43', () => {
    expect(getScheduledFlower(new Date(ROLLEKA_START),RED,PINK,null).src).toBe(PINK);
  });
  test('fungerar med två alternativa reservnivåer', () => {
    expect(getScheduledFlower(new Date(ROLLEKA_START),RED,null,null).src).toBe(RED);
    expect(getScheduledFlower(new Date(ROLLEKA_START),null,null,null).src).toBe(ljungAsset.url);
  });
  test('äldre veckors schema är oförändrat', () => {
    expect(KARLEKSORT_START).toBe(Date.UTC(2026,9,18,21,59,0));
    expect(getScheduledFlower(new Date('2026-10-08T12:00:00+02:00'),RED,PINK,WHITE).src).toBe(ljungAsset.url);
    expect(getScheduledFlower(new Date('2026-10-15T12:00:00+02:00'),RED,PINK,WHITE).src).toBe(RED);
    expect(getScheduledFlower(new Date('2026-10-20T12:00:00+02:00'),RED,PINK,WHITE).src).toBe(PINK);
  });
});
