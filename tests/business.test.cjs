const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business;
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-6*Math.max(1,Math.abs(x),Math.abs(y)),x+' vs '+y);
const reload=s=>{const q=JSON.parse(JSON.stringify(s));a.ok(E.valid(q));return E.migrate(q)};
function setup(c=4,seed=123){
 const s=E.start(seed,0);s.money=s.earned=1e14;
 E.buy(s,0,0,8);
 for(let i=1;i<=c;i++){
  s.time+=2400;s.offices[i-1].earned=1e14;
  a.ok(E.open(s,i));
  s.offices[i].earned=1e12;E.buy(s,i,0,9);E.buy(s,i,1,3)
 }
 for(let i=0;i<=c;i++)a.ok(B.start(s,i));
 return reload(s)
}
function fill(s,c,t){
 for(let k=0;k<6;k++)while(B.specs(s,c,t)[k]<80)a.ok(B.fit(s,c,t,k))
}
function huizhou(s){
 fill(s,0,0);
 for(let i=0;i<3;i++)a.ok(B.lease(s,0,0,i));
 a.ok(B.mastered(s,0))
}
function chengdu(s){
 fill(s,1,0);a.ok(B.inn(s,1,0,2));
 E.advance(s,20);a.ok(B.manage(s,1,1,'decor'));E.advance(s,240);a.ok(B.mastered(s,1))
}
function beijing(s){
 fill(s,2,0);fill(s,2,1);
 for(const i of [0,1,2,0]){
  for(let n=0;n<10&&!B.orders(s,2).includes(i);n++)E.advance(s,30);
  const u=Array(15).fill(0),o=B.offer(s,2,i);
  u[1]=1;u[0]=o.size-1;a.ok(B.sign(s,2,i,u));
  E.advance(s,o.months*10+1)
 }
 a.ok(B.mastered(s,2))
}
function shanghai(s){
 for(let n=0;n<10&&!B.mastered(s,3);n++){
  const i=1;a.ok(B.acquire(s,3,i));
  const d=B.estate(s,3),asset=d.deals[0],v=B.valuation(s,3,asset);
  a.ok(B.remodel(s,3,asset.id,v.buyer));a.ok(B.trade(s,3,asset.id,0));a.ok(d.receipt.profit>0);
  E.advance(s,60)
 }
 a.ok(B.mastered(s,3))
}
function newYork(s){
 for(const [i,k] of [[0,0],[1,1],[4,0]]){
  a.ok(B.develop(s,4,i,k));E.advance(s,B.plans[i][3]+1);a.ok(B.deliver(s,4,0))
 }
 a.ok(B.mastered(s,4))
}
test('v0.18 老档不开委托也能直接开完六城，存量资产与图鉴保持',()=>{
 const s=E.start(54,0);E.buy(s,0,0,3);
 const before=E.rate(s),fresh=reload(s);a.equal(E.rate(fresh),before);a.deepEqual(fresh.album,s.album);
 s.earned=s.money=1e15;
 for(let c=1;c<6;c++){
  s.time+=2400;s.offices[c-1].earned=1e15;a.ok(E.open(s,c));a.equal(B.level(s,c-1),1)
 }
 a.ok(!B.start(s,5));a.equal(reload(s).offices.length,6)
});
test('惠州 手选房、配套门槛、签约不重复、赠礼和跨城推荐',()=>{
 const s=setup(1);
 a.ok(!B.lease(s,0,0,1));const n=E.rate(s);
 a.equal(B.referral(s,1),null);huizhou(s);
 a.ok(E.rate(s)>n);a.equal(B.spare(s,0,0),5);a.ok(!B.lease(s,0,0,1));
 a.ok(B.equip(s,1));a.ok(B.route(s,0,1));a.equal(B.rep(s),6);a.ok(!B.route(s,0,0));
 a.ok(B.haggle(s,1));a.ok(!B.haggle(s,1));
 const q=B.referral(s,1),before=s.money;
 a.ok(B.recommend(s,1));a.ok(!B.recommend(s,1));
 a.equal(s.money,before-q.price);a.ok(s.offices[1].h[q.t].top.q>=1);reload(s)
});
test('成都 六主题、季节最优价、星级和完整淡旺季，转换不重复计租',()=>{
 const s=setup(1),d=B.estate(s,1);
 fill(s,1,0);const orig=E.local(s,1);
 a.ok(!B.inn(s,1,0,4));
 a.ok(B.inn(s,1,0,0));a.equal(B.level(s,1),3);
 const room=d.inns[0],v=B.innInfo(s,1,room);
 near(E.local(s,1)-orig,v.profit-v.rate);a.equal(v.stars,3);
 a.notEqual(v.pick,B.innInfo(s,1,room,2).pick);
 a.ok(!B.manage(s,1,room.id,'decor'));E.advance(s,20);
 a.ok(B.manage(s,1,room.id,'decor'));a.ok(!B.manage(s,1,room.id,'decor'));
 a.equal(B.innInfo(s,1,room).stars,3);E.advance(s,10);a.equal(B.innInfo(s,1,room).stars,4);
 a.ok(B.manage(s,1,room.id,'toggle'));a.ok(room.on);E.advance(s,10);near(E.local(s,1),orig);
 const n=room.nights;E.advance(s,120);a.equal(room.nights,n);a.ok(B.manage(s,1,room.id,'toggle'));
 E.advance(s,79);a.ok(!B.mastered(s,1));E.advance(s,1);a.ok(B.mastered(s,1));
 a.ok(B.inn(s,1,0,4));a.ok(B.inn(s,1,0,2));a.ok(B.street(s,1).festival);
 a.ok(B.inn(s,0,0,1));a.ok(B.manage(s,0,1,'price',2));reload(s)
});
test('北京 手动凑单锁房，超配、重复和跨用途冲突都拒绝，三类企业解锁',()=>{
 const s=setup(2);chengdu(s);
 fill(s,2,0);fill(s,2,1);
 const i=B.orders(s,2)[0],u=Array(15).fill(0),o=B.offer(s,2,i);
 u[0]=o.size+1;a.ok(!B.sign(s,2,i,u));u[0]-=2;u[1]=1;
 a.ok(B.sign(s,2,i,u));a.ok(!B.sign(s,2,i,u));
 a.equal(B.spare(s,2,1),2);a.ok(B.inn(s,2,1,2));a.ok(B.inn(s,2,1,3));a.ok(!B.inn(s,2,1,0));
 E.advance(s,o.months*10);a.equal(B.spare(s,2,1),1);
 beijing(s);a.ok(B.available(s,0,2));reload(s)
});
test('上海 过期不清仓、计持有和交易成本、普通退出、盈利毕业',()=>{
 const s=setup(3),d=B.estate(s,3);
 a.ok(B.acquire(s,3,0));a.ok(!B.acquire(s,3,0));
 const asset=d.deals[0],rate=E.rate(s);a.ok(B.trade(s,3,asset.id,2));a.ok(E.rate(s)>rate);
 E.advance(s,180);const v=B.valuation(s,3,asset,-1,true);
 a.ok(v.hold&&v.fee);a.equal(v.profit,v.quote-v.fee-v.hold-asset.price);
 a.ok(B.trade(s,3,asset.id,1));a.ok(!B.trade(s,3,asset.id,1));a.equal(B.entry(s,3).wins,0);
 shanghai(s);a.ok(B.acquire(s,0,1));reload(s)
});
test('纽约 委托仅退保证金和管理费，合伙产权减半，交楼不能重复',()=>{
 const s=setup(),d=B.estate(s,4);
 a.ok(!B.develop(s,4,4,0));
 a.ok(B.develop(s,4,0,2));a.ok(!B.develop(s,4,1,1));
 a.ok(!B.deliver(s,4,0));E.advance(s,60);
 const cash=s.money,refund=d.project.refund;
 a.ok(!B.deliver(s,4,1));a.ok(B.deliver(s,4,0));a.equal(s.money,cash+refund);a.equal(d.stock[0],0);
 a.ok(!B.deliver(s,4,0));a.ok(B.develop(s,4,0,1));a.equal(d.project.share,10);
 E.advance(s,60);a.ok(B.deliver(s,4,8));a.equal(d.stock[0],2);reload(s)
});
test('五城毕业 20 套楼盘拆分出售、民宿、企业和长租，传承只保留能力与里程碑',()=>{
 const s=setup();huizhou(s);chengdu(s);beijing(s);shanghai(s);newYork(s);
 for(let i=0;i<5;i++)for(let k=0;k<5;k++)a.ok(B.available(s,i,k));
 a.ok(B.sellStock(s,4,0,8));for(let i=0;i<3;i++)a.ok(B.inn(s,4,10,0));
 const k=B.orders(s,4)[0],u=Array(15).fill(0);u[10]=B.offer(s,4,k).size;
 a.ok(B.sign(s,4,k,u));a.equal(B.spare(s,4,10),9-u[10]);a.ok(!B.sellStock(s,4,0,10));
 const t=E.rebirth(reload(s),[1,1,1,0,0]);a.equal(E.rate(t),0);E.buy(t,0,0);
 for(let k=0;k<5;k++){a.ok(B.mastered(t,k));a.ok(B.available(t,0,k));a.equal(B.estate(t,k).route,-1)}
 a.ok(B.inn(t,0,0,1));a.equal(E.sum(B.estate(t,4).stock),0);reload(t)
});
test('离线跨季、到期、交楼与在线分片一致，离线收益只能领一次',()=>{
 const s=setup();fill(s,1,0);B.inn(s,1,0,1);E.advance(s,20);B.manage(s,1,1,'decor');
 fill(s,2,0);const k=B.orders(s,2)[0],u=Array(15).fill(0);u[0]=B.offer(s,2,k).size;
 a.ok(B.sign(s,2,k,u));B.acquire(s,3,0);B.trade(s,3,1,2);B.develop(s,4,0,2);
 s.money=1e10;const t=reload(s);
 for(let i=0;i<1875;i++)E.advance(s,.4);
 E.settle(t,750000);a.ok(t.gift);a.ok(E.collect(t));a.ok(!E.collect(t));
 near(s.money,t.money);near(E.rate(s),E.rate(t));a.deepEqual(s.business.book,t.business.book);
 near(B.estate(s,1).inns[0].nights,B.estate(t,1).inns[0].nights);
 a.ok(B.deliver(t,4,0));reload(t)
});
test('资金不足、损坏存档与非法索引均不产生负余额和越界产权',()=>{
 const s=setup();s.money=0;const snapshot=JSON.stringify(s);
 a.ok(!B.develop(s,4,0,0));a.ok(!B.inn(s,1,0,1));a.ok(!B.acquire(s,3,1));a.ok(!B.fit(s,0,0,-1));
 a.equal(JSON.stringify(s),snapshot);B.estate(s,0).stock[0]=-1;a.ok(!E.valid(s))
});
test('精简版保留旧惠州租约、成都民宿与北京履约，离线、再读档都与原账相符',()=>{
 const s=setup();huizhou(s);chengdu(s);fill(s,2,0);fill(s,2,1);
 const i=B.orders(s,2)[0],u=Array(15).fill(0),o=B.offer(s,2,i);
 u[1]=1;u[0]=o.size-1;a.ok(B.sign(s,2,i,u));
 const old=reload(s),now=reload(s);
 E.settle(old,2000);E.settle(now,2000);a.equal(E.retire(now),0);
 a.equal(now.money,old.money);a.equal(E.rate(now),E.rate(old));
 const migrated=reload(now);E.settle(old,302000);E.settle(migrated,302000);
 a.deepEqual(migrated.gift,old.gift);a.deepEqual(migrated.offices,old.offices);
 a.deepEqual(B.estate(migrated,1).inns,B.estate(old,1).inns);
 a.equal(B.estate(migrated,2).jobs.length,0);a.equal(E.retire(migrated),0);
 a.equal(E.rate(migrated),E.rate(old));a.ok(E.valid(migrated))
});
