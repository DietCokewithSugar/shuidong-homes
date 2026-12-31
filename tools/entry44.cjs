// Real taps on both entry points. Each page uses a fresh, local-only save.
// In the platform harness, emulate only menu height and empty leaderboards.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),A=require('node:assert/strict');
const E=require('../src/empire'),{chromium}=require('playwright');
const preview=process.argv[2]||'work/收租街_v0.44.0_快捷车库试玩.html';
const dir=process.env.OUT||'work/entry44';
fs.mkdirSync(dir,{recursive:true});
const seed=E.start(74); E.honors.refresh(seed,E); E.post(seed,10n**16n*E.S);
A(E.buy(seed,0,0,25));for(let i=1;i<5;i++)A(E.buy(seed,0,i,1));
E.honors.refresh(seed,E); E.markPeak(seed); A(E.valid(seed));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined),args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 const errors=[];
 async function check(w,h,tap){
  const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(5600);
  const id=(tap?'tap':'preview')+w;
  p.on('pageerror',err=>errors.push([id,err.message]));
  const hit=selector=>p.locator(selector).first().tap(),a=act=>'[data-act="'+act+'"]',d=act=>hit('#dialog '+a(act)),close=()=>d('close');
  const view=()=>p.evaluate(()=>[document.querySelector('#menu').dataset.tab,document.querySelector('#list').scrollTop,document.querySelector('#deck').classList.contains('folded')]);
  const snapshot=name=>p.screenshot({path:dir+'/'+id+'-'+name+'.png'});
  const keys=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('_five')))).garage.keys);
  const home=async()=>{
   await p.waitForSelector('#dialog.garageHome .garageBay');
   const info=await p.evaluate(()=>{
    const d=document.getElementById('dialog'),q=d.querySelector('.content'),r=d.getBoundingClientRect();
    return [d.innerText,q.scrollHeight-q.clientHeight,r.left,r.top,innerWidth-r.right,innerHeight-r.bottom,[...d.querySelectorAll('button')].filter(button=>{
     const u=button.getBoundingClientRect();return !button.contains(document.elementFromPoint(u.x+u.width/2,u.y+u.height/2));
    }).map(b=>b.dataset.act)]
   });
   A(info[1]<=1,id+' scroll '+info[1]);A(info.slice(2,6).every(v=>v>=-1),id+' outside');A.deepEqual(info[6],[],id+' covered controls '+info[6]);
   return info[0]
  };
  const map=async()=>{
   const problems=await p.evaluate(()=>{
    const boxes=[...document.querySelectorAll('#mapTools button,#corner button,#landlord,#wallet button,#lens,#walkIn')].filter(n=>n.offsetWidth);
    const bounds=boxes.map(n=>n.getBoundingClientRect()),bad=[];
    boxes.forEach((n,i)=>{
     const a=bounds[i],label=n.id||n.dataset.act;
     if(a.left<0||a.right>innerWidth+1||!n.contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2)))bad.push('blocked '+label);
     if(n.closest('#mapTools')&&(a.width<44||a.height<44))bad.push('small '+label);
     for(let j=0;j<i;j++){
      const b=bounds[j];
      if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)bad.push([label,boxes[j].id||boxes[j].dataset.act])
     }
    });
    const max=document.querySelector('#head [data-act="qty:0"]');
    if(max?.offsetWidth){
     const r=max.getBoundingClientRect(),h=document.querySelector('#head').getBoundingClientRect();
     if(r.right>h.right+1||!max.contains(document.elementFromPoint(r.right-3,r.y+r.height/2)))bad.push('clipped max quantity')
    }
    return bad
   });
   A.deepEqual(problems,[],id+' '+JSON.stringify(problems))
  };
  try{
   if(tap)await p.addInitScript(s=>{
    window.tap={getMenuButtonBoundingClientRect:()=>({bottom:39}),getLeaderboardManager:()=>({
     loadLeaderboardScores({success}){success({leaderboard:{},scores:[]})}
    })};
    s.stamp=Date.now();
    localStorage.setItem('rent_tap_h5_v1_five',JSON.stringify(s));
    localStorage.setItem('rent_tap_h5_v1:consent',JSON.stringify({version:3,agreed:true,cloud:false,rank:false,honors:false,avatar:false}))
   },seed);
   await p.goto(pathToFileURL(path.resolve(tap?'tap-dist/index.html':preview)).href);
   if(!tap)await hit('#gateLocal');
   await p.waitForSelector('#cash:not(:empty)');await p.evaluate(()=>document.fonts.ready);
   await p.waitForTimeout(230);await snapshot('map');await map();
   A.deepEqual(await p.locator('#tabs button').evaluateAll(xs=>xs.map(x=>x.dataset.act)),['tab:houses','tab:agents','tab:album','tab:talents']);
   await hit('#mapTools '+a('settings'));A.equal(await p.locator('#title').textContent(),'设置');await close();
   await hit('#garageButton');const initial=await home();await snapshot('home');await close();
   await hit('#landlord');await hit('#dialog .passGarage');A.equal(await home(),initial);
   if(!tap){
    await d('tab:houses');await hit('#play '+a('buy:0:1'));A.equal(await keys(),10);
    A.equal(await p.locator('#garageButton').getAttribute('data-mark'),'ten');
    await hit('#garageButton');await d('car:draw:10');await p.waitForSelector('#dialog .drawTiles');
    await hit('#dialog .garageBack');await home();await close();
    A.equal(await keys(),5);A.equal(await p.locator('#garageButton').getAttribute('data-mark'),'dot');
    await hit('#landlord');await hit('#dialog .passGarage');await d('car:keys');await d('car:daily');await home();await close();
    A.equal(await keys(),15);A.equal(await p.locator('#garageButton').getAttribute('data-mark'),'ten')
   }else await close();
   const before=await keys();
   await hit('#tabs '+a(tap?'tab:album':'tab:talents'));
   await p.locator('#list').evaluate(el=>el.scrollTop=123);await p.waitForTimeout(80);
   const menu=await view();A.equal(menu[0],tap?'album':'talents');
   await hit('#garageButton');await home();await d('car:owned');await hit('#dialog .foot '+a('car:home'));
   await home();await d('car:rank');await p.waitForSelector('#dialog.worldRanks');
   if(tap){await d('board:1');await d('board:3')}
   await hit('#dialog .garageBack');await home();await close();A.deepEqual(await view(),menu);
   await hit('#fold');await p.waitForTimeout(200);await map();
   await hit('#garageButton');await home();await d('car:rules');await hit('#dialog .garageBack');await close();
   A.equal((await view())[2],true);await hit('#fold');await p.waitForTimeout(200);A.deepEqual(await view(),menu);
   A.equal(await keys(),before);console.log(id,'PASS',menu[0],menu[1])
  }catch(e){await snapshot('issue');throw e}finally{await p.close()}
 }
 try{
  for(const [w,h] of [[320,568],[568,320],[390,844]])await check(w,h,false);
  for(const [w,h] of [[900,671],[1280,800],[320,568],[360,640],[390,844],[568,320],[609,320],[610,320],[640,360],[844,390]])await check(w,h,true);
  A.deepEqual(errors,[]);console.log('entry tests passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
