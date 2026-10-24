import {readPublishedMeals} from '../readPublishedMeals';
import {mealRequest} from '../mealRequest';
import {supabaseAnon} from './supabase';
export const readToolMeals=(from:string,to:string)=>readPublishedMeals(from,to,async(start,end)=>{
  // Lazy creation also lets a manual menu work without a database connection.
  const {data,error}=await mealRequest(signal=>supabaseAnon().from('meals')
    .select('id,date,meal_name,vegetarian_name,description').gte('date',start).lte('date',end).order('date',{ascending:true}).limit(200).abortSignal(signal));
  if(error)throw error;
  return data??[];
});
