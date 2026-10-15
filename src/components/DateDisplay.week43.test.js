import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Testar samma väljfunktion som skolans befintliga vecka-42-tester.
const source = readFileSync(new URL('./DateDisplay.tsx', import.meta.url), 'utf8');
const constants = source.slice(source.indexOf('export const RODKLOVER_START'), source.indexOf('// Optional pointer'));
const selection = source.slice(source.indexOf('export const getScheduledFlower'), source.indexOf('// Blåklocka'));
const js = ts.transpileModule((constants + selection).replaceAll('export const', 'const'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const ljungAsset = JSON.parse(readFileSync(new URL('../assets/vecka41-ljung.png.asset.json', import.meta.url), 'utf8'));
const rodkloverConfig = JSON.parse(readFileSync(new URL('../assets/vecka42-rodklover.config.json', import.meta.url), 'utf8'));
const { getScheduledFlower, KARLEKSORT_START } = new Function('ljungAsset', 'rodkloverConfig', `${js}; return { getScheduledFlower, KARLEKSORT_START };`)(ljungAsset, rodkloverConfig);

const RED = '/rod-klover.png';
const PINK = '/karleksort.png';
describe('Vecka 43 – Kärleksört', () => {
  test('byter söndag 18 oktober 2026 kl 23:59 svensk sommartid', () => {
    expect(KARLEKSORT_START).toBe(Date.UTC(2026, 9, 18, 21, 59));
  });
  test('veckans Rödklöver behålls fram till bytet', () => {
    expect(getScheduledFlower(new Date(KARLEKSORT_START - 1), RED, PINK).src).toBe(RED);
  });
  test('Kärleksört visas från bytet när PNG finns', () => {
    const flower = getScheduledFlower(new Date(KARLEKSORT_START), RED, PINK);
    expect(flower.src).toBe(PINK);
    expect(flower.alt).toBe('Vecka 43 – Kärleksört');
    expect(getScheduledFlower(new Date('2026-10-19T09:00:00+02:00'), RED, PINK).src).toBe(PINK);
  });
  test('Rödklöver är reservbild om Kärleksört saknas', () => {
    expect(getScheduledFlower(new Date(KARLEKSORT_START), RED, null).src).toBe(RED);
  });
  test('vecka 41 och 42 ändras inte', () => {
    expect(getScheduledFlower(new Date('2026-10-08T11:00:00+02:00'), RED, PINK).src).toBe(ljungAsset.url);
    expect(getScheduledFlower(new Date('2026-10-15T11:00:00+02:00'), RED, PINK).src).toBe(RED);
  });
});
