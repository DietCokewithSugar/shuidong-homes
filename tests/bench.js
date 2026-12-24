// Local harness only. Never include with a release.
window.inspect6=()=>({...District.metrics(),name:CITY[s.city].name,width:$('atlas').width,height:$('atlas').height});
window.fill6=c=>{
 s.city=c;District.init(c);s.money=9e10;
 const list=localHomes5(c);for(let i=list.length;i<28;i++){
  const p=E.gen(s,c,[15,10,8,13,14,1,2,11][i%8],'own',i%8,3);
  s.offers[c].push(p);E.acquire(s,p.id,E.best(p))
 }
 draw()
};
window.rotate6=()=>District.control('right',true);
window.reset6view=()=>District.control('home');
window.extra6=()=>{let p=E.gen(s,s.city,11,'own',0,4);s.offers[s.city].push(p);E.acquire(s,p.id,E.best(p));draw()};

window.verifyPortfolio7=()=>{
 const disk=P.load();
 return !!disk&&!s.demo6&&disk.deals.length===s.deals.length&&disk.deals.length>=2&&
  E.totals(disk).net===E.totals(s).net&&disk.deals.every((p,i)=>p.id===s.deals[i].id)
};

// Fixed samples belong only to the local animation test page.
function theatre(k=2,r=4){
 const names=['常见','优选','稀有','典藏','传世'];
 panel('出场动画预览',`<div class="tryScene5">${k===1?face(1,'sampleActor5'):house({t:[0,3,9,10,15][r],starter:!r,lv:0},'sampleModel5')}</div>
 <div class="demoTabs5">${[2,1].map(i=>btn('theatre:'+i+':'+r,i===1?'租客':'房产','chip '+(k===i?'on':''))).join('')}</div>
 <div class="demoTabs5">${names.map((n,i)=>btn('theatre:'+k+':'+i,n,'chip '+(i===r?'on':''))).join('')}</div>
 ${note('这里展示样例。预览不消耗游戏币，也不会修改房源、租客或保底。')}`,'演示 · 与经营进度分开',btn('close','回到经营')+btn('sample5:'+k+':'+r,'播放'+names[r]+(k===1?'租客':'房产'),'primary'))
}
function sample5(k,r){
 const demo=k===1?{name:'许禾',job:'绘本画师',r,face:1,f:4}:{t:[0,3,9,10,15][r],lv:0,starter:!r,r,name:['下塘旧屋','沿街阁楼','栖霞里','枫庭别院','云端公馆'][r],room:[102,306,308,701,3601][r],area:[22,45,165,245,540][r],tags:[[],[1],[7],[5,10],[6,10,11]][r]};
 perform5(demo,k,()=>go('theatre',k,r))
}

if(location.hash==='#reveal'){
 renderers.theatre=theatre;
 document.addEventListener('click',ev=>{
  const cmd=ev.target.closest('button[data-do]')?.dataset.do;if(!cmd)return;
  const [k,a,b]=cmd.split(':');
  if(k==='sample5'||k==='theatre'){
   ev.stopImmediatePropagation();
   if(k==='sample5')sample5(+a,+b);else go(k,+a,+b)
  }
 },true);
 go('theatre',2,4)
}

window.verifyPrices8=()=>{
 if(!s.demo6||screenName!=='assets')return false;
 const rows=Array.from($('sheet').querySelectorAll('.homeRow8'));
 const canvases=rows.map(r=>r.querySelector('.geo6')),was=rows.map(r=>r.querySelector('.value8').textContent);
 s.month+=4;updateAppraisals8();
 const updated=rows.some((row,i)=>{
  const price=row.querySelector('.value8'),p=s.deals.find(d=>d.id===Number(row.dataset.do.split(':')[1]));
  return price.textContent!==was[i]&&price.textContent===cash(M.appraisal(s,p))&&
    (matchMedia('(prefers-reduced-motion: reduce)').matches||!!price.querySelector('game-face')?.getAnimations().length)
 });
 updateAppraisals8();
 return updated&&canvases.every(c=>c.isConnected)
};
window.checkCities8=()=>{
 if(!s.demo6||screenName!=='assets')return false;
 const city=s.city,next=(city+1)%5;
 s.city=next;
 const p=E.gen(s,next,1,'own',0,1);
 s.offers[next].push(p);
 if(!E.acquire(s,p.id,E.best(p)))return false;
 s.city=city;refresh(false);
 $('places8').value=next;$('places8').onchange({target:$('places8')});
 const row=$('sheet').querySelector('.homeRow8');
 return s.city===city&&row.dataset.do==='manage:'+p.id&&row.querySelector('.tenant8').textContent==='自动招租'&&
  $('sheet').querySelectorAll('.homeRow8').length===1
};
window.verifyRoll9=()=>{
 const demo=document.createElement('strong');
 document.body.append(demo);
 try{
  Numbers8.amount(demo,'¥10,000');
  const old=Array.from(demo.children,n=>n.firstChild);
  Numbers8.amount(demo,'¥10,100');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onlyHundreds=()=>demo.textContent==='¥10,100'&&(reduced?!demo.querySelector('game-digit'):
    demo.querySelectorAll('game-digit').length===1&&demo.querySelector('game-digit').dataset.place==='2'&&demo.querySelector('game-face').getAnimations().length===1&&
    !!demo.querySelector('game-old[aria-hidden=true][data-from="0"]'));
  if(!onlyHundreds()||old.some((node,i)=>i!==4&&node!==demo.children[i].firstChild))return false;
  demo.textContent='¥10,000';Numbers8.text(demo,'¥10,100');
  return onlyHundreds()
 }finally{demo.remove()}
};
