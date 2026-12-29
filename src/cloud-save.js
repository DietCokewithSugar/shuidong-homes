// One opt-in, account-scoped TapTap slot. Never treat a failed listing as an empty slot.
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
  const state=doc?.state,book=doc?.book;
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
    if(slot)await call(cloud,'updateArchive',{...args,archiveUUID:slot.uuid});
    else await call(cloud,'createArchive',args)
   })
  }
  function verify(slot){
   return run(async()=>{check(slot?.uuid&&slot.fileId);same(slot,await list())})
  }
  return {inspect,upload,verify}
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
 return {connect,replace,decode,pack}
})();
if(typeof module!=='undefined')module.exports=RentCloud;
