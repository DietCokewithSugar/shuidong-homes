const $=id=>document.getElementById(id),E=Engine,P=Platform;
const paths={
 heart:'M12 21 3.8 13C-2 6.4 6 0 12 6.3 17.8 0 26 6.4 20.2 13Z',
 code:'M3 4h18v13H3zM1 20h22M9 8l-3 3 3 3m6-6 3 3-3 3m-4 0 2-6',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 shop:'M3 10l2-6h14l2 6M5 14v6h14v-6M3 10a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M10 20v-6h4v6',
 home:'M3 11l9-8 9 8M5 10v11h14V10M10 21v-7h4v7',
 city:'M3 21h18M5 21V4h9v17M14 10h5v11M8 8h3M8 12h3M8 16h3',
 build:'M3 21h18M6 21V5l3-3 3 3v16M3 6h18v3H3zM18 10v5m0 0a2 2 0 11-2 2M6 10l6 5-6 5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 cup:'M7 3h10v6a5 5 0 01-10 0ZM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 3v6m-5 1h10m-8-3h6',
 gear:'M10 2h4l.6 2.4 2.5 1.1 2.2-1.1 2.1 3.5-1.9 2v4l1.9 2-2.1 3.5-2.2-1.1-2.5 1.1L14 22h-4l-.6-2.6-2.5-1.1-2.2 1.1-2.1-3.5 1.9-2v-4l-1.9-2 2.1-3.5 2.2 1.1 2.5-1.1Z M16 12a4 4 0 11-8 0 4 4 0 118 0',
 pin:'M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13z M15 9a3 3 0 11-6 0 3 3 0 116 0',
 switch:'M4 7h16l-4-4M20 17H4l4 4',right:'M4 12h16m-7-7 7 7-7 7',next:'m9 5 7 7-7 7', back:'m15 5-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
 sun:'M17 12a5 5 0 11-10 0 5 5 0 1110 0M12 1v3m0 16v3m8-11h3M1 12h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2',
 rain:'M5 14a4 4 0 01-.5-8 6 6 0 0111-1 4 4 0 113.5 9H5m2 3-2 4m8-4-2 4m8-4-2 4',night:'M21 14a9 9 0 11-11-11 9 9 0 0011 11Z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 118 0v3m-4 4v3',check:'m3 12 6 6L21 5',
 key:'M14 13a6 6 0 11.6-8.5 6 6 0 01-.6 8.5ZM14 13l7 7m-3-3 2-2m-5 0 2-2',
 cash:'M3 5h18v14H3z M16 12a4 4 0 11-8 0 4 4 0 118 0M5 9v1m14 4v1',
 mark:'M6 3h12v18l-6-4-6 4Z',chart:'M3 3v18h18M6 15l5-6 4 3 6-8',
 refresh:'M20 10a8 8 0 00-14-4L3 9m0-6v6h6M4 14a8 8 0 0014 4l3-3m0 6v-6h-6',
 star:'m12 2 3 7 7 .4-5 5 1.4 7-6.4-3.6-6.4 3.6 1.4-7-5-5L9 9Z',
 globe:'M22 12a10 10 0 11-20 0 10 10 0 1120 0ZM2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20Z'
};
function ico(k){return `<i><svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]||paths.next}"/></svg></i>`}
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const num=x=>Math.floor(x).toLocaleString('en-US'),full=x=>'¥'+num(x),short=(x,n=2)=>Math.abs(x)>=1e8?+(x/1e8).toFixed(n)+'亿':Math.abs(x)>=1e5?+(x/1e4).toFixed(n)+'万':num(x),cash=x=>'¥'+short(x),pc=x=>(x*100).toFixed(1)+'%',pad=n=>('0'+n).slice(-2);
const btn=(d,t,c='linebtn',off=false)=>`<button class="${c}" data-do="${d}" ${off?'disabled':''}>${t}</button>`;
const flex=(l,r,c='')=>`<div class="between ${c}"><span>${l}</span><span>${r}</span></div>`;
const note=x=>`<p class="note">${x}</p>`, prog=(a,b)=>`<div class="progress"><b style="width:${Math.max(0,Math.min(a/b*100,100))}%"></b></div>`;
const badge=(v,c='')=>`<span class="tag ${c}">${v}</span>`;
const rarity=p=>badge(RAR[p.r],'q'+p.r);
const desc=p=>p.kind==='dev'?'自建产权':p.kind==='own'?'永久产权':'二房东';
const label=p=>esc(p.name)+(p.kind==='dev'?' · '+p.units+'套':' · '+p.room);
const until=n=>n<60?Math.ceil(n)+'秒':n<3600?Math.ceil(n/60)+'分钟':(n/3600).toFixed(1)+'小时';
const tabs=[['home','看房','home'],['market','房源','shop'],['assets','资产','city'],['build','开发','build'],['album','图鉴','book'],['daily','手记','mark']];
const weather={sun:'晴日',rain:'细雨',night:'入夜'};
let s=V.enter(P.load()||V.start()),layer='offer',screenName='',prev=[],locationArgs=[],mode=1,marketFilter='all',sort='default',cityFilter=-1,assetSort='new',page=0,tab='types',toastID,context,chosenSave=null,snapshot=null,lockAction=false,renderAt=0,historyTime=0;
// This entry link never resets a returning player's main save.
if(location.hash==='#first'&&s.signed&&!s.trial){P.save(s);s=V.start();s.biz.lesson=true}
if(location.hash==='#first')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
const modal=$('modal');
function sound(type='tap'){
 if(!s.sound)return;
 try{context||=new(window.AudioContext||window.webkitAudioContext)();let t=context.currentTime;
 (type==='cash'?[523,659,784]:type==='new'?[392,494,587,784]:[330]).forEach((f,k)=>{let o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+k*.07);g.gain.exponentialRampToValueAtTime(.058,t+k*.07+.01);g.gain.exponentialRampToValueAtTime(.0001,t+k*.07+.25);o.connect(g);g.connect(context.destination);o.start(t+k*.07);o.stop(t+k*.07+.26)})}catch{}
}
function toast(msg){clearTimeout(toastID);const t=$('toast');(modal.open?modal:document.body).appendChild(t);t.textContent=msg;t.style.display='block';toastID=setTimeout(()=>t.style.display='none',1850)}
function panel(title,body,sub='',foot='',wide=false){
 const focus=modal.open?document.activeElement?.dataset?.do:null;
 District.release();$('sheet').innerHTML=`<div class="sheetHead">${prev.length?btn('back',ico('back')+'<span class="srOnly">返回</span>','sq'):''}<div>${sub?'<div class="overline">'+sub+'</div>':''}<h2 id="dialogTitle">${title}</h2></div><button id="dismiss" class="sq" aria-label="关闭" data-do="close">${ico('close')}</button></div><div class="content" id="panelBody">${body}</div>${foot?'<div class="sheetFoot">'+foot+'</div>':''}`;
 modal.dataset.page=screenName;modal.classList.toggle('wide',wide);if(!modal.open)modal.showModal();$('dismiss').focus({preventScroll:true});
 if(focus&&/^(mode|filter|sort|assetfilter|gallery)/.test(focus))Array.from($('sheet').querySelectorAll('button')).find(b=>b.dataset.do===focus)?.focus({preventScroll:true});
 District.models();$('panelBody').scrollTop=0
}
function openPage(k,...args){if(modal.open&&screenName)prev.push([screenName,locationArgs,$('panelBody').scrollTop]);go(k,...args)}
function go(k,...args){screenName=k;locationArgs=args;renderAt=Date.now();renderers[k](...args)}
function refresh(preserve=true){if(!modal.open)return;let y=$('panelBody').scrollTop;
 const opened=Array.from($('panelBody').querySelectorAll('details'),el=>el.open);
 go(screenName,...locationArgs);if(preserve){$('panelBody').querySelectorAll('details').forEach((el,i)=>el.open=opened[i]??el.open);$('panelBody').scrollTop=y}}
function back(){let last=prev.pop();if(!last)return closePage();go(last[0],...last[1]);$('panelBody').scrollTop=last[2]}
function closePage(){endOpening();prev=[];screenName='';preferredPair=null;if(modal.open)modal.close();$('toast').style.display='none';draw()}
modal.addEventListener('cancel',e=>{e.preventDefault();if(showing)finish5();else back()});
modal.onclick=e=>{if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePage()}};
function mount(){
 document.querySelectorAll('[data-ico]').forEach(el=>el.innerHTML=ico(el.dataset.ico));
 $('nav').innerHTML=tabs.map(([a,b,k],i)=>btn(a,ico(k)+b,i===0?'active':'')).join('');
 District.init(s.city,s.weather);draw()
}
function draw(){
 navigation();showDesk();hud()
}
function hud(){
 funds6();
 document.querySelectorAll('[data-wallet]').forEach(el=>el.textContent=full(s.money));
 document.querySelectorAll('[data-price]').forEach(el=>{let c=+el.dataset.price,ok=s.money>=c;el.disabled=!ok;el.textContent=ok?el.dataset.text:'还差 '+full(Math.ceil(c-s.money))});
 document.querySelectorAll('[data-tickets]').forEach(el=>el.textContent=s.tickets+' / 5'+(s.tickets<5?' · '+Math.ceil(90-s.wait)+'秒后补 1 次':''));
 nearTick();tourTick()
}
const payBtn=(cmd,text,amount)=>`<button class="primary" data-do="${cmd}" data-price="${amount}" data-text="${text}">${text}</button>`;
const wallet=()=>`<div><small>可用现金</small><br><strong class="ser" data-wallet>${full(s.money)}</strong></div>`;
function commit(msg,fx='cash'){
 E.update(s);let bonus=s.money;if(!s.trial)while(E.claim(s)){}if(s.money>bonus)msg=(msg?msg+' · ':'')+'章节奖励 +'+cash(s.money-bonus);P.save(s);P.sync(s);draw();if(fx)sound(fx);if(msg)toast(msg)
}
function sortBar(options,which,d){return '<div class="row wrap filters">'+options.map(([x,t])=>btn(d+':'+x,t,'chip '+(which===x?'on':''))).join('')+'</div>'}
function metric(name,value){return `<div class="stat"><small>${name}</small><strong>${value}</strong></div>`}
function netChange(delta){
 const a=E.totals(s);return E.pooled(a.before+delta)-a.net
}
function netRows(b){return flex('满租月租',full(b.gross))+flex('预计空置损失 · 出租率 '+pc(b.occ),'−'+full(b.vacancy))+flex(b.up?'上家月租':'房产税 · 按月摊销','−'+full(b.up||b.tax))+flex('物业与维护','−'+full(b.service))+deltaRows(b)+flex('<b>月净租金</b>','<b>+'+full(b.net)+'</b>','net')}
function assetList(){
 let a=E.totals(s),items=s.deals.filter(p=>cityFilter===-1||p.c===cityFilter);
 if(assetSort==='net')items.sort((a,b)=>E.bill(b).net-E.bill(a).net);
 if(assetSort==='rare')items.sort((a,b)=>b.r-a.r||b.tags.length-a.tags.length);
 if(assetSort==='value')items.sort((a,b)=>E.value(s,b)-E.value(s,a));
 const size=lotsPerPage(),pages=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,pages-1);
 panel('资产簿',`<div class="stats">${metric('净资产',cash(E.worth(s)))}${metric('产权 / 转租',a.own+' / '+(a.units-a.own))}${metric('月净租金',cash(a.net))}</div>
 <div class="between wrap filterline">${sortBar([[-1,'全部'],...CITY.map((c,i)=>[i,c.name]).filter(([i])=>s.cities.includes(i))],cityFilter,'assetfilter')}
 <select id="asort" aria-label="资产排序">${[['new','最新签约'],['net','月租最高'],['value','价值最高'],['rare','品质最高']].map(([v,t])=>'<option value="'+v+'" '+(assetSort===v?'selected':'')+'>'+t+'</option>').join('')}</select></div>
 <div class="assetRows5">${items.slice(page*size,(page+1)*size).map(p=>ownedRow5(p,true)).join('')||note('这里暂时没有房产。去房源簿签约，签下的房子会自动开始收租。')}</div>
 ${pages>1?flex(btn('page:-1','上一页','chip',!page),'<span class="small">'+(page+1)+' / '+pages+'</span>　'+btn('page:1','下一页','chip',page===pages-1)):''}`,'组合管理',btn('book',ico('chart')+'收支账本')+btn('market','去找房'+ico('right'),'primary'),true);
 $('asort').onchange=e=>{assetSort=e.target.value;page=0;refresh(false)}
}
function sell(id){
 let p=s.deals.find(x=>x.id===id);if(!p)return back();
 panel(E.own(p)?'确认卖出':'结束租约',note(label(p)+' 将从经营列表中移除。已取得的收藏会保留。'+(p.guest!=null?NEIGHBORS[p.guest][0]+'会搬出，回到人脉簿。':''))+'<div class="ledger">'+flex('现在可收回',full(E.value(s,p)))+flex('月净租减少',full(-netChange(-E.bill(p).net)))+flex('累计投入',full(p.paid+(p.renCost||0)))+'</div>','资产处置',btn('back','取消')+btn('dispose:'+id,'确认结清','danger'))
}
function graph(a,fmt,title){
 const x=k=>14+488*k/Math.max(1,a.length-1),hi=Math.max(1,...a),lo=Math.min(...a)*.95,y=k=>104-83*((a[k]-lo)/(hi-lo));
 return `<div class="graph">${flex(title,fmt(a.at(-1)),'small')}<svg viewBox="0 0 520 116" role="img" aria-label="${title}">${[20,61,103].map(i=>'<path stroke="#d1d4c7" stroke-dasharray="3 4" d="M10 '+i+'H510"/>').join('')}<polyline fill="none" stroke="#36654f" stroke-width="2.5" stroke-linejoin="round" points="${a.map((v,i)=>x(i)+','+y(i)).join(' ')}"/>${a.map((v,i)=>'<circle fill="'+(i===a.length-1?'#b34830':'#36654f')+'" cx="'+x(i)+'" cy="'+y(i)+'" r="'+(i===a.length-1?4:2)+'"><title>'+fmt(v)+'</title></circle>').join('')}</svg>${flex('起点 '+fmt(a[0]),'最高 '+fmt(hi),'small')}</div>`
}
function book(){
 let a=E.totals(s),c=CITY[s.city],flow=s.history.map(row=>row[1]);
 panel('收支账本',`<div class="stats">${metric('可用现金',cash(s.money))}${metric('累计净租',cash(s.earned))}${metric('净资产峰值',cash(s.peak))}</div>
 <h3>每月收支</h3>${incomeBar(a)}<details><summary>逐项收支 · 月净租 ${cash(a.net)}</summary><div class="ledger">${flex('挂牌总租金',full(a.gross))}${flex('预计空置损失','−'+full(a.vacancy))}${flex('上家租金','−'+full(a.up))}${flex('房产税','−'+full(a.tax))}${flex('物业与维护','−'+full(a.service))}${deltaRows(a)}${a.admin?flex('公司管理费','−'+full(a.admin)):''}${flex('<b>月净租金</b>','+'+full(a.net),'net')}</div>
 ${note('所有房产合计月净租的前 15 万免管理费。15 万至 150 万的部分扣 28%，150 万到 300 万的部分扣 44%，再往上扣 60%。单套展示扣费前收益。')}</details>
 ${flow.length>1?graph(flow,cash,'最近 '+flow.length+' 次月租变化'):''}
 ${graph(Array.from({length:25},(_,i)=>E.idx(s,s.city,(i-24)*5)*100),x=>x.toFixed(1),c.name+' · 房价指数（过去 120 个游戏月）')}
 ${note('净资产按现金、产权房可售净值、可退保证金和在建成本合计。租金逐秒自动到账，离线最多结算 16 小时。签约后前 18 个月每月 8 秒，之后依次为 40 秒、65 秒，满 140 个月后每月 34 分钟。')}
 <details><summary>最近流水</summary><div class="ledger">${s.log.map(([m,t,v])=>flex('<small>第 '+m+' 月</small>　'+esc(t),(v>=0?'+':'−')+full(Math.abs(v)),v>=0?'green':'')).join('')}</div></details>`,'第 '+num(s.month+1)+' 个游戏月',btn('assets','管理资产')+(s.owned.length?btn('cities','查看城市','primary'):btn('guide','经营路线','primary')))
}
function cities(){
 if(!s.owned.length)return guide();
 let body=note(nextLock())+'<div class="list">'+CITY.map((c,i)=>{
 let on=s.peak>=c.open,ind=E.idx(s,i);if(!on)return '';
 return `<button class="destination" data-do="visit:${i}"><div class="grow"><div class="row wrap"><h3>${c.name}</h3><em>${c.en}</em>${i===s.city?badge('当前','q1'):''}</div><small>${FRONTAGES[i]} · ${M.event(s,i).name}</small>${on?'':prog(s.peak,c.open)}</div>${spark(points(i))}<div class="end"><small>${on?'房价指数':'净资产门槛'}</small><br><b>${on?(100*ind).toFixed(1):cash(c.open)}</b></div>${ico(on?'next':'lock')}</button>`
 }).join('')+'</div>'+note('所有金额均为游戏币。城市解锁后可随时切换。');
 panel('城市地图集',body,'净资产峰值　'+full(s.peak))
}
function build(){
 let c=s.city,plans=PLANS.map((_,k)=>E.plan(s,c,k)),busy=s.jobs.some(j=>j.c===c),can=E.builder(s);
 const journey=can?'<div class="between"><h3>五城营造</h3><small>已交付 '+new Set(s.delivered).size+' / 5 城</small></div><div class="builtCities">'+CITY.map((town,i)=>{
  const j=s.jobs.find(v=>v.c===i),done=s.delivered.includes(i);
  return btn('siteCity:'+i,'<b>'+town.name+'</b><small>'+(j?j.due<=s.month?'待交付':'施工中':done?'已交付':'未开工')+'</small>','cityBuild '+(done?'built ':'')+(s.city===i?'selected':''))
 }).join('')+'</div>':'';
 const jobs=s.jobs.map(j=>`<div class="project"><div class="between"><h3>${CITY[j.c].name} · ${j.name}</h3>${badge(j.due<=s.month?'待交付':'施工中')}</div>${worksite(j.months,s.month-j.start)}${flex(j.due>s.month?'剩余 '+Math.ceil(j.due-s.month)+' 个月':'可选择出售或留租',btn('deliver:'+j.id,'安排交付','linebtn',s.month<j.due))}</div>`).join('');
 panel('开发事务所',`${journey}${jobs}${btn('club',ico('city')+'共建'+FRONTAGES[c]+' · '+Math.min(3,T.local(s,c))+'/3 套在租'+ico('next'),'quickLine')}${can?note('每座城市有一支施工队，可跨城同时施工。交付时自行决定出售套数，剩余房产永久持有并出租。'):`<div class="project"><h3>取得开发资格</h3>${flex('购入曼哈顿产权房',s.owned.includes(4)?'已完成':'未完成')}${flex('净资产峰值',cash(s.peak)+' / '+cash(PERMITS))}${prog(s.peak,PERMITS)}<small>达标后，五城均可拿地开工。每城可同时施工 1 个项目。</small></div>`}
 <div class="between"><h3>${CITY[c].name}地块</h3>${btn('cities','切换城市','chip')}</div>
 <div class="list">${plans.map((p,i)=>`<div class="option"><div class="between"><b>${p.name} · ${p.count} 套</b><b>${cash(p.cost)}</b></div>${flex(TYPE[p.t][0]+' · 工期 '+p.months+' 月','按现价售出约 '+cash(E.sellEstimate(s,p)*p.count),'small')}<div class="between"><small>地价 ${cash(p.cost*.42)} · 建安 ${cash(p.cost*.58)}</small>${btn('start:'+i,can?busy?'施工中':'项目预算':'未解锁','chip',!can||busy)}</div></div>`).join('')}</div>
 <small>售出按交付日市场价结算，扣 2.3% 销售费用。项目未交付前不收租。</small>`,'开发商 · 已交付 '+s.delivered.length+' 项',wallet()+(!s.trial&&!can?btn('sandbox','试做开发商'):btn('assets','查看资产')))
}
function start(k){
 let p=E.plan(s,s.city,k);
 panel('确认开工',`<h3>${CITY[s.city].name} · ${p.name}</h3>${worksite(p.months,0)}<div class="ledger">${flex('地价及建造总成本',full(p.cost))}${flex('工期',p.months+' 个月')}${flex('全售净回款估算',full(E.sellEstimate(s,p)*p.count))}${flex('全持有月租估算',cash(netChange(Math.round(p.app*p.count*CITY[s.city].yield/12))))}</div>${note('开工时一次扣款，施工期间不可撤回。实际租售金额以交付时为准。')}`,'项目预算',btn('back','返回')+payBtn('ground:'+k,'拿地开工',p.cost));hud()
}
function deliver(id){
 let j=s.jobs.find(j=>j.id===id);if(!j)return back();
 let body=`<h3>${CITY[j.c].name} · ${j.name}　${j.count} 套</h3>${worksite(j.months,j.months)}<p class="note">点选房屋或拖动滑块分配套数。自持部分合并为一组永久产权房。</p><div id="keys"></div><input aria-label="留租套数" type="range" id="share" min="0" max="${j.count}" value="${j.count/2}"><div id="result" class="ledger"></div>`;
 panel('安排交付',body,'竣工验收',btn('back','取消')+btn('handover:'+id,'确认交付','primary'));
 $('keys').onclick=e=>{let b=e.target.closest('button[data-keep]');if(b){let v=+b.dataset.keep;$('share').value=+ $('share').value===v?v-1:v;preview()}};
 function preview(){let n=+$('share').value;$('keys').innerHTML=apartments(n,j.count);$('result').innerHTML=flex('出售 '+(j.count-n)+' 套',full(E.sellEstimate(s,j)*(j.count-n)))+flex('自持 '+n+' 套',full(netChange(E.bill(j.home,E.best(j.home)).net*n))+'/月')+flex('总建设成本',full(j.cost))}
 $('share').oninput=preview;preview()
}
function album(){
 let ids=Object.keys(s.types).map(Number).sort((a,b)=>s.types[b]-s.types[a]||a-b),n=ids.length,b=tab==='types';
 let body=sortBar([['types','建筑 '+n+'/16'],['affixes','词条 '+Object.keys(s.folio.stamps).length+'/12'],['quest','进度']],tab,'gallery');
 if(b)body+=(V.permit(s)?btn('collection',ico('key')+'城市独家房契　'+s.town.found.length+' / 15'+ico('next'),'quickLine'):'')+'<div class="album homes">'+ids.slice(albumIndex*8,albumIndex*8+8).map(i=>{
 let q=s.types[i],[name,g]=TYPE[i];return `<button data-do="typeview:${i}" class="collect">${house(s.folio.best[i]||{t:i},'albumPic')}<b>${homeType(s.folio.best[i]||{t:i})}</b><small>${GRADE[g]}</small>${badge(RAR[q],'q'+q)}</button>`
 }).join('')+'</div>'+paging(albumIndex,Math.ceil(n/8),'albumPage')+note('签约新房型即可收录，重复获得时保留最高品质。');
 else if(tab==='affixes')body+=trophyBook();
 else if(tab==='badges')body+='<div class="list">'+BADGES.map(([,t,d],i)=>flex('<span class="badgeRow '+(s.badges.includes(i)?'':'future')+'">'+seal(i)+'<span><strong>'+t+'</strong><small>'+d+'</small></span></span>',s.badges.includes(i)?badge('已达成','q1'):ico('lock'),'option')).join('')+'</div>';
 else body+='<div class="list">'+GOALS.slice(0,Math.min(s.goal+1,s.signed?14:1)).map(([t,d,k,n],i)=>flex('<strong>'+pad(i+1)+'　'+t+'</strong><br><small>'+d+'</small>',i<s.goal?'已领取':i===s.goal?badge('进行中','q1'):cash(n),'option')).join('')+'</div>';
 panel('城市图鉴',body,'收藏册',btn('odds','探索概率')+(P.available(s).badges?btn('badgepanel','平台成就','primary'):btn('market','去房源簿','primary')),true)
}
function daily(){
 let d=E.daily(s),a=P.available(s),x=E.totals(s),done=s.dayClaims.includes(s.days),q=d.k>=30;
 let current=q?29:done?d.k-1:d.k;let rewards=a.ad&&s.ads<2?`<div class="project"><h3>自选补给</h3>${note('完整观看一次激励视频，可领补贴。今日剩 '+(2-s.ads)+' 次，关闭不影响经营。')}<div class="row wrap">${btn('video:bonus','看视频 · 现金 +'+cash(Math.floor(x.net*.08)),'chip',!x.net)}</div></div>`:'';
 panel('街区手记',`<div class="between"><h3>${q?'长住此城':'第 '+(current+1)+' 期 · '+EVENTS[current%6]}</h3><strong>${d.k} / 30</strong></div>
 <div class="stamps">${Array.from({length:30},(_,i)=>i<d.k?'<button class="done" data-do="letter:'+i+'" aria-label="重读第 '+(i+1)+' 期手记">✓</button>':'<span class="'+(i===d.k&&!done?'target':'')+'">'+pad(i+1)+'</span>').join('')}</div>
 ${story(current)}${q?note('三十枚印章已集齐，新的城市仍等着你。'):done?note('今天的委托完成了。下一期将在 '+until((s.first+(s.days+1)*86400000-s.stamp)/1000)+' 后开放。'):`<div class="project">${flex('经营 1 套'+TRAITS[d.next]+' ≥ '+d.threshold+' 的房产',d.ok?'已达标':'待完成')}${flex('奖励 '+cash(d.prize),btn(d.ok?'stamp':'market',d.ok?'领取印章':'寻找房源','primary'))}</div>`}
 <small>每个现实经营日可领一次，漏签不会清零。点已盖的章可重读手记。</small><hr>
 <h3>程序员的副业</h3>${note('离职后仍能接些小活，补足保证金。今天还有 '+(6-s.visits)+' 份工单。')}
 ${flex('修复一个程序问题',btn('work','接单 +¥580','linebtn',s.visits>=6))}${rewards}`,'经营第 '+(s.days+1)+' 天',btn('album','查看图鉴')+btn('book','收支账本'))
}
function letter(i){panel('街区手记',story(i)+note('第 '+(s.dayClaims[i]+1)+' 天完成委托 · '+EVENTS[i%6]),'街区手记',btn('back','返回手记','primary'))}
function rank(){
 let a=P.available(s),x=E.totals(s);
 panel('全球月租榜',`<div class="stats">${metric('本月净租金',cash(x.net))}${metric('历史最高',cash(s.record))}${metric('当前名次',a.rank?'榜内查看':'未上榜')}</div>
 ${note('按当前组合每月净租金降序排名。扣除预计空置、上家租金、物业维护、房产税和公司管理费。卖房、委托、广告奖励均不直接计分。')}
 ${!a.rank?'<div class="project"><h3>'+(s.trial?'沙盘不参与排名':'当前为本地试玩')+'</h3><p class="note">未连接 TapTap 公共榜。这里仅显示你的真实经营记录。</p></div>':''}
 <h3>各城市月租贡献</h3>${x.admin?note('以下为扣除公司管理费前的收益，合计扣除 '+full(x.admin)+'。'):''}${CITY.map((c,i)=>{if(c.open>s.peak)return '';let v=s.deals.filter(p=>p.c===i).reduce((a,p)=>a+E.bill(p).net,0);return '<div class="cityshare">'+flex(c.name,full(v))+prog(v,x.before||1)+'</div>'}).join('')}`,'月净租金 · '+(s.trial?'沙盘':a.rank?'TapTap':'本机'),btn('book','核对账本')+(a.rank?btn('board','查看全球榜','primary'):btn('assets','管理资产','primary')))
}
function settings(){
 let api=P.available(s);
 panel('经营设置',`<div class="rows">${flex('操作音效',btn('sound',s.sound?'已开启':'已关闭','chip '+(s.sound?'on':'')))}${flex('街区天气',btn('climate',weather[s.weather]+ico('next'),'chip'))}${flex('经营方式',badge(s.trial?'开发商沙盘':s.biz.lesson?'新手体验':'常规经营','q1'))}</div>
 ${s.biz.lesson?btn('return','回到原存档','quickLine'):s.signed&&!s.trial?btn('lesson','体验二房东开局 · 保留当前进度','quickLine'):''}<h3>存档</h3>${note(P.storage()?'交易后和每 10 秒自动保存。外部备份仅可载入沙盘。'+(api.cloud?'常规进度可在平台内用云存档迁移。':'进度只存在当前浏览器，切换设备不会同步。'):'此环境限制了本地存储。请在支持本地保存的浏览器打开游戏。')}
 <div class="row wrap">${btn('export','导出备份')}${btn('import','读取备份')}${api.cloud?btn('cloud','TapTap 云存档','primary'):badge('云存档未连接')}</div>
 <input id="importFile" hidden type="file" accept=".json,application/json">
 ${E.builder(s)&&!s.biz.lesson||s.trial?`<hr><h3>${s.trial?'沙盘时间':'开发商沙盘'}</h3>${note(s.trial?'可快进模拟经营。此档不会上传云端、提交榜单或触发广告。':'保留经营进度，另开沙盘试建项目和快进。')}
 <div class="row wrap">${s.trial?btn('advance:1','快进 1 小时')+btn('advance:12','快进 12 小时')+btn('advance:24','快进 1 天')+btn('return','回到常规经营','primary'):btn('sandbox','进入开发商沙盘')}</div>`:''}
 <hr>${flex(btn('credits','地图与制作说明','plain'),s.biz.lesson?btn('return','结束体验'):btn('reset','重新开局','plain accent'))}`,'房产大亨　/　V 0.6.0');
 $('importFile').onchange=async e=>{
  let f=e.target.files[0];if(!f)return;
  try{if(f.size>8e6)throw Error();let o=JSON.parse(await f.text());if(!P.valid(o))throw Error();snapshot=o;delete snapshot.demo6;snapshot.trial=true;if(snapshot.biz)snapshot.biz.lesson=false;openPage('restore','file')}catch{toast('备份格式不符合当前版本')}
 }
}
function sandbox(){panel('开发商沙盘',note('沙盘从 3 亿元模拟资金和一套曼哈顿产权房开始，可以到任意城市开工。快进只在沙盘有效，所有经营数据与常规档分开。再次进入会读取上次沙盘进度。'),'独立试玩 · 不参榜',btn('back','取消')+btn('trial','进入沙盘','primary'))}
function credits(){
 let m=District.plots[s.city],meta=m.scene.meta;
 panel('地图与制作说明',`<details><summary>二房东手记 · 主视觉</summary>${note('立体建筑会随签约、装修和退租改变。居民沿用粗墨线、白脸、点状五官和纯色服装。')}</details><h3>${CITY[s.city].name} · ${CITY[s.city].place}</h3>${note('根据 OpenStreetMap 的 '+meta.size+' 米街区快照简化水系和道路。地块、绿化、楼宇、价格及租约均为游戏设计。')}
 <a href="${m.city.seasons[0].note.url}" target="_blank" rel="noopener">本地建筑参考 · ${m.city.seasons[0].note.source} ↗</a>
 <hr><p class="note">城市和植被美术参考 <a href="https://april-zhu.com/pocketcity" target="_blank" rel="noopener">Pocket City 与 Pocket Nature · April Zhu</a>。界面参考 Tinycharts 与 Corner Cafe 示例。地图数据 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a>。街道和水系几何数据随游戏嵌入。</p><details><summary>完整署名与许可</summary><pre>${esc($('license').textContent)}</pre></details>`,'城市手记 · 地图来源')
}
function climate(){panel('街区天气',note('天气仅改变街区的色调，不影响租金。')+'<div class="weather">'+Object.keys(weather).map(k=>btn('weather:'+k,ico(k)+weather[k],'chip '+(k===s.weather?'on':''))).join('')+'</div>','街景切换')}
function cloud(){
 panel('云存档',note(chosenSave?'当前云端　'+esc(chosenSave.summary||chosenSave.name):'尚未创建云存档。')+note('本机　'+full(E.worth(s))+' · 第 '+num(s.month+1)+' 月。上传会保存当前进度，读取前可再次核对。'),'TapTap',btn('pull','读取云端','linebtn',!chosenSave)+btn('upload',chosenSave?'确认覆盖云端':'创建云存档','primary'))
}
function restore(kind){
 panel(kind==='file'?'将备份载入沙盘':'恢复云存档',note('即将载入第 '+num(snapshot.month+1)+' 月、净资产 '+cash(E.worth(snapshot))+' 的存档。'+(kind==='file'?'外部备份只在沙盘打开，避免影响月租榜。此操作将替换原沙盘。':'此操作将替换本机常规存档。')),'存档确认',btn('back','取消')+btn('load','确认载入','primary'))
}
function reset(){panel('重新开局',note('这会清除当前'+(s.trial?'沙盘':'常规经营')+'的所有本地进度。另一个档位会保留。可先在设置中导出备份。'),'请确认',btn('back','保留进度')+btn('restart','清除并重开','danger'))}
function away(income,seconds){panel('欢迎回来',`<h3>离开期间，租金已入账</h3><div class="stats">${metric('结算时长',until(seconds))}${metric('到账净租金',cash(income))}${metric('当前现金',cash(s.money))}</div>${note('离线最多累计 16 小时。施工队也按实际结算时长推进工程。')}`,'自动经营',btn('close','回到街区','primary'))}
const renderers={career,gear6,guide,other,contacts,neighbors:contacts,seek4,human,pick4,choose:id=>pick4(id,true),receipt4,leave4,swap4,relic,affix,trends,deed,theatre,assetList,club,proposal,collection,negotiate,typeview,letter,market,assets,book,cities,view:view4,manage:id=>detail(id,true),improve,sell,build,start,deliver,album,rank,daily,settings,credits,odds,sandbox,reset,climate,cloud,restore,away};
function swap(next){
 s=V.enter(next);contactList=contactPage=0;document.body.classList.add('tour');candidate=target=0;receipt=null;tab='types';featured=0;sheetIndex=0;soldSnapshot=null;searchMode=0;highlight=[];trackCash=-1;oldDelivery='';historyTime=Date.now();E.sync(s);E.update(s);P.save(s);layer='offer';marketFilter='all';cityFilter=-1;page=0;closePage();mount();P.sync(s)
}
function makeTrial(){
 let a=E.newGame(Date.now(),Date.now(),true);a.money=300000000;a.city=4;a.peak=a.money;a.month=141;a.log=[];E.log(a,'沙盘启动资金',a.money);
 let p=a.offers[4].find(x=>x.t===0&&E.own(x));E.acquire(a,p.id,E.best(p));a.money=300000000;E.update(a);return a
}
function checkTrade(){if(s.peak>=CITY[s.city].open)return true;toast('净资产峰值达到 '+cash(CITY[s.city].open)+' 后开放交易');return false}
async function action(cmd){
 let [k,x,y]=cmd.split(':'),id=Number(x);
 if(lockAction)return;const when=s.trial?Math.max(s.stamp,Date.now()):Date.now();E.sync(s,when);sound();
 if(k==='cities'&&!s.owned.length){openPage('guide');return}
 if(k==='district'||k==='tour'||k==='home'){closePage();District.control('home');return}
 if(k==='career'){openPage('career');return}
 if(k==='gear6'){if(screenName==='gear6')go('gear6',id);else openPage('gear6',id);return}
 if(k==='wear6'){if(screenName==='gear6'&&G.equip(s,id)){P.save(s);refresh();toast('加成已更新')}return}
 if(handle4(k,id,y))return;
 if(k==='listPage'){sheetIndex+=id;refresh(false);return}
 if(k==='albumPage'){albumIndex+=id;refresh(false);return}
 if(k==='tryfit'){refitChoice=id;refresh();return}
 if(k==='improve')refitChoice=-1;
 if(townAction(k,id,y))return;
 if(k==='close'||k==='home')return closePage();
 if(k==='back')return back();
 if(k==='cam'){District.control(x);return}
 if(k==='layer'){layer=x;draw();if(x==='owned'&&!s.deals.some(p=>p.c===s.city))toast('当前街区还没有经营中的房产');return}
 if(k==='weather'){s.weather=x;District.weather(x);P.save(s);draw();if(modal.open)back();return}
 if(k==='seek'){sheetIndex=0;if(!checkTrade())return;marketFilter='new';sort='low';openPage('market');return}
 if(k==='market'&&s.peak<CITY[s.city].open){openPage('cities');checkTrade();return}
 if(k==='market'){sheetIndex=0;marketFilter='all';sort='default';searchMode=0;highlight=[]}
 if(k==='assets'){cityFilter=-1;page=0}
 if(k==='view'||k==='manage'){
  if(k==='view'&&!checkTrade())return;
  let p=(k==='view'?E.listed(s):s.deals).find(p=>p.id===id);if(!p)return;
  mode=k==='view'?E.best(p):p.mode;openPage(k,id);return
 }
 if(k==='siteCity'&&E.builder(s)&&CITY[id]){
  if(id!==s.city){s.city=id;layer='offer';searchMode=0;highlight=[];marketFilter='all';District.init(id,s.weather);draw();P.save(s)}
  return refresh(false)
 }
 if(k==='visit'){if(!s.owned.length||s.peak<CITY[id].open)return;target=candidate=0;featured=0;sheetIndex=0;
   s.city=id;highlight=[];searchMode=0;layer='offer';marketFilter='all';cityFilter=-1;let into=prev.at(-1)?.[0];P.save(s);closePage();District.init(s.city,s.weather);draw();
   if(s.peak<CITY[s.city].open)toast('街区预览 · 交易需净资产 '+cash(CITY[s.city].open));
   else if(into==='assets'||into==='trends'||into==='build'||into==='market'||into==='neighbors'||into==='scout')openPage(into);
   return
 }
 if(k==='filter'){highlight=[];marketFilter=x;refresh(false);return}
 if(k==='page'){page+=id;refresh(false);return}
 if(k==='assetfilter'){cityFilter=id;page=0;refresh(false);return}

 if(k==='save'){if(s.saved.some(h=>h.id===id)&&s.offers[s.city].length>=12)return toast('请先腾出一个房源位');if(!E.reserve(s,id))return toast('最多收藏 3 套，请先取消一套');commit('收藏状态已更新','');refresh();return}

 if(k==='up'){
  if(!E.upgrade(s,id,+y))return toast('装修位已用完或余额不足');const h=s.deals.find(h=>h.id===id);mode=h.mode;refitChoice=-1;featured=id;
  if(prev.at(-1)?.[0]==='receipt4'){prev=[];go('manage',id)}
  else if(prev.length)back();else go('manage',id);
  commit(M.works[+y]+'已装好 · 月净租 '+cash(E.bill(h).net),'new');return
 }
 if(k==='dispose'){if(E.remove(s,id)){if(!s.deals.length&&s.money<8100&&s.city!==0){s.city=0;District.init(0,s.weather)}closePage();commit('结清成功，资金已到账')}return}
 if(k==='ground'){if(E.begin(s,id)){back();commit('施工队已进场','new')}else toast('暂时无法开工');return}
 if(k==='handover'){if(E.deliver(s,id,+$('share').value)){back();commit('交付完成，租售已结算','new')}return}
 if(k==='gallery'){tab=x;albumIndex=0;refresh(false);return}
 if(k==='stamp'||k==='work'){if((k==='stamp'?E.stamp:E.work)(s)){commit('资金已到账');refresh()}return}
 if(k==='sound'){s.sound=!s.sound;P.save(s);refresh();return}
 if(k==='trial'){P.save(s);swap(P.load(true)||makeTrial());if(E.builder(s))openPage('build');return}
 if(k==='return'){P.save(s);swap(P.load()||V.start());return}
 if(k==='finishLab'&&s.trial&&s.jobs.length){
  let months=Math.min(...s.jobs.map(j=>j.due))-s.month;
  if(months>0){
   let dt=0,m=s.month,until=m+months;
   for(let [limit,dur] of [[18,8],[60,40],[140,65],[Infinity,2040]])if(m<limit&&m<until){let n=Math.min(until,limit);dt+=(n-m)*dur;m=n}
   let end=s.stamp+Math.ceil(dt*1000)+25;
   while(s.stamp<end)E.sync(s,Math.min(end,s.stamp+3600e3));
  }
  historyTime=Date.now();commit('项目已竣工，等待交付','new');openPage('build');return
 }
 if(k==='advance'&&s.trial){
  let amount=0;for(let n=0;n<id;n++)amount+=E.sync(s,s.stamp+3600000).income;
  commit('沙盘推进 '+id+' 小时，租金 +'+cash(amount));refresh();return
 }
 if(k==='restart'){swap(s.trial?makeTrial():V.start());return}
 if(k==='export'){
  P.save(s);let url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='房产大亨_'+(s.trial?'沙盘':'常规')+'_第'+num(s.month+1)+'月.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);return
 }
 if(k==='import'){$('importFile').click();return}
 if(k==='load'&&snapshot){let next=snapshot;snapshot=null;swap(next);toast('已恢复存档');return}
 if(['cloud','upload','pull','board','badgepanel','video'].includes(k)){
   const source=s;lockAction=true;
   try{
    if(k==='video'){let ok=await P.video(s);if(source===s&&ok&&E.benefit(s,x)){commit('补给已到账');refresh()}else toast('本次未发放奖励，经营不受影响')}
    if(k==='cloud'){chosenSave=await P.slot();if(modal.open)openPage('cloud')}
    if(k==='upload'){await P.upload(s,chosenSave?.fileId||null);if(modal.open)back();toast('云存档已保存')}
    if(k==='pull'){snapshot=await P.download(s,chosenSave);if(modal.open)openPage('restore','cloud')}
    if(k==='board'){P.sync(s);await P.board(s)}
    if(k==='badgepanel'){P.sync(s);P.panel()}
   }catch{toast('平台暂未响应或云端版本已变化，本地进度已保留')}
   finally{lockAction=false}
   return
 }
 if(Object.hasOwn(renderers,k))openPage(k,...(x===undefined?[]:[id]));
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-do]');if(b&&!b.disabled)action(b.dataset.do).catch(err=>{console.error(err);toast('操作没有完成，请重新打开面板')})});
function accrue(explain=false){
 if(s.trial&&s.stamp>Date.now()){const n=Date.now();if(historyTime)E.sync(s,s.stamp+Math.max(0,n-historyTime));historyTime=n}
 else {let x=E.sync(s);historyTime=Date.now();if(explain&&x.seconds>120&&x.income>1&&!modal.open)openPage('away',x.income,x.seconds)}
 hud();
 if(modal.open&&['build','deliver','start','sell','book','cities'].includes(screenName)&&Date.now()-renderAt>4600){
   if(screenName==='deliver')$('share')?.oninput();else if(screenName!=='book')refresh()
   renderAt=Date.now()
 }
}
let offline=E.sync(s);E.update(s);P.save(s);mount();P.sync(s);
if(offline.seconds>120&&offline.income>1)openPage('away',offline.income,offline.seconds);
enterDraw5();window.addEventListener('hashchange',enterDraw5);
setInterval(()=>{if(!document.hidden)accrue()},750);
setInterval(()=>P.save(s),10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)P.save(s);else{accrue(true);P.save(s)}});
window.addEventListener('pagehide',()=>P.save(s));
window.addEventListener('keydown',ev=>{
 if(!modal.open&&ev.key==='?'&&tourOn())openPage('guide');
});
let resizeJob;window.addEventListener('resize',()=>{clearTimeout(resizeJob);resizeJob=setTimeout(()=>{if(modal.open&&['assets','assetList','market'].includes(screenName))refresh(false)},150)});
