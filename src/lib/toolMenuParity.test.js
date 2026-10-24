import {test,expect,setSystemTime} from 'bun:test';
import status from './mcp/tools/get-display-status';
import lunch from './mcp/tools/get-lunch-for-date';
import list from './mcp/tools/list-lunch-menu';
test('actual MCP handlers use the same manual menu while the database is unavailable',async()=>{
 const one=await lunch.handler({date:'2026-10-27'});
 expect(one.structuredContent.meal.meal_name).toBe('Panerad fisk, potatis, kall sås');
 const all=await list.handler({from:'2026-10-26',to:'2026-11-01'});
 expect(all.structuredContent.count).toBe(5);
 expect((await lunch.handler({date:'2026-02-31'})).isError).toBe(true);
 expect((await list.handler({from:'2026-11-02',to:'2026-11-01'})).isError).toBe(true);
});
test('display status agrees with lunch and manual source on the school date',async()=>{
 setSystemTime(new Date('2026-10-27T08:00:00Z'));
 try{
  const result=await status.handler({});
  expect(result.structuredContent.lunch).toBe('Panerad fisk, potatis, kall sås');
  expect(result.structuredContent.menuSource).toBe('manual');
  expect(result.structuredContent.mealStatus).toBe('published');
 }finally{setSystemTime();}
});
test('disabled radar hook makes no backend requests or polling timers',()=>{
 const reactPath=import.meta.resolve('react');
 const client=new URL('../integrations/supabase/client.ts',import.meta.url).pathname;
 const hook=new URL('../components/useRadarNowcast.ts',import.meta.url).href;
 const code=`import {mock} from 'bun:test';let calls=0,timers=0;mock.module(${JSON.stringify(reactPath)},()=>({useState:value=>[value,()=>{}],useEffect:fn=>fn()}));mock.module(${JSON.stringify(client)},()=>({supabase:{functions:{invoke(){calls++;throw Error('unexpected');}}}}));globalThis.setInterval=()=>{timers++;throw Error('unexpected timer');};const {useRadarNowcast}=await import(${JSON.stringify(hook)});const view=useRadarNowcast();if(calls||timers||view.text!=='Radar pausad')throw Error('Radar not paused');console.log('ok');`;
 const result=Bun.spawnSync([process.execPath,'-e',code],{env:{...process.env,VITE_ENABLE_WEATHER_RADAR:'false'}});
 expect(result.exitCode).toBe(0);expect(result.stdout.toString().trim()).toBe('ok');
});
