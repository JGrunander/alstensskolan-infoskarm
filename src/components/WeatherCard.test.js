import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Exercise the production mapping functions without mounting React or fetching APIs.
const source = readFileSync(new URL('./WeatherCard.tsx', import.meta.url), 'utf8');
const sections = [
  source.slice(source.indexOf('const MIXED ='), source.indexOf('// Returns glow effect')),
  source.slice(source.indexOf('const isClearWeather'), source.indexOf('// One stationary')),
  source.slice(source.indexOf('export const yrSymbolToWmo'), source.indexOf('const fetchFromOpenMeteo')),
];
const js = ts.transpileModule(sections.join('\n').replaceAll('export const', 'const'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const { getWeatherFx, yrSymbolToWmo, smhiToWmo } = new Function(`${js}; return {getWeatherFx, yrSymbolToWmo, smhiToWmo};`)();

describe('Provider precipitation semantics', () => {
  test('snow codes remain snow, freezing rain remains rain', () => {
    for (const code of [71, 73, 75, 77, 85, 86]) expect(getWeatherFx(code, false)).toBe('snow');
    for (const code of [56, 57, 61, 63, 65, 66, 67, 80, 81, 82]) expect(getWeatherFx(code, false)).toBe('rain');
  });
  test('YR sleet, including thunderstorms, is mixed precipitation', () => {
    for (const symbol of ['lightsleet_day', 'sleet_night', 'heavysleet', 'sleetshowers_day', 'lightsleetshowersandthunder', 'heavysleetandthunder']) {
      expect(getWeatherFx(yrSymbolToWmo(symbol), false)).toBe('mixed');
    }
    expect(getWeatherFx(yrSymbolToWmo('snowandthunder'), false)).toBe('snow');
  });
  test('SMHI fog, showers, rain, sleet and snow retain their meaning', () => {
    expect(smhiToWmo(7)).toBe(45);
    expect([8, 9, 10].map(smhiToWmo)).toEqual([80, 81, 82]);
    expect([18, 19, 20].map(smhiToWmo)).toEqual([61, 63, 65]);
    for (const code of [12, 13, 14, 22, 23, 24]) expect(getWeatherFx(smhiToWmo(code), false)).toBe('mixed');
    for (const code of [15, 16, 17, 25, 26, 27]) expect(getWeatherFx(smhiToWmo(code), false)).toBe('snow');
    expect(smhiToWmo(11)).toBe(95);
    expect(smhiToWmo(21)).toBe(95);
  });
  test('WMO hail is distinct and unknown codes safely fall back to clouds', () => {
    for (const code of [96, 99]) expect(getWeatherFx(code, false)).toBe('hail');
    for (const code of [-1, 98, 9999]) expect(getWeatherFx(code, false)).toBe('clouds');
    expect(yrSymbolToWmo('unknown')).toBe(3);
    expect(smhiToWmo(999)).toBe(3);
  });
});
