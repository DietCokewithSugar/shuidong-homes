// Exercise built clients in isolated contexts. No ad or account request leaves the browser.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),A=require('assert/strict');
const E=require('../src/empire'),G=require('../src/garage'),dir=process.env.OUT||'work/daily44';
fs.mkdirSync(dir,{recursive:true});
const dims=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390],[1280,800]];
// Complete only the prerequisite gameplay, using actual game operations.
// Browser actions do the resets, with the same counters restored between rounds.
const seed=E.start(123);E.post(seed,100000000n*E.S);seed.adViews=5;
function play(s,draw){
 const t=G.jobState(s).goal;
 A(E.buy(s,0,0,t.homes));for(let i=1;i<t.upgrades;i++)A(E.buy(s,0,i,1));
 if(draw)A(G.draw(s,10,()=>0));
 E.honors.refresh(s,E);A(E.valid(s));return s
}
const preview=process.argv[2]||'work/收租街_v0.44.0_快捷车库试玩.html';
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
const errors=[];
async function check(width,height,tap){
 const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});p.setDefaultTimeout(6000);
 p.on('pageerror',e=>{errors.push(String(e));console.log(e.message)});
 const key=tap?'rent_tap_h5_v1':'rent_street_garage_preview_044';
 await p.addInitScript(({tap,key,seed})=>{
  const prepare=sessionStorage.getItem('next');
  if(prepare)seed=JSON.parse(prepare);
  if(prepare||!sessionStorage.getItem('initial')){
   sessionStorage.removeItem('next');
   sessionStorage.setItem('initial','1');seed.stamp=Date.now();
   localStorage.setItem(key+'_five',JSON.stringify(seed));
   localStorage.setItem(key+':consent',JSON.stringify({version:tap?3:2,agreed:tap,cloud:false,honors:false,avatar:false,rank:false}))
  }
  if(tap){
   window.nativeMode='skip';window.adsPlayed=0;
   window.tap={getMenuButtonBoundingClientRect:()=>({bottom:39}),createRewardedVideoAd(){
    let callback;return {onClose(f){callback=f},onError(){},load(){return Promise.resolve()},show(){window.adsPlayed++;
     const full=window.nativeMode==='complete';callback({isEnded:full});callback({isEnded:true});return Promise.resolve()}
    }
   }}
  }
 },{tap,key,seed:play(structuredClone(seed),true)});
 const hit=cmd=>p.locator('[data-act="'+cmd+'"]').first().tap();
 const read=async()=>JSON.parse(await p.evaluate(k=>localStorage.getItem(k+'_five'),key));
 const shot=async label=>{
  await p.waitForTimeout(230);
  const bad=await p.evaluate(()=>{
   const issue=[],d=document.querySelector('.dailySheet');
   if(!d)return ['missing'];
   for(const el of d.querySelectorAll('button,b,small,strong,.jobBody')){
    if(!el.clientWidth)continue;
    if(el.scrollWidth>el.clientWidth+2)issue.push([el.textContent,el.clientWidth,el.scrollWidth])
   }
   const parts=[...d.querySelectorAll('.jobBanner>div')].map(e=>e.getBoundingClientRect());
   for(let i=1;i<parts.length;i++)if(parts[i-1].right>parts[i].left+1)issue.push('header overlap');
   const btn=d.querySelector('.redoDaily').getBoundingClientRect();
   if(btn.bottom>innerHeight+1||btn.top<0)issue.push('button');
   if(d.querySelector('.jobNote').getBoundingClientRect().bottom>btn.top+1)issue.push('reset hint clipped');
   return issue
  });
  if(bad.length)errors.push({width,tap,label,bad});
  await p.screenshot({path:dir+'/'+(tap?'tap':'preview')+'-'+width+'-'+label+'.png'})
 };
 await p.goto(require('url').pathToFileURL(path.resolve(tap?'tap-dist/index.html':preview)).href);
 const boot=async(show=true)=>{
  await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
  await hit('car:home');if(show)await hit('car:keys')
 };
 const stage=async(data,show=true)=>{
  // Transport exact save bytes. Passing the parsed object over the browser
  // protocol can round a display value independently of the integer ledger.
  const serialized=JSON.stringify(data);
  A(E.valid(JSON.parse(serialized)));
  await p.evaluate(raw=>sessionStorage.setItem('next',raw),serialized);
  await p.reload();await boot(show);
  const restored=await read();
  A.deepEqual(restored.garage.jobs,data.garage.jobs,'round-trip '+width+' / '+data.garage.jobs.round);
  A.equal(await p.evaluate(k=>localStorage.getItem(k+'_five_recover')!==null,key),false)
 };
 const ads=()=>p.evaluate(()=>window.adsPlayed||0);
 await boot();
 for(let r=0;r<8;r++){
  if(r){
   const pick=width===390&&r===2;
   await stage(play(await read(),!pick),!pick);
   if(pick){
    await hit('car:draw:10');
    await p.waitForSelector('#dialog .carMilestone');A.match(await p.locator('.carMilestone').innerText(),/本轮完成 \+15/);
    await p.screenshot({path:dir+'/'+(tap?'tap':'preview')+'-completed.png'});
    await p.locator('#dialog [data-act="car:keys"]').tap()
   }
  }
  const ready=await read(),j=G.jobState(ready);
  A(j.complete);A.equal(j.round,r);A.equal(j.freeLeft,Math.max(0,2-r));A.equal(j.adLeft,5-Math.max(0,r-2));
  const cta=p.locator('.redoDaily');
  if(r<3||r===7)await shot('ready'+r);
  if(r===7){A(await cta.isDisabled());A.match(await cta.innerText(),/用完/);break}
  A(await cta.isEnabled());
  if(r<2){
   A.equal(await cta.innerText(),'免费刷新');await hit('car:freeRefresh');
   A.equal(await ads(),0);A.equal(await p.locator('dialog[open]').count(),0)
  }else{
   A.match(await cta.innerText(),/广告刷新/);
   if(r===2){
    await hit('car:refresh');
    if(!tap){await p.locator('dialog[open]').waitFor();await p.screenshot({path:dir+'/preview-video.png'});await p.locator('dialog[open] button').tap()}
    await p.waitForSelector('.redoDaily:enabled');const after=await read();
    A.deepEqual(after.garage,ready.garage);A.equal(after.adViews,ready.adViews)
   }
   if(tap)await p.evaluate(()=>window.nativeMode='complete');
   await hit('car:refresh')
  }
  await p.waitForSelector('.redoDaily:disabled');
  await p.waitForFunction(n=>document.querySelector('.jobBanner')?.innerText.includes('第 '+n+' / 8'),r+2);
  if(r<3)await shot('fresh'+(r+1));
  const fresh=await read();
  A.equal(fresh.garage.jobs.round,r+1);A.equal(fresh.garage.jobs.adUsed,Math.max(0,r-1));A.equal(fresh.garage.jobs.homes,0);
  A.equal(fresh.garage.jobs.draws,0);A.equal(fresh.garage.jobs.upgrades,0);A.deepEqual(fresh.garage.jobs.kinds,[]);
  A.equal(fresh.garage.keys,ready.garage.keys);A.equal(fresh.garage.issued,ready.garage.issued);
  A.equal(fresh.adViews,ready.adViews+(tap&&r>=2?1:0));A(await cta.isDisabled());
  if(tap)A.equal(await ads(),r<2?0:r===2?2:1);
  if(r===2&&width!==390)break;
 }
 const before=await read();
 await hit('car:jobs:1');await p.waitForSelector('.jobRow');await hit('car:jobs:0');await hit('car:daily');
 A.equal((await read()).garage.keys,before.garage.keys+10);
 if(width===390){
  A.equal(before.garage.keys+before.garage.draws-before.garage.issued,185);
  A.equal(before.adViews,tap?10:5);
  if(tap){
   await hit('car:keys');await p.evaluate(()=>window.nativeMode='complete');await hit('car:ad');const reward=await read();
   A.equal(reward.adViews,11);A.equal(reward.garage.keys,before.garage.keys+13);A.equal(reward.garage.ads,1);A.equal(reward.garage.jobs.round,7)
  }
  await p.reload();await boot();A.equal((await read()).garage.jobs.round,7);A(await p.locator('.redoDaily').isDisabled())
 }
 await p.close();console.log(tap?'sdk':'preview',width,'OK')
}
try{
 await check(390,844,false);
 for(let i=0;i<dims.length;i+=2)await Promise.all(dims.slice(i,i+2).map(d=>check(...d,true)));
 console.log('errors',JSON.stringify(errors));A.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
