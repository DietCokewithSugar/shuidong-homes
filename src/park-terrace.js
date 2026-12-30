// Bethesda Terrace and Bow Bridge. Water, oars and the rower's hands share
// their rest points with the static models. All time values are in seconds.
const ParkTerrace=(()=>{
 const {PI,cos,sin,hypot,abs,max}=Math,S=[-1,1],tau=PI*2;
 const white='fff4da',cream='ffe1af',gold='eaa452',stone='efa970',shade='b16943',
  dark='174744',patina='277569',jade='35907a',pool='219da9',foam='e3fcf6';
 // A surface of revolution, including lips, flutes and down-facing reveals.
 function turn(m,x,y,n,profile){
  for(let i=0;i<n;i++){
   const a=tau*i/n,b=tau*(i+1)/n,lit=.918-.148*cos(a)+.114*sin(a);
   const p=(r,z,u)=>[x+r*cos(u),y+r*sin(u),z];
   for(let j=1;j<profile.length;j++){
    const [r,z]=profile[j-1],[R,Z,c]=profile[j];
    const l=(Z===z?R<r?1.04:.73:lit);
    if(!R)m.f(c,l,p(r,z,a),p(r,z,b),[x,y,Z]);
    else if(!r)m.f(c,l,[x,y,z],p(R,Z,a),p(R,Z,b));
    else m.f(c,l,p(r,z,a),p(r,z,b),p(R,Z,b),p(R,Z,a))
   }
  }
 }
 // A small tapered rod with optional faceting around the long axis.
 function rod(m,a,b,r,R,c,n=3){
  const [x,y,z]=a,u=b[0]-x,v=b[1]-y,w=b[2]-z;
  const d=hypot(u,v),l=hypot(d,w);
  const e=d?[v/d,-u/d,0]:[1,0,0],f=d?[w*u/(l*d),w*v/(l*d),-d/l]:[0,1,0];
  const p=(t,i)=>a.map((k,j)=>t*b[j]+(1-t)*k+(r+(R-r)*t)*(cos(i*tau/n)*e[j]+sin(i*tau/n)*f[j]));
  for(let i=0;i<n;i++)m.f(c,.91+.15*sin((i+.3)*tau/n),p(0,i),p(0,i+1),p(1,i+1),p(1,i))
 }
 function urn(m,x,y,z,hi){
  const p=[[.38,z],[.24,z+.23,cream],[.63,z+.66,white],[.65,z+.84,white],[0,z+.84,'569026']];
  if(hi)p.splice(3,0,[.69,z+.68,gold],[.7,z+.75,cream]);
  turn(m,x,y,hi?9:5,p);
  m.leaf(x,y,z+.69,.51,.85,'71912b',hi?6:4);
  if(hi)for(let j=0;j<4;j++)
   m.leaf(x+.41*cos(j*1.56),y+.4*sin(j*1.56),z+.88,.29,.58,j%2?'f74941':'ffac28',4);
  else m.leaf(x-.16,y+.12,z+.99,.364,.59,'f75429',4)
 }
 // A leisurely walk or a pause at the railing. Torso and legs share
 // a slightly shifted hip so the silhouettes vary along the promenade.
 function visitor(m,x,y,z,key,hi){
  const colors=['dd3728','255485','f48a24','fbf1d4','118879','b73949','f5c536'];
  const coat=colors[key%7],skin=key%3?'efac74':'b96a42';
  const d=key%2?-1:1,L=key%4?.97:.798;
  const p=(a,b,h)=>[x+L*d*a,y+L*b,z+h*L];
  const stride=key%3?.211:.056;
  for(const t of S){
   const a=p(t*stride,.093*t,.031),hip=p(-.014,.085*t,.778);
   rod(m,a,hip,L*.106,L*.133,'37404f');
   if(hi){
    m.box(a[0]+.05*d,a[1],z,L*.31,L*.165,L*.154,'453437');
    const arm=p(.078,t*.226,1.331),hand=p(-t*stride,t*.287,.82);
    rod(m,arm,hand,.116,.079,coat);
    m.leaf(hand[0],hand[1],hand[2]-.104,.096,.186,skin,4)
   }
  }
  rod(m,p(0,0,.669),p(.06,0,1.417),L*(key%3?.242:.364),L*.244,coat,hi?6:4);
  m.leaf(x+.099*d,y,z+1.399*L,.248*L,.525*L,skin,hi?6:4);
  m.leaf(x+.047*d,y,z+1.647*L,.27*L,.372*L,key%4?'61362b':'c67224',hi?5:4);
  if(hi&&key%3===1){
   m.disk(x+.144*d,y,z+1.831*L,.368*L,.341*L,cream,6);
   m.leaf(x+.08*d,y,z+1.78*L,.242*L,.326*L,cream,5)
  }
 }
 function angel(m,hi){
  const n=hi?10:6;
  // Flowing skirt with a rippled hem, raised wings and a lowered blessing hand.
  for(let i=0;i<n;i++){
   const p=(j,h,r)=>{
    const a=j*tau/n;
    return [r*cos(a)+.135*(1-h),6+.77*r*sin(a)-.39*(1-h),5.29+h*2.09+.16*(1-h)*sin(a*3+.51)]
   };
   const l=.83+.17*sin(i*tau/n)-.11*cos(i*tau/n);
   m.f(i%2?jade:patina,l,p(i,0,.99),p(i+1,0,.99),p(i+1,1,.399),p(i,1,.399));
   if(hi){
    const t=i+.31;
    m.f('5da58a',l,p(i,0,1.03),p(t,0,1.03),p(t,1,.43),p(i,1,.43))
   }
  }
  m.leaf(0,6,7.11,.64,1.74,patina,n);
  m.leaf(-.035,6.13,8.56,.425,1.01,jade,n);
  m.leaf(.026,5.97,8.91,.459,.798,'17534c',n);
  m.leaf(0,5.73,9.45,.233,.444,'174541',5);
  for(const s of S){
   const shoulder=[s*.387,6.08,8.13],elbow=[1.01*s,6.44,7.71+s*.14],wrist=[s*1.195,6.888,7.36+s*.33];
   rod(m,shoulder,elbow,.281,.177,patina,hi?6:4);
   rod(m,elbow,wrist,.164,.107,jade,hi?6:4);
   m.leaf(...wrist,.14,.221,jade,4);
   const root=[s*.326,5.84,7.96],knee=[s*1.312,5.524,9.055],tip=[s*3.02,5.24,9.591];
   m.f(jade,.93,root,knee,tip,[1.82*s,5.69,8.148]);
   m.f(patina,.83,root,[1.84*s,5.69,8.148],[1.4*s,5.87,7.53]);
   rod(m,root,knee,.239,.191,jade);
   rod(m,knee,tip,.19,.038,patina);
   const count=hi?9:5;
   for(let j=0;j<count;j++){
    const t=j/count,x=3.1-1.918*t;
    const a=[s*(1.807-1.24*t),5.69,9.065-1.128*t];
    const b=[x*s,5.52+.42*t,9.5-2.735*t+.44*t*t];
    m.f(j%2?jade:patina,1,a,b,[b[0]-s*.451,b[1]+.073,b[2]-.211],[a[0]-.21*s,a[1]+.076,a[2]-.281]);
    if(hi)rod(m,a,b,.102,.034,'529b7f')
   }
  }
 }
 function plaza(m,hi){
  const n=hi?60:32,at=(a,r,z)=>[r*cos(a),6+r*sin(a),z];
  const rim=(r,z,c)=>m.disk(0,6,z,r,r,c,n);
  rim(15.95,.128,white);
  rim(15.61,.145,'d67756');
  rim(13.8,.158,cream);
  rim(13.54,.17,'e68b61');
  rim(9.78,.181,cream);
  rim(9.52,.193,'c06446');
  for(let i=0;i<16;i++){
   const a=tau*i/16;
   m.f(cream,1,at(a-.013,7.64,.21),at(a+.013,7.64,.21),at(a+.009,15.8,.21),at(a-.009,15.8,.21));
   const q=a+PI/16;
   m.f('f6ce9d',1,at(q,9.626,.202),at(q+.102,11.476,.202),at(q,13.58,.202),at(q-.102,11.476,.202));
   m.f('ca6849',1,at(q,10.216,.219),at(q+.073,11.476,.219),at(q,13.02,.219),at(q-.073,11.476,.219));
   if(hi){
    m.f('fce2b8',1,at(q,10.98,.237),at(q+.041,11.476,.237),at(q,11.98,.237),at(q-.041,11.476,.237));
    for(let j=-1;j<=1;j++){
     const p=at(q+j*.094,14.68,.198);
     m.disk(...p,.385,.385,j?'f7c291':cream,6)
    }
   }
  }
  // Stone coping and turquoise water meet at the base of the bronze fountain.
  turn(m,0,6,n,[[8.18,.201],[8.18,.411,shade],[7.7,.411,cream],[7.7,1.011,stone],[7.84,1.136,white],
   [7.14,1.136,cream],[7.14,.89,shade],[6.37,.89,'3abfc0'],[0,.89,pool]]);
  const bowl=hi?28:16;
  turn(m,0,6,bowl,[[2.519,.886],[2.049,1.17,'145963'],[1.926,1.24,gold],
   [1.49,1.38,dark],[1.328,2.095,patina],[2.941,2.37,dark],[3.032,2.54,gold],[2.842,2.54,cream],
   [2.77,2.49,patina],[1.24,2.49,pool],[1.16,2.62,gold],[1.06,2.82,dark],[.824,3.94,patina],
   [1.17,4.129,gold],[2.361,4.356,dark],[2.43,4.62,patina],[2.57,4.721,gold],[2.41,4.761,cream],
   [2.29,4.697,pool],[.73,4.697,pool],[.842,4.95,dark],[.674,5.32,gold],[0,5.32,patina]]);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   rod(m,at(a,1.04,2.72),at(a,.87,4.04),.146,.081,hi?gold:jade);
   if(hi){
    m.leaf(...at(a,1.53,1.19),.41,.97,jade,6);
    m.leaf(...at(a,1.185,3.65),.29,.67,patina,6)
   }
  }
  angel(m,hi)
 }
 function terrace(m,hi){
  plaza(m,hi);
  const b=m.box.bind(m);
  for(const [x,y,k] of [[-8.04,1.24,4],[7.6,11.66,2],[10.91,8.07,3],[-4.68,14.328,1],[1.44,-4.11,5]]){
   visitor(m,x,y,.225,k,hi);
   if(hi&&k%2)visitor(m,x+.86,y-.365,.225,k+2,hi)
  }
  for(const [x,y,k] of [[-10.83,-14.26,3],[4.76,-11.13,4],[6.01,-11.29,0],[11.89,-15.312,1]])
   visitor(m,x,y,6.884,k,hi);
  if(hi)for(const [x,y,k] of [[-2.43,-15.722,0],[-3.12,-16.115,6],[-12.12,-13.76,5],[-.921,-11.517,2]])
   visitor(m,x,y,6.884,k,hi);

  // Recessed passage and four vaulted openings below the upper walk.
  b(0,-15.258,0,38.9,10.446,.183,'d78f62');
  b(0,-19.8,.183,38.9,1.69,5.85,'c97c50');
  b(0,-15.246,5.98,39.18,10.812,.678,stone);
  b(0,-15.239,6.658,39.44,10.966,.19,cream);
  b(0,-15.43,6.848,38.46,9.18,.032,'e49760');
  for(let i=-2;i<=2;i++){
   const x=4.72*i;
   b(x,-14.55,.17,1.092,9.247,5.88,'ce794b');
   b(x,-9.9,.188,1.496,1.01,.49,stone);
   b(x,-9.91,.677,1.226,.91,2.78,cream);
   b(x,-9.91,3.457,1.559,1.121,.293,white);
   b(x,-9.91,3.75,1.17,.85,2.28,stone);
   if(hi){
    for(const s of S)rod(m,[x+.406*s,-9.41,.66],[x+.406*s,-9.41,3.5],.178,.145,white,7);
    b(x,-9.452,4.605,.63,.21,1.03,cream)
   }
  }
  const n=hi?14:7;
  for(let i=-2;i<2;i++){
   const mid=(i+.5)*4.72;
   const p=(j,r,y)=>[mid+r*cos(PI*j/n),y,3.75+r*sin(PI*j/n)];
   const up=j=>[mid+1.833*cos(j*PI/n),-9.73,6.098];
   for(let j=0;j<n;j++){
    m.f('b96c42',.824,p(j,1.833,-9.73),p(j+1,1.833,-9.73),p(j+1,1.833,-19.11),p(j,1.833,-19.11));
    m.f(stone,.938,p(j,1.833,-9.73),p(j+1,1.833,-9.73),up(j+1),up(j));
    m.f(j%2?white:cream,1,p(j,1.798,-9.327),p(j+1,1.798,-9.327),p(j+1,2.164,-9.327),p(j,2.164,-9.327));
    m.f(cream,.84,p(j,1.798,-9.327),p(j+1,1.798,-9.327),p(j+1,1.833,-9.73),p(j,1.833,-9.73))
   }
   if(hi){
    b(mid,-9.412,5.389,.424,.42,.691,white);
    for(let k=0;k<5;k++)b(mid,-10.96-k*1.53,.19,3.634,.159,.03,cream);
    b(mid,-12.849,4.827,.125,.125,1.031,dark);
    m.leaf(mid,-12.849,4.311,.399,.866,'ffd872',6)
   }
  }
  // Light and dark paving bands follow the upper walk.
  for(const s of S){
   b(0,-15.43+3.45*s,6.889,37.68,.22,0,cream);
   b(18.75*s,-15.43,6.889,.211,7.012,0,cream);
   b(0,-15.43+2.988*s,6.89,36.792,.142,0,shade);
   if(hi)for(let j=-8;j<=8;j++){
    const x=j*2.076,y=-15.43+s*1.43;
    m.f('cd7250',1,[x-.817,y,6.912],[x,y-.935,6.912],[x+.817,y,6.912],[x,y+.935,6.912]);
    m.f('f7b97d',1,[x-.631,y,6.92],[x,y-.708,6.92],[x+.631,y,6.92],[x,y+.708,6.92])
   }
  }
  for(const side of S){
   b(14.683*side,-14.738,.183,9.563,9.936,5.854,'d78450');
   // Stair treads spread out at the foot of the flight.
   const v=(t,s,h=0)=>[side*(14.229+4.66*t+s*4.272),-10.315+9.64*t,6.85-6.63*t+h];
   const steps=hi?20:13;
   for(let j=0;j<steps;j++){
    const a=j/steps,d=(j+1)/steps;
    const f=s=>v(d,s,6.63/steps);
    m.f(j%2?'eeaf76':'fac58b',1.04,v(a,-1),v(a,1),f(1),f(-1));
    m.f(shade,1,f(-1),f(1),v(d,1),v(d,-1));
    if(hi)m.f(white,1,v(d-.009,-1,6.63/steps-.043),v(d-.009,1,6.63/steps-.043),v(d,1,6.63/steps+.017),v(d,-1,6.63/steps+.017))
   }
   for(const s of S){
    const a=v(0,s),c=v(1,s),d=v(0,s,1.128),e=v(1,s,1.128);
    m.f(stone,.895,[a[0],a[1],.11],[c[0],c[1],.11],e,d);
    rod(m,d,e,.428,.428,cream,4);
    rod(m,v(0,s,.754),v(1,s,.754),.211,.211,shade,4);
    if(hi){
     for(let j=1;j<steps;j+=2){
      const [x,y,z]=v(j/steps,s);
      b(x,y,z+.131,.51,.47,1.186,cream)
     }
    }
    for(const t of [0,1]){
     const [x,y,z]=v(t,s);
     b(x,y,.171,1.27,1.31,z+1.647,stone);
     b(x,y,z+1.818,1.619,1.61,.336,white);
     b(x,y,z+2.154,1.22,1.31,.348,cream);
     if(t===0||hi)urn(m,x,y,z+2.502,hi)
    }
   }
  }
  for(const y of [-20.254,-10.183]){
   const a=y< -15?19.31:9.88;
   b(0,y,6.85,a*2,.56,.41,stone);
   b(0,y,8.166,a*2,.609,.276,cream);
   const cnt=hi?Math.ceil(a*3):Math.ceil(a*2);
   for(let j=0;j<=cnt;j++){
    const x=a*(2*j/cnt-1);
    if(hi)turn(m,x,y,5,[[.229,7.26],[.148,7.45,cream],[.226,7.778,white],[.157,8.19,cream]]);
    else b(x,y,7.26,.344,.361,.926,cream)
   }
   for(const x of [-a,0,a]){
    b(x,y,6.899,.921,.81,1.685,cream);
    b(x,y,8.584,1.044,1.098,.223,white)
   }
  }
  for(const s of S){
   b(s*19.116,-15.047,6.823,.729,10.392,1.197,stone);
   b(s*19.116,-15.047,8.02,.93,10.582,.287,cream)
  }
 }
 function fountain(m,t,hi){
  const count=hi?16:10,n=hi?8:5;
  for(let i=0;i<count;i++){
   const a=tau*i/count,q=t*.88+i*.127;
   const at=(u,v=0)=>{
    const r=2.317+1.93*u+.09*sin(q*4)*u;
    const z=4.766+.967*u-4.828*u*u;
    return [r*cos(a)-v*sin(a),6+r*sin(a)+v*cos(a),z]
   };
   for(let j=0;j<n;j++){
    const u=j/n,v=(j+1)/n,r=.112+.034*sin(6*q-7*u);
    m.f(j%2?'b1f0f9':foam,1,at(u,-r),at(u,r),at(v,r),at(v,-r));
    if(hi||i%3===0){
     const p=at(u),b=at(v);
     const offset=([x,y,z],d)=>[x+d*cos(a),y+d*sin(a),z];
     m.f('8cdfea',1,offset(p,-r),offset(p,r),offset(b,r),offset(b,-r))
    }
   }
   const [x,y]=at(1),p=(q%1+1)%1;
   m.disk(x,y,.914,.48+.18*p,.33+.15*p,'abebde',hi?8:4);
   m.disk(x,y,.931,.31+.14*p,.23+.07*p,'64cdd7',hi?7:4);
   const [u,v,w]=at(p,.183);
   m.f(white,1,[u-.128,v,w],[u,v-.039,w+.227],[u+.128,v,w],[u,v+.048,w-.209]);
   if(hi){
    const b=a+PI/count;
    const jet=(r,z,d)=>[r*cos(b)-d*sin(b),6+r*sin(b)+d*cos(b),z];
    const k=3.529+.12*sin(4*t+i);
    m.f('c1f8f0',1,jet(2.933,2.55,-.081),jet(2.933,2.55,.081),jet(k,.909,.097),jet(k,.909,-.097))
   }
  }
 }
 function bridge(m,hi){
  const n=hi?32:16,top=x=>6.36*(1-(x/21)**2);
  const p=(x,y,d=0)=>[x,y,top(x)+d];
  const metal='fff8df',iron='ccaa86',blue='87a8a2';
  for(const [x,y,k] of [[-13.61,-.628,0],[-6.42,1.171,2],[.36,-1.812,5],[1.39,-1.668,3],[8.21,.753,1],[14.352,-.717,6]]){
   visitor(m,x,y,top(x)+.021,k,hi);
   if(hi&&k%2===0)visitor(m,x+1.091,y+.332,top(x+1.091)+.021,k+1,hi)
  }
  // Open spandrels follow a second, deeper curve under the deck.
  const arch=(x,y,d=0)=>[x,y,5.074-6.48*(x/19.88)**2+d];
  for(let j=0;j<n;j++){
   const x=42*j/n-21,u=42*(j+1)/n-21;
   const a=x*19.88/21,b=u*19.88/21;
   m.f(j%2?'e5aa70':'ecb479',1,p(x,-2.91),p(x,2.91),p(u,2.91),p(u,-2.91));
   for(const s of S){
    const y=2.84*s;
    m.f(cream,1,p(x,y),p(u,y),p(u,y,-.61),p(x,y,-.61));
    m.f(metal,1,p(x,y,-.16),p(u,y,-.16),p(u,3*s,.037),p(x,3*s,.037));
    m.f(iron,.94,p(x,y,-.44),p(u,y,-.44),p(u,y+.113*s,-.608),p(x,y+.113*s,-.608));
    m.f(metal,.992,arch(a,y,-.29),arch(b,y,-.29),arch(b,y,.33),arch(a,y,.33));
    m.f(cream,1,arch(a,y,.332),arch(b,y,.332),arch(b,y-.31*s,.34),arch(a,y-.31*s,.34));
    m.f(blue,.87,arch(a,y,-.29),arch(b,y,-.29),arch(b,y-.31*s,-.29),arch(a,y-.31*s,-.29));
    const h=2.732*s;
    // Columns, cross lattice and handrail run on both sides.
    const strip=(x1,z1,x2,z2,r,col)=>{
     const he=h+.037*s;
     const q=(a,b,k)=>p(a-k*r*(z2-z1),he,b+k*r*(x2-x1));
     m.f(col,1,q(x1,z1,-1),q(x1,z1,1),q(x2,z2,1),q(x2,z2,-1))
    };
    const tiles=hi?2:1;
    for(let k=0;k<tiles;k++){
     const l=x+(u-x)*k/tiles+(x===-21?.09:0),r=x+(u-x)*(k+1)/tiles-(u===21?.09:0);
     strip(l,.22,r,1.39,hi?.053:.051,white);
     strip(l,1.39,r,.22,hi?.053:.051,cream)
    }
    m.f(white,.97,p(x,h,1.335),p(u,h,1.335),p(u,h,1.612),p(x,h,1.612));
    m.f(metal,1,p(x,h-.214,1.612),p(u,h-.214,1.612),p(u,h+.214,1.612),p(x,h+.214,1.612));
    m.f(cream,1,p(x,h,.067),p(x,h,.307),p(u,h,.307),p(u,h,.067));
    if(j){
     m.box(x,h,top(x)-.233,.253,.34,1.857,metal);
     if(hi&&j%2===0)m.box(x,h,top(x)+1.618,.389,.389,.148,cream)
    }
    if(hi){
     rod(m,arch(a,y,.034),p(a,y,-.512),.101,.101,metal);
     rod(m,arch(a,y,.127),p(b,y,-.512),.076,.076,cream);
     m.f('947e63',1,p(x,-2.49*s,.009),p(u,-2.49*s,.009),p(u,-2.44*s,.009),p(x,-2.44*s,.009))
    }else m.f(cream,1,arch(a-.089,y),arch(a+.089,y),p(a+.089,y,-.512),p(a-.089,y,-.512))
   }
   if(hi&&j%3===1)m.box(x,0,top(x)-.85,.281,5.633,.61,iron)
  }
  for(const s of S){
   const x=19.84*s;
   m.box(x,0,-1.47,2.21,5.985,1.472,iron);
   for(const t of S){
    const y=t*2.208;
    m.box(x,y,-1.475,1.498,1.51,3.775,cream);
    m.box(x,y,1.76,1.507,1.529,.821,white);
    m.box(x,y,2.581,1.302,1.302,.339,gold);
    m.box(x,y,2.92,1.511,1.517,.336,white);
    urn(m,x,y,3.256,hi)
   }
  }
 }
 function boat(m,t,hi,variant=0){
  const style=abs(variant|0),k=t*2.915+style*.577,stroke=cos(k),lift=max(0,-sin(k));
  const coat=['f24b2b','169977','faad23','448def'][style%4];
  const timber='a8522c',skin='ffbf7f',walnut='693325';
  const hull=[[-2.91,.476],[-2.31,.938],[-1.11,1.206],[.871,1.136],[2.19,.701],[3.069,0]];
  for(const s of S){
   const pt=(j,f,z)=>[hull[j][0]*f,hull[j][1]*f*s,z+.133*(hull[j][0]/3)**2];
   for(let j=0;j<5;j++){
    const a=pt(j,.861,-.191),b=pt(j+1,.861,-.191),c=pt(j+1,1,.622),d=pt(j,1,.622);
    m.f(timber,s>0?1:.786,a,b,c,d);
    m.f(cream,1,d,c,pt(j+1,.86,.632),pt(j,.86,.632));
    m.f(walnut,.76,pt(j,.86,.632),pt(j+1,.86,.632),[0,0,.281]);
    if(hi){
     m.f('ffba57',1,pt(j,.982,.478),pt(j+1,.982,.478),pt(j+1,1.004,.621),pt(j,1.004,.621));
     m.f('d98244',1,a,b,pt(j+1,.912,.083),pt(j,.912,.083))
    }
   }
   // Each blade swings about the gunwale. Its inboard end follows the rower.
   const u=[-.194,1.142*s,.711];
   const point=r=>[u[0]+.532*stroke*r,u[1]+r*s*(1-.119*stroke*stroke),u[2]+r*(-.331+.246*lift)];
   const end=point(2.29),grip=point(-.871);
   rod(m,grip,point(1.676),.096,.08,cream,hi?5:3);
   const blade=point(1.549);
   const paddle=(a,k,w)=>[a[0]+w,a[1],a[2]+k];
   for(const d of S){
    m.f('ad632b',d>0?1.21:.89,paddle(blade,.062,d*.106),paddle(end,.045,d*.193),paddle(end,-.064,d*.193),paddle(blade,-.071,d*.106));
    m.f('c07c3d',d>0?1.14:.855,paddle(blade,.062*d,-.106),paddle(end,.046*d,-.193),paddle(end,.046*d,.193),paddle(blade,.062*d,.106))
   }
   m.f('a45122',1,paddle(end,-.064,-.193),paddle(end,-.064,.193),paddle(end,.045,.193),paddle(end,.045,-.193));
   rod(m,[.613-.24*stroke,.24*s,1.358],grip,.133,.082,coat,hi?5:3);
   if(hi){
    m.leaf(grip[0],grip[1],grip[2]-.126,.126,.271,skin,4);
    m.box(u[0],u[1],.591,.217,.15,.231,gold);
    m.disk(end[0],end[1],.026,.46*(1-.83*lift),.213,'ecfdf3',5)
   }
  }
  m.f(timber,.931,[-2.91,-.476,.755],[-2.91,.476,.755],[-2.503,.409,-.066],[-2.503,-.409,-.066]);
  m.f(cream,1,[-2.91,-.476,.755],[-2.91,.476,.755],[-2.5026,.40936,.765],[-2.5026,-.40936,.765]);
  m.f(walnut,.8,[-2.5026,.40936,.765],[-2.5026,-.40936,.765],[0,0,.281]);
  const seat=(x,shift,c)=>{
   const h=x+shift;
   m.box(x,0,.482,.622,1.816,.129,'dda16a');
   rod(m,[x,0,.606],[h,0,1.467],.315,.372,c,hi?7:4);
   m.leaf(h,0,1.396,.332,.772,skin,hi?7:4);
   m.leaf(h+.038,0,1.831,.379,.486,'543126',hi?6:4);
   if(hi){
    for(const s of S){
     const right=x<0?1:-1;
     rod(m,[x,.162*s,.791],[x+.504*right,.24*s,.68],.165,.14,'414965');
     if(x<0)rod(m,[h,.24*s,1.334],[h+.351,.41*s,.781],.129,.093,c)
    }
    m.disk(h,0,2.093,.418,.448,c,8);
    m.leaf(h-.029,0,2.01,.341,.451,c,6)
   }
  };
  seat(.616,-.247*stroke,coat);
  if(hi&&style%3!==0)seat(-1.61,.122,style%2?'fff3de':'ed6843');
  const arcs=hi?25:13,phase=.14*cos(2*k);
  for(let i=0;i<arcs;i++){
   if(i%7===2)continue;
   const p=(j,w)=>{
    const a=tau*j/arcs+.082*sin(k),v=.069*sin(a*4+k);
    return [(4.02+phase+w+v)*cos(a)-.27,(1.92+phase+w+v)*sin(a),.024]
   };
   m.f('c4d1de',1,p(i,0),p(i+1,0),p(i+1,.083),p(i,.083))
  }
 }
 return {terrace,bridge,fountain,boat}
})();
