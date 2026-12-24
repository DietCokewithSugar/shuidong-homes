const test=require('node:test'),assert=require('node:assert/strict');
const {Engine:E,Venture:V,Office:O,Growth:G,P}=Function('module',['config','economy','services'].map(n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn {...module.exports,P:Platform}')({exports:{}})
function sample(n=8,seed=816){
 const s=V.start(seed,0);s.money=s.peak=300000;
 for(let i=0;i<n;i++){
  const p=V.search(s,0,0),x=V.search(s,1,0);
  if(!E.acquire(s,p.id,E.best(p),x.id))throw Error('签约'+i);while(E.claim(s)){}
 }
 return s
}
function staffed(n=4){
 const s=sample(n);assert.ok(O.buy(s,0));assert.ok(O.buy(s,1));return s
}
test('旧档可读。首单隐藏门店，二套后只开放第一档，不能越级或重复扣款',()=>{
 const single=sample(1);assert.ok(P.valid(single));assert.ok(!O.open(single)&&!O.buy(single,0));
 const s=sample(2),net=E.totals(s).net,cash=s.money;
 assert.ok(!s.office&&O.open(s)&&!O.order(s,1));
 assert.ok(!O.buy(s,1)&&O.buy(s,0)&&!O.buy(s,0)&&!O.buy(s,1));
 assert.equal(s.money,cash-1200);assert.equal(E.totals(s).net,net+Math.round(net*.05));
 assert.equal(E.elapse(s,8),E.totals(s).net);assert.ok(P.valid(s))
});
test('管家仅找房找人。三组委托逐组扣费，跨结算与分段在线结果一致',()=>{
 const s=staffed(),cash=s.money,paid=s.biz.paid;
 assert.ok(!O.order(s,2)&&O.order(s,3)&&!O.order(s,1)&&P.valid(s));assert.equal(s.money,cash);
 const copy=structuredClone(s);
 E.sync(s,44999);assert.equal(s.biz.paid,paid);E.sync(s,45000);
 assert.equal(s.office.found,1);assert.equal(s.biz.paid,paid+180);
 E.sync(s,135000);E.sync(copy,135000);
 assert.equal(s.office.task,null);assert.equal(s.office.found,3);assert.equal(s.biz.paid,paid+540);
 assert.equal(s.deals.length,4);assert.equal(V.idle(s).length,3);assert.equal(s.offers[0].length,3);
 assert.deepEqual(s.offers,copy.offers);assert.deepEqual(s.biz,copy.biz);
 assert.ok(Math.abs(copy.money-s.money)<.0001&&P.valid(s));
 E.sync(s,9999999);assert.equal(s.biz.paid,paid+540)
});
test('派单后可以停止，手动补满、没钱或交还全部房产时整组停单',()=>{
 for(const reason of ['full','poor','sold','stop']){
  const s=staffed();assert.ok(O.order(s,3));
  E.elapse(s,44.999);
  if(reason==='full')for(let i=0;i<12;i++)assert.ok(V.search(s,1,0));
  if(reason==='poor')s.money=0;
  if(reason==='sold')s.deals=[];
  if(reason==='stop')assert.ok(O.stop(s)&&!O.stop(s));
  const paid=s.biz.paid,seed=s.seed;E.elapse(s,1);
  assert.equal(s.biz.paid,paid);assert.equal(s.office.task,null);assert.equal(s.seed,seed);
  assert.equal(s.offers[0].length,0);assert.equal(s.office.notice,reason==='stop'?0:2)
 }
});
test('委托只在下单城市交付，期间换城不会改价或切走当前视图',()=>{
 const s=staffed();assert.ok(O.order(s,1));s.city=1;E.elapse(s,45);
 assert.equal(s.city,1);assert.equal(s.offers[0].length,1);assert.equal(s.offers[1].length,0);
 assert.equal(V.idle(s,0).length,1);assert.equal(V.idle(s).length,0)
});
test('非法委托、错误计时和超限星级均拒绝加载，沙盘不能开新店',()=>{
 const s=staffed();O.order(s,3);
 for(const p of [{delay:0},{delay:-3},{delay:46},{left:0},{price:1},{period:20},{qty:44},{c:99}]){
  const a=structuredClone(s);Object.assign(a.office.task,p);assert.equal(P.valid(a),false)
 }
 s.office.stars=6;assert.equal(P.valid(s),false);s.office.stars=1;s.trial=true;
 O.stop(s);assert.ok(P.valid(s)&&!O.open(s)&&!O.order(s,1)&&!O.branch(s))
});
test('传承需要门店三级、八套峰值和三万净租。重开不继承旧合约与委托',()=>{
 const s=staffed(8);assert.ok(!O.branch(s)&&O.buy(s,2)&&!O.branch(s));
 E.elapse(s,180);assert.ok(O.ready(s)&&O.order(s,1));
 const old=structuredClone(s);const a=O.branch(s);
 assert.deepEqual(s,old);assert.ok(P.valid(a)&&!O.ready(a));
 assert.equal(a.money,24800);assert.equal(a.earned,0);assert.equal(a.office.task,null);
 assert.equal(a.signed+a.deals.length+a.biz.record+a.jobs.length+a.biz.people.length,0);
 assert.deepEqual(a.growth,s.growth);assert.deepEqual(a.types,s.types);
 assert.deepEqual(Object.keys(a.folio.best),Object.keys(s.folio.best));
 assert.equal(O.rate(a),25);
 const p=V.search(a,0,0),x=V.search(a,1,0);assert.ok(E.acquire(a,p.id,E.best(p),x.id));
 assert.equal(E.totals(a).dividend,Math.round(E.totals(a).before*.25));assert.ok(P.valid(a));
 s.office.stars=5;assert.ok(!O.branch(s));assert.equal(O.percent(4,5),149)
});
test('不同渠道都能签两单开小店，升级不影响已有抽卡概率或推进随机数',()=>{
 for(let j=0;j<3;j++)for(let i=0;i<40;i++){
  const s=V.start(953+i*117,0);
  for(let z=0;z<2;z++){
   const [p,x]=[0,1].map(k=>V.search(s,k,j)||V.search(s,k,0));
   if(s.money<E.ask(s,p))E.elapse(s,120);
   assert.ok(E.acquire(s,p.id,E.best(p),x.id));while(E.claim(s)){}
  }
  E.elapse(s,60);const seed=s.seed,net=E.totals(s).net,weights=V.weights(s,j,0);
  assert.ok(O.buy(s,0));assert.equal(seed,s.seed);assert.deepEqual(weights,V.weights(s,j,0));
  assert.equal(E.totals(s).net-net,Math.round(net*.05));assert.ok(P.valid(s))
 }
})
test('十五格徽章各有独立的立体网格且符合小屏渲染预算',()=>{
 const code=n=>require('node:fs').readFileSync('src/'+n+'.js','utf8');
 const props=Function('document',code('model')+'\n'+code('miniatures')+'\nreturn Props')({createElement:()=>({addEventListener(){}})});
 const unique=new Set();
 G.milestones.forEach((_,i)=>{
  const {data}=props.create(9,i);
  assert.ok(data.length>0&&data.length<1400*18&&data.length%18===0&&data.every(Number.isFinite));
  unique.add(data.reduce((s,v,i)=>s+v*(i%27),0))
 });
 assert.equal(unique.size,15)
})
