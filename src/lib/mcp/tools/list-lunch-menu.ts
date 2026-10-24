import {defineTool} from '@lovable.dev/mcp-js';
import {z} from 'zod';
import {readToolMeals} from '../read-published-meals';
import {isCalendarDate,calendarDate} from '../../schoolTime';
export default defineTool({
  name:'list_lunch_menu',title:'Lista matsedeln',
  description:'List the published school menu, including manual holiday menus, for a date range of up to 366 days.',
  inputSchema:{from:z.string().describe('Start date YYYY-MM-DD (inclusive).'),to:z.string().describe('End date YYYY-MM-DD (inclusive).')},
  annotations:{readOnlyHint:true,idempotentHint:true,openWorldHint:false},
  handler:async({from,to})=>{
    if(!isCalendarDate(from)||!isCalendarDate(to)||from>to||calendarDate(to).getTime()-calendarDate(from).getTime()>365*86400000)
      return {content:[{type:'text',text:'Ange giltiga datum i ordning, högst 366 dagar.'}],isError:true};
    try {
      const rows=await readToolMeals(from,to);
      const text=rows.length?rows.map(row=>{const parts=[row.meal_name];if(row.vegetarian_name)parts.push(`Veg: ${row.vegetarian_name}`);if(row.description)parts.push(row.description);return `${row.date}: ${parts.join(' — ')}`;}).join('\n'):`Ingen matsedel publicerad mellan ${from} och ${to}.`;
      return {content:[{type:'text',text}],structuredContent:{from,to,count:rows.length,meals:rows}};
    }catch{return {content:[{type:'text',text:'Matsedeln kunde inte hämtas för intervallet.'}],isError:true};}
  },
});
