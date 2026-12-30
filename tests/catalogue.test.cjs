const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire'),Cloud=require('../src/cloud-save'),fs=require('node:fs'),path=require('node:path');
function city(kind,c){
 const s=E.start(1047,1670111000000);
 s.runs=s.frontier=5;
 while(s.offices.length<=c){
  const last=s.offices.length-1;
  s.earned=s.offices[last].earned=s.money=E.price(s,last,9)*300;
  for(let i=0;i<10;i++)assert(E.buy(s,last,i));
  assert(E.open(s,last+1));
 }
 s.city=c;
 if(kind==='pre35'||kind==='classic'||kind==='v14')delete s.curve;
 if(kind==='classic'||kind==='v14'){delete s.frontier;delete s.mapSeed}
 if(kind==='v35')s.curve=35;
 if(kind==='v14'){
  s.version=14;s.album=s.album.slice(0,10);
  for (const o of s.offices){delete o.cycles;delete o.opened;o.work=0}
 }
 assert(E.valid(s));return s
}
for(const kind of ['v14','classic','pre35','v35','v37']){
 test(kind+' 六城本城零收入、读档、云恢复与越级购买',()=>{
  for(let c=0;c<6;c++){
   const s=city(kind,c),prev=JSON.parse(JSON.stringify(s));
   assert.equal(s.offices[c].earned,0);
   const a=E.migrate(prev);
   assert.equal(a.money,s.money);assert.equal(a.runs,s.runs);assert.equal(a.lifetime,s.lifetime);
   assert.equal(E.maxType(a,c),9);assert.equal(E.maxType(a,c+1),-1);
   assert.equal(E.progress(a,c).next,Infinity);
   const copy=Cloud.decode(Cloud.pack(a,{marks:Array(12).fill(0)},E.valid),E.valid).state;
   for(const t of [9,4,2]){
    const b=structuredClone(copy),fee=E.price(b,c,t);
    b.money=fee*.5;const pre=structuredClone(b);
    assert.equal(E.buy(b,c,t),null);assert.deepEqual(b,pre);
    b.money=fee;assert(E.buy(b,c,t));assert.equal(b.money,0);
    assert.equal(b.offices[c].earned,0);assert.equal(E.types(b,c),1);
    assert.equal(E.buy(b,c+1,0),null);
    const after=E.migrate(JSON.parse(JSON.stringify(b)));
    assert(E.valid(after));assert.equal(after.offices[c].h[t].n,1);
    assert.equal(E.maxType(after,c),9)
   }
  }
 })
}
test('房产列表、目标、图鉴和公司入口不展示累计解锁条件',()=>{
 const ui=fs.readFileSync(path.join(__dirname,'../src/studio.js'),'utf8');
 assert.doesNotMatch(ui,/本城累计租金|tierDue|nextHouse|nextHome|逐档解锁|收租到 |累计收租.*解锁公司|E\.progress\(/);
 assert.match(ui,/tab==='houses'/);assert.ok(E.maxType(E.start(19),0)===9)
});
