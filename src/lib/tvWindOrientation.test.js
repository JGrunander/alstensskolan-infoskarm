import { describe, expect, test } from 'bun:test';
import { TV_SCREEN_TOP_BEARING, windScreenId, visualWindDegrees } from './tvWindOrientation';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source = readFileSync(new URL('../components/WindCompass.tsx', import.meta.url), 'utf8');
const helpers = source.slice(source.indexOf('export const normalizeDegrees'), source.indexOf('/** fromDegrees'));
const js = ts.transpileModule(helpers.replaceAll('export const', 'const'), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { windToLabel, windToDegrees } = new Function(`${js};return {windToLabel,windToDegrees}`)();
describe('Physical TV orientation from the supplied v2 map', () => {
  for (const [screen, bearing, visual] of [['main',0,45],[1,290,115],[2,20,25],[3,95,310]]) {
    test(`${screen} bearing ${bearing} corrects geographic northeast`, () => {
      expect(TV_SCREEN_TOP_BEARING[screen]).toBe(bearing);
      expect(visualWindDegrees(windToDegrees(225), bearing)).toBe(visual);
      expect(windToLabel(225,5)).toBe('Blåser mot NO');
    });
  }
  test('ordinary page and explicit main are north-up', () => {
    for (const query of ['', '?tv=main', '?tv=4', '?tv=1oops']) expect(windScreenId(query)).toBe('main');
  });
  for (const id of [1,2,3]) test(`exact TV ${id} selected`, () => expect(windScreenId(`?tv=${id}`)).toBe(id));
  test('east uses Swedish Ö', () => expect(windToLabel(270,5)).toBe('Blåser mot Ö'));
  test('raw 0.4 is directional despite rounded zero', () => expect(windToLabel(225,.4)).toBe('Blåser mot NO'));
  test('exact calm has neutral text', () => expect(windToLabel(225,0)).toBe('Vindstilla'));
  test('missing direction never fabricates north', () => expect(windToLabel(null,5)).toBe('Blåser mot –'));
});