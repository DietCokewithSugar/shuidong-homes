// All prices, including the practice room, use this same room-night ledger.
// Rooms in Rent Street earn a net amount per second. The monthly fixed-cost
// proxy is included in the quote only, never charged again to the wallet.
function createLodging({estate,entry,available,spare,specs,rental,pay,integer,index,themes,prices,reuse}){
 const {floor,min,max,ceil}=Math, EPS=1e-7;
 const seasons=['淡季','平季','旺季'],cycle=[1,2,1,0],demand=[[23,17,10],[25,21,15],[28,24,21]];
 const offers=[
  ['川西亲友团',0,3],['许禾的驻留计划',1,2],['熊猫亲子游',0,3],
  ['夜市收摊团',0,3],['私享度假周',2,3],['阿川的录音周',2,3]
 ];
 const clock=(s,c,time=s.time)=>{
  const start=estate(s,c)?.innStart??time;
  const m=max(0,floor((time-start+EPS)/10)),period=floor(m/2);
  return {m,period,season:cycle[period%4],next:start+(period+1)*20,monthEnd:start+(m+1)*10}
 };
 function requirements(s,c,i){
  const [,x,y,,u=70,v=70]=themes[i],cut=c===1&&estate(s,c)?.route===1?5:0;
  return [[x,u-cut],[y,v-cut]]
 }
 // A paid fit during a stay changes the next month, never the sold nights.
 function hold(s,c,t){
  for(const a of estate(s,c).inns)if(a.on&&a.t===t)a.held??=rating(s,c,a)
 }
 const count=a=>floor(a.nights+(a.partial||0)+EPS);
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
   const nights=min(30,n+stars-3+Number(market&&season===2)+(offer?.[1]===i?offer[2]:0));
   // At 20 standard-price nights the owner keeps exactly the long-term rent.
   const sold=nights*[.8,1,1.25][i];
   return {nights,gross:sold/6,factor:max(0,(sold-12.5)/7.5),loss:sold<12.5}
  });
  const best=rows.reduce((b,x,i)=>x.factor>rows[b].factor?i:b,0);
  cached={rows,best};tariffs.set(id,cached);return cached
 }
 function quote(base,stars,season,market=false,order=-1){
  const {rows,best}=table(stars,season,market,order),fixed=base*5/3;
  const options=rows.map(({nights,factor,loss},i)=>{
   const nightly=(base+fixed)/16*[.8,1,1.25][i],gross=nightly*nights;
   return {nightly,nights,gross,fee:gross*.2,fixed,net:factor*base,loss}
  });
  return {options,best}
 }
 const market=(d,c)=>c===1&&d.route===0;
 const orderFor=(d,a,period)=>d.offer?.period===period&&d.offer.id===a.id&&a.id!=null?d.offer.theme:-1;
 const pick=(a,season,t,order)=>{
  if(order>=0)return offers[order][1];
  const k=a.intro??a.plan?.[season]??a.price;
  return k===3||t.rows[k].loss?t.best:k
 };
 function info(s,c,a,phase,order){
  const d=estate(s,c),now=clock(s,c);
  order??=phase==null?orderFor(d,a,now.period):-1;
  phase??=now.season;
  const stars=rating(s,c,a),rate=rental(s,c,a.t),bonus=market(d,c);
  const sheet=table(stars,phase,bonus,order),i=pick(a,phase,sheet,order);
  const {options,best}=quote(rate*10,stars,phase,bonus,order),o=options[i];
  return {...o,stars,season:phase,options,best,pick:i,rate,profit:o.net/10,name:themes[a.theme][0],order}
 }
 function forecast(s,c,a,start,base,fee){
  const now=clock(s,c),rate=rental(s,c,a.t),stars=rating(s,c,a),d=estate(s,c);
  const future={...a,intro:null};
  const amounts=seasons.map((_,i)=>{
   const t=table(stars,i,market(d,c));
   return t.rows[pick(future,i,t,-1)].factor*rate*10
  });
  const avg=cycle.reduce((n,i)=>n+amounts[i],0)/4-base;
  const gap=period=>amounts[cycle[period%4]]-base;
  const first=start===now.period?(now.next-s.time)/10:2;
  const opening=a.intro==null?gap(start):info(s,c,a,cycle[start%4]).net-base;
  const delta=opening*first+gap(start+1)*2;
  let months=0;
  if(avg>EPS&&fee){
   // Every complete cycle has the same four segments. For each positive
   // segment solve for its first break-even cycle, then take the earliest.
   let total=opening*first;
   months=total>=fee-EPS?fee/opening:Infinity;
   for(let i=1;i<=4;i++){
    const gain=gap(start+i);
    if(gain>EPS){
     const cycles=max(0,ceil((fee-total-2*gain-EPS)/(avg*8)));
     const part=max(0,(fee-total-cycles*avg*8)/gain);
     months=min(months,first+2*(i-1)+8*cycles+part)
    }
    total+=2*gain
   }
  }
  const six=delta+2*gap(start+2)+(2-first)*gap(start+3)-fee;
  return {avg,delta,six,months:ceil(months-EPS)}
 }
 const cost=(s,c,t)=>ceil(20*rental(s,c,t));
 const validPlan=p=>Array.isArray(p)&&p.length===3&&p.every(i=>index(i,prices));
 const seat=(s,c,t)=>available(s,c,1)&&integer(t,14)&&spare(s,c,t)>0;
 const clean=()=>({nights:0,seasons:0});
 function open(s,c,t,theme,price=3,plan=null,intro=null){
  if(!seat(s,c,t)||!index(theme,themes)||!index(price,prices)||plan!==null&&!validPlan(plan)||
    intro!=null&&(!plan||!index(intro,prices))||theme===4&&c===1&&!entry(s,1).best)return false;
  const fee=cost(s,c,t),d=estate(s,c);
  if(!pay(s,fee))return false;
  reuse(s,c,t);d.innStart??=s.time;
  d.inns.push({id:++d.serial,t,theme,price,intro,plan:plan?.slice()||null,on:true,decor:false,fee,
   since:s.time,...clean(),history:[],memory:{}});
  milestones(s,c);return true
 }
 function milestones(s,c){
  if(c!==1||!entry(s,c).started)return;
  const r=entry(s,c);
  if(r.summer&&r.best===5)return;
  for(const a of estate(s,c).inns)if(a.on)r.best=max(r.best,grade(s,c,a));
  if(r.best>=4)r.recommended=true;
  if(r.best===5)r.summer=true
 }
 const nextPlan=a=>(a.pending||a).plan||Array(3).fill((a.pending||a).price);
 function manage(s,c,id,op,value){
  const d=estate(s,c),a=d?.inns.find(x=>x.id===id);
  if(!a||!available(s,c,1))return false;
  const now=clock(s,c),locked=d.offer?.id===id&&d.offer.period>now.period;
  if(op==='toggle'){
   if(a.on){
    if(locked)d.offer=null;
    a.closing=!a.closing
   }else{
    if(!seat(s,c,a.t))return false;
    reuse(s,c,a.t);a.on=true;a.since=s.time;milestones(s,c)
   }
  }else if(!a.on||a.closing)return false;
  else if(op==='decor'){
   if(a.decor||a.paid||rating(s,c,a)!==3||count(a)<40||!pay(s,a.fee))return false;
   a.paid=true
  }else if(op==='theme'&&index(value,themes)&&!locked){
   a.change=value===a.theme?null:value
  }else if(locked)return false;
  else if(op==='price'&&index(value,prices))a.pending={price:value,plan:null};
  else if(op==='plan'&&validPlan(value))a.pending={price:3,plan:value.slice()};
  else return false;
  return true
 }
 function bulk(s,c,plan,apply=false){
  const d=estate(s,c);
  if(!d||!validPlan(plan))return 0;
  let n=0;
  for(const a of d.inns)if(a.on&&!a.closing&&a.id!==d.offer?.id){
   n++;if(apply)a.pending={price:3,plan:plan.slice()}
  }
  return n
 }
 function bid(s,c,id,apply=false,room){
  const d=estate(s,c),offer=d?.offer,a=room||d?.inns.find(x=>x.id===id);
  if(c!==1||!offer||offer.id||!a?.on||a.closing||a.change!=null||offer.theme!==a.theme||
    offer.period!==clock(s,c).period+1||rating(s,c,a)<3)return null;
  const phase=cycle[offer.period%4],k=offers[a.theme][1],plan=nextPlan(a);
  const orig=info(s,c,{...a,plan,intro:null},phase),booked=info(s,c,a,phase,a.theme);
  const gain=2*(booked.net-orig.net);
  if(apply)offer.id=id;
  return {gain,k,orig,booked}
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
     const q=bid(s,1,a.id,false,a);if(q&&q.gain>best){id=a.id;best=q.gain}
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
   if(!unique(a)||!integer(a.t,14)||!index(a.theme,themes)||!index(a.price,prices)||typeof a.on!=='boolean'||
    typeof a.decor!=='boolean'||!finite(a.since)||a.since>s.time||!s.offices[c])return false;
   if(s.business.v===1)return integer(a.reviews,8)&&integer(a.guests)&&integer(a.peak,6);
   return d.innStart!==undefined&&reputation(a)&&(a.partial===undefined||finite(a.partial))&&finite(a.fee)&&a.fee>0&&a.memory&&typeof a.memory==='object'&&!Array.isArray(a.memory)&&
    Object.entries(a.memory).every(([k,x])=>index(+k,themes)&&reputation(x))&&
    (!a.log||a.on&&ledger(a.log)&&a.log.period===clock(s,c).period)&&Array.isArray(a.history)&&a.history.length<=4&&a.history.every(ledger)&&
    (a.held==null||a.held>0&&integer(a.held,5))&&(a.change==null||index(a.change,themes))&&[a.closing,a.paid].every(x=>x===undefined||typeof x==='boolean')&&
    (a.intro==null||a.plan&&index(a.intro,prices))&&(a.plan==null||validPlan(a.plan))&&(!a.pending||index(a.pending.price,prices)&&(a.pending.plan==null||validPlan(a.pending.plan)))
  })
 }
 return {count,hold,forecast,clock,cycle,seasons,offers,requirements,rating,info,quote,open,cost,manage,milestones,terms,advance,valid,migrate,bid,bulk,nextPlan}
}
if(typeof module!=='undefined')module.exports=createLodging;
