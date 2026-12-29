'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),C=require('../src/walk-clock.js');
const fresh=()=>{const s=E.start(51,0);E.buy(s,0,0,3);return s};
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y)),x+' ≠ '+y);
const reload=s=>JSON.parse(JSON.stringify(s));
test('普通照升金只付一次，到账不伪造收租、随机数和经营进度',()=>{
 const s=fresh(),b=C.clean(),original=reload(s),first=E.sealQuote(s,0);
 a.equal(first,64);
 C.shoot(b,0,3,false);a.equal(E.redeemSeals(s,b.marks),null);
 a.deepEqual(s,original);
 C.shoot(b,0,3,true);const r=E.redeemSeals(s,b.marks);
 a.equal(r.amount,first);near(r.after,r.before*1.01);
 a.equal(s.money,original.money+first);a.equal(E.sealQuote(s,0),0);
 const {money,seals,...other}=s;a.deepEqual({...other,money:original.money},original);
 a.equal(E.price(s,0,0),E.price(original,0,0));
 for(const hit of [true,false,true]){
  C.shoot(b,0,3,hit);a.equal(E.redeemSeals(s,b.marks),null)
 }
 const loaded=reload(s);a.ok(E.valid(loaded));a.equal(E.redeemSeals(loaded,b.marks),null);
 a.deepEqual(s,loaded);a.equal(seals[0],first);
 const before=E.rate(s),pay=E.sealQuote(s,1);
 a.equal(pay,Math.ceil(before*8));
 C.shoot(b,1,3,true);a.equal(E.redeemSeals(s,b.marks).amount,pay);
 near(E.rate(s),r.before*1.02)
});
test('旧风物册批量补发，离线租金和红包可分别核对，旧照片不重复领',()=>{
 const s=fresh(),old=C.clean({marks:[2,1,2,2]}),rate=E.rate(s),cash=s.money;
 a.ok(E.valid(s));E.settle(s,90000);const gift=reload(s.gift);
 near(gift.amount,rate*90);
 const r=E.redeemSeals(s,old.marks);
 a.equal(r.count,3);a.equal(r.amount,64+2*Math.ceil(8*rate));near(s.money,cash+r.amount);
 a.deepEqual(s.gift,gift);near(E.rate(s),rate*1.03);
 const t=reload(s);a.equal(E.redeemSeals(t,old.marks),null);
 E.collect(t);near(t.money,cash+r.amount+gift.amount);
 E.settle(t,150000);near(E.collect(t).amount,rate*1.03*60);
 a.equal(E.collect(t),null);a.ok(E.valid(t))
});
test('满印只加惠州房租，升级增幅、成交报价和外地分店独立',()=>{
 const s=fresh();s.earned=s.money=6e6;s.time=1850;
 a.ok(E.open(s,1));E.buy(s,0,0,2);const before=E.local(s,0),other=E.local(s,1);
 const all=Array(12).fill(2);a.equal(E.redeemSeals(s,all).count,12);
 a.equal(E.sealCount(s),12);near(E.local(s,0),before*1.12);
 near(E.local(s,1),other);a.equal(E.redeemSeals(s,all),null);
 const rate=E.rate(s),offer=E.upgrade(s,0,0);
 a.ok(E.improve(s,0,0));near(E.rate(s)-rate,offer.gain);
 const r=E.rate(s),buy=E.buy(s,0,1);near(E.rate(s)-r,buy.gain);
 a.ok(E.valid(s))
});
test('传承保留加租，首枚与旧景均已结清，买入新房随即生效',()=>{
 const s=fresh(),book=C.clean({marks:[2,2]});E.redeemSeals(s,book.marks);
 s.earned=E.goal(s);E.advance(s,E.timeLeft(s));const t=E.rebirth(s,[0,0,0,0,0]);
 a.ok(E.valid(t));a.deepEqual(s.seals,t.seals);a.notEqual(s.seals,t.seals);
 a.equal(E.redeemSeals(t,book.marks),null);a.equal(t.money,E.initial(t.skills));
 const plain=reload(t);delete plain.seals;E.buy(plain,0,0);E.buy(t,0,0);
 near(E.rate(t),E.rate(plain)*1.02);a.equal(E.sealQuote(t,3),Math.ceil(E.rate(t)*8))
});
test('非金印、异常记录和越界景点不给钱，损坏的存档走恢复流程',()=>{
 const s=fresh(),t=reload(s);
 for(const marks of [null,{},[2],Array(12).fill('2'),Array(13).fill(2)])a.equal(E.redeemSeals(s,marks),null);
 for(const id of [-1,12,2.3,'0',NaN])a.equal(E.sealQuote(s,id),0);
 a.deepEqual(t,s);
 for(const seals of [null,{},[1],Array(12),...[1.5,Infinity,-1,'1'].map(x=>Array(12).fill(x))])a.equal(E.valid({...s,seals}),false)
});
test('拍照后街坊原合同按签约价正常到期，存档始终可重开',()=>{
 const s=fresh(),B=E.business;B.start(s,0);B.lease(s,0,0,0);a.ok(B.local.sign(s,0,0,2));
 const contract=reload(B.local.line(s,0).active);
 E.redeemSeals(s,C.clean({marks:[2]}).marks);
 a.deepEqual(B.local.line(s,0).active,contract);a.ok(E.valid(reload(s)));
 E.advance(s,contract.end+.1);a.ok(!B.local.line(s,0).active);a.ok(E.valid(s))
});
