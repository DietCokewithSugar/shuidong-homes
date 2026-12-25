// City news and apartment features use independent, repeatable random streams.
// Quotes freeze on listing. Simulated market values move with the calendar.
const Market=(()=>{
 const tags=['地铁口','南北通透','原木梁柱','独立门厅','满墙朝南','深巷静宅','双线交汇','穿堂清风','百年木作','私家庭院','天光中庭','树影隔街'];
 const works=['入户收纳','温暖木作','定制软装','感应门灯','观景长窗','隔音墙面'];
 const sets=['轻快通勤','自在起居','匠心陈设','安心归家','四季光影','静谧一隅'];
 const theme=['自在归家','四季阳光','静居雅舍'];
 const styles=[[0,3],[1,4],[2,5]];
 const sectors=['小户型','家庭住宅','商办','大宅'];
 const group=t=>t<=1||t===3?0:t<7?1:t<9?2:3;
 const news=[['新站开通','求租旺季','通勤新线'],['公园开放','新校落成','河岸整修完工'],['商圈开业','总部入驻','步行街开放'],['花园开放周','古建修复','山景步道开放']];
 const lull=[['毕业季退租','新公寓交付','地铁施工'],['集中交房','老街施工','道路改造'],['店面转让潮','园区搬迁','商圈整修'],['别墅集中挂牌','景观整修','大宅供应增加']];
 function mix(x){x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0}
 const make=seed=>({seed:mix(seed)||81,dry:0,stamps:{},best:{},wins:0});
 function event(s,c,offset=0){
  const m=Math.floor((s.month+offset)/6),v=mix((s.folio?.seed||81)^Math.imul(c+1,13840673)^Math.imul(m,187573));
  const i=v%4,sign=(v&4)?1:-1,city=sign*(1+v%3)/100,shift=sign*(2+((v>>>8)%4))/100;
  return {i,city,shift,name:(sign>0?news:lull)[i][(v>>>12)%3],until:(m+1)*6}
 }
 function index(s,c,offset=0,t=null){
  const m=Math.floor(s.month+offset),a=event(s,c,offset),d=m/26;
  const v=1+.043*Math.sin(1.7*d+c*2.7)+.026*Math.cos(.93*d+c*.8)+a.city;
  return Math.min(1.12,Math.max(.88,v+(t!=null&&group(t)===a.i?a.shift:0)))
 }
 function roll(p){
  if(p.kind==='dev')return [];
  let v=mix(p.roll^128517),n=[+(v%100<9),+(v%100<33),1+(v%100<18),2+(v%100<10),3][p.r];
  const bag=[];
  for(let j=0;j<n;j++){
   v=mix(v+17+j);let k=v%6;
   while(bag.some(a=>a%6===k))k=(k+1)%6;
   bag.push(k+((v>>>9)%100<[5,9,16,28,55][p.r]?6:0))
  }
  return bag
 }
 const pairs=p=>styles.filter(g=>g.every(x=>p.ren.includes(x))).length;
 function benefits(p){
  let rent=0,price=0;
  for(const k of p.tags||[]){
   const rare=k>5,match=p.ren.includes(k%6);
   rent+=(rare?.016:.009)+(match?(p.kind==='sub'?.005:.012):0);
   price+=rare?.022:.012;
  }
  rent+=pairs(p)*(p.kind==='sub'?.008:.018);
  return {rent:Math.min(.085,rent),price:Math.min(.06,price)}
 }
 function stack(s,p){
  const n=s.deals.filter(q=>q.c===p.c&&q.kind==='sub').length;
  // Early renewals are cheap. Later management costs level off instead of growing forever.
  const extra=s.biz&&!s.trial?Math.min(48,.09*n**1.8+.32*Math.max(0,n-3)**1.85):.31*n**1.83;
  return 1+extra*(s.office?.stars ? .6:1)
 }
 function appraisal(s,p,shift=0){
  return Math.round(p.units*p.app*index(s,p.c,shift,p.t)*(1+p.lv*.015+benefits(p).price))
 }
 function fair(s,p,shift=0){
  if(p.kind==='sub'){
   const x=index(s,p.c,shift,p.t);
   // 17 months of comparable cash flow from a standard, unoccupied-by-player lease.
   const b=Engine.bill({...p,mode:1,guest:null,client:null,club:0});
   return Math.max(10,Math.round(b.net*17*(1+(x-1)*.35)*stack(s,p)/10)*10)
  }
  return appraisal(s,p,shift)
 }
 const gap=(s,p)=>1-Engine.ask(s,p)/fair(s,p);
 function collect(s,p){
  const f=s.folio;
  const record={id:p.id,t:p.t,c:p.c,r:p.r,name:p.name,room:p.room,tags:[...(p.tags||[])],paid:p.paid,ref:p.benchmark||p.paid,kind:p.kind,units:p.units,month:Math.floor(p.start),lv:p.lv,ren:[...p.ren],starter:!!p.starter};
  if(!p.registered&&p.benchmark&&1-p.paid/p.benchmark>=.12)f.wins++;
  p.registered=true;
  const rank=a=>a.r*100+a.tags.length*15+a.tags.filter(x=>x>=6).length*2+1-a.paid/a.ref;
  const better=(a,key)=>{if(!a[key]||a[key].id===record.id||rank(record)>rank(a[key]))a[key]=record};
  for(const k of record.tags)better(f.stamps,k);
  better(f.best,p.t)
 }
 function attach(s){
  if(s.folio===undefined){
   s.folio=make(s.seed);
   for(const h of [...s.deals,...s.offers.flat(),...s.saved,...s.jobs.map(j=>j.home),...s.town.leads,...(s.town.hunt?[s.town.hunt.p]:[])]){
    h.tags=[];h.renCost=0;
   }
   for(const h of s.deals)collect(s,h)
  }
 }
 const validTags=a=>Array.isArray(a)&&a.length<=3&&a.every(v=>Number.isInteger(v)&&v>=0&&v<12)&&new Set(a.map(k=>k%6)).size===a.length;
 function validate(s){
  const f=s.folio,int=(i,m)=>Number.isSafeInteger(i)&&i>=0&&i<=m;
  const sheet=(a,max,check)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.entries(a).every(([k,x])=>String(+k)===k&&int(+k,max)&&int(x.id,s.id)&&int(x.c,CITY.length-1)&&int(x.t,15)&&int(x.r,4)&&(x.units==null||int(x.units,24)&&x.units>0)&&int(x.lv,4)&&(x.ren==null||Array.isArray(x.ren)&&x.ren.length===x.lv&&x.ren.every(n=>int(n,5)))&&int(x.month,Math.floor(s.month))&&typeof x.name==='string'&&x.name.length<=160&&!/[<>]/.test(x.name)&&int(x.room,99999)&&int(x.paid,Number.MAX_SAFE_INTEGER)&&x.paid>0&&int(x.ref,Number.MAX_SAFE_INTEGER)&&x.ref>0&&['sub','own','dev'].includes(x.kind)&&validTags(x.tags)&&check(x,+k));
  return f&&int(f.seed,4294967295)&&int(f.dry,4)&&int(f.wins,s.signed)&&sheet(f.stamps,11,(p,k)=>p.tags.includes(k))&&sheet(f.best,15,(p,k)=>p.t===k)
 }
 return {tags,works,sets,styles,theme,group,sectors,mix,make,event,index,roll,benefits,pairs,appraisal,fair,gap,collect,attach,validate,validTags,stack}
})();
// Named households. One seat per deed, one address per household. Passive rental remains unlocked.
const Town=(()=>{
 const make=()=>({time:Array(NEIGHBORS.length).fill(0),replies:Array(NEIGHBORS.length).fill(0),projects:Array(CITY.length).fill(0),leads:[],found:[],hunt:null,runs:0,saved:0,attempts:0});
 function attach(s){if(!s.town)s.town=make();return s.town}
 const city=n=>HOUSEHOLDS.findIndex(ids=>ids.includes(n)),count=(s,c)=>HOUSEHOLDS[c].filter(n=>s.town.replies[n]).length;
 const match=(p,n)=>{
  if(!Number.isInteger(n)||n<0||n>=NEIGHBORS.length||p.c!==city(n))return 0;
  if(p.t===7&&![3,5,11,13,15].includes(n)||p.t===8&&![1,4,7,10,14].includes(n))return 0;
  const [k,v,l,w]=NEIGHBORS[n][2];return +(p.attrs[k]>=v) + +(p.attrs[l]>=w)
 };
 const bonus=(p,n=p.guest)=>Math.round(p.base*([0,.025,.055][match(p,n)]));
 const at=(s,n)=>s.deals.find(h=>h.guest===n);
 const remaining=(s,n)=>Math.max(0,GUEST_WAIT[city(n)]-s.town.time[n]);
 function invite(s,id,n){
  const p=s.deals.find(h=>h.id===id);
  if(s.biz||!p||!match(p,n)||p.guest===n)return false;
  let old=at(s,n);if(old)delete old.guest;
  p.guest=n;Engine.update(s);return true
 }
 function step(s,dt){
  const h=s.town.hunt;if(h)h.left=Math.max(0,h.left-dt);
  if(s.biz)return;
  for(const p of s.deals)if(p.guest!=null&&!s.town.replies[p.guest]){
   let n=p.guest;s.town.time[n]=Math.min(GUEST_WAIT[p.c],s.town.time[n]+dt)
  }
 }
 function intro(s,n,route){
  let c=city(n),t=s.town;
  if(s.biz||![1,2].includes(route)||!at(s,n)||remaining(s,n)>0||t.replies[n])return false;
  let a=NEIGHBORS[n],price=a[8],type=a[6],p=Engine.gen(s,c,type,'own',6+n%3,n%3===2?4:3);
  p.name=a[5];p.room=101+100*(n%3)+n;p.area=a[7];p.price=Math.round(price*(route===1?.88:1));p.app=price;
  p.base=Math.round(price*CITY[c].yield*TYPE[type][4]*1.10/12);
  p.urgent=false;p.signature=n;p.tags=[n%6,6+(n+4)%6];if(n%3===2)p.tags.push((n+2)%6);p.club=t.projects[c];p.attrs[4]=Math.max(78,p.attrs[4]);t.leads.push(p);t.replies[n]=route;
  if(route===2)Engine.earn(s,REFERRAL_CASH[c],a[0]+' · 搬家帮忙费');
  Engine.update(s);return p
 }
 function host(p){return (p.room+p.slot+2*p.c+p.r)%OWNER_TALK.length}
 const local=(s,c)=>s.deals.reduce((n,h)=>n+(h.c===c?h.units:0),0);
 const price=(s,p)=>p.price*(p.kind==='sub'?Market.stack(s,p):1);
 function cost(s,p,cut=p.cut||0){
  const raw=price(s,p)*(1-cut/100);
  return p.kind==='sub'?Math.round(raw/10)*10:Math.round(raw);
 }
 function haggle(s,id,k){
  const p=Engine.listed(s).find(x=>x.id===id);
  if(!p||p.cut!=null||p.signature!=null||![0,1,2].includes(k)||s.peak<CITY[p.c].open)return false;
  // The draw is attached to the listing. Looking at the offer again cannot reroll it.
  let roll=((Math.imul(p.id,1327217885)^Math.imul(p.room,1376312589)^Math.imul(p.base,1103515245)^(p.roll||0))>>>0)%100;
  p.cut=roll<Growth.bids(s,p)[k]?CUTS[k]:0;
  s.town.attempts++;return {cut:p.cut,less:cost(s,p,0)-cost(s,p)}
 }
 const pledge=c=>[26800,460000,2250000,4500000][c];
 function fund(s,c,k){
  if(!Number.isInteger(c)||c<0||c>=CITY.length||s.city!==c||![1,2].includes(k)||(s.biz?local(s,c):count(s,c))<3||s.town.projects[c]||s.money<pledge(c))return false;
  s.money-=pledge(c);s.spent+=pledge(c);s.town.projects[c]=k;
  Engine.log(s,'共建 · '+CLUBS[c][k-1],-pledge(c));
  for(let p of [...s.deals,...s.offers[c],...s.saved,...s.town.leads,...(s.town.hunt?[s.town.hunt.p]:[]),...s.jobs.map(j=>j.home)])if(p.c===c)p.club=k;
  Engine.update(s);return true
 }
 const max=p=>p.club===2?4:3;
 // Search uses a separate random stream. The full result is saved when the job is started.
 // Only the selected listing survives. No offline purchase, refresh, rent boost or reroll.
 const level=s=>[0,3,6,10,16].filter(x=>Object.keys(s.types).length>=x).length;
 const volume=s=>[12,18,24,36,48][level(s)-1];
 function scan(s,k,cap=true){
  const c=s.city,t=s.town;
  if(s.biz||t.hunt||!s.signed||s.visits>=6||s.peak<CITY[c].open||![0,1,2].includes(k)||typeof cap!=='boolean')return false;
  let pool=TYPE.map((_,i)=>i).filter(i=>k===0?[0,1,2,3,4].includes(i):k===1?i!==1:s.types[i]==null);
  if(!pool.length)return false;
  const l=volume(s),bag=[],shadow={...s,seed:((s.seed^Math.imul(t.runs+1,134775813)^Math.imul(c+7,99346771))>>>0)||25};
  const budget=cap?Math.floor(s.money):null;
  for(let i=0;i<l;i++){
   const type=pool[(shadow.seed>>>1)%pool.length];
   let p=Engine.gen(shadow,c,type,k===0||type===1?'sub':'own',i%9);
   const q=Engine.quote(s,p);bag.push({p,q,score:k===1?Market.gap(s,p):k===2?p.r*1000+q.roi:q.roi})
  }
  let choices=bag.filter(x=>budget==null||x.q.cash<=budget);
  const hit=choices.length?choices.sort((a,b)=>b.score-a.score)[0]:bag.sort((a,b)=>a.q.cash-b.q.cash)[0];
  const duration=t.runs?900:30;hit.p.id=++s.id;
  t.hunt={p:hit.p,k,left:duration,duration,volume:l,budget,matched:choices.length,initial:hit.q.cash};
  s.visits++;t.runs++;return true
 }
 const ready=s=>!!s.town.hunt&&s.town.hunt.left===0;
 function dismiss(s,id){
  const t=s.town;if(!ready(s)||t.hunt.p.id!==id)return false;
  t.hunt=null;return true
 }
 function checkScan(s){
  const h=s.town.hunt;
  if(!Number.isSafeInteger(s.town.runs)||s.town.runs<0||s.town.runs>(s.days+1)*6)return false;
  if(h===null)return true;
  return s.town.runs>0&&s.signed>0&&[0,1,2].includes(h.k)&&[12,18,24,36,48].includes(h.volume)&&Number.isInteger(h.matched)&&h.matched>=0&&h.matched<=h.volume&&
   (h.budget===null||Number.isSafeInteger(h.budget)&&h.budget>=0)&&Number.isSafeInteger(h.initial)&&h.initial>0&&
   Number.isFinite(h.left)&&h.left>=0&&h.left<=h.duration&&h.duration===(s.town.runs===1?30:900)&&h.p&&s.peak>=CITY[h.p.c].open&&
   h.p.kind!=='dev'&&(h.left===0||h.p.cut==null)&&h.p.signature==null&&h.p.guest==null&&h.p.units===1&&h.p.lv===0
 }

 function valid(s){
  const t=attach(s),range=(x,lim)=>Number.isSafeInteger(x)&&x>=0&&x<=lim;
  if(!checkScan(s))return false;
  if(![t.time,t.replies,t.projects,t.found,t.leads].every(Array.isArray)||t.time.length!==NEIGHBORS.length||t.replies.length!==NEIGHBORS.length||t.projects.length!==CITY.length||!range(t.saved,Number.MAX_SAFE_INTEGER)||!range(t.attempts,Number.MAX_SAFE_INTEGER))return false;
  if(t.time.some((x,k)=>!Number.isFinite(x)||x<0||x>GUEST_WAIT[city(k)])||t.replies.some((r,k)=>!range(r,2)||r&&remaining(s,k)>0)||t.projects.some((r,c)=>!range(r,2)||r&&!s.biz&&count(s,c)<3))return false;
  const lead=new Set(),guests=new Set(),signatures=new Set();
  for(const n of [...t.found,...t.leads.map(x=>x.signature)]){
   if(!range(n,NEIGHBORS.length-1)||lead.has(n)||!t.replies[n])return false;lead.add(n);
  }
  if(lead.size!==t.replies.filter(Boolean).length)return false;
  const ok=(p,owned,referred)=>{
   if((p.club??0)!==t.projects[p.c]&&!(p.oldClub===true&&range(p.club,2))||p.cut!=null&&![0,...CUTS].includes(p.cut))return false;
   if(p.guest!=null){if(!owned||(!match(p,p.guest)&&p.client?.n!==p.guest)||guests.has(p.guest))return false;guests.add(p.guest)}
   if(p.signature!=null){
    const n=p.signature;if(!range(n,NEIGHBORS.length-1)||(!owned&&!referred)||!lead.has(n)||signatures.has(n)||owned&&!t.found.includes(n)||p.kind!=='own'||city(n)!==p.c||p.t!==NEIGHBORS[n][6]||p.cut!=null)return false;
    signatures.add(n)
   }
   return true
  };
  return s.deals.every(p=>ok(p,true,false))&&t.leads.every(p=>ok(p,false,true))&&[...(t.hunt?[t.hunt.p]:[]),...s.saved,...s.offers.flat(),...s.jobs.map(j=>j.home)].every(p=>ok(p,false,false))
 }
 return {local,scan,level,volume,ready,dismiss,make,attach,city,count,match,bonus,at,remaining,invite,step,intro,host,cost,haggle,pledge,fund,max,valid}
})();

// City ventures earn in real seconds. They never advance the rental calendar,
// change a listing, or count toward rent achievements and the leaderboard.
const Chain=(()=>{
 const shops=[
  {name:'骑楼糖水铺',type:7,cost:20000,rate:180},
  {name:'胡同客栈',type:2,cost:250000,rate:2500},
  {name:'天际会所',type:15,cost:2000000,rate:24000},
  {name:'水上度假村',type:10,cost:20000000,rate:250000}
 ];
 const prices=[1,3,12,48,216,972],cap=prices.length;
 const open=s=>!!s.biz&&!s.trial&&!!s.owned.length;
 const levels=s=>s.chain?.levels||shops.map(()=>0);
 const count=s=>levels(s).filter(Boolean).length;
 const base=(c,k)=>k?shops[c].rate*3**(k-1):0;
 function bonus(l,pair){
  if(!pair)return 0;
  const [a,b]=pair;
  return Math.round((base(a,l[a])+base(b,l[b]))*.12*Math.min(l[a],l[b]))
 }
 function rate(s,percent=Office.rate(s),l=levels(s),pair=s.chain?.pair){
  if(s.trial||!s.biz)return 0;
  const n=l.reduce((v,k,c)=>v+base(c,k),0)+bonus(l,pair);
  return Office.apply(n,percent)
 }
 const grant=s=>s.biz&&!s.trial&&!s.signed?1:0;
 function lock(s,c,k){
  if(s.peak<CITY[c].open)return '峰值达标后开放';
  if(!s.cities.includes(c))return '先在'+CITY[c].name+'签约';
  if(k>=3&&Town.local(s,c)<3)return '本城在租 '+Town.local(s,c)+' / 3 套';
  if(k===5&&!s.owned.includes(c))return '先买本城产权房';
  if(c===3&&k===5&&!s.delivered.length)return '先交付一个楼盘';
  return ''
 }
 function quote(s,c,n=1){
  const l=levels(s).slice(),k=l[c];
  let cost=0,reason='';
  for(;l[c]<Math.min(k+n,cap);l[c]++){
   reason=lock(s,c,l[c]);if(reason)break;
   cost+=shops[c].cost*prices[l[c]]
  }
  return {k,qty:l[c]-k,cost,reason,inc:rate(s,Office.rate(s),l)-rate(s)}
 }
 function buy(s,c,k,n=1){
  if(!open(s)||!shops[c]||![1,2,3].includes(n)||levels(s)[c]!==k)return false;
  const q=quote(s,c,n);
  if(!q.qty||!Engine.pay(s,q.cost,shops[c].name+' ×'+q.qty))return false;
  s.chain??={levels:levels(s),pair:null,auto:null};
  s.chain.levels[c]+=q.qty;
  if(s.chain.auto===c&&(s.chain.levels[c]>=s.chain.limit||!quote(s,c).qty))stop(s);
  return true
 }
 function link(s,a,b){
  const l=levels(s);
  if(!open(s)||!Number.isInteger(a)||!Number.isInteger(b)||a>=b||!l[a]||!l[b])return false;
  s.chain.pair=[a,b];return true
 }
 // A single nominated city, with a hard budget ceiling at the next locked step.
 function stop(s){s.chain.auto=null;delete s.chain.limit}
 function budget(s,c){
  const limit=s.chain?.auto===c?s.chain.limit:cap;
  return quote(s,c,limit-levels(s)[c])
 }
 function toggle(s,c){
  if(!open(s)||count(s)<3||!shops[c]||!levels(s)[c])return false;
  if(s.chain.auto===c)stop(s);
  else if(quote(s,c).qty){
   const q=budget(s,c);
   s.chain.auto=c;s.chain.limit=q.k+q.qty
  }
  else return false;
  return true
 }
 function delay(s){
  const c=s.chain?.auto;
  if(c==null||!open(s))return Infinity;
  const q=quote(s,c);
  if(!q.qty)return Infinity;
  const gap=q.cost+Office.floor-s.money;
  return gap<=0?0:Math.max(1e-10,gap/Engine.perSecond(s))
 }
 function valid(s){
  if(s.chain===undefined)return true;
  if(!s.chain||!s.biz||!s.owned.length)return false;
  const {levels:l,pair,auto}=s.chain;
  if(!Array.isArray(l)||l.length!==shops.length||l.some((k,c)=>
   !Number.isInteger(k)||k<0||k>cap||k&&(!s.cities.includes(c)||s.peak<CITY[c].open)||
   k===cap&&(!s.owned.includes(c)||c===3&&!s.delivered.length)))return false;
  const started=c=>Number.isInteger(c)&&!!l[c];
  return (pair===null||Array.isArray(pair)&&pair.length===2&&pair.every(started)&&pair[0]<pair[1])&&
   (auto===null?s.chain.limit===undefined:count(s)>=3&&started(auto)&&Number.isInteger(s.chain.limit)&&l[auto]<s.chain.limit&&s.chain.limit<=cap)
 }
 return {shops,open,levels,count,base,bonus,rate,grant,quote,buy,link,toggle,delay,budget,stop,valid,cap}
})();

// Plot numbers are stable within each block. Only neighbouring occupied
// plots of the same type form a street. No revenue for public scenery.
const Street13=(()=>{
 const kind=x=>!x?'':[0,3,5].includes(x.f)?'学生街':'文艺街';
 function slot(s,p){
  const used=new Set(s.deals.filter(q=>q.c===p.c&&p.id!==q.id).map(q=>q.land6));
  let i=0;while(used.has(i))i++;return i
 }
 function valid(s,p,i){
  return Number.isSafeInteger(i)&&i>=0&&i<=100000&&(Math.floor(i/28)===Math.floor(slot(s,p)/28)||s.deals.some(q=>q.c===p.c&&Math.floor(q.land6/28)===Math.floor(i/28)))&&
   !s.deals.some(q=>q.c===p.c&&q.id!==p.id&&q.land6===i)
 }
 function index(s,c){
  const map=new Map();
  for(const p of s.deals)if(p.c===c&&p.client)map.set(p.land6,p);
  return map
 }
 function bonus(s,p,map){
  if(!p?.client||!p.contract13)return 0;
  const i=p.land6,base=i-i%28;
  const paired=ADJ13[p.c][i%28].some(j=>kind(map.get(base+j)?.client)===kind(p.client));
  return paired?Math.round(p.base*((s.office?.stars||0)>=3 ? .08 : .04)):0
 }
 function preview(s,p,x,i=slot(s,p)){
  if(!s.biz||!Number.isInteger(i))return 0;
  const map=index(s,p.c),base=i-i%28,old=map.get(i);
  if(x)map.set(i,{...p,land6:i,client:x,contract13:true});else map.delete(i);
  let diff=bonus(s,map.get(i),map)-(old?.street||0);
  for(const j of ADJ13[p.c][i%28]){
   const h=map.get(base+j);
   if(h)diff+=bonus(s,h,map)-(h.street||0)
  }
  return diff
 }
 function update(s){
  if(!s.biz)return;
  const used=CITY.map(()=>new Set()),maps=CITY.map(()=>new Map());
  for(let k=s.deals.length-1;k>=0;k--){
   const p=s.deals[k],set=used[p.c];
   if(!Number.isSafeInteger(p.land6)||p.land6<0||p.land6>100000||set.has(p.land6)){
    let i=0;while(set.has(i))i++;p.land6=i
   }
   set.add(p.land6);
   if(p.client)maps[p.c].set(p.land6,p)
  }
  for(const p of s.deals)if(p.client||p.street)p.street=bonus(s,p,maps[p.c])
 }
 return {kind,slot,valid,preview,update}
})();
const Engine=(()=>{
 const round=Math.round,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sum=(list,f)=>list.reduce((a,v)=>a+f(v),0);
 const Q=[1,1.045,1.10,1.18,1.25],D=86400,REST=16*3600;
 function rand(s){let n=s.seed>>>0;n^=n<<13;n^=n>>>17;n^=n<<5;s.seed=n>>>0;return s.seed/4294967296}
 function sample(s,ar){return ar[Math.floor(rand(s)*ar.length)]}
 const uid=s=>++s.id;
 function newGame(seed=Date.now(),now=Date.now(),trial=false){
  const s={v:1,atlas:2,folio:Market.make(seed),town:Town.make(),trial,seed:seed>>>0||27,id:0,money:18800,peak:18800,month:0,time:0,stamp:now,first:now,city:0,weather:'sun',sound:true,log:[],deals:[],jobs:[],offers:[],days:0,count:0,earned:0,spent:0,tickets:5,wait:0,rerolls:0,pity:0,flips:0,delivered:[],refits:0,badges:[],types:{},cities:[],owned:[],goal:0,ads:0,record:0,history:[],visits:0,saved:[],script:0,preference:1,reports:[],recent:[],daily:0,dayClaims:[],signed:0,subbed:0};
  for(let i=0;i<CITY.length;i++)s.offers.push(draw(s,i,true));
  log(s,'失业后回到惠州，取出积蓄',s.money);update(s);return s
 }
 function log(s,title,v){s.log.unshift([Math.floor(s.month)+1,title,round(v)]);s.log.length=Math.min(38,s.log.length)}
 function pay(s,cost,title){if(!(cost>=0&&cost<=s.money&&Number.isFinite(cost)))return false;s.money-=cost;s.spent+=cost;log(s,title,-cost);return true}
 function earn(s,n,title){if(n>0){s.money+=n;log(s,title,n)}}
 // Reprice only the marginal yield as the portfolio grows. The wall clock never
 // changes a player's rate. The legacy simulation and developer sandbox keep their calendar.
 function flow(base,percent=0){
  if(base<=1750)return Office.apply(base,percent)/8;
  // Use the exact anchor (218.75) to keep the transition continuous.
  return Office.apply(1750,percent)/8+(1750/8)*((base/1750)**.6-1)*(1+percent/100)
 }
 function tickCost(s,a=totals(s)){
  if(s.biz&&!s.trial)return a.net?a.net/flow(a.before-a.admin,Office.rate(s)):8;
  return s.month<18?8:s.month<60?40:s.month<140?65:2040
 }
 // A showing is a one-shot commission. From level two the manager handles
 // a continuous stream of showings, including during offline settlement.
 const assisted=(s,level=s.office?.level||0)=>!!s.biz&&!s.trial&&level>=2;
 function showingFee(s,a=totals(s)){return Math.floor(12*a.net/tickCost(s,a))}
 function showHome(s){
  if(!s.biz||s.trial||!s.deals.length||assisted(s)||s.nextTour>s.time)return 0;
  const fee=showingFee(s);
  if(!fee)return 0;
  s.nextTour=s.time+20;earn(s,fee,'带看佣金');s.sideIncome=(s.sideIncome||0)+fee;
  update(s);return fee
 }
 function extraRate(s,a=totals(s)){
  return Chain.rate(s)+Chain.grant(s)+(assisted(s)?.6*a.net/tickCost(s,a):0)
 }
 function perSecond(s,a=totals(s)){return a.net/tickCost(s,a)+extraRate(s,a)}
 function gain(s,change=0,percent=Office.rate(s),level=s.office?.level||0){
  const a=totals(s),before=a.before+change,n=before-adminFee(before);
  const after=s.biz&&!s.trial?flow(n,percent):Office.apply(n,percent)/tickCost(s,a);
  return after*(assisted(s,level)?1.6:1)+Chain.rate(s,percent)-perSecond(s,a)
 }
 const idx=Market.index;
 function gen(s,c,t,kind,slot,force=-1){
  let u=rand(s),r=force>=0?force:u<.003?4:u<.03?3:u<.15?2:u<.47?1:0;
  let type=TYPE[t],city=CITY[c],area=round(type[2]*(.85+.32*rand(s))),attrs=type[5].map(v=>clamp(round(v-10+rand(s)*18+r*2.25),18,100));
  let q=Q[r],score=sum(attrs,x=>x)/6;
  let app=round(area*city.price*type[3]*(1+(score-65)*.0035)*(1+(q-1)*.45)/100)*100;
  let price=round(app*idx(s,c,0,t)*(.845+rand(s)*.27)/100)*100;
  let base=round(app*city.yield*type[4]*q*(.94+.14*rand(s))/12);
  let lease=kind==='sub';
  if(lease){base=round((t===0?990:t===1?1340:t===3?1720:2140)*city.diff*(.91+rand(s)*.17)*q);price=round(base*(t===0?2.6:4.2)*(.85+.32*rand(s))/100)*100}
  let upstream=lease?round(base*(t===0?.685:t===1?.66:.614)*(.94+.08*rand(s))):0;
  let name=city.stems[slot%10]+sample(s,c===3?['水屋','小筑','别院','海居','度假屋']:['里','公寓','雅舍','新村','南苑','华庭','里巷','家园','居','街坊']);
  const home={id:uid(s),renCost:0,roll:s.seed>>>0,club:s.town.projects[c],c,t,slot,kind,r,area,attrs,app,price,base,upstream,lv:0,ren:[],mode:1,units:1,name,room:(1+Math.floor(rand(s)*7))*100+1+Math.floor(rand(s)*8),staged:s.month};
  home.tags=Market.roll(home);
  if(kind==='own'){
   const u=Market.mix(home.roll^98447);
   home.urgent=u%1000<32;
   if(home.urgent)home.price=Math.round(Market.fair(s,home)*(.735+((u>>>13)%61)/1000)/100)*100;
   else home.price=round(home.price*(1+Market.benefits(home).price)/100)*100;
  }
  return home
 }
 function draw(s,c,initial=false){
  let a=[],fresh=!s.signed&&c===0&&initial;
  let pool=[0,0,2,3,4,4,5,6,7,8,9,10,11,12,13,14,15];
  for(let k=0;k<9;k++){
   let t=k<3?[0,1,sample(s,[2,3,4])][k]:k===3?0:k===4?sample(s,[2,3,4,5,7]):sample(s,pool);
   let f=k===8&&s.pity>=7&&!initial?3:-1;
   a.push(gen(s,c,t,k<3?'sub':'own',k,f))
  }
  if(fresh){
   const spec=[['下塘小筑',0,2750,1060,730,0,26,302],['东堤公寓',1,5350,1430,957,1,34,502],['水东里',2,8950,2070,1250,2,73,203]];
   spec.forEach(([name,t,price,base,upstream,r,area,room],k)=>Object.assign(a[k],{name,t,price,base,upstream,r,area,room,tags:[[],[1],[5,10]][k],attrs:TYPE[t][5].map(x=>x+k*2)}));
  }
  if(!initial){s.pity=a.some(h=>h.r>=3)?0:s.pity+1;s.rerolls++}
  return a
 }
 function ask(s,p){return Town.cost(s,p)}
 function listed(s){return s.offers[s.city].concat(s.saved.filter(x=>x.c===s.city),s.town.leads.filter(x=>x.c===s.city),Town.ready(s)&&s.town.hunt.p.c===s.city?[s.town.hunt.p]:[])}
 function reserve(s,id){
  let a=s.offers[s.city],i=a.findIndex(h=>h.id===id);
  if(i<0){let p=s.saved.find(h=>h.id===id);if(!p||p.c!==s.city)return false;s.saved=s.saved.filter(h=>h!==p);a.push(p);return true}
  if(s.saved.length>=3)return false;
  s.saved.push(...a.splice(i,1));return true
 }
 function refresh(s,search=0){
  const fee=[1,2,3][search],city=s.city;
  if(s.biz||!Number.isInteger(search)||!fee||s.tickets<fee||s.peak<CITY[city].open)return false;
  const missing=TYPE.map((t,i)=>i).filter(i=>s.types[i]==null);
  if(search===1&&!missing.length)return false;
  s.tickets-=fee;
  const next=draw(s,city);
  if(search===1){const type=sample(s,missing),k=type===1?1:5;next[k]=gen(s,city,type,type===1?'sub':'own',k,next[k].r)}
  if(search===2)next[2]=gen(s,city,next[2].t,'sub',2,Math.max(2,next[2].r));
  if(!next.some(h=>h.urgent)&&s.folio.dry===4){
   const h=next[3];h.urgent=true;h.price=round(Market.fair(s,h)*.79/100)*100;
  }
  s.folio.dry=next.some(h=>h.urgent)?0:s.folio.dry+1;
  s.offers[city]=next;return true
 }
 const focus=s=>(s.days+2*s.city)%6;
 function bill(p,mode=p.mode){
  const a=p.attrs,m=p.units,sub=p.kind==='sub',grade=TYPE[p.t][1];
  let appeal=(a[0]*.24+a[1]*.15+a[2]*.1+a[3]*.24+a[4]*.12+a[5]*.15);
  let luxe=(a[2]*.35+a[1]*.26+a[4]*.18+a[5]*.21);
  let occ=clamp(.77+appeal*.00235+(grade===1?.04:0)-(grade===3?.064:0),.77,.978);
  if(mode===0)occ=.995;
  if(mode===2)occ=clamp(occ-.28+(luxe-42)*.005,.54,.966);
  let sticker=round(p.base*(mode===0?.929:mode===2?1.155:1)*(1+(sub?[0,.022,.034,.042,.048][p.lv]:p.lv*.04)+Market.benefits(p).rent));
  let collected=round(occ*sticker),vacancy=sticker-collected;
  let tax=sub?0:round(p.app*(p.legacyTax??CITY[p.c].tax)/12),service=round(p.base*(.086-a[3]*.00038+(mode===2?.032:0)+(grade===3?.018:0)));
  const club=p.club===1?round(p.base*.026)*m:0,street=p.street||0;
  const core=(collected-service-tax-p.upstream)*m+club;
  const guest=p.client?Venture.extra(p,p.client,mode,core):Town.bonus(p);
  const net=core+guest+street;
  return {gross:sticker*m,vacancy:vacancy*m,service:service*m,tax:tax*m,up:p.upstream*m,net,occ,guest,club,street}
 }
 function best(p){return [1,0,2].sort((a,b)=>bill(p,b).net-bill(p,a).net)[0]}
 function quote(s,p){
  const cash=ask(s,p),mode=best(p),net=bill(p,mode).net;
  return {cash,mode,net,roi:1200*net/cash}
 }
 function value(s,p){
  if(p.kind==='sub')return p.deposit;
  let fair=round(Market.fair(s,p)*.967);
  if(p.kind==='dev')return fair;
  let age=Math.max(0,s.month-p.start);
  return Math.min(fair,round(p.paid*(.954+.25*Math.min(1,age/100))+(p.renCost||0)*.45));
 }
 const worth=s=>Math.floor(s.money+sum(s.deals,p=>value(s,p))+sum(s.jobs,j=>j.cost));
 const own=p=>p.kind!=='sub';
 // Progressive operating overhead applies to the excess only. Per-home profit stays comparable across listings.
 const adminFee=n=>round(Math.max(0,n-150000)*.28+Math.max(0,n-1500000)*.16+Math.max(0,n-3000000)*.16);
 const pooled=(n,s)=>Office.apply(n-adminFee(n),Office.rate(s));
 function totals(s){
  const a={gross:0,vacancy:0,net:0,guest:0,club:0,street:0,tax:0,up:0,service:0,units:0,own:0,deposit:0};
  for(let p of s.deals){let b=bill(p);for(let k of ['net','gross','vacancy','tax','service','up','guest','club','street'])a[k]+=b[k];a.units+=p.units;if(own(p))a.own+=p.units;else a.deposit+=p.deposit}
  a.before=a.net;a.admin=adminFee(a.before);a.net=pooled(a.before,s);a.dividend=a.net-(a.before-a.admin);return a
 }
 function record(s,p){
  Market.collect(s,p);
  s.types[p.t]=Math.max(p.r,s.types[p.t]??-1);if(!s.cities.includes(p.c))s.cities.push(p.c);
  if(own(p)&&!s.owned.includes(p.c))s.owned.push(p.c)
 }
 const goalStats=s=>[s.signed,totals(s).units,s.refits,s.record,s.owned.length,+s.cities.includes(1),+s.owned.includes(1),+s.owned.includes(2),+s.owned.includes(3),s.delivered.length,s.record,Object.keys(s.types).length,new Set(s.delivered).size,s.dayClaims.length];
 const thresholds=[1,3,1,1000,1,1,1,1,1,1,1000000,16,CITY.length,30];
 function update(s){
  Street13.update(s);Venture.tick(s);
  let a=totals(s);s.peak=Math.max(s.peak,worth(s));s.record=Math.max(s.record,a.net);
  let ok=[s.signed,s.owned.length,s.cities.length>1,Object.values(s.types).some(x=>x>=3),s.owned.includes(2),s.delivered.length,s.record>=1000000,Object.keys(s.types).length===16,s.dayClaims.length>=30];
  ok.forEach((x,i)=>{if(x&&!s.badges.includes(i))s.badges.push(i)});
  if(!s.history.length||s.history.at(-1)[1]!==a.net){s.history.push([Math.floor(s.month)+1,a.net]);if(s.history.length>32)s.history.shift()}
  return a
 }
 function claim(s){
  let k=s.goal;if(!GOALS[k]||goalStats(s)[k]<thresholds[k])return false;
  earn(s,GOALS[k][3],GOALS[k][0]);s.goal++;update(s);return true
 }
 function loss(s,p){
  return bill(p).net-(p.street||0)-Street13.preview(s,p,null,p.land6)
 }
 function prize(s,p){
  if(!p||!s.biz||s.trial||s.time<(s.nextBubble??8)||p.c!==s.city)return 0;
  return Math.max(1,Math.floor((s.office?.stars>=4?10:5)*bill(p).net/tickCost(s)))
 }
 function bubble(s,id){
  const p=s.deals.find(h=>h.id===id),n=prize(s,p);
  if(!n)return 0;
  s.nextBubble=s.time+35;s.sideIncome=(s.sideIncome||0)+n;
  earn(s,n,'街坊红包 · '+p.name);update(s);return n
 }
 function acquire(s,id,mode,cid,land6){
  let p=listed(s).find(v=>v.id===id);
  if(!p||p.c!==s.city||s.peak<CITY[p.c].open||![0,1,2].includes(mode)||bill(p,mode).net<=0)return false;
  let client;
  if(s.biz){
   mode=best(p);
   if(own(p)&&!Venture.permit(s))return false;
   if(!own(p)||cid!=null){
    client=Venture.idle(s).find(x=>x.id===cid);
    if(!client)return false
   }
  }
  if(land6!==undefined&&!Street13.valid(s,p,land6))return false;
  let cost=ask(s,p);if(!pay(s,cost,p.name+(own(p)?' · 购入':' · 签约')))return false;
  s.offers[s.city]=s.offers[s.city].filter(v=>v!==p);s.saved=s.saved.filter(v=>v!==p);
  if(land6!==undefined)p.land6=land6;
  p.benchmark=Market.fair(s,p);if(client)Venture.assign(p,client);p.mode=mode;p.start=s.month;p.paid=cost;p.deposit=own(p)?0:Math.floor(cost*.83);
  if(p.signature!=null){
   s.town.leads=s.town.leads.filter(h=>h!==p);s.town.found.push(p.signature);
  }
  if(s.town.hunt?.p===p)s.town.hunt=null;
  if(p.cut)s.town.saved+=Town.cost(s,p,0)-cost;
  s.deals.unshift(p);record(s,p);s.signed++;if(!own(p))s.subbed++;
  if(!s.biz&&!s.offers[s.city].length)s.offers[s.city]=draw(s,s.city);
  update(s);return true
 }
 function remove(s,id){
  let p=s.deals.find(x=>x.id===id);if(!p)return false;
  earn(s,value(s,p),p.name+(own(p)?' · 卖出':' · 退押'));s.deals=s.deals.filter(x=>x!==p);s.flips++;if(s.chain?.auto===p.c&&!Chain.quote(s,p.c).qty)Chain.stop(s);update(s);return true
 }
 function improve(s,p,k){
  if(!Number.isInteger(k)||p.ren.includes(k)||p.lv>=Town.max(p)||k<0||k>5)return null;
  let a={...p,attrs:p.attrs.slice(),ren:p.ren.slice()};a.lv++;a.ren.push(k);a.attrs[k]=Math.min(100,a.attrs[k]+17);
  let cost=round((own(p)?p.app*.018:p.base*.42)*p.units*Math.pow(own(p)?1.72:2.75,p.lv)*(p.club===2?.7:1));
  a.renCost=(p.renCost||0)+cost;if(s.biz)a.mode=best(a);return {p:a,cost}
 }
 function upgrade(s,id,k){
  let i=s.deals.findIndex(p=>p.id===id);if(i<0)return false;
  let u=improve(s,s.deals[i],k);if(!u||!pay(s,u.cost,'装修 · '+Market.works[k]))return false;
  u.p.jobs7=[...(s.deals[i].jobs7||[]),{k,cost:u.cost,before:bill(s.deals[i]).net,after:bill(u.p).net,per13:gain(s,bill(u.p).net-bill(s.deals[i]).net)}];
  s.deals[i]=u.p;Market.collect(s,u.p);s.refits++;update(s);return true
 }
 function plan(s,c,k){
  let [name,t,count,months,premium]=PLANS[k],T=TYPE[t];
  let app=round(CITY[c].price*T[2]*T[3]*1.04),cost=round(app*count*idx(s,c,0,t)/(1+premium));
  return {name,t,c,k,count,months,premium,app,cost}
 }
 const builder=s=>s.peak>=PERMITS&&s.owned.includes(2);
 function planHome(s,j){
  const h=gen(s,j.c,j.t,'dev',7,Math.min(4,j.k+1));
  h.app=j.app;h.name=CITY[j.c].stems[7]+j.name;h.area=TYPE[j.t][2];
  h.base=round(j.app*CITY[j.c].yield*TYPE[j.t][4]*Q[h.r]/12);
  return h
 }
 function planGain(s,j){
  const h=planHome({...s,id:s.id+1},j);
  h.units=j.count;
  return gain(s,bill(h,best(h)).net)
 }
 function begin(s,k){
  if(!Number.isInteger(k)||!PLANS[k]||!builder(s)||s.jobs.some(j=>j.c===s.city))return false;
  const j=plan(s,s.city,k);if(!pay(s,j.cost,j.name+' · 开工'))return false;
  j.id=uid(s);j.due=s.month+j.months;j.start=s.month;
  j.home=planHome(s,j);
  s.jobs.push(j);update(s);return true
 }
 const sellEstimate=(s,j)=>round(j.app*idx(s,j.c,0,j.t)*.977);
 const express=s=>Chain.open(s)&&Chain.count(s)===CITY.length;
 const remaining=(s,j)=>Math.max(0,Math.round((j.due-s.month-(j.expedited||0))*1e8)/1e8);
 function deliver(s,id,keep){
  let j=s.jobs.find(x=>x.id===id);if(!j||remaining(s,j)>0||!Number.isInteger(keep)||keep<0||keep>j.count)return false;
  if(keep){let p=j.home;p.units=keep;p.mode=best(p);p.start=s.month;p.paid=round(keep*j.cost/j.count);s.deals.unshift(p);record(s,p)}
  earn(s,sellEstimate(s,j)*(j.count-keep),j.name+' · 售出 '+(j.count-keep)+' 套');
  s.delivered.push(j.c);s.jobs=s.jobs.filter(v=>v!==j);update(s);return true
 }
 function elapse(s,seconds){
  if(!(seconds>0&&Number.isFinite(seconds)))return 0;
  let total=0;
  // Split at the actual delivery and training times. Offline income cannot
  // receive the new rate retroactively. At most 12 courses, 6 shop levels and 3 deliveries.
  while(seconds>0){
   const task=s.office?.task;
   const next=Office.autoDelay(s),invest=Chain.delay(s);
   if(next===0){
    if(Office.train(s,1,s.office.trained||0,true))continue;
    s.office.auto=false;continue
   }
   if(invest===0){
    const c=s.chain.auto;
    if(!Chain.buy(s,c,Chain.levels(s)[c]))Chain.stop(s);
    continue
   }
   const dt=Math.min(seconds,next,invest,task?.delay??Infinity);
   total+=accrueRent(s,dt);seconds-=dt;
   if(task){task.delay-=dt;if(task.delay<=0)Office.deliver(s)}
   if(dt===next&&s.office?.auto)Office.train(s,1,s.office.trained||0,true);
   if(dt===invest&&Chain.delay(s)===0){
    const c=s.chain.auto;
    Chain.buy(s,c,Chain.levels(s)[c])
   }
  }
  return total
 }
 function accrueRent(s,seconds){
  if(!(seconds>0&&Number.isFinite(seconds)))return 0;
  Town.step(s,seconds);let dt=seconds;
  let a=totals(s),net=a.net,old=s.month;
  if(s.signed&&s.biz&&!s.trial)s.month+=dt/tickCost(s,a);
  else if(s.signed)for(let end of [18,60,140,Infinity]){
    if(s.month>=end||dt<=0)continue;
    let cost=tickCost(s,a),d=Math.min(end-s.month,dt/cost);s.month+=d;dt=Math.max(0,dt-d*cost)
  }
  // The four-city crew accelerates only construction. No extra market months or rent.
  if(s.jobs.length&&express(s)){
   const extra=Math.max(0,seconds/8-(s.month-old));
   for(const job of s.jobs)job.expedited=Math.min(job.months,(job.expedited||0)+extra)
  }
  const n=s.signed&&s.biz&&!s.trial?net/tickCost(s,a)*seconds:Math.max(0,(s.month-old)*net);
  const extra=extraRate(s,a)*seconds;
  s.money+=n+extra;s.earned+=n;s.time+=seconds;
  if(extra)s.sideIncome=(s.sideIncome||0)+extra;
  if(s.tickets<5){s.wait+=seconds;let k=Math.floor(s.wait/90);s.tickets=Math.min(5,s.tickets+k);s.wait=s.tickets===5?0:s.wait%90}
  s.peak=Math.max(s.peak,worth(s));Venture.tick(s);return n+extra
 }
 function sync(s,now=Date.now()){
  if(now<=s.stamp)return {income:0,seconds:0};
  let away=(now-s.stamp)/1000,seconds=Math.min(away,REST);
  s.stamp=now;let day=Math.floor((now-s.first)/86400000);
  if(day>s.days){s.days=day;s.ads=0;s.visits=0}
  return {income:elapse(s,seconds),seconds,away}
 }
 function work(s){
  if(s.visits>=6)return false;
  const amount=round(580*(1+s.script));s.visits++;earn(s,amount,'接单 · 修复程序');update(s);return true
 }
 function daily(s){
  const k=s.dayClaims.length;let next=k%6;
  let ok=s.deals.some(p=>p.attrs[next]>=([65,60,38,62,58,54][next]));
  return {k,next,ok,threshold:[65,60,38,62,58,54][next],ready:!s.dayClaims.includes(s.days)&&k<30&&ok,prize:1000+Math.min(280000,round(totals(s).net*.35))}
 }
 function stamp(s){let d=daily(s);if(!d.ready)return false;s.dayClaims.push(s.days);earn(s,d.prize,'街区委托 · '+EVENTS[d.next]);update(s);return true}
 function benefit(s,choice){
  if(s.ads>=2||!['ticket','bonus'].includes(choice))return false;
  if(choice==='ticket'){if(s.tickets>=5)return false;s.tickets++}
  else{let n=Math.floor(totals(s).net*.08);if(!n)return false;earn(s,n,'自选补给')}
  s.ads++;update(s);return true
 }
 return {Town,Market,prize,bubble,loss,adminFee,pooled,newGame,gen,draw,refresh,listed,reserve,bill,ask,best,quote,totals,value,idx,worth,goalStats,thresholds,update,claim,acquire,remove,improve,upgrade,plan,planGain,builder,begin,express,remaining,sellEstimate,deliver,elapse,sync,work,tickCost,stamp,daily,benefit,own,record,flow,perSecond,assisted,showingFee,showHome,extraRate,gain,REST,log,earn,pay}
})();
// 0.6. A lead always costs money. Only the signed pair generates rental income.
// Permanent, global career. Every reward has a monotonic source; no counter advances on reload.
const Growth=(()=>{
 const gates=[0,60,120,205,290,385,490,605,735,880,1045,1240,1470,1735,2035,2360,2720,3110,3540,3940];
 const slot=['房源','人脉','议价'],tool=['勘房镜','名片夹','签字笔'],grade=['朴素','精良','稀有','典藏','传世'];
 const milestones=[
  ['领到钥匙','签下第一单',1,0,1],['老街熟客','同时在租 2 套',2,1,1],['一锤定音','谈下折扣并签约',1,2,1],
  ['点亮门廊','完成 3 次装修',3,0,1],['一街灯火','同时在租 4 套',4,1,1],['好眼光','首次捡漏入册',1,2,1],
  ['私人业主','购入产权房',1,0,2],['隔城知己','在两座城市签约',2,1,2],['备齐图纸','收录 8 种建筑',8,2,1],
  ['收藏家','获得典藏及以上建筑',1,0,2],['街区主理人','同时在租 15 套',15,1,2],['海外安家','买下曼哈顿产权房',1,2,1],
  ['建筑师','交付首个开发项目',1,0,2],['四城之约','在四座城市签约',CITY.length,1,2],['全景图册','收录 16 种建筑',16,2,1]
 ];
 const stats=s=>[s.signed,s.biz.record,+(s.town.saved>0),s.refits,s.biz.record,s.folio.wins,s.owned.length,s.cities.length,Object.keys(s.types).length,+Object.values(s.types).some(x=>x>=3),s.biz.record,+s.owned.includes(2),s.delivered.length,s.cities.length,Object.keys(s.types).length];
 const level=s=>gates.filter(n=>(s.growth?.xp||0)>=n).length;
 const active=s=>!!s.signed&&(s.biz.record>=2||!!s.office?.stars)&&level(s)>=3;
 function roll(s,id){
  const u=Market.mix(s.folio.seed^Math.imul(id,7723871)),v=Market.mix(u^3481),a=u%100;
  const kind=((id-1)%3+Market.mix(s.folio.seed)%3)%3,extra=(kind+1+((v>>>5)%2))%3;
  const r=Math.min(id<4?2:id<9?3:4,a<4?4:a<15?3:a<38?2:a<76?1:0);
  const points=[0,0,0];points[kind]=[2,3,5,7,9][r];points[extra]=1+Math.floor(r/2)+(v%2);
  return {id,kind,extra,r,points}
 }
 function tick(s){
  const g=s.growth??={xp:0,done:[],bag:[],worn:[0,0,0],drops:0,seen:0};
  if(!s.signed)return;
  const a=stats(s);milestones.forEach((m,i)=>{if(a[i]>=m[2]&&!g.done.includes(i))g.done.push(i)});
  const n=Math.min(200,s.biz.record);
  const xp=34*Math.min(10,n)+12*Math.max(0,n-10)+12*a[8]+10*Math.min(24,s.refits)+20*g.done.length+
   24*Math.max(0,a[7]-1)+36*Math.min(12,s.delivered.length)+Math.floor(36*Math.log10(1+s.earned/1000));
  g.xp=Math.max(g.xp,Math.min(gates.at(-1),xp));
  if(!active(s))return;
  const count=Math.min(72,level(s)-2+Math.max(0,g.done.length-3)+Math.floor(n/4));
  while(g.drops<count){
   const t=roll(s,++g.drops),k=t.kind;
   g.bag.unshift(t.id);if(!g.worn[k])g.worn[k]=t.id;
   const items=g.bag.map(i=>roll(s,i)).filter(q=>q.kind===k&&q.id!==g.worn[k]).sort((a,b)=>a.r-b.r||a.points[a.extra]-b.points[b.extra]||a.id-b.id);
   if(items.length>5)g.bag.splice(g.bag.indexOf(items[0].id),1)
  }
 }
 function equip(s,id){
  const g=s.growth;if(!active(s)||!g.bag.includes(id))return false;
  const k=roll(s,id).kind;g.worn[k]=g.worn[k]===id?0:id;return true
 }
 function boost(s){
  let badge=[0,0,0],gear=[0,0,0],lv=[0,0,0],g=s.growth;
  if(g&&s.signed){
   const n=level(s)-1;lv=[Math.ceil(n*.6),Math.ceil(n*.6),Math.floor(n/3)];
   for(const i of g.done){const m=milestones[i];badge[m[3]]+=m[4]}
   if(active(s))for(const id of g.worn)if(id)roll(s,id).points.forEach((v,k)=>gear[k]+=v)
  }
  const cap=[30,30,14],total=cap.map((x,i)=>Math.min(x,badge[i]+gear[i]+lv[i]));
  return {badge,gear,lv,cap,total}
 }
 const bids=(s,p)=>OWNER_TALK[Town.host(p)][2].map((v,i)=>v+Math.round(boost(s).total[2]*[1,.65,.35][i]));
 // Reallocate basis points only to open tiers, before pity. Never convert a zero into a nonzero weight.
 function apply(s,b,k){
  if(k<0||!s.signed)return;
  const bonus=boost(s).total[k===1?1:0];
  let price=0;
  for(let i=2;i<5;i++){const d=Math.round(b[i]*bonus/100);price+=d;b[i]+=d}
  b[0]-=price;if(b[0]<0){b[1]+=b[0];b[0]=0}
 }
 function valid(s){
  let g=s.growth;if(g===undefined)return true;
  const n=(x,b)=>Number.isSafeInteger(x)&&x>=0&&x<=b,list=(a,m)=>Array.isArray(a)&&a.length<=m&&new Set(a).size===a.length;
  if(!g||!n(g.xp,gates.at(-1))||!n(g.drops,72)||!n(g.seen,g.drops)||!list(g.done,milestones.length)||!list(g.bag,18)||!Array.isArray(g.worn)||g.worn.length!==3)return false;
  return g.done.every(i=>n(i,milestones.length-1))&&g.bag.every(i=>i>0&&n(i,g.drops))&&g.worn.every((id,i)=>id===0||g.bag.includes(id)&&roll(s,id).kind===i)
 }
 // At most 6³ choices. Maximize capped priority, then other gains, then keep worn items.
 function plan(s,priority){
  const g=s.growth,b=boost(s),items=[[],[],[]];
  if(!active(s)||![0,1,2].includes(priority))return g.worn.slice();
  for(const id of g.bag){const t=roll(s,id);items[t.kind].push(t)}
  for(const group of items)if(!group.length)group.push({id:0,points:[0,0,0]});
  let best=-1,out;
  for(const a of items[0])for(const c of items[1])for(const d of items[2]){
   const ids=[a.id,c.id,d.id],v=b.cap.map((cap,i)=>Math.min(cap,b.badge[i]+b.lv[i]+a.points[i]+c.points[i]+d.points[i]));
   const score=v[priority]*1000+(v[0]+v[1]+v[2])*10+ids.filter((id,i)=>id===g.worn[i]).length;
   if(score>best){out=ids;best=score}
  }
  return out
 }
 return {plan,milestones,slot,tool,grade,gates,level,active,tick,roll,equip,stats,boost,bids,apply,valid}
})();

const Venture=(()=>{
 const channels=['朋友介绍','网络发布','中间商引荐'];
 // Simultaneously rented units. Renewing, cycling or buying leads never counts.
 const levels=[0,1,2,4,8,15,30];
 // Per 10,000 draws. Each row stores good / rare / collection / legendary.
 const pools=[
  [[600,20,0,0],[1600,60,0,0],[3800,150,0,0]],
  [[1050,20,0,0],[2300,60,0,0],[4300,150,0,0]],
  [[1550,100,0,0],[2800,300,0,0],[4400,700,0,0]],
  [[2050,190,10,0],[3100,650,50,0],[4350,1450,150,0]],
  [[2350,314,35,1],[3450,1042,150,8],[4150,2255,410,35]],
  [[2600,429,68,3],[3650,1490,285,25],[3950,3150,750,100]],
  [[2800,500,90,10],[3800,1800,440,60],[3700,3500,1250,250]]
 ];
 const rank=s=>levels.filter(n=>n<=(s.biz?.record??0)).length-1;
 const floor=s=>[1,1,2,2,3,3,3][rank(s)];
 const weights=(s,j,k=-1)=>{
  const a=pools[rank(s)][j],b=[10000-a.reduce((x,y)=>x+y,0),...a];
  Growth.apply(s,b,k);
  if(s.biz.pity[k]>=7){const lo=floor(s);for(let i=0;i<lo;i++){b[lo]+=b[i];b[i]=0}}
  return b
 };
 const rate=(s,k,j)=>{const a=weights(s,j,k),n=rank(s)===0?1:2;return [n,a.slice(n).reduce((x,y)=>x+y,0)/100]};
 const units=s=>s.deals.reduce((n,h)=>n+h.units,0);
 const init=s=>{s.biz.record=Math.max(s.biz.record||0,units(s));Growth.tick(s);return s};
 const costs=[[100,400,1200],[80,320,960],[400,1500,4500]];
 const roles=['烘焙师','平面设计师','外派工程师','古董商','景观设计师','咖啡师','摄影师','独立编剧','调音师','策展人','家具设计师','插画师'];
 const enter=s=>{
  if(s.biz)return init(s);
  const prev=!!(s.signed||s.owned.length||s.jobs.length);
  s.biz={people:[],seq:0,paid:0,counts:[0,0,0],pity:[0,0,0],dry:0,permit:!!(s.owned.length||s.trial||s.subbed>=2&&s.earned>=1000),legacy:prev,lesson:false};
  // Keep booked homes and actual contracts, never turn a legacy free refresh into a paid reward.
  s.offers=CITY.map(()=>[]);s.city=prev&&s.peak>=CITY[s.city].open?s.city:0;
  for(const h of s.deals)if(h.guest!=null){
   const n=h.guest,contact={id:++s.biz.seq,n,face:n%15,c:h.c,r:1,f:NEIGHBORS[n][2][0],name:NEIGHBORS[n][0],job:NEIGHBORS[n][1],legacy:true};
   h.client=contact;s.biz.people.push(contact)
  }
  return init(s)
 };
 const start=(seed=Date.now(),time=Date.now())=>enter(Engine.newGame(seed,time));
 const permit=s=>s.biz.permit||s.trial;
 function tick(s){if(s.biz)init(s);if(s.biz&&(s.owned.length||s.subbed>=2&&s.earned>=1000))s.biz.permit=true}
 const pool=(s,c=s.city)=>s.biz.people.filter(x=>x.c===c),host=(s,id)=>s.deals.find(h=>h.client?.id===id),idle=(s,c=s.city)=>pool(s,c).filter(x=>!host(s,x.id));
 function available(s){return Engine.listed(s).filter(p=>p.kind==='sub'||permit(s))}
 const money=(s,k,j)=>Math.round(costs[k][j]*[1,9,26,52][s.city]);
 const discount=(s,j)=>j===2?[0,0,15,30,40,45,45][rank(s)]:0;
 function fee(s,k,j){
  if(![0,1,2].includes(k)||![0,1,2].includes(j)||k===2&&!permit(s)||s.peak<CITY[s.city].open)return 0;
  return Math.round(money(s,k,j)*(1-discount(s,j)/100))
 }
 function reserve(s,k){
  if(s.deals.length||s.city!==0)return 0;
  const prices=available(s).filter(p=>p.kind==='sub').map(p=>Engine.ask(s,p));
  return Math.min(7900,...prices)+(k!==1&&!idle(s).length?80:0)+(k!==0&&!prices.length?100:0)
 }
 function reason(s,k,j){
  const n=fee(s,k,j);if(!n)return '尚未开放';
  if(s.money<n)return '还差 ¥'+Math.ceil(n-s.money).toLocaleString('en-US');
  if(s.money<n+reserve(s,k))return '预留首单签约金';
  if(k===1&&idle(s).length>=12)return '待配对人脉已满';
  if(k!==1&&s.offers[s.city].length>=12)return '房源簿已满';
  return ''
 }
 function rand(s,max){s.seed=Market.mix(s.seed+1753927)||3;return Math.floor(s.seed/4294967296*max)}
 function quality(s,k,j){
   let v=rand(s,10000),r=weights(s,j,k).findIndex(x=>(v-=x)<0);
   s.biz.pity[k]=r>=floor(s)?0:s.biz.pity[k]+1;return r
 }
 const premium=x=>[15,25,40,58,80][x.r]+(x.artist13?45:0);
 const fit=(p,x)=>p.attrs[x.f]>=70;
 function extra(p,x,mode=p.mode,core){
  if(x.legacy)return Town.bonus(p,x.n);
  const match=fit(p,x);
  if(!p.contract13&&p.client?.id===x.id&&p.paid)return Math.round(p.base*(premium(x)+(match?25:0))/1000);
  const add=Math.round(p.base*premium(x)/1000);
  if(!match)return add;
  if(core==null)core=Engine.bill({...p,client:null,guest:null,street:0},mode).net;
  return add+Math.round(Math.max(0,core+add)*.5)
 }
 function contact(s,r,j){
   const b=s.biz,c=s.city,ns=HOUSEHOLDS[c].filter(i=>!b.people.some(x=>x.n===i)&&!s.town.replies[i]);
   const n=ns.length?ns[rand(s,ns.length)]:-1,id=++b.seq,face=n<0?rand(s,15):n%15;
   const pick=a=>a[rand(s,a.length)];
   const name=n<0?pick('林汪梁谢苏阮钱陈谭李房朱冯钟白周顾沈吴许')+pick('心言书听晓晨思沐乐知亦子云远映嘉雪文')+pick('月乐轩禾林言青夏云山安宁周清然星白锦'):NEIGHBORS[n][0];
   return {id,n,c,r,j,face,name,job:n<0?pick(roles):NEIGHBORS[n][1],f:n<0?rand(s,6):NEIGHBORS[n][2][rand(s,2)*2]}
 }
 function search(s,k,j){
   if(reason(s,k,j))return null;
   const cost=fee(s,k,j),b=s.biz;
   s.money-=cost;s.spent+=cost;b.paid+=cost;b.counts[k]++;
   Engine.log(s,channels[j]+' · '+['找房','找人','找产权'][k],-cost);
   const c=s.city,r=quality(s,k,j);let item;
   if(k===1){
    item=contact(s,r,j);
    if(s.office?.stars>=2&&b.counts[1]%3===0)Object.assign(item,{artist13:true,job:'驻店设计师'});
    b.people.unshift(item)
   }
   else{
    const lv=rank(s),poor=k===0&&(lv===0&&r<2||lv===1&&r===0||lv===2&&r===0&&rand(s,100)<35);
    const types=k===0?(poor?[0,1]:lv===1?[0,1,3]:r===4?[9,10,11,12]:r===3?[2,4,6,9]:[0,1,2,3,4]):[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15].filter(t=>t<=[4,4,4,9,12,15,15][lv]);
    const selection=k===2&&r>=3?types.filter(t=>t>=(r===4?9:5)):types;
    let t=selection[rand(s,selection.length)];
    if(k===2&&b.dry===4&&r<3)t=0;
    item=Engine.gen(s,c,t,k===2?'own':'sub',rand(s,9),r);item.channel=j;
    if(k===0){
      if(poor){
       item.starter=true;
       item.name=CITY[c].stems[item.slot]+(item.t?'老公房':'旧屋');
       item.attrs=item.attrs.map((v,i)=>Math.max(15,v-[4,16,8,12,13,10][i]));
       item.tags=r===1?item.tags.filter(t=>t<6):[];
       item.price=Math.round(item.price*.88/10)*10;
       item.mode=Engine.best(item)
      }
      item.price=Math.min(item.price,Math.round(7900*CITY[c].diff));
      if(!s.subbed)item.price=Math.min(item.price,6500);
    }else{
     if(b.dry===4||rand(s,100)<[6,13,24][j]){
       item.urgent=true;item.price=Math.round(Market.fair(s,item)*(.735+rand(s,61)/1000)/100)*100
     }
     // Old correspondence deeds now appear only as a paid ownership search result.
     const left=HOUSEHOLDS[c].filter(i=>!s.town.replies[i]&&types.includes(NEIGHBORS[i][6]));
     if(!item.urgent&&Town.local(s,c)>=3&&left.length&&rand(s,100)<20){
       const n=left[rand(s,left.length)],a=NEIGHBORS[n];
       item=Engine.gen(s,c,a[6],'own',6+n%3,r);
       Object.assign(item,{name:a[5],room:101+100*(n%3)+n,area:a[7],price:Math.round(a[8]*.88),app:a[8],base:Math.round(a[8]*CITY[c].yield*TYPE[a[6]][4]*(1+r*.04)/12),urgent:false,signature:n,channel:j});
       s.town.time[n]=GUEST_WAIT[c];s.town.replies[n]=1;s.town.leads.unshift(item)
     }
     b.dry=item.urgent?0:b.dry+1
    }
    if(r>=3){
      for(let i=0;i<r-2;i++)item.tags[i]=item.tags[i]%6+6;
      item.tags.sort((a,b)=>(a>=6)-(b>=6));
      item.mode=Engine.best(item)
    }
    if(item.signature==null)s.offers[c].unshift(item)
   }
   Engine.update(s);return item
 }
 // Quote only the missing sides. Both searches are preflighted before the first debit.
 function quick(s){
  const ps=available(s).filter(p=>p.kind==='sub'),xs=idle(s);
  const ks=[...(!ps.length?[0]:[]),...(!xs.length?[1]:[])];
  const cost=ks.reduce((n,k)=>n+fee(s,k,0),0);
  const why=ps.length>1||xs.length>1?'请手选配对':ks.map(k=>reason(s,k,0)).find(Boolean);
  const reserve=!s.deals.length&&s.city===0?(ps.length?Engine.ask(s,ps[0]):7900):0;
  return {cost,reason:why||(s.money<cost+reserve?'预留签约金':''),p:ps[0],x:xs[0]}
 }
 function pair(s){
  const q=quick(s);if(q.reason)return null;
  return {p:q.p||search(s,0,0),x:q.x||search(s,1,0)}
 }
 // A fixed newcomer award, separate from paid draws and their pity counters.
 // A neighbourhood sponsor covers the initial lease. There is no deposit to cash out.
 function gift(s){
  if(!s.biz||s.biz.gift13||s.trial||s.demo6||!s.signed||s.time<180&&s.biz.record<4)return null;
  const draft={...s,seed:813555};
  const p=Engine.gen(draft,0,3,'sub',2,2);
  const x={id:s.biz.seq+1,n:-1,c:0,r:2,j:0,face:14,name:'夏晴',job:'绘本画家',f:4};
  Object.assign(p,{name:'水东画室',room:302,price:4800,deposit:0,paid:4800,start:s.month,channel:0});
  p.attrs[4]=65;p.tags=[10,2];p.mode=Engine.best(p);
  const land6=Street13.slot(s,p);
  return {p,x,land6,inc:Engine.gain(s,Engine.bill(assign({...p},x)).net+Street13.preview(s,p,x,land6))}
 }
 function redeem(s){
  const q=gift(s);if(!q)return null;
  const {p,x,land6}=q;
  s.biz.gift13=p.id;s.id=p.id;s.biz.seq=x.id;s.biz.people.unshift(x);
  assign(p,x);p.land6=land6;
  s.deals.unshift(p);s.signed++;s.subbed++;Engine.record(s,p);
  Engine.log(s,'街坊赠租 · 水东画室',0);Engine.update(s);return p
 }
 function assign(p,x){
   p.contract13=true;p.client=x;
   if(x.n>=0)p.guest=x.n;else delete p.guest;
   return p
 }
 function link(s,id,cid){
  const p=s.deals.find(h=>h.id===id),x=s.biz.people.find(a=>a.id===cid);
  if(!p||!x||p.c!==x.c||host(s,cid))return false;
  assign(p,x);Engine.update(s);return true
 }
 function drop(s,k,id){
  const list=k===1?s.biz.people:s.offers[s.city],a=list.findIndex(v=>v.id===id&&v.c===s.city);
  if(a<0||k===1&&(host(s,id)||list[a].legacy))return false;
  if(!s.deals.length&&k!==1&&s.money<8100&&!list.some((p,i)=>i!==a&&p.kind==='sub'&&Engine.ask(s,p)+80<=s.money))return false;
  list.splice(a,1);return true
 }
 function validate(s){
  const b=s.biz;if(b===undefined)return s.growth===undefined;if(!Growth.valid(s))return false;
  const nat=(v,l=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=l;
  const txt=v=>typeof v==='string'&&v.length<=40&&!/[<>]/.test(v),arr=(a,n)=>Array.isArray(a)&&a.length===3&&a.every(x=>nat(x,n));
  if(b?.gift13!==undefined&&(!nat(b.gift13,s.id)||!b.gift13))return false;
  if(!b||b.record!==undefined&&(!nat(b.record)||b.record<units(s))||!nat(b.seq)||!nat(b.paid)||!arr(b.counts)||!arr(b.pity,7)||!nat(b.dry,4)||!Array.isArray(b.people)||typeof b.permit!=='boolean'||typeof b.lesson!=='boolean'||typeof b.legacy!=='boolean')return false;
  const idx=new Map(),taken=new Set(),named=new Set();
  for(let x of b.people){
    if(x.artist13!==undefined&&(x.artist13!==true||!(s.office?.stars>=2)))return false;
    if(!nat(x.id,b.seq)||!x.id||idx.has(x.id)||!nat(x.r,4)||!nat(x.c,CITY.length-1)||!nat(x.face,14)||!nat(x.f,5)||!(x.n===-1||nat(x.n,NEIGHBORS.length-1)&&Town.city(x.n)===x.c&&!named.has(x.n))||!txt(x.job)||!txt(x.name)||x.legacy&&x.n<0)return false;
    idx.set(x.id,x);named.add(x.n)
  }
  for(let p of s.deals)if(p.client){
    let x=p.client;if(!idx.has(x.id)||JSON.stringify(idx.get(x.id))!==JSON.stringify(x)||x.c!==p.c||taken.has(x.id)||(p.guest??-1)!==x.n)return false;
    taken.add(x.id)
  }
  return ![...s.offers.flat(),...s.saved,...s.town.leads,...s.jobs.map(j=>j.home)].some(p=>p.client)
 }
 return {gift,redeem,quick,pair,enter,start,levels,rank,floor,rate,units,channels,weights,premium,fit,extra,available,pool,host,idle,permit,fee,discount,reason,search,assign,link,drop,validate,tick}
})();

// Ordinary orders only find leads. A separately approved order can sign its own new pair.
const Office=(()=>{
 const levels=[
  {name:'街角小店',need:2,cost:1200,rate:5},
  {name:'邻里门店',need:4,cost:4200,rate:10},
  {name:'街区总店',need:6,cost:12000,rate:16},
  {name:'城市旗舰店',need:10,cost:36000,rate:24}
 ];
 const blank=()=>({level:0,stars:0,task:null,found:0,notice:0});
 const state=s=>s.office||blank(),open=s=>!!s.biz&&!s.trial&&(s.biz.record>=2||!!s.office?.stars);
 const percent=(level,stars)=>(levels[level-1]?.rate||0)+25*stars;
 const rate=s=>s?.office?percent(s.office.level,s.office.stars)+2*(s.office.trained||0):0;
 const apply=(net,r)=>net+Math.round(net*r/100);
 const next=s=>levels[state(s).level];
 function buy(s,level){
  const o=state(s),info=next(s);
  if(!open(s)||!info||o.level!==level||s.biz.record<info.need||!s.deals.length||
     !Engine.pay(s,info.cost,info.name))return false;
  s.office=o;o.level++;Engine.update(s);return true
 }
 const interval=level=>[0,0,45,30,20][level],price=s=>Venture.fee(s,0,0)+Venture.fee(s,1,0);
 const room=s=>Math.max(0,12-Math.max(s.offers[s.city].length,Venture.idle(s).length));
 function order(s,n){
  const o=state(s),cost=price(s);
  if(!open(s)||o.level<2||o.task||![1,3].includes(n)||!s.deals.length||!cost||room(s)<n||s.money<cost*n)return false;
  o.task={c:s.city,qty:n,left:n,price:cost,period:interval(o.level),delay:interval(o.level)};
  o.notice=0;return true
 }
 // Delegation is scoped to a single order and never uses a player's saved leads.
 const limits=c=>[8000,20000,50000].map(n=>n*[1,5,16,32][c]);
 function mandate(s,n,cap,match){
  if(!s.office?.stars||!limits(s.city).includes(cap)||typeof match!=='boolean'||!order(s,n))return false;
  s.office.task.contract={cap,match};
  return true
 }
 function stop(s){
  if(!s.office?.task)return false;
  s.office.task=null;s.office.notice=0;return true
 }
 function deliver(s){
  const o=s.office,t=o?.task;
  if(!t||t.delay>0)return false;
  const previous=s.city;
  try{
   s.city=t.c;
   // Check both sides before drawing or charging either. Never discard a player's card.
   if(!s.deals.length||!room(s)||price(s)!==t.price||s.money<t.price||
      Venture.reason(s,0,0)||Venture.reason(s,1,0)){
    o.notice=2;o.task=null;return false
   }
   const p=Venture.search(s,0,0),x=Venture.search(s,1,0);
   o.found++;o.notice=1;o.lastSigned=false;
   if(t.contract){
    const cost=Engine.ask(s,p);
    if(cost<=t.contract.cap&&s.money>=floor+cost&&(!t.contract.match||Venture.fit(p,x))&&
      Engine.acquire(s,p.id,Engine.best(p),x.id))o.lastSigned=true
   }
   if(--t.left===0)o.task=null;else t.delay=t.period;
   return true
  }finally{s.city=previous}
 }
 const costs=[180,280,450,540,630,720,810,900,990,1800,3400,7200],floor=20000;
 function quote(s,count){
  const o=state(s),k=o.trained||0,cap=o.level*3;
  const qty=Math.min(count,cap-k);
  return {qty,k,cap,cost:costs.slice(k,k+qty).reduce((n,v)=>n+v,0)}
 }
 function train(s,count,expected,automatic=false){
  if(!open(s)||!s.deals.length||![1,3].includes(count))return false;
  const o=s.office,{qty,k,cost,cap}=quote(s,count);
  if(!qty||k!==expected||automatic&&(!o.auto||s.money<cost+floor))return false;
  if(!Engine.pay(s,cost,'管家培训 ×'+qty))return false;
  o.trained=k+qty;
  if(o.trained===cap)o.auto=false;
  Engine.update(s);return true
 }
 function toggle(s){
  const o=s.office;
  if(!open(s)||o?.level<3||!o||!quote(s,1).qty||(!s.deals.length&&!o.auto))return false;
  o.auto=!o.auto;return true
 }
 function autoDelay(s){
  if(!s.office?.auto||s.trial||!s.deals.length)return Infinity;
  const q=quote(s,1);if(!q.qty)return Infinity;
  const gap=floor+q.cost-s.money;
  if(gap<=0)return 0;
  return Math.max(1e-10,gap/Engine.perSecond(s))
 }
 // Only unspent offline proceeds go into the envelope. Expenses have already
 // been deducted at the time of delivery. The envelope survives a reload.
 function settle(s,now=Date.now()){
  const leases=s.signed,initial=Chain.levels(s).slice(),other=s.sideIncome||0,paid=s.spent,found=s.office?.found||0,k=s.office?.trained||0,task=s.office?.task;
  const x=Engine.sync(s,now);
  if(!s.biz||s.trial||s.demo6||s.biz.lesson)return x;
  const arrived=(s.office?.found||0)-found,trained=(s.office?.trained||0)-k;
  const bought=Chain.levels(s).reduce((sum,k,i)=>sum+k-initial[i],0);
  const stopped=!!(task&&!s.office.task&&s.office.notice===2);
  if((x.away>=60&&x.income>0)||arrived||trained||bought||stopped){
   const a=s.envelope??={away:0,seconds:0,rent:0,pending:0,spent:0,found:0,trained:0,stopped:false};
   const cost=s.spent-paid,held=Math.max(0,Math.min(s.money,x.income-cost));
   if(s.signed>leases)a.signed13=(a.signed13||0)+s.signed-leases;
   a.away+=x.away;a.seconds+=x.seconds;a.rent+=x.income;a.spent+=cost;
   a.side=(a.side||0)+(s.sideIncome||0)-other;a.bought=(a.bought||0)+bought;
   a.pending+=held;a.found+=arrived;a.trained+=trained;a.stopped||=stopped;
   s.money-=held;x.report=true
  }
  return x
 }
 function collect(s){
  if(!s.envelope)return null;
  const total=s.envelope.pending;
  delete s.envelope;s.money+=total;Engine.update(s);return total
 }
 const cap=5;
 const ready=s=>open(s)&&s.office?.level>=3&&s.office.stars<cap&&s.biz.record>=8&&s.earned>=30000;
 function branch(s){
  if(!ready(s)||s.envelope)return null;
  const stars=s.office.stars+1,seed=Market.mix(s.seed^Math.imul(stars,19337))||91;
  const fresh=Venture.start(seed,s.stamp);
  fresh.office={...blank(),stars};
  if(stars===5)fresh.office.level=1;
  // Keep the collection and equipment identity, without resurrecting old contracts.
  const copy=v=>JSON.parse(JSON.stringify(v));
  fresh.id=Math.max(fresh.id,s.id);fresh.folio=copy(s.folio);fresh.folio.wins=fresh.folio.dry=0;
  for(const card of [...Object.values(fresh.folio.best),...Object.values(fresh.folio.stamps)])card.month=0;
  fresh.types=copy(s.types);fresh.growth=copy(s.growth);
  fresh.seen11=s.seen11||0;fresh.quiet=!!s.quiet;fresh.biz.lesson=s.biz.lesson;if(s.demo6)fresh.demo6=true;
  for(const k of ['weather','sound','days','first','dayClaims','visits','ads','badges'])fresh[k]=copy(s[k]);
  Engine.earn(fresh,6000*stars,'招牌启动金');Engine.update(fresh);return fresh
 }
 function valid(s){
  if(!Chain.valid(s)||s.nextTour>s.time+20||s.nextBubble>s.time+35)return false;
  for(const n of [s.nextTour,s.nextBubble,s.sideIncome,s.envelope?.side,s.envelope?.bought])if(n!==undefined&&(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER))return false;
  if(s.quiet!==undefined&&typeof s.quiet!=='boolean')return false;
  if(s.seen11!==undefined&&(!Number.isSafeInteger(s.seen11)||s.seen11<0||s.seen11>65535))return false;
  if(s.envelope!==undefined){
   const a=s.envelope;
   if(a?.signed13!==undefined&&(!Number.isSafeInteger(a.signed13)||a.signed13<0||a.signed13>a.found))return false;
   if(!a||typeof a.stopped!=='boolean'||!['away','seconds','rent','pending','spent','found','trained'].every(k=>
    Number.isFinite(a[k])&&a[k]>=0&&a[k]<=Number.MAX_SAFE_INTEGER)||a.pending>a.rent||a.seconds>a.away)return false
  }
  if(s.office===undefined)return true;
  const o=s.office,int=(a,max)=>Number.isSafeInteger(a)&&a>=0&&a<=max;
  if(!o||!s.biz||!int(o.stars,cap)||!int(o.level,levels.length)||!int(o.found,Number.MAX_SAFE_INTEGER)||
     !int(o.notice,2)||o.level&&!(s.biz.record>=levels[o.level-1].need||o.stars===5&&o.level===1))return false;
  if(o.trained!==undefined&&!int(o.trained,3*o.level))return false;
  if(o.auto!==undefined&&(typeof o.auto!=='boolean'||o.auto&&(o.level<3||!quote(s,1).qty)))return false;
  if(o.lastSigned!==undefined&&typeof o.lastSigned!=='boolean')return false;
  const t=o.task;if(t===null)return true;
  if(t?.contract!==undefined&&(!o.stars||!t.contract||typeof t.contract.match!=='boolean'||
     !int(t.c,CITY.length-1)||!limits(t.c).includes(t.contract.cap)))return false;
  return !!t&&o.level>=2&&int(t.c,CITY.length-1)&&s.peak>=CITY[t.c].open&&
   [1,3].includes(t.qty)&&int(t.left,t.qty)&&t.left>0&&[45,30,20].includes(t.period)&&t.period>=interval(o.level)&&
   Number.isFinite(t.delay)&&t.delay>0&&t.delay<=t.period&&t.price===price({...s,city:t.c})
 }
 return {limits,mandate,quote,train,toggle,autoDelay,settle,collect,floor,levels,state,open,rate,percent,apply,next,buy,interval,price,room,order,stop,deliver,ready,branch,valid,cap}
})();

if(typeof module!=='undefined'&&module.exports)module.exports={Street13,Chain,Engine,Venture,Growth,Office,CITY,TYPE,GOALS,PLANS,PERMITS};
