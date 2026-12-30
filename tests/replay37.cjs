// Reproduction with the archived 0.36.8 module, *no* balance or inventory assignment.
// Set BASE to the directory containing the baseline's unmodified src/*.js.
const E=require('../src/empire.js'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require(path.resolve(process.env.BASE||'work/old','empire.js'));
const {journey,tick,visit}=require('./journeys37.cjs'),{pair}=require('./paired37.cjs');
const out=process.argv[2]||'work/final';fs.mkdirSync(out,{recursive:true});
function mirror(seed){
 let s=F.start(seed,0);F.honors.refresh(s,F);
 function wait(sec){
  while(sec>0){
   const dt=Math.min(sec,5);F.settle(s,s.stamp+dt*1000,true);sec-=dt
  }
  F.honors.refresh(s,F)
 }
 function cash(cost){if(s.money<cost)wait(Math.ceil((cost-s.money)/F.rate(s)))}
 function model(c,t,goal,lv){
  const h=()=>s.offices[c].h[t];
  while(F.maxType(s,c)<t){
   const z=F.progress(s,c);wait(Math.ceil((z.next-z.earned)/F.local(s,c))||1)
  }
  while((h()?.n||0)<goal){
   const n=goal-(h()?.n||0);
   const k=F.owned(s)<5?1:n>=10?10:n>=5?5:1;
   cash(F.quote(s,c,t,k));assert(F.buy(s,c,t,k));wait(2);
   if(h().lv<lv&&h().n>=F.step(h().lv)){
    cash(F.upgrade(s,c,t).cost);assert(F.improve(s,c,t));wait(2);
    cash(F.finishOffer(s,c,t).cost);assert(F.finish(s,c,t));wait(2)
   }
  }
 }
 for(let t=0;t<10;t++)model(0,t,t===9?1:10,1);
 assert(F.canRebirth(s));s=F.rebirth(s,[4,0,0,0,0]);wait(3);
 const counts=[5,5,5,6,6,7,6,36,32,19];
 counts.forEach((n,t)=>model(0,t,n,[1,1,1,1,1,1,1,4,3,2][t]));
 assert.equal(F.count(s,0),127);assert(F.open(s,1));s.city=1;
 for(const [t,n] of [136,138,120].entries())model(1,t,n,[8,8,7][t]);
 cash(4264e8);assert.equal(F.count(s,1),394);assert(F.valid(s));return s
}
function observe(M,s){
 const rows=[[0,9],[1,1],[1,2],[1,3],[1,4]].map(([c,t])=>{
  const h=s.offices[c].h[t],cost=M.price(s,c,t),gain=M.marginal?M.marginal(s,c,t):M.boost(s,c,t);
  return {name:M.label(c,t),n:h?.n||0,lv:h?.lv||0,finish:h?.finish||0,cost,gain,seconds:cost/gain,open:t<=M.maxType(s,c)}
 });
 return {rows,money:s.money,rate:M.rate(s),earned:s.offices[1].earned,max:M.maxType(s,1),time:s.time}
}
const old=mirror(95133),before=observe(F,old);
assert(E.valid(old));const live=E.migrate(structuredClone(old)),after=observe(E,live);
assert(E.valid(live));assert.deepEqual(E.migrate(structuredClone(live)),live);
assert.equal(before.money,after.money);assert.equal(after.max,9);
for(const k of ['skills','seed','totalGrades','history','album','lifetime','points','runs','money','earned','time'])assert.deepEqual(old[k],live[k]);
const matched=pair(live,1);
const direct=structuredClone(live);assert(E.buy(direct,1,4));assert(E.valid(direct));
console.log({before,after},before.rows,after.rows,matched.next.map((x,i)=>x.rate/matched.old[i].rate));
fs.writeFileSync(out+'/replay.json',JSON.stringify({seed:95133,before,after,matched}));
const previews={mirror:live};
journey(95133,'normal',11,(s,z)=>{
 if(z.r===1&&z.c===0||z.r===5&&z.c===4||z.r===10&&z.c===4){
  const a=structuredClone(s);tick(a,5);visit(a,z.c+1);tick(a,15);
  if(a.runs===1){if(a.money<106e8)tick(a,Math.ceil((106e8-a.money)/E.rate(a)))}
  previews['r'+a.runs]=a
 }
});
for(const v of Object.values(previews))assert(E.valid(v));
fs.mkdirSync('work',{recursive:true});
fs.writeFileSync('work/previews.json',JSON.stringify(previews));
