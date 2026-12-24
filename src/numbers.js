// Values are final before the animation starts. No counter timers or duplicate text for screen readers.
const Numbers8=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const active=()=>!document.hidden&&!reduced.matches;
 const pattern=/[+−-]?¥?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?(?:万|亿|%|‰)?/g;
 const pulse=el=>{
  el.animate?.([{opacity:.56,transform:'perspective(120px) translateY(.17em) rotateX(-43deg)'},
   {opacity:1,transform:'perspective(120px) translateY(-.035em) rotateX(6deg)',offset:.68},
   {opacity:1,transform:'perspective(120px) translateY(0) rotateX(0)'}],{duration:285,easing:'ease-out'})
 };
 function paint(node,before){
  const str=node.data,nums=str.match(pattern);
  if(!nums||before===str)return;
  const old=before?.match(pattern)||[],parent=node.parentElement;
  if(parent instanceof SVGElement){
   if(parent.matches('text,tspan'))parent.animate?.([{opacity:.35},{opacity:1}],250);
   return
  }
  if(parent.closest('option,select,textarea,script,style,[aria-hidden="true"],.srOnly'))return;
  // One run keeps the same anonymous flex item even if the label includes several amounts.
  const run=document.createElement('game-run'),targets=[];
  let from=0,i=0;
  for(const hit of str.matchAll(pattern)){
   const token=hit[0];if(token===old[i++])continue;
   const n=document.createElement('game-num');n.textContent=token;
   run.append(str.slice(from,hit.index),n);targets.push(n);from=hit.index+token.length
  }
  if(!targets.length)return;
  run.append(str.slice(from));node.replaceWith(run);targets.forEach(pulse)
 }
 function text(el,value){
  const old=el.textContent;
  if(old===value)return;
  el.textContent=value;
  if(active()&&el.firstChild)paint(el.firstChild,old)
 }
 const last=new WeakMap();
 function html(el,markup,page=''){
  const previous=last.get(el);
  el.innerHTML=markup;
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
  const nodes=[],values=[];
  while(walker.nextNode()){
   const node=walker.currentNode;
   if(/[0-9]/.test(node.data)){nodes.push(node);values.push(node.data)}
  }
  last.set(el,{page,values});
  if(!active())return;
  const old=previous?.page===page?previous.values:[];
  nodes.forEach((node,i)=>paint(node,old[i]))
 }
 return {text,html}
})();
