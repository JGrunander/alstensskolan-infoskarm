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
  test('fredag 00:10 på alla TV-apparater och avslut lördag 01:00', () => {
    for (const tv of [1, 2, 3]) {
      expect(mode('2026-12-18T00:09:59+01:00', tv)).toBe('paused');
      expect(mode('2026-12-18T00:10:00+01:00', tv)).toBe('christmas-break');
      expect(mode('2026-12-19T00:59:59+01:00', tv)).toBe('christmas-break');
      expect(mode('2026-12-19T01:00:00+01:00', tv)).toBe('paused');
    }
    expect(mode('2026-12-18T00:10:00+01:00', 1, true)).toBe('christmas-break');
  });
  test('25 sekunder huvudskärm, 20 sekunder julbild', () => {
    expect(getChristmasBreakRotation(false)).toEqual({next:'christmas-break',duration:25000});
    expect(getChristmasBreakRotation(true)).toEqual({next:'main',duration:20000});
  });
  test('TV3 och Öppen scen har juluppehåll och återgår automatiskt', () => {
    expect(mode('2027-01-08T10:00:00+01:00',1)).toBe('paused');
    expect(mode('2027-01-08T10:00:00+01:00',3)).toBe('paused');
    expect(mode('2027-01-11T23:59:59+01:00',3)).toBe('paused');
    expect(mode('2027-01-12T00:00:00+01:00',3)).toBe('djur-only');
    expect(mode('2027-01-15T06:59:59+01:00',1)).toBe('paused');
    expect(mode('2027-01-15T07:00:00+01:00',1)).toBe('open-scene');
    expect(mode('2027-01-16T01:00:00+01:00',2)).toBe('paused');
  });
});
