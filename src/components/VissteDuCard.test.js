import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./VissteDuCard.tsx', import.meta.url), 'utf8');
const events = JSON.parse(readFileSync(new URL('./visste-du-events.json', import.meta.url), 'utf8'));

// Extract only the pure date/priority logic (stockholmDateKey + getVissteDuEvent).
const part = source
  .slice(source.indexOf('export function stockholmDateKey'), source.indexOf('function Lightbulb'))
  .replaceAll('export function', 'function');
const js = ts.transpileModule(`const timeZone = "Europe/Stockholm";\nconst MONTHS=[];\nconst events = ${JSON.stringify(events)};\n${part}`, { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { getVissteDuEvent, eventHeading } = new Function(`${js}; return { getVissteDuEvent, eventHeading };`)();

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
      for (const key of [e.weekStartDate, e.lastDisplayDate]) {
        const day = new Date(`${key}T12:00:00Z`).getUTCDay();
        expect(day === 0 || day === 6).toBe(false);
      }
    }
  });
});

describe('getVissteDuEvent – weekly from Monday', () => {
  test('2026-10-18', () => { expect(getVissteDuEvent(d('2026-10-18'))?.title ?? null).toBe(null); });
  test('2026-10-19', () => { expect(getVissteDuEvent(d('2026-10-19'))?.title ?? null).toBe("FN-dagen"); });
  test('2026-10-20', () => { expect(getVissteDuEvent(d('2026-10-20'))?.title ?? null).toBe("FN-dagen"); });
  test('2026-10-21', () => { expect(getVissteDuEvent(d('2026-10-21'))?.title ?? null).toBe("FN-dagen"); });
  test('2026-10-22', () => { expect(getVissteDuEvent(d('2026-10-22'))?.title ?? null).toBe("FN-dagen"); });
  test('2026-10-23', () => { expect(getVissteDuEvent(d('2026-10-23'))?.title ?? null).toBe("FN-dagen"); });
  test('2026-10-24', () => { expect(getVissteDuEvent(d('2026-10-24'))?.title ?? null).toBe(null); });
  test('2026-10-25', () => { expect(getVissteDuEvent(d('2026-10-25'))?.title ?? null).toBe(null); });
  test('2027-03-14', () => { expect(getVissteDuEvent(d('2027-03-14'))?.title ?? null).toBe(null); });
  test('2027-03-15', () => { expect(getVissteDuEvent(d('2027-03-15'))?.title ?? null).toBe("Rocka sockorna – Världsdagen för Downs syndrom"); });
  test('2027-03-16', () => { expect(getVissteDuEvent(d('2027-03-16'))?.title ?? null).toBe("Rocka sockorna – Världsdagen för Downs syndrom"); });
  test('2027-03-17', () => { expect(getVissteDuEvent(d('2027-03-17'))?.title ?? null).toBe("Rocka sockorna – Världsdagen för Downs syndrom"); });
  test('2027-03-18', () => { expect(getVissteDuEvent(d('2027-03-18'))?.title ?? null).toBe("Rocka sockorna – Världsdagen för Downs syndrom"); });
  test('2027-03-19', () => { expect(getVissteDuEvent(d('2027-03-19'))?.title ?? null).toBe("Rocka sockorna – Världsdagen för Downs syndrom"); });
  test('2027-03-20', () => { expect(getVissteDuEvent(d('2027-03-20'))?.title ?? null).toBe(null); });
  test('2027-03-21', () => { expect(getVissteDuEvent(d('2027-03-21'))?.title ?? null).toBe(null); });
  test('Våffeldagen 22–25 mars: "På torsdag" then "Idag"', () => {
    const ev = getVissteDuEvent(d('2027-03-24'));
    expect(ev?.title).toBe('Våffeldagen');
    expect(eventHeading(ev, d('2027-03-24'))).toBe('På torsdag är det Våffeldagen');
    expect(eventHeading(getVissteDuEvent(d('2027-03-25')), d('2027-03-25'))).toBe('Idag är det Våffeldagen');
    expect(getVissteDuEvent(d('2027-03-26'))?.title).not.toBe('Våffeldagen');
  });
  test('FN-dagen weekday heading comes from the event date', () => {
    expect(eventHeading(getVissteDuEvent(d('2026-10-19')), d('2026-10-19'))).toBe('På lördag är det FN-dagen');
  });
  test('early closing always wins the slot', () => {
    expect(getVissteDuEvent(d('2026-10-23'), true)).toBeNull();
    expect(getVissteDuEvent(d('2027-03-19'), true)).toBeNull();
  });
  test('highest rank wins when events share a display day', () => {
    const counts = {};
    for (const e of events) {
      if (e.weekStartDate === e.lastDisplayDate) counts[e.lastDisplayDate] = (counts[e.lastDisplayDate] || 0) + 1;
    }
    const shared = Object.keys(counts).find((k) => counts[k] > 1);
    if (!shared) return;
    const ev = getVissteDuEvent(d(shared));
    for (const e of events.filter((x) => shared >= x.weekStartDate && shared <= x.lastDisplayDate)) {
      expect(ev.rank >= e.rank).toBe(true);
    }
  });
});
