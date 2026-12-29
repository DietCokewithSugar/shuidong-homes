// Only a previously enabled fixed-rate renewal may roll forward.
function createTenancies({estate,entry,spare,specs,rental,integer,index,wishes,meets}){
 const eps=1e-7;
 const shortMonths=[3,4,2];
 const premiums=[.08,.16,.26];
 const limit=rate=>rate*6; // 60% of one baseline month
 const data=s=>estate(s,0)?.locals;
 const available=(s,i)=>index(i,wishes)&&!!(entry(s,0).wishes&(1<<i));
 const night=s=>estate(s,0)?.route===0 ? .06 : 0;
 function gain(s,a){
  const fee=night(s);
  return a.rate*premiums[a.kind]-(fee?rental(s,0,a.t)*fee:0)
 }
 const note=(s,n)=>entry(s,0).notes=(entry(s,0).notes||0)|(1<<n);
 function reuse(s,c,t){
  if(c===0&&data(s)?.lines.some(l=>l?.last?.months<6&&l.last.t===t))note(s,2)
 }
 function renew(s,i,l,t){
  if(!available(s,i)||l.ready>s.time+eps||spare(s,0,t)<=0||!meets(specs(s,0,t,-1),wishes[i]))return false;
  reuse(s,0,t);
  l.active={t,kind:1,months:6,end:s.time+60,rate:rental(s,0,t),gear:-1,earned:0};
  l.ready=s.time+60;l.batch=(l.batch+1)%3;
  return true
 }
 function advance(s,from){
  const book=data(s);let changed=false;
  for(let i=0;i<3;i++){
   const l=book.lines[i],a=l?.active;if(!a)continue;
   const diff=gain(s,a)*(s.time-from);
   a.earned+=diff;book.total+=diff;
   if(a.end>s.time+eps)continue;
   changed=true;book.closed++;
   if(a.kind===0)book.coupon=limit(a.rate);
   if(a.kind===2&&a.months===shortMonths[(l.batch+2)%3]+2)note(s,1);
   l.last=a;l.active=null;
   const mode=l.auto;l.auto=0;
   if(mode){
    // Renew only the released type. A gift is never borrowed by automation.
    if(renew(s,i,l,a.t)){l.auto=mode===2?2:0}
    else a.stopped=true
   }
  }
  return changed
 }
 function occupied(d,t){
  let count=0;
  if(d.locals)for(const l of d.locals.lines)if(l?.active?.t===t)count++;
  return count
 }
 function bonus(d,t){
  let total=0;
  if(d.locals)for(const l of d.locals.lines){
   const a=l?.active;if(a?.t===t)total+=a.rate*premiums[a.kind]
  }
  return total
 }
 function valid(s){
  const b=data(s),r=entry(s,0),finite=x=>Number.isFinite(x)&&x>=0;
  if(r.notes!==undefined&&!integer(r.notes,7))return false;
  if(b===undefined)return true;
  if(!b||!r.started||!Array.isArray(b.lines)||b.lines.length!==3||!finite(b.coupon)||
    !Number.isFinite(b.total)||!integer(b.closed))return false;
  let coupons=Number(b.coupon>0),gifts=0;
  function contract(a){
   return a&&integer(a.t,14)&&index(a.kind,premiums)&&integer(a.months,6)&&a.months>=(a.kind===2?2:6)&&
    finite(a.end)&&finite(a.rate)&&a.rate>0&&Number.isFinite(a.earned)&&
    (a.gear===-1||integer(a.gear,2)&&available(s,a.gear))
  }
  for(let i=0;i<3;i++){
   const l=b.lines[i];if(l===null)continue;
   if(!l||!available(s,i)||!integer(l.batch,2)||!integer(l.auto,2)||!finite(l.ready)||
     l.ready>s.time+60+eps||l.auto&&l.active?.kind!==1)return false;
   if(l.last!==null&&(!contract(l.last)||l.last.end>s.time+eps))return false;
   const a=l.active;
   if(a===null){
    if(!l.last||Math.abs(l.ready-l.last.end-(6-l.last.months)*10)>eps)return false;
    continue
   }
   const min=shortMonths[(l.batch+2)%3];
   if(!contract(a)||a.end<=s.time||Math.abs(l.ready-a.end-(6-a.months)*10)>eps||
     a.kind===2&&![min,min+2].includes(a.months)||a.rate>rental(s,0,a.t)+eps||
     !meets(specs(s,0,a.t,a.gear),wishes[i])||l.auto&&!meets(specs(s,0,a.t,-1),wishes[i]))return false;
   if(a.kind===0)coupons++;
   if(a.gear>=0){
    if(gifts&(1<<a.gear))return false;
    gifts|=1<<a.gear
   }
  }
  return coupons<=1
 }
 return {data,advance,occupied,bonus,valid}
}
if(typeof module!=='undefined')module.exports=createTenancies;
