'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const {M,V,E,P}=Function('module',['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+
 '\nreturn {M:Market,V:Venture,E:Engine,P:Platform}')({});
const pair=s=>[V.search(s,0,0),V.search(s,1,0)];
test('The house estimate on a sublet is independent of the deposit and does not add ownership to net worth',()=>{
 const s=V.start(470,1),[p,x]=pair(s);
 a.ok(E.acquire(s,p.id,E.best(p),x.id));
 const before=JSON.stringify(s),worth=E.worth(s),price=M.appraisal(s,p);
 a.equal(price,M.fair(s,{...p,kind:'own'}));
 a.notEqual(price,p.deposit);a.equal(E.value(s,p),p.deposit);
 a.equal(E.worth(s),worth);a.equal(JSON.stringify(s),before);
 a.notEqual(price,M.appraisal(s,p,10));
 a.equal(M.appraisal(s,p,10),M.appraisal({...s,month:s.month+10},p))
});
test('Portfolio estimates include city, renovation and all units exactly once',()=>{
 const s=V.start(5,1);
 for(let c=0;c<5;c++){
  const p=E.gen(s,c,9,'dev',1,2);p.units=16;p.lv=2;p.ren=[1,2];
  const price=Math.round(16*p.app*M.index(s,c,0,p.t)*(1.03+M.benefits(p).price));
  a.equal(M.appraisal(s,p),price);a.equal(M.fair(s,p),price)
 }
});
test('Starring preserves the original roll, protects against dropping it and still allows signing after reload',()=>{
 const s=V.start(872,1),[p,x]=pair(s),before=[s.money,s.seed,...s.biz.pity];
 a.ok(E.reserve(s,p.id));a.ok(!V.drop(s,0,p.id));
 const r=JSON.parse(JSON.stringify(s));a.ok(P.valid(r));
 a.deepEqual([r.money,r.seed,...r.biz.pity],before);a.equal(r.saved[0].id,p.id);
 a.ok(E.acquire(r,p.id,E.best(p),x.id));a.equal(r.saved.length,0);
 a.equal(r.deals[0].client.id,x.id);a.ok(!V.drop(r,1,x.id));a.ok(P.valid(r))
});
test('Unstar, give up and goodbye remove only the chosen result without any other fee or reroll',()=>{
 const s=V.start(900,1),[p,x]=pair(s),[q,y]=pair(s);
 const before=[s.money,s.seed,...s.biz.counts,...s.biz.pity];
 a.ok(E.reserve(s,p.id));a.ok(E.reserve(s,p.id));
 a.ok(V.drop(s,0,p.id));a.ok(!V.drop(s,0,p.id));
 a.ok(V.drop(s,1,x.id));a.ok(!V.drop(s,1,x.id));
 a.deepEqual(V.available(s),[q]);a.deepEqual(V.idle(s),[y]);
 a.deepEqual([s.money,s.seed,...s.biz.counts,...s.biz.pity],before);a.ok(P.valid(s))
});
