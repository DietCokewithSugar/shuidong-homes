const test=require('node:test'),A=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const E=require('../src/empire'),H=E.honors,T=require('../src/honor-tap');
const C=require('../src/cloud-save'),Consent=require('../src/consent');
const {journey,refresh}=require('./bot39.cjs');
const expected=['homes1','homes4','earned2','earned4','peak2','plan6','rare1','gem1',
 'redo1','deco1','agent1','runs1','x_seal','x_ceo',...Array.from({length:6},(_,i)=>'city'+i)];
const platformIds=expected.map(id=>'szj_'+id).sort();
const book={marks:[2,...Array(11).fill(0)]};
function mock(){
 const calls=[];
 let listener,init=0,now=0;
 const api={
  registerListener(l){listener=l},
  unlockAchievement({achievementId}){calls.push(achievementId)},
  showAchievements(){}
 };
 const host={createAchievementManager(opts){A.equal(opts.toastEnable,false);init++;return api}};
 const connect=()=>T.connect(host,H.tap,{Date:{now:()=>now}});
 return {api,host,calls,connect,get init(){return init},tick(ms){now+=ms},
  ok(id){listener.onAchievementSuccess(70001,{achievementId:id})},
  fail(id){listener.onAchievementFailure(id,80030,'offline')}}
}
function drain(t,m,s){
 const ledger=JSON.stringify(s);
 for(let i=0;i<=H.tap.length;i++){
  const count=m.calls.length;
  t.sync(s.honors.got);
  const batch=m.calls.slice(count);
  if(!batch.length)break;
  A(batch.length<=3);
  for(const id of batch.toReversed()){m.ok(id);m.ok(id);m.fail(id)}
 }
 A.equal(JSON.stringify(s),ledger,'SDK callbacks must not grant currency, alter the save or extend buffs')
}
test('真实经营六城、连续重生、重复通关和换机补发覆盖原 20 个 TapTap 成就',()=>{
 A.deepEqual(H.tap.map(h=>'szj_'+h.id).sort(),platformIds);
 const m=mock(),service=m.connect();
 let prev=[],last;
 // All purchases, automation, renovations and rebirths use the public economy.
 // One local scenic stamp exercises the optional photography achievement.
 journey('idle',391221,6,s=>{
  const c=s.city;
  if(!s.runs){A(E.redeemSeals(s,book.marks));refresh(s)}
  A(E.valid(s)&&E.complete(s,c)&&E.canRebirth(s));
  const got=s.honors.got;
  A(prev.every(id=>got.includes(id)));
  A.equal(got.filter(k=>k.startsWith('city')).length,c+1);
  A.equal(got.includes('plan6'),c===5);
  A.equal(got.includes('runs1'),!!s.runs);
  A.deepEqual(H.refresh(s,E),[]);
  drain(service,m,s);
  A.equal(m.calls.filter(id=>id==='szj_city'+c).length,1);
  prev=got.slice();last=s
 });
 A.deepEqual(m.calls.slice().sort(),platformIds);
 const restored=C.decode(C.pack(last,book,E.valid),E.valid).state;
 A.deepEqual(restored.honors,last.honors);A.deepEqual(H.refresh(restored,E),[]);
 drain(service,m,restored);A.equal(m.calls.length,20);
 const other=mock();drain(other.connect(),other,restored);
 A.deepEqual(other.calls.slice().sort(),platformIds);
});
test('九种房型不提前解锁，倒序、批量和中介完成同一轮只记一次，离线回归可补发',()=>{
 const s=E.start(43991,1800000000000);refresh(s);
 E.post(s,10n**12n*E.S);
 A(E.buy(s,0,9));for(let t=0;t<8;t++)A(E.buy(s,0,t));
 refresh(s);A(!E.complete(s));A(!s.honors.got.includes('city0'));
 A(E.buy(s,0,8,5));A(E.complete(s));
 A.deepEqual(H.refresh(s,E).filter(a=>a.kind==='city').map(a=>a.id),['city0']);
 A(E.buy(s,0,8,10));A(!H.refresh(s,E).some(a=>a.kind==='city'));A(E.valid(s));
 const n=E.rebirth(s,[4,0,0,0,0]);A(E.claimStarter(n));
 E.post(n,10n**12n*E.S);
 for(let t=1;t<9;t++)A(E.buy(n,1,t));
 A(E.hire(n,1));A(E.assign(n,1,{target:9,budget:90,on:true,reserve:0}));
 refresh(n);A(!n.honors.got.includes('city1'));
 const away=E.settle(n,n.stamp+3600000,false);
 A(away);A.equal(away.seconds,E.offlineLimit);A.equal(n.automatic,0);A(!E.complete(n));
 A(E.collect(n));A(!E.collect(n));A.equal(n.honors.nights,1);
 for(let i=0;i<2000&&!E.complete(n);i++)E.settle(n,n.stamp+5000,true);
 A(E.complete(n));A.equal(n.automatic,1);A(E.valid(n));
 // Resume immediately after a broker purchase, before the next UI tick.
 const restored=C.decode(C.pack(n,{marks:Array(12).fill(0)},E.valid),E.valid).state;
 const added=H.refresh(restored,E).map(a=>a.id);
 A(added.includes('city1')&&added.includes('agent1'));A.deepEqual(H.refresh(restored,E),[]);
 const m=mock();drain(m.connect(),m,restored);
 A.deepEqual(m.calls.filter(id=>id.includes('city')),['szj_city0','szj_city1']);
});
test('先发新成就，失败按时间轮转，迟到的成功回执在重试前去重',()=>{
 const m=mock(),t=m.connect(),got=['city0','city1','city2','city3','city4','city5'];
 t.sync(['cars1','unknown']);A.equal(m.init,0);
 t.sync(got);A.deepEqual(m.calls,['szj_city0','szj_city1','szj_city2']);
 m.ok('szj_city3'); // unsolicited, not an acknowledgement
 m.calls.forEach(m.fail);m.tick(65000);t.sync(got);
 A.deepEqual(m.calls.slice(3),['szj_city3','szj_city4','szj_city5']);
 m.calls.slice(3).forEach(m.fail);m.tick(65000);t.sync(got);
 A.deepEqual(m.calls.slice(6),['szj_city0','szj_city1','szj_city2']);
 m.tick(21000);t.sync(got); // 0..2 timed out, 3..5 now due
 A.deepEqual(m.calls.slice(9),['szj_city3','szj_city4','szj_city5']);
 m.calls.slice(6).forEach(m.ok);
 m.tick(120000);t.sync(got);A.equal(m.calls.length,12);
});
test('本地和拒绝授权不提交，重新授权补发，撤回后停止，SDK 抛错可恢复',async()=>{
 const m=mock(),db=new Map(),store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
 const rights=Consent.open(store,'test',m.host);
 const make=vm.runInNewContext(fs.readFileSync(require.resolve('../src/profile.js'),'utf8')+';makeProfile',{HonorTap:T});
 const s=E.start(811,1800000000000);A(E.buy(s,0,0));refresh(s);
 const profile=make({get:()=>s,E,host:m.host,rights,$:()=>({})});
 profile.send();A.equal(m.init,0);
 await rights.save({agreed:true,honors:false});profile.send();A.equal(m.init,0);
 m.host.requirePrivacyAuthorize=o=>o.fail();
 await rights.save({agreed:true,honors:true});profile.send();A.equal(m.init,0);
 m.host.requirePrivacyAuthorize=o=>o.success();
 await rights.save({agreed:true,honors:true});profile.send();m.ok('szj_homes1');
 await rights.save({agreed:true,honors:false});
 A(E.redeemSeals(s,book.marks));refresh(s);profile.send();
 A.deepEqual(m.calls,['szj_homes1']);
 await rights.save({agreed:true,honors:true});profile.send();m.ok('szj_x_seal');profile.send();
 A.deepEqual(m.calls,['szj_homes1','szj_x_seal']);
 const fail=mock(),t=fail.connect(),fn=fail.api.unlockAchievement;
 fail.api.unlockAchievement=()=>{throw Error('offline')};t.sync(['homes1']);
 fail.api.unlockAchievement=fn;t.sync(['homes1']);A.equal(fail.calls.length,0);
 fail.tick(60000);t.sync(['homes1']);A.deepEqual(fail.calls,['szj_homes1'])
});
test('总收益与最高常规秒租按账本达标，浮点显示四舍五入不能提前触发平台成就',()=>{
 const s=E.start(458,1800000000000);
 s.book.prior=String(10n**12n*E.S-1n);s.book.peak=String(1000n*E.S-1n);
 A(E.valid(s));A.equal(E.totalIncome(s),1e12);A.equal(E.peakRate(s),1000);
 const m=mock(),t=m.connect();H.refresh(s,E);drain(t,m,s);
 for(const id of ['earned4','peak2'])A(!s.honors.got.includes(id)&&!m.calls.includes('szj_'+id));
 s.book.prior=String(10n**12n*E.S);s.book.peak=String(1000n*E.S);
 A(E.valid(s));A.deepEqual(H.refresh(s,E).map(a=>a.id),['earned4','peak2']);
 drain(t,m,s);A.deepEqual(m.calls.slice(-2),['szj_earned4','szj_peak2']);
});
