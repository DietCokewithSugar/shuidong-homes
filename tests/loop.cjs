const fs=require('node:fs');
const {Engine:E,Venture:V,Growth:G,CITY,P}=Function('module',fs.readFileSync('src/config.js','utf8')+'\n'+fs.readFileSync('src/economy.js','utf8')+fs.readFileSync('src/services.js','utf8')+'\nreturn {...module.exports,P:Platform}')({exports:{}});
const moduleLevel=G.level;
const sim=(seed,j,personFirst=false)=>{
 const s=V.start(seed,0),rec={seed,personFirst};let now=0;
 const hire=(k,t=j)=>V.search(s,k,t)||V.search(s,k,0);
 const time=()=>{if(V.permit(s)&&rec.unlock==null)rec.unlock=now;if(s.owned.length&&rec.own==null)rec.own=now;if(E.builder(s)&&rec.dev==null)rec.dev=now};
 const sign=(p,x)=>{E.Town.haggle(s,p.id,1);if(!E.acquire(s,p.id,E.best(p),x?.id))return false;while(E.claim(s));time();return true};
 for(let z=0;z<2;z++){
  let p,x;
  if(personFirst){x=hire(1);p=hire(0)}else{p=hire(0);x=hire(1)}
  if(!x||!p)throw Error('search');
  if(z===1&&s.money<E.ask(s,p)){E.sync(s,120000);now=120}
  if(!sign(p,x))throw Error('opening');
  if(!z)rec.first=E.totals(s).net;
 }
 rec.second=E.totals(s).net;
 function visit(){
  time();
  for(let job of [...s.jobs])if(s.month>=job.due)E.deliver(s,job.id,job.count);
  while(E.claim(s));E.stamp(s);
  for(let n=0;n<7;n++){
   s.city=s.owned.length?CITY.filter(x=>x.open<=s.peak).length-1:0;
   if(E.builder(s))for(let k=3;k>=0;k--)if(E.plan(s,s.city,k).cost<s.money*.65&&E.begin(s,k))break;
   let sub=s.deals.filter(p=>p.kind==='sub'&&p.c===s.city);
   if(!sub.length||s.city===0&&sub.length<3||sub.length<4&&s.money<CITY[s.city].price*14){
    let p=V.available(s).find(h=>h.kind==='sub')||hire(0),x=V.idle(s)[0]||hire(1);
    if(p&&x&&sign(p,x)){
     let u=E.improve(s,p,4);if(u&&u.cost<s.money*.2)E.upgrade(s,p.id,4);
     continue
    }
   }
   if(!V.permit(s))break;
   const best=()=>V.available(s).filter(p=>p.kind==='own'&&E.ask(s,p)<=s.money).sort((p,q)=>E.quote(s,q).roi-E.quote(s,p).roi)[0];
   let p=best();
   if(!p&&s.money>CITY[s.city].price*12){
    for(let i=0;i<3&&!p;i++){
     let book=s.offers[s.city];
     if(book.length>=12){let a=book.filter(p=>p.kind==='own').sort((p,q)=>q.price-p.price)[0];if(a)V.drop(s,0,a.id)}
     hire(2);p=best()
    }
   }
   if(!p||!sign(p))break;
  }
  time()
 }
 for(let t of [3,15,60,120,180,300,600,900,1800,3600,...Array.from({length:90},(_,i)=>(i+1)*28800)]){
  if(now>t)continue;now=t;E.sync(s,t*1000);visit();if(t===600)rec.ten=E.totals(s).net;if(t===86400)rec.day=E.worth(s)
 }
 if(!P.valid(JSON.parse(JSON.stringify(s))))throw Error('invalid save '+seed);rec.level=V.rank(s);rec.career=moduleLevel(s);rec.gear=s.growth.drops;rec.maxUnits=s.biz.record;rec.final=E.worth(s);rec.paid=s.biz.paid;rec.signed=s.signed;rec.developer=E.builder(s);return rec
};
let all=[];
for(let j=0;j<3;j++){
 const a=Array.from({length:+process.argv[2]||30},(_,i)=>sim(953+117*i,j,i%2));let r={channel:V.channels[j],n:a.length,dev:a.filter(x=>x.developer).length};
 for(let k of ['first','second','unlock','own','ten','day','final','paid','signed','career','gear']){
 let v=a.map(p=>p[k]??null).sort((a,b)=>(a??Infinity)-(b??Infinity));r[k]=[.1,.5,.9].map(q=>v[Math.floor((v.length-1)*q)])}
 console.log(r);all.push({summary:r,runs:a})
}
fs.writeFileSync('work/loop06.json',JSON.stringify(all))
