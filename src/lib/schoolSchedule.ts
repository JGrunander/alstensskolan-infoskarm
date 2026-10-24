import {schoolParts} from './schoolTime';
import type {TvId} from './tvId';
export type ScheduleMode='slideshow'|'tuesday-slideshow'|'rastaktiviteter'|'fritidshemmens-dag'|'valkommen-tillbaka'|'paused'|'open-scene'|'djur-only'|'cykeldag'|'rastaktiviteter-live';
export function getDisplayScheduleMode(now:Date,tvId:TvId):ScheduleMode {
  const time=now.getTime();
  if(time>=Date.parse('2026-10-05T16:15:00+02:00')&&time<Date.parse('2026-10-07T10:00:00+02:00'))return 'rastaktiviteter-live';
  if(time>=Date.parse('2026-08-17T07:00:00+02:00')&&time<Date.parse('2026-08-17T23:00:00+02:00'))return 'valkommen-tillbaka';
  if(tvId!==3&&time>=Date.parse('2026-09-15T07:00:00+02:00')&&time<Date.parse('2026-09-15T23:00:00+02:00'))return 'cykeldag';
  const {weekday,hour}=schoolParts(now);
  if((weekday===5&&hour>=7)||(weekday===6&&hour<1))return tvId===3?'djur-only':'open-scene';
  return tvId===3?'djur-only':'paused';
}
