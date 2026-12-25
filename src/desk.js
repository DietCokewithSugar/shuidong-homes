// A single modal stack shares the normal game's wallet, art cache and save path.
function createDesk({state,page,panel,redraw,save,toast,tone,act,priceBtn,ico,fmt,money,price,tick,span,track,stat,art,quiet}){
 const E=Empire,B=E.business,icons=['key','home','manage','wealth','city'];
 const $=id=>document.getElementById(id),btn=(key,text,style='plain',off=false)=>act('biz:'+key,text,style,off);
 const pay=(key,label,v,sub='')=>priceBtn('biz:'+key,label,v,sub);
 const gameName=c=>c===4?'纽约':E.cities[c];
 const tiny=t=>'<small>'+t+'</small>',label=t=>'<h3>'+t+'</h3>';
 const duo=(a,b)=>'<div class="pair">'+a+b+'</div>';
 const box=(a,cl='')=>'<div class="slip '+cl+'">'+a+'</div>';
 const row=(image,name,info,action='')=>'<div class="lineup">'+image+'<div><b>'+name+'</b>'+tiny(info)+'</div>'+action+'</div>';
 const link=(key,image,name,info,cl='')=>btn(key,row(image,name,info,ico('next',18)),'ticket '+cl);
 const pill=(text,good=true)=>'<span class="pill '+(good?'':'dim')+'">'+text+'</span>';
 const signed=v=>(v<0?'−':'+')+money(Math.abs(v));
 const until=end=>'<span data-until="'+end+'"></span>';
 const untilNext=(s,len)=>until((Math.floor(s.time/len)+1)*len);
 const select=(title,key,options,value)=>'<label class="picker"><span>'+title+'</span><select data-pick="'+key+'">'+options.map(([k,v])=>'<option value="'+k+'" '+(+k===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const amount=(key,n,limit)=>'<div class="count">'+btn(key+':-1',ico('minus',16),'',n<=0)+'<b>'+n+'</b>'+btn(key+':1',ico('plus',16),'',n>=limit)+'</div>';
 const star=n=>'<span class="five" aria-label="'+n+' 星">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'lit':'')+'">'+ico('star',19)+'</i>').join('')+'</span>';
 const building=(c,t,theme=0,stars=0)=>'<canvas class="art" aria-hidden="true" data-art="v:'+Math.min(9,t)+':'+c+':'+theme+':'+stars+':'+(t>=10?t-10:-1)+'"></canvas>';
 const prop=(c,t)=>t>=10?building(c,t):art(t,c);
 const grid=html=>'<div class="choices">'+html+'</div>';
 const ready=(s,c)=>c<5&&E.count(s,c)>=(c===0&&!(s.business||s.runs)?3:1);
 const cityGoal=(s,c)=>{
  if(!ready(s,c)||B.mastered(s,c))return null;
  const [title,info,n,m]=B.progress(s,c);
  return ['venture',title,info,n,m,'biz:main',icons[c]]
 };
 function stamp(s,c){
  if(c>=5)return '';
  const [title]=B.progress(s,c);
  return '<small class="seal">'+B.titles[c]+' · Lv.'+B.level(s,c)+' · '+(B.mastered(s,c)?'已精通':title)+'</small>'
 }
 function radar(s,c,t,focus=[]){
  const points=B.specs(s,c,t);
  const hex=r=>points.map((n,i)=>{
   const phi=i*Math.PI/3;const radius=r*n/100;
   return [100+Math.sin(phi)*radius,81-Math.cos(phi)*radius].join(',')
  }).join(' ');
  const frame=r=>points.map((_,i)=>[100+Math.sin(i*Math.PI/3)*r,81-Math.cos(i*Math.PI/3)*r].join(',')).join(' ');
  const coords=[[100,14],[167,44],[167,127],[100,158],[33,127],[33,44]];
  return '<svg class="hex" viewBox="0 0 200 164" role="img" aria-label="'+points.map((v,i)=>B.axes[i]+v).join(' ')+'">'+
   [56,39.2,21].map(v=>'<polygon points="'+frame(v)+'" fill="#f9f3dc" stroke="#cbbea0" stroke-width="1.6"/>').join('')+
   '<polygon points="'+hex(56)+'" fill="#8fdcb6" stroke="#27614e" stroke-width="3"/>'+
   coords.map(([x,y],i)=>'<text x="'+x+'" y="'+y+'" fill="'+(focus.includes(i)?'#aa481c':'#473321')+'" font-size="16" text-anchor="middle">'+B.axes[i]+points[i]+'</text>').join('')+'</svg>'
 }
 function property(s,c,t){
  if(!ready(s,c)||!B.stock(s,c,t))return '';
  return '<div class="propertyStats">'+radar(s,c,t)+'<div>'+tiny('可经营 '+B.spare(s,c,t)+' / '+B.stock(s,c,t)+' 套')+
   (B.entry(s,c).started?btn('fit:'+t,'配套装修'):'')+btn('main',B.titles[c],'green')+'</div></div>'
 }
 let route='main',draft={},s,c,d,r,rev='',path=[];
 function reset(){
  s=state();c=s.city;d=B.estate(s,c);r=B.entry(s,c)
 }
 const back=()=>btn('back',ico('back',16)+'返回');
 function clock(){
  for(const el of $('dialog').querySelectorAll('[data-until]'))Numbers.text(el,span(Math.max(0,Math.ceil(+el.dataset.until-s.time))))
 }
 function revision(){
  return [c,B.month(s),route==='deal'?d?.deals.map(a=>Math.floor((s.time-a.at+.000001)/30)).join(','):'',E.maxType(s,c),E.count(s,c),B.level(s,c),d?.jobs.length,
   d?.project&&s.time>=d.project.end,d?.referral>s.time,s.offices.length,s.offices[c].h.map(h=>h?.lv)].join('/')
 }
 function show(title,body,foot='',stay=false){
  const el=$('dialog').querySelector('.content'),top=stay&&el?el.scrollTop:0;
  rev=revision();
  panel('biz',title,body,(path.length?back():'')+foot,'biz city'+c);
  const area=$('dialog').querySelector('.content');area.scrollTop=top;
  for(const pick of area.querySelectorAll('select[data-pick]')){
   pick.onchange=()=>{draft[pick.dataset.pick]=+pick.value;render(true)}
  }
  clock()
 }
 function jump(view,options={},replace=false){
  if(!replace)path.push({route,draft});
  route=view;draft=options;render()
 }
 function previous(){
  const prior=path.pop();
  if(!prior){route='main';draft={}}
  else({route,draft}=prior);
  render()
 }
 function open(key='main',t){
  reset();if(!ready(s,c))return;
  path=[];route='main';draft={};
  if(key==='fit')jump('fit',{t});
  else if(key==='build'&&B.available(s,c,4))jump('build');
  else render()
 }
 function refresh(){
  if(page()!=='biz')return;
  reset();if(rev!==revision())render(true);else clock()
 }
 function render(stay=false){
  reset();
  const views={main,hub,fit,community,neighbors,match,recommend,hotel,setup,room,contracts,allocate,market,deal,build,stock};
  views[route](stay)
 }
 function main(stay){
  if(!r.started){
   const story=['陈棠下了夜班，想找间安静的房。','楼上的空房，能不能招来游客？','几家企业正在找员工宿舍。','有套老洋房，房东急着出手。','河岸有块地，准备盖什么？'];
   const offers=['为街坊配房，赚长期租差','选主题、调价格，赚房费','凑齐一批房，签单拿补贴','改造后卖给出价高的买家','自己盖、找合伙人或收管理费'];
   show(gameName(c)+' · 初来乍到',hero(prop(c,0),B.titles[c],offers[c],pill('Lv.1'))+
    box(row(art(c,0,'a'),'开张委托 · 已有首套房',story[c]))+
    stat('毕业奖励',B.powers[c]),btn('start','接下委托 · '+B.titles[c],'gold'),stay);return
  }
  hub(stay)
 }
 function hero(image,name,info,tag=''){
  return '<div class="poster">'+image+'<div>'+tag+'<strong>'+name+'</strong>'+tiny(info)+'</div></div>'
 }
 function hub(stay){
  const lv=B.level(s,c),[goal,sub,n,m]=B.progress(s,c);
  const status=B.mastered(s,c)?'已精通':B.levels[lv-1];
  const details=[
   ['口碑 '+B.rep(s),'开启独家推荐','更多议价机会'],
   ['好评满 8 次可升五星','解锁私享度假屋','平台推荐 · 继续冲五星'],
   ['合作两次成为长期客户','解锁环球商社','解锁连锁超市'],
   ['盈利目标 '+money(B.tradeBase(c)),'解锁潜力房','解锁设计师住宅'],
   ['首个项目可选三种用途','解锁商业综合体','解锁地标开发']
  ];
  const next=lv===5?'永久能力':details[c][lv-2];
  let body=hero(art(c===4?9:0,c),goal,sub+' · '+next,pill('Lv.'+lv+' '+status))+track(n,m);
  if(lv<5)body+=tiny('毕业 · '+B.goals[c]+'　奖励 '+B.powers[c]);
  body+=duo(btn('community',ico('city',22)+(d.route<0?'街区共建':B.routes[c][d.route][0]),'ticket',lv<3),
   btn('fit:'+B.types(s,c)[0],ico('hammer',22)+'配套装修','ticket'));
  if(lv===2)body+=tiny('Lv.3 选共建路线');
  if(s.business.book.some((_,k)=>k!==c&&B.mastered(s,k))){
   body+=label('跨城经营')+grid(B.titles.map((title,k)=>k!==c&&B.available(s,c,k)?
    btn('service:'+k,ico(icons[k],25)+(k===0?'街坊推荐':title),'ticket'):'').join(''))
  }
  if(c===0&&B.rep(s))body+=link('service:0',ico('gift',32),'熟人带看','优质起 · 口碑 '+B.rep(s));
  if(s.business.book[0].wishes){
   body+=label('街坊赠礼 · 选一件随身带')+grid(B.gear.map(([k,v],i)=>B.entry(s,0).wishes&(1<<i)?
    btn('gear:'+i,k+tiny(v)+(s.business.gear===i?pill('佩戴中'):''),'ticket gear '+(s.business.gear===i?'pick':'')):'').join(''))
  }
  show(gameName(c)+' · '+B.titles[c],body,btn('native',ico(icons[c],23)+'进入'+B.titles[c],'gold'),stay)
 }
 function community(stay){
  const body=B.routes[c].map(([k,v],i)=>box(row(ico(i?'talents':'city',34),k,v,d.route===-1?pay('route:'+i,'建设',B.base(c)*3):pill(i===d.route?'已建成':'未选',i===d.route)))).join('');
  show('街区共建',body+tiny('这轮二选一，传承后可重新规划。'),'',stay)
 }
 function choose(t,onlyFree=false){
  const list=B.types(s,c).filter(k=>!onlyFree||B.spare(s,c,k)>0);
  draft.t=list.includes(t)?t:list[0];
  return list.length?select('房产','t',list.map(i=>[i,B.homeName(c,i)+' · 空 '+B.spare(s,c,i)]),draft.t):''
 }
 function fit(stay){
  const pick=choose(draft.t),t=draft.t;
  if(t==null){previous();return}
  const values=B.specs(s,c,t);
  const body=pick+'<div class="radarPair">'+prop(c,t)+radar(s,c,t,draft.focus)+'</div>'+
   tiny('同类房一起改造，单项最高 100。')+
   grid(B.axes.map((name,i)=>{
    const value=values[i],cost=B.fitCost(s,c,t,i);
    return value===100?btn('',name+' 已满','ticket',true):pay('improve:'+i,B.upgrades[i],cost,name+' '+value+' → '+Math.min(100,value+12))
   }).join(''));
  show('配套装修',body,'',stay)
 }
 function neighbors(stay){
  const body=B.wishes.map(([k,story,x,a,y,b],i)=>{
   const done=r.wishes&(1<<i);
   return link('match:'+i,art(i+1,0,'a'),k,done?'已安家':B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b,done?'done':'')
  }).join('');
  show('街坊安家 · 口碑 '+B.rep(s),body,B.rep(s)?btn('service:0','熟人带看','green'):'',stay)
 }
 function match(stay){
  const i=draft.i,[name,story,x,a,y,b,reward]=B.wishes[i];
  const done=r.wishes&(1<<i),l=d.leases.find(a=>a.i===i);
  let body=hero(art(i+1,0,'a'),name,story,pill(reward));
  if(done){show('街坊心愿',body+stat('已安家',l?B.homeName(c,l.t):'保留口碑'),'',stay);return}
  const pick=choose(draft.t,true),t=draft.t;
  if(!pick){show('街坊心愿',body+tiny('还缺一套空房。'),btn('more','去找房','green'),stay);return}
  const values=B.specs(s,c,t),ok=B.meets(values,B.wishes[i]);
  body+=pick+duo(pill(B.axes[x]+' '+values[x]+' / '+a,values[x]>=a),pill(B.axes[y]+' '+values[y]+' / '+b,values[y]>=b));
  const base=B.rental(s,c,t);
  body+=stat('房东收租',money(base*2)+'/秒')+stat('租客支付',money(base*(i?3.35:3.55))+'/秒')+stat('净租差',signed(base*(i?1.35:1.55))+'/秒');
  show('找人签约',body,ok?btn('lease','签约 '+signed(base*((i?.35:.55)-(d.route===0?.06:0)))+'/秒','gold'):btn('fit:'+t,'补齐配套','green'),stay)
 }
 function recommend(stay){
  const a=B.referral(s,c);
  if(!a){previous();return}
  let body=hero(prop(c,a.t),a.studio?'许禾的画室':B.homeName(c,a.t),'优质起 · 同档 '+E.label(c,a.t),pill('低于市价 '+a.cut+'%'));
  body+=stat('市场价',price(E.price(s,c,a.t)))+stat('熟人价',price(a.price));
  if(!a.wait)body+=a.tried?stat('议价',d.discount?'多省 10%':'房东没同意'):btn('haggle','再砍 10% · 成功率 '+a.chance+'%','tool');
  show('街坊推荐',body,a.wait?btn('',until(d.referral)+' 后再来','plain',true):pay('refer','拿下',a.price),stay)
 }
 function season(){
  return '<div class="ribbon '+(B.season(s)?'hot':'')+'">'+ico(B.season(s)?'spark':'clock',20)+(B.season(s)?'旺季 · 游客涌入':'淡季 · 错峰出游')+'<b>'+untilNext(s,60)+' 换季</b></div>'
 }
 function hotel(stay){
  const count=d.inns.filter(a=>a.on).length;
  let body=season();
  if(!d.inns.length)body+=hero(building(c,B.types(s,c)[0],2,5),'第一家民宿','选一套空房，看看哪种主题最合适。',pill('招牌 · 绿植 · 灯笼'));
  else{
   body+=stat(B.street(s,c).festival?'旅游街区已点亮':'三星店满 3 家点亮街区',count+' 家营业');
   for(const a of d.inns){
    const v=B.innInfo(s,c,a);
    body+=link('room:'+a.id,building(c,a.t,a.theme,v.stars),v.name+' · '+a.id+' 号',star(v.stars)+
     (a.on?'入住 '+v.occ+'%　'+money(v.profit)+'/秒':'已改回长租'))
   }
  }
  if(c===1&&r.best)body+=stat('五星店经营完整旺季',r.summer?'已完成':'连续 60 秒');
  const free=B.types(s,c).some(t=>B.spare(s,c,t)>0);
  show('民宿经营',body,free?btn('setup','开新店','gold'):btn('more','去找空房','green'),stay)
 }
 function tariff(a,v){
  return '<div class="rates">'+B.prices.map((name,i)=>{
   const n=i===3?v.pick:i,p=v.options[n];
   return btn('price:'+i,name+tiny(i===3?B.prices[n]:p.occ+'%')+'<b>'+fmt(v.rate*p.factor)+'</b>',a.price===i?'pick':'')
  }).join('')+'</div>'+tiny('入住率与每秒净收入 · 长租基准 '+money(v.rate)+'/秒，品质加成另计')
 }
 function setup(stay){
  const pick=choose(draft.t,true),t=draft.t;
  if(!pick){previous();return}
  const allowed=c===1&&B.level(s,1)<3?4:5;
  const attrs=B.specs(s,c,t);
  const list=B.themes.slice(0,allowed).map(([name,x,y,group],i)=>[i,name+' · '+group+' '+(Number(attrs[x]>=70)+Number(attrs[y]>=70))+'/2']);
  if(draft.theme==null)draft.theme=list.reduce((n,_,i)=>B.innInfo(s,c,{t,theme:i,price:3}).stars>B.innInfo(s,c,{t,theme:n,price:3}).stars?i:n,0);
  const a={t,theme:draft.theme,price:draft.price??3},v=B.innInfo(s,c,a),[,x,y]=B.themes[a.theme];
  let body=season()+pick+select('主题','theme',list,a.theme)+'<div class="radarPair">'+building(c,t,a.theme,v.stars)+radar(s,c,t,[x,y])+'</div>'+
   duo(pill(B.axes[x]+' '+attrs[x]+' / 70',attrs[x]>=70),pill(B.axes[y]+' '+attrs[y]+' / 70',attrs[y]>=70))+
   row(star(v.stars),'试营业',v.stars>=3?'平台推荐':'配套达标能升星',btn('fit:'+t,'装修'))+tariff(a,v);
  show('选房开民宿',body,pay('inn','开业',B.innCost(s,c,t),signed(v.profit-v.rate*(c===0&&d.route===0?1.06:1))+'/秒'),stay)
 }
 function room(stay){
  const a=d.inns.find(x=>x.id===draft.id);if(!a){previous();return}
  const v=B.innInfo(s,c,a),[,x,y]=B.themes[a.theme],attrs=B.specs(s,c,a.t);
  const next=v.stars<3?'主题配套达标':!a.decor?'完成特色装修':v.stars===4?'好评 '+a.reviews+' / 8':'网红民宿';
  let body=season()+hero(building(c,a.t,a.theme,v.stars),v.name,B.homeName(c,a.t)+' · '+(a.on?'营业中':'长租中'),star(v.stars))+
   duo(pill(B.axes[x]+' '+attrs[x]+' / 70',attrs[x]>=70),pill(B.axes[y]+' '+attrs[y]+' / 70',attrs[y]>=70))+
   stat('已接待 '+a.guests+' 次',next)+track(a.reviews,8);
  if(a.on)body+=tariff(a,v);
  if(c===1&&!r.summer)body+=stat('完整旺季 · 满五星',a.peak+' / 6 月');
  body+=btn('toggle',a.on?'改回普通长租':B.spare(s,c,a.t)?'恢复民宿':'没有空房','tool',!a.on&&!B.spare(s,c,a.t));
  const action=v.stars<3?btn('fit:'+a.t,'配套装修','green'):!a.decor?pay('decor','特色装修',B.innCost(s,c,a.t,true),'升到四星'):btn('map','看街景','green');
  show('民宿 · '+a.id+' 号',body,action,stay)
 }
 function needs(i){
  const [,,x,a,y,b]=B.clients[i];return B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b
 }
 function contracts(stay){
  const ids=B.orders(s,c);
  let body=stat('新订单',untilNext(s,30)+' 后')+ids.map(i=>{
   const a=B.offer(s,c,i);
   return link('bid:'+i,art(i+2,0,'a'),a.name+' · 补贴 +'+a.bonus+'%',needs(i)+'<br>符合 '+Math.min(a.size,E.sum(a.slots))+' / '+a.size+' 套 · '+a.months+' 月')
  }).join('');
  if(!ids.length)body+=tiny('这批委托已处理。');
  if(d.jobs.length)body+=label('履约中')+d.jobs.map(j=>stat(B.clients[j.i][0]+' · '+E.sum(j.units)+' 套',until(j.end))).join('');
  body+=label('合作关系')+B.clients.map(([name],i)=>{
   const n=r.relations[i];
   return n?stat(name+' · '+n+' 单',n>=4?'战略客户':n>=2?'长期客户':'普通客户'):''
  }).join('')+tiny('完成 2 单成为长期客户，4 单成为战略客户。');
  show('企业订单',body,btn('more','补充房源','green'),stay)
 }
 function allocate(stay){
  const i=draft.i;
  if(!B.orders(s,c).includes(i)){toast('本批订单已结束');previous();return}
  const a=B.offer(s,c,i),u=draft.units;
  for(let t=0;t<u.length;t++)u[t]=Math.min(u[t],a.slots[t]);
  const n=E.sum(u),bonus=E.sum(u.map((v,t)=>v*B.rental(s,c,t)))*(a.bonus-(c===0&&d.route===0?6:0))/100;
  let body=hero(art(i+2,0,'a'),a.name+' · '+a.size+' 套',needs(i),pill(a.months+' 月 · 补贴 +'+a.bonus+'%'));
  for(const t of B.types(s,c)){
   const ok=a.slots[t],free=B.spare(s,c,t);
   body+=box(row(prop(c,t),B.homeName(c,t),free?'空 '+free+' 套':'已占用',ok?amount('unit:'+t,u[t],Math.min(ok,a.size-n+u[t])):
    free?btn('fit:'+t,'改造'):pill('已占用',false)))
  }
  body+=duo(btn('skip','放弃订单'),btn('more','去找房'))+tiny('每月 10 秒，合约到期自动归还。');
  show('分配房产 · '+n+' / '+a.size,body,btn('sign',n===a.size?'签约 '+signed(bonus)+'/秒':'还差 '+(a.size-n)+' 套','gold',n!==a.size),stay)
 }
 function tape(){
  const p=B.market(s),[name,news]=B.markets[p];
  const count=Math.min(8,Math.floor(s.time/60)+1);
  const dots=Array.from({length:count},(_,i)=>[6+i*(120/Math.max(1,count-1)),36-(B.markets[(p+9-count+i)%4][2]-.8)*80]);
  const plot='<svg aria-label="近'+count+'期走势" width="114" height="40" viewBox="0 0 132 42"><polyline fill="none" stroke="#2f7759" stroke-width="3" stroke-linejoin="round" points="'+dots.map(d=>d.join(',')).join(' ')+'"/>'+
   dots.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.8" fill="'+(i===count-1?'#ed7153':'#378971')+'"/>').join('')+'</svg>';
  return box(row(plot,name+' · '+Math.round(B.markets[p][2]*100),news+'<br>'+untilNext(s,60)+' 后换期'),'greenery')
 }
 function market(stay){
  let body=tape();
  if(d.receipt)body+=stat('上笔 · '+d.receipt.name,'净利 '+signed(d.receipt.profit));
  if(d.deals.length)body+=label('持有中')+d.deals.map(a=>{
   const v=B.valuation(s,c,a);
   return link('deal:'+a.id,prop(3,[1,3,0,5,7][a.i]),B.listings[a.i][0]+' · '+(a.rented?'出租中':'待出售'),'预计净利 '+signed(v.profit))
  }).join('');
  body+=label('限时挂牌');
  for(const a of B.listingsNow(s,c))body+=box(row(prop(3,[1,3,0,5,7][a.i]),a.name,a.repair?'含整修 '+price(a.repair):['急用钱 · 低价','老宅翻新增值高','','复苏期规划利好','留意设计师买家'][a.i],pay('acquire:'+a.i,'买入',a.price+a.repair)));
  if(c===3)body+=stat('盈利翻新 '+r.wins+' / 3 笔',money(r.net*B.tradeBase(c))+' / '+money(B.tradeBase(c)));
  show('特殊房源市场',body,'',stay)
 }
 function deal(stay){
  const a=d.deals.find(v=>v.id===draft.id);
  if(!a){previous();return}
  const v=B.valuation(s,c,a),plain=B.valuation(s,c,a,a.style,true);
  let body=tape()+hero(prop(3,[1,3,0,5,7][a.i]),'净利 '+signed(v.profit),B.buyers[v.buyer]+' 喜欢'+B.styles[v.buyer],pill('出价 '+money(v.quote)))+
   stat('买入含整修',money(a.price+a.repair))+stat('装修',a.style<0?'未装修':B.styles[a.style]+' '+money(a.renovation))+
   stat('持有费 + 交易费',money(v.hold)+' + '+money(v.fee));
  if(a.style<0&&draft.confirm==null){
   body+=label('装修后预计净利')+grid(B.styles.map((name,i)=>pay('remodel:'+i,name,B.renoCost(c,a.i),signed(B.valuation(s,c,a,i).profit))).join(''))
  }
  if(draft.confirm==null)body+=btn('rent',a.rented?'停止出租':'出租 '+signed(B.tradeBase(c)/360)+'/秒','tool')+
   btn('sell:1','普通出售 · 净利 '+signed(plain.profit),'tool')+tiny('净利只算买卖。每 30 秒计 1% 持有费，最多 12%。');
  if(draft.confirm!=null){
   const sale=draft.confirm?plain:v;
   if(sale.cash!==draft.cash){toast('报价变化，请重新选择');previous();return}
   body+=stat('卖出到账',money(sale.cash));
   show('确认出售',body,btn('sold:'+draft.confirm,'确认净利 '+signed(sale.profit),sale.profit<0?'danger':'green'),stay)
  }else show(B.listings[a.i][0],body,btn('sell:0','卖给'+B.buyers[v.buyer],'gold'),stay)
 }
 function build(stay){
  const p=d.project;
  let body='',foot='';
  if(p){
   const left=Math.max(0,p.end-s.time),done=left<=0;
   body=hero(building(c,p.i+10),B.plans[p.i][0],B.modes[p.mode]+' · '+p.share+' 套产权',pill(done?'竣工':until(p.end)+' 后交楼'))+
    '<div data-build-progress>'+track(Math.max(0,p.seconds-left),p.seconds)+'</div>';
   if(done){
    if(p.share){
     const n=draft.sell??0;
     body+=row(ico('wealth',27),'出售 '+n+' 套','回款 '+price(n*p.unit),amount('sellUnits',n,p.share))+
      stat('保留 '+(p.share-n)+' 套',signed((p.share-n)*B.rental(s,c,p.i+10))+'/秒')+
      tiny('保留的房产自动长租，可随时分配给民宿或企业。');
     foot=btn('deliver','确认交楼','gold')
    }else{
     body+=stat('保证金',money(p.cost))+stat('管理费',signed(p.refund-p.cost));foot=btn('deliver','收回 '+money(p.refund),'gold')
    }
   }else foot=btn('map','看工地','green')
  }else{
   const i=draft.i??0,k=draft.mode??0,v=B.proposal(s,c,i,k);
   const items=B.plans.slice(0,c===4?r.started?B.level(s,4)+1:0:5).map(([name],j)=>[j,name]);
   body+=hero(building(c,i+10),B.plans[i][0],B.plans[i][1]+' 套 · 工期 '+span(v.seconds),pill('沿河地块'))+
    select('用途','i',items,i)+select('出资','mode',B.modes.map((name,j)=>[j,name+' · '+['100%',c===4&&d.route===1?'48%':'55%','9% 保证金'][j]]),k);
   if(k===2)body+=stat('无产权 · 管理费',signed(v.refund-v.cost));
   else body+=stat('产权 '+v.share+' 套 · 全卖',money(v.unit*v.share))+stat('全部长租',signed(v.share*B.rental(s,c,i+10))+'/秒');
   if(c===4)body+=tiny(['独资','合伙','自有地标'].map((t,i)=>((r.builds&(1<<i))?'已完成 ':'待完成 ')+t).join(' · '));
   foot=pay('develop','开工',v.cost)
  }
  if(d.stock.some(Boolean))body+=btn('stock','分配楼盘 · '+E.sum(d.stock)+' 套','tool');
  show('楼盘开发',body,foot,stay)
 }
 function stock(stay){
  let body='';
  d.stock.forEach((n,i)=>{
   if(!n)return;
   const t=i+10,free=B.spare(s,c,t);
   body+=box(row(building(c,t),B.plans[i][0]+' ×'+n,'可分配 '+free+' 套',btn('liquid:'+i,'卖 1 套'+tiny(money(B.proposal(s,c,i,0).unit)),'ticket gear',!free))+
    duo(btn('setup:'+t,'开民宿','plain',!B.available(s,c,1)||!free),btn('service:2','接企业单','green',!B.available(s,c,2)||!free)))
  });
  if(!body)body=tiny('已全部售出。');
  if(!B.available(s,c,1)||!B.available(s,c,2))body+=tiny('成都毕业可开民宿，北京毕业可接企业单。');
  show('楼盘分配',body,'',stay)
 }
 function handle(cmd,shown,oldRevision){
  reset();
  const [,key,x,y]=cmd.split(':'),i=+x,j=+y;
  if(key==='main'||page()!=='biz'){open(key,i);return}
  if(key==='back'){previous();return}
  if((oldRevision&&rev!==oldRevision)||rev!==revision()){
   render(true);toast('进度已更新，请重新确认');return
  }
  if(shown!=null){
   const b=[...$('dialog').querySelectorAll('button')].find(t=>t.dataset.act===cmd);
   if(!b||b.disabled||+b.dataset.cost!==+shown){render(true);toast('报价变了，请确认');return}
  }
  if(key==='native'||key==='service'){
   const k=key==='native'?c:i;
   if(B.available(s,c,k))jump(k===0&&key==='service'?'recommend':['neighbors','hotel','contracts','market','build'][k]);
   return
  }
  if(key==='fit'){
   const focus=route==='match'?B.wishes[draft.i]:route==='allocate'?B.clients[draft.i]:null;
   jump('fit',{t:i,focus:focus?[focus[2],focus[4]]:[]});return
  }
  if(key==='setup'){jump('setup',{t:i});return}
  if(key==='match'){jump('match',{i});return}
  if(key==='deal'||key==='room'){jump(key,{id:i});return}
  if(key==='stock'||key==='community'){jump(key);return}
  if(key==='bid'){jump('allocate',{i,units:Array(15).fill(0)});return}
  if(key==='price'&&route==='setup'){draft.price=i;render(true);return}
  if(key==='unit'){draft.units[i]+=j;render(true);return}
  if(key==='sellUnits'){draft.sell=(draft.sell||0)+i;render(true);return}
  if(key==='sell'){
   const a=d.deals.find(v=>v.id===draft.id);
   if(a)jump('deal',{id:a.id,confirm:i,cash:B.valuation(s,c,a,a.style,i===1).cash});
   return
  }
  let ok=false,msg='',go='',id=0;
  const before=B.level(s,c),income=E.rate(s);
  switch(key){
   case 'start':ok=B.start(s,c);msg='委托已接下';go=['neighbors','hotel','contracts','market','build'][c];break;
   case 'gear':ok=B.equip(s,i);msg=B.gear[i][1];break;
   case 'route':ok=B.route(s,c,i);msg=B.routes[c][i][0]+'建成';go='main';break;
   case 'improve':ok=B.fit(s,c,draft.t,i);msg=B.upgrades[i]+'已装好';break;
   case 'lease':ok=B.lease(s,c,draft.t,draft.i);msg='签约成功';go='neighbors';break;
   case 'haggle':ok=B.haggle(s,c);msg=d.discount?'房东又让了 10%':'这次没谈成';break;
   case 'refer':ok=B.recommend(s,c);msg='独家房源已入手';break;
   case 'inn':ok=B.inn(s,c,draft.t,draft.theme,draft.price??3);msg='开业啦';go='room';id=d.serial;break;
   case 'toggle':case 'price':case 'decor':
    ok=B.manage(s,c,draft.id,key,i);msg=key==='price'?'已调价':key==='decor'?'装修完成':'经营方式已切换';break;
   case 'skip':ok=B.skip(s,c,draft.i);msg='已放弃';go='contracts';break;
   case 'sign':ok=B.sign(s,c,draft.i,draft.units);msg='企业已签约';go='contracts';break;
   case 'acquire':ok=B.acquire(s,c,i);msg='已拿下产权';go='deal';id=d.serial;break;
   case 'rent':ok=B.trade(s,c,draft.id,2);msg='出租状态已更新';break;
   case 'remodel':ok=B.remodel(s,c,draft.id,i);msg='翻新完成';delete draft.confirm;break;
   case 'sold':ok=B.trade(s,c,draft.id,i);msg='到账 '+money(d.receipt?.cash||0);go='market';break;
   case 'develop':ok=B.develop(s,c,draft.i??0,draft.mode??0);msg='开工啦';draft={};break;
   case 'deliver':ok=B.deliver(s,c,draft.sell??0);msg='交楼成功';go=d.stock.some(Boolean)?'stock':'build';draft={};break;
   case 'liquid':ok=B.sellStock(s,c,i,1);msg='回款 '+money(B.proposal(s,c,i,0).unit);break
  }
  if(!ok){render(true);toast('条件已变，请重新选择');return}
  const gain=E.rate(s)-income,lv=B.level(s,c);
  save();redraw();tone(lv>before?3:1);
  if(go){
   if(go==='main'){path=[];route='main';draft={};render()}
   else if(['room','deal'].includes(go)&&key!=='start'){
    jump(go,{id},go==='room')
   }else{
    path=[{route:'main',draft:{}}];
    if(go==='stock')path.push({route:'build',draft:{}});
    route=go;draft={};render()
   }
  }else render(true);
  if(lv>before&&lv===5)msg=B.badges[c]+' · 解锁'+B.powers[c];
  else if(Math.abs(gain)>.001)msg+=' '+signed(gain)+'/秒';
  toast(msg);
  if(!quiet())Rewards.play(lv===5&&before!==5?'win':'node',$('title'),lv===5?4:1)
 }
 return {open,handle,refresh,ready,cityGoal,property,stamp,revision:()=>rev}
}
