// Volumes are placed in the local coordinate basis of the OSM footprint.
const LANDMARKS=[];
function feature(id,title,design){
 if(!SCENE.buildings.some(b=>b.id===id))return;
 LANDMARKS.push({name:title,ids:[id],build(){
  const b=findBuilding(id),{c,ax,L,W}=b.obb;
  const pt=(x,y)=>[c[0]+x*ax[0]-y*ax[1],c[1]+x*ax[1]+y*ax[0]];
  const plan=(x,y,l,w)=>ccw(rect(x,y,l,w).map(v=>pt(...v)));
  const stack=(x,y,l,w,z,t,wall,facade='plain',more={})=>block(plan(x,y,l,w),z,t,{wall,facade,roof:'flat',shop:'none',shutters:false,balcony:false,top:wall,...more});
  const cap=(x,y,l,w,z,rise,colour='#515f63',ev=.6,roof='hipped')=>roofOver({c:pt(x,y),ax,L:l,W:w},z,{roof,roofColour:colour,eaves:ev,roofTex:'kawara',rise});
  return design({b,c,ax,L,W,pt,plan,stack,cap});
 }})
}
feature('w1161054198','合江楼',({b,pt,stack,plan,cap})=>{
 let tiers=[],railing=(l,w,z,h,col)=>{
  const q=plan(0,0,l,w);let s='';
  q.forEach((a,i)=>{let e=q[(i+1)%4],dx=e[0]-a[0],dy=e[1]-a[1];
   if(!vis([dy,-dx,0]))return;
   let n=Math.ceil(Math.hypot(dx,dy)/1.95);
   for(let j=0;j<=n;j++){const u=[a[0]+dx*j/n,a[1]+dy*j/n];s+=stick([...u,z],[...u,z+h],.11,col,.22)}
   for(let k of [.3,.94])s+=edge([...a,z+h*k],[...e,z+h*k],col,.14)
  });return s
 };
 const foot=block(ccw(b.ring),0,5.6,{wall:'#c4b59c',top:'#ede2ca',facade:'plain',shop:'none'});
 for(let k=0;k<7;k++){
  let z=5.6+5.58*k,l=21-1.61*k,w=18.6-1.54*k;
  let deck=stack(0,0,l+3,w+3,z,z+.48,'#f3e8ce'),body=stack(0,0,l,w,z+.48,z+4.54,'#bb4834','temple',{bay:2.2,floor:4,trim:'#e2b85d'}),top=stack(0,0,l+.3,w+.3,z+4.2,z+4.5,'#cf5d35');
  let roof=cap(0,0,l,w,z+4.51,k===6?3.3:1.85,'#465e62',1.9,k===6?'pyramidal':'hipped');
  let corners=plan(0,0,l+3.8,w+3.8);
  tiers.push(()=>deck.draw()+body.draw()+railing(l+2.9,w+2.9,z+.47,1.27,'#fbf1d5')+top.draw()+roof()+corners.map((p,i)=>{
    let q=corners[(i+1)%4];if(!vis([q[1]-p[1],p[0]-q[0],0]))return '';
    return edge([...p,z+4.52],[...q,z+4.52],'#a43726',.39)+stick([...p,z+4.48],[...p,z+5.35],.114,'#8a3c2e')
  }).join(''))
 }
 return obj(ccw(b.ring),48.77,()=>foot.draw()+tiers.map(t=>t()).join('')+stick([...pt(0,0),46.8],[...pt(0,0),48.77],.26,'#cda441'))
});
feature('w688189227','胡同院落',({b,pt,stack,plan,cap})=>{
 let rooms=[[0,0,22,5.6],[0,10,44,4.9],[0,-10,44,4.9],[19,0,6.2,14],[-19,0,6.2,14]];
 return rooms.map(([x,y,l,w],i)=>{
 const wall=stack(x,y,l,w,0,3.65,'#bab1a1','timber',{bay:2.35}),roof=cap(x,y,l,w,3.65,1.85,'#555e68',.41,'gabled');
 return obj(wall.fp,5.6,()=>wall.draw()+roof())
 })
});
for(const [id,music] of [['w249665940',true],['w249665972',false]])feature(id,music?'Greenwich House':'Bedford Street',({b,stack,L,W,cap})=>{
 let height=b.h||(music?16.2:8.6),base=stack(0,0,L,W,0,height-1.9,music?'#ac7158':'#aa5845','brick',{floor:3.1,bay:1.9,trim:'#f4e6c8'}),trim=stack(0,0,L+.1,W+.1,height-1.9,height-1.48,'#f7ead2'),roof=cap(0,0,L,W,height-1.48,1.48,'#5f6468',.18,'gabled');
 return obj(base.fp,height,()=>base.draw()+trim.draw()+roof())
});

// Use Pocket Nature's sprayShape control points, with the town camera and depth sorting.
let fieldShapes,construction=0,ownedPlots=0,localProject=0;
const beds=[['#578161','#81a568','#a4c678'],['#687f55','#95a867','#c3ca83'],['#467667','#6b9e82','#a3bb7d'],['#757d5b','#98a751','#d2b779'],['#648255','#8bab63','#dfa797']];
function planted(x,y,r,k,i){
 if(!fieldShapes)fieldShapes=Array.from({length:8},(_,n)=>natureOutline(n*31.7+3.3,9).points);
 const [cx,cy]=P(x,y,groundZ(x,y)),u=r*1.22;
 const lobe=(n,left,top,w,h,shade)=>{
  const pts=fieldShapes[(i+n)%8].map(([a,b])=>[cx+(left+a*w)*u,cy+(top+b*h)*u]);
  const xy=p=>f(p[0])+' '+f(p[1])+' ',mid=(p,q)=>xy([(p[0]+q[0])*.5,(p[1]+q[1])*.5]);
  return fill('M'+mid(pts.at(-1),pts[0])+pts.map((p,j)=>'Q'+xy(p)+mid(p,pts[(j+1)%pts.length])).join('')+'Z',beds[k][shade])
 };
 return lobe(0,0,-.46,1,.64,0)+lobe(2,-.26,-.68,.72,.51,1)+lobe(5,.48,-.6,.59,.42,1)+lobe(1,.2,-.93,.46,.28,2)+lobe(3,-.68,-.73,.32,.23,2)
}
function towerCrane(b,t){
 const [x,y]=b.obb.c,top=Math.max(31,(b.top||15)+16),a=-.76+Math.sin(t*.17)*.37;
 const u=(l,h,w=0)=>[x+l*Math.cos(a)-w*Math.sin(a),y+l*Math.sin(a)+w*Math.cos(a),top+h];
 const bar=(p,q,r=.28,c='#d48128')=>stick(p,q,r,c,.12);
 let v='',gold='#e8ad42',wire='#5b5549';
 for(let w of [-.74,.74]){
  v+=bar(u(0,-top,w),u(0,4,w),.44,gold)+bar(u(-8,0,w),u(21,0,w),.38,gold);
  for(let n=-8;n<=19;n+=3)v+=bar(u(n,0,w),u(n+1.5,1.48),.22)+bar(u(n+1.5,1.48),u(n+3,0,w),.22);
 }
 for(let n=-top;n<0;n+=3)v+=bar(u(0,n,-.74),u(0,n+1.5,.74),.24)+bar(u(0,n+1.5,.74),u(0,n+3,-.74),.24);
 const d=12+Math.sin(t*.3)*4,h=-6+Math.cos(t*.5)*2;
 return v+bar(u(-7,1.48),u(20,1.48),.29)+bar(u(0,6),u(-7,1.48),.13,wire)+bar(u(0,6),u(18,1.48),.13,wire)+bar(u(0,1),u(0,6),.45,gold)+bar(u(-8,-1),u(-5,-1),1.1,wire)+bar(u(d,0),u(d,h),.16,wire)+bar(u(d-1,h),u(d+1,h),.84,'#bd4f30')
}
// A single building may represent several contracts at different addresses in the same block.
function roofMark(b,t,k){
 const [x,y]=b.obb.c,z=(b.top||10)-.3;
 const point=(d,h)=>[x+d,y+.12*d+Math.sin(t*2.8+k+d*.84)*.21*d,z+h+.11*d*Math.sin(k+t*2+d)];
 let flag=stick([x,y,z-1],point(0,7.7),.21,'#6e482e',.14);
 const edge=[0,1.2,2.6,4.4,6.2],w=edge.map(d=>point(d,7.6-d*.32));
 flag+=shape([...w,...edge.slice(0,-1).reverse().map(d=>point(d,3.6+d*.32))],'#db6736',.38);
 return flag+shape([point(.2,6.9),point(2.6,5.67),point(.2,4.31)],'#fff3b7',.12)
}
function roofTerrace(b,t,type){
 const {c:[x,y],ax:[a,d],L,W}=b.obb,z=(b.top||9)+.25,r=Math.min(6,L*.44),w=Math.min(3.7,W*.42);
 const v=(i,j,h)=>[x+i*a-j*d,y+i*d+j*a,z+h];
 const stripe=type===1?['#c55437','#ffe2a0']:['#286960','#e4ecd2'];
 let parts=shape([v(-r,-w,0),v(r,-w,0),v(r,w,0),v(-r,w,0)],'#9b8968',.4);
 for(let side of [-1,1]){
  for(let j of [-r,r])parts+=stick(v(j,side*w,-1),v(j,side*w,3.5),.18,'#875b3c',.2);
  for(let i=0;i<7;i++){
    const l=r*(i*2/7-1),h=l+2*r/7,c=stripe[i%2];
    parts+=shape([v(l,0,5),v(l,w*side,3.5),v(h,w*side,3.5),v(h,0,5)],c,.2);
    parts+=shape([v(l,w*side,3.5),v(l,w*side,2.8),v(h,w*side,2.8),v(h,w*side,3.5)],c,.22)
  }
 }
 const top=[v(-r,0,5),v(0,Math.sin(t)*.7,6.8),v(r,0,5)];
 for(let j=0;j<2;j++)parts+=stick(top[j],top[j+1],.11,'#805a3e',.1);
 return parts+stick(v(0,0,4),top[1],.16,'#725c3a',.2)
}


function CITY_EXTRA(t){
 const parts=(SCENE.hedges||[]).map(([x,y,r,k],i)=>({fp:sq(x,y,.37*r),h:1.8*r,draw:()=>stamp('bank'+i,()=>planted(x,y,r,k,i),sq(x,y,1.8*r),0,2.1*r)}));
 for(let i=0;i<9;i++)if(ownedPlots&(1<<i)){
  const b=findBuilding(SCENE.pins[i]);
  parts.push({fp:sq(...b.obb.c,1),h:(b.top||10)+8,draw:()=>roofMark(b,t,i)})
 }
 if(localProject){
  const b=findBuilding(SCENE.pins[9]);
  parts.push({fp:sq(...b.obb.c,2.6),h:(b.top||10)+7,draw:()=>roofTerrace(b,t,localProject)})
 }
 if(construction===1){
  const b=findBuilding(SCENE.pins[7]);
  parts.push({fp:sq(...b.obb.c,1),h:Math.max(b.top||15,15)+23,draw:()=>towerCrane(b,t)})
 }
 return parts
}
