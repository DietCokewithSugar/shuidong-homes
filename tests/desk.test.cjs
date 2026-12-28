// Exercise the desk controller without a browser. Rendering, hit areas and the
// real canvas remain covered separately by the mobile harness in studio.html.
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),B=E.business,createGuide=require('../src/guide.js');
const fs=require('node:fs'),vm=require('node:vm');
function fixture(){
 const s=E.start(31,0);s.money=s.earned=1e10;
 E.buy(s,0,0,3);s.time=1200;assert.ok(E.open(s,1));s.city=1;
 let html='',toast='';
 const area={scrollTop:0,querySelectorAll:()=>[]};
 const dialog={dataset:{},querySelector:q=>q==='.content'?area:null,
  querySelectorAll:q=>q==='button'?[...html.matchAll(/data-act="([^"]+)"[^>]*data-cost="(\d+)"/g)].map(m=>({dataset:{act:m[1],cost:m[2]}})):[]};
 const create=vm.runInNewContext(fs.readFileSync(require.resolve('../src/desk.js'),'utf8')+'\ncreateDesk',
  {Empire:E,createGuide,createFifth:require('../src/fifth.js'),createRiverside:require('../src/river.js'),document:{getElementById:()=>dialog}});
 const act=(key,t,cl='',off=false,extra='')=>'<button data-act="'+key+'" '+(off?'disabled':'')+' '+extra+'>'+t+'</button>';
 const desk=create({state:()=>s,fast:()=>true,trial:()=>true,page:()=>'biz',panel:(_,t,body,foot)=>{html=t+body+foot},
  quiet:()=>true,save(){},redraw(){},tone(){},toast:x=>{toast=x},act,
  priceBtn:(k,t,n)=>act(k,t,'',s.money<n,'data-cost="'+n+'"'),ico:()=>'',art:()=>'',fmt:String,price:String,
  money:String,tick:String,stat:(x,y)=>x+y,track:()=>''});
 desk.open();
 function click(key){
  const cmd='biz:'+key;
  assert.ok(html.includes('data-act="'+cmd+'"'),key+' missing in '+dialog.dataset.scene);
  const cost=dialog.querySelectorAll('button').find(b=>b.dataset.act===cmd)?.dataset.cost;
  desk.handle(cmd,cost,desk.revision())
 }
 return {s,click,desk,view:()=>dialog.dataset.scene,html:()=>html,toast:()=>toast}
}
test('成都试营业全程不扣费，退回保留选择，开业、布置、接单、手记与调价可达',()=>{
 const {s,desk,click,view,html}=fixture(),before=JSON.stringify(s);
 for(const key of ['practice','sampleFit:1','sampleFit:5','practice:1','samplePrice:2','practice:2','samplePrice:0'])click(key);
 assert.match(html(),/944/);assert.equal(JSON.stringify(s),before);
 for(const key of ['start','theme','style:5','fit:0','improve:5','back','pricing','price:4','back','pricing'])click(key);
 assert.match(html(),/seasonPlan/);assert.equal(B.estate(s,1).inns.length,0);
 click('inn');assert.equal(view(),'result');click('toRoom:1');
 const a=B.estate(s,1).inns[0];assert.equal(a.plan.join(), '0,1,2');
 E.advance(s,19.2);desk.refresh();click('decor');assert.ok(a.paid);
 E.advance(s,.8);desk.refresh();click('book');assert.equal(B.estate(s,1).offer.id,a.id);
 click('history');assert.match(html(),/第 1 期/);click('back');
 E.advance(s,20);desk.refresh();click('adjust');click('price:3');click('reprice');
 assert.equal(a.pending.price,3);assert.equal(view(),'room');assert.ok(E.valid(s));
 E.advance(s,40);desk.refresh();assert.match(html(),/回惠州/);
 click('changeMode');click('toggle');E.advance(s,20);desk.refresh();
 assert.ok(!a.on);click('toggle');assert.ok(a.on);assert.ok(E.valid(s))
});
test('跨季确认只刷新报价，重复开业不能超用房源',()=>{
 const {s,desk,click,toast}=fixture();
 for(const k of ['start','theme','style:2','pricing','inn','toRoom:1','adjust','price:0'])click(k);
 const a=B.estate(s,1).inns[0];E.advance(s,20);click('reprice');
 assert.match(toast(),/重新确认/);assert.ok(!a.pending);
 click('reprice');assert.equal(a.pending.price,0);
 assert.ok(!B.inn(s,1,0,2));assert.equal(B.spare(s,1,0),0);desk.open('continue')
});

test('成都来信不签约，惠州补窗回看报价，成交后回执和租约簿都可返回成都',()=>{
 const {s,desk,click,view,html}=fixture();
 const before=JSON.stringify(s);
 desk.open('letter');assert.match(html(),/回惠州配房/);assert.equal(JSON.stringify(s),before);
 s.city=0;desk.open('locals');click('start');click('match:0');click('leaseReview');click('lease');
 click('locals');click('selectHome:0');click('offers');
 assert.equal(view(),'offers');assert.match(html(),/街坊价.*稳租价.*品质价/);
 assert.equal(B.local.data(s),undefined);
 click('kind:2');click('localFit:1');click('improve:5');click('back');
 assert.match(html(),/多签两个月/);const n=s.money;
 click('rentTo');assert.equal(view(),'result');assert.match(html(),/回成都继续经营/);
 assert.equal(s.money,n);click('locals');click('tenant:0');assert.match(html(),/5 个月/);
 E.advance(s,60);desk.refresh();click('selectHome:0');click('offers');click('kind:0');click('rentTo');click('locals');
 E.advance(s,60);desk.refresh();click('service:0');click('coupon');assert.match(html(),/券后实付/);
 click('refer');assert.equal(B.local.data(s).coupon,0);assert.ok(E.valid(s))
});
test('比价期间收入、房屋或档期改变必须重新确认，重复提交只签一份',()=>{
 const {s,desk,click,view}=fixture();
 s.city=0;desk.open();click('start');click('match:0');click('leaseReview');click('lease');
 click('locals');click('selectHome:0');click('offers');
 const quoted=desk.revision();assert.ok(E.buy(s,0,0));
 desk.handle('biz:rentTo',undefined,quoted);assert.equal(view(),'offers');assert.equal(B.local.data(s),undefined);
 const now=desk.revision();desk.handle('biz:rentTo',undefined,now);assert.equal(view(),'result');
 const signed=JSON.stringify(s);desk.handle('biz:rentTo',undefined,now);assert.equal(JSON.stringify(s),signed)
});

function riverside(){
 const ui=fixture(),{s,desk}=ui;
 for(let i=2;i<=3;i++){
  s.time+=1200;s.offices[i-1].earned=1e10;assert.ok(E.open(s,i));s.city=i
 }
 s.time=4380;s.money=5e8;desk.open();
 return ui
}
test('玉林路来信与滨江试卖都不占房，能等摄影师递价、签字、回看并继续',()=>{
 const story=fixture(),before=story.s.money;
 for(const k of ['shStory','shPhoto:1','shSkip'])story.click(k);
 assert.ok(story.s.seen.includes('riverPhoto'));assert.equal(story.s.money,before);
 const {s,desk,click,html}=riverside(),saved=JSON.stringify(s);
 for(const k of ['shTry','shSample:1','shRate:2','back'])click(k);
 assert.equal(JSON.stringify(s),saved);
 for(const k of ['start','shView:0','shChoose:1','shTake','shBuild','shVisitors','shBuyer:1'])click(k);
 assert.match(html(),/后可签/);E.advance(s,30);desk.refresh();
 click('shRate:1');click('shSend');E.advance(s,10);desk.refresh();
 click('shSell:1');click('shClose');click('shAlbum');assert.match(html(),/顾桐/);
 click('back');click('shBoard');assert.ok(E.valid(s));assert.equal(B.estate(s,3).history.length,1)
});
test('上海跨期核价、代售退还、过渡出租换客都可从交易桌完成',()=>{
 const {s,desk,click,html}=riverside();
 click('start');click('shView:0');E.advance(s,60);desk.refresh();
 click('shRefresh');click('shMode:1');const cash=s.money;
 click('shTake');assert.equal(cash,s.money);click('shSell:-2');click('shClose');click('shBoard');
 for(const k of ['shView:1','shTake','shRent','shLet'])click(k);
 E.advance(s,60);desk.refresh();assert.doesNotMatch(html(),/biz:shRent/);
 for(const k of ['shBuild','shVisitors','shBuyer:2','shSell:2','shClose'])click(k);
 assert.equal(B.estate(s,3).history[0].rent,4*B.exchange.U);assert.ok(E.valid(s))
});
test('上海直达入口可重置，试玩加载和自动保存均不会访问普通档',()=>{
 const body=fs.readFileSync(require.resolve('../src/studio.js'),'utf8').split('let mapEvent=')[0];
 const io=[],ctx={Empire:E,location:{hash:'#shanghai'},token:()=>'',createDesk:()=>({}),panel(){},redraw(){},
  localStorage:{getItem:key=>io.push(key),setItem:key=>io.push(key)}};
 const [fresh,state]=vm.runInNewContext(body+'s=load();B.start(s,3);B.acquire(s,3,0);save();return [load(),s]})()',ctx);
 assert.equal(fresh.money,5e8);assert.equal(fresh.city,3);assert.equal(fresh.offices.length,4);
 assert.equal(fresh.business,undefined);assert.equal(B.exchange.live(state).length,1);
 assert.ok(E.valid(fresh)&&E.valid(state));assert.deepEqual(io,[])
});

function avenue(){
 const ui=riverside(),{s,desk}=ui;
 s.offices[3].earned=s.money=s.earned=1e13;s.time=4800;
 assert.ok(E.open(s,4));
 s.money=6e10;s.city=4;desk.open();
 return ui
}
test('第五大道从成都合照到试排、开工、分配、到期、回售，全程可达',()=>{
 const lesson=fixture();lesson.click('nyStory');lesson.click('nyStoryChoice:1');lesson.click('nyStorySave');
 assert.ok(lesson.s.seen.includes('nyStory1Team'));
 const {s,click,html,view}=avenue(),before=JSON.stringify(s);
 const run=(...keys)=>{for(const k of keys){click(k);assert.doesNotMatch(html(),/NaN|undefined|Infinity/);assert.ok(E.valid(s),k)}};
 run('nyTry','nyLearn:1','nyTime:60');assert.match(html(),/352.277/);
 for(let i=1;i<5;i++)run('nySample:'+i,'nyPrice:2','nyWeek:2');
 assert.equal(before,JSON.stringify(s));run('start','nyTarget','nyPick:0','nyMode:1','nySave');
 run('plan:0','funding','mode:1','nyRooms','nyLease:1','nyPricing','nyPrice:0','nyBudget');
 assert.match(html(),/230.4/);assert.equal(s.money,6e10);
 run('nyStart','nyFast','nyCheck','nyDeliver');assert.equal(view(),'nyDone');assert.equal(B.spare(s,4,10),0);
 run('nyBook','back','nyExpire');assert.equal(B.spare(s,4,10),4);run('nyExit:0:0','nySell');assert.equal(B.spare(s,4,10),3);
});
test('跨档期二次确认、保留线授权与代建验收',()=>{
 const {s,click,desk,html}=avenue();s.reserve=1e11;
 for(const k of ['start','funding','mode:2','nyBudget'])click(k);
 E.advance(s,61.1);desk.refresh();assert.match(html(),/重新核价/);
 click('nyRefresh');click('nyStart');assert.match(html(),/动用保留资金/);
 const d=B.estate(s,4);assert.equal(d.project,null);click('nyApprove');assert.equal(d.project.mode,2);
 click('nyFast');click('nyDeliver');assert.equal(B.level(s,4),2);assert.equal(s.reserve,1e11);assert.ok(E.valid(s))
});

test('曼哈顿直达入口用独立临时进度，开工和读档均不接触普通存档',()=>{
 const body=fs.readFileSync(require.resolve('../src/studio.js'),'utf8').split('let mapEvent=')[0];
 const io=[],ctx={Empire:E,location:{hash:'#manhattan'},token:()=>'',createDesk:()=>({}),panel(){},redraw(){},
  localStorage:{getItem:key=>io.push(key),setItem:key=>io.push(key)}};
 const [fresh,state]=vm.runInNewContext(body+'s=load();B.start(s,4);B.develop(s,4,0,1,{lease:1});save();return [load(),s]})()',ctx);
 assert.equal(fresh.money,6e10);assert.equal(fresh.city,4);assert.equal(fresh.offices.length,5);
 assert.equal(fresh.business,undefined);assert.equal(B.estate(state,4).project.q,4);
 assert.ok(E.valid(fresh)&&E.valid(state));assert.deepEqual(io,[])
});
