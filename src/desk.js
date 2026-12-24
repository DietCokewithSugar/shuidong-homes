// The desk shows only one next objective. Both sides of a new lease can be sourced first.
const V=Venture;
let contactPage=0,contactList=0,receipt=null,deskCode='',lastLine='',flash=null,housePage=0;
const leads=()=>V.available(s), freePeople=()=>V.idle(s), person=id=>s.biz.people.find(x=>x.id===id);
const levelTitle=()=>s.trial?'开发商沙盘':E.builder(s)?'开发商':s.owned.length?'产权房东':'二房东';
const currentLease=()=>Match9.homes(s)[0];
const pctRate=x=>+(x/10).toFixed(1)+'%';
const iconPerson=()=>'<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="7" r="4"/><path d="M3 21v-2a9 7 0 0 1 18 0v2z"/></svg></i>';
function aim(){
 const p=currentLease(),x=freePeople().length,signed=s.signed,own=V.permit(s);
 if(p&&x)return ['选房配对','','pairs9','配对签约'];
 if(s.demo6&&s.owned.length)return ['我的街区','','cities','切换城市'];
 if(s.trial)return ['试建第一栋楼','可在设置快进工期，竣工后决定自持多少套。','build','开发项目'];
 if(!signed||!s.deals.length||!own&&s.subbed<2){
  if(p)return ['找位租客','房源 '+Match9.homes(s).length+' 套','seek4:1','找人'];
  if(x)return ['找套合适的房','租客 '+x+' 人','seek4:0','找房'];
  return [signed?'再签一单':'赚第一笔租差','','seek4:0','找房']
 }
 if(Office.open(s)&&!s.owned.length&&!p&&!x&&!s.office?.stars){
  const level=Office.state(s).level,target=Office.next(s);
  if(level<3){
   if(s.biz.record<target.need)return ['再租 '+(target.need-s.deals.length)+' 套升店','在租峰值达到 '+target.need+' 套。','seek4:0','找房'];
   if(s.money<target.cost)return ['攒钱升门店','还差 '+full(Math.ceil(target.cost-s.money)),'seek4:0','找房'];
   const delta=gain11(E.gain(s,0,target.rate+2*(s.office?.trained||0)));
   return [level?'升级门店':'开第一家店',target.name,'office10','门店 ¥'+compact11(target.cost)+' · '+delta]
  }
  if(s.biz.record<8)return ['再租 '+(8-s.deals.length)+' 套传承','同时出租过 8 套，累计收租 30K。','seek4:0','找房'];
  if(Office.ready(s)&&unread11('branch10'))return ['招牌能升星了','开新店或继续经营。','branch10','查看传承']
 }
 if(!own)return ['累计收租 ¥1,000','','book','查看进账'];
 if(p&&!x)return ['找位租客','','seek4:1','找人'];
 if(!s.owned.length){
  const p=leads().filter(h=>h.kind==='own').sort((a,b)=>E.ask(s,a)-E.ask(s,b))[0];

  return p?['买下第一套房',p.name+' · '+cash(E.ask(s,p))+(s.money<E.ask(s,p)?'，继续转租攒钱。':''),'view:'+p.id,'核对房价']:['攒钱买下第一套房','','seek4:2','找产权房']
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
 const steps=V.permit(s)?[[true,'转租赚差价','两份转租和累计租金目标已完成。'],[!!s.owned.length,'攒钱买房','找产权房，比较折扣与租金回报。'],...(s.owned.length?[[s.cities.length>1,'跨城经营','净资产峰值达标后，切换城市，在当地找房、找人。']]:[]),...(E.builder(s)?[[!!s.delivered.length,'开发楼盘','拿地施工，竣工时决定出售和留租数量。']]:[])]:!s.signed?[[p,'找到房子','选个渠道，付找房费。'],[x,'找到租客','偏好合拍，租客多付租金。'],[false,'签约收租','选一套房和一位租客，核对月净租。']]:[[true,'有了现金流','每月净租会逐秒到账，点顶部现金可看账本。'],[s.subbed>=2,'把租差投入下一单','付费探索，挑出好房和愿意多付的租客。装修可提高匹配收益。'],[V.permit(s),'解锁产权交易','累计签过 '+s.subbed+' 份转租，已收 '+cash(s.earned)+'。']];
 panel('我的经营路线',`<div class="wayTitle"><h3>${title}</h3>${line}</div>${steps.map(([ok,t,d],i)=>'<div class="way"><b class="'+(ok?'done':'')+'">'+(ok?'✓':i+1)+'</b><span><strong>'+t+'</strong><small>'+d+'</small></span></div>').join('')}<div class="lockRow">${ico('lock')}${nextLock()}</div>${s.biz.legacy?btn('lesson','独立体验新版开局','quickLine'):''}`,levelTitle()+' · '+CITY[s.city].name,btn('close','回到首页')+btn(act,cta,'primary'))
}
function navigation(){
 const nav=$('nav'),v=s.signed||s.trial;
 let links=[];
 if(leads().length||v)links.push(['market','房源','shop']);
 if(s.biz.people.length||v)links.push(['contacts','人脉','person']);
 if(!v&&links.length){
  links.push(['guide','目标','book']);
  if(links.length<3)links.push(['settings','设置','gear'])
 }
 if(v)links.push(['assets','房产','city'],['album','图鉴','book'],['other','更多','mark']);
 nav.innerHTML=links.map(([a,b,k],i)=>btn(a,(k==='person'?iconPerson():ico(k))+b,'')).join('');
 document.body.classList.toggle('startDesk',links.length===0);
 document.body.classList.toggle('firstDesk',!v);

 $('funds').querySelectorAll('button').forEach(b=>b.dataset.do=v?'book':'guide')
}
function other(){
 const names=[['guide','经营路线','book'],['book','收支账本','cash'],['daily','街区手记','mark'],['career','成就背包','cup'],['settings','经营设置','gear']];
 if(Office.open(s))names.unshift(['office10','我的门店','shop']);
 if(G.active(s))names.splice(4,0,['gear6:-1','随身装备','star']);
 if(V.permit(s))names.push(['trends','市场行情','chart'],['collection','独家房契','key']);
 if(s.owned.length)names.push(['cities','切换城市','city'],['rank','月租榜','cup']);
 if(E.builder(s))names.unshift(['build','楼盘开发','build']);
 panel('经营工具','<div class="toolsGrid">'+names.map(([k,n,icoName])=>btn(k,ico(icoName)+n,'toolTile')).join('')+'</div><div class="lockRow">'+ico('lock')+nextLock()+'</div>',levelTitle(),btn('close','回到首页','primary'))
}
let officeSeen10='';
function signature4(){return [Math.floor(s.month),V.permit(s),s.signed,CITY.filter(c=>s.peak>=c.open).length,T.ready(s),aim()[0],s.office?.found,s.office?.notice,s.office?.task?.left,Office.ready(s),s.money>=Office.next(s)?.cost].join('|')}
function seekTick11(){
 for(const el of document.querySelectorAll('[data-seek11]')){
  const k=+el.dataset.seek11,b=el.closest('button'),cost=V.fee(s,k,0),reason=V.reason(s,k,0);
  b.disabled=!!reason;
  if(reason){
   const why=reason.includes('满')?'已满':reason.includes('预留')?'留签约金':reason.includes('开放')?'未解锁':'差'+compact11(Math.ceil(cost-s.money)).replace(/(\.\d)\d([KMB])$/,'$1$2');
   if(el.dataset.why!==why){b.setAttribute('aria-label',el.querySelector('small').textContent+' '+reason);el.dataset.why=why;el.querySelector('b').textContent=why}
  }else if(el.dataset.why){
   delete el.dataset.why;b.setAttribute('aria-label',el.querySelector('small').textContent+' ¥'+cost+' 起');el.querySelector('b').innerHTML='¥'+cost+'<em>起</em>'
  }
 }
}
function tourTick(){
 tickTraining11();seekTick11();officeTick10();
 const o=s.office;
 if(o){
  const version=[o.found,o.notice,o.task?.left].join('/');
  const run=String(o.trained||0);
  if(modal.open&&['training11','office10'].includes(screenName)&&$('sheet').dataset.training11!==run)refresh();
  if(officeSeen10!==version){
   const had=officeSeen10;officeSeen10=version;
   if(had&&o.notice){
    P.save(s);
    if(screenName==='office10')go('office10');
    if(['pairs9','market','contacts'].includes(screenName))refresh();
    if(!modal.open)toast(o.notice===2?'委托停止，本组未扣款':'管家找到一套房和一位租客')
   }
  }
  if(screenName==='branch10'&&Office.ready(s)&&$('sheet').querySelector('[data-do="confirm11"]:disabled'))refresh()
 }


 if($('earned4'))Numbers8.text($('earned4'),cash(s.earned));

 const key=signature4();
 if(tourOn()&&key!==deskCode){
  const diff=deskCode.split('|')[0]!==key.split('|')[0];showDesk();
  if(modal.open&&diff&&screenName==='assets')updateAppraisals8();
  if(modal.open&&diff&&['trends','book','market','deal4','guide'].includes(screenName)&&!['SELECT','INPUT'].includes(document.activeElement?.tagName))refresh()
 }
 if(modal.open&&screenName==='seek4'){
  if($('panelBody').dataset.rank6!==String(G.level(s)))refresh();
  const k=locationArgs[0];document.querySelectorAll('[data-cost4]').forEach(b=>{const j=+b.dataset.cost4;let r=V.reason(s,k,j);b.disabled=!!r;Numbers8.text(b.querySelector('em'),r||'支付 '+full(V.fee(s,k,j)))})
 }
}

function humanRow(x,cmd,extra=''){
 const h=V.host(s,x.id);
 return btn(cmd,face(x.face)+'<span class="grow"><b>'+esc(x.name)+' '+rarityStamp(x)+'</b><small>'+esc(x.job)+' · 偏好'+TRAITS[x.f]+'</small></span><span class="end"><b>'+(h?'已入住':x.legacy?'原租客':'+'+pctRate(V.premium(x)))+'</b><small>'+(extra||h?.name||'愿意多付')+'</small></span>','person4')
}
function contacts(){
 const a=V.pool(s),free=V.idle(s),rows=contactList===1?free:contactList===2?a.filter(x=>V.host(s,x.id)):a;
 const n=innerHeight<700?3:5,pages=Math.max(1,Math.ceil(rows.length/n));contactPage=Math.min(contactPage,pages-1);

 panel('人脉簿',sortBar([[0,'全部 '+a.length],[1,'可配对 '+free.length],[2,'已入住 '+(a.length-free.length)]],contactList,'cmode')+

 (rows.slice(n*contactPage,(contactPage+1)*n).map(x=>humanRow(x,'human:'+x.id)).join('')||note('暂无租客'))+paging(contactPage,pages,'cpage')+(T.local(s,s.city)>=3?btn('club','本城在租满 3 套 · 共建街区','quickLine'):''),
 CITY[s.city].name,btn('market','看房源')+btn('seek4:1','找人','primary'))
}
function human(id){
 let x=person(id);if(!x)return back();
 const h=V.host(s,id),hasHomes=!!currentLease();
 const foot=h?btn('manage:'+h.id,'查看住处','primary'):hasHomes?btn('pairs9:0:'+x.id,'选房配对','primary'):btn('seek4:0','找房','primary');
 const rate=h?'每月加租 '+full(E.bill(h).guest):x.legacy?'原租客':'愿多付 '+pctRate(V.premium(x));
 panel(esc(x.name),`<div class="portrait4 tier${x.r}">${face(x.face,'hero4')}<div>${rarityStamp(x)}<h3>${esc(x.job)}</h3><b>喜欢${TRAITS[x.f]}</b></div></div>
 <div class="benefit4">${rate}<small>${h?label(h):x.legacy?'':TRAITS[x.f]+' ≥ 70　再加 2.5%'}</small></div>`,
 '',(!h&&!x.legacy?btn('leave4:1:'+id,'再见','danger goodbye8'):btn('contacts','人脉簿'))+foot)
}

function market(){
 const groups=[['all','全部'],['sub','转租'],...(V.permit(s)?[['own','产权']]:[]),['can','预算内'],['special','金色词条'],['low','折价 ≥12%'],['new','未收集'],['saved','已收藏']];
 const sorts=[['default','最新房源'],['gap','折价优先'],['rare','品质优先'],['low','总价最低'],['roi','回报最高']];
 const el=(a,v)=>a.map(([k,n])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+n+'</option>').join('');
 let items=leads().filter(p=>marketFilter==='all'||p.kind===marketFilter||marketFilter==='can'&&s.money>=E.ask(s,p)||marketFilter==='special'&&p.tags.some(k=>k>=6)||marketFilter==='low'&&M.gap(s,p)>=.12||marketFilter==='new'&&s.types[p.t]==null||marketFilter==='saved'&&s.saved.includes(p));
 const weight=p=>sort==='gap'?M.gap(s,p):sort==='rare'?p.r*50+p.tags.length*4+p.tags.filter(x=>x>5).length:sort==='low'?-E.ask(s,p):sort==='roi'?E.quote(s,p).roi:p.id;
 items.sort((a,b)=>weight(b)-weight(a));
 let n=lotsPerPage(),pages=Math.max(1,Math.ceil(items.length/n));sheetIndex=Math.min(sheetIndex,pages-1);
 panel('房源簿',`<div class="searchRibbon"><select id="filtering" aria-label="筛选">${el(groups,marketFilter)}</select><select id="sorting" aria-label="排序">${el(sorts,sort)}</select>${V.permit(s)?btn('trends','行情','chip'):btn('guide','路线','chip')}</div>
 <div class="lotGrid">${items.slice(n*sheetIndex,n*(sheetIndex+1)).map(p=>dealRow(p)).join('')||note(leads().length?'当前筛选没有结果。':'暂无房源')}</div>
 ${paging(sheetIndex,pages,'listPage')}
 ${s.offers[s.city].length>=12?note('房源簿已满。签约、收藏或放弃一套后可继续。'):''}`,CITY[s.city].name+' · '+items.length+' 套',btn('seek4:0',V.permit(s)?'找转租':'找房','primary')+(V.permit(s)?btn('seek4:2','找产权房','linebtn'):''),true);
 $('filtering').onchange=e=>{marketFilter=e.target.value;sheetIndex=0;refresh(false)};
 $('sorting').onchange=e=>{sort=e.target.value;sheetIndex=0;refresh(false)};hud()
}
function odds(){panel('探索规则',rankNote()+chanceTable()+note('上表不含成长和保底加成。每类探索分别累计，8 次内至少找到一个'+RAR[V.floor(s)]+'或更好的结果。当前保底后的概率可在各渠道页查看。')+note('最高同时在租 1 套解锁稀有，4 套解锁典藏，8 套解锁传世。首次达到 2、15、30 套时还会提高概率。')+note('折价至少 12% 算捡漏。典藏至少 2 条词条、其中至少 1 条金色。传世 3 条，至少 2 条金色。'),'三种渠道 · 每次获得一个结果',btn('close','知道了','primary'))}
function cashStrip(b){
 const received=b.gross-b.vacancy+b.guest+b.club;
 return `<div class="rent4"><div><small>租客实付</small><b>${cash(received)}</b></div><span>−</span><div><small>${b.up?'交给房东':'房产税'}</small><b>${cash(b.up||b.tax)}</b></div><span>−</span><div><small>维护费</small><b>${cash(b.service)}</b></div><span>=</span><div><small>月净租</small><b class="green">${cash(b.net)}</b></div></div>`
}
function star8(p){
 const kept=s.saved.includes(p),title=kept?'取消收藏':'收藏房源';
 return `<button class="sq" id="star8" data-do="save:${p.id}" aria-label="${title}" title="${title}" aria-pressed="${kept}">${ico('star')}</button>`
}
function toggleStar8(id){
 if(showing?(showing.preview||showing.k===1||showing.q.id!==id):(screenName!=='view'||locationArgs[0]!==id))return;
 const kept=s.saved.some(h=>h.id===id);
 if(kept&&s.offers[s.city].length>=12)return toast('房源簿满了，先签约或放弃一套');
 if(!E.reserve(s,id))return toast('最多收藏 3 套，请先取消一套');
 commit(kept?'已取消收藏':'已收藏','');
 const star=$('star8');
 star.setAttribute('aria-pressed',String(!kept));
 star.title=kept?'收藏房源':'取消收藏';
 star.setAttribute('aria-label',star.title);
 if(!showing)$('sheet').querySelector('.abandon8').hidden=!kept
}
function view4(id,cid=0){
 const p=leads().find(t=>t.id===id);if(!p)return back();
 const own=E.own(p),available=freePeople(),x=own?null:available.find(t=>t.id===cid);
 const b=Match9.quote(p,x),cost=E.ask(s,p),keep=s.saved.includes(p),linked=p.signature!=null||p===s.town.hunt?.p;
 const choose=available.length?'pairs9:'+p.id+':0':'seek4:1';
 const go=(own||x)?trade11('closeDeal:'+id+':'+(x?.id||0),own?'确认买入':'确认签约',cost,E.gain(s,b.net)):
  btn(choose,available.length?'选租客':'找人','primary');
 const action=p.cut==null&&p.signature==null?btn('negotiate:'+id,'议价','chip'):p.cut?badge('省 '+p.cut+'%'):'';
 const tenant=x?btn(choose,face(x.face)+'<span class="who7"><b>'+esc(x.name)+'</b><small>喜欢'+TRAITS[x.f]+'</small></span><span class="guest7"><b>+'+cash(V.extra(p,x))+'/月</b></span>'+ico('next'),'renter7'): '';
 const discard=linked?'':'<button data-do="leave4:0:'+id+'" class="linebtn abandon8" '+(keep?'hidden':'')+'>放弃房源</button>';
 const gap=1-cost/M.fair(s,p);
 const fee='<div class="cost9"><span>'+(own?'房价':'签约金')+'</span><b>'+full(cost)+'</b>'+(gap>=.12?badge('捡漏 '+pc(gap),'q1'):'')+action+'</div>';
 const more=flex('月租实收',full(rent7(b)))+comparison(p,cost,M.fair(s,p))+
  (own?'':flex('可退押金',full(Math.floor(cost*.83))))+flex('可用资金','<b data-wallet>'+full(s.money)+'</b>');
 const net='<div class="net9"><span>'+(own||x?'预计月净租':'基础月净租')+'</span><strong>'+full(b.net)+'</strong></div>';
 panel(label(p),net+tenant+profile5(p,x,true)+fee+accounting7(p,b,more),'',discard+go,false,linked?'':star8(p));hud()
}
function pick4(id){
 const p=s.deals.find(h=>h.id===id);if(!p)return back();
 const list=V.idle(s,p.c).sort((a,b)=>V.extra(p,b)-V.extra(p,a));
 panel('挑选租客',list.map(x=>humanRow(x,'switch4:'+id+':'+x.id,'加租 '+cash(V.extra(p,x))+'/月')).join('')||note('本城没有空闲租客'),esc(p.name),btn('back','返回')+(p.c===s.city?btn('seek4:1','找人','primary'):''))
}
function receipt4(){
 const p=s.deals.find(a=>a.id===receipt?.id);if(!p)return closePage();
 const gap=1-p.paid/p.benchmark,b=E.bill(p),own=E.own(p);
 const rare=[p.tags.length===3?'三词条珍藏':'',gap>=.12?'捡漏 · 省 '+pc(gap):''].filter(Boolean);
 const rank=receipt.level?['','解锁稀有','稀有概率提升','解锁典藏','解锁传世','传世概率提升','在租档位满级'][receipt.level]:'';
 const first=receipt.loot?kitLink7('获得装备 ×'+receipt.loot):btn('career',ico('cup')+'Lv.'+G.level(s)+'　+'+receipt.xp+' XP　'+(receipt.done.length?G.milestones[receipt.done[0]][0]:'成就背包'),'quickLine');
 panel(own?'购入成功':'签约成功',outcome7(own?'已开始收租':'租客已入住',(own?'房款':'签约金')+'已付 '+full(p.paid)+(receipt.bonus?' · 奖励 +'+full(receipt.bonus):''))+
  income7(b,'本房月净租')+renter7(p,p.client)+
  (receipt.add!==b.net?'<div class="summary7">合计每月净增 '+full(receipt.add)+'</div>':'')+
  room7(p,p.client)+first+
  (rare.length?'<div class="promotion5">'+rare.join('　·　')+'</div>':''),label(p)+' · 第 '+s.signed+' 份合同',
  (rank?'<div class="reward8" role="status">'+ico('star')+rank+'</div>':'')+
  btn('improve:'+p.id,'预览装修','primary')+(currentLease()&&freePeople().length?btn('pairs9','继续配对'):btn('close','继续经营')))
}
function leave4(k,id){
 const who=k===1,x=who?person(id):s.offers[s.city].find(p=>p.id===id);
 if(!x)return back();
 const name=who?esc(x.name):label(x);
 panel(who?'和'+name+'说再见？':'放弃这套房？',
  '<div class="leave8">'+(who?face(x.face):house(x,'homeModel8'))+'<strong>'+name+'</strong></div>'+
  note(who?'告别后不能找回，找人费不退。':'放弃后不能找回，找房费不退。'),
  '',btn('back','留下')+btn('drop4:'+k+':'+id,who?'再见':'放弃房源','danger'))
}
function swap4(id,cid){
 let p=s.deals.find(h=>h.id===id),x=person(cid);if(!p||!x)return back();
 const old=E.bill(p),b=E.bill(V.assign({...p},x)),diff=netChange(b.net-old.net);
 panel('确认换租',humanRow(x,'human:'+cid)+cashStrip(b)+note('组合月净租'+(diff<0?'减少 ':'增加 ')+cash(Math.abs(diff))+'。原租客会回到人脉簿。'),'免费调配 · '+esc(p.name),btn('back','取消')+btn('replace4:'+id+':'+cid,'确认入住','primary'))
}
function handle4(k,id,y){
 let j=Number(y);if(matchAction9(k,id,j))return true;
 if(k==='skip5'){finish5();return true}
 if(k==='seek4'){if(!V.fee(s,id,0))return true;openPage('seek4',id);return true}
 if(k==='roll4'){
  if(screenName!=='seek4'||locationArgs[0]!==id)return true;
  const q=V.search(s,id,j);if(!q){toast(V.reason(s,id,j));return true}
  if(id===1){contactPage=contactList=0}else{sheetIndex=0;mode=E.best(q)}
  commit(null,'');prev=[];perform5(q,id);return true
 }
 if(k==='view'){let p=leads().find(t=>t.id===id);if(!p)return true;mode=E.best(p);openPage('view',id);return true}
 if(k==='closeDeal'){
  if(screenName!=='view'||!Match9.allowed(s,locationArgs,id,j))return true;
  const before=E.totals(s).net,oldRank=V.rank(s),oldXP=s.growth.xp,oldDone=s.growth.done.length,oldDrops=s.growth.drops;
  const selected=leads().find(h=>h.id===id);
  if(!E.acquire(s,id,E.best(selected),j||undefined)){toast('请核对余额和租客状态');return true}
  const money=s.money;while(E.claim(s)){}
  receipt={id,xp:s.growth.xp-oldXP,done:s.growth.done.slice(oldDone),loot:s.growth.drops-oldDrops,level:V.rank(s)>oldRank?V.rank(s):0,add:E.totals(s).net-before,bonus:Math.round(s.money-money)};
  layer='owned';prev=[];commit(null,'new');go('receipt4');return true
 }
 if(k==='replace4'){
  if(V.link(s,id,j)){closePage();commit('租客已入住','new')}return true
 }
 if(k==='leave4'||k==='switch4'){openPage(k==='leave4'?k:'swap4',id,j);return true}
 if(k==='drop4'){
  if(screenName!=='leave4'||locationArgs[0]!==id||locationArgs[1]!==j)return true;
  const msg=id===1?'已和'+(person(j)?.name||'租客')+'说再见':'已放弃房源';
  if(V.drop(s,id,j)){
   closePage();commit(null,'');
   if(id===1){contactList=contactPage=0;if(s.biz.people.some(t=>t.c===s.city))openPage('contacts')}
   else if(leads().length){marketFilter='all';sheetIndex=0;openPage('market')}
   toast(msg)
  }else{back();toast(id===1?'这位租客还在租房':'先留一套能签约的房子吧')}
  return true
 }
 if(k==='contacts'){contactList=contactPage=0;openPage('contacts');return true}
 if(k==='cmode'||k==='cpage'){if(k==='cmode'){contactList=id;contactPage=0}else contactPage+=id;refresh(false);return true}
 if(k==='rescue'){if(!s.deals.length&&s.money<8100&&s.signed){s.money+=580;E.log(s,'临时接单',580);commit('报酬已到账')}return true}
 if(k==='lesson'){
  P.save(s);let a=V.start();a.biz.lesson=true;swap(a);return true
 }
 if(k==='return'&&s.demo6){restoreDemo7();return true}
 if(k==='return'&&s.biz.lesson){swap(P.load()||V.start());return true}
 if(k==='bargains'||k==='specials'||k==='seek'){
  sheetIndex=0;marketFilter=k==='bargains'?'own':k==='specials'?'special':'new';sort=k==='bargains'?'gap':'rare';openPage('market');return true
 }
 if(k==='album'){albumIndex=0;tab='types'}
 return false
}

