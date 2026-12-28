const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),G=require('../src/rental-goals.js');

test('新档只靠收租就能买五套、翻新、买老破小，指引不干预报价和结算',()=>{
 for(const seed of [3,27,41,66,94,103]){
  const s=E.start(seed);
  for(let i=0;i<7;i++){
   const before=JSON.stringify(s),r=E.rate(s),g=G.next(E,s);
   assert.equal(JSON.stringify(s),before);
   const t=Number(i===6),fix=i===5;
   assert.equal(g.t,t);
   assert.equal(g.kind,fix?'renovate':'buy');
   assert.equal(g.cost,fix?E.upgrade(s,0,0).cost:E.quote(s,0,t));
   const wait=G.wait(s,g.cost,r);
   if(wait){
    assert.ok(s.money+(wait-1)*r<g.cost);
    E.advance(s,wait)
   }
   assert.ok(s.money>=g.cost);
   const balance=s.money;
   assert.ok(fix?E.improve(s,0,t):E.buy(s,0,t));
   assert.ok(Math.abs(s.money-(balance-g.cost))<1e-7);
   if(fix)assert.ok(Math.abs(E.rate(s)-r-g.gain)<1e-7);
   else assert.ok(E.rate(s)>r)
  }
  assert.equal(G.next(E,s),null);
  assert.equal(s.offices[0].team.length,0)
 }
});
test('已有公司或更高级房型时不再展示开局目标',()=>{
 const s=E.start(42);
 E.buy(s,0,0,3);
 s.money=s.earned=s.offices[0].earned=1e8;
 assert.equal(G.next(E,s),null);
 s.time=1500;assert.ok(E.open(s,1));s.city=0;
 assert.equal(G.next(E,s),null)
});
