(()=>{
'use strict';
const E=Empire,$=id=>document.getElementById(id), $$=(sel,el=document)=>Array.from(el.querySelectorAll(sel));
const key='rent_street_14';
const fresh=()=>E.start(new Uint32Array(crypto.getRandomValues(new Uint32Array(1)))[0]);
let returnTab='houses',tab='houses',mode=1,page='',arg=0,plan=[],s,saveOK=true,prevKey='',mapKey='',held=null,ignore=0,timer,noticeTimer,sfx;
const fmt=(v,up=false)=>RentalGoals.compact(v,up);
const money=v=>'¥'+fmt(v),price=v=>'¥'+fmt(v,true),exact=v=>'¥'+Math.floor(v).toLocaleString('en-US');
const tick=v=>v>=1000?fmt(v):String(+v.toFixed(2)),gain=v=>'+'+tick(v)+'/秒';
const span=t=>{t=Math.floor(t);return (t>=3600?Math.floor(t/3600)+'小时':'')+(t>=60?Math.floor(t/60)%60+'分':'')+(t<3600?t%60+'秒':'')};
const num=(id,val)=>Numbers.amount($(id),String(val)),ico=token;
const city=()=>s.city,office=()=>s.offices[city()],quiet=()=>s.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches;
const nameOf=(t,c=city())=>E.label(c,t);
const carried=(c,t)=>c===0&&t<=E.maxType(s,0)&&s.kept.find(k=>k.t===t);
const art=(t,c=city(),kind='h')=>'<canvas aria-hidden="true" class="art" data-art="'+[kind,t,c].join(':')+'"></canvas>';
function models(el){
 for(const a of $$('canvas[data-art]',el)){
  const [k,t,c,theme,stars,tower,n,share]=a.dataset.art.split(':');
  const i=+theme,phase=+stars,q=+tower;
  const tag=k==='n'?[0,0,0,0,-1,phase===3?i:-1,phase===3?-1:i,-1,phase,q,+n,+share]:k==='s'?[0,0,0,0,-1,-1,-1,-1,+theme,+stars]:k==='v'?[+theme,+stars,0,0,-1,+tower,-1]:null;
  const src=k==='a'?Atlas.broker(+t):Atlas.house(+t,+c,s.offices[c]?.h[t]?.lv||0,tag);
  const size=Math.min(src.width,Math.max(140,Math.ceil(a.clientWidth*2)));
  a.width=a.height=size;const ctx=a.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,size,size)
 }
}
const act=(a,body,cl='',disabled=false,more='')=>'<button class="'+cl+'" data-act="'+a+'" '+(disabled?'disabled':'')+' '+more+'>'+body+'</button>';
const stat=(name,v)=>'<div class="stat"><span>'+name+'</span><b>'+v+'</b></div>';
const track=(n,t)=>'<div class="track"><i style="width:'+Math.max(0,Math.min(100,100*n/t))+'%"></i></div>';
const priceBtn=(a,title,cost,extra='',cl='gold')=>{
 const buy=a.startsWith('buy:');
 return act(a,'<b>'+title+' '+price(cost)+'</b>'+(extra?'<small>'+extra+'</small>':'')+(buy?'':'<em hidden></em>'),
  cl+' pay'+(buy?' purchase'+(title.length+price(cost).length>9?' long':''):''),s.money<cost,'data-cost="'+cost+'"')
};
function tone(code=0){
 if(!s.sound)return;
 try{
  sfx??=new AudioContext();if(sfx.state==='suspended')sfx.resume();
  const now=sfx.currentTime;
  [523,659,784,1047,1319].slice(0,2+Math.min(3,code)).forEach((f,i)=>{
   const o=sfx.createOscillator(),g=sfx.createGain(),t=now+.056*i;
   o.frequency.value=f;o.connect(g);g.connect(sfx.destination);g.gain.setValueAtTime(.029,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.start(t);o.stop(t+.2)
  })
 }catch{}
}
function toast(msg,duration=1800){
 const el=$('toast');el.textContent=msg;el.classList.add('on');clearTimeout(timer);
 timer=setTimeout(()=>el.classList.remove('on'),duration)
}
let vault;
const playing=()=>!!vault?.active();
const current=()=>!!vault?.owns();
function unavailable(){saveOK=false;$('saveWarning').hidden=false}
function save(state=s){
 if(!vault?.write(state))return false;
 saveOK=true;$('saveWarning').hidden=true;return true
}
const B=E.business;
const desk=createDesk({state:()=>s,page:()=>page,panel,redraw,save,toast,tone,act,priceBtn,ico,fmt,money,price,tick,span,track,stat,art,quiet});
function load(last,prev){
 let legacy;
 try{legacy=localStorage.getItem(key)}catch{}
 for(const raw of [last,prev,legacy]){
  if(!raw)continue;
  try{
   const a=JSON.parse(raw);
   if(E.valid(a)){
    if(last&&raw!==last)toast('已恢复上一次有效存档');
    return E.migrate(a)
   }
  }catch{}
  if(raw===last)try{localStorage.setItem(key+'_five_recover',raw)}catch{}
 }
 if(last||legacy)toast('存档异常，已保留原始记录');
 return fresh()
}
let mapEvent=null,mapSlot=-1,walk=null;
function paintMap(force=false){
 const c=city(),h=office().h,paused=!playing()||!!page||document.hidden||!!walk?.active();
 const levels=E.names.map((_,i)=>h[i]?.lv||0);
 const street=B.street(s,c);
 const key=[c,E.count(s,c),paused,quiet(),E.rate(s),...levels,JSON.stringify(street)].join(':');
 const event=paused?null:mapEvent;
 if(!force&&!event&&key===mapKey)return;
 if(event)mapEvent=null;
 mapKey=key;
 Avenue.update({city:c,street,counts:E.names.map((_,i)=>(h[i]?.n||0)+(carried(c,i)?1:0)),rates:E.names.map((_,i)=>E.income(s,c,i)),levels,quiet:quiet(),paused,event})
}
function header(){
 const r=E.rate(s),c=city();
 num('cash',money(s.money));num('rate','+'+tick(r));
 $('cash').closest('button').setAttribute('aria-label','查看收租账本，可用资金 '+exact(s.money));
 $('rate').closest('button').setAttribute('aria-label','查看收租账本，每秒租金 '+tick(r));
 $('mapTools').lastElementChild.hidden=!s.gift;
 $('walkIn').hidden=c!==0||!E.portfolio(s,0).total;
 document.body.dataset.city=c;
 $('wallet').classList.toggle('compact',money(s.money).length+tick(r).length>10);
 const ready=desk.ready(s,c),id=[c,ready,B.level(s,c)].join('/');
 if($('location').dataset.key!==id){
  $('location').dataset.key=id;
  $('location').innerHTML=ico('city',22)+'<b>'+(c===4?'纽约 · 曼哈顿':E.cities[c]+' · '+E.streets[c])+'</b>'+(ready||!c?'':'<small>'+Regions.profiles[c].weather+'</small>');
  $('localBiz').hidden=!ready;
  if(ready)$('localBiz').innerHTML='<b>'+B.titles[c]+'</b><small>Lv.'+B.level(s,c)+'</small>'
 }
}
function affordable(){
 let rate;
 for(const b of $$('[data-cost]',folded?$('dialog'):document)){
  const cost=+b.dataset.cost,left=cost-s.money,missing=left>0;
  b.disabled=missing;b.classList.toggle('short',missing);
  if(b.classList.contains('purchase')){
   const progress=RentalGoals.funding(s.money,cost);
   b.style.setProperty('--cash',progress+'%');
   b.setAttribute('aria-label',b.querySelector('b').textContent+'，'+b.querySelector('small').textContent+
    (missing?'，已攒 '+Math.floor(progress)+'%':'，现在可买'));
   const swap=b.closest('.homeRow')?.querySelector('.single');
   if(swap)swap.hidden=!(missing&&+swap.dataset.unit<=s.money);
   continue
  }
  const em=b.querySelector('em');em.hidden=!missing;
  if(missing){
   const wait=b.matches('[data-act^="renovate:"],[data-act^="finish:"]')?RentalGoals.wait(s,cost,rate??=E.rate(s)):0;
   Numbers.text(em,'差 '+price(left)+(wait&&wait<100?' · 约'+wait+'秒':''))
  }
 }
}
const nextCity=()=>s.offices.length;
const delayLabel=seconds=>seconds>3600?'约'+Math.ceil(seconds/3600)+'小时':seconds>=100?'约'+Math.ceil(seconds/60)+'分':'约'+seconds+'秒';
function savingsGoal(){
 const {c,t}=s.plan,cost=E.price(s,c,t),wait=RentalGoals.wait(s,cost,E.rate(s));
 const label=(city()===c?'攒钱买':E.cities[c]+' · ')+nameOf(t,c);
 const status=cost<=s.money?'已攒够 '+price(cost):wait?delayLabel(wait):'差 '+price(cost-s.money);
 return ['saving',label,status,s.money,cost,'target','key']
}
function amountLabel(n){return fmt(n)+' 套'}
function holdings(c){
 const p=E.portfolio(s,c);
 return amountLabel(p.total)+(p.kept?' · 含传承 '+p.kept+' 套':'')+(p.developed?' · 开发 '+p.developed:'')
}
function goal(){
 const n=E.owned(s),c=nextCity(),t=E.maxType(s,city())+1,o=office();
 if(s.plan)return savingsGoal();
 const guide=RentalGoals.next(E,s);
 if(!n&&guide)return ['start',s.kept.length?'本轮第一套':guide.title,price(guide.cost)+' 开始收租',0,1,'start','key'];
 const here=city(),units=E.count(s,here),needed=E.agentNeed[here];
 const gate=E.opening(s);
 if(gate?.ready)return ['open',E.cities[c]+'分公司',s.money<E.fees[c]?'差 '+price(E.fees[c]-s.money):'可以开业',s.money,E.fees[c],'cities','city'];
 if(guide){
  const fix=guide.kind==='renovate',cost=guide.cost,missing=cost-s.money;
  const seconds=RentalGoals.wait(s,cost,E.rate(s));
  const countGoal=!fix&&!guide.t;
  const value=countGoal?guide.done+' / '+guide.target+' 套':missing>0?(fix?'差'+price(missing)+(seconds?' · '+delayLabel(seconds):''):'已攒 '+Math.floor(RentalGoals.funding(s.money,cost))+'%'):
   fix?'租金 '+gain(guide.gain):price(cost)+' · '+gain(guide.gain);
  const quick=countGoal&&guide.done<3&&missing<=0;
  return ['rentStep',guide.title,quick?price(cost)+' · '+gain(guide.gain)+' 起':value,countGoal?guide.done:s.money,countGoal?guide.target:cost,
   quick?'quick:0:1':'house:'+guide.t,fix?'hammer':guide.t?'key':'home']
 }
 if(!E.agentOpen(s,here))return ['hire','买房解锁中介',units+' / '+needed+' 套',units,needed,'tab:houses','home'];
 if(!o.team.length&&units<12&&s.money>=E.hireCost(s,here))return ['hire','雇中介自动买房',price(E.hireCost(s,here)),s.money,E.hireCost(s,here),'tab:agents','agents'];
 const {earned,next}=E.progress(s,here);
 const unlock=()=>['goal','解锁'+nameOf(t),fmt(earned)+' / '+fmt(next,true),earned,next,'nextHome','key'];
 if(s.points<20&&E.award(s))return ['prestige','可以传承了','+'+E.award(s)+' 天赋点',1,1,'tab:talents','talents'];
 if(gate&&gate.earned>=gate.need)return ['wait',E.cities[c]+'分公司',span(gate.wait),gate.interval-gate.wait,gate.interval,'cities','city'];
 if(o.h.some(h=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),o.h.indexOf(h)).cost<=s.money)){
  const i=o.h.findIndex((h,i)=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),i).cost<=s.money);
  return ['up',nameOf(i)+'可翻新',gain(E.upgrade(s,city(),i).gain),1,1,'house:'+i,'hammer']
 }
 const rentTime=Number.isFinite(next)?(next-earned)/E.local(s,here):Infinity;
 const branchTime=gate?Math.max(gate.wait,(gate.need-gate.earned)/E.local(s,c-1)):Infinity;
 const legacyTime=s.points<20?(E.goal(s)-s.earned)/E.rate(s):Infinity;
 if(Number.isFinite(rentTime)&&rentTime<Math.min(branchTime,legacyTime))return unlock();
 if(gate&&branchTime<=legacyTime)return ['goal',E.cities[c]+'分公司',fmt(gate.earned)+' / '+fmt(gate.need,true),gate.earned,gate.need,'cities','city'];
 if(s.points<20)return ['goal','下次传承',fmt(s.earned)+' / '+fmt(E.goal(s)),s.earned,E.goal(s),'tab:talents','talents'];
 return ['full','六城联营',fmt(n)+' 套',1,1,'cities','crown']

}
// The active goal belongs to the street, independent of the selected tab.
function goalBar(){
 const [id,title,value,amount,total,cmd,icon]=goal(),el=$('mission');
 if(el.dataset.kind!==id||$('goalTitle').textContent!==title){
  el.dataset.kind=id;
  $('goalTitle').textContent=title;
  $('goalIcon').innerHTML=ico(icon,27)
 }
 if(cmd!==el.dataset.act&&cmd.startsWith('house:')&&tab==='houses'&&!folded&&!page&&!quiet()){
  const row=$('list').querySelector('[data-act="'+cmd+'"]')?.closest('.homeRow');
  row?.animate?.([{backgroundColor:'#ffe5a1'},{backgroundColor:'#fffef6'}],{duration:1050})
 }
 el.dataset.act=cmd;
 if(cmd.startsWith('quick:')||cmd==='start'){
  el.dataset.quote=String(E.price(s,city(),0));el.setAttribute('aria-label',title+'，'+price(+el.dataset.quote)+'，买下即收租')
 }else{
  delete el.dataset.quote;el.setAttribute('aria-label',title+'，'+value+(cmd.startsWith('house:')?'，查看详情':''))
 }
 $('goalTrack').firstElementChild.style.width=Math.min(100,100*amount/total)+'%';
 Numbers.text($('goalValue'),value)
}
let folded=false,scrollBeforeFold=0;
function setFolded(next,restore=true){
 if(folded===next)return;
 stop();
 if(next)scrollBeforeFold=$('list').scrollTop;
 folded=next;
 $('deck').classList.toggle('folded',next);
 $('fold').setAttribute('aria-expanded',String(!next));
 $('fold').setAttribute('aria-label',next?'展开菜单':'收起菜单');
 if(!quiet()){
  const part=next?$('goals'):$('deck');
  part.animate?.([{transform:'translateY('+(next?-20:40)+'px)'},{transform:'translateY(0)'}],{duration:180,easing:'ease-out'})
 }
 if(!next&&restore){
  redraw(true);
  $('list').scrollTop=scrollBeforeFold
 }
}
$('fold').addEventListener('click',()=>setFolded(!folded));
// The strip stays within reach when the menu is closed. The list keeps native
// scrolling. Only a downward pull starting at its top belongs to the drawer.
let swipe=null,pull=null,blockTap=false;
function finishSwipe(start,x,y){
 if(!start||page||start.folded!==folded)return;
 const dy=y-start.y;
 if(Math.abs(dy)<34||Math.abs(dy)<Math.abs(x-start.x)*1.35||(dy>0)===folded)return;
 stop();blockTap=true;
 setFolded(!folded)
}
document.addEventListener('pointerdown',e=>{
 blockTap=false;swipe=null;
 if(!e.isPrimary||e.button!==0||page)return;
 if(e.target.closest('#goals,#head,#tabs')||e.target===$('menu')||
   (folded&&e.target===$('avenue')&&e.clientY>innerHeight-140))
  swipe={x:e.clientX,y:e.clientY,folded,id:e.pointerId}
},true);
window.addEventListener('pointerup',e=>{
 const start=swipe;swipe=null;
 if(start?.id===e.pointerId)finishSwipe(start,e.clientX,e.clientY)
},true);
window.addEventListener('pointercancel',()=>swipe=null);
document.addEventListener('click',e=>{
 if(blockTap){blockTap=false;if(e.detail){e.preventDefault();e.stopImmediatePropagation()}}
},true);
$('list').addEventListener('touchstart',e=>{
 const t=e.touches[0];
 pull=e.touches.length===1&&$('list').scrollTop<=0?{x:t.clientX,y:t.clientY,folded}:null
},{passive:true});
$('list').addEventListener('touchmove',e=>{
 if(!pull)return;
 const t=e.touches[0],dy=t.clientY-pull.y;
 if(dy<0||$('list').scrollTop>0||e.touches.length>1){pull=null;return}
 if(dy>3&&dy>Math.abs(t.clientX-pull.x)*1.35){
  stop();if(e.cancelable)e.preventDefault()
 }
},{passive:false});
$('list').addEventListener('touchend',e=>{
 const t=e.changedTouches[0];
 finishSwipe(pull,t.clientX,t.clientY);pull=null
},{passive:true});
$('list').addEventListener('touchcancel',()=>pull=null);
// Redrawing a held button blurs that element. Only leaving the window cancels the gesture.
window.addEventListener('blur',()=>{stop();swipe=pull=null;blockTap=false});
const first=(id)=>!s.seen.includes(id);
const showTree=()=>s.runs||s.offices.length>1||s.earned>=1e6;
function gateHint(k){
 const owned=E.owned(s);
 if(k==='agents'&&!E.agentOpen(s))return E.cities[city()]+'再买 '+(E.agentNeed[city()]-E.count(s,city()))+' 套解锁中介';
 if(k==='cities'&&!s.runs&&s.earned<1000)return '本轮累计收租 ¥1000 解锁公司';
 if(k==='album'&&owned<(s.runs?1:3))return '再买 '+((s.runs?1:3)-owned)+' 套解锁图鉴';
 if(k==='talents'&&!showTree())return '累计收租 100 万或开分公司解锁天赋';
 return ''
}
function nav(){
 const items=[['houses','房产','home'],['agents','中介','agents'],['cities','公司','city'],['album','图鉴','album'],['talents','天赋','talents']];
 if(gateHint(tab))tab='houses';
 $('tabs').innerHTML=items.map(([k,label,icon])=>{
  const hint=gateHint(k);
  return act('tab:'+k,ico(icon,28)+'<span>'+label+'</span>'+(hint?'<i>'+ico('lock',13)+'</i>':''),hint?'gated':k===tab?'current':k!=='houses'&&first(k)?'dot':'',
   false,'aria-pressed="'+(tab===k)+'"'+(hint?' aria-label="'+label+'，'+hint+'"':''))
 }).join('')
}
// New local tiers should not obscure the map or shift a held purchase target.
let unlockFlash=null;
function houseTitle(){
 const active=unlockFlash&&unlockFlash.city===city();
 return active?ico('key',23)+'解锁'+nameOf(unlockFlash.type):ico('home')+'我的房产 <small>'+amountLabel(E.portfolio(s,city()).total)+'</small>'
}
function announceTier(type){
 if(folded||tab!=='houses'||page){
  if(!page)toast('解锁 '+nameOf(type));
  return
 }
 const flash=unlockFlash={city:city(),type};
 const title=$('head').querySelector('h2');
 title.innerHTML=houseTitle();
 if(!quiet())title.animate?.([{transform:'scale(.94)',opacity:.7},{transform:'scale(1)',opacity:1}],{duration:180});
 setTimeout(()=>{
  if(flash!==unlockFlash)return;
  unlockFlash=null;
  if(tab==='houses'&&!folded)$('head').querySelector('h2').innerHTML=houseTitle()
 },1600)
}
function houseRows(){
 const c=city(),o=office(),top=E.maxType(s,city()),qty=E.owned(s)>=5?mode:1;
 const assets=E.portfolio(s,c);
 $('menu').dataset.empty=String(!assets.total);
 $('menu').classList.toggle('starter',top<2&&!assets.kept&&!assets.developed);
 const buttons=E.owned(s)>=5?'<div class="segments">'+[1,5,10].map(v=>act('qty:'+v,'×'+v,qty===v?'selected':'')).join('')+'</div>':'';
 $('head').innerHTML='<h2>'+(assets.total?houseTitle():ico('home',30)+'挑一套好房')+'</h2>'+(buttons||'<span class="rentState">'+(assets.total?ico('coin',19)+'自动收租中':ico('rent',20)+'买房收租')+'</span>');
 let html=assets.developed?act('ledger',ico('home',18)+'开发交付 '+assets.developed+' 套'+ico('next',16),'deeds'):'';
 for(let i=0;i<=top;i++){
  const h=o.h[i],n=h?.n||0,can=n>=E.step(h?.lv||0);
  const keep=carried(c,i);
  const count=n+(keep?1:0),pinned=E.saving(s,c,i);
  const rent=count?'<span class="qty">'+amountLabel(count)+'</span><span>'+moneyPrecise(E.income(s,c,i))+'/秒</span>':'买下即出租';
  const source=keep?'<em class="inherited">★ '+(n?'含':'')+'传承 1 套</em>':'';
  const badge=pinned?'攒钱中':h?.finish?'精装 '+h.finish:h?.lv?'翻新 '+h.lv:'';
  const thumb='<i class="parcelArt">'+art(i)+(badge?'<em>'+badge+'</em>':'')+'</i>';
  const body='<span><b>'+nameOf(i)+'</b>'+source+'<small>'+rent+'</small></span>';
  const extra=can?'翻新':h?.lv>(h?.finish||0)?'精装':'';
  const enhance=extra?act('house:'+i,ico(can?'hammer':'spark',22)+'<small>'+extra+'</small>','renovate',false,'aria-label="查看'+nameOf(i)+extra+'报价"'):'';
  const single=qty>1?act('qty:1','可买<br>1 套','single',false,'hidden aria-label="'+nameOf(i)+'可买一套，切到单套报价" data-unit="'+E.price(s,c,i)+'"'):'';
  const entry=single+act('house:'+i,thumb+body,'details'+(count?'':' vacant'));
  const label=qty===1?'买房':'买'+qty+'套';
  const inc=gain(E.boost(s,c,i)*qty);
  const pay=priceBtn('buy:'+i+':'+qty,label,E.quote(s,c,i,qty),(inc.length>8?'':'租金 ')+inc+'起');
  html+='<div class="row homeRow'+(pinned?' pinned':'')+'">'+entry+enhance+pay+'</div>';

 }
 if(top<9){
  const k=top+1;
  html+='<div class="row nextHouse">'+art(k)+'<div><b>'+ico('lock',17)+'解锁'+nameOf(k)+'</b><small id="tierDue"></small></div></div>';
 }
 return html
}
function refreshInvestment(){
 const note=$('reinvest');
 if(note&&page==='house'&&city()===0){
  const d=RentalGoals.compare(E,s,0,1,0);
  if(d)Numbers.text(note,d.direct>0?'直攒 '+d.direct+'秒 · 加购 '+d.via+'秒'+(d.fitted==null?'':' · 精装 '+d.fitted+'秒'):'已攒够，随时可以买');
 }
 const forecast=$('forecast');
 if(forecast&&page==='house'){
  const cost=E.price(s,city(),arg),seconds=RentalGoals.wait(s,cost,E.rate(s));
  Numbers.text(forecast,cost<=s.money?'现在可买':'差 '+price(cost-s.money)+(seconds?' · '+delayLabel(seconds):''))
 }
}
function moneyPrecise(v){return '¥'+tick(v)}
function agentRows(){
 const o=office(),c=city(),cap=E.capacity(s,c);
 const expandable=o.level<3&&o.team.length;
 const slots=act('positions','岗位 '+o.team.length+'/'+cap+(expandable?' ＋':''),'plain positionCount');
 $('head').innerHTML='<h2>'+ico('agents')+'中介</h2>'+slots+act('budget',ico('auto',18)+'托管','plain');
 let html='';
 if(o.team.length){
  html+='<div class="staffSummary">'+act('budget','<span>'+(o.target===-1?'优选':nameOf(o.target))+' · '+o.budget+'%</span><b id="work"></b>','staffHint')+
    act('working',o.on?'暂停':'开工',o.on?'plain':'green')+'</div>'
 }
 for(const [i,r] of o.team.entries()){
  const v=E.period(s,r),w=r===7?0:E.period(s,r+1);
  html+='<div class="row">'+act('staff:'+i,art(r,0,'a')+'<span><b>'+E.ranks[r]+'</b><small>'+v+' 秒 / 套</small></span>','details')+(r===7?'<b class="medal">最高职级</b>':priceBtn('promote:'+i,'晋升',E.promotionCost(c,r),'每套快 '+(v-w)+' 秒'))+'</div>'
 }
 if(o.team.length<cap)html+='<div class="row">'+art(0,0,'a')+'<div class="grow"><b>实习生</b><small>自动买房</small></div>'+priceBtn('hire','雇佣',E.hireCost(s,c),E.period(s,0)+' 秒 / 套')+'</div>';

 return html
}
function waitForCity(gate){
 return E.cities[nextCity()-1]+(gate.earned<gate.need?'收租 '+money(gate.earned)+' / '+price(gate.need):'收租达标 ✓')
}
function cityTask(c){
 const d=B.estate(s,c);
 if(c===5||!desk.ready(s,c))return null;
 if(!d)return [3,B.titles[c]];
 if(c===4&&d.project?.end<=s.time)return [0,'楼盘竣工 · 去交楼'];
 if(c===3&&B.exchange.live(s).some(a=>B.exchange.liveQuote(s,a)))return [0,'买家已答复 · 看报价'];
 if(c===2&&B.orders(s,c).some(i=>{const a=B.offer(s,c,i);return E.sum(a.slots)>=a.size}))return [1,'房源已齐 · 可接企业单'];
 if(d.jobs.some(j=>j.end-s.time<30))return [2,'合同即将到期'];
 if(c===1&&d.inns.some(a=>a.on&&!a.decor&&!a.paid&&B.lodge.count(a)>=40&&B.lodge.rating(s,c,a)>=3))return [1,'民宿可装修'];
 return [3,B.titles[c]]
}
function cityRows(inPanel=false){
 if(!inPanel)$('head').innerHTML='<h2>'+ico('city')+'我的公司 <small>'+nextCity()+' / 6</small></h2>'+act('cities','切换城市','plain');
 const tasks=s.offices.map((_,c)=>cityTask(c)),order=s.offices.map((_,c)=>c);
 if(!inPanel)order.sort((a,b)=>(tasks[a]?.[0]??4)-(tasks[b]?.[0]??4));
 if(nextCity()<6)order.push(nextCity());
 let html='';
 for(const c of order){
  const ok=c<nextCity(),gate=E.opening(s,c),task=tasks[c],fee=E.fees[c];
  const name=c===4?'纽约 · 曼哈顿':E.cities[c];
  if(ok){
   const {climate,terrain}=Regions.profiles[c];
   const sub='<small data-city-total="'+c+'">'+holdingsLine(c)+'</small>';
   const scene=inPanel?'<small class="terrain">'+climate+' · '+terrain+'</small>':'';
   const button=!inPanel&&task?act('operate:'+c,task[0]<3?'去处理':'经营',task[0]<3?'gold':'green'):
    act('visit:'+c,c===city()?'当前城市':'前往',c===city()?'plain':'green');
   const hint=!inPanel&&task?'<small class="seal">'+task[1]+'</small>':inPanel?desk.stamp(s,c):'';
   const icon=!inPanel&&task?act('visit:'+c,art(0,c),'cityIcon',false,'aria-label="前往'+name+'"'):art(0,c);
   html+='<div class="row cityRow">'+icon+'<div class="grow"><b>'+name+'</b>'+scene+sub+hint+'</div>'+button+'</div>'
  }else{
   html+='<div class="row cityRow">'+art(0,c)+'<div class="grow"><b>'+name+'分公司</b>'+
    '<small data-clock></small><small data-wait></small></div>'+
    (gate.ready?priceBtn('open:'+c,'开业',fee,'全局分红 +16%'):'<div class="lock">'+ico('lock',18)+'开业费<br>'+price(fee)+'<br><span data-fee></span></div>')+'</div>'
  }
 }
 if(inPanel&&city()===1)html+=act('biz:letter',ico('key',22)+'水东街来信 · 看看街坊近况','tool');
 return html+(inPanel&&desk.ready(s,city())?act('biz:main',ico('key',22)+'经营'+E.cities[city()]+' · '+B.titles[city()],'tool'):'')
}
function holdingsLine(c){return amountLabel(E.portfolio(s,c).total)+' · '+moneyPrecise(E.local(s,c))+'/秒'}
let albumCity=0;
const pages=()=>E.cities.map((_,i)=>i).filter(c=>s.offices[c]||E.catalog[c].some((_,t)=>s.album[E.albumId(c,t)]));
function albumRows(){
 const c=albumCity,types=E.catalog[c],found=types.filter((_,i)=>s.album[E.albumId(c,i)]).length;
 const change=pages().length>1?act('shelf',E.cities[c]+ico('next',16),'plain'):'';
 $('head').innerHTML='<h2>'+ico('album')+'图鉴 <small>'+found+' / 10</small></h2>'+change+act('odds','概率','plain');
 const missing=types.findIndex((_,i)=>!s.album[E.albumId(c,i)]);
 const top=s.offices[c]?E.maxType(s,c):-1;
 const pity=Math.max(1,(s.skills[1]>=3?18:30)-s.dry),myth=Math.max(1,220-s.myth);
 const next=missing<0?'':top<0?'先开分公司':missing<=top?'买入可收集':missing===top+1?'收租到 '+price(E.progress(s,c).next):'逐档解锁';
 return act('odds',ico('star',18)+'再买最多 '+Math.min(pity,myth)+' 套 · 必出'+(myth<=pity?'传世':'稀有或更高'),'pity')+
  '<div class="album">'+types.map((name,i)=>{
  const id=E.albumId(c,i),a=s.album[id];
  return a?act('card:'+id,art(i,a.c)+'<b>'+name+'</b><small>'+E.qual[a.q]+' ×'+a.power+'</small>','slot q'+a.q):i===missing?'<div class="slot silhouette">'+art(i,c)+'<b>'+name+'</b><small>'+next+'</small></div>':'<div class="slot unknown">'+ico('lock',26)+'<small>未收集</small></div>'
 }).join('')+'</div>'
}
function talentRows(){
 const n=E.award(s),g=E.goal(s);
 $('head').innerHTML='<h2>'+ico('talents')+'传承 <small>第 '+(s.runs+1)+' 轮</small></h2>'+act('tree','天赋树','plain');
 let html='<div class="row legacy"><div class="grow"><b>'+(s.points>=20?'天赋已全满':n?'新公司 · +'+n+' 天赋点':'累计收租 '+money(g))+'</b><small id="rebirth"></small></div>'+
  (s.points>=20?ico('crown',38):act('tree',n?'选天赋':'查看','gold'))+'</div>';
 if(s.skills[3])html+=act('tech',ico('tech')+'自动化设置'+ico('next',17),'tool');
 html+='<div class="branches">'+E.trees.map(([name,icon],i)=>act('tree:'+i,ico(icon,33)+'<b>'+name+'</b><small>'+s.skills[i]+' / 4</small>','branch')).join('')+'</div>';
 return html+stat('永久租金加成','+'+Math.round(53*Math.sqrt(s.runs))+'%')+(s.history.length?stat('上一轮',span(s.history[0].seconds)):'')
}
let thawTimer;
function keepPurchasePosition(list,scroll){
 clearTimeout(thawTimer);
 const delay=1100-(performance.now()-lastBuy);
 if(!scroll&&tab==='houses'&&$('menu').dataset.tab==='houses'&&(held||delay>0)&&list.clientHeight){
  list.style.maxHeight=list.clientHeight+'px';
  thawTimer=setTimeout(()=>keepPurchasePosition(list,false),Math.max(250,delay+10))
 }else list.style.removeProperty('max-height')
}
function redraw(scroll=false){
 // Keep the wallet, map and goal active. Hidden lists need no models or layout.
 if(folded){prevKey=signature();paintMap();refresh();return}
 const list=$('list'),old=scroll?0:list.scrollTop;
 nav();keepPurchasePosition(list,scroll);$('menu').dataset.tab=tab;Numbers.html(list,({houses:houseRows,agents:agentRows,cities:cityRows,album:albumRows,talents:talentRows})[tab](),tab+':'+city()+':'+mode);
 list.scrollTop=old;models(list);prevKey=signature();paintMap();refresh()
}
function signature(){
 return [s.city===4?B.tower.stamp(s):'',s.city===3||tab==='cities'?B.exchange.stamp(s):'',s.city<2?B.local.stamp(s):'',B.estate(s,s.city)?.innStart!=null?B.lodge.clock(s,s.city).m:s.business?B.month(s):0,...(s.business?s.offices.map((_,c)=>B.level(s,c)):[]),tab,s.city,E.maxType(s,city()),E.owned(s),E.award(s),nextCity(),s.earned>=1000,E.opening(s)?.ready,!!showTree(),...s.offices.map(o=>o.team.join('')+':'+o.h.map(h=>h?.lv).join(','))].join('|')
}
function refresh(){
 header();goalBar();affordable();walk?.refresh();
 const o=office(),c=city();
 const gate=E.opening(s);
 if(!folded&&tab==='houses'&&$('tierDue')){
  const p=E.progress(s,c);Numbers.text($('tierDue'),'本城累计租金 '+money(p.earned)+' / '+price(p.next))
 }
 if(gate){
  for(const tag of $$('[data-fee]'))Numbers.text(tag,s.money>=E.fees[nextCity()]?'✓ 现金达标':'现金不足');
  for(const tag of $$('[data-wait]'))Numbers.text(tag,waitForCity(gate));
  for(const tag of $$('[data-clock]'))Numbers.text(tag,gate.wait?'经营还需 '+span(gate.wait):'✓ 经营时长达标')
 }
 if(!folded&&tab==='agents'){
  const plus=$('head').querySelector('.positionCount');
  if(plus)plus.classList.toggle('enough',!!o.team.length&&o.level<3&&s.money>=E.officeCost(s,c))
 }
 if(!folded&&$('work')&&o.team.length){
  const p=E.price(s,c,E.candidate(s,c)),v=Math.min(o.credit,s.money-E.floorCash(s));
  Numbers.text($('work'),!o.on?'已暂停':E.saving(s,c,E.candidate(s,c))?'正在攒房款':!o.budget?'预算为零':v<p?(o.credit<p?'中介预算还差 '+price(p-o.credit):s.reserve||s.plan?'留钱后差 '+price(p-Math.max(0,v)):'现金差 '+price(p-v)):'约 '+Math.max(1,Math.ceil(Math.min(...o.team.map((r,i)=>E.period(s,r)*(1-o.cycles[i])))))+' 秒后买房')
 }
 if(!folded&&$('rebirth'))Numbers.text($('rebirth'),s.points===20?'已收租 '+money(s.earned):E.award(s)?'本轮已收租 '+money(s.earned):'还差 '+price(E.goal(s)-s.earned));
 if($('openGoal')){
  Numbers.text($('openGoal'),exact(s.earned));Numbers.text($('available'),exact(s.money));
  Numbers.text($('unitsNow'),amountLabel(E.portfolio(s).total));Numbers.text($('automaticNow'),fmt(s.automatic)+' 套');Numbers.text($('elapsed'),span(s.time))
 }
 if($('liveRate')){
  Numbers.text($('liveRate'),moneyPrecise(E.rate(s))+'/秒');
  for(const el of $$('[data-line]',$('dialog'))){
   const i=+el.dataset.line;
   Numbers.text(el.querySelector('small'),holdings(i));
   Numbers.text(el.querySelector('b'),moneyPrecise(E.local(s,i))+'/秒')
  }
 }
 if(page==='cities'||tab==='cities')for(const el of $$('[data-city-total]')){
  const i=+el.dataset.cityTotal;
  Numbers.text(el,amountLabel(E.portfolio(s,i).total)+' · '+moneyPrecise(E.local(s,i))+'/秒')
 }
 refreshInvestment()
}
let focusOrigin=null;
function panel(name,title,body,foot='',wide=''){
 if(!page)focusOrigin=document.activeElement;
 const entering=page!==name;
 if(entering)Rewards.clear();
 if(walk?.active())$('riverwalk').inert=true;
 page=name;const d=$('dialog');d.className=wide;
 d.innerHTML='<div class="title"><h1 id="title">'+title+'</h1>'+act('close',ico('close',23),'round',false,'aria-label="关闭"')+'</div><div class="content">'+body+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'');
 $('veil').hidden=false;$('play').inert=true;$('wallet').inert=true;
 models(d);affordable();paintMap();
 if(entering)d.querySelector('.title button').focus({preventScroll:true})
}
function close(){
 if(page)Rewards.clear();
 page='';$('veil').hidden=true;$('dialog').replaceChildren();$('play').inert=!!walk?.active();$('wallet').inert=!!walk?.active();$('riverwalk').inert=false;paintMap();
 if(focusOrigin&&focusOrigin!==document.body){
  const back=focusOrigin.isConnected?focusOrigin:$('mission');
  back.focus({preventScroll:true})
 }
 focusOrigin=null
}
function card(a,large=false){
 return '<div class="relic q'+a.q+'">'+art(a.t,a.c)+'<div class="labels"><b>'+E.qual[a.q]+' · '+nameOf(a.t,a.c)+'</b><strong>×'+a.power+'</strong></div><div class="tags">'+a.traits.map(([id,v],i)=>'<span style="--i:'+i+'">'+ico('spark',18)+E.amenities[a.c][id]+' +'+v+'%</span>').join('')+'</div></div>'
}
function reveal(a){
 const badge=a.q===4?'crown':'star';
 const title=E.qual[a.q]+' · '+nameOf(a.t,a.c);
 const tags=a.traits.map(([id,v],i)=>'<span style="--i:'+i+'">'+ico('spark',18)+E.amenities[a.c][id]+' <b>+'+v+'%</b></span>').join('');
 const stage='<div class="prize"><div class="trophy">'+ico(badge,29)+'×'+a.power+'</div>'+
   '<div class="rays"></div><i class="orbit"></i>'+art(a.t,a.c)+'</div>';
 panel('reveal',title,stage+'<div class="rentPrize"><span>'+(a.record?'新纪录':'每秒增收')+'</span><b>'+gain(a.gain)+'</b></div><div class="tags">'+tags+'</div>',
  act('close','收下房契','gold'),'win q'+a.q);
 const canvas=$('dialog').querySelector('.prize .art');
 if(!quiet())Rewards.showcase(canvas,a,s.offices[a.c].h[a.t].lv)
}
function statList(vals){return vals.map(([n,v])=>stat(n,v)).join('')}
let detailKey='';
function detailSignature(t){
 const c=city(),h=office().h[t];
 return [c,t,h?.n,h?.lv,h?.finish,E.boost(s,c,t),E.income(s,c,t)].join(':')
}
function houseDetail(t,slot=-1){
 const scroll=page==='house'?$('dialog').querySelector('.content').scrollTop:0;
 arg=t;mapSlot=slot;detailKey=detailSignature(t);
 const c=city(),h=office().h[t],u=E.upgrade(s,c,t),n=h?.n||0,keep=carried(c,t);
 const info='<div class="rentPair"><div><small>持有数量</small><b>'+fmt(n+(keep?1:0))+' 套</b></div><div><small>每秒租金</small><b>'+moneyPrecise(E.income(s,c,t))+'</b></div></div>';
 const origin=keep?'<div class="carried"><div><b>★ 传承带入 1 套</b><b>'+moneyPrecise(E.carriedRent(s,t))+'/秒</b></div>'+
  '<small>来自'+E.cities[keep.c||0]+'的'+nameOf(t,keep.c||0)+' · '+E.qual[keep.q]+'房契</small>'+
  '<small>本轮买入 '+amountLabel(n)+'，翻新只算本轮买入。</small></div>':'';
 const best=h?'<details class="propertyExtra"><summary>最佳房契 · '+E.qual[h.top.q]+' ×'+h.top.power+'</summary>'+card({...h.top,c})+'</details>':'';
 const inside=Interiors.html(c,t,h?.lv||0,h?.finish||0);
 const offer=E.finishOffer(s,c,t),pinned=E.saving(s,c,t);
 const planView=E.owned(s)>=5||s.plan?'<div class="planLine"><div><b>'+gain(E.boost(s,c,t))+' 起</b><small id="forecast"></small></div>'+
  act('pin:'+t,ico(pinned?'check':'key',20)+(pinned?'取消攒钱':s.plan?'改攒这套':'攒钱买这套'),pinned?'green':'plain')+'</div><small class="planHelp">攒钱时中介和自动化会留足房款，买房由你确认。</small>':'<small class="planHelp" id="forecast"></small>';
 const option=offer?'<div class="fitLine">'+ico('spark',28)+'<div><b>整批精装</b><small>本轮同型房都增租</small></div>'+priceBtn('finish:'+t,'精装',offer.cost,gain(offer.gain),'green')+'</div>':'';
 const compare=!c&&t===1&&office().h[0]?.lv&&!n&&RentalGoals.compare(E,s,0,1,0)
  ?'<details class="propertyExtra compare"><summary>怎么买更快</summary><p id="reinvest"></p></details>':'';
 const side=desk.property(s,c,t);
 const optional=side?'<details class="propertyExtra"><summary>'+B.titles[c]+' · 配套与委托</summary>'+side+'</details>':'';
 const progress='<div class="levelLine">'+ico('hammer',21)+'翻新 Lv.'+(h?.lv||0)+track(n,u.need)+'<span>'+fmt(n)+' / '+fmt(u.need)+'</span></div>';
 const find=priceBtn('buy:'+t+':1','买房',E.price(s,c,t),'租金 '+gain(E.boost(s,c,t))+' 起');
 const fix=n>=u.need?priceBtn('renovate:'+t,'翻新',u.cost,gain(u.gain),'green'):act('renovate:'+t,'<b>'+ico('lock',16)+'翻新</b><small>还差 '+(u.need-n)+' 套</small>','plain pay short',true);
 panel('house',E.cities[c]+' · '+nameOf(t),inside+info+origin+planView+compare+progress+option+best+optional+(c===3&&B.estate(s,3)?.sold?act('biz:shAlbum',ico('album',20)+'查看滨江作品','tool'):''),find+fix,'property');
 Interiors.mount($('dialog'));refreshInvestment();
 $('dialog').querySelector('.content').scrollTop=scroll
}
function positions(){
 const o=office(),c=city(),cap=E.capacity(s,c),cost=E.officeCost(s,c);
 const can=o.level<3&&o.team.length>0;
 panel('positions','本城岗位',stat('在岗',o.team.length+' / '+cap+' 人')+
  (can?stat('扩建后',cap+1+' 个岗位')+stat('扩建费',price(cost))+
   '<p>扩建只增加一个空位。新中介到岗后才开始买房。</p>':'<p>'+(o.level>=3?'本城已完成全部扩建。':'先雇一位中介，再扩建公司。')+'</p>'),
  can?priceBtn('expand','扩建',cost,'新增 1 个岗位'):act('close','返回中介','green'))
}
function budget(){
 const o=office();
 panel('budget','中介托管','<label>买哪种房<select id="target">'+['自动挑选回报高的房子',...E.catalog[city()].slice(0,E.maxType(s,city())+1)].map((k,i)=>'<option value="'+(i-1)+'" '+(i-1===o.target?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+
 '<label>用本城租金的 <b id="fraction">'+o.budget+'%</b> 买房<input id="budget" type="range" min="0" max="100" step="5" value="'+o.budget+'"></label><small>换房型或调整比例，重新累计额度。</small>'+
 '<label>全公司至少留多少钱<input type="number" inputmode="numeric" id="reserve" min="0" value="'+s.reserve+'"></label>'+
 stat('本城可用额度',money(o.credit))+stat('下一套',price(E.price(s,city(),E.candidate(s,city()))))+
 (s.skills[3]?act('tech','自动化设置','tool'):''),
 act('apply','保存设置','green'))
 $('budget').oninput=e=>$('fraction').textContent=e.target.value+'%'
}
function staff(i){
 const o=office(),r=o.team[i];arg=i;
 panel('staff','中介晋升','<div class="portrait">'+art(r,0,'a')+'<b>'+E.ranks[r]+'</b></div>'+E.ranks.map((t,j)=>'<div class="tier '+(j===r?'active':'')+'">'+ico(j>r?'lock':'star',19)+t+'<b>'+E.period(s,j)+' 秒 / 套</b></div>').join('')+'<small>实际数量受房价、预算和余额限制。</small>',r<7?priceBtn('promote:'+i,'晋升',E.promotionCost(city(),r),'每套快 '+(E.period(s,r)-E.period(s,r+1))+' 秒'):act('close','已满级','green'))
}
function tech(){
 panel('tech','自动化',E.autoLabels.slice(0,s.skills[3]).map((name,i)=>stat('自动'+name,act('auto:'+i,s.auto[i]?'已开启':'关闭',s.auto[i]?'green':'plain'))).join('')+
 '<p>每 5 秒检查一次。单笔最多用现金的 35%，并保留 '+money(s.reserve)+'。</p>',act('budget','设置保留金额','green'))
}
let cityState;
const gateState=()=>[B.exchange.stamp(s),B.local.stamp(s),nextCity(),!!E.opening(s)?.ready].join('/');
const gateChanged=()=>gateState()!==cityState;
function cities(){
 cityState=gateState();
 panel('cities','切换城市',cityRows(true));refresh()
}
let focusTree=0,treeAward=0,autoPlan=[];
function openTree(id=0){
 if(page!=='tree'&&page!=='confirm'){plan=s.skills.slice();autoPlan=s.auto.slice()}
 focusTree=id;tree()
}
function effectText(copy,k,i){
 return ({'1:1':'稀有率\n13%','2:0':'实习生\n100秒','2:3':'实习80秒\n岗位+2'})[k+':'+i]||copy
}
function tree(){
 treeAward=E.award(s);
 const can=treeAward>0,points=s.points+E.award(s),free=points-E.sum(plan);
 const old=page==='tree'?$('dialog').querySelector('.content').scrollTop:0;
 const branch=E.trees.map(([label,symbol,levels],k)=>{
  const lvl=plan[k];
  const nodes=levels.map((copy,i)=>{
   const lit=i<lvl,ready=i===lvl&&can&&free>0;
   const icon=lit?'check':ready?'plus':'lock';
   const state=lit?'已点亮':ready?'可加点':'未点亮';
   const effect=effectText(copy,k,i);
   const body='<i>'+ico(icon,ready?25:lit?22:17)+'</i><span>'+effect+'</span>';
   return act('node:'+k+':'+i,body,'node '+(lit?'lit':ready?'ready':'locked'),false,
    'aria-label="'+label+' '+(i+1)+' 级 '+effect.replace('\n',' ')+' '+state+'" aria-pressed="'+lit+'"')
  }).join('');
  return '<div class="stem b'+k+(focusTree===k?' chosen':'')+'">'+act('focus:'+k,ico(symbol,31)+'<b>'+label+'</b>','cap')+nodes+'</div>'
 }).join('');
 const tip=focusTree===4?'<div class="treeNote">传承时，从稀有及以上房契中自动选租金倍率最高的，每档限 1 套。惠州解锁对应房型后开始收租。</div>':'';
 panel('tree','天赋树 · '+free+' 点可用',tip+'<div class="tree">'+branch+'</div>',
 can?act('clear','重配','plain')+act('undo','撤回','plain',!plan[focusTree])+act('prepare',points===20&&free?'分完点数':'下一步','green',points===20&&free>0):act('close',s.points===20?'已点满':'累计收租 '+money(E.goal(s))+' 后传承','green'),'treemap');
 $('dialog').querySelector('.content').scrollTop=old
}
function confirm(){
 if(!E.award(s)||page!=='tree')return;
 const k=E.retain(s,plan),total=s.points+E.award(s),free=total-E.sum(plan);
 const change=E.trees.flatMap(([title,,nodes],j)=>{
  const old=s.skills[j],next=plan[j];
  if(old===next)return [];
  return stat(title+' '+old+' → '+next,(next>old?'获得':'失去')+' · '+nodes.slice(Math.min(old,next),Math.max(old,next)).map((t,i)=>effectText(t,j,Math.min(old,next)+i).replace('\n','')).join('、'))
 }).join('');
 panel('confirm','开一家新公司？','<div class="reward">'+ico('talents',64)+'<strong>已分配 '+E.sum(plan)+' / '+total+' 点</strong><b>'+(free?'还剩 '+free+' 点 · 下次传承可重配':'已全部分配')+'</b><b>开局 '+price(E.initial(plan))+' · 永久租金 +'+Math.round(53*Math.sqrt(s.runs+1))+'%</b></div>'+
 change+'<p><b>保留</b>　图鉴、历史纪录、天赋点、城市等级、毕业能力和赠礼</p><p><b>清空</b>　现金、公司、房产、装修、中介、在营项目、订单、介绍租约、购房券和共建路线</p>'+
 (B.estate(s,4)?.project?stat('曼哈顿 · 在建投入将清空',money(B.estate(s,4).project.cost)):'')+
 (B.estate(s,4)?.blocks?stat('本轮产权与首租将清空',E.sum(B.estate(s,4).stock)+' 套 · 留影保留'):'')+
 (s.seen.includes('riverPhoto')?'<p>顾桐的相片会保留到下一轮。</p>':'')+
 B.exchange.live(s).map(a=>stat(B.exchange.homes[a.i]+(a.agency?' · 代售':' · 自购'),money((a.agency?0:a.price+a.repair)+a.renovation)+' 投入将清空')+ (a.ask||a.rented?'<small>未签报价及暂租也会清空。</small>':'')).join('')+
 (k.length?'<p><b>传承带入 '+k.length+' 套</b>　'+k.map(a=>nameOf(a.t,a.c)).join('、')+'。惠州解锁对应房型后自动收租。</p>':'')+
 (plan[3]?'<div class="onboard">'+E.autoLabels.slice(0,plan[3]).map((k,i)=>stat('自动'+k,act('planAuto:'+i,autoPlan[i]?'开启':'关闭',autoPlan[i]?'green':'plain'))).join('')+'<small>开启后按预算花钱。单笔不超过现金的 35%。</small></div>':'')+

 '<small>本次经营结束后无法撤销。</small>',(free?act('rebirth','仍要传承','plain')+act('tree:'+focusTree,'继续分配 '+free+' 点','green'):act('tree:'+focusTree,'返回')+act('rebirth','确认传承','danger')))
}
function settings(){
 panel('settings','设置',stat('动态特效',act('quiet',s.quiet?'已关闭':'已开启',s.quiet?'plain':'green'))+stat('音效',act('sound',s.sound?'已开启':'已关闭',s.sound?'green':'plain'))+

  '<small>收租街 · v0.26　·　'+(saveOK?'本机自动存档':'存档不可用')+'</small>',
  act('close','继续经营','green'))
}
function settleOnLoad(){
 E.settle(s,Date.now());
 // Pay old album entries after offline rent, together with their receipt.
 const r=E.redeemSeals(s,readWalkBook(key+'_walk_1',s.seals).marks);
 if(r){
  if(s.gift)s.gift.sealCash=r.amount;
  else toast('金印红包 +'+money(r.amount)+' · 惠州房租 +'+E.sealCount(s)+'%',4000)
 }
 effects();save()
}
function ledger(){
 const lines=s.offices.map((o,i)=>'<div data-line="'+i+'" class="ledgerLine">'+art(0,i)+'<div>'+E.cities[i]+'<small>'+holdings(i)+'</small></div><b>'+moneyPrecise(E.local(s,i))+'/秒</b></div>').join('');
 const stats=statList([['可用资金','<span id="available">'+exact(s.money)+'</span>'],['每秒租金','<span id="liveRate">'+moneyPrecise(E.rate(s))+'/秒</span>'],['本轮收租','<span id="openGoal">'+exact(s.earned)+'</span>'],['持有房产','<span id="unitsNow">'+amountLabel(E.portfolio(s).total)+'</span>'],['中介买房','<span id="automaticNow">'+fmt(s.automatic)+' 套</span>'],['本轮时长','<span id="elapsed">'+span(s.time)+'</span>']]);
 const seals=E.sealCount(s);
 const stamps=seals?stat('金印 '+seals+' 枚','惠州房租 +'+seals+'%')+stat('金印红包累计','+'+money(E.sum(s.seals))):'';
 panel('ledger','收租账本',stats+stamps+lines+(s.plan?act('target',ico('key',22)+'正在攒钱买'+nameOf(s.plan.t,s.plan.c),'tool'):''),
  act('close','继续收租','green'),'accountBook')
}

function odds(){
 panel('odds','房源概率',E.odds(s).map((x,i)=>stat(E.qual[i],x/100+'%')).join('')+'<p>第 5 套起有机会遇到稀有房，第 13 套起有机会遇到典藏和传世。传承后直接开放。</p>'+stat('最多再买 · 至少稀有',Math.max(1,(s.skills[1]>=3?18:30)-s.dry)+' 套')+stat('最多再买 · 必出传世',220-s.myth+' 套')+'<small>手动和中介共用保底。表中为当前基础概率。</small>',act('close','知道了','green'))
}
function away(){
 const g=s.gift;if(!g)return;
 let inns='';
 if(g.inns&&s.business)for(const [key,rows] of Object.entries(g.inns)){
  const c=+key;
  for(const a of B.estate(s,c).inns){
   const row=rows[a.id];if(!row)continue;
   const v=B.lodge.info(s,c,a);
   inns+=stat(E.cities[c]+' · '+a.id+' 号店'+(v.stars>row.stars?' ↑'+v.stars+'星':''),money(row.net)+' · '+(a.on?B.prices[v.pick]:'长租'))
  }
 }
 for(const a of B.exchange.live(s)){
  if(a.ask||a.until)inns+=stat('上海 · '+B.exchange.homes[a.i],a.rented?'过渡出租中':B.exchange.waiting(s,a)?'等答复':a.ask?'买家已答复，尚未成交':'短租结束 · 已计入租金')
 }
 const ny=B.estate(s,4);
 if(ny?.project?.end<=s.time)inns+=stat('第五大道 · 已竣工','等你确认交楼');
 if(g.towerGain)inns+=stat('已含首租加价',moneyPrecise(g.towerGain)+(ny?.blocks?.rentals.length?' · 履约中':' · 已转长租'));
 const stamps=g.sealCash>0&&E.sealCount(s)?stat('金印红包已到账','+'+money(g.sealCash))+stat('惠州房租','永久 +'+E.sealCount(s)+'%'):'';
 panel('away','欢迎回来','<div class="reward">'+ico('gift',80)+'<b>离开 '+span(g.away)+'</b><strong>+'+exact(g.amount)+'</strong></div>'+stamps+stat('离线收租',exact(g.gross))+(g.cost>.01?stat('托管支出',exact(g.cost)):'')+(g.orders?stat('中介新买',g.orders+' 套'):'')+(g.away>g.seconds?stat('计入时长',span(g.seconds)):'')+(g.localGain?stat('已含介绍租约差额',(g.localGain<0?'−':'+')+moneyPrecise(Math.abs(g.localGain))):'')+(inns?'<h3>民宿已计入 · 当前定价</h3>'+inns:''),
 act('take',g.amount?'领取租金':'收下报告','gold'))
}
function action(cmd,shown,source){
 if(!current())return;
 const [k,x,y]=cmd.split(':'),i=+x,j=+y,c=city(),o=office();
 const prior=desk.revision();
 if(sync())return;
 if(k==='biz'){
  if(walk?.active())walk.leave();
  if(x==='map'||x==='more'){
   close();setFolded(x==='map',false);tab='houses';redraw(true);return
  }
  desk.handle(cmd,shown,prior);return
 }
 // Check the actual price again after settling brokers and technology.
 if(shown!=null){
  const costs={quick:()=>E.price(s,c,0),start:()=>E.price(s,c,0),finish:()=>E.finishOffer(s,c,i)?.cost,buy:()=>E.quote(s,c,i,j),promote:()=>E.promotionCost(c,o.team[i]),hire:()=>E.hireCost(s,c),expand:()=>E.officeCost(s,c),renovate:()=>E.upgrade(s,c,i).cost,open:()=>s.offices[i]?null:E.fees[i]};
  if(costs[k]?.()!==+shown){
   if(page==='house')houseDetail(i,mapSlot);else if(page==='staff')staff(i);else if(page==='cities')cities();else redraw();
   toast('报价已更新，请重新确认');return
  }
 }
 if(k==='close'){close();return}
 if(k==='shelf'){const ids=pages();albumCity=ids[(ids.indexOf(albumCity)+1)%ids.length];redraw(true);return}
 if(k==='tab'){const hint=gateHint(x);if(hint){toast(hint);return}setFolded(false,false);tab=x;if(tab==='album')albumCity=c;if(first(x))s.seen.push(x);redraw(true);save();return}
 if(k==='operate'&&s.offices[i]&&desk.ready(s,i)){
  s.city=i;tab='houses';mode=1;save();close();setFolded(false,false);redraw(true);desk.open('continue');return
 }
 if(k==='nextHome'){
  setFolded(false,false);tab='houses';redraw();
  $('list').scrollTop=$('list').scrollHeight;return
 }
 if(k==='qty'){mode=i;redraw();return}
 if(k==='start'){setFolded(false,false);if(!E.owned(s)){tab='houses';redraw(true);purchase(0,1,false)}return}
 if(k==='quick'){if(!E.owned(s)||E.owned(s)>=3)return;setFolded(false,false);tab='houses';purchase(0,1,false);return}
 if(k==='target'){
  if(!s.plan)return;
  const {c:place,t}=s.plan;
  if(c!==place){s.city=place;mode=1;mapEvent=null;save()}
  setFolded(false,false);tab='houses';redraw(true);houseDetail(t);return
 }
 if(k==='pin'){
  if(!E.pin(s,c,i))return;
  save();close();tab='houses';setFolded(false,false);redraw(true);
  toast(s.plan?'已为'+nameOf(i)+'留钱 · 不会自动成交':'已取消攒钱计划');return
 }
 if(k==='buy'){purchase(i,j,false);return}
 if(k==='house'){
  if(source===$('mission')&&!held){
   setFolded(false,false);tab='houses';redraw();
   $('list').querySelector('[data-act="'+cmd+'"]')?.closest('.homeRow')?.scrollIntoView({block:'nearest'})
  }
  houseDetail(i);return
 }
 if(k==='card'){const a=s.album[i];if(a)panel('best',nameOf(a.t,a.c)+' · 最佳',card(a)+stat('所在城市',E.cities[a.c])+stat('本轮持有此房型',amountLabel((s.offices[a.c]?.h[a.t]?.n||0)+(carried(a.c,a.t)?1:0)))+stat('历轮全城累计买房',s.lifetime+' 套'),act('close','返回图鉴','green'));return}
 if(k==='apply'){
  const reserve=$('reserve').valueAsNumber;if(!E.assign(s,c,{reserve,budget:+$('budget').value,target:+$('target').value,on:o.on})){toast('请输入有效的保留金额');return}
  toast('托管已更新')
 }else if(k==='finish'){
  const deal=E.finishOffer(s,c,i);if(!deal||!E.finish(s,c,i))return;
  mapEvent={kind:'renovate',t:i,slot:mapSlot,gain:deal.gain,priority:true};
  toast('精装 · 秒租 '+moneyPrecise(E.income(s,c,i)-deal.gain)+' → '+moneyPrecise(E.income(s,c,i)))
 }else if(k==='renovate'){const a=E.upgrade(s,c,i);if(!E.improve(s,c,i))return;mapEvent={kind:'renovate',t:i,slot:mapSlot,gain:a.gain,priority:true};toast('翻新 · 秒租 '+moneyPrecise(E.income(s,c,i)-a.gain)+' → '+moneyPrecise(E.income(s,c,i)))}
 else if(k==='hire'){if(!E.hire(s,c))return;toast('实习生已到岗')}
 else if(k==='expand'){if(!E.expand(s,c))return;toast('新增 1 个岗位 · 可雇佣实习生')}
 else if(k==='promote'){const before=E.period(s,o.team[i]);if(!E.promote(s,c,i))return;toast(E.ranks[o.team[i]]+' · 每套 '+before+' → '+E.period(s,o.team[i])+' 秒')}
 else if(k==='working'){o.on=!o.on;toast(o.on?'开始买房':'已暂停')}
 else if(k==='visit'){
  if(!s.offices[i])return;
  if(y==='locals'&&s.city===1)returnTab=tab;
  s.city=i;tab=y==='return'?returnTab:'houses';mode=1
 }
 else if(k==='open'){if(!E.open(s,i))return;s.city=i;mapEvent={kind:'open',t:0,gain:E.income(s,i,0),priority:true,quality:4};tab='houses';mode=1;toast(E.cities[i]+'公司开业 · 送'+nameOf(0,i))}
 else if(k==='auto'){if(i<s.skills[3])s.auto[i]=!s.auto[i];save();tech();return}
 else if(k==='tree'){openTree(i||0);return}
 else if(k==='focus'){focusTree=i;tree();return}
 else if(k==='node'){
  focusTree=i;const old=plan[i];
  if(E.award(s)&&j===plan[i]&&E.sum(plan)<s.points+E.award(s)){plan[i]++;tone(1)}
  else if(E.award(s)&&j===plan[i]-1)plan[i]--;
  else if(E.award(s)&&j>plan[i])toast('先点亮上一颗');
  else if(E.award(s)&&j===plan[i])toast('点数已用完，可撤回');
  tree();
  if(plan[i]>old){
   const benefit=i===2?'实习生每套 '+E.period({...s,skills:plan},0)+' 秒 · 每城 '+(plan[2]>=4?'共增加 3 个岗位':plan[2]>=2?'增加 1 个岗位':'加快找房'):
    i===1&&j===1?'稀有 13% · 典藏 3.5% · 传世 0.7%':E.trees[i][2][j].replace('\n',' ');
   toast('已选 '+E.trees[i][0]+' · '+benefit)
  }
  if(plan[i]>old)Rewards.play('node',$('dialog').querySelector('[data-act="node:'+i+':'+j+'"] i'),1);
  return
 }
 else if(k==='undo'){if(plan[focusTree])plan[focusTree]--;tree();return}
 else if(k==='clear'){plan=[0,0,0,0,0];tree();return}
 else if(k==='prepare'){if(s.gift)away();else confirm();return}
 else if(k==='planAuto'&&page==='confirm'&&i<plan[3]){
  autoPlan[i]=!autoPlan[i];const btn=$('dialog').querySelector('[data-act="'+cmd+'"]');
  btn.className=autoPlan[i]?'green':'plain';btn.textContent=autoPlan[i]?'开启':'关闭';return
 }
 else if(k==='rebirth'){
  if(page!=='confirm'||s.gift)return;
  const a=E.rebirth(s,plan);if(a)a.auto=autoPlan.map((on,j)=>on&&j<plan[3]);if(!a||!E.valid(a)||!save(a)){toast('传承未完成，本轮已保留');return}
  s=a;tab='houses';mode=1;clearTimeout(noticeTimer);$('message').className='';toast('新公司开张 · 租金加成已生效')
 }
 else if(k==='take'){const a=E.collect(s);if(!a)return;const t=E.candidate(s,c),fund=RentalGoals.funding(s.money,E.price(s,c,t));
  toast('已领取 '+exact(a.amount)+' · '+nameOf(t)+(fund>=100?'可买':'已攒 '+Math.floor(fund)+'%'))}
 else if(k==='quiet'||k==='sound'){s[k]=!s[k];save();effects();settings();return}
 else {
  const lookup={settings,ledger,odds,cities,away,staff,tech,budget,positions};
  if(lookup[k])lookup[k](i);return
 }
 const resetPanel=k==='open'||k==='visit'||k==='rebirth';
 if(resetPanel){lastBuy=-Infinity;streak=0}
 tone(1);save();close();
 if(resetPanel){unlockFlash=null;setFolded(false,false)}
 redraw(resetPanel);
 if(k==='expand'&&tab==='agents'&&!folded)$('list').scrollTop=$('list').scrollHeight;
 if(k==='visit'&&y==='locals'&&!i)desk.open('locals');
 else if(k==='visit'&&y==='home'&&i===0)desk.open('hotel');
 if(['take','rebirth','hire','promote','expand'].includes(k)){
  const rect=$('world').getBoundingClientRect();
  const end=$('deck').offsetLeft>100&&!folded?Math.min(rect.width,$('deck').offsetLeft):rect.width;
  Rewards.play(k,[end*.5,rect.height*.48],k==='rebirth'?4:k==='take'?0:1)
 }
}
let streak=0,streakRent=0,lastBuy=-Infinity;
function purchase(t,n,repeat){
 if(!current())return false;
 const result=E.buy(s,city(),t,n);if(!result)return false;
 const a=result.best;
 const now=performance.now();
 if(now-lastBuy>=1050){streak=0;streakRent=0}
 streak+=n;streakRent+=result.gain;lastBuy=now;
 const btn=!page&&!folded&&$('list').querySelector('[data-act="buy:'+t+':'+n+'"]');
 if(btn){
  const r=btn.getBoundingClientRect(),bounds=$('list').getBoundingClientRect();
  if(r.top<bounds.bottom&&r.bottom>bounds.top)Rewards.play('press',btn,a.q)
 }
 mapEvent={kind:'build',t,gain:result.gain,priority:!repeat,quality:a.q,volume:n};
 if(page)close();
 if(!repeat||a.q>=2)tone(a.q);
 save();redraw();
 if(a.q>=3&&!quiet()&&!repeat&&(a.record||s.totalGrades[a.q]===1)){reveal(a)}
 else if(quiet()||streak>1||a.q>0||E.owned(s)===1){
  const m=$('message');
  if(streak>1){
   const rank=document.createElement('b');rank.textContent='连购 '+streak+' 套';
   m.replaceChildren(rank,(a.q>0?' · '+E.qual[a.q]:'')+'　'+gain(streakRent));
   Rewards.pulse(rank,'#ffcb25')
  }else m.textContent=(a.q>=1?E.qual[a.q]+' · ':'')+(E.owned(s)===1?'已出租 · 每秒到账 '+moneyPrecise(result.gain):nameOf(t)+'　'+gain(result.gain));
  m.className='on q'+a.q;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>m.className='',1300)
 }else $('message').className=''
 return true
}
function effects(){if(quiet())Rewards.clear();document.body.classList.toggle('quiet',quiet());paintMap(true)}
function stop(){
 if(!held)return;
 if(held.bought)ignore=performance.now()+390;
 clearTimeout(held.timer);held=null
}
$('list').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-act^="buy:"]');
 if(!b||b.disabled||!e.isPrimary||e.button!==0)return;
 const [k,t,n]=b.dataset.act.split(':');stop();ignore=0;
 const h=held={id:e.pointerId,x:e.clientX,y:e.clientY,quote:+b.dataset.cost};
 function next(){
  if(held!==h)return;
  if(document.hidden||page||folded||tab!=='houses')return stop();
  if(!h.bought){try{$('list').setPointerCapture(e.pointerId)}catch{return stop()}}
  if(h.quote!==E.quote(s,city(),+t,+n))return stop();
  if(!purchase(+t,+n,true))return stop();
  h.bought=true;h.quote=E.quote(s,city(),+t,+n);h.timer=setTimeout(next,240)
 }
 h.timer=setTimeout(next,450)
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
 if(held?.id===e.pointerId&&(type!=='lostpointercapture'||e.target===$('list')))stop()
},true);
document.addEventListener('pointermove',e=>{if(held?.id===e.pointerId&&Math.hypot(held.x-e.clientX,held.y-e.clientY)>18)stop()});
let pressed=null,spendingGuard=null;
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button[data-act]');
 pressed=b?{button:b,cmd:b.dataset.act,quote:b.dataset.cost??b.dataset.quote,enabled:!b.disabled}:null
},true);
function blockReplacement(e,b){
 const p=pressed;pressed=null;
 if(!e.detail)return false;
 if(p&&(!p.enabled||p.button!==b||p.cmd!==b.dataset.act||p.quote!==(b.dataset.cost??b.dataset.quote)))return true;
 const g=spendingGuard;
 return !!(g&&performance.now()<g.until&&b.dataset.cost!=null&&g.cmd!==b.dataset.act&&
  Math.abs(e.clientX-g.x)<28&&Math.abs(e.clientY-g.y)<26)
}
document.addEventListener('click',e=>{
 if(performance.now()<ignore&&e.target.closest('#list')){ignore=0;return}
 if(e.target===$('veil')){close();return}
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 if(blockReplacement(e,b))return;
 if(e.detail&&b.dataset.cost!=null)spendingGuard={x:e.clientX,y:e.clientY,cmd:b.dataset.act,until:performance.now()+430};
 action(b.dataset.act,b.dataset.cost??b.dataset.quote,b)
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&page)close()});
function sync(){
 if(!playing())return true;
 const old=E.maxType(s,city()),n=s.automatic,was=s.offices.length,prev=!page&&!quiet()&&s.offices.some(o=>o.on&&o.team.length)?E.rate(s):null,g=E.settle(s,Date.now());
 if(signature()!==prevKey)redraw();else refresh();
 if(g){save();away();return true}
 if(page==='biz')desk.refresh();
 if(page==='cities'&&gateChanged()){
  const box=$('dialog').querySelector('.content'),y=box.scrollTop;
  cities();$('dialog').querySelector('.content').scrollTop=y
 }
 if(page==='house'&&detailKey!==detailSignature(arg))houseDetail(arg,mapSlot);
 if(page==='tree'&&treeAward!==E.award(s))tree();
 if(page==='confirm'&&treeAward!==E.award(s)){tree();toast('新增天赋点，可继续分配')}
 if(E.maxType(s,city())>old){
  announceTier(E.maxType(s,city()));
 }else if(s.offices.length>was)toast(E.cities[was]+'分公司开业');
 else if(n!==s.automatic&&prev!==null&&prev<E.rate(s)){
  if(Date.now()-lastPing>3000){lastPing=Date.now();$('message').textContent='中介买房　'+gain(E.rate(s)-prev);$('message').className='on';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('message').className='',1400)}
 }
}
let lastPing=0;
function inspectLot(t,slot){
 if(page||sync())return;
 const d=B.estate(s,city());
 // The riverfront parcel becomes the active worksite or the finished skyline.
 if(slot===0&&d&&(d.project||d.built.some(Boolean)))desk.open('build');
 else houseDetail(t,slot)
}
// Reserve space only if a hosting control actually covers the top row.
// Probing its normal position also lets the row return when the control hides.
function fitTopBar(){
 const root=document.documentElement,bar=$('mapTools');
 let inset=0,request=0;
 function check(){
  request=0;
  if(document.hidden||page||walk?.active()||!bar.offsetWidth)return;
  const box=bar.getBoundingClientRect(),top=box.top-inset;
  const stack=document.elementsFromPoint(box.right-22,top+22);
  const cover=stack.find(el=>!el.closest('#play,#wallet,#veil,#riverwalk,#elsewhere,#toast,#saveWarning')&&
    el!==root&&el!==document.body&&el.getBoundingClientRect().height<100);
  const next=cover?Math.max(0,Math.ceil(cover.getBoundingClientRect().bottom+6-top)):0;
  if(next!==inset){inset=next;root.style.setProperty('--top-clearance',next+'px')}
 }
 const schedule=()=>{if(!request)request=requestAnimationFrame(check)};
 schedule();addEventListener('resize',schedule);
 document.addEventListener('visibilitychange',schedule);
 new MutationObserver(schedule).observe(document.body,{childList:true});
 // Some embedded controls mount in their own shadow tree.
 setInterval(()=>{if(!document.hidden&&!page)schedule()},2000)
}
function launch(){
 if(location.hostname.endsWith('.chatgpt.site'))fitTopBar();
 $('cashIcon').innerHTML=ico('coin',35);$('rentIcon').innerHTML=ico('rent',29);
 $('mapTools').firstElementChild.innerHTML=ico('settings',27);$('mapTools').lastElementChild.innerHTML=ico('gift',28);
 for(const [id,step] of [['zoomOut',-25],['zoomIn',25],['zoomHome',0]])
  $(id).onclick=()=>Avenue.adjust(step);
 Avenue.init($('avenue'),inspectLot,(pct,low,high)=>{
  $('zoomHome').textContent=pct+'%';$('zoomOut').disabled=low;$('zoomIn').disabled=high
 },Rewards.play);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',effects);
 settleOnLoad();
 redraw(true);
 walk=makeWalk({root:$('riverwalk'),s:()=>s,E,canWrite:current,sync,save,quiet,tone,toast,price,tick,money,modal:()=>!!page,
  storeKey:key+'_walk_1',focusHome:t=>{
   if(s.plan){action('target');return}
   setFolded(false,false);tab='houses';redraw(true);inspectLot(t,-1)
  },change:on=>{
   $('play').inert=$('wallet').inert=on;Rewards.clear();paintMap(true);
   if(!on)redraw()
  },buy:quote=>action('buy:0:1',quote),deal:()=>inspectLot(0,-1)});
 $('walkIn').innerHTML=token('album',20)+'逛老街';
 $('walkIn').onclick=()=>{if(!page&&!city()&&E.portfolio(s,0).total)walk.open()};
 if(s.gift)away();
 setInterval(()=>{if(!document.hidden&&playing())sync()},400);
 setInterval(()=>{if(!document.hidden&&playing())save()},5000)
}
function boot(){
 const pause=$('elsewhere');
 $('occupiedIcon').innerHTML=ico('home',64);
 function shield(on){
  for(const id of ['play','wallet','riverwalk','veil'])$(id).inert=on;
  pause.hidden=!on;
  if(on)$('takeHere').focus({preventScroll:true})
 }
 vault=RentalVault.open({key:key+'_five',problem:unavailable,
  suspend:()=>{stop();save()},
  paused:()=>{
   stop();
   if(s){if(walk?.active())walk.leave();if(page)close();paintMap(true)}
   shield(true)
  },
  ready:(last,prev,changed)=>{
   const blocked=!pause.hidden;
   if(blocked)shield(false);
   if(!s){s=load(last,prev);launch();return}
   if(changed){
    if(walk?.active())walk.leave(true);
    if(page)close();
    s=load(last,prev);tab='houses';mode=1;streak=0;lastBuy=-Infinity;
    unlockFlash=null;mapEvent=null;setFolded(false,false);
    settleOnLoad();redraw(true);if(s.gift)away()
   }else{sync();paintMap(true)}
   save()
  }
 });
 $('takeHere').onclick=()=>vault.takeover();
 vault.claim()
}
boot()
})();
