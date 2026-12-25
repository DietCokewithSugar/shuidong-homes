// Deterministic player model. Use the same policy and seed sequence before and after tuning.
const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):fs.readFileSync('src/economy.js','utf8');
const {Engine:E,Venture:V,Office:O,P}=Function('module',fs.readFileSync('src/config.js','utf8')+'\n'+engine+'\n'+fs.readFileSync('src/services.js','utf8')+'\nreturn {...module.exports,P:Platform}')({exports:{}});
const policy=process.argv[5]||'base';
assert.ok(['base','courses','auto','welcome'].includes(policy));
function round(s,channel,pace){
 const marks=[],advance=t=>{E.elapse(s,t);seconds+=t};
 let seconds=0,waiting=0,most=0;
 const afford=(quote)=>{
  const from=seconds;
  while(s.money<quote()){
   const rate=E.perSecond(s);
   assert.ok(rate>0&&seconds<86400*3,'cannot fund the next step');
   advance(Math.max(1,Math.ceil((quote()-s.money)/rate)))
  }
  most=Math.max(most,seconds-from);waiting+=seconds-from
 };
 while(!O.ready(s)){
  if(policy==='welcome'&&V.gift(s)){
   advance(4);const gift=V.redeem(s);marks.push(seconds);
   const u=E.improve(s,gift,4);
   advance(12);afford(()=>u.cost);assert.ok(E.upgrade(s,gift.id,4));
   while(E.claim(s)){}
  }
  const step=O.next(s);
  if(step&&s.biz.record>=step.need&&O.state(s).level<3){
   advance(4);afford(()=>step.cost);assert.ok(O.buy(s,O.state(s).level));
   if(policy==='courses'||policy==='auto'){
    const batch=O.quote(s,3);
    if(s.office.level<=2){
     advance(2);afford(()=>batch.cost);assert.ok(O.train(s,3,batch.k))
    }else if(policy==='auto'){
     advance(1);assert.ok(O.toggle(s))
    }
   }
  }else if(s.biz.record<8){
   advance(pace/2);
   afford(()=>V.fee(s,0,channel)+V.fee(s,1,channel));
   const p=V.search(s,0,channel),x=V.search(s,1,channel);
   assert.ok(p&&x);advance(pace/2);E.Town.haggle(s,p.id,1);
   afford(()=>E.ask(s,p));assert.ok(E.acquire(s,p.id,E.best(p),x.id));
   while(E.claim(s)){}
   marks.push(seconds)
  }else{
   const d=Math.ceil((30000-s.earned)*E.tickCost(s)/E.totals(s).net);
   assert.ok(d>0&&seconds<86400*3);advance(d);waiting+=d
  }
 }
 assert.ok(P.valid(s));
 return {seconds,waiting,most,marks}
}
const n=+process.argv[2]||40,pace=+process.argv[4]||20;
const pct=(a,k)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*k)];
function stats(a){
 const band=fn=>[.1,.5,.9].map(p=>pct(a.map(fn),p));
 return {n:a.length,first:band(r=>r.first.seconds),second:band(r=>r.second.seconds),
  fasterPercent:band(r=>Math.round(100*(1-r.second.seconds/r.first.seconds))),
  improved:a.filter(r=>r.second.seconds<r.first.seconds).length,
  firstMilestones:[1,2,4,6,8].map(k=>pct(a.map(r=>r.first.marks[k-1]),.5)),
  firstLongestWait:band(r=>r.first.most),secondLongestWait:band(r=>r.second.most)}
}
const all=[];
for(let j=0;j<3;j++){
 const runs=Array.from({length:n},(_,i)=>{
  const s=V.start(953+117*i,0),first=round(s,j,pace);
  const fresh=O.branch(s);assert.ok(fresh&&P.valid(fresh));
  return {first,second:round(fresh,j,pace)}
 });
 all.push(...runs);console.log(V.channels[j],JSON.stringify(stats(runs)))
}
console.log(policy,'合计',JSON.stringify(stats(all)));
