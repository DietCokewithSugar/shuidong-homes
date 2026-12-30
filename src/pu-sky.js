// Lujiazui. Coordinates are local to each podium so a whole skyline can be
// dressed along the bend of the river without rebuilding the camera transform.
const PuSky=(()=>{
 const {PI,cos,sin,hypot,min,max,round}=Math,tau=PI*2;
 const stone='ffe5b7',rim='fff5db',metal='b5c9d3',steel='65859a',ink='2e4d6c',
  gold='f5aa49',blue='4c90ae',sun='f1bb58',cream='f1e2cd';
 const light=a=>.92+round(15*sin(a-.85))/100;
 function circle(n,r,z,x=0,y=0,a=0){
  return Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n+a),y+r*sin(i*tau/n+a),z])
 }
 function strip(m,p,q,c,l=1){
  for(let i=0,n=p.length;i<n;i++){
   const j=(i+1)%n;
   m.f(c,l*light(tau*(i+.5)/n),p[i],p[j],q[j],q[i])
  }
 }
 function drum(m,z,h,r,c,n=12,t=r,x=0,y=0){
  strip(m,circle(n,r,z,x,y),circle(n,t,z+h,x,y),c);
  m.disk(x,y,z+h,t,t,c,n)
 }
 // Brace ends lie within the two adjoining solids.
 function rod(m,p,q,r,c,n=6,t=r){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],d=hypot(x,y),l=hypot(d,z);
  const C=d?x/d:1,S=d?y/d:0;
  const cap=(a,b)=>Array.from({length:n},(_,i)=>{
   const u=b*cos(i*tau/n),v=b*sin(i*tau/n);
   return [a[0]+C*u*z/l-S*v,a[1]+S*u*z/l+C*v,a[2]-d*u/l]
  });
  strip(m,cap(p,r),cap(q,t),c)
 }
 // Narrow vertical light-box panels are picked up by the street exposure at dusk.
 function theatre(m,p,q,h,color=sun){
  m.f(color,1,p,q,[q[0],q[1],q[2]+h],[p[0],p[1],p[2]+h])
 }
 function pearl(m,hi){
  const n=hi?24:12,red='df2b60';
  drum(m,0,.28,11.85,cream,n);
  drum(m,.28,.21,11.38,rim,n);
  drum(m,.49,.07,10.9,'d99969',n);
  drum(m,.56,.14,10.58,stone,n);
  drum(m,.7,1.4,5.34,'7798ab',n,5.06);
  drum(m,2.1,.48,5.58,rim,n,5.21);
  for(let j=0;j<n;j++){
   const a=tau*j/n;
   if(j%(n/3)===0)continue;
   const at=t=>[5.27*cos(a+t),5.27*sin(a+t),.99];
   theatre(m,at(-1.9/n),at(1.9/n),.89,j%3===0?sun:'527e98')
  }
  for(let i=0;i<3;i++){
   const a=PI/2+tau*i/3,C=cos(a),S=sin(a);
   const at=(r,z)=>[C*r,S*r,z];
   drum(m,.65,.94,1.69,'bf8456',10,1.56,C*9.8,S*9.8);
   drum(m,1.59,.22,1.61,rim,10,1.61,C*9.8,S*9.8);
   rod(m,at(9.8,1.6),at(2.67,14.6),1.28,cream,n/2,1.01);
   rod(m,at(9.57,2),at(9.28,2.56),1.38,gold,8);
   rod(m,at(2.13,2.54),at(2.13,42),1.23,rim,hi?12:8);
   if(hi){
    rod(m,at(3.28,2.56),at(3.28,41),.15,steel,5);
    for(let j of [-1,1]){
     const point=(r,h)=>[C*r-j*S*.99,S*r+j*C*.99,h];
     rod(m,point(9.67,1.7),point(3.5,13),.19,metal,5)
    }
   }
  }
  rod(m,[0,0,39],[0,0,58],1.31,metal,n,.96);
  rod(m,[0,0,18],[0,0,40],1.1,'397492',8);
  for(let z of [24.5,29.1,33.7]){
   drum(m,z,.38,2.63,'bd6f51',n);
   drum(m,z+.38,.39,2.82,rim,n);
   drum(m,z+.77,.36,2.77,'e84c5e',n);
   drum(m,z+.48,.43,.89,sun,8,.89,0,3.29)
  }
  // Mirrored scales alternate across the sphere. Silvery bands frame a
  // continuous observation deck, with a sun glint facing the river.
  function orb(z,r,N,small){
   const lat=hi&&!small?[-.95,-.84,-.66,-.47,-.28,-.13,.04,.25,.44,.59,.76,.88,.96]:[-.95,-.72,-.44,-.17,.05,.36,.64,.85,.96];
   const point=(i,v)=>[r*cos(v*PI/2)*cos(i*tau/N),r*cos(v*PI/2)*sin(i*tau/N),z+r*sin(v*PI/2)];
   for(let j=1;j<lat.length;j++){
    const a=lat[j-1],b=lat[j],v=(a+b)*.5;
    const color=v<-.43?'c82959':v<-.09?'e63864':v<.33?'f43175':v<.49?'ff6c8d':rim;
    for(let i=0;i<N;i++){
     const u=i+.5*(j%2),w=i+.5*(1-j%2);
     const L=.87+round(24*sin(tau*(i+.5)/N-.78)+17*v)/100;
     const c=(j+i)%7===2&&!small&&v>0&&v<.45?'ff87ae':color;
     m.f(c,L,point(u,a),point(u+1,a),point(w+1,b));
     m.f(c,L+.09,point(u,a),point(w+1,b),point(w,b))
    }
   }
   if(!small){
    for(const v of [-.22,.18]){
     drum(m,z+v*r,.052*r,1.017*r,rim,N);
     drum(m,z+(v+.052)*r,.035*r,1.016*r,'b73e59',N)
    }
    const p=circle(N,r*.969,z-.29*r),q=circle(N,r*.969,z+.29*r,0,0,PI/N);
    for(let i=0;i<N;i++){
     const at=t=>[r*1.006*cos(t*tau/N),r*1.006*sin(t*tau/N),z-r*.024];
     theatre(m,at(i-.22),at(i+.22),r*.048)
    }
    if(hi)for(let i=0;i<N;i++){
     // The diagonal glints follow the curvature, ending at the deck rails.
     const mid=point(i+.25,0);mid[0]*=1.01;mid[1]*=1.01;
     rod(m,p[i],mid,r*.009,rim,4);rod(m,mid,q[i],r*.009,rim,4);
     const alt=point(i-.25,0);alt[0]*=1.01;alt[1]*=1.01;
     rod(m,p[i],alt,r*.009,stone,4);rod(m,alt,q[(i+N-1)%N],r*.009,stone,4)
    }
    drum(m,z+r*.59,.12*r,.852*r,metal,N,.78*r);
    drum(m,z+r*.71,.038*r,.78*r,rim,N,.745*r);
    drum(m,z+r*.748,.078*r,.69*r,ink,N,.61*r)
   }
  }
  orb(15.3,6.2,n,false);
  orb(41.4,5.34,n,false);
  orb(56.08,2.16,hi?16:10,true);
  drum(m,47,.45,1.57,red,n);
  drum(m,51,.54,1.4,rim,n);
  drum(m,57.67,.5,1.42,sun,n,.88);
  for(let i=0;i<7;i++){
   const r=.85-.103*i;
   drum(m,58.17+i*2.26,2.26,r,i%2?rim:red,8,r-.103)
  }
  for(let z of [60.24,64.76])drum(m,z,.28,z<62?1.25:.9,red,10)
 }
 // Soft triangular floor plate rotates as it tapers. The three opaque
 // vertical seams and the sloping parapet track the very same envelope.
 function tower(m,hi){
  const N=hi?33:18,H=hi?36:22;
  drum(m,0,.68,9.85,cream,N,9.61);
  drum(m,.68,2.35,9.33,ink,N);
  drum(m,3.03,.69,9.68,rim,N,9.45);
  for(let i=0;i<N;i++){
   const x=9.41*cos(i*tau/N),y=9.41*sin(i*tau/N);
   rod(m,[x,y,.67],[x,y,3.04],.167,i%3?stone:gold,4)
  }
  function point(i,t,f=1){
   const a=i*tau/N,b=a+2.12*t-.36;
   const r=(8.39-3.38*t)*(1+.088*cos(a*3))*f;
   return [r*cos(b),r*sin(b),3.7+t*79.88+2.42*cos(b+1.82)*t**7]
  }
  function wall(t,u,band){
   const p=Array.from({length:N},(_,i)=>point(i,t));
   const q=Array.from({length:N},(_,i)=>point(i,u));
   for(let i=0;i<N;i++){
    const j=(i+1)%N;
    const b=(i+.5)*tau/N+2.12*(t+u)*.5-.36;
    const spec=max(0,sin(b+.59-.3*cos(i*tau/N*3)))**10;
    const key=round(30*spec+21*sin(b-.78))/100;
    const color=band||(i%(N/3)===0?'bfd9e7':'578aaa');
    m.f(color,.9+key,p[i],p[j],q[j],q[i])
   }
  }
  for(let j=0;j<H;j++){
   wall(j/H,(j+.83)/H);
   wall((j+.83)/H,(j+1)/H,hi?'b9d7df':'94b6c9')
  }
  // Flared metal nosing above the double-height sky gardens.
  for(const t of [.172,.374,.573,.759,.916,1]){
   const ring=(z,r)=>Array.from({length:N},(_,i)=>point(i,z,r));
   const a=ring(t-.022,1.019),b=ring(t-.009,1.05),c=ring(t,1.025);
   strip(m,a,b,steel);strip(m,b,c,rim);
   strip(m,c,ring(t,1),cream);
   for(let i=0;i<N;i++){
    const a=point(i,t-.015,1.046),b=point(i+1,t-.015,1.046);
    theatre(m,a,b,.42,i%4===2?'4884a2':sun)
   }
  }
  for(let j=0;j<3;j++){
   const a=j*N/3;
   for(let k=0;k<H;k++){
    const t=k/H,u=(k+1)/H;
    const p=(i,w,f)=>point(a+i*N/33,w,f);
    m.f(ink,.95,p(-.39,t,1.045),p(-.13,t,1.06),p(-.13,u,1.06),p(-.39,u,1.045));
    m.f(rim,1,p(-.13,t,1.06),p(.6,t,1.047),p(.6,u,1.047),p(-.13,u,1.06));
    if(hi)for(let i=1;i<N/3;i++)
     m.f('dff0ef',.88,p(i,t,1.006),p(i+.069,t,1.006),p(i+.069,u,1.006),p(i,u,1.006))
   }
  }
  for(let i=0;i<N;i++){
   const j=(i+1)%N,p=point(i,1),q=point(j,1),a=point(i,1,.84),b=point(j,1,.84);
   const low=p=>[p[0],p[1],81];
   m.f(rim,1,p,q,b,a);m.f(steel,.86,a,b,low(b),low(a));m.f(ink,.94,low(a),low(b),[0,0,81])
  }
  drum(m,81,.31,2.97,metal,12,2.91);
  drum(m,81.31,.24,2.39,steel,12);
 }
 // Four canted glass planes, split at the observation bridge. The space
 // between the pylons is empty all the way through the building.
 function swfc(m,hi){
  const sides=[-1,1],floors=hi?31:19;
  const X=z=>7.78-z*.046+.00049*z*z;
  const Y=z=>5.67-z*.066;
  const width=z=>.25+.75*((z-32)/32)**2;
  const edge=z=>3.77+(z-60)*.194;
  m.box(0,0,0,16.07,11.82,.51,stone);
  m.box(0,0,.51,15.28,11.36,2.8,ink);
  m.box(0,0,3.31,15.81,11.1,.45,rim);
  for(let i=-3;i<=3;i++){
   m.box(i*2.27,5.64,.51,.27,.24,2.8,metal);
   if(i<3)theatre(m,[i*2.27+.26,5.69,1.29],[i*2.27+2.01,5.69,1.29],1.47,blue)
  }
  for(const s of sides){
   const p=(x,z,d=0)=>[x,s*(Y(z)+d),z];
   function panel(a,b,c,d,z,u,color,v=1,o=0){
    m.f(color,v,p(a,z,o),p(b,z,o),p(d,u,o),p(c,u,o))
   }
   function row(z,u,band){
    const w=X(z),v=X(u),a=w*width(z),b=v*width(u);
    const n=hi?6:4;
    for(let i=0;i<n;i++){
     const l=i*2/n-1,r=l+2/n;
     panel(l*a,r*a,l*b,r*b,z,u,band||'58a8d9',.88+.085*i)
    }
    for(const k of sides){
     panel(k*a,k*w,k*b,k*v,z,u,band?'98c4d9':'447ca7',k>0?.9:1.08);
     panel(k*w,k*(w-.25),k*v,k*(v-.25),z,u,rim,1,.022);
     panel(k*a,k*(a-.27),k*b,k*(b-.27),z,u,cream,1,.028)
    }
   }
   for(let i=0;i<floors;i++){
    const z=3.76+i*56.24/floors,u=z+56.24/floors;
    row(z,z+.86*(u-z));row(z+.86*(u-z),u,'b6e0ed');
    if((i+2)%4===0)for(let j=-4;j<4;j++){
     const x=j*X(z)/4;
     theatre(m,p(x+.11,z+.31,.043),p(x+X(z)/4-.11,z+.31,.043),.41,(i+j)%5===0?sun:blue)
    }
    m.f('497295',.84,[s*X(z),-Y(z),z],[s*X(z),Y(z),z],[s*X(u),Y(u),u],[s*X(u),-Y(u),u]);
    if(hi)for(let j=-5;j<=5;j++)
     panel(j*X(z)/6,j*X(z)/6+.051,j*X(u)/6,j*X(u)/6+.051,z,u,'c4e1eb',.97,.015)
   }
   for(let i=0;i<5;i++){
    const a=60+i*1.78,b=a+1.78;
    for(const k of sides){
     panel(k*edge(a),k*X(a),k*edge(b),k*X(b),a,b,'5291c5');
     panel(k*edge(a),k*X(a),k*edge(b),k*X(b),a,a+.21,metal,1,.029);
     panel(k*edge(a),k*(edge(a)+.35),k*edge(b),k*(edge(b)+.35),a,b,steel,1,.049);
     panel(k*X(a),k*(X(a)-.31),k*X(b),k*(X(b)-.31),a,b,rim,1,.03)
    }
    m.f(steel,1,[s*X(a),-Y(a),a],[s*X(a),Y(a),a],[s*X(b),Y(b),b],[s*X(b),-Y(b),b]);
    m.f(steel,.79,[s*edge(a),-Y(a),a],[s*edge(a),Y(a),a],[s*edge(b),Y(b),b],[s*edge(b),-Y(b),b])
   }
   panel(-X(60),X(60),-X(60),X(60),59.57,60,rim,1,.05)
  }
  m.box(0,0,60,2*X(60),2*Y(60),0,metal);
  m.box(0,0,68.9,14.2,2.43,.56,steel);
  m.f(ink,.8,[-7.1,-1.21,68.9],[7.1,-1.21,68.9],[7.1,1.21,68.9],[-7.1,1.21,68.9]);
  m.box(0,0,69.46,14.16,2.36,1.85,'7ec4e9');
  m.box(0,0,71.31,14.29,2.42,.69,rim);
  for(const s of sides)for(let j=-6;j<6;j++){
   const y=s*1.205;
   theatre(m,[j*1.16+.05,y,69.78],[j*1.16+1.08,y,69.78],.94,blue)
  }
 }
 // Eight-sided steel steps progressively shorten towards the spire.
 function jinmao(m,hi){
  const n=8;
  const ring=(r,z)=>circle(n,r,z,0,0,PI/8);
  function belt(r,z,h,color,t=r){
   const p=ring(r,z),q=ring(t,z+h);
   strip(m,p,q,color);
   for(let i=0;i<n;i++)m.f(color,1.06,q[i],q[(i+1)%n],[0,0,z+h])
  }
  belt(8.98,0,.56,cream);
  belt(8.78,.56,2.05,steel);
  belt(8.86,2.61,.65,stone);
  let z=3.26;
  for(const [r,h,nf] of [[8.26,14,7],[7.59,9.3,5],[6.82,7.49,4],[6.08,6.12,3],[5.15,4.63,2],[4.23,3.98,2],[3.49,3.1,2],[2.68,2.62,1]]){
   const a=ring(r,z),d=(h-.4)/nf;
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    const at=(t,v,f=1)=>[(a[i][0]*(1-t)+a[j][0]*t)*f,(a[i][1]*(1-t)+a[j][1]*t)*f,v];
    const pane=(l,u,v,w,c,f=1)=>m.f(c,light((i+1)*tau/n),at(l,v,f),at(u,v,f),at(u,w,f),at(l,w,f));
    for(let k=0;k<nf;k++){
     const v=z+k*d;
     pane(0,1,v,v+d*.19,'c69163');pane(0,1,v+d*.19,v+d,k%3===1?'476681':'4e7292')
    }
    if(hi)for(let k=1;k<6;k++)pane(k/6-.016,k/6+.016,z,z+h-.4,metal,1.009);
    const half=r>5?.11:.085;
    pane(.5-half,.5+half,z,z+h-.4,stone,1.021);
    pane(.5-half*.48,.5+half*.48,z,z+h-.4,'b68959',1.028);
    const t=ring(r+.17,z)[i],u=ring(r+.17,z+h-.22)[i];
    rod(m,t,u,r<5?.16:.25,i%2?rim:stone,4)
   }
   belt(r+.22,z+h-.4,.4,cream,r+.14);
   z+=h
  }
  belt(2.23,z,2.26,steel,1.24);
  for(let i=0;i<8;i++){
   const a=ring(2.46,z)[i],b=ring(.84,z+3.1)[i];
   rod(m,a,b,.18,stone,4,.11)
  }
  drum(m,z+2.14,.98,1.26,rim,8,.86);
  drum(m,z+3,.35,.99,gold,8);
  drum(m,z+3.35,64-z-3.35,.51,rim,8,.095)
 }
 function dome(m,hi){
  const n=hi?24:14;
  m.box(0,0,0,23.97,13.98,.37,cream);
  for(const s of [-1,1]){
   m.box(8.99*s,-1.3,.37,5.6,9.7,4.78,'f4cc95');
   for(let z of [1.27,3.24]){
    for(let i=-1;i<=1;i++)
     m.box(s*9+i*1.62,3.57,z,1.1,.12,1.57,blue);
    for(let i=-2;i<=2;i++)
     m.box(s*11.8,-1.3+i*1.8,z,.1,1.2,1.57,blue)
   }
   m.box(8.99*s,-1.3,5.15,5.94,10.22,.39,rim);
   m.box(8.99*s,-1.3,5.54,5.21,9.39,.22,steel);
   if(hi){
    m.box(8.99*s,-1.3,5.76,3.51,4.93,.46,metal);
    for(let j=-1;j<=1;j++)m.box(s*9,-1.3+j*1.12,6.22,2.78,.76,.12,'748498');
    for(let j=-2;j<=2;j++)m.box(s*9+j*1.34,3.72,.37,.25,.28,4.78,rim)
   }
  }
  drum(m,.37,4.22,6.55,'3b7a9b',n);
  for(let z of [.52,2.24,4.48])drum(m,z,.29,6.93,stone,n);
  for(const p of circle(n,6.58,.45))
   rod(m,p,[p[0],p[1],4.68],.129,rim,5);
  const ribs=hi?7:4;
  function roof(i,f,scale=1){
   const a=tau*i/n,b=f*1.43;
   return [cos(a)*6.62*cos(b)*scale,sin(a)*6.62*cos(b)*scale,4.77+sin(b)*5.68*scale]
  }
  for(let i=0;i<n;i++)for(let j=0;j<ribs;j++){
   const a=j/ribs,b=(j+1)/ribs;
   m.f(i%4===0?'4c91b3':'4881a2',light(i*tau/n)+.28*a,roof(i,a),roof(i+1,a),roof(i+1,b),roof(i,b));
   m.f(rim,1,roof(i,a,1.005),roof(i+.078,a,1.005),roof(i+.078,b,1.005),roof(i,b,1.005));
   m.f(metal,1.14,roof(i,a,1.01),roof(i+1,a,1.01),roof(i+1,a+.017,1.01),roof(i,a+.017,1.01))
  }
  drum(m,10.34,.28,1.07,stone,12,.82);
  drum(m,10.62,.41,.75,'65a4bf',12,.45)
 }
 // Economical perimeter elevations for the smaller offices on Century Avenue.
 function office(m,hi,variant=0){
  const v=Math.abs(variant|0);
  const [wall,window,cap]=[
   [stone,'507795','cc8561'],[rim,'4b7e97','d5916e'],['efe1d1','6099ac',steel],
   ['efce9f','4b7796','9c6f62'],['e8e6dc','42789b','c98a5c']
  ][v%5];
  const h=10+(v*11)%18,w=8+v%3,d=8+Math.floor(v/3)%3,c=v%2?2:3;
  m.box(0,0,0,w+.92,d+.92,.56,wall);
  m.box(0,0,.56,w,d,h-.56,window);
  for(const s of [-1,1]){
   for(const t of [-1,1])m.box(s*(w/2-.22),t*(d/2-.22),.56,.68,.68,h-.56,wall);
   const plank=(u,l,z,a,b,material)=>{
    m.f(material,s>0?1:.92,[u,s*(d/2+.03),z],[u+a,s*(d/2+.03),z],[u+a,s*(d/2+.03),z+b],[u,s*(d/2+.03),z+b]);
    m.f(material,s>0?.83:.92,[s*(w/2+.03),l,z],[s*(w/2+.03),l+a,z],[s*(w/2+.03),l+a,z+b],[s*(w/2+.03),l,z+b])
   };
   for(let j=1;j<c;j++)plank(w*(j/c-.5)-.18,d*(j/c-.5)-.18,.57,.36,h-.57,wall);
   const n=min(hi?10:6,round(h/2.44));
   for(let k=1;k<n;k++){
    const z=k*h/n;
    const u=w/2+.06,l=d/2+.06;
    m.f(wall,s>0?.91:.86,[-u,s*l,z],[u,s*l,z],[u,s*l,z+.29],[-u,s*l,z+.29]);
    m.f(wall,s>0?.8:.91,[s*u,-l,z],[s*u,l,z],[s*u,l,z+.29],[s*u,-l,z+.29]);
    if(!hi&&k%2)for(let j of [-1,1]){
     const x=s*(w/2+.017),y=s*(d/2+.017);
     theatre(m,[j*w*.26-1.03,y,z+.44],[j*w*.26+1.03,y,z+.44],1.14,window);
     theatre(m,[x,j*d*.26-1.03,z+.44],[x,j*d*.26+1.03,z+.44],1.14,window)
    }
    if(hi)for(let i=0;i<c;i++){
     const a=w*(i/c-.5)+.49,b=d*(i/c-.5)+.49,j=w/c-.98,t=d/c-.98,y=s*(d/2+.02),x=s*(w/2+.02),o=z+.29,p=o+h/n-.37;
     const glow=(i+v+k)%4===0?'548ca4':window;
     m.f(glow,.98,[a,y,o],[a+j,y,o],[a+j,y,p],[a,y,p]);
     m.f(glow,.88,[x,b,o],[x,b+t,o],[x,b+t,p],[x,b,p])
    }
   }
  }
  m.box(0,0,h,w+.51,d+.51,.46,wall);
  m.box(0,0,h+.46,w-.71,d-.71,.19,cap);
  m.box(-.5,.74,h+.65,w*.52,d*.49,1.35,wall);
  m.box(-.5,.74,h+2.01,w*.46,d*.43,hi?.1:0,metal);
  if(hi){
   m.box(0,d*.5+.32,2.27,4.31,1.28,.3,stone);
   for(let s of [-1,1])m.box(s*1.87,d*.5+.82,.28,.28,.28,2.1,steel);
   for(let i=-1;i<=1;i++)m.box(-.5+i,.74,h+2.11,.58,1.5,.12,steel)
  }
 }
 return {pearl,tower,jinmao,swfc,dome,office}
})();
