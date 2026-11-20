import test from 'node:test';
import assert from 'node:assert/strict';
import {onRequestGet} from './twc.js';

test('TWC endpoint is disabled without a Cloudflare secret',async()=>{
  const response=await onRequestGet({env:{}});
  assert.equal(response.status,503);
});
test('current snow is parsed securely in Celsius for school coordinates',async()=>{
  const oldFetch=globalThis.fetch;
  try {
    globalThis.fetch=async (url)=>{
      const u=new URL(url);
      assert.equal(u.searchParams.get('geocode'),'59.32578,17.957518');
      assert.equal(u.searchParams.get('units'),'m');
      assert.equal(u.searchParams.get('apiKey'),'only-a-test');
      return new Response(JSON.stringify({iconCode:16,temperature:1,validTimeUtc:Math.floor(Date.now()/1000)}),{status:200});
    };
    const response=await onRequestGet({env:{TWC_API_KEY:'only-a-test'}});
    const data=await response.json();
    assert.equal(response.status,200);
    assert.equal(data.kind,'snow');
    assert.equal(data.weatherCode,73);
    assert.equal(data.temperatureC,1);
    assert.ok(!JSON.stringify(data).includes('only-a-test'));
  } finally {globalThis.fetch=oldFetch;}
});
test('expired observations cannot control school weather',async()=>{
  const oldFetch=globalThis.fetch;
  try {
    globalThis.fetch=async()=>new Response(JSON.stringify({iconCode:16,temperature:1,validTimeUtc:Math.floor(Date.now()/1000)-3600}),{status:200});
    assert.equal((await onRequestGet({env:{TWC_API_KEY:'only-a-test'}})).status,502);
  } finally {globalThis.fetch=oldFetch;}
});
