import {defineTool} from '@lovable.dev/mcp-js';
import {z} from 'zod';
import {readToolMeals} from '../read-published-meals';
import {isCalendarDate} from '../../schoolTime';
export default defineTool({
  name:'get_lunch_for_date',title:'Hämta lunch för ett datum',
  description:'Get the published school lunch for Ålstensskolan on a date (YYYY-MM-DD), including manual holiday menus.',
  inputSchema:{date:z.string().describe('Date in YYYY-MM-DD format.')},
  annotations:{readOnlyHint:true,idempotentHint:true,openWorldHint:false},
  handler:async({date})=>{
    if(!isCalendarDate(date))return {content:[{type:'text',text:'Ogiltigt datum, använd YYYY-MM-DD.'}],isError:true};
    try {
      const meal=(await readToolMeals(date,date))[0]??null;
      if(!meal)return {content:[{type:'text',text:`Ingen matsedel publicerad för ${date}.`}],structuredContent:{date,meal:null}};
      const parts=[meal.meal_name];if(meal.vegetarian_name)parts.push(`Vegetariskt: ${meal.vegetarian_name}`);if(meal.description)parts.push(meal.description);
      return {content:[{type:'text',text:`${date}: ${parts.join(' — ')}`}],structuredContent:{date,meal}};
    }catch{return {content:[{type:'text',text:'Matsedeln kunde inte hämtas.'}],isError:true};}
  },
});
