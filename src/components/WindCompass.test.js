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

import {parseWeatherResponse} from './weatherQuality.mjs';
const now=Date.parse('2026-10-23T07:00:00Z');
const weather=(speed,direction)=>({current:{time:now/1000,temperature_2m:10,apparent_temperature:8,weather_code:3,wind_speed_10m:speed,wind_direction_10m:direction,relative_humidity_2m:70},hourly:{time:[Date.parse('2026-10-24T10:00:00Z')/1000],temperature_2m:[11],apparent_temperature:[9],weather_code:[3]}});
test('coordinated Open-Meteo retains unrounded 0.4 and original FROM 90',()=>{
 const ex=parseWeatherResponse(weather(.4,90),now).extras;
 expect(ex.wind).toBe(0);expect(ex.windRaw).toBe(.4);expect(ex.windDir).toBe(90);
});
test('missing and negative speed never become fabricated zero',()=>{
 for(const speed of [null,undefined,-1,NaN]){
  const ex=parseWeatherResponse(weather(speed,315),now).extras;
  expect(ex.wind).toBeNull();expect(ex.windRaw).toBeUndefined();expect(ex.windDir).toBe(315);
 }
});
