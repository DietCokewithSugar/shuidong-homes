const test=require('node:test'),assert=require('node:assert/strict'),{readFileSync}=require('node:fs');
// Run the real mesh builder, software rasterizer and hit test. The fake DOM
// deliberately has no WebGL, animation API, or high-DPI backing store.
function element(){
 return {children:[],style:{},addEventListener(){},setAttribute(){},
  append(child){this.children.push(child)},replaceChildren(...nodes){this.children=nodes},
  getContext(kind){
   if(kind!=='2d')return null;
   return {canvas:this,createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(4*width*height)}),
    putImageData:frame=>{this.pixels=frame.data;this.writes=(this.writes||0)+1}}
  }}
}
function kit(){
 const files=['model','venues','resorts','atlas','frontage','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang',
  'jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis',
  'pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions','avenue'];
 const src=files.map(n=>readFileSync('src/'+n+'.js','utf8')).join('\n');
 const game=Function('document','window','token','cancelAnimationFrame',src+'\nreturn Avenue')(
  {createElement:element,addEventListener(){}},{addEventListener(){}},()=>'',()=>{});
 const root=Object.assign(element(),{clientWidth:320,clientHeight:260});
 game.init(root);
 return {game,layers:root.children[0].children}
}
const levels=[400,8,4,10,2,1,1,1,1,0]; // More houses than lots.
function state(city,counts,plan){
 return {city,counts:Object.freeze(counts),rates:Object.freeze(counts.slice()),mapSeed:76543,quiet:true,plan}
}
test('六城满地块显示最后一栋，现金变化仅重绘进度，购买后同地块转为实体',()=>{
 const {game,layers}=kit();
 for(let c=0;c<6;c++){
  const build=plan=>game.update(state(c,levels,plan));
  build(0);
  const [still,,,,preview,badge]=layers,initial=still.writes;
  assert(!preview.hidden&&!badge.hidden);
  const p=game.landmarkPoint();
  assert.equal(p.city,c);assert(p.x>0&&p.x<320&&p.y>0&&p.y<p.baseY&&p.baseY<260);
  assert.equal(game.pick(p.x,(p.y+p.baseY)/2).t,9);
  assert.equal(game.beginFinale(c),false);
  const light=()=>preview.pixels.reduce((sum,v,i)=>sum+Number(i%4===3&&v>=220),0);
  const low=light();
  build(.71);const high=light();
  build(.29);const mid=light();
  assert.equal(badge.textContent,'29%');
  build(1);assert.equal(badge.textContent,'可买');
  assert(low<mid&&mid<high&&high<light(),'地标轮廓应按现金比例逐层点亮 '+c);
  assert.equal(initial,still.writes);
  assert.deepEqual(game.landmarkPoint(),p);
  game.update(state(c,[...levels.slice(0,9),1],null));
  assert(preview.hidden&&badge.hidden);
  const home=game.landmarkPoint();
  assert.equal(home.x,p.x);assert(game.beginFinale(c));
  const shot=game.landmarkPoint();
  assert.deepEqual([shot.x,shot.baseY],game.screen(0,0));
  assert(shot.x>0&&shot.x<320&&shot.y>0&&shot.baseY<260);
  game.endFinale();assert.deepEqual(game.landmarkPoint(),home)
 }
});
test('倒序购买、继承同款、暂停与切城都不会遗留预览或误用通关视角',()=>{
 const {game,layers}=kit(),owned=Array(10).fill(1);
 game.update(state(1,owned,.5)); // One inherited copy plus the unowned target.
 const [,,,,preview,badge]=layers;
 assert(!preview.hidden&&!badge.hidden);assert(!game.beginFinale(1));
 game.update({...state(1,owned,.75),paused:true});assert.equal(badge.textContent,'50%');
 game.update(state(1,owned,.75));assert.equal(badge.textContent,'75%');
 game.update(state(1,owned.with(9,2),null));
 assert(preview.hidden&&badge.hidden);assert(game.beginFinale(1));
 game.update(state(0,owned.with(2,0),null));assert(!game.beginFinale(0));
 assert(preview.hidden&&badge.hidden);
 game.update(state(0,owned,null));assert(!game.beginFinale(1));assert(game.beginFinale(0));
 game.endFinale();game.endFinale();
 game.update(state(0,levels,null));assert.equal(game.landmarkPoint(),null)
});
