// Compare only the same unowned property, at the same instant. This module
// cannot settle time, spend money, consume RNG or issue a reward.
const RentForecast=(()=>{
 const ceil=(x,y)=>(x+y-1n)/y;
 // The boost consumes foreground time. Integrate the unboosted tail instead
 // of extending a temporary multiplier across the entire wait.
 function waitMs(gap,normal,seasonMs=0){
  if(gap<=0n)return 0;
  if(normal<=0n)return Infinity;
  const full=ceil(gap*1000n,normal),left=BigInt(seasonMs);
  return Number(full<=2n*left?ceil(full,2n):full-left)
 }
 function target(E,s,c=s.city,except=-1){
  if(s.starter||!s.offices[c])return null;
  const h=s.offices[c].h,t=E.catalog[c].findIndex((_,i)=>i!==except&&!h[i]?.n);
  if(t<0)return null;
  const cost=E.due(s,c,t),cash=E.cash(s),normal=E.normalX(s);
  const seasonMs=Math.max(0,Math.round((s.season?.left||0)*1000));
  const ms=waitMs(cost-cash,normal,seasonMs);
  const progress=cash>=cost?1000:Number(cash*1000n/cost);
  return {c,t,cost,cash,normal,seasonMs,ms,progress,landmark:t===9}
 }
 // When the player is about to buy the current objective, compare the NEXT
 // unowned building in both paths. The time to a house just bought is zero
 // and can never count as time saved.
 const forOrder=(E,s,i)=>target(E,s,s.city,i);
 function delta(goal,after){
  const before=goal.ms;
  if(!Number.isFinite(before)||!Number.isFinite(after))return null;
  // Show a consistent whole-second pair, but do not advertise a time saving
  // when the two times differ by less than a second.
  const from=Math.ceil(before/1000),to=Math.ceil(after/1000);
  const seconds=Math.abs(before-after)<1000?0:from-to;
  return {c:goal.c,t:goal.t,from,to,seconds}
 }
 function offer(E,s,goal,i,n=1){
  if(!goal||goal.t===i||!Number.isFinite(goal.ms)||!Number.isSafeInteger(n)||n<=0)return null;
  const cost=E.due(s,goal.c,i,n);
  if(cost>goal.cash)return null;
  const base=goal.normal+E.marginalNormalX(s,goal.c,i,n);
  const after=waitMs(goal.cost-goal.cash+cost,base,goal.seasonMs);
  return {...delta(goal,after),i,n}
 }
 // Use the ledger *after* the real purchase (including all quality premiums).
 function receipt(E,s,goal){
  if(!goal||goal.c!==s.city||s.offices[goal.c].h[goal.t]?.n)return null;
  const after=waitMs(goal.cost-E.cash(s),E.normalX(s),goal.seasonMs);
  return delta(goal,after)
 }
 function best(E,s,goal,qty=1){
  if(!goal||!Number.isFinite(goal.ms)||goal.ms<=10000)return null;
  let chosen=null;
  for(let i=0;i<goal.t;i++){
   const n=typeof qty==='function'?qty(i):qty||E.maxBuy(s,goal.c,i);
   const p=offer(E,s,goal,i,n);
   if(p&&p.seconds>=3&&(!chosen||p.seconds>chosen.seconds))chosen=p
  }
  return chosen
 }
 function duration(sec){
  if(!Number.isFinite(sec))return '待收租';
  if(sec>=86400)return Math.floor(sec/86400)+'天'+(Math.floor(sec/3600)%24||0)+'小时';
  if(sec>=3600)return Math.floor(sec/3600)+'小时'+Math.floor(sec/60)%60+'分';
  if(sec>=60)return Math.floor(sec/60)+'分'+(sec%60?sec%60+'秒':'');
  return sec+'秒'
 }
 const time=ms=>ms===0?'现在可买':!Number.isFinite(ms)?'待收租':'约'+duration(Math.ceil(ms/1000));
 return {target,forOrder,offer,receipt,best,waitMs,duration,time}
})();
if(typeof module!=='undefined')module.exports=RentForecast;
