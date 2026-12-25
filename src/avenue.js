// Fixed projection. A parcel is a visual sample, never the authority on how many
// houses a player owns. Scenery, traffic and rent pulses have no game-time effects.
const Avenue=(()=>{
 const {sin,cos,min,max,floor,round,PI,sqrt}=Math;
 const yaw=.68,pitch=.738,C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
 const project=(x,y,z=0)=>[x*C-y*S,(x*S+y*C)*Q-z*P];
 const palettes=[
  ['bdd980','e5a282','53beba','448667','91b458','ffd154','b64030'],
  ['b1d383','cc9f7e','5dbca6','3c926b','96ba4c','f3a4a0','28795b'],
  ['d9cd90','ac9c8e','63b8be','5b9369','97b95c','f5b33d','aa3c2f'],
  ['afd48c','a99c98','5cacbd','4e967a','8ab25b','e6918c','ce6556'],
  ['b1cd8a','8b9291','489db0','498160','8aaf53','e99346','b05436'],
  ['f4d48d','d69869','31c7c3','268967','afd353','feb349','ef7144']
 ];
 const cream='fff1cd',ink='425763',wood='a4603f',gold='fdbd37',blue='477885',white='fff8db';
 const roads=[-51,-21,9,39,69],streets=[-46,9,39],riverY=-14;
 const total=counts=>counts.reduce((n,k)=>n+k,0);
 // At most 36 lots, centred on the riverside crossroads. The nearest lots
 // correspond to the first purchases, the farther rings arrive with the zoom.
 const sites=(()=>{
  const lots=[];
  for(const x of [-42,-30,-12,0,18,30,48,60])for(const y of [-55,-37,-25,0,18,30,48,60]){
   if(x===-12&&y===0||x===0&&y===18)continue;
   const [u,v]=project(x,y);
   lots.push({x,y,d:max(Math.abs(u),Math.abs(v)*1.35)+Math.hypot(u,v)*.22})
  }
  return lots.sort((a,b)=>a.d-b.d).slice(0,36)
 })();
 function samples(counts,prior){
  const cap=min(total(counts),sites.length);
  const types=prior.slice(0,cap),shown=Array(10).fill(0);
  for(const t of types)shown[t]++;
  if(shown.some((v,t)=>v>counts[t]))return samples(counts,[]);
  // Every unlocked type gets a visible example on the inner ring.
  for(let t=0;t<counts.length;t++)if(counts[t]&&!shown[t]){
   const i=types.findIndex((v,j)=>j>0&&shown[v]>1);
   if(i<0)types.push(t);
   else{shown[types[i]]--;types[i]=t}
   shown[t]++
  }
  // Keep established lots stable. Once full, thin out overrepresented types
  // only when the new mix would shift at least two lots, avoiding oscillation.
  if(cap===sites.length){
   const weight=counts.map(Math.sqrt),sum=total(weight);
   const excess=weight.map((w,t)=>shown[t]-cap*w/sum);
   for(let j=types.length-1;j>0;j--){
    const v=types[j],least=excess.indexOf(min(...excess));
    if(shown[v]<=1||shown[least]>=counts[least]||excess[v]<1.25||excess[least]>-1.25)continue;
    shown[v]--;shown[least]++;excess[v]--;excess[least]++;types[j]=least
   }
  }
  while(types.length<cap){
   let t=0,best=-1;
   for(let i=0;i<counts.length;i++)if(counts[i]>shown[i]){
    const score=sqrt(counts[i])/(shown[i]+.5);
    if(score>best){t=i;best=score}
   }
   shown[t]++;types.push(t)
  }
  return types
 }
 function parasol(m,x,y,c){
  m.disk(x+.3,y-.22,.045,1.3,1.02,'bf9c67');
  m.box(x,y,0,.12,.12,1.84,wood);
  for(let i=0;i<10;i++){
   const edge=n=>[x+cos(n*.2*PI)*1.18,y+sin(n*.2*PI)*1.18,1.61];
   m.f(i%2?c:white,1,[x,y,2.14],edge(i),edge(i+1))
  }
 }
 function kiosk(m,x,y,c,angle){
  m.locate(x,y,.08,1,angle);
  const b=m.box.bind(m);
  b(0,0,0,5.65,3.87,2.5,'f5c07c');b(0,1.94,1,4.95,.15,1.4,'465455');
  b(0,2.2,.94,5.17,.6,.15,wood);b(0,0,2.51,5.96,4.24,.29,c);
  b(0,-.22,2.8,5.34,3.47,.31,cream);b(0,-.15,3.13,5.07,3.03,0,'cf8957');
  for(let i=-3;i<=3;i++){
   const tone=i%2?white:c,r=(i-.5)*.83,l=r+.83;
   m.f(tone,1,[r,1.77,2.8],[l,1.77,2.8],[l,3.17,2.2],[r,3.17,2.2]);
   b((l+r)/2,3.17,1.92,.83,.1,.28,tone)
  }
  for(const s of [-1,1]){
   b(2.5*s,2.94,0,.1,.12,2.35,wood);
   b(2.84*s,0,.71,.09,2.36,1.22,blue);b(2.84*s,0,1.93,.21,2.59,.14,cream)
  }
  b(0,0,3.15,1.11,.48,1,ink);b(0,0,4.15,1.45,.74,.18,c);
  m.locate(0,0)
 }
 function landmark(m,city){
  const b=m.box.bind(m),c=palettes[city][6];
  m.locate(-11.7,0,.05,1);
  m.disk(.92,-.79,.02,5.41,4.1,'96b670');
  if(city<3){
   const stone=city===2?'a14130':wood,roof=city===2?'e39635':city===1?'315d59':'496776';
   b(0,0,.05,7.31,6.06,.54,'cba781');b(0,0,.59,7.25,5.98,.27,cream);
   const h=city===0?3:2;
   for(let i=0;i<h;i++){
    const z=.85+i*2.84,w=(h===3?4.74:6.48)-i*.76;
    b(0,0,z,w-.31,w*.7,2.11,stone);
    for(const a of [-1,1]){
     b(0,w*.35*a,z+.33,w-.74,.09,1.62,ink);b((w-.31)*.5*a,0,z+.35,.09,w*.57,1.55,ink);
     for(let j=-1;j<2;j++){b(j*w*.21,a*w*.38,z+.32,.13,.26,1.71,cream);b(a*w*.48,j*w*.16,z+.31,.15,.13,1.68,cream)}
     for(const k of [-1,1]){
      b(a*w*.52,k*w*.41,z,.25,.24,2.16,c);b(a*w*.52,k*w*.41,z+1.79,.44,.49,.22,gold)
     }
    }
    b(0,0,z+1.89,w+1.2,w*.87+.72,.22,stone);
    Mini.hip(m,0,0,z+2.09,w+1.88,w*.92+1.64,1.54,roof,true,true)
   }
   b(0,0,h*2.84+1.57,.25,.25,1,gold);
   for(const i of [-1,1]){b(i*3.23,2.6,.1,.17,.17,2.9,wood);m.leaf(i*3.23,2.6,2,.49,1.11,'ec5433')}
   for(let i=0;i<3;i++)b(0,3.18+i*.4,0,2.35,.53,.73-i*.22,'ebc994')
  }else if(city===3){
   b(0,0,.04,5.4,4.52,1.21,cream);
   for(let i=-1;i<2;i++)b(i*.67,0,1.24,.53,.5,9.46,ink);
   for(let z of [3,8]){const r=z===3?2.4:1.64;m.leaf(0,0,z-r*.52,r,r*2,'dc6571',14);m.disk(0,0,z+r*.51,r*1.1,r*1.1,'6d8688',15)}
   b(0,0,9.55,.35,.29,3.35,white);b(0,0,12.88,.13,.13,1.25,c)
  }else if(city===4){
   for(let i=0;i<3;i++){
    const z=i===0?0:i===1?5:9,w=6.2-i*1.51,h=i===0?5:4;
    b(0,0,z,w,w*.75,h,'ce936f');
    for(let j=-1;j<=1;j++){
     b(j*w*.29,w*.375,z+.3,w*.19,.15,h-.52,ink);
     b(w*.5,j*w*.225,z+.3,.13,w*.12,h-.52,ink)
    }
    b(0,0,z+h-.17,w+.36,w*.75+.38,.34,cream)
   }
   for(let i=0;i<4;i++)b(0,0,13+i*.42,2.53-i*.51,2.16-i*.42,.42,i%2?gold:blue);
   b(0,0,14.67,.19,.19,2.22,ink)
  }else{
   b(0,.8,.04,7.5,5.81,.22,'ac6e43');b(0,0,.26,5.43,3.9,2.97,wood);
   b(0,1.94,.27,4.59,.11,2.57,blue);Mini.hip(m,0,0,3.11,7.33,5.7,2.39,'d69850',false,true);
   Mini.palm(m,-3.6,3.45,.06,5.9);Mini.palm(m,3.4,-1.45,.06,6.27)
  }
  m.locate(0,0)
 }
 function bridge(m,x,city){
  m.locate(x,riverY,0);
  const rail=city===0||city===1?'bf422b':city===2?'b0926f':city===5?'a76e3e':'436372';
  const b=m.box.bind(m);
  b(0,0,-.45,6.4,13,.47,city===5?'b7753d':'b18b6b');
  for(const side of [-1,1]){
   b(2.63*side,0,.1,1,13,.16,cream);
   b(3*side,0,.73,.16,13,.15,rail);
   for(let j=-3;j<=3;j++){
    const edge=Math.abs(j)===3;
    b(3*side,j*2,.2,.24,.23,edge?1.28:.72,rail);
    if(edge)b(3*side,j*2,1.48,.41,.42,.26,gold)
   }
   for(const k of [-1,1])b(2.63*side,3.1*k,-1.14,.58,.77,.95,'785441')
  }
  m.locate(0,0)
 }
 // Personalised street furniture on shared lot coordinates. All heights are
 // world units, so moving cars and boats also pass behind the buildings.
 function ground(city,ring){
  const m=new Mini.Mesh(),b=m.box.bind(m),isle=city===5;
  const [turf,road,water,green,light,hot,trim]=palettes[city];
  const ext=ring?121:62;
  b(0,0,-1.4,ext*3,ext*3,0,water);
  const strips=isle?[[-44,-20],[-8,38]]:[[-ext,-20],[-8,ext]];
  const along=isle?47:ext;
  for(const [top,bot] of strips){
   b(0,(top+bot)*.5,-1.36,along*2,bot-top,1.32,isle?'e4b27d':'bd996d');
   b(0,(top+bot)*.5,-.04,along*2,bot-top,.04,turf)
  }
  // Two pale embankments, dry promenade and bright turquoise water edge.
  for(const side of [-1,1]){
   const y=riverY+side*6;
   b(0,y-side*.61,-1.37,along*2,1.33,0,'7ed6c5');
   b(0,y+side*.49,.01,along*2,1.12,.05,isle?'ffdf9e':'f2d2a4');
   if(!isle)b(0,y,-.3,along*2,.41,.51,'fae2b8');
   for(let i=-floor(along/3);i<=floor(along/3);i++){
    if(Math.abs(3*i-9)%30<4)continue;
    if((i+50)%3===0&&!isle)b(3*i,y,.19,.27,.3,.45,wood);
    const d=sin(i*3.7)*1.8;
    b(i*3+d,y-side*1.94,-1.35,.87,.14,0,'a5f0dd')
   }
  }
  // Two traffic lanes with dotted centre lines.
  for(const [i,dirs] of [roads,streets].entries())for(const j of dirs){
   if(Math.abs(j)>along-.4||isle&&i===1&&j!==9)continue;
   const start=i?-along:isle?-44:-ext,end=i?along:isle?38:ext;
   const stripe=(v,w,d,z,h,c)=>i?b(v,j,z,d,w,h,c):b(j,v,z,w,d,h,c);
   if(!i)bridge(m,j,city);
   stripe((start+end)/2,6.1,end-start,.025,.04,isle?'efc789':'f9dfb6');
   stripe((start+end)/2,4.84,end-start,.066,.035,road);
   for(let n=start+1;n<end;n+=2.34)if(!(i?roads:streets).some(v=>Math.abs(v-n)<3))stripe(n,.099,1.13,.105,0,cream)
  }
  const lamp=(x,y)=>{
   b(x,y,.04,.11,.11,2.32,ink);b(x,y,.06,.32,.32,.39,ink);
   b(x,y,2.36,.42,.42,.51,'ffdf88');b(x,y,2.87,.56,.56,.16,ink)
  };
  for(const a of roads)for(const d of streets){
   if(Math.abs(a)>along||Math.abs(d)>along||isle&&d!==9)continue;
   for(const k of [-1,1]){
    lamp(a+3.4*k,d-3.4);
    if(!isle)for(let j=-3;j<4;j++){
     b(a+j*.57,d+k*3.03,.11,.31,1.09,0,white);
     b(a+k*3.03,d+j*.57,.11,1.09,.31,0,white)
    }
   }
  }
  if(ring&&isle){
   for(let i=1;i<=140;i++){
    const x=sin(i*38.83)*84,y=cos(i*43.98)*89;
    if(Math.abs(x)>49||y>39||y< -45)b(x,y,-1.37,2.42,.24,0,'8ae4da')
   }
   for(const [x,y] of [[-63,0],[-44,51],[-47,-58],[51,-43],[49,44],[16,-65],[-18,73]]){
    m.disk(x,y,-1.36,10.8,9.12,'72e1d1',15);m.disk(x,y,-1.29,7.27,6.72,'f9df93',13);
    Mini.palm(m,x,y,-1.25,6);Mini.palm(m,x+1.86,y+1,-1.24,4.2)
   }
  }else if(ring){
   // Small woods and ponds, using a distant, eight-triangle canopy.
   for(const x of [-74,-62,-42,-30,-12,0,18,30,48,60,78])for(const y of [-67,-55,-37,-25,0,18,30,48,60,78]){
    if(x*x+y*y>8100||x*x+y*y<450||sites.some(p=>p.x===x&&p.y===y))continue;
    const a=sin(x+y*.83);
    if(a>.56){
     m.disk(x,y,.026,4.82,3.36,'a5c074');
     m.disk(x,y,.033,4.04,2.92,'74ccc4')
    }
    for(let j=0;j<5;j++){
     const A=j*1.2566+x+y,r=1.2+.91*sin(y*x+j*.93)**2;
     const u=x+3.93*cos(A),v=y+3.87*sin(A);
     const c=j===1&&a<-.65?hot:j%2?light:green;
     m.disk(u+.86,v-.51,.034,1.31*r,.95*r,'94ae6c',5);
     const q=k=>[u+cos(k*PI*.5)*r,v+sin(k*PI*.5)*r,r];
     for(let k=0;k<4;k++){
      m.f(c,.68,[u,v,.047],q(k),q(k+1));
      m.f(c,.97+.19*sin(k),[u,v,3.2*r],q(k),q(k+1))
     }
    }
   }
  }
  function tree(x,y,r,i){
   const c=[green,light,green,hot][(i%4+4)%4];
   m.disk(x+.41*r,y-.47*r,.047,1.32*r,.99*r,isle?'d7a971':'92ae6f',7);
   if(isle)Mini.palm(m,x,y,.06,r*3.9,.39);
   else Mini.tree(m,x,y,.06,r,c,!ring)
  }
  // Small public quarter and footpath frame the starting development.
  b(-11.68,1,.01,10.9,8.54,.03,isle?'ffdf9e':'e9bf8c');
  landmark(m,city);
  b(-.66,16.4,.01,10.8,8.43,.03,'eac388');
  kiosk(m,.3,16.82,isle?'328b89':'db6040',-PI/2);
  parasol(m,-3.34,13.99,trim);parasol(m,-2.72,18.81,'e59335');
  for(const x of [-3.6,-1.86]){
   b(x,15.58,.04,.57,.68,.56,wood);
   b(x,15.58,.6,.56,.67,.12,cream)
  }
  for(const a of [-21,9,39]){
   for(let i=0;i<5;i++){
    const x=a+i*4.95+5;
    if(x>along-2||x<-along+2)continue;
    if(i!==4)tree(x,-6.4,.98+sin(x*.8)*.35,i);
    if(i%2===0)tree(x,-21.1,.78+cos(x*4)*.25,i+1)
   }
  }
  for(let i=0;i<14;i++){
   const x=-6.05-i*.82;
   b(x,5.6,.01,.84,.6,0,'f8e0b5');
   if(i%2===0)m.leaf(x,4.98,.05,.46,.7,i%4?light:green);
   if(i%3===0)b(x,4.96,.7,.31,.31,.33,i%2?white:hot)
  }
  for(const [x,y,k,i] of [[-6.04,1.5,1.25,0],[-16.3,3.1,1.88,1],[-16.47,-1,1.34,3],[5.01,15.4,1.3,1],[-5.09,18.2,1.28,0],[-4.78,20.22,1.3,1],[3.71,21.1,1.15,3],[-2,21.72,.72,2]])tree(x,y,k,i);
  return m.seal()
 }
 function meadow(m,city,x,y,i){
  const isle=city===5;
  if(isle&&(Math.abs(x)>45||y>38||y<-43))return;
  const [, , ,pine,leaf,warm]=palettes[city],a=Math.sin(i*70);
  const trees=3+i%4;
  for(let j=0;j<trees;j++){
   const A=48*i+PI*j*2/trees,r=1.05+sin(A*14)*.52;
   const u=x+cos(A)*3.45,v=y+sin(A)*3.37;
   m.disk(u+.58,v-.33,.054,r*1.34,r,'92ae6e',6);
   if(isle)Mini.palm(m,u,v,.066,r*4.22);
   else Mini.tree(m,u,v,.061,r,j%6===4?warm:j%2?pine:leaf,false)
  }
  if(i%4===2&&!isle){
   m.box(x,y,.05,4.53,3.54,.18,'ffe0b5');
   m.disk(x,y,.26,1.89,1.46,'75d6cc',10);
   m.box(x,y,.27,.54,.54,1.05,'fff0c9');m.leaf(x,y,1.3,.51,.88,'a3eff0')
  }else if(isle)parasol(m,x,y,'da7151');
  else for(let j=0;j<4;j++){
   const u=x+2*sin(i*j)+a,v=y+2*cos(i+j);
   m.leaf(u,v,.16,.69,.92,j%2?pine:leaf,5);
   m.box(u,v,.98,.38,.37,.27,j%2?warm:white)
  }
 }
 // Reuse model geometry for duplicate purchases and prebuilt green lots.
 const parcels=new Map(),parks=new Map();
 function parcel(t,city,lod,dim){
  const id=t+(lod?10:0)+(dim?20:0);
  if(!parcels.has(id)){
   const m=new Mini.Mesh(),k=t===9?.85:1;
   m.locate(0,0,.073,k);const h=Atlas.build(m,t,city,lod);
   if(dim)for(const a of [-1,1])for(let i=-5;i<=5;i++){
    m.box(i*.93,a*5.16,.06,.67,.19,.04,white);
    m.box(a*5.16,i*.93,.06,.19,.67,.04,white)
   }
   parcels.set(id,{h:h*k,mesh:m.seal()})
  }
  return parcels.get(id)
 }
 function offset(target,index,mesh,x,y){
  target.set(mesh,index);
  if(x||y)for(let j=index;j<index+mesh.length;j+=6){
   target[j]+=x;target[j+1]+=y
  }
 }
 function combine(a,b){
  const data=new Float32Array(a.length+b.length);data.set(a);data.set(b,a.length);return data
 }
 function blocks(city,types,arriving,base){
  const m=new Mini.Mesh(),pins=[],parts=[];
  let fresh,size=base.length;
  for(let i=0;i<sites.length;i++){
   const {x,y}=sites[i],t=types[i];
   if((x*x+y*y)>1350&&types.length<8)continue;
   if(i>0&&t==null){
    if(!parks.has(i)){
     const park=new Mini.Mesh();meadow(park,city,x,y,i);parks.set(i,park.seal())
    }
    const mesh=parks.get(i);
    parts.push({mesh,x:0,y:0});size+=mesh.length;continue
   }
   if(city===5&&(x>42||y>38||y<-44)){
    // A deck, railing posts and a path to shore for each occupied water lot.
    const c='b7784a';
    m.box(x,y,-.34,11.3,11.3,.38,'e1a969');
    for(const a of [-1,1])for(const k of [-1,1])
     m.box(x+a*5.32,y+k*5.32,-1.39,.32,.32,1.92,c);
    if(x>42)m.box((44+x)/2,y,-.28,x-44,2.1,.31,c);
    if(y>38||y<-44){
     const shore=y>38?36:-42;
     m.box(x,(shore+y)/2,-.28,2.1,Math.abs(shore-y),.31,c)
    }
   }
   m.box(x+.26,y-.24,.05,10.26,10.21,0,city===5?'d7a569':'93ac6d');
   const {h,mesh}=parcel(t||0,city,types.length>5,i===0&&t==null);
   pins.push({t:t||0,x,y,h});
   if(i===arriving){
    fresh=new Float32Array(mesh.length);offset(fresh,0,mesh,x,y)
   }else{parts.push({mesh,x,y});size+=mesh.length}
  }
  const land=m.seal(),solid=new Float32Array(size+land.length);
  solid.set(base);solid.set(land,base.length);
  let index=base.length+land.length;
  for(const {mesh,x,y} of parts){offset(solid,index,mesh,x,y);index+=mesh.length}
  return {solid,fresh,pins}
 }
 function traffic(city,wide,t){
  const m=new Mini.Mesh(),b=m.box.bind(m);
  const colors=['f9be33','dd5539','fffaec','4a99a1','f99359'];
  // Offset the phases at each junction so that the cars don't pile up.
  const reach=city===5?37:wide?84:47;
  for(let j=0;j<(wide?6:2);j++){
   const axis=j%2,at=[9,9,-21,39,39,-46][j];
   if(city===5&&axis&&j>1)continue;
   for(const sign of [1,-1])for(let i=0;i<(wide?4:2);i++){
    const n=wide?4:2;
    const pos=((i+.39+.23*j)*2*reach/n+4.77*t+sign*5.4)%(2*reach)-reach;
    const lane=at+(axis?1:-1)*sign*1.14,s=pos*sign;
    if(!axis&&city===5&&Math.abs(s)>37)continue;
    const hue=city===4?gold:colors[(i+j+(sign===1?0:2))%5];
    m.locate(axis?s:lane,axis?lane:s,.125,.95,(axis?0:PI/2)+(sign===1?0:PI));
    b(0,0,0,2.65,1.32,0,'896450');
    b(0,0,.08,2.38,1.21,.16,ink);b(0,0,.2,2.55,1.22,.48,hue);
    b(-.16,0,.68,1.6,1.04,.51,'365a68');b(-.17,0,1.19,1.48,1.12,.12,hue);
    if(!wide)for(const a of [-1,1]){
     b(1.26,a*.41,.33,.07,.26,.19,white);
     b(.07,a*.52,.69,.11,.05,.49,hue);
     for(const k of [-1,1])b(.77*k,a*.615,.02,.39,.095,.29,'363f41')
    }
   }
  }
  // Fishing launches, wakes and ripples in the main channel.
  for(const v of [-1,1]){
   const x=v*((t*1.84+reach+(v===1?-10:18))%(reach*2)-reach);
   m.locate(x,riverY+v*2,-1.33+sin(t*2)*.03,1,v===1?0:PI);
   for(const k of [-1,1]){
    const p=[-1.74,k*.71,.57],q=[.99,k*.69,.57],r=[2,0,.57];
    m.f('ae5934',1,[-1.51,k*.52,0],[.86,k*.52,0],q,p);
    m.f('f49c42',1,[.86,k*.52,0],[1.67,0,0],r,q);
    m.f(cream,1,[-1.74,0,.57],p,q,r);
    m.stripe(-1.5,k*.55,-3.32,k*.89,.02,.16,'c7f1d9')
   }
   b(-.35,0,.58,1.86,1.15,.72,ink);
   b(-.35,0,1.3,2.09,1.22,.14,v===1?'ed5636':white)
  }
  m.locate(0,0);
  for(let i=0;i<(wide?117:49);i++){
   const f=t*1.59+i*55.87,u=sin(i*34.719)*reach+cos(f*.53)*1.08;
   const v=riverY+sin(i*16.542)*4.8;
   b(u,v,-1.34,1.3+.83*cos(f),.08+.036*sin(f),0,cos(f)>-.1?'a6ece1':'76d8cc')
  }
  return m.seal()
 }
 let sidebarRatio=0;
 function view(width,height,n){
  // The angle is constant; only the orthographic field of view changes.
  const world=37+13.4*sqrt(max(0,min(n,sites.length)-1));
  const scale=max(height/(world*1.12),min(width*(1-sidebarRatio)/world,height/(world*.668)));
  return {yaw,pitch,mid:1.65,scale,dx:-width*sidebarRatio/2,dy:0}
 }
 // Two canvas layers share a projection and a depth mask. Only traffic is
 // redrawn while idle. Adding a house at the visual cap costs no redraw.
 let root,stage,still,motion,labels,key,media;
 let width=0,height=0,city=-1,n=0,types=[],counts=[],rates=[],quiet=false,paused=false;
 let base,ring,scene,raster,dirty=false,zoom,start=0,clock=0,stamp=0,timer=0,frame=0;
 let pulse=0,sequence=0,lastPop=-Infinity,landed=-1,waiting=null;
 const active=()=>width&&height&&city>=0&&!document.hidden&&!paused&&!quiet&&!media?.matches;
 function layer(kind){
  const el=document.createElement(kind);
  el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.append(el);return el
 }
 function init(el){
  if(root===el)return;
  root=el;
  stage=document.createElement('div');
  stage.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
  stage.setAttribute('aria-hidden','true');root.replaceChildren(stage);
  still=layer('canvas');motion=layer('canvas');labels=layer('div');
  key=document.createElement('div');
  key.style.cssText='display:none;position:absolute;width:56px;height:56px;transform:translate(-50%,-92%);background:radial-gradient(#ffe984 5%,#fff2aa82 35%,transparent 70%)';
  key.style.placeItems='center';key.style.filter='drop-shadow(0 3px 0 #79442844)';
  key.innerHTML=token('key',45);
  stage.append(key);
  media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  media?.addEventListener?.('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  if(window.ResizeObserver){
   const observe=new ResizeObserver(resize);observe.observe(root);
   const deck=document.getElementById?.('deck');if(deck)observe.observe(deck)
  }
  else window.addEventListener('resize',resize);
  resize()
 }
 function resize(){
  const w=root.clientWidth,h=root.clientHeight;
  const panel=root.ownerDocument?.getElementById?.('deck');
  const shift=w>=900&&h>670&&w===window.innerWidth&&panel&&!panel.classList.contains('folded')&&panel.offsetLeft>100?panel.offsetWidth/w:0;
  if(width===w&&height===h&&shift===sidebarRatio)return;
  sidebarRatio=shift;stage.style.transformOrigin=(50*(1-shift))+'% 50%';
  width=w;height=h;
  for(const canvas of [still,motion]){
   const hi=canvas===still;
   const k=min(window.devicePixelRatio||1,hi?2:1.5,sqrt((hi?1300000:410000)/max(w*h,1)));
   canvas.width=max(1,round(w*k));canvas.height=max(1,round(h*k))
  }
  dirty=true;refresh()
 }
 function position(pin){
  const {mid,scale}=view(width,height,n),[u,v]=project(pin.x,pin.y,pin.h-mid);
  return [width*(1-sidebarRatio)*.5+scale*u,height*.5+scale*v]
 }
 function marker(){
  key.getAnimations?.().forEach(a=>a.cancel());
  key.style.display=n?'none':'grid';
  if(n||!scene)return;
  const [x,y]=position(scene.pins[0]);
  key.style.left=x+'px';key.style.top=y+'px';
  if(active())key.animate?.([{transform:'translate(-50%,-92%)'},{transform:'translate(-50%,-104%)'}],{duration:1200,direction:'alternate',iterations:Infinity,easing:'ease-in-out'})
 }
 function format(v){
  if(v<1000)return String(+v.toFixed(2));
  const p=min(5,floor(Math.log10(v)/3)),x=v/1000**p;
  const d=x<10?100:x<100?10:1;
  return floor(x*d+1e-8)/d+['','K','M','B','T','Q'][p]
 }
 function rise(pin,value,bought){
  if(!(value>0)||!labels.animate)return;
  const [x,y]=position(pin);
  if(x<30||x>width*(1-sidebarRatio)-30||y+pin.h*P*view(width,height,n).scale<60||y>height+4)return;
  if(labels.childElementCount>=2)labels.firstElementChild.remove();
  const tag=document.createElement('div');
  tag.style.cssText='position:absolute;white-space:nowrap;font:inherit;line-height:1.25;font-size:'+(bought?16:14)+'px;font-weight:800;color:#104b3c;background:'+(bought?'#ffdf78':'#fffdeeec')+';border:1.5px solid #38523c;box-shadow:0 2px 0 #30492e6b;border-radius:20px;padding:3px 8px;left:'+min(width-56,max(x,56))+'px;top:'+min(height-17,max(72,y))+'px';
  tag.textContent='+'+format(value)+(bought?'/秒':'');labels.append(tag);
  const effect=tag.animate([
   {transform:'translate(-50%,-40%) scale(.88)',opacity:0},
   {transform:'translate(-50%,-70%) scale(1)',opacity:1,offset:.16},
   {transform:'translate(-50%,-106%) scale(1)',opacity:1,offset:.74},
   {transform:'translate(-50%,-157%) scale(.98)',opacity:0}
  ],{duration:bought?1340:1580,easing:'ease-out'});
  effect.onfinish=()=>tag.remove();
  return true
 }
 function pop(t,amount){
  if(!active()||!(amount>0))return;
  if(waiting){waiting.notice=[t,amount];return}
  if(clock-lastPop<.21)return;
  const pins=scene?.pins||[];
  const choices=[pins[landed],...pins];
  for(const p of choices)if(p?.t===t&&rise(p,amount,true)){
   pulse=clock+2.4;lastPop=clock;return
  }
 }
 function collect(){
  const pins=scene.pins;
  for(let i=0;i<pins.length;i++){
   const pin=pins[sequence++%pins.length];
   if(rise(pin,rates[pin.t]/counts[pin.t],false))break
  }
  pulse=clock+(pins.length<4?3.35:2.28)
 }
 function bake(){
  if(!dirty||!width||!height||!scene)return;
  Mini.paint(still,scene.solid,view(still.width,still.height,n));
  raster=Mini.dynamicLayer(motion.getContext('2d'),scene.solid,view(motion.width,motion.height,n));
  dirty=false
 }
 function settle(){
  if(!scene?.fresh)return;
  scene.solid=combine(scene.solid,scene.fresh);
  scene.fresh=null;dirty=true
 }
 function draw(){
  const p=min(1,(clock-start)/.34);
  // Bake once at the end of a burst of automatic or held purchases.
  if(clock-start>.88)settle();
  bake();
  let mesh=traffic(city,ring,clock+4);
  if(scene.fresh&&p===1)mesh=combine(mesh,scene.fresh);
  else if(scene.fresh){
   const house=scene.fresh.slice();
   // A quick descent and one small spring at street level.
   const lift=max(0,1-p/.6)**2*3.2,scale=.97+.03*p-.06*sin(max(0,p-.6)*5*PI);
   for(let i=2;i<house.length;i+=6)house[i]=house[i]*scale+lift;
   mesh=combine(mesh,house)
  }
  raster(mesh)
 }
 function stop(){
  clearTimeout(timer);cancelAnimationFrame(frame);timer=frame=0;stamp=0
 }
 function schedule(){
  if(!active()||frame||timer)return;
  timer=setTimeout(()=>{timer=0;frame=requestAnimationFrame(tick)},scene.fresh&&clock-start<.34?17:45)
 }
 function tick(now){
  frame=0;
  if(!active())return;
  if(stamp)clock+=min(.17,(now-stamp)/1000);
  stamp=now;
  if(waiting&&clock-start>=.245){
   const order=waiting;update(order);
   if(order.notice)pop(...order.notice)
  }else draw();
  if(n&&clock>pulse)collect();
  schedule()
 }
 function refresh(){
  stop();zoom?.cancel();labels.replaceChildren();
  settle();
  if(waiting)update(waiting);
  marker();
  if(!width||!height||document.hidden||!scene)return;
  draw();schedule()
 }
 function update(state){
  const next=state.counts,k=total(next),changed=city!==state.city;
  const enabled=active();
  quiet=!!state.quiet;paused=!!state.paused;
  // Keep the newest order only. Ledger changes are handled independently
  // by the simulation and never wait on an animation or a hidden tab.
  if(enabled&&active()&&!changed&&k>n&&scene?.fresh&&clock-start<.245){
   waiting={...state,counts:next.slice(),rates:state.rates.slice()};return
  }
  waiting=null;
  if(paused&&scene){if(enabled)refresh();return}
  rates=state.rates;
  if(!changed&&n===k&&next.every((x,i)=>counts[i]===x)){
   if(enabled!==active())refresh();
   return
  }
  const old=n,previous=types,grew=!changed&&k>n;
  n=k;city=state.city;counts=next.slice();
  types=samples(counts,changed||n<old?[]:previous);
  const scale=view(width,height,n).scale;
  const before=view(width,height,old).scale;
  const fresh=types.findIndex((t,i)=>t!==previous[i]);
  if(!changed&&scale===before&&fresh<0&&types.length===previous.length){
   if(enabled!==active())refresh();
   return
  }
  const effects=active()&&enabled&&grew;
  if(changed||ring!==(types.length>5)){
   parcels.clear();if(changed)parks.clear();
   ring=types.length>5;base=ground(city,ring)
  }
  stop();zoom?.cancel();labels.replaceChildren();
  start=clock;pulse=clock+2.45;landed=effects?fresh:-1;
  scene=blocks(city,types,landed,base);dirty=true;
  marker();
  if(!width||!height||document.hidden)return;
  draw();
  if(effects&&scale<before)zoom=stage.animate?.([{transform:'scale('+min(1.42,before/scale)+')'},{transform:'scale(1)'}],{duration:390,easing:'cubic-bezier(.18,.77,.31,1)'});
  schedule()
 }
 return {init,update,pop}
})();
