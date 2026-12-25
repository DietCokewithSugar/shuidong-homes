'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const read=p=>fs.readFileSync(p,'utf8');
const {E,V,N,P,S}=Function('module',['config','economy','numbers','pairs','street'].map(n=>read('src/'+n+'.js')).join('\n')+'\nreturn {E:Engine,V:Venture,N:Numbers8,P:Match9,S:Street9}')({});
test('Animate changed places only, even with separators, sign, units and fractions',()=>{
 const places=(a,b)=>N.changed(a,b).filter(Boolean).map(x=>x.place);
 a.deepEqual(places('¥10,000','¥10,100'),[2]);
 a.deepEqual(places('10000','10100'),[2]);
 a.deepEqual(places('¥10,000','+¥10000'),[]);
 a.deepEqual(places('9,999','10,000'),[4,3,2,1,0]);
 a.deepEqual(places('−12.15%','12.25%'),[-1]);
 a.deepEqual(places('1.02万','1.03万'),[-2]);
 a.deepEqual(places('¥2,300','¥2,300'),[]);
});
test('Each 2x2 combination is selectable, read-only until confirmed, payable and bound to displayed IDs',()=>{
 for(const i of [0,1])for(const j of [0,1]){
  const s=V.start(6);s.demo6=true;s.biz.lesson=true;
  for(let n=0;n<2;n++){V.search(s,0,0);V.search(s,1,0)}
  const snap=JSON.stringify(s),{houses,tenants,p,x}=P.choice(s,0,0);
  a.equal(houses.length,2);a.equal(tenants.length,2);a.ok(!p&&!x);
  const h=houses[i],g=tenants[j],ids=[h.id,g.id];
  const q=P.quote(h,g);
  a.ok(!P.allowed(s,ids,h.id,0));a.ok(!P.allowed(s,ids,h.id,tenants[1-j].id));
  a.ok(!P.allowed(s,ids,houses[1-i].id,g.id));
  a.ok(P.allowed(s,ids,...ids));a.equal(JSON.stringify(s),snap);
  a.ok(E.acquire(s,h.id,E.best(h),g.id));a.equal(E.bill(h).net,q.net);a.equal(s.deals.length,1);
  a.equal(s.deals[0].client.id,g.id);
  a.ok(!P.allowed(s,ids,...ids));
  const next=P.homes(s)[0],other=V.idle(s)[0];
  a.ok(!P.allowed(s,[next.id,g.id],next.id,g.id));
  a.equal(next,houses[1-i]);a.equal(other,tenants[1-j]);
  a.ok(E.acquire(s,next.id,E.best(next),other.id));a.equal(s.deals.length,2);
 }
});
test('Traffic follows three local route sets without drift, changes over time and has a bounded fleet',()=>{
 const plans=JSON.parse(read('src/blocks.json'));
 const sea=plans[3];a.ok(sea.waves.length&&sea.piers.length&&sea.boats.length);
 a.notDeepEqual(S.traffic(S.lanes(sea.ferry),0,sea.h),S.traffic(S.lanes(sea.ferry),1,sea.h));
 for(let i=0;i<3;i++){
  const routes=S.lanes(JSON.parse(read('work/'+[0,2,4][i]+'/district.json')).routes.filter(r=>r.kind==='car').map(r=>r.p));
  a.ok(routes.length>0);const h=plans[i].h;
  const at=t=>S.traffic(routes,t,h),cars=at(0);a.notDeepEqual(cars,at(1));a.deepEqual(cars,at(0));
  a.ok(cars.length>0&&cars.length<60);a.ok(cars.every(c=>Number.isFinite(c.heading)&&Math.max(Math.abs(c.x),Math.abs(c.y))<h));
  a.equal(plans[i].waves.length>0,i===0);
 }
});
test('Only the bundled SC family is declared; no gesture tutorial copy in the game',()=>{
 const css=fs.readdirSync('src').filter(p=>p.endsWith('.css')).map(p=>read('src/'+p)).join('\n');
 const src=fs.readdirSync('src').filter(p=>/\.(js|html)$/.test(p)).map(p=>read('src/'+p)).join('\n');
 a.doesNotMatch(src,/双指|拖动旋转|拖拽旋转|两指|手势说明|回放出场|移除线索/);
 a.doesNotMatch(src+css,/Georgia|system-ui|Arial|sans-serif|Times New Roman|monospace/i);
 a.match(css,/font-family:var\(--ui\)!important/);
 a.equal(read('art/shuidong.css').match(/@font-face\{font-family:Shuidong/g).length,2);
});
