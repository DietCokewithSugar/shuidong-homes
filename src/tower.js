// Fifth Avenue. A signed project freezes its buyers and first-rent premium.
// Pricing, practice and settlement share the same functions.
function createTower({estate,entry,plans,proposal,rental,level,unitCost,pay,spare,integer}){
 const eps=1e-7,land=s=>estate(s,4),unit=i=>unitCost(4,i+10);
 const weeks=['平常周','企业迁入周','设计展周'],prices=['快售','标准','精选'];
 const names=['阿遥的巡演乐队','顾桐的影棚','星河科技','连锁超市','许岚的展馆'];
 const titles=['公开带看','整层价','小组价','专用价'];
 const weekly=[[100,60,30],[100,100,40],[100,70,60]];
 const open=s=>s.offices[4]?.opened??s.time;
 const week=(s,t)=>Math.floor((t-open(s)+eps)/120)%3;
 const phaseEnd=(s,t)=>open(s)+120*(Math.floor((t-open(s)+eps)/120)+1);
 const percent=(n,k)=>Math.max(1,Math.round(n*k/100));
 function terms(i,n,lease){
  if(!lease||!n)return [0,0,0];
  if(i===0)return [percent(n,[0,40,30,20][lease]),[0,25,32,40][lease],60];
  return [null,[2,35,75],[5,20,90],[percent(n,20),10,90],[2,30,120]][i]
 }
 function preview(s,i,mode,lease=0){
  const route=land(s)?.route??-1,p=proposal(s,4,i,mode,route);
  const at=Math.ceil(s.time),end=at+p.seconds,phase=week(s,end);
  const [q,pct,term]=terms(i,p.share,lease),basis=rental(s,4,i+10);
  const extra=Math.floor(Math.min(q*basis*term*pct/100,p.share*unit(i)*8/100));
  return {...p,edition:1,i,mode,route,at,end,phase,lease,q,term,pct,basis,bonus:term?extra/term:0}
 }
 const payback=(gap,rate,term,after)=>!gap?0:gap<=rate*term?gap/rate:after?term+(gap-rate*term)/after:Infinity;
 function sale(s,p,tier=0,keep=0){
  const {i,share,q,phase,bonus,term,cost}=p,free=share-q;
  let ratio=weekly[phase][tier];
  if(i===3&&q&&tier===1)ratio=Math.min(100,ratio+20);
  let cap=free?Math.max(1,Math.floor(free*ratio/100)):0;
  if(i===1&&q&&tier===2)cap=Math.max(0,cap-2);
  const n=Math.min(cap,share-Math.max(q,Math.min(keep,share))),kept=share-n;
  const price=Math.round(unit(i)*[114,122,132][tier]/100);
  const cash=p.mode===2?p.refund:price*n,after=kept*rental(s,4,i+10),rate=after+bonus;
  const gap=Math.max(0,cost-cash),margin=cash-(share?Math.floor(cost*n/share):cost);
  const recover=payback(gap,rate,term,after);
  return {n,cap,unit:price,cash,kept,rate,after,gap,margin,recover}
 }
 function start(s,i,mode,{lease=0,tier=0,keep=0,phase,allowReserve=false}={}){
  const d=land(s);
  if(!d||d.project||!integer(i,4)||!integer(mode,2)||i>level(s,4)||
   !integer(lease,mode===2?0:i?1:3)||!integer(tier,2))return false;
  const p=preview(s,i,mode,lease);
  if(!integer(keep,p.share)||phase!==undefined&&phase!==p.phase||
    !allowReserve&&s.money-p.cost<s.reserve||!pay(s,p.cost))return false;
  d.project={...p,tier,keep:Math.max(p.q,keep)};
  return true
 }
 const locked=(d,i)=>d.blocks?.rentals.reduce((n,x)=>n+(x.i===i?x.q:0),0)||0;
 function deliver(s,p,n,tier=p.tier){
  const d=land(s);
  if(p!==d.project||s.time+eps<p.end||!integer(tier,2)||!integer(n,p.share-p.q))return false;
  const v=sale(s,p,tier,p.share-n);
  if(v.n!==n)return false;
  // The old and new inventories share rental capacity, never resale prices.
  const b=d.blocks??={old:d.stock.slice(),basis:[0,0,0,0,0],history:[],rentals:[],extra:0};
  const i=p.i;
  d.stock[i]+=v.kept;
  if(v.kept)b.basis[i]+=p.cost-(v.cash-v.margin);
  const row={i,mode:p.mode,phase:p.phase,lease:p.lease,tier,q:p.q,kept:v.kept,n,
   cost:p.cost,cash:v.cash,margin:v.margin,at:s.time,rate:v.rate,after:v.after,extra:p.bonus*p.term,term:p.term};
  b.history=[row,...b.history].slice(0,8);
  if(p.q)b.rentals.push({i,q:p.q,lease:p.lease,at:s.time,end:s.time+p.term,bonus:p.bonus,basis:p.basis,share:p.share});
  const book=entry(s,4);
  if(p.share){
   book.builds|=(1<<p.mode)|(i===4?4:0);
   (book.photos??={})[i]??={n,q:p.q,share:p.share};
   if(i===0&&!p.q&&!s.seen.includes('nyPublic'))s.seen.push('nyPublic')
  }
  d.built[i]++;d.project=null;s.money+=v.cash;
  return true
 }
 function inventory(s,i){
  const d=land(s),b=d.blocks,total=d.stock[i],old=b?.old[i]??total,held=total-old;
  const free=spare(s,4,i+10);
  // Existing occupancies use legacy titles first. Contracted teams always use new stock.
  const recent=Math.min(held-locked(d,i),free);
  return {old,held,free,legacy:free-recent,recent}
 }
 function exitQuote(s,i,legacy,n){
  const d=land(s),v=inventory(s,i),max=legacy?v.legacy:v.recent;
  const price=legacy?proposal(s,4,i,0).unit:Math.round(unit(i)*92/100);
  if(!integer(n,max)||!n)return null;
  const basis=legacy?null:Math.floor(d.blocks.basis[i]*n/v.held);
  return {max,price,cash:price*n,loss:n*rental(s,4,i+10),basis}
 }
 function sell(s,i,n,legacy){
  const d=land(s),b=d.blocks;
  if(legacy===undefined)legacy=inventory(s,i).legacy>=n;
  const v=exitQuote(s,i,legacy,n);
  if(!v)return false;
  if(legacy)b.old[i]-=n;else b.basis[i]-=v.basis;
  d.stock[i]-=n;s.money+=v.cash;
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
 function stamp(s){
  const d=land(s);
  if(!d)return '';
  const p=d.project;
  return [p?.edition?stage(s,p):'',d.blocks?.rentals.length].join('/')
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
 return {weeks,week,phaseEnd,prices,names,titles,preview,sale,payback,unit,start,deliver,sell,exitQuote,inventory,locked,advance,shape,stage,stamp,valid}
}
if(typeof module!=='undefined')module.exports=createTower;
