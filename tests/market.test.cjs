const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
const get=n=>fs.readFileSync('src/'+n+'.js','utf8');
const {E,P,M}=Function('module',[get('config'),get('economy'),get('services'),'return {E:Engine,P:Platform,M:Market}'].join('\n'))({exports:{}});
const launch=(seed=42)=>E.newGame(seed,0),buy=(s,p)=>E.acquire(s,p.id,E.best(p));
const clone=structuredClone;
test('Five calendars reset on month 6, bounded sectors, old listings stick and new listings reprice',()=>{
 for(let n=1;n<=40;n++){
  const s=launch(n);
  const h=s.offers[0][3];const ask=E.ask(s,h);
  assert(buy(s,s.offers[0][0]));assert(E.reserve(s,h.id));
  let a=M.event(s,0);E.elapse(s,47);assert.deepEqual(M.event(s,0),a);E.elapse(s,1);
  assert.equal(M.event(s,0).until,12);assert.equal(E.ask(s,h),ask);
  const t=clone(s);E.elapse(s,1440);for(let k=0;k<10;k++)E.elapse(t,144);
  assert.equal(M.fair(s,h),M.fair(t,t.saved[0]));assert(Math.abs(s.money-t.money)<1e-7);assert(P.valid(s));
  for(let c=0;c<5;c++)for(let d=0;d<=360;d+=2)for(let i of [0,2,7,10]){
   const v=M.index(s,c,d,i);assert(v>=.88&&v<=1.12)
  }
 }
 let s=launch(),t=clone(s);t.month=93;
 const m=E.gen(s,0,7,'own',3),n=E.gen(t,0,7,'own',3);
 assert.deepEqual(m.tags,n.tags);assert.notEqual(m.price,n.price);assert.notEqual(E.plan(s,0,0).cost,E.plan(t,0,0).cost)
});
test('Fifth search protection works together with the 8th quality and targeted options',()=>{
 for(const mode of [0,1,2])for(let n=1;n<=60;n++){
  const s=launch(n);s.folio.dry=4;s.pity=7;assert(E.refresh(s,mode));assert.equal(s.folio.dry,0);assert.equal(s.pity,0);
  assert(s.offers[0][8].r>=3);assert(s.offers[0].some(p=>p.urgent&&p.kind==='own'&&M.gap(s,p)>.20));assert(P.valid(s));
 }
});
test('Fresh urgent sales have no immediate arbitrage even after top negotiation and refits',()=>{
 for(let i=1;i<=200;i++){
  const s=launch(i);s.money=1e9;E.update(s);s.folio.dry=4;E.refresh(s);
  const h=E.listed(s).find(p=>p.urgent);h.cut=12;const money=s.money;assert(buy(s,h));
  assert(E.value(s,h)<h.paid);for(let k of [1,4,5])assert(E.upgrade(s,h.id,k));
  const after=s.deals[0];assert(E.value(s,after)<after.paid+after.renCost);
  assert(E.remove(s,h.id));assert(s.money<money);assert.equal(s.folio.wins,1);assert(!E.remove(s,h.id));assert(P.valid(s))
 }
});
test('The gallery survives sale, preserves higher grades, pagination and repeated renovations never count a find twice',()=>{
 const s=launch();s.money=1e9;E.update(s);
 const h=s.offers[0][2];h.tags=[5,10,7];h.r=4;h.price=5000;assert(buy(s,h));
 const w=s.folio.wins;assert.equal(w,1);assert.equal(Object.keys(s.folio.stamps).length,3);
 let cash=s.money;const preview=E.improve(s,h,4),quoted=E.bill(preview.p).net;
 assert.equal(s.money,cash);assert.equal(h.lv,0);assert(Math.abs(M.benefits(preview.p).rent-M.benefits(h).rent-.005)<1e-10);
 assert(E.upgrade(s,h.id,4));assert.equal(E.bill(s.deals[0]).net,quoted);
 assert.equal(s.money,cash-preview.cost);assert.equal(s.folio.wins,w);
 assert(!E.upgrade(s,h.id,4));assert(E.upgrade(s,h.id,1));assert.equal(M.pairs(s.deals[0]),1);
 assert.equal(s.folio.stamps[10].lv,2);assert(E.remove(s,h.id));
 const h2=s.offers[0][0];h2.tags=[10];assert(buy(s,h2));assert.equal(s.folio.stamps[10].id,h.id);
 assert(P.valid(s));P.save(s);assert.deepEqual(P.load().folio,s.folio);
});
test('Price uplift and rent bonus are capped for all three-gold combinations, no repeated feature axis',()=>{
 const s=launch();let three=0,urgent=0,quality=0;
 for(let k=0;k<20000;k++){
  const h=E.gen(s,k%5,k%16,'own',0);assert(M.validTags(h.tags));assert(h.tags.length<=3);
  if(h.r===4)assert.equal(h.tags.length,3);if(h.r>=3){assert(h.tags.length>=2);quality++}
  if(h.tags.length===3)three++;if(h.urgent)urgent++;
  h.lv=4;h.ren=[0,3,1,4];assert(M.benefits(h).price<=.06);assert(M.benefits(h).rent<=.085)
 }
 assert(three>40&&three<200);assert(urgent>475&&urgent<850);assert(quality>450&&quality<800);
 console.log({sample:20000,three,urgent,quality})
});
test('Cross-band management fees are continuous and refit previews agree with actual net including overhead',()=>{
 for(let n of [150000,1500000,3000000])assert.equal(E.pooled(n),E.pooled(n-1)+1-Math.round((E.adminFee(n)-E.adminFee(n-1))));
 assert.equal(E.adminFee(4000000)-E.adminFee(3000000),600000);
 const s=launch();s.money=1e11;E.update(s);s.city=4;for(let n=0;n<4;n++){for(let h of E.listed(s).slice(3))assert(buy(s,h));E.refresh(s)}
 const p=s.deals[0],a=E.totals(s),u=E.improve(s,p,1);assert(a.before>3000000);
 const expected=E.pooled(a.before-E.bill(p).net+E.bill(u.p).net);assert(E.upgrade(s,p.id,1));assert.equal(E.totals(s).net,expected);
 assert.equal(E.elapse(s,8),expected);assert(P.valid(s))
});
test('v2 migration preserves deposits, homes and paid amounts and retains the original file',()=>{
 const s=launch();assert(buy(s,s.offers[0][0]));E.upgrade(s,s.deals[0].id,1);delete s.folio;
 for(let h of [...s.offers.flat(),...s.deals])for(let k of ['registered','urgent','tags','renCost','benchmark'])delete h[k];
 const session=Function('module',[get('config'),get('economy'),get('services'),'return Platform'].join('\n'))({exports:{}});
 let raw=JSON.stringify(s);session.write('property_journal_v2',raw);
 const migrated=session.load();assert(migrated);assert.equal(session.read('property_journal_v3'),undefined);
 assert(P.valid(s));assert.equal(s.deals[0].deposit,2282);assert.equal(s.deals[0].paid,2750);assert.equal(s.folio.wins,0);assert.deepEqual(s.deals[0].ren,[1]);
 assert.deepEqual(migrated,s);session.save(migrated);assert.equal(session.read('property_journal_v2'),raw);assert.deepEqual(s,session.load())
});
test('Malformed collections, future records and illegal upgrades cannot be loaded',()=>{
 const s=launch();buy(s,s.offers[0][2]);for(const change of [
  h=>h.folio.stamps[10].name='<img>',h=>h.folio.dry=5,h=>h.folio.seed=-1,h=>h.folio.best[2].month=1000,
  h=>h.deals[0].tags=[1,7],h=>h.deals[0].tags=[12],h=>h.deals[0].tags=null,h=>h.deals[0].renCost=-9,
  h=>Object.assign(h.deals[0],{lv:2,ren:[1,1]}),h=>h.folio.wins=5]){
  let c=clone(s);change(c);assert(!P.valid(c))
 }
});
