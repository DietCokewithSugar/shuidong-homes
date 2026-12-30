// Run after building web and TapTap. Isolated test contexts only.
// Optionally pass a pre-fix page as the first argument to reproduce the regression.
const E=require('../src/empire'),{chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const sizes=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]];
function oldSave(kind,c){
 const s=E.start(145,Date.now());s.runs=s.frontier=5;s.quiet=true;
 while(s.offices.length<=c){
  const i=s.offices.length-1;
  s.money=s.earned=s.offices[i].earned=E.price(s,i,9)*100;
  for(let j=0;j<10;j++)assert(E.buy(s,i,j));
  assert(E.open(s,i+1))
 }
 s.city=c;
 if(kind==='classic'||kind==='pre35')delete s.curve;
 if(kind==='classic'){delete s.frontier;delete s.mapSeed}
 if(kind==='v35')s.curve=35;
 if(c===0)s.money=1e12;
 assert(E.valid(s));return s
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--disable-dev-shm-usage','--disable-gpu']});
 const profiles=[['dist/index.html','rent_street_live_30'],['tap-dist/index.html','rent_tap_h5_v1']];
 if(process.argv[2])profiles.unshift([process.argv[2],'rent_street_live_30',true]);
 let cases=0;
 try{
  for(const [file,ns,base] of profiles){
   for(const [i,kind] of (base?['classic','pre35']:['classic','pre35','classic','pre35','classic','pre35','v35','v37','fresh']).entries()){
    const c=base||i>=6?1:i, [width,height]=sizes[i%6];
    const s=kind==='fresh'?null:oldSave(kind,c),key=ns+'_five';
    const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    p.setDefaultTimeout(4500);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    try{
     if(s)await p.addInitScript(({key,s})=>{if(!localStorage.getItem(key)){s.stamp=Date.now();localStorage.setItem(key,JSON.stringify(s))}},{key,s});
     await p.goto(require('url').pathToFileURL(path.resolve(file)).href);
     await p.locator('#gateLocal').tap();
     await p.waitForSelector('#list .homeRow');
     await p.evaluate(()=>document.fonts.ready);
     const rows=p.locator('#list .homeRow'),count=await rows.count(),due=await p.locator('#tierDue').count();
     console.log(file,kind,width,height,c,count,due);
     if(base){assert.equal(count,1);assert.equal(due,1);continue}
     assert.equal(count,10);assert.equal(due,0);
     assert.doesNotMatch(await p.locator('body').innerText(),/本城累计租金|解锁公司|公会|抽卡/);
     const layout=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('#tabs').getBoundingClientRect().bottom-innerHeight]);
     assert(layout.every(n=>n<=1));
     if(!s){await p.locator('#tabs [data-act="tab:cities"]').tap();assert.equal(await p.locator('#menu').getAttribute('data-tab'),'cities');cases++;continue}
     const index=c===1?4:9,btn=p.locator('#list [data-act="buy:'+index+':1"]');
     await btn.scrollIntoViewIfNeeded();await btn.tap();
     const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
     const after=await read();
     assert.equal(after.city,c);assert.equal(after.offices[c].h[index]?.n,1);
     assert.equal(after.lifetime,s.lifetime+1);assert.equal(after.runs,s.runs);
     assert.equal(after.offices[c].h.filter(Boolean).length,1);
     await p.reload();await p.waitForSelector('#list .homeRow');
     assert.equal((await read()).offices[c].h[index].n,1);assert.equal(await rows.count(),10);
     assert.deepEqual(errors,[]);cases++
    }finally{await p.close()}
   }
  }
  assert.equal(cases,18);console.log('PASS',cases)
 }finally{await b.close()}
})()
