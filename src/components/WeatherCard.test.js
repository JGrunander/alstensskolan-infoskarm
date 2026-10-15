import { describe, expect, test } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./WeatherCard.tsx', import.meta.url), 'utf8');
const part = source.slice(source.indexOf('const MIXED ='), source.indexOf('type Extras'))
  + source.slice(source.indexOf('export const yrSymbolToWmo'), source.indexOf('const fetchFromOpenMeteo'));
const js = ts.transpileModule(part.replaceAll('export const', 'const').replace(/^export type .*$/gm, ''), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone, getSunState, windChillFeelsLike } =
  new Function(`${js}; return {getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone, getSunState, windChillFeelsLike};`)();

describe('36 weather icons', () => {
  test('every mapped icon file exists', () => {
    const codes = [0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99,1001,1002,1003,-1];
    for (const c of codes) for (const n of [false, true]) {
      expect(existsSync(new URL(`../../public/weather-icons/v36/${getWeatherIconName(c, n)}.svg`, import.meta.url))).toBe(true);
    }
  });
  test('clear nights show the moon, sleet shows the mixed icon', () => {
    expect(getWeatherIconName(0, true)).toBe('06_klart_natt');
    expect(getWeatherIconName(0, false)).toBe('01_soligt');
    expect(getWeatherIconName(yrSymbolToWmo('sleet'), false)).toBe('28_snoblandat_regn');
  expect(getWeatherIconName(smhiToWmo(26), false)).toBe('23_snofall');
  });
});

describe('Feels-like chip color', () => {
  test('colder than the temperature is blue, warmer is warm, equal is neutral', () => {
    expect(feelsLikeChipTone(5, 8)).toBe('colder');
    expect(feelsLikeChipTone(8, 5)).toBe('warmer');
    expect(feelsLikeChipTone(8, 8)).toBe('same');
  });
});

describe('Feels-like differs from the temperature when it is windy', () => {
  // Bug this locks in: with the old cap at 10 °C, an 11 °C day showed "Känns som 11°" — identical to the temperature.
  test('11°C with 5 m/s wind feels like 9°, not 11°', () => {
    expect(windChillFeelsLike(11, 5)).toBe(9);
    expect(windChillFeelsLike(11, 5)).toBeLessThan(11);
  });
  test('10°C with wind still uses the wind chill formula', () => {
    expect(windChillFeelsLike(10, 5)).toBe(8);
  });
  test('no wind gives the temperature itself', () => {
    expect(windChillFeelsLike(11, 0)).toBe(11);
    expect(windChillFeelsLike(8, 0)).toBe(8);
  });
  test('warm days above 15°C keep the plain temperature', () => {
    expect(windChillFeelsLike(20, 5)).toBe(20);
  });
});

describe('Precipitation next hour', () => {
  test('rain starting, stopping and dry', () => {
    expect(getNowcast([0, 0, 0.4, 0.5], [0,0,0,0], false).text).toBe('Regn börjar om ca 30 min');
    expect(getNowcast([0.5, 0.3, 0, 0], [0,0,0,0], false).text).toBe('Regn slutar om ca 30 min');
    expect(getNowcast([0, 0.2, 0.2, 0], [0, 0.1, 0, 0], false).text).toBe('Snö börjar om ca 15 min');
    expect(getNowcast([0, 0, 0, 0], [0,0,0,0], false).text).toBe('Uppehåll');
  });
  test('never says "Ingen nederbörd"', () => {
    expect(getNowcast([], [], false).text).not.toContain('Ingen nederbörd');
  });
  test('wind direction in Swedish', () => {
    expect(windDirectionLabel(225)).toBe('SV');
    expect(windDirectionLabel(90)).toBe('O');
    expect(windDirectionLabel(359)).toBe('N');
  });
});

describe('sun state in Europe/Stockholm', () => {
  const daily = {
    time: ['2026-10-14', '2026-10-15', '2026-10-16'],
    sunrise: ['2026-10-14T07:25', '2026-10-15T07:27', '2026-10-16T07:29'],
    sunset: ['2026-10-14T17:44', '2026-10-15T17:41', '2026-10-16T17:39'],
  };
  const at = (iso) => getSunState(daily, Date.parse(iso)); // CEST = UTC+2
  test('03:00 is night, next is sunrise today with up arrow', () => {
    expect(at('2026-10-14T01:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:25' });
  });
  test('08:00 is day, next is sunset today', () => {
    expect(at('2026-10-14T06:00:00Z')).toEqual({ isNight: false, next: 'sunset', time: '17:44' });
  });
  test('18:30 is night, next is sunrise tomorrow', () => {
    expect(at('2026-10-14T16:30:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('23:59 is night, next is sunrise tomorrow', () => {
    expect(at('2026-10-14T21:59:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('00:00 after midnight matches the new day row', () => {
    expect(at('2026-10-14T22:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: '07:27' });
  });
  test('exactly sunrise is day, exactly sunset is night', () => {
    expect(at('2026-10-14T05:25:00Z').isNight).toBe(false);
    expect(at('2026-10-14T15:44:00Z').isNight).toBe(true);
  });
  test('winter time (UTC+1) uses Stockholm wall clock', () => {
    const w = { time: ['2026-12-01'], sunrise: ['2026-12-01T08:24'], sunset: ['2026-12-01T14:55'] };
    expect(getSunState(w, Date.parse('2026-12-01T07:30:00Z')).next).toBe('sunset');
    expect(getSunState(w, Date.parse('2026-12-01T07:20:00Z')).next).toBe('sunrise');
  });
  test('missing data gives null, missing tomorrow gives no time claim', () => {
    expect(getSunState(daily, Date.parse('2026-10-20T10:00:00Z'))).toBe(null);
    expect(at('2026-10-16T17:00:00Z')).toEqual({ isNight: true, next: 'sunrise', time: null });
  });
});

describe('Smallest text in the weather card', () => {
  const tiers = [...source.matchAll(/text-\[([0-9.]+)em\]/g)].map((m) => parseFloat(m[1]));
  test('the tile titles are 15 % larger than the previous 1.185em smallest tier', () => {
    const titleTier = parseFloat(source.match(/text-\[([0-9.]+)em\][^\n]*text-balance/)[1]);
    expect(titleTier).toBe(1.363);
    expect(titleTier / 1.185).toBeCloseTo(1.15, 2);
  });
  test('the smallest text left in the card is the 1.35em nowcast line', () => {
    expect(Math.min(...tiers)).toBe(1.35);
  });
  test('the feels-like chips and wind direction are 15 % larger than the old 1.2em', () => {
    const chips = tiers.filter((t) => t === 1.38);
    expect(chips.length).toBe(2);
    for (const t of chips) expect(t / 1.2).toBeCloseTo(1.15, 2);
  });
  test('no other text tier changed', () => {
    expect(tiers.filter((t) => t !== 1.363 && t !== 1.38).sort((a, b) => a - b))
      .toEqual([1.35, 1.45, 1.68, 2.15, 2.15, 2.15, 3.9]);
  });
});
