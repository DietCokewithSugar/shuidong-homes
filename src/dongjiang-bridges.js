// Each crossing is in deck-local coordinates. The road centreline runs along
// +Y and meets the approach streets at the same elevation, including on LOD changes.
const RiverBridges=(()=>{
 const {hypot,cos,sin,PI,min,max,round}=Math;
 const cream='ffedc7',linen='fff7dc',sand='d2a878',verdigris='24857e',mint='68c7ad';
 // Closed-section beams with square or triangular profiles. The ends of
 // each member are embedded in a pier, crossbeam or another member.
 function beam(m,a,b,r,t,color,thin=false){
  const [x,y,z]=a,u=b[0]-x,v=b[1]-y,w=b[2]-z;
  const h=hypot(v,w),l=hypot(u,h);
  const U=h?[h/l,-u*v/(l*h),-u*w/(l*h)]:[0,1,0];
  const V=h?[0,w/h,-v/h]:[0,0,1];
  const section=thin?[[0,1.18],[1,-.7],[-1,-.7]]:[[1,1],[-1,1],[-1,-1],[1,-1]];
  const line=([p,q])=>U.map((n,j)=>p*n+q*V[j]);
  const ring=(p,s)=>section.map(d=>line(d).map((n,j)=>p[j]+s*n));
  const start=ring(a,r),end=ring(b,t);
  for(let i=0;i<section.length;i++){
   const j=(i+1)%section.length;
   m.f(color,[1.02,.84,.92,.97][i],start[i],start[j],end[j],end[i])
  }
 }
 function cable(m,L,X,detail){
  const H=min(18,max(11,L*.263)),n=detail?7:4;
  for(const sign of [-1,1]){
   const y=L*.244*sign;
   m.box(0,y,-1.48,X*2,1.48,1.22,'cbad8c');
   m.box(0,y,-.68,X*2,1.92,.48,'f8deb1');
   for(const s of [-1,1]){
    const x=(X-.63)*s;
    // A pair of splayed portal legs keeps the road free beneath the fans.
    m.box(x,y,.17,1.02,1.17,2.21,'ffe7bd');
    beam(m,[x,y,2.36],[.32*s,y,H],.53,.37,cream);
    if(detail){
     m.box(x,y,.19,1.23,1.42,.87,sand);
     m.box(x,y,1.06,1.18,1.39,.21,linen);
     beam(m,[x+s*.54,y,2.37],[.32*s+s*.375,y,H],.087,.054,linen)
    }
    for(const side of [-1,1])for(let i=1;i<=n;i++){
     const f=i/n,z=H*(.65+.33*f);
     const ax=x+(.32*s-x)*(z-2.36)/(H-2.36);
     const by=y+side*L*(.048+.178*f),px=s*(X-.36);
     const r=detail?.071:.117;
     beam(m,[ax,y,z],[px,by,.58],r,r,linen,true);
     if(detail)m.box(px,by,.23,.34,.39,.48,'c28653')
    }
   }
   m.box(0,y,H-.35,1.39,.91,.7,linen);
   if(detail){
    m.box(0,y,H+.35,1.12,.75,.22,'ce854a');
    m.box(0,y,H+.57,.31,.31,.22,'ff7143')
   }
  }
 }
 function steel(m,L,X,detail){
  const n=detail?16:8,span=L*.405,H=min(9.6,L*.162),x=X-.53;
  const z=i=>.5+H*(1-(2*i/n-1)**2);
  for(const s of [-1,1]){
   const y=s*span;
   m.box(0,y,-1.51,2*X-.54,1.43,1.24,'ceb393');
   m.box(0,y,-.63,2*X,1.8,.42,cream)
  }
  for(const s of [-1,1]){
   const a=x*s;
   for(let i=0;i<n;i++){
    const y=span*(2*i/n-1),b=y+2*span/n;
    // Deep ribs have lighter upper flanges, web braces and slender hangers.
    beam(m,[a,y,z(i)],[a,b,z(i+1)],.32,.32,verdigris);
    if(detail)beam(m,[a,y,z(i)+.32],[a,b,z(i+1)+.32],.118,.118,mint);
    if(i>0)beam(m,[a,y,.3],[a,y,z(i)],.102,.102,'27756a',true);
    if(i>0&&i<n-1){
     const d=i%2;
     beam(m,[a,y,d?z(i):.61],[a,b,d?.61:z(i+1)],.118,.118,'479f87',true)
    }
    if(s===1&&i%2===0&&z(i)>3.95)m.box(0,y,z(i)-.14,2*x,.39,.29,'52ab97')
   }
   for(const end of [-1,1]){
    m.box(a,end*span,.19,.96,1.18,1.12,'2b6e65');
    if(detail)m.box(a,end*span,1.31,.99,1.26,.2,'92ddbf')
   }
  }
 }
 function stone(m,L,X,detail){
  // Five scalloped masonry spans. Leave the widest opening mid-channel.
  const joins=[-.5,-.32,-.13,.13,.32,.5].map(q=>q*L),steps=detail?10:4;
  for(let j=0;j<joins.length-1;j++){
   const y=(joins[j]+joins[j+1])*.5,r=(joins[j+1]-joins[j])*.5-.27;
   const point=i=>[y-r*cos(i*PI/steps),-1.33+1.09*sin(i*PI/steps)];
   for(let i=0;i<steps;i++){
    const [a,b]=point(i),[c,d]=point(i+1);
    m.f('af8563',.88,[-X,a,b],[X,a,b],[X,c,d],[-X,c,d]);
    for(const x of [-X,X]){
     const face=detail?x*.997:x;
     m.f('e8c8a0',x>0?.92:1,[face,a,b],[face,c,d],[face,c,-.11],[face,a,-.11]);
     if(detail){
      const p=x;
      m.f(i%2?'fce5bc':'fff1cd',1,[p,a,b],[p,c,d],[p,c,d+.29],[p,a,b+.29])
     }
    }
   }
  }
  for(const v of joins){
   const end=Math.abs(v)===L*.5,y=end?v-Math.sign(v)*.47:v;
   m.box(0,y,-1.49,2*X-.04,.91,1.31,'dfba91');
   for(const s of [-1,1]){
    const x=s*(X-.69);
    m.box(x,y,.2,.69,.76,1.18,'f6dbb3');
    if(detail)m.box(x,y,1.38,.82,.86,.17,linen);
    if(end||Math.abs(v)<.2*L)continue;
    // Lantern pavilions on the outer haunches.
    m.box(x,y,1.36,.46,.46,1.13,'b96036');
    m.box(x,y,2.38,.74,.74,.7,'fbc45f');
    m.box(x,y,3.05,1.31,1.28,.15,'944320');
    for(const t of [-1,1]){
     const e=.69*t;
     m.f('26736f',t>0?.88:1,[x-e,y+e,3.2],[x+e,y+e,3.2],[x,y,3.93]);
     m.f('399486',1,[x+e,y+e,3.2],[x+e,y-e,3.2],[x,y,3.93])
    }
    if(detail)m.box(x,y,3.89,.18,.18,.28,'f3ac45')
   }
  }
 }
 function build(m,kind,length,width,detail){
  const L=length,X=width*.5+1.2,old=kind==='stone',green=kind==='steel';
  m.box(0,0,-.32,X*2,L,.39,old?'d4b18a':'dcc5a4');
  m.box(0,0,.107,width,L,0,'e99579');
  const n=round(L/3.42);
  for(let i=0;i<n;i++)m.box(0,((i+.5)/n-.5)*L,.12,.145,1.66,0,linen);
  for(const s of [-1,1]){
   const x=s*(X-.21);
   m.box(s*(X-.6),0,.07,1.2,L,.17,cream);
   m.box(s*(width*.5-.16),0,.119,.099,L,0,linen);
   m.box(x,0,old?.84:.94,old?.35:.18,L,old?.26:.17,green?verdigris:linen);
   if(detail)m.box(x,0,.43,.13,L,.097,green?mint:sand);
   const count=detail?round(L/2.65):green?2:old?0:6;
   for(let i=0;count&&i<=count;i++){
    const y=(i/count-.5)*(L-.26);
    m.box(x,y,.23,.21,.21,old?.72:.75,green?verdigris:old?'e9c798':'f3d7af')
   }
  }
  if(kind==='cable')cable(m,L,X,detail);
  else if(green)steel(m,L,X,detail);
  else stone(m,L,X,detail)
 }
 return {build}
})();
