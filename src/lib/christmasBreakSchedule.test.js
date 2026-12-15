import { describe, expect, test } from 'bun:test';
import { getDisplayScheduleMode, getChristmasBreakRotation, CHRISTMAS_BREAK_PREVIEW_START, CHRISTMAS_BREAK_PREVIEW_END } from './schoolSchedule';

const mode = (date, tv = 1, main = false) => getDisplayScheduleMode(new Date(date), tv, main);

describe('God jul – 2026', () => {
  test('entimmestest endast huvudvyn, med automatisk återgång', () => {
    expect(CHRISTMAS_BREAK_PREVIEW_END - CHRISTMAS_BREAK_PREVIEW_START).toBe(3600000);
    expect(mode('2026-12-15T11:59:59+01:00', 1, true)).toBe('paused');
    expect(mode('2026-12-15T12:00:00+01:00', 1, true)).toBe('christmas-break-preview');
    for (const tv of [1, 2, 3]) expect(mode('2026-12-15T12:30:00+01:00', tv)).toBe('paused');
    expect(mode('2026-12-15T12:59:59+01:00', 1, true)).toBe('christmas-break-preview');
    expect(mode('2026-12-15T13:00:00+01:00', 1, true)).toBe('paused');
  });
  test('alla TV-apparater växlar från fredag 00:10 till måndag 11 januari 00:00', () => {
    for (const tv of [1, 2, 3]) {
      expect(mode('2026-12-18T00:09:59+01:00', tv)).toBe('paused');
      expect(mode('2026-12-18T00:10:00+01:00', tv)).toBe('christmas-break');
      expect(mode('2026-12-19T01:00:00+01:00', tv)).toBe('christmas-break');
      expect(mode('2026-12-25T13:00:00+01:00', tv)).toBe('christmas-break');
      expect(mode('2027-01-08T10:00:00+01:00', tv)).toBe('christmas-break');
      expect(mode('2027-01-10T23:59:59+01:00', tv)).toBe('christmas-break');
      expect(mode('2027-01-11T00:00:00+01:00', tv)).toBe(tv === 3 ? 'djur-only' : 'paused');
    }
    expect(mode('2026-12-18T00:10:00+01:00', 1, true)).toBe('christmas-break');
  });
  test('25 sekunder huvudskärm, 20 sekunder julbild', () => {
    expect(getChristmasBreakRotation(false)).toEqual({next:'christmas-break',duration:25000});
    expect(getChristmasBreakRotation(true)).toEqual({next:'main',duration:20000});
  });
  test('TV3 återupptar sin ordinarie rotation och TV1/TV2 visar bara infoskärmen', () => {
    expect(mode('2027-01-11T06:00:00+01:00', 3)).toBe('djur-only');
    expect(mode('2027-01-15T07:00:00+01:00', 1)).toBe('paused');
    expect(mode('2027-01-15T14:00:00+01:00', 2)).toBe('paused');
    expect(mode('2027-01-15T14:00:00+01:00', 3)).toBe('djur-only');
  });
  test('huvudvyn lämnar julrotationen vid midnatt och behåller sin egen fredagsvisning', () => {
    expect(mode('2027-01-10T23:59:59+01:00', 1, true)).toBe('christmas-break');
    expect(mode('2027-01-11T00:00:00+01:00', 1, true)).toBe('paused');
    expect(mode('2027-01-15T07:00:00+01:00', 1, true)).toBe('open-scene');
  });
});
