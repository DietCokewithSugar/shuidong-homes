const test=require('node:test'),a=require('node:assert/strict'),{readFileSync}=require('node:fs');
const source=n=>readFileSync('src/'+n+'.js','utf8');
function node(){
 return {style:{},events:{},children:[],setAttribute(){},
  addEventListener(type,f){this.events[type]=f},
  append(...parts){this.children.push(...parts)},
  replaceChildren(...parts){this.children=parts},
  getContext(type){
   if(type==='webgl')return null;
   return {canvas:this,createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),
    createRadialGradient(){return {addColorStop(){}}},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},ellipse(){},fill(){},
    putImageData:frame=>{this.pixels=frame.data.slice()},drawImage(){},
    clearRect(){},setTransform(){},fillRect(){},save(){},restore(){},scale(){},fillText(){}}
  }}
}
function kit(ratio=1,animated=false){
 const doc={createElement:node,addEventListener(){},hidden:false};
 const win={devicePixelRatio:ratio,addEventListener(){},matchMedia:()=>({matches:!animated})};
 return Function('setTimeout','document','window','token','cancelAnimationFrame','devicePixelRatio',
  ['model','venues','resorts','atlas','frontage','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis','pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions','site-work','walk-clock','quay','sunlight', 'avenue','walk-view'].map(source).join('\n')+
  '\nreturn {Mini,Avenue,Quay,WalkClock,walkView,Regions}')(()=>0,doc,win,()=>'',()=>{},ratio)
}
const homes=n=>[n,...Array(9).fill(0)];
test('拍照自动对准取景点，关闭后停止绘制',()=>{
 const {walkView,WalkClock,Mini}=kit(),parts={},views=[];
 const root=Object.assign(node(),{clientWidth:390,clientHeight:844,querySelector:s=>parts[s]??=node()});
 const v=walkView(root,()=>true),paint=Mini.paint;
 Mini.paint=(canvas,mesh,view)=>{views.push(view);paint(canvas,mesh,view)};
 for(const subject of [1,6]){
  const p=WalkClock.places[subject],e=WalkClock.sky(WalkClock.next(subject,0));
  v.sync({homes:5,total:0,level:0,e,subject});
  const {yaw,pitch,scale,dx,dy}=views.at(-1),{sin,cos}=Math;
  a.ok(Math.abs(dx+(p.x*cos(yaw)-p.y*sin(yaw))*scale)<.01);
  const z=p.z-(subject===6?3.9:.31);
  a.ok(Math.abs(dy+((p.x*sin(yaw)+p.y*cos(yaw))*sin(pitch)-z*cos(pitch))*scale+40)<.01);
  v.release();v.draw(1,true)
 }
 a.equal(views.length,2)
});
test('夜景移动镜头复用静态调色、图像及两块深度内存，遮挡重建不含上一帧',()=>{
 const {Mini,Avenue,WalkClock}=kit(2,true);
 const root=Object.assign(node(),{clientWidth:390,clientHeight:450});
 const night=WalkClock.sky(3);WalkClock.sky=()=>night;
 const layers=[],grades=[],shadows=[],render=Mini.dynamicLayer;
 Mini.dynamicLayer=(c,d,v,mask)=>{
  const fn=render(c,d,v,mask);
  if(c.canvas===root.children[0].children[1]){
   grades.push(d);layers.push([mask.frame,mask.depth,mask.base])
  }else shadows.push(mask.base);
  return fn
 };
 Avenue.init(root);
 Avenue.update({city:0,counts:homes(36),rates:homes(36),quiet:false});
 for(let i=0;i<3;i++)Avenue.adjust(25);
 a.equal(grades.length,4);a.equal(new Set(grades).size,1);
 for(let i=0;i<3;i++)a.equal(new Set(layers.map(row=>row[i])).size,1);
 a.equal(shadows.length,4);a.equal(new Set(shadows).size,1);
 a.ok(shadows[0].some(Number.isFinite));
 const frame=root.children[0].children[0].pixels;
 let sum=0,lit=0;
 for(let i=0;i<frame.length;i+=4){
  sum+=frame[i];if(frame[i]>204&&frame[i+1]>140&&frame[i+2]<149)lit++
 }
 a.ok(sum*4/frame.length>10&&sum*4/frame.length<135);
 a.ok(lit>0);
 const ctx=Object.assign(node(),{width:40,height:40}).getContext('2d');
 const temp={},view={yaw:0,pitch:.72,scale:6,mid:0,dx:0,dy:0};
 const m=new Mini.Mesh();m.box(0,0,0,4,4,2,'dfc964');
 render(ctx,m.seal(),view,temp);
 a.ok(temp.base.some(Number.isFinite));
 render(ctx,new Float32Array(0),view,temp);
 a.ok(temp.base.every(d=>d===-Infinity))
});
test('六套后拉近可恢复前景房屋细节并再次降级，代表房型和点选不变',()=>{
 const {Mini,Avenue}=kit(),root=Object.assign(node(),{clientWidth:390,clientHeight:450});
 const paint=Mini.paint;let triangles,view;
 Mini.paint=(c,mesh,v)=>{triangles=mesh.length/18;view=v;paint(c,mesh,v)};
 Avenue.init(root);
 const build=(n,lv=0)=>Avenue.update({city:0,counts:homes(n),rates:homes(n),levels:homes(lv),quiet:true});
 const first=()=>Avenue.pick(195+view.dx,225+view.dy);
 build(5);const near=first().mesh.length/18;a.ok(near<2200);
 build(6);const far=first().mesh.length/18;a.ok(far<=700&&far<near);
 Avenue.adjust(200);
 a.equal(first().mesh.length/18,near);a.equal(first().slot,0);
 Avenue.adjust(0);a.equal(first().mesh.length/18,far);
 build(36,5);Avenue.adjust(200);
 a.ok(first().mesh.length/18<=2200);a.ok(triangles<50000)
});
test('手机地图先显示地基，前五套房的可点中心保持在钱包和目标条之间',()=>{
 for(const [w,h] of [[320,295],[390,474]]){
  const {Avenue,Mini,Regions}=kit();
  const root=Object.assign(node(),{clientWidth:w,clientHeight:h,ownerDocument:{getElementById:()=>({offsetLeft:0})}});
  const paint=Mini.paint;let view;
  Mini.paint=(c,d,v)=>{paint(c,d,v);view=v};
  Avenue.init(root);
  for(let n=0;n<=5;n++){
   Avenue.update({city:0,counts:homes(n),rates:homes(n),quiet:true});
   const {scale,yaw,pitch,dx,dy}=view;
   for(let i=0;i<Math.max(n,1);i++){
    const {x,y}=Regions.sites(0)[i],u=w*.5+dx+scale*(x*Math.cos(yaw)-y*Math.sin(yaw)),
     v=h*.5+dy+scale*(x*Math.sin(yaw)+y*Math.cos(yaw))*Math.sin(pitch);
    a.ok(u>26&&u<w-26&&v>80&&v<h-74,[w,h,n,i,u,v].join('/'));
    a.equal(Avenue.pick(u,v)?.slot,i)
   }
  }
 }
});

test('惠州黄昏保留道路、绿地与河水原色，夜晚只亮窗，不亮屋顶',()=>{
 const {Quay,WalkClock}=kit();
 const data=new Float32Array([0,0,0,230,158,125, 1,1,0,186,217,116, 0,-14,-1.4,77,190,177,
   2,2,4.25,228,188,126, 3,2,2.2,78,123,142]);
 const apply=slot=>Quay.grade(data.slice(),WalkClock.sky(slot),true);
 const dusk=apply(2),night=apply(3);
 for(let i=3;i<18;i+=6)for(let j=i;j<i+3;j++)a.ok(Math.abs(dusk[j]-data[j])<22);
 a.ok(dusk[10]>dusk[9]&&dusk[16]>dusk[15]&&dusk[21]>data[21]);
 a.ok(night[21]<140&&night[27]>240&&night[28]>190);
 for(let slot=0;slot<12;slot++){
  const out=apply(slot);
  for(let i=0;i<out.length;i++)a.ok(i%6<3?out[i]===data[i]:out[i]>=0&&out[i]<=255)
 }
});
