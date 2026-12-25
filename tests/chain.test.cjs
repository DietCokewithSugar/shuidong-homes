const fs=require('node:fs'),test=require('node:test'),a=require('node:assert/strict');
const {Engine:E,Chain:C,Office:O,Venture:V,CITY,P}=Function('module',
 ['config','economy','services'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+
 '\nreturn {...module.exports,P:Platform}')({exports:{}});
const near=(n,m)=>a.ok(Math.abs(n-m)<Math.max(1e-5,Math.abs(n)*1e-10),n+' vs '+m);
function lease(s){
 const p=V.search(s,0,0),x=V.search(s,1,0);
 a.ok(E.acquire(s,p.id,E.best(p),x.id))
}
function established(){
 const s=V.start(191,0);s.money=s.peak=1e12;
 lease(s);lease(s);E.elapse(s,60);
 for(let c=0;c<4;c++){
  s.city=c;
  for(let i=0;i<3;i++){
   const p=V.search(s,2,0);a.ok(E.acquire(s,p.id,E.best(p)))
  }
 }
 a.ok(P.valid(s));return s
}
test('开业补贴、手动带看和自动带看分开结算，预览准确，连点及读档不得重领',()=>{
 const s=V.start(493,0);
 a.equal(E.perSecond(s),1);a.equal(E.showHome(s),0);E.elapse(s,67);
 a.equal(s.earned,0);a.equal(s.money,18867);a.equal(s.month,0);
 const p=V.search(s,0,0),x=V.search(s,1,0);
 const projected=E.gain(s,E.bill(V.assign({...p,mode:E.best(p)},x)).net);
 a.ok(E.acquire(s,p.id,E.best(p),x.id));near(E.perSecond(s),1+projected);
 const cash=s.money,fee=E.showHome(s);a.ok(fee>0);near(s.money,cash+fee);
 a.equal(E.showHome(structuredClone(s)),0);E.elapse(s,20);a.equal(E.showHome(s),fee);
 s.money=100000;lease(s);lease(s);lease(s);a.ok(O.buy(s,0));
 const old=E.perSecond(s),gain=E.gain(s,0,10,2);a.ok(O.buy(s,1));
 near(old+gain,E.perSecond(s));near(E.elapse(s,30),30*E.perSecond(s));a.equal(E.showHome(s),0)
});
test('城市顺序、开店限制、费用、等级校验和路线收益',()=>{
 a.deepEqual(CITY.map(c=>[c.name,c.tier]),[['惠州','一般城市'],['北京','一线城市'],['曼哈顿','世界级城市'],['马尔代夫','超级度假城市']]);
 const s=V.start(50,0);a.ok(!C.buy(s,0,0));lease(s);lease(s);E.elapse(s,60);
 s.money=2e7;const p=V.search(s,2,0);a.ok(E.acquire(s,p.id,E.best(p)));
 a.ok(!C.buy(s,1,0));s.money=19999;a.ok(!C.buy(s,0,0));a.equal(s.money,19999);
 s.money=1e6;const q=C.quote(s,0,3),old=E.perSecond(s);
 a.ok(C.buy(s,0,0,3));a.equal(s.money,1e6-q.cost);near(old+q.inc,E.perSecond(s));
 a.ok(!C.buy(s,0,0));a.ok(!C.toggle(s,0));a.ok(!C.link(s,0,1));
 E.remove(s,p.id);a.ok(!C.buy(s,0,3));near(C.rate(s),q.inc);
 const b=established();
 a.ok(C.buy(b,0,0,3)&&C.buy(b,1,0));a.ok(C.link(b,0,1));
 near(C.rate(b),Math.round((180*9+2500)*1.12));
 const before=C.rate(b),inc=C.quote(b,1).inc;
 a.ok(C.buy(b,1,1));near(C.rate(b),before+inc);near(C.rate(b),Math.round((180*9+7500)*1.24));
 for(const patch of [{auto:0},{pair:[1,1]},{pair:[0,3]},{levels:[7,1,0,0]}]){
  a.ok(!P.valid({...b,chain:{...b.chain,...patch}}))
 }
});
test('托管、培训和找房同期开启，逐秒与整段离线结算一致，账单领取一次，传承重置联营',()=>{
 const s=established();
 for(let i=0;i<3;i++){a.ok(C.buy(s,i,0));a.ok(O.buy(s,i))}
 a.ok(C.link(s,0,1));a.ok(O.order(s,3));a.ok(O.toggle(s));a.ok(C.toggle(s,0));
 s.money=O.floor;
 const b=structuredClone(s);for(let i=0;i<1200;i++)E.elapse(b,1);
 const receipt=O.settle(s,1200000);a.ok(receipt.report);a.ok(P.valid(s));
 a.equal(s.envelope.bought,5);a.equal(s.envelope.found,3);a.equal(s.envelope.trained,9);
 a.equal(C.levels(s)[0],6);a.equal(s.chain.auto,null);a.equal(O.branch(s),null);
 a.ok(O.collect(s)>0);a.equal(O.collect(s),null);
 near(s.money,b.money);near(s.earned,b.earned);near(s.sideIncome,b.sideIncome);
 const fresh=O.branch(s);a.ok(fresh&&P.valid(fresh));a.equal(C.rate(fresh),0);a.equal(E.perSecond(fresh),1)
});
test('从常规开局到每秒一亿，全程用经营收入，四城加速只改变工期',()=>{
 const s=V.start(985,0);
 function wait(n){
  a.ok(E.perSecond(s)>0);
  while(n>s.money){
   a.ok(s.time<86400);
   E.elapse(s,Math.min(3600,Math.ceil((n-s.money)/E.perSecond(s))))
  }
 }
 function home(own){
  wait(V.fee(s,own?2:0,0)+V.fee(s,1,0));
  const p=V.search(s,own?2:0,0),x=own?null:V.search(s,1,0);
  wait(E.ask(s,p));a.ok(E.acquire(s,p.id,E.best(p),x?.id));
  while(E.claim(s)){}
 }
 function expand(c,level){
  while(C.levels(s)[c]<level){
   const q=C.quote(s,c);
   wait(q.cost);a.ok(C.buy(s,c,q.k));a.ok(P.valid(s))
  }
 }
 for(let i=0;i<4;i++){home(false);if(i===1||i===3){wait(O.next(s).cost);a.ok(O.buy(s,O.state(s).level))}}
 E.elapse(s,60);
 for(let c=0;c<4;c++){
  wait(CITY[c].open);s.city=c;
  if(c)home(false);else home(true);
  expand(c,3);
  if(c){a.ok(C.link(s,c-1,c));home(false);home(true)}
  expand(c,c===3?5:6)
 }
 a.ok(!C.buy(s,3,5));a.ok(E.builder(s)&&E.express(s));
 wait(E.plan(s,3,0).cost);a.ok(E.begin(s,0));
 const job=s.jobs[0],rate=E.perSecond(s),time=E.tickCost(s),month=s.month;
 near(E.elapse(s,287),rate*287);a.ok(!E.deliver(s,job.id,6));
 E.elapse(s,1);near(s.month-month,288/time);
 a.ok(P.valid(s)&&E.deliver(s,job.id,6));expand(3,6);
 a.ok(E.perSecond(s)>1e8);
 const before=s.money,per=E.perSecond(s);
 O.settle(s,24*3600*1000);near(s.envelope.pending,per*57600);
 O.collect(s);near(s.money,before+per*57600);a.ok(P.valid(s))
});
test('托管不越过开启时的报价，即使期间解锁了下一档',()=>{
 const s=established();
 for(const c of [0,1,2])a.ok(C.buy(s,c,0));
 const p=s.deals.find(h=>h.c===2);
 a.ok(E.remove(s,p.id));
 const before=s.money,q=C.budget(s,2);
 a.equal(q.qty,2);a.ok(C.toggle(s,2));a.ok(P.valid(s));
 s.city=2;lease(s);
 const money=s.money;
 E.elapse(s,1);
 a.equal(C.levels(s)[2],3);a.equal(s.chain.auto,null);a.ok(P.valid(s));
 near(s.money,money-q.cost+E.perSecond(s));a.ok(s.money<before)
});
