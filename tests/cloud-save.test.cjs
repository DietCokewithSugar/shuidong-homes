const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),C=require('../src/cloud-save.js');
const make=()=>({state:E.start(9),book:{marks:Array(12).fill(0),elapsed:5,guest:null,slot:2}});
function fixture(){
 const files=new Map(),local=new Map(),calls=[];
 let tick=1000000;
 const storage={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
 const saves=[{name:'sibling',uuid:'x',fileId:'y'}];
 const fs={writeFile(o){files.set(o.filePath,o.data);o.success({})},readFile:o=>o.success({data:files.get(o.filePath)})};
 const cloud={
  getArchiveList:o=>o.success({saves:structuredClone(saves)}),
  getArchiveData(o){assert.equal(o.archiveUUID,'a');assert.equal(o.archiveFileId,saves[1].fileId);o.success({filePath:'remote'})},
  createArchive(o){
   const {name,playtime}=o.archiveMetaData;
   assert.match(name,/^[a-z0-9_]+$/);assert.ok(Number.isInteger(playtime));
   const slot={uuid:'a',fileId:'1',name};saves.push(slot);files.set('remote',files.get(o.archiveFilePath));
   calls.push('create');o.success(slot)
  },
  updateArchive(o){
   assert.equal(o.archiveUUID,'a');saves[1].fileId='2';files.set('remote',files.get(o.archiveFilePath));calls.push('update');o.success(saves[1])
  }
 };
 const host={env:{USER_DATA_PATH:'tapfile://usr'},getCloudSaveManager:()=>cloud,getFileSystemManager:()=>fs};
 const open=()=>C.connect(host,E.valid,{now:()=>tick,timeout:50,storage});
 return {cloud,files,fs,storage,calls,saves,open,wait:()=>tick+=61000}
}
const put=(api,slot=null,{state,book}=make())=>api.upload(slot,state,book,()=>true);
test('浏览器和缺失文件接口的客户端保留纯本机存档',()=>{
 assert.equal(C.connect(null,E.valid),null);assert.equal(C.connect({getCloudSaveManager(){}},E.valid),null)
});
test('首存、换机读取、重开后的频控和原槽覆盖',async()=>{
 const f=fixture(),a=f.open(),doc=make();E.buy(doc.state,0,0);doc.book.marks[2]=2;
 assert.deepEqual(await a.inspect(),{slot:null});await put(a,null,doc);
 const b=f.open(),view=await b.inspect();
 assert.deepEqual(view.state,doc.state);assert.deepEqual(view.book,doc.book);await b.verify(view.slot);
 await assert.rejects(put(b,view.slot),{code:'rate'});f.wait();
 E.buy(doc.state,0,0);await put(b,view.slot,doc);assert.equal((await a.inspect()).state.lifetime,2);
 assert.deepEqual(f.calls,['create','update']);assert.equal(f.saves[0].name,'sibling')
});
test('其他设备新增、更新、同名冲突时不静默覆盖',async()=>{
 const f=fixture(),a=f.open();await put(a);f.wait();
 await assert.rejects(put(a),{code:'conflict'});
 const v=await a.inspect();f.saves[1].fileId='changed';
 await assert.rejects(a.verify(v.slot),{code:'conflict'});await assert.rejects(put(a,v.slot),{code:'conflict'});
 f.saves.push({...f.saves[1]});await assert.rejects(a.inspect(),{code:'conflict'});assert.equal(f.calls.length,1)
});
test('断网、异常列表、后台失去写锁、写入失败均不上传',async()=>{
 const f=fixture(),a=f.open(),o=make();
 await assert.rejects(a.upload(null,o.state,o.book,()=>false),{code:'cancel'});
 f.cloud.getArchiveList=o=>o.fail({errno:400100});await assert.rejects(put(a),{code:'network'});
 f.cloud.getArchiveList=o=>o.success({});await assert.rejects(put(a),{code:'invalid'});
 f.fs.writeFile=()=>{throw Error()};await assert.rejects(put(a),{code:'network'});
 assert.deepEqual(f.calls,[])
});
test('不会读取损坏、跨游戏、未来版本或超限的存档',async()=>{
 const f=fixture(),a=f.open();await put(a);
 const doc=JSON.parse(f.files.get('remote'));
 for(const value of ['{',JSON.stringify({...doc,format:'other'}),JSON.stringify({...doc,book:null}),
  JSON.stringify({...doc,state:{...doc.state,version:18}}),JSON.stringify({...doc,state:{...doc.state,money:-1}})]){
  f.files.set('remote',value);await assert.rejects(a.inspect(),{code:'invalid'})
 }
 f.saves[1].saveSize=11*1024**2;await assert.rejects(a.inspect(),{code:'invalid'})
});
test('并发、超时和迟到的回调不会触发上传',async()=>{
 const f=fixture(),a=f.open();let done;f.cloud.getArchiveList=o=>{done=o.success};
 const job=put(a);await assert.rejects(a.inspect(),{code:'busy'});await assert.rejects(job,{code:'timeout'});
 done({saves:[]});assert.deepEqual(f.calls,[])
});
test('持久保存恢复点，写锁被抢时回滚风物册，空间不足时不动主存档',()=>{
 const {storage}=fixture(),current=make(),incoming=make();
 E.buy(incoming.state,0,0);incoming.book.marks[3]=1;
 const params={storage,current,incoming,key:'r',valid:E.valid};
 const state=C.replace({...params,write:()=>true});
 assert.equal(state.lifetime,1);assert.deepEqual(C.decode(storage.getItem('r:beforeRestore'),E.valid),current);
 assert.throws(()=>C.replace({...params,incoming:current,write:()=>false}),{code:'storage'});
 assert.equal(JSON.parse(storage.getItem('r_walk_1')).marks[3],1);
 let writes=0;storage.setItem=()=>{throw Error('quota')};
 assert.throws(()=>C.replace({...params,write:()=>++writes}),/quota/);assert.equal(writes,0)
});
test('自动备份空档不上传，首次经营创建、频控、再开游戏更新同一份',async()=>{
 const f=fixture();let tick=1000000;
 const a=f.open(),open=()=>C.automatic(a,f.storage,{now:()=>tick}),auto=open();
 const doc=make(),sync=b=>b.tick(()=>doc,()=>true);
 await sync(auto);assert.equal(f.calls.length,0);
 E.buy(doc.state,0,0);await sync(auto);assert.equal(auto.status,'saved');
 doc.state.stamp++;await sync(auto);assert.deepEqual(f.calls,['create']);
 const restart=open();await sync(restart);assert.equal(f.calls.length,1);
 f.wait();tick+=65000;await sync(restart);
 assert.deepEqual(f.calls,['create','update']);assert.equal(restart.last,tick);
 restart.toggle(false);f.wait();tick+=65000;doc.state.stamp++;await sync(open());assert.equal(f.calls.length,2)
});
test('换机、冲突、存档回滚和撤销恢复不自动覆盖，恢复确认后继续备份',async()=>{
 const f=fixture(),a=f.open(),doc=make();E.buy(doc.state,0,0);
 await put(a,null,doc);f.wait();let t=1;
 const open=()=>C.automatic(a,f.storage,{now:()=>t}),run=b=>b.tick(()=>doc,()=>true);
 const fresh=open();await run(fresh);assert.equal(fresh.status,'conflict');assert.equal(f.calls.length,1);
 const v=await a.inspect();fresh.remember(v.slot,v.state);t+=66000;
 f.saves[1].fileId='changed';doc.state.stamp++;await run(fresh);
 assert.equal(fresh.status,'conflict');assert.equal(f.calls.length,1);
 const resumed=open();assert.equal(resumed.status,'conflict');await run(resumed);assert.equal(f.calls.length,1);
 resumed.remember(f.saves[1],doc.state);doc.state.stamp--;t+=66000;await run(resumed);assert.equal(resumed.status,'conflict');
 doc.state.stamp++;resumed.remember(f.saves[1],doc.state);doc.state.stamp++;t+=66000;await run(resumed);
 assert.equal(resumed.status,'saved');assert.equal(f.calls.length,2);
 resumed.pause();assert.equal(open().status,'conflict')
});
test('离线重试、并发去重、失去写锁和无确认的写入',async()=>{
 const f=fixture(),a=f.open(),d=make();E.buy(d.state,0,0);let t=1000,live=true;
 const auto=C.automatic(a,f.storage,{now:()=>t}),run=()=>auto.tick(()=>d,()=>live);
 const list=f.cloud.getArchiveList;
 f.cloud.getArchiveList=o=>o.fail({errno:400100});await run();assert.equal(auto.status,'retry');
 f.cloud.getArchiveList=list;await run();assert.equal(f.calls.length,0);
 t+=30001;const w=run();live=false;await w;assert.equal(f.calls.length,0);
 live=true;await Promise.all([run(),run(),run()]);assert.equal(f.calls.length,1);
 t+=65000;f.wait();d.state.stamp++;f.cloud.updateArchive=o=>o.success({});
 await run();assert.equal(auto.status,'conflict')
});
