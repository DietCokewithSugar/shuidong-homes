// IDs are permanent. All players use one collection across the entire game.
// Dealership and property RNG are independent. Collection points count discovery.
const Garage=(()=>{
 const tiers=['经典','精品','稀有','史诗','传奇','神话'];
 const odds=[50,28,17,4.4,.55,.05],pity=[25,100,350],rent=[3,4,6,10,15,18],points=[3,6,11,17,25,38];
 const salvage=[2,3,4,6,12,30],price=10;
 const names=[
  '橙皮小跑 银翼飞燕 荔枝汽水 湖光掠影 赤焰风暴 云端惊雷',
  '街角微风 竹林信使 竹影弯道 锦缎火花 天际流星 熊猫闪电',
  '巷口小满 北风冰刀 银杏秋光 朱砂飞驰 长夜疾风 紫禁天龙',
  '雨巷春风 梧桐追风 逐浪快线 霓虹夜行 落日霓虹 云端星轨',
  '街角拿铁 公园晨光 黄衫快客 百老汇秀 鎏金大道 摩天彗星',
  '椰风信笺 礁湖假日 海盐气泡 珊瑚之心 环礁极光 星海幻鲸',
  '岩石猎犬 松林斥候 冻土远征 雪峰卫士 黑曜山猫 撼地巨犀',
  '黄沙邮差 烈日牛仔 赤土火蜥 矿脉雷鸣 荒原巨兽 沙暴主宰',
  '青柠假日 奶油苏打 樱桃舞步 午夜唱片 香槟玫瑰 昼夜留声',
  '碎石飞鱼 飞雪快递 蓝莓旋风 逆风领航 雾岭飞鹰 风眼之王',
  '周末野餐 秋千木马 晚风漫游 远山旅客 云杉幻影 银河列车',
  '白线起跑 逐风箭矢 低空飞行 弯心利刃 红区极限 光速脉冲',
  '野马汽笛 铁皮爵士 夜幕黑豹 雷霆战斧 炼狱狂牛 烈火战神',
  '野莓跳跳 弹簧小子 阳光沙丘 峡谷刺客 赤沙追猎 风沙巨龙',
  '面包小站 薄荷餐车 乐队巡演 星空营地 彩虹派对 云海方舟',
  '方糖电波 弧光精灵 量子流萤 棱镜折跃 超导磁暴 时空奇点',
  '长夜灯塔 晨雾领跑 幻彩白鲨 疾光隼翼 暗物质刃 日蚀极点',
  '绅士礼帽 天鹅绒夜 银蓝礼宾 黑金伯爵 白昼王冠 星辰殿堂',
  '发夹弯道 夏夜萤火 山涧闪影 枫林追风 月下无痕 苍穹剑客',
  '旧日车票 灯芯骑士 机械飞鸟 真铜烈焰 荣耀金盔 永恒冠军'
 ].flatMap(row=>row.split(' '));
 const titles=['车库新秀','弯道好手','风驰电掣','收藏名家','极速领航员','疾风宗师','全能车神'];
 const goals=[5,12,24,40,60,90,120];
 const catalog=names.map((name,id)=>{
  const family=Math.floor(id/6),q=id%6,skill=family<6?family:(family+q*5)%6;
  const n=[[3,4,5,6,8,10],[4,6,8,10,12,15],[4,5,6,7,9,12],[4,5,6,7,8,9],[3,4,5,6,7,8],[4,6,8,10,12,14]][skill][q];
  const perk=['翻新费 −','离线奖励 +','精装费 −','中介提速 +','前五档房租 +','精装房租 +'][skill]+n+'%';
  return {id,name,skill,q,n,perk,tier:tiers[q],rent:rent[q],points:points[q],scrap:salvage[q]}
 });
 const pools=tiers.map((_,i)=>catalog.filter(a=>a.q===i));
 const empty=()=>({v:2,owned:[],seen:[],extra:{},active:-1,keys:0,shards:0,draws:0,dry:[0,0,0],issued:0,day:-1,ads:0,daily:false,log:[]});
 const active=s=>catalog[s.garage?.active];
 const perk=(s,k)=>{const a=active(s);return a?.skill===k?a.n:0};
 const cars=s=>s.garage?.owned||[],found=s=>s.garage?.seen||cars(s);
 const count=s=>found(s).length;
 const score=s=>count(s)?10+found(s).reduce((n,id)=>n+catalog[id].points,0):0;
 const maxScore=10+catalog.reduce((n,a)=>n+a.points,0);
 const dayOf=stamp=>Math.floor((stamp+28800000)/86400000);
 const upgrades=s=>{
  let n=(s.honors?.renovations||0)+(s.honors?.decorations||0);
  for(const o of s.offices)for(const h of o.h)if(h)n+=h.lv+(h.finish||0);
  return n
 };
 function tasks(s){
  return [
   ['买下首套房',Math.min(s.lifetime,1),1,10,'套',1],
   ['累计买房',s.lifetime,10,1,'套',0],
   ['收集不同房型',s.album.filter(Boolean).length,5,5,'种',60],
   ['翻新或精装',upgrades(s),5,2,'次',0],
   ['完成重生',s.runs,1,10,'次',0]
  ].map(([label,n,step,reward,unit,cap])=>({label,n,step,reward,unit,cap,total:Math.floor(n/step)*reward}))
 }
 // Grant from monotone counters. One batch can earn multiple milestones.
 function entitlement(s){
  if(!s.lifetime)return 0;
  return 10+Math.floor(s.lifetime/10)+Math.floor(s.album.filter(Boolean).length/5)*5+Math.floor(upgrades(s)/5)*2+10*s.runs
 }
 function credit(s){
  let g=s.garage??=empty();
  if(g.v===1){
   g=s.garage={...g,v:2,extra:{},seen:g.owned.slice(),shards:g.emblems*3};
   delete g.emblems
  }
  const n=entitlement(s)-g.issued;
  if(n>0){g.keys+=n;g.issued+=n;return n}
  return 0
 }
 // Daily jobs use only post-reset events. Progress is saturated, so one
 // big purchase can never pre-complete a later round. Receipt day is UTC+8.
 const freeLimit=2,videoLimit=5,refreshLimit=freeLimit+videoLimit;
 // 0-based round. The third round is attainable without a video; both the
 // difficulty and the payout stay at that level for all the extra rounds.
 const plans=[
  {homes:20,upgrades:3,draws:10,bonus:0},
  {homes:40,upgrades:4,draws:10,bonus:5},
  {homes:60,upgrades:5,draws:10,bonus:10}
 ].map(p=>Object.freeze({...p,total:15+p.bonus}));
 const plan=r=>plans[Math.min(r,plans.length-1)];
 const freshJobs=(day,round=0,adUsed=0)=>({v:2,day,round,adUsed,homes:0,upgrades:0,draws:0,kinds:[],carried:0});
 function today(g,day){
  const j=g.jobs;
  if(j?.day!==day)return freshJobs(day);
  if(j.v===2)return j;
  // v0.42 used videos only. Keep those debits separate from the two new
  // free uses. Completed rows retain their original payouts, with no replay.
  const carried=(j.homes>=5?1:0)|(j.upgrades||j.homes>=15?2:0)|(j.draws>=5?4:0);
  return {...freshJobs(day,j.round,j.round),homes:j.homes,upgrades:j.upgrades,draws:j.draws,carried}
 }
 function payout(j){
  const goal=plan(j.round),old=j.carried;
  const bought=!!(old&1)||j.homes>=goal.homes;
  const improved=!!(old&2)||j.upgrades>=goal.upgrades||j.kinds.length>=goal.upgrades;
  const drawn=!!(old&4)||j.draws>=goal.draws;
  const complete=bought&&improved&&drawn;
  const homePay=old&1?2:5,workPay=old&2?3:5,drawPay=5,bonus=old===7?0:goal.bonus;
  const earned=(bought?homePay:0)+(improved?workPay:0)+(drawn?drawPay:0)+(complete?bonus:0);
  return {goal,bought,improved,drawn,homePay,workPay,drawPay,bonus,complete,earned,total:homePay+workPay+drawPay+bonus}
 }
 const dayAllowed=(g,day)=>day>=Math.max(g.day,g.jobs?.day??-1);
 function dailyState(s,now=Date.now()){
  const g=s.garage,day=dayOf(now),open=!!s.lifetime&&dayAllowed(g,day);
  return {ready:open&&(day>g.day||!g.daily),left:open?3-(day>g.day?0:g.ads):0}
 }
 function daily(s,ad=false,now=Date.now()){
  const g=s.garage,{ready,left}=dailyState(s,now);
  if(ad?!left:!ready)return false;
  if(dayOf(now)>g.day){g.day=dayOf(now);g.daily=false;g.ads=0}
  if(ad){g.ads++;g.keys+=3}else{g.daily=true;g.keys+=10}
  return true
 }
 function jobState(s,now=Date.now()){
  const day=dayOf(now),g=s.garage,blocked=!dayAllowed(g,day),j=today(g,day),pay=payout(j);
  const freeLeft=freeLimit-(j.round-j.adUsed),adLeft=videoLimit-j.adUsed,left=freeLeft+adLeft;
  const canRefresh=!!s.lifetime&&!blocked&&left>0&&pay.complete;
  return {...j,...pay,left,freeLeft,adLeft,blocked,canRefresh,canFreeRefresh:canRefresh&&freeLeft>0,
   canAdRefresh:canRefresh&&!freeLeft,nextTotal:left?plan(j.round+1).total:0}
 }
 function progress(s,field,n,now=Date.now(),kind){
  const g=s.garage,day=dayOf(now);
  if(!g||!s.lifetime||!Number.isSafeInteger(n)||n<=0||!dayAllowed(g,day))return 0;
  const old=today(g,day),p=payout(old),goal=p.goal;
  if(p.complete||!['homes','upgrades','draws'].includes(field))return 0;
  const newKind=field==='homes'&&!p.improved&&Number.isSafeInteger(kind)&&kind>=0&&kind<60&&!old.kinds.includes(kind);
  // Further purchases can still add a distinct property type after the
  // volume objective is full. A batch of one type counts only once.
  if(!newKind&&old[field]>=goal[field])return 0;
  const next={...old,[field]:Math.min(goal[field],old[field]+n)};
  if(newKind)next.kinds=old.kinds.concat(kind);
  const reward=payout(next).earned-p.earned;
  g.jobs=next;g.keys+=reward;
  return reward
 }
 function refreshJobs(s,ticket,now=Date.now(),method='free'){
  const j=jobState(s,now);
  if(!j.canRefresh||ticket?.day!==j.day||ticket.round!==j.round||ticket.adUsed!==j.adUsed)return false;
  if(method!==(j.canFreeRefresh?'free':'ad'))return false;
  s.garage.jobs=freshJobs(j.day,j.round+1,j.adUsed+(method==='ad'?1:0));
  return true
 }
 const remaining=g=>pity.map((n,i)=>!g.draws&&!i?1:n-g.dry[i]);
 function draw(s,n,rng=Math.random){
  const g=s.garage;if(!g||g.v!==2||![1,10].includes(n)||g.keys<n||!s.lifetime)return null;
  const out=[];
  for(let k=0;k<n;k++){
   const first=!g.draws,rest=remaining(g),floor=rest[2]===1?5:rest[1]===1?4:rest[0]===1?3:0;
   let roll=rng()*100,q=0;
   while(q<5&&roll>=odds[q])roll-=odds[q++];
   const forced=first||q<floor;q=first?3:Math.max(q,floor);
   const unlit=q>=4?pools[q].filter(a=>!g.seen.includes(a.id)):[];
   const pool=unlit.length?unlit:pools[q],{id}=pool[Math.floor(rng()*pool.length)];
   const fresh=!g.seen.includes(id),repeat=g.owned.includes(id);
   if(fresh)g.seen.push(id);
   if(!repeat)g.owned.push(id);else g.extra[id]=(g.extra[id]||0)+1;
   g.draws++;g.keys--;
   for(let j=0;j<3;j++)g.dry[j]=q>=j+3?0:g.dry[j]+1;
   const card={id,fresh,forced,repeat};
   out.push(card);g.log.unshift(card);if(g.log.length>30)g.log.pop()
  }
  progress(s,'draws',n);
  return out
 }
 const copies=(s,id)=>cars(s).includes(id)?1+(s.garage.extra[id]||0):0;
 const extras=s=>cars(s).filter(id=>s.garage.extra[id]>0);
 const value=s=>extras(s).reduce((n,id)=>n+catalog[id].scrap*s.garage.extra[id],0);
 function recycle(s,id,allCopies=false){
  const g=s.garage;
  if(id===-1&&allCopies){
   const amount=value(s);if(!amount)return false;
   g.extra={};g.shards+=amount;return amount
  }
  if(!Number.isInteger(id)||!g.owned.includes(id))return false;
  const n=g.extra[id]||0;
  if(!n&&g.active===id)return false;
  if(n>1)g.extra[id]--;else if(n)delete g.extra[id];else g.owned.splice(g.owned.indexOf(id),1);
  g.shards+=catalog[id].scrap;return catalog[id].scrap
 }
 function exchange(s,n){
  const g=s.garage;
  if(!Number.isSafeInteger(n)||n<1||n>Math.floor(g.shards/price))return false;
  g.shards-=n*price;g.keys+=n;return true
 }
 function equip(s,id){
  const g=s.garage;if(!g||g.active===id||!(id===-1||g.owned.includes(id)))return false;
  g.active=id;return true
 }
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 function valid(s){
  const g=s.garage;if(g===undefined)return true;
  if(!g||![1,2].includes(g.v))return false;
  const old=g.v===1,limit=old?36:catalog.length,ids=a=>Array.isArray(a)&&a.length<=limit&&new Set(a).size===a.length&&a.every(id=>nat(id)&&id<limit);
  if(!ids(g.owned)||!(g.active===-1||g.owned.includes(g.active)))return false;
  if(![g.keys,g.draws,g.issued,g.ads].every(nat)||g.ads>3||g.issued>Math.max(entitlement(s),s.lifetime?10+s.frontier*10+5*Math.floor(s.album.filter(Boolean).length/5):0)||
    !Number.isSafeInteger(g.day)||g.day< -1||typeof g.daily!=='boolean'||!Array.isArray(g.dry)||g.dry.length!==3||
    !g.dry.every((x,i)=>nat(x)&&x<(old?[10,15,50]:pity)[i]&&x<=g.draws))return false;
  const j=g.jobs;
  if(j!==undefined){
   if(old||!j||typeof j!=='object'||Array.isArray(j)||!nat(j.day)||!nat(j.round)||
     !nat(j.homes)||j.homes>s.lifetime||!nat(j.upgrades)||!nat(j.draws)||j.draws>g.draws)return false;
   if(j.v===undefined){
    if(j.round>3||j.homes>15||j.upgrades>1||j.draws>5)return false
   }else{
    const target=plan(j.round);
    if(j.v!==2||!nat(j.adUsed)||j.adUsed>videoLimit||j.round<j.adUsed||j.round-j.adUsed>freeLimit||
      !nat(j.carried)||j.carried>7||j.homes>target.homes||j.upgrades>target.upgrades||j.draws>target.draws||
      !Array.isArray(j.kinds)||j.kinds.length>Math.min(target.upgrades,j.homes)||new Set(j.kinds).size!==j.kinds.length||
      !j.kinds.every(k=>nat(k)&&k<60&&s.album[k])||
      ((j.carried&1)&&j.homes<5)||((j.carried&2)&&!j.upgrades&&j.homes<15)||((j.carried&4)&&j.draws<5))return false
   }
  }
  if(old){
   if(!nat(g.emblems)||g.owned.length+g.emblems>g.draws)return false
  }else{
   if(!ids(g.seen)||g.seen.length>g.draws||!g.owned.every(id=>g.seen.includes(id))||!nat(g.shards)||g.shards>30*g.draws||
    !g.extra||typeof g.extra!=='object'||Array.isArray(g.extra))return false;
   let n=g.owned.length;
   for(const [id,extra] of Object.entries(g.extra)){
    if(String(+id)!==id||!g.owned.includes(+id)||!nat(extra)||extra===0)return false;
    n+=extra
   }
   if(n>g.draws)return false
  }
  return Array.isArray(g.log)&&g.log.length===Math.min(30,g.draws)&&g.log.every(a=>a&&(old?g.owned:g.seen).includes(a.id)&&typeof a.fresh==='boolean'&&typeof a.forced==='boolean')
 }
 return {empty,tiers,odds,pity,points,rent,titles,goals,catalog,active,perk,cars,found,score,count,maxScore,tasks,entitlement,credit,dailyState,daily,jobState,progress,refreshJobs,refreshLimit,freeLimit,videoLimit,remaining,draw,copies,extras,value,price,recycle,exchange,equip,valid}
})();
if(typeof module!=='undefined')module.exports=Garage;
