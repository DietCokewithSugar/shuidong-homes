const {chromium}=require('playwright'),E=require('../src/empire'),{pathToFileURL}=require('url'),path=require('path'),A=require('node:assert/strict');
const saveKey='rent_street_live_30';
function fixture(city){
 let s=E.start(325,Date.now());
 for(let c=0;c<=city;c++){
  E.post(s,10n**14n*E.S);
  for(let t=+!!c;t<10;t++)if(c!==city||t!==9)A(E.buy(s,c,t));
  E.honors.refresh(s,E);E.markPeak(s);A(E.valid(s));
  if(c<city){
   const skills=s.skills.slice();skills[c]=4;s=E.rebirth(s,skills);A(E.claimStarter(s))
  }
 }
 s.sound=false;s.music=false;s.quiet=true;
 E.advance(s,2400);E.post(s,E.due(s,city,9)*541n/1000n);E.honors.refresh(s,E);E.markPeak(s);
 A.equal(E.types(s),9);A(E.valid(s));return s
}
(async()=>{
const errors=[];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
for(const city of [0,4,1,2,3,5]){
 const s=fixture(city),p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await p.addInitScript(({s,saveKey})=>{s.stamp=Date.now();Date.now=()=>s.stamp;localStorage.setItem(saveKey+'_five',JSON.stringify(s));localStorage.setItem(saveKey+':consent',JSON.stringify({version:3,agreed:false,cloud:false,rank:false,honors:false,avatar:false}))},{s,saveKey});
 p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href);
 await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
 const sizes=[[320,568],[360,640],[390,844],[844,390],[640,360],[568,320]];
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});await p.waitForTimeout(250);
  const info=await p.evaluate(()=>{
   const av=document.getElementById('avenue'),b=av.firstChild.lastChild,g=b.previousElementSibling;
   const box=b=>{const {x,y,width,height}=b.getBoundingClientRect();return [x,y,width,height]};
   const x=b.getBoundingClientRect(),corner=document.getElementById("corner").getBoundingClientRect(),lens=document.getElementById("lens").getBoundingClientRect();
   return {t:x.top-corner.bottom,bt:lens.top-x.bottom,r:box(av),b:box(b),txt:b.textContent,g:box(g),hit:document.elementFromPoint(box(b)[0]+4,box(b)[1]+4)?.id}
  });
  console.log(city,width,JSON.stringify(info));
  A.equal(info.hit,'avenue');A.equal(info.txt,'54%');A(info.t>=0&&info.bt>=40)
 }
 {
  await p.locator('#avenue>div>div:last-child').tap({force:true});await p.waitForTimeout(300);
  const text=await p.locator('#dialog').innerText();A(text.includes(E.label(city,9)));console.log("quote",city,"ok")
 }
 await p.close()
}
A.deepEqual(errors,[]);
}finally{await b.close()}})().catch(err=>{console.error(err);process.exitCode=1})
