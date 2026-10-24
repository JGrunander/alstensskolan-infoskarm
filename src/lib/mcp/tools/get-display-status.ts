import { defineTool } from '@lovable.dev/mcp-js';
import {readToolMeals} from '../read-published-meals';
import {selectMealSource} from '../../mealOverrides';
import {schoolDateKey,calendarDate} from '../../schoolTime';
import {mealEmptyMessage} from '../../mealAvailability';
export default defineTool({
  name:'get_display_status',title:'Status för infoskärmen',
  description:'Get the school-local date, week and published lunch using the same manual/database source selection as the screen.',
  inputSchema:{},annotations:{readOnlyHint:true,openWorldHint:false},
  handler:async()=>{
    const today=schoolDateKey(),source=selectMealSource(calendarDate(today));
    try {
      const rows=await readToolMeals(today,today),lunch=rows[0]?.meal_name??null;
      const status=lunch?'published':mealEmptyMessage(today).state;
      return {content:[{type:'text',text:`Skola: Ålstensskolan (infoskärm)\nDatum: ${today} (vecka ${source.week})\nDagens lunch: ${lunch??mealEmptyMessage(today).title}`}],
        structuredContent:{date:today,week:source.week,lunch,mealStatus:status,menuSource:source.manualMenu?'manual':'database'}};
    }catch(error){return {content:[{type:'text',text:'Matsedeln kunde inte kontrolleras.'}],isError:true,structuredContent:{date:today,week:source.week,lunch:null,mealStatus:'error'}};}
  },
});
