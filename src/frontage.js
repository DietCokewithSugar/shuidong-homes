// Shared, Z-up add-ons for a selected lot. The decoration is part of its
// pickable mesh and uses the same scale, rotation and depth test as the house.
const Frontage=(()=>{
 const colors=['bc5338','3988ac','32765a','79569f','da9055','287c87'];
 const pine='475c51',cream='ffefc4',amber='ffc051',dark='623f35',red='ef5738';
 function guest(m,x,y,shade){
  m.disk(x,y,.26,.41,.26,'887761',6);
  m.box(x,y,.29,.33,.29,.38,'414c59');
  m.box(x,y,.59,.53,.42,.57,shade);
  m.box(x,y,1.16,.48,.43,.43,'ffd19e');
  m.box(x,y,1.52,.53,.48,.2,dark);
  m.box(x+.31,y,.42,.27,.27,.43,amber)
 }
 function lantern(m,x,y,z){
  m.box(x,y,z,.24,.21,.34,amber);
  m.box(x,y,z+.28,.55,.51,.65,red);
  m.box(x,y,z+.46,.58,.54,.29,'ffad4d');
  m.box(x,y,z+.89,.29,.3,.29,dark)
 }
 function lodge(m,theme,stars,lod){
  const shade=colors[theme];
  m.box(3.91,4.26,.21,.21,.21,4.25,dark);
  m.box(3.24,4.26,4.32,1.71,.24,.16,amber);
  m.box(3.24,4.28,2.88,1.31,.23,1.34,shade);
  m.box(3.24,4.42,3.26,.81,.08,.47,cream);
  if(theme===2)for(const x of [2.84,3.64])m.box(x,4.3,4.04,.36,.28,.42,'2a3236');
  if(stars>=2)m.box(3.24,4.44,3.78,1.11,.09,.12,amber);
  if(stars>=4)m.box(3.24,4.44,2.98,1.11,.09,.12,amber);
  if(stars>=3){
   for(const x of [-2.24,1.58])m.box(x,4.28,.25,.13,.14,2.48,dark);
   if(lod)m.box(-.33,3.95,2.68,4.3,1.47,.29,shade);
   else for(let j=0;j<9;j++){
    const x=-2.46+j*.47,col=j%2?cream:shade;
    m.box(x,3.94,2.73,.47,1.48,.16,col);
    m.box(x,4.62,2.49,.47,.14,.35,col)
   }
   m.box(-3.61,4,.25,1.33,.92,.65,'b76b42');
   m.leaf(-3.61,4,.79,.79,1.24,'67a25d',5);
   m.box(-1.56,4.19,.24,.24,.24,.85,dark);
   m.box(-1.56,4.19,1.03,1.06,.78,.11,amber);
   if(!lod)m.box(-.67,4.12,.25,.54,.57,.54,cream)
  }
  if(stars>=5){
   m.box(-.3,4.59,2.41,3.9,.08,.12,'ffe878');
   for(const x of [-2.2,1.58])lantern(m,x,4.55,1.34);
   guest(m,.36,4.48,red);
   if(!lod)guest(m,2.45,4.38,'63c1d1')
  }
 }
 function skyline(m,i,site,lod){
  const levels=[2,3,4,5,7][i],glass=['73b5c2','f5cea0','69b6db','65c3bf','619aca'][i];
  const h=site?2:levels,roof=1.93*h+.57;
  m.box(-.7,-.87,.13,7.81,6.93,.44,cream);
  for(let j=0;j<h;j++){
   const w=6.27-(i===4?Math.floor(j/2)*.96:0),z=.57+j*1.93;
   m.box(-.7,-.87,z,w,4.7,1.64,site?'c79a6f':glass);
   m.box(-.7,-.87,z+1.64,w+.32,5,.29,cream);
   if(!lod)for(let k=-2;k<=2;k++)m.box(-.7+k*w*.19,1.52,z,.12,.1,1.67,pine)
  }
  if(site){
   m.box(-2.4,0,.3,.39,.39,8.1,amber);
   m.box(0,0,8.33,8,.34,.43,amber);
   m.box(3,0,5.01,.11,.1,3.52,dark);
   m.box(3,0,4.82,.74,.53,.39,red)
  }else if(i===4){
   m.box(-.7,-.87,roof,1.7,1.7,.8,'ffcf60');
   m.box(-.7,-.87,roof+.71,.17,.18,2.54,pine)
  }
  return site?8.8:roof+(i===4?3.25:0)
 }
 // The parcel and its miniature use one mesh. A small number of window bays
 // represents ownership ratios rather than spawning one model per apartment.
 function construction(m,top,lod){
  // A taller crane stands on the street side to keep its boom in frame.
  const z=top+3.55,y=top>7?3.3:-3.89,steel='536879';
  m.box(-3.35,y,.26,.6,.61,z,amber);
  m.box(-.23,y,z,8.95,.57,.52,amber);
  m.box(-4.14,y,z-.48,1.08,.91,.55,steel);
  m.box(-3.35,y,z+.51,.46,.49,1.44,amber);
  m.box(3.47,y,z-2.37,.1,.09,2.38,steel);
  m.box(3.47,y,z-2.71,1.29,.88,.46,red);
  for(const x of [-4.29,3.12])m.f(steel,1,[-3.35,y,z+1.9],[x,y,z+.52],[x+.22,y,z+.52],[-3.15,y,z+1.9]);
  m.box(-2.49,y,z-.62,1.06,.9,1.68,steel);
  m.box(-2.49,y+.48,z+.02,.88,.09,.81,'adf3fb');
  if(!lod)for(let i=0;i<6;i++)m.box(-1.35+.91*i,y+.3,z+.03,.35,.05,.46,cream);
  m.box(0,3.59,.32,7.3,.34,1.02,'cb613c');
  for(let k=-3;k<=3;k++)m.f(cream,1,[k-.4,3.78,.32],[k,3.78,.32],[k+.4,3.78,1.34],[k,3.78,1.34]);
  return z+1.95
 }
 function dormer(m,z,performers,lod){
  const slate='44546b';
  m.box(-.6,-.6,z,6.93,5.47,.22,slate);
  for(const s of [-1,1]){
   const y=-.6+s*2.74;
   m.f(slate,s===1?1.15:.91,[-4.07,y,z+.21],[2.87,y,z+.21],[2.36,-.6,z+1.66],[-3.56,-.6,z+1.66]);
   m.f(slate,.83,[2.87,y,z+.21],[2.87,-.6,z+.21],[2.36,-.6,z+1.66])
  }
  m.box(-.6,-.6,z+1.59,6.15,.33,.23,'ce7950');
  m.box(-2.82,-1.45,z+.5,.81,.74,1.57,dark);
  m.box(-2.82,-1.45,z+2.04,.99,.92,.24,cream);
  if(!lod)for(const x of [-2.35,1.12]){
   m.box(x,1.1,z+.34,1.07,1.5,.97,cream);
   m.box(x,1.89,z+.51,.71,.12,.68,performers?'44cdd7':amber);
   m.box(x,1.08,z+1.29,1.31,1.87,.18,slate)
  }
  return z+2.28
 }
 // Each roof has a different silhouette from the street's fixed three-quarter
 // angle: dormers, glazed studio, office penthouse, dining terrace, crown.
 function rooftop(m,i,z,leased,lod){
  if(!i)return dormer(m,z,leased,lod);
  const ink='344d63',gold='f8b345';
  if(i===1){
   m.box(-1.3,-1,z,4.6,3.5,1.25,leased?'43d2dc':'6c9eba');
   for(let k=-1;k<=1;k++){
    const x=-1.34+k*1.54;
    m.f(leased?'aceee2':'8eb9d0',1,[x-.73,.85,z+1.24],[x+.73,.85,z+1.24],[x+.73,-2.8,z+2.17],[x-.73,-2.8,z+2.17]);
    m.box(x-.74,-1,z,.11,3.67,1.26,cream)
   }
   m.f(ink,.78,[1,.81,z+1.21],[1,-2.8,z+1.21],[1,-2.8,z+2.17]);
   m.box(-1.3,-2.81,z,4.7,.21,2.17,cream);
   m.box(1.88,-.46,z,.6,3.1,.37,'aa6441');
   for(const y of [-1.5,.52])m.leaf(1.88,y,z+.35,.55,1.34,'628344',5);
   if(!lod)m.box(-1.3,.8,z+1.18,4.83,.21,.19,cream);
   return z+2.17
  }
  if(i===2){
   m.box(-1.55,-1.3,z,3.9,3.17,1.41,ink);
   m.box(-1.55,-1.3,z+1.38,4.26,3.52,.25,cream);
   for(const x of [-2.55,-1.82])m.box(x,-1.65,z+1.61,.16,.16,x<-2?2.19:1.21,ink);
   m.box(-2.55,-1.65,z+3.68,.25,.25,.33,red);
   for(const y of [-1.77,.28]){
    m.box(1.51,y,z,1.54,1.72,.62,'9fa7ad');
    m.disk(1.51,y,z+.63,.58,.58,ink,lod?5:9)
   }
   return z+4.01
  }
  if(i===3){
   for(const x of [-1.67,.57]){
    m.box(x,-.59,z,.15,.15,1.63,ink);
    if(!lod)m.disk(x,-.59,z+.61,.69,.69,'be7951');
    for(let k=0;k<8;k++){
     const edge=t=>[x+1.04*Math.cos(t),-.59+1.04*Math.sin(t),z+1.27];
     m.f(k%2?cream:red,1,[x,-.59,z+1.85],edge(k*Math.PI/4),edge((k+1)*Math.PI/4))
    }
   }
   return z+1.85
  }
  const light=leased?'e39dda':'ffdc78';
  for(let k=0;k<3;k++){
   const r=3.2-.79*k;
   m.box(-.6,-.6,z+.77*k,r,r,.59,k===1?light:ink);
   m.box(-.6,-.6,z+.77*k+.59,r+.21,r+.21,.18,gold)
  }
  m.box(-.6,-.6,z+2.31,.39,.39,1.39,ink);
  m.leaf(-.6,-.6,z+3.05,.48,1.08,light,6);
  return z+4.13
 }
 const buildings=[
  // Floors, wall, fascia, canopy.
  [3,'bf5c3a',cream,'bb3f39'],[4,'f5c791','ffefde','517c62'],[5,'36678b','94bad0','33465a'],
  [4,'44837f','ffda99','b73f46'],[6,'3e597e','f3b54b','4f597d']
 ];
 function development(m,i,tag,lod){
  const [phase,leased,sold,owned]=tag.slice(8),[levels,wall,trim,canopy]=buildings[i];
  const floors=phase===0?0:phase===1?Math.ceil(levels/2):levels;
  const roof=.48+floors*2,steel='3f555f';
  m.box(0,0,.04,9.95,9.95,.26,'c6a375');
  m.box(-.29,-.59,.29,8.6,6.95,.19,cream);
  if(phase<2){
   for(let j=0;j<=floors;j++){
    const z=.48+j*2;
    for(const x of [-3.71,-.6,2.51])for(const y of [-3,1.72])m.box(x,y,z,.3,.31,j===floors?.9:1.75,steel);
    if(j<floors)m.box(-.6,-.6,z+1.72,6.81,5.4,.28,'cf9165')
   }
   for(let j=0;j<3;j++)m.box(3.42,-.24,.48+j*.28,.8,3.12,.23,amber);
   return construction(m,roof,lod)
  }
  // White bays belong to the buyers. The continuous glazed band is a team
  // lease, ending automatically when the active reservation count returns to 0.
  const bays=5*(levels-1),upper=i===1||i===4;
  const first=leased?Math.max(1,Math.round(leased*bays/owned)):0;
  const buyers=sold?Math.max(first+1,Math.round((leased+sold)*bays/owned)):first;
  function lit(n){
   if(!owned)return '72a9b9';
   if(upper)n=bays-n-1;
   if(n<first)return '31ccdf';
   if(phase!==3)return '72a9b9';
   return n<buyers?'fff8dd':'ffb13f'
  }
  for(let j=0;j<floors;j++){
   const z=.48+j*2,taper=i===4?1-.15*Math.floor(j/2):i===3?1.18-j*.16:1;
   m.box(-.6,-.6,z,6.5*taper,5,1.73,wall);
   m.box(-.6,-.6,z+1.73,6.5*taper+.32,5.27,.27,trim);
   for(let k=0;k<3;k++){
    const x=-.6+(k-1)*2.04*taper,r=.75*taper;
    if(!lod){
     m.box(x,1.98,z+.14,1.75*taper,.2,1.43,steel);
     m.box(x,2.14,z+.19,1.8*taper,.4,.12,trim)
    }
    m.f(j?lit((j-1)*5+k):steel,.97,[x-r,2.09,z+.28],[x+r,2.09,z+.28],[x+r,2.09,z+1.44],[x-r,2.09,z+1.44])
   }
   for(let k=0;k<2;k++){
    const x=-.6+3.25*taper,y=-1.67+k*2.14;
    if(!lod)m.box(x+.06,y,z+.14,.15,1.73,1.43,steel);
    const u=x+.15;
    m.f(j?lit((j-1)*5+k+3):steel,.81,[u,y-.75,z+.28],[u,y+.75,z+.28],[u,y+.75,z+1.44],[u,y-.75,z+1.44])
   }
   if(i===1&&j){
    m.box(-.6,2.46,z,6.67,1.14,.23,cream);
    m.box(-.6,2.95,z+.62,6.67,.12,.15,dark);
    for(const x of [-3.81,2.62])m.box(x,2.95,z+.22,.15,.12,.42,dark);
    if(!lod)m.box(-2.73,2.79,z+.2,1.68,.45,.6,'77953a')
   }
  }
  if(phase===2)return construction(m,roof,lod);
  if(i===2)for(const x of [-3.65,-1.6,.4,2.45])m.box(x,2.15,.4,.24,.51,roof+.35,cream);
  if(i===4)for(const s of [-1,1])for(let k=0;k<3;k++)m.box(-.6+s*(3.12-k*.49),2.22,.43,.2,.41,3.95*(k+1),trim);
  m.box(-.6,2.73,.31,4.1,1.81,.18,cream);
  m.box(-.6,3.57,.31,4.6,.55,.1,'ae785a');
  m.box(-.6,2.17,.49,1.55,.21,1.62,'6aabae');
  const hue=leased?'178493':canopy;
  m.box(-.6,2.69,2.01,6.26,1.59,.39,hue);
  for(const x of [-3.35,2.15])m.box(x,3.2,.39,.21,.18,1.62,dark);
  if(!lod){
   if(!i||i===3)for(let k=-3;k<=3;k++)m.box(-.6+k*.9,2.7,2.03,.37,1.6,.4,cream);
   m.box(-.6,2.28,.49,.09,.1,1.62,cream)
  }
  if(leased&&!i){
   // Musical note on the canopy, road cases stacked at the entrance.
   m.box(-.6,3.41,1.95,1.8,.3,1.55,hue);
   m.box(-.6,3.61,2.38,.18,.16,.86,cream);
   m.box(-.8,3.61,2.19,.6,.16,.36,cream);
   m.box(-.41,3.61,3.05,.49,.16,.21,cream);
   m.box(1.04,3.74,.41,1.12,.72,.78,steel);
   m.box(1.04,3.74,1.2,.85,.63,.41,amber)
  }else if(leased)guest(m,.74,3.93,red);
  if(sold){
   // Moving truck at the curb makes a sale visible without relying on hue.
   m.box(4.11,-2.59,.53,1.29,1.86,1.5,cream);
   m.box(4.11,-1.22,.52,1.28,.83,.99,red);
   m.box(4.11,-1.15,.99,1.3,.77,.43,steel);
   if(!lod){
    m.box(4.77,-2.56,1.39,.05,1.81,.21,red);
    for(const y of [-3.22,-1.2])m.box(4.54,y,.29,.53,.52,.54,steel)
   }
  }
  m.box(3.55,2.31,.3,1.25,1.31,.67,'a55c37');
  m.leaf(3.55,2.31,.75,.95,2.21,'78a24e',lod?4:7);
  return rooftop(m,i,roof,leased,lod)
 }
 // A market cart becomes a timber guesthouse with the original food counter
 // retained at street level. The six themes carry their own roof ornament.
 function courtyard(m,t,theme,stars,lod,level){
  const wood='93522e',slate='465161',wall=['f8d199','fff0da','f6f4dc','b7bcdb','ffe5c4','f6dcae'][theme];
  const hue=colors[theme],lit=stars===5||level?'ffca69':'7bbcbe';
  m.box(0,0,0,9.94,9.94,.32,'d8b681');
  m.box(-.45,-.78,.32,7.42,6.54,.28,'bd8055');
  m.box(-.45,-1.22,.6,6.95,5.6,6.31,wall);
  m.box(-.44,-1.19,3.57,7.31,6.39,.32,wood);
  m.box(-.91,1.68,1.13,4.95,.12,2.07,wood);
  m.box(-1.2,1.8,1.34,4.01,.12,1.63,'523730');
  m.box(-1.2,1.95,.6,4.46,.7,1.12,'c45531');
  m.box(-1.2,2,1.69,4.61,.87,.14,cream);
  m.box(2.21,1.63,.6,1.17,.17,2.51,wood);
  m.box(2.2,1.75,1.45,.72,.12,1.28,lit);
  for(let j=0;j<9;j++)m.box(-3.44+j*.75,2,3.04,.75,1.5,.28,j%2?cream:['d84223','d9742c','50976d'][t]);
  for(let j=0;j<3;j++){
   const x=-2.62+j*2.14,y=-2.92+j*1.75;
   m.box(x,1.63,4.3,1.71,.19,2.09,wood);
   m.box(x,1.76,4.46,1.39,.11,1.81,lit);
   m.box(3.1,y,4.35,.16,1.41,2.02,lit);
   if(!lod){
    m.box(x,1.88,4.46,.09,.09,1.81,wood);
    m.box(x,1.88,5.58,1.42,.09,.11,wood);
    m.box(3.23,y,1.25,.1,1.27,1.67,lit)
   }
  }
  m.box(-.45,2.18,4.56,6.96,.13,.13,hue);
  for(let j=0;j<7;j++)m.box(-3.82+j*1.12,2.18,3.9,.11,.12,.69,wood);
  m.box(-.45,-1.23,6.78,7.61,6.73,.35,slate);
  for(const side of [-1,1]){
   const y=-1.23+side*3.42;
   m.f(hue,side>0?1:.78,[-4.4,y,7],[3.48,y,7],[2.38,-1.23,8.66],[-3.29,-1.23,8.66]);
   m.f(hue,.84,[3.48,y,7],[3.48,-1.23,7],[2.38,-1.23,8.66]);
  }
  m.box(-.45,-1.23,8.55,6.22,.36,.34,slate);
  if(theme===2){
   for(const i of [-1,1])m.leaf(-.45+1.02*i,-.45,9.2,.56,1.15,'25303a',7);
   m.leaf(-.45,-.25,7.94,1.54,2.44,'fffcf1',10);
   for(const i of [-1,1])m.leaf(-.45+.63*i,.93,8.75,.39,.69,'25303a',7);
   m.box(-.45,1.16,8.72,.29,.25,.2,'25303a')
  }else if(theme===5){
   for(let j=-2;j<=2;j++)m.box(-.45+j*.61,1.56,7.41,.39,.36,j%2?.82:1.42,amber)
  }else if(theme===0||theme===3){
   for(const x of [-2.97,2.07])lantern(m,x,2.19,5.85)
  }else m.box(-.5,.4,7.87,2.85,1.34,.25,theme===1?'9ee9ec':amber);
  if(!lod){
   m.box(-.94,2,1.83,2.44,.58,.18,cream);
   for(let j=0;j<5;j++)m.leaf(-2.28+j*.55,2,1.98,.22,.39,j%2?red:'9eb94b',5);
   for(const x of [-2.97,2.07])m.box(x,2.02,3.9,.96,.38,.4,'82aa58')
  }
  return theme===2?10.47:8.93
 }
 // Only the two elevations facing the fixed camera need opaque panels.
 function facade(m){
  const front=Object.create(m);
  front.box=(x,y,z,w,d,h,color)=>{
   const l=x-w/2,r=x+w/2,b=y-d/2,f=y+d/2,top=z+h;
   const u=m.A*.63+m.B*.78>0?r:l,v=m.A*.78-m.B*.63>0?f:b;
   m.f(color,1.04,[l,b,top],[r,b,top],[r,f,top],[l,f,top]);
   if(h>0){
    m.f(color,.97,[l,v,z],[r,v,z],[r,v,top],[l,v,top]);
    m.f(color,.81,[u,b,z],[u,f,z],[u,f,top],[u,b,top])
   }
  };
  return front
 }
 // Street-level project additions keep the base store selectable.
 function studio(m,h,k,state,lod){
  const wood='a25537',aqua='60acc1',flower='d94e66';
  if(k===0){
   for(const x of [-3,1.6])m.box(x,4.25,.22,.32,.3,3,wood);
   m.box(-.7,4.24,3.15,5.43,1.18,.27,wood);
   for(const x of [-2.5,-1.3,-.1,1.1])m.box(x,4.25,3.42,.22,1.45,.26,amber);
   m.box(-1.8,4,.24,1.6,1,.81,wood);
   m.leaf(-1.95,4,1,.81,1.22,'75a253',5);
   if(!lod)lantern(m,1.12,4.39,2)
  }else if(k===1){
   const z=Math.max(2,h-.42);
   m.box(-.15,.4,z,4.9,4.7,.4,pine);
   for(const x of [-1.27,.97]){
    m.box(x,.4,z+.4,2.06,4.43,.55,aqua);
    m.box(x,-.35,z+.96,2.06,.18,.05,cream);
    m.box(x,1.19,z+.96,2.06,.18,.05,cream)
   }
   m.box(-.15,4.1,2.45,5,1.32,.24,cream);
   m.box(-.15,4.77,2.15,5,.14,.41,aqua);
   h=z+1.03
  }else if(k===2){
   m.box(-.35,4,.21,5.32,.41,2.97,cream);
   for(const [i,col] of [flower,aqua,amber].entries()){
    m.box(i*1.62-2,4.26,.65,1.37,.18,2.1,wood);
    m.box(i*1.62-2,4.38,.8,1.1,.15,1.8,col);
    m.box(i*1.62-2,4.49,1.35,.55,.06,.69,cream)
   }
   m.box(-.35,4.22,3.21,5.59,1,.37,flower)
  }else{
   m.box(-2,4.3,.25,.25,.22,2.87,wood);
   m.box(-2,4.36,1.56,2.22,.2,1.38,cream);
   m.box(-2,4.51,1.88,1.72,.12,.73,flower)
  }
  if(state===1)for(const x of [-2.25,1.75])lantern(m,x,4.59,1.58);
  if(state===2||state===3)guest(m,2.62,4.27,state===2?'486979':flower);
  return Math.max(4,h)
 }
 function build(mesh,t,c,lod,level,tag){
  const m=facade(mesh);
  const [theme,stars,festival,badge,route,tower,site,neighbor=-1]=tag;
  const plan=site>=0?site:tower;
  let h;
  if(plan>=0)h=c===4&&tag.length===12?development(m,plan,tag,lod):skyline(m,plan,site>=0,lod);
  else h=stars&&c===1&&t<3?courtyard(m,t,theme,stars,lod,level):Atlas.build(mesh,t,c,lod,level);
  if(c===3&&tag.length>8)h=studio(m,h,tag[8],tag[9],lod);
  if(stars){lodge(m,theme,stars,lod);h=Math.max(4.5,h)}
  if(neighbor>=0){
   const shade=['448b82','be6046','507caf'][neighbor];
   // Porch curtain, letter box and a tenant arriving with their belongings.
   m.box(-2.35,4.19,.22,.19,.21,3.43,dark);
   m.box(-1.36,4.19,3.51,2.38,.24,.15,amber);
   for(const x of [-1.96,-1.26,-.56])m.box(x,4.2,2.35,.63,.18,1.18,shade);
   m.box(-2.35,4.28,1,.94,.54,.83,shade);
   m.box(-2.35,4.57,1.52,.72,.07,.12,cream);
   if(!lod)guest(m,.78,4.18,shade)
  }
  if(festival){
   m.box(4.47,-2,.19,.15,.17,3.65,dark);
   m.box(4.47,-1.51,3.8,.18,1.09,.14,dark);
   lantern(m,4.47,-1.1,2.64)
  }
  if(route>=0){
   m.box(4.4,1,.24,.28,2.82,.86,route?'669bb3':'ec8951');
   for(let i=0;i<3;i++)if(!lod||i===1)m.leaf(4.4,i,1,.48,route?1.62:.73,route?'519966':'ed9657',4)
  }
  if(badge){
   const hue=['dc6045','209477','985c47','a95991','4c82ae'][c];
   m.box(-4,2,.25,.42,.42,6.26,hue);
   m.box(-4,2,6.4,1.35,1.28,.45,amber);
   for(const x of [-4.5,-4,-3.5])m.box(x,2,6.78,.31,.83,x===-4?1.02:.68,amber);
   h=Math.max(h,7.8)
  }
  return h
 }
 function tags(street,types){
  if(!street)return [];
  const queues=Array.from({length:10},()=>[]);
  for(const [t,theme,stars] of street.inns)queues[t<10?t:0].push([theme,stars]);
  const homes=Array.from({length:10},()=>[]);
  street.locals?.forEach((t,i)=>{if(t>=0)homes[t<10?t:0].push(i)});
  const trades=street.trades?.slice();
  return types.map((t,i)=>{
   const [theme,stars]=queues[t].shift()||[0,0];
   const neighbor=stars?undefined:homes[t].shift();
   const trade=stars?null:trades?.shift();
   if(!trade&&neighbor===undefined&&!stars&&!street.festival&&(i||!street.landmark&&street.route<0&&street.tower<0&&street.site<0))return null;
   const tag=[theme,stars,+street.festival,+(!i&&street.landmark),i?-1:street.route,i?-1:street.tower,i?-1:street.site];
   if(neighbor!==undefined)tag.push(neighbor);
   if(trade)tag.push(-1,...trade);
   if(!i&&street.development&&(street.site>=0||street.tower>=0))tag.push(-1,...street.development);
   return tag
  })
 }
 return {build,tags}
})();
