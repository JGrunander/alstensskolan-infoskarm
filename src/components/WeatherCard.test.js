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
const { getWeatherFx, yrSymbolToWmo, smhiToWmo, measureWeatherIcon } = new Function(`${js}; return {getWeatherFx, yrSymbolToWmo, smhiToWmo, measureWeatherIcon};`)();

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

describe('Stationary weather icon safety', () => {
  const bounds = { left: 0, right: 400, top: 0, bottom: 300 };
  test('requested compact, normal and large caps use all available space', () => {
    for (const cap of [90, 110, 125]) {
      expect(measureWeatherIcon(bounds, 200, 100, [], cap)).toEqual({ width: cap, height: cap });
    }
  });
  test('separate offset text fragments do not create a false central obstacle', () => {
    const text = [
      { left: 20, right: 140, top: 80, bottom: 110 },
      { left: 260, right: 380, top: 105, bottom: 130 },
    ];
    expect(measureWeatherIcon(bounds, 200, 100, text, 90)).toEqual({ width: 90, height: 90 });
  });
  test('narrow gaps use a fuller rectangle with at least 5px text clearance', () => {
    const text = [{ left: 0, right: 175, top: 20, bottom: 160 }];
    expect(measureWeatherIcon(bounds, 200, 100, text, 90)).toEqual({ width: 40, height: 80 });
  });
  test('an occupied anchor is never painted over text', () => {
    expect(measureWeatherIcon(bounds, 200, 100, [{ left: 190, right: 220, top: 90, bottom: 110 }], 90)).toEqual({ width: 0, height: 0 });
  });
  test('partly cloudy has its own sun/cloud symbol, clear nights show the moon', () => {
    expect(getWeatherFx(2, false)).toBe('partly-cloudy');
    expect(getWeatherFx(2, true)).toBe('night-cloudy');
    expect(getWeatherFx(0, true)).toBe('moon');
    expect(getWeatherFx(1, true)).toBe('moon');
    expect(getWeatherFx(0, false)).toBe('sun');
  });
});
