// Compare by decimal place. Group separators, signs and units never join a reel.
const Numbers8=(()=>{
 const pattern=/[+−-]?¥?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?(?:万|亿|%|‰)?/g;
 function places(value){
  const dot=value.indexOf('.');
  let power=(value.slice(0,dot<0?undefined:dot).match(/\d/g)||[]).length;
  return Array.from(value,ch=>/[0-9]/.test(ch)?--power:null)
 }
 function changed(before,after){
  const prev=new Map();
  places(before).forEach((n,i)=>{if(n!==null)prev.set(n,before[i])});
  return places(after).map((n,i)=>n===null||prev.get(n)===after[i]?null:{place:n,from:prev.get(n)||''})
 }
 const active=()=>!document.body?.classList?.contains('quiet11')&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fill(face,ch,from){
  face.textContent=ch;
  if(!from)return;
  // The outgoing glyph is decorative. Keep it out of both speech and textContent.
  const old=document.createElement('game-old');
  old.setAttribute('aria-hidden','true');old.dataset.from=from;face.append(old)
 }
 function reel(token,prior,svg){
  const tag=name=>svg?document.createElementNS('http://www.w3.org/2000/svg','tspan'):document.createElement(name);
  const wrap=tag('game-num');
  changed(prior,token).forEach((d,i)=>{
   if(!d){wrap.append(token[i]);return}
   const slot=tag('game-digit'),face=svg?slot:tag('game-face');
   slot.dataset.place=d.place;
   if(svg){slot.textContent=token[i];slot.classList.add('digit9')}
   else{fill(face,token[i],d.from);slot.append(face)}
   wrap.append(slot)
  });
  return wrap
 }
 function paint(node,before){
  const str=node.data,parent=node.parentElement;
  if(!before||before===str||!/[0-9]/.test(str)||parent.closest('option,select,textarea,script,style,[aria-hidden="true"],.srOnly'))return;
  const svg=parent instanceof SVGElement;
  if(svg&&!parent.matches('text,tspan'))return;
  const old=before.match(pattern)||[],run=svg?document.createDocumentFragment():document.createElement('game-run');
  let from=0,i=0;
  for(const hit of str.matchAll(pattern)){
   const token=hit[0],prior=old[i++];if(!prior||token===prior)continue;
   if(token.replace(/[+−0-9.,-]/g,'')!==prior.replace(/[+−0-9.,-]/g,''))continue;
   run.append(str.slice(from,hit.index),reel(token,prior,svg));from=hit.index+token.length
  }
  if(from){run.append(str.slice(from));node.replaceWith(run)}
 }
 function text(el,value){
  value=String(value);
  const old=el.textContent;
  if(old===value)return;
  el.textContent=value;
  if(active()&&el.firstChild)paint(el.firstChild,old)
 }
 // Keep the same digit nodes on the live HUD, including when the amount gains a comma.
 function amount(el,value){
  if(el.dataset.num===value)return;
  const old=el.dataset.num||'',diff=changed(old,value),play=old&&active();
  el.dataset.num=value;
  const slots=Array.from(el.children);
  while(slots.length>value.length)slots.shift().remove();
  while(slots.length<value.length){
   const slot=document.createElement('span');el.prepend(slot);slots.unshift(slot)
  }
  slots.forEach((slot,i)=>{
   const ch=value[i],d=diff[i];
   if(!d&&slot.textContent===ch)return;
   slot.textContent=ch;
   if(!play||!d)return;
   const n=document.createElement('game-digit'),f=document.createElement('game-face');
   n.dataset.place=d.place;fill(f,ch,d.from);n.append(f);slot.replaceChildren(n)
  })
 }
 const last=new WeakMap();
 function html(el,markup,page=''){
  const previous=last.get(el);
  el.innerHTML=markup;
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  // Keep prices associated with their own rows when lists are sorted or filtered.
  // A new metric, a different room or a different screen has no previous value.
  const nodes=[],values=new Map(),seen=new Map();
  while(walker.nextNode()){
   const node=walker.currentNode;
   if(!/[0-9]/.test(node.data))continue;
   const parent=node.parentElement,owner=parent.closest('[data-do]');
   const key=[owner?.dataset.do,parent.id,parent.localName,parent.getAttribute('class'),
              node.data.replace(pattern,'#')].join('|');
   const occurrence=seen.get(key)||0;
   seen.set(key,occurrence+1);
   const id=key+'|'+occurrence;
   nodes.push([node,id]);values.set(id,node.data)
  }
  last.set(el,{page,values});
  if(!active()||previous?.page!==page)return;
  for(const [node,id] of nodes)paint(node,previous.values.get(id))
 }
 return {text,html,amount,changed}
})();
