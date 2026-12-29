function readWalkBook(key,seals){
 let raw;
 try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const b=WalkClock.clean(raw);
 // A photo or album write can fail after the wallet has been saved.
 seals?.forEach((amount,id)=>{if(amount)b.marks[id]=2});
 return b
}
function makeWalk({root,s,E,canWrite=()=>true,sync,save,focusHome,quiet,tone,toast,price,tick,money,modal,storeKey,change,buy,deal}){
 const C=WalkClock,$=sel=>root.querySelector(sel),places=C.places;
 const btn=(a,label,cl='',attr='')=>'<button class="'+cl+'" data-w="'+a+'" '+attr+'>'+label+'</button>';
 const icons={
  camera:'<rect x="11" y="6" width="17" height="13" rx="3" fill="#ffd761"/><rect x="3" y="11" width="34" height="24" rx="6" fill="#50b9a1"/><path d="M4 18H36V25H4" fill="#176962" stroke="none"/><circle cx="20" cy="23" r="10" fill="#fff6d4"/><circle cx="20" cy="23" r="6" fill="#34617a"/><circle cx="18" cy="21" r="2.1" stroke="none" fill="#fff"/><path d="M31 15h1"/>',
  sun:'<path d="M20 2V6M20 34V38M2 20H6M34 20H38M7 7l3 3M30 30l3 3M7 33l3-3M30 10l3-3" stroke-width="3.1"/><circle cx="20" cy="20" r="10.6" fill="#ffcc32"/><path d="M13 19q1-5 6-6" stroke="#fff7b0"/>',
  moon:'<path d="M28 32A16 16 0 0 1 12 5Q11 24 32 26Z" fill="#ffcf59"/><path d="M28 4L31 10L37 12L31 15L28 20L26 15L19 12L26 10Z" fill="#fff1a3"/>',
  rain:'<path d="M11 26C-2 25 0 12 10 13Q14-2 27 10Q38 10 35 22Q33 26 28 26Z" fill="#d3efff"/><path d="M13 30l-3 5M22 30l-3 5M31 30l-3 5" stroke="#248eaf" stroke-width="3.7"/>',
  map:'<path d="M3 9L14 5L26 9L37 5V31L26 35L14 31L3 35Z" fill="#ffc765"/><path d="M14 6V31L26 35V9Z" fill="#fff5ce"/><path d="M5 25L17 20L25 24L35 19V29L26 33L14 29L5 32Z" fill="#75c496" stroke="none"/><path d="M23 22Q8 8 22 3Q38 3 23 22Z" fill="#ff6742"/><circle cx="23" cy="10" r="2.9" fill="#fff"/>',
  target:'<circle cx="20" cy="20" r="13" fill="#e6f6de"/><circle cx="20" cy="20" r="5" fill="#3cb496"/><path d="M20 2v8M20 30v8M2 20h8M30 20h8"/>'
 };
 const icon=(a,k=28)=>icons[a]?'<svg aria-hidden="true" width="'+k+'" height="'+k+'" viewBox="0 0 40 40" fill="none" stroke="#3b3026" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.45">'+icons[a]+'</svg>':token(a,k);
 const weather=e=>icon(e.rain?'rain':e.phase===3?'moon':'sun',30);
 root.innerHTML='<canvas class="w-land" aria-label="惠州江畔街景"></canvas><canvas class="w-motion"></canvas><canvas class="w-sky"></canvas><div class="w-pins"></div><div class="w-head"></div><div class="w-zoom"></div><div class="w-dock"></div><div class="w-overlay" hidden></div><div class="w-flash"></div>';
 const V=walkView(root,{press,quiet}),overlay=$('.w-overlay');
 let book=C.clean(),floor=null,subject=null,map=false,dialog='',tab=0,raf=0,stamp=0,started=0,active=false,stats='',shown=0,warn=false,needle=0;
 const homes=()=>E.portfolio(s(),0).total,total=()=>book.marks.filter(Boolean).length,golds=()=>book.marks.filter(x=>x===2).length;
 const state=()=>({...book,total:total(),homes:homes(),level:s().offices[0].h[0]?.lv||0,e:C.sky(book.slot),map,subject,floor});
 function write(){
  if(!canWrite())return;
  try{localStorage.setItem(storeKey,JSON.stringify({...book,elapsed:Math.floor(book.elapsed)}))}
  catch{if(!warn)toast('风物册未能保存');warn=true}
 }
 // Save camera frames separately, never blocking the original rent save on quota errors.
 function photoKey(id){return storeKey+'_pic_'+id}
 function saveFrame(id,url){
  if(!canWrite())return;
  try{
   if(url.length>110000)throw Error('size');
   localStorage.setItem(photoKey(id),JSON.stringify([book.slot,url]))
  }catch{toast('已记录收藏，本次照片未能保存')}
 }
 function frame(id,small=false){
  if(!book.marks[id])return '';
  try{
   const [slot,url]=JSON.parse(localStorage.getItem(photoKey(id)));
   if(!Number.isInteger(slot)||slot<0||slot>11||typeof url!=='string'||!/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/=]+$/.test(url))return '';
   const e=C.sky(slot);
   const img='<img class="w-photo" alt="'+places[id].name+'" src="'+url+'">';
   return small?img:'<div class="w-souvenir">'+img+'<span>'+e.label+' · '+e.weather+'</span></div>'
  }catch{return ''}
 }
 function open(){
  if(active)return;
  book=readWalkBook(storeKey,s().seals);
  active=true;root.hidden=false;document.body.classList.add('walking');change(true);
  floor=subject=null;map=false;dialog='';root.inert=false;stamp=0;repaint(true);loop()
 }
 function leave(discard=false){
  if(!discard)write();close();active=false;root.hidden=true;cancelAnimationFrame(raf);V.release();
  document.body.classList.remove('walking');change(false)
 }
 function sig(){return [homes(),s().offices[0].h[0]?.lv,book.slot].join('/')}
 function refresh(){
  if(!active)return;
  if(sig()!==stats)repaint();
  const a=$('.w-money'),b=$('.w-rate');
  if(a)Numbers.amount(a,money(s().money));
  if(b)b.textContent='+'+tick(E.rate(s()))+'/秒';
  const rent=$('.w-current');if(rent)rent.textContent='每秒租金 ¥'+tick(E.local(s(),0));
  const preview=$('.w-preview');
  if(preview)preview.textContent='金印 +'+money(E.sealQuote(s(),subject))+' · 惠州房租 +1%';
  if(dialog==='payout')updateTarget();
  if($('.w-sec'))$('.w-sec').textContent=Math.ceil(C.period-book.elapsed)+' 秒'
 }
 function loop(){
  if(!active||document.hidden)return;
  const now=performance.now(),dt=stamp?(now-stamp)/1000:0;stamp=now;
  if(!modal()&&!dialog){
   if(subject==null&&floor==null){
    C.advance(book,dt);
    if(sig()!==stats){write();repaint()}
   }
   if(subject!=null){
    needle=quiet()?.5:C.focus(now-started);
    const marker=$('.w-meter i');if(marker)marker.style.left=(needle*100)+'%'
   }
   V.draw(now/1000)
  }
  raf=requestAnimationFrame(loop)
 }
 function thumbnail(canvas,id){
  const m=new Mini.Mesh();Quay.item(m,id,0,0,0);
  const data=m.seal(),a=.58,b=.46;let left=1e3,right=-1e3,top=1e3,low=-1e3;
  for(let i=0;i<data.length;i+=6){
   const x=data[i],y=data[i+1],z=data[i+2],u=x*Math.cos(a)-y*Math.sin(a),v=(x*Math.sin(a)+y*Math.cos(a))*Math.sin(b)-z*Math.cos(b);
   left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);low=Math.max(low,v)
  }
  canvas.width=canvas.height=218;
  const k=185/Math.max(right-left,low-top);
  Mini.paint(canvas,data,{yaw:a,pitch:b,mid:0,scale:k,dx:-k*(left+right)/2,dy:-k*(top+low)/2})
 }
 const thumb=id=>'<canvas class="w-art" data-art-id="'+id+'"></canvas>';
 const notice=(title,body)=>'<div class="w-label"><b>'+title+'</b><small>'+body+'</small></div>';
 function header(r){
  const {e}=r,home=floor!=null;
  const place=subject!=null?'取景':home?['一楼 · 茶室','二楼 · 起居室','天台 · 花园'][floor]:map?'惠州 · 江湾':'惠州 · 水东街';
  $('.w-head').innerHTML='<div class="w-loc">'+btn(subject!=null||home||map?'street':'map',icon(subject!=null||home||map?'back':'map',29)+place,'w-sign')+
    btn('deal',icon('coin',26)+'<b class="w-money"></b><small class="w-rate"></small><span class="w-buylabel">买房</span>','w-funds')+'</div>'+
    (subject!=null?btn('street',icon('close',23),'w-circle','aria-label="退出取景"'):btn('clock',weather(e)+notice(e.label,e.time+' · '+e.weather)+'<span class="w-sec"></span>','w-weather'));
  $('.w-zoom').innerHTML=map||subject!=null?'':btn('in','+','','aria-label="放大"')+btn('recenter','100%','','aria-label="回正视角"')+btn('out','−','','aria-label="缩小"');
  $('.w-zoom').hidden=map||subject!=null
 }
 function markers(r){
  const pin=(a,x,y,z,label,cl,name)=>btn(a,label,'w-pin '+cl,'data-x="'+[x,y,z].join(',')+'" aria-label="'+name+'"');
  let html='';
  if(floor==null&&subject==null){
   if(map){
    for(const [i,p] of [[0,['骑楼街',0,-3,5.1]],[1,['西山塔',-14,-12,10]],[2,['石拱桥',-19,13,2.5]],[3,['望江亭',8.4,5.1,4.3]],[4,['东江渡口',-4,13,1.3]]])html+=pin('jump:'+i,p[1],p[2],p[3],p[0],'w-place',p[0])
   }else{
    html+=pin(r.homes?'home':'deal',0,-2.77,5.94,icon(r.homes?'home':'key',30),'w-main',r.homes?'进小楼':'看房');
    for(const p of places.filter(p=>p.when(r.e)).sort((a,b)=>book.marks[a.id]-book.marks[b.id])){
     const lock=p.need>r.homes,done=book.marks[p.id]===2;
     html+=pin((lock?'info:':'photo:')+p.id,p.x,p.y,p.z+.31,icon(lock?'lock':done?'check':'camera',26),lock?'w-off':done?'w-got':'',p.name)
    }
   }
  }
  $('.w-pins').innerHTML=html
 }
 function nav(r){
  const n=r.total,buttons=[['map','map','全城'],['home','home','小楼'],['album','album','风物册'],['manage','city','回经营']];
  return '<div class="w-nav">'+buttons.map(([a,i,name])=>btn(a===('map')&&map?'street':a,icon(i,33)+'<span>'+(a==='map'&&map?'回老街':name)+'</span>'+(a==='album'?'<em>'+n+'/12</em>':''),((a==='map'&&map)||(a==='home'&&floor!=null))?'w-here':'')).join('')+'</div>'
 }
 function mission(r){
  if(map)return '<div class="w-quest">'+icon('map',39)+notice('江湾全景','选一处地标，前往近景')+btn('landmarks','选地标','w-action')+'</div>';
  if(floor!=null)return '<div class="w-quest w-level">'+btn('floors',icon('home',35)+notice(['茶室','起居室','花园'][floor],book.marks.slice(4*floor,4*floor+4).filter(Boolean).length+' / 4 件展品'))+
    '<div>'+['一楼','二楼','天台'].map((s,i)=>btn('floor:'+i,s,floor===i?'w-chosen':'')).join('')+'</div></div>';
  if(!r.homes){
   shown=E.quote(s(),0,0,1);
   return '<div class="w-quest">'+icon('key',45)+notice('买下第一套房','毛坯房 · 每秒 +¥'+tick(E.boost(s(),0,0))+' 起')+btn('buy','买房 '+price(shown),'w-action')+'</div>'
  }
  return '<div class="w-quest">'+icon('home',41)+notice('惠州 · '+r.homes+' 套房','<span class="w-current"></span>')+
   btn('manage','继续买房','w-action')+'</div>'
 }
 function repaint(reset=false){
  stats=sig();const r=state();
  root.classList.toggle('in-room',floor!=null);root.classList.toggle('shooting',subject!=null);
  root.dataset.phase=r.e.phase;
  header(r);markers(r);
  $('.w-dock').innerHTML=subject==null?mission(r)+nav(r):
   '<div class="w-quest w-shoot">'+notice(places[subject].name,book.marks[subject]===2?'金印已到手 · 重拍留念':(quiet()?'按快门领红包':'指针进入金色区时拍照')+'<strong class="w-preview"></strong>')+
   '<div class="w-meter"><i></i></div>'+btn('shoot',icon('camera',28)+'拍照','w-action')+'</div>';
  V.sync(r,reset);refresh()
 }
 function panel(title,body,foot='',id='info'){
  dialog=id;overlay.hidden=false;
  overlay.innerHTML='<section role="dialog" aria-modal="true" aria-label="'+title+'" class="w-paper"><div class="w-title"><h2>'+title+'</h2>'+btn('close',icon('close',24),'w-circle','aria-label="关闭"')+'</div><div class="w-scroll">'+body+'</div>'+(foot?'<div class="w-foot">'+foot+'</div>':'')+'</section>';
  for(const c of overlay.querySelectorAll('[data-art-id]'))thumbnail(c,+c.dataset.artId);
  for(const el of root.children)if(el!==overlay)el.inert=true;
  overlay.querySelector('button')?.focus({preventScroll:true})
 }
 function close(){
  dialog='';overlay.hidden=true;overlay.replaceChildren();
  for(const el of root.children)el.inert=false;stamp=0
 }
 function clock(){
  const e=C.sky(book.slot);
  const grid=C.days.map((day,d)=>'<h3>'+day+'</h3><div class="w-slots">'+C.phases.map((phase,j)=>{
   const f=C.sky(d*4+j),ready=places.filter(p=>p.when(f)&&book.marks[p.id]<2&&p.need<=homes()).length;
   return btn('time:'+f.slot,weather(f)+'<b>'+phase+'</b><small>'+(e.slot===f.slot?'此刻':ready?ready+' 处可拍':f.weather)+'</small>',e.slot===f.slot?'w-chosen':'')
  }).join('')+'</div>').join('');
  panel('等一等天色',grid+'<p>每 45 秒换一景。选时段直接前往，租金和合约时间照常计算。</p>','','clock')
 }
 function album(t=tab){
  tab=t;const n=total(),i=Math.floor(n/3);
  const guide='<div class="w-reward w-seal-guide">'+icon('coin',32)+notice(golds()?'惠州房租永久 +'+golds()+'%':'首枚金印至少领 ¥64',golds()+' / 12 枚金印 · '+(golds()?'已领 '+money(E.sum(s().seals)):'每枚加租 1%'))+btn('prizes','奖励','w-small')+'</div>'+
    '<div class="w-milestone">'+(n===12?'图鉴集齐 · 每晚看烟花':n+' / '+(3*(i+1))+' 张 · '+C.prizes[i])+'</div>';
  const tabs='<div class="w-tabs">'+C.topics.map((label,j)=>btn('tab:'+j,label,tab===j?'w-chosen':'')).join('')+'</div>';
  const rows=places.filter(p=>p.topic===tab).map(p=>{
   const a=book.marks[p.id];
   return btn('info:'+p.id,(frame(p.id,true)||thumb(p.id))+notice(p.name,a?p.gift+' · '+['一楼','二楼','天台'][Math.floor(p.id/4)]:p.hint)+'<em>'+(a===2?'金印':a?'已收录':p.need>homes()?p.need+' 套房':p.when(C.sky(book.slot))?'可拍':'线索')+'</em>','w-row '+(!a?'w-missing':a===2?'w-gold':''))
  }).join('');
  panel('水东街风物册',guide+tabs+rows,'','album')
 }
 function prizes(){
  const n=total();
  panel('收藏奖励','<div class="w-reward w-seal-guide">'+icon('coin',36)+notice('金印 '+golds()+' / 12 · 惠州房租 +'+golds()+'%','红包累计 +'+money(E.sum(s().seals||[])))+'</div>'+
   '<p>每处风物首次拿金印，送 8 秒惠州租金，首枚至少 ¥64。每枚永久加租 1%，集齐加租 12%。</p><h3>照片收藏</h3>'+C.prizes.map((s,i)=>'<div class="w-reward">'+icon(n>i*3+2?'check':'gift',37)+notice(s,n>i*3+2?'已解锁':n+' / '+(3*i+3)+' 张')+'</div>').join(''),btn('album','回风物册','w-action'))
 }
 // Use the player's earmarked home first, then the same next step as the main guide.
 function target(){
  const a=s(),goal=a.plan||RentalGoals.next(E,a),c=goal?.c??0,t=goal?.t??E.maxType(a,0);
  const fix=goal?.kind==='renovate';
  return {t,fix,name:(c?E.cities[c]+' · ':'')+E.label(c,t),cost:fix?goal.cost:E.price(a,c,t)}
 }
 function updateTarget(){
  const {fix,name,cost}=target(),funds=s().money,gap=cost-funds;
  $('.w-aim').textContent=(fix?'翻新':'买')+name;
  $('.w-gap').textContent=gap>0?'还差 '+price(gap):fix?'够翻新了':'房款已攒够';
  $('.w-bar i').style.width=Math.min(100,100*funds/cost)+'%';
  const b=$('[data-w="invest"]');
  b.textContent=fix?'去翻新':'去买房'
 }
 function payout(id,receipt,spot,guest,milestone){
  const p=places[id],{amount,before,after}=receipt;
  const picture=frame(id,true);
  const item=homes()?btn('floor:'+Math.floor(id/4),picture+notice(p.name,p.gift+' · '+spot)+icon('next',17),'w-keepsake'):'<div class="w-keepsake">'+picture+'<b>'+p.name+'</b></div>';
  const prize='<div class="w-jackpot"><div class="w-imprint">'+thumb(id)+'<span>金印</span></div>'+
   '<div class="w-paid"><b>租金红包已到账</b><strong>+'+money(amount)+'</strong></div></div>';
  const lift='<div class="w-lift"><b>惠州房租永久 +'+golds()+'%</b>'+
   (before&&tick(before)!==tick(after)?'<span>每秒 ¥'+tick(before)+' → ¥'+tick(after)+'</span>':'')+'</div>';
  const plan='<div class="w-plan">'+icon('key',24)+'<b class="w-aim"></b><b class="w-gap"></b><div class="w-bar"><i></i></div></div>';
  panel('第 '+golds()+' 枚金印',prize+lift+item+milestone+guest+plan,btn('street','继续逛','w-plain')+btn('invest','去买房','w-action'),'payout');
  updateTarget();
  if(!quiet()){
   $('.w-imprint span').animate?.([{opacity:0,transform:'scale(2.2) rotate(-25deg)'},{opacity:1,transform:'scale(.91) rotate(-12deg)',offset:.72},{transform:'scale(1) rotate(-12deg)'}],{duration:340,delay:110,fill:'backwards'});
   const funds=s().money,limit=target().cost,from=Math.max(0,funds-amount)/Math.min(funds,limit);
   if(from<1)$('.w-bar i').animate?.([{transform:'scaleX('+from+')'},{transform:'scaleX(1)'}],{duration:620,delay:210,fill:'backwards',easing:'ease-out'});
   Rewards.play('take',$('.w-paid strong'),0,1,180,$('.w-money'))
  }
 }
 function info(id,result=null,receipt=null){
  const p=places[id],n=total(),mark=book.marks[id],wait=C.next(id,book.slot),locked=p.need>homes(),ready=wait===book.slot;
  tab=p.topic;
  const scene=locked?'持有 '+p.need+' 套惠州房产后出现，现有 '+homes()+' 套。':ready?'现在就能拍到。':'下一次出现在'+C.sky(wait).label+'。';
  const title=result?(result.first?'新收录 · ':'重拍 · ')+p.name:p.name;
  const reward=result?.first&&n%3===0?'<div class="w-reward">'+icon('gift',35)+'已解锁 · '+C.prizes[n/3-1]+'</div>':'';
  const spot=['一楼茶室','二楼起居室','天台花园'][Math.floor(id/4)];
  const guest=mark&&p.topic===1&&homes()>=p.need?btn('invite:'+id,book.guest===id?'已入住二楼':book.guest!=null?'换住二楼 · 仅一位':'邀请住进二楼','w-plain'):'';
  if(receipt){payout(id,receipt,spot,guest,reward);return}
  const display=frame(id)+'<div class="w-display '+(mark===2?'w-gold':'')+'">'+thumb(id)+notice(mark?(mark===2?'金印 · ':'')+p.gift:p.hint,mark?p.story:scene)+'</div>'+reward;
  const go=btn(locked?'deal':'go:'+id,locked?'去买房':ready?mark===1?'再拍金印':mark?'重拍':'去拍照':'等到此时','w-action');
  const benefit=mark===2?'已领 '+money(s().seals[id])+' · 惠州房租永久 +1%':locked?'':(quiet()?'拍照':'拍中金色区')+'领 '+money(E.sealQuote(s(),id))+' · 惠州房租 +1%';
  const text=benefit?'<div class="w-benefit">'+icon('coin',24)+benefit+'</div>':'';
  panel(title,display+text+guest,btn(result?'street':'album',result?'继续逛':'风物册','w-plain')+
   (mark&&homes()?btn('floor:'+Math.floor(id/4),'看展品','w-plain'):'')+(result&&mark===2?btn('album','风物册','w-action'):go))
 }
 function floors(){
  const guest=book.guest!=null?places[book.guest].name:'还没有入住的街坊';
  panel('我的小楼','<div class="w-reward">'+icon('home',39)+notice('惠州 · '+homes()+' 套',guest)+'</div>'+
    ['一楼茶室','二楼起居室','天台花园'].map((a,i)=>btn('floor:'+i,icon('album',30)+notice(a,book.marks.slice(i*4,i*4+4).filter(Boolean).length+' / 4 件展品')+icon('next',18),'w-row')).join('')+
   '<p>每拍到一处新风物，就会多一件展品。拍到有缘租客后，可以邀请一位住进二楼。</p>',btn('tab:1','邀请租客','w-plain')+btn('deal','买房与翻新','w-action'))
 }
 function scene(f=null,p=null,wide=false){
  close();floor=f;subject=p;map=wide;started=performance.now();needle=0;repaint(true)
 }
 function press(action,id){
  if(modal()||!active)return;
  switch(action){
   case 'close':close();break;
   case 'clock':clock();break;
   case 'time':book.slot=id;book.elapsed=0;write();scene();break;
   case 'map':scene(null,null,true);break;
   case 'landmarks':panel('江湾地标',['骑楼街','西山塔','石拱桥','望江亭','东江渡口'].map((name,i)=>btn('jump:'+i,icon(i?'map':'home')+notice(name,['小楼与早茶摊','晴朗黄昏看塔影','入夜看桥灯','雨天听檐下滴水','花灯节看龙舟'][i])+icon('next',18),'w-row')).join(''));break;
   case 'street':scene();break;
   case 'jump':scene();V.jump(...[[0,-3,3,1.18],[-14,-12,5.4,1.13],[-19,13,2.17,1.19],[8.45,5.1,2.56,1.58],[-4,13,1.3,1.46]][id]);break;
   case 'manage':leave();break;
   case 'invest':{
    const {t}=target();leave();focusHome(t);break
   }
   case 'in':V.step(.25);break;
   case 'out':V.step(-.25);break;
   case 'recenter':V.step(0);break;
   case 'buy':{
    if(shown!==E.quote(s(),0,0,1)){repaint();toast('报价已更新，请重新确认');break}
    buy(shown);if(homes())toast('已出租，租金自动到账');break
   }
   case 'deal':close();deal();break;
   case 'home':if(!homes()){deal();break}if(floor!=null)floors();else scene(0);break;
   case 'floors':floors();break;
   case 'floor':if(homes())scene(id);else{close();deal()}break;
   case 'invite':if(book.marks[id]&&homes()>=places[id].need){book.guest=id;write();scene(1);toast(places[id].name+'已入住二楼')}break;
   case 'album':album();break;
   case 'tab':album(id);break;
   case 'prizes':prizes();break;
   case 'info':info(id);break;
   case 'go':book.slot=C.next(id,book.slot);book.elapsed=0;write();
   case 'photo':if(!places[id].when(C.sky(book.slot))||homes()<places[id].need){info(id);break}scene(null,id);break;
   case 'shoot':{
    if(subject==null||!canWrite())return;
    // Judge the position the player saw, even on a slow frame.
    const id=subject,hit=quiet()||Math.abs(needle-.5)<=.165;
    if(sync())return;
    const r=C.shoot(book,id,homes(),hit);
    if(!r){scene();break}
    const receipt=hit&&r.improved?E.redeemSeals(s(),book.marks):null;
    if(receipt)save();
    write();
    if(hit||book.marks[id]<2){
     try{saveFrame(id,V.photo())}catch{toast('已记录收藏，本次照片未能保存')}
    }
    tone(receipt?3:1);
    if(!quiet())$('.w-flash').animate?.([{opacity:.78},{opacity:0}],{duration:310});
    scene();info(id,r,receipt);break
   }
  }
 }
 root.addEventListener('click',ev=>{
  if(ev.target===overlay){close();return}
  const b=ev.target.closest('[data-w]');if(!b)return;
  const [cmd,id]=b.dataset.w.split(':');press(cmd,+id)
 });
 document.addEventListener('keydown',ev=>{
  if(!active||modal())return;
  if(ev.key==='Escape'){
   if(dialog)close();else if(map||floor!=null||subject!=null)scene();else leave()
  }else if(!dialog&&subject!=null&&ev.code==='Space'&&ev.target===document.body){ev.preventDefault();press('shoot')}
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(!active)return;
  cancelAnimationFrame(raf);stamp=0;
  if(document.hidden)write();else loop()
 });
 window.addEventListener('pagehide',()=>{if(active)write()});
 return {active:()=>active,open,leave,refresh}
}
