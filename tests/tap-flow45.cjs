// Optional browser test. Run with Playwright after npm run build:tap:street.
// All requests stay in this isolated context. No live TapTap endpoint is used.
const A=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const E=require('../src/empire'),H=E.honors,{journey,refresh}=require('./bot39.cjs');
const url=pathToFileURL(path.resolve(process.argv[2]||'tap-dist/index.html')).href;
const errors=[],ids=keys=>keys.filter(key=>H.tap.includes(H.byId.get(key))).map(key=>'szj_'+key).sort();
const snapshots=[];
journey('idle',391221,6,s=>{
 if(!s.runs){A(E.redeemSeals(s,[2,...Array(11).fill(0)]));refresh(s)}
 snapshots.push(structuredClone(s))
});
function fixture(c){
 let s;
 if(!c)s=E.start(10,1);
 else {
  const prev=snapshots[c-1],skills=prev.skills.slice();
  skills[[2,3,0,1,4][c-1]]=4;
  s=E.rebirth(prev,skills);A(E.claimStarter(s))
 }
 // Jump to the last purchase without modifying the packaged game's code.
 E.post(s,E.S*10n**14n);s.sound=false;s.music=false;
 for(let t=c?1:0;t<9;t++)A(E.buy(s,c,t));
 refresh(s);
 A(!s.honors.got.includes('city'+c));A.equal(E.types(s),9);A(E.valid(s));return s
}
async function play(b,w,h,c,allowed){
 const s=c<6?fixture(c):snapshots[6];
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(11000);
 p.on('pageerror',err=>errors.push([w,h,c,err.message]));
 await p.route(/^https?:/,r=>{errors.push(['network',r.request().url()]);r.abort()});
 await p.addInitScript(({s,allowed})=>{
  window.sent=[];window.managers=[];
  window.tap={
   getPrivacySetting({success}){success({needAuthorization:false})},
   createAchievementManager({toastEnable}){
    managers.push(toastEnable);
    let listener;
    return {registerListener:l=>listener=l,unlockAchievement({achievementId}){
     sent.push(achievementId);
     queueMicrotask(()=>{
      listener.onAchievementSuccess(70001,{achievementId});
      listener.onAchievementSuccess(70001,{achievementId})
     })
    },showAchievements(){}}
   }
  };
  s.stamp=Date.now();
  localStorage.setItem('rent_tap_h5_v1_five',JSON.stringify(s));
  localStorage.setItem('rent_tap_h5_v1:consent',JSON.stringify({version:3,agreed:true,cloud:false,rank:false,honors:allowed,avatar:false}))
 },{s,allowed});
 const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rent_tap_h5_v1_five')));
 const drain=async()=>{
  for(let i=0;i<8;i++)await p.evaluate(()=>dispatchEvent(new Event('online')));
  const data=await get();A(E.valid(data));
  A.deepEqual(await p.evaluate(()=>window.managers),allowed?[false]:[]);
  A.deepEqual((await p.evaluate(()=>window.sent)).sort(),allowed?ids(data.honors.got):[]);
  return data
 };
 try{
  await p.goto(url);await p.waitForSelector('#cash:not(:empty)');await drain();
  if(c<6){
   await p.locator('#list [data-act="buy:9:1"]').tap();
   const data=await get();A(E.complete(data));A(data.honors.got.includes('city'+c));
   await p.waitForSelector('#cityFinale button');
   A.equal(await p.getAttribute('#cityFinale','data-city'),String(c));
   A(!(await p.locator('#honorNews').isVisible()));
   if(c%2===0)await p.locator('#cityFinale button').tap();
   await p.waitForSelector('#cityFinale',{state:'hidden'});
   if(await p.locator('#dialog [data-act="close"]').first().isVisible())await p.locator('#dialog [data-act="close"]').first().tap();
   await p.waitForFunction(title=>{
    const n=document.getElementById('honorNews');return !n.hidden&&n.innerText.includes(title)
   },H.byId.get('city'+c).title,{timeout:16000});
   const after=await drain();A.equal(after.honors.got.filter(k=>k==='city'+c).length,1);
   A.equal(after.lifetime,data.lifetime);A.deepEqual(after.totalGrades,data.totalGrades)
  }else{
   const data=await drain();A.equal(ids(data.honors.got).length,20)
  }
  console.log({w,h,c,allowed,submitted:await p.evaluate(()=>window.sent.length)})
 }catch(err){
  console.error(await p.evaluate(()=>document.body.innerText.slice(0,1000)),errors);throw err
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390],[320,568],[390,844]];
  for(const [c,[w,h]] of sizes.entries())await play(b,w,h,c,c!==7);
  A.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
