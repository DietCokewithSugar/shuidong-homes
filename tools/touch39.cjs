// Drive the built, offline game using only hit-testable UI controls.
// Date.now and the normal interval schedule run in simulated foreground time.
// The engine is never accessed by the driver. Read the game's own persisted
// checkpoints after transactions to independently check what was bought.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const dir=process.env.OUT||'work/ui',file=process.argv[2]||'dist/index.html',laps=Number(process.argv[3]||11);
fs.mkdirSync(dir,{recursive:true});
async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errs=[],log=[],cities=[];
 p.on('pageerror',e=>{errs.push(String(e));console.error(e.message)});
 p.on('console',msg=>{if(msg.type()==='error')errs.push(msg.text())});
 p.on('requestfailed',r=>errs.push(r.url().slice(0,80)));
 p.setDefaultTimeout(7000);
 const save=()=>fs.writeFileSync(dir+'/browser.json',JSON.stringify({file,seed:390514,errs,cities,log}));
 await p.addInitScript(()=>{
  // Reproducible opening seed only, before starting a new game.
  const rng=crypto.getRandomValues.bind(crypto);let fresh=true;
  crypto.getRandomValues=a=>{if(fresh&&a instanceof Uint32Array&&a.length===1){fresh=false;a[0]=390514;return a}return rng(a)};
  let now=1810000000000;
  Date.now=()=>now;
  const tasks=[],base=window.setInterval;
  window.setInterval=(cb,d,...args)=>{
   if([400,1500,5000].includes(d)){tasks.push({cb,d,due:now+d});return -tasks.length}
   return base(cb,d,...args)
  };
  window.elapse=sec=>{
   while(sec>0){
    const n=Math.min(sec,4);now+=n*1000;sec-=n;
    for(const item of tasks)if(item.due<=now){item.cb();item.due=now+item.d}
   }
  };
  window.snapshot=()=>JSON.parse(localStorage.getItem('rent_street_live_30_five'));
 });
 try{
  await p.goto(require('url').pathToFileURL(path.resolve(file)).href);
  assert.equal(await p.locator('#pickRun').count(),0);
  await p.locator('#gateLocal').tap();
  await p.waitForSelector('#cash:not(:empty)');
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('#list [data-act="buy:0:1"]').tap();
  await p.waitForTimeout(150);
  const opening=await p.evaluate(()=>snapshot());assert.equal(opening.lifetime,1);
  log.push(['tap',0,0,'buy:0:1',opening.money,opening.lifetime]);
  let last=null;
  for(let i=0;i<5000;i++){
   const steps=await p.evaluate((i)=>{
    function decide(i){
    const $=s=>document.querySelector(s);
    const state=snapshot(),before=state.lifetime;
    const rec={r:state.runs,c:state.city,t:state.time};
    function hit(el){
     if(!el||el.disabled)throw Error('Unavailable '+el?.outerHTML?.slice(0,150));
     el.scrollIntoView({block:'center',behavior:'instant'});
     const b=el.getBoundingClientRect(),x=b.x+b.width*.5,y=b.y+b.height*.5;
     const top=document.elementFromPoint(x,y);
     if(!el.contains(top))return {...rec,blocked:el.dataset.act,by:top?.outerHTML?.slice(0,120),x,y};
     const cmd=el.dataset.act,offer=el.querySelector('small')?.textContent||'';
     el.click();
     const after=snapshot();
     if(cmd?.startsWith('buy:')&&after.lifetime-before!==Number(cmd.split(':')[2]))throw Error('Rejected purchase '+cmd);
     return {...rec,cmd,offer,cash:after.money,units:after.lifetime};
    }
    if(!$('#veil').hidden)return hit($('#dialog .foot [data-act^="renovate:"]:not(:disabled),#dialog .foot [data-act^="finish:"]:not(:disabled)')||$('#dialog [data-act="close"]')||$('#dialog button'));
    if($('#restart'))return {...rec,hold:true};
    const goal=$('#mission');
    if(goal.dataset.kind==='starter'){if(state.money!==0||!state.starter)throw Error('nonzero start');return hit(goal)}
    if(goal.dataset.kind==='full'||goal.dataset.kind==='prestige'||goal.dataset.kind==='open')return {...rec,gate:goal.dataset.kind};
    if($('#menu').dataset.tab!=='houses')return hit($('#tabs [data-act="tab:houses"]'));
    // Decide using the current screen, no calls into the economic model.
    const rows=Array.from(document.querySelectorAll('#list .homeRow'));
    if(rows.length!==10||$('#tierDue'))throw Error('Unexpected property lock');
    const enabled=rows.filter(r=>!r.querySelector('.purchase').disabled);
    const fresh=enabled.filter(r=>/买下即出租|本轮待购/.test(r.textContent));
    const tip=$('#list .isPick .dealTip'),qty=$('#head .selected')?.dataset.act||'qty:1';
    if(tip&&/推荐翻新|推荐精装/.test(tip.textContent))return hit(tip.closest('.homeRow').querySelector('.renovate'));
    if(qty==='qty:1'&&!fresh.length&&$('#head [data-act="qty:5"]')&&i%3===0){
     const best=enabled.find(r=>r.classList.contains('isPick'));
     if(best&&Number(best.querySelector('.purchase').dataset.cost)*6.5<=state.money)return hit($('#head [data-act="qty:5"]'))
    }
    if(qty!=='qty:1'&&(!enabled.length||rows.some(r=>/买下即出租|本轮待购/.test(r.textContent)&&!r.querySelector('.single')?.hidden)))return hit($('#head [data-act="qty:1"]'));
    const desired=fresh.at(-1)||enabled.find(r=>r.classList.contains('isPick'))||enabled.at(-1);
    if(!desired)return {...rec,wait:true};
    return hit(desired.querySelector('.purchase'))
    }
    const series=[];
    for(let j=0;j<16;j++){
     const a=decide(i+j);series.push(a);
     if(a.hold||a.gate||a.blocked)break;
     elapse(a.wait?10:/^(qty|house)/.test(a.cmd)?2:7+((i+j)%6))
    }
    return series
   },i);
   for(const step of steps){
   const id=step.r+'-'+step.c;
   if(step.blocked){
    if(last===step.blocked)throw Error(JSON.stringify(step));
    last=step.blocked;await p.waitForTimeout(500);continue
   }
   last=null;
   if(step.hold){
    const box=await p.locator('#restart').boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.waitForTimeout(1080);await p.mouse.up();
    const after=await p.evaluate(()=>snapshot());assert.equal(after.runs,step.r+1);assert.equal(after.book.cash,'0');assert.equal(after.money,0);assert.equal(after.starter,true);log.push(['hold',id,after.runs,after.money]);continue
   }
   if(step.gate){
    fs.writeFileSync(dir+'/done-'+id+'.json',JSON.stringify(await p.evaluate(()=>snapshot())));const item=await p.evaluate(()=>{const s=snapshot();return {r:s.runs,c:s.city,sec:s.time,elapsed:s.time-s.offices[s.city].opened,owned:s.offices[s.city].h.map(h=>h?.n||0),total:s.lifetime,rate:document.querySelector('#rate').textContent,cash:s.money}});
    assert.equal(item.owned.filter(Boolean).length,10);cities.push(item);
    console.log(id,item.sec,item.rate,item.total);
    if(step.c===step.r||step.r===10)await p.screenshot({path:dir+'/'+id+'.png'});
    save();
    if(step.gate!=='open'&&step.r+1===laps)break;
    await p.waitForTimeout(55);
    await p.locator(step.gate==='full'?'#tabs [data-act="tab:talents"]':'#mission').tap();
    await p.evaluate(()=>elapse(4));continue
   }
   if(step.cmd)log.push([id,step.t,step.cmd,step.offer,step.cash,step.units]);
   if(i%100===0&&step===steps[0])console.log('step',i,id,step.t,step.cmd);
   }
   if(cities.at(-1)?.r===laps-1&&cities.at(-1).c===Math.min(5,laps-1))break;
  }
  save();assert.equal(cities.length,laps);
  assert.deepEqual(errs,[]);console.log('PASS',cities.length,log.length)
 }catch(e){console.error(e);errs.push(String(e));save();await p.screenshot({path:dir+'/failed.png'});process.exitCode=1}
 finally{await b.close()}
}
run()
