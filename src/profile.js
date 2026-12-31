// Shares the main game's dialog and action dispatcher. The card renders existing 3D assets.
function makeProfile({E,get,host,panel,act,art,models,money,tick,fmt,save,toast,tone,$,page,refreshUI,owned,rights,manage}){
 const H=E.honors,service=HonorTap.connect(host,H.tap);
 let user=null,request=null,view='home',tab='growth',pos=0,badge='',fresh=false,lastCount=0;
 const portrait=n=>'<i class="honorFace">'+art(n,0,'a')+'</i>';
 const worn=h=>H.byId.get(h.wear);
 const paintPhoto=el=>{
  if(!el||!user?.url)return;
  const image=new Image();image.alt='';image.referrerPolicy='no-referrer';
  image.onload=()=>{if(el.isConnected&&rights.can('avatar'))el.replaceChildren(image)};
  image.src=user.url
 };
 function drawAvatar(){
  const h=get()?.honors;if(!h)return;
  const item=worn(h),btn=$('landlord'),key=[h.face,h.wear,!!user,fresh].join(':');
  if(btn.dataset.state===key)return;
  btn.dataset.state=key;
  btn.classList.toggle('newPin',fresh);
  btn.setAttribute('aria-label','房东主页'+(item?'，'+item.title:'')+(fresh?'，有新称号':''));
  btn.innerHTML=portrait(h.face)+(item?'<i class="lapel">'+honorPin(item,19)+'</i>':'');
  models(btn);paintPhoto(btn.firstElementChild)
 }
 // Only spend display time on the street. Native dialogs, the camera and other
 // tabs can cover a new medal for longer than its entire animation.
 const news=$('honorNews'),pending=[];
 let showing=null,left=0,lastTick=0;
 function resetNews(){
  pending.length=0;showing=null;news.hidden=true;news.replaceChildren();lastTick=0
 }
 function tickNews(){
  if(!showing&&!pending.length)return;
  const now=performance.now();
  if(document.hidden||page()||$('play').inert||!owned()||
     $('toast').classList.contains('on')){
   news.hidden=true;lastTick=0;return
  }
  if(lastTick)left-=Math.min(500,now-lastTick);
  if(showing&&left<=0){showing=null;news.hidden=true}
  if(!showing&&!pending.length)return;
  // Keep the badge clear of the wallet, the TapTap controls and the purchase strip.
  const box=id=>$(id).getBoundingClientRect(),world=box('world'),deck=box('deck');
  const right=deck.left>world.left+160&&deck.top<world.bottom/2?Math.min(deck.left,world.right):world.right;
  let top=box('corner').bottom+9;
  const tools=box('mapTools');
  if(tools.bottom>top&&tools.left<world.left+(right-world.left)/2+158)top=tools.bottom+6;
  const bottom=Math.min(box('lens').top,deck.left<160?deck.top:world.bottom);
  const compact=bottom-top<92||right-world.left<315;
  if($('message').classList.contains('on')&&box('message').top<top+(compact?65:85)){
   news.hidden=true;lastTick=0;return
  }
  news.style.top=(top-world.top)+'px';
  news.style.right=(world.right-right)+'px';
  news.classList.toggle('compact',compact);
  if(!showing){
   showing=pending.shift();left=pending.length?2400:3300;
   const item=showing,kind=item.kind==='hidden'?'隐藏成就解锁':item.kind==='city'?'城市成就解锁':item.kind==='garage'?'跑车成就解锁':'成就解锁';
   news.innerHTML='<div class="honorPrize"><i class="prizePin">'+honorPin(item,70)+'</i>'+
    '<div class="prizeName"><small>'+kind+'</small><b>'+item.title+'</b></div>'+
    '<div class="prizeBonus"><small>'+(item.effect?H.effects[item.effect]:'房租待领')+'</small><b>+'+item.points/10+'%</b></div></div>';
   if(!get().quiet)tone(3)
  }
  lastTick=now;news.hidden=false
 }
 function changed(items,initial=false){
  const h=get().honors;
  if(initial){badge='';lastCount=h.got.length;fresh=false;resetNews()}
  if(items.length&&!initial){
   fresh=true;
   pending.push(...items.slice().sort((a,b)=>b.rank-a.rank));
   // A rare deed can open on this same click. Let the dialog take priority.
   queueMicrotask(tickNews)
  }
  drawAvatar();
  if(page()==='profile'&&h.got.length!==lastCount){
   if(view==='home')home();
   if(view==='book')book(tab,$('dialog').querySelector('.content').scrollTop)
  }
  lastCount=h.got.length
 }
 function show(title,body,foot=''){
  panel('profile',title,body,foot,'passport')
 }
 const action=(key,text,cl='plain',more='')=>act('honor:'+key,text,cl,false,more);
 const back=()=>action('home',token('back',18)+'房东主页');
 function home(){
  view='home';fresh=false;drawAvatar();
  const s=get(),h=s.honors,t=worn(h),b=H.bonus(s);
  const at=E.cities[s.city],cnt=h.got.length;
  const roof=Math.max(0,s.offices[s.city].h.reduce((last,h,i)=>h?i:last,0));
  const recent=h.got.slice(-4).reverse().map(key=>{
   const x=H.byId.get(key);
   return action('item:'+key,honorPin(x,46)+'<small>'+x.title+'</small>','souvenir')
  }).join('');
  const first=H.list[0];
  const stats=[['累计收租',money(E.totalIncome(s))],['最高秒租','¥'+tick(E.peakRate(s))],['累计买房',fmt(s.lifetime)+' 套'],['重生次数',s.runs+' 次']];
  show('房东主页',
   '<div class="idPass">'+action('face',portrait(h.face)+'<small>换头像</small>','passFace')+
   '<div class="landName"><bdi id="landName"></bdi>'+
   action('all',t?honorPin(t,26)+t.title:'选择称号','wornTitle')+
   '<small>'+at+' · 第 '+(s.runs+1)+' 轮</small></div>'+
   '<div class="passRoof">'+art(roof,s.city)+'</div></div>'+
   GarageUI.profile(s,act)+
   '<div class="powerRow">'+['称号加租','离线加成','中介提速'].map((x,i)=>'<div><b>+'+(i?b[i]:s.book.honor)/10+'%</b><small>'+x+'</small></div>').join('')+'</div>'+
   (b[0]>s.book.honor?act('rentTitle','领取全城租金 +'+((b[0]-s.book.honor)/10)+'% · 重生自动领','gold titleClaim'):'')+
   '<div class="bioGrid">'+stats.map(([name,v])=>'<div><small>'+name+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+
   '<div class="pinLabel">最近解锁 <small>图鉴 '+s.album.filter(Boolean).length+' / 60　金印 '+E.sealCount(s)+' / 12</small></div>'+
   (recent?'<div class="souvenirs">'+recent+'</div>':action('item:'+first.id,honorPin(first,42)+'买下第一套房，解锁「初来乍到」','pinTeaser')),
   (service?action('native',token('trophy',20)+'TapTap 成就'):'')+action('all','称号册　'+cnt+' / '+H.list.length,'gold'));
  $('landName').textContent=user?.name||'小房东';
  paintPhoto($('dialog').querySelector('.honorFace'))
 }
 const tabs={growth:'成长',city:'城市',garage:'跑车',hidden:'隐藏',owned:'已获得'};
 function book(key=tab,scroll=0){
  if(!Object.hasOwn(tabs,key))return;
  tab=key;view='book';
  const s=get(),m=H.stats(s,E),all=new Set(s.honors.got);
  const entries=tab==='owned'?s.honors.got.slice().reverse().map(id=>H.byId.get(id)):
   H.list.filter(x=>x.kind===tab).sort((a,b)=>Number(all.has(b.id))-Number(all.has(a.id))||
    (tab==='growth'&&!all.has(a.id)?(m[b.metric]/b.goal-m[a.metric]/a.goal||a.goal-b.goal):0));
  const card=t=>{
   const has=all.has(t.id),hidden=t.kind==='hidden'&&!has,wear=t.id===s.honors.wear;
   const pct=Math.min(100,100*m[t.metric]/t.goal);
   return action('item:'+t.id,honorPin(t,45,hidden)+'<span><b>'+(hidden?'隐藏称号':t.title)+'</b>'+
    '<small>'+(has?t.reward:hidden?t.hint:t.desc)+'</small>'+
    (wear?'<em>佩戴中</em>':has?'<em>已解锁</em>':hidden?'':'<i class="pinMeter"><i style="width:'+pct+'%"></i></i>')+'</span>',
    'pinBox r'+t.rank+(has?' unlocked':'')+(wear?' worn':''))
  };
  const buttons=Object.entries(tabs).map(([k,label])=>action('tab:'+k,label,k===tab?'green':'plain','aria-pressed="'+(k===tab)+'"')).join('');
  show('称号册 · '+all.size+' / '+H.list.length,
   '<div class="pinHead"><div class="pinTabs">'+buttons+'</div><small>房租加成在头像页领取，重生自动领取。</small></div>'+
   (entries.length?'<div class="pinGrid">'+entries.map(card).join('')+'</div>':'<div class="noPin">'+token('key',58)+'买下第一套房，拿到第一个称号。</div>'),back());
  $('dialog').querySelector('.content').scrollTop=scroll
 }
 let origin='home';
 function detail(id){
  const t=H.byId.get(id);if(!t)return;
  if(view!=='detail'){
   origin=view;pos=$('dialog').querySelector('.content').scrollTop
  }
  badge=id;view='detail';
  const s=get(),h=s.honors,has=h.got.includes(id),w=h.wear===id,secret=t.kind==='hidden'&&!has;
  const n=H.stats(s,E)[t.metric];
  show(tabs[t.kind]+'称号','<div class="pinHero r'+t.rank+'">'+honorPin(t,110,secret)+
    '<span>'+H.grades[t.rank]+(host&&H.tap.includes(t)?' · TapTap 成就':'')+'</span>'+
    '<h2>'+(secret?'神秘房东':t.title)+'</h2><b>'+t.reward+'</b>'+
    '<div>'+(secret?'线索 · '+t.hint:t.desc)+'</div>'+
    (has?'<small>'+(t.effect===0?'到房东主页领取，重生自动领取':'加成已生效，重生后保留')+'</small>':secret?'':'<i class="pinMeter"><i style="width:'+Math.min(100,100*n/t.goal)+'%"></i></i><small>'+fmt(Math.floor(n))+' / '+fmt(t.goal)+'</small>')+'</div>',
    action('back','返回')+(has?action('wear',w?'取消佩戴':'佩戴称号','gold'):''))
 }
 function faces(){
  view='faces';
  show('更换头像','<div class="faceGrid">'+Array.from({length:8},(_,i)=>action('pick:'+i,portrait(i),
   !user&&get().honors.face===i?'chosenFace':'','aria-label="房东头像 '+(i+1)+'"')).join('')+'</div>'+
   (typeof host?.getUserInfo==='function'?'<p>授权后，本次游戏可显示你的 TapTap 昵称和头像。切换游戏头像即可恢复默认昵称。</p>'+
    action('tap',request?'正在读取…':user?'管理平台头像':'使用 TapTap 昵称和头像','green useTap'):''),
   back())
 }
 async function identity(interactive=false){
  if(!rights.can('avatar')||!host||user||request||(!interactive&&!owned()))return;
  const job=request={};
  const active=()=>request===job&&(interactive||owned())&&rights.can('avatar');
  try{
   const data=await HonorTap.profile(host,{interactive,verified:true});
   if(!data||!active())return;
   user=data;delete $('landlord').dataset.state;drawAvatar();
   if(page()==='profile'&&['home','faces'].includes(view))home()
  }catch{
   if(active()){
    await rights.save({...rights.values,avatar:false});
    if(interactive)return '未获取资料，继续使用游戏头像'
   }
  }finally{if(request===job){request=null;if(page()==='profile'&&view==='faces')faces()}}
 }
 function clearIdentity(){
  user=request=null;
  if(get())drawAvatar()
 }
 function route(k,x){
  if(k==='home'){home();return}
  if(page()!=='profile')return;
  if(k==='face')faces();
  if(k==='pick'&&view==='faces'&&/^[0-7]$/.test(x)){
   const h=get().honors,old=h.face;
   h.face=+x;
   if(!save()){h.face=old;return}
   if(rights.values.avatar)rights.save({...rights.values,avatar:false});
   clearIdentity();home()
  }
  if(k==='tap')manage('avatar');
  if(k==='native'){
   if(!rights.can('honors'))manage('honors');
   else if(!service?.open())toast('成就服务暂不可用')
  }
  if(k==='all')book('growth');
  if(k==='tab')book(x);
  if(k==='item')detail(x);
  if(k==='back')origin==='home'?home():book(tab,pos);
  if(k==='wear'&&view==='detail'){
   const s=get(),item=H.byId.get(badge),old=s.honors.wear;
   if(!item||!H.wear(s,old===badge?'':badge))return;
   if(!save()){H.wear(s,old);return}
   tone(1);home();refreshUI();toast(old===badge?'已取消佩戴':'已佩戴 · '+item.title)
  }
 }
 function tickProfile(){
  tickNews();
  if(page()!=='profile')return;
  if(view==='detail'&&badge&&get().honors.got.includes(badge)&&!$('dialog').querySelector('[data-act="honor:wear"]'))detail(badge)
 }
 return {changed,route,tickProfile,identity,clearIdentity,display:()=>rights.can('avatar')?user:null,send:()=>rights.can('honors')&&service?.sync(get().honors.got)}
}
