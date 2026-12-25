// From a converted garage to the spire, and from a shack to a lagoon palace.
// All dimensions are parcel-local. The map and the trophy view share this kit.
const Resorts=(()=>{
 const {sin,cos,PI,abs,hypot,max}=Math,tau=2*PI;
 const ivory='fff1cf',milk='fffbe9',sand='ffda8b',sun='ffb938',gold='ef9b31',copper='b56139',
  rust='ac5037',brick='843c33',timber='945533',ink='283649',night='21445b',blue='3988a4',
  sky='90d9e4',pool='39cfc9',lagoon='179d9b',sea='247d84',leaf='57aa58',lime='a1cf5f',
  hibiscus='fb6154',tile='567686',glass='347088',cedar='ca8150';
 const point=(x,y,z,r,a)=>[x+cos(a)*r,y+sin(a)*r,z];
 function kit(m,lod){
  const face=m.f.bind(m);
  // Both cameras see the positive X/Y faces. Keep second-order trim cheap in LOD.
  function box(x,y,z,w,d,h,c){
   const a=x-w*.5,b=x+w*.5,u=y-d*.5,v=y+d*.5,k=z+h;
   if(w*d>0)face(c,1.04,[a,u,k],[b,u,k],[b,v,k],[a,v,k]);
   if(h>0){
    if(w)face(c,.97,[a,v,z],[b,v,z],[b,v,k],[a,v,k]);
    if(d)face(c,.8,[b,u,z],[b,v,z],[b,v,k],[b,u,k])
   }
  }
  // Struts with a square section, transom bars, railings, trunks and pipes.
  function bar(a,b,r,c){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=hypot(dx,dy),n=hypot(d,dz)||1;
   const u=d?dy/d:0,v=d?-dx/d:1;
   const edge=(p,s,h)=>[p[0]+r*(s*u+v*h*dz/n),p[1]+r*(s*v-u*h*dz/n),p[2]+r*h*d/n];
   const l=edge(a,-1,1),q=edge(a,1,1),L=edge(b,-1,1),Q=edge(b,1,1);
   face(c,1.04,l,q,Q,L);face(c,.84,q,Q,edge(b,1,-1),edge(a,1,-1));
   face(c,.93,l,L,edge(b,-1,-1),edge(a,-1,-1))
  }
  // Open frustums allow multiple bands to share a ring.
  function cone(x,y,z,r,R,h,c,n=lod?6:12,shade=c){
   for(let i=0;i<n;i++){
    const a=i*tau/n,b=a+tau/n,tint=.95-.12*cos(a)+.06*sin(a);
    face(i%2?shade:c,tint,point(x,y,z,r,a),point(x,y,z,r,b),point(x,y,z+h,R,b),R?point(x,y,z+h,R,a):undefined)
   }
  }
  function drum(x,y,z,r,h,c,n=lod?6:12){
   cone(x,y,z,r,r,h,c,n);m.disk(x,y,z+h,r,r,c,n)
  }
  // A bevelled cutout, e.g. a metal sign or a fan crown.
  function emblem(x,y,z,points,c,depth=.17){
   for(let i=0;i<points.length;i++){
    const move=([u,v],d)=>[x+u,y+d,z+v],a=points[i],b=points[(i+1)%points.length];
    face(c,.94+.09*cos(i),[x,y+depth+.07,z],move(a,depth),move(b,depth));
    if(!lod)face(c,.71,move(a,depth),move(a,0),move(b,0),move(b,depth))
   }
  }
  function star(x,y,z,r,c){
   emblem(x,y,z,Array.from({length:10},(_,i)=>{
    const a=i*PI/5,k=(i%2?.45:1)*r;return [k*sin(a),k*cos(a)]
   }),c)
  }
  function parasol(x,y,z,k,c){
   box(x,y,z,.1*k,.1*k,k*1.43,timber);
   cone(x,y,z+1.16*k,.87*k,0,.43*k,c,lod?8:12,milk);
   if(!lod)box(x,y,z+1.55*k,.12,.12,.15,sun)
  }
  function upgrade(beach,lv){
   if(!lv)return;
   const z=beach?.42:.25,x=3.98,y=3.87,col=beach?cedar:ink;
   if(beach)drum(x,y,.07,.53,.35,timber,6);
   box(x,y,z,.18,.18,1.83,col);
   box(x,y,z+1.72,.56,.56,.56,'ffe968');box(x,y,z+2.28,.68,.68,.13,col);
   if(lv<2)return;
   box(x,y-1.18,z,.84,1.53,.51,beach?'fff9e1':rust);
   m.leaf(x,y-1.18,z+.36,.49,.94,leaf,lod?3:7);
   if(!lod)for(const p of [-.2,.2])m.leaf(x+.18,y-1.17+p,z+1,.19,.33,hibiscus,4);
   if(lv<3)return;
   box(x,y,z+2.38,.12,.12,1.39,sun);
   face(hibiscus,1,[x,y,z+3.72],[x-1.43,y,z+3.58],[x-1.23,y,z+2.91],[x,y,z+3.02]);
   if(lv<4)return;
   box(x,y,z+2.41,.88,.88,.17,sun);
   box(x,y,z+.15,.36,.36,1.29,gold);
   box(x,y-1.18,z+.44,.93,1.57,.12,sun);
   if(lv===5)star(x,y,z+3.81,.79,'ffdc48')
  }
  return {m,lod,box,bar,face,cone,drum,emblem,star,parasol,upgrade}
 }
 function offices(k,t,lv){
  const {m,lod,box:b,bar,face,cone,drum,star,emblem,parasol}=k;
  const wall=lv?ivory:'d5cfbf',lights=lv?'ffda78':'c2f1fd';
  b(0,0,0,9.8,9.8,.25,'c8bbaa');
  b(-.2,-.2,.25,8.74,8.2,0,'ab907c');
  if(!lod){
   for(let i=-4;i<=4;i++){
    b(i,4.4,.26,.96,.87,0,'ead9b8');
    b(4.4,i,.26,.87,.96,0,'dfc8ac')
   }
   b(0,4.88,.27,9.72,.035,0,'fff0c8')
  }
  function maple(x,y,z,h,orange=false){
   b(x,y,z,.19,.19,h*.71,timber);
   m.leaf(x,y,z+h*.42,h*.25,h*.67,orange?'ec8036':'9dab58',lod?4:7);
   if(!lod){
    m.disk(x,y,z+.025,.69,.56,'ad9574',8);
    m.leaf(x+.24,y+.1,z+h*.43,h*.196,h*.43,orange?'ffa12a':'bcc865');
    m.leaf(x-.29,y-.1,z+h*.6,h*.17,h*.45,orange?'fdba43':'9fc655')
   }
  }
  maple(-4,3.48,.27,3.48,true);
  if(!lod){
   maple(4,-3.89,.27,3.23);
   b(-2.68,3.93,.27,1.34,.5,.54,cedar);b(-2.68,3.74,.81,1.34,.1,.48,timber)
  }
  // A curtain wall with two lit elevations, alternating tenant windows and
  // a visible service roof. Thin window strips use two triangles per surface.
  function block(x,y,z,w,d,h,c,trim,rows,cols,glow=glass){
   const X=x+w/2,Y=y+d/2;
   b(x,y,z,w,d,h,c);
   for(let i=0;i<rows;i++){
    const s=h/rows,Z=z+(i+.18)*s;
    for(const side of [0,1]){
     const n=lod?Math.min(cols,3):cols,p=(side?d:w)/n;
     for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*p,width=p*(lod?.9:.8);
      const color=!lod&&(i*11+j*7+side*53)%6<2?lights:glow;
      if(side)b(X+.018,y+u,Z,0,width,s*.69,color);
      else b(x+u,Y+.018,Z,width,0,s*.69,color)
     }
    }
    if(!lod&&i%2===0)b(x,y,Z-.13,w+.13,d+.13,.12,trim)
   }
   b(x,y,z+h,w+.33,d+.33,.23,trim);
   b(x,y,z+h+.23,w-.44,d-.44,0,tile)
  }
  function entrance(x,y,z,w,c){
   b(x,y,z,w,.21,2.02,ink);b(x,y+.13,z,w*.85,.08,1.97,'639ba9');
   b(x,y+.2,z,.1,.12,1.98,c);b(x,y+.42,z+2.01,w+.48,1.06,.25,c);
   if(!lod)for(const s of [-1,1])b(x+s*w*.54,y+.79,z,.09,.09,2.01,c)
  }
  function tank(x,y,z,r){
   for(const i of [-1,1])for(const j of [-1,1])b(x+r*.5*i,y+r*.5*j,z,.12,.12,r*.87,ink);
   drum(x,y,z+.85*r,r,1.54*r,cedar);
   for(const d of [1.12,2.03])cone(x,y,z+r*d,1.05*r,1.05*r,.14,ink);
   cone(x,y,z+r*2.4,r*1.13,0,r*.63,ink)
  }
  if(!lod){
   // Planters, a curb drain and paving alongside the street.
   for(const y of [1.2,1.48,1.76,2.04])b(4.45,y,.28,.43,.12,0,tile);
   for(const x of [-3.16,-2.85,-2.54,-2.23])b(x,4.06,.81,.14,.45,.05,gold);
   if(t!==6)for(const i of [-1,1]){
    const x=i*2.94;
    b(x,3.04,.26,.91,.74,.46,ivory);
    m.leaf(x,3.04,.64,.57,.89,i<0?'76a358':'9ab35a',6);
    for(let j=0;j<3;j++)m.leaf(x+.25*sin(j*5),3.04+.29*cos(j*5),1.15,.14,.29,j===0?gold:hibiscus,4)
   }
  }
  // Roof fan covers and alternating metal vent grilles.
  function hvac(x,y,z,w,d){
   if(lod)return;
   b(x,y,z,w,d,.53,'8e9b9b');b(x,y,z+.53,w+.09,d+.09,.08,'bbbdb4');
   m.disk(x,y,z+.62,.35*w,.35*w,ink,9);
   for(let i=0;i<4;i++){
    const a=i*PI/2;
    face(tile,1,[x,y,z+.64],point(x,y,z+.64,w*.32,a),point(x,y,z+.64,w*.31,a+.99));
    b(x,y+d*.5,z+.12*i+.08,w*.74,.09,.047,ink)
   }
  }
  if(!t){
   // Sawtooth skylights and a red roll-up door on the converted garage.
   b(-.44,-.88,.26,6.92,6.05,3.42,rust);
   for(let i=0;i<3;i++){
    const x=-4.08+i*2.43;
    face('506374',1,[x,-4.02,3.68],[x+2.43,-4.02,4.84],[x+2.43,2.34,4.84],[x,2.34,3.68]);
    b(x+2.42,-.84,3.68,.08,6.39,1.15,lights);
    face(copper,.94,[x,2.34,3.68],[x+2.43,2.34,4.84],[x+2.43,2.34,3.68]);
    b(x+2.42,-.84,4.81,.18,6.47,.13,ink);
    if(!lod)for(let a=-3.8;a<2.3;a+=.55)bar([x,a,3.7],[x+2.44,a,4.86],.035,'89969e')
   }
   b(-1.7,2.21,.25,3.38,.16,2.85,ink);
   b(-1.7,2.31,.25,3.05,.09,2.69,'e97335');
   for(let i=0;i<3;i++){
    b(-2.68+i*.98,2.38,1.73,.82,.09,.63,night);
    b(3.04,-2.82+i*1.95,1.32,.09,1.46,1.58,lights);
    if(!lod)b(3.12,-2.82+i*1.95,1.32,.1,.12,1.58,ink)
   }
   if(!lod)for(let i=0;i<6;i++)b(-1.7,2.39,.43+i*.2,3,.05,.046,sand);
   entrance(1.45,2.21,.26,1.62,sun);
   b(-1.71,2.35,3.09,3.61,.58,.2,ivory);
   for(const x of [-2.48,-.91])b(x,3.48,.26,.09,2.1,0,milk);
   b(3.75,-1.51,.25,.99,1.64,1,sea);b(3.75,-1.51,1.25,1.1,1.74,.15,ink)
  }
  if(t===1){
   block(-.38,-.95,.26,6.12,5.79,6.86,rust,brick,3,4);
   b(-.38,-.95,7.36,6.66,6.3,.28,ivory);
   tank(-1.66,-1.85,7.64,1.14);
   entrance(-2.17,2,.26,1.52,hibiscus);
   for(let j=0;j<2;j++){
    const z=2.53+2.29*j;
    b(.88,2.59,z,2.9,1.12,.16,ink);
    b(.88,3.08,z+.84,2.91,.1,.1,ink);
    bar([-.38,3.33,z-2.17],[2.17,3.33,z+.06],.12,ink);
    for(let i=0;i<=6;i++){
     if(!lod)b(-.38+.425*i,3.3,z-2.17+.37*i,.41,.62,.12,ink);
     b(-.52+i*.46,3.07,z,.07,.07,.91,ink)
    }
    if(!lod)for(let i=0;i<4;i++){
     const x=-2.68+i*1.53;
     b(x,1.99,z+1.91,1.42,.21,.14,ivory);
     b(x,2,z+.35,.089,.14,1.52,brick)
    }
   }
   for(let j=0;j<2;j++)hvac(1.49,-1+j*1.23,7.64,1,1)
  }
  if(t===2){
   for(let i=0;i<3;i++){
    const x=i===1?1.06:-1.04,y=i===1?-.28:-1.16,z=.26+i*2.92;
    block(x,y,z,5.59,5.48,2.68,night,[cedar,ivory,sun][i],1,5,sky);
    if(i<2)for(const j of [-1,1])b(i===1?-3.44:3.38,-.74+j*2.06,.26,.25,.25,i?5.81:2.94,ink)
   }
   entrance(-.9,1.62,.26,2.44,cedar);
   for(let i=0;i<4;i++)b(-2.85+i*1.14,-2,10.57,.59,3.73,.17,cedar);
   for(const x of [-3.05,.76])for(const y of [-3.38,-.64])b(x,y,8.98,.16,.16,1.63,timber);
   parasol(.07,.34,8.99,.99,hibiscus);
   maple(1.92,3,.26,3.1)
  }
  if(t===3){
   block(-.39,-1.1,.26,6.76,5.81,6.5,wall,rust,3,6);
   b(-.39,-1.1,6.98,7.23,6.16,.3,night);
   for(const x of [-2.47,1.98]){
    b(x,-.62,7.27,.26,.27,3.55,ink);
    bar([x,-3.19,7.3],[x,-.64,10.19],.09,ink)
   }
   b(-.22,-.43,8.16,6.96,.43,3.72,ink);
   b(-.22,-.16,8.37,6.61,.14,3.31,'155772');
   // Movie marquee, lightbulbs, a comet and its three ribbons.
   for(let i=0;i<3;i++)bar([-3.17,.07,8.77+i*.52],[.99,.07,10.03+i*.42],.145,[hibiscus,sun,sky][i]);
   star(1.42,.25,10.46,1.72,'ffe657');
   if(!lod)for(let i=0;i<17;i++)for(const h of [8.29,11.74])b(-3.43+i*.4,-.115,h,.14,.18,.16,sand);
   hvac(2.22,1.08,7.29,.94,1.22);
   entrance(.17,1.91,.26,3.11,hibiscus);b(-.35,2.57,2.32,6.91,1.67,.5,hibiscus);
   if(!lod)for(let i=0;i<16;i++)b(-3.46+.42*i,3.44,2.41,.21,.09,.25,ivory)
  }
  if(t===4){
   block(-.51,-.65,.26,6.36,6.15,10.92,ink,sun,7,7,'547389');
   block(-1.54,-1.64,11.39,4,4,2.64,ink,gold,2,4,lights);
   entrance(.57,2.53,.26,2.82,sun);
   for(let j=0;j<4;j++){
    const x=-3.57+j*2.03;
    b(x,2.49,.27,.13,.12,10.95,sun);b(2.75,x,.27,.13,.12,10.95,copper)
   }
   // Crescent rising above the late-night brokerage.
   for(let i=0;i<12;i++){
    const q=j=>{const a=1.15+j*(tau-2.2)/12;return [.82+1.43*cos(a),2.2,13.19+1.47*sin(a)]};
    const inner=j=>{const p=q(j),s=sin(j*PI/12);p[0]+=.96*s;p[1]+=.13*s;return p};
    face('ffe47a',1,q(i),q(i+1),inner(i+1),inner(i))
   }
   b(.85,2.12,11.41,.19,.19,.73,gold);star(1.71,2.11,13.73,.62,ivory);
   hvac(-1.54,-1.31,14.26,1.39,1.64);
   if(!lod)for(let i=0;i<9;i++)for(let j=0;j<3;j++){
    if((i+j)%2===0)b(-3+i*.795,2.46,3.68+j*3.15,.23,.07,.14,'ffba56')
   }
  }
  if(t===5){
   block(-.36,-.49,.26,4.73,4.33,9.45,sky,wall,6,4,blue);
   for(const i of [-1,1]){
    b(-.33+i*3.04,1.62,.26,.46,.46,9.69,ivory);
    bar([-.33+i*3.04,1.62,6.12],[-.33+i*4.06,1.62,10.32],.19,gold)
   }
   block(-.36,-.5,9.87,7.79,6.4,3.36,ivory,sun,2,7,sea);
   b(-.36,-.49,13.48,8.01,6.64,.19,wall);
   entrance(-.39,1.69,.26,2.51,gold);
   if(!lod){
    for(const j of [-1,1])for(let i=0;i<3;i++)b(j*3-.33,-1.8+i*.72,13.68,1.17,.4,.12,'d6b984');
    for(const x of [-1.94,.76])b(x,1.73,.27,.21,.27,9.64,gold)
   }
   // Scales of justice.
   b(0,-.66,13.65,.26,.26,3.93,ink);m.leaf(0,-.66,17.36,.45,.83,sun,5);
   b(0,-.66,16.93,5.61,.24,.24,gold);
   for(const x of [-2.53,2.53]){
    for(const s of [-1,1])bar([x,-.66,17.09],[x+s*.94,-.66,15.09],.064,ink);
    cone(x,-.66,14.45,.21,1.08,.7,gold,8);m.disk(x,-.66,15.15,1.07,1.07,sun,8)
   }
  }
  if(t===6){
   for(let j=0;j<4;j++)b(-.25,-.34-j*.22,.26+j*.28,8.61-j*.27,8.64-j*.45,.28,ivory);
   block(-.25,-1.12,1.37,6.31,5.46,5.3,wall,'e8bf86',2,5,night);
   for(let j=0;j<6;j++){
    const x=-3.62+1.34*j;
    b(x,2.49,1.38,.63,.65,5.49,wall);
    b(x,2.49,6.3,.95,.94,.45,ivory);
    if(!lod){b(x,2.49,1.37,.89,.87,.36,'efc88e');b(x-.21,2.834,1.68,.11,0,4.65,'e7c28b')}
   }
   b(-.26,-.41,6.88,8.28,7.11,.73,sand);
   for(const s of [-1,1]){
    face('a15138',1,[-.26,3.07,9.97],[-.26+s*4.19,3.07,7.6],[-.26+s*4.19,-4.21,7.6],[-.26,-4.21,9.97]);
    face(ivory,1,[-.26,3.06,9.97],[-.26+s*4.19,3.06,7.6],[-.26,3.06,7.6]);
    bar([-.26,3.12,9.99],[-.26+s*4.19,3.12,7.6],.14,sun)
   }
   // Gilded bull's head with swept horns.
   m.leaf(-.26,3.55,7.44,1,2.47,sun,6);b(-.26,4.32,7.54,1.25,.69,.68,gold);
   for(const s of [-1,1]){
    b(-.26+s*.48,4.32,8.72,.16,.21,.18,ink);
    bar([-.26+s*.66,3.79,9.18],[-.26+s*1.91,3.79,9.11],.21,gold);
    bar([-.26+s*1.91,3.79,9.11],[-.26+s*2.33,3.79,10.03],.15,sun)
   }
   if(!lod){
    for(let i=-8;i<=8;i++){
     const x=-.26+i*.48;
     b(x,-.42,9.97-abs(i)*.27,.105,7.18,.064,'d48159')
    }
    for(const x of [-3.62,-2.28,-.94,.4,1.74,3.08]){
     b(x,2.49,6.13,.85,.86,.23,gold);b(x,3.17,7,.47,.17,.46,ivory)
    }
    for(let i=0;i<4;i++)b(3.04,-3.51+i*1.39,1.39,.36,.49,5.4,ivory)
   }
  }
  if(t===7){
   for(const s of [-1,1]){
    const x=2.61*s,Y=-.53+s*.51,h=s<0?16.75:13.44;
    block(x,Y,.26,3.01,5.11,h,night,sky,s<0?10:8,3,blue);
    for(const u of [-1,1]){
     b(x+u*1.37,Y+2.57,.26,.16,.18,h+.76,ivory);
     b(x+1.52,Y+u*2.44,.26,.16,.18,h+.76,wall)
    }
    entrance(x,Y+2.54,.26,1.45,ivory);
    b(x,Y,h+.46,2.53,4.84,.55,glass);b(x,Y-1,h+1,2.43,2.28,1.25,sky);
    b(x,Y-1,h+2.24,.14,.14,1.76,sun)
   }
   hvac(2.66,1.4,14.7,1.48,.82);hvac(-2.72,.28,18,1.44,.89);
   for(const z of [3.55,7.84,12.26]){
    b(0,-.34,z,2.54,2.18,1.1,sun);
    if(!lod){b(0,.78,z+.21,2.28,.07,.64,ink);bar([-1.11,.82,z],[1.11,.82,z+1.08],.061,ivory)}
   }
  }
  if(t===8){
   // Four stacked sky gardens, each cantilevered in a different direction.
   for(let i=0;i<4;i++){
    const x=[-.32,-1.22,1.06,-.9][i],y=[-.74,-.91,-.57,.34][i],z=.26+4.39*i,w=i?5.9:7.46;
    block(x,y,z,w,5.9,4.11,sea,ivory,3,5,'6ac0bc');
    for(const j of [-1,1]){
     b(x+j*(w*.5-.13),y+3,z,.19,.18,4.21,copper);
     if(!lod)for(let r=0;r<2;r++)b(x+w*.5+.03,y+j*(2.2-r*.9),z,.18,.21,4.15,sand)
    }
    if(i>0){
     const u=i===2?-3.25:3.01;
     b(u,-.75,z-.31,1.56,5.9,.34,wall);
     b(u,-.75,z+.03,1.16,5.53,.3,'76954f');
     for(const Y of [-2,.6])m.leaf(u,Y,z+.06,.8,1.7,Y>0?lime:leaf,lod?3:6)
    }
   }
   entrance(.22,2.33,.26,3.61,sand);
   b(-1.38,-.14,17.81,3.41,3.48,1.82,sea);
   b(-1.38,-.14,19.63,3.64,3.71,.29,ivory);
   if(!lod){parasol(.84,2,17.84,1.21,sun);maple(-3,2.43,17.83,2.11)}
  }
  if(t===9){
   let z=.26;
   const steps=[[7.7,4,2],[6.25,8.81,7],[5.18,2.85,2],[4.09,2.58,2],[2.57,1.39,1]];
   for(const [w,h,rows] of steps){
    const y=-.45;
    block(0,y,z,w,w*.93,h,'23485e',sun,rows,lod?1:Math.ceil(w),glass);
    for(const s of [-1,1]){
     b(s*w*.37,y+w*.465,z,.26,.4,h+.35,sand);
     b(w*.5,y+s*w*.34,z,.31,.29,h+.35,gold)
    }
    z+=h+.23
   }
   for(const s of [-1,1]){
    b(s*.66,2.59,4.47,.17,.22,10.44,sun);
    b(s*.66,2.59,14.91,.23,.35,.46,gold)
   }
   entrance(0,3.19,.26,3.71,sun);
   cone(0,-.45,z,1.45,.19,1.54,gold,8,sand);
   b(0,-.45,z+1,.16,.16,1.87,sun);
   star(0,-.46,22.22,1.52,'ffdc4c')
  }
 }
 function islands(k,t,lv){
  const {m,lod,box:b,bar,face,cone,drum,star,emblem,parasol}=k;
  const thatch='e6a558',straw='ffca77',shallow='65e2cb',water='39c7cf',deep='269fac';
  const beach=t<2,pier=lv?'edbb73':'d99b60',glass=lv?'72dadd':'4296a7';
  // Shallow reefs and wave facets soften the edge of the square plot.
  b(0,0,0,9.8,9.8,.12,water);
  if(beach){
   m.disk(-.25,-.16,.13,4.67,4.71,shallow,18);
   m.disk(-.41,-.41,.15,4.5,4.49,'fff0c1',18);
   m.disk(-.41,-.5,.17,4.12,4.16,'ffda95',17)
  }else{
   m.disk(-.44,-.82,.13,4.34,3.71,deep,14);
   m.disk(-.71,-.8,.14,4.02,3.21,'2eafb5',14)
  }
  for(let i=0;i<(lod?6:24);i++){
   const x=4.36*sin(i*2.6),y=4.58*cos(i*1.57+.23);
   b(x,y,.18,.43+.35*cos(i),.084,0,i%3?'bcffea':shallow)
  }
  function palm(x,y,z,h,r){
   const X=x-.26,Y=y+.06,Z=z+h;
   bar([x,y,z],[X,Y,Z],.125,timber);
   const n=lod?5:9;
   for(let i=0;i<n;i++){
    const a=tau*i/n,d=r*(.92+.07*cos(4*i)),u=sin(a)*d*.18,v=-cos(a)*d*.18;
    const p=point(X,Y,Z+.28*d,d*.44,a),l=[p[0]+u,p[1]+v,p[2]-.21],q=[p[0]-u,p[1]-v,p[2]-.21];
    const tip=point(X,Y,Z-(.29+.19*sin(i*5))*d,d,a);
    const c=[leaf,'2d9164',lime][i%3];
    face(c,1,[X,Y,Z],l,tip,q);
    if(!lod){face(c,1.12,[X,Y,Z],l,p);face(c,.87,p,q,tip);face(c,1.13,l,p,tip)}
   }
   if(!lod)for(let i=-1;i<2;i++)m.leaf(X+i*.17,Y+.14,Z-.31,.16,.33,i===0?gold:timber,4)
  }
  function planks(x,y,z,w,d){
   b(x,y,z-.21,w,d,.21,pier);
   for(const i of [-1,1])for(const j of [-1,1]){
    const u=x+i*(w/2-.18),v=y+j*(d/2-.18);
    b(u,v,.13,.22,.23,z+.09-.13,timber);
    if(!lod)b(u,v,z+.07,.25,.26,.12,milk)
   }
   if(!lod)for(let i=1;i<d/.38;i++)b(x,y-d/2+i*.38,z+.01,w,.025,0,'ac6b40')
  }
  // Miniature coral heads in water and low tropical flowers on land.
  if(!lod&&t!==9){
   for(const [x,y] of (beach?[[-2.94,1.24],[2.66,-1.66]]:[[3.51,-3.45],[-3.51,3.34]])){
    m.disk(x,y,.2,.81,.74,beach?'e6c680':'289e9c',8);
    for(let i=0;i<4;i++){
     const [X,Y]=point(x,y,.18,.33,i*PI*.5);
     m.leaf(X,Y,.18,.34,.36+i*.154,beach?i%2?leaf:lime:i%2?'39ae99':'63cac1',4)
    }
    m.leaf(x,y,.43,.32,.67,beach?hibiscus:'ffab88',5)
   }
  }
  function cottage(x,y,z,r,h,c,roof=thatch){
   const n=lod?6:10;
   drum(x,y,z,r,h,glass,n);
   for(let j=0;j<n;j++){
    const a=tau*j/n;
    if(lod&&cos(a)+sin(a)<0)continue;
    b(x+r*cos(a),y+r*sin(a),z,.13,.13,h,c)
   }
   cone(x,y,z+h,r*1.24,r*.56,r*.46,roof,n,roof===thatch?straw:roof);
   cone(x,y,z+h+r*.46,r*.58,0,r*.68,roof,n);
   if(!lod){
    cone(x,y,z+h-.15,r*1.25,r*1.23,.17,timber,n);
    cone(x,y,z+h+.31*r,r*.83,r*.78,.076,ivory,n);
    for(let i=0;i<n;i++)bar(point(x,y,z+h,r*1.25,i*tau/n),point(x,y,z+h+.47*r,r*.56,i*tau/n),.044,c)
   }
   b(x,y,z+h+r*1.13,.2,.2,.39,gold);
   if(lod&&t<6)b(x,y+r,z,.84*r,.13,h*.9,sea);
   if(!lod&&t!==8){
    for(const u of [-1,1]){
     b(x+u*.26*r,y+r*.99,z,.46*r,.07,.89*h,'356271');
     b(x+u*.26*r,y+r*1.01,z+.15*h,.37*r,.05,.66*h,sky);
     b(x+u*.14*r,y+r*1.03,z+.34*h,.045*r,.09,.2*h,gold)
    }
    b(x,y+r,z+.88*h,1.11*r,.39,.13,c)
   }
  }
  function chair(x,y,z,c){
   b(x,y,z,.74,1.57,.23,milk);b(x,y,z+.23,.61,1.42,.08,c);
   b(x,y-.64,z+.31,.68,.37,.17,ivory);
   if(!lod)face(milk,1,[x-.32,y+.22,z+.32],[x+.32,y+.22,z+.32],[x+.32,y+.48,z+.32],[x-.32,y+.48,z+.32])
  }
  function poolDeck(x,y,z,w,d){
   b(x,y,z,w,d,.41,ivory);b(x,y,z+.42,w-.27,d-.28,0,lagoon);
   b(x+.09,y,z+.43,w-.51,d-.48,0,water);
   b(x,y+d*.5,z,.97*w,.051,.44,sky);
   if(!lod)for(let j=0;j<5;j++)b(x+.29*w*sin(j*5),y+.29*d*cos(j*7),z+.44,.55,.07,0,milk)
  }
  function jetty(x,y,z){
   planks(x,(4.81+y)/2,z,1.61,4.81-y);
   if(!lod)for(const s of [-1,1])b(x+s*.71,(4.81+y)/2,z+.42,.084,4.81-y,.1,ivory)
  }
  if(t<=1){
   const x=t?-.73:-.4;
   planks(x,-.61,.53,5.77,4.98);
   if(!t){
    b(x,-1,.53,4.71,3.56,2.72,'4fb8a2');
    b(x,.84,.54,1.61,.19,2.17,timber);
    for(let i of [-1,1])b(x+i*1.62,.83,1.67,.98,.11,.87,night);
    for(let i of [-1,1])b(x+i*1.96,1.68,.53,.16,.16,2.61,ivory);
    for(let i of [-1,1]){
     const a=[x,-3.33,4.96],u=[x,-.3,4.96],l=[x+i*2.96,2.2,2.94],q=[x+i*2.96,-3.33,2.94];
     face(i===1?thatch:straw,.97,a,u,l,q);
     face(straw,1,u,l,[x,2.2,2.94]);
     if(!lod)for(let j=1;j<12;j++)bar([x,-3.33+j*.247,4.95],[x+i*2.96,-3.33+j*.456,2.95],.049,'facc7f')
    }
    b(x,-1.81,4.88,.19,3.19,.21,timber);
    b(x,2.2,2.86,6.01,.18,.18,timber);
    if(!lod)for(let i=0;i<10;i++)b(x-2.79+.62*i,2.18,2.62,.21,.22,.26,i%2?sun:hibiscus);
    if(!lod)for(let j=0;j<6;j++)b(1.96,-2.55+.58*j,1.48,.09,.48,.97,glass)
   }else{
    cottage(x,-1.16,.54,2.35,2.82,ivory,sea);
    b(x,1.29,1.12,3.49,.12,.15,milk);
    for(let j=-2;j<=2;j++)b(x+j*.78,1.29,.55,.12,.12,.58,milk)
   }
   palm(-3.33,.54,.34,t?5.62:4.83,1.29);palm(3.11,-1.24,.19,4.16,1.74);
   parasol(1.86,2.32,.18,1.32,t?gold:hibiscus);chair(1.03,2.84,.18,hibiscus);
   for(let j=0;j<3;j++)b(x-1.02,2.24+j*.53,.18,1.11,.41,.31-j*.1,cedar);
   if(t){
    m.disk(-1.73,4.11,.32,1.64,.46,hibiscus,10);m.disk(-1.73,4.11,.34,1.1,.29,sun,9);
    bar([-2.19,3.53,.33],[-1.21,4.72,.44],.052,timber)
   }
  }
  if(t===2){
   planks(-.63,-.73,1.14,6.56,6.22);
   cottage(-.99,-1.31,1.14,2.29,3.23,timber);
   jetty(-1.52,2.32,1.14);
   for(const y of [-1.96,1.92])b(2.45,y,1.14,.23,.23,2.73,cedar);
   for(let i=0;i<8;i+=lod?2:1)b(1.89,-2.09+.56*i,3.91,2.14,lod?.58:.26,.15,ivory);
   chair(.68,1.44,1.14,water);chair(1.68,1.44,1.14,hibiscus);
   palm(-3.33,1.22,1.14,3.78,1.28)
  }
  if(t===3){
   planks(0,-.56,1.03,8.72,4.71);jetty(0,1.72,1.03);
   for(const i of [-1,1]){
    cottage(i*2.08,-1.27,1.03,1.75,2.61,ivory,i<0?'eb7768':'d35267');
    chair(i*2.32,1,1.03,'fbc2b8');
    bar([i*.68,1.65,1.02],[i*.68,1.65,4.93],.06,sun)
   }
   // Two champagne-pink bungalows and a folded heart over the pier.
   const heart=Array.from({length:24},(_,i)=>{
    const a=tau*i/24;return [1.48*sin(a)**3,.097*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
   });
   emblem(0,1.63,5.47,heart,'ff4e63',.36);
   if(!lod)for(let i=0;i<heart.length;i++){
    const [u,v]=heart[i],[x,y]=heart[(i+1)%heart.length];
    bar([u,2.01,v+5.47],[x,2.01,y+5.47],.049,'ffdfac')
   }
  }
  if(t===4){
   planks(-1.28,-.58,1.17,5.84,6.2);
   cottage(-1.56,-.85,1.17,2.2,2.39,timber);
   drum(-1.56,-.85,3.44,2.51,.27,ivory);
   cottage(-1.56,-.85,3.71,1.94,2.05,ivory,thatch);
   jetty(-2.06,2.5,1.17);palm(-3.36,1.32,1.17,4.27,1.21);
   b(-.08,-2.63,3.54,1.59,1.24,.32,ivory);
   // A twisting waterslide. The white lip follows the incline of the chute.
   const n=lod?10:24;
   for(let i=0;i<n;i++){
    const rail=(j,s,dz=0)=>{
     const u=j/n,a=-1.66+u*3.39,r=2.95+s*.59;
     return [.66+r*cos(a),.09+r*sin(a),.41+3.54*(1-u)**1.29+dz]
    };
    face('62e5f1',.93+.07*sin(i),rail(i,-1),rail(i,1),rail(i+1,1),rail(i+1,-1));
    for(const s of [-1,1]){
     face('139cba',1,rail(i,s),rail(i,s,.42),rail(i+1,s,.42),rail(i+1,s));
     if(!lod)bar(rail(i,s,.42),rail(i+1,s,.42),.057,milk)
    }
    if(i===0||i===n/2){const [x,y,z]=rail(i,0);b(x,y,.14,.21,.21,z-.14,ivory)}
   }
   for(let i=0;i<5;i++)m.disk(-.15+i*.16,3.38+i*.17,.19,.41,.25,milk,5)
  }
  if(t===5){
   planks(-.15,-.31,.92,8.16,7.19);
   b(-.47,-1.67,.92,6.46,3.35,2.71,glass);
   b(-.47,-1.21,3.63,6.92,4.6,.33,ivory);
   b(-1.71,-1.74,3.96,3.2,2.68,2.19,glass);
   b(-1.71,-1.5,6.15,3.8,3.61,.29,milk);
   for(let i=0;i<6;i++)b(-3.61+1.26*i,.025,.92,.13,.16,2.71,timber);
   for(let j=0;j<4;j++)b(-3.21+j*.99,-.36,3.96,.14,.13,2.18,timber);
   if(!lod)for(let j=0;j<8;j++)b(2.82,-3.23+j*.44,.93,.18,.16,2.71,cedar);
   poolDeck(-.77,2.65,.94,6.85,2.94);parasol(1.65,-1,3.96,1.26,hibiscus);
   chair(.44,-.04,3.96,hibiscus);chair(3.26,1.53,.92,water);
   palm(3.36,-2.34,.92,3.9,1.68);
   if(!lod){
    for(let i=0;i<3;i++)b(-3.09+i*1.04,1.28,3.96,.11,.09,.58,timber);
    b(-2.06,1.28,4.54,2.26,.11,.13,timber);
    b(-1.55,-1.38,6.45,3.08,2.98,.01,cedar);
    for(let i=0;i<9;i++)b(-2.94+.35*i,-1.38,6.47,.047,2.97,0,'9c6744');
    b(-2.05,2.64,1.35,1.42,.84,.12,hibiscus);b(-2.55,2.64,1.47,.34,.82,.24,ivory)
   }
  }
  if(t===6){
   planks(-.51,-.32,.84,6.19,6.24);jetty(-.44,2.78,.84);
   for(const [x,y,h,r] of [[-1.64,-1.08,5.92,1.98],[1.77,.51,3.34,1.76],[-1.88,1.42,2.45,1.24]]){
    bar([x*.59,y*.52,.72],[x,y,h],.43,timber);
    drum(x,y,h-.24,r*1.32,.25,cedar);
    cottage(x,y,h,r,r*1.08,timber,'fc8860');
    for(let i=0;i<4;i++){
     const [u,v]=point(x,y,0,r*.81,i*PI/2);
     m.leaf(u,v,h-1.4,r*.66,1.71,i%2?lime:leaf,lod?3:6)
    }
   }
   palm(-3.45,-1.19,.84,4.94,1.09);
   if(!lod)for(let i=0;i<18;i++){
    const [x,y]=point(-1.25,-.63,0,1.98,i*.32);
    b(x,y,1.46+i*.245,.96,.82,.15,cedar)
   }
  }
  if(t===7){
   drum(0,-.22,.24,4.43,.67,pier,16);jetty(0,3.4,.91);
   for(let i=0;i<3;i++){
    const z=.91+i*1.76,r=3.71-i*.46;
    drum(0,-.22,z,r,1.53,i===1?blue:sea,12);
    drum(0,-.22,z+1.53,r+.31,.23,ivory,12);
    if(!lod)for(let j=0;j<18;j++){
     const [x,y]=point(0,-.22,z,r,j*tau/18);
     b(x,y,z,.14,.14,1.53,sky)
    }
   }
   if(!lod){
    for(let i=0;i<3;i++){
     const r=3.71-i*.46;
     cone(0,-.22,1.42+i*1.76,r+.04,r+.04,.17,ivory,12);
     cone(0,-.22,2.14+i*1.76,r+.06,r+.09,.12,sun,12)
    }
   }
   // A split fluke silhouette leaping out of the roof lagoon.
   for(const s of [-1,1]){
    const path=[[0,5.88],[.76,6.13],[.62,7.33],[1.38,7.31],[2.73,7.67],[3.84,8.51],[4.48,9.9],[3.78,9.63],[2.62,9.52],[1.27,9.26],[0,8.34]];
    const a=[s*.52,-.31,8.1];
    for(let i=0;i<path.length;i++){
     const pos=([u,z],back)=>[s*u,-.78+u*.25-(back?.58:0),z];
     const u=path[i],v=path[(i+1)%path.length];
     face(i===3||i===4?'55bfcd':'286da8',1+.12*sin(i),a,pos(u,false),pos(v,false));
     face(blue,.84,pos(u,false),pos(u,true),pos(v,true),pos(v,false))
    }
   }
   if(!lod)for(let j=0;j<5;j++)m.leaf(-1.25+.62*j,.31,6.16,.48,.56+.63*sin(j)**2,j%2?milk:sky,6)
  }
  if(t===8){
   // A boardwalk encircles a swimming lagoon, with a gap at the pier.
   const n=lod?12:36;
   const ring=(i,r,z)=>point(0,0,z,r,i*tau/n);
   for(let i=0;i<n;i++){
    face(i%2?pier:cedar,1,ring(i,2.22,.89),ring(i,3.81,.89),ring(i+1,3.81,.89),ring(i+1,2.22,.89));
    for(let r of [2.22,3.81])face(timber,.89,ring(i,r,.89),ring(i,r,.72),ring(i+1,r,.72),ring(i+1,r,.89))
   }
   jetty(0,3,.89);
   for(let i=0;i<5;i++){
    const [x,y]=point(0,0,.89,3.19,(i-2)*1.06-PI/2);
    drum(x,y,.18,1.42,.78,timber,8);
    cottage(x,y,.96,1.23,i===2?2.78:1.52,ivory,i===2?hibiscus:thatch)
   }
   if(!lod){palm(-1.38,2.81,.89,2.37,1.26);parasol(1.33,2.84,.89,1.16,hibiscus)}
   m.disk(0,0,.17,1.99,1.99,shallow,14)
  }
  if(t===9){
   // Petal-shaped suites fan out around a blue-and-gold observatory.
   drum(0,0,.21,4.48,.91,ivory,12);jetty(.11,3.63,1.12);
   function dome(x,y,z,r){
    const n=lod?5:12;
    cone(x,y,z,r,r*1.13,.52*r,blue,n,sky);
    cone(x,y,z+.52*r,r*1.13,r*.47,.72*r,'25779a',n,blue);
    cone(x,y,z+1.24*r,r*.48,0,.68*r,gold,n,sun)
   }
   cone(0,0,1.12,2.5,2.5,5.73,sea,10);drum(0,0,6.85,2.65,.42,ivory,10);
   for(let i=0;i<6;i++){
    const [x,y]=point(0,0,0,3.18,tau*i/6+PI/6);
    const h=3.56-.54*y;
    cone(x,y,1.12,1.32,1.32,h,glass,lod?6:8);
    drum(x,y,1.12+h,1.42,.31,ivory,lod?6:8);
    dome(x,y,1.43+h,1.21);
    b(x,y+1.29,1.12,.83,.14,h*.8,sea);
    if(!lod){
     cone(x,y,1.51,1.36,1.35,.12,gold,8);
     cone(x,y,1.49+h,1.36,1.35,.11,sun,8);
     b(x,y+1.35,1.27,.39,.14,h*.7,sky)
    }
    if(!lod)for(let a=0;a<8;a++){
     let [u,v]=point(x,y,0,1.3,a*tau/8);
     b(u,v,1.12,.14,.14,h,ivory);
     if(a<4)m.leaf(u,v,h+.64,.18,.55,sand,4)
    }
   }
   if(!lod){
    for(let j=0;j<10;j++){
     const a=j*tau/10,[x,y]=point(0,0,6.55,2.45,a);
     b(x,y,4.28,.19,.19,2.71,ivory);
     bar(point(0,0,7.38,2.58,a),point(0,0,8.58,2.83,a),.048,sun)
    }
   }
   dome(0,0,7.27,2.47);
   b(0,0,11.86,.16,.16,1.17,gold);star(0,0,13.03,1.05,'ffdc4c')
  }
 }
 function build(m,t,c,lod,level=0){
  const k=kit(m,lod),start=m.data.length,beach=c===5;
  if(beach)islands(k,t,level);else offices(k,t,level);
  k.upgrade(beach,level);
  let height=0;
  for(let i=start+2;i<m.data.length;i+=6)height=max(height,m.data[i]);
  return (height-m.Z)/m.K
 }
 return {build}
})();
