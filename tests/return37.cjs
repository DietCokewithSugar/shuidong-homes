// Independent spot checks. All entry states come from real purchases in journey().
const E=require('../src/empire.js'),{journey,act,tick,visit}=require('./journeys37.cjs');
const fs=require('fs'),assert=require('node:assert/strict');
const dir=process.argv[2]||'work/final';
fs.mkdirSync(dir,{recursive:true});
function best(s,c){
 const offers=[];
 for(let t=0;t<10;t++)for(const n of [1,5,10]){
  const cost=E.quote(s,c,t,n);
  if(cost>s.money)continue;
  const gain=E.marginal(s,c,t,n);
  offers.push({c,t,name:E.label(c,t),n,cost,gain,payback:cost/gain})
 }
 const top=offers.sort((a,b)=>b.gain-a.gain)[0];
 assert(top);
 const buyer=structuredClone(s);buyer.city=c;
 const prior=E.rate(buyer);
 act(buyer,{kind:'buy',t:top.t,n:top.n});
 top.actual=E.rate(buyer)-prior;
 assert(top.actual>=top.gain*(1-1e-9));
 return top
}
const trials=[],breaks=[];
for(let k=0;k<12;k++){
 const seed=95133+k*240601;
 journey(seed,'normal',11,(s,z)=>{
  if(z.c<s.frontier){
   const a=structuredClone(s);tick(a,5);visit(a,z.c+1);tick(a,15);
   if(z.r===1&&a.money<106e8)tick(a,Math.ceil((106e8-a.money)/E.rate(a)));
   trials.push({seed,r:z.r,c:z.c+1,money:a.money,old:best(a,z.c),next:best(a,z.c+1)})
  }
  if(k>0||![5,10].includes(z.r))return;
  // Close for 2 minutes, half an hour or a whole night. Load, collect, and
  // make one decision, without modifying balances or injecting a receipt.
  for(const away of [120,1800,28800]){
   const a=E.migrate(JSON.parse(JSON.stringify(s))),start=a.money,orders=a.automatic;
   E.settle(a,a.stamp+1000*away,false);
   const g=a.gift;assert(g&&g.seconds===Math.min(1200,away));
   assert(a.automatic===orders&&g.orders===0);
   const reload=E.migrate(JSON.parse(JSON.stringify(a)));
   const item=E.collect(reload);assert(item&&E.collect(reload)===null);
   assert(Math.abs(reload.money-start-item.amount)<=1e-8*reload.money);
   assert(E.valid(reload));const b=best(reload,z.c);
   breaks.push({r:z.r,c:z.c,away,seconds:g.seconds,amount:g.amount,orders:g.orders,money:reload.money,b})
  }
 })
}
assert.equal(trials.length,480);assert.equal(breaks.length,36);
fs.writeFileSync(dir+'/return.json',JSON.stringify({trials,breaks}));
console.log(trials[0],breaks.length);
