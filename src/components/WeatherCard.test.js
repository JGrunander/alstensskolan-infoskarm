import { describe, expect, test } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./WeatherCard.tsx', import.meta.url), 'utf8');
const part = source.slice(source.indexOf('const MIXED ='), source.indexOf('type Extras'))
  + source.slice(source.indexOf('export const yrSymbolToWmo'), source.indexOf('const fetchFromOpenMeteo'));
const js = ts.transpileModule(part.replaceAll('export const', 'const').replace(/^export type .*$/gm, ''), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone } =
  new Function(`${js}; return {getWeatherIconName, getNowcast, windDirectionLabel, yrSymbolToWmo, smhiToWmo, feelsLikeChipTone};`)();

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
