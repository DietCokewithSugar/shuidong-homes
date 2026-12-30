// One static exposure per view. Cars and rain reuse the street's depth buffer.
const Sunlight=(()=>{
const {sin,cos,PI,min,max,floor,abs}=Math;
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
const shadow={},sunCanvas=document.createElement('canvas');
function camera(w,h,x,y,z,k,yaw,pitch){
 let C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch),dx=-(x*C-y*S)*k,dy=-(x*S+y*C)*Q*k;
 return {yaw,pitch,C,S,P,Q,scale:k,dx,dy,mid:z,w,h,
  point(a,b,t=0){return [w/2+dx+(a*C-b*S)*k,h/2+dy+((a*S+b*C)*Q-(t-z)*P)*k,(a*S+b*C)*P+(t-z)*Q]}}
}
function seeded(i){let v=(i*2654435761+42413)|0;v=Math.imul(v^v>>>13,1540483477);return ((v^v>>>15)>>>0)/4294967296}
function rng(n){return Array.from({length:n},(_,i)=>[seeded(4*i),seeded(4*i+1),seeded(4*i+2),seeded(4*i+3)])}
const drops=rng(250),windows=new WeakMap();
function expose(staticMap,ctx,solid,v,mask,sky){
 const {width:w,height:h}=staticMap;
 const {scale:k,mid:z,yaw,pitch,dx,dy}=v;
 const u=-dx/k,f=-dy/(k*sin(pitch));
 const focus={x:u*cos(yaw)+f*sin(yaw),y:f*cos(yaw)-u*sin(yaw),z};
 const cam=camera(w,h,focus.x,focus.y,z,k,yaw,pitch),city=sky.city;
 const lights=[],glints=[],ripples=[],road=new Uint8Array(w*h);
 function shadowMap(mesh,v){
  const altitude=sky.early?.48:sky.evening?.37:sky.night?.74:1.03;
  const side=sky.early?1.94:sky.evening?-.36:sky.night?1.8:-.18;
  const N=min(768,max(384,Math.ceil(max(v.w,v.h)/64)*64));
  let size=Math.max(v.w,v.h)/v.scale*1.45+15, L=camera(N,N,focus.x,focus.y,focus.z,N/size,side,altitude);
  const t=sunCanvas,m=shadow;
  if(t.width!==N)t.width=t.height=N;
  Mini.dynamicLayer(t.getContext('2d'),mesh,L,m);
  L.buf=m.base;return L
 }
 function gradient(ctx,x,y,r,c,alpha){
  if(r<.1||x<-r||y<-r||x>ctx.canvas.width+r||y>ctx.canvas.height+r)return;
  let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+c+','+alpha+')');g.addColorStop(.34,'rgba('+c+','+alpha*.45+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 // Only vertical window faces may emit light. Roof tiles, horizontal
 // awnings, trees, the river and the hotpot rim must keep their albedo.
 function litSurfaces(mesh){
  const dust=city===2&&sky.snow;
  if(!(sky.rain||sky.night||sky.evening||dust))return mesh;
  const cache=windows.get(mesh);
  if(cache?.night===sky.night&&cache.city===city&&cache.dust===dust)return cache.data;
  const data=mesh.slice();
  for(let j=0;j<data.length;j+=18){
   const x=data[j],y=data[j+1],z=data[j+2],r=data[j+3],g=data[j+4],b=data[j+5];
   const a=data[j+6]-x,d=data[j+7]-y,c=data[j+12]-x,e=data[j+13]-y;
   const height=max(abs(z-data[j+8]),abs(z-data[j+14]));
   if(dust){
    // Compare the true triangle slope to the snow's resting angle.
    // Keep facades, jade canals, tram rails and cleared streets exposed.
    const g1=data[j+8]-z,g2=data[j+14]-z,up=a*e-c*d;
    const nz=up*up/(up*up+(d*g2-e*g1)**2+(c*g1-a*g2)**2+1e-14);
    const turf=g>b*1.26&&g>r*.94;
    if(nz>.43&&((z>1.1&&r+g+b>118)||turf&&z<.28)){
     const alpha=(turf?.86:(r>g*1.05&&b<125?.54:.84))*sat((nz-.43)*2.95);
     const tint=.82+.137*nz+.04*sat((r+g+b)/615);
     for(let t=j;t<j+18;t+=6){
      data[t+3]=lerp(r,239*tint,alpha);
      data[t+4]=lerp(g,247*tint,alpha);
      data[t+5]=lerp(b,255*tint,alpha)
     }
     continue
    }
    if(!sky.evening&&!sky.night)continue
   }
   if(z<.38||height<.15||height>3.2||abs(a*e-c*d)>.0005||max(abs(a),abs(d),abs(c),abs(e))>4.4)continue;
   const glass=city===0?((r===78&&g===123&&b===142)||(r===65&&g===103&&b===118)||(r>=70&&r<=106&&g>r&&b>g&&b<198&&height>.71)):b>g&&g>r*1.16&&r>32&&r<164&&g>76&&b<200;
   const lamp=r>162&&g>121&&b<145&&g>b*1.38&&r>g*1.07&&r<g*1.48;
   if(!glass&&!lamp)continue;
   const X=(min(x,x+a,x+c)+max(x,x+a,x+c))*.5,Y=(min(y,y+d,y+e)+max(y,y+d,y+e))*.5;
   if(glass&&Math.abs(floor(X*.55)+floor(Y*.51)*2+floor(min(z,data[j+8],data[j+14])*.28)*7)%(sky.night?5:4)>=(sky.night?4:1))continue;
   for(let t=j;t<j+18;t+=6){data[t+3]=1;data[t+4]=2;data[t+5]=lamp?3:4}
  }
  windows.set(mesh,{city,night:sky.night,dust,data});
  return data;
 }
 function paintStatic(){
  const {w,h,P,Q,S,C,mid,dx,dy,scale:k}=cam;
  let opaque=staticMap.getContext('2d'),d=mask.base,rgba=mask.frame.data;
  const {rain,snow,night,evening:dusk,early,mist,leaf,lagoon}=sky,wet=rain||mist,cloud=rain||mist||snow;

  const L=shadowMap(solid,cam),N=L.w,lk=L.scale,B=L.buf,shadeMax=cloud?.135:night?.185:dusk?.39:early?.30:.276;
  const gain=night?[.342,.47,.688,10,18,27]:rain?[.657,.809,.886,21,27,33]:snow?[.72,.814,.90,34,33,30]:mist?[.69,.79,.87,44,44,46]:dusk?[1.07,.825,.627,19,16,27]:early?[1,.981,.878,14,14,19]:[1.04,1.017,.96,0,2,5];
  const zField=mask.depth;
  const soft=Math.max(1,Math.round(k*.093)),far=soft*4,ox=w/2+dx,oy=h/2+dy;
  let i=0;
  for(let y=0;y<h;y++){let v=(y+.5-oy)/k;for(let x=0;x<w;x++,i++)zField[i]=d[i]*Q-v*P+mid}
  // Shadows use a second, sun-aligned depth projection. Camera depth is
  // unprojected to world space to distinguish road, quay, roof and water.
  i=0;
  for(let y=0;y<h;y++){
   let v=(y+.5-oy)/k,haze=sat(.89-y/h)**2*(mist?.63:rain?.31:snow?.37:early?.21:night?.09:.11);
   for(let x=0;x<w;x++,i++){
    let j=i*4,dep=d[i],z=zField[i],u=(x+.5-ox)/k,m=dep*P+v*Q,wx=u*C+m*S,wy=m*C-u*S;
    let r=rgba[j],g=rgba[j+1],b=rgba[j+2];
    if(!Number.isFinite(dep))continue;
    let river=z<-.72&&g>=r*1.08&&b>=r*1.03,asphalt=abs(z-.107)<.0016,ground=z<.24;
    if(asphalt)road[i]=1;else if(river)road[i]=2;
    const f=wx*L.S+wy*L.C,zz=z-L.mid;
    const px=N*.5+L.dx+(wx*L.C-wy*L.S)*lk,py=N*.5+L.dy+(f*L.Q-zz*L.P)*lk;
    let sc=0,oc=0;
    if(px>2&&py>2&&px<N-3&&py<N-3){
     let idx=(py|0)*N+(px|0),cmp=f*L.P+zz*L.Q+.068+1.77/(lk*L.Q);
     sc=+(B[idx]>cmp)*.3+.175*((B[idx-1]>cmp)+(B[idx+1]>cmp)+(B[idx-N]>cmp)+(B[idx+N]>cmp));
    }
    if(x>far&&x<w-far&&y>far&&y<h-far){
     const a=z+.18;
     oc=.042*((zField[i-soft]>a)+(zField[i+soft]>a)+(zField[i-w*soft]>a)+(zField[i+w*soft]>a));
     oc+=.023*((zField[i-far]>a+.4)+(zField[i+far]>a+.4)+(zField[i-w*far]>a+.4)+(zField[i+w*far]>a+.4));
    }
    let l=1-sc*shadeMax-oc,variation=ground?sin(.53*wx+.32*wy)+.6*sin(1.3*wy-.33*wx):0;
    if(asphalt){
     if(!city){r=224;g=145;b=115}
     if(city===1){r=228;g=145;b=114}
     l*=wet?.745+.069*variation:.983+.009*variation;
    }
    if(ground&&g>r*1.05&&g>b*1.25&&!river)l*=.97+.021*variation;
    let lit=r===1&&g===2&&b<=4;
    if(lit){let glow=b===3;r=glow?217:74;g=glow?173:109;b=glow?91:124}
    let R=(r*gain[0]+gain[3])*l,G=(g*gain[1]+gain[4])*l,H=(b*gain[2]+gain[5])*l;
    if(sc){R+=sc*(dusk?0:2);G+=sc*(dusk?5:6);H+=sc*(dusk?25:12)}
    if(dusk&&!sc&&!ground){R+=min(19,z*4);G+=min(15,z*3.2);H+=min(7,z*1.2)}
    if(lit){
     let f=night?.99:dusk?.57:.50;
     R=lerp(R,255,f);G=lerp(G,199,f);H=lerp(H,109,f);
     if(night&&i%519===0&&lights.length<465)lights.push([x,y]);
    }
    if(city===3&&night&&!river&&z>6){
     // Rose spheres, floor lights and edge bands follow the actual building pixels.
     if(r>124&&b>g*1.11&&r>g*1.38&&z>8){
      R=min(255,1.14*r+35);G+=17;H=min(249,b+47)
     }else if(z>30){
      if(b>r*1.16&&b>108){
       const stripe=floor(z*1.75)%3===0;
       R+=stripe?47:0;G+=stripe?102:19;H+=stripe?125:48
      }else if(r>157&&g>128){R+=136;G+=80;H+=26}
     }
    }
    if(river){
     let ray=sat(1-abs((x/w)-(dusk?.41:early?.65:.45)+.045*sin(5*wy))*(dusk?3:2));
     let sparkle=sat(sin((x+3*wy)/13+sin(y*.60))*.45+.58*sin(y*1.64+x*.051)+.11*sin(y*.45-x*.11)-.56);
     let color=night?[18,62,89]:mist?[79,143,164]:rain?[41,119,128]:dusk?[40,148,148]:early?[68,182,176]:city===5?[19,188,196]:[41,165,172];
     if(city===5&&!night){color=[20,173,185];if(z>-1.33)color=[76,212,209]}
     // On the broad Dongjiang, long bands of current replace the terrain
     // noise, which formed a crosshatch at high camera altitudes.
     if(!city||city===3||city===4){
      const bend=sin(.14*u+sin(.12*m));
      variation=.37*sin(.16*m+bend*.76+u*.026)+.16*sin(1.74*m+bend+u*.23);
      if(!night&&!rain&&!dusk&&!early)color=[36,174,179];
      if(city===4&&!night&&!dusk)color=[29,146,151];
      if(city===3){
       if(!night&&!mist&&!dusk&&!early)color=[19,154,166];
       const roll=sin(2.78*m+1.47*sin(.68*u+m*.21))*.18+sin(.52*m+u*.27)*.21;
       variation+=roll;
       if(dusk||night){
        const bands=sin(u*.48+roll*.97)*.48+.51;
        const f=sat(.35+.65*sin(u*.174+1.16))*bands*(.62+.38*sin(m*3+roll*8));
        color=[color[0]+f*74,color[1]+f*47,color[2]+f*21]
       }
      }
      if(z> -1.38)color=[color[0]+43,color[1]+24,color[2]+10]
     }
     const scale=sat(.88+.04*variation-.16*sc-.07*oc);
     let sun=(dusk?.77:early?.43:.29)*ray*(.37+sparkle*1.42)*(1-sc*.94),sh=sin(y*1.11+x*.038)*3+variation*4;
     R=lerp(color[0]*scale+sh,dusk?255:night?123:207,sun);
     G=lerp(color[1]*scale+sh,dusk?212:night?184:242,sun);
     H=lerp(color[2]*scale+sh,dusk?139:night?229:244,sun);
     if(i%167===0)glints.push([x,y,ray]);
    }
    if(wet&&road[i]&&i%193===0)ripples.push([x,y,river]);
    rgba[j]=lerp(R,night?83:mist?214:223,haze);rgba[j+1]=lerp(G,night?136:mist?227:232,haze);rgba[j+2]=lerp(H,night?188:mist?238:228,haze);rgba[j+3]=255;
   }
  }
  // Project walls down onto the correct receiving plane. Small horizontal
  // jitter breaks up reflections along the river but keeps asphalt smoother.
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   let z=zField[i];if(z<.36||z>(city===3?86:16)||!Number.isFinite(z))continue;
   let n=wet?0:1;
   for(;n<2;n++){
    let a=n?-1.4:.107,baseY=y+2*(z-a)*P*k;
    if(baseY>=h-2)continue;
    let wave=n?sin(baseY*.82+x*.017)*2.43+1.2*sin(baseY*.19):.74*sin(baseY*.33+x*.063),xx=x+Math.round(wave);
    if(xx<0||xx>=w)continue;
    let j=floor(baseY)*w+xx;
    if(road[j]!==n+1)continue;
    const weight=n&&city===3?(night?.56:.29)*max(.16,1-z/89): (n?.405:rain?.30:.134)*max(.07,1-z/10);
    for(let ch=0;ch<3;ch++)rgba[j*4+ch]=lerp(rgba[j*4+ch],rgba[i*4+ch],weight)
   }
  }

  opaque.putImageData(mask.frame,0,0);
  opaque.save();opaque.globalCompositeOperation='screen';
  for(const [x,y] of lights)gradient(opaque,x,y,k*.68,'255,161,72',.26);
  if(dusk||night||rain)for(let [a,b,z,r] of Regions.nightLights[city]){
   let [x,y,dep]=cam.point(a,b,z);
   if(x>0&&y>0&&x<w&&y<h&&mask.base[(y|0)*w+(x|0)]<dep+.42)gradient(opaque,x,y,k*r,'255,174,78',night?.84:dusk?.43:.3);
  }
  if(dusk||early)gradient(opaque,dusk?w*.06:w*.92,0,w*.66,dusk?'255,172,78':'255,244,177',dusk?.24:.24);
  opaque.restore();
 }
 function drawFX(ctx,t,cars,alpha){
  const {w,h,scale:k}=cam,u=k/21;
  const {night,rain,snow,mist,evening,early,leaf,lagoon}=sky;
  if(alpha<=0)return;
  ctx.save();ctx.globalAlpha=alpha;
  // Project twin lights onto the road ahead of the car, respecting façades.
  if(night||rain||evening||mist){
   ctx.globalCompositeOperation='screen';
   for(let {x,y,u:a,v:b} of cars){
    let [px,py,depth]=cam.point(x,y,.74);
    if(px<0||py<0||px>=w||py>=h||mask.base[(py|0)*w+(px|0)]>depth+.65)continue;
    for(const side of [-1,1]){
     let m=x+a*1.22+b*side*.386,n=y+b*1.22-a*side*.386;
     let [xx,yy]=cam.point(m,n,.48),[fx,fy]=cam.point(m+a*1.21,n+b*1.21,.13);
     if(fx>=0&&fy>=0&&fx<w&&fy<h&&road[floor(fy)*w+floor(fx)]===1){
      ctx.save();ctx.translate(fx,fy);ctx.rotate(Math.atan2(fy-yy,fx-xx));ctx.scale(1,.45);
      gradient(ctx,0,0,k*1.72,'255,222,129',night?.46:rain?.29:.18);ctx.restore()
     }
     gradient(ctx,xx,yy,k*.45,'255,226,135',.78);
     let [tx,ty]=cam.point(m-a*2.45,n-b*2.45,.486);
     gradient(ctx,tx,ty,k*.32,'255,73,30',.56);
     if(rain){ctx.save();ctx.translate(tx,ty+.3*k);ctx.scale(.31,1);gradient(ctx,0,0,.56*k,'255,74,34',.68);ctx.restore()}
    }
   }
  }
  ctx.globalCompositeOperation='source-over';
  if(!rain&&!mist&&glints.length){
   ctx.lineCap='round';ctx.strokeStyle=night?'#b8edff':evening?'#fff2bc':'#f5fff9';
   for(let i=0,n=min(glints.length,lagoon?370:162);i<n;i++){
    let [x,y,p]=glints[(i*977+321)%glints.length],a=max(0,cos(t*(1.7+p)+i*21))**6;
    if(a<.065||mask.depth[(y|0)*w+(x|0)]>mask.base[y*w+x]+.14)continue;
    ctx.globalAlpha=alpha*a*(.26+.59*p);ctx.lineWidth=.83+u*.49;
    let r=max(1,(.06+.16*p)*k*a),d=.087*k*sin(.87*t+i);
    ctx.beginPath();ctx.moveTo(x-r+d,y);ctx.lineTo(x+r+d,y+.36);ctx.stroke()
   }
  }
  ctx.globalAlpha=alpha;
  if(rain||mist||snow||early){
   for(let i=0;i<(mist?6:3);i++){
    let cx=((i*.583+t*.013)%1.6-.3)*w,cy=(.16+.13*sin(i*2.32+t*.15)+(i%3)*.13)*h;
    ctx.save();ctx.translate(cx,cy);ctx.scale(1,.38+.13*sin(i*.723));
    gradient(ctx,0,0,max(w,h)*.49,mist?'234,243,249':'226,242,239',mist?.24:rain?.115:.09);ctx.restore()
   }
  }
  if(rain&&ripples.length){
   ctx.strokeStyle='#d4faff';
   for(let i=0;i<67;i++){
    const q=t*1.53+i*.61803,v=q%1;
    const [x,y,water]=ripples[(i*983+floor(q)*523)%ripples.length];
    if(mask.depth[y*w+x]>mask.base[y*w+x]+.09)continue;
    const rr=(.048+v*.29)*k;
    ctx.globalAlpha=alpha*(1-v)**2*(water?.88:.53);ctx.lineWidth=.71+.44*u;
    ctx.beginPath();ctx.ellipse(x,y,rr,rr*.57,0,0,2*PI);ctx.stroke();
    if(v<.46){ctx.beginPath();ctx.moveTo(x-rr*.54,y-rr);ctx.lineTo(x-rr*.7,y-rr*1.4);ctx.stroke()}
   }
  }
  if(rain||snow||leaf||(!night&&!mist&&!lagoon)){
   const count=rain?(city?196:250):snow?147:leaf?38:city===1?16:13;
   for(let i=0;i<count;i++){
    let [a,b,c,f]=drops[i],z=.33+.87*c*c,vel=rain?(.79+.42*b)*(city?.82:1):snow?.056+.031*a:leaf?.085:.053;
    let q=t*vel*z+b,dy=q%1,xx=((a+floor(q)*.256+dy*(rain?-.158:leaf?.32:.085)+1)%1)*w+(rain?3*sin(.86*t):k*.62*sin(1.46*t+b*47)),y=dy*h;
    let fader=sat(min(dy,1-dy)*13)*z;
    if(rain){
     const l=max(k,8)*(.35+.5*f)*z;
     ctx.globalAlpha=alpha*fader*(city?.42:.52);ctx.strokeStyle='#e1f6ff';ctx.lineWidth=max(.58,u*1.01*z);
     ctx.beginPath();ctx.moveTo(xx,y);ctx.lineTo(xx-l*(.14+.058*sin(t*.75)),y+l);ctx.stroke();
    }else{
     ctx.globalAlpha=alpha*min(.9,fader*(snow?.97:leaf?.95:.5));ctx.fillStyle=snow?'#ffffff':leaf?['#e9992b','#ba4816','#ffce5f'][i%3]:'#fff9bd';
     let r=max(.42,u)*(snow?2.16:leaf?3.71:1.77)*z;
     ctx.beginPath();ctx.ellipse(xx,y,r,snow?r:r*(.3+.29*cos(t*2+i)),t+i,0,2*PI);ctx.fill()
    }
   }
  }
  ctx.restore()
 }
 const raster=Mini.dynamicLayer(ctx,litSurfaces(solid),cam,mask);
 paintStatic();
 return {raster,drawFX}
}
return {expose}
})();
