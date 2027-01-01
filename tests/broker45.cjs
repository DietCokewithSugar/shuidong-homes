// Off-screen automated order with a foreground dialog: save immediately,
// defer the show until closing the dialog and return to the original city.
const {chromium}=require('playwright'),path=require('node:path'),A=require('node:assert/strict'),{pathToFileURL}=require('node:url'),E=require('../src/empire');
function init(){
 let s=E.start(991,1810000000000);
 E.post(s,1000000000000n*E.S);
 for(let i=0;i<10;i++)A(E.buy(s,0,i));
 E.honors.refresh(s,E);E.markPeak(s);s=E.rebirth(s,[4,0,0,0,0]);A(E.claimStarter(s));
 E.post(s,1000000000000n*E.S);for(let i=1;i<9;i++)A(E.buy(s,1,i));
 A(E.buy(s,1,8,20));A(E.hire(s,1));A(E.assign(s,1,{budget:90,on:true,target:9,reserve:0}));
 E.honors.refresh(s,E);E.markPeak(s);s.city=0;
 E.advance(s,E.period(s,0)-1);E.honors.refresh(s,E);E.markPeak(s);
 A(E.valid(s));A(!E.complete(s,1));A.equal(s.automatic,0);return s
}
async function run(b){
 const p=await b.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(9000);
 const s=init(),key='rent_street_live_30',snap=async()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key+'_five')),key);
 await p.addInitScript(({s,key})=>{
  let time=s.stamp;Date.now=()=>time;window.nextSecond=()=>{time+=1000};
  if(!localStorage.getItem(key+'_five'))localStorage.setItem(key+'_five',JSON.stringify(s));
  localStorage.setItem(key+':consent',JSON.stringify({version:3,agreed:false,cloud:false,rank:false,honors:false,avatar:false}))
 },{s,key});
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/index.html')).href);
 await p.waitForSelector('#cash:not(:empty)');
 await p.locator('[data-act="settings"]').tap();
 await p.evaluate(()=>nextSecond());
 await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k+'_five')).automatic===1,key);
 const now=await snap();A(E.valid(now));A(E.complete(now,1));
 A(now.honors.got.includes('city1'));A.equal(now.lifetime,s.lifetime+1);A.equal(now.city,0);
 A.equal(await p.locator('#cityFinale').count(),0);
 await p.locator('#dialog .title button').tap();
 await p.waitForSelector('#cityFinale[data-city="1"]');
 await p.locator('#cityFinale button').tap();await p.waitForSelector('#cityFinale',{state:'hidden'});
 A.match(await p.locator('#location').innerText(),/惠州/);
 await p.reload();await p.waitForSelector('#cash:not(:empty)');await p.waitForTimeout(750);
 A.equal(await p.locator('#cityFinale').count(),0);
 const after=await snap();A(E.valid(after));A.equal(after.automatic,1);A.equal(after.lifetime,now.lifetime);
 A.equal(after.honors.got.filter(id=>id==='city1').length,1);
 A.equal(E.cash(after),E.cash(now));A.deepEqual(errors,[]);
 console.log('PASS broker completes Chengdu from Huizhou, single order, single honor, deferred show, restore and reload')
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 try{await run(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
