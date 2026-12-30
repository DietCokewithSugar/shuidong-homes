const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),Tap=require('../src/taptap.js');
const {fill,clearRun}=require('./fill.cjs');
const fresh=()=>{const s=E.start(102,0);E.honors.refresh(s,E);return s};
const roundTrip=s=>{const copy=JSON.parse(JSON.stringify(s));a.ok(E.valid(copy));return E.migrate(copy)};
const near=(x,y)=>a.ok(Math.abs(x-y)<=1e-8*Math.max(1,y),x+' vs '+y);
function claim(s){
 const g=E.settle(s,s.stamp+1800000);
 a.ok(Tap.eligible(s));a.ok(E.collectVideo(s,g,g.amount));a.equal(E.collectVideo(s,g,g.amount),null)
}
test('第一轮无中介，首次重生开放公司名额，满六次仅奖励一个名额',()=>{
 let s=fresh();fill(s);
 a.equal(E.capacity(s),0);a.equal(E.agentOpen(s),false);a.equal(E.hire(s,0),false);
 for(let i=0;i<6;i++)claim(s);
 a.equal(s.adViews,6);a.equal(E.capacity(s),0);a.equal(E.hire(s,0),false);
 s=E.rebirth(roundTrip(s),[4,0,0,0,0]);
 a.equal(E.capacity(s),2);a.equal(E.hired(s),0);
 a.equal(E.hire(s,0),false);fill(s);
 a.ok(E.hire(s,0));a.ok(E.hire(s,0));claim(s);
 a.equal(s.adViews,7);a.equal(E.capacity(s),2);a.ok(!E.hire(s,0));roundTrip(s)
});
test('管理三席、科技一席，全公司共享，开关不会代替玩家签约',()=>{
 let s=fresh();fill(s);s=E.rebirth(s,[4,0,0,0,0]);a.equal(E.capacity(s),1);
 for(const [manage,tech,cap] of [[1,0,1],[2,0,2],[3,0,3],[4,0,4],[4,1,4],[4,2,5],[4,4,5]]){
  s.skills=[0,0,manage,tech,0];s.points=manage+tech;a.equal(E.capacity(s),cap)
 }
 s.auto.fill(true);fill(s);a.ok(E.open(s,1));fill(s);
 E.advance(s,1200);a.equal(E.hired(s),0);
 for(let i=0;i<5;i++)a.ok(E.hire(s,i%2));
 for(let i=0;i<5;i++)claim(s);
 const cash=s.money;a.ok(!E.hire(s,1));a.equal(s.money,cash);
 claim(s);a.equal(E.hired(s),5);a.ok(E.hire(s,1));a.ok(!E.hire(s,0));a.ok(!E.hire(s,1));
 a.equal(E.capacity(s),6);a.equal(E.hired(s),6);a.ok(E.valid(s));
 const corrupt=roundTrip(s);corrupt.offices[0].team.push(0);corrupt.offices[0].cycles.push(0);a.ok(!E.valid(corrupt));
 const next=E.rebirth(roundTrip(s),s.skills);
 a.equal(E.capacity(next),6);a.equal(E.hired(next),0);a.equal(next.auto[1],false)
});
test('跨城调动保留职级和订单进度，不能绕过当地套数门槛或挪走预算',()=>{
 let s=fresh();fill(s);s=E.rebirth(s,[4,0,0,0,0]);fill(s);a.ok(E.open(s,1));
 a.ok(E.hire(s,0));a.ok(E.promote(s,0,0));E.advance(s,32);
 const [from,to]=s.offices,cycle=from.cycles[0],credit=from.credit;
 a.ok(!E.transfer(s,0,0,1));a.ok(E.buy(s,1,0,E.agentNeed[1]));
 for(const args of [[0,-1,1],[0,2,1],[0,0,0],[0,0,6],[0,0.4,1]])a.ok(!E.transfer(s,...args));
 a.ok(E.transfer(s,0,0,1));a.deepEqual(from.team,[]);a.deepEqual(to.team,[1]);
 a.equal(to.cycles[0],cycle);a.equal(from.credit,credit);a.equal(to.credit,0);
 a.equal(E.hired(s),1);a.ok(!E.hire(s,0));roundTrip(s)
});
test('旧存档一次性退扩岗和超额人员费用，原有房型与称号保留至重生',()=>{
 let s=fresh();fill(s);s=E.rebirth(s,[4,0,0,0,0]);fill(s);a.ok(E.open(s,1));
 delete s.company;delete s.curve;
 const [o,b]=s.offices;s.auto[1]=true;
 o.level=1;o.team=[1,2];o.cycles=[.1,.2];b.team=[3];b.cycles=[.3];
 E.buy(s,1,0,8);b.earned=E.progress(s,1).next;a.ok(E.buy(s,1,1));
 s.money=100;s.earned=1e12;
 const old=E.progress(s,1),income=E.totalIncome(s),before=E.rate(s),m=roundTrip(s);
 a.equal(m.money,100+1650+220+594+850*2+3800);a.equal(E.totalIncome(m),income);
 a.equal(m.auto[1],false);a.equal(E.hired(m),1);a.deepEqual(m.offices[1].team,[3]);
 a.deepEqual(m.offices[1].cycles,[.3]);a.deepEqual(E.progress(m,1),old);a.equal(E.rate(m),before);
 a.deepEqual(roundTrip(m),m);clearRun(m);
 const next=E.rebirth(m,[4,4,0,0,0]);a.equal(next.curve,37);a.deepEqual(next.honors.got,m.honors.got);
 const first=fresh();delete first.company;delete first.curve;first.offices[0].team=[0];first.offices[0].cycles=[.2];
 const restored=roundTrip(first);a.equal(E.hired(restored),0);a.equal(restored.money,385)
});
test('离线称号奖励计入20分钟上限，跨次合并和重复领取不能突破',()=>{
 for(const times of [[1200],[1201],[86400],[60,1140],[1199,500,3600],[300,400,60,500,1200]]){
  const s=fresh();E.buy(s,0,0);s.honors.got=E.honors.list.map(t=>t.id);
  const rate=E.rate(s),cash=s.money;
  for(const away of times)E.settle(s,s.stamp+away*1000);
  const copy=roundTrip(s),g=copy.gift;
  a.equal(g.seconds,1200);near(g.amount,1200*rate);near(copy.earned,rate*1200);near(copy.money,cash);
  const receipt=E.collectVideo(copy,g,g.amount);near(receipt.total,2400*rate);
  near(copy.money,cash+rate*2400);near(copy.earned,rate*1200);
  a.equal(copy.honors.nights,1);a.equal(copy.adViews,1);a.equal(E.collect(copy),null);
  E.collect(s);near(s.money,cash+rate*1200);a.ok(!s.adViews);a.equal(E.capacity(s),0)
 }
});
test('原有长账单保留全额，不再累加或发放超额视频奖励',()=>{
 const s=fresh();E.buy(s,0,0);const g=E.settle(s,1200000);
 g.away=g.seconds=57600;g.gross=g.amount=100000;E.settle(s,s.stamp+86400000);
 a.equal(E.collectVideo(s,g,g.amount),null);a.equal(E.collect(roundTrip(s)).amount,100000)
});
test('加载中改领原额或关闭面板，迟到的加载结果不会再拉起视频',async()=>{
 let loaded,shown=0;
 const c=Tap.connect({createRewardedVideoAd:()=>({onError(){},onClose(){},load:()=>new Promise(r=>loaded=r),show:()=>shown++})});
 const job=c.watch();a.ok(c.cancelLoad());loaded();a.equal(await job,'cancelled');
 await new Promise(r=>setImmediate(r));a.equal(shown,0);a.equal(c.cancelLoad(),false)
});
test('无广告实际操作首通六轮 21 段，首访和重游独立计时',()=>{
 const {journey}=require('./journeys37.cjs'),trial=journey(95133,'normal',6);
 a.equal(trial.length,21);
 for(const item of trial){
  a.equal(item.counts.filter(Boolean).length,10);
  if(item.r===item.c)a.ok(item.sec>900&&item.sec<1900);
  else a.ok(item.sec<trial.find(t=>t.c===item.c&&t.r===item.c).sec);
 }
 a.equal(trial[0].auto,0)
});

test('未领取的满额收据不能靠短时重载追加，前台收租照常到账',()=>{
 const s=fresh();E.buy(s,0,0);const rate=E.rate(s),cash=s.money;
 const g=E.settle(s,1199000);E.settle(s,1209000);E.settle(s,1229000);
 a.equal(g.seconds,1200);near(g.amount,rate*1200);near(s.money,cash);
 E.settle(s,1230000,true);near(s.money,cash+rate);
 E.collect(s);near(s.money,cash+rate*1201)
});
