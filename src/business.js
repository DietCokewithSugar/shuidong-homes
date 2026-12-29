// Legacy saves only. Preserve outstanding rents and titles without exposing
// the retired contract, trading or project creation flows to new games.
function createBusiness(E){
 const {min,max,ceil,floor}=Math;
 const wishes=[[5,62,3,62],[4,72,1,68],[0,74,3,70]];
 const themes=[[1,5],[4,1,70,60],[1,3],[0,3,70,60],[2,5],[5,1,73,60]];
 const listings=['急售房','老洋房','法拍房','潜力房','设计师住宅'];
 const plans=[
  ['青年公寓',20,1,60],['高端住宅',16,2,100],['甲级写字楼',12,4,150],
  ['商业综合体',30,7,210],['城市地标',10,12,300]
 ];
 const zero=n=>Array(n).fill(0);
 const integer=(v,n=1e15)=>Number.isSafeInteger(v)&&v>=0&&v<=n;
 const index=(v,a)=>integer(v,a.length-1);
 const list=(a,n,test)=>Array.isArray(a)&&a.length===n&&Array.from(a).every(test);
 const bit=(mask,i)=>!!(mask&(1<<i));
 const pop=mask=>zero(5).reduce((n,_,i)=>n+Number(bit(mask,i)),0);
 const blank=()=>({
  route:-1,fit:{},leases:[],inns:[],jobs:[],signed:zero(5),skipped:zero(5),
  referral:0,negotiated:0,discount:0,studio:false,
  deals:[],bought:zero(5),profit:0,receipt:null,stock:zero(5),project:null,built:zero(5),serial:0
 });
 const record=()=>({started:false,wishes:0,best:0,recommended:false,summer:false,relations:zero(5),wins:0,net:0,builds:0});
 const data=s=>s.business;
 const estate=(s,c)=>data(s)?.areas[c];
 const entry=(s,c)=>data(s)?.book[c]||record();
 const level=(s,c)=>{
  const r=entry(s,c);
  if(!r.started)return 1;
  if(c===0)return 2+pop(r.wishes);
  if(c===1)return r.best===5&&r.summer?5:r.recommended?4:r.best>=3?3:r.best?2:1;
  if(c===2){
   const kinds=r.relations.filter(Boolean).length;
   return kinds>=3&&max(...r.relations)>=2?5:2+min(2,kinds)
  }
  if(c===3)return r.wins>=3&&r.net>=1?5:2+min(2,r.wins);
  return 2+pop(r.builds)
 };
 const mastered=(s,c)=>level(s,c)===5;
 function inherit(s,a){
  if(!s.business)return;
  a.business={v:2,book:JSON.parse(JSON.stringify(s.business.book)),areas:Array.from({length:5},blank),gear:s.business.gear}
  if(s.business.retired)a.business.retired=true;
 }
 const base=(c)=>[32,13440,672000,30400000,1344000000][c];
 const stock=(s,c,t)=>t>=10?estate(s,c)?.stock[t-10]||0:s.offices[c]?.h[t]?.n||0;
 const occupied=(d,t)=>!d?0:d.inns.filter(i=>i.t===t&&i.on).length+
  d.leases.filter(l=>l.t===t).length+local.occupied(d,t)+(t>=10?tower.locked(d,t-10):0)+d.jobs.reduce((n,j)=>n+j.units[t],0);
 const spare=(s,c,t)=>stock(s,c,t)-occupied(estate(s,c),t);
 const fitStep=c=>c===1?17:12;
 function specs(s,c,t,item=data(s)?.gear){
  const lv=s.offices[c].h[t]?.lv||0,d=estate(s,c),fit=d?.fit[t];
  const core=t>=10?[78,79,70,81,76,73]:[62,56,40,55,61,52];
  return core.map((v,i)=>min(100,v+(t*7+c*5+i*9)%17+floor(min(9,t)*1.4)+min(15,lv*4)+
   (fit?.[i]||0)*fitStep(c)+([5,4,0][item]===i?8:0)+(c===1&&t===0&&i===1?7:0)))
 }
 const projectBase=(c,i)=>base(c)*50*plans[i][2];
 const unitCost=(c,t)=>t<10?E.basePrice(c,t):projectBase(c,t-10)/plans[t-10][1];
 const meets=(attrs,[x,a,y,b])=>attrs[x]>=a&&attrs[y]>=b;
 function rental(s,c,t){
  if(t>=10)return unitCost(c,t)/[135,155,180,200,210][t-10]*E.baseFactor(s);
  // Only the guaranteed rent changes use. Rolled traits stay on the ledger.
  return E.boost(s,c,t)
 }
 const local=(typeof createTenancies==='function'?createTenancies:require('./tenancies.js'))(
  {estate,entry,spare,specs,rental,integer,index,wishes,meets});
 const lodge=(typeof createLodging==='function'?createLodging:require('./lodging.js'))(
  {estate,entry,specs,rental,integer,index,themes});
 const {milestones}=lodge;
 const tradeBase=c=>base(c)*12;
 const exchange=(typeof createExchange==='function'?createExchange:require('./exchange.js'))(
  {estate,tradeBase,integer});
 function proposal(s,c,i,mode,route=estate(s,c)?.route){
  const raw=projectBase(c,i);
  const cost=ceil(raw*(c===4&&route===0?.92:1)*[1,c===4&&route===1?.48:.55,.09][mode]);
  return {cost,seconds:plans[i][3],share:plans[i][1]*[1,.5,0][mode],refund:cost+ceil(raw*.038),unit:ceil(unitCost(c,10+i)*1.19)}
 }
 const tower=(typeof createTower==='function'?createTower:require('./tower.js'))({estate,entry,plans,rental,unitCost,integer});
 function deliver(s,c){
  const d=estate(s,c),p=d?.project;
  if(!p||p.end>s.time+1e-7)return false;
  if(c===4&&p.edition)return tower.deliver(s,p);
  d.project=null;d.stock[p.i]+=p.share;
  if(p.mode===2)s.money+=p.refund;
  d.built[p.i]++;
  if(c===4&&p.mode!==2)entry(s,c).builds|=(1<<p.mode)|(p.i===4?4:0);
  return true
 }
 // Rent already includes each original home once. Replace its basis only for
 // occupied units. External titles and market rentals have no original basis.
 function adjust(s,c,t,amount){
  const d=estate(s,c);
  if(!d||!stock(s,c,t))return amount;
  let extra=c===0&&d.route===0?spare(s,c,t)*.06:0;
  for(const a of d.leases)if(a.t===t)extra+=a.i===0?.55:.35;
  let period;
  for(const a of d.inns)if(a.t===t&&a.on){
   period??=lodge.clock(s,c).period;
   extra+=lodge.terms(s,c,a,period).factor-1
  }
  for(const j of d.jobs)extra+=j.units[t]*j.bonus/100;
  return amount+extra*rental(s,c,t)+local.bonus(d,t)
 }
 function other(s,c){
  const d=estate(s,c);if(!d)return 0;
  let sum=0;
  if(d.blocks)for(const x of d.blocks.rentals)sum+=x.bonus;
  for(const a of d.deals)if(a.rented)sum+=a.sh?exchange.rentRate:tradeBase(c)/360;
  for(let i=0;i<5;i++)if(d.stock[i])sum+=adjust(s,c,i+10,d.stock[i]*rental(s,c,i+10));
  return sum
 }
 const running=d=>!!d.offer||d.inns.some(a=>a.on);
 const active=s=>s.business&&s.business.areas.some(d=>s.business.retired&&d.project||d.jobs.length||d.blocks?.rentals.length||running(d)||d.deals.some(a=>a.sh&&a.rented)||d.locals?.lines.some(l=>l?.active));
 function next(s){
  let dt=Infinity;
  for(let c=0;c<data(s).areas.length;c++){
   const d=estate(s,c);
   if(s.business.retired&&d.project)dt=min(dt,d.project.end-s.time);
   if(c===4&&d.blocks)for(const x of d.blocks.rentals)dt=min(dt,x.end-s.time);
   if(c===3)for(const a of d.deals)if(a.sh&&a.rented)dt=min(dt,a.until-s.time);
   if(d.locals)for(const l of d.locals.lines)if(l?.active)dt=min(dt,l.active.end-s.time);
   if(running(d))dt=min(dt,lodge.clock(s,c).monthEnd-s.time);
   for(const j of d.jobs)dt=min(dt,j.end-s.time)
  }
  return max(1e-7,dt)
 }
 function advance(s,from,report){
  let changed=!!estate(s,0).locals&&local.advance(s,from);
  for(let c=0;c<min(s.offices.length,5);c++){
   const d=estate(s,c);
   if(s.business.retired&&d.project&&deliver(s,c))changed=true;
   if(c===4&&tower.advance(s,d,from))changed=true;
   if(c===3&&exchange.advance(s,d))changed=true;
   if(running(d)&&lodge.advance(s,c,d,from,report))changed=true;
   for(let k=d.jobs.length-1;k>=0;k--){
    const job=d.jobs[k];if(job.end>s.time+1e-7)continue;
    changed=true;d.jobs.splice(k,1);entry(s,c).relations[job.i]++
   }
  }
  return changed
 }
 function street(s,c){
  const d=estate(s,c);if(!d)return null;
  const inns=d.inns.filter(a=>a.on).map(a=>[a.t,a.theme,lodge.rating(s,c,a)]).sort((a,b)=>b[2]-a[2]);
  const trades=c===3?[...exchange.live(s).map(a=>[a.style,a.rented?1:a.ask?2:0]),...(d.sold?[[d.sold.style,3]]:[])]:undefined;
  return {inns,trades,locals:d.locals?.lines.map(l=>l?.active?.t??-1),festival:inns.filter(a=>a[2]>=3).length>=3,landmark:mastered(s,c),route:d.route,
   development:c===4?tower.shape(s,d):undefined,
   tower:d.blocks?.history[0]?.i??d.built.reduce((top,n,i)=>n?i:top,-1),
   site:d.project?.i??-1}
 }
 function valid(s){
  const b=s.business;
  if(b===undefined)return true;
  const finite=x=>Number.isFinite(x)&&x>=0;
  if(![1,2].includes(b?.v)||!(b.gear===-1||integer(b.gear,2)&&bit(b.book[0].wishes,b.gear)))return false;
  if(s.gift?.inns&&!Object.entries(s.gift.inns).every(([k,rows])=>integer(+k,4)&&Object.entries(rows).every(([id,row])=>
   finite(row.net)&&integer(row.stars,5)&&b.areas[k].inns.some(a=>a.id===+id))))return false;
  if(!list(b.book,5,r=>typeof r.started==='boolean'&&integer(r.wishes,7)&&integer(r.best,5)&&typeof r.recommended==='boolean'&&typeof r.summer==='boolean'&&
     list(r.relations,5,v=>integer(v))&&integer(r.wins)&&finite(r.net)&&integer(r.builds,7)))return false;
  if(s.gift?.towerGain!==undefined&&!finite(s.gift.towerGain))return false;
  if(!local.valid(s)||s.gift?.localGain!==undefined&&!Number.isFinite(s.gift.localGain))return false;
  return list(b.areas,5,(d,c)=>{
   if(c!==0&&d.locals!==undefined)return false;
   if(c===4?!tower.valid(s,d,entry(s,4)):d.blocks||d.project?.edition!==undefined)return false;
   if(c===3?!exchange.valid(s,d,entry(s,c)):d.deals.some(a=>a.sh))return false;
   const ints=a=>list(a,5,v=>integer(v)),ids=new Set();
   function unique(a){if(!a.id||!integer(a.id,d.serial)||ids.has(a.id))return false;ids.add(a.id);return true}
   if(!Number.isFinite(d.profit)||!integer(d.serial)||![-1,0,1].includes(d.route)||!ints(d.signed)||!ints(d.skipped)||!ints(d.built)||!ints(d.stock)||
     !ints(d.bought)||!integer(d.referral)||!integer(d.negotiated,1)||![0,10].includes(d.discount)||typeof d.studio!=='boolean')return false;
   if(d.receipt&&(!listings.includes(d.receipt.name)||!finite(d.receipt.cash)||!Number.isFinite(d.receipt.profit)))return false;
   if(!Object.entries(d.fit).every(([k,a])=>integer(+k,14)&&list(a,6,v=>integer(v,9))))return false;
   if(!d.leases.every(a=>c===0&&index(a.i,wishes)&&integer(a.t,14)&&bit(b.book[0].wishes,a.i))||new Set(d.leases.map(a=>a.i)).size!==d.leases.length)return false;
   if(!lodge.valid(s,d,c,unique))return false;
   if(!d.jobs.every(a=>integer(a.i,4)&&list(a.units,15,n=>integer(n,10))&&integer(a.bonus,80)&&integer(a.end)&&a.end>s.time))return false;
   if(!d.deals.every(a=>unique(a)&&index(a.i,listings)&&[a.price,a.repair,a.renovation,a.at].every(finite)&&a.at<=s.time&&[-1,0,1,2].includes(a.style)&&typeof a.rented==='boolean'))return false;
   if(d.project){
    const p=d.project;
    if(!index(p.i,plans)||!integer(p.mode,2)||!integer(p.end)||![-1,d.route].includes(p.route))return false;
    const agreed=proposal(s,c,p.i,p.mode,p.route);
    if(!Object.keys(agreed).every(k=>p[k]===agreed[k]))return false
   }
   return zero(15).every((_,t)=>spare(s,c,t)>=0)
  })
 }
 return {estate,inherit,milestones,deliver,adjust,other,active,next,advance,street,valid,
  migrate:lodge.migrate,localData:local.data}
}
if(typeof module!=='undefined')module.exports=createBusiness;
