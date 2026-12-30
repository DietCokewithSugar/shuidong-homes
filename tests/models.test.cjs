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
  ['model','venues','resorts','atlas','frontage','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis','pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions','site-work','walk-clock','quay','sunlight', 'avenue'].map(source).join('\n')+'\nreturn {Mini,Atlas,Avenue,Frontage,Regions,Quay,WalkClock}'
 )(doc,win,()=>'',()=>{})
}

test('六城十房型各有独立造型，五阶翻新不穿地、不越界并保持原面数上限',()=>{
 const {Mini,Atlas}=kit();
 const sum=createHash('sha256');
 for(let t=0;t<10;t++)for(const lod of [false,true]){
  const shapes=new Set();
  for(let city=0;city<6;city++){
   const stages=new Set();
   for(let level=0;level<=5;level++){
    const m=new Mini.Mesh(),height=Atlas.build(m,t,city,lod,level);
    const a=m.seal(),n=a.length/18,id=[city,t,lod,level].join('/');
    assert.ok(height>0&&height<24,id);
    assert.ok(Number.isInteger(n)&&n>0&&n<=(lod?700:2200),id+' 面数 '+n);
    assert.ok(a.every(Number.isFinite),id);
    const xyz=new Float32Array(a.length/2);
    for(let i=0;i<a.length;i+=6){
     const x=a[i],y=a[i+1],z=a[i+2];
     if(!(Math.abs(x)<=5&&Math.abs(y)<=5&&z>=0&&z<=height+.01))assert.fail(id+' 越界 '+[x,y,z]);
     xyz[i/2]=x;xyz[i/2+1]=y;xyz[i/2+2]=z
    }
    // Exclude all RGB values. A palette swap cannot satisfy this assertion.
    const shape=fingerprint(xyz);
    stages.add(shape);
    if(!level)shapes.add(shape);
    sum.update(new Float32Array([height,n])).update(a)
   }
   assert.equal(stages.size,6,'翻新 '+[city,t,lod].join('/'))
  }
  assert.equal(shapes.size,6,'城市 '+[t,lod].join('/'))
 }
 assert.equal(sum.digest('hex'),'9d5a6a1499f69bb8d2e9f856a665b596db3d9cfdc13958a408558e8f3ff2eb84')
});

test('图鉴透明底，换城与装修后更新图像，八种中介肖像保持不变',()=>{
 const {Atlas}=kit();
 const houses=createHash('sha256'),portraits=createHash('sha256');
 function capture(get,side,sum){
  const c=get();
  assert.equal(c,get());assert.equal(c.width,side);assert.equal(c.height,side);
  assert.equal(c.pixels[3],0);
  let covered=0;for(let i=3;i<c.pixels.length;i+=4)if(c.pixels[i]===255)covered++;
  assert.ok(covered>side*side*.1);
  sum.update(c.pixels);
  return fingerprint(c.pixels)
 }
 const images=new Set();
 for(let city=0;city<6;city++){
  for(let t=0;t<10;t++){
   assert.equal(Atlas.house(t,city),Atlas.house(t,city,0));
   for(const level of (t?[0,1,5]:[0,1,2,3,4,5])){
    images.add(capture(()=>Atlas.house(t,city,level),384,houses))
   }
   assert.equal(Atlas.house(t,city,5),Atlas.house(t,city,900))
  }
 }
 assert.equal(images.size,6*(6+9*3));
 const people=Array.from({length:8},(_,t)=>capture(()=>Atlas.broker(t),288,portraits));
 assert.equal(new Set(people).size,8);
 assert.equal(portraits.digest('hex'),'a302f9d1954db32ab6fca1194814511743d196e197585692ac3cb3c423b9e9f5');
 assert.equal(houses.digest('hex'),'12c71376f75a37cca00ff65db529a4d0eced1ee1375e8152f8e58a50dfb8cf55')
});

test('图鉴只保留最近使用的十二张房屋贴图',()=>{
 const {Atlas}=kit(),first=Atlas.house(0,0),second=Atlas.house(1,0);
 for(let i=2;i<12;i++)Atlas.house(i%10,Math.floor(i/10));
 assert.equal(Atlas.house(0,0),first);
 Atlas.house(0,0,1);
 assert.equal(Atlas.house(0,0),first);
 assert.notEqual(Atlas.house(1,0),second)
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

test('地图点选按可见房型定位，满城仍能找到每类代表建筑',()=>{
 const {Avenue}=kit();
 const root=Object.assign(element(),{clientWidth:390,clientHeight:450});
 Avenue.init(root);
 for(let city=0;city<6;city++){
  const update=counts=>Avenue.update({city,counts,rates:counts,quiet:true});
  update(Array(10).fill(0));assert.equal(Avenue.pick(195,225).t,0);
  for(let t=0;t<10;t++){
   update(Array.from({length:10},(_,i)=>+(i===t)));
   const pin=Avenue.pick(195,225);
   assert.equal(pin?.t,t,'city '+city+', type '+t);
   assert.equal(pin.slot,0);assert.ok(pin.mesh.length>0)
  }
  update(Array(10).fill(40));
  const visible=new Set();
  for(let y=8;y<450;y+=13)for(let x=8;x<390;x+=13){
   const hit=Avenue.pick(x,y);
   if(hit)visible.add(hit.t)
  }
  assert.equal(visible.size,10,'city '+city)
 }
});

test('首套真实施工、面板暂停、原地翻新、关闭特效终态与满城复用',()=>{
 const doc={createElement:element,addEventListener(){},hidden:false};
 const win={devicePixelRatio:1,addEventListener(){}};
 let frame=null,time=0;
 const queue=cb=>{frame=cb;return 1},cancel=()=>frame=null;
 const {Mini,Avenue,SiteWork}=Function('document','window','token','cancelAnimationFrame','requestAnimationFrame','setTimeout','clearTimeout',
  ['model','venues','resorts','atlas','frontage','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis','pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions','site-work','walk-clock','quay','sunlight', 'avenue'].map(source).join('\n')+'\nreturn {Mini,Avenue,SiteWork}'
 )(doc,win,()=>'',cancel,queue,queue,cancel);
 const root=Object.assign(element(),{clientWidth:320,clientHeight:320});
 const draws=[],jobs=[],paint=Mini.paint,work=SiteWork.mesh;
 Mini.paint=(canvas,data,view)=>{paint(canvas,data,view);draws.push(fingerprint(canvas.pixels))};
 SiteWork.mesh=(j,p)=>{
  const [mesh,beams]=work(j,p);
  jobs.push({p,j,roof:mesh.reduce((z,a,i)=>i%6===2?Math.max(z,a):z,0),beams:beams.length});
  return [mesh,beams]
 };
 const tick=steps=>{for(let i=0;i<steps;i++){time+=100;frame?.(time);frame?.(time)}};
 const update=(n,level,extra={})=>{
  const counts=Array.from({length:10},(_,i)=>i===0?n:0);
  Avenue.update({city:1,counts,rates:counts,levels:[level,...Array(9).fill(0)],...extra})
 };
 Avenue.init(root);update(0,0);const empty=draws.at(-1);
 update(1,0);tick(4);assert.ok(jobs[0].roof<.3&&jobs.at(-1).roof>1&&jobs.at(-1).beams);
 const interrupted=jobs.at(-1).p;
 update(1,0,{paused:true});tick(14);assert.equal(frame,null);
 update(1,0);assert.equal(jobs.at(-1).p,interrupted);
 tick(15);const built=draws.at(-1);assert.notEqual(empty,built);
 update(1,1);tick(4);
 assert.ok(jobs.at(-1).j.renovate&&jobs.at(-1).j.before&&jobs.at(-1).beams);
 tick(15);assert.notEqual(draws.at(-1),built);
 update(1,2,{quiet:true});const demo=jobs.length;tick(5);
 assert.equal(jobs.length,demo);assert.equal(frame,null);
 update(36,2);tick(15);const before=draws.length;
 update(37,2);tick(15);assert.equal(draws.length,before);
 assert.ok(jobs.at(-1).j.existing);
 update(38,2,{quiet:true});assert.equal(frame,null)
});

test('缩放始终使用固定角度，手动和自动镜头共享点选，切城重新取景',()=>{
 const {Mini,Avenue,Regions}=kit(),views=[],reports=[];
 const paint=Mini.paint;
 Mini.paint=(canvas,data,view)=>{views.push(view);paint(canvas,data,view)};
 const root=Object.assign(element(),{clientWidth:360,clientHeight:340});
 Avenue.init(root,null,(...a)=>reports.push(a));
 const counts=Array(10).fill(4);
 const show=city=>Avenue.update({city,counts,rates:counts,quiet:true});
 show(0);const start=views.at(-1);
 // Reproject an actual off-centre building. A fixed 22 px tap margin in
 // the road next to a building must not grow with the camera.
 const anchor=Regions.sites(0)[1];
 const b=Avenue.pick(180+start.scale*anchor.u,170+start.scale*(anchor.v*Math.sin(start.pitch)+(start.mid-1.2)*Math.cos(start.pitch)));
 assert.equal(b.slot,1);
 const {yaw,pitch,scale,mid}=start;
 const x=180+scale*(b.x*Math.cos(yaw)-b.y*Math.sin(yaw));
 const y=170+scale*((b.x*Math.sin(yaw)+b.y*Math.cos(yaw))*Math.sin(pitch)-(b.h*.41-mid)*Math.cos(pitch));
 for(const [step,factor] of [[25,1.25],[500,3],[-500,.5],[0,1]]){
  Avenue.adjust(step);
  const v=views.at(-1);
  assert.equal(v.yaw,start.yaw);assert.equal(v.pitch,start.pitch);
  assert.equal(v.scale,start.scale*factor);
  assert.equal(Avenue.pick(180+(x-180)*factor,170+(y-170)*factor).slot,b.slot);
  assert.deepEqual(reports.at(-1),[factor*100,factor===.5,factor===3])
 }
 Avenue.adjust(75);show(1);
 assert.equal(views.at(-1).scale,start.scale);
 assert.deepEqual(reports.at(-1),[100,false,false])
});

test('奖台入场使用真实几何，六城落定角度与对应图鉴一致',()=>{
 const {Atlas}=kit();
 for(let c=0;c<6;c++){
  const t=[6,6,9,4,9,7][c],canvas=Object.assign(element(),{width:384,height:384});
  const ref=fingerprint(Atlas.house(t,c,2).pixels);
  const draw=Atlas.entrance(canvas,t,c,2,true);
  draw(0);assert.notEqual(fingerprint(canvas.pixels),ref);
  draw(.5);assert.notEqual(fingerprint(canvas.pixels),ref);
  draw(1);assert.equal(fingerprint(canvas.pixels),ref);
  assert.equal(fingerprint(Atlas.house(t,c,2).pixels),ref)
 }
});

test('民宿按星级更换实体外观，六种主题、客房、街灯与开发模型保持有限规模',()=>{
 const {Mini,Atlas,Frontage}=kit();
 const art=new Set();
 for(let theme=0;theme<6;theme++)for(const stars of [1,3,5]){
  const tag=[theme,stars,0,0,-1,-1,-1],m=new Mini.Mesh();
  const height=Frontage.build(m,0,1,false,0,tag),mesh=m.seal();
  assert.ok(height>=8&&height<12&&mesh.every(Number.isFinite));
  assert.ok(mesh.length/18<2200);
  art.add(fingerprint(Atlas.house(0,1,0,tag).pixels))
 }
 assert.equal(art.size,18);
 for(let c=0;c<5;c++)for(let t=0;t<10;t++)for(const lod of [true,false]){
  const m=new Mini.Mesh();
  Frontage.build(m,t,c,lod,4,[2,5,1,1,1,-1,-1]);
  const mesh=m.seal();assert.ok(mesh.every(Number.isFinite));
  assert.ok(mesh.length/18<=(lod?1100:2850),[c,t,lod,mesh.length/18].join('/'))
 }
 const tags=Frontage.tags({inns:[[0,2,5],[0,3,3],[2,0,1]],festival:false,tower:-1,site:-1,route:-1},[0,1,0,2]);
 assert.deepEqual(tags.map(v=>v?.[1]||0),[5,0,3,1]);
 const towers=new Set();
 for(let i=0;i<5;i++)towers.add(fingerprint(Atlas.house(0,4,0,[0,0,0,0,-1,i,-1]).pixels));
 assert.equal(towers.size,5)
});
test('水东街介绍租约只装饰对应的空房，保留民宿外观，三位街坊颜色不同',()=>{
 const {Atlas,Frontage}=kit(),base={inns:[[0,2,5]],festival:false,tower:-1,site:-1,route:-1};
 const tags=Frontage.tags({...base,locals:[0,0,0]},[0,1,0,0,0,0]);
 assert.equal(tags[0][1],5);assert.equal(tags[1],null);assert.equal(tags[5],null);
 const images=tags.slice(2,5).map(tag=>fingerprint(Atlas.house(0,0,0,tag).pixels));
 images.push(fingerprint(Atlas.house(0,0,0).pixels));assert.equal(new Set(images).size,4)
});
test('滨江产权房保留相邻民宿，毛坯和三种翻新能在街景区分',()=>{
 const {Atlas,Frontage}=kit();
 const street={trades:[[0,0],[1,1],[2,3]],inns:[[0,1,2]],festival:false,landmark:false,tower:-1,route:-1,site:-1};
 const tags=Frontage.tags(street,[0,0,0,0]);
 assert.equal(tags[0].length,7);assert.deepEqual(tags.slice(1).map(t=>t.slice(8)),street.trades);
 const images=[-1,0,1,2].map(k=>fingerprint(Atlas.house(0,3,0,[0,0,0,0,-1,-1,-1,-1,k,0]).pixels));
 assert.equal(new Set(images).size,4)
});
test('第五大道地基、楼层框架、封顶与三种交楼状态各自可辨，五类楼冠和远近模型不越界',()=>{
 const {Mini,Atlas,Frontage}=kit();
 const base={inns:[],festival:false,landmark:false,tower:-1,route:-1,site:-1};
 const completed=new Set();
 for(const [i,owned] of [10,8,6,15,5].entries()){
  const states=new Set(),leased=[4,2,5,3,2][i];
  for(const [phase,rent,sold] of [[0,0,0],[1,0,0],[2,0,0],[3,0,0],[3,0,owned],[3,leased,owned-leased]]){
   const development=[phase,rent,sold,owned],site=phase<3?i:-1,tower=phase<3?-1:i;
   const [tag,next]=Frontage.tags({...base,tower,site,development},[0,0]);
   assert.equal(next,null);assert.deepEqual(tag,[0,0,0,0,-1,tower,site,-1,...development]);
   const image=fingerprint(Atlas.house(0,4,0,tag).pixels);
   states.add(image);if(phase===3&&!rent&&!sold)completed.add(image);
   for(const lod of [false,true]){
    const m=new Mini.Mesh(),height=Frontage.build(m,0,4,lod,0,tag),mesh=m.seal();
    assert.ok(height<24&&mesh.every(Number.isFinite));
    assert.ok(mesh.length/18<=(lod?700:2200));
    for(let v=0;v<mesh.length;v+=6){
     assert.ok(Math.abs(mesh[v])<=5&&Math.abs(mesh[v+1])<=5&&mesh[v+2]>=0&&mesh[v+2]<=height+.01)
    }
   }
  }
  assert.equal(states.size,6,'楼型 '+i)
 }
 assert.equal(completed.size,5);
 assert.deepEqual(Frontage.tags({...base,tower:0},[0])[0],[0,0,0,0,-1,0,-1]);
 assert.equal(Frontage.tags({...base,development:[3,0,0,10]},[0])[0],null)
});
test('曼哈顿 320 像素宽街景可点选青年公寓和地标，塔吊与楼冠不截断，重复结算不重绘',()=>{
 const {Mini,Avenue}=kit(),root=Object.assign(element(),{clientWidth:320,clientHeight:244});
 const counts=[1,0,0,0,0,0,0,0,0,0],frames=[],paint=Mini.paint;
 let camera;
 Mini.paint=(canvas,data,view)=>{paint(canvas,data,view);camera=view;frames.push(fingerprint(canvas.pixels))};
 Avenue.init(root);
 for(const i of [0,1,2,3,4]){
  frames.length=0;
  for(const [phase,leased,sold] of [[0,0,0],[1,0,0],[2,0,0],[3,4,6],[3,0,6]]){
   const street={inns:[],festival:false,tower:phase===3?i:-1,site:phase===3?-1:i,route:-1,development:[phase,leased,sold,10]};
   const update=()=>Avenue.update({city:4,counts,rates:counts,quiet:true,street});
   update();const n=frames.length;update();assert.equal(frames.length,n);
   const hit=Avenue.pick(160,122);
   assert.equal(hit?.slot,0);
   const {mesh}=hit,{yaw,pitch,mid,scale,dy}=camera;
   for(let v=0;v<mesh.length;v+=6){
    const depth=mesh[v]*Math.sin(yaw)+mesh[v+1]*Math.cos(yaw);
    const y=122+dy+scale*(depth*Math.sin(pitch)-(mesh[v+2]-mid)*Math.cos(pitch));
    assert.ok(y>=0&&y<244)
   }
  }
  assert.equal(new Set(frames).size,5)
 }
});

test('六城光照按时段渐变，夜灯跟随街景，天气与几何互不干扰',()=>{
 const {Regions,Quay,WalkClock}=kit(),schemes=new Set();
 const raw=Float32Array.from([2,4,4,95,133,122,3,3,4,95,133,122,2,3,4,95,133,122]);
 for(let c=0;c<6;c++){
  const palette=new Set();
  assert.ok(Regions.nightLights[c].length>=2&&Regions.nightLights[c].flat().every(Number.isFinite));
  for(let i=0;i<12;i++){
   const t=i*WalkClock.period,e=Regions.skyAt(c,t);
   assert.equal(e.phase,i%4);assert.equal(e.city,c);
   assert.deepEqual(e,Regions.skyAt(c,t+540));if(c>1)assert.equal(e.rain,false);
   const lit=Quay.grade(raw.slice(),e,true);
   lit.forEach((n,k)=>k%6<3?assert.equal(n,raw[k]):assert.ok(n>=0&&n<=255));
   palette.add(lit.slice(3,6).join('/'))
  }
  assert.ok(palette.size>=4);schemes.add([...palette].join(','))
 }
 assert.equal(schemes.size,6)
});

test('夜间窗格两半保持相同亮度，斜屋顶和树冠不被误认为亮窗',()=>{
 const {Quay}=kit();
 const mesh=(tri,col)=>Float32Array.from(tri.flatMap(v=>[...v,...col]));
 for(const c of [1,2,3,4,5]){
  const night={city:c,phase:3},a=[0,0,1],b=[1,0,1],d=[1,0,3],e=[0,0,3];
  const pane=Quay.grade(mesh([a,b,d,a,d,e],[56,113,141]),night,true);
  assert.deepEqual(pane.slice(3,6),pane.slice(21,24));
  const straw=Quay.grade(mesh([a,b,[.6,.4,3]],[245,177,81]),night,true);
  assert.ok(straw[3]<120)
 }
});

test('六城扩展面积、地块与地形种子稳定，切换区块不消耗购房随机数',()=>{
 const {Regions:R}=kit(),E=require('../src/empire.js'),s=E.start(4913,0);
 assert.ok(Math.abs((R.span/110)**2-8)<1e-6);
 R.configure(s.mapSeed);
 for(let c=0;c<6;c++){
  const lots=R.sites(c);assert.equal(lots.length,36);
  const first=R.districts(c,-116,-48,116);
  assert.ok(first.length>8000&&first.every(Number.isFinite));
  const fingerprint0=fingerprint(first);
  const far=R.districts(c,251,111,104);
  assert.ok(far.length>8000&&far.every(Number.isFinite));
  R.configure(91291);assert.notEqual(fingerprint(R.districts(c,-116,-48,116)),fingerprint0);
  R.configure(s.mapSeed);assert.deepEqual(R.sites(c),lots);
  assert.equal(fingerprint(R.districts(c,-116,-48,116)),fingerprint0)
 }
 assert.equal(s.seed,4913);
 const t=E.start(4913,0);assert.deepEqual(E.buy(s,0,0,3),E.buy(t,0,0,3))
});

test('惠州全城地标同屏，点体育场拉近，返回与切城不会误购或残留全城镜头',()=>{
 const {Mini,Avenue}=kit(),events={},views=[],reports=[];
 const root=Object.assign(element(),{clientWidth:390,clientHeight:535,addEventListener(k,f){events[k]=f}});
 const paint=Mini.paint;
 Mini.paint=(canvas,mesh,v)=>{views.push(v);return paint(canvas,mesh,v)};
 Avenue.init(root,()=>assert.fail('全城点选只移动镜头'),pct=>reports.push(pct));
 const stage=root.children[0],marker=stage.children.at(-1);
 stage.getBoundingClientRect=()=>({left:0,top:0,width:390,height:535});
 const show=(city,n)=>Avenue.update({city,counts:[n,...Array(9).fill(0)],rates:Array(10).fill(1),quiet:true,mapSeed:271828});
 const screen=([x,y])=>{
  const {pitch,scale,mid,dx,dy}=views.at(-1);
  return [195+dx+scale*x,267.5+dy+scale*(y*Math.sin(pitch)+mid*Math.cos(pitch))]
 };
 show(0,0);
 const block=views.at(-1);
 assert.equal(marker.style.display,'grid');
 Avenue.adjust('city');
 assert.equal(marker.style.display,'none');assert.equal(reports.at(-1),0);
 for(const site of [[-137,126],[35,99],[-26,-73],[-35,-.3],[-149,34],[78,-42],[-58,64]]){
  const [x,y]=screen(site);
  assert.ok(x>10&&x<380&&y>94&&y<475)
 }
 const arena=[-26,-73],[clientX,clientY]=screen(arena);
 events.click({clientX,clientY});
 const [x,y]=screen(arena);
 assert.ok(Math.abs(x-195)<1&&Math.abs(y-267.5)<1);
 assert.equal(reports.at(-1),100);
 Avenue.adjust(0);assert.equal(views.at(-1).dx,block.dx);
 Avenue.adjust('city');show(0,1);
 assert.equal(reports.at(-1),100);assert.equal(marker.style.display,'none');
 Avenue.adjust('city');show(1,1);
 assert.equal(reports.at(-1),100);
 Avenue.adjust('city');assert.equal(reports.at(-1),0);
 const hill=[-80,-94],[px,py]=screen(hill);
 events.click({clientX:px,clientY:py});
 const [cx,cy]=screen(hill);
 assert.ok(Math.abs(cx-195)<1&&Math.abs(cy-267.5)<1);
 show(2,1);
 Avenue.adjust('city');assert.equal(reports.at(-1),0);
 for(const pt of [[39,-88],[125,34],[39,103],[-80,-82],[39,-166]]){
  const [x,y]=screen(pt);assert.ok(x>5&&x<385&&y>80&&y<477)
 }
 const [gx,gy]=screen([39,-88]);events.click({clientX:gx,clientY:gy});
 const [u,v]=screen([39,-88]);
 assert.ok(Math.abs(u-195)<1&&Math.abs(v-267.5)<1);
 assert.equal(reports.at(-1),100);
 show(3,1);Avenue.adjust('city');assert.equal(reports.at(-1),0);
 for(const pt of [[75,-88],[150,-95],[12,-25],[-71,42]]){
  const [x,y]=screen(pt);assert.ok(x>5&&x<385&&y>80&&y<477)
 }
 // Selecting the base must keep the Pearl's antenna below the wallet.
 const pearl=[19*Math.cos(.47)+117*Math.sin(.47),19*Math.sin(.47)-117*Math.cos(.47)];
 const [hx,hy]=screen(pearl);events.click({clientX:hx,clientY:hy});
 const [i,j]=screen(pearl),zoom=views.at(-1),tip=j-74*Math.cos(zoom.pitch)*zoom.scale;
 assert.ok(Math.abs(i-195)<1&&Math.abs((j+tip)/2-267.5)<1);
 assert.ok(tip>90&&j<465);
 assert.equal(reports.at(-1),50);
 Avenue.adjust('city');
 const [bx,by]=screen([12,-25]);events.click({clientX:bx,clientY:by});
 assert.equal(reports.at(-1),100);
 assert.ok(Math.abs(screen([12,-25])[1]-267.5)<1);
 show(4,1);Avenue.adjust('city');assert.equal(reports.at(-1),0);
 for(const pt of [[-127,-92],[-110,8],[0,-105],[34,-60]]){
  const [x,y]=screen(pt);assert.ok(x>5&&x<385&&y>80&&y<477)
 }
 const [ax,ay]=screen([-110,8]);events.click({clientX:ax,clientY:ay});
 assert.equal(reports.at(-1),100);
 assert.ok(Math.abs(screen([-110,8])[1]-267.5)<1);
 show(5,1);
 const last=views.at(-1);Avenue.adjust('city');assert.equal(views.at(-1),last)
});

test('成都近景的熊猫与茶田叠瀑随时间运动，重复取同一帧得到相同的顶点',()=>{
 const {Regions:R}=kit();
 R.configure(271828);
 for(const [u,v] of [[-80,-94],[-132,22]]){
  const frame=t=>R.traffic(1,true,t,0,false,[],{u,v,w:12,h:12,k:9});
  const a=frame(0),b=frame(1);
  assert.ok(a.length&&a.every(Number.isFinite)&&b.every(Number.isFinite));
  assert.equal(fingerprint(a),fingerprint(frame(0)));
  assert.notEqual(fingerprint(a),fingerprint(b));
 }
});

test('北京前门铛铛车沿轨道向前，与经营时间和静态几何分离',()=>{
 const {Regions:R}=kit();
 R.configure(271828);
 const box={u:39,v:129.68,w:4,h:.3,k:11};
 const x=t=>R.traffic(2,true,t,0,false,[],box);
 const f=x(22);
 assert.ok(f.length>0&&f.every(Number.isFinite));
 assert.equal(fingerprint(x(22)),fingerprint(f));
 assert.notEqual(fingerprint(x(22.45)),fingerprint(f));
 const [a,b]=[Math.cos(.68),Math.sin(.68)];
 let hits=0;
 for(let i=0;i<f.length;i+=6){
  const u=f[i]*a-f[i+1]*b,v=f[i]*b+f[i+1]*a;
  if(v>128&&f[i+2]>3.6){assert.ok(Math.abs(v-129.68)<1.34&&Math.abs(u-39)<5.1);hits++}
 }
 assert.ok(hits>=6);
 assert.deepEqual(R.sites(2).map(s=>[s.u,s.v]).slice(0,1),[[0,0]])
});

test('上海全景的东方明珠与三座高楼完整，江上游船与车流可重复播放',()=>{
 const {Regions:R}=kit();
 R.configure(271828);
 const box={u:28,v:-38,w:193,h:211,k:1};
 const all=R.scenery(3,box);
 assert.ok(all.every(Number.isFinite)&&all.length/18<240000);
 const co=Math.cos(.68),si=Math.sin(.68);
 const peaks=[[70,-96,74],[111,-119,72],[121,-86,64],[152,-92,86]];
 for(const [u,v,z] of peaks){
  let top=0;
  for(let i=0;i<all.length;i+=6){
   const dx=all[i]*co-all[i+1]*si-u,dy=all[i]*si+all[i+1]*co-v;
   if(dx*dx+dy*dy<169)top=Math.max(top,all[i+2])
  }
  assert.ok(Math.abs(z-top)<1,u+' / '+top)
 }
 const fleet=t=>R.traffic(3,true,t,0,false,[],box);
 const a=fleet(22),b=fleet(23);
 assert.ok(a.length&&a.every(Number.isFinite)&&b.every(Number.isFinite));
 assert.equal(fingerprint(a),fingerprint(fleet(22)));
 assert.notEqual(fingerprint(a),fingerprint(b));
 let surface=0;
 for(let i=2;i<a.length;i+=6)if(a[i]<-1)surface++;
 assert.ok(surface>300);
 const lots=R.sites(3);
 assert.equal(lots.length,36);
 for(let [i,a] of lots.entries())for(let b of lots.slice(i+1))assert.ok(Math.hypot(a.u-b.u,a.v-b.v)>10.4);
 assert.equal(R.skyAt(3,0).mist,true);
 assert.ok(!R.skyAt(3,45).mist)
})

test('中央公园不占经营地块，双塔与湖面同屏，黄昏后落叶停歇',()=>{
 const {Regions:R}=kit();R.configure(271828);
 const lots=R.sites(4);
 assert.equal(lots.length,36);assert.ok(lots[0].d===0);
 const c=Math.cos(.645),s=Math.sin(.645);
 for(const [i,a] of lots.entries()){
  assert.ok(a.u*s+a.v*c>-.001);
  for(const b of lots.slice(i+1))assert.ok(Math.hypot(a.u-b.u,a.v-b.v)>10.4)
 }
 const box={u:-45,v:-65,w:186,h:220,k:1};
 const all=R.scenery(4,box);assert.ok(all.every(Number.isFinite)&&all.length/18<160000);
 let west=0,east=0,water=0;
 for(let i=0;i<all.length;i+=6){
  const u=all[i]*Math.cos(.68)-all[i+1]*Math.sin(.68),v=all[i]*Math.sin(.68)+all[i+1]*Math.cos(.68);
  const x=u*c-v*s,y=u*s+v*c,z=all[i+2];
  if(Math.abs(y+155)<9&&Math.abs(x+41)<22){
   if(x<-41)west=Math.max(west,z);else east=Math.max(east,z)
  }
  if(z< -1.24&&x>1&&x<123&&Math.abs(y+87)<32)water++
 }
 assert.ok(west>59&&east>59&&water>300);
 assert.equal(R.skyAt(4,45).leaf,true);assert.equal(R.skyAt(4,135).leaf,false)
});

test('中央公园喷泉、湖上划船与第五大道车流分别运动，同一时间可复现',()=>{
 const {Regions:R}=kit();
 for(const [x,y,w,h] of [[-99,-60,4,4],[62,-87,25,18],[4,-11,33,30]]){
  const c=Math.cos(.645),s=Math.sin(.645),box={u:x*c+y*s,v:y*c-x*s,w,h,k:10};
  const frame=t=>R.traffic(4,true,t,0,false,[],box);
  const a=frame(0),b=frame(1.25);
  assert.ok(a.length&&a.every(Number.isFinite)&&b.every(Number.isFinite));
  assert.equal(fingerprint(a),fingerprint(frame(0)));
  assert.notEqual(fingerprint(a),fingerprint(b))
 }
})
