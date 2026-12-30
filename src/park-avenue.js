// Upper West Side and Fifth Avenue. All façades are local to the parcel.
// The long elevations face +Y, the front stoops are included in the plot.
const ParkAvenue=(()=>{
 const {PI,sin,cos,floor,abs,min}=Math,both=[-1,1];
 const ivory='fff2d0',stone='f4ce9b',buff='e4ad71',terra='ae5f3b',shade='7e482f',
  bronze='62402d',copper='2d8477',verdigris='6fb599',slate='38475a',iron='363541',
  glass='435d73',shine='628798',honey='f8bf4a',red='ef4126',dark='214d46';
 // Work in façade coordinates so all four elevations share the trim.
 function surface(m,x,y,w,d,side){
  const c=[1,0,-1,0][side],s=[0,-1,0,1][side],l=[1,.81,.86,.92][side];
  const depth=(side%2?w:d)/2;
  const p=(u,v,z)=>[x+u*c-(depth+v)*s,y+u*s+(depth+v)*c,z];
  function rect(u,v,z,b,h,color){
   m.f(color,l,p(u-b/2,v,z),p(u+b/2,v,z),p(u+b/2,v,z+h),p(u-b/2,v,z+h))
  }
  function arch(u,v,z,r,h,color,n=7){
   rect(u,v,z,2*r,h,color);
   const q=i=>p(u+r*cos(i*PI/n),v,z+h+r*sin(i*PI/n));
   for(let i=0;i<n;i++)m.f(color,l,p(u,v,z+h),q(i),q(i+1))
  }
  return {p,rect,arch,l}
 }
 function cylinder(m,x,y,z,r,h,R,color,n=8){
  const p=(i,r,z)=>[x+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n),z];
  for(let i=0;i<n;i++){
   const a=2*PI*(i+.5)/n;
   m.f(color,.91+.11*sin(a)-.13*cos(a),p(i,r,z),p(i+1,r,z),p(i+1,R,z+h),R?p(i,R,z+h):null)
  }
 }
 // A mansard or gallery roof, optionally divided into glazed bays.
 function slope(m,x,y,z,w,d,h,k,color,n=0){
  for(let s=0;s<4;s++){
   const {p,l}=surface(m,x,y,w,d,s),a=(s%2?d:w)/2,b=(s%2?w:d)/2;
   const q=(t,u,v=0)=>p(a*t*(1-u*k),-b*k*u+v,z+h*u+v);
   m.f(color,l,q(-1,0),q(1,0),q(1,1),q(-1,1));
   for(let i=0;i<n;i++){
    const t=2*i/n-1;
    m.f(ivory,l,q(t,0,.025),q(t+.026,0,.025),q(t+.026,1,.025),q(t,1,.025))
   }
   if(n)m.f(verdigris,l,q(-1,.36,.02),q(1,.36,.02),q(1,.42,.02),q(-1,.42,.02))
  }
  m.box(x,y,z+h,w*(1-k),d*(1-k),0,slate)
 }
 function tank(m,x,y,z,r,hi){
  const n=hi?10:6;
  if(hi){
   for(const s of both)for(const t of both)m.box(x+s*r*.55,y+t*r*.55,z,.14,.14,r*.83,iron);
   for(const s of both){
    const a=y+.56*r*s;
    m.f(iron,.86,[x-.53*r,a,z],[x-.37*r,a,z],[x+.56*r,a,z+.8*r],[x+.4*r,a,z+.8*r])
   }
  }else m.box(x,y,z,1.21*r,1.21*r,.81*r,iron);
  cylinder(m,x,y,z+.79*r,r,r*1.67,r,'bc7240',n);
  if(hi)for(const k of [.83,1.59,2.4])cylinder(m,x,y,z+r*k,r*1.038,r*.064,r*1.038,bronze,n);
  cylinder(m,x,y,z+2.46*r,r*1.16,.68*r,0,hi?'87929e':slate,n)
 }
 function awning(m,x,y,z,w,d,n=9){
  for(let i=0;i<n;i++){
   const a=x-w*.5+i*w/n,b=a+w/n,c=i%2?ivory:red;
   m.f(c,1.03,[a,y,z],[b,y,z],[b,y+d,z-d*.42],[a,y+d,z-d*.42]);
   m.f(c,.91,[a,y+d,z-d*.42],[b,y+d,z-d*.42],[b,y+d,z-d*.42-.28],[a,y+d,z-d*.42-.28])
  }
 }
 function sanremo(m,hi,variant=0){
  const b=m.box.bind(m);
  // Setbacks are real terraces. Narrow pairs of dark bronze sash windows
  // visually link the split towers down to their common limestone base.
  function story(x,y,z,w,d,h,nx,ny,floorCount,color){
   b(x,y,z,w,d,h,color);
   for(let s=0;s<4;s++){
    const {rect}=surface(m,x,y,w,d,s),a=s%2?d:w,n=s%2?ny:nx;
    const pitch=(a-.82)/n,rise=h/floorCount;
    for(let i=0;i<n;i++){
     const u=(i-(n-1)/2)*pitch;
     for(let j=0;j<floorCount;j++){
      const H=z+(j+.22)*rise,ww=pitch*(i%3===1?.56:.46);
      if(hi){
       rect(u,.016,H-.14,ww+.28,.67*rise+.22,ivory);
       rect(u,.03,H-.075,ww+.14,.67*rise+.09,shade);
       rect(u,.065,H+rise*.42,ww,.081,stone);
       rect(u,.068,H-.15,ww+.4,.12,buff)
      }
      rect(u,.049,H,ww,.67*rise,(i+j)%5?glass:shine)
     }
     if(i>0&&i%2===0)rect(u-pitch/2,.082,z,pitch*.16,h,stone)
    }
    if(hi)for(let i=0;i<n;i++)rect((i-(n-1)/2)*pitch,.07,z+h-.23,.35,.22,ivory)
   }
   for(const i of both)for(const j of both)b(x+i*(w*.5-.18),y+j*(d*.5-.18),z,.67,.67,h,stone);
   b(x,y,z+h-.32,w+.62,d+.62,.34,ivory);
   if(hi)b(x,y,z+h-.52,w+.47,d+.47,.18,terra)
  }
  b(0,0,0,37.5,14.64,.45,terra);
  story(0,0,.45,36.9,14.31,4.41,17,7,1,buff);
  story(0,0,4.86,36.57,13.81,12.27,17,7,5,'f5c381');
  story(0,0,17.13,35.67,13.21,3.42,17,6,1,'d79759');
  story(0,0,20.55,33.76,11.14,3.18,16,5,1,buff);
  b(0,0,23.75,33.4,10.86,.13,slate);
  for(const s of both){
   b(0,s*7.13,0,5.19,.84,5.33,stone);
   const {arch,rect}=surface(m,0,0,5.2,15.1,s===1?0:2);
   arch(0,.021,.19,1.77,2.41,bronze);arch(0,.055,.24,1.52,2.36,glass);
   rect(0,.09,.34,.136,3.64,buff);rect(0,.105,2.53,3.19,.16,buff);
   b(0,7.41*s,2.93,4.33,1.1,.25,dark);
   b(0,7.41*s,3.18,4.33,1.1,.124,'cf984b');
   b(0,7.39*s,0,5.45,1.1,.22,stone);
   for(let i=0;i<7;i++)b((i-3)*.72,7.32*s,5.32,.37,.46,.48,ivory);
   for(let i=-1;i<=1;i++)b(i*2.38,6.89*s,16.82,.6,.56,3.76,stone)
  }
  for(const s of both){
   const x=10.63*s;
   story(x,0,23.86,8.49,9.42,13.79,4,4,6,'efbe7b');
   story(x,0,37.65,8.56,9.57,3.18,4,4,1,buff);
   b(x,0,40.85,8.01,8.86,.12,slate);
   b(x,0,40.97,6.77,7.01,3.89,stone);
   for(let i=0;i<4;i++){
    const {arch,rect}=surface(m,x,0,6.77,7.01,i);
    arch(0,.03,41.22,1.19,1.78,terra);
    arch(0,.062,41.33,.88,1.78,slate);
    rect(0,.079,41.34,.17,2.44,ivory);
    for(let t of both)rect(t*2.09,.089,41.22,.34,3.4,ivory)
   }
   for(const i of both)for(const j of both){
    b(x+i*3.09,j*3.26,40.98,.84,.84,4.26,buff);
    b(x+i*3.09,j*3.26,44.88,1.09,1.09,.51,ivory);
    if(hi)cylinder(m,x+i*3.09,j*3.26,45.39,.35,.79,0,copper,6)
   }
   b(x,0,44.86,7.33,7.68,.43,ivory);
   slope(m,x,0,45.29,6.58,6.9,1.87,.37,copper,hi?6:0);
   const n=hi?14:9;
   cylinder(m,x,0,47.16,2.21,.4,2.13,stone,n);
   cylinder(m,x,0,47.56,1.6,2.13,1.54,slate,n);
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    cylinder(m,x+1.75*cos(a),1.75*sin(a),47.51,.196,2.19,.16,ivory,hi?7:4)
   }
   cylinder(m,x,0,49.69,2.07,.23,2.15,stone,n);
   cylinder(m,x,0,49.92,2.15,.36,1.97,verdigris,n);
   cylinder(m,x,0,50.28,1.97,1.04,.55,copper,n);
   cylinder(m,x,0,51.32,.47,1.39,0,honey,n);
   b(s*16,0,23.84,.41,9.14,.69,stone);
   for(let t of both)b(s*8.06,t*5.16,23.83,15.9,.42,.67,stone);
   if(hi){
    b(s*3.62,0,23.88,1.58,7.41,.33,buff);
    for(let i=-2;i<=2;i++)m.leaf(3.62*s,i*1.44,24.21,.86,1.2,i%2?'7b9131':'bcb638',6)
   }
  }
 }
 function museum(m,hi,variant=0){
  const b=m.box.bind(m),n=hi?12:5;
  // Three projecting entrance pavilions between paired Corinthian columns.
  // Each wing is crowned by a separate glass lantern.
  function gallery(x,w,y,d,h,nx,ny,center){
   b(x,y,0,w,d,h,buff);
   b(x,y,.35,w+.49,d+.49,1.62,stone);
   b(x,y,1.97,w+.72,d+.72,.34,ivory);
   b(x,y,h-2.47,w+.61,d+.61,.36,stone);
   b(x,y,h-.61,w+.55,d+.55,.39,buff);
   b(x,y,h-.22,w+.82,d+.82,.43,ivory);
   for(let s=0;s<4;s++){
    const {rect,arch}=surface(m,x,y,w,d,s);
    const width=s%2?d:w,count=s%2?ny:nx,pitch=(width-.64)/count;
    for(let j=0;j<count;j++){
     const u=(j-(count-1)*.5)*pitch,hero=center&&!(s%2);
     const r=pitch*(hero?.315:.32),height=h-(hero?5.68:5.1)-r;
     arch(u,.025,2.32,r+.25,height,ivory,n);
     arch(u,.054,2.32,r,height,shade,n);
     arch(u,.085,2.32,r-.13,height,hero?iron:glass,n);
     if(hi||hero){
      rect(u,.14,2.35,.146,height+r-.13,stone);
      rect(u,.155,2.29+height,2*r,.16,stone);
      rect(u,.17,h-2.89,r*.41,.57,ivory);
      for(const a of both)rect(u+a*(r+.18),.18,2.31,.23,height,stone)
     }
     if(hero){
      for(const a of both){
       rect(u+a*r*.51,.146,2.36,r*.86,3.28,bronze);
       rect(u+a*r*.51,.18,2.49,r*.69,2.87,honey);
       rect(u+a*r*.51,.2,2.55,.083,2.91,bronze)
      }
      rect(u,.21,5.47,2*r,.22,buff);
      rect(u,.071,h-1.88,pitch*.77,.88,stone)
     }else{
      rect(u,.05,h-1.86,r*1.83,.97,stone);
      rect(u,.066,h-1.73,r*1.43,.68,bronze);
      if(hi)rect(u,.078,h-1.73,.15,.68,ivory)
     }
    }
    if(hi){
     for(let j=0;j<count*3;j++)rect((j-(count*3-1)*.5)*pitch/3,.19,h-.99,.22,.32,ivory);
     for(let j=0;j<count;j++)rect((j-(count-1)*.5)*pitch,.268,.53,.62,.93,bronze)
    }
   }
   const k=center?.31:.43;
   b(x,y,h+.21,w-.44,d-.44,.19,slate);
   slope(m,x,y,h+.4,w-.86,d-.86,1.41,k,center?shine:copper,hi?11:6);
   b(x,y,h+1.81,(1-k)*(w-.86)+.15,(1-k)*(d-.86)+.15,.18,ivory);
   slope(m,x,y,h+1.99,(1-k)*(w-.86)-.26,(1-k)*(d-.86)-.26,.8,.41,shine,hi?9:4);
   for(let a of both)for(let j of both){
    const u=x+a*(w/2-.24),v=y+j*(d/2-.24);
    b(u,v,2.31,.92,.92,h-2.31,stone);
    b(u,v,h-.23,1.19,1.19,.84,ivory)
   }
  }
  gallery(0,21.6,-2.37,13.37,13.82,3,5,true);
  for(const s of both){
   gallery(s*14.24,6.9,-2.45,12.16,11.72,2,5,false);
   gallery(s*21.08,6.73,-2.51,11.25,9.89,2,4,false)
  }
  b(0,-9.19,0,22.98,1.37,2.31,stone);
  const cols=[-10.09,-3.49,3.49,10.09];
  for(const x of cols)for(const s of both){
   const y=s===1?4.943:-9.28;
   const R=s===1?.519:.366;
   for(const j of both){
    const u=x+j*.67;
    b(u,y,2.31,R*2.37,R*2.34,.77,buff);
    cylinder(m,u,y,3.08,R*1.12,.27,R,ivory,n);
    cylinder(m,u,y,3.35,R,7.2,R*.84,ivory,n);
    cylinder(m,u,y,10.55,R*.84,.51,R*1.21,stone,n);
    b(u,y,11.06,R*2.62,R*2.57,.43,ivory);
    if(hi){
     for(let i=0;i<6;i++){
      const a=i*PI/3;
      cylinder(m,u+R*.87*cos(a),y+R*.87*sin(a),3.32,.069,7.3,.058,stone,4)
     }
     for(const t of both)b(u+t*R*.84,y+s*.496,10.65,.22,.26,.46,buff)
    }
   }
   b(x,y,11.49,2.76,R*2.77,2.32,stone);
   b(x,y,13.81,2.89,R*2.83,.48,ivory);
   for(const t of both)b(x+t*.68,y,14.29,.96,.92,.86,buff)
  }
  b(0,4.99,11.51,22.61,1.32,.39,ivory);
  b(0,4.7,11.9,22.52,1.61,1.34,stone);
  b(0,4.82,13.24,22.7,1.61,.48,ivory);
  for(let j=-1;j<=1;j++)b(j*6.97,5.55,12.08,3.82,.21,.92,buff);
  // Wide public steps, with a break and a landing for each portal.
  b(0,5.07,0,23.7,1.87,2.31,stone);
  const steps=hi?12:7;
  for(let i=0;i<steps;i++){
   const d=4/steps,z=(i+1)*2.31/steps;
   b(0,9.96-(i+.5)*d,0,23.61,d+.01,z,i%2?'f1c994':'f7d6ab');
   if(hi)b(0,9.96-i*d,z-.052,23.63,.056,.051,ivory)
  }
  for(const s of both){
   const x=s*11.64;
   b(x,5.44,0,1.28,1.26,3.02,buff);b(x,5.44,3.02,1.38,1.33,.24,ivory);
   b(x,9.36,0,1.21,1.2,1.16,buff);b(x,9.36,1.16,1.29,1.23,.21,ivory);
   for(let i=0;i<8;i++)b(x,6.15+i*.36,0,.88,.38,2.87-i*.226,stone);
   m.f(ivory,1,[x-.51,5.9,3.09],[x+.51,5.9,3.09],[x+.51,9.03,1.36],[x-.51,9.03,1.36])
  }
 }
 // Narrow rows on the West Side. The retreat behind the stoop is kept
 // even on deli plots so the shopfronts line up along the same sidewalk.
 function brownstone(m,hi,variant=0){
  const v=abs(variant|0),deli=v%7===0,cistern=v%5===2;
  const wall=['ce6b3d','b65032','ce6440','a34e35','d27b4d','be4226','c9603a','ab5038','bd582d'][v%9];
  const h=7.44+v%4*.58,y=-1.17,w=9.43,d=7.16,b=m.box.bind(m),F=y+d/2;
  const top=h+.24,roof=v%4===0?copper:slate;
  b(0,y,0,w,d,h,wall);
  b(0,y,h,w+.38,d+.28,.24,stone);
  slope(m,0,y,top,w+.16,d+.15,1.43,.25,roof);
  b(2.49,y-1.28,top+1.43,1.18,1.41,1.36,wall);
  if(hi){
   b(2.49,y-1.28,top+2.79,1.35,1.58,.19,ivory);
   b(2.49,y-1.28,top+2.98,.86,1.02,.03,bronze);
   b(0,y,top+1.43,7.39,5.69,.12,stone);
   b(0,y,top+1.55,6.83,5.18,.04,slate);
   b(0,y,h-.31,w+.19,d+.19,.31,terra);
   b(0,y,0,w+.19,d+.19,.62,shade);
   b(0,y,3.36,w+.16,d+.16,.17,stone);
   for(let j=-1;j<=1;j++){
    b(2.77*j,F-.33,top,1.09,.87,.94,stone);
    b(2.77*j,F+.11,top+.11,.68,.05,.73,shine);
    slope(m,2.77*j,F-.33,top+.94,1.33,.95,.41,.5,roof)
   }
  }
  if(!hi){
   const {rect}=surface(m,0,y,w,d,0);
   for(let j=-1;j<=1;j++)rect(j*2.81,.082,h-.34,2.03,.18,stone);
   for(let j=-1;j<=1;j++)rect(j*2.81,.082,3.37,2.12,.14,buff);
   b(0,y,top+1.43,7.39,5.69,.12,stone);
   b(0,y,top+1.55,6.83,5.18,.04,slate)
  }
  if(cistern)tank(m,-1.88,y+.11,top+1.56,.95,hi);
  for(let s=0;s<4;s++){
   const {rect}=surface(m,0,y,w,d,s),n=s%2?2:3;
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    if(s===0&&j===0&&(deli||i===0))continue;
    const x=(i-(n-1)/2)*2.81,z=j===0?1.19:3.7+(j-1)*(h-3.47)*.5,t=j?(h-3.47)*.36:1.86;
    if(hi){
     rect(x,.027,z-.09,1.55,t+.22,bronze);
     rect(x,.094,z+t,1.91,.17,stone);
     rect(x,.072,z-.16,1.72,.18,buff);
     rect(x,.083,z+t*.62,1.28,.09,buff)
    }
    rect(x,.049,z,1.25,t,(i+j+v)%4===2?shine:glass)
   }
  }
  if(deli){
   if(hi)b(0,F,0,9.52,.51,3.48,dark);
   const {rect}=surface(m,0,y,w,d,0);
   for(let j=-2;j<=2;j++)rect(j*1.68,hi?.28:.059,.22,1.47,2.78,j%2?honey:glass);
   awning(m,0,F,3.24,9.24,1.86,hi?13:7);
   if(hi)for(let s of both){
    const x=3.38*s;
    cylinder(m,x,4.21,0,.085,.79,.085,iron,5);
    b(x,4.21,.79,1.27,1.24,.09,stone);
    b(x,4.21,.88,.39,.48,.24,red)
   }
  }else{
   const {rect,arch}=surface(m,0,y,w,d,0);
   arch(-2.81,.093,.83,.97,1.85,stone,hi?7:4);
   rect(-2.81,.116,.88,1.65,2.17,bronze);
   if(hi)rect(-2.81,.139,2.02,1.24,.9,glass);
   const n=hi?6:4;
   for(let i=0;i<n;i++){
    const y=4.95-i*2.54/n,t=(i+1)*1.1/n;
    const a=-3.86,c=-1.76;
    m.f(shade,.85,[a,y,t-1.1/n],[c,y,t-1.1/n],[c,y,t],[a,y,t]);
    m.f(buff,1.02,[a,y,t],[c,y,t],[c,y-2.54/n,t],[a,y-2.54/n,t])
   }
   for(let s of both){
    const x=-2.81+s*.99;
    m.f(iron,.97,[x,F,0],[x,4.95,0],[x,4.95,.41],[x,F,1.43]);
    if(hi){
     b(x,4.71,0,.21,.21,.92,bronze);
     b(x,F,1.12,.21,.21,.89,bronze);
     m.f(iron,1,[x,F,1.88],[x,4.71,.83],[x,4.71,.95],[x,F,2])
    }
   }
  }
  if(hi&&v%3!==1&&!deli){
   for(let j=0;j<2;j++){
    const z=3.47+j*(h-3.47)/2;
    b(1.62,F+.49,z,4.61,1.08,.12,iron);
    b(1.62,F+.98,z+.92,4.61,.086,.11,iron);
    for(let i=0;i<=7;i++){
     const x=-.65+i*.65,y=F+.98;
     m.f(iron,1,[x,y,z+.1],[x+.072,y,z+.1],[x+.072,y,z+.93],[x,y,z+.93])
    }
    if(j===1)continue;
    const t=(h-3.47)*.5;
    for(const s of both){
     const y=F+.51+s*.32;
     m.f(iron,1,[.14,y,z],[.31,y,z],[3.04,y,z+t],[2.87,y,z+t])
    }
    for(let i=1;i<6;i++){
     const x=.28+i*.45,h=z+i*t/6;
     m.f(iron,1,[x,F+.17,h],[x+.29,F+.17,h],[x+.29,F+.85,h],[x,F+.85,h])
    }
   }
  }
 }
 function housing(m,hi,variant=0){
  const v=abs(variant|0),w=10.64+v%3*.77,d=10.22+floor(v/3)%3*.86;
  const wall=['e5b889','b9542f','f5d3a5','d4754d','e3aa74','c1633a','efba84'][v%7],h=13+(v*9)%13+(v%9===7?6:0);
  const b=m.box.bind(m),setback=v%3!==1,cistern=v%4===1;
  b(0,0,0,w,d,h,wall);
  b(0,0,h,w+.47,d+.47,.57,ivory);
  const rows=hi?min(9,floor(h/2.18)):5;
  for(let s=0;s<4;s++){
   const width=s%2?d:w,n=hi?4:3;
   const {rect}=surface(m,0,0,w,d,s);
   for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(width-.91)/n;
    for(let j=0;j<rows;j++){
     const z=(j+.25)*h/rows,t=.615*h/rows;
     rect(x,.051,z,hi?1.46:1.96,t,(i+j+v)%5?glass:shine);
     if(hi&&j%4===0)rect(x,.072,z-.19,1.86,.17,stone)
    }
    if(hi&&i<n-1)rect(x+(width-.91)/n*.5,.075,0,.27,h,stone)
   }
  }
  const base=h+.57;
  if(setback){
   b(0,0,base,w*.74,d*.76,3.81,wall);
   b(0,0,base+3.81,w*.79,d*.81,.44,stone);
   b(0,0,base+4.262,w*.71,d*.72,0,slate);
   for(let s=0;s<4;s++){
    const {rect}=surface(m,0,0,w*.74,d*.76,s);
    const n=hi?3:2;
    for(let j=0;j<n;j++)rect((j-(n-1)/2)*2.66,.047,base+.67,1.15,2.23,glass)
   }
  }else slope(m,0,0,base,w,d,2.51,.28,v%2?slate:copper);
  const z=base+(setback?4.25:2.51);
  if(!cistern||hi)b(1.81,-.6,z,2.74,3.06,1.47,wall);
  if(cistern)tank(m,-2,1.09,z,1.31,hi);
  if(hi){
   b(0,0,.04,w+.29,d+.29,.51,shade);
   b(0,0,h-.51,w+.26,d+.26,.41,buff);
   b(0,0,h/rows-.24,w+.49,d+.49,.24,stone);
   b(0,0,base,w+.06,d+.06,.08,slate);
   for(const s of both)b(s*(w*.5-.28),d*.5-.21,.45,.47,.59,h-.48,stone);
   b(1.81,-.6,z+1.47,2.98,3.23,.28,stone);
   b(1.81,-.6,z+1.75,2.48,2.82,.04,slate);
   b(0,d/2+.12,2.74,3.71,.69,.29,dark);
   if(!setback)for(let j=-1;j<=1;j++){
    b(j*2.92,d/2-.47,base,1.56,.92,1.44,stone);
    b(j*2.92,d/2,base+.11,.96,.08,1.11,glass);
    slope(m,j*2.92,d/2-.47,base+1.44,1.84,1.2,.43,.5,slate)
   }
  }
 }
 return {sanremo,museum,brownstone,housing}
})();
