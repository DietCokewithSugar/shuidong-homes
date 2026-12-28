// Paired openings. No jobs, agents, offline income or city bonuses.
const E=require('../src/empire.js'),G=require('../src/rental-goals.js');
const assert=require('node:assert/strict');
const runs=Number(process.argv[2]||1000);
const data={},mark=(name,value)=>(data[name]??=[]).push(value);
const until=(s,amount)=>E.advance(s,G.wait(s,amount,E.rate(s)));
const finishLine=(s,start,label)=>{
 until(s,E.price(s,0,1));assert.ok(E.buy(s,0,1));
 assert.ok(E.valid(s));assert.equal(s.plan,undefined);
 mark(label+' seconds',s.time-start);mark(label+' rent',E.rate(s));
 return s.time-start
};
const routes={};
for(let i=1;i<=runs;i++){
 const s=E.start(i*10167,0);
 for(let step=0;step<6;step++){
  const g=G.next(E,s);
  assert.ok(g);until(s,g.cost);
  if(g.kind==='renovate')assert.ok(E.improve(s,0,0));
  else assert.ok(E.buy(s,0,0))
 }
 const start=s.time,offer=E.finishOffer(s,0,0),q=G.compare(E,s,0,1,0);
 mark('time of renovation',start);
 const direct=structuredClone(s),extra=structuredClone(s),fitted=structuredClone(s),gold=structuredClone(s);
 assert.ok(E.pin(direct,0,1));
 const dt=finishLine(direct,start,'direct');
 assert.equal(dt,q.direct);
 // Same decision point, same roll, no artificial time advance from the camera.
 assert.ok(E.pin(gold,0,1));
 const album=Array(12).fill(0);album[0]=2;
 const r=E.redeemSeals(gold,album);
 assert.ok(r.amount>=64);assert.equal(E.redeemSeals(gold,album),null);
 const gt=finishLine(gold,start,'gold');assert.ok(gt<dt);
 assert.equal(gold.seed,direct.seed);
 mark('first gold saves seconds',dt-gt);mark('first gold cash',r.amount);
 until(extra,q.cost);mark('next purchase',extra.time-start);
 assert.ok(E.buy(extra,0,0));
 const at=finishLine(extra,start,'extra');assert.ok(at<=q.via);
 until(fitted,offer.cost);mark('first furnishing',fitted.time-start);
 assert.ok(E.finish(fitted,0,0));
 const ft=finishLine(fitted,start,'fitted');assert.equal(ft,q.fitted);
 for(const [name,value] of [['extra',at],['fitted',ft]]){
  const results=routes[name]??={earlier:0,equal:0,later:0};
  results[value<dt?'earlier':value>dt?'later':'equal']++
 }
}
const stats={};
for(const [k,values] of Object.entries(data)){
 values.sort((a,b)=>a-b);
 stats[k]=[.1,.5,.9].map(p=>+values[Math.floor(values.length*p)].toFixed(3))
}
console.log(JSON.stringify({runs,seedStep:10167,stats,routes},null,2));
