const E=require('../src/empire.js'),{journey,act,tick,visit}=require('./journeys37.cjs'),assert=require('assert/strict'),fs=require('fs');
const out=process.argv[2]||'work/final';
fs.mkdirSync(out,{recursive:true});
const routes=[[2,0,1,3,4],[3,2,0,1,4],[1,4,0,2,3],[4,0,1,2,3]],extra=[],idle=[],stress=[];
function passive(stock,city){
 const a=structuredClone(stock);
 if(city!==a.city){visit(a,city);tick(a,5)}
 // Human hands over just after the first hire. Buy the first shop many
 // times and wait normally if necessary. No other management thereafter.
 while(!E.agentOpen(a,city)){
  const cost=E.price(a,city,0);
  if(a.money<cost)tick(a,Math.ceil((cost-a.money)/E.rate(a)));
  act(a,{kind:'buy',n:1,t:0});tick(a,4)
 }
 if(a.money<E.hireCost(a,city))tick(a,Math.ceil((E.hireCost(a,city)-a.money)/E.rate(a)));
 act(a,{kind:'hire'});tick(a,2);act(a,{kind:'budget'});
 while(a.offices[city].team[0]<7&&E.promotionCost(city,a.offices[city].team[0],a)<a.money*.5){act(a,{kind:'promote'});tick(a,2)}
 const init=a.automatic,cash=a.money,rate=E.rate(a),types=E.types(a,city),rank=a.offices[city].team[0],first=E.owned(a);
 tick(a,1800);assert(E.valid(a)&&a.automatic>init&&E.rate(a)>rate);
 assert.equal(E.owned(a)-first,a.automatic-init);
 idle.push({r:a.runs,c:city,cash,rate,types,rank,orders:a.automatic-init,endRate:E.rate(a),endCash:a.money,endTypes:E.types(a,city)})
}
function many(base,c,t=2){
 const a=structuredClone(base);if(c!==a.city)visit(a,c);
 // 1000+ copies, ×10/×5/×1 only. A player's time is not the clock used
 // by the test runner. Exactly the same foreground rent ticks pay all costs.
 const h=()=>a.offices[c].h[t];
 const first=h()?.n||0,start=a.time;
 const rows=[];
 for(const target of [5,10,25,50,100,120,138,200,500,1000]){
  if(target<=first)continue;
  while((h()?.n||0)<target){
   const left=target-(h()?.n||0),n=left>=10?10:left>=5?5:1;
   const cost=E.quote(a,c,t,n),dt=Math.max(0,Math.ceil((cost-a.money)/E.rate(a)));
   if(dt>1e5)throw Error('expensive '+dt);
   tick(a,dt);
   act(a,{kind:'buy',t,n});tick(a,4);
   while(h().n>=E.step(h().lv)){
    const q=E.upgrade(a,c,t);
    tick(a,Math.max(0,Math.ceil((q.cost-a.money)/E.rate(a))));
    act(a,{kind:'renovate',t});tick(a,2);
    const f=E.finishOffer(a,c,t);
    tick(a,Math.max(0,Math.ceil((f.cost-a.money)/E.rate(a))));
    act(a,{kind:'finish',t});tick(a,2)
   }
  }
  const cost=E.price(a,c,t),gain=E.marginal(a,c,t);
  assert(Number.isFinite(cost/gain)&&cost/gain>0);
  rows.push({n:h().n,cost,gain,payback:cost/gain,level:h().lv,time:a.time-start})
 }
 stress.push({r:a.runs,c,t,first,rows})
}
const n=+process.argv[3]||3;
for(const route of routes){
 const data=[];
 for(let i=0;i<n;i++){
  const seed=95133+i*240601;
  data.push(...journey(seed,'rebirth',11,()=>{},route))
 }
 extra.push({route,data});console.log('talents',route,data.length)
}
journey(95133,'normal',11,(s,z)=>{
 if(z.r===10||z.r===5){
  if(z.c===0){passive(s,0);many(s,0,9)}
  if(z.c!==5){passive(s,z.c+1);many(s,z.c+1)}
 }
});
fs.writeFileSync(out+'/extra.json',JSON.stringify({extra,idle,stress}));
console.log(idle.map(x=>[x.r,x.c,x.rank,x.orders,x.endTypes]));
console.log(stress.map(x=>[x.r,x.c,Math.round(x.rows.at(-1).payback)]))
