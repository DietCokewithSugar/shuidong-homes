// Landmark shops for the three mainland branches. The fixed camera sees the
// positive X and Y elevations. All dimensions, even signs, are real geometry.
const Venues=(()=>{
 const {sin,cos,PI,max}=Math;
 const cream='fff1cf',gold='ffc454',snow='f4fafc',wood='8c4b30',clay='c57943',iron='33404d',black='262431';
 const jade='247968',lime='97bd47',pine='386c57',scarlet='ea392d',red='a3222b',pink='ff94a3',lake='426b78',peach='ffbc77';
 const sides=[-1,1],z0=.4;
 function build(m,t,c,lod=false,level=0,street=false){
  const start=m.data.length,face=m.f.bind(m),leaf=m.leaf.bind(m),disk=m.disk.bind(m),full=!lod;
  const winter=c===2&&!street,light=level?'ffd677':c===3?'3b7081':c===1?'ffc866':'7298aa';
  const edge=level>=4?gold:winter?iron:c===3?'ebc487':'994429';
  // Omit invisible back walls. A detail drawn as a flush veneer only costs a quad.
  function box(x,y,z,w,d,h,color){
   const l=x-w/2,r=x+w/2,b=y-d/2,f=y+d/2,p=z+h;
   face(color,1.045,[l,b,p],[l,f,p],[r,f,p],[r,b,p]);
   if(h<=0)return;
   face(color,.98,[l,f,z],[r,f,z],[r,f,p],[l,f,p]);
   face(color,.805,[r,b,z],[r,f,z],[r,f,p],[r,b,p])
  }
  function plaque(x,y,z,w,h,color,side=false){
   const v=(u,h)=>side?[x,y+u,z+h]:[x+u,y,z+h];
   face(color,side?.81:1,v(-w/2,0),v(w/2,0),v(w/2,h),v(-w/2,h))
  }
  function drum(x,y,z,r,top,h,color,n=lod?8:14){
   for(let i=0;i<n;i++){
    const v=(j,k,a)=>[x+k*cos(j*2*PI/n),y+k*sin(j*2*PI/n),a];
    if(h)face(color,.88+.108*sin((i+.5)*2*PI/n)-.08*cos((i+.5)*2*PI/n),v(i,r,z),v(i+1,r,z),v(i+1,top,z+h),v(i,top,z+h));
    if(top)face(color,1.03,v(i,top,z+h),v(i+1,top,z+h),[x,y,z+h])
   }
  }
  // Roundels on the front elevation, including clock faces and wheels.
  function round(x,y,z,rx,rz,col,n=lod?8:14){
   const v=j=>[x+rx*cos(j*2*PI/n),y,z+rz*sin(j*2*PI/n)];
   for(let i=0;i<n;i++)face(col,1,[x,y,z],v(i),v(i+1))
  }
  function slope(x,y,z,w,d,h,tw,td,col){
   const v=(i,j,b)=>[x+i*(b?tw:w)*.5,y+j*(b?td:d)*.5,z+(b?h:0)];
   for(const i of sides){
    face(col,.9-.11*i,v(i,-1,0),v(i,1,0),v(i,1,1),v(i,-1,1));
    face(col,.99+.014*i,v(-1,i,0),v(1,i,0),v(1,i,1),v(-1,i,1))
   }
   box(x,y,z+h,tw,td,0,col)
  }
  function table(x,y){
   disk(x+.1,y-.1,.425,.91,.75,winter?'b8c4cc':'ac8866',7);
   box(x,y,.41,.24,.24,.74,wood);drum(x,y,1.12,.74,.74,.15,'f2ab54',lod?6:10);
   for(const i of sides)box(x+i*.89,y+.32,.4,.44,.42,.54,scarlet);
   if(full){drum(x,y,1.27,.19,.3,.24,snow,7);disk(x,y,1.515,.26,.26,'df6624',7)}
  }
  function tree(x,y,k,canopy,flower=false){
   const low=winter?'b1c6cf':'917d5e';
   disk(x+.11,y-.13,.425,k*.94,k*.74,low,7);box(x,y,.4,.19,.21,1.82*k,wood);
   leaf(x,y,.4+k*.95,.85*k,1.72*k,canopy,lod?5:8);
   if(full){
    for(const i of sides)leaf(x+.31*i*k,y+.14,.44+(1.26+i*.32)*k,.55*k,.91*k,flower?i===1?'d86076':pink:lime,6);
    if(winter&&!flower)leaf(x,y,.4+2.2*k,.55*k,k*.54,snow,6)
   }
  }
  function lantern(x,y,z,k=.45){
   box(x,y,z-k*1.8,k*.22,k*.24,k*1.8,gold);
   leaf(x,y,z-1.58*k,.65*k,1.36*k,scarlet,lod?4:7);
   if(full){
    box(x,y+.55*k,z-1.24*k,.18*k,.1,k*.68,'ffac39');
    box(x,y,z-k*1.62,.52*k,.52*k,.16*k,red)
   }
  }
  function path(){
   const pavement=winter?'c4d3dc':c===3?'dcc5ad':'deb178';
   box(0,0,0,9.96,9.96,.24,winter?'77858b':'a0866a');
   box(0,0,.24,9.83,9.83,.16,winter?'e5f0f7':c===1?'c6ad79':'efdec5');
   box(.26,-.81,.407,8.45,7.12,0,winter?'b4c4d1':c===1?'9a8554':'b79885');
   box(0,4.22,.413,9.78,1.34,0,pavement);
   if(full){
    for(let i=-5;i<=5;i++)box(i*.9,4.22,.415,.034,1.36,0,winter?'9bafb9':'b09277');
    box(0,3.6,.418,9.77,.08,0,cream);
    for(let i=0;i<10;i++)box(4.42,i*.79-3.89,.412,.87,.75,0,winter?'d6e6ef':c===1?'cfa263':'ceab92');
    for(const k of sides){
     const x=k*2.54;
     box(x,4.78,.416,4.6,.13,.13,cream);
     if(c!==2||t!==3)box(x,4.47,.418,4.57,.03,0,'b19b84')
    }
   }
   if(c===1){
    for(let i=0;i<(lod?1:3);i++){
     const x=3.88+.26*i,y=2.36-.49*i,h=2.55+i*.69;
     box(x,y,.4,.11,.11,h,'689d51');
     for(let j=0;j<(lod?1:3);j++){
      const z=h+.22-.41*j,s=j%2?-1:1;
      face(j%2?pine:lime,1,[x,y,z],[x+s*.58,y+.61,z+.33],[x+s*.25,y+.56,z-.14]);
      face(j%2?lime:pine,1,[x,y,z],[x-s*.47,y+.42,z+.38],[x-s*.27,y+.27,z-.18])
     }
    }
   }
   if(full&&!(c===2&&[0,6,7,8,9].includes(t))){
    // A raised bed on the sunny side with a cypress, clipped box and petals.
    const x=4.43,y=c===1?-.72:1.38;
    box(x,y,.415,.87,3.48,.34,edge);
    box(x,y,.73,.76,3.31,.13,wood);
    for(let i=-2;i<=2;i++){
     const Y=y+i*.61;
     leaf(x,Y,.81,.44,.74+i%2*.16,i%2?pine:lime,5);
     if(i===-1||i===2)leaf(x,Y,1.32,.23,.38,winter?snow:pink,5)
    }
    if(c!==1){
     box(x,y-1.03,.79,.16,.16,1.92,wood);
     leaf(x,y-1.03,1.71,.56,1.82,winter?pine:jade,6);
     if(winter)leaf(x,y-1.03,2.98,.46,.67,snow,5)
    }
   }
   // A permanent series of improvements visible from the street.
   if(level>=1)box(0,4.21,.437,2.12,1.46,.035,c===3?red:'d36738');
   if(level>=2){
    box(-3.31,4.14,.44,1.99,.71,.44,clay);
    for(const i of sides)leaf(-3.31+i*.43,4.14,.84,.48,.72,lime,4);
    if(full)for(let i=-2;i<=2;i++)leaf(-3.31+.32*i,4.38,1.27,.19,.35,i%2?pink:cream,5)
   }
   if(level>=3){
    box(4.19,4.08,.4,.15,.15,2.21,iron);
    box(4.19,4.08,2.49,.52,.52,.69,'ffed84');
    slope(4.19,4.08,3.18,.71,.71,.39,.19,.19,iron)
   }
   if(level>=4)for(const s of sides)box(.93*s,4.21,.478,.08,1.44,.012,gold);
   if(level>=5){
    box(4.19,4.08,3.53,.11,.11,.55,gold);
    const v=i=>{const a=PI*.5+i*PI*.2,r=i%2?.29:.66;return [4.19+cos(a)*r,4.14,4.23+sin(a)*r]};
    for(let i=0;i<10;i++)face(i%2?gold:'ffe47a',1,v(i),v(i+1),[4.19,4.39,4.23])
   }
  }
  // Front and side fenestration with mullions, warm interiors and recessed plinths.
  function block(x,y,z,w,d,h,wall,trim,cols=3,shop=false){
   const front=y+d/2,right=x+w/2,sill=shop?.24:h*.23,wh=h-sill-.4;
   box(x,y,z,w,d,h,wall);box(x,y,z,w+.13,d+.13,.19,trim);
   function window(side,n,p,size){
    const q=side?right:front;
    const glass=(u,v,a,b,col,offset)=>plaque(side?q+offset:p+u,side?p+u:q+offset,z+v,a,b,col,side);
    const door=!side&&shop&&n===Math.floor(cols/2);
    glass(0,sill,size,wh,trim,.015);
    glass(0,sill+.13,size-.18,wh-.25,door?wood:light,.032);
    if(full&&!door){
     const band=c===3?'7eb3bc':winter?'bbd6df':'ffe5a3';
     glass(0,sill+.12,size-.18,wh*.38,band,.037);
     glass(0,h-.81,size-.18,.3,winter?'4b637a':c===1?'cd8238':'365067',.038);
     glass(0,sill+.05,size,.13,edge,.078);
     if(size>1.05)for(const i of sides)glass(i*(size*.5-.106),sill+.17,.053,wh-.28,wood,.048)
    }
    if(full){
     glass(0,sill+.09,.064,wh-.14,trim,.052);
     glass(0,h-.95,size,.08,trim,.058);
     if(door)for(const i of sides)glass(.14*i,sill+.81,.064,.32,gold,.066);
     else glass(-size*.26,sill+.25,.065,wh*.37,cream,.063)
    }
   }
   for(let i=0;i<cols;i++)window(false,i,x+w*((i+.5)/cols-.5),w/cols*.77);
   const bays=max(1,Math.round(d/2));
   for(let i=0;i<bays;i++)window(true,i,y+d*((i+.5)/bays-.5),d/bays*.7);
   box(x,y,z+h-.23,w+.32,d+.32,.24,trim);
   if(full){
    box(x,y,z+h-.38,w+.18,d+.18,.15,edge);
    box(x,y,z+.17,w+.16,d+.16,.13,edge);
    for(const k of sides){
     const xx=x+k*(w*.5-.18);
     box(xx,front+.12,z,.21,.19,h-.23,c===3?trim:wood);
     box(xx,front+.14,z+h-.73,.33,.28,.14,gold);
     box(xx,front+.17,z,.31,.25,.38,edge)
    }
   }
  }
  function awning(x,y,z,w,col,d=1.04){
   const n=lod?7:13;
   for(let i=0;i<n;i++){
    const k=i%2?cream:col,l=x+w*(i/n-.5),r=l+w/n;
    face(k,1,[l,y,z],[r,y,z],[r,y+d,z-.59],[l,y+d,z-.59]);
    plaque((r+l)/2,y+d,z-.91,w/n,.33,k);
    if(full)round((r+l)/2,y+d+.01,z-.89,w/n*.496,.15,k,7)
   }
  }
  // Layered eaves bend at the corners. The collectible keeps its snowy finish. The street changes with the weather.
  function roof(x,y,z,w,d,h,col,along=false,ornate=false){
   const ridge=max(.34,w-d*.58),r=ornate?.27:.12;
   const v=(a,b,k)=>[x+(along?b:a),y+(along?a:b),z+k];
   for(const s of sides){
    const a=v(-w/2,d/2*s,r),b=v(w/2,d/2*s,r),p=v(-ridge/2,0,h),q=v(ridge/2,0,h);
    const A=v(-w*.34,d*.33*s,r+.2*h),B=v(w*.34,d*.33*s,r+.2*h);
    const tone=winter?snow:c===2&&col!==gold?'48505d':col;
    face(tone,s>0?1.02:.83,a,b,B,A);face(tone,s>0?.956:.79,A,B,q,p);
    const u=v(w/2*s,-d/2,r),j=v(w/2*s,d/2,r),l=v(w*.34*s,-d*.33,r+.2*h),k=v(w*.34*s,d*.33,r+.2*h);
    face(tone,.78,u,j,k,l);face(tone,.86,k,l,v(s*ridge/2,0,h));
    face(col,.88,a,b,v(w/2,d/2*s,-.09),v(-w/2,d/2*s,-.09));
    face(col,.76,u,j,v(w/2*s,d/2,-.09),v(w/2*s,-d/2,-.09));
    if(full){
     const n=Math.ceil(ridge/.5);
     for(let i=-n;i<=n;i++){
      const a=i/n;
      face(winter?'c4d5df':iron,.92,v(a*ridge/2,0,h+.02),v(a*ridge/2+.055,0,h+.02),v(a*w*.34+.055,d*.33*s,r+.2*h+.02),v(a*w*.34,d*.33*s,r+.2*h+.02))
     }
     for(const i of sides){
      const a=w*.5*s,b=d*.5*i;
      face(ornate?gold:col,.98,v(a,b,r+.02),v(a-s*.12,b,r+.02),v(w*.34*s,d*.33*i,r+.2*h+.04),v(w*.34*s+.1*s,d*.33*i,r+.2*h+.02))
     }
    }
   }
   box(x,y,z+h,along?.23:ridge+.34,along?ridge+.34:.23,.19,ornate?gold:col);
   if(full)for(const i of sides){
    const k=along?0:i*(ridge+.38)*.5;
    box(x+k,y+(along?i*(ridge+.38)*.5:0),z+h,.22,.22,.35,ornate?gold:col)
   }
  }
  function hall(x,y,z,w,d,h,color,trim,side=false,ornate=false){
   block(x,y,z,w,d,h,color,trim,w>=5.8?4:2,z<.6);
   roof(x,y,z+h,side?d+.76:w+.76,side?w+.76:d+.76,ornate?1.42:1.15,ornate?'c99020':iron,side,ornate);
   if(full)for(const i of sides){
    box(x+i*(w*.5-.15),y+d/2+.1,z,.23,.22,h,trim);
    box(x+i*(w*.5-.15),y+d/2+.1,z+h-.5,.51,.35,.25,gold)
   }
  }
  function skewer(x,y,z,k,s=1,sweet=false){
   const v=(i,o)=>[x+i*k*s*.23+o,y,z+i*k];
   face('e0b365',1,v(-.3,-.07),v(-.3,.07),v(3.65,.07),v(3.65,-.07));
   for(let i=0;i<4;i++){
    const a=i*.73+.55;
    leaf(x+a*.23*k*s,y,z+(a-.31)*k,k*.39,k*.79,sweet?scarlet:[scarlet,gold,lime,'dd5d2a'][i],lod?4:7);
    if(full)round(x+a*.23*k*s-.1,y+k*.34,z+(a+.19)*k,k*.068,k*.081,cream,5)
   }
  }
  function pot(x,y,z,r,grid=false,chimney=false){
   drum(x,y,z,r*.6,r,r*.62,grid?iron:clay);
   drum(x,y,z+r*.56,r*1.05,r*1.05,r*.15,gold);
   const h=z+r*.72;
   disk(x,y,h,r*.9,r*.9,scarlet,16);
   if(grid){
    for(const i of sides){
     box(x+i*r*.29,y,h,r*.077,r*1.71,.19,iron);box(x,y+i*r*.29,h,r*1.71,r*.077,.19,iron);
     box(x+i*r*1.04,y,z+.46*r,r*.32,r*.65,r*.14,wood)
    }
   }
   if(chimney){
    drum(x,y,h,r*.35,r*.21,r*.69,'c9843c');drum(x,y,h+r*.68,r*.24,r*.24,.14,gold);
    disk(x,y,h+r*.68+.15,r*.17,r*.17,iron,9)
   }
   for(let i=0;i<(lod?3:9);i++){
    const a=7.52*i;
    box(x+r*.63*cos(a),y+r*.63*sin(a),h,r*.19,r*.11,.095,[lime,cream,gold][i%3])
   }
  }
  function panda(x,y,z){
   leaf(x,y,z,1.77,3.12,snow,lod?7:13);
   for(const i of sides){
    leaf(x+i*1.23,y,z+1.93,.63,1.3,black,lod?5:9);
    round(x+i*.67,y+1.52,z+1.95,.43,.54,black);
    round(x+i*.53,y+1.57,z+2,.116,.126,snow,6);
    round(x+i*1.08,y+1.46,z+1.49,.26,.136,pink,7)
   }
   round(x,y+1.68,z+1.5,.23,.15,black)
  }
  function chengdu(){
   const y=-.87;
   if(t===0){
    // Two-wheeled, striped market cart with a rooftop pair of skewers.
    box(.14,-.42,.97,5.98,3.1,1.37,'d14a29');
    for(const i of sides){
     round(i*2.01,1.23,1.21,.81,.81,iron);round(i*2.01,1.24,1.21,.53,.53,cream);
     round(i*2.01,1.26,1.21,.19,.19,clay);
     for(const j of sides)box(i*2.62,-.35+j*1.27,2.19,.16,.19,2.39,wood)
    }
    box(.14,-.34,2.33,6.34,3.48,.2,cream);
    for(let i=-2;i<=2;i++)box(i,1.05,2.54,.83,.61,.19,[lime,scarlet,clay,peach,gold][i+2]);
    box(0,-.58,4.32,6.49,3.51,.31,scarlet);
    awning(0,1.17,4.63,6.51,scarlet);
    for(let i=0;i<6;i++)box((i-2.5)*1.02,-.58,4.64,.48,3.5,.05,cream);
    skewer(-.27,-.4,4.51,1.01,-1);skewer(.27,-.4,4.51,1.01);
    if(full){
     pot(-1.45,-.32,2.54,.71);lantern(2.62,1.49,4.29,.67);
     for(let i=0;i<6;i++)box(-2.29+.78*i,1.91,2.49,.39,.39,.35,[lime,scarlet,gold][i%3]);
     box(-.34,1.68,2.35,5.48,1.01,.16,wood)
    }
    table(-1.94,2.97);tree(-3.79,-2.72,1.27,pine)
   }else if(t===1||t===2){
    if(t===1){
     block(-.47,y,z0,6.1,5.33,3.39,'ffe8af',red,3,true);
     awning(-.47,1.83,3.64,6.31,scarlet);
     box(-.47,y,3.78,6.87,6,.36,jade);
     pot(-.47,y,4.15,2.18);
     for(const s of sides)box(.33+s*.33,-.62,5.61,.14,.14,1.94,wood);
     if(full){
      for(let i=0;i<5;i++)leaf(-1.4+.38*sin(i*1.34),-.81,5.81+i*.35,.19+i*.023,.45,cream,6);
      for(let i=-2;i<=2;i++)box(-.48+.86*i,1.97,.4,.78,.61,.62,'983b23')
     }
    }else{
     drum(-.45,y,z0,3.46,3.46,3.26,red);
     for(let i=0;i<5;i++){
      const a=i*.49-.21;box(-.45+cos(a)*3.34,y+sin(a)*3.34,z0,.62,.62,3.43,'ffb654')
     }
     drum(-.45,y,3.41,3.98,2.86,.95,iron);
     pot(-.45,y,4.35,2.45);
     for(let i=-1;i<=1;i++)skewer(-.44+i*.65,y,5.84,.83,i)
    }
    table(-2.19,3.08);lantern(1.64,2.81,3.4,.69)
   }else if(t===3||t===5){
    const z=t===3?3.71:6.82;
    hall(-.2,y,z0,6.58,5.17,3.31,t===3?'e7ddb0':clay,t===3?jade:red);
    if(t===5)hall(-.32,y,4.09,5.04,3.74,2.73,cream,red);
    if(t===3)panda(-.27,y,z+.65);
    else pot(-.25,y,z+.91,1.88,false,true);
    for(const s of sides)lantern(s*2.74,2.15,3.7,.7);
    if(full)table(-1.79,3.01)
   }else if(t===4){
    block(-.29,-1.04,z0,6.54,5.24,3.01,'954029',black,4,true);
    box(-.29,-1.04,3.41,7.35,5.81,.32,iron);
    for(let i=-2;i<=2;i++)box(-.27+1.23*i,1.91,2.47,1.13,.14,.81,i%2?scarlet:'ee9732');
    box(-2.34,-2.47,3.67,1.41,1.38,2.78,'ad5033');
    box(-2.34,-2.47,6.42,1.74,1.7,.29,iron);
    box(.71,-.34,3.76,4.19,2.38,.54,black);
    for(let i=-2;i<=2;i++){
     const x=.71+.76*i;
     box(x,-.34,4.32,.14,2.74,.09,'93928c');
     leaf(x,-.34,4.43,.55,1.41+cos(i*1.95)*.75,scarlet,5);leaf(x,.05,4.43,.37,1.23,gold,5)
    }
    table(.77,3.14);
    for(const i of sides)skewer(-2.53+i*.27,2.35,.75,.69,i)
   }else if(t===6){
    block(-.21,y,z0,7.36,6.19,3.28,scarlet,black,4,true);
    awning(-.21,2.24,3.44,7.38,red);
    box(-.21,y,3.68,7.83,6.81,.26,black);
    pot(-.21,y,3.95,3.14,true);
    for(const i of sides)lantern(3.41*i,3.09,3.15,.74)
   }else if(t===7){
    for(let i=0;i<3;i++){
     const w=7.51-1.44*i,z=.4+i*3.4;
     hall(-.25,y,z,w,w*.81,3,cream,red,false,true);
     if(full&&i){
      const f=y+w*.405+.57;
      box(-.25,f-.36,z-.05,w+.39,.87,.24,wood);
      box(-.25,f,z+.86,w+.45,.19,.14,red);
      for(let j=-4;j<=4;j++)box(-.25+j*w*.119,f,z,.09,.09,.94,red)
     }
     for(const j of sides)lantern(-.25+j*w*.43,y+w*.42+.36,z+2.89,.59)
    }
    box(-.25,y,11.54,.18,.18,1.59,gold);leaf(-.25,y,12.59,.44,.75,scarlet)
   }else if(t===8){
    // Twin towers frame a curled chilli pepper.
    block(-.25,y,z0,7.45,6.35,3,clay,red,4,true);
    for(const i of sides){
     const x=-.25+i*2.33;
     block(x,-1.53,3.41,2.19,4.15,5.04,'ee9e48',red,2);
     slope(x,-1.53,8.45,3.23,5.24,1.36,1.11,2.02,jade)
    }
    for(let i=0;i<=6;i++){
     const f=i/6;
     const x=-1.6+3.17*f,z=3.68+3.11*f*f;
     leaf(x,1.13,z,.28+.89*f,.71+1.31*f,scarlet,7);
     if(full&&i>2)round(x+.18,1.49+.89*f,z+.89,.11,.22,'ff9b52',7)
    }
    leaf(1.81,1.13,8.32,.58,1.07,lime);box(2.09,1.13,8.73,.34,.35,1.19,pine)
   }else{
    drum(0,-.48,z0,4.12,4.12,3.3,red);
    for(let i=0;i<9;i++){
     const a=i*.33-.51;
     box(4.05*cos(a),-.48+4.05*sin(a),z0,.33,.33,3.63,gold)
    }
    drum(0,-.48,3.78,4.49,4.01,.64,black);
    drum(0,-.48,4.42,3.69,3.69,1.64,scarlet);
    drum(0,-.48,6.04,4.14,3.42,.51,gold);
    pot(0,-.48,6.51,3.45,false,true);
    box(0,3.41,.42,3.17,.58,2.72,black);
    for(const i of sides)box(i*1.21,3.89,.42,.39,.49,2.62,scarlet);
    box(0,3.79,2.99,3.37,1.31,.37,gold);
    if(full){
     for(let i=-4;i<=4;i++)round(i*.34,4.47,3.18,.099,.099,cream,6);
     for(let i=0;i<12;i++){
      const a=i*.25-.91,x=3.68*cos(a),y=-.48+3.68*sin(a);
      box(x,y,4.66,.47,.47,1.28,black);
      box(x,y,4.79,.51,.51,.86,light)
     }
    }
   }
  }
  function gate(y,w,trim,height=2.66){
   const x=.17;
   box(x,y,z0,w,.88,height,trim);plaque(x,y+.45,.42,w*.72,height-.31,red);
   if(full)for(const i of sides){
    box(x+i*.64,y+.51,z0,.11,.1,height,wood);
    for(let j=0;j<3;j++)round(x+i*.19,y+.53,.91+j*.52,.075,.075,gold,6)
   }
   roof(x,y,height+.4,w+.53,1.72,.71,iron);
   for(const i of sides)lantern(x+i*w*.46,y+.66,height+.28,.52)
  }
  function bird(x,y,z){
   leaf(x,y,z,.56,.88,snow,6);leaf(x+.39,y,z+.56,.33,.64,'b0cfda',6);
   box(x+.71,y,z+.79,.31,.15,.12,gold);
   round(x+.51,y+.29,z+.94,.057,.057,black,5);
   face('4b6c7d',1,[x-.06,y+.53,z+.44],[x-.83,y+.34,z+1.41],[x-.64,y+.32,z+.26])
  }
  function beijing(){
   const wall='919ba8',roofTile='435965';
   if(t===0||t===6||t===7){
    // A low street wall leaves the sequence of courtyards visible.
    const royal=t===7,span=t===0?6.61:7.99,h=t===0?3.03:royal?5.28:3.76;
    hall(-.12,-2.72,.4,span,2.79,h,royal?red:wall,royal?gold:red,false,royal);
    if(t===0){
     tree(-2.88,1.04,1.32,pine);box(-3.87,.82,.4,.33,5.21,1.43,wall)
    }else hall(-3.16,.82,.4,2.16,4.06,royal?3.19:2.69,wall,red,true);
    hall(3.08,.65,.4,2.32,4.18,t===0?2.06:2.61,wall,roofTile,true);
    if(royal){
     hall(0,-.11,.4,3.88,1.55,2.86,red,gold,false,true);
     if(full)tree(-1.48,1.65,.71,pink,true)
    }else if(full){
     disk(.07,.95,.437,1.14,1.14,wall,16);
     drum(.07,.95,.45,.64,.77,.68,iron);
     disk(.07,.95,1.145,.62,.62,'75ccdb')
    }
    box(-.02,3.05,.4,8.53,.4,1.32,wall);box(-.02,3.05,1.73,8.73,.51,.25,iron);
    box(-.02,3.05,1.98,8.78,.54,.13,winter?snow:'565967');
    gate(3.15,2.41,red,royal?3.18:2.31)
   }else if(t===1){
    block(.11,-1.02,.4,6.26,4.76,3.23,'e6bc92',red,3,true);
    awning(.11,1.38,3.48,6.49,red);
    box(.11,-1.02,3.64,6.64,5.3,.29,iron);
    for(let i=0;i<2;i++){
     const z=3.92+i*.76;
     drum(.18,-1.11,z,2.29,2.29,.79,'d3894c');
     drum(.18,-1.11,z+.55,2.33,2.33,.18,peach)
    }
    for(let i=0;i<5;i++){
     const a=i*PI*.4,x=.18+1.29*cos(a),y=-1.11+1.29*sin(a);
     leaf(x,y,5.26,.7,1.24,cream,6);
     if(full)drum(x,y,6.34,.24,.1,.23,'f1cf9f',6)
    }
    table(-1.77,3.01);table(1.72,3.01)
   }else if(t===2){
    hall(-.12,-.68,.4,6.98,4.5,3,wall,iron);
    block(-.78,-1.04,4.18,3.48,2.57,2.65,clay,wood,3);
    roof(-.78,-1.04,6.79,4.18,3.46,1.09,iron);
    for(let i=-1;i<=1;i++)round(-.77+i*1.02,.36,5.65,.33,.37,black);
    box(-.78,.37,4.92,3.93,.82,.18,wood);
    bird(-1.41,.52,5.1);bird(-.62,-1.02,8.05);
    tree(-3.35,2.39,1.22,pine);gate(2.71,2.21,red,1.92)
   }else if(t===3){
    hall(-.94,-.94,.4,5.38,4.41,3.58,'b3664e',red);
    box(-.94,1.89,.4,5.22,1.16,1.39,scarlet);box(-.94,1.89,1.8,5.49,1.36,.23,cream);
    for(let i=-2;i<=2;i++)skewer(-.89+i*.94,1.76,1.98,.56,i*.36,true);
    drum(2.84,.52,.4,.82,.64,1.46,gold);
    for(const i of sides)skewer(2.84+i*.21,.52,1.8,1.69,i*.75,true)
   }else if(t===4||t===5){
    hall(0,-.71,.4,7.59,5.23,3.64,t===4?'987367':red,wood);
    hall(0,-.71,4.57,5.63,3.44,2.89,red,gold,false,true);
    for(const i of sides)lantern(i*3.3,2.17,3.99,.97);
    if(t===4){
     // A folded fan in place of a rectangular sign.
     const v=(a,r)=>[r*cos(a),2.27+.16*sin(10*a),4.69+r*sin(a)];
     for(let i=0;i<10;i++)face(i%2?cream:'ffc87a',1,v(0,0),v(i*PI/10,2.74),v((i+1)*PI/10,2.74));
     round(0,2.5,4.67,.39,.39,red)
    }else{
     box(0,2.28,6.32,5.62,.24,.26,wood);
     for(let i=-1;i<=1;i++){
      const x=i*1.73;
      box(x,2.28,5.66,.089,.09,.71,gold);
      leaf(x,2.35,4.24,.62,1.49,'c65522',7);
      leaf(x-.25,2.35,5.39,.28,.63,'ea8431',5);
      for(const j of sides)box(x+j*.31,2.42,4.05,.19,.18,.58,gold)
     }
    }
   }else if(t===8){
    hall(0,-1.48,.4,7.85,5.33,4.31,'d32e32',gold,false,true);
    hall(0,-1.48,5.15,5.71,3.82,3.2,'b5242b',jade,false,true);
    for(const i of sides)tree(i*3,2.13,1.38,pink,true);
    for(let i=0;i<4;i++)box(0,2.69-i*.36,.44+i*.23,2.74,.41,.23,'d4d4c6')
   }else{
    // Three round ceremonial roofs, separated by vermilion colonnades.
    drum(0,0,.4,4.58,4.23,.72,'d4d9db');
    for(let j=0;j<3;j++){
     const r=3.54-.71*j,z=1.12+j*3.29;
     drum(0,0,z,r*.89,r*.89,2.29,jade);
     for(let i=0;i<8;i++){
      const a=i*.48-.71;
      box(r*.91*cos(a),r*.91*sin(a),z,.35,.35,2.32,red)
     }
     drum(0,0,z+2.09,r+.69,r+.69,.18,gold);
     drum(0,0,z+2.27,r+.75,j===2?.12:r*.54,j===2?2.44:1.07,'345475',lod?9:19);
     if(full)drum(0,0,z+2.38,r+.64,r*.96,.34,snow,19)
    }
    leaf(0,0,12.13,.4,.87,gold);
    box(0,3.02,1.12,2.34,.81,2.13,red);
    if(full){
     for(let i=0;i<3;i++)box(0,4.52-i*.41,.41+i*.22,2.26,.46,.23,'abb8c4');
     for(const i of sides){
      lantern(1.1*i,3.51,3.27,.51);
      box(.18*i,3.47,1.78,.15,.12,.38,gold)
     }
     box(0,3.44,2.78,1.49,.22,.39,iron);
     for(let i=-1;i<=1;i++)box(i*.38,3.57,2.84,.21,.09,.27,gold)
    }
   }
  }
  function bouquet(x,y,z,k){
   drum(x,y,z,.37*k,.54*k,.85*k,clay,6);
   for(let i=0;i<3;i++){
    const a=i*2.09;
    leaf(x+.42*k*cos(a),y+.42*k*sin(a),z+.72*k,.48*k,k*(1.01+i*.24),[pink,gold,scarlet][i],5)
   }
   if(full)for(const i of sides)leaf(x+i*.49*k,y+.19*k,z+.56*k,.27*k,.75*k,lime,5)
  }
  function villa(x,y,w,d,n,wall,trim){
   for(let i=0;i<n;i++){
    block(x,y,.4+i*2.89,w,d,2.89,wall,trim,w>5?3:2,i===0);
    for(const j of sides)box(x+j*(w/2-.15),y+d/2+.04,.4+i*2.89,.29,.27,2.94,trim)
   }
   const z=.4+n*2.89;
   box(x,y,z,w+.66,d+.66,.33,trim);
   if(full){
    const k=Math.round(w/.57);
    for(let i=0;i<k;i++)box(x+(i-(k-1)/2)*.56,y+d*.5+.28,z-.25,.21,.23,.29,edge);
    box(x,y,z+.3,w+.31,d+.31,.13,edge)
   }
   return z+.33
  }
  function shanghai(){
   const y=-.87,brick='b75a44',rose='ed8699',cobalt='2c5d76';
   if(t===0){
    const z=villa(-.48,y,5.6,4.41,1,'ffc7ae',cream);
    slope(-.48,y,z,6.22,5.03,1.94,3.48,1.57,jade);
    awning(-.48,1.39,z-.45,5.86,rose);
    for(const i of sides)bouquet(i*2.38,2.78,.43,1.19);
    bouquet(-.49,y,z+1.89,1.38);tree(3.56,-1.97,1.13,pine)
   }else if(t===1){
    for(const i of sides){
     const x=i*1.86,k=y-.33*i;
     const z=villa(x,k,3.5,5.17,2,i===1?brick:'b67353',cream);
     slope(x,k,z,3.68,5.63,1.61,.38,5.47,iron);
     for(let j=0;j<3;j++)box(x,k+2.72,z-.22+j*.57,3.61-j*1.14,.29,.64,brick);
     box(x,k+2.72,z+1.65,1.5,.44,.19,cream)
    }
    box(-.36,2.47,.43,2.55,.37,3.08,cream);
    plaque(-.36,2.67,.44,1.98,2.73,iron);box(-.36,2.47,3.48,3.14,.79,.36,iron);
    round(-.36,2.88,3.37,.34,.34,gold)
   }else if(t===2){
    const z=villa(-.19,y,5.93,5.11,2,jade,'ffe7bd');
    awning(-.19,1.77,3.24,6.11,jade);
    // A spool of coral thread and a gold needle.
    drum(-.41,y,z,1.92,1.92,.31,clay);
    drum(-.41,y,z+.31,1.5,1.5,2.23,'da5065');
    drum(-.41,y,z+2.53,1.92,1.92,.31,clay);
    for(let i=0;i<3;i++)drum(-.41,y,z+.81+i*.58,1.54,1.54,.07,pink);
    box(1.77,y+.44,z,.17,.17,3.67,gold);
    round(1.77,y+.57,z+3.72,.23,.43,gold);round(1.77,y+.58,z+3.76,.1,.24,iron)
   }else if(t===3){
    const z=villa(-.68,-1.45,5.96,4.88,2,'f9c5ae',cream);
    slope(-.68,-1.45,z,6.58,5.52,1.59,4.39,3.3,'547086');
    awning(-.68,1.03,3.25,6.14,wood);
    drum(-.84,-1.44,z+1.59,1.89,1.89,.18,cream);
    drum(-.84,-1.44,z+1.77,1.06,1.51,1.57,snow);
    disk(-.84,-1.44,z+3.35,1.31,1.31,wood,14);
    round(.73,-1.47,z+2.72,.67,.69,cream);round(.73,-1.45,z+2.72,.4,.41,wood);
    table(-1.97,2.94);table(1.58,2.94)
   }else if(t>=4&&t<=6){
    const col=[wood,rose,'1c6154'][t-4],trim=t===5?black:gold;
    const z=villa(-.31,y,6.6,5.21,t===6?3:2,col,trim);
    if(t===5){
     box(-.31,2.14,2.94,6.88,1.61,.26,black);
     box(-.31,2.14,3.19,6.89,1.61,.14,gold);
     for(const i of sides)box(-.31+3.07*i,2.69,.45,.21,.21,2.51,black)
    }else if(t===6){
     box(-.31,2.11,5.78,6.84,1.28,.33,'a21d24');
     for(const i of sides)box(-.31+2.89*i,2.48,.45,.42,.39,5.55,jade)
    }else awning(-.31,1.79,3.16,6.68,col);
    if(t===4){
     // A saddle-brown leather carryall with two handles and a brass clasp.
     slope(-.31,y,z,5.87,3.47,3.47,4.69,2.53,'ad582f');
     for(const s of sides){
      const front=y+s*1.01;
      for(const i of sides)box(-.31+i*1.23,front,z+3.45,.31,.33,1.83,wood);
      box(-.31,front,z+5.14,2.67,.33,.27,wood)
     }
     for(const i of sides)box(-.31+i*1.63,.77,z,.33,.19,3.47,'5e3527');
     box(-.31,.76,z+1.79,1.19,.21,1.36,wood);box(-.31,.97,z+1.91,.66,.23,.47,gold);
     if(full)for(const i of sides){
      box(-.31+i*1.63,.83,z+2.21,.52,.15,.56,gold);
      box(-.31+i*1.63,.94,z+2.31,.26,.09,.36,wood);
      for(let j=0;j<4;j++)round(-.31+i*1.63,.92,z+.41+j*.36,.055,.075,peach,6)
     }
    }else if(t===5){
     box(-.31,y,z,4.31,2.94,3.73,'ffafbc');
     box(-.31,y,z+.28,3.88,3.06,3.12,'e5688c');
     plaque(-.31,.68,z+.8,2.31,1.91,cream);
     for(const s of sides)round(-.31+s*.41,.72,z+1.73,.33,.54,black);
     box(-.31,y,z+3.74,1.86,1.82,.65,gold);
     slope(-.31,y,z+4.39,2.33,2.21,1.14,3.08,2.73,black)
    }else{
     // Overscale heel. The sole rises from a broad toe to a separate stiletto.
     const nodes=[[-3.41,.38],[-2.89,.24],[-.79,.32],[1.71,2.54],[2.84,2.74],[2.74,4.17],[1.96,3.64],[1.18,2.47],[-.76,1.25],[-2.9,.98]];
     const v=(i,j)=>[nodes[i][0],y+j*.91,z+nodes[i][1]];
     for(let i=0;i<nodes.length;i++){
      const j=(i+1)%nodes.length;
      face(i<4?red:'dfc877',1,v(i,1),v(j,1),v(j,-1),v(i,-1))
     }
     for(const [a,b,p,q] of [[0,1,8,9],[1,2,8,9],[2,3,7,8],[3,4,5,6],[3,6,7,2]])face(scarlet,1,v(a,1),v(b,1),v(p,1),v(q,1));
     box(2.45,y,z,.32,1.79,2.78,red);box(-1.98,y,z,2.52,1.83,.31,gold)
    }
    for(const i of sides)if(full)tree(i*3.2,2.94,.91,pine)
   }else if(t===7){
    const z=villa(-.16,y,6.31,5.38,2,cream,cobalt);
    box(-.16,y,z,3.74,3.49,4.81,'deaf6e');
    box(-.16,y,z+4.42,4.29,4.07,.5,cream);
    if(full)for(let i=-1;i<=1;i++)box(1.73,y+i*.83,z+.61,.08,.45,3.05,lake);
    round(-.16,1,z+2.34,1.64,1.64,cobalt,18);
    round(-.16,1.03,z+2.34,1.35,1.35,cream,18);
    box(-.16,1.07,z+2.34,.18,.19,1.09,iron);box(.23,1.08,z+2.26,.83,.17,.18,iron);
    drum(-.16,y,z+4.93,.31,1.89,1.85,'57d6d3',7);drum(-.16,y,z+6.76,1.89,1.11,.96,'99ece5',7)
   }else if(t===8){
    villa(0,-.71,7.89,5.96,3,'b5876d','f3d5a3');
    for(let i=-3;i<=3;i++)box(i*1.14,2.48,z0,.29,.36,9,cream);
    drum(0,-.76,9.39,2.18,2.18,2.56,cream);
    drum(0,-.76,11.89,2.39,1.94,1.38,jade);
    drum(0,-.76,13.25,1.94,.37,1.29,'46988a');
    box(0,-.76,14.51,.17,.17,1.66,gold);
    for(let i=0;i<7;i++){
     const a=i*.43-.51,x=2.16*cos(a),y=-.76+2.16*sin(a);
     box(x,y,9.79,.36,.36,1.75,cobalt);
     if(full)box(x,y,10.71,.44,.44,.071,cream)
    }
    awning(.03,2.62,3.35,6.59,red)
   }else{
    // Twin fluted Art Deco towers and a central runway.
    for(const j of sides){
     const x=2.52*j,z=j===1?12.23:10.21;
     box(x,-.49,.4,2.64,6.31,z,black);
     for(let i=-1;i<=1;i++){
      box(x+.79*i,2.74,.4,.22,.24,z+.89,peach);
      box(x+1.38,-.59+i*2,.4,.14,.64,z-.4,cobalt)
     }
     for(let i=0;i<3;i++)box(x,-.47,z+.41+i*.71,3.11-.77*i,6.53-1.71*i,.76,i===1?black:gold)
    }
    box(0,-1.84,.41,3.52,3.3,7.81,cobalt);
    box(0,1.5,.42,2.28,6.17,.48,black);box(0,1.5,.92,1.87,6.17,.09,red);
    box(0,-1.84,8.22,3.38,3.21,2.98,cobalt);
    for(let i=0;i<6;i++){
     const z=1.71+i*1.61;
     for(const j of sides){
      const x=2.52*j;
      box(x,2.73,z,2.41,.38,.14,'d9a450');
      if(full){
       for(const k of sides)plaque(x+k*.39,2.79,z+.22,.45,1.03,(i+j+k)%3?'416b8a':peach);
       box(x+1.37,-.49,z,.16,6.19,.18,'bd9958')
      }
     }
    }
    box(0,.17,10.78,3.76,3.21,.42,gold);
    slope(0,.39,11.2,4.39,3.13,3.51,1.21,1.21,rose);
    slope(0,.39,14.71,1.22,1.22,1.54,2.49,1.65,'df587d');
    box(0,.39,14.51,1.66,1.52,.31,gold);
    if(full){
     for(let i=0;i<4;i++)for(const j of sides)box(j*1.08,i*1.12+.39,.96,.12,.17,.33,cream);
     for(let i=-2;i<=2;i++){
      face('e05d82',1,[i*.84-.09,1.97,11.22],[i*.84+.15,1.97,11.22],[i*.25,1.01,14.67])
     }
    }
   }
  }
  path();
  if(c===1)chengdu();else if(c===2)beijing();else shanghai();
  let height=0;
  for(let i=start+2;i<m.data.length;i+=6)height=max(height,m.data[i]);
  return (height-m.Z)/m.K
 }
 return {build}
})();
