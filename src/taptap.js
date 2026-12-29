// Only the H5 channel build can contact the injected TapTap runtime.
const RentTap=(()=>{
 function connect(host,boardId='',clock=globalThis){
  let video=null,active=null,manager=null,opening=null,stale=false;
  const hasAd=typeof host?.createRewardedVideoAd==='function';
  const hasRank=!!boardId&&typeof host?.getLeaderboardManager==='function';
  function finish(job,reason){
   if(!job||job!==active)return;
   // A timed-out native player may still send a late close. Don't attach it
   // to a different receipt. Normal rent collection is always available.
   if(job.shown&&reason==='timeout')stale=true;
   active=null;clock.clearTimeout(job.timer);
   job.resolve(reason)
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
  return {get hasAd(){return hasAd&&!stale},hasRank,watch,showBoard,menuBottom}
 }
 // A carried deed counts only when originally bought. Ignore malformed counters.
 function units(s){
  const n=s.lifetime;
  return Number.isSafeInteger(n)&&n>=0&&s.totalGrades.reduce((a,b)=>a+b,0)===n?n:null
 }
 function eligible(s){
  return (s.time>=60||s.runs>0)&&s.gift?.seconds>=60&&Number.isFinite(s.gift.amount)&&s.gift.amount>0
 }
 return {connect,units,eligible}
})();
if(typeof module!=='undefined')module.exports=RentTap;
