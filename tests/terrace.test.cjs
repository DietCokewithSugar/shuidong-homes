const test=require("node:test"),assert=require("node:assert/strict");
const E=require('../src/empire.js'),G=require('../src/rental-goals.js'),V=require('../src/vault.js');
function fresh(){
 const s=E.start(51,0);
 E.buy(s,0,0,4);E.advance(s,18);E.buy(s,0,0);E.advance(s,14);E.improve(s,0,0);
 return s
}
function pair(problem=()=>assert.fail('storage')){
 const data=new Map(),make=()=>{
  const host=new EventTarget(),doc=new EventTarget();
  host.navigator={};host.crypto={getRandomValues:b=>b.fill(pair.n++)};
  host.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  host.setInterval=fn=>{host.ping=fn};
  const a={host,doc};a.v=V.open({host,doc,key:'game',problem,ready:raw=>{a.state=raw?JSON.parse(raw):E.start(51,0)},suspend:()=>a.v.write(a.state),paused:()=>{a.waiting=true}});
  return a
 };return [make(),make(),data]
}
pair.n=1;
test('旧窗口不能覆盖新进度，移交必须重新读档，后一页关闭后第一窗口能继续',()=>{
 const [a,b,data]=pair();a.v.claim();b.v.claim();assert.ok(a.v.active());assert.ok(b.waiting);
 E.buy(a.state,0,0,3);assert.ok(a.v.write(a.state));assert.ok(!b.v.write(E.start(50,0)));
 a.doc.hidden=true;a.doc.dispatchEvent(new Event('visibilitychange'));b.v.claim();
 assert.equal(E.owned(b.state),3);E.buy(b.state,0,0,1);assert.ok(b.v.write(b.state));
 assert.ok(!a.v.write(a.state));a.host.dispatchEvent(new Event('pagehide'));assert.equal(E.owned(JSON.parse(data.get('game'))),4);
 b.host.dispatchEvent(new Event('pagehide'));a.doc.hidden=false;a.host.dispatchEvent(new Event('pageshow'));assert.equal(E.owned(a.state),4);
 assert.equal(E.owned(JSON.parse(data.get('game:previous'))),3)
});
test('存档内容被另一版本更新后，旧写入被拒绝',()=>{
 const [a,b,data]=pair();a.v.claim();a.v.write(a.state);const latest=fresh();data.set('game',JSON.stringify(latest));
 assert.equal(a.v.write(a.state),false);b.v.claim();assert.equal(E.owned(b.state),5)
});
test('开局可选加购和直接攒钱使用真实价格，估算不扣款不消耗种子',()=>{
 const s=fresh(),old=JSON.stringify(s),q=G.compare(E,s,0,1,0);
 assert.equal(q.cost,63);assert.equal(q.goal,425);assert.equal(JSON.stringify(s),old);
 assert.equal(q.direct,Math.ceil((425-s.money)/E.rate(s)));
 E.advance(s,q.first);assert.ok(E.buy(s,0,0));E.advance(s,q.via-q.first);assert.ok(E.buy(s,0,1))
});
test('旧存档取消购房计划，保留原有现金、公司保留线和买房预算',()=>{
 const s=fresh();s.runs=1;s.money=900;s.reserve=20;s.plan={c:0,t:1};
 s.offices[0].budget=60;assert.ok(E.valid(s));
 const before=structuredClone(s);delete before.plan;
 E.migrate(s);assert.deepEqual(s,before);assert.ok(E.valid(s));
 assert.equal(E.pin,undefined);assert.ok(!G.tips(E,s).some(([k])=>k==='plan'))
});
test('旧存档中的预留房款不再阻挡自动翻新，独立的现金保留线仍生效',()=>{
 const s=fresh();s.skills[3]=1;s.points=1;s.auto[0]=true;s.money=1e6;
 E.buy(s,0,0,7);s.money=560;s.time=4.98;s.frac=.98;s.plan={c:0,t:1};
 const b=structuredClone(s);b.reserve=425;
 E.advance(s,.1);E.advance(b,.1);
 assert.equal(s.offices[0].h[0].lv,2);assert.equal(b.offices[0].h[0].lv,1);
 assert.equal(s.plan,undefined);assert.equal(b.reserve,425)
});
test('每次翻新只允许一次精装，报价与实际增租相符，可继承到后续同类新购',()=>{
 const s=fresh(),h=s.offices[0].h[0];
  const old=JSON.stringify(s),q=E.finishOffer(s,0,0);assert.equal(q.cost,40);assert.equal(JSON.stringify(s),old);
  s.money=39;assert.ok(!E.finish(s,0,0));s.money=40;
  const r=E.rate(s);assert.ok(E.finish(s,0,0));assert.ok(Math.abs(E.rate(s)-r-q.gain)<1e-8);assert.equal(s.money,0);
  assert.equal(h.finish,1);assert.equal(E.boost(s,0,0),1.75);assert.ok(!E.finish(s,0,0));assert.ok(E.valid(s));
  h.finish=9;assert.ok(!E.valid(s));h.finish=1;
  s.money=1e5;E.buy(s,0,0,7);assert.ok(E.improve(s,0,0));assert.ok(E.finish(s,0,0));assert.equal(h.finish,2);
  const clone=JSON.parse(JSON.stringify(s));assert.ok(E.valid(clone));assert.equal(E.rate(clone),E.rate(s))
});
test('传承房契计入资产但不计入普通购房门槛',()=>{
 const s=E.start(51,0);E.buy(s,0,0,3);for(let i=0;i<5;i++){E.advance(s,300);E.buy(s,0,0)}E.advance(s,1e8);
 require('./fill.cjs').fill(s);s.album=s.album.slice(0,1);s.album[0]={t:0,c:0,q:2,power:2,traits:[]};const a=E.rebirth(s,[0,0,0,0,1]);assert.equal(E.owned(a),0);assert.equal(E.portfolio(a).kept,1);assert.equal(E.portfolio(a).total,1);
});

test('旧浏览器存储已满仍能读取原有三套，未取得写入权时不改档',()=>{
 let warnings=0;
 const [a,b,data]=pair(()=>warnings++);
 a.v.claim();E.buy(a.state,0,0,3);a.v.write(a.state);
 a.host.dispatchEvent(new Event('pagehide'));
 b.host.localStorage.setItem=()=>{throw Error('quota')};
 b.v.claim();assert.ok(b.v.active());assert.ok(warnings>0);
 assert.equal(E.owned(b.state),3);E.buy(b.state,0,0);
 assert.equal(b.v.write(b.state),false);assert.equal(E.owned(JSON.parse(data.get('game'))),3)
});
test('精装倒计时包含攒第一笔费用，精装用完后不再显示第二次报价',()=>{
 const s=fresh();s.money=0;
 const estimate=G.compare(E,s,0,1,0),q=E.finishOffer(s,0,0),t=s.time;
 E.advance(s,G.wait(s,q.cost,E.rate(s)));assert.ok(E.finish(s,0,0));
 E.advance(s,G.wait(s,425,E.rate(s)));
 assert.equal(estimate.fitted,s.time-t);
 assert.equal(G.compare(E,s,0,1,0).fitted,null);assert.ok(E.buy(s,0,1))
});

test('带入房契的明细租金只在对应房型解锁后计入，不影响买价和普通套数',()=>{
 const s=E.start(77,0);
 s.skills[4]=4;s.kept=[{t:1,c:3,power:3.2,q:2,traits:[]}];
 const cost=E.price(s,0,1);
 assert.equal(E.carriedRent(s,1),0);
 s.earned=E.unlock[1];s.money=10000;
 assert.equal(E.carriedRent(s,1),E.income(s,0,1));
 assert.equal(E.price(s,0,1),cost);assert.equal(E.owned(s),0);
 const carried=E.carriedRent(s,1);E.buy(s,0,1);
 assert.equal(E.carriedRent(s,1),carried);assert.equal(E.owned(s),1);
 assert.ok(Math.abs(E.income(s,0,1)-carried-E.boost(s,0,1)*s.offices[0].h[1].units)<1e-8)
});
