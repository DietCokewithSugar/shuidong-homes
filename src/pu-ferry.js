// Local coordinates. Boats move along +x. Bridge traffic follows +y.
const PuFerry=(()=>{
 const {PI,cos,sin,hypot,abs}=Math,signs=[-1,1];
 function liner(m,hi,variant,t){
  const blue='255873',ivory='fff4d4',red=['e94629','ee791b','149989'][variant%3];
  const b=(...v)=>m.box(...v);
  // A raked bow, rounded stern, flared rub rail and three stepped decks.
  function deck(z,h,w,l,x,c,base=.96){
   const rim=[[-.98,.62],[-.88,.94],[-.64,1],[.54,1],[.82,.78],[.96,.4],[1,0],[.96,-.4],[.82,-.78],[.54,-1],[-.64,-1],[-.88,-.94],[-.98,-.62]];
   const v=(j,q)=>[x+rim[j][0]*l*(q?1:base),rim[j][1]*w*(q?1:base),z+q*h];
   for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length;
    m.f(c,.94+rim[i][1]*.06,v(i,0),v(j,0),v(j,1),v(i,1));
    m.f(c,1.06,[x,0,z+h],v(j,1),v(i,1))
   }
  }
  deck(-.12,.89,2.58,7.49,0,'aa3421',.8);
  deck(.77,.7,2.72,7.65,0,ivory);
  deck(1.47,.22,2.79,7.7,0,red);
  for(const s of signs){
   b(-.31,s*2.699,1.24,8.04,.061,.155,blue);
   if(hi)for(let j=-5;j<=5;j++)b(j*.72,s*2.7,1.21,.16,.08,.23,ivory)
  }
  for(let i=0;i<2;i++){
   const x=-.32-.31*i,z=1.69+i*1.62,w=2.16-.3*i,l=5.98-i*.86;
   deck(z,1.38,w,l,x,blue,1);
   deck(z+1.22,.3,w+.28,l+.57,x,ivory);
   deck(z+1.52,.1,w+.32,l+.59,x,red);
   if(hi)for(let s of signs){
    for(let j=0;j<10;j++)b(x+(-.82+j*.15)*l,s*(w+.02),z,.16,.15,1.25,ivory);
    for(let j=0;j<3;j++)b(x+l*(.65+j*.132),s*w*(.956-j*.178),z,.18,.28,1.25,ivory);
    b(x-.48,s*(w+.08),z,1.34*l,.095,.37,ivory);
    b(x-.48,s*(w+.11),z+.51,1.34*l,.084,.045,'ffcd57')
   }
  }
  b(.67,0,4.94,3.51,2.97,.95,blue);b(.67,0,5.89,3.96,3.35,.22,ivory);
  b(-2.9,0,4.94,1.52,1.21,1.59,ivory);b(-2.9,0,6.16,1.59,1.29,.44,red);
  b(-2.9,0,6.6,1.59,1.29,.24,blue);b(.3,0,6.1,.13,.13,1.66,'daa152');
  m.f('fb4233',1,[.27,0,7.74],[-1.11,sin(t*5)*.28,7.49],[-1.18,0,6.88],[.27,0,7.07]);
  for(let s of signs){
   for(let j=0;j<11;j++){
    const r=j/11,y=2.21+3.75*r+.15*sin(5*r-t*4),x=-3.1-14*r;
    m.stripe(x,y*s,x-1.25,s*(y+.26),.025,.15+.09*sin(3*j+t*3),j%3?'b7efdf':'f7fff4')
   }
   for(let j=0;j<13;j++){
    let a=(j+t*3)%13;
    m.box(-6-.96*a,s*(.78+.87*cos(j*3.78)+.15*a),.026,.98,.21,0,'aff3ed')
   }
  }
 }
 function bridge(m,hi){
  const b=(...v)=>m.box(...v),green='218077',teal='155d65',sand='f6dcaf';
  // The road mesh of StreetPlan spans this deck at the same elevation.
  b(0,0,-.62,10.52,25.1,.658,'85694b');b(0,0,.04,10.89,25.4,0,sand);
  for(const s of signs){
   const x=s*4.43;
   b(x,0,.08,.5,24.6,.43,teal);b(x,0,.5,.58,24.64,.22,green);
   const z=t=>2.86+3.46*(1-(t/11)**2);
   const beam=(y1,z1,y2,z2,r,c)=>{
    const dy=y2-y1,dz=z2-z1,k=.5*r/hypot(dy,dz);
    const q=(n,d,f)=>[x+f*.19,(n?y2:y1)-d*k*dz,(n?z2:z1)+d*k*dy];
    for(let f of signs)m.f(c,f<0?.84:1,q(0,-1,f),q(0,1,f),q(1,1,f),q(1,-1,f));
    m.f('85c2a0',1,q(0,1,-1),q(0,1,1),q(1,1,1),q(1,1,-1))
   };
   for(let j=-5;j<5;j++){
    let y=j*2.2,Y=y+2.2;
    beam(y,z(y),Y,z(Y),.58,green);
    beam(y,.62,y,z(y),.23,teal);
    beam(y,j%2?z(y):.62,Y,j%2?.62:z(Y),.26,green);
    if(hi)for(let q=0;q<4;q++)b(x,y+.55*q,.69,.12,.105,.71,'317978')
   }
   if(hi)b(x,0,1.38,.17,22,.1,'95c6a8');
   for(let y of [-11,11]){
    b(x,y,-1.45,2.1,2.12,2.29,'bb9e78');
    b(x,y,.84,1.84,1.84,3.7,'f7dcb1');
    b(x,y,4.54,2.04,2.04,.43,'f6c684');
    b(x,y,4.97,1.68,1.68,.48,'ffeaca');
    b(x,y,5.44,1.26,1.26,.25,green);
    m.leaf(x,y,5.69,.52,1.12,'ffe07d',6);
    for(let side of signs)b(x+side*.5,y+.935,1.21,.19,.16,2.97,'cc9259')
   }
  }
  for(let j=-3;j<=3;j+=2)b(0,j*2.2,5.96-3.46*(j/5)**2,8.97,.34,.39,green);
 }
 function bus(m,hi){
  const b=(...q)=>m.box(...q);
  for(let y of signs){
   for(let x of [-2,1.85]){
    b(x,y*.93,0,.85,.3,.79,'383338');
    if(hi)b(x,y*1.09,.15,.51,.06,.49,'efdaac')
   }
  }
  b(0,0,.48,6.32,2.1,3.27,'de3529');b(0,0,3.75,6.28,2.13,.15,'ffb342');
  b(-.42,0,3.9,3.54,1.33,.13,'fff1c9');
  for(let z of [1.18,2.58]){
   b(0,0,z,6.39,2.16,.87,'2d4f62');
   for(let j=-2;j<=2;j++)b(j*1.19,0,z,.106,2.2,.91,'fef2c2')
  }
  for(let y of signs){
   b(3.18,y*.67,.76,.11,.45,.26,'fff5b8');
   b(-.47,y*1.067,2.08,4.91,.05,.34,'f9c971');
   if(hi)b(2.14,y*1.101,.65,.79,.056,1.44,'26495e')
  }
 }
 return {liner,bridge,bus}
})();
