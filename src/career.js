const G=Growth;
function profile6(){
 const l=G.level(s),g=s.growth,n=G.gates[l],a=G.gates[l-1]||0;
 const id=s.signed>0?'career':'guide';
 const tt=[id,l,g.xp,g.drops,g.seen,levelTitle()].join('-'),el=$('player6');
 if(el.dataset.key===tt)return;
 el.dataset.key=tt;el.dataset.do=id;
 el.innerHTML=face(7,'avatar6')+'<span><b>'+levelTitle()+'</b><small>Lv.'+l+'</small>'+prog(g.xp-a,(n||a+1)-a)+'</span>'+(g.drops>g.seen?'<em></em>':'');
 el.setAttribute('aria-label',levelTitle()+' '+l+' 级 · '+(s.signed?'成长手册':'经营路线'))
}
function rollDigits(el,x){
 const a=el.dataset.num,b=x>=1e8?short(x,2):x>=1e6&&innerWidth<670?short(x,1):num(x);
 if(a===b||modal.open&&a!==undefined)return;
 el.dataset.num=b;el.setAttribute('aria-label',full(x));
 const fx=!modal.open&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const diff=a==null||Math.abs(x-(+el.dataset.prev||0))>150;
 el.dataset.prev=x;
 const parts=Array.from(b,(ch,i)=>{
  const old=a?.at(i-b.length)??'0';
  if(!fx||!/\d/.test(ch)||ch===old&&a!=null)return '<span>'+ch+'</span>';
  const n=diff?6:3;
  const cells=[/\d/.test(old)?old:'0',...Array.from({length:n-1},(_,j)=>(+ch+10+j-n+1)%10),ch];
  return '<span class="reel6"><span style="--shift:-'+n+'em;--speed:'+(diff?570:350)+'ms;--wait:'+i*20+'ms">'+cells.map(c=>'<b>'+c+'</b>').join('')+'</span></span>'
 });
 el.innerHTML='<span aria-hidden="true">¥</span>'+parts.join('')
}
function funds6(){
 rollDigits($('balance'),s.money);rollDigits($('income6'),E.totals(s).net);
 profile6()
}
const bo6=(k,v)=>G.slot[k]+' +'+v+(k===2?' 点':'%');
function gear6(kind=0){
 if(!G.active(s))return career();
 const g=s.growth,show=g.bag.map(id=>G.roll(s,id)),b=G.boost(s);
 g.seen=g.drops;P.save(s);profile6();
 const names=['顺风','熟路','笃定'],paths6=['M10 3a7 7 0 1 0 .001 14A7 7 0 0 0 10 3M15 15l6 6M6 10q0-4 4-4','M4 5h16v15H4zM7 3v4M17 3v4M7 11h3v4H7zM13 11h4M13 15h3','M3 21l2-6L17 3l4 4L9 19zM13 7l4 4M6 15l3 3'];
 const row=t=>{
  const on=g.worn[t.kind]===t.id,compare=G.boost({...s,growth:{...g,worn:g.worn.map((v,i)=>i===kind?(on?0:t.id):v)}});
  const change=compare.total.map((v,i)=>v===b.total[i]?'':G.slot[i]+(v>b.total[i]?' ↑':' ↓')+Math.abs(v-b.total[i])+(i===2?' 点':'%')).filter(Boolean).join('　');
  return '<div class="gearLine6"><svg class="medal6 quality6'+t.r+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths6[t.kind]+'"/></svg><span><b>'+names[t.extra]+G.tool[t.kind]+'</b> '+badge(G.grade[t.r],'q'+t.r)+'<small>'+bo6(kind,t.points[kind])+'　'+bo6(t.extra,t.points[t.extra])+'</small><small class="green">'+(on?'已佩戴':change||'总加成不变')+'</small></span>'+btn('wear6:'+t.id,on?'卸下':g.worn[kind]?'替换':'装备',on?'chip':'chip on')+'</div>'
 };
 panel('随身装备','<div class="slots6">'+G.tool.map((n,i)=>btn('gear6:'+i,n+' · '+show.filter(t=>t.kind===i).length,'chip '+(i===kind?'on':''))).join('')+'</div>'+
  (show.filter(t=>t.kind===kind).sort((x,y)=>+(g.worn[kind]===y.id)-+(g.worn[kind]===x.id)||y.r-x.r).map(row).join('')||note('下一件'+G.tool[kind]+'将在第 '+(g.drops+[1,2,3].find(i=>G.roll(s,g.drops+i).kind===kind))+' 次掉落时获得。'))+
  note('升级、从第 4 枚起每获一枚勋章、在租峰值每增加 4 套，都能获得装备。每类保留 6 件，满时替换最弱的未佩戴装备。')+
  bonus6(), '已获得 '+g.drops+' 件 · 每类可戴 1 件',btn('back','返回')+btn('close','继续经营','primary'))
}
function bonus6(){
 const b=G.boost(s);
 return '<div class="stats">'+b.total.map((v,i)=>metric(['好房','好租客','议价'][i],'+'+v+(i===2?' 点':'%'))).join('')+'</div><details><summary>加成怎么算</summary>'+['等级','成就','装备','上限'].map((t,i)=>flex(t,b[['lv','badge','gear','cap'][i]].map((v,k)=>v+(k===2?' 点':'%')).join('　'))).join('')+note('好房和好租客按相对比例提升已开放的稀有及以上概率，包括产权房。议价点数按 100%、65%、35% 折算为三档成功率增加的百分点，四舍五入。')+'</details>'
}
function career(){
 if(!s.signed)return guide();
 const l=G.level(s),g=s.growth,n=G.gates[l],a=G.gates[l-1],stats=G.stats(s);
 const near=G.milestones.map((m,i)=>[m,i]).filter(([m,i])=>!g.done.includes(i)).slice(0,2);
 const rows=([...near,...g.done.slice().reverse().map(i=>[G.milestones[i],i])]).map(([m,i])=>{
  const completed=g.done.includes(i);
  return '<div class="milestone6 '+(completed?'':'faint6')+'">'+seal(i%9)+'<span><b>'+m[0]+'</b><small>'+m[1]+'</small></span><span>'+badge(bo6(m[3],m[4]),completed?'q1':'')+'<small>'+(completed?'已获得 · +20 XP':Math.min(m[2],stats[i])+' / '+m[2])+'</small></span></div>'
 }).join('');
 panel('成长手册','<div class="level6">'+flex('<b>Lv.'+l+'　'+levelTitle()+'</b>',n?g.xp+' / '+n+' XP':'满级 · '+g.xp+' XP')+prog(g.xp-a,n?n-a:1)+'</div>'+
 (G.active(s)?btn('gear6:'+G.roll(s,g.bag[0]).kind,ico('star')+'随身装备　'+g.worn.filter(Boolean).length+' / 3　'+(g.drops>g.seen?'有新装备':'')+ico('next'),'quickLine'):note('同时出租 2 套并升到 Lv.3，获得第一件装备。'))+
 bonus6()+'<h3>成就　'+g.done.length+' / '+G.milestones.length+'</h3>'+rows,'提升在租峰值、装修、收租、收集新房型可获得经验',btn('odds','探索规则')+btn('close','继续经营','primary'))
}
function showDesk(){
 const [title,line,act,cta]=aim(),c=s.city,can=V.permit(s),first=!s.signed,p=currentLease(),x=freePeople().length;
 const local=localHomes5(c),seek=act.startsWith('seek4:');
 const welcome=first&&!p&&!x;
 const choices=[[0,'找房',ico('home')],[1,'找人',iconPerson()]];
 if(can)choices.push([2,'找产权房',ico('city')]);
 const actions=choices.map(([k,n,i])=>btn('seek4:'+k,'<span>'+i+'</span><b>'+(can&&k===0?'找转租':n)+'</b><small>'+cash(V.fee(s,k,0))+' 起</small>','find6 find6'+k+(act==='seek4:'+k&&!welcome?' next6':''))).join('');
 $('where6').innerHTML=ico('pin')+CITY[c].name+(s.owned.length?ico('switch'):'');
 $('where6').dataset.do=s.owned.length?'cities':'guide';
 $('place6').innerHTML='<span><b>'+FRONTAGES[c]+'</b>　'+(local.length?T.local(s,c)+' 套在租':'尚未签约')+'</span>'+(s.trial||s.biz.lesson?btn('return',s.demo6?'预览 · 回原档':'回原档','chip'):'')+(!P.storage()?badge('临时档'):'');
 const rescue=!s.deals.length&&s.money<8100&&s.signed?btn('rescue','临时接单 +¥580','quickLine'):'';
 const subtitle=welcome?'花钱找房、找人，配成一对就能签约。':line;
 $('actions6').innerHTML=`<div class="intro6">
  <div class="between"><span class="sub6">${first?'第一单 · 二房东':'第 '+num(s.month+1)+' 月　·　'+levelTitle()}</span>${btn('guide',ico('book')+'经营路线','how6')}</div>
  <h1>${title}</h1><p>${subtitle}</p>
  ${first?'<div class="steps6">'+[[p,'找房'],[x,'找人'],[false,'签约收租']].map(([ok,n],i)=>'<span class="'+(ok?'got6':'')+'"><b>'+(ok?'✓':i+1)+'</b>'+n+'</span>').join('')+'</div>':''}
  ${seek?'':btn(act,ico('key')+cta,'primary decide6')}
  ${rescue}
  </div><div class="pick6">${actions}</div>
  <div class="tail6">${welcome?'租客月租 − 房东月租 − 开支 = 你的租差':first?nextLock():!can?'已转租 '+s.subbed+' / 2　·　累计净租 <b id="earned4">'+cash(s.earned)+'</b> / ¥1,000':can?newsStrip(c):''}</div>`;
 District.update(s);deskCode=signature4()
}
function preview6(){
 const a=V.start(714227);a.demo6=true;a.biz.lesson=true;a.money=a.peak=9e8;
 for(let i=0;i<18;i++){
  const x=V.search(a,1,2),type=[0,1,2,9,4,3,10,15,6,8,14,5,7,11,13,12,3,1][i];
  const p=E.gen(a,0,type,i<2?'sub':'own',i%9,[0,1,1,3,2,2,3,4,2,3,4,1,3,2,4,4,2,1][i]);
  p.starter=i<2;p.channel=2;p.name=CITY[0].stems[i%10]+TYPE[type][0];a.offers[0].push(p);
  E.acquire(a,p.id,E.best(p),x.id);if(i===1)E.elapse(a,90);if(i%2)E.upgrade(a,p.id,i%6)
 }
 a.money=9e8;E.update(a);swap(a)
}
