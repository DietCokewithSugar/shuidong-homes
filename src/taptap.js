// Only the H5 channel build can contact the injected TapTap runtime.
const RentTap=(()=>{
 // TapTap limits scores to 2^53-1. Count yuan for income and cents for rent
 // and compress only late-game amounts, preserving 13 significant digits.
 const base=1e13,block=9e12;
 function encode(i,n){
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
 // Open IDs are for an in-memory join only. Never match on rank or nickname.
 function playerKey(a){
  const id=a?.user?.openid;
  return typeof id==='string'&&id.length<=256&&id.trim()?id:''
 }
 function connect(host,boardId='',clock=globalThis,titleBoard=''){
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
  const ids=Array.isArray(boardId)?boardId:[];
  const world=ids.length===3&&new Set(ids).size===3&&ids.every(x=>/^[a-z0-9]{18}$/.test(x))&&typeof host?.getLeaderboardManager==='function';
  let sending=null,after=0;
  const sent=[0,0,0];
  // Cumulative best values make retries idempotent even after a missed callback.
  async function publish(values,force=false){
   if(!world||!Array.isArray(values)||values.length!==3)return false;
   if(sending)return sending;
   if(!force&&Date.now()<after)return false;
   const scores=[];
   for(let i=0;i<3;i++){
    const score=encode(i,values[i]);
    if(score>sent[i])scores.push({leaderboardId:ids[i],score})
   }
   if(!scores.length)return true;
   after=Date.now()+60000;
   sending=(async()=>{
    manager??=host.getLeaderboardManager();
    const res=await call('submitScores',{scores},7000);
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
  const titlesEnabled=world&&/^[a-z0-9]{18}$/.test(titleBoard)&&!ids.includes(titleBoard);
  let sentTitle=0,writingTitle=null,retryTitle=0;
  // A latest-value write can decrease or clear a title. Keep it out of best-score batches.
  async function publishTitle(score){
   if(!titlesEnabled||!Number.isSafeInteger(score)||score<1)return false;
   if(writingTitle)return false;
   if(sentTitle===score)return true;
   if(Date.now()<retryTitle)return false;
   writingTitle=(async()=>{
    manager??=host.getLeaderboardManager();
    const scores=[{leaderboardId:titleBoard,score}];
    const res=await call('submitScores',{scores},7000);
    const receipt=res?.results?.find(r=>r.leaderboardId===titleBoard);
    if(receipt?.scoreResult?.rawScore!==score)throw Error('unconfirmed');
    sentTitle=score;return true
   })().catch(()=>{
    sentTitle=0;retryTitle=Date.now()+60000;return false
   }).finally(()=>{writingTitle=null});
   return writingTitle
  }
  async function loadTitles(pending,live){
   const seen=new Set();
   let continuationToken='';
   for(let page=0;page<5&&pending.size&&live();page++){
    const options={leaderboardId:titleBoard,collection:'public',maxSize:200,continuationToken};
    const res=await call('loadLeaderboardScores',options,4500);
    if(!live()||!Array.isArray(res?.scores))return;
    for(const a of res.scores.slice(0,200)){
     const key=playerKey(a),entry=pending.get(key);
     if(!entry)continue;
     if(Number.isSafeInteger(a.score)&&a.score>1)entry.titleNumber=a.score;
     pending.delete(key)
    }
    continuationToken=res.nextContinuationToken;
    if(!res.isTruncated||typeof continuationToken!=='string'||!continuationToken||seen.has(continuationToken))return;
    seen.add(continuationToken)
   }
  }
  async function standings(i,live=()=>true){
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
   const myKey=playerKey(self),rows=[],pending=new Map();
   for(const raw of res.scores){
    const entry=row(raw);if(!entry)continue;
    const key=playerKey(raw);
    if(myKey&&key===myKey)entry.me=true;
    else if(titlesEnabled&&key)pending.set(key,entry);
    rows.push(entry)
   }
   // Paint the real scores first, even on clients without access to the test board.
   return {rows,mine,titles:loadTitles(pending,live).catch(()=>{})}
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
  return {get hasAd(){return hasAd&&!stale},hasRank:world||hasRank,world,watch,cancelLoad,showBoard,menuBottom,publish,publishTitle,standings}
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
