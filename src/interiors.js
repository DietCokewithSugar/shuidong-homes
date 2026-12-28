// 静态剖面共用街景的深度缓冲。所有道具只接收城市、房型和本轮翻新等级。
const Interiors=(()=>{
 const {PI,cos,sin,min,max}=Math;
 const ivory='fff1ce',milk='fff9e6',gold='ffc15d',coral='ed7552',ink='463337',leaf='499268';
 // 木作、软装、墙裙、窗外天空
 const finishes=[
  ['ad7048','399b88','84bca1','9ad9ea'],['8d4f38','de483b','257f70','b7dbcf'],
  ['803c2c','b73c36','577989','a8c4d9'],['945549','da6378','8bbcb8','ffcead'],
  ['584047','286079','577385','7d9bb9'],['b17b47','20aaa9','8eddd1','65d5ed']
 ];
 const stage=lv=>max(0,min(5,Math.floor(lv)||0));
 function geometry(c,t,level,fit=0){
  const m=new Mini.Mesh(),lv=stage(level),[wood,accent,wall,sky]=finishes[c];
  const finish=min(lv,stage(fit));
  const trim=lv>=4?'ffc963':wood, cloth=lv?accent:['b48461','c68542','a7543c','d6878e','628297','57c4bf'][c];
  const pair=[-1,1],golden='ebab55',dark='683f34',aqua='50b6ac';
  // Both cameras see the +X and +Y faces. Back faces and undersides stay out of the mesh.
  function box(x,y,z,w,d,h,color,light=1){
   const l=x-w/2,r=x+w/2,b=y-d/2,f=y+d/2,u=z+h;
   m.f(color,1.04*light,[l,b,u],[r,b,u],[r,f,u],[l,f,u]);
   if(h<=0)return;
   m.f(color,.95*light,[l,f,z],[r,f,z],[r,f,u],[l,f,u]);
   m.f(color,.8*light,[r,b,z],[r,f,z],[r,f,u],[r,b,u])
  }
  // Tapered ceramics, lamp shades, padded seats and turned furniture.
  function turn(x,y,z,r,d,h,color,k=1,n=10){
   const point=(i,U)=>[x+r*cos(2*PI*i/n)*(U?k:1),y+d*sin(2*PI*i/n)*(U?k:1),z+(U?h:0)];
   for(let i=0;i<n;i++){
    const a=(i+.5)*2*PI/n;
    if(h>0&&(k<1||sin(a)>0||cos(a)>0))m.f(color,.83+.14*sin(a)-.045*cos(a),point(i,0),point(i+1,0),point(i+1,1),point(i,1));
    m.f(color,1.05,[x,y,z+h],point(i,1),point(i+1,1))
   }
  }
  function cushion(x,y,z,w,d,h,color){
   const contour=(q,Z)=>pair.flatMap(s=>[[x+s*(w/2-q),y+s*(d/2-.1),Z],[x+s*(w/2-.1),y+s*(d/2-q),Z],[x-s*(w/2-.1),y+s*(d/2-q),Z],[x-s*(w/2-q),y+s*(d/2-.1),Z]]);
   const base=contour(0,z),rim=contour(0,z+h*.73),top=contour(.055,z+h);
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    m.f(color,[.77,.9,.83,.81,.89,.98,.94,.8][i],base[i],base[j],rim[j],rim[i]);
    m.f(color,1,rim[i],rim[j],top[j],top[i]);
    m.f(color,1.06,[x,y,z+h],top[i],top[j])
   }
  }
  const shade=(x,y,w,d,z=.018,color='bb8558')=>m.disk(x+.05,y+.04,z,w/2,d/2,color,12);
  function pot(x,y,z,s=1,bloom=false){
   turn(x,y,z,.19*s,.19*s,.39*s,'ea8f60',1.36,8);
   turn(x,y,z+.32*s,.28*s,.28*s,.11*s,ivory,1,8);
   m.disk(x,y,z+.44*s,.235*s,.235*s,dark,8);
   for(let i=0;i<5;i++){
    const p=i*2.4,u=x+cos(p)*s*.39,v=y+sin(p)*s*.38,w=z+(.78+.13*(i%3))*s;
    const a=[x,y,z+.4*s],b=[u,v,w],k=[(x+u)*.5,(y+v)*.5,w-.1*s];
    for(const j of pair){
     const edge=[k[0]-sin(p)*s*.15*j,k[1]+cos(p)*s*.15*j,k[2]-.11*s];
     m.f(i%2?'65ad61':leaf,1+j*.1,a,k,edge);m.f(i%2?'8fc65b':'399b6a',1+j*.1,k,b,edge)
    }
   }
   if(bloom)for(let i=-1;i<=1;i++)m.leaf(x+.16*s*i,y+.06*s*(i%2),z+s*(.86-.08*i*i),.125*s,.25*s,i?coral:gold,5)
  }
  function mug(x,y,z,k=1){
   turn(x,y,z,.11*k,.11*k,.23*k,milk,1.22,8);
   m.disk(x,y,z+.24*k,.098*k,.098*k,dark,8);
   box(x+.14*k,y,z+.07*k,.085*k,.07*k,.115*k,ivory)
  }
  function stack(x,y,z,n=3){
   for(let i=0;i<n;i++){
    const a=x+.06*(i%2);
    box(a,y,z+.116*i,.55,.38,.11,[coral,wall,golden,wood][i%4]);
    box(a,y+.196,z+.116*i+.018,.51,.016,.062,milk)
   }
  }
  function stool(x,y,color){
   shade(x,y,.96,.86,.051);
   turn(x,y,.04,.28,.28,.42,wood,.75,8);
   turn(x,y,.46,.47,.47,.16,color,.93,10)
  }
  function table(x,y,w,d,h,top){
   shade(x,y,w*1.15,d*1.28,.052);
   for(const i of pair)for(const j of pair)box(x+i*(w/2-.17),y+j*(d/2-.16),.03,.135,.135,h-.1,wood);
   box(x,y,h-.15,w,d,.15,top)
  }
  function lantern(x,y,z,color){
   box(x,y,z+.62,.06,.06,3.62-z-.62,dark);
   turn(x,y,z+.08,.24,.24,.25,color,1.4,10);
   turn(x,y,z+.33,.336,.336,.28,color,.68,10);
   for(const i of [0,.61])turn(x,y,z+i,.21,.21,.08,gold,1,8);
   box(x,y,z-.24,.058,.058,.24,golden)
  }
  function rug(x,y,w,d,color){
   box(x,y,.025,w,d,0,color);
   for(const s of pair){
    box(x+s*(w*.5-.13),y,.032,.065,d-.2,0,ivory);
    box(x,y+s*(d*.5-.13),.033,w-.2,.055,0,ivory);
    for(let i=0;i<9;i++)box(x+s*w*.5,y-d*.4+i*d*.1,.029,.19,.068,0,color)
   }
  }
  // Layered window relief sits behind the casework. Horizon and foreground vary by street.
  function windowView(){
   const wide=c===4||c===5||t>6,w=wide?5.65:4.2,x=wide?0:.32,L=x-w/2,R=x+w/2,y=-2.79;
   box(x,y,.83,w+.28,.14,2.39,wood);
   box(x,y+.09,.98,w,.06,2.08,sky);
   const sun=x+w*(t%2?-.26:.26);
   for(let i=0;i<12;i++){
    const p=i*PI/6,q=p+PI/6;
    m.f(c===2||c===4?milk:'ffdf82',1,[sun,y+.14,2.62],[sun+.29*cos(p),y+.14,2.62+.29*sin(p)],[sun+.29*cos(q),y+.14,2.62+.29*sin(q)])
   }
   if(c===3||c===4){
    for(let i=0;i<8;i++){
     const X=L+(i+.5)*w/8,h=.57+((i*7+t*3)%8)*.12;
     box(X,y+.15,.98,w/8,.028,h,i%2?'7992a0':'648097');
     if(i===3||i===6)box(X,y+.15,.98+h,.055,.04,.35,'546677');
     for(let j=0;j<h-.25;j+=.29)box(X,y+.17,1.12+j,w*.067,.02,.07,(j>.28||i%2)?'abc7ce':'ffe59c')
    }
   }else{
    for(let i=0;i<4;i++){
     const X=L+w*i/4;
     m.f(c===2?'7592a2':c===5?'39afa6':'68ab94',1,[X,y+.17,1.48],[X+w*.15,y+.17,c===5?1.88:2.21+.21*(i%2)],[min(R,X+w*.32),y+.17,1.48])
    }
    box(x,y+.19,.98,w,.03,.64,c===2?'eefcff':c===1?'93bb71':aqua);
    for(let i=0;i<6;i++)box(L+w*(i+.5)/6,y+.22,1.12+.29*(i%2),.38,.024,.05,'cbf3df')
   }
   for(const s of pair)box(x+s*w/2,y+.187,.9,.12,.18,2.26,trim);
   if(c!==5)for(let i=1;i<(wide?4:3);i++)box(L+w*i/(wide?4:3),y+.24,.96,.082,.12,2.08,c===4?ink:wood);
   if(c===2||c===4)box(x,y+.24,2.58,w,.14,.09,wood);
   box(x,y+.26,.85,w+.48,.5,.15,ivory);
   if(lv||c===1||c===3){
    for(let i=0;i<9;i++){
     const a=(w+.24)/9,X=L-.12+a*(i+.5),tone=i%2?ivory:cloth;
     box(X,-2.5,3.12,a,.48,.13,tone);
     box(X,-2.29,2.86,a,.09,.3,tone);
     if(lv&&c===3)m.f(tone,.97,[X-a/2,-2.242,2.87],[X-a*.28,-2.242,2.72],[X+a*.28,-2.242,2.72],[X+a/2,-2.242,2.87])
    }
   }
   if(lv>=2){
    box(R-.57,-2.36,1,.97,.37,.26,wood);
    for(let i=0;i<4;i++)m.leaf(R-.92+.24*i,-2.36,1.18,.16,.41,i%2?coral:leaf,5)
   }
  }
  function base(){
   box(0,0,-.39,7.9,6.05,.24,wood);
   box(0,0,-.15,8,6.15,.13,lv>=4?gold:'dda46d');
   const slats=finish?['e6ac6c','f5b77a','ffca8e']:lv||c||t?['efbf86','ffd29a','f7c48e']:['dbccad','ddd1ba','ddceb3'];
   for(let i=0;i<12;i++){
    const y=-2.75+i*.5;
    box(0,y,-.02,7.84,.49,.02,slats[(i*5+t)%3]);
    box(-2.8+((i*4+t)%9)*.67,y,.004,.024,.47,0,'d59f69')
   }
   box(-3.79,0,0,.27,6,3.52,lv?'ffedbf':'f7e0bc');
   box(0,-2.92,0,7.84,.26,3.52,lv?'fff0cd':'f8debb');
   for(const h of [0,.78,3.42]){
    const tone=h===0?wall:h===.78?trim:wood;
    box(-3.77,0,h,.43,6.05,h===0?.78:.15,tone);
    box(0,-2.91,h,7.89,.41,h===0?.78:.15,tone)
   }
   for(const [x,y] of [[-3.61,-2.72],[-3.72,2.9],[3.78,-2.86]])box(x,y,0,.25,.3,3.55,wood);
   box(-3.44,0,.006,.4,5.5,0,'db9f68');box(0,-2.54,.008,7.43,.53,0,'db9f68');
   windowView();
   if(finish){
    const silk=['','ed9957','cd6054','3f9d92','447485','c74651'][finish];
    const w=c===4||c===5||t>6?5.65:4.2,x=w>5?0:.32;
    // A separate fit-out dresses the window without changing the regular renovation.
    for(const s of pair){
     const X=x+s*w/2;
     for(let i=0;i<3;i++){
      const Y=-2.32+(i%2)*.061;
      box(X+(i-1)*.17,Y,.99,.19,.11,2.1,i===1?milk:silk)
     }
     box(X,-2.23,1.51,.55,.12,.1,gold)
    }
    for(const s of pair)box(0,3.081,-.31+s*.047,7.8,.015,.04,ivory);
    if(finish>=2)box(-3.68,0,3.57,.63,6.07,.077,gold);
    if(finish>=3)box(0,-2.87,3.57,7.89,.55,.077,gold);
    if(finish>=4)for(let i=0;i<11;i++)turn(-3.41,-2.36+.48*i,3.09+.18*cos(.6*i),.086,.086,.14,i%2?gold:ivory,1,5);
    if(finish===5)box(0,3.077,-.14,7.97,.039,.13,silk)
   }
   if(lv>=3){
    box(-2.83,.18,3.48,1.9,.15,.13,wood);
    lantern(-2,.18,2.41,lv>=4?gold:'ffc59a')
   }
   if(lv>=4){
    box(-3.69,2.95,3.29,.51,.34,.18,gold);
    box(3.8,-2.88,3.29,.33,.48,.18,gold)
   }
   if(lv>=5){
    for(let i=0;i<10;i++){
     const p=PI*i/5,q=p+PI/5,r=i%2?.18:.41,s=i%2?.41:.18;
     m.f('ffce51',i%2?.9:1.1,[0,-2.03,3.18],[r*sin(p),-2.23,3.18+r*cos(p)],[s*sin(q),-2.23,3.18+s*cos(q)])
    }
   }
  }
  function wallArt(y,z,size=1){
   box(-3.6,y,z,size*.12,size*1.32,size,trim);
   box(-3.52,y,z+size*.09,.08,size*1.15,size*.82,ivory);
   box(-3.465,y+.27*size,z+.53*size,.04,.24*size,.24*size,'ffa453');
   for(let i=0;i<2;i++){
    const Y=y+(i-.5)*size*.37;
    m.f(i?accent:'87b887',1,[-3.42,Y-.33*size,z+.2*size],[-3.42,Y-.08*size,z+(.74-.22*i)*size],[-3.42,Y+.33*size,z+.2*size])
   }
  }
  function shelf(y,z,n){
   box(-3.24,y,z,.83,2.54,.14,wood);
   for(let i=0;i<n;i++){
    box(-3.24,y+.87-.21*i,z+.14,.43,.19,.36+.14*((i+t)%3),[cloth,ivory,golden,coral][i%4]);
    box(-3.015,y+.87-.21*i,z+.24,.016,.16,.05,ivory)
   }
   pot(-3.24,y-.73,z+.14,.75)
  }
  function cat(x,y,z){
   shade(x,y,1.14,.85,z+.01,'965e40');
   turn(x-.17,y,z+.05,.44,.35,.35,'e79443',.88,10);
   cushion(x+.16,y+.09,z+.21,.63,.61,.56,'f7a14e');
   for(const s of pair){
    const X=x+.16+s*.2;
    m.f(golden,.84,[X+s*.07,y+.21,z+1.08],[X+.12,y+.41,z+.67],[X+.08,y-.06,z+.67]);
    m.f(golden,.94,[X-.1,y+.24,z+.68],[X+s*.07,y+.21,z+1.08],[X+.12,y+.41,z+.67]);
    box(x+.19+s*.15,y+.41,z+.48,.073,.03,.094,ink);
    box(x+.16+s*.16,y+.25,z+.043,.19,.27,.18,ivory)
   }
   box(x+.19,y+.417,z+.39,.17,.026,.084,milk);
   box(x+.47,y+.19,z+.5,.03,.068,.084,ink)
  }
  function home(){
   const bare=!t&&!lv;
   wallArt(-.61,1.69,1.36);
   if(!bare)shelf(1.6,1.97,3+t%4);
   rug(-.22,.54,5.28,3.37,bare?'ce955d':lv?'6db6a4':'d88a62');
   // From a folded daybed and packing crates to an upholstered reading corner.
   const w=2.85+.29*(t%4);
   shade(.04,-1.32,w+.58,2.02);
   box(0,-1.42,.04,w,1.49,.27,wood);
   cushion(0,-1.44,.31,w,1.54,.42,bare?'ede0be':cloth);
   if(!bare){
    cushion(0,-2.05,.6,w,.43,.82,cloth);
    for(const s of pair){
     cushion(s*(w*.5-.14),-1.35,.4,.36,1.54,.61,cloth);
     cushion(s*(w*.5-.68),-1.57,.74,.66,.34,.6,s<0?gold:milk)
    }
   }else{
    cushion(-.97,-1.38,.74,.6,1.16,.23,milk);
    box(.44,-1.42,.744,1.74,1.49,.13,'7db5ac');box(-.29,-1.42,.88,.12,1.49,0,milk)
   }
   if(bare||t===1){
    for(let i=0;i<2;i++){
     const z=.04+.79*i;
     box(-2.83,1.68,z,1.13,.98,.78,i?'df9d63':'c88a56');
     box(-2.83,1.68,z+.78,.21,.99,.01,ivory);box(-2.83,2.18,z+.47,.21,.02,.32,ivory)
    }
   }else{
    table(-2.87,.69,1.01,2.55,.91,wood);
    if(t===3||t>=7){box(-3.03,.68,.92,.16,1.77,1.1,ink);box(-2.94,.68,1.04,.04,1.61,.88,'659ca2')}
    else pot(-2.88,.21,.92,1,true)
   }
   table(-.7,.45,1.88,1.13,.61,bare?'d29965':ivory);stack(-1.13,.41,.61,2+t%3);mug(-.21,.52,.61);
   cat(.97,1.43,.05);
   shade(2.83,-1.33,1.25,1.21);pot(2.83,-1.33,.04,1.55,t===4||t>6);
   if(t>=4)stool(2.58,.44,gold)
  }
  function chengdu(){
   const tea=t===3,grill=t===0||t===4;
   // Jade tile backsplash, prep counter, steamer baskets and bamboo chopsticks.
   for(let i=0;i<6;i++)box(-3.55,-2+i*.82,.65,.22,.78,1.23,i%2?'7bb394':'87ba93');
   box(-3.02,.06,.01,1.2,4.91,1.05,wood);box(-3.02,.06,1.06,1.29,5.03,.14,ivory);
   for(let i=0;i<4;i++){
    box(-2.4,-1.77+1.2*i,.19,.06,1.09,.68,cloth);
    box(-2.35,-1.77+1.2*i,.72,.05,.28,.075,gold)
   }
   for(let i=0;i<3;i++)turn(-3,-1.08,1.2+i*.23,.5,.5,.21,i%2?ivory:'d89649');
   for(let i=0;i<3;i++)turn(-3,.04+i*.53,1.2,.19,.19,.35,[coral,leaf,gold][i],1.25,7);
   shelf(-.42,2.18,5);
   lantern(-2.97,2.17,2.47,accent);lantern(3.19,-2.13,2.45,accent);
   shade(2.99,-1.4,1.2,1);pot(2.99,-1.4,.03,1.44);
   if(tea){
    // The teahouse mascot sits on the end of the counter.
    turn(-2.98,1.92,1.2,.34,.34,.31,ink);
    cushion(-2.98,1.92,1.49,.77,.71,.64,milk);
    for(const s of pair){
     turn(-2.98+s*.32,1.98,2.02,.14,.14,.2,ink,1,7);
     box(-2.98+s*.17,2.28,1.75,.17,.054,.18,ink)
    }
    box(-2.98,2.29,1.64,.11,.04,.07,ink)
   }
   if(lv)rug(.62,.37,4.91,3.96,'b95b3f');
   if(grill){
    table(.5,-.21,3.45,1.68,1.04,'dd944a');
    box(.51,-.19,1.04,2.8,1.17,.23,ink);
    for(let i=0;i<6;i++){
     const x=-.56+.43*i;
     box(x,-.06,1.29,.063,1.6,.063,ivory);
     for(let j=0;j<3;j++)box(x,-.61+j*.36,1.27,.28,.31,.19,[coral,gold,leaf,'aa3b28'][(i+j+t/4)%4])
    }
    for(let i=0;i<3;i++)stool(-.67+i*1.19,1.49,cloth)
   }else{
    const x=.52,y=.13;
    shade(x,y,3.32,3.03,.054);
    turn(x,y,.05,.52,.52,.74,wood,.79);turn(x,y,.79,1.48,1.48,.18,'df9958',1,16);
    for(let i=0;i<4;i++)stool(x+2.12*cos(i*PI/2+.25),y+2.12*sin(i*PI/2+.25),cloth);
    if(tea){
     turn(x,y,.97,.38,.38,.51,wall,.84);turn(x,y,1.48,.31,.31,.09,ivory,.45);
     box(x+.44,y,1.24,.33,.14,.16,wall)
    }else{
     turn(x,y,.97,.66,.66,.43,'673938',1.31,14);
     turn(x,y,1.4,.89,.89,.08,gold,1,14);
     m.disk(x,y,1.49,.78,.78,'c8391e',16);
     for(let i=0;i<7;i++)box(x+.56*cos(i),y+.56*sin(i),1.5,.21,.18,.07,[gold,leaf,milk][i%3]);
     if(t>=6)for(const s of pair){
      box(x+.29*s,y,1.48,.05,1.45,.12,golden);box(x,y+.29*s,1.48,1.45,.05,.12,golden)
     }
    }
    for(let i=0;i<4;i++)mug(x+1.16*cos(i*PI/2+.25),y+1.16*sin(i*PI/2+.25),.97)
   }
  }
  function beijing(){
   const shop=[1,3,4,5].includes(t);
   // Lacquered lattice bookcase and a raised kang with a low tea table.
   for(let i=0;i<5;i++)box(-3.45,-2.2+1.12*i,.01,.26,.13,3.46,wood);
   for(const h of [.42,1.75,2.13,3.01])box(-3.46,.02,h,.32,5.49,.09,wood);
   for(let i=0;i<4;i++){
    const y=-1.65+i*1.12;
    box(-3.37,y,.57,.1,.85,1.03,i===1?cloth:ivory);
    box(-3.32,y,2.29,.07,.86,.54,wall)
   }
   lantern(3.1,-2.21,2.49,accent);lantern(-2.97,2.31,2.49,accent);
   rug(.46,.23,5.51,4.19,t>=7?'964237':wall);
   if(!shop){
    box(-.4,-1.19,.05,4.66,1.96,.41,wood);
    box(-.41,-1.2,.46,4.73,2.01,.12,trim);
    cushion(-.4,-1.19,.58,4.54,1.83,.24,ivory);
    for(let i=0;i<2;i++)cushion(-1.88+2.96*i,-1.31,.82,.73,1.24,.29,cloth);
    box(-.44,-1.27,.82,1.36,1.12,.38,wood);
    mug(-.15,-1.1,1.2);stack(-.79,-1.32,1.2,2);
    cat(-1.45,1.28,.06);
    stool(.27,1.47,cloth);if(t>=6)stool(1.54,1.47,cloth)
   }else{
    table(-.52,-.74,4.16,1.78,1.1,wood);
    box(-.52,.08,.18,3.94,.12,.78,cloth);
    for(let i=0;i<3;i++){
     const x=-1.96+1.43*i;
     if(t===3){
      turn(x,-.71,1.1,.32,.32,.37,wall,1.2);
      for(let j=0;j<4;j++)turn(x,-.71,1.47+j*.24,.16,.16,.22,coral,.9,8)
     }else if(t===4){
      mug(x,-.67,1.1,1.47);stack(x+.29,-1.13,1.1)
     }else{
      turn(x,-.71,1.1,.45,.45,.29,golden,1.12);
      for(let j=0;j<3;j++)m.leaf(x+.24*cos(2*j),-.71+.24*sin(2*j),1.37,.22,.36,t===1?milk:'bf522f',6)
     }
     stool(x,1.18,cloth)
    }
   }
   // A flowering crabapple in a glazed planter.
   shade(2.89,-.03,1.33,1.21,.055);
   turn(2.89,-.03,.05,.38,.38,.63,wall,1.36);
   box(2.89,-.03,.64,.12,.12,1.35,dark);
   for(let i=0;i<5;i++)m.leaf(2.89+.43*cos(i*2.51),-.03+.41*sin(i*2.51),1.39+.13*i,.39,.72,i%2?'ef8092':'f6b296',6)
  }
  function shanghai(){
   // Street florist, tailor and boutique share a scalloped display window.
   const flower=t===0,coffee=t===3;
   wallArt(.53,2,1.25);
   for(let j=0;j<2;j++){
    const y=-1.43+2.75*j;
    box(-3.01,y,.04,1,2.46,1.1,cloth);
    box(-3.01,y,1.14,1.14,2.53,.15,ivory);
    for(const s of pair){
     const u=y+s*.54;
     if(flower)pot(-3,u,1.3,.96,true);
     else if(coffee){turn(-2.99,u,1.3,.32,.32,.69,wood);turn(-2.99,u,1.99,.34,.34,.08,gold)}
     else bag(-3.01,u,1.29,s===1?gold:coral)
    }
   }
   function bag(x,y,z,tone){
    box(x,y,z+.47,.37,.11,.31,wood);box(x,y,z+.43,.21,.21,.27,ivory);
    cushion(x,y,z,.78,.41,.55,tone);box(x,y+.225,z+.27,.16,.05,.11,gold)
   }
   rug(.64,.78,4.69,3.88,lv?'b93c62':'efa798');
   if(coffee){
    table(.19,-.17,2.48,1.42,.9,ivory);
    for(const i of pair){mug(.19+i*.72,-.17,.9,1.21);stool(.19+i*1.83,-.17,cloth)}
    pot(.19,-.17,.91,.72,true)
   }else{
    turn(.02,.23,.05,1.16,1.16,.53,cloth);turn(.02,.23,.58,1.19,1.19,.13,ivory);
    if(flower)pot(.02,.23,.71,1.75,true);
    else if(t===2||t===9){
     turn(.02,.23,.71,.14,.14,1.71,wood);
     turn(.02,.23,1.07,.73,.73,.79,cloth,.37);
     turn(.02,.23,1.87,.26,.26,.45,cloth,1.64);
     turn(.02,.23,1.82,.29,.29,.1,gold);
     turn(.02,.23,2.34,.23,.23,.18,ivory)
    }else if(t===7){
     turn(.02,.23,.71,.39,.39,.39,wood,.7);
     turn(.02,.23,1.1,.17,.17,.62,aqua,3.53,8);
     turn(.02,.23,1.72,.6,.6,.21,'8ceae9',.61,8)
    }else if(t===6){
     for(const s of pair){cushion(.02+s*.37,.23,.72,.57,1.25,.31,cloth);box(.02+s*.37,.01,1.02,.54,.63,.19,ivory)}
    }else for(const i of pair)bag(.02+i*.49,.24,.72,i===1?cloth:'6a9988')
   }
   for(let i=0;i<3;i++){
    const x=1.39+i*.69;
    box(x,-1.55,0,.63,.64,.51+i*.31,i%2?ivory:cloth);
    box(x,-1.55,.52+i*.31,.12,.65,.01,wood);box(x,-1.22,0,.12,.01,.51+i*.31,wood)
   }
   if(!flower)pot(2.81,1.49,.04,1.28,true)
  }
  function manhattan(){
   // Brick wall, corkboard, rolling chair, coffee and individual trading screens.
   for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    const y=-2.08+j*.81+.36*(i%2);
    box(-3.6,y,1.04+i*.45,.14,.77,.415,i%2?'bb7158':'c88363')
   }
   box(-3.48,.14,1.47,.11,3.6,1.43,wood);box(-3.42,.14,1.57,.04,3.38,1.23,'f3e1b3');
   for(let i=0;i<7;i++)box(-3.38,-1.13+i*.43,1.67,.033,.23,.23+(i+t)%5*.16,i%2?aqua:coral);
   shelf(-.31,.8,4);
   rug(.33,.43,4.72,3.63,lv?cloth:'bd8b67');
   table(.37,-.92,4.49,1.73,1.04,'d89460');
   const count=t<2?1:t<5?2:3;
   for(let i=0;i<count;i++){
    const x=.37+(i-(count-1)/2)*1.42;
    box(x,-1.23,1.04,.49,.41,.09,ink);box(x,-1.23,1.1,.12,.11,.25,ink);
    box(x,-1.23,1.32,1.33,.13,.96,ink);box(x,-1.15,1.41,1.22,.04,.79,'264c66');
    for(let j=0;j<5;j++)box(x-.44+.22*j,-1.117,1.51,.13,.045,.11+((t+i+j)%5)*.11,j===2?coral:'73dfc5')
   }
   box(.37,-.43,1.046,1.3,.39,.06,ink);mug(2.28,-.39,1.07,1.14);stack(-1.33,-.49,1.045,3);
   shade(.31,.96,1.68,1.61,.052);
   turn(.31,.96,.06,.49,.49,.09,wood);box(.31,.96,.15,.18,.18,.45,ink);
   cushion(.31,.96,.6,1.28,1.26,.26,cloth);cushion(.31,1.49,.76,1.31,.37,1.19,cloth);
   box(.31,1.69,1.38,.77,.04,.16,gold);
   if(t>=2)stool(-1.46,.69,golden);
   pot(2.87,1.49,.04,1.69)
  }
  function maldives(){
   // A cutaway deck extends beyond the bedroom over the lagoon.
   const water=[4,5,8,9].includes(t);
   for(let i=0;i<9;i++)box(-3.56,-2.25+.59*i,.17,.12,.11,3.26,'d6aa76');
   wallArt(.34,1.67,1.51);
   rug(-.62,.48,4.48,3.99,lv?wall:'e7ad66');
   const w=t===0?2.23:3.19;
   shade(-.54,-.04,w+1,4.5,.051);
   box(-.54,-.09,.06,w+.32,3.92,.45,wood);box(-.54,-1.97,.29,w+.38,.25,1.07,trim);
   cushion(-.54,-.09,.51,w,3.83,.41,milk);
   const n=t===0?1:2;
   for(let i=0;i<n;i++)cushion(-.54+(i-(n-1)/2)*1.46,-1.26,.93,1.29,.79,.25,ivory);
   cushion(-.54,.54,.92,w+.04,2.32,.21,cloth);
   for(const s of pair)box(-.54,1.19+s*.15,1.14,w,.12,0,milk);
   if(t>=3){
    for(const i of pair){
     for(const j of pair)box(-.54+i*1.74,-.09+j*1.83,.34,.095,.095,2.74,wood);
     box(-.54+i*1.74,-.09,3.08,.15,3.89,.13,wood);
     box(-.54,-.09+i*1.83,3.08,3.64,.15,.13,wood)
    }
    for(let i=0;i<5;i++)box(-2.08+i*.24,-1.73,.51,.25,.15,2.67,i%2?ivory:milk)
   }
   if(water){
    box(2.84,.86,.07,1.83,3.88,.1,ivory);box(2.84,.86,.17,1.63,3.64,.02,'32bfc8');
    for(let i=0;i<8;i++)box(2.43+.81*(i%2),-.59+.39*i,.2,.55,.071,0,'94f3e9')
   }else{
    table(2.53,.43,1.46,1.39,.78,ivory);
    turn(2.47,.41,.78,.28,.28,.47,golden,.92);box(2.47,.41,1.23,.07,.07,.36,coral);
    stool(2.47,1.98,cloth)
   }
   pot(2.57,-1.7,.04,1.66)
  }
  m.locate(0,0,.39);
  base();
  [home,chengdu,beijing,shanghai,manhattan,maldives][c]();
  return m.seal()
 }
 // Keep one angle per detail panel. No global listeners, renderer or scene timer.
 const panels=new WeakMap();
 function html(c,t,level,fit=0){
  const lv=stage(level),finish=min(lv,stage(fit));
  return `<div class="roomView" data-room="${[c,t,lv,finish].join(',')}">
   <canvas role="img" aria-label="${['起居室','餐馆','京味厅堂','临街小店','办公间','海景卧室'][c]}${finish?' · 精装':''}"></canvas>
   <button type="button" aria-label="切换室内视角">
    <svg aria-hidden="true" width="23" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5c-5 2-5 7 5 8m-3-3 3 3-3 3M19 13c5-2 5-7-5-8m3 3-3-3 3-3"/></svg>
    换视角
   </button>
  </div>`
 }
 function paint(canvas,data,angle){
  // A fixed aspect ratio and object-fit allow safe relayout even when the drawer is hidden.
  const yaw=angle?1.04:.49,pitch=.51,C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  let l=Infinity,r=-Infinity,top=Infinity,bottom=-Infinity;
  for(let i=0;i<data.length;i+=6){
   const x=data[i],y=data[i+1],z=data[i+2],u=x*C-y*S,v=(x*S+y*C)*Q-z*P;
   l=min(l,u);r=max(r,u);top=min(top,v);bottom=max(bottom,v)
  }
  const scale=.96*min(canvas.width/(r-l),canvas.height/(bottom-top));
  Mini.paint(canvas,data,{yaw,pitch,mid:0,scale,dx:-(l+r)*scale/2,dy:-(top+bottom)*scale/2})
 }
 function mount(root){
  const view=root.querySelector('.roomView');
  if(!view){panels.delete(root);return}
  const canvas=view.querySelector('canvas'),button=view.querySelector('button');
  const key=view.dataset.room,[c,t,lv,fit]=key.split(',').map(Number);
  let state=panels.get(root);
  if(state?.key!==key){
   const angle=state?.c===c&&state.t===t?state.angle:0;
   state={key,c,t,angle,data:geometry(c,t,lv,fit)};
   panels.set(root,state)
  }else if(button.onclick)return;
  canvas.height=Math.round(240*min(2,window.devicePixelRatio||1));
  canvas.width=Math.round(canvas.height*1.42);
  button.onclick=()=>{
   state.angle=1-state.angle;
   paint(canvas,state.data,state.angle)
  };
  paint(canvas,state.data,state.angle)
 }
 return {html,mount,geometry}
})();
