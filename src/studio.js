(()=>{
'use strict';
const E=Empire,$=id=>document.getElementById(id), $$=(sel,el=document)=>Array.from(el.querySelectorAll(sel));
const key='rent_street_live_30';
const fresh=()=>E.start(new Uint32Array(crypto.getRandomValues(new Uint32Array(1)))[0]);
let tab='houses',mode=1,page='',arg=0,s,saveOK=true,prevKey='',mapKey='',held=null,ignore=0,timer,noticeTimer,sfx;
const fmt=(v,up=false)=>RentalGoals.compact(v,up);
const money=v=>'¥'+fmt(v),price=v=>'¥'+(v<10000?String(+v.toFixed(3)):fmt(v,true)),exact=v=>v>=1e15?money(v):'¥'+Math.floor(v).toLocaleString('en-US');
const tick=v=>v>=1000?fmt(v):v>0&&v<0.01?v.toPrecision(2):String(+v.toFixed(2)),gain=v=>'+'+tick(v)+'/秒';
const receiptAmount=v=>v<10000?'¥'+String(+v.toFixed(2)):v>=1e9?money(v):exact(v);
const receiptLabel=v=>v<10000?receiptAmount(v):money(v);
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
function insufficient(cmd,cost){
 if(cost!==s.money)return cost>s.money;
 const [action,i,n]=cmd.split(':');
 if(action==='buy')return E.due(s,s.city,+i,+n)>E.cash(s);
 if(action==='renovate'||action==='finish'){
  const q=(action==='renovate'?E.upgrade:E.finishOffer)(s,s.city,+i);
  return !q||BigInt(q.fee)>E.cash(s)
 }
 return Number.isSafeInteger(cost)&&BigInt(cost)*E.S>E.cash(s)
}
const priceBtn=(a,title,cost,extra='',cl='gold')=>{
 return act(a,'<b>'+title+' '+price(cost)+'</b><small>'+extra+'</small>',
  cl+' pay purchase'+(title.length+price(cost).length>9?' long':''),insufficient(a,cost),'data-cost="'+cost+'"')
};
const funded=cost=>'已攒 '+Math.floor(RentalGoals.funding(s.money,cost))+'%';
function tone(code=0){
 if(!fxLevel())return;
 try{
  sfx??=new AudioContext();if(sfx.state==='suspended')sfx.resume();
  const now=sfx.currentTime;
  [523,659,784,1047,1319].slice(0,2+Math.min(3,code)).forEach((f,i)=>{
   const o=sfx.createOscillator(),g=sfx.createGain(),t=now+.056*i;
   o.frequency.value=f;o.connect(g);g.connect(sfx.destination);g.gain.setValueAtTime(.02*fxLevel()/100,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.start(t);o.stop(t+.2)
  })
 }catch{}
}
function toast(msg,duration=1800){
 if($('streetTip'))$('streetTip').hidden=true;
 const el=$('toast');el.textContent=msg;el.classList.add('on');clearTimeout(timer);
 timer=setTimeout(()=>el.classList.remove('on'),duration)
}
let vault;
const playing=()=>!!vault?.active();
const current=()=>!!vault?.owns();
function unavailable(){saveOK=false;$('saveWarning').hidden=false}
let blockOverwrite=false;
function save(state=s){
 if(blockOverwrite)return false;
 const added=state?E.honors.refresh(state,E):[];
 if(state)E.markPeak(state);
 if(!vault?.write(state))return false;
 saveOK=true;$('saveWarning').hidden=true;
 if(added.length&&state===s)profile.changed(added);
 if(state===s)watchCompletions();
 return true
}
const B=E.business;
function load(last,prev){
 let legacy;
 try{legacy=localStorage.getItem(key)}catch{}
 for(const raw of [last,prev,legacy]){
  if(!raw)continue;
  try{
   const stored=JSON.parse(raw),a=E.restore(stored);
   if(stored.curve!==39){
    const archive=key+'_before_0391';
    try{
     if(!localStorage.getItem(archive))localStorage.setItem(archive,raw);
     toast('旧进度已保留 · 按新房价换算购买力',4500)
    }catch{blockOverwrite=true;unavailable()}
   }
   if(E.valid(a)){
    if(last&&raw!==last)toast('已恢复上一次有效存档');
    if(a.business&&!a.business.retired){
     try{const backup=key+'_v27_archive';if(!localStorage.getItem(backup))localStorage.setItem(backup,raw)}catch{}
    }
    return E.migrate(a)
   }
  }catch{}
  if(raw===last)try{localStorage.setItem(key+'_five_recover',raw)}catch{}
 }
 if(last||legacy){
  blockOverwrite=true;unavailable();toast('旧存档无法读取，已保护原始记录',4800)
 }
 return fresh()
}
let mapEvent=null,mapSlot=-1,walk=null;
const F=RentForecast;
const host=RentChannel.h5?window.tap:null;
let cloudStore;
try{cloudStore=window.localStorage}catch{}
const rights=RentConsent.open(cloudStore,key,host);
const bridge=RentTap.connect(host,RentChannel.board);
const profile=makeProfile({E,get:()=>s,host,rights,manage,panel,act,art,models,money,tick,fmt,save,toast,tone,$,page:()=>page,refreshUI:refresh,owned:current});
let adClaim=null,hostHidden=false;
const garage=GarageUI.bind({get:()=>s,E,$,panel,close,act,toast,tick,tone,quiet,redraw,save,page:()=>page,
 rank:()=>rankDialog(3,page.startsWith('garage')),video:kind=>watchReward(kind),busy:()=>!!adClaim,engine,audio:()=>({context:sfx,volume:fxLevel()/100,sound:!!fxLevel()})});
function engine(){
 if(!fxLevel()||quiet())return;
 try{
  sfx??=new AudioContext();if(sfx.state==='suspended')sfx.resume();
  const t=sfx.currentTime,filter=sfx.createBiquadFilter(),level=sfx.createGain();
  filter.type='lowpass';filter.frequency.setValueAtTime(180,t);filter.frequency.linearRampToValueAtTime(590,t+.4);
  filter.connect(level);level.connect(sfx.destination);
  level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(.037*fxLevel()/100,t+.18);level.gain.exponentialRampToValueAtTime(.0001,t+.84);
  for(const v of [1,1.012,2]){
   const o=sfx.createOscillator();o.type='sawtooth';o.connect(filter);o.frequency.setValueAtTime(48*v,t);
   o.frequency.exponentialRampToValueAtTime(152*v,t+.42);o.frequency.exponentialRampToValueAtTime(81*v,t+.81);o.start(t);o.stop(t+.86)
  }
 }catch{}
}
// Completion belongs to the current run, never to the all-time album.
// A loaded save is a baseline, not another purchase. Keep this queue out
// of the wallet and out of the cloud save.
let showCity=null,finalePlayer=null,finishState=null,finishMask=0,queued=[];
function completedMask(){
 return s.offices.reduce((m,o,c)=>E.complete(s,c)?m|(1<<c):m,0)
}
function watchCompletions(){
 const now=completedMask();
 if(finishState!==s){
  finishMask=now;finishState=s;queued=[];return
 }
 if(now===finishMask)return;
 for(let c=0;c<s.offices.length;c++)if(now&(1<<c)&&!(finishMask&(1<<c)))queued.push(c);
 finishMask=now;
 queueMicrotask(playNextCity)
}
function leaveFinale(restore=true){
 if(showCity===null)return;
 finalePlayer?.stop();finalePlayer=null;showCity=null;
 Avenue.endFinale();
 $('play').inert=$('playerBar').inert=!!page||!!walk?.active();
 if(restore&&playing()){
  paintMap(true);profile.tickProfile();
  if(!page&&document.activeElement===document.body)$('mission').focus({preventScroll:true})
 }
}
function playNextCity(){
 if(!queued.length||showCity!==null||page||walk?.active()||welcome.active||adClaim||hold||
    !saveOK||document.hidden||hostHidden||finishState!==s||!current())return;
 const c=queued.shift();
 if(!E.complete(s,c))return;
 stop();cancelHold();hideTip();Rewards.clear();
 showCity=c;mapEvent=null;
 $('play').inert=$('playerBar').inert=true;
 profile.tickProfile();
 try{
  paintMap(true);
  finalePlayer=CityFinale.start({
   city:c,next:c===s.frontier?E.cities[c+1]:null,quiet:quiet(),
   audio:()=>({context:sfx,volume:fxLevel()/100}),
   paused:()=>document.hidden||hostHidden||!playing(),
   done:()=>leaveFinale()
  });
  Avenue.beginFinale(c,quiet()?0:3200)
 }catch(error){
  leaveFinale();console.warn('城市演出未启动',error)
 }
}
const showCityActive=()=>showCity!==null;
function paintMap(force=false){
 const c=showCity??city(),h=s.offices[c].h,paused=!playing()||!!page||document.hidden||hostHidden||!!walk?.active();
 const build=E.types(s,c)===9&&!h[9]?.n?F.target(E,s,c):null;
 const plan=build?.landmark?build.progress/1000:null;
 const levels=E.names.map((_,i)=>h[i]?.lv||0);
 const street=B.street(s,c);
 const key=[c,plan,s.mapSeed,s.garage?.active,E.count(s,c),paused,quiet(),E.rate(s),...levels,JSON.stringify(street)].join(':');
 const event=paused?null:mapEvent;
 if(!force&&!event&&key===mapKey)return;
 if(event)mapEvent=null;
 mapKey=key;
 $('panorama').hidden=c>4;
 Avenue.setCar(s.garage?.active??-1);
 Avenue.update({plan,season:E.seasonFactor(s)===2,city:c,mapSeed:s.mapSeed,street,counts:E.names.map((_,i)=>(h[i]?.n||0)+(carried(c,i)?1:0)),rates:E.names.map((_,i)=>E.income(s,c,i)),levels,quiet:quiet(),paused,event})
}
const film='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="5"/><path fill="currentColor" stroke="none" d="M10 8v8l6-4z"/></svg>';
const clockLabel=v=>[Math.floor(Math.ceil(v)/60),Math.ceil(v)%60].map(x=>String(x).padStart(2,'0')).join(':');
function seasonHeader(c){
 const b=$('season'),left=s.season?.left||0,live=left>0;
 const ready=E.seasonReady(s,c),busy=!!adClaim;
 document.body.classList.toggle('highSeason',live);
 const caption=live?'秒租 ×2':'每秒租金';
 if($('rateCaption').textContent!==caption)$('rateCaption').textContent=caption;
 b.hidden=!live&&!ready;
 if(b.hidden)return;
 b.disabled=busy||live;
 const key=live?'live':busy?'busy':'ready';
 if(b.dataset.mode!==key){
  b.dataset.mode=key;
  b.innerHTML=live?'<b>旺季</b><span></span>':busy?'加载中':(RentChannel.h5?film:ico('coin',18))+'旺季 ×2';
  b.setAttribute('aria-label',live?'旺季双倍租金剩余时间':busy?'正在加载广告':'城市旺季，租金翻倍 '+E.seasonSeconds/60+' 分钟'+(RentChannel.h5?'，看广告开启':'，查看说明'))
 }
 if(live){
  const label=clockLabel(left);
  if(b.lastElementChild.textContent!==label)b.lastElementChild.textContent=label
 }
}
function header(){
 const r=E.rate(s),c=city();
 seasonHeader(c);
 num('cash',money(s.money));num('rate','+'+tick(r));
 $('cash').closest('button').setAttribute('aria-label','查看收租账本，可用资金 '+exact(s.money));
 $('rate').closest('button').setAttribute('aria-label','查看收租账本，每秒租金 '+tick(r));
 $('mapTools').lastElementChild.hidden=!s.gift;
 garage.badge();
 $('walkIn').hidden=c!==0||!E.portfolio(s,0).total;
 document.body.dataset.city=c;
 if($('location').dataset.key!==String(c)){
  $('location').dataset.key=c;
  $('location').setAttribute('aria-label',E.cities[c]+'，切换城市');
  $('location').innerHTML=ico('city',22)+'<b>'+E.cities[c]+'</b><span class="switchCity">切换城市</span>'+ico('next',14)

 }
}
function affordable(){
 if(!folded&&tab==='houses'&&E.modern(s)){
  const c=city(),goal=F.target(E,s),qty=E.owned(s)>=5?mode:1;
  // Use the quantity the player actually sees, even during a long press.
  const choices=qty||((i)=>Number($('list').querySelector('[data-listing="'+i+'"] .purchase')?.dataset.act.split(':')[2]));
  const faster=F.best(E,s,goal,choices);
  const rec=goal?null:E.advice(s,c,qty);
  for(const row of $$('#list [data-listing]')){
   const tip=row.querySelector('.dealTip'),i=+row.dataset.listing;
   const quick=faster?.i===i,ready=goal?.t===i&&goal.ms===0;
   const best=s.starter?c===s.frontier&&i===0:quick||ready||rec?.t===i;
   const label=best&&s.starter?'免费领房':quick?'快'+F.duration(faster.seconds):ready?'可买1套':best&&rec?.work?'推荐'+rec.work:tip.dataset.next||(best?'推荐':'');
   row.classList.toggle('savesTime',quick);
   if(quick)tip.title='先买'+faster.n+'套，预计提前'+F.duration(faster.seconds)+'买到'+nameOf(goal.t);
   else if(tip.title)tip.removeAttribute('title');
   if(tip.textContent!==label)tip.textContent=label;
   row.classList.toggle('isPick',best)
  }
 }
 for(const b of $$('[data-cost]',folded?$('dialog'):document)){
  const cost=+b.dataset.cost,missing=insufficient(b.dataset.act,cost);
  b.disabled=missing;b.classList.toggle('short',missing);
  b.style.setProperty('--cash',RentalGoals.funding(s.money,cost)+'%');
  b.setAttribute('aria-label',b.querySelector('b').textContent+'，'+b.querySelector('small').textContent+
   '，'+(missing?funded(cost):b.dataset.act.startsWith('buy:')?'现在可买':'可操作'));
  const swap=b.closest('.homeRow')?.querySelector('.single');
  if(swap)swap.hidden=!(missing&&+swap.dataset.unit<=s.money)
 }
}
const nextCity=()=>s.offices.length;
function amountLabel(n){return fmt(n)+' 套'}
function holdings(c){
 const p=E.portfolio(s,c);
 return amountLabel(p.total)+(p.kept?' · 含重生 '+p.kept+' 套':'')+(p.developed?' · 开发 '+p.developed:'')
}
const needsReceipt=()=>!!s.gift&&s.offices.length===E.frontier(s)+1&&E.complete(s);
function goal(){
 if(s.starter)return ['starter','免费领'+E.cities[s.frontier]+E.label(s.frontier,0),'领房收租',1,1,'starter','key'];
 const n=E.owned(s),c=nextCity(),o=office();

 const guide=RentalGoals.next(E,s);
 if(!n&&guide)return ['start',s.kept.length?'本轮第一套':guide.title,price(guide.cost)+' 开始收租',0,1,'start','key'];
 const here=city(),units=E.count(s,here);
 const gate=E.opening(s);
 if(gate?.ready)return ['open','前往'+E.cities[c],'已集齐 10 种',10,10,'open:'+c,'city'];
 if(needsReceipt())return ['receipt','先领离线租金','领取后可重生',10,10,'away','gift'];
 if(E.canRebirth(s)&&c<6)return ['prestige','重生解锁'+E.cities[c],E.award(s)?'天赋 +'+E.award(s)+' 点':'已集齐 10 种',10,10,'tab:talents','talents'];
 if(c===6&&E.complete(s))return ['full','六城圆满 · 可重生',fmt(n)+' 套',1,1,'tab:talents','crown'];
 if(here!==c-1&&E.complete(s,here))return ['back','回到'+E.cities[c-1],E.types(s)+' / 10 种',E.types(s),10,'visit:'+(c-1),'city'];
 const aim=F.target(E,s);
 if(aim&&(!guide||guide.kind==='buy'&&guide.t===aim.t)){
  const i=aim.t,finish=E.types(s,here)===9;
  const title=(finish?'9/10 · ':'买下')+nameOf(i);
  return ['missing',title,F.time(aim.ms),aim.progress,1000,'house:'+i,'home',aim]
 }
 if(guide){
  const fix=guide.kind==='renovate',cost=guide.cost,missing=cost-s.money;

  const countGoal=!fix&&!guide.t;
  const value=countGoal?guide.done+' / '+guide.target+' 套':missing>0?funded(cost):
   fix?'租金 '+gain(guide.gain):price(cost)+' · '+gain(guide.gain);
  const quick=countGoal&&guide.done<3&&missing<=0;
  return ['rentStep',guide.title,quick?price(cost)+' · '+gain(guide.gain)+' 起':value,countGoal?guide.done:s.money,countGoal?guide.target:cost,
   quick?'quick:0:1':'house:'+guide.t,fix?'hammer':guide.t?'key':'home']
 }
 if(E.canHire(s,here)&&!o.team.length&&units<12&&s.money>=E.hireCost(s,here))return ['hire','雇中介帮买房',price(E.hireCost(s,here)),s.money,E.hireCost(s,here),'tab:agents','agents'];
 if(o.h.some(h=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),o.h.indexOf(h)).cost<=s.money)){
  const i=o.h.findIndex((h,i)=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),i).cost<=s.money);
  return ['up',nameOf(i)+'可翻新',gain(E.upgrade(s,city(),i).gain),1,1,'house:'+i,'hammer']
 }
 return ['progress',E.cities[here]+'房型',E.types(s,here)+' / 10 种',E.types(s,here),10,'tab:houses','home']
}
// The active goal belongs to the street, independent of the selected tab.
function goalBar(){
 const [id,title,value,amount,total,cmd,icon,aim]=goal(),el=$('mission');
 const phase=!aim?'':!aim.ms?'ready':aim.ms<=10000?'soon':aim.ms<=30000?'near':'save';
 const ready=phase==='ready'&&el.dataset.phase==='soon'&&cmd===el.dataset.act&&el.dataset.city===String(city());
 el.dataset.phase=phase;el.dataset.city=city();el.classList.toggle('landmarkGoal',!!aim?.landmark);
 if(ready&&!page&&!showCityActive()&&!quiet()&&!hostHidden&&playing())tone(0);
 if(el.dataset.kind!==id||$('goalTitle').textContent!==title){
  el.dataset.kind=id;
  $('goalTitle').textContent=title;
  const slot=$('goalIcon');
  slot.innerHTML=aim?art(aim.t):ico(icon,27);
  if(aim)models(slot)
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
 if(next){hideTip();scrollBeforeFold=$('list').scrollTop}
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

// One non-interactive hint at a time. Never interrupt a purchase, native sheet or receipt.
const tipBox=$('streetTip');
let tipUntil=0,tipAfter=0,tipActive='',tipOwner=null;
const tipKey=k=>'tip:'+k;
function resetTips(){
 tipBox.hidden=true;tipActive='';tipOwner=s;tipAfter=performance.now()+700;
 // Do not replay the opening sequence for an existing landlord.
 if(first('tips-v1')){
  s.seen.push('tips-v1');
  if(s.lifetime||s.runs)for(const [id,,,available] of RentalGoals.tips(E,s)){
   if(available||s.runs&&['first','photo','album','fix','batch','deco','company','talents'].includes(id))s.seen.push(tipKey(id))
  }
 }
}
function hideTip(){
 tipBox.hidden=true;tipActive=''
}
function updateTip(){
 if(tipOwner!==s){hideTip();tipOwner=s;tipAfter=performance.now()+800}
 const now=performance.now();
 if(tipActive&&now>=tipUntil){hideTip();tipAfter=now+1250;return}
 if(showCityActive()||s.starter||page||walk?.active()||welcome.active||s.gift||folded||held||hold||document.hidden||
    !$('honorNews').hidden||$('toast').classList.contains('on')||$('message').classList.contains('on')){
  tipBox.hidden=true;return
 }
 if(now<tipAfter)return;
 let next='';
 if(!tipActive){
  const row=RentalGoals.tips(E,s).find(([k,,,ok])=>ok&&first(tipKey(k))&&
   !(k==='first'&&tab!=='houses')&&!(k==='album'&&!first('album'))&&!(k==='company'&&!first('cities')));
  if(!row)return;
  const [key,title,copy]=row;
  const b=document.createElement('b'),body=document.createElement('span');
  b.textContent=title;body.textContent=copy;tipBox.replaceChildren(b,body);next=key
 }
 const rect=id=>$(id).getBoundingClientRect(),world=rect('world');
 const top=rect('corner').bottom-world.top+6;
 tipBox.style.top=top+'px';tipBox.hidden=false;
 const r=tipBox.getBoundingClientRect();
 const blocked=[$('lens'),$('walkIn'),$('goals'),...$('mapTools').children].some(el=>{
  const b=el.getBoundingClientRect();
  return b.width&&r.left<b.right&&r.right>b.left&&r.bottom>b.top-3&&r.top<b.bottom+3
 });
 if(blocked||r.bottom>world.bottom){
  tipBox.hidden=true;tipAfter=now+1000;return
 }
 if(next&&current()){
  tipActive=next;tipUntil=now+4600;
  s.seen.push(tipKey(next));save()
 }
}
function tipBook(){
 const rows=RentalGoals.tips(E,s).map(([,title,copy])=>'<section><b>'+title+'</b><p>'+copy+'</p></section>');
 panel('tips','房东小贴士','<div class="tipList">'+rows.join('')+'</div>',act('settings','返回设置','green'))
}
function gateHint(k){
 const owned=E.owned(s);
 if(k==='agents'&&!s.runs)return '首次重生后可雇中介';
 if(k==='agents'&&!E.agentOpen(s))return E.cities[city()]+'再买 '+(E.agentNeed[city()]-E.count(s,city()))+' 套解锁中介';
 if(k==='album'&&owned<(s.runs?1:3))return '再买 '+((s.runs?1:3)-owned)+' 套解锁图鉴';
 return ''
}
function nav(){
 const items=[['houses','房产','home'],['agents','中介','agents'],['album','图鉴','album'],['talents','天赋','talents']];
 if(gateHint(tab))tab='houses';
 $('tabs').innerHTML=items.map(([k,label,icon])=>{
  const hint=gateHint(k);
  return act('tab:'+k,ico(icon,28)+'<span>'+label+'</span>'+(hint?'<i>'+ico('lock',13)+'</i>':''),hint?'gated':k===tab?'current':k!=='houses'&&first(k)?'dot':'',
   false,'aria-pressed="'+(tab===k)+'"'+(hint?' aria-label="'+label+'，'+hint+'"':''))
 }).join('')
}
// New local tiers should not obscure the map or shift a held purchase target.
function houseTitle(){
 return ico('home')+'我的房产 <small>'+amountLabel(E.portfolio(s,city()).total)+'</small>'
}
function houseRows(){
 const c=city(),o=office(),top=E.maxType(s,city()),amount=E.owned(s)>=5?mode:1;
 const assets=E.portfolio(s,c);
 $('menu').dataset.empty=String(!assets.total);
 const buttons=E.owned(s)>=5?'<div class="segments">'+[1,5,10,100,0].map(v=>act('qty:'+v,v?'×'+v:'最大',amount===v?'selected':'')).join('')+'</div>':'';
 $('head').innerHTML='<h2>'+(assets.total?houseTitle():ico('home',30)+'挑一套好房')+'</h2>'+(buttons||'<span class="rentState">'+(assets.total?ico('coin',19)+'自动收租中':ico('rent',20)+'买房收租')+'</span>');
 let html=assets.developed?act('ledger',ico('home',18)+'开发交付 '+assets.developed+' 套'+ico('next',16),'deeds'):'';
 for(let i=0;i<=top;i++){
  const qty=amount||Math.max(1,E.maxBuy(s,c,i));const h=o.h[i],n=h?.n||0,can=n>=E.step(h?.lv||0);
  const keep=carried(c,i);
  const count=n+(keep?1:0);
  const rent=count?'<span class="qty">'+amountLabel(count)+'</span><span>'+moneyPrecise(E.income(s,c,i))+'/秒</span>':'买下即出租';
  const source=keep?'<em class="inherited">'+(n?'含继承 1 套':'继承 · 本轮待购')+'</em>':'';
  const badge=h?.finish?'精装 '+h.finish:h?.lv?'翻新 '+h.lv:'';
  const thumb='<i class="parcelArt">'+art(i)+(badge?'<em>'+badge+'</em>':'')+'</i>';
  const body='<span><b>'+nameOf(i)+'</b>'+source+'<small>'+rent+'</small></span>';
  const extra=can?'翻新':h?.lv>(h?.finish||0)?'精装':'';
  const enhance=extra?act('house:'+i,ico(can?'hammer':'spark',22)+'<small>'+extra+'</small>','renovate',false,'aria-label="查看'+nameOf(i)+extra+'报价"'):'';
  const single=qty>1?act('qty:1','可买<br>1 套','single',false,'hidden aria-label="'+nameOf(i)+'可买一套，切到单套报价" data-unit="'+E.price(s,c,i)+'"'):'';
  const entry=single+act('house:'+i,thumb+body,'details'+(count?'':' vacant'));
  const label=qty===1?'买房':qty>999?'买'+fmt(qty)+'套':'买'+qty+'套';
  const inc=gain(E.marginal(s,c,i,qty));
  const pay=s.starter&&c===s.frontier&&i===0?
   act('starter','<b>免费领首套</b><small>立即收租</small>','gold pay purchase'):priceBtn('buy:'+i+':'+qty,label,E.quote(s,c,i,qty),(inc.length>8?'':'租金 ')+inc+'起');
  const next=E.modern(s)&&E.milestone(n);
  const line=next&&n&&next[0]-n<=Math.max(2,qty)?'再买'+(next[0]-n)+'套可翻新':'';
  html+='<div class="row homeRow" data-listing="'+i+'">'+entry+enhance+pay+'<em class="dealTip" data-next="'+line+'"></em></div>';

 }
 return html
}
function moneyPrecise(v){return '¥'+tick(v)}
function bonusSeat(){
 const views=s.adViews||0;
 if(views>=E.viewGoal)return s.runs?'额外名额 +1 已解锁':'额外名额 +1，重生后生效';
 return rights.agreed&&bridge.hasAd?'累计看完广告 '+views+'/'+E.viewGoal+' · 额外名额 +1':''
}
function agentTools(o){
 const budget=[30,60,90].map(v=>act('share:'+v,v+'%',v===o.budget?'selected':'',false,'aria-pressed="'+(v===o.budget)+'"')).join('');
 let html='<div class="allocation"><b>买房预算</b><div class="segments" role="group" aria-label="本城租金用于买房的比例">'+budget+'</div></div>';
 html+='<label class="agentPlan"><b>买房策略</b><select id="targetPlan" aria-label="买房策略">'+[-1,-2,...E.catalog[city()].map((_,i)=>i)].map(t=>'<option value="'+t+'" '+(t===o.target?'selected':'')+'>'+(t===-1?'收益优先':t===-2?'最新城市优先':'指定 · '+nameOf(t))+'</option>').join('')+'</select></label>';
 const views=s.adViews||0,done=views>=E.viewGoal;
 if(done)html+='<div class="seatDone">'+ico('agents',18)+'中介席位 +1 已永久解锁</div>';
 else{
  const tap=RentChannel.h5;
  const action=tap?act('seat',adClaim?'加载中':film+'看广告','watchSeat',!!adClaim):act('seat','解锁说明','plain seatInfo');
  html+='<div class="seatOffer"><div><b>中介席位 +1</b><small>'+(tap?'累计看完 '+views+' / '+E.viewGoal+' 次 · 永久':'TapTap 版 · 看完 '+E.viewGoal+' 次广告')+'</small></div>'+action+'</div>'
 }
 if(o.target!==-1||s.reserve||![30,60,90].includes(o.budget))html+=act('standard','恢复优选 · 30% 预算 · 不留现金','tool');
 return html
}
$('list').addEventListener('change',e=>{
 if(e.target.id!=='targetPlan'||!current()||sync())return;
 const o=office();
 if(E.assign(s,s.city,{target:+e.target.value,budget:o.budget,reserve:s.reserve,on:o.on})){save();redraw();toast('买房策略已更新')}
});
function agentRows(){
 const o=office(),c=city(),cap=E.capacity(s),used=E.hired(s);
 const n=o.team.length;
 $('head').innerHTML='<h2>'+ico('agents')+'中介 <small>全公司 '+used+'/'+cap+'</small></h2>'+
  (n?'<span id="work"></span>'+act('working',o.on?'暂停':'开工',o.on?'plain':'green'):'');
 const row=(icon,title,note,button)=>'<div class="row">'+icon+'<div class="grow"><b>'+title+'</b><small>'+note+'</small></div>'+button+'</div>';
 let html=agentTools(o);
 html+=o.team.map((r,i)=>{
  const v=E.period(s,r);
  return row(art(r,0,'a'),E.ranks[r],v+' 秒 / 套 · '+(o.target===-2?'最新城市':o.target>=0?nameOf(o.target):r>=6?'跨城优选':'本城优选'),r===7?'<b class="medal">最高职级</b>':
   priceBtn('promote:'+i,'晋升',E.promotionCost(c,r,s),'每套快 '+(v-E.period(s,r+1))+' 秒'))
 }).join('');
 if(E.canHire(s,c))html+=row(art(0,0,'a'),'实习生','自动选房',priceBtn('hire','雇佣',E.hireCost(s,c),E.period(s,0)+' 秒 / 套'));
 if(used===cap&&E.slots(s)<4)html+=row(ico('talents',36),'公司名额已满','管理和科技最多加 4 人',act('tab:talents','看天赋','plain'));
 for(const [from,other] of s.offices.entries()){
  if(from===c)continue;
  other.team.forEach((rank,i)=>{
   html+=row(art(rank,0,'a'),E.ranks[rank],E.cities[from]+' · '+E.period(s,rank)+' 秒 / 套',act('transfer:'+from+':'+i,'调入','plain'))
  })
 }
 return html+'<small class="agencyNote">本城租金计入预算，副总裁起可跨城选房。离线暂停。</small>'
}
function waitForCity(gate){
 return E.cities[nextCity()-1]+'已买 '+gate.earned+' / 10 种'
}
function cityRows(){
 let html='<div class="citySummary">已开通 '+nextCity()+' / 6 城 · 各城同时收租</div>';
 for(let c=0;c<Math.min(nextCity()+1,6);c++){
  const name=E.cities[c]+'<em class="cityYield">收益 ×'+(E.yields[c]/100)+'</em>';
  if(c<nextCity()){
   const sub='<small>'+E.streets[c]+'</small><small data-city-total="'+c+'">'+holdingsLine(c)+'</small>';
   html+='<div class="row cityRow">'+art(0,c)+'<div class="grow"><b>'+name+'</b>'+sub+'</div>'+
    act('visit:'+c,c===city()?'当前城市':'前往',c===city()?'plain':'green')+'</div>'
  }else{
   const gate=E.opening(s,c);
   html+='<div class="row cityRow">'+art(0,c)+'<div class="grow"><b>'+name+'</b><small data-wait></small></div>'+
    (gate.ready?act('open:'+c,'前往','gold'):needsReceipt()?act('away','先领租金','gold'):gate.rebirth&&E.canRebirth(s)?act('tab:talents','去重生','gold'):
     '<div class="lock">'+ico('lock',18)+(gate.rebirth?'集齐后重生':'集齐后前往')+'</div>')+'</div>'
  }
 }
 return html
}
function holdingsLine(c){return amountLabel(E.portfolio(s,c).total)+' · '+moneyPrecise(E.local(s,c))+'/秒'}
let albumCity=0;
const pages=()=>E.cities.map((_,i)=>i).filter(c=>s.offices[c]||E.catalog[c].some((_,t)=>s.album[E.albumId(c,t)]));
function albumRows(){
 const c=albumCity,types=E.catalog[c],found=types.filter((_,i)=>s.album[E.albumId(c,i)]).length;
 const cities=pages();
 const change=cities.length>1?'<div class="shelves">'+cities.map(i=>act('shelf:'+i,E.cities[i],i===c?'selected':'')).join('')+'</div>':'';

 const missing=types.findIndex((_,i)=>!s.album[E.albumId(c,i)]);
 const pity=Math.max(1,(s.skills[1]>=3?15:30)-s.dry),myth=Math.max(1,220-s.myth);
 const next=missing<0?'':s.offices[c]?'买入可收集':'重生开新城';
 $('head').innerHTML='<h2>'+ico('album')+'图鉴 <small>'+found+' / 10</small></h2>'+
  act('odds',ico('star',16)+'最多 '+Math.min(pity,myth)+' 套出'+(myth<=pity?'传世':'稀有')+ico('next',13),'plain oddsHint');
 return change+'<div class="album">'+types.map((name,i)=>{
  const id=E.albumId(c,i),a=s.album[id];
  return a?act('card:'+id,art(i,a.c)+'<b>'+name+'</b><small>'+E.qual[a.q]+' ×'+a.power+'</small>','slot q'+a.q):i===missing?'<div class="slot silhouette">'+art(i,c)+'<b>'+name+'</b><small>'+next+'</small></div>':'<div class="slot unknown">'+ico('lock',26)+'<small>未收集</small></div>'
 }).join('')+'</div>'+(c===0&&walk?walk.photos():'')
}
// Unspent points always have a preview. No allocation is required to restart.
let priority=0;
function allocation(){
 const next=s.skills.slice();
 let free=s.points+E.award(s)-E.sum(next);
 for(const i of new Set([priority,0,1,2,3,4])){
  const add=Math.min(free,4-next[i]);next[i]+=add;free-=add
 }
 return next
}
function talentRows(){
 if(s.skills[priority]===4)priority=Math.max(0,s.skills.findIndex(v=>v<4));
 const n=E.award(s),next=allocation();
 $('head').innerHTML='<h2>'+ico('talents')+'天赋 <small>第 '+(s.runs+1)+' 轮</small></h2><span class="rentState">'+s.points+' / 20 点</span>';
 const ready=E.canRebirth(s),c=nextCity();
 const title=needsReceipt()?'先领离线租金再重生':c===6?(ready?'六城圆满':'集齐马尔代夫房型'):
  (E.frontier(s)<c?'重生解锁':'集齐前往')+E.cities[c];
 let html='<div class="row legacy"><div class="grow"><b>'+title+'</b><small id="rebirth"></small></div>'+
  (needsReceipt()?act('away','去领取','gold'):ready?'<button id="restart" class="gold">长按 1 秒重生</button>':ico('crown',32))+'</div>';
 if(ready)html+='<div class="restartNote">从'+E.cities[Math.min(5,s.frontier+1)]+'出发。现金归零，免费领首套后开始收租。重置房产和中介，保留车库、天赋、图鉴、金印和称号。'+
  (next[4]?'可带入 '+E.retain(s,next).length+' 套房。':'')+'</div>';
 const limit=E.capacity(s),upcoming=E.capacity({...s,runs:s.runs+1,skills:next});
 html+='<small class="agencyNote">'+(!s.runs?'首次重生开放 1 个中介名额':'全公司中介名额 '+limit+' 人')+(ready?' · 下轮共 '+upcoming+' 人':'')+'</small>';
 if(E.modern(s)&&s.runs)html+='<small class="agencyNote">重生加成 · 六城租金 +'+((E.rb(s.runs)-1000)/10).toFixed(1)+'%</small>';
 html+=E.trees.map(([title,icon,levels],i)=>{
  const old=s.skills[i],lv=n?next[i]:old;
  const effect=label=>label.replaceAll('\n','').replace('开局资金','开局').replace('翻新增收','翻新').replace('租金再加','租金再加 ');
  const desc=lv>old?levels.slice(old,lv).map(effect).join(' · '):old<4?'下级 · '+effect(levels[old]):effect(levels[3]);
  return '<div class="row perk">'+ico(icon,33)+'<div class="grow"><b>'+title+' <small>'+old+(lv>old?' → '+lv:'')+' / 4</small></b><small>'+desc+'</small></div>'+
   (old===4?ico('check',23):n?act('priority:'+i,i===priority?'已选':'优先',i===priority?'green':'plain'):'')+'</div>'
 }).join('');
 return html+E.autoLabels.slice(0,s.skills[3]).map((label,i)=>label?stat('自动'+label,act('auto:'+i,s.auto[i]?'已开启':'关闭',s.auto[i]?'green':'plain')):'').join('')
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
 nav();keepPurchasePosition(list,scroll);$('menu').dataset.tab=tab;Numbers.html(list,({houses:houseRows,agents:agentRows,album:albumRows,talents:talentRows})[tab](),tab+':'+city()+':'+mode);
 list.scrollTop=old;models(list);prevKey=signature();paintMap();refresh()
}
function signature(){
 return [tab,s.garage?.active,tab==='houses'&&mode===0&&!held?E.catalog[s.city].map((_,i)=>E.maxBuy(s,s.city,i)).join(','):'',s.honors?.got.length,s.city,E.seasonFactor(s),s.adViews||0,E.maxType(s,city()),E.owned(s),E.award(s),nextCity(),E.opening(s)?.ready,E.canRebirth(s),...s.offices.map(o=>o.team.join('')+':'+o.h.map(h=>h?h.lv+'-'+(h.finish||0):'').join(','))].join('|')
}
function refresh(){
 header();goalBar();affordable();walk?.refresh();
 const o=office(),c=city();
 const gate=E.opening(s);
 if(gate){
  for(const tag of $$('[data-wait]'))Numbers.text(tag,waitForCity(gate));
 }
 if(!folded&&$('work')&&o.team.length){
  Numbers.text($('work'),!o.on?'已暂停':!o.budget?'未设预算':'在线补买')
 }
 if(!folded&&$('rebirth'))Numbers.text($('rebirth'),E.cities[nextCity()-1]+' '+E.types(s)+' / 10 种'+(E.award(s)?' · +'+E.award(s)+' 点':''));
 if($('submitCount'))Numbers.text($('submitCount'),rankLabel());
 if($('openGoal')){
  if($('fineCash')){$('fineCash').textContent=E.dec(E.cash(s));$('fineRate').textContent=E.dec(E.rateX(s))}Numbers.text($('openGoal'),exact(s.earned));Numbers.text($('available'),exact(s.money));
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
 if(E.types(s,c)===9&&!o.h[9]?.n)paintMap();
 if(page==='house')previewOffer(arg);
 if(page==='cities')for(const el of $$('[data-city-total]')){
  const i=+el.dataset.cityTotal;
  Numbers.text(el,amountLabel(E.portfolio(s,i).total)+' · '+moneyPrecise(E.local(s,i))+'/秒')
 }

}
let focusOrigin=null;
function panel(name,title,body,foot='',wide=''){
 hideTip();$('toast').classList.remove('on');
 if(page==='garageResult'&&name!==page)garage.stop();
 if(!page)focusOrigin=document.activeElement;
 const entering=page!==name;
 if(entering)Rewards.clear();
 if(walk?.active())$('riverwalk').inert=true;
 page=name;const d=$('dialog');d.className=wide;
 d.innerHTML='<div class="title"><h1 id="title">'+title+'</h1>'+act('close',ico('close',23),'round',false,'aria-label="关闭"')+'</div><div class="content">'+body+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'');
 $('veil').hidden=false;$('play').inert=true;$('playerBar').inert=true;
 models(d);affordable();paintMap();
 if(entering)d.querySelector('.title button').focus({preventScroll:true})
}
function cancelOffer(){
 if(adClaim&&bridge.cancelLoad()){adClaim=null;score()}
}
function close(){
 if(page==='garageResult')garage.stop();
 if(queued.length)queueMicrotask(playNextCity);
 if(page==='away'||page==='season'||page==='garageKeys')cancelOffer();
 if(page)Rewards.clear();
 page='';$('veil').hidden=true;$('dialog').replaceChildren();$('play').inert=!!walk?.active();$('playerBar').inert=!!walk?.active();$('riverwalk').inert=false;paintMap();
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
let detailKey='',workChoice='';
function workQuote(t,u,offer){
 const n=office().h[t]?.n||0;
 if(workChoice==='finish'&&offer)return priceBtn('finish:'+t,'精装',offer.cost,'整批 '+gain(offer.gain),'green');
 if(!Number.isFinite(u.need))return act('close','已满级','plain');
 if(n>=u.need)return priceBtn('renovate:'+t,'翻新',u.cost,'整批 '+gain(u.gain),'green');
 return act('renovate:'+t,'<b>'+ico('lock',16)+'翻新</b><small>还需 '+(u.need-n)+' 套</small>','plain pay short',true)
}
function detailSignature(t){
 const c=city(),h=office().h[t];
 return [c,t,h?.n,h?.lv,h?.finish,E.boost(s,c,t),E.income(s,c,t)].join(':')
}
// Refresh the comparison without replacing either purchase button.
function previewOffer(i){
 const el=$('forecast');
 if(!el||el.querySelector('button:active'))return;
 let goal=F.target(E,s);
 if(goal?.t===i&&goal.ms===0){
  const next=F.forOrder(E,s,i),via=F.offer(E,s,next,i);
  if(via&&(via.from||via.to))goal=next
 }
 let html='';
 if(goal&&Number.isFinite(goal.ms)){
  const title=nameOf(goal.t),eta=F.time(goal.ms);
  if(i===goal.t){
   const fast=F.best(E,s,goal);
   const end=city()===s.frontier?(city()===5?'六城圆满':'可重生前往'+E.cities[city()+1]):'集齐本城房型';
   const sub=E.types(s,city())===9?'买下后'+end:'';
   html='<div><b>'+title+'</b><strong>'+eta+'</strong></div>'+
    (sub?'<small>'+sub+'</small>':'')+
    (fast?act('house:'+fast.i,'先买一套'+nameOf(fast.i)+'，预计快'+F.duration(fast.seconds)+ico('next',15),'shortcut'):'')+
    (goal.ms?'<small>按当前租金估算，未扣除后续支出。</small>':'')
  }else{
   const q=F.offer(E,s,goal,i,1);
   if(q&&(q.from||q.to)){
    const fast=q.seconds>0,slow=q.seconds<0;
    const heading=fast?'预计提前':slow?'预计多等':'用时相近';
    const when=v=>v?F.duration(v):'现在可买';
    html='<div><b>买到'+title+'</b><strong class="'+(slow?'slower':'')+'">'+heading+(q.seconds?F.duration(Math.abs(q.seconds)):'')+'</strong></div>'+
     '<div class="paths"><span>直接等 <b>'+when(q.from)+'</b></span><span>先买一套 <b>'+when(q.to)+'</b></span></div>'+
     '<small>按普通房契估算'+(goal.seasonMs?'，已计旺季剩余时间':'')+'，不含后续支出。</small>'
   }else if(!q&&goal.ms>0&&i<goal.t){
    html='<div><b>买到'+title+'</b><strong>'+eta+'</strong></div><small>现金够买这套时，可对比两种买法。</small>'
   }
  }
 }
 el.hidden=!html;
 if(el._content!==html){el._content=html;el.innerHTML=html}
}
function houseDetail(t,slot=-1){
 const same=page==='house'&&arg===t;
 const scroll=same?$('dialog').querySelector('.content').scrollTop:0;
 arg=t;mapSlot=slot;detailKey=detailSignature(t);
 const c=city(),h=office().h[t],u=E.upgrade(s,c,t),n=h?.n||0,keep=carried(c,t);
 const info='<div class="rentPair"><div><small>持有数量</small><b>'+fmt(n+(keep?1:0))+' 套</b></div><div><small>每秒租金</small><b>'+moneyPrecise(E.income(s,c,t))+'</b></div></div>';
 const origin=keep?'<div class="carried"><div><b>★ 重生带入 1 套</b><b>'+moneyPrecise(E.carriedRent(s,t))+'/秒</b></div>'+
  '<small>来自'+E.cities[keep.c||0]+'的'+nameOf(t,keep.c||0)+' · '+E.qual[keep.q]+'房契</small>'+
  '<small>本轮买入 '+amountLabel(n)+'，开城、翻新只算本轮买入。</small></div>':'';
 const best=h?'<details class="propertyExtra"><summary>最佳房契 · '+E.qual[h.top.q]+' ×'+h.top.power+'</summary>'+card({...h.top,c})+'</details>':'';
 const inside=Interiors.html(c,t,h?.lv||0,h?.finish||0);
 const offer=E.finishOffer(s,c,t),both=offer&&n>=u.need;
 // Match the action shown in the list. Background purchases must not flip a selected quote.
 if(!same||!both)workChoice=offer&&n<u.need?'finish':'renovate';
 const choose=(id,icon,label,stage)=>act('chooseWork:'+id,ico(icon,19)+label+' Lv.'+stage,'',false,
   'data-work="'+id+'" aria-pressed="'+(workChoice===id)+'"');
 const choices=both?'<div class="workTabs" role="group" aria-label="选择升级方式">'+
  choose('renovate','hammer','翻新',h.lv+1)+choose('finish','spark','精装',offer.stage)+'</div>':'';
 const progress=!Number.isFinite(u.need)?'<div class="levelLine">翻新已满级</div>':'<div class="levelLine">'+ico('hammer',21)+'翻新 Lv.'+(h?.lv||0)+track(n,u.need)+'<span>'+fmt(n)+' / '+fmt(u.need)+'</span></div>';
 const find=priceBtn('buy:'+t+':1','买房',E.price(s,c,t),'租金 '+gain(E.marginal(s,c,t))+' 起');
 const mark=E.modern(s)&&E.milestone(n);
 const seconds=E.price(s,c,t)/E.marginal(s,c,t);
 const reward='<div class="returnInfo"><div><small>城市收益</small><b>×'+(E.yields[c]/100)+'</b></div><div><small>下套预计回本</small><b>约 '+span(Math.ceil(seconds))+'</b></div></div>'+
 (E.seasonFactor(s)>1?'<small>按当前旺季租金估算</small>':'')+
 (mark?'<div class="bulkLine">再买 '+(mark[0]-n)+' 套可翻新</div>':'');
 panel('house',E.cities[c]+' · '+nameOf(t),inside+'<section id="forecast" hidden></section>'+info+origin+reward+progress+best,choices+find+workQuote(t,u,offer),'property');
 previewOffer(t);
 Interiors.mount($('dialog'));
 $('dialog').querySelector('.content').scrollTop=scroll
}
let cityState;
const gateState=()=>[nextCity(),!!E.opening(s)?.ready].join('/');
const gateChanged=()=>gateState()!==cityState;
function cities(){
 if(first('cities'))s.seen.push('cities');
 cityState=gateState();
 panel('cities','切换城市',cityRows());refresh()
}
// Start only inside a trusted gesture. Reuse one media element through
// panel changes, nightfall and new runs. Respect an old muted save.
const musicLevel=()=>s.musicLevel??((s.music??s.sound)?51:0);
const fxLevel=()=>s.fxLevel??(s.sound?70:0);
let tapped=false;
function score(){
 const track=$('score');
 if(!s||adClaim||!tapped||!playing()||document.hidden||!musicLevel()){track.pause();return}
 track.volume=musicLevel()/100;
 if(track.paused){
  track.play().catch(()=>{tapped=false})
 }
}
function unlockScore(e){
 if(!e.isTrusted||tapped||!playing())return;
 tapped=true;score()
}
document.addEventListener('click',unlockScore);
document.addEventListener('keydown',unlockScore);
document.addEventListener('visibilitychange',score);
window.addEventListener('pagehide',()=>$('score').pause());
function volumeSlider(key,title,value){
 return '<label class="volume"><span>'+title+'</span><input type="range" aria-label="'+title+'" min="0" max="100" data-volume="'+key+'" value="'+value+'"><output>'+value+'%</output></label>'
}
$('dialog').addEventListener('input',e=>{
 const key=e.target.dataset.volume;
 if(!['musicLevel','fxLevel'].includes(key)||page!=='settings'||!current())return;
 s.musicLevel=musicLevel();s.fxLevel=fxLevel();s[key]=e.target.valueAsNumber;
 s.sound=s.fxLevel>0;s.music=s.musicLevel>0;
 e.target.nextElementSibling.textContent=s[key]+'%';
 score();save()
});
$('dialog').addEventListener('change',e=>{if(e.target.dataset.volume==='fxLevel')tone()});
const cloud=RentCloud.connect(host,E.valid,{storage:cloudStore});
const welcome=makeWelcome({$,host,rights,cloud,bridge,profile,autoEnabled:()=>autoCloud?.enabled});
function applied(previous,notice){
 if(!rights.can('cloud'))cloudView=null;
 if(rights.can('cloud')&&!previous.cloud&&autoCloud&&!autoCloud.enabled){
  try{autoCloud.toggle(true)}catch{notice='自动备份未能开启，请检查本机存储'}
 }
 if(!rights.can('avatar'))profile.clearIdentity();
 return notice
}
function manage(target='',board=0){
 welcome.show(false,(previous,notice)=>{
  notice=applied(previous,notice);
  if(!current())return;
  if(page==='settings')settings();
  else if(page==='boards'&&rights.agreed)rankDialog(board);
  else if(page==='profile')profile.route('home');
  else if(page)close();
  toast(notice||(rights.agreed?'已保存授权选择':'已切换为本机模式'),notice?3500:1800);
  syncBackground()
 },target)
}
addEventListener('storage',e=>{
 if(e.key!==null&&e.key!==rights.key)return;
 profile.clearIdentity();cloudView=null;
 rights.reload().then(()=>{
  if(!current())return;
  if(['cloud','boards','profile'].includes(page))close();
  if(page==='settings')settings();
  profile.identity()
 })
});
const localProgress=()=>({state:s,book:readWalkBook(key+'_walk_1',s.seals)});
const autoLabels={waiting:'等待自动备份',saving:'正在自动备份…',saved:'自动备份已开启',retry:'同步失败，将自动重试',conflict:'请先选择本机或云端进度',off:'自动备份已关闭'};
function statusText(){
 if(!rights.can('cloud'))return '未开启 · 仅本机存档';
 const at=autoCloud.last,when=at?' · 上次同步 '+new Date(at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}):'';
 return autoLabels[autoCloud.status]+when
}
const autoCloud=cloud&&RentCloud.automatic(cloud,cloudStore,{onChange:status=>{
 if($('syncStatus'))$('syncStatus').textContent=statusText();
 if(status==='conflict')toast('云端进度有变化，请到设置查看云存档',4200)
}});
const cloudBlocked=()=>rights.can('cloud')&&autoCloud?.blocked;
async function syncBackground(){
 if(!rights.agreed||welcome.active)return;
 if(hostHidden||document.hidden||!current()||!saveOK||adClaim)return;
 const owner=s;
 const live=()=>s===owner&&current()&&!hostHidden&&!document.hidden&&saveOK&&page!=='cloud'&&!welcome.active&&!adClaim;
 const cloudLive=()=>rights.can('cloud')&&live();
 if(autoCloud&&cloudLive())await autoCloud.tick(localProgress,cloudLive);
 if(live()&&!cloudBlocked())profile.send();
 if(live()&&rankOpted()&&!cloudBlocked())bridge.publish(exactScores(),false).catch(()=>{})
}
let cloudView=null;
function beforeRestore(){
 try{return RentCloud.decode(cloudStore.getItem(key+':beforeRestore'),E.valid)}catch{return null}
}
function progressRow(title,state){
 const date=new Date(state.stamp),two=n=>String(n).padStart(2,'0');
 const at=date.getFullYear()+'/'+two(date.getMonth()+1)+'/'+two(date.getDate())+' '+two(date.getHours())+':'+two(date.getMinutes());
 return '<div class="archiveRow"><div><b>'+title+'</b><time>'+at+'</time></div>'+
  '<span>'+E.cities[state.city]+' · 第 '+(state.runs+1)+' 轮 · 累计 '+fmt(state.lifetime)+' 套</span></div>'
}
function showCloud(mode='',note=''){
 const remote=cloudView?.state,backup=beforeRestore(),undo=mode==='undo';
 const row=undo?backup?.state:remote;
 const confirm=mode==='put'?(remote?'覆盖云端存档？':'备份到云端？'):undo?'找回上次本机进度？':'恢复到本机？';
 const message=mode==='put'?'将经营进度和风物册标记保存到当前 TapTap 账号。照片只留在本机。':
  mode?'将替换当前进度，原进度会在本机保留一份。':
  autoCloud.status==='conflict'?'自动备份已暂停。恢复云端进度，或确认用本机进度覆盖云端。':
  autoCloud.enabled?'经营时约每分钟备份一次。照片只留在本机。':'仅在点击备份时上传。';
 const rowHTML=progressRow('本机',s)+(row?progressRow(undo?'上次本机':'云端',row):cloudView?'<p>云端还没有存档</p>':'');
 const buttons=mode?act('cloud:back','取消','plain')+act('cloud:yes',mode==='put'?'确认备份':'确认恢复','green'):
  !cloudView?act('cloud:refresh','重试','green'):
  (remote?act('cloud:get','恢复到本机','plain'):'')+act('cloud:put','备份到云端','green');
 panel('cloud',mode?confirm:'云存档',rowHTML+'<p class="archiveHint" role="status">'+(note||message)+'</p>'+
  (!mode?stat('自动备份',act('cloud:switch',autoCloud.enabled?'已开启':'已关闭',autoCloud.enabled?'green':'plain')):'')+
  (!mode&&backup?act('cloud:undo','找回上次本机进度','plain archiveUndo'):''),buttons);
 $('dialog').dataset.operation=mode
}
async function cloudAction(x){
 if(!cloud||!['settings','cloud'].includes(page))return;
 if(!rights.can('cloud')){manage('cloud');return}
 if(x==='switch'){
  try{autoCloud.toggle(!autoCloud.enabled);showCloud()}catch{toast('未能保存设置')}
  return
 }
 if(x==='back'){showCloud();return}
 if(['put','get','undo'].includes(x)){
  if(x==='undo'?beforeRestore():cloudView&&(x==='put'||cloudView.state))showCloud(x);
  return
 }
 const op=x==='yes'?$('dialog').dataset.operation:'';
 if(x!=='refresh'&&!['put','get','undo'].includes(op))return;
 const view=cloudView,origin=s;
 cloudView=null;
 panel('cloud','云存档','<p id="archiveWait" role="status">'+(op==='put'?'正在备份…':op?'正在恢复…':'正在读取云存档…')+'</p>');
 const marker=$('archiveWait'),live=()=>rights.can('cloud')&&marker.isConnected&&s===origin&&!document.hidden&&current();
 let uploaded=false;
 try{
  if(op){
   if(!live()||!save())throw Error();
   if(op==='put'){
    const local=localProgress(),snapshot={...local.state};
    const written=await cloud.upload(view.slot,snapshot,local.book,live);
    if(live())autoCloud.remember(written,snapshot);
    uploaded=true
   }else{
    if(op==='get')await cloud.verify(view.slot);
    if(!live())return;
    const incoming=op==='undo'?beforeRestore():view;
    s=RentCloud.replace({storage:cloudStore,key,current:localProgress(),incoming,valid:E.valid,write:save});
    if(op==='get')autoCloud.remember(view.slot,s);else autoCloud.pause();
    close();tab='houses';mode=1;priority=0;streak=0;lastBuy=-Infinity;
    mapEvent=null;setFolded(false,false);
    settleOnLoad();redraw(true);score();if(s.gift)away();
    toast('已恢复本机进度');return
   }
  }
  if(!live())return;
  const next=await cloud.inspect();
  if(!live())return;
  cloudView=next;
  showCloud('',uploaded?'已备份到 TapTap 云端':'')
 }catch(err){
  if(!live())return;
  if(['invalid','conflict'].includes(err?.code))autoCloud.pause();
  const errors={rate:'每分钟可备份一次，请稍后重试。',conflict:'云存档已变化，请重新读取后再确认。',invalid:'存档格式异常，已停止同步。',busy:'正在同步，请稍后重试。',timeout:'等待超时，请重新读取云存档。'};
  showCloud('',uploaded?'已上传，请重新读取云端进度。':errors[err?.code]||(op&&op!=='put'?'恢复失败，请检查网络与本机空间。':'同步失败，本机进度不受影响。'))
 }
}
function settings(){
 panel('settings','设置',volumeSlider('fxLevel','音效',fxLevel())+volumeSlider('musicLevel','背景音乐',musicLevel())+
  stat('动态特效',act('quiet',s.quiet?'已关闭':'已开启',s.quiet?'plain':'green'))+
  act('tips',ico('home',25)+'<span>房东小贴士<small>买房、加租、重生和中介</small></span>'+ico('next',18),'tapRank')+
  act('privacy',ico('lock',25)+'<span>隐私与授权<small>查看协议和管理选择</small></span>'+ico('next',18),'tapRank')+
  (bridge.world?rankButton():'')+
  (cloud?act('cloud:refresh',ico('home',25)+'<span>云存档<small id="syncStatus">'+statusText()+'</small></span>'+ico('next',18),'tapRank'):'')+
  '<div class="studioCredit"><div><b>小猴爱玩工作室</b><small>收租街 · v__STREET_VERSION__ · '+(saveOK?'本机自动存档':'存档不可用')+'</small></div></div>',
  act('close','继续经营','green'));
 $('dialog').querySelector('.studioCredit').prepend($('studioMark').content.cloneNode(true))
}
function settleOnLoad(){
 Garage.credit(s);
 const returning=!!s.honors;
 E.settle(s,Date.now());
 const refund=E.retire(s);
 if(refund){
  if(s.gift)s.gift.principal=refund;
  else toast('未售房款已退回 '+money(refund),4200)
 }
 // Pay old album entries after offline rent, together with their receipt.
 const r=E.redeemSeals(s,readWalkBook(key+'_walk_1',s.seals).marks);
 if(r){
  if(s.gift)s.gift.sealCash=r.amount;
  else toast('金印红包 +'+money(r.amount)+' · 全城房租 +'+E.sealCount(s)+'%',4000)
 }
 const unlocked=E.honors.refresh(s,E);
 profile.changed([],true);
 if(returning&&unlocked.length)profile.changed(unlocked);
 resetTips();
 effects();save()
}
const rankNames=['总收益榜','秒租榜','广告观看榜','汽车榜'];
const rules=['历轮累计租金，重生后保留。','历史最高秒租，不含旺季临时加成。','完整看完并领取奖励的次数。','同款只计一次，回收保留分数。'];
const scores=()=>[E.totalIncome(s),E.peakRate(s),s.adViews||0,Garage.score(s)];
const exactScores=()=>[E.dec(BigInt(s.book.prior)+BigInt(s.book.earned)),E.dec(BigInt(s.book.peak)>E.normalX(s)?BigInt(s.book.peak):E.normalX(s)),s.adViews||0,...(bridge.carBoard?[Garage.score(s)]:[])];
function rankValue(i,n){
 if(i===3)return n+' 分';
 if(i===2)return fmt(n)+' 次';
 // Beyond the last compact unit, leave room for the name and title.
 const amount=n>=1e28?'¥'+n.toExponential(2).replace('e+','e'):i===1?moneyPrecise(n):money(Math.floor(n));
 return amount+(i===1?'/秒':'')
}
const rankOpted=()=>bridge.world&&rights.can('rank');
function rankLabel(){return bridge.world?'总收益 · 秒租 · 广告观看'+(bridge.carBoard?' · 汽车':''):s.lifetime?'提交 '+fmt(s.lifetime)+' 套并看榜':'查看全服排行'}
function rankButton(){
 if(!bridge.hasRank)return '';
 return act('ranking',ico('crown',29)+'<span>'+(bridge.world?'全服排行榜':'累计购房榜')+'<small id="submitCount">'+rankLabel()+'</small></span>'+ico('next',19),'tapRank')
}
function rankIdentity(el,entry,me){
 const info=me&&profile.display(),face=el.querySelector('.rankFace');
 const name=entry?.name||info?.name||'小房东',url=entry?.avatar||info?.url;
 el.querySelector('bdi').textContent=name;
 if(!me)face.textContent=Array.from(name)[0]||'房';
 if(url&&!face.querySelector('img')){
  const img=new Image();
  img.alt='';img.referrerPolicy='no-referrer';img.decoding='async';img.loading=me||entry?.rank<=8?'eager':'lazy';
  img.onerror=()=>img.remove();
  img.onload=()=>img.classList.add('loaded');
  face.append(img);img.src=url
 }
}
function rankTitle(el,item){
 if(!item)return;
 const label=el.querySelector('.rankTitle');
 label.classList.add('r'+item.rank);
 // Only game catalog entries supply the icon and caption.
 label.innerHTML=honorPin(item,18)+'<span>'+item.title+'</span>'
}
function localCarRanks(){
 const rows=Garage.found(s).map(id=>Garage.catalog[id]).sort((a,b)=>b.points-a.points||a.id-b.id);
 if(!rows.length)return '<p>还没有点亮的车。首抽必得史诗。</p>';
 let place=0;
 return '<ol aria-label="我的藏车分排名">'+rows.map((a,n)=>{
  if(!n||a.points!==rows[n-1].points)place=n+1;
  return '<li data-rank="'+place+'"><b>'+place+'</b><span class="carThumb">'+Motor.art(a.id,0,true)+'</span>'+
   '<span class="rankInfo">'+a.name+'<span class="rankTitle">'+a.tier+' · '+(s.garage.active===a.id?'出车中':Garage.copies(s,a.id)?Motor.kind(a.id):'已回收')+'</span></span>'+
   '<strong>+'+a.points+' 分</strong></li>'
 }).join('')+'</ol>'
}
function rankDialog(i,fromGarage=false){
 const local=i===3&&(!bridge.carBoard||!rights.agreed);
 if(!local&&!rights.agreed){manage('rank',i);return}
 const active=rankOpted(),worn=E.honors.byId.get(s.honors.wear);
 const tabs=bridge.world&&rights.agreed?'<div class="boardTabs">'+rankNames.map((title,n)=>act('board:'+n,title,n===i?'green':'plain',false,'aria-pressed="'+(i===n)+'"')).join('')+'</div>':'';
 const identity='<span class="rankInfo"><bdi></bdi><span class="rankTitle"></span></span>';
 const hint=local?'首车 +10 分 · 同款只计一次':rules[i];
 const foot=local?(bridge.carBoard?act('shareRank:3','查看全服汽车榜','green'):''):
  act('board:'+i,'刷新','plain')+act('shareRank:'+i,active?'管理上榜':'参与排名',active?'plain':'green');
 panel('boards',local?'汽车榜 · 本机收藏':'全服排行榜',tabs+'<div class="myResult">'+
  '<div id="rankSelf"><span class="rankFace" aria-hidden="true">'+art(s.honors.face,0,'a')+'</span>'+identity+
  '<span class="rankTotal"><b id="myRank">'+(local?'已点亮 '+Garage.count(s)+' / 120 款':'我的成绩')+'</b>'+
  '<strong id="myValue">'+(local?Garage.score(s)+' / '+Garage.maxScore+' 分':rankValue(i,scores()[i]))+'</strong></span></div>'+
  '<small>'+hint+'</small></div><div id="rankingList" role="status">'+(local?localCarRanks():'正在读取全服成绩…')+'</div>',
  foot,'worldRanks'+(local?' localCars':''));
 if(fromGarage)garage.addBack();
 const own=$('rankSelf'),box=$('rankingList'),isLive=()=>box.isConnected&&page==='boards'&&current()&&!document.hidden;
 rankIdentity(own,null,true);rankTitle(own,worn);
 if(local)return;
 const render=async()=>{
  const canShare=active&&!cloudBlocked()&&save();
  const ok=canShare&&await bridge.publish(exactScores(),true);
  if(!isLive())return;
  const {rows,mine}=await bridge.standings(i);
  if(!isLive())return;
  $('myRank').textContent=mine?'我 · 第 '+mine.rank+' 名':active?'未上榜':'本机成绩';
  if(mine){
   $('myValue').textContent=rankValue(i,mine.value);
   rankIdentity(own,mine,true)
  }
  box.replaceChildren();
  if(active&&!ok){
   const note=document.createElement('p');note.textContent=cloudBlocked()?'请先到云存档确认进度':'成绩未同步，请稍后刷新';box.append(note)
  }
  if(!rows.length){
   const empty=document.createElement('p');empty.textContent='还没有人上榜';box.append(empty)
  }
  const list=document.createElement('ol');
  for(const entry of rows){
   const li=document.createElement('li');
   li.innerHTML='<b></b><span aria-hidden="true" class="rankFace">'+(entry.me?art(s.honors.face,0,'a'):'')+'</span>'+identity+'<strong></strong>';
   li.dataset.rank=entry.rank;
   li.querySelector('b').textContent=entry.rank;
   li.querySelector('strong').textContent=rankValue(i,entry.value);
   rankIdentity(li,entry,entry.me);
   // Only this device's save knows its equipped title. Never infer one from a score.
   if(entry.me){
    li.className='rankMe';
    li.setAttribute('aria-current','true');
    rankTitle(li,worn)
   }
   list.append(li)
  }
  box.append(list);models(list);
 };
 render().catch(()=>{
  if(!isLive())return;
  if(i!==3){box.textContent='暂时无法读取榜单，请稍后刷新';return}
  $('myRank').textContent='本机藏车分';
  box.innerHTML='<p>全服汽车榜暂不可用，以下是本机藏车排名。</p>'+localCarRanks();
  models(box)
 })
}
function rankAction(k,i){
 if(!bridge.world||page!=='boards'||!Number.isInteger(i)||i<0||i>=rankNames.length)return;
 if(k==='shareRank'){if(i!==3||bridge.carBoard)manage('rank',i);return}
 rankDialog(i,!!$('dialog').querySelector('.garageBack'))
}
function ledger(){
 const lines=s.offices.map((o,i)=>'<div data-line="'+i+'" class="ledgerLine">'+art(0,i)+'<div>'+E.cities[i]+'<small>'+holdings(i)+'</small></div><b>'+moneyPrecise(E.local(s,i))+'/秒</b></div>').join('');
 const stats=statList([['可用资金','<span id="available">'+exact(s.money)+'</span>'],['每秒租金','<span id="liveRate">'+moneyPrecise(E.rate(s))+'/秒</span>'],['本轮收租','<span id="openGoal">'+exact(s.earned)+'</span>'],['持有房产','<span id="unitsNow">'+amountLabel(E.portfolio(s).total)+'</span>'],['中介买房','<span id="automaticNow">'+fmt(s.automatic)+' 套</span>'],['本轮时长','<span id="elapsed">'+span(s.time)+'</span>']]);
 const seals=E.sealCount(s);
 const stamps=seals?stat('金印 '+seals+' 枚','全城房租 +'+seals+'%')+stat('金印红包累计','+'+money(E.sum(s.seals))):'';
 const rank=rankButton();
 panel('ledger','收租账本',rank+stats+stamps+lines+
  '<details class="exactLedger"><summary>查看精确金额</summary><small>可用现金</small><div id="fineCash">'+E.dec(E.cash(s))+'</div><small>每秒租金</small><div id="fineRate">'+E.dec(E.rateX(s))+'</div></details>',
  act('close','继续收租','green'),'accountBook')
}

function odds(){
 panel('odds','房源概率',E.odds(s).map((x,i)=>stat(E.qual[i],x/100+'%')).join('')+'<p>首套为普通。之后每套都有机会遇到传世房产。</p>'+stat('最多再买 · 至少稀有',Math.max(1,(s.skills[1]>=3?15:30)-s.dry)+' 套')+stat('最多再买 · 必出传世',220-s.myth+' 套')+'<small>手动和中介共用保底。表中为当前基础概率。</small>',act('close','知道了','green'))
}
function away(){
 const g=s.gift;if(!g)return;
 const stamps=g.sealCash>0&&E.sealCount(s)?stat('金印红包已到账','+'+money(g.sealCash))+stat('全城房租','永久 +'+E.sealCount(s)+'%'):'';
 panel('away','欢迎回来','<div class="reward offlineGift">'+ico('gift',80)+'<b>离开 '+span(g.away)+'</b><strong>+'+receiptAmount(g.amount)+'</strong></div>'+stamps+stat('离线收租',receiptAmount(g.gross))+(g.honorCash?stat(g.hasCarBonus?'其中称号与跑车奖励':'其中称号奖励',receiptLabel(g.honorCash)):'')+(!g.cost&&!g.orders?'<small>离线期间，中介和自动化已暂停。</small>':'')+(g.cost>.01?stat('托管支出',exact(g.cost)):'')+(g.orders?stat('中介新买',g.orders+' 套'):'')+stat(g.seconds>E.offlineLimit?'原账单时长':'离线最多 '+E.offlineLimit/60+' 分钟',span(g.seconds))+(g.principal?stat('已退回未售房款',exact(g.principal)):''),
 awayOptions(g))
}
function awayOptions(g){
 const normal=act('take',g.amount?'直接领 '+receiptLabel(g.amount):'收下报告','gold');
 if(!rights.agreed||!bridge.hasAd||!RentTap.eligible(s)||g.seconds>E.offlineLimit||!saveOK)return normal;
 const play='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="5"/><path fill="currentColor" stroke="none" d="M10 8v8l6-4z"/></svg>';
 return '<div class="tapOffer">'+normal+act('double',play+(adClaim?'等待视频结果':'看完广告领双倍 '+receiptLabel(g.amount*2)),'video',!!adClaim)+'</div>'
}
function finishAd(){
 const claim=adClaim;
 if(!claim?.result||!current()||document.hidden||hostHidden)return;
 adClaim=null;score();
 if(claim.kind){finishReward(claim);return}
 if(s.gift!==claim.gift){
  if(page==='away'&&s.gift)away();
  toast('离线报告已更新');return
 }
 if(claim.result!=='complete'){
  if(page==='away')away();
  toast(claim.result==='skipped'?'视频未看完，可领原额':'广告暂不可用，可领原额');return
 }
 // The native player may have generated more offline rent. Only double the
 // amount offered before playback, settling any new rent at its normal rate.
 const oldHonors={...s.honors,got:s.honors.got.slice()},before=E.cash(s),views=s.adViews||0,receipt=E.collectVideo(s,claim.gift,claim.amount,claim.value);
 if(!receipt||!save()){
  s.honors=oldHonors;E.post(s,before);s.adViews=views;s.gift=claim.gift;
  if(page==='away')away();
  toast('未能保存，原租金已保留');return
 }
 if(page==='away')close();
 const milestone=views+1===E.viewGoal;
 const note=milestone?' · '+bonusSeat():views+1<E.viewGoal?' · 视频 '+(views+1)+'/'+E.viewGoal:'';
 redraw();tone(1);toast('双倍到账 +'+receiptLabel(receipt.total)+note,3200)
}
async function doubleRent(){
 if(!rights.agreed||adClaim||page!=='away'||!bridge.hasAd||!RentTap.eligible(s)||s.gift.seconds>E.offlineLimit||!save())return;
 const claim=adClaim={gift:s.gift,amount:s.gift.amount,value:s.gift.value};
 score();away();
 claim.result=await bridge.watch();
 if(claim===adClaim)finishAd()
}
function seasonOffer(){
 if(!E.seasonReady(s)||adClaim)return;
 const tap=RentChannel.h5;
 const body='<div class="seasonIntro">'+ico('coin',44)+'<div><b>全部房租 ×2</b><small>持续 '+E.seasonSeconds/60+' 分钟，新买的房也翻倍</small></div></div>'+
  '<p>切到后台暂停计时，离线按原价收租。每座城市买齐 5 种房型后，每 '+E.seasonInterval/60+' 分钟可开启一次。</p>'+
  (tap?'':'<p>请在 TapTap 版观看广告开启旺季。</p>');
 panel('season',E.cities[city()]+' · 城市旺季',body,tap?act('startSeason',film+'看广告开启旺季','gold runSeason'):act('close','知道了','green'))
}
async function watchReward(kind){
 const c=city(),seat=kind==='seat',keys=kind==='keys',refresh=kind==='refreshKeys';
 const demo=refresh&&!RentChannel.h5&&RentChannel.jobPreview;
 const ticket=refresh?Garage.jobState(s):null;
 if(adClaim||document.hidden||hostHidden||!current())return;
 if(refresh?(page!=='garageKeys'||!ticket.canAdRefresh||!(RentChannel.h5||demo)):keys?(page!=='garageKeys'||!RentChannel.h5||!Garage.dailyState(s).left):seat?(page||tab!=='agents'||!E.agentOpen(s)||s.adViews>=E.viewGoal):(page!=='season'||!E.seasonReady(s)))return;
 if(!RentChannel.h5&&!demo){
  panel('seat','额外中介席位','<p>在 TapTap 版累计看完 '+E.viewGoal+' 次广告，永久增加 1 个全公司席位。旺季和离线双倍也计入进度。</p>',act('close','知道了','green'));return
 }
 if(!demo&&!rights.agreed){close();manage();return}
 if(!demo&&!bridge.hasAd){toast('广告暂不可用，请稍后再试');return}
 if(!save()){toast('请先恢复存档，再看广告');return}
 const claim=adClaim={kind,c,owner:s,ticket,demo:!!demo};
 const btn=document.querySelector(refresh?'[data-act="car:refresh"]':keys?'[data-act="car:ad"]':seat?'[data-act="seat"]':'[data-act="startSeason"]');
 if(btn){btn.disabled=true;btn.textContent='加载中'}
 score();seasonHeader(c);
 try{claim.result=await (demo?demo.play():bridge.watch())}catch{claim.result='unavailable'}
 if(adClaim===claim)finishAd()
}
function finishReward({kind,c,owner,result,ticket,demo}){
 const refresh=kind==='refreshKeys';
 if(s!==owner||(!demo&&!rights.agreed)||c!==city()){
  if(page==='garageKeys')garage.keys();
  redraw();toast('进度已切换，未计入本次奖励');return
 }
 if(result!=='complete'){
  if(page==='season')seasonOffer();
  if(page==='garageKeys')garage.keys();
  redraw();toast(result==='skipped'?'未看完，进度不变':'广告暂不可用，请稍后再试');return
 }
 // Close out the previous interval before starting a foreground bonus.
 E.settle(s,Date.now(),false);
 const views=s.adViews||0,previous=s.season,oldGarage=kind==='keys'||refresh?{...s.garage}:null;
 const awarded=demo?Garage.refreshJobs(s,ticket,Date.now(),'ad'):E.videoReward(s,kind,c,ticket);
 if(!awarded||!save()){
  s.adViews=views;if(oldGarage)s.garage=oldGarage;if(previous)s.season=previous;else delete s.season;
  if(page==='season')seasonOffer();
  if(page==='garageKeys')garage.keys();
  redraw();toast(refresh&&!awarded?'任务已更新，本次未扣刷新次数':'奖励未能保存，请稍后再试');return
 }
 const seat=!demo&&views+1===E.viewGoal;
 const receipt=refresh?'第 '+(ticket.round+2)+' 轮开启 · 共 '+ticket.nextTotal+' 把'+(seat?' · 中介席位 +1':''):'';
 if(refresh&&page==='garageKeys')garage.keys(0,receipt);
 else if(kind==='keys'&&page==='garageKeys')garage.home();
 else if(page==='season'||page==='garageKeys')close();
 redraw();tone(1);
 const label=seat?bonusSeat():'中介席位 · '+(views+1)+' / '+E.viewGoal;
 if(kind==='season'){
  Rewards.play('open',$('season'),0,1,0,$('rate'));
  toast('双倍租金 '+E.seasonSeconds/60+' 分钟'+(seat?' · 中介席位 +1':''),2200)
 }else if(refresh){if(page!=='garageKeys')toast(receipt,2400)}
 else if(kind==='keys')toast('钥匙 +3'+(seat?' · 中介席位 +1':''),2200);else toast(label,2300)
}
function action(cmd,shown,source){
 if(!current()||showCityActive())return;
 const [k,x,y]=cmd.split(':'),i=+x,j=+y,c=city(),o=office();
 if(adClaim?.kind&&k!=='close'){
  if(adClaim.kind==='seat'&&k!=='seat'&&bridge.cancelLoad()){adClaim=null;score();redraw()}
  else return
 }
 if(sync(true,k==='rebirth'))return;
 // Check the actual price again after settling brokers and technology.
 if(shown!=null){
  const costs={quick:()=>E.price(s,c,0),start:()=>E.price(s,c,0),finish:()=>E.finishOffer(s,c,i)?.cost,buy:()=>E.quote(s,c,i,j),promote:()=>E.promotionCost(c,o.team[i],s),hire:()=>E.hireCost(s,c),renovate:()=>E.upgrade(s,c,i).cost};
  if(costs[k]?.()!==+shown){
   if(page==='house')houseDetail(i,mapSlot);else if(page==='cities')cities();else redraw();
   toast('报价已更新，请重新确认');return
  }
 }
 if(k==='privacy'&&page==='settings'){manage();return}
 if(k==='rentTitle'){if(E.applyTitle(s)){save();close();redraw();toast('称号加租已生效')}return}
 if(k==='honor'){profile.route(x,y);return}
 if(k==='car'){garage.route(x,j,source);return}
 if(k==='cloud'){cloudAction(x);return}
 if(k==='season'&&!page){seasonOffer();return}
 if(k==='seat'||k==='startSeason'){watchReward(k==='seat'?'seat':'season');return}
 if(k==='double'){doubleRent();return}
 if(['board','shareRank'].includes(k)){rankAction(k,i);return}
 if(k==='ranking'){
  if(bridge.world&&['ledger','settings',''].includes(page)){rankDialog(0);return}
  if(!rights.can('rank')){manage('rank');return}
  const count=RentTap.units(s);
  if(page==='ledger'&&bridge.hasRank&&count!==null&&save()){
   source.disabled=true;
   bridge.showBoard(count,toast).finally(()=>{source.disabled=false})
  }
  return
 }
 if(k==='take')cancelOffer();
 if(k==='close'){close();return}
 if(k==='shelf'&&pages().includes(i)){albumCity=i;redraw(true);return}
 if(k==='tab'){if(!['houses','agents','album','talents'].includes(x))return;hideTip();if(page)close();const hint=gateHint(x);if(hint){toast(hint);return}setFolded(false,false);tab=x;if(tab==='album')albumCity=c;if(first(x))s.seen.push(x);redraw(true);save();return}
 if(k==='qty'){mode=i;redraw();return}
 if(k==='starter'){
  if(!s.starter||!current()||hostHidden||adClaim)return;
  const first=E.claimStarter(s);if(!first)return;
  s.stamp=Date.now();tab='houses';mode=1;setFolded(false,false);close();
  mapEvent={kind:'build',t:0,gain:first.gain,priority:true,quality:first.best.q,volume:1};
  tone(1);save();redraw(true);toast(E.label(s.city,0)+'已出租 · '+gain(first.gain));return
 }
 if(k==='start'){setFolded(false,false);if(!E.owned(s)){tab='houses';redraw(true);purchase(0,1,false)}return}
 if(k==='quick'){if(!E.owned(s)||E.owned(s)>=3)return;setFolded(false,false);tab='houses';purchase(0,1,false);return}
 if(k==='chooseWork'){
  if(page!=='house'||!['renovate','finish'].includes(x))return;
  const foot=$('dialog').querySelector('.foot');
  if(!foot.contains(source))return;
  workChoice=x;
  // Only swap the quote. Keep the room, its current viewpoint, and the user's scroll position.
  for(const b of foot.querySelectorAll('[data-work]'))b.setAttribute('aria-pressed',String(b.dataset.work===x));
  foot.querySelector('.pay:last-child').outerHTML=workQuote(arg,E.upgrade(s,c,arg),E.finishOffer(s,c,arg));
  affordable();return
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
 if(k==='share'||k==='standard'){
  const standard=k==='standard';
  if(!E.assign(s,c,{reserve:standard?0:s.reserve,budget:standard?30:i,target:standard?-1:o.target,on:o.on}))return;
  toast('租金的 '+o.budget+'% 用于买房')
 }else if(k==='finish'||k==='renovate'){
  const fit=k==='finish',before=E.income(s,c,i),keysBefore=s.garage.keys,wasDone=Garage.jobState(s).complete;
  if(!(fit?E.finish(s,c,i):E.improve(s,c,i)))return;
  const after=E.income(s,c,i);if(s.garage.keys>keysBefore)jobReceipt('装修任务',s.garage.keys-keysBefore,!wasDone);
  mapEvent={kind:'renovate',t:i,slot:mapSlot,gain:after-before,priority:true};
  const msg=$('message');
  msg.textContent=(fit?'精装':'翻新')+' · 秒租 '+moneyPrecise(before)+' → '+moneyPrecise(after);
  msg.className='on workReceipt';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>msg.className='',1700)
 }
 else if(k==='hire'){if(!E.hire(s,c))return;toast('实习生已到岗')}
 else if(k==='transfer'){if(!E.transfer(s,i,j,c))return;toast('已从'+E.cities[i]+'调入'+E.cities[c])}
 else if(k==='promote'){const before=E.period(s,o.team[i]);if(!E.promote(s,c,i))return;toast(E.ranks[o.team[i]]+' · 每套 '+before+' → '+E.period(s,o.team[i])+' 秒')}
 else if(k==='working'){o.on=!o.on;toast(o.on?'开始买房':'已暂停')}
 else if(k==='visit'){
  if(!s.offices[i])return;
  s.city=i;tab='houses';mode=1
 }
 else if(k==='open'){if(!E.open(s,i))return;s.city=i;mapEvent=null;tab='houses';mode=1;toast('来到'+E.cities[i]+' · 10 种房产任选')}
 else if(k==='auto'){if(E.autoLabels[i]&&i<s.skills[3])s.auto[i]=!s.auto[i];save();redraw();return}
 else if(k==='priority'){priority=i;redraw();toast(E.trees[i][0]+'优先 · 下轮生效');return}
 else if(k==='rebirth'){
  if(tab!=='talents'||page||s.gift||source!==$('restart')||!source?.isConnected||shown!==undefined)return;
  const previousGot=s.honors.got;
  const a=E.rebirth(s,allocation());if(!a||!E.valid(a)||!save(a)){toast('重生未完成，本轮已保留');return}
  priority=0;
  s=a;profile.changed(s.honors.got.filter(id=>!previousGot.includes(id)).map(id=>E.honors.byId.get(id)));tab='houses';mode=1;clearTimeout(noticeTimer);$('message').className='';toast(''+E.cities[s.city]+'再出发 · 现金已清零'+' · 钥匙 +10')
 }
 else if(k==='take'){const a=E.collect(s);if(!a)return;const t=E.candidate(s,c),fund=RentalGoals.funding(s.money,E.price(s,c,t));
  toast('已领取 '+receiptAmount(a.amount)+' · '+nameOf(t)+(fund>=100?'可买':'已攒 '+Math.floor(fund)+'%'))}
 else if(k==='quiet'){
  s[k]=!s[k];save();score();effects();settings();return
 }
 else {
  const lookup={settings,ledger,odds,cities,away,tips:tipBook};
  if(lookup[k])lookup[k](i);return
 }
 const resetPanel=k==='open'||k==='visit'||k==='rebirth';
 if(resetPanel){hideTip();lastBuy=-Infinity;streak=0}
 tone(1);save();close();
 if(resetPanel){setFolded(false,false)}
 redraw(resetPanel);
 if(s.starter&&resetPanel)$('list').scrollTop=0;
 if(resetPanel&&E.modern(s)&&tab==='houses'){
  const pick=$('list').querySelector('.isPick');
  if(pick)$('list').scrollTop=Math.max(0,pick.offsetTop-$('list').firstElementChild.offsetTop-8)
 }
 if(['take','rebirth','hire','promote','transfer'].includes(k)){
  const rect=$('world').getBoundingClientRect();
  const end=$('deck').offsetLeft>100&&!folded?Math.min(rect.width,$('deck').offsetLeft):rect.width;
  Rewards.play(k,[end*.5,rect.height*.48],k==='rebirth'?4:k==='take'?0:1)
 }
}
let streak=0,streakRent=0,lastBuy=-Infinity;
function jobReceipt(source,amount,progressed){
 const j=Garage.jobState(s);
 if(progressed&&j.complete){
  const next=j.canFreeRefresh?' · 可免费刷新':j.canAdRefresh&&(RentChannel.h5||RentChannel.jobPreview)?' · 可刷新':'';
  toast('本轮完成 · 钥匙 +'+amount+next,2500)
 }else toast(source+' · 钥匙 +'+amount,1900)
}
function timeResult(q){
 const when=v=>v?F.duration(v):'现在';
 const label=!q.seconds?'用时相近':(q.seconds>0?'提前 ':'多等 ')+F.duration(Math.abs(q.seconds));
 return '<b>'+label+'</b><small><s>'+when(q.from)+'</s> → '+when(q.to)+'</small>'
}
function timeReceipt(q,a,n){
 const el=$('message'),title='目标 · '+nameOf(q.t);
 // Both figures describe this one order, including all units in a batch.
 const detail=(n>1?fmt(n)+'套':nameOf(a.t))+' '+gain(a.gain);
 const same=!q.seconds;
 el.innerHTML='<span class="speedCopy"><strong>'+title+'</strong><small>'+detail+'</small></span>'+
  '<span class="speedResult">'+timeResult(q)+'</span>';
 el.className='on timing '+(same?'level':q.seconds>0?'faster':'slower');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.className='',2350);
 if(!quiet()){
  const spark=el.querySelector('b');
  el.getAnimations?.().filter(a=>a.id==='ticket').forEach(a=>a.cancel());
  el.animate?.([{opacity:0,scale:'.93',translate:'0 7px'},{offset:.62,scale:'1.03'},{opacity:1,scale:'1',translate:'0 0'}],{id:'ticket',duration:265,easing:'ease-out'});
  if(q.seconds>0)spark.animate?.([{color:'#fff6c1',scale:'1.21'},{color:'#ffdc76',scale:'1'}],{duration:310,delay:90,easing:'ease-out'})
 }
 profile.tickProfile()
}
function purchase(t,n,repeat){
 if(!current()||hostHidden||adClaim||showCityActive())return false;
 const aim=F.forOrder(E,s,t);
 const result=E.buy(s,city(),t,n);if(!result)return false;
 const a=result.best;
 if(s.lifetime===1)toast('首套送十连 · 点设置旁的小汽车',2300);
 else if(result.awarded||result.dailyKeys)jobReceipt(result.dailyKeys&&!result.awarded?'每日任务':'购房任务',result.awarded+result.dailyKeys,result.dailyKeys>0);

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
 if(tipActive==='first'||tipActive==='photo'&&E.sealCount(s))hideTip();
 if(!repeat||a.q>=2)tone(a.q);
 const timing=F.receipt(E,s,aim);
 const showTime=timing&&(timing.from||timing.to)&&(timing.seconds||timing.from>1)&&
   (timing.seconds>0||!RentalGoals.next(E,s));
 save();redraw();
 if(a.q>=3&&!quiet()&&!repeat&&!queued.length&&(a.record||s.totalGrades[a.q]===1)){
  reveal({...a,gain:result.gain});
  if(showTime)$('dialog').querySelector('.rentPrize').insertAdjacentHTML('afterend','<p class="recordTime '+(timing.seconds<0?'slower':'')+'">目标 · '+nameOf(timing.t)+'　'+timeResult(timing)+'</p>')
 }
 else if(showTime)timeReceipt(timing,a,n);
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
  if(held!==h||showCityActive())return;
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
// Release to commit. A tap, scroll, interrupted hold or changed quote never resets a run.
let hold=null;
function cancelHold(){
 hold?.button.classList.remove('holding');hold=null
}
function beginHold(e,id){
 const button=e.target.closest('#restart');
 if(!button||hold||page||showCityActive()||!current())return;
 hold={button,id,at:performance.now(),preview:allocation().join(),x:e.clientX,y:e.clientY};
 button.classList.add('holding')
}
function endHold(id){
 if(!hold||hold.id!==id)return;
 const {button,at,preview}=hold;cancelHold();
 if(page||document.hidden||!button.isConnected||!current())return;
 if(performance.now()-at<1000)return toast('长按 1 秒后松开，才会重开');
 if(preview===allocation().join())action('rebirth',undefined,button)
}
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&e.button===0)beginHold(e,e.pointerId)
});
document.addEventListener('pointermove',e=>{if(hold?.id===e.pointerId&&Math.hypot(hold.x-e.clientX,hold.y-e.clientY)>16)cancelHold()});
document.addEventListener('pointerup',e=>endHold(e.pointerId));
document.addEventListener('pointercancel',cancelHold);
document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&e.target.id==='restart'){e.preventDefault();if(!e.repeat)beginHold(e,e.key)}});
document.addEventListener('keyup',e=>endHold(e.key));
document.addEventListener('visibilitychange',cancelHold);
window.addEventListener('blur',cancelHold);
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
function sync(foreground=true,releasing=false){
 if(!playing()||welcome.active||hostHidden)return true;
 const oldKeys=s.garage.keys,n=s.automatic,prev=!page&&!quiet()&&s.offices.some(o=>o.on&&o.team.length)?E.rate(s):null,g=E.settle(s,Date.now(),foreground&&!document.hidden&&!adClaim);
 const added=E.honors.refresh(s,E);
 if(added.length){
  profile.changed(added);save();prevKey=''
 }
 profile.tickProfile();
 if(page.startsWith('garage'))garage.refresh();
 // A background purchase must not replace the button being held. The
 // release path rechecks the preview, active tab and save ownership.
 if((hold||releasing)&&tab==='talents'&&E.canRebirth(s))refresh();
 else if(signature()!==prevKey)redraw();else refresh();
 if(n!==s.automatic)save();
 if(g){leaveFinale();save();away();return true}
 if(queued.length&&!page&&!releasing)playNextCity();
 if(showCityActive())return true;
 if(page==='cities'&&gateChanged()){
  const box=$('dialog').querySelector('.content'),y=box.scrollTop;
  cities();$('dialog').querySelector('.content').scrollTop=y
 }
 if(page==='house'&&detailKey!==detailSignature(arg))houseDetail(arg,mapSlot);
 if(n!==s.automatic&&prev!==null&&prev<E.rate(s)){
  if(Date.now()-lastPing>3000&&!$('message').matches('.on.timing')){lastPing=Date.now();$('message').textContent='中介买房　'+gain(E.rate(s)-prev)+(s.garage.keys>oldKeys?' · 钥匙 +'+(s.garage.keys-oldKeys):'');$('message').className='on';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('message').className='',1400)}
 }
}
let lastPing=0;
function inspectLot(t,slot){
 if(page||showCityActive()||sync())return;
 houseDetail(t,slot)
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
  const cover=stack.find(el=>!el.closest('#play,#playerBar,#veil,#riverwalk,#elsewhere,#toast,#saveWarning')&&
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
 if(RentChannel.h5&&window.tap){
  // Some native overlays report backgrounding before document visibility changes.
  if(typeof host.onHide==='function'&&typeof host.onShow==='function'){
   host.onHide(()=>{
    if(hostHidden)return;
    if(s&&current()&&!document.hidden){sync();save()}
    hostHidden=true;finalePlayer?.pause();stop();Rewards.clear();if(s)paintMap(true)
   });
   host.onShow(()=>{
    if(!hostHidden)return;
    hostHidden=false;
    if(s&&current()&&!document.hidden){sync(false);finishAd();paintMap(true);save()}
   })
  }
  const root=document.documentElement;
  root.dataset.tap='';
  const fit=()=>root.style.setProperty('--tap-menu',bridge.menuBottom()+'px');
  fit();window.addEventListener('resize',fit)
 }else if(location.hostname.endsWith('.chatgpt.site'))fitTopBar();
 $('cashIcon').innerHTML=ico('coin',35);$('rentIcon').innerHTML=ico('rent',29);
 $('mapTools').firstElementChild.innerHTML=ico('settings',27);$('mapTools').lastElementChild.innerHTML=ico('gift',28);
 $('garageButton').innerHTML=ico('car',27)+'<em aria-hidden="true" hidden></em>';
 if(bridge.world){
  $('garageButton').insertAdjacentHTML('afterend',act('ranking',ico('crown',25),'worldButton',false,'aria-label="全服排行榜"'))
 }
 for(const [id,step] of [['panorama','city'],['zoomOut',-25],['zoomIn',25],['zoomHome',0]])
  $(id).onclick=()=>Avenue.adjust(step);
 Avenue.init($('avenue'),inspectLot,(pct,low,high)=>{
  $('panorama').setAttribute('aria-pressed',String(!pct));
  $('panorama').setAttribute('aria-label',pct?'俯瞰'+E.cities[city()]+'全城':'返回街区');
  $('zoomHome').textContent=pct?pct+'%':'全城';$('zoomOut').disabled=low||!pct;$('zoomIn').disabled=high
 },Rewards.play);
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',effects);
 settleOnLoad();
 redraw(true);
 walk=makeWalk({root:$('riverwalk'),s:()=>s,E,canWrite:current,sync,save,quiet,tone,toast,money,storeKey:key+'_walk_1',change:on=>{
   $('play').inert=$('playerBar').inert=on;Rewards.clear();paintMap(true);
   if(!on)redraw();else hideTip()
  }});
 $('walkIn').innerHTML=token('album',20)+'拍风景';
 $('walkIn').onclick=()=>{if(!page&&!city()&&E.portfolio(s,0).total)walk.open()};
 if(s.gift)away();
 setInterval(()=>{if(!document.hidden&&!hostHidden&&playing()){sync();updateTip()}},400);
 setInterval(()=>{if(!document.hidden&&!hostHidden&&playing()&&save()&&RentChannel.h5)syncBackground()},5000);
 if(RentChannel.h5){
  profile.identity();
  setTimeout(syncBackground,1400);
  addEventListener('online',syncBackground)
 }
}
function boot(){
 const pause=$('elsewhere');
 $('occupiedIcon').innerHTML=ico('home',64);
 function shield(on){
  for(const id of ['play','playerBar','riverwalk','veil'])$(id).inert=on;
  pause.hidden=!on;
  if(on)$('takeHere').focus({preventScroll:true})
 }
 vault=RentalVault.open({key:key+'_five',problem:unavailable,
  suspend:()=>{
   if(s&&!hostHidden&&!welcome.active)E.settle(s,Date.now(),!adClaim);
   if(page==='cloud')close();$('score').pause();stop();save()
  },
  paused:()=>{
   $('score').pause();stop();
   if(s){leaveFinale(false);if(walk?.active())walk.leave();if(page)close();paintMap(true)}
   shield(true)
  },
  ready:(last,prev,changed)=>{
   const blocked=!pause.hidden;
   if(blocked)shield(false);
   if(!s){s=load(last,prev);launch();return}
   if(changed){
    leaveFinale(false);
    if(walk?.active())walk.leave(true);
    if(page)close();
    s=load(last,prev);tab='houses';mode=1;streak=0;lastBuy=-Infinity;
    mapEvent=null;setFolded(false,false);
    settleOnLoad();redraw(true);if(s.gift)away()
   }else{sync(false);paintMap(true)}
   finishAd();score();
   save()
  }
 });
 $('takeHere').onclick=()=>vault.takeover();
 vault.claim()
}
function startWithConsent(){
 if(!rights.ready){
  welcome.show(true,(previous,notice)=>{
   notice=applied(previous,notice);
   boot();
   if(notice)toast(notice,3500)
  });
  return
 }
 rights.resume().then(()=>{
  if(s&&current()){
   profile.identity();
   if(page==='settings')settings()
  }
 });
 boot()
}
startWithConsent()
})();
