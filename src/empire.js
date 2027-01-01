// Incremental mode. Every money change, including offline rent, goes through this module.
const Empire=(()=>{
 const G=typeof Garage!=='undefined'?Garage:require('./garage.js');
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
 const cities=['惠州','成都','北京','上海','曼哈顿','马尔代夫'],streets=['水东街','玉林路','五道营','滨江大道','第五大道','珊瑚湾'];
 const ranks=['实习生','初级经纪人','中级经纪人','高级经纪人','门店经理','区域总监','副总裁','总裁'];
 const pay=[220,850,3800,19000,137000,1600000,21000000,240000000];
 const periods=[300,240,180,140,100,70,40,20],agentNeed=[3,8,10,12,15,18];
 const qual=['普通','优质','稀有','典藏','传世'],mult=[1,1.02,1.04,1.07,1.1];
 const tags=['朝南','大露台','双地铁','河景','落地窗','空中花园','步行商圈','私人泳池','日落海景','顶层阁楼','古树庭院','云端餐厅'];
 const amenities=[tags,
  ['红油秘方','竹林雅座','祖传蘸碟','半夜排队','免费加辣','露天坝坝','夜市摊王','锅底飘香','街坊回头客','掌勺高手','熊猫同款','一口上头'],
  ['朝南','石榴树','双地铁','老街口','门墩成对','葡萄架','胡同口','青砖影壁','古槐纳凉','鸽哨绕梁','枣树庭院','雕花门楼'],
  ['梧桐树下','私享露台','双地铁','外滩江景','落地橱窗','屋顶花园','限量首发','明星同款','独家定制','转角旺铺','老洋房','永不打折'],
  ['挑高大堂','顶层露台','地铁直达','河畔夜景','通透幕墙','空中花园','名企入驻','咖啡无限','电梯直达','弹性打卡','公园全景','云端餐厅'],
  ['白沙私滩','玻璃栈道','水飞接送','果冻海','星空浴缸','珊瑚花园','海豚常客','私人泳池','日落海景','浮潜天堂','椰林吊床','漂浮早餐']];
 const trees=[
  ['财富','wealth',['全城租金 +10%','免费首套租金 ×5','翻新省 20%','全城租金再加 20%']],
  ['猎房','hunt',['买房省 5%','稀有率提高','15 套稀有保底','买房再省 5%']],
  ['管理','manage',['中介加速 20%','名额 +1','名额 +1','名额 +1 · 再加速 30%']],
  ['科技','tech',['自动翻新','名额 +1','自动晋升','自动精装']],
  ['收藏','collect',['带入 1 套','稀有收藏加租','带入 3 套','带入租金翻倍']]
 ];
 const autoLabels=['翻新',null,'晋升','精装'],zeros=n=>Array(n).fill(0),sum=a=>a.reduce((x,y)=>x+y,0);
 const office=(opened=0)=>({opened,earned:0,revenue:'0',h:[],team:[],level:0,budget:30,credit:0,fund:'0',target:-1,cycles:[],on:true});
 const count=(s,c)=>s.offices[c]?.h.reduce((n,h)=>n+(h?.n||0),0)||0;
 const owned=s=>s.offices.reduce((n,o,c)=>n+count(s,c),0);
 const viewGoal=6,offlineLimit=20*60;
 const slots=s=>Math.max(0,s.skills[2]-1)+Number(s.skills[3]>=2);
 const capacity=s=>s.runs>0?1+slots(s)+Number(s.adViews>=viewGoal):0;
 const hired=s=>s.offices.reduce((n,o)=>n+o.team.length,0);
 const modern=s=>s.curve===39,frontier=s=>s.frontier,albumId=(c,t)=>10*c+t;
 const maxType=(s,c=0)=>s.offices[c]?9:-1;
 const prices=[32,180,980,5200,30000,180000,1200000,9000000,90000000,1000000000];
 const grades=[0,200,400,700,1000],bands=[0,40,80,120,160,200,250,300,350,400];
 const yields=[100,130,170,225,300,400], scales=[1,3,9,27,81,243];
 const steps=[5,10,25,50,100,200,500,1000],step=l=>steps[l]??Infinity;
 const milestone=n=>{const m=steps.find(x=>x>n);return m&&[m]};
 // All posted amounts are integers. JSON contains decimal strings. The numeric
 // mirrors feed compact labels only. One price tick is 1/2000 yuan.
 const Q=2000n,R=10n**12n,S=Q*R*100n*10000n*10n**12n*10n**6n,unit=S/Q;
 const low=(a,b)=>a<b?a:b,high=(a,b)=>a>b?a:b;
 const yuan=x=>Number(dec(x)),cash=s=>BigInt(s.book.cash);
 const dec=x=>{const v=BigInt(x);if(v<0n)return "-"+dec(-v);const p=v%S;return String(v/S)+(p?'.'+String(p*5n).padStart(String(S*5n).length-1,'0').replace(/0+$/,''):'')};
 function post(s,x){if(x<0n)throw Error('insufficient balance');s.book.cash=String(x);s.money=yuan(x)}
 const spend=(s,x)=>{if(x<0n||x>cash(s))return false;post(s,cash(s)-x);return true};
 const rb=r=>1000+200*Math.min(r,5)+100*Math.min(15,Math.max(0,r-5))+50*Math.min(30,Math.max(0,r-20))+20*Math.min(50,Math.max(0,r-50));
 const sealCount=s=>s.seals?.filter(Boolean).length||0;
 function baseX(s){
  return BigInt(rb(s.runs))*BigInt(1000+(s.skills[0]>=1?100:0)+(s.skills[0]>=4?200:0))*
   BigInt(1000+10*sealCount(s))*BigInt(1000+s.book.honor)*1000000n
 }
 const globalX=s=>baseX(s)*BigInt(100+(G.active(s)?.rent||0))/100n;
 const baseFactor=s=>Number(globalX(s))/1e18;
 const discount=s=>s.skills[1]>=4?90n:s.skills[1]>=1?95n:100n;
 const base=(c,t)=>BigInt(scales[c]*prices[t])*100n;
 const gross=(c,t,k,n)=>base(c,t)*BigInt(n)*(39n+2n*BigInt(k)+BigInt(n))/2n;
 const qty=(s,c,t)=>s.offices[c].h[t]?.n||0;
 const due=(s,c,t,n=1)=>gross(c,t,qty(s,c,t),n)*discount(s)/100n*unit;
 const quote=(s,c,t,n=1)=>yuan(due(s,c,t,n));
 const price=(s,c,t,i=0)=>yuan(base(c,t)*(20n+BigInt(qty(s,c,t))+BigInt(i))*discount(s)/100n*unit);
 function maxBuy(s,c,t,budget=cash(s)){
  const k=qty(s,c,t),limit=Number.MAX_SAFE_INTEGER-s.lifetime;
  const value=budget/(base(c,t)*discount(s)/100n*unit);
  return fit(k,value,limit)
 }
 function fit(k,value,limit){
  const a=k+19.5;
  let n=Math.min(limit,Math.floor(2*Number(value)/(Math.sqrt(a*a+2*Number(value))+a)));
  const total=j=>BigInt(j)*(39n+2n*BigInt(k)+BigInt(j))/2n;
  while(n>0&&total(n)>value)n--;
  while(n<limit&&total(n+1)<=value)n++;
  return n
 }
 // Marginal tranches apply only to new principal. Old contracts keep
 // their original earning power. Splitting an order cannot reset the curve.
 const curve=[[50000n*Q,31250000000n],[15000000n*Q,15000000000n],[10n**12n*Q,5000000000n],[10n**13n*Q,3500000000n],[10n**14n*Q,2500000000n],[10n**15n*Q,1750000000n]];
 function bracket(p,newbie=false){
  for(const a of curve)if(p<a[0]){
   if(!newbie&&a===curve[0])return p<10000n*Q?[10000n*Q,a[1]]:[1000000n*Q,15000000000n];
   if(!newbie&&a===curve[1])return p<1000000n*Q?[1000000n*Q,15000000000n]:curve[2];
   return a
  }
  let end=10n**16n*Q,r=1225000000n;
  while(p>=end){end*=10n;r=high(1n,r*7n/10n)}
  return [end,r]
 }
 function segment(p,cost,newbie=false){
  let raw=0n;
  while(cost){const [end,r]=bracket(p,newbie),v=low(cost,end-p);raw+=v*r;p+=v;cost-=v}
  return raw
 }
 const bonus=h=>Math.min(600,(h?.lv||0)*50+(h?.finish||0)*25);
 const unscaled=h=>h?BigInt(h.raw)*BigInt(10000+bands[h.top.t]+bonus(h))+BigInt(h.extra)+BigInt(h.welcome||0):0n;
 const kept=(s,t)=>s.kept.find(h=>h.t===t);
 const carry=(s,t)=>low(BigInt(kept(s,t)?.weight||0),gross(0,t,0,1)*5000000000n*100n*BigInt(10000+bands[t]+1000))*BigInt(s.skills[4]===4?2:1)*BigInt(s.skills[4]>=2?105:100)/100n;
 // Only active contracts qualify for special rent. The ledger always keeps
 // the original basis, so changing cars can never compound the multiplier.
 const special=(s,t,h)=>t<5?G.perk(s,4)||((h?.finish||0)>0?G.perk(s,5):0):(h?.finish||0)>0?G.perk(s,5):0;
 const tuned=(s,t,h,w)=>w*BigInt(100+special(s,t,h))/100n;
 const typeX=(s,c,t)=>tuned(s,t,s.offices[c].h[t],unscaled(s.offices[c].h[t]))+(!c?carry(s,t):0n);
 function localX(s,c){
  const o=s.offices[c];let x=BigInt(o.subtotal||0)+(c===0?BigInt(s.book.carry):0n);
  if(G.active(s)?.skill>=4)o.h.forEach((h,t)=>{if(h)x+=unscaled(h)*BigInt(special(s,t,h))/100n});
  return x
 }
 const principalX=s=>s.offices.reduce((n,o,c)=>n+localX(s,c),0n);
 const normalX=s=>s.starter?0n:principalX(s)*globalX(s);
 const rateX=s=>normalX(s)*BigInt(seasonFactor(s));
 const income=(s,c,t)=>s.starter?0:yuan(typeX(s,c,t)*globalX(s)*BigInt(seasonFactor(s)));
 const carriedRent=(s,t)=>s.starter?0:yuan(carry(s,t)*globalX(s)*BigInt(seasonFactor(s)));
 const local=(s,c)=>s.starter?0:yuan(localX(s,c)*globalX(s)*BigInt(seasonFactor(s)));
 const rate=s=>yuan(rateX(s));
 const peakRate=s=>yuan(high(BigInt(s.book.peak),normalX(s)));
 const totalIncome=s=>yuan(BigInt(s.book.prior)+BigInt(s.book.earned));
 // Pre-season marginal income, in the same ledger units as normalX. Never roll a deed here.
 function marginalNormalX(s,c,t,n=1){
  const raw=segment(BigInt(s.book.principal),gross(c,t,qty(s,c,t),n),!s.runs);
  return tuned(s,t,s.offices[c].h[t],raw*BigInt(yields[c])*BigInt(10000+bands[t]+bonus(s.offices[c].h[t])))*globalX(s)
 }
 function marginal(s,c,t,n=1){
  return yuan(marginalNormalX(s,c,t,n)*BigInt(seasonFactor(s)))
 }
 const boost=(s,c,t)=>marginal(s,c,t);
 function portfolio(s,c){
  const regular=c==null?owned(s):count(s,c),kept=c==null||c===0?s.kept.length:0;
  return {regular,kept,developed:0,total:regular+kept}
 }
 const seasonSeconds=300,seasonInterval=1800;
 const seasonFactor=s=>s.season?.left>0?2:1;
 const seasonReady=(s,c=s.city)=>types(s,c)>=5&&seasonFactor(s)===1&&!(s.season?.wait[c]>0);
 function videoReward(s,kind,c,ticket,now=Date.now()){
  if(c!==s.city||!s.offices[c]||!Number.isSafeInteger((s.adViews||0)+1))return false;
  if(kind==='season'){
   if(!seasonReady(s,c))return false;
   const wait=s.season?.wait.slice()||zeros(cities.length);
   wait[c]=seasonInterval;
   s.season={left:seasonSeconds,wait}
  }else if(kind==='keys'){
   if(!G.daily(s,true,now))return false
  }else if(kind==='refreshKeys'){
   if(!G.refreshJobs(s,ticket,now,'ad'))return false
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
 const odds=s=>!s.lifetime?[10000,0,0,0,0]:s.skills[1]>=2?[6250,2400,1000,300,50]:[6500,2400,800,250,50];
 // A seeded quality stream independent of order boundaries. Totals for complete
 // cycles use the weighted arithmetic series, including the price slope.
 const streamCache=new Map(),D=10000;
 function stream(s){
  const id=s.seed+'-'+s.skills[1];
  if(streamCache.has(id))return streamCache.get(id);
  const q=new Uint8Array(D),tot=zeros(5),indices=zeros(5),lucky=s.skills[1]>=2;
  let x=s.seed>>>0,dry=0,myth=0;
  for(let i=0;i<D;i++){
   x^=x<<13;x^=x>>>17;x^=x<<5;const u=(x>>>0)%10000;
   let g=u<50?4:u<(lucky?350:300)?3:u<(lucky?1350:1100)?2:u<(lucky?3750:3500)?1:0;
   if(++dry>=(s.skills[1]>=3?15:30)||i===D-1)g=Math.max(g,2);
   if(++myth>=220||i===D-1)g=4;
   if(g>=2)dry=0;if(g===4)myth=0;
   q[i]=g;tot[g]++;indices[g]+=i
  }
  if(streamCache.size>=24)streamCache.delete(streamCache.keys().next().value);
  const a={q,tot,indices};streamCache.set(id,a);return a
 }
 function contract(s,c,t,q,weight){
  const traits=q>1?[[((s.seed>>>0)+s.lifetime+t)%12,grades[q]/100]]:[];
  return {c,t,q,traits,power:mult[q],weight:String(weight)}
 }
 // Redeem a single first-tier home in the newly opened city. No cash
 // is posted, even transiently, and only this command can waive the cost.
 const freeKey=Symbol('first home');
 function claimStarter(s){
  if(!s.starter||!s.runs||s.gift||owned(s)||cash(s)!==0n)return null;
  s.city=s.frontier;delete s.starter;
  return buy(s,s.city,0,1,freeKey)
 }
 function buy(s,c,t,n=1,key){
  if(s.starter)return null;
  if(!s.offices[c]||!Number.isInteger(t)||t<0||t>9||!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(n+s.lifetime))return null;
  const free=key===freeKey,cost=free?0n:due(s,c,t,n);
  if(!spend(s,cost))return null;
  const o=s.offices[c],h=o.h[t]??={n:0,raw:'0',extra:'0',lv:0,finish:0,grades:zeros(5)};
  const old=h.n?unscaled(h):0n,gen=stream(s),start=s.lifetime,scale=base(c,t),cy=BigInt(yields[c]);
  const before=BigInt(s.book.principal),add=gross(c,t,h.n,n);
  let p=before,raw=0n,extra=0n,best=-1,bestWeight=0n;
  function note(q,v,num=1,largest=v){
   if(!num)return;
   const value=v*cy;
   raw+=value;extra+=value*BigInt(grades[q]);h.grades[q]+=num;s.totalGrades[q]+=num;
   if(q>=best){
    const w=largest*cy*BigInt(10000+bands[t]+grades[q]);
    if(q>best||w>bestWeight){best=q;bestWeight=w}
   }
   if(q>=2)s.dry=0;else s.dry+=num;
   if(q===4)s.myth=0;else s.myth+=num
  }
  for(let i=0;i<n;){
   const idx=(start+i)%D,a=20n+BigInt(h.n+i);
   if(!idx&&start+i&&n-i>=D){
    const [end,r]=bracket(p,!s.runs),blocks=Math.floor(fit(h.n+i,(end-p)/scale,n-i)/D);
    if(blocks){
     const b=BigInt(blocks),len=BigInt(D);
     for(let q=0;q<5;q++)if(gen.tot[q]){
      const v=BigInt(gen.tot[q])*(a*b+len*b*(b-1n)/2n)+BigInt(gen.indices[q])*b;
      note(q,scale*v*r,blocks*gen.tot[q],scale*(a+(b-1n)*len+BigInt(gen.q.lastIndexOf(q)))*r)
     }
     s.dry=s.myth=0;p+=gross(c,t,h.n+i,blocks*D);i+=blocks*D;continue
    }
   }
   const cost0=scale*a;
   let grade=start+i?gen.q[idx]:0;
   if(s.dry+1>=(s.skills[1]>=3?15:30))grade=Math.max(2,grade);
   if(s.myth+1>=220)grade=4;
   note(grade,segment(p,cost0,!s.runs));p+=cost0;i++
  }
  if(p!==before+add)throw Error('unbalanced order');
  s.book.principal=String(p);s.lifetime+=n;h.n+=n;
  h.raw=String(BigInt(h.raw)+raw);h.extra=String(BigInt(h.extra)+extra);
  const a=contract(s,c,t,best,bestWeight),id=albumId(c,t),prev=s.album[id];
  function better(x,y){return !y||x.q>y.q||x.q===y.q&&BigInt(x.weight)>BigInt(y.weight)}
  if(better(a,h.top))h.top=a;
  if(better(a,prev))s.album[id]=a;
  if(free&&s.skills[0]>=2)h.welcome=String(unscaled(h)*4n);
  const delta=unscaled(h)-old;o.subtotal=String(BigInt(o.subtotal||0)+delta);
  const gain=yuan(tuned(s,t,h,delta)*globalX(s)*BigInt(seasonFactor(s)));
  const awarded=G.credit(s),dailyKeys=G.progress(s,'homes',n,Date.now(),id);
  return {awarded,dailyKeys,best:{...a,gain,record:!!prev&&better(a,prev)},gain,n,cost:yuan(cost),paid:String(cost),achieved:1}
 }
 function work(s,c,t,f=false){
  const h=s.offices[c]?.h[t],stage=(f?h?.finish:h?.lv)||0;
  const raw=BigInt(h?.raw||0)*BigInt(f?25:50);
  const firstFit=f&&!h?.finish&&G.perk(s,5);
  const delta=(tuned(s,t,firstFit?{finish:1}:h,raw)+(firstFit?unscaled(h)*BigInt(firstFit)/100n:0n))*globalX(s);
  const fee=raw*baseX(s)*BigInt(f?70:s.skills[0]>=3?72:90)*BigInt(100-G.perk(s,f?2:0))/100n;
  return {need:step(stage),stage:stage+1,cost:yuan(fee),fee:String(fee),gain:yuan(delta*BigInt(seasonFactor(s)))}
 }
 const upgrade=(s,c,t)=>work(s,c,t),finishOffer=(s,c,t)=>{
  const h=s.offices[c]?.h[t];return h&&h.finish<h.lv?work(s,c,t,true):null
 };
 function apply(s,c,t,f){
  const o=s.offices[c],h=o?.h[t],w=f?finishOffer(s,c,t):upgrade(s,c,t);
  if(!h||!w||(!f&&h.n<w.need)||!spend(s,BigInt(w.fee)))return false;
  const old=unscaled(h);if(f)h.finish++;else h.lv++;
  o.subtotal=String(BigInt(o.subtotal)+unscaled(h)-old);G.credit(s);G.progress(s,'upgrades',1);return true
 }
 const improve=(s,c,t)=>apply(s,c,t,false),finish=(s,c,t)=>apply(s,c,t,true);
 const agentOpen=(s,c=s.city)=>s.runs>0&&!!s.offices[c]&&(s.offices[c].team.length>0||count(s,c)>=agentNeed[c]);
 const canHire=(s,c)=>agentOpen(s,c)&&hired(s)<capacity(s);
 const hireCost=(s,c)=>Math.ceil(pay[0]*scales[c]*2**s.offices[c].team.length);
 const promotionCost=(c,r)=>r>=7?Infinity:pay[r+1]*scales[c];
 function hire(s,c){
  const o=s.offices[c];if(!canHire(s,c)||!spend(s,BigInt(hireCost(s,c))*S))return false;
  o.team.push(0);o.cycles.push(0);return true
 }
 function promote(s,c,i){
  const o=s.offices[c],r=o?.team[i];if(!(r>=0&&r<7)||!spend(s,BigInt(promotionCost(c,r))*S))return false;
  o.team[i]++;return true
 }
 const period=(s,r)=>r===7?20:20+Math.ceil((periods[r]-20)/(1+(s.skills[2]>=4?.5:s.skills[2]?0.2:0)+(H.bonus(s)[2]+10*G.perk(s,3))/1000));
 function transfer(s,from,i,to){
  const src=s.offices[from],dest=s.offices[to];
  if(from===to||!Number.isInteger(i)||!Number.isInteger(from)||!Number.isInteger(to)||
     !src||!agentOpen(s,to)||i<0||i>=src.team.length)return false;
  dest.team.push(src.team.splice(i,1)[0]);
  dest.cycles.push(src.cycles.splice(i,1)[0]);
  return true
 }
 const types=(s,c=s.offices.length-1)=>s.offices[c]?.h.filter(h=>h?.n).length||0;
 const complete=(s,c=s.offices.length-1)=>types(s,c)===catalog[c]?.length;
 const canRebirth=s=>!s.gift&&s.offices.length===frontier(s)+1&&complete(s);
 function opening(s,c=s.offices.length){
  if(c>=cities.length||c!==s.offices.length)return null;
  return {need:10,earned:types(s),rebirth:c>frontier(s),ready:c<=frontier(s)&&complete(s)}
 }
 function open(s,c){return !!s.offices[c]}
 function assign(s,c,{target,budget,on,reserve}){
  const o=s.offices[c];
  if(!o||!Number.isInteger(target)||target< -2||target>9||!Number.isInteger(budget)||budget<0||budget>100||!Number.isSafeInteger(reserve)||reserve<0||typeof on!=='boolean')return false;
  if(o.budget!==budget||o.target!==target){o.fund='0';o.credit=0}
  Object.assign(o,{target,budget,on});s.reserve=reserve;return true
 }
 function pick(s,c,money,rank=7,n=1,broker=false){
  let best=null;
  for(let t=0;t<10;t++){
   const k=n===0?Math.max(1,maxBuy(s,c,t)):n,cost=quote(s,c,t,k);
   if(cost>money)continue;
   const gain=marginal(s,c,t,k),score=broker?gain/cost:gain/cost**.4;
   if(!best||score>best.score||score===best.score&&cost>best.cost)best={c,t,n:k,cost,gain,score}
  }
  return best
 }
 function advice(s,c,n=1){
  let a=pick(s,c,s.money,7,n);
  for(let t=0;t<10;t++){
   const h=s.offices[c].h[t];if(!h)continue;
   const u=h.n>=step(h.lv),q=u?upgrade(s,c,t):finishOffer(s,c,t);
   if(!q||q.cost>s.money)continue;
   const score=q.gain/q.cost**.4;
   if(!a||score>a.score)a={...q,t,c,work:u?'翻新':'精装',score}
  }
  return a
 }
 const candidate=(s,c)=>pick(s,c,s.money)?.t??0;
 function order(s,c,i){
  const o=s.offices[c],fund=low(cash(s)-BigInt(s.reserve)*S,BigInt(o.fund));
  if(fund<=0n)return null;
  if(o.target>=0)return due(s,c,o.target)<=fund?{c,t:o.target}:null;
  const last=s.offices.length-1;
  let best=null;
  const cities=o.target===-2?[last]:o.team[i]>=6?s.offices.map((_,j)=>j):[c];
  for(const j of cities){
   if(j!==c&&!s.offices[j].on)continue;
   const offer=pick(s,j,yuan(fund),7,1,true);
   if(offer&&due(s,j,offer.t)<=fund&&(!best||offer.score>best.score))best=offer
  }
  return best
 }
 function automate(s){
  for(const [c,o] of s.offices.entries()){
   if(!o.on||!o.budget)continue;
   for(let i=0;i<o.team.length;i++){
    if(o.cycles[i]<1-1e-9)continue;
    const a=order(s,c,i);if(!a)continue;
    const v=buy(s,a.c,a.t);if(!v)continue;
    o.fund=String(BigInt(o.fund)-BigInt(v.paid));o.credit=yuan(o.fund);o.cycles[i]=0;s.automatic++
   }
  }
  if(!s.skills[3]||s.elapsed%5000!==0)return;
  const ok=x=>x<=cash(s)-BigInt(s.reserve)*S&&x*100n<=cash(s)*35n;
  for(const [c,o] of s.offices.entries()){
   if(s.auto[0]||s.auto[3])for(const [t,h] of o.h.entries()){
    if(!h)continue;
    if(s.auto[0]&&h.n>=step(h.lv)&&ok(BigInt(upgrade(s,c,t).fee)))improve(s,c,t);
    if(s.auto[3]&&s.skills[3]>=4&&h.finish<h.lv&&ok(BigInt(finishOffer(s,c,t).fee)))finish(s,c,t)
   }
   if(s.auto[2]&&s.skills[3]>=3)o.team.forEach((r,i)=>{if(r<7&&ok(BigInt(promotionCost(c,r))*S))promote(s,c,i)})
  }
 }
 function markPeak(s){
  s.book.peak=String(high(BigInt(s.book.peak),normalX(s)));s.bestRate=yuan(s.book.peak)
 }
 function advanceMs(s,ms,live){
  const active=live&&(s.auto.some(Boolean)||hired(s)>0);
  let gross=0n;
  while(ms>0){
   let dt=active?Math.min(ms,1000-s.elapsed%1000):ms;
   if(live&&s.season?.left>0)dt=Math.min(dt,Math.max(1,Math.round(s.season.left*1000)));
   const factor=globalX(s)*BigInt(live?seasonFactor(s):1)*BigInt(dt)/1000n;
   let rent=0n;
   for(const [c,o] of s.offices.entries()){
    const v=localX(s,c)*factor;rent+=v;
    o.revenue=String(BigInt(o.revenue)+v);o.earned=yuan(o.revenue);
    if(active&&o.on&&o.budget&&o.team.length){
     o.fund=String(BigInt(o.fund)+v*BigInt(o.budget)/100n);o.credit=yuan(o.fund);
     o.team.forEach((r,i)=>o.cycles[i]=Math.min(1,o.cycles[i]+dt/1000/period(s,r)))
    }
   }
   ms-=dt;s.elapsed+=dt;s.time=s.elapsed/1000;s.frac=(s.elapsed%1000)/1000;
   gross+=rent;markPeak(s);if(live&&s.season)runSeason(s,dt/1000);
   if(live)post(s,cash(s)+rent);
   if(active&&s.elapsed%1000===0)automate(s)
  }
  s.book.earned=String(BigInt(s.book.earned)+gross);s.earned=yuan(s.book.earned);
  return gross
 }
 function advance(s,seconds,report,online=true){
  const ms=Math.round(seconds*1000);if(s.starter||!Number.isSafeInteger(ms)||ms<=0)return;
  const v=advanceMs(s,ms,online);if(!online)post(s,cash(s)+v);
  if(report)report.gross=(report.gross||0)+yuan(v)
 }
 const progress=(s,c=0)=>({earned:s.offices[c]?.earned||0,next:Infinity});
 function settle(s,now,foreground=false){
  if(!Number.isSafeInteger(now)||now<=s.stamp)return;
  const ms=now-s.stamp;s.stamp=now;
  if(s.starter)return;
  const offline=ms>=60000||(!foreground&&s.gift);
  if(!offline){
   const live=foreground&&ms<=5000,v=advanceMs(s,ms,live);
   if(!live)post(s,cash(s)+v);
   return
  }
  const g=s.gift||{away:0,seconds:0,amount:0,gross:0,cost:0,orders:0,raw:'0',value:'0'};
  const elapsed=Math.round(g.seconds*1000),d=Math.min(ms,1200000-elapsed);
  const v=advanceMs(s,d,false),base=BigInt(g.raw)+v;
  if(!base)return;
  g.away+=ms/1000;g.seconds=(elapsed+d)/1000;
  const extra=low(BigInt(g.value)-BigInt(g.raw)+v*BigInt(H.bonus(s)[1]+10*G.perk(s,1))/1000n,base*BigInt(1200000-elapsed-d)/BigInt(elapsed+d));
  if(G.perk(s,1))g.hasCarBonus=true;
  g.raw=String(base);g.value=String(base+extra);g.amount=g.gross=yuan(g.value);g.honorCash=yuan(extra);
  s.gift=g;if(ms>=60000)return g
 }
 function collect(s){
  const g=s.gift;if(!g)return null;
  post(s,cash(s)+BigInt(g.value));s.gift=null;if(s.honors)s.honors.nights++;return g
 }
 function collectVideo(s,g,n,val){
  if(!g||g!==s.gift||!(n>0&&n<=g.amount))return null;
  if(!Number.isFinite(n))return null;
  let v;
  if(val!=null)v=BigInt(val);
  else if(n===g.amount)v=BigInt(g.value);
  else {
   const [mant,e=0]=String(n).split('e'),[a,b='']=mant.split('.'),shift=Number(e)-b.length;
   v=BigInt(a+b)*S*10n**BigInt(Math.max(0,shift))/10n**BigInt(Math.max(0,-shift))
  }
  if(v>BigInt(g.value)||v<=0n||yuan(v)>n)return null;
  const base=collect(s).amount;post(s,cash(s)+v);s.adViews=(s.adViews||0)+1;return {base,bonus:yuan(v),total:base+yuan(v)}
 }
 const sealQuote=(s,id)=>Number.isInteger(id)&&id>=0&&id<12&&!s.seals?.[id]?yuan(high((sealCount(s)?1n:64n)*S,normalX(s)*8n)):0;
 function redeemSeals(s,marks){
  if(s.starter||!Array.isArray(marks)||marks.length!==12)return null;
  let val=0n,count=0;const before=local(s,0),base=normalX(s);
  for(const [i,m] of marks.entries())if(m===2&&!s.seals?.[i]){
   const v=high((sealCount(s)?1n:64n)*S,base*8n);s.seals??=zeros(12);s.seals[i]=yuan(v);val+=v;count++
  }
  if(!count)return null;post(s,cash(s)+val);return {amount:yuan(val),count,before,after:local(s,0)}
 }
 const award=s=>canRebirth(s)?Math.min(20-s.points,4):0;
 function start(seed,now=Date.now()){
  const s={garage:G.empty(),version:17,company:true,curve:39,frontier:0,mapSeed:seed>>>0||731,seed:seed>>>0||731,stamp:now,city:0,money:165,earned:0,elapsed:0,time:0,frac:0,dry:0,myth:0,automatic:0,offices:[office()],reserve:0,auto:zeros(4).map(Boolean),
   book:{honor:0,cash:String(165n*S),earned:'0',peak:'0',principal:'0',prior:'0',carry:'0'},
   runs:0,points:0,skills:zeros(5),album:[],totalGrades:zeros(5),lifetime:0,kept:[],quiet:false,sound:true,seen:[],gift:null,history:[]};
  return s
 }
 const initial=(skills,r=0)=>r?0:165;
 function retain(s,skills){
  const best=[];
  for(const a of s.album)if(a&&a.q>=2&&(!best[a.t]||BigInt(best[a.t].weight)<BigInt(a.weight)))best[a.t]=a;
  return best.filter(Boolean).sort((a,b)=>Number(BigInt(b.weight)-BigInt(a.weight))).slice(0,skills[4]>=3?3:skills[4]?1:0)
 }
 function rebirth(s,skills){
  const n=award(s);
  if(!canRebirth(s)||!Array.isArray(skills)||skills.length!==5||!skills.every((x,i)=>Number.isInteger(x)&&x>=s.skills[i]&&x<=4)||sum(skills)>s.points+n||(s.points+n===20&&sum(skills)<20))return null;
  const a=start(s.seed,s.stamp);
  a.frontier=Math.min(5,s.frontier+1);if(a.frontier>s.runs+1)a.priorFrontier=a.frontier;a.city=a.frontier;
  a.offices=Array.from({length:a.city+1},()=>office());
  a.mapSeed=s.mapSeed;a.runs=s.runs+1;a.points=s.points+n;a.skills=skills.slice();post(a,0n);a.starter=true;
  a.book.prior=String(BigInt(s.book.prior)+BigInt(s.book.earned));a.priorIncome=yuan(a.book.prior);
  a.adViews=s.adViews||0;markPeak(s);a.book.peak=s.book.peak;a.bestRate=s.bestRate;
  a.history=[{seconds:s.time,earned:s.earned,exact:s.book.earned,stars:n},...s.history].slice(0,20);
  for(const k of ['garage','totalGrades','album','lifetime','sound','quiet','seen','seals','music','musicLevel','fxLevel','season','dry','myth'])if(s[k]!==undefined)a[k]=JSON.parse(JSON.stringify(s[k]));
  H.carry(s,a);G.credit(a);a.book.honor=H.bonus(a)[0];a.kept=retain(a,skills);a.book.carry=String(a.kept.reduce((n,h)=>n+carry(a,h.t),0n));
  a.auto=a.auto.map((_,i)=>!!autoLabels[i]&&!!s.auto[i]&&i<skills[3]);return a
 }
 function restore(s){
  if(modern(s)){if(!valid(s))throw Error('invalid ledger');G.credit(s);return s}
  const adapter=typeof RentLedgerImport!=='undefined'?RentLedgerImport:require('./ledger-import.js');
  const a=adapter.upgrade(s);G.credit(a);return a
 }
 const migrate=restore;
 function valid(s){
  const int=n=>Number.isSafeInteger(n)&&n>=0,decimal=n=>typeof n==='string'&&/^\d{1,300}$/.test(n);
  const card=k=>k&&int(k.q)&&k.q<5&&int(k.t)&&k.t<10&&int(k.c)&&k.c<6&&decimal(k.weight)&&Array.isArray(k.traits);
  try{
   if(!G.valid(s)||s.version!==17||!modern(s)||!s.company||!H.valid(s.honors)||s.business||!s.seed||!int(s.seed)||!int(s.city)||!int(s.runs)||(s.priorFrontier!==undefined&&(!int(s.priorFrontier)||s.priorFrontier>5))||s.frontier!==Math.max(s.priorFrontier||0,Math.min(5,s.runs))||s.offices.length!==s.frontier+1||!s.offices[s.city])return false;
   if(![s.elapsed,s.lifetime,s.points,s.stamp,s.dry,s.myth,s.reserve,s.automatic,s.adViews||0].every(int)||s.points>20||s.skills.length!==5||s.skills.some(n=>!int(n)||n>4)||sum(s.skills)>s.points||s.auto.length!==4||s.auto.some((v,i)=>typeof v!=='boolean'||(v&&(!autoLabels[i]||i>=s.skills[3]))))return false;
   if(s.starter!==undefined&&(s.starter!==true||!s.runs||s.gift||owned(s)||cash(s)!==0n||s.book.principal!=='0'||s.book.earned!=='0'||hired(s)))return false;
   if(!int(s.book.honor)||s.book.honor>H.bonus(s)[0])return false;
   if(!['cash','earned','prior','peak','principal','carry'].every(k=>decimal(s.book[k]))||s.money!==yuan(cash(s))||s.earned!==yuan(s.book.earned)||s.time!==s.elapsed/1000||!Number.isFinite(s.money))return false;
   if((s.priorIncome!==undefined&&s.priorIncome!==yuan(s.book.prior))||(s.bestRate!==undefined&&s.bestRate!==yuan(s.book.peak)))return false;
   if(s.totalGrades.length!==5||!s.totalGrades.every(int)||sum(s.totalGrades)!==s.lifetime||owned(s)>s.lifetime||hired(s)>capacity(s)||s.album.length>60||!s.album.every((x,i)=>!x||card(x)&&albumId(x.c,x.t)===i)||!s.kept.every(card)||s.kept.reduce((a,h)=>a+carry(s,h.t),0n)!==BigInt(s.book.carry))return false;
   if(s.gift&&(!Number.isFinite(s.gift.seconds)||!Number.isFinite(s.gift.away)||!decimal(s.gift.value)||!decimal(s.gift.raw)||s.gift.seconds>offlineLimit||s.gift.seconds<=0||s.gift.seconds>s.gift.away+.00001||s.gift.amount!==yuan(s.gift.value)||BigInt(s.gift.raw)>BigInt(s.gift.value)))return false;
   if(s.season!==undefined&&(!s.season||!Number.isFinite(s.season.left)||!s.season.wait.some(n=>n>=s.season.left)||!(s.season.left>=0&&s.season.left<=seasonSeconds)||s.season.wait.length!==6||!s.season.wait.every(n=>Number.isFinite(n)&&n>=0&&n<=seasonInterval)))return false;
   if(s.seals!==undefined&&(!Array.isArray(s.seals)||s.seals.length!==12||!Array.from(s.seals).every(x=>Number.isFinite(x)&&x>=0)))return false;
   let p=0n;
   for(const [c,o] of s.offices.entries()){
    if(o.h.length>10||o.earned!==yuan(o.revenue)||o.credit!==yuan(o.fund)||o.cycles.length!==o.team.length||!o.cycles.every(x=>x>=0&&x<=1)||!o.team.every(n=>int(n)&&n<8)||!decimal(o.revenue)||!decimal(o.fund)||!int(o.budget)||o.budget>100||!Number.isInteger(o.target)||o.target< -2||o.target>9||typeof o.on!=='boolean')return false;
    if(o.inherited!==undefined&&!decimal(o.inherited))return false;
    let subtotal=BigInt(o.inherited||0);
    for(const [t,h] of o.h.entries())if(h){
     if(!int(h.n)||!h.n||h.top.c!==c||!decimal(h.raw)||!decimal(h.extra)||BigInt(h.extra)>1000n*BigInt(h.raw)||!card(h.top)||h.top.t!==t||!int(h.lv)||h.lv>8||!int(h.finish)||h.finish>h.lv||h.grades.length!==5||!h.grades.every(int)||sum(h.grades)!==h.n)return false;
     if(h.welcome!==undefined&&(t!==0||c!==s.frontier||!s.runs||s.skills[0]<2||!decimal(h.welcome)||BigInt(h.welcome)>BigInt(h.raw)*44000n))return false;
     subtotal+=unscaled(h);p+=gross(c,t,0,h.n)
    }
    if(subtotal!==BigInt(o.subtotal||0))return false
   }
   return p===BigInt(s.book.principal)&&Number.isFinite(rate(s))
  }catch{return false}
 }
 const business={street:()=>null},retire=()=>0;
 function applyTitle(s){
  const target=H.bonus(s)[0];
  if(target<=s.book.honor)return false;
  s.book.honor=target;markPeak(s);return true
 }
 const api={S,restore,claimStarter,advance,progress,applyTitle,unit,globalX,normalX,rateX,localX,dec,cash,yuan,due,maxBuy,post,markPeak,rb,yields,prices,scales,grades,bands,segment,contract,gross,unscaled,office,discount,boost,baseFactor,advice,pick,order,milestone,marginal,marginalNormalX,modern,seasonSeconds,seasonInterval,seasonReady,seasonFactor,videoReward,honors:H,totalIncome,peakRate,types,complete,canRebirth,frontier,retire,carriedRent,sealCount,sealQuote,redeemSeals,finishOffer,finish,portfolio,business,catalog,label,amenities,albumId,agentNeed,period,names,cities,streets,ranks,pay,qual,mult,tags,trees,autoLabels,sum,owned,count,maxType,migrate,capacity,agentOpen,boost,rate,local,income,price,quote,step,upgrade,improve,odds,buy,hireCost,hire,canHire,hired,slots,viewGoal,offlineLimit,transfer,promote,promotionCost,opening,open,assign,candidate,settle,collect,collectVideo,award,start,initial,retain,rebirth,valid};return api
})();
if(typeof module!=='undefined')module.exports=Empire;
