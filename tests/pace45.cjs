// Counterfactual play, same seed and same milestones. No artificial money,
// boosted timers, video rewards, agents, offline claim, title claim or gear.
const {E,act,refresh}=require('./bot39.cjs'),G=require('../src/rental-goals'),F=require('../src/forecast'),A=require('node:assert/strict');
function play(seed,style){
 let s=E.start(seed,1810000000000),orders=0,extras=0,largest=0;
 const times=[],types=[];
 function wait(seconds){E.advance(s,seconds);refresh(s)}
 for(let c=0;c<6;c++){
  refresh(s);wait(3);
  if(c){A.equal(E.cash(s),0n);A.equal(E.rateX(s),0n);A(E.claimStarter(s));refresh(s);wait(3)}
  let steps=0;
  while(!E.complete(s,c)){
   A(++steps<4000,'stalled in '+c);
   const guide=G.next(E,s);
   if(guide){
    if(guide.cost>s.money)wait(Math.ceil((guide.cost-s.money)/E.rate(s)));
    if(guide.kind==='buy'){act(s,guide.t);orders++}else {A(E.improve(s,c,guide.t));refresh(s)}
    wait(3);continue
   }
   const g=F.target(E,s);
   A(g&&g.c===c&&Number.isFinite(g.ms));
   if(g.ms===0){
    const next=F.forOrder(E,s,g.t),via=F.offer(E,s,next,g.t);
    act(s,g.t);orders++;A.equal(F.receipt(E,s,g),null);
    const after=F.receipt(E,s,next);
    if(after){
     A.equal(after.t,F.target(E,s).t);
     A(after.to<=via.to)
    }else A(E.complete(s,c))
   }
   else {
    const q=style==='save'?null:F.best(E,s,g,style==='bulk'&&E.owned(s)>=5?[1,5,10,100,0][steps%5]:1);
    if(q){
     A(q.seconds>=3);act(s,q.i,q.n);orders++;extras++;
     const post=F.receipt(E,s,g);
     A(post.seconds>=q.seconds&&post.to===Math.ceil(F.target(E,s).ms/1000));
     largest=Math.max(largest,post.seconds)
    }else{
     const elapsed=Math.ceil(g.ms/1000);
     wait(style==='save'?elapsed:Math.min(elapsed,3));continue
    }
   }
   A(E.cash(s)>=0n);if(!E.complete(s,c))wait(3)
  }
  A(E.valid(s));A(E.canRebirth(s));A(!s.adViews&&!s.gift);A(E.rateX(s)>0n);
  A(s.honors.got.includes('city'+c));A(new Set(s.honors.got).size===s.honors.got.length);
  times.push(s.time);types.push(E.types(s));
  if(c<5){
   const skills=s.skills.slice();skills[c]=4;
   s=E.rebirth(s,skills);A(s&&E.valid(s));s=E.restore(JSON.parse(JSON.stringify(s)));A(s&&E.valid(s))
  }
 }
 return {times,total:times.reduce((x,y)=>x+y),types,orders,extras,largest}
}
const n=+(process.argv[2]||8),table={};
for(const style of ['save','invest','bulk']){
 const data=Array.from({length:n},(_,i)=>play(391221+8857*i,style));
 const secs=data.map(v=>v.total);
 table[style]={n,min:Math.min(...secs),max:Math.max(...secs),mean:Math.round(secs.reduce((a,b)=>a+b)/n),
  avgCity:E.cities.map((_,i)=>Math.round(data.reduce((a,v)=>a+v.times[i],0)/n)),orders:data.reduce((a,v)=>a+v.orders,0),extras:data.reduce((a,v)=>a+v.extras,0)};
}
A(table.invest.extras>0&&table.bulk.extras>0);
console.log(JSON.stringify(table,null,2))
