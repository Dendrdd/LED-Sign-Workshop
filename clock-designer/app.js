'use strict';
const $=id=>document.getElementById(id), names=['Weekday','Month','Date','Year','Hours','Minutes','Colon','AM / PM'];
const opts=[['use24','24-hour time'],['abbreviated','Month name'],['calendarBottom','Calendar below time'],['blink','Blink colon'],['slim','Slim digits'],['ampm','AM/PM marker'],['largeTime','Larger time']];
const stored=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const stash=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const clone=v=>JSON.parse(JSON.stringify(v)),labelSize=(w,h)=>w+' × '+h;
const inventory=stored('dendrdd.inventory.v03',{}),layouts=stored('dendrdd.layouts.v03',{}),designs=stored('dendrdd.designs.v03',{});
let currentStep=1,offlineMode=false,clockAcknowledged=false,helloAck=null,helloSeen=null;
const STEP_COLORS=["#8bbdff","#ffc36e","#c8a5ff","#79e19b","#74d9dc"];
function helloKey(){return link.connected&&designId===id()&&$("confirmSize").checked? id()+":"+c.width+"x"+c.height:null}
function helloVerified(){let key=helloKey();return !!key&&helloSeen===key&&helloAck===key}
function clearHello(){helloAck=helloSeen=null;$("helloResult").textContent=""}
let designId=stored('dendrdd.lastSelected.v04',null),registerTarget=null;
let c=stored('dendrdd.current.v03',defaults(64,20)),plan=null,busy=false,deviceInfo=null,iconPlan=null,scheduleAddress=null,original=[],timers=[],editIndex=-1,quickOff=null;
const capable=window.isSecureContext&&!!navigator.bluetooth?.requestDevice;
const link=new WebPanelLink(s=>{$('message').textContent=s;if(s==='Sign disconnected.'&&!busy&&!offlineMode&&currentStep>1&&currentStep!==5){clearHello();showWizard(1)}buttons()});
function optlist(select,values){select.replaceChildren(...values.map(v=>{let o=document.createElement('option');o.value=v;o.textContent=v;return o}))}
function button(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
function check(id,label,container){let l=document.createElement('label');l.className='check';let i=document.createElement('input');i.type='checkbox';i.id=id;l.append(i,document.createTextNode(label));container.append(l);return i}
const themeButtons={},formatButtons={};
for(let [k,label] of Object.entries(Product.THEME_LABELS)){let b=button(label,()=>{c=Product.theme(c,k);setControls()});b.setAttribute('aria-label','Color theme: '+label);let swatches=document.createElement('span');swatches.className='themeSwatches';swatches.setAttribute('aria-hidden','true');for(const color of [Product.THEMES[k][0],Product.THEMES[k][4]]){let dot=document.createElement('span');dot.style.backgroundColor=rgb(color);swatches.append(dot)}b.append(swatches);themeButtons[k]=b;$('themes').append(b)}
for(let [k,label] of Object.entries(Product.FORMAT_LABELS)){let b=button(label,()=>{try{c=Product.format(c,k);setControls()}catch(e){$('error').textContent=e.message}});b.setAttribute('aria-label','Clock format: '+label);formatButtons[k]=b;$('formats').append(b)}
const equalConfig=(a,b)=>a.width===b.width&&a.height===b.height&&JSON.stringify(a.fields)===JSON.stringify(b.fields)&&JSON.stringify(a.colors)===JSON.stringify(b.colors)&&opts.every(([k])=>a[k]===b[k]);
function refreshPresetSelection(){
 let t=null,f=null;for(const k of Object.keys(themeButtons))if(JSON.stringify(Product.theme(c,k).colors)===JSON.stringify(c.colors))t=k;
 for(const k of Object.keys(formatButtons))try{if(equalConfig(Product.format(c,k),c))f=k}catch{}
 $('themeTitle').textContent='Color themes · '+(t?Product.THEME_LABELS[t]:'Custom');
 $('formatTitle').textContent='Clock formats · '+(f?Product.FORMAT_LABELS[f]:'Custom');
 for(const [k,b] of Object.entries(themeButtons))b.setAttribute('aria-pressed',String(k===t));
 for(const [k,b] of Object.entries(formatButtons))b.setAttribute('aria-pressed',String(k===f));
}
names.slice(0,4).forEach((n,i)=>{check('field'+i,n,$('fields')).onchange=e=>{c.fields[i]=e.target.checked;render()}});
for(let [k,n] of opts)check(k,n,$('options')).onchange=e=>{c[k]=e.target.checked;render()};
for(let i=0;i<8;i++){let row=document.createElement('div');row.className='colorline';let l=document.createElement('label');l.textContent=names[i];l.htmlFor='color'+i;let s=document.createElement('select');s.id='color'+i;for(let [n,v] of Object.entries(PALETTE)){let o=document.createElement('option');o.value=v;o.textContent=n;s.append(o)}s.onchange=()=>{c.colors[i]=Number(s.value);render()};row.append(l,s);$('colors').append(row)}
function syncColors(){for(let i=0;i<8;i++){let s=$('color'+i),v=c.colors[i];if(![...s.options].some(o=>+o.value===v)){let o=document.createElement('option');o.value=v;o.textContent='#'+v.toString(16).toUpperCase();s.append(o)}s.value=v}}
function id(){return link.device?.id||null}function record(){return inventory[id()]}function signName(){return record()?.name||link.device?.name||'selected sign'}
function designRecord(){return inventory[designId]}
function designName(){return designRecord()?.name||(designId&&designId===id()?signName():null)}
function persist(){if(plan){layouts[c.width+'x'+c.height]=clone(c);if(designRecord()&&designRecord().size===c.width+'x'+c.height){designRecord().config=clone(c);stash('dendrdd.inventory.v03',inventory)}stash('dendrdd.layouts.v03',layouts)}stash('dendrdd.current.v03',c)}
function setControls(){$('size').value=c.width+'x'+c.height;c.fields.forEach((v,i)=>$('field'+i).checked=v);for(let [k] of opts)$(k).checked=c[k];syncColors();$('confirmText').textContent='My sign is physically '+labelSize(c.width,c.height)+' pixels.';render()}
function paintCanvas(canvas,p){let h=p.length,w=p[0].length;canvas.width=w;canvas.height=h;canvas.style.aspectRatio=w+' / '+h;let ctx=canvas.getContext('2d');ctx.fillStyle='#050806';ctx.fillRect(0,0,w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[y][x]){ctx.fillStyle=rgb(p[y][x]);ctx.fillRect(x,y,1,1)}}
function paint(){if(plan)paintCanvas($('screen'),plan.preview());else paintCanvas($('screen'),Array.from({length:c.height},()=>Array(c.width).fill(0)))}
function render(){clockAcknowledged=false;try{plan=new Plan(c);$('error').textContent=''}catch(e){plan=null;$('error').textContent=e.message}$('previewLabel').textContent='LIVE PREVIEW • '+labelSize(c.width,c.height);$('sizeStatus').textContent=(ORIGINAL_PROFILES.some(([w,h])=>w===c.width&&h===c.height)?(c.width===64&&c.height===16?'Existing profile; hardware test pending.':'Existing profile.'):('New catalog profile. Uploads enabled; physical hardware verification pending.'+(c.width===36&&c.height===12?' Whole Story omits the year to fit.':'')));$('confirmText').textContent='My sign is physically '+labelSize(c.width,c.height)+' pixels.';syncColors();refreshPresetSelection();paint();persist();buttons()}
function inventoryView(){
 let root=$('inventory');root.replaceChildren();
 for(const [key,r] of Object.entries(inventory).sort((a,b)=>a[1].name.localeCompare(b[1].name))){
  let item=document.createElement('div');item.className='saved-sign'+(key===designId?' selected':'');
  let p=document.createElement('p'),name=document.createElement('strong');name.textContent=r.name;p.append(name,document.createTextNode(' • '+r.size.replace('x',' × ')+(key===designId?' • Selected':'')));item.append(p);
  let actions=document.createElement('div');actions.className='buttons';
  actions.append(button('Select',()=>chooseSaved(key)),button('Rename',()=>openRegister(key)),button('Forget',()=>forgetSign(key)));item.append(actions);root.append(item)
 }
 if(!root.childElementCount)root.textContent='No registered signs yet. Connect and register your sign to save its name.';
 let n=designName();$('selectedSign').textContent=n?'Selected: '+n+(designRecord()?' · '+designRecord().size.replace('x',' × '):''):'Selected sign: none';
 $('designTarget').textContent=n?'Designing: '+n:'Designing an unnamed sign';
}
function selectDesign(key){
 designId=key;const r=designRecord();
 if(r){let [w,h]=r.size.split('x').map(Number);c=clone(r.config||defaults(w,h));if(c.width!==w||c.height!==h)c=defaults(w,h);stash('dendrdd.lastSelected.v04',key)}
 else stash('dendrdd.lastSelected.v04',null);
 $('confirmSize').checked=false;setControls();inventoryView();buttons()
}
async function chooseSaved(key){
 if(busy||!inventory[key])return;
 if(link.connected&&id()!==key){await run('Disconnecting before changing signs…',async()=>{await link.disconnect();info(null)});if(link.connected)return}
 selectDesign(key);$('message').textContent=link.connected?'Connected: '+signName():'Selected '+designName()+'. Choose & connect to that same physical sign before uploading.'
}
async function forgetSign(key){
 if(busy||!inventory[key]||!confirm('Forget '+inventory[key].name+'? This removes its locally saved name, size and design; the physical sign is unchanged.'))return;
 if(link.connected&&id()===key)await run('Disconnecting…',async()=>{await link.disconnect();info(null)});
 if(link.connected&&id()===key)return;delete inventory[key];stash('dendrdd.inventory.v03',inventory);
 if(designId===key){designId=null;stash('dendrdd.lastSelected.v04',null);$('confirmSize').checked=false}
 inventoryView();buttons()
}
function openRegister(key){
 if(busy||!key||!inventory[key]&&(!link.connected||id()!==key))return;
 registerTarget=key;$('signName').value=inventory[key]?.name||signName();
 optlist($('signSize'),PROFILES.map(([w,h])=>w+'x'+h));$('signSize').value=inventory[key]?.size||c.width+'x'+c.height;
 $('registerError').textContent='';$('registerDialog').showModal()
}
$('cancelRegister').onclick=()=>$('registerDialog').close();
$('saveRegister').onclick=()=>{
 let key=registerTarget,n=$('signName').value.trim(),size=$('signSize').value;
 if(!key||busy||!inventory[key]&&(!link.connected||id()!==key))return;
 if(!n||n.length>80){$('registerError').textContent='Enter a sign name (1–80 characters).';return}
 let [w,h]=size.split('x').map(Number),cfg=key===designId&&c.width===w&&c.height===h?clone(c):inventory[key]?.size===size?clone(inventory[key].config||defaults(w,h)):defaults(w,h);
 inventory[key]={name:n,size,config:cfg};stash('dendrdd.inventory.v03',inventory);
 if(key===designId||link.connected&&id()===key){selectDesign(key);$('confirmSize').checked=link.connected&&id()===key}
 $('registerDialog').close();inventoryView();buttons()
}
function buttons(){if(!link.connected||helloAck&&helloAck!==helloKey())clearHello();let active=link.connected&&!busy&&designId===id(),confirmed=$('confirmSize').checked&&(record()?.size===undefined||record().size===c.width+'x'+c.height);$('connect').disabled=busy||!capable||link.connected;$('disconnect').disabled=!link.device;$('disconnect').textContent=busy?'Cancel connection / transfer':'Disconnect and choose another sign';$('working').hidden=!busy;$('send').disabled=!active||!confirmed||!helloVerified()||!plan;const mismatch=!!record()?.size&&record().size!==c.width+'x'+c.height;let see=active&&confirmed&&helloAck&&helloAck===helloKey()&&!helloVerified();let off=active&&deviceInfo?.power===0; $('identify').disabled=!active||mismatch||off;$('identify').hidden=!active||mismatch||off||!!see||helloVerified();$('setupPower').hidden=!off;$('setupPower').disabled=!active;$('helloSeen').disabled=!see;$('helloSeen').hidden=!see&&!helloVerified();$('helloSeen').textContent=helloVerified()?'✓ Sign confirmed':'Yes, I see HELLO 👋 — choose my clock';$('helloRetry').hidden=!see;$('helloRetry').disabled=!see;$('helloGate').hidden=!link.connected;for(let id of ['register','on','off','setBrightness','setOrientation','sync','refresh','schedule','scheduleTop'])$(id).disabled=!active;$('sendIcon').disabled=!active||!confirmed||!iconPlan;$('size').disabled=busy;$('confirmSize').disabled=busy;$('device').textContent=link.connected?signName()+' • '+(record()?.size||'Unregistered'):'No sign connected.';for(let b of $('inventory').querySelectorAll('button'))b.disabled=busy;updateWizard()}
function info(d){deviceInfo=d;$('powerStatus').textContent='Power: '+(d?.power===1?'ON':d?.power===0?'OFF':'Unknown')+' • Brightness: '+(d?.brightness??'?');if(d){$('brightness').value=d.brightness;if(d.orientation!==null)$('orientation').value=d.orientation}}
async function run(label,fn){if(busy)return false;busy=true;buttons();$('message').textContent=label;try{await fn();return true}catch(e){$('message').textContent='Stopped: '+e.message;return false}finally{busy=false;if(!link.connected&&!offlineMode&&currentStep>1&&currentStep!==5)showWizard(1);buttons()}}
function remember(){let k=id();if(!k||k!==designId)return;inventory[k]={name:record()?.name||link.device.name||'LED sign',size:c.width+'x'+c.height,config:clone(c)};stash('dendrdd.inventory.v03',inventory);stash('dendrdd.lastSelected.v04',k);inventoryView()}
$('size').onchange=()=>{let [w,h]=$('size').value.split('x').map(Number);c=clone(layouts[w+'x'+h]||defaults(w,h));$('confirmSize').checked=false;setControls()};$('confirmSize').onchange=()=>{if(!$('confirmSize').checked)clearHello();buttons()};
$('reset').onclick=()=>{c=defaults(c.width,c.height);setControls()};
$('saveDesign').onclick=()=>{if(!plan)return;let n=prompt('Save design name',c.width+'x'+c.height+' clock');if(!n?.trim())return;if(designs[n]&&!confirm('Replace saved design?'))return;designs[n]=clone(c);stash('dendrdd.designs.v03',designs)};
$('loadDesign').onclick=()=>{let all=Object.keys(designs);let n=prompt('Enter saved design name:\n'+all.join('\n'));if(n&&designs[n]){c=clone(designs[n]);$('confirmSize').checked=false;setControls()}};
$('browserHelp').textContent=capable?'Choose your own sign from the Bluetooth device picker.':'Preview mode. Web Bluetooth requires a compatible browser and secure context.';
$('identifyAuto').checked=stored('dendrdd.identify.v03',false);$('identifyAuto').onchange=()=>stash('dendrdd.identify.v03',$('identifyAuto').checked);
$('connect').onclick=async()=>{if(busy)return;clearHello();busy=true;buttons();try{let raw=await link.connect(navigator.bluetooth);info({power:raw[1]<=1?raw[1]:null,brightness:raw[2],orientation:raw[3]<=3?raw[3]:null});selectDesign(id());$('confirmSize').checked=false;offlineMode=false;clockAcknowledged=false;$('message').textContent='Connected: '+signName()+'. Check the size and send the required HELLO test.';showWizard(2)}catch(e){$('message').textContent='Connection failed: '+e.message}finally{busy=false;buttons()}};
$('disconnect').onclick=async()=>{if(busy&&!confirm('Cancel the current transfer? The sign may have an incomplete display.'))return;await link.disconnect();info(null);clearHello();$('confirmSize').checked=false;offlineMode=false;showWizard(1);$('message').textContent='Disconnected. Find your sign to reconnect or try without a sign.';buttons()};
$('register').onclick=()=>{if(link.connected)openRegister(id())};
$('send').onclick=()=>{if(currentStep!==4||$('send').disabled||!confirm('Replace display on '+signName()+' with this '+labelSize(c.width,c.height)+' clock?'))return;remember();clockAcknowledged=false;run('Uploading clock…',async()=>{const result=await link.upload(plan);$('message').textContent=result;$('sendResult').textContent=result;clockAcknowledged=true;showWizard(5)})};
$('identify').onclick=()=>{if($('identify').disabled||!confirm('Is '+signName()+' physically '+labelSize(c.width,c.height)+' LED pixels? Sending HELLO and the waving hand replaces its display.'))return;clearHello();$('confirmSize').checked=true;const key=helloKey();remember();run('Sending HELLO…',async()=>{const result=await link.upload(Product.identify(c.width,c.height),true);if(key&&key===helloKey()){helloAck=key;$('helloResult').textContent='Look at your sign. Tap Yes if you see HELLO and the waving hand.'}$('message').textContent=result})};
$('helloRetry').onclick=()=>$('identify').onclick();$('setupPower').onclick=()=>run('Turning sign on…',async()=>{info(await link.changeControl(5,1));$('message').textContent='Sign is on. Send HELLO now.'});
$('helloSeen').onclick=()=>{if(!$('helloSeen').disabled&&helloAck&&helloAck===helloKey()){helloSeen=helloAck;showWizard(3);buttons()}};
for(let [key,op,value] of [['on',5,()=>1],['off',5,()=>0],['setBrightness',4,()=>+$('brightness').value],['setOrientation',12,()=>+$('orientation').value]])$(key).onclick=()=>run('Changing sign setting…',async()=>{info(await link.changeControl(op,value()));$('message').textContent='Setting confirmed.'});
$('sync').onclick=()=>run('Synchronizing clock…',async()=>{await link.synchronize();$('message').textContent='Sign clock synchronized.'});$('refresh').onclick=()=>run('Reading status…',async()=>{info(await link.readInfo());$('message').textContent='Status refreshed.'});
function labelTimer(t){let [e,h,m,r,p]=t,days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];return (e?'Enabled':'Disabled')+' • '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+' • '+(p?'ON':'OFF')+' • '+(r===0?'Once':r===127?'Every day':r===31?'Weekdays':r===96?'Weekends':days.filter((_,i)=>r&(1<<i)).join(' '))}
function timerCap(){return Math.max(4,original.length)}function showTimers(){let root=$('timerList');root.replaceChildren();timers.forEach((t,i)=>{let div=document.createElement('div');div.className='timer';let p=document.createElement('p');p.textContent=labelTimer(t);let row=document.createElement('div');row.className='buttons';row.append(button('Edit',()=>openTimer(i)),button('Delete',()=>{timers.splice(i,1);showTimers()}));div.append(p,row);root.append(div)});$('timerCount').textContent=timers.length+' / '+timerCap()+' timer entries';$('saveTimers').disabled=JSON.stringify(original)===JSON.stringify(timers)}
async function openSchedule(){if(!link.connected)return;await run('Reading existing timers…',async()=>{original=await link.readTimers();timers=clone(original);scheduleAddress=id();quickOff=null;$('timerTarget').textContent=signName();$('timerError').textContent='';showTimers();$('scheduleDialog').showModal();$('message').textContent='Timers read from sign.'})}
$('scheduleTop').onclick=$('schedule').onclick=openSchedule;
$('closeSchedule').onclick=()=>$('scheduleDialog').close();$('undoTimers').onclick=()=>{timers=clone(original);quickOff=null;showTimers()};
for(let i=0;i<7;i++)check('day'+i,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],$('days'));
function openTimer(i){if(i<0&&timers.length>=timerCap()){$('timerError').textContent='No free timer entries.';return}editIndex=i;let t=i<0?[1,22,0,127,0,0]:timers[i];$('timerTime').value=String(t[1]).padStart(2,'0')+':'+String(t[2]).padStart(2,'0');$('timerEnabled').checked=!!t[0];$('timerOn').checked=!!t[4];for(let d=0;d<7;d++)$('day'+d).checked=!!(t[3]&(1<<d));$('editError').textContent='';$('timerEdit').showModal()}
function hhmm(v){if(!/^\d\d:\d\d$/.test(v))throw Error('Choose a time.');return v.split(':').map(Number)}
$('addTimer').onclick=()=>openTimer(-1);$('cancelTimer').onclick=()=>$('timerEdit').close();
$('applyTimer').onclick=()=>{try{let [h,m]=hhmm($('timerTime').value),mask=0;for(let d=0;d<7;d++)if($('day'+d).checked)mask|=1<<d;let t=Product.timer(+$('timerEnabled').checked,h,m,mask,+$('timerOn').checked,editIndex<0?0:timers[editIndex][5]);if(editIndex<0)timers.push(t);else timers[editIndex]=t;$('timerEdit').close();showTimers()}catch(e){$('editError').textContent=e.message}};
$('pair').onclick=()=>{$('pairError').textContent='';$('pairDialog').showModal()};$('closePair').onclick=()=>$('pairDialog').close();
$('applyPair').onclick=()=>{try{let a=hhmm($('pairOn').value),b=hhmm($('pairOff').value),r=+$('pairRepeat').value;timers=Product.validateTimers([...timers,Product.timer(1,...a,r,1),Product.timer(1,...b,r,0)],timerCap());$('pairDialog').close();showTimers()}catch(e){$('pairError').textContent=e.message}};
$('quickTest').onclick=()=>{try{let now=new Date(),t=Product.quickTest(now);timers=Product.validateTimers([...timers,...t],timerCap());quickOff=new Date(now.getTime()+120000);quickOff.setSeconds(0,0);showTimers();$('timerError').textContent='Save promptly, before the OFF time.'}catch(e){$('timerError').textContent=e.message}};
$('saveTimers').onclick=async()=>{try{Product.validateTimers(timers,timerCap());if(quickOff&&quickOff-Date.now()<30000)throw Error('Quick test is too close to OFF time. Undo and add it again.');if(!link.connected||id()!==scheduleAddress)throw Error('Selected sign disconnected or changed. Reopen scheduling.');if(!confirm('Write '+timers.length+' timer entries to '+signName()+' and synchronize its clock?'))return;let data=clone(timers),old=clone(original);$('scheduleDialog').close();await run('Verifying and writing timers…',async()=>{await link.saveTimers(old,data);$('message').textContent='Timers saved and read back from sign.'})}catch(e){$('timerError').textContent=e.message}};
for(let [key,values] of [['iconName',Object.keys(Product.ICONS)],['iconPlace',Product.PLACEMENTS],['iconSize',Product.SIZES],['iconColor',Object.keys(Product.ICON_COLORS)]])optlist($(key),values);
function iconUpdate(){try{iconPlan=new Product.IconPlan(c,$('iconName').value,$('iconPlace').value,$('iconSize').value,$('iconColor').value);paintCanvas($('iconCanvas'),iconPlan.preview());$('iconError').textContent=''}catch(e){iconPlan=null;$('iconError').textContent=e.message;paintCanvas($('iconCanvas'),Array.from({length:c.height},()=>Array(c.width).fill(0)))}buttons()}
$('iconName').onchange=()=>{$('iconColor').value=Product.DEFAULT_COLORS[$('iconName').value];iconUpdate()};for(let id of ['iconPlace','iconSize','iconColor'])$(id).onchange=iconUpdate;
$('iconSize').value='Medium';$('iconColor').value=Product.DEFAULT_COLORS[$('iconName').value];$('openIcons').onclick=()=>{iconUpdate();$('iconsDialog').showModal()};$('closeIcons').onclick=()=>$('iconsDialog').close();
$('sendIcon').onclick=()=>{if($('sendIcon').disabled||!confirm('Replace display on '+signName()+' with this icon?'))return;let p=iconPlan;remember();$('iconsDialog').close();run('Uploading icon…',async()=>{$('message').textContent=await link.upload(p,!p.clock)})};

const STEP_NAMES=['Find sign','Check size & say HELLO','Choose clock','Preview & start','Enjoy your clock'];
function showWizard(n){
 currentStep=Math.max(1,Math.min(5,n));
 for(let i=1;i<=5;i++)$('page'+i).hidden=i!==currentStep;
 if(currentStep===3)$('designPreviewSlot').append($('previewBlock'));else if(currentStep===4)$('reviewPreviewSlot').append($('previewBlock'));
 $('stepReadout').textContent='Step '+currentStep+' of 5 · '+STEP_NAMES[currentStep-1];
 $('stepProgress').value=currentStep;$('stepProgress').style.accentColor=STEP_COLORS[currentStep-1];$('stepReadout').style.color=STEP_COLORS[currentStep-1];
 updateWizard();
 if(window.scrollTo)window.scrollTo({top:0,behavior:'auto'});
}
function updateWizard(){
 const active=link.connected&&designId===id();
 const confirmed=$('confirmSize').checked&&(!record()?.size||record().size===c.width+'x'+c.height);
 $('connectionBadge').textContent=busy?'Working — you can cancel':active?'Connected: '+signName():offlineMode?'Offline preview':'Not connected';
 $('connectionBadge').style.color=active&&!busy?'var(--accent)':'var(--muted)';
 $('back').disabled=busy;$('back').hidden=currentStep===1;
 $('forward').hidden=currentStep===5||(currentStep===4&&active)||(currentStep===2&&active&&!helloVerified());
 $('forward').disabled=busy||currentStep===1&&!active&&!offlineMode||currentStep===2&&(active?(!confirmed||!helloVerified()):!offlineMode)||currentStep===3&&(!plan||active&&!helloVerified());
 $('forward').textContent=currentStep===1?'Check sign size ›':currentStep===2?'Choose my clock ›':currentStep===3?'Preview clock ›':'Finish offline preview ›';
 $('offline').disabled=busy||active;$('correctRegistration').disabled=!active||busy;$('correctRegistration').hidden=!active||!record()?.size||record().size===c.width+'x'+c.height;$('returnRegular').disabled=busy;$('finishDisconnect').disabled=busy||!link.device;
 $('another').disabled=busy;
 $('uploadNotice').textContent=active?(confirmed?'Sending replaces the current display and synchronizes the clock.':'Return to Step 2 to confirm the physical panel size.'):'Offline preview only. Go back to Step 1 and connect a sign before sending.';
 $('reviewSummary').textContent=[labelSize(c.width,c.height)+' pixels · '+(c.use24?'24-hour':'12-hour')+' time · '+(c.slim?'Slim block':'Bold block'),$('themeTitle').textContent,$('formatTitle').textContent,active?'Target: '+signName():'No physical sign connected'].join(String.fromCharCode(10));
 $('finishResult').textContent=clockAcknowledged?'✓ The sign acknowledged the clock program. Verify it on the physical sign.':'Preview complete. No successful clock upload was confirmed.';
}
$('correctRegistration').onclick=()=>{if(link.connected)openRegister(id())};
$('offline').onclick=()=>{if(busy||link.connected)return;offlineMode=true;clockAcknowledged=false;showWizard(2)};
$('back').onclick=()=>{if(!busy)showWizard(currentStep-1)};
$('forward').onclick=()=>{if(!$('forward').disabled)showWizard(currentStep+1)};
$('finishDisconnect').onclick=()=>$('disconnect').onclick();
$('another').onclick=()=>{if(!busy){clockAcknowledged=false;showWizard(1)}};
$('returnRegular').onclick=async()=>{if(busy)return;if(!confirm('Disconnect Bluetooth and return to your regular sign app? This does not restore an overwritten display. Open CoolLED1248 and resend your previous program.'))return;if(link.device)await $('disconnect').onclick();offlineMode=false;showWizard(1);$('message').textContent='Open CoolLED1248 and resend your preferred display.'};

if(!PROFILES.some(([w,h])=>w===c.width&&h===c.height))c=defaults(64,20);
if(designId&&inventory[designId])selectDesign(designId);else{designId=null;setControls();inventoryView()}setInterval(()=>{paint();if($('iconsDialog').open&&iconPlan)paintCanvas($('iconCanvas'),iconPlan.preview())},1000);


showWizard(1);
