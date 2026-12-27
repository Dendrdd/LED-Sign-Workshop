// Browser BLE transport. Only the selected device is accessed. Every command
// must receive the exact protocol acknowledgement before another write.
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const hex=b=>Array.from(b,v=>v.toString(16).padStart(2,'0')).join(' ');
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function timeout(p,ms,message){let id;return Promise.race([p,new Promise((_,reject)=>{id=setTimeout(()=>reject(Error(message)),ms);})]).finally(()=>clearTimeout(id));}
class WebPanelLink{
constructor(status=()=>{}){this.status=status;this.device=null;this.channel=null;this.decoder=new Decoder();this.inbox=[];this.pending=null;this.verified=false;}
get connected(){return Boolean(this.verified&&this.channel&&this.device?.gatt?.connected);}
onData(event){const value=event.target.value;const data=new Uint8Array(value.buffer,value.byteOffset,value.byteLength);for(const msg of this.decoder.feed(data)){if(this.pending){const p=this.pending;this.pending=null;p.resolve(msg);}else this.inbox.push(msg);}}
onGone(){this.verified=false;this.channel=null;if(this.pending){const p=this.pending;this.pending=null;p.reject(Error('Sign disconnected.'));}this.status('Sign disconnected.');}
next(){if(this.inbox.length)return Promise.resolve(this.inbox.shift());return new Promise((resolve,reject)=>{this.pending={resolve,reject};});}
async request(data,expected,index=null){if(!this.channel||!this.device?.gatt?.connected)throw Error('Sign disconnected.');this.inbox=[];const deadline=Date.now()+6500;await timeout(this.channel.writeValueWithoutResponse?this.channel.writeValueWithoutResponse(data):this.channel.writeValue(data),6000,'Bluetooth write timed out.');try{while(Date.now()<deadline){const msg=await timeout(this.next(),Math.max(1,deadline-Date.now()),'No acknowledgement from sign (command '+expected.toString(16)+').');if(msg[0]!==expected)continue;if(index!==null){if(msg.length!==5||msg[1]!==0)throw Error('Unexpected data acknowledgement: '+hex(msg));const got=msg[2]*256+msg[3];if(got<index)continue;if(got!==index||msg[4]!==0)throw Error('Data rejected: '+hex(msg));}return msg;}throw Error('No acknowledgement from sign.');}finally{this.pending=null;}}
async connect(bluetooth){
if(this.device)this.disconnect();
// This call must occur immediately from an explicit button press.
this.device=await bluetooth.requestDevice({filters:[{services:[SERVICE]},{namePrefix:'CoolLED'},{namePrefix:'iLedClock'},{namePrefix:'Jotu'},{namePrefix:'JOTU'}],optionalServices:[SERVICE]});
this.decoder.reset();this.inbox=[];this.gone=()=>this.onGone();this.device.addEventListener('gattserverdisconnected',this.gone);
try{this.status('Connecting to '+(this.device.name||'selected sign')+'…');const server=await timeout(this.device.gatt.connect(),20000,'Bluetooth connection timed out.');const service=await timeout(server.getPrimaryService(SERVICE),8000,'CoolLED service was not found.');this.channel=await timeout(service.getCharacteristic(CHANNEL),8000,'CoolLED channel was not found.');
if(!this.channel.properties.writeWithoutResponse||!this.channel.properties.notify)throw Error('Sign does not support the required Bluetooth operations.');this.listener=e=>this.onData(e);this.channel.addEventListener('characteristicvaluechanged',this.listener);await timeout(this.channel.startNotifications(),8000,'Could not enable sign notifications.');
const info=await this.request(query(),31);if(info.length<4)throw Error('Unexpected sign information reply.');
this.verified=true;this.status('Connected: '+(this.device.name||'selected sign')+'. Confirm its pixel size.');return info;
}catch(e){await this.disconnect();throw e;}}
async disconnect(){const d=this.device,ch=this.channel;this.verified=false;this.channel=null;this.device=null;if(this.pending){this.pending.reject(Error('Sign disconnected.'));this.pending=null;}if(ch&&this.listener)ch.removeEventListener('characteristicvaluechanged',this.listener);if(d){if(this.gone)d.removeEventListener('gattserverdisconnected',this.gone);try{if(d.gatt.connected)d.gatt.disconnect();}catch{}}this.decoder.reset();this.inbox=[];}
async upload(plan,identification=false){if(!this.connected)throw Error('Connect to your sign first.');const program=plan.program(),chunks=packets(program,61);
try{if(!identification){this.status('Setting the internal clock…');if(!equal(await this.request(syncTime(),9),bytes(9,0)))throw Error('Clock synchronization rejected.');await wait(100);}this.status('Starting display upload…');let ack=await this.request(announce(program),2);if(equal(ack,bytes(2,1)))return 'This clock is already stored. Check the sign.';if(!equal(ack,bytes(2,0)))throw Error('Program start rejected.');for(let i=0;i<chunks.length;i++){await wait(85);this.status('Sending packet '+(i+1)+' of '+chunks.length+'…');await this.request(chunks[i],3,i);}return identification?'Display uploaded. Check the physical sign.':'Clock uploaded! Check the physical sign.';}catch(e){await this.disconnect();throw e;}}
async readInfo(){const msg=await this.request(query(),31);if(msg.length<4)throw Error('Unexpected device information.');return {power:msg[1]<=1?msg[1]:null,brightness:msg[2],orientation:msg[3]<=3?msg[3]:null};}
async changeControl(op,value){if(!this.connected)throw Error('Connect to sign first.');const ack=await this.request(Product.control(op,value),op);if(op!==5&&!equal(ack,bytes(op,value)))throw Error('Unexpected setting acknowledgement.');const actual=await this.readInfo();const key={5:'power',4:'brightness',12:'orientation'}[op];if(actual[key]!==value)throw Error('Requested setting not confirmed.');return actual;}
async synchronize(){if(!equal(await this.request(syncTime(),9),bytes(9,0)))throw Error('Clock synchronization rejected.');}
async readTimers(){return Product.parseTimers(await this.request(Product.timerQuery(),11));}
async saveTimers(original,updated){Product.validateTimers(updated,Math.max(4,original.length));if(JSON.stringify(await this.readTimers())!==JSON.stringify(original))throw Error('Existing timers changed; read them again.');await this.synchronize();if(!equal(await this.request(Product.timerCommand(updated),10),bytes(10,0)))throw Error('Timer update rejected.');if(JSON.stringify(await this.readTimers())!==JSON.stringify(updated))throw Error('Timer readback differs.');}
}
