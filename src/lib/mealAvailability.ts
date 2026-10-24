import {calendarDate,isCalendarDate} from './schoolTime';
/** Add only confirmed closure dates. A school holiday does not imply closed fritids. */
export const CONFIRMED_SCHOOL_CLOSURES:Readonly<Record<string,string>> = {};
export function mealEmptyMessage(date:string,fetchFailed=false) {
  if(!isCalendarDate(date))return {state:'error',title:'Matsedeln är tillfälligt otillgänglig',detail:'Datumet kunde inte kontrolleras.'};
  const weekday=calendarDate(date).getUTCDay();
  const reason=CONFIRMED_SCHOOL_CLOSURES[date] || (weekday===0||weekday===6?'Helg':null);
  if(reason)return {state:'closed',title:'Skolan är stängd',detail:reason==='Helg'?'Ingen lunchservering idag.':reason};
  return fetchFailed
    ? {state:'error',title:'Matsedeln är tillfälligt otillgänglig',detail:'Det gick inte att hämta matsedeln. Ett nytt försök görs automatiskt.'}
    : {state:'missing',title:'Matsedel saknas',detail:'Ingen matsedel är publicerad för den här veckan ännu.'};
}
