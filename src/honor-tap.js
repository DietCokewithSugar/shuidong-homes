// No account information in the save. Replay ordinary unlocks once per session.
// TapTap treats repeated standard unlocks as a no-op. Never increment a step on retry.
const HonorTap=(()=>{
 function connect(host,items,clock=globalThis){
  if(typeof host?.createAchievementManager!=='function')return null;
  const ids=new Map(items.map(h=>[h.id,'szj_'+h.id]));
  const sent=new Set(),pending=new Map(),retry=new Map();
  let api,readyAt=0;
  function fail(id){
   if(!pending.has(id))return;
   pending.delete(id);retry.set(id,clock.Date.now()+60000)
  }
  function setup(){
   if(api)return true;
   if(readyAt>clock.Date.now())return false;
   try{
    const native=host.createAchievementManager({toastEnable:false});
    native.registerListener({
     onAchievementSuccess(code,info){
      // A WebView can return a real success after our request timed out.
      // Only acknowledge IDs we have actually attempted in this session.
      const id=info?.achievementId;
      if(pending.has(id)||retry.has(id)){pending.delete(id);retry.delete(id);sent.add(id)}
     },
     onAchievementFailure(id){fail(String(id))}
    });
    api=native;return true
   }catch{readyAt=clock.Date.now()+60000;return false}
  }
  function sync(got){
   if(!got.length)return;
   const now=clock.Date.now();
   for(const [id,at] of pending)if(now-at>=20000)fail(id);
   // Rebuild from the current save, including after a restore or rebirth.
   // New unlocks precede retries, then oldest failure first. Repeated
   // outages must not let the first three IDs starve a new city medal.
   const due=[];
   for(const key of new Set(got)){
    const id=ids.get(key);
    if(id&&!sent.has(id)&&!pending.has(id)&&(retry.get(id)??0)<=now)due.push(id)
   }
   if(!due.length||!setup())return;
   due.sort((a,b)=>(retry.get(a)||0)-(retry.get(b)||0));
   for(const id of due.slice(0,3)){
    retry.delete(id);pending.set(id,now);
    try{api.unlockAchievement({achievementId:id})}catch{fail(id)}
   }
  }
  function open(){
   if(!setup())return false;
   try{api.showAchievements();return true}catch{return false}
  }
  return {sync,open}
 }
 // Only the player's explicit request can start an authorization prompt.
 function profile(host,{interactive=true,verified=false}={}){
  if(typeof host?.getUserInfo!=='function')return null;
  return new Promise((resolve,reject)=>{
   let done=false;
   const timeout=setTimeout(()=>finish(),12000);
   function finish(data){
    if(done)return;
    done=true;clearTimeout(timeout);
    const u=data?.userInfo;
    if(!u||typeof u.nickName!=='string'||!u.nickName.trim()){reject(Error('profile'));return}
    let url='';
    try{
     const v=new URL(u.avatarUrl);
     if(v.protocol==='https:'&&!v.username&&!v.password&&/\.(tapimg|taptap)\.(com|cn)$/.test(v.hostname))url=v.href
    }catch{}
    resolve({name:Array.from(u.nickName.trim()).slice(0,32).join(''),url})
   }
   const fail=()=>finish();
   function get(){
    if(done)return;
    try{host.getUserInfo({lang:'zh_CN',withCredentials:false,success:finish,fail})}catch{fail()}
   }
   const allow=()=>{
    if(done)return;
    try{
     if(!interactive){fail();return}
     if(typeof host.authorize==='function')host.authorize({scope:'scope.userInfo',success:get,fail});
     else get()
    }catch{fail()}
   };
   const settings=()=>{
    if(done)return;
    try{
     if(typeof host.getSetting==='function')host.getSetting({success:r=>r?.authSetting?.['scope.userInfo']?get():allow(),fail});
     else allow()
    }catch{fail()}
   };
   if(!verified&&typeof host.requirePrivacyAuthorize==='function')host.requirePrivacyAuthorize({success:settings,fail});
   else settings()
  })
 }
 return {connect,profile}
})();
if(typeof module!=='undefined')module.exports=HonorTap;
