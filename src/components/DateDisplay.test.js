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

describe('Christmas week 52 artwork', () => {
  const select = (date, ready = '/week52.webp') =>
    getScheduledFlower(new Date(date), null, null, null, null, null, null, null, null, null, ready);
  test('shows artwork only during ISO week 52 in Stockholm', () => {
    expect(select('2026-12-20T23:59:59.999+01:00')).toBeNull();
    expect(select('2026-12-21T00:00:00+01:00')).toEqual({ src: '/week52.webp', alt: 'Vecka 52 – Pepparkakshjärta' });
    expect(select('2026-12-27T23:59:59.999+01:00').src).toBe('/week52.webp');
    expect(select('2026-12-28T00:00:00+01:00')).toBeNull();
  });
  test('falls back to seasonal artwork if image is not ready', () => {
    expect(select('2026-12-24T12:00:00+01:00', null)).toBeNull();
  });
});

describe('Requested New Year and winter artwork schedule', () => {
  const select = (date, week1 = '/week1.webp', week2 = '/week2.webp') =>
    getScheduledFlower(new Date(date), null, null, null, null, null, null, null, null, null, '/week52.webp', week1, week2);
  test('keeps week 52 through Sunday and switches at Stockholm midnight', () => {
    expect(select('2026-12-27T23:59:59.999+01:00').src).toBe('/week52.webp');
    expect(select('2026-12-28T00:00:00+01:00')).toEqual({ src: '/week1.webp', alt: 'Vecka 1 – Nyår' });
    expect(select('2027-01-03T23:59:59.999+01:00').src).toBe('/week1.webp');
  });
  test('switches to winter artwork on January 4 and returns to seasonal fallback January 11', () => {
    expect(select('2027-01-04T00:00:00+01:00')).toEqual({ src: '/week2.webp', alt: 'Vecka 2 – Vinterlykta' });
    expect(select('2027-01-10T23:59:59.999+01:00').src).toBe('/week2.webp');
    expect(select('2027-01-11T00:00:00+01:00')).toBeNull();
    expect(select('2028-01-04T12:00:00+01:00')).toBeNull();
  });
  test('unavailable assets fall back independently without displaying the wrong week artwork', () => {
    expect(select('2026-12-28T12:00:00+01:00', null)).toBeNull();
    expect(select('2027-01-04T12:00:00+01:00', '/week1.webp', null)).toBeNull();
  });
});
