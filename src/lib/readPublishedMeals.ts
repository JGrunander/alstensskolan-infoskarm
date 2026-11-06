import {selectMealSource,applyTemporaryMealOverrides,type MealOverrideItem} from './mealOverrides';
import {addCalendarDays,calendarDate} from './schoolTime';
export type PublishedMeal=MealOverrideItem & {vegetarian_name?:string|null};
/** Share the screen's source selector. Never query the database for a manual date. */
export async function readPublishedMeals(from:string,to:string,readDatabase:(from:string,to:string)=>Promise<PublishedMeal[]>):Promise<PublishedMeal[]> {
  const start=calendarDate(from),end=calendarDate(to);
  const days=Math.round((end.getTime()-start.getTime())/86400000)+1;
  if(days<1||days>366)throw Error('Datumintervallet måste omfatta 1–366 dagar.');
  const result:PublishedMeal[]=[],ranges:{from:string;to:string}[]=[];
  for(let date=from;date<=to;date=addCalendarDays(date,1)){
    const source=selectMealSource(calendarDate(date));
    if(source.manualMenu){
      result.push(...source.manualMenu.filter(m=>m.date===date).map(m=>({...m})));
    }else{
      const last=ranges[ranges.length-1];
      if(last&&addCalendarDays(last.to,1)===date)last.to=date;
      else ranges.push({from:date,to:date});
    }
  }
  for(const range of ranges){
    const rows=await readDatabase(range.from,range.to);
    result.push(...applyTemporaryMealOverrides(rows.filter(m=>m.date>=range.from&&m.date<=range.to)));
  }
  return result.sort((a,b)=>a.date.localeCompare(b.date)).slice(0,200);
}
