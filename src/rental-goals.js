// The rental guide reads the live ledger. It cannot charge the player or advance time.
const RentalGoals=(()=>{
 function next(E,s){
  if(s.city!==0||s.offices.length!==1)return null;
  const h=s.offices[0].h,unit=h[0],owned=E.count(s,0);
  const buy=(t,title,done,target)=>({kind:'buy',t,title,done,target,cost:E.quote(s,0,t,1),gain:E.boost(s,0,t)});
  if(owned&&E.maxType(s,0)>1)return null;
  if(!owned)return buy(0,'买下第一套房',0,1);
  if(owned<3)return buy(0,owned===1?'买下第二套房':'买第 3 套房',owned,3);
  const count=unit?.n||0;
  if(!unit?.lv&&count>=3&&count<5&&owned===count)
   return buy(0,'满 5 套可翻新',count,5);
  if(unit&&!unit.lv&&count>=5){
   const offer=E.upgrade(s,0,0);
   return {kind:'renovate',t:0,title:'翻新毛坯房',done:s.money,target:offer.cost,...offer}
  }
  if(E.maxType(s,0)===1&&!h[1]?.n&&unit?.lv)
   return buy(1,'买下老破小',s.money,E.price(s,0,1));
  return null
 }
 function wait(s,cost,rate){
  const gap=cost-s.money;
  if(gap<=0||!(rate>0))return 0;
  return Math.ceil(gap/rate)
 }
 // Compare two attainable paths without drawing a home or changing the seed.
 // The second estimate uses guaranteed base rent, never an invented rare roll.
 function compare(E,s,c,t,alt){
  if(!s.offices[c]||t===alt||[t,alt].some(i=>!Number.isInteger(i)||i<0||i>E.maxType(s,c)))return null;
  const rate=E.rate(s),goal=E.price(s,c,t),cost=E.price(s,c,alt),gain=E.boost(s,c,alt);
  if(!(rate>0)||cost>=goal)return null;
  const direct=wait(s,goal,rate),first=wait(s,cost,rate);
  const after=(price,extra)=>{
   const before=wait(s,price,rate),left=goal-(s.money+before*rate-price);
   return before+Math.max(0,Math.ceil(left/(rate+extra)))
  };
  const fit=E.finishOffer(s,c,alt);
  return {direct,first,cost,gain,goal,via:after(cost,gain),
   fitted:fit?.gain>0&&fit.cost<goal?after(fit.cost,fit.gain):null}
 }
 // Currency shown on the HUD and every purchase quote uses the same scale.
 function compact(value,up=false){
  const n=Math.max(0,value),units=['','万','亿','万亿','亿亿','万亿亿','亿亿亿'];
  let k=0;
  while(k<units.length-1&&n>=1e4**(k+1))k++;
  const scaled=n/1e4**k,precision=!k?1:scaled<10?100:scaled<100?10:1;
  const unitsOfPrice=n/(1e4**k/precision);
  const a=(up?Math.ceil(unitsOfPrice):Math.floor(unitsOfPrice))/precision;
  return a===10000&&k<units.length-1?'1'+units[k+1]:a+units[k]
 }
 function funding(cash,cost){
  if(cash>=cost)return 100;
  return Math.min(99.9,Math.max(0,Math.floor(cash/cost*1000)/10))
 }
 // A hint may describe a milestone, never grant it. Keys survive rebirth in seen[].
 function tips(E,s){
  const h=s.offices[0].h[0],n=E.owned(s),r=s.runs,t=E.types(s),ready=E.canRebirth(s);
  return [
   ['first','买房收租','点买房，租金每秒自动到账。',!n&&!r],
   ['photo','拍风景','拍新风景领红包，每枚金印让惠州房租永久 +1%。',n>=1&&!r&&!E.sealCount(s)],
   ['album','图鉴','查看最佳房契，还能看再买几套必出稀有。',n>=3&&!r],
   ['fix','翻新','点翻新，同城同房型一起涨租，新买的也算。',h?.n>=5&&!h.lv&&!r],
   ['batch','批量买房','选 ×5 或 ×10 看总价，点买房才会扣钱。',n>=5&&!r],
   ['deco','精装','点翻新过的房子，精装后整批再涨租。',h?.lv>0&&!h.finish&&!r],
   ['company','公司','在公司看开城进度。买齐惠州 10 种房，重生解锁成都。',s.earned>=1000&&!r&&t<10],
   ['talents','重生','选天赋开新城。重生会重置现金、房产和中介。',ready&&!r],
   ['team','中介','雇人在线补买已有房型，增加每秒租金。',E.agentOpen(s)&&!E.hired(s)],
   ['budget','买房预算','调高预算，中介能动用更多本城租金买房。',E.hired(s)>0],
   ['auto','自动化','在天赋开启自动翻新，在线就能自动加租。',s.skills[3]>0],
   ['branch','分公司','先买当地第一套。各城一起收租，解锁只看本城。',s.offices.length>1&&s.city>0],
   ['plan','攒钱','点房子选攒钱。中介和自动化会留足房款，攒够你来买。',!!(n>=5&&r&&(E.hired(s)||s.skills[3])&&!s.plan)],
   ['titles','称号','点头像看称号。解锁就有加成，重生后保留，佩戴只换外观。',false],
   ['away','离线收租','离开满 1 分钟，回来领租金，最多结算 20 分钟。离线时中介和自动化暂停。',false]
  ]
 }
 return {next,wait,compare,compact,funding,tips}
})();
if(typeof module!=='undefined')module.exports=RentalGoals;
