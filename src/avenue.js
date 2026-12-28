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
 function parcel(t,city,lod,level,a,tag){
  const id=[city,t,+lod,min(5,level),a,tag].join('/');
  if(!parcels.has(id)){
   const m=new Mini.Mesh(),k=t===9?.85:1;
   m.locate(0,0,.073,k,a);const h=tag?Frontage.build(m,t,city,lod,level,tag):Atlas.build(m,t,city,lod,level);
   parcels.set(id,{h:h*k,mesh:m.seal()});
   if(parcels.size>42)parcels.delete(parcels.keys().next().value)
  }
  return parcels.get(id)
 }
 function lot(m,x,y){
  m.box(x,y,.08,10,10,.14,'dfbd85');
  m.box(x,y,.23,8.5,7.6,.09,'f0d395');
  for(let i=-4;i<=4;i++)for(const side of [-1,1]){
   m.box(x+i,y+side*3.8,.33,.71,.14,.04,'fffad8');
   m.box(x+side*4.26,y+i*.9,.33,.14,.63,.04,'fffad8')
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   m.box(x+4.4*a,y+4*b,.22,.3,.3,1.23,'945733');
   m.box(x+4.4*a,y+4*b,1.35,.4,.4,.38,'ff783c')
  }
  for(let i=0;i<3;i++)m.box(x-2.8,y+2.6,.33+i*.23,2.3,.95,.2,'b77948')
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
 function blocks(city,types,arriving,base){
  const m=new Mini.Mesh(),pins=[],parts=[];
  let fresh,size=base.length;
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
   const {h,mesh}=parcel(t,city,types.length>5,levels[t],a,tags[i]);
   pins.push({t,x,y,h,a,slot:i,mesh});
   if(i===arriving){
    fresh=new Float32Array(mesh.length);offset(fresh,0,mesh,x,y)
   }else{parts.push({mesh,x,y});size+=mesh.length}
  }
  const land=m.seal(),solid=new Float32Array(size+land.length);
  solid.set(base);solid.set(land,base.length);
  let index=base.length+land.length;
  for(const {mesh,x,y} of parts){offset(solid,index,mesh,x,y);index+=mesh.length}
  return {solid,fresh,pins}
 }
 let sidebarRatio=0,liftY=0;
 // Offsets are fractions of the usable map, so the same lens works on both
 // canvas resolutions, when the drawer changes height and on screen rotation.
 let lens=1,shiftX=0,shiftY=0,report=()=>{},celebrate=()=>{};
 const clamp=(x,a,b)=>min(b,max(a,x));
 const limits=[.75,3],touches=new Map();
 let drag=null,blocked=false,request=0,lastPaint=0;
 const fullWidth=()=>width*(1-sidebarRatio);
 function applyLens(z,x=0,y=0,live=false){
  const k=clamp(z,...limits),extent=max(0,(k-1)/2);
  x=clamp(x,-extent,extent);y=clamp(y,-extent,extent);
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
  marker();draw()
 }
 function commitCamera(){
  if(request)cancelAnimationFrame(request);
  request=0;
  if(!paused&&dirty)refresh()
 }
 function adjust(step){
  if(paused)return;
  const z=step?clamp((round(lens*100)+step)/100,...limits):1;
  applyLens(z,shiftX*z/lens,shiftY*z/lens)
 }
 function point(x,y){
  const box=root.getBoundingClientRect();
  return [(x-box.left)/fullWidth()-.5,(y-box.top)/height-.5-liftY]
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
  const world=37+13.4*sqrt(max(0,min(n,sites.length)-1));
  const scale=max(height/(world*1.12),min(width*(1-sidebarRatio)/world,height/(world*.668)));
  return {yaw,pitch,mid:1.65,scale:scale*lens,dx:width*(shiftX*(1-sidebarRatio)-sidebarRatio/2),dy:height*(liftY+shiftY)}
 }
 // Two canvas layers share a projection and a depth mask. Only traffic is
 // redrawn while idle. Stable layouts at the cap can reuse the entire depth mask.
 let root,stage,still,motion,labels,key,media;
 let width=0,height=0,city=-1,n=0,types=[],counts=[],rates=[],quiet=false,paused=false;
 let base,ring,scene,raster,dirty=false,zoom,start=0,clock=0,stamp=0,timer=0,frame=0;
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
  key.style.cssText='display:none;position:absolute;width:56px;height:56px;transform:translate(-50%,-92%);background:radial-gradient(#ffe984 5%,#fff2aa82 35%,transparent 70%)';
  key.style.placeItems='center';key.style.filter='drop-shadow(0 3px 0 #79442844)';
  key.innerHTML=token('key',45);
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
  for(const canvas of [still,motion]){
   const hi=canvas===still;
   const k=min(window.devicePixelRatio||1,hi?2:1.5,sqrt((hi?1300000:410000)/max(w*h,1)));
   canvas.width=max(1,round(w*k));canvas.height=max(1,round(h*k))
  }
  dirty=true;refresh()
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
  if(active())key.animate?.([{transform:'translate(-50%,-92%)'},{transform:'translate(-50%,-104%)'}],{duration:1200,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
 }
 function format(v){
  if(v<1000)return String(+v.toFixed(2));
  const p=min(5,floor(Math.log10(v)/3)),x=v/1000**p;
  const d=x<10?100:x<100?10:1;
  return floor(x*d+1e-8)/d+['','K','M','B','T','Q'][p]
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
 let light=null;
 // Grade a copy once per change of daylight, never the cached parcel geometry.
 function tinted(mesh){
  if(!light||(!light.rain&&light.phase<2))return mesh;
  const painted=Quay.grade(mesh.slice(),light);
  if(light.phase===3)for(let i=3;i<mesh.length;i+=6)
   for(let j=i;j<i+3;j++)painted[j]=.70*painted[j]+.30*mesh[j];
  return painted
 }
 function bake(){
  if(!dirty||!width||!height||!scene)return;
  Mini.paint(still,tinted(scene.solid),view(still.width,still.height,n));
  raster=Mini.dynamicLayer(motion.getContext('2d'),scene.solid,view(motion.width,motion.height,n));
  dirty=false
 }
 function settle(){
  if(!job)return;
  if(scene.fresh){scene.solid=combine(scene.solid,scene.fresh);scene.fresh=null;dirty=true}
  job=null
 }
 function draw(){
  if(job&&clock-start>=job.duration)settle();
  const sky=city===0&&!quiet?WalkClock.sky(floor(clock/WalkClock.period)):null;
  if(sky?.slot!==light?.slot){light=sky;dirty=true}
  bake();
  let mesh=traffic(city,ring,clock+4,n,sky?.rain);
  const p=job?min(1,(clock-start)/job.duration):0;
  if(job){
   const [structure,worksite]=SiteWork.mesh(job,p);
   mesh=combine(combine(mesh,structure),worksite)
  }
  raster(tinted(mesh));
  const ctx=motion.getContext('2d'),{scale:k,dx,dy,mid}=view(motion.width,motion.height,n);
  if(active()){
   SiteWork.climate(ctx,sky?.rain?1:city,clock,k,x=>{
    const y=city===3?-20.5:-14,xx=((x-motion.width/2-dx)/k+y*S)/C;
    return motion.height/2+dy+((xx*S+y*C)*Q+(1.4+mid)*P)*k
   })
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
  marker();draw();schedule()
 }
 function update(state){
  const next=state.counts,k=total(next),changed=city!==state.city;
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
  if(changed||k<old){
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
   ring=types.length>5;base=ground(city,ring)
  }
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
  scene=blocks(city,types,landed,base);dirty=true;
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
