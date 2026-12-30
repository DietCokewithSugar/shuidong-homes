const test=require('node:test'),A=require('node:assert/strict'),E=require('../src/empire'),C=require('../src/cloud-save');
const S=E.S,book={marks:Array(12).fill(0)};
function completed(){
 const s=E.start(996,1780000000000);E.post(s,10000000000n*S);
 for(let t=0;t<10;t++)A(E.buy(s,0,t));
 E.honors.refresh(s,E);E.advance(s,105);A(E.canRebirth(s));return s
}
test('首轮仍有 165 元，重生前无论攒多少钱都清零且不发启动金',()=>{
 const s=completed();A.equal(E.initial([],0),165);
 for(const level of [0,1,2,3,4])for(const cash of [0n,10n**10n*S,10n**80n*S]){
  const prev=structuredClone(s);E.post(prev,cash);const a=E.rebirth(prev,[level,0,0,0,0]);
  A(E.valid(a));A.equal(E.initial(a.skills,1),0);A.equal(a.money,0);A.equal(E.cash(a),0n);
  A.equal(a.book.earned,'0');A.equal(a.book.principal,'0');A.equal(E.rateX(a),0n);
  A.equal(E.owned(a),0);A.equal(E.hired(a),0);A.equal(E.totalIncome(a),E.totalIncome(prev));
  A.equal(E.cash(prev),cash);A(!E.canRebirth(a));A(!E.buy(a,0,0));A(!E.redeemSeals(a,Array(12).fill(2)));
  E.settle(a,a.stamp+86400000);A.equal(a.gift,null);A.equal(E.cash(a),0n);
  const b=C.decode(C.pack(a,book,E.valid),E.valid).state;b.city=0;
  const home=E.claimStarter(b);A(home);A.equal(home.cost,0);A.equal(b.city,1);A.equal(E.cash(b),0n);
  A.equal(E.owned(b),1);A.equal(E.count(b,1),1);A.equal(E.types(b),1);A.equal(E.hired(b),0);
  A(E.rateX(b)>0n);A(!E.claimStarter(b));A(E.valid(b));
  const v=E.rateX(b);E.settle(b,b.stamp+1000,true);A.equal(E.cash(b),v);
  const d=C.decode(C.pack(b,book,E.valid),E.valid).state;A(!E.claimStarter(d));A.equal(E.cash(d),v)
 }
});
test('财富二级只放大首套租金，不影响第二套报价和增量',()=>{
 const s=completed(),a=E.rebirth(s,[1,0,0,0,0]),b=E.rebirth(s,[2,0,0,0,0]);
 E.claimStarter(a);E.claimStarter(b);A.equal(E.rateX(b),5n*E.rateX(a));
 E.advance(a,100);E.advance(b,100);A.equal(E.price(a,1,0),E.price(b,1,0));
 const x=E.rateX(a),y=E.rateX(b);A(E.buy(a,1,0));A(E.buy(b,1,0));A.equal(E.rateX(b)-y,E.rateX(a)-x)
});
test('重生后不能伪造第二次免费领取资格',()=>{
 const s=E.rebirth(completed(),[0,0,0,0,0]);A(E.claimStarter(s));A(!E.valid({...s,starter:true}));A(!E.claimStarter({...s,starter:true}));A(!E.claimStarter(E.start(391)))
});
test('原有本机和云端进度升级后只转换一次，待领取离线奖励保留',()=>{
 const old={...E.start(731,1780000000000),curve:37,money:133,earned:60,time:60,lifetime:1,totalGrades:[1,0,0,0,0]};
 delete old.book;delete old.elapsed;
 old.offices[0].earned=60;old.offices[0].h.push({n:1,units:1,lv:0,finish:0,top:{t:0,q:0,power:1,traits:[]},grades:[1,0,0,0,0]});
 old.gift={amount:60,seconds:60,away:60,gross:60,cost:0,orders:0};
 const before=JSON.stringify(old),a=E.restore(old);A.equal(JSON.stringify(old),before);A(E.valid(a));A.equal(a.money,133);A.equal(E.owned(a),1);
 const body=JSON.stringify({format:'shouzujie_v1',state:old,book});
 const b=C.decode(body,E.valid).state;A.deepEqual(b,a);A.equal(E.restore(b),b);
 const pay=BigInt(b.gift.value),balance=E.cash(b);A(pay>0n);A(E.collect(b));A.equal(E.cash(b),balance+pay);A(!E.collect(b));A(E.valid(b));
 A.throws(()=>C.decode(body.replace('"money":133','"money":-1'),E.valid));
});
