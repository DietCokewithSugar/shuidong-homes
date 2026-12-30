const E=require('../src/empire.js');
function fill(s,c=s.offices.length-1){
 const o=s.offices[c];s.money=E.modern(s)&&c>=1?E.price(s,c,9)*2000:1e19;s.earned=o.earned=1e19;
 for(let t=0;t<10;t++)if(!o.h[t]&&!E.buy(s,c,t))throw Error('fixture '+c+' '+t)
}
function clearRun(s){
 for(;;){
  fill(s);
  if(E.frontier(s)===s.offices.length-1)return;
  if(!E.open(s,s.offices.length))throw Error('fixture city')
 }
}
// Recreate the legacy constructor and opening gift in memory for migration tests.
// There is no serialized player save or alternate launch mode in the project.
function sixCities(){
 const s=E.start(19,0);
 delete s.frontier;delete s.mapSeed;
 E.buy(s,0,0,3);s.money=s.earned=s.offices[0].earned=1e14;
 const fees=[0,1500000,75000000,3400000000,150000000000,6000000000000];
 for(let c=1;c<6;c++){
  s.time+=1801;
  s.offices.push({...E.start(19,0).offices[0],opened:s.time,earned:s.earned});
  const cash=s.money;E.buy(s,c,0);s.money=cash-fees[c]
 }
 for(let c=0;c<5;c++){E.buy(s,c,0,10);E.buy(s,c,1,3)}
 return s
}
module.exports={fill,clearRun,sixCities}
