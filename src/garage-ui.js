// One global showroom. Vehicle inventory, permanent discoveries and points
// are separate so scrapping a car never loses a title or inflates a rank.
const GarageUI=(()=>{
 const G=Garage,C=G.catalog;
 const freshCar=g=>g.active>=0?C[g.active]:C[g.owned.at(-1)];
 const thumb=(a,large=false)=>'<i class="carThumb">'+Motor.art(a.id,0,!large)+'</i>';
 const label=a=>'<em class="carGrade g'+a.q+'">'+a.tier+'</em>';
 const key=n=>token('key',21)+n;
 const hasVideo=()=>!!(RentChannel.h5||RentChannel.jobPreview);
 const canPlay=j=>j.canFreeRefresh||(j.canAdRefresh&&hasVideo());
 const tiny=n=>n<1e5?String(n):RentalGoals.compact(n);
 function profile(s,act){
  const g=s.garage,a=freshCar(g);
  return '<div class="profileCars">'+act('car:home',(a?thumb(a):token('car',42))+'<span><b>'+(a?(g.active>=0?'座驾 · ':'已收藏 · ')+a.name:'我的车库')+'</b><small>'+(G.count(s)?'点亮 '+G.count(s)+'/120 · '+G.score(s)+' 分':s.lifetime?'首抽固定史诗':'首套房送十连')+'</small></span>'+token('next',16),'passGarage',false,'aria-label="打开房东车库'+(a?'，'+a.name:'')+'" aria-haspopup="dialog"')+
    act('car:rank',token('crown',21)+'汽车榜','passRank')+'</div>'
 }
 function bind({get,E,$,panel,close,act,toast,tick,tone,quiet,redraw,save,page,rank,video,busy,engine,audio}){
  const button=(cmd,title,cl='',off=false,more='')=>act('car:'+cmd,title,cl,off,more);
  const top=(text,cmd)=>button(cmd,text,'carLink');
  const back=(cmd='home',title='返回车库')=>button(cmd,title,'plain');
  // All garage screens live in the same dialog. Back goes to the compact
  // garage, while close always dismisses the overlay and restores the map.
  function addBack(){
   $('dialog').querySelector('.title').insertAdjacentHTML('afterbegin',
    button('home',token('back',21),'garageBack',false,'aria-label="返回车库"'))
  }
  function show(title,body,foot='',view='garage',css=''){
   panel(view,title,body,foot,'garageModal '+css);
   if(view!=='garageHome')addBack()
  }
  let mode=0,quality=-1,kind='',pg=0,scroll=0,selected=-1,prizes=[],spot=0,gate=false,grantAt=0;
  const compare=(s,a)=>{
   const alt={...s,garage:{...s.garage,active:a.id}};
   const before=E.rate(s),after=E.rate(alt);
   const out=v=>v<1e4?String(+v.toFixed(3)):tick(v);
   return '秒租 '+out(before)+' → '+out(after)
  };
  function badge(){
   const s=get(),el=$('garageButton'),g=s.garage;
   const mark=g.keys>=10?'ten':G.dailyState(s).ready||canPlay(G.jobState(s))?'dot':'none';
   if(el.dataset.mark===mark)return;
   el.dataset.mark=mark;
   const tag=el.querySelector('em');
   tag.hidden=mark==='none';tag.textContent=mark==='ten'?'十连':'';
   const name='房东车库'+(mark==='ten'?'，可十连':mark==='dot'?'，有可领钥匙或可刷新任务':'');
   el.setAttribute('aria-label',name);el.title=name
  }
  function shortcut(cmd,icon,name,info,ready=false){
   return button(cmd,'<b>'+token(icon,19)+name+'</b><small>'+info+'</small>','garageTile'+(ready?' ready':''))
  }
  let homeKey='';
  function homeSignature(s=get()){
   return [s.lifetime,s.garage.keys,s.garage.draws,s.garage.active,s.garage.shards,G.dailyState(s).ready,
     G.jobState(s).canRefresh,G.jobState(s).freeLeft].join(',')
  }
  function home(){
   const s=get(),g=s.garage,ready=G.dailyState(s).ready,j=G.jobState(s),left=G.remaining(g),a=freshCar(g)||C[3];
   homeKey=homeSignature(s);
   const links='<div class="carLinks">'+top('规则','rules')+top('汽车榜','rank')+'</div>';
   const banner=button('owned',thumb(a,true)+'<span class="carCopy"><small>'+(g.active>=0?'出车中':g.owned.length?'待出车':'车型预览')+' · '+Motor.kind(a.id)+'</small><b>'+a.name+'</b><span>'+label(a)+' 秒租 +'+a.rent+'%</span></span>'+token('next',18),'carStage g'+a.q);
   const pity='<div class="carPity"><span>'+key(tiny(g.keys))+' 把</span><b>'+(!g.draws?'首抽必得史诗':left[0]+' 抽内史诗或以上')+'</b><span>再买 '+(10-s.lifetime%10)+' 套 +1 把</span></div>';
   const controls=s.lifetime?button('draw:1','单抽 '+key(1),'plain',g.keys<1)+button('draw:10','十连提车 '+key(10),'gold',g.keys<10):act('tab:houses','去买首套房 · 送十连','gold');
   const status=j.canFreeRefresh?'免费刷新':canPlay(j)?'可看广告刷新':ready?'领取 10 把':!s.lifetime?'首套房开启':j.complete?'今日已完成':'本轮 '+j.earned+' / '+j.total+' 把';
   const spare=G.extras(s).reduce((sum,id)=>sum+g.extra[id],0);
   const short=shortcut('owned','car','我的车',g.owned.length?'已拥有 '+g.owned.length+' 款':'查看图鉴')+
    shortcut('shop','hammer','回收兑换',g.shards>=G.price?'可换 '+tiny(Math.floor(g.shards/G.price))+' 把':spare?'重复 '+tiny(spare)+' 辆':tiny(g.shards)+' 碎片',!!spare||g.shards>=G.price)+
    shortcut('keys','key','钥匙任务',status,ready||canPlay(j));
   show(token('car',24)+'房东车库','<section class="garageBay">'+banner+pity+'<div class="carDraw">'+controls+'</div><div class="carBar">'+short+'</div></section>','','garageHome','garageHome');
   $('dialog').querySelector('.title .round').insertAdjacentHTML('beforebegin',links)
  }
  const taskSignature=(s=get(),j=G.jobState(s),d=G.dailyState(s))=>[s.lifetime,s.garage.keys,s.garage.issued,d.ready,d.left,j.day,j.round,j.freeLeft,j.homes,j.upgrades,j.kinds.length,j.draws,j.blocked].join(',');
  let taskTab=0,shownComplete=false;
  function keys(section=0,receipt=""){
   taskTab=section;
   const s=get(),g=s.garage,d=G.dailyState(s),j=G.jobState(s);
   const celebrate=!section&&j.complete&&(page()!=='garageKeys'||!shownComplete);
   shownComplete=!section&&j.complete;
   taskKey=taskSignature(s,j,d);
   const tabs='<div class="taskTabs">'+['每日任务','长期任务'].map((t,i)=>button('jobs:'+i,t,i===section?'chosen':'',false,'aria-pressed="'+(i===section)+'"')).join('')+'</div>';
   const title='钥匙任务 · '+tiny(g.keys)+' 把';
   if(section){
    const items=G.tasks(s).map(({label,n,step,reward,unit,cap,total})=>{
     const done=cap&&n>=cap,count=n%step;
     const rule=done?'已完成':cap===1?'首次完成':(step===1?'每次':'每 '+step+' '+unit);
     const info=done?'已领 '+total+' 把':step===1?'累计 '+n+' '+unit:count+' / '+step+' '+unit;
     return '<div class="jobRow"><b>'+label+'<small>'+rule+'</small></b><strong>'+key('+'+reward)+'</strong><div class="jobTrack"><i style="width:'+(done?100:count/step*100)+'%"></i></div><small>'+info+'</small></div>'
    });
    show(title,tabs+'<div class="driveNote">长期任务已送 '+tiny(g.issued)+' 把钥匙<small>自动到账 · 重生和刷新每日任务都保留进度</small></div>'+[1,3,2,4,0].map(i=>items[i]).join('')+'<p>批量买房和中介代买都算。可重复任务完成后自动进入下一轮。</p>',
     back('keys','每日任务')+act('tab:houses','去买房','gold'),'garageKeys','jobSheet');return
   }
   const row=(icon,name,v,max,n,complete,sub='')=>
    '<div class="dailyJob'+(complete?' cleared':'')+'"><i>'+token(complete?'check':icon,27)+'</i><div><b>'+name+'</b>'+
      (sub?'<small>'+sub+'</small>':'<div class="jobTrack"><i style="width:'+(complete?100:v/max*100)+'%"></i></div>')+
      '</div><strong>'+key('+'+n)+'</strong><small>'+(complete?'已到账':v+' / '+max)+'</small></div>';
   const p=j.goal,byKinds=j.kinds.length>=p.upgrades,free=j.freeLeft>0;
   const workTitle=j.carried&2?'装修任务已完成':byKinds?'买入 '+p.upgrades+' 种房型':'翻新或精装 '+p.upgrades+' 次';
   const list=row('home',j.carried&1?'购房任务已完成':'买入 '+p.homes+' 套房',j.homes,p.homes,j.homePay,j.bought)+
    row('hammer',workTitle,j.upgrades,p.upgrades,j.workPay,j.improved,j.improved?'':'或买入不同房型 '+j.kinds.length+' / '+p.upgrades+' 种')+
    row('car',j.carried&4?'抽车任务已完成':'抽车 '+p.draws+' 次',j.draws,p.draws,j.drawPay,j.drawn);
   const quota=(name,count,max)=>'<div class="jobQuota'+(!count?' used':'')+'" aria-label="每日'+name+'刷新 '+max+' 次，剩余 '+count+' 次"><small>'+name+'刷新</small><b>'+(count?'剩 '+count+' 次':'已用完')+'</b></div>';
   const banner='<div class="jobBanner"><div><small>第 '+(j.round+1)+' / '+(G.refreshLimit+1)+' 轮 · '+(j.complete?'已完成':'已领')+'</small><b>'+token('key',21)+j.earned+' / '+j.total+' 把</b></div>'+
    quota('免费',j.freeLeft,G.freeLimit)+quota('广告',j.adLeft,G.videoLimit)+'</div>';
   const benefits='<div class="jobBonus">'+button('daily',token('gift',22)+(d.ready?'免费领 10 把':g.daily?'今日已领取':'每日领 10 把'),'bonusDay',!d.ready)+
    (RentChannel.h5?button('ad',token('plus',15)+'视频领 3 把 · '+d.left+'/3','bonusAd',!d.left||busy()):'<small>每天免费领取一次</small>')+'</div>';
   let note;
   if(j.blocked)note='设备日期早于存档日期，暂时无法刷新';
   else if(!s.lifetime)note='买下第一套房即可参加每日任务';
   else if(j.complete){
    note=!j.left?'今天的任务全部完成，明天再来吧':!free&&!hasVideo()?'TapTap 版可看广告继续刷新':
      '本轮 '+j.total+' 把已到账 · 下一轮 '+j.nextTotal+' 把'
   }else if(!j.bonus)note='完成三项可免费刷新 · 下一轮 '+j.nextTotal+' 把';
   else note='三项全做完再送 '+j.bonus+' 把'+(!j.left?' · 今日最后一轮':free?' · 下轮 '+j.nextTotal+' 把':' · 共 '+j.total+' 把');
   const hint=(!j.left?'长期任务进度保留':free?'先用免费次数，再看广告':'完成后看广告刷新')+' · 北京时间 0 点重置';
   if(!hasVideo()&&!free&&j.left&&!j.complete)note='三项全做完再送 '+j.bonus+' 把 · TapTap 版可继续刷新';
   const call=!s.lifetime||!j.bought||!j.improved?act('tab:houses',j.bought?'去经营':'去买房','plain'):button('home','去抽车','plain');
   const caption=!j.left?'今日刷新已用完':free?'免费刷新':RentChannel.jobPreview?.label||'看广告刷新';
   const run=button(free?'freeRefresh':'refresh',caption,'gold redoDaily'+(!free&&j.left?' byVideo':''),busy()||!canPlay(j));
   show(title,tabs+'<div class="jobBody"><section>'+banner+benefits+'</section><section>'+list+'</section></div><div class="jobNote"><strong>'+note+'</strong><small>'+hint+'</small></div>',
    call+run,'garageKeys','jobSheet dailySheet');
   const box=$('dialog'),line=box.querySelector('.jobNote strong');
   // Use the dedicated feedback line so that the close button and tabs
   // remain usable even on a short TapTap screen.
   if(receipt){
    line.textContent=receipt;line.classList.add('renewed');
    setTimeout(()=>{if(line.isConnected){line.classList.remove('renewed');line.textContent=note}},2100)
   }
   if((celebrate||receipt)&&!quiet())box.querySelector('.jobBanner').classList.add('jobShine');
  }
  function info(){
   const g=get().garage,left=G.remaining(g);
   const table='<table class="carOdds"><thead><tr><th>档位</th><th>基础概率</th><th>秒租</th><th>藏车分</th><th>碎片</th></tr></thead><tbody>'+
    C.slice(0,6).map(a=>'<tr><td>'+label(a)+'</td><td>'+G.odds[a.q]+'%</td><td>+'+a.rent+'%</td><td>'+a.points+'</td><td>'+a.scrap+'</td></tr>').join('')+'</tbody></table>';
   show('提车规则 · 已抽 '+tiny(g.draws)+' 次',table+
    '<div class="driveNote">'+(!g.draws?'首抽固定送史诗车':left[0]+' 抽内出史诗或以上')+'<small>传奇或以上至多 '+left[1]+' 抽 · 神话至多 '+left[2]+' 抽</small></div>'+
    '<p>全局共 120 款车，所有城市共用。1 把钥匙抽 1 次。单抽、十连共用进度。首抽固定为史诗，十连其余九抽正常抽取。</p>'+
    '<p>每档 20 款等概率。传奇、神话优先抽未点亮款。最多 25 抽出史诗或以上，100 抽出传奇或以上，350 抽出神话。保底同时触发时取最高档。抽中某档会重置该档及更低档的计数。</p>'+
    '<p>首次点亮车库额外得 10 分。同款只计一次。回收按上表获得碎片，10 碎片换 1 把钥匙。回收不扣图鉴、藏车分或称号。重生保留全部车库进度。</p>'+
    '<p>每次出车一辆，租金加成和专长对全局生效。点亮 5、12、24、40、60、90、120 款各解锁一个称号。</p>',
    back('log','提车记录')+button('keys','钥匙任务','green'))
  }
  function log(){
   const g=get().garage;
   show('最近提车 · 最多 30 次',g.log.map(({id,fresh,forced,repeat},i)=>'<div class="carLine"><b>第 '+(g.draws-i)+' 抽</b>'+label(C[id])+'<span>'+C[id].name+(forced?' · 保底':'')+(fresh?' · 新':repeat===false?' · 重获':' · 重复')+'</span></div>').join('')||'<p>还没提车，买下第一套房就能免费十连。</p>',back('rules','返回规则'))
  }
  function book(reset=false,y=0){
   const s=get(),g=s.garage;
   if(reset){pg=0;mode=g.owned.length?0:1;quality=-1;kind=''}
   const kinds=Array.from(new Set(C.map(a=>Motor.kind(a.id))));
   const options=(names,val)=>names.map((n,i)=>'<option value="'+i+'" '+(val===i?'selected':'')+'>'+n+'</option>').join('');
   const filters='<div class="carFilters">'+['我的车','全图鉴','重复车'].map((t,i)=>button('filter:'+i,t,mode===i?'chosen':'',false,'aria-pressed="'+(mode===i)+'"')).join('')+'</div>'+
    '<div class="catalogueOptions"><select id="pickQuality" aria-label="按档位查看">'+options(['全部档位',...G.tiers],quality+1)+'</select><select id="pickBody" aria-label="按车型查看">'+options(['全部车型',...kinds],kinds.indexOf(kind)+1)+'</select></div>';
   const arr=C.filter(a=>(mode===1||G.copies(s,a.id)>=(mode===2?2:1))&&(quality<0||a.q===quality)&&(!kind||Motor.kind(a.id)===kind))
    .sort((a,b)=>mode===1?a.id-b.id:(b.id===g.active)-(a.id===g.active)||b.q-a.q||a.id-b.id);
   const size=12,last=Math.max(0,Math.ceil(arr.length/size)-1);
   pg=Math.max(0,Math.min(pg,last));
   const cards=arr.slice(pg*size,pg*size+size).map(a=>{
    const n=G.copies(s,a.id),active=g.active===a.id,was=g.seen.includes(a.id);
    return button('detail:'+a.id,thumb(a)+'<b>'+a.name+'</b><small>'+(active?'出车中':n?Motor.kind(a.id):was?'已回收':'未点亮')+'</small>'+label(a)+(n>1?'<i>×'+tiny(n)+'</i>':''),'carTile g'+a.q+(n?'':' locked')+(active?' onRoad':''))
   }).join('');
   const pager=last?'<div class="carPager">'+button('flip:-1','上一页','',!pg)+'<b>'+ (pg+1)+' / '+(last+1)+'</b>'+button('flip:1','下一页','',pg===last)+'</div>':'';
   show('我的车库 · 点亮 '+G.count(s)+'/120',filters+
    '<div class="carMilestone"><b>藏车分 '+G.score(s)+' / '+G.maxScore+'</b><span>共 '+arr.length+' 款</span></div>'+
    (cards?'<div class="carTiles">'+cards+'</div>':'<div class="driveNote">'+(mode===2?'没有符合条件的重复车':'当前筛选下没有车辆')+'<small>可以切换筛选，去全图鉴看所有车型。</small></div>')+pager,
    back('rank','汽车榜')+button('shop','回收兑换','green')+button('home','去提车','gold'),'garageBook');
   $('pickQuality').onchange=e=>{quality=Number(e.target.value)-1;pg=0;book()};
   $('pickBody').onchange=e=>{kind=kinds[Number(e.target.value)-1]||'';pg=0;book()};
   $('dialog').querySelector('.content').scrollTop=y
  }
  function shop(){
   const s=get(),g=s.garage,x=G.extras(s),value=G.value(s),n=x.reduce((sum,id)=>sum+g.extra[id],0),k=Math.floor(g.shards/G.price);
   const rows=x.slice(0,6).map(id=>button('detail:'+id,thumb(C[id])+label(C[id])+'<b>'+C[id].name+'</b><small>多 '+tiny(g.extra[id])+' 辆</small><span>+'+tiny(g.extra[id]*C[id].scrap)+'</span>','scrapLine')).join('');
   show('回收兑换','<div class="scrapBank"><div><small>我的碎片</small><b>'+tiny(g.shards)+'</b></div><span>10 碎片换 1 把</span><div><small>我的钥匙</small><b>'+key(tiny(g.keys))+'</b></div></div>'+
    '<div class="carDraw exchange">'+button('convert:1','换 1 把','plain',!k)+button('convert:'+k,k?'全部换 '+tiny(k)+' 把':'还差 '+(10-g.shards)+' 碎片','gold',!k)+'</div>'+
    '<div class="carMilestone"><b>重复车 · '+tiny(n)+' 辆</b><span>可得 '+tiny(value)+' 碎片</span></div>'+
    (rows||'<div class="driveNote">还没有重复车<small>也可以在「我的车」查看每辆车的回收价值</small></div>')+
    '<p>批量回收每款保留 1 辆，出车中的座驾会保留。回收后图鉴和藏车分不变。'+(x.length>6?'上方仅展示前 6 款。':'')+'</p>',
    back('owned','我的车')+(n?button('ask:-1','回收重复车','green'):button('home','去提车','gold')),'garageShop')
  }
  function ask(id){
   const s=get(),bulk=id===-1,n=bulk?G.extras(s).reduce((v,i)=>v+s.garage.extra[i],0):G.copies(s,id);
   if(!n||!bulk&&id===s.garage.active&&n===1)return;
   selected=id;
   show('确认回收','<div class="driveNote">'+(bulk?'回收 '+tiny(n)+' 辆重复车':'回收 1 辆「'+C[id].name+'」')+'<small>获得 '+tiny(bulk?G.value(s):C[id].scrap)+' 碎片</small></div>'+
    '<p>'+(bulk?'每款保留 1 辆，正在驾驶的座驾会保留。':n===1?'这是最后一辆。回收后不能再出车，需重新抽到才可驾驶。':'回收后还剩 '+(n-1)+' 辆。')+'图鉴、称号和分数均保留。操作无法撤销。</p>',
    back(bulk?'shop':'detail:'+id,'取消')+button('scrap:'+id,'确认回收','gold'),'garageConfirm')
  }
  function spin(a){
   const el=$('carTurn');if(!el)return;
   let start=null,yaw=0,raf=0;
   const paint=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(el.isConnected)el.innerHTML=Motor.art(a.id,yaw)})};
   el.onpointerdown=e=>{if(e.isPrimary){el.setPointerCapture(e.pointerId);start=[e.clientX,yaw]}};
   el.onpointermove=e=>{if(e.isPrimary&&start){yaw=start[1]+(e.clientX-start[0])*.026;paint()}};
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>start=null;
   el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.28:.28;paint()}}
  }
  function hero(s,a){
   return '<div class="carHero g'+a.q+'"><div class="carSpot">'+label(a)+'<strong>'+a.name+'</strong><small>'+Motor.kind(a.id)+'</small></div>'+
    '<div id="carTurn" role="img" tabindex="0" aria-label="'+a.name+'，左右拖动或按方向键旋转">'+Motor.art(a.id)+'</div>'+
    '<div class="carSpecs"><b>秒租 +'+a.rent+'%</b><span>'+a.perk+'</span></div></div>'+
    '<div class="carEstimate" id="carEstimate">'+compare(s,a)+'</div>'
  }
  let origin='book',taskKey='',drawBonus=0;
  function detail(id){
   const s=get(),a=C[id];if(!a)return;
   if(page()==='garageBook'){scroll=$('dialog').querySelector('.content').scrollTop;origin='book'}
   if(page()==='garageShop')origin='shop';
   if(page()==='garageResult')origin='result';
   selected=id;
   const n=G.copies(s,id),on=s.garage.active===id,was=s.garage.seen.includes(id);
   const desc=n?'拥有 '+tiny(n)+' 辆 · 每辆回收 '+a.scrap+' 碎片':was?'已回收，重新抽到后可出车':'全局奖池 · 抽到即可出车';
   const ret=back('return','返回');
   const action=n?button('ask:'+id,'回收 1 辆','plain',on&&n===1)+button('equip:'+(on?-1:id),on?'收回车库':'立即出车','gold'):button('home','去提车','gold');
   show(a.name+' · '+a.points+' 分',hero(s,a)+'<div class="driveNote">'+desc+'<small>'+(on&&n===1?'先收回座驾，才可回收最后一辆':'左右拖动看车 · 出车时全局生效')+'</small></div>'+(a.skill===1?'<p>含额外奖励的离线租金合计最多 20 分钟。</p>':''),ret+action,'garageDetail');
   spin(a)
  }
  function stop(){
   gate=false;CarReveal.stop();
   $('veil').inert=false
  }
  function result(play){
   const s=get(),g=s.garage,a=C[prizes[spot].id],n=prizes.length;
   selected=a.id;
   const fresh=prizes.filter(x=>x.fresh).length,repeats=prizes.filter(x=>x.repeat).length;
   const tiles=prizes.map(({id,fresh,repeat},i)=>button('spot:'+i,thumb(C[id])+'<b>'+C[id].name+'</b><small>'+C[id].tier+' · '+(fresh?'新':repeat?'重复':'重获')+'</small>',
    'drawTile g'+C[id].q+(i===spot?' selected':''),false,'aria-pressed="'+(i===spot)+'" style="--step:'+i+'"')).join('');
   const jobs=G.jobState(s),earnedRefresh=drawBonus>0&&canPlay(jobs);
   const next=g.keys>=10?button('draw:10','再抽十次','plain'):g.keys?button('draw:1','再抽一次','plain'):back('keys','领钥匙');
   const summary=n===10?'十连 · '+fresh+' 款新车'+(repeats?' · '+repeats+' 辆重复':''):prizes[0].fresh?'新车入库':prizes[0].repeat?'重复车 · 已存入车库':'重新获得';
   show(summary,hero(s,a)+(n>1?'<div class="drawTiles">'+tiles+'</div>':'')+
    '<div class="carMilestone"><span>'+(drawBonus?(jobs.complete?'本轮完成 +':'任务 +')+drawBonus+' · 余 ':'剩余 ')+tiny(g.keys)+' 把钥匙</span>'+
    (earnedRefresh?button('keys',jobs.canFreeRefresh?'去免费刷新 ›':'去刷新任务 ›','toScrap') : repeats?button('shop','回收重复车 ›','toScrap'):'<span>'+G.remaining(g)[1]+' 抽内传奇或以上</span>')+'</div>',
    next+(g.active===a.id?button('detail:'+a.id,'查看座驾','green'):button('equip:'+a.id,'立即出车','gold')),'garageResult');
   spin(a);
   if(play&&!quiet()){
    const node=$('carTurn');gate=true;
    $('veil').inert=true;
    function finish(){
     gate=false;$('veil').inert=false;
     if(!node?.isConnected||page()!=='garageResult')return;
     $('dialog').querySelector('.drawTiles')?.classList.add('appear');
     $('dialog').querySelector('.carHero')?.classList.add('landed');
     $('dialog').querySelector('.title button')?.focus({preventScroll:true})
    }
    try{CarReveal.play({a,prizes,finish,...audio()})}catch(e){stop();finish()}
   }
  }
  function refresh(){
   if(page()==='garageHome'&&homeKey!==homeSignature()){
    const box=$('dialog').querySelector('.content'),pos=box.scrollTop;
    const focus=box.closest('#dialog').contains(document.activeElement)?document.activeElement.dataset.act:null;
    home();$('dialog').querySelector('.content').scrollTop=pos;
    if(focus)$('dialog').querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true})
   }
   if(page()==='garageKeys'&&!busy()){
    if(taskKey!==taskSignature()){
     const pos=$('dialog').querySelector('.content').scrollTop;
     keys(taskTab);$('dialog').querySelector('.content').scrollTop=pos
    }
   }
   const el=$('carEstimate');
   if(el&&C[selected]){const v=compare(get(),C[selected]);if(el.textContent!==v)el.textContent=v}
  }
  // A draw, badge exchange, or swap is committed before showing a result.
  // Roll back title unlocks and peak rent along with the garage on a failed write.
  function commit(op){
   const s=get(),g=s.garage,h=s.honors,b=s.book,best=s.bestRate;
   s.garage=JSON.parse(JSON.stringify(g));s.honors={...h,got:h.got.slice()};s.book={...b};
   const v=op(s);
   if(v&&save()){redraw();return v}
   s.garage=g;s.honors=h;s.book=b;
   if(best===undefined)delete s.bestRate;else s.bestRate=best;
   toast(v?'未能保存，已撤销本次操作':'进度有变化，请再试一次');return null
  }
  function route(cmd,i,el){
   const s=get(),g=s.garage;
   if(!el?.isConnected||busy()||gate)return;
   if(cmd==='home'){home();return}
   if(cmd==='rank'){rank();return}
   if(cmd==='rules'){info();return}
   if(cmd==='log'){log();return}
   if(cmd==='keys'){keys();return}
   if(cmd==='jobs'&&[0,1].includes(i)){keys(i);return}
   if(cmd==='ad'){video('keys');return}
   if(cmd==='freeRefresh'&&page()==='garageKeys'&&!taskTab){
    const ticket=G.jobState(s);
    if(ticket.canFreeRefresh&&commit(x=>G.refreshJobs(x,ticket))){
     keys(0,'免费刷新成功 · 第 '+(ticket.round+2)+' 轮共 '+ticket.nextTotal+' 把');tone(1)
    }
    return
   }
   if(cmd==='refresh'&&page()==='garageKeys'&&!taskTab&&G.jobState(s).canAdRefresh){video('refreshKeys');return}
   if(cmd==='daily'){
    if(commit(x=>G.daily(x))){home();tone(1);toast('今日钥匙 +10')}
    return
   }
   if(cmd==='owned'){book(true);return}
   if(cmd==='filter'&&[0,1,2].includes(i)){mode=i;pg=0;book();return}
   if(cmd==='flip'&&Math.abs(i)===1){pg+=i;book();return}
   if(cmd==='return'){if(origin==='shop')shop();else if(origin==='result')result(false);else book(false,scroll);return}
   if(cmd==='shop'){shop();return}
   if(cmd==='ask'){ask(i);return}
   if(cmd==='convert'&&page()==='garageShop'){
    if(commit(x=>G.exchange(x,i))){shop();tone(1);toast('钥匙 +'+tiny(i))}return
   }
   if(cmd==='scrap'&&page()==='garageConfirm'&&selected===i){
    const v=commit(x=>G.recycle(x,i,i===-1));
    if(v){shop();tone(2);toast('已回收 · 碎片 +'+tiny(v))}
    return
   }
   if(cmd==='detail'){detail(i);return}
   if(cmd==='spot'&&page()==='garageResult'&&prizes[i]){spot=i;result(false);return}
   if(cmd==='draw'&&(page()==='garageResult'||page()==='garageHome')){
    if(performance.now()<grantAt)return;
    const before=g.keys,v=commit(x=>G.draw(x,i));if(!v)return;
    drawBonus=get().garage.keys-before+i;
    grantAt=performance.now()+400;prizes=v;
    spot=prizes.reduce((j,p,k)=>p.id%6*2+Number(p.fresh)>prizes[j].id%6*2+Number(prizes[j].fresh)?k:j,0);
    result(true);return
   }
   if(cmd==='equip'&&(page()==='garageDetail'||page()==='garageResult')&&(i===selected||i===-1&&selected===g.active)){
    if(commit(x=>G.equip(x,i))){
     close();engine();tone(2);toast((i<0?'座驾已收回':C[i].name+'已出车')+' · 秒租 '+tick(E.rate(s)),2200)
    }
   }
  }
  return {home,addBack,badge,route,keys,refresh,stop}
 }
 return {profile,bind}
})();
