const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),G=require('../src/rental-goals.js');
function options(s){
 const copy=JSON.stringify(s),rows=G.tips(E,s);
 assert.equal(new Set(rows.map(t=>t[0])).size,rows.length);
 assert.equal(copy,JSON.stringify(s));
 return rows.filter(x=>x[3]).map(x=>x[0])
}
test('引导按实际套数、翻新与累计租金解锁；不修改报价、租金或随机数',()=>{
 const s=E.start(41,100);
 assert.deepEqual(options(s),['first']);E.buy(s,0,0);
 assert.deepEqual(options(s),['garage','photo']);E.buy(s,0,0,2);
 assert.ok(options(s).includes('album'));E.post(s,3000n*E.S);E.buy(s,0,0,2);
 assert.ok(options(s).includes('batch')&&options(s).includes('fix'));
 E.improve(s,0,0);assert.ok(options(s).includes('deco')&&!options(s).includes('fix'));
 E.finish(s,0,0);assert.ok(!options(s).includes('deco'));
 s.earned=999;assert.ok(!options(s).includes('company'));s.earned=1000;assert.ok(options(s).includes('company'));
 assert.ok(!options(s).includes('team'));assert.ok(!options(s).includes('talents'))
});
test('天赋、中介与分公司提示按实际轮次出现，阅读记录跨轮保留',()=>{
 const s=E.start(123,100);E.post(s,10n**14n*E.S);
 for(let i=0;i<10;i++)E.buy(s,0,i);
 assert.ok(options(s).includes('talents'));s.seen.push('tips-v1','tip:fix');
 const r=E.rebirth(s,[0,0,0,4,0]);assert.ok(E.valid(r));assert.deepEqual(r.seen,s.seen);
 assert.ok(options(r).includes('auto')&&!options(r).includes('team'));
 assert.ok(E.claimStarter(r));E.post(r,10n**16n*E.S);E.buy(r,1,0,8);assert.ok(options(r).includes('team'));
 assert.ok(E.hire(r,1));assert.ok(options(r).includes('budget'));
 for(let i=1;i<10;i++)E.buy(r,0,i);
 assert.ok(E.open(r,1));r.city=1;
 assert.ok(options(r).includes('branch'));assert.ok(E.valid(JSON.parse(JSON.stringify(r))))
});
test('关闭未领取的离线账单后，重生仍有明确的领取入口，且领取只生效一次',()=>{
 const s=E.start(94,1000);E.post(s,10n**14n*E.S);
 for(let i=0;i<10;i++)E.buy(s,0,i);
 assert.ok(E.canRebirth(s));
 E.settle(s,121000,false);assert.ok(s.gift&&!E.canRebirth(s));
 const partial=require('node:fs').readFileSync('src/studio.js','utf8').split('const needsReceipt=')[1].split('function goal()')[0];
 const needs=require('node:vm').runInNewContext(partial,{s,E});
 assert.equal(needs(),true);assert.ok(E.collect(s));assert.equal(needs(),false);assert.ok(E.canRebirth(s));assert.ok(!E.collect(s))
});
