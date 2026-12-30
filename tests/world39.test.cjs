const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),T=require('../src/taptap.js');
const boards=['a','b','c'].map(x=>x.repeat(18));
test('总收益从旧档历史接续，重生保留秒租峰值和完整广告次数，不重复计入奖励',()=>{
 const s=E.start(72,1);E.post(s,1000000000000n*E.S);s.book.prior=String(20000n*E.S);s.priorIncome=20000;
 s.history=Array.from({length:20},()=>({earned:1000}));
 for(let t=0;t<10;t++)E.buy(s,0,t);
 E.settle(s,75001);const cash=E.totalIncome(s),peak=E.peakRate(s),g=s.gift;
 assert.equal(cash,s.earned+20000);assert.ok(peak>0);
 assert.ok(E.collectVideo(s,g,g.amount));assert.equal(E.collectVideo(s,g,g.amount),null);
 assert.equal(E.totalIncome(s),cash);assert.equal(s.adViews,1);
 const a=E.rebirth(s,[1,0,0,0,0]);
 assert.ok(E.valid(a));assert.equal(a.adViews,1);assert.equal(E.totalIncome(a),cash);assert.equal(E.peakRate(a),peak);
 a.book.earned=String(100n*E.S);a.earned=100;assert.equal(E.totalIncome(a),cash+100);assert.equal(a.history.length,20);
 for(const field of ['priorIncome','adViews','bestRate'])assert.equal(E.valid({...a,[field]:-1}),false)
});
test('大额单调、秒租精确到分，拒绝无效数字',()=>{
 for(const i of [0,1]){
  let old=-1;
  for(const n of [0,1,2,1e10,1e11,1e12,1e13-1,1e13,1e14,9.98e15,1e16,2e19,1e56,1e159,1e290]){
   const score=T.encode(i,n);assert.ok(Number.isSafeInteger(score)&&score>=old);old=score;
   assert.ok(Math.abs(T.decode(i,score)-n)<=n*1e-11)
  }
 }
 assert.equal(T.encode(1,1.08),108);assert.equal(T.decode(1,108),1.08);
 assert.equal(T.encode(2,2.2),null);assert.equal(T.encode(0,Infinity),null);assert.equal(T.encode(1,-1),null);
 assert.equal(T.decode(0,Number.MAX_SAFE_INTEGER+1),null)
});
test('公开榜仅批量上报变化的正整数，重复和网络重试不累加',async()=>{
 let fail=true;const calls=[];
 const manager={submitScores({scores,callback}){
  calls.push(scores);if(fail)return callback.onFailure(500002);
  callback.onSuccess({results:scores.map(v=>({leaderboardId:v.leaderboardId,scoreResult:{rawScore:v.score}}))})
 }};
 const b=T.connect({getLeaderboardManager:()=>manager},boards);
 assert.ok(b.world);assert.equal(await b.publish([0,0,0]),true);assert.equal(calls.length,0);
 assert.equal(await b.publish([200.4,1.08,4]),false);fail=false;
 assert.equal(await b.publish([200.4,1.08,4],true),true);
 assert.deepEqual(calls[0],calls[1]);assert.deepEqual(calls[1].map(x=>x.score),[200,108,4]);
 await b.publish([199,1.07,4],true);assert.equal(calls.length,2);
 await b.publish([201,1,4],true);assert.deepEqual(calls[2],[{leaderboardId:boards[0],score:201}])
});
test('读取全服前百和我的真实名次，不保留账号标识，不用假数据填充失败结果',async()=>{
 const raw={rank:148,score:127,user:{name:'测试玩家',openid:'private'}};
 const manager={loadLeaderboardScores({collection,leaderboardId,maxSize,callback}){
  assert.equal(collection,'public');assert.equal(maxSize,100);assert.equal(leaderboardId,boards[1]);
  callback.onSuccess({scores:[{...raw,rank:1},null]})
 },loadCurrentPlayerLeaderboardScore({callback}){callback.onSuccess({currentUserScore:raw})}};
 const b=T.connect({getLeaderboardManager:()=>manager},boards);
 const view=await b.standings(1);assert.deepEqual(view.mine,{rank:148,name:'测试玩家',value:1.27});
 assert.equal(view.rows.length,1);assert.equal(view.rows[0].rank,1);
 manager.loadLeaderboardScores=({callback})=>callback.onFailure(500001);await assert.rejects(b.standings(1));
 assert.equal(T.connect(null,boards).world,false);assert.equal(T.connect({getLeaderboardManager(){}},[...boards.slice(1),boards[1]]).world,false)
});
test('三榜各读一次成绩。同名的房东也只按账号标记本人，头像缺失不影响名次',async()=>{
 const photo='https://img.tapimg.com/avatar/a.png';
 const player=(openid,rank)=>({user:{openid,unionid:'hidden',name:'\u202e同名\n',avatar:{smallUrl:'https://bad.example',mediumUrl:photo}},rank,score:79});
 const mine=player('secret1',2),calls=[];
 const manager={loadLeaderboardScores({leaderboardId,callback,maxSize}){
  calls.push(leaderboardId);assert.equal(maxSize,100);
  callback.onSuccess({scores:[player('secret2',1),mine,{...player('',3),user:{name:'同名'}}],leaderboard:{score:mine}})
 }};
 const bridge=T.connect({getLeaderboardManager:()=>manager},boards);
 for(let i=0;i<3;i++){
  const view=await bridge.standings(i);
  assert.equal(view.mine.avatar,photo);assert.equal(view.mine.name,'同名');
  assert.equal(view.rows[0].avatar,photo);assert.equal(view.rows[2].avatar,undefined);
  assert.deepEqual(view.rows.map(x=>x.me),[undefined,true,undefined]);
  assert.doesNotMatch(JSON.stringify(view),/secret|hidden|openid|unionid/)
 }
 assert.deepEqual(calls,boards)
});
test('头像仅允许平台 HTTPS 图片，昵称与头像分开处理',()=>{
 for(const url of ['https://tapimg.com.attacker.cn/a','http://img.tapimg.cn','javascript:alert(0)','https://user@img.tapimg.cn','https://tapimg.cn:77'])assert.equal(T.avatarURL(url),'');
 const url='https://img3.tapimg.com/a';
 assert.equal(T.avatarURL({url}),url);assert.equal(T.avatarURL({originalUrl:url}),url);
 assert.equal(T.avatarURL({smallUrl:url,mediumUrl:url+'b'}),url)
});
test('换装、摘下称号不改分数，三榜提交总收益、秒租和次数的原始编码',async()=>{
 const s=E.start(16);E.post(s,10n**8n*E.S);
 for(let i=0;i<10;i++)E.buy(s,0,0);
 E.advance(s,30);s.adViews=1;E.honors.refresh(s,E);
 const calls=[],b=T.connect({getLeaderboardManager:()=>({submitScores({scores,callback}){
  calls.push(...scores);
  callback.onSuccess({results:scores.map(x=>({...x,scoreResult:{rawScore:x.score}}))})
 }})},boards);
 const values=()=>[E.totalIncome(s),E.peakRate(s),s.adViews];
 const scores=values();
 for(const id of ['homes1','homes2','']){
  assert.ok(E.honors.wear(s,id));assert.deepEqual(values(),scores);
  assert.ok(await b.publish(values(),true))
 }
 assert.deepEqual(calls,boards.map((leaderboardId,i)=>({leaderboardId,score:T.encode(i,scores[i])})))
});
