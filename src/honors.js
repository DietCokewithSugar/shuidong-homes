// Stable IDs belong to the save. Display names, rewards and art can change independently.
const Honors=(()=>{
 const list=[],city=['惠州','成都','北京','上海','曼哈顿','马尔代夫'];
 const effects=['房租','离线奖励','中介提速'];
 const grades=['普通','优质','稀有','典藏','传世'];
 // Percentage points in tenths. Collecting the entire book is bounded, without a silent cap.
 const groups=[
  ['homes','home','累计买入','套房',[1,10,50,200,1000,5000],'初来乍到|钥匙一串|手里有点房|邻居都是我|千户人家|半城房契'],
  ['earned','coin','累计收租','元',[1e3,1e6,1e9,1e12,1e15,1e18],'第一桶金|百万进账|数钱手酸|钱包超载|金库搬家|零钱盖城'],
  ['peak','rent','最高秒租达到','元',[10,1000,1e5,1e7,1e10,1e13],'叮咚到账|金算盘|日进斗金|秒租大户|金雨不停|秒租神话'],
  ['plan','album','收集','种房型',[3,8,15,25,45,60],'样板间|选房行家|看楼达人|户型百科|环球买家|地球是我的'],
  ['rare','spark','买到稀有及以上房产','套',[1,10,50,150,500,1500],'眼光不错|慧眼识珠|寻宝房东|捡漏专家|好房猎手|珍品满仓'],
  ['gem','crown','买到传世房产','套',[1,3,10,30,66,100],'金光一闪|三把金钥匙|传世藏家|金屋满街|金光常客|百宝楼主'],
  ['redo','hammer','累计翻新','次',[1,5,20,60,200,600],'敲下第一锤|旧屋新颜|金牌工头|整街翻新|城市焕新师|巧手筑城'],
  ['deco','wealth','累计精装','次',[1,3,12,36,100,300],'精装开张|软装高手|样板街区|匠心房东|豪宅设计师|点石成金'],
  ['agent','agents','中介累计买入','套房',[1,5,25,80,250,1000],'有人帮忙|掌柜下班|团队开张|甩手掌柜|全靠打工人|房子自己长'],
  ['runs','talents','完成重生','次',[1,2,3,5,10,20],'从头再来|熟门熟路|三世房东|轻车熟路|重生专业户|生生不息']
 ];
 const units=n=>n>=1e16?n/1e16+'亿亿':n>=1e12?n/1e12+'万亿':n>=1e8?n/1e8+'亿':n>=1e4?n/1e4+'万':String(n);
 function add(id,kind,title,icon,rank,metric,goal,desc,effect,hint=''){
  const points=([1,2,3,4,5][rank])*[1,3,2][effect];
  list.push({id,kind,title,icon,rank,metric,goal,desc,effect,points,hint,
   reward:effects[effect]+' +'+points/10+'%'})
 }
 for(const [i,[metric,icon,intro,unit,goals,names]] of groups.entries()){
  goals.forEach((n,j)=>add(metric+(j+1),'growth',names.split('|')[j],icon,[0,1,1,2,3,4][j],
   metric,n,intro+' '+units(n)+' '+unit,(i+j+1)%3))
 }
 const secrets=[
  ['start','一锤定音','hammer','renovated',1,'把毛坯房翻新到 3 级','在最便宜的房子上多花点心思'],
  ['crew','创业搭子','agents','crew',3,'同一轮雇满 3 名中介','三个帮手凑一桌'],
  ['ceo','总裁给我打工','manage','boss',1,'把一名中介升到总裁','让实习生一路升职'],
  ['press','包下一栋楼','key','stack',50,'在同城持有同一房型 50 套','把同一串钥匙挂满'],
  ['seal','东江摄影师','album','seals',1,'在惠州拍下第一处风景','到惠州街头按下快门'],
  ['gallery','风景全收下','album','seals',12,'集齐惠州 12 枚金印','把整座城装进相册'],
  ['sleep','睡到自然醒','clock','nights',5,'领取 5 次离线租金','离开一会儿，回来收租'],
  ['roll','五色房契','spark','colors',5,'买齐五种品质的房产','五种颜色，缺一不可'],
  ['tea','熊猫请喝茶','city','tea',1,'把成都熊猫茶馆精装一次','给爱喝茶的熊猫换个新家'],
  ['lane','胡同串门','home','lane',1,'同时持有北京两进和三进院落','在北京找两处带院子的家'],
  ['bag','包治百病','gift','bag',1,'集齐上海驴牌、香奶奶和古吃三家店','沿着上海的橱窗走三家'],
  ['isle','今天不上班','collect','isle',1,'买下曼哈顿熬夜投行和马尔代夫滑梯别墅','昨夜在投行，今天滑进海里']
 ];
 secrets.forEach(([id,title,icon,key,n,desc,hint],i)=>add('x_'+id,'hidden',title,icon,i===5||i===11?4:i%2?3:2,key,n,desc,i%3,hint));
 ['水东街街长','火锅店股东','胡同大管家','外滩包租王','摩天楼之主','海岛大亨'].forEach((title,c)=>
  add('city'+c,'city',title,'city',c===5?4:3,'city'+c,10,'集齐'+city[c]+' 10 种房型',c%3));
 const G=typeof Garage!=='undefined'?Garage:require('./garage.js');
 G.titles.forEach((title,i)=>add('cars'+i,'garage',title,'car',i===6?4:3,'cars'+i,G.goals[i],
  '累计点亮 '+G.goals[i]+' 款不同的车',i%3));
 const byId=new Map(list.map(h=>[h.id,h]));
 const tapIds=['homes1','homes4','earned2','earned4','peak2','plan6','rare1','gem1','redo1','deco1','agent1','runs1','x_seal','x_ceo','city0','city1','city2','city3','city4','city5'];
 const tap=list.filter(h=>tapIds.includes(h.id));
 const cache=new WeakMap(),zero=Object.freeze([0,0,0]);
 function bonus(s){
  const h=s.honors;if(!h)return zero;
  let entry=cache.get(h);
  if(!entry||entry.count!==h.got.length){
   const amounts=[0,0,0];
   for(const id of new Set(h.got)){
    const item=byId.get(id);if(item)amounts[item.effect]+=item.points
   }
   entry={count:h.got.length,amounts:Object.freeze(amounts)};cache.set(h,entry)
  }
  return entry.amounts
 }
 const fields=['renovations','decorations','orders','nights'];
 function valid(h){
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  return h===undefined||!!h&&h.v===1&&Array.isArray(h.got)&&h.got.length<=list.length&&
   new Set(h.got).size===h.got.length&&h.got.every(id=>byId.has(id))&&
   (h.wear===''||h.got.includes(h.wear))&&count(h.face)&&h.face<8&&fields.every(k=>count(h[k]))
 }
 function stats(s,E){
  const a=s.album,os=s.offices,hs=os.flatMap(o=>o.h.filter(Boolean)),h=s.honors;
  const m={homes:s.lifetime,earned:E.totalIncome(s),peak:E.peakRate(s),plan:a.filter(Boolean).length,
   rare:E.sum(s.totalGrades.slice(2)),gem:s.totalGrades[4],runs:s.runs,
   redo:h.renovations+E.sum(hs.map(x=>x.lv)),deco:h.decorations+E.sum(hs.map(x=>x.finish||0)),
   agent:h.orders+s.automatic,nights:h.nights,renovated:+(os[0].h[0]?.lv>=3),
   crew:E.sum(os.map(o=>o.team.length)),boss:+os.some(o=>o.team.includes(7)),
   stack:Math.max(0,...hs.map(x=>x.n)),seals:E.sealCount(s),colors:s.totalGrades.filter(Boolean).length,
   tea:+!!os[1]?.h[3]?.finish,lane:+!!(os[2]?.h[6]&&os[2]?.h[7]),bag:+!!(a[34]&&a[35]&&a[36]),isle:+!!(a[44]&&a[54])};
  city.forEach((_,i)=>m['city'+i]=a.slice(10*i,10*i+10).filter(Boolean).length);
  G.titles.forEach((_,i)=>m['cars'+i]=G.count(s));
  return m
 }
 // Run after settlement, before saving. Existing receipts never earn a retroactive bonus.
 function refresh(s,E){
  const h=s.honors??={v:1,got:[],wear:'',face:0,renovations:0,decorations:0,orders:0,nights:0};
  const m=stats(s,E),found=new Set(h.got),added=[];
  for(const a of list)if(!found.has(a.id)&&m[a.metric]>=a.goal){
   // Display values can round up to the goal. Break ties on the ledger
   // before permanently unlocking an income or regular (non-seasonal) peak.
   if(m[a.metric]===a.goal&&a.metric==='earned'&&
    BigInt(s.book.earned)+BigInt(s.book.prior)<BigInt(a.goal)*E.S)continue;
   if(m[a.metric]===a.goal&&a.metric==='peak'&&
    BigInt(s.book.peak)<BigInt(a.goal)*E.S&&E.normalX(s)<BigInt(a.goal)*E.S)continue;
   h.got.push(a.id);added.push(a)
  }
  if(added.length&&h.got.length===added.length)h.wear=added[0].id;
  return added
 }
 function carry(s,next){
  if(!s.honors)return;
  const h=s.honors;
  next.honors={...h,got:h.got.slice(),orders:h.orders+s.automatic};
  for(const o of s.offices)for(const b of o.h)if(b){
   next.honors.renovations+=b.lv;next.honors.decorations+=b.finish||0
  }
 }
 function wear(s,id){
  if(!s.honors||id!==''&&!s.honors.got.includes(id))return false;
  s.honors.wear=id;return true
 }
 return {list,byId,effects,grades,bonus,valid,stats,refresh,carry,wear,tap,units}
})();
if(typeof module!=='undefined')module.exports=Honors;
