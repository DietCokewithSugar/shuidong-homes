'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const code=name=>fs.readFileSync('src/'+name+'.js','utf8');
const {E,V,G,P,options}=Function('module',['config','economy','services'].map(code).join('\n')+
 '\nconst M=Market,E=Engine,V=Venture;let s;\n'+code('workshop')+
 '\nreturn {E,V:Venture,G:Growth,P:Platform,options(state,p){s=state;return jobOptions7(p)}}')({});
const copy=x=>JSON.parse(JSON.stringify(x));
function portfolio(seed,n){
 const s=V.start(seed,1);s.money=1e9;
 for(let i=0;i<n;i++){
  const p=V.search(s,0,0),x=V.search(s,1,0);
  a.ok(E.acquire(s,p.id,E.best(p),x.id))
 }
 return s
}
test('Preview is free, each of six renovation quotes matches actual payment, property net, portfolio net and saved receipt',()=>{
 for(let seed=1;seed<=40;seed++){
  const s=portfolio(seed,1),p=s.deals[0],start=copy(s);
  const jobs=options(s,p);a.deepEqual(s,start);
  for(const j of jobs){
   const run=copy(s),before=E.perSecond(run),cash=run.money;
   a.ok(E.upgrade(run,p.id,j.k));const after=E.bill(run.deals[0]);
   a.ok(Math.abs(before+j.inc-E.perSecond(run))<1e-8);a.equal(cash-run.money,j.u.cost);
   a.equal(j.bill.net,after.net);a.ok(j.diff>0);
   a.deepEqual(run.deals[0].jobs7,[{k:j.k,before:E.bill(p).net,after:after.net,cost:j.u.cost,per13:E.gain(s,j.diff)}]);
   const snapshot=copy(run);a.ok(!E.upgrade(run,p.id,j.k));a.deepEqual(run,snapshot);
   a.ok(P.valid(snapshot))
  }
 }
});
test('Applying a quoted upgrade deducts progressive overhead only from portfolio and keeps the exact tenant increase',()=>{
 const s=portfolio(9,2),p=s.deals[0],k=p.client.f;p.attrs[k]=58;
 s.deals[1].base=290000;
 const opt=options(s,p)[k];a.ok(opt.match);a.ok(opt.inc<opt.diff);a.ok(opt.inc>0);
 const before=E.perSecond(s),monthly=E.totals(s).net;a.ok(E.upgrade(s,p.id,k));a.ok(Math.abs(E.perSecond(s)-before-opt.inc)<1e-8);a.ok(E.totals(s).net-monthly<opt.diff);
 a.equal(E.bill(s.deals[0]).guest,opt.bill.guest)
});
test('A v6 apartment can add new work without inventing historic rent and survives reload with a full workshop',()=>{
 const s=portfolio(16,1),id=s.deals[0].id;
 a.ok(E.upgrade(s,id,0));delete s.deals[0].jobs7;a.ok(P.valid(copy(s)));
 a.ok(E.upgrade(s,id,1));a.ok(E.upgrade(s,id,2));a.ok(!E.upgrade(s,id,3));
 P.save(s);const p=P.load().deals[0];a.deepEqual(p.jobs7.map(x=>x.k),[1,2]);
 const bad=copy(s);bad.deals[0].jobs7[0].cost=-1;a.ok(!P.valid(bad));
 bad.deals[0].jobs7[0].cost=5;bad.deals[0].jobs7[0].k=5;a.ok(!P.valid(bad))
});
test('Loadouts maximize selected capped stat and use only collected items without spending or mutating the preview',()=>{
 for(let seed=1;seed<=15;seed++){
  const s=portfolio(seed,8);s.growth.xp=2020;G.tick(s);
  const before=copy(s),groups=[0,1,2].map(k=>s.growth.bag.filter(id=>G.roll(s,id).kind===k));
  const best=[0,0,0];for(const x of groups[0])for(const y of groups[1])for(const z of groups[2]){
   const r=G.boost({...s,growth:{...s.growth,worn:[x,y,z]}});
   r.total.forEach((v,i)=>best[i]=Math.max(best[i],v))
  }
  for(let i=0;i<3;i++){
   const run=copy(s);run.growth.worn=G.plan(s,i);
   a.equal(G.boost(run).total[i],best[i]);a.ok(P.valid(run));
   a.deepEqual(G.plan(run,i),run.growth.worn);a.deepEqual(s,before)
  }
 }
});
test('All 15 equipment variants and 6 renovation pieces are distinct finite 3D meshes within the mobile triangle budget',()=>{
 const props=Function('document',code('model')+'\n'+code('miniatures')+'\nreturn Props')({createElement:()=>({addEventListener(){}})});
 const set=new Set();
 for(let k=0;k<9;k++)for(let r=0;r<(k<3?5:1);r++){
  const {data}=props.create(k,r);a.ok(data.every(Number.isFinite));a.equal(data.length%18,0);a.ok(data.length<1400*18);
  const spans=[0,1,2].map(i=>data.filter((v,j)=>j%6===i));
  a.ok(spans.every(a=>Math.max(...a)-Math.min(...a)>.2));set.add(data.reduce((x,v,i)=>x+v*(i%27),0))
 }
 a.equal(set.size,21)
});
test('Dragging a visible front face follows the pointer in X and Y; pinch zoom and two-finger pan preserve direction',()=>{
 const src=code('district'),body=src.slice(src.indexOf(' function gesture('),src.indexOf(' const camera='));
 const bind=Function('clip','min','max','abs',body+';return gesture')((n,m,M)=>Math.max(m,Math.min(n,M)),Math.min,Math.max,Math.abs);
 for(const city of [true,false]){
  const el={setPointerCapture(){},addEventListener(){}},v={yaw:.62,pitch:.47,zoom:1,x:0,y:0};
  const point=(x,y,id=1)=>({pointerId:id,clientX:x,clientY:y});
  bind(el,v,()=>{},city?()=>{}:null);
  const front=()=>[-Math.sin(v.yaw-.62),Math.cos(v.yaw-.62)*Math.sin(v.pitch)];
  el.onpointerdown(point(0,0));const a0=front();el.onpointermove(point(20,0));a.ok(front()[0]>a0[0]);
  el.onpointermove(point(0,0));el.onpointermove(point(0,20));a.ok(front()[1]>a0[1]);
  el.onpointerdown(point(30,20,2));el.onpointermove(point(60,30,2));a.ok(v.zoom>1);
  if(city)a.ok(v.x>0&&v.y>0);
  el.onpointerup(point(60,30,2));el.onpointerup(point(0,20));
  if(city){v.move=true;const x=v.x,y=v.y;el.onpointerdown(point(0,0));el.onpointermove(point(-10,10));a.equal(v.x,x-10);a.equal(v.y,y+10)}
 }
});
