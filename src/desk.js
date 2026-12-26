// City scenes use the real wallet and a temporary selection until the explicit action.
function createDesk({state,trial,page,panel,redraw,save,toast,tone,act,priceBtn,ico,fmt,money,price,tick,span,track,stat,art,quiet}){
 const E=Empire,B=E.business,G=createGuide(E),icons=['key','home','manage','wealth','city'];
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
 const choice=(key,picked,artwork,title,detail,side='')=>act('biz:'+key,row(artwork,title,detail,side+ico(picked?'check':'next',18)),'ticket selectCard'+(picked?' chosen':''),false,'aria-pressed="'+picked+'"');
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
 function cityPicker(s){
  const scenes=['为街坊选房，赚长期租差','把一套长租房做成五星民宿','凑齐多套房，拿企业补贴','翻新低价房，卖给特别买家','合伙盖楼，再决定卖几套'];
  let body='';
  for(let k=0;k<5;k++){
   const m=G.task(s,k),started=B.entry(s,k).started;
   const image=k===1?building(1,0,2,5):k===4?building(k,10):prop(k,[7,0,6,3,0][k]);
   const name=gameName(k)+' · '+B.titles[k];
   const stateText=started?(B.mastered(s,k)?'已精通':'继续 · '+m.title):scenes[k];
   body+=act('visit:'+k,row(image,name,stateText,pill('Lv.'+B.level(s,k))+ico('next',18)),'ticket ticketCity city'+k+(s.city===k?' here':''))
  }
  return body+tip('切换城市后，之前的生意照常经营。刷新页面会重置这次试玩。','clock')
 }
 const cityGoal=(s,c)=>{
  if(!ready(s,c)||B.mastered(s,c)&&!(c===4&&B.estate(s,c).project))return null;
  const m=G.task(s,c);
  return ['venture',m.title,m.hint,m.n,m.total,'biz:continue',icons[c]]
 };
 function stamp(s,c){
  if(c>=5)return '';
  const m=G.task(s,c);
  return '<small class="seal">'+B.titles[c]+' · Lv.'+B.level(s,c)+' · '+(B.mastered(s,c)?'已精通':m.title)+'</small>'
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
  for(const el of $('dialog').querySelectorAll('[data-until]'))Numbers.text(el,fmtLeft(Math.max(0,Math.ceil(+el.dataset.until-s.time))));
  const bar=$('dialog').querySelector('[data-build-progress] i');
  if(bar&&d.project)bar.style.width=Math.max(0,Math.min(100,100*(1-(d.project.end-s.time)/d.project.seconds)))+'%'
 }
 function revision(){
  return [c,B.month(s),['deal','sell','buyers','remodel'].includes(route)?d?.deals.map(a=>Math.floor((s.time-a.at+.000001)/30)).join(','):'',E.maxType(s,c),E.count(s,c),B.level(s,c),d?.jobs.length,
   d?.project&&s.time>=d.project.end,d?.referral>s.time,s.offices.length,s.offices[c].h.map(h=>h?.lv)].join('/')
 }
 function show(title,body,foot='',stay=false){
  const el=$('dialog').querySelector('.content'),top=stay&&el?el.scrollTop:0;
  rev=revision();
  panel('biz',title,body,(path.length&&!(foot||'').includes('data-act="biz:back"')?back():'')+foot,'biz city'+c);
  const area=$('dialog').querySelector('.content');area.scrollTop=top;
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
  if(key==='continue'&&r.started){follow();return}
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
  const views={main,how,hub,fit,community,neighbors,match,leaseReview,recommend,hotel,setup,theme,pricing,room,changeMode,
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
  let body=lesson();
  if(trial())body+='<div class="trialNote">'+ico('city',22)+'五城已开 · 刷新重置'+act('cities','换城市','plain')+'</div>';
  show(gameName(c)+' · '+B.titles[c],body,mainBtn('start',G.first[c],'第一步 · 免费查看'),stay)
 }
 function how(stay){
  show(gameName(c)+' · 怎么玩',lesson(),mainBtn('continue','继续经营'),stay)
 }
 function hub(stay){
  const lv=B.level(s,c),m=G.task(s,c),done=B.mastered(s,c);
  const award=done?G.rewards[c]:G.aims[c];
  let body=hero(c===1?building(1,0,2,5):c===4?building(c,10):prop(c,0),m.title,award,pill('Lv.'+lv+' · '+m.hint));
  if(!done)body+=track(m.n,m.total);
  if(!done&&m.view!==G.views[c])body+=btn('continue',ico('key',22)+'继续 · '+m.title,'green');
  body+=duo(btn('how',ico('album',24)+'怎么玩','ticket'),btn('fit:'+B.types(s,c)[0],ico('hammer',22)+'配套装修','ticket'));
  if(lv>=3)body+=link('community',ico('city',31),d.route<0?'选一条共建路线':B.routes[c][d.route][0],d.route<0?'本轮只能选一次':B.routes[c][d.route][1]);
  if(c===0&&B.rep(s))body+=link('service:0',ico('gift',32),'熟人带看','优质起 · 口碑 '+B.rep(s));
  if(s.business.book.some((_,k)=>k!==c&&B.mastered(s,k))){
   body+=label('跨城经营')+grid(B.titles.map((title,k)=>k!==c&&B.available(s,c,k)?
    btn('service:'+k,ico(icons[k],25)+(k===0?'街坊推荐':title),'ticket'):'').join(''))
  }
  if(s.business.book[0].wishes){
   body+=label('街坊赠礼 · 选一件随身带')+grid(B.gear.map(([k,v],i)=>B.entry(s,0).wishes&(1<<i)?
    btn('gear:'+i,k+tiny(v)+(s.business.gear===i?pill('佩戴中'):''),'ticket gear '+(s.business.gear===i?'pick':'')):'').join(''))
  }
  const go=['去见街坊',d.inns.length?'管理民宿':'开第一家店','查看企业订单','进入房产市场',d.project?'查看项目':'去开发楼盘'][c];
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
    (badge?brief(badge,G.rewards[c],'trophy'):'')+tip(next[0]);
  show(gameName(c)+' · 经营成果',body,btn('main','经营主页','plain')+mainBtn(next[1],cta),stay)
 }
 function community(stay){
  const body=B.routes[c].map(([k,v],i)=>box(row(ico(i?'talents':'city',34),k,v,d.route===-1?pay('route:'+i,'建设',B.base(c)*3):pill(i===d.route?'已建成':'未选',i===d.route)))).join('');
  show('街区共建',body+tiny('这轮二选一，传承后可重新规划。'),'',stay)
 }
 function fit(stay){
  const {target}=draft,types=B.types(s,c);
  if(!types.length){previous();return}
  if(!types.includes(draft.t))draft.t=types[0];
  const t=draft.t,values=B.specs(s,c,t);
  const items=target||B.axes.map((_,i)=>[i,100]);
  let body=(target?brief(getUnit(t),'这笔费用会改善本城所有同类房。','hammer'):select('房型','t',types.map(k=>[k,getUnit(k)]),t))+
   '<div class="radarPair">'+prop(c,t)+radar(s,c,t,items.map(([i])=>i))+'</div>';
  if(!target)body+=tiny('只改本城同一房型。每次提高 12 点，最高 100。');
  body+=items.map(([i,limit])=>{
   const v=values[i],pass=v>=limit;
   const status=pass?'已达到要求':target?'还差 '+(limit-v)+' 点':'可升至 '+Math.min(100,v+12);
   return box(row('',B.axes[i]+' '+v+' / '+limit,status,pass?ico('check',28):
    pay('improve:'+i,B.upgrades[i],B.fitCost(s,c,t,i),'升至 '+Math.min(100,v+12))))
  }).join('');
  const met=target&&items.every(([i,limit])=>values[i]>=limit);
  show('配套装修',body,met?mainBtn('back','达标，继续'):'',stay)
 }
 function targets(req){return [[req[2],req[3]],[req[4],req[5]]]}
 function checks(t,pairs){
  const v=B.specs(s,c,t);
  return duo(...pairs.map(([k,n])=>pill(B.axes[k]+' '+v[k]+' / '+n+' · '+(v[k]>=n?'达标':'差 '+(n-v[k])),v[k]>=n)))
 }
 function shortfall(t,pairs){
  const v=B.specs(s,c,t);
  return pairs.filter(([k,n])=>v[k]<n).map(([k,n])=>B.axes[k]+'差 '+(n-v[k])).join(' · ')
 }
 function neighbors(stay){
  const rows=B.wishes.map(([k,story,x,a,y,b],i)=>{
   const done=r.wishes&(1<<i);
   return link('match:'+i,art(i+1,0,'a'),k,done?'已安家 · 查看回报':B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b,done?'done':'')
  }).join('');
  const count=B.wishes.filter((_,i)=>r.wishes&(1<<i)).length;
  show('先帮谁找家？',current(0,0,brief('已安家 '+count+' / 3 人','每人需要一套房。选一位街坊，看看有哪些房合适。','key')+rows),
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
  const body=hero(prop(c,t),getUnit(t),w[0],pill('长期租约 · 1 套'))+
   feature('原长租',per(rent(t)),'签约后净租差',per(after))+
   stat('街坊回礼',B.gear[i].join(' · '))+tip('签约后这套房会一直留给这位街坊，本轮不能再改成民宿或给企业。','key');
  show('确认租给谁',current(0,2,body),mainBtn('lease','签给'+w[0].split(' · ')[1],delta(after-rent(t))),stay)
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
  if(!d.inns.length)body+=brief('把一套长租房改成民宿','选房、定主题、定价后再付开业费。','home');
  else{
   body+=stat(B.street(s,c).festival?'旅游街区已点亮':'三家三星店点亮街区',count+' 家营业');
   for(const a of d.inns){
    const v=B.innInfo(s,c,a);
    body+=link('room:'+a.id,building(c,a.t,a.theme,v.stars),v.name+' · '+a.id+' 号',star(v.stars)+
     (a.on?per(v.profit)+'<br>'+nextStar(a,v):'已改回长租'))
   }
  }
  const free=B.types(s,c).some(t=>B.spare(s,c,t)>0);
  show('我的民宿',body,free?mainBtn('setup','选房开新店'):btn('more','去找空房','green'),stay)
 }
 const themeReq=i=>B.themes[i].slice(1,3).map(k=>[k,70]);
 const stylesFor=()=>B.themes.slice(0,c===1&&B.level(s,1)<3?4:5);
 function matches(t){
  return stylesFor().map(([name,,,group],theme)=>({theme,name,group,stars:B.innInfo(s,c,{t,theme,price:3}).stars}))
   .sort((a,b)=>b.stars-a.stars)
 }
 function setup(stay){
  const free=B.types(s,c).filter(t=>B.spare(s,c,t)>0);
  if(!free.length){
   show('需要一套可用的房',tip('先去找房，或者等企业订单到期还房。'),btn('more','去找房','gold'),stay);return
  }
  if(!free.includes(draft.t))draft.t=free[0];
  const t=draft.t;
  const body=brief('挑一套适合开店的房','右侧是最匹配的主题。星级越高，越容易住满。','home')+
   free.map(k=>{
    const v=matches(k)[0];
    return choice('pick:'+k,k===t,prop(c,k),getUnit(k),'长租 '+money(rent(k))+'/秒 · '+B.spare(s,c,k)+' 套可用',
     '<div class="rightNote">'+tiny(v.name)+'<b>'+v.stars+' 星开业</b></div>')
   }).join('');
  show('选一套房',current(1,0,body),mainBtn('theme','为这套房选主题',getUnit(t)+' · 开业费 '+price(B.innCost(s,c,t))),stay)
 }
 function theme(stay){
  const t=draft.t,list=matches(t);
  if(draft.theme==null)draft.theme=list[0].theme;
  const i=draft.theme,req=themeReq(i),miss=shortfall(t,req),chosen=list.find(x=>x.theme===i);
  let body=brief(getUnit(t)+' · '+chosen.stars+' 星开业','每满足一项条件就多一颗星。三星起能收好评。','star')+
   '<div class="radarPair">'+building(c,t,i,chosen.stars)+radar(s,c,t,req.map(([k])=>k))+'</div>'+checks(t,req);
  if(miss)body+=btn('fit:'+t,ico('hammer',23)+'先装修 · '+miss,'plain');
  body+='<div class="themeTiles">'+list.map(a=>act('biz:style:'+a.theme,
    '<b>'+a.name+'</b>'+tiny(a.group+' · '+a.stars+' 星')+(a.theme===i?ico('check',18):''),'ticket'+(i===a.theme?' chosen':''),false,'aria-pressed="'+(i===a.theme)+'"')).join('')+'</div>';
  show('想招待哪种游客？',current(1,1,body),mainBtn('pricing','给'+chosen.name+'定价'),stay)
 }
 function pricing(stay){
  const existing=draft.id!=null,origin=existing?d.inns.find(a=>a.id===draft.id):draft;
  if(!origin){previous();return}
  const a={...origin,price:draft.price??origin.price??3},v=B.innInfo(s,c,a),baseline=rent(a.t);
  const gain=v.profit-baseline;
  const guidance=a.price===3?'现在用'+B.prices[v.pick]+'价。换季时自动选收入最高的一档。':'手动价不会随季节变。价格越高，空房风险越大。';
  const options=B.prices.map((name,i)=>{
   const p=v.options[i===3?v.pick:i];
   return choice('price:'+i,i===a.price,'',i===3?'自动定价':name+'价','入住率 '+p.occ+'%', '<b>'+per(v.rate*p.factor)+'</b>')
  }).join('');
  const body=season()+feature('长租基准',per(baseline),v.name,per(v.profit),gain<0)+
   '<div class="priceList">'+options+'</div>'+tip(guidance,'auto')+
   tiny('按当前季节估算净收入。房屋品质加成照常发放。');
  const sub='比长租 '+delta(gain);
  show(existing?'调整房价':'定好价，再开门',existing?body:current(1,2,body),
   existing?mainBtn('reprice','确认调价',sub):pay('inn','开业',B.innCost(s,c,a.t),sub),stay)
 }
 function nextStar(a,v){
  if(!a.on)return '恢复营业后才能接待游客。';
  if(v.stars<3)return '补齐配套升三星，开始收好评。';
  if(!a.decor)return a.reviews>=8?'好评够了，做特色装修就能直升五星。':'做特色装修升四星，提高房费。';
  if(a.reviews<8)return '再收 '+(8-a.reviews)+' 条好评升五星，等游客入住即可。';
  if(c!==1||r.summer)return '已是五星网红民宿。';
  if(!v.peak)return '下个旺季连续营业 6 个月，就能在其他城市开店。';
  if(a.peak<B.month(s)%6)return '本季没赶上开头，保持营业到下个旺季结束。';
  return '保持五星营业到旺季结束，解锁跨城民宿。'
 }
 function room(stay){
  const a=d.inns.find(x=>x.id===draft.id);if(!a){previous();return}
  const v=B.innInfo(s,c,a),req=themeReq(a.theme);
  let body=hero(building(c,a.t,a.theme,v.stars),v.name,getUnit(a.t)+' · '+(a.on?'营业中':'长租中'),star(v.stars));
  if(!a.on){
   const free=B.spare(s,c,a.t)>0;
   show('民宿 · '+a.id+' 号',body+tip(free?'重新启用一套同类房。此前的好评和装修还在。':'同类房源都被占用了，需要先补房。'),
    free?mainBtn('toggle','恢复民宿',delta(v.profit-rent(a.t))):btn('more','去找房','gold'),stay);return
  }
  body+=feature('入住率',v.occ+'%','本店净收入',per(v.profit))+
   brief('下一步',nextStar(a,v),v.stars===5?'trophy':'star');
  if(v.stars<3)body+=checks(a.t,req);
  else{
   body+=stat('已接待 '+a.guests+' 次','好评 '+a.reviews+' / 8')+track(a.reviews,8);
   if(c===1&&!r.summer&&v.stars===5)body+=stat('完整旺季 · 每月 10 秒',v.peak?a.peak+' / 6 月':untilNext(s,60)+' 后开始');
   if(a.reviews<8)body+=tiny('每 10 秒结算一个月。三星及以上接待成功，获得一条好评。')
  }
  body+=season()+duo(btn('adjust','调价 · '+B.prices[a.price],'plain'),btn('changeMode','改回长租','plain'));
  const upgraded=B.innInfo(s,c,{...a,decor:true});
  const action=v.stars<3?mainBtn('fit:'+a.t,'补齐主题配套'):!a.decor?pay('decor','特色装修',B.innCost(s,c,a.t,true),'升至'+upgraded.stars+'星 · '+delta(upgraded.profit-v.profit)):btn('map','去街上看我的店','green');
  show('民宿 · '+a.id+' 号',body,action,stay)
 }
 function changeMode(stay){
  const a=d.inns.find(a=>a.id===draft.id),v=B.innInfo(s,c,a);
  show('改回长租？',feature('民宿净收入',per(v.profit),'普通长租',per(rent(a.t)))+
   tip('房子可重新分配。装修和好评保留，连续旺季进度会清零。','clock'),mainBtn('toggle','确认改回长租',delta(rent(a.t)-v.profit)),stay)
 }
 function needs(i){
  const [,,x,a,y,b]=B.clients[i];return B.axes[x]+' ≥ '+a+' · '+B.axes[y]+' ≥ '+b
 }
 function contracts(stay){
  const ids=B.orders(s,c);
  let body=brief('本批订单还剩 '+untilNext(s,30),'先看符合条件的套数，再选一笔订单配房。','clock');
  body+=ids.map(i=>{
   const a=B.offer(s,c,i),n=Math.min(a.size,E.sum(a.slots));
   return link('bid:'+i,art(i+2,0,'a'),a.name+' · '+a.size+' 套',needs(i)+'<br>可用 '+n+' / '+a.size+' 套 · 补贴 +'+a.bonus+'%')
  }).join('');
  if(!ids.length)body+=tip('这一批已处理完。新订单会自动出现。');
  if(d.jobs.length)body+=label('履约中 · 到期自动还房')+d.jobs.map(j=>stat(B.clients[j.i][0]+' · '+E.sum(j.units)+' 套',until(j.end))).join('');
  body+=btn('relationships',ico('agents',24)+'查看合作关系','ticket');
  show('选一家企业',current(2,0,body),btn('more','去找更多房','plain'),stay)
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
  if(!B.orders(s,c).includes(i)){expired(stay);return}
  const a=B.offer(s,c,i),u=draft.units;
  for(let t=0;t<u.length;t++)u[t]=Math.min(u[t],a.slots[t]);
  const n=E.sum(u),possible=E.sum(a.slots);
  let body=brief(a.name+' · 已选 '+n+' / '+a.size+' 套',needs(i)+' · '+untilNext(s,30)+' 后换单','agents')+track(n,a.size);
  if(possible>=a.size)body+=btn('fill','帮我选满 '+a.size+' 套'+tiny('选好后可以调整'),'ticket gear');
  else body+=tip('合格房源还差 '+(a.size-possible)+' 套。可以给现有房子补配套，或先找房。','hammer');
  for(const t of B.types(s,c)){
   const ok=a.slots[t],free=B.spare(s,c,t);
   body+=box(row(prop(c,t),getUnit(t),ok?'符合 · 可用 '+free+' 套':free?shortfall(t,targets(B.clients[i])):'已占用',ok?amount('unit:'+t,u[t],Math.min(ok,a.size-n+u[t])):
    free?btn('fit:'+t,'补配套'):pill('已占用',false)))
  }
  body+=duo(btn('skip','跳过订单'),btn('more','去找房'));
  show('凑齐一批房',current(2,1,body),btn('contract',n===a.size?'核对合同':'还差 '+(a.size-n)+' 套','gold',n!==a.size),stay)
 }
 function contract(stay){
  const {i,units}=draft;
  if(!B.orders(s,c).includes(i)){expired(stay);return}
  const a=B.offer(s,c,i),increase=E.sum(units.map((v,t)=>v*B.rental(s,c,t)))*(a.bonus-(c===0&&d.route===0?6:0))/100;
  const body=brief(a.name+' · '+a.size+' 套','企业补贴 +'+a.bonus+'% · '+untilNext(s,30)+' 后换单','agents')+
   units.map((n,t)=>n?stat(getUnit(t),n+' 套'):'').join('')+
   feature('合同期 '+a.months+' 个月',span(a.months*10),'每秒增收',signed(increase))+
   tip('签约后这批房暂时不能开民宿或再接单。到期自动恢复长租，合作次数加一。','key');
  show('核对企业合同',current(2,2,body),mainBtn('sign','确认签约',delta(increase)),stay)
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
  if((oldRevision&&rev!==oldRevision)||rev!==revision()){
   render(true);toast('进度已更新，请重新确认');return
  }
  if(shown!=null){
   const b=[...$('dialog').querySelectorAll('button')].find(t=>t.dataset.act===cmd);
   if(!b||b.disabled||+b.dataset.cost!==+shown){render(true);toast('报价变了，请确认');return}
  }
  if(key==='native'||key==='service'){
   const k=key==='native'?c:i;
   if(!B.available(s,c,k))return;
   const view=k===0&&key==='service'?'recommend':G.views[k];
   if(route==='result'||['allocate','contract','inspect'].includes(route))root(view,{},['main']);
   else if(view==='hotel'&&!d.inns.length&&key==='native')jump('setup');
   else jump(view);
   return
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
  if(key==='bid'){jump('allocate',{i,units:Array(15).fill(0)});return}
  if(key==='pick'){
   if(draft.t!==i){delete draft.theme;draft.t=i}
   render(true);return
  }
  const edits={style:'theme',price:'price',finish:'style',plan:'i',mode:'mode'};
  if(edits[key]){draft[edits[key]]=i;render(true);return}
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
  const committed=d?.project,roomBefore=d?.inns.find(a=>a.id===draft.id);
  const priorValue=roomBefore?B.innInfo(s,c,roomBefore):null;
  switch(key){
   case 'start':ok=B.start(s,c);go=c===1?'setup':G.views[c];break;
   case 'gear':ok=B.equip(s,i);msg=B.gear[i][1];break;
   case 'route':ok=B.route(s,c,i);msg=B.routes[c][i][0]+'建成';go='main';break;
   case 'improve':ok=B.fit(s,c,draft.t,i);msg=B.upgrades[i]+'已装好';break;
   case 'lease':ok=B.lease(s,c,draft.t,draft.i);break;
   case 'haggle':ok=B.haggle(s,c);msg=d.discount?'房东又让了 10%':'这次没谈成';break;
   case 'refer':ok=B.recommend(s,c);msg='独家房源已入手';break;
   case 'inn':ok=B.inn(s,c,draft.t,draft.theme,draft.price??3);break;
   case 'reprice':ok=B.manage(s,c,draft.id,'price',draft.price??roomBefore.price);msg='已调价';go='room';break;
   case 'toggle':case 'decor':
    ok=B.manage(s,c,draft.id,key,i);msg=key==='decor'?'装修完成':'经营方式已切换';go='room';break;
   case 'skip':ok=B.skip(s,c,draft.i);msg='已放弃';go='contracts';break;
   case 'sign':ok=B.sign(s,c,draft.i,draft.units);break;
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
    ['看看熟人推荐的折扣房，也可回经营主页佩戴赠礼。','service:0'],'看推荐房',badge)
  }else if(key==='inn'||key==='decor'){
   const a=key==='inn'?d.inns[d.inns.length-1]:roomBefore,v=B.innInfo(s,c,a);
   receipt(building(c,a.t,a.theme,v.stars),key==='inn'?'开业成功':'装修完成 · '+v.stars+' 星',v.name+' · '+getUnit(a.t),
    [[key==='inn'?'开业费':'装修费',paid],[key==='inn'?'长租改为民宿':priorValue.stars+' 星升至 '+v.stars+' 星',profit],['本店净收入',per(v.profit)]],
    [nextStar(a,v),'toRoom:'+a.id],key==='inn'?'去经营这家店':'查看好评进度',badge)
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
 return {open,handle,refresh,ready,cityGoal,cityPicker,property,stamp,revision:()=>rev}
}
