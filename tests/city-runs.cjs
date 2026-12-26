// Same seed and existing investment policy, with the active player's optional
// actions consuming full four-second decisions. No free money, clock skips,
// hidden quality rolls or forced openings.
const E=require('../src/empire.js'),B=E.business,{play,pct}=require('./runs.cjs');
const assert=require('node:assert/strict');
function tryCity(s){
 const c=s.offices.length-1;
 if(c>1||E.count(s,c)<(c?1:3)||B.mastered(s,c))return false;
 if(!B.entry(s,c).started)return B.start(s,c);
 if(c===0){
  const i=B.wishes.findIndex((_,i)=>!(B.entry(s,0).wishes&(1<<i)));
  if(B.lease(s,0,0,i))return true;
  const w=B.wishes[i];
  for(const k of [2,4])if(B.specs(s,0,0)[w[k]]<w[k+1])return B.fit(s,0,0,w[k])
 }else{
  const a=B.estate(s,1).inns[0];
  if(!a)return B.inn(s,c,0,2);
  if(!a.decor)return B.manage(s,c,a.id,'decor');
  if(B.estate(s,1).route<0)return B.route(s,c,0)
 }
 return false
}
function benchmark(n=30){
 const results={};
 for(const active of [false,true]){
  const rows=[];
  for(let i=0;i<n;i++){
   const s=E.start(95133+i*240601,0);
   const run=play(s,4,active?tryCity:undefined);
   assert.ok(E.valid(s));rows.push([run.mark.city,run.t,+B.mastered(s,0),+B.mastered(s,1)])
  }
  const q=k=>[.1,.5,.9].map(p=>pct(rows.map(a=>a[k]),p));
  results[active?'active':'base']={opening:q(0),first:q(1),neighbors:rows.filter(a=>a[2]).length,hotels:rows.filter(a=>a[3]).length}
 }
 return results
}
if(require.main===module)console.log(JSON.stringify(benchmark(),null,2));
module.exports={benchmark,tryCity};
