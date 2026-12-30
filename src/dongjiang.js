// Huizhou, confluence of the Dongjiang and Xizhi. The hand-authored survey
// is in metres along the map's right/down axes. All meshes finish in world space.
const Dongjiang=(()=>{
 const {sin,cos,PI,hypot,atan2,min,max,floor,round,abs,sqrt}=Math;
 const yaw=.68,C=cos(yaw),S=sin(yaw),world=(u,v)=>[u*C+v*S,v*C-u*S];
 const place=(m,x,y,z=0,k=1,a=0)=>m.locate(...world(x,y),z,k,a-yaw);
 const move=(x,y,a,u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)];
 const local=(x,y)=>move(0,0,.31,x,y);
 const gap=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
 const dir=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]);
 const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q);
 function curve(ps,n=5){
  const out=[];
  for(let i=1;i<ps.length;i++){
   const a=ps[i-2]||ps[0],b=ps[i-1],c=ps[i],d=ps[i+1]||c;
   const count=gap(b,c)>100?2:n;
   for(let j=0;j<count;j++){
    const u=j/count;
    out.push(b.map((p,k)=>p+u*.5*(c[k]-a[k]+u*(2*a[k]-5*p+4*c[k]-d[k]+u*(3*(p-c[k])+d[k]-a[k])))))
   }
  }
  return [...out,ps.at(-1)]
 }
 const north=curve([[-610,-210],[-308,-81],[-209,-67],[-174,-37],[-132,-21],[-91,-15],[-61,-6],[-41,12],[-25,17],[8,22],[26,28],[39,28],[44,13],[40,-11],[38,-35],[44,-58],[76,-80],[116,-108],[143,-172],[227,-235],[384,-581]]);
 const south=curve([[-620,-138],[-298,-21],[-231,-19],[-189,4],[-143,26],[-93,37],[-53,60],[-18,78],[12,85],[49,89],[94,112],[140,150],[220,144],[325,116],[644,288]]);
 const east=curve([[513,-584],[311,-256],[191,-197],[153,-126],[109,-84],[76,-57],[63,-28],[69,2],[71,34],[93,60],[157,92],[229,76],[318,45],[655,190]]);
 // The north and east boundaries wind in the opposite direction to the south.
 const shores=[north,south,east];
 function path(points){
  let ps=points,l=0,ds=[0];
  for(let i=1;i<ps.length;i++)ds.push(l+=gap(ps[i-1],ps[i]));
  function at(s,o=0){
   s=min(l,max(0,s));let a=0,b=ds.length-1;
   while(b-a>1){const i=(a+b)>>1;if(ds[i]>s)b=i;else a=i}
   const [x,y]=mix(ps[a],ps[b],(s-ds[a])/(ds[b]-ds[a])),d=dir(ps[a],ps[b]);
   return [x-o*sin(d),y+o*cos(d),d]
  }
  return {ps,l,ds,at}
 }
 function closest(x,y,ps){
  let best=Infinity;
  for(let i=1;i<ps.length;i++){
   const [a,b]=ps[i-1],u=ps[i][0]-a,v=ps[i][1]-b;
   const t=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
   best=min(best,(x-a-u*t)**2+(y-b-v*t)**2)
  }
  return sqrt(best)
 }
 // Horizontal slices give disjoint, watertight land polygons, even at the river fork.
 const polys=[north.concat([[384,-700],[-710,-700],[-710,-210]]),south.concat([[670,710],[-700,710],[-700,-138]]),east.concat([[705,190],[705,-670],[513,-670]])];
 function inPoly(x,y,p){
  let inside=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   let [a,b]=p[j],[u,v]=p[i];
   if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
  }
  return inside
 }
 function land(m,p,col){
  const ys=[...new Set(p.map(p=>p[1]))].sort((a,b)=>a-b);
  for(let j=1;j<ys.length;j++){
   let y=ys[j-1],z=ys[j],pairs=[];
   for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[u,v]=p[(i+1)%p.length];
    if(min(b,v)>y||max(b,v)<z||v===b)continue;
    pairs.push([a+(u-a)*(y-b)/(v-b),a+(u-a)*(z-b)/(v-b)])
   }
   pairs.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
   for(let i=1;i<pairs.length;i+=2){
    const [l,L]=pairs[i-1],[r,R]=pairs[i];
    m.f(col,1,[l,y,0],[r,y,0],[R,z,0],[L,z,0])
   }
  }
 }
 // Miter the two edges at every joint, so a winding sidewalk has no gaps.
 function strip(m,ps,start,end,z,color,filter){
  let l,r;
  for(let i=0;i<ps.length;i++){
   const p=ps[i],a=dir(ps[max(0,i-1)],ps[min(ps.length-1,i+1)]);
   const pt=u=>[p[0]-u*sin(a),p[1]+u*cos(a),z];
   const u=pt(start),v=pt(end);
   if(i&&(!filter||filter(p,ps[i-1])))m.f(color,1,l,r,v,u);
   l=u;r=v
  }
 }
 const roads=[],links=[];
 function road(points,w=5.1,bend=4){
  const p=path(bend?curve(points,bend):points);
  roads.push({...p,w});return p
 }
 // The three bridge decks and their approach roads share endpoints and elevations.
 const cable=[[-110,-24],[-149,34]],stone=[local(-20,10),[-58,64]],steel=[[32,-61],[78,-42]];
 function bridge(kind,[a,b],w){
  links.push({kind,a,b,w,...path([a,b])})
 }
 bridge('cable',cable,6.9);bridge('stone',stone,5.35);bridge('steel',steel,5.7);
 // Jiangbei: two civic boulevards on different contours, flanking the sports park.
 road([[-276,-88],[-216,-87],[-173,-49],[-141,-32],cable[0],[-78,-23],[-43,-15],[-27,-10],local(-20,10),local(0,10),local(23,10),[33,18],[33,-9],[30,-32],steel[0]],5.7);
 road([[-224,-206],[-190,-121],[-154,-85],[-113,-86],[-70,-88],[-36,-98],[6,-104],[38,-93],[59,-104],[114,-174]],6.5);
 road([[-196,-66],[-160,-65],[-126,-49],[-87,-47],[-58,-53],[-27,-51],[-3,-50],steel[0],[69,-86],[91,-106]],5.8);
 road([cable[0],[-97,-47],[-91,-69],[-95,-111],[-123,-158],[-127,-210]],6.5);
 road([[-151,-37],[-138,-54],[-135,-71],[-143,-107],[-169,-147]],4.4);
 road([[-59,-19],[-69,-40],[-58,-53],[-54,-73],[-57,-92],[-57,-138],[-36,-195]],4.65);
 road([local(-20,10),local(-20,-21),local(-20,-37),[-3,-50],[5,-78],[6,-104],[2,-149]],5.35);
 road([[-156,-110],[-119,-110],[-95,-111],[-57,-118],[-19,-131],[29,-126],[72,-137]],4.9);
 // Shuidong arcade quarter and its fine side streets.
 road([local(-20,-21),local(5,-21),[30,-13]],3.65);
 road([local(-20,-38),[6,-38],[30,-32]],3.25);
 road([local(6.5,10),local(6.5,-21)],1.65,0);
 road([[-42,-15],[-35,-29],[-31,-43],[-27,-51]],3.2);
 // South suburbs and port.
 road([[-284,14],[-221,7],[-189,14],cable[1],[-99,51],stone[1],[-34,83],[5,99],[34,115],[76,122],[141,166],[210,158],[268,144]],6.4);
 road([[-212,108],[-181,82],[-119,85],[-70,90],[-39,122],[3,139],[54,137],[100,155],[148,198]],5.3);
 road([cable[1],[-168,60],[-181,82],[-165,134],[-141,149],[-100,153],[-68,139],[-39,122],[-34,83]],5.85);
 road([stone[1],[-70,90],[-72,112],[-89,143],[-75,188],[-46,236]],6.05);
 road([[-15,92],[-16,118],[3,139],[-8,177],[-30,189],[-75,188],[-138,182],[-194,145]],4.6);
 road([[34,115],[36,132],[49,165],[80,189],[96,242]],4.9);
 road([[-119,85],[-111,106],[-109,143],[-125,167],[-159,206]],4.8);
 road([[-214,14],[-191,37],[-168,60],[-132,64],[-101,70],[-70,90]],3.55);
 road([[-174,114],[-135,103],[-111,106],[-72,112]],3.75);
 road([[-168,60],[-172,118],[-194,145],[-226,183]],4.3);
 // East hillside.
 road([[186,-195],[163,-127],[109,-72],steel[1],[75,-23],[83,21],[99,45],[148,82],[187,85],[243,64]],5.4);
 road([[109,-72],[126,-54],[121,-21],[113,7],[129,41],[170,53],[201,41],[258,15]],5);
 road([[75,-23],[96,-21],[121,-21],[163,-39],[180,-91]],3.8);
 road([[99,45],[113,7],[142,-7],[194,7]],4.3);
 const avenues=[...roads,...links],axes=shores.map(p=>path(p));
 const plots=[
   ...[[0,0],[13,0],[0,-13],[-12,0],[13,-13],[-12,-13],[0,-30],[-12,-30]].map(([x,y])=>[...local(x,y),.31]),
   [21.6,-24,.04],[15,-67,-.13],[-48,-29,.35],[-44,-42,.14],
   [-77,-34,.04],[-90,-34,.04],[-114,-37,.13],[-131,-40,.23],
   [-103,-70,.02],[-116,-72,.06],[-104,-57,.07],[-117,-59,.07],
   [-140,50,.26],[-124,54,.26],[-93,64,.32],[-80,70,.32],
   [-123,75,.15],[-141,73,.08],[-102,96,.15],[-88,97,.14],
   [-57,84,.7],[-45,96,.61],[-27,110,.2],[-5,108,.29],
   [87,-32,.02],[102,-31,.04],[90,-10,.1],[104,-9,.12]
 ];
 function sites(){
  return plots.map(([u,v,a])=>{
   const [x,y]=world(u,v);
   return {x,y,a:a-yaw,u,v,d:hypot(u,v)}
  })
 }
 const civic=[['pavilion',-35,-.3,.44,8.9],['stadium',-26,-73,-.21,22],['school',-137,126,.08,22],['port',35,99,.14,25]];
 // Skip streets beyond the current closest edge during seeded infill.
 const extent=avenues.map(({ps,w})=>{
  const us=ps.map(p=>p[0]),vs=ps.map(p=>p[1]);
  return {ps,l:min(...us)-w/2,r:max(...us)+w/2,t:min(...vs)-w/2,b:max(...vs)+w/2,d:w/2}
 });
 function distanceToWay(x,y){
  let best=Infinity;
  for(const a of extent){
   if(x<a.l-best||x>a.r+best||y<a.t-best||y>a.b+best)continue;
   best=min(best,closest(x,y,a.ps)-a.d)
  }
  return best
 }
 const dry=(x,y,r)=>polys.some(p=>inPoly(x,y,p))&&shores.every(p=>closest(x,y,p)>r);
 const planTrees=['3f9153','64ad48','82bc43','98c64b','38895e','66a847','bed14a'];
 const leafPal=['2c704b','428853','709b3c','96bc42','317554','89a446'];
 function canopy(m,i,r,detail){
  const c=planTrees[i%planTrees.length];
  m.disk(.27*r,.38*r,.036,r*1.28,r*.85,'7fa853',6);
  if(detail){
   m.box(0,0,.04,r*.21,r*.19,r*1.35,'986036');
   m.leaf(-.36*r,.21*r,r*.69,r*.76,r*1.35,planTrees[(i+3)%7],5);
   m.leaf(.44*r,-.27*r,r*.88,r*.78,r*1.32,planTrees[(i+1)%7],5);
  }
  m.leaf(0,0,r*(detail?.76:.08),r,r*(detail?1.72:2.37),c,detail?6:4)
 }
 function hill(m,i,r,h){
  let top=[],bottom=[],mid=[];
  const n=7;
  for(let j=0;j<n;j++){
   const a=j*PI*2/n,p=r*(.83+.22*sin(i+j*13.7)),x=cos(a)*p,y=sin(a)*p;
   bottom.push([x,y,-.16]);mid.push([x*.59+r*.062,y*.64,h*(.49+.1*cos(i+j*7))]);
   top.push([x*.18+r*.07,y*.24,h*(.89+.09*sin(3*j+i))])
  }
  for(let j=0;j<n;j++){
   const t=(j+1)%n,b=.91+.16*sin(j*PI*2/n);
   m.f(leafPal[i%6],b,bottom[j],bottom[t],mid[t],mid[j]);
   m.f(planTrees[(i+1)%6],b,mid[j],mid[t],top[t],top[j]);
   m.f(planTrees[(i+3)%6],1.02,top[j],top[t],[r*.07,0,h])
  }
 }
 function garden(m,i){
  m.box(0,0,.017,10.45,10.48,.05,'ecd8ac');
  m.box(0,0,.068,9.82,9.85,0,i%3?'93c86b':'a5ce65');
  m.stripe(-4,-4,4,4,.078,.86,'fff1bf');
  m.stripe(0,0,-2,4.93,.078,.75,'fff1bf');
  m.disk(0,0,.081,1.67,1.67,'f6edbe',9);
  m.disk(0,0,.088,1.21,1.21,i%2?'49b29a':'ec9c56',9);
  for(let j of [-1,1]){
   m.leaf(j*2.7,-j*2.6,.08,1.74,4.38,planTrees[(i+j+3)%7],6);
   m.leaf(j*3.61,j*1.04,.08,.83,1.74,'77b439',5)
  }
 }
 const join=parts=>{
  const data=new Float32Array(parts.reduce((a,b)=>a+b.length,0));let i=0;
  for(let p of parts){data.set(p,i);i+=p.length}return data
 };
 // Infill is seeded once per save. Reject a footprint before adding it to the
 // survey. Income, house tiers and purchasable lots never depend on this RNG.
 let prior=-1,items=[],trees=[];
 function plan(seed){
  if(seed===prior)return;
  prior=seed;items=[];trees=[];
  let rand=seed|0;
  const rnd=()=>((rand=(Math.imul(1664525,rand)+1013904223)|0)>>>0)/4294967296;
  const reserved=[...plots.map(([x,y,a])=>[x,y,a,5.25,5.25]),
   [-35,-.3,.44,8.3,7.5],[-26,-73,-.21,20.65,14.5],[-137,126,.08,19.4,13.3],[35,99,.14,25.4,8.7],[-50,-36,.12,0,0]];
  function free(x,y,r){
   for(const [u,v,a,w,d] of reserved){
    if(abs(x-u)>w+d+r||abs(y-v)>w+d+r)continue;
    const X=abs((x-u)*cos(a)+(y-v)*sin(a))-w,Y=abs((y-v)*cos(a)-(x-u)*sin(a))-d;
    if(max(0,X)**2+max(0,Y)**2<r*r)return false
   }
   return true
  }
  function row(x,y,a,n,k=1){
   for(let j=0;j<n;j++){
    const [u,v]=move(x,y,a,j*4.45*k,0);
    if(free(u,v,2.14*k)&&distanceToWay(u,v)>3.38*k&&dry(u,v,4.3*k)){
     reserved.push([u,v,a,2.16*k,3.55*k]);
     items.push(['shop',u,v,k,a,round(rnd()*600)])
    }
   }
  }
  row(...local(21.4,-16),PI/2+.25,6,.94);
  row(35,-26,1.51,10,.76);row(39,6,1.33,6,.77);
  row(-30,-17,-1.98,5,.88);row(-15,-45,-.11,6,.8);
  row(9,-41,-.38,7,.87);row(-56,-11,.40,4,.87);
  row(24,-60,1.25,6,.96);row(9,-83,-.12,6,.88);
  row(-161,-45,.39,6,.93);row(-51,108,.6,6,.8);
  row(-35,119,.67,6,.95);row(12,121,.26,5,.89);
  row(86,12,1.17,5,.83);
  for(const [j,r] of roads.entries())for(const side of [1,-1]){
   for(let s=rnd()*12+2;s<r.l-3;s+=9.5+rnd()*2.5){
    const [x,y,d]=r.at(s,side*(r.w/2+6.2));
    if(x< -236||x>186||y< -150||y>205)continue;
    const tower=y< -24&&x< -52&&x> -168&&y> -117;
    const z=tower?.8+rnd()*.35:.78+rnd()*.32,radius=(tower?5.44:5.15)*z;
    if(!free(x,y,radius)||distanceToWay(x,y)<radius||!dry(x,y,radius+1.5))continue;
    reserved.push([x,y,d,4.10*z,3.95*z]);
    items.push([tower?'tower':'villa',x,y,z,d+(side>0?PI:0),round(rnd()*300)])
   }
  }
  // Wooded hills enclose the river basin, interrupted by green valleys.
  const mountains=[];
  for(let i=0;i<880;i++){
   let a=rnd()*PI*2,l=104+260*sqrt(rnd()),x=-36+cos(a)*l*1.21,y=24+sin(a)*l;
   if(((x+40)/165)**2+((y-21)/129)**2<1||!free(x,y,8))continue;
   const r=min(6+rnd()*19,distanceToWay(x,y)-3);
   if(r<6||!dry(x,y,r+2)||!free(x,y,.83*r))continue;
   if(mountains.some(([a,b,w])=>hypot(x-a,y-b)<(r+w)*.54))continue;
   mountains.push([x,y,r]);items.push(['hill',x,y,r,rnd()*6,round(rnd()*500),r*(.55+rnd()*.82)])
  }
  function green(x,y,r){
   if(!free(x,y,r*.73))return;
   trees.push([x,y,r,floor(rnd()*987)])
  }
  for(const r of roads)for(const side of [-1,1])for(let s=1.3;s<r.l;s+=4.9+rnd()*2.9){
   const [x,y]=r.at(s,side*(r.w*.5+1.78)),size=.85+rnd()*.86;
   if(distanceToWay(x,y)>.9&&dry(x,y,1.2))green(x,y,size)
  }
  for(let i=0;i<5200;i++){
   const x=rnd()*592-337,y=rnd()*525-240;
   let r=1.1+2.14*rnd();
   if(!free(x,y,r*.81)||distanceToWay(x,y)<r*.62+1||!dry(x,y,r+1.8))continue;
   green(x,y,r);
   if(i%3===0)green(x+1.7,y+1.2,r*.7)
  }
  for(let [j,r] of axes.entries())for(let s=5;s<r.l;s+=4.8+rnd()*1.6){
   const [x,y]=r.at(s,j===1?2.18:-2.18);
   if(abs(x)>320||abs(y)>270||distanceToWay(x,y)<2.1)continue;
   green(x,y,1+rnd()*.84)
  }
 }
 // Ground, roads, bridges and architecture are separately exportable meshes.
 function layers(seed,box){
  plan(seed);
  const {u=0,v=0,w=64,h=65,k=4,quality=false}=box;
  const inside=(x,y,r=0)=>abs(x-u)<w+r&&abs(y-v)<h+r;
  const visible=(p,q)=>inside((p[0]+q[0])/2,(p[1]+q[1])/2,3+gap(p,q)/2);
  const close=(x,y,r=0)=>quality||k>7&&inside(x,y,r);
  let m,parts={};
  function begin(){m=new Mini.Mesh();place(m,0,0)}
  function end(name){if(m.data.length)parts[name]=m.seal()}
  begin();
  m.box(0,0,-1.4,1500,1500,0,'2da6ae');
  for(let i=0;i<polys.length;i++)land(m,polys[i],['a7cc64','b9d471','add26c'][i]);
  end('东江与西枝江');
  begin();
  for(let [i,ps] of shores.entries()){
   const side=i===1?1:-1;
   strip(m,ps,0,side*3.02,.026,'efdcaa',visible);
   strip(m,ps,0,side*.29,.043,'fff3cb',visible);
   strip(m,ps,0,-side*1.25,-1.37,'6bc5ad',visible);
   for(let j=1;j<ps.length;j++){
    const a=ps[j-1],b=ps[j];if(!visible(a,b))continue;
    m.f('ac835f',.94,[...a,-1.49],[...b,-1.49],[...b,.042],[...a,.042]);
    m.f('f7d698',1,[...a,-.31],[...b,-.31],[...b,.042],[...a,.042])
   }
  }
  for(let [i,r] of axes.entries())for(let j=1;j<r.l;j+=3.4){
   const [x,y,a]=r.at(j,i===1?.18:-.18);
   if(!inside(x,y,2)||distanceToWay(x,y)<1.4||(!quality&&k<4))continue;
   place(m,x,y,.04,1,a);
   m.box(0,0,0,.24,.24,.82,'ffdfad');
   m.box(0,0,.77,3.45,.14,.1,'915034')
  }
  end('滨水步道');
  begin();
  for(const [j,r] of roads.entries()){
   place(m,0,0);
   const w=r.w*.5,ps=r.ps;
   strip(m,ps,-w-.91,w+.91,.06,'f6e2b1',visible);
   strip(m,ps,-w,w,.107,w<1.8?'e8c28d':'e79577',visible);
   for(const side of [-1,1])strip(m,ps,w*side,(w+.13)*side,.108,'ffe5b9',visible);
   if(w<=1.8)continue;
   for(let s=.5;s<r.l;s+=3.55){
    const [x,y,a]=r.at(s);
    if(!inside(x,y,2))continue;
    place(m,x,y,.117,1,a);
    m.box(0,0,0,1.56,.14,0,'fff3ca');
   }
  }
  for(let [i,p] of avenues.entries())for(let j=1;j<p.ps.length;j++){
   let [ax,ay]=p.ps[j-1],[bx,by]=p.ps[j];
   if(!visible([ax,ay],[bx,by]))continue;
   let A=bx-ax,B=by-ay;
   for(let q of roads.slice(0,i))for(let n=1;n<q.ps.length;n++){
    let [cx,cy]=q.ps[n-1],[dx,dy]=q.ps[n],U=dx-cx,V=dy-cy,D=A*V-B*U;
    if(abs(D)<.0001)continue;
    const t=((cx-ax)*V-(cy-ay)*U)/D,f=((cx-ax)*B-(cy-ay)*A)/D;
    if(t<0||t>=1||f<0||f>=1)continue;
    const x=ax+A*t,y=ay+B*t;
    place(m,x,y,.12);
    m.disk(0,0,0,max(p.w,q.w)*.55,max(p.w,q.w)*.55,'dd9375',9);
    for(let [a,d,b] of [[atan2(B,A),p,q],[atan2(V,U),q,p]]){
     if(d.w<4)continue;
     place(m,x,y,.123,1,a);
     for(let sign of [-1,1]){
      if(d===p&&sign<0&&j===1&&t<.22||d===q&&sign<0&&n===1&&f<.22)continue;
      for(let s=-2;s<=2;s++)m.box(sign*(b.w*.56+.93),s*d.w*.167,0,1.14,d.w*.085,0,'ffedcc')
     }
    }
   }
  }
  end('城市路网');
  for(const b of links){
   const [x,y,d]=b.at(b.l*.5);
   if(!inside(x,y,b.l*.5+7))continue;
   begin();place(m,x,y,0,1,d-PI/2);RiverBridges.build(m,b.kind,b.l,b.w,close(x,y,b.l*.45));
   end({cable:'东江斜拉桥',steel:'西枝江钢拱桥',stone:'水东街石桥'}[b.kind])
  }
  for(let [i,[name,x,y,a,r]] of civic.entries())if(inside(x,y,r+4)){
   begin();place(m,x,y,0,1,a);RiverCivic[name](m,close(x,y,r));
   end(['合江楼','江北体育场','南岸学校','东江货运码头'][i])
  }
  for(const kind of ['shop','villa','tower','hill']){
   begin();
   for(let [name,x,y,z,a,i,height] of items)if(kind===name&&inside(x,y,name==='hill'?z+height:name==='tower'?28:10)){
    if(box.edge&&!box.edge(x,y,kind==='hill'?z:kind==='shop'?4.5:6.2*z))continue;
    place(m,x,y,0,kind==='hill'?1:z,a);
    if(kind==='hill')hill(m,i,z,height);
    else{
     m.box(0,0,.01,kind==='shop'?4.43:8.72,kind==='shop'?7.43:8.65,.018,'edcf98');
     RiverHomes[name](m,i,close(x,y))
    }
   }
   end({shop:'水东街骑楼',tower:'江北新城',villa:'南岸与东岸民居',hill:'丘陵'}[kind])
  }
  begin();
  for(let [x,y,r,i] of trees)if(inside(x,y,r*2.8)){
   if(box.edge&&!box.edge(x,y,r))continue;
   place(m,x,y,0,1,i*1.42);
   canopy(m,i,r,close(x,y)&&!box.plainTrees)
  }
  end('行道树与林地');
  return parts
 }
 function district(seed,x,y,r){
  const b={u:x*C-y*S,v:x*S+y*C,w:r,h:r,k:2};
  return join(Object.values(layers(seed,b)))
 }
 // Older buildings and pocket parks occupy the next lots until purchase.
 function plot(m,i){
  const [x,y,a]=plots[i];
  place(m,x,y,0,1,a);
  if(i<9&&i!==2&&i!==7){
   m.box(0,0,.018,10.48,10.48,.07,'f1d59e');
   m.box(0,-.96,.1,9.91,8.14,.02,'b3d572');
   for(let side of [-1,1]){
    const [u,v]=move(x,y,a,2*side,-.85);
    place(m,u,v,.13,.89,a);RiverHomes.shop(m,i*23+side,true);
    place(m,...move(x,y,a,4.03*side,3.18),.09,1,side);
    canopy(m,i+side+2,.98,true)
   }
  }else if(i>8&&i%3){
   m.box(0,0,.018,10.48,10.48,.07,'ebd2a5');
   place(m,x,y,.1,1,a);RiverHomes.villa(m,i,false);
   place(m,...move(x,y,a,3.9,3.9),.1,1,i);
   canopy(m,i,1.2,false)
  }else garden(m,i)
 }
 const routes=roads.map((r,i)=>i===3?{...path([...r.ps].reverse().concat(cable.slice(1),roads[14].ps.slice(1))),w:6.2}:
  i===6?{...path([...r.ps].reverse().concat(stone.slice(1),roads[15].ps.slice(1))),w:5.35}:r);
 routes.push({...path([...roads[2].ps.slice(0,25),...steel,...roads[22].ps.slice(13)]),w:5.5});
 const river=path(curve([[-274,-39],[-216,-34],[-175,-12],[-126,3],[-81,14],[-50,33],[-18,47],[22,56],[62,68],[116,105],[167,122],[249,104]]));
 const channel=path(curve([[59,64],[57,33],[51,-17],[54,-52],[87,-74],[127,-98],[141,-124]]));
 function boat(m,x,y,a,t,i){
  const start=m.data.length,k=i%3===1?.86:1.33;
  place(m,x,y,-1.35+.035*sin(t*1.8+i),k,a);
  const paint=i%2?'c45b32':'196679';
  for(let j of [-1,1]){
   const p=[-2.8,j*.89,.76],q=[1.82,j*.85,.76],r=[3.14,0,.76];
   m.f(paint,j>0?1:.78,[-2.55,j*.72,0],[1.47,j*.76,0],q,p);
   m.f(paint,1,[1.47,j*.76,0],[2.65,0,0],r,q);
   m.f('f6cb93',1,[-2.8,0,.76],p,q,r);
   m.stripe(-2.2,j*.72,-6.24,j*(1.44+.17*sin(t*2)),.06,.18,'b5f3db');
   m.stripe(-4.08,j*1.35,-8.17,j*1.91,.06,.11,'8bdfcf')
  }
  m.box(-.26,0,.76,3.66,1.41,.86,'295e6d');
  for(let j=0;j<5;j++)m.box(-2.02+j*.87,0,.77,.095,1.46,.94,'f1cc8a');
  m.box(-.24,0,1.64,4.17,1.79,.17,i%3?'ffe7ae':'b74824');
  m.box(1.47,0,1.8,.07,.09,.71,'7c553e');
  m.f('db4628',1,[1.47,.01,2.5],[1.47,.01,2.11],[.9,.04,2.3])
  // Lower the canopy beneath the bridge soffit without moving the waterline.
  const near=min(...links.map(b=>closest(x,y,b.ps)-b.w*.5));
  if(near<8){
   const scale=max(.24,min(1,.24+.164*(near-3.35)));
   for(let j=start+2;j<m.data.length;j+=6)m.data[j]=-1.35+(m.data[j]+1.35)*scale
  }
 }
 function traffic(t,box,body,cars,high=false){
  const {u=0,v=0,w=75,h=77,k=5}=box||{},m=new Mini.Mesh();
  const inside=(x,y)=>abs(x-u)<w+10&&abs(y-v)<h+12;
  const colors=['e55832','ffca43','fff5cd','459d9d','ef7350','fff7e4','3d889f'];
  for(let [i,r] of routes.entries()){
   if(r.w<4||i===14||i===15||i===2||i===22)continue;
   const count=max(1,round(r.l/(i===0?31:54)));
   for(let j=0;j<count;j++)for(let s of [-1,1]){
    const z=((i*.715+j/count+s*(7+i%4*.39)*t/r.l+1e3)%1)*r.l;
    const [x,y,a]=r.at(z,s*r.w*.22);if(!inside(x,y))continue;
    const heading=a+(s<0?PI:0);
    place(m,x,y,.13,.93,heading);
    const [wx,wy]=world(x,y);cars?.push({x:wx,y:wy,u:cos(heading-yaw),v:sin(heading-yaw)});
    body(m,colors[(i*37+j+2*s+9)%colors.length],0,!high&&k<7)
   }
  }
  for(let [i,r] of [river,channel].entries())for(let j=0;j<(i?3:10);j++){
   const s=j%2?1:-1;
   const [x,y,a]=r.at(((j/(i?3:10)+s*(2.09+.28*i)*t/r.l+104.047)%1)*r.l,s*(i?1.5:5));
   if(inside(x,y))boat(m,x,y,a+(s<0?PI:0),t,j)
  }
  return m.seal()
 }
 const lights=[[-35,-.3,8,5],[-32,4,4,3],[-38,3,4,3],[4,13,1.9,2],[20,19,2,3]];
 for(let b of links)for(let i of [.2,.5,.8])for(let sign of [-1,1]){
  let [x,y]=b.at(b.l*i,sign*(b.w/2+.7));
  lights.push([x,y,1.69,2.24])
 }
 return {sites,layers,district,plot,traffic,join,world,place,curve,path,strip,move,closest,hill,lights:lights.map(([x,y,z,r])=>[...world(x,y),z,r])}
})();
