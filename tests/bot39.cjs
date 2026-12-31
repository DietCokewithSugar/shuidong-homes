// Standalone play through the public economy operations. No asset writes or RNG lookahead.
const E=require('../src/empire'),G=require('../src/rental-goals'),fs=require('fs'),A=require('node:assert/strict');
const styles=['normal','smart','stack','luxury','idle','rush','album','casual'];
const rounds=[1,2,3,4,5,10,20,50,100];
const save=(file,obj)=>fs.writeFileSync(file+'.json',JSON.stringify(obj));
function refresh(s){E.honors.refresh(s,E);E.markPeak(s)}
function wait(s,secs){
 while(secs>0){let dt=Math.min(5,secs);E.settle(s,s.stamp+dt*1000,true);refresh(s);secs-=dt}
}
function visit(s,c){A(s.offices[c]);s.city=c;refresh(s)}
function act(s,t,n=1){
 const c=s.city;
 A(n===1||E.owned(s)>=5&&([5,10,100].includes(n)||n===E.maxBuy(s,c,t)));
 const before=E.cash(s),expected=E.due(s,c,t,n),min=E.marginal(s,c,t,n),v=E.buy(s,c,t,n);
 A(v,'denied '+JSON.stringify([c,t,n,s.money,E.quote(s,c,t,n)]));A.equal(before-E.cash(s),expected);
 A(v.gain>=min*(1-1e-12));refresh(s);return v
}
function decision(s,style,rand){
 const c=s.city,o=s.offices[c],m=s.money,guide=G.next(E,s);
 if(guide)return guide.cost>m?null:{k:guide.kind,t:guide.t,n:1};
 const options=[],missing=[],renos=[];
 for(let t=0;t<10;t++){
  const h=o.h[t],cost=E.price(s,c,t);
  if(h){
   const w=h.n>=E.step(h.lv)?E.upgrade(s,c,t):E.finishOffer(s,c,t);
   if(w&&w.cost<=m*.45)renos.push({...w,k:h.n>=E.step(h.lv)?'renovate':'finish',t})
  }
  if(cost>m)continue;
  if(!h)missing.push({k:'buy',t,n:1,cost});
  for(const n of (E.owned(s)<5?[1]:[1,5,10,100])){
   const price=E.quote(s,c,t,n);if(price>m)break;
   options.push({k:'buy',t,n,cost:price})
  }
 }
 if(style==='idle'&&s.runs&&E.agentOpen(s,c)){
  if(!o.team.length&&E.canHire(s,c)&&E.hireCost(s,c)<=m)return {k:'hire'};
  if(o.team.length&&o.budget!==90)return {k:'budget'};
  if(o.team.length&&E.promotionCost(c,o.team[0],s)<=m*.25)return {k:'promote'};
  if(o.team.length&&!missing.length&&rand()<.85)return null
 }
 if(missing.length){
  if(style==='album')return missing[0];
  if(style!=='casual'||rand()<.78)return missing.at(-1)
 }
 if(renos.length&&rand()<(style==='stack'?.86:style==='rush'?.08:.4))return renos.at(-1);
 if(!options.length)return missing.at(-1)||null;
 const viable=options.filter(a=>a.cost>=E.rate(s)*.32||!o.h[a.t]);
 if(!viable.length)return missing.at(-1)||null;
 if(style==='casual')return viable[Math.floor(rand()*viable.length)];
 if(style==='luxury')return viable.filter(a=>a.n===1).at(-1)||viable.at(-1);
 if(style==='stack'){
  const last=viable.at(-1).t,focus=viable.filter(a=>a.t===Math.max(0,last-1));
  if(focus.length)return focus.at(-1)
 }
 if(style==='smart'){
  const score=a=>E.marginal(s,c,a.t,a.n)/a.cost**.94;
  return viable.sort((a,b)=>score(b)-score(a))[0]
 }
 if(style==='normal'&&rand()<.22)return viable[Math.floor(rand()*viable.length)];
 return viable.sort((a,b)=>b.cost-a.cost)[0]
}
function journey(style,seed,runs,observe=()=>{},trace=false,carPlay=null){
 let s=E.start(seed,1800000000000),d=seed*13>>>0;
 const rand=()=>((d=(Math.imul(1664525,d)+1013904223)>>>0)/2**32);
 const path=[],inputs=[];
 for(let r=0;r<=runs;r++){
  const c=s.city,start=s.money,seq={},begin=s.lifetime;
  A.equal(c,Math.min(r,5));A.equal(s.runs,r);A(E.valid(s));
  if(carPlay)carPlay(s);refresh(s);wait(s,3);
  let last=-1,q=1,maxGap=0,at=s.time,rare=null,first=null;
  if(r){
   A.equal(start,0);A.equal(s.money,0);A.equal(E.cash(s),0n);A.equal(E.rateX(s),0n);
   A(E.claimStarter(s));A(!E.claimStarter(s));A.equal(E.cash(s),0n);A(E.rateX(s)>0n);A(E.valid(s));
   refresh(s);seq.starter=1;first=s.time;last=0;
   if(trace)inputs.push([r,c,s.time,'starter',0,1,s.money,E.rate(s)]);wait(s,4);
  }
  let safety=0;
  while(!E.complete(s,c)){
   if(++safety>3500||s.time>15000)throw Error(JSON.stringify({style,r,c,time:s.time,money:s.money,h:s.offices[c].h.map(z=>z?.n)}));
   const a=decision(s,style,rand);
   let delay=(style==='rush'?2:3)+Math.floor(rand()*(style==='casual'?8:4));
   if(a){
    const {k,t,n}=a;
    if(k==='buy'){
     if(q!==n){q=n;delay+=2}
     if(last>=0&&Math.abs(t-last)>2)delay+=2;
     const v=act(s,t,n);last=t;
     if(v.best.q>=2)rare??=s.time;
     first??=s.time
    }else if(k==='renovate'){A(E.improve(s,c,t));delay+=2}
    else if(k==='finish'){A(E.finish(s,c,t));delay+=2}
    else if(k==='hire')A(E.hire(s,c));
    else if(k==='budget')A(E.assign(s,c,{target:-1,budget:90,on:true,reserve:0}));
    else if(k==='promote')A(E.promote(s,c,0));
    if(carPlay)carPlay(s);refresh(s);
    if(trace)inputs.push([r,c,s.time,k,t,n,s.money,E.rate(s)]);
    seq[k]=(seq[k]||0)+1;maxGap=Math.max(maxGap,s.time-at);at=s.time
   }else if(style==='idle'&&E.hired(s))delay=30;
   if(!E.complete(s,c))wait(s,delay)
  }
  A(E.valid(s)&&E.canRebirth(s)&&!s.adViews&&!s.gift);
  path.push({r,c,start,sec:s.time,seq,first,rare,maxGap,auto:s.automatic,units:s.lifetime-begin,cash:s.money,rate:E.rate(s),skills:s.skills.slice()});
  observe(s);
  if(r===runs)break;
  wait(s,8);
  const priority=({idle:[2,3,0,1,4],album:[4,1,0,3,2],stack:[1,0,2,4,3],casual:[3,1,0,2,4]})[style]||[0,1,2,3,4];
  const skills=s.skills.slice();if(r<5)skills[priority[r]]=4;
  const a=E.rebirth(s,skills);A(a&&E.valid(a));s=E.migrate(JSON.parse(JSON.stringify(a)));A(E.valid(s))
 }
 return {style,seed,path,inputs}
}
if(require.main===module){
 const [dir='work/routes',size='1',roundCount='100',only]=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 for(const style of only?[only]:styles)for(let k=0;k<+size;k++){
  const seed=391221+8857*k,name=dir+'/'+style+'-'+k;
  const data=journey(style,seed,+roundCount,s=>{
   if(rounds.includes(s.runs))save(name+'-r'+s.runs,s)
  },k===0);save(name,data);
  console.log(style,k,data.path.slice(0,7).map(a=>a.sec).join('/'),data.path.at(-1).sec,data.path.reduce((t,a)=>t+a.auto,0))
 }
}
module.exports={E,refresh,wait,visit,act,rounds,styles,journey,save};
