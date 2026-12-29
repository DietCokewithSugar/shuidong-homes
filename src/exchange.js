// Validate historical sale quotes before reimbursing unsold property.
function createExchange({estate,tradeBase,integer}){
 const U=tradeBase(3)/100,eps=1e-7;
 const odds=[[100,40,10],[100,75,25],[100,85,60]];
 const adjustments=[-6,-2,6,2],prices=[78,92,65,94,107],values=[80,94,86,94,109],costs=[10,14,8];
 const rentRate=4*U/60,period=t=>Math.floor((t+eps)/60),phase=t=>period(t)%4;
 const cost=k=>k<0?0:costs[k]*U;
 const live=s=>estate(s,3)?.deals.filter(a=>a.sh)||[];
 const due=(a,j)=>a.until||a.at+j*30;
 // Do not consume any of the property quality draws. A buyer's reservation
 // follows the listing even if the player changes screens or reloads.
 function budget(seed,cycle,i,j){
  let n=(seed+Math.imul(1151,cycle)+i*331+j*83)>>>0;
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)%100
 }
 function card(t,i,seed=1){
  const round=period(t),p=round%4,first=(i+Math.floor(round/2))%3;
  const second=(first+1+(Math.floor(round/4)+i)%2)%3;
  const who=[first,second,3-first-second];
  const trait=who[(round+i)%2];
  return {price:(prices[i]+adjustments[p])*U,repair:i===2?19*U:0,
   trait,who,attitudes:who.map((_,j)=>(round+2*i+j+2)%3),rolls:who.map((_,j)=>budget(seed,round,i,j))}
 }
 function visitor(a,j){
  const style=a.style,p=phase(due(a,j)),buyer=a.who[j],match=style===buyer,rare=match&&style===a.trait;
  const planning=a.i===3&&j===1&&phase(a.at)===0&&p===1;
  const base=(values[a.i]+adjustments[p]+(match?18:0)+(rare?6:0)+(planning?8:0))*U+cost(style)/2;
  return {rare,base,mood:a.attitudes[j]}
 }
 function advance(s,d){
  let changed=false;
  for(const a of d.deals)if(a.sh&&a.rented&&a.until<=s.time+eps){a.rented=false;changed=true}
  return changed
 }
 function valid(s,d,r){
  const finite=n=>Number.isFinite(n)&&n>=0,small=i=>integer(i,2);
  const record=v=>v&&integer(v.i,4)&&integer(v.buyer+1,3)&&integer(v.style+1,3)&&
   [v.seconds,v.cash,v.quote,v.cost,v.rent].every(finite)&&Number.isFinite(v.profit)&&typeof v.agency==='boolean';
  if(d.marketSeed!==undefined&&!integer(d.marketSeed,4294967295))return false;
  if(d.history&&(!Array.isArray(d.history)||d.history.length>8||!d.history.every(record)))return false;
  if(d.sold&&!record(d.sold))return false;
  if(r.gallery&&(!Object.entries(r.gallery).every(([k,v])=>record(v)&&v.buyer>=0&&k===String(v.i*3+v.buyer)&&Number.isFinite(v.best))))return false;
  if(d.starts&&(!Array.isArray(d.starts)||d.starts.length>2||!d.starts.every(t=>finite(t)&&t<=s.time+eps)))return false;
  const open=live(s);if(open.length>2||open.filter(a=>a.agency).length>1)return false;
  return open.every(a=>{
   if(a.sh!==true||!d.starts||typeof a.agency!=='boolean'||a.agency&&a.i>1||![-1,d.route].includes(a.route)||
    a.renovation!==cost(a.style)||a.rented!==!!(a.until>s.time+eps)||a.until!==undefined&&
    (!finite(a.until)||a.agency||a.until<a.at+60-eps||a.until>s.time+60+eps))return false;
   const ref=card(a.at,a.i,d.marketSeed);
   if(!['price','repair','who','attitudes','trait','rolls'].every(k=>JSON.stringify(ref[k])===JSON.stringify(a[k])))return false;
   const q=a.ask;if(!q)return true;
   if(!small(q.j)||!small(q.k)||!q.k||!finite(q.end)||q.end>s.time+10+eps||q.end<due(a,q.j)+10-eps||
     (q.j===2)!==!!a.until||a.rented||a.style!==a.who[q.j])return false;
   const v=visitor(a,q.j),accepted=a.rolls[q.j]<odds[v.mood][q.k];
   const bonus=q.k===2&&v.rare&&a.route===1?12:0;
   const change=accepted?([0,6,14][q.k]+bonus):-6;
   return q.accepted===accepted&&q.quote===v.base+change*U
  })
 }
 return {rentRate,live,advance,valid}
}
if(typeof module!=='undefined')module.exports=createExchange;
