// The city selector and the investment desk use the same miniature for each business.
function storefront(c,k=0,cl=''){
 return house({c,t:Chain.shops[c].type,r:Math.min(k,4),ren:[1,2,4,3,5,0].slice(0,k)},'store12 '+cl)
}
function cities(){
 const unlocked=!!s.owned.length;
 const body=CITY.map(({name,tier,open},c)=>{
  const current=c===s.city,ready=(unlocked||current)&&s.peak>=open;
  const why=ready?current?'当前街区':'前往':!unlocked?'未解锁':'差 ¥'+compact11(Math.ceil(open-s.peak));
  const progress=ready?'':prog(s.peak,open);
  return btn(current?'close':'visit:'+c,storefront(c,3)+'<span><b>'+name+'</b><small>'+tier+'</small>'+progress+'</span>'+
   '<span><strong>'+why+'</strong><small>'+(ready?FRONTAGES[c]:'峰值 ¥'+compact11(open))+'</small></span>'+ico(ready?'next':'lock'),'city12 '+(current?'here12':''),!ready)
 }).join('');
 panel('城市地图集',body+'<div class="future12">'+ico('lock')+'瑞士 · 滑雪度假城市　筹备中</div>',unlocked?'净资产峰值 ¥'+compact11(s.peak):'买下首套产权房后可跨城经营',
  Chain.open(s)?btn('chain12',ico('shop')+'城市联营　'+gain11(Chain.rate(s)),'primary'):btn('close','回到街区'))
}
function chain12(c=s.city){
 if(!Chain.open(s)||!CITY[c])return back();
 locationArgs=[c];
 const l=Chain.levels(s),k=l[c],count=Chain.count(s),q=Chain.quote(s,c),batch=Chain.quote(s,c,3);
 const tabs=CITY.map((city,i)=>'<button data-do="store12:'+i+'" aria-pressed="'+(i===c)+'"><b>'+city.name+'</b><small>'+
   (l[i]?'Lv.'+l[i]:s.peak<city.open?'未解锁':s.cities.includes(i)?'可开业':'待签约')+'</small></button>').join('');
 const pair=s.chain?.pair,auto=s.chain?.auto,shop=Chain.shops[c];
 const hero='<section class="venture12">'+storefront(c,k,'spin6 hero')+'<div><small>'+CITY[c].tier+'</small><h3>'+shop.name+'</h3>'+
  '<strong>'+gain11(Chain.base(c,k))+'</strong><small>基础收入 · '+k+' / 6 级</small>'+prog(k,6)+'</div></section>';
 const info=k===6?'已满级':q.reason?ico('lock')+(s.peak<CITY[c].open?'净资产峰值还差 ¥'+compact11(Math.ceil(CITY[c].open-s.peak)):q.reason):
  payback13(q.cost,q.inc)+'回本';
 const status='<div class="forecast12">'+info+(q.qty?'<b data-wait12></b>':'')+'</div>'+(q.qty?'<div data-progress12>'+prog(s.money,q.cost)+'</div>':'');
 const link=count>=2?btn('routes12',ico('switch')+'互送客源 <strong>'+(pair?pair.map(i=>CITY[i].name).join(' · '):'选择路线')+'</strong>','legacy10'):
   note(count?'再开一家，解锁两城互送客源。':'投资后自动经营，离线也有收入。');
 const delegate=count>=3&&k&&(q.qty||auto===c)?'<div class="auto11">'+flex('<b>自动升级</b>',btn('delegate12:'+c,auto===c?'已开启 · 关闭':'托管'+CITY[c].name,'chip '+(auto===c?'on':'')))+
  '<small>只托管一城，保留 ¥20K，离线有效。'+(auto!=null&&auto!==c?'将替换'+CITY[auto].name+'。':'')+'本段最多花 ¥'+compact11(Chain.budget(s,c).cost)+'。</small></div>':count===2?note('第三家开业后可托管升级。'):'';
 const buy=t=>trade11('invest12:'+c+':'+k+':'+t.qty,!k&&t.qty===1?'开业':'升 '+t.qty+' 级',t.cost,t.inc);
 const foot=q.qty?buy(q)+(batch.qty>1?buy(batch):''):k===6?btn('cities','查看城市','primary'):
  s.peak<CITY[c].open?btn('cities','查看解锁进度','primary'):s.city!==c?btn('visit:'+c,'前往'+CITY[c].name,'primary'):
  k===5&&T.local(s,c)>=3&&s.owned.includes(c)?btn('build','开发项目','primary'):k===5&&T.local(s,c)>=3?btn('seek4:2','找产权房','primary'):btn('seek4:0','找房','primary');
 panel('城市联营','<div class="towns12">'+tabs+'</div>'+hero+status+link+delegate+(count>=3?note(E.express(s)?'四城联营 · 施工已加速至每月 8 秒':'第四家开业后，所有工地加速。'):'')+
  '<details><summary>联营收入怎么算</summary>'+note('按住单级按钮可连买。每级基础收入变为 3 倍。开店需要本城签约记录，升到 4 级要在租 3 套，6 级还要买过本城产权房。度假村满级前需在任一城市交楼。')+
  note('四城开业后，施工提速至每 8 秒建造 1 个月。互送客源加成后再算门店分红。目前分红 +'+Office.rate(s)+'%。联营独立于月租，退租不降级，传承时重置。')+'</details>',
  '四城合计 '+gain11(Chain.rate(s)),foot);
 tickChain12()
}
function routes12(){
 if(!Chain.open(s)||Chain.count(s)<2)return back();
 const l=Chain.levels(s),pair=s.chain.pair;
 let body='';
 l.forEach((k,a)=>l.forEach((n,b)=>{
  if(!k||!n||a>=b)return;
  const active=pair?.[0]===a&&pair[1]===b;
  const diff=Chain.rate(s,Office.rate(s),l,[a,b])-Chain.rate(s);
  body+=btn('link12:'+a+':'+b,'<span><b>'+CITY[a].name+' '+ico('switch')+' '+CITY[b].name+'</b><small>两店收入 +'+12*Math.min(k,n)+'%</small></span><strong>'+(active?'已启用':gain11(diff))+'</strong>','route12',active)
 }));
 panel('互送客源',note('两家店按较低等级计算，每级收入加成 12%。换线免费，右侧显示总收入变化。')+body,'同时开通一条路线',btn('back','回到联营','primary'));
 tickChain12()
}
function tickChain12(){
 if(!modal.open)return;
 if(['chain12','routes12'].includes(screenName)){
  const key=Chain.levels(s).join('.')+'/'+Office.rate(s)+'/'+CITY.filter(t=>t.open<=s.peak).length;
  if($('sheet').dataset.chain&&$('sheet').dataset.chain!==key){
   delete $('sheet').dataset.chain;refresh();return
  }
  $('sheet').dataset.chain=key
 }
 if(screenName!=='chain12')return;
 const label=$('sheet').querySelector('[data-wait12]');
 if(!label)return;
 const cost=Chain.quote(s,locationArgs[0]).cost,gap=Math.ceil(cost-s.money);
 Numbers8.text(label,gap<=0?'可以购买':E.perSecond(s)?'约 '+until(gap/E.perSecond(s))+' 可买':'差 ¥'+compact11(gap));
 $('sheet').querySelector('[data-progress12] b').style.width=Math.min(100,100*s.money/cost)+'%'
}
function chainAction12(cmd){
 const [op,i,j,n]=cmd.split(':'),c=+i;
 if(op==='link12'&&screenName==='routes12'){
  if(Chain.link(s,c,+j)){P.save(s);back();hud();toast('已开通 · '+gain11(E.perSecond(s)))}
  return true
 }
 if(screenName!=='chain12')return false;
 if(op==='store12'){go('chain12',c);return true}
 if(c!==locationArgs[0])return false;
 if(op==='delegate12'){
  if(Chain.toggle(s,c)){P.save(s);refresh();toast(s.chain.auto===c?'已托管 · '+CITY[c].name:'已停止托管')}
  return true
 }
 if(op==='invest12'){
  const before=Chain.rate(s);
  if(Chain.buy(s,c,+j,+n)){
   commit(null,'cash');go('chain12',c);toast(Chain.shops[c].name+' '+gain11(Chain.rate(s)-before))
  }
  return true
 }
 return false
}
// Keep the next useful purchase within reach while the map stays interactive.
function nextInvestment12(c){
 if(!Chain.open(s)||s.demo6||!s.cities.includes(c))return '';
 const q=Chain.quote(s,c);
 if(!q.qty)return '';
 return btn('chain12',Chain.shops[c].name+prog(s.money,q.cost)+'<span id="next12"></span>'+ico('next'),'track12')
}
function tickTour12(){
 const meter=$('next12');
 if(meter){
  const q=Chain.quote(s,s.city),gap=Math.ceil(q.cost-s.money),rate=E.perSecond(s);
  meter.previousElementSibling.firstElementChild.style.width=Math.min(100,100*s.money/q.cost)+'%';
  Numbers8.text(meter,gap>0?(rate?'还需 '+until(gap/rate):'差 ¥'+compact11(gap)):(q.k?'升级 ':'开业 ')+gain11(q.inc))
 }
 const b=$('tour12');
 b.hidden=s.trial||!s.deals.length||E.assisted(s);
 if(b.hidden)return;
 const due=Math.ceil((s.nextTour||0)-s.time);
 b.disabled=due>0;
 Numbers8.text(b,due>0?'带看 · '+due+'秒':'带看 +¥'+compact11(E.showingFee(s)))
}
// Independent previews. The main save remains untouched, including its timer.
function previewChain12(c){
 const a=V.start(12345);
 a.demo6=true;a.biz.lesson=true;a.money=a.peak=1e11;a.biz.permit=true;
 for(let i=0;i<CITY.length;i++){
  a.city=i;
  for(let j=0;j<4;j++){
   const p=E.gen(a,i,[Chain.shops[i].type,9,11,3][j],'own',j,3);
   a.offers[i].push(p);E.acquire(a,p.id,E.best(p))
  }
  Chain.buy(a,i,0,3)
 }
 Chain.link(a,0,1);
 Office.buy(a,0);Office.buy(a,1);a.city=c;a.money=2e9;swap(a)
}
