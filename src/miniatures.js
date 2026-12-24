// The same world coordinates, materials and depth pass as Mini.building.
// All pieces are geometry; no icon textures or WebGL contexts per inventory cell.
const Props=(()=>{
 const ink='484e46',birch='dfae78',wood='a66e47',leaf='629467',cream='fff2d4',brass='efb854',blue='83c2c4',white='fff9ea';
 const paints=['b27549','54896d','437f9b','966480','c15f3e'];
 const light=['e2c197','b5d4a3','92c4d3','e3afaf','ffd479'];
 const {sin,cos,PI}=Math;
 // Enamel pins with bevelled brass, a pair of folded ribbons and a raised pictogram.
 function medal(i){
  const m=new Mini.Mesh(),gold='ffce56',edge='794325',ivory='fff4c9';
  const hue=['cc6642','38846c','4c80a2','a95e72','477d83','815486','ba5b38','326f98','429269','9c4972','4d67a1','b3703c','487867','784981','c34d35'][i];
  const rim=(r,z,r2,z2,c,n=32)=>{
   const p=(j,d,h)=>[d*sin(2*PI*j/n),-.45-d*cos(2*PI*j/n),h];
   for(let j=0;j<n;j++)m.f(c,.94+.17*cos(2*PI*j/n+.55),p(j,r,z),p(j+1,r,z),p(j+1,r2,z2),p(j,r2,z2))
  };
  const line=(x,y,a,b,w,c=ivory,z=.75)=>{
   const angle=Math.atan2(b-y,a-x);
   m.locate((x+a)/2,(y+b)/2-.45,0,1,angle);
   m.box(0,0,z,Math.hypot(b-y,a-x)+w*.42,w,.2,c);m.locate(0,0)
  };
  for(const d of [-1,1]){
   m.locate(d*1.34,2,-.6,1,-.33*d);
   m.box(0,0,0,1.96,2.75,.22,'a43e2e');
   m.box(0,0,.23,1.42,2.76,.04,'e76549');
   m.f('c64b30',1,[-.98,1.34,.1],[.98,1.34,.1],[.98,2.6,.1],[-.98,1.9,.1]);
  }
  m.locate(0,0);
  rim(3.67,-.48,3.67,.14,edge);rim(3.67,.14,3.5,.42,gold);rim(3.5,.42,3,.48,'ffe499');
  rim(3,.48,2.8,.62,edge);rim(2.8,.62,0,.62,hue);rim(3.45,.43,3.26,.53,gold);
  m.disk(0,-.45,-.48,3.67,3.67,edge,32);
  for(let j=0;j<12;j++)m.disk(3.22*sin(j*PI/6),-.45+3.22*cos(j*PI/6),.55,.106,.106,ivory);
  const trace=(path,w=.42,c=ivory)=>{
   for(let k=2;k<path.length;k+=2)line(path[k-2],path[k-1],path[k],path[k+1],w,c)
  };
  const ring=(x,y,r,w=.39,c=ivory)=>{let a=[];for(let j=0;j<=16;j++)a.push(x+r*sin(j*PI/8),y+r*cos(j*PI/8));trace(a,w,c)};
  const rect=(x,y,w,h,c=ivory)=>m.box(x,y-.45,c===hue?.75:.67,w,h,.16,c);
  const home=(x,y,k)=>{trace([x-1.65*k,y,x,y-1.5*k,x+1.65*k,y],.44*k,gold);rect(x,y+.69*k,2.42*k,1.56*k);rect(x,y+k,.78*k,1.04*k,hue)};
  switch(i){
   case 0:ring(-.83,-.89,.89,.61);trace([-.16,-.22,1.58,1.54],.63);line(1.4,1.4,.78,2,.49);break;
   case 1:home(-.95,-.61,.64);home(.73,.43,.82);break;
   case 2:line(-1.6,1.55,1,-1,.53,gold);line(-.1,-1.94,1.91,.04,1);line(-1.64,.38,-.3,1.71,.39);break;
   case 3:trace([-1.5,.3,-.81,-1.51,.8,-1.51,1.5,.3,-1.5,.3]);line(0,.32,0,1.74,.36,gold);line(-.96,1.8,.96,1.8,.45);break;
   case 4:case 10:for(let j=-1;j<=1;j++){const h=[1.9,3.58,2.61][i===4?j+1:1-j];rect(j*1.19,1.49-h/2,.88,h,j===0?gold:ivory);rect(j*1.19,2-h,.35,.41,hue)}break;
   case 5:trace([-2,-.56,-1.26,-1.57,1.26,-1.57,2,-.56,0,1.79,-2,-.56,2,-.56]);trace([-.95,-.56,0,1.73,.95,-.56],.25,gold);break;
   case 6:home(0,0,1.14);break;
   case 7:ring(0,0,1.91);line(-.96,1.13,.96,-1.13,.52,gold);trace([-.08,-.82,.96,-1.13,.9,-.17],.35,gold);break;
   case 8:rect(0,0,3.41,3.15);rect(0,0,2.6,2.38,hue);trace([-.05,-1.11,-.05,.3,1.1,.3],.36,gold);break;
   case 9:trace([-1.76,-1.08,-1.29,1.05,1.29,1.05,1.76,-1.08,.76,.1,0,-1.52,-.76,.1,-1.76,-1.08],.47,gold);line(-1.1,1.62,1.1,1.62,.25);break;
   case 11:case 13:ring(0,0,1.94);line(-1.86,0,1.86,0,.31);trace([0,-1.76,-.86,0,0,1.76,.86,0,0,-1.76],.32,i===13?gold:ivory);break;
   case 12:trace([-.86,1.81,-.86,-1.86,.28,-.93]);line(-1.8,-.91,1.85,-.91,.42,gold);trace([1.44,-.91,1.44,.89,.69,.89],.36);break;
   default:trace([-1,-1.66,1,-1.66,.88,.02,0,.8,-.88,.02,-1,-1.66],.46,gold);
    for(const d of [-1,1])trace([d,-1.23,d*1.89,-1.23,d*1.7,-.21,d*.77,.35],.3);
    line(0,.62,0,1.74,.55);line(-.92,1.74,.92,1.74,.44)
  }
  return {data:m.seal(),yaw:-.12,pitch:1.17,mid:.1,span:9.12}
 }
 function create(kind,r){
  if(kind===9)return medal(r);
  const m=new Mini.Mesh(),box=m.box.bind(m),line=m.stripe.bind(m),c=paints[r],trim=r>1?brass:light[r];
  // Rotational solids along X (pens, handles) or Z (lenses, clasps).
  function spindle(x,y,z,r1,r2,len,col,up=false,n=16){
   const ring=(a,v,r)=>up?[x+r*cos(a),y+r*sin(a),z+v]:[x+v,y+r*cos(a),z+r*sin(a)];
   for(let i=0;i<n;i++){
    const a=i*PI*2/n,b=(i+1)*PI*2/n;
    const A=ring(a,0,r1),B=ring(b,0,r1),C=ring(b,len,r2),D=ring(a,len,r2);
    m.f(col,.83+.14*sin(a)-.07*cos(a),A,B,C,D);
    if(r1)m.f(col,.76,A,B,ring(0,0,0));
    if(r2)m.f(col,1.04,D,C,ring(0,len,0))
   }
  }
  const cap=(x,y,z,a,h,col)=>spindle(x,y,z,a,a,h,col,true,24);
  function roof(x,y,z,w,d,col){
   const a=[x-w,y-d,z],b=[x+w,y-d,z],u=[x+w,y+d,z],v=[x-w,y+d,z],t=[x,y+d,z+.66*w],q=[x,y-d,z+.66*w];
   m.f(col,.78,a,v,t,q);m.f(col,1.04,b,u,t,q);m.f(cream,1,v,u,t);m.f(cream,.93,a,b,q)
  }
  if(kind===0){
   // A miniature inspection lens with a rim, bevelled glass and enamel grip.
   const x=1.72;
   spindle(-5.15,0,0,.29,.54,.28,ink);spindle(-4.87,0,0,.54,.42,2.96,c);
   spindle(-1.93,0,0,.47,.41,.5,trim);spindle(-1.44,0,0,.31,.31,1.3,ink);
   for(let i=0;i<=r;i++)spindle(-4.79+i*.32,0,0,.56-i*.012,.56-i*.012,.105,trim);
   cap(x,0,-.5,2.87,.83,ink);cap(x,0,-.29,2.98,.58,c);cap(x,0,.3,2.88,.18,trim);
   cap(x,0,.48,2.53,.035,ink);cap(x,0,.52,2.34,.055,'75afb2');
   cap(x,0,.58,2.17,.034,'a7d9d1');
   for(let i=0;i<6;i++){
    const a=4+i*.157,b=a+.175;
    line(x+1.83*cos(a),1.83*sin(a),x+1.83*cos(b),1.83*sin(b),.63,.23,white)
   }
   m.disk(x-.65,-1.46,.638,.19,.19,white);
   if(r>=2){
    box(x,.38,.64,1.35,1.33,.79,cream);roof(x,.38,1.43,.91,.86,c);
    box(x,.99,.64,.43,.2,.55,wood);box(x+.65,.48,.92,.1,.49,.35,blue);
    if(r===4)box(x+.46,-.03,1.54,.33,.33,.64,birch)
   }
  }else if(kind===1){
   // Pocket case, folded leather, stacked business cards, snap and top stitching.
   box(0,.2,-.97,7,4.62,1.43,ink);box(0,.2,-.89,7.12,4.55,1.23,c);
   for(let i=0;i<3;i++)box(0,-1.22+i*.39,.29+i*.18,6.1,3.98,.18,[light[r],cream,white][i]);
   cap(-1.86,-1.75,.842,.46,.04,c);
   box(-1.86,-1.11,.85,1.36,.46,.05,c);box(.81,-1.92,.85,2.82,.19,.05,ink);box(.34,-1.41,.85,1.87,.14,.05,light[r]);
   box(0,1.02,.58,7.2,3.09,.35,c);box(0,-.38,.94,7.23,.29,.095,trim);
   box(0,2.47,.77,7.17,.23,.16,ink);
   for(let i=-7;i<=7;i++)box(i*.44,2.1,.94,.26,.06,.04,cream);
   box(0,1.97,.95,1.24,1.34,.15,wood);cap(0,1.56,1.12,.42,.14,trim);cap(0,1.56,1.27,.18,.04,cream);
   if(r>=2)for(let i of [-1,1])box(i*3.28,2.32,.88,.56,.53,.16,brass);
   if(r>=3){box(2.28,-2.35,.88,.6,1.73,.1,c);box(2.28,-2.94,.99,.61,.28,.04,brass)}
  }else if(kind===2){
   spindle(-3,0,0,.49,.77,5.5,c);spindle(-3.63,0,0,.41,.53,1.22,ink);
   spindle(-3.65,0,0,.45,.46,.21,trim);spindle(-2.48,0,0,.6,.6,.32,trim);
   spindle(1.41,0,0,.88,.88,3.05,c);spindle(1.32,0,0,.9,.9,.26,trim);
   spindle(4.36,0,0,.89,.62,.49,ink);spindle(4.81,0,0,.61,.45,.24,trim);
   for(let i=0;i<r;i++)spindle(.85-i*.32,0,0,.74,.75,.096,trim);
   box(3.21,0,.91,2.48,.29,.21,trim);box(4.33,0,.68,.31,.36,.36,trim);cap(2.08,0,1.01,.26,.12,trim);
   for(let i of [-1,1]){
    const a=[-3.56,i*.41,.08],b=[-4.38,i*.54,.16],d=[-5.52,0,.15],t=[-3.49,0,.46];
    m.f(brass,i>0?.94:1.15,a,b,d,t);m.f(wood,.95,a,b,d,[-3.54,0,-.29])
   }
   cap(-4.37,0,.385,.12,.04,ink);box(-4.83,0,.32,1,.055,.06,ink)
  }else{
   // Tiny pieces of a Huizhou apartment, also used on the renovation receipt.
   const pot=(x,y,z)=>{spindle(x,y,z,.42,.58,.73,'b86e4b',true,9);m.leaf(x,y,z+.61,.66,1.49,leaf);m.leaf(x-.39,y,z+.74,.42,1.04,'98b46b')};
   box(0,0,0,7.65,5.84,.34,'be966b');box(0,0,.34,7.65,5.84,.12,'edcf9f');
   if(kind===3){
    box(-.44,-.42,.46,5.19,2.62,4.6,wood);box(-.44,-.42,5.06,5.52,2.91,.33,birch);
    for(let i of [-1,1]){box(-.44+i*1.24,.9,.67,2.31,.19,4.17,birch);box(-.44+i*.42,1.09,2.6,.18,.29,.92,ink)}
    pot(2.82,1.21,.46)
   }else if(kind===4){
    for(let i=0;i<7;i++)box(0,-2.38+i*.79,.46,7.31,.73,.15,i%2?wood:birch);
    for(let i of [-1,1])box(2.67*i,-1.23,.55,.59,.63,4.4,wood);
    for(let i=0;i<5;i++)box(0,-1.61,.75+i*.83,6,.44,.68,birch);
    box(0,-1.25,4.92,6.87,1.23,.39,wood);pot(2,1,.63)
   }else if(kind===5){
    box(0,-.22,.55,6.7,3.97,1.04,wood);box(0,-1.96,1.37,6.7,1.02,2.49,'487970');
    for(let i of [-1,1]){
     box(2.81*i,.04,1.37,1.09,3.53,1.43,'548e7b');box(1.12*i,.24,1.43,2.13,3.08,.63,'8bb5a0');
     box(1.42*i,-.98,2.06,1.28,.73,1.21,i<0?brass:cream)
    }
   }else if(kind===6){
    box(0,0,.46,2.44,2.25,.48,ink);box(0,0,.95,.5,.54,3.19,ink);
    box(0,0,4.05,3.34,2.95,.33,ink);box(0,0,4.38,2.94,2.6,2.38,'ffd66c');
    for(let i of [-1,1])for(let j of [-1,1])box(1.43*i,1.24*j,4.38,.22,.22,2.38,wood);
    box(0,0,6.7,3.51,3.04,.38,ink);box(0,0,7.08,2.2,1.91,.3,ink);pot(2.27,1,.46)
   }else if(kind===7){
    box(0,-1.24,.46,6.94,.4,5.17,blue);
    for(let i=-1;i<=1;i++)box(i*3.41,-1.11,.46,.37,.63,5.21,cream);
    for(let z of [.46,4,5.56])box(0,-1.09,z,7.13,.69,.35,cream);pot(-1,1,.46);
   }else{
    box(0,-1.27,.46,7.01,.72,5.18,wood);
    for(let i=-2;i<=2;i++)box(i*1.31,-.75,.57,1.2,.53,4.95,i%2?'50776b':'87a999');
    pot(2.01,1,.46);pot(1,1,.46)
   }
  }
  const yaw=[-1.04,.43,-1.04][kind]??.53,pitch=[.97,.91,.86][kind]??.53;
  return {data:m.seal(),yaw,pitch,mid:[.14,.04,0,2.53,2.34,1.8,3.54,2.78,2.73][kind],span:[11.3,10,11,10,10,10,10.9,10,10][kind]}
 }
 return {create}
})();
