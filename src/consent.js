// Keep consent out of the save. A restore, rebirth or legacy opt-in cannot grant it.
const RentConsent=(()=>{
 const version=2,features=['cloud','rank','honors','avatar'];
 const record=(values={})=>{
  const agreed=values.agreed===true;
  return {version,agreed,...Object.fromEntries(features.map(k=>[k,agreed&&values[k]===true]))}
 };
 function parse(raw){
  try{
   const x=JSON.parse(raw);
   if([1,version].includes(x?.version)&&['agreed',...features].every(k=>typeof x[k]==='boolean')){
    // The new disclosure includes the platform avatar on the list.
    return record(x.version===1?{...x,rank:false}:x)
   }
  }catch{}
  return null
 }
 // Only an explicit save may open a native authorization dialog. Re-entry is silent.
 function native(host,interactive,timeout=12000){
  const method=interactive&&typeof host?.requirePrivacyAuthorize==='function'?'requirePrivacyAuthorize':'getPrivacySetting';
  if(typeof host?.[method]!=='function')return Promise.resolve(true);
  return new Promise(resolve=>{
   const done=ok=>{clearTimeout(timer);resolve(ok)};
   const timer=setTimeout(()=>done(false),timeout);
   try{host[method]({success:r=>done(method==='requirePrivacyAuthorize'||r?.needAuthorization===false),fail:()=>done(false)})}
   catch{done(false)}
  })
 }
 function open(storage,namespace,host){
  const key=namespace+':consent';
  const read=()=>{try{return parse(storage.getItem(key))}catch{return null}};
  let choice=read(),allowed=false,revision=0;
  async function resume(){
   const id=++revision;
   allowed=false;
   if(choice&&features.some(k=>choice[k])){
    const ok=await native(host,false);
    if(id===revision)allowed=ok
   }
  }
  async function save(input){
   const id=++revision;
   let next=record(input);
   const use=features.some(k=>next[k]);
   const ok=!use||allowed||await native(host,true);
   if(id!==revision)return null;
   if(!ok)next=record({agreed:next.agreed});
   let stored=true;
   try{storage.setItem(key,JSON.stringify(next))}
   catch{
    // Don't silently reactivate a previous grant when a write failed.
    stored=false;next=record({agreed:next.agreed});
    try{storage.removeItem(key)}catch{}
   }
   choice=next;allowed=ok&&use&&stored;
   return {stored,ok}
  }
  function reload(){choice=read();return resume()}
  return {key,save,resume,reload,get ready(){return !!choice},get agreed(){return !!choice?.agreed},
   get values(){return record(choice||{})},get verified(){return allowed},
   can:k=>allowed&&features.includes(k)&&choice?.[k]===true}
 }
 return {open,parse,record}
})();
if(typeof module!=='undefined')module.exports=RentConsent;
