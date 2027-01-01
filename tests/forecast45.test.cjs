const test=require('node:test'),A=require('node:assert/strict'),E=require('../src/empire'),F=require('../src/forecast');
const cash=(s,n)=>E.post(s,BigInt(n)*E.S);
function first(money,seed=35){
 const s=E.start(seed,1000);cash(s,300);
 A(E.buy(s,0,0));A(E.buy(s,0,1));cash(s,money);return s
}
function fixture(city,missing=9){
 let s=E.start(77);
 for(let c=0;c<=city;c++){
  if(c)A(E.claimStarter(s));
  cash(s,10**14);
  for(let i=c?1:0;i<10;i++)if(c!==city||i!==missing)A(E.buy(s,c,i));
  E.honors.refresh(s,E);
  if(c<city){const skills=s.skills.slice();skills[c]=4;s=E.rebirth(s,skills)}
 }
 return s
}
test('西湖公寓同一目标早买可快 40 秒，接近目标时不推荐反而会延后的投资',()=>{
 const a=first(200),g=F.target(E,a);
 A.equal(E.rate(a),6.6475);
 A.equal(g.t,2);A.equal(g.ms,117338);
 const prior=JSON.stringify(a),best=F.best(E,a,g);
 A.deepEqual(best,{c:0,t:2,n:1,i:1,from:118,to:78,seconds:40});
 A.equal(prior,JSON.stringify(a));A(E.buy(a,0,1));A.equal(F.receipt(E,a,g).seconds,40);
 const b=first(880),goal=F.target(E,b);A.equal(F.best(E,b,goal),null);
 const q=F.offer(E,b,goal,1);A(q.seconds<0);A(E.buy(b,0,1));A.equal(F.receipt(E,b,goal).to,q.to)
});
test('旺季按剩余毫秒拆算，余额差一个账本单位也不能提前到达',()=>{
 A.equal(F.waitMs(1n,0n),Infinity);A.equal(F.waitMs(-1n,0n),0);
 A.equal(F.waitMs(4n,1n,2000),2000);A.equal(F.waitMs(5n,1n,2000),3000);
 for(const remaining of [0,1,3.255,134,300]){
  const s=first(200);
  s.season={left:remaining,wait:Array(6).fill(1700)};
  const g=F.target(E,s),cost=E.due(s,0,2);
  E.advance(s,(g.ms-1)/1000);A(E.cash(s)<cost);
  E.advance(s,.001);A(E.cash(s)>=cost);A.equal(F.target(E,s).ms,0)
 }
 for(let c=0;c<6;c++){
  const s=fixture(c),cost=E.due(s,c,9);
  E.post(s,cost-1n);const f=F.target(E,s);
  A(f.landmark);A.equal(f.progress,999);A.equal(f.ms,1);
  A.equal(E.buy(s,c,9),null);E.post(s,cost);A.equal(F.target(E,s).progress,1000);
  A(E.buy(s,c,9));A.equal(F.receipt(E,s,f),null);A.equal(F.target(E,s),null)
 }
});
test('跨档先买地标时继续以真实缺项为目标，继承不充当本轮所有权',()=>{
 for(let c=0;c<6;c++){
  const s=fixture(c,2);
  const goal=F.target(E,s);
  A.equal(goal.t,2);A.equal(goal.landmark,false);A(!E.complete(s));
  A(E.buy(s,c,2));A(E.complete(s));A.equal(F.target(E,s),null);
  const skills=s.skills.slice();if(c<5)skills[c]=4;
  const r=E.rebirth(s,skills);A(r);A.equal(F.target(E,r),null);A(E.claimStarter(r));
  A.equal(F.target(E,r).t,1);A.equal(F.target(E,r,0).t,0)
 }
});
test('不偷看保底，不动随机序列，实际高品质以真实增租为准',()=>{
 const s=first(200);s.myth=219;
 const state=JSON.stringify(s),g=F.target(E,s);
 for(let n=0;n<100;n++){F.best(E,s,g);F.offer(E,s,g,1,1)}
 A.equal(JSON.stringify(s),state);
 const estimate=F.offer(E,s,g,1,1);A.equal(estimate.seconds,40);
 const real=E.buy(s,0,1);A.equal(real.best.q,4);
 A(F.receipt(E,s,g).seconds>estimate.seconds)
});
test('六城、批量、最大、分段回报、翻新、精装、座驾和临时增益的试算均不高估实际节省',()=>{
 let branches=0;
 for(let c=0;c<6;c++)for(const t of [0,3,6,8])for(const hot of [false,true]){
  const base=fixture(c);
  A(E.buy(base,c,t,5));A(E.improve(base,c,t));A(E.finish(base,c,t));
  const garage=require('../src/garage');base.garage.keys+=10;const cars=garage.draw(base,10,()=>.32);garage.equip(base,cars[0].id);
  E.applyTitle(base);
  if(hot){A(E.videoReward(base,'season',c));E.advance(base,264.25)}
  E.post(base,E.due(base,c,9)*87n/100n);
  for(const n of [1,5,10,100,E.maxBuy(base,c,t)]){
   const s=structuredClone(base),g=F.target(E,s),before=JSON.stringify(s);
   const offer=F.offer(E,s,g,t,n);
   A.equal(before,JSON.stringify(s));
   const cost=E.due(s,c,t,n),delta=E.marginalNormalX(s,c,t,n);
   if(cost>E.cash(s)){A.equal(offer,null);continue}
   const result=E.buy(s,c,t,n);A(result);
   const real=F.receipt(E,s,g);A(real.to<=offer.to);
   A.equal(E.cash(s),g.cash-cost);A(E.normalX(s)>=g.normal+delta);
   A.equal(real.to,Math.ceil(F.target(E,s).ms/1000));
   const prev=structuredClone(s);
   E.advance(prev,real.to-1);A(E.cash(prev)<g.cost);
   E.advance(prev,1);A(E.cash(prev)>=g.cost);A(E.valid(s));
   branches++
  }
 }
 A(branches>=150)
});
test('购买当前目标时，两条路径都以之后的首个缺项为准，最后一栋不会虚报时间',()=>{
 const s=first(980),current=F.target(E,s),next=F.forOrder(E,s,2);
 A.equal(current.t,2);A.equal(current.ms,0);A.equal(next.t,3);
 A.equal(F.offer(E,s,next,2).seconds,496);A(E.buy(s,0,2));
 A.deepEqual(F.receipt(E,s,next),{c:0,t:3,from:635,to:139,seconds:496});
 for(let c=0;c<6;c++){
  const last=fixture(c);
  A.equal(F.forOrder(E,last,9),null);
  const skipped=fixture(c,3);skipped.offices[c].h[1]=null;
  A.equal(F.forOrder(E,skipped,1).t,3);
  A.equal(F.forOrder(E,skipped,3).t,1)
 }
});
