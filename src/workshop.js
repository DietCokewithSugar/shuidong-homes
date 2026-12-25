// A listing, a signed contract and a completed job intentionally use different headlines.
// Keep the monthly ledger intact. Compare actual changes to take-home income in seconds.
let refitCamera=null,refitBefore=false,workReceipt=null;
const rent7=b=>b.gross-b.vacancy+b.guest;
const delta7=v=>(v<0?'−':v>0?'+':'')+full(Math.abs(v));
const basis13=p=>(s.biz?.gift13===p.id?0:p.paid)+(p.renCost||0);
function income7(b,p){
 const rate=ownedRate13(b.net),cost=p?basis13(p):0;
 const recovery=cost?'<div><span>按当前收益回本</span><b>'+payback13(cost,rate)+'</b></div>':
  p&&s.biz?.gift13===p.id?'<div><span>签约金</span><b>街坊赠租</b></div>':'';
 return '<div class="income7"><div><span>本房收益</span><strong>'+gain11(rate)+'</strong></div>'+recovery+'</div>'
}
function renter7(p,x,cmd='',status='已入住'){
 const empty=E.own(p)?'自动招租':'待匹配租客';
 const hint=!x?'':x.legacy?'沿用原租约':
  '偏好'+TRAITS[x.f]+' · '+(V.fit(p,x)?'已契合':p.attrs[x.f]+'/70');
 const cap=x?'<b>'+esc(x.name)+'</b>'+(status&&status!=='已入住'?'<small>'+status+'</small>':''):'<b>'+empty+'</b>';
 const label=cmd.startsWith('seek')?'找人':cmd.startsWith('choose')?(x?'换租客':'选租客'):cmd.startsWith('pick')?'换租客':'';
 const extra=x?'<b>'+gain11(ownedRate13(V.extra(p,x)))+'</b>':'';
 const body=(x?face(x.face):iconPerson())+'<span class="who7">'+cap+'<small>'+hint+'</small></span><span class="guest7">'+extra+'</span>'+(label?'<strong>'+label+'</strong>':'');
 return cmd?btn(cmd,body,'renter7'):'<div class="renter7">'+body+'</div>'
}
function room7(p,x){
 return '<div class="profile5"><div class="modelColumn5">'+house(p,'house5')+'</div>'+radar5(p,x?.f??-1)+'</div>'
}
function accounting7(p,b,extra=''){
 return '<details><summary>月度收支明细</summary>'+incomeBar(b)+'<div class="ledger">'+netRows(b)+'</div>'+extra+note('每秒收益按总收入的变化计算，已计管理费、门店分红和自动带看。月账仅列本房收支。')+'</details>'
}
function outcome7(title,line){
 return '<div class="stamp7" role="status"><span>'+ico('check')+'</span><div><b>'+title+'</b><small>'+line+'</small></div></div>'
}
function jobHistory7(p){
 if(!p.ren.length)return '';
 return '<details><summary>装修记录 · '+p.ren.length+' 项</summary>'+p.ren.map(k=>{
  const a=p.jobs7?.find(j=>j.k===k);
  return '<div class="log7">'+fixture(k)+'<b>'+M.works[k]+'</b><span>'+(a?'花费 '+full(a.cost)+'<strong>'+(a.per13!=null?gain11(a.per13):'当时月增 '+delta7(a.after-a.before))+'</strong>':'已完工')+'</span></div>'
 }).join('')+'</details>'
}
function jobOptions7(p){
 const old=E.bill(p);
 return M.works.map((name,k)=>{
  const u=E.improve(s,p,k);
  if(!u)return {k,name};
  const bill=E.bill(u.p),diff=bill.net-old.net;
  return {k,name,u,bill,diff,inc:E.gain(s,diff),link:p.tags.some(t=>t%6===k),pair:M.pairs(u.p)>M.pairs(p),match:p.client&&!V.fit(p,p.client)&&V.fit(u.p,p.client)}
 })
}
function rise7(before,inc,done=false){
 const after=before+inc;
 const wide=speed11(after).length>=6||speed11(before).length>=6;
 return '<div class="rise7 '+(wide?'large7':'')+'" role="status"><div><small>原收益</small><b>'+speed11(before)+'/秒</b></div><span class="chev7" aria-hidden="true">'+ico('right')+'</span><div><small>'+(done?'当前':'预计')+'收益</small><strong>'+speed11(after)+'/秒</strong></div><em>'+gain11(inc)+'</em></div>'
}
function payoff7(cost,inc){
 return '<div class="payoff7"><span>装修费 '+cash(cost)+'</span><b>'+(inc>0?payback13(cost,inc)+'回本':'暂无回本期')+'</b></div>'
}
function bench7(before,after,k,original,done){
 const p=original?before:after;
 return '<div class="bench7"><div class="profile5"><div class="modelColumn5">'+house(p,'house5')+'</div>'+radar5(p,k,original?null:before)+'</div>'+
 '<div class="toggle7">'+['装修前',done?'已完工':'预览效果'].map((n,i)=>'<button data-do="compare7:'+i+'" aria-pressed="'+(i===+!original)+'">'+n+'</button>').join('')+'</div></div>'
}
function improve(id){
 const p=s.deals.find(x=>x.id===id);if(!p)return back();
 const options=jobOptions7(p),best=options.filter(x=>x.u).sort((a,b)=>b.inc-a.inc||b.diff-a.diff)[0];
 if(!best){
  panel('装修已满',income7(E.bill(p),p)+room7(p,p.client)+fitted(p)+jobHistory7(p),label(p)+' · '+p.lv+' 项已完成',btn('back','回到房产','primary'));return
 }
 const opt=options[refitChoice]?.u?options[refitChoice]:best;
 const {k,u,inc}=opt,t=u.p,b=E.bill(p);refitChoice=k;
 const style=M.styles.findIndex(a=>a.includes(k)),plus=M.styles[style].find(x=>x!==k);
 const effect=opt.match?'达成租客偏好，租金提高':opt.pair?'凑齐「'+M.theme[style]+'」':opt.link?'与房屋词条契合':p.lv+1<T.max(p)?'搭配'+M.works[plus]+'可成套':'最后一个装修位';
 const slots=options.map(a=>{
  const done=p.ren.includes(a.k),selected=k===a.k;
  return '<button class="job7 '+(selected?'sel7':'')+'" data-do="tryfit:'+a.k+'" aria-pressed="'+selected+'" '+(!a.u?'disabled':'')+'>'+
   fixture(a.k)+'<span><b>'+a.name+'</b><small>'+(done?'✓ 已完工':gain11(a.inc))+'</small></span>'+
   (a.match||a.pair||a===best?'<em>'+(a.match?'契合':a.pair?'成套':'优选')+'</em>':'')+'</button>'
 }).join('');
 const desc='<div class="summary7"><b>'+TRAITS[k]+' '+p.attrs[k]+' → '+t.attrs[k]+'</b><span>'+effect+'</span></div>';
 panel('装修预览',rise7(ownedRate13(b.net),inc)+bench7(p,t,k,refitBefore,false)+desc+
  '<div class="jobs7">'+slots+'</div>'+payoff7(u.cost,inc)+
  '<details><summary>装修搭配</summary>'+M.styles.map((v,i)=>flex(M.theme[i],v.map(n=>M.works[n]).join(' ＋ '),v.every(n=>t.ren.includes(n))?'green':'')).join('')+note('安装占用一个装修位。回本时间按装修费除以每秒增收估算，已计管理费、分红和自动带看。')+'</details>'+jobHistory7(p),
  (s.demo6?'试玩 · ':'')+label(p)+' · 已装 '+p.lv+'/'+T.max(p),trade11('up:'+id+':'+k,'安装',u.cost,inc));hud()
}
function complete7(){
 const q=workReceipt,p=s.deals.find(x=>x.id===q?.before.id);if(!p)return closePage();
 const {before,k,inc,cost,loot}=q,again=p.lv<T.max(p);
 const matched=p.client&&V.fit(p,p.client)&&!V.fit(before,p.client);
 panel('装修成功',outcome7(M.works[k]+'已完工','已支付 '+full(cost)+' · '+TRAITS[k]+' '+before.attrs[k]+' → '+p.attrs[k])+
  rise7(q.prior,inc,true)+bench7(before,p,k,refitBefore,true)+
  payoff7(cost,inc)+
  renter7(p,p.client,'',matched?'新达成偏好':'已入住')+
  (q.reward?'<div class="promotion5">章节奖励 +'+full(q.reward)+'</div>':'')+
  (loot?kitLink7('获得装备 ×'+loot):'')+
  '<div class="summary7"><b>已装 '+p.lv+' / '+T.max(p)+'</b><span>'+(again?'还可装修 '+(T.max(p)-p.lv)+' 项':'所有装修位已用完')+'</span></div>'+
  jobHistory7(p),label(p)+' · 租金已更新',
  (again?btn('improve:'+p.id,'继续装修'):btn('close','回到街区'))+btn('done7:'+p.id,'查看房产','primary'))
}
function workCommand7(k,id,y){
 if(k==='improve'){
  refitChoice=-1;refitCamera=null;refitBefore=false;
  if(screenName==='complete7'){go('improve',id);return true}
  return false
 }
 if(k==='tryfit'){
  if(screenName==='improve'&&M.works[id]){refitChoice=id;refitBefore=false;refresh()}return true
 }
 if(k==='compare7'){
  if(['complete7','improve'].includes(screenName)){refitBefore=id===0;refresh()}return true
 }
 if(k==='done7'){
  if(screenName!=='complete7')return true;
  if(prev.at(-1)?.[0]==='manage')back();else go('manage',id);return true
 }
 if(k!=='up')return false;
 if(screenName!=='improve'||locationArgs[0]!==id||refitChoice!==+y)return true;
 const before=s.deals.find(p=>p.id===id),opt=before&&jobOptions7(before)[+y],n=s.growth.drops,goal=s.goal;
 const prior=before&&ownedRate13(E.bill(before).net);
 if(!opt?.u||!E.upgrade(s,id,+y)){toast('尚未装修，请核对余额和剩余位置');return true}
 const p=s.deals.find(h=>h.id===id);
 mode=p.mode;featured=id;refitChoice=-1;refitBefore=false;
 if(prev.at(-1)?.[0]==='receipt4')prev=[];
 commit(null,'new');
 workReceipt={before,prior,k:+y,cost:opt.u.cost,inc:opt.inc,loot:s.growth.drops-n,reward:GOALS.slice(goal,s.goal).reduce((n,g)=>n+g[3],0)};
 go('complete7');return true
}
