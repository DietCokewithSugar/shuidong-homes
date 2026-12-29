// City scenes use the real wallet and a temporary selection until the explicit action.
function createDesk({state,page,panel,redraw,save,toast,tone,act,priceBtn,ico,fmt,money,price,tick,span,track,stat,art,quiet}){
 const E=Empire,B=E.business,H=B.local,L=B.lodge,G=createGuide(E),icons=['key','home','manage','wealth','city'];
 const $=id=>document.getElementById(id),btn=(key,text,style='plain',off=false)=>act('biz:'+key,text,style,off);
 const pay=(key,label,v,sub='')=>priceBtn('biz:'+key,label,v,sub);
 const gameName=c=>c===4?'纽约':E.cities[c];
 const tiny=t=>'<small>'+t+'</small>',label=t=>'<h3>'+t+'</h3>';
 const duo=(a,b)=>'<div class="pair">'+a+b+'</div>';
 const box=(a,cl='')=>'<div class="slip '+cl+'">'+a+'</div>';
 const row=(image,name,info,action='')=>'<div class="lineup">'+image+'<div><b>'+name+'</b>'+tiny(info)+'</div>'+action+'</div>';
 const link=(key,image,name,info,cl='')=>btn(key,row(image,name,info,ico('next',18)),'ticket '+cl);
 const pill=(text,good=true)=>'<span class="pill '+(good?'':'dim')+'">'+text+'</span>';
 const cash=v=>'¥'+tick(Math.abs(v));
 const signed=v=>(v<0?'−':'+')+cash(v);
 const per=v=>cash(v)+'/秒',delta=v=>signed(v)+'/秒';
 const choice=(key,picked,artwork,title,detail,side='',disabled=false)=>act('biz:'+key,row(artwork,title,detail,side+ico(picked?'check':'next',18)),'ticket selectCard'+(picked?' chosen':''),disabled,'aria-pressed="'+picked+'"');
 const tip=(text,icon='spark')=>'<div class="coach">'+ico(icon,25)+'<span>'+text+'</span></div>';
 const brief=(title,body,icon='key')=>'<div class="brief">'+ico(icon,28)+'<div><b>'+title+'</b>'+tiny(body)+'</div></div>';
 const feature=(left,a,right,b,down=false)=>'<div class="duet'+(down?' loss':'')+'"><div>'+tiny(left)+'<strong>'+a+'</strong></div><div>'+tiny(right)+'<strong>'+b+'</strong></div></div>';
 const flow=(kind,step)=>'<ol class="path" aria-label="经营步骤">'+G.lessons[kind].slice(2).map(([t],i)=>
   '<li '+(i===step?'aria-current="step"':i<step?'class="passed"':'')+'><i>'+(i<step?ico('check',16):i+1)+'</i>'+t+'</li>').join('')+'</ol>';
 const current=(kind,step,body)=>flow(kind,step)+body;
 const mainBtn=(key,text,sub='')=>btn(key,'<b>'+text+'</b>'+(sub?tiny(sub):''),'gold doIt');
 const getUnit=t=>B.homeName(c,t),rent=t=>B.rental(s,c,t)*(c===0&&d.route===0?1.06:1);
 const fmtLeft=n=>n<60?n+'秒':span(n);
 const until=end=>'<span data-until="'+end+'"></span>';
 const untilNext=(s,len)=>until((Math.floor(s.time/len)+1)*len);
 const select=(title,key,options,value)=>'<label class="picker"><span>'+title+'</span><select data-pick="'+key+'">'+options.map(([k,v])=>'<option value="'+k+'" '+(+k===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 const amount=(key,n,limit)=>'<div class="count">'+btn(key+':-1',ico('minus',16),'',n<=0)+'<b>'+n+'</b>'+btn(key+':1',ico('plus',16),'',n>=limit)+'</div>';
 const star=n=>'<span class="five" aria-label="'+n+' 星">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=n?'lit':'')+'">'+ico('star',19)+'</i>').join('')+'</span>';
 const building=(c,t,theme=0,stars=0)=>'<canvas class="art" aria-hidden="true" data-art="v:'+Math.min(9,t)+':'+c+':'+theme+':'+stars+':'+(t>=10?t-10:-1)+'"></canvas>';
 const prop=(c,t)=>t>=10?building(c,t):art(t,c);
 const grid=html=>'<div class="choices">'+html+'</div>';
 const ready=(s,c)=>c<5&&E.count(s,c)>=(c===0&&!(s.business||s.runs)?3:1);
 function stamp(s,c){
  if(c>=5)return '';
  const m=G.task(s,c);
  return '<small class="seal">'+B.titles[c]+' · Lv.'+B.level(s,c)+(c===3&&B.exchange.live(s).some(a=>B.exchange.liveQuote(s,a))?' · 收到答复':'')+' · '+(B.mastered(s,c)?'已精通':m.title)+'</small>'
 }
 function radar(s,c,t,focus=[],points=B.specs(s,c,t)){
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
 const shared={E,read:()=>({s,c,d,r,draft,route}),show,jump,root,render,save,redraw,tone,toast,act,btn,brief,box,label,tiny,stat,link,choice,feature,current,mainBtn,until,untilNext,ico,pill,track,art,tip};
 const river=createRiverside(shared),fifth=createFifth({...shared,hero,duo,row});
 const back=()=>btn('back',ico('back',16)+'返回');
 function clock(){
  for(const el of $('dialog').querySelectorAll('[data-until]')){
   const seconds=Math.max(0,Math.ceil(+el.dataset.until-s.time));
   Numbers.text(el,fmtLeft(seconds));
   el.classList.toggle('urgent',seconds<=8)
  }
  const bar=$('dialog').querySelector('[data-build-progress] i');
  if(bar&&d.project)bar.style.width=Math.max(0,Math.min(100,100*(1-(d.project.end-s.time)/d.project.seconds)))+'%'
 }
 function revision(){
  return [c,c===4?B.tower.stamp(s):'',c===4&&['nyBudget','nyReserve','build','nyPricing','nyRooms'].includes(route)?B.tower.week(s,Math.ceil(s.time)+B.plans[draft.i??0][3]):'',c===3?B.exchange.stamp(s):'',c<=1?H.stamp(s):null,route==='room'&&nights(roomById())>=40,d?.innStart!=null&&['room','theme','history','pricing','changeMode','hotel','setup','fit','main'].includes(route)?L.clock(s,c).m:B.month(s),['deal','sell','buyers','remodel'].includes(route)?d?.deals.map(a=>Math.floor((s.time-a.at+.000001)/30)).join(','):'',E.maxType(s,c),E.count(s,c),B.level(s,c),d?.jobs.length,
   d?.project&&s.time>=d.project.end,d?.referral>s.time,s.offices.length,s.offices[c].h.map(h=>h?.lv)].join('/')
 }
 function show(title,body,foot='',stay=false){
  const el=$('dialog').querySelector('.content'),top=stay&&el?el.scrollTop:0;
  const expanded=stay&&el&&$('dialog').dataset.scene===route?[...el.querySelectorAll('details[open] summary')].map(el=>el.textContent):[];
  rev=revision();
  panel('biz',title,body,(path.length&&!(foot||'').includes('data-act="biz:back"')?back():'')+foot,'biz city'+c);
  const area=$('dialog').querySelector('.content');
  for(const node of area.querySelectorAll('details summary'))if(expanded.includes(node.textContent))node.parentElement.open=true;
  area.scrollTop=top;
  for(const pick of area.querySelectorAll('select[data-pick]')){
   pick.onchange=()=>{draft[pick.dataset.pick]=+pick.value;render(true)}
  }
  $('dialog').dataset.scene=route;
  if(!stay&&!quiet()&&area.animate)area.animate([{transform:'translateY(7px)',opacity:.6},{transform:'none',opacity:1}],{duration:145});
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
  if(key==='shAlbum'&&c===3){jump('shAlbum');return}
  if(key==='letter'&&c===1){jump('letter');return}
  if(key==='locals'&&!c&&r.started){jump(B.rep(s)?'locals':'neighbors');return}
  if(key==='continue'&&r.started){
   if(c===2&&B.orders(s,c).length){root('contracts',{},['main']);return}
   if(c===1){
    const room=d.inns.find(a=>a.on&&!a.decor&&!a.paid&&L.count(a)>=40&&L.rating(s,c,a)>=3);
    if(room){root('room',{id:room.id},['main','hotel']);return}
   }
   follow();return
  }
  if(key==='fit')jump('fit',{t});
  else if(key==='hotel'&&B.available(s,c,1))jump('hotel');
  else if(key==='build'&&B.available(s,c,4))jump('build');
  else render()
 }
 function refresh(){
  if(page()!=='biz')return;
  reset();if(rev!==revision())render(true);else clock()
 }
 function render(stay=false){
  reset();
  if(fifth.view(stay)||river.view(stay))return;
  const views={main,how,hub,letter,locals,tenant,selectHome,offers,fit,community,neighbors,match,leaseReview,recommend,hotel,setup,theme,pricing,room,changeMode,practice,history,
   contracts,allocate,contract,relationships,market,inspect,deal,remodel,buyers,sell,build,funding,blueprint,stock,result};
  views[route](stay)
 }
 function hero(image,name,info,tag=''){
  return '<div class="poster">'+image+'<div>'+tag+'<strong>'+name+'</strong>'+tiny(info)+'</div></div>'
 }
 function root(view,args={},ancestors=[]){
  path=ancestors.map(route=>({route,draft:{}}));route=view;draft=args;render()
 }
 function follow(){
  const m=G.task(s,c);
  if(m.view==='hub'){root('main');return}
  const chain=['main'];
  if(['room','setup'].includes(m.view))chain.push('hotel');
  if(m.view==='deal')chain.push('market');
  root(m.view,m.args,chain)
 }
 function lesson(){
  const [headline,desc,...tasks]=G.lessons[c];
  const image=c===1?building(1,0,2,5):c===4?building(c,10):prop(c,[7,0,6,3,0][c]);
  return hero(image,headline,desc,pill(G.roles[c]))+
   '<div class="road">'+tasks.map(([title,text],i)=>'<div><i>'+(i+1)+'</i><b>'+title+'</b><span>'+text+'</span></div>').join('')+'</div>'+
   brief(G.aims[c],G.rewards[c],'trophy')
 }
 function main(stay){
  if(r.started){hub(stay);return}
  let body=(c===1?sampleLink():'')+lesson()+(c===1?mail(s):'');
  if(c===1||c===2)body+=river.storyLink(s,c)+fifth.storyLink(s,c);
  show(gameName(c)+' · '+B.titles[c],body,mainBtn('start',G.first[c],'第一步 · 免费查看'),stay)
 }
 function how(stay){
  show(gameName(c)+' · 怎么玩',lesson()+(c===1?sampleLink():''),mainBtn('continue','继续经营'),stay)
 }
 const homeLink=()=>act('visit:0:home',row(ico('home',29),'邱姨来信 · 回惠州看房','跨城民宿已解锁，看看旧房能开哪种店。',ico('next',18)),'ticket');
 function hub(stay){
  const lv=B.level(s,c),m=G.task(s,c),done=B.mastered(s,c);
  const award=done?G.rewards[c]:G.aims[c];
  let body=hero(c===1?building(1,0,2,5):c===4?fifth.pic(d.project?.i??d.blocks?.history[0]?.i??0):prop(c,0),m.title,award,pill('Lv.'+lv+' · '+m.hint));
  if(!c&&B.rep(s))body+=localLink();
  if(c===1)body+=mail(s)+(done?homeLink():'');
  if(c===1||c===2)body+=river.storyLink(s,c);
  body+=fifth.storyLink(s,c);
  if(c===4)body+=fifth.links(s,d);
  if(c===3){
   const a=B.exchange.live(s).find(v=>B.exchange.liveQuote(s,v));
   if(a)body+=link('deal:'+a.id,river.scene(a.i,a.style),'收到买家答复',river.status(s,a));
   body+=link('shAlbum',ico('album',27),'滨江手记 · '+r.wins+' 笔盈利翻新','累计 '+money(r.net*B.tradeBase(3))+' / '+money(B.tradeBase(3)))+btn('shTry','免费试卖 · 花店楼上','tool')
  }
  if(!done)body+=track(m.n,m.total);
  if((!done||c===3&&m.view==='deal')&&m.view!==G.views[c])body+=btn('continue',ico('key',22)+'继续 · '+m.title,'green');
  body+=duo(btn('how',ico('album',24)+'怎么玩','ticket'),btn('fit:'+B.types(s,c)[0],ico('hammer',22)+'配套装修','ticket'));
  if(lv>=3)body+=link('community',ico('city',31),d.route<0?'选一条共建路线':B.routes[c][d.route][0],d.route<0?'本轮只能选一次':B.routes[c][d.route][1]);
  if(c===0&&B.rep(s))body+=link('service:0',ico('gift',32),'熟人带看','优质起 · 口碑 '+B.rep(s));
  if(s.business.book.some((_,k)=>k!==c&&B.mastered(s,k))){
   body+=label('跨城经营')+grid(B.titles.map((title,k)=>k!==c&&B.available(s,c,k)?
    btn('service:'+k,ico(icons[k],25)+(k===0?'熟人带看':title),'ticket'):'').join(''))
  }
  if(s.business.book[0].wishes){
   body+=label('街坊赠礼 · 选一件随身带')+grid(B.gear.map(([k,v],i)=>B.entry(s,0).wishes&(1<<i)?
    btn('gear:'+i,k+tiny(v)+(s.business.gear===i?pill('佩戴中'):''),'ticket gear '+(s.business.gear===i?'pick':'')):'').join(''))
  }
  const go=['去见街坊',d.inns.length?'管理民宿':'开第一家店','查看企业订单','进入房产市场',d.project?(s.time>=d.project.end?'核对交楼':'查看工地'):'去开发楼盘'][c];
  show(gameName(c)+' · '+B.titles[c],body,mainBtn('native',go),stay)
 }
 // Completed actions stay on screen until the player chooses where to go next.
 function receipt(image,title,detail,rows,next,cta,badge=''){
  root('result',{image,title,detail,rows,next,cta,badge})
 }
 function result(stay){
  const {image,title,detail,rows,next,cta,badge}=draft;
  const body=hero(image,title,detail,pill(ico('check',16)+' 已完成'))+
    '<div class="bill">'+rows.map(([a,b])=>stat(a,b)).join('')+'</div>'+
    (badge?brief(badge,G.rewards[c],'trophy'):'')+tip(next[0])+
    (c===0&&next[1]==='service:0'?localLink():'')+(c===0&&next[1]==='locals'?goBackToCity():'');
  show(gameName(c)+' · 经营成果',body+(c===2?river.storyLink(s,c)+fifth.storyLink(s,c):''),btn('main','经营主页','plain')+mainBtn(next[1],cta),stay)
 }
 function community(stay){
  const project=d.plan?.i??0;
  const example=i=>c===4?stat(B.plans[project][0]+' · 独资 / 合伙',[0,1].map(m=>price(B.proposal(s,4,project,m,i).cost)).join(' / ')):'';
  const body=B.routes[c].map(([k,v],i)=>box(row(ico(i?'talents':'city',34),k,v,d.route===-1?pay('route:'+i,'建设',B.base(c)*3):pill(i===d.route?'已建成':'未选',i===d.route))+example(i))).join('');
  show('街区共建',body+tiny('这轮二选一，传承后可重新规划。'),'',stay)
 }
 function fit(stay){
  const {target}=draft,types=B.types(s,c);
  if(!types.length){previous();return}
  if(!types.includes(draft.t))draft.t=types[0];
  const t=draft.t,values=B.specs(s,c,t,draft.gear);
  const items=target||B.axes.map((_,i)=>[i,100]);
  let body=(target?brief(getUnit(t),'本城 '+B.stock(s,c,t)+' 套同型房一起改善。已签租期不变。','hammer'):select('房型','t',types.map(k=>[k,getUnit(k)]),t))+
   '<div class="radarPair">'+prop(c,t)+radar(s,c,t,items.map(([i])=>i),values)+'</div>';
  if(!target)body+=tiny('只改本城同一房型。每次提高 '+B.fitStep(c)+' 点，最高 100。');
  body+=items.map(([i,limit])=>{
   const v=values[i],pass=v>=limit;
   const status=pass?'已达到要求':target?'还差 '+(limit-v)+' 点':'可升至 '+Math.min(100,v+B.fitStep(c));
   return box(row('',B.axes[i]+' '+v+' / '+limit,status,pass?ico('check',28):
    pay('improve:'+i,B.upgrades[i],B.fitCost(s,c,t,i),'升至 '+Math.min(100,v+B.fitStep(c)))))
  }).join('');
  const met=target&&items.every(([i,limit])=>values[i]>=limit);
  show('配套装修',body,met?mainBtn('back','达标，继续'):'',stay)
 }
 function targets(req){return [[req[2],req[3]],[req[4],req[5]]]}
 function checks(t,pairs,v=B.specs(s,c,t)){
  return duo(...pairs.map(([k,n])=>pill(B.axes[k]+' '+v[k]+' / '+n+' · '+(v[k]>=n?'达标':'差 '+(n-v[k])),v[k]>=n)))
 }
 function shortfall(t,pairs){
  const v=B.specs(s,c,t);
  return pairs.filter(([k,n])=>v[k]<n).map(([k,n])=>B.axes[k]+'差 '+(n-v[k])).join(' · ')
 }
 // Huizhou's contacts are permanent. Their tenants and offers last one round.
 const renewal=['到期腾房','再续一次','持续稳租'];
 const activeLocals=()=>H.data(s)?.lines.filter(l=>l?.active)||[];
 const goBackToCity=()=>s.offices[1]?act('visit:1:return','回成都继续经营','tool'):'';
 function mail(state){
  const who=H.names.find((_,i)=>H.ready(state,i));
  const status=who?who+'介绍了新租客':B.rep(state)?'看看惠州的租约簿':'陈棠想在水东街安家';
  return btn('letter',row(ico('key',26),'水东街来信',status,ico('next',17)),'ticket postmark')
 }
 function letter(stay){
  const t=B.types(s,0).filter(t=>B.spare(s,0,t)>0),who=H.names.findIndex((_,i)=>H.ready(s,i));
  const line=H.line(s,who),group=who>=0&&H.group(s,who);
  const name=who>=0?H.names[who]:B.rep(s)?'水东街':'陈棠';
  let text='白天我想睡个安稳觉。水东街有安静、安全的房子吗？';
  if(B.rep(s))text=who<0?'街坊们都有人接待了，看看哪一套房最早能腾出来。':
   group[0]+'想找房。有人愿意签半年，也有人能多出点钱，但只住 '+group[3]+' 个月。';
  let body=hero(art(Math.max(0,who)+1,0,'a'),name+'的来信',text,pill('惠州 · 水东街'));
  if(line?.last)body+=stat('上期实际增收',signed(line.last.earned));
  const live=activeLocals();
  if(live.length)body+=stat('在租 '+live.length+' 套 · 最近到期',until(Math.min(...live.map(l=>l.active.end)))+' 后');
  if(H.data(s)?.coupon)body+=stat('当前带看可抵',cash(B.referral(s,0).credit));
  if(!t.length)body+=tip('暂时没有可用房，先看占用情况，或回惠州找房。');
  else if(who>=0){
   const offers=t.map(k=>({k,q:H.quote(s,who,k)})).sort((a,b)=>b.q.net-a.q.net);
   const {q,k}=offers[0];
   body+=brief(B.homeName(0,k),q.match?'六个月预计多收 '+cash(q.net)+'，签约前可以再换房。':'还需配套 '+price(q.fit)+'，回惠州看看别的房。')
  }
  body+=tiny('来信一直保留。两地照常收租，切换城市不会自动签约。');
  show('水东街来信',body,act('visit:0:locals',B.rep(s)?'回惠州看租约':'回惠州配房','gold'),stay)
 }
 function localLink(){
  const available=H.names.filter((_,i)=>H.ready(s,i)).length;
  const inUse=activeLocals(),next=Math.min(...inUse.map(l=>l.active.end));
  const detail=available?available+' 封介绍信 · 选房比价':inUse.length?until(next)+' 后有合同到期':'下批租客正在安排';
  return link('locals',ico('key',29),'街坊介绍 · 租约簿',detail,'postmark')
 }
 function locals(stay){
  const b=H.data(s),used=activeLocals(),types=B.types(s,0);
  const extra=used.reduce((n,l)=>n+H.gain(s,l.active),0);
  const free=types.reduce((n,t)=>n+B.spare(s,0,t),0);
  let body=feature('介绍租约 · '+used.length+' 份',delta(extra),'可改用途',free+' 套',extra<0);
  if(used.length)body+=stat('最近一份租约到期',until(Math.min(...used.map(l=>l.active.end)))+' 后');
  if(b?.coupon)body+=link('service:0',ico('gift',28),'买房可抵 '+cash(B.referral(s,0).credit),'券上限 '+cash(b.coupon)+' · 仅惠州熟人带看');
  for(let i=0;i<3;i++)if(H.available(s,i)){
   const l=H.line(s,i),a=l?.active,g=H.group(s,i),ok=H.ready(s,i);
   const sub=a?getUnit(a.t)+' · '+until(a.end)+' 后到期<br>'+H.labels[a.kind]+' · '+renewal[l.auto]:
    (ok?g[0]+' · '+B.axes[g[1]]+' '+g[2]+' 可延长品质租期':until(l.ready)+' 后介绍'+g[0])+
    (l?.last?'<br>上期 '+signed(l.last.earned)+(l.last.stopped?' · 续签条件不足':''):'');
   body+=link(ok?'selectHome:'+i:'tenant:'+i,art(i+1,0,'a'),H.names[i]+(a?' · 在租':ok?' · 新来信':' · 已腾房'),sub,ok?'postmark':'')
  }
  if(!free)body+=brief('暂时没有空房','固定街坊 '+d.leases.length+' 套，介绍租约 '+used.length+' 套，民宿 '+d.inns.filter(a=>a.on).length+' 套，企业 '+d.jobs.reduce((n,j)=>n+E.sum(j.units),0)+' 套。');
  if(b?.closed)body+=stat('本轮已履约 '+b.closed+' 份 · 累计增收',signed(b.total));
  if(!B.mastered(s,0))body+=btn('native','帮更多街坊安家','tool');
  if(r.notes)body+=label('水东街手记')+['熟人引路 · 买房用上了抵扣券','住得满意 · 品质长约已履行','旧房新用 · 腾出房接了新生意'].map((t,i)=>r.notes&(1<<i)?tiny('✓ '+t):'').join('');
  body+=tiny('每月 10 秒。每位街坊每 6 个月介绍一批，房子可以提前到期。')+goBackToCity();
  show('水东街 · 租约簿',body,free?btn('service:0','熟人带看 · 买房','green'):btn('more','去找房','gold'),stay)
 }
 function tenant(stay){
  const i=draft.i,l=H.line(s,i),a=l?.active,g=H.group(s,i);
  if(!l){root('locals',{},['main']);return}
  let body=hero(art(i+1,0,'a'),H.names[i]+'介绍的租客',a?getUnit(a.t)+' · '+H.tenants[i][a.kind]+' · '+H.labels[a.kind]:'房源已释放',pill(a?'履约中':'已到期'));
  if(a){
   body+=stat('约定 '+a.months+' 个月',until(a.end)+' 后到期')+
    stat('锁定月溢价',signed(a.rate*H.premiums[a.kind]*10))+
    stat('预计到期增收',signed(a.earned+(a.end-s.time)*H.gain(s,a)))+
    tiny('溢价已逐秒计入钱包。到期前不能换用途。'+(a.gear>=0?B.gear[a.gear][0]+'的介绍名额已用。':''));
   if(a.kind===0)body+=tip('住满 6 个月发购房券，最多抵 '+cash(H.limit(a.rate))+'。');
   if(a.kind===1){
    const can=B.meets(B.specs(s,0,a.t,-1),B.wishes[i]);
    body+=label('到期怎么安排？')+renewal.map((name,k)=>choice('renew:'+k,l.auto===k,'',name,
     ['还房，恢复普通长租','再签 6 个月，之后腾房','每 6 个月续签，关闭后本期住满才腾房'][k],'',k>0&&!can)).join('')+
     tiny(can?'只用原房型，按到期时的基础租金续签。不会自动花钱或用券。':'续签不借礼物，请先补齐房型配套。')
   }
  }
  if(l.last)body+=stat('上份合同 · '+l.last.months+' 个月',signed(l.last.earned));
  body+=brief('下一批 · '+g[0],B.axes[g[1]]+'达到 '+g[2]+'，品质价可从 '+g[3]+' 个月签至 '+(g[3]+2)+' 个月。');
  show('租约详情',body,H.ready(s,i)?mainBtn('selectHome:'+i,'选房比价'):btn('locals','回租约簿','green'),stay)
 }
 function selectHome(stay){
  const i=draft.i;if(!H.ready(s,i)){root('locals',{},['main']);return}
  const g=H.group(s,i),homes=B.types(s,0).map(t=>({t,q:H.quote(s,i,t,draft.borrow)})).filter(x=>x.q);
  if(!homes.length){show('需要一套可用房',tip('房子都占用了。可等合同到期，或先去找房。')+btn('locals','查看占用'),btn('more','去找房','gold'),stay);return}
  homes.sort((a,b)=>draft.sort===1?a.q.rows[2].months-b.q.rows[2].months||b.q.net-a.q.net:draft.sort===2?a.q.fit-b.q.fit||b.q.net-a.q.net:b.q.net-a.q.net);
  if(!homes.some(o=>o.t===draft.t))draft.t=homes[0].t;
  const t=draft.t,q=homes.find(x=>x.t===t).q;
  let body=brief(H.names[i]+'介绍 · '+g[0],'两项达标就能签，'+B.axes[g[1]]+'到 '+g[2]+' 可让品质价多签两个月。')+
   select('排序','sort',[[0,'首期增收高'],[1,'品质价腾房早'],[2,'补齐花费少']],draft.sort||0)+
   homes.map(({t:k,q:v})=>choice('pick:'+k,k===t,prop(c,k),getUnit(k),B.spare(s,0,k)+' / '+B.stock(s,0,k)+' 套可用 · '+cash(v.base)+'/月<br>'+
    (v.match?'品质可签 '+v.rows[2].months+' 个月':'补配套 '+price(v.fit)),'<div class="rightNote">'+tiny('首期最多')+'<b>'+signed(v.net)+'</b></div>')).join('')+
   checks(t,q.targets,q.attrs)+tiny('按 6 个月现金增量排序时，已扣必需配套费，不含未使用的券。');
  if(s.business.gear>=0){
   const gift=B.gear[s.business.gear][0];
   body+=draft.borrow!==false&&q.usedGear<0?tiny(gift+'已借给其他介绍租客，当前只看房型常驻属性。'):
    btn('borrow',draft.borrow===false?'试用'+gift:'不借'+gift+'，只看常驻属性','tool')
  }
  if(!q.match)body+=btn('more','先继续普通长租');
  show('给'+g[0]+'选房',body,q.match?mainBtn('offers','比较三份租约',getUnit(t)):mainBtn('localFit:0','补齐配套',price(q.fit)),stay)
 }
 function compareInn(t,q){
  if(!B.available(s,0,1))return '';
  const theme=matches(t)[0].theme,model={t,theme,price:3},period=L.clock(s,0).period;
  const estimate=(a,fee)=>L.forecast(s,0,a,period,q.base,fee).six;
  let body=label('如果拿来开民宿')+stat('新开'+B.themes[theme][0],signed(estimate(model,L.cost(s,0,t))))+
   tiny('同样看未来 6 个月。按当前星级自动定价，已扣开业费。');
  const old=d.inns.filter(a=>!a.on&&a.t===t);
  for(const a of old)body+=link('room:'+a.id,ico('home',25),'恢复 '+a.id+' 号店',signed(estimate(a,0))+' · 沿用原排价，免开业费');
  return body+btn('setup:'+t,'看开店方案','tool')
 }
 function offers(stay){
  const {i,t,borrow}=draft,q=H.quote(s,i,t,borrow);
  if(!q?.match){previous();return}
  const g=H.group(s,i),rec=B.referral(s,0),credit=H.credit(q.cap,rec.price);
  const last=H.line(s,i)?.last;
  if(!q.rows[draft.kind]?.ok)draft.kind=q.rows[last?.kind]?.ok?last.kind:q.best;
  const row=q.rows[draft.kind];
  let body=hero(prop(c,t),getUnit(t)+' · '+g[0],'普通长租半年 '+cash(6*q.base),pill(H.names[i]+'介绍'))+
   label('半年多收多少？ · 半年为 60 秒')+
   '<div class="tenders">'+q.rows.map((o,k)=>{
    const sub=k===0?o.ok?'到期发券 · 现价可抵 '+cash(credit):'抵扣券名额已占用':
     k===1?'可选续签'+(q.best===1?' · 半年租金最高':''):
     (o.months<6?'提前 '+(6-o.months)*10+' 秒腾房':'住满半年')+(q.best===2?' · 租金最高':'');
    return act('biz:kind:'+k,'<span><b>'+H.tenants[i][k]+' · '+H.labels[k]+'</b>'+tiny('占用 '+o.months*10+' 秒')+tiny(sub)+'</span><span>'+tiny('半年多收')+'<strong>'+signed(o.money)+'</strong></span>'+ico(draft.kind===k?'check':'next',18),'ticket'+(draft.kind===k?' chosen':''),!o.ok,'aria-pressed="'+(draft.kind===k)+'"')
   }).join('')+'</div>'+
   '<details class="propertyExtra"><summary>每秒增收与租期换算</summary>'+
   stat('原长租 · 每月',cash(q.base))+q.rows.map((o,k)=>stat(H.tenants[i][k]+' · '+o.months+' 个月',delta(o.gain))).join('')+
   tiny('每月 10 秒。短租到期后恢复长租，其余时间按长租计。'+(d.route===0?'已扣除放弃的夜市加成。':'')+(q.plus?'加分达标，品质价多签两个月。':''))+'</details>';
  if(row.kind===0)body+=tip('抵扣券只用于惠州熟人带看。'+(rec.wait?'下次带看还有 '+rec.wait+' 秒。':'')+'抵扣上限 '+cash(q.cap)+'，最多抵应付价的 8%，不折现。'+(row.money+credit>q.rows[q.best].money?'按当前推荐价，用券后预计比只收租多省 '+cash(row.money+credit-q.rows[q.best].money)+'。':'只看本期总收益，建议选'+H.labels[q.best]+'。'));
  if(row.gift>=0)body+=tiny('本期借用'+B.gear[row.gift][0]+'，到期前不能再给其他介绍租约用。');
  if(!q.plus)body+='<details class="propertyExtra"><summary>改造费用与回本</summary>'+box(label(B.axes[q.axis]+q.attrs[q.axis]+' → '+q.need+' · 多签 2 个月')+
   stat('改造费 '+price(q.full),'扣费后 '+signed(q.improved))+
   tiny('和直接签'+H.labels[q.best]+'相比，首期'+(q.improved>q.net?'多赚 ':'少留 ')+cash(q.improved-q.net)+'。'+
    (q.improved<q.net&&q.improved+q.full>q.net?'同样条件需 '+Math.ceil(q.full/(q.improved+q.full-q.net))+' 次才回本，下批需求会变。':''))+
   btn('localFit:1','查看'+B.upgrades[q.axis]+'改造','tool'))+'</details>';
  body+=compareInn(t,q)+btn('map','暂不签约，继续普通长租','plain');
  show('给谁留这套房？',body,mainBtn('rentTo','签给'+H.tenants[i][row.kind]+' · 半年 '+signed(row.money),'占用 '+row.months*10+' 秒 · 到期前不能换用途'),stay)
 }
 function neighbors(stay){
  const rows=B.wishes.map(([k,story,x,a,y,b],i)=>{
   const done=r.wishes&(1<<i);
   return link('match:'+i,art(i+1,0,'a'),k,done?'已安家 · 查看回报':B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b,done?'done':'')
  }).join('');
  const count=B.wishes.filter((_,i)=>r.wishes&(1<<i)).length;
  show('先帮谁找家？',current(0,0,brief('已安家 '+count+' / 3 人','每人需要一套房。选一位街坊，看看有哪些房合适。','key')+(count?localLink():'')+rows),
    B.rep(s)?btn('service:0','看熟人推荐的房','green'):'',stay)
 }
 function match(stay){
  const i=draft.i,w=B.wishes[i],[name,story,x,a,y,b,reward]=w;
  const done=r.wishes&(1<<i),l=d.leases.find(a=>a.i===i);
  let body=hero(art(i+1,0,'a'),name,story,pill(reward));
  if(done){show('街坊心愿',body+stat('已安家',l?getUnit(l.t):'保留口碑'),'',stay);return}
  const free=B.types(s,c).filter(t=>B.spare(s,c,t)>0);
  if(!free.length){show('先补一套房',body+tip('现有房源都占用了，找一套新房再回来。'),btn('more','去找房','green'),stay);return}
  const pairs=targets(w),gap=k=>shortfall(k,pairs);
  free.sort((a,b)=>Number(!!gap(a))-Number(!!gap(b)));
  if(!free.includes(draft.t))draft.t=free[0];
  const t=draft.t;
  body+=checks(t,pairs)+free.map(k=>choice('pick:'+k,t===k,prop(c,k),getUnit(k),gap(k)||'符合心愿 · 可签约',tiny('可用 '+B.spare(s,c,k)+' 套'))).join('');
  show('给'+name.split(' · ')[1]+'选房',current(0,1,body),gap(t)?mainBtn('fit:'+t,'补齐配套',gap(t)):mainBtn('leaseReview','看签约收益'),stay)
 }
 function leaseReview(stay){
  const {i,t}=draft,w=B.wishes[i],base=B.rental(s,c,t),after=base*(i?1.35:1.55);
  const body=hero(prop(c,t),getUnit(t),w[0],pill('本轮留给'+w[0].split(' · ')[1]+' · 1 套'))+
   feature('原长租',per(rent(t)),'签约后租金',per(after))+
   stat('街坊回礼',B.gear[i].join(' · '))+tip('签约后这套房会一直留给这位街坊，本轮不能再改成民宿或给企业。','key');
  show('确认租给谁',current(0,2,body),mainBtn('lease','签给'+w[0].split(' · ')[1],'每秒多 '+cash(after-rent(t))),stay)
 }
 function recommend(stay){
  const a=B.referral(s,c);
  if(!a){previous();return}
  let body=hero(prop(c,a.t),a.studio?'许禾的画室':B.homeName(c,a.t),'优质起 · 同档 '+E.label(c,a.t),pill('低于市价 '+a.cut+'%'));
  body+=stat('市场价',price(E.price(s,c,a.t)))+stat('熟人价',price(a.price));
  if(!a.wait)body+=a.tried?stat('议价',d.discount?'多省 10%':'房东没同意'):btn('haggle','再砍 10% · 成功率 '+a.chance+'%','tool');
  if(a.credit){
   body+=stat('购房券 · 仅限本轮','可抵 '+cash(a.credit))+
    btn('coupon',draft.coupon?'已选抵扣 · 点此保留券':'这次使用抵扣券',draft.coupon?'green':'plain');
   if(draft.coupon)body+=stat('券后实付',price(a.price-a.credit))
  }
  show('熟人带看',body,a.wait?btn('',until(d.referral)+' 后再来','plain',true):pay('refer',draft.coupon&&a.credit?'用券拿下':'拿下',a.price-(draft.coupon?a.credit:0)),stay)
 }
 function season(){
  if(d.innStart==null)return tip('首店从平季起步。每月 10 秒，两个月换季。','clock');
  const n=L.clock(s,c);
  return '<div class="ribbon '+(n.season===2?'hot':'')+'">'+ico(n.season===2?'spark':'clock',20)+L.seasons[n.season]+' · 第 '+(n.m%2+1)+' 月<b>'+until(n.next)+' 后到'+L.seasons[L.cycle[(n.period+1)%4]]+'</b></div>'
 }
 const sampleLink=()=>link('practice',ico('key',30),'邱姨 · 茶铺楼上的第一单','帮乐队挑隔音、定房价 · 免费试营业');
 function rates(q,picked,action,base){
  if(base!=null)return '<div class="tariffs compareRates">'+q.options.map((o,i)=>act('biz:'+action+':'+i,
   '<b>'+B.prices[i]+'</b>'+tiny('比长租')+'<b>'+(o.loss?'预计亏损':delta(o.net/10-base))+'</b>'+ico(o.loss?'lock':i===picked?'check':'next',17),
   'ticket'+(i===picked?' chosen':''),o.loss,'aria-pressed="'+(i===picked)+'"')).join('')+'</div>';
  return '<div class="tariffs">'+q.options.map((o,i)=>act('biz:'+action+':'+i,
   '<span><b>'+B.prices[i]+'</b>'+tiny('¥'+tick(o.nightly)+'/晚')+'</span><span>'+o.nights+' 晚'+tiny('每月入住')+'</span><span><b>'+(o.loss?'亏损':cash(o.net))+'</b>'+tiny('月净租')+'</span>',
   'ticket'+(i===picked?' chosen':''),o.loss,'aria-pressed="'+(i===picked)+'"')).join('')+'</div>'
 }
 function practice(stay){
  const step=draft.stage||0,q=L.quote(1200,3,step===2?0:1,false,step===2?-1:5);
  let body=hero(building(1,0,5,step||draft.fit===5?3:2),'茶铺楼上 · 静音录音房',
   step===2?'乐队走了，淡季来了。还卖原来的价吗？':'阿川带乐队来录音，想在玉林路找间安静的房。',pill('试营业 · '+(step+1)+'/3')),foot='';
  if(step===0){
   body+=brief('邱姨说，楼下茶客摆龙门阵，楼上听得清','乐队要静谧 73、舒适 60。房间现在静谧 56、舒适 62。')+
    duo(choice('sampleFit:1',draft.fit===1,'','换床品','舒适 +17'),choice('sampleFit:5',draft.fit===5,'','装隔音窗','静谧 +17'));
   if(draft.fit!=null)body+=tip(draft.fit===5?'静谧 73，舒适 62。两项都达标，三星开业！':'床更软了，楼下的声音还是听得见。试试隔音窗。');
   if(draft.fit===5)foot=mainBtn('practice:1','帮邱姨定价')
  }else{
   const i=draft.pick;
   body+=tip(step===1?'平季录音周，精品价多订 3 晚。选一档看看能赚多少。':'淡季没有包场。长租每月能收 ¥1200。')+rates(q,i,'samplePrice');
   if(i!=null){
    const o=q.options[i];
    body+=stat('流水 '+cash(o.gross),'月净租 '+cash(o.net))+tiny('扣经营费 '+cash(o.fee)+' 和固定成本 ¥2000。')+
     brief(i===q.best?'这一档赚得最多':'换'+B.prices[q.best]+'价可多赚 '+cash(q.options[q.best].net-o.net),
      step===1?'精品价虽然少住几晚，录音周的包场让它赚到 ¥1600。':'亲民价能卖出 23 晚，保住 ¥944。精品价刚好抵成本。');
    foot=step===1?mainBtn('practice:2','换到淡季再试一次'):mainBtn(r.started?'main':'start',r.started?'回经营主页':'挑自己的房')
   }
  }
  show('邱姨的委托',body+tiny('只算样板账，不扣钱、不占房。'),foot,stay)
 }
 const roomById=()=>d.inns.find(a=>a.id===draft.id);
 function hotel(stay){
  let body=season(),good=0;
  if(!d.inns.length)body+=brief('把一套长租房改成民宿','选房、定主题、定价后再付开业费。','home');
  else{
   if(c===1){
    const o=d.offer;
    if(o&&o.period>L.clock(s,c).period)body+=brief(L.offers[o.theme][0],o.id?'已订 '+o.id+' 号店':'下个平季包场，选一家'+B.themes[o.theme][0]+'接单。');
    body+=btn('automatic','自动接单 · '+(d.autoOrder?'开':'关')+tiny('旺季开始时，选增收最多的一家店'),'tool')
   }
   const rows=d.inns.map(a=>{
    const v=L.info(s,c,a);
    if(a.on&&v.stars>=3)good++;
    return link('room:'+a.id,building(c,a.t,a.theme,v.stars),v.name+' · '+a.id+' 号',star(v.stars)+
     (a.on?per(v.profit)+'<br>'+(d.offer?.theme===a.theme&&!d.offer.id?'查看包场单':nextStar(a,v)):'已改回长租'))
   });
   body+=stat(good>=3?'旅游街区已点亮':'三星店点亮街区',good+' / 3 家')+rows.join('')
  }
  const free=B.types(s,c).some(t=>B.spare(s,c,t)>0);
  show('我的民宿',body,free?mainBtn('setup','选房开新店'):btn('more','去找空房','green'),stay)
 }
 const themeReq=i=>L.requirements(s,c,i);
 function matches(t){
  const attrs=B.specs(s,c,t);
  return B.themes.map(([name,,,group],theme)=>{
   const req=themeReq(theme),stars=1+req.filter(([k,n])=>attrs[k]>=n).length;
   return {theme,name,group,stars}
  }).filter(a=>a.theme!==4||c!==1||r.best).sort((a,b)=>b.stars-a.stars)
 }
 function setup(stay){
  const free=B.types(s,c).filter(t=>B.spare(s,c,t)>0);
  if(!free.length){
   show('需要一套可用的房',tip('先去找房，或者等企业订单到期还房。'),btn('more','去找房','gold'),stay);return
  }
  const list=free.map(t=>({t,...matches(t)[0]})).sort((a,b)=>b.stars-a.stars);
  if(!free.includes(draft.t))draft.t=list[0].t;
  const t=draft.t;
  const body=brief('挑一套适合开店的房','按主题匹配度排序。显示按季定价的月均增收，不含包场。','home')+
   list.map(({t:k,theme,name,stars})=>{
    const base=rent(k)*10,v=L.forecast(s,c,{t:k,theme,price:3},0,base,0);
    return choice('pick:'+k,k===t,prop(c,k),getUnit(k),'长租 '+cash(base)+'/月 · '+B.spare(s,c,k)+' 套可用'+tiny('开业 '+price(B.innCost(s,c,k))),
     '<div class="rightNote">'+tiny(name+' · '+stars+' 星')+'<b>'+signed(v.avg)+'/月</b></div>')
   }).join('');
  show('选一套房',current(1,0,body),mainBtn('theme','为这套房选主题',getUnit(t)+' · 开业费 '+price(B.innCost(s,c,t))),stay)
 }
 function theme(stay){
  const t=draft.t,list=matches(t),a=roomById();
  if(draft.theme==null)draft.theme=list[0].theme;
  const i=draft.theme,req=themeReq(i),miss=shortfall(t,req),chosen=list.find(x=>x.theme===i);
  const v=a?{...a,...(a.theme===i?a:a.memory[i]||{nights:0,seasons:0}),theme:i,held:null}:null;
  const stars=a?L.rating(s,c,v):chosen.stars;
  let body=brief(getUnit(t)+' · '+stars+' 星',a?'下季换主题。布置保留，各主题分别累计房晚。':'每满足一项多一颗星。三星起可接包场单。','star')+
   '<div class="radarPair">'+building(c,t,i,stars)+radar(s,c,t,req.map(([k])=>k))+'</div>'+checks(t,req);
  if(miss)body+=btn('fit:'+t,ico('hammer',23)+'先装修 · '+miss,'plain');
  body+='<div class="themeTiles">'+list.map(a=>act('biz:style:'+a.theme,
    '<b>'+a.name+'</b>'+tiny(a.group+' · '+a.stars+' 星')+(a.theme===i?ico('check',18):''),'ticket'+(i===a.theme?' chosen':''),false,'aria-pressed="'+(i===a.theme)+'"')).join('')+'</div>';
  if(c===1)body+=tiny('特色订单 · '+L.offers[i][0]+'，'+B.prices[L.offers[i][1]]+'价多住 '+L.offers[i][2]+' 晚。');
  show('想招待哪种游客？',a?body:current(1,1,body),a?mainBtn('retheme','下季用'+chosen.name,'已有 '+Math.floor(v.nights)+' 晚口碑'):mainBtn('pricing','给'+chosen.name+'定价'),stay)
 }
 const introPrice=()=>!draft.id&&draft.price===4&&draft.intro>=0?draft.intro:null;
 const readPlan=()=>draft.price===4?[draft.p0,draft.p1,draft.p2]:null;
 const planText=p=>p.plan?p.plan.map(i=>B.prices[i]).join(' / '):B.prices[p.price];
 function pricing(stay){
  const a=roomById(),origin=a||draft,n=L.clock(s,c),p=n.period+Number(!!a),phase=L.cycle[p%4];
  if(draft.price==null){
   const plan=a&&L.nextPlan(a);
   draft.price=plan?plan.every(i=>i===plan[0])?plan[0]:4:1;
   [draft.p0,draft.p1,draft.p2]=draft.price===4?plan:[0,1,2]
  }
  const plan=readPlan(),opt={...origin,price:plan?3:draft.price,plan,intro:introPrice()};
  const v=L.info(s,c,opt,phase),base=rent(opt.t),gain=v.profit-base,fee=B.innCost(s,c,opt.t);
  const estimate=L.forecast(s,c,opt,p,base*10,a?0:fee);
  const recovery=estimate.avg>0&&Number.isFinite(estimate.months)?'约 '+estimate.months*10+' 秒回本':'暂不能回本';
  let body=season()+feature('原长租',per(base),L.seasons[phase]+'净租',per(v.profit),gain<0)+
   rates(v,plan?-1:draft.price,'price',base)+duo(btn('price:3','自动择优',draft.price===3?'green':'plain'),btn('price:4','按季排价',plan?'green':'plain'));
  if(plan)body+='<div class="seasonPlan">'+L.seasons.map((k,i)=>select(k,'p'+i,B.prices.map((x,j)=>[j,x]),plan[i])).join('')+'</div>';
  if(!a&&plan&&d.innStart!=null)body+=select('本期余下时间','intro',[[-1,'跟随排价'],...B.prices.map((x,j)=>[j,x])],draft.intro??-1);
  const desired=opt.intro??plan?.[phase]??draft.price;
  body+=tiny((desired!==3&&desired!==v.pick?'原档会亏损，已改用盈利价。':'')+(a?'下季':'本季')+'用'+B.prices[v.pick]+'价。'+(plan?'依次设置淡、平、旺季。':desired===3?'换季自动选净租最高档。':'固定报价，预计亏损时自动换档。'))+
   '<details class="propertyExtra"><summary>每晚价格、入住与经营成本</summary>'+
   v.options.map((o,i)=>stat(B.prices[i]+' · '+cash(o.nightly)+'/晚',o.nights+' 晚/月 · '+(o.loss?'预计亏损':cash(o.net)))).join('')+
   stat('流水 '+cash(v.gross),'经营费 −'+cash(v.fee))+stat('固定成本 −'+cash(v.fixed),'净赚 '+per(v.profit))+
   stat((a?'下':'本')+'期起两季对比长租',signed(estimate.delta))+stat('整轮月均增收',signed(estimate.avg))+
   tiny('每月 10 秒，房费已扣 20% 经营费和固定成本。按现有星级估算，保留房屋品质加成，忽略未来包场。开业费按整轮平均增收估算回本时间。')+'</details>';
  if(estimate.avg<=0)body+=tip('按当前方案不如长租。可先补配套，或换成自动定价。');

  if(a&&plan){
   const count=L.bulk(s,c,plan);
   if(count>1)body+=btn('bulk','下季应用到本城 '+count+' 家店'+tiny('跳过已接单或准备转长租的店'),'tool')
  }
  const sub=(a?'下季':'本季')+' '+delta(gain)+(a?'':' · '+recovery);
  show(a?'下季调价 · '+L.seasons[phase]:'定好价，再开门',a?body:current(1,2,body),
   a?mainBtn('reprice','确认调价',sub):pay('inn','开业',fee,sub),stay)
 }
 const nights=L.count;
 function nextStar(a,v){
  if(a.closing)return '季末恢复长租，期间可撤销。';
  if(a.held&&v.stars<L.rating(s,c,{...a,held:null}))return '配套已完成，次月生效。';
  if(v.stars<3)return shortfall(a.t,themeReq(a.theme))+'，补齐升三星。';
  if(a.paid)return '已付款，下个月完成布置。';
  if(v.stars===3&&a.decor)return '新主题住满 40 晚，次月沿用原布置。';
  if(!a.decor)return nights(a)>=40?'已住满 40 晚，可做特色布置。':'再住 '+(40-nights(a))+' 晚可布置升四星。';
  if(v.stars===5)return '五星招牌已点亮。';
  if(nights(a)>=140&&a.seasons===3)return '本月结束时自动升五星。';
  if(nights(a)<140)return '距五星还差 '+(140-nights(a))+' 晚。';
  return '保持整季营业，还缺'+(!(a.seasons&1)?'旺季':'')+(!(a.seasons&2)?'淡季':'')+'。'
 }
 function booking(a,n){
  const o=d.offer;
  if(!o||o.theme!==a.theme)return '';
  const [name,k,extra]=L.offers[a.theme];
  if(o.id===a.id)return brief(name,(o.period>n.period?'下季已订':'履约中')+' · '+B.prices[k]+'价每月多住 '+extra+' 晚。');
  const q=L.bid(s,c,a.id);if(!q)return '';
  const diff=(q.booked.nights-q.orig.nights)*2,goal=a.decor?140:40;
  const before=a.nights+(a.partial||0)+L.info(s,c,a).nights*(n.next-s.time)/10;
  const left=Math.max(0,goal-Math.floor(before+q.booked.nights*2+1e-7));
  return box(label('下个平季 · '+name)+stat('两个月增收',signed(q.gain))+
   tiny('包场 '+q.booked.nights*2+' 晚，比原计划'+(diff<0?'少':'多')+Math.abs(diff)+' 晚。按当前星级，期末'+(left?'距 '+goal+' 晚还差 '+left+' 晚':'可达 '+goal+' 晚')+'。确认后锁价，每轮限一家。')+
   btn('book','接单 · '+B.prices[k]+'价','green booking'))
 }
 function room(stay){
  const a=roomById();if(!a){previous();return}
  const v=L.info(s,c,a),req=themeReq(a.theme),n=L.clock(s,c),locked=d.offer?.id===a.id&&d.offer.period>n.period;
  let body=hero(building(c,a.t,a.theme,v.stars),v.name,getUnit(a.t)+' · '+(a.on?'营业中':'长租中'),star(v.stars));
  if(!a.on){
   const free=B.spare(s,c,a.t)>0;
   show('民宿 · '+a.id+' 号',body+tip(free?'重新启用一套同类房。保留口碑和布置，不再收开业费。':'同类房源都被占用了，需要先补房。')+btn('history','经营手记'),
    free?mainBtn('toggle','恢复民宿',delta(v.profit-rent(a.t))):btn('more','去找房','gold'),stay);return
  }
  body+=season()+feature(B.prices[v.pick]+'价 · 每月入住',v.nights+' 晚','比长租',delta(v.profit-rent(a.t)),v.profit<rent(a.t))+
   booking(a,n)+brief('月净租 '+cash(v.net)+' · '+per(v.profit),nextStar(a,v),v.stars===5?'trophy':'star');
  if(v.stars<3)body+=checks(a.t,req);
  body+=stat('已接待 '+nights(a)+' 晚','旺季 '+(a.seasons&1?'✓':'待完成')+' · 淡季 '+(a.seasons&2?'✓':'待完成'))+track(Math.min(nights(a),140),140)+
   tiny('每 10 秒结算一个月。五星需四星布置、140 晚和完整的旺季、淡季各一期。')+
   duo(btn('adjust','调价 · '+(a.plan?'分季':B.prices[a.price]),'plain',locked||a.closing),btn('history','经营手记','plain'))+
   duo(btn('switchTheme','换主题','plain',locked||a.closing),a.closing?btn('toggle','撤销转租'):btn('changeMode','改回长租'));
  if(a.pending)body+=tiny('下季起 · '+planText(a.pending));
  if(a.change!=null)body+=tiny('下季改为'+B.themes[a.change][0]);
  if(c===1&&B.mastered(s,1))body+=homeLink();
  let action=btn('map','去街上看我的店','green');
  if(!a.closing&&v.stars<3)action=mainBtn('fit:'+a.t,'补齐主题配套');
  if(!a.closing&&v.stars===3&&!a.paid&&!a.decor){
   if(nights(a)>=40){
    const up=L.info(s,c,{...a,nights:Math.max(40,a.nights),held:null,decor:true});
    action=pay('decor','四星布置',a.fee,'次月生效 · 同季 '+delta(up.profit-v.profit))
   }else body+=tiny('四星布置费已锁定 '+price(a.fee)+'，需要手动确认。')
  }
  show('民宿 · '+a.id+' 号',body,action,stay)
 }
 function history(stay){
  const a=roomById();
  const body=a.history.map(h=>box(label('第 '+(h.period+1)+' 期 · '+L.seasons[L.cycle[h.period%4]]+' · '+B.themes[h.theme][0])+
   stat('入住 '+(+h.nights.toFixed(1))+' 晚','流水 '+cash(h.gross))+
   stat('经营费 −'+cash(h.gross*.2),'固定 −'+cash(h.fixed))+
   stat('月均净租 '+cash(h.net/h.months),'实收 '+cash(h.net))+
   stat('同期长租 '+cash(h.base),'差额 '+signed(h.net-h.base))+
   tiny(h.net<h.base?'同期长租更划算，试试按季调价。':'房费已逐秒入账。'))).join('');
  show('经营手记 · 近四期',(body||tip('本季结束后出第一份账单。'+until(L.clock(s,c).next)+' 后换季。','clock'))+(c===1?fifth.storyLink(s,c):''),'',stay)
 }
 function changeMode(stay){
  const a=roomById(),v=L.info(s,c,a);
  if(!a.on||a.closing){previous();return}
  show('改回长租？',feature('民宿净收入',per(v.profit),'普通长租',per(rent(a.t)))+
   tip(until(L.clock(s,c).next)+' 后转为长租。保留布置和口碑。'+(d.offer?.id===a.id&&d.offer.period>L.clock(s,c).period?'未履约的包场单将立即取消，无法恢复。':''),'clock'),
   mainBtn('toggle','季末改回长租',delta(rent(a.t)-v.profit)),stay)
 }
 function needs(i){
  const [,,x,a,y,b]=B.clients[i];return B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b
 }
 function contracts(stay){
  const ids=B.orders(s,c);
  const canBid=i=>{const a=B.offer(s,c,i);return E.sum(a.slots)>=a.size};
  ids.sort((a,b)=>Number(canBid(b))-Number(canBid(a)));
  const readyOrder=ids.find(canBid);
  let body=brief('本批订单还剩 '+untilNext(s,30),'先看符合条件的套数，再选一笔订单配房。','clock');
  body+=ids.map(i=>{
   const a=B.offer(s,c,i),n=Math.min(a.size,E.sum(a.slots));
   return link('bid:'+i,art(i+2,0,'a'),a.name+' · '+a.size+' 套',needs(i)+'<br>可用 '+n+' / '+a.size+' 套 · 补贴 +'+a.bonus+'%')
  }).join('');
  if(!ids.length)body+=tip('这一批已处理完。新订单会自动出现。');
  if(d.jobs.length)body+=label('履约中 · 到期自动还房')+d.jobs.map(j=>stat(B.clients[j.i][0]+' · '+E.sum(j.units)+' 套',until(j.end))).join('');
  body+=btn('relationships',ico('agents',24)+'查看合作关系','ticket');
  const action=readyOrder!=null?mainBtn('bid:'+readyOrder,'给'+B.clients[readyOrder][0]+'配房','房源已齐 · 可改选其他订单'):
    ids.length?btn('more','去找更多房','plain'):btn('map','回到街区','green');
  show('选一家企业',current(2,0,body),action,stay)
 }
 function relationships(stay){
  const body=brief('同一家企业多合作几次','完成 2 单成为长期客户，4 单成为战略客户。关系越好，补贴越高。','agents')+
   B.clients.map(([name],i)=>{
    const n=r.relations[i];
    return n?stat(name+' · '+n+' 单',n>=4?'战略客户':n>=2?'长期客户':'普通客户'):''
   }).join('')+stat('已完成的企业类型',r.relations.filter(Boolean).length+' / 3');
  show('合作关系',body,'',stay)
 }
 function expired(stay){
  show('这笔订单已结束',tip('企业已经撤下委托。没有签约或占用房源，已做的配套装修仍然有效。','clock'),mainBtn('service:2','看新一批订单'),stay)
 }
 function allocate(stay){
  const i=draft.i;
  if((draft.batch!=null&&draft.batch!==Math.floor(B.month(s)/3))||!B.orders(s,c).includes(i)){expired(stay);return}
  const a=B.offer(s,c,i),u=draft.units;
  for(let t=0;t<u.length;t++)u[t]=Math.min(u[t],a.slots[t]);
  const n=E.sum(u),possible=E.sum(a.slots);
  let body=brief(a.name+' · 已选 '+n+' / '+a.size+' 套',needs(i)+' · '+untilNext(s,30)+' 后换单','agents')+track(n,a.size);
  if(possible>=a.size)body+=btn('fill','帮我选满 '+a.size+' 套'+tiny('选好后可以调整'),'ticket gear');
  else body+=tip('合格房源还差 '+(a.size-possible)+' 套。可以给现有房子补配套，或先找房。','hammer');
  const sorted=B.types(s,c).sort((a1,a2)=>Number(!!a.slots[a2])-Number(!!a.slots[a1]));
  for(const t of sorted){
   const ok=a.slots[t],free=B.spare(s,c,t);
   body+=box(row(prop(c,t),getUnit(t),ok?'符合 · 可用 '+free+' 套':free?shortfall(t,targets(B.clients[i])):'已占用',ok?amount('unit:'+t,u[t],Math.min(ok,a.size-n+u[t])):
    free?btn('fit:'+t,'补配套'):pill('已占用',false)))
  }
  body+=duo(btn('skip','跳过订单'),btn('more','去找房'));
  show('凑齐一批房',current(2,1,body),btn('contract',(n===a.size?'核对合同':'还差 '+(a.size-n)+' 套')+tiny(untilNext(s,30)+' 后换单'),'gold doIt',n!==a.size),stay)
 }
 function contract(stay){
  const {i,units}=draft;
  if((draft.batch!=null&&draft.batch!==Math.floor(B.month(s)/3))||!B.orders(s,c).includes(i)){expired(stay);return}
  const a=B.offer(s,c,i),increase=E.sum(units.map((v,t)=>v*B.rental(s,c,t)))*(a.bonus-(c===0&&d.route===0?6:0))/100;
  const body=brief(a.name+' · '+a.size+' 套','企业补贴 +'+a.bonus+'% · '+untilNext(s,30)+' 后换单','agents')+
   units.map((n,t)=>n?stat(getUnit(t),n+' 套'):'').join('')+
   feature('合同期 '+a.months+' 个月',span(a.months*10),'每秒增收',signed(increase))+
   tip('签约后这批房暂时不能开民宿或再接单。到期自动恢复长租，合作次数加一。','key');
  show('核对企业合同',current(2,2,body),mainBtn('sign','确认签约 · '+delta(increase),untilNext(s,30)+' 后换单'),stay)
 }
 function tape(){
  const p=B.market(s),[name,news]=B.markets[p];
  const count=Math.min(8,Math.floor(s.time/60)+1);
  const dots=Array.from({length:count},(_,i)=>[6+i*(120/Math.max(1,count-1)),36-(B.markets[(p+9-count+i)%4][2]-.8)*80]);
  const plot='<svg aria-label="近'+count+'期走势" width="114" height="40" viewBox="0 0 132 42"><polyline fill="none" stroke="#2f7759" stroke-width="3" stroke-linejoin="round" points="'+dots.map(d=>d.join(',')).join(' ')+'"/>'+
   dots.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.8" fill="'+(i===count-1?'#ed7153':'#378971')+'"/>').join('')+'</svg>';
  return box(row(plot,name+' · '+Math.round(B.markets[p][2]*100),news+'<br>'+untilNext(s,60)+' 后换期'),'greenery')
 }
 const listingArt=i=>prop(3,[1,3,0,5,7][i]);
 const highlights=['急用钱，低价出售','原木老宅，翻新涨幅大','需先支付整修费','复苏期有规划利好','留意设计师买家'];
 function market(stay){
  let body=tape();
  if(d.receipt)body+=stat('上笔 · '+d.receipt.name,'净利 '+signed(d.receipt.profit));
  if(d.deals.length)body+=label('我的产权房')+d.deals.map(a=>{
   const v=B.valuation(s,c,a);
   return link('deal:'+a.id,listingArt(a.i),B.listings[a.i][0]+' · '+(a.rented?'出租中':a.style<0?'待翻新':'已翻新'),'现在卖出，净利 '+signed(v.profit))
  }).join('');
  body+=label('限时挂牌 · 先看成本再买');
  const list=B.listingsNow(s,c);
  if(!list.length)body+=tip('本期挂牌已售完。下一期会换一批房源。','clock');
  for(const a of list)body+=link('inspect:'+a.i,listingArt(a.i),a.name+' · '+price(a.price+a.repair),highlights[a.i]);
  if(c===3)body+=stat('盈利翻新 '+r.wins+' / 3 笔',money(r.net*B.tradeBase(c))+' / '+money(B.tradeBase(c)));
  show('选一套产权房',current(3,0,body),'',stay)
 }
 function inspect(stay){
  const a=B.listingsNow(s,c).find(q=>q.i===draft.i);
  if(!a){show('挂牌已结束',tip('房源已下架，没有扣款。','clock'),mainBtn('service:3','看新挂牌'),stay);return}
  const v=B.valuation(s,c,{...a,at:s.time,style:-1}),investment=a.price+a.repair;
  const body=hero(listingArt(a.i),a.name,highlights[a.i],pill(B.markets[B.market(s)][0]+' · '+untilNext(s,60)+' 后换期'))+
   stat('买价',price(a.price))+(a.repair?stat('必付整修费',price(a.repair)):'')+
   feature('买入总成本',price(investment),'立刻卖出净利',signed(v.profit),v.profit<0)+
   tip('持有会产生费用。可以翻新后卖给特定买家，也可以出租等涨价。','wealth');
  show('值得买吗？',current(3,0,body),pay('acquire:'+a.i,'买下产权',investment),stay)
 }
 const asset=()=>d.deals.find(a=>a.id===draft.id);
 function deal(stay){
  const a=asset();if(!a){root('market',{},['main']);return}
  const v=B.valuation(s,c,a),name=B.listings[a.i][0];
  let body=hero(listingArt(a.i),name+' · '+(a.rented?'出租中':'持有中'),a.style<0?'还没翻新，可选择一次风格。':'已装好'+B.styles[a.style],pill('已投入 '+price(v.cost)))+
   feature('现在出售到账',cash(v.cash),'扣成本后净利',signed(v.profit),v.profit<0);
  if(a.style<0)body+=tip(B.buyers[v.buyer]+'偏爱'+B.styles[v.buyer]+'。选对风格能提高出价。','hammer');
  else body+=tip('卖出会结束收租。想等行情好转，可以先出租。','rent');
  body+=btn('rent',a.rented?'停止出租 · 每秒少收 '+cash(B.tradeBase(c)/360):'先出租 · '+delta(B.tradeBase(c)/360),'plain');
  if(a.style<0)body+=btn('buyers','跳过装修，直接看报价','plain');
  show('如何经营这套房？',current(3,a.style<0?1:2,body),a.style<0?mainBtn('design','比较翻新方案'):mainBtn('buyers','看买家出价'),stay)
 }
 function remodel(stay){
  const a=asset(),v=B.valuation(s,c,a);
  let body=brief(B.buyers[v.buyer]+'喜欢'+B.styles[v.buyer],'只能翻新一次。下面是按当前报价卖出的预计净利，已扣装修费。','hammer');
  if(draft.style==null)draft.style=v.buyer;
  body+=B.styles.map((name,i)=>{
   const after=B.valuation(s,c,a,i);
   return choice('finish:'+i,i===draft.style,'',name,i===v.buyer?'符合偏好':'普通报价','<b>'+signed(after.profit)+'</b>')
  }).join('')+tape();
  show('选一种翻新风格',current(3,1,body),pay('remodel:'+draft.style,'装修',B.renoCost(c,a.i),B.styles[draft.style]),stay)
 }
 function buyers(stay){
  const a=asset(),v=B.valuation(s,c,a),plain=B.valuation(s,c,a,a.style,true);
  const body=tape()+tip('报价每期变化，普通出售不跟行情走。点一个报价查看费用。','wealth')+
   link('sell:0',ico('star',30),B.buyers[v.buyer]+' · '+cash(v.quote),'喜欢'+B.styles[v.buyer]+' · 净利 '+signed(v.profit))+
   link('sell:1',ico('home',30),'普通出售 · '+cash(plain.quote),'净利 '+signed(plain.profit));
  show('卖给谁？',current(3,2,body),'',stay)
 }
 function sell(stay){
  const a=asset(),v=B.valuation(s,c,a,a.style,draft.mode===1),same=v.cash===draft.cash;
  const body=brief(B.listings[a.i][0]+' · '+(draft.mode?'普通出售':B.buyers[v.buyer]),'净利只算买卖，之前的租金已单独入账。','wealth')+
   stat('买家报价',cash(v.quote))+stat('减持有费和交易费',cash(v.hold)+' + '+cash(v.fee))+
   stat('买入、整修和装修',cash(v.cost))+feature('卖出到账',cash(v.cash),'实际净利',signed(v.profit),v.profit<0)+
   tip(!same?'费用或报价已变化，请重新选买家。':'持有费每 30 秒计基准价的 1%，上限 12%。卖出后不能撤销。','clock');
  show('核对交易',current(3,2,body),same?btn('sold:'+draft.mode,v.profit<0?'确认亏损卖出':'确认出售',v.profit<0?'danger':'gold'):mainBtn('back','重新看报价'),stay)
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
     body+=tip('卖掉的房子立刻回款，留下的自动长租。','key')+
      box(row(ico('wealth',27),'出售 '+n+' 套','共 '+p.share+' 套可分配',amount('sellUnits',n,p.share)))+
      feature('出售 '+n+' 套到账',money(n*p.unit),'留下 '+(p.share-n)+' 套',delta((p.share-n)*B.rental(s,c,p.i+10)))+
      tiny('保留的房产之后还能再卖，或分给已解锁的民宿和企业业务。');
     foot=mainBtn('deliver','确认交楼','卖 '+n+' 套 · 留 '+(p.share-n)+' 套')
    }else{
     body+=feature('退回保证金',cash(p.cost),'另赚管理费',signed(p.refund-p.cost));
     foot=btn('deliver','收回 '+money(p.refund),'gold')
    }
   }else{
    body+=tip('施工自动进行。可以回地图做别的事，进度条走满后点工地交楼。','clock');
    foot=btn('map','回街区看工地','green')
   }
  }else{
   const plans=B.plans.slice(0,c===4?B.level(s,4)+1:5);
   body=brief('这块地用来盖什么？','一次只能盖一个项目。先看总成本，下一步可以找合伙人分摊。','city');
   if(draft.i==null)draft.i=0;
   body+=plans.map(([name,n,,seconds],i)=>choice('plan:'+i,i===draft.i,building(c,i+10),name,n+' 套 · '+span(seconds),'<b>'+price(B.proposal(s,c,i,0).cost)+'</b>')).join('');
   if(c===4&&plans.length<5)body+=tiny('城市升至 '+(B.level(s,4)+1)+' 级可开发'+B.plans[plans.length][0]+'。');
   body=current(4,0,body);
   foot=mainBtn('funding','选择出资方式',B.plans[draft.i][0])
  }
  if(d.stock.some(Boolean))body+=btn('stock','分配已交楼的 '+E.sum(d.stock)+' 套房产','tool');
  show(p?p.end<=s.time?'收楼分配':'施工中':'挑一个开发项目',body,foot,stay)
 }
 function funding(stay){
  const i=draft.i;
  if(draft.mode==null)draft.mode=0;
  let body=brief(B.plans[i][0]+' · 共 '+B.plans[i][1]+' 套','出得少，拿到的房子也少。代建只赚管理费。','wealth');
  body+=B.modes.map((name,k)=>{
   const p=B.proposal(s,c,i,k);
   return choice('mode:'+k,k===draft.mode,'',name,k===2?'交保证金 · 无产权':(k===0?'全额出资':c===4&&d.route===1?'出资 48%':'出资 55%')+' · 拿 '+p.share+' 套','<b>'+price(p.cost)+'</b>')
  }).join('');
  if(c===4)body+=tip('城市目标要独资和合伙都交过楼，还要拥有一座地标。委托代建不计入。','trophy');
  show('谁来出钱？',current(4,1,body),mainBtn('blueprint','查看开工预算'),stay)
 }
 function blueprint(stay){
  const {i,mode}=draft,p=B.proposal(s,c,i,mode);
  const body=hero(building(c,i+10),B.plans[i][0],B.modes[mode]+' · 工期 '+span(p.seconds),pill(p.share+' 套产权'))+
   (mode===2?feature('退还保证金',money(p.cost),'赚管理费',signed(p.refund-p.cost)):
    feature('全卖可回款',cash(p.unit*p.share),'全留可收租',per(p.share*B.rental(s,c,i+10))))+
   stat(mode===2?'保证金':'本次出资',price(p.cost))+
   tip('开工后不能更换方案。'+(mode===2?'交楼后收回保证金和管理费。':'交楼时再选卖几套、留几套。'),'clock');
  show('确认开工',current(4,2,body),pay('develop','开工',p.cost),stay)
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
  if(key==='continue'){follow();return}
  if(key==='back'){previous();return}
  const opening=key==='start'&&route==='main'&&!r.started;
  if(!opening&&((oldRevision&&rev!==oldRevision)||rev!==revision())){
   render(true);toast('进度已更新，请重新确认');return
  }
  if(shown!=null){
   const b=[...$('dialog').querySelectorAll('button')].find(t=>t.dataset.act===cmd);
   if(!b||b.disabled||+b.dataset.cost!==+shown){render(true);toast('报价变了，请确认');return}
  }
  if(key.startsWith('ny')){fifth.handle(key,i,j);return}
  if(key.startsWith('sh')){river.handle(key,i);return}
  if(key==='native'||key==='service'){
   const k=key==='native'?c:i;
   if(!B.available(s,c,k))return;
   const view=k===0&&key==='service'?'recommend':G.views[k];
   if(route==='result'||['allocate','contract','inspect'].includes(route))root(view,{},['main']);
   else if(view==='hotel'&&!d.inns.length&&key==='native')jump('setup');
   else jump(view);
   return
  }
  if(key==='letter'&&c===1){jump('letter');return}
  if(key==='locals'&&!c&&B.rep(s)){root('locals',{},['main']);return}
  if(key==='tenant'||key==='selectHome'){jump(key,{i});return}
  if(key==='offers'){jump('offers',draft);return}
  if(key==='borrow'){draft.borrow=draft.borrow===false;render(true);return}
  if(key==='coupon'){draft.coupon=!draft.coupon;render(true);return}
  if(key==='localFit'){
   const q=H.quote(s,draft.i,draft.t,draft.borrow);if(!q)return;
   jump('fit',{t:draft.t,target:i?q.upgrade:q.targets,gear:q.usedGear});return
  }
  if(key==='practice'){jump('practice',{stage:i||0});return}
  if(key==='history'){jump('history',{id:draft.id});return}
  if(key==='switchTheme'){
   const a=roomById();jump('theme',{id:a.id,t:a.t,theme:a.change??a.theme});return
  }
  if(key==='fit'){
   let target;
   if(route==='match')target=targets(B.wishes[draft.i]);
   if(route==='allocate')target=targets(B.clients[draft.i]);
   if(route==='theme')target=themeReq(draft.theme);
   if(route==='room')target=themeReq(d.inns.find(a=>a.id===draft.id).theme);
   jump('fit',{t:i,target});return
  }
  if(['how','stock','community','relationships'].includes(key)){jump(key);return}
  if(['match','inspect'].includes(key)){jump(key,{i});return}
  if(key==='setup'){jump('setup',{t:i});return}
  if(key==='deal'||key==='room'){jump(key,{id:i});return}
  if(key==='toStock'){root('stock',{},['main','build']);return}
  if(key==='toRoom'){root('room',{id:i},['main','hotel']);return}
  if(key==='toDeal'){root('deal',{id:i},['main','market']);return}
  if(['theme','pricing','leaseReview','funding','blueprint','contract','changeMode','buyers','design','adjust'].includes(key)){
   const view={design:'remodel',adjust:'pricing'}[key]||key;
   if(key==='adjust'){jump(view,{id:draft.id});return}
   jump(view,draft);return
  }
  if(key==='bid'){jump('allocate',{i,batch:Math.floor(B.month(s)/3),units:Array(15).fill(0)});return}
  if(key==='pick'){
   if(draft.t!==i){delete draft.theme;draft.t=i}
   render(true);return
  }
  const edits={kind:'kind',sampleFit:'fit',samplePrice:'pick',style:'theme',price:'price',finish:'style',plan:'i',mode:'mode'};
  if(edits[key]){
   if(c===4&&key==='plan'&&draft.i!==i)draft={};
   if(c===4&&key==='mode'&&draft.mode!==i)Object.assign(draft,{lease:0,tier:0,keep:0});
   draft[edits[key]]=i;render(true);return
  }
  if(key==='unit'){draft.units[i]+=j;render(true);return}
  if(key==='fill'){
   const a=B.offer(s,c,draft.i);
   let left=a.size;
   draft.units=a.slots.map(n=>{const used=Math.min(left,n);left-=used;return used});
   render(true);return
  }
  if(key==='sellUnits'){draft.sell=(draft.sell||0)+i;render(true);return}
  if(key==='sell'){
   const a=asset();
   if(a)jump('sell',{id:a.id,mode:i,cash:B.valuation(s,c,a,a.style,i===1).cash});
   return
  }
  let ok=false,msg='',go='';
  const before=B.level(s,c),income=E.rate(s),balance=s.money;
  const committed=d?.project,roomBefore=d&&roomById();
  switch(key){
   case 'start':ok=B.start(s,c);go=c===1?'setup':G.views[c];break;
   case 'gear':ok=B.equip(s,i);msg=B.gear[i][1];break;
   case 'route':ok=B.route(s,c,i);msg=B.routes[c][i][0]+'建成';go='main';break;
   case 'improve':ok=B.fit(s,c,draft.t,i);msg=B.upgrades[i]+'已装好';break;
   case 'lease':ok=B.lease(s,c,draft.t,draft.i);break;
   case 'haggle':ok=B.haggle(s,c);msg=d.discount?'房东又让了 10%':'这次没谈成';break;
   case 'refer':{
    const rebate=draft.coupon?B.referral(s,c)?.credit:0;
    ok=B.recommend(s,c,!!rebate);msg=rebate?'用券省下 '+cash(rebate):'独家房源已入手';draft.coupon=false;break
   }
   case 'rentTo':ok=!c&&route==='offers'&&H.sign(s,draft.i,draft.t,draft.kind,draft.borrow);break;
   case 'renew':ok=!c&&route==='tenant'&&H.renew(s,draft.i,i);msg=renewal[i];break;
   case 'inn':ok=B.inn(s,c,draft.t,draft.theme,readPlan()?3:draft.price,readPlan(),introPrice());break;
   case 'reprice':ok=B.manage(s,c,draft.id,readPlan()?'plan':'price',readPlan()||draft.price);msg='下季按新价格营业';go='room';break;
   case 'bulk':ok=L.bulk(s,c,readPlan(),true);msg=ok+' 家店下季生效';go='hotel';break;
   case 'retheme':ok=B.manage(s,c,draft.id,'theme',draft.theme);msg='主题排期已更新';go='room';break;
   case 'book':ok=L.bid(s,c,draft.id,true);msg='已预留包场';go='room';break;
   case 'automatic':d.autoOrder=!d.autoOrder;ok=true;msg=d.autoOrder?'下个旺季自动接单':'已关闭自动接单';break;
   case 'toggle':case 'decor':
    ok=B.manage(s,c,draft.id,key);msg=key==='decor'?'布置中，次月生效':roomBefore.closing?'季末改回长租':'继续营业';go='room';break;
   case 'skip':ok=B.skip(s,c,draft.i);msg='已放弃';go='contracts';break;
   case 'sign':if(route!=='contract'||draft.batch!==Math.floor(B.month(s)/3)){expired(true);return}ok=B.sign(s,c,draft.i,draft.units);break;
   case 'acquire':ok=B.acquire(s,c,i);break;
   case 'rent':ok=B.trade(s,c,draft.id,2);msg='出租状态已更新';break;
   case 'remodel':ok=B.remodel(s,c,draft.id,i);msg='翻新完成';break;
   case 'sold':ok=i===draft.mode&&B.valuation(s,c,asset(),asset().style,i===1).cash===draft.cash&&B.trade(s,c,draft.id,i);break;
   case 'develop':ok=B.develop(s,c,draft.i??0,draft.mode??0);msg='开工啦';go='build';break;
   case 'deliver':ok=B.deliver(s,c,draft.sell??0);break;
   case 'liquid':ok=B.sellStock(s,c,i,1);msg='回款 '+money(B.proposal(s,c,i,0).unit);break
  }
  if(!ok){render(true);toast('条件已变，请重新选择');return}
  const gain=E.rate(s)-income,lv=B.level(s,c);
  save();redraw();tone(lv>before?3:1);
  const badge=lv===5&&lv!==before?B.badges[c]:'';
  const paid=price(Math.max(0,balance-s.money)),profit=delta(gain);
  if(key==='lease'){
   const name=B.wishes[draft.i][0].split(' · ')[1];
   receipt(prop(c,draft.t),name+'已入住',getUnit(draft.t)+' · 占用 1 套',
    [['每秒增收',profit],['收到赠礼',B.gear[draft.i][0]],['街坊口碑',String(B.rep(s))]],
    ['打开租约簿给新租客报价，也可以先去买折扣房。','service:0'],'看折扣房',badge)
  }else if(key==='rentTo'){
   const a=H.line(s,draft.i).active;
   receipt(prop(0,a.t),H.tenants[draft.i][a.kind]+'已签约',getUnit(a.t)+' · '+H.labels[a.kind],
    [['每秒增收',profit],['占用 1 套',a.months+' 个月'],['预计多收',signed(gain*a.months*10)]],
    [a.kind===0?'履约后可领购房抵扣。':a.kind===1?'默认到期腾房，可到租约簿开启续签。':'到期自动恢复普通长租，可改作其他用途。','locals'],'查看租约簿',badge)
  }else if(key==='inn'){
   const a=d.inns[d.inns.length-1],v=L.info(s,c,a);
   receipt(building(c,a.t,a.theme,v.stars),'开业成功 · '+v.stars+' 星',v.name+' · '+getUnit(a.t),
    [['开业费',paid],['长租改为民宿',profit],['本店净收入',per(v.profit)]],
    [nextStar(a,v),'toRoom:'+a.id],'去经营这家店',badge)
  }else if(key==='sign'){
   const job=d.jobs[d.jobs.length-1];
   receipt(art(job.i+2,0,'a'),'企业签约成功',B.clients[job.i][0]+' · '+E.sum(job.units)+' 套正在履约',
    [['每秒增收',profit],['自动还房',until(job.end)+' 后']],
    ['等到期积累合作次数，其他房子可以继续接单。','service:2'],'查看合同')
  }else if(key==='acquire'){
   receipt(listingArt(i),'已拿下产权',B.listings[i][0],[['买入含整修',paid],['持有费','每 30 秒增加 1%']],
    ['看看谁愿意出高价，再决定要不要装修。','toDeal:'+d.serial],'经营这套房')
  }else if(key==='sold'){
   receipt(ico('wealth',78),'买卖已成交',d.receipt.name,[['实际到账',cash(d.receipt.cash)],['本笔净利',signed(d.receipt.profit)]],
    [d.receipt.profit>0?'继续挑房。翻新后盈利的交易计入城市目标。':'留意下一期行情，低价买进后再卖出。','service:3'],'回到市场',badge)
  }else if(key==='deliver'){
   const sold=draft.sell??0,n=committed.share-sold;
   receipt(building(c,committed.i+10),'交楼完成',B.plans[committed.i][0]+' · '+B.modes[committed.mode],
    committed.share?[['售出 '+sold+' 套',cash(sold*committed.unit)],['保留 '+n+' 套长租',profit]]:
     [['退回保证金',cash(committed.cost)],['收到管理费',cash(committed.refund-committed.cost)]],
    [n?'房子已自动收租，可以继续分配用途。':'腾出工地了，可以开发下一个项目。',n?'toStock':'service:4'],n?'分配楼盘':'再盖一栋',badge)
  }else{
   if(key==='remodel'){root('deal',{id:draft.id},['main','market'])}
   else if(go==='room')root('room',{id:draft.id},['main','hotel']);
   else if(go==='main')root('main');
   else if(go)root(go,{},go==='setup'?['main','hotel']:['main']);
   else render(key!=='develop');
   if(badge)msg=badge+' · 解锁'+B.powers[c];
   else if(Math.abs(gain)>.001)msg+=' '+profit;
   if(msg)toast(msg)
  }
  if(!quiet())Rewards.play(lv===5&&before!==5?'win':'node',$('title'),lv===5?4:1)
 }
 return {open,handle,refresh,ready,property,stamp,revision:()=>rev}
}
