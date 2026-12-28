'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const expected=['36x12','48x12','32x16','64x16','96x16','144x16','192x16','64x20','48x24','64x24','96x24','144x24','192x24','240x24','288x24','64x32','96x32','128x32','160x32','192x32','224x32','256x32'];
assert.deepEqual([...html.matchAll(/<option value="(\d+x\d+)"/g)].map(x=>x[1]),expected);
class Elem{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.value='';this.checked=false;this.disabled=false;this.dataset={};this.events={};this.style={setProperty(){},removeProperty(){}};this.classes=new Set();this.classList={add:(c)=>this.classes.add(c),remove:c=>this.classes.delete(c),toggle:(c,b)=>{b?this.classes.add(c):this.classes.delete(c)},contains:c=>this.classes.has(c)};this._text='';}
 set innerHTML(x){this.children=[];if(x.includes('Saved signs on this phone')){const o=new Elem('option');o.value='';o.textContent='Saved signs on this phone';this.children.push(o);}this.value=''}
 get innerHTML(){return ''}
 set textContent(v){this._text=String(v)}
 get textContent(){return this._text}
 setAttribute(){}
 appendChild(e){this.children.push(e)}
 addEventListener(k,v){this.events[k]=v}
 querySelectorAll(){return []}
 getContext(){return {fillRect(){},fillStyle:'',imageSmoothingEnabled:false}}
 toBlob(cb){cb(new Blob([JSON.stringify([this.width,this.height])],{type:'image/png'}))}
 click(){if(this.onclick)this.onclick()}
}
function launch(state=new Map()){
 const els={};
 for(const x of html.matchAll(/<([a-z0-9]+)\b[^>]*?\bid="([^"]+)"/g))els[x[2]]=new Elem(x[1]);
 Object.assign(els.words,{value:''});Object.assign(els.fontSize,{value:'auto'});Object.assign(els.centerText,{checked:true});Object.assign(els.textColorMode,{value:'single'});Object.assign(els.scale,{value:'16'});Object.assign(els.duration,{value:'500'});Object.assign(els.textX,{value:'0'});Object.assign(els.textY,{value:'0'});
 const doc={getElementById:id=>els[id],createElement:t=>new Elem(t),documentElement:new Elem(),querySelectorAll:s=>s==='#draw,#erase,#fill'?[els.draw,els.erase,els.fill]:s==='.swatch'?els.palette.children:[]};
 const downloads=[],alerts=[];
 const ctx=vm.createContext({document:doc,window:{matchMedia:()=>({matches:false}),addEventListener(){},confirm:()=>true},localStorage:{getItem:k=>state.get(k)||null,setItem:(k,v)=>state.set(k,v),removeItem:k=>state.delete(k)},Blob,URL:{createObjectURL:b=>{downloads.push(b);return 'blob:test'},revokeObjectURL(){}},alert:m=>alerts.push(m),console,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){}});
 const run=s=>vm.runInContext(s,ctx);run(source);
 return {els,run,downloads,alerts,state};
}
function choose(app,size){app.els.deviceSize.value=size;app.els.deviceSize.events.change({target:app.els.deviceSize})}
(async()=>{
 const out=path.join(__dirname,'test-exports');fs.mkdirSync(out,{recursive:true});let app=launch();
 assert.deepEqual(Array.from(app.run('PANEL_SIZES')),expected);assert.equal(app.els.deviceSize.value,'32x16');
 for(const size of expected){
   const [w,h]=size.split('x').map(Number);choose(app,size);
   // Nontrivial colored data exercises 9-to-12-bit LZW transitions, including large panels.
   app.run("frames=[Array.from({length:W*H},(_,i)=>'#'+(((i*1103515245+12345)>>>8)&0xffffff).toString(16).padStart(6,'0')),Array.from({length:W*H},(_,i)=>i%2?'#ffffff':'#000000')];durations=[500,750];active=0;drawGrid()");
   assert.equal(app.els.grid.children.length,w*h);
   app.els.exportPng.click();assert.deepEqual(JSON.parse(await app.downloads.at(-1).text()),[w,h]);
   app.els.exportGif.click();const b=Buffer.from(await app.downloads.at(-1).arrayBuffer());assert.equal(b.readUInt16LE(6),w);assert.equal(b.readUInt16LE(8),h);
   fs.writeFileSync(path.join(out,size+'.gif'),b);
 }
 console.log('PASS: all 22 panel selectors, grid sizes and native PNG canvas dimensions; GIFs generated and headers checked.');
 // Save a favorite with dimensions, restore after simulated reload, switch sizes and reopen.
 choose(app,'36x12');app.els.projectName.value='Maddie';app.els.saveFavorite.click();let saved=JSON.parse(app.state.get('ledWorkshopLibrary'));assert.equal(saved.Maddie.width,36);assert.equal(saved.Maddie.height,12);assert.equal(saved.Maddie.favorite,true);
 app.els.projectName.value='Other';app.els.saveLibrary.click();assert.equal(app.els.projectLibrary.children[1].value,'Maddie');assert.match(app.els.projectLibrary.children[1].textContent,/★ Maddie · 36 × 12/);
 choose(app,'288x24');app=launch(app.state);assert.equal(app.els.deviceSize.value,'288x24');
 app.els.projectLibrary.value='Maddie';app.els.projectLibrary.onchange();assert.match(app.els.toggleFavorite.textContent,/Remove/);app.els.openLibrary.click();assert.equal(app.els.deviceSize.value,'36x12');assert.equal(app.els.grid.children.length,432);assert.equal(app.els.projectName.value,'Maddie');assert.equal(app.state.get('ledWorkshopPanelSize'),'36x12');
 app.els.saveLibrary.click();assert.equal(JSON.parse(app.state.get('ledWorkshopLibrary')).Maddie.favorite,true);
 app.els.toggleFavorite.click();assert.equal(JSON.parse(app.state.get('ledWorkshopLibrary')).Maddie.favorite,false);app.els.toggleFavorite.click();assert.equal(JSON.parse(app.state.get('ledWorkshopLibrary')).Maddie.favorite,true);
 // Existing saved entries remain readable and star-able without data loss.
 const legacy=new Map([['ledWorkshop32x16Library',JSON.stringify({Old:{width:32,height:16,frames:[Array(512).fill('#ff0000')],durations:[500]}})]]);
 const old=launch(legacy);old.els.projectLibrary.value='Old';old.els.projectLibrary.onchange();old.els.toggleFavorite.click();const migrated=JSON.parse(legacy.get('ledWorkshopLibrary'));assert.equal(migrated.Old.favorite,true);assert.equal(migrated.Old.frames[0][0],'#ff0000');assert(!legacy.has('ledWorkshop32x16Library'));
 console.log('PASS: favorite save, ordering, dimensions remembered on reload and restored per favorite, favorite preservation/toggle, legacy library migration.');
})().catch(e=>{console.error(e);process.exit(1)});
