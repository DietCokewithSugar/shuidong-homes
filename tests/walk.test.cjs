'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs');
const C=require('../src/walk-clock.js'),E=require('../src/empire.js');
const load=name=>fs.readFileSync('src/'+name+'.js','utf8');
const [Mini,Q]=Function('WalkClock','document',load('model')+'\n'+load('quay')+'\nreturn [Mini,Quay]')(C,{createElement:()=>({addEventListener(){}})});
test('三天十二时段有晴雨、昼夜、灯会，切换和整圈回绕与步长无关',()=>{
 const book=C.clean(),t=C.clean();
 for(let i=0;i<12;i++){
  a.equal(book.slot,i);a.ok(C.sky(i).people>0);
  C.advance(book,44);a.equal(book.slot,i);C.advance(book,1)
 }
 a.deepEqual(book,C.clean());C.advance(t,612);C.advance(book,72);a.deepEqual(t,book);
 a.ok(C.sky(8).people>C.sky(0).people);a.ok(C.sky(1).rain);a.ok(C.sky(11).fest)
});
test('每张风物都可从任一时段找到下次出现时间，无需随机等待',()=>{
 a.equal(C.places.length,12);
 for(const p of C.places)for(let i=0;i<12;i++){
  const n=C.next(p.id,i);a.ok(p.when(C.sky(n)));
  for(let s=i;s%12!==n;s++)a.ok(!p.when(C.sky(s)));
  const b=C.clean({slot:i});
  if(!p.when(C.sky(i)))a.equal(C.shoot(b,p.id,50,true),false);
  b.slot=n;
  if(p.need)a.equal(C.shoot(b,p.id,p.need-1,true),false);
  a.ok(C.shoot(b,p.id,p.need,false).first);
  a.ok(C.shoot(b,p.id,p.need,true).improved);a.equal(b.marks[p.id],2);
  a.equal(C.shoot(b,p.id,p.need,false).first,false);a.equal(b.marks[p.id],2)
 }
});
test('收齐十二件后重拍不重复领奖，金印、租客能恢复，异常字段回退',()=>{
 const b=C.clean();
 for(const p of C.places){
  b.slot=C.next(p.id,b.slot);a.equal(C.shoot(b,p.id,5,true).total,p.id+1);
  a.equal(C.shoot(b,p.id,5,false).total,p.id+1)
 }
 b.guest=5;a.deepEqual(C.clean(JSON.parse(JSON.stringify(b))),b);
 a.deepEqual(C.clean({slot:99,marks:[-1,4,7],elapsed:Infinity,guest:5}),C.clean());
 a.equal(C.focus(475),.5);a.equal(C.focus(0),0);a.equal(C.focus(1900),0)
});
test('切时段、拍照不改变经营现金、租金、计时、持有费和抽取种子',()=>{
 const s=E.start(789);E.buy(s,0,0,3);E.advance(s,420);
 const snapshot=JSON.stringify(s),b=C.clean();
 for(let i=0;i<120;i++){
  C.advance(b,C.period);for(const p of C.places)C.shoot(b,p.id,E.count(s,0),true)
 }
 a.equal(JSON.stringify(s),snapshot);a.equal(b.marks[5],0);a.equal(b.marks[3],2)
});
test('水东街晴雨、节庆、三层展厅和所有模型均有有限坐标，活动层可独立重绘',()=>{
 const mesh=raw=>{a.ok(raw.length>0);a.equal(raw.length%18,0);a.ok(raw.every(Number.isFinite));return raw.length/18};
 for(const slot of [0,1,2,7,11]){
  const r={...C.clean(),marks:Array(12).fill(2),homes:5,e:C.sky(slot),guest:3,total:12};
  const raw=Q.street(r,false).raw;
  a.ok(mesh(Q.grade(raw,r.e))<70000);a.ok(mesh(Q.moving(r,5))<10000);
  if(!slot)for(let i=0;i<3;i++)mesh(Q.room(i,r))
 }
 for(const p of C.places){const m=new Mini.Mesh();Q.item(m,p.id,0,0,0);mesh(m.seal())}
});
