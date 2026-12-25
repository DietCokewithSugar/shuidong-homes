(()=>{
'use strict';
const E=Empire,$=id=>document.getElementById(id), $$=(sel,el=document)=>Array.from(el.querySelectorAll(sel));
const key='rent_street_14',preview=['#agents','#talents','#skyline','#away','#villa'].includes(location.hash)?location.hash:'';
const fresh=()=>E.start(new Uint32Array(crypto.getRandomValues(new Uint32Array(1)))[0]);
let tab='houses',mode=1,page='',arg=0,plan=[],s,saveOK=true,prevKey='',mapKey='',held=null,ignore=0,timer,noticeTimer,sfx;
const fmt=(v,up=false)=>{
 v=Math.max(0,v);const i=Math.min(5,Math.max(0,Math.floor(Math.log10(v||1)/3))),z=v/1000**i;
 if(!i)return String(up?Math.ceil(v):Math.floor(v));
 const d=z<10?100:z<100?10:1;
 return (up?Math.ceil(z*d-1e-8):Math.floor(z*d+1e-8))/d+['','K','M','B','T','Q'][i]
};
const money=v=>'¥'+fmt(v),price=v=>'¥'+fmt(v,true),exact=v=>'¥'+Math.floor(v).toLocaleString('en-US');
const tick=v=>v>=1000?fmt(v):String(+v.toFixed(2)),gain=v=>'+'+tick(v)+'/秒';
const span=t=>{t=Math.floor(t);return (t>=3600?Math.floor(t/3600)+'小时':'')+(t>=60?Math.floor(t/60)%60+'分':'')+(t<3600?t%60+'秒':'')};
const num=(id,val)=>Numbers.amount($(id),String(val)),ico=token;
const city=()=>s.city,office=()=>s.offices[city()],quiet=()=>s.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches;
const carried=(c,t)=>c===0&&t<=E.maxType(s)&&s.kept.find(k=>k.t===t);
const art=(t,c=city(),kind='h')=>'<canvas aria-hidden="true" class="art" data-art="'+[kind,t,c].join(':')+'"></canvas>';
function models(el){
 for(const a of $$('canvas[data-art]',el)){
  const [k,t,c]=a.dataset.art.split(':'),src=k==='a'?Atlas.broker(+t):Atlas.house(+t,+c);
  const size=Math.min(src.width,Math.max(140,Math.ceil(a.clientWidth*2)));
  a.width=a.height=size;const ctx=a.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,size,size)
 }
}
const act=(a,body,cl='',disabled=false,more='')=>'<button class="'+cl+'" data-act="'+a+'" '+(disabled?'disabled':'')+' '+more+'>'+body+'</button>';
const stat=(name,v)=>'<div class="stat"><span>'+name+'</span><b>'+v+'</b></div>';
const track=(n,t)=>'<div class="track"><i style="width:'+Math.max(0,Math.min(100,100*n/t))+'%"></i></div>';
const priceBtn=(a,title,cost,extra='',cl='gold')=>act(a,'<b>'+title+' '+price(cost)+'</b>'+(extra?'<small>'+extra+'</small>':'')+'<em hidden></em>',cl+' pay',s.money<cost,'data-cost="'+cost+'"');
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
function toast(msg){
 const el=$('toast');el.textContent=msg;el.classList.add('on');clearTimeout(timer);
 timer=setTimeout(()=>el.classList.remove('on'),1800)
}
function save(state=s){
 if(preview)return true;
 try{localStorage.setItem(key,JSON.stringify(state));saveOK=true;return true}
 catch{if(saveOK)toast('存档空间不足');saveOK=false;return false}
}
function sample(){
 const a=E.start(921451);
 a.earned=preview==='#agents'?21000:preview==='#away'?250000:preview==='#villa'?1.2e8:1.1e9;
 a.money=a.earned*.61;
 for(let t=0;t<=E.maxType(a);t++)E.buy(a,0,t,t<2?13:t<4?6:1);
 E.hire(a,0);E.promote(a,0,0);
 if(preview==='#skyline'){a.earned=1e12;a.money=8e11;for(let c=1;c<6;c++)E.open(a,c);a.city=3;for(let i=9;i>=0;i--)E.buy(a,3,i,i<8?8:1)}
 if(preview==='#away'){a.stamp-=360000;E.settle(a,a.stamp+360000)}
 return a
}
function load(){
 if(preview)return sample();
 let raw;
 try{raw=localStorage.getItem(key);if(raw){const a=JSON.parse(raw);if(E.valid(a))return a;throw Error()}}
 catch{if(raw){try{localStorage.setItem(key+'_recover',raw)}catch{}toast('原档异常，已切换到新进度')}else saveOK=false}
 return fresh()
}
function paintMap(force=false){
 const c=city(),h=office().h,key=[c,E.count(s,c),page!=='',tab,quiet(),E.rate(s)].join(':');
 if(!force&&key===mapKey)return;
 mapKey=key;
 Avenue.update({city:c,counts:E.names.map((_,i)=>(h[i]?.n||0)+(carried(c,i)?1:0)),rates:E.names.map((_,i)=>E.income(s,c,i)),quiet:quiet(),paused:!!page||document.hidden})
}
function header(){
 const r=E.rate(s),c=city();
 num('cash',money(s.money));num('rate','+'+tick(r));
 $('cash').parentElement.setAttribute('aria-label','可用资金 '+exact(s.money));
 $('rate').parentElement.setAttribute('aria-label','每秒租金 '+tick(r));
 $('mapTools').lastElementChild.hidden=!s.gift;
 $('demo').hidden=!preview;
 const id=c+'-'+E.count(s,c);
 if($('location').dataset.key!==id){
  $('location').dataset.key=id;
  $('location').innerHTML=ico('city',24)+'<b>'+E.cities[c]+' · '+E.streets[c]+'</b>'+ico('next',16)
 }
}
function affordable(){
 for(const b of $$('[data-cost]',folded?$('dialog'):document)){
  const left=+b.dataset.cost-s.money,missing=left>0;
  b.disabled=missing;b.classList.toggle('short',missing);
  const em=b.querySelector('em');em.hidden=!missing;
  if(missing)Numbers.text(em,'差 '+price(left))
 }
}
const nextCity=()=>s.offices.length;
function goal(){
 const n=E.owned(s),c=nextCity(),t=E.maxType(s)+1,o=office();
 if(!n)return ['start','拿下第一套房',price(E.price(s,0,0))+' 开始收租',0,1,'start','key'];
 if(n<3&&!s.runs)return ['hire','解锁中介',n+' / 3 套',n,3,'help','agents'];
 if(!s.offices[0].team.length&&city()===0)return ['hire','招募首位中介',price(E.hireCost(s,0)),s.money,E.hireCost(s,0),'tab:agents','agents'];
 if(s.points<20&&E.award(s))return ['prestige','可以传承了','+'+E.award(s)+' 天赋点',1,1,'tab:talents','talents'];
 if(c<6&&s.earned>=2*E.fees[c])return ['open',E.cities[c]+'分公司',s.money<E.fees[c]?'差 '+price(E.fees[c]-s.money):'可以开业',s.money,E.fees[c],'cities','city'];
 if(o.h.some(h=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),o.h.indexOf(h)).cost<=s.money)){
  const i=o.h.findIndex((h,i)=>h&&h.n>=E.step(h.lv)&&E.upgrade(s,city(),i).cost<=s.money);
  return ['up',E.names[i]+'可翻新',gain(E.upgrade(s,city(),i).gain),1,1,'house:'+i,'hammer']
 }
 const target=Math.min(E.fees[c]*2||Infinity,E.unlock[t]||Infinity,s.points<20?E.goal(s):Infinity);
 if(!Number.isFinite(target))return ['full','六城联营',fmt(n)+' 套',1,1,'cities','crown'];
 const property=target===E.unlock[t],place=target===2*E.fees[c];
 return ['goal',property?'解锁'+E.names[t]:place?'进驻'+E.cities[c]:'下次传承',fmt(s.earned)+' / '+fmt(target),s.earned,target,property?'help':place?'cities':'tab:talents',property?'key':place?'city':'talents']
}
// The active goal belongs to the street, independent of the selected tab.
function goalBar(){
 const [id,title,value,amount,total,cmd,icon]=goal(),el=$('mission');
 if(el.dataset.kind!==id||$('goalTitle').textContent!==title){
  el.dataset.kind=id;
  $('goalTitle').textContent=title;
  $('goalIcon').innerHTML=ico(icon,27)
 }
 el.dataset.act=cmd;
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
 if(!next&&restore){
  redraw(true);
  $('list').scrollTop=scrollBeforeFold
 }
}
$('fold').addEventListener('click',()=>setFolded(!folded));
const first=(id)=>!s.seen.includes(id);
const showTree=()=>s.runs||s.offices.length>1||s.earned>=1e6;
function nav(){
 const a=[['houses','房产','home']];
 if(E.agentOpen(s))a.push(['agents','中介','agents'],...((s.earned>=1000||s.runs)?[['cities','公司','city']]:[]),['album','图鉴','album'],...(showTree()?[['talents','天赋','talents']]:[]));
 if(!a.some(([k])=>k===tab))tab='houses';
 $('tabs').hidden=a.length<2;
 $('tabs').innerHTML=a.map(([k,label,icon])=>act('tab:'+k,ico(icon,28)+'<span>'+label+'</span>',(k===tab?'current ':'')+(k!=='houses'&&first(k)?'dot':''),false,'aria-pressed="'+(tab===k)+'"')).join('')
}
function houseRows(){
 const c=city(),o=office(),top=E.maxType(s),qty=E.owned(s)>=5?mode:1;
 const buttons=E.owned(s)>=5?'<div class="segments">'+[1,5,10].map(v=>act('qty:'+v,'×'+v,qty===v?'selected':'')).join('')+'</div>':'';
 $('head').innerHTML='<h2>'+ico('home')+'我的房产 <small>'+fmt(E.count(s,c))+' 套</small></h2>'+buttons;
 let html='';
 for(let i=0;i<=top;i++){
  const h=o.h[i],n=h?.n||0,can=n>=E.step(h?.lv||0);
  const keep=carried(c,i);
  const body=art(i)+'<span><b>'+E.names[i]+'</b><small>'+(n||keep?'<span class="qty">'+(keep?'★ ':'')+'×'+fmt(n)+'</span><span>'+moneyPrecise(E.income(s,c,i))+'/秒</span>':'尚未持有')+'</small></span>';
  html+='<div class="row homeRow">'+act('house:'+i,body,'details'+(n||keep?'':' vacant'))+
   (can?act('house:'+i,ico('hammer',25),'renovate',false,'aria-label="翻新'+E.names[i]+'"'):'')+
   priceBtn('buy:'+i+':'+qty,(qty===1?'找房':'找 '+qty+' 套'),E.quote(s,c,i,qty),gain(E.boost(s,c,i)*qty)+' 起')+'</div>'
 }
 if(top<9){
  const k=top+1;
  html+='<div class="row nextHouse">'+art(k)+'<div><b>'+ico('lock',17)+E.names[k]+'</b><small>累计收租 '+money(E.unlock[k])+' 解锁</small></div></div>'
 }
 return html
}
function moneyPrecise(v){return '¥'+tick(v)}
function agentRows(){
 const o=office(),c=city(),cap=E.capacity(s,c);
 $('head').innerHTML='<h2>'+ico('agents')+'中介 <small>'+o.team.length+' / '+cap+' 人</small></h2>'+act('budget',ico('auto',21)+'托管设置','plain');
 let html='';
 if(o.team.length){
  html+='<div class="staffSummary"><div><b>'+(o.target===-1?'优选房型':E.names[o.target])+' · '+o.budget+'% 预算</b><small id="work"></small></div>'+act('working',o.on?'暂停':'开工',o.on?'plain':'green')+'</div>'
 }
 for(const [i,r] of o.team.entries()){
  const v=E.unitSpeed(s,r),w=r===7?0:E.unitSpeed(s,r+1);
  html+='<div class="row">'+act('staff:'+i,art(r,0,'a')+'<span><b>'+E.ranks[r]+'</b><small>每分钟 '+v*2+' 套</small></span>','details')+(r===7?'<b class="medal">最高职级</b>':priceBtn('promote:'+i,'晋升',E.pay[r+1],'每分钟 +'+(w-v)*2+' 套'))+'</div>'
 }
 if(o.team.length<cap)html+='<div class="row">'+art(0,0,'a')+'<div class="grow"><b>实习生</b><small>自动找房</small></div>'+priceBtn('hire','雇佣',E.hireCost(s,c),'每分钟 '+2*E.unitSpeed(s,0)+' 套')+'</div>';
 if(o.level<3&&o.team.length)html+='<div class="row">'+ico('city',42)+'<div class="grow"><b>扩建公司</b><small>本城岗位 +1</small></div>'+priceBtn('expand','扩建',E.officeCost(s,c),'上限 '+(cap+1)+' 人')+'</div>';
 return html
}
function cityRows(inPanel=false){
 if(!inPanel)$('head').innerHTML='<h2>'+ico('city')+'我的公司 <small>'+nextCity()+' / 6</small></h2>';
 let html='';
 for(let c=0;c<=Math.min(nextCity(),5);c++){
  const ok=c<nextCity(),fee=E.fees[c],need=fee*2;
  const sub=ok?fmt(E.count(s,c))+' 套 · '+moneyPrecise(E.local(s,c))+'/秒':'送一套'+E.names[E.starts[c]];
  html+='<div class="row">'+art([2,3,4,5,8,6][c],c)+'<div class="grow"><b>'+E.cities[c]+'</b><small>'+sub+'</small></div>'+
   (ok?act('visit:'+c,c===city()?'当前城市':'前往',c===city()?'plain':'green'):
   s.earned>=need?priceBtn('open:'+c,'开业',fee,'全局分红 +16%'):'<div class="lock">'+ico('lock',19)+'累计收租<br>'+money(need)+'</div>')+'</div>'
 }
 return html
}
function albumRows(){
 const found=s.album.filter(Boolean).length;
 $('head').innerHTML='<h2>'+ico('album')+'最佳房契 <small>'+found+' / 10</small></h2>'+act('odds','概率','plain');
 return '<div class="album">'+E.names.map((name,i)=>{
  const a=s.album[i];
  return a?act('card:'+i,art(i,a.c)+'<b>'+(s.kept.some(k=>k.t===i)?'★ ':'')+name+'</b><small>'+E.qual[a.q]+' ×'+a.power+'</small>','slot q'+a.q):'<div class="slot unknown">'+ico('lock',26)+'<small>未收集</small></div>'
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
function redraw(scroll=false){
 // Keep the wallet, map and goal active. Hidden lists need no models or layout.
 if(folded){prevKey=signature();paintMap();refresh();return}
 const list=$('list'),old=scroll?0:list.scrollTop;
 nav();Numbers.html(list,({houses:houseRows,agents:agentRows,cities:cityRows,album:albumRows,talents:talentRows})[tab](),tab+':'+city()+':'+mode);
 list.scrollTop=old;models(list);prevKey=signature();paintMap();refresh()
}
function signature(){
 return [tab,s.city,E.maxType(s),E.owned(s),E.award(s),nextCity(),s.earned>=1000,s.earned>=2*E.fees[nextCity()],!!showTree(),...s.offices.map(o=>o.team.join('')+':'+o.h.map(h=>h?.lv).join(','))].join('|')
}
function refresh(){
 header();goalBar();affordable();
 const o=office(),c=city();
 if(!folded&&$('work')&&o.team.length){
  const p=E.price(s,c,E.candidate(s,c)),v=Math.min(o.credit,s.money-s.reserve);
  Numbers.text($('work'),!o.on?'已暂停':!o.budget?'预算为零':v<p?'还差 '+price(p-v):'正在找房')
 }
 if(!folded&&$('rebirth'))Numbers.text($('rebirth'),s.points===20?'已收租 '+money(s.earned):E.award(s)?'本轮已收租 '+money(s.earned):'还差 '+price(E.goal(s)-s.earned));
 if($('openGoal')){
  Numbers.text($('openGoal'),exact(s.earned));Numbers.text($('available'),exact(s.money));
  Numbers.text($('unitsNow'),fmt(E.owned(s))+' 套');Numbers.text($('automaticNow'),fmt(s.automatic)+' 套');Numbers.text($('elapsed'),span(s.time))
 }
 if($('liveRate'))Numbers.text($('liveRate'),moneyPrecise(E.rate(s))+'/秒')
}
function panel(name,title,body,foot='',wide=''){
 page=name;const d=$('dialog');d.className=wide;
 d.innerHTML='<div class="title"><h1 id="title">'+title+'</h1>'+act('close',ico('close',23),'round',false,'aria-label="关闭"')+'</div><div class="content">'+body+'</div>'+(foot?'<div class="foot">'+foot+'</div>':'');
 $('veil').hidden=false;$('play').inert=true;$('wallet').inert=true;
 models(d);affordable();paintMap()
}
function close(){
 page='';$('veil').hidden=true;$('dialog').replaceChildren();$('play').inert=false;$('wallet').inert=false;paintMap()
}
function card(a,large=false){
 return '<div class="relic q'+a.q+'">'+art(a.t,a.c)+'<div class="labels"><b>'+E.qual[a.q]+' · '+E.names[a.t]+'</b><strong>×'+a.power+'</strong></div><div class="tags">'+a.traits.map(([id,v],i)=>'<span style="--i:'+i+'">'+ico('spark',18)+E.tags[id]+' +'+v+'%</span>').join('')+'</div></div>'
}
function reveal(a){
 panel('reveal',a.record?'刷新最佳房契':'发现'+E.qual[a.q]+'房产',card(a)+stat('每秒增收',gain(a.gain)),act('close','收下房契','gold'),'win')
}
function statList(vals){return vals.map(([n,v])=>stat(n,v)).join('')}
function houseDetail(t){
 arg=t;const c=city(),o=office(),h=o.h[t],u=E.upgrade(s,c,t),n=h?.n||0;
 const keep=carried(c,t);
 const details=(keep?stat('★ 额外珍藏','1 套 · '+E.qual[keep.q]):'')+statList([['持有数量',fmt(n)+' 套'],['每秒租金',moneyPrecise(E.income(s,c,t))],['下套找房费',exact(E.price(s,c,t))]]);
 const upgrade='<div class="lite"><b>整批翻新 · Lv.'+(h?.lv||0)+'</b>'+track(n,u.need)+'<small>'+(n>=u.need?'可翻新 · '+gain(u.gain):'再买 '+(u.need-n)+' 套解锁翻新')+'</small></div>';
 panel('house',E.names[t],(h?card({...h.top,c}):keep?card(keep):'<div class="introArt">'+art(t)+'</div>')+details+upgrade,
 n>=u.need?priceBtn('renovate:'+t,'翻新',u.cost,gain(u.gain)):priceBtn('buy:'+t+':1','找房',E.price(s,c,t),gain(E.boost(s,c,t))+' 起'))
}
function budget(){
 const o=office();
 panel('budget','中介托管','<label>找哪种房<select id="target">'+['自动挑选回报高的房子',...E.names.slice(0,E.maxType(s)+1)].map((k,i)=>'<option value="'+(i-1)+'" '+(i-1===o.target?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+
 '<label>用本城租金的 <b id="fraction">'+o.budget+'%</b> 找房<input id="budget" type="range" min="0" max="100" step="5" value="'+o.budget+'"></label><small>换房型或调整比例，重新累计额度。</small>'+
 '<label>全公司至少留多少钱<input type="number" inputmode="numeric" id="reserve" min="0" value="'+s.reserve+'"></label>'+
 stat('本城可用额度',money(o.credit))+stat('下一套',price(E.price(s,city(),E.candidate(s,city()))))+
 (s.skills[3]?act('tech','自动化设置','tool'):''),
 act('apply','保存设置','green'))
 $('budget').oninput=e=>$('fraction').textContent=e.target.value+'%'
}
function staff(i){
 const o=office(),r=o.team[i];arg=i;
 panel('staff','中介晋升','<div class="portrait">'+art(r,0,'a')+'<b>'+E.ranks[r]+'</b></div>'+E.ranks.map((t,j)=>'<div class="tier '+(j===r?'active':'')+'">'+ico(j>r?'lock':'star',19)+t+'<b>每分钟 '+E.unitSpeed(s,j)*2+' 套</b></div>').join('')+'<small>实际数量受房价、预算和余额限制。</small>',r<7?priceBtn('promote:'+i,'晋升',E.pay[r+1],'每分钟 +'+(E.unitSpeed(s,r+1)-E.unitSpeed(s,r))*2+' 套'):act('close','已满级','green'))
}
function tech(){
 panel('tech','自动化',E.autoLabels.slice(0,s.skills[3]).map((name,i)=>stat('自动'+name,act('auto:'+i,s.auto[i]?'已开启':'关闭',s.auto[i]?'green':'plain'))).join('')+
 '<p>每 5 秒检查一次。单笔最多用现金的 35%，并保留 '+money(s.reserve)+'。</p>',act('budget','设置保留金额','green'))
}
function cities(){
 panel('cities','开分公司',cityRows(true)+'<small>六城共用现金，各城独立收租。</small>')
}
let focusTree=0,treeAward=0,autoPlan=[];
function openTree(id=0){
 if(page!=='tree'&&page!=='confirm'){plan=s.skills.slice();autoPlan=s.auto.slice()}
 focusTree=id;tree()
}
function tree(){
 treeAward=E.award(s);
 const can=treeAward>0,points=s.points+E.award(s),free=points-E.sum(plan);
 const old=page==='tree'?$('dialog').querySelector('.content').scrollTop:0;
 const [name,icon,levels]=E.trees[focusTree];
 const branch=E.trees.map(([label,symbol],k)=>{
  const lvl=plan[k];
  return '<div class="stem b'+k+' '+(focusTree===k?'chosen':'')+'">'+act('focus:'+k,ico(symbol,31)+'<b>'+label+'</b>','cap')+
   levels.map((_,i)=>act('node:'+k+':'+i,i<lvl?ico('check',22):i===lvl&&can&&free?ico('plus',21):ico('lock',18),'node '+(lvl>i?'lit':lvl===i&&can&&free?'ready':''),false,'aria-label="'+label+' '+(i+1)+' 级"')).join('')+'</div>'
 }).join('');
 const detail=levels.map((text,k)=>'<div class="effect '+(k<plan[focusTree]?'earned':'')+'"><b>'+(k+1)+'</b>'+text+'</div>').join('');
 panel('tree','天赋树 · '+free+' 点可用','<div class="tree">'+branch+'</div><div class="talentCopy"><strong>'+ico(icon,24)+name+'</strong>'+detail+'</div>',
 can?act('clear','重配','plain')+act('undo','撤回','plain',!plan[focusTree])+act('prepare',points===20&&free?'分完点数':'下一步','green',points===20&&free>0):act('close',s.points===20?'已点满':'累计收租 '+money(E.goal(s))+' 后传承','green'),'treemap');
 $('dialog').querySelector('.content').scrollTop=old
}
function confirm(){
 if(!E.award(s)||page!=='tree')return;
 const k=E.retain(s,plan);
 panel('confirm','开一家新公司？','<div class="reward">'+ico('talents',64)+'<strong>+'+E.award(s)+' 天赋点</strong><b>开局 '+price(E.initial(plan))+' · 永久租金 +'+Math.round(53*Math.sqrt(s.runs+1))+'%</b></div>'+
 '<p><b>保留</b>　图鉴、历史纪录、全部天赋点</p><p><b>清空</b>　现金、所有城市公司、房产、翻新和中介</p>'+
 (k.length?'<p>珍藏 '+k.map(a=>E.names[a.t]).join('、')+'，解锁对应房型后自动收租。</p>':'')+
 stat('新天赋',plan.map((x,i)=>x?E.trees[i][0]+x:'').filter(Boolean).join(' · ')||'暂不分配')+
 (plan[3]?'<div class="onboard">'+E.autoLabels.slice(0,plan[3]).map((k,i)=>stat('自动'+k,act('planAuto:'+i,autoPlan[i]?'开启':'关闭',autoPlan[i]?'green':'plain'))).join('')+'<small>开启后按预算花钱。单笔不超过现金的 35%。</small></div>':'')+
 (E.sum(plan)<s.points+E.award(s)?'<small>尚有未分配点数，下次传承可重配。</small>':'')+
 '<small>本次经营结束后无法撤销。</small>',act('tree:'+focusTree,'返回')+act('rebirth','确认传承','danger'))
}
function settings(){
 panel('settings','设置',stat('动态特效',act('quiet',s.quiet?'已关闭':'已开启',s.quiet?'plain':'green'))+stat('音效',act('sound',s.sound?'已开启':'已关闭',s.sound?'green':'plain'))+
  act('help',ico('key')+'经营手册'+ico('next',18),'tool')+
  '<a class="tool" href="./journey.html">'+ico('album')+'玩家旅程'+ico('next',18)+'</a>'+
  '<small>收租街 v0.15　·　'+(preview?'临时体验':saveOK?'本机自动存档':'存档不可用')+'</small>',
  act('close','继续经营','green'))
}
function ledger(){
 panel('ledger','收租账本',statList([['可用资金','<span id="available">'+exact(s.money)+'</span>'],['每秒租金','<span id="liveRate">'+moneyPrecise(E.rate(s))+'/秒</span>'],['本轮收租','<span id="openGoal">'+exact(s.earned)+'</span>'],['本轮房产','<span id="unitsNow">'+fmt(E.owned(s))+' 套</span>'],['中介找房','<span id="automaticNow">'+fmt(s.automatic)+' 套</span>'],['本轮时长','<span id="elapsed">'+span(s.time)+'</span>']])+s.offices.map((o,i)=>stat(E.cities[i],gain(E.local(s,i)))).join(''),act('close','继续收租','green'))
}
function help(){
 panel('help','经营手册',[
  ['home','找房就收租','每次找房获得一套。买得越多，同城同类房的下套价格越高。'],
  ['hammer','整批翻新','集齐 5 套同类房就能翻新，老房和新房一起增收。'],
  ['agents','雇中介','有 3 套房就能招人。按预算自动找房，离线最多经营 16 小时。'],
  ['city','开分公司','累计收租达到目标后，付费开业。各城都收租，资金一起用。'],
  ['talents','传承','首轮累计收租 1B 后，可以开新公司。每次传承都能重新分配天赋点。']
 ].map(([k,n,d])=>'<div class="hint">'+ico(k,34)+'<div><b>'+n+'</b><small>'+d+'</small></div></div>').join(''),act('odds','找房概率','plain')+act('close','去经营','green'))
}
function odds(){
 panel('odds','找房概率',E.odds(s).map((x,i)=>stat(E.qual[i],x/100+'%')).join('')+'<p>第 5 套起有机会遇到稀有房，第 13 套起有机会遇到典藏和传世。传承后直接开放。</p>'+stat('最多再找 · 至少稀有',Math.max(1,(s.skills[1]>=3?18:30)-s.dry)+' 套')+stat('最多再找 · 必出传世',220-s.myth+' 套')+'<small>手动和中介共用保底。表中为当前基础概率。</small>',act('close','知道了','green'))
}
function away(){
 const g=s.gift;if(!g)return;
 panel('away','欢迎回来','<div class="reward">'+ico('gift',80)+'<b>离开 '+span(g.away)+'</b><strong>+'+exact(g.amount)+'</strong></div>'+stat('离线收租',exact(g.gross))+(g.cost>.01?stat('托管支出',exact(g.cost)):'')+(g.orders?stat('中介新找',g.orders+' 套'):'')+(g.away>g.seconds?stat('计入时长',span(g.seconds)):''),
 act('take',g.amount?'领取 '+money(g.amount):'收下报告','gold'))
}
function action(cmd,shown){
 const [k,x,y]=cmd.split(':'),i=+x,j=+y,c=city(),o=office();
 if(sync())return;
 // Check the actual price again after settling brokers and technology.
 if(shown!=null){
  const costs={buy:()=>E.quote(s,c,i,j),promote:()=>E.pay[o.team[i]+1],hire:()=>E.hireCost(s,c),expand:()=>E.officeCost(s,c),renovate:()=>E.upgrade(s,c,i).cost,open:()=>s.offices[i]?null:E.fees[i]};
  if(costs[k]?.()!==+shown){
   if(page==='house')houseDetail(i);else if(page==='staff')staff(i);else if(page==='cities')cities();else redraw();
   toast('报价已更新，请重新确认');return
  }
 }
 if(k==='close'){close();return}
 if(k==='return'){location.replace(location.pathname);return}
 if(k==='tab'){setFolded(false,false);tab=x;if(first(x))s.seen.push(x);redraw(true);save();return}
 if(k==='qty'){mode=i;redraw();return}
 if(k==='start'){setFolded(false,false);if(!E.owned(s))purchase(0,1,false);return}
 if(k==='buy'){purchase(i,j,false);return}
 if(k==='house'){houseDetail(i);return}
 if(k==='card'){const a=s.album[i];if(a)panel('best',E.names[i]+' · 最佳',card(a)+stat('所在城市',E.cities[a.c])+stat('累计找房',s.lifetime+' 套'),act('close','收下','green'));return}
 if(k==='apply'){
  const reserve=$('reserve').valueAsNumber;if(!E.assign(s,c,{reserve,budget:+$('budget').value,target:+$('target').value,on:o.on})){toast('请输入有效的保留金额');return}
  toast('托管已更新')
 }else if(k==='renovate'){const a=E.upgrade(s,c,i);if(!E.improve(s,c,i))return;toast('翻新完成　'+gain(a.gain))}
 else if(k==='hire'){if(!E.hire(s,c))return;toast('实习生已到岗')}
 else if(k==='expand'){if(!E.expand(s,c))return;toast('新增 1 个岗位')}
 else if(k==='promote'){if(!E.promote(s,c,i))return;toast('晋升为'+E.ranks[o.team[i]])}
 else if(k==='working'){o.on=!o.on;toast(o.on?'开始找房':'已暂停')}
 else if(k==='visit'){if(!s.offices[i])return;s.city=i;tab='houses';mode=1}
 else if(k==='open'){if(!E.open(s,i))return;s.city=i;tab='houses';mode=1;toast(E.cities[i]+'公司开业 · 送'+E.names[E.starts[i]])}
 else if(k==='auto'){if(i<s.skills[3])s.auto[i]=!s.auto[i];save();tech();return}
 else if(k==='tree'){openTree(i||0);return}
 else if(k==='focus'){focusTree=i;tree();return}
 else if(k==='node'){
  focusTree=i;
  if(E.award(s)&&j===plan[i]&&E.sum(plan)<s.points+E.award(s)){plan[i]++;tone(1)}
  else if(E.award(s)&&j===plan[i]-1)plan[i]--;
  else if(E.award(s)&&j>plan[i])toast('先点亮上一颗');
  else if(E.award(s)&&j===plan[i])toast('点数已用完，可撤回');
  tree();return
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
 else if(k==='take'){const a=E.collect(s);if(!a)return;toast('已领取 '+exact(a.amount))}
 else if(k==='quiet'||k==='sound'){s[k]=!s[k];save();effects();settings();return}
 else {
  const lookup={help,settings,ledger,odds,cities,away,staff,tech,budget};
  if(lookup[k])lookup[k](i);return
 }
 const resetPanel=k==='open'||k==='visit'||k==='rebirth';
 tone(1);save();close();
 if(resetPanel)setFolded(false,false);
 redraw(resetPanel)
}
function purchase(t,n,repeat){
 const result=E.buy(s,city(),t,n);if(!result)return false;
 const a=result.best;
 if(page)close();
 if(!repeat||a.q>=2)tone(a.q);
 save();redraw();Avenue.pop(t,result.gain);
 if(a.q>=3&&!quiet()&&!repeat){reveal(a)}
 else{
  const m=$('message');m.textContent=(a.q>=2?E.qual[a.q]+' · ':'')+E.names[t]+' ×'+n+'　'+gain(result.gain);
  m.className='on q'+a.q;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>m.className='',1300)
 }
 return true
}
function effects(){document.body.classList.toggle('quiet',quiet());paintMap(true)}
function stop(){
 if(!held)return;
 if(held.bought)ignore=performance.now()+390;
 clearTimeout(held.timer);held=null
}
$('list').addEventListener('pointerdown',e=>{
 const b=e.target.closest('[data-act^="buy:"]');
 if(!b||b.disabled||!e.isPrimary||e.button!==0)return;
 const [k,t,n]=b.dataset.act.split(':');stop();ignore=0;
 const h=held={x:e.clientX,y:e.clientY};
 function next(){
  if(held!==h||document.hidden||page||tab!=='houses')return stop();
  if(!h.bought){try{$('list').setPointerCapture(e.pointerId)}catch{return stop()}}
  if(!h.bought&&+b.dataset.cost!==E.quote(s,city(),+t,+n))return stop();
  if(!purchase(+t,+n,true))return stop();
  h.bought=true;h.timer=setTimeout(next,240)
 }
 h.timer=setTimeout(next,450)
});
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,stop,true);
document.addEventListener('pointermove',e=>{if(held&&Math.hypot(held.x-e.clientX,held.y-e.clientY)>18)stop()});
document.addEventListener('click',e=>{
 if(performance.now()<ignore&&e.target.closest('#list')){ignore=0;return}
 if(e.target===$('veil')){close();return}
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 action(b.dataset.act,b.dataset.cost)
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&page)close()});
function sync(){
 const old=E.maxType(s),n=s.automatic,was=s.offices.length,prev=E.rate(s),g=E.settle(s,Date.now());
 if(signature()!==prevKey)redraw();else refresh();
 if(g){save();away();return true}
 if(page==='tree'&&treeAward!==E.award(s))tree();
 if(page==='confirm'&&treeAward!==E.award(s)){tree();toast('新增天赋点，可继续分配')}
 if(E.maxType(s)>old){
  toast('解锁 '+E.names[E.maxType(s)]);
  if(!folded&&tab==='houses'&&!held&&!page)$('list').querySelectorAll('.homeRow')[E.maxType(s)]?.scrollIntoView({block:'nearest',behavior:quiet()?'instant':'smooth'})
 }else if(s.offices.length>was)toast(E.cities[was]+'分公司开业');
 else if(n!==s.automatic&&!page&&!quiet()&&prev<E.rate(s)){
  if(Date.now()-lastPing>3000){lastPing=Date.now();$('message').textContent='中介找房　'+gain(E.rate(s)-prev);$('message').className='on';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('message').className='',1400)}
 }
}
let lastPing=0;
function boot(){
 s=load();
 $('cashIcon').innerHTML=ico('coin',35);$('rentIcon').innerHTML=ico('rent',29);
 $('mapTools').firstElementChild.innerHTML=ico('settings',27);$('mapTools').lastElementChild.innerHTML=ico('gift',28);
 $('demo').onclick=null;
 Avenue.init($('avenue'));E.settle(s,Date.now());effects();save();
 if(preview==='#agents')tab='agents';
 if(preview==='#talents')tab='talents';
 redraw(true);
 if(s.gift)away();else if(preview==='#talents')openTree();else if(preview==='#villa'){s.money=2e8;s.myth=219;purchase(6,1,false)}
 document.addEventListener('visibilitychange',()=>{
  stop();if(document.hidden)save();else sync();paintMap(true)
 });
 window.addEventListener('hashchange',()=>location.reload());
 window.addEventListener('pagehide',()=>save());setInterval(()=>{if(!document.hidden)sync()},400);
 setInterval(()=>{if(!document.hidden)save()},5000)
}
boot()
})();
