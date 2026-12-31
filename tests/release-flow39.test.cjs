const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('../src/empire.js'),V=require('../src/vault.js'),Tap=require('../src/taptap.js');
const js=fs.readFileSync(path.join(__dirname,'../src/studio.js'),'utf8');
function sessions(db){
 const ev={},host={localStorage:{setItem(k,v){db.set(k,v)},getItem(k){return db.get(k)??null},removeItem(k){db.delete(k)}},crypto:require('node:crypto').webcrypto,setInterval(){},addEventListener(k,fn){ev[k]=fn}};
 let state;
 const v=V.open({key:'test_receipt',host,doc:{hidden:false,addEventListener(){}},suspend(){},problem(){throw Error('save failed')},paused(){throw Error('locked')},ready(t){state=t?JSON.parse(t):null}});
 v.claim();return {v,state,close:ev.pagehide}
}
test('第六次视频结算经真实本机写锁保存，重开只记一次，首次重生才新增名额',async()=>{
 const db=new Map(),tab=sessions(db),s=E.start(45,1000);
 E.buy(s,0,0);E.honors.refresh(s,E);s.adViews=5;E.advance(s,80);s.stamp=81000;E.settle(s,201000,false);
 const before=s.money,earned=s.earned,g=s.gift;
 a.ok(E.valid(s)&&Tap.eligible(s));a.equal(E.capacity(s),0);
 let closeVideo,mode='skip';
 const ad=Tap.connect({createRewardedVideoAd(){return {onError(){},onClose(f){closeVideo=f},load(){return Promise.resolve()},show(){closeVideo({isEnded:mode==='complete'});closeVideo({isEnded:true});return Promise.resolve()}}}});
 const dummy=()=>{},ctx={s,E,rights:{agreed:true},bridge:ad,RentTap:Tap,adClaim:null,hostHidden:false,page:'away',document:{hidden:false},current:tab.v.owns,score:dummy,save:()=>tab.v.write(s),toast:dummy,away:dummy,close:dummy,tone:dummy,redraw:dummy,money:String,receiptLabel:String,bonusSeat:dummy};
 vm.runInNewContext(js.slice(js.indexOf('function finishAd()'),js.indexOf('function action(cmd')),ctx);
 await ctx.doubleRent();a.equal(s.money,before);a.equal(s.adViews,5);
 mode='complete';await ctx.doubleRent();await ctx.doubleRent();tab.close();
 const next=sessions(db),r=next.state;
 a.ok(E.valid(r));a.equal(r.gift,null);a.equal(r.adViews,6);a.ok(Math.abs(r.money-before-2*g.amount)<1e-6);
 a.equal(r.earned,earned);a.equal(E.capacity(r),0);a.equal(E.collect(r),null);a.equal(E.collectVideo(r,g,g.amount),null);
 E.post(r,10n**14n*E.S);for(let i=1;i<10;i++)E.buy(r,0,i);
 const fresh=E.rebirth(r,[4,0,0,0,0]);a.equal(E.capacity(fresh),2);a.ok(!E.canHire(fresh,0));a.ok(E.claimStarter(fresh));E.advance(fresh,100);E.buy(fresh,0,0,3);a.ok(E.canHire(fresh,0));a.equal(fresh.adViews,6);
 next.close()
});
test('科技单独精装后刷新房产列表，原房型数量、翻新等级与团队不变',()=>{
 const s=E.start(41,0);s.runs=1;s.points=4;s.frontier=1;s.skills[3]=4;s.auto[3]=true;E.post(s,10n**6n*E.S);s.offices.push(E.office());
 E.buy(s,0,0,5);E.improve(s,0,0);E.honors.refresh(s,E);s.honors.decorations=1;E.honors.refresh(s,E);
 const ctx={s,E,Garage:require('../src/garage.js'),mode:1,held:false,tab:'houses',nextCity:()=>1,city:()=>0};
 vm.runInNewContext(js.slice(js.indexOf('function signature()'),js.indexOf('function refresh(){')),ctx);
 const from=ctx.signature(),rate=E.rate(s);E.advance(s,5);a.equal(s.offices[0].h[0].finish,1);a.equal(s.offices[0].h[0].lv,1);a.equal(s.offices[0].h[0].n,5);
 a.ok(E.rate(s)>rate);a.notEqual(ctx.signature(),from)
});
test('离线账单包含称号加成，分项、直接领取与视频按钮按同一份账单显示',()=>{
 const g={amount:97.12,gross:97.12,honorCash:.29,seconds:88,away:88,cost:0,orders:0};
 let body,buttons;
 const env={s:{gift:g},E,rights:{agreed:true},bridge:{hasAd:true},RentTap:{eligible:()=>true},saveOK:true,adClaim:null,
  span:String,stat:(n,v)=>n+v,ico:()=>'',act:(k,v)=>v,panel:(k,title,text,actions)=>{body=text;buttons=actions}};
 vm.runInNewContext(js.slice(js.indexOf('const receiptAmount='),js.indexOf('const span='))+js.slice(js.indexOf('function away(){'),js.indexOf('function finishAd()')),env);
 env.away();a.match(body,/离线收租¥97\.12其中称号奖励¥0\.29/);a.match(buttons,/直接领 ¥97\.12/);a.match(buttons,/看完广告领双倍 ¥194\.24/);
 a.equal(g.amount,97.12);g.honorCash=0;env.away();a.ok(!body.includes('其中称号奖励'))
});
