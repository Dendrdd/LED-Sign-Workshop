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
 assert.equal(el.themes.children.length,18);assert.equal(el.formats.children.length,12);
 assert.match(el.designTarget.textContent,/Bedroom/);assert.equal(el.size.value,'32x16');assert(el.send.disabled);
 const honey=el.themes.children.find(b=>b.textContent==='Honey Bee'),date=el.formats.children.find(b=>b.textContent==='Date Keeper');
 honey.onclick();date.onclick();assert.equal(honey.getAttribute('aria-pressed'),'true');assert.equal(date.getAttribute('aria-pressed'),'true');
 await get("chooseSaved('b')");assert.match(el.designTarget.textContent,/Living Room/);assert.equal(el.size.value,'64x20');
 get("openRegister('b')");el.signName.value='Patio';el.saveRegister.onclick();assert.match(el.designTarget.textContent,/Patio/);
 ({el,get}=launch());assert.match(el.designTarget.textContent,/Patio/);
 await get("chooseSaved('a')");assert.match(el.designTarget.textContent,/Bedroom/);assert.equal(el.themes.children.find(b=>b.textContent==='Honey Bee').getAttribute('aria-pressed'),'true');assert.equal(el.formats.children.find(b=>b.textContent==='Date Keeper').getAttribute('aria-pressed'),'true');
 await get("forgetSign('b')");assert.equal(Object.keys(JSON.parse(state.get('dendrdd.inventory.v03'))).length,1);assert(el.send.disabled);
 // Simulate a connected registered sign and verify all 22 sizes can upload.
 get("link.device={id:'a',name:'CoolLEDUX',gatt:{connected:true}};link.channel={};link.verified=true;link.upload=async()=> 'HELLO received';");
 for(const [w,h] of get('PROFILES')){
   get("openRegister('a')");
   assert.equal(el.signSize.children.length,22);
   el.signSize.value=w+'x'+h;el.saveRegister.onclick();
   assert.equal(el.size.value,w+'x'+h);
   assert.equal(el.send.disabled,true,'clock before identification '+w+'x'+h);
   el.identify.onclick();await new Promise(r=>setTimeout(r,0));assert(el.send.disabled);assert(!el.helloSeen.disabled);el.helloSeen.onclick();
   assert.equal(el.send.disabled,false,'clock after identification '+w+'x'+h);
   assert.equal(el.identify.disabled,false,'identify '+w+'x'+h);
   el.iconName.value=get("Object.keys(Product.ICONS)[0]");el.iconPlace.value=get("Product.PLACEMENTS[0]");el.iconColor.value=get("Product.DEFAULT_COLORS[Object.keys(Product.ICONS)[0]]");
   el.openIcons.onclick();assert.equal(el.sendIcon.disabled,false,'icon '+w+'x'+h);el.closeIcons.onclick();
   assert(el.confirmSize.checked);
 }
 console.log('PASS: all 22 profiles register and enable clock, identification and icon uploads on a simulated connected sign.');
 console.log('PASS: 18 visible theme and 12 format elements; highlight, offline selection/rename/forget, active name/size and design persistence after reload; upload disabled offline.');
})().catch(e=>{console.error(e);process.exit(1)})
