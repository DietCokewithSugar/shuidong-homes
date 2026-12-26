const test=require('node:test'),a=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,G=require('../src/guide.js')(E);
function fixture(){
 const s=E.start(123,0);s.money=s.earned=1e14;E.buy(s,0,0,8);
 for(let i=1;i<=4;i++){
  s.time+=1200;s.offices[i-1].earned=1e14;
  a.ok(E.open(s,i));s.offices[i].earned=1e12;E.buy(s,i,0,9)
 }
 return s
}
test('city goals introduce each business before offering the first decision without mutating the save',()=>{
 const s=fixture();
 ['neighbors','setup','contracts','market','build'].forEach((view,c)=>{
  const old=JSON.stringify(s);
  a.equal(G.task(s,c).view,'main');a.equal(JSON.stringify(s),old);
  a.ok(B.start(s,c));const next=JSON.stringify(s);
  a.equal(G.task(s,c).view,view);a.equal(JSON.stringify(s),next)
 })
});
test('Chengdu selects a real inn and guides decorating, nights, reopening, then mastery',()=>{
 const s=fixture();B.start(s,1);
 for(let k=0;k<6;k++)while(B.specs(s,1,0)[k]<80)a.ok(B.fit(s,1,0,k));
 a.ok(B.inn(s,1,0,2));
 const goal=()=>G.task(s,1);
 a.equal(goal().view,'room');a.equal(goal().args.id,1);a.match(goal().title,/入住/);E.advance(s,20);a.match(goal().title,/装修/);
 a.ok(B.manage(s,1,1,'decor'));E.advance(s,10);a.match(goal().title,/口碑/);
 a.ok(B.manage(s,1,1,'toggle'));E.advance(s,10);a.equal(goal().view,'hotel');
 a.ok(B.manage(s,1,1,'toggle'));E.advance(s,240);a.equal(goal().view,'hub')
});
test('Shanghai routes to the held property and changes the goal after renovation and sale',()=>{
 const s=fixture();B.start(s,3);a.ok(B.acquire(s,3,1));
 const asset=B.estate(s,3).deals[0],goal=()=>G.task(s,3);
 a.equal(goal().args.id,asset.id);a.match(goal().title,/翻新/);
 a.ok(B.remodel(s,3,asset.id,B.valuation(s,3,asset).buyer));a.match(goal().title,/报价/);
 a.ok(B.trade(s,3,asset.id,0));a.equal(goal().view,'market')
});
test('Beijing reports time until a real contract expires',()=>{
 const s=fixture();B.start(s,2);
 for(let k=0;k<6;k++)while(B.specs(s,2,0)[k]<80)a.ok(B.fit(s,2,0,k));
 const i=B.orders(s,2)[0],o=B.offer(s,2,i),u=Array(15).fill(0);u[0]=o.size;
 a.ok(B.sign(s,2,i,u));a.equal(G.task(s,2).hint,o.months*10+'秒');
 E.advance(s,o.months*10+1);a.doesNotMatch(G.task(s,2).title,/履约中/)
});
test('New York distinguishes work in progress, management fees and units for delivery',()=>{
 for(const mode of [0,1,2]){
  const s=fixture();B.start(s,4);a.ok(B.develop(s,4,0,mode));
  a.match(G.task(s,4).title,/正在盖/);E.advance(s,B.plans[0][3]+1);
  a.equal(G.task(s,4).title,mode===2?'领回管理费':'交楼分房')
 }
});
