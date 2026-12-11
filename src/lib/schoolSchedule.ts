import type {TvId} from './tvId';
export type ScheduleMode='lucia'|'lucia-djur'|'slideshow'|'tuesday-slideshow'|'rastaktiviteter'|'fritidshemmens-dag'|'valkommen-tillbaka'|'paused'|'open-scene'|'djur-only'|'cykeldag'|'rastaktiviteter-live'|'christmas-greeting';
const christmasGreetingWindows = [
  [Date.parse('2026-11-27T14:00:00+01:00'), Date.parse('2026-11-28T01:00:00+01:00')],
  [Date.parse('2026-11-30T00:00:00+01:00'), Date.parse('2026-12-04T00:00:00+01:00')],
];

export function isChristmasGreetingActive(time: number, tvId: TvId): boolean {
  return (tvId === 1 || tvId === 2)
    && christmasGreetingWindows.some(([start, end]) => time >= start && time < end);
}

export function getDisplayScheduleMode(now:Date,tvId:TvId):ScheduleMode {
  const time=now.getTime();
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
  // Öppen scen är pausad tills den uttryckligen återaktiveras.
  // Luciafredagen: inget fritidsschema före djurrotationen kl. 13.
  if(time>=Date.parse('2026-12-11T07:00:00+01:00')&&time<Date.parse('2026-12-12T01:00:00+01:00'))return tvId===3 && time>=Date.parse('2026-12-11T13:00:00+01:00') ? 'lucia-djur' : 'lucia';
  return tvId===3?'djur-only':'paused';
}
