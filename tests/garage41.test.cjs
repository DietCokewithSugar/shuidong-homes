const test=require('node:test'),A=require('node:assert/strict');
const E=require('../src/empire'),G=require('../src/garage'),Cloud=require('../src/cloud-save'),{fill}=require('./funds39.cjs');
function fresh(){
 const s=E.start(74,1);E.honors.refresh(s,E);E.buy(s,0,0);E.honors.refresh(s,E);return s
}
function roll(seed){
 let v=seed;
 return ()=>((v=Math.imul(1664525,v)+1013904223>>>0)/4294967296)
}
function one(s,id){
 if(!s.garage.draws)G.draw(s,1,()=>0.002);
 const odds=G.odds.slice(0,id%6).reduce((a,b)=>a+b,0),r=[(odds+G.odds[id%6]/2)/100,(Math.floor(id/6)+.01)/20];
 A.equal(G.draw(s,1,()=>r.shift())[0].id,id);A(G.equip(s,id))
}
test('全局 120 款车各有唯一名称和 ID，六档各 20 款，不依赖城市，满分 2010',()=>{
 A.equal(G.catalog.length,120);A.equal(new Set(G.catalog.map(a=>a.name)).size,120);
 A.equal(G.odds.reduce((a,b)=>a+b),100);A.equal(G.maxScore,2010);
 for(const q of G.tiers)A.equal(G.catalog.filter(a=>a.tier===q).length,20);
 for(const a of G.catalog)A(!('city' in a))
});
test('购房奖励跨批次累计，同型、翻新精装、房型集齐、反复重生都发钥匙，进度保留',()=>{
 let s=fresh();A.equal(s.garage.keys,10);one(s,4);E.post(s,10n**10n*E.S);
 A.equal(E.buy(s,0,0,8).awarded,0);A.equal(E.buy(s,0,0,91).awarded,10);A.equal(s.garage.issued,20);
 for(let i=0;i<2;i++){A(E.improve(s,0,0));A(E.finish(s,0,0))}
 A(E.improve(s,0,0));A.equal(s.garage.issued,22);
 for(let c=0;c<7;c++){
  fill(s);A.equal(s.garage.issued,G.entitlement(s));A.equal(s.garage.keys,s.garage.issued+10-2);
  const old=structuredClone(s);delete old.garage;
  const before=E.restore(old);A.equal(before.garage.keys,s.garage.issued);A(G.draw(before,10));A.equal(E.restore(before).garage.keys,s.garage.issued-10+5);
  E.honors.refresh(s,E);const a=E.rebirth(s,s.skills.map((v,j)=>j<=c?4:0));
  A.equal(a.money,0);A.equal(E.rate(a),0);A.equal(a.garage.active,4);A.deepEqual(a.garage.dry,s.garage.dry);
  A.equal(a.garage.keys,s.garage.keys+10);A(E.valid(a));
  s=Cloud.decode(Cloud.pack(a,{marks:Array(12).fill(0)},E.valid),E.valid).state;
  A.equal(s.garage.active,4);A(E.claimStarter(s))
 }
 A.equal(s.garage.draws+s.garage.keys,G.entitlement(s)+10)
});
test('从旧车标存档原位升级，保留座驾、原保底、广告次数与历史钥匙，只补发一次',()=>{
 const s=fresh();E.post(s,9n**15n*E.S);E.buy(s,0,0,24);
 s.garage={v:1,owned:[34],active:34,keys:8,emblems:1,draws:2,dry:[0,0,2],issued:10,day:20265,ads:1,daily:true,log:[{id:34,fresh:false,forced:false},{id:34,fresh:true,forced:false}]};
 const m=E.restore(s);A.equal(m.garage.shards,3);A.equal(m.garage.keys,10);A.equal(m.garage.active,34);
 A.equal(m.garage.ads,1);A.deepEqual(m.garage.dry,[0,0,2]);A(E.valid(s));A.equal(E.restore(m).garage.keys,10);
 A.equal(G.draw(m,1,()=>0)[0].id,0)
});
test('每个新档首抽固定史诗，单抽与十连逐抽同序，保底为 25/100/350，住房随机流独立',()=>{
 for(const r of [0,.2,.956,.997,.9999])A.equal(G.draw(fresh(),1,()=>r)[0].id%6,3);
 const a=fresh(),b=fresh();a.garage.keys=b.garage.keys=395;
 const r=roll(4123),t=roll(4123);
 for(let k=0;k<40;k++){
  const many=G.draw(a,10,r),single=Array.from({length:10},()=>G.draw(b,1,t)[0]);
  A.deepEqual(many,single);A.deepEqual(a.garage,b.garage);A(E.valid(a))
 }
 A.deepEqual(E.buy(a,0,0),E.buy(b,0,0));A.equal(G.draw(a,1),null);
 const worst=fresh();worst.garage.keys=700;
 const all=Array.from({length:700},()=>G.draw(worst,1,()=>0)[0].id%6);
 A.deepEqual(all.slice(0,10),[3,0,0,0,0,0,0,0,0,0]);A.equal(all[25],3);A.equal(all[99],4);A.equal(all[349],5);
 for(const [q,n] of [[3,25],[4,100],[5,350]])for(let i=0;i<=700-n;i++)A(all.slice(i,i+n).some(x=>x>=q));
 A.equal(worst.garage.log.length,30)
});
test('传奇与神话优先给未点亮款，随机掉落与回收保留永久记录',()=>{
 const s=fresh();s.garage.keys=60;G.draw(s,1,()=>0);
 for(const r of [.995,.9999]){
  const ids=Array.from({length:20},()=>G.draw(s,1,()=>r)[0].id);A.equal(new Set(ids).size,20);
  const v=G.score(s);A(!G.draw(s,1,()=>r)[0].fresh);A.equal(G.score(s),v)
 }
 A(E.valid(s))
});
test('回收单车、批量留底、保护座驾、碎片可部分兑换，反复点亮不刷分',()=>{
 const t=fresh();G.draw(t,10,()=>0);const g=t.garage,old=G.score(t),d=g.dry.slice();
 A.equal(G.copies(t,0),9);A.equal(G.value(t),16);A.equal(old,30);A(G.equip(t,0));A.equal(G.recycle(t,0),2);
 A.equal(G.recycle(t,-1,true),14);A.equal(G.copies(t,0),1);A(!G.recycle(t,0));A(!G.recycle(t,-1,true));A.equal(g.shards,16);
 A(!G.exchange(t,2));A(!G.exchange(t,-1));A(!G.exchange(t,1.5));A(G.exchange(t,1));A.equal(g.keys,6);A.equal(g.shards,6);
 A.equal(G.recycle(t,3),6);A.equal(G.score(t),old);A.deepEqual(g.dry,d);A(!G.equip(t,3));A(E.valid(t));
 A(G.equip(t,-1));A(G.recycle(t,0));A.equal(g.owned.length,0);A(E.valid(t));
 const card=G.draw(t,1,()=>0)[0];A(!card.fresh&&!card.repeat);A.equal(G.score(t),old);A(E.valid(t));
 for(const bad of [{owned:[1,1]},{dry:[25,100,350]},{extra:{119:1}},{shards:-1},{seen:[3,3]}])A(!E.valid({...t,garage:{...g,...bad}}))
});
test('北京时间跨日结算、每天三次视频、跳过不领、回拨不重领',()=>{
 const s=fresh(),t=(G.jobState(s).day+1)*86400000-28800000-1;A(G.daily(s,false,t));A(!G.daily(s,false,t));A(G.daily(s,false,t+1));A(!G.daily(s,false,t));
 for(let j=0;j<3;j++)A(G.daily(s,true,t+1));A(!G.daily(s,true,t+1));A.equal(s.garage.keys,39);
 const v=fresh();A(!E.videoReward(v,'keys',1));for(let j=0;j<3;j++)A(E.videoReward(v,'keys',0));
 A(!E.videoReward(v,'keys',0));A.equal(v.adViews,3);A.equal(v.garage.keys,19)
});
test('120 款车逐辆校验购房、升级报价、房租到账、换车复原；固定收益不因驾驶抬价',()=>{
 for(const a of G.catalog){
  const s=fresh();E.post(s,1000000n*E.S);
  const price=E.price(s,0,0);one(s,a.id);A.equal(E.price(s,0,0),price);
  const live=(100+a.rent)*(100+(a.skill===4?a.n:0))/10000;
  A.equal(E.rate(s),live);A.equal(E.local(s,0),live);A.equal(E.income(s,0,0),live);
  const start=E.cash(s);E.advance(s,1);A.equal(E.cash(s)-start,E.rateX(s));
  const orig=E.rateX(s),add=E.buy(s,0,0,4);A.equal(E.yuan(E.rateX(s)-orig),add.gain);
  const bare=structuredClone(s);G.equip(bare,-1);
  for(const [offer,doit,c] of [[E.upgrade,E.improve,0],[E.finishOffer,E.finish,2]]){
   const q=offer(s,0,0),before=E.rateX(s);
   A.equal(BigInt(q.fee),BigInt(offer(bare,0,0).fee)*BigInt(100-(a.skill===c?a.n:0))/100n);
   A(doit(s,0,0));A(doit(bare,0,0));A.equal(E.yuan(E.rateX(s)-before),q.gain)
  }
  if(a.skill===3)A(E.period(s,0)<E.period(bare,0));
  A(G.equip(s,-1));A.equal(E.rateX(s),E.rateX(bare));A(E.valid(s))
 }
});
test('离线加成按离开时座驾计算，账单不能通过换车重估，离线上限不变',()=>{
 const s=fresh();one(s,8);const g=E.settle(s,60001);A(g.hasCarBonus);A.equal(g.amount,1.06*60*1.083);
 const receipt=g.amount;G.equip(s,-1);A.equal(E.collect(s).amount,receipt);
 const s2=fresh();one(s2,8);A.equal(E.settle(s2,3600001).amount,E.rate(s2)*1200)
});
test('全局点亮车库解锁七个可佩戴称号，120 款全部收集后为 2010 分',()=>{
 const s=fresh();s.garage.keys=8000;for(let i=0;i<800;i++)G.draw(s,10,roll(12753+i*36911));
 A.equal(G.count(s),120);E.honors.refresh(s,E);A.equal(G.score(s),2010);A(E.honors.wear(s,'cars6'));A.equal(E.honors.tap.length,20);A(E.valid(s));
 A(G.recycle(s,-1,true));for(const a of G.catalog)A(G.recycle(s,a.id));A(E.valid(s));A.equal(G.score(s),2010);
});
test('中介连续代买跨过 10 套时发放钥匙，离线、重载不会补发第二次',()=>{
 let s=fresh();fill(s);s=E.rebirth(s,[0,0,4,0,0]);A(E.claimStarter(s));E.post(s,10n**17n*E.S);
 A(E.buy(s,1,0,58));A.equal(s.lifetime,69);A(E.hire(s,1));
 while(s.offices[1].team[0]<7)A(E.promote(s,1,0));
 const k=s.garage.keys;A(E.assign(s,1,{budget:100,target:0,on:true,reserve:0}));
 E.advance(s,20);A.equal(s.lifetime,70);A.equal(s.garage.keys,k+1);
 A.equal(E.restore(structuredClone(s)).garage.keys,k+1);A(E.valid(s));
});
