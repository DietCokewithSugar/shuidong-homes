// A free lease and a bounded auto-signing order. Preview screens never spend.
const Broker13=(()=>{
 const perks=['','管家可按条件自动签约','每第 3 位新租客是驻店设计师，额外加租 4.5%','相邻街区的加租翻倍','地图上的租金红包翻倍','直接带着一级门店开局'];
 const stars=()=>'<div class="perk13">'+ico('star')+'<b>新能力</b> '+perks[s.office.stars+1]+'</div>';
 function next(){
  if(s.trial||s.demo6||!s.signed||s.biz.gift13||s.envelope)return '';
  if(s.time>=180||s.biz.record>=4)return btn('rare13',ico('star')+'领稀有房');
  return btn('rare13','稀有房 · '+Math.ceil(180-s.time)+'秒')
 }
 function rare(){
  const q=V.gift(s),p=q?.p;
  if(!p&&s.biz.gift13)return closePage();
  const show=p||{c:0,t:3,r:2,ren:[]};
  const text='<div class="gift13">'+house(show,'hero spin6')+'<div>'+badge('稀有','q2')+
    '<h3>水东画室</h3><b>'+(p?gain11(q.inc):'惠州 · 挑高公寓')+'</b></div></div>';
  panel('街坊的开业礼',text+note('街坊包下签约金，画家夏晴带着画架入住。免费获得一份转租合同，退租时没有押金可退。')+
    (p?flex('采光 65 / 70','装观景长窗可合拍'):
      prog(s.time,180)+note('开局满 180 秒或在租达到 4 套，先到就送。每轮一次，随时可领。')),
    '',p?btn('redeem13','免费领取 · '+gain11(q.inc),'primary'):btn('close','继续经营','primary'))
 }
 function panelHTML(){
  const o=s.office;
  if(!o||o.level<2)return '';
  if(!o.stars)return note('招牌升到 1 星，可委托管家按条件签约。');
  if(o.task)return o.task.contract?note('自动签约中 · 每套最多 '+cash(o.task.contract.cap)+(o.task.contract.match?' · 只签合拍':'')+' · 签后保留 ¥20K'):'';
  return btn('agency13',ico('key')+'设置自动签约','legacy10')
 }
 function agency(limit=1,fit=1,n=1){
  if(!s.office?.stars||s.office.level<2||s.office.task)return back();
  locationArgs=[limit,fit,n];
  const city=s.city,prices=Office.limits(city),max=prices[limit],fee=Office.price(s),room=Office.room(s);
  const toggle=(cmd,labels,sel)=>'<div class="modes13">'+labels.map((l,i)=>btn(cmd+':'+i,l,i===sel?'chip on':'chip')).join('')+'</div>';
  const body='<section class="agency13"><b>每套签约金上限</b>'+toggle('ceiling13',prices.map(x=>cash(x)),limit)+
    '<b>租客条件</b>'+toggle('fit13',['不限','只签合拍'],fit)+
    '<b>本次委托</b>'+toggle('count13',['1 组','3 组'],n===1?0:1)+
    flex('找房找人 · 每组',cash(fee))+flex('含签约最多支出',cash((max+fee)*n))+
    note('每 '+Office.interval(s.office.level)+' 秒找一组，离线也执行。只签本次新找的组合，签后至少留 ¥20K。不达标只收介绍费，房源和租客留给你选。可在门店停止。')+'</section>';
  const why=room<n?'空位不足':!s.deals.length?'先出租一套房':s.money<n*fee?'介绍费还差 '+cash(Math.ceil(n*fee-s.money)):'';
  panel('委托管家签约',body,CITY[city].name+' · 仅本次有效',btn('back','取消')+btn('mandate13',why||'委托 '+n+' 组','primary',!!why))
 }
 function run(k,id){
  if(k==='rare13'){if((!modal.open||screenName==='receipt4')&&next())openPage('rare13');return true}
  if(k==='redeem13'){
   if(screenName==='rare13'){
    const p=V.redeem(s);
    if(p){
     if(!s.city)Streets13.signed(p.id);
     closePage();commit('画家夏晴已入住 · 水东画室','new')
    }
   }
   return true
  }
  if(k==='agency13'){if(screenName==='office10')openPage(k);return true}
  if(screenName!=='agency13')return false;
  const [l,m,n]=locationArgs;
  if(k==='ceiling13'&&[0,1,2].includes(id))agency(id,m,n);
  else if(k==='fit13'&&[0,1].includes(id))agency(l,id,n);
  else if(k==='count13')agency(l,m,id?3:1);
  else if(k==='mandate13'){
   if(Office.mandate(s,n,Office.limits(s.city)[l],!!m)){
    commit(null,'tap');back();toast('已派出管家 · '+n+' 组')
   }else refresh()
  }else return false;
  return true
 }
 return {next,stars,rare,panel:panelHTML,agency,run}
})();
