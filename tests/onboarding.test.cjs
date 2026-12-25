'use strict';
const fs=require('node:fs'),test=require('node:test'),a=require('node:assert/strict');
const {Engine:E,Venture:V,Office:O,Street13:Street,ADJ13:graph,P}=Function('module',
  ['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+
  '\nreturn {...module.exports,ADJ13,P:Platform}')({exports:{}});
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-6,x+' vs '+y);
function lease(s){
 const {p,x}=V.pair(s);a.ok(E.acquire(s,p.id,E.best(p),x.id));return p
}
test('Monthly rent follows a continuous 0.6 power law above 1750, before commissions',()=>{
 for(const n of [0,1749,1750,1751,4000,12000,12500,180000,1000000]){
  near(E.flow(n),n<=1750?n/8:218.75*(n/1750)**.6);
  a.ok(E.flow(n+1)>E.flow(n))
 }
 a.ok(E.flow(12500)-E.flow(12000)>16);
 a.ok(E.flow(180000)>3500)
});
test('Both opening orders preflight costs, reuse one outstanding card, and never charge an unavailable bundle',()=>{
 for(const first of [0,1]){
  const s=V.start(5139,0),one=V.search(s,first,0),q=V.quick(s),before=s.money;
  const {p,x}=V.pair(s);
  a.equal(q.cost,first?100:80);a.equal(s.money,before-q.cost);a.equal(first?x:p,one);
  a.equal(V.quick(s).cost,0);a.equal(V.pair(s).p,p);a.equal(s.money,before-q.cost);
  a.ok(E.acquire(s,p.id,E.best(p),x.id));s.money=150;
  const snapshot=structuredClone(s);
  a.equal(V.pair(s),null);a.deepEqual(s,snapshot)
 }
});
test('Free rare studio unlocks by time or fourth lease, awards no refundable deposit and cannot be redeemed twice',()=>{
 for(const n of [1,4]){
  const s=V.start(135,0);s.money=8e5;
  for(let k=0;k<n;k++)lease(s);
  if(n===1){E.elapse(s,179);a.equal(V.redeem(s),null);E.elapse(s,1)}
  const snapshot=structuredClone(s),start=E.perSecond(s),q=V.gift(s);
  a.deepEqual(s,snapshot);
  const p=V.redeem(s);
  a.equal(p.r,2);a.equal(p.deposit,0);a.equal(s.money,snapshot.money);
  a.equal(s.seed,snapshot.seed);a.deepEqual(s.biz.pity,snapshot.biz.pity);a.equal(s.biz.paid,snapshot.biz.paid);
  near(E.perSecond(s),start+q.inc);a.ok(P.valid(s));a.equal(V.redeem(s),null);
  const run=structuredClone(s);a.equal(V.redeem(run),null);a.ok(!V.fit(p,p.client));
  const b=E.bill(p);a.ok(E.upgrade(run,p.id,4));const next=run.deals[0];
  a.ok(V.fit(next,next.client)&&E.bill(next).net>b.net*1.4);a.ok(P.valid(run));
  const before=run.money;E.remove(run,p.id);a.equal(before,run.money);a.equal(V.redeem(run),null)
 }
});
test('Adjacent streets add once to both homes. Choosing, switching and removing use exact portfolio previews',()=>{
 for(const city of [0,1,2,3]){
  const s=V.start(136,0);s.money=s.peak=1e8;s.city=city;
  for(const [i,adj] of graph[city].entries())for(const j of adj)a.ok(i!==j&&graph[city][j].includes(i));
  const first=lease(s),{p,x}=V.pair(s);x.f=first.client.f;
  const i=graph[city][first.land6][0],far=graph[city].findIndex((v,j)=>j!==first.land6&&!v.includes(first.land6));
  a.equal(Street.preview(s,p,x,far),0);
  const diff=Street.preview(s,p,x,i),before=E.perSecond(s),cost=s.money;
  a.ok(diff>0);const q=E.gain(s,E.bill(V.assign({...p},x),E.best(p)).net+diff);
  a.ok(!E.acquire(s,p.id,E.best(p),x.id,first.land6));a.equal(s.money,cost);
  a.ok(E.acquire(s,p.id,E.best(p),x.id,i));a.equal(p.land6,i);
  near(E.perSecond(s),before+q);a.equal(diff,first.street+p.street);
  const y=V.search(s,1,0);y.f=Street.kind(x)==='文艺街'?0:1;
  const projected=E.gain(s,E.bill(V.assign({...p},y)).net-E.bill(p).net+Street.preview(s,p,y,i));
  const start=E.perSecond(s);a.ok(V.link(s,p.id,y.id));near(E.perSecond(s),start+projected);
  a.equal(p.street+first.street,0);a.ok(V.link(s,p.id,x.id));
  const end=E.perSecond(s)+E.gain(s,-E.loss(s,p));a.ok(E.remove(s,p.id));near(E.perSecond(s),end);
  a.ok(P.valid(s))
 }
});
test('Bubble is optional. One payment per cooldown regardless of reopening, quiet mode or city',()=>{
 const s=V.start(155,0),p=lease(s);a.equal(E.bubble(s,p.id),0);
 E.elapse(s,8);s.quiet=true;const before=s.money,rate=E.perSecond(s),n=E.prize(s,p);
 a.ok(n>0);a.equal(E.bubble(s,p.id),n);near(s.money,before+n);a.equal(E.bubble(structuredClone(s),p.id),0);
 E.elapse(s,60);near(s.money,before+n+60*rate);a.ok(E.bubble(s,p.id)>0);a.ok(P.valid(s))
});
test('Signed mandates only use newly delivered pairs. Max price, fit, balance, cancellation and offline receipts',()=>{
 function office(seed=100){
  const s=V.start(seed,0);s.money=1e6;
  for(let i=0;i<4;i++)lease(s);
  a.ok(O.buy(s,0)&&O.buy(s,1));a.ok(!O.mandate(s,1,50000,false));s.office.stars=1;
  return s
 }
 const s=office(),p=V.search(s,0,0),x=V.search(s,1,0);
 a.ok(!O.mandate(s,3,90000,false)&&O.mandate(s,3,50000,false));
 a.ok(P.valid(s));const bad=structuredClone(s);bad.office.task.contract.cap=1e10;a.ok(!P.valid(bad));
 const live=structuredClone(s);
 for(let i=0;i<150;i++)E.elapse(live,1);
 O.settle(s,150000);a.equal(s.envelope.signed13,3);a.ok(P.valid(s));a.ok(O.collect(s)>0);
 near(live.money,s.money);a.equal(live.signed,s.signed);a.equal(s.signed,7);a.equal(s.office.task,null);
 a.ok(V.idle(s).includes(x)&&V.available(s).includes(p));
 const low=office();a.ok(O.mandate(low,1,50000,false));low.money=1000;low.office.task.delay=1;
 E.elapse(low,1);a.equal(low.signed,4);a.equal(V.idle(low).length,1);
 const cancel=office();a.ok(O.mandate(cancel,1,50000,true)&&O.stop(cancel));E.elapse(cancel,200);a.equal(cancel.signed,4);
 let matched=0,rejected=0;
 for(let seed=0;seed<40;seed++){
  const fit=office(seed);a.ok(O.mandate(fit,1,50000,true));E.elapse(fit,45);
  if(fit.signed===5){matched++;a.ok(V.fit(fit.deals[0],fit.deals[0].client))}
  else{rejected++;a.ok(!V.fit(V.available(fit)[0],V.idle(fit)[0]))}
  const tight=office(seed);a.ok(O.mandate(tight,1,8000,false));E.elapse(tight,45);
  if(tight.signed===5)a.ok(tight.deals[0].paid<=8000);
  else a.ok(E.ask(tight,V.available(tight)[0])>8000)
 }
 a.ok(matched&&rejected)
});
test('Stars unlock specialist contacts, larger street benefits, bubble bonuses and starter shop',()=>{
 for(let stars=1;stars<=5;stars++){
  const s=V.start(83,0);s.money=2e6;
  for(let i=0;i<8;i++)lease(s);
  for(let i=0;i<3;i++)a.ok(O.buy(s,i));
  s.office.stars=stars-1;E.elapse(s,300);
  const fresh=O.branch(s);a.ok(P.valid(fresh));a.equal(fresh.office.level,stars===5?1:0);
  fresh.money=1e6;
  const p=lease(fresh),{p:q,x}=V.pair(fresh);x.f=p.client.f;
  a.ok(E.acquire(fresh,q.id,E.best(q),x.id,graph[0][p.land6][0]));
  a.equal(p.street,Math.round(p.base*(stars>=3?.08:.04)));
  a.equal(!!V.search(fresh,1,0).artist13,stars>=2);E.elapse(fresh,8);
  a.equal(E.prize(fresh,p),Math.floor((stars>=4?10:5)*E.bill(p).net/E.tickCost(fresh)));
  a.ok(P.valid(fresh))
 }
});
