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
 const stage=level=>max(0,min(5,Math.floor(level)));
 function house(t,c=0,level=0){
  const key=t+c*10+stage(level)*60;
  let tile=homes.get(key);
  if(tile){homes.delete(key);homes.set(key,tile);return tile}
  const m=new Mini.Mesh();build(m,t,c,false,level);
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
 // Keep the same parcel and ground level for every kit. The narrow strip by the
 // street is enough for a canal, a snowy lane or a little quay, even at low LOD.
 const snow='f5fbff',brick='a8513c',jade='26766a',tile='48515e';
 function bamboo(m,x,y,lod){
  for(let i=0;i<(lod?2:4);i++){
   const X=x+.46*sin(i*4),Y=y+.36*cos(i*4),h=[4.74,3.09,4.07,2.56][i];
   m.box(X,Y,.44,.11,.11,h,'718640');
   for(let j=0;j<(lod?4:9);j++){
    const a=j*2.3+i,z=h+.25-(j%3)*.54,r=.45+.19*sin(i+j);
    const pt=(k,u,v)=>[X+r*k*cos(a)-u*sin(a),Y+r*k*sin(a)+u*cos(a),z+v];
    const c=['2d7651','509f55','96bc47'][j%3];
    m.f(c,1,pt(0,0,0),pt(.71,.27,.51),pt(1.17,0,.79),pt(.57,-.23,.28))
   }
  }
 }
 function lot(m,city,lod,stone=false,river=false,school=false){
  const [,bright,deep]=cityKits[city],box=m.box.bind(m);
  const front=city===1||city===3,sea=city===5;
  const edge=['ffe6bc','d6c49d','c8d3dc','c8a386','b7afa4','44cabe'][city];
  const ground=['adc975','adc673','eef6fa','b98a71','9b9791','65dfd1'][city];
  const road=['deb98b','d8b47b','b4b7b3','e0bc94','d8be97','e6b574'][city];
  box(0,0,0,9.9,9.9,.36,sea?'269ea9':'ae8e74');
  box(0,0,.36,9.86,9.86,.06,edge);
  box(0,0,.42,sea?9.84:9.41,sea?9.84:9.45,.02,stone&&!sea&&city!==2?'c6b79e':ground);
  box(0,-.23,.44,sea?8.94:8.47,sea?7.56:7.87,.035,stone&&!sea?'c9b69c':road);
  if(front&&!river){
   box(0,4.31,.448,9.82,1.18,.046,city===1?'4eafa0':'51889c');
   box(0,3.72,.477,9.81,.16,.12,city===1?'827357':'947158');
   if(city===3)for(let x of [-3.67,1.16,3.68])box(x,3.94,.46,.24,.24,.55,'634436')
  }
  if(!river){
   const pier=front||sea;
   box(-1.59,3.84,.48,1.76,2.12,pier?.13:.05,pier?'b67946':edge);
   if(!lod){
    for(let j=0;j<(pier?8:4);j++)box(-1.59,2.96+j*(pier?.25:.53),pier?.614:.534,1.75,pier?.038:.43,0,pier?'865034':ivory);
    if(front||sea)for(let j=0;j<8;j++)box(-4.33+j*1.17,4.18+j%3*.23,.51,.65,.07,0,'caf8eb')
   }
  }
  for(const s of [-1,1]){
   const x=s*3.81,y=s<0?1.64:-1.87;
   if(!lod)m.disk(x,y,.477,.74,.65,sea?'bd8448':city===2?'c5d1d6':'988d65');
   if(city===1&&s<0)bamboo(m,x,y,lod);
   else if(city===2){
    m.box(x,y,.46,.23,.23,1.67,cedar);
    m.leaf(x,y,1.14,.86,2.15,'457061',5);
    m.leaf(x,y,1.81,.83,1.79,snow,5)
   }else if(sea)Mini.palm(m,x,y,.48,3.97,.27);
   else if(!school||s<0)Mini.tree(m,x,y,.46,s<0?1.02:.90,s<0?bright:deep,!lod)
  }
  if(!lod&&!sea&&!school){
   for(let i=0;i<5;i++)m.leaf(-3.44+i*1.64,-4.14,.44,.64,.9,city===2?snow:i%2?deep:bright,5);
   if(!river&&!front)for(let i=0;i<3;i++)m.leaf(.13+i*.74,3.85,.44,.54,.83,city===2?snow:i%2?deep:bright,5)
  }
 }
 // Curved concrete lintels and the stepped parapet of a southern arcade.
 function arcade(m,x,y,z,w,h,lod){
  const span=w/3;
  m.box(x,y-.55,z+h-.31,w+.29,1.67,.34,ivory);
  m.box(x,y-.55,z+h,w+.47,1.73,.14,jade);
  for(let i=0;i<4;i++){
   const u=x-w/2+span*i;
   m.box(u,y,z,.32,.41,h-.28,ivory);
   if(!lod)m.box(u,y,z,.43,.49,.38,jade);
   if(i===3)break;
   const edge=q=>[u+span*q,y+.206,z+h-1.22+.82*Math.sqrt(4*q*(1-q))];
   for(let j=0,n=lod?4:9;j<n;j++){
    const a=edge(j/n),b=edge((j+1)/n);
    m.f(ivory,.95,a,b,[b[0],b[1],z+h-.29],[a[0],a[1],z+h-.29]);
    if(!lod)m.f(ivory,.65,a,b,[b[0],y-.2,b[2]],[a[0],y-.2,a[2]])
   }
  }
 }
 function crest(m,x,y,z,w,trim=jade){
  for(let i=0;i<3;i++){
   m.box(x,y,z+i*.39,w*(1-i*.3),.36,.35,ivory);
   m.box(x,y,z+.34+i*.39,w*(1-i*.3)+.2,.48,.12,trim)
  }
 }
 // Local silhouettes. Reused on the small street houses and the taller blocks.
 function roof(m,c,x,y,z,w,d,h,lod){
  if(c===0){
   Mini.hip(m,x,y,z,w,d,h,'b86243',false,lod);
   if(w>=4.01)crest(m,x,y+d*.43,z,w*.75)
  }else if(c===1||c===2||c===5){
   const color=c===1?'394b55':c===2?snow:'d49345';
   m.box(x,y,z-.24,w-.18,d-.18,.24,c===1?cedar:c===2?'6a4140':'9e5833');
   Mini.hip(m,x,y,z,w,d,h,color,c!==5,lod);
   if(c===2){
    if(!lod)m.box(x,y,z+h-.03,w*.52,.32,.14,'72808b');
    if(w>4.54)for(const s of [-1,1]){
     const a=x+s*w*.35,b=y+d*.46;
     m.box(a,b,z-1.05,.14,.15,1.17,brass);
     m.leaf(a,b,z-.89,.34,.74,'ee4730',lod?4:7)
    }
   }else if(c===5&&!lod){
    for(let i=1;i<7;i++){
     const k=i/7,span=w*(1-.54*k);
     m.box(x,y+d*.5*(1-k),z+h*k-.04,span,.11,.09,'bc793a')
    }
   }
  }else if(c===3){
   // A pair of brick gables running from the quay to the back alley.
   for(const s of [-1,1]){
    const u=x+s*w*.25,L=u-w*.25,R=u+w*.25,Y=y+d*.5,B=y-d*.5;
    m.f(brick,.99,[L,Y,z],[R,Y,z],[u,Y,z+h]);
    m.f(brick,.81,[L,B,z],[R,B,z],[u,B,z+h]);
    for(const [a,v] of [[L,1.14],[R,.9]]){
     m.f('4a667e',v,[a,Y,z],[a,B,z],[u,B,z+h],[u,Y,z+h]);
     m.f(ivory,.97,[a,Y+.02,z-.15],[a,Y+.02,z+.02],[u,Y+.02,z+h+.02],[u,Y+.02,z+h-.15])
    }
    m.box(u,y,z+h-.08,.17,d+.1,.14,'263e4d');
    if(!lod)m.box(u,Y,z+.21,.53,.13,h*.31,'e6b379')
   }
   m.box(x-w*.39,y-d*.31,z,.56,.61,h+.49,brick);
   m.box(x-w*.39,y-d*.31,z+h+.41,.76,.77,.18,ivory)
  }else{
   const u=x+w*.16,v=y-d*.14,r=min(w,d)*.26,n=lod?7:12;
   m.box(x,y,z-.21,w,d,.23,ink);
   m.box(u,v,z,r*1.42,r*1.42,.56,ink);
   for(let i=0;i<n;i++){
    const a=tau*i/n,b=tau*(i+1)/n,k=.97+.12*sin(a)-.14*cos(a);
    const p=(q,j,w=1)=>[u+r*w*cos(q),v+r*w*sin(q),z+.49+h*j];
    m.f('a55e3c',k,p(a,0),p(b,0),p(b,1),p(a,1));
    m.f('304252',k,p(a,1,1.12),p(b,1,1.12),p(0,1.36,0));
    if(!lod)for(const j of [.17,.81])m.f(ink,k,p(a,j,1.02),p(b,j,1.02),p(b,j+.077,1.02),p(a,j+.077,1.02))
   }
  }
 }
 // Unfinished homes share three openings, lintels, masonry and a brick pallet.
 // Storeys, support, roof line, street front and yard are local to each city.
 function starter(m,city,lod,level){
  const [,bright,deep,glass]=cityKits[city],box=m.box.bind(m);
  const sea=city===5,ny=city===4,bj=city===2;
  const wall=['ffe0a2','ffe3b4','a8adb1','cd7057','a9543e','ffe6b8'][city];
  const cement=['eee0bb','825139','78818c','f3d4b4','e4b185','ae6635'][city];
  const h=[3.42,3.06,2.7,3.79,2.68,2.79][city],base=sea?1.27:.66,floors=ny?2:1;
  const top=base+floors*h,w=[6.28,6.11,6.43,5.91,5.81,5.68][city],D=4.95;
  const y=-.65,F=y+D*.5,R=w/2;
  lot(m,city,lod);
  if(sea){
   for(let a of [-1,1])for(let b of [-1,1])box(a*2.65,y+b*2.34,.45,.34,.35,.81,cedar);
   box(-1.63,2.67,.45,1.64,.63,.45,cedar)
  }
  box(0,y,base-.18,w+.54,D+.52,.18,cement);
  for(let i=0;i<floors;i++){
   const z=base+i*h;
   box(0,y,z,w,D,h,wall);box(0,y,z+h-.22,w+.39,D+.4,.24,cement);
   for(let j=0;j<3;j++){
    const X=w*(j-1)/3,W=w*.237,Z=z+(j||i?.53:0),H=h-.59-(Z-z),tint=level&&j===1?'ffcc73':i||j?glass:cedar;
    box(X,F+.04,Z,W,.14,H,tint);
    box(R+.03,y+(j-1)*1.55,z+.53,.14,1.12,h-1.12,level&&(i+j)%2?'ffd688':glass);
    if(!lod){
     box(X,F+.16,Z+H*.65,W,.09,.095,ivory);
     box(R+.128,y+(j-1)*1.55,z+.43,.26,1.26,.12,cement);
     if(i||j){
      box(X,F+.13,Z,.088,.09,H,ivory);
      box(X,F+.21,Z-.09,W+.25,.35,.11,cement)
     }else{
      box(X,F+.14,z+H*.66,W-.28,.09,H*.26,'ffcb79');
      box(X+.42,F+.16,z+.74,.12,.1,.13,brass)
     }
    }
   }
   for(let j of [-1,1])box(j*(R-.1),F+.06,z,.21,.24,h,cement)
  }
  if(!city){
   box(0,y,top,w+.41,D+.43,.1,'dbb579');
   arcade(m,0,2.99,.48,6.23,top-.57,lod);
   crest(m,0,2.99,top,6.49);
   box(-1.89,-1.66,top+.09,1.66,1.62,.73,'bd7351');
   box(-1.89,-1.66,top+.82,1.79,1.8,.14,ivory);
   if(!lod){
    for(let j=0;j<5;j++)box(.63+j*.44,-1.88,top+.09,.29,1.79,.17,'986040');
    for(let j=0;j<2;j++)box(-.72+j*2.48,.76,top+.06,.13,.13,.76,ink)
   }
  }else{
   const width=ny?4.29:w+1.22,depth=ny?3.51:D+1.26;
   roof(m,city,0,y,top+.05,width,depth,[0,1.86,1.6,1.97,1.43,2.57][city],lod);
   if(city===1||sea){
    for(let s of [-1,1]){
     box(s*2.73,2.47,base-.12,.21,.22,h+.21,cedar);
     box(s*2.18,2.58,base+.69,1.16,.13,.13,cedar)
    }
    box(0,2.29,base-.14,5.85,1.26,.14,cedar)
   }else if(bj){
    for(let s of [-1,1]){
     const x=s<0?-3.81:1.83,d=s<0?1.34:5.65;
     box(x,3.72,.44,d,.24,.93,'8c949d');
     box(x,3.72,1.36,d+.12,.4,.19,snow);
     box(s<0?-3.09:-1.06,3.7,.48,.29,.4,1.54,'b64131')
    }
    Mini.hip(m,-2.09,3.7,2,2.79,1.1,.66,snow,true,lod)
   }else if(city===3){
    for(let a of [-2.86,-1.04])box(a,2,.51,.24,.41,h-.28,ivory);
    box(-1.97,2,3.59,2.36,.61,.31,tile);
    box(-1.97,2,3.9,1.94,.49,.34,ivory)
   }else{
    box(.77,2.38,base+h,3.84,1.18,.18,ink);
    box(.77,2.95,base+h+.92,3.84,.14,.11,ink);
    for(let i=0,n=lod?3:8;i<=n;i++)box(-1.12+i*3.78/n,2.95,base+h+.16,.095,.095,.77,ink);
    m.f(ink,1,[-1.08,2.79,base+h],[2.49,2.79,.48],[2.49,2.06,.48],[-1.08,2.06,base+h])
   }
  }
  if(!lod){
   if(level===0){
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)box(2.44+i*.47,3.27,.5+j*.23,.44,.57,.2,j===1?'bf6747':'d7895c')
   }else vase(m,3.29,3.27,.5,deep);
   for(let j=0;j<2;j++)for(let i=0;i<4-j;i++)box(R+.01,1.48-i*.63,base+j*.23,.06,.58,.2,'b56642');
   m.leaf(-3.46,3.14,.47,.49,.73,bright)
  }
  return top+[1.24,2.4,2.05,2.65,2.52,2.89][city]
 }
 function school(m,city,lod,level){
  const h=Mini.building(m,{t:9,c:city,level,roof,yard:lot},lod);
  const [accent]=cityKits[city];
  const box=m.box.bind(m);
  box(-1.7,1.82,6.7,2.18,.54,3.05,ivory);
  box(-1.7,1.82,9.75,2.46,.77,.26,accent);
  box(-1.7,1.82,10,2.67,.93,.14,city===2?snow:ivory);
  // Clock-face normal points along positive Y, towards the street.
  const dial=(a,r)=>[-1.7+r*cos(a),2.13,8.61+r*sin(a)];
  for(let i=0,n=lod?8:20;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n;
   m.f(accent,1,dial(a,.89),dial(b,.89),dial(b,.68),dial(a,.68))
  }
  const hand=(x,z,w,h)=>m.f(ink,1,[x,2.17,z],[x+w,2.17,z],[x+w,2.17,z+h],[x,2.17,z+h]);
  hand(-1.77,8.53,.14,.68);hand(-1.73,8.52,.56,.14);
  box(1.72,3,.49,.105,.105,7.83,brass);
  m.f('eb5544',1,[1.72,3,8.31],[3.39,3.13,8.2],[3.46,3.05,7.21],[1.72,3,7.28]);
  if(!lod){
   box(3.28,3.42,.44,.12,.12,1.95,cedar);
   box(3.28,3.42,1.38,1.64,.26,1.15,brass);
   box(3.28,3.59,1.48,1.44,.09,.9,'426a55');
   for(let i=0;i<3;i++){
    const a=2.68,b=i===2?3.34:3.85,z=1.71+i*.19;
    m.f(ivory,1,[a,3.65,z],[b,3.65,z],[b,3.65,z+.053],[a,3.65,z+.053])
   }
  }
  return max(h,11.49)
 }
 // The same improvements reach the district and the album. Roof silhouettes
 // stay local while one new, readable detail appears at the entrance each time.
 function improve(m,t,c,lod,level){
  const [accent,,deep]=cityKits[c];
  const x=t>=7?0:t===4?-2.86:t===3?-2.78:-1.88;
  const end=t>=7?4.48:t===6?4.1:3.63,front=t>=7?3.25:t===6?2.88:1.91;
  const z=t===6&&!lod?3.49:t===0&&!c?3.65:2.88;
  const width=t>=7?3.8:2.26;
  // A new awning and its downturned edge.
  for(let i=0,n=lod?3:7;i<n;i++){
   const l=x+width*(i/n-.5),r=l+width/n,color=i%2?ivory:level>=4?'c34b38':accent;
   m.f(color,1,[l,front,z],[r,front,z],[r,end,z-.41],[l,end,z-.41]);
   m.f(color,.89,[l,end,z-.41],[r,end,z-.41],[r,end,z-.68],[l,end,z-.68])
  }
  if(level<2)return;
  // Planters with flowering shrubs. Do not set them out in the canal.
  const y=t===5?2.21:t===6?3.49:3.24,h=t===6&&!lod?1.04:.48;
  for(const a of [-1,1]){
   const u=t>=7?a*2.26:x+a*1.26;
   if(!lod)m.box(u,y,h,.74,.63,.44,cedar);
   m.leaf(u,y,h+(lod?0:.34),.51,lod?1.29:.97,deep,lod?3:5);
   if(!lod)m.leaf(u,y+.04,h+1.09,.24,.36,'ff785e',4)
  }
  if(level<3)return;
  // A tall lantern near the front steps.
  const X=t===4?-.91:3.51,Y=t===5?2.16:3.36;
  m.box(X,Y,h,.14,.15,2.79,ink);
  m.leaf(X,Y,h+2.42,.52,1.09,'ffbb45',lod?4:7);
  if(!lod)m.box(X,Y,h+3.39,.64,.63,.14,ink);
  if(level<4)return;
  // A gold cornice above the entrance.
  m.box(x,end,z-.51,width+.24,.22,.22,brass);
  if(!lod)for(let s of [-1,1])m.box(x+s*width*.5,end-.16,h,.125,.12,z-h-.45,brass);
  if(level<5)return;
  // A faceted five-pointed medallion. No labels or particles on the mesh.
  const star=j=>{
   const a=PI*.5+j*PI*.2,r=j%2?.42:.94;
   return [x+cos(a)*r,end+.15,z+.11+sin(a)*r]
  };
  for(let j=0;j<10;j++){
   const a=star(j),b=star(j+1);
   m.f(j%2?'ef9a24':'ffdd4c',1,a,b,[x,end+.49,z+.11]);
   if(!lod)m.f('bf6f29',.91,a,b,[b[0],end-.09,b[2]],[a[0],end-.09,a[2]])
  }
 }
 function build(m,t,city=0,lod=false,level=0){
  level=stage(level);
  const h=structure(m,t,city,lod,level);
  if(level)improve(m,t,city,lod,level);
  return h
 }
 function structure(m,t,city,lod,level){
  if(t===0)return starter(m,city,lod,level);
  if(t===3)return school(m,city,lod,level);
  if(t===5||t>=7)return tower(m,t,city,lod,level);
  const sea=t===6,from=m.data.length;
  const h=Mini.building(m,{t:sea?11:t===4?10:t===2?5:1,c:city,level,roof,yard:lot},lod);
  const [accent,,deep]=cityKits[city];
  if(sea){
   // The older deck kit expected a sea beneath its origin. Keep both the
   // lagoon and the pilings in the new map's above-ground parcel.
   for(let i=from+2;i<m.data.length;i+=6)
    m.data[i]=lod?max(m.Z,m.data[i]):m.data[i]+.58*m.K;
   if(lod)m.box(0,0,0,9.91,9.91,.11,'67d4cb');
   return h+(lod?0:.58)
  }
  if(t===4&&!lod){
   for(const x of [-3.48,1.24])for(const y of [1.85,3.07])m.box(x,y,.48,.1,.1,3.04,cedar);
   for(let j=0;j<13;j++)m.box(-3.63+j*.435,2.42,3.46,.24,1.86,.12,cedar);
   vase(m,.44,2.54,.48,deep)
  }
  if(t===2&&city===0){
   m.box(0,1.98,6.1,6.67,.51,.21,accent);
   if(!lod)for(const x of [-2,1.15])vase(m,x,2.38,3.45,deep);
   return max(h,11.49)
  }
  if(t===1&&city===0){
   const z=6.38;
   m.box(1.46,-2.15,z,.094,.093,1.95,'786653');
   m.box(1.46,-2.15,z+1.36,1.76,.094,.092,ink);
   if(!lod)for(const x of [.75,1.17,1.7,2.16])m.box(x,-2.15,z+1.36,.07,.92,.07,ink);
   return max(h,8.33)
  }
  return h
 }
 // Glass curtain walls have real stepped slabs. Distant lots omit the tiny mullions.
 function tower(m,t,city,lod,level){
  const [accent,bright,deep,glass,stone]=cityKits[city],box=m.box.bind(m);
  const mineral=['226364','225449','36516e','315781','273e59','208e9d'][city],sky=['63b4a0','74b797','7d9bb7','5799aa','647e96','48cac5'][city],light=level?'ffb645':'ffda91';
  lot(m,city,lod,t>5,t===5);
  function wall(x,y,z,w,d,h,floors,tone,trim,wood=false){
   const bay=h/floors,F=y+d/2,R=x+w/2;
   box(x,y,z,w,d,h,tone);
   for(let i=0;i<floors;i++){
    const e=z+bay*i;
    if(!lod||floors<3||i%2===0)box(x,y,e,w+.15,d+.15,.115,trim);
    for(const side of [0,1]){
     const width=side?d:w,start=(side?y:x)-width/2;
     const point=(j,v,g=.016)=>side?[R+g,start+j*width,e+v*bay]:[start+j*width,F+g,e+v*bay];
     m.f(tone,side?.98:1.21,point(.02,.16),point(.56,.94),point(.02,.94));
     if(!lod||i%3===0){
      const n=width>5?5:3,j=((i*3+side*2)%n);
      if(!side||i%3===0||level)m.f(light,side?.9:1,point((j+.1)/n,.15,.028),point((j+.9)/n,.15,.028),point((j+.9)/n,.89,.028),point((j+.1)/n,.89,.028))
     }
    }
   }
   if(!lod||t===5||t===7)for(const s of [-1,1])box(x+s*(w/2-.08),F,z,.18,.16,h,wood?cedar:trim);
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
   if(!lod)box(x,y,z+.24,w+.22,d+.22,.08,city===2?snow:'c5baa7');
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
   garden(3.47,-.19,z,lod?1:4);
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
   const penthouse=crown(.41,-1.99,z+2.52,4.72,3.89,ivory);
   if(city){
    roof(m,city,.41,-1.99,penthouse,5.64,4.64,1.97,lod);
    return penthouse+3.18
   }
   if(!lod){
    for(const x of [-1.61,1.09])for(const y of [-2.53,-.42])box(x,y,penthouse,.14,.14,1.49,cedar);
    for(let j=0;j<8;j++)box(-1.72+j*.42,-1.48,penthouse+1.45,.22,2.68,.12,'bc7846');
    box(-.35,-.77,penthouse,2.14,.6,.39,ivory)
   }else{
    for(const x of [-1.61,1.09])box(x,-.51,penthouse,.22,.22,1.49,cedar);
    box(-.36,-1.48,penthouse+1.45,3.21,2.68,.12,cedar)
   }
   return penthouse+1.57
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
   roof(m,city,-1.62,-.8,top+1.33,4.01,3.62,1.53,lod);
   if(city===1||city===2)Mini.hip(m,2.27,.33,right+.33,3.96,5.7,1.6,city===2?snow:tile,true,lod);
   if(city===5)Mini.palm(m,1.93,1.41,right+.33,3.06);
   return top+3.93
  }
  if(t===8){
   // Setbacks, roof gardens, glowing spires, copper trim and curved sail fins.
   let top=z;
   const caps=['40a393','7c3f2f','ca3c34','527fa3','cc8c4b','26b5af'];
   const widths=[[6.41,4.98,3.36],[6.87,5.29,3.49],[6.16,5.66,4.54],[6.74,4.27,2.64],[6.58,5.07,3.07],[6.63,5.32,3.61]][city];
   const heights=[[5.81,5.16,2.41],[4.68,4.25,3.81],[7.91,3.03,2.66],[4.48,6.32,2.48],[7.32,4.44,1.9],[6.72,4.86,2.04]][city];
   const shift=[.12,0,0,-.42,0,-.69][city];
   for(let i=0;i<3;i++){
    const w=widths[i],d=w*.88,h=heights[i],x=i*shift;
    top=wall(x,-.21,top,w,d,h,[4,3,1][i],i===2?caps[city]:mineral,i===2?brass:glass);
    for(const side of [-1,1]){
     const c=i===2?brass:stone;
     if(!lod||i===0){
      box(x+side*w*.26,d/2-.16,top-h,.35,.35,h+.34,c);
      box(x+w/2-.02,side*d*.31-.21,top-h,.26,.33,h+.34,c)
     }
    }
    top=crown(x,-.21,top,w,d,i===0?stone:brass);
    if(city===1)Mini.hip(m,x,-.21,top,w+1.24,d+1.2,i===2?1.51:1.12,tile,true,lod);
    if(city===2)box(x,-.21,top,w+.57,d+.57,.13,snow);
    if(city===0&&!lod&&i<2)for(let s of [-1,1])garden(s*(w/2-.34)+x,-.33,top,4)
   }
   if(city===2)Mini.hip(m,0,-.21,top,5.82,5.16,1.53,snow,true,lod);
   if(city===5){
    for(let y of [-1.6,1.06]){
     m.f(ivory,1,[-3.31,y,z],[-2.71,y,z],[-2.65,y,top+3.38],[-3.29,y,top+1.8]);
     m.f('70d6ce',.94,[-2.65,y,top+3.38],[1.04,y,top-.91],[-2.65,y,top-1.77])
    }
    return top+3.38
   }
   if(city!==1&&city!==2)for(let i=0;i<3;i++)box(shift*2,-.21,top+i*.49,2.37-i*.62,2.18-i*.61,.5,i%2?brass:stone);
   box(shift*2,-.21,top+1.36,.13,.13,1.8,brass);
   m.leaf(shift*2,-.21,top+2.88,.2,.45,'ec6947',lod?4:6);
   return top+3.33
  }
  if(city===3){
   // Pink observation spheres above the river, supported by splayed columns.
   for(let x of [-1.19,0,1.19]){
    box(x,-.26,z,.71,1.58,13.67,'f3dec0');
    box(x,.61,z,.39,.22,13.67,glass)
   }
   for(const s of [-1,1])for(const y of [-1.48,1.48]){
    const face=(k,g)=>[s*(3.29-1.9*k+g),y,z+4.6*k];
    m.f(ivory,.91,face(0,-.41),face(0,.41),face(1,.41),face(1,-.41))
   }
   function globe(base,r){
    const n=lod?9:18,row=(i,j)=>{
     const a=tau*i/n,b=PI*(j/6-.5);
     return [r*cos(a)*cos(b),-.22+r*sin(a)*cos(b),base+r*sin(b)*.91]
    };
    for(let i=0;i<n;i++)for(let k=0;k<6;k++){
     const tone=['984558','c45b64','6b4d6b','e4687c','ef8b8d','ffb57c'][k];
     m.f(tone,.94-.12*cos(tau*i/n)+.1*sin(tau*i/n),row(i,k),row(i+1,k),row(i+1,k+1),row(i,k+1));
     if(!lod&&k!==0&&k!==5)m.f(brass,.87,row(i,k),row(i+1,k),row(i+1,k+.089),row(i,k+.089))
    }
   }
   globe(z+4.55,3.87);
   globe(z+13.24,2.51);
   box(0,-.22,z+14.79,.76,.77,2.59,ivory);
   m.leaf(0,-.22,z+16.84,.92,1.52,'e06480',lod?6:12);
   box(0,-.22,z+18.06,.17,.21,1.87,brass);
   return z+19.93
  }
  // Twin towers share an observation bridge. Each city builds a different crown.
  for(let s of [-1,1]){
   const x=2.52*s,top=wall(x,-.31,z,2.71,4.74,10.8,6,s<0?glass:mineral,brass);
   box(x+s*1.27,2.1,z,.28,.19,11.45,stone);
   if(!lod)box(x-s*1.27,2.1,z,.28,.19,11.45,brass);
   crown(x,-.31,top,2.81,4.84,brass);
   if(!lod&&city!==4)garden(x,-.32,z+13.45,4)
  }
  wall(0,-.3,z+11.14,8.01,4.87,1.91,1,sky,ivory);
  const top=crown(0,-.3,z+13.05,8.14,5.09,brass);
  if(city===4){
   // Riveted double pinnacles with a brass arch.
   for(let s of [-1,1]){
    const x=2.52*s;
    for(let k=0;k<3;k++)box(x,-.29,top+1.19*k,2.82-k*.8,3.98-.87*k,1.24,k===1?brass:stone);
    box(x,-.29,top+3.42,.14,.14,1.97,brass);
    box(x,2.7,z,.41,.39,14.48,'a24f38')
   }
   for(let i=0,n=lod?8:18;i<n;i++){
    const edge=(i,r)=>[r*cos(PI*i/n),2.92,top-5+r*sin(PI*i/n)*1.37];
    m.f(brass,1,edge(i,2.57),edge(i+1,2.57),edge(i+1,2.06),edge(i,2.06))
   }
   return top+5.39
  }
  if(city===1||city===2){
   const c=city===2?snow:tile;
   Mini.hip(m,0,-.3,top,9.47,6.42,1.82,c,true,lod);
   if(city===1){
    box(0,-.3,top+1.22,4.91,3.36,1.87,brick);
    box(0,-.3,top+1.54,4.92,3.54,1.14,brass);
    Mini.hip(m,0,-.3,top+3.09,6.15,4.99,1.51,c,true,lod);
    Mini.hip(m,0,-.3,z+4.6,9.14,6.09,1.34,c,true,lod);
    return top+5.03
   }
   for(let s of [-1,1]){
    box(s*3.46,2.61,z,.53,.49,13.49,'c14136');
    m.leaf(s*2.63,2.76,top-2.54,.71,2.26,'ea412f',lod?5:9);
    box(s*2.63,2.76,top-3.03,.21,.22,3.19,brass)
   }
   return top+2.33
  }
  if(city===5){
   box(0,-.3,top,4.24,4.62,.16,'47ddd7');
   for(let i=0,n=lod?6:12;i<n;i++){
    const edge=(i,y)=>[-4.32+8.64*i/n,y,top+3.21-2.14*sin(PI*i/n)];
    m.f(ivory,1-.016*i,edge(i,2.33),edge(i,-2.93),edge(i+1,-2.93),edge(i+1,2.33));
    const a=edge(i,2.33),b=edge(i+1,2.33);
    m.f('20a19e',.97,a,b,[b[0],2.33,b[2]-.31],[a[0],2.33,a[2]-.31])
   }
   for(let s of [-1,1])box(4.24*s,-.31,top,.23,5.2,3.22,ivory);
   return top+3.22
  }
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
   // Pin eyes and a pair of peach cheeks.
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
