// Street-scale details built at the current local transform.
const ParkLife=(()=>{
 const {cos,sin,PI}=Math;
 const leaves=['ee481e','fba11b','ffbc13','de2920','f76928','f6b81c','c93425','93aa35','638b37','358345','f89411','ffd12f'];
 const light=['ff8440','ffd64e','ffe27e','ff6742','ffb430','ffe153','ff4930','c4d344','87be41','73b342','ffc122','ffed56'];
 const bark='66372a',metal='243d3d',gold='ffb300';
 function tree(m,i,r,hi){
  const j=i%12,c=leaves[j],k=light[j];
  m.disk(.21*r,.15*r,.015,r*.94,r*.71,'899637',6);
  if(!hi){
   m.box(0,0,.02,.16*r,.16*r,1.24*r,bark);
   m.leaf(0,0,.5*r,r,1.93*r,c,5);
   return
  }
  m.box(0,0,.02,.19*r,.18*r,1.55*r,bark);
  for(let b=0;b<4;b++){
   const a=b*PI/2+j*.73,t=b%2?.57:.48;
   const x=cos(a)*r*t,y=sin(a)*r*t;
   m.f(bark,.9,[-.08*r,0,.62*r],[.08*r,0,.62*r],[x,y,1.56*r]);
   m.leaf(x,y,r*(.58+.17*b),r*.64,r*1.26,b===3?k:c,6)
  }
  m.leaf(0,0,1.32*r,r*.73,r*1.24,k,6);
  if(j!==9)for(let q=0;q<11;q++){
   const a=q*2.4,d=(.4+q*.071)*r,x=cos(a)*d,y=sin(a)*d;
   m.stripe(x,y,x+.13*r,y+.06*r,.028,.079*r,q%3?k:c)
  }
 }
 function bench(m,hi){
  m.box(0,0,.45,2.67,.68,.16,'a7532a');
  m.box(0,-.32,.67,2.71,.13,.53,'be6534');
  if(hi)for(const s of [-1,1]){
   m.box(s,-.05,.03,.14,.63,.47,metal);
   m.box(s,-.06,.59,.08,.68,.18,metal)
  }
 }
 function lamp(m,hi){
  m.box(0,0,0,.17,.17,3.36,metal);
  m.leaf(0,0,3.1,.48,1.05,'fff6ca',6);
  if(hi){
   m.box(0,0,0,.44,.44,.61,metal);
   m.box(0,0,3.06,.63,.63,.19,'b78843');
   m.leaf(0,0,3.98,.53,.57,metal,6)
  }
 }
 function taxi(m,hi){
  const b=m.box.bind(m);
  b(0,0,.29,4.18,1.86,.74,gold);
  b(-.17,0,.99,2.23,1.64,.65,'3b5965');
  b(-.17,0,1.64,2.24,1.7,.12,'ffc300');
  b(-.12,0,1.76,.67,.82,.3,'fff0cb');
  for(const s of [-1,1]){
   b(1.94,s*.56,.63,.36,.42,.21,'fff6ca');
   for(let a of [-1,1])b(a*1.32,s*.87,.07,.67,.22,.65,'252834');
   if(!hi)continue;
   b(-.19,s*.83,1,.12,.06,.69,'ffb000');
   b(-2,s*.65,.59,.22,.43,.29,'f03513');
   b(.02,s*.94,.66,1.69,.035,.21,'24252c');
   for(let j=0;j<4;j++)b(j*.42-.7,s*.958,.66,.19,.022,.2,'fff3ce')
  }
 }
 const coats=['f14324','316092','f7b61a','fffbf3','367765','bb4554','3a4960','ff8e29'];
 function guest(m,x,y,i,sit=false){
  const z=sit?.19:.69;
  for(let s of [-1,1])m.box(x+s*.13,y+(sit?.29:s*.09),.04,.18,sit?.7:.21,z,'384459');
  m.box(x,y,z,.59,.39,.68,coats[i%8]);
  m.leaf(x,y,z+.59,.33,.64,i%3?'ffbd89':'b8744c',5);
  m.leaf(x,y,z+.96,.35,.42,i%4?'573328':'d4632c',5)
 }
 function picnic(m,i,hi){
  m.box(0,0,0,4.47,3.55,0,'fff6db');
  for(let s of [-1,1]){
   m.box(1.82*s,0,.01,.42,3.51,0,coats[i%3]);
   m.box(1.42*s,0,.01,.13,3.51,0,coats[i%3]);
   guest(m,s*.94,-.31,i+(s+1)*2,true)
  }
  m.box(0,.81,.02,.69,.75,.4,'ac5c32');
  if(hi){
   for(let j=0;j<5;j++)m.leaf(.21*cos(j*2),.81+.21*sin(j*2),.4,.16,.29,j%2?'fab419':'c82711',5);
   for(let s of [-1,1])m.disk(s*.74,.88,.03,.31,.31,'f1a568',8)
  }
 }
 function cart(m,hi){
  m.box(0,0,.24,2.92,1.42,1.22,'db3527');
  m.box(0,0,1.46,3.05,1.59,.14,'ffe7aa');
  m.box(-.62,0,1.6,.12,.12,1.97,metal);
  for(let i=0;i<12;i++){
   const outer=a=>[-.62+1.94*cos(PI*a/6),1.94*sin(PI*a/6),3.14];
   m.f(i%2?'feba0f':'246e94',.96,outer(i),outer(i+1),[-.62,0,3.91])
  }
  for(let s of [-1,1])m.box(s,.59,0,.76,.35,.76,metal);
  if(hi){
   for(let j=0;j<5;j++)m.box(1-j*.29,.02,1.61,.22,1.03,.18,'be4922');
   guest(m,-2.1,.2,3)
  }
 }
 return {tree,bench,lamp,taxi,guest,picnic,cart}
})();
