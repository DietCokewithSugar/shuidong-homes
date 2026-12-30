// Static meshes in local, z-up coordinates. Their placement, map seed and
// culling belong to the street plan. The front of a building faces local +y.
const RiverCivic=(()=>{
 const {sin,cos,PI}=Math;
 const ivory='fff2d4',stone='e1c29b',red='ba4229',gold='f2b347',glass='437d91';
 const turn=(i,x,y,z)=>[[x,y,z],[-y,x,z],[-x,-y,z],[y,-x,z]][i];
 function shrub(m,x,y,r,i){
  m.disk(x+.18,y+.21,.143,r*1.15,r*.86,'799b51',6);
  m.leaf(x,y,.13,r,2.06*r,['549d4c','77b73e','adc83c','338c61'][i%4],5)
 }
 // A square hip roof with a quadratic tile slope, a lifted eave at each
 // corner, triangular ridge caps, and a dark timber fascia.
 function canopy(m,z,r,top,h,detail){
  const n=detail?6:4,rows=detail?3:2;
  for(let k=0;k<4;k++){
   const light=[1.05,1.12,.91,.85][k];
   const point=(u,v,dz=0)=>{
    const a=r*(1-v)+top*v;
    return turn(k,u*a,a,z+h*v*(.4+.6*v)+.82*(1-v)**2*u**4+dz)
   };
   for(let i=0;i<n;i++){
    const u=i*2/n-1,t=(i+1)*2/n-1;
    for(let j=0;j<rows;j++){
     const v=j/rows,w=(j+1)/rows;
     m.f(j%2?'37586a':'355364',light,point(u,v),point(t,v),point(t,w),point(u,w));
     if(detail&&i%2)m.f('64808a',light,point(u,v,.016),point(u+.021,v,.016),point(u+.021,w,.016),point(u,w,.016))
    }
    m.f('232e3c',light,point(u,0),point(t,0),point(t,0,-.28),point(u,0,-.28));
    if(detail)m.f('d89c4b',light,point(u,0,-.19),point(t,0,-.19),point(t,0,-.27),point(u,0,-.27))
   }
   for(let j=0;j<rows;j++){
    const a=j/rows,b=(j+1)/rows;
    m.f('68828c',light,point(1,a,.045),point(.95,a,.045),point(.95,b,.045),point(1,b,.045))
   }
   if(detail){
    const c=point(1,0,.02);
    m.f(gold,.9,c,point(.87,0,.06),turn(k,r+.18,r+.18,z+1.25));
    m.f('576979',1,c,turn(k,r+.18,r+.18,z+1.25),turn(k,r-.54,r-.54,z+.72))
   }
  }
 }
 function pavilion(m,detail){
  const b=m.box.bind(m);
  b(0,0,.025,15.7,14.36,.13,'f3dbb7');
  for(const sign of [-1,1]){
   b(7*sign,5.28,.17,1.44,2.48,.53,'bb8751');
   b(7*sign,5.28,.7,1.48,2.5,.11,'f9edcb');
   b(7*sign,5.28,.81,.36,.42,2,'6d4a34');
   for(let j=-1;j<2;j++)m.leaf(sign*(7+.48*j),5.28-.91*j,1.95-.54*Math.abs(j),1.58,2.67,j?'e8787d':'ffb3a2',7);
   b(5.56*sign,6.7,.17,.15,.15,3.24,'72362e');
   b(5.56*sign,6.7,3.41,.69,.69,.18,'524538');
   m.leaf(5.56*sign,6.7,2.47,.39,.97,'ee552c',6)
  }
  b(0,0,.155,12.1,10.8,.69,'c69770');
  b(0,0,.845,12.38,11.06,.18,ivory);
  const stairs=detail?6:3;
  for(let i=0;i<stairs;i++)b(0,6.86-(i+.5)*1.53/stairs,.15,4.82,1.56/stairs,(i+1)*.86/stairs,'ebcea3');
  for(let level=0;level<2;level++){
   const z=level?6.43:1.02,r=level?3.27:4.64,t=level?2.86:3.99,h=level?3.18:3.9;
   if(level)b(0,0,z-.2,8.2,8.2,.27,'a8432e');
   b(0,0,z,t*2,t*2,h,'983c2a');
   for(let k=0;k<4;k++){
    const face=(d,x,w,base,height,col)=>{
     const a=x-w/2,c=x+w/2,p=(s,h)=>turn(k,s,d,z+h);
     m.f(col,[1,.93,.87,.89][k],p(a,base),p(c,base),p(c,base+height),p(a,base+height))
    };
    // Open arcade, lattice doors and red lacquered posts.
    for(let i=-1;i<=1;i++){
     const center=i*t*.63,w=t*.49;
     if(detail)face(t+.01,center,w,.19,h-.65,'633933');
     face(t+.02,center,w*.86,.89,h-1.62,glass);
     if(detail){
      for(let j=-1;j<=1;j++)face(t+.034,center+j*w*.22,.071,.86,h-1.51,'c77345');
      face(t+.04,center,w,.91,.09,gold)
     }
     const [x,y]=turn(k,r*(i*2-1)/3,r,z);
     for(const side of [-1,1]){
      const v=side*.195;
      m.f(red,.96,[x-.195,y+v,z],[x+.195,y+v,z],[x+.195,y+v,z+h],[x-.195,y+v,z+h]);
      m.f(red,.84,[x+v,y-.195,z],[x+v,y+.195,z],[x+v,y+.195,z+h],[x+v,y-.195,z+h])
     }
     if(detail){
      face(r+.22,r*(i*2-1)/3,.58,0,.24,ivory);
      face(r+.22,r*(i*2-1)/3,.68,h-.86,.28,gold)
     }
    }
    face(r+.19,0,2*r+.38,h-.56,.45,red);
    face(r+.2,0,2*r+.38,h-.25,.084,gold);
    if(level||detail)for(let j=-1;j<=1;j++){
     if(!level&&j===0)continue;
     face(r+.27,j*r*.67,.68*r,.63,.13,'ec6331');
     face(r+.27,j*r*.67,.68*r,.19,.15,'d45329');
     if(detail)for(let f=-1;f<=1;f++)face(r+.28,(j*.67+f*.166)*r,.1,.31,.36,'d45329')
    }
    if(detail){
     const [x,y]=turn(k,r+.19,r+.19,z);
     m.leaf(x,y,z+h-1.25,.37,.95,'f34a27',4);
     face(r+.24,r+.19,.09,h-1.44,.24,gold)
    }
   }
   canopy(m,z+h,level?4.76:5.83,level?.22:3.28,level?3.1:1.49,detail)
  }
  b(0,0,12.68,.53,.53,.31,'324c5a');
  m.leaf(0,0,12.9,.35,.66,gold,6);
  b(0,0,13.47,.085,.085,.5,gold);
  if(detail)for(const i of [-1,1]){
   for(let j=0;j<3;j++){
    const x=i*(2.6+j*1.72);
    b(x,5.32,1,.2,.2,.67,ivory)
   }
   b(i*4.32,5.32,1.47,3.44,.15,.14,ivory);
   shrub(m,i*6.53,4.08,.65,1);shrub(m,i*6.49,2.77,.7,3)
  }
 }
 // Lane markings run tangent to the two semicircular ends. All playing
 // surfaces sit above the plaza, well below the bleachers and canopies.
 function field(m,x,y,s,detail){
  function track(radius,z,tone){
   const n=detail?14:8;
   m.box(x,y,z,11.2*s,2*radius*s,0,tone);
   for(const d of [-1,1]){
    const center=x+d*5.6*s;
    const arc=i=>[center+d*radius*s*sin(i*PI/n),y+radius*s*cos(i*PI/n),z];
    for(let i=0;i<n;i++)m.f(tone,1,[center,y,z],arc(i),arc(i+1))
   }
  }
  track(5.8,.15,'d75a40');
  if(detail)for(let i=0;i<3;i++){
   track(5.42-i*.4,.16+i*.014,'ffc9a0');
   track(5.34-i*.4,.167+i*.014,'d75a40')
  }
  track(4.23,.204,'72b448');
  for(let i=-4;i<=4;i++)m.box(x+i*s*1.77,y,.212,1.77*s,7.03*s,0,i%2?'83bf48':'79b841');
  const stripe=(a,b,c,d)=>m.stripe(x+s*a,y+s*b,x+s*c,y+s*d,.23,s*.115,ivory);
  stripe(0,-3.35,0,3.35);
  for(const k of [-1,1]){
   stripe(-7.58,k*3.32,7.58,k*3.32);stripe(k*7.52,-3.32,k*7.52,3.32);
   stripe(k*5.54,-1.97,k*5.54,1.97);
   for(const sign of [-1,1])stripe(k*5.5,sign*1.93,k*7.53,sign*1.93);
   if(detail){
    for(const sign of [-1,1])m.box(x+k*7.56*s,y+sign*.92*s,.22,.08,.08,.65*s,ivory);
    m.box(x+k*7.56*s,y,.22+.65*s,.1,1.97*s,.09,ivory);
    stripe(k*6.83,-1.07,k*6.83,1.07);
    for(const sign of [-1,1])stripe(k*6.8,sign*1.07,k*7.52,sign*1.07)
   }
  }
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=a+PI/6;
   stripe(1.37*sin(a),1.37*cos(a),1.37*sin(b),1.37*cos(b))
  }
 }
 function stadium(m,detail){
  const b=m.box.bind(m),n=detail?48:24;
  b(0,0,.03,39.85,26.9,.055,'a3ce68');
  for(let sign of [-1,1]){
   m.stripe(0,0,sign*20.1,0,.09,2.42,'fff1ca');
   m.stripe(0,0,0,sign*14.48,.09,3.55,'fff1ca');
   for(let side of [-1,1]){
    m.stripe(0,0,sign*20,side*13.4,.09,1.06,'fff1ca');
    for(const [x,y] of [[15,11.88],[18,8.12],[19.2,5.61]]){
     m.box(x*sign,y*side,.11,.34,.34,1.2,'8c6235');
     m.leaf(x*sign,y*side,.88,1.57,3,side*sign>0?'79b037':'53a45c',6)
    }
   }
  }
  m.disk(0,0,.095,19.73,13.12,'efd8b6',n);
  field(m,0,0,1,detail);
  for(let i=0;i<n;i++){
   const angle=i*2*PI/n;
   function band(r,t,z,R,T,Z,color,shade=1){
    const p=(j,a,b,h)=>[a*cos(j*2*PI/n),b*sin(j*2*PI/n),h];
    m.f(color,shade,p(i,r,t,z),p(i+1,r,t,z),p(i+1,R,T,Z),p(i,R,T,Z))
   }
   const k=.94+.08*cos(angle);
   band(17.5,10.95,.1,17.85,11.33,3.75,'327b86',k);
   band(12.23,6.21,.1,12.23,6.21,.61,'548690',k);
   band(12.23,6.21,.61,15.86,9.49,3.03,i%3?'e98155':'eeb74e',k);
   band(15.86,9.49,3.03,15.86,9.49,4.12,'406d73',k);
   band(13.55,7.81,4.07,13.55,7.81,4.46,stone,k);
   band(13.55,7.81,4.46,18.77,11.99,3.96,i%2?'fff6db':'f3ead3');
   band(18.77,11.99,3.96,18.73,11.98,3.48,ivory,k);
   if(detail){
    band(17.8,11.41,2.32,17.89,11.43,2.54,ivory);
    band(13.17,7.09,1.23,13.51,7.4,1.54,'ffc476');
    band(14.46,8.28,2.05,14.88,8.66,2.35,'5999a4');
   }
   if(i%(detail?3:2)===0){
    const p=(s,r,y,z)=>[r*cos(angle)+s*sin(angle),y*sin(angle)-s*cos(angle),z];
    for(const s of [-1,1])m.f(stone,.95,p(s*.37,17.67,11.07,.12),p(s*.37,18.42,11.64,.12),p(s*.47,18.68,11.89,3.66),p(s*.47,17.75,11.26,3.66));
    m.f(ivory,1,p(-.37,18.42,11.64,.12),p(.37,18.42,11.64,.12),p(.47,18.68,11.89,3.66),p(-.47,18.68,11.89,3.66))
   }
  }
  for(const d of [-1,1]){
   b(0,d*11.64,.115,4.8,1.31,.24,stone);
   b(0,d*11.38,2.63,5.5,1.67,.2,ivory);
   if(detail){
    for(let j=-1;j<=1;j++)b(j*1.36,d*11.79,.34,1.27,.14,2.3,glass);
    for(const sign of [-1,1])b(sign*2.19,d*11.82,.35,.38,.32,2.28,ivory)
   }
  }
  if(detail)for(let i=0;i<4;i++){
   const x=i%2?1:-1,y=i<2?1:-1;
   for(let j=0;j<3;j++)shrub(m,x*(12.6+j*1.68),y*(10.4+.52*sin(j)),.96,j)
  }
 }
 function school(m,detail){
  const b=m.box.bind(m);
  b(0,0,.012,37.93,25.96,.059,'aecc67');
  b(0,0,.08,35.56,23.58,0,'f7d3a0');
  b(5.65,4.1,.09,24.2,14.13,0,'98c455');
  field(m,5.65,4,1,detail);
  // A second court, with the two painted keys and a central circle.
  b(10.3,-7.48,.121,12.8,6.9,0,'36a994');
  for(const k of [-1,1]){
   b(10.3+k*5.14,-7.48,.136,1.74,2.5,0,'ef9859');
   b(10.3+k*6.04,-7.48,.15,.12,6.2,0,ivory);
   b(10.3,-7.48+k*3.05,.15,12.15,.1,0,ivory);
   if(detail){
    b(10.3+k*6.52,-7.48,.12,.13,.13,1.34,'476475');
    b(10.3+k*6.34,-7.48,1.31,.57,.11,.16,'476475');
    b(10.3+k*6.07,-7.48,1.27,.1,.94,.51,ivory);
    m.disk(10.3+k*5.85,-7.48,1.38,.18,.18,red,8)
   }
  }
  m.disk(10.3,-7.48,.16,1.07,1.07,ivory,14);
  m.disk(10.3,-7.48,.17,.95,.95,'36a994',14);
  b(10.3,-7.48,.182,.1,6.2,0,ivory);
  // Two connected teaching wings with recessed blue window bands.
  function wing(x,y,w,d,n){
   const h=n*2.18;
   b(x,y,.092,w,d,h,ivory);
   for(let i=0;i<n;i++){
    const z=.52+2.18*i;
    for(const k of [-1,1]){
     const pane=(dx,dy,W,D)=>{
      const X=x+k*dx,Y=y+k*dy;
      m.f(glass,k>0?1:.83,[X-W,Y-D,z],[X+W,Y+D,z],[X+W,Y+D,z+1.34],[X-W,Y-D,z+1.34])
     };
     pane(0,d*.5+.018,w*.5-.42,0);
     pane(w*.5+.018,0,0,d*.5-.42)
    }
    if(detail)b(x,y,z-.18,w+.31,d+.31,.16,'f7b970')
   }
   for(let j=1;j<Math.ceil(w/2.25);j++)b(x-w*.5+j*w/Math.ceil(w/2.25),y,.16,.17,d+.13,h-.21,ivory);
   for(let j=1;j<Math.ceil(d/2.25);j++)b(x,y-d*.5+j*d/Math.ceil(d/2.25),.16,w+.13,.17,h-.21,ivory);
   b(x,y,h+.1,w+.42,d+.42,.18,'ffca86');
   const alongX=w>d,span=Math.max(w,d)+.53,rise=alongX?1.41:1.68;
   const p=(a,b,t=0)=>{
    const u=a*(Math.min(w,d)*.5+.29),v=b*(span*.5-2.86*t);
    return [x+(alongX?v:u),y+(alongX?u:v),h+.29+t*rise]
   };
   for(const k of [-1,1]){
    m.f('e26838',k===1?.92:1.05,p(k,-1),p(k,1),p(0,1,1),p(0,-1,1));
    m.f('d0522e',1,p(-1,k),p(1,k),p(0,k,1))
   }
   b(x,y,h+.28+rise,alongX?span-5.65:.22,alongX?.22:span-5.65,.15,'ffab62')
  }
  wing(-12.85,.01,6.48,21.1,3);
  wing(-3.28,-7.62,12.46,5.72,2);
  b(-9.33,2,.13,2.72,4.31,2.6,'eab16d');
  b(-7.92,2,.15,.15,2.26,2.38,glass);
  b(-9.12,2,2.73,3.32,4.77,.25,ivory);
  if(detail){
   for(let i=0;i<4;i++)b(-7.79+.21*i,2,.11,.27,3.02,.52-.12*i,ivory);
   for(let k of [-1,1]){
    b(-8.12,2+1.73*k,.14,.3,.3,2.59,ivory);
    b(-1.78+k*8.58,11.46,.12,15.54,.18,.72,'e3ae74');
    b(-1.78+k*1.08,11.46,.13,.52,.52,1.76,ivory);
    for(let i=0;i<7;i++)shrub(m,17.55*k,-10.38+3.32*i,.94,i)
   }
   b(1,-4.24,.116,.12,.12,5.13,'f9e8c1');
   m.f('ea442c',1,[1,-4.24,5.2],[3.34,-4.09,4.78],[3.34,-4.09,3.52],[1,-4.24,3.95])
  }
 }
 // Rectangular girders spanning the crane's y-z truss plane.
 function beam(m,x,y,z,u,v,w,color){
  const a=.5*w/Math.hypot(v-z,u-y),dy=(v-z)*a,dz=(y-u)*a;
  const p=(s,t,f)=>[x+s*w*.5,(f?u:y)+t*dy,(f?v:z)+t*dz];
  for(const k of [-1,1]){
   m.f(color,k>0?.85:.94,p(k,1,0),p(k,-1,0),p(k,-1,1),p(k,1,1));
   m.f(color,k>0?.96:1.06,p(1,k,0),p(-1,k,0),p(-1,k,1),p(1,k,1))
  }
 }
 function port(m,detail){
  const b=m.box.bind(m),yellow='ffb518',orange='eb8514',steel='43596c';
  b(0,0,-1.46,49.92,16.96,1.57,'bbad9a');
  b(0,-8.29,.11,49.94,.39,.18,'ebd295');
  for(const i of [-1,1])b(0,-4+i*2.91,.136,49.47,.16,0,steel);
  for(let i=-8;i<=8;i++)b(i*2.95,1.82,.124,1.35,.12,0,ivory);
  function gantry(x,reach){
   for(const j of [-1,1]){
    const u=x+j*2.3;
    for(const k of [-1,1]){
     const y=-4+k*2.91;
     b(u,y,.151,.93,1.78,.71,steel);
     beam(m,u,y,.79,-4+k*1.69,7.65,.65,yellow);
     if(detail){
      b(u,y,.67,1.09,1.9,.33,orange);
      beam(m,u,y,1.65,-4-k*1.49,6.92,.22,orange)
     }
    }
    beam(m,u,-5.65,7.42,-5.8,12.68,.58,yellow);
    beam(m,u,-2.36,7.42,-5.82,12.52,.43,orange);
    beam(m,u,-5.84,12.49,-13.6,7.72,.114,steel);
    beam(m,u,-5.84,12.49,.32,7.72,.114,steel);
    b(u,-6.41,7.21,.54,14.75,.72,yellow);
    if(detail){
     beam(m,u,-5.83,12.47,-9.51,7.72,.106,steel);
     b(u,-6.41,8.04,.108,14.75,.13,ivory);
     for(let v=0;v<7;v++)b(u,.3-v*2.27,7.82,.13,.14,.34,steel)
    }
   }
   b(x,-5.8,12.19,5.41,.71,.59,yellow);
   b(x,-13.55,7.22,5.1,.45,.65,orange);
   b(x,-.41,7.74,4.4,2.26,1.42,'e48023');
   b(x,-.41,9.12,4.57,2.34,.17,'ffdc72');
   b(x,-2.35,6.88,5.14,.66,.81,yellow);
   if(detail){
    b(x+2.74,-6.26,5.89,1.41,1.88,1.62,ivory);
    b(x+2.74,-6.26,6.35,1.46,1.94,.83,glass);
    b(x+2.74,-6.26,7.51,1.53,1.96,.26,yellow)
   }
   b(x,reach,7.14,4.86,.67,.77,orange);
   for(const k of [-1,1])b(x+1.4*k,reach,3.73,.096,.098,3.57,steel);
   b(x,reach,3.53,3.41,.52,.33,yellow)
  }
  gantry(-3.08,-10.94);gantry(9.15,-7.8);
  // Moored coastal freighter. Offset from the open navigation channel.
  const cy=-18.2;
  for(const s of [-1,1]){
   const left=[-9,cy+2.34*s,.04],right=[10.4,cy+2.34*s,.04],bow=[14.8,cy,.04];
   m.f('254759',1,[-8.5,cy+1.79*s,-1.55],[10.2,cy+1.79*s,-1.55],right,left);
   m.f('c54528',1,[10.2,cy+1.79*s,-1.55],[13.3,cy,-1.55],bow,right);
   m.f('f8d3ad',1,[-9,cy,.04],left,right,bow);
   b(1,cy+2.24*s,.05,20.4,.17,.25,'fbe4c5')
  }
  b(-9,cy,-1.45,.16,4.64,1.5,steel);
  b(-6.1,cy,.04,4.66,4.46,1.36,'fff0d2');
  b(-5.46,cy,1.4,3.06,4.1,1.19,'fff5d9');
  b(-5.46,cy,1.81,3.15,4.11,.54,'347183');
  b(-5.5,cy,2.59,3.43,4.3,.23,'d65236');
  b(-7.49,cy,1.4,.9,1.49,2.59,'346070');
  b(-7.49,cy,3.2,.94,1.52,.47,'ffb22a');
  for(let j=0;j<3;j++)for(let sign of [-1,1])
   b(-1.28+j*4.72,cy+sign*.99,.05,4.46,1.81,1.54,['c75a39','298896','325a6e','df9127'][j+(sign>0?1:0)]);
  // Staggered stacked shipping containers leave a continuous truck lane.
  const palette=['d9532d','22888c','3771a5','f38a39','629e98','a34832'];
  function container(x,y,i,high){
   for(let j=0;j<=high;j++){
    const tone=palette[(i+3*j)%6],z=.12+j*1.64;
    b(x,y,z,4.74,1.94,1.61,tone);
    if(detail){
     b(x,y,z+1.47,4.79,1.98,.13,tone,1.13);
     for(let n=0;n<5;n++){
      const u=x-2.09+n*1.023;
      m.f(tone,.76,[u,y+.98,z+.12],[u+.092,y+.98,z+.12],[u+.092,y+.98,z+1.46],[u,y+.98,z+1.46])
     }
    }
   }
  }
  for(let i=0;i<9;i++){
   if(!detail&&(i===1||i===7))continue;
   const x=-21.29+i*5.3;
   if(i!==3&&i!==6)container(x,4.17,i,i%3===1?1:0);
   if(i!==2&&i!==5&&(detail||i%3===0))container(x,6.36,i+2,0)
  }
  for(const i of (detail?[0,1,2,7,8]:[0,2,7,8]))container(-21.29+i*5.3,-4.12,2*i+2,i%2);
  if(detail)for(let i=-3;i<=3;i++){
   b(i*5.93,-8.39,-1.1,.64,.52,1.26,steel);
   b(i*5.93,-8.13,.16,.36,.43,.31,'544c41')
  }
 }
 return {pavilion,stadium,school,port}
})();
