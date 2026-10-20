import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./WindCompass.tsx', import.meta.url), 'utf8');
const helpers = source.slice(source.indexOf('export const normalizeDegrees'), source.indexOf('/** fromDegrees'));
const js = ts.transpileModule(helpers.replaceAll('export const', 'const'), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { windToDegrees, nearestRotation, windArrowVisible } = new Function(`${js}; return {windToDegrees, nearestRotation, windArrowVisible}`)();

describe('Wind compass direction and calm', () => {
  for (const [from, to] of [[0,180],[90,270],[180,0],[270,90],[315,135],[360,180]]) {
    test(`wind from ${from} blows toward ${to}`, () => expect(windToDegrees(from)).toBe(to));
  }
  for (const value of [null, undefined, NaN, Infinity]) {
    test(`invalid direction ${value} is not north`, () => {
      expect(windToDegrees(value)).toBeNull();
      expect(windArrowVisible(value, 3)).toBe(false);
    });
  }
  test('exact zero hides arrow', () => expect(windArrowVisible(90, 0)).toBe(false));
  test('0.4 m/s is not calm despite rounded display zero', () => expect(windArrowVisible(90, 0.4)).toBe(true));
  test('old cache without raw speed still shows known direction', () => expect(windArrowVisible(90, undefined)).toBe(true));
  test('invalid raw speed hides arrow', () => {
    for (const speed of [NaN, Infinity, -1]) expect(windArrowVisible(90, speed)).toBe(false);
  });
  test('shortest rotation across north, including fast successive updates', () => {
    expect(nearestRotation(359, 1)).toBe(361);
    expect(nearestRotation(361, 359)).toBe(359);
    expect(nearestRotation(1, 359)).toBe(-1);
  });
});

const weather = readFileSync(new URL('./WeatherCard.tsx', import.meta.url), 'utf8');
const fetchCode = weather.slice(weather.indexOf('const fetchExtras ='), weather.indexOf('const WEATHER_CACHE_KEY'));
const fetchJs = ts.transpileModule(fetchCode, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const createFetchers = (payload) => new Function('fetch', `const LAT=59.3293, LON=17.9504; const getNowcast=()=>({text:'Uppehåll',kind:'none'}); ${fetchJs}; return {fetchExtras,fetchExtrasYr}`)(async () => ({ ok: true, json: async () => payload }));
test('Open-Meteo retains unrounded 0.4 and original FROM 90', async () => {
  const ex = await createFetchers({current:{wind_speed_10m:0.4,wind_direction_10m:90,relative_humidity_2m:70}}).fetchExtras(false);
  expect(ex.wind).toBe(0); expect(ex.windRaw).toBe(0.4); expect(ex.windDir).toBe(90);
});
test('YR retains unrounded 0.4 and original FROM 315', async () => {
  const ex = await createFetchers({properties:{timeseries:[{data:{instant:{details:{wind_speed:0.4,wind_from_direction:315,relative_humidity:70}}}}]}}).fetchExtrasYr(false);
  expect(ex.wind).toBe(0); expect(ex.windRaw).toBe(0.4); expect(ex.windDir).toBe(315);
});
test('missing speed never becomes fabricated zero in either source', async () => {
  const meteo = await createFetchers({current:{wind_speed_10m:null,wind_direction_10m:90,relative_humidity_2m:70}}).fetchExtras(false);
  const yr = await createFetchers({properties:{timeseries:[{data:{instant:{details:{wind_from_direction:90,relative_humidity:70}}}}]}}).fetchExtrasYr(false);
  for (const ex of [meteo, yr]) { expect(ex.wind).toBeNull(); expect(ex.windRaw).toBeUndefined(); }
});
test("negative wind speed is not retained from either source", async () => {
  const meteo = await createFetchers({current:{wind_speed_10m:-1,wind_direction_10m:90}}).fetchExtras(false);
  const yr = await createFetchers({properties:{timeseries:[{data:{instant:{details:{wind_speed:-1,wind_from_direction:90}}}}]}}).fetchExtrasYr(false);
  for (const ex of [meteo, yr]) { expect(ex.wind).toBeNull(); expect(ex.windRaw).toBeUndefined(); }
});
