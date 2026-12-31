// 1.2M draws on 10,000 disposable profiles. Daily rewards do not affect draw probabilities.
const G=require('../src/garage'),E=require('../src/empire'),A=require('node:assert/strict');
const n=10000,summary=[],rates=[0,0,0,0,0,0];
let seed=20261231;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let j=0;j<n;j++){
 const s={garage:G.empty(),lifetime:1};s.garage.keys=120;
 for(let i=0;i<12;i++){
  const a=G.draw(s,10,rng);
  if(!i)A.equal(a[0].id%6,3);
  for(const v of a)rates[v.id%6]++;
  const t=summary[i]??={types:0,points:0,spareKeys:0,legend:0,myth:0};
  t.types+=G.count(s);t.points+=G.score(s);t.spareKeys+=Math.floor(G.value(s)/G.price);
  t.legend+=Number(G.found(s).some(id=>id%6===4));t.myth+=Number(G.found(s).some(id=>id%6===5));
 }
}
const result={profiles:n,total:n*120,realizedRates:rates.map(v=>+(100*v/n/120).toFixed(4)),observations:summary.map((o,i)=>({at:(i+1)*10,...Object.fromEntries(Object.entries(o).map(([k,v])=>[k,+(v/n).toFixed(4)]))}))};
const {journey}=require('./bot39.cjs');
result.tasks=[];
for(const style of ['normal','rush','stack','idle','casual']){
 let record;
 journey(style,391221,5,s=>{
  A.equal(G.entitlement(s),s.garage.issued);
  record={style,homes:s.lifetime,taskKeys:s.garage.issued,dailyTaskKeys:G.jobState(s).earned,totalKeys:s.garage.keys,account:G.tasks(s).map(a=>a.total)};
  A.equal(record.account.reduce((a,b)=>a+b),record.taskKeys)
  A.equal(record.totalKeys,record.taskKeys+record.dailyTaskKeys)
 });
 result.tasks.push(record)
}
console.log(JSON.stringify(result,null,2))
