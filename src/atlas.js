// One solid, Z-up kit for the map and the collectible miniatures.
// A parcel spans [-5,5] on both axes. Never change the caller's Mesh transform.
const Atlas=(()=>{
 const {sin,cos,PI,max,min}=Math, tau=PI*2;
 const cedar='955838',ivory='fff0ce',brass='edb55d',ink='334854';
 // Hui, Chengdu, Beijing, Shanghai, Manhattan, Maldives.
 const cityKits=[
  ['478b75','9ebf60','5e9375','507f92','f9e2b3'],
  ['bd693f','8eb951','36795c','3a827b','fbcc83'],
  ['9e4732','e6b945','df8c43','456882','e7d8b8'],
  ['5d7795','a2b866','458067','538992','ffe0ce'],
  ['8c513e','da9254','6e865d','455c76','e9c09e'],
  ['168f83','81bd63','369867','398c9c','fff1c7']
 ];
 // Framing uses actual projected vertices, including rooftop antennas and trees.
 function thumbnail(m,size,yaw,pitch){
  const data=m.seal(),C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let j=0;j<data.length;j+=6){
   const x=C*data[j]-S*data[j+1],y=Q*(S*data[j]+C*data[j+1])-P*data[j+2];
   l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
  }
  const scale=size*.956/max(r-l,b-t);
  const c=document.createElement('canvas');c.width=c.height=size;
  Mini.paint(c,data,{pitch,yaw,mid:0,scale,dx:-(l+r)*.5*scale,dy:-(t+b)*.5*scale});
  return c
 }
 // At 384 px, 12 cached houses and eight 288 px portraits use at most 9.3 MiB of RGBA.
 const homes=new Map(),people=new Map();
 function house(t,c=0){
  const key=t+c*10;
  let tile=homes.get(key);
  if(tile){homes.delete(key);homes.set(key,tile);return tile}
  const m=new Mini.Mesh();build(m,t,c);
  tile=thumbnail(m,384,t===9?.38:.56,t<2?.52:t<7?.46:.395);
  homes.set(key,tile);
  if(homes.size>12)homes.delete(homes.keys().next().value);
  return tile
 }
 function broker(rank){
  if(!people.has(rank)){
   const m=new Mini.Mesh();
   portrait(m,rank);
   people.set(rank,thumbnail(m,288,rank%2?-.09:.09,.075))
  }
  return people.get(rank)
 }
 function vase(m,x,y,z,c){
  m.box(x,y,z,.63,.61,.39,'bf7042');m.box(x,y,z+.32,.73,.71,.13,'de915d');
  m.leaf(x,y,z+.4,.45,.86,c,6)
 }
 function lot(m,city,lod,stone=false,river=false){
  const [accent,bright,deep]=cityKits[city];
  m.box(0,0,0,9.9,9.9,.25,'baa27a');
  m.box(0,0,.25,9.84,9.84,.17,'ffe9bf');
  m.box(0,0,.42,9.37,9.4,.03,stone?'d8cdba':'bad184');
  m.box(-.16,-.13,.45,7.8,7.45,.04,stone?'c3ad91':'ddbe91');
  if(!lod){
   for(let i=0;i<3;i++)m.box(-1.58,3.36+i*.55,.48,1.69,.51,.05,ivory);
   for(let a of [-1,1])m.disk(a*3.96,-1.4*a,.494,.75,.72,'99946a')
  }
  for(let a of [-1,1]){
   const x=a*3.91,y=-a*1.65;
   if(city===5)Mini.palm(m,x,y,.49,3.81,.28);
   else Mini.tree(m,x,y,.5,a>0?1.05:1.19,a>0?deep:bright,!lod)
  }
  if(!lod){
   for(let j=0;j<6;j++)m.leaf(-3.6+j*1.35,-4.14,.45,.62,.95,j%2?deep:bright);
   if(!river)for(let j=0;j<3;j++)m.leaf(.29+j*.63,4.08,.45,.55,.8,j%2?bright:deep)
  }
 }
 // Bare concrete starter, unfinished cornice, brick pallet and partly clad masonry.
 function starter(m,city,lod){
  const [accent,bright,deep,glass,wall]=cityKits[city];
  const box=m.box.bind(m),sand='dcc7a3',cement='c8bfae',clay='c87852';
  lot(m,city,lod);
  box(0,-.77,.51,6.7,5.56,.18,'b09778');
  box(0,-.77,.69,6.37,5.32,3.02,wall);
  box(0,-.77,3.57,6.82,5.77,.28,cement);
  box(0,-.77,3.85,6.64,5.58,.09,'e7d5b8');
  box(0,-.77,3.94,6.24,5.22,.035,'c7b9a1');
  box(-1.59,1.99,.65,1.66,.18,2.59,'5b5146');
  box(-1.59,2.1,.7,1.36,.08,2.36,cedar);
  box(-1.59,2.15,2.22,1.12,.08,.48,'ffcd7c');
  box(-1.61,2.48,.54,1.94,.89,.16,sand);
  box(-1.58,2.22,3.14,2.12,.92,.13,accent);
  box(1.27,2,1.2,2.59,.17,1.93,glass);
  box(1.27,2.1,1.08,2.89,.46,.14,cement);
  box(3.22,-.95,1.14,.12,2.94,1.96,glass);
  box(3.33,-.95,1.08,.32,3.11,.12,cement);
  for(const x of [-3.04,-.35,3.03])box(x,1.92,.69,.28,.22,2.91,cement);
  box(-2.18,-1.84,3.97,1.84,1.86,.84,clay);
  box(-2.18,-1.84,4.81,2,2,.16,cement);
  box(1.98,3.03,.5,1.18,1.02,.48,clay);
  if(!lod){
   box(-1.11,2.24,1.53,.13,.14,.13,brass);
   for(const x of [-.09,1.27,2.63])box(x,2.12,1.2,.11,.14,1.99,ivory);
   for(const y of [-2.48,-.96,.56])box(3.33,y,1.2,.1,.11,1.95,ivory);
   box(1.27,2.14,2.56,2.76,.13,.11,ivory);box(3.33,-.96,2.5,.15,3.13,.11,ivory);
   m.f(glass,1.35,[.05,2.1,1.41],[1.18,2.1,2.5],[.05,2.1,2.5]);
   box(-2.21,-.89,4.28,1.19,.08,.41,'765545');
   for(const y of [-.2,1.24])for(const x of [-2.79,2.95]){
    box(x,y,3.97,.17,.15,.92,ink);box(x-.18,y,3.97,.072,.09,.7,cedar)
   }
   for(let j=0;j<4;j++)box(.61+j*.6,-2,3.97,.46,1.24,.19,'9c7454');
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)box(1.66+i*.48,3.13,1+j*.24,.44,.58,.21,j===1?'d57f52':'df9768');
   for(let k=0;k<2;k++)for(let i=0;i<4-k;i++)box(3.23,1.48-i*.68,.78+.34*k,.12,.63,.31,clay);
   for(let k=0;k<2;k++)box(-2.41+k*.94,1.95,2.87,.12,.65,.27,cedar);
   vase(m,-3.28,3.28,.5,deep);
   m.leaf(3.57,2.98,.46,.58,.92,bright)
  }
  return 4.97
 }
 function school(m,city,lod){
  const h=Mini.building(m,{t:9,c:0},lod);
  const [accent]=cityKits[city];
  const box=m.box.bind(m);
  box(-1.7,1.82,6.7,2.18,.54,3.05,ivory);
  box(-1.7,1.82,9.75,2.46,.77,.26,accent);
  Mini.hip(m,-1.7,1.82,10,2.6,1.15,.91,'496675',false,lod);
  // Clock-face normal points along positive Y, towards the street.
  const dial=(a,r)=>[-1.7+r*cos(a),2.13,8.61+r*sin(a)];
  for(let i=0,n=lod?8:20;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n;
   m.f(accent,1,dial(a,.89),dial(b,.89),dial(b,.68),dial(a,.68))
  }
  box(-1.7,2.17,8.53,.115,.065,.66,ink);box(-1.46,2.17,8.52,.54,.062,.126,ink);
  box(1.72,3,.49,.105,.105,7.83,brass);
  m.f('eb5544',1,[1.72,3,8.31],[3.39,3.13,8.2],[3.46,3.05,7.21],[1.72,3,7.28]);
  if(!lod){
   box(3.28,3.42,.44,.12,.12,1.95,cedar);
   box(3.28,3.42,1.38,1.64,.26,1.15,brass);
   box(3.28,3.59,1.48,1.44,.09,.9,'426a55');
   for(let i=0;i<3;i++)box(3.21,3.64,1.71+i*.19,i===2?.7:1.03,.02,.053,ivory)
  }
  return max(h,11.49)
 }
 function build(m,t,city=0,lod=false){
  const region=[0,0,1,0,2,0][city];
  if(t===0)return starter(m,city,lod);
  if(t===3)return school(m,city,lod);
  if(t===5||t>=7)return tower(m,t,city,lod);
  const sea=t===6,from=m.data.length;
  const h=Mini.building(m,{t:sea?11:t===4?10:t===2?5:1,c:sea?3:region,starter:t===1},lod);
  const [accent,,deep]=cityKits[city];
  if(sea){
   // The older deck kit expected a sea beneath its origin. Keep both the
   // lagoon and the pilings in the new map's above-ground parcel.
   for(let i=from+2;i<m.data.length;i+=6)
    m.data[i]=lod?max(m.Z,m.data[i]):m.data[i]+.58*m.K;
   if(lod)m.box(0,0,0,9.91,9.91,.11,'67d4cb');
   return lod?9.01:9.59
  }
  if(t===4&&!lod){
   for(const x of [-3.48,1.24])for(const y of [1.85,3.07])m.box(x,y,.48,.1,.1,3.04,cedar);
   for(let j=0;j<13;j++)m.box(-3.63+j*.435,2.42,3.46,.24,1.86,.12,cedar);
   vase(m,.44,2.54,.48,deep)
  }
  if(t===2&&region===0){
   m.box(0,1.98,6.1,6.67,.51,.21,accent);
   if(!lod)for(const x of [-2,1.15])vase(m,x,2.38,3.45,deep);
   return max(h,11.49)
  }
  if(t===1&&region!==2){
   const z=9.22;
   m.box(1.46,-2.15,z,.094,.093,1.95,'786653');
   m.box(1.46,-2.15,z+1.36,1.76,.094,.092,ink);
   if(!lod)for(const x of [.75,1.17,1.7,2.16])m.box(x,-2.15,z+1.36,.07,.92,.07,ink);
   return max(h,11.17)
  }
  return h
 }
 // Glass curtain walls have real stepped slabs. Distant lots omit the tiny mullions.
 function tower(m,t,city,lod){
  const [accent,bright,deep,glass,stone]=cityKits[city],box=m.box.bind(m);
  const mineral='2d5268',sky='72b4bf',light='ffda91';
  lot(m,city,lod,t>5,t===5);
  function wall(x,y,z,w,d,h,floors,tone,trim,wood=false){
   const bay=h/floors,F=y+d/2,R=x+w/2;
   box(x,y,z,w,d,h,tone);
   for(let i=0;i<floors;i++){
    const e=z+bay*i;
    if(!lod||floors<=5||i%2===0)box(x,y,e,w+.15,d+.15,.115,trim);
    for(const side of [0,1]){
     const width=side?d:w,start=(side?y:x)-width/2;
     const point=(j,v,g=.016)=>side?[R+g,start+j*width,e+v*bay]:[start+j*width,F+g,e+v*bay];
     m.f(tone,side?.98:1.21,point(.02,.16),point(.56,.94),point(.02,.94));
     if(!lod||i%3===0){
      const n=width>5?5:3,j=((i*3+side*2)%n);
      if(!side||i%3===0)m.f(light,side?.9:1,point((j+.1)/n,.15,.028),point((j+.9)/n,.15,.028),point((j+.9)/n,.89,.028),point((j+.1)/n,.89,.028))
     }
    }
   }
   for(const s of [-1,1])box(x+s*(w/2-.08),F,z,.18,.16,h,wood?cedar:trim);
   if(!lod){
    for(const side of [0,1]){
     const width=side?d:w,n=width>5?5:3;
     for(let j=1;j<n;j++){
      const pos=width*(j/n-.5);
      box(side?R+.06:x+pos,side?y+pos:F+.06,z,.065,.067,h,wood?cedar:trim)
     }
    }
   }
   return z+h
  }
  function crown(x,y,z,w,d,trim){
   box(x,y,z,w+.41,d+.41,.24,trim);
   box(x,y,z+.24,w+.22,d+.22,.08,'c5baa7');
   return z+.32
  }
  function garden(x,y,z,n){
   box(x,y,z,.72,n*.89,.43,cedar);
   for(let i=0;i<n;i++)m.leaf(x,y+(i-(n-1)/2)*.89,z+.39,.44,.98,i%2?bright:deep,5)
  }
  function entry(x,y,z,w){
   box(x,y,z,w,.39,1.87,mineral);
   box(x,y+.26,z,w-.39,.12,1.68,'efbd69');
   box(x,y+.36,z,.11,.09,1.83,'614d3e');
   box(x,y+.35,z+1.81,w+.48,1.13,.18,brass)
  }
  if(t===5){
   // A riverfront stepped penthouse, timber shutters and a stone embankment.
   box(0,3.61,.48,9.88,2.67,.22,'54beb9');
   box(0,2.42,.66,9.87,.27,.32,ivory);
   for(let j=0;j<(lod?3:11);j++)box(-4.1+.8*j,3.15+(j*11%5)*.32,.71,.58,.07,0,'b4efdc');
   box(-1.82,3.21,.75,2.09,2.14,.16,'c58b5a');
   for(const x of [-2.77,-.88])box(x,4.05,.65,.16,.16,.48,ink);
   if(!lod)for(let j=0;j<8;j++)box(-1.82,2.46+j*.24,.91,2.1,.03,.015,cedar);
   wall(0,-1.06,.52,7.22,5.52,2.64,1,glass,ivory,true);
   entry(-1.71,1.75,.54,1.72);
   let z=crown(0,-.89,3.16,7.79,6.37,ivory);
   wall(-.39,-1.47,z,6.48,4.95,2.39,1,sky,ivory,true);
   garden(3.47,-.19,z,lod?2:4);
   if(!lod){
    for(let i=0;i<5;i++)box(1.72+i*.23,1.16,z,.082,.19,2.42,cedar);
    for(let i=0;i<8;i++)box(-3.74+i*.81,2.28,z,.068,.09,.87,brass);
    box(-.87,2.28,z+.78,5.81,.11,.12,cedar);
    box(-.17,1.64,z,1.61,.52,.34,ivory);
    vase(m,-2.69,1.77,z,deep)
   }
   z=crown(-.39,-1.37,z+2.39,6.79,5.43,ivory);
   wall(.41,-1.99,z,4.52,3.69,2.52,1,glass,ivory,true);
   garden(-3.18,-1.14,z,lod?2:4);
   const roof=crown(.41,-1.99,z+2.52,4.72,3.89,ivory);
   if(!lod){
    for(const x of [-1.61,1.09])for(const y of [-2.53,-.42])box(x,y,roof,.14,.14,1.49,cedar);
    for(let j=0;j<8;j++)box(-1.72+j*.42,-1.48,roof+1.45,.22,2.68,.12,'bc7846');
    box(-.35,-.77,roof,2.14,.6,.39,ivory)
   }
   return roof+1.57
  }
  const podium=t===7?2.73:2.35;
  wall(0,-.12,.52,7.72,6.41,podium,1,glass,stone);
  entry(0,3.11,.54,2.31);
  const z=crown(0,-.12,podium+.52,7.8,6.55,stone);
  if(t===7){
   // The office complex has a cantilevered low wing and a rooftop plant room.
   const q=wall(-1.27,-.59,z,4.8,5.14,8.06,4,glass,ivory);
   const top=crown(-1.27,-.59,q,5.07,5.42,ivory);
   const right=wall(2.18,.42,z,3,5.06,5.93,3,'4c7886',brass);
   crown(2.18,.42,right,3.15,5.16,stone);
   box(-1.79,-.92,top,2.85,2.17,1.17,accent);
   box(-1.79,-.92,top+1.14,3.03,2.3,.19,ivory);
   box(2.55,3.05,z,.47,.29,5.9,brass);
   if(!lod){
    garden(3.28,.04,right+.32,4);
    for(let i=0;i<3;i++)box(-1.79,.21,top+.21+i*.3,2.44,.09,.13,stone);
    for(let j=0;j<6;j++)m.leaf(-3.28+j*.81,2.49,z,.39,.92,j%2?deep:bright,5)
   }
   return top+1.33
  }
  if(t===8){
   // Art Deco setback skyscraper, lit crown and a fine beacon.
   let top=z;
   for(let i=0;i<3;i++){
    const w=[6.58,5.07,3.07][i],d=w*.88,h=[7.32,4.44,1.9][i];
    top=wall(0,-.21,top,w,d,h,[4,3,1][i],i===2?'d19a57':mineral,i===2?brass:glass);
    for(const side of [-1,1]){
     const c=i===2?brass:stone;
     box(side*w*.26,d/2-.16,top-h,.35,.35,h+.43,c);
     box(w/2-.02,side*d*.31-.21,top-h,.26,.33,h+.43,c)
    }
    top=crown(0,-.21,top,w,d,i===0?stone:brass)
   }
   for(let i=0;i<3;i++)box(0,-.21,top+i*.49,2.37-i*.62,2.18-i*.61,.5,i%2?brass:stone);
   box(0,-.21,top+1.47,.13,.13,1.69,brass);
   m.leaf(0,-.21,top+2.88,.2,.45,'ec6947',6);
   return top+3.33
  }
  // The landmark silhouette has an open arch, an observation bridge and roof gardens.
  for(let s of [-1,1]){
   const x=2.52*s,top=wall(x,-.31,z,2.71,4.74,10.8,6,s<0?glass:mineral,brass);
   box(x+s*1.27,2.1,z,.28,.19,11.45,stone);
   box(x-s*1.27,2.1,z,.28,.19,11.45,brass);
   crown(x,-.31,top,2.81,4.84,brass);
   if(!lod)garden(x,-.32,z+13.45,4)
  }
  wall(0,-.3,z+11.14,8.01,4.87,1.91,1,sky,ivory);
  const top=crown(0,-.3,z+13.05,8.14,5.09,brass);
  box(0,-.3,top,3.32,3.36,1.15,accent);
  box(0,-.3,top+1.15,3.5,3.51,.16,stone);
  const n=lod?16:36;
  for(let j=0;j<n;j++){
   const a=j*tau/n,b=(j+1)*tau/n;
   const ring=(u,r,y)=>[r*cos(u),y,z+11.94+r*sin(u)];
   const v=.93+.16*sin(a)-.08*cos(a);
   m.f('ffcd68',v,ring(a,4.24,2.86),ring(b,4.24,2.86),ring(b,3.79,2.86),ring(a,3.79,2.86));
   m.f('cb8441',v,ring(a,4.24,2.86),ring(b,4.24,2.86),ring(b,4.24,2.13),ring(a,4.24,2.13));
   if(!lod)m.f('ba7231',v,ring(a,3.79,2.86),ring(b,3.79,2.86),ring(b,3.79,2.13),ring(a,3.79,2.13))
  }
  return z+16.18
 }
 // Little desk portraits. Ellipsoid sections, swept hair, individual glasses,
 // jackets and the objects in their hands are actual depth-tested geometry.
 function portrait(m,r){
  const hair=['633822','ac4831','29252a','493647','c76931','742a38','787984','382931'][r];
  const coat=['fabe40','df624f','238f80','6595c3','314f70','337666','3b4460','832c40'][r];
  const trim=['397b7b','e8bb58','efb745','dc5554','e45543','f0bb66','d19c52','f1c15b'][r];
  const skin='fff1db',cream='fff7e1',dark='35282a',rose='efaa8a',gold='ffc552';
  const box=m.box.bind(m),face=m.f.bind(m);
  function ball(x,y,z,w,d,h,c,n=12,rings=8,tilt=0,ex=1){
   const u=cos(tilt),v=sin(tilt),bend=a=>Math.sign(a)*Math.abs(a)**ex;
   let prev;
   for(let k=0;k<=rings;k++){
    const a=PI*k/rings-PI/2,H=sin(a),L=cos(a),row=[];
    for(let j=0;j<n;j++){
     const b=j*tau/n,X=bend(cos(b)*L)*w,Z=bend(H)*h;
     row.push([x+X*u-Z*v,y+d*bend(sin(b)*L),z+Z*u+X*v])
    }
    if(prev)for(let j=0;j<n;j++){
     const b=(j+.5)*tau/n,l=a-PI/(rings*2);
     const sun=(-cos(b)*.43+sin(b)*.35)*cos(l)+.7*sin(l);
     const tone=Math.round(30*(.94+.14*sun))/30;
     const next=(j+1)%n;
     face(c,tone,prev[j],prev[next],row[next],row[j])
    }
    prev=row
   }
  }
  function line(x,y,z,u,b,h,rad,c){
   const a=Math.atan2(h-z,u-x),k=sin(a)*rad,j=cos(a)*rad;
   face(c,1,[x-k,y,z+j],[u-k,b,h+j],[u+k,b,h-j],[x+k,y,z-j])
  }
  function loop(x,y,z,w,h,thick,c,start=0,end=tau,n=18){
   const P=(q,k)=>[x+cos(q)*(w+k),y,z+sin(q)*(h+k)];
   for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
    face(c,1,P(a,-thick),P(a,thick),P(b,thick),P(b,-thick))
   }
  }
  // A flat-bottomed jacket with curved shoulders. The shirt and lapels
  // deliberately follow the front contour instead of sitting on the face.
  const shoulder=[.77,.74,.81,.79,.86,.8,.85,.86][r];
  let prev;
  for(const [z,w,d] of [[.01,1,.42],[.34,.95,.43],[.68,.79,.33],[.84,.44,.22]]){
   const row=Array.from({length:20},(_,i)=>[shoulder*w*cos(tau*i/20),d*sin(tau*i/20),z]);
   if(prev)for(let i=0;i<20;i++){
    const j=(i+1)%20;face(coat,.94-.12*cos((i+.5)*tau/20),prev[i],prev[j],row[j],row[i])
   }
   prev=row
  }
  ball(0,.02,.85,.26,.25,.31,'efd8be');
  for(const s of [-1,1]){
   ball(s*shoulder*.84,.11,.35,.18,.24,.39,coat,12,8,s*.24);
   face(cream,1,[s*.26,.29,.84],[0,.37,.76],[0,.46,.16]);
   face(r===0?trim:coat,1.23,[s*.28,.28,.84],[s*.51,.34,.59],[s*.34,.39,.54],[0,.48,.16]);
   face(coat,.72,[s*.34,.39,.52],[s*.43,.35,.42],[0,.48,.16]);
   if(r>=5)line(0,.485,.16,s*.365,.4,.6,.015,gold)
  }
  if(r===3||r===5||r>=6){
   for(const s of [-1,1])ball(s*.117,.46,.659,.141,.068,.088,trim,10,6,s*.17);
   ball(0,.516,.65,.074,.052,.069,gold,10,6)
  }else{
   face(trim,1,[0,.44,.7],[.084,.452,.38],[0,.48,.3],[-.084,.452,.38]);
   ball(0,.4,.67,.081,.055,.082,trim,8,6)
  }
  // Hair at the back of the cheeks, ears and the vanilla face.
  if(r===1||r===5)for(const s of [-1,1]){
   ball(s*.664,-.115,1.42,.35,.47,.65,hair,16,10,s*.09);
   if(r===1)ball(s*.858,.027,1.04,.22,.29,.267,hair,12,8,s*.32)
  }
  if(r===3){
   ball(.46,-.35,2.36,.54,.46,.49,hair,16,10,.24);
   ball(.51,-.13,2.26,.47,.48,.131,trim,14,8,.14)
  }
  for(const s of [-1,1]){
   ball(s*.84,.043,1.48,.159,.159,.183,'ffdfc7');
   if(r===1||r===3||r===5||r===7)ball(s*.91,.18,1.345,.067,.064,.079,gold,8,6)
  }
  ball(0,.036,1.596,.901,.728,.813,skin,26,16,0,.85);
  ball(0,-.148,1.85,.988,.772,.815,hair,22,14);
  for(const s of [-1,1]){
   ball(s*.785,.032,1.972,.178,.368,.445,hair,14,8,s*.04);
   // Pin eyes and a pair of peach cheeks like the paper portraits in v0.13.
   ball(s*.266,.739,1.543,.061,.052,.081,dark,12,8);
   ball(s*.263-.019,.786,1.574,.017,.014,.017,cream,7,4);
   ball(s*.48,.631,1.394,.109,.035,.052,rose,10,6,s*.045);
   loop(s*.27,.751,1.73,.105,.061,.017,hair,.08*PI,.92*PI,7)
  }
  loop(0,.758,1.41,.085,.073,.017,dark,1.11*PI,1.89*PI,8);
  if(r===2||r===5||r===6){
   const g=r===6?'b78236':dark;
   for(const s of [-1,1]){
    loop(s*.279,.82,1.546,.207,r===5?.152:.193,.023,g);
    line(s*.46,.82,1.592,s*.84,.31,1.622,.023,g)
   }
   line(-.069,.822,1.582,.069,.822,1.582,.026,g)
  }
  // The round cap and the swept fringes give each rank a separate silhouette.
  if(!r){
   for(const s of [-1,1])ball(s*.63,.414,1.998,.245,.265,.307,hair,14,8,s*.35);
   ball(0,-.033,2.183,.984,.818,.566,trim,20,10,.07);
   ball(.083,.678,2.047,.942,.501,.098,coat,20,6,.07);
   ball(.063,.74,2.341,.161,.066,.153,ivory,12,8);
   box(.061,.82,2.27,.127,.03,.13,coat);box(.037,-.02,2.726,.174,.128,.065,coat)
  }else if(r===1){
   for(let i=-2;i<3;i++)ball(i*.322,.42-.048*i*i,2.161,.26,.32,.306,hair,12,7,.25);
   for(let i=0;i<2;i++)ball(.736,.548,2.134-.1*i,.139,.057,.032,gold,8,5,-.46)
  }else if(r===2||r===4||r===6){
   const s=r===4?-1:1;
   ball(-s*.18,.344,2.22,.79,.48,.349,hair,18,10,s*.237);
   ball(s*.634,.228,2.157,.352,.4,.296,hair,12,8,-s*.41);
   if(r===4)for(let i=0;i<3;i++)ball(-.586+i*.36,.035,2.49,.281,.36,.3,hair,12,8,-.32);
   if(r===6)ball(-.246,.613,2.327,.548,.242,.211,'aaa598',16,8,.27)
  }else if(r===3){
   ball(-.293,.33,2.206,.655,.465,.317,hair,16,8,.45);
   ball(.548,.3,2.166,.467,.381,.281,hair,14,8,-.55)
  }else if(r===5){
   for(const s of [-1,1])ball(s*.48,.231,2.157,.531,.54,.313,hair,14,10,-s*.49);
   for(let i=0;i<3;i++)ball(-.72+i*.082,.551,2.05+.039*i,.06,.05,.06,gold,8,5)
  }else{
   for(let i=-3;i<4;i++)ball(.247*i,.369-.038*i*i,2.2-.028*i*i,.311,.391,.32,hair,12,8,-i*.055);
   box(0,.297,2.476,1.043,.6,.23,gold);
   for(let i=-1;i<=1;i++){
    const x=.37*i,t=i?2.927:3.053;
    face(gold,i===1?.92:1,[x-.183,.597,2.659],[x+.183,.597,2.659],[x+i*.141,.586,t]);
    face('cc7833',.98,[x+i*.14,.589,t],[x+.183,.597,2.659],[x+.183,.026,2.659]);
    ball(x+i*.141,.585,t,.064,.06,.062,gold,8,5)
   }
   ball(0,.615,2.64,.103,.06,.118,'3da895',10,6)
  }
  const hand=(x,y,z)=>ball(x,y,z,.14,.139,.146,skin,12,8);
  if(r===0||r===1){
   const c=r===1?'487b97':'9a573c';
   box(-.392,.511,.069,.614,.132,.627,c);
   box(-.392,.594,.138,.51,.045,.483,ivory);
   for(let i=0;i<3;i++)box(-.39,.623,.393-i*.075,.33,.021,.034,c);
   box(-.39,.631,.561,.241,.051,.14,brass);
   hand(-.599,.619,.19)
  }else if(r===2||r===6){
   const s=r===2?-1:1;
   loop(.782*s,.493,.852,.202,.207,.062,gold);
   box(.782*s,.489,.091,.115,.12,.582,gold);
   for(const h of [.106,.251])box(.867*s,.489,h,.208,.12,.084,gold);
   hand(.711*s,.561,.446)
  }else if(r===3){
   box(.689,.451,.417,.42,.178,.737,ink);
   box(.689,.548,.535,.346,.045,.524,'96dfdf');
   box(.689,.585,.632,.249,.03,.236,ivory);
   hand(.622,.523,.457)
  }else if(r===5){
   box(-.517,.496,.357,.406,.13,.27,brass);
   box(-.517,.51,.375,.262,.145,.163,coat);
   box(-.517,.52,.054,.825,.209,.435,'8f523f');box(-.517,.689,.261,.82,.08,.21,'aa6946');
   box(-.517,.747,.217,.159,.066,.141,gold);
   hand(-.43,.63,.541)
  }else{
   const x=-.7,y=.476;
   box(x,y,.29,.721,.49,.12,brass);
   if(r===4){
    box(x,y,.41,.556,.41,.402,'ffe1ad');Mini.hip(m,x,y,.799,.799,.599,.247,'bd4633',false,true);
    box(x,y+.229,.407,.153,.049,.292,'5d797d')
   }else for(let j=-1;j<=1;j++){
    const z=[.422,.78,.517][j+1];
    box(x+j*.207,y,.407,.188,.346,z,gold);
    for(let k=.12;k<z-.07;k+=.137)box(x+j*.207,y+.18,.407+k,.126,.037,.052,cedar)
   }
   hand(-.65,.45,.217)
  }
 }
 return {house,build,broker}
})();
