// Incremental mode. Every money change, including an offline order, goes through this module.
const Empire=(()=>{
 const names=['毛坯房','老破小','城市公寓','学区房','大平层','江景豪宅','海边别墅','商业写字楼','摩天大厦','地标建筑'];
 const rent=[1,8,60,450,3500,22000,150000,1000000,7000000,50000000];
 const unlock=[0,115,1950,29000,380000,4700000,55000000,650000000,7400000000,83000000000];
 const prices=[32,425,5200,56000,620000,6100000,57000000,515000000,4680000000,42500000000];
 const cities=['惠州','成都','北京','上海','曼哈顿','马尔代夫'],streets=['水东街','玉林路','五道营','滨江大道','第五大道','珊瑚湾'];
 const fees=[0,6200,155000,3400000,76000000,1900000000],starts=cities.map(()=>0);
 const ranks=['实习生','初级经纪人','中级经纪人','高级经纪人','门店经理','区域总监','副总裁','总裁'];
 const pay=[140,420,2300,16000,120000,1450000,19000000,210000000],speed=[1,2,4,8,15,30,90,300];
 const qual=['普通','优质','稀有','典藏','传世'],mult=[1,1.28,1.85,3.25,6];
 const tags=['朝南','大露台','双地铁','河景','落地窗','空中花园','步行商圈','私人泳池','日落海景','顶层阁楼','古树庭院','云端餐厅'];
 const trees=[
  ['财富','wealth',['租金 +35%','开局资金 ×8','翻新增幅 +25%','租金再加 75%']],
  ['猎房','hunt',['找房省 20%','稀有概率提高','18 套保底稀有','找房再省 25%']],
  ['管理','manage',['找房速度 ×2','每城多 1 个岗位','开业送初级经纪人','速度再翻倍，多 2 岗']],
  ['科技','tech',['自动翻新','自动招聘','自动晋升','自动开分公司']],
  ['收藏','collect',['珍藏 1 套稀有好房','稀有及以上租金 +40%','珍藏扩至 3 套','珍藏租金翻倍']]
 ];
 const autoLabels=['翻新','招聘','晋升','开分公司'];
 const zeros=n=>Array(n).fill(0),sum=a=>a.reduce((n,v)=>n+v,0);
 const office=()=>({earned:0,h:[],team:[],level:0,budget:60,credit:0,target:-1,work:0,on:true});
 const count=(s,c)=>s.offices[c]?.h.reduce((n,h)=>n+(h?.n||0),0)||0;
 const owned=s=>s.offices.reduce((n,o,c)=>n+count(s,c),0);
 const slots=s=>s.skills[2]===4?3:s.skills[2]>=2?1:0;
 const capacity=(s,c)=>1+s.offices[c].level+slots(s);
 const random=s=>{let x=s.seed;x^=x<<13;x^=x>>>17;x^=x<<5;s.seed=x>>>0;return s.seed/4294967296};
 const costFactor=s=>(s.skills[1]>=1?.8:1)*(s.skills[1]>=4?.75:1);
 const levelFactor=(s,h)=>1+(h?.lv||0)*(s.skills[0]>=3?.75:.5);
 const cityFactor=c=>1+1.5*c+.8*c*c;
 // A new branch starts at zero. The opening fee buys easier local milestones,
 // with a floor tied to what one starter home earns in this city.
 const catchup=[1,.08,.012,.002,.0003,.00005];
 const steps=cities.map((_,c)=>unlock.map((n,t)=>!c||!t?n:Math.ceil(Math.max(n*catchup[c],cityFactor(c)*3**t))));
 function tier(earned,levels){
  let t=levels.length-1;
  while(t>0&&earned<levels[t])t--;
  return t
 }
 // Earlier version-14 saves shared one unlock track. Keep their unlocked tiers
 // and fractional progress when converting to each branch's scale.
 function localEarned(s,c){
  if(!c&&s.offices.length===1)return s.earned;
  if(!s.offices[c])return 0;
  const value=s.offices[c].earned;
  if(value!==undefined)return value;
  if(!c)return s.earned;
  const t=tier(s.earned,unlock),levels=steps[c];
  return t===unlock.length-1?levels[t]:levels[t]+(levels[t+1]-levels[t])*(s.earned-unlock[t])/(unlock[t+1]-unlock[t])
 }
 function migrate(s){
  if(s.offices[0].earned===undefined)for(let c=0;c<s.offices.length;c++)s.offices[c].earned=localEarned(s,c);
  return s
 }
 function maxType(s,c=0){return tier(localEarned(s,c),steps[c])}
 function progress(s,c=0){
  const earned=localEarned(s,c),levels=steps[c];
  return {earned,next:levels[tier(earned,levels)+1]??Infinity}
 }
 const baseFactor=s=>(1+.53*Math.sqrt(s.runs))*(1+(s.skills[0]>=1?.35:0)+(s.skills[0]>=4?.75:0))*(1+.16*(s.offices.length-1));
 const boost=(s,c,t)=>rent[t]*baseFactor(s)*cityFactor(c)*levelFactor(s,s.offices[c].h[t]);
 const bonus=(s,q)=>s.skills[4]>=2&&q>=2?1.4:1;
 function kept(s,t){return s.kept.find(k=>k.t===t)}
 function units(s,c,t){
  const h=s.offices[c].h[t],k=c===0&&kept(s,t);
  return (h?.units||0)+(k&&localEarned(s,0)>=unlock[t]?k.power*bonus(s,k.q)*(s.skills[4]>=4?2:1):0)
 }
 function income(s,c,t){return units(s,c,t)*boost(s,c,t)}
 function local(s,c){
  let value=0;for(let t=0,top=maxType(s,c);t<=top;t++)value+=income(s,c,t);
  return value
 }
 const rate=s=>s.offices.reduce((n,o,c)=>n+local(s,c),0);
 // Exponential early pricing changes to a rising power curve. No array of individual homes.
 function growth(n){return Math.pow(1.145,Math.min(50,n))*Math.pow(1+Math.max(0,n-50)/30,4)}
 function price(s,c,t,i=0){
  return Math.ceil(prices[t]*costFactor(s)*(1+c*.98+c*c*.46)*growth((s.offices[c].h[t]?.n||0)+i))
 }
 function quote(s,c,t,n=1){
  let cost=0;for(let j=0;j<n;j++)cost+=price(s,c,t,j);
  return cost
 }
 const step=lv=>[5,12,22,35,50][lv]??50+(lv-4)*25;
 function upgrade(s,c,t){
  const h=s.offices[c].h[t],level=h?.lv||0;
  const factor=[2,6,19,55,180][level]??(180*(level-3)**3);
  return {need:step(level),cost:Math.ceil(prices[t]*(1+c*.98+c*c*.46)*factor),
   gain:units(s,c,t)*rent[t]*baseFactor(s)*cityFactor(c)*(s.skills[0]>=3?.75:.5)}
 }
 function improve(s,c,t){
  const h=s.offices[c]?.h[t];if(!h||t>maxType(s,c))return false;
  const a=upgrade(s,c,t);if(h.n<a.need||s.money<a.cost)return false;
  s.money-=a.cost;h.lv++;return true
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
  h.n++;h.units+=value;h.grades[a.q]++;
  if(!h.top||h.top.power<a.power)h.top=a;
  s.lifetime++;s.totalGrades[a.q]++;
  const best=s.album[t];
  if(!best||best.power<a.power)s.album[t]={...a,c};
  return {...a,c,gain:value*boost(s,c,t),record:!!best&&best.power<a.power}
 }
 function buy(s,c,t,n=1){
  if(!s.offices[c]||!Number.isInteger(t)||t<0||t>maxType(s,c)||!Number.isInteger(n)||n<1||n>100)return null;
  const cost=quote(s,c,t,n);if(s.money<cost)return null;
  s.money-=cost;let best,gain=0;
  for(let j=0;j<n;j++){const a=give(s,c,t);gain+=a.gain;if(!best||a.power>best.power)best=a}
  return {best,gain,n,cost}
 }
 const hireCost=(s,c)=>Math.ceil(pay[0]*(c+1)**3*2.7**s.offices[c].team.length);
 const officeCost=(s,c)=>Math.ceil(1650*(c+1)**3*12**s.offices[c].level);
 function hire(s,c){
  const o=s.offices[c];if(!o||!count(s,c)||!agentOpen(s)||o.team.length>=capacity(s,c)||s.money<hireCost(s,c))return false;
  s.money-=hireCost(s,c);o.team.push(0);return true
 }
 function expand(s,c){
  const o=s.offices[c];if(!o||!count(s,c)||!o.team.length||o.level>=3||s.money<officeCost(s,c))return false;
  s.money-=officeCost(s,c);o.level++;return true
 }
 function promote(s,c,i){
  const o=s.offices[c],r=o?.team[i];if(r==null||r>=7||s.money<pay[r+1])return false;
  s.money-=pay[r+1];o.team[i]++;return true
 }
 const agentOpen=s=>owned(s)>=3||(s.runs>0&&owned(s)>0);
 const unitSpeed=(s,r)=>speed[r]*(s.skills[2]>=4?4:s.skills[2]>=1?2:1);
 const workSpeed=(s,c)=>s.offices[c].team.reduce((v,r)=>v+unitSpeed(s,r),0);
 function open(s,c){
  if(c!==s.offices.length||!fees[c]||s.earned<fees[c]*2||s.money<fees[c])return false;
  migrate(s);if(c===1)s.offices[0].earned=s.earned;
  s.money-=fees[c];s.offices.push(office());
  if(s.skills[2]>=3)s.offices[c].team.push(1);
  give(s,c,starts[c]);return true
 }
 function assign(s,c,{target,budget,on,reserve}){
  const o=s.offices[c];
  if(!o||!Number.isInteger(target)||target< -1||target>maxType(s,c)||!Number.isInteger(budget)||budget<0||budget>100||typeof on!=='boolean'||!Number.isFinite(reserve)||reserve<0)return false;
  if(o.budget!==budget||o.target!==target)o.credit=0;
  Object.assign(o,{target,budget,on});s.reserve=reserve;return true
 }
 function candidate(s,c){
  const o=s.offices[c],top=maxType(s,c);if(o.target>=0&&o.target<=top)return o.target;
  let best=0,value=-1;
  for(let i=0;i<=top;i++){
   const h=o.h[i],z=rent[i]*levelFactor(s,h)/price(s,c,i);
   if(z>value){best=i;value=z}
  }
  return best
 }
 function tickOffice(s,c){
  const o=s.offices[c];if(!o.on||!o.team.length||!o.budget)return;
  const add=workSpeed(s,c);
  o.work+=add;
  // A blocked worker keeps only one ready batch. Waiting cannot build up a spending burst.
  const ready=Math.ceil(add/30);
  while(o.work>=30){
   const t=candidate(s,c),p=price(s,c,t);
   if(o.credit<p||s.money-s.reserve<p||!buy(s,c,t)){o.work=Math.min(o.work,ready*30);break}
   o.work-=30;o.credit-=p;s.automatic++
  }
 }
 function runTech(s){
  if(!s.skills[3])return;
  const ok=p=>s.money-s.reserve>=p&&s.money*.35>=p;
  const auto=i=>s.skills[3]>i&&s.auto[i];
  if(auto(3)&&ok(fees[s.offices.length]))open(s,s.offices.length);
  for(let c=0;c<s.offices.length;c++){
   const o=s.offices[c];
   if(auto(0))for(let i=0;i<o.h.length;i++){
    if(o.h[i]&&o.h[i].n>=step(o.h[i].lv)&&ok(upgrade(s,c,i).cost))improve(s,c,i)
   }
   if(auto(1)&&o.team.length<capacity(s,c)&&ok(hireCost(s,c)))hire(s,c);
   if(auto(2))for(let i=0;i<o.team.length;i++)if(ok(pay[o.team[i]+1]))promote(s,c,i)
  }
 }
 function advance(s,seconds){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  migrate(s);
  if(s.offices.length===1)s.offices[0].earned=s.earned;
  let dt=seconds;
  while(dt>1e-8){
   const active=s.offices.some(o=>o.on&&o.team.length&&o.budget>0)||s.auto.some((b,i)=>b&&i<s.skills[3]);
   const rates=s.offices.map((_,i)=>local(s,i)),per=sum(rates);
   let gap=active?1-s.frac:dt,threshold=null;
   // Income from a kept home starts only at its type unlock, never retroactively.
   for(const item of s.kept){
    const left=unlock[item.t]-s.offices[0].earned;
    if(left>0&&rates[0]>0&&left/rates[0]<=gap){gap=left/rates[0];threshold=unlock[item.t]}
   }
   const n=Math.min(dt,gap),value=n*per;
   s.money+=value;s.earned+=value;s.time+=n;dt-=n;
   for(let c=0;c<s.offices.length;c++){
    const o=s.offices[c];
    o.earned+=n*rates[c];
    if(c===0&&threshold!==null&&n===gap){
     o.earned=threshold;
     if(s.offices.length===1)s.earned=threshold
    }
    if(active&&o.on&&o.team.length&&o.budget>0)o.credit+=n*rates[c]*o.budget/100
   }
   s.frac+=n;
   if(s.frac>=1-1e-8){
    s.frac=Math.max(0,s.frac-Math.floor(s.frac+1e-8));
    if(active){
     for(let c=0;c<s.offices.length;c++)tickOffice(s,c);
     if(Math.floor(s.time+.00001)%5===0)runTech(s)
    }
   }
  }
 }
 function settle(s,now){
  migrate(s);
  if(!Number.isFinite(now)||now<=s.stamp)return;
  const away=(now-s.stamp)/1000,seconds=Math.min(57600,away);
  const before=s.money,earned=s.earned,auto=s.automatic;
  s.stamp=now;advance(s,seconds);
  const change=s.money-before,gross=Math.max(0,change,s.earned-earned);
  if(away>=60&&gross>0){
   const e=s.gift??={away:0,seconds:0,amount:0,gross:0,cost:0,orders:0};
   const held=Math.max(0,change);s.money-=held;
   e.away+=away;e.seconds+=seconds;e.amount+=held;e.gross+=gross;e.cost+=Math.max(0,gross-change);e.orders+=s.automatic-auto;
   return e
  }
 }
 function collect(s){const gift=s.gift;if(!gift)return null;s.money+=gift.amount;s.gift=null;return gift}
 const goal=s=>Math.round(1e9*Math.pow(2.9,Math.max(0,s.runs-1)));
 const award=s=>s.earned<goal(s)?0:Math.min(20-s.points,(s.runs?2:3)+Math.min(3,Math.floor(Math.log10(s.earned/goal(s)+1e-10))));
 function start(seed,now=Date.now()){
  return {version:14,seed:(seed>>>0)||731,stamp:now,city:0,money:165,earned:0,time:0,frac:0,dry:0,myth:0,automatic:0,offices:[office()],reserve:0,auto:zeros(4).map(Boolean),
   runs:0,points:0,skills:zeros(5),album:[],totalGrades:zeros(5),lifetime:0,kept:[],quiet:false,sound:true,seen:[],gift:null,history:[]}
 }
 function initial(skills){return skills[0]>=2?1320:165}
 function retain(s,skills){
  return s.album.filter(k=>k&&k.q>=2).sort((a,b)=>b.power-a.power).slice(0,skills[4]>=3?3:skills[4]?1:0)
 }
 function rebirth(s,skills){
  const n=award(s);
  if(!n||s.gift||!Array.isArray(skills)||skills.length!==5||!Array.from(skills).every(x=>Number.isInteger(x)&&x>=0&&x<=4)||sum(skills)>s.points+n||(s.points+n===20&&sum(skills)<20))return null;
  const a=start(s.seed,s.stamp);
  a.runs=s.runs+1;a.points=s.points+n;a.skills=skills.slice();a.money=initial(skills);
  a.history=[{seconds:s.time,earned:s.earned,stars:n},...s.history].slice(0,20);
  for(const k of ['totalGrades','album','lifetime','sound','quiet','seen'])a[k]=JSON.parse(JSON.stringify(s[k]));
  a.kept=retain(a,skills);if(skills[2]>=3)a.offices[0].team=[1];
  a.auto=a.auto.map((_,i)=>!!s.auto[i]&&i<skills[3]);return a
 }
 function valid(s){
  const pos=v=>Number.isFinite(v)&&v>=0,whole=v=>Number.isSafeInteger(v)&&v>=0;
  const card=k=>!k||whole(k.t)&&k.t<10&&whole(k.q)&&k.q<5&&pos(k.power)&&Array.isArray(k.traits)&&k.traits.every(x=>whole(x[0])&&x[0]<tags.length&&pos(x[1]));
  const branch=(o,c)=>{
   const old=s.offices[0].earned===undefined;
   if(old?o.earned!==undefined:!pos(o.earned))return false;
   const top=maxType(s,c);
   return whole(o.level)&&o.level<=3&&o.team.length<=capacity(s,c)&&o.team.every(r=>whole(r)&&r<8)&&
    o.h.length<=10&&o.h.every((h,t)=>!h||t<=top&&whole(h.n)&&h.n>0&&pos(h.units)&&whole(h.lv)&&card(h.top)&&h.grades.length===5&&h.grades.every(whole)&&sum(h.grades)===h.n)&&
    pos(o.credit)&&pos(o.work)&&whole(o.budget)&&o.budget<=100&&Number.isInteger(o.target)&&o.target>=-1&&o.target<=top&&typeof o.on==='boolean'
  };
  try{return s.version===14&&whole(s.seed)&&s.seed>0&&s.seed<=4294967295&&[s.money,s.earned,s.time,s.frac,s.stamp,s.reserve].every(pos)&&s.frac<1&&s.runs<=20&&whole(s.runs)&&whole(s.points)&&s.points<=20&&s.skills.length===5&&s.skills.every(v=>whole(v)&&v<=4)&&sum(s.skills)<=s.points&&
   s.offices.length>0&&s.offices.length<=6&&whole(s.city)&&s.city<s.offices.length&&s.offices.every(branch)&&
   s.auto.length===4&&s.auto.every(v=>typeof v==='boolean')&&s.totalGrades.length===5&&s.totalGrades.every(whole)&&s.album.length<=10&&s.album.every(card)&&s.kept.every(k=>k&&card(k))&&Array.isArray(s.seen)&&Array.isArray(s.history)&&[s.dry,s.myth,s.automatic,s.lifetime].every(whole)&&(!s.gift||s.gift.amount<=s.gift.gross+.001&&s.gift.seconds<=s.gift.away&&[s.gift.away,s.gift.seconds,s.gift.amount,s.gift.cost,s.gift.gross,s.gift.orders].every(pos))
  }catch{return false}
 }
 return {names,rent,unlock,prices,cities,streets,fees,starts,ranks,pay,speed,qual,mult,tags,trees,autoLabels,sum,owned,count,maxType,progress,migrate,capacity,baseFactor,cityFactor,boost,rate,local,income,price,quote,step,upgrade,improve,odds,buy,hireCost,officeCost,hire,expand,promote,agentOpen,unitSpeed,workSpeed,open,assign,candidate,advance,settle,collect,goal,award,start,initial,retain,rebirth,valid}
})();
if(typeof module!=='undefined')module.exports=Empire;
