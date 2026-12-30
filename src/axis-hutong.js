// Front faces are +Y. Rooms on either side of a siheyuan turn toward its tree.
const Hutong=(()=>{
 const signs=[-1,1],slates=['414351','4a4a52','494c55','474856','4e5258'];
 const chalk='ffead0',clay='bc512b',ink='323440',red='d63721',pine='446577',
   dark='542d28',brass='ffbd44',stone='b59479',wood='813627';
 function pane(m,x,y,z,w,h,col,side=false,light=1){
  const a=side?0:w/2,b=side?w/2:0;
  m.f(col,light,[x-a,y-b,z],[x+a,y+b,z],[x+a,y+b,z+h],[x-a,y-b,z+h])
 }
 function lamp(m,x,y,z,r,hi){
  if(!hi){pane(m,x,y,z-r,r*1.7,r*2,red);return}
  m.leaf(x,y,z-r*1.27,r,2.6*r,'fb3c1e',6);
  m.disk(x,y,z+r*1.08,r*.57,r*.57,brass,6);
  pane(m,x,y,z-r*2.14,r*.38,r,brass);
  pane(m,x,y+r,z-r*.48,r*.37,r*1.13,'ff9b35')
 }
 // A shallow bell-cast pitch, capped gables and dark projecting bargeboards.
 function tiles(m,p,a,d,z,h,color,hi){
  for(const s of signs){
   const lit=s>0?1.11:.8;
   const tip=hi?.24:0;
   const point=(x,t,l=0)=>p(x,s*t*d,z+h*(1-t)*(1-.44*t)+l+(Math.max(0,Math.abs(x)/a-.75)*4)*tip*(.46+t*.54));
   const line=(x,y,u,v,l,col,light)=>m.f(col,light,point(x,u,l),point(y,u,l),point(y,v,l),point(x,v,l));
   const edges=hi?[-a,-a*.75,a*.75,a]:[-a,a];
   for(let k=1;k<edges.length;k++){
    const x=edges[k-1],y=edges[k];
    if(hi){line(x,y,0,.55,0,color,lit);line(x,y,.55,1,0,color,lit+.064)}
    else line(x,y,0,1,0,color,lit);
    m.f(ink,1,point(x,1),point(y,1),point(y,1,-.16),point(x,1,-.16));
    if(hi)line(x,y,.953,1,.018,ink,lit+.24)
   }
   for(const r of signs){
    const u=a*r;
    if(!hi){
     m.f(chalk,.9,point(u,0),point(u,1),p(u,s*d,z-.14),p(u,0,z-.14));
     continue
    }
    for(const [b,e] of [[0,.55],[.55,1]]){
     m.f(chalk,r>0?.85:1,point(u,b),point(u,e),p(u,s*d*e,z-.16),p(u,s*d*b,z-.16));
     line(u,u-r*.17,b,e,.06,'686670',lit)
    }
   }
   if(!hi){
    const n=Math.ceil(a/.95);
    for(let j=1;j<n;j++){
     const x=a*(j*2/n-1);
     line(x-.061,x+.061,0,1,.031,color,lit+.27)
    }
   }else{
    const n=Math.ceil(a/.22);
    for(let i=1;i<n;i++){
     const x=a*(i*2/n-1);
     line(x-.044,x+.044,0,.55,.033,color,lit+.34);
     line(x-.044,x+.044,.55,1,.033,color,lit+.4)
    }
   }
   m.f('83828a',lit,p(-a,0,z+h+.19),p(a,0,z+h+.19),p(a,.141*s,z+h+.046),p(-a,.141*s,z+h+.046))
  }
 }
 function hall(m,x,y,w,d,z,k,color,hi,gate=false){
  const p=(a,b,h)=>k?[x-k*b,y+k*a,h]:[x+a,y+b,h];
  const face=(a,b,h,ww,hh,col,lum=1)=>m.f(col,lum,p(a-ww/2,b,h),p(a+ww/2,b,h),p(a+ww/2,b,h+hh),p(a-ww/2,b,h+hh));
  const a=w/2-.26,b=d/2-.43;
  m.box(x,y,.11,k?2*b:2*a,k?2*a:2*b,z-.06,chalk);
  const h=gate?.89:d*.267;
  tiles(m,p,w*.5,d*.5,z,h,color,hi);
  face(0,b+.018,.22,2*a-.23,z-.24,gate?dark:wood);
  const bays=gate?1:w>11?5:3,step=(2*a-.56)/bays;
  for(let n=0;n<bays;n++){
   const u=(n-(bays-1)*.5)*step,door=u===0;
   const base=door?.29:.89,top=z-.38;
   face(u,b+.033,base,step-.21,top-base,door?red:pine);
   if(!hi)continue;
   if(door){
    face(u,b+.059,base,.062,top-base,dark);
    for(let s of signs){
     face(u+s*.21,b+.08,1.2,.14,.18,brass);
     face(u+s*(step*.5-.12),b+.075,.32,.14,top-.36,gate?clay:red);
     if(gate)for(let j=0;j<3;j++)face(u+s*.77,b+.08,.57+j*.68,.091,.094,brass)
    }
   }else{
    for(let j=-1;j<=1;j++)face(u+.205*step*j,b+.05,base,.081,top-base,clay);
    face(u,b+.07,top-.46,step-.18,.075,clay);
    face(u,b+.07,base-.08,step-.16,.085,stone);
   }
  }
  if(!hi)return;
  m.box(x,y,.1,k?d-.46:w-.32,k?w-.32:d-.46,.255,stone);
  m.box(x,y,z+h+.15,k?.18:w-.33,k?w-.33:.18,.13,'5d5a60');
  for(let s of signs){
   const [l,r]=p(s*(a-.21),b+.17,0);
   m.box(l,r,.25,.18,.18,z-.29,gate?red:clay);
   m.box(l,r,.25,.28,.29,.27,'ab9581');
   face(s*(a-.4),-b-.025,.31,.42,z-.33,'e4c5a4');
   if(k)pane(m,x,y+s*a+.03*s,z-.82,.87,.43,wood);
   else pane(m,x+s*a+.03*s,y,z-.82,.87,.43,wood,true)
  }
  face(0,b+.17,z-.37,2*a-.27,.22,red);
  if(gate){
   m.box(x,y+b+.196,z-.5,1.57,.102,.384,'224147');
   for(let j=-1;j<=1;j++)face(j*.34,b+.267,z-.43,.162,.217,brass)
  }
 }
 function yard(m,hi,i=0){
  i=Math.abs(i|0);
  const style=i%5,side=i%2?1:-1,color=slates[(i*3)%5],gx=style===0?0:style===4?side*2:4.66*side;
  const crown=['ffc12d','ec7157','97b73b','f39b24','81aa36'][style];
  m.box(0,0,.03,17.81,15.72,.13,'e1c7a4');
  m.box(0,.9,.167,10,7.15,0,'bfaa93');
  m.stripe(-.04,-4,0,5.6,.19,1.8,'f9e2bb');
  if(gx)m.stripe(0,4.38,gx,4.38,.187,1.72,'f9e2bb');
  m.stripe(gx,4.2,gx,7.76,.18,1.82,'f9e2bb');
  hall(m,0,-5.16,16.93,5.03,3.84+(i%3)*.26,0,color,hi);
  for(const s of signs){
   const short=style%2&&s===-side;
   hall(m,s*6.65,short?.73:1.59,short?5.89:7.99,4.02,3.2,-s,color,hi);
   const end=s*8.38,beg=gx+s*1.62,mid=(end+beg)/2,w=Math.abs(end-beg);
   if(short)hall(m,-side*2.9,5.44,10.24,3.31,2.82,0,color,hi);
   else{
    m.box(mid,6.58,.13,w,.56,1.93,'f4d9b5');
    m.box(mid,6.58,2.06,w,.8,.2,color);
    if(hi){
     pane(m,mid,6.88,.23,w,.39,'ab9078');
     for(let j=1;j*2.77<w;j++)m.box(beg+s*2.77*j,6.58,.13,.35,.77,2.11,stone)
    }
   }
   m.box(s*8.2,0,.15,.42,13,1.6,'e8c99e');
   m.box(s*8.2,0,1.75,.58,13,.12,ink)
  }
  hall(m,gx,6.08,4.38,2.77,3.24,0,'444854',hi,true);
  for(const s of signs)lamp(m,gx+1.45*s,7.31,2.42,.341,hi);
  const tx=side*(-2.59),ty=style%2?.08:1.14;
  m.box(tx,ty,.18,.43,.4,2.68,'794835');
  m.leaf(tx,ty,1.78,2.19,4.51,crown,6);
  m.leaf(tx+1.27,ty+.48,1.45,1.28,3.06,crown,6);
  if(style!==3){
   const u=side*2.34;
   m.leaf(u,-1.26,.14,1.11,2.13,style===0?'ec7559':'6c9d37',6);
   if(hi){
    m.leaf(u-.74,-1.37,.14,.64,1.26,'8bc24a',6);
    m.leaf(u+.79,-1.42,.14,.89,1.68,'97b73b',6)
   }
  }
  if(style===0){
   for(const s of signs)m.leaf(s*4.15,5.47,.15,.71,2.59,'7ab346',5)
  }
  if(!hi)return;
  for(let j=-2;j<=3;j++)m.stripe(-.92,j*1.12,.92,j*1.12,.2,.07,'d7b999');
  for(let s of signs){
   m.box(gx+s*1.88,7.25,.152,.65,.68,.5,'aa927d');
   m.box(gx+s*1.88,7.25,.652,.744,.76,.09,chalk);
   m.box(gx+s*1.88,7.25,.742,.414,.44,.21,'ba9b7d');
   if(s<0)m.leaf(tx+s*1.27,ty+.48,1.45,1.28,3.06,crown,6);
   m.leaf(tx-.23,ty+1.04*s,2.6,1.31,2.36,style%2?'ffb128':'bbd04f',6);
   m.box(s*2.97,-2.76,.16,2.34,.48,.32,'b99a7a');
   lamp(m,s*3.2,-2.61,2.93,.346,true)
  }
  for(let j=0;j<8;j++){
   const a=j*2.4,x=tx+Math.cos(a)*1.5,y=ty+Math.sin(a)*1.5;
   m.disk(x,y,.19,.137,.09,crown,4)
  }
  // Stone tea table set in the opposite half of the courtyard.
  m.box(-tx,1.4,.17,.41,.4,.85,stone);
  m.disk(-tx,1.4,1.038,.93,.93,chalk,9);
  for(let s of signs)m.box(-tx,1.4+s*1.26,.17,.61,.61,.55,'99786a')
 }
 // Qianmen restaurants alternate tiled shophouses with 1920s stucco fronts.
 function shop(m,hi,i=0){
  i=Math.abs(i|0);
  const t=i%5,qing=t===0||t===3,trim=['b13417','be562c','af4630','7c301f','916553'][t];
  const awning=['e94322','ec6421','d52d1c','e8ac3b','33746b'][t],lime=['ffe2ac','f8c07a','f9ddac','ffcf98','f2dfb8'][t];
  const z=5.89+.32*([0,2,1,1,0][t]),back=-3.35;
  const b=m.box.bind(m),f=(x,d,h,w,g,c)=>pane(m,x,1.37+d,h,w,g,c);
  b(0,0,.03,9.94,7.9,.13,'efd4af');
  b(0,-.99,.13,9,4.72,z-.13,lime);
  f(0,.012,.17,8.33,2.58,dark);
  if(qing){
   tiles(m,(x,y,h)=>[x,y-.86,h],4.83,3.06,z,1.55,slates[t],hi);
   f(0,.03,3.43,8.62,z-3.47,wood)
  }else{
   const top=t===2?2.52:3.93;
   b(0,-1,z,9.47,5.22,.34,chalk);
   b(0,-1.08,z+.374,8.47,4.24,0,t===4?'7c7774':'bb774e');
   b(0,1.23,z+.32,top,.54,.63,trim);
   f(0,.17,z+.41,top-.36,.39,lime);
   if(hi){
    const x=t===4?-2.61:2.61;
    b(x,-1.12,z+.39,2.13,2.02,.56,'d7955b');
    b(x,-1.12,z+.95,2.34,2.21,.15,lime);
    b(x,-1.12,z+1.11,1.98,1.79,0,'aa6349');
    pane(m,x,-.089,z+.41,.693,.39,wood);
    for(const s of signs){
     b(s*4.41,-.91,z+.34,.21,4.63,.21,lime);
     b(s*4.41,1.36,z+.34,.42,.44,.47,chalk);
     b(s*4.41,1.36,z+.81,.53,.51,.077,stone);
    }
    b(0,1.23,z+.938,top+.35,.75,.13,chalk);
    b(0,-3.41,z+.34,9.1,.21,.21,lime);
    b(0,1.45,z+.31,8.89,.32,.19,lime);
    for(let j=-1;j<=1;j++)f(.41*j,.19,z+.49,.29,.24,trim)
   }
  }
  // Floating fabric stripes hung from the shop beam, sloping towards the road.
  const strip=t===3?1:11,w=7.62/strip;
  for(let j=0;j<strip;j++){
   const a=-3.81+j*w,b=a+w,c=j%2?chalk:awning;
   m.f(c,1,[a,1.46,2.76],[b,1.46,2.76],[b,2.98,2.21],[a,2.98,2.21]);
   pane(m,(a+b)/2,2.98,1.96,w,.25,c,false,.88)
  }
  b(0,1.56,2.767,9.38,.66,.76,trim);
  f(0,.54,2.838,4.3,.59,t%2?'742e21':'204e51');
  for(let n=-1;n<=1;n++){
   const x=2.74*n;
   f(x,.047,3.94,2.18,z-4.36,pine);
   f(x,.062,.45,2.16,1.85,n?'4f7480':wood);
   if(!hi)continue;
   f(x,.073,z-.77,2.18,.067,lime);
   f(x,.092,1.86,2.1,.091,trim);
   f(x,.094,.42,.077,1.88,clay);
   for(const s of signs){
    f(x+s*.421,.099,3.9,.095,z-4.22,qing?clay:trim);
    f(x+s*1.116,.1,3.83,.099,z-4.16,trim);
    f(x+s*1.138,.088,.38,.11,1.94,trim);
    f(x+s*.57,.095,.61,.092,1.36,clay);
    if(!n)f(x+s*.51,.122,.91,.88,.9,'36596a')
   }
   b(x,1.48,3.74,2.42,.34,.165,qing?clay:chalk);
   b(x,1.52,z-.39,2.36,.31,.113,qing?clay:chalk);
  }
  for(const s of signs){
   f(s*4.16,.08,.22,.35,z-.24,trim);
   pane(m,s*4.52,-1,3.89,1.84,1.43,pine,true,.85);
   pane(m,s*2.07,back-.022,3.89,2.18,1.56,pine);
   if(hi){
    b(s*4.13,1.58,.16,.33,.39,2.62,trim);
    b(s*4.13,1.58,.16,.47,.56,.46,stone);
    b(s*4.13,1.58,3.53,.34,.38,z-3.53,qing?clay:chalk);
    b(s*4.13,1.58,3.53,.5,.54,.26,qing?brass:lime);
    b(s*4.13,1.58,z-.48,.5,.54,.26,qing?brass:lime);
    b(s*4.13,2.08,2.64,.11,1.04,.1,trim);
    lamp(m,s*4.13,2.51,2.05,.36,true);
    pane(m,s*4.55,-1,3.89,.13,1.47,lime,true);
    pane(m,s*4.541,-1,1.03,1.92,1.21,wood,true);
    pane(m,s*4.565,-1,1.13,1.61,.97,pine,true);
    pane(m,s*4.58,-1,1.13,.086,.97,clay,true);
    pane(m,s*4.578,-1,1.93,1.79,.066,trim,true);
    b(s*4.5,-1,.15,.18,4.78,.468,stone);
    b(s*4.5,-1,3.32,.18,4.76,.184,qing?clay:chalk);
    b(s*4.49,-1,3.79,.19,2.02,.134,lime);
    for(let j=-1;j<=1;j++)pane(m,s*2.07+j*.52,back-.048,3.87,.102,1.59,lime)
   }
  }
  if(!hi){
   for(let j=-2;j<=2;j++)f(j*.62,.549,2.961,.32,.291,brass);
   for(let s of signs){
    lamp(m,s*4.13,2.51,2.05,.39,false);
    b(s*3.17,2.22,.16,1.42,1.04,.71,trim)
   }
   return
  }
  for(let s of signs){
   b(s*4.4,3.14,.16,.68,.68,.48,trim);
   m.leaf(s*4.4,3.14,.65,.569,1.09,'86b338',5)
  }
  if(t===1||t===3){
   const k=t===3?1:-1;
   b(k*4.13,1.93,z-.62,.12,2.08,.12,wood);
   b(k*4.13,2.86,z-2.63,.69,.16,2.06,red);
   for(let j=0;j<3;j++)f(k*4.13,1.596,z-2.27+j*.533,.28,.28,brass);
   for(let r of signs)b(k*4.13,2.86,z-1.66+.97*r,.84,.228,.106,brass)
  }
  // Gilt edges and lozenges on wooden trade signs.
  f(0,.559,2.87,4.18,.056,brass);
  f(0,.559,3.33,4.18,.056,brass);
  for(let j=-2;j<=2;j++){
   const x=.69*j;
   m.f(brass,1,[x-.19,1.94,3.12],[x,1.94,3.29],[x+.19,1.94,3.12],[x,1.94,2.953])
  }
  if(qing){
   b(0,1.77,3.45,8.77,.97,.16,clay);
   f(0,.85,4.07,8.53,.114,'aa522f');
   for(let j=-10;j<=10;j++)f(j*.407,.84,3.54,.088,.564,wood)
  }
  for(let s of signs){
   const x=2.46*s;
   if(t===0||s>0&&t%2){
    b(x,2.15,.16,1.94,.93,.72,wood);
    b(x,2.15,.88,2.06,1.01,.163,'db8c3d');
    for(let n=-1;n<=1;n++)m.leaf(x+.58*n,2.2,1.05,.288,.434,t?'db4932':'f8c86d',4)
   }else{
    b(x,2.86,.16,.49,.48,.71,wood);
    m.disk(x,2.86,.88,.85,.83,chalk,8);
    for(let j of signs)b(x+j*1.14,2.87,.14,.53,.58,.41,'b65926')
   }
  }
 }
 // A tram pivots around the centre of its wheelbase. The nose is +X.
 function tram(m,hi){
  const b=m.box.bind(m),yellow='ffd769',scarlet='bc231a',black='292f36';
  const rings=[[-3.85,-1.22],[3.85,-1.22],[4.35,-.74],[4.35,.74],[3.85,1.22],[-3.85,1.22],[-4.35,.74],[-4.35,-.74]];
  const tints=[.82,.86,.89,.95,1,.955,.92,.86];
  function band(lo,top,col,k=1,l=k){
   for(let n=0;n<8;n++){
    const [x,y]=rings[n],[u,v]=rings[(n+1)%8];
    m.f(col,tints[n],[x*k,y*k,lo],[u*k,v*k,lo],[u*l,v*l,top],[x*l,y*l,top])
   }
  }
  b(0,0,.32,8.16,2.13,.38,black);
  band(.51,1.39,scarlet);band(1.39,2.79,yellow);
  band(2.79,2.91,black,1.034,1.034);band(2.91,3.05,'fdde98',1.034,.926);
  for(let n=0;n<8;n++)m.f('ffe8ad',1,[0,0,3.06],[...rings[n].map(x=>x*.926),3.05],[...rings[(n+1)%8].map(x=>x*.926),3.05]);
  b(0,0,3.05,5.32,1.22,.16,'b67e49');
  b(0,0,3.21,5.63,1.39,.101,yellow);
  for(let s of signs){
   const face=(x,z,w,h,c,d=0)=>pane(m,x,s*(1.233+d),z,w,h,c);
   face(0,.624,7.72,.086,brass);
   face(0,1.22,7.72,.065,brass);
   face(0,2.62,7.72,.094,scarlet);
   for(let j=-2;j<=2;j++)face(j*1.01,1.55,.9,.932,pine);
   for(let r of signs){
    const x=r*3.18;
    face(x,.53,1.19,2.03,wood,.02);
    face(x,1.29,.882,1.126,pine,.037);
    if(hi){
     face(x,.53,.073,1.91,'e8ae5c',.053);
     face(x,.67,.827,.39,clay,.053);
     b(x,s*1.169,.434,1.19,.28,.105,'977463')
    }
    const N=hi?10:7;
    for(let j=0;j<N;j++){
     const wheel=(n,k,d)=>[r*2.55+.388*k*Math.cos(2*Math.PI*n/N),s*(1.076+d),.406+.388*k*Math.sin(2*Math.PI*n/N)];
     m.f(black,1,[r*2.55,s*1.076,.406],wheel(j,1,0),wheel(j+1,1,0));
     if(hi){
      m.f('6f6960',1,[r*2.55,s*1.099,.406],wheel(j,.48,.023),wheel(j+1,.48,.023));
      m.f(black,.72,wheel(j,1,0),wheel(j+1,1,0),wheel(j+1,1,-.21),wheel(j,1,-.21))
     }
    }
   }
   pane(m,s*4.369,0,1.55,1.31,.945,pine,true);
   b(s*4.3,0,.422,.29,1.83,.192,black);
   if(hi){
    pane(m,s*4.373,0,1.54,.084,.96,brass,true);
    b(s*4.373,0,.86,.105,.43,.41,'ffd368');
    b(s*4.428,0,.913,.052,.26,.285,chalk);
    face(0,2.184,5,.071,'86a0a0',.021);
    face(0,.789,1.098,.31,brass,.02);
    face(0,.851,.87,.17,'a53a1c',.04);
    for(let j=-2;j<=2;j++)b(j*1.01,s*1.215,1.46,.974,.099,.09,'fff1b8');
    for(let r of signs){
     const a=[s*3.91,r*1.174,1.54],c=[s*4.313,r*.787,1.54];
     m.f(pine,.95,a,c,[c[0],c[1],2.47],[a[0],a[1],2.47])
    }
   }
   const y=s*.34;
   m.f(black,1,[.84,y,3.29],[.68,y,3.29],[-.5,y,3.64],[-.5,y,3.70]);
   m.f(black,1,[.84,y-.041,3.315],[.84,y+.041,3.315],[-.5,y+.041,3.70],[-.5,y-.041,3.70]);
   m.f(black,1,[-1.84,y-.041,3.315],[-1.84,y+.041,3.315],[-.5,y+.041,3.70],[-.5,y-.041,3.70]);
   if(hi)for(let j=-2;j<=2;j++)pane(m,j*.96,s*.624,3.091,.78,.082,wood)
   m.f(black,1,[-1.84,y,3.29],[-1.66,y,3.29],[-.5,y,3.64],[-.5,y,3.70])
  }
  b(-.49,0,3.623,.092,1.267,.072,ink)
 }
 return {yard,shop,tram}
})();
