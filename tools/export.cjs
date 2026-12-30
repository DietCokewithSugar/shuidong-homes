'use strict';
// Standalone Mini.Mesh -> glTF 2.0. No package, image or network dependency.
// require('./export.cjs')({ '东江': riverMesh, '老街': streetMesh }, 'city.glb')
// node export.cjs --test       |       node export.cjs city.glb
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {cos,sin,fround,max,abs}=Math;
const yaw=.68,C=cos(yaw),S=sin(yaw),H=Math.SQRT1_2;
const MAX=65535; // glTF reserves 0xffff, so 65534 is the largest local index.
const linear=Array.from({length:256},(_,i)=>{
 const c=i/255;
 return Math.round(65535*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))
});
const pad=n=>(4-n%4)%4;
const jsonTag=0x4e4f534a,binTag=0x004e4942;
function words(...values){
 const b=Buffer.alloc(values.length*4);
 values.forEach((v,i)=>b.writeUInt32LE(v,i*4));return b
}
function compile(parts,title="惠州 · 东江两岸"){
 const doc={
  asset:{version:'2.0',generator:'Shouzujie / City'},
  extensionsUsed:['KHR_materials_unlit'],
  materials:[{
   name:'城市顶点色',doubleSided:true,
   pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1},
   extensions:{KHR_materials_unlit:{}}
  }],
  scene:0,scenes:[{name:title,nodes:[]}],
  nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[]
 };
 const chunks=[];
 let bytes=0,rx=0,ry=0,rz=0,dropped=0;
 function node(n){doc.scenes[0].nodes.push(doc.nodes.push(n)-1)}
 function stream(data,target,type,componentType,count,extra={}){
  const view={buffer:0,byteOffset:bytes,byteLength:data.length,target};
  const bufferView=doc.bufferViews.push(view)-1;
  chunks.push(data);bytes+=data.length;
  if(pad(bytes)){const n=pad(bytes);chunks.push(Buffer.alloc(n));bytes+=n}
  return doc.accessors.push({bufferView,type,componentType,count,...extra})-1
 }
 for(const [name,data] of Object.entries(parts)){
  if(!ArrayBuffer.isView(data)||Object.prototype.toString.call(data)!=='[object Float32Array]'||data.length%18)
   throw TypeError(name+' must be a triangle list of six-float vertices');
  if(!data.length)continue;
  const primitives=[],lookup=new Map(),indices=[];
  const capacity=Math.min(MAX,data.length/6);
  const xyz=Buffer.allocUnsafe(12*capacity),rgba=Buffer.allocUnsafe(8*capacity);
  let lo,hi;
  function flush(){
   const count=lookup.size;if(!count)return;
   // Keep original float positions and linear 16-bit colour. Splitting large
   // groups into primitives keeps indices 16-bit without splitting editor nodes.
   const POSITION=stream(Buffer.from(xyz.subarray(0,12*count)),34962,'VEC3',5126,count,{min:lo,max:hi});
   const COLOR_0=stream(Buffer.from(rgba.subarray(0,8*count)),34962,'VEC4',5123,count,{normalized:true});
   const ids=Buffer.allocUnsafe(indices.length*2);
   for(let i=0;i<indices.length;i++)ids.writeUInt16LE(indices[i],i*2);
   primitives.push({attributes:{POSITION,COLOR_0},indices:stream(ids,34963,'SCALAR',5123,indices.length),material:0,mode:4});
   lookup.clear();indices.length=0
  }
  function put(i,x,y,z){
   const r=Math.round(data[i+3]),g=Math.round(data[i+4]),b=Math.round(data[i+5]);
   if(!(r>=0&&r<=255&&g>=0&&g<=255&&b>=0&&b<=255))throw RangeError(name+' invalid colour at '+i);
   const key=x+','+y+','+z+','+((r<<16)|(g<<8)|b);
   let index=lookup.get(key);
   if(index===undefined){
    index=lookup.size;lookup.set(key,index);
    if(!index){lo=[x,y,z];hi=[x,y,z]}
    const p=index*12,q=index*8;
    xyz.writeFloatLE(x,p);xyz.writeFloatLE(y,p+4);xyz.writeFloatLE(z,p+8);
    rgba.writeUInt16LE(linear[r],q);rgba.writeUInt16LE(linear[g],q+2);
    rgba.writeUInt16LE(linear[b],q+4);rgba.writeUInt16LE(65535,q+6);
    if(x<lo[0])lo[0]=x;if(y<lo[1])lo[1]=y;if(z<lo[2])lo[2]=z;
    if(x>hi[0])hi[0]=x;if(y>hi[1])hi[1]=y;if(z>hi[2])hi[2]=z;
    rx=max(rx,abs(x));ry=max(ry,abs((y-z)*H));rz=max(rz,abs((y+z)*H))
   }
   indices.push(index)
  }
  for(let i=0;i<data.length;i+=18){
   // Game projection uses screen-right, elevation and depth-toward-camera.
   // This basis includes a reflection, so emit corners 0,2,1. Without a
   // NORMAL accessor glTF specifies flat face normals, even at shared vertices.
   const ax=fround(data[i]*C-data[i+1]*S),ay=data[i+2],az=fround(data[i]*S+data[i+1]*C);
   const bx=fround(data[i+6]*C-data[i+7]*S),by=data[i+8],bz=fround(data[i+6]*S+data[i+7]*C);
   const cx=fround(data[i+12]*C-data[i+13]*S),cy=data[i+14],cz=fround(data[i+12]*S+data[i+13]*C);
   const u=bx-ax,v=by-ay,w=bz-az,s=cx-ax,t=cy-ay,r=cz-az;
   if(!Number.isFinite(u+v+w+s+t+r))throw RangeError(name+' invalid position at '+i);
   if(u*t===v*s&&u*r===w*s&&v*r===w*t){dropped++;continue}
   if(lookup.size>MAX-3)flush();
   put(i,ax,ay,az);put(i+12,cx,cy,cz);put(i+6,bx,by,bz)
  }
  flush();
  if(primitives.length)node({name,mesh:doc.meshes.push({name,primitives})-1})
 }
 assert(doc.meshes.length,'No nondegenerate faces to export');
 // Camera looks down 45 degrees along the original (sin(.68), cos(.68), 1)
 // sightline. X points right on screen, Y is up, one scene unit is one metre.
 const distance=rz+max(10,rx,ry);
 doc.cameras=[{type:'orthographic',name:title+'全景',orthographic:{
  xmag:max(1,rx*1.055),ymag:max(1,ry*1.055),znear:.01,zfar:distance+rz+10
 }}];
 node({name:title+'全景',camera:0,translation:[0,distance*H,distance*H],
  rotation:[-sin(Math.PI/8),0,0,cos(Math.PI/8)]});
 doc.buffers=[{byteLength:bytes}];
 const json=Buffer.from(JSON.stringify(doc)),size=json.length+pad(json.length);
 return {dropped,glb:Buffer.concat([words(0x46546c67,2,28+size+bytes),words(size,jsonTag),json,
   Buffer.alloc(size-json.length,32),words(bytes,binTag),...chunks])}
}
// Validate what was serialized, including alignment, declared bounds, all
// vertex references and camera containment. This checks this exporter’s format.
function validate(glb){
 const u=i=>glb.readUInt32LE(i);
 assert.equal(u(0),0x46546c67);assert.equal(u(4),2);assert.equal(u(8),glb.length);
 const end=20+u(12);assert.equal(end%4,0);assert.equal(u(16),jsonTag);
 assert.equal(u(end+4),binTag);assert.equal(end+8+u(end),glb.length);
 const doc=JSON.parse(glb.toString('utf8',20,end)),bin=glb.subarray(end+8);
 assert.equal(doc.asset.version,'2.0');assert.equal(doc.buffers[0].byteLength,bin.length);
 assert.equal(doc.scenes[doc.scene].nodes.length,doc.meshes.length+1);
 assert(doc.materials[0].doubleSided&&doc.materials[0].extensions.KHR_materials_unlit);
 const camera=doc.cameras[0].orthographic,dist=doc.nodes.at(-1).translation[1]/H;
 let triangles=0,vertices=0,primitives=0,offset=0;
 function read(id,type,componentType,stride,target,count){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView];
  assert.equal(a.type,type);assert.equal(a.componentType,componentType);
  assert.equal(a.count,count);assert(count>0&&Number.isInteger(count));
  assert.equal(v.byteOffset,offset);assert.equal(v.buffer,0);
  assert.equal(v.target,target);assert.equal(v.byteLength,count*stride);
  const stop=offset+v.byteLength;assert(stop<=bin.length);
  const bytes=bin.subarray(offset,stop);offset=stop+pad(stop);
  return bytes
 }
 for(const [i,mesh] of doc.meshes.entries()){
  const node=doc.nodes[doc.scenes[doc.scene].nodes[i]];
  assert.equal(node.mesh,i);assert.equal(node.name,mesh.name);
  for(const p of mesh.primitives){
   const {POSITION,COLOR_0}=p.attributes,pos=doc.accessors[POSITION];
   const n=pos.count,m=doc.accessors[p.indices].count;
   assert(n<=MAX&&m%3===0&&p.mode===4&&p.material===0);
   assert(doc.accessors[COLOR_0].normalized);
   const xyz=read(POSITION,'VEC3',5126,12,34962,n),color=read(COLOR_0,'VEC4',5123,8,34962,n);
   const idx=read(p.indices,'SCALAR',5123,2,34963,m);
   const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
   for(let j=0;j<n;j++){
    const x=xyz.readFloatLE(12*j),y=xyz.readFloatLE(12*j+4),z=xyz.readFloatLE(12*j+8);
    assert(abs(x)<camera.xmag&&abs((y-z)*H)<camera.ymag);
    const depth=dist-(y+z)*H;
    assert(camera.znear<depth&&depth<camera.zfar);
    for(let k=0;k<3;k++){
     const v=xyz.readFloatLE(j*12+k*4)+0;
     if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v
    }
    assert.equal(color.readUInt16LE(j*8+6),65535)
   }
   assert.deepEqual(lo,pos.min);assert.deepEqual(hi,pos.max);
   for(let j=0;j<m;j+=3){
    const a=idx.readUInt16LE(j*2),b=idx.readUInt16LE(j*2+2),c=idx.readUInt16LE(j*2+4);
    assert(a<n&&b<n&&c<n&&a!==b&&a!==c&&b!==c)
   }
   triangles+=m/3;vertices+=n;primitives++
  }
 }
 assert.equal(offset,bin.length);assert.equal(doc.accessors.length,primitives*3);
 return {bytes:glb.length,groups:doc.meshes.length,primitives,triangles,vertices}
}
function exportGLB(parts,path,title){
 const {glb,dropped}=compile(parts,title),stats=validate(glb);
 fs.writeFileSync(path,glb);return {...stats,dropped}
}
module.exports=exportGLB;
module.exports.validate=validate;
if(require.main===module){
 if(process.argv[2]==='--test'){
  const tri=new Float32Array([0,0,0,255,180,45,1,0,0,255,180,45,0,1,0,255,180,45]);
  const big=new Float32Array(18*24000);
  for(let i=0;i<24000;i++){
   big.set(tri,i*18);for(let j=0;j<18;j+=6)big[i*18+j+2]=fround(i*.01)
  }
  const {glb,dropped}=compile({'东江':new Float32Array([...tri,...tri]),towers:big,empty:new Float32Array(18)});
  const stats=validate(glb);
  assert.equal(dropped,1);assert.equal(stats.groups,2);assert.equal(stats.primitives,3);
  assert.equal(stats.vertices,72003);assert.equal(stats.triangles,24002);
  const clone=Buffer.from(glb);clone.writeUInt16LE(MAX,clone.length-4);
  assert.throws(()=>validate(clone));
  assert.throws(()=>compile({x:new Float32Array(17)}));
  console.log('Self-test passed',stats)
 }else if(process.argv[2])console.log(validate(fs.readFileSync(process.argv[2])));
 else console.error('Usage: node export.cjs FILE.glb or node export.cjs --test')
}
