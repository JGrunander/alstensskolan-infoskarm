import { describe, expect, test } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./VissteDuCard.tsx', import.meta.url), 'utf8');
const events = JSON.parse(readFileSync(new URL('./visste-du-events.json', import.meta.url), 'utf8'));

const start = source.indexOf('function swedishLocalDateKey');
const end = source.indexOf('function Lightbulb');
const part = source.slice(start, end)
  .replace(/^import .*$/gm, '')
  .replace(/export function getVissteDuEvent/, 'function getVissteDuEvent');
const js = ts.transpileModule(`${part.replace('const scores', 'const scores')}; const events = ${JSON.stringify(events)};`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getVissteDuEvent, swedishLocalDateKey } = new Function(`${js}; return { getVissteDuEvent, swedishLocalDateKey };`)();

// Place the events declaration before use: rebuild in correct order.
const ordered = ts.transpileModule(
  `const events = ${JSON.stringify(events)};\n` + source.slice(start, end).replace('export function getVissteDuEvent', 'function getVissteDuEvent'),
  { compilerOptions: { target: ts.ScriptTarget.ES2020 } }
).outputText;
const fns = new Function(`${ordered}; return { getVissteDuEvent, swedishLocalDateKey };`)();

const d = (iso) => new Date(`${iso}T12:00:00+02:00`);

describe('visste-du events list', () => {
  test('only weekday displayDates, observedDate never before displayDate', () => {
    for (const e of events) {
      const disp = new Date(`${e.displayDate}T12:00:00Z`).getUTCDay();
      expect(disp === 0 || disp === 6).toBe(false);
      expect(e.observedDate >= e.displayDate).toBe(true);
    }
  });
});

describe('getVissteDuEvent', () => {
  test('Rocka sockorna shows Friday 2027-03-19 with observed Sunday 21 March', () => {
    const ev = fns.getVissteDuEvent(d('2027-03-19'));
    expect(ev).not.toBeNull();
    expect(ev.title).toContain('Rocka sockorna');
    expect(ev.observedDate).toBe('2027-03-21');
  });
  test('Saturday 2027-03-20 shows nothing', () => {
    expect(fns.getVissteDuEvent(d('2027-03-20'))).toBeNull();
  });
  test('Sunday shows nothing even if an event existed nearby', () => {
    expect(fns.getVissteDuEvent(d('2027-03-21'))).toBeNull();
  });
  test('early closing always wins', () => {
    expect(fns.getVissteDuEvent(d('2027-03-19'), true)).toBeNull();
  });
  test('Världslivsmedelsdagen on 2026-10-16', () => {
    expect(fns.getVissteDuEvent(d('2026-10-16'))?.title).toBe('Världslivsmedelsdagen');
  });
  test('highest priority wins when events share a displayDate', () => {
    const counts = {};
    for (const e of events) counts[e.displayDate] = (counts[e.displayDate] || 0) + 1;
    const shared = Object.keys(counts).find((k) => counts[k] > 1);
    if (!shared) return; // no shared dates in the current list
    const ev = fns.getVissteDuEvent(d(shared));
    const scores = { 'Mycket hög': 3, 'Hög': 2, 'Medel': 1, 'Valfri': 0 };
    for (const e of events.filter((x) => x.displayDate === shared)) {
      expect(scores[ev.priority] >= scores[e.priority]).toBe(true);
    }
  });
});
