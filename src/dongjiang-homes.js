// Decorative neighbourhood buildings. The caller positions the local +Y frontage.
// All variations depend on the plot number and have matching close and far silhouettes.
const RiverHomes=(()=>{
 const ivory='fff2d4',bone='f9e1b7',wood='844931',ink='3a514f';
 const glass=['4e7b8e','507e8b','548d94','416776'];
 const wall=['fff4db','ffe5bc','eee5d1','f9d4b0','f5ead2','fde2bc'];
 const tile=['bc5434','db683d','ab4730','d95933','c96040','e0804f'];
 const shade=['c53927','197766','da732e','278685','ba402e','e0a030','455d74'];
 const signs=[-1,1];
 // A thin inlaid rectangle. The window colours are also used by the night lighting pass.
 function face(m,x,y,z,w,h,c,side=false,l=1){
  const a=side?0:w*.5,b=side?w*.5:0;
  m.f(c,l,[x-a,y-b,z],[x+a,y+b,z],[x+a,y+b,z+h],[x-a,y-b,z+h])
 }
 // Narrow tenements have crosswise clay ridges and raised party walls at either end.
 function saddle(m,z,h,tone,detail){
  const w=2.11,r=-.28,d=3.07;
  for(const s of signs){
   const y=r+d*s,lum=s<0?.83:1.07;
   m.f(tone,lum,[-w,y,z],[w,y,z],[w,r,z+h],[-w,r,z+h]);
   face(m,0,y,z-.13,w*2,.13,wood,false,.87);
   m.f(bone,.9,[s*w,r-d,z],[s*w,r+d,z],[s*w,r,z+h]);
   if(detail){
    for(let j=-5;j<=5;j++){
     const x=j*.361;
     m.f(tone,lum+.115,[x-.036,y,z+.024],[x+.036,y,z+.024],[x+.036,r,z+h+.024],[x-.036,r,z+h+.024])
    }
    for(const t of signs){
     const x=t*2.12;
     m.f(ivory,.95,[x,y,z-.135],[x,r,z+h-.135],[x,r,z+h+.112],[x,y,z+.112]);
     m.f(ivory,1,[x,y,z+.112],[x,r,z+h+.112],[x-t*.165,r,z+h+.112],[x-t*.165,y,z+.112])
    }
   }
  }
  m.box(0,r,z+h-.054,4.26,.225,.165,tone,.89)
 }
 function shop(m,i,detail){
  const b=m.box.bind(m),stucco=wall[i%6],accent=shade[(3*i+1)%7];
  const slate=(i%5===1||i%7===3),roof=slate?'455461':tile[(i+2)%6];
  const floors=i%4===2?2:1,floor=2.04+.1*(i%3),z=2.36+floor*floors;
  const tint=glass[(i+1)%4];
  // Deep, open covered walkway below the projecting upper storey.
  b(0,-.95,.02,4.1,4.71,2.37,stucco,.91);
  b(0,-.3,2.34,4.1,6.02,z-2.34,stucco);
  for(const s of signs)b(s*1.84,2.46,.02,.34,.39,2.36,ivory);
  face(m,0,1.43,.09,3.43,1.91,tint);
  face(m,0,2.73,2.31,4.1,.45,accent);
  for(let j=0;j<floors;j++)for(const s of signs){
   const h=2.86+j*floor;
   face(m,.94*s,2.746,h,1.02,1.19,tint);
   face(m,2.065*s,-.57,h,1.25,1.18,tint,true,.91);
   face(m,1.04*s,-3.33,h,.91,1.18,tint);
   if(!detail)continue;
   // Recessed joinery with narrow angled shutters and a sill.
   const x=s*.94;
   for(const k of signs){
    const a=x+k*.53;
    m.f(accent,k<0?.83:1,[a,2.77,h],[a+.23*k,2.87,h],[a+.23*k,2.87,h+1.21],[a,2.77,h+1.21]);
    face(m,2.072*s,-.58+1.94*k,h,.88,1.18,tint,true,.91);
   }
   face(m,x,2.768,h,.071,1.19,ivory);
   face(m,x,2.769,h+.81,1.04,.061,ivory);
   b(x,2.77,h-.11,1.43,.28,.115,bone);
   b(x,2.75,h+1.19,1.46,.18,.1,ivory)
  }
  saddle(m,z,1.02+.105*(i%2),roof,detail);
  // Alternating fabric panels are pitched so they also read from the map camera.
  const stripes=detail?9:5;
  for(let j=0;j<stripes;j++){
   const x=-1.81+3.62*j/stripes,t=x+3.62/stripes,c=j%2?ivory:accent;
   m.f(c,1.07,[x,2.7,2.4],[t,2.7,2.4],[t,3.49,2.04],[x,3.49,2.04]);
   if(detail)face(m,(x+t)*.5,3.49,1.85,t-x,.19,c,false,.9)
  }
  if(!detail)return;
  b(0,.2,.02,4.22,6.44,.082,bone);
  b(0,2.69,2.69,4.18,.27,.094,ivory);
  b(0,2.64,z-.25,4.23,.31,.155,bone);
  for(let j=-2;j<=2;j++)face(m,j*.844,1.45,.085,.093,1.96,wood);
  face(m,0,1.478,1.61,3.5,.093,wood);
  face(m,0,2.77,2.42,1.78,.195,'fdd886');
  for(const s of signs){
   const x=s*1.84;
   b(x,2.46,0,.48,.51,.32,'977255');
   b(x,2.46,1.91,.48,.5,.14,bone);
   m.f(ivory,.97,[x,2.678,1.83],[x,2.678,2.39],[x-s*.64,2.678,2.39]);
   if(s<0&&i%3)continue;
   // Lacquered red lanterns hang behind the canopy.
   b(s*1.37,2.61,1.61,.04,.04,.67,wood);
   m.leaf(s*1.37,2.61,1.29,.221,.49,'da3924',6);
   b(s*1.37,2.61,1.13,.059,.061,.235,'eda83c')
  }
 }
 // Low hipped roofs, with a bright clay cap and slightly darker rear slope.
 function hip(m,x,y,z,w,d,h,tile,detail){
  const a=w*.5,b=d*.5,r=w*.238;
  for(const s of signs){
   const row=y+s*b,lum=s===1?1.07:.86;
   const A=[x-a,row,z],B=[x+a,row,z],P=[x-r,y,z+h],Q=[x+r,y,z+h];
   m.f(tile,lum,A,B,Q,P);
   m.f(tile,.76+.08*s,[x+a*s,y-b,z],[x+a*s,y+b,z],[x+r*s,y,z+h]);
   if(detail){
    face(m,x,row,z-.135,w,.135,wood);
    face(m,x+a*s,y,z-.135,d,.135,wood,true,.87);
    for(const t of signs){
     const X=x+t*a,R=x+t*r;
     m.f(tile,1.23,[X,row,z+.049],[R,y,z+h+.049],[R-.126*t,y,z+h+.049],[X-.126*t,row,z+.049])
    }
    for(let j=-3;j<=3;j++){
     const X=x+j*w*.087;
     m.f(tile,lum+.087,[X-.05,row,z+.023],[X+.05,row,z+.023],[X*.6+x*.4+.05,y,z+h+.023],[X*.6+x*.4-.05,y,z+h+.023])
    }
   }
  }
  if(detail)m.box(x,y,z+h-.043,r*2+.12,.216,.149,tile,1.08)
 }
 function villa(m,i,detail){
  const b=m.box.bind(m),stucco=wall[(i+1)%6],roof=tile[i%6],accent=shade[(i+1)%7],tint=glass[i%4];
  const floors=(i%5===0||i%5===3)?3:2,floor=2.35+.125*(i%3),z=floors*floor;
  const s=i%2?1:-1;
  // Two intersecting volumes leave one half of the frontage for the loggia.
  b(0,-.63,.015,7.18,5.09,z-.015,stucco);
  b(1.61*s,2.47,.015,3.47,1.53,z-.375,stucco);
  hip(m,0,-.63,z,7.96,5.71,1.37,roof,detail);
  hip(m,1.61*s,2.24,z-.36,3.91,2.46,.64,roof,detail);
  for(let j=0;j<floors;j++){
   const h=.51+j*floor;
   for(const t of signs){
    face(m,1.61*s+t*.79,3.25,h,1.02,1.25,tint);
    face(m,t*3.602,-.63,h,2.78,1.25,tint,true,.91);
    face(m,t*1.67,-3.19,h,2.16,1.25,tint);
   }
   face(m,-1.84*s,1.922,j?h:.11,2.28,j?1.25:1.8,tint);
   if(!detail){
    face(m,-1.84*s,3.16,h+floor-.94,3.47,.22,ivory);
    continue
   }
   b(-1.84*s,2.63,j*floor+.063,3.42,1.45,.196,bone);
   b(-1.84*s,3.254,h+.14,3.43,.115,.097,ivory);
   for(let k=-4;k<=4;k++){
    if(!j&&Math.abs(k)<2)continue;
    face(m,-1.84*s+k*.374,3.24,j*floor+.233,.078,.49,ivory)
   }
   for(const t of signs){
    const x=1.61*s+t*.79;
    face(m,x,3.263,h,.09,1.25,ivory);
    face(m,x+t*.611,3.267,h,.215,1.25,accent);
    face(m,-1.84*s+t*.46,1.944,j?h:.11,.108,j?1.25:1.8,ivory);
    face(m,t*3.618,-.63,h,.306,1.27,stucco,true);
    face(m,t*3.622,-.63,h+1.21,3.24,.155,ivory,true);
    face(m,t*1.67,-3.21,h,.17,1.25,ivory);
   }
   b(s*1.61,3.256,h-.132,3.36,.221,.126,bone);
   b(s*1.61,3.25,h+1.234,3.34,.25,.12,ivory)
  }
  for(const x of [-3.32,-.386])b(s*x,3.059,.01,.25,.25,z-.43,ivory);
  // A continuous porch roof ties the outer columns into the house.
  if(!detail){
   b(-1.84*s,2.6,z-.43,3.57,1.54,0,ivory);
   return
  }
  b(-1.84*s,2.6,z-.48,3.57,1.54,.19,ivory);
  for(const t of signs){
   b(t*3.548,-.62,.013,.225,5.35,.37,'ca9672');
   b(t*3.525,-2.99,.28,.237,.275,z-.305,ivory)
  }
 }
 function tower(m,i,detail){
  const b=m.box.bind(m),tint=['327177','28626e','3a7e84','3b6a79'][i%4];
  const cap=['bd5241','dd724a','c94f35'][i%3],floors=5+(i*5%7),step=2.18,z=2.69+floors*step;
  const a=3.24-.16*(i%3),d=3.12+.12*(i%2);
  b(0,0,.03,7.66,7.52,2.61,ivory);
  b(0,0,2.58,a*2,d*2,z-2.58,tint);
  b(0,0,2.81,7.97,7.85,0,bone);
  b(0,0,z,a*2+.7,d*2+.7,.436,ivory);
  b(0,0,z+.438,a*2-.21,d*2-.21,0,'c2b597');
  const penthouse=i%3===1,dx=i%2?.71:-.71,dy=i%4<2?-.78:.78;
  const rx=penthouse?2.93:3.81,ry=penthouse?3.4:1.97;
  b(dx,dy,z+.438,rx,ry,.72,ivory);
  b(dx,dy,z+1.16,rx+.21,ry+.24,0,cap);
  if(detail){
   face(m,dx,dy+ry*.5+.014,z+.57,rx-.52,.39,tint);
   face(m,dx+rx*.5+.014,dy,z+.57,ry-.36,.39,tint,true)
  }
  // Continuous ivory piers at all four corners, wrapping both street elevations.
  for(const s of signs)for(const t of signs){
   face(m,t*(a-.223),d*s+s*.034,2.73,.48,z-2.73,ivory);
   face(m,t*(a+.038),s*(d-.227),2.73,.51,z-2.73,bone,true)
  }
  for(const s of signs){
   face(m,0,3.778*s,.39,6.73,1.89,tint);
   face(m,3.846*s,0,.39,6.51,1.89,tint,true);
   face(m,0,(d+.041)*s,2.73,.335,z-2.73,ivory);
   face(m,(a+.046)*s,0,2.73,.324,z-2.73,ivory,true)
  }
  // Group distant floors so that the cream ledges survive scale-down.
  const every=detail?1:Math.ceil(floors/3);
  for(let j=0;j<floors;j+=every){
   const h=2.83+step*j;
   if(!detail){
    // Small ledges give the same identity to buildings viewed from the rear.
    b(0,0,h,a*2+.45,d*2+.45,0,ivory);
    face(m,0,d+.059,h,2*a,.22,ivory);
    face(m,a+.058,0,h,2*d,.22,bone,true);
    continue
   }
   for(const s of signs){
    for(const t of signs){
     const col=glass[(i+j+(t===1?2:0)+(s===1?1:0))%4];
     face(m,t*a*.46,s*(d+.022),h+.3,a*.618,1.433,col);
     face(m,s*(a+.022),t*d*.46,h+.3,d*.62,1.433,col,true,.95)
    }
    face(m,0,s*(d+.077),h,a*2,.211,ivory);
    face(m,s*(a+.069),0,h,d*2,.211,bone,true);
   }
   if(j%2===0)b(0,0,h-.079,a*2+.4,d*2+.4,.147,ivory);
  }
  if(!detail){
   for(const s of signs){
    face(m,.46*a*s,s*(d+.026),z-1.79,a*.618,1.42,glass[i%4]);
    face(m,s*(a+.025),.46*d*s,3.23,d*.62,1.42,glass[(i+1)%4],true)
   }
   return
  }
  for(const s of signs){
   b(s*a*.839,-.14,z+.416,.139,d*1.68,.21,ivory);
   b(-dx*2.26,dy+.81*s,z+.46,.856,1.2,.315,'b4ab96');
   b(s*1.64,3.812,.13,.241,.244,2.395,bone);
   face(m,s*3.871,-1.61,.28,.263,2.11,ivory,true)
  }
  b(0,3.58,2.136,3.65,.83,.229,cap);
  b(0,-d+.23,z+.4,a*2-.73,.17,.34,cap);
 }
 return {shop,tower,villa}
})();
