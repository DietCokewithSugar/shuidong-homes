// Orthographic camera, shared by hit targets, street lights and the two depth-buffered layers.
function walkView(root,{press,quiet}){
 const $=s=>root.querySelector(s),land=$('.w-land'),move=$('.w-motion'),fx=$('.w-sky'),pins=$('.w-pins');
 const {sin,cos,round,min,max,sqrt}=Math,clamp=(x,a,b)=>min(b,max(a,x));
 let width=0,height=0,view,scene,raster,state,signature='',dirty=true,target=null,cache=null;
 let zoom=1,dx=0,dy=0,last=0,block=false,gesture=null,touch=new Map(),mask={},centerY,unit;
 function layout(){
  width=root.clientWidth;height=root.clientHeight;
  for(const canvas of [land,move,fx]){
   const ratio=min(devicePixelRatio||1,canvas===land?2.3:1.6,sqrt((canvas===land?1960000:495000)/max(width*height,1)));
   canvas.width=max(1,round(width*ratio));canvas.height=max(1,round(height*ratio))
  }
  dirty=true
 }
 function setup(){
  const {floor,subject,map}=state,inside=floor!=null,close=subject!=null;
  const angle=inside?.58:.512,pitch=inside?.608:map?.71:.579;
  const top=height<440?53:84,bottom=height<440?80:width<760&&height>width?164:119;
  const usable=max(height-top-bottom,height*.59);
  const field=inside?min(width/16.1,usable/12.6):close?min(width/(subject===6?21:subject===7?24:14),usable/(subject===6?16:12)):
    map?min(max(width/57,usable/85),usable/39):min(max(width/37,usable/38),min(width/22.9,usable/15.7));
  unit=field;centerY=height/2+(top-bottom)*.5;
  const scale=field*zoom;
  const p=target||[0,1,1.42];
  const cx=(p[0]*cos(angle)-p[1]*sin(angle))*scale;
  const cy=((p[0]*sin(angle)+p[1]*cos(angle))*sin(pitch)-p[2]*cos(pitch))*scale;
  view={yaw:angle,pitch,mid:0,scale,dx:width*dx-cx,dy:height*dy-cy+(top-bottom)*.5}
 }
 function at(x,y,z){
  const {yaw:a,pitch:b,scale:k,dx,dy}=view;
  return [width/2+dx+(x*cos(a)-y*sin(a))*k,height/2+dy+((x*sin(a)+y*cos(a))*sin(b)-z*cos(b))*k]
 }
 function scaled(c){
  const s=c.width/width;
  return {...view,scale:view.scale*s,dx:view.dx*s,dy:view.dy*c.height/height}
 }
 function position(){
  const arr=Array.from(pins.children),used=[];
  for(const p of arr){
   const [x,y]=at(...p.dataset.x.split(',').map(Number));
   const top=height<460?49:width<610?96:64,bottom=height<460?79:width<710?168:105;
   const side=state.map?42:26;
   const skip=x<side||x>width-side||y<top+50||y>height-bottom+26||
    !state.map&&x>width-88&&Math.abs(y-25-height*.45)<95||
    used.some(([a,b])=>state.map?Math.abs(x-a)<93&&Math.abs(y-b)<52:Math.hypot(x-a,y-b)<55);
   p.hidden=skip;
   if(skip)continue;
   p.style.left=x+'px';p.style.top=y+'px';used.push([x,y])
  }
  const z=$('[data-w="recenter"]');if(z)z.textContent=round(zoom*100)+'%'
 }
 // A block may reach 60k triangles at the festival. Discard off-screen
 // batches before drawing the static scene or building the motion depth buffer.
 function batches(raw){
  const boxes=[];
  for(let j=0;j<raw.length;j+=18*72){
   let x=1e4,y=1e4,z=1e4,X=-x,Y=-y,Z=-z;
   const end=min(j+18*72,raw.length);
   for(let k=j;k<end;k+=6){
    x=min(x,raw[k]);X=max(X,raw[k]);y=min(y,raw[k+1]);Y=max(Y,raw[k+1]);z=min(z,raw[k+2]);Z=max(Z,raw[k+2])
   }
   boxes.push({j,end,x,y,z,X,Y,Z})
  }
  return boxes
 }
 function visible(){
  if(!scene.boxes)return scene.raw;
  const {yaw,pitch,scale,dx,dy}=view,C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  const left=(-width*.5-dx-2)/scale,right=(width*.5-dx+2)/scale;
  const top=(-height*.5-dy-2)/scale,bottom=(height*.5-dy+2)/scale;
  const keep=scene.boxes.filter(b=>b.X*C-b.y*S>=left&&b.x*C-b.Y*S<=right&&
   (b.X*S+b.Y*C)*Q-b.z*P>=top&&(b.x*S+b.y*C)*Q-b.Z*P<=bottom);
  if(keep.length===scene.boxes.length)return scene.raw;
  if(keep.length===scene.used?.length&&keep.every((b,i)=>b===scene.used[i]))return scene.visible;
  // Reuse one backing buffer while dragging. A new subarray identity tells
  // Mini.paint to upload only when the actual list of batches has changed.
  if(!scene.scratch)scene.scratch=new Float32Array(scene.raw.length);
  let p=0;
  for(const b of keep){scene.scratch.set(scene.raw.subarray(b.j,b.end),p);p+=b.end-b.j}
  scene.used=keep;scene.visible=scene.scratch.subarray(0,p);
  return scene.visible
 }
 function signs(){
  if(state.floor!=null||state.map||view.scale<12)return;
  const ctx=land.getContext('2d'),{yaw,pitch,scale}=view;
  // Project shop signs onto the visible front planes, at the same angle as the arcade.
  for(const [i,name] of [[-2,'东江茶楼'],[-1,'花市'],[1,'照相馆'],[2,'饼家']]){
   const [x,y]=at(i*5.95-1.93,-2.33,4.92);
   const k=scale*land.width/width;
   ctx.save();ctx.setTransform(k*cos(yaw),k*sin(yaw)*sin(pitch),0,k*cos(pitch),x*land.width/width,y*land.height/height);
   ctx.fillStyle='#75442b';ctx.fillRect(-.39,-.16,.78,2.01);
   ctx.fillStyle=i===-1||i===1?'#1d7069':'#c14b32';ctx.fillRect(-.35,-.1,.7,1.87);
   ctx.fillStyle='#ffe8ad';ctx.textAlign='center';ctx.textBaseline='middle';ctx.scale(.01,.01);
   ctx.font='700 '+(name.length===4?41:48)+'px Shuidong';
   for(let j=0;j<name.length;j++)ctx.fillText(name[j],0,82+(j-(name.length-1)/2)*(name.length===4?44:52));
   ctx.restore()
  }
 }
 let sunset=null;
 function clearSunset(){sunset?.remove();sunset=null}
 function bake(){
  clearSunset();
  if(!width||!height||!state)return;
  setup();const mesh=visible();Mini.paint(land,mesh,scaled(land));signs();
  if(state.floor==null)raster=Mini.dynamicLayer(move.getContext('2d'),mesh,scaled(move),mask);
  else{raster=null;move.getContext('2d').clearRect(0,0,move.width,move.height)}
  dirty=false;position()
 }
 function glow(c,x,y,r,tone){
  if(x<-r||y<-r||x>width+r||y>height+r)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,'#ffac3600');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function sky(t){
  const c=fx.getContext('2d'),{e}=state,k=view.scale;
  c.setTransform(fx.width/width,0,0,fx.height/height,0,0);c.clearRect(0,0,width,height);
  if(state.floor!=null)return;
  if(e.phase===3){
   c.globalCompositeOperation='lighter';
   for(const [x,y,z] of scene.lamps)glow(c,...at(x,y,z),y>6?.81*k:1.18*k,y>6?'#ff96335c':'#ffc24788');
   for(let i=-3;i<=3;i++)glow(c,...at(i*5.95,-3.28,1.09),2.8*k,'#ff983344');
   for(const s of [-1,1])glow(c,...at(-.8+1.75*s,13,1.4),2*k,'#ff922966');
   if((state.total===12||e.fest)&&!quiet()){
    for(let n=0;n<3;n++){
     const u=(t*.51+n*.344)%1,[x,y]=at(-9+n*10,3,8.6+sin(n+t*.24));
     c.fillStyle=['#ffde83','#ff877b','#83fbe8'][n];c.globalAlpha=1-u;
     for(let j=0;j<28;j++){const a=j*2.4,l=k*(1.96+(j%3)*.53)*sqrt(u);c.fillRect(x+cos(a)*l,y+sin(a)*l+u*u*k*2.11,3,3)}
    }
    c.globalAlpha=1
   }
   c.globalCompositeOperation='source-over'
  }
  if(e.rain&&!quiet()){
   c.strokeStyle='#e9fbff91';c.lineWidth=1.1;c.beginPath();
   for(let j=0;j<min(360,100+width*.18);j++){
    const x=((j*139.1+t*93)%(width+30))-18,y=(j*739.81+t*(361+(j%5)*67))%(height+45)-30;
    c.moveTo(x,y);c.lineTo(x+2.21,y+10+j%6)
   }c.stroke()
  }
  if(e.phase===0&&!quiet()){
   for(let i=0;i<5;i++){
    const u=(t*.46+i*.21)%1,[x,y]=at(-8+.24*sin(i+t),5,1.25+1.08*u);
    c.fillStyle='rgba(255,255,245,'+.57*(1-u)+')';c.beginPath();c.arc(x,y,k*(.07+u*.114),0,Math.PI*2);c.fill()
   }
  }
 }
 function draw(t,forced=false){
  if(!state||!width||!height||root.hidden)return;
  if(!forced&&!dirty&&(quiet()||!raster||t-last<.071))return;
  if(dirty)bake();
  if(raster)raster(Quay.moving(state,quiet()?0:t));
  sky(t);last=t
 }
 function sync(next,reset=false){
  if(!width||root.clientWidth!==width||root.clientHeight!==height)layout();
  const {floor,subject,map,e,marks,homes,total,guest,level}=next;
  const id=floor!=null?[floor,e.phase,guest,marks.join('')].join('/'):[e.slot,map,total>=9,homes>=1,homes>=3,homes>=5,!!level].join('|');
  // Crossfade only in the same street view. Never retain a previous camera,
  // indoor frame or on-screen controls when the player pans or takes a photo.
  let snapshot=null;
  if(!quiet()&&!reset&&!dirty&&state&&state.floor==null&&floor==null&&
     state.e.slot!==e.slot&&state.map===map&&state.subject===subject&&land.animate){
   snapshot=land.cloneNode(false);
   snapshot.style.pointerEvents='none';
   snapshot.getContext('2d').drawImage(land,0,0)
  }
  state=next;
  if(reset){
   const p=WalkClock.places[subject];
   target=p?[p.x,p.y,p.z-(subject===6?3.9:.31)]:floor!=null?[0,0,1.59]:map?[0,2,1.2]:null;
   dx=dy=0;zoom=1;dirty=true;touch.clear();gesture=null;
   if(!quiet())land.animate?.([{opacity:.83},{opacity:1}],{duration:180})
  }
  if(signature!==id){
   signature=id;
   if(floor!=null)scene={raw:Quay.room(floor,state)};
   else if(cache?.id===id)scene=cache;
   else{scene=Quay.street(state,map);Quay.grade(scene.raw,e);scene.boxes=batches(scene.raw);scene.id=id;cache=scene}
   dirty=true
  }
  if(dirty)draw(performance.now()/1000,true);else position();
  if(snapshot){
   sunset=snapshot;land.after(snapshot);
   const fade=snapshot.animate([{opacity:1},{opacity:0}],{duration:4200,easing:'ease-in-out',fill:'forwards'});
   fade.onfinish=()=>{if(snapshot===sunset)clearSunset()}
  }
 }
 function adjust(z,x,y){
  if(!state||state.map||state.subject!=null)return;
  zoom=clamp(z,state.floor!=null?1:.75,3);
  if(state.floor!=null){
   const edge=(zoom-1)*.5;
   dx=clamp(x,-edge,edge);dy=clamp(y,-edge,edge)
  }else{
   // Pan in projected world units. Keep a photographed landmark or the
   // centre of the street within easy reach, including after a map jump.
   const a=view.yaw,b=view.pitch,k=unit*zoom,origin=target||[0,1,1.42];
   let best=Infinity;
   for(const p of [...WalkClock.places,{x:0,y:1,z:1.42}]){
    const u=origin[0]-p.x,v=origin[1]-p.y;
    const sx=(u*cos(a)-v*sin(a))*k,sy=((u*sin(a)+v*cos(a))*sin(b)-(origin[2]-p.z)*cos(b))*k;
    const ex=x*width-sx,ey=y*height-sy,d=Math.hypot(ex,ey);
    if(d>=best)continue;
    best=d;
    const r=min(1,max(min(width,height)*.29,6*k)/(d||1));
    dx=(sx+r*ex)/width;dy=(sy+r*ey)/height
   }
  }
  dirty=true
 }
 function step(a){
  if(!a){target=state.floor!=null?[0,0,1.59]:null;adjust(1,0,0);return}
  const r=clamp(zoom+a,.75,3)/zoom;adjust(zoom*r,dx*r,dy*r)
 }
 function jump(x,y,z,k){
  target=[x,y,z];zoom=k;dx=dy=0;dirty=true;draw(performance.now()/1000,true)
 }
 function motion(){
  const [a,b=a]=touch.values();
  return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:max(8,Math.hypot(a.x-b.x,a.y-b.y)),zoom,dx,dy}
 }
 land.addEventListener('pointerdown',ev=>{
  if(!state||state.subject!=null||ev.button!==0||touch.size>=2)return;
  block=touch.size>0;touch.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});gesture=motion();
  try{land.setPointerCapture(ev.pointerId)}catch{}
 });
 land.addEventListener('pointermove',ev=>{
  if(!touch.has(ev.pointerId)||!gesture||!view)return;
  touch.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
  const {x,y,d}=motion(),g=gesture;
  if(!block&&Math.hypot(x-g.x,y-g.y)<6)return;
  block=true;const r=clamp(g.zoom*d/g.d,state.floor!=null?1:.75,3)/g.zoom;
  // Reproject the original contact point at the new scale. view.dx/dy
  // already contain the last frame's displacement and must not feed back.
  adjust(g.zoom*r,g.dx*r+(x-g.x+(g.x-width/2)*(1-r))/width,
   g.dy*r+(y-g.y+(g.y-centerY)*(1-r))/height)
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])land.addEventListener(type,ev=>{
  if(!touch.delete(ev.pointerId))return;gesture=touch.size?motion():null
 });
 land.addEventListener('wheel',ev=>{
  ev.preventDefault();if(!view||state.map||state.subject!=null)return;
  const r=clamp(zoom*Math.exp(-clamp(ev.deltaY,-180,180)*.0018),state.floor!=null?1:.75,3)/zoom;
  adjust(zoom*r,dx*r+(ev.clientX-width/2)*(1-r)/width,dy*r+(ev.clientY-centerY)*(1-r)/height)
 },{passive:false});
 land.addEventListener('click',ev=>{
  if(block||!view||!state||state.subject!=null||state.floor!=null)return;
  const within=(x,y,z,r)=>{const [u,v]=at(x,y,z);return Math.hypot(u-ev.clientX,v-ev.clientY)<max(25,r*view.scale)};
  if(state.map)return press('street');
  for(const p of WalkClock.places)if(p.when(state.e)&&within(p.x,p.y,p.z,1.48))return press('photo',p.id);
  if(within(0,-5,3.71,3.76))return press('home');
  const closest=WalkClock.places.find(p=>within(p.x,p.y,p.z,2.53));
  if(closest)press('info',closest.id)
 });
 window.addEventListener('resize',()=>{if(!root.hidden)layout()});
 function photo(){
  const card=document.createElement('canvas');card.width=492;card.height=324;
  const c=card.getContext('2d'),w=min(width,height*card.width/card.height),h=w*card.height/card.width;
  const top=clamp(height*.5+((height<440?53:84)-(height<440?80:width<760&&height>width?164:119))*.5-h/2,0,height-h);
  for(const layer of [land,move,fx]){
   const k=layer.width/width,v=layer.height/height;
   c.drawImage(layer,(width-w)*k/2,top*v,w*k,h*v,0,0,card.width,card.height)
  }
  return card.toDataURL('image/webp',.79)
 }
 return {sync,draw,jump,step,photo,release(){clearSunset();state=null;signature='';cache=scene=raster=null;mask={};touch.clear();gesture=null;dirty=true}}
}
