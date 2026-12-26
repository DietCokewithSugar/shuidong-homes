// Matched seeds, one paid or management decision every four seconds.
// All strategies use the same property/agent policy in runs.cjs.
const assert=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,H=B.local;
const {play,pct,sequence}=require('./runs.cjs'),{tryCity}=require('./city-runs.cjs');
function manager(mode,stats={picks:[0,0,0],savings:0}){
 if(mode==='skip')return;
 const viewing=mode==='browse'||mode==='inspect',next=[0,0,0];
 return function decide(s){
  if(tryCity(s))return true;
  if(mode==='legacy'||!B.mastered(s,0)||s.offices.length>1||E.opening(s)?.ready)return false;
  const rec=B.referral(s,0);
  const buying=rec&&!rec.wait&&s.money>=rec.price-rec.credit&&rec.t===E.maxType(s,0);
  if((mode==='growth'||mode==='shopping'||mode==='inspect')&&buying&&B.recommend(s,0,!!rec.credit)){stats.savings+=rec.credit;return true}
  if(mode==='shopping')return false;
  for(let i=0;i<3;i++){
   const a=H.line(s,i);
   if(mode==='steady'&&a?.active&&!a.auto&&H.renew(s,i,2))return true;
   if(!H.ready(s,i)||viewing&&s.time<next[i])continue;
   let best=null;
   for(const t of B.types(s,0)){
    const q=H.quote(s,i,t);
    if(!q?.match)continue;
    let k=mode==='steady'?1:mode==='high'?2:q.best;
    let gain=q.rows[k].money;
    const rebate=H.credit(q.cap,rec.price);
    if(mode==='growth'&&q.rows[0].ok&&q.rows[0].money+rebate>gain){
     k=0;gain=q.rows[k].money+rebate
    }
    if(!best||gain>best.gain)best={t,k,gain}
   }
   if(!best)continue;
   // Cadence control. Spend a decision comparing eligible homes once per
   // contact per minute, without signing, collecting any premium or coupon.
   if(viewing){next[i]=s.time+60;return true}
   assert.ok(H.sign(s,i,best.t,best.k));stats.picks[best.k]++;return true
  }
  return false
 }
}
function run(seed,mode,delay=4){
 const s=E.start(seed,0),stats={picks:[0,0,0],savings:0};
 const r=play(s,delay,manager(mode,stats));
 assert.ok(E.valid(s));
 return [r.mark.city,r.t,...stats.picks,stats.savings]
}
function benchmark(n=30){
 const out={};
 for(const mode of ['skip','legacy','shopping','steady','high','cash','growth']){
  const rows=Array.from({length:n},(_,i)=>run(95133+i*240601,mode));
  const quant=k=>[.1,.5,.9].map(p=>pct(rows.map(r=>r[k]),p));
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  out[mode]={open:quant(0),first:quant(1),signed:[2,3,4].map(sum),rebates:sum(5)}
 }
 return out
}
function later(n){
 const out={};
 for(const mode of ['legacy','steady','growth']){
  const rows=Array.from({length:n},(_,i)=>sequence(95133+i*240601,'mix',10,4,manager(mode)));
  out[mode]=Array.from({length:10},(_,j)=>pct(rows.map(row=>row[j].t)))
 }
 return out
}
function sensitivity(n){
 const out={};
 for(const delay of [2,4,8,12]){
  const group=out[delay]={};
  for(const mode of ['legacy','browse','high','shopping','inspect','growth']){
   const rows=Array.from({length:n},(_,i)=>run(95133+i*240601,mode,delay));
   group[mode]=[0,1].map(j=>pct(rows.map(a=>a[j])))
  }
 }
 return out
}
module.exports={run,benchmark,later,sensitivity};
if(require.main===module){
 const n=+process.argv[2]||30,out=benchmark(n);
 console.log(JSON.stringify(out));
 if(n>=300){
  for(const [mode,r] of Object.entries(out))for(const k of ['open','first']){
   const ratio=r[k][1]/out.legacy[k][1];
   assert.ok(Math.abs(ratio-1)<=.05,mode+' '+k+' drift '+ratio)
  }
  console.log('mix',JSON.stringify(later(30)));
  const cadence=sensitivity(300);
  console.log('cadence',JSON.stringify(cadence));
  for(const [seconds,r] of Object.entries(cadence)){
   for(const [strategy,control] of [['high','browse'],['growth','inspect']]){
    r[strategy].forEach((t,k)=>assert.ok(Math.abs(t/r[control][k]-1)<=.05,seconds+'s '+strategy+' vs '+control))
   }
  }
 }
}
