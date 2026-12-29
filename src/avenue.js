// Fixed projection. A parcel is a visual sample, never the authority on how many
// houses a player owns. Scenery, traffic and rent pulses have no game-time effects.
const Avenue=(()=>{
 const {sin,cos,min,max,floor,round,PI,sqrt}=Math;
 const yaw=.68,pitch=.738,C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
 const project=(x,y,z=0)=>[x*C-y*S,(x*S+y*C)*Q-z*P];
 const {ground,meadow,traffic}=Regions;
 const total=counts=>counts.reduce((n,k)=>n+k,0);
 let sites=Regions.sites(0),levels=Array(10).fill(0);
 function samples(counts,prior){
  const cap=min(total(counts),sites.length);
  const types=prior.slice(0,cap),shown=Array(10).fill(0);
  for(const t of types)shown[t]++;
  if(shown.some((v,t)=>v>counts[t]))return samples(counts,[]);
  // Every unlocked type gets a visible example on the inner ring.
  for(let t=0;t<counts.length;t++)if(counts[t]&&!shown[t]){
   const i=types.findIndex((v,j)=>j>0&&shown[v]>1);
   if(i<0)types.push(t);
   else{shown[types[i]]--;types[i]=t}
   shown[t]++
  }
  // Keep established lots stable. Once full, thin out overrepresented types
  // only when the new mix would shift at least two lots, avoiding oscillation.
  if(cap===sites.length){
   const weight=counts.map(Math.sqrt),sum=total(weight);
   const excess=weight.map((w,t)=>shown[t]-cap*w/sum);
   for(let j=types.length-1;j>0;j--){
    const v=types[j],least=excess.indexOf(min(...excess));
    if(shown[v]<=1||shown[least]>=counts[least]||excess[v]<1.25||excess[least]>-1.25)continue;
    shown[v]--;shown[least]++;excess[v]--;excess[least]++;types[j]=least
   }
  }
  while(types.length<cap){
   let t=0,best=-1;
   for(let i=0;i<counts.length;i++)if(counts[i]>shown[i]){
    const score=sqrt(counts[i])/(shown[i]+.5);
    if(score>best){t=i;best=score}
   }
   shown[t]++;types.push(t)
  }
  return types
 }
 // Each visible type has a shared local mesh, used for rendering and picking.
 const parcels=new Map(),parks=new Map();
 let tags=[],appearance="";
 function parcel(t,city,lod,level,a,tag,slot){
  const starter=!city&&!t&&!tag,variant=starter?slot%5:0;
  const id=[city,t,+lod,min(5,level),a,tag,variant].join('/');
  if(!parcels.has(id)){
   const m=new Mini.Mesh(),k=t===9?.85:1;
   m.locate(0,0,.073,k,a);const h=tag?Frontage.build(m,t,city,lod,level,tag):Atlas.build(m,t,city,lod,level);
   if(starter)terrace(m,variant,lod,level);
   const mesh=m.seal();
   // The crane can extend beyond the roof height. Cache its actual projected
   // upper edge while the parcel is built. Rendering and picking share view().
   let top=0;
   if(city===4&&tag?.length===12){
    for(let j=0;j<mesh.length;j+=6)
     top=min(top,(mesh[j]*S+mesh[j+1]*C)*Q-(mesh[j+2]-1.65)*P)
   }
   parcels.set(id,{h:h*k,mesh,top});
   if(parcels.size>42)parcels.delete(parcels.keys().next().value)
  }
  return parcels.get(id)
 }
 // Keep the same arcade and footprint as the collectible. Give neighbouring
 // flats different roof trims, opening shutters and tiny rooftop gardens.
 function terrace(m,i,lod,level){
  const trim=['288678','b45744','3f7294','b77741','697760'][i];
  const shade=['ec7944','f5a142','4e9ca7','de7653','ef9941'][i];
  const box=m.box.bind(m),ivory='fff0ce';
  box(0,-3.26,4.18,6.56,.2,.26,ivory);
  box(3.22,-.62,4.18,.19,5.38,.24,ivory);
  box(0,2.99,4.4,5.19,.54,.21,trim);
  box(0,3.24,3.61,6.25,.32,.15,trim);
  box(-1.89,-1.66,5.04,1.72,1.72,.09,shade);
  if(lod)return;
  box(-3.22,-.62,4.18,.19,5.36,.24,ivory);
  box(3.22,-.62,4.41,.27,5.38,.07,trim);
  box(0,-3.26,4.42,6.68,.26,.08,trim);
  // Tiny striped awning, three brass tie rods and a recessed planter.
  for(let j=0;j<7;j++){
   const y=-2.93+j*.65,tone=j%2?ivory:shade;
   m.f(tone,1,[3.16,y,3.55],[3.16,y+.65,3.55],[3.92,y+.65,3.14],[3.92,y,3.14]);
   box(3.92,y+.325,2.93,.08,.65,.215,tone)
  }
  for(let j=-1;j<=1;j++){
   const y=-.65+j*1.55;
   box(3.23,y,1.18,.1,.09,1.91,ivory);
   box(3.25,y,2.45,.14,1.14,.08,ivory);
   box(3.44,y,1.06,.38,1.19,.27,trim);
   m.leaf(3.49,y,1.27,.31,.46,'7eac55',4);
   box(3.58,y+.13,1.56,.18,.2,.18,j?shade:'ffda6a')
  }
  box(-1.88,-1.64,5.14,1.34,1.37,.04,'ffc278');
  box(.31,.57,4.18,2.14,.86,.22,'ad6342');
  box(.31,.57,4.4,2.26,.92,.12,'e89562');
  for(let j=0;j<3;j++){
   m.leaf(-.37+j*.68,.57,4.48,.42,.49+.1*(j%2),'629552',5);
   box(-.27+j*.68,.67,4.85,.23,.23,.16,j%2?'fff6bc':shade)
  }
  if(i%2||level){
   for(const x of [.41,2.44])for(const y of [-2.7,-.95])box(x,y,4.26,.13,.13,.84,'865840');
   for(let j=0;j<6;j++)box(.32+j*.44,-1.82,5.1,.31,2.08,.13,j%2?shade:ivory)
  }
 }
 function lot(m,x,y){
  m.locate(x,y);
  const b=m.box.bind(m),paper='fff3c5',gold='ffb63f',wood='a76640';
  b(.4,-.24,.06,10.63,10.53,0,'83ad63');
  b(0,0,.08,10,10,.31,'bc8b65');b(0,0,.39,9.98,9.98,.16,paper);
  b(0,0,.55,9.61,9.61,.06,'f8ca83');
  b(0,0,.61,7.82,7.82,.09,'426c70');b(0,0,.7,7.66,7.66,.01,'64ada1');
  // A miniature plot plan, with an open doorway at the head of the steps.
  for(let i=-4;i<=4;i++){
   b(i*.8,0,.714,.027,7.61,0,'8ec7ae');b(0,i*.8,.714,7.61,.027,0,'8ec7ae');
   for(const side of [-1,1]){
    if(side<0||Math.abs(i)>1)b(i*.8,side*3.61,.73,.59,.16,.045,paper);
    b(side*3.61,i*.8,.73,.16,.58,.045,paper)
   }
  }
  for(const side of [-1,1]){
   b(2.29*side,3.58,.72,2.73,.32,.34,paper);
   b(-3.58,side*2.18,.72,.32,2.92,.55,paper);
   b(3.58,side*2.18,.72,.32,2.92,.34,paper);
   b(2.2*side,-3.59,.72,2.96,.32,.68,paper);
   b(1.28*side,-2.58,.72,.15,2.04,.08,paper);
   for(const sign of [-1,1]){
    const u=4.36*side,v=4.36*sign;
    b(u,v,.58,.65,.65,.27,wood);
    b(u,v,.82,.39,.39,1.25,side===sign?'cc5834':'d89146');
    b(u,v,1.28,.405,.405,.29,paper);
    b(u,v,1.98,.59,.59,.12,wood);b(u,v,2.1,.51,.51,.21,gold)
   }
   for(let j=0;j<5;j++){
    b(j*1.55-3.1,side*4.35,.62,1.44,.31,.04,'e7b574');
    b(side*4.35,j*1.55-3.1,.62,.31,1.44,.04,'e7b574')
   }
   for(let i=0;i<3;i++){
    const u=side*(2.23+i*.67);
    m.leaf(u,4.49,.63,.45,.83+i*.175,i%2?'72a55d':'46845f');
    b(u+.16,4.65,1.2+i*.16,.25,.25,.26,i%2?'ff8959':'fff2ad')
   }
  }
  for(let i=0;i<3;i++)b(0,5.68-i*.47,.07,2.31,.5,.22+i*.21,i===1?'eeb978':paper);
  b(0,4.36,.64,2.19,1.39,.08,paper);
  // Construction flag and two tiny stacks of bricks by the back fence.
  b(-4.36,-4.36,2.3,.11,.11,2.22,wood);
  for(let j=0;j<2;j++){
   const u=-4.36+.82*j,v=-4.36+.16*j;
   m.f(j?'ff8b39':'f45a37',1,[u,v,4.42],[u+.83,v+.16,4.55],[u+.83,v+.16,3.61],[u,v,3.5])
  }
  for(let i=0;i<3;i++)for(let j=0;j<=i;j++)b(4.37,-3.3+i*.74,.66+.24*j,.57,.68,.215,j%2?'bd6748':'e08246')
 }
 function offset(target,index,mesh,x,y){
  target.set(mesh,index);
  if(x||y)for(let j=index;j<index+mesh.length;j+=6){
   target[j]+=x;target[j+1]+=y
  }
 }
 function combine(a,b){
  const data=new Float32Array(a.length+b.length);data.set(a);data.set(b,a.length);return data
 }
 // Stage traffic, structure and scaffolding together, without copying
 // the entire model into two intermediate arrays for every work frame.
 let staging=new Float32Array(0),colors=new Float32Array(0);
 function moving(cars,structure,tools){
  const size=cars.length+structure.length+tools.length;
  if(staging.length<size)staging=new Float32Array(Math.ceil(size/16384)*16384);
  staging.set(cars);staging.set(structure,cars.length);staging.set(tools,cars.length+structure.length);
  return staging.subarray(0,size)
 }
 function blocks(city,types,arriving,base,focus){
  const m=new Mini.Mesh(),pins=[],parts=[];
  let fresh,size=base.length,skylineTop=null;
  for(let i=0;i<sites.length;i++){
   const {x,y,a=0}=sites[i],t=types[i];
   if(t==null&&(x*x+y*y)>1350&&types.length<3)continue;
   if(i>0&&t==null){
    if(!parks.has(i)){
     const park=new Mini.Mesh();meadow(park,city,x,y,i);parks.set(i,park.seal())
    }
    const mesh=parks.get(i);
    parts.push({mesh,x:0,y:0});size+=mesh.length;continue
   }
   if(t==null){
    lot(m,x,y);pins.push({t:0,x,y,h:1,slot:i});continue
   }
   m.locate(x,y,0,1,a);
   m.box(.26,-.24,.05,10.26,10.21,0,['93ac6d','789e54','beced6','8cb19a','909853','26afaa'][city]);
   const {h,mesh,top}=parcel(t,city,types.length>5&&!focus.includes(i),levels[t],a,tags[i],i);
   if(top<0)skylineTop=project(x,y)[1]+top;
   pins.push({t,x,y,h,a,slot:i,mesh});
   if(i===arriving){
    fresh=new Float32Array(mesh.length);offset(fresh,0,mesh,x,y)
   }else{parts.push({mesh,x,y});size+=mesh.length}
  }
  const land=m.seal(),solid=new Float32Array(size+land.length);
  solid.set(base);solid.set(land,base.length);
  let index=base.length+land.length;
  for(const {mesh,x,y} of parts){offset(solid,index,mesh,x,y);index+=mesh.length}
  return {solid,fresh,pins,focus,skylineTop}
 }
 let sidebarRatio=0,liftY=0;
 // Offsets are fractions of the usable map, so the same lens works on both
 // canvas resolutions, when the drawer changes height and on screen rotation.
 let lens=1,shiftX=0,shiftY=0,report=()=>{},celebrate=()=>{};
 const clamp=(x,a,b)=>min(b,max(a,x));
 const limits=[.5,3],touches=new Map();
 let drag=null,blocked=false,request=0,lastPaint=0,wheelEnd=0;
 const fullWidth=()=>width*(1-sidebarRatio);
 function applyLens(z,x=0,y=0,live=false){
  const k=clamp(z,...limits),scale=view(width,height,n).scale*k/lens;
  const radius=Math.hypot(x*fullWidth(),y*height/Q)/scale;
  if(radius>Regions.span){x*=Regions.span/radius;y*=Regions.span/radius}
  if(lens===k&&x===shiftX&&y===shiftY)return;
  lens=k;shiftX=x;shiftY=y;
  report(round(k*100),k===limits[0],k===limits[1]);
  dirty=true;zoom?.cancel();labels.replaceChildren();
  if(live){
   if(!request)request=requestAnimationFrame(glide)
  }else commitCamera()
 }
 function glide(now){
  request=0;
  if(!dirty||paused||document.hidden)return;
  if(now-lastPaint<32){request=requestAnimationFrame(glide);return}
  lastPaint=now;
  refocus();marker();draw()
 }
 function commitCamera(){
  if(request)cancelAnimationFrame(request);
  request=0;
  if(!paused)refocus();
  if(!paused&&dirty)refresh()
 }
 function adjust(step){
  if(paused)return;
  const z=step?clamp((round(lens*100)+step)/100,...limits):1;
  applyLens(z,step?shiftX*z/lens:0,step?shiftY*z/lens:0)
 }
 function point(x,y){
  const box=root.getBoundingClientRect();
  const v=view(width,height,n);
  return [(x-box.left-width/2-v.dx)/fullWidth()+shiftX,(y-box.top-height/2-v.dy)/height+shiftY]
 }
 function gesture(){
  const [a,b=a]=touches.values();
  const [x,y]=point((a.x+b.x)*.5,(a.y+b.y)*.5);
  return {x,y,d:max(8,Math.hypot(a.x-b.x,a.y-b.y)),z:lens,u:shiftX,v:shiftY}
 }
 function camera(){
  root.addEventListener('wheel',e=>{
   if(paused||!e.deltaY||e.ctrlKey)return;
   e.preventDefault();
   const [x,y]=point(e.clientX,e.clientY);
   const k=clamp(lens*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-160,160)*.0017),...limits);
   applyLens(k,x-(x-shiftX)*k/lens,y-(y-shiftY)*k/lens,true)
   clearTimeout(wheelEnd);
   wheelEnd=setTimeout(()=>{if(!touches.size)commitCamera()},125)
  },{passive:false});
  root.addEventListener('pointerdown',e=>{
   if(paused||e.button!==0||touches.size>=2)return;
   if(!touches.size)blocked=false;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   try{root.setPointerCapture(e.pointerId)}catch{}
   drag=gesture();
   if(touches.size>1)blocked=true
  });
  root.addEventListener('pointermove',e=>{
   if(!touches.has(e.pointerId)||!drag||paused)return;
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const {x,y,d}=gesture(),a=drag;
   if(!blocked&&Math.hypot((x-a.x)*fullWidth(),(y-a.y)*height)<7)return;
   blocked=true;
   const k=clamp(a.z*d/a.d,...limits);
   applyLens(k,x-(a.x-a.u)*k/a.z,y-(a.y-a.v)*k/a.z,true)
  });
  const release=e=>{
   if(!touches.delete(e.pointerId))return;
   drag=touches.size?gesture():null;
   if(!drag)commitCamera()
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,release);
  window.addEventListener('blur',()=>{touches.clear();drag=null;commitCamera()})
 }

 function view(width,height,n){
  // The angle is constant; only the orthographic field of view changes.
  if(n<=5){
   // Frame the first homes together, accounting for the wallet and the
   // floating goal above the drawer. The centre stays put during a pinch.
   let l=0,r=0,t=0,b=0;
   for(let i=1;i<n;i++){
    const [x,y]=project(sites[i].x,sites[i].y);
    l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
   }
   const w=width*(1-sidebarRatio),h=height;
   const headroom=city===4&&scene?.skylineTop!=null?max(0,(t+b)/2-scene.skylineTop+.55):0;
   const k=min(w/(n<=1?27.3:r-l+22),h/(n<=1?22.5:b-t+16),
    w*safeW/(r-l+15.6),h*safeH/max(b-t+12.8,2*headroom));
   return {yaw,pitch,mid:1.65,scale:k*lens,dx:w*shiftX-width*sidebarRatio/2-(l+r)*.5*k,dy:h*(shiftY+framingY)-(t+b)*.5*k}
  }
  const world=37+13.4*sqrt(max(0,min(n,sites.length)-1));
  const scale=max(height/(world*1.12),min(width*(1-sidebarRatio)/world,height/(world*.668)));
  return {yaw,pitch,mid:1.65,scale:scale*lens,dx:width*(shiftX*(1-sidebarRatio)-sidebarRatio/2),dy:height*(liftY+shiftY)}
 }
 // Use projected lot size, not total ownership, for close-ups. Settle on
 // at most four detailed parcels. Never rebuild a mesh during a pinch.
 function detail(){
  if(types.length<=5||!width||!height)return [];
  const {scale,mid,dx,dy}=view(width,height,n),w=fullWidth();
  if(scale*14<106)return [];
  const candidates=[];
  for(let i=0;i<types.length;i++){
   const [u,v]=project(sites[i].x,sites[i].y,2-mid);
   const x=width/2+dx+u*scale,y=height/2+dy+v*scale;
   if(x<0||x>w||y<0||y>height)continue;
   candidates.push([i,(x-w/2)**2+(y-height/2)**2])
  }
  return candidates.sort((a,b)=>a[1]-b[1]).slice(0,4).map(v=>v[0]).sort((a,b)=>a-b)
 }
 // Rebuild only when leaving the current camera cell. Keep the core
 // cached separately so ordinary purchases never regenerate the outer city.
 let core,farBase,tile='';
 function surroundings(){
  if(!core||!width||!height)return false;
  const {scale}=view(width,height,n),u=-shiftX*fullWidth()/scale,v=-shiftY*height/(scale*Q);
  const radius=Math.hypot(fullWidth(),height/Q)*.5/scale;
  const x=round((u*C+v*S)/48)*48,y=round((v*C-u*S)/48)*48;
  const near=(!shiftX&&!shiftY&&lens>=1)||(Math.hypot(u,v)+radius<(ring?75:45));
  const reach=48*Math.ceil(radius/48)+56,id=near?'core':[x,y,reach].join('/');
  if(tile===id)return false;
  tile=id;
  if(near)base=core;
  else{
   farBase??=ground(city,true,true);
   base=combine(farBase,Regions.districts(city,x,y,reach))
  }
  return true
 }
 function refocus(){
  if(!scene||job)return;
  const nearby=surroundings();
  const focus=detail();
  if(!nearby&&focus.join(',')===scene.focus.join(','))return;
  scene=blocks(city,types,-1,base,focus);dirty=true
 }
 // Two canvas layers share a projection and a depth mask. Only traffic is
 // redrawn while idle. Stable layouts at the cap can reuse the entire depth mask.
 let root,stage,still,motion,labels,key,media;
 let width=0,height=0,city=-1,n=0,types=[],counts=[],rates=[],quiet=false,paused=false;
 let base,ring,scene,raster,dirty=false,zoom,start=0,clock=0,stamp=0,timer=0,frame=0;
 const mask={};
 let safeW=1,safeH=1,framingY=0;
 let nextCoin=0,pulse=0,sequence=0,landed=-1,waiting=null,job=null;
 const active=()=>width&&height&&city>=0&&!document.hidden&&!paused&&!quiet&&!media?.matches;
 function layer(kind){
  const el=document.createElement(kind);
  el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.append(el);return el
 }
 function init(el,select,onZoom,onReward){
  if(root===el)return;
  root=el;
  if(onZoom)report=onZoom;
  if(onReward)celebrate=onReward;
  camera();
  if(select)root.addEventListener('click',event=>{
   if(paused||!scene||event.defaultPrevented||touches.size||blocked&&event.detail)return;
   const r=stage.getBoundingClientRect();
   const pin=pick((event.clientX-r.left)*width/r.width,(event.clientY-r.top)*height/r.height);
   if(pin){select(pin.t,pin.slot)}
  });
  stage=document.createElement('div');
  stage.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
  stage.setAttribute('aria-hidden','true');root.replaceChildren(stage);
  still=layer('canvas');motion=layer('canvas');labels=layer('div');
  key=document.createElement('div');
  key.style.cssText='display:none;position:absolute;width:56px;height:56px;transform:translate(-50%,-74%);border-radius:50%;background:radial-gradient(circle at 38% 24%,#fffef1,#fff1aa 70%,#ffca4c);border:3px solid #fffbe0;box-shadow:0 3px 0 #b67231,0 5px 9px #65371544,0 0 0 6px #fffcc45c,0 0 25px 9px #fff26f99';
  key.style.placeItems='center';
  key.innerHTML=token('key',40);
  stage.append(key);
  media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  media?.addEventListener?.('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  if(window.ResizeObserver){
   const observe=new ResizeObserver(resize);observe.observe(root);
   const deck=document.getElementById?.('deck');if(deck)observe.observe(deck)
  }
  else window.addEventListener('resize',resize);
  resize()
 }
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;
  const panel=root.ownerDocument?.getElementById?.('deck');
  const shift=w===window.innerWidth&&panel&&!panel.classList.contains('folded')&&panel.offsetLeft>100?(w-panel.offsetLeft)/w:0;
  // The wallet takes more space than the floating strip on short phones.
  const lift=panel&&h&&!shift&&panel.offsetLeft<100?-Math.min(37,Math.max(2,(h-300)*.14))/h:0;
  if(width===w&&height===h&&shift===sidebarRatio&&liftY===lift)return;
  liftY=lift;
  sidebarRatio=shift;stage.style.transformOrigin=(50*(1-shift))+'% 50%';
  width=w;height=h;
  const top=panel?min(108,max(72,h*.23)):0;
  const bottom=panel&&panel.offsetLeft<100?min(h*.26,76):0;
  safeH=max(.36,1-(top+bottom)/max(1,h));
  safeW=panel&&w<600?.92:1;
  framingY=(top-bottom)/max(2,2*h);
  for(const canvas of [still,motion]){
   const hi=canvas===still;
   const k=min(window.devicePixelRatio||1,hi?2:1.5,sqrt((hi?1300000:410000)/max(w*h,1)));
   canvas.width=max(1,round(w*k));canvas.height=max(1,round(h*k))
  }
  refocus();dirty=true;refresh()
 }
 function position(pin){
  const {mid,scale,dx,dy}=view(width,height,n),[u,v]=project(pin.x,pin.y,pin.h-mid);
  return [width*.5+dx+scale*u,height*.5+dy+scale*v]
 }
 function marker(){
  key.getAnimations?.().forEach(a=>a.cancel());
  key.style.display=n?'none':'grid';
  if(n||!scene)return;
  const [x,y]=position(scene.pins[0]);
  key.style.left=x+'px';key.style.top=y+'px';
  if(active())key.animate?.([{transform:'translate(-50%,-74%)'},{transform:'translate(-50%,-86%)'}],{duration:1200,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
 }
 function format(v){
  if(v<1000)return String(+v.toFixed(2));
  return RentalGoals.compact(v)
 }
 function rise(pin,value,bought,point){
  if(!(value>0)||!labels.animate)return;
  const [x,y]=point||position(pin);
  if(x<30||x>width*(1-sidebarRatio)-30||y+pin.h*P*view(width,height,n).scale<60||y>height+4)return;
  if(labels.childElementCount>=2)labels.firstElementChild.remove();
  const tag=document.createElement('div');
  tag.style.cssText='position:absolute;white-space:nowrap;font:inherit;line-height:1.25;font-size:'+(bought?16:14)+'px;font-weight:800;color:#104b3c;background:'+(bought?'#ffdf78':'#fffdeeec')+';border:1.5px solid #38523c;box-shadow:0 2px 0 #30492e6b;border-radius:20px;padding:3px 8px;left:'+min(width-56,max(x,56))+'px;top:'+min(height-58,max(72,y))+'px';
  if(bought){
   tag.className='yieldPop '+(job.renovate?'up':'q'+(job.quality||0));
   tag.style.left=clamp(x,69,max(69,fullWidth()-69))+'px';
   tag.style.top=clamp(y,155,max(155,height-94))+'px'
  }
  tag.textContent='+¥'+format(value)+(bought?'/秒':'');labels.append(tag);
  const effect=tag.animate([
   {transform:'translate(-50%,-40%) scale(.65)',opacity:0},
   {transform:'translate(-50%,-70%) scale(1.12)',opacity:1,offset:.16},
   {transform:'translate(-50%,-106%) scale(1)',opacity:1,offset:.74},
   {transform:'translate(-50%,-157%) scale(.98)',opacity:0}
  ],{duration:bought?1340:1580,easing:'ease-out'});
  effect.onfinish=()=>tag.remove();
  return true
 }
 function collect(){
  const pins=scene.pins;
  for(let i=0;i<pins.length;i++){
   const pin=pins[sequence++%pins.length];
   if(rise(pin,rates[pin.t]/counts[pin.t],false)){
    if(clock>=nextCoin){celebrate('rent',position(pin));nextCoin=clock+4}
    break
   }
  }
  pulse=clock+(pins.length<4?3.35:2.28)
 }
 // Ray-test orthographic triangles only under a tap. Depth, not house order,
 // chooses the visible facade where a tall roof overlaps another parcel.
 function pick(px,py){
  if(!scene||!width||!height)return null;
  const {mid,scale:k,dx,dy}=view(width,height,n);
  const u=(px-width/2-dx)/k,v=(py-height/2-dy)/k;
  let best=null,front=-Infinity,nearest=null,dist=Infinity;
  for(const pin of scene.pins){
   const {x,y,h,mesh}=pin;
   const a=u-x*C+y*S,b=v-(x*S+y*C)*Q-mid*P;
   const d=(a*k)**2+((b+h*.41*P)*k)**2;
   if((d<dist&&d<22**2)||(!n&&Math.abs(a*k)<30&&Math.abs(b*k+25)<40)){
    nearest=pin;dist=d
   }
   // Entirely inside a lot's ground footprint, even if it was tapped in its garden.
   const u0=a*C+b*S/Q,v0=-a*S+b*C/Q,rc=cos(pin.a||0),rs=sin(pin.a||0);
   if(Math.abs(u0*rc+v0*rs)<5.1&&Math.abs(v0*rc-u0*rs)<5.1)nearest=pin;
   if(!mesh||Math.abs(a)>8||b>5.9||b< -h*P-6)continue;
   const p=new Float32Array(9);
   for(let i=0;i<mesh.length;i+=18){
    for(let j=0;j<3;j++){
     const ix=i+6*j,xx=mesh[ix],yy=mesh[ix+1],z=mesh[ix+2],depth=xx*S+yy*C;
     p[j*3]=xx*C-yy*S-a;p[j*3+1]=depth*Q-z*P-b;p[j*3+2]=depth*P+z*Q
    }
    const w0=p[3]*p[7]-p[4]*p[6],w1=p[6]*p[1]-p[7]*p[0],w2=p[0]*p[4]-p[1]*p[3];
    if(min(w0,w1,w2)<-1e-6&&max(w0,w1,w2)>1e-6)continue;
    const sum=w0+w1+w2;
    if(Math.abs(sum)<1e-7)continue;
    const z=(w0*p[2]+w1*p[5]+w2*p[8])/sum+(x*S+y*C)*P;
    if(z>front){front=z;best=pin}
   }
  }
  return best||nearest
 }
 let light=null,priorSky=null,dissolve=null,blendStart=0,blend=1,priorColors=new Float32Array(0);
 // The two exposures share a camera and depth mask. A pan or purchase
 // during the change refreshes both exposures, never ghosts old lots.
 function sunlight(sky){
  if(sky?.slot!==light?.slot||sky?.city!==light?.city){
   priorSky=sky&&light&&light.city===sky.city&&active()&&still.after?light:null;
   if(priorSky){
    blendStart=clock;
    if(!dissolve){
     dissolve=document.createElement('canvas');
     dissolve.style.cssText=still.style.cssText;
     still.after(dissolve)
    }
    scene.previousGrade=scene.graded
   }
   light=sky;scene.graded=null;dirty=true
  }
  const t=min(1,(clock-blendStart)/7);
  blend=priorSky?t*t*(3-2*t):1;
  if(dissolve&&(!priorSky||blend>=1||!active())){
   dissolve.remove();dissolve=null;priorSky=null;scene.previousGrade=null;blend=1
  }
  if(dissolve)dissolve.style.opacity=String(1-blend)
 }
 function staticMesh(sky,cacheKey){
  const mesh=scene.solid,cached=scene[cacheKey];
  if(!sky||(!city&&!sky.rain&&sky.phase===1))return mesh;
  if(cached?.source===mesh&&cached.slot===sky.slot)return cached.data;
  const data=Quay.grade(new Float32Array(mesh),sky,true);
  scene[cacheKey]={source:mesh,slot:sky.slot,data};
  return data
 }
 function tinted(mesh){
  if(!light||(!city&&!priorSky&&!light.rain&&light.phase===1))return mesh;
  if(colors.length<mesh.length)colors=new Float32Array(Math.ceil(mesh.length/16384)*16384);
  const painted=colors.subarray(0,mesh.length);
  painted.set(mesh);Quay.grade(painted,light,true);
  if(priorSky){
   if(priorColors.length<mesh.length)priorColors=new Float32Array(colors.length);
   const old=priorColors.subarray(0,mesh.length);
   old.set(mesh);Quay.grade(old,priorSky,true);
   for(let i=3;i<mesh.length;i+=6)for(let j=i;j<i+3;j++)painted[j]=old[j]+(painted[j]-old[j])*blend
  }
  return painted
 }
 function bake(){
  if(!dirty||!width||!height||!scene)return;
  const v=view(motion.width,motion.height,n),ctx=motion.getContext('2d');
  raster=Mini.dynamicLayer(ctx,scene.solid,v,mask);
  const camera=view(still.width,still.height,n);
  function expose(target,sky,cacheKey){
   Mini.paint(target,staticMesh(sky,cacheKey),camera);
   shade(ctx,v.scale,target,sky);
   if((!sky?.rain||city===1)&&(sky?.phase===0||sky?.phase===2)){
    const c=target.getContext('2d'),w=target.width,h=target.height,dusk=sky.phase===2;
    if(c.createLinearGradient){
     const wash=c.createLinearGradient(dusk?0:w,0,dusk?w:0,h*.84);
     const hues=Regions.daylight[city];
     wash.addColorStop(0,hues[dusk?2:0]);
     wash.addColorStop(.48,dusk?'#ffbd5b24':'#e3fafa20');
     wash.addColorStop(1,hues[dusk?3:1]);
     c.save();c.fillStyle=wash;c.fillRect(0,0,w,h);c.restore()
    }
    if(dusk)lanterns(target,.52)
   }
   if(sky?.phase===3)lanterns(target)
  }
  if(dissolve){
   dissolve.width=still.width;dissolve.height=still.height;
   expose(dissolve,priorSky,'previousGrade')
  }
  expose(still,light,'graded');
  dirty=false
 }
 function lanterns(target,alpha=1){
  const ctx=target.getContext('2d');
  if(!ctx.createRadialGradient)return;
  const {scale,mid,dx,dy}=view(still.width,still.height,n);
  ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='lighter';
  for(const [a,b,z,r] of Regions.nightLights[city]){
   const [u,v]=project(a,b,z-mid);
   const x=still.width/2+dx+u*scale,y=still.height/2+dy+v*scale,k=r*scale;
   if(x< -k||x>still.width+k||y< -k||y>still.height+k)continue;
   const g=ctx.createRadialGradient(x,y,0,x,y,k);
   g.addColorStop(0,'#ffce7b94');g.addColorStop(.23,'#ffb85c36');g.addColorStop(1,'#ff8b3300');
   ctx.fillStyle=g;ctx.fillRect(x-k,y-k,k*2,k*2)
  }
  ctx.restore()
 }
 // The motion layer already has camera-space depth for every static pixel.
 // Sweep the sun from the upper left and project the highest blocker onto
 // the next pixel. Feather contact edges. Both scratch buffers are reused
 // by the traffic pass immediately afterwards, with no shadow texture.
 function shade(ctx,k,canvas,sky){
  const target=canvas.getContext('2d');
  if(!target.drawImage)return;
  const {base:z,depth:h,rgba,frame}=mask,{width:w,height:t}=motion;
  rgba.fill(0);
  const hour=sky?.phase,overcast=sky?.rain;
  const fall=(overcast?3.55:hour===2?1.22:hour===0?1.84:hour===1?4.9:3.6)/k;
  const feather=min(1.28,k*.19),strength=hour===3?29:overcast?30:hour===2?[78,47,79,68,87,70][city]:hour===0?46:city===5?66:55;
  for(let y=0;y<t;y++){
   for(let x=0,i=y*w;x<w;x++,i++){
    const rise=hour===0&&!overcast;
    const ray=y&&(rise?x+2<w:x>1)?h[i-w+(rise?2:-2)]-fall:-Infinity;
    const d=z[i];
    h[i]=max(d,ray);
    if(d===-Infinity)continue;
    const amount=min(1,max(0,(ray-d)*feather));
    const rim=x&&z[i-1]-d>fall*1.6?9:0;
    if(amount||rim)rgba[i]=(hour===2&&!overcast?0x00734b3d:0x00654a29)|((amount*strength+rim)<<24)
   }
  }
  ctx.putImageData(frame,0,0);
  target.drawImage(motion,0,0,still.width,still.height)
 }
 function settle(){
  if(!job)return;
  if(scene.fresh){scene.solid=combine(scene.solid,scene.fresh);scene.fresh=null;dirty=true}
  job=null;refocus()
 }
 function draw(){
  if(job&&clock-start>=job.duration)settle();
  const sky=quiet||media?.matches?null:Regions.skyAt(city,clock);
  sunlight(sky);
  bake();
  let mesh=traffic(city,ring,clock+4,n,sky?.rain);
  const p=job?min(1,(clock-start)/job.duration):0;
  if(job){
   const [structure,worksite]=SiteWork.mesh(job,p);
   mesh=moving(mesh,structure,worksite)
  }
  raster(tinted(mesh));
  const ctx=motion.getContext('2d'),{scale:k,dx,dy,mid}=view(motion.width,motion.height,n);
  if(active()){
   const rain=priorSky?Number(priorSky.rain)*(1-blend)+Number(sky.rain)*blend:Number(!!sky?.rain);
   if(rain||city===1)ctx.globalAlpha=rain;
   SiteWork.climate(ctx,rain?1:city,clock,k,x=>{
    const y=city===3?-20.5:-14,xx=((x-motion.width/2-dx)/k+y*S)/C;
    return motion.height/2+dy+((xx*S+y*C)*Q+(1.4+mid)*P)*k
   });
   if(rain||city===1)ctx.globalAlpha=1
  }
  if(job){
   const [x,y]=position(job.pin);
   SiteWork.accent(ctx,job,p,[x*motion.width/width,y*motion.height/height],k);
   if(p>.51&&job.gain){
    const px=clamp(x,55,fullWidth()-55),py=clamp(y,126,max(126,height-112));
    if(active())celebrate(job.kind||'build',[px,py],job.quality,job.volume);
    rise(job.pin,job.gain,true,[px,py]);
    job.gain=0
   }
  }
 }
 function stop(){
  clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0;stamp=0
 }
 function schedule(){
  if(!active()||frame||timer)return;
  timer=setTimeout(()=>{timer=0;frame=requestAnimationFrame(tick)},job?16:46)
 }
 function tick(now){
  frame=0;if(!active())return;
  if(stamp)clock+=min(.14,(now-stamp)/1000);
  stamp=now;
  if(waiting&&(!job||clock-start>=.61)){
   const order=waiting;waiting=null;update(order);
  }else draw();
  if(n&&!job&&clock>pulse)collect();
  schedule()
 }
 function refresh(){
  stop();zoom?.cancel();labels.replaceChildren();
  if(!width||!height||document.hidden||!scene)return;
  if(quiet||media?.matches)settle();
  refocus();marker();draw();schedule()
 }
 function update(state){
  const next=state.counts,k=total(next),changed=Regions.configure(state.mapSeed)||city!==state.city;
  const enabled=active(),ev=state.event;
  quiet=!!state.quiet;paused=!!state.paused;
  if(paused||changed){touches.clear();drag=null}
  if(paused&&scene){
   stop();key.getAnimations?.().forEach(a=>a.cancel());return
  }
  const keyStreet=JSON.stringify(state.street||null),decorated=appearance!==keyStreet;
  const incoming=state.levels||Array(10).fill(0);
  const upgraded=incoming.findIndex((v,i)=>v>levels[i]);
  const added=next.findIndex((v,i)=>v>(counts[i]||0));
  const building=!changed&&k>n&&added>=0;
  const repair=!changed&&upgraded>=0;
  const newWork=building||repair||!!ev;
  if(active()&&!changed&&newWork&&job&&clock-start<.61&&!ev?.priority){
   waiting={...state,counts:next.slice(),rates:state.rates.slice()};
   if(!enabled)refresh();
   return
  }
  waiting=null;
  rates=state.rates;
  if(!changed&&!decorated&&!newWork&&n===k&&next.every((x,i)=>counts[i]===x)){
   if(enabled!==active())refresh();
   return
  }
  const old=n,previous=types,previousScene=scene;
  if(changed||k<old||(newWork&&(Math.abs(shiftX)>.42||Math.abs(shiftY)>.42)&&ev?.priority)){
   lens=1;shiftX=shiftY=0;report(100,false,false)
  }
  n=k;city=state.city;counts=next.slice();levels=incoming.slice();
  sites=Regions.sites(city);
  types=samples(counts,changed||n<old?[]:previous);
  const scale=view(width,height,n).scale,before=view(width,height,old).scale;
  const fresh=types.findIndex((t,i)=>t!==previous[i]);
  const show=active()&&newWork&&!!n;
  // A full city has a fixed sample. Show an addition on a visible matching
  // building even if its representative slot didn't change this purchase.
  appearance=keyStreet;tags=state.street?Frontage.tags(state.street,types):[];
  const stable=!changed&&!decorated&&scale===before&&fresh<0&&!repair&&types.length===previous.length;
  if(!show&&stable){
   if(enabled!==active())refresh();
   return
  }
  if(changed||ring!==(types.length>5)){
   parcels.clear();if(changed)parks.clear();
   ring=types.length>5;core=ground(city,ring);base=core;farBase=null;tile='core'
  }
  surroundings();
  stop();zoom?.cancel();labels.replaceChildren();
  const t=ev?.t??(repair?upgraded:added),renovate=ev?ev.kind==='renovate':repair;
  const possible=types.map((type,i)=>i).filter(i=>types[i]===t);
  const visible=i=>{
   const pin={...sites[i],h:2.8},[x,y]=position(pin);
   return x>18&&x<width*(1-sidebarRatio)-18&&y>57&&y<height-62
  };
  const candidate=possible.find(i=>renovate?ev?.slot===i:visible(i)&&previous[i]!==t)
     ??possible.find(visible)??possible[0];
  landed=show?(candidate??fresh):-1;
  const same=previous[landed]===t&&!changed;
  const reward={kind:ev?.kind,volume:ev?.volume||1,quality:ev?.quality||0,gain:ev?.gain};
  // At the cap, unchanged facades stay in the static buffer. Draw just the
  // scaffold above the existing parcel without uploading the whole city again.
  if(show&&stable&&same){
   settle();
   const pin=scene.pins.find(p=>p.slot===landed);
   job={pin,after:new Float32Array(0),existing:true,duration:1.12,...reward};
   start=clock;pulse=clock+2.45;draw();schedule();return
  }
  job=null;
  scene=blocks(city,types,landed,base,detail());dirty=true;
  if(scene.fresh){
   const pin=scene.pins.find(p=>p.slot===landed);
   let prior;
   if(renovate&&same){
    const oldPin=previousScene?.pins.find(p=>p.slot===landed);
    if(oldPin?.mesh){
     prior=new Float32Array(oldPin.mesh.length);offset(prior,0,oldPin.mesh,pin.x,pin.y)
    }
   }
   job={pin,after:scene.fresh,before:prior,renovate,existing:same&&!!old,duration:renovate?1.26:1.12,...reward};
  }
  start=clock;pulse=clock+2.45;
  marker();
  if(!width||!height||document.hidden)return;
  draw();
  if(show&&!changed&&lens===1&&scale<before)zoom=stage.animate?.([{transform:'scale('+min(1.33,before/scale)+')'},{transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.18,.77,.31,1)'});
  schedule()
 }
 return {init,update,pick,adjust}
})();
