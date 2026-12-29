const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,X=B.exchange,U=X.U;
const clone=s=>JSON.parse(JSON.stringify(s));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,x+' vs '+y);
function setup(seed=921451){
 const s=E.start(seed,0);E.buy(s,0,0,3);s.money=s.earned=1e10;
 for(let i=1;i<=3;i++){s.time=i*2900;s.offices[i-1].earned=1e10;assert.ok(E.open(s,i))}
 s.city=3;s.money=5e8;assert.ok(B.start(s,3));assert.ok(E.valid(s));return s
}
test('复苏与繁荣期末的房价排序反转，挂牌法拍房须付整修，裸卖不能套利',()=>{
 const s=setup(),a=X.board(s)[0],price=(a,j)=>X.options(a,j,a.at,a.who[j]).rows[0].yes.profit;
 assert.equal(a.price,277248000);assert.deepEqual(a.who,[0,1,2]);assert.equal(price(a,0),42929664);assert.equal(price(a,1),52939776);
 const b={...a,at:a.at+100,price:84*U};
 assert.equal(price(b,0),11512*3648);assert.equal(price(b,1),10384*3648);
 for(let t=0;t<1440;t+=10)for(let i=0;i<5;i++){
  const room=X.card(t,i);for(const dt of [0,30,60,120,360,57600])assert.ok(X.plain(room,t+dt).profit<0)
 }
 const distressed=X.board(s).find(a=>a.i===2);s.money=distressed.price+distressed.repair-1;
 assert.ok(!B.acquire(s,3,2));s.money++;assert.ok(B.acquire(s,3,2));assert.equal(s.money,0)
});
test('本人出价一次、收到答复不自动卖房，跨读档、重复点击和到手金额复核',()=>{
 const s=setup(),seed=s.seed;assert.ok(B.acquire(s,3,0));
 const a=X.live(s)[0];assert.ok(B.remodel(s,3,a.id,1));assert.equal(s.money,171680000);
 assert.ok(!B.remodel(s,3,a.id,0));assert.ok(!X.ask(s,a.id,1,1));E.advance(s,30);
 const opts=X.options(a,1,s.time);assert.deepEqual(opts.rows.map(r=>r.chance),[100,75,25]);
 assert.equal(opts.rows[1].yes.profit,74127360);assert.equal(opts.rows[2].yes.profit,102377472);
 assert.ok(X.ask(s,a.id,1,1));assert.equal(s.seed,seed);assert.ok(!X.ask(s,a.id,1,2));assert.ok(!X.rental(s,a));
 const back=clone(s);assert.ok(E.valid(back));E.advance(back,9.99);assert.equal(X.final(back,X.live(back)[0],1),null);
 E.advance(back,.01);const copy=X.live(back)[0],v=X.final(back,copy,1);assert.equal(v.cash,402447360);assert.equal(v.profit,74127360);
 assert.equal(X.final(back,copy,0),null);const {money,earned}=back,local=back.offices[3].earned;
 assert.ok(X.close(back,a.id,1,v.cash));assert.equal(back.money,money+v.cash);assert.equal(back.earned,earned);assert.equal(back.offices[3].earned,local);
 assert.equal(B.entry(back,3).wins,1);assert.ok(!X.close(back,a.id,1,v.cash));assert.ok(E.valid(back));
 E.advance(s,30);assert.ok(!X.close(s,a.id,1,v.cash));assert.equal(X.final(s,a,1).cash,v.cash-U)
});
test('拒绝后的还价、短租转第三位回访、持有费和离线收入只算一次',()=>{
 let s;
 for(let n=1;n<100;n++){s=setup(n);if(X.board(s)[0].rolls[1]>=75)break}
 B.acquire(s,3,0);const a=X.live(s)[0];B.remodel(s,3,a.id,1);E.advance(s,30);
 assert.ok(X.ask(s,a.id,1,1));E.advance(s,10);assert.ok(!a.ask.accepted);
 assert.equal(X.final(s,a,1).profit,31752192);const control=clone(s);assert.ok(X.rental(s,a));
 assert.equal(X.final(s,a,1),null);assert.equal(X.final(s,a,-1),null);
 const off=clone(s);E.advance(s,60);E.advance(control,60);
 near(s.money-control.money,4*U);near(E.rate(s),E.rate(control));assert.ok(!X.rental(s,a));
 assert.deepEqual(X.visits(a),[2]);assert.equal(X.final(s,a,2).profit,-2976*3648);
 const gross=E.rate(control),gift=E.settle(off,72000000);near(gift.gross,gross*57600+4*U);
 assert.equal(X.final(off,X.live(off)[0],2).hold,12*U);assert.ok(E.valid(off));assert.ok(E.collect(off));assert.equal(E.collect(off),null);
});
test('两套并行最多一份代售，返还和分成按个人计算，释放位置不刷新冷却',()=>{
 const s=setup(),initial=s.money;
 assert.ok(B.acquire(s,3,0,true));assert.ok(!B.acquire(s,3,1,true));assert.equal(s.money,initial);
 const a=X.live(s)[0];assert.ok(!X.rental(s,a));assert.equal(X.final(s,a,0),null);
 assert.ok(B.remodel(s,3,a.id,1));assert.ok(B.acquire(s,3,1));assert.ok(!B.acquire(s,3,2));
 E.advance(s,30);X.ask(s,a.id,1,1);E.advance(s,10);
 const v=X.final(s,a,1);assert.equal(v.cash,80722944);assert.equal(v.profit,29650944);
 assert.ok(X.close(s,a.id,1,v.cash));assert.equal(B.estate(s,3).profit,v.profit);near(B.entry(s,3).net,v.profit/(100*U));
 assert.ok(!B.acquire(s,3,2));assert.equal(X.slots(s).length,2);E.advance(s,20);assert.equal(X.slots(s).length,0);
 assert.ok(E.valid(s))
});
test('退还委托最多损失已付装修，保留手记与评价，传承清空在手项目',()=>{
 const s=setup();s.money=1e11;
 for(let i=0;i<10;i++){
  assert.ok(B.acquire(s,3,0));const a=X.live(s)[0];B.remodel(s,3,a.id,a.who[0]);assert.ok(B.trade(s,3,a.id,0));E.advance(s,60)
 }
 assert.ok(B.mastered(s,3));const wins=B.entry(s,3).wins,initial=s.money;
 assert.ok(B.acquire(s,3,1,true));const a=X.live(s)[0];B.remodel(s,3,a.id,2);assert.ok(X.close(s,a.id,-2,0));
 assert.equal(s.money,initial-8*U);assert.equal(B.entry(s,3).wins,wins);assert.equal(B.estate(s,3).history.length,8);
 B.acquire(s,3,0);assert.ok(E.valid(s));const next=E.rebirth(s,[1,1,1,0,0]);assert.ok(E.valid(next));
 assert.deepEqual(B.entry(next,3).gallery,B.entry(s,3).gallery);assert.equal(X.live(next).length,0);
 assert.ok(B.available(next,0,3));assert.ok(!B.listingsNow(next,0)[0].sh)
});
test('旧产权和旧租约保留原规则，存档拒绝伪造的报价、预算和持有状态',()=>{
 const s=setup(),d=B.estate(s,3),old={id:++d.serial,i:0,price:300000000,repair:0,renovation:0,at:s.time,style:-1,rented:true};
 d.deals.push(old);const before=E.rate(s);assert.ok(E.valid(clone(s)));assert.ok(B.acquire(s,3,0));
 const a=X.live(s)[0];B.remodel(s,3,a.id,a.who[0]);X.ask(s,a.id,0,1);
 for(const mutate of [a=>a.ask.quote++,a=>a.rolls[0]++,a=>a.rented=true,a=>a.renovation++,a=>a.price++]){
  const bad=clone(s);mutate(X.live(bad)[0]);assert.ok(!E.valid(bad))
 }
 E.advance(s,75);assert.ok(old.rented);near(E.rate(s),before);assert.ok(B.trade(s,3,old.id,2));
 near(before-E.rate(s),B.tradeBase(3)/360);assert.ok(B.trade(s,3,old.id,1));assert.ok(E.valid(s))
});
test('共建只作用于新项目，成功高价和现价不会叠加',()=>{
 const a=X.card(60,0,0),b=X.card(60,0,1),c=X.card(60,0,-1);
 const bids=v=>X.options(v,1,90,1).rows.map(r=>r.yes.quote);
 const original=bids(c);assert.deepEqual(bids(a),[original[0]+5*U,original[1],original[2]]);
 assert.deepEqual(bids(b),[original[0],original[1],original[2]+12*U]);
 assert.equal(X.options(b,1,90,0).rows[2].extra,0)
});

test('两套错峰短租逐秒计入普通现金，过期后无重复到账或卖房，分段推进与离线一致',()=>{
 const s=setup(),control=clone(s);
 s.money=control.money=2e9;
 for(const a of [s,control]){
  assert.ok(B.acquire(a,3,0));assert.ok(B.acquire(a,3,1));
 }
 const [x,y]=X.live(s);
 assert.ok(X.rental(s,x));E.advance(s,24);assert.ok(X.rental(s,y));
 const back=clone(s);assert.ok(E.valid(back));
 for(let i=0;i<390;i++)E.advance(s,.4);
 E.advance(back,156);E.advance(control,180);
 near(back.money-control.money,8*U);near(s.money,back.money);near(E.rate(back),E.rate(control));
 assert.equal(X.live(s).length,2);assert.ok(X.live(s).every(a=>!a.rented));
 E.advance(s,57600);E.advance(control,57600);near(s.money-control.money,8*U);assert.ok(E.valid(s))
});
test('精简版先结算旧收益，再退回自购成本或代售装修，重复读档不重复入账',()=>{
 for(const agency of [true,false]){
  const s=setup(),initial=s.money;
  assert.ok(B.acquire(s,3,0,agency));const a=X.live(s)[0];
  assert.ok(B.remodel(s,3,a.id,1));const principal=initial-s.money;
  const old=clone(s);E.settle(old,90000);E.settle(s,90000);
  assert.ok(E.valid(s));assert.equal(E.retire(s),principal);
  assert.equal(s.money,initial);assert.deepEqual(s.gift,old.gift);
  assert.equal(s.earned,old.earned);assert.deepEqual(s.offices,old.offices);
  assert.deepEqual(clone(s.album),old.album);assert.equal(X.live(s).length,0);
  const restored=clone(s);assert.ok(E.valid(restored));assert.equal(E.retire(restored),0);
  E.collect(restored);near(restored.money,initial+old.gift.amount);assert.ok(E.valid(restored))
 }
});
