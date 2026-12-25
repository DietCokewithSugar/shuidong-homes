const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{createHash}=require('node:crypto');
const source=name=>readFileSync('src/'+name+'.js','utf8');
const fingerprint=bytes=>createHash('sha256').update(bytes).digest('hex');

// Exercise Mini's real software renderer. The canvas only supplies image storage.
function element(){
 return {
  style:{},children:[],setAttribute(){},addEventListener(){},
  append(...nodes){this.children.push(...nodes)},
  replaceChildren(...nodes){this.children=nodes},
  getContext(type){
   if(type==='webgl')return null;
   return {canvas:this,
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:frame=>{this.pixels=frame.data.slice()}
   }
  }
 }
}
function kit(){
 const doc={createElement:element,addEventListener(){},hidden:false};
 const win={devicePixelRatio:1,addEventListener(){}};
 return Function('document','window','token','cancelAnimationFrame',
  ['model','atlas','avenue'].map(source).join('\n')+'\nreturn {Mini,Atlas,Avenue}'
 )(doc,win,()=>'',()=>{})
}

test('六城十种房屋共用的近景与远景网格保持几何、配色和高度，地块底部不穿地',()=>{
 const {Mini,Atlas}=kit();
 const sum=createHash('sha256');
 for(let c=0;c<6;c++)for(let t=0;t<10;t++)for(const lod of [false,true]){
  const m=new Mini.Mesh();
  const height=Atlas.build(m,t,c,lod);
  const a=m.seal(),n=a.length/18;
  assert.ok(height>0&&height<24);
  assert.ok(Number.isInteger(n)&&n>0&&n<=(lod?700:2200),[c,t,lod,n].join('/'));
  assert.ok(a.every(Number.isFinite));
  for(let i=2;i<a.length;i+=6)assert.ok(a[i]>=-1e-6);
  sum.update(new Float32Array([height,n])).update(a)
 }
 assert.equal(sum.digest('hex'),'e80689cc4cd48d060c7506c71561f2d278a44dfa87d0bbeb52377a6e644b543f')
});

test('图鉴透明缩略图与中介肖像保留画面，重复调用复用贴图',()=>{
 const {Atlas}=kit(),sum=createHash('sha256');
 function capture(get,side){
  const c=get();
  assert.equal(c,get());assert.equal(c.width,side);assert.equal(c.height,side);
  assert.equal(c.pixels[3],0);
  let covered=0;for(let i=3;i<c.pixels.length;i+=4)if(c.pixels[i]===255)covered++;
  assert.ok(covered>side*side*.1);
  sum.update(c.pixels);
  return fingerprint(c.pixels)
 }
 for(let city=0;city<6;city++){
  const images=Array.from({length:10},(_,t)=>capture(()=>Atlas.house(t,city),384));
  assert.equal(new Set(images).size,10)
 }
 const people=Array.from({length:8},(_,t)=>capture(()=>Atlas.broker(t),288));
 assert.equal(new Set(people).size,8);
 assert.equal(sum.digest('hex'),'4bdabe63f731b5a7f0a0022f70e9693cd8cd7927811a169a225cf99fd1e86646')
});

test('固定视角街景在六个城市拉远至封顶，超大持仓不增加绘制量，车辆和水光保留遮挡',()=>{
 const {Avenue,Mini}=kit();
 const root=Object.assign(element(),{clientWidth:320,clientHeight:244});
 const frames=[],paint=Mini.paint;
 Mini.paint=(canvas,data,view)=>{
  paint(canvas,data,view);
  frames.push({...view,triangles:data.length/18,image:fingerprint(canvas.pixels)})
 };
 Avenue.init(root);
 const cities=new Set();
 for(let city=0;city<6;city++){
  function update(counts){
   Avenue.update({city,counts,rates:counts.slice(),quiet:true,paused:false});
   return frames.at(-1)
  }
  const early=update([1,0,0,0,0,0,0,0,0,0]);
  const full=update(Array(10).fill(4));
  assert.equal(early.yaw,full.yaw);assert.equal(early.pitch,full.pitch);
  assert.ok(early.scale>full.scale);assert.notEqual(early.image,full.image);
  assert.ok(full.triangles<50000);
  assert.equal(update(Array(10).fill(1e9)),full);
  const motion=root.children[0].children[1];
  assert.ok(motion.pixels.some((p,i)=>i%4===3&&p===255));
  assert.ok(motion.pixels.some((p,i)=>i%4===3&&p===0));
  cities.add(full.image)
 }
 assert.equal(cities.size,6)
});
