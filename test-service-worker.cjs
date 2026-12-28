const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const events={},deleted=[],added=[],put=[],methods={claimed:0,skipped:0},root='https://example.test/LED-Sign-Workshop/';
const entries=new Map([[root+'index.html',new Response('offline index')]]);
const cache={addAll:async v=>added.push(...v),put:async(k,r)=>put.push([k,await r.text()]),match:async k=>entries.get(k)};
const ctx=vm.createContext({URL,Response,Promise,self:{location:{href:root+'sw.js'},addEventListener:(name,fn)=>events[name]=fn,skipWaiting:async()=>methods.skipped++,clients:{claim:async()=>methods.claimed++}},caches:{open:async()=>cache,keys:async()=>['led-sign-workshop-v13','led-sign-workshop-v14','clock-designer-cache'],delete:async key=>deleted.push(key)},fetch:async r=>{if(r.offline)throw Error('offline');return new Response('fresh')}});
vm.runInContext(fs.readFileSync(__dirname+'/sw.js','utf8'),ctx);
(async()=>{
 for(const name of ['install','activate']){let p;events[name]({waitUntil:x=>p=x});await p;}
 assert.equal(methods.claimed,1);assert.equal(methods.skipped,1);assert.deepEqual(deleted,['led-sign-workshop-v13']);assert(added.includes('./index.html'));
 function dispatch(url,offline=false){let p;events.fetch({request:{url,offline,method:'GET',mode:'navigate'},respondWith:x=>p=x});return p}
 assert.equal(dispatch(root+'clock-designer/'),undefined);
 assert.equal(dispatch(root+'clock-designer/model.js'),undefined);
 let response=await dispatch(root+'index.html');assert.equal(await response.text(),'fresh');assert.deepEqual(put,[[root+'index.html','fresh']]);
 response=await dispatch(root+'index.html',true);assert.equal(await response.text(),'offline index');
 console.log('PASS: Workshop cache update, network-first refreshed assets, offline fallback, no interception or cache deletion for Clock Designer.');
})().catch(e=>{console.error(e);process.exit(1)});
