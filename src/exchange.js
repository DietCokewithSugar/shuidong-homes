// Shanghai's new listings. All prices are integer coins. A signed appointment
// fixes the visitor and the market at arrival, never the eventual holding fee.
function createExchange({estate,entry,available,level,tradeBase,listings,integer,pay}){
 const U=tradeBase(3)/100,eps=1e-7;
 const homes=['花店楼上','梧桐里','旧裁缝铺','旧码头仓','滨江顶层'];
 const people=['周先生','顾桐','许岚'],jobs=['老宅藏家','摄影师','设计师'];
 const traits=['老木作','北向天光','完整展墙'];
 const uses=['老宅茶室','自然光影棚','独立画廊'];
 const notes=['木楼梯还在，周先生在天井里摆了一对藤椅。','顾桐寄来第一张照片，窗边的光从早晨一直留到下午。','许岚把第一场小展览搬进橱窗。'];
 const moods=['预算很紧','还有余地','志在必得'],odds=[[100,40,10],[100,75,25],[100,85,60]];
 const labels=['直接成交','多谈一点','坚持高价'];
 const adjustments=[-6,-2,6,2],prices=[78,92,65,94,107],values=[80,94,86,94,109],costs=[10,14,8];
 const rentRate=4*U/60,period=t=>Math.floor((t+eps)/60),phase=t=>period(t)%4;
 const cost=k=>k<0?0:costs[k]*U;
 const live=s=>estate(s,3)?.deals.filter(a=>a.sh)||[];
 const hold=(a,t)=>Math.min(12,Math.floor((t-a.at+eps)/30))*U;
 const waiting=(s,a)=>!!a.ask&&a.ask.end>s.time+eps;
 const income=(s,a)=>a.until?rentRate*Math.max(0,Math.min(60,60+s.time-a.until)):0;
 const due=(a,j)=>a.until||a.at+j*30;
 const slots=s=>(estate(s,3)?.starts||[]).filter(t=>t+60>s.time+eps);
 const liveQuote=(s,a)=>a.ask&&!waiting(s,a);
 // Do not consume any of the property quality draws. A buyer's reservation
 // follows the listing even if the player changes screens or reloads.
 function budget(seed,cycle,i,j){
  let n=(seed+Math.imul(1151,cycle)+i*331+j*83)>>>0;
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)%100
 }
 function card(t,i,route=-1,seed=1){
  const round=period(t),p=round%4,first=(i+Math.floor(round/2))%3;
  const second=(first+1+(Math.floor(round/4)+i)%2)%3;
  const who=[first,second,3-first-second];
  const trait=who[(round+i)%2];
  return {sh:true,i,name:listings[i][0],at:t,price:(prices[i]+adjustments[p])*U,repair:i===2?19*U:0,
   trait,who,attitudes:who.map((_,j)=>(round+2*i+j+2)%3),rolls:who.map((_,j)=>budget(seed,round,i,j)),
   style:-1,renovation:0,rented:false,agency:false,route}
 }
 function board(s){
  if(!available(s,3,3))return [];
  const d=estate(s,3),round=period(s.time),n=Math.min(5,level(s,3)+1),limit=[5,4,3,4][round%4];
  const ids=[0,1];
  for(let k=0;k<Math.min(limit,n)-2;k++)ids.push(2+(round+k)%(n-2));
  return ids.filter(i=>d.bought[i]!==round+1).map(i=>card(s.time,i,d.route,d.marketSeed))
 }
 function allowed(s,a,agency){
  const open=live(s);
  return open.length<2&&slots(s).length<2&&(!agency||a.i<2&&!open.some(x=>x.agency))
 }
 function take(s,i,agency=false){
  const d=estate(s,3),a=board(s).find(x=>x.i===i);
  if(!a||!allowed(s,a,agency)||!pay(s,agency?0:a.price+a.repair))return false;
  d.marketSeed??=s.seed;
  a.rolls=a.who.map((_,j)=>budget(d.marketSeed,period(a.at),i,j));
  a.agency=agency;a.id=++d.serial;
  d.starts=[...slots(s),s.time];d.bought[i]=period(s.time)+1;d.deals.push(a);return true
 }
 function renovate(s,a,k){
  if(!integer(k,2)||a.style!==-1||a.rented||a.ask||!pay(s,cost(k)))return false;
  a.style=k;a.renovation=cost(k);return true
 }
 function visitor(a,j,style=a.style){
  const t=due(a,j),p=phase(t),buyer=a.who[j],match=style===buyer,rare=match&&style===a.trait;
  const planning=a.i===3&&j===1&&phase(a.at)===0&&p===1;
  const base=(values[a.i]+adjustments[p]+(match?18:0)+(rare?6:0)+(planning?8:0))*U+cost(style)/2;
  return {j,buyer,t,phase:p,match,rare,planning,base,mood:a.attitudes[j]}
 }
 function account(a,quote,t,style=a.style){
  const fee=Math.ceil(quote*32/1000),h=hold(a,t),renovation=cost(style);
  const total=a.price+a.repair+renovation,net=quote-fee-h,project=net-total;
  const cash=a.agency?Math.max(0,renovation+(project>0?Math.floor(project*4/10):project)):net;
  const spent=a.agency?renovation:total;
  return {fee,hold:h,quote,cash,cost:spent,project,profit:cash-spent,breakEven:Math.ceil((total+h)*1000/968)}
 }
 function options(a,j,t,style=a.style){
  const v=visitor(a,j,style),start=Math.max(t,v.t);
  const rows=labels.map((label,k)=>{
   const end=start+(k?10:0),chance=odds[v.mood][k];
   const extra=k===0&&v.match&&a.route===0?5:k===2&&v.rare&&a.route===1?12:0;
   const yes=account(a,v.base+([0,6,14][k]+extra)*U,end,style);
   const no=k?account(a,v.base-6*U,end,style):yes;
   return {k,label,end,chance,extra,yes,no,expected:(yes.profit*chance+no.profit*(100-chance))/100}
  });
  return {...v,rows}
 }
 function plain(a,t,style=a.style){
  const raw=Math.min(a.price+a.repair,(values[a.i]+adjustments[phase(t)])*U);
  return account(a,Math.floor(raw*94/100)+cost(style)/2,t,style)
 }
 const visits=a=>a.ask?[a.ask.j]:a.until?[2]:[0,1];
 function ask(s,id,j,k){
  const a=live(s).find(x=>x.id===id);
  if(!a||a.rented||a.ask||!visits(a).includes(j)||!integer(k,2)||!k)return false;
  const v=options(a,j,s.time);if(!v.match||v.t>s.time+eps)return false;
  const row=v.rows[k],accepted=a.rolls[j]<row.chance;
  a.ask={j,k,accepted,end:s.time+10,quote:(accepted?row.yes:row.no).quote};return true
 }
 function rental(s,a){
  if(a.agency||a.until||waiting(s,a))return false;
  a.until=s.time+60;a.rented=true;delete a.ask;return true
 }
 function advance(s,d){
  let changed=false;
  for(const a of d.deals)if(a.sh&&a.rented&&a.until<=s.time+eps){a.rented=false;changed=true}
  return changed
 }
 // j = -1 is the ordinary buyout. j = -2 returns an agency commission.
 function final(s,a,j){
  if(!a||a.rented||waiting(s,a))return null;
  if(j===-2)return a.agency?{quote:0,fee:0,hold:0,cost:a.renovation,cash:0,profit:-a.renovation}:null;
  if(a.agency&&a.style<0)return null;
  if(j===-1)return plain(a,s.time);
  if(!visits(a).includes(j)||due(a,j)>s.time+eps)return null;
  return a.ask?account(a,a.ask.quote,s.time):options(a,j,s.time).rows[0].yes
 }
 function close(s,id,j,seenCash){
  const d=estate(s,3),a=live(s).find(x=>x.id===id),v=final(s,a,j);
  if(!v||v.cash!==seenCash)return false;
  const buyer=j<0?-1:a.who[j],r=entry(s,3);
  const record={name:listings[a.i][0],i:a.i,buyer,style:a.style,agency:a.agency,seconds:Math.round(s.time-a.at),
   cash:v.cash,profit:v.profit,quote:v.quote,cost:v.cost,rent:income(s,a)};
  d.receipt=record;d.profit+=v.profit;s.money+=v.cash;d.deals.splice(d.deals.indexOf(a),1);
  d.history=[record,...(d.history||[])].slice(0,8);
  if(a.style!==-1&&v.profit>0){r.wins++;r.net+=v.profit/(100*U)}
  if(buyer>=0){
   const book=r.gallery??={},key=a.i*3+buyer;
   if(!book[key])book[key]={...record,best:v.profit};
   else book[key].best=Math.max(book[key].best,v.profit);
   d.sold=record
  }
  return true
 }
 function stamp(s){
  const d=estate(s,3);if(!d?.starts)return '';
  return [slots(s).length,...live(s).map(a=>[a.id,hold(a,s.time),hold(a,s.time+10),
   a.rented?2:waiting(s,a)?3:a.ask?4:a.at+30>s.time+eps?0:1].join(':'))].join(',')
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
   const ref=card(a.at,a.i,a.route,d.marketSeed);
   if(!['price','repair','who','attitudes','trait','rolls'].every(k=>JSON.stringify(ref[k])===JSON.stringify(a[k])))return false;
   const q=a.ask;if(!q)return true;
   if(!small(q.j)||!small(q.k)||!q.k||!finite(q.end)||q.end>s.time+10+eps||q.end<due(a,q.j)+10-eps||
     (q.j===2)!==!!a.until||a.rented||a.style!==a.who[q.j])return false;
   const row=options(a,q.j,q.end-10).rows[q.k];
   return q.accepted===(a.rolls[q.j]<row.chance)&&q.quote===(q.accepted?row.yes:row.no).quote
  })
 }
 return {U,homes,people,jobs,traits,uses,notes,moods,labels,adjustments,cost,rentRate,phase,period,card,board,allowed,slots,
  take,live,hold,waiting,liveQuote,income,due,visits,visitor,options,plain,account,renovate,ask,rental,advance,final,close,stamp,valid}
}
if(typeof module!=='undefined')module.exports=createExchange;
