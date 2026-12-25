// One economic clock drives the top bar, cost previews, automation and offline receipts.
function compact11(n){
 const v=Math.max(0,n);
 if(v<1000)return String(Math.floor(v));
 const i=v>=1e15?5:v>=1e12?4:v>=1e9?3:v>=1e6?2:1,k=v/1000**i,d=k<100?2:1;
 return (Math.floor(k*10**d)/10**d).toFixed(d)+['','K','M','B','T','Q'][i]
}
function speed11(n){
 if(n<0)return '−'+speed11(-n);
 if(n>=1000)return compact11(n);
 return n>0&&n<.01?'<0.01':String(+n.toFixed(2))
}
const gain11=n=>(n>=0?'+':'')+speed11(n)+'/秒';
// Value an existing lease by removing its income at the current marginal rate.
const ownedRate13=net=>-E.gain(s,-net);
const payback13=(cost,rate)=>rate>0?'约 '+num(Math.ceil(cost/rate))+' 秒':'暂无';
const flag11={assets:1,album:2,office10:4,'seek4:2':8,training11:16,branch10:32,gear6:64,chain12:128,routes12:256,cities:512};
function unread11(key){return !!(flag11[key]&&!((s.seen11||0)&flag11[key]))}
function mark11(key){
 if(key==='cities'&&!s.owned.length)return;
 if(unread11(key)){
  s.seen11=(s.seen11||0)|flag11[key];P.save(s);
  document.querySelectorAll('[data-new11]').forEach(b=>{if(b.dataset.new11===key)b.removeAttribute('data-new11')})
 }
}
function dots11(){
 const items=Object.keys(flag11);
 for(const k of items){
  if(k==='cities'&&!s.owned.length)continue;
  const b=document.querySelector(k==='gear6'?'[data-do^="gear6:"]':'[data-do="'+k+'"]');
  const button=modal.open?$('sheet').querySelector('[data-do="'+k+'"]')||b:b;
  if(button&&unread11(k)&&!button.disabled)button.dataset.new11=k
 }
}
function bar11(){
 const per=E.perSecond(s),grant=Chain.grant(s),value=full(s.money);
 const sum='¥'+(grant&&s.money>=1000&&s.money<100000?(Math.floor(s.money)/1000).toFixed(3)+'K':compact11(s.money));
 document.body.classList.toggle('quiet11',!!s.quiet);
 const fill=(el,label,n)=>{
  if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
  Numbers8.amount(el,n)
 };
 const source=grant?'开业补贴':'净收益';
 if($('rentLabel12').textContent!==source)$('rentLabel12').textContent=source;
 const label='查看账本 · 可用资金 '+value+' · '+source+' '+gain11(per);
 if($('funds').getAttribute('aria-label')!==label)$('funds').setAttribute('aria-label',label);
 fill($('balance'),value,sum);
 fill($('per11'),'每秒净赚 '+speed11(per),'+'+speed11(per));
 $('balance').classList.toggle('wide11',sum.length>=8);
 $('per11').classList.toggle('wide11',speed11(per).length>=6);
 if(modal.open){
  fill($('sum11'),value,sum);
  fill($('flow11'),'每秒净赚 '+speed11(per),gain11(per))
 }
}
function trade11(cmd,verb,cost,inc){
 return '<button class="primary trade11" data-do="'+cmd+'" data-trade11="'+cost+'"><b>'+verb+' ¥'+compact11(cost)+'</b><small>'+gain11(inc)+'</small><span hidden></span></button>'
}
function updateTrades11(){
 for(const b of $('sheet').querySelectorAll('[data-trade11]')){
  const short=Math.ceil(+b.dataset.trade11-s.money);
  b.disabled=short>0;
  const label=b.querySelector('span');
  label.hidden=short<=0;
  if(short>0){
   const rate=['view','improve'].includes(screenName)&&E.perSecond(s);
   const wait=rate?' · '+until(short/rate):'';
   Numbers8.text(label,'差 ¥'+compact11(short)+wait)
  }
 }
}
function training11(){
 if(!Office.open(s)||!s.office?.level)return back();
 const o=s.office,q=Office.quote(s,1),k=q.k,cap=q.cap;
 const seat=i=>'<i class="'+(i<k?'earned11':'')+'">'+ico('star')+'</i>';
 const row='<div class="seats11">'+Array.from({length:cap},(_,i)=>seat(i)).join('')+'</div>';
 const buy=n=>{
  const t=Office.quote(s,n);
  if(n>1&&t.qty===1)return '';
  return trade11('learn11:'+k+':'+n,'升 '+t.qty+' 级',t.cost,E.gain(s,0,Office.rate(s)+t.qty*2))
 };
 const auto=o.level>=3&&q.qty?'<div class="auto11">'+flex('<b>自动培训</b>',btn('auto11',o.auto?'已开启 · 关闭':'开启','chip '+(o.auto?'on':'')))+
  '<small>保留 ¥20K，最多花 '+full(Office.quote(s,12).cost)+'。离线有效。</small></div>':'';
 const foot=!s.deals.length?btn('close','先签一份租约','primary'):q.qty?buy(1)+buy(3):btn('back',cap===12?'已满级':'升级门店解锁更多','primary');
 panel('管家培训','<div class="shop10">'+shopModel10(o.level)+'<div><b>培训 Lv.'+k+' / '+cap+'</b><small>每级分红 +2%</small><strong>+'+2*k+'%</strong><span>每秒净赚 '+speed11(E.perSecond(s))+'</span></div></div>'+row+auto+
  (q.qty&&s.deals.length?'<div class="track10">'+prog(s.money,q.cost).replace('class="progress"','class="progress" data-track11="'+q.cost+'"')+'<b data-wait11></b></div>':''),
  '',foot);
 tickTraining11()
}
function tickTraining11(){
 if(!modal.open)return;
 updateTrades11();
 if(screenName!=='training11')return;
 const q=Office.quote(s,1),bar=$('sheet').querySelector('[data-track11]');
 if(!bar)return;
 const n=Math.ceil(q.cost-s.money),rate=E.perSecond(s);
 bar.firstElementChild.style.width=Math.min(100,s.money/q.cost*100)+'%';
 Numbers8.text($('sheet').querySelector('[data-wait11]'),n<=0?'可以升级':rate?'约 '+until(n/rate):'还差 '+full(n))
}
function erase11(){
 panel('确定清空进度？','<div class="warning11">'+ico('lock')+'<strong>'+(s.trial?'沙盘':'常规经营')+' · '+s.deals.length+' 份房产记录</strong>'+full(s.money)+' · 招牌 '+(s.office?.stars||0)+' 星</div>'+note('当前档位无法恢复。'),'',
  btn('back','取消')+btn('restart','确认清空','danger'))
}
function confirm11(){
 if(!Office.ready(s))return back();
 const n=s.office.stars+1;
 panel('确认结束本轮？','<div class="warning11">'+ico('key')+'<strong>招牌升至 '+n+' 星</strong><b>'+full(18800+n*6000)+' 开局 · 永久分红 +'+n*25+'%</b><span>多套转租附加费 −40%</span></div>'+
  '<p class="warning10">本轮现金、房产、租客、房源、门店、培训、联营、城市与工程进度将清空，无法撤销。</p>'+
  '<p>保留等级、勋章、装备和房型、词条图鉴。</p>'+Broker13.stars(),'',btn('back','暂不开店')+btn('renew10:'+n,'确认传承','danger'))
}
function elapsed11(n){
 const h=Math.floor(n/3600),m=Math.floor(n/60)%60,t=Math.floor(n)%60;
 return (h?h+'小时':'')+(m?m+'分':'')+(!h&&(t||!m)?t+'秒':'')
}
function away(){
 const a=s.envelope;if(!a)return back();
 const amount='¥'+compact11(a.pending);
 const entries=(a.spent||a.side?flex('收租',full(Math.max(0,a.rent-(a.side||0)))):'')+
  (a.side?flex(s.signed?'佣金与联营':'开业补贴',full(a.side)):'')+
  (a.spent?flex('管家开支','−'+full(a.spent)):'')+
  (a.bought?flex('联营自动升级','+'+a.bought+' 级'):'')+
  (a.found?flex('找到房源和租客',a.found+' 组'):'')+(a.trained?flex('自动培训','+'+a.trained+' 级'):'')+
  (a.signed13?flex('管家自动签约',a.signed13+' 套'):'')+
  (a.stopped?note('找房委托已停止'):'');
 panel('欢迎回来','<div class="parcel11">'+shopModel10(s.office?.level||0)+'<small>离开 '+elapsed11(a.away)+(a.away>a.seconds?' · 计入 '+elapsed11(a.seconds):'')+'</small>'+
  '<strong>+'+amount+'</strong>'+(a.spent?'待领取':'离线收入')+'</div>'+entries,'',btn('take11',a.pending?'领取 '+amount:'收下报告','primary'))
}
let lastBroker13='';
function gift11(){
 const html=s.signed?Broker13.next():'';
 if(html!==lastBroker13){
  lastBroker13=html;
  const host=$('broker13'),button=host.firstElementChild;
  if(html&&button){
   // Updating the countdown must keep the tapped or focused button alive.
   const next=document.createElement('template');next.innerHTML=html;
   Numbers8.html(button,next.content.firstElementChild.innerHTML)
  }else Numbers8.html(host,html)
 }
 const b=$('gift11');b.hidden=!s.envelope;
 if(s.envelope)Numbers8.text(b,s.envelope.pending?'领取 ¥'+compact11(s.envelope.pending):'管家报告')
}
function showGift11(){
 if(!s.envelope||showing)return;
 if(screenName==='away')refresh();else openPage('away')
}
function idleAction11(k,id,y){
 if(k==='tour12'){
  if(!modal.open){
   const fee=E.showHome(s);
   if(fee)commit('带看佣金 +'+full(fee),'cash')
  }
  return true
 }
 if(k==='take11'){
  if(screenName!=='away'||!s.envelope)return true;
  const n=Office.collect(s);P.save(s);back();hud();sound('cash');
  toast(n?'已领取 '+full(n):'已收下');return true
 }
 if(k==='quiet11'){
  s.quiet=!s.quiet;P.save(s);bar11();refresh();return true
 }
 if(k==='confirm11'){
  if(screenName==='branch10'&&Office.ready(s)){
   if(s.envelope)showGift11();else openPage('confirm11')
  }
  return true
 }
 if(k==='learn11'||k==='auto11'){
  if(screenName!=='training11')return true;
  const done=k==='learn11'?Office.train(s,+y,id):Office.toggle(s);
  if(done){P.save(s);refresh();hud()}
  return true
 }
 return false
}
// Capture on the persistent dialog. Buying replaces the button, not the hold.
let hold11=null,swallow11=0;
function stopHold11(){
 if(!hold11)return;
 if(hold11.repeated)swallow11=performance.now()+380;
 clearTimeout(hold11.timer);hold11=null
}
function bindHold11(){
 modal.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-do^="learn11:"],[data-do^="invest12:"]');
  if(!b||b.disabled||!b.dataset.do.endsWith(':1')||e.button!==0||!e.isPrimary)return;
  stopHold11();swallow11=0;
  const city=b.dataset.do.startsWith('invest12:')?locationArgs[0]:null;
  const h=hold11={x:e.clientX,y:e.clientY,id:e.pointerId,repeated:false};
  const repeat=()=>{
   if(hold11!==h)return;
   if(document.hidden||!modal.open||screenName!==(city===null?'training11':'chain12')||
      city!==null&&city!==locationArgs[0])return stopHold11();
   const q=city===null?Office.quote(s,1):Chain.quote(s,city);
   if(!q.qty||s.money<q.cost)return stopHold11();
   if(!h.repeated){try{modal.setPointerCapture?.(h.id)}catch{return stopHold11()}}
   h.repeated=true;
   action((city===null?'learn11:':'invest12:'+city+':')+q.k+':1');
   h.timer=setTimeout(repeat,320)
  };
  h.timer=setTimeout(repeat,480)
 });
 document.addEventListener('pointermove',e=>{
  if(hold11&&Math.hypot(e.clientX-hold11.x,e.clientY-hold11.y)>22)stopHold11()
 });
 document.addEventListener('lostpointercapture',e=>{if(e.target===modal)stopHold11()},true);
 for(const type of ['pointerup','pointercancel','visibilitychange'])document.addEventListener(type,stopHold11,true);
 window.addEventListener('blur',stopHold11);
 modal.addEventListener('click',e=>{
  if(performance.now()<swallow11&&(e.target===modal||e.target.closest('[data-do^="learn11:"],[data-do^="invest12:"]'))){
   e.preventDefault();e.stopPropagation();swallow11=0
  }
 },true)
}
