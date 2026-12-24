// Gestures share one animation-frame queue per viewport. Redraw on change only.
const District=(()=>{
 const $=id=>document.getElementById(id),canvas=$('atlas'),clip=Mini.clip;
 const plots=JSON.parse($('scenes').textContent),plans=JSON.parse($('blocks').textContent);
 const {sin,cos,min,max,round,abs}=Math;
 const theme=[
  ['ece0bb','db9983','90bf80','649b69','deac56','96ce82'],
  ['e6d6b7','d99d87','86bb9c','568974','e89482','9aca94'],
  ['e8cda6','b0a59a','b7b674','ac833f','e9a449','b0ad6a'],
  ['eed1ac','c48b7d','a2b482','637c55','d36d4e','edb65b'],
  ['ddd1c1','91969d','8eb799','547760','bc7053','acca76']
 ];
 function town(c,homes){
  const m=new Mini.Mesh(),g=plans[c],h=g.h,tones=theme[c],box=m.box.bind(m),stripe=m.stripe.bind(m);
  const land=(arr,z,col)=>{for(let j=0;j<arr.length;j+=6)m.f(col,1,[arr[j],arr[j+1],z],[arr[j+2],arr[j+3],z],[arr[j+4],arr[j+5],z])};
  const lines=(arr,fn)=>{for(const r of arr)for(let i=1;i<r.length;i++)fn(...r[i-1],...r[i])};
  box(0,0,-6.5,h*2,h*2,4,'c7aa89');box(0,0,-2.49,h*2,h*2,.27,'f9e3bb');
  land(g.water,-2.1,'74c8c1');
  lines(g.banks,(x,y,a,b)=>m.f('caac83',1,[x,y,-2.2],[a,b,-2.2],[a,b,0],[x,y,0]));
  land(g.ground,0,tones[0]);land(g.park,.045,tones[2]);land(g.quay,.07,'f2c69f');land(g.edge,.09,'fff0cf');land(g.side,.11,'d8b59c');land(g.roads,.13,tones[1]);
  lines(g.shore,(x,y,a,b)=>{stripe(x,y,a,b,.15,1.1,'f8e7c3');m.f('ab846c',1,[x,y,-2],[a,b,-2],[a,b,0],[x,y,0])});
  for(let [x,y,a,b] of (g.railings||[])){
   const L=Math.hypot(x-a,y-b),n=Math.max(1,Math.ceil(L/6));m.locate((x+a)/2,(y+b)/2,0,1,Math.atan2(b-y,a-x));
   box(0,0,-1,L,.56,1.47,'e4c7a4');box(0,0,1.6,L,.49,.28,'a56043');
   for(let j=0;j<=n;j++){box(-L/2+L*j/n,0,.46,.47,.47,1.31,'9b6048');if(j%3===0)box(-L/2+L*j/n,0,-2.3,1.1,1.05,2.6,'b48c6d')}
  }
  m.locate(0,0);
  for(let [x,y,a,b] of g.stripes)stripe(x,y,a,b,.16,.42,'fff5d4');
  for(let [x,y] of g.waves)stripe(x,y,min(x+2+abs(sin(x))*3,h),y,-2,.41,'c6efda');
  for(let b of g.boats){
   m.locate(b.x,b.y,-2.02,b.l/7,b.a*.01745);
   box(0,0,0,2.64,6.6,.97,'ab6142');box(0,0,.9,2.74,6.21,.35,'fff5cb');
   box(0,.6,1.25,2.3,3.1,1.5,'4e7981');box(0,.6,2.75,2.55,3.4,.34,'f4c054')
  }
  m.locate(0,0);
  for(let j=0;j<g.plots.length;j++){
   const [x,y,r]=g.plots[j],p=homes.find(t=>t.land6%g.plots.length===j);
   if(!p){
    const radius=r*.468;
    box(x,y,.072,r*.96,r*.96,.045,'d6c59f');
    box(x,y,.118,r*.91,r*.91,.036,(j+c)%3===0?'c6ce93':'e7d6ab');
    for(let u of [-1,1])for(let v of [-1,1]){
     box(x+u*radius,y+v*radius,.14,.75,.75,1.19,'fff6d9');
     box(x+u*radius,y+v*radius,1.3,.83,.83,.24,'b18161')
    }
    if((j+c)%3===0)for(let k=0;k<4;k++)m.leaf(x+sin(j+k)*r*.23,y+cos(j*k)*r*.22,.16,1.7,1.95,tones[k%2+2],5)
   }
  }
  for(let [i,[x,y]] of g.trees.entries()){
   const r=1.67+abs(sin(i*553))*1.43;
   m.disk(x+.58*r,y-.28*r,.171,r*1.18,r*.86,'a6ab7b',7);
   if(i%9===0){
    box(x,y,.2,.42,.4,r*2,'905744');
    for(let j=0;j<3;j++)m.leaf(x,y,r*(1+j*.68),r*(1.14-j*.19),r*1.95,['488275','649279','7caf77'][j],5)
   }else Mini.tree(m,x,y,.18,r,tones[[2,3,2,5,3,4,2][i%7]],i%4===0)
  }
  for(let [i,[x,y,a]] of g.cars.entries()){
   m.locate(x,y,.21,1.25,a);
   box(0,0,0,4.55,2.1,.48,'655757');box(0,0,.46,4.8,2.23,.92,['e76c4d','ffd87d','fff6d8','528797'][i%4]);
   box(-.23,0,1.38,2.89,1.92,.81,'4e606b');box(-.23,0,2.16,2.7,2,.18,'fff7dd');
   if(i%3===1)for(let j=0;j<5;j++)box(4.5+j*.96,-.95,-.04,.52,4.92,.018,'fff3d7')
  }
  m.locate(0,0);
  for(let [x,y] of g.lights){box(x,y,.19,.34,.34,4.63,'5b5e52');box(x,y,4.82,1.04,1.04,1.3,'ffec9d');box(x,y,6.08,1.28,1.28,.32,'835742')}
  const pins=[];
  for(const p of homes){
   const [x,y,r]=g.plots[p.land6%g.plots.length],k=r/10;
   m.locate(x,y,.2,k);m.disk(.82,-.63,.01,5.4,5.3,'b59c7a');
   const height=Mini.building(m,p,true)*k;
   pins.push({x,y,r,height,id:p.id,q:p.r})
  }
  return {mesh:m.seal(),h,pins}
 }
 function gesture(el,v,request,tap){
  const initial={...v};
  let fingers=new Map(),travel=0,last=-Infinity;
  const pair=()=>{let [a,b]=fingers.values();return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]};
  el.onpointerdown=e=>{
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId);travel=fingers.size>1?100:0
  };
  el.onpointermove=e=>{
   const prev=fingers.get(e.pointerId);if(!prev)return;
   const dx=e.clientX-prev.x,dy=e.clientY-prev.y,p=fingers.size===2?pair():null;
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});travel+=abs(dx)+abs(dy);
   if(p){
    const q=pair();v.zoom=clip(v.zoom*q[2]/max(1,p[2]),.66,tap?4.6:2.3);
    if(tap){v.x+=q[0]-p[0];v.y+=q[1]-p[1]}
   }else if(travel>3){
    if(tap&&(v.move||e.shiftKey)){v.x+=dx;v.y+=dy}
    else{// Screen X = x*cos(yaw) - y*sin(yaw). A point on the near face has negative yaw derivative.
     v.yaw-=dx*.009;v.pitch=clip(v.pitch+dy*.005,tap?.27:.09,1.39)}
   }
   request(true)
  };
  function stop(e){
   if(!fingers.delete(e.pointerId))return;
   if(!fingers.size){
    if(travel<7&&e.type==='pointerup'){
     if(tap)tap(e.offsetX,e.offsetY);
     else if(performance.now()-last<320){Object.assign(v,initial)}
     last=performance.now()
    }
    request(false)
   }
  }
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=stop;
  let settled;el.addEventListener('wheel',e=>{
   e.preventDefault();v.zoom=clip(v.zoom*Math.exp(-e.deltaY*.0014),.66,tap?4.6:2.3);
   request(true);clearTimeout(settled);settled=setTimeout(()=>request(false),130)
  },{passive:false})
 }
 const camera=()=>({yaw:.62,pitch:innerWidth<700?.82:.69,zoom:1,x:0,y:0,move:false});
 let view=camera(),state=null,signature='',city=-1,block=0,focus=0,pending=0,moving=false,targets=[],lastDraw=0;
 const redraw=fast=>{moving=!!fast;if(!pending)pending=requestAnimationFrame(paint)};
 function paint(now){
  pending=0;if(!state||!canvas.clientWidth)return;
  if(moving&&now-lastDraw<31)return redraw(true);
  lastDraw=now;
  const W=canvas.clientWidth,H=canvas.clientHeight,ratio=min(devicePixelRatio||1,moving?(Mini.software()?.85:1.15):2,Math.sqrt((moving?620000:1750000)/(W*H)));
  const w=round(W*ratio),h=round(H*ratio),{yaw,pitch,zoom}=view;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  const k=min(w*(W<650?1.02:.98),h/(sin(pitch)*1.08+.045))/(state.h*2.78)*zoom;
  view.x=clip(view.x,-.36*zoom*W,.36*zoom*W);view.y=clip(view.y,-.36*zoom*H,.36*zoom*H);
  const t0=performance.now();
  if(moving&&Mini.software())state.quick??=Mini.motionLOD(state.mesh);
  Mini.paint(canvas,moving&&state.quick||state.mesh,{yaw,pitch,scale:k,mid:3,dx:view.x*ratio,dy:view.y*ratio});
  state.cost=performance.now()-t0;
  const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch),u=k/ratio;
  targets=state.pins.map(t=>{
   const z=t.x*S+t.y*C;
   return {...t,px:W/2+(t.x*C-t.y*S)*u+view.x,py:H/2+(z*Q+(3-t.height*.46)*P)*u+view.y,sz:max(16,u*t.r*.63),rise:t.height*P*u*.45,z}
  }).sort((a,b)=>b.z-a.z);
  const mark=$('pointer6'),t=targets.find(p=>p.id===focus);
  if(mark){mark.hidden=!t;if(t){mark.style.left=t.px+'px';mark.style.top=(t.py-t.rise-6)+'px'}}
  if($('reset6'))Numbers8.text($('reset6'),round(zoom*100)+'%');
  $('map6').classList.toggle('pan6',view.move)
 }
 function tap(x,y){
  let hit=targets.map(t=>[t,Math.hypot((x-t.px)/t.sz,(y-t.py)/(t.sz*.6+t.rise))]).filter(v=>v[1]<1.22).sort((a,b)=>a[1]-b[1])[0];
  if(hit)action('manage:'+hit[0].id)
 }
 gesture(canvas,view,redraw,tap);
 new ResizeObserver(()=>redraw(false)).observe(canvas);
 function reset(){Object.assign(view,camera())}
 function init(c){city=c;block=0;focus=0;reset();signature='';redraw(false)}
 function control(x,fast=false){
  if(x==='home')reset();
  if(x==='up'||x==='down')view.zoom=clip(view.zoom*(x==='up'?1.28:1/1.28),.66,4.6);
  if(x==='pan'){view.move=!view.move;$('pan6').textContent=view.move?'平移':'旋转'}
  if(x==='left'||x==='right')view.yaw+=x==='left'?.44:-.44;
  if(x==='next'||x==='prev'){const pages=[...new Set(s.deals.filter(p=>p.c===city).map(p=>Math.floor(p.land6/plans[city].plots.length)))].sort((a,b)=>a-b);block=pages[pages.indexOf(block)+(x==='next'?1:-1)]??block;focus=0;reset();update(s)}
  if($('pan6'))$('pan6').textContent=view.move?'平移':'旋转';
  redraw(fast)
 }
 canvas.onkeydown=e=>{const a={ArrowLeft:'left',ArrowRight:'right',Home:'home','+':'up','-':'down'}[e.key];if(a)control(a)};
 function update(s){
  if(city!==s.city)init(s.city);
  const list=s.deals.filter(h=>h.c===city),cap=plans[city].plots.length;
  const used=new Set();
  for(const p of [...list].reverse()){
   if(!Number.isSafeInteger(p.land6)||p.land6<0||p.land6>100000||used.has(p.land6)){
    let i=0;while(used.has(i))i++;p.land6=i;
    if(p===list[0]){block=Math.floor(i/cap);focus=p.id;reset()}
   }
   used.add(p.land6)
  }
  const pages=[...new Set(list.map(p=>Math.floor(p.land6/cap)))].sort((a,b)=>a-b);
  if(pages.length===0)pages.push(0);
  let page=pages.indexOf(block);
  if(page<0){page=pages.findIndex(i=>i>block);if(page<0)page=pages.length-1;block=pages[page]}
  const shown=list.filter(h=>Math.floor(h.land6/cap)===block);
  const key=[city,block,...shown.map(h=>[h.land6,h.id,h.t,h.r,h.starter,...h.ren].join('.'))].join('/');
  $('map6').dataset.weather=s.weather;
  Numbers8.html($('page6'),pages.length<2?'':btn('cam:prev','‹','pg6',page===0)+'片区 '+(block+1)+btn('cam:next','›','pg6',page===pages.length-1));
  if($('pan6'))$('pan6').textContent=view.move?'平移':'旋转';
  if(signature===key)return;
  signature=key;state=town(city,shown);
  if(!shown.some(p=>p.id===focus))focus=shown[0]?.id||0;
  $('pointer6').dataset.do='manage:'+focus;redraw(false)
 }
 // Share geometry across identical thumbnails. Visible large canvases remain interactive.
 const cache=new Map(),propCache=new Map(),icons=new Map();
 function drawProp(el){
  if(!el.isConnected||!el.clientWidth)return;
  const key=el.dataset.prop,large=el.classList.contains('turn7');
  if(!propCache.has(key))propCache.set(key,Props.create(...key.split(',').map(Number)));
  const {data,yaw,pitch,mid,span}=propCache.get(key),v={yaw,pitch,zoom:1};
  let pending=0;
  const render=()=>{
   pending=0;if(!el.isConnected)return;
   const size=large?Math.min(480,Math.ceil(el.clientWidth*min(devicePixelRatio||1,2.5))):136;
   if(el.width!==size)el.width=el.height=size;
   if(!large&&icons.has(key)){el.getContext('2d').drawImage(icons.get(key),0,0);return}
   Mini.paint(el,data,{...v,scale:size*v.zoom/span,mid});
   if(!large){
    const tile=document.createElement('canvas');tile.width=tile.height=size;
    tile.getContext('2d').drawImage(el,0,0);icons.set(key,tile)
   }
  };
  if(large)gesture(el,v,()=>{if(!pending)pending=requestAnimationFrame(render)});
  render()
 }
 function drawHome(el){
  if(!el.isConnected||!el.clientWidth)return;
  const key=el.dataset.shape;
  if(!cache.has(key)){
   const [t,c,r,starter,...ren]=key.split(',').map(Number),m=new Mini.Mesh();
   const h=Mini.building(m,{t,c,r,starter,ren});cache.set(key,{h,data:m.seal()});
   if(cache.size>22)cache.delete(cache.keys().next().value)
  }
  const {h,data}=cache.get(key);
  const interactive=el.matches('.house5,.tower5,.sampleModel5,.smallModel,.showroom,.print,.hero');
  const v={yaw:.61,pitch:h>14?.36:.47,zoom:1};
  if(el.closest('.bench7')&&refitCamera)Object.assign(v,refitCamera);
  let frame=0;
  function paintHome(){
   frame=0;if(!el.isConnected)return;
   const side=round(min(920,el.clientWidth*min(2.6,max(1.5,devicePixelRatio))));
   if(side<=1)return;
   if(el.width!==side||el.height!==side)el.width=el.height=side;
   Mini.paint(el,data,{...v,scale:v.zoom*side/max(14.65,h*cos(v.pitch)+13*sin(v.pitch)+.7),mid:h*.45})
  }
  if(interactive){el.classList.add('spin6');gesture(el,v,()=>{if(el.closest('.bench7'))refitCamera={...v};if(!frame)frame=requestAnimationFrame(paintHome)})}
  paintHome()
 }
 const observe=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting){observe.unobserve(x.target);drawHome(x.target)}},{rootMargin:'100px'});
 function models(){
  for(const el of document.querySelectorAll('canvas[data-prop]:not([data-ready])')){
   el.dataset.ready='1';requestAnimationFrame(()=>drawProp(el))
  }
  for(const el of document.querySelectorAll('canvas.geo6:not([data-ready])')){
   el.dataset.ready='1';
   if(el.matches('.tower5,.house5,.smallModel,.sampleModel5,.showroom,.hero,.print'))requestAnimationFrame(()=>drawHome(el));else observe.observe(el)
  }
 }
 function release(){observe.disconnect()}
 return {init,update,control,plots,models,release,weather:()=>update(s),redraw,metrics:()=>({renderer:Mini.software()?'CPU':'WebGL',triangles:state.mesh.length/18,buildings:state.pins.length,lastDraw,cost:state.cost,quick:(state.quick?.length||state.mesh.length)/18})}
})();
