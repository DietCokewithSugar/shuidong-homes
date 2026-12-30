// Climbing tea gardens. Coordinates follow the local downstream (+Y) axis.
// The four falls use the same crest, drop and apron for the bed and spray.
const TeaValley=(()=>{
 const {sin,cos,PI,max,min}=Math;
 const falls=[[-52,5.2],[-28,3.56],[-7,2.92],[14,2.22]];
 const course=[[-56,3],[-52,5],[-46,4],[-39,-1],[-32,-10],[-28,-12],[-23,-14],[-17,-12],[-11,-8],[-6,-7],[0,-8],[6,-13],[14,-16],[22,-14],[30,-15],[36,-14],[41,-10],[47,-3]];
 const blend=(a,b,t)=>a+(b-a)*t;
 function xAt(y){
  for(let i=1;i<course.length;i++){
   const [p,a]=course[i-1],[q,b]=course[i];
   if(y<=q)return blend(a,b,max(0,(y-p)/(q-p)))
  }
  return 0
 }
 function level(y){
  let z=.22+max(0,44-y)*.016;
  for(const [k,d] of falls)z+=d*min(1,max(0,(k+1.55-y)/1.55));
  return z
 }
 function build(m,detail){
  const b=m.box.bind(m),trail='f5d18d',bone='ffe9be';
  // Low irregular rock rings, also used for the wooded ridge.
  function rock(x,y,z,r,h,tone,n=4){
   const p=i=>{const a=2*PI*i/n+.32,dx=cos(a)*r,dy=sin(a)*r;
    return [[x+dx,y+dy,z],[x+.56*dx-r*.08,y+.61*dy,z+h*(.61+.12*sin(i))]]};
   for(let i=0;i<n;i++){
    const [a,c]=p(i),[d,e]=p(i+1),s=.81-.17*cos(2*PI*(i+.5)/n);
    m.f(tone,s,a,d,e,c);m.f(tone,s+.28,c,e,[x-r*.18,y+.12*r,z+h])
   }
  }
  // Green shoulders fill the ravine down to the meadow.
  const ys=[...new Set([...course.map(p=>p[0]),...falls.flatMap(([y])=>[y+1.55,y+2.8])])].sort((a,b)=>a-b);
  function edge(y,u){
   const bank=max(0,min(1,(46-y)/6)),outer=y< -39?15:9;
   const x=xAt(y),z=level(y),r=2.15+.35*cos(y*.68);
   return [[x,y,z],[x+u*r,y,z],[x+u*(r+1.65),y,z+.52*bank],
    [x+u*(r+2.15),y,z+.81*bank],[x+u*outer,y,.09]]
  }
  for(let i=1;i<ys.length;i++){
   const y=ys[i-1],Y=ys[i],drop=level(y)-level(Y)>.45;
   for(const u of [-1,1]){
    const a=edge(y,u),c=edge(Y,u);
    for(let j=0;j<4;j++)m.f([drop?'9de6e5':'2eafbb','82d6c4','74963d','85b842'][j],1,a[j],c[j],c[j+1],a[j+1]);
    if(i%3||detail)rock(a[1][0]+1.17*u,y,level(y)-.14,1.42+.48*cos(y),2.03+.55*sin(y+i),['b7aa90','9a967f','b6b397'][i%3]);
    if(detail&&!drop&&i%2)rock(c[1][0]+.52*u,Y-.46,level(Y)-.06,.69,.93,'d1bf9b',4)
   }
  }
  for(const [y] of falls){
   const x=xAt(y),z=level(y),w=xAt(y+1.55),l=level(y+1.55);
   for(let j=0;j<6;j++){
    const a=-2+j*.66,c=a+.42+.12*cos(j);
    m.f(j%2?'fffef1':'b4f6ef',1,[x+a,y+.025,z+.04],[x+c,y+.025,z+.04],[w+c,y+1.73,l+.04],[w+a,y+1.73,l+.04])
   }
   m.disk(w,y+2,l+.05,2.3,.89,'c1f6e7',9);
   for(let s of [-1,1])rock(x+3.79*s,y-.21,.13,2.46,z+1.4,'908e73',5)
  }
  for(const [x,y,r,h] of [[-21,-46,13,16],[-7,-51,10,20],[14,-53,8,18],[2,-55,7,22],[24,-48,10,13],[31,-40,7,10],[-31,-40,7,12]]){
   rock(x,y,.08,r,h,'438648',6);
   if(x!==2)rock(x+2,y+4,.09,r*.62,h*.76,'75a737',5)
  }
  // A stone cleft encloses the spring at the head of the ravine.
  rock(7.9,-56.38,.06,4.79,19.04,'5c8a4b',6);
  rock(3.5,-58.36,.06,3.39,18.8,'679a4e',5);
  // Contour strips rise independently of the stream, leaving an earthen
  // retaining wall, a narrow footpath and rows of different tea cultivars.
  function field(rows,side){
   const n=detail?14:8;
   const point=(j,i)=>{
    const [y,extent,z,inside]=rows[j],t=i/n;
    const u=inside??xAt(y)+side*4.85;
    const f=sin(t*PI),v=y+f*(2.47*sin(6*t+.28*j+side)+.72*j);
    return [blend(u,extent,t),v,z]
   };
   for(let j=0;j<rows.length-1;j++){
    const [,,z]=rows[j],low=rows[j+1][2],tone=['a4d333','d4df3b','bdd72f','9bc339'][j%4];
    const at=(i,t,h=0)=>{
     const a=point(j,i),d=point(j+1,i);
     return [blend(a[0],d[0],t),blend(a[1],d[1],t),z+h]
    };
    for(let i=0;i<n;i++){
     const a=at(i,0),c=at(i+1,0),d=at(i+1,1),e=at(i,1);
     const down=([x,y])=>[x,y,low-.01];
     m.f(tone,.962+.043*sin(2.83*i/n-.3*j),a,c,d,e);
     m.f('627d2b',.96,e,d,down(d),down(e));
     m.f('e7df70',1,at(i,1,.03),at(i+1,1,.03),at(i+1,.912,.03),at(i,.912,.03));
     if(detail)for(const t of [.17,.404,.638]){
      m.f('86ac30',.98,at(i,t,.036),at(i+1,t,.036),at(i+1,t+.065,.036),at(i,t+.065,.036))
     }
     if(!j)m.f('769b37',1,a,c,[c[0],c[1],.05],[a[0],a[1],.05])
    }
    for(const i of [0,n]){
     const a=at(i,0),c=at(i,1);
     m.f('759936',1,a,c,[c[0],c[1],.06],[a[0],a[1],.06]);
     const dx=i?-.7:.7;
     m.f(trail,1,a,c,at(i+dx,1,.045),at(i+dx,0,.045))
    }
   }
  }
  field([[-44,26,10.7],[-38,32,9.65],[-32,34,8.44],[-25,36,7.29],[-18,35,6.12],[-11,33,4.78],[-6,30,.18]],1);
  field([[-35,-29,9.65],[-29,-33,8.35],[-22,-35,7.11],[-15,-36,6.05],[-7,-35,5.21],[0,-34,4.11],[8,-34,3.12],[15,-32,2.13],[23,-28,1.28],[28,-24,.19]],-1);
  field([[9,32,3.61],[15,35,2.98],[22,31,2.34],[29,29,1.77],[35,21,1.12],[42,13,.63],[48,9,.13]],1);
  // Lower millpond, broad at the mouth then narrowing between reeds.
  for(const [x,y,r,s] of [[-3,51,12.7,7.8],[3.5,54,9.1,7.9],[-9,46,7.6,5.3]]){
   m.disk(x,y,.14,r,s,'e5d284',14);m.disk(x,y,.18,r-.67,s-.74,'7bc89a',14);
   m.disk(x,y,.24,r-1.54,s-1.48,'35a7b3',14)
  }
  for(const [x,y,r] of [[-11,54,2.3],[-9,55,1.52],[9,50,1.16],[11,51,1.91],[-16,42,2.41],[-15,44,1.4]]){
   rock(x,y,.08,r,r*1.2,'b6ac89',4)
  }
  // Courtyard farm on a level shelf. Split roofs have a darker fascia.
  const Z=4.07;
  b(15.5,1,.11,30.6,17.5,Z-.11,'a79a53');
  b(15.5,1,Z,30.62,17.55,.08,'efcf8a');
  function hut(x,y,r,d,h,c){
   const z=Z+.1,H=z+h;
   b(x,y,z,2*r,2*d,h,'fff0ce');
   b(x,y,z,2*r+.3,2*d+.3,.52,'915936');
   b(x,y+d,z,2*r,.28,h*.91,'9d552c');
   b(x,y+d+.17,z,.88*r,.06,h*.77,'674529');
   for(const s of [-1,1]){
    b(x+s*r*.69,y+d+.21,z+h*.29,r*.38,.08,h*.42,'376062');
    if(detail)for(const t of [-1,1])b(x+s*r*.69+t*r*.085,y+d+.31,z+h*.29,.115,.11,h*.42,'f5c171');
    if(detail){
     for(const t of [.38,.94])b(x+s*t*r,y+d+.32,z,.26,.29,h,'6e402b');
     m.leaf(x+s*r*.69,y+d+.64,z+h-.97,.44,1.03,'ef532a',5);
     m.f('724c39',1,[x+s*r,y-d,H],[x+s*r,y+d,H],[x+s*r,y,H+1.83])
    }
    const p=(u,v)=>[x+u*(r+.64),y+s*(d+.79)*v,H+(1-v)*1.83];
    m.f(c,s===1?1:.78,p(-1,0),p(1,0),p(1,1),p(-1,1));
    m.f('6c4534',1,p(-1,1),p(1,1),[x+r+.64,y+s*(d+.79),H-.37],[x-r-.64,y+s*(d+.79),H-.37]);
    if(detail)for(let i=-.9;i<1;i+=.149){
     const rise=([u,v,z])=>[u,v,z+.038];
     m.f(c,1.21,...[p(i,0),p(i+.043,0),p(i+.043,1),p(i,1)].map(rise))
    }
   }
   b(x,y,H+1.79,2*r+1.62,.46,.28,'62503d')
  }
  hut(8,-3.7,4.6,3.03,4.17,'58605b');
  hut(21,-3.4,5.1,3.13,4.72,'5c5650');
  hut(12,5,4.44,2.58,3.51,'8d6645');
  // An open-sided drying rack and tea baskets.
  for(let i=0;i<3;i++){
   b(22,3.8+i*1.47,Z+.12,7.9,1.18,.87,'a76630');
   b(22,3.8+i*1.47,Z+1,7.59,.98,.11,'efcc48')
  }
  if(detail)for(const x of [18.07,25.93]){
   for(const y of [3.39,7.07])b(x,y,Z+.2,.21,.21,2.36,'87432a');
   b(x,5.34,Z+2.34,.23,4.14,.22,'bd7534')
  }
  // Footbridge. The arch ring and parapet follow the same spring curve.
  const deck=(u,v,d)=>[-15+10.3*u,31+v,max(.08,.49+3.37*(1-u*u)+d)];
  const count=detail?16:8;
  for(let i=0;i<count;i++){
   const a=2*i/count-1,c=a+2/count;
   m.f(bone,1,deck(a,-2,0),deck(c,-2,0),deck(c,2,0),deck(a,2,0));
   for(const j of [-1,1]){
    const v=j*2;
    m.f('c88d5a',1,deck(a,v,0),deck(c,v,0),deck(c,v,-.92),deck(a,v,-.92));
    m.f('f0c58b',1,deck(a,v-.27,1.39),deck(c,v-.27,1.39),deck(c,v+.27,1.39),deck(a,v+.27,1.39));
    m.f('ffe6bd',1,deck(a,v,1.06),deck(c,v,1.06),deck(c,v,1.39),deck(a,v,1.39));
    if(i%(count/8)===0||i===count-1){
     const [x,y,z]=deck(i===count-1?c:a,v,0);
     b(x,y,z,.53,.53,1.68,'b0804c');
     if(detail)b(x,y,z+1.64,.58,.58,.17,'d1a976')
    }
   }
  }
  // A narrow path climbs from the bridge to the drying yard.
  for(const [x,y,z,A,B,Z] of [[-25,31,.47,-29,30,.25],[-29,30,.25,-36,34,.09],
    [-4.72,31,.53,-3.36,31,2.28],[-3.36,31,2.28,-7.67,21,2.92],[-7.67,21,2.92,-6.74,14,3.89],[-6.74,14,3.89,.5,7,4.25]]){
   const k=.95/Math.hypot(x-A,y-B),dx=k*(B-y),dy=k*(x-A);
   m.f('f8d48d',1,[x+dx,y+dy,z],[x-dx,y-dy,z],[A-dx,B-dy,Z],[A+dx,B+dy,Z]);
   for(const u of [-1,1])m.f('9d7339',.96,[x+dx*u,y+dy*u,z],[x+dx*u,y+dy*u,.09],[A+dx*u,B+dy*u,.09],[A+dx*u,B+dy*u,Z])
  }
  // Compact groves on the ridge and around the farm yard.
  function grove(x,y,z,r,i,pink=false){
   if(detail||pink)b(x,y,.1,.22*r,.22*r,z+r*1.47,'7b5329');
   else if(z>1)m.f('6b7231',1,[x-.42,y,.1],[x+.42,y,.1],[x+.36,y,z+1.25*r],[x-.36,y,z+1.25*r]);
   const colors=pink?['ee8587','ffafaf','ffc9bd']:['428340','73a737','679923'];
   if(detail||pink){
    for(const u of [-1,1])m.leaf(x+u*.62*r,y-u*.33*r,z+.55*r,.82*r,1.48*r,colors[u+1],4)
   }
   m.leaf(x,y,z+((detail||pink)?.91:.01)*r,r,r*(detail||pink?1.84:2.46),colors[i%3],4)
  }
  for(const [x,y,z,r] of [[3,6,4.16,2.5],[-11,20,1.48,2.06],[28.3,1.33,4.16,2.1],[16,-14,6.18,2.67]])grove(x,y,z,r,1,true);
  const clusters=[[-26,-49,6],[-29,-39,7],[-14,-49,9],[19,-50,7],[26,-43,7],[-32,29,.16],[-27,40,.17],[19,45,.15],[-18,53,.09],[30,23,.19],[33,12,.16]];
  for(const [x,y,z] of clusters)for(let j=0;j<3;j++)grove(x+3.14*cos(j*2.2),y+3.21*sin(j*2.2),z,1.98+.98*sin(3+x+7*j),j);
  if(detail){
   for(let j=0;j<9;j++){
    b(17.35+j*1.52,9.54,Z+.1,.22,.22,1.12,'935127');
    b(17.35+j*1.52,9.54,Z+1.21,.27,.27,.1,'f8e1a2');
   }
   for(const h of [.62,1])b(23.52,9.54,Z+h,12.54,.146,.16,'d49146');
   for(let j=0;j<6;j++)m.leaf(29.41,-5.2+j*.85,Z+.13,.85,1.6+.21*j,['84ad34','509346','a9c942'][j%3],4);
   for(let j=0;j<10;j++)m.leaf(31.46,9.69-j*1.24,.06,1.54,2.34+1.46*sin(j*1.76),j%2?'4d921f':'8dbc38',4)
  }
  // Slender bamboo below the mountain ridge.
  for(const [x,y,z] of [[-20,-36,6],[13,-44,8],[-3,-5,4],[1,-12,4],[17,34,.88],[-23,44,.11],[16,48,.16]]){
   for(let j=0;j<(detail?5:3);j++){
    const a=x+2.06*cos(j*2.4),c=y+2.12*sin(j*2.4),h=7.62+2.18*cos(y-j*3.37);
    const tone=j%2?'48772d':'73a331';
    m.f(tone,1,[a-.23,c,z],[a+.23,c,z],[a+.25,c,z+h],[a-.27,c,z+h]);
    for(let k=0;k<(detail?8:5);k++){
     const angle=k*2.4,l=.74+.32*cos(k),r=2.3-.46*sin(j*4.35);
     const u=cos(angle),v=sin(angle),dx=r*u,dy=r*v,H=z+h;
     const center=[a+.54*dx,c+.54*dy,H+.93],tip=[a+dx,c+dy,H-1.21-.61*sin(k)];
     m.f('a2c63b',1,[a,c,H-.28],center,tip);
     m.f('93b82e',l,center,[a+.54*dx+v*.87,c+.54*dy-u*.87,H+.69],tip);
     if(detail)m.f('75ae2c',1,[a,c,H-.28],[a+.4*dx-v*.77,c+.4*dy+u*.77,H+.44],tip)
    }
   }
  }
 }
 function flow(m,t){
  for(const [y,d] of falls){
   const z=level(y),x=xAt(y),w=xAt(y+1.55);
   for(let i=0;i<7;i++){
    const a=(.96*t+i*.427)%1,u=i*.54-1.68;
    const at=(p,dx)=>[blend(x,w,p)+u+dx,y+1.72*p,z-(d+.022)*p+.105];
    const h=min(a+.257,1);
    m.f('fffdf1',1,at(a,0),at(a,.16),at(h,.16),at(h,0));
    const h0=level(y+1.55);
    m.disk(w+u,y+1.84+a*.93,h0+.071,.23+.22*a,.25,'f4fff4',6);
    const cx=w+u*(1.04+a*.23),cy=y+1.77+a*.91,cz=h0+4*a*(1-a)*(.47+.35*sin(i));
    m.f('ddfaf9',1,[cx-.14,cy,cz],[cx+.14,cy,cz],[cx,cy,cz+.27])
   }
  }
  for(let i=0;i<31;i++){
   const y=-48+((t*3+i*14.73)%91),x=xAt(y)+1.41*sin(i*7);
   if(falls.some(([f])=>y>f-.8&&y<f+2.46))continue;
   const z=level(y)+.045;
   m.stripe(x,y,x+xAt(y+.84)-xAt(y),y+.84,z,.13,'bdf2e8')
  }
  for(let j=0;j<6;j++){
   const x=.6+sin(.82*t+j*1.7)*3.29,y=48+j*1.25;
   m.stripe(x-.89,y,x+.8,y,.267,.15,'82d6d5')
  }
 }
 return {build,flow}
})();
