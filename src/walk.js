function readWalkBook(key,seals){
 let raw;
 try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const b=WalkClock.clean(raw);
 // A photo or album write can fail after the wallet has been saved.
 seals?.forEach((amount,id)=>{if(amount)b.marks[id]=2});
 return b
}
function makeWalk({root,s,E,canWrite,sync,save,quiet,tone,toast,money,storeKey,change}){
 const C=WalkClock,$=sel=>root.querySelector(sel),places=C.places;
 root.innerHTML='<canvas class="w-land" aria-label="惠州江畔街景"></canvas><canvas class="w-motion"></canvas><canvas class="w-sky"></canvas><div class="w-pins"></div>'+
  '<div class="snapHead"><b></b><button class="round" aria-label="关闭" data-w="leave">'+token('close',21)+'</button></div>'+
  '<div class="snapDock"><button class="gold" data-w="shoot">拍照</button><small></small></div>';
 const V=walkView(root,{press:()=>{},quiet});
 let book=readWalkBook(storeKey,s().seals),active=false,subject=0,raf=0,next=0,warn=false;
 const homes=()=>E.portfolio(s(),0).total;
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
 function photos(){
  const list=places.map(p=>frame(p.id,true)).join('');
  return list?'<h3>老街相册</h3><div class="photos">'+list+'</div>':''
 }
 function refresh(){
  if(!active)return;
  $('.snapDock small').textContent=book.marks[subject]===2?'已获金印 · 更新照片':
   '金印 +'+money(E.sealQuote(s(),subject))+' · 惠州租金 +1%'
 }
 function open(){
  if(active||!canWrite()||sync())return;
  book=readWalkBook(storeKey,s().seals);
  const all=places.filter(p=>homes()>=p.need);
  const spot=all.find(p=>book.marks[p.id]<2)||all[next%all.length];
  subject=spot.id;book.slot=C.next(subject,book.slot);
  active=true;root.hidden=false;root.inert=false;document.body.classList.add('walking');change(true);
  $('.snapHead b').textContent=spot.name+' · '+C.sky(book.slot).time;
  refresh();
  V.sync({...book,subject,floor:null,map:false,homes:homes(),level:s().offices[0].h[0]?.lv||0,
   e:C.sky(book.slot),total:book.marks.filter(Boolean).length},true);
  function loop(t){
   if(!active)return;
   if(!document.hidden)V.draw(t/1000);
   raf=requestAnimationFrame(loop)
  }
  raf=requestAnimationFrame(loop)
 }
 function leave(){
  active=false;root.hidden=true;cancelAnimationFrame(raf);V.release();
  document.body.classList.remove('walking');change(false)
 }
 function snap(){
  if(!active||!canWrite()||sync()||!C.shoot(book,subject,homes(),true))return;
  const gift=E.redeemSeals(s(),book.marks);
  save();write();
  try{saveFrame(subject,V.photo())}catch{toast('相片未能保存')}
  next++;leave();tone(1);
  toast(gift?'金印 +'+money(gift.amount)+' · 惠州房租永久 +1%':'照片已更新',2600)
 }
 $('[data-w="leave"]').onclick=leave;
 $('[data-w="shoot"]').onclick=snap;
 document.addEventListener('keydown',e=>{if(active&&!root.inert&&e.key==='Escape')leave()});
 return {open,leave,photos,active:()=>active,refresh}
}
