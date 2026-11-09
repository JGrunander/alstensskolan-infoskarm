import {readPublishedMeals} from '../readPublishedMeals';
import {readMealFeed} from '../mealFeed';
import {selectMealSource} from '../mealOverrides';
import {addCalendarDays,calendarDate} from '../schoolTime';

export const readToolMeals=(from:string,to:string)=>readPublishedMeals(from,to,async(start,end)=>{
  const meals=[];
  for(let date=start;date<=end;){
    const source=selectMealSource(calendarDate(date));
    const result=await readMealFeed(source);
    meals.push(...result.meals.filter(meal=>meal.date>=start&&meal.date<=end));
    date=addCalendarDays(source.endDate,3);
  }
  return meals;
});
