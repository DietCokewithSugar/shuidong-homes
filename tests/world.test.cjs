const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),T=require('../src/taptap.js');
const boards=['a','b','c'].map(x=>x.repeat(18));
test('总收益从旧档历史接续，重生保留秒租峰值和完整广告次数，不重复计入奖励',()=>{
 const s=E.start(72,1);s.money=s.earned=1e12;
 s.history=Array.from({length:20},()=>({earned:1000}));
 for(let t=0;t<10;t++)E.buy(s,0,t);
 E.settle(s,75001);const cash=E.totalIncome(s),peak=E.peakRate(s),g=s.gift;
 assert.equal(cash,s.earned+20000);assert.ok(peak>0);
 assert.ok(E.collectVideo(s,g,g.amount));assert.equal(E.collectVideo(s,g,g.amount),null);
 assert.equal(E.totalIncome(s),cash);assert.equal(s.adViews,1);
 const a=E.rebirth(s,[1,0,0,0,0]);
 assert.ok(E.valid(a));assert.equal(a.adViews,1);assert.equal(E.totalIncome(a),cash);assert.equal(E.peakRate(a),peak);
 a.earned=100;assert.equal(E.totalIncome(a),cash+100);assert.equal(a.history.length,20);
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
const titleBoard='t'.repeat(18),H=E.honors;
test('78 个称号各有固定编号，卸下使用 1，未收录的编号留空',()=>{
 assert.equal(H.titleNumber(''),1);assert.equal(H.titleNumber('homes1'),2);
 assert.equal(H.titleNumber('x_start'),62);assert.equal(H.titleNumber('city5'),79);
 for(const item of H.list)assert.equal(H.titleItem(H.titleNumber(item.id)),item);
 for(const n of [1,0,-1,2.25,'2',1e9,NaN])assert.equal(H.titleItem(n),undefined);
 assert.equal(H.titleNumber('unknown'),0)
});
test('重名按账号正确匹配，跨页读取称号，头像只用平台地址，不返回账号标识',async()=>{
 const photo='https://img.tapimg.com/avatar/a.png';
 const player=(openid,rank)=>({user:{openid,unionid:'hidden',name:'\u202e同名\n',avatar:{smallUrl:'https://bad.example',mediumUrl:photo}},rank,score:79});
 const mine=player('secret1',2),pages=[];
 const manager={loadLeaderboardScores({leaderboardId,continuationToken,callback,maxSize}){
  if(leaderboardId===boards[0])return callback.onSuccess({scores:[player('secret2',1),mine,player('secret3',3),player('',4)],leaderboard:{score:mine}});
  assert.equal(leaderboardId,titleBoard);assert.equal(maxSize,200);
  pages.push(continuationToken);
  if(!continuationToken)return callback.onSuccess({isTruncated:true,nextContinuationToken:'next',scores:[player('secret1',1),player('secret3',2)]});
  callback.onSuccess({scores:[{...player('secret2',3),score:2}],isTruncated:true,nextContinuationToken:'extra'})
 }};
 const view=await T.connect({getLeaderboardManager:()=>manager},boards,globalThis,titleBoard).standings(0);
 await view.titles;
 assert.deepEqual(pages,['','next']);
 assert.equal(view.mine.avatar,photo);assert.equal(view.mine.name,'同名');
 assert.deepEqual(view.rows.map(x=>x.titleNumber),[2,undefined,79,undefined]);
 assert.equal(view.rows[1].me,true);assert.equal(view.rows[0].me,undefined);
 assert.doesNotMatch(JSON.stringify(view),/secret|hidden|openid|unionid/);
 for(const url of ['https://tapimg.com.attacker.cn/a','http://img.tapimg.cn','javascript:alert(0)','https://user@img.tapimg.cn','https://tapimg.cn:77'])assert.equal(T.avatarURL(url),'')
});
test('称号榜无权限、翻页循环、关闭面板、未佩戴和无配置均不阻断真实榜单，最多五页',async()=>{
 const row={user:{openid:'local',name:'房东'},score:7,rank:1};
 for(const mode of ['fail','disabled','same','clear','many','gone','cycle']){
  let requests=0;
  const manager={loadLeaderboardScores({leaderboardId,callback}){
   if(leaderboardId===boards[2])return callback.onSuccess({scores:[row]});
   requests++;
   if(mode==='fail')return callback.onFailure(401);
   callback.onSuccess({scores:mode==='clear'?[{...row,score:1}]:[],isTruncated:true,nextContinuationToken:mode==='cycle'?'same':'p'+requests})
  }};
  const channel=mode==='disabled'?'':mode==='same'?boards[0]:titleBoard;
  const view=await T.connect({getLeaderboardManager:()=>manager},boards,globalThis,channel).standings(2,()=>mode!=='gone');
  await view.titles;assert.deepEqual(view.rows,[{name:'房东',rank:1,value:7}]);
  assert.equal(requests,({fail:1,disabled:0,same:0,clear:1,many:5,gone:0,cycle:2})[mode])
 }
});
test('换装和卸下可写入更小的编号，重复不重传，称号写入失败不影响成绩',async()=>{
 const calls=[];
 const manager={submitScores({scores,callback}){
  calls.push(scores);if(scores[0].score===9)return callback.onFailure(403);
  callback.onSuccess({results:scores.map(s=>({...s,scoreResult:{rawScore:s.score}}))})
 }};
 const host={getLeaderboardManager:()=>manager},b=T.connect(host,boards,globalThis,titleBoard);
 for(const id of ['',boards[1],'bad'])assert.equal(await T.connect(host,boards,globalThis,id).publishTitle(3),false);
 for(const n of [79,79,3,1])assert.ok(await b.publishTitle(n));
 assert.equal(await b.publishTitle(9),false);assert.equal(await b.publishTitle(9),false);
 assert.ok(await b.publish([200,1,3],true));
 assert.deepEqual(calls.slice(0,-1),[79,3,1,9].map(score=>[{leaderboardId:titleBoard,score}]));
 assert.deepEqual(calls.at(-1).map(s=>s.leaderboardId),boards)
});
