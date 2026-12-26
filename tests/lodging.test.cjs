const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,L=B.lodge;
const near=(x,y)=>assert.ok(Math.abs(x-y)<=1e-7*Math.max(1,Math.abs(x),Math.abs(y)),x+' vs '+y);
const copy=s=>JSON.parse(JSON.stringify(s));
function city(){
 const s=E.start(42,0);
 s.money=s.earned=1e11;E.buy(s,0,0,2);s.time=1200.25;
 assert.ok(E.open(s,1));s.city=1;E.buy(s,1,0,4);
 assert.ok(B.start(s,1));assert.ok(B.fit(s,1,0,5));return s
}
function open(s,p=3,t=5){
 assert.ok(B.inn(s,1,0,t,p));return B.estate(s,1).inns.at(-1)
}
test('茶铺录音周和九个普通报价共用实账，低价换入住，固定成本只减一次',()=>{
 const sample=(season,order=-1)=>L.quote(1200,3,season,false,order).options;
 const trial=sample(1,5);
 assert.deepEqual(trial.map(p=>p.nightly),[160,200,250]);
 assert.deepEqual(trial.map(p=>p.nights),[25,21,18]);
 for(const [rows,expected] of [[trial,[1200,1360,1600]],[sample(0),[944,720,0]],
  [sample(1),[1200,1360,1000]],[sample(2),[1584,1840,2200]]]){
  rows.forEach((p,i)=>{near(p.net,expected[i]);near(p.net,p.gross-p.fee-p.fixed)})
 }
 near(sample(1,3)[0].net,1584);near(sample(1,1)[1].net,1680);
 assert.equal(L.quote(1200,5,2,true).options[0].nights,30);
 assert.ok(L.quote(1200,1,0).options[2].loss);
 const s=city(),a=open(s),base=B.rental(s,1,0)*10;
 const f=L.forecast(s,1,a,0,base,base*2);
 near(f.avg/base,266/1200);near(f.delta/base,2320/1200);
 assert.equal(f.months,5);
 near(L.forecast(s,1,{...a,price:1},0,base,base*2).avg/base,.1)
});
test('半月开业、付费布置及季末换长租严格按已售房晚结算',()=>{
 const s=city(),d=B.estate(s,1),x=open(s,1);E.advance(s,5);
 const base=B.rental(s,1,0),cash=s.money,y=open(s,1);
 near(cash-s.money,Math.ceil(20*base));assert.equal(y.fee,x.fee);
 E.advance(s,15);near(y.nights,31.5);near(x.nights,42);
 assert.ok(!B.manage(s,1,y.id,'decor'));assert.ok(B.manage(s,1,x.id,'decor'));
 const balance=s.money;assert.ok(!B.manage(s,1,x.id,'decor'));assert.equal(s.money,balance);
 const rate=E.rate(s);E.advance(s,10);near(s.money-balance,10*rate);assert.equal(L.rating(s,1,x),4);
 assert.ok(B.manage(s,1,x.id,'toggle'));assert.equal(B.spare(s,1,0),3);
 E.advance(s,10);assert.equal(B.spare(s,1,0),4);assert.equal(x.seasons,1);
 assert.equal(L.rating(s,1,x),4);assert.ok(!x.on);const at=s.money;
 assert.ok(B.manage(s,1,x.id,'toggle'));assert.equal(s.money,at);
 E.advance(s,40);assert.equal(L.rating(s,1,x),5);assert.ok(B.mastered(s,1));
 assert.ok(E.valid(copy(s)));assert.ok(d.inns.every(a=>a.history.length===4))
});
test('旺季只给一间店预留包场，履约隔离排价，恢复普通价格且无重复奖金',()=>{
 const s=city(),d=B.estate(s,1),a=open(s,1),b=open(s,1);E.advance(s,20);
 assert.equal(d.offer.theme,5);const q=L.bid(s,1,a.id,true);
 assert.equal(q.k,2);assert.ok(q.gain>0);assert.ok(!L.bid(s,1,b.id,true));
 assert.ok(!B.manage(s,1,a.id,'price',0));assert.ok(!B.manage(s,1,a.id,'theme',2));
 assert.equal(L.bulk(s,1,[0,1,2],true),1);
 E.advance(s,20);const v=L.info(s,1,a);assert.equal(v.pick,2);assert.equal(v.nights,18);
 const rate=E.rate(s),before=s.money;E.advance(s,20);
 near(s.money-before,rate*20);near(a.history[0].net,2*v.net);
 assert.equal(L.info(s,1,a).pick,1);assert.equal(L.info(s,1,b).pick,0);
 assert.equal(d.offer,null);assert.ok(E.valid(copy(s)))
});
test('分店当季与整季分开计，改主题保留口碑，退订不返还订单',()=>{
 const s=city(),a=open(s),d=B.estate(s,1);E.advance(s,20);
 assert.ok(L.bid(s,1,a.id,true));assert.ok(B.manage(s,1,a.id,'toggle'));assert.equal(d.offer,null);
 assert.ok(B.manage(s,1,a.id,'toggle'));assert.equal(L.bid(s,1,a.id,true),null);
 E.advance(s,1);const b=open(s);E.advance(s,19);assert.equal(a.seasons,1);assert.equal(b.seasons,0);
 assert.ok(B.manage(s,1,a.id,'theme',2));E.advance(s,20);assert.equal(a.nights,0);
 const saved=a.memory[5].nights;assert.ok(B.manage(s,1,a.id,'theme',5));E.advance(s,20);
 near(a.nights,saved);assert.equal(a.seasons,1);assert.ok(E.valid(s))
});
test('满 16 小时期间自动接单与逐段营业同账，手记封顶四期，跨城日历独立',()=>{
 const s=city(),d=B.estate(s,1),a=open(s,1);d.autoOrder=true;
 E.advance(s,20);assert.equal(d.offer.id,a.id);assert.ok(B.manage(s,1,a.id,'decor'));
 E.advance(s,67.5);assert.ok(B.inn(s,0,0,2));assert.equal(L.clock(s,0).m,0);
 const t=copy(s);E.settle(t,72000000);assert.equal(t.gift.seconds,57600);assert.ok(E.valid(copy(t)));
 assert.ok(t.gift.inns[1][a.id].net>0);assert.ok(t.gift.inns[0][1].net>0);E.collect(t);
 for(let i=0;i<57600;i+=3)E.advance(s,3);
 near(s.money,t.money);near(E.rate(s),E.rate(t));near(a.nights,B.estate(t,1).inns[0].nights);
 assert.equal(a.history.length,4);assert.equal(B.estate(t,0).offer,undefined);
 assert.ok(E.valid(copy(t)));assert.ok(E.valid(copy(s)))
});
test('旧店保留资格与已付款项，坏账、坏订单、错误排价拒绝载入',()=>{
 const s=city(),d=B.estate(s,1);
 s.business.v=1;Object.assign(B.entry(s,1),{best:5,recommended:true,summer:true});
 d.inns=[{id:++d.serial,on:true,t:0,theme:2,decor:true,reviews:8,guests:17,peak:6,price:1,since:s.time}];
 const wallet=s.money;assert.ok(E.valid(s));E.migrate(s);E.migrate(s);
 assert.equal(s.business.v,2);assert.equal(s.money,wallet);assert.equal(L.rating(s,1,d.inns[0]),5);
 assert.ok(B.mastered(s,1));assert.ok(!B.manage(s,1,1,'decor'));assert.ok(E.valid(copy(s)));
 for(const corrupt of [d=>d.offer={theme:5,id:999,period:2},d=>d.inns[0].plan=[0,99,2],
  d=>d.inns[0].history=[{}],d=>d.inns[0].nights=-1,d=>d.innStart++ ]){
  const q=copy(s);corrupt(B.estate(q,1));assert.ok(!E.valid(q))
 }
});
test('开业和四星都投入，满 40 晚即可确认，次月生效，第八月五星，第十一月回本',()=>{
 const s=city(),t=copy(s),base=B.rental(s,1,0)*10,a=open(s);
 function run(seconds){E.advance(s,seconds);E.advance(t,seconds)}
 run(19);assert.equal(L.count(a),39);assert.ok(!B.manage(s,1,a.id,'decor'));
 run(.1);assert.equal(L.count(a),40);assert.ok(B.manage(s,1,a.id,'decor'));
 assert.equal(L.rating(s,1,a),3);run(.9);assert.equal(L.rating(s,1,a),4);
 run(60);near(a.nights,178);assert.equal(L.rating(s,1,a),5);
 run(20);assert.ok(s.money<t.money);run(10);assert.ok(s.money>t.money);
 near((s.money-t.money+2*a.fee)/base,4+664/1200)
});
test('半季临时报价仅覆盖首次剩余时间，配套次月生效，价格表更新后仍然单次收费',()=>{
 const s=city(),a=open(s,1,1);
 assert.equal(L.rating(s,1,a),2);E.advance(s,13);
 const rate=E.rate(s);assert.ok(B.fit(s,1,0,4));near(E.rate(s),rate);
 assert.ok(B.inn(s,1,0,5,3,[0,1,2],0));
 const b=B.estate(s,1).inns[1];assert.equal(L.info(s,1,b).pick,0);
 E.advance(s,7);assert.equal(L.rating(s,1,a),3);assert.equal(L.info(s,1,b).pick,2);
 near(b.nights,17.5);assert.equal(b.intro,null);
 assert.ok(E.valid(copy(s)))
});
