// Central Park. Local X follows the avenues, Y runs to Fifth Avenue.
// The lake, road network, property footprints and lights share one survey.
const Manhattan=(()=>{
 const {PI,sin,cos,atan2,hypot,abs,min,max,sqrt,floor}=Math;
 const {world,join,move,curve,path,strip,closest,place}=Dongjiang;
 const {road,pave,carsOnRoads}=StreetPlan('8e8585','8e8585');
 const rot=-.645,yaw=.68,duo=[-1,1];
 const uv=(x,y)=>move(0,0,rot,x,y);
 const p=(m,x,y,z=0,k=1,a=0)=>place(m,...uv(x,y),z,k,rot+a);
 const line=(x,y,X,Y,w=5.5)=>road([uv(x,y),uv(X,Y)],w,0);
 const north=-140,south=-11,side=144,met=[67,-33],towers=[-41,-155],terrace=[-96,-65];
 const lots=[],busy=new Set();
 function row(y,xs){
  for(const x of xs){lots.push([x,y]);busy.add(x+':'+y)}
 }
 for(const y of [0,20,32])row(y,[0,-12,12,-24,24]);
 for(const y of [0,20,32])row(y,[-44,44,-56,56,-68,68,-80]);
 const sites=()=>lots.map(([x,y])=>{
  const [u,v]=uv(x,y),[X,Y]=world(u,v);
  return {x:X,y:Y,u,v,a:rot-yaw,d:hypot(x,y)}
 });
 function plot(m,i){
  const [x,y]=lots[i];
  p(m,x,y,.061,1.05);
  ParkAvenue.brownstone(m,i<10,i===1||i===4?0:i*3+5)
 }
 const extent=610;
 line(-extent,south,extent,south,7.2);
 line(-extent,north,extent,north,7.2);
 line(-extent,10,extent,10);
 for(let i=0;i<18;i++){
  for(const y of [42+32*i,-172-32*i])line(-extent,y,extent,y);
 }
 for(let s of duo){
  line(s*side,-extent,s*side,extent,7);
  line(s*34,south,s*34,extent);
  line(s*104,south,s*104,extent);
  line(s*72,-extent,s*72,north);
  for(let x=side+70;x<extent;x+=70)line(s*x,-extent,s*x,extent);
  for(let y of [-43,-75,-107])line(s*side,y,s*extent,y)
 }
 line(0,-extent,0,north);
 // The two wider coves narrow beneath the abutments of Bow Bridge.
 const lakeX=62,lakeY=-87,rx=61;
 const margin=x=>{
  const t=(x-lakeX)/rx;
  return sqrt(max(0,1-t*t))*(18.7+11.3*sin(t*3.35)**2+2.41*sin(t*12.5)**3+1.52*sin(t*9))
 };
 const middle=x=>lakeY+3.24*sin((x-lakeX)*.084)**3;
 const shore=(x,s)=>middle(x)+s*margin(x);
 const outline=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
 const banks=outline(72,t=>lakeX-rx*cos(PI*t));
 const loop=outline(64,t=>{
  const a=t*PI*2,c=cos(a),s=sin(a);
  return [-37+31*Math.sign(c)*abs(c)**.69,-78+24*Math.sign(s)*abs(s)**.72]
 });
 const walks=[
  [loop,3.2],
  [curve([[-69,-79],[-82,-76],[-95,-61],[-117,-52],[-130,-43],[-144,-43]]),4.2],
  [curve([[-96,-60],[-97,-38],[-86,-26],[-64,-28],[-47,-31],[-34,-28],[-34,-11]]),4],
  [curve([[-44,-55],[-52,-46],[-53,-32],[-45,-19],[-45,-11]]),3.7],
  [curve([[-120,-77],[-124,-99],[-114,-116],[-94,-121],[-75,-116],[-61,-97]]),4.3],
  [curve([[-144,-106],[-123,-106],[-105,-106],[-80,-100],[-62,-91]]),3.1],
  [curve([[-72,-140],[-72,-120],[-40,-116],[-36,-103]]),3.7],
  [curve([[-7,-75],[-5,-97],[5,-113],[29,-123],[47,-120],[62,-113],[79,-120],[97,-121],[122,-111],[129,-90],[124,-68],[110,-57],[84,-51],[62,-60],[47,-54],[24,-53],[8,-58],[-7,-75]]),3.2],
  [curve([[-25,-55],[-18,-43],[3,-30],[27,-31],[38,-43],[48,-54]]),3.4],
  [curve([[0,-140],[0,-123],[6,-114]]),3.6],
  [curve([[72,-140],[67,-127],[62,-113],[62,-108]]),4.6],
  [curve([[62,-66],[62,-60],[67,-51],[67,-43]]),4.6],
  [curve([[97,-11],[97,-28],[101,-42],[111,-56]]),3.5],
  [curve([[144,-75],[127,-77]]),4.4],
  [curve([[-144,-75],[-114,-75]]),3.7]
 ];
 const lamps=[];
 for(let x=-132;x<140;x+=12)for(let y of [-134,-17])lamps.push([x,y]);
 for(let i=0;i<64;i+=5){
  const [x,y]=loop[i];lamps.push([-37+(x+37)*1.09,-78+(y+78)*1.11])
 }
 const picnics=[[-57,-80],[-47,-67],[-36,-90],[-29,-74],[-15,-83],[-24,-65]];
 function garden(m){
  p(m,0,0);
  m.box(0,0,-1.4,1600,1600,0,'269ba7');
  m.box(-470,0,0,660,1600,0,'deb08a');
  m.box(470,0,0,660,1600,0,'deb08a');
  m.box(0,-468,0,280,664,0,'deb08a');
  m.box(0,392.5,0,280,815,0,'deb08a');
  const fill=(l,r)=>m.box((l+r)/2,-75.5,0,r-l,121,0,'97b837');
  fill(-140,banks[0]);fill(banks.at(-1),140);
  for(let s of duo)for(let j=1;j<banks.length;j++){
   const a=banks[j-1],b=banks[j],y=shore(a,s),z=shore(b,s),end=s<0?-136:-15;
   m.f('97b837',1,[a,y,0],[b,z,0],[b,end,0],[a,end,0]);
   m.f('aa754e',.92,[a,y,0],[b,z,0],[b,z,-1.41],[a,y,-1.41]);
   m.f('65c6b4',1,[a,y,-1.31],[b,z,-1.31],[b,z-s*1.35,-1.31],[a,y-s*1.35,-1.31]);
   m.f('e9b958',1,[a,y,.011],[b,z,.011],[b,z+s*.92,.011],[a,y+s*.92,.011])
  }
  for(let i=1;i<loop.length;i++){
   m.f(i%8<4?'9bc941':'9cc842',1,[-37,-78,.015],[...loop[i-1],.015],[...loop[i],.015])
  }
  for(const [ps,w] of walks){
   strip(m,ps,-w*.5-.43,w*.5+.43,.022,'fff4bf');
   strip(m,ps,-w*.5,w*.5,.03,'ecb67d')
  }
  m.box(0,-17.3,.035,282,3.83,0,'ffd99c');
  m.box(0,-133.3,.035,282,4.64,0,'ffd99c');
  m.box(met[0],-30.45,.044,55.1,28.9,0,'ebbb87');
  m.box(met[0],-30.45,.046,53.6,28.3,0,'ffdfb2');
  for(let s of duo){
   m.box(138*s,-75,.035,3.11,120,0,'ffdda2');
   m.box(met[0]+s*18,-22,.052,10.5,3.6,0,'86a842')
  }
 }
 let old,blocks,trees;
 function plan(seed){
  if(old===seed)return;
  old=seed;blocks=[];trees=[];
  let state=seed|0;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  const kind=()=>floor(rand()*340);
  function house(x,y,tall,k=1){
   if(busy.has(x+':'+y))return;
   const [u,v]=uv(x,y);
   if(abs(u+35)>390||abs(v+65)>570)return;
   blocks.push([x,y,tall,kind(),k])
  }
  for(let i=0;i<15;i++){
   for(let y of i===0?[0,20,32]:[20+32*i,32+32*i]){
    for(let x of [-24,-12,0,12,24])house(x,y,false);
    for(let s of duo){
     for(let x of [44,56,68,80,92])house(x*s,y,y>46&&rand()<.4,.91);
     for(let x of [114,125,136])house(x*s,y,false,.94)
    }
   }
   for(let y of [-151-i*32,-162-i*32])for(let s of duo)for(let x of [12,24,36,48,60,84,96,108,120,132]){
    if(i===0&&s<0&&x>=24&&x<72)continue;
    house(s*x,y,true,.848)
   }
  }
  for(let s of duo)for(let i=0;i<6;i++){
   for(let j=-13;j<=16;j++)for(let b of [0,1]){
    const y=j<1?-151+j*32-11*b:j<=4?-129+(j-1)*32+11*b:j===5?0:20+(j-6)*32+12*b;
    if(j===5&&b)continue;
    for(let a=0;a<5;a++)house(s*(155+i*70+a*11.96),y,(s<0||y<-75||a===1)&&rand()<.72,.85)
   }
  }
  // Deliberately avoid the green, museum stairs, walkways and both coves.
  const safe=(x,y,r)=>{
   if(abs(x-met[0])<27+r&&y>-45-r||hypot(x+96,y+65)<23.5+r*.69)return false;
   if(x>0-r&&x<124+r&&abs(y-middle(x))<margin(x)+2+r)return false;
   if(x>=-68-r&&x<=-6+r&&y>=-103-r&&y<=-53+r)return false;
   return !walks.some(([ps,w])=>closest(x,y,ps)<w*.5+.63*r)
  };
  for(let i=0;i<3000;i++){
   const x=261*rand()-131,y=rand()*103-127,r=2.37+rand()*3.42;
   if(!safe(x,y,r)||trees.some(([a,b,c])=>(x-a)**2+(y-b)**2<(.735*(c+r))**2))continue;
   trees.push([x,y,r*1.09,kind()])
  }
  for(let x=-126;x<=134;x+=6)for(let y of [-130,-20]){
   if(y===-20&&x>=37&&x<96||abs(x+96)<3||abs(x+45)<3)continue;
   trees.push([x,y,2.36+rand()*1.25,kind()])
  }
  for(let y=-126;y<-22;y+=7.1)for(let s of duo){
   if([-107,-75,-43].some(v=>abs(v-y)<4))continue;
   trees.push([s*134,y,2+1.23*rand(),kind()]);
   trees.push([s*149,y,1.65+.76*rand(),kind()])
  }
  for(let x=-212;x<212;x+=8.3)for(let y of [-200,-176,-111,-79,-47,46,70,102,110]){
   if(abs(x)<152&&y<0&&y>-140)continue;
   if(abs(x)>138?abs(x)<150||abs(x)>207:y<0?(abs(x)%72<6||abs(x)%72>66):abs(abs(x)-34)<6||abs(abs(x)-104)<6)continue;
   trees.push([x,y,1.46+.89*rand(),kind()])
  }
  for(let x=-134;x<136;x+=7.5){
   if(abs(abs(x)-34)<5||abs(abs(x)-104)<5)continue;
   for(let y of [-5.98,5.93,14.43,37.68,-145.18]){
    if(y===-145.18&&(abs(x+41)<23||abs(x)<5||abs(abs(x)-72)<5))continue;
    if(y===-5.98&&abs(x)<6||y===5.93&&abs(x)<6)continue;
    trees.push([x,y,1.47+.56*rand(),kind()])
   }
  }
 }
 // Distant windows are painted in two strips instead of individual bays.
 function distant(m,i,tall){
  const z=tall?18+i%13:10+i%4,r=tall?5.9:4.69;
  const trim=['ffedca','ffd7ab','ffbd8b','f3dec5'][i%4];
  const wall=(tall?['ca996e','d4a472','eca980','d7b586']:['ae5742','b25d35','d38252','ab624e'])[i%4];
  m.box(0,0,.01,2*r,2*r,z,wall);
  m.box(0,0,z,2*r+.28,2*r+.28,.45,trim);
  m.box(0,0,z+.46,2*r-1.15,2*r-1.15,0,'64707a');
  const n=tall?5:3;
  for(let j=0;j<n;j++){
   const h=z*(.1+j*.86/n),c='5c5254';
   m.f(c,1,[-r+.6,r+.01,h],[r-.6,r+.01,h],[r-.6,r+.01,h+1.31],[-r+.6,r+.01,h+1.31]);
   m.f(c,.9,[-r-.01,-r+.6,h],[-r-.01,r-.6,h],[-r-.01,r-.6,h+1.31],[-r-.01,-r+.6,h+1.31])
  }
  if(i%3===2)m.box(1,1,z+.46,3,2.82,1.6,trim)
 }
 function layers(seed,box){
  plan(seed);
  const {u=0,v=0,w=64,h=65,k=4,quality=false,edge,plainTrees}=box;
  const see=(x,y,r=0)=>abs(x-u)<=w+r&&abs(y-v)<=h+r;
  const visible=(x,y,r=0,t=0)=>{
   const [a,b]=uv(x,y);
   return abs(a-u)<=w+r&&b>v-h-r&&b<v+h+r+t*1.14
  };
  const near=k>7||quality,detail=near&&!plainTrees;
  const parts={};let m=new Mini.Mesh();
  const save=name=>{if(m.data.length)parts[name]=m.seal();m=new Mini.Mesh()};
  garden(m);save('中央公园与湖畔步道');
  pave(m,{u,v,w,h},see);save('第五大道与街网');
  if(visible(...towers,25,61)){
   p(m,...towers,.07,1.145);
   m.box(0,0,0,41.1,19.7,0,'f5d29f');ParkAvenue.sanremo(m,near);save('圣雷莫双塔')
  }
  if(visible(...met,28,17)){
   p(m,...met,.058,1.065);ParkAvenue.museum(m,near);save('大都会艺术博物馆')
  }
  if(visible(...terrace,30,10)){
   p(m,...terrace,.058,1,.56);ParkTerrace.terrace(m,near);save('贝塞斯达露台与天使喷泉')
  }
  if(visible(lakeX,lakeY,25,10)){
   p(m,lakeX,lakeY,.04,1,PI/2);ParkTerrace.bridge(m,near);save('弓桥')
  }
  for(let j=1;j<banks.length;j+=detail?1:3)for(let s of duo){
   const x=banks[j],y=shore(x,s);
   if(abs(x-lakeX)<5||!visible(x,y,4))continue;
   p(m,x,y,-.85,1,j);
   m.leaf(0,0,0,1.3+.48*cos(j),1.6+.54*cos(j),'c8976f',5);
   if(detail){
    m.leaf(.82,.19,-.39,1.24,1.95,'edd2ae',6);
    m.leaf(-.79,.82,-.58,1.09,1.72,'bd8155',5)
   }
  }
  save('湖岸岩石');
  for(const [i,[x,y]] of picnics.entries())if(visible(x,y,4)){
   p(m,x,y,.041,1.04,i*.97);ParkLife.picnic(m,i,near)
  }
  for(let i=0;i<20;i++){
   const x=-37+27*cos(i*3.56),y=-78+18*sin(i*2.34);
   if(!visible(x,y,3)||picnics.some(([a,b])=>hypot(x-a,y-b)<4))continue;
   p(m,x,y,.03,1,i);ParkLife.guest(m,0,0,i,i%4===2);
   if(near&&i%3===0)ParkLife.guest(m,1.31,.28,i+2)
  }
  for(const [i,[x,y]] of lamps.entries()){
   if(!visible(x,y,6))continue;
   p(m,x,y,.059);ParkLife.lamp(m,near);
   if(i%2&&x<39&&y===-17){
    p(m,x+2.54,y,.05,1,PI);ParkLife.bench(m,near)
   }
  }
  for(const [x,y] of [[-30,-18],[101,-18],[3,14.4],[-115,-134],[39,5.77]]){
   if(visible(x,y,6)){p(m,x,y,.09);ParkLife.cart(m,near)}
  }
  if(near)for(let i=0;i<67;i++){
   const x=132*sin(i*1.728),y=[-15.76,-134,-18.52,5.97,14.39][i%5];
   if(!visible(x,y,2)||y>0&&(abs(abs(x)-34)<5||abs(abs(x)-104)<5||abs(x)<6))continue;
   p(m,x,y,.13,.91,i);ParkLife.guest(m,0,0,i)
  }
  save('草坪野餐、路灯与街角餐车');
  for(const [x,y,tall,i,scale] of blocks){
   if(!visible(x,y,9,tall?37:14)||edge&&!edge(...uv(x,y),tall?8.35:7.3))continue;
   p(m,x,y,.058,scale);
   const [a,b]=uv(x,y);
   const far=abs(a+45)>175||abs(b+65)>170;
   if(!near&&(far||k<2&&abs(y+75)>126||k>=2&&hypot(a-u,b-v)>56))distant(m,i,tall);
   else if(tall)ParkAvenue.housing(m,near&&(!plainTrees||y===-151),i);
   else ParkAvenue.brownstone(m,near&&(!plainTrees||abs(y)<21),i)
  }
  save('褐石联排与上西区公寓');
  for(const [x,y,r,i] of trees){
   if(!visible(x,y,r*2,r*2.6)||edge&&!edge(...uv(x,y),r*1.32))continue;
   p(m,x,y,.054,1,i);ParkLife.tree(m,i,r,detail)
  }
  save('红枫与金秋林荫道');
  return parts
 }
 // Five boats share a closed route. Compress the lanes at the bridge so
 // both oar tips stay beneath the high section of the arch.
 function route(a){
  const x=lakeX+49*cos(a),d=(x-lakeX)/49;
  return [x,middle(x)+sin(a)*(6.7+12.36*d*d)]
 }
 function traffic(t,box,vehicle,cars,quality=false){
  const {u=0,v=0,w=128,h=128,k=4}=box||{},m=new Mini.Mesh();
  const inside=(x,y,r=7)=>abs(x-u)<w+r&&abs(y-v)<h+r;
  const hi=quality||k>5;
  carsOnRoads(m,t,{u,v,w,h,k},vehicle,cars,quality,inside,(m,i,j,s)=>{
   if(k<2&&!quality){
    m.box(0,0,.11,4.35,1.93,1.14,(i*2+j+s+2)%5>2?'f9eee2':'ffb000');
    m.box(-.09,0,1.25,2.24,1.68,.48,'2a5057');
    m.box(-.09,0,1.74,1.66,1.42,0,'ffd147');
    return true
   }
   if((i*2+j+s+2)%5>2)return false;
   ParkLife.taxi(m,hi);return true
  });
  if(inside(...uv(...terrace),22)){
   p(m,...terrace,.058,1,.56);ParkTerrace.fountain(m,t,hi)
  }
  for(let j=0;j<5;j++){
   const a=t*.051+PI*2*j/5,[x,y]=route(a);
   if(!inside(...uv(x,y),8))continue;
   const [l,b]=route(a-.01),[r,d]=route(a+.01);
   p(m,x,y,-1.396+.034*cos(1.77*t+j),1.09,atan2(d-b,r-l));
   ParkTerrace.boat(m,t+j*.45,hi,j)
  }
  for(let j=0;j<157;j++){
   const x=lakeX+56*sin(j*8.37),y=middle(x)+.8*margin(x)*sin(j*5.4);
   if(!inside(...uv(x,y),2))continue;
   const a=cos(j+t*1.8);
   place(m,...uv(x,y),-1.32);
   m.box(0,0,0,1+.75*a,.14,0,'73d1cb');
   if(a>.81)m.box(0,0,.01,.13,.81,0,'fff9d3')
  }
  return m.seal()
 }
 function district(seed,x,y,r){
  return join(Object.values(layers(seed,{u:x*cos(yaw)-y*sin(yaw),v:x*sin(yaw)+y*cos(yaw),w:r,h:r,k:2})))
 }
 function focus(u,v,ratio){
  const [x,y]=uv(...towers);
  if(abs(u-x)<23&&v>y-61*ratio-11&&v<y+17)return [x,y-30*ratio]
 }
 return {world,join,sites,plot,district,layers,traffic,focus,lights:lamps.map(([x,y])=>[...world(...uv(x,y)),3.63,2.44])}
})();
