// Gestures share one animation-frame queue per viewport. Redraw on change only.
const District=(()=>{
 const $=id=>document.getElementById(id),canvas=$('atlas'),clip=Mini.clip;
 const plots=JSON.parse($('scenes').textContent),plans=JSON.parse($('blocks').textContent);
 const {sin,cos,min,max,round,abs}=Math;
 const life=Street9.mount($('life9')),routes=plots.map((d,i)=>Street9.lanes(plans[i].ferry||d.traffic));
 const theme=[
  ['e9dbaf','db947d','90bf80','408763','e7ab45','95cd6d'],
  ['e6cc9f','a39a8e','bcbb71','aa7941','ec9a3a','5e935a'],
  ['dfd4c0','838992','85b288','487669','c16a46','a8c86c'],
  ['ffe09f','d99d87','9ddd75','588c60','e89482','9aca94']
 ];
 // Public scenery has no pins, contracts or effect on the economy.
 function scenery(m,c,g){
  const box=m.box.bind(m),disk=m.disk.bind(m),tile='4a606b',red='bd4939',gold='f4bc58',cream='fff4d6';
  const hip=(z,w,d,h,tone=tile)=>Mini.hip(m,0,0,z,w,d,h,tone,true,true);
  const avoid=[];
  function site(x,y,r,k=1,a=0){
   m.locate(x,y,.2,k,a);avoid.push([x,y,r*k]);
   disk(1.4,-1.2,0,r,r*.84,'aaad7c',12)
  }
  function lantern(x,y,z){
   box(x,y,z+2,.17,.17,.86,red);box(x,y,z,1.55,1.55,2.1,'ea5034');box(x,y,z-.27,1.2,1.2,.38,gold)
  }
  function tower(levels,tone){
   box(0,0,.05,21,21,1,'be9173');box(0,0,1,19,19,1,cream);
   for(let i=0;i<levels;i++){
    const w=13-i*1.24,z=2+9.75*i;
    if(levels>2){
     box(0,0,z,w,w,8,'f6deaa');
     for(const s of [-1,1])for(const t of [-1,1]){
      box(s*w*.23,t*w*.5,z+1.23,w*.15,.33,3.95,tile);
      box(s*w*.5,t*w*.23,z+1.23,.33,w*.15,3.95,tile)
     }
    }
    for(const s of [-1,1])for(const t of [-1,1]){
     box(s*w*.5,t*w*.5,z,1.24,1.24,8.1,red);
     if(!i)lantern(s*(w*.5+1.43),t*w*.52,z+5.04)
    }
    box(0,0,z+7.5,w+3,w+3,1.6,red);box(0,0,z+9.1,w+3.4,w+3.4,.64,gold);
    hip(z+9.7,w+5.7,w+5.7,i===levels-1?5:3.8,tone)
   }
   const top=levels*9.75+6.55;
   box(0,0,top,1,1,4,gold);m.leaf(0,0,top+1.4,1.04,1.9,gold)
  }
  function gate(x,y,k,a){
   m.locate(x,y,.18,k,a);
   for(const s of [-1,1]){
    box(9*s,0,0,3.8,4.3,2.5,cream);box(9*s,0,2.5,1.9,2.3,12,red);
    lantern(s*6,0,7)
   }
   box(0,0,10,22,1.8,4.3,red);box(0,0,10.9,8,2.5,2.7,'37798a');box(0,0,14.3,24,3.5,.8,gold);
   hip(15,26,8,3.8)
  }
  function stall(x,y,a,color){
   site(x,y,6,1,a);
   box(0,0,.16,8.4,4,2.5,'b46b46');box(0,0,2.66,9,4.4,.46,cream);
   for(const s of [-1,1])box(s*3.65,-1.45,.6,.44,.5,5.75,'8b5243');
   for(let i=-3;i<=3;i++){
    const col=i%2?color:cream,u=i*1.46;
    box(u,0,5.65,1.46,6.2,.78,col);box(u,3.12,4.84,1.46,.3,.98,col)
   }
  }
  if(c===0){
   site(-88,-60,15,1.2);tower(5,tile);
   // Shallow tiled fountain and flower borders on the promenade.
   site(44,26,15);
   disk(0,0,.1,14.9,14.9,'f3c48c',16);
   for(const r of [9,5]){
    const z=r===9?0:4;
    box(0,0,z,2,2,5,'d1a37f');
    for(let i=0;i<12;i++){
     const point=(k,h)=>[r*cos(k*Math.PI/6),r*sin(k*Math.PI/6),z+h];
     m.f('d6a583',.96+.09*sin(i*.524),point(i,.11),point(i+1,.11),point(i+1,1.62),point(i,1.62))
    }
    disk(0,0,z+1.62,r,r,cream,12);disk(0,0,z+1.71,r-1,r-1,'53c5c5',12)
   }
   m.leaf(0,0,8,1.8,3.5,'b8f3e6');
   for(const t of [-1,1])for(const u of [-1,1]){
    box(t*10,u*10,0,7,2.5,1.72,'6f9c5f');
    for(const j of [-2,0,2])m.leaf(t*10+j,u*10,1.7,.85,1.13,u>0?'ff7159':'ffd06b',5)
   }
   site(79,28,13);tower(2,tile);
   gate(-52,-31,1.16,-.29);gate(40,-57,1,1.62);
   for(const [i,col] of ['d24f38','269781','f3ad43','d54e45'].entries())stall(30+i*12,55,.03,col);
   // Timber landing and mooring posts beside the riverside market.
   m.locate(39,66);
   box(0,0,-1.5,61,6,1.49,'935d47');box(0,0,0,61,6,.44,'d49867');
   for(let x=-30;x<=30;x+=6)box(x,2.8,-2.3,.81,.84,4.1,'88543e')
  }else if(c===1){
   // Park gateway and two flanking watch platforms.
   site(29,-77,23);
   box(0,0,0,66,8,1.64,'957b64');box(0,0,1.64,66,8,9.6,'c94730');
   box(0,0,11.24,67,9,1.21,'fff0bf');box(0,0,12.45,33,13,6.8,'bf482e');
   for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
     box(j*6,4*s,1.2,4.43,.48,7.42,'6c3f39');box(j*6,6.5*s,13.5,3.28,.37,4.5,'486575')
    }
    lantern(17*s,5,8.2)
   }
   hip(19.15,41,20,5,gold);box(0,0,22.1,26,7,3,red);hip(25,35,16,6,'efa735');
   for(const x of [-12,70]){site(x,-77,13,.81);tower(2,'e8a13e')}
   gate(-33,1.8,.78,1.53);gate(55,-3,.78,1.53);
   for(const x of [-62,0,62]){site(x,47,8,.63);tower(1,tile)}
  }else if(c===2){
   // Stepped limestone clock at the plaza. Four faces stay readable as the camera turns.
   site(24,-44,12);
   box(0,0,0,20,20,2,'bb8d6a');box(0,0,2,16,16,2,cream);
   box(0,0,4,12,12,21,'b96a50');
   for(const s of [-1,1])for(const t of [-1,1]){
    box(s*5.6,t*5.6,4,1.6,1.6,21,'ffd399');box(s*2.15,t*6,8,2,.55,13,'425b69');
    box(t*6,s*2.15,8,.55,2,13,'425b69')
   }
   box(0,0,25,15,15,1.64,cream);box(0,0,26.64,13,13,11,'394f61');
   for(let i=0;i<4;i++){
    m.locate(24,-44,.2,1,Math.PI*i/2);
    for(let j=0;j<12;j++){
     const pt=a=>[4.57*cos(a),6.7,32+4.57*sin(a)];
     m.f(cream,1,[0,6.7,32],pt(j*.5236),pt((j+1)*.5236))
    }
    box(0,6.9,31.8,.68,.4,3.25,tile);box(.97,6.9,31.8,2.63,.4,.78,tile)
   }
   box(0,0,37.64,15,15,1.2,cream);
   for(let j=0;j<4;j++)box(0,0,38.84+j*2.2,13-3*j,13-3*j,2.2,'46857c');
   box(0,0,47.6,.86,.86,5,gold);
   // Public subway entrances with paired globes.
   for(const [x,y] of [[-43,77],[67,-19]]){
    site(x,y,7);box(0,0,.03,12,8,.4,'4f5854');
    for(let i=0;i<5;i++)box(i*1.4-4.8,0,.43,1.4,7,.14,'c4b6a0',1-i*.15);
    for(const s of [-1,1]){
     box(0,4*s,.41,12,.64,2.6,'286752');box(-5.4,4*s,.41,.93,.93,6.3,'235448');
     m.leaf(-5.4,4*s,6.7,1.27,2.5,'5aca76')
    }
   }
   for(const [i,x] of [49,64,79].entries())stall(x,-78,0,['f4be46','d66250','56a28a'][i])
  }else{
   site(-48,-44,13);
   // Beacon and glass lantern on the headland.
   for(let i=0;i<5;i++)box(0,0,i*5,13-i,13-i,5,i%2?red:cream);
   box(0,0,25,13,13,1.3,tile);box(0,0,26.3,8,8,6,'ffda74');
   for(const s of [-1,1])for(const t of [-1,1])box(s*4,t*4,26.3,.7,.7,6.1,tile);
   Mini.hip(m,0,0,32.3,12,12,5,'e7583d',false,true);
   box(0,0,37,.65,.65,5,tile);box(2.3,0,39,5,.49,2.79,red);
   for(const [x,y,a] of [[-91,-50,1.32],[-63,-96,-.23],[-33,-81,.9],[63,77,.4],[81,70,-1]]){
    site(x,y,6,1,a);
    parasol(m,0,-2,0);
    for(const s of [-1,1]){box(s*2.26,2,0,3,7,.86,cream);box(s*2.26,.27,.86,3,1.5,.42,'eb7450')}
   }
   // Boardwalks start inland. The narrow side branches end at the stilts.
   function pier(x,y,u,v,w){
    const l=Math.hypot(u-x,v-y);
    m.locate((x+u)/2,(y+v)/2,0,1,Math.atan2(v-y,u-x));
    box(0,0,-.45,l+1,w,.61,'c38153');box(0,0,.16,l+1,w,.04,'edba79');
    for(let j=-l/2;j<l/2;j+=2.25)box(j,0,.2,.19,w,0,'bd8c61');
    if(w>4)for(let j=-l/2;j<l/2;j+=9)for(const t of [-1,1])box(j,t*w*.5,-2.25,.81,.81,3.55,'92583b')
   }
   for(const path of g.piers)for(let i=1;i<path.length;i++)pier(...path[i-1],...path[i],5.5);
   const joints=g.piers.flat();
   for(const [x,y] of g.plots){
    const distance=([u,v])=>Math.hypot(x-u,y-v);
    const [u,v]=joints.reduce((a,b)=>distance(a)<distance(b)?a:b);
    const f=7/distance([u,v]);pier(u,v,x+(u-x)*f,y+(v-y)*f,3.2)
   }
  }
  m.locate(0,0);
  return (x,y)=>avoid.some(([u,v,r])=>Math.hypot(u-x,v-y)<r+1)
 }
 function parasol(m,x,y,z){
  m.box(x,y,z,.47,.47,5.26,'956143');
  const edge=i=>[x+4.6*cos(i*Math.PI/4),y+4.6*sin(i*Math.PI/4),z+4.3];
  for(let i=0;i<8;i++)m.f(i%2?'ff7855':'fff4d2',1,[x,y,z+6.4],edge(i),edge(i+1))
 }
 function town(c,homes){
  const m=new Mini.Mesh(),g=plans[c],h=g.h,tones=theme[c],box=m.box.bind(m),stripe=m.stripe.bind(m);
  const land=(arr,z,col)=>{for(let j=0;j<arr.length;j+=6)m.f(col,1,[arr[j],arr[j+1],z],[arr[j+2],arr[j+3],z],[arr[j+4],arr[j+5],z])};
  const lines=(arr,fn)=>{for(const r of arr)for(let i=1;i<r.length;i++)fn(...r[i-1],...r[i])};
  box(0,0,-6.5,h*2,h*2,4,'c7aa89');box(0,0,-2.49,h*2,h*2,.27,'f9e3bb');
  land(g.water,-2.1,c===3?'288fb5':'5cbebc');
  if(g.rings)g.rings.forEach((ring,i)=>land(ring,-2.08+i*.02,['2ababc','5bdbce','99e6d8','e0f6de'][i]));
  lines(g.banks,(x,y,a,b)=>m.f('caac83',1,[x,y,-2.2],[a,b,-2.2],[a,b,0],[x,y,0]));
  land(g.ground,0,tones[0]);land(g.park,.045,tones[2]);land(g.quay,.07,'f2c69f');land(g.edge,.09,'fff0cf');land(g.side,.11,c===3?'f4ce8d':'d8b59c');land(g.roads,.13,tones[1]);
  lines(g.shore,(x,y,a,b)=>{stripe(x,y,a,b,.15,1.1,'f8e7c3');m.f('ab846c',1,[x,y,-2],[a,b,-2],[a,b,0],[x,y,0])});
  for(let [x,y,a,b] of (g.railings||[])){
   const L=Math.hypot(x-a,y-b),n=Math.max(1,Math.ceil(L/6));m.locate((x+a)/2,(y+b)/2,0,1,Math.atan2(b-y,a-x));
   box(0,0,-1,L,.56,1.47,'e4c7a4');box(0,0,1.6,L,.49,.28,'a56043');
   for(let j=0;j<=n;j++){box(-L/2+L*j/n,0,.46,.47,.47,1.31,'9b6048');if(j%3===0)box(-L/2+L*j/n,0,-2.3,1.1,1.05,2.6,'b48c6d')}
  }
  m.locate(0,0);
  for(let [x,y,a,b] of g.stripes)stripe(x,y,a,b,.16,.42,'fff5d4');
  const occupied=scenery(m,c,g);
  for(let j=0;j<g.plots.length;j++){
   const [x,y,r]=g.plots[j],p=homes.find(t=>t.land6%g.plots.length===j);
   if(!p){
    if(c===3){
     m.disk(x+.6,y-.32,-1.99,8,7,'339899');
     box(x,y,-.64,15,14,.84,'c28959');box(x,y,.2,15,14,.12,'ecc28b');
     for(const u of [-6.6,6.6])for(const v of [-6,6])box(x+u,y+v,-2.4,1.13,1.13,3.8,'916047');
     if(j%3!==1){
      parasol(m,x-1,y-2,.32);
      box(x+3.5,y+1,.32,3,6,.66,'fff9d4');box(x+3.5,y,.98,3,1.8,.16,'66bfc8')
     }
     continue
    }
    const radius=r*.468;
    box(x,y,.072,r*.96,r*.96,.045,'d6c59f');
    box(x,y,.118,r*.91,r*.91,.036,['bbce86','f5e5bb','d9d59d','f0d7a5'][(j+c)%4]);
    for(let u of [-1,1])for(let v of [-1,1]){
     box(x+u*radius,y+v*radius,.14,.75,.75,1.19,'fff6d9');
     box(x+u*radius,y+v*radius,1.3,.83,.83,.24,'b18161')
    }
    if((j+c)%4===0){
     box(x,y,.16,r*.86,r*.17,0,'e9d8a1');
     for(const s of [-1,1]){
      box(x,y+radius*s,.16,r*.86,.63,.83,'ffefc9');
      Mini.tree(m,x+s*r*.22,y+s*r*.23,.16,r*.13,tones[3+(j%3)],false)
     }
    }else if((j+c)%4===2){
     for(let k=0;k<4;k++)m.leaf(x+sin(j+k)*r*.23,y+cos(j*k)*r*.22,.16,1.84,2.42,tones[k%2+2],5)
    }
   }
  }
  for(let [i,[x,y]] of g.trees.entries()){
   if(occupied(x,y))continue;
   if(c===3){
    m.disk(x+1.5,y-1,.18,4,2.8,'7eba66');Mini.palm(m,x,y,.2,11+5*abs(sin(i)));continue
   }
   const r=2.22+abs(sin(i*553))*2.07;
   m.disk(x+.58*r,y-.28*r,.171,r*1.18,r*.86,'a6ab7b',7);
   if(i%9===0){
    box(x,y,.2,.42,.4,r*2,'905744');
    for(let j=0;j<3;j++)m.leaf(x,y,r*(1+j*.68),r*(1.14-j*.19),r*1.95,['488275','649279','7caf77'][j],5)
   }else Mini.tree(m,x,y,.18,r,tones[[2,3,2,5,3,4,2][i%7]],i%4===0)
  }
  for(let [i,[x,y,a]] of g.cars.entries()){
   m.locate(x,y,.21,1.25,a);
   if(i%3===1)for(let j=0;j<5;j++)box(4.5+j*.96,-.95,-.04,.52,4.92,.018,'fff3d7')
  }
  m.locate(0,0);
  for(let [x,y] of g.lights){box(x,y,.19,.34,.34,4.63,'5b5e52');box(x,y,4.82,1.04,1.04,1.3,'ffec9d');box(x,y,6.08,1.28,1.28,.32,'835742')}
  const pins=[];
  // Ground ribbons join active neighbors. Crossing the page boundary never
  // joins the two copies of the same plot on different blocks.
  for(const p of homes){
   if(!p.street)continue;
   const a=p.land6%g.plots.length,[x,y]=g.plots[a],kind=Street13.kind(p.client);
   for(const q of homes){
    const b=q.land6%g.plots.length;
    if(b<=a||!q.street||!ADJ13[c][a].includes(b)||Street13.kind(q.client)!==kind)continue;
    const [u,v]=g.plots[b],z=c===3?.24:.18;
    stripe(x,y,u,v,z,3.15,'fff4cc');stripe(x,y,u,v,z+.012,2,kind==='学生街'?'2d9874':'d66456')
   }
  }
  for(const p of homes){
   const [x,y,r]=g.plots[p.land6%g.plots.length],k=r/10;
   if(c===3){m.locate(0,0);m.disk(x+.5,y-.4,-1.99,10,9,'329c9c')}
   m.locate(x,y,.2,k);if(c!==3)m.disk(.82,-.63,.01,5.4,5.3,'b59c7a');
   const from=m.data.length,height=Mini.building(m,p,true)*k;
   pins.push({x,y,r,height,id:p.id,q:p.r,from,to:m.data.length})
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
 const camera=()=>({yaw:.62,pitch:innerWidth<700?.85:.69,zoom:1,x:0,y:0,move:false});
 let view=camera(),state=null,signature='',city=-1,block=0,focus=0,pending=0,moving=false,targets=[],lastDraw=0;
 let arrival=null;
 const redraw=fast=>{moving=!!fast;if(!pending)pending=requestAnimationFrame(paint)};
 function paint(now){
  pending=0;if(!state||!canvas.clientWidth)return;
  if((moving||arrival)&&now-lastDraw<31)return redraw(moving);
  lastDraw=now;
  const W=canvas.clientWidth,H=canvas.clientHeight,ratio=min(devicePixelRatio||1,moving?(Mini.software()?.85:1.15):2,Math.sqrt((moving?620000:1750000)/(W*H)));
  const w=round(W*ratio),h=round(H*ratio),{yaw,pitch,zoom}=view;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  // Leave headroom for the pagoda on short landscape screens.
  const heightFit=sin(pitch)*1.08+.045+(city===0?.16*cos(pitch):0);
  const k=min(w*(W<650?.96:.98),h/heightFit)/(state.h*2.78)*zoom;
  view.x=clip(view.x,-.36*zoom*W,.36*zoom*W);view.y=clip(view.y,-.36*zoom*H,.36*zoom*H);
  const t0=performance.now();
  if(moving&&Mini.software())state.quick??=Mini.motionLOD(state.mesh);
  const camera9={yaw,pitch,scale:k,mid:3,dx:view.x*ratio,dy:view.y*ratio};
  let mesh=moving&&state.quick||state.mesh;
  if(arrival){
   const {pin,copy,start}=arrival,f=(now-start)/530;
   if(moving||s.quiet||document.hidden||$('modal').open||f>=1||!state.pins.includes(pin))arrival=null;
   else{
    // Scale just the newly signed geometry around its own foundation. Use a
    // fresh view for the shared WebGL upload without copying the city per frame.
    const u=1-max(0,f),scale=1+1.9*u*u-2.9*u*u*u;
    for(let i=pin.from;i<pin.to;i+=6){
     copy[i]=pin.x+(mesh[i]-pin.x)*scale;
     copy[i+1]=pin.y+(mesh[i+1]-pin.y)*scale;
     copy[i+2]=.2+(mesh[i+2]-.2)*scale
    }
    mesh=copy.subarray();redraw(false)
   }
  }
  Mini.paint(canvas,mesh,camera9);
  if(moving||arrival)life.hide();else life.reset(plans[city],routes[city],state.mesh,camera9,w,h);
  state.cost=performance.now()-t0;
  const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch),u=k/ratio;
  targets=state.pins.map(t=>{
   const z=t.x*S+t.y*C;
   return {...t,px:W/2+(t.x*C-t.y*S)*u+view.x,py:H/2+(z*Q+(3-t.height*.46)*P)*u+view.y,sz:max(16,u*t.r*.63),rise:t.height*P*u*.45,z}
  }).sort((a,b)=>b.z-a.z);
  const mark=$('pointer6'),t=targets.find(p=>p.id===focus);
  if(mark){mark.hidden=!t;if(t){mark.style.left=t.px+'px';mark.style.top=(t.py-t.rise-6)+'px'}}
  Streets13.project(targets,focus,W,H);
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
  const pages=[...new Set(list.map(p=>Math.floor(p.land6/cap)))].sort((a,b)=>a-b);
  if(pages.length===0)pages.push(0);
  let page=pages.indexOf(block);
  if(page<0){page=pages.findIndex(i=>i>block);if(page<0)page=pages.length-1;block=pages[page]}
  const shown=list.filter(h=>Math.floor(h.land6/cap)===block);
  const key=[city,block,...shown.map(h=>[h.land6,h.id,h.t,h.r,h.starter,h.street,h.client?.f,...h.ren].join('.'))].join('/');
  $('map6').dataset.weather=s.weather;
  Numbers8.html($('page6'),pages.length<2?'':btn('cam:prev','‹','pg6',page===0)+'片区 '+(block+1)+btn('cam:next','›','pg6',page===pages.length-1));
  if($('pan6'))$('pan6').textContent=view.move?'平移':'旋转';
  if(signature===key)return;
  signature=key;state=town(city,shown);
  if(!shown.some(p=>p.id===focus))focus=shown[0]?.id||0;
  $('pointer6').dataset.do='manage:'+focus;redraw(false)
 }
 function arrive13(p,play){
  if(city!==p.c)init(p.c);
  block=Math.floor(p.land6/plans[city].plots.length);focus=p.id;reset();update(s);
  $('pointer6').dataset.do='manage:'+focus;
  const pin=state.pins.find(t=>t.id===p.id);
  arrival=play&&pin?{pin,copy:state.mesh.slice(),start:performance.now()}:null;
  redraw(false)
 }
 function preview13(el,p,neighbors){
  const c=p.c,{mesh,h,pins}=town(c,[p,...neighbors]),pin=pins[0];
  const yaw=.62,pitch=.85,scale=el.width/(h*2.88);
  Mini.paint(el,mesh,{yaw,pitch,scale,mid:3});
  const ctx=el.getContext('2d');
  const u=el.width/2+(pin.x*cos(yaw)-pin.y*sin(yaw))*scale;
  const v=el.height/2+((pin.x*sin(yaw)+pin.y*cos(yaw))*sin(pitch)+(3-pin.height*.46)*cos(pitch))*scale;
  const ring=pin.r*scale*.85;
  ctx.beginPath();ctx.arc(u,v,ring,0,Math.PI*2);
  ctx.lineWidth=10;ctx.strokeStyle='#fffae2';ctx.stroke();
  ctx.lineWidth=5;ctx.strokeStyle='#166044';ctx.stroke()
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
   if(el.matches('.findHome9,.tower5,.house5,.smallModel,.sampleModel5,.showroom,.hero,.print'))requestAnimationFrame(()=>drawHome(el));else observe.observe(el)
  }
 }
 function release(){observe.disconnect()}
 return {init,update,control,plots,models,release,arrive13,preview13,weather:()=>update(s),redraw,metrics:()=>({street:life.stats(),renderer:Mini.software()?'CPU':'WebGL',triangles:state.mesh.length/18,buildings:state.pins.length,lastDraw,cost:state.cost,quick:(state.quick?.length||state.mesh.length)/18})}
})();
