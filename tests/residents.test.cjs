const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
const src=n=>fs.readFileSync('src/'+n+'.js','utf8');
const {E,P,S,C,B}=Function('module',src('config')+'\n'+src('economy')+'\n'+src('services')+'\nreturn {E:Engine,P:Platform,S:SERVICES,C:CITY,B:BADGES}')({});
const start=()=>E.newGame(346127,0),buy=(s,p)=>E.acquire(s,p.id,E.best(p)),led=s=>E.totals(s);
const T=E.Town;
test('A pre-neighborhood save migrates with the original assets and separate sandbox',()=>{
 const s=start();assert(buy(s,E.listed(s)[2]));delete s.town;
 for(const h of [...s.offers.flat(),...s.deals]){delete h.roll;delete h.club}
 P.write('property_journal_v1',JSON.stringify(s));
 const r=P.load();assert.deepEqual(r.deals,s.deals);assert.deepEqual(r.town,T.make());assert(P.valid(r));
 assert.equal(P.load(true),null);assert(T.invite(r,3,0));P.save(r);assert.deepEqual(P.load(),r)
});
test('One negotiation per listing, even after bookmarking or reloading',()=>{
 let s=E.newGame(9,0),p=s.offers[0][2];assert.equal(T.haggle(s,p.id,8),false);
 const q=T.haggle(s,p.id,0);assert.equal(q.cut,3);assert.equal(q.less,270);assert(!T.haggle(s,p.id,1));
 E.reserve(s,p.id);E.refresh(s);P.save(s);let r=P.load();assert.equal(E.ask(r,r.saved[0]),8680);
 assert(!T.haggle(r,p.id,2));assert(buy(r,r.saved[0]));assert.equal(r.town.saved,270);assert.equal(r.town.attempts,1);assert(P.valid(r));
 let seen=new Set();for(let seed=7;seed<70;seed++)seen.add(T.haggle(E.newGame(seed,0),3,2).cut);
 assert.deepEqual(seen,new Set([0,12]))
});
test('Resident moves, 45-second clock, locked quote, one-time collection and sale',()=>{
 const s=start(),p=E.listed(s)[2],q=E.listed(s)[1];assert(buy(s,p));assert.equal(T.match(p,0),2);
 assert(!T.invite(s,3,4));assert(!T.invite(s,1,0));assert(T.invite(s,3,0));assert.equal(led(s).guest,114);
 assert(buy(s,q));E.elapse(s,17);assert(T.invite(s,q.id,0));assert.equal(p.guest,undefined);assert.equal(led(s).guest,36);
 assert(!T.intro(s,0,1));E.remove(s,q.id);E.elapse(s,60);assert.equal(T.remaining(s,0),28);assert(T.invite(s,p.id,0));
 E.elapse(s,28);const h=T.intro(s,0,1);assert.equal(h.price,37664);assert(!T.intro(s,0,2));assert(!T.haggle(s,h.id,0));
 E.refresh(s);assert(E.listed(s).includes(h));assert(P.valid(s));E.elapse(s,8000);assert(buy(s,h));assert(!buy(s,h));assert.equal(s.town.leads.length,0);assert(led(s).tax>0);
 assert(E.remove(s,h.id));assert(!E.listed(s).includes(h));assert.deepEqual(s.town.found,[0]);assert(P.valid(s))
});
test('A cash referral pays once and keeps the same address at full price',()=>{
 const s=start(),p=E.listed(s)[2];buy(s,p);T.invite(s,p.id,0);E.sync(s,45000);
 let old=s.money;assert(!T.intro(s,0,7));const h=T.intro(s,0,2);assert.equal(h.price,42800);
 assert.equal(s.money-old,2300);assert(!T.intro(s,0,2));assert.equal(s.money-old,2300);assert(P.valid(s));
 const invalid=structuredClone(s);invalid.town.leads[0].signature=3;assert(!P.valid(invalid))
});
test('All 18 introductions and all city choices work including listings, construction and upgrades',()=>{
 for(const scheme of [1,2]){
  const s=start();s.money=1e11;E.update(s);
  for(let c=0;c<4;c++){
   s.city=c;assert(!T.fund(s,c,scheme));let entries=E.listed(s).slice(0,3);
   for(let i=0;i<3;i++){
    let p=entries[i];p.attrs.fill(94);assert(buy(s,p));assert(T.invite(s,p.id,[0,6,12,15][c]+i))
   }
   E.elapse(s,550);
   for(let i=0;i<3;i++){let lead=T.intro(s,[0,6,12,15][c]+i,1);assert(lead);assert(buy(s,lead))}
   if(c===1||c===2)for(let i=0;i<3;i++){const id=(c===1?3:9)+i;assert(T.invite(s,entries[i].id,id));E.elapse(s,550);assert(buy(s,T.intro(s,id,1)))}
   let pending=E.listed(s)[0];E.reserve(s,pending.id);
   let initial=E.improve(s,entries[0],1);assert(T.fund(s,c,scheme));assert(!T.fund(s,c,3-scheme));
   assert.equal(pending.club,scheme);assert(E.refresh(s));assert(E.listed(s).every(p=>p.club===scheme));
   assert.equal(E.improve(s,entries[0],1).cost,scheme===1?initial.cost:Math.round(entries[0].base*.42*.7));
   for(let i=0;i<3;i++)assert(E.upgrade(s,entries[0].id,i));assert.equal(E.upgrade(s,entries[0].id,3),scheme===2);
   assert(P.valid(s));assert.equal(led(s).club>0,scheme===1);
  }
  assert.equal(s.town.found.length,18);assert.deepEqual(s.town.projects,Array(4).fill(scheme));
  for(let c=0;c<4;c++){s.city=c;assert(E.begin(s,0));assert.equal(s.jobs.at(-1).home.club,scheme)}
  assert(P.valid(s))
 }
});
test('Enhanced searches charge exactly two or three tickets and protect the requested category',()=>{
 const s=start();s.types=Object.fromEntries(Array.from({length:16},(_,i)=>[i,1]));delete s.types[14];
 assert(E.refresh(s,1));assert.equal(s.tickets,3);assert.equal(s.offers[0][5].t,14);assert(E.refresh(s,2));
 assert.equal(s.tickets,0);assert(s.offers[0][2].kind==='sub'&&s.offers[0][2].r>=2);assert(!E.refresh(s));E.elapse(s,450);
 s.types[14]=0;assert(!E.refresh(s,1));assert.equal(s.tickets,5);assert(P.valid(s))
});
test('Progressive management overhead has no cliff, the ledger reconciles and idle accrual matches it',()=>{
 for(const [value,cost] of [[149999,0],[150000,0],[250000,28000],[1500000,378000],[1600000,422000]])assert.equal(E.adminFee(value),cost);
 for(let n=0;n<2000000;n+=37)assert(E.pooled(n+1)>=E.pooled(n));
 const s=start();s.money=1e11;E.update(s);s.city=2;
 for(let p of E.listed(s).slice(3))assert(buy(s,p));
 const a=led(s);assert(a.admin>0);assert.equal(a.before,a.gross-a.up-a.vacancy-a.service-a.tax+a.guest+a.club);
 assert.equal(a.net,a.before-a.admin);assert.equal(E.elapse(s,8),a.net);assert(P.valid(s))
});
test('The offline search never auto-buys or spends cash, survives reload, and shares the freelance budget',()=>{
 let s=start();assert(!T.scan(s,0));assert(buy(s,E.listed(s)[2]));const cash=s.money;
 assert(T.scan(s,0));assert(!T.scan(s,1));assert.equal(s.money,cash);const h=s.town.hunt;
 assert.equal(h.volume,12);assert.equal(s.visits,1);assert.equal(h.duration,30);assert(!E.listed(s).includes(h.p));assert(!T.dismiss(s,h.p.id));
 E.sync(s,29000);assert(!T.ready(s));assert(!buy(s,h.p));assert(P.valid(s));
 P.save(s);s=P.load();E.sync(s,30000);assert(T.ready(s));assert.equal(s.deals.length,1);
 const q=s.town.hunt.p;assert.deepEqual(q,h.p);assert(E.listed(s).includes(q));assert(E.refresh(s));assert(E.listed(s).includes(q));assert(P.valid(s));
 assert(T.haggle(s,q.id,0));E.elapse(s,900);assert(buy(s,q));assert(!s.town.hunt);assert(!buy(s,q));
 assert(T.scan(s,1,false));assert.equal(s.town.hunt.p.kind,'own');assert.equal(s.town.hunt.duration,900);E.elapse(s,901);assert(T.dismiss(s,s.town.hunt.p.id));
 s.types={0:1,1:1,2:1};assert(T.scan(s,2));assert.equal(s.town.hunt.volume,18);assert(s.town.hunt.p.t>2);
 for(let i=0;i<3;i++)assert(E.work(s));assert(!E.work(s));assert(P.valid(s));
 E.elapse(s,901);T.dismiss(s,s.town.hunt.p.id);assert(!T.scan(s,1));
 E.sync(s,86400000);assert(T.scan(s,1));assert(P.valid(s));s.town.hunt.left=-1;assert(!P.valid(s))
});
test('Malformed claims, multiple addresses and unauthorized street projects fail validation',()=>{
 let s=start();s.money=100000;buy(s,E.listed(s)[2]);buy(s,E.listed(s)[1]);T.invite(s,3,0);
 for(const change of [q=>q.town.replies[0]=1,q=>q.deals[0].guest=0,q=>q.town.projects[1]=1,q=>q.town.time[0]=46,q=>q.town.hunt={},q=>q.town.found=[3]]){
  let r=structuredClone(s);change(r);assert(!P.valid(r))
 }
});
