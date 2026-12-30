const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../src/consent.js'),T=require('../src/honor-tap.js');
function store(){
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
}
test('新设备和旧开关不构成同意，拒绝被记住，网页和渠道分开',async()=>{
 const db=store();
 db.setItem('tap:publicRank','yes');db.setItem('shouzujie_v1:disabled','0');
 const r=C.open(db,'tap');
 assert.equal(r.ready,false);assert.equal(r.can('cloud'),false);
 assert.equal(r.can('rank'),false);
 await r.save({cloud:true,rank:true,avatar:true,honors:true,agreed:false});
 const next=C.open(db,'tap');
 assert.equal(next.ready,true);assert.deepEqual(next.values,C.record());
 assert.equal(C.open(db,'web').ready,false);
 for(const raw of ['not-json','{}',JSON.stringify({...C.record(),version:0}),JSON.stringify({...C.record(),cloud:'yes'})]){
  assert.equal(C.parse(raw),null)
 }
});
test('逐项开关、冷启动静默检查、拒绝与撤回',async()=>{
 let prompt=0,check=0,needs=false;
 const db=store(),host={requirePrivacyAuthorize:o=>{prompt++;o.success()},
  getPrivacySetting:o=>{check++;o.success({needAuthorization:needs})}};
 let r=C.open(db,'game',host);
 await r.save({agreed:true});assert.equal(prompt,0);
 await r.save({agreed:true,cloud:true,honors:true});assert.equal(prompt,1);
 assert.ok(r.can('cloud')&&r.can('honors')&&!r.can('rank')&&!r.can('avatar'));
 r=C.open(db,'game',host);assert.equal(r.can('cloud'),false);
 await r.resume();assert.equal(prompt,1);assert.equal(check,1);assert.ok(r.can('cloud'));
 needs=true;await r.resume();assert.equal(prompt,1);assert.equal(r.can('cloud'),false);
 host.requirePrivacyAuthorize=o=>o.fail();
 assert.equal((await r.save({agreed:true,cloud:true})).ok,false);
 assert.equal(r.can('cloud'),false);
 await r.save({agreed:false});assert.equal(r.agreed,false);assert.ok(r.ready)
});
test('拒绝后迟到的授权回调不可覆盖新选择，无法写入时关闭同步',async()=>{
 const db=store();let done;
 const r=C.open(db,'game',{requirePrivacyAuthorize:o=>done=o.success});
 const pending=r.save({agreed:true,rank:true});await r.save({});done();
 assert.equal(await pending,null);assert.equal(r.can('rank'),false);
 const blocked=C.open(db,'game');db.setItem=()=>{throw Error('quota')};
 assert.equal((await blocked.save({agreed:true,cloud:true})).stored,false);
 assert.equal(blocked.can('cloud'),false);assert.equal(C.open(db,'game').ready,false);
});
test('只在平台已有资料授权时静默获取头像，不主动唤起授权框',async()=>{
 let calls=0;
 const host={getSetting:o=>o.success({authSetting:{'scope.userInfo':false}}),
  authorize:()=>calls++,requirePrivacyAuthorize:()=>calls++,
  getUserInfo:o=>o.success({userInfo:{nickName:'小房东'}})};
 const opts={interactive:false,verified:true};
 await assert.rejects(T.profile(host,opts));assert.equal(calls,0);
 host.getSetting=o=>o.success({authSetting:{'scope.userInfo':true}});
 assert.equal((await T.profile(host,opts)).name,'小房东');assert.equal(calls,0)
});
test('旧授权保留其余选择，公开平台头像前需明确选择参与排名',async()=>{
 const db=store();
 db.setItem('tap:consent',JSON.stringify({...C.record({agreed:true,cloud:true,rank:true,avatar:true,honors:true}),version:1}));
 const r=C.open(db,'tap');await r.resume();
 assert.ok(r.ready&&r.agreed&&r.can('cloud')&&r.can('avatar')&&r.can('honors'));
 assert.equal(r.can('rank'),false);await r.save({...r.values,rank:true});
 assert.ok(r.can('rank'))
});
