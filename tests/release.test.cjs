// Old links must enter the same real save, with no alternate wallet or city.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const E=require('../src/empire.js');
const src=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8');
test('旧链接使用原进度，不再用预设资金或试验城市覆盖游戏',()=>{
 const start=src('studio.js').split('let mapEvent=')[0];
 const old=E.start(23,0);E.buy(old,0,0,2);
 for(const id of ['terrace','shanghai','manhattan','five','tour','agents','skyline','talents','districts','villa','away','walk']){
  const ctx={Empire:E,location:{hash:'#'+id},token(){},panel(){},redraw(){},
   raw:JSON.stringify(old),localStorage:{getItem(){return null}}};
  const state=vm.runInNewContext(start+'return load(raw)})()',ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(state)),old,id)
 }
});
test('正式源码只保留经营入口，测试桩、预设资金和施工快进留在包外',()=>{
 const files=fs.readdirSync(path.join(__dirname,'../src')).filter(k=>/\.(js|html|css)$/.test(k));
 for(const file of files)
  assert.doesNotMatch(src(file),/location\.hash|临时试玩|试玩快进|id="demo"|#demo\b|nyFast|nyExpire|window\.(scenario|terraceSetup|advanceBusiness)|qa_street_|trialNote|ticketCity/,file);
 assert.match(src('studio.js'),/const key='rent_street_live_30';/);
 assert.match(src('studio.html'),/id="walkIn"/)
});
test('正式入口不包含五城委托、天赋向导或中介子菜单，拍照直接结算',()=>{
 const game=src('studio.html')+src('studio.js');
 assert.doesNotMatch(game,/localBiz|createDesk|biz:|租约簿|街坊安家|openTree|planAuto|<em hidden>|差 ¥/);
 assert.match(game,/pay purchase/);assert.match(game,/E\.retire\(s\)/);
 assert.match(src('walk.js'),/E\.redeemSeals\(s\(\),book.marks\)/)
});
test('v0.30 正式版仅续接自己的存档，旧版、试玩和测试数据均不会变为新开局',()=>{
 const prefix=src('studio.js').split('let mapEvent=')[0];
 const other=E.start(333,0);other.money=1e14;other.earned=1e14;
 E.buy(other,0,0,9);
 const db=new Map(['rent_street_preview30','rent_street_14','qa_street_30','qa30_sandbox'].map(k=>[k,JSON.stringify(other)]));
 const ctx={Empire:E,crypto:require('node:crypto').webcrypto,token(){},localStorage:{getItem(k){return db.get(k)??null}}};
 const load=()=>vm.runInNewContext(prefix+'return load(localStorage.getItem(key),localStorage.getItem(key+":previous"))})()',ctx);
 const run=load();
 assert.equal(run.money,165);assert.equal(run.city,0);assert.equal(E.owned(run),0);
 assert.equal(run.frontier,0);assert.equal(run.points,0);assert.equal(E.rate(run),0);
 assert.ok(E.buy(run,0,0));db.set('rent_street_live_30',JSON.stringify(run));
 assert.equal(E.owned(load()),1);assert.equal(load().money,133)
});
