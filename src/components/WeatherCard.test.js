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
const { getWeatherFx, yrSymbolToWmo, smhiToWmo, measureWeatherIcon, getWeatherAlphaBounds, getWeatherPngPath, WEATHER_PNG_SCALE, WEATHER_ICON_GROW } = new Function(`${js}; return {getWeatherFx, yrSymbolToWmo, smhiToWmo, measureWeatherIcon, getWeatherAlphaBounds, getWeatherPngPath, WEATHER_PNG_SCALE, WEATHER_ICON_GROW};`)();

describe('Optional uploaded PNG weather icons', () => {
  test('today codes select the eight exact public paths', () => {
    const groups = [
      ['01-sol', [0, 1]], ['02-delvis-molnigt', [2]], ['03-mulet', [3, 45, 48]],
      ['04-regn', [51, 53, 55, 56, 57, 61, 63, 66, 80, 81]],
      ['05-sno', [71, 73, 75, 77, 85, 86]],
      ['06-snoblandat-regn', [yrSymbolToWmo('sleet_day'), smhiToWmo(22)]],
      ['07-kraftigt-regn', [65, 67, 82]],
      ['08-aska', [95, 96, 99, yrSymbolToWmo('sleetandthunder'), yrSymbolToWmo('snowandthunder')]],
    ];
    for (const [name, codes] of groups) {
      for (const code of codes) expect(getWeatherPngPath(code, false)).toBe(`/weather-icons/${name}.png`);
    }
  });
  test('night skies and unknown codes retain SVG fallback', () => {
    for (const code of [0, 1, 2, -1, 9999]) expect(getWeatherPngPath(code, true)).toBeNull();
    expect(getWeatherPngPath(63, true)).toBe('/weather-icons/04-regn.png');
  });
  test('visible PNG dimensions are not reduced a second time', () => {
    expect(WEATHER_PNG_SCALE).toBe(1);
    expect(100 * WEATHER_PNG_SCALE).toBe(100);
  });
});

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
      expect(measureWeatherIcon(bounds, 200, 100, [], cap).width).toBeCloseTo(cap, 1);
    }
  });
  test('separate offset text fragments do not create a false central obstacle', () => {
    const text = [
      { left: 20, right: 140, top: 80, bottom: 110 },
      { left: 260, right: 380, top: 105, bottom: 130 },
    ];
    expect(measureWeatherIcon(bounds, 200, 100, text, 90).width).toBeCloseTo(90, 1);
  });
  test('the second increase is another 15% of the previously requested size', () => {
    expect(WEATHER_ICON_GROW / 1.15).toBeCloseTo(1.15, 10);
  });
  test('narrow gaps limit successive increases to retain 2px glyph clearance', () => {
    const text = [{ left: 0, right: 175, top: 20, bottom: 160 }];
    expect(measureWeatherIcon(bounds, 200, 100, text, 90).width).toBeCloseTo(46, 1);
  });
  test('an occupied anchor is never painted over text', () => {
    expect(measureWeatherIcon(bounds, 200, 100, [{ left: 190, right: 220, top: 90, bottom: 110 }], 90)).toEqual({ width: 0, height: 0 });
  });
  test('cloud fills its safe horizontal gap without square PNG letterboxing', () => {
    const text = [{ left: 0, right: 130, top: 0, bottom: 70 }, { left: 220, right: 400, top: 0, bottom: 70 }];
    const size = measureWeatherIcon(bounds, 200, 100, text, 400, 1.6);
    expect(size.width).toBeCloseTo(89.6, 1);
    expect(size.height).toBeCloseTo(56, 1);
  });
  test('long text outside the motif height band does not shrink the horizontal gap', () => {
    const size = measureWeatherIcon(bounds, 200, 100, [{ left: 0, right: 400, top: 160, bottom: 190 }], 105, 1.6);
    expect(size.width).toBeCloseTo(105, 1);
  });
  test('alpha crop keeps detached precipitation and removes transparent padding', () => {
    const pixels = new Uint8ClampedArray(100 * 100 * 4);
    pixels[(20 * 100 + 20) * 4 + 3] = 255;
    pixels[(80 * 100 + 70) * 4 + 3] = 255;
    expect(getWeatherAlphaBounds(pixels, 100, 100)).toEqual({ left: 18, top: 18, right: 73, bottom: 83 });
    expect(getWeatherAlphaBounds(new Uint8ClampedArray(400), 10, 10)).toBeNull();
  });
  test('partly cloudy has its own sun/cloud symbol, clear nights show the moon', () => {
    expect(getWeatherFx(2, false)).toBe('partly-cloudy');
    expect(getWeatherFx(2, true)).toBe('night-cloudy');
    expect(getWeatherFx(0, true)).toBe('moon');
    expect(getWeatherFx(1, true)).toBe('moon');
    expect(getWeatherFx(0, false)).toBe('sun');
  });
});
