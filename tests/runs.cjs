// Active player benchmark. Looks only at visible prices, base rent and milestones.
const E=require('../src/empire.js'),assert=require('node:assert/strict');
const routes={
 income:[0,0,0,0,1,1,3,1,1,3,3,3,2,2,2,2,4,4,4,4],
 auto:[3,3,3,3,2,2,2,0,0,0,0,1,1,1,1,2,4,4,4,4],
 rare:[1,1,1,1,4,4,4,4,0,0,0,0,2,2,2,2,3,3,3,3],
 mix:[0,3,1,0,0,0,1,3,3,3,1,1,2,2,2,2,4,4,4,4]
};
function play(s,delay=4,optional,complete=E.award){
 const events=[],mark={},types=[],branches=[],target=E.goal(s);
 let last=0,longest=0;
 while(!complete(s)){
  const cash=s.money,city=s.offices.length-1;
  for(let c=0;c<=city;c++){
   const local=branches[c]??=[s.time];
   for(let t=0,top=E.maxType(s,c);t<=top;t++){
    types[t]??=s.time;local[t]??=s.time
   }
  }
  if(!mark.agent&&s.offices[0].team.length)mark.agent=s.time;
  if(!mark.city&&city)mark.city=s.offices[1].opened;
  let done='',best=null;
  const offer=(cost,gain,doIt,tag)=>{
   if(cost<=cash&&(!best||gain/cost>best.score))best={score:gain/cost,doIt,tag}
  };
  if(optional?.(s))done="local";
  else if(E.opening(s)?.ready&&s.money<E.fees[city+1]&&E.rate(s)>0){
   done=''
  }else if(E.open(s,city+1)){
   s.city=city+1;branches[s.city]=[s.time];done='city';
   if(s.city===1)mark.city=s.offices[1].opened;
   assert.equal(E.maxType(s,s.city),0);assert.equal(E.count(s,s.city),1)
  }
  else if(E.agentOpen(s,city)&&s.offices[city].team.length===0&&cash>=E.hireCost(s,city)){
   assert.ok(E.hire(s,city));done='agent'
  }else if(s.offices[city].team.length&&cash>4*E.promotionCost(city,s.offices[city].team[0])&&E.promote(s,city,0))done='promote';
  else{
   for(let c=0;c<s.offices.length;c++){
    const top=E.maxType(s,c);
    for(let t=top;t>=Math.max(0,top-3);t--){
     const single=E.price(s,c,t);
     if(cash<single)continue;
     const n=cash>9*single&&E.owned(s)>=5?5:1,price=E.quote(s,c,t,n);
     offer(price,E.boost(s,c,t)*n,()=>E.buy(s,c,t,n),'buy');
     const h=s.offices[c].h[t];
     if(h&&h.n>=E.step(h.lv)){
      const a=E.upgrade(s,c,t);
      offer(a.cost,a.gain,()=>E.improve(s,c,t),'renovate')
     }
    }
   }
   if(best){assert.ok(best.doIt());done=best.tag}
  }
  if(done){events.push(done);longest=Math.max(longest,s.time-last);last=s.time}
  assert.ok(Number.isFinite(s.money)&&s.money>=0);
  E.advance(s,delay);
  assert.ok(Number.isFinite(s.money)&&s.money>=0);
  if(s.time>36000)throw Error('stalled '+s.earned+' / '+target)
 }
 assert.ok(E.valid(s));
 return {t:s.time,mark,types,branches,actions:events.length,longest,n:E.owned(s),auto:s.automatic,cities:s.offices.length,rate:Math.floor(E.rate(s))}
}
function sequence(seed,route,rounds,delay,optional){
 let s=E.start(seed,0);const runs=[];
 for(let i=0;i<rounds&&s.points<20;i++){
  s.auto=s.auto.map((_,n)=>s.skills[3]>n);
  runs.push(play(s,delay,optional));
  const skills=[0,0,0,0,0];
  for(const j of routes[route].slice(0,s.points+E.award(s)))skills[j]++;
  s=E.rebirth(s,skills);assert.ok(E.valid(s))
 }
 return runs
}
function passive(seed){
 const s=E.start(seed,0);
 for(let i=0;i<3;i++){E.buy(s,0,0);E.advance(s,4)}
 while(!E.hire(s,0)){E.advance(s,4);assert.ok(s.time<300)}
 const hired=s.time;
 // Compare the same 30 minutes with one broker on screen and in background.
 const saved=structuredClone(s),units=E.owned(s),window=1800,base=E.rate(s);
 for(let i=0;i<window;i++)E.advance(s,1);
 const gift=E.settle(saved,window*1000);
 assert.equal(gift.orders,0);assert.equal(E.owned(saved),units);
 assert.equal(E.collect(saved).amount,gift.amount);assert.equal(E.collect(saved),null);
 assert.equal(saved.offices[0].cycles[0],0);assert.equal(saved.offices[0].credit,0);
 assert.ok(Math.abs(gift.gross-base*window)<.01);
 assert.ok(s.automatic<=5&&s.offices[0].h.length===1&&E.valid(saved));
 return {t:Math.round(s.time),hired,n:E.owned(s),auto:s.automatic}
}
function pct(values,p=.5){
 const a=values.sort((x,y)=>x-y),i=(a.length-1)*p,k=Math.floor(i);
 return Math.round(a[k]+(a[Math.ceil(i)]-a[k])*(i-k))
}
module.exports={play,sequence,passive,pct};
if(require.main===module){
 const n=+process.argv[2]||30,r=+process.argv[3]||8,d=+process.argv[4]||4;
 for(const name of (process.argv[5]?[process.argv[5]]:Object.keys(routes))){
  const runs=Array.from({length:n},(_,i)=>sequence((95133+i*240601)>>>0,name,r,d));
  const rounds=Math.min(...runs.map(a=>a.length));
  if(name==='mix')console.log('opening before reset',JSON.stringify(Array.from({length:rounds},(_,i)=>{
   const opened=runs.map(a=>a[i].mark.city).filter(Number.isFinite);
   return {count:opened.length,seconds:opened.length?[.1,.5,.9].map(p=>pct(opened.slice(),p)):null}
  })));
  if(n===1)console.log(JSON.stringify(runs[0].slice(0,2)));
  const quantile=(i,key,p=.5)=>pct(runs.map(a=>a[i][key]),p);
  console.log(name,JSON.stringify(Array.from({length:rounds},(_,i)=>[quantile(i,'t',.1),quantile(i,'t'),quantile(i,'t',.9),...['actions','longest','n','auto','cities'].map(k=>quantile(i,k))])))
 }
 if(!process.argv[5]){
  const through=Array.from({length:n},(_,i)=>{
   const s=E.start((95133+i*240601)>>>0,0);
   play(s,d,undefined,s=>s.offices.length===E.cities.length);
   return s.offices.map(o=>o.opened)
  });
  console.log('through six cities',E.cities.map((_,c)=>pct(through.map(row=>row[c]))));
  const idle=Array.from({length:n},(_,i)=>passive((95133+i*240601)>>>0));
  console.log('passive',JSON.stringify([.1,.5,.9].map(p=>pct(idle.map(x=>x.t),p))),pct(idle.map(x=>x.n)),pct(idle.map(x=>x.auto)))
 }
}
