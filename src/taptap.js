// Only the H5 channel build can contact the injected TapTap runtime.
const RentTap=(()=>{
 // TapTap limits scores to 2^53-1. Count yuan for income and cents for rent
 // and compress only late-game amounts, preserving 13 significant digits.
 const base=1e13,block=9e12;
 // Collection points are whole numbers. Never apply currency encoding to them.
 const G=typeof Garage!=='undefined'?Garage:require('./garage.js');
 const carPoints=n=>Number.isSafeInteger(n)&&(n===0||n>=10&&n<=G.maxScore)?n:null;
 function encode(i,n){
  if(i===3)return carPoints(n);
  if(typeof n==='string'&&i!==2){
   if(!/^\d{1,300}(?:\.\d+)?$/.test(n))return null;
   const [whole,part='']=n.split('.');
   let v=BigInt(whole);
   if(i===1)v=v*100n+BigInt((part+'000').slice(0,2))+BigInt((part[2]||'0')>='5');
   const digits=String(v);
   if(digits.length<=13)return Number(v);
   return base+(digits.length-14)*block+Number(digits.slice(0,13))-1e12
  }
  if(!Number.isFinite(n)||n<0)return null;
  if(i===2)return Number.isSafeInteger(n)?n:null;
  if(i===1)n=Math.round(n*100);
  if(!Number.isFinite(n))return null;
  if(n<base)return Math.floor(n);
  const exp=Number(n.toExponential().split('e')[1]);
  const mant=Math.min(base-1,Math.max(1e12,Math.floor(n/10**(exp-12))));
  return base+(exp-13)*block+mant-1e12
 }
 function decode(i,n){
  if(i===3)return carPoints(n);
  if(!Number.isSafeInteger(n)||n<0)return null;
  if(i===2)return n;
  if(n<base)return i===1?n/100:n;
  const v=(1e12+(n-base)%block)*10**(1+Math.floor((n-base)/block));
  return Number.isFinite(v)?(i===1?v/100:v):null
 }
 // Use only the platform image variants, never a URL from a name or a save.
 function avatarURL(image){
  for(const raw of typeof image==='string'?[image]:[image?.smallUrl,image?.mediumUrl,image?.url,image?.originalUrl]){
   if(typeof raw!=='string'||raw.length>2048)continue;
   try{
    const u=new URL(raw);
    if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&/(^|\.)(tapimg|taptap)\.(com|cn)$/.test(u.hostname))return u.href
   }catch{}
  }
  return ''
 }
 function publicPlayer(entry){
  const name=entry?.user?.name;
  const cleaned=typeof name==='string'?name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim():'';
  const avatar=avatarURL(entry?.user?.avatar);
  return {name:Array.from(cleaned).slice(0,48).join('')||'玩家',...(avatar?{avatar}:{})}
 }
 // Compare the SDK's own row in memory. Never match by rank or nickname.
 function playerKey(a){
  const id=a?.user?.openid;
  return typeof id==='string'&&id.length<=256&&id.trim()?id:''
 }
 function connect(host,boardId='',clock=globalThis){
  let video=null,active=null,manager=null,opening=null,stale=false;
  const hasAd=typeof host?.createRewardedVideoAd==='function';
  const hasRank=typeof boardId==='string'&&!!boardId&&typeof host?.getLeaderboardManager==='function';
  function finish(job,reason){
   if(!job||job!==active)return;
   // A timed-out native player may still send a late close. Don't attach it
   // to a different receipt. Normal rent collection is always available.
   if(job.shown&&reason==='timeout')stale=true;
   active=null;clock.clearTimeout(job.timer);
   job.resolve(reason)
  }
  function cancelLoad(){
   if(!active||active.shown)return false;
   finish(active,'cancelled');return true
  }
  function watch(){
   if(!hasAd||stale||active)return Promise.resolve('unavailable');
   return new Promise(resolve=>{
    const job=active={resolve,shown:false};
    function timeout(ms){
     clock.clearTimeout(job.timer);
     job.timer=clock.setTimeout(()=>finish(job,'timeout'),ms)
    }
    timeout(12000);
    try{
     if(!video){
      const v=host.createRewardedVideoAd({orientation:'portrait'});
      v.onError(()=>{if(video===v)finish(active,'unavailable')});
      v.onClose(result=>{
       if(video===v&&active?.shown)finish(active,result?.isEnded===true?'complete':'skipped')
      });
      video=v
     }
     const show=()=>{
      if(active!==job)return;
      job.shown=true;timeout(180000);
      return video.show()
     };
     Promise.resolve(video.load()).then(show).catch(()=>finish(job,'unavailable'))
    }catch{finish(job,'unavailable')}
   })
  }
  function call(method,options,timeout){
   return new Promise((resolve,reject)=>{
    const timer=clock.setTimeout(()=>reject(Error('timeout')),timeout);
    const done=fn=>value=>{clock.clearTimeout(timer);fn(value)};
    const callback={onSuccess:done(resolve),onFailure:done(reject)};
    try{manager[method]({...options,callback})}catch(err){callback.onFailure(err)}
   })
  }
  const ids=Array.isArray(boardId)?[...boardId]:[];
  const world=[3,4].includes(ids.length)&&new Set(ids).size===ids.length&&ids.every(x=>typeof x==='string'&&/^[a-z0-9]{18}$/.test(x))&&typeof host?.getLeaderboardManager==='function';
  const carBoard=world&&ids.length===4;
  let sending=null,after=0;
  const sent=ids.map(()=>0);
  // Cumulative best values make retries idempotent even after a missed callback.
  async function publish(values,force=false){
   if(!world||!Array.isArray(values)||values.length!==ids.length)return false;
   if(sending)return sending;
   if(!force&&Date.now()<after)return false;
   const scores=[];
   for(let i=0;i<ids.length;i++){
    const score=encode(i,values[i]);
    if(score===null)return false;
    if(score>sent[i])scores.push({leaderboardId:ids[i],score})
   }
   if(!scores.length)return true;
   after=Date.now()+60000;
   sending=(async()=>{
    manager??=host.getLeaderboardManager();
    let res;
    try{res=await call('submitScores',{scores},7000)}
    catch(err){
     // A test-only fourth board can reject the entire batch. Preserve updates
     // to the other three. All boards use best scores, never a running sum.
     const established=scores.filter(v=>v.leaderboardId!==ids[3]);
     if(!carBoard||!established.length||established.length===scores.length)throw err;
     res=await call('submitScores',{scores:established},7000)
    }
    let ok=true;
    for(const item of scores){
     const result=res?.results?.find(r=>r.leaderboardId===item.leaderboardId);
     const i=ids.indexOf(item.leaderboardId);
     if(result?.scoreResult?.rawScore>=item.score)sent[i]=item.score;
     else ok=false
    }
    return ok
   })().catch(()=>false).finally(()=>{sending=null});
   return sending
  }
  async function standings(i){
   if(!world||!Number.isInteger(i)||!ids[i])throw Error('unavailable');
   manager??=host.getLeaderboardManager();
   const params={leaderboardId:ids[i],collection:'public'};
   const res=await call('loadLeaderboardScores',{...params,maxSize:100},9000);
   if(!Array.isArray(res?.scores))throw Error('unavailable');
   const row=a=>{
    const value=decode(i,a?.score);
    if(!Number.isSafeInteger(a?.rank)||a.rank<1||value===null)return null;
    return {rank:a.rank,...publicPlayer(a),value}
   };
   let self=res.leaderboard?.score,mine=row(self);
   if(!mine&&typeof manager.loadCurrentPlayerLeaderboardScore==='function'){
    try{
     self=(await call('loadCurrentPlayerLeaderboardScore',params,4500))?.currentUserScore;
     mine=row(self)
    }catch{}
   }
   const myKey=playerKey(self),rows=[];
   for(const raw of res.scores.slice(0,100)){
    const entry=row(raw);if(!entry)continue;
    const key=playerKey(raw);
    if(myKey&&key===myKey)entry.me=true;
    rows.push(entry)
   }
   return {rows,mine}
  }
  // The user initiates both submission and display. Best-score retries are idempotent.
  function showBoard(n,notice){
   if(!hasRank||!Number.isSafeInteger(n)||n<0)return Promise.resolve(false);
   if(opening)return opening;
   opening=(async()=>{
    manager??=host.getLeaderboardManager();
    if(n>0)try{
     await call('submitScores',{scores:[{leaderboardId:boardId,score:n}]},4500)
    }catch{notice('成绩未同步，稍后可重试')}
    await call('openLeaderboard',{leaderboardId:boardId,collection:'public'},120000);
    return true
   })().catch(()=>{notice('排行榜暂时打不开');return false}).finally(()=>{opening=null});
   return opening
  }
  function menuBottom(){
   try{
    const y=host?.getMenuButtonBoundingClientRect?.()?.bottom;
    return Number.isFinite(y)&&y>0?Math.ceil(y):0
   }catch{return 0}
  }
  return {get hasAd(){return hasAd&&!stale},hasRank:world||hasRank,world,carBoard,watch,cancelLoad,showBoard,menuBottom,publish,standings}
 }
 // A carried deed counts only when originally bought. Ignore malformed counters.
 function units(s){
  const n=s.lifetime;
  return Number.isSafeInteger(n)&&n>=0&&s.totalGrades.reduce((a,b)=>a+b,0)===n?n:null
 }
 function eligible(s){
  return (s.time>=60||s.runs>0)&&s.gift?.seconds>=60&&Number.isFinite(s.gift.amount)&&s.gift.amount>0
 }
 return {connect,units,eligible,encode,decode,avatarURL}
})();
if(typeof module!=='undefined')module.exports=RentTap;
