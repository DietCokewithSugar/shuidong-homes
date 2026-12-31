const test=require('node:test'),assert=require('node:assert/strict'),T=require('../src/taptap');
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),vm=require('node:vm');
const ids='abcd'.split('').map(x=>x.repeat(18));
test('汽车榜仅接收范围内整数，缺 ID、同榜复用和不正确的分数均不会上报',async()=>{
 for(const n of [0,10,335,2010]){
  assert.equal(T.encode(3,n),n);assert.equal(T.decode(3,n),n)
 }
 for(const n of [-1,1.1,null,undefined,'50',Infinity,NaN,2011,Number.MAX_SAFE_INTEGER]){
  assert.equal(T.encode(3,n),null);assert.equal(T.decode(3,n),null)
 }
 let calls=0;
 const host={getLeaderboardManager(){calls++;throw Error('must stay offline')}};
 for(const bad of [null,ids.slice(0,3),[...ids.slice(0,3),ids[0]],[...ids,'aaaa'],[...ids.slice(0,3),'']]){
  const b=T.connect(host,bad);assert.equal(b.carBoard,false);
  assert.equal(await b.publish([0,0,0,130],true),false);
  await assert.rejects(b.standings(3))
 }
 const b=T.connect(host,ids);
 assert.equal(await b.publish([0,0,0,2100]),false);
 assert.equal(calls,0)
});
test('四榜各用独立 ID，藏车分按整数上传并仅在提高时更新，回读只保留公开字段',async()=>{
 const writes=[],reads=[],mine={rank:6,score:140,user:{name:'车主',openid:'private-six'}};
 const bridge=T.connect({getLeaderboardManager(){return {
  submitScores({scores,callback}){
   writes.push(scores);
   callback.onSuccess({results:scores.map(x=>({leaderboardId:x.leaderboardId,scoreResult:{rawScore:x.score}}))})
  },
  loadLeaderboardScores({leaderboardId,collection,maxSize,callback}){
   assert.equal(collection,'public');assert.equal(maxSize,100);reads.push(leaderboardId);
   callback.onSuccess({scores:[{...mine,rank:1,score:2010,user:{name:'车主',openid:'private-one'}},mine,{...mine,score:2011}],leaderboard:{score:mine}})
  }
 }}},ids);
 assert.ok(bridge.world&&bridge.carBoard);
 assert.ok(await bridge.publish(['147.55','8.90',13,130],true));
 assert.ok(await bridge.publish(['147.55','8.90',13,130],true));
 assert.ok(await bridge.publish(['147.55','8.90',13,85],true));
 assert.ok(await bridge.publish(['147.55','8.90',13,140],true));
 assert.deepEqual(writes,[ids.map((leaderboardId,i)=>({leaderboardId,score:[147,890,13,130][i]})),[{leaderboardId:ids[3],score:140}]]);
 const view=await bridge.standings(3);
 assert.deepEqual(reads,[ids[3]]);
 assert.deepEqual(view.mine,{rank:6,name:'车主',value:140});
 assert.deepEqual(view.rows,[{rank:1,name:'车主',value:2010},{rank:6,name:'车主',value:140,me:true}]);
 assert.doesNotMatch(JSON.stringify(view),/openid|private/)
});
test('打包支持原三榜和追加汽车榜，拒绝未配置的格式和跨渠道提交',()=>{
 execFileSync('python3',['-c',`
import build,json
ids=[x*18 for x in 'abcd']
for n in (3,4):
    html=build.pages(True,boards=ids[:n])['index.html']
    assert json.dumps({'h5':True,'board':ids[:n]}) in html
for h5,boards in ((False,ids),(True,ids[:2]),(True,ids+[ids[0]]),(True,ids[:3]+[ids[1]]),(True,ids[:3]+['invalid'])):
    try: build.pages(h5,boards=boards)
    except ValueError: pass
    else: raise AssertionError(boards)
`],{cwd:require('node:path').resolve(__dirname,'..')})
});
test('三榜切到四榜须重新选择，云存档等其他选择保留，撤回成功',async()=>{
 const source=fs.readFileSync(require.resolve('../src/consent.js'),'utf8');
 const rightsFor=board=>vm.runInNewContext(source+'\nRentConsent',{RentChannel:{board}});
 const three=rightsFor(ids.slice(0,3)),four=rightsFor(ids);
 let value;
 const db={getItem:()=>value,setItem:(_,v)=>value=v};
 await three.open(db,'tap').save({agreed:true,rank:true,cloud:true,avatar:true});
 const legacy=three.open(db,'tap');await legacy.resume();assert.ok(legacy.can('rank'));
 let r=four.open(db,'tap');await r.resume();
 assert.equal(r.can('rank'),false);assert.ok(r.can('cloud'));assert.ok(r.can('avatar'));
 await r.save({...r.values,rank:true});
 r=four.open(db,'tap');await r.resume();assert.ok(r.can('rank'));
 await r.save({...r.values,rank:false});assert.equal(r.can('rank'),false)
});
test('测试白名单拒绝第四榜时重试原有榜单，后续只重传未确认的汽车成绩',async()=>{
 const written=[];
 const bridge=T.connect({getLeaderboardManager(){return {
  submitScores({scores,callback}){
   written.push(scores.map(v=>v.leaderboardId));
   if(scores.some(v=>v.leaderboardId===ids[3]))return callback.onFailure({code:'not_available'});
   callback.onSuccess({results:scores.map(s=>({...s,scoreResult:{rawScore:s.score}}))})
  }
 }}},ids);
 assert.equal(T.encode(3,9),null);
 for(let i=0;i<2;i++)assert.equal(await bridge.publish(['150.00','1.50',1,10],true),false);
 assert.deepEqual(written,[ids,ids.slice(0,3),[ids[3]]]);
});
