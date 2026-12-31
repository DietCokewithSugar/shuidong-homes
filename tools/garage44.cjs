const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=process.env.OUT||'work/garage44',file=process.argv[2]||'dist/index.html';
fs.mkdirSync(dir,{recursive:true});
const dimensions=[[320,568],[360,640],[390,844],[568,320],[640,360],[844,390],[1280,800]];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const fails=[],log=[];
 try{
  for(const [width,height] of dimensions){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:width===390?'no-preference':'reduce'});
   p.on('pageerror',e=>{fails.push(e.message);console.error(e.message)});
   p.on('console',msg=>{if(msg.type()==='error')fails.push(msg.text())});
   p.setDefaultTimeout(6500);
   const shot=async(k,wait=260)=>{
    await p.waitForTimeout(wait);
    const z=await p.evaluate(()=>{
     const first=sel=>document.querySelector(sel),box=sel=>first(sel)?.getBoundingClientRect(),shown=!first('#veil').hidden;
     const scope=shown?'#dialog':'#play',cut=[];
     for(const el of document.querySelectorAll(scope+' button,'+scope+' b,'+scope+' small,'+scope+' span')){
      if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+2&&el.getBoundingClientRect().width>1&&!el.closest('.homeRow,.art,#goals,#wallet,.rankInfo'))cut.push([el.tagName,el.textContent.slice(0,30),el.clientWidth,el.scrollWidth]);
     }
     const tabs=[...document.querySelectorAll('#tabs button')].map(a=>a.getBoundingClientRect());
     const draw=box('#dialog .carBar'),list=box('#dialog .content')||box('#list'),corner=box('#corner'),tools=box('#mapTools');
     return {cut,spill:Math.max(0,(draw?.bottom||0)-list.bottom),tabs:Math.max(...tabs.map(r=>r.width))-Math.min(...tabs.map(r=>r.width)),overlap:[...document.querySelectorAll('#mapTools button')].some(b=>{const x=b.getBoundingClientRect();return x.width&&corner.right>x.left&&corner.bottom>x.top&&x.bottom>corner.top})}
    });
    log.push({width,k,...z});if(z.cut.length||z.spill>1||z.overlap||z.tabs>1){console.log(width,k,z);fails.push({width,k,...z})}
    if(k==='ten'){
     const title=await p.locator('#title').evaluate(e=>{
      const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+5,r.top+r.height/2))
     });
     assert(title,'Result title covered on '+width)
    }
    await p.screenshot({path:dir+'/'+width+'-'+k+'.png'})
   };
   const hit=sel=>p.locator(sel).first().tap(),a=cmd=>'[data-act="'+cmd+'"]',d=cmd=>hit('#dialog '+a(cmd)),tap=cmd=>hit('#play '+a(cmd)),close=()=>d('close');
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('_five')))));
   await p.goto(require('url').pathToFileURL(path.resolve(file)).href);
   await hit('#gateLocal');await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
   assert.equal(await p.locator(a('tab:cities')).count(),0);
   await tap('buy:0:1');assert.equal((await read()).garage.keys,10);
   assert.equal(await p.locator('#tabs button').count(),4);assert.equal(await p.locator(a('tab:garage')).count(),0);
   await shot('map');await tap('car:home');await shot('bay',width===390?2450:140);
   if(width!==390)await p.evaluate(()=>{Math.random=()=>0.0081});
   await d('car:draw:10');
   if(width===390){
    await p.waitForSelector('#garagePremiere');await p.waitForTimeout(290);await p.screenshot({path:dir+'/launch.png'});
    await p.waitForTimeout(890);await p.screenshot({path:dir+'/impact.png'});
    await p.waitForSelector('#garagePremiere',{state:'detached'});
   }
   await shot('ten',width===390?850:110);let g=(await read()).garage;assert.equal(g.keys,5);assert.equal(g.log.length,10);assert.equal(g.log.at(-1).id%6,3);
   await hit('#dialog [data-act^="car:equip:"]');assert((await read()).garage.active>=0);
   await hit('#landlord');await shot('profile');await d('car:home');await shot('profile-bay');await d('car:owned');await shot('garage');
   await d('car:filter:1');await shot('catalog');
   await p.selectOption('#pickQuality','6');await p.selectOption('#pickBody','20');await d('car:detail:119');await shot('car');
   await d('car:return');await d('car:rank');await shot('board');await close();
   await hit('#location');await shot('cities');await close();
   await tap('car:home');await d('car:keys');await shot('tasks');await d('car:daily');assert.equal((await read()).garage.keys,15);
   await d('car:draw:1');
   if(width===390){await hit('#garagePremiere [data-act="car:skip"]');await p.waitForSelector('#garagePremiere',{state:'detached'})}
   assert.equal((await read()).garage.keys,14);await close();
   await tap('car:home');await d('car:rules');await shot('rules');await d('car:keys');await shot('keys');await close();
   await tap('car:home');await d('car:shop');await shot('shop');
   if(width!==390){
    await d('car:ask:-1');await shot('confirm');await d('car:scrap:-1');await shot('scrap');
    let u=(await read()).garage;assert.equal(u.shards,18);assert.equal(u.owned.length,2);assert.equal(u.seen.length,2);
    await d('car:convert:1');await shot('converted');
    assert.equal((await read()).garage.shards,8)
   }
   await close();await p.reload();await p.waitForSelector('#cash:not(:empty)');assert.equal((await read()).garage.keys,width===390?14:15);
   await p.close();console.log(width,'ok')
  }
  assert.deepEqual(fails,[])
 }finally{fs.writeFileSync(dir+'/layout.json',JSON.stringify({fails,log},null,1));await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
