// Read-only compatibility for pre-ledger saves. Never use these quotes for a new purchase.
const RentLedgerImport=(()=>{
 const E=typeof Empire!=='undefined'?Empire:require('./empire.js');
 const copy=x=>JSON.parse(JSON.stringify(x));
 const A=ok=>{if(!ok)throw Error('invalid old save')};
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
 // Pre-35 saves keep their original quotes through the current run.
 const scale=c=>16**c;
 const replayPrice=.37;
 const replay=(s,c)=>c<frontier(s)?replayPrice:1;
 const costBase=(s,c,t)=>modern(s)?market[c][t]:classic(s)?basePrice(c,t):prices[t]*scale(c)*replay(s,c);
 const rentBase=(s,c,t)=>modern(s)?yields[c][t]:classic(s)?baseRent(c,t):rent[t]*scale(c);
 const qual=['普通','优质','稀有','典藏','传世'],mult=[1,1.28,1.85,3.25,6];
 const tags=['朝南','大露台','双地铁','河景','落地窗','空中花园','步行商圈','私人泳池','日落海景','顶层阁楼','古树庭院','云端餐厅'];
 const zeros=n=>Array(n).fill(0),sum=a=>a.reduce((n,v)=>n+v,0);
 const office=(opened=0)=>({opened,earned:0,h:[],team:[],level:0,budget:30,credit:0,target:-1,cycles:[],on:true});
 const count=(s,c)=>s.offices[c]?.h.reduce((n,h)=>n+(h?.n||0),0)||0;
 const owned=s=>s.offices.reduce((n,o,c)=>n+count(s,c),0);
 const viewGoal=6,offlineLimit=20*60;
 const slots=s=>Math.max(0,s.skills[2]-1)+Number(s.skills[3]>=2);
 const capacity=s=>s.runs>0?1+slots(s)+Number(s.adViews>=viewGoal):0;
 const hired=s=>s.offices.reduce((n,o)=>n+o.team.length,0);
 const oldCapacity=(s,o)=>1+o.level+(s.skills[2]===4?3:s.skills[2]>=2?1:0);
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
 // Open cities share the same catalogue rule for every save format.
 // Historic rent counters are accounting data only.
 function maxType(s,c=0){return s.offices[c]&&catalog[c]?catalog[c].length-1:-1}
 function progress(s,c=0){return {earned:localEarned(s,c),next:Infinity}}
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
 const normalBoost=(s,c,t)=>rentBase(s,c,t)*rentFactor(s,c)*levelFactor(s,s.offices[c].h[t])*(modern(s)?multiplier(s.offices[c].h[t]?.n||0):1);
 const bonus=(s,q)=>s.skills[4]>=2&&q>=2?1.4:1;
 function kept(s,t){return s.kept.find(k=>k.t===t)}
 function inheritedUnits(s,c,t){
  const k=c===0&&kept(s,t);
  return k?k.power*bonus(s,k.q)*(s.skills[4]>=4?2:1):0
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
 function growth(n){return Math.pow(1.145,Math.min(50,n))*Math.pow(1+Math.max(0,n-50)/30,4)}
 function price(s,c,t,i=0){
  // Every city uses the same first-copy payback by tier. Repeats grow locally.
  const n=(s.offices[c].h[t]?.n||0)+i;
  if(modern(s))return Math.ceil(costBase(s,c,t)*costFactor(s)*repeat(n));
  const premium=1+(classic(s)?Math.max(0,t-1)*.19:0)+Math.min(.52,Math.max(0,n-6)*.035);
  return Math.ceil(costBase(s,c,t)*costFactor(s)*growth(n)*premium)
 }
 const hiringScale=[1,650,36000,1800000,88000000,4000000000];
 const branchPay=c=>c?Math.ceil(market[c][0]/32):1;
 const officeCost=(s,c)=>Math.ceil(1650*hiringScale[c]*12**s.offices[c].level);
 const promotionCost=(c,rank,s)=>rank>=7?Infinity:pay[rank+1]*(s&&modern(s)?branchPay(c):hiringScale[c]);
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
 function oldValid(s){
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
function fraction(n){
 A(Number.isFinite(+n)&&+n>=0);
 const [m,e=0]=String(n).split('e'),[a,b='']=m.split('.'),shift=+e-b.length;
 return [BigInt(a+b)*10n**BigInt(Math.max(shift,0)),10n**BigInt(Math.max(-shift,0))]
}

 // Materialize a new object, without mutating the input used for rollback.
 function upgrade(input){
  if(E.valid(input))return input;
  A(input&&!input.book&&oldValid(input));
  const o=migrate(copy(input));
  const c=o.offices.length-1;
  // Close out unsold contracts and outstanding projects once. Preserve any
  // premium from old leases through this cycle without allowing new orders.
  retire(o);
  if(o.business)for(const [j,d] of o.business.areas.entries()){
   if(d.project){d.project.end=o.time;B.deliver(o,j)}
  }
  const premium=o.offices.map((_,i)=>Math.max(0,normalLocal(o,i)-normalLocal({...o,business:null},i)));
  const oldPrice=price(o,c,9);
  const a=E.start(o.seed,Math.floor(o.stamp));
  a.frontier=Math.max(Math.min(o.runs,5),o.frontier||0,c);
  if(a.frontier>o.runs)a.priorFrontier=a.frontier;
 a.offices=Array.from({length:a.frontier+1},()=>E.office());
 for(const key of ['city','runs','totalGrades','lifetime','mapSeed','skills','points','automatic','honors','seals','seen','adViews','quiet','sound','auto','music','musicLevel','fxLevel','dry','myth','season'])if(o[key]!==undefined)a[key]=copy(o[key]);
 a.elapsed=Math.round(o.time*1000);a.time=a.elapsed/1000;a.frac=a.time%1;
 const card=(k,i,t)=>E.contract(a,i,t,k.q,E.gross(i,t,0,1)*5000000000n*BigInt(E.yields[i])*BigInt(10000+E.grades[k.q]+E.bands[t]));
 a.album=o.album.map(k=>k&&card(k,k.c,k.t));
 a.kept=o.kept.map(k=>card(k,k.c??0,k.t));
 a.book.carry=String(a.kept.reduce((n,k)=>n+E.gross(0,k.t,0,1)*5000000000n*100n*BigInt(10000+E.grades[k.q]+E.bands[k.t])*BigInt(a.skills[4]===4?2:1)*BigInt(a.skills[4]>=2?105:100)/100n,0n));
 for(const k of a.kept)k.weight=String(E.gross(0,k.t,0,1)*5000000000n*100n*BigInt(10000+E.grades[k.q]+E.bands[k.t]));
 a.book.honor=E.honors.bonus(a)[0];
 let p=0n,levels=0;
 for(const [i,source] of o.offices.entries()){
  const dest=a.offices[i];let sub=0n;
  for(const key of ['on','budget','team','cycles','target'])if(source[key]!==undefined)dest[key]=copy(source[key]);
  for(const [t,h] of source.h.entries())if(h){
   const amt=E.gross(i,t,0,h.n),v=E.segment(p,amt,!a.runs)*BigInt(E.yields[i]);p+=amt;
   const grade=h.grades.reduce((n,k,g)=>n+BigInt(k)*BigInt(E.grades[g]),0n);
   const lv=Math.min(8,h.lv),finish=Math.min(lv,h.finish||0);
   if(lv<h.lv||finish<(h.finish||0))levels++;
   const q=dest.h[t]={n:h.n,lv,finish,grades:[...h.grades],top:card(h.top||{q:h.grades.findLastIndex(n=>n>0)},i,t),raw:String(v),extra:String(v*grade/BigInt(h.n))};
   sub+=E.unscaled(q)
  }
  dest.subtotal=String(sub)
 }
 a.book.principal=String(p);
 const [nx,dx]=fraction(oldPrice),scale=E.due(a,c,9);
 const convert=n=>{const [v,d]=fraction(n||0);return v*dx*scale/(nx*d)};
 // Keep ordinary Huizhou starter balances; preserve late-game buying power
 // relative to the last reached city's next top-tier purchase.
 E.post(a,c===0&&o.money<=1000000?fraction(o.money)[0]*E.S/fraction(o.money)[1]:convert(o.money));
 a.book.earned=String(convert(o.earned));a.earned=E.yuan(a.book.earned);a.book.prior=String(convert(o.priorIncome??o.history.reduce((n,h)=>n+(h?.earned||0),0)));a.priorIncome=E.yuan(a.book.prior);
 a.reserve=Math.min(Number.MAX_SAFE_INTEGER,Math.floor(E.yuan(convert(o.reserve))));
 a.history=o.history.filter(Boolean).map(h=>({seconds:h.seconds||0,earned:E.yuan(convert(h.earned)),exact:String(convert(h.earned)),stars:h.stars||0}));
 for(const [i,src] of o.offices.entries()){
  const dest=a.offices[i];dest.fund=String(convert(src.credit));dest.credit=E.yuan(dest.fund);dest.revenue=String(convert(src.earned));dest.earned=E.yuan(dest.revenue)
 }

  for(const [i,extra] of premium.entries())if(extra>0){
   const d=a.offices[i],value=convert(extra)/E.globalX(a);
   d.inherited=String(value);d.subtotal=String(BigInt(d.subtotal)+value)
  }
  if(o.gift&&o.gift.amount>0){
   const g=o.gift,v=convert(g.amount),bonus=convert(Math.min(g.honorCash||0,g.amount));
   if(v>0n&&g.seconds>0){
    a.gift={away:g.away,seconds:Math.min(g.seconds,1200),raw:String(v-bonus),value:String(v),
     gross:E.yuan(v),amount:E.yuan(v),honorCash:E.yuan(bonus),cost:0,orders:g.orders}
   }else if(v>0n)E.post(a,E.cash(a)+v)
  }
  if(E.owned(a)===0&&E.rateX(a)===0n&&!a.gift&&E.cash(a)<E.due(a,0,0)){
   if(a.runs){E.post(a,0n);a.starter=true}
   else E.post(a,165n*E.S)
  }
  a.book.peak=String(convert(o.bestRate));E.markPeak(a);A(E.valid(a));return a
 }
 return {upgrade}
})();
if(typeof module!=='undefined')module.exports=RentLedgerImport;
