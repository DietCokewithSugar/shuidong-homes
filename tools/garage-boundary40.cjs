const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('../src/empire'),G=require('../src/garage'),{fill}=require('../tests/funds39.cjs');
const dir='work/lastcity';
fs.mkdirSync(dir,{recursive:true});
let s=E.start(84); E.honors.refresh(s,E); E.buy(s,0,0);
for(let c=0;c<6;c++){
 fill(s); E.honors.refresh(s,E); if(c!==5)s=E.rebirth(s,s.skills.map((v,j)=>j<=c?4:0));
}
for(let i=0;i<12;i++)G.draw(s,10);
G.equip(s,s.garage.owned.at(-1)); E.honors.refresh(s,E); E.markPeak(s);assert(E.valid(s));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   p.on('pageerror',e=>console.error(e.message)); p.setDefaultTimeout(3700);
   await p.addInitScript(data=>localStorage.setItem('rent_street_live_30_five',JSON.stringify(data)),s);
   await p.goto(require('url').pathToFileURL(path.resolve('dist/index.html')).href);
   await p.locator('#gateLocal').tap();await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
   await p.waitForSelector('#garageButton');await p.waitForTimeout(220);
   const r=await p.evaluate(()=>{
    const by=id=>document.getElementById(id),a=by('location'),b=by('season'),t=by('mapTools');
    const A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),T=t.getBoundingClientRect();
    return [a.innerText,b.innerText,Math.floor(B.left-A.right),Math.min(...[...t.children].map(n=>n.getBoundingClientRect()).filter(n=>n.width&&n.bottom>B.top&&n.top<B.bottom).map(n=>Math.floor(n.left-B.right)),999),A.height,B.height,a.scrollWidth-a.clientWidth]
   });
   assert(r[0].includes('马尔代夫')&&r[0].includes('切换城市')&&r[1].includes('旺季')&&r[2]>=0&&r[3]>=0&&r[4]===r[5]&&r[6]===0);console.log(width,...r);await p.screenshot({path:dir+'/'+width+'.png'});await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
