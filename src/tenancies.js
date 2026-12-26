// One six-month introduction per neighbor. A short stay releases its home
// before the next introduction. Only the premium is locked at signature.
function createTenancies({estate,entry,spare,specs,rental,fitCost,integer,index,wishes,meets}){
 const eps=1e-7;
 const names=wishes.map(w=>w[0].split(' · ')[1]),labels=['街坊价','稳租价','品质价'];
 const terms=[
  [['夜班护士',5,74,3],['轮岗护士',3,74,4],['进修同事',1,76,2]],
  [['驻留画师',4,82,3],['插画搭档',1,80,4],['画室助理',5,72,2]],
  [['早班车队',0,84,3],['调度员',3,82,4],['通勤新人',1,74,2]]
 ];
 const premiums=[.08,.16,.26];
 const limit=rate=>rate*6; // 60% of one baseline month
 const tenants=[['老杨','小周','小林'],['乔姐','阿墨','小叶'],['胡叔','小袁','阿杰']];
 const data=s=>estate(s,0)?.locals;
 const line=(s,i)=>data(s)?.lines[i];
 const available=(s,i)=>index(i,wishes)&&!!(entry(s,0).wishes&(1<<i));
 const ready=(s,i)=>available(s,i)&&!line(s,i)?.active&&(line(s,i)?.ready||0)<=s.time+eps;
 const group=(s,i)=>terms[i][line(s,i)?.batch||0];
 const blocked=s=>!!data(s)?.coupon||!!data(s)?.lines.some(l=>l?.active?.kind===0);
 const credit=(cap,price)=>Math.floor(Math.min(cap,price*.08)+eps);
 const night=s=>estate(s,0)?.route===0 ? .06 : 0;
 function gain(s,a){
  const fee=night(s);
  return a.rate*premiums[a.kind]-(fee?rental(s,0,a.t)*fee:0)
 }
 function quote(s,i,t,borrow=true){
  if(!ready(s,i)||!integer(t,14)||spare(s,0,t)<=0)return null;
  const [,axis,need,short]=group(s,i),w=wishes[i],gear=s.business.gear;
  const bare=specs(s,0,t,-1),use=borrow&&gear>=0&&!data(s)?.lines.some(l=>l?.active?.gear===gear);
  const attrs=use?specs(s,0,t):bare,match=meets(attrs,w),plus=attrs[axis]>=need;
  const rate=rental(s,0,t),extra=night(s),cap=limit(rate);
  const rows=premiums.map((p,kind)=>{
   const months=kind===2?short+(plus?2:0):6;
   const gain=rate*(p-extra),money=gain*months*10;
   const gift=use&&(!meets(bare,w)||kind===2&&plus&&bare[axis]<need)?gear:-1;
   return {kind,months,gain,money,gift,monthly:rate*10*(1+p),ok:match&&(kind!==0||!blocked(s))}
  });
  // Only the first investment is charged here, even if several homes benefit.
  const targets=[[w[2],w[3]],[w[4],w[5]]],cost=pairs=>pairs.reduce((total,[k,n])=>{
   const steps=Math.ceil((n-attrs[k])/12);
   for(let j=0;j<steps;j++)total+=fitCost(s,0,t,k,j);
   return total
  },0);
  const upgrade=targets.map(pair=>pair.slice());
  const existing=upgrade.find(([k])=>k===axis);
  if(existing)existing[1]=Math.max(existing[1],need);else upgrade.push([axis,need]);
  const fit=cost(targets),full=cost(upgrade);
  const best=rows[2].money>rows[1].money?2:1;
  const improved=rate*(premiums[2]-extra)*(short+2)*10-full;
  return {rate,usedGear:use?gear:-1,attrs,match,plus,axis,need,rows,cap,best,targets,upgrade,fit,full,improved,
   net:rows[best].money-fit,base:rate*(1+extra)*10}
 }
 function sign(s,i,t,kind,borrow=true){
  if(!index(kind,premiums))return false;
  const q=quote(s,i,t,borrow),o=q?.rows[kind];if(!o?.ok)return false;
  const d=estate(s,0),book=d.locals??={lines:[null,null,null],coupon:0,total:0,closed:0};
  reuse(s,0,t);
  const l=book.lines[i]??={batch:0,last:null};
  l.active={t,kind,months:o.months,end:s.time+10*o.months,rate:q.rate,gear:o.gift,earned:0};
  l.ready=s.time+60;l.batch=(l.batch+1)%3;l.auto=0;
  return true
 }
 function renew(s,i,mode){
  const l=line(s,i);
  if(!integer(i,2)||!integer(mode,2)||l?.active?.kind!==1||mode===l.auto)return false;
  if(mode&&!meets(specs(s,0,l.active.t,-1),wishes[i]))return false;
  l.auto=mode;return true
 }
 const note=(s,n)=>entry(s,0).notes=(entry(s,0).notes||0)|(1<<n);
 function reuse(s,c,t){
  if(c===0&&data(s)?.lines.some(l=>l?.last?.months<6&&l.last.t===t))note(s,2)
 }
 function redeem(s){data(s).coupon=0;note(s,0)}
 function advance(s,from){
  const book=data(s);let changed=false;
  for(let i=0;i<3;i++){
   const l=book.lines[i],a=l?.active;if(!a)continue;
   const diff=gain(s,a)*(s.time-from);
   a.earned+=diff;book.total+=diff;
   if(a.end>s.time+eps)continue;
   changed=true;book.closed++;
   if(a.kind===0)book.coupon=limit(a.rate);
   if(a.kind===2&&a.months===terms[i][(l.batch+2)%3][3]+2)note(s,1);
   l.last=a;l.active=null;
   const mode=l.auto;l.auto=0;
   if(mode){
    // Renew only the released type. A gift is never borrowed by automation.
    if(sign(s,i,a.t,1,false)){l.auto=mode===2?2:0}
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
 function stamp(s){
  const b=data(s);if(!b)return '';
  return [b.closed,b.coupon,...b.lines.map(l=>l?.active?.end||Number(l?.ready>s.time+eps))].join(',')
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
   const min=terms[i][(l.batch+2)%3][3];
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
 return {gain,limit,names,labels,tenants,premiums,data,line,available,ready,group,credit,quote,sign,renew,reuse,redeem,advance,occupied,bonus,stamp,valid}
}
if(typeof module!=='undefined')module.exports=createTenancies;
