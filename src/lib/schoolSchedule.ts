import { schoolParts } from './schoolTime';
import type {TvId} from './tvId';
export type ScheduleMode='lucia'|'lucia-djur'|'slideshow'|'tuesday-slideshow'|'rastaktiviteter'|'fritidshemmens-dag'|'valkommen-tillbaka'|'paused'|'open-scene'|'djur-only'|'cykeldag'|'rastaktiviteter-live'|'christmas-greeting'|'christmas-break'|'christmas-break-preview';
const christmasGreetingWindows = [
  [Date.parse('2026-11-27T14:00:00+01:00'), Date.parse('2026-11-28T01:00:00+01:00')],
  [Date.parse('2026-11-30T00:00:00+01:00'), Date.parse('2026-12-04T00:00:00+01:00')],
];

export function isChristmasGreetingActive(time: number, tvId: TvId): boolean {
  return (tvId === 1 || tvId === 2)
    && christmasGreetingWindows.some(([start, end]) => time >= start && time < end);
}

// Jullov 2026: fasta Stockholmstider. Testet gäller endast huvudvyn
// (även huvudvyns iframe i /oversikt).
export const CHRISTMAS_BREAK_PREVIEW_START = Date.parse('2026-12-15T12:00:00+01:00');
export const CHRISTMAS_BREAK_PREVIEW_END = CHRISTMAS_BREAK_PREVIEW_START + 60 * 60 * 1000;
export const CHRISTMAS_BREAK_START = Date.parse('2026-12-18T00:10:00+01:00');
export const CHRISTMAS_BREAK_END = Date.parse('2027-01-11T00:00:00+01:00');
const MAIN_OPEN_SCENE_PAUSE_END = Date.parse('2027-01-12T00:00:00+01:00');
const TV3_PAUSE_START = Date.parse('2026-12-15T00:00:00+01:00');
const OPEN_SCENE_PAUSE_START = Date.parse('2026-12-10T00:00:00+01:00');

export function getChristmasBreakMode(time: number, mainScreen: boolean): 'christmas-break' | 'christmas-break-preview' | null {
  if (mainScreen && time >= CHRISTMAS_BREAK_PREVIEW_START && time < CHRISTMAS_BREAK_PREVIEW_END) return 'christmas-break-preview';
  if (time >= CHRISTMAS_BREAK_START && time < CHRISTMAS_BREAK_END) return 'christmas-break';
  return null;
}

export function isTv3HolidayPaused(time: number): boolean {
  return time >= TV3_PAUSE_START && time < CHRISTMAS_BREAK_END;
}

export function getChristmasBreakRotation(showingPoster: boolean) {
  return { next: showingPoster ? 'main' as const : 'christmas-break' as const, duration: showingPoster ? 20_000 : 25_000 };
}

export function getDisplayScheduleMode(now:Date,tvId:TvId,mainScreen=false):ScheduleMode {
  const time=now.getTime();
  const holidayMode = getChristmasBreakMode(time, mainScreen);
  if (holidayMode) return holidayMode;
  if (tvId === 3 && isTv3HolidayPaused(time)) return 'paused';
  if (isChristmasGreetingActive(time, tvId)) return 'christmas-greeting';
  if(time>=Date.parse('2026-10-05T16:15:00+02:00')&&time<Date.parse('2026-10-07T10:00:00+02:00'))return 'rastaktiviteter-live';
  if(time>=Date.parse('2026-08-17T07:00:00+02:00')&&time<Date.parse('2026-08-17T23:00:00+02:00'))return 'valkommen-tillbaka';
  if(tvId!==3&&time>=Date.parse('2026-09-15T07:00:00+02:00')&&time<Date.parse('2026-09-15T23:00:00+02:00'))return 'cykeldag';
  // Hoppa över enbart Öppen scen-passet fredag 30 oktober 2026,
  // inklusive dess ordinarie avslut kl. 01 på lördagen (svensk tid).
  if(tvId!==3&&time>=Date.parse('2026-10-30T07:00:00+01:00')&&time<Date.parse('2026-10-31T01:00:00+01:00'))return 'paused';
  if ((tvId === 1 || tvId === 2)
    && time >= Date.parse('2026-12-04T07:00:00+01:00')
    && time < Date.parse('2026-12-04T08:00:00+01:00')) return 'paused';
  // Luciafredagen: inget fritidsschema före djurrotationen kl. 13.
  if(time>=Date.parse('2026-12-11T07:00:00+01:00')&&time<Date.parse('2026-12-12T01:00:00+01:00'))return tvId===3 && time>=Date.parse('2026-12-11T13:00:00+01:00') ? 'lucia-djur' : 'lucia';
  if (tvId===3) return 'djur-only';
  // Efter lovet visar de fysiska TV1/TV2 den ordinarie infoskärmen hela tiden.
  if (!mainScreen && time >= CHRISTMAS_BREAK_END) return 'paused';
  if (time >= OPEN_SCENE_PAUSE_START && time < MAIN_OPEN_SCENE_PAUSE_END) return 'paused';
  const {weekday,hour}=schoolParts(now);
  if ((weekday===5&&hour>=7)||(weekday===6&&hour<1)) return 'open-scene';
  return 'paused';
}
