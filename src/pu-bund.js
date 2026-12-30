// The Bund. All dimensions are local to an address. Forward faces look down +Y.
// The quayside buildings have doors and windows on both long elevations.
const PuBund=(()=>{
 const {sin,cos,PI,abs}=Math,signs=[-1,1];
 const ivory='fff0cf',stone='edc18c',plinth='bc7850',gold='edaa43',cream='ffddac',
  bronze='77422d',glass='45647b',teal='1c806c',ink='3f3740',roof='495266',red='ec3d2a';
 // Facade coordinates turn through four right angles without changing the caller's pose.
 function wall(m,side,x,y){
  const a=[1,0,-1,0][side],b=[0,-1,0,1][side],l=[1,.82,.88,.91][side];
  const p=(u,v,h)=>[x+u*a-v*b,y+u*b+v*a,h];
  function rect(u,v,h,w,d,c){
   m.f(c,l,p(u-w/2,v,h),p(u+w/2,v,h),p(u+w/2,v,h+d),p(u-w/2,v,h+d))
  }
  function arch(u,v,h,r,d,c,n=6){
   rect(u,v,h,2*r,d,c);
   const q=j=>p(u+r*cos(j*PI/n),v,h+d+r*sin(j*PI/n));
   for(let i=0;i<n;i++)m.f(c,l,p(u,v,h+d),q(i),q(i+1))
  }
  return {rect,arch,p}
 }
 // Connect two rings, keeping the side lighting continuous through the drum.
 function ring(m,x,y,z,r,h,R,c,n){
  const q=(a,k,d)=>[x+k*cos(a),y+k*sin(a),z+d];
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,b=2*PI*(j+1)/n,l=.92+.11*sin(a)-.145*cos(a);
   m.f(c,l,q(a,r,0),q(b,r,0),q(b,R,h),R?q(a,R,h):null)
  }
 }
 function flag(m,x,y,z,h,hi){
  m.box(x,y,z,.113,.113,h,ivory);
  m.f(red,1,[x,y,z+h],[x+.91,y+.12,z+h+.09],[x+1.67,y-.08,z+h-.22],[x,y,z+h-.89]);
  m.f(red,.89,[x+1.67,y-.08,z+h-.22],[x+1.67,y-.08,z+h-.99],[x,y,z+h-.89]);
  if(hi)m.leaf(x,y,z+h-.07,.12,.28,gold,6)
 }
 // Giant Ionic order over a rusticated arcade. The antechamber windows also
 // face the river, so a curve in the quay never exposes an empty back wall.
 function colonnade(m,hi,w,d,h,n){
  const step=(w-2.6)/n,r=step*.283;
  m.box(0,0,0,w-.35,d-.42,.55,plinth);
  m.box(0,0,.55,w-1.03,d-2.47,h-.55,stone);
  m.box(0,0,.55,w-.85,d-1.97,3.05,'dc9f6d');
  for(const [z,t,c] of [[3.42,.36,cream],[h-1.05,.32,ivory],[h-.74,.52,stone],[h-.22,.29,ivory]])
   m.box(0,0,z,w-(c===stone?.4:.06),d-.33,t,c);
  m.box(0,0,h+.07,w-1.12,d-1.45,.05,roof);
  for(let s=0;s<4;s++){
   const side=s%2,p=side?d/2-1.235:w/2-.515,q=side?w/2-.515:d/2-1.235;
   const {arch,rect}=wall(m,s,0,0),bins=side?5:n;
   for(let i=0;i<bins;i++){
    const x=(i-(bins-1)/2)*(side?(2*p-.6)/bins:step),k=side?.487:r;
    const e=q+(side?.11:.25);
    arch(x,e+.021,.55,k,1.86,bronze,hi?8:4);
    if(hi){
     arch(x,e+.051,.72,k*.77,1.68,glass);
     rect(x,e+.066,.64,.077,2.25,gold);
     rect(x,e+.082,2.33,k*2,.089,ivory);
     rect(x,e+.098,2.44+k,.31,.25,cream)
    }
    for(let j=0;j<3;j++){
     const z=4.16+(h-5.04)/3*j,b=(h-5.04)/3-.69;
     if(hi){
      rect(x,q+.022,z-.14,2*k+.22,b+.27,cream);
      rect(x,q+.044,z-.08,2*k+.08,b+.14,bronze);
      rect(x,q+.082,z,k*.083,b,cream);
      rect(x,q+.095,z+.72*b,2*k,.08,cream);
      rect(x,q+.098,z-.17,2*k+.36,.14,ivory)
     }
     rect(x,q+.062,z,2*k,b,glass)
    }
   }
  }
  for(const s of signs){
   const y=s*(d/2-.69);
   for(let i=0;i<=n;i++){
    const x=(i-n/2)*step;
    if(hi){
     for(const [z,t,r,R,c] of [[3.78,.37,.525,.525,stone],[4.15,.21,.53,.397,cream],[4.36,h-6.1,.397,.348,ivory],[h-1.74,.19,.35,.51,cream],[h-1.55,.41,.51,.51,ivory]])
      ring(m,x,y,z,r,t,R,c,10);
     m.box(x,y,h-1.18,1.13,1.12,.19,cream);
     for(const d of signs)m.box(x+d*.41,y+s*.45,h-1.55,.235,.18,.29,stone)
    }else{
     ring(m,x,y,3.78,.46,h-5.21,.369,ivory,6);
     m.box(x,y,h-1.43,1.02,1.04,.4,cream)
    }
   }
   for(const t of signs)m.box(s*(w*.5-.821),t*(d*.5-.92),3.8,1.108,1.29,h-4.86,cream);
   if(hi){
    for(let i=-n*2;i<=n*2;i++)m.box(i*step/4,s*(d*.5-.24),h-.45,.21,.33,.208,ivory);
    for(let j=0;j<3;j++)m.box(0,s*(d/2-.39-j*.24),j*.14,step*1.91,.73,.18,stone)
   }
  }
 }
 function customs(m,hi){
  colonnade(m,hi,15.98,11.9,13.27,6);
  const y=.76;
  m.box(0,y,13.39,8.8,7.92,1.21,cream);
  m.box(0,y,14.6,9.26,8.34,.37,ivory);
  m.box(0,y,14.97,7.17,6.94,.21,bronze);
  m.box(0,y,15.18,5.2,5.2,9.09,cream);
  for(const [z,s,h,c] of [[19.08,5.94,.31,ivory],[19.39,5.55,.32,plinth],[19.71,5.65,.22,ivory],[24.27,5.7,.31,stone],[24.58,6.11,.33,ivory],[24.91,5.32,.21,'be7345'],[25.12,3.74,1.61,cream],[26.73,4,.34,ivory]])
   m.box(0,y,z,s,s,h,c);
  for(let s=0;s<4;s++){
   const {rect,p,arch}=wall(m,s,0,y);
   for(let j=-1;j<=1;j++){
    rect(j*1.37,2.64,15.36,.816,3.26,bronze);
    rect(j*1.37,2.67,15.66,.482,2.96,glass);
    rect(j*1.02,1.89,25.19,.63,1.26,glass);
    if(hi){
     arch(j*1.37,2.71,15.42,.33,2.68,glass);
     for(let k=0;k<7;k++)rect(j*1.37,2.76,15.72+.42*k,.77,.116,'896047');
     rect(j*1.37+.69,2.69,15.19,.227,3.93,ivory);
    }
   }
   // Four gilded clock faces. Hands are set at ten past ten.
   const q=(a,r,d)=>p(r*sin(a),d,22.14+r*cos(a));
   const n=hi?32:16;
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,b=2*PI*(j+1)/n;
    m.f(bronze,.96,q(a,1.924,2.619),q(b,1.924,2.619),q(b,1.676,2.716),q(a,1.676,2.716));
    m.f('ffe28d',1,q(a,1.676,2.716),q(b,1.676,2.716),p(0,2.716,22.14));
    if(hi)m.f(gold,1,q(a,1.978,2.61),q(b,1.978,2.61),q(b,1.912,2.641),q(a,1.912,2.641))
   }
   for(let j=0;j<12;j++){
    const a=j*PI/6,t=j%3?.038:.071,r=j%3?1.37:1.16;
    m.f(bronze,.9,q(a-t,r,2.75),q(a+t,r,2.75),q(a+t,1.57,2.75),q(a-t,1.57,2.75));
   }
   for(const [a,r] of [[-1,1.05],[1.047,1.34]])
    m.f(ink,1,q(a-PI*.5,.136,2.788),q(a,-.22,2.788),q(a+PI*.5,.136,2.788),q(a,r,2.788))
  }
  for(const s of signs)for(const t of signs){
   const x=s*2.48,v=y+2.48*t;
   m.box(x,v,15.19,.467,.47,3.89,ivory);
   m.box(x,v,20,.364,.364,4.22,stone);
   m.box(3.58*s,y+3.17*t,15,1.1,1.1,1.47,stone);
   m.box(3.58*s,y+3.17*t,16.47,1.34,1.34,.28,ivory);
  }
  ring(m,0,y,27.07,2,.83,.45,teal,8);
  m.disk(0,y,27.9,.45,.45,gold,8);
  flag(m,0,y,27.87,2.91,hi)
 }
 function bank(m,hi){
  colonnade(m,hi,24.9,12.91,12.41,10);
  for(const s of signs){
   const x=s*8.92;
   m.box(x,0,12.53,4.82,9.68,.42,stone);
   m.box(x,0,12.95,5.13,10.12,.27,ivory);
   m.box(x,0,13.22,4.64,9.44,.034,roof);
   for(const t of signs)m.box(x,t*3.22,13.28,2.4,.88,.36,cream)
  }
  const n=hi?24:12;
  for(const [z,r,h,R,c] of [[12.5,5.58,.6,5.58,stone],[13.1,5.58,.34,5.14,ivory],[13.44,5.11,2.57,5.11,plinth],[16.01,5.11,.3,5.4,cream],[16.31,5.4,.22,5.4,ivory],[16.53,5.4,.43,5.02,bronze],[16.96,5.02,.27,4.95,cream]])
   ring(m,0,0,z,r,h,R,c,n);
  for(let j=0;j<12;j++){
   const a=j*PI/6,u=a+PI/12;
   ring(m,5.12*cos(a),5.12*sin(a),13.43,.273,2.61,.26,ivory,hi?8:4);
   const q=(v,h)=>[5.17*cos(v),5.17*sin(v),h];
   m.f(glass,.91,q(u-.111,13.56),q(u+.111,13.56),q(u+.111,15.83),q(u-.111,15.83));
   if(hi){
    ring(m,5.12*cos(a),5.12*sin(a),15.79,.28,.254,.39,ivory,8);
    m.f(cream,.9,q(u-.013,13.56),q(u+.013,13.56),q(u+.013,15.84),q(u-.013,15.84))
   }
  }
  const levels=hi?8:4;
  for(let j=0;j<levels;j++){
   const a=j*PI/(2*levels),b=(j+1)*PI/(2*levels);
   const p=(u,v,k=0)=>[(4.95+k)*cos(u)*cos(v),(4.95+k)*cos(u)*sin(v),17.23+(3.775+k)*sin(u)];
   for(let i=0;i<n;i++){
    const c=i*2*PI/n,d=(i+1)*2*PI/n,l=.96+.072*sin(c)-.158*cos(c)+.06*sin(a);
    m.f(cream,l,p(a,c),p(a,d),p(b,d),j===levels-1?null:p(b,c));
    if(i%(n/12)===0)m.f('c68548',l,p(a,c-.023,.061),p(a,c+.023,.061),p(b,c+.023,.061),j===levels-1?null:p(b,c-.023,.061))
   }
  }
  ring(m,0,0,20.87,.927,.31,.927,bronze,n);
  ring(m,0,0,21.18,.964,.38,.79,gold,n);
  ring(m,0,0,21.56,.79,.78,.56,cream,n);
  ring(m,0,0,22.34,.67,.68,0,teal,n);
  flag(m,0,0,22.84,1.76,hi)
 }
 // Stepped Art Deco hotel with a copper-clad pyramidal roof.
 function hotel(m,hi){
  m.box(0,0,0,15.72,10.64,.45,plinth);
  function tier(z,w,d,h,n,bays,shade){
   m.box(0,0,z,w,d,h,shade);
   m.box(0,0,z+h-.22,w+.44,d+.45,.29,ivory);
   for(let s=0;s<4;s++){
    const {rect,p}=wall(m,s,0,0),count=s%2?Math.ceil(bays*.69):bays;
    const l=(s%2?d:w),q=(s%2?w:d)/2,step=(l-.73)/count;
    const gap=(h-.52)/n;
    for(let j=0;j<count;j++){
     const x=(j-(count-1)/2)*step;
     rect(x,q+.032,z+.12,step*.676,h-.49,bronze);
     for(let i=0;i<n;i++){
      const a=z+.29+i*gap;
      rect(x,q+.065,a,step*.59,gap*.791,glass);
      if(hi){
       rect(x,q+.08,a,step*.077,gap*.791,cream);
       rect(x,q+.093,a+gap*.51,step*.64,.088,cream);
       rect(x,q+.09,a-.134,step*.68,.111,gold)
      }
     }
     if(hi&&j!==count-1){
      const [a,b]=p(x+step*.5,q+.08,.01);
      m.box(a,b,z+.04,s%2?.27:step*.18,s%2?step*.18:.27,h-.33,ivory)
     }
    }
    for(const sign of signs){
     const [a,b]=p(sign*(l/2-.29),q+.036,.01);
     m.box(a,b,z+.04,s%2?.343:.49,s%2?.49:.343,h+.65,cream);
     m.box(a,b,z+h+.69,.32,.307,.216,gold)
    }
   }
  }
  tier(.45,15.41,10.19,3.23,1,8,'bc8255');
  tier(3.75,15,10.09,8.37,3,8,'dfae76');
  tier(12.19,12.71,9.8,3.02,1,6,stone);
  tier(15.28,8.1,7.8,3.33,1,4,'dfa268');
  m.box(0,0,18.7,8.57,8.44,.285,bronze);
  for(const s of signs){
   m.box(0,s*5.36,2.89,6.1,1.22,.31,teal);
   m.box(0,s*5.914,2.79,6.24,.127,.29,gold);
   for(let t of signs)m.box(2.73*t,s*5.6,.07,.24,.31,2.82,cream)
  }
  for(let s=0;s<4;s++){
   const {p}=wall(m,s,0,0),l=[1.08,.73,.77,.99][s];
   const q=(k,t,b=0)=>p(k*(4.21-t*3.59),4.21-t*3.59+b,18.991+t*6.79);
   m.f(teal,l,q(-1,0),q(1,0),q(1,1),q(-1,1));
   for(let j=0;j<=(hi?8:2);j++){
    const x=j/(hi?4:1)-1;
    m.f(j&&abs(x)<1?'4ba384':'f3c171',l,q(x-.019,0,.036),q(x+.019,0,.036),q(x+.019,1,.036),q(x-.019,1,.036))
   }
   if(hi)for(let j=1;j<7;j++){
    const t=j/7;
    m.f('2a665f',l,q(-1,t,.018),q(1,t,.018),q(1,t+.013,.018),q(-1,t+.013,.018))
   }
  }
  m.box(0,0,25.781,1.43,1.43,.31,gold);
  m.box(0,0,26.09,.173,.17,1.2,ivory)
 }
 function awning(m,x,y,z,w,hi,c){
  const n=hi?11:5;
  for(let i=0;i<n;i++){
   const a=x+w*(i/n-.5),b=a+w/n,t=i%2?ivory:c;
   m.f(t,1,[a,y,z],[b,y,z],[b,y+.95,z-.405],[a,y+.95,z-.405]);
   m.f(t,.87,[a,y+.95,z-.405],[b,y+.95,z-.405],[b,y+.95,z-.645],[a,y+.95,z-.645])
  }
 }
 // Frontage shop blocks vary between low mansards and pedimented banks.
 function arcade(m,hi,variant=0){
  const i=abs(variant|0),style=i%5,wallColor=['ecb782','de9063','ffdbab','daab80','c17851'][style];
  const h=10.55+.81*(i%4),n=style%2?6:5,depth=4.16,w=6.45;
  m.box(0,0,0,13.32,8.72,.36,plinth);
  m.box(0,0,.36,w*2,depth*2,h-.64,wallColor);
  for(const [z,d,c] of [[3.16,.28,cream],[h-1,.26,ivory],[h-.69,.33,stone],[h-.33,.33,ivory]])
   m.box(0,0,z,w*2+.53,depth*2+.56,d,c);
  for(let s=0;s<4;s++){
   const {rect,p,arch}=wall(m,s,0,0),a=s%2?depth:w,q=s%2?w:depth,k=s%2?3:n;
   const step=(2*a-.81)/k;
   for(let j=0;j<k;j++){
    const x=step*(j-(k-1)/2);
    const half=step*.295;
    if(!s||hi)arch(x,q+.036,.34,half,1.72,bronze,hi?6:4);
    else rect(x,q+.036,.34,2*half,2.23,bronze);
    if(hi){
     rect(x,q+.057,.37,step*.49,1.64,glass);
     rect(x,q+.08,.34,.088,1.69,cream);
     rect(x,q+.063,2.17,step*.51,.137,gold)
    }
    const dz=(h-4.6)/3;
    for(let t=0;t<3;t++){
     const z=3.62+t*dz;
     rect(x,q+.038,z,half*1.94,dz*.734,glass);
     if(hi){
      rect(x,q+.016,z-.12,half*2.29,dz*.734+.24,ivory);
      rect(x,q+.058,z-.16,half*2.6,.127,cream);
      rect(x,q+.072,z,.086,dz*.734,cream);
      rect(x,q+.077,z+dz*.51,half*2,.096,cream)
     }
    }
   }
   if(!(s%2)){
    for(let j=0;j<=k;j++){
     const x=(j-k/2)*step;
     if(hi||!s)m.box(x,(s?-1:1)*(q+.065),3.44,.349,.366,h-4.4,cream);
     else rect(x,q+.063,3.44,.36,h-4.4,cream);
     if(hi)m.box(x,(s?-1:1)*(q+.126),h-1.49,.55,.498,.333,ivory)
    }
   }
   if(style===2&&!(s%2)){
    const t=q+.44;
    m.f(ivory,.95,p(-3.93,t,h-.38),p(3.93,t,h-.38),p(0,t,h+1.32));
    m.f(stone,.92,p(-3.08,t+.014,h-.206),p(3.08,t+.014,h-.206),p(0,t+.014,h+1.06));
   }
  }
  const a=5.99,d=3.81,b=style===1?1.89:1.16,c=style===1?'257769':roof;
  for(const s of signs){
   const u=[s*a,s*d,h],v=[-s*a,s*d,h],S=[s*(a-b),s*(d-b),h+b],V=[-s*(a-b),s*(d-b),h+b];
   m.f(c,s>0?1:.74,u,v,V,S);
   m.f(c,s>0?.79:.96,v,[-s*a,-s*d,h],[-s*(a-b),-s*(d-b),h+b],V);
   if(hi)for(let j=-8;j<=8;j++){
    const t=j*.109;
    m.f('7b8085',.84,[t*a,s*d,h+.036],[t*a+.076,s*d,h+.036],[t*(a-b)+.076,s*(d-b),h+b+.036],[t*(a-b),s*(d-b),h+b+.036])
   }
  }
  m.box(0,0,h+b,2*(a-b),2*(d-b),0,c);
  if(style%2){
   for(let s of signs)m.box(s*3.82,-.95,h+b,1.19,.95,.92,cream);
   for(let s of signs)awning(m,s*3.12,depth+.038,2.84,5.21,hi,red)
  }else if(style===4){
   awning(m,0,depth+.036,2.84,7.45,hi,teal)
  }else{
   m.box(0,0,h+b,4.72,3.41,.7,cream);
   m.box(0,0,h+b+.7,4.97,3.71,.22,ivory);
   m.box(0,0,h+b+.94,4.52,3.21,0,'655a5a')
  }
 }
 // Shikumen. A short court separates the stone portal from the two-storey row.
 function lane(m,hi,variant=0){
  const i=abs(variant|0),style=i%6,shop=style===1||style===4;
  const brick=['af492b','c74c24','bf6242','a54837','ce5a2f','9f4a35'][style];
  const tiles=['424255','36445a','474e5f','52535b','544e55'][i%5];
  const h=4.55+.3*(i%3),y=-1.36,w=5.47,d=2.96,z=h+1.57;
  const gate=style%2?3.32:-3.32;
  m.box(0,0,0,11.77,10.73,.145,'dfb18c');
  m.box(0,y,.145,w*2,d*2,h-.145,brick);
  const front=wall(m,0,0,y);
  for(const s of signs){
   const v=y+s*(d+.22);
   m.f(tiles,s>0?1.15:.83,[-5.74,y,z],[5.74,y,z],[5.74,v,h],[-5.74,v,h]);
   m.f(ink,1,[-5.74,v,h],[5.74,v,h],[5.74,v,h-.18],[-5.74,v,h-.18]);
   const n=hi?22:5;
   for(let j=-n;j<=n;j++){
    const x=j*5.49/n;
    m.f(tiles,s>0?1.55:1.16,[x,y,z+.025],[x+.081,y,z+.025],[x+.081,v,h+.025],[x,v,h+.025])
   }
   const x=w*s;
   m.f(cream,.89,[x,y-d,h],[x,y+d,h],[x,y,z]);
   for(let u of [-5.52,0,5.52]){
    m.f('afa69a',1,[u-.102,y,z+.165],[u+.102,y,z+.165],[u+.102,v,h+.115],[u-.102,v,h+.115]);
    if(hi)m.f('ddccaf',.96,[u+s*.1,y,z+.164],[u+s*.1,v,h+.113],[u+s*.1,v,h-.085],[u+s*.1,y,z-.1])
   }
   const facade=wall(m,s===1?0:2,0,y);
   for(let j=-2;j<=2;j++){
    const x=j*2.05;
    facade.rect(x,d+.04,h-1.814,1.34,1.238,glass);
    facade.rect(x,d+.03,.29,1.24,1.656,j?glass:bronze);
    if(hi){
     for(let t=0;t<2;t++){
      const a=t?h-1.814:.29,b=t?1.24:1.652;
      facade.rect(x,d+.016,a-.13,1.56,b+.25,cream);
      facade.rect(x,d+.073,a,.08,b,bronze);
      facade.rect(x,d+.084,a+.69*b,1.36,.071,bronze);
      facade.rect(x,d+.09,a-.161,1.59,.135,stone)
     }
    }
   }
   if(!hi){
    const side=wall(m,s===1?1:3,0,y);
    for(let j=-1;j<=1;j++){
     side.rect(j*1.62,w+.044,h-1.78,1.01,1.12,glass);
     side.rect(j*1.62,w+.065,.65,1.03,1.36,glass)
    }
   }
   if(hi){
    facade.rect(0,d+.034,h-2.22,w*2,.17,'ecc49e');
    const side=wall(m,s===1?1:3,0,y);
    for(let j=-1;j<=1;j++){
     side.rect(j*1.62,w+.028,h-1.89,1.22,1.32,cream);
     side.rect(j*1.62,w+.044,h-1.78,1.01,1.12,glass);
     side.rect(j*1.62,w+.052,h-1.78,.097,1.12,bronze);
     side.rect(j*1.62,w+.065,.65,1.03,1.36,glass)
    }
    side.rect(0,w+.031,h-2.22,d*2,.17,'ecc49e')
   }
  }
  m.box(0,y,z,11.59,.232,.173,'717078');
  // Gated front court and dressed stone jambs.
  m.box(gate,2.79,.15,3.22,2.64,3.04,brick);
  m.box(gate,2.774,3.19,3.38,2.68,.15,tiles);
  for(const s of signs){
   const a=gate+1.65*s;
   m.f(tiles,s<0?1.19:.93,[a,1.39,3.34],[a,4.144,3.34],[gate,4.144,3.911],[gate,1.39,3.911]);
   const v=s>0?4.144:1.39;
   m.f(cream,.96,[gate,v,3.911],[gate-1.644,v,3.34],[gate+1.644,v,3.34])
  }
  const {arch,rect}=wall(m,0,gate,4.11);
  arch(0,.046,.16,1.243,2.16,cream,hi?12:6);
  arch(0,.058,.17,.85,1.95,bronze,hi?12:6);
  rect(0,.095,.17,1.47,1.926,'603328');
  rect(0,.115,.17,.088,2.04,plinth);
  rect(0,.13,2.236,1.1,.254,stone);
  if(hi){
   for(const s of signs){
    m.box(gate+s*1.045,4.231,.15,.342,.332,2.23,ivory);
    m.box(gate+s*1.045,4.231,2.38,.567,.412,.18,stone);
    m.box(gate+s*1.045,4.231,.15,.508,.405,.411,plinth);
    rect(s*.19,.14,1.21,.126,.157,gold);
    for(let j=0;j<3;j++)rect(s*.432,.14,.389+j*.54,.421,.405,'844334')
   }
   m.box(gate,4.06,3.24,3.57,.55,.181,ivory);
   for(let j=0;j<12;j++){
    const p=a=>[gate+1.32*cos(a),4.375,2.31+1.32*sin(a)];
    const q=a=>[gate+1.15*cos(a),4.375,2.31+1.15*sin(a)];
    const a=j*PI/12,b=(j+1)*PI/12;
    m.f(j%2?cream:ivory,1,p(a),p(b),q(b),q(a))
   }
   // Chimney stacks and stepped party walls.
   m.box(-gate, y-.82,z-.81,.57,.85,1.29,brick);
   m.box(-gate, y-.82,z+.48,.75,1.03,.21,stone);
   m.box(-gate, y-.82,z+.696,.34,.52,0,ink);
   if(!shop){
    m.box(0,3.917,.16,11.1,.301,1.17,brick);
    m.box(0,3.917,1.33,11.43,.41,.144,tiles);
    for(const s of signs)m.box(s*5.38,2.792,.145,.33,2.45,1.21,brick);
    const line=-gate*.437;
    for(const s of signs)m.box(line+2.71*s,3.11,.15,.105,.114,2.96,bronze);
    m.box(line,3.11,3.11,5.57,.082,.08,'ac8e6c');
    for(let j=0;j<5;j++){
     const x=line+(j-2)*.966,b=3.16-(.67+.13*((i+j)%3));
     const c=['fcf0c9','d44532','3ba29e','fcc548','fff2d6'][(i+j)%5];
     m.f(c,1,[x-.355,3.12,3.157],[x+.355,3.12,3.157],[x+.39,3.18,b+.09],[x-.33,3.33,b]);
     m.f(c,.89,[x-.355,3.1,3.16],[x+.355,3.1,3.16],[x+.39,2.94,2.92],[x-.33,2.94,2.91])
    }
   }else{
    const x=-gate*.487;
    front.rect(x,d+.162,2.45,4.84,.59,teal);
    for(let j=-2;j<=2;j++)front.rect(x+.804*j,d+.178,2.591,.444,.31,ivory);
    for(const s of signs){
     m.box(x+2.94*s,2.42,.17,.15,.149,2.02,bronze);
     m.box(x+2.44*s,2.93,.15,.61,.61,.47,brick);
     m.leaf(x+2.44*s,2.93,.51,.58,1.34,'8db541',5)
    }
   }
  }
  if(shop)awning(m,-gate*.49,y+d+.095,2.47,6.18,hi,red)
 }
 return {customs,bank,hotel,arcade,lane}
})();
