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
 return {next,wait,compare,compact,funding}
})();
if(typeof module!=='undefined')module.exports=RentalGoals;
