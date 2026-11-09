import { expect, test } from 'bun:test';
import { readMealFeed, validateMealFeed } from './mealFeed';
import { selectMealSource } from './mealOverrides';
import { createMealSourceLoader } from './mealSourceLoader';
const date = new Date('2026-11-09T12:00:00Z');
const source = selectMealSource(date);
const feed = {schemaVersion:1,school:'eiraskolan',year:2026,week:46,fetchedAt:'2026-11-09T08:00:00Z',meals:[{id:'test',date:'2026-11-09',meal_name:'Lunch',description:null}]};
test('feed validates the approved school and requested week',()=>{
  expect(validateMealFeed(feed,source).meals).toHaveLength(1);
  expect(()=>validateMealFeed({...feed,school:'other'},source)).toThrow();
  expect(()=>validateMealFeed({...feed,week:45},source)).toThrow();
  expect(()=>validateMealFeed({...feed,meals:[{...feed.meals[0],date:'2026-11-16'}]},source)).toThrow();
});
test('the database-free client retains only the requested week on outage',async()=>{
  expect((await readMealFeed(source,undefined,async()=>Response.json(feed))).refreshFailed).toBe(false);
  const offline=async()=>{throw Error('offline');};
  expect((await readMealFeed(source,undefined,offline)).refreshFailed).toBe(true);
  expect((await readMealFeed(source,undefined,offline)).meals[0].date).toBe('2026-11-09');
  await expect(readMealFeed(selectMealSource(new Date('2026-11-16T12:00:00Z')),undefined,offline)).rejects.toThrow();
});
test('cancellation never resurrects the cached feed',async()=>{
  const controller=new AbortController();controller.abort();
  await expect(readMealFeed(source,controller.signal,async()=>Response.json(feed))).rejects.toThrow();
});
test('source loader accepts feed freshness without a database refresh',async()=>{
  const loader=createMealSourceLoader({now:()=>date,read:async()=>({meals:feed.meals,refreshFailed:true})});
  expect((await loader.load()).refreshFailed).toBe(true);
});
