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
 E.post(s,100000000n*E.S);
 assert.equal(G.next(E,s),null);
 require('./funds39.cjs').fill(s);const after=E.rebirth(s,[0,4,0,0,0]);assert.ok(E.open(after,1));after.city=0;assert.equal(G.next(E,after),null);
 assert.equal(G.next(E,s),null)
});

test('按整批实际报价计算攒钱进度，仅在现金足额时填满',()=>{
 assert.equal(G.funding(0,425),0);
 assert.equal(G.funding(100,400),25);
 assert.equal(G.funding(99999,100000),99.9);
 assert.equal(G.funding(400,400),100);
 assert.equal(G.funding(600,400),100);
 const s=E.start(1);
 for(const n of [5,10]){
  const total=E.quote(s,0,0,n);
  assert.ok(total>n*E.price(s,0,0));
  assert.equal(G.funding(total/2,total),50)
 }
});
test('中文金额不提前报满，成本不向下取整',()=>{
 assert.equal(G.compact(9999), '9999');
 assert.equal(G.compact(11000,true), '1.1万');
 assert.equal(G.compact(11001,true), '1.11万');
 assert.equal(G.compact(99999999), '9999万');
 assert.equal(G.compact(99999999,true), '1亿');
 assert.equal(G.compact(263000000), '2.63亿');
 assert.equal(G.compact(1230000000000), '1.23万亿')
});
