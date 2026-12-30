const {test}=require('node:test'),a=require('node:assert/strict'),E=require('../src/empire.js');
const almost=(x,y)=>a.ok(Math.abs(x-y)<1e-6*Math.max(1,Math.abs(y)),x+' != '+y);
function fixture(c=0,k=5){
 const s=E.start(712,0);s.frontier=s.runs=Math.max(1,c);while(s.offices.length<=s.frontier)s.offices.push(E.office());
 E.post(s,10n**17n*E.S);
 for(let i=0;i<=c;i++){
  if(i)a.ok(E.open(s,i));
  s.offices[i].earned=s.earned;
  for(let j=0;j<(i===c?k:10);j++)a.ok(E.buy(s,i,j,j?1:6))
 }
 E.post(s,5000000n*E.S);s.city=c;s.bestRate=0;
 return s
}
test('六城分别按本轮购买的种类判断，不用套数、解锁门槛或前城数量代替',()=>{
 for(let i=0;i<6;i++){
  const s=fixture(i,4);a.ok(E.count(s,i)>5&&E.maxType(s,i)>4);
  a.ok(!E.seasonReady(s));a.ok(!E.videoReward(s,'season',i));
  E.post(s,10n**17n*E.S);E.buy(s,i,5);a.ok(E.seasonReady(s));
  a.ok(!E.videoReward(s,'season',(i+1)%6));
  const r=E.rate(s);a.ok(E.videoReward(s,'season',i));a.equal(s.adViews,1);
  a.equal(E.rate(s),2*r);a.ok(!E.videoReward(s,'season',i));a.ok(E.valid(s));
  s.city=0;a.ok(!E.seasonReady(s));E.advance(s,300);a.equal(E.rate(s),r);
  a.equal(E.seasonReady(s),i!==0);s.city=i;
  E.advance(s,1499.9);a.ok(!E.seasonReady(s));E.advance(s,.1);a.ok(E.seasonReady(s));
  a.ok(E.videoReward(s,'season',i));a.equal(s.adViews,2)
 }
});
test('增量购房、翻新、精装与本城预算实时翻倍，不抬高普通秒租榜和金印红包',()=>{
 const s=fixture(),plain=structuredClone(s);
 a.ok(E.videoReward(s,'season',0));
 for(const k of [s,plain]){E.post(k,10n**9n*E.S);E.buy(k,0,1,2);E.improve(k,0,0);E.finish(k,0,0);E.hire(k,0)}
 a.equal(E.peakRate(s),E.peakRate(plain));a.equal(E.sealQuote(s,0),E.sealQuote(plain,0));
 for(let t=0;t<5;t++)a.equal(E.income(s,0,t),E.income(plain,0,t)*2);
 const old=s.money;E.advance(s,4);E.advance(plain,4);
 almost(s.money-old,(plain.money-old)*2);almost(s.offices[0].credit,plain.offices[0].credit*2);
 a.equal(s.bestRate,plain.bestRate);
 const before=E.rate(s);s.offices[0].cycles[0]=1;E.advance(s,1);a.equal(s.automatic,1);a.ok(E.rate(s)>before);
 const cash=s.money;E.advance(s,1);almost(s.money-cash,E.rate(s))
});
test('切后台、离线账单、短暂切出和读档均暂停计时，跨结束点按秒切分',()=>{
 let s=fixture();const base=E.rate(s),before=s.money;
 E.videoReward(s,'season',0);E.settle(s,3000,true);a.equal(s.season.left,297);
 E.settle(s,6000,false);almost(s.money-before,base*9);
 E.settle(s,126000,false);almost(s.gift.amount,base*120);
 a.equal(s.season.wait[0],1797);a.equal(s.season.left,297);
 s=JSON.parse(JSON.stringify(s));a.ok(E.valid(s));
 E.collect(s);const cash=s.money;E.advance(s,296.75);E.advance(s,1);
 almost(s.money-cash,base*(594+.75));a.equal(E.rate(s),base);
 a.equal(s.season.left,0);a.equal(s.season.wait[0],1499.25);
 a.ok(E.valid(s))
});
test('中介、旺季和离线双倍共用六次进度，满额不再开放加席广告',()=>{
 const s=fixture();s.adViews=3;
 a.ok(E.videoReward(s,'seat',0));a.ok(E.videoReward(s,'season',0));
 a.equal(E.capacity(s),1);const g=E.settle(s,91000,false);a.ok(E.collectVideo(s,g,g.amount));
 a.equal(E.capacity(s),2);a.equal(s.adViews,6);
 a.ok(!E.videoReward(s,'seat',0));a.ok(!E.videoReward(s,'unknown',0));a.equal(s.adViews,6);
 E.advance(s,1800);a.ok(E.videoReward(s,'season',0));a.equal(E.capacity(s),2);
 const early=E.start(1,1);a.ok(!E.videoReward(early,'seat',0));a.equal(early.adViews,undefined)
});
test('有效计时可读档，重生不会多送一轮，拒绝损坏计时',()=>{
 const s=fixture(0,10);s.frontier=0;s.runs=0;s.offices.length=1;
 a.ok(E.videoReward(s,'season',0));E.advance(s,12.5);
 const r=E.rebirth(s,[0,0,0,0,0]);a.ok(r&&E.valid(r));a.deepEqual(r.season,s.season);
 E.advance(r,100);a.deepEqual(r.season,s.season);a.ok(E.claimStarter(r));E.advance(r,100);a.notEqual(r.season.wait[0],s.season.wait[0]);
 for(const f of [null,{}, {left:-1,wait:s.season.wait},{left:301,wait:s.season.wait},{left:5,wait:[1]},{left:10,wait:[0,0,0,0,0,0]},{left:0,wait:[1801,0,0,0,0,0]}])a.ok(!E.valid({...s,season:f}))
});
