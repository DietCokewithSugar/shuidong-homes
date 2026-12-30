const E=require('../src/empire.js'),choose=require('./player37.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const near=(a,b)=>assert(Math.abs(a-b)<Math.max(1,Math.abs(a),Math.abs(b))*1e-8,a+' ≠ '+b);
const check=s=>{assert(E.valid(s));assert(Number.isFinite(E.rate(s))&&Number.isFinite(s.money)&&s.money>=0);assert(!s.adViews)};
const tick=(s,d)=>{while(d>0){let n=Math.min(5,d);E.settle(s,s.stamp+1000*n,true);d-=n} E.honors.refresh(s,E)};
function act(s,a){
 if(!a)return;
 const c=s.city,{t,n,kind:k}=a;
 let r;
 if(k==='buy'){
  assert(n===1||E.owned(s)>=5&&[5,10].includes(n));
  const low=E.marginal(s,c,t,n),cash=s.money,p=E.quote(s,c,t,n),old=E.income(s,c,t);
  r=E.buy(s,c,t,n);
  assert(r&&r.gain>=low*(1-1e-9));near(E.income(s,c,t)-old,r.gain);near(s.money,cash-p)
 }else if(k==='renovate')r=E.improve(s,c,t);
 else if(k==='finish')r=E.finish(s,c,t);
 else if(k==='transfer')r=E.transfer(s,a.from,0,c);
 else if(k==='hire')r=E.hire(s,c);
 else if(k==='promote')r=E.promote(s,c,0);
 else if(k==='budget')r=E.assign(s,c,{target:-1,budget:90,on:true,reserve:0});
 assert(r,JSON.stringify(a));E.honors.refresh(s,E);check(s)
}
function visit(s,c){assert(E.open(s,c));s.city=c;E.honors.refresh(s,E);check(s)}
function journey(seed,style='normal',rounds=11,observer=()=>{},route=[0,1,2,3,4]){
 let s=E.start(seed,0),dice=seed+12,rows=[];
 const roll=()=>((dice=(Math.imul(1664525,dice)+1013904223)>>>0)/2**32);
 for(let r=0;r<rounds;r++){
  E.honors.refresh(s,E);assert.equal(s.runs,r);
  if(style==='rebirth')for(const [i,n] of E.autoLabels.entries())if(n&&s.skills[3]>i&&!s.auto[i]){s.auto[i]=true;tick(s,2)}
  for(let c=0;c<=s.frontier;c++){
   if(c)visit(s,c);
   const start=s.time,base=s.lifetime,auto=s.automatic,seq={},first=[],cash=s.money,opening=E.rate(s);
   let gap=0,last=start,mode=1,taps=0,prev=-1,seen=0,all=0;
   tick(s,3);
   while(!E.complete(s,c)){
    const a=choose(s,style,roll()),action=a?.kind,init=s.automatic;
    let delay=style==='idle'&&s.offices[c].team.length?30:style==='rebirth'?2+Math.floor(roll()*3):3+Math.floor(roll()*5);
    if(a){
     act(s,a);seq[action]=(seq[action]||0)+1;taps++;
     if(action==='buy'&&mode!==a.n){mode=a.n;delay++;taps++}
     if(action==='buy'&&prev!==-1&&Math.abs(prev-a.t)>2)delay+=2;
     if(action==='renovate'||action==='finish'){delay+=2;taps++}
     if(action==='buy')prev=a.t;
     gap=Math.max(gap,s.time-last);last=s.time;
    }
    if(!E.complete(s,c))tick(s,delay);
    if(s.automatic!==init){gap=Math.max(gap,s.time-last);last=s.time}
    if(E.types(s,c)>seen){seen=E.types(s,c);first.push([seen,s.time-start])}
    if(++all>6000||s.time-start>86400)throw Error(JSON.stringify({style,r,c,sec:s.time-start,seq,money:s.money,rate:E.rate(s),counts:s.offices[c].h.map(h=>h?.n)}));
   }
   check(s);
   const rec={seed,style,r,c,sec:s.time-start,opening,cash,rate:E.rate(s),endCash:s.money,local:E.local(s,c),taps,gap,bought:s.lifetime-base,auto:s.automatic-auto,seq,first,counts:s.offices[c].h.map(h=>h.n)};
   rows.push(rec);observer(s,rec);
   tick(s,5)
  }
  if(r+1===rounds)break;
  assert(E.canRebirth(s));tick(s,6);
  const skills=s.skills.slice();
  if(r<5)skills[route[r]]=4;
  s=E.rebirth(s,skills);check(s);
  const reload=JSON.parse(JSON.stringify(s));check(reload);s=E.migrate(reload)
 }
 return rows
}
function invest(s,secs,style){
 const out=[];let spent=0;
 for(let t=0;t<=secs;t+=5){
  if([0,60,300,600,1200].includes(t))out.push({t,cash:s.money,rate:E.rate(s),assets:s.money+spent,units:E.owned(s)});
  if(t===secs)break;
  const a=choose(s,style),cash=s.money;
  act(s,a);spent+=cash-s.money;tick(s,5)
 }
 return out
}
function paired(s,c,style){
 const a=structuredClone(s),b=structuredClone(s);visit(b,c);
 assert.equal(a.money,b.money);assert.equal(E.rate(a),E.rate(b));assert.equal(a.seed,b.seed);
 return {r:s.runs,c,style,old:invest(a,1200,style),next:invest(b,1200,style)}
}
module.exports={journey,paired,act,tick,visit,invest};
if(require.main===module){
 const [styles='normal,smart,explore,stack,rebirth,idle',size='1',dir='work',rounds='11']=process.argv.slice(2);
 fs.mkdirSync(dir,{recursive:true});
 for(const style of styles.split(',')){
  const rows=[],pairs=[];
  for(let i=0;i<+size;i++){
   const seed=95133+i*240601;
   rows.push(...journey(seed,style,+rounds,(s,z)=>{
    if(style==="smart"&&z.r===z.c+1&&z.c<5){const state=structuredClone(s);tick(state,10);pairs.push({seed,...paired(state,z.c+1,style)})}
   }))
  }
  fs.writeFileSync(dir+'/'+style+'.json',JSON.stringify({rows,pairs}));
  const mid=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
  console.log(style,Array.from({length:+rounds},(_,r)=>Array.from({length:Math.min(6,r+1)},(_,c)=>mid(rows.filter(x=>x.r===r&&x.c===c).map(x=>x.sec))).join('/')).join('  '));
  if(pairs.length)console.log('vs',pairs.slice(0,5).map(z=>z.old.map((a,i)=>+(z.next[i].rate/a.rate).toFixed(2))));
 }
}
