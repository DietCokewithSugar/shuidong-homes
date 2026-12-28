const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{createHash}=require('node:crypto');
const src=name=>readFileSync('src/'+name+'.js','utf8');
const digest=data=>createHash('sha256').update(data).digest('hex');

function kit(){
 const document={createElement:()=>({addEventListener(){},getContext(){return null}})};
 const math=Object.create(Math,{random:{value(){assert.fail('室内预览不应使用随机数')}}});
 return Function('document','window','Math',src('model')+'\n'+src('interiors')+'\nreturn Interiors')(document,{devicePixelRatio:1},math)
}

test('六城十档剖面与五阶翻新独立建模，叠加精装不超 2200 面',()=>{
 const {geometry}=kit(),variants=new Set();
 for(let c=0;c<6;c++)for(let t=0;t<10;t++)for(let lv=0;lv<=5;lv++){
  for(const fit of lv===5?[0,5]:[0]){
   const a=geometry(c,t,lv,fit),id=[c,t,lv,fit].join('/'),n=a.length/18;
   assert.ok(Number.isInteger(n)&&n>0&&n<=2200,id+' 面数 '+n);
   assert.ok(a.every(Number.isFinite),id);
   const xyz=new Float32Array(a.length/2);
   for(let i=0;i<a.length;i+=6){
    const x=a[i],y=a[i+1],z=a[i+2];
    if(Math.abs(x)>4.1||Math.abs(y)>3.2||z<0||z>4.1)assert.fail(id+' 越界 '+[x,y,z]);
    xyz[i/2]=x;xyz[i/2+1]=y;xyz[i/2+2]=z
   }
   const hash=digest(xyz);
   assert.ok(!variants.has(hash),id+' 仅改变颜色');
   variants.add(hash)
  }
 }
 assert.equal(variants.size,420);
 const fits=new Set(Array.from({length:6},(_,fit)=>digest(geometry(0,0,5,fit))));
 assert.equal(fits.size,6);
 assert.equal(digest(geometry(0,0,1,99)),digest(geometry(0,0,1,1)));
 assert.equal(digest(geometry(0,0,99,99)),digest(geometry(0,0,5,5)))
});

// Exercise Mini's software path and re-create the dialog as purchases replace its content.
function room(html){
 const key=html.match(/data-room="([^"]+)"/)[1],button={};
 const canvas={frames:0,getContext:()=>({
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:frame=>{canvas.pixels=frame.data.slice();canvas.frames++}
 })};
 return {canvas,button,dataset:{room:key},querySelector(name){return this[name]}}
}

test('两种角度都能绘制完整剖面，换角无扣款入口，重建详情保留视角',()=>{
 const {mount,html}=kit();
 const root={querySelector(){return this.view}};
 mount(root);
 const shown=new Set();
 for(let c=0;c<6;c++){
  const content=html(c,0,1,0);
  assert.doesNotMatch(content,/data-act/);
  root.view=room(content);
  const {canvas,button}=root.view;
  mount(root);mount(root);
  assert.equal(canvas.frames,1);
  for(let angle=0;angle<2;angle++){
   if(angle)button.onclick();
   const {width,height,pixels}=canvas;
   let area=0;
   for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
    const x=(i>>2)%width,y=Math.floor((i>>2)/width);
    if(!x||x===width-1||!y||y===height-1)assert.fail('剖面贴边 '+[c,angle]);
    area++
   }
   assert.ok(area>width*height*.31);
   shown.add(digest(pixels))
  }
  assert.equal(canvas.frames,2);
  root.view=room(content);mount(root);
  assert.equal(digest(root.view.canvas.pixels),digest(canvas.pixels));
  root.view=room(html(c,0,1,1));mount(root);
  assert.notEqual(digest(root.view.canvas.pixels),digest(canvas.pixels))
 }
 assert.equal(shown.size,12)
});
