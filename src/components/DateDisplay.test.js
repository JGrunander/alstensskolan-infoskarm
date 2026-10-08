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
const { getScheduledFlower, RODKLOVER_START } = new Function('ljungAsset', 'rodkloverConfig', `${js}; return { getScheduledFlower, RODKLOVER_START };`)(ljungAsset, rodkloverConfig);

describe('Stockholm weekly image cutoff', () => {
  test('cutoff is Sunday 11 October 2026 23:59:00 UTC+02', () => {
    expect(RODKLOVER_START).toBe(Date.UTC(2026, 9, 11, 21, 59, 0));
  });
  test('Ljung remains until the exact cutoff even when the new asset is ready', () => {
    expect(getScheduledFlower(new Date('2026-10-08T11:05:00+02:00'), '/uploaded-red-clover.png').src).toBe(ljungAsset.url);
    expect(getScheduledFlower(new Date(RODKLOVER_START - 1), '/uploaded-red-clover.png').src).toBe(ljungAsset.url);
  });
  test('ready asset takes over at the cutoff and on later reloads', () => {
    expect(getScheduledFlower(new Date(RODKLOVER_START), '/uploaded-red-clover.png').src).toBe('/uploaded-red-clover.png');
    expect(getScheduledFlower(new Date('2026-10-12T08:00:00+02:00'), '/uploaded-red-clover.png').src).toBe('/uploaded-red-clover.png');
  });
  test('missing or failed asset continues to use the archived Ljung image', () => {
    expect(getScheduledFlower(new Date(RODKLOVER_START)).src).toBe(ljungAsset.url);
    expect(getScheduledFlower(new Date(RODKLOVER_START + 60_000), null).src).toBe(ljungAsset.url);
  });
});