// After building both channels, run with Playwright in an isolated Chromium profile.
// Every platform method is a stub. No real account, ad or leaderboard is used.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const E=require('../src/empire.js');
const url=dir=>pathToFileURL(path.resolve(__dirname,'..',dir,'index.html')).href;
function inject(seed){
 const log=window.log=[];
 window.tap={
  env:{USER_DATA_PATH:'/tmp'},
  getMenuButtonBoundingClientRect(){return {bottom:42}},
  requirePrivacyAuthorize(o){log.push('consent');if(window.deny)o.fail();else o.success()},
  getPrivacySetting(o){log.push('check');o.success({needAuthorization:false})},
  getSetting(o){log.push('profile');o.success({authSetting:{'scope.userInfo':true}})},
  getUserInfo(o){log.push('avatar');o.success({userInfo:{nickName:'小房东'}})},
  getCloudSaveManager(){return {
   getArchiveList(o){log.push('list');o.success({saves:[]})},
   createArchive(o){log.push('upload');o.success({uuid:'sample',fileId:'v1'})}
  }},
  getFileSystemManager(){return {writeFile(o){log.push('write');o.success({})}}},
  getLeaderboardManager(){return {
   submitScores(o){
    log.push('publish:'+o.scores.length);
    o.callback.onSuccess({results:o.scores.map(s=>({...s,scoreResult:{rawScore:s.score}}))})
   },
   loadLeaderboardScores(o){log.push('board');o.callback.onSuccess({scores:[]})}
  }},
  createAchievementManager(){return {registerListener(){},unlockAchievement(){log.push('honor')}}},
  createRewardedVideoAd(){throw Error('Unexpected ad')}
 };
 if(!localStorage.getItem('rent_tap_h5_v1_five')){
  localStorage.setItem('rent_tap_h5_v1_five',JSON.stringify(seed));
  localStorage.setItem('rent_tap_h5_v1:publicRank','yes')
 }
}
async function run(browser){
 const seed=E.start(82,Date.now());
 E.buy(seed,0,0);E.advance(seed,30);seed.adViews=2;
 E.honors.refresh(seed,E);seed.stamp=Date.now();assert.ok(E.valid(seed));
 const p=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(inject,seed);
 const click=q=>p.locator(q).first().click(),wait=q=>p.waitForSelector(q);
 const log=()=>p.evaluate(()=>window.log),act=k=>click('[data-act="'+k+'"]');
 const tick=()=>p.evaluate(()=>window.dispatchEvent(new Event('online')));
 async function ready(){
  await wait('#cash:not(:empty)');
  assert.equal(await p.isVisible('#welcome'),false);
  assert.equal(await p.isVisible('#elsewhere'),false)
 }
 await p.goto(url('tap-dist'));await wait('#welcome[open]');await p.evaluate(()=>document.fonts.ready);
 for(const [width,height] of [[320,568],[360,640],[568,320],[640,360],[844,390],[390,844]]){
  await p.setViewportSize({width,height});
  assert.ok(await p.evaluate(()=>{
   const d=document.getElementById('welcome');
   return d.scrollWidth<=innerWidth&&['gateSave','gateLocal','userTerms','dataTerms'].every(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect();
    return r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el
   })
  }),width+' x '+height)
 }
 assert.equal(await p.locator('#welcome :checked').count(),0);
 assert.equal(await p.isDisabled('#gateSave'),true);
 await p.keyboard.press('Escape');await wait('#welcome[open]');
 await click('#allow-cloud');await click('#dataTerms');await wait('#privacyBody');await p.keyboard.press('Escape');
 assert.ok(await p.isChecked('#allow-cloud'));
 await click('#userTerms');await wait('#termsBody');await click('#gateBack');assert.deepEqual(await log(),[]);
 await click('#gateLocal');await ready();await tick();assert.deepEqual(await log(),[]);
 await p.reload();await ready();await tick();assert.deepEqual(await log(),[]);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('rent_tap_h5_v1_five')).lifetime),seed.lifetime);
 await act('settings');await act('cloud:refresh');await wait('#welcome[open]');assert.deepEqual(await log(),[]);
 await click('#gateClose');await act('privacy');await click('#agree');
 for(const key of ['cloud','rank','honors','avatar'])await click('#allow-'+key);
 await click('#gateSave');
 await p.waitForFunction(()=>window.log.includes('publish:3'));
 assert.deepEqual(await log(),['consent','profile','avatar','list','write','list','upload','honor','publish:3']);
 await p.reload();await ready();await tick();await p.waitForFunction(()=>window.log.includes('avatar'));
 assert.ok(!(await log()).includes('consent'));
 await act('settings');await act('privacy');await click('#gateLocal');
 await p.waitForSelector('#welcome',{state:'hidden'});
 await p.evaluate(()=>{window.log.length=0;window.deny=true});await tick();
 assert.deepEqual(await log(),[]);
 await act('privacy');await click('#agree');await click('#allow-cloud');await click('#gateSave');
 await p.waitForSelector('#welcome',{state:'hidden'});await tick();assert.deepEqual(await log(),['consent']);
 await act('close');await act('ranking');await wait('#rankingList');assert.deepEqual(await log(),['consent','board']);
 await p.goto(url('dist'));await wait('#welcome[open]');assert.equal(await p.locator('#gateList input').count(),0);
 await click('#agree');await click('#gateSave');await ready();await p.reload();await ready();
 assert.deepEqual(await log(),[]);assert.deepEqual(errors,[]);
 console.log('PASS · startup, layouts, local saves, consent, sync, re-entry, revocation, rejection, web')
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
