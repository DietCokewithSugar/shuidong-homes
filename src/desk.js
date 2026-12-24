// The desk shows only one next objective. Both sides of a new lease can be sourced first.
const V=Venture;
let target=0,candidate=0,preferredPair=null,contactPage=0,contactList=0,receipt=null,deskCode='',lastLine='',flash=null,housePage=0;
const leads=()=>V.available(s), freePeople=()=>V.idle(s), person=id=>s.biz.people.find(x=>x.id===id), picked=p=>V.pick(s,p,preferredPair?.home===p.id?preferredPair.client:0);
const levelTitle=()=>s.trial?'开发商沙盘':E.builder(s)?'开发商':s.owned.length?'产权房东':'二房东';
const currentLease=()=>leads().find(h=>h.id===target&&h.kind==='sub')||leads().filter(h=>h.kind==='sub').sort((a,b)=>+(E.ask(s,b)<=s.money)-+(E.ask(s,a)<=s.money))[0];
const pctRate=x=>+(x/10).toFixed(1)+'%';
const iconPerson=()=>'<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="7" r="4"/><path d="M3 21v-2a9 7 0 0 1 18 0v2z"/></svg></i>';
function aim(){
 const p=currentLease(),x=freePeople().length,signed=s.signed,own=V.permit(s);
 if(s.demo6)return ['看看你的街区','点房屋试装修，点左上头像换装备。切换城市可体验从空地开始。','cities','切换城市'];
 if(s.trial)return ['试建第一栋楼','可在设置快进工期，竣工后决定自持多少套。','build','开发项目'];
 if(!signed||!s.deals.length||!own&&s.subbed<2){
  const h=!signed?'赚到第一笔租差':!s.deals.length?'重新开始收租':'再签一份转租合同';
  return p&&x?[h,'房和人都齐了。核对月租差，再付签约金。','view:'+p.id,'配对签约']:p?[h,'房源已留好。找一位租客，签约后开始收租。','seek4:1','去找人']:x?[h,'已认识租客。找一套可转租的房，算算每月能赚多少。','seek4:0','去找房']:[h,'先找房或找人都行。凑齐一对，签约赚租差。','seek4:0','去找房']
 }
 if(!own)return ['累计收租满 ¥1,000','租金自动到账，攒够后可以找产权房。','book','查看进账'];
 if(p&&x)return ['多赚一份租差','核对这份新租约的月净租，合适再签。','view:'+p.id,'配对签约'];
 if(p&&!x&&s.money>=E.ask(s,p)+V.fee(s,1,0))return ['给新房找位租客',p.name+'已留好，找一位偏好契合的租客。','seek4:1','去找人'];
 if(!s.owned.length){
  const p=leads().filter(h=>h.kind==='own').sort((a,b)=>E.ask(s,a)-E.ask(s,b))[0];

  return p?['买下第一套房',p.name+' · '+cash(E.ask(s,p))+(s.money<E.ask(s,p)?'，继续转租攒钱。':'，可以出手了。'),'view:'+p.id,'核对房价']:['攒钱买下第一套房','继续转租攒钱，比较产权房的折扣与月租。','seek4:2','找产权房']
 }
 const next=CITY.findIndex(t=>t.open>s.peak);
 if(next>0&&!s.cities.includes(next-1)&&s.city!==next-1)return ['在'+CITY[next-1].name+'落脚','已达到新城市的门槛，前往当地找房。','cities','切换城市'];
 if(next>0)return ['进军'+CITY[next].name,'净资产峰值 '+cash(s.peak)+' / '+cash(CITY[next].open)+'，继续收租或淘房。','seek4:2','淘产权房'];
 if(!s.owned.includes(4)&&s.city===4)return ['取得纽约房契','找到一套纽约产权房，买下后继续积累净资产。','seek4:2','找产权房'];
 if(!s.owned.includes(4))return ['取得纽约房契','去纽约买下第一套产权房。','cities','切换城市'];
 if(!E.builder(s))return ['成为开发商','净资产峰值 '+cash(s.peak)+' / '+cash(PERMITS),'seek4:2','淘产权房'];
 if(!s.delivered.length)return ['第一次交楼','挑选地块，建好后决定自持与出售套数。','build','开发项目'];
 const g=GOALS[s.goal];return g?[g[0],g[1],g[2],{assets:'查看资产',market:'找房',cities:'切换城市',build:'开发项目',album:'看图鉴',daily:'看委托'}[g[2]]]:['五城经营中','继续收藏金色词条和传世建筑。','album','看图鉴']
}
function nextLock(){
 if(!s.signed)return '首单签约后开放房产、装修和图鉴';
 if(!V.permit(s))return '转租 2 份、净收 ¥1,000 后开放产权';
 if(!s.owned.length)return '购入首套产权房，开启跨城经营';
 const c=CITY.find(q=>q.open>s.peak);
 return c?'净资产峰值 '+cash(c.open)+' 开放'+c.name:!E.builder(s)?'买过纽约产权房，峰值达 ¥7,500 万开放开发':'五座城市均已开放'
}
function guide(){
 const [title,line,act,cta]=aim(),p=!!currentLease(),x=freePeople().length>0;
 const steps=V.permit(s)?[[true,'转租赚差价','两份转租和累计租金目标已完成。'],[!!s.owned.length,'攒钱买房','找产权房，比较折扣与租金回报。'],...(s.owned.length?[[s.cities.length>1,'跨城经营','净资产峰值达标后，切换城市，在当地找房、找人。']]:[]),...(E.builder(s)?[[!!s.delivered.length,'开发楼盘','拿地施工，竣工时决定出售和留租数量。']]:[])]:!s.signed?[[p,'找到房子','支付探索费，拿到可转租的房源。签约前不用交租。'],[x,'找到租客','也可以先找人。每位租客有不同的溢价和偏好。'],[false,'签约收租','先核对租差和签约金。按下签约才扣款，之后自动收租。']]:[[true,'有了现金流','每月净租会逐秒到账，点顶部现金可看账本。'],[s.subbed>=2,'把租差投入下一单','付费探索，挑出好房和高溢价租客。装修可提高匹配收益。'],[V.permit(s),'解锁产权交易','累计签过 '+s.subbed+' 份转租，已收 '+cash(s.earned)+'。']];
 panel('我的经营路线',`<div class="wayTitle"><small>现在要做</small><h3>${title}</h3>${line}</div>${steps.map(([ok,t,d],i)=>'<div class="way"><b class="'+(ok?'done':'')+'">'+(ok?'✓':i+1)+'</b><span><strong>'+t+'</strong><small>'+d+'</small></span></div>').join('')}<div class="lockRow">${ico('lock')}${nextLock()}</div>${s.biz.legacy?btn('lesson','独立体验新版开局','quickLine'):''}`,levelTitle()+' · '+CITY[s.city].name,btn('close','回到首页')+btn(act,cta,'primary'))
}
function navigation(){
 const nav=$('nav'),v=s.signed||s.trial;
 let links=[];
 if(leads().length||v)links.push(['market','房源','shop']);
 if(s.biz.people.length||v)links.push(['contacts','人脉','person']);
 if(v)links.push(['assets','房产','city'],['album','图鉴','book'],['other','更多','mark']);
 nav.innerHTML=links.map(([a,b,k],i)=>btn(a,(k==='person'?iconPerson():ico(k))+b,'')).join('');
 document.body.classList.toggle('startDesk',links.length===0);
 document.body.classList.toggle('firstDesk',!v);

 $('funds').querySelectorAll('button').forEach(b=>b.dataset.do=v?'book':'guide')
}
function other(){
 const names=[['guide','经营路线','book'],['book','收支账本','cash'],['daily','街区手记','mark'],['career','成长手册','cup'],['settings','经营设置','gear']];
 if(V.permit(s))names.push(['trends','市场行情','chart'],['collection','独家房契','key']);
 if(s.owned.length)names.push(['cities','切换城市','city'],['rank','月租榜','cup']);
 if(E.builder(s))names.unshift(['build','楼盘开发','build']);
 panel('经营工具','<div class="toolsGrid">'+names.map(([k,n,icoName])=>btn(k,ico(icoName)+n,'toolTile')).join('')+'</div><div class="lockRow">'+ico('lock')+nextLock()+'</div>',levelTitle(),btn('close','回到首页','primary'))
}
function signature4(){return [Math.floor(s.month),V.permit(s),s.signed,CITY.filter(c=>s.peak>=c.open).length,T.ready(s),aim()[0]].join('|')}
function tourTick(){

 if($('earned4'))$('earned4').textContent=cash(s.earned);

 const key=signature4();
 if(tourOn()&&key!==deskCode){
  const diff=deskCode.split('|')[0]!==key.split('|')[0];showDesk();
  if(modal.open&&diff&&['trends','book','market','view','deal4','guide','manage'].includes(screenName)&&!['SELECT','INPUT'].includes(document.activeElement?.tagName))refresh()
 }
 if(modal.open&&screenName==='seek4'){
  if($('panelBody').dataset.rank6!==String(G.level(s)))refresh();
  const k=locationArgs[0];document.querySelectorAll('[data-cost4]').forEach(b=>{const j=+b.dataset.cost4;let r=V.reason(s,k,j);b.disabled=!!r;b.querySelector('em').textContent=r||'支付 '+full(V.fee(s,k,j))})
 }
}

function humanRow(x,cmd,extra=''){
 const h=V.host(s,x.id);
 return btn(cmd,face(x.face)+'<span class="grow"><b>'+esc(x.name)+' '+rarityStamp(x)+'</b><small>'+esc(x.job)+' · 偏好'+TRAITS[x.f]+'</small></span><span class="end"><b>'+(h?'已入住':x.legacy?'原租客':'+'+pctRate(V.premium(x)))+'</b><small>'+(extra||h?.name||'基础溢价')+'</small></span>','person4')
}
function contacts(){
 const a=V.pool(s),free=V.idle(s),rows=contactList===1?free:contactList===2?a.filter(x=>V.host(s,x.id)):a;
 const n=innerHeight<700?3:5,pages=Math.max(1,Math.ceil(rows.length/n));contactPage=Math.min(contactPage,pages-1);

 panel('人脉簿',sortBar([[0,'全部 '+a.length],[1,'可配对 '+free.length],[2,'已入住 '+(a.length-free.length)]],contactList,'cmode')+

 (rows.slice(n*contactPage,(contactPage+1)*n).map(x=>humanRow(x,'human:'+x.id)).join('')||note('这里还没有人。'))+paging(contactPage,pages,'cpage')+(T.local(s,s.city)>=3?btn('club','本城在租满 3 套 · 共建街区','quickLine'):''),
 CITY[s.city].name+' · 每人同时住一套',btn('market','看房源')+btn('seek4:1','找人','primary'))
}
function human(id){
 let x=person(id);if(!x)return back();
 const h=V.host(s,id),p=currentLease(),k=x.n,source=x.legacy?'旧租约':V.channels[x.j];

 const hints=x.legacy?'沿用旧租约的心愿和租金算法。':'每月多付基础租金的 '+pctRate(V.premium(x))+'，若'+TRAITS[x.f]+'达到 70，再加 2.5%。';
 const homes=leads().filter(h=>!E.own(h));
 const foot=h?btn('manage:'+h.id,'查看住处','primary'):p?btn('planPair:'+p.id+':'+x.id,'配对算租差','primary'):btn('seek4:0','下一步 · 找房','primary');
 panel(esc(x.name),`<div class="portrait4 tier${x.r}">${face(x.face,'hero4')}<div>${rarityStamp(x)}<h3>${esc(x.job)}</h3><b>偏好${TRAITS[x.f]}</b></div></div>
 <div class="benefit4">${h?'每月为你增加 '+cash(E.bill(h).guest):'租客愿意多付多少？'}<small>${h?'住在 '+label(h)+' · ':''}${hints}</small></div>
 ${x.legacy?'':btn('replayPerson:'+x.id,ico('refresh')+'回放出场','playback5')}
 ${h?'':homes.length?'<h3>选房配对</h3>'+homes.slice(0,4).map(f=>btn('planPair:'+f.id+':'+x.id,house(f,'lotThumb')+'<span class="grow">'+label(f)+'<small>'+TRAITS[x.f]+' '+f.attrs[x.f]+' · '+(V.fit(f,x)?'契合':'基础溢价')+'</small></span><b>+'+cash(V.extra(f,x))+'/月</b>','person4')).join(''):note('已收入人脉簿，找到房源后可以签约。')}
 ${!h&&!x.legacy?btn('leave4:1:'+id,'移出人脉簿','plain accent'):''}`,source+' · '+CITY[x.c].name,btn('contacts','人脉簿')+foot)
}

function market(){
 const groups=[['all','全部'],['sub','转租'],...(V.permit(s)?[['own','产权']]:[]),['can','预算内'],['special','金色词条'],['low','折价 ≥12%'],['new','未收集'],['saved','已收藏']];
 const sorts=[['default','最新线索'],['gap','折价优先'],['rare','品质优先'],['low','总价最低'],['roi','回报最高']];
 const el=(a,v)=>a.map(([k,n])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+n+'</option>').join('');
 let items=leads().filter(p=>marketFilter==='all'||p.kind===marketFilter||marketFilter==='can'&&s.money>=E.ask(s,p)||marketFilter==='special'&&p.tags.some(k=>k>=6)||marketFilter==='low'&&M.gap(s,p)>=.12||marketFilter==='new'&&s.types[p.t]==null||marketFilter==='saved'&&s.saved.includes(p));
 const weight=p=>sort==='gap'?M.gap(s,p):sort==='rare'?p.r*50+p.tags.length*4+p.tags.filter(x=>x>5).length:sort==='low'?-E.ask(s,p):sort==='roi'?E.investment(s,p,bestTenant(p)).roi:p.id;
 items.sort((a,b)=>weight(b)-weight(a));
 let n=lotsPerPage(),pages=Math.max(1,Math.ceil(items.length/n));sheetIndex=Math.min(sheetIndex,pages-1);
 panel('房源簿',`<div class="searchRibbon"><select id="filtering" aria-label="筛选">${el(groups,marketFilter)}</select><select id="sorting" aria-label="排序">${el(sorts,sort)}</select>${V.permit(s)?btn('trends','行情','chip'):btn('guide','路线','chip')}</div>
 <div class="lotGrid">${items.slice(n*sheetIndex,n*(sheetIndex+1)).map(p=>dealRow(p)).join('')||note(leads().length?'当前筛选没有结果。':'花游戏币找一套房，找到的线索会留在这里。')}</div>
 ${paging(sheetIndex,pages,'listPage')}
 ${sort==='roi'?note('回报按新增税后月净租 ÷ 当前投入计算；转租以最佳空闲租客估算，无租客时仅供参考。'):''}
 ${s.offers[s.city].length>=12?note('房源簿已满。签约、收藏或移除一套后即可继续。'):''}`,CITY[s.city].name+' · '+items.length+' 套 · 线索长期保留',wallet()+btn('seek4:0',V.permit(s)?'找转租':'找房','primary')+(V.permit(s)?btn('seek4:2','找产权房','linebtn'):''),true);
 $('filtering').onchange=e=>{marketFilter=e.target.value;sheetIndex=0;refresh(false)};
 $('sorting').onchange=e=>{sort=e.target.value;sheetIndex=0;refresh(false)};hud()
}
function odds(){panel('探索规则',rankNote()+chanceTable()+note('上表不含成长和保底加成。每类探索分别累计，8 次内至少获得一条'+RAR[V.floor(s)]+'线索。当前保底后的概率可在各渠道页查看。')+note('最高同时在租 1 套解锁稀有，4 套解锁典藏，8 套解锁传世。首次达到 2、15、30 套时还会提高概率。')+note('折价至少 12% 算捡漏。典藏至少 2 条词条、其中至少 1 条金色。传世 3 条，至少 2 条金色。'),'三种渠道 · 每次一条线索',btn('close','知道了','primary'))}
function cashStrip(b){
 const received=b.gross-b.vacancy+b.guest+b.club;
 return `<div class="rent4"><div><small>租客实付</small><b>${cash(received)}</b></div><span>−</span><div><small>${b.up?'交给房东':'房产税'}</small><b>${cash(b.up||b.tax)}</b></div><span>−</span><div><small>维护费</small><b>${cash(b.service)}</b></div><span>=</span><div><small>月净租</small><b class="green">${cash(b.net)}</b></div></div>`
}
function view4(id){
 const p=leads().find(t=>t.id===id);if(!p)return back();
 const owned=E.own(p),x=owned?null:picked(p),v=x?V.assign({...p},x):p,b=E.bill(v,E.best(v)),cost=E.ask(s,p),keep=s.saved.includes(p),linked=p.signature!=null||p===s.town.hunt?.p,fee=p.channel!=null?V.fee(s,owned?2:0,p.channel):0;
 const canSign=owned||x,investment=E.investment(s,p,x),inc=investment.increment;
 const go=canSign?payBtn('closeDeal:'+id+':'+(x?.id||0),(owned?'买入 ':'签约 ')+cash(cost),cost):btn('seek4:1','下一步 · 找人','primary');
 const action=p.cut==null&&p.signature==null?btn('negotiate:'+id,'试试议价','chip'):badge(p.signature!=null?'独家价':p.cut?'已省 '+p.cut+'%':'原价');
 const personBlock=owned?'':x?humanRow(x,'pick4:'+p.id,(V.fit(p,x)?'契合 · ':'')+'换租客'):btn('seek4:1',iconPerson()+'还差一位租客 · 找人','quickLine');
 const sticker=owned?'购入价':'签约金';
 panel(label(p),`${profile5(p,x)}
 <div class="price4"><div>${sticker} <b>${cash(cost)}</b></div>${action}</div>
 ${comparison(p,cost,M.fair(s,p))}${personBlock}
 ${cashStrip(b)}
 <div class="stats">${metric('月净增 · 含管理费',cash(inc))}${metric('年化租金回报',pc(investment.roi))}${metric('静态回收',investment.months==null?'暂无':investment.months+' 月')}</div>
 <div class="signNote">${canSign?(owned?'产权房自动招租。':'签约即入住，退租可收回 '+cash(investment.refundable)+'。'):'尚无租客，以上回报仅按空房估算；签约后才开始收租。'}</div>
 <details><summary>收支明细</summary>
 ${note((fee?'本条探索费 '+cash(fee)+'。':'')+'回报仅计算当前合同的预计租金，不计未来行情、转售价格和探索费。租客实付按出租率折算，包含匹配和街区收益。'+(owned?'出售按行情计价，受持有期限约束。':'同城转租越多，下一份签约金越高。签约金的 83% 向下取整为可退押金。'))}<div class="ledger">${netRows(b)}</div></details>
 ${linked?'':'<div class="between">'+btn('save:'+id,keep?'取消收藏':'收藏保留','plain')+(keep?'':btn('leave4:0:'+id,'移除线索','plain accent'))+'</div>'}`,(owned?'产权房':'二房东 · 授权转租')+' · '+(p.urgent?'业主急售':p.channel!=null?V.channels[p.channel]:'独家线索'),wallet()+go);hud()
}
function pick4(id,occupied=false){
 const p=(occupied?s.deals:leads()).find(h=>h.id===id);if(!p)return back();
 const list=V.idle(s,p.c).sort((a,b)=>V.extra(p,b)-V.extra(p,a));
 panel('挑选租客',list.map(x=>humanRow(x,(occupied?'switch4:':'planPair:')+id+':'+x.id,'加租 '+cash(V.extra(p,x))+'/月')).join('')||note('同城暂无空闲租客。'),esc(p.name)+' · 每位租客只能住一套房',btn('back','返回')+(p.c===s.city?btn('seek4:1','找人','primary'):''))
}
function receipt4(){
 const p=s.deals.find(a=>a.id===receipt?.id);if(!p)return closePage();
 const gap=1-p.paid/p.benchmark;
 panel(p.tags.length===3?'三词条珍藏':gap>=.12?'捡漏成功':E.own(p)?'购入成功':'转租签约成功',`${profile5(p,p.client)}
 <div class="profit4"><span>每月净增</span><b>+${full(receipt.add)}</b></div>
 ${cashStrip(E.bill(p))}
 ${receipt.level?`<div class="promotion5">✦　在租峰值 ${s.biz.record} 套 · ${["","解锁稀有","稀有概率提升","解锁典藏","解锁传世","传世概率提升","在租档位满级"][receipt.level]}</div>`:''}
 ${btn('career',ico('cup')+'Lv.'+G.level(s)+'　+'+receipt.xp+' XP　'+(receipt.loot?'获得装备 ×'+receipt.loot:receipt.done.length?G.milestones[receipt.done[0]][0]:'成长手册')+ico('next'),'quickLine')}
 <div class="signNote">租金逐秒到账${receipt.bonus?' · 章节奖励 +'+cash(receipt.bonus):''}。${nextLock()}</div>
 <div class="wayTitle"><small>下一步</small><h3>${aim()[0]}</h3>${aim()[1]}</div>`,'已存档 · 第 '+s.signed+' 份合同',btn('improve:'+p.id,'装修')+btn('close','继续经营','primary'))
}
function leave4(k,id){
 panel('放弃这条线索？',note('移除后无法找回，支付的探索费不会退回。'),'清理位置',btn('back','保留')+btn('drop4:'+k+':'+id,'确认移除','danger'))
}
function swap4(id,cid){
 let p=s.deals.find(h=>h.id===id),x=person(cid);if(!p||!x)return back();
 const old=E.bill(p),b=E.bill(V.assign({...p},x)),diff=netChange(b.net-old.net);
 panel('确认换租',humanRow(x,'human:'+cid)+cashStrip(b)+note('组合月净租'+(diff<0?'减少 ':'增加 ')+cash(Math.abs(diff))+'。原租客会回到人脉簿。'),'免费调配 · '+esc(p.name),btn('back','取消')+btn('replace4:'+id+':'+cid,'确认入住','primary'))
}
function handle4(k,id,y){
 let j=Number(y);if(estateAction5(k,id,j))return true;
 if(k==='seek4'){if(!V.fee(s,id,0))return true;openPage('seek4',id);return true}
 if(k==='roll4'){
  if(screenName!=='seek4'||locationArgs[0]!==id)return true;
  const q=V.search(s,id,j);if(!q){toast(V.reason(s,id,j));return true}
  if(id===1){candidate=q.id;contactPage=contactList=0}else{target=q.id;sheetIndex=0;mode=E.best(q)}
  commit(null,'');prev=[];perform5(q,id);return true
 }
 if(k==='view'){let p=leads().find(t=>t.id===id);if(!p)return true;preferredPair=null;target=id;mode=E.best(p);openPage('view',id);return true}
 if(k==='closeDeal'){
  if(screenName!=='view'||locationArgs[0]!==id)return true;
  const before=E.totals(s).net,oldRank=V.rank(s),oldXP=s.growth.xp,oldDone=s.growth.done.length,oldDrops=s.growth.drops;
  if(!E.acquire(s,id,mode,j||undefined)){toast('请核对余额和租客状态');return true}
  target=candidate=0;const money=s.money;while(E.claim(s)){}
  receipt={id,xp:s.growth.xp-oldXP,done:s.growth.done.slice(oldDone),loot:s.growth.drops-oldDrops,level:V.rank(s)>oldRank?V.rank(s):0,add:E.totals(s).net-before,bonus:Math.round(s.money-money)};
  layer='owned';prev=[];commit(null,'new');go('receipt4');return true
 }
 if(k==='planPair'){
  const p=leads().find(t=>t.id===id),x=person(j);if(!p||!x)return true;
  candidate=j;preferredPair={home:id,client:j};target=id;mode=E.best(V.assign({...p},x));openPage('view',id);return true
 }
 if(k==='replace4'){
  if(V.link(s,id,j)){closePage();commit('租客已入住','new')}return true
 }
 if(k==='leave4'||k==='switch4'){openPage(k==='leave4'?k:'swap4',id,j);return true}
 if(k==='drop4'){
  if(V.drop(s,id,j)){closePage();commit('已移除');openPage(id===1?'contacts':'market')}
  else toast('请保留第一套可以签约的房子');return true
 }
 if(k==='contacts'){contactList=contactPage=0;openPage('contacts');return true}
 if(k==='cmode'||k==='cpage'){if(k==='cmode'){contactList=id;contactPage=0}else contactPage+=id;refresh(false);return true}
 if(k==='rescue'){if(!s.deals.length&&s.money<8100&&s.signed){s.money+=580;E.log(s,'临时接单',580);commit('报酬已到账')}return true}
 if(k==='lesson'){
  P.save(s);let a=V.start();a.biz.lesson=true;swap(a);return true
 }
 if(k==='return'&&s.biz.lesson){swap(P.load()||V.start());return true}
 if(k==='bargains'||k==='specials'||k==='seek'){
  sheetIndex=0;marketFilter=k==='bargains'?'own':k==='specials'?'special':'new';sort=k==='bargains'?'gap':'rare';openPage('market');return true
 }
 if(k==='album'){albumIndex=0;tab='types'}
 return false
}

