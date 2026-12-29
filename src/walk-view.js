// Each shot uses a fixed camera for the album subject selected on entry.
function walkView(root,quiet){
 const $=s=>root.querySelector(s),land=$('.w-land'),move=$('.w-motion'),fx=$('.w-sky');
 const {sin,cos,round,min,max,sqrt}=Math,clamp=(x,a,b)=>min(b,max(a,x));
 let width=0,height=0,view,scene,raster,state,dirty=true,last=0,mask={};
 function layout(){
  width=root.clientWidth;height=root.clientHeight;
  for(const canvas of [land,move,fx]){
   const ratio=min(devicePixelRatio||1,canvas===land?2.3:1.6,sqrt((canvas===land?1960000:495000)/max(width*height,1)));
   canvas.width=max(1,round(width*ratio));canvas.height=max(1,round(height*ratio))
  }
  dirty=true
 }
 function setup(){
  const {subject}=state,angle=.512,pitch=.579;
  const top=height<440?53:84,bottom=height<440?80:width<760&&height>width?164:119;
  const usable=max(height-top-bottom,height*.59);
  const scale=min(width/(subject===6?21:subject===7?24:14),usable/(subject===6?16:12));
  const {x,y,z}=WalkClock.places[subject],focusZ=z-(subject===6?3.9:.31);
  const cx=(x*cos(angle)-y*sin(angle))*scale;
  const cy=((x*sin(angle)+y*cos(angle))*sin(pitch)-focusZ*cos(pitch))*scale;
  view={yaw:angle,pitch,mid:0,scale,dx:-cx,dy:-cy+(top-bottom)*.5}
 }
 function at(x,y,z){
  const {yaw:a,pitch:b,scale:k,dx,dy}=view;
  return [width/2+dx+(x*cos(a)-y*sin(a))*k,height/2+dy+((x*sin(a)+y*cos(a))*sin(b)-z*cos(b))*k]
 }
 function scaled(c){
  const s=c.width/width;
  return {...view,scale:view.scale*s,dx:view.dx*s,dy:view.dy*c.height/height}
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
  const {yaw,pitch,scale,dx,dy}=view,C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  const left=(-width*.5-dx-2)/scale,right=(width*.5-dx+2)/scale;
  const top=(-height*.5-dy-2)/scale,bottom=(height*.5-dy+2)/scale;
  const keep=scene.boxes.filter(b=>b.X*C-b.y*S>=left&&b.x*C-b.Y*S<=right&&
   (b.X*S+b.Y*C)*Q-b.z*P>=top&&(b.x*S+b.y*C)*Q-b.Z*P<=bottom);
  if(keep.length===scene.boxes.length)return scene.raw;
  const visibleMesh=new Float32Array(keep.reduce((n,b)=>n+b.end-b.j,0));
  let p=0;
  for(const b of keep){visibleMesh.set(scene.raw.subarray(b.j,b.end),p);p+=b.end-b.j}
  return visibleMesh
 }
 function signs(){
  if(view.scale<12)return;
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
 function bake(){
  if(!width||!height||!state)return;
  setup();const mesh=visible();Mini.paint(land,mesh,scaled(land));signs();
  raster=Mini.dynamicLayer(move.getContext('2d'),mesh,scaled(move),mask);
  dirty=false
 }
 function glow(c,x,y,r,tone){
  if(x<-r||y<-r||x>width+r||y>height+r)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,'#ffac3600');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function sky(t){
  const c=fx.getContext('2d'),{e}=state,k=view.scale;
  c.setTransform(fx.width/width,0,0,fx.height/height,0,0);c.clearRect(0,0,width,height);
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
 function sync(next){
  if(!width||root.clientWidth!==width||root.clientHeight!==height)layout();
  state=next;scene=Quay.street(state);
  Quay.grade(scene.raw,state.e);scene.boxes=batches(scene.raw);
  if(!quiet())land.animate?.([{opacity:.83},{opacity:1}],{duration:180});
  dirty=true;draw(performance.now()/1000,true)
 }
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
 return {sync,draw,photo,release(){state=scene=raster=null;mask={};dirty=true}}
}
