// Natural first company. All policies fork the very same fifth-city save.
// Times are seconds from opening Manhattan. Money and rates are in 亿 and 亿/s.
const assert=require('node:assert/strict'),E=require('../src/empire.js'),B=E.business;
const {play,pct}=require('./runs.cjs');
const modes=['skip','mixed','browse','legacy119','commission','quick','bank','hold','only'];
const ladder=[[0,1],[0,0],[4,1],[2,0],[3,1],[1,0]];
const unit=1e8,deadline=2400;

// Match the visible cash aim first, then compare 60s project receipts. Without
// an imminent funding gap, keep at least 40% of our wing for later operations.
function choose(s,i,mode,nextCost){
 const first=B.proposal(s,4,i,mode);
 const gap=Math.max(0,nextCost-(s.money-first.cost));
 const keep=gap?0:Math.round(.4*first.share);
 let best;
 for(let lease=0;lease<=(i===0?3:1);lease++){
  const p=B.tower.preview(s,i,mode,lease);
  for(let tier=0;tier<3;tier++){
   const v=B.tower.sale(s,p,tier,keep),short=Math.max(0,gap-v.cash);
   const score=v.cash+v.after*60+(v.rate-v.after)*Math.min(60,p.term||0);
   assert.ok(Number.isFinite(score));
   if(!best||short<best.short||short===best.short&&score>best.score)best={lease,tier,keep,short,score}
  }
 }
 return best
}

function develop(s,delay,mode,actions,initial){
 const office=s.offices[4],start=office.opened,only=mode==='only';
 const row={low:initial,first:null,mastered:null,delivered:0,leases:0,prices:[0,0,0],cashGate:null,rentGate:null};
 let ordinary=false,step=0,plan;
 function act(){
  if(mode==='skip')return false;
  if(mode==='browse')return actions.has(s.time);
  if(!B.entry(s,4).started){assert.ok(B.start(s,4));return true}
  const p=B.estate(s,4).project;
  if(!p){
   // Choose a site, financing, and leasing plan before breaking ground.
   if(++step<(mode==='commission'?3:4))return true;
   const [i,k]=ladder[row.delivered%ladder.length];
   const [next,funding]=ladder[(row.delivered+1)%ladder.length];
   const project=mode==='commission'?Math.min(2,i):i,finance=mode==='commission'?2:k;
   const quote=B.proposal(s,4,project,finance);
   if(s.money<quote.cost)return false;
   plan=mode==='mixed'?choose(s,i,k,B.proposal(s,4,next,funding).cost):
    {lease:0,tier:0,keep:mode==='hold'?quote.share:0};
   assert.ok(B.develop(s,4,project,finance,{lease:plan.lease,tier:plan.tier,keep:plan.keep}));
   row.low=Math.min(row.low,s.money);step=0;return true
  }
  if(s.time<p.end)return false;
  if(p.mode!==2&&!step++)return true; // review and sign separately
  const {n,cash}=p.mode===2?{n:0,cash:p.refund}:B.tower.sale(s,p,plan.tier,plan.keep);
  const before=s.money;
  assert.ok(B.deliver(s,4,n,plan.tier));
  assert.equal(s.money,before+cash);
  if(mode==='legacy119'){
   // Price-only control, same schedule and construction as quick. Replace
   // the proceeds by v0.22's fixed 119% sales price, never add both.
   assert.equal(n,p.share);
   const [,size,weight]=B.plans[p.i];
   s.money=before+n*Math.ceil(B.base(4)*50*weight/size*1.19)
  }
  if(mode==='bank')s.money=before+Math.min(cash,p.cost); // set sales profits aside
  if(s.money>=E.fees[5])row.cashGate??=s.time-start;
  row.first??=s.time-start;
  if(B.mastered(s,4))row.mastered??=s.time-start;
  if(n&&mode!=='legacy119')row.prices[plan.tier]++;
  row.leases+=Number(!!plan.lease);row.delivered++;step=0;return true
 }
 function turn(){
  const t=s.time-start;
  row.low=Math.min(row.low,s.money);
  if(s.money>=E.fees[5])row.cashGate??=t;
  if(office.earned>=2*E.fees[5])row.rentGate??=t;
  if(E.opening(s).ready)return false;
  if(ordinary&&!only){ordinary=false;return false}
  ordinary=act();
  if(ordinary&&mode==='mixed')actions.add(s.time);
  // Pressure case: even idle construction time precludes ordinary purchases.
  return only||ordinary
 }
 if(initial>=E.fees[5])row.cashGate=0;
 // At 8s cadence, 900s falls between actions. Split that interval without
 // adding a second purchase or skipping the normal turn at 896s.
 for(const t of [600,900]){
  const rem=t%delay;
  play(s,delay,turn,s=>s.time>=start+t-rem);
  if(rem)play(s,rem,turn,s=>s.time>=start+t);
  row['cash'+t]=s.money;
  row['earned'+t]=office.earned;
  row['rate'+t]=E.local(s,4);
  // No other city contracts are used here. Isolate rent from developed stock.
  row['stockRate'+t]=B.other(s,4);
  if(rem)E.advance(s,delay-rem)
 }
 play(s,delay,turn,s=>s.offices.length===6||s.time-start>deadline);
 row.open=s.offices[5]?s.offices[5].opened-start:null;
 if(row.open==null)row.failure=office.earned<2*E.fees[5]?'rent':'cash';
 return row
}

function sample(n,delay=4){
 const rows=Object.fromEntries(modes.map(m=>[m,[]])),arrival=[];
 for(let i=0;i<n;i++){
  const s=E.start(95133+i*240601,0);
  let initial;
  play(s,delay,s=>{
   if(s.offices.length===4&&s.money>=E.fees[4]&&E.opening(s).ready)initial=s.money-E.fees[4];
   return false
  },s=>s.offices.length===5);
  assert.ok(initial>=0);arrival.push(initial);
  const json=JSON.stringify(s),actions=new Set();
  for(const m of modes)rows[m].push(develop(JSON.parse(json),delay,m,actions,initial))
 }
 const quantiles=a=>a.length?[.1,.5,.9].map(p=>pct(a,p)):null;
 const report={n,delay,arrival:quantiles(arrival.map(x=>x/unit))};
 for(const [m,list] of Object.entries(rows)){
  const r=report[m]={opened:0,firsts:0,graduates:0,failures:{rent:0,cash:0},prices:[0,0,0]};
  for(const row of list){
   if(row.failure)r.failures[row.failure]++;else r.opened++;
   if(row.first!=null)r.firsts++;
   if(row.mastered!=null)r.graduates++;
   row.prices.forEach((n,i)=>r.prices[i]+=n)
  }
  for(const k of ['open','first','mastered','cashGate','rentGate','delivered','leases'])
   r[k]=quantiles(list.map(v=>v[k]).filter(x=>x!=null));
  for(const k of ['low','cash600','earned600','rate600','stockRate600','cash900','earned900','rate900','stockRate900'])
   r[k]=quantiles(list.map(v=>v[k]/unit))
 }
 return report
}
if(require.main===module){
 const n=Number(process.argv[2]||30);
 const delays=process.argv.length>3?process.argv.slice(3).map(Number):[4];
 assert.ok(Number.isInteger(n)&&n>0);
 for(const delay of delays){
  assert.ok(Number.isInteger(delay)&&delay>0&&delay<=60);
  const stats=sample(n,delay);console.log(JSON.stringify(stats));
  if(delay===4&&n>=300)for(const m of modes)if(m!=='only'){
   assert.equal(stats[m].opened,n,m);
   assert.ok(Math.abs(stats[m].open[1]/stats.skip.open[1]-1)<=.05,m)
  }
 }
}
module.exports={sample};
