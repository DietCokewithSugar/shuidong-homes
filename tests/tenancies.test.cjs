const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,H=B.local,L=B.lodge;
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(x),Math.abs(y)),x+' vs '+y);
const clone=s=>JSON.parse(JSON.stringify(s));
function start(n=3){
 const s=E.start(51,0);if(n>3)s.money=s.earned=1e6;
 a.ok(E.buy(s,0,0,n));a.ok(B.start(s,0));a.ok(B.lease(s,0,0,0));
 return s
}
function contacts(n=6){
 const s=start(n);
 for(const axis of [4,1,0,3])a.ok(B.fit(s,0,0,axis));
 for(const i of [1,2])a.ok(B.lease(s,0,0,i));
 a.ok(B.mastered(s,0));return s
}
test('零余额三档同窗报价，溢价逐秒入账，无提前发钱或重复签约',()=>{
 for(const k of [0,1,2]){
  const s=start();s.money=0;
  const before=clone(s),q=H.quote(s,0,0),row=q.rows[k];
  a.deepEqual(s,before);a.equal(q.best,1);a.equal(q.full,9);near(q.improved,4);
  near(row.money,[4.8,9.6,7.8][k]);a.equal(row.months,[6,6,3][k]);
  a.ok(H.sign(s,0,0,k));a.ok(!H.sign(s,0,0,k));a.equal(s.money,0);
  near(E.rate(s)-E.rate(before),row.gain);
  for(const dt of [12.4,17.6,29.6,.4]){
   E.advance(s,dt);E.advance(before,dt);
   near(s.money-before.money,Math.min(row.months*10,s.time)*row.gain);
   a.ok(E.valid(clone(s)))
  }
  near(H.data(s).total,row.money);a.equal(B.spare(s,0,0),2);near(E.rate(s),E.rate(before));
  a.equal(H.data(s).closed,1);a.ok(H.ready(s,0));a.equal(H.group(s,0)[0],'轮岗护士')
 }
});
test('品质短约腾房后能立刻转民宿，三个月内不能再刷同一介绍人',()=>{
 const s=contacts(4);
 Object.assign(B.entry(s,1),{started:true,best:5,summer:true});
 const q=H.quote(s,0,0);a.ok(H.sign(s,0,0,2));
 for(const i of [1,2])a.equal(H.quote(s,i,0),null);
 a.equal(B.spare(s,0,0),0);a.ok(!B.inn(s,0,0,1));
 E.advance(s,30);near(H.data(s).total,q.rows[2].money);
 a.equal(B.spare(s,0,0),1);a.ok(!H.ready(s,0));a.ok(H.ready(s,1));
 const control=clone(s),estimate=L.forecast(s,0,{t:0,theme:1,price:3},L.clock(s,0).period,q.base,L.cost(s,0,0));
 a.ok(B.inn(s,0,0,1));a.equal(B.spare(s,0,0),0);a.equal(B.entry(s,0).notes&4,4);
 E.advance(s,60);E.advance(control,60);near(s.money-control.money,estimate.six);
 a.ok(H.ready(s,0));a.ok(!H.sign(s,0,0,2));a.ok(E.valid(s))
});
test('一套房型改造惠及多套但只收费一次，三位介绍人各占一个名额',()=>{
 const s=contacts(6),money=s.money;
 const q=H.quote(s,0,0);a.ok(!q.plus);a.ok(B.fit(s,0,0,5));
 a.equal(s.money,money-q.full);a.ok(H.quote(s,0,0).plus);
 for(const i of [0,1,2])a.ok(H.sign(s,i,0,2));
 a.equal(B.spare(s,0,0),0);a.equal(H.line(s,0).active.months,5);
 E.advance(s,50);a.equal(B.entry(s,0).notes&2,2);a.ok(E.valid(s));
 E.advance(s,10);a.ok(H.sign(s,0,0,1));E.advance(s,60);
 a.equal(H.group(s,0)[0],'进修同事');a.ok(H.sign(s,0,0,2));E.advance(s,60);
 a.equal(H.group(s,0)[0],'夜班护士')
});
test('街坊券到期才生效，全城仅一张，议价后取整，差一元不扣，恰好买得起且只核销一次',()=>{
 const s=contacts(6);
 a.ok(H.sign(s,0,0,0));a.ok(!H.sign(s,1,0,0));
 a.ok(!B.recommend(s,0,true));E.advance(s,59.9);a.equal(B.referral(s,0).credit,0);
 E.advance(s,.1);a.ok(!H.sign(s,2,0,0));a.ok(B.haggle(s,0));a.ok(!B.haggle(s,0));
 const {price,credit}=B.referral(s,0);a.equal(credit,Math.min(6,Math.floor(price*.08)));
 a.equal(H.credit(3000,43),3);a.equal(H.credit(3000,1),0);
 s.money=price-credit-1;a.ok(!B.recommend(s,0,true));a.equal(H.data(s).coupon,6);
 s.money++;a.ok(B.recommend(s,0,true));a.equal(s.money,0);a.equal(H.data(s).coupon,0);
 a.ok(!B.recommend(s,0,true));a.ok(H.sign(s,1,0,0));a.equal(B.entry(s,0).notes&1,1);
 a.ok(E.valid(s))
});
test('跨城带看和普通购房不会自动用券，传承只保留关系与手记',()=>{
 const s=contacts();a.ok(H.sign(s,0,0,0));a.ok(H.sign(s,1,0,1));a.ok(H.renew(s,1,2));
 E.advance(s,60);s.money=s.earned=1e12;
 E.advance(s,2340);a.ok(E.open(s,1));a.ok(B.start(s,1));
 a.equal(B.referral(s,1).credit,0);a.ok(!B.recommend(s,1,true));a.ok(B.recommend(s,1));
 a.ok(E.buy(s,0,0));a.ok(B.recommend(s,0));a.equal(H.data(s).coupon,6);a.ok(E.valid(s));
 E.advance(s,E.timeLeft(s));const next=E.rebirth(s,[1,1,1,0,0]);a.ok(E.valid(next));a.ok(B.mastered(next,0));
 a.equal(H.data(next),undefined);a.equal(B.entry(next,0).notes,B.entry(s,0).notes)
});
test('夜市、整批翻新、跨城分红按发生时间切换，旧约只锁溢价',()=>{
 const s=start(8);s.time=2400;s.money=s.earned=1e8;
 const baseline=clone(s),quoted=H.quote(s,0,0).rows[2];
 a.ok(H.sign(s,0,0,2));let expected=0;
 for(const change of [()=>true,q=>B.route(q,0,0),q=>E.improve(q,0,0),q=>E.open(q,1)]){
  for(const q of [s,baseline])a.ok(change(q));
  const delta=quoted.gain-(B.estate(s,0).route===0?.06*B.rental(s,0,0):0);
  near(E.rate(s)-E.rate(baseline),delta);
  for(const q of [s,baseline])E.advance(q,7.5);
  expected+=7.5*delta;near(s.money-baseline.money,expected);near(H.data(s).total,expected)
 }
 near(E.rate(s),E.rate(baseline));a.ok(E.valid(s));
 const quote=H.quote(s,0,0);a.equal(quote,null);
 E.advance(s,30);const q=H.quote(s,0,0);near(q.base,q.rate*10.6);near(q.rows[0].gain,q.rate*.02)
});
test('同一礼物在介绍合同期内不可重复借用，依赖礼物的房不自动续租',()=>{
 const s=contacts();a.ok(E.buy(s,0,1,2));a.ok(B.fit(s,0,1,3));a.ok(B.equip(s,0));
 a.ok(!H.quote(s,0,1,false).match);a.ok(H.quote(s,0,1).match);
 a.ok(H.sign(s,0,1,1));a.equal(H.line(s,0).active.gear,0);
 a.ok(!H.renew(s,0,2));a.ok(B.equip(s,1));a.ok(B.equip(s,0));
 a.equal(H.quote(s,1,0).usedGear,-1);a.ok(!H.renew(s,1,2));
 E.advance(s,60);a.equal(H.quote(s,1,0).usedGear,0);a.equal(H.data(s).closed,1);
 a.ok(B.fit(s,0,1,5));a.ok(H.sign(s,0,1,1));a.equal(H.line(s,0).active.gear,-1);a.ok(H.renew(s,0,1))
});
test('关闭、续一次、持续与撤回续签，180 秒和 16 小时离线同在线，报告只领一次',()=>{
 for(const duration of [180,57600])for(const mode of [0,1,2,-1]){
  const s=start();a.ok(H.sign(s,0,0,1));
  if(mode)a.ok(H.renew(s,0,mode===-1?2:mode));
  if(mode===-1)a.ok(H.renew(s,0,0));
  const saved=clone(s),before=s.money;
  const elapsed=duration===57600?72000:duration;
  const gift=E.settle(saved,elapsed*1000);
  for(let i=0;i<duration;i+=3)E.advance(s,3);
  const n=mode===2?duration/60:mode===1?2:1;
  a.equal(gift.seconds,duration);near(gift.localGain,n*9.6);
  near(saved.money,before);near(gift.cost,0);a.ok(E.valid(clone(saved)));
  a.equal(H.data(saved).closed,n);a.equal(!!H.line(saved,0).active,mode===2);
  a.ok(E.collect(saved));a.equal(E.collect(saved),null);near(saved.money,s.money);
  near(saved.earned,s.earned);near(E.rate(saved),E.rate(s));a.ok(E.valid(saved))
 }
});
test('高价房后期组合，三条持续稳租上限只计三套，16 小时不生成无限历史',()=>{
 const s=contacts();s.money=s.earned=1e15;a.ok(E.buy(s,0,9,10));a.ok(B.route(s,0,0));
 for(let k=0;k<6;k++)while(B.specs(s,0,9)[k]<88)a.ok(B.fit(s,0,9,k));
 const base=E.rate(s),rent=B.rental(s,0,9);
 for(let i=0;i<3;i++){a.ok(H.sign(s,i,9,1));a.ok(H.renew(s,i,2))}
 near(E.rate(s)-base,3*.1*rent);a.equal(B.spare(s,0,9),7);
 const report=E.settle(s,72000000);near(report.gross,57600*(base+3*.1*rent));
 near(report.localGain,3*.1*rent*57600);a.equal(H.data(s).closed,2880);
 a.ok(JSON.stringify(H.data(s)).length<1800);a.ok(E.valid(clone(s)))
});
test('委托、民宿、企业订单共享库存，旧档零余房不增发、坏合同拒绝载入',()=>{
 const s=contacts(8);
 Object.assign(B.entry(s,2),{started:true,relations:[2,1,1,0,0]});
 a.ok(B.fit(s,0,0,5));a.ok(B.fit(s,0,0,5));a.ok(B.fit(s,0,0,0));
 const old=clone(s);a.equal(B.spare(E.migrate(old),0,0),5);a.equal(H.data(old),undefined);
 const units=Array(15).fill(0);units[0]=5;
 a.ok(H.sign(s,0,0,0));a.equal(B.offer(s,0,0).slots[0],4);a.ok(!B.sign(s,0,0,units));
 for(const mutate of [b=>b.coupon=1,b=>b.lines[0].active.rate*=2,b=>b.lines[0].active.end+=1,
  b=>b.lines[0].auto=2,b=>b.lines[0].active.months=1,b=>b.total=NaN,b=>b.lines.pop()]){
  const damaged=clone(s);mutate(H.data(damaged));a.ok(!E.valid(damaged))
 }
 const full=contacts(4);Object.assign(B.entry(full,1),{started:true,best:5,summer:true});
 a.ok(B.inn(full,0,0,2));const upgraded=E.migrate(clone(full));
 a.equal(B.spare(upgraded,0,0),0);a.equal(H.data(upgraded),undefined);
 a.equal(H.quote(upgraded,0,0),null);a.ok(E.valid(upgraded))
});
test('中途接房开店、停业后恢复店铺，跨季六个月比较均与实收一致',()=>{
 for(const resume of [true,false]){
  const s=contacts(5);
  Object.assign(B.entry(s,1),{started:true,best:5,summer:true});
  a.ok(B.route(s,0,0));a.ok(B.inn(s,0,0,1));a.ok(B.manage(s,0,1,'toggle'));
  E.advance(s,33.5);const d=B.estate(s,0),q=H.quote(s,0,0),control=clone(s);
  a.equal(d.inns[0].on,false);
  const model=resume?d.inns[0]:{t:0,price:3,theme:2};
  const {six}=L.forecast(s,0,model,L.clock(s,0).period,q.base,resume?0:L.cost(s,0,0));
  a.ok(resume?B.manage(s,0,1,'toggle'):B.inn(s,0,0,2));E.advance(s,60);E.advance(control,60);
  near(s.money-control.money,six)
 }
});
test('按 400 毫秒刷新的浮点边界与一次结算相同，续签不挤占其他租约',()=>{
 const s=contacts(6);E.advance(s,7.3);
 for(let i=0;i<3;i++){a.ok(H.sign(s,i,0,i));if(i===1)a.ok(H.renew(s,i,2))}
 const off=clone(s);
 for(let i=0;i<450;i++){E.advance(s,.4);a.ok(E.valid(s))}
 E.settle(off,180000);E.collect(off);near(s.money,off.money);near(H.data(s).total,H.data(off).total);
 a.equal(H.data(s).closed,5);a.equal(H.data(s).closed,H.data(off).closed);
 a.equal(B.spare(s,0,0),2);a.equal(H.data(s).coupon,6)
});
