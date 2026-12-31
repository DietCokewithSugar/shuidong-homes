function makeWelcome({$,host,rights,cloud,bridge,profile,autoEnabled}){
 const modal=$('welcome'),save=$('gateSave'),agree=$('agree'),note=$('gateNote');
 const list=$('gateList'),prefs=$('preferences'),doc=$('gateDoc');
 const options=[
  [cloud,'cloud','home','自动云备份','进度存到 TapTap，换机可恢复'],
  [bridge.hasRank,'rank','crown','参与全服排行',bridge.carBoard?'公开头像、昵称和四榜成绩（含藏车分）':bridge.world?'展示头像、昵称和三榜成绩':'公开昵称和累计购房数'],
  [host?.createAchievementManager,'honors','trophy','同步成就','将已解锁的成就同步到 TapTap'],
  [host?.getUserInfo,'avatar','agents','使用 TapTap 头像','房东主页展示头像和昵称']
 ].filter(([available])=>available);
 const check=k=>$('allow-'+k);
 for(const [,k,icon,title,detail] of options){
  const row=document.createElement('label');
  row.innerHTML=token(icon,32)+'<span><b>'+title+'</b><small>'+detail+'</small></span>'+
   '<input type="checkbox" id="allow-'+k+'" aria-label="'+title+'">';
  list.append(row)
 }
 $('maker').prepend($('studioMark').content.cloneNode(true));
 $('gateClose').innerHTML=token('close',20);
 let done,first,busy=false,focusBack;
 const native=typeof modal.showModal==='function';
 function display(){
  if(native)modal.showModal();
  else{
   modal.setAttribute('open','');modal.setAttribute('role','dialog');
   modal.setAttribute('aria-modal','true');$('gateTitle').focus()
  }
  modal.scrollTop=0
 }
 function hide(){
  if(native)modal.close();else modal.removeAttribute('open')
 }
 function message(text=''){note.hidden=!text;note.textContent=text}
 function update(){
  save.disabled=busy||!agree.checked;
  save.textContent=busy?'正在确认…':first?'开始经营':'保存选择';
  $('gateLocal').disabled=$('gateClose').disabled=busy
 }
 agree.onchange=update;
 function show(initial,then,target){
  if(modal.hasAttribute('open'))return;
  done=then;first=initial;
  const values=rights.values;
  const online=options.length>0;
  agree.checked=values.agreed;
  for(const [,k] of options)check(k).checked=values[k];
  if(check('cloud')){
   const paused=values.cloud&&!autoEnabled(),row=check('cloud').closest('label');
   const title=paused?'云存档':'自动云备份';
   row.querySelector('b').textContent=title;check('cloud').setAttribute('aria-label',title);
   row.querySelector('small').textContent=paused?'自动备份已暂停，可手动备份':'进度存到 TapTap，换机可恢复'
  }
  $('gateTitle').textContent=first?'欢迎，小房东！':'隐私与授权';
  $('gateIntro').textContent=online?(first?'以下服务可选，随时能在设置里修改。':'关闭后停止同步，平台已有记录会保留。'):'进度保存在本机，清除网站数据会丢失进度。';
  $('gateClose').hidden=first;
  $('gateLocal').textContent=first?'不同意，仅在本机玩':'撤回同意，仅在本机玩';
  modal.classList.toggle('managing',!initial);
  modal.classList.toggle('offline',!online);
  doc.hidden=true;prefs.hidden=false;
  modal.setAttribute('aria-labelledby','gateTitle');
  message(!initial&&!rights.verified&&options.some(([,k])=>values[k])?'平台授权待确认，联网同步已暂停。':'');
  update();
  display();
  if(target&&check(target))check(target).focus({preventScroll:true})
 }
 function showDoc(privacy){
  focusBack=document.activeElement;
  $('termsBody').hidden=privacy;$('privacyBody').hidden=!privacy;
  $('docTitle').textContent=privacy?'隐私政策':'用户协议';
  $('tapContract').hidden=typeof host?.openPrivacyContract!=='function';
  $('tapNote').hidden=true;
  modal.setAttribute('aria-labelledby','docTitle');
  prefs.hidden=true;doc.hidden=false;modal.classList.add('reading');
  doc.querySelector('.docBody').scrollTop=0;
  $('docTitle').focus({preventScroll:true})
 }
 function back(){
  prefs.hidden=false;doc.hidden=true;modal.classList.remove('reading');
  modal.setAttribute('aria-labelledby','gateTitle');
  focusBack?.focus({preventScroll:true})
 }
 function cancel(){
  if(busy)return;
  if(!doc.hidden){back();return}
  if(!first)hide()
 }
 $('tapContract').onclick=()=>{
  const fail=()=>$('tapNote').hidden=false;
  try{host.openPrivacyContract({fail})}catch{fail()}
 };
 $('userTerms').onclick=()=>showDoc(false);
 $('dataTerms').onclick=()=>showDoc(true);
 $('gateBack').onclick=back;
 $('gateClose').onclick=cancel;
 modal.addEventListener('cancel',e=>{e.preventDefault();cancel()});
 modal.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();cancel()}
 });
 modal.addEventListener('click',e=>e.stopPropagation());
 async function apply(local){
  if(busy||!local&&!agree.checked)return;
  const before=rights.values;
  const values={agreed:!local};
  for(const [,k] of options)values[k]=!local&&check(k).checked;
  busy=true;update();prefs.inert=true;
  const result=await rights.save(values);
  // Finish any player-initiated native prompts while the welcome page is still visible.
  const avatarMessage=result&&rights.can('avatar')?await profile.identity(true):'';
  busy=false;prefs.inert=false;update();
  if(!result){message('授权选择已变化，请重新确认。');return}
  hide();
  done(before,!result.stored?'无法记住选择，已切换为本机模式':!result.ok?'平台未授权，已切换为本机模式':avatarMessage)
 }
 save.onclick=()=>apply(false);
 $('gateLocal').onclick=()=>apply(true);
 return {show,get active(){return modal.hasAttribute('open')}}
}
