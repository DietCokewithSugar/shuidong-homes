// Chengdu · Panda Valley. Plan axes are screen-right and downstream.
// Landmarks and the 36 playable plots keep their addresses between runs.
const Jinli=(()=>{
 const {sin,cos,atan2,hypot,PI,abs,max,min,round,floor}=Math;
 const {world,place,join,curve,path,strip,move,closest,hill}=Dongjiang;
 const yaw=.68,ang=-.48,block=(x,y)=>move(0,0,ang,x,y);
 const districtA=[-80,-94,.08,1.2],districtB=[-132,22,.17,1.04];
 const theatre=[...block(30,-23.7),ang,1.06];
 const school=[87,95,.28,1.24];
 const circle=[-62,112,-.12,1];
 const garden=[5,144,-.12,1];
 const old=(x,y)=>[...block(x,y),ang];
 const lots=[old(0,0),old(12,0),old(-12,0),old(0,-18),old(-12,-18),
  old(-24,0),old(-24,-18),old(24,0),old(36,0),old(-36,0),
  old(-36,-18),old(-48,0),old(-48,-18),old(48,0),old(60,0),
  old(-22,19),old(-10,19),old(2,19),old(14,19),old(26,19)];
 const roads=[];
 function road(ps,w=5,bend=4){
  const shape=path(bend?curve(ps,bend):ps);
  const us=shape.ps.map(p=>p[0]),vs=shape.ps.map(p=>p[1]);
  roads.push({...shape,w,L:min(...us)-w/2,R:max(...us)+w/2,T:min(...vs)-w/2,B:max(...vs)+w/2})
 }
 // Loop round Yulin. The walks in the old quarter follow the same bearings as the arcades.
 const west=block(-62,10),east=block(74,10),upper=block(73,-40);
 const lane=block(74,32),lowerLeft=block(-53,32);
 road([[-80,-43],[-46,-44],[-21,-55],[3,-77],[32,-113],[78,-129],[117,-114],[149,-81],[156,-45],[141,-8],[152,32],[144,84],[123,129],[81,159],[27,170],[-15,171],[-62,147],[-100,129],[-125,100],[-107,81],[-82,65],west,[-79,4],[-82,-20],[-80,-43]],6.3);
 road([[-170,-35],[-151,-44],[-130,-48],[-107,-46],[-80,-43]],4.3);
 road([west,block(-40,10),block(-12,10),block(20,10),block(48,10),east,[104,-8],[141,-8],[190,-17],[220,-43]],5.42);
 road([[-82,-20],[-61,-19],[-30,-27],block(0,-42),upper,[80,-77],[117,-114],[138,-159],[126,-210]],5.15);
 road([[3,-77],[31,-75],upper,block(74,-19),east,lane,[105,13],[120,40],[144,84]],5.66);
 road([[-100,129],[-70,83],lowerLeft,block(-30,32),block(0,32),block(30,32),block(54,32),lane,[92,1],[112,-40],[149,-81],[207,-101]],4.85);
 road([[-79,4],block(-58,-9),block(-36,-9),block(-8,-9),block(12,-9),block(44,-9),block(74,-9)],3.01);
 road([block(6,-41),block(6,10)],1.56,0);
 road([block(-30,-41),block(-30,10)],1.65,0);
 road([block(47,-40),block(47,-9)],2.1,0);
 road([[-82,65],[-57,66],[-30,75],[7,58],[28,54],[64,63],[102,69],[120,40],[152,32],[203,22],[234,-12]],5.28);
 road([[-30,75],[-31,106],[-8,120],[29,120],[64,124],[95,136],[123,129],[166,125],[190,106]],5.25);
 road([[7,58],[20,77],[15,101],[29,120],[42,148],[27,170],[14,212],[29,252]],4.85);
 road([[-15,171],[-18,143],[-8,120],[-9,88],[-20,70]],4.35);
 road([[-107,81],[-78,94],[-49,88],[-31,106],[-39,130],[-62,147],[-97,184],[-123,202]],4.4);
 road([[-125,100],[-149,133],[-114,164],[-51,186],[14,212],[69,198],[103,171],[123,129]],5.8);
 road([[28,54],[42,90],[49,122]],4.1);
 road([block(38,32),[61,37],[64,63]],4.48);
 road([[32,-113],[70,-100],[80,-77],[100,-63],[114,-44],[141,-8]],5.22);
 road([[78,-129],[78,-160],[34,-168],[-18,-148],[-30,-118],[-21,-55]],4.98);
 road([[152,32],[180,58],[165,98],[144,84]],5.5);
 road([block(-30,32),[-3,46],[7,58]],3.9);
 road([[-61,-19],block(-57,-24),block(-57,-9)],2,0);
 road([[-100,129],[-86,115],[-78,94]],3.5);
 road([[-170,-35],[-179,-72],[-166,-122],[-122,-147],[-75,-159],[-18,-148]],4.61);
 road([[28,54],[45,34],[61,37],[93,40],[120,40]],3.8);
 function dist(x,y){
  let d=Infinity;
  for(let p of roads){
   if(x<p.L-d||x>p.R+d||y<p.T-d||y>p.B+d)continue;
   d=min(d,closest(x,y,p.ps)-p.w*.5)
  }
  return d
 }
 const footprints=[];
 function reserve(x,y,a,w,d){footprints.push([x,y,cos(a),sin(a),w,d])}
 function free(x,y,r){
  for(let p of footprints){
   let X=x-p[0],Y=y-p[1],w=p[4],d=p[5];
   if(abs(X)>w+d+r||abs(Y)>w+d+r)continue;
   if(max(0,abs(X*p[2]+Y*p[3])-w)**2+max(0,abs(Y*p[2]-X*p[3])-d)**2<r*r)return false
  }
  return true
 }
 function init(){
  for(const [[x,y,a,k],w,d] of [[districtA,49,34],[districtB,38,62],[theatre,14,11.2],[school,19.8,13.6],[circle,11.4,11.4],[garden,13,13]])reserve(x,y,a,k*w,k*d);
  for(let p of lots)reserve(...p,5.3,5.3);
  // Choose the remaining peripheral addresses by street frontage, never by the save RNG.
  for(let [id,side] of [[10,1],[11,-1],[18,-1],[5,1],[4,1],[12,-1],[0,1]]){
   const r=roads[id];let n=0;
   for(let s=9;s<r.l-7&&n<4&&lots.length<36;s+=6.45){
    const [x,y,a]=r.at(s,side*(r.w/2+7.05));
    if(abs(x)>141||abs(y)>148||hypot(x,y)<44||dist(x,y)<5.88||!free(x,y,6.03))continue;
    lots.push([x,y,a+(side===1?PI:0)]);reserve(...lots.at(-1),5.3,5.3);n++
   }
  }
 }
 init();
 const fixed=footprints.length;
 const sites=()=>lots.map(([u,v,a])=>{const [x,y]=world(u,v);return {x,y,u,v,a:a-yaw,d:hypot(u,v)}});
 const colours=['467f33','5bab4e','8fbf3b','468c40','a5c941','5f9d32','297e53','8bbe52'];
 let prior,plots,woods,peaks;
 function plan(seed){
  if(seed===prior)return;
  prior=seed;plots=[];woods=[];peaks=[];footprints.length=fixed;
  let id=seed|0;
  const rng=()=>((id=(Math.imul(id,1664525)+1013904223)|0)>>>0)/4294967296;
  function house(kind,x,y,k,a){
   const w=(kind==='shop'?2.8:kind==='court'?5:6)*k,h=(kind==='shop'?4:kind==='court'?5:6)*k;
   if(!free(x,y,w*.98)||dist(x,y)<h+.53)return;
   reserve(x,y,a,w,h);
   plots.push([kind,x,y,k,a,floor(rng()*360)])
  }
  // Bays of traditional shop houses, with breaks for courtyards and cross streets.
  for(const [v,l,r,d] of [[-33,-57,12,0],[-20,-55,13,0],[-22,51,72,0],[0,-60,71,0],[20,-55,71,PI],[42,-48,67,PI]]){
   for(let x=l+2.9;x<r;x+=5.72)house('shop',...block(x,v),.99,ang+d)
  }
  for(let p of roads)for(let side of [1,-1]){
   if(p.w<3.4)continue;
   for(let s=5+rng()*8;s<p.l-4;s+=3.19){
    const [u,v]=p.at(s);
    if(v< -135||v>182||u< -150||u>167)continue;
    const isOld=(abs(u)<81&&abs(v)<46)||(v<85&&v>35&&u< -46);
    const tall=u>26&&v< -31||u>90&&v<54||v>80&&rng()<.29;
    const kind=isOld?'shop':tall?'tower':'court';
    const k=.8+rng()*.225,depth=kind==='tower'?6:kind==='shop'?4:5;
    const [x,y,a]=p.at(s,side*(p.w*.5+depth*k+1.7));
    if((kind==='tower'&&v> -18&&rng()<.29)||!free(x,y,depth*k+.43))continue;
    house(kind,x,y,k,a+(side>0?PI:0))
   }
  }
  // The northern ridge wraps around the reserve, with gentle foothills to the south.
  for(let j=0;j<1450;j++){
   const x=-334+679*rng(),y=-312+651*rng();
   if(((x-8)/161)**2+((y-19)/155)**2<1||!free(x,y,7))continue;
   const r=min(7+21*rng(),dist(x,y)-1.66);
   if(r<6||!free(x,y,r*.91)||peaks.some(p=>hypot(x-p[0],y-p[1])<(r+p[2])*.54))continue;
   peaks.push([x,y,r,r*(.55+.82*rng()),floor(rng()*560)])
  }
  function tree(x,y,k,no){
   if(!free(x,y,k*.76)||dist(x,y)<k*.78)return;
   woods.push([x,y,k,no])
  }
  for(let p of roads)for(let side of [-1,1])for(let s=2.4;s<p.l;s+=5+4*rng()){
   let [x,y]=p.at(s,side*(p.w*.5+1.96));
   tree(x,y,1+rng()*.86,floor(rng()*120))
  }
  for(let j=0;j<6300;j++){
   let x=rng()*584-292,y=rng()*577-277,k=1.46+2.15*rng(),no=floor(rng()*144);
   if(abs(x)<195&&abs(y)<211||j%3===0)tree(x,y,k,no)
  }
 }
 // A small square with a pavement mosaic, and a tea pavilion on its own green.
 function mosaic(m,detail){
  const d=m.disk.bind(m);
  d(0,0,.08,14.2,13.8,'f3ddae',32);
  d(0,0,.09,12,12,'62984a',32);
  d(0,0,.1,10.9,10.9,'9ece48',32);
  for(let j of [-1,1])d(4.95*j,-5.6,.113,3.18,3,'293538',12);
  d(0,0,.12,7.9,7.46,'fff6cf',32);
  for(let j of [-1,1]){
   d(j*3.71,.23,.13,1.94,2.36,'303536',12);
   d(j*3.43,-.57,.14,.54,.56,'fbf6d5',8)
  }
  d(0,1.05,.15,1.2,.8,'343734',8);
  for(let j=0;j<26;j++){
   const x=12.63*cos(j*PI/13),y=12.53*sin(j*PI/13);
   if(abs(x)<2||abs(y)<2)continue;
   m.leaf(x,y,.1,1,1.7,j%3?'599b43':'6aab3e',4);
   if(detail)m.leaf(x,y,1.39,.65,.75,j%2?'f58c96':'f9d960',4)
  }
 }
 function grove(m,i,r,detail){
  const pink=i%13===0,g=pink?'ed7a90':colours[i%8];
  m.disk(.2*r,.23*r,.047,r*1.15,r*.86,'78a243',6);
  if(detail){
   m.box(0,0,.057,.25*r,.22*r,1.51*r,'87603a');
   for(let j of [-1,1])m.leaf(j*r*.62,.27*r,.78*r,.77*r,r*(j<0?1.54:1.76),pink?'ffb7b1':colours[(i+j+8)%8],5)
  }
  m.leaf(0,0,detail?r:0,r,r*(detail?1.89:2.6),g,detail?6:4)
 }
 const lamps=[];
 for(const [x,y,a,k] of [theatre,districtA]){
  for(let i of [-1,1])lamps.push([...move(x,y,a,7.9*i*k,8.9*k),3.1,2.35])
 }
 for(let i=-8;i<=9;i++)lamps.push([...block(i*6,5.94),2.86,1.75]);
 function plot(m,i){
  const [x,y,a]=lots[i];
  place(m,x,y,.017,1,a);
  m.box(0,0,.024,10.51,10.35,.03,'ebcd92');
  if(i<20&&i%5!==3){
   for(let side of [-1,1]){
    place(m,...move(x,y,a,side*2.52,-.77),.1,.891,a);
    JinliHomes.shop(m,7*i+side,i<6)
   }
   place(m,...move(x,y,a,3.93,3.62),.117,1,i);
   grove(m,i*3,1.09,false)
  }else if(i%5===3||i===22){
   m.box(0,0,.1,9.86,9.9,.031,'9aca54');
   m.stripe(-4,-4,0,3.8,.15,.73,'f5dfa3');
   m.stripe(0,3.8,5,0,.15,.71,'f5dfa3');
   m.disk(.46,1,.16,3.22,2.01,'ffefb2',10);
   m.disk(.46,1,.17,2.77,1.58,'41b49f',10);
   for(const j of [-1,1]){
    place(m,...move(x,y,a,j*3.3,-2.2),.13,1,j);
    if(j<0)PandaPark.bamboo(m,i,false);
    else grove(m,i*13,1.8,false)
   }
  }else{
   place(m,x,y,.085,.98,a);JinliHomes.court(m,i,false)
  }
 }
 // Solve crossings once. Cars use the same splines as the kerbs and centre lines.
 const junctions=[];
 for(let [i,p] of roads.entries())for(let j=1;j<p.ps.length;j++){
  let [ax,ay]=p.ps[j-1],[bx,by]=p.ps[j],A=bx-ax,B=by-ay;
  for(let q of roads.slice(0,i))for(let n=1;n<q.ps.length;n++){
   let [cx,cy]=q.ps[n-1],[dx,dy]=q.ps[n],U=dx-cx,V=dy-cy,D=A*V-B*U;
   if(abs(D)<.0001)continue;
   const t=((cx-ax)*V-(cy-ay)*U)/D,f=((cx-ax)*B-(cy-ay)*A)/D;
   if(t<0||t>1||f<0||f>1)continue;
   const x=ax+A*t,y=ay+B*t;
   if(junctions.some(b=>hypot(b.x-x,b.y-y)<3))continue;
   junctions.push({x,y,r:max(p.w,q.w)*.55,ways:[[atan2(B,A),p.w,q.w],[atan2(V,U),q.w,p.w]]})
  }
 }
 function layers(seed,box){
  plan(seed);
  const {u=0,v=0,w=64,h=65,k=4,quality=false,edge}=box;
  const see=(x,y,r=0)=>abs(x-u)<=w+r&&abs(y-v)<=h+r;
  const visible=(p,q)=>see((p[0]+q[0])/2,(p[1]+q[1])/2,5+hypot(q[0]-p[0],q[1]-p[1])/2);
  const near=(x,y,r=0)=>quality||(k>7&&see(x,y,r-7));
  let parts={},m=new Mini.Mesh();
  function save(name){if(m.data.length)parts[name]=m.seal();m=new Mini.Mesh()}
  place(m,0,0);
  m.box(0,0,0,1550,1550,0,'b5d66c');
  for(const [x,y,r,z,i] of peaks)if(see(x,y,z+r)&&(!edge||edge(x,y,.97*r))){
   place(m,x,y,0,1,i*.639);
   hill(m,i,r,z)
  }
  save('龙门山与林地');
  for(let p of roads){
   const r=p.w/2,ps=p.ps;
   if(p.L>u+w+3||p.R<u-w-3||p.T>v+h+3||p.B<v-h-3)continue;
   place(m,0,0);
   strip(m,ps,-r-1,r+1,.062,'f8dda9',visible);
   strip(m,ps,-r,r,p.w<3.5?.104:.107,p.w<3.5?'deb986':'e79270',visible);
   if(p.w<3.5)continue;
   for(let side of [-1,1])strip(m,ps,side*r,side*(r-.116),.111,'fff2c6',visible);
   for(let z=.74;z<p.l;z+=3.69){
    const [x,y,a]=p.at(z);
    if(!see(x,y,2))continue;
    place(m,x,y,.117,1,a);
    m.box(0,0,0,1.7,.133,0,'ffedc1')
   }
  }
  for(let {x,y,r,ways} of junctions)if(see(x,y,7)){
   place(m,x,y,.12);
   m.disk(0,0,0,r,r,'df9474',10);
   for(let [a,d,e] of ways){
    if(d<3.8||e<3.7)continue;
    place(m,x,y,.126,1,a);
    for(let sign of [-1,1])for(let j=-2;j<=2;j++)
     m.box(sign*(e*.57+.94),j*d*.166,0,1.18,d*.085,0,'fff4d3')
   }
  }
  place(m,0,0);
  const gate=move(-80,-94,.08,0,33.1*1.2);
  m.stripe(...gate,-82,-46.3,.086,4.34,'fce1ad');
  m.stripe(...gate,-82,-46.3,.093,3.17,'edbe85');
  save('玉林路与环城路');
  for(let [tag,[x,y,a,mul],r,draw] of [
   ['熊猫馆与林间栈道',districtA,64,PandaPark.build],
   ['龙门茶田与叠瀑',districtB,72,TeaValley.build],
   ['锦里川剧院',theatre,18,JinliHomes.opera],
   ['城南校园',school,29,RiverCivic.school],
   ['浣花茶亭',circle,12,RiverCivic.pavilion],
   ['熊猫花园',garden,15,mosaic]]){
   if(!see(x,y,r))continue;
   place(m,x,y,.062,mul,a);
   if(draw===RiverCivic.pavilion){
    m.disk(0,0,.004,13.3,13.3,'f6e8b5',26);m.disk(0,0,.03,11.5,11.5,'91be58',22)
   }
   if(draw===PandaPark.build)draw(m,near(x,y,r),k>7&&!quality);
   else draw(m,near(x,y,r));
   save(tag)
  }
  for(const key of ['shop','tower','court']){
   for(let [name,x,y,mul,a,i] of plots){
    if(name!==key||!see(x,y,key==='tower'?29:11)||(edge&&!edge(x,y,name==='tower'?7.5:5.63)))continue;
    place(m,x,y,.065,mul,a);
    JinliHomes[key](m,i,near(x,y))
   }
   save({shop:'川西沿街铺面',tower:'城东花园高层',court:'玉林人家'}[key])
  }
  for(let [x,y,r,i] of woods)if(see(x,y,r*3.3)&&(!edge||edge(x,y,r))){
   place(m,x,y,0,1,i*1.73);
   if(x< -67&&y<55&&i%11===0){place(m,x,y,0,min(1,r*.49),i*1.73);PandaPark.bamboo(m,i,near(x,y)&&!box.plainTrees)}
   else grove(m,i,r,near(x,y)&&!box.plainTrees)
  }
  save('竹林与芙蓉');
  for(const [x,y,z] of lamps.slice(4)){
   if(!see(x,y,4))continue;
   place(m,x,y,.083,1,ang);
   m.box(0,0,0,.137,.15,z+.72,'693b2c');
   m.box(0,.38,z+.68,.15,.99,.11,'82392b');
   m.leaf(0,.69,z-.41,.385,.96,'ed3e19',7);
   m.box(0,.69,z-.57,.15,.15,.26,'ffd152');
   m.box(0,.69,z+.55,.13,.13,.16,'ffc944')
  }
  save('玉林灯笼');
  return parts
 }
 function traffic(t,box,vehicle,cars,quality=false){
  const {u=0,v=0,w=128,h=128,k=4}=box||{},m=new Mini.Mesh();
  const inside=(x,y,r=7)=>abs(x-u)<w+r&&abs(y-v)<h+r;
  const colors=['eb5e46','ffefbe','51a6bd','ffeac9','e15a23','318f78','f6b133'];
  for(let [i,r] of roads.entries()){
   if(r.w<4||r.R<u-w-6||r.L>u+w+6||r.T>v+h+6||r.B<v-h-6)continue;
   const count=max(1,round(r.l/52));
   for(let j=0;j<count;j++)for(let s of [-1,1]){
    const [x,y,a]=r.at(((.321*i+j/count+s*(6.1+i%4*.47)*t/r.l+1024)%1)*r.l,s*r.w*.215);
    if(!inside(x,y))continue;
    const d=a+(s<0?PI:0),[wx,wy]=world(x,y);
    place(m,x,y,.14,.895,d);
    vehicle(m,colors[(i*37+j+2*s+9)%colors.length],1,!quality&&k<7);
    cars?.push({x:wx,y:wy,u:cos(d-yaw),v:sin(d-yaw)})
   }
  }
  if(k>7&&!quality&&inside(districtA[0],districtA[1],53)){
   const [px,py,pa,pk]=districtA;
   place(m,px,py,.062,pk,pa);PandaPark.feed(m,t)
  }
  const [x,y,a,mul]=districtB;
  if(inside(x,y,69)){place(m,x,y,.062,mul,a);TeaValley.flow(m,t)}
  return m.seal()
 }
 function district(seed,x,y,r){
  return join(Object.values(layers(seed,{u:x*cos(yaw)-y*sin(yaw),v:x*sin(yaw)+y*cos(yaw),w:r,h:r,k:2})))
 }
 return {sites,layers,district,plot,traffic,join,world,lights:lamps.map(([x,y,z,r])=>[...world(x,y),z,r])}
})();
