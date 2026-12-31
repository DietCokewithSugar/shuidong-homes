const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('../src/empire.js'),H=E.honors,T=require('../src/honor-tap.js'),Cloud=require('../src/cloud-save.js');
const {fill}=require('./funds39.cjs');
const fresh=()=>{const s=E.start(7821,1);H.refresh(s,E);return s};
const clone=x=>JSON.parse(JSON.stringify(x));
test('称号簿 60 + 12 + 6 + 7，20 项平台映射，无重名、空图标或超额收益',()=>{
 assert.equal(H.list.length,85);
 assert.equal(H.byId.size,85);assert.equal(new Set(H.list.map(t=>t.title)).size,85);
 assert.deepEqual(['growth','hidden','city','garage'].map(k=>H.list.filter(t=>t.kind===k).length),[60,12,6,7]);
 assert.equal(H.tap.length,20);
 const s=fresh(),all=H.list.map(t=>t.id);
 const data=fs.readFileSync(require.resolve('../src/tokens.js'),'utf8')+';'+fs.readFileSync(require.resolve('../src/medals.js'),'utf8');
 const pin=require('node:vm').runInNewContext(data+';honorPin');
 for(const t of H.list){
  assert.ok(t.title&&t.desc&&t.reward&&t.metric in H.stats(s,E));
  assert.doesNotMatch(pin(t),/undefined|NaN/);
  if(t.kind==='hidden')assert.ok(t.hint)
 }
 s.honors.got=all;assert.deepEqual(H.bonus(s),[93,255,180]);assert.ok(E.valid(s));
 assert.equal(E.period(s,7),20);assert.ok(E.period(s,0)<360)
});
test('首次购房自动佩戴，离线只加一次，佩戴和卸下不影响收益',()=>{
 const s=fresh();assert.equal(s.honors.got.length,0);assert.ok(!H.wear(s,'city5'));
 E.buy(s,0,0);assert.deepEqual(H.refresh(s,E).map(a=>a.id),['homes1']);
 assert.equal(s.honors.wear,'homes1');
 const rate=E.rate(s),n=E.settle(s,60001);
 assert.ok(Math.abs(n.honorCash-rate*60*.003)<1e-8);assert.equal(s.earned,rate*60);
 const gross=n.amount,before=s.money;assert.ok(H.wear(s,''));
 assert.equal(E.rate(s),rate);assert.equal(E.collect(s).amount,gross);
 assert.equal(E.collect(s),null);assert.equal(s.honors.nights,1);assert.equal(s.money,before+gross);
 assert.deepEqual(H.refresh(s,E),[]);assert.equal(s.honors.wear,'')
});
test('旧档按真实记录补发，全部房型可直接购买，自动买房和翻新跨重生累计',()=>{
 const s=E.start(45,1);fill(s);s.automatic=3;
 E.buy(s,0,0,6);E.improve(s,0,0);E.finish(s,0,0);
 const before=E.rate(s);assert.ok(E.valid(s));
 const got=H.refresh(s,E);assert.ok(got.some(h=>h.id==='city0'));assert.equal(E.rate(s),before);assert.ok(E.applyTitle(s));assert.ok(E.rate(s)>before);
 assert.ok(H.wear(s,'city0'));s.honors.face=4;
 const n=E.rebirth(s,[1,1,1,1,0]);H.refresh(n,E);assert.ok(E.valid(n));
 assert.equal(n.honors.wear,'city0');assert.equal(n.honors.face,4);
 assert.ok(n.honors.got.includes('runs1'));assert.ok(!s.honors.got.includes('runs1'));
 const m=H.stats(n,E);assert.equal(m.agent,3);assert.equal(m.redo,1);assert.equal(m.deco,1);
 fill(n);const legacy=clone(n);delete legacy.honors;
 assert.ok(E.open(legacy,1));const next=E.progress(legacy,1).next;
 H.refresh(legacy,E);assert.equal(E.progress(legacy,1).next,next);
 assert.ok(E.open(n,1));assert.equal(E.progress(n,1).next,Infinity);assert.equal(next,Infinity);assert.ok(E.valid(n));
 assert.ok(E.valid(clone(n)));assert.equal(E.progress(clone(n),1).next,E.progress(n,1).next)
});
test('完整新城路线按城市逐一开启、六城全收集、隐藏组合可达，老城没有二次加长',()=>{
 let s=fresh();
 for(let run=0;run<6;run++){
  for(let c=0;c<=run;c++){
   if(c){assert.ok(E.open(s,c));assert.equal(s.frontier===c,c===run)}
   fill(s,c);
   if(c===1){E.buy(s,1,3,5);E.improve(s,1,3);E.finish(s,1,3)}
   H.refresh(s,E);assert.ok(s.honors.got.includes('city'+c));assert.ok(E.valid(s))
  }
  if(run<5){s=E.rebirth(s,Array.from({length:5},(_,i)=>i<=run?4:0));H.refresh(s,E)}
 }
 for(const key of ['x_tea','x_lane','x_bag','x_isle','plan6'])assert.ok(s.honors.got.includes(key),key)
});
test('自动存档随云端往返，重复、未知称号及伪造头像被拦截',()=>{
 const s=fresh();E.buy(s,0,0);H.refresh(s,E);
 const packed=Cloud.pack(s,{marks:Array(12).fill(0)},E.valid);
 assert.deepEqual(Cloud.decode(packed,E.valid).state.honors,s.honors);
 for(const patch of [{got:['homes1','homes1']},{got:['bad']},{wear:'city1'},{face:8},{orders:-1},{nights:1.1}]){
  assert.equal(E.valid({...s,honors:{...s.honors,...patch}}),false)
 }
});
test('成就同步以平台回调为准，失败和超时重试，重复提交与错误回调不增发',()=>{
 let time=0,listener,opened=false;
 const requests=[],api={
  registerListener(l){listener=l},unlockAchievement({achievementId}){requests.push(achievementId)},
  showAchievements(){opened=true}
 };
 const t=T.connect({createAchievementManager:()=>api},H.tap,{Date:{now:()=>time}});
 const keys=['homes1','agent1','x_seal','nope'];
 t.sync(keys);t.sync(keys);assert.deepEqual(requests,['szj_homes1','szj_agent1','szj_x_seal']);
 listener.onAchievementSuccess(0,{achievementId:'szj_homes1'});
 listener.onAchievementFailure('szj_agent1',80030);
 listener.onAchievementSuccess(0,{achievementId:'wrong'});
 time=30000;t.sync(keys);assert.equal(requests.length,3);
 time=61000;t.sync(keys);assert.equal(requests.at(-1),'szj_agent1');
 listener.onAchievementSuccess(0,{achievementId:'szj_agent1'});
 time=92000;t.sync(keys);assert.equal(requests.at(-1),'szj_x_seal');assert.equal(requests.length,5);
 assert.ok(t.open()&&opened);assert.equal(T.connect(null,H.tap),null);
 assert.equal(T.connect({createAchievementManager(){throw Error()}},H.tap).open(),false)
});
test('昵称仅取显示值，头像限制为平台 HTTPS，授权被拒可继续经营',async()=>{
 const host={getSetting:o=>o.success({authSetting:{'scope.userInfo':true}}),
  getUserInfo:o=>o.success({userInfo:{nickName:'房东甲',avatarUrl:'https://img.tapimg.com/image.png',openid:'private'}})};
 assert.deepEqual(await T.profile(host),{name:'房东甲',url:'https://img.tapimg.com/image.png'});
 assert.equal((await T.profile({getUserInfo:o=>o.success({userInfo:{nickName:'<b>',avatarUrl:'https://unknown.invalid/p.png'}})})).url,'');
 await assert.rejects(T.profile({...host,requirePrivacyAuthorize:o=>o.fail()}));assert.equal(T.profile(null),null)
});

test('成就卡等弹窗关闭再出现，连解逐枚展示，回到旧档不重复播放',async()=>{
 const s=fresh(),doc={hidden:false},rect={left:0,top:0,bottom:120,right:360},noop=()=>{};
 const nodes={};let now=100,modal='house',tones=0;
 const $=key=>nodes[key]??={style:{},dataset:{},hidden:true,setAttribute:noop,
  classList:{toggle:noop,contains:()=>false},replaceChildren:noop,
  getBoundingClientRect:()=>['deck','lens'].includes(key)?{...rect,top:380}:rect};
 const context={document:doc,performance:{now:()=>now},queueMicrotask,HonorTap:T,honorPin:()=>''};
 const factory=require('node:vm').runInNewContext(fs.readFileSync(require.resolve('../src/profile.js'),'utf8')+';makeProfile',context);
 const profile=factory({get:()=>s,E,art:noop,models:noop,$,tone:()=>tones++,owned:()=>true,page:()=>modal});
 const news=$('honorNews'),tick=n=>{for(let i=0;i<n;i++){now+=400;profile.tickProfile()}};
 const unlock=(...keys)=>{s.honors.got.push(...keys);profile.changed(keys.map(id=>H.byId.get(id)))};
 profile.changed([],true);unlock('redo1','deco1');await Promise.resolve();tick(12);
 assert.equal(tones,0);assert.ok(news.hidden);
 modal='';tick(1);assert.match(news.innerHTML,/成就解锁.*敲下第一锤/);assert.equal(tones,1);
 assert.ok(!news.hidden);doc.hidden=true;tick(16);assert.ok(news.hidden);
 doc.hidden=false;tick(1);assert.match(news.innerHTML,/敲下第一锤/);assert.equal(tones,1);
 tick(6);assert.match(news.innerHTML,/精装开张/);assert.equal(tones,2);
 s.quiet=true;unlock('x_seal');await Promise.resolve();tick(9);
 assert.match(news.innerHTML,/隐藏成就解锁.*东江摄影师/);assert.equal(tones,2);
 profile.changed([],true);tick(20);assert.ok(news.hidden);assert.equal(tones,2)
});
