import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./VissteDuCard.tsx', import.meta.url), 'utf8');
const events = JSON.parse(readFileSync(new URL('./visste-du-events.json', import.meta.url), 'utf8'));

// Extract only the pure date/priority logic (stockholmDateKey + getVissteDuEvent).
const part = source
  .slice(source.indexOf('export function stockholmDateKey'), source.indexOf('function Lightbulb'))
  .replaceAll('export function', 'function');
const js = ts.transpileModule(`const timeZone = "Europe/Stockholm";\nconst events = ${JSON.stringify(events)};\n${part}`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getVissteDuEvent } = new Function(`${js}; return { getVissteDuEvent };`)();

const d = (iso) => new Date(`${iso}T12:00:00+02:00`);

describe('visste-du events list', () => {
  test('every event has both display days, an icon, a theme and a rank', () => {
    for (const e of events) {
      expect(typeof e.previousSchoolDate).toBe('string');
      expect(e.previousSchoolDate <= e.displayDate).toBe(true);
      expect(typeof e.icon).toBe('string');
      expect(e.icon.length).toBeGreaterThan(0);
      expect(typeof e.theme).toBe('string');
      expect(e.theme.length).toBeGreaterThan(0);
      expect(typeof e.rank).toBe('number');
    }
  });
  test('display days are never weekends', () => {
    for (const e of events) {
      for (const key of [e.previousSchoolDate, e.displayDate]) {
        const day = new Date(`${key}T12:00:00Z`).getUTCDay();
        expect(day === 0 || day === 6).toBe(false);
      }
    }
  });
});

describe('getVissteDuEvent – two school days per theme', () => {
  // Cases from the package's TESTFALL.json
  test('2026-10-16 shows nothing (no generic food text)', () => {
    expect(getVissteDuEvent(d('2026-10-16'))).toBeNull();
  });
  test('2026-10-21 shows nothing (FN-dagen not yet)', () => {
    expect(getVissteDuEvent(d('2026-10-21'))).toBeNull();
  });
  test('FN-dagen shows Thursday 2026-10-22 and Friday 2026-10-23', () => {
    expect(getVissteDuEvent(d('2026-10-22'))?.title).toBe('FN-dagen');
    expect(getVissteDuEvent(d('2026-10-23'))?.title).toBe('FN-dagen');
  });
  test('2026-10-24 (Saturday) shows nothing', () => {
    expect(getVissteDuEvent(d('2026-10-24'))).toBeNull();
  });
  test('Rocka sockorna shows Thursday 2027-03-18 and Friday 2027-03-19', () => {
    expect(getVissteDuEvent(d('2027-03-18'))?.title).toContain('Rocka sockorna');
    expect(getVissteDuEvent(d('2027-03-19'))?.title).toContain('Rocka sockorna');
  });
  test('2027-03-20 and 2027-03-21 (weekend) show nothing', () => {
    expect(getVissteDuEvent(d('2027-03-20'))).toBeNull();
    expect(getVissteDuEvent(d('2027-03-21'))).toBeNull();
  });
  test('2027-03-22 shows Världsvattendagen, not Rocka sockorna', () => {
    expect(getVissteDuEvent(d('2027-03-22'))?.title).toBe('Världsvattendagen');
  });
  test('early closing always wins the slot', () => {
    expect(getVissteDuEvent(d('2026-10-23'), true)).toBeNull();
    expect(getVissteDuEvent(d('2027-03-19'), true)).toBeNull();
  });
  test('highest rank wins when events share a display day', () => {
    const counts = {};
    for (const e of events) {
      for (const key of [e.previousSchoolDate, e.displayDate]) counts[key] = (counts[key] || 0) + 1;
    }
    const shared = Object.keys(counts).find((k) => counts[k] > 1);
    if (!shared) return;
    const ev = getVissteDuEvent(d(shared));
    for (const e of events.filter((x) => x.previousSchoolDate === shared || x.displayDate === shared)) {
      expect(ev.rank >= e.rank).toBe(true);
    }
  });
});
