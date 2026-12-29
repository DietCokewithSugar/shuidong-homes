// Optional city contracts. Only occupied homes need a record. Unassigned stock
// continues to use Empire's aggregate counts and original automated rental loop.
function createBusiness(E){
 const {min,max,ceil,floor}=Math;
 const titles=['街坊安家','民宿经营','企业包租','房产交易','楼盘开发'];
 const badges=['金牌二房东','金牌房东','安居合伙人','洋房鉴赏家','天际线缔造者'];
 const powers=['熟人带看','跨城民宿','跨城包租','跨城转售','跨城开发'];
 const levels=['初来乍到','站稳脚跟','小有名气','行业精英','城市大亨'];
 const goals=['帮三位街坊安家','打造五星民宿','三类订单和长期客户','三笔翻新盈利','独资、合伙和地标'];
 const routes=[
  [['江畔夜市','本城长租 +6%'],['骑楼书屋','口碑翻倍']],
  [['河畔茶集','旺季每月多住 1 晚'],['社区琴房','两项主题门槛各降 5']],
  [['胡同小集','多一份订单'],['人才社区','配套改造省 30%']],
  [['梧桐花市','新项目对口现签多收 1,824 万'],['弄堂美术馆','保留原特色并高价成交，多收 4,377.6 万']],
  [['西村商圈','开发成本省 8%'],['金融中心','合伙出资降至 48%']]
 ];
 const axes=['便捷','舒适','奢华','安全','采光','静谧'];
 const upgrades=['通勤车位','软装床品','景观浴缸','智能门锁','落地窗','隔音窗'];
 const wishes=[
  ['夜班护士 · 陈棠','白天补觉，想睡个安稳觉。',5,62,3,62,'长租补贴 +55%'],
  ['绘本画师 · 许禾','想在窗边画一整天的画。',4,72,1,68,'独家画室 · 优质起'],
  ['早班司机 · 梁师傅','天不亮就得赶到车站。',0,74,3,70,'推荐房再省 10%']
 ];
 const gear=[['安睡眼罩','静谧 +8'],['暖光灯','采光 +8'],['公交卡','便捷 +8']];
 const themes=[
  ['川西小院',1,5,'家庭游客'],['江景画室',4,1,'绘本画师',70,60],['熊猫主题房',1,3,'亲子游客'],
  ['夜游小筑',0,3,'夜市食客',70,60],['私享度假屋',2,5,'度假旅客'],['静音录音房',5,1,'巡演乐队',73,60]
 ];
 const prices=['亲民','标准','精品','自动'];
 const clients=[
  ['星河科技',5,0,70,3,65,12,25],['仁心医院',3,5,72,3,65,24,32],
  ['拾光设计',2,4,74,1,62,12,35],['环球商社',2,2,76,5,67,6,52],['连锁超市',8,0,60,3,58,36,30]
 ];
 const markets=[['低迷','挂牌增多，房东让价',.85],['复苏','地铁动工，买家回流',.97],['繁荣','花园洋房抢手',1.18],['回调','高价盘降温',1.01]];
 const listings=[
  ['急售房',.78,.81,0],['老洋房',.92,1.12,0],['法拍房',.65,.95,.19],
  ['潜力房',.94,1.02,0],['设计师住宅',1.07,1.15,0]
 ];
 const styles=['原木庭院','采光天窗','艺术软装'],buyers=['老宅藏家','摄影师','设计师'];
 const plans=[
  ['青年公寓',20,1,60],['高端住宅',16,2,100],['甲级写字楼',12,4,150],
  ['商业综合体',30,7,210],['城市地标',10,12,300]
 ];
 const modes=['独立开发','合伙开发','委托开发'];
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
 function progress(s,c){
  const r=entry(s,c);
  if(mastered(s,c))return [badges[c],powers[c],4,4];
  if(!r.started)return ['接下本城委托',titles[c],0,4];
  switch(c){
   case 0:return ['帮街坊安家',pop(r.wishes)+' / 3',pop(r.wishes),3];
   case 1:return !r.best?['开第一家民宿','去开业',0,5]:r.best<5?['打造五星民宿',r.best+' / 5 星',r.best,5]:['经营完整旺季','待完成',4,5];
   case 2:{
    const n=r.relations.filter(Boolean).length;
    return n<3?['完成三类订单',n+' / 3',n,3]:['同一家合作两次','1 / 2',1,2]
   }
   case 3:return r.wins<3?['翻新后盈利卖出',r.wins+' / 3',r.wins,3]:['赚足交易利润',floor(r.net*100)+'%',r.net,1];
   case 4:return ['独资、合伙和地标',pop(r.builds)+' / 3',pop(r.builds),3]
  }
 }
 function available(s,c,k){
  if(!s.offices[c]||c>=5||!integer(k,4))return false;
  return (k===c&&entry(s,c).started)||mastered(s,k)
 }
 function start(s,c){
  if(!integer(c,4)||!s.offices[c]||!E.count(s,c)||entry(s,c).started)return false;
  s.business??={v:2,book:Array.from({length:5},record),areas:Array.from({length:5},blank),gear:-1};
  s.business.book[c].started=true;if(c===3)estate(s,3).marketSeed=s.seed;return true
 }
 function inherit(s,a){
  if(!s.business)return;
  a.business={v:2,book:JSON.parse(JSON.stringify(s.business.book)),areas:Array.from({length:5},blank),gear:s.business.gear}
  if(s.business.retired)a.business.retired=true;
 }
 function pay(s,v){
  if(!Number.isFinite(v)||v<0||v>s.money)return false;
  s.money-=v;return true
 }
 const base=(c)=>[32,13440,672000,30400000,1344000000][c];
 const stock=(s,c,t)=>t>=10?estate(s,c)?.stock[t-10]||0:s.offices[c]?.h[t]?.n||0;
 const occupied=(d,t)=>!d?0:d.inns.filter(i=>i.t===t&&i.on).length+
  d.leases.filter(l=>l.t===t).length+local.occupied(d,t)+(t>=10?tower.locked(d,t-10):0)+d.jobs.reduce((n,j)=>n+j.units[t],0);
 const spare=(s,c,t)=>stock(s,c,t)-occupied(estate(s,c),t);
 const homeName=(c,t)=>t>=10?plans[t-10][0]:c===1?E.label(c,t)+'楼上':E.label(c,t);
 const types=(s,c)=>zero(15).map((_,i)=>i).filter(i=>stock(s,c,i));
 const fitStep=c=>c===1?17:12;
 function specs(s,c,t,item=data(s)?.gear){
  const lv=s.offices[c].h[t]?.lv||0,d=estate(s,c),fit=d?.fit[t];
  const core=t>=10?[78,79,70,81,76,73]:[62,56,40,55,61,52];
  return core.map((v,i)=>min(100,v+(t*7+c*5+i*9)%17+floor(min(9,t)*1.4)+min(15,lv*4)+
   (fit?.[i]||0)*fitStep(c)+([5,4,0][item]===i?8:0)+(c===1&&t===0&&i===1?7:0)))
 }
 const projectBase=(c,i)=>base(c)*50*plans[i][2];
 const unitCost=(c,t)=>t<10?E.basePrice(c,t):projectBase(c,t-10)/plans[t-10][1];
 function fitCost(s,c,t,i,step=0){
  const d=estate(s,c);
  return ceil(unitCost(c,t)*(.26+.12*((d?.fit[t]?.[i]||0)+step))*(c===2&&d?.route===1?.7:1))
 }
 function fit(s,c,t,i){
  const d=estate(s,c);
  if(!d||!entry(s,c).started||!integer(t,14)||!stock(s,c,t)||!index(i,axes)||specs(s,c,t)[i]>=100||!pay(s,fitCost(s,c,t,i)))return false;
  lodge.hold(s,c,t);
  d.fit[t]=(d.fit[t]||zero(6)).slice();d.fit[t][i]++;
  milestones(s,c);return true
 }
 function route(s,c,i){
  const d=estate(s,c);
  if(!d||!integer(i,1)||d.route!==-1||level(s,c)<3||!pay(s,base(c)*3))return false;
  d.route=i;milestones(s,c);return true
 }
 const meets=(a,req)=>a[req[2]]>=req[3]&&a[req[4]]>=req[5];
 function lease(s,c,t,i){
  if(c!==0||!available(s,c,0)||!index(i,wishes)||!integer(t,14)||!spare(s,c,t))return false;
  const r=entry(s,0),d=estate(s,c);
  if(bit(r.wishes,i)||!meets(specs(s,0,t),wishes[i]))return false;
  local.reuse(s,c,t);r.wishes|=1<<i;d.leases.push({t,i});d.referral=0;d.negotiated=0;d.discount=0;
  if(i===1)d.studio=true;
  return true
 }
 function equip(s,i){
  if(!data(s)||!index(i,gear)||!bit(entry(s,0).wishes,i))return false;
  data(s).gear=i;for(let c=0;c<min(5,s.offices.length);c++)milestones(s,c);return true
 }
 const rep=s=>pop(entry(s,0).wishes)*(estate(s,0)?.route===1?2:1);
 function referral(s,c){
  const d=estate(s,c);
  if(!d||!s.offices[c]||!(c===0?rep(s):mastered(s,0)))return null;
  const t=d.studio?min(2,E.maxType(s,c)):E.maxType(s,c);
  const cut=12+rep(s)*2+(bit(entry(s,0).wishes,2)?10:0)+d.discount;
  const price=ceil(E.price(s,c,t)*(100-cut)/100);
  const credit=c===0?local.credit(d.locals?.coupon||0,price):0;
  return {t,cut,price,credit,studio:d.studio,chance:20+rep(s)*5,wait:max(0,ceil(d.referral-s.time)),tried:!!d.negotiated}
 }
 function haggle(s,c){
  const a=referral(s,c);if(!a||a.wait||a.tried)return false;
  const d=estate(s,c);d.negotiated=1;
  d.discount=E.roll(s)*100<a.chance?10:0;
  return true
 }
 function recommend(s,c,apply=false){
  const a=referral(s,c);if(!a||a.wait||apply&&!a.credit||!pay(s,a.price-(apply?a.credit:0)))return false;
  if(apply)local.redeem(s);
  const d=estate(s,c);
  E.referred(s,c,a.t);d.referral=ceil(s.time)+max(90,210-rep(s)*20);
  d.negotiated=0;d.discount=0;d.studio=false;return true
 }
 // One business month is ten seconds.
 const month=s=>floor((s.time+1e-7)/10);
 const market=s=>floor(month(s)/6)%4;

 function rental(s,c,t){
  if(t>=10)return unitCost(c,t)/[135,155,180,200,210][t-10]*E.baseFactor(s);
  // Only the guaranteed rent changes use. Rolled traits stay on the ledger.
  return E.boost(s,c,t)
 }
 const local=(typeof createTenancies==='function'?createTenancies:require('./tenancies.js'))(
  {estate,entry,spare,specs,rental,fitCost,integer,index,wishes,meets});
 const lodge=(typeof createLodging==='function'?createLodging:require('./lodging.js'))(
  {estate,entry,available,spare,specs,rental,pay,integer,index,themes,prices,reuse:local.reuse});
 const {info:innInfo,cost:innCost,open:inn,manage,milestones}=lodge;
 const unlocked=(s,c,k)=>c===k?level(s,k):5;
 // Company bids rotate. The player chooses exactly which homes are committed.
 const round=s=>floor(month(s)/3)+1;
 function orders(s,c){
  if(!available(s,c,2))return [];
  const d=estate(s,c),pool=[0,1,2,3,4].slice(0,unlocked(s,c,2)+1);
  const first=(round(s)-1)%pool.length;
  return pool.slice(first).concat(pool.slice(0,first)).filter(i=>d.signed[i]<round(s)&&d.skipped[i]<round(s)&&!d.jobs.some(j=>j.i===i))
   .slice(0,c===2&&d.route===0?3:2)
 }
 function offer(s,c,i){
  const [name,size,x,a,y,b,months,bonus]=clients[i];
  const tier=min(2,floor(entry(s,c).relations[i]/2));
  const slots=zero(15);
  for(const t of types(s,c))if(meets(specs(s,c,t),clients[i]))slots[t]=spare(s,c,t);
  return {name,size:size+tier,months:months+3*tier,bonus:bonus+tier*8,slots,tier}
 }
 function skip(s,c,i){
  if(!orders(s,c).includes(i))return false;
  estate(s,c).skipped[i]=round(s);return true
 }
 function sign(s,c,i,units){
  if(!orders(s,c).includes(i))return false;
  const d=estate(s,c),a=offer(s,c,i);
  if(!list(units,15,(v,k)=>integer(v,a.slots[k]))||E.sum(units)!==a.size)return false;
  if(c===0)units.forEach((n,t)=>{if(n)local.reuse(s,c,t)});
  d.signed[i]=round(s);
  d.jobs.push({i,units:units.slice(),bonus:a.bonus,end:ceil(s.time)+a.months*10});return true
 }
 // One opportunity per listing per period. The life of an asset is separate
 // from the market tape, so expiry never liquidates a player's property.
 const tradeBase=c=>base(c)*12;
 const exchange=(typeof createExchange==='function'?createExchange:require('./exchange.js'))(
  {estate,entry,available,level,tradeBase,listings,integer,pay});
 function listingsNow(s,c){
  if(c===3)return exchange.board(s);
  if(!available(s,c,3))return [];
  const d=estate(s,c),cycle=floor(month(s)/6),p=market(s);
  const count=[5,4,3,4][p],pool=[0,1,2,3,4].slice(0,unlocked(s,c,3)+1);
  const items=pool.slice(0,2).concat(pool.slice(2).filter((_,j)=>j<count-2));
  if(count===3&&pool.length>3)items[2]=pool[pool.length-1];
  return items.filter(i=>d.bought[i]!==cycle+1).map(i=>{
   const [name,k,,repair]=listings[i],unit=tradeBase(c);
   return {i,name,price:ceil(unit*k*markets[p][2]),repair:ceil(unit*repair)}
  })
 }
 function acquire(s,c,i,agency=false){
  if(c===3)return exchange.take(s,i,agency);
  const d=estate(s,c),a=listingsNow(s,c).find(a=>a.i===i);
  if(!a||!pay(s,a.price+a.repair))return false;
  d.bought[i]=floor(month(s)/6)+1;
  d.deals.push({id:++d.serial,i,price:a.price,repair:a.repair,renovation:0,style:-1,at:s.time,rented:false});
  return true
 }
 const renoCost=(c,i)=>ceil(tradeBase(c)*(i===1?.21:.14));
 function remodel(s,c,id,k){
  const d=estate(s,c),a=d?.deals.find(x=>x.id===id);
  if(a?.sh)return exchange.renovate(s,a,k);
  if(!a||a.style>=0||!index(k,styles)||!pay(s,renoCost(c,a.i)))return false;
  a.style=k;a.renovation=renoCost(c,a.i);return true
 }
 function valuation(s,c,a,style=a.style,ordinary=false){
  if(a.sh){
   const j=exchange.visits(a)[0],v=exchange.options(a,j,s.time,style);
   const result=ordinary?exchange.plain(a,s.time,style):exchange.liveQuote(s,a)?exchange.account(a,a.ask.quote,s.time):v.rows[0].yes;
   return {...result,buyer:v.buyer,match:v.match}
  }
  const unit=tradeBase(c),p=market(s),d=estate(s,c);
  const buyer=(a.i+floor(month(s)/6))%3,match=style===buyer;
  const hold=ceil(unit*.01*min(12,floor((s.time-a.at+.000001)/30)));
  const improvement=style>=0?(a.i===1?.36:.19)+(c===3&&d.route===1?.12:0):0;
  const premium=ordinary?0:(c===3&&d.route===0?.05:0)+(match?.16:-.065);
  const planning=a.i===3&&p===1?.24:0;
  const bid=ordinary?listings[a.i][2]*.93+improvement*.48:
   listings[a.i][2]*markets[p][2]+improvement+premium+planning;
  const buyerQuote=ceil(unit*bid);
  const fee=ceil(buyerQuote*.032),cost=a.price+a.repair+(style<0?0:renoCost(c,a.i));
  const cash=buyerQuote-hold-fee;
  return {buyer,match,quote:buyerQuote,fee,hold,cash,cost,profit:cash-cost}
 }
 function trade(s,c,id,mode){
  const d=estate(s,c),a=d?.deals.find(x=>x.id===id);
  if(!a||!integer(mode,2))return false;
  if(a.sh){
   if(mode===2)return exchange.rental(s,a);
   const j=mode?-1:exchange.visits(a)[0],v=exchange.final(s,a,j);
   return !!v&&exchange.close(s,id,j,v.cash)
  }
  if(mode===2){a.rented=!a.rented;return true}
  const result=valuation(s,c,a,a.style,mode===1);
  d.deals.splice(d.deals.indexOf(a),1);
  s.money+=result.cash;d.profit+=result.profit;
  d.receipt={name:listings[a.i][0],cash:result.cash,profit:result.profit};
  if(c===3&&a.style>=0&&result.profit>0){
   const r=entry(s,3);r.wins++;r.net+=result.profit/tradeBase(c)
  }
  return true
 }
 // Only a delivered title creates stock. Managed projects never create inventory.
 function proposal(s,c,i,mode,route=estate(s,c)?.route){
  const raw=projectBase(c,i);
  const cost=ceil(raw*(c===4&&route===0?.92:1)*[1,c===4&&route===1?.48:.55,.09][mode]);
  return {cost,seconds:plans[i][3],share:plans[i][1]*[1,.5,0][mode],refund:cost+ceil(raw*.038),unit:ceil(unitCost(c,10+i)*1.19)}
 }
 const tower=(typeof createTower==='function'?createTower:require('./tower.js'))({estate,entry,plans,proposal,rental,level,unitCost,pay,spare,integer});
 function develop(s,c,i,mode,options){
  const d=estate(s,c);
  if(!available(s,c,4)||!index(i,plans)||!index(mode,modes)||d.project||i>unlocked(s,c,4))return false;
  if(c===4)return tower.start(s,i,mode,options);
  const p=proposal(s,c,i,mode);if(!pay(s,p.cost))return false;
  d.project={i,mode,route:d.route,...p,end:ceil(s.time)+p.seconds};return true
 }
 function deliver(s,c,sell,tier){
  const d=estate(s,c),p=d?.project;
  if(!p||p.end>s.time+1e-7||!integer(sell,p.share))return false;
  if(c===4&&p.edition)return tower.deliver(s,p,sell,tier);
  d.project=null;d.stock[p.i]+=p.share-sell;
  s.money+=p.mode===2?p.refund:sell*p.unit;
  d.built[p.i]++;
  if(c===4&&p.mode!==2)entry(s,c).builds|=(1<<p.mode)|(p.i===4?4:0);
  return true
 }
 function sellStock(s,c,i,n,legacy){
  if(!index(i,plans)||!integer(n)||!n||n>spare(s,c,i+10))return false;
  if(c===4&&estate(s,c).blocks)return tower.sell(s,i,n,legacy);
  estate(s,c).stock[i]-=n;s.money+=n*proposal(s,c,i,0).unit;return true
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
   if(s.business.retired&&d.project&&deliver(s,c,0))changed=true;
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
  if(![1,2].includes(b?.v)||!(b.gear===-1||index(b.gear,gear)&&bit(b.book[0].wishes,b.gear)))return false;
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
   if(d.receipt&&(!listings.some(l=>l[0]===d.receipt.name)||!finite(d.receipt.cash)||!Number.isFinite(d.receipt.profit)))return false;
   if(!Object.entries(d.fit).every(([k,a])=>integer(+k,14)&&list(a,6,v=>integer(v,9))))return false;
   if(!d.leases.every(a=>c===0&&index(a.i,wishes)&&integer(a.t,14)&&bit(b.book[0].wishes,a.i))||new Set(d.leases.map(a=>a.i)).size!==d.leases.length)return false;
   if(!lodge.valid(s,d,c,unique))return false;
   if(!d.jobs.every(a=>index(a.i,clients)&&list(a.units,15,n=>integer(n,10))&&integer(a.bonus,80)&&integer(a.end)&&a.end>s.time))return false;
   if(!d.deals.every(a=>unique(a)&&index(a.i,listings)&&[a.price,a.repair,a.renovation,a.at].every(finite)&&a.at<=s.time&&[-1,0,1,2].includes(a.style)&&typeof a.rented==='boolean'))return false;
   if(d.project){
    const p=d.project;
    if(!index(p.i,plans)||!index(p.mode,modes)||!integer(p.end)||![-1,d.route].includes(p.route))return false;
    const agreed=proposal(s,c,p.i,p.mode,p.route);
    if(!Object.keys(agreed).every(k=>p[k]===agreed[k]))return false
   }
   return zero(15).every((_,t)=>spare(s,c,t)>=0)
  })
 }
 return {titles,badges,powers,goals,levels,routes,axes,upgrades,wishes,gear,themes,prices,clients,markets,listings,styles,buyers,plans,modes,
  estate,entry,level,mastered,available,progress,start,inherit,route,base,stock,spare,types,homeName,specs,fitCost,fit,meets,lease,equip,rep,referral,haggle,recommend,
  month,lodge,local,fitStep,market,rental,innInfo,innCost,inn,manage,milestones,round,orders,offer,skip,sign,
  tower,exchange,tradeBase,listingsNow,acquire,renoCost,remodel,valuation,trade,proposal,develop,deliver,sellStock,adjust,other,active,next,advance,street,valid}
}
if(typeof module!=='undefined')module.exports=createBusiness;
