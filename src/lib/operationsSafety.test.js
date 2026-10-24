import {test,expect} from 'bun:test';
import {mealEmptyMessage} from './mealAvailability';
import {readPublishedMeals} from './readPublishedMeals';
import {selectMealSource} from './mealOverrides';
import {createMealSourceLoader} from './mealSourceLoader';
import {mealRequest} from './mealRequest';
import {schoolDateKey,schoolParts,schoolMondayKey,calendarDate,addCalendarDays,rotationIndex,isCalendarDate} from './schoolTime';
import {getDisplayScheduleMode} from './schoolSchedule';
import {isEasterDay} from './easter';

const offline=async()=>{throw Error('offline');};
test('Saturday stays closed; missing or failed weekday menu never means closed',()=>{
 expect(mealEmptyMessage('2026-10-24').state).toBe('closed');
 expect(mealEmptyMessage('2026-10-24',true).state).toBe('closed');
 expect(mealEmptyMessage('2026-11-03').state).toBe('missing');
 expect(mealEmptyMessage('2026-11-03',true).state).toBe('error');
 // A holiday without a prepared menu must not imply that fritids is closed.
 expect(mealEmptyMessage('2027-02-22').title).toBe('Matsedel saknas');
});
test('manual v44 status/menu lookup works offline and exactly matches screen source',async()=>{
 for(const date of ['2026-10-26','2026-10-27','2026-10-28','2026-10-29','2026-10-30']){
  const rows=await readPublishedMeals(date,date,offline);
  const onScreen=selectMealSource(calendarDate(date)).manualMenu.find(m=>m.date===date);
  expect(rows).toEqual([onScreen]);
 }
 expect(await readPublishedMeals('2026-10-31','2026-11-01',offline)).toEqual([]);
 expect(await readPublishedMeals('2026-10-26','2026-11-01',offline)).toHaveLength(5);
});
test('mixed source date ranges query only nonmanual dates; stale database values cannot win',async()=>{
 const calls=[];
 const rows=await readPublishedMeals('2026-10-23','2026-11-03',async(from,to)=>{
  calls.push([from,to]);
  return [{id:'db',date:from,meal_name:'Databasmeny',description:null},{id:'wrong',date:'2026-10-26',meal_name:'FEL',description:null}];
 });
 expect(calls).toEqual([['2026-10-23','2026-10-25'],['2026-11-02','2026-11-03']]);
 expect(rows.find(m=>m.date==='2026-10-26').meal_name).toBe('Kycklingnuggets, ris, sweetchilisås');
 expect(rows.some(m=>m.meal_name==='FEL')).toBe(false);
});
test('outside a manual week database failure stays a failure, not an empty successful menu',async()=>{
 await expect(readPublishedMeals('2026-11-03','2026-11-03',offline)).rejects.toThrow('offline');
 await expect(readPublishedMeals('2026-02-31','2026-03-02',offline)).rejects.toThrow();
 await expect(readPublishedMeals('2026-11-03','2026-11-02',offline)).rejects.toThrow();
});
test('source refresh failure can still return current-week database menu, explicitly marked',async()=>{
 const menu=[{id:'ok',date:'2026-11-03',meal_name:'Soppa',description:null}];
 const loader=createMealSourceLoader({now:()=>new Date('2026-11-03T12:00Z'),refresh:async()=>false,read:async()=>menu});
 const result=await loader.load();expect(result.meals).toEqual(menu);expect(result.refreshFailed).toBe(true);
});
test('stalled meal requests time out, abort signal is delivered and later resolution is ignored',async()=>{
 let signal,finish;
 const pending=mealRequest(s=>{signal=s;return new Promise(resolve=>{finish=resolve;});},undefined,5);
 await expect(pending).rejects.toThrow('för lång tid');expect(signal.aborted).toBe(true);finish('late');
});
test('unmount cancels a meal request, including before it starts',async()=>{
 const parent=new AbortController();let signal;
 const pending=mealRequest(s=>{signal=s;return new Promise(()=>{});},parent.signal,1000);
 parent.abort();await expect(pending).rejects.toThrow('avbröts');expect(signal.aborted).toBe(true);
 let called=false;await expect(mealRequest(()=>{called=true;return Promise.resolve();},parent.signal)).rejects.toThrow();expect(called).toBe(false);
});
test('successful requests return normally and do not later abort',async()=>{
 let signal;expect(await mealRequest(s=>{signal=s;return Promise.resolve(42);},undefined,10)).toBe(42);
 await new Promise(resolve=>setTimeout(resolve,15));expect(signal.aborted).toBe(false);
});
test('Stockholm midnight and Monday follow the winter-time switch',()=>{
 expect(schoolDateKey(new Date('2026-10-25T22:59:59Z'))).toBe('2026-10-25');
 expect(schoolDateKey(new Date('2026-10-25T23:00:00Z'))).toBe('2026-10-26');
 expect(schoolMondayKey(new Date('2026-10-25T22:59:59Z'))).toBe('2026-10-19');
 expect(schoolMondayKey(new Date('2026-10-25T23:00:00Z'))).toBe('2026-10-26');
 expect(addCalendarDays('2026-10-25',1)).toBe('2026-10-26');
 expect(isCalendarDate('2026-02-31')).toBe(false);expect(isCalendarDate('2028-02-29')).toBe(true);
 expect(schoolParts(new Date('2026-10-25T00:30:00Z')).hour).toBe(2);
 expect(schoolParts(new Date('2026-10-25T01:30:00Z')).hour).toBe(2);
});
test('TV schedules retain their existing Friday/Saturday and per-TV behavior',()=>{
 expect(getDisplayScheduleMode(new Date('2026-10-23T04:59:59Z'),1)).toBe('paused');
 expect(getDisplayScheduleMode(new Date('2026-10-23T05:00:00Z'),1)).toBe('open-scene');
 expect(getDisplayScheduleMode(new Date('2026-10-23T05:00:00Z'),3)).toBe('djur-only');
 expect(getDisplayScheduleMode(new Date('2026-10-23T22:59:59Z'),2)).toBe('open-scene');
 expect(getDisplayScheduleMode(new Date('2026-10-23T23:00:00Z'),2)).toBe('paused');
 expect(getDisplayScheduleMode(new Date('2026-10-27T08:00:00Z'),3)).toBe('djur-only');
 expect(getDisplayScheduleMode(new Date('2026-10-27T08:00:00Z'),1)).toBe('paused');
});
test('historical scheduled posters keep explicit Stockholm start/end instants',()=>{
 expect(getDisplayScheduleMode(new Date('2026-09-15T05:00:00Z'),1)).toBe('cykeldag');
 expect(getDisplayScheduleMode(new Date('2026-09-15T05:00:00Z'),3)).toBe('djur-only');
 expect(getDisplayScheduleMode(new Date('2026-10-05T14:15:00Z'),1)).toBe('rastaktiviteter-live');
 expect(getDisplayScheduleMode(new Date('2026-10-07T08:00:00Z'),1)).toBe('paused');
});
test('card rotation keeps its phase across reload and progresses through sleep/DST',()=>{
 const t=Date.parse('2026-10-26T08:00:00Z');
 expect(rotationIndex(t,600000,2)).toBe(rotationIndex(t+3*60000,600000,2));
 expect(rotationIndex(t,600000,2)).not.toBe(rotationIndex(t+10*60000,600000,2));
 // Reinitialization from current time returns the same card; no mount-time epoch.
 const initial=()=>rotationIndex(t+10*60000,600000,2);expect(initial()).toBe(initial());
 expect(rotationIndex(t+15000,15000,3)).not.toBe(rotationIndex(t,15000,3));
 expect(rotationIndex(Date.parse('2026-10-25T00:50Z'),600000,2)).not.toBe(rotationIndex(Date.parse('2026-10-25T01:00Z'),600000,2));
});
test('Easter theme uses school time for its 01:00 start',()=>{
 expect(isEasterDay(new Date('2027-03-24T23:59:59Z'))).toBe(false);
 expect(isEasterDay(new Date('2027-03-25T00:00:00Z'))).toBe(true);
});
test('school results stay identical in TV host timezones UTC, New York and Tokyo',()=>{
 const url=new URL('./schoolTime.ts',import.meta.url).href;
 const schedule=new URL('./schoolSchedule.ts',import.meta.url).href;
 const code=`import {schoolDateKey,schoolMondayKey} from ${JSON.stringify(url)};import {getDisplayScheduleMode} from ${JSON.stringify(schedule)};const d=new Date('2026-10-23T05:00:00Z');console.log(JSON.stringify([schoolDateKey(d),schoolMondayKey(d),getDisplayScheduleMode(d,1)]));`;
 const outputs=['UTC','America/New_York','Asia/Tokyo'].map(TZ=>{
  const result=Bun.spawnSync([process.execPath,'-e',code],{env:{...process.env,TZ}});
  expect(result.exitCode).toBe(0);return result.stdout.toString();
 });
 expect(new Set(outputs).size).toBe(1);
});
