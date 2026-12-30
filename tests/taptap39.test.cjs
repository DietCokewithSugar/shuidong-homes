const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),Tap=require('../src/taptap.js');
const wait=()=>new Promise(done=>setImmediate(done));
function fakeVideo(load=async()=>{},show=async()=>{}){
 const v={load,show,onError(fn){this.error=fn},onClose(fn){this.close=fn}};
 return {v,host:{createRewardedVideoAd(config){assert.deepEqual(config,{orientation:'portrait'});return v}}}
}
test('网页及低版本容器不请求广告或榜单；无榜单编号不调用原生面板',async()=>{
 for(const runtime of [null,{}, {getLeaderboardManager(){throw Error('no board')}}]){
  const c=Tap.connect(runtime);
  assert.equal(c.hasRank,false);assert.equal(c.hasAd,false);
  assert.equal(await c.watch(),'unavailable');assert.equal(await c.showBoard(2),false)
 }
});
test('本地模拟完整播放、取消、重复关闭、广告无填充和连续点击',async()=>{
 let shows=0;
 const {v,host}=fakeVideo(undefined,async()=>shows++),c=Tap.connect(host);
 for(const [res,code] of [[{},'skipped'],[{isEnded:'true'},'skipped'],[{isEnded:false},'skipped'],[{isEnded:true},'complete']]){
  const p=c.watch();
  assert.equal(await c.watch(),'unavailable');
  await wait();v.close(res);v.close({isEnded:true});assert.equal(await p,code)
 }
 const p=c.watch();await wait();v.error({errCode:'2004'});v.close({isEnded:true});
 assert.equal(await p,'unavailable');assert.equal(shows,5)
});
test('加载或播放异常保留普通领取，超时后不再自动播放',async()=>{
 const fail=async()=>{throw Error('offline')};
 for(const mock of [fakeVideo(fail),fakeVideo(undefined,fail)]){
  assert.equal(await Tap.connect(mock.host).watch(),'unavailable')
 }
 let later,expire,shown=0;
 const mock=fakeVideo(()=>new Promise(done=>later=done),()=>shown++);
 const c=Tap.connect(mock.host,'',{setTimeout(fn){expire=fn},clearTimeout(){}});
 const p=c.watch();expire();later();await wait();
 assert.equal(await p,'timeout');assert.equal(shown,0)
});
test('离线双倍按点击时的租金计算；切后台产生的新租金不重复翻倍',()=>{
 const s=E.start(45,0);E.buy(s,0,0);
 E.settle(s,59999);assert.ok(!Tap.eligible(s));
 E.settle(s,130000);assert.ok(Tap.eligible(s));
 const g=s.gift,bonus=g.amount;
 E.settle(s,210000);const base=s.gift.amount,before=s.money,earned=s.earned;
 assert.ok(base>bonus);assert.equal(E.collectVideo(s,{},bonus),null);
 assert.equal(E.collectVideo(s,g,base+1),null);
 const r=E.collectVideo(s,g,bonus);
 assert.equal(r.total,base+bonus);assert.equal(s.money,before+base+bonus);
 assert.equal(E.collect(s),null);assert.equal(E.collectVideo(s,g,bonus),null);
 assert.equal(s.earned,earned);assert.equal(Tap.units(s),1);assert.ok(E.valid(s))
});
test('普通领取后，迟到的广告回调不能给新的账单发奖',()=>{
 const s=E.start(90,0);E.buy(s,0,0);E.settle(s,90000);
 const g=E.collect(s);E.settle(s,180000);const after=s.money;
 assert.equal(E.collectVideo(s,g,g.amount),null);
 assert.equal(s.money,after);assert.ok(E.collect(s))
});
test('历轮购房套数包括中介购入并保留至重生之后，拒绝计数异常',()=>{
 const s=E.start(72,0);E.post(s,10n**12n*E.S);s.offices.push(E.office());s.frontier=1;
 for(let t=0;t<10;t++)E.buy(s,1,t);
 s.runs=1;assert.ok(E.hire(s,1));E.advance(s,720);
 assert.ok(s.automatic>0);assert.equal(Tap.units(s),10+s.automatic);
 const a=E.rebirth(s,[1,0,0,0,0]);assert.equal(Tap.units(a),Tap.units(s));
 a.lifetime++;assert.equal(Tap.units(a),null)
});
test('仅主动看榜上报一个整数，失败时仍可打开公开榜；不读好友或账号信息',async()=>{
 let submitted,opened,count=0,fail=false;
 const board='test-only',messages=[];
 const c=Tap.connect({getLeaderboardManager:()=>({
  submitScores({scores,callback}){submitted=scores;count++;if(fail)callback.onFailure(500001);else callback.onSuccess({})},
  openLeaderboard({leaderboardId,collection,callback}){opened=[leaderboardId,collection];callback.onSuccess()}
 })},board);
 const notice=m=>messages.push(m);
 assert.equal(await c.showBoard(0,notice),true);assert.equal(count,0);
 const next=c.showBoard(78,notice);assert.equal(next,c.showBoard(78,notice));assert.equal(await next,true);
 assert.deepEqual(submitted,[{leaderboardId:board,score:78}]);assert.deepEqual(opened,[board,'public']);
 assert.equal(count,1);assert.equal(messages.length,0);
 fail=true;assert.equal(await c.showBoard(97,notice),true);assert.equal(messages.length,1);
 assert.equal(await c.showBoard(1.6,notice),false);
});
test('原生播放器长时间没有结果时，迟到的关闭事件不能结算下一笔',async()=>{
 let expire;
 const {host,v}=fakeVideo(),c=Tap.connect(host,'',{setTimeout(fn){expire=fn},clearTimeout(){}});
 const p=c.watch();await wait();expire();
 assert.equal(await p,'timeout');assert.equal(c.hasAd,false);
 const another=c.watch();v.close({isEnded:true});assert.equal(await another,'unavailable')
});
test('两个构建渠道的存档隔离，网页端和默认 H5 包均无演示榜单',()=>{
 const {execFileSync}=require('node:child_process');
 const script=`import build, json
web=build.pages()['index.html']
tap=build.pages(True)['index.html']
assert ('rent_street_live_30' in web and 'rent_tap_h5_v1' not in web)
assert ('rent_street_live_30' not in tap and 'rent_tap_h5_v1' in tap)
for html in (tap,web):
    assert '<title>收租街</title>' in html
    assert '收租街 · v' + json.loads((build.ROOT / 'package.json').read_text('utf8'))['version'] + ' · ' in html
    assert '"board": ""' in html and 'qa_street_' not in html and 'window.scenario' not in html
try: build.pages(True, 'x<script>')
except ValueError: pass
else: raise ValueError('invalid board ID')`;
 execFileSync('python3',['-c',script],{cwd:require('node:path').resolve(__dirname,'..')})
});
