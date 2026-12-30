// An autumn palace compound in local plan coordinates. The two stone bridges
// finish at y=±55 so that the other sections of the central axis can meet them.
const Palace=(()=>{
 const {cos,sin,PI,abs,min,max}=Math;
 const sides=[-1,1],stone='f1e4ca',white='fff4dc',pavement='e4cfae',red='d14227',
  ochre='b64c19',gold='ffb420',jade='198074',shadow='773324',beam='973322';
 function build(m,hi){
  const b=(...p)=>m.box(...p);
  function panel(x,y,z,w,h,c){
   m.f(c,1,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z+h],[x-w/2,y,z+h])
  }
  // Each roof has a concave pitch, a lifted hip at each corner, a deep
  // dark timber fascia and a row of raised ridges on the glazed tiles.
  function roof(x,y,z,w,d,h,detail=hi){
   const a=w/2,e=d/2,r=max(.06,a-e*.91),cut=detail?[0,.45,.74,1]:[0,.61,1];
   const point=(i,j,u,v,dz=0)=>[x+i*(r+(a-r)*v)*u,y+j*e*v,
    z+h*((1-v)*(1-.45*v)+.27*v*v*abs(u)**6)+dz];
   const scale=min(1.2,w/15);
   for(let j of sides){
    let lu=j===1?1.03:.86;
    for(let i of sides){
     const p=(u,v,dz)=>point(i,j,u,v,dz);
     const hip=(u,v,dz=0)=>[x+i*(r+(a-r)*v),y+j*e*v*u,z+h*((1-v)*(1-.45*v)+.27*v*v*u**4)+dz];
     const list=[0,.72,1];
     if(detail){
      // Build the ribs into the mesh to avoid offset strips flickering
      // against the bell-curved silhouette during a zoom.
      const cells=Math.ceil(a/.69);
      list.length=0;list.push(0);
      for(let k=1;k<cells;k++)list.push(k/cells,(k+.17)/cells);
      list.push(1)
     }
     for(let b=1;b<cut.length;b++){
      const t=cut[b-1],s=cut[b];
      for(let k=1;k<list.length;k++){
       const a=list[k-1],u=list[k];
       const line=detail&&k%2===0;
       m.f(line?'ffdb64':gold,(lu+.035*b)*(1.063-.136*u),p(a,t),p(u,t),p(u,s),p(a,s));
      }
      if(s===1){
       const pieces=detail?7:2;
       for(let k=1;k<=pieces;k++){
        const a=(k-1)/pieces,u=k/pieces;
        const lip=detail?-.13*scale:0;
        m.f(ochre,lu,p(a,1,lip),p(u,1,lip),p(u,1,-.36*scale),p(a,1,-.36*scale));
        if(detail)m.f('ffda52',lu,p(a,1,.024),p(u,1,.024),p(u,1,-.13*scale),p(a,1,-.13*scale))
       }
      }
      const count=detail?4:2;
      for(let q=0;q<count;q++){
       const l=q/count,k=(q+1)/count;
       m.f(gold,i===1?.785:.93,hip(k,t),hip(k,s),hip(l,s),t?hip(l,t):null);
       if(s===1)m.f(ochre,.87,hip(l,1),hip(k,1),hip(k,1,-.36*scale),hip(l,1,-.36*scale))
      }
      if(detail){
       m.f('ffda4d',lu,p(.961,t,.045),p(1,t,.045),p(1,s,.045),p(.961,s,.045));
       m.f('df8523',lu,p(1,t,-.07),p(1,t,.046),p(1,s,.046),p(1,s,-.07))
      }
     }
     if(detail){
      const tip=p(1,1);
      m.leaf(tip[0],tip[1],tip[2]-.15,.18*scale,.74*scale,'ffcb42',4)
     }
    }
   }
   b(x,y,z+h-.06,2*r+.43*scale,.53*scale,.4*scale,'ffcf33');
   if(detail)for(let i of sides){
    b(x+i*r,y,z+h+.29*scale,.34*scale,.51*scale,.48*scale,ochre);
    m.leaf(x+i*(r+.1*scale),y,z+h+.35*scale,.28*scale,.73*scale,'ffda46',5)
   }
  }
  // Red pillars sit in front of the recessed doors. The tier above the
  // jade frieze is the short clerestory between a pair of hip roofs.
  function hall(x,y,z,w,d,h,bays,high){
   const k=h/5,p=y+d*.5;
   b(x,y,z,w,d,h,beam);
   b(x,y,z+h-.9*k,w+1.3*k,d+1.3*k,.56*k,jade);
   b(x,y,z+h-.39*k,w+2.05*k,d+2.05*k,.4*k,'793630');
   if(hi)b(x,y,z+h-1.04*k,w+.84*k,d+.84*k,.15*k,'ffb333');
   for(let j=0;j<=bays;j++){
    const u=x+w*(j/bays-.5),a=w/bays;
    b(u,p+.34*k,z,.45*k,.62*k,h-.96*k,'ea4730');
    if(hi){
     b(u,p+.34*k,z,.62*k,.69*k,.37*k,stone);
     b(u,p+.34*k,z+h-1.33*k,.73*k,.79*k,.31*k,'ffb433');
     b(u,p+.77*k,z+h-.72*k,1.07*k,.4*k,.4*k,'42a897')
    }
    if(j===bays)break;
    panel(u+.5*a,p+.03,z+.1*k,a*.73,3.27*k,'612224');
    panel(u+.5*a,p+.05,z+.16*k,a*.61,3.02*k,j===(bays>>1)?'742a23':'a53720');
    if(hi){
     for(let i of sides){
      const xx=u+.5*a+i*.165*a;
      panel(xx,p+.07,z+1.44*k,.255*a,1.47*k,'010203');
      panel(xx,p+.09,z+2.09*k,.26*a,.11*k,beam);
      panel(xx,p+.1,z+1.44*k,.073*k,1.47*k,beam);
      panel(xx,p+.072,z+.42*k,.24*a,.66*k,'ca4431')
     }
     panel(u+.5*a,p+.72*k,z+h-.77*k,.61*a,.12*k,'ffdd78')
    }
   }
   roof(x,y,z+h,w+3.95*k,d+3.95*k,high?2.64*k:3.49*k);
   if(high){
    const t=z+h+1.38*k;
    b(x,y,t,w-.9*k,d-.9*k,1.97*k,beam);
    b(x,y,t+1.02*k,w+.39*k,d+.39*k,.57*k,jade);
    b(x,y,t+1.6*k,w+.84*k,d+.84*k,.38*k,shadow);
    if(hi){
     panel(x,p+.23*k,t+.57*k,w-.42*k,.14*k,'fda840');
     for(let i=0;i<=bays;i++)panel(x+(w-1.3*k)*(i/bays-.5),p-.42*k,t,.42*k,1.03*k,red);
     b(x,p+.17*k,t-.06*k,w*.129,.36*k,1.48*k,'ffca55');
     panel(x,p+.39*k,t+.13*k,w*.119,1.12*k,'1c5280');
     for(let i=-1;i<=1;i++)panel(x+i*w*.034,p+.43*k,t+.39*k,.34*k,.5*k,'ffce55')
    }
    roof(x,y,t+2*k,w+1.15*k,d+1.15*k,4.42*k)
   }
  }
  function steps(x,y,z,w,d,h,n){
   for(let i=0;i<n;i++){
    const r=d/n,t=h/n;
    b(x,y-d/2+r*(i+.5),z,w,r+.002,h-i*t,i%2?stone:'e5cfb5')
   }
   for(let i of sides){
    const u=x+i*(w*.5-.09),a=y-d/2,e=y+d/2;
    m.f(white,1,[u-.23,a,z+h+.27],[u+.23,a,z+h+.27],[u+.23,e,z+.33],[u-.23,e,z+.33]);
    m.f(pavement,.93,[u+i*.23,a,z+h+.27],[u+i*.23,e,z+.33],[u+i*.23,e,z],[u+i*.23,a,z])
   }
  }
  function terrace(y,z,w,d,h,n){
   b(0,y,z,w,d,h,'ddc9b2');
   b(0,y,z+h-.23,w+.73,d+.61,.23,white);
   for(let i of sides){
    b(i*(w*.25+2.14),y+d/2,z+h,w*.5-4.1,.31,.61,stone);
    b(i*(w*.5-.15),y,z+h,.3,d,.61,stone);
    if(hi){
     const bays=Math.ceil((w*.5-4.14)/2.92);
     for(let j=0;j<=bays;j++){
      let u=i*(4.14+j*(w*.5-4.14)/bays);
      b(u,y+d/2,z+h,.4,.41,1.07,white)
     }
     for(let j=-2;j<3;j++)b(i*(w*.5-.15),y+j*(d/6),z+h,.4,.41,1.02,white)
    }
   }
   steps(0,y+d/2+h*.98,z,8.06,h*1.96,h,n)
  }
  // Three short stone spans meet at the central gate.
  function bridge(x,s,w){
   const n=hi?12:4,v=x-w/2,u=x+w/2;
   const at=t=>[s*(43.9+t*11.09),.17+.36*(1-t)+1.18*sin(PI*t)];
   for(let i=0;i<n;i++){
    const [a,z]=at(i/n),[d,h]=at((i+1)/n);
    m.f(stone,i%2?1.03:.987,[v,a,z],[u,a,z],[u,d,h],[v,d,h]);
    if(hi&&w>5){
     for(let sign of sides){
      const e=x+sign*w*.28;
      m.f('d3bb9a',1,[e,a,z+.02],[e+.15,a,z+.02],[e+.15,d,h+.02],[e,d,h+.02])
     }
    }
    for(let side of sides){
     const e=x+side*(w/2-.2);
     m.f(pavement,.91,[e,a,z],[e,d,h],[e,d,max(.05,h-.56)],[e,a,max(.05,z-.56)]);
     m.f(white,1,[e,a,z+.83],[e,d,h+.83],[e,d,h+.57],[e,a,z+.57]);
     if(hi){
      m.f(white,1,[e-.15,a,z+.83],[e-.15,d,h+.83],[e+.15,d,h+.83],[e+.15,a,z+.83]);
      if(i%2===0)b(e,a,z-.16,.4,.37,1.36,stone)
     }
    }
   }
   for(let side of sides){
    const e=x+side*(w/2-.2);
    b(e,s*54.72,.13,.46,.48,1.35,white);
    if(hi)m.leaf(e,s*54.72,1.36,.28,.46,stone,5)
   }
  }
  function arch(x,y,z,r,h){
   const n=hi?10:5;
   panel(x,y,z,r*2,h,'562420');
   for(let i=0;i<n;i++){
    const p=(j,k)=>[x+r*k*cos(PI*j/n),y,z+h+k*r*sin(PI*j/n)];
    m.f('52231c',1,[x,y,z+h],p(i,1),p(i+1,1));
    m.f('ecac60',1,p(i,1),p(i,1.19),p(i+1,1.19),p(i+1,1))
   }
   for(const i of sides)panel(x+i*r*1.089,y,z,r*.19,h,'e5b67d');
   if(hi){
    panel(x,y+.01,z,2*r*.58,h*.89,'2b171e');
    for(let i of sides){
     panel(x+i*r*1.44,y+.018,z+h*.74,r*.15,.69,'eab258');
     m.leaf(x+i*r*1.44,y+.24,z+h+.11,.28,.67,'e52917',6);
     b(x+i*r*1.44,y+.227,z+h+.72,.28,.3,.11,'ffba45')
    }
   }
  }
  function tree(x,y,r,seed=0){
   const autumn=seed%3!==1,c=autumn?['ffcc2d','ffb423','f6d92c','ffa52a']:['729a32','889c2b','94b637','79ae31'];
   m.disk(x,y,.556,r*.84,r*.69,'88904c',8);
   b(x,y,.56,r*.22,r*.22,r*1.58,'87452a');
   m.leaf(x,y,.7+r*.82,r,1.87*r,c[seed%4],6);
   if(hi)for(let i=0;i<6;i++){
    const u=x+r*.63*sin(i*1.047),v=y+r*.55*cos(i*1.047),z=.67+r*(.88+.23*sin(i*2.62));
    m.leaf(u,v,z,r*.63,r*(i%2?1.38:1.57),c[i%4],6);
    m.f('8c592e',1,[x-r*.11,y,.74+r*.64],[x+r*.11,y,.74+r*.64],[u,v,z+.56*r])
   }
  }
  // Enclosing water and stone banks. Reflected ochre glints follow the gate.
  b(0,0,.05,136,110,.09,'e2c58c');
  b(0,0,.144,133.8,107.8,0,'6cd8bb');
  b(0,0,.151,131.5,105.5,0,'2bb3b3');
  b(0,0,.158,124,98,0,'228e99');
  for(let s of sides){
   for(let i=-5;i<=5;i++){
    if(i===0)continue;
    const y=s*48+.47*cos(i*3);
    m.disk(10*i,y,.163,2.7,1.32,'1e969d',6);
    b(10*i-s,y,.165,1.3,.12,0,'87d7bb');
    if(hi)for(let j=0;j<4;j++){
     b(10*i+2*cos(j*15+i),y+sin(j*15+i)*1.42,.165+.0003*j,1.07+j*.29,.1,0,j%3?'288e92':'3dbcac')
    }
   }
  }
  if(hi)for(let i=0;i<112;i++){
   const x=-64+(i*41.43%128),y=-52+(i*21.13%104);
   if(abs(x)<58&&abs(y)<45)continue;
   b(x,y,.177,.66+(i%4)*.41,.12,0,i%4?'82dcbe':'f6d679')
  }
  b(0,0,.162,114.5,88.6,.37,pavement);
  b(0,0,.534,108,82,0,'ecd7b7');
  b(0,-1,.54,12,78,0,stone);
  for(let i of sides){
   b(i*54,0,.54,3.71,82,5.2,red);
   b(i*54,0,5.74,4.14,82,.48,stone);
   b(i*54,0,6.22,2.99,82,.62,'545953');
   b(0,i*41,.54,108,3.7,5.2,red);
   b(0,i*41,5.74,108,4.14,.48,stone);
   b(0,i*41,6.22,108,3,.64,'535951');
   b(0,i*41,6.86,108,1.54,.16,gold);
   b(0,i*41,.54,26.6,6.05,5.94,'d0412a');
   b(0,i*41,6.48,27,6.59,.52,stone);
   hall(0,i*41,7,24,5.14,3.17,7,false);
   arch(0,i*41+3.052,.56,2.05,2.88);
   if(i===1){
    for(let s of sides)arch(7.26*s,i*41+3.052,.56,1.06,1.91);
    bridge(0,i,9.78);
    for(let s of sides)bridge(s*7.27,i,4.15)
   }else bridge(0,i,11);
   // Flank galleries and the two narrow gardens just inside the walls.
   b(i*38,-1,.544,8.14,74,.36,'efdfa8');
   b(i*38,-1,.907,5.1,71,2.88,red);
   b(i*38,-1,3.8,6.2,72,.32,jade);
   b(i*38,-1,5.61,.44,72,.24,'ffda64');
   for(let j of sides){
    b(i*38,-1+j*36,.56,6.18,1.36,3.57,red);
    hall(i*38,-1+j*36,3.63,6.32,5.31,2.68,3,false)
   }
   for(let s of sides){
    let x=i*38;
    m.f(gold,s===1?.87:1.08,[x,-37,5.65],[x,35,5.65],[x+s*4.04,35,4.21],[x+s*4.04,-37,4.21]);
    m.f(ochre,.85,[x+s*4.04,-37,3.87],[x+s*4.04,35,3.87],[x+s*4.04,35,4.21],[x+s*4.04,-37,4.21]);
    if(hi)for(let j=-34;j<=34;j+=3){
     b(x+s*2.68,j,.914,.36,.39,2.89,red);
     m.f('ffdb58',1,[x,j,5.66],[x,j+.14,5.66],[x+s*4.04,j+.14,4.217],[x+s*4.04,j,4.217])
    }
    b(i*54,s*41,.181,9.85,9.85,.919,pavement);
    b(i*54,s*41,1.1,9.54,9.54,5.91,red);
    b(i*54,s*41,7.01,9.88,9.88,.36,stone);
    hall(i*54,s*41,7.37,7.58,7.58,3.15,3,true);
    hall(i*27.49,s*19.7,.924,10,6.44,3.48,3,false);
    b(i*27.49,s*19.7,.545,12,8.77,.38,stone);
    if(hi)steps(i*27.49,s*19.7+4.88,.53,4.4,1,.39,2)
   }
   b(i*47,0,.538,9.72,68,0,'aac94b');
   b(i*28.39,0,.538,10.05,69,0,'d5d475');
   for(let j=-3;j<=3;j++)tree(i*(46.8+.8*sin(j*4)),j*9.11,j%2?3.5:3.95,j+3);
   for(let j=0;j<4;j++)tree(i*(j===3?26:28.5),[-29,-9,8,29][j],j===2?4.59:3.52,j*2);
   tree(i*18.7,27,4.39,0);
   if(hi)for(let j=0;j<27;j++){
    const u=i*(49.8+.62*cos(4*j));
    m.leaf(u,2.32*j-31,.55,1.24,2.93,j%3?'629037':'8fac4b',5)
   }
  }
  terrace(-28,.55,44.3,16.54,1.55,4);
  hall(0,-28,2.1,33,10.2,4.56,9,true);
  terrace(-1,.55,44.8,19,1.42,4);
  terrace(-2,1.97,41.3,15.26,1.19,4);
  hall(0,-2,3.16,36.2,11.01,5.29,9,true);
  if(hi){
   // A handful of visitors and gilded incense burners convey the scale
   // of the wide audience court.
   for(const [x,y,c] of [[-9,20,'247f92'],[-8,20.2,'c73d22'],[-1,25,'d13822'],[.2,26,'2e7487'],[5,17,'a04a32'],[9,25,'3c5f5d'],[10,25.2,'fff4d2'],[-16,15,'5a5b7c'],[-3,14,'b03321']]){
    for(let j of sides)b(x+j*.117,y,.56,.145,.168,.43,'40404a');
    b(x,y,.95,.44,.32,.57,c);
    b(x,y,1.52,.339,.34,.315,'e8a672');
    b(x,y-.017,1.74,.39,.382,.197,'352f36')
   }
   for(let i of sides){
    const x=i*13.43;
    b(x,12,.558,2.09,2.09,.24,stone);
    b(x,12,.798,1.78,1.78,.32,white);
    for(let a of sides)for(let g of sides)b(x+a*.51,12+g*.54,1.119,.28,.27,.48,'527061');
    b(x,12,1.57,1.5,1.5,1.24,'547369');
    b(x,12,2.81,1.71,1.71,.162,'d0a64d');
    m.disk(x,12,2.983,.69,.69,'375b58',10);
    for(let a of sides)b(x+a*.91,12,2.44,.29,.3,.92,'d0a64d');
    b(i*31,42.98,5.03,35,.62,.24,'a53028');
    b(i*31,43,5.26,35,.77,.23,'e38e4b');
    b(i*31,43,5.49,35,.86,.23,stone);
    for(let j=0;j<12;j++){
     b(i*(12.8+j*1.42),13,.55,.086,15,0,'d8c2a7');
     b(i*16.68,13.53+j*1.8,.55,18.5,.063,0,'d4ba94')
    }
    b(i*5.34,23.4,.556,.2,26,0,'c8a67d');
    b(i*3.78,23.4,.556,.24,26,0,'c8a67d');
    for(let j=0;j<13;j++)b(0,12+j*2,.558,10.7,.041,0,'c4b092')
   }
  }
 }
 return {build}
})();
