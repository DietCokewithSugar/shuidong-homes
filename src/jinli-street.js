// Chengdu infill in plot-local coordinates. The positive Y elevation faces
// the street. Both levels of detail share the same footprints and rooflines.
const JinliHomes=(()=>{
 const signs=[-1,1],paper='fff4dc',stone='e9c197',timber='793b29',ochre='c66634',
  gold='ffbb49',red='d9351f',ink='343744',tiles=['41434e','4c4e54','495360','384551'],
  panes=['377071','4b7b77','30636b','426470'],plaster=['fff2d9','fff8df','fae4c7','ffead0'];
 // Flush panels for window bays and half-timber infill.
 function panel(m,x,y,z,w,h,c,side=false,light=1){
  const a=side?0:w/2,b=side?w/2:0;
  m.f(c,light,[x-a,y-b,z],[x+a,y+b,z],[x+a,y+b,z+h],[x-a,y-b,z+h])
 }
 function lantern(m,x,y,z,r,detail){
  const h=r*2.4;
  m.leaf(x,y,z-h,r,h,'ff3f1f',detail?6:4);
  if(detail){
   m.disk(x,y,z-.18*r,r*.58,r*.58,gold,6);
   panel(m,x,y,z-h-.78*r,.32*r,r,gold);
   panel(m,x,y+r,z-h*.66,.48*r,.67*r,'010203')
  }
 }
 // Whitewashed gables with a dark ridge and raised bargeboards. The curved
 // two-course pitch keeps the eaves low without a deep rectangular fascia.
 function roof(m,x,y,w,d,z,h,tile,detail){
  const a=w*.5,t=d*.5;
  for(const s of signs){
   const lum=s===1?1.1:.85;
   const p=(u,v,dz=0)=>[x+u,y+s*t*v,z+h*(1-v)*(1-.38*v)+dz];
   const slope=(u,v,j,k,dz,color,l)=>m.f(color,l,p(u,j,dz),p(v,j,dz),p(v,k,dz),p(u,k,dz));
   const lo=p(-a,1),hi=p(a,1);
   m.f(ink,lum,lo,hi,p(a,1,-.18),p(-a,1,-.18));
   for(let j=0;j<2;j++){
    const b=j*.5,e=b+.5;
    slope(-a,a,b,e,0,tile,lum);
    if(detail)for(let i=1;i<=15;i++){
     const u=a*(i/8-1);
     slope(u-.036,u+.036,b,e,.027,tile,lum+.19)
    }
    for(const k of signs){
     const u=k*a;
     m.f(paper,k>0?.87:1,p(u,b),p(u,e),[x+u,y+s*t*e,z-.16],[x+u,y+s*t*b,z-.16]);
     if(detail)slope(u,u-k*.128,b,e,.079,'707575',lum)
    }
   }
  }
  m.box(x,y,z+h-.022,w,.212,.161,ink);
  if(detail)m.box(x,y,z+h+.142,w-.24,.127,0,'878b8b')
 }
 function shop(m,i,detail){
  i=Math.abs(i|0);
  const b=m.box.bind(m),a=i%4,db=i%3===2;
  const z=4.34+a*.24+(db?1.13:0),cap=tiles[a],fabric=['d22e25','eb5426','d9832d','c22224'][a];
  b(0,0,.023,5.59,7.96,.107,'f5dbb0');
  b(0,-.64,.13,5.28,5.69,z-.13,plaster[a]);
  panel(m,0,2.234,.14,5.16,z-.24,timber);
  panel(m,0,2.252,.17,3.65,1.93,i%2?'934029':'4c3830');
  for(const s of signs){
   panel(m,s*1.18,2.263,2.8,1.86,z-3.07,panes[(i+1)%4]);
   panel(m,s*2.665,-.7,z-.91,.44,.59,timber,true);
   panel(m,s*1.19,-3.513,2.8,1.48,z-3.08,timber);
   b(s*2.337,2.75,.12,.192,.217,z-.13,ochre);
  }
  panel(m,0,2.89,2.41,4.92,.295,ochre);
  roof(m,0,-.28,5.54,7.06,z,1.08+.12*a,cap,detail);
  // Folded fabric, separate from the timber awning on the tea houses.
  const shade=db?cap:fabric;
  for(const s of signs){
   const u=2.278*s;
   m.f(shade,s>0?.92:1.1,[0,2.28,2.55],[u,2.28,2.68],[u,3.86,2.15],[0,3.86,2.039]);
   m.f(shade,.86,[0,3.86,2.039],[u,3.86,2.15],[u,3.86,1.94],[0,3.86,1.829]);
   if(!detail)continue;
   const x=1.18*s;
   b(x,2.59,2.63,2.25,.68,.124,ochre);
   for(let j=-2;j<=2;j++)panel(m,x+j*.36,2.282,2.78,.072,z-3.03,ochre);
   panel(m,x,2.284,z-.48,1.94,.073,stone);
   panel(m,x,2.97,3.09,2.23,.127,ochre);
   panel(m,x,2.969,2.82,2.23,.074,timber);
   for(let j=-2;j<=2;j++)panel(m,x+j*.39,2.961,2.74,.062,.41,ochre);
   panel(m,2.34*s,2.872,.13,.315,.32,stone);
   // Side pennants and lanterns hang ahead of the canopies.
   const hanging=s>0||i%3!==1;
   if(hanging){
    lantern(m,s*2.419,3.54,2.71,.363,true);
    panel(m,s*2.419,3.55,2.49,.074,z-2.53,timber);
    panel(m,s*2.419,3.28,z-.136,.677,.143,timber,true);
    panel(m,s*2.419,3.54,1.33,.44,.38,red)
   }
   m.f(gold,1,[u,2.28,2.71],[u,3.87,2.187],[u-.081*s,3.87,2.187],[u-.081*s,2.28,2.71]);
   b(s*2.497,-.42,.138,.29,6,.399,'b9997f');
   panel(m,s*1.246,2.293,.76,.76,1.01,'010203')
  }
  if(!detail){
   for(const s of signs)panel(m,s*2.42,3.54,1.49,.59,1.19,red);
   return
  }
  for(let j=-2;j<=2;j++)panel(m,j*.79,2.317,.14,.096,2.01,ochre);
  b(0,2.79,z-.275,5.19,.36,.25,timber);
  panel(m,0,2.996,z-.223,3.17,.071,gold);
  panel(m,0,2.332,.93,3.59,.076,ochre);
  if(!db)b(0,3.29,.13,2.28,.71,.81,'cd7040');
  if(i%2===1){
   // A small hanging sign on the raised gable wall.
   b(2.44,3.34,z-1.51,.474,.12,1.23,red);
   for(let j=0;j<3;j++)panel(m,2.44,3.433,z-.588-j*.336,.23,.191,gold)
  }
 }
 function court(m,i,detail){
  i=Math.abs(i|0);
  const b=m.box.bind(m),a=i%4,z=4.45+.29*a,s=i%2?1:-1;
  b(0,0,.025,9.98,9.97,.1,'f5d6aa');
  b(0,-1.7,.125,9,5,z-.125,plaster[a]);
  roof(m,0,-1.71,9.67,5.99,z,1.26,tiles[(i+1)%4],detail);
  panel(m,0,.818,.13,8.01,z-.23,timber);
  for(let k=-1;k<=1;k++){
   const x=k*2.59;
   for(const h of [0,1]){
    panel(m,x,.847,.59+h*2.31,2.11,h?z-3.09:1.35,panes[(i+2)%4]);
    if(detail){
     for(const j of signs)panel(m,x+.49*j,.877,.59+h*2.31,.083,h?z-3.09:1.35,ochre);
     panel(m,x,.905,1.55+h*2.31,2.17,.084,stone)
    }
   }
  }
  b(3*s,2.08,.117,2.97,3.5,2.53,paper);
  m.f(ink,1,[1.29*s,.05,3.14],[4.7*s,.05,3.14],[4.7*s,4.19,2.57],[1.29*s,4.19,2.57]);
  panel(m,3*s,3.86,.18,1.44,2.11,timber);
  panel(m,-4.58*s,2.26,.12,4.41,1.21,paper,true);
  panel(m,-2.72*s,4.395,.12,3.84,1.21,paper);
  b(-2.72*s,4.391,1.33,3.86,.41,0,ink);
  b(-4.56*s,2.26,1.33,.41,4.57,0,ink);
  m.leaf(-2.77*s,2.79,.69,1.64,3.51+i%3*.26,i%7===1?'ed8392':['93c242','4eaa54','8aba35'][i%3],5);
  if(!detail){panel(m,-2.77*s,2.79,.1,.42,1.49,'91644b');return}
  b(-2.77*s,2.79,.1,.38,.33,1.6,'91644b');
  m.leaf(-3.41*s,2.24,.54,1.05,2.28,i%7===1?'ffa99a':'55a442',6);
  for(const k of signs){
   panel(m,k*4.51,-1.71,z-.88,.45,.54,timber,true);
   panel(m,k*2.14,-4.222,2.69,2.82,z-3.06,panes[(i+1)%4]);
   b(k*3.99,1.15,.125,.284,.282,z-.21,ochre)
  }
  b(0,1.19,2.295,8.52,.94,.23,ochre);
  b(-1.04*s,1.48,2.91,5.04,.14,.127,ochre);
  for(let k=0;k<10;k++)panel(m,(.99-k*.486)*s,1.51,2.47,.088,.49,ochre);
  for(let k=0;k<9;k++){
   const x=(1.42+k*.38)*s;
   m.f(tiles[a],1.26,[x,.06,3.166],[x+.07,.06,3.166],[x+.07,4.19,2.598],[x,4.19,2.598])
  }
  lantern(m,.96*s,1.44,2.296,.302,true);
  m.stripe(0,1.18,0,4.94,.14,1.43,paper);
  for(let j=0;j<4;j++)b(0,2.28+j*.739,.145,1.25,.517,0,'e3bc86');
  panel(m,3*s,3.88,.99,1.22,.79,panes[(i+3)%4]);
  for(let j=-1;j<=1;j++)panel(m,(3+.32*j)*s,3.91,.97,.082,.93,timber);
  b(3*s,3.914,1.984,1.9,.35,.137,ochre);
  m.leaf(-2.53*s,2.66,3.26,1.26,1.68,i%7===1?'ffabb3':'afd95b',6)
 }
 // Set-back penthouse, glazed living rooms and planted sky terraces.
 function terraces(m,i,detail){
  const b=m.box.bind(m),s=i%2?1:-1,levels=3+(i%3),step=2.85;
  const trim=['d5845d','e1b074','8cb293'][i%3];
  b(0,0,.04,11.96,11.62,.13,'e7dbad');
  b(0,0,.18,10.97,10.1,levels*step,paper);
  for(let j=0;j<levels;j++){
   const z=j*step+.25;
   for(let k of signs){
    panel(m,0,5.105*k,z+.75,9.61,1.57,panes[(i+1)%4]);
    panel(m,k*5.507,0,z+.75,8.21,1.57,panes[(i+2)%4],true,.91);
    if(detail)for(let l of [-1,0,1]){
     panel(m,l*2.45,5.16*k,z+.74,.36,1.59,paper);
     panel(m,k*5.56,l*2.18,z+.74,.35,1.59,paper,true,.87)
    }
   }
   b(0,0,z+2.37,11.73,11.26,.34,trim);
   if(detail){
    b(s*1.9,5.53,z+.36,5.61,.89,.31,woodTone(i));
    b(s*1.9,5.54,z+.68,5.5,.95,.28,'88b846')
   }
  }
  const z=levels*step+.32;
  b(0,0,z,10.41,9.51,.16,'90ba47');
  b(s*1.96,-1.41,z+.17,5.4,5.6,2.58,paper);
  b(s*1.96,-1.41,z+2.75,5.92,6.09,.25,trim);
  panel(m,s*1.96,1.44,z+.4,4.76,1.81,panes[i%4]);
  if(detail)for(let l of [-1,0,1])m.leaf(-3.31*s,l*2.25,z+.18,1.11,2.55,l===1?'49974e':'79ae36',5)
 }
 function woodTone(i){return i%2?'b86439':'ce8b41'}
 function tower(m,i,detail){
  if(i%7<3)return terraces(m,i,detail);
  i=Math.abs(i|0);
  const b=m.box.bind(m),a=i%4,s=i%2?1:-1,z=13.7+2.67*(i%5),glass=panes[(i+2)%4];
  const levels=i%5+5,step=z/levels,d=4.44-.2*a;
  b(0,-.64,.06,10.06,2*d,z,glass);
  b(2.72*s,d-.07,.06,4.54,2.09,z-step*2,paper);
  const y=d+.991;
  for(const q of signs){
   panel(m,0,-.64+q*(d+.026),.07,1.24,z,paper);
   panel(m,q*5.052,-.67,.07,1.27,z,paper,true);
   for(const p of signs){
    panel(m,p*4.49,-.64+q*(d+.042),.062,1.16,z,paper);
    panel(m,q*5.031,-.64+p*(d-.56),.066,1.13,z,paper,true,.9)
   }
  }
  b(0,-.64,z+.058,10.68,2*d+.54,.35,paper);
  b(0,-.64,z+.413,9.47,2*d-.61,0,a===1?'92b547':'e48c53');
  b(-1.77*s,-1.33,z+.417,4.04,2.56,.61,paper);
  b(-1.77*s,-1.33,z+1.03,4.17,2.71,0,'c0b6a3');
  b(2.72*s,d-.13,z-step*2+.076,4.82,2.13,.26,paper);
  b(2.72*s,d-.13,z-step*2+.345,4.22,1.67,0,'7cb637');
  for(let j=0;j<levels;j+=detail?1:Math.ceil(levels/4)){
   const h=step*j+.16;
   if(j<levels-2)panel(m,2.72*s,y,h+.38,3.27,step*.66,glass);
   if(!detail){
    panel(m,0,d-.57,h,10.2,.46,paper);
    panel(m,0,-d-.71,h,10.2,.46,paper);
    for(const q of signs)panel(m,q*5.087,-.64,h,d*2,.46,paper,true,.92);
    continue
   }
   b(0,-.64,h,10.49,d*2+.52,.336,paper);
   for(const q of signs){
    for(const p of signs){
     if(q===1)panel(m,p*2.33,d-.569,h+.36,2.9,step-.65,panes[(i+j+(p>0?1:0))%4]);
     panel(m,q*5.083,-.64+p*(d*.472),h+.36,d*.623,step-.68,panes[(i+j+1)%4],true,.94)
    }
    panel(m,2.31*q,d-.541,h+.36,.104,step-.4,paper);
    if(j%2===1)panel(m,q*5.126,-.63,h+step-.23,2*d-.71,.29,stone,true)
   }
   if(j>=levels-2)continue;
   panel(m,2.72*s,y+.021,h+.35,.13,step-.46,paper);
   if(j%2===0){
    b(2.72*s,y+.23,h+.15,4.62,.611,.38,paper);
    b(2.72*s,y+.25,h+.547,4.34,.564,0,j%4?'709837':'87a545');
    panel(m,2.72*s,y+.536,h+.437,4.28,.189,'7bb946')
   }
  }
  if(!detail)return;
  for(let k=0;k<2;k++)m.leaf((k*1.48+1.87)*s,d-.109,z-2*step+.35,.703,.927,'5aa541',4);
  b(-2.22*s,d+.05,2.63,4.55,2.67,.24,'cd7349');
  b(2.01*s,-.28,z+.45,2.47,5.14,.35,'648d3b')
 }
 // Hip-and-gable roof above the opera stage. Pitch steepens towards the
 // ridge. Each corner bends upwards before ending in a painted finial.
 function stageRoof(m,y,z,a,b,r,t,h,lift,detail){
  const cols=detail?12:6,rows=detail?4:2;
  for(let k=0;k<4;k++){
   const shade=[1.13,.98,.8,.87][k],c=k%2===1,s=k<2?1:-1;
   function tile(u,v,dz=0){
    const x=s*(a+(r-a)*v),q=s*(b+(t-b)*v);
    const alt=z+h*v*(.32+.68*v)+lift*(1-v)**2*u**4;
    return [c?x:x*u,y+(c?q*u:q),alt+dz]
   }
   for(let j=0;j<cols;j++){
    const u=j*2/cols-1,U=(j+1)*2/cols-1;
    for(let n=0;n<rows;n++){
     const v=n/rows,V=(n+1)/rows;
     const end=c&&!t&&V===1;
     m.f('344355',shade,tile(u,v),tile(U,v),tile(U,V),end?null:tile(u,V));
     if(detail){
      const w=u+(c?.016:.012);
      m.f('526675',shade,tile(u,v,.026),tile(w,v,.026),tile(w,V,.026),end?null:tile(u,V,.026))
     }
    }
    m.f('202c3f',shade,tile(u,0),tile(U,0),tile(U,0,-.292),tile(u,0,-.292));
    m.f('e5a550',shade,tile(u,0,-.292),tile(U,0,-.292),tile(U,0,-.38),tile(u,0,-.38));
    if(detail)m.f('7f3723',shade,tile(u,0,-.38),tile(U,0,-.38),[0,y,z-.4])
   }
   for(let j=0;j<rows;j++){
    const v=j/rows,V=(j+1)/rows;
    for(const q of signs){
     if(c&&!t&&V===1)continue;
     m.f('657886',shade,tile(q,v,.062),tile(.966*q,v,.062),tile(.966*q,V,.062),tile(q,V,.062));
     if(detail)m.f(gold,shade,tile(q,v,.083),tile(.988*q,v,.083),tile(.988*q,V,.083),tile(q,V,.083))
    }
   }
   const p=tile(c?-1:1,0),tip=[p[0]*1.045,y+(p[1]-y)*1.044,p[2]+.698];
   m.f(gold,shade,p,tip,tile(c?-.94:.94,.11));
   m.f(ink,shade,p,tip,tile(c?-.93:.93,0))
  }
  if(t===0){
   m.box(0,y,z+h-.09,r*2+.25,.39,.267,'d99b3f');
   for(const s of signs){
    const x=r*s;
    m.f(gold,1,[x-s*.81,y,z+h+.13],[x,y,z+h-.04],[x+.53*s,y,z+h+.76]);
    if(detail)m.leaf(x,y,z+h+.16,.24,.39,gold,6)
   }
  }
 }
 function patio(m,x,y,detail,color){
  // Tea stall under an octagonal parasol.
  const n=8,p=(j,r,z)=>[x+r*Math.cos(Math.PI*j/4),y+r*Math.sin(Math.PI*j/4),z];
  m.box(x,y,.17,.13,.135,2.74,timber);
  for(let j=0;j<n;j++){
   const a=p(j,2.01,2.46),b=p(j+1,2.01,2.46),shade=.81+.043*j;
   m.f(color,shade,a,b,[x,y,3.06]);
   m.f('ffba56',shade,a,b,p(j+1,2.01,2.29),p(j,2.01,2.29))
  }
  m.disk(x,y,1.07,1.26,1.26,'d8914a',8);
  if(detail){
   for(const s of signs)for(const k of signs){
    const u=x+s*1.22,v=y+1.13*k;
    m.box(u,v,.15,.67,.66,.48,ochre);
    m.box(u,v,.63,.74,.73,.115,stone)
   }
   m.disk(x+.52,y+.241,1.09,.32,.32,paper,8);
   m.disk(x-.51,y-.21,1.09,.32,.32,paper,8)
  }
 }
 function opera(m,detail){
  const b=m.box.bind(m),y=-3.24;
  b(0,0,.027,26.95,21.94,.13,'eed3aa');
  b(0,y,.16,20.12,11.54,1.05,'c99469');
  b(0,y,1.21,20.51,11.83,.24,paper);
  for(let j=0;j<4;j++)b(0,2.59+(j+.5)*.531,.164,7.45,.557,(4-j)*.318,'f7dfb6');
  b(0,y-1.04,1.45,15.52,7.42,4.37,'903b27');
  panel(m,0,y+2.69,1.54,14.9,3.86,timber);
  for(let j=-2;j<=2;j++){
   const x=j*2.918;
   panel(m,x,y+2.72,1.64,2.63,3.59,ochre);
   panel(m,x,y+2.76,2.16,2.36,2.67,'010203');
   if(detail){
    for(let k=-3;k<=3;k++)panel(m,x+k*.347,y+2.79,2.14,.085,2.73,timber);
    for(let k=0;k<=3;k++)panel(m,x,y+2.82,2.19+k*.85,2.44,.084,timber)
   }
  }
  b(0,y,5.37,18.32,9.92,.32,red);
  b(0,y,5.69,18.69,10.21,.41,'7e2b20');
  for(const s of signs)for(const x of [-8.54,-4.21,4.21,8.54]){
   const v=y+s*4.54;
   b(x,v,1.42,.51,.54,4.09,'c63820');
   b(x,v,1.42,.79,.79,.36,stone);
   if(detail){
    b(x,v,5.04,1.43,.93,.32,'da5228');
    b(x,v,4.89,.86,.79,.15,gold);
    b(x,v,1.77,.61,.62,.18,ink)
   }
  }
  stageRoof(m,y,6.12,10.88,6.23,6.22,3.12,1.19,1.02,detail);
  b(0,y,7.07,12.76,6.48,2.24,'aa3321');
  for(const s of signs){
   for(let i=-2;i<=2;i++){
    const x=i*2.454;
    panel(m,x,y+s*3.28,7.49,1.912,1.47,'fd9b34');
    if(detail)for(let k=-1;k<=1;k++)panel(m,x+.5*k,y+s*3.33,7.45,.111,1.49,timber)
   }
   b(0,y+s*3.41,8.96,13.59,.61,.31,red);
   for(const x of [3.15,9.33])lantern(m,x*s,y+6.06,5.58,.56,detail);
   if(detail){
    lantern(m,s*9.33,y+6.06,4.08,.44,true);
    b(0,y+s*3.46,7.48,13.22,.458,.23,gold);
    for(let j=-3;j<=3;j++)b(j*2.09,y+s*3.53,7.68,.129,.162,.43,red);
    b(0,y+s*3.53,8.09,13.39,.18,.132,red);
    b(s*10.08,8.47,.166,1.24,1.29,.54,'b79e8d');
    b(s*10.08,8.47,.704,.57,.56,1.29,'897264');
    b(s*10.08,8.47,1.99,.938,.916,.65,'fed475');
    b(s*10.08,8.47,2.64,1.38,1.33,.199,ink);
    m.leaf(s*10.08,8.47,2.76,.47,.71,ink,4)
   }
   patio(m,s*7.98,6.36,detail,s>0?'d83820':'ed6427');
   for(const v of [-6.62,-1.24,4.11]){
    const x=s*11.83;
    m.leaf(x,v,.154,1.548,3.77,v<0?'69ab43':'e8868e',5);
    if(detail){
     m.leaf(x-s*.67,v+.97,.2,1.07,2.28,'8fb937',6);
     m.leaf(x,v-.31,2.49,1.36,2.47,v<0?'83bb4a':'ffaba0',6)
    }
   }
   if(detail){
    for(let j=0;j<3;j++){
     const x=s*(3.86+j*2.725);
     b(x,2.37,1.44,.32,.32,1.14,paper)
    }
    b(s*6.56,2.37,2.251,5.58,.25,.21,red);
    // Silk pennants frame the stage stairs without obstructing the aisle.
    const x=s*4.883;
    b(x,4.11,.16,.77,.81,.37,'b29175');
    b(x,4.11,.53,.102,.108,2.98,timber);
    b(x,4.11,3.51,1.41,.16,.12,gold);
    panel(m,x,4.203,1.38,1.11,2.15,red);
    panel(m,x,4.235,1.48,.923,.139,gold);
    panel(m,x,4.237,3.259,.923,.087,gold);
    m.f(gold,1,[x-.39,4.24,2.41],[x,4.24,1.91],[x+.39,4.24,2.41],[x,4.24,2.94]);
    m.f(red,1,[x-.22,4.277,2.41],[x,4.277,2.08],[x+.22,4.277,2.41],[x,4.277,2.74])
   }
  }
  b(0,7.59,.165,6.91,5.48,0,stone);
  b(0,7.59,.177,6.597,5.23,0,'f6e2b6');
  for(let j=-1;j<=1;j++)b(0,7.59+j*1.683,.196,6.23,1.519,0,'edc888');
  b(0,y+5.981,4.45,5.21,.419,1.35,gold);
  panel(m,0,y+6.218,4.556,4.968,1.13,'264346');
  // Twin cloud scrolls around a painted Sichuan opera mask.
  for(const s of signs){
   const at=(x,h,l=0)=>[x*s,y+6.251+l*.028,5.116+h];
   m.f(red,1,at(0,.482),at(.48,.371),at(.381,-.186),at(0,-.476));
   m.f(paper,1,at(.032,.05,1),at(.404,.276,1),at(.34,.039,1),at(.108,-.087,1));
   m.f(ink,1,at(.101,.065,2),at(.333,.118,2),at(.239,.018,2));
   m.f(gold,1,at(.094,-.177,1),at(.264,-.051,1),at(.368,-.091,1),at(.174,-.266,1));
   panel(m,1.504*s,y+6.265,5.064,1.453,.115,gold);
   panel(m,1.357*s,y+6.27,5.249,.603,.067,gold);
   panel(m,1.769*s,y+6.27,4.934,.562,.063,gold);
   m.f(gold,1,at(.608,0),at(.79,-.18),at(.958,0),at(.79,.214))
  }
  stageRoof(m,y,9.31,8.24,4.19,4.28,0,1.94,1.17,detail)
 }
 return {shop,court,tower,opera}
})();
