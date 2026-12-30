// One account-scoped TapTap slot. Never treat a failed listing as an empty slot.
const RentCloud=(()=>{
 const name='shouzujie_v1',limit=10*1024*1024;
 const error=code=>Object.assign(new Error(code),{code});
 const check=(ok,code='invalid')=>{if(!ok)throw error(code)};
 const bytes=text=>new TextEncoder().encode(text).length;
 function decode(text,valid){
  check(typeof text==='string'&&text.length<=limit&&bytes(text)<=limit);
  let doc;
  try{doc=JSON.parse(text,(key,value)=>{
   check(!['__proto__','prototype','constructor'].includes(key));
   return value
  })}catch{throw error('invalid')}
  let state=doc?.state;const book=doc?.book;
  if(doc?.format===name&&state&&state.curve!==39){
   try{state=(typeof Empire!=='undefined'?Empire:require('./empire.js')).restore(state)}catch{throw error('invalid')}
  }
  check(doc?.format===name&&state?.version===17&&valid(state)&&Number.isSafeInteger(state.stamp)&&state.stamp>0);
  check(Array.isArray(book?.marks)&&book.marks.length===12&&book.marks.every(n=>[0,1,2].includes(n)));
  return {state,book}
 }
 function pack(state,book,valid){
  const text=JSON.stringify({format:name,state,book});
  decode(text,valid);
  return text
 }
 function connect(host,valid,{now=Date.now,timeout=20000,storage}={}){
  if(!host?.env?.USER_DATA_PATH||typeof host.getFileSystemManager!=='function'||typeof host.getCloudSaveManager!=='function')return null;
  const uploadPath=host.env.USER_DATA_PATH+'/shouzujie-v1.json',lastKey=name+':upload';
  let cloud,fs,active=false,next=0;
  try{next=Number(storage?.getItem(lastKey))||0}catch{}
  function call(api,method,options={}){
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(error('timeout')),timeout);
    const success=r=>{clearTimeout(timer);resolve(r)};
    const fail=e=>{clearTimeout(timer);reject(error(+e?.errno===400001?'rate':'network'))};
    try{
     const p=api[method]({...options,success,fail});
     if(typeof p?.then==='function')p.then(success,fail)
    }catch(e){fail(e)}
   })
  }
  async function run(task){
   check(!active,'busy');active=true;
   try{
    cloud??=host.getCloudSaveManager();fs??=host.getFileSystemManager();
    return await task()
   }finally{active=false}
  }
  async function list(){
   const result=await call(cloud,'getArchiveList');
   check(Array.isArray(result?.saves)&&result.saves.every(s=>typeof s?.name==='string'));
   const matches=result.saves.filter(s=>s.name===name);
   check(matches.length<=1,'conflict');
   const slot=matches[0]||null;
   if(slot)check(typeof slot.uuid==='string'&&slot.uuid&&typeof slot.fileId==='string'&&slot.fileId&&!(slot.saveSize>limit));
   return slot
  }
  function same(a,b){
   check(a?.uuid===b?.uuid&&a?.fileId===b?.fileId,'conflict')
  }
  // Download the actual file for the comparison, never render untrusted metadata.
  function inspect(){
   return run(async()=>{
    const slot=await list();
    if(!slot)return {slot:null};
    const file=await call(cloud,'getArchiveData',{archiveUUID:slot.uuid,archiveFileId:slot.fileId});
    check(typeof file?.filePath==='string'&&file.filePath);
    const read=await call(fs,'readFile',{filePath:file.filePath,encoding:'utf8'});
    return {slot,...decode(read?.data,valid)}
   })
  }
  function upload(slot,state,book,live){
   return run(async()=>{
    check(slot===null||slot?.uuid&&slot.fileId,'conflict');
    check(next<=now()||next>now()+60000,'rate');
    const data=pack(state,book,valid);
    const meta={name,summary:'累计购房 '+state.lifetime+' 套',playtime:Math.floor(state.time)};
    await call(fs,'writeFile',{filePath:uploadPath,encoding:'utf8',data});
    same(slot,await list());
    check(live(),'cancel');
    next=now()+60000;
    try{storage?.setItem(lastKey,String(next))}catch{}
    const args={archiveFilePath:uploadPath,archiveMetaData:meta};
    const uploaded=slot?await call(cloud,'updateArchive',{...args,archiveUUID:slot.uuid}):await call(cloud,'createArchive',args);
    // Do not accept an unrelated revision from a second list as our own upload.
    if(typeof uploaded?.uuid!=='string'||typeof uploaded?.fileId!=='string'||!uploaded.uuid||!uploaded.fileId||
     (slot&&(slot.uuid!==uploaded.uuid||slot.fileId===uploaded.fileId)))throw error('conflict');
    return {uuid:uploaded.uuid,fileId:uploaded.fileId}
   })
  }
  function verify(slot){
   return run(async()=>{check(slot?.uuid&&slot.fileId);same(slot,await list())})
  }
  return {inspect,upload,verify,lookup:()=>run(list)}
 }
 // Keep a separate checkpoint: the regular rotating local backup is overwritten every few seconds.
 function replace({storage,key,current,incoming,valid,write}){
  const backup=pack(current.state,current.book,valid);
  const {state,book}=decode(pack(incoming.state,incoming.book,valid),valid);
  const walkKey=key+'_walk_1',old=storage.getItem(walkKey);
  storage.setItem(key+':beforeRestore',backup);
  storage.setItem(walkKey,JSON.stringify(book));
  try{check(write(state),'storage')}catch(e){
   if(old===null)storage.removeItem(walkKey);else storage.setItem(walkKey,old);
   throw e
  }
  return state
 }
 // Write only against a slot previously acknowledged on this device. A new
 // install with a remote save must compare both records, even if local time is newer.
 function automatic(api,storage,{now=Date.now,onChange=()=>{}}={}){
  const anchor=name+':confirmed',switchKey=name+':disabled',conflictKey=name+':paused';
  let pending=false,blocked=false,due=0,status='waiting',enabled=true,emptyUntil=0;
  try{enabled=storage.getItem(switchKey)!=='1';blocked=storage.getItem(conflictKey)==='1';if(blocked)status='conflict'}catch{enabled=false}
  const setStatus=v=>{if(status!==v){status=v;onChange(v)}};
  function get(){
   const item=storage.getItem(anchor);
   if(item===null)return null;
   try{
    const a=JSON.parse(item);
    check(a?.uuid&&a?.fileId&&Number.isSafeInteger(a.stamp),'conflict');
    return a
   }catch{throw error('conflict')}
  }
  function pause(){
   blocked=true;try{storage.setItem(conflictKey,'1')}catch{}
   setStatus('conflict')
  }
  function remember(slot,state){
   if(!slot?.uuid||!slot?.fileId){pause();return false}
   try{
    storage.setItem(anchor,JSON.stringify({uuid:slot.uuid,fileId:slot.fileId,mapSeed:state.mapSeed,
     stamp:state.stamp,lifetime:state.lifetime,runs:state.runs,ads:state.adViews||0,at:now()}));
    storage.removeItem(conflictKey)
   }catch{pause();return false}
   blocked=false;due=now()+65000;setStatus('saved');return true
  }
  function toggle(value){
   storage.setItem(switchKey,value?'0':'1');enabled=value;
   due=0;setStatus(blocked?'conflict':'waiting')
  }
  async function tick(read,live){
   if(pending||!enabled||blocked||now()<due||!live())return;
   pending=true;
   try{
    if(now()<emptyUntil){
     const {state}=read();
     if(!state.lifetime&&!state.runs&&!state.earned)return
    }
    const a=get(),slot=await api.lookup();
    if(!enabled||!live())return;
    const {state,book}=read();
    if(a?.uuid!==slot?.uuid||a?.fileId!==slot?.fileId||
      (a&&(state.mapSeed!==a.mapSeed||state.stamp<a.stamp||state.runs<a.runs||
       state.lifetime<a.lifetime||(state.adViews||0)<a.ads))){pause();return}
    if(!state.lifetime&&!state.runs&&!state.earned){emptyUntil=now()+60000;return}
    if(a&&a.stamp===state.stamp){due=now()+10000;return}
    const snapshot={...state};
    setStatus('saving');
    const written=await api.upload(slot,snapshot,book,()=>enabled&&live());
    // If a tab lost ownership, a future comparison is safer than authorizing
    // whatever state is on disk now to overwrite an unrecognized revision.
    if(!live()){due=0;setStatus('waiting');return}
    remember(written,snapshot)
   }catch(e){
    if(['conflict','invalid'].includes(e?.code)){pause();return}
    due=now()+({busy:4000,cancel:2000,rate:10000}[e?.code]||30000);
    setStatus(['busy','cancel','rate'].includes(e?.code)?'waiting':'retry')
   }finally{pending=false}
  }
  return {tick,toggle,pause,remember,get blocked(){return blocked},get enabled(){return enabled},get status(){return enabled?status:'off'},
   get last(){try{return get()?.at||0}catch{return 0}}}
 }
 return {connect,replace,decode,pack,automatic}
})();
if(typeof module!=='undefined')module.exports=RentCloud;
