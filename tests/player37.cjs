// One decision per interval. No future roll, seed inspection, save edits or free purchases.
const E=require('../src/empire.js'),G=require('../src/rental-goals.js');
function choose(s,style,roll=0.5){
 const c=s.city,o=s.offices[c],money=s.money,guide=G.next(E,s);
 if(style==='single'){const options=E.catalog[c].map((_,t)=>t).filter(t=>E.price(s,c,t)<=money);const t=options.filter(x=>!o.h[x]).at(-1)??E.pick(s,c,money)?.t;return t===undefined?null:{kind:'buy',t,n:1}}
 if(guide)return guide.cost>money?null:{kind:guide.kind,t:guide.t,n:1};
 const offers=[],cash=money,all=E.owned(s),top=E.maxType(s,c),complete=E.complete(s,c);
 const push=(kind,t,n,cost,gain)=>{
  if(cost<=cash)offers.push({kind,t,n,cost,gain})
 };
 for(let t=0;t<=top;t++){
  const h=o.h[t],n=h?.n||0;
  if(h){
   const q=E.upgrade(s,c,t),f=E.finishOffer(s,c,t);
   if(n>=q.need)push('renovate',t,1,q.cost,q.gain);
   else if(f)push('finish',t,1,f.cost,f.gain);
  }
  for(const k of all<5?[1]:[1,5,10]){
   const p=E.quote(s,c,t,k);
   if(p>cash)break;
   push('buy',t,k,p,E.marginal(s,c,t,k))
  }
 }
 const vacancies=offers.filter(a=>a.kind==='buy'&&a.n===1&&!o.h[a.t]);
 if(!complete&&vacancies.length>0&&(style==='explore'||!o.h.length||vacancies.at(-1).cost>=cash*.001||o.h[9])){
  return vacancies.at(-1)
 }
 if(style==='stack'&&o.h.length){
  const last=o.h.findLastIndex(Boolean);
  const option=offers.filter(a=>a.t===last);
  if(option.length&&o.h[last].n<40)return option[0].kind!=='buy'?option[0]:option.at(-1);
  if(!option.length&&o.h[last].n<40)return null
 }
 if(style==='idle'&&s.runs){
  if(!o.team.length&&E.agentOpen(s,c)){
   const from=s.offices.findIndex(a=>a.team.length);
   if(from!==-1)return {kind:'transfer',from};
   if(E.canHire(s,c)&&E.hireCost(s,c)<=cash)return {kind:'hire'}
  }
  if(o.team.length){
   if(o.budget<90)return {kind:'budget'};
   if(o.team[0]<7&&E.promotionCost(c,o.team[0],s)<=cash*.25)return {kind:'promote'};
   return null
  }
 }
 if(!offers.length)return null;
 const rate=E.rate(s);
 // A person sometimes saves up. Ignore micro-buys worth less than a
 // fraction of one second of current rent, except to fill an album.
 const useful=offers.filter(a=>a.gain>=rate*(style==='smart'?.004:.012)||!rate);
 if(!useful.length)return vacancies.at(-1)||null;
 if(style==='normal'&&roll<.22)return useful[Math.min(useful.length-1,Math.floor(roll/.22*useful.length))];
 const score=a=>style==='smart'?a.gain/a.cost*a.cost**.16:style==='explore'?a.t+Math.min(.99,a.gain/(1+rate)):a.gain/a.cost**.42;
 return useful.sort((a,b)=>score(b)-score(a))[0]
}
module.exports=choose
