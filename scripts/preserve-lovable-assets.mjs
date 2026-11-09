import { readdir, readFile, writeFile, mkdir, copyFile, mkdtemp, rm } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const root = resolve(process.argv[2] || '.');
const verify = process.argv.includes('--verify');
const origin = 'https://alstensskolan-infoskarm.lovable.app';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(path));
    else if (entry.name.endsWith('.asset.json')) out.push(path);
  }
  return out;
}
function isLegacy(url) {
  return url.startsWith('/__l5e/assets-v1/') || url.startsWith(origin + '/__l5e/assets-v1/');
}
function assertPng(bytes, entry) {
  if (!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) throw Error('Not a PNG: ' + entry.file);
  if (entry.meta.size && bytes.length !== entry.meta.size) throw Error('Size mismatch: ' + entry.file);
}
const entries = await Promise.all((await walk(join(root,'src/assets'))).map(async file => ({file, meta:JSON.parse(await readFile(file,'utf8'))})));
const legacy = entries.filter(entry => isLegacy(entry.meta.url));
if (verify) {
  if (legacy.length) throw Error(legacy.length + ' assets still depend on Lovable');
  let checked=0;
  for (const entry of entries) {
    if (!entry.meta.url.startsWith('/preserved-assets/')) continue;
    const bytes=await readFile(join(root,'public',entry.meta.url));
    assertPng(bytes,entry);
    if (hash(bytes)!==entry.meta.sha256) throw Error('Checksum mismatch: '+entry.file);
    checked++;
  }
  console.log('Verified '+checked+' preserved assets; zero Lovable asset URLs.');
} else {
  const temp=await mkdtemp(join(tmpdir(),'preserve-school-assets-'));
  try {
    let next=0;
    const prepared=[];
    await Promise.all(Array.from({length:4},async()=>{
      while(next<legacy.length) {
        const entry=legacy[next++];
        const source=new URL(entry.meta.url,origin);
        if(source.origin!==origin || !source.pathname.startsWith('/__l5e/assets-v1/')) throw Error('Unexpected asset source');
        let bytes, lastError;
        for(let attempt=0;attempt<3;attempt++) {
          try {
            const response=await fetch(source,{signal:AbortSignal.timeout(60000)});
            if(!response.ok) throw Error('HTTP '+response.status);
            if(!response.headers.get('content-type')?.startsWith('image/png')) throw Error('Unexpected content type');
            bytes=Buffer.from(await response.arrayBuffer());
            assertPng(bytes,entry);
            break;
          } catch(error) { lastError=error; if(attempt===2) throw Error(entry.file+': '+lastError.message); }
        }
        const filename=source.pathname.split('/').pop();
        if(!/^[a-zA-Z0-9._-]+$/.test(filename) || !/^[a-f0-9-]+$/.test(entry.meta.asset_id)) throw Error('Invalid asset path');
        const url='/preserved-assets/'+entry.meta.asset_id+'/'+filename;
        const staged=join(temp,entry.meta.asset_id+'.png');
        await writeFile(staged,bytes);
        prepared.push({...entry,url,staged,sha256:hash(bytes),source:source.href});
        console.log('Downloaded '+filename+' ('+bytes.length+' bytes)');
      }
    }));
    // Do not change any pointer until every original has been retrieved and validated.
    for(const entry of prepared) {
      const target=join(root,'public',entry.url);
      await mkdir(dirname(target),{recursive:true});
      await copyFile(entry.staged,target);
      await writeFile(entry.file,JSON.stringify({...entry.meta,url:entry.url,source_url:entry.meta.source_url||entry.source,sha256:entry.sha256},null,2)+'\n');
    }
    console.log('Preserved '+prepared.length+' originals. Existing local assets were left unchanged.');
  } finally { await rm(temp,{recursive:true,force:true}); }
}
