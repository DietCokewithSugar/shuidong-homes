// Run after npm run build and npm run build:tap:street. All saves are in isolated Chromium contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const E=require('../src/empire.js'),path=require('node:path'),{pathToFileURL}=require('node:url');
const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]];
async function check(browser,tap=false){
 const key=tap?'rent_tap_h5_v1':'rent_street_live_30',errors=[];
 const url=pathToFileURL(path.resolve(__dirname,'..',tap?'tap-dist':'dist','index.html')).href;
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
 const initial=E.start(51);initial.money=8500;E.buy(initial,0,0,5);E.honors.refresh(initial,E);
 initial.plan={c:0,t:0};initial.reserve=12;
 await p.addInitScript(({key,tap,initial})=>{
  if(tap)window.tap={getMenuButtonBoundingClientRect:()=>({bottom:42}),getLeaderboardManager:()=>({})};
  localStorage.setItem(key+':consent',JSON.stringify({version:2,agreed:false,rank:false,avatar:false,cloud:false,honors:false}));
  if(location.search!=='?both'){initial.stamp=Date.now();localStorage.setItem(key+'_five',JSON.stringify(initial))}
 },{key,tap,initial});
 const ready=async(suffix='')=>{
  await p.goto(url+suffix);await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready)
 };
 const hit=q=>p.locator(q).first().tap(),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k+'_five')),key);
 const measure=async kind=>{
  await p.evaluate(()=>Promise.all(document.querySelector('#dialog').getAnimations().map(a=>a.finished)));
  const values=[];
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
   const boxes=await p.evaluate(()=>{
    const dialog=document.querySelector('#dialog');
    return [...dialog.querySelectorAll('.foot .pay')].map(b=>{
     const {x,y,width,height}=b.getBoundingClientRect();
     return {x,y,width,height,cmd:b.dataset.act,color:getComputedStyle(b.querySelector('small')).color,
       cut:b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2,enabled:!b.disabled}
    })
   });
   const [buy,work]=boxes;
   assert.equal(boxes.length,2);assert.equal(buy.cmd,'buy:0:1');assert.equal(work.cmd,kind+':0');
   assert.ok(work.enabled&&buy.x+buy.width<work.x&&work.height>=44&&work.y+work.height<=height&&work.x+work.width<=width&&!work.cut&&!buy.cut,JSON.stringify({width,height,boxes}));
   assert.equal(work.color,'rgb(255, 253, 241)');values.push([work.x,work.y,work.width,work.height]);
   assert.equal(await p.locator('[data-act^="pin:"]').count(),0);
  }
  await p.setViewportSize({width:390,height:844});return values
 };
 await ready();
 const old=await read();assert.equal(old.plan,undefined);assert.equal(old.reserve,12);
 await hit('#list .renovate');const fix=await measure('renovate');
 await hit('#dialog [data-act="renovate:0"]');
 await p.waitForFunction(()=>document.querySelector('#honorNews:not([hidden])')?.textContent.includes('敲下第一锤'));
 assert.equal((await read()).offices[0].h[0].lv,1);
 await hit('#list .renovate');const fit=await measure('finish');
 assert.deepEqual(fit,fix);
 await hit('#dialog [data-act="finish:0"]');assert.equal((await read()).offices[0].h[0].finish,1);
 await p.waitForFunction(()=>document.querySelector('#honorNews:not([hidden])')?.textContent.includes('精装开张'),null,{timeout:14000});
 assert.equal(await p.locator('#honorNews').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 await hit('#list .details');assert.equal(await p.locator('#dialog [data-act="renovate:0"]:disabled').count(),1);
 await hit('#dialog [data-act="close"]');
 const more=E.start(1551);more.money=1e6;
 E.buy(more,0,0,10);E.buy(more,0,0,2);E.improve(more,0,0);E.honors.refresh(more,E);
 await p.addInitScript(({more,key})=>{more.stamp=Date.now();localStorage.setItem(key+'_five',JSON.stringify(more))},{more,key});
 await ready('?both');await hit('#list .renovate');
 const work=p.locator('#dialog .foot .pay:last-child');
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height});await p.waitForTimeout(240);
  const base=await work.boundingBox();
  for(const op of ['finish','renovate']){
   const before=await read();await hit('[data-work="'+op+'"]');
   assert.equal(await work.getAttribute('data-act'),op+':0');assert.deepEqual(await work.boundingBox(),base);
   const after=await read();assert.equal(after.money,before.money);assert.equal(after.offices[0].h[0].finish,more.offices[0].h[0].finish);
   assert.ok(base.y+base.height<=height&&base.x+base.width<=width);
  }
 }
 await hit('[data-work="finish"]');await work.tap();
 const h=(await read()).offices[0].h[0];assert.equal(h.lv,1);assert.equal(h.finish,1);
 assert.deepEqual(errors,[]);console.log(tap?'TapTap':'Web',sizes.length,'viewports passed',JSON.stringify(fit));await p.close()
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{await check(browser);await check(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
