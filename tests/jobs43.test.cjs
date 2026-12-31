const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../src/empire'),G=require('../src/garage'),Cloud=require('../src/cloud-save'),{fill}=require('./funds39.cjs');
function setup(){
 const s=E.start(74,Date.now());E.honors.refresh(s,E);E.post(s,10n**16n*E.S);
 return s
}
function prepare(s){
 const target=G.jobState(s).goal;
 A(E.buy(s,s.city,0,target.homes));
 for(let t=1;t<target.upgrades;t++)A(E.buy(s,s.city,t));
 A(G.jobState(s).improved);A(G.jobState(s).bought)
}
function finish(s){
 prepare(s);A(G.draw(s,10,()=>0));A(G.jobState(s).complete);return G.jobState(s)
}
function third(s){
 for(let i=0;i<2;i++)A(G.refreshJobs(s,finish(s)));
 return finish(s)
}
test('首轮不扣次数，前两次只能免费刷新，后五次只能看完视频，八轮共发 185 把',()=>{
 let s=setup(),previous,total=0;
 for(let i=0;i<8;i++){
  const start=G.jobState(s);
  A.equal(start.freeLeft,Math.max(0,2-i));A.equal(start.adLeft,5-Math.max(0,i-2));
  A(!G.refreshJobs(s,start));A(!E.videoReward(s,'refreshKeys',0,start));
  const j=finish(s),g=s.garage;
  const tier=Math.min(i,2);
  A.deepEqual([j.goal.homes,j.goal.upgrades,j.goal.draws],[20*(tier+1),3+tier,10]);
  A.equal(j.earned,15+5*tier);A.equal(j.round,i);A.equal(j.left,7-i);A.equal(j.total,j.earned);
  A.equal(j.canFreeRefresh,i<2);A.equal(j.canAdRefresh,i>=2&&i<7);
  total+=j.earned;A.equal(g.keys+g.draws,g.issued+total);
  A(!E.videoReward(s,'refreshKeys',0,previous));A(!G.refreshJobs(s,previous));
  A(!E.videoReward(s,'refreshKeys',1,j));A(!G.refreshJobs(s,{...j,day:j.day-1}));
  const state=structuredClone(g);delete state.jobs;
  if(i<2){
   A(!E.videoReward(s,'refreshKeys',0,j));A(!s.adViews);A(G.refreshJobs(s,j));
  }else{
   A(!G.refreshJobs(s,j));A.equal(E.videoReward(s,'refreshKeys',0,j),i<7)
  }
  A(!G.refreshJobs(s,j));A(!E.videoReward(s,'refreshKeys',0,j));
  A.equal(s.adViews||0,Math.min(5,Math.max(0,i-1)));
  const after=structuredClone(g);delete after.jobs;A.deepEqual(after,state);
  if(i<7){A.equal(G.jobState(s).earned,0);A(!G.jobState(s).canRefresh)}
  previous=j;A(E.valid(s));s=E.restore(structuredClone(s))
 }
 A.equal(total,185);A.equal(s.garage.draws,80);A.equal(s.garage.keys-s.garage.issued,105)
});
test('旧门槛不发奖，买房、装修、单抽分别达标，最后一项发额外奖励且只发一次',()=>{
 const s=setup(),g=s.garage;
 A(E.buy(s,0,0,5));A(E.improve(s,0,0));for(let k=0;k<5;k++)A(G.draw(s,1));
 A.equal(g.keys,5);A.equal(G.jobState(s).earned,0);
 A(E.buy(s,0,0,14));A(E.finish(s,0,0));for(let k=0;k<4;k++)A(G.draw(s,1));
 A.equal(G.jobState(s).earned,0);A.equal(G.jobState(s).homes,19);A.equal(G.jobState(s).upgrades,2);
 A(E.buy(s,0,0));A.equal(G.jobState(s).earned,5);
 A(E.improve(s,0,0));A.equal(G.jobState(s).earned,10);
 A(G.draw(s,1));A.equal(G.jobState(s).earned,15);
 A(G.refreshJobs(s,G.jobState(s)));A(G.draw(s,10));A.equal(G.jobState(s).earned,5);
 for(let t=0;t<4;t++)A(E.buy(s,0,t));A.equal(G.jobState(s).earned,10);
 A.equal(E.buy(s,0,0,36).dailyKeys,10);A.equal(G.jobState(s).earned,20);
 A.equal(E.buy(s,0,0,300).dailyKeys,0);A(E.finish(s,0,0));A(G.draw(s,10));A.equal(g.keys+g.draws,g.issued+35);A(E.valid(s))
});
test('买同一房型上千套只算一种，超出目标后仍可买不同房型，下一轮完全清零',()=>{
 const s=setup();A(E.buy(s,0,0,1200));A(E.buy(s,0,0,20));A(G.draw(s,10));
 let j=G.jobState(s);A.equal(j.homes,20);A.deepEqual(j.kinds,[0]);A(!j.canRefresh);
 A(E.buy(s,0,1,5));A(!G.jobState(s).complete);A(E.buy(s,0,2));A(G.jobState(s).complete);
 A(G.refreshJobs(s,G.jobState(s)));j=G.jobState(s);
 A.deepEqual([j.homes,j.upgrades,j.draws,j.kinds,j.earned],[0,0,0,[],0]);
 for(let t=0;t<3;t++)A(E.buy(s,0,t,200));A(!G.jobState(s).improved);
 A(E.buy(s,0,3));A(G.jobState(s).improved);A(E.valid(s))
});
test('十连与分次抽取同奖，五档装修目标可走精装路径，最后一项为装修也结算加奖',()=>{
 const s=setup();third(s);A(E.videoReward(s,'refreshKeys',0,G.jobState(s)));
 A(E.buy(s,0,0,100));const a=structuredClone(s);A(G.draw(s,10,()=>0));
 for(let i=0;i<10;i++)A(G.draw(a,1,()=>0));A.deepEqual(a.garage,s.garage);
 for(let t=0;t<2;t++){A(E.improve(s,0,0));A(E.finish(s,0,0))}
 A.equal(G.jobState(s).earned,10);A(!G.jobState(s).complete);
 A(E.improve(s,0,0));A.equal(G.jobState(s).earned,25);A.equal(G.jobState(s).upgrades,5);A(E.valid(s))
});
test('直接看视频领钥匙仍限三次，免费领取、保底与长期奖励均独立，免费刷新不计广告',()=>{
 const s=setup(),j=finish(s);A(G.daily(s));
 for(let i=0;i<3;i++)A(E.videoReward(s,'keys',0));
 const keys=s.garage.keys;A(G.refreshJobs(s,j));A.equal(s.garage.keys,keys);
 A(G.refreshJobs(s,finish(s)));A.equal(s.adViews,3);A.equal(G.jobState(s).adLeft,5);
 A(E.videoReward(s,'refreshKeys',0,finish(s)));A(!G.daily(s));A(!E.videoReward(s,'keys',0));
 A.equal(G.jobState(s).adLeft,4);A.equal(s.adViews,4);A.equal(G.credit(s),0)
});
test('北京零点重置两种次数，跨日的免费请求和广告都失效，日期回拨不补发',()=>{
 const s=setup(),j=third(s),midnight=(j.day+1)*86400000-28800000;
 A(E.videoReward(s,'refreshKeys',0,j,midnight-1));const previous=finish(s);
 const before=structuredClone(s.garage);
 A(!E.videoReward(s,'refreshKeys',0,previous,midnight));A.deepEqual(s.garage,before);
 const day=G.jobState(s,midnight);A.equal(day.round,0);A.equal(day.freeLeft,2);A.equal(day.adLeft,5);A.equal(day.earned,0);A(!day.canRefresh);
 A.equal(G.progress(s,'homes',20,midnight),5);A(!G.daily(s,false,midnight-1));
 A(G.jobState(s,midnight-1).blocked);A.equal(G.progress(s,'upgrades',5,midnight-1),0);
 A(!E.videoReward(s,'refreshKeys',0,j,midnight-1));A.equal(s.adViews,1);A.equal(G.jobState(s,midnight).homes,20);
 const t=setup(),ticket=finish(t);A(!G.refreshJobs(t,ticket,midnight));A.equal(G.jobState(t,midnight).freeLeft,2);
 A(G.refreshJobs(t,ticket,midnight-1));A.equal(G.jobState(t,midnight).freeLeft,2)
});
test('跨城、重生、云档保留本轮，免费首套可达标，无 jobs 老档可读，异常进度拦截',()=>{
 const s=setup(),j=finish(s);fill(s);E.honors.refresh(s,E);
 A(G.refreshJobs(s,j));A(E.buy(s,0,0,39));A(G.draw(s,1));
 const old=structuredClone(s);delete old.garage.jobs;const restored=E.restore(old);
 A.equal(restored.garage.keys,s.garage.keys);A.equal(G.jobState(restored).earned,0);
 const a=E.rebirth(s,[4,0,0,0,0]);A.deepEqual(a.garage.jobs,s.garage.jobs);
 const b=Cloud.decode(Cloud.pack(a,{marks:Array(12).fill(0)},E.valid),E.valid).state;
 A.deepEqual(b.garage.jobs,s.garage.jobs);const before=b.garage.keys;
 A(E.claimStarter(b));A.equal(b.garage.keys,before+5);A.equal(G.jobState(b).earned,5);A.deepEqual(G.jobState(b).kinds,[0,10]);
 A.equal(E.restore(structuredClone(b)).garage.keys,before+5);
 for(const bad of [{round:8},{round:-1},{homes:41},{draws:11},{day:-1},{upgrades:5},{draws:0.1},{v:3},{adUsed:2},{kinds:[1,1]},{kinds:[60]},{carried:8}]){
  const x=structuredClone(b);Object.assign(x.garage.jobs,bad);A(!E.valid(x))
 }
});
test('v0.42 当天已领奖励不重复发，已用的广告不占新免费次数，保留未完成进度',()=>{
 const s=setup(),j=finish(s);s.adViews=2;
 s.garage.jobs={day:j.day,round:2,homes:5,upgrades:1,draws:5};s.garage.keys=10;
 const a=E.restore(structuredClone(s)),m=G.jobState(a);
 A(m.complete);A.equal(m.earned,10);A.equal(m.total,10);A.equal(m.freeLeft,2);A.equal(m.adLeft,3);
 A.equal(E.buy(a,0,1,20).dailyKeys,0);A(!E.videoReward(a,'refreshKeys',0,m));
 A(G.refreshJobs(a,m));A.equal(G.jobState(a).freeLeft,1);A.equal(G.jobState(a).adLeft,3);
 A.equal(a.adViews,2);A.equal(G.jobState(a).total,25);A(E.valid(a));
 s.garage.jobs={day:j.day,round:0,homes:8,upgrades:0,draws:3};const b=E.restore(s);
 A.equal(G.jobState(b).earned,2);A.equal(G.jobState(b).draws,3);const old=b.garage.keys;
 for(let k=0;k<7;k++)A(G.draw(b,1));A.equal(b.garage.keys,old-7+5);
 for(let t=0;t<3;t++)A(E.buy(b,0,t));A.equal(G.jobState(b).earned,12);A(G.jobState(b).complete);A(E.valid(b));
 A.equal(E.restore(structuredClone(b)).garage.keys,b.garage.keys)
});
test('中介代买计入每日任务，读档不重复领取',()=>{
 let s=setup();finish(s);fill(s);E.honors.refresh(s,E);s=E.rebirth(s,[0,0,4,0,0]);A(E.claimStarter(s));E.post(s,10n**17n*E.S);
 A(G.refreshJobs(s,G.jobState(s)));A(E.buy(s,1,0,39));A(E.hire(s,1));while(s.offices[1].team[0]<7)A(E.promote(s,1,0));
 A(E.assign(s,1,{budget:100,target:0,on:true,reserve:0}));const before=s.garage.keys,issued=s.garage.issued;
 E.advance(s,20);A.equal(G.jobState(s).homes,40);A.equal(G.jobState(s).earned,5);
 A.equal(s.garage.issued-issued,1);A.equal(s.garage.keys,before+5+1);A.equal(E.restore(structuredClone(s)).garage.keys,s.garage.keys);A(E.valid(s))
});
test('视频未看完、加载失败、换档、撤销授权、写盘失败均不扣刷新，成功只记一次',()=>{
 const src=fs.readFileSync(require.resolve('../src/studio.js'),'utf8'),s=setup(),ticket=third(s);
 const ctx={s,Garage:G,E,rights:{agreed:true},city:()=>0,page:'garageKeys',save:()=>false,garage:{keys(){}},redraw(){},toast(){},tone(){}};
 vm.runInNewContext(src.slice(src.indexOf('function finishReward({'),src.indexOf('function action(cmd')),ctx);
 const before=structuredClone(s.garage),view=s.adViews,claim={kind:'refreshKeys',c:0,owner:s,result:'complete',ticket};
 for(const change of [{result:'skipped'},{result:'unavailable'},{owner:structuredClone(s)},{}]){
  ctx.finishReward({...claim,...change});A.deepEqual(structuredClone(s.garage),before);A.equal(s.adViews??0,view??0)
 }
 ctx.save=()=>true;ctx.rights.agreed=false;ctx.finishReward(claim);A.deepEqual(structuredClone(s.garage),before);
 ctx.rights.agreed=true;ctx.finishReward(claim);ctx.finishReward(claim);A.equal(G.jobState(s).round,3);A.equal(s.adViews,1)
});
test('免费刷新写盘失败会还原可刷新状态，按钮不会调用视频接口',()=>{
 const s=setup(),ready=finish(s),old=structuredClone(s.garage);
 const src=fs.readFileSync(require.resolve('../src/garage-ui.js'),'utf8');
 let saved=0,watched=0,notice='';
 const ctx={Garage:G};
 vm.runInNewContext(src+'\nthis.bindJobs=GarageUI.bind',ctx);
 const ui=ctx.bindJobs({get:()=>s,busy:()=>false,page:()=>'garageKeys',video(){watched++},save(){saved++;return false},toast(t){notice=t}});
 const btn={isConnected:true};ui.route('refresh',0,btn);A.equal(watched,0);
 ui.route('freeRefresh',0,btn);A.equal(saved,1);A.equal(watched,0);A.match(notice,/未能保存/);
 A.deepEqual(s.garage,old);A.deepEqual(G.jobState(s),ready);A(!s.adViews)
});
