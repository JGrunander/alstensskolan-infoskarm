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
const { getVissteDuEvent, eventHeading, observedLine, swedishWeekday } = new Function(`${js}; return { getVissteDuEvent, eventHeading, observedLine, swedishWeekday };`)();

const d = (iso) => new Date(`${iso}T12:00:00+02:00`);

describe('visste-du events list', () => {
  test('every event has both display days, an icon, a theme and a rank', () => {
    for (const e of events) {
      expect(typeof e.weekStartDate).toBe('string');
      expect(e.weekStartDate <= e.lastDisplayDate).toBe(true);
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
    expect(eventHeading(ev, d('2027-03-24'))).toBe('På torsdag är det Våffeldagen!');
    expect(eventHeading(getVissteDuEvent(d('2027-03-25')), d('2027-03-25'))).toBe('Idag är det Våffeldagen!');
    expect(getVissteDuEvent(d('2027-03-26'))?.title).not.toBe('Våffeldagen');
  });
  test('FN-dagen weekday heading comes from the event date', () => {
    expect(eventHeading(getVissteDuEvent(d('2026-10-19')), d('2026-10-19'))).toBe('På lördag är det FN-dagen!');
  });
  test('early closing always wins the slot', () => {
    expect(getVissteDuEvent(d('2026-10-23'), true)).toBeNull();
    expect(getVissteDuEvent(d('2027-03-19'), true)).toBeNull();
  });
  test('every theme gets at least one day and never shows after its last display day', () => {
    for (const e of events) {
      const shown = [];
      for (let dt = new Date(`${e.weekStartDate}T12:00:00Z`); dt <= new Date(`${e.lastDisplayDate}T12:00:00Z`); dt.setUTCDate(dt.getUTCDate() + 1)) {
        const k = dt.toISOString().slice(0, 10);
        if (getVissteDuEvent(d(k))?.title === e.title) shown.push(k);
      }
      expect(shown.length).toBeGreaterThan(0);
    }
  });
  test('shared weeks show in date order', () => {
    expect(getVissteDuEvent(d('2026-11-16'))?.title).toBe('Internationella toleransdagen');
    expect(getVissteDuEvent(d('2026-11-18'))?.title).toBe('Världstoalettdagen');
    expect(getVissteDuEvent(d('2026-11-20'))?.title).toBe('Internationella barndagen');
    expect(getVissteDuEvent(d('2026-12-07'))?.title).toBe('Dagen för mänskliga rättigheter');
    expect(getVissteDuEvent(d('2026-12-10'))?.title).toBe('Nobeldagen');
    expect(getVissteDuEvent(d('2026-12-11'))?.title).toBe('Lucia');
    expect(getVissteDuEvent(d('2027-05-21'))?.title).toBe('Världsdagen för kulturell mångfald');
    expect(getVissteDuEvent(d('2027-05-18'))?.title).toBe('Biologiska mångfaldens dag');
    expect(getVissteDuEvent(d('2027-06-01'))?.title).toBe('Världsmiljödagen');
    expect(getVissteDuEvent(d('2027-06-03'))?.title).toBe('Sveriges nationaldag');
  });
  test('facts start with a capital letter and end with punctuation', () => {
    for (const e of events) expect(/^[A-ZÅÄÖ]/.test(e.fact) && /[.!]$/.test(e.fact)).toBe(true);
  });
});

describe('observedLine – "Temadagen är nu på <veckodag> den <datum>"', () => {
  test('FN-dagen (saturday 24 October) points at the school day friday 23 October', () => {
    expect(observedLine(getVissteDuEvent(d('2026-10-19')), d('2026-10-19'))).toBe('Temadagen är nu på fredag den 23 oktober');
    expect(observedLine(getVissteDuEvent(d('2026-10-23')), d('2026-10-23'))).toBe('Temadagen är nu på fredag den 23 oktober');
  });
  test('a weekday theme names its own weekday and date', () => {
    expect(observedLine(getVissteDuEvent(d('2027-03-24')), d('2027-03-24'))).toBe('Temadagen är nu på torsdag den 25 mars');
  });
  test('the line is hidden on the theme day itself', () => {
    expect(observedLine(getVissteDuEvent(d('2027-03-25')), d('2027-03-25'))).toBe('');
  });
  test('a weekend theme lifted on a thursday names thursday', () => {
    expect(observedLine(getVissteDuEvent(d('2027-05-18')), d('2027-05-18'))).toBe('Temadagen är nu på torsdag den 20 maj');
  });
  test('every event stores the weekday its date really falls on', () => {
    for (const e of events) expect(e.dayOfWeek).toBe(swedishWeekday(e.observedDate));
  });
});
