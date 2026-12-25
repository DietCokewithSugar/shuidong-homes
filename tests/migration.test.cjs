const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {Engine:E,Venture:V,P}=Function('module',['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn {...module.exports,P:Platform}')({exports:{}});

// Saved by v0.11, seed 137. Four active leases, a bookmarked listing, and
// 28 seconds left until the first delivery of a three-pair New York order.
const legacy=()=>({
 v:1,
 folio:{"seed":3106163709,"dry":0,"stamps":{},"best":{"0":{"id":46,"t":0,"c":1,"r":0,"name":"锦江旧屋","room":603,"tags":[],"paid":5540,"ref":4720,"kind":"sub","units":1,"month":0,"lv":0,"ren":[],"starter":true},"4":{"id":48,"t":4,"c":3,"r":0,"name":"华山南苑","room":601,"tags":[],"paid":67150,"ref":81860,"kind":"sub","units":1,"month":0,"lv":0,"ren":[],"starter":false}},"wins":1},
 town:{"time":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"replies":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"projects":[0,0,0,0,0],"leads":[],"found":[],"hunt":null,"runs":0,"saved":0,"attempts":0},
 trial:false,
 seed:156346603,
 id:50,
 money:99999782960.43042,
 peak:100000000000,
 month:0.46389109577377297,
 time:17,
 stamp:0,
 first:0,
 city:1,
 weather:"sun",
 sound:true,
 log:[
  [1,"朋友介绍 · 找房",-300],
  [1,"邻里门店",-4200],
  [1,"街角小店",-1200],
  [1,"华盛顿里巷 · 签约",-126400],
  [1,"朋友介绍 · 找人",-2080],
  [1,"朋友介绍 · 找房",-2600],
  [1,"华山南苑 · 签约",-67150],
  [1,"朋友介绍 · 找人",-1120],
  [1,"朋友介绍 · 找房",-1400],
  [1,"雍和旧屋 · 签约",-11620],
  [1,"朋友介绍 · 找人",-720],
  [1,"朋友介绍 · 找房",-900],
  [1,"锦江旧屋 · 签约",-5540],
  [1,"朋友介绍 · 找人",-240],
  [1,"朋友介绍 · 找房",-300],
  [1,"失业后回到惠州，取出积蓄",18800]
 ],
 deals:[
  {"id":49,"renCost":0,"roll":2705812467,"club":0,"c":4,"t":4,"slot":4,"kind":"sub","r":0,"area":79,"attrs":[67,79,56,63,62,55],"app":12502400,"price":126400,"base":36827,"upstream":22926,"lv":0,"ren":[],"mode":0,"units":1,"name":"华盛顿里巷","room":604,"staged":0,"tags":[],"channel":0,"benchmark":141920,"client":{"id":4,"n":14,"c":4,"r":1,"j":0,"face":14,"name":"方律","job":"独立游戏制作人","f":1},"guest":14,"start":0,"paid":126400,"deposit":104912,"registered":true},
  {"id":48,"renCost":0,"roll":1759776622,"club":0,"c":3,"t":4,"slot":5,"kind":"sub","r":0,"area":65,"attrs":[67,80,42,60,76,65],"app":4953000,"price":67150,"base":17052,"upstream":9851,"lv":0,"ren":[],"mode":0,"units":1,"name":"华山南苑","room":601,"staged":0,"tags":[],"channel":0,"benchmark":81860,"client":{"id":3,"n":9,"c":3,"r":0,"j":0,"face":9,"name":"乔阿婆","job":"裁缝师傅","f":5},"guest":9,"start":0,"paid":67150,"deposit":55734,"registered":true},
  {"id":47,"renCost":0,"roll":1650359882,"club":0,"c":2,"t":0,"slot":4,"kind":"sub","r":0,"area":26,"attrs":[75,26,15,34,48,41],"app":1104300,"price":11620,"base":4732,"upstream":3264,"lv":0,"ren":[],"mode":0,"units":1,"name":"雍和旧屋","room":103,"staged":0,"tags":[],"channel":0,"starter":true,"benchmark":8750,"client":{"id":2,"n":7,"c":2,"r":0,"j":0,"face":7,"name":"苏晓","job":"建筑师","f":4},"guest":7,"start":0,"paid":11620,"deposit":9644,"registered":true},
  {"id":46,"renCost":0,"roll":2276193803,"club":0,"c":1,"t":0,"slot":0,"kind":"sub","r":0,"area":26,"attrs":[70,21,15,34,38,24],"app":333000,"price":5540,"base":2244,"upstream":1487,"lv":0,"ren":[],"mode":0,"units":1,"name":"锦江旧屋","room":603,"staged":0,"tags":[],"channel":0,"starter":true,"benchmark":4720,"client":{"id":1,"n":5,"c":1,"r":0,"j":0,"face":5,"name":"何丰","job":"川菜厨师","f":0},"guest":5,"start":0,"paid":5540,"deposit":4598,"registered":true}
 ],
 jobs:[],
 offers:[[],[],[],[],[]],
 days:0,
 count:0,
 earned:8730.430422462407,
 spent:225770,
 tickets:5,
 wait:0,
 rerolls:0,
 pity:0,
 flips:0,
 delivered:[],
 refits:0,
 badges:[0,2],
 types:{"0":0,"4":0},
 cities:[1,2,3,4],
 owned:[],
 goal:0,
 ads:0,
 record:18820,
 history:[[1,0],[1,514],[1,1349],[1,6438],[1,17109],[1,17964],[1,18820]],
 visits:0,
 saved:[{"id":50,"renCost":0,"roll":3151925423,"club":0,"c":1,"t":3,"slot":4,"kind":"sub","r":1,"area":51,"attrs":[83,60,56,73,74,52],"app":813100,"price":16000,"base":4028,"upstream":2470,"lv":0,"ren":[],"mode":1,"units":1,"name":"望江家园","room":301,"staged":0.46389109577377297,"tags":[5],"channel":0}],
 script:0,
 preference:1,
 reports:[],
 recent:[],
 daily:0,
 dayClaims:[],
 signed:4,
 subbed:4,
 biz:{"people":[{"id":4,"n":14,"c":4,"r":1,"j":0,"face":14,"name":"方律","job":"独立游戏制作人","f":1},{"id":3,"n":9,"c":3,"r":0,"j":0,"face":9,"name":"乔阿婆","job":"裁缝师傅","f":5},{"id":2,"n":7,"c":2,"r":0,"j":0,"face":7,"name":"苏晓","job":"建筑师","f":4},{"id":1,"n":5,"c":1,"r":0,"j":0,"face":5,"name":"何丰","job":"川菜厨师","f":0}],"seq":4,"paid":9660,"counts":[5,4,0],"pity":[5,4,0],"dry":0,"permit":true,"legacy":false,"lesson":false,"record":4},
 growth:{"xp":367,"done":[0,1,7,5,4],"bag":[6,5,4,3,2,1],"worn":[3,1,2],"drops":6,"seen":0},
 office:{"level":2,"stars":0,"task":{"c":4,"qty":3,"left":3,"price":4680,"period":45,"delay":28},"found":0,"notice":0},
});

function load(s,slot='property_journal_v6'){
 const saved=JSON.stringify(s);
 P.write(slot,saved);
 const r=P.load(!!s.trial);
 assert.equal(P.read(slot),saved);
 return r
}

test('五城正式档保留租约、租客、精确账目、图鉴、收藏及跨城派单，迁移仅一次',()=>{
 const s=legacy(),r=load(s);
 assert.equal(r.atlas,2);
 assert.deepEqual(r.cities,[1,2]);
 assert.deepEqual(r.deals.map(h=>h.c),[2,2,1,1]);
 assert.deepEqual(r.deals.map(h=>h.id),s.deals.map(h=>h.id));
 assert.deepEqual(r.biz.people.map(x=>x.c),[2,2,1,1]);
 assert.equal(r.folio.best[4].c,2);
 assert.equal(r.saved[0].id,50);
 assert.equal(r.saved[0].c,1);
 assert.equal(r.money,s.money);
 assert.equal(r.seed,s.seed);
 assert.equal(E.totals(r).net,18820);
 assert.deepEqual(r.office.task,{...s.office.task,c:2});
 P.save(r);assert.deepEqual(P.load(),r);
 E.elapse(r,28);
 assert.equal(r.office.task.left,2);
 assert.equal(r.offers[2].length,1);
 assert.equal(V.idle(r,2).length,1);
 assert.equal(r.biz.paid,s.biz.paid+4680);
 assert.equal(r.city,1);
 assert.ok(P.valid(r))
});

test('旧两城各 12 套合并后可逐套消化，改价或满库停单，不扣钱不补抽',()=>{
 const s=legacy();
 for(let c=1;c<5;c++)for(let i=0;i<12;i++)s.offers[c].push({...s.saved[0],c,id:++s.id});
 const r=load(s);
 assert.deepEqual(r.offers.map(a=>a.length),[0,24,24,0]);
 assert.equal(r.office.task,null);assert.equal(r.office.notice,2);
 assert.deepEqual(r.offers[2].map(x=>x.id),s.offers[3].concat(s.offers[4]).map(x=>x.id));
 assert.equal(V.search(r,0,0),null);
 while(r.offers[1].length>=12)assert.ok(V.drop(r,0,r.offers[1][0].id));
 assert.ok(V.search(r,0,0));assert.equal(r.offers[1].length,12);
 assert.deepEqual(load(r),r);
 for(const [c,price] of [[1,540],[3,2520]]){
  const q=legacy();
  Object.assign(q.office.task,{c,price});
  const migrated=load(q);
  assert.equal(migrated.office.task,null);
  assert.equal(migrated.office.notice,2);
  assert.equal(migrated.biz.paid,q.biz.paid);
  assert.equal(migrated.money,q.money);assert.equal(migrated.seed,q.seed)
 }
});

test('合并时保留原税率、不同共建加成及各工程，马尔代夫可另开工并独立交付',()=>{
 const s=legacy();
 s.owned=[1,2,3,4];s.delivered=[1,2,3,4];
 s.town.projects=[0,2,1,1,2];
 for(const p of [...s.deals,...s.saved])p.club=s.town.projects[p.c];
 for(let c=0;c<5;c++){
  const id=++s.id,home={...s.saved[0],id:++s.id,kind:'dev',c,club:s.town.projects[c],upstream:0};
  s.jobs.push({id,c,k:0,t:4,count:6,name:'社区公寓',months:36,cost:1e6,start:0,due:36,app:1e6,home})
 }
 const r=load(s);
 assert.deepEqual(r.owned,[1,2]);assert.deepEqual(r.delivered,[1,1,2,2]);
 assert.deepEqual(r.town.projects,[0,1,2,0]);
 assert.deepEqual(r.deals.map(h=>h.club),[2,1,1,2]);
 assert.equal(E.Town.max(r.saved[0]),4);
 assert.equal(E.bill(r.jobs[3].home).tax,Math.round(s.jobs[3].home.app*.008/12));
 r.city=3;assert.ok(E.begin(r,0));assert.equal(r.jobs.length,6);
 for(const expedited of [-1,37,'30',NaN]){
  const bad=structuredClone(r);bad.jobs.at(-1).expedited=expedited;
  assert.equal(P.valid(bad),false)
 }
 r.jobs.at(-1).expedited=12;
 assert.deepEqual(load(r),r);
 r.month=42;
 for(const job of r.jobs.slice())assert.ok(E.deliver(r,job.id,1));
 assert.equal(r.jobs.length,0);
 assert.deepEqual(load(r),r)
});

test('早期无街坊档也可迁移，信件不延时，旧沙盘与正式档隔离',()=>{
 const s=legacy();s.trial=true;
 delete s.town;delete s.folio;
 for(const p of [...s.deals,...s.saved])delete p.club;
 const r=load(s,'property_journal_v1_lab');
 assert.deepEqual(r.town,E.Town.make());
 assert.equal(r.deals.length,4);
 assert.ok(P.valid(r));
 const q=legacy();q.town.time[3]=120;q.town.time[4]=118;q.town.time[9]=350;
 const active=load(q);
 assert.equal(E.Town.remaining(active,3),0);
 assert.equal(E.Town.remaining(active,4),2);
 assert.equal(E.Town.remaining(active,9),10);
 assert.deepEqual(P.load(true),r)
});

test('拒绝借合并掩盖跨城关系、无效委托、非授权共建、超额房源或非法税率',()=>{
 for(const change of [
  s=>s.deals[1].club=2,
  s=>s.town.projects[1]=5,
  s=>s.town.time[3]=121,
  s=>s.biz.people[0].c=3,
  s=>s.deals[0].client.c=3,
  s=>s.deals[1].guest=13,
  s=>s.saved[0].legacyTax=.005,
  s=>s.office.task.price=1,
  s=>s.office.task.delay=0,
  s=>s.office.task.c=9,
  s=>s.city='2'
 ]){
  const s=legacy();change(s);assert.equal(load(s),null)
 }
 const s=V.start(123,0);s.money=s.peak=1e8;s.city=1;
 for(let i=0;i<12;i++)assert.ok(V.search(s,0,0));
 assert.ok(P.valid(s));
 for(const change of [
  q=>q.offers[1].push({...q.offers[1][0],id:++q.id}),
  q=>q.offers[1][0].legacyTax=.005,
  q=>Object.assign(q.offers[1][0],{oldClub:true,club:1})
 ]){
  const q=structuredClone(s);change(q);assert.equal(P.valid(q),false)
 }
});
