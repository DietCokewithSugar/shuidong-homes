// The street clock is decorative, independent of game months, cash flow and the random seed.
const Street9=(()=>{
 const {sin,cos,min,max,round,hypot}=Math;
 function lanes(paths){
  const routes=[];
  for(const points of paths){
   const segments=[];let length=0;
   for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,n=hypot(dx,dy);
    if(n<.01)continue;
    segments.push({x,y,dx:dx/n,dy:dy/n,at:length});length+=n
   }
   if(length<20)continue;
   const route={segments,length};
   // OSM paths can share a long approach. Prefer different roads over piling up cars.
   const samples=Array.from({length:16},(_,i)=>point(route,length*(i+.5)/16));
   if(routes.some(r=>samples.filter(p=>r.samples.some(q=>hypot(p.x-q.x,p.y-q.y)<6)).length>5))continue;
   routes.push({...route,samples});if(routes.length===5)break
  }
  return routes
 }
 function point(route,d){
  let s=route.segments[0];
  for(const next of route.segments){if(next.at>d)break;s=next}
  return {x:s.x+(d-s.at)*s.dx,y:s.y+(d-s.at)*s.dy}
 }
 function traffic(routes,t,h){
  const out=[];
  for(const [k,r] of routes.entries()){
   const count=max(2,round(r.length/65));
   for(let i=0;i<count;i++){
    const d=(r.length*(i+.24+.12*(k%3))/count+t*(7.6+(k%3)*1.1))%r.length;
    const {x,y}=point(r,d);
    if(max(Math.abs(x),Math.abs(y))>=h-1.9)continue;
    const a=point(r,max(0,d-2.4)),b=point(r,min(r.length,d+2.4));
    out.push({x,y,heading:Math.atan2(b.y-a.y,b.x-a.x),tone:(i+2*k)%5})
   }
  }
  return out
 }
 // Curved bow, two folded sails or a launch cabin. +X points down the route.
 function boat(m,sail,color){
  const hull=[[-3,-1.15],[1.5,-1.34],[3.8,0],[1.5,1.34],[-3,1.15]];
  for(const [i,[x,y]] of hull.entries()){
   const [u,v]=hull[(i+1)%hull.length];
   m.f('fff6d4',1,[0,0,.96],[x,y,.96],[u,v,.96]);
   m.f(color,.94,[x*.84,y*.84,0],[u*.84,v*.84,0],[u,v,.96],[x,y,.96])
  }
  if(sail){
   m.box(.18,0,.95,.14,.14,6,'976546');
   m.f(color,1,[.07,.12,6.9],[-1.1,.45,1.6],[.07,.12,1.52]);
   m.f(color,.82,[.07,.12,6.9],[-2.76,0,1.69],[-1.1,.45,1.6]);
   m.f('fffaea',1,[.43,0,6.33],[.55,0,1.55],[3.26,.12,1.24])
  }else{
   m.box(-.42,0,.96,3.12,2.14,1.22,'446e78');m.box(-.42,0,2.18,3.51,2.32,.3,color)
  }
 }
 function decorations(g,routes,t){
  const m=new Mini.Mesh();
  for(const {x,y,heading,tone} of traffic(routes,t,g.h)){
   if(g.ferry){
    if(Math.abs(x-8.5*cos(heading))>g.h || Math.abs(y-8.5*sin(heading))>g.h)continue;
    m.locate(x,y,-2+sin(t*2+tone)*.11,1.32,heading);
    boat(m,false,tone%2?'ff9453':'fff9d6');
    for(const v of [-1,1])m.stripe(-2.46,v,-6.4,v*1.8,.04,.52,'c6f5e8');
    continue
   }
   m.locate(x,y,.22,1.16,heading);
   m.box(0,0,0,4.65,2.13,.52,'5a504b');
   m.box(0,0,.48,4.92,2.26,.95,['e16149','ffcf58','fff8dd','45889c','ef9e61'][tone]);
   m.box(-.23,0,1.43,2.89,1.94,.79,'385a65');m.box(-.23,0,2.2,2.7,2,.2,'fff9e2');
   for(const side of [-1,1])m.box(2.27,side*.74,1.42,.4,.44,.05,'fff9b2')
  }
  m.locate(0,0);
  for(const [i,[x,y]] of g.waves.entries()){
   const f=t*1.92+i*3.1427+x*.47,dx=sin(t*.95+i)*2.45;
   const u=max(-g.h+.3,x+dx-1.5),v=min(g.h-.3,u+3.35+sin(f)*2.8);
   if(v<=u)continue;
   m.stripe(u,y,v,y,-1.95,.36+.32*(1+cos(f)),sin(f)>.16?'c5f3df':'94ded1');
   if(i%4===0)m.stripe(u+1,y+1.64,min(g.h,v+.9),y+1.64,-1.94,.45,'e5f8d8')
  }
  for(const [i,b] of g.boats.entries()){
   const wave=sin(t*1.56+i*2.1);
   const sail=!!g.ferry||b.anchor;
   m.locate(b.x,b.y,-2+wave*.1,b.l*(sail?1.13:1)/7,b.a*.01745+Math.PI/2+.037*wave);
   boat(m,sail,sail?(i%2?'ffb035':'ef674a'):['efaf46','ffefbf','d56944','f5b129'][i%4])
  }
  return m.seal()
 }
 function mount(canvas){
  const ctx=canvas.getContext('2d'),media=matchMedia('(prefers-reduced-motion: reduce)');
  let scene=null,timer=0,frame=0,seconds=0,previous=0,frames=0,cost=0,maskCount=0;
  const stopped=()=>document.hidden||document.getElementById('modal').open;
  function pause(){
   clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=previous=0
  }
  function refresh(){
   pause();if(!scene||stopped()||(media.matches||document.body?.classList?.contains('quiet11'))&&scene.raster)return;
   frame=requestAnimationFrame(draw)
  }
  function draw(now){
   frame=0;
   if(!scene||stopped())return;
   if(previous)seconds+=min(.15,(now-previous)/1000);
   previous=now;
   if(!scene.raster){
    scene.raster=Mini.dynamicLayer(ctx,scene.mesh,scene.camera);maskCount++
   }
   const start=performance.now();
   scene.raster(decorations(scene.g,scene.routes,seconds));
   frames++;cost=performance.now()-start;
   if(!media.matches&&!document.body?.classList?.contains('quiet11'))timer=setTimeout(()=>{timer=0;frame=requestAnimationFrame(draw)},cost>8?98:46)
  }
  function reset(g,routes,mesh,camera,w,h){
   pause();
   const factor=min(1,Math.sqrt(520000/(w*h)));
   canvas.width=round(w*factor);canvas.height=round(h*factor);
   scene={g,routes,mesh,camera:{...camera,scale:camera.scale*factor,dx:camera.dx*factor,dy:camera.dy*factor}};
   canvas.hidden=false;refresh()
  }
  function hide(){pause();canvas.hidden=true;scene=null}
  document.addEventListener('visibilitychange',refresh);
  media.addEventListener?.('change',refresh);
  new MutationObserver(refresh).observe(document.getElementById('modal'),{attributes:true,attributeFilter:['open']});
  return {reset,hide,stats:()=>({frames,cost,maskCount,ready:!!scene?.raster,paused:!timer&&!frame})}
 }
 return {mount,traffic,lanes,decorations}
})();
