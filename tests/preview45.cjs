// Exercise the review-only presets through the same controls as the player.
// Neither the web release nor the TapTap build may contain these presets.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),A=require('node:assert/strict');
const file=process.argv[2]||'work/收租街_v0.45.0_投资倒计时与六城地标试玩.html',out=process.env.OUT||'work/qa/review',errors=[];
fs.mkdirSync(out,{recursive:true});
for(const f of ['dist/index.html','tap-dist/index.html'])A.doesNotMatch(fs.readFileSync(f,'utf8'),/practiceRoot|samples:home|新玩法试玩|makeSample\(|rent_street_landmark_preview/);
async function run(b){
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(9000);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e)});
 await p.route(/^https?:/,r=>{errors.push('network');r.abort()});
 await p.addInitScript(()=>{
  let ms=1810000000000;Date.now=()=>ms;
  window.step=n=>{ms+=n};
  for(const key of ['rent_street_live_30_five','rent_tap_h5_v1_five'])localStorage.setItem(key,'guard')
 });
 const tap=async a=>p.locator('[data-act="'+a+'"]').first().tap(),get=async()=>JSON.parse(await p.evaluate(()=>localStorage.getItem('rent_street_landmark_preview_045_five')));
 const select=async()=>{await tap('settings');await tap('samples:home')};
 const shot=async id=>{await p.waitForTimeout(405);await p.screenshot({path:path.join(out,id+'.png')})};
 await p.goto(pathToFileURL(path.resolve(file)).href);
 if(await p.locator('#gateLocal').isVisible())await p.locator('#gateLocal').tap();
 await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
 await tap('buy:0:1');const original=await get();A.equal(original.lifetime,1);
 await select();await shot('pick');
 for(const code of ['invest','wait']){
  await tap('samples:'+code);await tap('house:1');await shot(code);
  await p.locator('#dialog [data-act="buy:1:1"]').tap();await shot(code+'-paid');
  A.match(await p.locator('#message').innerText(),code==='invest'?/提前 40秒/:/多等 7秒/);
  await select()
 }
 for(let c=0;c<6;c++){
  await tap('samples:'+c);await shot('fund-'+c);A.equal(await p.locator('#goalValue').textContent(),'约8秒');
  await p.evaluate(()=>step(4000));await p.waitForFunction(()=>document.querySelector('#goalValue').textContent==='约4秒');
  await p.evaluate(()=>step(4000));await p.waitForSelector('#mission[data-phase=ready]');await shot('ready-'+c);
  await tap('buy:9:1');await p.waitForSelector('#cityFinale[data-city="'+c+'"]');
  await p.waitForTimeout(1170);await shot('final-'+c);
  await p.locator('#cityFinale button').tap();await p.waitForSelector('#cityFinale',{state:'hidden'});
  A.deepEqual(await get(),original);console.log('preview city',c,'ok');
  await select()
 }
 await tap('samples:back');await p.waitForTimeout(500);A.equal((await get()).lifetime,1);
 await select();await tap('samples:invest');await tap('buy:1:1');await p.reload();
 await p.waitForSelector('#cash:not(:empty)');A.equal((await get()).lifetime,1);
 A.equal(await p.evaluate(()=>['rent_street_live_30_five','rent_tap_h5_v1_five'].every(k=>localStorage.getItem(k)==='guard')),true);
 A.deepEqual(errors,[]);console.log('PASS 8 presets, return, reload, save isolation, no network, release separation')
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 try{await run(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
