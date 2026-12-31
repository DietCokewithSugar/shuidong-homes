const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const source=name=>readFileSync('src/'+name+'.js','utf8');
const Motor=Function('document',source('model')+'\n;'+source('motor')+'\n;return Motor')({
 createElement:()=>({addEventListener(){}})
});
test('120 款车同源生成展厅与街道模型，三角形有效，旋转一周均在展框内',()=>{
 const unique=new Set();
 for(let id=0;id<120;id++){
  const shape=Motor.build(id),lod=Motor.build(id,true),[zoom,mid]=Motor.viewFor(id);
  assert.ok(shape.length>lod.length&&lod.length>0);
  for(const mesh of [shape,lod]){
   assert.equal(mesh.length%18,0);
   assert.ok(mesh.every(Number.isFinite))
  }
  unique.add(Buffer.from(shape.buffer).toString('base64'));
  for(let i=0;i<shape.length;i+=6){
   const r=Math.hypot(shape[i],shape[i+1]),z=shape[i+2]-mid;
   assert.ok(r*zoom<408);
   assert.ok((r*Math.sin(.313)+Math.abs(z)*Math.cos(.313))*zoom<224.5)
  }
 }
 assert.equal(unique.size,120);
 assert.equal(new Set(Array.from({length:120},(_,id)=>Motor.kind(id))).size,20);
 for(let id=0;id<120;id++){
  const drive=Motor.arrival(id),mesh=drive(id%6,{x:1,y:2,a:.546},.13);
  assert.ok(mesh.length>0&&mesh.every(Number.isFinite))
 }
 for(const id of [null,-1,120,3.9,'2'])assert.equal(Motor.art(id),'')
});
test('六城入位持续移动，静止后不重建坐标，金色尾迹收束',()=>{
 const drive=Motor.arrival(17);
 for(let city=0;city<6;city++){
  const site={x:0,y:0,a:[-.37,-1.16,-.68,-.21,-1.325,0][city]};
  const first=drive(city,site,0).slice(),mid=drive(city,site,.9).slice(),end=drive(city,site,2);
  assert.ok(first.every(Number.isFinite)&&mid.every(Number.isFinite)&&end.every(Number.isFinite));
  assert.notDeepEqual(first,mid);
  assert.notDeepEqual(mid,end);
  assert.equal(first.length-end.length,city===5?0:36);
  assert.equal(drive(city,site,12),end)
 }
});
test('提车动画使用两块透明画布，转向和换车不导出 PNG',()=>{
 const doc={createElement:()=>({
  addEventListener(){},
  getContext(){return {canvas:this,
   createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
   putImageData:img=>{this.data=img.data}
  }}
 })};
 const M=Function('document',source('model')+'\n;'+source('motor')+'\n;return Motor')(doc);
 const a=M.frame(118),b=M.frame(114,0,true);
 for(const c of [a,b]){
  assert.equal(c.width,c===a?300:600);
  assert.equal(c.height,c===a?165:330);
  assert.equal(c.data[3],0);
  assert.ok(c.data.some(v=>v>0))
 }
 const snap=a.data.slice();
 assert.equal(M.frame(118,1),a);assert.notDeepEqual(a.data,snap);
 assert.equal(M.frame(48,.3,true),b);
 assert.equal(M.frame(120),null)
});
