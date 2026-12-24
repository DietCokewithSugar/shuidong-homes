'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const api=()=>Function('module',['config','economy','services'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')+'\nreturn {E:Engine,V:Venture,G:Growth,P:Platform,M:Market}')({});
const {E,V,G,P,M}=api(),copy=v=>JSON.parse(JSON.stringify(v));
function pair(s){
 const p=V.search(s,0,1),x=V.search(s,1,1);a.ok(E.acquire(s,p.id,E.best(p),x.id));return p
}
test('First pair unlocks badges, second pair unlocks equipment and both chance tables',()=>{
 for(let seed=1;seed<=180;seed++){
  const s=V.start(seed,1);s.money=1e8;a.equal(G.level(s),1);a.deepEqual(G.boost(s).total,[0,0,0]);a.ok(!G.active(s));
  const p=pair(s);a.equal(G.level(s),2);a.ok(!G.active(s));a.equal(s.growth.drops,0);a.ok(s.growth.done.includes(0));a.equal(s.growth.done.includes(5),s.folio.wins>0);
  pair(s);a.ok(G.active(s));a.equal(s.growth.drops,1);
  for(let k of [0,1])a.ok(V.weights(s,2,k)[2]>V.weights(s,2)[2]);
  const id=s.growth.bag[0],t=G.roll(s,id),before=G.boost(s).total;
  a.ok(G.equip(s,id));a.ok(before[t.kind]>G.boost(s).total[t.kind]);a.ok(G.equip(s,id));a.deepEqual(G.boost(s).total,before);
  a.ok(G.bids(s,p)[0]>=20);a.ok(P.valid(copy(s)))
 }
});
test('No experience for repeat searches, moving tenants, duplicate updates or cycling the same occupied peak',()=>{
 const s=V.start(1044,2);s.money=1e9;let p=pair(s);pair(s);
 const growth=copy(s.growth);
 for(let i=0;i<25;i++){
  E.update(s);s.offers[0]=[];V.search(s,0,0);V.enter(s)
 }
 a.deepEqual(s.growth,growth);a.ok(E.remove(s,p.id));a.deepEqual(s.growth,growth);
 const old=copy(s);V.enter(old);a.deepEqual(old.growth,growth)
});
test('Rarity caps, zero-tier gates, rounding, independent pity and saturated boosts preserve every basis point',()=>{
 let s=V.start(1177,1);s.money=1e9;pair(s);pair(s);
 s.growth.xp=G.gates.at(-1);s.growth.done=G.milestones.map((_,i)=>i);
 for(let n of [0,1,2,4,8,15,30]){
  s.biz.record=n;
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)for(let pity of [0,7]){
   s.biz.pity[k]=pity;
   const w=V.weights(s,j,k),base=V.weights(s,j);
   a.equal(w.reduce((a,v)=>a+v),10000);a.ok(w.every(x=>x>=0&&Number.isInteger(x)));
   for(let i=2;i<5;i++)if(!base[i])a.equal(w[i],0);
   if(pity===7)a.ok(w.slice(0,V.floor(s)).every(x=>x===0));
   else a.ok(w.slice(2).reduce((a,b)=>a+b)<=6500)
  }
 }
 for(const k of [0,1,2])a.ok(G.boost(s).total[k]<=[30,30,14][k]);
 a.ok(G.bids(s,s.deals[0]).every((x,k)=>x<=[34,21,11][k]))
});
test('One hundred thousand post-growth draws match the displayed effective totals within sampling tolerance',()=>{
 const s=V.start(70321,1);s.money=1e12;for(let i=0;i<30;i++)pair(s);
 let results=[];
 for(let k of [0,1]){
  let count=0,n=50000,rate=V.weights(s,2,k).slice(2).reduce((a,v)=>a+v)/10000;
  for(let i=0;i<n;i++){
   s.biz.pity[k]=0;s.offers[0]=[];s.biz.people=s.biz.people.filter(x=>x.id<=30);
   count+=+(V.search(s,k,2).r>=2)
  }
  a.ok(Math.abs(count/n-rate)<.009);results.push({k,rate,count,n})
 }
 console.log('growthRoll',results)
});
test('Post-growth bidding uses exactly the same visible chances as the engine, once per lead',()=>{
 const s=V.start(11199,1);s.money=1e12;for(let i=0;i<12;i++)pair(s);
 for(let k=0;k<3;k++){
  let count=0,n=10000,chance=G.bids(s,s.deals[0])[k];
  for(let i=0;i<n;i++){s.offers[0]=[];const p=V.search(s,0,0);count+=+(E.Town.haggle(s,p.id,k).cut>0);a.equal(E.Town.haggle(s,p.id,k),false)}
  console.log('growthBid',k,chance,count);a.ok(Math.abs(count/n-chance/100)<.014)
 }
});
test('Equipment slots are global, rolls use their own sequence, local contacts stay in town. Bag is bounded.',()=>{
 let s=V.start(333,1);s.money=1e12;for(let i=0;i<9;i++)pair(s);
 let seed=s.seed;s.biz.record=200;s.growth.xp=3940;E.update(s);
 a.equal(seed,s.seed);a.ok(s.growth.drops>60);a.equal(s.growth.bag.length,18);
 let g=copy(s.growth);s.city=4;V.enter(s);a.deepEqual(s.growth,g);a.equal(V.pool(s).length,0);a.equal(V.pool(s,0).length,9);
 a.ok(P.valid(copy(s)));let bad=copy(s);bad.growth.bag.push(1);a.ok(!P.valid(bad));bad=copy(s);bad.growth.worn[0]=999;a.ok(!P.valid(bad));
 a.ok(!G.equip(s,999));a.ok(!G.equip(s,-1))
});
test('v5 archives migrate once with matching rental income, contacts, pity, gear rolls and remaining balances',()=>{
 let s=V.start(722,1);s.money=1e9;pair(s);pair(s);pair(s);V.search(s,1,1);
 const net=E.totals(s).net;delete s.growth;
 const old=JSON.stringify(s),x=api();x.P.write('property_journal_v5',old);
 const r=x.V.enter(x.P.load());a.equal(r.money,s.money);a.equal(x.E.totals(r).net,net);a.deepEqual(r.biz,s.biz);
 const gear=copy(r.growth);x.P.save(r);a.equal(x.P.read('property_journal_v5'),old);a.deepEqual(x.V.enter(x.P.load()).growth,gear);
 const demo=copy(r);demo.demo6=true;demo.money+=1000;x.P.save(demo);a.equal(x.P.load().money,s.money)
});
test('All five cities × 16 properties × seven looks × both LODs have finite 3D meshes, renovation visibly changes geometry',()=>{
 const Mini=Function('document',fs.readFileSync('src/model.js','utf8')+';return Mini')({createElement:()=>({addEventListener(){}})});
 let peak=0;
 for(let c=0;c<5;c++)for(let t=0;t<16;t++)for(let lod of [true,false]){
  const fingerprints=new Set();
  for(let i=-1;i<6;i++){
   const m=new Mini.Mesh();Mini.building(m,{c,t,ren:i<0?[]:[i]},lod);
   const v=m.seal();a.ok(v.every(Number.isFinite));a.equal(v.length%18,0);
   fingerprints.add(v.reduce((a,z,j)=>a+z*(j%59),0));peak=Math.max(peak,v.length/18)
  }
  a.equal(fingerprints.size,7,'t '+t+' city '+c)
 }
 console.log('Max triangles per inspected model',peak)
});
test('Broker discount stays above the ad price, all search prices match wallet changes',()=>{
 const s=V.start(778,1);s.money=s.peak=1e10;s.biz.permit=true;
 for(const [i,n] of V.levels.entries()){
  s.biz.record=n;a.equal(V.discount(s,2),[0,0,15,30,40,45,45][i]);
  for(let c=0;c<5;c++)for(let k=0;k<3;k++){
   s.city=c;s.offers[c]=[];s.biz.people=[];
   const cost=V.fee(s,k,2),old=s.money;a.ok(cost>V.fee(s,k,1));a.ok(V.search(s,k,2));a.equal(old-s.money,cost)
  }
 }
});
test('CPU scan conversion matches the original barycentric projection at 12 angles, including shallow spans',()=>{
 const code=fs.readFileSync('src/model.js','utf8');
 const build=src=>Function('document',src+';return Mini')({createElement:()=>({addEventListener(){},getContext(){return null}})});
 const M=build(code),ref=build(code.replace('if((x2-x1)*(y2-y1)>140)','if(false)'));
 let copy;
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData(f){copy=f.data.slice()}};
 const canvas={width:248,height:175,getContext(){return ctx}};
 const m=new M.Mesh();m.box(0,0,0,150,150,3,'eeaa55');m.box(20,0,3,30,40,28,'1166aa');m.stripe(-60,72,73,-34,5,4,'339966');
 const data=m.seal();
 for(let i=0;i<12;i++){
  const v={yaw:.098+i*.51,pitch:.3+i*.056,scale:.93,mid:9};
  ref.paint(canvas,data,v);const old=copy;M.paint(canvas,data,v);
  let diff=0;for(let p=0;p<copy.length;p+=4)diff+=+(old[p]!==copy[p]);a.ok(diff<5,'pixel differences '+diff)
 }
});
