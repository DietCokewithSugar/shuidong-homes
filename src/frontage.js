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
  let h=tower>=0||site>=0?skyline(m,site>=0?site:tower,site>=0,lod):stars&&c===1&&t<3?courtyard(m,t,theme,stars,lod,level):Atlas.build(mesh,t,c,lod,level);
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
   return tag
  })
 }
 return {build,tags}
})();
