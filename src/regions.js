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
 // The lagoon has an inner arc of cottages, a separate chain beyond the sailing
 // channel and little outlying cays. Consecutive points share a timber walkway.
 const chains=[
  [[0,0],[16,2],[26,16],[22,33],[6,40],[-10,36],[-24,30],[-33,16],[-31,0],[-47,-1],[-50,16],[-42,32],[-29,46],[-14,52],[3,56],[19,51],[36,43],[41,27],[42,9],[33,-3],[50,-3]],
  [[-53,-29],[-39,-37],[-24,-30],[-10,-26],[5,-30],[19,-29],[34,-25],[50,-27],[46,-43],[30,-42],[15,-45],[0,-47],[-14,-43],[-29,-53],[-46,-55]]
 ];
 // Bend streets and the water with a shared field, including their traffic,
 // without changing the height of roads or the scale of the houses themselves.
 // All coordinates are sampled independently from a saved map seed. Looking
 // at a different tile cannot consume a property roll or change the next tile.
 let seed=0,phase=0;
 const span=110*Math.sqrt(8);
 function noise(c,i,j=0){
  let u=seed^Math.imul(c+1,2654435761)^Math.imul(i+1,1597334677)^Math.imul(j+1,3812015801);
  u=Math.imul(u^(u>>>16),2246822519);u=Math.imul(u^(u>>>13),3266489917);
  return ((u^(u>>>16))>>>0)/4294967296
 }
 function configure(v=0){
  if(seed===(v>>>0))return false;
  seed=v>>>0;phase=seed?noise(0,80)*6.283:0;layouts=makeLayouts();nightLights=lampLocations();return true
 }
 const civicLots=[[18,18],[-30,18],[30,0],[-12,30]];
 const reserved=(x,y)=>civicLots.findIndex(([a,b])=>a===x&&b===y);
 // Four small public buildings, outside the purchasable lot index.
 function civic(m,c,x,y,kind,a=0,k=1){
  const [grass,,water,dark,light,accent]=palettes[c],ice=c===2;
  m.pose(x,y,.035,k,a);
  const b=m.box.bind(m),d=m.disk.bind(m);
  b(0,0,.01,10.1,10.1,.14,ice?'d8e4e7':'e5d3a9');
  b(0,0,.16,9.6,9.6,0,ice?snow:'a7c76a');
  const row=(y,z,w,n)=>{for(let j=0;j<n;j++)b((j-(n-1)*.5)*w,y,z,w*.63,.1,.89,blue)};
  const shrub=(u,v,r)=>{d(u+.4,v,.2,r*1.1,r*.67,'749654',6);b(u,v,.2,.21,.21,1.23,wood);m.leaf(u,v,.81,r,r*2.3,dark,5);m.leaf(u,v,1.36,r*.8,r*1.83,light,5)};
  if(kind===0){
   // Clinic, glazed stairwell, jade emergency cross.
   b(0,-1,.21,7.6,5.8,3.65,white);b(0,-1,3.86,7.92,6.12,.29,'4aa59e');
   b(-1,-.75,4.15,2.9,.84,.1,white);b(-1,-.75,4.15,.84,2.9,.1,white);
   row(1.93,2.4,1.33,5);row(1.93,.82,1.33,5);
   b(.1,2.15,.24,2.08,1.04,2,'74c1bf');b(.1,2.37,2.18,2.9,1.41,.22,white);
   b(3,-.5,3.77,1.8,2.3,1.8,'e3f4ef');b(0,3.67,.19,2.23,2.31,.035,cream)
  }else if(kind===1){
   // School with terracotta gables, running track and infield.
   b(0,-2.32,.23,8,3.1,3.4,'f5cb8a');row(-.74,2.1,1.13,7);row(-.74,.68,1.13,7);
   Mini.hip(m,0,-2.32,3.6,8.56,3.9,1.4,ice?snow:'b95438',false,true);
   b(0,-.51,.25,1.49,.83,3.6,white);b(0,-.055,.28,1.02,.1,1.86,wood);
   d(0,2.15,.2,3.85,1.92,'d46f47',16);d(0,2.15,.225,3.39,1.51,cream,16);
   d(0,2.15,.24,3.25,1.36,'66ae77',16);b(0,2.15,.25,.13,2.68,0,white)
  }else if(kind===2){
   b(0,0,.18,9.4,8.8,0,'eedcb5');b(0,-.88,.2,7.35,5.2,2.78,'fff3c4');
   b(0,1.76,.34,6.77,.14,2.22,blue);b(0,-.9,3,7.75,5.7,.37,'d56538');
   b(-1,-1,3.4,3.12,1.95,.38,'fff0c3');
   for(let j=-4;j<=4;j++){const color=j%2?'e3743e':white;b(j*.86,2.27,2.46,.865,1.56,.25,color);b(j*.86,3,2.17,.865,.12,.4,color)}
   for(let j=-2;j<=2;j++)if(j)b(j*1.17,3.6,.25,.95,.77,.74,j%2?gold:'70a34e')
  }else{
   d(0,0,.18,4.85,4.78,cream,15);d(0,0,.2,4.22,4.17,light,15);
   d(-.44,-.2,.21,3.23,2.5,water,13);d(.52,.7,.22,1.18,.84,'95dbcc',9);
   b(0,.15,.32,1,5.8,.24,wood);shrub(-2.8,-2.4,1.31);shrub(2.65,-2.86,1.6)
  }
  shrub(-3.98,3.72,.96);shrub(3.97,3.46,1.18);m.locate(0,0)
 }
 // Seeded angular districts. A smooth radius field preserves road junctions.
 // The outer loops in Beijing/Manhattan are squared, Chengdu has sloped
 // transverse avenues. Road crossings are bridges. Building footprints
 // are rejected near a bank, a crossing or a neighbouring arterial.
 function districts(c,cx,cy,reach){
  if(!c)return Dongjiang.district(seed,cx,cy,reach)
  const m=new District(c),[grass,road,water,dark,light,accent,roof]=palettes[c];
  const sea=c===5,ny=c===4,ice=c===2;
  const {river,radius}=plans[c];
  const dry=(x,y)=>ny?x<45||x>101:!river||sea||abs(y-channel(c,x))>radius+9;
  const rings=[92,131,173,216,261,310,365,424],spokes=[15,11,16,13,18,10][c];
  const offset=noise(c,31)*PI,rate=[.047,.098,.024,.052,.016,.113][c];
  const lines=Array.from({length:spokes},(_,i)=>offset+2*PI*(i+.42*noise(c,i))/spokes);
  function point(r,a){
   const v=a+(c===1?.0021:c===5?.0012:.00042)*(r-92);
   const square=ice||ny?1/(.31+.69*max(abs(cos(v)),abs(sin(v)))):1;
   const f=r*square*(1+rate*(.65*sin(3*v+phase)+.4*sin(5*v+.012*r+offset)));
   return [f*cos(v),f*sin(v)]
  }
  const visible=(x,y)=>{const [u,v]=bend(c,x,y);return (cx-u)**2+(cy-v)**2<reach*reach};
  function street([x,y],[u,v],w){
   if(!visible(x,y)&&!visible(u,v))return;
   const z=sea?.09:.124;
   m.stripe(x,y,u,v,z,w+.96,sea?'9f6239':'efdcbb');
   m.stripe(x,y,u,v,z+.02,w,sea?'e5af6d':road);
   m.disk(x,y,z+.02,w*.497,w*.497,sea?'e5af6d':road,7);
   if(!sea)for(let k=0;k<4;k++){
    const t=(k+.17)/4;
    m.stripe(x+(u-x)*t,y+(v-y)*t,x+(u-x)*(t+.126),y+(v-y)*(t+.126),.17,.135,cream)
   }
  }
  for(const [i,a] of lines.entries()){
   let p=point(92,a);
   for(let r=103;r<=430;r+=11){
    const q=point(r,a);if(!sea||i%3===0)street(p,q,sea?1.4:4.1);p=q
   }
  }
  for(let j=0;j<rings.length;j++){
   const r=rings[j],n=Math.round(r*.53),step=2*PI/n;
   let p=point(r,0);
   for(let i=0;i<n;i++){
    const q=point(r,step*(i+1));
    if(!sea||j%2===0&&sin(step*i*3+phase)>-.35)street(p,q,sea?1.2:j%2?3.14:4.36);
    p=q
   }
   const cells=Math.round(r*.32);
   for(let i=0;i<cells;i++){
    const val=noise(c,i,j+101),u=noise(c,i+910,j),a=2*PI*(i+.25+.35*u)/cells;
    if(lines.some(t=>Math.cos(t-a)>Math.cos(10/r)))continue;
    const [x,y]=point(r+11+val*10,a);
    if(!visible(x,y)||!dry(x,y))continue;
    if(!sea&&j>0){
     // Vegetation follows the free strip between two roads.
     for(let b=0;b<5;b++){
      const [u,v]=point(r-8-3*noise(c,j*347+b,i),a+(b-2)*3.24/r);
      if(!dry(u,v))continue;
      const shade=noise(c,i+b*219,j+21);
      m.disk(u,v,.019,2.1,1.8,ice?'bfd4db':'89b35f',6);
      m.leaf(u,v,.03,1.32+shade,2.9+shade*3.16,shade<.56?dark:shade<.86?light:accent,5)
     }
    }
    if(!sea&&j===0&&lanes(c,true).some(([axis,pos,start,end])=>{
     const u=axis?x:y,v=axis?y:x;
     return abs(pos-v)<11&&u>start-10&&u<end+10
    }))continue;
    const [bx,by]=point(r+11+val*10,a+.01),ang=Math.atan2(by-y,bx-x);
    if(sea){
     if(u<.36)continue;
     const rx=7.42+val*4.82,ry=5.62+u*3.43;
     m.disk(x,y,-1.35,rx+4.1,ry+3.3,'35bdb6',11);m.disk(x,y,.009,rx,ry,'fce5a6',10);
     m.disk(x+.41,y-.65,.015,rx-1.74,ry-1.7,'99c855',9);
     if(u>.7)parasol(m,x+1.8,y+.94,accent);
     Mini.palm(m,x-4,y+4,0,5,.7)
    }
    if(val<.24)civic(m,c,x,y,Math.floor(u*4),ang,1.12);
    else if(val<.53){
     if(!sea&&c<3&&u<.64){
      hill(m,x,y,8.3,7+u*15,ice?'8ca4aa':c===1?'53896b':'68a15b',c);
      hill(m,x-5,y+4,5.4,5+u*7,ice?'adc1bf':'83b266',c)
     }else{
      m.disk(x,y,.02,6.8,5.2,ice?'dfedef':light,10);
      if(!sea)m.disk(x+1,y,.04,4.1,2.82,water,9);
      if(sea)Mini.palm(m,x+4,y-3,0,6,.37)
     }
    }else{
     m.pose(x,y,.06,1,ang);
     const h=sea?2.6:(ny?17:c===3?10:5)*(.6+1.1*u);
     m.box(0,0,0,13,12,.2,ice?snow:'e6d7b4');
     m.box(0,0,.2,9,6.8,h,ny?'a37b69':val<.82?'f5dbb2':'e9ebd8');
     for(let z=1;z<h-.2;z+=2.6){
      m.box(0,3.43,z,7.9,.09,.7,blue);m.box(4.54,0,z,.09,5.75,.7,blue)
     }
     if(ny||c===3){m.box(0,0,.2+h,9.2,7,.33,'d3d2b8');m.box(-1,0,h+.51,3.2,3,1,ink)}
     else Mini.hip(m,0,0,h+.2,9.55,7.48,1.9,ice?snow:val<.82?roof:blue,false,true);
     m.locate(0,0)
    }
    for(let n=0;n<4;n++){
     const a=n*1.61+val*9,u=x+7*cos(a),v=y+7*sin(a);
     m.leaf(u,v,.06,1.5+n*.27,4.1+n*.49,n%2?dark:light,5);
     if(ice)m.leaf(u,v,1.66,1.43,3.35,snow,5)
    }
   }
  }
  return m.seal()
 }

 function bend(c,x,y){
  if(seed&&c<5){
   const amp=[1.9,5.15,1.12,2.31,.78][c];
   const u=x+amp*(sin(y*.068+phase)-sin(phase));
   y+=amp*.84*(cos(.057*x+phase)-cos(phase));x=u
  }
  switch(c){
   case 0:return [1.15*x+3.24*(cos(y*.103)-1),1.15*y+3.68*(1-cos(.094*x))];
   case 1:return [1.16*x+3.34*(1-cos(y*.115)),1.16*y+2.96*(cos(x*.128)-1)];
   case 2:return [1.04*x+1.55*(cos(y*.091)-1),1.09*y+1.51*sin(.137*x)];
   case 3:return [1.11*x+2.43*(cos(y*.114)-1),1.12*y+2.73*sin(.1*x)];
   case 4:return [1.089*x+2.25*sin(.105*y),1.06*y+1.13*(1-cos(x*.09))];
   default:return [x,y]
  }
 }
 class District extends Mini.Mesh{
  constructor(city){super();this.city=city}
  locate(...args){this.rigid=false;super.locate(...args)}
  pose(x,y,z=0,k=1,a=0){
   const [u,v]=bend(this.city,x,y);
   this.rigid=true;super.locate(u,v,z,k,a)
  }
  v(p,c){
   if(this.rigid||this.city===5){super.v(p,c);return}
   const [u,v,z]=p;
   const [x,y]=bend(this.city,this.X+u*this.A-v*this.B,this.Y+v*this.A+u*this.B);
   this.data.push(x,y,this.Z+z*this.K,c[0],c[1],c[2])
  }
 }
 const makeLayouts=()=>plans.map(({rows},city)=>{
  if(!city)return Dongjiang.sites();
  const lots=[];
  function push(u,v,a){
   let [x,y]=bend(city,u,v);
   if(u||v){
    const [dx,dy]=bend(city,u+.1,v),[lx,ly]=bend(city,u,v+.1);
    if(a==null){
     a=Math.atan2(dy-y-lx+x,dx-x+ly-y)+.036*sin(u+v*31);
     a=min(.27,max(-.27,a));
     x+=.43*sin(.8*u+.51*v);y+=.5*sin(u*2.71+v*.42)
    }
   }else a=0;
   const sx=x*cos(.68)-y*sin(.68),sy=(x*sin(.68)+y*cos(.68))*sin(.738);
   lots.push({x,y,u,v,a,d:max(abs(sx),abs(sy)*1.35)+Math.hypot(sx,sy)*.22})
  }
  if(city===5){
   for(const chain of chains)for(const [x,y] of chain)push(x,y,.36*sin(x*.139-y*.18))
  }else for(const x of xs)for(const y of rows){
   // Landmark and town square. The central park takes up a whole block.
   if(x===-12&&y===0||x===0&&y===18)continue;
   if(city===4&&(x===60||x>=-12&&x<=0&&y<0&&y>=-30))continue;
   if(city===1&&x<=-30&&y===0)continue;
   if(city===1&&((x===-12||x===0)&&y===-24||x===30&&y===18))continue;
   if(reserved(x,y)===-1)push(x,y)
  }
  return lots.sort((a,b)=>a.d-b.d).slice(0,36)
 });
 let layouts=makeLayouts();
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
  m.pose(x,y,.08,1,angle);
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
  m.pose(-11.7,city>=3&&city<5?1.05:0,.05,[1,1,1,.79,.68,1][city],city===1?-.69:0);
  m.disk(.92,-.79,.02,5.41,4.1,palettes[city][7]);
  if(city===2){gate(m)}else if(city===1){panda(m)}else if(city===0){
   const stone=wood,roof='496776';
   b(0,0,.05,7.31,6.06,.54,'cba781');b(0,0,.59,7.25,5.98,.27,cream);
   const h=3;
   for(let i=0;i<h;i++){
    const z=.85+i*2.84,w=4.74-i*.76;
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
  const [turf,,water]=palettes[city],{radius}=plans[city],lim=ext;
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
    const bank=v=>[v,sign*ext,0];
    m.f(turf,1.02,point(x,0,0),point(e,0,0),bank(e),bank(x));
    strip(-.23,-1.38,0,0,city===3?'76787e':'a58d64');
    strip(-1.2,-1.37,-.23,-1.38,city===3?'82bfd0':'89dbbc');
    strip(-.1,.046,.68,.046,city===3?'ded4c3':'ecd6a2')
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
   for(let j=-3;j<3;j++){
    const v=(j+.5)*span/3;
    b(2.51*side,v,.1,.98,span/3+.015,.17,cream);
    b(2.89*side,v,.73,.16,span/3+.015,.17,rail)
   }
   for(let j=-3;j<=3;j++){
    const edge=abs(j)===3;
    b(2.89*side,j*span/3,.2,.24,.23,edge?1.42:.72,rail);
    if(edge)b(2.89*side,j*span/3,1.62,.41,.42,.26,gold)
   }
   for(const k of [-1,1]){
    b(2.59*side,span*(small?.77:.52)*k,-1.4,.73,1.1,1.37,'7f817b');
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
  const xMin=-limit,xMax=city===4?54:limit;
  const yMin=-limit,yMax=limit;
  const cols=roads.filter(x=>x>xMin&&x<xMax&&abs(x)<60);
  const rows=plans[city].cross.filter(y=>y>yMin&&y<yMax);
  return [...cols.map(x=>[0,x,yMin,yMax]),...rows.map(y=>[1,y,xMin,xMax])]
 }
 const routes=plans.map((_,city)=>[planLanes(city,false),planLanes(city,true)]);
 const lanes=(city,wide)=>routes[city][+wide];
 function streets(m,city,wide){
  const lines=lanes(city,wide),b=m.box.bind(m),ny=city===4;
  const river=plans[city].river;
  for(const [axis,pos,start,end] of lines){
   const stripe=(v,w,d,z,h,c,offset=0)=>axis?b(v,pos+offset,z,d,w,h,c):b(pos+offset,v,z,w,d,h,c);
   if(!axis&&river)bridge(m,pos,city);
   const width=city===2?3.72:ny?5.26:4.62;
   for(let i=start;i<end;i+=3){
    const d=min(end-i,3),v=i+d*.5;
    if(!axis&&river&&abs(v-river)<plans[city].radius+2.4)stripe(v,6,d+.03,-.049,.049,'b59476');
    stripe(v,6.07,d+.01,.058,0,city===2?'d5dbda':ny?'d1c3a8':'f0dbb4');
    stripe(v,width,d+.01,.107,0,palettes[city][1]);
    if(!wide && !lines.some(([a,x])=>a!==axis&&abs(x-v)<4.4)){
     for(const side of [-1,1]){
      stripe(v,.17,d,.096,.085,city===2?'f4f8f9':'efe3c6',side*(width*.5+.068));
      stripe(v,.052,d,.109,0,city===2?'949a9d':'8e8582',side*(width*.5-.064));
      if(abs(v)<38)stripe(v,.46,.043,.071,.006,'baa88f',side*(width*.5+.47))
     }
    }
   }
   for(let v=start;v<end;v+=2.34){
    if(lines.some(([a,x])=>a!==axis&&abs(x-v)<3.35))continue;
    if(ny)for(const sign of [-1,1])stripe(v,.068,2.35,.112,0,'ffd972',sign*.12);
    else if(city!==2)stripe(v,.109,1.09,.112,0,cream)
   }
   if(axis)continue;
   for(const [j,y] of lines){
    if(!j)continue;
    for(const k of [-1,1]){
     const x=pos+3.45*k;
     if(city!==2)for(let n=-3;n<=3;n++){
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
  let i=0;
  for(const x of [-74,-62,...xs,78])for(const y of [-83,...plans[city].rows,74]){
   if(x*x+y*y>(wide?5200:1420)||x*x+y*y<415||sites(city).some(p=>p.u===x&&p.v===y))continue;
   if(city===1&&y===0&&(x===-30||x===-42))continue;
   if(city===4&&(x>48||x>=-12&&x<=0&&y<0&&y>=-30))continue;
   if(city===1&&((x===-12||x===0)&&y===-24||x===30&&y===18))continue;
   if(reserved(x,y)===-1)park(m,city,x,y,i++)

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
   for(const x of [-33,25,49]){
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
  }
  if(city===2||city===4)return;
  for(let i=-14;i<=15;i++){
   const x=i*3.88-.66,bank=channel(city,x)+plans[city].radius;
   if(roads.some(v=>abs(v-x)<3.74))continue;
   if(i%4!==0&&!(city===0&&abs(x+7.9)<3.79)&&!(city===3&&abs(x+9)<5.84))tree(m,city,x,min(-5.87,bank+.94),.91+.19*cos(x),i);
   if(abs(i)%2===1&&city!==3)tree(m,city,x,channel(city,x)-plans[city].radius-.86,.83+.15*cos(x*4),i+3)
  }
 }
 // Irregular sandbars rise through five bands of water and wet sand. Different
 // lobes keep the reef, the beach and the tree line from looking concentric.
 function cay(m,x,y,rx,ry,seed,land=true){
  const count=26;
  function rim(k,s,z){
   const a=k*PI*2/count;
   const r=s+.102*sin(3*a+seed)+.075*cos(5*a-seed)+.03*sin(12*a+seed);
   return [x+rx*r*cos(a),y+ry*r*sin(a),z]
  }
  for(let i=0;i<count;i++){
   const band=(a,z,b,h,c)=>m.f(c,1,rim(i,a,z),rim(i+1,a,z),rim(i+1,b,h),rim(i,b,h));
   band(1.32,-1.387,1.08,-1.32,'16b9bc');
   band(1.08,-1.32,.97,-1.21,'40d6cc');
   if(land){
    band(.97,-1.21,.89,-.86,'8ceadb');
    band(.89,-.86,.84,-.73,'fff6d0');
    band(.84,-.73,.72,-.08,'f6cb78')
   }
   m.f(land?'ffdf94':'79e4ce',1,rim(i,land?.72:.97,land?-.08:-1.21),rim(i+1,land?.72:.97,land?-.08:-1.21),[x,y,land?0:-1.14])
  }
 }
 function boardwalk(m,x,y,a,b){
  const dx=a-x,dy=b-y,l=Math.hypot(dx,dy),n=Math.ceil(l/1.24);
  m.locate(x,y,0,1,Math.atan2(dy,dx));
  m.box(l/2,0,-.53,l,1.74,.47,'915731');
  for(let i=0;i<n;i++)m.box(l*(i+.5)/n,0,-.048,l/n-.065,1.79,0,i%3?'db9d5c':'edb370');
  for(let k=1;k<4;k++)for(const side of [-1,1]){
   m.box(l*k/4,side*.85,-1.39,.16,.16,1.94,'955432');
   m.box(l*k/4,side*.85,.55,.21,.21,.105,cream)
  }
  m.locate(0,0)
 }
 function lagoon(m,wide){
  m.box(0,0,-1.4,1400,1400,0,'137ca2');
  m.disk(0,0,-1.396,93,84,'149eaf',28);
  m.disk(-9,3,-1.391,63,66,'18b3b5',24);
  for(const args of [[-7,6,25,17],[5,-36,20,9],[-38,27,10,11],[40,28,10,15],[-66,6,10,18],[0,73,13,12],[-16,-62,19,6]])cay(m,...args,args[0]+8);
  for(const [x,y,rx,ry] of [[-19,42,16,8],[31,-35,19,8],[13,23,9,11],[-25,-31,14,10],[32,4,12,9],[4,49,12,9],[-29,1,9,15],[-43,-6,11,7]])cay(m,x,y,rx,ry,rx,false);
  // Decks stay in the world when a hotel is replaced with its renovated model.
  for(const p of sites(5)){
   const {x,y,a}=p;
   if(!wide&&x*x+y*y>1380)continue;
   m.locate(x,y,0,1,a);
   for(const k of [-1,1])for(const j of [-1,1])m.box(5.14*k,5.14*j,-1.38,.31,.31,1.5,wood);
   m.box(0,0,-.38,10.75,10.75,.404,'b57042');
   m.box(0,0,.022,10.68,10.68,.012,'e7b679');
   m.locate(0,0)
  }
  for(const chain of chains){
   for(let i=1;i<chain.length;i++){
    if(!wide&&min(Math.hypot(...chain[i-1]),Math.hypot(...chain[i]))>29)continue;
    boardwalk(m,...chain[i-1],...chain[i])
   }
  }
  boardwalk(m,-11,0,0,0);
  boardwalk(m,-11,0,-31,0);
  boardwalk(m,16,2,33,-4);
  boardwalk(m,-14,-43,-10,-26);
  boardwalk(m,22,33,41,27);
  boardwalk(m,-33,16,-50,16);
  // Dense palm groves on the main island, and tiny outlying cays.
  for(const [x,y] of [[-16,-3],[-17,2],[-15,6],[-9,5],[-5,7],[7,2],[9,4],[10,8],[4,11],[-7,12],[-18,11],[-19,4],[-65,9],[-66,5],[31,26]]){
   Mini.palm(m,x,y,-.08,4.86+1.8*sin(x+y),.42);
   m.disk(x+.53,y-.83,.015,1.92,1.19,'e5b460');
   m.leaf(x+.34,y-.56,.04,.91,1.22,'5caa54',5)
  }
  for(const [x,y] of [[3,73],[-4,72],[-12,-63],[-8,-63],[11,-34],[-2,-36]]){
   Mini.palm(m,x,y,-.11,6.2+sin(y),.42);
   m.disk(x,y,.016,1.73,1.27,'78b460');
   m.leaf(x-1.1,y-.54,.03,1.21,1.86,'75ac46',6)
  }
  landmark(m,5);
  for(const [x,y,c] of [[1,10,'e76539'],[-3,12,'db4b36'],[-12,9,'219d95']]){
   parasol(m,x,y,c);m.box(x+1.2,y+1,.03,.94,2.1,.16,'db9152');m.box(x+1.2,y+1,.2,.89,2,.12,white)
  }
  // A low coral garden is visible through the water between the two chains.
  for(let i=0;i<105;i++){
   const x=sin(i*7.877)*70,y=cos(i*16.91)*76;
   if(y>=-21&&y<=-9)continue;
   m.disk(x,y,-1.09,1.82,1.16,'48cebf',6);
   m.disk(x+.55,y-.42,-1.08,1.44,.89,'70e0cb',5);
   if(i%3===0)for(let j=0;j<3;j++)m.leaf(x+sin(j*2+i),y+cos(j*2+i),-1.06,.5,.52,['ed9274','f1bf74','e7726a'][j],4)
  }
 }
 // Edge planting is independent of the property count. A hedge and its
 // flower clusters hug the curved kerb; no lamps or trees occupy a parcel.
 function garden(m,city,x,y,size,i,flowers=true){
  const shadow=palettes[city][7],shade=['428753','40824e','65949a','508556','957e37'][city];
  m.disk(x+.14,y-.19,.065,size*1.13,size*.81,shadow,6);
  for(let k=0;k<3;k++){
   const u=x+size*(k-1)*.53,v=y+.26*size*cos(k*4+i);
   const r=(.46+.14*sin(k*4+i))*size;
   canopy(m,u,v,.079,r,r*1.52,k%2?shade:palettes[city][4],city===2);
   if(!flowers)continue;
   const color=['ffb19b','fff6a0','fb5746','f0a3b7','ffc637'][city];
   m.disk(u,v,.081+r*1.25,r*.47,r*.43,k===1?cream:color,5)
  }
 }
 function plum(m,x,y,r){
  const bloom=['e98d86','e3495a','ffb7b2'];
  m.disk(x+.3,y-.1,.064,1.37*r,r,'cbd5da');
  m.box(x,y,.04,.21*r,.24*r,2.32*r,'6e5141');
  for(let i=0;i<6;i++){
   const a=i*2.4,dx=x+r*cos(a),dy=y+r*sin(a),z=(2+.22*i)*r;
   m.f('704234',1,[x,y,r],[x,y,r+.24],[dx,dy,z+.12],[dx,dy,z]);
   m.leaf(dx,dy,z,.66*r,.98*r,bloom[i%3],5);
   if(i%2)m.disk(dx,dy,z+.82*r,.48*r,.44*r,snow,6)
  }
 }
 function willow(m,x,y,r){
  m.disk(x,y,.04,1.35*r,1.06*r,'81ad5a');
  m.box(x,y,.07,.34,.31,3.1*r,'94603d');
  m.leaf(x,y,2.74*r,1.39*r,2.12*r,'80b63e',7);
  for(let i=0;i<12;i++){
   const a=i*PI/6,dx=x+cos(a)*r,dy=y+sin(a)*r,k=r*(.87+.44*cos(i*4));
   m.f(i%2?'b2d755':'5a9c4a',1,[dx+.29,dy,3.5*r],[dx-.29,dy,3.5*r],[dx*1.25-x*.25,dy*1.25-y*.25,k])
  }
 }
 function boulevard(m,city,wide){
  const lines=lanes(city,wide);
  for(const [axis,at,start,end] of lines){
   if(abs(at)>42)continue;
   const limit=wide?49:30;
   for(let i=-6;i<=6;i++){
    const v=i*6.83+2.1*sin(i*35+at);
    if(abs(v)>limit||v<start+4||v>end-4||lines.some(([j,p])=>axis!==j&&abs(v-p)<4.54))continue;
    if(!axis&&plans[city].river&&abs(v-plans[city].river)<plans[city].radius+3.4)continue;
    const x=axis?v:at+(i%2?3.68:-3.62),y=axis?at+(i%2?3.73:-3.66):v;
    const [u,w]=bend(city,x,y);
    if(sites(city).some(p=>abs(p.x-u)<6.29&&abs(p.y-w)<6.29))continue;
    if(abs(x)<7&&abs(y-18)<6||abs(x+12)<6&&abs(y)<6)continue;
    const near=x*x+y*y<620;
    if(city===2&&near&&(i+at)%2)plum(m,x,y,.71);
    else if(city===0&&near&&i%2)willow(m,x,y,.74);
    else if(near||i%2)tree(m,city,x,y,.83+.18*sin(i+at),i+2,near);
    else canopy(m,x,y,.06,1.04,1.5,palettes[city][4],city===2)
   }
  }
  // Petals, snow-flecked needles or autumn leaves on the paths.
  for(let i=0;i<67;i++){
   const x=sin(i*13.31)*28,y=9+(i%2?-1:1)*(2.66+sin(i)*.23);
   if(roads.some(p=>abs(p-x)<3.5))continue;
   m.disk(x,y,.116,.19,.12,i%3?palettes[city][5]:white,4)
  }
 }
 // A giant panda sculpture holding an extra-long skewer. Both eyes and ears
 // are real geometry, including in the lower resolution city view.
 function panda(m){
  const box=m.box.bind(m),dark='283446';
  for(let j=0;j<3;j++)m.disk(0,0,.04+j*.03,4.48-j*.27,4.39-j*.26,['6b923f','a7d967','efce91'][j],16);
  m.leaf(0,-.14,.14,2.02,3.78,cream,10);
  for(const s of [-1,1]){
   m.leaf(s*1.35,1.55,.19,.93,1.42,dark,7);
   m.leaf(s*1.74,.89,1.71,.84,1.32,dark,7);
   m.leaf(s*1.47,-.61,5.61,.93,1.87,dark,8)
  }
  m.leaf(0,0,2.52,2.59,4.76,'fff4d7',14);
  for(const s of [-1,1]){
   m.leaf(s*.96,2.13,4.72,.72,1.62,dark,8);
   m.leaf(s*.84,2.62,5.61,.209,.39,white,6);
   m.leaf(s*1.55,2.01,3.96,.32,.37,'fb9776',6)
  }
  m.leaf(0,2.54,4.72,.38,.51,dark,7);
  box(2.43,1.22,1.69,.16,.16,4.32,'9b4a25');
  for(let i=0;i<3;i++)m.leaf(2.43,1.22,3.01+i*.83,.53,.76,i===1?'f9be39':'f34a36',7);
  for(let i=0;i<4;i++)tree(m,1,-3.62+.18*i,-2+i*1.19,.61+i*.11,i);
  for(const a of [-1,1])for(let i=0;i<4;i++){
   box(a*3.73,1.5-i*1.64,.1,.07,.08,3.4,'733e27');
   m.leaf(a*3.73,1.5-i*1.64,2.84,.32,.62,'ff4a31',5)
  }
 }
 function pier(m,x){
  const box=m.box.bind(m);
  m.locate(x,-10,0,1,-.13);
  box(0,0,-1.38,9,5.73,1.44,'d5ad7e');
  for(let i=-5;i<=5;i++)box(i*.81,0,.066,.75,5.68,.041,i%3?'f0d1a4':'ecc595');
  for(const x of [-2.61,2.55]){
   box(x,1.34,.15,.87,.93,.81,'805038');
   m.leaf(x,1.34,.95,.68,1.03,'427544',6)
  }
  for(const side of [-1,1]){
   box(4.13*side,-2.53,.09,.35,.32,1.18,ink);
   box(4.13*side,-2.53,1.27,.47,.41,.19,gold)
  }
  m.locate(0,0);
  m.pose(x,-14.06,-1.35,.88,.17);
  for(const side of [-1,1]){
   const face=(z,h,c,offset=0)=>{
    const a=-5+offset,b=2-offset,k=(1.46-offset*.35)*side,tip=4.91-offset;
    m.f(c,.91,[a,k,z],[b,k,z],[b,k,h],[a,k,h]);
    m.f(c,.86,[b,k,z],[tip,0,z+.23],[tip,0,h+.23],[b,k,h]);
    m.f(c,1,[a,0,h],[a,k,h],[b,k,h],[b,0,h]);
    m.f(c,1,[b,k,h],[tip,0,h+.23],[b,0,h])
   };
   face(0,.85,'fff9e9');face(.37,.58,'294f67');face(.86,1.12,'c8965d',.46);
   for(const i of [-3,-2,-1,0,1])box(i,1.48*side,.66,.4,.06,.14,ink)
  }
  box(-1,0,1.12,4.79,1.93,.68,'fff6e6');box(-1.11,0,1.8,4.29,1.94,.76,'34657a');
  box(-1.36,0,2.56,4.97,2.29,.16,white);box(-1.93,0,2.72,.76,.44,.36,cream);
  box(-2,0,3.05,.11,.11,1.24,ink);
  m.f('ff7048',1,[-2.03,0,4.21],[-2.03,0,3.54],[-3.31,0,4.18]);
  m.locate(0,0)
 }
 function localColor(m,city){
  if(city===0){
   willow(m,-14.71,-5.72,1.27);willow(m,2.83,-6.53,1.09);
   for(const x of [-16,-13,-10,-4,1,4]){
    const y=channel(city,x)+plans[city].radius;
    m.disk(x,y-.17,.045,1.16,.65,'bec86a');
    for(let i=0;i<3;i++)m.leaf(x+cos(i*2),y-.19-.36*sin(i*2),-.47,.67,.63,['bfaf85','b1a382','afa482'][i],5)
   }
  }else if(city===1){
   // Red lantern garlands above the street by the tea garden.
   for(const x of [-11.62,-7.7]){
    for(const y of [5.31,12.69])m.box(x,y,.06,.21,.21,4.87,wood);
    for(let i=0;i<8;i++){
     const p=t=>[x,5.31+.923*t,4.9-.69*sin(t*PI/8)],a=p(i),b=p(i+1);
     m.f('663934',1,a,b,[x,b[1],b[2]+.09],[x,a[1],a[2]+.09]);
     if(i%2)m.leaf(x,a[1],a[2]-.87,.43,.88,'ef4931',7)
    }
   }
  }else if(city===2){
   for(const [x,y] of [[-16.2,-4.61],[-5.91,-4.63],[4.33,13.03],[-3.61,21.21]])plum(m,x,y,1.23);
   for(let i=-3;i<=3;i++){
    m.leaf(-12+i*1.42,4.73,2.42+.041*i*i,.38,.71,'ec4425',6);
    m.box(-12+i*1.42,4.73,3.1+.041*i*i,.1,.09,1.21,'854425')
   }
  }else if(city===3){
   pier(m,-8.76);
   for(const x of [-15.34,-13.56,-6.71]){
    m.box(x,3.76,.16,1.44,1.51,.57,'ebded8');
    m.leaf(x,3.76,.73,.88,1.2,'4b8464',7);
    for(let i=0;i<4;i++)m.leaf(x+.39*cos(i*2),3.76+.48*sin(i*2),1.47,.35,.52,i%2?'f6879b':'ef4466',5)
   }
  }else{
   for(let i=0;i<7;i++){
    const x=-15.49+i*1.54;
    if(abs(x+12)>3.2)tree(m,city,x,4.61,.99+.22*cos(i),i,true)
   }
   for(const i of [-1,1]){
    m.box(-7.43,4.63+i*1.26,.09,.49,.49,.48,ink);
    m.box(-7.43,4.63+i*1.26,.57,.48,.48,1.26,'e78525');
    m.leaf(-7.43,4.63+i*1.26,1.83,.53,.84,'ffc647',5)
   }
  }
  if(city===2){
   // Tiled courtyard walls and alley entrances with red lanterns.
   for(const y of [-24,24])for(const x of [-36,-6,24]){
    for(const k of [-1,1]){
     const dx=x+5.51*k;
     m.box(dx,y,.07,8.74,.52,1.22,'b74c38');
     m.box(dx,y,1.29,8.87,.78,.23,'636573');
     m.box(dx,y,1.52,8.95,.83,.16,snow);
     m.box(dx-4.16*k,y,.16,.37,.74,2.88,'973c2a')
    }
    Mini.hip(m,x,y,2.94,4.61,2.43,.87,'56616f',false,true);
    Mini.hip(m,x,y,3.12,4.57,2.39,.87,snow,false,true);
    m.leaf(x+1.46,y+.82,1.81,.36,.68,'ee4a31',6)
   }
   for(const x of [-29,-12,17,29])for(const y of [-24,24])plum(m,x,y,.89);
  }else if(city===4){
   // Long shadows of russet plane trees next to the yellow taxis.
   for(const x of [-30,-12,0,18,30])for(const y of [-24,24]){
    if(x===-12&&y<0||x===0&&y<0)continue;
    tree(m,city,x,y,1.12,4);
    m.disk(x+1,y+.2,.068,.86,.43,'b78d49')
   }
  }
  for(let i=0;i<10;i++)garden(m,city,-16.63+i*1.13,4.49,.73+.11*sin(4*i),i);
  for(let i=0;i<7;i++)garden(m,city,-4.75+i*1.44,22.23+.37*cos(i),.91,i)
 }
 // Pockets of wild foliage follow ridges and canals, not the house grid.
 // Sample only the foreground-safe side of each verge and avoid driveways.
 function fringe(m,city,wide){
  const [,,,dark,light,accent]=palettes[city],ice=city===2;
  const {river,radius,cross}=plans[city],limit=wide?83:44;
  const laneXs=roads.filter(x=>abs(x)<60);
  function clear(x,y){
   if(laneXs.some(p=>abs(x-p)<4)||cross.some(p=>abs(y-p)<4))return false;
   if(river&&abs(y-channel(city,x))<radius+.98)return false;
   if(city===4&&(x>52||x>=-18&&x<6&&y<-11&&y>-37))return false;
   if(city===3&&abs(y+9)<6||city===1&&x<-22&&abs(y)<6)return false;
   if(abs(y)<6&&abs(x+12)<6||abs(y-18)<6&&abs(x)<6)return false;
   const [u,v]=bend(city,x,y);
   return sites(city).every(p=>{
    const dx=p.x-u,dy=p.y-v;
    return abs(dx*cos(p.a)+dy*sin(p.a))>6.08||abs(dy*cos(p.a)-dx*sin(p.a))>6.08
   })
  }
  for(let i=0;i<(wide?430:366);i++){
   const x=sin(i*1.776)*limit*.88,y=cos(i*1.947)*limit*.9;
   if(!clear(x,y)||abs(x)+abs(y)<16)continue;
   const deep=abs(x)+abs(y)>56,r=(deep?1.55:.62)*(1.1+.36*cos(i*5));
   const tint=i%4?i%2?dark:light:accent;
   m.disk(x-.24,y+.18,.012,r*1.46,r*1.33,ice?'d6e4e5':city===4?'9fa84d':'88b457',6);
   canopy(m,x,y,.05,r,r*2.4,ice?'517d76':tint,ice);
   canopy(m,x+r*.68,y+r*.63,.05,r*.63,r*1.97,ice?'678d89':light,ice)
  }
  if(river)for(let i=0;i<44;i++){
   const x=(wide?58:34)*sin(i*2.402),sign=i%2?1:-1;
   if(laneXs.some(p=>abs(x-p)<3.65))continue;
   if(city===3&&sign>0)continue;
   const y=channel(city,x)+sign*(radius-.7-.51*cos(i));
   if(city===3)m.stripe(x-1,y-.42,x+2,y-.37,-1.24,.19,'a5ddf3');
   else{
    m.disk(x,y,-1.25,.86,.53,'65c79c',6);
    m.disk(x+.68,y,-1.22,.53,.31,'86cc83',5);
    if(i%3===1)m.leaf(x+.13,y,-1.21,.25,.32,'ffc3b4',5)
   }
  }
 }
 // A small neighbourhood market at the shared corner. Each cart has a
 // different canopy, merchandise, wheels and pavement; none is a house.
 function market(m,city){
  const wood='935737',cloth=['d85332','277364','b3392a','357097','ed932e'][city];
  const pale=city===2?snow:cream;
  const box=m.box.bind(m);
  m.pose(-6.09,city===1?-2.07:-2.65,.07,.94,city===0?.11:-.21);
  m.disk(0,0,.01,1.84,1.43,city===2?'bccfd8':city===4?'bf9b58':'b5b476');
  box(0,0,.48,2.61,1.38,.74,cloth);
  box(0,0,1.16,2.86,1.66,.16,pale);
  for(const i of [-1,1]){
   const x=1.21*i;
   box(x,-.52,1.31,.11,.12,1.46,wood);
   box(x,.38,.03,.19,.19,.53,wood);
   for(let j=0;j<8;j++){
    const pt=(a,r)=>[.88*i+r*cos(a*PI/4),.745,.43+r*sin(a*PI/4)];
    m.f('574a44',1,pt(j,.42),pt(j+1,.42),pt(j+1,.21),pt(j,.21));
    m.f('ffd78a',1,pt(j,.21),pt(j+1,.21),pt(j,0))
   }
  }
  if(city===4){
   // A yellow umbrella over the Manhattan hot-dog cart.
   box(0,-.45,1.25,.11,.11,1.85,ink);
   for(let j=0;j<12;j++){
    const pt=i=>[1.79*cos(i*PI/6),1.19*sin(i*PI/6)-.23,2.66];
    m.f(j%2?'ffc235':'2c7197',1,pt(j),pt(j+1),[0,-.23,3.33])
   }
   for(const s of [-1,1]){
    box(s*.83,.4,1.32,.23,.22,.44,s<0?'db4732':'ffc02f');
    box(s*.83,.4,1.76,.12,.11,.12,pale)
   }
  }else{
   for(let j=0;j<7;j++){
    const x=(j-3.5)*.44,c=j%2?pale:cloth;
    m.f(c,1,[x,-.92,2.91],[x+.44,-.92,2.91],[x+.44,.94,2.46],[x,.94,2.46]);
    box(x+.22,.93,2.23,.44,.08,.24,c)
   }
   box(0,-.88,2.71,3.11,.13,.2,wood);
   box(1.39,-.31,2.14,.07,.07,.58,gold);
   m.leaf(1.39,-.31,1.65,.29,.64,city===3?'ed91ad':'fb4930',7)
  }
  for(let i=-1;i<=1;i++){
   const x=i*.78;
   box(x,.11,1.32,.67,.82,.19,wood);
   for(let j=0;j<3;j++){
    const a=x+.18*sin(j*2),y=.12+.16*cos(j*2);
    if(city===1||city===2){
     box(a,y,1.49,.058,.061,.61+.19*j,wood);
     for(let k=0;k<2;k++)m.leaf(a,y,1.52+.21*(k+j*.52),.147,.26,city===1?'e37d31':'ec4032',4)
    }else m.leaf(a,y,1.45,.22,.29+j*.05,city===3?['f25b63','fff1b4','e595bd'][i+1]:i===0?'fff4d0':'ff9f29',5)
   }
  }
  m.locate(0,0)
 }
 // The river shallows change colour along the banks, with broken bands of
 // reflected light. Use the same bend as the boat path and bridge pillars.
 function shallows(m,city){
  const {radius}=plans[city];
  const tones=city===0?['379eab','45b9b7','64cdbb','a0e5c9']:
   city===1?['449b87','5dae94','7cc7a1','bbe2ad']:['327596','4389ac','62a7c5','9bcee3'];
  for(let x=-45;x<45;x+=3)for(const sign of [-1,1]){
   const pt=(u,i)=>{
    const y=channel(city,u)+sign*radius*[0,.41+.13*sin(u*.26),.72+.09*cos(u*.8),.85,.96][i];
    return [u,y,-1.389]
   };
   for(let i=0;i<4;i++)m.f(tones[i],1,pt(x,i),pt(x+3,i),pt(x+3,i+1),pt(x,i+1));
   const u=x+1.25+.5*sin(x),v=channel(city,u)+sign*(radius*.65+.54*sin(x*8));
   m.stripe(u,v,u+1.1,v+.1,-1.33,.089,tones[3])
  }
 }
 function village(m,city){
  if(city===5){
   // A low reef and a pair of striped buoys in the sailing channel.
   for(const s of [-1,1]){
    const x=s*6.3,y=-9.41;
    m.disk(x,y,-1.01,.72,.51,'c9fae3');
    m.leaf(x,y,-1.14,.49,.92,'e9533c',8);
    m.disk(x,y,-.51,.43,.43,white);
    m.box(x,y,-.37,.11,.12,.87,wood);
    m.f('ffce41',1,[x,y,.49],[x+.71,y+.25,.29],[x,y,.09])
   }
   for(let i=0;i<8;i++){
    const x=-7.1+.63*i,y=-6.9+.34*sin(i*1.75);
    m.leaf(x,y,-1.1,.47,.7,['f39883','efb961','2da59e'][i%3],5)
   }
   return
  }
  if(plans[city].river)shallows(m,city);
  market(m,city);
  // Low edging, hedge islands, and paved approaches leave a clear view
  // from both traffic lanes to the entrance of the first parcel.
  const b=m.box.bind(m);
  for(let i=0;i<9;i++){
   const x=-4.43+i*.98;
   b(x,5.53,.06,.89,.74,.03,city===2?'dfdfda':'f2d8a8');
   b(5.36,x,.06,.77,.89,.03,city===2?'d4d9e0':'f1d2a3')
  }
  for(const [x,y] of [[-3.6,5.56],[2.41,5.54],[5.49,-3.31]]){
   b(x,y,.11,1.57,.65,.29,wood);
   b(x,y,.38,1.64,.68,.09,cream);
   for(let j=-1;j<=1;j++){
    m.leaf(x+j*.48,y,.42,.37,.53,city===2?'81a5a0':'538e58',4);
    m.leaf(x+j*.48,y,.84,.18,.26,j?palettes[city][5]:white,4)
   }
  }
  if(city===0){
   // Stepping-stone path to the jetty, bunting and paper lanterns.
   for(let j=0;j<4;j++)b(-7.65+j*.12,-7.13+j*.81,.064,1.81,.71,.09,j%2?'f4d59a':'f8e0b4');
   b(-7.94,-8.33,.17,5.48,.21,.18,wood);
   for(let j=0;j<7;j++){
    const x=-10.47+j*.73,u=j=>[-10.47+j*.73,-10.19,2.82-.46*sin(j*PI/7)];
    const a=u(j),d=u(j+1);
    m.f(wood,1,a,d,[d[0],d[1],d[2]+.064],[x,a[1],a[2]+.064]);
    if(j&&j<6)m.f(j%2?'ffbd45':'f15438',1,a,d,[x+.36,-10.18,a[2]-.67])
   }
   for(let i=0;i<6;i++)garden(m,city,-5.6+i*1.42,-6.07,.94,i,true);
   for(let j=0;j<2;j++){
    const x=-.65-j*1.95;
    b(x,-7.18,.1,.17,.17,1.84,wood);
    m.leaf(x,-7.18,1.51,.41,.85,'e9593d',7);b(x,-7.18,2.3,.44,.41,.11,gold)
   }
  }else if(city===1){
   // Garden tea tables and stools under the red lanterns.
   for(let i=0;i<2;i++){
    const x=-7.41-.68*i,y=2.4+i*1.63;
    b(x,y,.06,.34,.35,.77,wood);
    m.disk(x,y,.89,.83,.82,'eac288');
    for(const k of [-1,1]){
     b(x+.24*k,y,.9,.24,.21,.17,white);
     b(x+1.04*k,y,.06,.56,.54,.48,'ab6e41')
    }
   }
  }else if(city===2){
   for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    b(i*2.51,-7.8+j*.76,.108,2.41,.68,0,'a9a8a1')
   }
   m.leaf(-5.43,3.1,.08,.71,1.13,snow);
   m.leaf(-5.43,3.1,.98,.56,.97,snow);
   b(-5.43,3.1,1.8,1,.98,.18,'d54532');b(-5.43,3.1,1.98,.73,.71,.46,'ed483b');
   b(-5.43,3.67,1.43,.13,.26,.12,'ef8d3a')
  }else if(city===3){
   for(let i=0;i<9;i++){
    const x=-6+i*1.29;
    b(x,-6.65,.1,.21,.21,1.01,ink);b(x,-6.65,1.11,.29,.28,.16,gold)
   }
   b(-.84,-6.65,.85,10.39,.13,.14,ink);
   for(let j=0;j<3;j++)garden(m,city,-4.16+j*2.61,-5.72,1.16,j,true)
  }else{
   // Red-brick park promenade with green globe lamps.
   for(let j=0;j<3;j++)for(let i=0;i<9;i++)b(-5.6+i*1.19+j*.19,-6.1-.53*j,.066,1.13,.48,.01,(i+j)%2?'c68a66':'bc7d61');
   for(const x of [-4.6,3.1]){
    b(x,-7.64,.1,.2,.2,2.82,'354e47');b(x,-7.64,2.9,.6,.56,.13,ink);
    m.leaf(x,-7.64,3,.48,.97,'7eb786',8)
   }
  }
 }
 function ground(city,ring,far=false){
  if(!city)return new Float32Array(0);
  const m=new District(city),ext=far?650:ring?126:64;
  if(city===5){lagoon(m,ring);village(m,city);return m.seal()}
  if(plans[city].river)waterway(m,city,ext);
  else{
   const [grass,,water]=palettes[city],ny=city===4;
   m.box(0,0,-1.4,4*ext,4*ext,0,water);
   m.box(ny?54-ext:0,0,-1.37,2*ext,2*ext,1.37,grass);
   if(ny&&far)m.box(94+ext,0,-1.37,2*ext,2*ext,1.37,grass);
   if(ny)m.box(53.5,0,.01,1,2*ext,.23,'ccb694')
  }
  streets(m,city,ring);
  for(const [i,[x,y]] of civicLots.entries())civic(m,city,x,y,(i+floor(noise(city,123)*4))%4,(noise(city,i)-.5)*.29,.96);
  outer(m,city,ring);fringe(m,city,ring);
  if(city===1){
   // Two narrow waterside lots form one tea garden, with a curved footpath.
   for(let i=0;i<=16;i++){
    const x=-16+i*1.32,y=-24+1.56*sin(i*.34);
    m.disk(x,y,.04,2.2,3.04,'7cab60',8);
    m.disk(x,y,.072,1.93,2.32,'52ac97',9);
    m.disk(x,y-3.35,.065,1.08,.72,'f1d5a0',7);
    if(i%3===0)tree(m,city,x,y+3.1,1.2,i,false)
   }
   m.box(-7,-22.76,.19,1.46,6.65,.37,'b97543');
   for(const side of [-1,1])m.box(-7+side*.73,-22.76,.54,.13,6.73,.44,'8e4f36');
   for(let i=0;i<7;i++)tree(m,city,30+3.8*cos(i*1.5),18+3.2*sin(i*.87),1.55,i,false);
   hill(m,29.5,17.6,4.4,6.2,'64925e',city)
  }
  plaza(m,city);
  accents(m,city);
  boulevard(m,city,ring);localColor(m,city);village(m,city);
  return m.seal()
 }
 function meadow(m,city,x,y,i){
  if(!city)return Dongjiang.plot(m,i);
  const isle=city===5;
  if(isle){
   // Empty plots are little natural cays until the first hotel is built.
   const r=5.79+.57*sin(1.3*i);
   m.disk(x,y,.037,r+.54,r+.68,'fff1bd',10);
   m.disk(x,y,.041,r,r+.26,'ffdb87',10);
   m.disk(x+1,y-1,.047,3.56,2.77,'8aba55',11);
   m.disk(x,y,.051,3.13,2.52,'b7d95e',9);
   if(i%2)m.leaf(x-2.84,y-.87,.055,.93,1.23,'629754',5);
   Mini.palm(m,x+.6,y-1.06,.061,4.86,.38);
   Mini.palm(m,x-1.45,y-.55,.061,3.41,.39);
   if(i%3===0)parasol(m,x+.42,y+1.84,'ef6f49');
   else{
    m.leaf(x+1.81,y+1.68,.087,.95,1.05,'cf9b61',5);
    m.leaf(x+2.65,y+1.93,.087,.57,.67,'e5b479',5)
   }
   return
  }
  const near=x*x+y*y<1150;
  const count=near?4+i%3:3;
  const dark=['97c659','89b663','dee9f0','a1c28c','aab858'][city];
  m.disk(x,y,.021,4.75,3.61,dark,11);
  m.disk(x+1.3,y-1.5,.022,3.21,2.46,dark,9);
  if(near){
   m.stripe(x-3.61,y-4.94,x-1.77,y+1.18,.033,.8,city===2?'d6dedf':'e4d298');
   m.stripe(x-1.77,y+1.18,x+4.21,y+3.41,.033,.8,city===2?'d6dedf':'e4d298');
   for(let k=0;k<4;k++)garden(m,city,x+cos(i+k)*3.65,y+sin(i+k)*3.94,.88+.11*sin(i+k),i+k)
  }
  for(let j=0;j<count;j++){
   const a=48*i+PI*j*2/count,r=1.19+sin(a*14)*.49;
   tree(m,city,x+cos(a)*3.36,y+sin(a)*3.34,r,i+j,near)
  }
  if(!near)return;
  if(city===2){
   m.disk(x,y,.061,1.41,1.44,'c4d7d9');m.leaf(x,y,.06,1.4,.91,snow)
  }else if(city===1)hill(m,x,y,2.85,2.6,'71aa4e',city);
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
 function northing(city,u){
  const first=plans[city].cross[0],second=plans[city].cross[1];
  if(u>=9)return u;
  if(u<=-51)return u+first+51;
  if(second===9)return 9+(u-9)*(9-first)/60;
  return u>=-21?9+(u-9)*(9-second)/30:second+(u+21)*(second-first)/30
 }
 // A bakery courier rides past the far pavement without obscuring the lots.
 // The wheels and feet share a phase. The courier pauses at the junction.
 function courier(m,city,t){
  const u=(t+11)%30,x=(u<17?u:u<18?17:u-1)*2.65-39;
  const phase=x/.34,c=city===4?'fcbe32':city===1?'f26c4a':'2e8389';
  m.pose(x,11.69,.15,.96,0);
  m.disk(0,0,0,1.39,.37,'a88c70',7);
  for(const s of [-1,1]){
   const point=(i,r)=>[s*.74+cos(i*PI/5)*r,0,.34+r*sin(i*PI/5)];
   for(let j=0;j<10;j++)m.f(ink,1,point(j,.34),point(j+1,.34),point(j+1,.245),point(j,.245));
   m.f('dd7046',1,[s*.74,0,.32],[-.23,0,.97],[.05,0,.4]);
   m.box(.22*s*sin(phase),.13*s,.32+.14*s*cos(phase),.32,.19,.19,ink)
  }
  m.box(.67,0,.45,.085,.11,.67,ink);
  m.box(.67,0,1.11,.09,.74,.085,ink);
  m.box(-.78,0,.72,.67,.83,.55,'c67c3d');
  m.box(-.78,0,1.26,.72,.87,.12,'ffe1a1');
  m.box(-.78,0,.72,.13,.85,.64,cream);
  m.box(-.04,0,.68,.48,.48,.35,ink);
  m.box(.04,0,1,.53,.51,.63,c);
  for(const s of [-1,1])m.box(.42,s*.24,1.19,.58,.15,.16,c);
  m.leaf(.14,0,1.49,.36,.68,'f9c082',7);
  m.leaf(.13,0,1.81,.41,.46,city===1?'f3b738':'e75537',7);
  m.box(.4,0,1.96,.42,.49,.045,cream)
 }
 function carBody(m,tone,c,axis,sign,u,v,cars,wide){
  let px=axis?u:v,py=axis?v:u;
  const [x,y]=bend(c,px,py),[fx,fy]=bend(c,px+(axis?sign:0),py+(axis?0:sign));
  const yaw=Math.atan2(fy-y,fx-x);
  m.pose(px,py,.126,.95,yaw);
  cars?.push({x,y,u:cos(yaw),v:sin(yaw)});
  vehicle(m,tone,c,wide)
 }
 function vehicle(m,tone,c,wide){
  const b=m.box.bind(m);
  if(wide){
   b(0,0,0,2.65,1.32,0,'564b43');
   b(0,0,.15,2.55,1.22,.48,tone);b(-.17,0,.63,1.58,1.07,.51,ink);
   b(-.17,0,1.16,1.51,1.12,0,tone);
   return
  }
  m.disk(.05,.07,.005,1.53,.737,'564b43',12);
  b(0,0,.16,2.56,1.23,.42,tone);
  b(-.11,0,.57,2.22,1.15,.13,tone);
  // Sloping windscreens, roof pillars and trim.
  for(let j of [-1,1]){
   m.f(j===1?'648993':'386170',1,[j*.94-.12,-.562,.60],[j*.94-.12,.562,.60],[j*.57-.18,.465,1.09],[j*.57-.18,-.465,1.09]);
   m.f('3b5963',1,[-1.05,j*.57,.59],[.83,j*.57,.59],[.39,j*.47,1.07],[-.75,j*.47,1.07]);
   b(-.18,j*.506,.64,.09,.124,.46,tone);b(.617,j*.63,.646,.18,.13,.11,tone);
   b(1.27,j*.386,.365,.08,.275,.148,'fff1bf');b(-1.276,j*.394,.35,.08,.30,.177,'e74326');
   for(const pos of [-.824,.824]){
    let hub=[pos,j*.664,.239];
    for(let k=0;k<8;k++){
     let p=a=>[pos+.233*cos(a),j*.669,.239+.233*sin(a)],a=k*.25*PI;
     m.f('263542',1,hub,p(a),p(a+.25*PI));
    }
    b(pos,j*.675,.156,.166,.028,.163,'b8c2bd')
   }
  }
  b(-.17,0,1.045,1.21,1.014,.105,tone);b(.86,0,.62,.64,1.18,.048,tone);
  b(1.29,0,.223,.055,.54,.15,'23394a');b(-1.3,0,.274,.04,.341,.14,'fff5ce');
  if(c===4)b(0,0,1.15,.37,.656,.22,'fff6b8');
 }
 function traffic(city,wide,t,homes=0,rain=false,cars,box,high=false){
  if(!city)return Dongjiang.traffic(t,box,vehicle,cars,high);
  const m=new District(city),b=m.box.bind(m);
  const colors=['f9be33','dd5539','fffaec','4a99a1','f99359'];
  const reach=wide?84:47;
  let j=0;
  if(city!==5)for(const [axis,at,start,end] of lanes(city,wide)){
   if(abs(at)>(wide?50:12))continue;
   j++;
   const lo=max(start+1.5,-reach),hi=min(end-1.5,reach);
   // Both axes use the same clock. A car reaches a junction halfway
   // between two cars on the crossing road. Short blocks slow traffic.
   for(const sign of [1,-1])for(let i=-2;i<=2;i++){
    const phase=4.65*t+(axis?15:0)+sign*.79+sin(2*at+city)+sign*(j%2)*30;
    const u=9+sign*(phase%60+i*60),s=axis?u:northing(city,u);
    if(s<lo||s>hi)continue;
    const lane=at+(axis?1:-1)*sign*(city===2?.96:1.14);
    const hue=city===4?gold:colors[(Math.abs(i-floor(phase/60))+j+(sign===1?0:2))%5];
    carBody(m,hue,city,axis,sign,s,lane,cars,wide)
   }
  }
  if(city!==5&&!wide)courier(m,city,t);
  if(city>0&&city<5&&!wide&&homes)Quay.neighbors(m,min(4,homes),t,city===1);
  if(city===4){
   m.locate(0,0);
   for(let k=0;k<13;k++)b(-4.6+sin(k*11.7)*4.2,-20.3+cos(k*8)*3.15,.073,1+.61*sin(k+t*1.6),.094,0,'adedda');
   if(wide)for(let k=0;k<25;k++)b(58+sin(k*19.7)*3.62,cos(k*7.8)*49,-1.36,.11,2+.88*sin(k+t*1.6),0,'a5d8e2')
  }
  if(city===2||city===4)return m.seal();
  if(city===5){
   // A spotted ray glides across the lagoon, with two small shoals.
   const phase=t*.43,ax=6+5*cos(phase),ay=22.2+3.6*sin(phase);
   m.locate(ax,ay,-.86,1,phase+PI/2);
   for(const k of [-1,1]){
    m.f('176d82',1,[1.2,0,0],[.78,2*k,.32*sin(t*2.7)],[-1,0,0]);
    m.f('236675',1,[.44,0,.04],[-.32,.57*k,.04],[-1.78,0,.03])
   }
   m.stripe(-.93,0,-2.6,.32*sin(t*2.7),0,.12,'25677a');
   m.locate(0,0);
   for(const k of [-1,1])for(let i=0;i<8;i++){
    const x=-11+i*1.52+5.4*cos(t*.64+i*.12),y=k*(14.34+sin(2.36*i)+.76*cos(t+4.9*i));
    m.disk(x,y,-.82,.43,.18,i%3?'177588':'f7c354',5)
   }
   for(let i=0;i<85;i++){
    const x=sin(i*7.73)*reach+1.39*sin(t+i*.71),y=cos(i*4.1)*reach;
    b(x,y,-1.07,.9+.76*sin(i+t*1.21),.096,0,'8de5dc')
   }
  }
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
    b(0,0,.58,.09,.09,2.99,wood);
    m.f(v===1?'f5634a':white,1,[-1.52,0,.75],[0,0,.75],[0,0,3.48]);
    m.f(white,1,[1.31,0,.75],[0,0,.75],[0,0,2.93]);continue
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
  // Tiny paired flashes travel across the channel, behind the boats.
  for(let i=0;i<13;i++){
   const x=15*sin(i*4.16)+.25*sin(t+i),y=channel(city,x)+(plans[city].radius-1.4)*sin(i*2.33);
   const r=max(0,.42*cos(2.4*t+i*1.56));
   if(r<.13)continue;
   m.stripe(x-r,y,x+r,y,-1.285,.1,'fcffed');
   m.stripe(x,y-r*.72,x,y+r*.72,-1.285,.095,'d2fff9')
  }
  if(!city&&homes)Quay.neighbors(m,homes,t,rain);
  return m.seal()
 }

 function lampLocations(){
  const lamps=Dongjiang.lights;
  // Coordinates correspond to the modelled lantern cables, hutong gate,
  // river rail, park globes and channel markers. Deform with the street.
  return [lamps,
   [-11.62,-7.7].flatMap(x=>[1,3,5,7].map(i=>[x,5.31+.923*i,4.46-.69*sin(i*PI/8),1.65])),
   [-3,-1,1,3].map(i=>[-12+i*1.42,4.73,2.76+.041*i*i,2.2]),
   [0,2,4,6,8].map(i=>[-6+i*1.29,-6.65,1.21,1.85]),
   [[-4.6,-7.64,3.42,2.45],[3.1,-7.64,3.42,2.45],[-7.43,3.37,2.15,2],[-7.43,5.89,2.15,2]],
   [[-6.3,-9.41,.32,1.85],[6.3,-9.41,.32,1.85]]
  ].map((row,c)=>c?row.map(([x,y,z,r])=>[...bend(c,x,y),z,r]):row);
 }
 let nightLights=lampLocations();
 function skyAt(c,clock){
  const current=WalkClock.sky(floor(clock/WalkClock.period));
  const {phase,slot}=current;
  return {...current,city:c,night:phase===3,evening:phase===2,early:phase===0,
   snow:c===2&&[1,4,6,11].includes(slot),mist:c===3&&[0,4,5,8].includes(slot),
   leaf:c===4&&phase!==3,lagoon:c===5,
   rain:c===0?current.rain:c===1&&current.phase!==2&&current.slot!==5}
 }
 function riverTerrain(box){return Dongjiang.join(Object.values(Dongjiang.layers(seed,box)))}
 return {riverTerrain,configure,span,districts,profiles,ground,meadow,traffic,sites,get nightLights(){return nightLights},skyAt}
})();
