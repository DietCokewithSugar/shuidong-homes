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
  {Empire:E,createGuide,document:{getElementById:()=>dialog}});
 const act=(key,t,cl='',off=false,extra='')=>'<button data-act="'+key+'" '+(off?'disabled':'')+' '+extra+'>'+t+'</button>';
 const desk=create({state:()=>s,trial:()=>true,page:()=>'biz',panel:(_,t,body,foot)=>{html=t+body+foot},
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
