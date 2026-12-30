const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const url=require('url').pathToFileURL(path.resolve(process.argv[2]||'dist/slots.html')).href;
fs.mkdirSync('work/final',{recursive:true});
const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390],[1366,768]];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const errors=[],runs=[],layouts=[],ext=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)});
 p.on('request',r=>{if(r.url().startsWith('http'))ext.push(r.url().slice(0,120))});
 p.setDefaultTimeout(9000);
 const save=()=>fs.writeFileSync('work/final/slots.json',JSON.stringify({errors,runs,layouts,ext}));
 const tap=sel=>p.locator(sel).first().tap();
 try{
  await p.goto(url);await p.waitForSelector('#pickRun[open]');await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:'work/pick.png'});
  for(const slot of ['mirror','r1','r5','r10','new']){
   await p.setViewportSize({width:390,height:844});
   await tap('[data-slot="'+slot+'"]');await tap('#gateLocal');
   await p.waitForSelector('#cash:not(:empty)');await p.waitForTimeout(370);
   const key='rent_trial_037'+(slot==='new'?'':'_'+slot)+'_five';
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const state=await read();
   assert.equal(state.curve,37);assert.equal(state.city,({mirror:1,new:0,r1:1,r5:5,r10:5})[slot]);
   assert.equal(await p.locator('.homeRow .purchase').count(),10);
   assert.equal(await p.locator('#tierDue').count(),0);
   await p.screenshot({path:'work/slot-'+slot+'.png'});
   const t=slot==='mirror'?2:slot==='r1'?4:slot==='new'?0:slot==='r5'?2:8;
   const sel='#list [data-act="buy:'+t+':1"]';
   const before=await p.locator(sel).innerText();
   await tap(sel);
   const after=await read();
   assert.equal(after.lifetime,state.lifetime+1);
   if(slot==='mirror')assert.equal(after.offices[1].h[2].n,121);
   runs.push({slot,runs:after.runs,city:after.city,before,owned:after.lifetime,rate:await p.locator('#rate').innerText()});
   if(await p.locator('#veil:not([hidden])').count())await tap('#dialog [data-act="close"]');
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await p.waitForTimeout(75);
    const layout=await p.evaluate(()=>{
     const $=s=>document.querySelector(s);
     const cut=[];
     for(const n of document.querySelectorAll('#cash,#rate,#list .purchase b,#list .purchase small,#goalTitle,#goalValue,#list .details >span')){
      if(n.scrollWidth>n.clientWidth+3&&n.clientWidth>1)cut.push([n.textContent,n.scrollWidth,n.clientWidth]);
     }
     const rows=[...document.querySelectorAll('#list .homeRow')];
     const overlap=rows.filter(n=>n.querySelector('.details').getBoundingClientRect().right>n.querySelector('.pay').getBoundingClientRect().left+1).length;
     const wallet=$('#cash').getBoundingClientRect(),tabs=$('#tabs').getBoundingClientRect();
     return {cut,overlap,overflow:document.documentElement.scrollWidth-innerWidth,tabs:Math.round(tabs.bottom-innerHeight),left:wallet.left,buttons:rows.length}
    });
    layouts.push({slot,width,height,...layout})
   }
   await p.setViewportSize({width:390,height:844});
   await tap('[data-act=settings]');await tap('[data-act=trialPicker]');
   await p.waitForSelector('#pickRun[open]');console.log(slot,runs.at(-1));
  }
  await tap('[data-slot=mirror]');await p.waitForSelector('#cash:not(:empty)');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rent_trial_037_mirror_five')).offices[1].h[2].n),121);
  assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('rent_street_live_30')||k.startsWith('rent_tap_h5'))),false);
  assert.deepEqual(errors,[]);assert.deepEqual(ext,[]);
  const issues=layouts.filter(a=>a.cut.length||a.overlap||a.overflow||a.tabs>1);
  console.log('layout',issues);assert.deepEqual(issues,[]);assert.equal(layouts.length,35);
 }catch(e){console.log(e);errors.push(String(e));await p.screenshot({path:'work/slots-err.png'});process.exitCode=1}
 finally{save();await b.close()}
})()
