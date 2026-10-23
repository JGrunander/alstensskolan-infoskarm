import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('./VissteDuCard.tsx', import.meta.url), 'utf8');
const events = JSON.parse(readFileSync(new URL('./visste-du-events.json', import.meta.url), 'utf8'));
const part = source.slice(source.indexOf('export function stockholmDateKey'), source.indexOf('function Lightbulb'))
  .replaceAll('export function', 'function');
const compiled = ts.transpileModule(`const timeZone = "Europe/Stockholm";\nconst events = ${JSON.stringify(events)};\n${part}`,
  { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
const { schoolDateForEvent, getVissteDuEvent, selectSchoolWeekThemes, observedLine, eventHeading, isSchoolObservanceToday } =
  new Function(`${compiled}; return {schoolDateForEvent,getVissteDuEvent,selectSchoolWeekThemes,observedLine,eventHeading,isSchoolObservanceToday};`)();
const d = (key) => new Date(`${key}T12:00:00Z`);
const byTitle = (title) => events.find(e => e.title === title);

// Week fixtures are evaluated using the real curated JSON registry.
describe('Automatic school observance dates', () => {
  test('Today follows the school Friday, not the official Saturday, across Stockholm midnight', () => {
    const event = byTitle('FN-dagen');
    expect(isSchoolObservanceToday(event, new Date('2026-10-22T21:59:59Z'))).toBe(false);
    expect(isSchoolObservanceToday(event, new Date('2026-10-22T22:00:00Z'))).toBe(true);
    expect(isSchoolObservanceToday(event, new Date('2026-10-23T21:59:59Z'))).toBe(true);
    expect(isSchoolObservanceToday(event, new Date('2026-10-23T22:00:00Z'))).toBe(false);
  });
  test('Saturday FN day is Friday before, not Monday after', () => {
    expect(schoolDateForEvent(byTitle('FN-dagen'))).toBe('2026-10-23');
    expect(observedLine(byTitle('FN-dagen'))).toContain('fredag 23 oktober');
  });
  test('Sunday Lucia becomes Friday', () => {
    expect(schoolDateForEvent(byTitle('Lucia'))).toBe('2026-12-11');
  });
  test('Wednesday falls on Wednesday', () => {
    expect(schoolDateForEvent(byTitle('Förintelsens minnesdag'))).toBe('2027-01-27');
  });
  test('A manual change on Monday overrides Saturday scheduling', () => {
    expect(schoolDateForEvent({ ...byTitle('FN-dagen'), schoolDateOverride:'2026-10-22' })).toBe('2026-10-22');
  });
  test('Invalid manual weekend dates never pass as school days', () => {
    expect(schoolDateForEvent({ ...byTitle('FN-dagen'), schoolDateOverride:'2026-10-24' })).toBeNull();
  });
  test('Disabled event is absent', () => {
    expect(schoolDateForEvent({ ...byTitle('FN-dagen'), enabled:false })).toBeNull();
  });
  test('Moving a Saturday / Sunday backward over month or year boundaries', () => {
    expect(schoolDateForEvent({ ...byTitle('FN-dagen'), observedDate:'2028-01-01' })).toBe('2027-12-31');
    expect(schoolDateForEvent({ ...byTitle('FN-dagen'), observedDate:'2027-01-03' })).toBe('2027-01-01');
  });
  test('No themes during weekend or early closing', () => {
    expect(getVissteDuEvent(d('2026-10-24'))).toBeNull();
    expect(getVissteDuEvent(d('2026-10-25'))).toBeNull();
    expect(getVissteDuEvent(d('2026-10-23'),true)).toBeNull();
  });
  test('Official date stays in the title, the shifted school date stays in banner', () => {
    expect(eventHeading(byTitle('FN-dagen'),d('2026-10-23'))).toBe('På lördag är det FN-dagen!');
    expect(schoolDateForEvent(byTitle('FN-dagen'))).toBe('2026-10-23');
  });
});

describe('A maximum of one weekday event per week; weekend Friday exception', () => {
  const title = (date) => getVissteDuEvent(d(date))?.title ?? null;
  test('Oct FN theme fills only its planned school week', () => {
    expect(title('2026-10-19')).toBe('FN-dagen');
    expect(title('2026-10-23')).toBe('FN-dagen');
  });
  test('Nov 16–20 multiple weekdays: only children day is selected', () => {
    const selections = selectSchoolWeekThemes(events, '2026-11-16');
    expect(selections.map(x=>x.event.title)).toEqual(['Internationella barndagen']);
    expect(title('2026-11-16')).toBe('Internationella barndagen');
    expect(title('2026-11-20')).toBe('Internationella barndagen');
  });
  test('Dec 10 Nobel vs human rights: one winner; Sunday Lucia marked Friday', () => {
    const selections = selectSchoolWeekThemes(events,'2026-12-07');
    expect(selections.map(x=>x.event.title)).toEqual(['Nobeldagen', 'Lucia']);
    expect(title('2026-12-10')).toBe('Nobeldagen');
    expect(title('2026-12-11')).toBe('Lucia');
  });
  test('May 21 Friday + May 22 Saturday conflict: never rotate', () => {
    expect(selectSchoolWeekThemes(events,'2027-05-17').map(x=>x.event.title)).toEqual(['Biologiska mångfaldens dag']);
    expect(title('2027-05-21')).toBe('Biologiska mångfaldens dag');
  });
  test('June 5 Saturday + June 6 Sunday conflict: only national day', () => {
    expect(selectSchoolWeekThemes(events,'2027-05-31').map(x=>x.event.title)).toEqual(['Sveriges nationaldag']);
    expect(title('2027-06-04')).toBe('Sveriges nationaldag');
  });
  test('Feb 8 week: weekday winner plus Valentine weekend Friday', () => {
    expect(selectSchoolWeekThemes(events,'2027-02-08').map(x=>x.event.title)).toEqual([
      'Internationella dagen för kvinnor och flickor inom vetenskap',
      'Alla hjärtans dag'
    ]);
    expect(title('2027-02-11')).toBe('Internationella dagen för kvinnor och flickor inom vetenskap');
    expect(title('2027-02-12')).toBe('Alla hjärtans dag');
  });
  test('A higher-priority official Friday beats a lower-priority weekend event', () => {
    const fixtures = [
      {...byTitle('Nobeldagen'), observedDate:'2027-05-21', schoolPriority:99},
      {...byTitle('Världsmiljödagen'), observedDate:'2027-05-22', schoolPriority:40},
      {...byTitle('Våffeldagen'), observedDate:'2027-05-20', schoolPriority:70}
    ];
    expect(selectSchoolWeekThemes(fixtures,'2027-05-17').map(x=>x.event.title)).toEqual(['Nobeldagen']);
  });
  test('Every week has <=2 themes, and two only when the second is weekend to Friday', () => {
    const weeks = [...new Set(events.map(e => {
      const key = schoolDateForEvent(e);
      if (!key) return null;
      const day = new Date(`${key}T12:00:00Z`).getUTCDay();
      const monday = new Date(`${key}T12:00:00Z`);
      monday.setUTCDate(monday.getUTCDate()-(day===0?6:day-1));
      return monday.toISOString().slice(0,10);
    }).filter(Boolean))];
    for (const week of weeks) {
      const selections = selectSchoolWeekThemes(events,week);
      expect(selections.length).toBeLessThanOrEqual(2);
      if (selections.length === 2) {
        expect(selections[0].schoolDate < selections[1].schoolDate).toBe(true);
        expect(selections[1].weekend).toBe(true);
        expect(new Date(`${selections[1].schoolDate}T12:00:00Z`).getUTCDay()).toBe(5);
      }
    }
  });
});
