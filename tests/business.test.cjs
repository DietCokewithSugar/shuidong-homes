const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js');
// Synthetic v0.29.0 balances and contracts from seed 19. No player data.
function sixCities(){
 const s=E.start(19,0);E.buy(s,0,0,3);s.money=s.earned=1e14;
 for(let c=1;c<=5;c++){
  s.time+=1801;s.offices[c-1].earned=1e14;a.ok(E.open(s,c));s.offices[c].earned=1e14
 }
 for(let c=0;c<=4;c++){E.buy(s,c,0,10);E.buy(s,c,1,3)}
 return s
}
function old(){
 const s=Object.assign(sixCities(),structuredClone(require('./legacy.json')));
 a.ok(E.valid(s));return s
}
test('新档从惠州到马尔代夫都不创建旧业务，传承后也不创建',()=>{
 const s=sixCities();a.equal(s.business,undefined);a.equal(E.retire(s),0);
 a.ok(E.valid(s));const next=E.rebirth(s,[1,1,1,0,0]);a.ok(E.valid(next));a.equal(next.business,undefined)
});
test('旧档按原合同结算，退款只入账一次，交付库存保留',()=>{
 for(const [dt,rate,cash,stock] of [
  [0,8563606356.7764015,93757401634764,0],
  [40,8563606517.653201,94099945901100.81,0],
  [60,9056406058.005201,94271218031453.88,10],
  [120,9056321845.653202,94785034418950.78,10],
  [1800,9056321845.653202,109171751044840.12,10],
  [57600,9056321684.776402,587016267540193,10]
 ]){
  const s=old();E.migrate(s);E.settle(s,dt*1000);a.equal(E.retire(s),357504000);E.collect(s);
  const t=JSON.parse(JSON.stringify(s));a.ok(E.valid(t));a.equal(E.retire(t),0);
  a.equal(t.money,cash);a.ok(Math.abs(E.rate(t)-rate)<.00001);
  a.equal(E.portfolio(t,4).developed,stock);a.equal(t.business.areas[3].deals.length,0);
  a.equal(t.business.areas[0].locals.closed,Math.floor(dt/60))
 }
});
test('金印不改旧租价，在线到期交楼，重开不重复交付',()=>{
 const s=old();E.retire(s);const d=s.business.areas,contract=structuredClone(d[0].locals.lines[0].active);
 E.redeemSeals(s,[2]);a.deepEqual(d[0].locals.lines[0].active,contract);
 E.advance(s,59);a.equal(E.portfolio(s,4).developed,0);E.advance(s,1);
 a.equal(E.portfolio(s,4).developed,10);a.equal(d[0].locals.closed,1);
 E.advance(s,60);a.equal(d[2].jobs.length,0);a.equal(E.portfolio(s,4).developed,10);
 a.ok(E.valid(s));const t=E.rebirth(s,[1,1,1,0,0]);a.ok(E.valid(t));
 a.equal(E.portfolio(t,4).developed,0);a.equal(E.retire(t),0)
});
test('早期民宿只迁移一次，不重复扣款',()=>{
 const s=old(),d=s.business.areas[1],balance=s.money;
 s.business.v=1;Object.assign(s.business.book[1],{best:5,recommended:true,summer:true});
 d.inns=[{id:++d.serial,on:true,t:0,theme:2,decor:true,reviews:8,guests:17,peak:6,price:1,since:s.time}];
 a.ok(E.valid(s));E.migrate(s);const snapshot=structuredClone(s);E.migrate(s);
 a.deepEqual(s,snapshot);a.equal(s.business.v,2);a.equal(s.money,balance);a.ok(E.valid(s))
});
test('拒绝损坏的旧约、民宿、企业单、交易价和交楼份额',()=>{
 for(const change of [d=>d[0].locals.lines[0].active.rate=-1,d=>d[1].inns[0].fee=-1,
  d=>d[2].jobs[0].units[0]=1000,d=>d[3].deals[0].price++,d=>d[4].project.share++]){
  const s=old();change(s.business.areas);a.equal(E.valid(s),false)
 }
});
