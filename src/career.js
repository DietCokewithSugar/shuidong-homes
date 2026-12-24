const G=Growth;
function profile6(){
 const l=G.level(s),g=s.growth,n=G.gates[l],a=G.gates[l-1]||0;
 const id=s.signed>0?'career':'guide';
 const tt=[id,l,g.xp,g.drops,g.seen,levelTitle()].join('-'),el=$('player6');
 if(el.dataset.key===tt)return;
 el.dataset.key=tt;el.dataset.do=id;
 Numbers8.html(el,face(7,'avatar6')+'<span><b>'+levelTitle()+'</b><small>Lv.'+l+'</small>'+prog(g.xp-a,(n||a+1)-a)+'</span>'+(g.drops>g.seen?'<em></em>':''));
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
// Slots hold only item ids. Inspection and planning never change a save.
const miniature=(k,r,cl='')=>'<canvas width="1" height="1" data-prop="'+k+','+r+'" class="prop7 '+cl+'" '+(cl.includes('turn7')?'role="img" aria-label="可旋转的'+G.tool[k]+'模型"':'aria-hidden="true"')+'></canvas>';
const gearArt7=(t,big=false)=>miniature(t.kind,t.r,big?'turn7 spin6':'');
const itemName7=t=>['顺风','熟路','笃定'][t.extra]+G.tool[t.kind];
const areas7=['好房','好租客','议价'];
const unit7=i=>i===2?' 点':'%';
function kitLink7(label,cmd='gear6:-1'){
 const g=s.growth;
 if(!G.active(s))return '';
 const t=G.roll(s,g.bag[0]);
 return btn(cmd,gearArt7(t)+'<span><b>'+label+'</b><small>'+G.grade[t.r]+' · '+itemName7(t)+(g.worn.includes(t.id)?' · 已装备':'')+'</small></span><strong>查看</strong>','kitLink7')
}
function compareKit7(next){
 const b=G.boost(s),a=G.boost({...s,growth:{...s.growth,worn:next}});
 return '<div class="boost7">'+b.total.map((v,i)=>{
  const diff=a.total[i]-v;
  return '<span>'+areas7[i]+'<b>+'+a.total[i]+unit7(i)+'</b>'+(diff?'<em class="'+(diff<0?'loss7':'')+'">'+(diff>0?'+':'−')+Math.abs(diff)+unit7(i)+'</em>':'')+'</span>'
 }).join('')+'</div>'
}
function gear6(kind=-1,choice=0,feedback=''){
 if(!G.active(s))return career();
 const g=s.growth,all=g.bag.map(id=>G.roll(s,id)),equipped=g.worn.map(id=>all.find(t=>t.id===id));
 if(!G.tool[kind])kind=all[0].kind;
 const list=all.filter(t=>t.kind===kind).sort((a,b)=>b.r-a.r||b.points[b.extra]-a.points[a.extra]);
 const t=list.find(t=>t.id===choice)||list.find(t=>t.id>g.seen)||equipped[kind]||list[0],on=t&&t.id===g.worn[kind];
 const next=g.worn.slice();if(t&&!on&&!feedback)next[kind]=t.id;
 locationArgs=[kind,t?.id||0];
 const slots=G.tool.map((name,i)=>{
  const item=equipped[i];
  return '<button class="beltItem7 '+(i===kind?'sel7':'')+'" aria-pressed="'+(i===kind)+'" data-do="gear6:'+i+'">'+
   (item?gearArt7(item):'<span class="ghost7">'+miniature(i,0)+'</span>')+
   '<span>'+name+'<small>'+(item?G.grade[item.r]:'空位')+'</small></span></button>'
 }).join('');
 const cells=Array.from({length:6},(_,i)=>{
  const it=list[i];if(!it)return '<span class="empty7" aria-hidden="true"></span>';
  const held=g.worn[kind]===it.id,sel=it.id===t.id;
  return '<button data-do="item7:'+it.id+'" aria-pressed="'+sel+'" aria-label="'+G.grade[it.r]+itemName7(it)+(held?' 已装备':'')+'" class="cube7 rank7'+it.r+(sel?' sel7':'')+(held?' held7':'')+'">'+gearArt7(it)+(held?'<em>✓</em>':it.id>g.seen?'<em>新</em>':'')+'</button>'
 }).join('');
 let info='';
 if(t){
  const line=k=>'<div><span>'+areas7[k]+'</span><b>+'+t.points[k]+unit7(k)+'</b></div>';
  info='<div class="inspect7"><div class="stand7">'+gearArt7(t,true)+'<small>拖动旋转</small></div><div class="spec7">'+badge(G.grade[t.r],'q'+t.r)+'<span class="state7">'+(on?'已装备':'待装备')+'</span><h3>'+itemName7(t)+'</h3>'+line(kind)+line(t.extra)+'</div></div>'
 }else{
  const n=[1,2,3].find(i=>G.roll(s,g.drops+i).kind===kind);
  info='<div class="noGear7">还没有'+G.tool[kind]+'<small>'+(g.drops+n<=72?'再获得 '+n+' 件装备即可收集':'')+'</small></div>'
 }
 const command=on?'卸下':equipped[kind]?'替换装备':'装备';
 const foot=(g.bag.length>1?btn('loadouts7',ico('star')+'快速搭配'):btn('back','返回'))+(t?btn('wear6:'+t.id,command,on?'linebtn':'primary'):btn('close','继续经营','primary'));
 panel('随身装备','<div class="belt7">'+slots+'</div>'+info+
  '<div class="caption7" role="status"><b>'+(feedback||(t&&!on?'换装后总加成':'当前总加成'))+'</b><small>含等级与成就</small></div>'+compareKit7(next)+
  '<div class="caption7"><b>背包 · '+G.tool[kind]+'</b><small>'+list.length+' / 6</small></div><div class="bag7">'+cells+'</div>'+
  '<details><summary>如何收集装备</summary>'+note('升级、第 4 枚起的每枚勋章、在租峰值每满 4 套会掉落装备，最多 72 件。空槽自动装备。每类保留 6 件，满时淘汰较弱的未佩戴装备。')+note('好房和好租客按相对比例提高已解锁的稀有及以上概率，最多各 30%。议价最多加 14 点。')+'</details>',
  (s.demo6?'试玩 · ':'')+'Lv.'+G.level(s)+' · 已装备 '+g.worn.filter(Boolean).length+' / 3',foot);
 if(g.seen<g.drops){g.seen=g.drops;P.save(s);profile6()}
}
function loadouts7(){
 if(!G.active(s))return back();
 const body=[0,1,2].map(i=>{
  const plan=G.plan(s,i),same=plan.every((v,k)=>v===s.growth.worn[k]);
  const models=plan.map((id,k)=>id?gearArt7(G.roll(s,id)):'').join('');
  return '<div class="combo7"><div class="caption7"><b>'+['找房优先','找人优先','议价优先'][i]+'</b><span>'+models+'</span>'+btn('apply7:'+i,same?'当前搭配':'使用','linebtn',same)+'</div>'+compareKit7(plan)+'</div>'
 }).join('');
 panel('快速搭配',body,'预览搭配后的总加成与变化',btn('back','回到背包')+btn('close','继续经营','primary'))
}
function gearCommand7(k,id){
 if(!['gear6','item7','wear6','apply7'].includes(k))return false;
 if(!G.active(s))return true;
 const g=s.growth;
 if(k==='gear6'){if(screenName==='gear6')go('gear6',id);else openPage('gear6',id);return true}
 if(k==='apply7'&&screenName==='loadouts7'&&areas7[id]){
  const next=G.plan(s,id);g.worn=next;P.save(s);sound('new');
  if(prev.at(-1)?.[0]==='gear6')prev.pop();
  go('gear6',next[id]?id:-1,0,['找房','找人','议价'][id]+'搭配已生效');return true
 }
 if(screenName!=='gear6'||!g.bag.includes(id))return true;
 const t=G.roll(s,id);
 if(k==='item7')go('gear6',t.kind,id);
 if(k==='wear6'&&locationArgs[1]===id){
  const before=g.worn[t.kind];
  if(G.equip(s,id)){P.save(s);sound('new');go('gear6',t.kind,id,before===id?'已卸下':before?'已替换':'装备成功')}
 }
 return true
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
 (G.active(s)?kitLink7(g.drops>g.seen?'新装备入袋':'随身装备 · '+g.worn.filter(Boolean)+' / 3'):note('同时出租 2 套并升到 Lv.3，获得第一件装备。'))+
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
 Numbers8.html($('place6'),'<span><b>'+FRONTAGES[c]+'</b>　'+(local.length?T.local(s,c)+' 套在租':'尚未签约')+'</span>'+(s.trial||s.biz.lesson?btn('return',s.demo6?'预览 · 回原档':'回原档','chip'):'')+(!P.storage()?badge('临时档'):''));
 const rescue=!s.deals.length&&s.money<8100&&s.signed?btn('rescue','临时接单 +¥580','quickLine'):'';
 const subtitle=welcome?'花钱找房、找人，配成一对就能签约。':line;
 Numbers8.html($('actions6'),`<div class="intro6">
  <div class="between"><span class="sub6">${first?'第一单 · 二房东':'第 '+num(s.month+1)+' 月　·　'+levelTitle()}</span>${btn('guide',ico('book')+'经营路线','how6')}</div>
  <h1>${title}</h1><p>${subtitle}</p>
  ${first?'<div class="steps6">'+[[p,'找房'],[x,'找人'],[false,'签约收租']].map(([ok,n],i)=>'<span class="'+(ok?'got6':'')+'"><b>'+(ok?'✓':i+1)+'</b>'+n+'</span>').join('')+'</div>':''}
  ${seek?'':btn(act,ico('key')+cta,'primary decide6')}
  ${rescue}
  </div><div class="pick6">${actions}</div>
  <div class="tail6">${welcome?'租客月租 − 房东月租 − 开支 = 你的租差':first?nextLock():!can?'已转租 '+s.subbed+' / 2　·　累计净租 <b id="earned4">'+cash(s.earned)+'</b> / ¥1,000':can?newsStrip(c):''}</div>`);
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
