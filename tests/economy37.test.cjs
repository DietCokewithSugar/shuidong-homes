'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),{journey,tick,visit}=require('./journeys37.cjs'),{pair}=require('./paired37.cjs');
const Tap=require('../src/taptap.js'),Cloud=require('../src/cloud-save.js');
const near=(a,b)=>assert(Math.abs(a-b)<=1e-8*Math.max(1,a,b),a+' ≠ '+b);
test('5、10、25、50、100、200、500 套的临界报价含整批增收，未命中时不提前触发',()=>{
 const s=E.start(1453,0);
 for(let i=0;i<501;i++){
  const cost=E.price(s,0,0),need=E.milestone(i);
  if(s.money<cost)tick(s,Math.ceil((cost-s.money)/E.rate(s)));
  const before=E.rate(s),old=s.seed,gain=E.marginal(s,0,0);
  assert.equal(old,s.seed);
  const deal=E.buy(s,0,0);
  assert(deal&&deal.gain>=gain*(1-1e-9));near(deal.gain,E.rate(s)-before);
  near(deal.achieved,need&&i+1===need[0]?need[1]:1)
 }
});
test('十次连续重生，逐轮云存档编码回读，六城的历史最高秒租和收入都能在榜单正常编码',()=>{
 const steps=journey(95133,'rebirth',11,s=>{
  const packed=Cloud.pack(s,{marks:Array(12).fill(0)},E.valid);
  const next=Cloud.decode(packed,E.valid).state;
  near(E.rate(next),E.rate(s));
  for(const [i,n] of [E.totalIncome(s),E.peakRate(s)].entries()){
   const out=Tap.encode(i,n);assert(Number.isSafeInteger(out));near(Tap.decode(i,out),n)
  }
 });
 assert.equal(steps.length,51);
 assert.equal(steps.at(-1).r,10);assert.equal(steps.at(-1).c,5)
});
test('同存档同资金，五次首访逐城比较，5、10、20 分钟推进路线均要增加秒租和期间收入',()=>{
 let n=0;
 journey(95133,'normal',6,(s,z)=>{
  if(z.c+1!==z.r)return;
  const trial=structuredClone(s);tick(trial,5);visit(trial,z.c+1);tick(trial,3);
  const {old,next}=pair(trial,z.c+1);
  for(const i of [2,3,4]){
   assert(next[i].rate>old[i].rate);
   assert(next[i].receipts>old[i].receipts)
  }
  n++
 });
 assert.equal(n,5)
});
test('自动买房兼顾现金和预算。跨城选房不能使用已暂停分店或绕开保留线',()=>{
 const s=E.start(551,0);s.runs=1;s.frontier=1;
 require('./fill.cjs').fill(s);visit(s,1);
 const home=s.offices[0],away=s.offices[1];
 assert(E.hire(s,0));while(home.team[0]<7)assert(E.promote(s,0,0));
 home.credit=106e8;const before=structuredClone(s);
 const a=E.order(s,0,0);assert(a);assert.equal(a.c,1);assert(a.cost<=home.credit);
 assert.deepEqual(before,s);
 away.on=false;assert.equal(E.order(s,0,0).c,0);
 s.reserve=s.money;assert.equal(E.order(s,0,0),null)
});
test('首次进城没有现金赠款。老城启动金只结算一次，切城与重载不能反复领取',()=>{
 let found=0;
 journey(335734,'normal',4,(s,z)=>{
  if(z.c>=s.frontier)return;
  const a=structuredClone(s),before=a.money,c=z.c+1,earned=a.earned;
  visit(a,c);near(a.money,before+E.capital(z.r,c));near(a.earned,earned);
  assert.equal(E.capital(z.r,c)>0,z.r>c);
  const after=a.money;
  assert(!E.open(a,c));a.city=z.c;a.city=c;E.migrate(a);assert.equal(a.money,after);
  found++
 });
 assert.equal(found,6)
});
