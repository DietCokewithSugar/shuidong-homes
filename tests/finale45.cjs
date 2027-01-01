// Optional browser regression. Accepts a local web or TapTap HTML. Fixtures use
// their own browser contexts and never connect to a portal or a cloud save.
const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright'),E=require('../src/empire');
const file=path.resolve(process.argv[2]||'dist/index.html'),source=fs.readFileSync(file,'utf8');
const key=source.match(/const key='(rent_[^']+)';/)[1],url=pathToFileURL(file).href;
const output=process.env.OUT,errors=[];
function fixture(city,last,sound){
 let s=E.start(325,Date.now());
 for(let c=0;c<=city;c++){
  E.post(s,10n**14n*E.S);
  for(let t=+!!c;t<10;t++)if(c!==city||t!==last)A(E.buy(s,c,t));
  E.honors.refresh(s,E);E.markPeak(s);A(E.valid(s));
  if(c<city){
   const skills=s.skills.slice();skills[c]=4;s=E.rebirth(s,skills);A(E.claimStarter(s))
  }
 }
 s.sound=sound;s.music=false;s.fxLevel=sound?70:0;
 A.equal(E.types(s),9);A(E.valid(s));return s
}
async function run(browser,city,w,h,reduced=false){
 const last=city===1?1:9,sound=city%2===0&&!reduced;
 const s=fixture(city,last,sound),tag=[w,h,city,reduced?'quiet':'live'].join('-');
 const p=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'});
 p.setDefaultTimeout(11000);
 p.on('pageerror',err=>errors.push(tag+' '+err.message));
 await p.route(/^https?:/,r=>{errors.push('request '+r.request().url());r.abort()});
 await p.addInitScript(({s,key})=>{
  window.tones=0;
  if(key==='rent_tap_h5_v1'){
   // Native hosts can freeze drawing in the same tick as onHide, before
   // dispatching browser visibility events. Exercise this path independently.
   const raf=requestAnimationFrame;
   let frozen=false;
   window.requestAnimationFrame=fn=>raf(function tick(t){if(frozen)raf(tick);else fn(t)});
   window.tap={
    getPrivacySetting({success}){success({needAuthorization:false})},
    onHide(fn){window.hideHost=()=>{frozen=true;fn()}},
    onShow(fn){window.showHost=()=>{frozen=false;fn()}}
   }
  }
  const ac=AudioContext.prototype,make=ac.createOscillator;
  ac.createOscillator=function(){window.tones++;return make.call(this)};
  if(!localStorage.getItem(key+'_five')){
   s.stamp=Date.now();localStorage.setItem(key+'_five',JSON.stringify(s));
   localStorage.setItem(key+':consent',JSON.stringify({version:3,agreed:false,cloud:false,rank:false,honors:false,avatar:false}))
  }
 },{s,key});
 const snapshot=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k+'_five')),key);
 const show=p.locator('#cityFinale'),skip=show.locator('button');
 try{
  await p.goto(url);await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
  A.equal(await show.count(),0);
  await p.evaluate(()=>{
   window.finaleClock=[];
   new MutationObserver(records=>{
    for(const r of records)for(const el of [...r.addedNodes,...r.removedNodes]){
     if(el.id==='cityFinale')window.finaleClock.push(performance.now())
    }
   }).observe(document.body,{childList:true})
  });
  await p.locator('#list [data-act="buy:'+last+':1"]').tap();await skip.waitFor();
  A.equal(await show.getAttribute('data-city'),String(city));
  A.equal(await p.evaluate(()=>document.getElementById('play').inert),true);
  const saved=await snapshot();A(E.valid(saved));A(E.complete(saved));A(saved.honors.got.includes('city'+city));
  await p.waitForFunction(()=>+getComputedStyle(document.querySelector('#cityFinale .finaleTitle')).opacity>.89);
  const info=await show.evaluate(root=>{
   const canvas=root.querySelector('canvas'),button=root.querySelector('button'),title=root.querySelector('.finaleTitle');
   const r=button.getBoundingClientRect(),box=title.getBoundingClientRect();
   return {text:title.textContent,visible:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
    fits:box.bottom<=innerHeight+1&&title.scrollWidth<=innerWidth+1,tones:window.tones,hidden:canvas.hidden,
    painted:canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3&&v>10)}
  });
  A(info.text.includes(E.label(city,9)));A(info.text.includes(city===5?'六城圆满':E.cities[city+1]));
  A(info.visible&&info.fits);A.equal(info.hidden,reduced);A.equal(info.painted,!reduced);
  if(!sound)A.equal(info.tones,0);else A(info.tones>3);
  if(output){
   fs.mkdirSync(output,{recursive:true});await p.waitForTimeout(city===5?880:410);
   await p.screenshot({path:path.join(output,tag+'.png')})
  }
  let paused=0;
  if(city===2){
   // Simulate a visibility cycle long enough to outlast the whole show.
   const before=await p.evaluate(()=>{
    if(window.tap)window.hideHost();
    else {
     Object.defineProperty(document,'hidden',{configurable:true,value:true});
     document.dispatchEvent(new Event('visibilitychange'))
    }
    return [performance.now(),window.tones]
   });
   await p.waitForTimeout(3400);
   A.equal(await show.count(),1);
   A.equal(await p.evaluate(()=>window.tones),before[1]);
   A.equal(await p.evaluate(()=>document.querySelector('#avenue>div').getAnimations()[0]?.playState),'paused');
   await p.setViewportSize({width:h,height:w});
   paused=await p.evaluate(()=>{
    if(window.tap)window.showHost();
    else {delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}
    return performance.now()
   })-before[0];
   await p.waitForFunction(([w,h])=>{
    const c=document.querySelector('#cityFinale canvas');
    return c&&c.width===w&&c.height===h&&document.querySelector('#avenue>div').getAnimations()[0]?.playState==='running'
   },[h,w]);
   if(output)await p.screenshot({path:path.join(output,tag+'-rotated.png')})
  }
  else if(!reduced&&city===1)await p.keyboard.press('Escape');
  else if(!reduced&&city!==5)await skip.tap();
  await show.waitFor({state:'detached'});
  const [start,end]=await p.evaluate(()=>window.finaleClock),duration=Math.round(end-start-paused);
  if(reduced||city===5||city===2){
   const expected=reduced?1800:3200;
   A(duration>=expected-60&&duration<expected+1800,tag+' duration '+duration)
  }
  A.equal(await p.locator('body.cityShow,#play[inert]').count(),0);
  const after=await snapshot();A(E.valid(after));A.equal(after.lifetime,s.lifetime+1);
  A.deepEqual(after.totalGrades,saved.totalGrades);
  if(city===0){
   await p.reload();await p.waitForSelector('#cash:not(:empty)');await p.waitForTimeout(550);
   A.equal(await show.count(),0);A.equal((await snapshot()).lifetime,after.lifetime)
  }
  console.log('PASS',tag,info.text,info.tones,'voices',duration,'ms foreground',Math.round(paused),'ms hidden');
 }finally{await p.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 try{
  for(const [c,[w,h]] of [[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]].entries())await run(browser,c,w,h);
  await run(browser,3,320,568,true);A.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(err=>{console.error(err,errors);process.exitCode=1});
