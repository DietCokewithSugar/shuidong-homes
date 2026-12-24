const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
const src=n=>fs.readFileSync('src/'+n+'.js','utf8');
const {E,P,S,C,B}=Function('module',src('config')+'\n'+src('economy')+'\n'+src('services')+'\nreturn {E:Engine,P:Platform,S:SERVICES,C:CITY,B:BADGES}')({});
const start=()=>E.newGame(346127,0),buy=(s,p)=>E.acquire(s,p.id,E.best(p)),led=s=>E.totals(s);
test('Opening, deposit and real monthly ledger',()=>{
 let s=start();assert(P.valid(s));assert.equal(s.money,18800);
 const p=E.listed(s)[0];assert.equal(E.ask(s,p),2750);assert(buy(s,p));assert(!buy(s,p));
 const a=led(s);assert.equal(a.net,181);assert.equal(a.gross-a.up-a.tax-a.vacancy-a.service,a.net);
 assert.equal(E.elapse(s,4),90.5);assert.equal(E.elapse(s,4),90.5);
 assert(E.claim(s)&&!E.claim(s));assert(E.upgrade(s,p.id,3));assert(!E.upgrade(s,p.id,3));assert(!E.upgrade(s,p.id,NaN));
 const before=s.money;assert(E.remove(s,p.id));assert(!E.remove(s,p.id));assert.equal(s.money-before,Math.floor(2750*.83));
 assert.equal(led(s).net,0);assert(P.valid(s))
});
test('Idle duration boundaries, cap and non-duplication',()=>{
 let s=start();E.elapse(s,60);assert.equal(s.month,0);buy(s,E.listed(s)[0]);
 let m=s.money;E.elapse(s,144+42*40+80*65+2040);assert.equal(s.month,141);assert.equal(s.money-m,141*led(s).net);
 let x=E.sync(s,86400*1e3);assert.equal(x.seconds,57600);assert(Math.abs(x.income-57600*led(s).net/2040)<.00001);
 assert.equal(E.sync(s,s.stamp).income,0);assert.equal(E.sync(s,1000).income,0);assert(P.valid(s))
});
test('Discovery, protection, variability and 8th search guarantee',()=>{
 let s=start();let a=E.listed(s)[0];assert(E.reserve(s,a.id));s.pity=7;assert(E.refresh(s));assert(s.offers[0][8].r>=3);
 assert(E.listed(s).includes(a));for(let i=0;i<4;i++)assert(E.refresh(s));assert(!E.refresh(s));E.elapse(s,90);assert.equal(s.tickets,1);
 let names=new Set();for(let i=0;i<200;i++){let v=E.gen(s,0,4,'own',4,2);names.add(v.price);assert(v.attrs.every(n=>n>=0&&n<=100));assert(E.quote(s,v).net>0)}assert(names.size>100);
 assert(P.valid(s))
});
test('Ownership, tax, locked city and immediate resale',()=>{
 let s=start();s.city=4;s.money=1e8;assert(!buy(s,E.listed(s)[3]));assert(!E.begin(s,0));
 s.city=0;let p=E.listed(s)[3],m=s.money;assert(buy(s,p));assert.equal(led(s).tax,Math.round(p.app*C[0].tax/12));
 assert(E.remove(s,p.id));assert(s.money<m);assert(P.valid(s));
});
test('Per-city crews, partial delivery, all sale, all hold, no duplicate payout',()=>{
 let s=start();s.money=9e9;E.update(s);s.city=4;assert(buy(s,E.listed(s)[3]));s.month=141;
 for(let c=0;c<5;c++){s.city=c;assert(E.begin(s,1));assert(!E.begin(s,2))}assert(P.valid(s));
 let j=s.jobs[0];assert(!E.deliver(s,j.id,4));E.elapse(s,2040*60);assert(!E.deliver(s,j.id,13));assert(!E.deliver(s,j.id,-1));
 let m=s.money,v=E.sellEstimate(s,j);assert(E.deliver(s,j.id,4));assert.equal(s.money-m,8*v);assert.equal(s.deals[0].units,4);assert(!E.deliver(s,j.id,4));
 for(let j of [...s.jobs])assert(E.deliver(s,j.id,j.c%2?0:j.count));assert.equal(s.delivered.length,5);assert.equal(led(s).units,29);assert(P.valid(s))
});
test('A preview of a locked district survives reload and cannot authorize a trade',()=>{
 const s=start();assert(buy(s,E.listed(s)[2]));
 for(let city of [1,2,3,4]){
  s.city=city;assert(s.peak<C[city].open);
  assert(P.valid(s));P.save(s);let t=P.load();assert.deepEqual(t,s);
  assert(!buy(t,E.listed(t)[0]));assert.equal(t.deals.length,1)
 }
});
test('Daily work limits, 30 commissions, rare collection, ad caps',()=>{
 let s=start();for(let i=0;i<6;i++)assert(E.work(s));assert(!E.work(s));
 buy(s,E.listed(s)[0]);s.deals[0].attrs.fill(100);
 for(let d=0;d<30;d++){E.sync(s,d*86400000);assert(E.stamp(s));assert(!E.stamp(s))}
 assert.equal(s.dayClaims.length,30);assert(s.badges.includes(8));
 let a=led(s).net;assert(E.benefit(s,'bonus'));assert(E.benefit(s,'bonus'));assert(!E.benefit(s,'bonus'));assert.equal(led(s).net,a);assert(P.valid(s))
});
test('A malformed backup cannot be rendered, accepted twice or load as a live sandbox',()=>{
 let s=start();for(let corrupt of [m=>m.log[0][0]='<x>',m=>m.offers[0][0].room='<x>',m=>m.offers[0][1].id=m.offers[0][0].id,m=>m.badges.push(999),m=>m.offers[1][1].attrs=null,m=>m.money=-1,m=>m.goal=9999,m=>m.jobs=[null],m=>m.signed='x']){let a=structuredClone(s);corrupt(a);assert(!P.valid(a))}
 P.save(s);let t=structuredClone(s);t.trial=true;t.money+=1000;P.save(t);assert.equal(P.load().money,18800);assert.equal(P.load(true).money,19800);
});
test('Offline mock of TapTap calls, slot conflict, achievement de-duplication, current score, advertisement cancellation',async()=>{
 let a=start(),scores=[],badges=[],board=0,files={},remote=null,closed,apiCalls=0;
 const ids=JSON.parse(fs.readFileSync('services.default.json','utf8'));
 assert.equal(Object.keys(ids.achievements).length,B.length);assert.equal(ids.ads,false);
 Object.assign(S,ids);assert(!P.available(a).rank);S.ads=true;
 global.innerHeight=820;global.innerWidth=390;
 global.tap={env:{USER_DATA_PATH:'mem'},getCloudSaveManager:()=>({
  getArchiveList:v=>v.success({saves:remote?[remote]:[]}),
  createArchive:v=>{remote={...v.archiveMetaData,uuid:'slot',fileId:'1'};files.s=files[v.archiveFilePath];v.success(remote)},
  updateArchive:v=>{assert.equal(v.archiveUUID,remote.uuid);files.s=files[v.archiveFilePath];remote.fileId='2';v.success(remote)},
  getArchiveData:v=>{assert.equal(v.archiveFileId,'2');files[v.targetFilePath]=files.s;v.success({filePath:v.targetFilePath})}
 }),getFileSystemManager:()=>({writeFile:v=>{files[v.filePath]=v.data;v.success()},readFile:v=>v.success({data:files[v.filePath]})}),
 createAchievementManager:()=>({registerListener(){},unlockAchievement(v){badges.push(v.achievementId)}}),
 getLeaderboardManager:()=>({submitScores(v){scores.push(v.scores[0].score);v.callback.onSuccess({})},openLeaderboard(v){board++;v.onSuccess()}}),
 createRewardedVideoAd:()=>({onClose(f){closed=f},onError(){},load(){return Promise.resolve()},show(){apiCalls++;closed({isEnded:apiCalls>1})}})
 };
 await P.board(a);assert.equal(scores.length,0);assert(buy(a,E.listed(a)[0]));P.sync(a);P.sync(a);assert.deepEqual(badges,[ids.achievements.first]);
 await P.board(a);assert.deepEqual(scores,[led(a).net]);assert.equal(board,2);
 assert.equal(await P.slot(),null);await P.upload(a,null);await assert.rejects(()=>P.upload(a,null));await P.upload(a,'1');
 assert.deepEqual(await P.download(a,remote),a);assert(!await P.video(a));assert(await P.video(a));
 E.remove(a,a.deals[0].id);await P.board(a);assert.equal(scores.at(-1),0);
 let t=structuredClone(a);t.trial=true;assert(!Object.values(P.available(t)).some(Boolean));await assert.rejects(()=>P.upload(t,'2'));assert(!await P.video(t));assert(!await P.board(t));delete global.tap
});

test('Investment comparison is tenant-aware, tax-inclusive and uses marginal company fees without changing a lead',()=>{
 const s=start(),p=E.listed(s)[0];
 const original=structuredClone(p),empty=E.investment(s,p);
 assert.equal(empty.cash,E.ask(s,p));assert.equal(empty.net,E.bill(p,E.best(p)).net);
 assert.equal(empty.increment,empty.net);assert.equal(empty.refundable,Math.floor(empty.cash*.83));
 assert.equal(empty.months,Math.ceil(empty.cash/empty.increment));
 const tenant={id:99,n:-1,c:0,r:2,f:0,name:'新租客',job:'设计师',face:0};
 const matched=E.investment(s,p,tenant),home={...p,client:tenant};
 assert.equal(matched.net,E.bill(home,E.best(home)).net);
 assert(matched.net>empty.net);assert.equal(matched.roi,12*matched.increment/matched.cash);
 assert.deepEqual(p,original);
 const own=E.gen(s,4,15,'own',4);
 own.base=9000000;own.units=24;s.deals.push(own);
 const before=E.totals(s),q=E.gen(s,4,4,'own',5);
 assert(before.before>3000000);
 const v=E.investment(s,q),raw=E.bill(q,E.best(q)).net;
 assert.equal(v.increment,E.pooled(before.before+raw)-before.net);
 assert(v.increment<raw);assert.equal(v.refundable,0);
 assert.equal(v.roi,12*v.increment/v.cash);
 assert.equal(E.totals(s).net,before.net);
});
