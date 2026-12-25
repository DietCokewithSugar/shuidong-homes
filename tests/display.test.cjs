'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),test=require('node:test');
const read=p=>fs.readFileSync(p,'utf8');
const N=Function(read('src/numbers.js')+';return Numbers')();
test('Animate changed places only, even with separators, sign, units and fractions',()=>{
 const places=(a,b)=>N.changed(a,b).filter(Boolean).map(x=>x.place);
 a.deepEqual(places('¥10,000','¥10,100'),[2]);
 a.deepEqual(places('10000','10100'),[2]);
 a.deepEqual(places('¥10,000','+¥10000'),[]);
 a.deepEqual(places('9,999','10,000'),[4,3,2,1,0]);
 a.deepEqual(places('−12.15%','12.25%'),[-1]);
 a.deepEqual(places('1.02万','1.03万'),[-2]);
 a.deepEqual(places('¥2,300','¥2,300'),[]);
});
test('Only the bundled SC family is declared; no gesture tutorial copy in the game',()=>{
 const css=fs.readdirSync('src').filter(p=>p.endsWith('.css')).map(p=>read('src/'+p)).join('\n');
 const src=fs.readdirSync('src').filter(p=>/\.(js|html)$/.test(p)).map(p=>read('src/'+p)).join('\n');
 a.doesNotMatch(src,/双指|拖动旋转|拖拽旋转|两指|手势说明|回放出场|移除线索/);
 a.doesNotMatch(src+css,/Georgia|system-ui|Arial|sans-serif|Times New Roman|monospace/i);
 const families=[...css.matchAll(/font-family:\s*([^;}]+)/gi)].map(match=>match[1].trim());
 a.deepEqual([...new Set(families)],['Shuidong']);
 a.match(css,/font-variant-numeric:\s*tabular-nums/);
 a.equal(read('art/shuidong.css').match(/@font-face\{font-family:Shuidong/g).length,2);
});

test('CPU scan conversion matches the original barycentric projection at 12 angles, including shallow spans',()=>{
 const code=fs.readFileSync('src/model.js','utf8');
 const build=src=>Function('document',src+';return Mini')({createElement:()=>({addEventListener(){},getContext(){return null}})});
 const slow=code.replace('if((x2-x1)*(y2-y1)>140)','if(false)');
 a.notEqual(slow,code,'reference rasterizer must bypass the fast scan converter');
 const M=build(code),ref=build(slow);
 let copy;
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData(f){copy=f.data.slice()}};
 const canvas={width:248,height:175,getContext(){return ctx}};
 const m=new M.Mesh();m.box(0,0,0,150,150,3,'eeaa55');m.box(20,0,3,30,40,28,'1166aa');m.stripe(-60,72,73,-34,5,4,'339966');
 const data=m.seal();
 for(let i=0;i<12;i++){
  const v={yaw:.098+i*.51,pitch:.3+i*.056,scale:.93,mid:9};
  ref.paint(canvas,data,v);const old=copy;M.paint(canvas,data,v);
  let diff=0;for(let p=0;p<copy.length;p+=4)diff+=+(old[p]!==copy[p]);a.ok(diff<5,'pixel differences '+diff)
 }
});

test('交付页和正式包不暴露项目内部旅程或手册',()=>{
 for(const file of ['src/studio.html','src/studio.js','build.py','tools/font.py'])
  a.doesNotMatch(read(file),/玩家旅程|journey\.html|经营手册/)
});
