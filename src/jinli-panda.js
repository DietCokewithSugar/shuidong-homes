// Chengdu panda valley. All vertices are local to the caller's map frame.
// Paths follow the same sections for their deck, railings and trestles.
const PandaPark=(()=>{
 const {sin,cos,PI,hypot,sqrt,max,min}=Math,turn=2*PI;
 const ivory='fff5dd',ink='28303c',wood='aa5734',lime='bad740';
 const lift=([x,y,z],h)=>[x,y,z+h];
 function oval(m,p,tone,n,l=1){
  for(let j=0;j<n;j++){
   const a=turn*j/n,b=a+turn/n;
   m.f(tone,l,p(0,0),p(cos(a),sin(a)),p(cos(b),sin(b)))
  }
 }
 // Lathe a faceted ellipsoid through the supplied local transformation.
 function round(m,p,c,n,h,start=-PI/2){
  const V=(a,r)=>p(cos(r)*sin(a),cos(r)*cos(a),sin(r));
  for(let j=0;j<h;j++){
   const b=start+(PI/2-start)*j/h,d=b+(PI/2-start)/h;
   for(let i=0;i<n;i++){
    const a=i*turn/n,t=a+turn/n;
    const l=.888+.148*sin((b+d)*.5)-.101*sin((a+t)*.5)*cos((b+d)*.5);
    if(j===0&&start<0)m.f(c,l,V(a,b),V(t,d),V(a,d));
    else if(j===h-1)m.f(c,l,V(a,b),V(t,b),V(a,d));
    else m.f(c,l,V(a,b),V(t,b),V(t,d),V(a,d))
   }
  }
 }
 function bear(m,x,y,z,k,a,hi,t=null){
  const p=(u,v,w)=>[x+k*(u*cos(a)-v*sin(a)),y+k*(u*sin(a)+v*cos(a)),z+k*w];
  // The shoulder and elbow lift with a short bite. Both eye patches and ears
  // share the skull transform to keep the silhouette intact at every angle.
  const clk=t==null?0:t*(x<0?1:1.13)+(x<0?0:1.42);
  const bite=Math.max(0,sin(clk*1.62))**2,chew=bite*(.86+.14*sin(6*clk));
  const tilt=.62-.245*chew,turn=.085*sin(clk*.68);
  const pose=(u,v,w)=>{
   const d=v*cos(tilt)-w*sin(tilt);
   return p(u*cos(turn)-d*sin(turn),u*sin(turn)+d*cos(turn)+.31,4.37+v*sin(tilt)+w*cos(tilt)-.155*chew)
  };
  const twig=(u,v,w)=>p(u,v+.19*chew,w+.835*chew);
  const ball=(frame,x,y,z,u,v,w,c,n=6,h=3)=>round(m,(i,j,l)=>frame(x+i*u,y+j*v,z+l*w),c,n+(hi?2:0),h+(hi?1:0));
  m.disk(x+.17,y+.26,z+.018,k*2.95,k*2.28,'658739',9);
  ball(p,0,-.27,1.86,2.39,1.94,1.88,ink,8,4);
  ball(p,0,.94,1.81,1.84,1.15,1.53,ivory);
  for(let s of [-1,1]){
   ball(p,s*1.78,1.27,.81,.94,1.19,.83,ink);
   ball(p,s*(1.83-.11*chew),1.27+.39*chew,2.38+.63*chew,.83,.86,.93,ink);
   ball(pose,s*1.49,-.25,1.25,.71,.54,.76,ink);
  }
  ball(pose,0,0,0,2.32,1.84,1.87,ivory,hi?10:8,hi?6:5);
  for(let s of [-1,1]){
   const spot=(u,v,q=.019)=>{
    const i=s*(.89+.425*u-.27*v),j=.07+.19*u+.536*v;
    return pose(i,1.84*sqrt(max(0,1-(i/2.32)**2-(j/1.87)**2))+q,j)
   };
   oval(m,spot,ink,hi?12:7);
   oval(m,(u,v)=>spot(-.15+u*.231,.23+v*.179,.066),'ffffff',hi?7:4);
   if(hi){
    oval(m,(u,v)=>pose(s*(1.54+.4*u),.295,1.34+.415*v),'4d4141',8);
    oval(m,(u,v)=>p(s*(1.78+.44*u),2.28,.76+.38*v),'51454b',8)
   }
  }
  oval(m,(u,v)=>pose(u*.247*(.91+.38*v),1.882,-.247+v*.16),ink,8);
  if(hi){
   for(let s of [-1,1])m.f('683e33',1,pose(0,1.846,-.39),pose(.105*s,1.83,-.51),pose(.315*s,1.82,-.41),pose(.117*s,1.875,-.427));
   m.f('5c9233',1,twig(-2.99,2.09,1.82),twig(-2.97,2.15,2),twig(2.26,2.15,2.72),twig(2.23,2.09,2.53));
   for(let j=0;j<5;j++)m.f(j%2?'81bf30':'537d1e',1,twig(-2.4,2.15,2),twig(-2.45,2.13,2.23),twig(-3.38+.11*j,2.12,.92+.61*j))
  }
 }
 function grove(m,x,y,z,i,k,hi){
  const h=k*(6.47+.86*sin(i*1.32)),cols=['65a81e','8ac121','b4d332','75a633'];
  if(hi)m.disk(x,y,z+.008,k*1.3,k*1.04,'50943e',5);
  const count=3;
  for(let j=0;j<count;j++){
   const a=i*3.1+j*2.36,s=sin(a),c=cos(a),r=j?k*.62:0;
   const u=x+c*r,v=y+s*r,H=j?h*(.73+.15*cos(a*2)):h,w=hi?.115*k:.183*k;
   const f=(q,d,t)=>[u+w*q+t*c*k*.32,v+w*d+t*s*k*.32,z+H*t];
   m.f(j%2?'65932a':'b8d533',1,f(-1,0,0),f(1,0,0),f(1,0,.97),f(-1,0,.97));
   if(hi){
    m.f('669527',1,f(0,1,0),f(0,-1,0),f(0,-1,.96),f(0,1,.96));
    for(let t of [.33,.58])m.f('d9da50',1,f(-1.1,1,t),f(1.1,1,t),f(1.1,1,t+.012),f(-1.1,1,t+.012));
   }
   if(!hi&&j===0)m.f('6a9f29',.97,f(-1,0,.92),f(1,0,.94),f(0,0,1.034));
   const n=hi?6:4;
   for(let j=0;j<n;j++){
    const b=a+turn*j/n,R=k*(1.16+.27*sin(5*b));
    const V=(o,r,t)=>[u+k*c*.32+cos(b+o)*r*R,v+k*s*.32+sin(b+o)*r*R,z+t*H];
    if(hi)m.f(cols[(i+j)%4],1.05,V(0,0,1),V(-.48,.64,.944),V(0,1.21,.63+.14*sin(j)),V(.48,.64,.944));
    else m.f(cols[(i+j)%4],1.09,V(-1.22,.38,.975),V(.82,.48,.991),V(-.16,1.21,.72+.125*sin(j)));
    if(hi)m.f(lime,.97,V(0,0,.99),V(.03,.42,1.072),V(.6,.88,1.035))
   }
  }
 }
 function hall(m,hi){
  const n=hi?36:22,h=hi?11:7;
  const shell=(u,v,w)=>[14*u,-6+12.65*v,.32+13.62*w];
  const front=(x,z,o=0)=>[x,-6+12.65*sqrt(max(0,1-(x/14)**2-((z-.32)/13.62)**2))+o,z];
  m.disk(0,-6,.28,14.68,13.22,'d1b18a',n);
  round(m,shell,'fff8ec',n,h,0);
  if(hi){
   // Fine cream joints follow the true polygon edges on the tiled shell.
   const corner=(a,t)=>shell(1.003*cos(t)*sin(a),1.003*cos(t)*cos(a),1.003*sin(t));
   for(let j=0;j<h;j++)for(let i=0;i<n;i++){
    const a=i*turn/n,b=a+turn/n,d=PI/(2*h),t=j*d;
    if(j)m.f('e1d4bf',1,corner(a,t-.0027),corner(b,t-.0027),corner(b,t+.0027),corner(a,t+.0027));
    m.f('e6d8c2',1,corner(a-.0038,t),corner(a+.0038,t),corner(a+.0038,t+d),j===h-1?undefined:corner(a-.0038,t+d))
   }
  }
  for(let s of [-1,1]){
   round(m,(u,v,w)=>[s*(8.94+3.78*u),-8.68+1.65*v-.52*w,10.82+3.9*w],ink,hi?16:9,hi?8:4);
   if(hi)round(m,(u,v,w)=>[s*(9.08+2.74*u),-8.68+1.02+.739*v-.39*w,10.88+2.82*w],'45424a',12,4);
   const eye=(x,z,o=hi?.34:.64)=>front(s*(5.62+2.59*x-1.56*z),9.17+1.21*x+2.18*z,o);
   // Subdivide the patches to avoid chords disappearing into the dome.
   const k=hi?22:12,steps=hi?3:2;
   for(let i=0;i<k;i++){
    const E=(t,r)=>eye(cos(t*turn/k)*r/steps,sin(t*turn/k)*r/steps);
    for(let j=1;j<=steps;j++)m.f(ink,.9+.13*sin(i*turn/k),E(i,j),E(i+1,j),E(i+1,j-1),j>1?E(i,j-1):undefined)
   }
  }
  oval(m,(u,v)=>front(1.22*u*(1+.34*v),8.57+.61*v,.14),ink,14);
  if(hi)oval(m,(u,v)=>front(.42*u-.15,8.83+.072*v,.22),'7e8588',8);
  // Recessed glazing, radial timber arch and amber double doors.
  const q=hi?24:12;
  for(let i=0;i<q;i++){
   const a=PI*i/q,b=a+PI/q;
   const arch=(t,x,z,y)=>[x*cos(t),y,.3+z*sin(t)];
   m.f(i%3?'498184':'578b8e',1,[0,6.77,.3],arch(a,6.03,5.93,6.77),arch(b,6.03,5.93,6.77));
   m.f('995035',1,arch(a,6.04,5.93,6.86),arch(b,6.04,5.93,6.86),arch(b,6.54,6.39,6.86),arch(a,6.54,6.39,6.86));
   m.f('e2ad62',.93,arch(a,6.54,6.39,6.86),arch(b,6.54,6.39,6.86),arch(b,6.54,6.39,3.79),arch(a,6.54,6.39,3.79))
  }
  for(let i=-3;i<=3;i++)m.box(i*1.58,6.84,.32,.19,.18,6.02*sqrt(1-(i/3.88)**2),wood);
  m.box(0,6.86,3.05,10.68,.23,.22,'c47136');
  m.box(0,6.92,.25,3.67,.22,2.92,'e9a851');
  m.box(0,7.07,.28,3.18,.15,2.53,'347380');
  m.box(0,7.18,.23,.14,.15,2.66,'ca7d37');
  for(const side of [-1,1]){
   const u=7.9*side;
   m.box(u,8.9,.24,.19,.19,2.82,'6b4524');
   m.leaf(u,8.9,2.29,.64,1.19,'e8401c',hi?7:4);
   if(hi){
    m.box(u,8.9,3.42,.66,.66,.13,'f5bf47');
    m.box(u,8.9,2.23,.51,.54,.15,'a45127');
    m.box(u,8.9,1.99,.12,.16,.32,'e45326')
   }
  }
  for(let s of [-1,1])m.box(.27*s,7.18,1.27,.1,.11,.46,'ffe497');
  for(let j=0;j<3;j++)m.box(0,7.55+j*.68,.092,15.31+j*.95,.7,.27-.072*j,'ffe9c2')
 }
 function curves(pts,step){
  const out=[];
  for(let j=1;j<pts.length;j++){
   const p=pts[j-2]||pts[0],a=pts[j-1],b=pts[j],q=pts[j+1]||b;
   for(let i=0;i<step;i++){
    const t=i/step;
    out.push(a.map((v,k)=>v+.5*t*(b[k]-p[k]+t*(2*p[k]-5*v+4*b[k]-q[k]+t*(3*(v-b[k])+q[k]-p[k])))))
   }
  }
  return out.concat([pts.at(-1)])
 }
 function trail(m,pts,hi,railed=true){
  const path=curves(pts,hi?6:4),N=path.length-1;
  const point=(j,w,dz=0)=>{
   const a=path[max(0,j-1)],b=path[min(N,j+1)],p=path[j];
   const dx=b[0]-a[0],dy=b[1]-a[1],k=w/hypot(dx,dy);
   return [p[0]+dy*k,p[1]-dx*k,p[2]+dz]
  };
  const edge=railed?1.67:2.42;
  for(let i=0;i<N;i++){
   const [x,y,z]=path[i];
   const wide=(tone,a,b,u,v)=>m.f(tone,1,point(i,a,u),point(i,b,v),point(i+1,b,v),point(i+1,a,u));
   wide(railed?(i%3?'f3bb79':'f4c884'):'f8d7a1',-edge,edge,0,0);
   if(!railed||max(z,path[i+1][2])<.42)continue;
   if(hi){
    const a=point(i,-edge,.013),b=point(i,edge,.013);
    m.stripe(a[0],a[1],b[0],b[1],a[2],.07,'cb8652')
   }
   for(let s of [-1,1]){
    const r=s*edge;
    wide('a95b32',r,r,-min(.48,z-.088,path[i+1][2]-.088),.02);
    if(z>.32||path[i+1][2]>.32){
     wide('bb522c',r,r,.99,1.2);
     wide('ffdf89',r,r-s*.17,1.2,1.2);
     if(hi)wide('d68942',r,r,.47,.59);
     const a=point(i,r);
     if(hi||i%2===0){
      const A=[a[0]-.097,a[1]-.086,z],B=[a[0]+.097,a[1]+.086,z];
      m.f(wood,1,A,B,lift(B,1.22),lift(A,1.22));
      if(hi){
       m.f('7d4524',1,[A[0],B[1],z],[B[0],A[1],z],[B[0],A[1],z+1.24],[A[0],B[1],z+1.24]);
       m.box(a[0],a[1],z+1.256,.36,.36,0,'ffe7b1')
      }
     }
    }
   }
   if(z>.47&&i%(hi?4:3)===0){
    m.box(x,y,.07,.92,.92,z-.32,'814731');
    if(hi&&z>.92)m.box(x,y,z-.83,1.52,1.52,.45,'b27848')
   }
  }
 }
 function pagoda(m,hi){
  const x=38,y=-22;
  for(let j=0;j<8;j++){
   const V=(i,r,z)=>[x+r*cos(turn*i/8),y+r*sin(turn*i/8),z];
   const band=(r,h,R,H,c)=>m.f(c,.91+.12*sin(j*turn/8),V(j,r,h),V(j+1,r,h),V(j+1,R,H),V(j,R,H));
   const [a,b]=V(j,5,0);
   m.box(a,b,.07,.61,.61,7,'794632');
   m.box(a,b,7,.5,.5,4.6,'ae4121');
   if(hi)m.box(a,b,11.17,.98,.98,.64,'e79346');
   band(6.08,6.54,6.08,7,'ac4626');
   m.f('e8af6b',1,V(j,6.08,7),V(j+1,6.08,7),[x,y,7]);
   if(j!==1&&j!==2&&j!==3&&j!==4){
    band(5.74,7.7,5.74,7.91,'c4512d');
    m.box(...V(j,5.74,7),.24,.24,.97,'a74528')
   }
   band(6.88,11.43,6.88,11.81,'71362a');
   band(6.88,11.81,3.78,12.54,'cb5633');
   m.f('de6939',.91+.12*sin(j*turn/8),V(j,3.78,12.54),V(j+1,3.78,12.54),[x,y,15.09]);
   if(hi){
    const E=(w,r,z)=>[x+r*cos(turn*j/8)-w*sin(turn*j/8),y+r*sin(turn*j/8)+w*cos(turn*j/8),z];
    m.f('ffc074',1,E(-.135,6.92,11.96),E(.135,6.92,11.96),E(.105,3.74,12.63),E(-.105,3.74,12.63));
    m.f('ffb05b',1,E(-.105,3.74,12.63),E(.105,3.74,12.63),[x,y,15.13]);
   }
  }
  m.box(x,y,14.72,.46,.46,1.06,'f5a531');
  m.leaf(x,y,15.46,.45,.83,'ffd468',6)
 }
 function build(m,hi,animate=false){
  const lawn=(x,y,z,r,d,c,n=18)=>m.disk(x,y,z,r,d,c,n);
  lawn(0,-5,.083,45,27,'81ba45',32);
  lawn(-18,9,.092,25,22,'84bb3c',22);
  lawn(21,7,.093,24,20,'88b941',24);
  for(let [x,y,r] of [[-20,14,14],[27,6,12]]){
   lawn(x,y,.122,r,r*.718,'b6d455');
   lawn(x+1,y-1,.128,r*.76,r*.52,'9dcb44');
   lawn(x-.88,y+1,.137,r*.54,r*.42,'bed853')
  }
  lawn(0,-4,.15,18,17,'f4d6a3',28);
  m.box(0,4,.08,25.3,14.5,.133,'f7daa1');
  lawn(.24,11.65,.331,5.03,2.3,'ffd698');
  for(let s of [-1,1]){
   lawn(s*10.61,5.49,.239,2.04,2.49,'ffedbd',11);
   lawn(s*10.61,5.49,.277,1.88,2.3,'88ac37',11);
   if(hi)for(let j=0;j<5;j++)m.leaf(s*(10.61+1.31*sin(j*1.07)),5.49+1.83*cos(j*1.07),.254,.651,1.17,j%2?'fb8a86':'aab923',4)
  }
  lawn(.24,11.65,.338,4.37,1.73,'f7c382');
  trail(m,[[0,6,.22],[.12,13,.24],[2.54,22,.22],[0,29,.21],[0,33.6,.22]],hi,false);
  trail(m,[[0,12,.25],[-9,12,.27],[-14,5,1.25],[-25,4,2.46],[-34,10,2.32],[-33,19,1.21],[-24,25,.86],[-14,24,.52],[-9,19,.28],[-9,12,.27]],hi);
  trail(m,[[1,12,.27],[12,11,.29],[19,16,1.02],[31,17,1.37],[40,11,2.48],[42,2,3.83],[38,-8,5.41],[38,-22,7],[29,-25,6.4],[20,-19,5.81],[23,-11,5.11],[28,-6,4.08],[24,-2,3.26],[16,2,2.02],[12,11,.29]],hi);
  pagoda(m,hi);
  hall(m,hi);
  if(!animate)feed(m,null,hi);
  const bunches=[
   [-41,-21,4,1.33],[-31,-26,4,1.65],[-18,-26,4,1.58],[-4,-27,4,1.46],[8,-26,4,1.32],
   [-42,-8,4,1.38],[-32,-13,5,1.49],[-22,-10,5,1.32],[-38,1,4,1.2],[-16,-3,2,.75],
   [13,-18,3,1.07],[34,-13,2,.85],[45,-8,2,1.04],[31,-4,2,.73],
   [-39,14,3,1.15],[-26.5,13,2,.87],[33,6,3,.76],[12,21,3,.92],[-37,26,3,1.09],
   [-19,30,2,1],[22,28,3,1.02],[38,22,4,1.33]
  ];
  for(let [j,[x,y,n,k]] of bunches.entries()){
   lawn(x,y,.155,n*1.04*k,2.55*k,'699932',7);
   if(j<13||j===14||j>16){
    m.leaf(x,y,.081,2.74*k,3.21*k,j%3?'377c38':'4f8f36',4);
    if(hi){
     m.leaf(x-k,y+k,.082,1.96*k,2.34*k,'579935',4);
     m.leaf(x+2*k,y+.65*k,.082,1.76*k,1.94*k,'9fbf3e',4);
    }
   }
   for(let i=0;i<n;i++){
    const a=turn*i/n+j,s=k*(.99+.16*cos(j*4+i));
    grove(m,x+cos(a)*n*.64*k,y+sin(a)*2.08*k,.164,j*7+i,s,hi&&i<2)
   }
  }
  if(hi){
   for(const [x,y,h] of [[-25,-15,1.52],[-12,-25,1.1],[28,-16,1.54],[-36,-5,1.4]])
    grove(m,x,y,.16,11,h,true)
  }
  for(let [i,[x,y]] of [[-28,-5],[-38,8],[-30,24],[-12,29],[7,24],[20,22],[39,16],[17,-11],[30,-29],[10,5],[-10,5],[31,-13]].entries()){
   m.leaf(x,y,.163,2.38,4.17,i%4===0?'ec85a2':'589634',5);
   if(hi){
    m.leaf(x+1.22,y+.67,.19,1.59,2.9,i%4===0?'ffb7b2':'70b138',6);
    m.leaf(x-1.56,y+.83,.19,1.28,1.94,i%4===0?'e65f73':'a4c62e',5)
   }
  }
  if(hi){
   for(let [j,[x,y]] of [[-6,17],[8,15],[11,29],[-21,-4],[33,-17],[-8,28],[30,-13],[-40,6],[14,-7],[30,22],[15,-26],[-18,29]].entries()){
    const tone=j%4===2?'f58075':j%3===2?'f4ba3b':'528c26';
    m.disk(x,y,.186,2.21,1.44,'93ad42',6);
    m.leaf(x,y,.18,1.28,2.74,tone,4);
    m.leaf(x+1.19,y+.23,.183,1.11,1.77,'6ba539',4);
    m.leaf(x-1.46,y+.19,.181,1.1,1.42,j%2?'91bb33':'d6d435',4)
   }
  }
  for(let [i,[x,y]] of [[-29,18],[-25,20],[-14,16],[-18,8],[21,9],[30,10],[33,1],[19,-7]].entries()){
   const r=.72+.48*cos(i*2);
   m.leaf(x,y,.16,r,r*1.23,'b5aa89',5);
   if(hi){
    m.leaf(x+.64,y+.71,.071,.73,.75,'cdc3ac',5);
    for(let j=-1;j<=1;j++)m.leaf(x+1.26,y+j*.53,.146,.37,.52,j%2?'ffe36e':'fffce6',4)
   }
  }
 }
 function feed(m,t,hi=true){
  bear(m,-20.7,13.57,.156,1.47,-.27,hi,t);
  bear(m,26.1,5.52,.164,1.42,.414,hi,t)
 }
 function panda(m,detail){bear(m,0,0,.089,1,0,detail)}
 function bamboo(m,i,detail){grove(m,0,0,.08,Math.abs(i|0),.91,detail)}
 return {build,feed,panda,bamboo}
})();
