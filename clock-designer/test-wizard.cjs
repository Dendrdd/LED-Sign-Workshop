const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.value='';this.checked=false;this.disabled=false;this.open=false;this._text=''}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els;this._text=''}
 get childElementCount(){return this.children.length}
 get options(){return this.children}
 set textContent(s){this._text=String(s);this.children=[]}
 get textContent(){return this._text+this.children.map(e=>typeof e==='string'?e:e.textContent).join('')}
 setAttribute(k,v){this.attrs[k]=v}
 getAttribute(k){return this.attrs[k]}
 querySelectorAll(tag){return this.children.flatMap(c=>typeof c==='string'?[]:[...(c.tagName===tag?[c]:[]),...c.querySelectorAll(tag)])}
 showModal(){this.open=true} close(){this.open=false}
 getContext(){return {fillRect(){},fillStyle:''}}
}
const state=new Map([['dendrdd.inventory.v03',JSON.stringify({a:{name:'Bedroom',size:'32x16'},b:{name:'Living Room',size:'64x20'}})],['dendrdd.lastSelected.v04',JSON.stringify('a')]]);
function launch(){
 const el={};for(const m of fs.readFileSync('index.html','utf8').matchAll(/<([a-z0-9]+)\b[^>]*?\bid="([^"]+)"/g))el[m[2]]=new El(m[1]);
 const search=(e,id)=>e.id===id?e:e.children.map(ch=>typeof ch==='string'?null:search(ch,id)).find(Boolean);
 const document={getElementById:id=>el[id]||Object.values(el).map(e=>search(e,id)).find(Boolean),createElement:t=>new El(t),createTextNode:t=>t};const ctx=vm.createContext({document,window:{isSecureContext:false},navigator:{},localStorage:{getItem:k=>state.get(k)||null,setItem:(k,v)=>state.set(k,v)},setInterval:()=>0,setTimeout,clearTimeout,confirm:()=>true,prompt:()=>null,console,TextEncoder,TextDecoder});
 for(const file of ['model.js','product.js','link.js','app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
 return {el,get:code=>vm.runInContext(code,ctx)}
}
(async()=>{
 let {el,get}=launch();
 assert.equal(el.page1.hidden,false);
 assert.equal(el.page2.hidden,true);
 assert(el.forward.disabled);
 el.offline.onclick();assert.equal(el.page2.hidden,false);assert.equal(el.forward.disabled,false);
 el.size.value='32x16';el.size.onchange();
 el.forward.onclick();assert.equal(el.page3.hidden,false);assert.equal(el.page2.hidden,true);
 el.forward.onclick();assert.equal(el.page4.hidden,false);assert(el.send.disabled);
 el.forward.onclick();assert.equal(el.page5.hidden,false);assert.match(el.finishResult.textContent,/No successful/);
 el.another.onclick();assert.equal(el.page1.hidden,false);
 get("link.device={id:'mock',name:'Bedroom',gatt:{connected:true}};link.channel={};link.verified=true;selectDesign('mock');offlineMode=false;showWizard(2)");
 assert(el.forward.disabled);assert(!el.identify.disabled);assert(el.helloSeen.disabled);
 get("deviceInfo={power:0};buttons()");assert(el.identify.disabled);assert(!el.setupPower.hidden);assert(!el.setupPower.disabled);
 get("link.changeControl=async()=>({power:1,brightness:40,orientation:0})");el.setupPower.onclick();await new Promise(r=>setTimeout(r,0));assert(!el.identify.disabled);assert(el.setupPower.hidden);
 
 get("link.upload=async()=>{throw Error('HELLO rejected')}");el.identify.onclick();await new Promise(r=>setTimeout(r,0));assert(el.forward.disabled);assert(el.helloSeen.disabled);
 get("link.upload=async()=> 'Display uploaded'");el.identify.onclick();await new Promise(r=>setTimeout(r,0));assert(el.forward.disabled);assert(!el.helloSeen.disabled);el.helloSeen.onclick();assert(!el.page3.hidden);assert(!el.forward.disabled);
 el.forward.onclick();assert.equal(el.page4.hidden,false);assert(!el.send.disabled);
 get("link.upload=async()=>{throw Error('mock rejected')}");
 el.send.onclick();await new Promise(r=>setTimeout(r,0));assert.equal(el.page4.hidden,false);assert.match(el.message.textContent,/Stopped: mock rejected/);
 get("link.upload=async()=> 'Clock uploaded! Check the physical sign.'");
 el.send.onclick();await new Promise(r=>setTimeout(r,0));assert.equal(el.page5.hidden,false);assert.match(el.finishResult.textContent,/acknowledged/);
 // Size changes invalidate the confirmation, and a disconnected sign cannot send.
 el.another.onclick();get("showWizard(2)");el.size.value='64x20';el.size.onchange();
 assert(el.forward.disabled);assert(el.send.disabled);
 get("link.verified=false;buttons()");assert(el.send.disabled);
 get("link.device={id:'mock2',name:'Other',gatt:{connected:true}};link.channel={};link.verified=true;selectDesign('mock2');showWizard(2)");assert(el.helloSeen.disabled);assert(!el.identify.disabled);
 get("link.upload=async()=>{link.verified=false;link.device=null;throw Error('lost connection')}");el.identify.onclick();await new Promise(r=>setTimeout(r,0));assert(!el.page1.hidden);assert(el.send.disabled);
 get("link.device={id:'mock3',name:'Other',gatt:{connected:true}};link.channel={};link.verified=true;selectDesign('mock3');showWizard(2);link.onGone()");assert(!el.page1.hidden);assert(el.send.disabled);
 console.log('PASS: one-action size/HELLO, power-on recovery, ACK + visual confirmation, automatic design transition, offline preview, changed size and lost connection recover safely.');
})().catch(e=>{console.error(e);process.exit(1)})
