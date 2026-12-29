// Retired development contracts always deliver into rental inventory.
function createTower({estate,entry,plans,rental,unitCost,integer}){
 const eps=1e-7,land=s=>estate(s,4),unit=i=>unitCost(4,i+10);
 const open=s=>s.offices[4]?.opened??s.time;
 const week=(s,t)=>Math.floor((t-open(s)+eps)/120)%3;
 const percent=(n,k)=>Math.max(1,Math.round(n*k/100));
 function terms(i,n,lease){
  if(!lease||!n)return [0,0,0];
  if(i===0)return [percent(n,[0,40,30,20][lease]),[0,25,32,40][lease],60];
  return [null,[2,35,75],[5,20,90],[percent(n,20),10,90],[2,30,120]][i]
 }
 const locked=(d,i)=>d.blocks?.rentals.reduce((n,x)=>n+(x.i===i?x.q:0),0)||0;
 function deliver(s,p){
  const d=land(s);
  if(p!==d.project||s.time+eps<p.end)return false;
  const {i,share:kept,tier}=p,n=0,cash=p.mode===2?p.refund:0;
  const after=kept*rental(s,4,i+10);
  const b=d.blocks??={old:d.stock.slice(),basis:[0,0,0,0,0],history:[],rentals:[],extra:0};
  d.stock[i]+=kept;
  if(kept)b.basis[i]+=p.cost;
  const row={i,mode:p.mode,phase:p.phase,lease:p.lease,tier,q:p.q,kept,n,
   cost:p.cost,cash,margin:kept?0:cash-p.cost,at:s.time,rate:after+p.bonus,after,extra:p.bonus*p.term,term:p.term};
  b.history=[row,...b.history].slice(0,8);
  if(p.q)b.rentals.push({i,q:p.q,lease:p.lease,at:s.time,end:s.time+p.term,bonus:p.bonus,basis:p.basis,share:p.share});
  const book=entry(s,4);
  if(p.share){
   book.builds|=(1<<p.mode)|(i===4?4:0);
   (book.photos??={})[i]??={n,q:p.q,share:p.share};
   if(i===0&&!p.q&&!s.seen.includes('nyPublic'))s.seen.push('nyPublic')
  }
  d.built[i]++;d.project=null;s.money+=cash;
  return true
 }
 function advance(s,d,from){
  const b=d.blocks;
  if(!b?.rentals.length)return false;
  let changed=false;
  for(let k=b.rentals.length-1;k>=0;k--){
   const a=b.rentals[k];
   b.extra+=a.bonus*(Math.min(a.end,s.time)-from);
   if(a.end>s.time+eps)continue;
   if(a.i===0&&!s.seen.includes('nyBand'))s.seen.push('nyBand');
   b.rentals.splice(k,1);changed=true
  }
  return changed
 }
 function stage(s,p){
  if(s.time>=p.end-eps)return 2;
  return s.time>=p.end-p.seconds/2?1:0
 }
 function shape(s,d){
  const p=d.project;
  if(p?.edition)return [stage(s,p),p.q,0,p.share];
  const r=d.blocks?.history[0];
  if(r&&!p)return [3,r.at+r.term>s.time+eps?r.q:0,r.n,r.kept+r.n]
 }
 const ok=x=>Number.isFinite(x)&&x>=0;
 function contract(a){
  if(!integer(a.i,4)||!integer(a.lease,a.i?1:3)||!ok(a.basis)||!ok(a.bonus)||
   ![plans[a.i][1],plans[a.i][1]/2,0].includes(a.share)||(!a.share&&a.lease))return false;
  const [q,pct,t]=terms(a.i,a.share,a.lease);
  const bonus=t?Math.floor(Math.min(q*a.basis*t*pct/100,a.share*unit(a.i)*8/100))/t:0;
  return q===a.q&&a.bonus===bonus&&(a.edition?t===a.term:Math.abs(t-(a.end-a.at))<eps)
 }
 function valid(s,d,r){
  const p=d.project,b=d.blocks;
  if(p?.edition!==undefined&&(p.edition!==1||!contract(p)||!integer(p.at)||p.at>Math.ceil(s.time)||
    p.end!==p.at+p.seconds||p.phase!==week(s,p.end)||!integer(p.tier,2)||!integer(p.keep,p.share)||p.keep<p.q))return false;
  if(d.plan&&(!integer(d.plan.i,4)||!integer(d.plan.mode,2)))return false;
  if(r.photos&&!Object.entries(r.photos).every(([k,v])=>integer(+k,4)&&integer(v.share,plans[k][1])&&integer(v.n,v.share)&&integer(v.q,v.share-v.n)))return false;
  if(!b)return true;
  if(!ok(b.extra)||![b.old,b.basis].every(a=>Array.isArray(a)&&a.length===5&&a.every(ok))||
   !Array.isArray(b.rentals)||b.rentals.length>2||!Array.isArray(b.history)||b.history.length>8)return false;
  if(!b.rentals.every(a=>a.q>0&&a.at<=s.time&&ok(a.at)&&a.end>s.time&&contract(a)))return false;
  if(!b.history.every(a=>integer(a.i,4)&&integer(a.mode,2)&&integer(a.tier,2)&&integer(a.phase,2)&&
    integer(a.lease,3)&&integer(a.n,30)&&integer(a.kept,30)&&integer(a.q,a.kept)&&
    [a.cost,a.cash,a.at,a.rate,a.after,a.extra,a.term].every(ok)&&Number.isFinite(a.margin)))return false;
  return b.old.every((n,i)=>integer(n,d.stock[i]-locked(d,i))&&(n===d.stock[i])===(b.basis[i]===0))
 }
 return {locked,deliver,advance,shape,valid}
}
if(typeof module!=='undefined')module.exports=createTower;
