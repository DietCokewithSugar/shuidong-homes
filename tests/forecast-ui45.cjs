// Against the production web build: a deterministic clock and real DOM taps.
// No game function is exposed to the browser driver and no live endpoints run.
const {chromium}=require('playwright'),E=require('../src/empire'),F=require('../src/forecast');
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const out=process.env.OUT||'work/qa/timing',file=process.argv[2]||'dist/index.html';
fs.mkdirSync(out,{recursive:true});
const errors=[],stats=[];
function make(amount,qty=1,seed=35){
 const s=E.start(seed,1810000000000);E.post(s,10000n*E.S);E.buy(s,0,0,qty);E.buy(s,0,1);
 E.post(s,BigInt(amount)*E.S);E.honors.refresh(s,E);return s
}
async function run(b,w,h,amount,mode=1){
 const id=w+'-'+amount+'-'+mode,s=make(amount,mode===1?1:5),g=F.target(E,s);
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:true});
 p.setDefaultTimeout(10000);
 const hit=async name=>p.locator(name).first().tap(),shot=async name=>p.screenshot({path:path.join(out,id+'-'+name+'.png')});
 p.on('pageerror',e=>errors.push([id,e.message]));p.on('requestfailed',r=>errors.push([id,r.url().slice(0,80)]));
 try{
  await p.addInitScript(s=>{
   const k='rent_street_live_30';let ms=s.stamp;Date.now=()=>ms;
   window.advanceWallClock=n=>{ms+=n};
   localStorage.setItem(k+'_five',JSON.stringify(s));
   localStorage.setItem(k+':consent',JSON.stringify({version:3,agreed:false,cloud:false,rank:false,honors:false,avatar:false}))
  },s);
  await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
  if(mode===1){
   A.equal(await p.locator('#goalTitle').innerText(),'买下西湖公寓');
   A.equal(await p.locator('#goalValue').textContent(),F.time(g.ms));
   await shot('start');
   if(amount===200){
    A.equal(await p.locator('.homeRow.savesTime').count(),1);
    await hit('#mission');
    A.match(await p.locator('#forecast').textContent(),/先买一套老破小/);await p.waitForTimeout(300);await shot('info');await hit('#forecast .shortcut')
   }else{
    A.equal(await p.locator('.homeRow.savesTime').count(),0);
    await hit('#list [data-act="house:1"]')
   }
   const label=await p.locator('#forecast').innerText();
   A.match(label,amount===200?/提前40秒/:/多等7秒/);await p.waitForTimeout(230);await shot('offer');
   await hit('#dialog .foot [data-act="buy:1:1"]')
  }else{
   await hit('[data-act="qty:'+mode+'"]');await shot('bulk');
   await hit('#list [data-listing="0"] .purchase')
  }
  const recorded=await p.evaluate(()=>JSON.parse(localStorage.getItem('rent_street_live_30_five')));
  const pop=await p.locator('.recordTime').count();
  const q=F.receipt(E,recorded,g),msg=await p.locator(pop?'.recordTime':'#message').innerText();
  A.equal(recorded.lifetime-s.lifetime,mode||E.maxBuy(s,0,0));
  A.equal(await p.locator('#goalTitle').textContent(),'买下西湖公寓');
  A(msg.includes(q.seconds===0?'用时相近':(q.seconds>0?'提前 ':'多等 ')+F.duration(Math.abs(q.seconds))),msg);
  await p.waitForTimeout(320);await shot('result');
  const layout=await p.evaluate(()=>{
   const pop=document.querySelector('.recordTime');if(pop){const d=pop.getBoundingClientRect();return d.left>=0&&d.right<=innerWidth&&d.top>=0&&d.bottom<=innerHeight?[]:['timing clipped in reveal']}
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   const el=document.getElementById('message'),bad=[];
   const m=rect('message');
   if(m.left<0||m.right>innerWidth||m.top<0||m.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)bad.push('message outside');
   for(const id of ['goals','walkIn','mapTools','corner','wallet','lens']){
    const box=rect(id);if(box.width&&m.left<box.right&&m.right>box.left&&m.bottom>box.top&&m.top<box.bottom)bad.push('overlap '+id)
   }
   for(const id of ['goalTitle','goalValue','mission']){const q=document.getElementById(id);if(q.scrollWidth>q.clientWidth+1)bad.push('overflow '+id)}
   return bad
  });
  if(layout.length)errors.push([id,layout]);
  if(w===390&&amount===200){
   for(let i=q.to-4;i>0;i-=40){await p.evaluate(sec=>advanceWallClock(sec*1000),Math.min(40,i));await p.waitForTimeout(560)}
   await p.waitForSelector('#mission[data-phase=soon]');await shot('soon');
   await p.evaluate(()=>advanceWallClock(4000));await p.waitForSelector('#mission[data-phase=ready]');await shot('ready');
   const compare=await p.locator('#goalTitle').innerText();
   await hit('#mission');A.match(await p.locator('#forecast').textContent(),/买到学区小楼/);
   await hit('#dialog .foot [data-act="buy:2:1"]');await p.waitForTimeout(410);
   A.match(await p.locator('#message').innerText(),/目标 · 学区小楼/);
   A.notEqual(await p.locator('#goalTitle').innerText(),compare);await shot('next')
  }
  stats.push({id,msg,layout});console.log(id,JSON.stringify(msg),layout)
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
 try{
  for(const [w,h] of [[390,844],[320,568],[360,640],[568,320],[640,360],[844,390],[1280,800]])await run(b,w,h,200);
  await run(b,390,844,880);await run(b,320,568,300,5);await run(b,360,640,710,0);
  A.deepEqual(errors,[])
 }finally{fs.writeFileSync(path.join(out,'timing.json'),JSON.stringify({stats,errors},null,2));await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
