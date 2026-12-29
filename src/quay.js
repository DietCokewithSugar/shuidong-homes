// Miniature waterfront. One world unit is roughly a metre. All props are solid meshes.
const Quay=(()=>{
 const {PI,sin,cos,min,max,floor}=Math, tau=2*PI,ivory='ffefd0',ink='354457',oak='975735',tile='376379',jade='228777',red='ea503b',gold='ffb733',glass='48728a',light='ffdb78';
 const colors=['75bf86','499968','8ac751','409777','b2d962','72bb59'];
 
 function beam(m,x,y,z,a,b,c,r,col){
  const v=[a-x,b-y,c-z],l=Math.hypot(...v)||1,s=Math.hypot(v[0],v[1])||1;
  const u=s===1&&v[0]===0&&v[1]===0?[r,0,0]:[-r*v[1]/s,r*v[0]/s,0];
  const w=[(v[1]*u[2]-v[2]*u[1])/l,(v[2]*u[0]-v[0]*u[2])/l,(v[0]*u[1]-v[1]*u[0])/l];
  const pts=[[x,y,z],[a,b,c]].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.map((q,n)=>q+u[n]*i+w[n]*j)));
  for(let i=0;i<4;i++)m.f(col,[.85,1,.91,1.09][i],pts[0][i],pts[0][(i+1)%4],pts[1][(i+1)%4],pts[1][i]);
  m.f(col,1,...pts[1])
 }
 function cylinder(m,x,y,z,r,h,col,n=10,r2=r){
  for(let i=0;i<n;i++){
   const pt=(a,d,u)=>[x+d*cos(tau*a/n),y+d*sin(tau*a/n),z+u];
   const a=pt(i,r2,h),b=pt(i+1,r2,h);
   m.f(col,.89+.12*sin(tau*(i-.8)/n),pt(i,r,0),pt(i+1,r,0),b,a);
   m.f(col,1.05,a,b,[x,y,z+h])
  }
 }
 function lantern(m,x,y,z,k=1){
  m.leaf(x,y,z-.39*k,.33*k,.79*k,'ff5431',8);
  for(const s of [-1,1])m.box(x,y,z+s*.33*k,.33*k,.33*k,.081*k,gold);
  m.box(x,y,z-.6*k,.085*k,.085*k,.25*k,'ffae22');
  m.box(x-.045*k,y+.31*k,z-.085*k,.16*k,.04*k,.2*k,'ffcb55')
 }
 function tree(m,x,y,z,k=1,full=false,pink=false){
  if(z<.08)m.disk(x+.58*k,y-.22*k,z+.02,k*1.44,k*1.03,'89ab66',10);
  m.box(x,y,z,.39*k,.39*k,2.15*k,'86543c');
  for(const a of [-1,1])beam(m,x,y,z+k,a*.85*k+x,y,z+k*2.1,.11*k,oak);
  const tone=pink?['ef878b','ffb39a','ffa293','f38281','ffc7a1','ff9b94']:colors;
  m.leaf(x,y,z+1.46*k,1.52*k,2.5*k,tone[1],8);
  for(let i=0;i<(full?9:4);i++){
   const a=i*2.4,r=i<5?.95:.54;
   m.leaf(x+k*r*cos(a),y+k*r*sin(a),z+k*(i<5?1.55+.24*cos(i):2.52),k*(.94+.2*sin(i)),k*(1.78+.23*cos(a)),tone[(i+2)%6],full?7:5)
  }
  m.leaf(x-.23*k,y,z+2.72*k,.9*k,1.6*k,tone[4],6)
 }
 function flowers(m,x,y,z,n=4){
  m.box(x,y,z,.38*n,.42,.25,'c36743');
  m.box(x,y,z+.2,.38*n+.09,.49,.09,'fbac75');
  for(let i=0;i<n;i++){
   const a=x+.37*(i-(n-1)*.5);
   m.leaf(a,y,z+.24,.27,.41,colors[i%3],5);
   m.leaf(a,y+.15,z+.49,.145,.24,['ff5b58','ffd24d','ff9783','fffade'][i%4],5)
  }
 }
 function parasol(m,x,y,z,r,col){
  m.box(x,y,z,.067,.067,1.98*r,oak);
  for(let i=0;i<12;i++){
   const p=j=>[x+r*cos(j*PI/6),y+r*sin(j*PI/6),z+1.66*r],a=p(i),b=p(i+1),c=i%2?col:'fff4cf';
   m.f(c,.95+.065*sin(i*.52),a,b,[x,y,z+r*2.02]);
   m.f(c,.87,a,b,[b[0],b[1],b[2]-.11*r],[a[0],a[1],a[2]-.11*r])
  }
  m.box(x,y,z+2*r,.1,.1,.12,oak)
 }
 function people(m,x,y,z,k,coat,travel=0,rain=false,hat=false,dir=1){
  m.disk(x+.08*k,y,z+.01,.37*k,.21*k,'977e69');
  for(const i of [-1,1]){
   const a=x+i*.113*k,b=y+i*travel*.14*k;
   m.box(a,b,z+.055*k,.156*k,.16*k,.45*k,ink);
   m.box(a,b+.045*k,z+.015*k,.18*k,.23*k,.10*k,'5b4132');
   m.box(x+i*.25*k,y-i*travel*.12*k,z+.5*k,.123*k,.16*k,.34*k,coat);
   m.box(x+i*.25*k,y-i*travel*.12*k,z+.43*k,.127*k,.16*k,.12*k,'f5b580')
  }
  m.box(x,y,z+.37*k,.42*k,.33*k,.53*k,coat);
  m.box(x,y,z+.94*k,.47*k,.45*k,.43*k,'ffc48f');
  const hair=hat?'663a2b':'403335';
  m.box(x,y,z+1.24*k,.52*k,.48*k,.18*k,hair);
  m.box(x,y-.18*k,z+1.02*k,.52*k,.18*k,.3*k,hair);
  for(const i of [-1,1])m.box(x+(i*.077+dir*.045)*k,y+.231*k,z+1.08*k,.05*k,.025*k,.065*k,'392b28');
  if(hat){cylinder(m,x,y,z+1.38*k,.38*k,.08*k,gold);cylinder(m,x,y,z+1.46*k,.24*k,.135*k,'ffdd7c')}
  if(rain)parasol(m,x+.15*k,y,z+.74*k,.62*k,coat)
 }
 function arch(m,x,y,z,r,col){
  for(let i=0;i<12;i++){
   const p=(j,w)=>[x+w*cos(j*PI/12),y,z+w*sin(j*PI/12)];
   m.f(col,1,p(i,r),p(i+1,r),p(i+1,r+.14),p(i,r+.14))
  }
 }
 // Recessed shopfronts, corded awnings, flower balconies and tiled parapets.
 function shop(m,index,n,night,owned,renovated,clock){
  const b=m.box.bind(m),w=5.82,h=n*2.44+.58,center=index===0;
  const wall=['f7b080','6fc8bc','f1ac81','f8cf73','ffebbf','f68e69','93cbbe','efd0a0','f48e6e'][index+4];
  const accent=[jade,'345671','a83f34',jade,'16786d','35658a','cd563d',jade,tile][index+4];
  const win=night?light:'3f6477';
  b(0,0,0,w,5.37,h,wall);b(0,0,0,w+.03,5.43,.43,'a27a62');
  for(const s of [-1,1])b(s*2.69,2.73,.01,.29,.34,h,'ffe5bc');
  for(let j=0;j<n;j++){
   const z=.38+j*2.44;
   b(0,0,z+2.18,w+.16,5.71,.23,'c58158');
   b(0,0,z+2.28,w+.27,5.82,.17,ivory);
   for(let l=-1;l<=1;l++){
    const x=l*1.64;
    if(j===0){
     b(x,2.74,.1,1.54,.16,2.46,accent);
     b(x,2.84,.4,1.31,.09,1.83,l===0&&!owned&&center?'b77a52':win);
     for(let i=-1;i<=1;i++)b(x+i*.615,2.91,.38,.073,.05,1.84,l===0?oak:ivory);
     b(x,2.92,1.8,1.32,.06,.079,ivory);
     if(!l){b(x+.15,2.98,1.03,.06,.08,.25,gold);b(0,3.12,.017,1.72,.48,.13,'ccb190')}
     else if(index%2===0)flowers(m,x,3.02,.23,3)
    }else{
     b(x,2.721,z+.32,1.27,.1,1.77,'b47654');
     b(x,2.79,z+.37,1.14,.115,1.68,ivory);
     b(x,2.856,z+.47,.92,.052,1.4,night&&((l+j+index)%4!==0)?'ffe183':glass);
     b(x,2.905,z+.48,.064,.07,1.42,ivory);
     b(x,2.905,z+1.45,1,.06,.071,ivory);
     b(x,2.9,z+.34,1.46,.31,.13,ivory);
     if(index%2===0){
      arch(m,x,2.848,z+1.71,.55,ivory);
      for(const a of [-1,1])b(x+a*.655,2.94,z+.59,.2,.12,1.19,accent)
     }
     if(j===1&&center&&owned||j===2&&index%2)flowers(m,x,3.10,z+.41,3)
    }
    b(2.935,x,z+.44,.09,1.07,1.34,'dfb58f');
    b(2.99,x,z+.48,.07,.85,1.21,night?'efb351':glass);
    b(3.07,x,z+.41,.26,1.17,.11,ivory);
    b(3.04,x,z+.48,.09,.08,1.25,ivory)
   }
   if(j===1&&(index%2||center)){
    b(0,3.06,z+.23,5.42,.87,.14,ivory);
    b(0,3.48,z+1,5.32,.09,.1,accent);
    for(let i=-9;i<=9;i++)b(i*.287,3.48,z+.35,.055,.055,.67,accent)
   }
  }
  if(index%3!==-2){
   for(let i=-6;i<=6;i++){
    const x=i*.398,c=i%2?ivory:accent;
    m.f(c,1,[x-.2,2.88,2.63],[x+.2,2.88,2.63],[x+.2,3.7,2.21],[x-.2,3.7,2.21]);
    b(x,3.69,2.03,.398,.07,.18,c)
   }
  }else Mini.hip(m,0,2.83,2.36,5.98,2.05,.67,tile,true);
  if(center||index===-2){
   for(const s of [-1,1])lantern(m,s*2.36,3.4,1.8,.85);
   if(center){
    b(0,3.66,2.36,2.57,.19,.71,oak);b(0,3.78,2.41,2.43,.061,.61,accent);
    for(const a of [-1,1])b(a*.93,3.835,2.65,.19,.05,.15,gold);
    b(-.14,3.85,2.66,.7,.05,.085,gold);b(.11,3.85,2.53,.09,.05,.19,gold);
    for(const s of [-1,1])b(-.51+s*.14,3.84,2.54,.086,.06,.31,gold);
    b(-.51,3.84,2.54,.3,.06,.078,gold);b(-.51,3.84,2.82,.3,.06,.078,gold)
   }
  }
  if(index===1&&clock){
   b(0,0,h,3.9,4.2,3.7,'ffcf8c');
   for(const s of [-1,1])b(s*1.67,2.13,h,.33,.32,3.72,ivory);
   for(let i=0;i<24;i++){
    const pt=(a,r)=>[r*cos(a*PI/12),2.25,h+1.99+r*sin(a*PI/12)];
    m.f(ink,1,[0,2.25,h+1.99],pt(i,1.34),pt(i+1,1.34));
    m.f(ivory,1,[0,2.29,h+1.99],pt(i,1.12),pt(i+1,1.12))
   }
   beam(m,0,2.34,h+2,0,2.34,h+2.85,.064,ink);beam(m,0,2.34,h+2,.71,2.34,h+2.15,.063,ink);
   Mini.hip(m,0,0,h+3.78,4.6,4.7,2.97,tile,false);b(0,0,h+6.66,.13,.13,1.33,gold)
  }else if(index%3===1||index===-2||center){
   Mini.hip(m,0,0,h+.08,6.34,6.13,center?1.97:1.59,center?'276672':index===1?'be6144':'435976',true);
   b(0,0,h+.02,6.21,6.14,.16,accent);
   if(renovated&&center)for(const s of [-1,1])lantern(m,s*2,3.21,h-.42,1.11)
  }else{
   b(0,0,h,5.94,5.6,.21,'cb8262');b(0,0,h+.21,5.61,5.15,.066,'efae85');
   for(const i of [-1,1]){
    b(i*2.8,0,h+.16,.18,5.5,.61,ivory);b(0,i*2.7,h+.16,5.76,.23,.61,ivory)
   }
   b(0,2.71,h+.24,3.3,.26,1.09,ivory);b(0,2.73,h+1.33,3.42,.33,.13,accent);
   for(let i=-2;i<=2;i++)b(i*.41,2.889,h+.67,.16,.06,.39,accent);
   cylinder(m,1.41,-.71,h+.27,.73,1.24,'9ca7a5');cylinder(m,1.41,-.71,h+1.5,.78,.11,tile);
   if(index===-1)flowers(m,-1,1.6,h+.28,5)
  }
 }
 function tower(m,night,n=5){
  m.box(0,0,0,5.3,5.3,.58,'b29376');
  for(let j=0;j<n;j++){
   const s=4.04-j*.45,z=.56+j*2.24;
   m.box(0,0,z,s,s,2.33,ivory);
   for(let i=-1;i<=1;i++){
    m.box(i*s*.324,s*.5,z+.27,s*.17,.12,1.38,night?light:red);
    m.box(s*.5,i*s*.324,z+.27,.12,s*.17,1.38,night?light:red)
   }
   m.box(0,0,z+1.54,s+.65,s+.65,.29,red);
   Mini.hip(m,0,0,z+1.8,s+2.39,s+2.39,j===n-1?1.96:.95,tile,true)
  }
  cylinder(m,0,0,n*2.24+1.71,.19,1.83,gold,7,.035)
 }
 function pavilion(m,night){
  m.box(0,0,0,4.37,3.83,.32,'b27751');m.box(0,0,.32,4.47,3.93,.13,'ffe4ae');
  for(const a of [-1,1])for(const b of [-1,1]){
   m.box(a*1.71,b*1.45,.45,.28,.28,3.13,'c04b31');m.box(a*1.71,b*1.45,.46,.41,.41,.36,'674b42');
   lantern(m,a*1.86,b*1.73,2.96,.93)
  }
  for(const s of [-1,1])m.box(s*1.68,0,.75,.52,3.24,.24,oak);
  m.box(0,0,3.33,4.31,3.52,.33,red);
  Mini.hip(m,0,0,3.6,5.62,5.12,1.88,'29727a',true);Mini.hip(m,0,0,4.87,3.54,3.2,1.47,tile,true);
  m.leaf(0,0,6.27,.23,.58,gold)
 }
 function bridge(m){
  for(let i=0;i<22;i++){
   let y=-8+i*.76,z=.7+1.69*sin(i*PI/21);
   m.box(0,y,z,3.77,.79,.39,'ccab8d');m.box(0,y,z+.36,3.86,.79,.086,'ffe9c7');
   for(const s of [-1,1]){
    m.box(s*1.72,y,z+.42,.23,.24,.74,ivory);m.box(s*1.72,y,z+1.14,.27,.79,.17,'b8794a');
    if(i%5===0)lantern(m,s*1.76,y,z+1.83,.84)
   }
   if(i<3||i>18)m.box(0,y,-.3,3.53,.8,z+.3,'997760')
  }
 }
 function bao(m){
  for(let i=0;i<3;i++)cylinder(m,0,0,.13*i,.32,.126,i===1?'bf6d36':'edac52');
  for(let i=-1;i<=1;i++)m.leaf(i*.157,i%2?.07:-.115,.39,.126,.21,'ffefd3',7)
 }
 function cart(m){
  const b=m.box.bind(m);b(0,0,.28,2.39,1.19,.65,'ca6042');b(0,0,.92,2.54,1.29,.1,'ffe2a7');
  for(const i of [-1,1]){
   b(i*.92,0,.06,.19,1.29,.46,ink);
   b(i*1.08,0,.97,.093,.1,1.38,oak)
  }
  for(let j=-4;j<=4;j++)b(j*.32,0,2.25,.32,1.89,.16,j%2?ivory:'ee6342');
  for(let j=-1;j<=1;j++){
   cylinder(m,j*.67,.31,1.02,.31,.39,'d8954d');
   for(let i=-1;i<=1;i++)m.leaf(j*.67+i*.145,.31+(i%2)*.119,1.41,.13,.21,ivory)
  }
 }
 function cat(m){
  const b=m.box.bind(m);b(0,0,.15,.42,.72,.42,'ef9137');b(0,.27,.52,.58,.49,.45,'ffac45');
  b(0,.49,.52,.34,.067,.18,ivory);
  for(const i of [-1,1]){
   b(i*.19,.3,.95,.13,.16,.15,'ee8935');b(i*.123,.525,.74,.064,.037,.079,ink);
   for(const j of [-1,1])b(i*.145,j*.23,.012,.13,.14,.18,ivory)
  }
  beam(m,0,-.31,.32,.19,-.67,.73,.07,'cc6c29')
 }
 function bicycle(m){
  for(let j of [-1,1]){
   for(let i=0;i<12;i++){
    const point=t=>[.53*j+.33*cos(t*PI/6),0,.36+.33*sin(t*PI/6)];
    beam(m,...point(i),...point(i+1),.036,ink)
   }
   beam(m,j*.53,0,.36,j*.23,0,.88,.037,jade)
  }
  beam(m,-.54,0,.34,.33,0,.75,.043,jade);
  m.box(.44,0,.74,.46,.5,.34,'2d9672');m.box(-.29,0,.91,.1,.61,.06,ink)
 }
 function easel(m){
  for(const s of [-1,1])beam(m,0,0,1.61,.56*s,.1,0,.048,oak);
  m.box(0,0,.41,1.04,.1,1.06,ivory);m.box(0,.06,.48,.91,.04,.38,jade);
  m.box(0,.06,.86,.91,.04,.52,'ffb17b');m.box(.08,.09,1.06,.22,.04,.22,ivory)
 }
 function lion(m){
  m.leaf(0,0,.07,.68,1.38,red,8);
  for(const s of [-1,1]){
   m.leaf(s*.31,.33,.53,.35,.66,ivory);
   m.box(s*.29,.675,.76,.18,.08,.22,ink);m.box(s*.63,0,.95,.23,.28,.37,red)
  }
  m.leaf(0,0,1.31,.14,.36,gold);m.box(0,.49,.29,.73,.29,.25,gold);
  m.box(0,.63,.22,.69,.09,.14,ivory)
 }
 function boat(m,dragon=false){
  const b=m.box.bind(m);
  b(0,0,0,4.89,1.51,.44,'7b4530');b(0,0,.39,5.53,1.69,.22,dragon?gold:'e89551');
  for(const i of [-1,1]){
   beam(m,i*2.12,0,.2,i*3.13,0,.82,.28,oak);
   if(dragon)continue;
   for(const s of [-1,1]){b(i*1.49,s*.59,.5,.13,.13,1.48,red);lantern(m,i*1.75,s*.72,1.69,.77)}
  }
  if(!dragon){Mini.hip(m,0,0,1.99,4.38,2.14,.71,tile,true,true);b(0,0,.69,2.73,.89,.91,'ffd37e')}
  else{
   b(2.6,0,.7,.68,.69,1.22,red);b(3.1,0,1.46,1.31,.82,.56,gold);
   for(const s of [-1,1]){
    b(2.74,s*.42,1.77,.178,.084,.18,ink);
    beam(m,2.69,s*.24,1.99,2.38,s*.36,2.57,.074,ivory);
    for(let j=-2;j<=2;j++)beam(m,j*.82,s*.35,.98,j*.82-.49,s*1.42,-.02,.078,gold)
   }
   for(let i=-2;i<3;i++)people(m,i*.84,0,.61,.79,i%2?red:jade,0,false,true)
  }
 }
 function item(m,id,x,y,z,k=1){
  const scales=[1.8,1.05,.29,.57,.87,.75,.13,.133,.26,.91,1.55,.28];
  m.locate(x,y,z,k*scales[id],id===7?-1.08:0);
  switch(id){
   case 0:bao(m);break;case 1:cat(m);break;case 2:boat(m);break;
   case 3:parasol(m,0,0,0,1,'f03c5c');break;case 4:bicycle(m);break;case 5:easel(m);break;
   case 6:tower(m,false,4);break;case 7:bridge(m);break;case 8:pavilion(m,false);break;
   case 9:lion(m);break;case 10:lantern(m,0,0,.86);break;case 11:boat(m,true)
  }
  m.locate(0,0)
 }
 function room(floor,state){
  const m=new Mini.Mesh(),b=m.box.bind(m),lounge=floor===1,roof=floor===2;
  b(0,0,-.52,12.66,9.65,.53,'9f5c46');b(0,0,-.22,12.79,9.81,.21,'ffd491');
  for(let i=0;i<15;i++){
   b(0,i*.62-4.34,0,12.28,.611,.12,roof?['d59069','e59e74'][i%2]:['efb47e','facd93','eab37e'][i%3]);
   for(let j=0;j<3;j++)b(-5+j*4+i%3,i*.62-4.34,.122,.014,.612,0,'be8359')
  }
  const w=roof?.76:4.91;
  b(-6.08,0,0,.32,9.59,w,roof?'487d78':'f1be81');b(0,-4.58,0,12.29,.32,w,roof?'57a899':lounge?'acd1b6':'fce0a4');
  b(-6.08,0,w,.44,9.62,.17,oak);b(0,-4.58,w,12.46,.44,.17,oak);
  if(!roof){
   for(let i=-1;i<=1;i++){
    const a=i*3.57;b(a,-4.38,1.78,2.89,.21,2.63,ivory);b(a,-4.24,1.91,2.63,.13,2.36,state.e.phase===3?'384d77':'82cdd9');
    b(a,-4.13,1.93,.094,.08,2.42,ivory);b(a,-4.13,3.56,2.62,.087,.104,ivory);
    b(a,-4.09,1.69,3.17,.56,.18,oak);
    for(const s of [-1,1])b(a+s*1.36,-4.06,1.84,.31,.27,2.63,lounge?jade:'ed815e')
   }
   for(let i=0;i<2;i++){b(-5.81,1.11-i*3,1.81,.24,2.22,1.72,oak);b(-5.63,1.11-i*3,1.92,.15,1.99,1.48,i?'ffc76b':'4db2a5');b(-5.5,1.3-i*3,2.23,.14,.89,.67,ivory)}
  }else{
   parasol(m,3.46,1.21,.14,2.14,'ef6b46');cylinder(m,3.46,1.21,.14,.19,.88,oak);cylinder(m,3.46,1.21,1.02,1.16,.14,ivory);
   for(let i=0;i<4;i++)cylinder(m,3.46+1.68*cos(PI*i/2),1.21+1.68*sin(PI*i/2),.14,.44,.59,jade)
  }
  b(-.31,1.22,.13,6.26,4.38,.04,lounge?'df6b4f':'257e75');
  for(const a of [-1,1]){
   b(-.31,1.22+2*a,.174,5.89,.063,.012,ivory);b(-.31+2.91*a,1.22,.174,.063,4.03,.012,ivory)
  }
  b(.05,-3.11,.13,10.4,1.62,.84,oak);b(.05,-3.11,.97,10.64,1.81,.16,'f6c084');
  for(let i=0;i<4;i++){
   const a=2.58*(i-1.5),id=4*floor+i;
   b(a,-2.29,.22,2.41,.08,.57,'c87a4b');b(a,-2.22,.51,.35,.073,.09,gold);
   cylinder(m,a,-3.01,1.13,.98,.095,state.marks[id]?'ffdf87':'b47a55');
   if(state.marks[id])item(m,id,a,-3.01,1.23,1.03);
   if(state.marks[id]===2)m.leaf(a,-2.095,1.23,.16,.28,gold)
  }
  if(lounge){
   b(-3.99,.8,.28,1.99,4.6,.73,'387970');b(-4.87,.8,.8,.43,4.58,1.17,jade);
   for(const a of [-1,1]){b(-3.91,.8+a*.94,.91,1.58,1.83,.29,'79b68b');b(-4,.8+2.12,.7,1.91,.39,.83,'54a089');b(-4.39,.8+a*1.46,1.21,.43,.78,.73,'ffbe48')}
   b(3.44,.93,.14,3.46,4.83,.56,oak);b(3.44,.93,.7,3.41,4.78,.27,ivory);
   b(3.44,1.59,.96,3.47,3.49,.35,'e7704e');b(3.44,.22,1.32,3.48,.19,.03,'ffb36b');
   for(const a of [-1,1])b(3.44+a*.79,-.92,.97,1.34,.85,.31,'ffefc4');
   if(state.total>=6)item(m,1,3.35,1.88,1.33);
   cylinder(m,-.7,.49,.18,.33,.58,oak);cylinder(m,-.7,.49,.76,1.1,.13,ivory);
   if(state.guest!=null){m.locate(.53,2.02,.18,1.34);people(m,0,0,0,1.18,['ed5065','237f66','367ca5'][state.guest-3],0,false,state.guest===4);m.locate(0,0)}
  }else if(!roof){
   b(-1.91,.64,.17,5.95,1.44,1.21,'a95532');b(-1.91,.64,1.38,6.14,1.64,.21,'ffdb91');
   for(let i=0;i<15;i++)b(-4.65+i*.389,1.38,.21,.31,.08,1.12,'d37a45');
   b(-.33,.43,1.59,1.38,.81,.23,'375264');b(-.33,.41,1.82,1.12,.52,.69,jade);b(-.33,.69,1.93,.84,.05,.37,'cce9b2');
   if(state.total>=3){
    b(-3.37,.56,1.59,1.29,1.11,.46,oak);cylinder(m,-3.37,.56,2.05,.46,.09,ink);
    beam(m,-3.85,.43,2.04,-3.83,.43,2.79,.07,gold);cylinder(m,-3.83,.43,2.63,.08,.96,'ffb43c',9,.74)
   }
   cylinder(m,3.71,1.42,.18,.22,.93,oak);cylinder(m,3.71,1.42,1.11,1.34,.17,'ffdf9a');
   for(const a of [-1,1])cylinder(m,3.71,1.42+a*1.71,.16,.48,.68,'ce6941');
   item(m,0,3.71,1.42,1.27,.83)
  }
  flowers(m,-4.17,3.89,.14,6);flowers(m,4.13,3.89,.14,5);
  if(!roof)for(const s of [-1,1])lantern(m,s*5.63,-3.21,4.16,1.61);
  else{tree(m,-4.31,.37,.14,1.08,true,true);for(let i=0;i<10;i++)lantern(m,-5.35+i*1.18,-4.37,2.41+.55*cos(i*.69),.9)}
  return m.seal()
 }
 // Cache static geometry; avoid recomputing a depth mask for each moving character.
 function street(state,far){
  const m=new Mini.Mesh(),b=m.box.bind(m),e=state.e,night=e.phase===3,lamps=[];
  const shadow=e.rain?'cbad89':night?'ab906d':'e8b476';
  const drift=e.phase===2?1.65:.78;
  const shade=(x,y,w,d,h=1)=>m.disk(x+drift*h,y-.33*h,.158,w,d,shadow,12);
  const water=e.rain?'66aab2':'48c1c3';
  b(0,0,-1.35,320,320,.49,'99c475');
  b(0,17,-.79,271,16.2,.32,water);
  b(0,-42,-.85,260,103.43,.85,'b8ce7d');
  b(0,70,-.81,265,92.1,.56,'9dbc74');
  b(0,9.43,-.56,122,1.24,.61,'ae7e57');b(0,9.69,.051,122,.81,.14,'f6deaf');
  b(0,10.48,-.468,129,.67,0,'79d5c5');b(0,11.2,-.468,123,.25,0,'5dccc3');
  for(let i=0;i<149;i++){
   const x=sin(i*324)*47,y=10.54+(i*7.65)%13;
   b(x,y,-.46,.4+(i%9)*.27,.062+i%3*.055,0,['7edbce','a2e4d4','37b4b4'][i%3])
  }
  b(0,1.53,0,120,16.1,.086,'f2c18d');b(0,5.76,.09,120,7.62,.054,'ffda9d');
  b(0,0,.096,120,4.11,.03,e.rain?'849ca4':'989993');
  for(const s of [-1,1]){
   b(0,s*2.01,.115,120,.21,.094,ivory);b(0,s*1.76,.132,120,.047,0,'ffe29f')
  }
  for(let i=-20;i<=20;i++)b(i*2.81,0,.132,1.48,.069,0,'fff0ba');
  for(const x of [-14.88,4.78,15.73])for(let i=-4;i<=4;i++)b(x,i*.36,.135,1.28,.198,0,ivory);
  for(let i=0;i<8;i++)b(0,2.81+i*.87,.151,81,.036,0,'edb986');
  for(let i=-29;i<=29;i++){
   b(i*1.49,5.79,.149,.029,7.42,0,'eebe8b');
   b(i*1.49,8.37,.151,1.46,.45,0,i%2?'e9a878':'d99367')
  }
  if(e.rain)for(let i=0;i<25;i++)m.disk(sin(i*3.8)*19,2.35+i*1.12%6.9,.156,.61,.31,'b9c6be');
  // Low roofs across both banks, street trees and layered river hills.
  for(let row=0;row<5;row++)for(let i=-7;i<=7;i++){
   const x=i*7.14+(row%2)*2.7,y=[-15.4,-23.3,-32,30,40][row];
   if(!row&&i===-2)continue;
   const h=2.36+Math.abs(4.21*sin(i*4+row*3)),p=['ffda9a','f5a586','fff2cb','f9cb88','f6e1b8'][Math.abs(i+row)%5];
   b(x,y,-.44,5.86,5.79,h,p);
   Mini.hip(m,x,y,h-.39,6.59,6.43,1.41,i%3?'547989':'bb6148',true,true);
   for(const s of [-1,0,1]){
    b(x+s*1.6,y+2.92,h-2.47,1.03,.14,1.56,night&&s?light:tile);
    b(x+2.96,y+s*1.56,h-2.47,.12,.94,1.37,night?light:glass)
   }
   if((i+row)%2===0)tree(m,x+2.72,y+3.48,0,1.08)
  }
  for(let i=-8;i<=8;i++){
   const x=i*7.28;
   m.leaf(x,-47,-2,11,16+7*sin(i*2),'76a979',7);m.leaf(x,52,-2,11,13+4*sin(i),'65997b',8);
   if(Math.abs(i)>4){tree(m,x,4,.16,1.28);tree(m,x,-5,0,1.54)}
   const a=i*4.18;tree(m,a,24.88,-.25,1.05+.23*sin(i),false,i%4===0)
  }
  for(const x of [-19,28]){m.locate(x,16.21,-.13,1.18);bridge(m);m.locate(0,0)}
  m.locate(-14,-12,.01,1.06);tower(m,night,6);m.locate(0,0);
  // Contact shadows sit just above the road and paving and below all furniture.
  for(let i=-4;i<=4;i++){
   const x=i*5.95;
   b(x,-3.82,.095,5.96,2.98,.02,'d49466');
   m.locate(x,-6.28,.1);shop(m,i,[2,2,3,2,3,2,3,2,2][i+4],night,state.homes,state.level,state.total>=9);
   m.locate(0,0)
  }
  for(const i of [-4,-3,-2,-1,1,2,3,4]){
   const x=i*5.95+(i<0?-1:1)*2.79;
   tree(m,x,-2.73,.13,.68,!far,i===-1||i===2)
  }
  for(const i of [-2,-1,1,2]){
   b(i*5.95-1.93,-2.79,4.96,.088,1.13,.086,oak);
   b(i*5.95-1.93,-2.46,3.04,.81,.16,2.05,oak)
  }
  if(state.homes>=3)flowers(m,1.54,-2.57,.22,4);
  if(state.homes>=5)lantern(m,0,-2.41,5.49,1.24);
  for(let i=-14;i<=14;i++){
   const x=i*2.78;
   if(Math.abs(x+5.5)<1.92||Math.abs(x+19)<2||Math.abs(x-28)<2.3)continue;
   b(x,9.31,.19,.26,.28,.97,'af714c');b(x,9.31,1.16,.36,.39,.12,ivory);
   if(Math.abs(x+4)>1.91&&Math.abs(x+17.6)>2&&Math.abs(x-29.3)>2){
    for(const z of [.63,1.013])b(x+1.39,9.31,z,2.81,.11,.091,oak)
   }
  }
  for(let i=0;i<17;i++)b(-5.4,9.66+i*.279,-.18,3.59,.258,.39,i%3?'be8050':'d69759');
  for(const s of [-1,1])for(let i=0;i<3;i++){
   b(-5.4+s*1.61,9.78+i*2.08,-.48,.23,.23,1.33,oak);b(-5.4+s*1.61,9.78+i*2.08,.85,.28,.28,.15,ivory)
  }
  b(8.45+drift*1.64,4.34,.1575,5.36,4.5,.001,shadow);
  m.disk(9.07,4.6,.16,2.56,2.12,'db9b70',12);
  m.locate(8.45,5.1,.17);pavilion(m,night);
  m.locate(-8.47,4.08,.19,1,-.12);cart(m);m.locate(-7.9,4.99,.17,1.4);bao(m);m.locate(0,0);
  for(const [x,y] of [[-12,5.72],[13.41,4.02],[-15.35,5.47]]){
   shade(x,y,1.56,1.44,1.51);cylinder(m,x,y,.16,.67,.62,oak);parasol(m,x,y,.8,1.43,red);
   for(const a of [-1,1])cylinder(m,x+.91*a,y,.16,.34,.42,jade)
  }
  for(const x of [-24,-18,-2.45,16,21,25]){
   const k=x===-2.45?1.37:1.18;
   shade(x,5.6,2.04*k,1.58*k,1.85);cylinder(m,x,5.6,.17,1.5,.26,'c27c50');cylinder(m,x,5.6,.43,1.45,.14,'96bc66');tree(m,x,5.6,.55,k,!far,x===16||x===-18)
  }
  for(const x of [-14,-10.7,-1.69,4.1,10.45,14.04,22]){
   b(x+drift*.54,7.03,.159,2.55,.95,.001,shadow);
   b(x+.29,8.71,.16,2.15,.51,.002,shadow);
   flowers(m,x,8.82,.17,5);
   b(x,7.22,.47,2.23,.6,.14,oak);b(x,6.92,.61,2.23,.12,.47,'c47947');
   for(const s of [-1,1])b(x+.86*s,7.22,.17,.12,.47,.31,ink)
  }
  for(const x of [-17,-10,-5.34,3.47,11.89,19]){
   m.stripe(x,2.56,x+1.65*drift,2.21,.16,.135,shadow);b(x,2.56,.15,.121,.121,2.84,ink);b(x,2.56,.16,.31,.31,.41,ink);
   b(x,2.56,2.82,.47,.47,.64,night?'ffdf73':ivory);b(x,2.56,3.45,.65,.65,.114,tile);
   Mini.hip(m,x,2.56,3.56,.65,.66,.27,tile,false,true);
   lamps.push([x,2.56,3.04])
  }
  if(e.fest){
   for(let t=0;t<6;t++){
    const x=-18+t*6;b(x,7.84,.17,.102,.103,3.91,oak);
    for(let j=0;j<5;j++){
     const f=i=>4.08-.73*sin(i*PI/5);
     beam(m,x+j*1.2,7.84,f(j),x+(j+1)*1.2,7.84,f(j+1),.026,ink);
     lantern(m,x+j*1.2,7.84,f(j)-.39,.89);
     lamps.push([x+j*1.2,7.84,f(j)-.39])
    }
   }
   b(18,7.84,.17,.102,.103,3.91,oak);
   for(let j=0;j<8;j++)lantern(m,-2.45+2*cos(tau*j/8),5.6+2*sin(tau*j/8),3.49+.28*sin(j),.91);
   m.locate(-10.6,-2.58,.13,1.28);lion(m);m.locate(0,0)
  }
  b(-8.47+drift,3.77,.159,3.07,1.92,.001,shadow);
  people(m,-9.79,4.48,.162,1.16,'d85335',0,false,true);
  for(const a of [-1,1]){
   m.locate(12.5+a*.48,6.36,.166,.95,.28);bicycle(m);m.locate(0,0);
   flowers(m,-6.08+a*.37,2.62,.165,2)
  }
  for(const id of [1,3,4,5]){
   const p=WalkClock.places[id];if(!p.when(e)||state.homes<p.need)continue;
   const {x,y}=p;
   if(id===1)item(m,1,x,y,.15,1.13);
   else{
    people(m,x,y,.157,1.24,['f23a62',jade,'4476a5'][id-3],0,id===3,id!==3);
    if(id===4||id===5)item(m,id,x+.84,y+.25,.16,1.27)
   }
  }
  const raw=m.seal();
  return {raw,lamps}
 }
 // Preserve the material colours. Only raised, light-catching faces get
 // warm light. Roads, water and grass remain distinct through golden hour.
 // Gains by phase, plus soft ambient lift. The warm key only reaches
 // elevated surfaces. Water, glass and snow receive independent skylight.
 const skies=[null,
  // Chengdu: diffuse jade rain, tea house lights.
  [[.79,.88,.84,31,34,39],[.94,.99,.96,7,7,10],[.77,.74,.79,30,23,25],[.38,.49,.60,13,26,41]],
  // Beijing: clear blue snow shadows, honey on high eaves.
  [[.83,.87,.93,29,31,32],[.98,1,1.03,2,3,5],[.82,.75,.80,25,19,28],[.38,.50,.65,15,24,49]],
  // Shanghai: pearly river fog through lavender to cobalt.
  [[.79,.87,.92,40,35,34],[.95,.98,1,8,8,7],[.82,.74,.85,25,20,31],[.37,.46,.67,19,22,53]],
  // Manhattan: autumn sun, deep blue street canyons.
  [[.95,.88,.82,20,23,33],[1.02,.99,.94,2,2,4],[.89,.74,.69,22,15,21],[.35,.44,.61,14,23,49]],
  // Coral lagoon: soft early haze, hard noon, a pink-violet horizon.
  [[.82,.93,.91,35,22,27],[1.04,1.03,1,1,4,6],[.89,.72,.76,27,21,33],[.34,.46,.69,12,27,52]]
 ];
 const clamp8=x=>min(255,max(0,x));
 function districtGrade(data,e){
  const c=e.city,p=e.phase,[kr,kg,kb,ar,ag,ab]=skies[c][p];
  const dusk=p===2,night=p===3,glow=dusk||night;
  for(let i=0;i<data.length;i+=18){
   const r=data[i+3],g=data[i+4],b=data[i+5],z=(data[i+2]+data[i+8]+data[i+14])/3;
   const sea=z<-.5&&g>r*1.14&&b>r*1.12;
   const snow=c===2&&r>175&&g>185&&b>=r;
   const blue=b>g*1.025&&g>r*1.18&&r>30;
   // Two triangles share a window. Find the vertical jamb on each half.
   // Sloped roofs and autumn foliage often share the lamp palette.
   const tall=glow&&z>.65&&Math.abs(data[i+2]-data[i+14])>.18&&(
    data[i]===data[i+12]&&data[i+1]===data[i+13]||
    data[i+6]===data[i+12]&&data[i+7]===data[i+13]);
   const pane=tall&&(c===1?r>188&&g>140&&g>b*1.5:c===2?blue&&r>80&&b<182:
    c===3?blue&&r<90&&b<154:c===4?blue&&r<=177&&b>93:blue&&g>90&&r<120);
   const lantern=tall&&c<3&&r>164&&g<110&&b<77;
   const warm=tall&&c!==5&&r>=196&&g>156&&b<145&&g>b*1.45;
   // Choose whole windows by world-cell, not by changing random samples.
   const block=floor(data[i]*.73)+floor(data[i+1]*.71)*5+floor(data[i+2]*.75)*7;
   const lit=pane&&(c!==4||Math.abs(block)%5<(night?3:1));
   const key=dusk?min(1,max(0,z-.48)*.47)*min(1,max(0,(r+g-151)/178)):0;
   let R=r*kr+ar+key*48,G=g*kg+ag+key*28,B=b*kb+ab-key*31;
   if(sea){
    if(c===5){
     if(night){R=r*.27+6;G=g*.47+18;B=b*.75+26}
     else if(dusk){R=r*.88+52;G=g*.82+12;B=b*.91+20}
     else{G+=9;B+=10}
    }else if(c===3&&glow){B+=15;G+=8}
   }else if(snow){
    R+=night?7:3;G+=night?8:2;B+=dusk?12:7
   }else if(lit||warm||lantern){
    const cool=(c===4||c===3)&&Math.abs(block)%4===0&&!warm;
    const strength=night?(c===5?.83:.94):lantern?.66:.49;
    R+=( (cool?154:255)-R)*strength;
    G+=( (lantern?116:cool?227:c===1?191:214)-G)*strength;
    B+=( (lantern?59:cool?255:c===1?101:146)-B)*strength
   }
   for(let j=i+3;j<i+18;j+=6){data[j]=clamp8(R);data[j+1]=clamp8(G);data[j+2]=clamp8(B)}
  }
  return data
 }
 function grade(data,e,street=false){
  if(street&&e.city)return districtGrade(data,e);
  if(!e.rain&&e.phase===1)return data;
  const night=e.phase===3,dusk=e.phase===2&&!e.rain;
  for(let i=3;i<data.length;i+=6){
   const r=data[i],g=data[i+1],b=data[i+2],z=data[i-1];
   if(night){
    // Two orientations of the blue-green window glass in the town mesh.
    const glass=street&&z>.6&&((r===78&&g===123&&b===142)||(r===65&&g===103&&b===118));
    // Do not treat ochre roofs or the yellow canopy as light sources.
    const lamp=street?z>.6&&r>=243&&g>=190&&b<143&&g>1.45*b:
     (r>=218&&g>=156&&b<142&&g>1.29*b&&z>.32)||(r>212&&g<111&&b<84);
    if(street&&z< -1.3&&r>130&&g>220&&b>197){
     data[i]=146;data[i+1]=196;data[i+2]=212;
     continue
    }
    if(glass||lamp){
     data[i]=glass?255:r;data[i+1]=glass?213:g;data[i+2]=glass?133:max(92,b)
    }else{
     // Moonlight lifts the darkest surfaces, keeping paths legible.
     data[i]=r*.435+14;data[i+1]=g*.535+24;data[i+2]=b*.704+45
    }
   }else if(e.rain){
    data[i]=r*.86+9;data[i+1]=g*.9+11;data[i+2]=min(255,b*.93+16)
   }else if(dusk){
    // Last direct light on upper storeys. Windows turn on in patches.
    const sun=min(1,max(0,(z-.26)*.53))*min(1,max(0,(r+g-210)/140));
    const window=street&&z>.6&&r===78&&g===123&&b===142;
    data[i]=window?249:min(255,r*.81+22+54*sun);
    data[i+1]=window?205:min(255,g*.83+16+28*sun);
    data[i+2]=window?132:max(0,b*.78+22-34*sun)
   }else{
    // Cool diffuse morning light, stronger in the distance.
    data[i]=r*.865+20;data[i+1]=g*.92+19;data[i+2]=min(255,b*.88+40)
   }
  }
  return data
 }
 function vehicle(m,bus,col,night){
  const b=m.box.bind(m),w=bus?4.56:2.61;
  b(0,0,.13,w,1.37,.72,col);b(0,0,.74,w-.16,1.29,.18,ivory);
  b(bus?0:-.17,0,.92,bus?w-.19:1.7,1.19,bus?.96:.57,night?light:'416272');
  b(bus?0:-.17,0,bus?1.88:1.49,bus?w:1.86,1.28,.107,ivory);
  for(let i=0;i<(bus?6:3);i++)b(bus?i*.86-2.15:i*.815-1,0,.92,.094,1.23,bus?.96:.57,ivory);
  for(const s of [-1,1]){
   b(s*w*.324,0,.02,.46,1.47,.43,ink);b(s*w*.324,0,.13,.23,1.5,.21,'bbc1b9');
   b(w/2,s*.41,.44,.06,.28,.21,'ffe579')
  }
 }
 function moving(state,t){
  const {e,total}=state,night=e.phase===3,m=new Mini.Mesh();
  for(let i=0;i<(e.fest?2:e.phase===3?2:4);i++){
   const sign=i%2?1:-1,x=sign*((t*(e.rain?2.3:3.3)+i*15.8+21)%64-32);
   m.locate(x,sign*.95,.15,1,sign>0?0:PI);
   m.disk(.34,-.16,.004,i===1?2.56:1.62,.81,'727b78');
   vehicle(m,i===1,['f78244','10aa93','e0433a','ffc040'][i],night)
  }
  m.locate(0,0);
  for(let i=0;i<e.people;i++){
   const dir=i%2?1:-1,x=dir*((i*7.64+t*(.82+(i%3)*.17)+20)%42-21);
   const y=[3.06,7.98,6.6,-2.41][i%4];
   if((y===6.6&&(Math.abs(x-8.45)<2.2||Math.abs(x+2.45)<1.6))||y<0&&Math.abs(x%5.95)>2.36)continue;
   people(m,x,y,.157,.86+.16*(i%3),['28a892','ef5751','ffc034','487db1','ffe4af','ed8ea2'][i%6],sin(t*6+i),e.rain,i%3===0,dir)
  }
  for(let i=0;i<2;i++){
   const x=night&&!i?-.8+.39*sin(t*.81):((t*(1.26+i*.54)+i*16+27)%69-34);
   m.locate(x,i?20.12:13,-.42+.055*sin(t*1.88+i),i?.82:1);boat(m);
   for(const s of [-1,1])m.stripe(-2,s*.79,-3.85,s*(1.1+.19*sin(t*2)),0,.074,'dcf5dc')
  }
  if(night&&(e.fest||total===12)){
   m.locate(8+1.63*sin(t*.5),15.2,-.43+.06*cos(t*2.4));boat(m,true)
  }
  m.locate(0,0);
  for(let i=0;i<37;i++)m.box(24*sin(i*8.68)+cos(i+t*.91)*.79,10.51+((i*5.33)%12),-.448,.21+.74*(1+cos(i*6.55+t)),.061,0,night?'ffcd64':'e4fff6');
  return grade(m.seal(),e)
 }
 // Share the close-up cast with the management map. Keep pedestrians on the
 // two pavements along the starter block, away from the clickable lots.
 function neighbors(m,homes,t,rain){
  const colors=['e9614e','328c92','f5a131','506eac','7ba849','da7896'];
  const count=min(6,1+Math.floor(homes/2));
  for(let i=0;i<count;i++){
   const cross=i%2===1,speed=1.28+(i%3)*.12;
   const step=(t*speed+i*3.97+6)%24,dir=step<12?1:-1;
   const u=5.2-Math.abs(step-12),v=6.32+(i%3-1)*.18;
   m.pose(cross?v:u,cross?u:v,.19,.97,cross?(dir<0?PI:0):-dir*PI/2);
   people(m,0,0,0,1,colors[i],sin(6*t+i),rain,i%3===0,dir)
  }
  if(homes>=5){
   m.pose(4.3,5.49,.19,.91,.5+.27*sin(t*1.35));cat(m)
  }
 }
 return {street,room,moving,item,grade,neighbors}
})();
