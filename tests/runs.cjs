// Active player benchmark. Looks only at visible prices, base rent and milestones.
const E=require('../src/empire.js'),assert=require('node:assert/strict');
const routes={
 income:[0,0,0,0,1,1,3,1,1,3,3,3,2,2,2,2,4,4,4,4],
 auto:[3,3,3,3,2,2,2,0,0,0,0,1,1,1,1,2,4,4,4,4],
 rare:[1,1,1,1,4,4,4,4,0,0,0,0,2,2,2,2,3,3,3,3],
 mix:[0,3,1,0,0,0,1,3,3,3,1,1,2,2,2,2,4,4,4,4]
};
// Only actions shown by the game. Prefer the first purchase of a new type,
// otherwise compare current marginal rent per yuan in the most recent tiers.
function play(s,delay=4){
 const c=s.offices.length-1,o=s.offices[c],start=s.time,types=[];
 let last=start,longest=0,actions=0;
 while(!E.complete(s,c)){
  const top=E.maxType(s,c),cash=s.money;
  let choice=null;
  const offer=(cost,gain,run)=>{
   if(cost<=cash&&(!choice||gain/cost>choice.score))choice={score:gain/cost,run}
  };
  for(let t=top;t>=0;t--){
   const h=o.h[t],price=E.price(s,c,t);
   if(!h){offer(price,Infinity,()=>E.buy(s,c,t));continue}
   if(t<top-2)continue;
   const n=cash>=E.quote(s,c,t,5)&&h.n>=5?5:1;
   offer(E.quote(s,c,t,n),E.boost(s,c,t)*n,()=>E.buy(s,c,t,n));
   if(h.n>=E.step(h.lv)){
    const a=E.upgrade(s,c,t);offer(a.cost,a.gain,()=>E.improve(s,c,t))
   }
   const f=E.finishOffer(s,c,t);if(f)offer(f.cost,f.gain,()=>E.finish(s,c,t))
  }
  if(E.canHire(s,c)&&!o.team.length&&cash>=E.hireCost(s,c))choice={run:()=>E.hire(s,c)};
  if(choice){
   assert.ok(choice.run());actions++;longest=Math.max(longest,s.time-last);last=s.time;
   if(types.length<E.types(s,c))types.push(s.time-start)
  }
  E.honors.refresh(s,E);
  assert.ok(Number.isFinite(s.money)&&s.money>=0);
  if(s.time-start>36000)throw Error('stalled '+c+' '+top);
  if(!E.complete(s,c))E.advance(s,delay)
 }
 assert.ok(E.valid(s));
 return {t:Math.round(s.time-start),longest,actions,types}
}
function sequence(seed,route,rounds,delay){
 let s=E.start(seed,0);const runs=[];
 for(let i=0;i<rounds;i++){
  E.honors.refresh(s,E);
  s.auto=s.auto.map((_,n)=>!!E.autoLabels[n]&&s.skills[3]>n);
  const cities=[];
  for(let c=0;c<=s.frontier;c++){
   if(c){assert.ok(E.open(s,c));s.city=c;assert.equal(E.count(s,c),0)}
   cities.push(play(s,delay))
  }
  runs.push(cities);
  const skills=[0,0,0,0,0];
  for(const j of routes[route].slice(0,s.points+E.award(s)))skills[j]++;
  s=E.rebirth(s,skills);assert.ok(E.valid(s));assert.equal(E.owned(s),0)
 }
 return runs
}
module.exports={play,sequence};
if(require.main===module){
 const [seeds=3,rounds=6,delay=4]=process.argv.slice(2).map(Number);
 const mid=arr=>arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)];
 for(const route in routes){
  const batch=Array.from({length:seeds},(_,i)=>sequence(95133+i*240601,route,rounds,delay));
  console.log(route,Array.from({length:rounds},(_,r)=>batch[0][r].map((_,c)=>mid(batch.map(b=>b[r][c].t))).join('/')).join(' '));
  const elapsed=batch.map(r=>r.slice(0,6).flat().reduce((n,c)=>n+c.t,0)).sort((a,b)=>a-b);
  console.log('six cities (minutes) p10/p50/p90',...[.1,.5,.9].map(p=>Math.round(elapsed[Math.floor(p*elapsed.length)]/60)));
  const a=batch.map(b=>b[0][0]);console.log('first',mid(a.map(t=>t.actions)),'actions, longest',mid(a.map(t=>t.longest)),Math.max(...a.map(t=>t.longest)),'s, range',Math.min(...a.map(t=>t.t)),Math.max(...a.map(t=>t.t)));
 }
}
