// Beijing • Qiniandian, Zhengyangmen and the memorial arches on the imperial way.
// All measurements are local to the site, with the ceremonial entrance due south.
const ImperialGates=(()=>{
 const {cos,sin,abs,PI}=Math,T=PI*2,S=[-1,1],
  cream='fff3d8',jade='287670',ink='203041',wood='86331e',red='d13c22',gold='ffbd3f';
 function ring(m,n,r,z,R,Z,c,l=1,a=0,b=T){
  for(let i=0;i<n;i++){
   const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
   m.f(c,l*(r===R?.9+.13*sin(u)-.078*cos(u):.964+.05*sin(u)),[r*cos(u),r*sin(u),z],[r*cos(v),r*sin(v),z],[R*cos(v),R*sin(v),Z],[R*cos(u),R*sin(u),Z])
  }
 }
 function garden(m,hi){
  const n=hi?80:40;
  for(let [r,c,i] of [[36,'b49972',0],[35.5,cream,1],[35.1,'d9bb95',2],[32,'fff2cd',3],[31.6,'a4be4c',4],[21,'fbe9c1',5],[20.55,'d3b58a',6]]){
   m.disk(0,0,.018+i*.008,r,r,c,n)
  }
  for(let s of S){
   m.box(0,0,.08,s<0?71.6:5.65,s<0?5.65:71.6,0,'ead2ae');
   for(let j of S){
    m.box(3.1*j,26.2*s,.081,.39,18.96,0,cream);
    m.box(26.2*s,3.1*j,.081,18.96,.39,0,cream)
   }
  }
  // The two vermilion screen walls leave the main axis open.
  for(let s of S){
   const a=s<0?-PI+.24:-1.33,b=s<0?-PI/2-.24:-.24,q=hi?19:8;
   ring(m,q,30,.055,30,2.52,'bb3821',1.08,a,b);
   ring(m,q,29.7,2.44,30.4,2.44,'763626',1,a,b);
   ring(m,q,29.4,2.48,30,2.95,'356578',1,a,b);
   ring(m,q,30,2.95,30.6,2.48,'294b65',1,a,b);
   for(let j=0;j<=4;j++){
    const u=a+(b-a)*j/4,x=30*cos(u),y=30*sin(u);
    m.box(x,y,.05,.85,.85,2.72,red)
   }
  }
  for(let j=0;j<4;j++){
   const angle=j*PI/2;
   for(let i=0;i<5;i++){
    const a=angle+.22+i*.283,r=i%2?25.9:27.25,x=r*cos(a),y=r*sin(a),kind=(i+j*2)%5;
    const pine=kind%2===0,h=j<2?4.9:7.1;
    const color=pine?['438353','557e39','285a43'][kind>>1]:kind===1?'ffcb22':'f47e38';
    m.disk(x,y,.085,2.3,2,'869f38',hi?10:6);
    if(hi)m.box(x,y,.06,.49,.49,2.65,'80432d');
    if(pine){
     m.leaf(x,y,.08,2.44,h,color,hi?7:5);
     if(hi)m.leaf(x,y,1.7,1.74,h*.91,kind===0?'6ba343':'579046',6)
    }else{
     m.leaf(x,y,hi?1.05:.12,2.78,h,color,hi?8:5);
     if(hi){
      m.leaf(x+1.65,y+.85,1.27,1.63,.78*h,kind===1?'ffe154':'ffa745',6);
      m.leaf(x-1.59,y+.43,1.05,1.92,.8*h,kind===1?'f7af21':'f59b4d',6)
     }
    }
    if(hi){
     const t=a+.065,p=i%2?28.3:23.28;
     m.leaf(p*cos(t),p*sin(t),.05,1.4,2.37,'81aa39',6);
     m.leaf(p*cos(t+.051),p*sin(t+.051),.05,.97,1.44,'659333',6);
     m.leaf(p*cos(t-.062),p*sin(t-.062),.04,.86,1.13,'a3a58c',5)
    }
   }
  }
 }
 function terraces(m,hi){
  const n=hi?64:24;
  for(let j=0;j<3;j++){
   const r=18-2.33*j,z=1.26+j*1.18;
   ring(m,n,r-.2,z-1.2,r-.2,z-.21,'d9c5ad');
   ring(m,n,r,z-.21,r,z,cream);
   m.disk(0,0,z,r,r,'ffe8c5',n);
   if(hi)ring(m,n,r-.03,z+.02,r-.68,z+.02,'fff8e3');
   for(let k=0;k<4;k++){
    const d=k*PI/2,a=d+.21,b=d+PI/2-.21,q=hi?12:5;
    ring(m,q,r-.55,z,r-.55,z+.52,'dfccb9',1.045,a,b);
    ring(m,q,r-.67,z+.64,r-.41,z+.64,cream,1,a,b);
    for(let i=0;i<=q;i++){
     if(!hi&&i&&i!==q)continue;
     const u=a+(b-a)*i/q,x=(r-.55)*cos(u),y=(r-.55)*sin(u),s=i===q||!i?.48:.29;
     m.box(x,y,z,s,s,.83,cream);
     if(hi)m.box(x,y,z+.83,s*1.21,s*1.21,.12,'fffdf4')
    }
   }
  }
  for(let d=0;d<4;d++){
   const p=(x,y,z)=>d===0?[x,y,z]:d===1?[-y,x,z]:d===2?[-x,-y,z]:[y,-x,z];
   const ramp=(x,y,a,b,z,h,c)=>m.f(c,1,p(x,y,z),p(a,y,z),p(a,b,h),p(x,b,h));
   const N=hi?18:6;
   for(let i=0;i<N;i++){
    let y=20-7.5*i/N,z=.08+3.55*i/N;
    ramp(-2.48,y,2.48,y,z,z+3.55/N,'c3ac94');
    ramp(-2.48,y,2.48,y-7.5/N,z+3.55/N,z+3.55/N,cream)
   }
   for(let s of S){
    ramp(2.33*s,20,2.87*s,12.45,.58,4.23,'fff5d6');
    for(let x of [2.33,2.87])m.f('d6bea5',.95,p(x*s,20,.06),p(x*s,20,.58),p(x*s,12.45,4.23),p(x*s,12.45,3.44))
   }
  }
 }
 function temple(m,hi){
  garden(m,hi);terraces(m,hi);
  const n=hi?48:20;
  // The three drums alternate painted lintels with indigo glazed tiles.
  for(let [j,r,z,H,R,top] of [[0,9.52,3.62,9.45,11.73,11.23],[1,7.78,11.08,14.36,10.21,16],[2,6.23,15.88,19.29,8.33,23.1]]){
   const bays=hi?20:12;
   ring(m,n,r,z,r,H,j?'194966':'972315');
   ring(m,n,r+.32,H-.68,r+.32,H-.26,jade);
   ring(m,n,R,H-.37,R,H-.18,'19304d');
   ring(m,n,R,H-.18,R,H,'edb743');
   if(hi||!j)for(let i=0;i<bays;i++){
    const u=T*(i+.5)/bays,x=(r+.18)*cos(u),y=(r+.18)*sin(u);
    m.box(x,y,z,.46,.46,H-z-.28,red);
    if(hi){
     m.box(x,y,H-.96,.71,.71,.27,gold);
     if(!j){
      m.box(x,y,z,.74,.74,.38,cream);
      for(let b=0;b<2;b++){
       const v=u+.026+T*b/(bays*2),end=u+T*(b+1)/(bays*2)-.026;
       ring(m,2,r+.135,z+.68,r+.135,H-1.44,'de5024',.98,v,end);
       ring(m,2,r+.16,z+2.9,r+.16,H-1.64,'ffb23d',1,v+.014,end-.014)
      }
     }else ring(m,2,r+.12,z+.33,r+.12,H-.89,'ee8f29',1,u+.035,u+T/bays-.035);
    }
   }
   const N=hi?100:24,steps=j===2?4:2;
   const point=(i,t)=>{
    const radius=R*(1-t)+[7.35,5.84,.31][j]*t;
    return [radius*cos(T*i/N),radius*sin(T*i/N),H+(top-H)*(.28*t+.72*t*t)]
   };
   for(let i=0;i<N;i++)for(let k=0;k<steps;k++){
    const u=k/steps,v=(k+1)/steps;
    m.f(i%2?'245f97':'337fb9',.9+.16*sin(T*i/N)-.125*cos(T*i/N)+.024*k,point(i,u),point(i+1,u),point(i+1,v),point(i,v))
   }
  }
  if(hi){
   for(let s of S){
    m.box(1.16*s,9.61,3.62,2.12,.28,4.81,wood);
    m.box(1.16*s,9.78,3.73,1.89,.13,4.23,'a32719');
    for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
     m.box(1.16*s+i*.5,9.89,4.26+j*.79,.105,.11,.105,gold)
    }
    m.box(2.31*s,9.74,3.62,.4,.48,5.11,red);
    m.box(2.31*s,9.74,3.62,.62,.68,.36,cream);
    m.leaf(3.11*s,9.39,6.24,.52,1.65,'ff542b',8);
    m.box(3.11*s,9.39,5.88,.16,.16,.66,gold)
   }
   m.box(0,9.62,8.17,5.82,.69,.31,gold);
   m.box(0,9.62,8.48,6.12,.73,.39,jade);
   for(let i=0;i<24;i++){
    const a=i*PI/12;
    if(i%6===0)continue;
    m.stripe(32.06*cos(a),32.06*sin(a),35.06*cos(a),35.06*sin(a),.073,.066,'bca886')
   }
  }
  m.box(0,6.85,16.03,2.39,.38,2.55,gold);
  m.box(0,7.06,16.18,2.09,.11,2.24,'174882');
  if(hi)for(let i=0;i<3;i++)m.box(0,7.14,16.51+.53*i,.37,.08,.35,'ffdc59');
  m.leaf(0,0,22.36,.86,1.3,'f0a537',hi?10:6);
  m.leaf(0,0,23.16,.55,1.43,'ffd443',hi?10:6);
 }
 // Ridged hipped roofs with corners that turn upward. The same narrow
 // tile courses are used on the axial arches and on both gate roofs.
 function eaves(m,hi,x,Z,w,d,h,aureate){
  const tone=aureate?'f5a326':'374d5d',edge=aureate?'ffe16a':'657c8b';
  const N=hi?(aureate?3:5):2,bend=d*.133,ridge=w-d*.81;
  for(let s of S){
   const P=(i,t,z=0)=>[x+(ridge+.81*d*(1-t))*i,s*(1-t)*d,Z+h*(.32*t+.68*t*t)+bend*(1-t)**2*abs(i)**6+z];
   const F=(a,b,t,z,c,l)=>m.f(c,l,P(a,t),P(b,t),P(b,z),P(a,z));
   const M=hi?2*Math.floor(2*w/(aureate?.48:.46)):4;
   for(let j=0;j<M;j++){
    const a=2*j/M-1,b=2*(j+1)/M-1;
    for(let k=0;k<N;k++)F(a,b,k/N,(k+1)/N,hi&&j%2?edge:tone,(s>0?1.12:.9)*(j%2&&hi?.95:1))
   }
   for(let j=0;j<8;j++){
    const a=j/4-1,b=(j+1)/4-1;
    m.f(ink,1,P(a,0),P(b,0),P(b,0,-d*.1),P(a,0,-d*.1));
    if(hi)m.f(edge,1,P(a,0,.025),P(b,0,.025),P(b,0,-d*.034),P(a,0,-d*.034))
   }
   for(let side of S){
    const Q=(u,v,z=0)=>[x+side*(ridge+.81*d*(1-v)),s*u*(1-v)*d,Z+h*(.32*v+.68*v*v)+bend*(1-v)**2*u*u+z];
    for(let j=0;j<N;j++){
     const t=j/N,b=(j+1)/N;
     const sub=hi?Math.floor(d*1.8):1;
     for(let i=0;i<sub;i++){
      const l=i/sub,r=(i+1)/sub;
      m.f(i%2?edge:tone,i%2?.75:.89,Q(l,t),Q(r,t),Q(r,b),j<N-1?Q(l,b):undefined)
     }
     m.f(edge,1,Q(1,t,.05),P(side*.978,t,.05),P(side*.978,b,.05),Q(1,b,.05))
    }
    m.f(ink,.9,Q(0,0),Q(1,0),Q(1,0,-d*.1),Q(0,0,-d*.1));
    if(hi){
     const r=aureate?.12:.196;
     m.leaf(x+side*(w-r),s*(d-r),Z+bend-.13,r*1.47,r*3.87,edge,6)
    }
   }
  }
  m.box(x,0,Z+h-.048,2*ridge+.46,.31,.28,edge);
  if(hi)for(let s of S){
   m.box(x+s*ridge,0,Z+h,.39,.38,.47,tone);
   m.leaf(x+s*ridge,0,Z+h+.23,.24,.57,edge,5)
  }
 }
 function arch(m,hi){
  for(let s of S)for(let [d,h] of [[6.8,4.9],[3.1,6.6]]){
   const x=s*d;
   m.box(x,0,.01,1.08,1.2,.5,'d2b693');
   if(hi)m.box(x,0,.51,.85,1.02,.25,cream);
   m.box(x,0,.5,.48,.52,h-.14,red);
   m.box(x,0,h-.25,.92,.92,.31,jade)
  }
  if(hi)for(let x of [-2.38,2.38,-4.98,4.98]){
   const z=abs(x)>3?3.58:5.51;
   m.box(x,0,z-.28,.07,.07,.64,wood);
   m.leaf(x,0,z-1.19,.41,1.12,'fc4a23',8);
   m.box(x,0,z-1.54,.105,.105,.57,gold)
  }
  for(let [x,z,w] of [[0,6.85,8.1],[-4.99,4.98,5.18],[4.99,4.98,5.18]]){
   m.box(x,0,z-1.3,w-.89,.43,.82,'9e321d');
   m.box(x,0,z-.48,w-.7,.87,.43,jade);
   m.box(x,0,z-.064,w-.26,1.08,.19,gold);
   m.box(x,.283,z-1.35,w-.56,.19,.14,gold);
   if(!x){
    m.box(x,.39,z-1.59,2.9,.32,.96,gold);
    m.box(x,.57,z-1.47,2.67,.09,.73,ink);
    if(hi)for(let i=-1;i<=1;i++)m.box(i*.66,.65,z-1.33,.3,.09,.38,'ffce52')
   }
   if(hi){
    for(let s of S)m.box(x+s*(w*.5-.76),0,z-.42,.41,1.68,.5,'246e74');
    for(let k=-2;k<=2;k++)m.box(x+k*(w-2)*.198,0,z-.39,.14,1.33,.21,gold);
    m.box(x,.262,z-1.21,w*.35,.17,.69,gold);
    m.box(x,.374,z-1.14,w*.35-.14,.08,.55,'285473')
   }
   eaves(m,hi,x,z+.06,w/2,x?1.36:1.89,x?.91:1.42,true)
  }
 }
 function bastion(m,hi){
  const h=8.85,depth=7.25,brick='bba38b',trim='e5ccab';
  function face(x,X,z,Z,c){
   for(let y of [-depth,depth])m.f(c,y>0?.97:.86,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z])
  }
  // Full-depth archways. There is no hidden wall behind the portals.
  let prior=-16.49;
  for(let [x,r,z] of [[-7.64,1.57,2.06],[0,2.53,3.67],[7.64,1.57,2.06]]){
   face(prior,x-r,0,h,brick);
   prior=x+r;
   m.box(x,0,.09,2*r,depth*2,0,'97816c');
   m.box(x,5.1,.093,2*r,4.3,0,'b9a184');
   for(let s of S){
    const X=x+s*r;
    m.f('604334',.95,[X,-depth,0],[X,depth,0],[X,depth,z],[X,-depth,z]);
    m.box(X+s*.262,depth,.01,.528,.32,z,trim);
    if(hi)m.box(X+s*.262,depth,.01,.71,.46,.46,cream)
   }
   const n=hi?18:7;
   for(let i=0;i<n;i++){
    const p=(j,y,d=0)=>[x+(r+d)*cos(j*PI/n),y,z+(r+d)*sin(j*PI/n)];
    const q=(j,y)=>[p(j,y)[0],y,h];
    for(let y of [-depth,depth])m.f(brick,y>0?.97:.86,p(i,y),p(i+1,y),q(i+1,y),q(i,y));
    m.f('6e4430',.83,p(i,depth),p(i+1,depth),p(i+1,-depth),p(i,-depth));
    const y=depth+.164;
    m.f(trim,hi&&i%2?.94:1.08,p(i,y),p(i+1,y),p(i+1,y,.53),p(i,y,.53));
    m.f('b49775',1,p(i,y),p(i+1,y),p(i+1,depth),p(i,depth))
   }
   if(hi)m.box(x,depth+.111,z+r,.62,.35,.75,cream)
  }
  face(prior,16.49,0,h,brick);
  for(let s of S){
   const a=16.49*s,b=17.96*s;
   for(let y of [-depth,depth])m.f(brick,.89,[a,y,0],[b,y,0],[a,y,h]);
   m.f(brick,s===1?.76:.93,[b,-depth,0],[b,depth,0],[a,depth,h],[a,-depth,h])
  }
  if(hi){
   for(let i=0;i<13;i++)for(let k=-13;k<=13;k++){
    const x=k*1.24+.62*(i%2),z=i*.639+.12;
    if(abs(x)>15.8||abs(x)<3.58&&z<6.91||abs(abs(x)-7.64)<2.86&&z<4.3)continue;
    const shade=.9+.106*abs(sin(i*3+k*11));
    m.f('c8b196',shade,[x-.583,depth+.021,z],[x+.583,depth+.021,z],[x+.583,depth+.021,z+.57],[x-.583,depth+.021,z+.57])
   }
   m.box(0,depth+.04,7.38,2.48,.23,1.12,trim);
   m.box(0,depth+.2,7.47,2.22,.19,.93,ink);
   for(let i=-1;i<=1;i++)m.box(i*.57,depth+.34,7.73,.28,.11,.48,gold)
  }
  m.box(0,0,h-.18,33.62,14.93,.32,trim);
  m.box(0,0,h+.14,33,14.69,.56,'cbb79b');
  m.box(0,0,h+.7,33.5,14.93,.16,cream);
  if(hi)for(let s of S){
   for(let i=-10;i<=10;i++)m.box(i*1.58,s*7.17,h+.86,.91,.52,.38,'d7bf9d');
   for(let i=-4;i<=4;i++)m.box(s*16.3,i*1.58,h+.86,.52,.91,.38,'d7bf9d')
  }
 }
 function gate(m,hi){
  bastion(m,hi);
  for(let j=0;j<2;j++){
   const Z=9.72+4.02*j,H=Z+(j?3.49:3.29),w=11.8-.9*j,d=4.53-.53*j,W=w+.7;
   m.box(0,0,Z-.075,W*2,d*2+.54,.44,'e2c099');
   m.box(0,0,Z+.36,w*2,d*2,H-Z-.42,'b44724');
   for(let i=-4;i<=4;i++){
    const b=w/4.5,x=b*i;
    m.box(x,d+.066,Z+.85,b*.68,.17,1.52,'512924');
    m.box(x,d+.19,Z+.79,b*.81,.22,.16,'f4b15e');
    m.box(x-b*.5,d+.225,Z+.27,.34,.39,H-Z-.52,red);
    if(hi){
     m.box(x,d+.187,Z+1.08,b*.52,.15,1.09,'3a4e52');
     for(let k of S)m.box(x+k*b*.136,d+.289,Z+1.03,.069,.078,1.2,'965037');
     m.box(x,d+.31,Z+1.87,b*.644,.073,.072,'d58131');
     m.box(x-b*.5,d+.21,H-.96,.68,.69,.59,jade);
     m.box(x-b*.5,d+.34,H-.74,.94,.91,.18,gold)
    }
   }
   m.box(w,d+.225,Z+.27,.34,.39,H-Z-.52,red);
   for(let s of S)for(let i=-1;i<=1;i++)m.box(s*w,i*2.53,Z+.85,.14,1.32,1.56,'532c28');
   if(hi)for(let s of S){
    const x=s*(w-.33);
    m.leaf(x,d+.96,Z+.89,.48,1.39,'e84424',7);
    m.box(x,d+.96,Z+2.23,.11,.11,1.19,wood);
    m.box(x,d+.96,Z+.53,.13,.13,.49,gold)
   }
   m.box(0,0,H-.59,W*2,2*d+1.13,.36,'216066');
   m.box(0,0,H-.25,W*2+.37,2*d+1.5,.24,'ed9c49');
   eaves(m,hi,0,H,w+2.29,d+1.59,j?3.71:2.36,false)
  }
 }
 return {temple,gate,arch}
})();
