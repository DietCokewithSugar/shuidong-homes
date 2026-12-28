// Fifth Avenue shares the existing wallet, desk navigation, artwork and inputs.
function createFifth({E,read,show,jump,root,render,save,redraw,tone,toast,act,btn,brief,box,label,tiny,stat,link,choice,feature,
 current,mainBtn,until,ico,pill,track,art,tip,trial,fast,hero,duo,row}){
 const B=E.business,T=B.tower;
 const title=i=>B.plans[i][0],tag=i=>['巡演公寓','采光影棚','整组办公','首层商圈','楼冠展馆'][i];
 const detail=['整层搬乐器，或留下大堂带看','影棚占顶层，少两位精选买家','团队只肯五套一起租','首层开店，标准认购多 20 个百分点','楼冠办展，还是留给看房团'];
 const fmt=v=>{
  const n=Math.abs(v),[size,suffix]=n>=1e12?[1e12,'万亿']:n>=1e8?[1e8,'亿']:n>=1e4?[1e4,'万']:[1,''];
  return (v<0?'−':'')+(+(n/size).toFixed(n/size>=1000?2:3))+suffix
 };
 const sign=n=>(n>0?'+':'')+fmt(n);
 const time=n=>Number.isFinite(n)?n>0?Math.ceil(n)+' 秒':'立即':'未覆盖';
 const pic=(i,phase=3,q=0,n=0,share=B.plans[i][1])=>'<canvas class="art" aria-hidden="true" data-art="n:0:4:'+ [i,phase,q,n,share].join(':')+'"></canvas>';
 const book=(rows)=>'<div class="bill">'+rows.map(([k,v])=>stat(k,v)).join('')+'</div>';
 const button=(key,name,on,info='')=>act('biz:'+key,'<b>'+name+'</b>'+(info?tiny(info):''),'nyTab '+(on?'green':'plain'),false,'aria-pressed="'+!!on+'"');
 const tabs=items=>'<div class="nyTabs">'+items.join('')+'</div>';
 const gap=(s,need)=>{
  const rate=E.rate(s),v=need-s.money;
  return v>0?'差 '+fmt(v)+(rate>0?' · 约 '+time(v/rate):''):'余 '+fmt(-v)
 };
 function windows(share,q,n){
  const kept=share-q-n,left=Math.floor((share-q)/2);
  const blocks=Array.from({length:share},(_,i)=>{
   const team=i>=left&&i<left+q,slot=i<left?i:i-q;
   return '<i class="'+(team?'team':slot<n?'buyer':'home')+'"></i>'
  });
  return '<div class="nyStrip"><div aria-hidden="true" style="--lots:'+Math.min(10,share)+'">'+blocks.join('')+'</div>'+
   '<small><b>售出 '+n+'</b><b>预租 '+q+'</b><b>长租 '+kept+'</b></small></div>'
 }
 function heroLot(p,v){
  return '<div class="nyLot">'+pic(p.i,3,p.q,v.n,p.share)+'<div>'+pill(T.weeks[p.phase])+
   '<strong>'+title(p.i)+' · '+p.share+' 套</strong>'+windows(p.share,p.q,v.n)+'</div></div>'
 }
 const nextKeys=()=>duo(btn('nyBook','开发手记'),btn('nyTarget','下一栋计划'));
 function intro(stay){
  const {s}=read(),met=s.seen.includes('nyStory1');
  let body='<div class="nyPost">'+pic(0,3,4,6,10)+'<div>'+tiny('纽约 · 第五大道')+
   '<strong>把这层留给乐队？</strong>'+tiny('合伙分到 10 套，预租 4 套能多收租，也会少些看房客。')+'</div></div>'+
   box(row(art(2,0,'a'),met?'阿遥又寄来一张合照':'乐队领队 · 阿遥','“还想把鼓和大提琴放一起。楼下能留条搬琴的路吗？”'))+
   feature('合伙首付','369.6 亿','最低代建保证金','60.48 亿')+
   tiny('免费试排可快进到收租结束。真实项目确认开工才扣钱。');
  if(trial())body+='<div class="trialNote">'+ico('city',20)+'临时试玩 · 刷新重置'+act('cities','换城市','plain')+'</div>';
  body+=btn('more','先去买房','tool');
  show('曼哈顿 · 楼盘开发',body,btn('nyTry','免费试排')+mainBtn('start','看第一块地','查看项目免费'),stay)
 }
 function preview(s,f){
  return T.preview(s,f.i,f.mode,f.lease||0)
 }
 function demand(s,p,f){
  const tier=f.tier??0,min=Math.min(p.share,Math.max(p.q,f.keep||0)),v=T.sale(s,p,tier,min);
  const items=T.prices.map((name,j)=>{
   const r=T.sale(s,p,j,min);
   return button('nyPrice:'+j,name+' · '+r.n+' 套',tier===j,'单套 '+fmt(r.unit))
  });
  return heroLot(p,v)+feature('交楼到账',fmt(v.cash),'初始租金／秒',fmt(v.rate))+
   tabs(items)+tiny('本档有 '+v.cap+' 位买家 · 确定成交 '+v.n+' 套。一次开盘只选一个价格。')+
   '<div class="nyKeep">'+tiny('至少留房<br>含预租 '+p.q+' 套')+
   btn('nyKeep:'+p.q,'放开卖','plain',min===p.q)+
   '<div class="count">'+btn('nyKeep:'+(min-1),ico('minus',16),'',min<=p.q)+'<b>'+min+'</b>'+
   btn('nyKeep:'+(min+1),ico('plus',16),'',min>=p.share)+'</div>'+btn('nyKeep:'+p.share,'全留','plain',min===p.share)+'</div>'
 }
 function practice(stay){
  const {draft:f,r}=read();
  const s=E.start(1,0);s.offices=Array(5).fill(s.offices[0]);
  f.i??=0;f.mode=1;f.tier??=1;f.lease??=0;
  const p=preview(s,f);p.phase=f.phase||0;
  const v=T.sale(s,p,f.tier,f.keep),t=f.t||0;
  let body=tabs([button('nyLearn:0','公开带看',!f.lease),button('nyLearn:1',f.i?tag(f.i):'留给乐队',!!f.lease)])+
   demand(s,p,f)+tabs([0,20,60].map(j=>button('nyTime:'+j,j?'收租 '+j+' 秒':'刚交楼',t===j)))+
   feature('累计回款',fmt(v.cash+v.rate*t),'回正用时',time(v.recover))+
   tip(f.i?detail[f.i]:'卖六留四时，标准价先多收 16.128 亿。预租四套并快售余房，约 40 秒后追平。')+
   tiny('只演练，不用钱、不动库存、不快进真实进度。')+
   label('试试换楼或换档期')+tabs(T.weeks.map((n,j)=>button('nyWeek:'+j,n,p.phase===j)))+
   '<div class="choices">'+B.plans.map(([n],j)=>button('nySample:'+j,n,f.i===j)).join('')+'</div>';
  show('免费试排 · 合伙开发',body,mainBtn(r.started?'nyBuild':'start','回真实挂牌','按当前档期核价'),stay)
 }
 function projects(stay){
  const {s,d,draft:f}=read(),lv=B.level(s,4),max=Math.min(lv,4);
  f.i??=d.plan?.i??0;
  const p=T.preview(s,f.i,0),at=T.phaseEnd(s,p.end)-p.seconds;
  let body=brief(T.weeks[p.phase]+'交楼',until(at)+' 后开工将赶上'+T.weeks[(p.phase+1)%3]+'。开工锁定客源。','clock');
  body+=B.plans.slice(0,max+1).map(([name,n,,sec],i)=>
   choice('plan:'+i,f.i===i,pic(i),name+' · '+n+' 套',sec+' 秒 · '+detail[i],'<div class="nyEnd">'+tiny('独资')+'<b>'+fmt(T.preview(s,i,0).cost)+'</b></div>')).join('');
  if(max<4)body+=tiny('升至 '+(lv+1)+' 级可开发'+title(max+1)+'。'+(lv===2?'先交付一栋有产权的楼。':'完成独资和合伙各一次。'));
  const low=T.preview(s,0,2).cost;
  body+=stat('保留线以上的现金',fmt(Math.max(0,s.money-s.reserve)));
  if(s.money-s.reserve<low)body+=tip('最低保证金 '+fmt(low)+'，'+gap(s,low+s.reserve)+'。可先试排。')+btn('more','先去买房','tool');
  if(d.stock.some(Boolean))body+=btn('stock','分配已交楼的 '+E.sum(d.stock)+' 套房产','green');
  body+=nextKeys()+btn('nyTry','免费试排 · 换楼比较','tool');
  show('选一块地',current(4,0,body),mainBtn('funding','选择出资方式',title(f.i)),stay)
 }
 function funding(stay){
  const {s,d,draft:f}=read(),i=f.i;
  const bids=B.modes.map((_,k)=>T.preview(s,i,k));
  f.mode??=d.plan?.i===i?d.plan.mode:bids.findIndex(p=>s.money-s.reserve>=p.cost);
  if(f.mode<0)f.mode=2;
  const p=bids[f.mode];
  let body=hero(pic(i),title(i),detail[i],pill('工期 '+p.seconds+' 秒'))+
   bids.map((v,k)=>choice('mode:'+k,k===f.mode,'',B.modes[k],(v.share?'拿 '+v.share+' 套':'只赚 '+fmt(v.refund-v.cost))+' · '+gap(s,v.cost),'<b>'+fmt(v.cost)+'</b>')).join('')+
   tiny('委托只退保证金和管理费，没有产权，不计毕业。')+
   stat('可动用现金',fmt(Math.max(s.money-s.reserve,0)))+(s.reserve?stat('保留线',fmt(s.reserve)):'');
  if(p.mode===1)body+=tiny('合伙人分走另一半。你的单套实际投入 '+fmt(p.cost/p.share)+'。');
  show('谁来出资？',current(4,1,body),mainBtn(f.mode===2?'nyBudget':'nyRooms',f.mode===2?'核对委托书':'安排楼层','暂不扣款'),stay)
 }
 function rooms(stay){
  const {s,draft:f}=read(),p=preview(s,f),v=T.sale(s,p,f.tier,f.keep);
  let body=heroLot(p,v)+tiny(detail[p.i]+'。团队入住后，剩余房源才能参加开盘。');
  const origin=[1,3,2][p.i];
  if(origin&&s.seen.includes('nyStory'+origin)){
   body+=tiny(['还记得成都那四间连在一起的房吗？','顾桐还记得你在上海看过的楼顶。','星河科技想像在北京一样整组租下来。'][p.i]+
    (s.seen.includes('nyStory'+origin+'Team')?'上次你给团队留了位置。':'上次你选择了分开安排。'))
  }
  body+=[0,1,2,3].slice(0,p.i?2:4).map(j=>{
   const a=T.preview(s,p.i,p.mode,j),m=T.sale(s,a,f.tier,f.keep);
   return choice('nyLease:'+j,p.lease===j,'',j?(p.i?T.names[p.i]:T.titles[j]+' · 租金 +'+a.pct+'%'):'公开带看',
    j?a.q+' 套 × '+a.term+' 秒 · 加收 '+fmt(a.bonus*a.term):'全部可售，剩余自动长租',
    '<div class="nyEnd">'+tiny('可售 '+(p.share-a.q))+'<b>'+fmt(m.cash)+'</b></div>')
  }).join('');
  body+=tip(p.q?T.names[p.i]+' · 每秒额外 '+fmt(p.bonus)+'。交楼开始计租，期满转普通长租。':'公开带看没有团队加价。下一步选择售价和保留套数。','key');
  show('先把哪一层留出来？',body,mainBtn('nyPricing','预选开盘价',T.prices[f.tier]+'预计卖 '+v.n+' 套'),stay)
 }
 function forecast(s,p,v,target,paid){
  let body=book([['已售毛利',sign(v.margin)],['交楼后 60 秒累计回款',fmt(v.cash+v.rate*60)],['尚未收回',fmt(v.gap)],['交楼后收回投入',time(v.recover)]]);
  if(p.q)body+=stat(p.term+' 秒后每秒长租',fmt(v.after));
  const budget=target?T.preview(s,target.i,target.mode).cost:0;
  if(target){
   const short=budget+s.reserve+(paid?0:p.cost)-v.cash-s.money;
   const delay=short>0?T.payback(short,v.rate,p.term,v.after):0;
   body+=brief('下一栋 · '+title(target.i),B.modes[target.mode]+'需 '+fmt(budget)+'，按现有现金和本次回款，'+
    (short>0?'差 '+fmt(short)+(v.rate?'。仅靠本栋租金约 '+time(delay)+' 补齐':''):'余 '+fmt(-short))+'。','city')
  }
  return body
 }
 function pricing(stay){
  const {s,d,draft:f,route}=read(),paid=route==='build',p=paid?d.project:preview(s,f);
  f.tier??=p.tier??0;f.keep??=p.keep??p.q;
  const v=T.sale(s,p,f.tier,f.keep);
  let body=demand(s,p,f)+forecast(s,p,v,d.plan,paid)+
   tiny('收回用时假设不改用途、不回售。开盘后，普通空闲房只可按每套 '+fmt(Math.round(T.unit(p.i)*.92))+' 回售。');
  if(!v.kept)body+=tip('全卖没有后续租金。开下一城还需要本地收租。');
  show(paid?'开盘 · 分配产权':'预选售价',body,mainBtn(paid?'nyCheck':'nyBudget',paid?'核对交楼':'查看开工预算','卖 '+v.n+' 套 · 留 '+v.kept+' 套'),stay)
 }
 function budget(stay){
  const {s,d,draft:f}=read(),p=preview(s,f),v=T.sale(s,p,f.tier,f.keep);
  f.lock??=p.phase;
  const reserve=p.cost+s.reserve>s.money,stale=f.lock!==p.phase;
  let body=hero(pic(p.i),title(p.i),B.modes[p.mode]+' · '+p.seconds+' 秒',pill(p.share?T.weeks[p.phase]:'委托代建'))+
   feature('本次支付',fmt(p.cost),'付后余额',fmt(s.money-p.cost),p.cost>s.money);
  if(!p.share)body+=book([['退回保证金',fmt(p.cost)],['另付管理费',sign(v.margin)],['验收到账',fmt(v.cash)]])+tip('没有产权，不参与开盘与毕业。');
  else body+=book([['自有产权',p.share+' 套'],['锁定预租',p.q?p.q+' 套 · '+p.term+' 秒':'无'],
    ['预选'+T.prices[f.tier]+' · 卖 '+v.n+' 套',fmt(v.cash)],['留 '+v.kept+' 套 · 每秒',sign(v.rate)]])+
    tiny('开工锁定团队和客源，交楼时可改售价和留房数。');
  if(p.mode===1)body+=tiny('合伙人另拿 '+p.share+' 套。');
  if(!s.offices[4].team.length)body+=tiny('首聘中介需 '+fmt(E.hireCost(s,4))+' 和 15 套普通房。'+(E.count(s,4)<15?'还差 '+(15-E.count(s,4))+' 套。':''));
  if(reserve&&s.reserve>0)body+=tip('保留线 '+fmt(s.reserve)+'。这笔支出可能动用保留资金。');
  if(p.cost>s.money)body+=tip(gap(s,p.cost)+'。可以返回换出资方式，或先经营普通房。')+btn('more','先去买房','tool');
  const pay=act('biz:nyStart','<b>支付 '+fmt(p.cost)+' 开工</b><em hidden></em>','gold pay',s.money<p.cost,'data-cost="'+p.cost+'"');
  show('确认开工',current(4,2,body),stale?mainBtn('nyRefresh','档期已变，重新核价'):pay,stay)
 }
 function building(stay){
  const {s,d,draft:f}=read(),p=d.project;
  if(!p){projects(stay);return}
  if(p.end<=s.time+1e-7){
   if(p.share){pricing(stay);return}
   const gain=p.refund-p.cost;
   show('代建验收',hero(pic(p.i),title(p.i),'不产生自有产权',pill('已竣工'))+feature('退回保证金',fmt(p.cost),'管理费',sign(gain)),mainBtn('nyDeliver','验收到账 '+fmt(p.refund)),stay);return
  }
  const phase=T.stage(s,p),v=T.sale(s,p,p.tier,p.keep);
  let body=hero(pic(p.i,phase,p.q,0,p.share),title(p.i),B.modes[p.mode]+' · '+until(p.end)+' 后交楼',pill(phase?'楼层施工':'地基施工'))+
   '<div data-build-progress>'+track(p.seconds+s.time-p.end,p.seconds)+'</div>'+
   (p.share?feature('已预租',p.q+' 套',T.weeks[p.phase]+'预计到账',fmt(v.cash)):feature('保证金',fmt(p.cost),'管理费',sign(v.margin)))+
   tip('离开也会继续施工。确认交楼后才记回款、开始收租。','clock')+nextKeys();
  if(d.stock.some(Boolean))body+=btn('stock','查看已交付房产','tool');
  if(fast())body+=tiny('专项试玩可快进到交楼，同步结算其他租金。');
  show('工地 · '+title(p.i),body,fast()?mainBtn('nyFast','试玩快进到交楼'):btn('map','回街区看工地','green'),stay)
 }
 function confirm(stay){
  const {s,d,draft:f}=read(),p=d.project,v=T.sale(s,p,f.tier,f.keep);
  const body=heroLot(p,v)+feature('实际到账',fmt(v.cash),'每秒增收',sign(v.rate))+
   book([['本次出资',fmt(p.cost)],[T.prices[f.tier]+' · 每套',fmt(v.unit)],['预租',p.q?p.q+' 套 × '+p.term+' 秒':'无']])+
   forecast(s,p,v,d.plan,true)+tiny('只开盘一次。未售房可按每套 '+fmt(T.unit(p.i)*.92)+' 回售，团队用房须等到期。');
  show('最后核对',body,mainBtn('nyDeliver','卖 '+v.n+' · 留 '+v.kept+'，确认交楼'),stay)
 }
 function receipt(stay){
  const {d,draft:f}=read(),a=d.blocks.history[0],all=a.n+a.kept;
  let body=hero(pic(a.i,3,a.q,a.n,all),title(a.i),all?'售出 '+a.n+' 套 · 持有 '+a.kept+' 套':'已收回保证金',pill('交楼成功'))+
   feature('到账',fmt(a.cash),all?'已售毛利':'管理费',sign(a.margin))+
   book([['未收回投入',fmt(Math.max(0,a.cost-a.cash))],['初始每秒租金',sign(a.rate)],...(a.q?[[a.term+' 秒额外租金',sign(a.extra)],['到期后每秒',fmt(a.after)]]:[])])+
   (f.badge?brief('天际线缔造者','跨城开发已解锁','trophy'):tip(a.q?T.names[a.i]+'已入住。期满转普通长租。':a.kept?'未售房已转长租，可随时分配。':'本栋没有新增租金，可以回街区继续买房。'))+
   nextKeys();
  if(a.kept&&a.cost>a.cash)body+=tiny('按交楼时的租金持续持有，预计 '+time(T.payback(Math.max(0,a.cost-a.cash),a.rate,a.term,a.after))+' 收回投入。');
  if(fast()&&a.q&&d.blocks.rentals.length)body+=btn('nyExpire','试看到期 · 快进至转长租','green');
  if(f.up)body+=btn('main','城市升级 · 查看共建','tool');
  show('交楼回执',body,(a.kept?btn('stock','分配房产'):'')+mainBtn('nyBuild','再看一块地'),stay)
 }
 function stock(stay){
  const {s,d}=read(),b=d.blocks;
  let body='';
  for(const a of b.rentals)body+=brief(T.names[a.i]+' · '+a.q+' 套',until(a.end)+' 后转长租 · 每秒额外 '+fmt(a.bonus),'clock');
  d.stock.forEach((n,i)=>{
   if(!n)return;
   const t=i+10,v=T.inventory(s,i);
   let lines=row(pic(i,3,T.locked(d,i),0,n),title(i)+' × '+n,'可分配 '+v.free+' 套 · 预租 '+T.locked(d,i)+' 套');
   for(const legacy of [true,false]){
    const total=legacy?v.old:v.held,free=legacy?v.legacy:v.recent;
    if(total)lines+=btn('nyExit:'+i+':'+Number(legacy),(legacy?'旧产权':'新产权')+' '+total+' 套 · '+(free?'回售 '+free+' 套可选':'使用中'),'tool',!free)
   }
   body+=box(lines+duo(btn('setup:'+t,'开民宿','plain',!B.available(s,4,1)||!v.free),btn('service:2','接企业单','green',!B.available(s,4,2)||!v.free)))
  });
  body=body||tip('房产已售完。');
  if(!B.available(s,4,1)||!B.available(s,4,2))body+=tiny('成都毕业可开民宿，北京毕业可接企业单。');
  show('我的房产',body,mainBtn('nyBuild','回到工地'),stay)
 }
 function resale(stay){
  const {s,d,draft:f}=read(),{i,legacy,n}=f,v=T.exitQuote(s,i,legacy,n);
  if(!v){root('stock',{},['main']);return}
  const goal=targetCost(s,d),need=Math.ceil((goal+s.reserve-s.money)/v.price);
  let body=hero(pic(i),title(i),legacy?'原回售权保留':'按单套基准成本的 92% 回售',pill(legacy?'旧产权':'新产权'))+
   box(row('',n+' 套','每套 '+fmt(v.price),'<div class="count">'+btn('nyQty:'+(n-1),ico('minus',16),'plain',n<=1)+'<b>'+n+'</b>'+btn('nyQty:'+(n+1),ico('plus',16),'plain',n>=v.max)+'</div>'))+
   feature('回售到账',fmt(v.cash),'每秒减少',fmt(v.loss),true)+
   (v.basis===null?tiny('按原合同回售。'):stat('相对持有成本',sign(v.cash-v.basis)))+
   (d.plan&&need>0?btn('nyQty:'+Math.min(v.max,need),need<=v.max?'卖到够开工 · '+need+' 套':'全卖仍差 '+fmt((goal+s.reserve)-s.money-v.max*v.price),'tool'):'')+
   tiny('仅回售空闲房，确认后立即停租。');
  show('确认回售',body,btn('nySell','回售 '+n+' 套 · '+fmt(v.cash),'gold'),stay)
 }
 const targetCost=(s,d)=>d.plan?T.preview(s,d.plan.i,d.plan.mode).cost:0;
 function target(stay){
  const {s,d,draft:f}=read();f.i??=d.plan?.i??0;f.mode??=d.plan?.mode??1;
  const p=preview(s,f);
  let body=hero(pic(p.i),title(p.i),B.modes[p.mode]+' · '+fmt(p.cost),pill(gap(s,p.cost+s.reserve)))+
   '<div class="choices">'+B.plans.slice(0,B.level(s,4)+1).map(([n],j)=>button('nyPick:'+j,n,f.i===j)).join('')+'</div>'+
   tabs(['独资','合伙','代建'].map((name,j)=>button('nyMode:'+j,name,f.mode===j)))+
   tiny('只记录首付目标，包含现金保留线。不会自动开工、扣款或停止中介。');
  if(d.plan)body+=btn('nyClear','移除计划','tool');
  show('下一栋计划',body,mainBtn('nySave','记下目标',fmt(p.cost)),stay)
 }
 function journal(stay){
  const {s,d,r}=read(),photos=Object.entries(r.photos||{}),b=d.blocks;
  let body=feature('城市等级','Lv.'+B.level(s,4),'楼盘留影',photos.length+' / 5')+
   box(['独资交楼','合伙交楼','产权地标'].map((k,i)=>stat(k,r.builds&(1<<i)?'已完成':'未完成')).join(''))+
   tiny('三项完成后获得天际线缔造者，其他经营城市可开发楼盘。');
  if(!photos.length)body+=tip('第一栋自有产权楼盘交付后，留影会跟你到下一轮。');
  for(const [i,a] of photos)body+=hero(pic(+i,3,a.q,a.n,a.share),title(i),a.q?T.names[i]+' · '+a.q+' 套':'开盘售出 '+a.n+' 套',pill('首次交楼'));
  if(b){
   body+=label('最近八次交楼')+stat('已收团队加价',fmt(b.extra));
   for(const a of b.history){
    const z=Math.min(a.term,s.time-a.at),extra=a.term?a.extra*z/a.term:0;
    body+=box(row(pic(a.i,3,z<a.term?a.q:0,a.n,a.kept+a.n),title(a.i)+' · '+B.modes[a.mode],
     a.mode===2?'管理费 '+fmt(a.margin):T.weeks[a.phase]+' · '+T.prices[a.tier]+'卖 '+a.n+' · 留 '+a.kept)+
     stat('交付到账',fmt(a.cash))+stat('投入',fmt(a.cost))+
     (a.kept?stat('交楼时每秒租金',fmt(a.rate)):'')+
     (a.q?stat(z<a.term?'首租加价已收':'首租结束 · 已加收',fmt(extra)):''))
   }
  }
  show('第五大道手记',body,'',stay)
 }
 function storyLink(s,c){
  if(c<1||c>3)return '';
  const met=s.seen.includes('nyStory'+c);
  return link('nyStory',art([0,2,5,1][c],0,'a'),c===1&&s.seen.includes('nyBand')?'第五大道寄来的合照':['','阿遥的四间房','星河科技的办公室','顾桐的楼顶草图'][c],
   (met?'再看看 · ':'')+['','帮乐队把房间排到一起','留一个完整办公区，还是公开带看？','第五大道的楼顶留给谁？'][c],'postmark')
 }
 function story(stay){
  const {s,c,draft:f}=read(),pick=f.pick??=Number(s.seen.includes('nyStory'+c+'Team')),photo=c===1&&s.seen.includes('nyBand');
  const options=[[],['散开住','排在一起'],['公开带看','整组签约'],['样板间','留给影棚']][c];
  const qty=[0,4,5,2][c],i=[0,0,2,1][c];
  let body=hero(pic(i,3,pick?qty:0,pick?0:qty),photo?'乐队寄回了合照':T.names[i],['','“鼓和琴箱能放在同一层吗？”','“办公室之间别隔着别人家。”','“给我顶层的光，还是留给看房团？”'][c],pill('下一站 · 第五大道'))+
   tabs(options.map((x,j)=>button('nyStoryChoice:'+j,x,j===pick)))+
   (c===1?'<div class="nyRooms">'+(pick?'011110':'110101').split('').map((x,j)=>'<b class="'+(+x?'lit':'')+'">'+(j+1)+'</b>').join('')+'</div>':windows(c===2?6:8,pick?qty:0,pick?0:qty))+
   tip([[],['四间空房被分开了，试着连成一排。','第 2 到 5 间连在一起，搬琴更轻松。'],['能展示六套，等买家认购。','签五套稳定收租，只剩一套能卖。'],['顶层可留给精选买家。','影棚预订两套，少两位精选买家。']][c][pick])+
   tiny('故事演练不会占用房子或改变报价。');
  if(c===1&&(photo||s.seen.includes('nyPublic'))){
   if(photo)body+=hero(pic(0,3,4,6,10),'阿遥的巡演合照','“鼓、琴和四扇亮着的窗，一起入镜了。”',pill('首租纪念'));
   if(s.seen.includes('nyPublic'))body+=hero(pic(0,3,0,10,10),'第五大道的乔迁照','新邻居们刚把行李搬进公寓。',pill('公开带看'))
  }
  show('第五大道来信',body,mainBtn('nyStorySave','收进手记'),stay)
 }
 function links(s,d){
  let html=nextKeys()+btn('nyTry','免费试排 · 五种楼型','tool');
  const p=d.project;
  if(p?.edition){
   const ready=p.end<=s.time+1e-7,v=T.sale(s,p,p.tier,p.keep);
   html=link('native',pic(p.i,T.stage(s,p),p.q,0,p.share),title(p.i)+' · '+(ready?'可以交楼':'施工中'),
    (ready?'预计到账 '+fmt(v.cash):until(p.end)+' 后交楼')+(p.share?' · '+T.weeks[p.phase]+' · 预租 '+p.q+' 套':' · 委托代建'))+html
  }
  if(d.plan)html=brief('计划 · '+title(d.plan.i),B.modes[d.plan.mode]+' · '+gap(s,targetCost(s,d)+s.reserve),'city')+html;
  if(d.stock.some(Boolean))html+=btn('stock','查看房产与首租','tool');
  return html+tiny('等待时间按当前租金估算，未扣除未来自动买房的花费。')
 }
 function view(stay){
  const {c,d,r,route}=read();
  if(route==='nyStory'){story(stay);return true}
  if(c!==4)return false;
  if(route==='main'&&!r.started){intro(stay);return true}
  if(route==='build'&&d?.project&&!d.project.edition)return false;
  const fn={build:building,funding,nyRooms:rooms,nyPricing:pricing,nyBudget:budget,nyReserve:reserve,
   nyCheck:confirm,nyBook:journal,nyTarget:target,nyTry:practice,nyDone:receipt,nyExit:resale,stock:d?.blocks?stock:null}[route];
  if(!fn)return false;
  fn(stay);return true
 }
 function reserve(stay){
  const {s,draft:f}=read(),p=preview(s,f);
  show('动用保留资金？',feature('保留线',fmt(s.reserve),'开工后余额',fmt(s.money-p.cost),true)+tip('只授权这次开工。中介的保留线不变。'),btn('nyApprove','确认支付 '+fmt(p.cost),'gold'),stay)
 }
 function handle(key,i,j){
  const {s,c,d,r,route,draft:f}=read();
  if(key==='nyStory'){jump(key);return}
  if(key==='nyStoryChoice'){f.pick=i;render(true);return}
  if(key==='nyStorySave'){
   const id='nyStory'+c;if(!s.seen.includes(id))s.seen.push(id);
   const choice=id+'Team';s.seen=s.seen.filter(k=>k!==choice);if(f.pick)s.seen.push(choice);
   save();root('main');return
  }
  if(c!==4)return;
  const board=()=>root('build',{},['main']);
  if(key==='nyBuild'){board();return}
  if(['nyTry','nyBook','nyTarget'].includes(key)){jump(key);return}
  if(key==='nySave'||key==='nyClear'){
   if(key==='nySave')d.plan={i:f.i,mode:f.mode};else delete d.plan;
   save();board();toast(key==='nySave'?'计划已记下':'已移除计划');return
  }
  if(key==='nyRooms'){f.lease??=0;f.tier??=0;f.keep??=0;jump(key,f);return}
  if(key==='nyPricing'||key==='nyCheck'){jump(key,f);return}
  if(key==='nyBudget'){delete f.lock;if(f.mode===2){f.lease=f.tier=f.keep=0}jump(key,f);return}
  if(key==='nyRefresh'){delete f.lock;render();return}
  if(key==='nyExit'){jump(key,{i,legacy:!!j,n:1});return}
  if(key==='nyLearn'){f.lease=i;f.tier=i?0:1;f.keep=0}
  else if(key==='nySample'){f.i=i;f.keep=0}
  else if(key==='nyLease'){f.lease=i;f.keep=0}
  else if(key==='nyTime')f.t=i;
  else if(key==='nyWeek')f.phase=i;
  else if(key==='nyMode')f.mode=i;
  else if(key==='nyPick')f.i=i;
  else if(key==='nyPrice')f.tier=i;
  else if(key==='nyKeep')f.keep=i;
  else if(key==='nyQty')f.n=i;
  else if(key==='nyStart'||key==='nyApprove'){
   if(key==='nyStart'&&route!=='nyBudget'||key==='nyApprove'&&route!=='nyReserve')return;
   if(key==='nyStart'&&s.money-T.preview(s,f.i,f.mode).cost<s.reserve){jump('nyReserve',f);return}
   if(f.lock!==preview(s,f).phase){root('nyBudget',f,['main','build']);toast('档期已变，请重新确认');return}
   if(!B.develop(s,4,f.i,f.mode,{...f,phase:f.lock,allowReserve:key==='nyApprove'})){render(true);toast('条件已变，未扣款');return}
   save();redraw();tone(1);board();toast('已开工 · 锁定交楼档期');return
  }else if(key==='nyDeliver'){
   const p=d.project;if(!p?.edition||!(route==='nyCheck'||route==='build'&&!p.share))return;
   const v=T.sale(s,p,f.tier,f.keep),lv=B.level(s,4);
   if(!B.deliver(s,4,v.n,f.tier)){render(true);return}
   const next=B.level(s,4);save();redraw();tone(3);
   root('nyDone',{up:next>lv,badge:next===5&&lv<5});return
  }else if(key==='nyFast'||key==='nyExpire'){
   if(!fast())return;
   const end=key==='nyFast'?d.project?.end:d.blocks?.rentals.at(-1)?.end;
   if(end>s.time)E.advance(s,end-s.time);
   redraw();if(key==='nyExpire')root('stock',{},['main']);else board();return
  }else if(key==='nySell'){
   if(route!=='nyExit')return;
   const v=T.exitQuote(s,f.i,f.legacy,f.n);
   if(v&&B.sellStock(s,4,f.i,f.n,f.legacy)){save();redraw();tone(2);root('stock',{},['main']);toast('回售到账 '+fmt(v.cash))}else render(true);
   return
  }else return;
  render(true)
 }
 return {view,handle,links,storyLink,pic}
}
if(typeof module!=='undefined')module.exports=createFifth;
