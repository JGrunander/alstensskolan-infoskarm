import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./MealSchedule.tsx', import.meta.url), 'utf8');
const predicate = source.slice(source.indexOf('export const isFridayCompactMeals'), source.indexOf('const MealSchedule ='));
const js = ts.transpileModule(predicate.replace('export const', 'const'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
}).outputText;
const isFridayCompactMeals = new Function(`${js}; return isFridayCompactMeals;`)();

test('enlargement is active only on Friday with all five meals and no upcoming meals', () => {
  expect(isFridayCompactMeals(5, true, 4, false)).toBe(true);
  for (const weekday of [0, 1, 2, 3, 4, 6]) {
    expect(isFridayCompactMeals(weekday, true, 4, false)).toBe(false);
  }
  expect(isFridayCompactMeals(5, false, 4, false)).toBe(false);
  expect(isFridayCompactMeals(5, true, 3, false)).toBe(false);
  expect(isFridayCompactMeals(5, true, 5, false)).toBe(false);
  expect(isFridayCompactMeals(5, true, 4, true)).toBe(false);
});