'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const C=require('../src/walk-clock.js'),E=require('../src/empire.js');
const load=name=>fs.readFileSync('src/'+name+'.js','utf8');
const Q=Function('WalkClock','document',load('model')+'\n'+load('quay')+'\nreturn Quay')(C,{createElement:()=>({addEventListener(){}})});
test('十二时段含晴雨、昼夜、灯会，第三天后回到早市',()=>{
 for(let i=0;i<12;i++){
  a.ok(C.sky(i).people>0);a.deepEqual(C.sky(i),C.sky(i+12))
 }
 a.ok(C.sky(8).people>C.sky(0).people);a.ok(C.sky(1).rain);a.ok(C.sky(11).fest)
});
test('每张风物都可从任一时段找到下次出现时间，无需随机等待',()=>{
 a.equal(C.places.length,12);
 for(const p of C.places)for(let i=0;i<12;i++){
  const n=C.next(p.id,i);a.ok(p.when(C.sky(n)));
  for(let s=i;s%12!==n;s++)a.ok(!p.when(C.sky(s)));
  const b=C.clean({slot:i});
  if(!p.when(C.sky(i)))a.equal(C.shoot(b,p.id,50),false);
  b.slot=n;
  if(p.need)a.equal(C.shoot(b,p.id,p.need-1),false);
  a.ok(C.shoot(b,p.id,p.need));a.equal(b.marks[p.id],2)
 }
});
test('十二处风物可重拍，旧册记录能恢复，异常字段回退',()=>{
 const b=C.clean();
 for(const p of C.places){
  b.slot=C.next(p.id,b.slot);a.ok(C.shoot(b,p.id,5));a.ok(C.shoot(b,p.id,5))
 }
 a.deepEqual(b.marks,Array(12).fill(2));
 b.guest=5;a.deepEqual(C.clean(JSON.parse(JSON.stringify(b))),b);
 a.deepEqual(C.clean({slot:99,marks:[-1,4,7],elapsed:Infinity,guest:5}),C.clean());
});
test('纯景观时钟和取景判定不结算红包或改变经营状态',()=>{
 const s=E.start(789);E.buy(s,0,0,3);E.advance(s,420);
 const snapshot=JSON.stringify(s),b=C.clean();
 for(b.slot=0;b.slot<12;b.slot++){
  for(const p of C.places)C.shoot(b,p.id,E.count(s,0))
 }
 a.equal(JSON.stringify(s),snapshot);a.equal(b.marks[5],0);a.equal(b.marks[3],2)
});
test('水东街晴雨、节庆、取景模型均有有限坐标，活动层可独立重绘',()=>{
 const mesh=raw=>{a.ok(raw.length>0);a.equal(raw.length%18,0);a.ok(raw.every(Number.isFinite));return raw.length/18};
 for(const slot of [0,1,2,7,11]){
  const r={...C.clean(),marks:Array(12).fill(2),homes:5,e:C.sky(slot),guest:3,total:12};
  const raw=Q.street(r).raw;
  a.ok(mesh(Q.grade(raw,r.e))<70000);a.ok(mesh(Q.moving(r,5))<10000);
 }
});
