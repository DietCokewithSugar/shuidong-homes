// A z-up coachbuilder. The showroom and the street share the same body
// stations, glazing, wheels and aero parts. Only small trim is dropped at distance.
const Motor=(()=>{
 const {PI,cos,sin,min,max,abs}=Math;
 const paints=[
  ['f56a35','209f9c','fa7761','4797ea','f34736','0b778a'],
  ['6fa94a','94ba61','29a37b','ff6827','116a50','eefff0'],
  ['b93337','3b7390','e5ac38','d13229','273857','c82238'],
  ['8d8de7','f9ebe7','2c7ab1','914ada','251c41','8e45ee'],
  ['cf8e58','3e94cd','ffb70a','3a5ca1','ef8a19','293146'],
  ['47bdd5','ffa24a','328ab9','ff6881','717ae8','1c3c74']
 ];
 const accents=['ffde62','e1ff90','f9ce6f','ff78c6','ffb320','66faf4'];
 const white='fffcdf',ink='172335',glass='244056',chrome='dde9ed';
 const grade=[
  // Half length, tire radius, axle line, hood, canopy, rear glass, roof, windshield.
  [1.87,.433,1.13,.88,1.57,-1.55,-1.07,.13,.86], // Short-wheelbase rally hatch
  [2.01,.449,1.26,.83,1.42,-1.46,-.91,-.09,.77], // Open two-seater
  [2.16,.462,1.33,.86,1.48,-1.78,-.92,-.06,.89], // Long-bonnet grand tourer
  [2.12,.47,1.28,.78,1.36,-1.59,-.83,.12,1.19], // Track coupe with high wing
  [2.23,.477,1.38,.748,1.30,-1.86,-.68,.32,1.41], // Mid-engine wedge
  [2.26,.484,1.37,.675,1.26,-1.57,-.69,.34,1.53] // Canopied prototype
 ];
 function tint(color,a,white=0){
  const x=parseInt(color,16);
  return [16,8,0].map(i=>min(255,Math.round((x>>i&255)*a+white)).toString(16).padStart(2,'0')).join('')
 }
 // Global silhouettes. Each chassis carries its own wheelbase and cabin
 // stations. Trim options change the running gear, aerodynamics and accessories.
 const bodies=[
 //     L    r    A    H    Z     R     U     V    F
  [2.00,.51,1.31,1.07,1.74,-1.89,-1.78, .30, .78], // 4x4
  [2.18,.53,1.45,1.11,1.70, -.73, -.65, .30, .82], // pickup
  [2.10,.43,1.30, .81,1.38,-1.57,-1.14,-.07, .32], // spider
  [1.93,.45,1.19, .91,1.54,-1.67,-1.02, .13, .88], // rally
  [2.21,.44,1.39, .91,1.53,-1.89,-1.48, .25,1.04], // estate
  [2.18,.43,1.42, .61,1.01, -.62, -.58,-.22, .34], // single-seater
  [2.17,.47,1.36, .92,1.42,-1.91,-1.08,-.15, .58], // muscle
  [1.82,.51,1.21, .72,1.55,-1.32, -.84, .16, .63], // buggy
  [1.93,.40,1.25,1.03,1.74,-1.85,-1.68,1.25,1.79], // camper
  [2.17,.48,1.34, .74,1.28,-1.82, -.48, .36,1.73], // concept
  [2.24,.47,1.39, .76,1.26,-1.52, -.75,-.14,1.05], // endurance
  [2.24,.43,1.42,1.01,1.57,-1.78,-1.12, .17, .88], // limo
  [2.09,.45,1.34, .84,1.37,-1.80, -.79, .23, .94], // drift
  [2.04,.46,1.24, .84,1.23,-1.68,-1.15,-.37, .03]  // vintage
 ];
 const palettes=[
  '85977d e07734 3c949c 315ea1 973946 222842',
  'd67336 47aabc e9b249 c32835 223e59 674398',
  '9ad5bf ff8877 f3eac1 286b9b aa2431 222637',
  'eea52a 61bda9 e94645 2057a7 e7eff3 44329f',
  '68b8c2 f0e1b9 942f51 42558e 266251 363046',
  'e13237 52c8d2 57a95f e6791a 232b36 775bda',
  'd65235 f0c438 1a8262 753d9b 273e66 272039',
  'f09022 83ce64 41becc e43447 225684 533399',
  '68a199 f48f72 96b7db ffbd52 c84755 5a3a91',
  '5c8fbe e0d9bf 47c4c3 fb6057 462760 263352',
  '4fa5d4 d44048 f6c451 366551 1e3282 dfe5f1',
  '8899b4 682c45 2f6059 344676 e4ded6 222838',
  '6894dc d37c51 e7f09a 44c2c7 ef4e66 5347a1',
  'e54432 6baac9 f3e2ba 25594a 30436f 811d46'
 ].map(a=>a.split(' '));
 const styles=['短轴钢炮','双座敞篷','长头轿跑','赛道跑车','中置超跑','原型赛车','硬派越野','沙漠皮卡','复古敞篷','拉力赛车','旅行猎装','方程式','美式肌肉','轻型越野','复古厢车','未来概念','勒芒赛车','豪华轿车','山道飞车','复古赛车'];
 const kind=id=>valid(id)?styles[id<36?id%6:Math.floor(id/6)]:'';
 function build(id,small=false){
  if(!valid(id))return new Float32Array(0);
  const family=Math.floor(id/6),q=id%6,m=new Mini.Mesh();
  const region=family<6?family:(family+q)%6,g=family<6?q:(family*3+q)%6;
  const [L,r,A,H,Z,R,U,V,F]=family<6?grade[g]:bodies[family-6];
  const paint=family<6?paints[region][g]:palettes[family-6][q],hi=tint(paint,.92,57),edge=tint(paint,.85,22);
  const stripe=family>=6?[white,ink,'fcdd99','f2fbff','ffcd58',family%2?'63fbe0':'f590e4'][q]:region===1&&g===5?'23604c':g<3?[white,'e8efcd','fed079',ink,white,'ecffff'][region]:accents[region];
  const metal=(family>=6?q:g)>=4?stripe:chrome,detail=!small;
  const f=m.f.bind(m),b=m.box.bind(m),both=[-1,1];
  const face=(c,a,b,d,e,l=1)=>f(c,l,a,b,d,e);
  const line=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t);
  const add=([x,y,z],a=0,b=0,c=0)=>[x+a,y+b,z+c];
  function band(c,a,b,u,v,l,h,dz=.014){
   const q=(x,y)=>add(line(line(a,u,y),line(b,v,y),x),0,0,dz);
   face(c,q(0,l),q(1,l),q(1,h),q(0,h))
  }
  function rod(a,b,w,col){
   const p=add(a,0,w*.54,0),q=add(b,0,w*.54,0),u=add(a,0,-w*.54,0),v=add(b,0,-w*.54,0);
   face(col,p,q,v,u);
   for(const s of both){
    const t=s===1?p:u,z=s===1?q:v;
    face(col,t,z,add(z,0,0,-w),add(t,0,0,-w),s===1?.84:.68)
   }
  }
  function wheel(x,s){
   const y=s*1.019,n=small?9:24;
   const P=(a,k,d)=>[x+r*k*cos(a),y+d*s,r+r*k*sin(a)];
   // Rounded tire wall, machined rim and sunken brake disc.
   for(let i=0;i<n;i++){
    const a=i*2*PI/n,h=(i+1)*2*PI/n,light=.85+.2*sin(a)-.07*cos(a);
    const ring=(k,z,K,Z,c,l=1)=>f(c,l,P(a,k,z),P(h,k,z),P(h,K,Z),P(a,K,Z));
    if(family===11||family===13||family===19){
     f('242835',1,P(a,.97,-.24),P(h,.97,-.24),P(0,0,-.24));
     if(detail)ring(.65,-.241,.5,-.246,'616671')
    }
    ring(.97,-.24,1,-.036,'242933',light);
    ring(1,-.036,.92,.008,'323645',light);
    ring(.92,.008,.73,.021,'151d28');
    if(detail){
     ring(.73,.021,.641,.025,metal,1.03-.19*sin(a));
     ring(.641,.025,.55,.006,'435064')
    }
    f('243143',1,P(a,detail?.55:.73,.007),P(h,detail?.55:.73,.007),P(0,0,.007))
   }
   const spokes=[6,5,7,5,6,8][region];
   if(detail)for(let j=0;j<spokes;j++){
    const a=2*PI*j/spokes+(x>0?.19:0),sweep=(g>=3?.28:.06)*s;
    face(g>=4?metal:'d8e0e4',P(a,.13,.03),P(a+sweep,.64,.028),P(a+sweep+.155,.64,.028),P(a+.6,.14,.03));
    face('8a9eac',P(a,.13,.03),P(a+sweep,.64,.028),P(a+sweep-.06,.64,.028),P(a-.39,.14,.03))
   }
   const count=small?6:12;
   for(let j=0;j<count;j++){
    const a=j*2*PI/count,h=(j+1)*2*PI/count;
    f(small?chrome:ink,1,P(a,small?.44:.25,.036),P(h,small?.44:.25,.036),P(0,0,.036));
    if(detail)f(stripe,1,P(a,.14,.04),P(h,.14,.04),P(0,0,.04))
   }
  }
  if(family>=6){
   const k=family-6,truck=k<2,high=truck||k===8,formula=k===5,vintage=k===13,buggy=k===7;
   const naked=formula||vintage||buggy,spider=k===2,topless=naked||spider;
   const aero=k===9||k===10||k===12,heritage=spider||vintage||k===8||k===11;
   const trim=heritage?chrome:stripe,roof=k===8||truck&&q===0?white:q===1||q===4||aero?ink:paint;
   const sill=naked?.59:high?.92:.88;
   const lower=truck||buggy?.33:spider||vintage||k===8?.23:.125;
   const nose=H-(formula?.36:k===10?.29:k===9?.32:spider||k===12?.18:k===8?.01:.075);
   const tail=H+(aero?.1:0),W=high?.882:k===10?.6:.761,w=high?.765:k===10?.42:k===9?.47:.61;
   const drop=truck?.17:.087;
   // A loft across a set of transverse rings gives rounded cheeks and
   // continuous creases along the flanks. Ends seal at the axle line.
   function hull(stations,tone,base){
    const top=tint(tone,.88,43),side=tint(tone,.82,13);
    let prev;
    for(const [x,y,z] of stations){
     const path=[[x,0,base],[x,y*.92,base],[x,y,base+.08],[x,y,z-drop],[x,y*.83,z-.026],[x,0,z]];
     if(prev)for(let j=0;j<5;j++)f(j===0?ink:j===1?side:j===3?top:tone,[.66,.78,.88,1.03,1][j],prev[j],path[j],path[j+1],prev[j+1]);
     if(!prev||x===stations.at(-1)[0])for(let j=1;j<5;j++)f(tone,.89,path[0],path[j],path[j+1]);
     prev=path
    }
   }
   function lamp(x,y,z,size,col){
    const n=small?7:14;
    for(let j=0;j<n;j++){
     const a=j*PI*2/n,c=(j+1)*PI*2/n;
     const p=(a,r,d)=>[x+d,y+cos(a)*size*r,z+sin(a)*size*r];
     face(heritage?chrome:ink,p(a,1,0),p(c,1,0),p(c,.76,.028),p(a,.76,.028));
     f(col,1,p(a,.76,.028),p(c,.76,.028),[x+.04,y,z])
    }
   }
   function wing(x,z,span,depth){
    for(const s of both){
     rod([x+.15,s*span*.48,H-.05],[x,s*span*.48,z],.066,ink);
     b(x,s*span,z-.127,depth,.055,.20,paint);
     b(x,s*span,z+.064,depth,.059,.026,stripe)
    }
    b(x,0,z-.047,depth,2*span,.06,ink);
    b(x-depth*.45,0,z+.013,.046,2*span,.043,stripe)
   }
   // A-pillars and glazing taper independently to fit the different roofs.
   const roofLift=q===1?.018:q===3?.042:q===5?.016:0;
   const peak=Z+roofLift;
   for(const s of both){
    const wheelH=2.08*r,rear=k===8?1.02:truck?.992:.96;
    const stations=formula?
     [[-L+.14,.213,.6],[-.96,.49,.78],[-.4,.5,.64],[.43,.32,.61],[1.4,.178,.38],[L,.118,.25]]:
     vintage?
     [[-L,.17,.56],[-A,.468,H],[-.44,.601,H],[.18,.55,H+.095],[A,.421,H+.087],[L,.39,H-.01]]:
     buggy?
     [[-L,.387,.73],[-A,.566,.78],[0,.691,.70],[A,.467,.62],[L,.393,.39]]:
     [[-L,high?.81:.691,tail],[-L+.14,.928,tail+.04],[-A,rear,max(wheelH,H+.041)],[-A+.5,sill,H+.045],[0,sill,H+.025],
      [A-.46,sill,H+.016],[A,.968,max(wheelH,H)],[L-.19,high?.962:.882,nose+(aero?.135:.05)],[L,high?.824:.751,nose]];
    hull(stations.map(([x,y,z])=>[x,s*y,z]),paint,lower);
    for(const x of [-A,A]){
     wheel(x,s);
     if(naked){
      b(x,s*.59,r,.136,.6,.1,ink);
      rod([x-.41,s*.38,.35],[x,s*.932,r+.105],.06,metal);
      rod([x+.37,s*.38,.31],[x,s*.932,r+.105],.06,metal)
     }else{
      const steps=detail?16:7;
      const p=(a,d,y)=>[x+r*d*cos(a),s*y,r+r*d*sin(a)];
      for(let j=0;j<steps;j++){
       const a=PI*j/steps,h=PI*(j+1)/steps;
       const col=truck?ink:spider?trim:paint;
       face(col,p(a,1.03,1.007),p(h,1.03,1.007),p(h,1.16,1.01),p(a,1.16,1.01),.78+.28*sin(a));
       face(col,p(a,1.16,1.01),p(h,1.16,1.01),p(h,1.16,.722),p(a,1.16,.722),.86+.28*sin(a))
      }
     }
     if((truck||buggy)&&detail)for(let j=0;j<12;j++){
      const a=j*PI/6;
      b(x+r*.987*cos(a),s*.912,r+r*.987*sin(a)-.038,.077,.19,.077,'262c36')
     }
    }
    if(!naked){
     b(0,s*(sill+.055),lower+.003,2*A-r*2,.117,.098,high?ink:trim);
     b(0,s*(sill+.047),lower+.146,2*A-r*2,.042,.05,q===1||q===4?chrome:stripe);
     if(detail){
      b(V,s*.868,H+.10,.082,.38,.068,ink);
      b(V,s*1.044,H+.084,.185,.134,.111,trim);
      b(V-.095,s*1.044,H+.102,.014,.123,.078,'bddceb')
     }
    }
    const sign=(x,y,z)=>[x,y*s,z];
    const a=sign(R,W,H+.038),d=sign(F,W,H+.02),u=sign(U,w,peak-.02),v=sign(V,w,peak-.02);
    if(!topless){
     const p=(x,y,off=.017)=>add(line(line(a,d,x),line(u,v,x),y),0,s*off,.007);
     face(glass,a,u,v,d);
     face('325b77',p(.52,.03),p(.52,.93),p(.98,.93),p(.98,.03));
     for(const off of [.15,.64])face('6192ab',p(off,.08,.022),p(off+.056,.92,.022),p(off+.14,.92,.022),p(off+.064,.08,.022));
     face(paint,p(0,-.036,.03),p(0,1,.03),p(k===1?.11:.153,1,.03),p(k===1?.11:.223,-.034,.03));
     if(!aero&&k!==1){
      const pillars=k===8?[.28,.53,.79]:high||k===4?[.34,.592]:[.505];
      for(const x of pillars)face(k===8?white:ink,p(x,-.02,.032),p(x,1,.032),p(x+.04,1,.032),p(x+.04,-.02,.032))
     }
     face(k===8?white:paint,p(0,-.17,.03),p(0,.05,.03),p(1,.05,.03),p(1,-.17,.03));
     face(roof,u,v,sign(V,0,peak+.023),sign(U,0,peak+.023));
     face(glass,a,u,sign(U,0,peak),sign(R,0,H+.08));
     rod(u,a,.088,roof);rod(u,v,.064,roof);
     if(k===8||k===4||k===0){
      b((U+V)*.5,s*w*.77,peak+.01,V-U-.05,.055,.07,k===8?chrome:ink)
     }
     if(q%3===0||k===6){
      face(stripe,sign(U,.09,peak+.032),sign(V,.09,peak+.032),sign(V,.224,peak+.029),sign(U,.224,peak+.029))
     }
     if(detail&&k!==9&&k!==10){
      b(V-.29,s*(sill+.018),H-.139,.215,.036,.036,chrome)
     }
    }else{
     // Open cockpit with bolsters, seatbacks and a metal rollover hoop.
     const single=formula||vintage,t=single?.14:.322,h=formula?.62:buggy?.71:.87;
     b(-.533,s*t,h-.032,.947,t*1.97,.065,ink);
     b(-.712,s*t,h,.19,t*1.42,.286,heritage?'b55937':'383746');
     b(-.75,s*t,h+.268,.148,t*1.23,.13,heritage?'e99a5c':stripe);
     if(spider||buggy){
      rod(sign(U,.634,H-.022),sign(U,.588,peak-.015),.058,trim);
      rod(sign(U,.588,peak-.015),sign(U,0,peak+.01),.062,trim)
     }
    }
    if(!formula&&!buggy&&!vintage){
     const center=sign(V,0,peak+.022),t=sign(F,0,H+.049);
     face('3a6382',center,t,d,v);
     band('5592b2',center,t,v,d,.08,.43,.028);
     band('9adce7',center,t,v,d,.48,.59,.031);
     rod(add(v,0,s*.021,.012),add(d,.02,s*.03,.02),.082,spider?chrome:roof);
     if(spider)rod(v,center,.058,chrome)
    }
    if(!naked){
     b(-L-.025,s*.556,H-.211,.05,.355,.137,'db283f');
     if(detail)b(-L-.051,s*.513,H-.156,.025,.216,.053,'ffb785')
    }
    // Signature parts, visible even at the small street LOD.
    switch(k){
     case 0:case 1:{
      b(L+.02,s*.65,.383,.185,.552,.16,ink);
      b(L+.118,s*.66,.454,.026,.294,.041,stripe);
      if(k===0){
       lamp(L+.045,s*.576,H-.215,.181,'ffffd2');
       b(-.78,s*.781,H+.025,.938,.207,.058,paint)
      }else{
       b(L+.048,s*.594,.773,.074,.461,.165,'f5f7d1');
       b(-1.39,s*.859,H,1.35,.124,.168,paint);
       b(-1.42,s*.857,H+.168,1.42,.141,.053,ink);
       rod(sign(-.83,.714,H+.14),sign(-.855,.71,1.56),.078,ink);
       rod(sign(-1.52,.71,H+.146),sign(-.855,.71,1.56),.076,ink)
      }
      if(q>=2)lamp(L+.08,s*.193,.57,.097,'ffb443');
      break
     }
     case 2:case 11:
      lamp(L+.018,s*.558,H-.239,.166,'fff6d9');
      b(.02,s*.949,H-.264,2.45,.041,.045,chrome);
      if(k===2){
       rod(sign(-1.675,.747,.924),sign(-.55,.771,.88),.048,trim);
       b(1.26,s*.202,H+.021,1.46,.049,.056,chrome)
      }else{
       b(1.44,s*.487,H+.024,.926,.031,.017,trim);
       b(0,s*.919,.721,.036,.021,.527,ink)
      }
      break;
     case 3:case 12:
      b(L+.03,s*.55,nose-.242,.066,.405,.146,ink);
      b(L+.07,s*.55,nose-.196,.033,.306,.08,'f7ffe9');
      b(0,s*.934,.448,1.47,.052,.122,stripe);
      if(k===3){
       lamp(L+.13,s*.171,.455,.148,'fffccc');
       lamp(L+.122,s*.464,.402,.138,'ffe47d');
       b(.19,s*.948,.446,.425,.029,.294,white);
       b(.182,s*.97,.458,.074,.037,.208,ink);
       b(.245,s*.97,.624,.122,.037,.049,ink)
      }else{
       b(.11,s*.956,.464,1.308,.031,.075,ink);
       b(.15,s*.982,.358,1.244,.028,.036,stripe)
      }
      break;
     case 4:
      b(L+.037,s*.553,nose-.221,.046,.458,.135,glass);
      b(L+.068,s*.554,nose-.147,.036,.438,.038,white);
      b(-.71,s*.88,peak-.079,.32,.081,.056,roof);
      break;
     case 5:
      hull([[-.996,.452*s,.595],[-.54,.872*s,.67],[.38,.804*s,.552],[.71,.451*s,.255]],stripe,.128);
      b(.15,s*.81,.095,1.94,.183,.048,ink);
      b(2.025,s*.906,.074,.415,.076,.292,paint);
      b(2.025,s*.667,.186,.305,.445,.044,stripe);
      rod(sign(-.78,.277,.76),sign(-.774,.168,1.328),.116,ink);
      rod(sign(-.78,.235,1.204),sign(.012,0,1.033),.044,stripe);
      rod(sign(.03,0,1.033),sign(.14,0,.671),.061,ink);
      break;
     case 6:
      for(const y of [.45,.714])lamp(L+.076,s*y,H-.233,.126,'fffbe0');
      b(1.31,s*.237,.98,1.43,.197,.029,stripe);
      b(.03,s*.918,.475,1.506,.039,.069,stripe);
      break;
     case 7:
      rod(sign(U,.61,peak),sign(V,.625,peak),.087,stripe);
      rod(sign(V,.625,peak),sign(F,.683,H),.081,ink);
      rod(sign(U,.61,peak),sign(-1.54,.449,.723),.084,ink);
      rod(sign(.819,.65,.723),sign(-.58,.698,.449),.067,stripe);
      rod(sign(.277,.696,.39),sign(-1,.65,.884),.084,ink);
      lamp(1.32,s*.312,.657,.141,'fffbd7');
      if(q>=2)lamp(V,s*.415,peak+.051,.12,'ffe881');
      break;
     case 8:
      lamp(L+.06,s*.63,H-.32,.161,'fff9d9');
      b(-.005,s*.949,H-.19,3.558,.05,.158,white);
      face(white,[L+.029,0,.44],[L+.029,s*.79,.94],[L+.029,s*.793,H+.026],[L+.029,0,H+.076]);
      b(-.177,s*.951,.512,.053,.039,.437,chrome);
      break;
     case 9:case 10:
      face(ink,sign(L-.34,.81,.773),sign(L+.01,.72,.216),sign(A-.168,.977,.215),sign(A+.22,.94,.749));
      rod(sign(A,.725,.986),sign(L,.517,nose+.033),.063,k===9?stripe:white);
      rod(sign(-1.03,.94,.698),sign(.78,.921,.331),.067,stripe);
      if(k===10){
       face(paint,sign(-2,.674,1.12),sign(-.33,.595,.831),sign(-1.35,.751,.712),sign(-2,.723,.722));
       b(-1.91,s*.747,1.042,.371,.058,.263,ink)
      }
      break;
     case 13:
      lamp(1.77,s*.605,.756,.157,'fffce3');
      b(.12,s*.651,.486,1.719,.093,.093,chrome);
      for(let j=0;j<4;j++)b(.554+j*.148,s*.514,.7,.045,.059,.166,ink);
      rod(sign(-.366,.441,1.029),sign(.062,.467,.902),.068,chrome)
    }
   }
   if(!naked){
    b(L+.028,0,lower-.023,.136,1.713,high?.147:.081,high?ink:trim);
    b(-L-.029,0,lower,.123,1.644,.087,heritage?chrome:ink);
    b(L+.029,0,lower+.16,.076,.826,high?.357:.177,ink);
    if(k===9)b(L+.086,0,nose-.081,.037,1.193,.064,stripe);
    if(truck||k===11||spider)for(let j=-3;j<=3;j++)b(L+.079,j*.096,lower+.184,.022,.055,high||k===11?.299:.184,chrome)
   }
   if(!naked){
    if(detail){
     b(-L-.05,0,H-.256,.026,.473,.152,'f5e7bf');
     b(-L-.07,0,H-.21,.015,.278,.044,'485670');
     if(k!==0&&k!==8)b(-L-.086,.514,lower+.043,.091,.253,.084,'667381')
    }
    if(q===4||q===5)for(const d of both){
     b(-.08,d*(sill+.096),lower+.119,1.312,.024,.041,metal)
    }
   }
   if(k===0){
    for(let j=0;j<16;j++){
     const a=Math.PI*j/8,d=a+Math.PI/8;
     const p=(t,r,x)=>[-L-x,r*cos(t),.862+r*sin(t)];
     face('282b33',p(a,.426,0),p(d,.426,0),p(d,.426,.217),p(a,.426,.217),.88+.148*sin(a));
     face(ink,p(a,.426,.217),p(d,.426,.217),p(d,.35,.226),p(a,.35,.226));
     f(paint,.94,p(a,.35,.226),p(d,.35,.226),[-L-.231,0,.862])
    }
    b(-.664,0,peak+.064,1.949,1.361,.041,ink);
    if(q%2===1)b(-.842,0,peak+.1,1.337,.96,.159,trim);
    if(q>=2)b(.285,0,peak+.123,.097,1.172,.065,'fff6d9')
   }
   if(k===1){
    b(-1.463,0,H+.045,1.265,1.574,.029,'534337');
    b(-2.096,0,H, .139,1.766,.21,paint);
    if(q>=3)b(-.845,0,1.574,.161,1.578,.093,'ffefaa')
   }
   if(k===3||k===6||k===12){
    b(1.16,0,H+.069,.58,.594,.135,paint);b(1.46,0,H+.096,.038,.475,.088,ink)
   }
   if(k===4&&q>=2||k===8&&q%2){
    b(-.46,0,peak+.039,1.868,.89,.092,ink);
    b(-.46,0,peak+.13,1.626,.83,.099,trim);
    if(detail)for(const x of [-.93,.084])b(x,0,peak+.111,.072,.86,.13,'4f494b')
   }
   if(k===8&&q>=2){
    for(const s of both){
     b(-.08,s*.912,H-.342,3.12,.04,.057,stripe);
     b(-.53,s*.918,.51,.247,.072,.035,chrome)
    }
   }
   if(k===5){
    b(2.023,0,.078,.361,1.821,.062,ink);
    b(-.821,0,1.227,.265,.397,.136,paint)
   }
   if(k===7)b(-.328,0,peak-.042,1.052,1.236,.059,paint);
   if(k===11)b(L+.073,0,.45,.038,.591,.387,chrome);
   if(k===13){b(L+.02,0,.302,.081,.649,.488,ink);for(let j=-3;j<=3;j++)b(L+.067,j*.077,.317,.029,.036,.454,chrome)}
   if(formula||k===3||k===12||k===10)wing(-L+.138,(formula?1.14:k===3?1.435:1.221)+q*.033,formula?.675:.951,q%2?.44:.33);
   if((k===6||k===4||k===9||buggy||spider)&&q>=3)wing(-L+.159,H+(buggy?.53:.267),.786,.178);
   if((truck||k===8)&&q===5)b(-.297,0,peak+.112,.717,1.272,.074,ink);
   return m.seal()
  }
  // Body belt, wheel humps, shoulder roll and the valley of the hood.
  const slope=[.12,.135,.08,.2,.258,.26][g],front=H-slope;
  const stations=[
   [-L,.775,H+.002],[-L+.19,.932,H+.079],[-A,.963,max(.941,H+.11)],
   [-A+.45,.94,H+.047],[0,.897,H+.015],[A-.46,.935,H+.013],
   [A,.958,max(.915,H+.051)],[L-.24,.89,H-slope*.36],[L,.718,front]
  ];
  function livery(a,b,u,v){
   if(region===0){band(stripe,a,b,u,v,.045,.235)}
   if(region===1){band(stripe,a,b,u,v,.70,.86);band(ink,a,b,u,v,.88,.93)}
   if(region===2){band(stripe,a,b,u,v,0,.085);band(stripe,a,b,u,v,.13,.16)}
   if(region===3){band(stripe,a,b,u,v,.82,.96)}
   if(region===4){band(ink,a,b,u,v,.02,.35);band(stripe,a,b,u,v,.35,.40)}
   if(region===5){band(stripe,a,b,u,v,.12,.24);band(stripe,a,b,u,v,.30,.34)}
  }
  for(const s of both){
   let prev;
   for(const [i,[x,w,z]] of stations.entries()){
    const low=i===0||i===8,peak=i===2||i===6;
    const shoulder=[x,s*w,z-.090];
    const outer=[x,s*(w-.086),z-.019],inside=[x,s*w*.615,z];
    const mid=[x,0,peak?H+.04:z+.016];
    const cur=[[x,s*(w-.035),.15],[x,s*w,.25],[x,s*(w+.008),min(.53,z-.124)],shoulder,outer,inside,mid];
    if(prev){
     const shades=[.48,.75,.9,1,1.08,1];
     for(let j=0;j<6;j++){
      const col=j===0?ink:j===3?edge:j===4?hi:paint;
      const l=shades[j]+(j>2&&i===8?.07:0);
      f(col,l,prev[j],cur[j],cur[j+1],prev[j+1])
     }
     if(i>4||i<4)livery(prev[6],cur[6],prev[5],cur[5]);
    }
    if(low){
     for(let j=0;j<3;j++){
      const a=cur[j],d=cur[j+1];
      f(j===0?ink:paint,j===1?.73:.93,[x,0,a[2]],a,d,[x,0,d[2]])
     }
     for(let j=3;j<6;j++)f(paint,.91,cur[j],cur[j+1],[x,0,shoulder[2]],[x,0,shoulder[2]-.015])
    }
    prev=cur
   }
   for(const pos of [-A,A]){
    const count=small?6:14;
    for(let j=0;j<count;j++){
     const point=(a,k,d)=>[pos+cos(a)*r*k,s*d,r+sin(a)*r*k];
     const a=PI*j/count,t=PI*(j+1)/count;
     face(ink,point(a,1,.995),point(t,1,.995),point(t,1.11,.987),point(a,1.11,.987));
     if(detail)f(paint,.91+.27*sin(a),point(a,1.11,.988),point(t,1.11,.988),point(t,1.11,.81),point(a,1.11,.81))
    }
    wheel(pos,s)
   }
   // Rocker, side blade, intake, mirrors.
   b(0,s*.94,.138,2*A-2*r+.08,.119,.112,ink);
   b(0,s*.982,.208,2*A-2*r+.05,.061,.04,stripe);
   if(g>=3){
    face(ink,[-A+.51,s*.96,.68],[-.31,s*.958,.61],[.39,s*.93,.34],[-A+.53,s*.96,.31]);
    face(stripe,[-A+.51,s*.964,.725],[-.38,s*.962,.65],[.59,s*.938,.289],[-.51,s*.97,.611])
   }else{
    b(-.03,s*.926,.37,1.56,.033,.074,stripe);
    if(detail)b(-.46,s*.948,.672,.24,.042,.04,chrome)
   }
   if(detail){
    const x=min(.65,F-.24);
    b(x,s*.883,H+.122,.07,.288,.048,ink);
    b(x,s*1.034,H+.132,.184,.171,.11,paint);
    b(x-.094,s*1.034,H+.15,.016,.15,.078,chrome)
   }
  }
  // Glasshouse. Separately framed quarterlights and reflected skylights.
  const open=g===1;
  for(const s of both){
   const y=g===5?.66:.783,w=g===0?.641:g===5?.47:.581;
   const a=[R,y*s,H+.001],p=[U,w*s,Z-.052],q=[V,w*s,Z-.052],d=[F,y*s,H+.01];
   if(!open){
    face(glass,a,p,q,d);
    const shade=tint('5599b7',region===5?1.11:.88);
    const base=line(a,d,.59),cap=line(p,q,.52);
    face('315574',base,cap,q,d);
    face(shade,line(a,d,.69),line(p,q,.54),line(p,q,.67),line(a,d,.78));
    face('527399',line(a,d,.19),line(p,q,.13),line(p,q,.19),line(a,d,.25));
    const A=add(a,0,.012*s),B=add(p,0,.012*s);
    face(paint,A,B,add(B,.133),line(A,add(d,0,.012*s),g===2?.35:.17));
    if(g<4)face(ink,line(A,add(d,0,.012*s),.415),line(B,add(q,0,.012*s),.34),line(B,add(q,0,.012*s),.397),line(A,add(d,0,.012*s),.444));
    const roof=g>=4||region===1?ink:paint;
    face(roof,[U,0,Z+.021],[V,0,Z+.021],[V,s*(w-.074),Z],[U,s*(w-.074),Z]);
    face(roof,[U,s*(w-.074),Z],[V,s*(w-.074),Z],q,p,1.16);
    livery([U,0,Z+.021],[V,0,Z+.021],[U,s*(w-.074),Z],[V,s*(w-.074),Z]);
    face('2e5063',a,[R,0,H+.025],[U,0,Z+.019],p);
    rod(p,a,.11,g===5?stripe:paint);
    if(g===4&&detail)for(let i=1;i<5;i++){
     const [x,j,z]=line(p,a,i*.158);
     b(x,j*.49,z+.036,.072,abs(j)*.99,.043,ink)
    }
   }else{
    b(-.42,s*.345,H+.02,1.19,.71,.085,ink);
    b(-.68,s*.35,H+.079,.18,.54,.32,'8f4728');
    b(-.68,s*.35,H+.36,.145,.334,.12,'eaa457');
    b(-.93,s*.361,H+.084,.095,.42,.39,ink);
    b(-.93,s*.361,H+.455,.105,.427,.053,chrome);
    rod(q,[V,y*s,H],.065,chrome);
    rod(q,[V,0,Z],.056,ink)
   }
   const back=[V,0,Z+.019],nose=[F,0,H+.016];
   face('407b99',back,nose,d,q);
   band('80bad0',back,nose,q,d,.52,.65,.02);
   band('5a97b2',back,nose,q,d,.09,.48,.023);
   rod(add(q,0,s*.016,.009),add(d,.012,s*.016,.013),g===5?.055:.097,open?chrome:g>=4?ink:paint);
   if(g>=3)rod(add(a,0,0,.065),add(d,0,0,.032),.065,paint);
  }
  // Nose, intake and rear diffuser. Lamp signatures differ by series.
  const lip=g>=3?ink:chrome;
  b(L+.008,0,.107,.145,1.67,.076,lip);
  b(L+.024,0,.197,.063,g<4?.832:1.12,g<3?.233:.14,ink);
  b(L+.09,0,.125,.009,1.63,.032,g>=3?stripe:chrome);
  if(detail&&g<3)for(let i=0;i<3;i++)b(L+.059,0,.234+i*.061,.018,.718,.017,'6a808e');
  b(-L-.018,0,.222,.058,1.37,.185,ink);
  if(g>=3)b(-L-.018,0,H-.212,.063,1.44,.106,'f52e34');
  for(const s of both){
   b(-L-.024,s*.535,H-.238,.07,.403,.143,'ea3237');
   b(-L-.063,s*.54,H-.175,.013,.308,.041,'ffb279');
   b(-L-.077,s*.457,.213,.066,.21,.113,chrome);
   b(-L-.116,s*.457,.231,.018,.168,.075,ink);
   if(g===0||g===2){
    for(const [size,col,d] of [[.188,ink,0],[.155,chrome,.014],[.122,'fff899',.028],[.093,'fffffa',.039]]){
     const p=a=>[L+.028+d,s*.527+cos(a)*size,H-.255+sin(a)*size];
     for(let i=0;i<12;i++)f(col,1,[L+.028+d,s*.527,H-.255],p(PI*i/6),p(PI*(i+1)/6))
    }
   }else{
    const lamp=(c,y,w,t,z)=>face(c,[L+.02,s*y,z],[L+.02,s*(y+w),z+.03],[L-.237,s*(y+w+.085),z+t+.075],[L-.174,s*(y+.051),z+t+.024]);
    lamp(ink,.295,.434,.111,front-.099);
    lamp('f5ffff',.347,.357,.083,front-.072);
    lamp(g>=4?stripe:'ffe281',.39,.314,.055,front-.086)
   }
   if(g>=3){
    b(L+.042,s*.651,.195,.041,.237,.118,ink);
    b(L+.055,s*.783,.123,.138,.061,.186,stripe);
    for(let j=0;j<(g===5?3:2);j++){
     const x=A+.027+j*.083;
     b(x,s*.726,.916-j*.025,.051,.164,.024,ink)
    }
   }
   if(g===3||g===5){
    const h=g===5?1.204:1.242;
    rod([-L+.325,s*.58,H],[-L+.077,s*.58,h],.109,ink);
    b(-L+.083,s*.922,h-.121,.397,.044,.28,paint);
    b(-L+.083,s*.922,h+.157,.397,.051,.025,stripe);
    b(-L+.083,s*.462,h,.29,.925,.077,ink);
    b(-L+.214,s*.462,h+.074,.034,.924,.039,stripe)
   }
   if(g===4){
    face(paint,[-L,s*.808,H+.203],[-L+.83,s*.78,H+.137],[-L+.3,s*.854,H],[-L,s*.8,H-.042]);
    b(-L+.04,s*.45,H+.11,.17,.899,.073,ink)
   }
   if(g===5){
    face(paint,[-L+.14,s*.804,H+.44],[-.86,s*.838,H+.31],[.22,s*.82,H+.01],[-L+.12,s*.82,H]);
    rod([-L+.14,s*.804,H+.44],[-.86,s*.838,H+.31],.041,stripe);
    face(ink,[L-.25,s*.86,.56],[L+.044,s*.788,.15],[A-.02,s*.99,.173],[A+.41,s*.956,.49])
   }
  }
  return m.seal()
 }
 // Keep grids inexpensive. Each size shares two buffers, with a single
 // retained angle per car. Dragging does not grow the catalogue cache.
 const thumbs=new Map(),fullSize=new Map(),stages={},empty=new Float32Array(0);
 let last=-1,shape;
 const valid=id=>Number.isInteger(id)&&id>=0&&id<120;
 // The vertical centers and projection scales keep the tallest roof racks,
 // track spoilers and long wheelbases in bounds through a full turn.
 const frames=[[147,.989],[156,.792],[157,.714],[151,.902],[155,.77],[157,.729],[157,.708],[162,.73],[153,.958],[155,.62],[153,.794],[155,.684],[155,.795],[163,.59]];
 const legacyFrame=[157,.755],viewFor=id=>id<36?legacyFrame:frames[Math.floor(id/6)-6];
 // Transparent, single-owner canvas for live turns and the reveal. Consumers
 // draw the result immediately. No serialization, GL allocation or per-angle cache.
 const liveFrames={};
 function frame(id,angle=0,detailed=false){
  if(!valid(id))return null;
  const width=detailed?600:300;
  let live=liveFrames[width];
  if(!live){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=width*.55;
   live=liveFrames[width]={canvas,ctx:canvas.getContext('2d'),buffer:{}}
  }
  if(last!==id){shape=build(id);last=id}
  const [scale,mid]=viewFor(id);
  const view={yaw:.623+(Number.isFinite(angle)?angle:0),pitch:.313,scale:scale*width/816,mid,dx:0,dy:0};
  Mini.dynamicLayer(live.ctx,empty,view,live.buffer)(shape);
  return live.canvas
 }
 function stage(width){
  if(stages[width])return stages[width];
  const source=document.createElement('canvas'),target=document.createElement('canvas');
  target.width=width;target.height=Math.round(width*.55);
  source.width=Math.round(width*1.7);source.height=Math.round(width*.935);
  return stages[width]={source,target,buffer:{}}
 }
 function art(id,angle=0,thumb=false){
  if(!valid(id))return '';
  if(!Number.isFinite(angle))angle=0;
  const width=thumb?180:480,key=id,cache=thumb?thumbs:fullSize;
  if(!angle&&cache.has(key))return cache.get(key);
  if(last!==id){shape=build(id);last=id}
  const {source,target,buffer}=stage(width);
  const [zoom,mid]=viewFor(id);
  const ctx=target.getContext('2d'),pitch=.313,yaw=.623+angle,scale=zoom*width/480;
  if(!ctx?.createImageData||!target.toDataURL)return '';
  // The same depth renderer as the town, independent of the shared GL surface.
  Mini.dynamicLayer(source.getContext('2d'),empty,{yaw,pitch,scale,mid,dx:0,dy:0},buffer)(shape);
  ctx.clearRect(0,0,width,target.height);
  ctx.save();ctx.scale(width/480,width/480);ctx.translate(240,132+mid*zoom*cos(pitch)/1.7);
  ctx.scale(1,sin(pitch));ctx.rotate(yaw);ctx.scale(216,102);
  const halo=ctx.createRadialGradient(0,0,.25,0,0,1.08);
  halo.addColorStop(0,'rgba(10,16,32,.58)');halo.addColorStop(.73,'rgba(15,22,34,.3)');halo.addColorStop(1,'rgba(15,22,34,0)');
  ctx.fillStyle=halo;ctx.fillRect(-1.09,-1.09,2.18,2.18);ctx.restore();
  ctx.drawImage(source,0,0,width,target.height);
  const uri=target.toDataURL('image/png');
  const markup='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 264" aria-hidden="true"><image width="480" height="264" href="'+uri+'"/></svg>';
  if(!angle){
   if(cache.size>=(thumb?120:24))cache.delete(cache.keys().next().value);
   cache.set(key,markup)
  }
  return markup
 }
 // All five city plans put a curb in front of the first parcel. The island
 // gets a wood landing against the deck rather than a road over the lagoon.
 function arrival(id){
  if(!valid(id))return null;
  const m=new Mini.Mesh(),g=id%6,length=(id<36?grade[g]:bodies[Math.floor(id/6)-6])[0];
  m.disk(0,0,.012,length+.16,1.106,'45464b',12);
  const shadow=m.seal(),body=build(id,true),car=new Float32Array(shadow.length+body.length);
  car.set(shadow);car.set(body,shadow.length);
  const k=.911;
  let priorCity=-1,last=-1,buffer,offset,parked;
  function move(city,site,elapsed){
   const t=min(1,max(0,elapsed/1.95)),a=site.a||0;
   const s=sin(a),c=cos(a),isle=city===5,y0=isle?6.54:6.234;
   const side=city===1||city===4?-1:1;
   const x0=isle?5.07:city===4?2.43:0;
   if(priorCity!==city){
    priorCity=city;last=-1;
    const pad=new Mini.Mesh(),z=isle?-.39:.056;
    pad.locate(site.x+x0*c-y0*s,site.y+x0*s+y0*c,0,1,a);
    pad.box(0,0,z,4.92,2.54,.124-z,isle?'b27145':'586c73');
    if(isle)for(let i=-7;i<=7;i++)pad.box(i*.321,0,.126,.297,2.47,.01,'d89965');
    for(const j of [-1,1]){
     pad.box(j*2.278,0,.144,.102,2.21,.012,'fff0be');
     pad.box(0,j*1.073,.144,4.631,.094,.012,g>3?'ffcf58':'fff0be')
    }
    const bay=pad.seal();offset=bay.length;
    const size=offset+car.length;
    buffer=new Float32Array(size+(g>=4&&!isle?2*18:0));
    parked=buffer.subarray(0,size);
    buffer.set(bay);buffer.set(car,offset);
    for(let j=offset+2;j<buffer.length;j+=6)buffer[j]=.164+buffer[j]*k
   }
   if(last===t)return t===1?parked:buffer;
   last=t;
   const D=(1-t)**1.735;
   const X=x0-(isle?2.15:10.5)*D*side;
   const Y=y0+(isle?.11:.986)*(1-cos(PI*D))*.5;
   const x=site.x+X*c-Y*s,y=site.y+X*s+Y*c;
   const turn=a+(side<0?PI:0)-side*(isle?.1:.146)*sin(PI*D);
   const C=k*cos(turn),S=k*sin(turn);
   for(let j=0;j<car.length;j+=6){
    const i=offset+j;
    buffer[i]=x+car[j]*C-car[j+1]*S;
    buffer[i+1]=y+car[j]*S+car[j+1]*C;
   }
   if(t===1)return parked;
   if(buffer.length>parked.length){
    // Taper two gold wheel trails as the brakes come on. The light ribbons
    // follow the steering angle, on the same depth buffer as passing traffic.
    let j=parked.length;
    for(const yk of [-.83,.83])for(const d of [-.11,.11,0]){
     const u=-length-(d?0:5.5*(1-t)),v=yk+d;
     buffer[j++]=x+u*C-v*S;buffer[j++]=y+u*S+v*C;
     buffer[j++]=.224;buffer[j++]=255;buffer[j++]=213;buffer[j++]=77
    }
   }
   return buffer
  }
  return move
 }
 return {build,art,frame,kind,valid,arrival,viewFor}
})();
