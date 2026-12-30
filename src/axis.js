// Beijing, a compressed walk from Zhengyangmen to Jingshan. The avenue
// itself is pedestrian. A twin track tramway crosses its southern end.
const Imperial=(()=>{
 const {PI,sin,cos,max,min,hypot,abs,floor}=Math;
 const {place,move,world,hill,join}=Dongjiang;
 const {road,roads,dist,pave,carsOnRoads}=StreetPlan();
 const axis=39,yaw=.68,both=[-1,1],circle=(x,y,r,n=36)=>Array.from({length:n+1},(_,i)=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n)]);
 // Chang'an Avenue, two palace-side carriageways and the crooked alleys beyond.
 road([[-249,-27],[-141,-24],[-89,-24],[-35,-24],[39,-24],[114,-24],[166,-24],[215,-31],[282,-60]],7.6);
 road([[-35,-24],[-35,-62],[-35,-119],[-32,-142],[-18,-150],[16,-150],[70,-150],[104,-149],[113,-137],[113,-95],[113,-24]],4.7);
 for(const s of both){
  const lane=axis+18*s;
  road([[lane,-24],[lane,7],[lane,53],[lane,72],[axis+24*s,94],[axis+25*s,111],[axis+19*s,121]],4.6)
 }
 // Hutongs fan west from Wudaoying into courtyard-sized blocks.
 road([[-134,10],[-98,10],[-72,10],[-46,10],[21,10]],4.2,0);
 road([[-46,-24],[-46,10],[-46,32],[-48,54],[-63,77],[-67,99],[-65,121]],4.7);
 road([[-46,32],[21,32]],2.05,0);
 road([[-144,65],[-110,57],[-76,64],[-48,54],[-22,54],[21,54]],4.2);
 road([[-63,77],[-38,83],[-9,77],[21,72]],3.8);
 road([[-92,-24],[-98,10],[-94,38],[-110,57],[-105,94],[-94,121]],4.8);
 road([[-134,10],[-165,3],[-194,-17]],5.4);
 road([[-35,-120],[-53,-137],[-88,-148],[-122,-136],[-135,-106],[-129,-67],[-127,-24],[-134,10],[-131,41],[-144,65],[-133,105],[-112,121]],5.7);
 road([[-35,-62],[-52,-45],[-86,-40],[-105,-44],[-129,-67]],3.7);
 road([[-175,-161],[-122,-136],[-102,-108],[-102,-80],[-105,-44]],4.1);
 // Round park on the east and a small court north of it.
 road(circle(125,34,43.5),4.45,0);
 road([[57,34],[81.5,34]],3,0);
 road([[125,-9.5],[125,-24],[125,-57],[143,-87],[150,-122],[137,-151],[104,-149]],4.55);
 road([[125,77.5],[125,89],[128,121]],5.5,0);
 road([[57,72],[84,91],[125,89],[166,81],[193,56],[202,20],[198,-21],[186,-65],[191,-102],[177,-139],[137,-151],[90,-167]],5.7);
 road([[168.5,34],[184,37],[202,20],[259,12]],4.8);
 road([[113,-95],[143,-87],[166,-69],[186,-65],[236,-93]],4.5);
 road([[168,-69],[160,-49],[166,-24],[173,0],[198,11]],3.7);
 road([[166,81],[181,105],[192,121],[211,156],[202,209]],4.4);
 road([[-276,164],[-159,142],[-112,121],[39,121],[192,121],[222,109],[260,88]],5.7,0);
 road([[-217,202],[-108,159],[-85,156],[-20,171],[39,184],[116,159],[174,165],[212,184],[270,230]],5.1);
 road([[39,135],[39,184],[39,293]],7,0);
 // The 36 display addresses are fixed. Save count, quality and prices stay in Empire.
 const lots=[];
 for(const [y,xs,angle] of [[0,[0,-12,12,-24,-36],0],[20,[0,-12,12,-24,-36],PI],[43,[-36,-24,-12,0,12],0],[-11,[12,0,-12,-24,-36],PI],[99,[-39,-27,-15,-3],0],[104,[82,94,106],0],[-41,[137,149],0],[142,[-32,-20,-8,4,75,87,99],PI]])for(const x of xs)lots.push([x,y,angle]);
 const sites=()=>lots.map(([u,v,a])=>{const [x,y]=world(u,v);return {x,y,u,v,a:a-yaw,d:hypot(u,v)}});
 // Oriented footprints keep trees, player parcels and decorative homes distinct.
 const groveColors=['99b635','f3a222','67a249','ffcb24','638f39','e85826','ef7821','477749','fbd735','8ba838'];
 let last,buildings,forest,hills;
 function plan(seed){
  if(seed===last)return;
  last=seed;buildings=[];forest=[];hills=[];
  let state=seed|0;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  const plots=[];
  function reserve(x,y,a,w,h){plots.push([x,y,cos(a),sin(a),w,h])}
  function open(x,y,r){
   if(hypot(x-125,y-34)<36.7+r||hypot(x+70,y+87)<32.5+r||hypot(x-39,y+169)<17+r)return false;
   if(y>125-r&&y<131+r)return false;
   for(const q of plots){
    const u=x-q[0],v=y-q[1],d=q[4],e=q[5];
    if(abs(u)>d+e+r||abs(v)>d+e+r)continue;
    if(max(0,abs(u*q[2]+v*q[3])-d)**2+max(0,abs(v*q[2]-u*q[3])-e)**2<r*r)return false
   }
   return true
  }
  for(const x of [-57,22,56,138])reserve(x,132.75,0,4.2,1.5);
  reserve(39,-89,0,68,55);reserve(39,40,0,15.5,76);reserve(39,104,0,19.1,13);
  for(const p of lots)reserve(...p,5.35,5.35);
  function add(kind,x,y,k,a=0){
   const w=k*(kind===0?9:kind===1?5:6),h=k*(kind===0?8:kind===1?4:6);
   if(!open(x,y,w+.03)||dist(x,y)<h+.7)return;
   const C=cos(a),S=sin(a),r=hypot(w,h);
   // Test both pairs of axes, including the far corners on a bend.
   for(let [u,v,c,s,W,H] of plots){
    const X=x-u,Y=y-v;
    if(abs(X)>r+W+H||abs(Y)>r+W+H)continue;
    const A=abs(c*C+s*S),B=abs(s*C-c*S);
    if(abs(X*C+Y*S)<w+W*A+H*B&&abs(Y*C-X*S)<h+W*B+H*A&&
       abs(X*c+Y*s)<W+w*A+h*B&&abs(Y*c-X*s)<H+w*B+h*A)return
   }
   if(y+(w*abs(S)+h*abs(C))>124.5&&y-(w*abs(S)+h*abs(C))<131.5)return;
   for(let [u,v,R] of [[125,34,36.6],[-70,-87,32.7],[39,-169,17.8]]){
    const X=x-u,Y=y-v;
    if(max(0,abs(X*C+Y*S)-w)**2+max(0,abs(Y*C-X*S)-h)**2<R*R)return
   }
   // Reject a parcel if a road segment touches its padded rectangle.
   for(let route of roads){
    if(x+r<route.L-1||x-r>route.R+1||y+r<route.T-1||y-r>route.B+1)continue;
    let W=w+route.w/2+.3,H=h+route.w/2+.3,lastX,lastY;
    for(let [u,v] of route.ps){
     const X=(u-x)*C+(v-y)*S,Y=(v-y)*C-(u-x)*S;
     if(lastX!==undefined){
      const dx=X-lastX,dy=Y-lastY;
      if(abs(X+lastX)<=2*W+abs(dx)&&abs(Y+lastY)<=2*H+abs(dy)&&
       abs(dx*Y-dy*X)<=H*abs(dx)+W*abs(dy))return
     }
     lastX=X;lastY=Y
    }
   }
   reserve(x,y,a,w,h);
   buildings.push([x,y,k,a,kind,floor(rand()*216)])
  }
  for(const [y,start,end,a] of [[113,-121,14,0],[113,69,178,0],[139,-119,22,PI],[139,56,190,PI],[-15,-122,-54,PI],[-15,67,188,PI]]){
   for(let x=start;x<end;x+=9.4)add(1,x,y,.93,a)
  }
  for(const [x,y,w,h] of [[-84,22,2,2],[-82,-9,2,1],[-85,79,1,2],[70,-3,1,4],[135,-119,3,2],[176,52,1,1],[-121,-89,1,2],[-30,65,3,1],[70,156,6,1]]){
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)add(0,x+18*i,y+17*j,.925,.035*sin(i+2*j))
  }
  for(const line of roads)for(const side of both){
   for(let v=5+rand()*6;v<line.l-5;v+=3.4){
    const [u,f]=line.at(v);
    if(f< -144||f>172||u< -152||u>225||abs(u-39)<14)continue;
    const far=abs(u-39)>143||f>150||f< -115;
    const kind=far&&rand()>(f>148?.78:.43)?2:0,k=(kind===2?.8:.75)+.24*rand();
    const [x,y,a]=line.at(v,side*(line.w*.5+(kind===2?6:8)*k+2.02));
    if(!open(x,y,k*(kind?6:9)+.35)||dist(x,y)<(kind===2?6.65:8.62)*k)continue;
    add(kind,x,y,k,a+(side===1?PI:0))
   }
  }
  // Small tea houses fill short frontages that cannot accommodate a courtyard.
  for(const line of roads.slice(0,-4))for(const side of both)for(let d=7;d<line.l-6;d+=9.8){
   const [x,y,a]=line.at(d,side*(line.w/2+5.36));
   if(x< -126||x>187||y< -137||y>102||abs(x-axis)<18)continue;
   if(rand()<.72)add(1,x,y,.8+rand()*.13,a+(side===1?PI:0))
  }
  for(let i=0;i<2350;i++){
   const x=rand()*715-319,y=rand()*702-356;
   if(y> -188&&y<226&&abs(x-39)<211)continue;
   const r=min(10+rand()*21,dist(x,y)-1);
   if(r<7||!open(x,y,r)||hills.some(p=>hypot(x-p[0],y-p[1])<(r+p[2])*.6))continue;
   hills.push([x,y,r,r*(y< -180?.63+rand():.27+rand()*.29),floor(rand()*330)])
  }
  function plant(x,y,r){
   if(!open(x,y,.88*r)||dist(x,y)<.83*r||abs(y-128)<5+r*1.8)return;
   forest.push([x,y,r,floor(rand()*160)])
  }
  for(const p of roads)for(const side of both)for(let v=2;v<p.l;v+=4+3*rand()){
   const [x,y]=p.at(v,side*(p.w/2+2.25));
   plant(x,y,1.38+rand()*.8)
  }
  for(let j=0;j<6100;j++){
   const x=rand()*650-290,y=rand()*640-322;
   if((abs(x-39)<215&&abs(y)<212)||j%3===0)plant(x,y,1.72+2*rand())
  }
 }
 function tree(m,i,r,hi,avenue=false){
  const col=avenue?['ffb700','ffbf16','f6ad08','fcce28'][i%4]:groveColors[i%10];
  m.disk(r*.18,r*.19,.055,1.05*r,.79*r,'91a341',6);
  if(hi||avenue){
   m.box(0,0,.06,.21*r,.24*r,1.37*r,'845239');
   m.leaf(-.45*r,.14*r,.94*r,.72*r,1.43*r,col,5);
   m.leaf(.5*r,.04*r,1.15*r,.69*r,1.49*r,avenue?'ffe34b':groveColors[(i+3)%10],5);
   m.leaf(0,-.12*r,1.56*r,.91*r,1.55*r,col,6)
  }else m.leaf(0,0,.09,r,2.58*r,col,4)
 }
 function plot(m,i){
  const [x,y,a]=lots[i];
  place(m,x,y,.034,1,a);
  m.box(0,0,.02,10.42,10.41,.028,'e9cb9d');
  if(i%7===4||i===1||i===10){
   m.box(0,-.06,.073,9.84,9.9,.043,'adca54');
   for(const s of both){
    m.box(s*3.42,-.2,.14,2.82,5.71,.23,'729339');
    m.box(s*3.5,4.02,.14,2.18,.76,.37,'b95a3b');
    m.box(s*3.5,4.02,.52,2.32,.84,.075,'f6ab5d')
   }
   m.disk(0,-.4,.146,2.8,2.8,'fff5c4',12);m.disk(0,-.4,.15,2.32,2.32,'3aa89a',12);
   m.disk(.27,-1.25,.168,.63,.42,'aacc53',7);
   for(const s of both){place(m,...move(x,y,a,3.42*s,-1.3),.32);tree(m,i+1+s,1.34,false)}
  }else if(i>=20||i%6===3||i===5||i===8){
   Hutong.shop(m,false,i);
  }else{
   place(m,x,y,.09,.564,a);Hutong.yard(m,false,i)
  }
 }
 const lamps=[];
 for(const s of both)for(let y=-17;y<94;y+=12)lamps.push([axis+s*7.2,y,4.6,2.4]);
 for(let x=-90;x<=181;x+=12){
  if(abs(x-axis)>18)lamps.push([x,117.66,3.6,2.93])
 }
 function promenade(m,hi){
  place(m,axis,0,.07);
  m.box(0,39,0,31.1,113,.01,'cbd568');
  m.box(0,43,.02,17,123,.04,'f9d7a5');
  m.box(0,41,.072,12.6,120,.041,'f5e7c8');
  for(const s of both){
   m.box(5.36*s,40,.116,.35,118,0,'c88549');
   m.box(8.3*s,41,.016,.27,118,.28,'e5c393');
   for(let i=0;i<4;i++)m.box(11.96*s,-5.7+i*27,.009,5.6,22,.2,'86a930')
  }
  // Stone joints, the crossing aligned with the southern palace bridges.
  for(let y=-16;y<99;y+=hi?2:4)m.box(0,y,.117,10.2,.067,0,'d6bb91');
  for(let y=-27;y<=-21;y+=1.07)m.box(0,y,.06,12.48,.47,0,'fff1ce');
  m.box(0,-30.98,.012,18.7,6.27,.041,'fae4bf');
  for(let y of [-7,27,62]){
   m.disk(0,y+12,.124,2.75,2.75,'d5954a',18);
   m.disk(0,y+12,.13,2.5,2.5,'f6db98',18);
   for(let i=0;i<8;i++)m.disk(cos(i*PI/4)*1.36,y+12+sin(i*PI/4)*1.36,.139,.56,.56,'c47341',6);
   m.disk(0,y+12,.145,.81,.81,'de9c43',10)
  }
  for(let i=0;i<36;i++){
   const y=-16+i*2.94,x=(3.51+.83*cos(i*1.75))*(i%4<2?1:-1);
   if(abs(y+6)<2.4||abs(y-28)<2.4||abs(y-63)<2.4)continue;
   const jacket=['a13223','347383','b87c3e','eb5c33','45744d','bb524a'][i%6];
   if(hi)for(const a of both)m.box(x+a*.093,y+a*.08,.2,.116,.161,.54,'343c52');
   m.box(x,y,hi?.63:.21,.408,.265,hi?.58:1.04,jacket);
   m.leaf(x,y,1.17,.261,.48,'f3bd7a',5);m.leaf(x,y,1.39,.269,.34,'432c2c',5)
  }
  m.box(0,106,.025,42.8,22,.044,'e9cc9a');
  m.disk(0,102,.085,21.38,15.91,'f7dfa9',38);
  m.disk(0,102,.099,19.5,13.6,'d5ad7c',38);
  m.disk(0,102,.102,18.95,13.03,'fce8be',38);
  for(const s of both)for(let j=0;j<16;j++){
   place(m,axis+s*(12.4+.29*cos(j)),-14+j*6.18,.25,1,j*2);
   tree(m,j,2.38+(j%3)*.23,hi,true)
  }
  for(let [x,y,z] of lamps){
   place(m,x,y,.2);
   m.box(0,0,0,.18,.18,z+.45,'6b422b');
   m.box(0,0,.03,.52,.51,.64,'95887d');
   const side=x<axis?1:-1;
   m.box(.47*side,0,z+.4,1.31,.21,.13,'844022');
   m.leaf(side*.85,0,z-1,.64,1.41,'ef291b',7);
   m.box(.85*side,0,z-1.33,.17,.18,.52,'f4ac14')
  }
  for(const y of [-6,28,63]){
   place(m,axis,y,.19);ImperialGates.arch(m,hi)
  }
 }
 function lake(m,hi){
  // Jade water, a bridge to the island and a miniature white dagoba.
  const x=-70,y=-87;
  place(m,x,y);
  const n=hi?52:30;
  for(const [r,c,z] of [[30.3,'f4d8ab',.04],[29.2,'95b643',.053],[26.8,'e1c8a8',.063],[26,'62d7bf',.08],[24,'37b6ad',.092],[21,'29a39f',.099]])m.disk(0,0,z,r,r*1.07,c,n);
  for(let i=0;i<43;i++){
   const a=i*4.63,r=12+12*abs(sin(i*7));
   m.box(cos(a)*r,sin(a)*r,.126,.79+(i%5)*.28,.126,0,'7fe3c5')
  }
  m.disk(0,-6,.113,12.9,11.6,'e7c28e',22);m.disk(0,-6,.121,12.2,10.9,'9cbd50',22);
  for(let j=0;j<17;j++){
   const h=.16+1.9*sin(PI*j/16);
   m.box(0,4.98+j*1.63,h,4.48,1.67,.33,'f6eee1');
   for(const s of both)m.box(s*2.01,4.98+j*1.63,h+.32,.34,1.73,.86,'e3d3b7')
  }
  for(let j=0;j<30;j++){
   const a=.18+j*PI/15;
   if(abs(cos(a))<.16&&sin(a)>0)continue;
   m.leaf(cos(a)*28.1,sin(a)*29.8,.16,2.13,3+3*abs(cos(j*3.3)),groveColors[(j+4)%10],5)
  }
  for(const s of both)for(let i=0;i<4;i++)m.leaf(s*(7.4+.83*cos(i)),i*3.25-12,.24,2.3,4.76+i*.74,groveColors[(i+2)%9],6);
  for(let i=0;i<3;i++){
   const u=i===2?-17:16,f=i===1?8:i===2?0:-8;
   m.disk(u,f,.172,1.53,2.73,'963f23',10);
   m.box(u,f,.17,2.43,3.16,.35,'e49940');
   for(const s of both)for(const l of both)m.box(u+s*.94,f+l*1.29,.53,.114,.114,1.39,'a1321f');
   m.box(u,f,1.89,2.83,3.76,.22,'d4492a');
   m.box(u,f,2.11,1.82,3.29,.23,'ffc348')
  }
  const rings=[[5.62,.13],[5.62,1.27],[4.73,1.27],[4.73,2.14],[3.8,2.14],[3.6,3.29],[4.23,5.66],[3.73,7.48],[2.2,8.86],[1.8,9.44],[1.3,13.29],[2.4,13.31],[2.4,13.79],[.24,14.68],[.15,16.36]];
  for(let i=1;i<rings.length;i++)for(let j=0;j<14;j++){
   const p=(q,a)=>[q[0]*cos(a*PI/7),-6+q[0]*sin(a*PI/7),q[1]];
   let a=rings[i-1],b=rings[i];
   m.f(i<11?'fff3d9':'f2a52e',.9+.14*sin((j+.5)*PI/7),p(a,j),p(a,j+1),p(b,j+1),p(b,j))
  }
  m.leaf(0,-6,15.81,.59,.97,'ffba26',8)
 }
 function summit(m,hi){
  place(m,39,-169,.06);
  m.box(0,10,.01,10.92,30,.047,'f2e1bd');
  hill(m,3,17,7);
  for(let i=0;i<11;i++)m.box(0,5.5+i,-.05,4.98,1.1,6.82-.62*i,'e7cba2');
  m.disk(0,0,6.3,7,7,'b9ca6a',14);
  place(m,39,-169,6.28,.73);RiverCivic.pavilion(m,hi)
 }
 function layers(seed,box){
  plan(seed);
  const {u=0,v=0,w=64,h=65,k=4,quality=false,edge}=box;
  const see=(x,y,r=0)=>abs(x-u)<=w+r&&abs(y-v)<=h+r;
  const close=(x,y,r=0)=>quality||k>7&&see(x,y,r+1);
  let parts={},m=new Mini.Mesh();
  const save=name=>{if(m.data.length)parts[name]=m.seal();m=new Mini.Mesh()};
  place(m,0,0);
  m.box(0,0,0,1620,1620,0,'c4cf68');
  for(const [x,y,r,h,i] of hills)if(see(x,y,r+h)&&(!edge||edge(x,y,r))){
   place(m,x,y,0,1,i);hill(m,i,r,h)
  }
  save('燕山秋色');
  pave(m,{u,v,w,h},see);
  save('东西长街与二环路');
  if(abs(v-128)<h+5){
   place(m,0,128,.132);
   m.box(0,0,0,1120,7,.015,'e8b683');
   for(const y of [-1.68,1.68]){
    for(const s of both)m.box(0,y+s*1.065,.023,1120,.136,.027,'644a3b')
   }
   for(const x of [-57,22,56,138]){
    if(!see(x,128,7))continue;
    place(m,x,132.75,.05);
    m.box(0,0,.02,8.03,2.23,.19,'f4d6a6');
    for(const s of both)m.box(3.1*s,.68,.19,.19,.23,2.95,'00665e');
    m.box(0,.6,.57,4.7,.55,.19,'cc5930');
    m.box(0,.68,2.93,7.5,.24,.44,'ffc05a');
    for(const s of both)m.f('238379',s>0?1.18:.91,[-3.95,s*1.33,3.06],[3.95,s*1.33,3.06],[3.95,0,3.74],[-3.95,0,3.74]);
    m.box(0,0,3.74,8.02,.114,.11,'ffbf37');
    for(const s of both){
     m.box(s*1.8,-.46,.22,.43,.32,1.15,s>0?'40336a':'b83b21');
     m.leaf(s*1.8,-.46,1.27,.29,.62,'efa371',5)
    }
   }
   save('铛铛车轨道')
  }
  if(see(39,33,94)){promenade(m,close(39,28,72));save('御道牌楼与银杏')}
  if(see(39,-89,71)){place(m,39,-89,.061);Palace.build(m,close(39,-89,67));save('紫禁城与护城河')}
  if(see(39,-169,29)){summit(m,close(39,-169,18));save('景山')}
  if(see(-70,-87,37)){lake(m,close(-70,-87,31));save('北海白塔')}
  if(see(125,34,39)){place(m,125,34,.062);ImperialGates.temple(m,close(125,34,36));save('天坛祈年殿')}
  if(see(39,103,24)){place(m,39,103,.18);ImperialGates.gate(m,close(39,103,19));save('正阳门')}
  for(const [type,name] of ['胡同四合院','前门商号','城外住宅区'].entries()){
   for(const [x,y,mul,a,tag,i] of buildings){
    if(tag!==type||!see(x,y,type===2?30:13)||(edge&&!edge(x,y,mul*[12,6.6,7.6][tag])))continue;
    place(m,x,y,.069,mul,a);
    if(tag===2)JinliHomes.tower(m,i,close(x,y));
    else if(tag===1)Hutong.shop(m,close(x,y),i);
    else Hutong.yard(m,close(x,y),i)
   }
   save(name)
  }
  for(const [x,y,r,i] of forest)if(see(x,y,3.1*r)&&(!edge||edge(x,y,r))){
   place(m,x,y,.01,1,i*1.53);tree(m,i,r,close(x,y)&&!box.plainTrees)
  }
  save('行道树与彩林');
  return parts
 }
 function traffic(t,box,vehicle,cars,quality=false){
  const {u=0,v=0,w=128,h=128,k=4}=box||{},m=new Mini.Mesh();
  const inside=(x,y,r=7)=>abs(x-u)<w+r&&abs(y-v)<h+r;
  carsOnRoads(m,t,{u,v,w,h,k},vehicle,cars,quality,inside);
  for(let s of both)for(let i=0;i<6;i++){
   const x=39+s*((t*6.7+i*162+(s===1?15:80))%972-486),y=128+s*1.68;
   if(!inside(x,y))continue;
   place(m,x,y,.185,1,s<0?PI:0);
   Hutong.tram(m,k>5||quality)
  }
  return m.seal()
 }
 function district(seed,x,y,r){
  return join(Object.values(layers(seed,{u:x*cos(yaw)-y*sin(yaw),v:x*sin(yaw)+y*cos(yaw),w:r,h:r,k:2})))
 }
 return {world,join,sites,plot,district,layers,traffic,lights:lamps.map(([x,y,z,r])=>[...world(x,y),z,r])}
})();
