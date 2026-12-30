// Huangpu River bend. Two continuous channels are cut through a common
// survey. Every street, lot, vessel and light is rotated with this plan.
const Pujiang=(()=>{
 const {PI,cos,sin,abs,max,min,hypot,tanh,atan2,floor}=Math;
 const {place,world,path,join,move}=Dongjiang;
 const {road,roads,dist,pave,carsOnRoads}=StreetPlan();
 const rot=.47,yaw=.68,sides=[-1,1];
 const uv=(x,y)=>move(0,0,rot,x,y),p=(m,x,y,z=0,k=1,a=0)=>place(m,...uv(x,y),z,k,a+rot);
 const river=x=>-60+.64*x-56*tanh((x+10)/74);
 const creek=x=>72+5.2*sin((x+49)*.045)+max(0,x-98)*.69;
 const slope=(f,x)=>atan2(f(x+1)-f(x-1),2);
 const range=(l,r,step,f)=>Array.from({length:1+Math.round((r-l)/step)},(_,j)=>f(l+step*j));
 const line=(pts,w=5,b=0)=>road(pts.map(([x,y])=>uv(x,y)),w,b);
 const channel=path(range(-520,520,4,x=>[x,river(x)]));
 const south=x=>river(x)+49.8, bank=x=>river(x)+36.5;
 const waterfront=(f,lo=-260,hi=260)=>range(lo,hi,5,x=>[x,f(x)]);
 line(waterfront(south),6.3);
 line(waterfront(x=>river(x)-41,-260,-20),5.25);
 line([[-20,river(-20)-41],[-10,-126],[13,-139],[24,-154],[28,-187],[21,-218],[31,-300]],5,5);
 line([[28,-187],[61,-185],[96,-179],[121,-164],[139,-147],[144,-112],[142,-86],[152,-59],[165,-46],[206,-19],[247,-6]],5.8,4);
 line([[-20,river(-20)-41],[-9,-102],[6,-99],[24,-96],[48,-93],[70,-89],[90,-80],[115,-68],[152,-59]],4,4);
 line([[-136,-275],[-123,-219],[-122,-164],[-132,river(-132)-41]],5.5,3);
 line([[-260,-228],[-161,-214],[-103,-206],[-68,-200],[-42,-203],[28,-187]],5,3);
 line([[-123,-219],[-94,-241],[-55,-263],[-43,-292]],4.5,3);
 line([[-44,-201],[-38,-165],[-50,river(-50)-41]],5.1,4);
 line([[143,-114],[177,-125],[193,-154],[213,-202]],5.2,4);
 line([[142,-86],[172,-76],[217,-72],[297,-56]],5,4);
 line([[122,-164],[133,-224],[148,-286]],4.4,3);
 line([[-223,river(-223)-41],[-218,-205],[-180,-256]],4.7,3);
 // Four perimeter roads meet the lovers' promenade on the west bank.
 const bridges=[-147,-44,113,195];
 for(const x of bridges)line([[x,south(x)],[x,creek(x)],[x,creek(x)+72],[x,creek(x)+147]],x===-44?6.1:5.2);
 for(const x of [-99,32,78])line([[x,south(x)],[x,creek(x)-16]],4.5);
 line([[-245,-13],[-147,-6],[-99,10],[-44,10],[32,10],[78,17],[113,31],[195,83],[256,131]],5);
 line([[-265,29],[-147,38],[-99,41],[-44,42],[32,43.65],[78,44.65],[113,49],[195,103],[235,134]],4.87);
 line(waterfront(x=>creek(x)-15.5),4.15);
 line(waterfront(x=>creek(x)+16.5),5.2);
 line(waterfront(x=>creek(x)+51.5),5.4);
 line(waterfront(x=>creek(x)+89.5),5);
 for(const x of [-204,-91,-2,53,151])line([[x,creek(x)+16.5],[x,creek(x)+126]],4.55);
 // Distant districts also fill the narrow view when the bottom tray folds.
 for(let j of [0,1,2,3]){
  line(waterfront(x=>creek(x)+138+61*j,-325,325),4.87);
  line([[-340,-273-57*j],[-201,-265-57*j],[-50,-252-57*j],[72,-263-57*j],[225,-254-57*j]],4.6,2)
 }
 for(let x of [-272,-178,-110,-31,57,156]){
  line([[x,-255],[x+13,-311],[x+9,-378],[x+27,-462]],4.7,2)
 }
 for(let x of [-91,-2,53,151,-204,242]){
  line([[x,creek(x)+123],[x,creek(x)+352]],4.4)
 }
 const lots=[];
 for(const [y,xs,a] of [[0,[0,-12,12,-24,24],0],[20,[0,-12,12,-24,24],0],[32,[0,12,-12,24,-24],0],[0,[-35,-55,-67,-79],0],[20,[-35,-55,-67,-79],0],[32,[-35,-55,-67,-79],0],[3,[43,55],0],[24,[43,55,67],0],[34.9,[43,55,67],0],[0,[-90],0]])for(const x of xs)lots.push([x,y,a]);
 const sites=()=>lots.map(([x,y,a])=>{const [u,v]=uv(x,y),[X,Y]=world(u,v);return {x:X,y:Y,u,v,a:a+rot-yaw,d:hypot(x,y)}});
 const bund=[['hotel',-57],['bank',-21],['customs',1],...[-142,-127,-112,-97,-82,-40,18,33,48,63,78,93,108,123,138,153,168,183].map(x=>['arcade',x])];
 const skyline=[['pearl',19,-117,13,74,-.31],['swfc',45,-156,11,72,-.67],['jinmao',69,-132,10,64,-.14],['tower',94,-151,11,86,0],['dome',55,-108,14,12,-.16]];
 const colors=['61a839','ffcf3d','569a45','99c43d','42965a','83b741','ff92a8','89bb37','539847','a6c83c'];
 function tree(m,i,r,hi){
  const col=colors[i%10];
  m.disk(.18,.2,.044,r*1.07,r*.84,'82a947',6);
  if(hi){
   m.box(0,0,.04,.24*r,.25*r,1.49*r,'995b39');
   m.leaf(-.42*r,.13*r,1.03*r,.77*r,1.45*r,col,5);
   m.leaf(.44*r,-.15*r,1.08*r,.83*r,1.68*r,i%10===6?'f66781':col,5);
   m.leaf(0,0,1.7*r,.79*r,1.37*r,i%10===6?'ffc1bb':col,6)
  }else m.leaf(0,0,.08,r,2.38*r,col,4)
 }
 function plot(m,i){
  const [x,y,a]=lots[i];
  p(m,x,y,.047,.885,a);
  if(i%5===2){
   m.box(0,0,.01,11.58,11.51,.075,'f2d8a5');
   m.disk(0,0,.09,5.1,5.1,'93c648',12);
   m.disk(0,0,.1,3.35,3.35,'fff1d3',12);
   m.disk(0,0,.12,2.89,2.89,'47bcb0',12);
   m.leaf(0,0,.11,.6,1.7,'fff4cb',6);
   for(const s of sides){p(m,x+3.28*s,y-2.3,.13);tree(m,6,1.63,false)}
  }else PuBund.lane(m,false,i+3)
 }
 // Packed oriented rectangles share both separating axes. The seed drives
 // secondary streetscape only, so changing it cannot move a purchased plot.
 let prev,homes,forest,outskirts;
 function plan(seed){
  if(prev===seed)return;prev=seed;homes=[];forest=[];outskirts=[];
  const grid=new Map();
  let state=seed|0;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  const bucket=(x,y)=>floor(x/23)*100+floor(y/23);
  function reserve(x,y,w,h,a=0){
   const record=[x,y,w,h,cos(a),sin(a)];
   const r=hypot(w,h)+9;
   for(let j=floor((x-r)/23);j<=floor((x+r)/23);j++)for(let i=floor((y-r)/23);i<=floor((y+r)/23);i++){
    const key=j*100+i;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(record)
   }
  }
  for(let [x,y] of lots)reserve(x,y,5.23,5.23);
  for(let [name,x] of bund)reserve(x,bank(x),name==='bank'?12.53:name==='arcade'?6.82:8.03,6.58,slope(bank,x));
  for(let [,x,y,r] of skyline)reserve(x,y,r+1,r+1);
  reserve(-79,-159,23,19);
  const open=(x,y,w,h,a)=>{
   const c=cos(a),s=sin(a);
   for(let [u,v,W,H,C,S] of grid.get(bucket(x,y))||[]){
    const X=x-u,Y=y-v;
    if(abs(X)>w+h+W+H||abs(Y)>w+h+W+H)continue;
    const U=abs(c*C+s*S),V=abs(c*S-s*C);
    if(abs(X*C+Y*S)<W+w*U+h*V&&abs(Y*C-X*S)<H+w*V+h*U&&abs(X*c+Y*s)<w+W*U+H*V&&abs(Y*c-X*s)<h+W*V+H*U)return false
   }
   return true
  };
  const clear=(x,y,r)=>abs(y-river(x))>29.3+r*1.18&&abs(y-creek(x))>9.53+r*1.19;
  function add(x,y,k,a,kind){
   const w=6*k,h=5.85*k;
   if(!open(x,y,w,h,a)||!clear(x,y,k*6.7)||dist(...uv(x,y))<5.6*k+.41)return;
   for(let i of sides)for(let j of [-1,0,1]){
    const [X,Y]=move(x,y,a,w*i,h*j);
    if(!clear(X,Y,.05)||dist(...uv(X,Y))<.23)return
   }
   reserve(x,y,w,h,a);
   homes.push([x,y,k,a,kind,floor(rand()*238)])
  }
  for(const r of roads)for(const s of sides){
   for(let d=6;d<r.l-4;d+=3.43){
    const [U,V]=r.at(d),[x0,y0]=move(0,0,-rot,U,V);
    if(abs(U-32)>245||abs(V+31)>242)continue;
    const north=y0<river(x0),edge=abs(U-32)>166||abs(V+31)>171;
    const kind=north?1:y0>creek(x0)?2:0,k=(edge?.71:.84)+rand()*.18;
    const [u,v,b]=r.at(d,s*(r.w/2+6.12*k+1.13)),[x,y]=move(0,0,-rot,u,v);
    if(north&&x>0&&x<120&&y>-174)continue;
    add(x,y,k,b-rot+(s===1&&kind!==0?PI:0),kind)
   }
  }
  for(let j=0;j<1200;j++){
   const x=rand()*434-210,y=rand()*420-238;
   if(x>1&&x<126&&y<river(x)&&y>-177)continue;
   add(x,y,.73+.23*rand(),0,y<river(x)?1:y>creek(x)?2:0)
  }
  function plant(x,y,r,i){
   if(x>-7&&x<131&&y> -176&&y< -65&&walks.some(ps=>Dongjiang.closest(x,y,ps)<1.36+.72*r))return;
   if(!clear(x,y,.38*r)||!open(x,y,r*.77,r*.77,0)||dist(...uv(x,y))<.48*r)return;
   reserve(x,y,r*.61,r*.61);forest.push([x,y,r,i])
  }
  for(let line of roads)for(let s of sides)for(let v=1;v<line.l;v+=4.28+2.5*rand()){
   const [u,f]=line.at(v,s*(line.w*.5+1.48));
   if(abs(u-28)<211&&abs(f+30)<217)plant(...move(0,0,-rot,u,f),1.28+rand()*.6,floor(rand()*10))
  }
  for(let i=0;i<4600;i++){
   const [x,y]=move(0,0,-rot,rand()*447-199,rand()*430-254);
   plant(x,y,1.43+rand()*1.76,floor(rand()*10))
  }

  // Lower-detail blocks and windbreaks. The same street clearance applies
  // on the outer ring without generating hundreds of full interiors.
  for(let i=0;i<3450;i++){
   const u=rand()*508-226,v=(i%2?1:-1)*(174+rand()*323)-29;
   const [x,y]=move(0,0,-rot,u,v);
   if(!clear(x,y,6.5))continue;
   const w=4.35+rand()*2.1,d=4.6+rand()*1.67;
   if(!open(x,y,w,d,0)||dist(u,v)<hypot(w,d)+.14)continue;
   reserve(x,y,w,d);
   outskirts.push([x,y,w,d,8+rand()*12,i])
  }
  for(let i=0;i<2700;i++){
   const u=rand()*481-222,v=(i%2?1:-1)*(188+rand()*290)-29;
   const [x,y]=move(0,0,-rot,u,v),r=2+rand()*3;
   if(clear(x,y,r)&&open(x,y,r,r,0)&&dist(u,v)>r*.64){
    reserve(x,y,r*.86,r*.86);forest.push([x,y,r,i])
   }
  }
 }
 // Curved footways connect the four towers with the ferry landing and garden.
 const walks=[
  [[-1,-99],[11,-106],[19,-117],[22,-133],[31,-144],[45,-156],[60,-164],[77,-161],[94,-151],[108,-143],[118,-124],[117,-106],[106,-94],[93,-85]],
  [[19,-117],[36,-118],[55,-108],[70,-107],[89,-111],[101,-125],[94,-151]],
  [[69,-132],[69,-116],[70,-107],[70,-89]],
  [[69,-132],[82,-142],[94,-151]],
  [[69,-132],[48,-129],[42,-139],[45,-156]],
  [[19,-117],[19,-98],[19,river(19)-26]],
  [[55,-108],[55,-92],[55,river(55)-26]]
 ].map(ps=>Dongjiang.curve(ps,4));
 const lamps=[];
 for(let x=-145;x<=172;x+=8.5)for(let s of sides)lamps.push([x,river(x)+s*24.8,3.65,2.56]);
 function water(m){
  p(m,0,0);
  m.box(0,0,-1.4,1800,1800,0,'32a3b4');
  const samples=[-900,...range(-410,410,5,x=>x),900];
  for(let i=1;i<samples.length;i++){
   const a=samples[i-1],b=samples[i];
   const strip=(l,r,z,c,shade=1)=>m.f(c,shade,[a,l(a),z],[b,l(b),z],[b,r(b),z],[a,r(a),z]);
   const side=(f,d)=>x=>f(x)+d;
   strip(()=>-900,side(river,-24),0,'b8d565');
   strip(side(river,24),side(creek,-7),0,'c8d96e');
   strip(side(creek,7),()=>900,0,'a8c65c');
   for(let [f,r] of [[river,24],[creek,7]])for(let s of sides){
    const g=side(f,r*s);
    m.f('b5946c',s>0?.87:1,[a,g(a),-1.43],[b,g(b),-1.43],[b,g(b),0],[a,g(a),0]);
    strip(side(g,s*.08),side(g,s*(r===7?2.5:5.7)),.035,'f5d3a0');
    strip(side(g,-s*.12),side(g,s*.73),.052,'fff4d6');
    strip(g,side(g,-s*(r===7?1.32:2.73)),-1.26,'48c8c0');
    m.f('c9b89d',.93,[a,g(a),0],[b,g(b),0],[b,g(b),.41],[a,g(a),.41]);
    strip(side(g,-s*.14),side(g,s*.28),.414,'fff5da')
   }
  }
 }
 function pond(m,hi){
  p(m,-79,-159,.05,1,.12);
  for(let [z,r,col] of [[0,21,'ffe1ab'],[.02,20,'a8ca56'],[.038,16,'ffe8b9'],[.06,14.75,'45beb7'],[.068,13.4,'2ea5aa']])m.disk(0,0,z,r,r*.81,col,hi?40:24);
  m.disk(-6.28,1,.09,6.7,5.8,'81b448',14);
  m.box(-10,1,.185,15.5,2.38,.37,'bd8052');
  for(let s of sides)for(let j=-7;j<6;j++)m.box(j-10,1+s, .54,.12,.14,.72,'ffdb8a');
  for(let i=0;i<12;i++){
   const x=4+2.63*cos(PI*i/6),y=2.63*sin(PI*i/6);
   m.leaf(x,y,.08,.39,1.71+.18*cos(i),'cdf7e7',4);
   m.box(x,y,.081,1.41,.12,0,'b1f7df')
  }
  m.leaf(4,0,.1,.84,3.99,'b2f4ff',7);
  for(let j=0;j<26;j++){
   const a=j*2.4;
   p(m,-79+19.96*cos(a),-159+15.16*sin(a),.08);tree(m,j,1.72+abs(cos(a)),hi)
  }
 }
 function layers(seed,box){
  plan(seed);
  const {u=0,v=0,w=64,h=65,k=4,quality=false,edge}=box;
  const see=(x,y,r=0)=>abs(x-u)<=w+r&&abs(y-v)<=h+r;
  const inView=(x,y,r=0,t=0)=>{
   const [X,Y]=uv(x,y);
   return abs(X-u)<=w+r&&Y>v-h-r&&Y<v+h+r+t*1.14
  };
  const close=quality||k>7;
  const parts={};let m=new Mini.Mesh();
  const save=name=>{if(m.data.length)parts[name]=m.seal();m=new Mini.Mesh()};
  water(m);save('黄浦江与苏州河');
  pave(m,{u,v,w,h},see);
  for(let x of bridges){
   let y=creek(x);
   if(!inView(x,y,17))continue;
   p(m,x,y);
   if(x===-44)PuFerry.bridge(m,close);
   else{
    m.box(0,0,-.94,8.06,22.7,.984,'d1bd92');
    for(const s of sides)m.box(s*3.47,0,.044,.34,22.7,.72,'fcdfac')
   }
  }
  save('滨江道路和外白渡桥');
  if(inView(-79,-159,29)){pond(m,close);save('陆家嘴绿地')}
  if(inView(60,-130,83)){
   p(m,0,0);
   for(const path of walks){
    Dongjiang.strip(m,path,-1.81,1.81,.039,'ffefc1');
    Dongjiang.strip(m,path,-1.36,1.36,.044,'e8b07c')
   }
   for(const [x,y,w,d] of [[111,-102,9,5],[85,-121,6,4],[39,-111,5,3],[59,-149,4,7]]){
    m.disk(x,y,.05,w,d,'fdf7c0',16);
    m.disk(x,y,.06,w-.6,d-.6,'5fa741',16);
    m.disk(x,y,.07,w-1,d-1,'fea297',16)
   }
   save('世纪大道花园步道')
  }
  for(const [name,x,y,r,z,a] of skyline)if(inView(x,y,r+5,z)){
   p(m,x,y,.046,1,a);
   m.disk(0,0,0,r+3,r+3,'ffe1aa',32);
   m.disk(0,0,.012,r+2.2,r+2.2,'93c550',32);
   m.disk(0,0,.017,r+.64,r+.64,'fff3ce',32);
   p(m,x,y,.071,1,a);
   PuSky[name](m,close);
   if(name==='pearl'||name==='tower'){
    for(let j=0;j<28;j++){
     if(j%7===0||j===10||j===24)continue;
     let a=j*PI/14;
     p(m,x+(r+1.25)*cos(a),y+(r+1.25)*sin(a),.073,1,a);
     m.leaf(0,0,0,1.22,1.67,j%4===0?'fc84aa':j%3?'64ad3c':'acd13c',5)
    }
   }
   save(({pearl:'东方明珠',swfc:'环球金融中心',tower:'上海中心',jinmao:'金茂大厦',dome:'滨江会议中心'})[name])
  }
  for(let [i,[name,x]] of bund.entries()){
   let y=bank(x);
   if(!inView(x,y,17,34)||edge&&!edge(...uv(x,y),name==='bank'?15:11))continue;
   p(m,x,y,.053,1,slope(bank,x));
   PuBund[name](m,close,i);
  }
  save('海关钟楼与外滩建筑群');
  for(const [x,y] of lamps)if(inView(x,y,5)){
   p(m,x,y,.051,1,slope(river,x));
   m.box(0,0,0,.16,.16,3.12,'244c52');
   m.leaf(0,0,3.05,.48,.96,'fff6c8',5);
   if(close){
    m.box(0,0,0,.43,.43,.68,'30565b');m.box(0,0,2.95,.62,.62,.19,'976533');
    m.leaf(0,0,3.94,.27,.39,'30665f',5);
    m.box(1.8,.14,.24,1.84,.63,.31,'a85b38');
    for(const s of sides)m.box(1.8+s*.64,.12,.01,.23,.5,.28,'355d58')
   }
  }
  save('滨江步道与华灯');
  for(const [idx,title] of ['弄堂和石库门','浦东办公街区','苏州河南岸公寓'].entries()){
   for(const [x,y,mul,a,kind,i] of homes){
    if(kind!==idx||!inView(x,y,9,kind===0?9:31)||edge&&!edge(...uv(x,y),mul*8.2))continue;
    p(m,x,y,.055,mul,a);
    if(kind===0)PuBund.lane(m,close,i);
    if(kind===1){
     if(i%7===1||i%7===3)JinliHomes.tower(m,i,close);
     else PuSky.office(m,close,i)
    }
    if(kind===2)JinliHomes.tower(m,i,close)
   }
   save(title)
  }
  for(const [x,y,a,b,z,i] of outskirts){
   if(!inView(x,y,9,z)||edge&&!edge(...uv(x,y),9))continue;
   p(m,x,y,.05);
   if(k>6){PuSky.office(m,true,i);continue}
   const w=a*1.76,h=b*1.76;
   const trim=['f9dcba','ffe9b8','fbefda','ffda8d'][i%4];
   m.box(0,0,0,w,h,z,i%3?'68949f':'a46d55');
   m.box(0,0,z,w+.48,h+.48,.55,trim);
   m.box(0,0,z+.56,w-1.46,h-1.46,0,i%4===2?'95bc52':'c98256');
   m.box(1,-1,z+.57,w*.45,h*.37,.97,trim);
   for(let j=1;j<6;j++){
    const y=h*.5+.03,x=-w*.5-.03,l=j*z/6;
    m.f(trim,1,[x,y,l],[-x,y,l],[-x,y,l+.54],[x,y,l+.54]);
    m.f(trim,.85,[x,-y,l],[x,y,l],[x,y,l+.54],[x,-y,l+.54])
   }
   for(let s of sides)m.box(s*(w/2-.17),h/2,.01,.46,.24,z,trim)
  }
  save('远岸街区');
  for(let [x,y,r,i] of forest)if(inView(x,y,3*r)&&(!edge||edge(...uv(x,y),r))){
   p(m,x,y,.022,1,i);tree(m,i,r,close&&!box.plainTrees)
  }
  save('梧桐与春樱');
  return parts
 }
 function traffic(t,box,vehicle,cars,quality=false){
  const {u=0,v=0,w=128,h=128,k=4}=box||{},m=new Mini.Mesh();
  const inside=(x,y,r=7)=>abs(x-u)<w+r&&abs(y-v)<h+r;
  carsOnRoads(m,t,{u,v,w,h,k},vehicle,cars,quality,inside,(m,i,j,s)=>{
   if(i!==0||(j+(s<0?1:0))%4)return false;
   PuFerry.bus(m,k>5||quality);return true
  });
  // Both services keep to starboard, so opposing boats never intersect.
  for(let s of sides)for(let j=0;j<6;j++){
   const d=(channel.l*(.5+j/6)+s*(t*3.08+7)+(s===1?-56:9))%channel.l;
   const [x,y,a]=channel.at((d+channel.l)%channel.l,s*8.61);
   if(!inside(...uv(x,y),23))continue;
   p(m,x,y,-1.398+.04*sin(t*1.3+j),1.14,a+(s<0?PI:0));
   PuFerry.liner(m,quality||k>5,(j+s+3)%3,t)
  }
  for(let j=0;j<278;j++){
   const x=(j*35.186%438)-205+sin(t*.75+j),y=river(x)+21.6*sin(j*9.83);
   if(!inside(...uv(x,y),2))continue;
   place(m,...uv(x,y),-1.29);
   const r=.95+.56*cos(2*t+j);
   m.box(0,0,0,r,.12,0,'89dbdb');
   if(r>1.42)m.box(0,0,.015,.1,.83,0,'fbffec')
  }
  return m.seal()
 }
 function district(seed,x,y,r){
  return join(Object.values(layers(seed,{u:x*cos(yaw)-y*sin(yaw),v:x*sin(yaw)+y*cos(yaw),w:r,h:r,k:2})))
 }
 // Taps on the tip, shaft or podium of a tall landmark share a framing.
 function focus(u,v,ratio){
  let hit,dx=Infinity;
  for(let [,x,y,r,z] of skyline){
   const [a,b]=uv(x,y);
   if(z>30&&abs(u-a)<r+2&&v<b+r&&v>b-z*ratio-4&&abs(u-a)<dx){
    dx=abs(u-a);hit=[a,b-z*ratio/2]
   }
  }
  return hit
 }
 return {world,join,sites,plot,district,layers,traffic,focus,lights:lamps.map(([x,y,z,r])=>[...world(...uv(x,y)),z,r])}
})();
