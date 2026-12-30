// Incremental mode. Every money change, including offline rent, goes through this module.
const Empire=(()=>{
 const H=typeof Honors!=='undefined'?Honors:require('./honors.js');
 const catalog=[
  ['毛坯房','老破小','西湖公寓','学区小楼','荔枝大平层','东江豪宅','巽寮湾别墅','骑楼商厦','云海大厦','水东之巅'],
  ['串串摊','冒菜铺','钵钵鸡店','熊猫茶馆','炭火烧烤','川味饭馆','九宫格火锅','龙门阵酒楼','辣到飞起城','火锅大剧院'],
  ['胡同小院','早点铺子','鸽哨平房','糖葫芦铺','相声茶楼','烤鸭酒楼','二进四合院','三进大宅','海棠王府','京华大院'],
  ['弄堂花店','石库门铺','海派裁缝','咖啡洋房','驴牌包店','香奶奶店','古吃鞋店','珠宝钟楼','外滩百货','云端秀场'],
  ['车库办公室','红砖工作室','共享办公楼','广告事务所','熬夜投行','空中律所','金牛交易所','云梯双子楼','天际总部','摘星金融塔'],
  ['椰影客栈','沙滩小屋','栈桥水屋','蜜月套房','滑梯别墅','无边泳池','珊瑚树屋','鲸尾酒店','环礁度假村','星海水宫']
 ];
 const names=catalog[0],label=(c,t)=>catalog[c][t];
 // Separate legacy tables keep the current run of an old save intact.
 const oldRent=[1,8,60,450,3500,22000,150000,1000000,7000000,50000000];
 const oldUnlock=[0,115,1950,29000,380000,4700000,55000000,650000000,7400000000,83000000000];
 const oldPrices=[32,425,5200,56000,620000,6100000,57000000,515000000,4680000000,42500000000];
 const rent=[1,8,60,360,2100,12000,68000,385000,2200000,12500000];
 const prices=[32,425,3840,25920,168000,1056000,6528000,40040000,246400000,1500000000];
 const unlock=prices.map((n,t)=>Math.ceil(n*[0,115/425,0.45,0.62,.85,1,1.25,1.45,1.65,1.85][t]));
 const cities=['惠州','成都','北京','上海','曼哈顿','马尔代夫'],streets=['水东街','玉林路','五道营','滨江大道','第五大道','珊瑚湾'];
 const ranks=['实习生','初级经纪人','中级经纪人','高级经纪人','门店经理','区域总监','副总裁','总裁'];
 const pay=[220,850,3800,19000,137000,1600000,21000000,240000000];
 const periods=[360,300,250,210,180,150,120,90],agentNeed=[3,8,10,12,15,18];
 // Legacy local tables are used only until the next voluntary restart.
 const scales=[1,420,21000,950000,42000000,1680000000];
 const localRent=[1,3,9,27,81,243,729,2200,6600,20000];
 const localPrice=[32,130,510,1900,7200,26000,94000,330000,1200000,4250000];
 const localSteps=[0,180,950,4200,18000,73000,280000,1100000,4500000,17000000];
 const basePrice=(c,t)=>c?scales[c]*localPrice[t]:oldPrices[t];
 const baseRent=(c,t)=>c?scales[c]*localRent[t]*(1+c*.14):oldRent[t];
 const classic=s=>s.frontier===undefined||s.classic;
 const frontier=s=>s.frontier??s.offices.length-1;
 // v37. A city is one open shop. Adjacent catalogues overlap at the
 // handover, then span seven more price bands. Replay changes capital,
 // never the relative price of the very same house on the same run.
 const modern=s=>!classic(s)&&s.curve===37;
 const bands=[32,425/8,145,214,263,331,370,407,446,470];
 const entry=[85,110,125,155,176,365,440,485,530,565];
 const market=[prices];
 for(let c=1;c<6;c++){
  const base=market[c-1][9]*.0012,stretch=[1,1.4,2,2.1,2.4,2.7][c];
  market.push(prices.map((_,t)=>Math.round(base*8**t*stretch**Math.max(0,t-4))))
 }
 const yields=market.map((row,c)=>row.map((p,t)=>p/(c?entry[t]*(t<5?1:[1,1.68,2.68,2.72,2.72,2.95][c]):bands[t])));
 const chain=[[5,2],[10,2],[25,1.7],[50,1.6],[100,1.6],[200,1.6],[500,1.8]];
 function multiplier(n){
  let k=1;
  for(const [need,m] of chain){if(n<need)break;k*=m}
  return k
 }
 const milestone=n=>chain.find(([need])=>n<need);
 // Keep the last 2% band short. After 120 units, elasticity falls to 1,
 // so the price does not double every 35 purchases forever.
 function repeat(n){
  return 1.08**Math.min(n,10)*1.06**Math.min(15,Math.max(0,n-10))*
   1.04**Math.min(25,Math.max(0,n-25))*1.03**Math.min(50,Math.max(0,n-50))*
   1.02**Math.min(20,Math.max(0,n-100))*(1+Math.max(0,n-120)/70)
 }
 // Reinvesting in an already completed city releases a one-time allowance.
 // It is cash, never rent, and cannot be claimed by visiting a city twice.
 function capital(r,c){
  if(r<=c)return 0;
  const depth=r-c;
  const first=[.063,.115,.145,.16,.18,.15],second=[.08,.39,.31,.28,.27,.25];
  const later=[.12,.54,.49,.43,.39,.32];
  const share=depth===1?first[c]:depth===2?second[c]:later[c]+Math.min(depth-3,6)*.008;
  return Math.ceil(market[c][9]*share)
 }
 // City changes currency scale only. Replay discounts apply to completed cities.
 const scale=c=>16**c;
 const replayPrice=.37;
 const replay=(s,c)=>c<frontier(s)?replayPrice:1;
 const costBase=(s,c,t)=>modern(s)?market[c][t]:classic(s)?basePrice(c,t):prices[t]*scale(c)*replay(s,c);
 const rentBase=(s,c,t)=>modern(s)?yields[c][t]:classic(s)?baseRent(c,t):rent[t]*scale(c);
 const qual=['普通','优质','稀有','典藏','传世'],mult=[1,1.28,1.85,3.25,6];
 const tags=['朝南','大露台','双地铁','河景','落地窗','空中花园','步行商圈','私人泳池','日落海景','顶层阁楼','古树庭院','云端餐厅'];
 const amenities=[tags,
  ['红油秘方','竹林雅座','祖传蘸碟','半夜排队','免费加辣','露天坝坝','夜市摊王','锅底飘香','街坊回头客','掌勺高手','熊猫同款','一口上头'],
  ['朝南','石榴树','双地铁','老街口','门墩成对','葡萄架','胡同口','青砖影壁','古槐纳凉','鸽哨绕梁','枣树庭院','雕花门楼'],
  ['梧桐树下','私享露台','双地铁','外滩江景','落地橱窗','屋顶花园','限量首发','明星同款','独家定制','转角旺铺','老洋房','永不打折'],
  ['挑高大堂','顶层露台','地铁直达','河畔夜景','通透幕墙','空中花园','名企入驻','咖啡无限','电梯直达','弹性打卡','公园全景','云端餐厅'],
  ['白沙私滩','玻璃栈道','水飞接送','果冻海','星空浴缸','珊瑚花园','海豚常客','私人泳池','日落海景','浮潜天堂','椰林吊床','漂浮早餐']];
 const trees=[
  ['财富','wealth',['租金\n+15%','开局资金\n×8','翻新增收\n+15%','租金再加\n25%']],
  ['猎房','hunt',['找房省\n20%','稀有率\n提高','稀有保底\n18 套','找房再省\n25%']],
  ['管理','manage',['中介找房\n加速','公司名额\n+1','公司名额\n+1','再加速\n名额 +1']],
  ['科技','tech',['自动\n翻新','公司名额\n+1','自动\n晋升','自动\n精装']],
  ['收藏','collect',['重生带入\n1 套','稀有以上\n租金+40%','带入增至\n3 套','带入租金\n翻倍']]
 ];
 const autoLabels=['翻新',null,'晋升','精装'];
 const zeros=n=>Array(n).fill(0),sum=a=>a.reduce((n,v)=>n+v,0);
 const office=(opened=0)=>({opened,earned:0,h:[],team:[],level:0,budget:30,credit:0,target:-1,cycles:[],on:true});
 const count=(s,c)=>s.offices[c]?.h.reduce((n,h)=>n+(h?.n||0),0)||0;
 const owned=s=>s.offices.reduce((n,o,c)=>n+count(s,c),0);
 const viewGoal=6,offlineLimit=20*60;
 const slots=s=>Math.max(0,s.skills[2]-1)+Number(s.skills[3]>=2);
 const capacity=s=>s.runs>0?1+slots(s)+Number(s.adViews>=viewGoal):0;
 const hired=s=>s.offices.reduce((n,o)=>n+o.team.length,0);
 const oldCapacity=(s,o)=>1+o.level+(s.skills[2]===4?3:s.skills[2]>=2?1:0);
 const random=s=>{let x=s.seed;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296};
 const costFactor=s=>(s.skills[1]>=1?.8:1)*(s.skills[1]>=4?.75:1);
 const renovationRate=s=>modern(s)?(s.skills[0]<3?.2:.35):s.skills[0]<3?.5:s.curve===35&&!classic(s)?.65:.75;
 function levelFactor(s,h){
  const value=(k=0)=>modern(s)?Math.min(8,k)+Math.log1p(Math.max(0,k-8)):k;
  return 1+value(h?.lv)*renovationRate(s)+value(h?.finish)*(modern(s)?.1:.25)
 }
 const steps=scales.map((scale,c)=>c?localSteps.map((v,i)=>Math.ceil(v*scale*(1+.04*i*i)*(1+(c-1)*.08*i))):oldUnlock);
 // v0.16 used smaller local milestones. Convert positions within each tier once.
 const priorSteps=scales.map((_,c)=>oldUnlock.map((n,t)=>!c||!t?n:Math.ceil(Math.max(n*[1,.08,.012,.002,.0003,.00005][c],(1+1.5*c+.8*c*c)*3**t))));
 function tier(earned,levels){
  let t=levels.length-1;
  while(t>0&&earned<levels[t])t--;
  return t
 }
 function localEarned(s,c){
  if(!c&&s.offices.length===1)return s.earned;
  const o=s.offices[c];if(!o)return 0;
  if(!c)return o.earned??s.earned;
  if(s.version===17)return o.earned;
  const prev=o.earned===undefined?oldUnlock:priorSteps[c],amount=o.earned??s.earned;
  const t=tier(amount,prev),levels=steps[c];
  if(t===prev.length-1)return Math.max(amount,levels[t]);
  return levels[t]+(levels[t+1]-levels[t])*(amount-prev[t])/(prev[t+1]-prev[t])
 }
 const albumId=(c,t)=>c*10+t;
 function remember(album,k){
  if(!k)return;
  const id=albumId(k.c||0,k.t);
  if(!album[id]||album[id].power<k.power)album[id]=k
 }
 function migrate(s){
  // Discard only the retired house earmark. Never change the cash reserve or nested business plans.
  if(s.plan!==undefined)delete s.plan;
  if(s.business?.v===1)B.migrate(s);
  if(s.frontier===undefined){
   s.frontier=s.offices.length-1;s.classic=true;s.mapSeed=s.seed;
   s.auto[3]=false
  }
  if(!s.company)migrateCompany(s);
  if(s.version===17){
   if(s.curve===35&&!classic(s)){
    // Never reroll a contract, grant replay capital, or multiply the
    // historical ledger. Protect the existing yield of each old type.
    const former=s.offices.map((o,c)=>o.h.map((h,t)=>h?normalIncome(s,c,t):0));
    s.curve=37;
    s.offices.forEach((o,c)=>o.h.forEach((h,t)=>{
     if(!h)return;
     const after=normalIncome(s,c,t);
     if(after<former[c][t])h.legacyRent=former[c][t]-after
    }))
   }
   return s
  }
  const pages=[];
  for(const card of s.album)remember(pages,card);
  s.offices.forEach((o,c)=>{
   o.earned=localEarned(s,c);o.opened=0;o.cycles=zeros(o.team.length);
   delete o.work;
   for(const h of o.h)if(h?.top)remember(pages,{...h.top,c})
  });
  s.album=pages;s.version=17;
  return s
 }
 const milestones=cities.map((_,c)=>[replayPrice,c?26+c*4:1].map(discount=>unlock.map(n=>Math.ceil(n*scale(c)*discount))));
 // Keep v0.34 discovery goals for cities already in progress. Revisited
 // cities keep the original 63% discount and their much shorter goals.
 const discovery=milestones.map((row,c)=>row[1].map(n=>n*[1,4,6,13,17,21][c]));
 const cityGoals=[1,180,250,285,345,420];
 const tierGoals=[1,7,5,3.5,2.5,1.7,1.25,1,.79,.64];
 const targets=cities.map((_,c)=>unlock.map((n,t)=>Math.ceil(n*scale(c)*cityGoals[c]*(c?tierGoals[t]:1))));
 function levelsFor(s,c){
  if(classic(s))return steps[c];
  if(s.offices[c]?.discovery)return s.curve===35?targets[c]:discovery[c];
  return milestones[c][c<frontier(s)?0:1]
 }
 function maxType(s,c=0){return modern(s)&&s.offices[c]?9:tier(localEarned(s,c),levelsFor(s,c))}
 function progress(s,c=0){
  if(modern(s))return {earned:localEarned(s,c),next:Infinity};
  const earned=localEarned(s,c),levels=levelsFor(s,c);
  return {earned,next:levels[tier(earned,levels)+1]??Infinity}
 }
 function baseFactor(s){
  const current=(s.curve===35||s.curve===37)&&!classic(s);
  const wealth=1+(s.skills[0]>=1?(current?.15:.35):0)+(s.skills[0]>=4?(current?.25:.75):0);
  if(modern(s))return wealth*(1+.08*Math.sqrt(Math.min(25,s.runs)));
  return classic(s)?wealth*(1+.53*Math.sqrt(s.runs))*(1+.16*(s.offices.length-1)):wealth
 }
 // Each paid scene stores the original cash amount in the wallet snapshot.
 // Zero means unpaid. Old saves without this field keep their exact base rate.
 const sealCount=s=>s.seals?s.seals.reduce((n,v)=>n+(v>0),0):0;
 const rentFactor=(s,c)=>baseFactor(s)*(1+(c===0?sealCount(s)/100:0))*(1+H.bonus(s)[0]/1000);
 // Only foreground rent uses the multiplier. Keep prices, gifts and best-rate
 // records on the permanent rate. Each city owns a separate invitation.
 const seasonSeconds=300,seasonInterval=1800;
 const seasonFactor=s=>s.season?.left>0?2:1;
 const seasonReady=(s,c=s.city)=>types(s,c)>=5&&seasonFactor(s)===1&&!(s.season?.wait[c]>0);
 function videoReward(s,kind,c){
  if(c!==s.city||!s.offices[c]||!Number.isSafeInteger((s.adViews||0)+1))return false;
  if(kind==='season'){
   if(!seasonReady(s,c))return false;
   const wait=s.season?.wait.slice()||zeros(cities.length);
   wait[c]=seasonInterval;
   s.season={left:seasonSeconds,wait}
  }else if(kind!=='seat'||!agentOpen(s,c)||s.adViews>=viewGoal)return false;
  s.adViews=(s.adViews||0)+1;
  return true
 }
 function runSeason(s,n){
  const f=s.season;
  if(!f)return;
  const reduce=x=>x-n<1e-8?0:x-n;
  f.left=reduce(f.left);
  for(let i=0;i<f.wait.length;i++)f.wait[i]=reduce(f.wait[i]);
  if(!f.wait.some(Boolean))delete s.season
 }
 const boost=(s,c,t)=>seasonFactor(s)*normalBoost(s,c,t);
 const normalBoost=(s,c,t)=>rentBase(s,c,t)*rentFactor(s,c)*levelFactor(s,s.offices[c].h[t])*(modern(s)?multiplier(s.offices[c].h[t]?.n||0):1);
 // Lower bound for a whole order, including rent unlocked on existing units.
 function marginal(s,c,t,n=1){
  if(!modern(s))return boost(s,c,t)*n;
  const h=s.offices[c].h[t],count=h?.n||0,before=multiplier(count),after=multiplier(count+n);
  return rentBase(s,c,t)*rentFactor(s,c)*levelFactor(s,h)*seasonFactor(s)*
   (n*after+(after-before)*units(s,c,t))
 }
 const bonus=(s,q)=>s.skills[4]>=2&&q>=2?1.4:1;
 function kept(s,t){return s.kept.find(k=>k.t===t)}
 function inheritedUnits(s,c,t){
  const k=c===0&&kept(s,t);
  return k&&(modern(s)||localEarned(s,0)>=levelsFor(s,0)[t])?k.power*bonus(s,k.q)*(s.skills[4]>=4?2:1):0
 }
 function units(s,c,t){
  return (s.offices[c].h[t]?.units||0)+inheritedUnits(s,c,t)
 }
 // Local contracts add their premiums to the ordinary holdings separately.
 const carriedRent=(s,t)=>inheritedUnits(s,0,t)*boost(s,0,t);
 const income=(s,c,t)=>normalIncome(s,c,t)*seasonFactor(s);
 const local=(s,c)=>normalLocal(s,c)*seasonFactor(s);
 function normalIncome(s,c,t){
  const base=units(s,c,t)*normalBoost(s,c,t)+(s.offices[c].h[t]?.legacyRent||0);
  return s.business?B.adjust(s,c,t,base):base
 }
 function normalLocal(s,c){
  let value=0;for(let t=0,top=maxType(s,c);t<=top;t++)value+=normalIncome(s,c,t);
  return s.business?value+B.other(s,c):value
 }
 const normalRate=s=>s.offices.reduce((n,o,c)=>n+normalLocal(s,c),0);
 const rate=s=>normalRate(s)*seasonFactor(s);
 // One windfall per subject. Catch-up uses a single pre-award rent snapshot
 // so that old album order never changes the payout. Cash is not earned rent.
 const sealPrize=(rate,first)=>Math.max(first?64:1,Math.ceil(rate*8));
 function sealQuote(s,id){
  if(!Number.isInteger(id)||id<0||id>=12||s.seals?.[id])return 0;
  return sealPrize(normalLocal(s,0),!sealCount(s))
 }
 function redeemSeals(s,marks){
  if(!Array.isArray(marks)||marks.length!==12)return null;
  const ids=[];
  for(let i=0;i<12;i++)if(marks[i]===2&&!s.seals?.[i])ids.push(i);
  if(!ids.length)return null;
  const before=local(s,0),first=!sealCount(s),seals=s.seals?.slice()||zeros(12);
  let amount=0;
  for(const id of ids){
   seals[id]=sealPrize(before/seasonFactor(s),first&&!amount);amount+=seals[id]
  }
  if(!Number.isFinite(s.money+amount))return null;
  s.seals=seals;s.money+=amount;
  return {amount,count:ids.length,before,after:local(s,0)}
 }
 // Exponential early pricing changes to a rising power curve. No array of individual homes.
 function growth(n){return Math.pow(1.145,Math.min(50,n))*Math.pow(1+Math.max(0,n-50)/30,4)}
 function price(s,c,t,i=0){
  // Every city uses the same first-copy payback by tier. Repeats grow locally.
  const n=(s.offices[c].h[t]?.n||0)+i;
  if(modern(s))return Math.ceil(costBase(s,c,t)*costFactor(s)*repeat(n));
  const premium=1+(classic(s)?Math.max(0,t-1)*.19:0)+Math.min(.52,Math.max(0,n-6)*.035);
  return Math.ceil(costBase(s,c,t)*costFactor(s)*growth(n)*premium)
 }
 function quote(s,c,t,n=1){
  let cost=0;for(let j=0;j<n;j++)cost+=price(s,c,t,j);
  return cost
 }
 const step=lv=>[5,12,22,35,50][lv]??50+(lv-4)*25;
 function upgrade(s,c,t){
  if(s.business&&s.offices[c].h[t]){
   const h=s.offices[c].h[t],before=income(s,c,t);
   h.lv++;const gain=income(s,c,t)-before;h.lv--;
   return {...ordinaryUpgrade(s,c,t),gain}
  }
  return ordinaryUpgrade(s,c,t)
 }
 function ordinaryUpgrade(s,c,t){
  const h=s.offices[c].h[t],level=h?.lv||0;
  const factor=modern(s)?[2,6,19,55,180][level]??(180*(level-3)**1.65):[2,6,19,55,180][level]??(180*(level-3)**3);
  const diff=modern(s)?(levelFactor(s,{...h,lv:level+1})-levelFactor(s,h))*multiplier(h?.n||0):renovationRate(s);
  return {need:step(level),cost:Math.ceil(costBase(s,c,t)*factor),
   gain:seasonFactor(s)*units(s,c,t)*rentBase(s,c,t)*rentFactor(s,c)*diff}
 }
 function improve(s,c,t){
  const h=s.offices[c]?.h[t];if(!h||t>maxType(s,c))return false;
  const a=upgrade(s,c,t);if(h.n<a.need||s.money<a.cost)return false;
  s.money-=a.cost;h.lv++;if(s.business)B.milestones(s,c);return true
 }
 // A manual finishing pass is optional after each renovation. It applies to
 // the whole type, including its future units. Brokers never spend on this.
 function finishOffer(s,c,t){
  const o=s.offices[c],h=o?.h[t],done=h?.finish||0;
  if(!h||done>=h.lv||!Number.isInteger(t)||t<0||t>maxType(s,c))return null;
  const level={...h,lv:done};
  const clone={...s,offices:s.offices.slice()};
  clone.offices[c]={...o,h:o.h.slice()};clone.offices[c].h[t]=level;
  const cost=Math.ceil(ordinaryUpgrade(clone,c,t).cost*.625);
  clone.offices[c].h[t]={...h,finish:done+1};
  return {cost,gain:income(clone,c,t)-income(s,c,t),stage:done+1}
 }
 function finish(s,c,t){
  const q=finishOffer(s,c,t);
  if(!q||s.money<q.cost)return false;
  s.money-=q.cost;s.offices[c].h[t].finish=q.stage;return true
 }
 // Only effective collectibles and delivered titles earn current portfolio status.
 // count() intentionally stays tied to ordinary purchases for price/level gates.
 function portfolio(s,c){
  const places=c==null?s.offices.map((_,i)=>i):[c];
  let regular=0,kept=0,developed=0;
  for(const i of places){
   if(!s.offices[i])continue;
   regular+=count(s,i);
   if(i===0)kept=s.kept.filter(a=>a.t<=maxType(s,0)).length;
   const d=B.estate(s,i);if(d)developed+=sum(d.stock)
  }
  return {regular,kept,developed,total:regular+kept+developed}
 }
 function odds(s){
  const x=owned(s),l=s.skills[1]>=2;
  if(!x&&!s.runs)return [10000,0,0,0,0];
  const high=x>=12||s.runs>0,mid=x>=4||s.runs>0;
  const a=[0,1800,mid?(l?1300:760):0,high?(l?350:190):0,high?(l?70:35):0];a[0]=10000-sum(a);return a
 }
 function draw(s,t){
  let u=random(s)*10000,prob=odds(s);
  let q=prob.findIndex(a=>(u-=a)<0);if(q<0)q=0;
  if(s.dry+1>=(s.skills[1]>=3?18:30))q=Math.max(q,2);
  if(s.myth+1>=220)q=4;
  s.dry=q>=2?0:s.dry+1;s.myth=q===4?0:s.myth+1;
  const traits=[];let power=Math.round((1+random(s)*.12)*100);
  while(traits.length<Math.max(0,q-1)){
   const id=Math.floor(random(s)*tags.length);
   if(!traits.some(([key])=>key===id)){const extra=5+Math.floor(random(s)*16);traits.push([id,extra]);power+=extra}
  }
  return {q,t,power:Math.round(power*mult[q])/100,traits}
 }
 function give(s,c,t){
  const o=s.offices[c],a=draw(s,t),h=o.h[t]??={n:0,units:0,lv:0,top:null,grades:zeros(5)};
  const value=a.power*bonus(s,a.q);
  if(!c&&!count(s,0)){o.opened=s.time;delete o.absent}
  h.n++;h.units+=value;h.grades[a.q]++;
  if(!h.top||h.top.power<a.power)h.top=a;
  s.lifetime++;s.totalGrades[a.q]++;
  const best=s.album[albumId(c,t)];
  remember(s.album,{...a,c});
  return {...a,c,gain:value*boost(s,c,t),record:!!best&&best.power<a.power}
 }
 const oCount=(s,c,t)=>s.offices[c].h[t]?.n||0;
 function buy(s,c,t,n=1){
  if(!s.offices[c]||!Number.isInteger(t)||t<0||t>maxType(s,c)||!Number.isInteger(n)||n<1||n>100)return null;
  const cost=quote(s,c,t,n);if(s.money<cost)return null;
  const previous=income(s,c,t),prior=oCount(s,c,t);
  s.money-=cost;let best,gain=0;
  for(let j=0;j<n;j++){const a=give(s,c,t);gain+=a.gain;if(!best||a.power>best.power)best=a}
  const achieved=modern(s)?multiplier(prior+n)/multiplier(prior):1;
  return {best,gain:income(s,c,t)-previous,n,cost,achieved}
 }
 const hiringScale=[1,650,36000,1800000,88000000,4000000000];
 const branchPay=c=>c?Math.ceil(market[c][0]/32):1;
 const hireCost=(s,c)=>Math.ceil(pay[0]*(modern(s)?branchPay(c):hiringScale[c])*2.7**s.offices[c].team.length);
 const officeCost=(s,c)=>Math.ceil(1650*hiringScale[c]*12**s.offices[c].level);
 const promotionCost=(c,rank,s)=>rank>=7?Infinity:pay[rank+1]*(s&&modern(s)?branchPay(c):hiringScale[c]);
 const agentOpen=(s,c=s.city)=>s.runs>0&&!!s.offices[c]&&(s.offices[c].team.length>0||count(s,c)>=agentNeed[c]);
 const canHire=(s,c=s.city)=>agentOpen(s,c)&&hired(s)<capacity(s);
 // Retain the most experienced staff. Refund retired desks and surplus
 // contracts once, outside the rent ledger, including rank upgrades.
 function migrateCompany(s){
  s.auto[1]=false;
  const jobs=s.offices.flatMap((o,c)=>o.team.map((rank,i)=>({c,i,rank})));
  const keep=jobs.sort((a,b)=>b.rank-a.rank||b.c-a.c).slice(0,capacity(s));
  let refund=0;
  s.offices.forEach((o,c)=>{
   while(o.level>0){o.level--;refund+=officeCost(s,c)}
   for(let i=o.team.length-1;i>=0;i--){
    if(keep.some(k=>k.c===c&&k.i===i))continue;
    const gifted=i===0&&s.skills[2]>=3;
    if(!gifted)refund+=Math.ceil(pay[0]*hiringScale[c]*2.7**i);
    for(let r=gifted?1:0;r<o.team[i];r++)refund+=promotionCost(c,r);
    o.team.splice(i,1);o.cycles?.splice(i,1)
   }
  });
  s.money+=refund;s.company=true
 }
 function recruit(s,c,r){
  const o=s.offices[c];o.team.push(r);o.cycles.push(0)
 }
 function hire(s,c){
  const o=s.offices[c];if(!o||!canHire(s,c)||s.money<hireCost(s,c))return false;
  s.money-=hireCost(s,c);recruit(s,c,0);return true
 }
 function transfer(s,from,i,to){
  const src=s.offices[from],dest=s.offices[to];
  if(from===to||!Number.isInteger(i)||!Number.isInteger(from)||!Number.isInteger(to)||
     !src||!agentOpen(s,to)||i<0||i>=src.team.length)return false;
  dest.team.push(src.team.splice(i,1)[0]);
  dest.cycles.push(src.cycles.splice(i,1)[0]);
  return true
 }
 function promote(s,c,i){
  const o=s.offices[c],r=o?.team[i];if(!s.runs||r==null||r>=7||s.money<promotionCost(c,r,s))return false;
  s.money-=promotionCost(c,r,s);o.team[i]++;return true
 }
 // Partial orders stay with each broker. Bonuses only shorten the part above 90s.
 const period=(s,r)=>90+Math.ceil((periods[r]-90)*(s.skills[2]>=4?.6:s.skills[2]>=1?.8:1)/(1+H.bonus(s)[2]/1000));
 const unitSpeed=(s,r)=>60/period(s,r);
 const workSpeed=(s,c)=>s.offices[c].team.reduce((v,r)=>v+unitSpeed(s,r),0);
 // A carried title pays rent but never replaces this round's first purchase.
 const types=(s,c=s.offices.length-1)=>s.offices[c]?.h.filter(h=>h?.n).length||0;
 const complete=(s,c=s.offices.length-1)=>types(s,c)===catalog[c]?.length;
 const canRebirth=s=>!s.gift&&s.offices.length===frontier(s)+1&&complete(s);
 function opening(s,c=s.offices.length){
  if(c>=cities.length||c!==s.offices.length)return null;
  return {need:10,earned:types(s),rebirth:c>frontier(s),ready:c<=frontier(s)&&complete(s)}
 }
 function open(s,c){
  if(!opening(s,c)?.ready)return false;
  migrate(s);if(c===1)s.offices[0].earned=s.earned;
  const fresh=office(s.time);
  if(s.honors&&!classic(s)&&c===frontier(s)&&!s.honors.got.includes('city'+c))fresh.discovery=true;
  s.offices.push(fresh);if(modern(s))s.money+=capital(s.runs,c);return true
 }
 function assign(s,c,{target,budget,on,reserve}){
  const o=s.offices[c];
  if(!o||!Number.isInteger(target)||target< -1||target>maxType(s,c)||!Number.isInteger(budget)||budget<0||budget>100||typeof on!=='boolean'||!Number.isFinite(reserve)||reserve<0)return false;
  if(o.budget!==budget||o.target!==target)o.credit=0;
  Object.assign(o,{target,budget,on});s.reserve=reserve;return true
 }
 function candidate(s,c){
  const o=s.offices[c],top=maxType(s,c);if(o.target>=0&&o.target<=top&&o.h[o.target]?.n)return o.target;
  if(modern(s))return pick(s,c,s.money)?.t??0;
  let best=0,value=-1;
  for(let i=0;i<=top;i++){
   if(!o.h[i]?.n)continue;
   const h=o.h[i],z=rentBase(s,c,i)*levelFactor(s,h)/price(s,c,i);
   if(z>value){best=i;value=z}
  }
  return best
 }
 // Prefer meaningful additions per action; never inspect a future quality roll.
 function pick(s,c,cash,rank=7,qty=1,broker=false){
  let best=null;
  for(let t=0;t<=maxType(s,c);t++){
   const h=s.offices[c].h[t],n=h?.n||0;
   const p=quote(s,c,t,qty);
   if(p>cash)continue;
   const delta=marginal(s,c,t,qty);
   let score=delta/p*(p/Math.max(1,cash))**(rank===0?.7:.55);
   if(rank>=2&&modern(s)){
    const next=milestone(n);
    if(next&&next[0]-n>qty&&next[0]-n<=qty+2){
     const m=next[0]-n;
     score*=Math.min(1.7,Math.max(1,marginal(s,c,t,m)/quote(s,c,t,m)/(delta/p)))
    }
    if(rank>=3&&n+qty>=step(h?.lv||0))score*=1.12
   }
   if(broker&&!n)score*=1.18;
   if(!best||score>best.score)best={c,t,cost:p,gain:delta,score}
  }
  return best
 }
 function advice(s,c,qty=1){
  let best=pick(s,c,s.money,7,qty);
  if(!modern(s))return best;
  for(const [t,h] of s.offices[c].h.entries()){
   if(!h)continue;
   const can=h.n>=step(h.lv),a=can?upgrade(s,c,t):finishOffer(s,c,t);
   if(!a||a.cost>s.money)continue;
   const score=a.gain/a.cost*(a.cost/Math.max(1,s.money))**.55;
   if(!best||score>best.score)best={...a,t,c,score,work:can?'翻新':'精装'}
  }
  return best
 }
 function order(s,c,i){
  const o=s.offices[c],rank=o.team[i],cash=Math.min(s.money-s.reserve,o.credit);
  if(!modern(s)||o.target>=0){
   const t=candidate(s,c),cost=price(s,c,t);
   return o.h[t]?.n&&cost<=cash?{c,t,cost}:null
  }
  const select=amount=>{
   let best=pick(s,c,amount,rank,1,true);
   if(rank>=6)for(let j=0;j<s.offices.length;j++){
    const d=s.offices[j];
    if(j===c||!d.on||!d.budget||d.target>=0)continue;
    const a=pick(s,j,amount,rank,1,true);
    if(a&&(!best||a.score>best.score))best=a
   }
   return best
  };
  const current=select(cash);
  if(rank>=3&&current){
   const later=select(Math.min(s.money-s.reserve+rate(s)*12,o.credit+local(s,c)*o.budget*.12));
   if(later&&later.cost>cash&&later.cost<cash*1.3&&later.gain>current.gain*1.8&&later.gain/later.cost>current.gain/current.cost*1.15)return null
  }
  return current
 }
 function tickOffice(s,c){
  const o=s.offices[c];if(!o.on||!o.team.length||!o.budget)return;
  for(let i=0;i<o.team.length;i++){
   if(o.cycles[i]<1-1e-8)continue;
   const a=order(s,c,i);
   if(!a||!buy(s,a.c,a.t))continue;
   o.cycles[i]=0;o.credit-=a.cost;s.automatic++
  }
 }
 function runTech(s){
  if(!s.skills[3])return;
  const ok=p=>s.money-s.reserve>=p&&s.money*.35>=p;
  const auto=i=>s.skills[3]>i&&s.auto[i];
  for(let c=0;c<s.offices.length;c++){
   const o=s.offices[c];
   if(auto(0))for(let i=0;i<o.h.length;i++){
    if(o.h[i]&&o.h[i].n>=step(o.h[i].lv)&&ok(upgrade(s,c,i).cost))improve(s,c,i)
   }
   if(auto(3))for(let i=0;i<o.h.length;i++){
    const offer=finishOffer(s,c,i);if(offer&&ok(offer.cost))finish(s,c,i)
   }
   if(auto(2))for(let i=0;i<o.team.length;i++)if(ok(promotionCost(c,o.team[i],s)))promote(s,c,i)
  }
 }
 function advance(s,seconds,report,online=true){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  migrate(s);
  if(s.offices.length===1)s.offices[0].earned=s.earned;
  // Cache local rates until a contract, retained title or automation changes them.
  let dt=seconds,rates;
  while(dt>1e-8){
   const active=online&&(s.offices.some(o=>o.on&&o.team.length&&o.budget>0)||s.auto.some((b,i)=>autoLabels[i]&&b&&i<s.skills[3]));
   const trading=B.active(s);
   rates??=s.offices.map((_,i)=>normalLocal(s,i));
   const normal=sum(rates),factor=online?seasonFactor(s):1,per=normal*factor;
   if(s.bestRate!==undefined&&normal>s.bestRate)s.bestRate=normal;
   let gap=active?1-s.frac:dt,threshold=null;
   if(factor===2)gap=Math.min(gap,s.season.left);
   if(trading)gap=Math.min(gap,B.next(s));
   // Income from a kept home starts only at its type unlock, never retroactively.
   if(!modern(s))for(const item of s.kept){
    const left=levelsFor(s,0)[item.t]-s.offices[0].earned;
    const homeRate=rates[0]*factor;
    if(left>0&&homeRate>0&&left/homeRate<=gap){gap=left/homeRate;threshold=levelsFor(s,0)[item.t]}
   }
   const n=Math.min(dt,gap),value=n*per;
   s.money+=value;s.earned+=value;s.time+=n;dt-=n;
   for(let c=0;c<s.offices.length;c++){
    const o=s.offices[c];
    o.earned+=n*rates[c]*factor;
    if(!online)o.absent=(o.absent||0)+n;
    if(c===0&&threshold!==null&&n===gap){
     o.earned=threshold;
     if(s.offices.length===1)s.earned=threshold
    }
    if(active&&o.on&&o.team.length&&o.budget>0){
     o.credit+=n*rates[c]*factor*o.budget/100;
     for(let i=0;i<o.team.length;i++)o.cycles[i]=Math.min(1,(o.cycles[i]||0)+n/period(s,o.team[i]))
    }
   }
   if(trading&&B.advance(s,s.time-n,report)||threshold!==null)rates=null;
   if(!online)continue;
   if(s.season)runSeason(s,n);
   s.frac+=n;
   if(s.frac>=1-1e-8){
    s.frac=Math.max(0,s.frac-Math.floor(s.frac+1e-8));
    if(active){
     const orders=s.automatic;
     for(let c=0;c<s.offices.length;c++)tickOffice(s,c);
     if(orders!==s.automatic)rates=null;
     if(s.skills[3]&&Math.floor(s.time-(s.offices[0].absent||0)+.00001)%5===0){runTech(s);rates=null}
    }
   }
  }
 }
 function settle(s,now,foreground=false){
  migrate(s);
  if(!Number.isFinite(now)||now<=s.stamp)return;
  const away=(now-s.stamp)/1000;
  // While a receipt is pending, short reloads belong to the same absence.
  // Live ticks continue paying normal income, even with the panel open.
  const billing=away>=60||(!foreground&&!!s.gift);
  const seconds=billing?Math.min(away,Math.max(0,offlineLimit-(s.gift?.seconds||0))):away;
  if(!seconds){s.stamp=now;s.gift.away+=away;return away>=60?s.gift:undefined}
  const before=s.money,auto=s.automatic;
  const report=billing&&s.business?s.gift?.inns||{}:null;
  const oldExtra=report&&B.estate(s,4)?.blocks?.extra;
  const oldLocal=report&&B.localData(s)?.total;
  // Loading, resuming, losing focus or a suspended timer are rent-only.
  s.stamp=now;advance(s,seconds,report,foreground&&away<=5);
  const change=s.money-before,gross=Math.max(0,change);
  if(billing&&gross>0){
   const e=s.gift??={away:0,seconds:0,amount:0,gross:0,cost:0,orders:0};
   if(report&&Object.keys(report).length)e.inns=report;
   if(report&&oldExtra!=null)e.towerGain=(e.towerGain||0)+B.estate(s,4).blocks.extra-oldExtra;
   if(oldLocal!=null)e.localGain=(e.localGain||0)+(B.localData(s).total-oldLocal);
   const held=Math.max(0,change);s.money-=held;
   // Titles fill the same 20-minute envelope faster. Merging pending
   // receipts never doubles a previous bonus or increases this ceiling.
   const paid=e.honorCash||0,covered=e.seconds+seconds;
   const room=(e.gross-paid+gross)*Math.max(0,offlineLimit-covered)/covered;
   const extra=Math.min(paid+held*H.bonus(s)[1]/1000,room);
   if(extra||paid){
    e.honorCash=extra;e.amount+=extra-paid;e.gross+=extra-paid
   }
   e.away+=away;e.seconds+=seconds;e.amount+=held;e.gross+=gross;e.cost+=change<0?-change:0;e.orders+=s.automatic-auto;
   if(away>=60)return e
  }
 }
 // Run only after settling the previous version's elapsed time. Retained
 // leases and orders still accrue under the terms already paid for.
 function retire(s){
  if(!s.business||s.business.retired)return 0;
  let refund=0;
  for(const [c,d] of s.business.areas.entries()){
   for(const a of d.deals)refund+=a.renovation+(a.agency?0:a.price+a.repair);
   d.deals=[];
   if(d.project&&d.project.end<=s.time)B.deliver(s,c)
  }
  s.money+=refund;s.business.retired=true;
  return refund
 }
 function collect(s){const gift=s.gift;if(!gift)return null;s.money+=gift.amount;s.gift=null;if(s.honors&&gift.amount>0)s.honors.nights++;return gift}
 // v0.32 kept only twenty receipts. Carry forward all available history once.
 function totalIncome(s){
  const previous=s.priorIncome??s.history.reduce((n,h)=>n+(Number.isFinite(h?.earned)&&h.earned>0?h.earned:0),0);
  return previous+s.earned
 }
 function peakRate(s){return Math.max(s.bestRate||0,normalRate(s))}
 // The same successful settlement pays the bonus and records one full view.
 // Bonus cash never inflates rental income.
 function collectVideo(s,gift,bonus){
  if(!gift||gift!==s.gift||gift.seconds>offlineLimit||!Number.isFinite(bonus)||bonus<=0||bonus>gift.amount||
     !Number.isFinite(s.money+gift.amount+bonus))return null;
  const base=collect(s).amount;
  s.money+=bonus;s.adViews=(s.adViews||0)+1;
  return {base,bonus,total:base+bonus}
 }
 const award=s=>canRebirth(s)?Math.min(20-s.points,4):0;
 function start(seed,now=Date.now()){
  return {version:17,company:true,curve:37,frontier:0,mapSeed:(seed>>>0)||731,seed:(seed>>>0)||731,stamp:now,city:0,money:165,earned:0,time:0,frac:0,dry:0,myth:0,automatic:0,offices:[office()],reserve:0,auto:zeros(4).map(Boolean),
   runs:0,points:0,skills:zeros(5),album:[],totalGrades:zeros(5),lifetime:0,kept:[],quiet:false,sound:true,seen:[],gift:null,history:[]}
 }
 function initial(skills,runs=0){return (165+capital(runs,0))*(skills[0]>=2?8:1)}
 function retain(s,skills){
  // The headquarters earns a single royalty per tier even with six album pages.
  const best=[];
  for(const k of s.album)if(k&&k.q>=2&&(!best[k.t]||best[k.t].power<k.power))best[k.t]=k;
  return best.filter(Boolean).sort((a,b)=>b.power-a.power).slice(0,skills[4]>=3?3:skills[4]?1:0)
 }
 function rebirth(s,skills){
  const n=award(s);
  if(!canRebirth(s)||!Array.isArray(skills)||skills.length!==5||!Array.from(skills).every(x=>Number.isInteger(x)&&x>=0&&x<=4)||sum(skills)>s.points+n||(s.points+n===20&&sum(skills)<20))return null;
  const a=start(s.seed,s.stamp);
  a.frontier=Math.min(5,frontier(s)+1);a.mapSeed=s.mapSeed??s.seed;
  a.runs=s.runs+1;a.points=s.points+n;a.skills=skills.slice();a.money=initial(skills,a.runs);
  a.priorIncome=totalIncome(s);a.adViews=s.adViews||0;a.bestRate=peakRate(s);
  a.history=[{seconds:s.time,earned:s.earned,stars:n},...s.history].slice(0,20);
  for(const k of ['totalGrades','album','lifetime','sound','quiet','seen'])a[k]=JSON.parse(JSON.stringify(s[k]));
  if(s.seals)a.seals=s.seals.slice();
  if(s.season)a.season={left:s.season.left,wait:s.season.wait.slice()};
  for(const key of ['music','musicLevel','fxLevel'])if(s[key]!==undefined)a[key]=s[key];
  H.carry(s,a);B.inherit(s,a);a.kept=retain(a,skills);
  a.auto=a.auto.map((_,i)=>!!autoLabels[i]&&!!s.auto[i]&&i<skills[3]&&(i!==3||s.frontier!==undefined));return a
 }
 function valid(s){
  const pos=v=>Number.isFinite(v)&&v>=0,whole=v=>Number.isSafeInteger(v)&&v>=0;
  const card=k=>!k||whole(k.t)&&k.t<10&&whole(k.q)&&k.q<5&&pos(k.power)&&Array.isArray(k.traits)&&k.traits.every(x=>whole(x[0])&&x[0]<tags.length&&pos(x[1]));
  const branch=(o,c)=>{
   const old=s.offices[0].earned===undefined;
   if(s.version===17&&(!pos(o.opened)||o.opened>s.time||o.absent!==undefined&&(!pos(o.absent)||o.absent>s.time-o.opened+.001)))return false;
   if(old?s.version===17||o.earned!==undefined:!pos(o.earned))return false;
   const top=maxType(s,c);
   return whole(o.level)&&o.level<=3&&(s.company?o.level===0:o.team.length<=oldCapacity(s,o))&&o.team.every(r=>whole(r)&&r<8)&&
    o.h.length<=10&&o.h.every((h,t)=>!h||t<=top&&whole(h.n)&&h.n>0&&pos(h.units)&&(h.legacyRent===undefined||modern(s)&&pos(h.legacyRent))&&whole(h.lv)&&(h.finish===undefined||whole(h.finish)&&h.finish<=h.lv)&&card(h.top)&&h.grades.length===5&&h.grades.every(whole)&&sum(h.grades)===h.n)&&
    pos(o.credit)&&(s.version===14?pos(o.work):Array.isArray(o.cycles)&&o.cycles.length===o.team.length&&o.cycles.every(v=>pos(v)&&v<=1))&&whole(o.budget)&&o.budget<=100&&Number.isInteger(o.target)&&o.target>=-1&&o.target<=top&&typeof o.on==='boolean'
  };
  try{return H.valid(s.honors)&&
   (s.season===undefined||pos(s.season.left)&&s.season.left<=seasonSeconds&&
    Array.isArray(s.season.wait)&&s.season.wait.length===cities.length&&Array.from(s.season.wait).every(x=>pos(x)&&x<=seasonInterval)&&
    (!s.season.left||s.season.wait.some(x=>Math.abs(x-s.season.left-(seasonInterval-seasonSeconds))<.00001)))&&(s.gift?.honorCash===undefined||pos(s.gift.honorCash)&&s.gift.honorCash<=s.gift.gross)&&
   s.offices.every((o,c)=>o.discovery===undefined||o.discovery===true&&c>0&&c===s.frontier&&!classic(s))&&(s.priorIncome===undefined||pos(s.priorIncome))&&(s.adViews===undefined||whole(s.adViews))&&
   (s.bestRate===undefined||pos(s.bestRate))&&(s.seals===undefined||Array.isArray(s.seals)&&s.seals.length===12&&Array.from(s.seals).every(v=>pos(v)&&Number.isInteger(v))&&pos(sum(s.seals)))&&B.valid(s)&&[14,17].includes(s.version)&&whole(s.seed)&&s.seed>0&&s.seed<=4294967295&&[s.money,s.earned,s.time,s.frac,s.stamp,s.reserve].every(pos)&&s.frac<1&&whole(s.runs)&&[s.musicLevel,s.fxLevel].every(v=>v===undefined||whole(v)&&v<=100)&&
   (s.frontier===undefined||whole(s.frontier)&&s.frontier<6&&s.frontier>=s.offices.length-1&&whole(s.mapSeed)&&s.mapSeed>0&&s.mapSeed<=4294967295)&&whole(s.points)&&s.points<=20&&s.skills.length===5&&s.skills.every(v=>whole(v)&&v<=4)&&sum(s.skills)<=s.points&&
   s.offices.length>0&&s.offices.length<=6&&whole(s.city)&&s.city<s.offices.length&&s.offices.every(branch)&&
   (s.curve===undefined||(s.curve===35||s.curve===37)&&s.company===true)&&(s.company===undefined||s.company===true&&hired(s)<=capacity(s))&&
   s.auto.length===4&&s.auto.every(v=>typeof v==='boolean')&&s.totalGrades.length===5&&s.totalGrades.every(whole)&&s.album.length<=(s.version===14?10:60)&&s.album.every((k,i)=>card(k)&&(!k||whole(k.c)&&k.c<6&&(s.version===14?k.t===i:albumId(k.c,k.t)===i)))&&s.kept.every(k=>k&&card(k))&&Array.isArray(s.seen)&&Array.isArray(s.history)&&[s.dry,s.myth,s.automatic,s.lifetime].every(whole)&&(!s.gift||s.gift.amount<=s.gift.gross+.001&&s.gift.seconds<=s.gift.away&&[s.gift.away,s.gift.seconds,s.gift.amount,s.gift.cost,s.gift.gross,s.gift.orders].every(pos))
  }catch{return false}
 }
 const make=typeof createBusiness==='function'?createBusiness:require('./business.js');
 const B=make({basePrice,boost:normalBoost,baseFactor});
 return {advice,pick,order,milestone,multiplier,capital,marginal,modern,seasonSeconds,seasonInterval,seasonReady,seasonFactor,videoReward,honors:H,totalIncome,peakRate,types,complete,canRebirth,frontier,retire,carriedRent,sealCount,sealQuote,redeemSeals,finishOffer,finish,portfolio,business:B,catalog,label,amenities,albumId,agentNeed,period,opening,promotionCost,names,rent,unlock,prices,cities,streets,ranks,pay,qual,mult,tags,trees,autoLabels,sum,owned,count,maxType,progress,migrate,capacity,baseFactor,boost,rate,local,income,price,quote,step,upgrade,improve,odds,buy,hireCost,hire,canHire,hired,slots,viewGoal,offlineLimit,transfer,promote,agentOpen,unitSpeed,workSpeed,open,assign,candidate,advance,settle,collect,collectVideo,award,start,initial,retain,rebirth,valid}
})();
if(typeof module!=='undefined')module.exports=Empire;
