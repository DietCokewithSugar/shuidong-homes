const {test}=require('node:test'),A=require('node:assert/strict');
const {E,journey,wait,refresh}=require('./bot39.cjs'),C=require('../src/cloud-save'),T=require('../src/taptap');
const S=E.S,fs=require('fs'),amount=10n**42n*S,fixed=(n=amount)=>{const s=E.start(391221,1810000000000);E.post(s,n);return s};
const roundtrip=s=>C.decode(C.pack(s,{marks:Array(12).fill(0)},E.valid),E.valid).state;
const six=()=>{let s=fixed();for(let c=0;c<5;c++){for(let t=0;t<10;t++)A(E.buy(s,c,t));const a=s.skills.slice();a[c]=4;s=E.rebirth(s,a);delete s.starter;E.post(s,amount)}return s};
test('165 元开局，单笔 32 元毛坯房精确加 1 元每秒',()=>{
 const s=E.start(213,1);A.equal(s.money,165);A.equal(E.rateX(s),0n);A(E.buy(s,0,0));A.equal(E.cash(s),133n*S);A.equal(E.rateX(s),S);
 for(let i=1;i<=1000;i++)E.settle(s,i+1,true);
 A.equal(E.cash(s),134n*S);A(E.valid(s))
});
test('10^42 元余额仍可精确扣 32 元、收 1 元和结转 0.001 元',()=>{
 const s=fixed();A(E.buy(s,0,0));A.equal(E.cash(s),amount-32n*S);wait(s,1);
 E.advance(s,.001);A.equal(E.cash(s),amount-31n*S+S/1000n);
 A.equal(E.dec(E.cash(s)),String(10n**42n-31n)+'.001');A.equal(E.cash(roundtrip(s)),E.cash(s));
});
test('超大历史租金下买入百亿，整秒到账和对照分毫相符',()=>{
 const s=six();A(E.buy(s,5,9,100000000000));const a=structuredClone(s),n=E.maxBuy(s,0,9,10000000000n*S);
 const before=E.cash(s),x=E.due(s,0,9,n);A(x>0n);A(E.buy(s,0,9,n));A.equal(before-E.cash(s),x);
 const delta=E.rateX(s)-E.rateX(a);A(delta>0n);wait(a,65);wait(s,65);A.equal(E.cash(s)-E.cash(a)+x,delta*65n);A(E.valid(s))
});
test('超大金额、整套边界、最后一个计价单位不足时严禁结算',()=>{
 for(const c of [0,5])for(const t of [0,9])for(const n of [1,5,10,100,1000000,10000000000]){
  const s=six(),cost=E.due(s,c,t,n);E.post(s,cost-1n);A.equal(E.maxBuy(s,c,t),n-1);
  const prev=JSON.stringify(s);A.equal(E.buy(s,c,t,n),null);A.equal(JSON.stringify(s),prev);
  E.post(s,cost);A.equal(E.maxBuy(s,c,t),n);A(E.buy(s,c,t,n));A.equal(E.cash(s),0n);A(E.valid(s))
 }
});
test('百万套整购和分拆为一万次百套，跨档扣款、收益、最高品级与保底相同',()=>{
 const a=fixed(),b=structuredClone(a),n=1000000;A(E.buy(a,0,9,n));
 for(let i=0;i<10000;i++)A(E.buy(b,0,9,100));
 for(const key of ['book','dry','myth','totalGrades','lifetime'])A.deepEqual(a[key],b[key]);
 A.equal(E.rateX(a),E.rateX(b));A.equal(a.album[9].weight,b.album[9].weight);A(E.valid(a)&&E.valid(b))
});
test('逐套、五套、十套、百套及最大购买不改变收益',()=>{
 const x=six();E.post(x,E.due(x,3,2,2000));const n=E.maxBuy(x,3,2);A.equal(n,2000);
 for(const size of [1,5,10,100]){
  const a=structuredClone(x),b=structuredClone(x);for(let i=0;i<n;i+=size)A(E.buy(a,3,2,size));
  A(E.buy(b,3,2,n));A.deepEqual(a.book,b.book);A.deepEqual(a.totalGrades,b.totalGrades);A.equal(E.rateX(a),E.rateX(b))
 }
});
test('六城 60 房型在本城收租为零时都可直接购买和存取',()=>{
 const s=six();
 for(let c=0;c<6;c++)for(let t=0;t<10;t++){
  const a=structuredClone(s);a.city=c;A.equal(E.progress(a,c).next,Infinity);A.equal(a.offices[c].earned,0);
  const before=E.cash(a),price=E.due(a,c,t);A(E.buy(a,c,t));A.equal(before-E.cash(a),price);
  A.equal(E.rateX(roundtrip(a)),E.rateX(a));A.equal(E.types(a,c),1)
 }
});
test('6 城 × 10 档初价相邻 3 倍，未解锁城市拒绝越级',()=>{
 const a=E.start(36,10);A(!E.buy(a,1,0));A(!E.rebirth(a,[0,0,0,0,0]));
 const s=six();for(let i=1;i<6;i++)for(let t=0;t<10;t++)A.equal(E.due(s,i,t),E.due(s,i-1,t)*3n)
});
test('离线 20 分钟封顶，领取前不加现金，重复领取不生效',()=>{
 const s=fixed();E.buy(s,0,0);const before=E.cash(s);const g=E.settle(s,s.stamp+7*86400000);
 A.equal(g.seconds,1200);A.equal(E.cash(s),before);A.equal(g.amount,1200);E.collect(s);A.equal(E.cash(s)-before,1200n*S);A(!E.collect(s));A(E.valid(s))
});
test('离线广告按发起时的金额结算一次，长时间切后台不会加倍多领',()=>{
 const s=fixed();E.buy(s,0,0);const before=E.cash(s);const g=E.settle(s,s.stamp+120000);const n=g.amount,val=g.value;
 E.settle(s,s.stamp+90000);A.equal(g.amount,210);A(E.collectVideo(s,g,n,val));A.equal(E.cash(s)-before,330n*S);A(!E.collectVideo(s,g,n,val));A.equal(s.adViews,1)
});
test('新称号不重估旧房，手动领取和下一轮自动结算各自幂等',()=>{
 const s=fixed();for(let t=0;t<10;t++)E.buy(s,0,t,10);
 const before=E.rateX(s);refresh(s);A.equal(E.rateX(s),before);A(E.honors.bonus(s)[0]>0);
 const a=E.rebirth(s,[4,0,0,0,0]);A.equal(a.book.honor,E.honors.bonus(s)[0]);A(!E.applyTitle(a));
 A(E.applyTitle(s));A(E.rateX(s)>before);A(!E.applyTitle(s));A(E.valid(s))
});
test('三项自动化随科技生效，保留线、中介预算和总裁每 20 秒限速',()=>{
 const s=six();A(E.buy(s,5,0,32));A(E.hire(s,5));const o=s.offices[5];while(o.team[0]<7)A(E.promote(s,5,0));A.equal(E.period(s,7),20);
 const assign=(budget,on,reserve)=>A(E.assign(s,5,{budget,on,reserve,target:0}));
 E.post(s,10000000n*S);assign(100,true,1000000000);s.auto=[true,false,true,true];E.advance(s,20);
 A.equal(s.automatic,0);A.equal(o.h[0].lv,0);assign(100,true,0);E.advance(s,1);A.equal(s.automatic,1);
 E.advance(s,19);A.equal(s.automatic,1);E.advance(s,1);A.equal(s.automatic,2);A(o.h[0].finish>0);
 assign(0,true,0);E.advance(s,25);A.equal(s.automatic,2);A.equal(o.fund,'0');assign(40,false,0);E.advance(s,30);A.equal(s.automatic,2);
 A(!E.assign(s,5,{budget:120,target:10,on:true,reserve:0}));A(E.valid(s))
});
test('季度倍率只在前台生效，300 秒结束，存档拒绝损坏计时',()=>{
 const s=six();for(let t=0;t<5;t++)E.buy(s,5,t);
 const regular=E.rateX(s);A(E.videoReward(s,'season',5));A.equal(E.rateX(s),2n*regular);const old=E.cash(s);
 E.advance(s,305);A.equal(E.cash(s)-old,605n*regular);A.equal(E.rateX(s),regular);
 A(E.valid(s));for(const season of [null,{}, {left:4,wait:Array(6).fill(0)},{left:301,wait:Array(6).fill(1800)}])A(!E.valid({...s,season}))
});
test('帧切分与大步结算一致，自动购房不影响精度',()=>{
 const s=six();E.buy(s,4,0,22);E.hire(s,4);for(let i=0;i<7;i++)E.promote(s,4,0);
 const a=structuredClone(s);E.advance(a,65);for(let i=0;i<260;i++)E.advance(s,.25);
 A.deepEqual(a.book,s.book);A.equal(E.rateX(a),E.rateX(s));A.equal(a.automatic,s.automatic)
});
test('翻新门槛与精装限制、成交额与报价、租金变化逐笔核销',()=>{
 const s=fixed();E.buy(s,0,0,4);A(!E.improve(s,0,0));E.buy(s,0,0);
 for(const [offer,fn] of [[E.upgrade,E.improve],[E.finishOffer,E.finish]]){
  const before=E.cash(s),start=E.rateX(s),q=offer(s,0,0);A(fn(s,0,0));A.equal(before-E.cash(s),BigInt(q.fee));A.equal(q.gain,E.yuan(E.rateX(s)-start));A(!fn(s,0,0))
 }
});
test('金印加租对六城一致，不重复发现金',()=>{
 const s=six();for(let i=0;i<6;i++)E.buy(s,i,0);
 const a=s.offices.map((o,i)=>E.local(s,i)),marks=Array(12).fill(2),b=E.cash(s);
 A.equal(E.redeemSeals(s,marks).count,12);A(!E.redeemSeals(s,marks));A(E.cash(s)>b);A(E.valid(s));
 a.forEach((k,i)=>A(Math.abs(E.local(s,i)/k-1.12)<1e-10))
});
test('排行榜极大值编码保持顺序，承认 13 位有效数字后的同分',()=>{
 const a=['9999999999999','1'+'0'.repeat(13), '1'+'0'.repeat(42), '9'.repeat(60), '1'+'0'.repeat(120)].map(n=>T.encode(0,n));
 A(a.every((n,i)=>Number.isSafeInteger(n)&&(!i||a[i-1]<n)));A.equal(T.encode(0,'1'+'0'.repeat(42)),T.encode(0,'1'+'0'.repeat(41)+'1'))
});
test('非法金额、持仓小计、数量、品质和称号无法通过回读校验',()=>{
 const s=six();E.buy(s,3,7);refresh(s);
 for(const bad of [a=>a.book.cash='-1',a=>a.book.principal='1',a=>a.book.honor=9999,a=>a.offices[3].subtotal='9',a=>a.offices[3].h[7].n++,a=>a.offices[3].h[7].top.q=5,a=>a.money=Infinity,a=>a.season=null,a=>a.adViews=-1]){
  const a=structuredClone(s);bad(a);A(!E.valid(a));A.throws(()=>roundtrip(a))
 }
});
test('无广告快速操作再跑 1000 次连续重生，每轮云存档格式回读',()=>{
 let last=0;const result=journey('rush',397723,1000,s=>{
  const b=roundtrip(s);A.equal(E.cash(b),E.cash(s));A.equal(E.rateX(b),E.rateX(s));A.equal(b.runs,last++);A(E.rb(b.runs)<=6000)
 });A.equal(last,1001);A.equal(E.rb(1000),6000);if(process.env.LOG_ROUNDS)fs.writeFileSync(process.env.LOG_ROUNDS,JSON.stringify(result))
});
test('各城中介可独立暂停。调动保留职级与已用工时，预算不随人转走',()=>{
 const s=six();for(const c of [0,1])A(E.buy(s,c,0,20));
 A(E.hire(s,0));A(E.promote(s,0,0));E.advance(s,12);
 const progress=s.offices[0].cycles[0],budget=s.offices[0].fund;
 A(!E.transfer(s,0,0,2));A(E.transfer(s,0,0,1));A.equal(s.offices[0].fund,budget);
 A.equal(s.offices[1].cycles[0],progress);A.equal(s.offices[1].team[0],1);
 A(E.assign(s,1,{on:false,target:-2,budget:100,reserve:0}));E.advance(s,300);A.equal(s.automatic,0);
 A(E.assign(s,1,{on:true,target:-2,budget:100,reserve:0}));E.advance(s,300);A(E.count(s,5)>0);A(E.valid(s))
});
test('新城重生直达，留在旧城补图鉴不会使新城重复解锁',()=>{
 const s=six();A.equal(s.city,5);A.equal(E.hired(s),0);A.equal(E.owned(s),0);
 for(let t=0;t<10;t++)A(E.buy(s,0,t));A(!E.canRebirth(s));
 for(let t=0;t<10;t++)A(E.buy(s,5,t));A(E.canRebirth(s));
 const a=E.rebirth(s,s.skills);A.equal(a.runs,6);A.equal(a.city,5);A.equal(a.offices.length,6);
 A.equal(E.owned(a),0);A(E.valid(a));A(!E.canRebirth(a))
});
test('广告席位和天赋席位全城共享，首轮不开中介，不自动雇佣',()=>{
 const s=fixed();E.buy(s,0,0,10);A.equal(E.capacity(s),0);A(!E.canHire(s,0));
 const a=six();A.equal(E.capacity(a),5);A.equal(E.hired(a),0);E.buy(a,5,0,20);
 for(let i=0;i<5;i++)A(E.hire(a,5));A(!E.hire(a,5));for(let i=0;i<6;i++)A(E.videoReward(a,'seat',5));
 A.equal(E.capacity(a),6);A(E.hire(a,5));A(!E.videoReward(a,'seat',5));A(!E.hire(a,5));A(E.valid(a))
});
test('收藏带入的租金和资产不计入购买门槛或抬价',()=>{
 const a=six();E.buy(a,5,1,1000);for(let t=0;t<10;t++)A(E.buy(a,5,t));
 const s=E.rebirth(a,a.skills),b=six();A(E.portfolio(s).kept>=1);A.equal(E.owned(s),0);
 A.deepEqual(s.kept,E.retain(a,a.skills));A.equal(E.rateX(s),0n);A.equal(E.cash(s),0n);A(E.claimStarter(s));for(const {t} of s.kept){A(E.carriedRent(s,t)>0);A.equal(E.income(s,0,t),E.carriedRent(s,t));A.equal(E.price(s,0,t),E.price(b,0,t))}
 A(!E.agentOpen(s,0));A.equal(E.types(s,0),0);A(E.valid(s))
});
