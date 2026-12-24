// Career inventory. Only the closest two unfinished medals reveal their objectives.
function career(selected){
 if(!s.signed)return guide();
 const g=s.growth,l=G.level(s),next=G.gates[l],base=G.gates[l-1],stats=G.stats(s);
 const won=i=>g.done.includes(i);
 const near=G.milestones.map((m,i)=>({i,p:stats[i]/m[2]})).filter(a=>!won(a.i))
  .sort((a,b)=>b.p-a.p||a.i-b.i).slice(0,2).map(a=>a.i);
 const visible=i=>won(i)||near.includes(i);
 if(!visible(selected))selected=g.done.at(-1)??near[0];
 locationArgs=[selected];
 const model=(i,large=false)=>'<canvas width="1" height="1" data-prop="9,'+i+'" class="medal10 '+(large?'turn7 spin6':'')+'" '+(large?'role="img" aria-label="'+G.milestones[i][0]+'勋章"':'aria-hidden="true"')+'></canvas>';
 const slots=G.milestones.map(([title],i)=>visible(i)?
  '<button class="pin10 '+(won(i)?'won10':'soon10')+'" data-do="pin10:'+i+'" aria-label="'+title+(won(i)?' 已获得':' 进行中')+'" aria-pressed="'+(i===selected)+'">'+model(i)+(won(i)?'':'<b></b>')+'</button>':
  '<span class="pin10 empty10" aria-hidden="true">'+ico('lock')+'</span>').join('');
 const [name,goal,count,k,add]=G.milestones[selected],done=won(selected);
 const progress=done?count:Math.min(count,stats[selected]);
 const info='<div class="pinInfo10 '+(done?'':'pending10')+'">'+model(selected,true)+
  '<div><b>'+name+'</b><small>'+goal+'</small><strong>'+['好房 +','好租客 +','议价 +'][k]+add+(k===2?' 点':'%')+'　·　20 经验</strong>'+
  (done?'<span>'+ico('check')+'已获得</span>':'<div class="track10">'+prog(progress,count)+progress+'/'+count+'</div>')+'</div></div>';
 const xp='<div class="xp10"><b>Lv.'+l+' '+levelTitle()+'</b>'+prog(g.xp-base,next?next-base:1)+'<small>'+(next?g.xp+' / '+next:'满级')+'</small></div>';
 const bonus=G.boost(s).total;
 const statsButton=btn('boost10',bonus.map((b,i)=>'<span>'+['好房','好租客','议价'][i]+' <b>+'+b+(i===2?' 点':'%')+'</b></span>').join(''),'bonus10');
 const kit=G.active(s)?btn('gear6:-1',ico('star')+(g.drops>g.seen?'新装备':'随身装备'),'primary'):btn('close','继续经营','primary');
 panel('成就背包',xp+info+'<div class="medals10">'+slots+'</div>'+bonusOrHint(),'',
    btn('odds','探索规则')+kit,false,'<b class="count10">'+g.done.length+' / '+G.milestones.length+'</b>');
 function bonusOrHint(){return statsButton+(G.active(s)?'':'<small class="need10">在租 2 套并升到 Lv.3 解锁装备</small>')}
}
function boost10(){panel('成长加成',bonus6(),'当前生效',btn('back','回到背包','primary'))}
function goalOffice10(){
 if(!Office.open(s))return '';
 const o=Office.state(s),t=o.task,n=Office.next(s);
 let line=t?'<span data-seconds10>'+Math.ceil(t.delay)+' 秒</span>':Office.ready(s)?'可传承':
  n&&s.biz.record>=n.need&&s.deals.length&&s.money>=n.cost?'可升级':o.level?'Lv.'+o.level:o.stars?'★'+o.stars:'待升级';
 return btn('office10',ico('shop')+'门店 <b>'+line+'</b>','officeLink10')
}
function shopModel10(l){
 return house({t:[0,1,3,9,15][l],c:s.city,starter:l===0,r:Math.min(4,l),ren:l?[1,3]:[]},'shopFig10')
}
function office10(message=''){
 if(!Office.open(s))return back();
 const o=Office.state(s),l=o.level,t=o.task,n=Office.next(s),a=E.totals(s);
 const bonus=Office.rate(s),level=l?Office.levels[l-1].name:'水东街租铺';
 const shop='<div class="shop10">'+shopModel10(l)+'<div><b>'+level+'　Lv.'+l+'</b><small>月净租</small><strong>'+full(a.net)+'</strong><span>分红 +'+bonus+'%</span></div></div>';
 const note10=message?'<div class="success10" role="status">'+ico('check')+message+'</div>':'';
 let upgrade='';
 if(n){
  const sample=Office.apply(a.before-a.admin,Office.percent(l+1,o.stars)+2*(o.trained||0));
  const gap=Math.max(0,n.need-s.biz.record);
  const effect=l===0?'开启门店分红':l===1?'解锁管家':l===2?'管家 30 秒 / 组':'管家 20 秒 / 组';
  const cost=gap?'在租峰值 '+s.biz.record+' / '+n.need+' 套':!s.deals.length?'先出租一套房':'升级 ¥'+compact11(n.cost);
  upgrade='<div class="up10"><div>'+flex('<b>'+n.name+'</b>','月净租 '+delta7(sample-a.net),'upHead10')+
    '<small>'+effect+'</small></div>'+
    (gap||!s.deals.length?prog(s.biz.record,n.need)+'<small class="lock11">'+ico('lock')+cost+'</small>':
    '<div class="track10">'+prog(s.money,n.cost).replace('class="progress"','class="progress" data-goal10="'+n.cost+'"')+
     '<small data-goaltext10="'+n.cost+'"></small></div>'+
     '<button data-do="buy10:'+l+'" class="primary trade11" data-buy10="'+n.cost+'"><b>'+cost+'</b><small>'+gain11(E.gain(s,0,Office.percent(l+1,o.stars)+2*(o.trained||0)))+'</small></button>')+'</div>'
 }
 let team='';
 if(l>=2){
  const price=Office.price(s),qty=Office.room(s);
  const status=t?CITY[t.c].name+' · 还剩 '+t.left+' 组':o.notice===2?'已停止，本组未扣款':o.found?'共找到 '+o.found+' 组':'朋友介绍';
  const order=q=>btn('hire10:'+q,'找 '+q+' 组 '+cash(price*q),'order10',qty<q||!s.deals.length||s.money<price*q);
  const command=t?'<div class="track10"><span data-seconds10>'+Math.ceil(t.delay)+' 秒</span>'+
   '<progress data-timer10 max="'+t.period+'" value="'+(t.period-t.delay)+'"></progress>'+btn('stop10','停止','chip')+'</div>':
    '<div class="orders10">'+order(1)+order(3)+'</div>';
  team='<div class="staff10">'+flex('<b>找房管家</b>',status)+
   '<small>每 '+(t?t.period:Office.interval(l))+' 秒找一房一人，找到扣 '+cash(t?t.price:price)+'</small>'+command+
   (!t&&(!qty||!s.deals.length)?'<small>'+(!qty?'房源或租客已满':'先出租一套房')+'</small>':'')+'</div>'
 }
 const courses=l?btn('training11',ico('star')+'管家培训 <strong>Lv.'+(o.trained||0)+' / '+l*3+(o.auto?' · 自动':'')+'</strong>','legacy10 train11'):'';
 const inherit=l>=3&&o.stars<Office.cap?btn('branch10',ico('star')+'招牌传承 <strong>'+(Office.ready(s)?'可开新店':s.biz.record<8?'在租峰值 '+s.biz.record+'/8 套':'<span data-need10>累计收租 '+full(Math.floor(s.earned))+' / 3万</span>')+'</strong>','legacy10'):'';
 const pair=Match9.homes(s).length&&V.idle(s).length;
 panel('我的门店',note10+shop+upgrade+courses+team+inherit,'',(pair?btn('pairs9','配对签约','primary'):btn('close','回到街区','primary')),false,o.stars?'<b class="count10">★ '+o.stars+'</b>':'');
 officeTick10()
}
function officeTick10(){
 const o=s.office,t=o?.task;
 const earned=screenName==='branch10'&&document.querySelector('[data-take10]');
 if(earned){
  Numbers8.text(earned,full(Math.min(30000,Math.floor(s.earned)))+' / ¥30,000');
  document.querySelector('.branch10 .progress:last-child b').style.width=Math.min(100,s.earned/300)+'%';
 }
 const need=screenName==='office10'&&document.querySelector('[data-need10]');
 if(need)Numbers8.text(need,Office.ready(s)?'可开新店':'累计收租 '+full(Math.floor(s.earned))+' / 3万');
 if(t){
  for(const el of document.querySelectorAll('[data-seconds10]'))Numbers8.text(el,Math.ceil(t.delay)+' 秒');
  const bar=document.querySelector('[data-timer10]');if(bar)bar.value=t.period-t.delay
 }
 if(screenName!=='office10')return;
 const el=document.querySelector('[data-buy10]');
 if(el){
  const cost=Number(el.dataset.buy10),left=Math.max(0,Math.ceil(cost-s.money));
  el.disabled=!!left;
  const a=document.querySelector('[data-goal10] b');if(a)a.style.width=Math.min(100,s.money/cost*100)+'%';
  Numbers8.text(document.querySelector('[data-goaltext10]'),left?'还差 '+full(left):'可以升级')
 }
 for(const btn of document.querySelectorAll('[data-do^="hire10:"]')){
  const n=+btn.dataset.do.split(':')[1],cost=Office.price(s)*n;
  const why=!s.deals.length?'先出租':Office.room(s)<n?'空位不足':s.money<cost?'差 ¥'+compact11(Math.ceil(cost-s.money)):'';
  btn.disabled=!!why;
  Numbers8.text(btn,'找 '+n+' 组 '+(why||cash(cost)))
 }
}
function branch10(){
 const o=Office.state(s);
 if(o.level<3||o.stars>=Office.cap)return back();
 const next=o.stars+1;
 panel('招牌传承','<div class="shop10">'+shopModel10(4)+'<div><b>招牌 '+o.stars+' 星 → '+next+' 星</b><small>下次开局</small><strong>'+full(18800+6000*next)+'</strong><span>永久分红 +'+25*next+'%</span><span>多套转租附加费 −40%</span></div></div>'+
  '<div class="branch10">'+flex('在租峰值',Math.min(8,s.biz.record)+' / 8 套')+prog(s.biz.record,8)+flex('累计收租','<span data-take10>'+full(Math.min(30000,Math.floor(s.earned)))+' / ¥30,000</span>')+prog(s.earned,30000)+'</div>'+
  '<div class="keep10"><b>保留</b>等级、成就、装备、房型和词条图鉴</div>'+
  '<div class="lose10"><b>重置</b>资金、房产、租客、房源、门店、培训、委托、城市和工程</div>'+
  '<p class="warning10">开新店将结束本轮经营，无法撤销。</p>','',btn('back','继续本轮')+btn('confirm11','开新店','danger',!Office.ready(s)))
}
function operate10(k,id){
 if(k==='pin10'&&screenName==='career'){
  const pos=$('panelBody').scrollTop;go('career',id);$('panelBody').scrollTop=pos;
  $('sheet').querySelector('[data-do="pin10:'+id+'"]')?.focus({preventScroll:true});return true
 }
 if(!['buy10','hire10','stop10','renew10'].includes(k))return false;
 if(!Office.open(s))return true;
 if(k==='renew10'){
  if(screenName!=='confirm11'||!Office.ready(s)||id!==s.office.stars+1)return true;
  const start=Office.branch(s);
  if(!start||!P.valid(start)||!P.save(start)){toast('存档失败，已保留本轮');return true}
  swap(start);sound('new');toast('新店开张 · 永久分红 +'+25*id+'%');return true
 }
 if(screenName!=='office10')return true;
 const before=E.totals(s).net;
 if(k==='buy10'&&Office.buy(s,id)){
  commit(null,'new');go('office10','升级成功 · 月净租 '+delta7(E.totals(s).net-before));return true
 }
 if(k==='hire10'&&Office.order(s,id)){
  commit(null,'tap');go('office10','已派出管家 · 最多花 '+cash(id*s.office.task.price));return true
 }
 if(k==='stop10'&&Office.stop(s)){
  commit(null,'tap');go('office10','委托已停止');return true
 }
 go('office10');return true
}
function officeSample10(ready){
 const a=V.start(816);a.demo6=true;a.biz.lesson=true;a.money=a.peak=ready?300000:120000;
 for(let i=0;i<(ready?8:4);i++){
  const p=V.search(a,0,0),x=V.search(a,1,0);
  if(!E.acquire(a,p.id,E.best(p),x.id))throw Error("预览租约");while(E.claim(a)){}
 }
 E.elapse(a,ready?180:32);Office.buy(a,0);
 if(ready){Office.buy(a,1);Office.buy(a,2)}
 swap(a)
}
