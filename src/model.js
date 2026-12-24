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
 // One parametric kit for the city, draw, collection and renovation comparison. Footprint +/-5.
 function building(m,p,lod=false){
  const t=p.t,c=p.c||0,q=p.r||0,ren=p.ren||[],has=i=>ren.includes(i);
  const old=p.starter&&!ren.length,glazed=[3,8,10,12,15].includes(t),east=[2,14].includes(t);
  const plaster=['f4d9ad','f9ecd7','d9d5c6','e7a385','cb8369'][c],tile=['637487','4c747c','586070','b35543','5d5c66'][c];
  const wall=old?'cbbca2':has(5)?'a2c3be':has(1)?'efc698':(['ffe1b5','e99a7c',plaster,'b3c8ca','f8cf90','efaa9b','ffedcd','f5dbb7','54768b','de9076','fff2df','f4c5ae','5e6c7b','d87c5e','f8e8c7','455871'][t]);
  const roof=old?'857770':(east?'465968':[0,5,7,9,13].includes(t)?(['bc5e48','568582','616979','ab5144','6a626b'][c]):tile);
  const wood=has(1)?'af5f34':old?'78695b':east?'994335':'87513c',trim=old?'d8c7a8':has(1)?'ffda9d':'fff4d9',ink='554c4d',glass=old?'68777a':has(4)?'7cd4dd':glazed?'6293a1':'6896a6',gold='edb650',light=has(3)?'fff194':'ffd28c';
  const box=m.box.bind(m),f=m.f.bind(m);
  box(0,0,0,9.9,9.9,.22,'ac9276');box(0,0,.22,9.85,9.85,.14,'efe0bc');
  box(0,0,.36,9.36,9.36,.05,old?'bcb391':east?'97b570':'b0c987');
  box(.34,.34,.41,8.3,7.15,.06,'ddbf96');
  for(let i=0;i<4;i++)box(-1.26,3.2+i*.44,.42,1.72,.35,.12,trim);
  function rail(x,y,z,w){
   box(x,y,z+.77,w,.13,.12,wood);
   for(let i=0,n=lod?3:7;i<=n;i++)box(x+w*(i/n-.5),y,z,.075,.08,.78,wood)
  }
  function pitched(x,y,z,w,d,h){
   w=w/2+.28;d=d/2+.28;
   let A=[x-w,y-d,z],B=[x+w,y-d,z],D=[x-w,y+d,z],E=[x+w,y+d,z],L=[x-w,y,z+h],R=[x+w,y,z+h];
   f(wall,.82,A,D,L);f(wall,.82,B,E,R);f(roof,.94,L,R,E,D);f(roof,.8,A,B,R,L);
   box(x,y,z+h-.05,2*w+.14,.22,.16,roof);
   for(let side of [-1,1]){
    box(x,y+side*d,z-.18,2*w,.24,.19,ink);
    if(!lod)for(let i=1;i<6;i++)box(x,y+side*d*i/6,z+h*(1-i/6)-.04,2*w,.075,.095,roof,.89)
   }
   if(east){for(let side of [-1,1])box(x+side*w,y,z+h,.15,.25,.3,ink)}
   else if(t!==7){box(x-w*.56,y-.25,z+h*.53,.68,.78,1.35,wood);box(x-w*.56,y-.25,z+h*.53+1.32,.81,.9,.2,ink)}
  }
  function block(x,y,w,d,levels,gable=false,main=false,base=.48){
   const dh=t===3?4.1:t===8||t===15?2.34:2.83;let top=base;
   for(let i=0;i<levels;i++){
    const z=base+dh*i,face=y+d/2,side=x+w/2,panes=w>5?3:2;
    box(x,y,z,w,d,dh,wall);box(x,y,z+dh-.18,w+.23,d+.24,.23,glazed?trim:old?'948876':trim);
    for(let j=0;j<panes;j++){
     const X=x+w*((j+.5)/panes-.5),door=!i&&main&&j===0;
     const W=w/panes*((glazed||has(4))?.83:.56),H=door||glazed||has(4)?dh*.74:dh*.54,Z=z+(door?.04:(dh-H)*.46);
     const tint=door?wood:(!old&&((j+i+t)%4===1||has(3)&&j===1))?light:glass;
     box(X,face+.04,Z-.06,W+.18,.16,H+.19,door?ink:trim);
     box(X,face+.136,Z,W,.06,H,tint);
     if(!lod){
      box(X,face+.18,Z+H*.63,W,.055,.075,door?wood:trim);
      if(!door)box(X,face+.186,Z,.068,.056,H,trim);
      else {box(X-.24,face+.18,Z+.75,.12,.08,.15,gold);box(X,face+.187,Z+1.25,W*.69,.09,.5,light)}
      box(X,face+.19,Z-.13,W+.23,.39,.11,old?ink:wood)
     }
    }
    const n=d>3.5?3:2;
    for(let j=0;j<n;j++){
     const Y=y+((j+.5)/n-.5)*d,W=d/n*(glazed?.89:.58),Z=z+.59;
     box(side+.045,Y,Z,.12,W,dh*.56,j%2||!has(3)?glass:light);
     box(x-w/2-.045,Y,Z,.13,W,dh*.56,(i+j)%3?glass:light);
     if(!lod){box(side+.1,Y,Z-.12,.22,W+.16,.1,trim);box(side+.12,Y,Z+dh*.32,.06,W,.07,trim)}
    }
    for(let j=-1;j<=1;j+=2)box(x+j*w*.23,y-d/2-.06,z+.58,w*.28,.13,dh*.53,glass);
    if(i===1&&main&&t!==8||!i&&main&&has(2)){
     box(x,face+.55,z,w*.9,1.1,.14,trim);rail(x,face+1,z+.12,w*.88);
     box(x+w*.28,face+.52,z+.14,.99,.55,.56,has(2)?'ed8259':'81a56e')
    }
    if(has(1)||east)for(let k of [-1,1])box(x+k*(w/2-.12),face+.06,z,.24,.2,dh,wood);
    top+=dh
   }
   if(gable)pitched(x,y,top+.12,w,d,east?1.17:1.66);
   else {
    box(x,y,top,w+.35,d+.37,.18,trim);box(x,y,top+.18,w-.21,d-.23,.065,old?'958e7e':glazed?'d3ab7d':'d9c4a8');
    rail(x,y+d/2-.08,top+.17,w);box(x-w*.28,y-d*.21,top+.24,w*.32,d*.36,.77,wall);
    if(!lod){box(x-w*.28,y-d*.21,top+1,w*.34,d*.38,.16,trim);box(x+w*.24,y-d*.18,top+.24,1.03,.78,.48,glass)}
   }
   return top
  }
  const [w,d,n,pitchedRoof]=[[6.2,5,1,1],[6.1,5,3,0],[7.5,3.35,1,1],[5.8,5,1,0],[7,5.3,2,0],[6.4,5.3,3,1],[6.6,5,2,0],[7,4.4,2,1],[6.1,5.4,5,0],[4.4,5.2,3,1],[6.6,4.8,2,0],[5.8,5,2,1],[7.1,5.5,3,0],[6.5,5,2,1],[7.4,3.5,2,1],[6.9,5.9,5,0]][t];
  const X=t===9?-1.72:t===10?-.8:0,Y=east?-2.19:-.87,front=Y+d/2;
  const top=block(X,Y,w,d,n,pitchedRoof,true);
  if(east){
   block(-3,1.27,2.1,3.8,1,true);block(3,1.27,2.1,3.8,1,true);
   box(0,3.75,.46,8.15,.35,.93,wall);box(-1.1,3.74,.46,1.64,.43,1.8,wood);pitched(-1.1,3.74,2.24,1.7,.56,.48)
  }
  if(t===9)block(2.3,-.4,3.23,5.2,2,true);
  if(t===6||t===11||t===13)block(2.45,1.03,2.73,3.2,t===13?3:1,t!==6);
  if(t===10||t===12||t===15||t===8){
   block(X+.8,Y-.36,w*.61,d*.63,t===15?2:1,false,false,top+.24);
   box(2.68,2.7,.47,3.45,3.31,.19,trim);box(2.68,2.7,.66,3,2.97,.05,'60ccc6');box(2.68,3.63,.73,1.21,.06,.01,'c4faf2')
  }
  if(has(2)||t===7||t===11){
   for(let i=0;i<11;i++)box(X-w*.445+w*.089*i,front+.73,2.83,w*.09,1.53,.23,i%2?trim:has(2)?'ed7053':'38877d')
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
  if(has(0)){
   box(-3.55,3.3,.43,1.36,.9,1.55,wood);box(-3.55,3.3,1.98,1.49,1.06,.19,trim);box(-3.55,3.81,1.35,.66,.09,.12,ink)
  }
  if(has(3))for(let x of [-2.32,.08]){
   box(x,3.86,.42,.13,.13,1.74,ink);box(x,3.86,2.16,.48,.48,.56,'ffdc66');box(x,3.86,2.7,.58,.58,.13,ink)
  }
  if(has(4))box(X,front+.16,2.59,w*.75,.36,.16,'55899a');
  if(has(5))for(let k of [-1,1])box(4.41*k,-.31,.43,.22,7.52,1.22,'719892');
  if(old){
   box(1.73,front+.28,1.03,1.21,.51,.76,'b19b86');box(1.73,front+.56,1.16,.72,.09,.49,'5f6565');
   for(let k=0;k<6;k++)box(3.17+(t?-.08:0),-.6+k*.23,.8+k*.17,.08,.4,.21,'92816f')
  }
  for(let i=0;i<3;i++){
   const x=i===0?-4:i===1?3.86:.35,y=i===0?1.78:i===1?-1.8:3.85;
   if(!i||i===1&&t!==9)tree(m,x,y,.44,i?.99:1.1,old?'97a357':c===3?'e9a44e':i?'649570':'93b75f',!lod);
   else m.leaf(x,y,.44,.69,.97,'68964f')
  }
  if(!lod)for(let i=0;i<6;i++){
   let x=-3.5+i*1.33; m.leaf(x,-4.18,.41,.58,1.11,i%2?'72956d':'a4ba5b')
  }
  if(q>=3){box(0,4.84,.27,5.2,.23,.19,gold);box(0,4.82,.46,.71,.19,.37,q===4?'ffe665':'edaf66')}
  return top+(pitchedRoof?2:t===15?7.31:t===8||t===10||t===12?3.9:1.4)
 }
 return {Mesh,paint,dynamicLayer,building,tree,clip,motionLOD,software:()=>failed}
})();
