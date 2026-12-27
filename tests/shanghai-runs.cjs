// Play past the first prestige and fork each actual Shanghai arrival.
const assert=require('node:assert/strict'),E=require('../src/empire.js'),B=E.business,X=B.exchange;
const {play,pct}=require('./runs.cjs');
const modes=['skip','early','high','net','look','bank','agency'];
function playMarket(s,mode,delay,actions){
 const start=s.offices[3].opened;const phases=[0,0,0,0],prices=[0,0,0];let mastered=null,wins=null,plan=null,attempts=0,issued=0,previews=0;
 // One decision per inspection, mode, purchase, style, renovation, visit,
 // pricing, review and signature. Arrivals and replies allow other activities.
 let step=0,ordinary=false;
 const act=s=>{
  if(mode==='skip'||E.opening(s)?.ready)return false;
  if(mode==='look')return actions.has(s.time);
  if(!B.entry(s,3).started)return B.start(s,3);
  const a=X.live(s)[0];
  if(a){
   if(a.style<0&&step++===0)return true;
   if(a.style<0)return B.remodel(s,3,a.id,a.who[plan.j]);
   if(X.waiting(s,a)||X.due(a,plan.j)>s.time)return false;
   if(!a.ask&&step++<4)return true;
   if(!a.ask&&plan.k)return X.ask(s,a.id,plan.j,plan.k);
   if(a.ask&&step++===5)return true;
   const v=X.final(s,a,plan.j);
   assert.ok(X.close(s,a.id,plan.j,v.cash));prices[plan.k]++;
   if(mode==='bank')s.money-=Math.max(0,v.profit);
   if(B.mastered(s,3)&&mastered==null){mastered=s.time-start;wins=B.entry(s,3).wins}
   return true
  }
  if(X.slots(s).length>=2)return false;
  let best=null;
  for(const card of X.board(s)){
   const agency=mode==='agency'&&card.i<2&&issued<2;
   if(mode==='agency'&&issued<2&&!agency)continue;
   if(mode==='agency'&&s.money<card.price+card.repair+14*X.U&&!agency)continue;
   card.agency=agency;
   for(const j of mode==='early'?[0]:[0,1]){
    const style=card.who[j],cost=(agency?0:card.price+card.repair)+X.cost(style);
    if(s.money<cost)continue;
    for(const row of X.options(card,j,s.time+delay*10,style).rows){
     if(mode==='early'&&row.k||mode==='high'&&row.k!==2)continue;
     const score=mode==='high'?row.yes.quote:row.expected;
     if(!best||score>best.score)best={i:card.i,k:row.k,j,agency,score}
    }
   }
  }
  if(!best)return false;
  if(previews++<2)return true;
  previews=step=0;plan=best;attempts++;phases[X.phase(s.time)]++;if(plan.agency)issued++;assert.ok(B.acquire(s,3,plan.i,plan.agency));return true
 };
 // A player also buys ordinary properties. Always leave the following
 // decision free for reinvestment, even with a full list of available bids.
 play(s,delay,s=>{
  if(ordinary){ordinary=false;return false}
  ordinary=act(s);if(mode==='net'&&ordinary)actions.add(s.time);return ordinary
 },s=>s.offices.length>=5);
 const d=B.estate(s,3);
 return [s.offices[4].opened-start,mastered,attempts,d?.profit||0,wins,phases,prices]
}
function sample(n,delay){
 const rows=Object.fromEntries(modes.map(m=>[m,[]]));
 for(let i=0;i<n;i++){
  const s=E.start(95133+i*240601,0);
  play(s,delay,undefined,s=>s.offices.length===4);
  const json=JSON.stringify(s),actions=new Set();
  for(const mode of modes)rows[mode].push(playMarket(JSON.parse(json),mode,delay,actions))
 }
 const result={};
 for(const [mode,list] of Object.entries(rows)){
  const wins=list.filter(r=>r[1]!==null);
  const totals=k=>list[0][k].map((_,i)=>list.reduce((v,r)=>v+r[k][i],0));
  const stats=(rows,k)=>rows.length?[.1,.5,.9].map(p=>pct(rows.map(r=>r[k]),p)):null;
  result[mode]={toNY:stats(list,0),graduates:wins.length,mastered:stats(wins,1),wins:stats(wins,4),
   projects:stats(list,2),cash:stats(list,3),phases:totals(5),prices:totals(6)}
 }
 return result
}
if(require.main===module){
 const n=+process.argv[2]||30;
 for(const delay of process.argv.slice(3).map(Number).concat(process.argv.length<4?[4]:[])){
  const stats=sample(n,delay);console.log(n,delay,JSON.stringify(stats));
  if(delay===4&&n>=300)for(const v of Object.values(stats))assert.ok(Math.abs(v.toNY[1]/stats.skip.toNY[1]-1)<.05)
 }
}
