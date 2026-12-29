const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js');
const start=(seed=1926)=>E.start(seed,0);
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),a+' != '+b);
function reload(s){
 const copy=JSON.parse(JSON.stringify(s));
 assert.ok(E.valid(copy),'存档应能重新载入');
 return copy
}
function finance(s,c,t,n){
 s.money=E.quote(s,c,t,n);
 const result=E.buy(s,c,t,n);assert.ok(result);assert.equal(s.money,0);return result
}
function permit(s,c){
 const last=s.offices[c-1];
 s.time=Math.max(s.time,last.opened+E.interval);
 last.earned=Math.max(last.earned,E.opening(s,c).need);
 s.earned=Math.max(s.earned,last.earned)
}
function developed(){
 const s=start();
 finance(s,0,0,E.step(0));
 s.money=s.earned=Math.max(E.goal(s),10*E.fees[2]);permit(s,1);
 assert.ok(E.open(s,1));
 return s
}
function managed(){
 const s=developed();
 E.buy(s,1,0,E.agentNeed[1]-1);
 E.advance(s,1+Math.ceil(E.progress(s,1).next/E.local(s,1)));
 assert.ok(E.buy(s,1,1));
 for(let c=0;c<2;c++){
  assert.ok(E.hire(s,c));
  assert.ok(E.assign(s,c,{target:c,budget:c?80:35,on:true,reserve:0}))
 }
 return s
}

test('首次找房即出租，未解锁、超额和余额不足都不会扣款或推进随机序列',()=>{
 const s=start(),initial=structuredClone(s);
 assert.equal(E.owned(s),0);assert.equal(E.rate(s),0);assert.equal(E.maxType(s),0);
 assert.ok(!E.hire(s,0)&&!E.expand(s,0)&&!E.improve(s,0,0));
 for(const args of [[1,0],[-1,0],[0,-1],[0,1],[0,.5],[0,0,0],[0,0,1.5],[0,0,101]]){
  assert.equal(E.buy(s,...args),null)
 }
 for(const t of [0,-1,NaN,Infinity])E.advance(s,t);
 assert.deepEqual(s,initial);
 const p=E.price(s,0,0),a=E.buy(s,0,0);
 assert.equal(a.best.q,0);assert.equal(a.cost,p);assert.equal(s.money,initial.money-p);
 assert.equal(E.owned(s),1);assert.ok(a.gain>0);near(E.rate(s),a.gain);
 const before=s.money;
 E.advance(s,2.25);near(s.earned,2.25*a.gain);near(s.money,before+s.earned);
 s.money=E.quote(s,0,0,3)-.01;
 const current=structuredClone(s);assert.equal(E.buy(s,0,0,3),null);assert.deepEqual(s,current)
});

test('各房型独立涨价、收入达到门槛时解锁，买房花费不会降低已解锁档位',()=>{
 const s=start();
 for(let t=0;t<E.names.length;t++){
  if(t){
   s.earned=E.unlock[t]-1;
   assert.equal(E.maxType(s),t-1);assert.equal(E.buy(s,0,t),null)
  }
  s.earned=E.unlock[t];assert.equal(E.maxType(s),t);
  const prices=E.names.map((_,i)=>E.price(s,0,i));
  finance(s,0,t,1);assert.equal(E.maxType(s),t);
  for(let i=0;i<prices.length;i++){
   const now=E.price(s,0,i);
   if(i===t)assert.ok(now>prices[i]);else assert.equal(now,prices[i])
  }
 }
 reload(s)
});

test('批量与逐套购买的扣款、收益、词条和保底序列相同，多批房产聚合为一行',()=>{
 const s=start(2);let price=0;
 for(let batch=0;batch<6;batch++){
  for(let i=0;i<100;i++){
   const next=E.price(s,0,0,i);assert.ok(next>price);price=next
  }
  s.money=E.quote(s,0,0,100);
  const a=structuredClone(s),prev=E.rate(s),b=E.buy(s,0,0,100);
  let best=0;
  for(let i=0;i<100;i++){
   const card=E.buy(a,0,0).best;
   const ids=card.traits.map(([id])=>id);
   assert.equal(new Set(ids).size,ids.length,'每张卡的稀有词条应互不重复');
   assert.equal(ids.length,Math.max(0,card.q-1));
   best=Math.max(best,card.power)
  }
  assert.equal(best,b.best.power);near(E.rate(s)-prev,b.gain);
  assert.deepEqual(s,a);assert.equal(s.money,0)
 }
 assert.equal(E.owned(s),600);assert.equal(s.offices[0].h.length,1);
 assert.equal(E.sum(s.totalGrades),s.lifetime);assert.ok(s.totalGrades.at(-1)>0);
 assert.deepEqual(s.totalGrades,s.offices[0].h[0].grades);
 assert.equal(s.album[0].power,s.offices[0].h[0].top.power);reload(s)
});

test('翻新需要达标且钱够，实际增量等于报价，下一次翻新另有门槛',()=>{
 for(const skill of [0,3]){
  const s=start();s.points=s.skills[0]=skill;
  finance(s,0,0,E.step(0)-1);
  s.money=E.upgrade(s,0,0).cost;
  assert.ok(!E.improve(s,0,0));
  finance(s,0,0,1);
  const q=E.upgrade(s,0,0),rate=E.rate(s);
  s.money=q.cost-1;assert.ok(!E.improve(s,0,0));assert.equal(s.money,q.cost-1);
  s.money=q.cost;assert.ok(E.improve(s,0,0));assert.equal(s.money,0);
  assert.ok(q.gain>0);near(E.rate(s),rate+q.gain);
  const next=E.upgrade(s,0,0);assert.ok(next.need>q.need&&next.cost>q.cost);
  s.money=next.cost;assert.ok(!E.improve(s,0,0));reload(s)
 }
});

test('分公司按顺序付费开设，切城后仍结算全城收入',()=>{
 const s=start();finance(s,0,0,4);
 s.money=E.fees[1];assert.ok(!E.open(s,1));
 s.earned=E.unlock.at(-1)+E.fees.at(-1)*10;
 for(let c=1;c<E.cities.length;c++){
  assert.ok(!E.open(s,c+1));
  permit(s,c);const fee=E.fees[c];s.money=fee-1;assert.ok(!E.open(s,c));assert.equal(s.money,fee-1);
  s.money=fee;assert.ok(E.open(s,c));assert.equal(s.money,0);
  assert.equal(E.count(s,c),1);assert.ok(!E.open(s,c));
  assert.equal(E.starts[c],0);assert.equal(s.offices[c].h[0].n,1);
  assert.equal(E.maxType(s,c),0);assert.equal(E.maxType(s),E.names.length-1);
  assert.equal(E.progress(s,c).earned,0);
  assert.equal(E.progress(s).next,Infinity);
  const per=E.sum(s.offices.map((_,i)=>E.local(s,i)));
  assert.ok(per>E.local(s,c));s.city=c;E.advance(s,3);near(s.money,per*3)
 }
 assert.ok(!E.open(s,E.cities.length));reload(s)
});

test('分城解锁只认当地收租，买房、中介和批量操作都不能绕过门槛',()=>{
 const s=developed(),o=s.offices[1];
 assert.ok(!E.hire(s,1));s.money=1e14;
 const snapshot=structuredClone(s);
 for(let t=1;t<=E.maxType(s);t++){
  assert.equal(E.buy(s,1,t),null);assert.equal(E.buy(s,1,t,10),null);
  assert.ok(!E.assign(s,1,{target:t,budget:100,on:true,reserve:500}))
 }
 assert.deepEqual(s,snapshot);assert.equal(E.candidate(s,1),0);
 const next=E.progress(s,1).next,per=E.local(s,1),world=s.earned;
 E.advance(s,.99*next/per);
 assert.ok(s.earned-world>next*.99);assert.ok(s.earned>next);assert.equal(E.maxType(s,1),0);
 near(E.progress(s,1).earned,.99*next);assert.equal(E.buy(s,1,1),null);
 E.advance(s,.02*next/per);
 assert.equal(E.maxType(s,1),1);assert.ok(E.buy(s,1,1));
 assert.ok(E.assign(s,1,{target:1,budget:100,on:true,reserve:0}));
 assert.equal(E.candidate(s,1),1);
 assert.ok(!E.open(s,2));permit(s,2);const progress=E.progress(s,1);
 assert.ok(E.open(s,2));assert.deepEqual(E.progress(s,1),progress);
 assert.equal(E.maxType(s,2),0);assert.equal(o.target,1);reload(s)
});

test('各分公司能逐档追赶，跨城资金与新城购买不改变原城解锁进度',()=>{
 const s=developed();s.money=s.earned=1e16;
 for(let c=1;c<E.cities.length;c++){
  if(c>1){permit(s,c);assert.ok(E.open(s,c))}
  for(let t=0;t<E.names.length-1;t++){
   assert.equal(E.maxType(s,c),t);
   const {earned,next}=E.progress(s,c),wait=(next-earned)/E.local(s,c);
   assert.ok(wait>0&&Number.isFinite(wait),'当前档位可独立推进到下一档');
   assert.equal(E.buy(s,c,t+1),null);
   E.advance(s,wait+1e-5);
   assert.equal(E.maxType(s,c),t+1);
   assert.ok(E.buy(s,c,t+1));
   near(E.progress(s,c).earned,s.offices[c].earned)
  }
  assert.equal(E.progress(s,c).next,Infinity);reload(s)
 }
});

test('科技开业从当地首档起步，自动招聘与管理赠员都要本城达标',()=>{
 const s=start();s.points=7;s.skills=[0,0,3,4,0];s.auto.fill(true);
 s.money=s.earned=E.unlock.at(-1)*5;assert.ok(E.buy(s,0,E.maxType(s)));
 E.advance(s,E.interval-1);assert.equal(s.offices.length,1);E.advance(s,1);
 assert.equal(s.offices.length,2);
 const o=s.offices[1];
 assert.equal(o.team.length,0);assert.equal(E.count(s,1),1);assert.equal(o.h[0].n,1);
 assert.equal(E.progress(s,1).earned,0);assert.equal(E.maxType(s,1),0);
 assert.equal(E.candidate(s,1),0);
 const rates=[E.local(s,0),E.local(s,1)],before=s.earned;
 E.advance(s,.1);
 near(s.earned,before+E.sum(rates)*.1);near(E.progress(s,1).earned,rates[1]*.1);
 assert.ok(!E.buy(s,1,1));E.advance(s,5);assert.equal(o.team.length,0);
 assert.ok(E.buy(s,1,0,E.agentNeed[1]-2));assert.deepEqual(o.team,[]);
 assert.ok(E.buy(s,1,0));assert.deepEqual(o.team,[1]);reload(s)
});

test('两种旧档按原有档位换算，保留资金、房产、岗位和各城最佳，不能带入超速库存',()=>{
 for(const shared of [false,true]){
  const s=developed(),o=s.offices[1];
  s.points=8;s.skills=[2,1,1,3,1];s.runs=4;
  o.earned=s.earned=1e12;s.money=1e16;
  assert.ok(E.buy(s,1,0,8));assert.ok(E.buy(s,1,5));assert.ok(E.hire(s,1));
  assert.ok(E.assign(s,1,{target:5,budget:65,on:true,reserve:125}));
  s.version=14;s.album=s.album.slice(0,10);o.earned=4700000*.08;
  for(const a of s.offices){delete a.cycles;delete a.opened;a.work=599;if(shared)delete a.earned}
  if(shared)s.earned=4700000;
  const old=reload(s),copy=structuredClone(old);
  assert.equal(E.maxType(old,1),5);
  const rate=E.rate(old);assert.equal(E.migrate(old),old);assert.equal(old.version,17);
  assert.equal(E.maxType(old,1),5);assert.equal(E.rate(old),rate);
  assert.ok(E.progress(old,1).next>old.offices[1].earned);
  for(const k of ['skills','points','money','earned','seed','lifetime'])assert.deepEqual(old[k],copy[k]);
  assert.deepEqual(old.offices[1].h,copy.offices[1].h);assert.equal(old.offices[1].target,5);
  assert.equal(old.album[15].power,o.h[5].top.power);assert.deepEqual(old.offices[1].cycles,[0]);
  const once=structuredClone(old);E.migrate(old);assert.deepEqual(old,once);reload(old);
  E.settle(copy,copy.stamp);assert.deepEqual(copy,once);
  E.settle(copy,65000);E.settle(old,65000);assert.deepEqual(copy,old)
 }
});

test('新档拒绝缺失、非法的本地收租进度以及新城越级中介目标',()=>{
 const s=developed();
 for(const mutate of [o=>o.earned=-1,o=>o.earned=NaN,o=>o.earned=null,o=>delete o.earned,o=>o.target=1]){
  const a=structuredClone(s);mutate(a.offices[1]);assert.equal(E.valid(a),false)
 }
});

test('岗位先招聘再扩容，职级逐级提速，满员与满级均不重复消费',()=>{
 const s=developed(),o=s.offices[0];
 assert.ok(!E.expand(s,0)&&!E.promote(s,0,0));
 const fee=E.hireCost(s,0);s.money=fee-1;assert.ok(!E.hire(s,0));
 s.money=fee;assert.ok(E.hire(s,0));assert.equal(s.money,0);
 s.money=E.officeCost(s,0);assert.ok(!E.hire(s,0));assert.ok(E.expand(s,0));assert.equal(s.money,0);
 assert.equal(E.capacity(s,0),2);s.money=E.hireCost(s,0);assert.ok(E.hire(s,0));
 for(let rank=1;rank<E.ranks.length;rank++){
  const v=E.workSpeed(s,0);
  s.money=E.pay[rank]-1;assert.ok(!E.promote(s,0,0));
  s.money=E.pay[rank];assert.ok(E.promote(s,0,0));assert.equal(s.money,0);
  assert.equal(o.team[0],rank);assert.ok(E.workSpeed(s,0)>v)
 }
 s.money=E.pay.at(-1);assert.ok(!E.promote(s,0,0));assert.equal(s.money,E.pay.at(-1));reload(s)
});

test('两城中介只用本城预算，同时遵守全局保留线，堵塞时不会囤积无限订单',()=>{
 const s=managed(),initial=structuredClone(s),rates=s.offices.map((_,c)=>E.local(s,c));
 const duration=Math.max(E.period(s,0)+5,...s.offices.map((o,c)=>Math.ceil(200*E.price(s,c,c)/(rates[c]*o.budget))));
 s.reserve=s.money+duration*E.rate(s)+1;
 E.advance(s,duration);
 assert.equal(s.automatic,0);
 for(let c=0;c<2;c++){
  const o=s.offices[c];near(o.credit,rates[c]*duration*o.budget/100);
  assert.ok(o.credit>E.price(s,c,c));assert.ok(o.cycles.every(v=>v<=1))
 }
 const p=E.price(s,0,0),per=E.rate(s);
 s.reserve=s.money+per-p+.5;
 E.advance(s,1);assert.equal(s.automatic,0);
 s.reserve=s.money+per-p-.1;
 E.advance(s,1);assert.equal(s.automatic,1);near(s.money,s.reserve+.1);
 assert.ok(E.count(s,0)>E.count(initial,0));assert.equal(E.count(s,1),E.count(initial,1));
 s.reserve=0;s.city=1;E.advance(s,1);
 assert.equal(E.count(s,1),E.count(initial,1)+1);
 assert.equal(E.count(s,0),E.count(initial,0)+1);
 assert.equal(s.offices[1].h[1].n,(initial.offices[1].h[1]?.n||0)+1);
 assert.equal(s.automatic,2);reload(s)
});

test('预算为零或关闭后不接新单，变更预算或目标清空旧额度，无效设定无副作用',()=>{
 const s=managed(),args={target:0,budget:55,on:true,reserve:100};
 for(const change of [{budget:101},{budget:-1},{target:10},{target:-2},{on:1},{reserve:-1},{reserve:Infinity}]){
  const copy=structuredClone(s);assert.ok(!E.assign(s,0,{...args,...change}));assert.deepEqual(s,copy)
 }
 E.advance(s,5);
 assert.ok(E.assign(s,0,{...args,budget:0})&&E.assign(s,1,{...args,on:false}));
 E.advance(s,600);assert.equal(s.automatic,0);assert.equal(s.offices[0].credit,0);
 E.assign(s,0,args);E.advance(s,2);assert.ok(s.offices[0].credit>0);
 E.assign(s,0,{...args,target:-1});assert.equal(s.offices[0].credit,0);
 const t=E.candidate(s,0);assert.ok(t>=0&&t<=E.maxType(s))
});

test('雇中介后离线半小时只收租，在线半小时最多补买五套，不能解锁新单',()=>{
 const s=start(1562);
 for(let attempts=0;!E.agentOpen(s)&&attempts<100;attempts++){
  const price=E.price(s,0,0);
  if(price>s.money)E.advance(s,Math.ceil((price-s.money)/E.rate(s)));
  assert.ok(E.buy(s,0,0))
 }
 if(s.money<E.hireCost(s,0))E.advance(s,Math.ceil((E.hireCost(s,0)-s.money)/E.rate(s)));
 assert.ok(E.hire(s,0));
 const budget=s.offices[0].budget,owned=E.owned(s),before=s.money;
 s.stamp=Math.ceil(s.time*1000);
 const on=reload(s),rate=E.rate(s),seed=s.seed;
 const g=E.settle(s,s.stamp+30*60*1000);
 assert.equal(g.orders,0);near(g.gross,rate*1800);assert.equal(g.cost,0);
 assert.equal(E.owned(s),owned);assert.equal(s.seed,seed);
 assert.equal(s.offices[0].credit,0);assert.equal(s.offices[0].cycles[0],0);
 const next=reload(s);E.collect(next);near(next.money,before+g.gross);
 E.advance(on,1800);
 assert.equal(on.automatic,5);assert.equal(on.offices[0].h.length,1);
 near((on.earned-s.earned+g.gross)*budget/100,on.offices[0].credit+(on.earned-s.earned+g.gross+before-on.money));

});

test('四分之一秒逐帧推进与整段推进在跨城订单、保底和结余上一致',()=>{
 const a=managed(),b=structuredClone(a);
 E.advance(a,812.75);
 for(let i=0;i<3251;i++)E.advance(b,.25);
 near(a.money,b.money);near(a.earned,b.earned);
 assert.equal(a.seed,b.seed);assert.equal(a.dry,b.dry);assert.equal(a.myth,b.myth);
 assert.equal(a.automatic,b.automatic);assert.ok(a.automatic>0);
 for(let i=0;i<a.offices.length;i++){
  near(a.offices[i].credit,b.offices[i].credit);
  assert.deepEqual(a.offices[i].h,b.offices[i].h)
 }
});

test('每项自动化都需要科技和主动开启，保留线同时阻止自动开店、招聘、晋升与翻新',()=>{
 const base=developed();base.money=E.sum(E.fees)*10;permit(base,2);assert.ok(E.buy(base,1,1));
 for(let level=0;level<=4;level++){
  const s=structuredClone(base);
  s.points=s.skills[3]=level;
  E.advance(s,5);
  assert.equal(s.offices.length,2);assert.equal(s.offices[0].h[0].lv,0);
  assert.equal(s.offices[0].team.length,0);
  s.auto.fill(true);s.reserve=s.money+10*E.rate(s);
  E.advance(s,5);
  assert.equal(s.offices.length,2);assert.equal(s.offices[0].h[0].lv,0);assert.equal(s.offices[0].team.length,0);
  s.reserve=0;E.advance(s,5);
  assert.equal(s.offices[0].h[0].lv,level>=1?1:0);
  assert.equal(s.offices[0].team.length,level>=2?1:0);
  if(level>=2)assert.equal(s.offices[0].team[0],level>=3?1:0);
  assert.equal(s.offices.length,level>=4?3:2)
 }
});

test('财富、猎房、管理与收藏分别影响收益、价格与概率、速度与岗位、跨轮藏品',()=>{
 const s=developed(),a=structuredClone(s);
 a.skills=[4,4,4,0,4];a.points=E.sum(a.skills);
 assert.ok(E.initial(a.skills)>E.initial(s.skills)&&E.rate(a)>E.rate(s));
 assert.ok(E.price(a,0,0)<E.price(s,0,0));
 assert.ok(E.odds(a)[2]>E.odds(s)[2]);
 for(const game of [start(),a,s])assert.equal(E.sum(E.odds(game)),10000);
 assert.ok(E.capacity(a,0)>E.capacity(s,0)&&E.unitSpeed(a,0)>E.unitSpeed(s,0));
 permit(a,2);assert.ok(E.open(a,2));assert.equal(a.offices[2].team.length,0);
 for(let t=0;t<4;t++)finance(a,0,t,80);
 const kept=E.retain(a,a.skills);
 assert.equal(kept.length,3);assert.ok(kept.every((x,i)=>x.q>=2&&(!i||x.power<=kept[i-1].power)));
 assert.equal(E.retain(a,[0,0,0,0,0]).length,0);
 assert.equal(E.retain(a,[0,0,0,0,1]).length,1)
});

test('珍藏房仅从本轮解锁时开始收租，跨门槛的整段结算与拆分一致',()=>{
 for(let seed=1;seed<=32;seed++){
  const s=start(seed);s.runs=1;s.points=s.skills[4]=1;
  const card={t:1,q:2,power:2,c:0,traits:[[0,5]]};s.kept=[card];s.album[1]=card;
  E.buy(s,0,0);
  const from=E.rate(s),wait=(E.unlock[1]-s.earned)/from;
  assert.equal(E.income(s,0,1),0);
  const a=structuredClone(s);a.earned=E.unlock[1];
  assert.ok(E.rate(a)>from);
  E.advance(s,wait+7);
  near(s.earned,E.unlock[1]+7*E.rate(a))
 }
});

test('分公司收入不能提前激活总部珍藏房，跨门槛时全局与本城分别结算',()=>{
 const s=start();s.points=s.skills[4]=1;s.runs=1;
 assert.ok(E.buy(s,0,0));
 s.money=s.earned=E.opening(s).need;permit(s,1);
 assert.ok(E.open(s,1));
 const t=E.maxType(s)+1;
 s.kept=[{t,q:2,power:2,c:0,traits:[[0,5]]}];
 const first=E.local(s,0),other=E.local(s,1),from=s.earned;
 const wait=(E.progress(s).next-from)/first;
 const b=structuredClone(s);
 E.advance(s,wait*.9);assert.ok(s.earned>E.unlock[t]);
 assert.equal(E.income(s,0,t),0);
 E.advance(s,wait*.1+1);assert.ok(E.income(s,0,t)>0);
 E.advance(b,wait+1);
 near(E.progress(s).earned,E.unlock[t]+E.local(s,0));
 near(E.progress(s,1).earned,other*(wait+1));
 near(s.earned,E.progress(s).earned+E.progress(s,1).earned);
 near(s.earned,b.earned);near(s.money,b.money);reload(s)
});

test('短暂切屏、后台超时及长离线都冻结订单、自动化、开业与传承计时',()=>{
 for(const [duration,visible] of [[1,false],[4,false],[7,true],[360.5,false],[1800,false],[57600,false]]){
  const s=managed();s.points=s.skills[3]=4;s.auto.fill(true);
  s.offices[0].cycles[0]=.9999;s.offices[0].credit=1e10;
  s.money=1e12;s.frac=.91;
  const before=reload(s),rent=E.rate(s),wait=E.opening(s).wait;
  const g=E.settle(s,duration*1000,visible);
  const resumed=reload(s);
  if(duration>=60){
   assert.equal(g.orders,0);assert.equal(g.cost,0);near(g.amount,g.gross);
   E.settle(resumed,resumed.stamp);E.settle(resumed,resumed.stamp-1000);
   assert.equal(E.collect(resumed).amount,g.amount);assert.equal(E.collect(resumed),null)
  }
  near(resumed.money,before.money+duration*rent);
  assert.equal(E.opening(resumed).wait,wait);assert.equal(resumed.frac,before.frac);
  assert.equal(resumed.automatic,0);assert.equal(resumed.offices.length,2);
  for(let c=0;c<2;c++)for(const key of ['h','level','team','cycles','credit'])
   assert.deepEqual(resumed.offices[c][key],before.offices[c][key]);
  E.settle(resumed,resumed.stamp+1000,true);assert.ok(resumed.automatic>0)
 }
});
test('传承轮次不缩短经营时间，在线达标同时还要满足累计收租',()=>{
 for(const runs of [0,1,2,9]){
  const s=start();s.runs=runs;E.buy(s,0,0);s.earned=s.money=E.goal(s)*10;
  E.advance(s,300);assert.equal(E.award(s),0);assert.ok(!E.open(s,1));
  E.settle(s,1800000);E.collect(s);assert.equal(E.timeLeft(s),1500);
  E.advance(s,1500);assert.ok(E.award(s));assert.ok(E.open(s,1));assert.equal(E.opening(s).wait,1800)
 }
});
test('短离线直接结算，长离线每次最多 16 小时，未领取账单能安全合并',()=>{
 const s=start();E.buy(s,0,0);const per=E.rate(s),cash=s.money;
 E.settle(s,25000);assert.ok(!s.gift);near(s.money,cash+25*per);
 E.settle(s,25000+86400000);
 assert.equal(s.gift.seconds,16*3600);assert.equal(s.gift.away,86400);
 near(s.money,cash+25*per);
 const b=reload(s);E.settle(b,b.stamp+90000);
 assert.equal(b.gift.seconds,16*3600+90);near(b.gift.amount,b.gift.seconds*per);
 E.collect(b);near(b.money,cash+(25+16*3600+90)*per);assert.ok(!reload(b).gift)
});

test('后期高额租金结算与钱包使用不同数量级，离线回归仍能读档',()=>{
 const a=start(92);
 a.money=a.earned=E.unlock.at(-1)*2048;
 assert.ok(E.buy(a,0,E.names.length-1,8)&&E.buy(a,0,0));
 a.money=a.earned/5;
 for(let ms=0;ms<32;ms++){
  const b=structuredClone(a),elapsed=60000+ms;
  E.settle(b,elapsed);
  const s=reload(b);E.collect(s);
  near((s.money-a.money)/E.rate(a),elapsed/1000)
 }
});

test('传承校验门槛与点数，旧档不变，保留收藏、历史和偏好，可跨轮重新分配',()=>{
 const s=managed();
 s.earned=E.goal(s)-1;assert.equal(E.award(s),0);assert.ok(!E.rebirth(s,[1,0,0,0,0]));
 s.earned=E.goal(s);s.sound=false;s.quiet=true;
 const award=E.award(s),original=structuredClone(s);
 assert.ok(award>0);
 for(const bad of [[1],[-1,0,0,0,0],[.5,0,0,0,0],[5,0,0,0,0],[4,4,4,4,4]]){
  assert.ok(!E.rebirth(s,bad))
 }
 const a=E.rebirth(s,[1,0,0,0,0]);assert.deepEqual(s,original);
 assert.equal(a.points,award);assert.equal(a.runs,s.runs+1);
 assert.equal(a.offices.length,1);assert.equal(E.owned(a),0);
 assert.equal(a.earned+a.automatic+a.reserve+a.time,0);
 assert.equal(a.history[0].earned,s.earned);assert.equal(a.history[0].stars,award);
 assert.equal(a.money,E.initial(a.skills));assert.equal(a.lifetime,s.lifetime);
 assert.deepEqual(a.album,reload(s).album);assert.notEqual(a.album,s.album);
 assert.deepEqual([a.sound,a.quiet],[s.sound,s.quiet]);
 a.earned=E.goal(a);E.advance(a,E.timeLeft(a));
 const b=E.rebirth(a,[0,1,1,0,0]);
 assert.deepEqual(b.skills,[0,1,1,0,0]);assert.equal(b.points,a.points+E.award(a));
 assert.equal(E.owned(b),0);reload(b)
});

test('多轮传承总点数不超过天赋树容量，管理赠员、科技开关和满级状态可读档',()=>{
 let s=start();
 const caps=E.trees.map(tree=>tree[2].length),limit=E.sum(caps);
 for(let i=0;i<limit&&s.points<limit;i++){
  assert.ok(E.buy(s,0,0));
  s.auto=s.auto.map((_,k)=>k<s.skills[3]);
  s.earned=E.goal(s);E.advance(s,E.timeLeft(s));
  const before=s.points,n=E.award(s);
  assert.ok(n>0&&n+before<=limit);
  let left=before+n;
  const plan=caps.map(cap=>{const count=Math.min(cap,left);left-=count;return count});
  const next=reload(E.rebirth(s,plan));
  assert.equal(next.points,before+n);assert.equal(next.runs,s.runs+1);
  assert.deepEqual(next.auto,s.auto.map((on,k)=>on&&k<plan[3]));
  assert.deepEqual(next.offices[0].team,[]);
  s=next
 }
 assert.equal(s.points,limit);assert.deepEqual(s.skills,caps);
 s.earned=E.goal(s)*1e3;
 assert.equal(E.award(s),0);assert.equal(E.rebirth(s,s.skills),null)
});

test('存档拒绝非法数值、技能超支、越级目标、无效藏品和伪造离线收入',()=>{
 const a=start();E.buy(a,0,0);E.settle(a,120000);reload(a);
 for(const mutate of [
  s=>s.money=-1,s=>s.earned=Infinity,s=>s.skills[2]=1,s=>s.offices[0].team=[100],
  s=>s.offices[0].target=9,s=>s.offices[0].h[0].n++,
  s=>s.kept.push(null),s=>s.gift.seconds=s.gift.away+1,s=>s.gift.amount=s.gift.gross+100
 ]){
  const s=structuredClone(a);mutate(s);
  assert.equal(E.valid(s),false,mutate.toString())
 }
});

test('Last rebirth cannot lock unspent talent points forever',()=>{
 const a=start();a.runs=9;a.points=19;a.earned=E.goal(a);E.advance(a,E.timeLeft(a));
 assert.equal(E.rebirth(a,[4,4,4,4,3]),null);
 assert.equal(E.rebirth(a,[4,4,4,4,4]).points,20)
});

test('总裁单人最快90秒一套，管理满级、晋升、缺钱、离线都不能预支',()=>{
 for(const level of [0,1,4]){
  const s=start();s.skills[2]=s.points=level;
  finance(s,0,0,3);s.money=1e15;
  if(!s.offices[0].team.length)assert.ok(E.hire(s,0));
  const o=s.offices[0];
  while(o.team[0]!==7)assert.ok(E.promote(s,0,0));
  assert.equal(E.period(s,7),90);near(E.unitSpeed(s,7),2/3);
  o.credit=1e12;
  E.advance(s,89.99);assert.equal(s.automatic,0);
  E.advance(s,.01);assert.equal(s.automatic,1);
  E.advance(s,179);assert.equal(s.automatic,2);
  E.advance(s,1);assert.equal(s.automatic,3);
  const off=structuredClone(s);E.settle(off,60000);assert.equal(off.automatic,3);
  s.reserve=1e17;E.advance(s,365);s.reserve=0;
  E.advance(s,1);assert.equal(s.automatic,4);
  E.advance(s,89);assert.equal(s.automatic,4);
  E.advance(s,1);assert.equal(s.automatic,5);
  E.expand(s,0);assert.ok(E.hire(s,0));while(o.team[1]!==7)E.promote(s,0,1);
  E.advance(s,270);assert.equal(s.automatic,11);reload(s)
 }
});
test('六城独立招募和计时，不能靠跨城收入、转岗或天赋绕过，成本逐城上升',()=>{
 const s=start();s.money=1e20;E.buy(s,0,0);s.earned=1e19;
 E.advance(s,E.interval-1);assert.ok(!E.open(s,1));E.advance(s,1);
 let last=0;
 for(let c=0;c<6;c++){
  if(c){
   assert.ok(E.open(s,c));
   if(c!==5)assert.ok(!E.open(s,c+1))
  }
  assert.equal(E.agentOpen(s,c),false);
  assert.ok(E.buy(s,c,0,E.agentNeed[c]-2));assert.ok(!E.hire(s,c));
  assert.ok(E.buy(s,c,0));assert.ok(E.agentOpen(s,c));
  const amount=E.hireCost(s,c);
  assert.ok(amount>last);assert.ok(E.hire(s,c));last=amount;
  if(c>0)for(let r=0;r<7;r++)assert.ok(E.promotionCost(c,r)>E.promotionCost(c-1,r));
  if(c&&c<5){E.advance(s,1200);assert.ok(!E.open(s,c+1));permit(s,c+1)}
 }
 reload(s)
});
test('六本图鉴各十件，图鉴、最佳房契、词条和保底跨城不会串位',()=>{
 const s=start();s.money=1e23;s.earned=1e20;
 assert.equal(new Set(E.catalog.flat()).size,60);
 for(let c=0;c<6;c++){
  if(c){permit(s,c);assert.ok(E.open(s,c))}
  s.offices[c].earned=1e20;
  assert.equal(E.amenities[c].length,12);
  for(let t=0;t<10;t++){
   assert.ok(E.buy(s,c,t));
   const k=s.album[E.albumId(c,t)];assert.equal(k.c,c);assert.equal(k.t,t);
   assert.equal(k.power,s.offices[c].h[t].top.power)
  }
 }
 assert.equal(s.album.filter(Boolean).length,60);reload(s);
 assert.doesNotMatch([...E.catalog[5],...E.amenities[5]].join(''),/地铁|学区/);
 assert.equal(E.label(3,4),'驴牌包店')
});
test('首套才起算首城经营时间，租金和钱不能跳过，离线不计时',()=>{
 const s=start();
 E.advance(s,4500);
 assert.ok(E.buy(s,0,0));
 s.earned=s.money=6e6;
 assert.equal(E.opening(s).wait,E.interval);
 E.settle(s,1199000);E.collect(s);assert.equal(E.opening(s).wait,E.interval);E.advance(s,E.interval-1);
 assert.equal(E.opening(s).wait,1);assert.equal(E.open(s,1),false);
 E.settle(s,1200000,true);assert.equal(E.opening(s).wait,0);
 s.money=E.fees[1]-1;assert.equal(E.open(s,1),false);
 s.money++;assert.ok(E.open(s,1));
 assert.equal(E.opening(s).wait,E.interval);
 assert.equal(s.money,0);reload(s)
});


test('仅靠赠房、满级科技和中介不能连开新城，主动买新房型后托管才扩张',()=>{
 const s=developed();s.money=1e13;permit(s,2);
 s.points=s.skills[3]=4;s.auto.fill(true);
 assert.ok(E.buy(s,1,0,8));E.advance(s,3600);
 assert.equal(s.offices.length,2);assert.ok(s.automatic>0);
 assert.ok(E.buy(s,1,1));E.advance(s,5);assert.equal(s.offices.length,3);
 permit(s,3);E.advance(s,30);assert.equal(s.offices.length,3);reload(s)
});
