// Six fictional districts, built from the same world units as the houses.
// Roads, water and traffic share their centre lines. No simulation RNG here.
const Regions=(()=>{
 const {sin,cos,min,max,floor,PI,abs}=Math;
 const profiles=[
  {climate:'亚热带',terrain:'江湾丘陵',weather:'暖晴'},
  {climate:'湿润',terrain:'山麓水圳',weather:'细雨'},
  {climate:'温带',terrain:'平原胡同',weather:'小雪'},
  {climate:'亚热带',terrain:'滨江港口',weather:'薄雾'},
  {climate:'温带',terrain:'河畔公园',weather:'秋风'},
  {climate:'热带',terrain:'珊瑚沙洲',weather:'晴朗'}
 ];
 // Grass, road, water, canopy, young leaves, seasonal accent, trim, shadow.
 const palettes=[
  ['bad974','e69e7d','4dbeb1','33805b','87b645','ffd154','bb3c2a','88ac61'],
  ['a6ce80','9e9785','65ba97','267957','7eba4a','fc9b9e','20715a','789e54'],
  ['eaf3f5','a8a6a1','9fbac9','568d7f','a6c9c0','df5c38','ad4032','beced6'],
  ['b6d7a2','999da7','448eb7','477973','89ac76','f5a49e','dc5b45','8cb19a'],
  ['b7c277','5e6970','5495ab','898743','dc8840','ffd05a','b75436','909853'],
  ['f9da90','bd8253','20bcb9','268967','a8d156','feb349','ef7144','d9ae65']
 ];
 const cream='fff1cd',ink='425763',wood='a4603f',gold='fdbd37',blue='477885',white='fff8db',snow='f2fbff';
 // Each road runs down the gap between two blocks of ten-unit parcels.
 const xs=[-42,-30,-12,0,18,30,48,60],roads=[-51,-21,9,39,69];
 const plans=[
  {rows:[-57,-39,-27,0,18,30,48,60],cross:[-48,9,39],river:-14.7,radius:6},
  {rows:[-54,-36,-24,0,18,30,48,60],cross:[-45,9,39],river:-12,radius:3.7},
  {rows:[-48,-30,-18,0,18,30,48,60],cross:[-39,-9,9,39]},
  {rows:[-70,-52,-40,0,18,30,48,60],cross:[-61,9,39],river:-20.5,radius:13},
  {rows:[-48,-30,-18,0,18,30,48,60],cross:[-39,-9,9,39]},
  {rows:[-55,-37,-25,0,18,30,48,60],cross:[9],river:-14,radius:6}
 ];
 const channel=(city,x)=>plans[city].river+(city===0?.91*sin(x*.145)+.24*sin(x*.36):
  city===1?1.76*sin(x*.145)+.45*cos(x*.3):city===5?.56*sin(.37*x):0);
 const layouts=plans.map(({rows},city)=>{
  const lots=[];
  for(const x of xs)for(const y of rows){
   // Landmark and town square. The central park takes up a whole block.
   if(x===-12&&y===0||x===0&&y===18)continue;
   if(city===4&&(x===60||x>=-12&&x<=0&&y<0&&y>=-30))continue;
   if(city===1&&x<=-30&&y===0)continue;
   const u=x*cos(.68)-y*sin(.68),v=(x*sin(.68)+y*cos(.68))*sin(.738);
   lots.push({x,y,d:max(abs(u),abs(v)*1.35)+Math.hypot(u,v)*.22})
  }
  return lots.sort((a,b)=>a.d-b.d).slice(0,36)
 });
 const sites=city=>layouts[city];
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
  m.locate(-11.7,city>=3&&city<5?1.05:0,.05,[1,1,1,.79,.68,1][city]);
  m.disk(.92,-.79,.02,5.41,4.1,palettes[city][7]);
  if(city===2){gate(m)}else if(city<2){
   const stone=city===1?'813f28':wood,roof=city===1?'315d59':'496776';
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

 function gate(m){
  const b=m.box.bind(m);
  b(0,0,.04,9.9,5.7,.41,'b5b0a0');
  for(const a of [-1,1]){
   b(3.03*a,0,.45,3.35,4.95,2.98,'ad392f');
   b(3.03*a,0,.45,3.44,5.08,.62,'8f8b86');
   b(3.03*a,0,3.23,3.55,5.2,.4,cream);
   b(a*2.35,2.88,.36,.18,.15,3.49,gold);
   m.leaf(a*2.35,2.88,2.12,.57,1.16,'e8432e',9)
  }
  b(0,0,3.37,9.46,5.21,.83,'b3412e');b(0,0,4.2,9.78,5.72,.24,'efb44e');
  b(0,0,4.44,7.98,4.18,1.69,'bf4731');b(0,2.12,4.58,7.41,.15,1.27,'3b675e');
  for(let i=-3;i<=3;i++)b(i*1.12,2.18,4.44,.22,.16,1.64,cream);
  b(0,2.73,3.38,2.61,.29,.91,gold);b(0,2.91,3.47,2.29,.06,.73,'345267');
  Mini.hip(m,0,0,5.91,9.57,5.28,2.04,'ae642c',true,true);
  Mini.hip(m,0,0,6.14,9.41,5.18,2.04,snow,true,true);
  b(0,0,8.2,5.13,.35,.38,'c87537')
 }
 function waterway(m,city,ext){
  const [turf,,water]=palettes[city],{radius}=plans[city],isle=city===5;
  const lim=isle?49:ext;
  m.box(0,0,-1.4,ext*4,ext*4,0,water);
  // Strand and tidal shelf follow the same curve on both sides of the water.
  for(const sign of [-1,1]){
   function point(x,k,z){
    const v=sign*(radius+k);
    return [x,channel(city,x)+v,z]
   }
   for(let x=-lim;x<lim;x+=3){
    const e=min(lim,x+3);
    const strip=(a,z,b,h,c)=>m.f(c,1,point(x,a,z),point(e,a,z),point(e,b,h),point(x,b,h));
    const bank=v=>[v,isle?(sign===1?37:-43)+1.6*sin(v*.29):sign*ext,0];
    m.f(turf,1.02,point(x,0,0),point(e,0,0),bank(e),bank(x));
    if(isle){
     const edge=v=>[v,bank(v)[1]+sign*1.7,-1.32];
     m.f('f7f1c9',1,bank(x),bank(e),edge(e),edge(x));
     strip(-1.84,-1.36,0,0,'fff2c0');strip(-3.06,-1.38,-1.84,-1.36,'75e3d3')
    }else{
     strip(-.23,-1.38,0,0,city===3?'76787e':'a58d64');
     strip(-1.2,-1.37,-.23,-1.38,city===3?'82bfd0':'89dbbc');
     strip(-.1,.046,.68,.046,city===3?'ded4c3':'ecd6a2')
    }
    if(sin(x*8)>.13)m.box(x,point(x,-2.55,0)[1],-1.31,1.41,.13,0,'baefe5')
   }
  }
 }
 function bridge(m,x,city){
  const {river,radius}=plans[city],b=m.box.bind(m),small=city===1;
  const rail=['b9322c','774029','','cceaf2','','91552c'][city];
  const span=radius+.98+(city===1?2.52:city===0?1.2:0);
  m.locate(x,river,0);
  for(const side of [-1,1]){
   b(2.51*side,0,.1,.98,2*span,.17,cream);
   b(2.89*side,0,.73,.16,2*span,.17,rail);
   for(let j=-3;j<=3;j++){
    const edge=abs(j)===3;
    b(2.89*side,j*span/3,.2,.24,.23,edge?1.42:.72,rail);
    if(edge)b(2.89*side,j*span/3,1.62,.41,.42,.26,gold)
   }
   for(const k of [-1,1]){
    b(2.59*side,span*.52*k,-1.4,.73,1.1,1.33,'7f817b');
    if(city===3){
     const y=span*.52*k,u=2.76*side;
     b(u,y,0,.48,.84,6.22,'e4f2dd');
     b(u,y,6.22,.5,.86,.52,'de6347');
     b(0,y,5.34,5.66,.65,.41,white);
     for(const d of [-1,1])for(let i=1;i<=3;i++){
      const v=y+d*i*2.02;
      m.f('edf9f7',1,[u,y,5.95],[u,y,5.61],[u,v,.78],[u,v,1.08])
     }
    }
   }
   if(small){
    b(2.69*side,0,.2,.21,.28,4.18,'824a25');
    for(const j of [-1,1]){
     b(2.69*side,2.91*j,.2,.23,.27,4.13,'824a25');
     m.leaf(2.94*side,2.12*j,3,.36,.68,'ec6e36')
    }
   }
  }
  if(small)Mini.hip(m,0,0,4.28,6.97,7.72,1.86,'2c635f',true,true);
  m.locate(0,0)
 }
 function planLanes(city,wide){
  const limit=wide?110:58;
  const xMin=city===5?-45:-limit,xMax=city===5?45:city===4?54:limit;
  const yMin=city===5?-42:-limit,yMax=city===5?36:limit;
  const cols=roads.filter(x=>x>xMin&&x<xMax);
  const rows=plans[city].cross.filter(y=>y>yMin&&y<yMax);
  return [...cols.map(x=>[0,x,yMin,yMax]),...rows.map(y=>[1,y,xMin,xMax])]
 }
 const routes=plans.map((_,city)=>[planLanes(city,false),planLanes(city,true)]);
 const lanes=(city,wide)=>routes[city][+wide];
 function streets(m,city,wide){
  const lines=lanes(city,wide),b=m.box.bind(m),isle=city===5,ny=city===4;
  const river=plans[city].river;
  for(const [axis,pos,start,end] of lines){
   const stripe=(v,w,d,z,h,c,offset=0)=>axis?b(v,pos+offset,z,d,w,h,c):b(pos+offset,v,z,w,d,h,c);
   const half=(start+end)/2,l=end-start;
   if(!axis&&river){
    bridge(m,pos,city);
    stripe(river,6,plans[city].radius*2+.2,-.35,.38,isle?'b47e46':'b59476')
   }
   const width=city===2?3.72:ny?5.26:4.62;
   stripe(half,6.07,l,.018,.04,city===2?'d5dbda':ny?'d1c3a8':isle?'fff7bf':'f0dbb4');
   stripe(half,width,l,.073,.034,palettes[city][1]);
   for(let v=start;v<end;v+=isle?1.23:2.34){
    if(lines.some(([a,x])=>a!==axis&&abs(x-v)<3.35))continue;
    if(isle)stripe(v,width,.082,.112,0,'e6ae72');
    else if(ny)for(const sign of [-1,1])stripe(v,.068,2.35,.112,0,'ffd972',sign*.12);
    else if(city!==2)stripe(v,.109,1.09,.112,0,cream)
   }
   if(axis)continue;
   for(const [j,y] of lines){
    if(!j)continue;
    for(const k of [-1,1]){
     const x=pos+3.45*k;
     if(!isle&&city!==2)for(let n=-3;n<=3;n++){
      b(pos+n*.57,y+k*3.12,.119,.34,1.09,0,white);
      b(pos+k*3.12,y+n*.57,.119,1.09,.34,0,white)
     }
     b(x,y-3.48,.04,.14,.14,2.65,ink);
     b(x,y-3.48,2.69,.44,.44,.58,city===2?'ed3924':'ffdf88');
     b(x,y-3.48,3.27,.58,.58,.13,city===2?gold:ink);
     if(ny&&k>0){
      b(x,y+3.68,.05,.49,.48,1.13,'ce3424');b(x,y+3.68,.54,.95,.31,.27,'c93621');
      b(x,y+3.68,1.18,.62,.61,.19,'fb6939');b(x,y+3.68,1.37,.32,.32,.15,gold)
     }
    }
   }
  }
 }
 // Conifer silhouettes, bamboo and orchard trees. Distant detail uses fewer faces.
 function canopy(m,x,y,z,r,h,tone,cap){
  const q=i=>[x+cos(i*PI/3)*r,y+sin(i*PI/3)*r,z];
  for(let i=0;i<6;i++){
   m.f(tone,.93+.14*sin(i),[x,y,z+h],q(i),q(i+1));
   if(cap){
    const top=p=>[x+(p[0]-x)*.74,y+(p[1]-y)*.74,z+h*.29];
    m.f(snow,.94+.09*sin(i),[x,y,z+h+.07],top(q(i)),top(q(i+1)))
   }
  }
 }
 function tree(m,city,x,y,r,i,near=true){
  const kit=palettes[city],tone=kit[3+(abs(i)%5===4?2:abs(i)%2)];
  m.disk(x+.43*r,y-.44*r,.043,r*1.29,r,kit[7],6);
  if(city===5){Mini.palm(m,x,y,.066,r*4.37,.39);return}
  if(city===1&&near){
   for(const sign of [-1,1]){
    const sx=x+sign*.31*r,h=(4.04+sign*.57)*r;
    m.box(sx,y,.06,.14,.14,h,'468349');
    for(let k=0;k<4;k++){
     const z=h*(.5+k*.13),d=(k%2?1:-1)*r;
     m.f(k%2?'72ab42':'216752',1,[sx,y,z],[sx+d,y-.15,z+.68*r],[sx+d*1.72,y,z+.21*r]);
     m.f(tone,.92,[sx,y,z],[sx,y+d,z+.68*r],[sx,y+d*1.42,z+.22*r])
    }
   }
  }else if(city===2||!near){
   const ice=city===2;
   canopy(m,x,y,.05,r,2.92*r,ice?'3c7764':tone,ice);
   if(near)canopy(m,x,y,1.2*r,.83*r,2.6*r,'4a927f',true)
  }else Mini.tree(m,x,y,.055,r,tone,false)
 }
 function hill(m,x,y,r,h,tint,city){
  // Broken radial ridges with lit flanks, only on the unbuildable margins.
  const top=city===2?snow:city===1?'9ab865':'98bd4d';
  const edge=(i,f,z)=>{
   const a=i*PI/4,w=r*f*(.94+.06*sin(i*PI*.75+x));
   return [x+w*cos(a)-z*.08,y+w*sin(a),z+sin(2*a)*h*.084*f]
  };
  for(let i=0;i<8;i++){
   const l=.94+.13*sin(i*PI/4)-.11*cos(i*PI/4);
   const u=edge(i,.48,.63*h),v=edge(i+1,.48,.63*h);
   m.f(tint,l,edge(i,1,-.08),edge(i+1,1,-.08),v,u);
   m.f(top,l,u,v,[x-h*.16,y,h])
  }
 }
 function park(m,city,x,y,j){
  const cityTree=(u,v,r,i)=>tree(m,city,u,v,r,i,false);
  if(city<3){
   const hillTone=['589753','477954','829493'][city];
   const strength=.88+.28*cos(x*15+y);
   if(sin(y+5*x)>-.4){
    hill(m,x-1,y-.22,4.9,strength*(city===1?8.78:5.78),hillTone,city);
    hill(m,x+2.3,y+1.67,3.36,strength*(city===1?4.96:3.54),hillTone,city)
   }else{
    m.disk(x,y,.023,4.84,3.32,city===2?'b3d1df':city===1?'c1da62':'78cbc0');
    for(let i=0;i<4;i++)cityTree(x-4.23+i*2.38,y-3.14+.87*sin(j+i),1.42+.57*sin(j*2+i),i+3)
   }
   for(let i=0;i<4;i++)cityTree(x-4.16+i*2.03,y+3.14+.87*sin(j+i),1.48+.51*cos(i+j),i)
  }else if(city===3&&j%3===0){
   // Warehouses and stacked containers on the industrial perimeter.
   const b=m.box.bind(m);
   b(x,y,.012,10.8,10.6,.02,'c6cbc0');
   for(let i=0;i<7;i++)b(x+(i%2-.5)*4.35,y-3.4+floor(i/2)*2.16,.05,3.91,1.83,1.91,
    ['d56436','eee0bd','347f8b','d3a14d'][(j+i)%4])
  }else{
   m.disk(x,y,.024,5.22,4.83,j%2?'96b96f':'8db25d');
   for(let i=0;i<6;i++){
    const angle=i*PI/3+x+y,dx=3.67*cos(angle),dy=3.67*sin(angle);
    cityTree(x+dx,y+dy,1.6+.52*sin(j+i),j+i)
   }
   m.stripe(x-3,y-5,x+2,y+5,.032,1.55,'ebdbb1')
  }
 }
 function outer(m,city,wide){
  const b=m.box.bind(m);
  if(city===5){
   for(let i=1;i<130;i++){
    const x=sin(i*38.83)*84,y=cos(i*43.98)*89;
    if(abs(x)>49||y>39||y< -45)b(x,y,-1.33,2.42,.24,0,'8ae4da')
   }
   for(const [x,y] of [[-63,0],[-40,51],[-47,-58],[51,-43],[49,48],[16,-65],[-18,73]]){
    m.disk(x,y,-1.36,11.36,9.14,'72e1d1',12);
    m.disk(x,y,-1.26,7.27,6.72,'f9df93',12);
    m.disk(x-1,y,-1.2,4.83,3.7,'98bc59',11);
    Mini.palm(m,x,y,-1.15,6);Mini.palm(m,x+1.86,y+1,-1.14,4.2)
   }
   return
  }
  let i=0;
  for(const x of [-74,-62,...xs,78])for(const y of [-83,...plans[city].rows,74]){
   if(x*x+y*y>(wide?7800:1420)||x*x+y*y<415||sites(city).some(p=>p.x===x&&p.y===y))continue;
   if(city===1&&y===0&&(x===-30||x===-42))continue;
   if(city===4&&(x>48||x>=-12&&x<=0&&y<0&&y>=-30))continue;
   park(m,city,x,y,i++)
  }
  if(city<3&&wide)for(const y of [-63,-30,0,24,56]){
   const clear=plans[city].cross.every(v=>abs(y-v)>13);
   hill(m,-71+2*cos(y*5),y,clear?9.88:5.86,7.4+5.42*cos(y*4)**2,city===2?'7896a1':'538a5e',city)
  }
 }
 function plaza(m,city){
  const trim=palettes[city][6],b=m.box.bind(m);
  landmark(m,city);
  const row=(x,y,n,tone)=>{
   for(let i=0;i<n;i++){
    b(x+i*.81,y,.016,.74,.61,.03,tone);
    if(i%3===0)m.leaf(x+i*.81,y-.57,.057,.4,.62,'799945',5)
   }
  };
  row(-16.68,5.52,14,city===2?'d0dbdf':cream);
  const crown=(x,y,k,i)=>tree(m,city,x,y,k,i);
  for(const p of [[-6.14,1.5,1.17,0],[-16.54,3.1,1.72,1],[-16.49,-2,1.28,4]])crown(...p);
  if(city===2){
   // Frozen pond, sled tracks and a little snowman under the eaves.
   m.disk(0,17.82,.048,5.4,4.71,'cadce6',12);
   m.disk(0,17.82,.055,4.8,4.12,'9ecddb',12);
   for(const k of [-1,1])m.stripe(-3,17+k,2,15.55+k,.069,.12,snow);
   m.leaf(-2.71,14.88,.08,1.32,2.23,snow);
   m.leaf(-2.71,14.88,1.86,1.02,1.75,snow);
   b(-2.71,14.88,3.3,1.9,1.72,.23,'d63c21');b(-2.71,14.88,3.53,1.24,1.16,.89,'d63c21');
   b(-2.71,15.79,2.58,.23,.71,.21,'ed9330');
   for(const d of [-1,1])b(-2.71+.35*d,15.67,2.96,.16,.23,.16,ink);
   for(let i=0;i<7;i++)b(i*.8-3.31,21,.1,.5,.23,.61,'b5cad2')
  }else if(city===5){
   // An open beach, loungers, shade and a pair of striped parasols.
   m.disk(.6,18.55,.024,5.51,4.73,'fae8ac');
   for(let i=0;i<3;i++){
    b(i*2.08-2.84,18.1,.06,1.34,3.4,.23,wood);
    b(i*2.08-2.84,18.1,.29,1.23,3.3,.18,i%2?'f57348':white);
    b(i*2.08-2.84,17.24,.47,1.17,.89,.29,'fbeac3')
   }
   parasol(m,-2.29,14.32,'ff7552');parasol(m,.93,14.81,'279da1')
  }else if(city===1){
   // A tea pavilion, tables and bamboo beside the millrace.
   b(.31,17.6,.041,6.3,5.48,.39,wood);
   for(const a of [-1,1])for(const k of [-1,1])b(.31+2.59*a,17.6+k*2.04,.43,.26,.26,3.24,'813924');
   Mini.hip(m,.31,17.6,3.64,7.85,6.91,2.58,'345550',true,false);
   b(0,17.81,.43,2.71,1.17,.91,'b9783c');
   for(let i=0;i<4;i++)m.leaf(-2.31+1.63*i,20.42,2.35,.34,.92,'ed5932')
  }else{
   b(-.48,16.9,.01,10.68,8.41,.024,'eac388');
   kiosk(m,.24,16.85,city===3?'5287a4':'db6040',-PI/2);
   parasol(m,-3.34,13.99,trim);parasol(m,-2.72,18.81,'e59335');
   for(const x of [-3.6,-1.86]){
    b(x,15.58,.04,.57,.68,.56,wood);b(x,15.58,.6,.56,.67,.12,cream)
   }
  }
  for(const p of [[5.04,15.41,1.23,1],[-5.09,18.2,1.23,0],[-4.78,20.2,1.3,1],[3.71,21.1,1.14,4],[-2,21.72,.73,2]])crown(...p);
  if(city===2){
   for(const sign of [-1,1])for(const y of [-5.66,12.54]){
    const x=sign<0?-12:0;
    b(x,y,.029,10.77,.34,.75,'9d3a2c');b(x,y,.78,10.91,.65,.27,'505966');b(x,y,1.05,10.98,.69,.16,snow)
   }
  }
 }
 function accents(m,city){
  const b=m.box.bind(m);
  if(city===0){
   // A shaded landing, red lanterns and a row of lily pads on the bend.
   b(-7.9,-9,-.44,5.93,2.55,.5,'b47e51');
   for(let j=-4;j<=4;j++)b(-7.9+j*.62,-9,.061,.55,2.53,.041,'d29a5d');
   for(const sign of [-1,1]){
    const x=-7.9+2.58*sign;
    b(x,-10.18,-1.4,.24,.22,3.52,wood);
    b(x,-10.18,2.1,.35,.33,.16,cream);
    m.leaf(x,-10.18,2.27,.46,.88,'ea422d',7)
   }
   for(let j=0;j<14;j++){
    const x=-3.92+j*.54,y=channel(city,x)+4.92+.33*sin(4*j);
    m.disk(x,y,-1.27,.46,.36,j%2?'529951':'7ab768',6);
    if(j%4===0)m.leaf(x,y,-1.26,.28,.4,'ffc9b3',5)
   }
  }else if(city===4){
   // Brick paths, autumn leaves, a little lake and a footbridge.
   b(-6,-24,.01,23.36,23.25,.02,'92b661');
   for(const p of [[-17,-24,5,-15],[-10,-35,-3,-13],[-14,-16,3,-30]])
    m.stripe(...p,.039,1.33,'eec990');
   m.disk(-4.65,-20.3,.052,6.31,6.2,'4d897b',13);
   m.disk(-4.65,-20.3,.058,5.99,5.95,'6dbec1',13);
   b(-4.65,-19,.09,12.61,1.82,.23,wood);
   for(let n=-6;n<=6;n++)b(n-4.65,-19,.32,.046,1.84,.02,cream);
   for(let i=0;i<21;i++){
    const a=i*PI*2/21;tree(m,city,-6+9.33*cos(a),-24+9.96*sin(a),1.18+.38*sin(8*i),i)
   }
   for(const x of [-15.56,-10.14,-4.67,2.2])tree(m,city,x,-5.76,1.04,4);
   // A subway entrance with green globe lamps.
   b(2.08,13.42,.04,3.52,1.94,.09,'364d49');
   for(let i=0;i<=4;i++)b(.58+i*.34,13.42,.13,.29,1.61,.01,'a0b29e');
   for(const side of [-1,1]){
    b(2.1,13.42+side*.92,.07,3.41,.14,.91,'37634d');
    b(.41,13.42+side*.92,.05,.19,.19,2.3,'355454');
    m.leaf(.41,13.42+side*.92,2.26,.34,.62,'90e5b2')
   }
  }else if(city===3){
   // Port crane and loading quays, tucked in the gap behind the house row.
   for(const x of [-33,-9,25,49]){
    b(x,-9.92,-1.4,10.63,5.6,1.46,'af9b81');
    for(const k of [-1,1]){
     b(x+4.84*k,-12.5,.05,.49,.58,.7,ink);
     b(x-2+k*.72,-10,.06,.45,1.23,4.6,'db742d')
    }
    b(x-2,-10,4.66,2.49,2.27,.47,'e18326');
    b(x-1.9,-9.89,5.13,1.7,1.29,1.99,gold);
    b(x-1.9,-9.29,5.59,1.48,.17,.92,blue);
    b(x-2,-12.15,7.12,.57,8.91,.52,gold);b(x-2,-16.37,3.78,.08,.08,3.36,ink);
    b(x-2,-16.37,3.49,.7,.44,.33,ink);
    for(let j=0;j<3;j++)b(x+2,-11.18+1.33*j,.07,3.51,1.09,1.41,['337699','d9543c','eac246'][j])
   }
  }else if(city===1){
   for(const x of [-30,-42]){
    for(let j=0;j<4;j++){
     b(x,1-j,.06+j*.58,11.32-j*1.29,9.59-j*1.35,.58,'b2cd68');
     b(x,1-j,.59+j*.58,11.25-j*1.29,9.49-j*1.35,.09,j%2?'78a954':'d8d767')
    }
   }
  }else if(city===5){
   // Low reef shelves outside the beach, parallel to the timber walk.
   for(let j=-6;j<=6;j++){
    const x=j*6.61;
    b(x,39+sin(x),-1.37,2.93,.14,.03,'e3fbce');
    b(x,-45+cos(x),-1.37,2.11,.13,.03,'e3fbce')
   }
  }
  if(city===2||city===4)return;
  for(let i=-14;i<=15;i++){
   const x=i*3.88-.66,bank=channel(city,x)+plans[city].radius;
   if(roads.some(v=>abs(v-x)<3.74)||city===5&&abs(x)>44)continue;
   if(i%4!==0&&!(city===0&&abs(x+7.9)<3.79))tree(m,city,x,min(-5.87,bank+.94),.91+.19*cos(x),i);
   if(abs(i)%2===1&&city!==3)tree(m,city,x,channel(city,x)-plans[city].radius-.86,.83+.15*cos(x*4),i+3)
  }
 }
 function ground(city,ring){
  const m=new Mini.Mesh(),ext=ring?126:64;
  if(plans[city].river)waterway(m,city,ext);
  else{
   const [grass,,water]=palettes[city],ny=city===4;
   m.box(0,0,-1.4,4*ext,4*ext,0,water);
   m.box(ny?54-ext:0,0,-1.37,2*ext,2*ext,1.37,grass);
   if(ny)m.box(53.5,0,.01,1,2*ext,.23,'ccb694')
  }
  streets(m,city,ring);
  outer(m,city,ring);
  plaza(m,city);
  accents(m,city);
  return m.seal()
 }
 function meadow(m,city,x,y,i){
  const isle=city===5;
  if(isle&&(x>42||y>38||y<-44))return;
  const near=x*x+y*y<900;
  const count=near?3+i%4:3;
  for(let j=0;j<count;j++){
   const a=48*i+PI*j*2/count,r=1.19+sin(a*14)*.49;
   tree(m,city,x+cos(a)*3.36,y+sin(a)*3.34,r,i+j,near)
  }
  if(!near)return;
  if(city===2){
   m.disk(x,y,.061,1.41,1.44,'c4d7d9');m.leaf(x,y,.06,1.4,.91,snow)
  }else if(city===5)parasol(m,x,y,'e46442');
  else if(city===1)hill(m,x,y,2.85,2.6,'71aa4e',city);
  else if(i%4===2){
   m.box(x,y,.05,4.53,3.54,.18,'ffe0b5');
   m.disk(x,y,.26,1.89,1.46,'75d6cc',10);
   m.box(x,y,.27,.54,.54,1.05,'fff0c9');m.leaf(x,y,1.3,.51,.88,'a3eff0')
  }else for(let j=0;j<3;j++){
   const u=x+1.91*sin(i*j),v=y+1.86*cos(i+j);
   m.leaf(u,v,.16,.69,.92,palettes[city][3+j%2],5);
   m.box(u,v,.98,.38,.37,.27,j%2?palettes[city][5]:white)
  }
 }
 function traffic(city,wide,t){
  const m=new Mini.Mesh(),b=m.box.bind(m);
  const colors=['f9be33','dd5539','fffaec','4a99a1','f99359'];
  const reach=wide?84:47;
  let j=0;
  for(const [axis,at,start,end] of lanes(city,wide)){
   if(abs(at)>(wide?50:12))continue;
   j++;
   const lo=max(start+1.5,-reach),hi=min(end-1.5,reach);
   for(const sign of [1,-1])for(let i=0;i<(wide?3:2);i++){
    const n=wide?3:2;
    const u=((i+.39+.23*j+.085*city)*(hi-lo)/n+(city===5?3.25:4.77)*t+sign*5.4)%(hi-lo);
    const lane=at+(axis?1:-1)*sign*(city===2?.96:1.14),s=sign>0?lo+u:hi-u;
    const hue=city===4?gold:colors[(i+j+(sign===1?0:2))%5];
    m.locate(axis?s:lane,axis?lane:s,.125,.95,(axis?0:PI/2)+(sign===1?0:PI));
    b(0,0,0,2.65,1.32,0,city===4?'43494f':'896450');
    if(wide){
     b(0,0,.15,2.55,1.22,.48,hue);b(-.17,0,.63,1.58,1.07,.51,ink);
     b(-.17,0,1.16,1.51,1.12,0,city===5?white:hue);
     continue
    }
    b(0,0,.08,2.38,1.21,.16,ink);b(0,0,.2,2.55,1.22,.48,hue);
    if(city===5){
     b(0,0,.68,1.57,.87,.3,cream);
     b(.78,0,.68,.09,1.09,.76,'84cfc5');
     b(-.75,0,.68,.08,1.09,.76,wood);
     b(0,0,1.44,1.93,1.23,.16,white)
    }else{
     b(-.16,0,.68,1.6,1.04,.51,'365a68');b(-.17,0,1.19,1.48,1.12,.12,hue)
    }
    if(city===4)b(0,0,1.31,.39,.67,.22,'fdf3bd');
    for(const a of [-1,1]){
     b(1.26,a*.41,.33,.07,.26,.19,white);
     b(.07,a*.52,.69,.11,.05,.49,hue);
     for(const k of [-1,1])b(.77*k,a*.615,.02,.39,.095,.29,'363f41')
    }
   }
  }
  if(city===4){
   m.locate(0,0);
   for(let k=0;k<13;k++)b(-4.6+sin(k*11.7)*4.2,-20.3+cos(k*8)*3.15,.073,1+.61*sin(k+t*1.6),.094,0,'adedda');
   if(wide)for(let k=0;k<25;k++)b(58+sin(k*19.7)*3.62,cos(k*7.8)*49,-1.36,.11,2+.88*sin(k+t*1.6),0,'a5d8e2')
  }
  if(city===2||city===4)return m.seal();
  // Fishing launches, wakes and ripples in the main channel.
  for(const v of [-1,1]){
   const x=v*((t*1.84+reach+(v===1?-10:18))%(reach*2)-reach);
   const y=channel(city,x)+v*(city===3?2.7:city===1?.96:1.6);
   const angle=Math.atan(channel(city,x+.5)-channel(city,x-.5));
   m.locate(x,y,-1.33+sin(t*2)*.03,city===1?.69:1,angle+(v===1?0:PI));
   for(const k of [-1,1]){
    const p=[-1.74,k*.71,.57],q=[.99,k*.69,.57],r=[2,0,.57];
    m.f('ae5934',1,[-1.51,k*.52,0],[.86,k*.52,0],q,p);
    m.f('f49c42',1,[.86,k*.52,0],[1.67,0,0],r,q);
    m.f(cream,1,[-1.74,0,.57],p,q,r);
    m.stripe(-1.5,k*.55,-3.32,k*.89,.02,.16,'c7f1d9')
   }
   if(city===5){
    const rise=min(1,max(0,(abs((x+96)%30-15)-4.71)/2.92));
    b(0,0,.58,.09,.09,.19+2.8*rise,wood);
    m.f(v===1?'f5634a':white,1,[-1.52,0,.75],[0,0,.75],[0,0,.78+2.7*rise]);
    m.f(white,1,[1.31,0,.75],[0,0,.75],[0,0,.78+2.15*rise]);continue
   }
   if(city===3){
    b(-1.66,0,.11,5.68,1.83,.52,'e5eacf');
    for(let i=0;i<3;i++)b(-1.72-i,0,.63,.95,1.51,.49,['d15b38','d8b449','467a99'][i])
   }
   b(-.35,0,.58,1.86,1.15,.51,ink);
   b(-.35,0,1.09,2.09,1.22,.12,v===1?'ed5636':white)
  }
  m.locate(0,0);
  for(let i=0;i<(wide?117:49);i++){
   const f=t*1.59+i*55.87,u=sin(i*34.719)*reach+cos(f*.53)*1.08;
   const v=channel(city,u)+sin(i*16.542)*(plans[city].radius-1);
   b(u,v,-1.34,1.3+.83*cos(f),.08+.036*sin(f),0,cos(f)>-.1?'a6ece1':'76d8cc')
  }
  return m.seal()
 }

 return {profiles,ground,meadow,traffic,sites}
})();
