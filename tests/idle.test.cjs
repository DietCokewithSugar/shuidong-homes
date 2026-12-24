const test=require('node:test'),assert=require('node:assert/strict');
const {Engine:E,Venture:V,Office:O,Growth:G,P}=Function('module',['config','economy','services'].map(n=>require('node:fs').readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn {...module.exports,P:Platform}')({exports:{}})
function sample(n=8,seed=816){
 const s=V.start(seed,0);s.money=s.peak=300000;
 for(let i=0;i<n;i++){
  const p=V.search(s,0,0),x=V.search(s,1,0);
  if(!E.acquire(s,p.id,E.best(p),x.id))throw Error('签约'+i);while(E.claim(s)){}
 }
 return s
}
function staffed(n=4){
 const s=sample(n);assert.ok(O.buy(s,0));assert.ok(O.buy(s,1));return s
}
function shop(){
 const a=staffed(8);assert.ok(O.buy(a,2));return a
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
test('时间不会让收入跳水。各档边界的增量为正，面板与实际到账一致',()=>{
 for(const b of [1750,4000,12000,180000])for(const x of [0,5,25,173]){
  assert.ok(E.flow(b+1,x)>E.flow(b,x)&&E.flow(b,x)>E.flow(b-1,x))
 }
 const a=shop(),rate=E.perSecond(a);
 for(const m of [18,60,140]){
  a.month=m-.01;near(E.elapse(a,90),rate*90);near(E.perSecond(a),rate)
 }
});
test('培训按级报价，校验等级、上限和余额。升级后实际增收与预览一致',()=>{
 const s=sample(2);assert.ok(!O.train(s,1,0));O.buy(s,0);assert.ok(!O.toggle(s));
 const start=E.perSecond(s),gain=E.gain(s,0,O.rate(s)+6);
 assert.equal(O.quote(s,3).cost,910);s.money=909;assert.ok(!O.train(s,3,0));
 assert.equal(s.money,909);s.money=910;
 assert.ok(O.train(s,1,0)&&!O.train(s,1,0));assert.equal(O.quote(s,3).qty,2);
 assert.ok(O.train(s,3,1));assert.equal(s.money,0);near(E.perSecond(s),start+gain);
 assert.ok(!O.train(s,1,3)&&!O.train(s,12,3)&&P.valid(s));s.office.trained=4;assert.ok(!P.valid(s))
});
test('自动培训受开关和两万元底线约束，升满自动停止',()=>{
 const s=shop();s.money=O.floor;assert.ok(!s.office.auto&&O.toggle(s));
 E.elapse(s,.1);assert.ok(!s.office.trained);
 E.elapse(s,.5);assert.ok(s.money>=O.floor);assert.equal(s.office.trained,1);
 O.toggle(s);E.elapse(s,200);assert.equal(s.office.trained,1);
 O.toggle(s);E.elapse(s,1);assert.equal(s.office.trained,9);assert.ok(!s.office.auto&&!O.toggle(s)&&P.valid(s))
});
test('自动培训和找房同时运行，逐秒结算与离线整段结算相等，绝不代签',()=>{
 const a=shop();assert.ok(O.order(a,3)&&O.toggle(a));a.money=18000;
 const b=structuredClone(a);E.elapse(a,180);
 for(let i=0;i<180;i++)E.elapse(b,1);
 near(a.money,b.money);near(a.earned,b.earned);assert.equal(a.office.found,3);
 assert.equal(a.office.trained,b.office.trained);assert.equal(a.deals.length,8);assert.ok(P.valid(b)&&P.valid(a))
});
test('离线账单扣除自动化成本，读档后只能领取一次，领取前不可重置',()=>{
 const s=shop();O.order(s,3);O.toggle(s);const b=structuredClone(s);
 E.sync(b,360000);const x=O.settle(s,360000);
 assert.ok(x.report&&P.valid(s)&&!O.branch(s));
 const a=JSON.parse(JSON.stringify(s)),p=a.envelope;
 near(p.pending,p.rent-p.spent);assert.equal(p.found,3);assert.equal(p.trained,9);
 assert.equal(O.collect(a),p.pending);near(a.money,b.money);assert.equal(O.collect(a),null);assert.ok(P.valid(a));
 s.envelope.pending=s.envelope.rent+1;assert.ok(!P.valid(s))
});
test('短暂切后台直接入账，离线单次最多 16 小时，未领取可合并，预览不发奖励',()=>{
 const a=sample(1);const before=a.money;
 O.settle(a,59000);assert.ok(!a.envelope&&a.money>before);
 const money=a.money;O.settle(a,86400000);near(a.money,money);assert.equal(a.envelope.seconds,16*3600);
 O.settle(a,86460000);assert.equal(a.envelope.seconds,16*3600+60);near(a.envelope.pending,a.envelope.rent);
 assert.ok(P.valid(a));O.collect(a);a.demo6=true;O.settle(a,86460000+120000);assert.ok(!a.envelope)
});
test('传承继承特效设置和图鉴，重置培训，减免四成只作用于多套附加费',()=>{
 const a=shop();a.quiet=true;O.toggle(a);E.elapse(a,180);
 const b=O.branch(a);assert.ok(b.quiet&&!b.office.trained&&!b.office.auto&&P.valid(b));
 const p=a.deals[0];assert.equal(E.Market.stack(b,p),1);
 near(E.Market.stack({...a,office:b.office},p)-1,(E.Market.stack(a,p)-1)*.6)
});
test('资源面板按 K、M、B 分档，金额不向上取整，微小增收也可区分',()=>{
 const {compact11:c,speed11:v,elapsed11:time}=Function(require('node:fs').readFileSync('src/idle.js','utf8')+';return {compact11,speed11,elapsed11}')();
 assert.deepEqual([0,999.99,1000,18800,999999,1e6,2.7e9].map(c),['0','999','1.00K','18.80K','999.9K','1.00M','2.70B']);
 assert.deepEqual([59.99,360.1,3661,57600].map(time),['59秒','6分','1小时1分','16小时']);
 assert.equal(v(.005),'<0.01');assert.equal(v(1.754),'1.75')
});
