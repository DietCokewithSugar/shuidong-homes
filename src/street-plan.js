// Screen-space road survey shared by the two inland cities.
// Bake curbs and junctions once per map, then move vehicles on the same splines.
function StreetPlan(asphalt='e79270',crossing='df9474'){
 const {sin,cos,PI,hypot,atan2,round,max,min,abs}=Math;
 const {world,place,curve,path,strip,closest}=Dongjiang;
 const yaw=.68;
 const roads=[];
 function road(ps,w=5,bend=4){
  const shape=path(bend?curve(ps,bend):ps);
  const us=shape.ps.map(p=>p[0]),vs=shape.ps.map(p=>p[1]);
  roads.push({...shape,w,L:min(...us)-w/2,R:max(...us)+w/2,T:min(...vs)-w/2,B:max(...vs)+w/2})
 }
 function dist(x,y){
  let d=Infinity;
  for(let p of roads){
   if(x<p.L-d||x>p.R+d||y<p.T-d||y>p.B+d)continue;
   d=min(d,closest(x,y,p.ps)-p.w*.5)
  }
  return d
 }
 let junctions;
 function crossings(){
 // Solve crossings once. Cars use the same splines as the kerbs and centre lines.
 junctions=[];
 for(let [i,p] of roads.entries())for(let j=1;j<p.ps.length;j++){
  let [ax,ay]=p.ps[j-1],[bx,by]=p.ps[j],A=bx-ax,B=by-ay;
  for(let q of roads.slice(0,i))for(let n=1;n<q.ps.length;n++){
   let [cx,cy]=q.ps[n-1],[dx,dy]=q.ps[n],U=dx-cx,V=dy-cy,D=A*V-B*U;
   if(abs(D)<.0001)continue;
   const t=((cx-ax)*V-(cy-ay)*U)/D,f=((cx-ax)*B-(cy-ay)*A)/D;
   if(t<0||t>1||f<0||f>1)continue;
   const x=ax+A*t,y=ay+B*t;
   if(junctions.some(b=>hypot(b.x-x,b.y-y)<3))continue;
   junctions.push({x,y,r:max(p.w,q.w)*.55,ways:[[atan2(B,A),p.w,q.w],[atan2(V,U),q.w,p.w]]})
  }
 }
 }
 function pave(m,box,see){
  if(!junctions)crossings();
  const {u,v,w,h}=box;
  const visible=(p,q)=>see((p[0]+q[0])/2,(p[1]+q[1])/2,5+hypot(q[0]-p[0],q[1]-p[1])/2);
  for(let p of roads){
   const r=p.w/2,ps=p.ps;
   if(p.L>u+w+3||p.R<u-w-3||p.T>v+h+3||p.B<v-h-3)continue;
   place(m,0,0);
   strip(m,ps,-r-1,r+1,.062,'f8dda9',visible);
   strip(m,ps,-r,r,p.w<3.5?.104:.107,p.w<3.5?'deb986':asphalt,visible);
   if(p.w<3.5)continue;
   for(let side of [-1,1])strip(m,ps,side*r,side*(r-.116),.111,'fff2c6',visible);
   for(let z=.74;z<p.l;z+=3.69){
    const [x,y,a]=p.at(z);
    if(!see(x,y,2))continue;
    place(m,x,y,.117,1,a);
    m.box(0,0,0,1.7,.133,0,'ffedc1')
   }
  }
  for(let {x,y,r,ways} of junctions)if(see(x,y,7)){
   place(m,x,y,.12);
   m.disk(0,0,0,r,r,crossing,10);
   for(let [a,d,e] of ways){
    if(d<3.8||e<3.7)continue;
    place(m,x,y,.126,1,a);
    for(let sign of [-1,1])for(let j=-2;j<=2;j++)
     m.box(sign*(e*.57+.94),j*d*.166,0,1.18,d*.085,0,'fff4d3')
   }
  }
 }
 function carsOnRoads(m,t,box,vehicle,cars,quality,inside,special){
  const {u,v,w,h,k}=box;
  const colors=['eb5e46','ffefbe','51a6bd','ffeac9','e15a23','318f78','f6b133'];
  for(let [i,r] of roads.entries()){
   if(r.w<4||r.R<u-w-6||r.L>u+w+6||r.T>v+h+6||r.B<v-h-6)continue;
   const count=max(1,round(r.l/52));
   for(let j=0;j<count;j++)for(let s of [-1,1]){
    const [x,y,a]=r.at(((.321*i+j/count+s*(6.1+i%4*.47)*t/r.l+1024)%1)*r.l,s*r.w*.215);
    if(!inside(x,y))continue;
    const d=a+(s<0?PI:0),[wx,wy]=world(x,y);
    place(m,x,y,.14,.895,d);
    if(!special?.(m,i,j,s))vehicle(m,colors[(i*37+j+2*s+9)%colors.length],1,!quality&&k<7);
    cars?.push({x:wx,y:wy,u:cos(d-yaw),v:sin(d-yaw)})
   }
  }
 }
 return {road,roads,dist,carsOnRoads,pave}
}
