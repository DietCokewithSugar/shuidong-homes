const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,T=B.tower,Y=1e8;
const near=(x,y)=>a.ok(Math.abs(x-y)<.00001*Math.max(1,Math.abs(y)),x+' vs '+y);
const copy=x=>JSON.parse(JSON.stringify(x));
function setup(){
 const s=E.start(2026,0);s.money=s.earned=1e13;E.buy(s,0,0,3);
 for(let c=1;c<=4;c++){s.time+=1200;s.offices[c-1].earned=1e13;a.ok(E.open(s,c))}
 s.city=4;s.money=600*Y;a.ok(B.start(s,4));return s
}
test('青年公寓可免费试排，卖六留四在约 39.5 秒时反超',()=>{
 const s=setup(),before=copy(s);
 const p=T.preview(s,0,1),q=T.preview(s,0,1,1),x=T.sale(s,p,1),y=T.sale(s,q);
 a.equal(p.cost,369.6*Y);a.equal(x.n,6);a.equal(y.n,6);a.equal(q.q,4);
 a.equal(x.cash,245.952*Y);near(y.cash/Y,229.824);
 near((x.cash-y.cash)/(y.rate-x.rate),39.5122);near(x.recover,75.7317);near(y.recover,70.6098);
 near(x.margin/Y,24.192);near(x.gap/Y,123.648);near((y.cash+y.rate*60)/Y,352.27733);
 a.deepEqual(copy(s),before);
 for(const [t,n] of [[0,10],[1,6],[2,3]])a.equal(T.sale(s,p,t).n,n)
});

test('档期在预计竣工日切换并锁定，余额与保留线都须核对，改价不会重复开盘',()=>{
 const s=setup(),d=B.estate(s,4),cost=369.6*Y,before=s.money;
 s.reserve=300*Y;
 a.ok(!B.develop(s,4,0,1));a.equal(s.money,before);
 E.advance(s,59.001);a.equal(T.preview(s,0,1).phase,1);
 a.ok(!B.develop(s,4,0,1,{allowReserve:true,phase:0}));
 a.ok(B.develop(s,4,0,1,{allowReserve:true,phase:1}));const p=d.project;
 a.equal(s.reserve,3e10);a.ok(!B.deliver(s,4,1));
 E.advance(s,360);a.equal(T.sale(s,p,1).n,10);a.ok(!B.deliver(s,4,5,2));
 const {money,earned}=s;
 a.ok(B.deliver(s,4,10,1));a.ok(!B.deliver(s,4,10,1));
 near((s.money-money)/Y,409.92);a.equal(s.earned,earned);a.equal(d.stock[0],0);
 a.ok(E.valid(s));a.equal(p.cost,cost)
});
test('团队占用至到期，错峰交楼、离线 16 小时、168 次分段与收款守恒',()=>{
 const s=setup(),d=B.estate(s,4);E.advance(s,.37);
 a.ok(B.develop(s,4,0,1,{lease:1}));a.ok(E.valid(s));
 E.advance(s,61);a.ok(!B.deliver(s,4,7));a.ok(B.deliver(s,4,6));a.equal(B.spare(s,4,10),0);
 a.ok(!B.sellStock(s,4,0,1));a.ok(E.valid(copy(s)));
 const initial=s.money,base=E.rate(s)-4*B.rental(s,4,10)*.25,offline=copy(s),part=copy(s);
 for(let i=0;i<168;i++)E.advance(part,.4);E.advance(part,180-168*.4);
 E.advance(s,180);a.equal(B.spare(s,4,10),4);near((s.money-initial-180*base)/Y,24.49067);
 near(s.money,part.money);a.ok(s.seen.includes('nyBand'));a.ok(E.valid(s));
 const gift=E.settle(offline,72000000);near(gift.towerGain/Y,24.49067);near(gift.gross,57600*base+gift.towerGain);
 a.ok(E.valid(offline));a.ok(E.collect(offline));a.equal(E.collect(offline),null);
 const cash=s.money;a.ok(B.sellStock(s,4,0,4,false));near((s.money-cash)/Y,123.648);
 a.ok(!B.sellStock(s,4,0,1));a.ok(E.valid(s));a.equal(d.blocks.basis[0],0)
});
test('高端住宅少两位景观买家，写字楼封顶，商圈引流，地标两种结局',()=>{
 const s=setup();s.money=1e14;
 const a1=T.preview(s,1,1),a2=T.preview(s,1,1,1);
 a.equal(T.sale(s,a1,2).n,2);a.equal(T.sale(s,a2,2).n,0);
 const office=T.preview(s,2,1,1);a.equal(office.q,5);near(office.bonus*office.term/Y,107.52);
 const market=T.preview(s,3,1,1);market.phase=0;a.equal(T.sale(s,market,1).n,9);
 a.equal(T.preview(s,4,1,1).q,2);a.ok(!B.develop(s,4,4,1));
 for(const [i,m] of [[2,1],[0,0],[3,1],[4,1]]){
  a.ok(B.develop(s,4,i,m,{lease:1}));E.advance(s,B.plans[i][3]+1);a.ok(B.deliver(s,4,0));
  a.ok(E.valid(copy(s)))
 }
 a.ok(B.mastered(s,4));a.ok(B.available(s,0,4));
 const next=E.rebirth(s,[1,1,1,0,0]);a.ok(E.valid(next));
 a.deepEqual(B.entry(s,4).photos,B.entry(next,4).photos);a.ok(!B.estate(next,4).blocks)
});
test('旧在建保留房款，混合持有时不能把新产权按旧价卖，委托不领产权',()=>{
 const s=setup(),d=B.estate(s,4);s.money=1e13;
 d.project={i:0,mode:1,route:-1,end:s.time+60,...B.proposal(s,4,0,1)};
 a.ok(E.valid(s));E.advance(s,60);const funds=s.money;a.ok(B.deliver(s,4,7));near((s.money-funds)/Y,279.888);
 a.ok(B.develop(s,4,0,1,{lease:1}));E.advance(s,60);a.ok(B.deliver(s,4,4));
 a.deepEqual(T.inventory(s,0),{old:3,held:6,free:5,legacy:3,recent:2});
 a.ok(!B.sellStock(s,4,0,4,true));a.ok(!B.sellStock(s,4,0,3,false));
 a.ok(B.sellStock(s,4,0,3,true));a.ok(B.sellStock(s,4,0,2,false));
 a.equal(d.stock[0],4);a.ok(E.valid(s));
 const record=B.entry(s,4).builds;a.ok(B.develop(s,4,0,2));E.advance(s,60);
 const bal=s.money;a.ok(B.deliver(s,4,0));near((s.money-bal)/Y,86.016);
 a.equal(d.stock[0],4);a.equal(B.entry(s,4).builds,record);a.ok(E.valid(s))
});

test('封顶离线不自动处置，两组重叠租约跨日按各自终点停止加价，拒收损坏存档',()=>{
 const s=setup(),d=B.estate(s,4);s.money=1e13;
 a.ok(B.develop(s,4,2,1,{lease:1}));const first=d.project;
 E.advance(s,57600.13);a.equal(d.stock[2],0);a.equal(d.project,first);a.ok(E.valid(s));
 a.ok(B.deliver(s,4,1));a.ok(B.develop(s,4,0,1,{lease:1}));const second=d.project;
 E.advance(s,61);a.ok(B.deliver(s,4,6));a.ok(E.valid(s));a.equal(d.blocks.rentals.length,2);
 const damaged=copy(s);B.estate(damaged,4).blocks.rentals[0].q++;
 a.ok(!E.valid(damaged));const part=copy(s);
 E.advance(s,180);for(let j=0;j<450;j++)E.advance(part,.4);
 near(s.money,part.money);near(d.blocks.extra,first.bonus*90+second.bonus*60);
 near(d.blocks.extra,B.estate(part,4).blocks.extra);a.equal(d.blocks.rentals.length,0);
 a.equal(B.spare(s,4,12),5);a.equal(B.spare(s,4,10),4);a.ok(E.valid(s))
});

test('第五大道旧档保留预租、精装、购房计划与金印，各项收益只结算一次',()=>{
 const s=setup(),d=B.estate(s,4);
 a.ok(B.develop(s,4,0,1,{lease:1}));E.advance(s,61);
 a.ok(B.deliver(s,4,6));a.equal(d.blocks.rentals.length,1);
 const saved=copy(s),oldRent=E.local(saved,4),oldProject=copy(d.blocks);
 a.ok(E.valid(saved));a.equal(saved.seals,undefined);
 a.ok(E.buy(saved,0,0,2));a.ok(E.improve(saved,0,0));a.ok(E.finish(saved,0,0));
 a.ok(E.pin(saved,0,1));
 const book=Array(12).fill(0);book[3]=2;
 const win=E.redeemSeals(saved,book);a.ok(win.amount>0);
 near(E.local(saved,4),oldRent);a.deepEqual(copy(B.estate(saved,4).blocks),oldProject);
 const back=copy(saved);
 a.ok(E.valid(back));a.equal(back.offices[0].h[0].finish,1);a.ok(E.saving(back,0,1));
 a.equal(E.redeemSeals(back,book),null);
 const gift=E.settle(back,240000);
 a.ok(gift.towerGain>0);a.equal(B.spare(back,4,10),4);
 a.ok(E.collect(back));a.equal(E.collect(back),null);
 a.equal(E.sealCount(back),1);a.ok(E.valid(back))
});
test('精简版在建与竣工未交付项目到期自动保留产权，重复读档不多交付',()=>{
 for(const mode of [0,1,2])for(const completed of [false,true]){
  const s=setup();s.money=2000*Y;
  a.ok(B.develop(s,4,0,mode,mode===2?{}:{lease:1}));
  const p=B.estate(s,4).project,end=p.end-s.time;
  if(completed)E.advance(s,end+1);
  a.ok(E.valid(s));E.retire(s);
  if(!completed){E.advance(s,end-.25);a.ok(B.estate(s,4).project);E.advance(s,.25)}
  const d=B.estate(s,4);
  a.equal(d.project,null);a.equal(d.stock[0],p.share);a.ok(E.valid(s));
  const reload=copy(s);E.retire(reload);E.advance(reload,600);
  a.equal(B.estate(reload,4).stock[0],p.share);a.equal(B.estate(reload,4).built[0],1);a.ok(E.valid(reload))
 }
});
