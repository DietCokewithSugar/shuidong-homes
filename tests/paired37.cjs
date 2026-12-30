// No one-off capital advantage: open the branch once, THEN fork both saves.
// Both policies consider the exact same set of order sizes and upgrades.
// No bonuses for discovering a new type in either decision function.
const {journey,act,tick,visit}=require('./journeys37.cjs');
const E=require('../src/empire.js'),assert=require('node:assert/strict'),fs=require('fs');
function option(s,c){
 let best=null;
 const offer=(kind,t,n,cost,gain)=>{
  if(cost>s.money)return;
  const score=gain/cost**.64;
  if(!best||score>best.score)best={kind,t,n,cost,gain,score}
 };
 for(let t=0;t<=9;t++){
  for(const n of [1,5,10]){
   const cost=E.quote(s,c,t,n);if(cost>s.money)break;
   offer('buy',t,n,cost,E.marginal(s,c,t,n))
  }
  const h=s.offices[c].h[t];if(!h)continue;
  const a=E.upgrade(s,c,t),f=E.finishOffer(s,c,t);
  if(h.n>=a.need)offer('renovate',t,1,a.cost,a.gain);
  else if(f)offer('finish',t,1,f.cost,f.gain)
 }
 return best
}
function invest(base,c){
 const s=structuredClone(base);s.city=c;
 const data=[];let buys=0,spend=0;
 for(let elapsed=0;elapsed<=1200;elapsed+=5){
  if([0,60,300,600,1200].includes(elapsed))data.push({elapsed,rate:E.rate(s),cash:s.money,spend,buys,receipts:s.earned-base.earned});
  if(elapsed===1200)break;
  const a=option(s,c);
  if(a){act(s,a);buys++;spend+=a.cost}
  tick(s,5)
 }
 return data
}
function pair(s,c){
 const old=invest(s,c-1),next=invest(s,c);
 assert.deepEqual(old[0],next[0]);
 return {r:s.runs,c,old,next}
}
module.exports={option,invest,pair};
if(require.main===module){
 const out=process.argv[2]||'work/final',n=+process.argv[3]||12;
 fs.mkdirSync(out,{recursive:true});
 const results=[];
 for(let i=0;i<n;i++){
  const seed=95133+i*240601;
  journey(seed,'normal',11,(s,z)=>{
   if(z.c===s.frontier)return;
   const clone=structuredClone(s);tick(clone,5);visit(clone,z.c+1);tick(clone,3);
   results.push({seed,...pair(clone,z.c+1)})
  });
  fs.writeFileSync(out+'/paired.json',JSON.stringify(results));
  console.log('seed',seed,'pairs',results.length,'losses',[1,2,3,4].map(k=>results.filter(e=>e.next[k].rate<=e.old[k].rate).length))
 }
}
