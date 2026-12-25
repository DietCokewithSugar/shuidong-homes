// Z-up orthographic meshes. Visible surfaces use a depth buffer, including on WebViews without WebGL.
const Mini=(()=>{
 const {sin,cos,PI,round,floor,min,max,abs}=Math,clip=(n,a,b)=>max(a,min(b,n));
 const palette=new Map();
 function color(c,v){
  const k=c+':'+v;if(!palette.has(k)){
   const h=parseInt(c,16);
   palette.set(k,[16,8,0].map(b=>min(255,round(((h>>b)&255)*v))))
  }return palette.get(k)
 }
 class Mesh{
  constructor(){this.data=[];this.locate(0,0)}
  locate(x,y,z=0,k=1,a=0){this.X=x;this.Y=y;this.Z=z;this.A=k*cos(a);this.B=k*sin(a);this.K=k}
  v(p,c){
   const [x,y,z]=p;this.data.push(this.X+x*this.A-y*this.B,this.Y+x*this.B+y*this.A,this.Z+z*this.K,c[0],c[1],c[2])
  }
  f(tone,l,a,b,c,d){
   const col=color(tone,l);this.v(a,col);this.v(b,col);this.v(c,col);
   if(d){this.v(a,col);this.v(c,col);this.v(d,col)}
  }
  // Width & depth about (x,y), height above z.
  box(x,y,z,w,d,h,c,base=1){
   const a=x-w/2,b=x+w/2,e=y-d/2,f=y+d/2,g=z+h;
   const t=[a,e,g],u=[b,e,g],v=[b,f,g],q=[a,f,g];
   this.f(c,1.04*base,t,u,v,q);
   if(h<=0)return;
   const A=[a,e,z],B=[b,e,z],C=[b,f,z],D=[a,f,z];
   this.f(c,.97*base,D,C,v,q);this.f(c,.81*base,B,C,v,u);this.f(c,.86*base,A,B,u,t);this.f(c,.91*base,D,A,t,q)
  }
  stripe(x,y,a,b,z,w,c){
   let d=w*.5/(Math.hypot(a-x,b-y)||1),h=(b-y)*d,k=(x-a)*d;
   this.f(c,1,[x+h,y+k,z],[a+h,b+k,z],[a-h,b-k,z],[x-h,y-k,z])
  }
  disk(x,y,z,w,d,c,n=9){
   for(let i=0;i<n;i++){let a=i*2*PI/n,b=(i+1)*2*PI/n;this.f(c,1,[x,y,z],[x+w*cos(a),y+d*sin(a),z],[x+w*cos(b),y+d*sin(b),z])}
  }
  leaf(x,y,z,r,h,c,n=6){
   for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n,l=.88+.085*sin(a)-.08*cos(a);
    const p=[x+r*cos(a),y+r*sin(a),z+h*.46],q=[x+r*cos(b),y+r*sin(b),z+h*.46];
    const u=[x+r*.72*cos(a+.21),y+r*.72*sin(a+.21),z+h*.8],v=[x+r*.72*cos(b+.21),y+r*.72*sin(b+.21),z+h*.8];
    this.f(c,l-.13,[x,y,z],p,q);this.f(c,l,p,q,v,u);this.f(c,l+.17,u,v,[x-r*.18,y+r*.05,z+h])
   }
  }
  seal(){
   let data=new Float32Array(this.data);this.data=null;return data
  }
 }
 let gl,program,buffer,cam,sc,source=null,failed=false;
 const surface=document.createElement('canvas');
 function setup(){
  try{
   gl=surface.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
   if(!gl){failed=true;return}
   program=gl.createProgram();
   for(const [kind,src] of [[gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 c;uniform vec4 a;uniform vec4 k;uniform vec2 pan;varying vec3 v;void main(){vec2 u=vec2(p.x*a.x-p.y*a.y,p.x*a.y+p.y*a.x);float z=p.z-k.z;gl_Position=vec4(u.x*k.x,(z*a.z-u.y*a.w)*k.y,-(u.y*a.z+z*a.w)*k.w,1.0);gl_Position.xy+=pan;v=c/255.;}'],[gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}']]){
    const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh)
   }
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('WebGL');gl.useProgram(program);
   cam=gl.getUniformLocation(program,'a');sc=gl.getUniformLocation(program,'k');
   buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   for(let i=0;i<2;i++){const l=gl.getAttribLocation(program,i?'c':'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,12*i)}
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  }catch{failed=true}
 }
 surface.addEventListener('webglcontextlost',ev=>{ev.preventDefault();failed=true;source=null});
 surface.addEventListener('webglcontextrestored',()=>{gl=null;failed=false});
 // Drop fine details in the software-only interaction mesh. Restore them as soon as the gesture ends.
 function motionLOD(data){
  const out=new Float32Array(data.length);let n=0;
  for(let j=0;j<data.length;j+=18){
   const a=data[j+6]-data[j],b=data[j+7]-data[j+1],c=data[j+8]-data[j+2];
   const d=data[j+12]-data[j],e=data[j+13]-data[j+1],f=data[j+14]-data[j+2];
   if((a*e-b*d)**2+(b*f-c*e)**2+(c*d-a*f)**2<16)continue;
   for(let k=0;k<18;k++)out[n++]=data[j+k]
  }
  return out.slice(0,n)
 }
 const cache={};
 function software(ctx,data,w,h,C,S,P,Q,k,mid,dx,dy,out=cache,mask=false){
  let {frame,rgba,depth}=out;
  if(frame?.width!==w||frame.height!==h){
   frame=ctx.createImageData(w,h);rgba=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h);Object.assign(out,{frame,rgba,depth})
  }else rgba.fill(0);
  if(out.base)depth.set(out.base);else depth.fill(-Infinity);
  const p=new Float32Array(9);
  for(let i=0;i<data.length;i+=18){
   for(let a=0;a<3;a++){
    let j=i+6*a,x=data[j],y=data[j+1],z=data[j+2]-mid,d=x*S+y*C;
    p[3*a]=(x*C-y*S)*k+w/2+dx-.5;p[3*a+1]=(d*Q-z*P)*k+h/2+dy-.5;p[3*a+2]=d*P+z*Q
   }
   let x0=p[0],y0=p[1],z0=p[2],a=p[3]-x0,b=p[4]-y0,c=p[6]-x0,d=p[7]-y0,f=a*d-b*c;
   if(abs(f)<.00001)continue;
   let x1=max(0,Math.ceil(min(x0,p[3],p[6]))),x2=min(w-1,floor(max(x0,p[3],p[6]))),y1=max(0,Math.ceil(min(y0,p[4],p[7]))),y2=min(h-1,floor(max(y0,p[4],p[7])));
   if(x1>x2||y1>y2)continue;
   const col=0xff000000|(data[i+5]<<16)|(data[i+4]<<8)|data[i+3],za=p[5]-z0,zb=p[8]-z0;
   a/=f;b/=f;c/=f;d/=f;
   // Thin, long roads occupy a tiny part of the bounding box. Clip long spans to actual edges.
   if((x2-x1)*(y2-y1)>140){
    let X=x0,Y=y0,U=p[3],V=p[4],R=p[6],T=p[7],tmp;
    if(Y>V){tmp=Y;Y=V;V=tmp;tmp=X;X=U;U=tmp}
    if(V>T){tmp=V;V=T;T=tmp;tmp=U;U=R;R=tmp}
    if(Y>V){tmp=Y;Y=V;V=tmp;tmp=X;X=U;U=tmp}
    const l=(R-X)/(T-Y),r=(U-X)/(V-Y||1),s=(R-U)/(T-V||1),slope=d*za-b*zb;
    for(let y=y1;y<=y2;y++){
     const xx=X+(y-Y)*l,uu=y<V?X+(y-Y)*r:U+(y-V)*s;
     const i1=max(x1,Math.ceil(min(xx,uu)-.0001)),i2=min(x2,floor(max(xx,uu)+.0001));
     let z=z0+(i1-x0)*slope+(y-y0)*(a*zb-c*za);
     for(let x=i1,j=y*w+i1;x<=i2;x++,j++,z+=slope)if(z>=depth[j]){depth[j]=z;rgba[j]=col}
    }
    continue
   }
   for(let y=y1;y<=y2;y++){
    let t=(x1-x0)*d-(y-y0)*c,u=(y-y0)*a-(x1-x0)*b;
    for(let x=x1,j=y*w+x1;x<=x2;x++,j++,t+=d,u-=b){
     if(t>=-1e-5&&u>=-1e-5&&t+u<=1.00001){
      const z=z0+t*za+u*zb;if(z>=depth[j]){depth[j]=z;rgba[j]=col}
     }
    }
   }
  }
  if(mask)out.base=depth.slice();else ctx.putImageData(frame,0,0)
 }
 // Keep the city depth mask until a camera, land or building change. Rasterize only the moving mesh.
 function dynamicLayer(ctx,mesh,{yaw,pitch,scale,mid,dx,dy}){
  const {width:w,height:h}=ctx.canvas,layer={};
  const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  const raster=(data,mask)=>software(ctx,data,w,h,C,S,P,Q,scale,mid,dx,dy,layer,mask);
  raster(mesh,true);return data=>raster(data,false)
 }
 function paint(canvas,data,view){
  const {yaw,pitch,scale,mid,dx=0,dy=0}=view,w=canvas.width,h=canvas.height;
  const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch);
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!gl&&!failed)setup();
  if(failed||gl.isContextLost()){
   software(ctx,data,w,h,C,S,P,Q,scale,mid,dx,dy);return
  }
  if(surface.width!==w)surface.width=w;if(surface.height!==h)surface.height=h;
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(source!==data){gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);source=data}
  gl.uniform2f(gl.getUniformLocation(program,"pan"),dx*2/w,-dy*2/h);gl.uniform4f(cam,C,S,P,Q);gl.uniform4f(sc,2*scale/w,2*scale/h,mid,.0035);gl.drawArrays(gl.TRIANGLES,0,data.length/6);
  ctx.clearRect(0,0,w,h);ctx.drawImage(surface,0,0)
 }
 function tree(m,x,y,z,r,c,detail=true){
  m.box(x,y,z,.23*r,.24*r,1.9*r,'936748');
  m.leaf(x,y,z+.9*r,r,2.35*r,c);
  if(detail){
   m.leaf(x-.56*r,y+.23*r,z+1.1*r,.72*r,1.5*r,c,5);
   m.leaf(x+.6*r,y+.06*r,z+1.02*r,.54*r,1.32*r,'a4bf77',5)
  }
 }
 // Fronds are folded down the midrib, with a lighter sunlit half.
 function palm(m,x,y,z,h,spread=.33){
  const crown=z+h*.86;
  m.box(x,y,z,h*.064,h*.063,h*.86,'9d6546');
  for(let i=0;i<9;i++){
   const a=i*PI*2/9,l=h*(spread+.035*sin(i*4)),rise=h*(i%2?.12:.075);
   const P=(r,w,u)=>[x+l*(cos(a)*r-sin(a)*w),y+l*(sin(a)*r+cos(a)*w),crown+u];
   const A=P(0,0,0),B=P(.52,0,rise),C=P(1,0,rise-h*.19);
   for(const side of [-1,1]){
    const D=P(.49,side*.23,rise-.055*h),col=['449a6a','6cba62','2d926f'][i%3],v=side>0?1.08:.87;
    m.f(col,v,A,B,D);m.f(col,v-.11,B,C,D)
   }
  }
 }
 // A succession of hip rings closes to a ridge. Lower corners turn up on tiled roofs.
 function hip(m,x,y,z,w,d,h,tone='465968',swept=true,lod=false){
  const ridge=w*.23,steps=lod?3:swept?6:5;
  const point=(i,s,t)=>{
   const u=i/steps,r=1-u;
   const v=swept?u*u*.58+u*.42+(s?r*r*.22:0):u;
   return [x+s*(w*.5*r+ridge*u),y+t*d*.5*r,z+v*h]
  };
  for(let i=0;i<steps;i++)for(const t of [-1,1]){
   const a=point(i,-1,t),b=point(i,0,t),c=point(i,1,t);
   const A=point(i+1,-1,t),B=point(i+1,0,t),C=point(i+1,1,t);
   const l=(t>0?1:.86)+(i%2?.065:0);
   m.f(tone,l,a,b,B,A);m.f(tone,l,b,c,C,B);
   m.f(tone,l-.19,point(i,t,-1),point(i,t,1),point(i+1,t,1),point(i+1,t,-1));
   if(!i){
    const lower=p=>[p[0],p[1],p[2]-h*.11],lip=swept?'343947':'a26235';
    const e=point(0,t,-1),g=point(0,t,1);
    m.f(lip,.94,a,b,lower(b),lower(a));m.f(lip,.91,b,c,lower(c),lower(b));
    m.f(lip,.87,e,g,lower(g),lower(e))
   }
   if(swept&&!lod)for(const s of [-1,1]){
    const p=point(i,s,t),q=point(i+1,s,t),edge=a=>[a[0]-s*.16,a[1],a[2]+.038];
    m.f(tone,1.32,p,q,edge(q),edge(p))
   }
  }
  m.box(x,y,z+h-.04,ridge*2+w*.044,.29,h*.115,tone,1.2);
  if(swept&&!lod)for(const s of [-1,1])m.box(x+s*ridge,y,z+h,.19,.32,h*.25,tone,1.12)
 }
 // One parametric kit for the city, draw, collection and renovation comparison. Footprint +/-5.
 function building(m,p,lod=false){
  const t=p.t,c=p.c||0,q=p.r||0,ren=p.ren||[],has=i=>ren.includes(i);
  const hz=c===0,bj=c===1,ny=c===2,sea=c===3;
  const old=p.starter&&!ren.length,glazed=[3,8,10,12,15].includes(t),east=!sea&&!ny&&[2,14].includes(t);
  const hutong=bj&&!glazed,brownstone=ny&&!glazed,arcade=hz&&!east&&!glazed&&t!==9;
  const plaster=['ffe1b5','e99a7c','f4d9ad','b3c8ca','f8cf90','efaa9b','ffedcd','f5dbb7','54768b','de9076','fff2df','f4c5ae','5e6c7b','d87c5e','f8e8c7','455871'][t];
  const local=sea?(t%2?'fff5df':'f6d49d'):hutong?(t%2?'c3c6bc':'dadad2'):brownstone?['b4604a','994d39','ba735a'][t%3]:bj?'6d8392':plaster;
  const wall=old?'cbbca2':has(5)?'a2c3be':has(1)?'efc698':local;
  const roof=sea?'ce8741':old?'827570':(east||bj?'465968':t%2?'5a6d79':'b8533b');
  const wood=has(1)?'af5f34':old?'78695b':hutong||east?'a53926':sea?'a75c31':'87513c',trim=old?'d8c7a8':has(1)?'ffda9d':ny?'eacba1':'fff4d9',ink=ny?'39424a':'554c4d',glass=old?'68777a':has(4)?'7cd4dd':sea?'3fafa8':ny?'466478':glazed?'6293a1':'6896a6',gold='edb650',light=has(3)?'fff194':'ffd28c';
  const box=m.box.bind(m),f=m.f.bind(m);
  if(sea){
   // In town the district supplies the water. On cards keep a shallow lagoon.
   if(!lod){
    box(0,0,-.58,9.9,9.9,.18,'279b9d');box(0,0,-.4,9.9,9.9,.14,'6cdad1');
    for(let i=0;i<7;i++)box(-3.7+i*1.13,4.35+(i%3)*.18,-.25,.48,.058,0,'c6fff0')
   }
   for(const x of [-4.24,0,4.24])for(const y of [-3.96,3.52])box(x,y,lod?-1.5:-.26,.32,.32,lod?1.72:.48,'804f34');
   box(0,-.28,.18,9.32,8.57,.25,'b67746');box(0,0,.42,9.4,8.12,.05,'efb777');
   box(-1.54,4.38,.22,2.1,.83,.25,'dba367');
   if(!lod)for(let i=0;i<17;i++)box(0,-3.83+i*.48,.472,9.39,.033,0,'c58451')
  }else{
   box(0,0,0,9.9,9.9,.22,'ac9276');box(0,0,.22,9.85,9.85,.14,'efe0bc');
   box(0,0,.36,9.36,9.36,.05,ny?'a09c92':old?'bcb391':east?'97b570':'b0c987');
   box(.34,.34,.41,8.3,7.15,.06,ny?'d4c5aa':bj?'c1b5a0':'ddbf96');
   for(let i=0;i<4;i++)box(-1.47,3.2+i*.44,.42,1.72,.35,.12,trim)
  }
  function rail(x,y,z,w){
   const color=ny?ink:wood;
   box(x,y,z+.77,w,.13,.12,color);
   for(let i=0,n=lod?3:7;i<=n;i++)box(x+w*(i/n-.5),y,z,.075,.08,.78,color)
  }
  function pitched(x,y,z,w,d,h){
   if(hutong||east||sea){
    box(x,y,z-.14,w+.39,d+.33,.18,wood);
    hip(m,x,y,z,w+.91,d+.85,h,roof,!sea,lod);return
   }
   w=w/2+.28;d=d/2+.28;
   let A=[x-w,y-d,z],B=[x+w,y-d,z],D=[x-w,y+d,z],E=[x+w,y+d,z],L=[x-w,y,z+h],R=[x+w,y,z+h];
   f(wall,.82,A,D,L);f(wall,.82,B,E,R);f(roof,.94,L,R,E,D);f(roof,.8,A,B,R,L);
   box(x,y,z+h-.05,2*w+.14,.22,.16,roof);
   for(let side of [-1,1]){
    box(x,y+side*d,z-.18,2*w,.24,.19,ink);
    if(!lod)for(let i=1;i<6;i++)box(x,y+side*d*i/6,z+h*(1-i/6)-.04,2*w,.075,.095,roof,.89)
   }
   if(t!==7){box(x-w*.56,y-.25,z+h*.53,.68,.78,1.35,wood);box(x-w*.56,y-.25,z+h*.53+1.32,.81,.9,.2,ink)}
   if(!lod)for(let s of [-1,1]){
    const X=x+s*(w+.01),k=.36;
    f(glass,1,[X,y-k,z+.32],[X,y+k,z+.32],[X,y+k,z+.89],[X,y-k,z+.89]);
    box(X,y,z+.27,.14,.83,.087,trim);box(X,y,z+.35,.1,.07,.6,trim)
   }
  }
  function block(x,y,w,d,levels,gable=false,main=false,base=.48){
   const dh=t===3?4.1:t===8||t===15?2.34:2.83;let top=base;
   for(let i=0;i<levels;i++){
    const z=base+dh*i,face=y+d/2,side=x+w/2,panes=w>5?3:2;
    box(x,y,z,w,d,dh,wall);box(x,y,z+dh-.18,w+.23,d+.24,.23,old?'948876':trim);
    for(let j=0;j<panes;j++){
     const X=x+w*((j+.5)/panes-.5),door=!i&&main&&j===0;
     const W=w/panes*((glazed||has(4))?.83:.56),H=door||glazed||has(4)?dh*.74:dh*.54,Z=z+(door?.04:(dh-H)*.46);
     const tint=door?wood:(!old&&((j+i+t)%4===1||has(3)&&j===1))?light:glass;
     if(lod){
      f(tint,.94,[X-W/2,face+.04,Z],[X+W/2,face+.04,Z],[X+W/2,face+.04,Z+H],[X-W/2,face+.04,Z+H])
     }
     if(!lod){
      box(X,face+.04,Z-.06,W+.18,.16,H+.19,door?ink:trim);
      box(X,face+.136,Z,W,.06,H,tint);
      if(tint===glass)f(glass,1.18,[X-W*.5,face+.17,Z+H*.3],[X+W*.42,face+.17,Z+H],[X-W*.5,face+.17,Z+H]);
      box(X,face+.18,Z+H*.63,W,.055,.075,door?wood:trim);
      if(!door)box(X,face+.186,Z,.068,.056,H,trim);
      else {box(X-.24,face+.18,Z+.75,.12,.08,.15,gold);box(X,face+.187,Z+1.25,W*.69,.09,.5,light)}
      box(X,face+.19,Z-.13,W+.23,.39,.11,old?ink:wood)
     }
    }
    const n=d>3.5?3:2;
    for(let j=0;j<n;j++){
     const Y=y+((j+.5)/n-.5)*d,W=d/n*(glazed?.89:.58),Z=z+.59;
     for(let s of [-1,1]){
      const a=x+s*(w/2+.05),e=Y-W/2,b=Y+W/2,G=Z+dh*.56;
      const col=s<0?((i+j)%3?glass:light):(j%2||!has(3)?glass:light);
      f(col,.87,[a,e,Z],[a,b,Z],[a,b,G],[a,e,G]);
      if(!lod&&col===glass)f(glass,1.04,[a+s*.004,e,Z],[a+s*.004,b,G],[a+s*.004,e,G])
     }
     if(!lod){box(side+.1,Y,Z-.12,.22,W+.16,.1,trim);box(side+.12,Y,Z+dh*.32,.06,W,.07,trim)}
    }
    for(let j=-1;j<=1;j+=2){
     const a=x+j*w*.23-w*.14,b=a+w*.28,e=y-d/2-.06,u=z+.58;
     f(glass,.83,[a,e,u],[b,e,u],[b,e,u+dh*.53],[a,e,u+dh*.53])
    }
    if(i===1&&main&&t!==8&&!brownstone||!i&&main&&has(2)&&!arcade){
     box(x,face+.55,z,w*.9,1.1,.14,trim);rail(x,face+1,z+.12,w*.88);
     box(x+w*.28,face+.52,z+.14,.99,.55,.56,has(2)?'ed8259':'81a56e')
    }
    if(has(1)||east||hutong||sea)for(let k of [-1,1])box(x+k*(w/2-.12),face+.06,z,.24,.2,dh,wood);
    top+=dh
   }
   if(gable)pitched(x,y,top+.12,w,d,sea?min(d*.55,2.5):east||hutong?1.32:1.66);
   else {
    box(x,y,top,w+.35,d+.37,.18,trim);box(x,y,top+.18,w-.21,d-.23,.065,old?'958e7e':glazed?'d3ab7d':'d9c4a8');
    rail(x,y+d/2-.08,top+.17,w);box(x-w*.28,y-d*.21,top+.24,w*.32,d*.36,.77,wall);
    if(!lod){box(x-w*.28,y-d*.21,top+1,w*.34,d*.38,.16,trim);box(x+w*.24,y-d*.18,top+.24,1.03,.78,.48,glass)}
   }
   return top
  }
  const [w,d,floors,gable]=[[6.2,5,1,1],[6.1,5,3,0],[7.5,3.35,1,1],[5.8,5,1,0],[7,5.3,2,0],[6.4,5.3,3,1],[6.6,5,2,0],[7,4.4,2,1],[6.1,5.4,5,0],[4.4,5.2,3,1],[6.6,4.8,2,0],[5.8,5,2,1],[7.1,5.5,3,0],[6.5,5,2,1],[7.4,3.5,2,1],[6.9,5.9,5,0]][t];
  const n=ny?floors+(t===8||t===15?2:t===2||t===14?1:0):floors;
  const pitchedRoof=!ny&&(gable||hutong||sea&&[1,3,4,6].includes(t));
  const X=t===9?-1.72:t===10?-.8:0,Y=east?-2.19:-.87,front=Y+d/2;
  if(!lod){
   box(X,Y,.474,w+.61,d+.46,0,sea?'c88c5d':ny?'b39f8a':'bf996d');
   if(arcade)box(X,front+.55,.476,w+.21,1.28,0,'c59e72')
  }
  const top=block(X,Y,w,d,n,pitchedRoof,true);
  let height=top+(pitchedRoof?(sea?2.8:2):t===15?7.31:t===8||t===10||t===12?3.9:1.4);
  if(east){
   block(-3,1.27,2.1,3.8,1,true);block(3,1.27,2.1,3.8,1,true);
   box(0,3.75,.46,8.15,.35,.93,wall);box(-1.1,3.74,.46,1.64,.43,1.8,wood);pitched(-1.1,3.74,2.24,1.7,.56,.48)
  }
  if(t===9)block(2.3,-.4,3.23,5.2,2,!ny);
  if(t===6||t===11||t===13){
   const sideTop=block(2.45,1.03,2.73,3.2,t===13?3:1,!ny&&t!==6);
   height=max(height,sideTop+(ny?1.4:2))
  }
  if(t===10||t===12||t===15||t===8){
   const cap=block(X+.8,Y-.36,w*.61,d*.63,t===15?2:1,sea&&t===10,false,top+.24);
   height=max(height,cap+(sea&&t===10?2.1:1.21));
   if(!sea){box(2.68,2.7,.47,3.45,3.31,.19,trim);box(2.68,2.7,.66,3,2.97,.05,'60ccc6');box(2.68,3.63,.73,1.21,.06,.01,'c4faf2')}
  }
  if(has(2)||t===7||t===11){
   for(let i=0;i<11;i++){
    const a=X-w*.49+w*.089*i,b=a+w*.09,c=i%2?trim:has(2)?'ed7053':'38877d';
    const A=front+.12,B=front+(arcade?1.96:1.53);
    f(c,1,[a,A,3.03],[b,A,3.03],[b,B,2.72],[a,B,2.72]);
    f(c,.89,[a,B,2.72],[b,B,2.72],[b,B,2.53],[a,B,2.53])
   }
  }
  if(t===15||t===12){
   // Sky gardens, brass parapets and a lantern crown.
   box(X+.84,Y-.36,top+(t===15?4.94:3.09),w*.65,d*.68,.19,gold);
   for(let j=0;j<4;j++)m.leaf(X-2.66,Y-1.6+j*1.11,top+.24,.56,1.34,j%2?'668b69':'aabd61');
   if(t===15){
    box(X+.68,Y-.3,top+5.1,1.94,1.96,.81,'355267');box(X+.68,Y-.3,top+5.91,2.03,2.03,.14,gold);
    box(X+.68,Y-.3,top+6.05,.14,.14,1.26,gold)
   }
  }
  // Water Street. The arches sit a bay forward of the facade, open below for a shaded walk.
  if(arcade){
   const y=front+1.07,span=w/3,F=old?'e6ce9d':'fff0c9',accent=old?'ad6a4a':'338276';
   box(X,y-.41,2.9,w+.36,1.41,.21,F);
   box(X,y-.41,3.11,w+.43,1.5,.11,accent);
   for(let k=0;k<=3;k++){
    const x=X-w*.5+k*span;
    box(x,y,.47,.25,.37,2.53,F);
    if(!lod){
     box(x,y,.48,.39,.46,.33,accent);box(x,y,2.32,.43,.52,.17,F);
     box(x,y,2.46,.37,.42,.08,accent)
    }
    if(k===3)break;
    const edge=u=>[x+span*u,y+.18,2.29+Math.sqrt(max(0,u*(1-u)))*1.04];
    const segments=lod?4:10;
    for(let j=0;j<segments;j++){
     const a=edge(j/segments),b=edge((j+1)/segments);
     f(F,.95,a,b,[b[0],b[1],2.95],[a[0],a[1],2.95]);
     if(!lod)f(F,.67,a,b,[b[0],y-.21,b[2]],[a[0],y-.21,a[2]])
    }
   }
   if(!pitchedRoof){
    box(X,front,top,w+.26,.36,.74,F);
    box(X,front,top+.71,w+.47,.56,.18,accent);
    box(X,front,top+.82,w*.49,.41,.45,F);
    box(X,front,top+1.27,w*.56,.48,.16,accent);
    if(!lod)for(const s of [-1,1])for(let i=0;i<3;i++)box(X+s*(w*.31+i*.37),front+.2,top+.26,.14,.1,.32,accent)
   }
   if(old&&!lod){
    // Sun-faded laundry on the first rental.
    const y=front+1.31;
    box(1.55,y,2.39,2.96,.07,.055,wood);
    for(let i=0;i<3;i++){
     const x=.53+i*.86,h=i===1?.67:.92;
     box(x,y,2.39-h,.67,.07,h,['7199ad','fff2c0','d87952'][i]);
     box(x,y+.04,2.52-h,.66,.015,.05,'fff0d7');
     for(const s of [-1,1])box(x+s*.24,y,2.31,.07,.11,.2,wood)
    }
   }
  }
  // Beijing. Paired lanterns hang from the gate or under the top eaves.
  if(hutong||east){
   const y=east?4.1:front+.33,z=east?2.21:top,x=east?-1.1:X;
   for(const side of [-1,1]){
    const a=x+side*(east?.82:w*.39);
    box(a,y,z-1.02,.071,.071,1.15,gold);
    box(a,y,z-.86,.32,.32,.62,'f79b37');
    m.leaf(a,y,z-.91,.4,.78,'ed4731',8)
   }
   if(east){
    box(-1.1,4, .5,.06,.06,1.7,ink);
    for(const s of [-1,1])box(-1.1+s*.21,4.02,1.21,.17,.08,.17,gold)
   }
   if(!lod)for(let i=0;i<n;i++){
    box(X,front+.12,.56+i*2.83,w,.22,.24,'757477');
    for(let j=i?0:1;j<3;j++){
     const a=X+w*(j-1)/3;
     for(let k=-1;k<=1;k++)box(a+k*w*.052,front+.22,1.1+i*2.83,.047,.04,1.51,wood)
    }
   }
  }
  if(bj&&glazed){
   // The lantern pavilion on the crown is visible even on the tallest towers.
   const x=t===3?X:X+.8,y=Y-.36,z=top+(t===3?.23:t===8?2.79:t===15?5.1:3.3);
   for(const side of [-1,1]){
    box(x+side*1.64,y+.86,z,.2,.24,1.28,'a33123');
    box(x+side*1.64,y+.86,z+.91,.44,.47,.19,gold)
   }
   box(x,y,z,2.62,1.35,1.22,'debd73');
   hip(m,x,y,z+1.26,4.68,3.11,1.17,'43566a',true,lod);
   height=max(height,z+2.66)
  }
  // Manhattan. Riveted water tanks, cast iron fire escapes and terraced towers.
  if(brownstone){
   const x=X+w*.23,y=Y-d*.23,z=top+.93,r=.94;
   height=max(height,z+2.34);
   for(const s of [-1,1])for(const k of [-1,1])box(x+s*.57,y+k*.57,top+.22,.13,.14,.89,ink);
   box(x,y,z,1.88,1.85,.17,ink);
   for(let i=0;i<12;i++){
    const a=PI*i/6,b=a+PI/6,l=.87+.14*sin(a)-.11*cos(a);
    const P=(ang,h,k=r)=>[x+k*cos(ang),y+k*sin(ang),z+h];
    f('b16d42',l,P(a,.15),P(b,.15),P(b,1.72),P(a,1.72));
    f(ink,l,P(a,1.72,1.08),P(b,1.72,1.08),[x,y,z+2.26]);
    if(!lod)for(let s of [.41,1,1.57])f(ink,l,P(a,s,.96),P(b,s,.96),P(b,s+.073,.96),P(a,s+.073,.96))
   }
   for(let i=1;i<n;i++){
    const x=X+w*.16,y=front+.83,z=.52+i*2.83,b=w*.59;
    box(x,y-.24,z,b,1.16,.12,ink);rail(x,y+.27,z,b);
    if(i>1){
     const u=x-b*.39,v=x+b*.4;
     f(ink,.93,[u,y,z],[v,y,z-2.83],[v,y-.68,z-2.83],[u,y-.68,z]);
     if(!lod)for(let j=0;j<9;j++)box(u+(v-u)*j/9,y-.27,z-j*2.83/9,.34,.82,.1,ink)
    }
   }
  }
  if(ny&&glazed){
   for(let k=0;k<4;k++){
    const a=X+w*(k/3-.5);
    box(a,front+.18,.47,.19,.29,top+.21,trim);
    box(a,front+.18,top+.61,.19,.29,.21,gold)
   }
   if(t===15||t===8){
    const z=top+(t===15?6.05:3.79);
    for(let i=0;i<4;i++)box(X+.68,Y-.3,z+i*.42,1.92-i*.38,1.91-i*.38,.42,i%2?gold:'53738b');
    box(X+.68,Y-.3,z+1.68,.14,.14,1.8,gold);height=z+3.48
   }
  }
  // Maldives. A shaded deck, plunge pool and loungers facing the lagoon.
  if(sea){
   const wing=[6,11,13].includes(t),garden=t===2||t===14;
   if(!wing){
    box(2.14,2.91,.48,3.42,2.29,.17,'fff5e0');
    box(2.14,2.92,.65,3,1.92,.08,'40c3c1');
    if(!lod)for(let i=0;i<4;i++)box(1.24+i*.62,3.4-i%2*.71,.74,.52,.068,0,'9ff6de')
   }
   const x=wing?-3.83:3.87,y=wing?2.84:2.49;
   if(garden){
    for(const a of [-3.96,-1.67])for(const b of [1.77,3.75])box(a,b,.47,.13,.13,1.89,wood);
    hip(m,-2.81,2.77,2.29,3.11,2.79,1.09,'ba7534',false,lod)
   }else{
    box(x,y,.47,.12,.12,1.95,wood);
    for(let i=0;i<10;i++){
     const a=i*PI*.2,b=a+PI*.2,c=i%2?'fff7d2':'ed674d';
     const P=(u,z)=>[x+cos(u),y+sin(u),z];
     f(c,1,P(a,2.28),P(b,2.28),[x,y,2.77]);f(c,.91,P(a,2.28),P(b,2.28),P(b,2.13),P(a,2.13))
    }
   }
   if(!lod&&!has(0))for(let i=0;i<2;i++){
    const a=wing||garden?-3.22+i*.83:-3.75+i*.9;
    box(a,2.92,.473,.78,2.01,0,'c18a59');
    box(a,2.92,.58,.71,1.87,.15,wood);box(a,3.11,.73,.66,1.42,.14,trim);
    f('fff5d2',.98,[a-.34,2,1.34],[a+.34,2,1.34],[a+.34,2.62,.84],[a-.34,2.62,.84]);
    box(a,3.36,.88,.65,.34,.05,'32a29b')
   }
   palm(m,-3.78,1.24,.48,3.98,.25);palm(m,3.78,-2.22,.47,4.28,.25)
  }
  if(has(0)){
   box(-3.55,3.3,.43,1.36,.9,1.55,wood);box(-3.55,3.3,1.98,1.49,1.06,.19,trim);box(-3.55,3.81,1.35,.66,.09,.12,ink)
  }
  if(has(3))for(let x of [-2.32,.08]){
   box(x,3.86,.42,.13,.13,1.74,ink);box(x,3.86,2.16,.48,.48,.56,'ffdc66');box(x,3.86,2.7,.58,.58,.13,ink)
  }
  if(has(4))box(X,front+.16,2.59,w*.75,.36,.16,'55899a');
  if(has(5))for(let k of [-1,1])box(4.41*k,-.31,.43,.22,7.52,1.22,'719892');
  if(old){
   const a=X+w/2+.21,b=Y+.93;
   box(a,b,.62,.47,1.14,.91,'ebe0c7');box(a+.26,b,.76,.08,.83,.65,'5f6565');
   if(!lod)for(let k=0;k<4;k++)box(a+.31,b,.8+.18*k,.06,.89,.064,'cfbe9e')
  }
  if(!sea)for(let i=0;i<3;i++){
   const x=i===0?-4:i===1?3.86:.35,y=i===0?1.78:i===1?-1.8:3.85;
   if(!lod)m.disk(x,y,.478,i===2?.64:.82,.65,'a09862',8);
   if(!i||i===1&&t!==9)tree(m,x,y,.44,i?.92:.87,old?'97a357':bj?(i?'e9a44e':'e4bf4d'):i?'649570':'93b75f',!lod);
   else m.leaf(x,y,.44,.69,.97,'68964f')
  }
  if(!lod&&!sea)for(let i=0;i<6;i++){
   let x=-3.5+i*1.33; m.leaf(x,-4.18,.41,.58,1.11,i%2?'72956d':'a4ba5b')
  }
  if(q>=3){
   const x=sea?-1.54:0,y=sea?4.74:4.84;
   box(x,y,.27,sea?2.1:5.2,.23,.19,gold);box(x,y,.46,.71,.19,.37,q===4?'ffe665':'edaf66')
  }
  return height
 }
 return {Mesh,paint,dynamicLayer,building,tree,palm,hip,clip,motionLOD,software:()=>failed}
})();
