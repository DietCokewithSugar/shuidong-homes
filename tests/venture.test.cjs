'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const {E,V,P}=Function('module',['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn {E:Engine,V:Venture,P:Platform}')({});
const copy=v=>JSON.parse(JSON.stringify(v));
const sign=(s,p,x)=>E.acquire(s,p.id,E.best(p),x?.id);
const first=(s)=>{const p=V.search(s,0,0),x=V.search(s,1,0);a.ok(sign(s,p,x));return p};
test('Two directions × nine fee pairs × 100 seeds, no free lead or rent without contract',()=>{
 for(let k=0;k<2;k++)for(let j=0;j<3;j++)for(let t=0;t<3;t++)for(let i=1;i<=100;i++){
  let s=V.start(i*1337,0);
  a.equal(V.available(s).length+V.pool(s).length,0);a.equal(V.search(s,2,j),null);a.equal(E.refresh(s,0),false);
  let u=V.search(s,k,j);a.ok(u);a.equal(E.elapse(s,200),0);
  let v=V.search(s,1-k,t),p=k?v:u,x=k?u:v;a.ok(v);
  a.equal(s.money,18800-V.fee(s,k,j)-V.fee(s,1-k,t));a.equal(E.elapse(s,100),0);
  a.equal(sign(s,p),false);a.equal(sign(s,p,x),true);a.equal(sign(s,p,x),false);
  const b=E.bill(p);a.ok(b.net>0);a.equal(b.net,b.gross-b.vacancy+b.guest-b.up-b.service);a.equal(E.elapse(s,8),b.net);
  a.equal(s.subbed,1);a.equal(V.permit(s),false);a.ok(P.valid(copy(s)));
 }
});
test('Opening reserve protects a viable pair even when the player repeatedly rerolls',()=>{
 for(let k of [0,1])for(let n=1;n<=80;n++){
  let s=V.start(n,1);
  for(let j of [2,1,0])while(V.search(s,k,j)){}
  const amount=s.money,seed=s.seed;a.equal(V.search(s,k,2),null);a.equal(s.money,amount);a.equal(s.seed,seed);
  a.ok(V.search(s,1-k,0));
  const p=V.available(s).sort((p,q)=>E.ask(s,p)-E.ask(s,q))[0];a.ok(sign(s,p,V.idle(s)[0]));a.ok(s.money>=0);a.ok(P.valid(copy(s)))
 }
});
test('No contract or secondary deposit can be charged twice. Reassigning releases the renter',()=>{
 let s=V.start(122,0),p=first(s),x=p.client,y=V.search(s,1,2),q=V.search(s,0,0);
 a.ok(!sign(s,q,x));a.ok(V.link(s,p.id,y.id));a.equal(V.host(s,x.id),undefined);
 a.equal(p.client.id,y.id);a.ok(!V.link(s,p.id,y.id));a.ok(sign(s,q,x));
 a.ok(!V.permit(s));E.elapse(s,60);a.ok(V.permit(s));a.ok(P.valid(copy(s)));
 const m=s.money;a.ok(E.remove(s,p.id));a.equal(V.host(s,y.id),undefined);a.equal(s.money,m+p.deposit);
 a.ok(P.valid(copy(s)));a.ok(!E.remove(s,p.id));a.equal(s.money,m+p.deposit);
});
test('Pity counters are independent, persist, and all three trigger at draw eight. Fifth ownership lead can be forced to urgent',()=>{
 let s=V.start(10,1);s.money=1e7;s.biz.permit=true;s.biz.record=30;s.biz.pity=[7,7,7];s.biz.dry=4;
 for(let k=0;k<3;k++){P.save(s);s=P.load();a.equal(s.biz.pity[k],7);let p=V.search(s,k,0);a.ok(p.r>=3);a.equal(s.biz.pity[k],0);if(k!==1)a.ok(p.tags.length>=2);if(k===2)a.ok(p.urgent)}
 a.equal(s.biz.dry,0);a.ok(P.valid(s))
});
test('60,000 independent non-pity samples, channel rates within 1.5 percentage points',()=>{
 for(let k=0;k<2;k++)for(let j=0;j<3;j++){
  const s=V.start(77777+k*1387+j,0);let hits=0;s.money=1e10;s.biz.record=30;
  for(let i=0;i<10000;i++){
   s.biz.pity[k]=0;s.biz.people=[];s.offers[0]=[];const p=V.search(s,k,j);
   hits+=+(p.r>=2);if(k===0&&p.r===4)a.equal(p.tags.length,3)
  }
  a.ok(Math.abs(hits/10000-[.06,.23,.50][j])<.015,String(hits));console.log('group',k,j,hits)
 }
});
test('A tenant preference adds exactly 2.5 points on passing 70. Refit never destroys the catalogue',()=>{
 let s=V.start(707,1),p=first(s),x=p.client;const rate=V.premium(x);p.attrs[x.f]=69;
 a.equal(E.bill(p).guest,Math.round(p.base*rate/1000));a.ok(E.upgrade(s,p.id,x.f));
 p=s.deals[0];a.equal(E.bill(p).guest,Math.round(p.base*(rate+25)/1000));a.ok(E.remove(s,p.id));
 a.equal(s.folio.best[p.t].id,p.id);a.equal(s.folio.best[p.t].lv,1);a.equal(s.types[p.t],p.r);a.ok(P.valid(copy(s)))
});
test('Saved main game cannot be overwritten by a new-player session, even after reload',()=>{
 let s=V.start(8,1);let p=first(s);P.save(s);let l=V.start(2,2);l.biz.lesson=true;V.search(l,1,2);P.save(l);
 a.deepEqual(P.load().deals[0],p);a.equal(P.load().money,s.money);a.ok(!P.available(l).rank);
 let bad=copy(s);bad.biz.people[0].name='<svg>';a.ok(!P.valid(bad));bad=copy(s);bad.biz.people[0].r=9;a.ok(!P.valid(bad));
});
test('Legacy v3 keeps real contracts, pinned leads and net cash flow and discards the old free shelf',()=>{
 const s=E.newGame(6,2);let [p,q]=E.listed(s);a.ok(E.reserve(s,q.id));a.ok(sign(s,p));let net=E.totals(s).net;
 let updated=V.enter(copy(s));a.equal(V.available(updated)[0].id,q.id);a.equal(E.totals(updated).net,net);a.equal(updated.offers[0].length,0);
 a.ok(updated.biz.legacy);a.ok(P.valid(updated))
});
test('Every channel respects quality gates, including the eighth draw. Track only peak active units.',()=>{
 const ranks=[0,1,2,4,8,15,30],expected=[[0,0,0],[20,60,150],[100,300,700],[200,700,1600],[350,1200,2700],[500,1800,4000],[600,2300,5000]];
 a.deepEqual(V.levels,ranks);
 for(const [i,active] of ranks.entries()){
  let s=V.start(17299+i,2);s.money=1e9;s.biz.record=active;s.biz.permit=true;
  for(let j=0;j<3;j++){
   const w=V.weights(s,j);a.equal(w.reduce((a,b)=>a+b),10000);a.equal(w.slice(2).reduce((a,b)=>a+b),expected[i][j]);
   for(let k=0;k<3;k++){
    if(!i&&k===2)continue;
    for(let rep=0;rep<50;rep++){
     s.biz.pity[k]=7;s.biz.people=[];s.offers[0]=[];
     const p=V.search(s,k,j);a.ok(p.r>=V.floor(s));
     if(!i){a.equal(p.r,1);if(k===0){a.ok(p.starter);a.ok(p.t<=1);a.ok(!p.tags.some(t=>t>=6))}}
     if(active<4)a.ok(p.r<3);if(active<8)a.ok(p.r<4);
     if(p.r>=3&&k!==1){a.ok(p.tags.filter(t=>t>=6).length>=p.r-2);a.equal(new Set(p.tags.map(x=>x%6)).size,p.tags.length)}
    }
   }
  }
 }
 let s=V.start(119,5);s.money=1e7;
 let p=first(s);for(let n=0;n<12;n++){const x=p.client;a.ok(E.remove(s,p.id));p=V.search(s,0,0);a.ok(sign(s,p,x));a.equal(s.biz.record,1)}
 for(let n=0;n<7;n++)first(s);
 a.equal(s.biz.record,8);a.ok(E.remove(s,p.id));a.equal(s.biz.record,8);a.ok(P.valid(copy(s)));
 delete s.biz.record;P.write('property_journal_v4',JSON.stringify(s));a.equal(V.enter(copy(s)).biz.record,7);
});
test('Negotiation samples from paid searches match 20, 12 and 6 percent, including rejections',()=>{
 let s=V.start(73,1);s.money=1e10;
 for(const [i,rate] of [.20,.12,.06].entries()){
  let wins=0;
  for(let n=0;n<10000;n++){
   s.offers[0]=[];const p=V.search(s,0,n%3);
   const r=E.Town.haggle(s,p.id,i);a.equal(E.Town.haggle(s,p.id,0),false);
   wins+=+(r.cut>0)
  }
  a.ok(Math.abs(wins/10000-rate)<.015,wins+' wins');console.log('negotiation',i,wins)
 }
});
test('No timed mail. Local exclusives come from paid searches and can be purchased once.',()=>{
 const s=V.start(139,1);s.money=1e9;
 for(let i=0;i<15;i++)first(s);
 E.elapse(s,900);a.ok(V.permit(s));a.ok(!s.town.replies.some(Boolean));a.equal(s.town.leads.length,0);
 a.ok(E.Town.fund(s,0,1));
 for(let i=0;i<500&&s.town.found.length<3;i++){
  s.offers[0]=[];let h=V.search(s,2,0);
  if(h.signature!=null){a.ok(P.valid(copy(s)));a.ok(sign(s,h));a.ok(!sign(s,h));a.ok(P.valid(copy(s)))}
 }
 a.equal(s.town.found.length,3);a.equal(s.town.leads.length,0)
})

test('Importing the legacy v4 slot initializes the peak from rented units and preserves leads and customers',()=>{
 const s=V.start(773,1);first(s);first(s);V.search(s,0,0);V.search(s,1,0);
 delete s.biz.record;
 const older=JSON.stringify(s),platform=Function('module',['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn Platform')({});
 platform.write('property_journal_v4',older);const loaded=V.enter(platform.load());
 a.equal(loaded.biz.record,2);a.deepEqual(loaded.deals,s.deals);a.deepEqual(loaded.offers,s.offers);a.deepEqual(loaded.biz.people,s.biz.people);
 platform.save(loaded);a.equal(platform.read('property_journal_v4'),older);a.deepEqual(platform.load(),loaded)
});

test('A listing prefers the best idle tenant unless the player explicitly selects another',()=>{
 const s=V.start(1,0);s.money=1000000;
 const p=V.search(s,0,0);for(let i=0;i<5;i++)a.ok(V.search(s,1,0));
 const options=V.idle(s).sort((a,b)=>V.extra(p,b)-V.extra(p,a)),best=options[0],other=options.at(-1);
 a.ok(V.extra(p,best)>V.extra(p,other));
 a.equal(V.pick(s,p),best);a.equal(V.pick(s,p,other.id),other);
 a.equal(V.pick(s,p,-1),best);
 a.equal(E.investment(s,p,V.pick(s,p)).net,E.investment(s,p,best).net);
 a.ok(sign(s,p,other));a.notEqual(V.pick(s,p,other.id)?.id,other.id);
 a.ok(P.valid(copy(s)));
});
