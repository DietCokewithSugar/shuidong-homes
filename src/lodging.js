// Preserve booked rates, scheduled changes, reviews and automatic reservations
// for rooms already present in a player's save.
function createLodging({estate,entry,specs,rental,integer,index,themes}){
 const {floor,min,max,ceil}=Math, EPS=1e-7;
 const cycle=[1,2,1,0],demand=[[23,17,10],[25,21,15],[28,24,21]];
 const offers=[[0,3],[1,2],[0,3],[0,3],[2,3],[2,3]];
 const clock=(s,c,time=s.time)=>{
  const start=estate(s,c)?.innStart??time;
  const m=max(0,floor((time-start+EPS)/10)),period=floor(m/2);
  return {m,period,season:cycle[period%4],next:start+(period+1)*20,monthEnd:start+(m+1)*10}
 };
 function requirements(s,c,i){
  const [x,y,u=70,v=70]=themes[i],cut=c===1&&estate(s,c)?.route===1?5:0;
  return [[x,u-cut],[y,v-cut]]
 }
 function rating(s,c,a){
  if(a.held)return a.held;
  const attrs=specs(s,c,a.t);
  const [[x,u],[y,v]]=requirements(s,c,a.theme);
  const score=1+Number(attrs[x]>=u)+Number(attrs[y]>=v);
  if(score<3||!a.decor||a.nights+EPS<40)return score;
  return a.nights+EPS>=140&&a.seasons===3?5:4
 }
 // A fixed-size table avoids allocating options while advancing many offline months.
 const tariffs=new Map();
 function table(stars,season,market=false,order=-1){
  const id=(((order+1)*2+Number(market))*3+season)*6+stars;
  let cached=tariffs.get(id);if(cached)return cached;
  const offer=offers[order];
  const rows=demand[season].map((n,i)=>{
   const nights=min(30,n+stars-3+Number(market&&season===2)+(offer?.[0]===i?offer[1]:0));
   // At 20 standard-price nights the owner keeps exactly the long-term rent.
   const sold=nights*[.8,1,1.25][i];
   return {nights,gross:sold/6,factor:max(0,(sold-12.5)/7.5),loss:sold<12.5}
  });
  const best=rows.reduce((b,x,i)=>x.factor>rows[b].factor?i:b,0);
  cached={rows,best};tariffs.set(id,cached);return cached
 }
 const market=(d,c)=>c===1&&d.route===0;
 const orderFor=(d,a,period)=>d.offer?.period===period&&d.offer.id===a.id&&a.id!=null?d.offer.theme:-1;
 const pick=(a,season,t,order)=>{
  if(order>=0)return offers[order][0];
  const k=a.intro??a.plan?.[season]??a.price;
  return k===3||t.rows[k].loss?t.best:k
 };
 const cost=(s,c,t)=>ceil(20*rental(s,c,t));
 const validPlan=p=>Array.isArray(p)&&p.length===3&&p.every(i=>integer(i,3));
 const clean=()=>({nights:0,seasons:0});
 function milestones(s,c){
  if(c!==1||!entry(s,c).started)return;
  const r=entry(s,c);
  if(r.summer&&r.best===5)return;
  for(const a of estate(s,c).inns)if(a.on)r.best=max(r.best,grade(s,c,a));
  if(r.best>=4)r.recommended=true;
  if(r.best===5)r.summer=true
 }
 const nextPlan=a=>(a.pending||a).plan||Array(3).fill((a.pending||a).price);
 function net(s,a,season,order=-1){
  const rates=table(rating(s,1,a),season,market(estate(s,1),1),order);
  return rates.rows[pick(a,season,rates,order)].factor*(rental(s,1,a.t)*10)
 }
 function bid(s,a){
  const offer=estate(s,1).offer;
  if(!a.on||a.closing||a.change!=null||offer.theme!==a.theme||rating(s,1,a)<3)return 0;
  const phase=cycle[offer.period%4],plan=nextPlan(a);
  return net(s,a,phase,a.theme)-net(s,{...a,plan,intro:null},phase)
 }
 function orders(s,d,p){
  if(d.offer?.period<p)d.offer=null;
  if(p%4!==1)return;
  const eligible=new Set();
  for(const a of d.inns)if(a.on&&rating(s,1,a)>=3)eligible.add(a.theme);
  for(let i=1;i<=themes.length;i++){
   const theme=((d.lastTheme??4)+i)%themes.length;
   if(!eligible.has(theme))continue;
   d.lastTheme=theme;d.offer={theme,period:p+1,id:0};
   if(d.autoOrder){
    let best=0,id=0;
    for(const a of d.inns)if(a.theme===theme){
     const gain=bid(s,a);if(gain>best){id=a.id;best=gain}
    }
    d.offer.id=id
   }
   return
  }
 }
 // Settle the old tariff before changing a season or rating. The running ledger
 // uses elapsed fractions so that backgrounding never rounds up a room-night.
 function advance(s,c,d,from,report){
  const old=clock(s,c,from),end=clock(s,c),boundary=end.m!==old.m,turn=old.period!==end.period;
  const fraction=(s.time-from)/10;
  let changed=false;
  for(const a of d.inns){
   if(!a.on)continue;
   const q=terms(s,c,a,old.period),rate=rental(s,c,a.t);
   const log=a.log??={period:old.period,theme:a.theme,nights:0,gross:0,fixed:0,net:0,base:0,months:0};
   log.months+=fraction;
   log.gross+=rate*q.gross*10*fraction;
   log.fixed+=rate*10*5/3*fraction;
   log.nights+=q.nights*fraction;
   const amount=rate*q.factor*10*fraction;
   log.net+=amount;
   if(report){
    const item=report[c]??={};
    const row=item[a.id]??={net:0,stars:grade(s,c,a)};
    row.net+=amount
   }
   log.base+=rate*10*fraction*(c===0&&d.route===0?1.06:1);
   a.partial=(a.partial||0)+q.nights*fraction;
   if(!boundary)continue;
   const previous=a.nights;
   a.nights+=a.partial;a.partial=0;
   if(a.held||a.paid||a.decor&&(previous+EPS<40&&a.nights+EPS>=40||previous+EPS<140&&a.nights+EPS>=140))changed=true;
   delete a.held;
   if(a.paid){a.decor=true;delete a.paid}
   if(!turn)continue;
   a.history.unshift(log);if(a.history.length>4)a.history.pop();
   delete a.log;a.intro=null;
   if(a.since<=old.next-20+EPS&&old.season!==1)a.seasons|=old.season===2?1:2;
   if(c===1&&(a.closing||a.change!=null)&&rating(s,c,a)===5){entry(s,1).best=5;entry(s,1).summer=true}
   if(a.pending){Object.assign(a,a.pending);delete a.pending}
   if(a.change!=null){
    a.memory[a.theme]={nights:a.nights,seasons:a.seasons};
    a.theme=a.change;a.change=null;Object.assign(a,a.memory[a.theme]||clean());a.since=s.time
   }
   if(a.closing){a.on=false;a.closing=false}
  }
  if(turn||changed)milestones(s,c);
  if(turn&&c===1)orders(s,d,end.period);
  return turn||changed
 }
 // Only stable attributes are cached. A room crossing a review threshold,
 // a renovation, gear change or a community upgrade invalidates the entry.
 const memo=new WeakMap();
 function grade(s,c,a){
  const d=estate(s,c),lv=s.offices[c].h[a.t]?.lv,fit=d.fit[a.t],gear=s.business.gear;
  const qualified=a.nights+EPS>=140&&a.seasons===3?5:a.nights+EPS>=40?4:3;
  let old=memo.get(a);
  if(!old||old.held!==a.held||old.lv!==lv||old.fit!==fit||old.gear!==gear||old.route!==d.route||old.theme!==a.theme||
     old.qualified!==qualified||old.decor!==a.decor){
   old={held:a.held,lv,fit,gear,route:d.route,theme:a.theme,qualified,decor:a.decor,stars:rating(s,c,a)};
   memo.set(a,old)
  }
  return old.stars
 }
 function terms(s,c,a,p){
  const d=estate(s,c),phase=cycle[p%4],order=orderFor(d,a,p),t=table(grade(s,c,a),phase,market(d,c),order);
  return t.rows[pick(a,phase,t,order)]
 }
 function migrate(s){
  const b=s.business;if(!b||b.v!==1)return;
  const chengdu=b.book[1];
  if(chengdu.best===5&&!chengdu.summer)chengdu.best=4;
  for(let c=0;c<b.areas.length;c++){
   const d=b.areas[c];
   if(!d.inns.length)continue;
   d.innStart=s.time;
   for(const a of d.inns){
    a.fee=cost(s,c,a.t);a.history=[];a.memory={};a.nights=a.reviews===8?140:max(a.decor?40:0,a.reviews*15);
    a.seasons=a.reviews===8&&a.decor&&(c!==1||chengdu.summer)?3:0;
    delete a.guests;delete a.peak;delete a.reviews
   }
  }
  b.v=2
 }
 function valid(s,d,c,unique){
  const finite=x=>Number.isFinite(x)&&x>=0;
  const reputation=a=>a&&finite(a.nights)&&integer(a.seasons,3);
  const ledger=x=>x&&integer(x.period)&&finite(x.nights)&&finite(x.net)&&finite(x.base)&&finite(x.fixed)&&finite(x.gross)&&finite(x.months)&&x.months>0&&x.months<=2+EPS&&index(x.theme,themes);
  if(d.innStart!==undefined&&(!finite(d.innStart)||d.innStart>s.time))return false;
  if(d.autoOrder!==undefined&&typeof d.autoOrder!=='boolean'||d.lastTheme!==undefined&&!index(d.lastTheme,themes))return false;
  if(d.offer){
   const o=d.offer,p=clock(s,c).period;
   if(c!==1||!index(o.theme,themes)||![p,p+1].includes(o.period)||o.period%4!==2||
     !integer(o.id)||o.id&&!d.inns.some(a=>a.on&&a.id===o.id&&a.theme===o.theme))return false
  }
  return d.inns.every(a=>{
   if(!unique(a)||!integer(a.t,14)||!index(a.theme,themes)||!integer(a.price,3)||typeof a.on!=='boolean'||
    typeof a.decor!=='boolean'||!finite(a.since)||a.since>s.time||!s.offices[c])return false;
   if(s.business.v===1)return integer(a.reviews,8)&&integer(a.guests)&&integer(a.peak,6);
   return d.innStart!==undefined&&reputation(a)&&(a.partial===undefined||finite(a.partial))&&finite(a.fee)&&a.fee>0&&a.memory&&typeof a.memory==='object'&&!Array.isArray(a.memory)&&
    Object.entries(a.memory).every(([k,x])=>index(+k,themes)&&reputation(x))&&
    (!a.log||a.on&&ledger(a.log)&&a.log.period===clock(s,c).period)&&Array.isArray(a.history)&&a.history.length<=4&&a.history.every(ledger)&&
    (a.held==null||a.held>0&&integer(a.held,5))&&(a.change==null||index(a.change,themes))&&[a.closing,a.paid].every(x=>x===undefined||typeof x==='boolean')&&
    (a.intro==null||a.plan&&integer(a.intro,3))&&(a.plan==null||validPlan(a.plan))&&(!a.pending||integer(a.pending.price,3)&&(a.pending.plan==null||validPlan(a.pending.plan)))
  })
 }
 return {clock,rating,milestones,terms,advance,valid,migrate}
}
if(typeof module!=='undefined')module.exports=createLodging;
