/** Calendar decisions use Stockholm, independent of the TV/browser timezone. */
const calendar = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function schoolParts(now=new Date()) {
  const p=Object.fromEntries(calendar.formatToParts(now).map(x=>[x.type,x.value]));
  const key=`${p.year}-${p.month}-${p.day}`;
  return {key,year:Number(p.year),month:Number(p.month),day:Number(p.day),hour:Number(p.hour),minute:Number(p.minute),second:Number(p.second),weekday:new Date(`${key}T12:00:00Z`).getUTCDay()};
}
export const schoolDateKey=(now=new Date())=>schoolParts(now).key;
export function isCalendarDate(key:string) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return false;
  const date=new Date(`${key}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===key;
}
/** Calendar-only date; callers must use UTC calendar accessors. Never a local instant. */
export function calendarDate(key:string) {
  if(!isCalendarDate(key))throw Error('Ogiltigt datum');
  return new Date(`${key}T12:00:00Z`);
}
export function addCalendarDays(key:string,days:number) {
  const d=calendarDate(key);d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);
}
export function schoolMondayKey(now=new Date()) {
  const p=schoolParts(now);return addCalendarDays(p.key,-((p.weekday+6)%7));
}
/** Uses real elapsed time; reloads do not restart a card's phase. */
export function rotationIndex(nowMs:number,periodMs:number,count:number) {
  if(!Number.isFinite(nowMs)||!Number.isFinite(periodMs)||periodMs<=0||!Number.isInteger(count)||count<1)throw Error('Ogiltig rotation');
  return ((Math.floor(nowMs/periodMs)%count)+count)%count;
}
