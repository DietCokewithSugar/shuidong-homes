// A listing, a signed contract and a completed job intentionally use different headlines.
// Monthly property amounts always precede portfolio-level management fees.
let refitCamera=null,refitBefore=false,workReceipt=null;
const rent7=b=>b.gross-b.vacancy+b.guest;
const delta7=v=>(v<0?'−':v>0?'+':'')+full(Math.abs(v));
function income7(b,heading,subtitle=''){
 return '<div class="income7"><div><span>'+heading+'</span><strong>'+full(b.net)+'</strong></div><div><span>月租实收'+(subtitle?' · '+subtitle:'')+'</span><b>'+full(rent7(b))+'</b></div></div>'
}
function renter7(p,x,cmd='',status='已入住'){
 const empty=E.own(p)?'自动招租':'待匹配租客';
 const hint=!x?(E.own(p)?'可再安排合适的租客':'配对后才可签约'):x.legacy?'沿用原租约':
  '偏好'+TRAITS[x.f]+' · '+(V.fit(p,x)?'已契合':p.attrs[x.f]+'/70');
 const cap=x?'<b>'+esc(x.name)+'</b><small>'+status+'</small>':'<b>'+empty+'</b>';
 const label=cmd.startsWith('seek')?'找人':cmd.startsWith('choose')?(x?'换租客':'选租客'):cmd.startsWith('pick')?'换租客':'';
 const extra=x?'<small>每月加租</small><b>+'+full(V.extra(p,x))+'</b>':'';
 const body=(x?face(x.face):iconPerson())+'<span class="who7">'+cap+'<small>'+hint+'</small></span><span class="guest7">'+extra+'</span>'+(label?'<strong>'+label+'</strong>':'');
 return cmd?btn(cmd,body,'renter7'):'<div class="renter7">'+body+'</div>'
}
function room7(p,x){
 return '<div class="profile5"><div class="modelColumn5">'+house(p,'house5')+'</div>'+radar5(p,x?.f??-1)+'</div>'
}
function accounting7(p,b,extra=''){
 return '<details><summary>收支明细</summary>'+incomeBar(b)+'<div class="ledger">'+netRows(b)+'</div>'+extra+'</details>'
}
function outcome7(title,line){
 return '<div class="stamp7" role="status"><span>'+ico('check')+'</span><div><b>'+title+'</b><small>'+line+'</small></div></div>'
}
function jobHistory7(p){
 if(!p.ren.length)return '';
 return '<details><summary>装修记录 · '+p.ren.length+' 项</summary>'+p.ren.map(k=>{
  const a=p.jobs7?.find(j=>j.k===k);
  return '<div class="log7">'+fixture(k)+'<b>'+M.works[k]+'</b><span>'+(a?'花费 '+full(a.cost)+'<strong>月净租 '+delta7(a.after-a.before)+'</strong>':'已完工')+'</span></div>'
 }).join('')+'</details>'
}
function jobOptions7(p){
 const old=E.bill(p),total=E.totals(s);
 return M.works.map((name,k)=>{
  const u=E.improve(s,p,k);
  if(!u)return {k,name};
  const bill=E.bill(u.p),diff=bill.net-old.net;
  return {k,name,u,bill,diff,inc:E.pooled(total.before+diff)-total.net,link:p.tags.some(t=>t%6===k),pair:M.pairs(u.p)>M.pairs(p),match:bill.guest>old.guest}
 })
}
function rise7(before,after,done=false){
 const d=after-before;
 return '<div class="rise7 '+(String(after).length>=6?'large7':'')+'" role="status"><div><small>原月净租</small><b>'+full(before)+'</b></div><span class="chev7" aria-hidden="true">'+ico('right')+'</span><div><small>'+(done?'当前':'预计')+'月净租</small><strong>'+full(after)+'</strong></div><em>'+delta7(d)+'<small>每月</small></em></div>'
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
  panel('装修已满',income7(E.bill(p),'当前月净租')+room7(p,p.client)+fitted(p)+jobHistory7(p),label(p)+' · '+p.lv+' 项已完成',btn('back','回到房产','primary'));return
 }
 const opt=options[refitChoice]?.u?options[refitChoice]:best;
 const {k,u,inc,bill}=opt,t=u.p,b=E.bill(p);refitChoice=k;
 const style=M.styles.findIndex(a=>a.includes(k)),plus=M.styles[style].find(x=>x!==k);
 const effect=opt.match?'租客契合，额外加租 '+delta7(bill.guest-b.guest):opt.pair?'凑齐「'+M.theme[style]+'」':opt.link?'与房屋词条契合':p.lv+1<T.max(p)?'搭配'+M.works[plus]+'可成套':'最后一个装修位';
 const slots=options.map(a=>{
  const done=p.ren.includes(a.k),selected=k===a.k;
  return '<button class="job7 '+(selected?'sel7':'')+'" data-do="tryfit:'+a.k+'" aria-pressed="'+selected+'" '+(!a.u?'disabled':'')+'>'+
   fixture(a.k)+'<span><b>'+a.name+'</b><small>'+(done?'✓ 已完工':delta7(a.diff)+'/月')+'</small></span>'+
   (a.match||a.pair||a===best?'<em>'+(a.match?'契合':a.pair?'成套':'优选')+'</em>':'')+'</button>'
 }).join('');
 const recovery=inc>0?'约 '+Math.ceil(u.cost/inc)+' 个月回本':'暂无回本期';
 const desc='<div class="summary7"><b>'+TRAITS[k]+' '+p.attrs[k]+' → '+t.attrs[k]+'</b><span>'+effect+'</span></div>';
 const payout=inc!==opt.diff?'扣管理费后实增 '+delta7(inc)+'/月':'月租实收 '+full(rent7(b))+' → '+full(rent7(bill));
 panel('装修预览',rise7(b.net,bill.net)+bench7(p,t,k,refitBefore,false)+desc+
  '<div class="jobs7">'+slots+'</div><div class="payoff7"><span>'+payout+'</span><b>'+recovery+'</b></div>'+
  '<details><summary>装修搭配</summary>'+M.styles.map((v,i)=>flex(M.theme[i],v.map(n=>M.works[n]).join(' ＋ '),v.every(n=>t.ren.includes(n))?'green':'')).join('')+note('切换项目免费。点安装后付款，永久占用一个装修位。回本时间按扣除公司管理费后的净增估算。')+'</details>'+jobHistory7(p),
  (s.demo6?'试玩 · ':'')+label(p)+' · 已装 '+p.lv+'/'+T.max(p),wallet()+payBtn('up:'+id+':'+k,'安装'+M.works[k]+' '+full(u.cost),u.cost));hud()
}
function complete7(){
 const q=workReceipt,p=s.deals.find(x=>x.id===q?.before.id);if(!p)return closePage();
 const {before,k,inc,cost,loot}=q,old=E.bill(before),b=E.bill(p),again=p.lv<T.max(p);
 const change=b.guest-old.guest;
 panel('装修成功',outcome7(M.works[k]+'已完工','已支付 '+full(cost)+' · '+TRAITS[k]+' '+before.attrs[k]+' → '+p.attrs[k])+
  rise7(old.net,b.net,true)+bench7(before,p,k,refitBefore,true)+
  '<div class="payoff7"><span>月租实收 '+full(rent7(old))+' → '+full(rent7(b))+'</span><b>'+(inc!==b.net-old.net?'扣费后 '+delta7(inc)+'/月':inc>0?'约 '+Math.ceil(cost/inc)+' 月回本':'')+'</b></div>'+
  renter7(p,p.client,'',change>0?'新达成偏好':'已入住')+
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
 if(!opt?.u||!E.upgrade(s,id,+y)){toast('尚未装修，请核对余额和剩余位置');return true}
 const p=s.deals.find(h=>h.id===id);
 mode=p.mode;featured=id;refitChoice=-1;refitBefore=false;
 if(prev.at(-1)?.[0]==='receipt4')prev=[];
 commit(null,'new');
 workReceipt={before,k:+y,cost:opt.u.cost,inc:opt.inc,loot:s.growth.drops-n,reward:GOALS.slice(goal,s.goal).reduce((n,g)=>n+g[3],0)};
 go('complete7');return true
}
