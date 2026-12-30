'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const base=path.resolve(process.env.GAME||path.join(__dirname,'..'));
const E=require(path.join(base,'src/empire.js')),G=require(path.join(base,'src/rental-goals.js'));
const variants={
 sprint:{gap:1,seals:12,x10:true},ten:{gap:5,x10:true},normal:{gap:5},rapid:{gap:2},slow:{gap:10},casual:{gap:15},single:{gap:5,single:true},save:{gap:5,focus:true},idle:{gap:30},
 manager:{gap:5,route:[2,0,1,3,4]},fullteam:{gap:5,team:true},staffAd:{gap:5,team:true,offline:1800,reward:true,limit:6},six:{gap:5,offline:1800,limit:6},sixVideo:{gap:5,offline:1800,limit:6,reward:true},
 tech:{gap:5,route:[3,2,0,1,4]},hunter:{gap:5,route:[1,4,0,2,3]},noauto:{gap:5,auto:false},stroll:{gap:5,seals:12},nophoto:{gap:5,seals:0},
 distant:{gap:5,offline:1800},video:{gap:5,offline:1800,reward:true},long:{gap:5,offline:28800},longvideo:{gap:5,offline:28800,reward:true}
};
function run(seed,opts={},hooks={}){
 const {gap=5,single=false,route=[0,1,2,3,4],auto=true,focus=false,seals=1,offline=0,reward=false}=opts;
 let s=E.start(seed,0),time=0,afk=0,sessions=0,records=[],spare=900;
 E.honors.refresh(s,E);
 const step=n=>{E.advance(s,n);E.honors.refresh(s,E);time+=n;s.stamp+=n*1000;spare-=n};
 for(let r=0;r<6;r++){
  assert.equal(s.frontier,r);
  if(auto&&s.skills[3]&&!s.auto[0]){s.auto=s.auto.map((_,j)=>!!E.autoLabels[j]&&j<s.skills[3]);step(8)}
  for(let c=0;c<=r;c++){
   if(c){assert.ok(E.open(s,c));s.city=c}
   const o=s.offices[c],since=time,first=s.lifetime,initAuto=s.automatic;
   const rec={r,c,typeTimes:[],unlockTimes:[],by:{},maxGap:0,maxGapFrom:null,over30:0,idle30:0,complete:0,afk:0};
   let last=0,mode=1,done=0;
   const note=(act,t=0,n=1)=>{
    E.honors.refresh(s,E);
    const dt=time-since-last;if(dt>rec.maxGap){rec.maxGap=dt;rec.maxGapFrom=E.types(s,c)}
    if(dt>=30){rec.over30++;rec.idle30+=dt}
    last=time-since;rec.by[act]=(rec.by[act]||0)+1;
    hooks.action?.({s,time,rec,act,t,n});
   };
   step(c?3:2);
   while(!E.complete(s,c)){
    if(offline&&sessions<(opts.limit??Infinity)&&spare<=0&&E.owned(s)){
     const g=E.settle(s,s.stamp+offline*1000,false);assert.ok(g?.amount>0);
     if(reward)assert.ok(E.collectVideo(s,g,g.amount));else assert.ok(E.collect(s));
     hooks.returned?.({s,g});spare=900;sessions++;afk+=offline;rec.afk+=offline;last=time-since
    }
    const top=E.maxType(s,c),cash=s.money;
    while(rec.unlockTimes.length<=top)rec.unlockTimes.push(time-since);
    hooks.before?.({s,time,rec,step,E});
    const own=E.count(s,c),guide=G.next(E,s);
    let pick=null;
    if(!r&&own>=3&&E.sealCount(s)<seals&&(E.sealCount(s)===0||own>=5)){
     const a=Array(12).fill(0);a[E.sealCount(s)]=2;
     assert.ok(E.redeemSeals(s,a));note('photo');step(5);continue
    }
    const missing=o.h.findIndex((h,t)=>t<=top&&!h?.n);
    const vacant=missing>=0?missing:top>=o.h.length?o.h.length:-1;
    if(guide&&guide.kind==='buy'&&guide.t===0&&own<5&&!r)pick={kind:'buy',t:0,cost:guide.cost,n:1};
    else if(guide&&guide.kind==='renovate')pick={kind:'fix',t:0,cost:guide.cost};
    else if(vacant>=0)pick={kind:'buy',t:vacant,cost:E.price(s,c,vacant),n:1};
    else if(opts.team&&own>=E.agentNeed[c]&&s.runs&&s.offices.slice(0,c).some(x=>x.team.length))pick={kind:'move',cost:0};
    else if(opts.team&&o.team.some(r=>E.promotionCost(c,r)<=cash))pick={kind:'promote',cost:0};
    else if((opts.team||!o.team.length)&&E.canHire(s,c)&&cash>=E.hireCost(s,c)&&((own>=9&&top>=1)||top>=2))pick={kind:'hire',cost:E.hireCost(s,c)};
    else{
     const lo=focus?top:Math.max(0,top-1);
     for(let t=top;t>=lo;t--){
      const h=o.h[t];if(!h)continue;
      const a=E.upgrade(s,c,t),f=E.finishOffer(s,c,t);
      if(h.n>=a.need&&cash>=a.cost){pick={kind:'fix',t,cost:a.cost};break}
      if(f&&cash>=f.cost){pick={kind:'finish',t,cost:f.cost};break}
     }
     if(!pick)for(let t=top;t>=lo;t--){
      const p=E.price(s,c,t);
      if(p>cash)continue;
      let n=1;
      if(opts.x10&&E.owned(s)>=5&&o.h[t]?.n>=1&&E.quote(s,c,t,10)<=cash)n=10;else if(!single&&E.owned(s)>=5&&o.h[t]?.n>=1&&E.quote(s,c,t,5)<=cash)n=5;
      pick={kind:'buy',t,cost:E.quote(s,c,t,n),n};break
     }
    }
    let more=0;
    if(pick&&pick.cost<=cash){
     const {t,kind,n}=pick;
     if(kind==='buy'){
      if(mode!==n){more+=1;mode=n;rec.by.toggle=(rec.by.toggle||0)+1}
      const z=E.buy(s,c,t,n);assert.ok(z);
      if(z.best.q>=3&&(z.best.record||s.totalGrades[z.best.q]===1)){more+=2;rec.by.show=(rec.by.show||0)+1}
     }else if(kind==='move'){assert.ok(E.transfer(s,s.offices.findIndex(x=>x.team.length),0,c))}
     else if(kind==='promote'){assert.ok(E.promote(s,c,o.team.findIndex(r=>E.promotionCost(c,r)<=cash)))}
     else if(kind==='hire'){assert.ok(E.hire(s,c));more+=4}
     else if(kind==='fix'){assert.ok(E.improve(s,c,t));more+=2}
     else if(kind==='finish'){assert.ok(E.finish(s,c,t));more+=2}
     note(kind,t,n);
     if(E.types(s,c)>done){done++;rec.typeTimes.push(time-since);hooks.first?.({s,time,rec,step,E,t})}
    }
    if(!E.complete(s,c))step(gap+more);
    if(time-since>86400)throw Error('stuck '+[r,c,top])
   }
   assert.equal(rec.typeTimes.length,10);assert.ok(E.valid(s));rec.complete=time-since;rec.auto=s.automatic-initAuto;rec.purchased=s.lifetime-first;
   rec.localRate=E.local(s,c);rec.units=o.h.map(h=>h.n);rec.finalCash=s.money;rec.cumulative=time;records.push(rec);
   hooks.after?.({s,time,rec,step,E});
  }
  if(r<5){
   assert.ok(E.canRebirth(s));step(10);const next=s.skills.slice();next[route[r]]=4;
   s=E.rebirth(s,next);E.honors.refresh(s,E);assert.ok(E.valid(s));assert.equal(s.runs,r+1);
  }
 }
 assert.equal(s.album.filter(Boolean).length,60);assert.ok(E.complete(s,5));assert.equal(records.length,21);
 return {seed,time,afk,sessions,life:s.lifetime,records};
}
function stats(values){const a=values.slice().sort((a,b)=>a-b);return [.1,.5,.9].map(x=>a[Math.floor(a.length*x)])}
if(require.main===module){
 const [cases='normal',n='5',out='data']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
 for(const name of cases.split(',')){
  assert.ok(variants[name],name);
  const d=Array.from({length:+n},(_,i)=>run(95133+i*240601,variants[name]));
  fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(d));
  const secs=stats(d.map(t=>t.time)),first=Array.from({length:6},(_,c)=>stats(d.map(t=>t.records.find(x=>x.c===c&&x.r===c).complete))[1]);
  console.log(name,n,secs,first,stats(d.map(t=>t.life)),stats(d.map(t=>t.sessions)))
 }
}
module.exports={run,variants,stats,E}
