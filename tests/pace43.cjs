// Time-compressed ledger play. Use ordinary cash only. Immediately draw ten
// when both management objectives have paid. No cars equipped, no wall-clock
// delay for opening menus, draw animations or a full video callback.
const A=require('node:assert/strict'),G=require('../src/garage'),{journey}=require('./bot39.cjs');
const median=xs=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const styles=['normal','casual','rush','stack','idle','smart','luxury'];
const result=[];
for(const style of styles){
 const runs=[];
 for(let k=0;k<7;k++){
  const seed=391221+8857*k;let prior=0,baseline=null,roundTimes=[],earned=0;
  const play=s=>{
   const when=prior+s.time;
   if(baseline==null&&s.lifetime>=5&&(s.lifetime>=15||s.offices[0].h.some(h=>h?.lv)))baseline=when;
   if(roundTimes.length===8)return;
   const j=G.jobState(s);
   if(!j.bought||!j.improved)return;
   A(s.garage.keys>=10);A(G.draw(s,10,()=>.23));
   const ticket=G.jobState(s);A(ticket.complete);
   earned+=ticket.earned;roundTimes.push(when);
   if(ticket.canRefresh)A(G.refreshJobs(s,ticket,Date.now(),ticket.freeLeft?'free':'ad'));
   A(EarnedMatches(s))
  };
  function EarnedMatches(s){return s.garage.keys+s.garage.draws===s.garage.issued+earned}
  journey(style,seed,1,s=>{prior+=s.time+8},false,play);
  A.equal(earned,185);A.equal(roundTimes.length,8);A(roundTimes[0]>baseline);
  runs.push({seed,oldFirstSec:baseline,roundTimes})
 }
 result.push({style,medianOldSec:median(runs.map(r=>r.oldFirstSec)),
  medianFirstSec:median(runs.map(r=>r.roundTimes[0])),medianFreeSec:median(runs.map(r=>r.roundTimes[2])),
  medianFullSec:median(runs.map(r=>r.roundTimes[7])),runs})
}
console.log(JSON.stringify(result,null,2));
