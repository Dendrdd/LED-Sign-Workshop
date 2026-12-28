const assert=require('node:assert/strict'),C=require('./model.js'),P=require('./product.js'),fs=require('node:fs');
assert.equal(C.PROFILES.length,22);
assert.equal(new Set(C.PROFILES.map(p=>p.join('x'))).size,22);
const expected=C.PROFILES.map(p=>p.join('x')).sort();
assert.deepEqual([...fs.readFileSync('index.html','utf8').matchAll(/<option value="(\d+x\d+)"/g)].map(m=>m[1]).sort(),expected);
let clocks=0,icons=0,identifies=0,maxProgram=0,maxPackets=0;
function packetsCheck(program){
  assert(program.length>0);const parts=C.packets(program,61);maxProgram=Math.max(maxProgram,program.length);maxPackets=Math.max(maxPackets,parts.length);
  let chunks=[];for(let i=0;i<parts.length;i++){assert(parts[i].length<=61);let a=new C.Decoder().feed(parts[i])[0];assert.equal(a[0],3);assert.equal(a[6]*256+a[7],i);chunks.push(a.slice(10,-1));}
  assert.deepEqual(Buffer.concat(chunks.map(a=>Buffer.from(a))),Buffer.from(C.literals(program)));
}
for(const [w,h] of C.PROFILES){
  const c=C.defaults(w,h);
  for(const f of Object.keys(P.FORMATS))for(const t of Object.keys(P.THEMES)){
    const p=new C.Plan(P.theme(P.format(c,f),t));const a=p.preview(new Date(2026,11,31,23,59,0)),b=p.preview(new Date(2027,0,1,0,0,0));
    assert.equal(a.length,h);assert(a.every(row=>row.length===w));assert.notDeepEqual(a,b); assert(a.flat().some(Boolean));packetsCheck(p.program());clocks++;
  }
  for(const name of Object.keys(P.ICONS))for(const size of P.SIZES){let p=new P.IconPlan(c,name,P.PLACEMENTS[0],size);const px=p.preview();assert(px.flat().some(Boolean));assert(px.length===h&&px[0].length===w);packetsCheck(p.program());icons++;}
  packetsCheck(P.identify(w,h).program());identifies++;
}
console.log('PASS:',clocks,'clock preset/theme programs;',icons,'centered icon programs;',identifies,'identification programs; max program',maxProgram,'bytes;',maxPackets,'BLE packets.');
