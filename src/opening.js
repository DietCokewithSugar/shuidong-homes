// Reveal is a presentation of one saved draw. No timers can buy or reroll anything.
let showing=null;
const rarPct=n=>Number((n/100).toFixed(2))+'%';
function rankNote(){
 const k=V.rank(s),next=V.levels[k+1],base=V.levels[k];
 const clue=['优选概率提升','稀有概率提升','开放典藏','开放传世','传世概率提升','达到最高概率'][k];
 return `<div class="rise5"><div><b>在租峰值 ${s.biz.record} 套</b><small>${next?'到 '+next+' 套 · '+clue:'全部品质已开放'}</small></div>${prog(s.biz.record-base,next?next-base:1).replace('width:0%',next?'width:0%':'width:100%')}</div>`
}
function chanceTable(k=-1){
 const rows=V.channels.map((_,j)=>V.weights(s,j,k));
 return '<table class="chance4"><thead><tr><th>品质</th><th>朋友</th><th>网络</th><th>中间商</th></tr></thead><tbody>'+RAR.map((n,i)=>'<tr><td>'+n+'</td>'+rows.map(w=>'<td>'+rarPct(w[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function seek4(k){
 if(k===2&&!V.permit(s))return back();
 const b=s.biz,pity=b.pity[k],guarantee=RAR[V.floor(s)],human=k===1;
 panel(['找房','找人','找产权房'][k],rankNote()+(s.signed?'<div class="boost6">'+ico('star')+(human?'好租客':'好房')+'概率相对 +'+G.boost(s).total[+human]+'%</div>':'')+
 `<div class="channels4">${V.channels.map((n,j)=>{
  const r=V.reason(s,k,j),[base,percent]=V.rate(s,k,j);
  return channelsMarkup(k,n,j,r,pity===7?'本次至少'+guarantee+' · '+RAR[base]+'以上 '+percent+'%':RAR[base]+'及以上 '+percent+'%',percent)
 }).join('')}</div>
 <div class="pity4"><span>${guarantee}保底</span>${band(pity,8)}<strong>${8-pity} 次内</strong></div>
 ${k===2?flex('急售保底','再找 '+(5-b.dry)+' 次内','small'):''}
 <details><summary>本次概率与费用</summary>${chanceTable(k)}
 ${note('每次找一个，签约另付。转租、租客、产权房分别保底。最高在租 2、4、8、15 套时，中间商优惠 15%、30%、40%、45%。退租不降档。') }
 ${k===2?note('本城在租满 3 套后，非急售时有 20% 机会发现尚未收集、当前可出的本地独家房。'):''}</details>`,'',btn(human?'contacts':'market',human?'已认识 '+V.pool(s).length+' 人':'已找到 '+leads().length+' 套','linebtn'));
 $('panelBody').dataset.rank6=G.level(s);hud()
}
function channelsMarkup(k,n,j,r,tag,percent){
 return `<button class="channel4" data-do="roll4:${k}:${j}" data-cost4="${j}" ${r?'disabled':''}><span class="source4 s${j}">${[iconPerson(),ico('code'),ico('key')][j]}</span><span class="grow"><strong>${n}${V.discount(s,j)?' <small class="deal6">省'+V.discount(s,j)+'%</small>':''}</strong><small>${tag}</small><span class="rate4"><i style="width:${percent}%"></i></span></span><em>${r||'支付 '+full(V.fee(s,k,j))}</em></button>`
}
function radar5(p,focus=-1,old){
 const pt=(k,r)=>[120+Math.sin(k*Math.PI/3)*r,103-Math.cos(k*Math.PI/3)*r];
 const points=f=>TRAITS.map((_,k)=>pt(k,69*f(k)).map(n=>n.toFixed(2)).join(',')).join(' ');
 const labels=[[120,16],[206,59],[206,147],[120,191],[34,147],[34,59]];
 const desc=TRAITS.map((a,i)=>a+' '+p.attrs[i]).join('，');
 return `<svg viewBox="0 0 240 208" class="radar5" role="img" aria-label="${desc}"><title>${desc}</title>
 ${[1,.75,.5,.25].map((d,i)=>`<polygon points="${points(()=>d)}" fill="${i%2?'#fbf9f1':'#f2eddf'}" stroke="#c7bfad" stroke-width="1.15"/>`).join('')}
 ${TRAITS.map((_,i)=>'<path d="M120 103L'+pt(i,69).join(' ')+'" stroke="#d2ccbd" stroke-dasharray="3 3"/>').join('')}
 ${old?'<polygon points="'+points(k=>old.attrs[k]/100)+'" fill="none" stroke="#a07149" stroke-dasharray="4 3" stroke-width="2.2"/>':''}
 <polygon points="${points(k=>p.attrs[k]/100)}" fill="#50ab8a" fill-opacity=".36" stroke="#15654e" stroke-width="2.8" stroke-linejoin="round"/>
 ${TRAITS.map((name,k)=>{
 const [x,y]=labels[k],pt1=pt(k,69*p.attrs[k]/100),hit=focus===k;
 return `<g fill="${hit?'#a95015':'#353d35'}"><circle cx="${pt1[0]}" cy="${pt1[1]}" r="${hit?5:3.5}" fill="${hit?'#ea972e':'#176450'}" stroke="#f8f7ed" stroke-width="1.3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-weight="${hit?850:500}">${name}<tspan dx="3" font-weight="800">${p.attrs[k]}</tspan></text></g>`
 }).join('')}</svg>`
}
const homeType=p=>p.starter?(p.t?'老公房':'旧开间'):TYPE[p.t][0];
function preference5(p,x){
 if(!x||x.legacy)return '';
 const k=x.f,v=p.attrs[k],can=v>=53&&!p.ren.includes(k)&&p.lv<T.max(p);
 if(p.paid&&!p.contract13)return '<div class="match5">'+esc(x.name)+'喜欢'+TRAITS[k]+' · '+v+' 分　按原租约加租</div>';
 const text=V.fit(p,x)?'合拍 · 净租 ×1.5':can?'装「'+M.works[k]+'」可合拍':'达到 70 分，净租 ×1.5';
 return '<div class="match5">'+esc(x.name)+'喜欢'+TRAITS[k]+' · '+v+' / 70　'+text+'</div>'
}
function focus13(p,x){
 const k=x?.f??p.attrs.indexOf(Math.max(...p.attrs)),score=p.attrs[k];
 const label=x?'租客喜欢':'房屋亮点';
 return '<div class="profile5"><div class="modelColumn5">'+house(p,'house5')+'</div>'+
  '<div class="focus13"><small>'+homeType(p)+' · '+p.area+'㎡</small><b>'+label+' · '+TRAITS[k]+'</b>'+
  '<div><strong>'+score+'</strong> 分</div>'+prog(score,100)+
  '<span>'+(x&&V.fit(p,x)?'合拍 · 净租 ×1.5':x?'还差 '+(70-score)+' 分合拍':'达到 70 分可合拍')+'</span></div></div>'
}
function otherTraits13(p,x){
 return '<details class="traits13"><summary>全部属性 · '+RAR[p.r]+'</summary>'+radar5(p,x?.f??-1)+
  (p.tags.length?'<div class="propTags5">'+sealTags(p)+'</div>':'')+'</details>'
}
function profile5(p,x=null,hideHint=false){
 return `<div class="profile5"><div class="modelColumn5">${house(p,'house5')}</div>${radar5(p,x?.f??-1)}</div>
 <div class="propHead5">${rarityStamp(p)}<strong>${homeType(p)} · ${p.area}㎡</strong>${p.units>1?badge(p.units+' 套'):''}</div>
 ${p.tags.length?'<div class="propTags5">'+sealTags(p)+'</div>':''}
 ${hideHint?"":preference5(p,x)}`
}
function openingSparks(r){
 const count=[0,7,16,28,42][r];
 return Array.from({length:count},(_,i)=>{
  const angle=i*2.399,dist=32+(i*23%35),x=Math.cos(angle)*dist,y=Math.sin(angle)*dist;
  return `<i style="--dx:${x.toFixed(2)}cqw;--dy:${y.toFixed(2)}cqw;--dt:${(i%8)*.065}s;--sz:${5+i%5*2}px;--spin:${(i%2?1:-1)*(40+i*3)}deg"></i>`
 }).join('')
}
function keyBox5(person){
 return `<div class="packet5"><div class="paper5"></div><div class="flap5"></div><div class="seal5">${person?iconPerson():ico('key')}</div></div>`
}
function chime5(semitone,duration=.32){
 if(!s.sound||!context||context.state!=='running')return;
 try{
 const t=context.currentTime,f=392*2**(semitone/12);
 for(let n of [1,2,3]){
  const g=context.createGain(),o=context.createOscillator();o.frequency.value=f*n;
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(.042/n**2,t+.012);g.gain.exponentialRampToValueAtTime(.00001,t+duration/n);
  o.connect(g);g.connect(context.destination);o.start(t);o.stop(t+duration+.01)
 }
 }catch{}
}
function endOpening(){
 if(!showing)return;
 for(const handle of showing.timers)clearTimeout(handle);
 showing=null
}
function finish5(){
 if(!showing)return;
 const {k,q,preview}=showing;
 endOpening();
 if(preview){preview();return}
 const only=k!==2&&Match9.only(s,k===0?q.id:0,k===1?q.id:0);
 if(only)return go('view',only.p.id,only.x.id);
 go(k===1?'human':'view',q.id)
}
function perform5(q,k,preview=null){
 endOpening();
 const who=k===1,r=q.r,reduce=s.quiet||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const title=who?esc(q.name):shortLabel(q),kind=who?esc(q.job):homeType(q)+' · '+q.area+'㎡';
 const tags=who?[[TRAITS[q.f]+'偏好',false],['租金 +'+pctRate(V.premium(q)),r>=2]]:q.tags.map(i=>[M.tags[i],i>=6]).sort((a,b)=>Number(a[1])-Number(b[1]));
 const open=[380,470,680,870,1090][r],step=who?340:r>=3?540:370;
 const pop=open+(r>=3?720:460),done=pop+(tags.length?step*(tags.length-1)+450:360);
 const run=showing={q,k,preview,timers:[]};
 const later=(t,f)=>run.timers.push(setTimeout(()=>{if(showing===run)f()},reduce?0:t));
 screenName='opening';locationArgs=[];modal.dataset.page='opening';modal.classList.remove('wide');
 $('sheet').innerHTML=`<div class="pull5 ql${r} ${reduce?'calm5':''}" style="--cue:${open}ms">
 <div class="pullTop5"><span>${preview?'演出预览 · 不计入存档':CITY[q.c].name+'　·　'+V.channels[q.j??q.channel]}</span>${btn('skip5','跳过','skip5')}${!preview&&!who&&q.signature==null?star8(q):''}</div>
 <div class="pullTitle5"><div class="quality5">${r===4?'★　★　★　':''}${RAR[r]}${who?'租客':k===0?'转租房':'房产'}${r===4?'　★　★　★':''}</div>
 <h2 id="dialogTitle">${title}</h2><span>${kind}</span></div>
 <div class="stage5"><div class="world5"><div class="rays5"></div><div class="halo5"></div>
 <div class="ring5"><span></span><span></span><span></span><span></span></div>
 <div class="sparks5">${openingSparks(r)}</div><div class="prize5">${who?'<div class="portraitMedal5">'+face(q.face,'actor5')+'</div>':house(q,'tower5')}</div>
 <div class="shine5"></div>${keyBox5(who)}</div></div>
 <div class="pullFooter5"><div class="surprises5" aria-live="polite">${tags.map(()=>'<span class="token5" aria-hidden="true">☆</span>').join('')}</div>
 <div class="cue5" role="status">${who?'打开名片':'拆封房源'}</div>
 ${btn('skip5',preview?'其他品质':who?'查看租客':'查看房子','enter5')}</div>
 </div>`;
 if(!modal.open)modal.showModal();District.release();District.models();
 const stage=$('sheet').querySelector('.pull5'),cue=stage.querySelector('.cue5'),slots=stage.querySelectorAll('.token5');
 stage.querySelector('.skip5').focus({preventScroll:true});
 chime5(-5,.18);
 if(r>=2)later(open*.49,()=>chime5(0));
 later(open,()=>{stage.classList.add('opened5');cue.textContent=tags.length?(who?'租客偏好':'房产词条'):'已揭晓';chime5([2,4,7,9,12][r],.7)});
 if(r>2)later(open+115,()=>chime5(r===4?19:12,.68));
 tags.forEach(([t,gold],i)=>later(pop+i*step,()=>{
  slots[i].classList.add('exposed5');slots[i].classList.toggle('gold5',gold);slots[i].removeAttribute('aria-hidden');slots[i].textContent=(gold?'★ ':'')+t;
  chime5((gold?14:7)+i*3,.55)
 }));
 later(done,()=>{
  stage.classList.add('settled5');cue.textContent='';
  const b=stage.querySelector('.enter5');b.focus({preventScroll:true});
  if(!preview&&(r<2||!s.signed))later(reduce?50:r<2?480:1500,finish5)
 })
}
// Previewing a model keeps the running game in memory, even when the browser
// limits storage. The preview never occupies the main, lesson or sandbox slot.
let beforeDemo7=null;
function restoreDemo7(){
 const snapshot=beforeDemo7;
 beforeDemo7=null;
 const disk=P.load(!!snapshot?.trial);
 const main=snapshot&&(!disk||snapshot.stamp>=disk.stamp||snapshot.biz.lesson)?snapshot:disk;
 if(main)swap(main);else toast('暂时无法读取原档，请刷新重试')
}
function enterDraw5(initial=false){
 if(showing)return;
 const demo=location.hash;
 if(['#gear','#renovate','#city','#cities','#chain','#island','#assets','#match','#office','#branch','#medals','#training','#away'].includes(demo)){
  if(!s.demo6){
   beforeDemo7=s;
   if(initial!==true)P.save(s)
  }
  if(['#office','#branch','#medals','#training','#away'].includes(demo)){
   officeSample10(demo!=='#office');
   if(demo==='#away'){
    // Only this temporary sample simulates the player leaving.
    const a=JSON.parse(JSON.stringify(s));a.demo6=false;a.biz.lesson=false;
    Office.order(a,3);Office.toggle(a);a.stamp-=6*60000;Office.settle(a,a.stamp+6*60000);
    a.demo6=true;a.biz.lesson=true;swap(a);showGift11()
   }else openPage(demo==='#medals'?'career':'office10');
   if(demo==='#training')openPage('training11');
   if(demo==='#branch')openPage('branch10')
  }else if(['#cities','#chain','#island'].includes(demo)){
   previewChain12(demo==='#cities'?0:3);
   if(demo!=='#island')openPage(demo==='#cities'?'cities':'chain12')
  }else if(demo==='#match'){
   const a=V.start(6);a.demo6=true;a.biz.lesson=true;
   for(let i=0;i<2;i++){V.search(a,0,0);V.search(a,1,0)}
   swap(a);openPage('pairs9')
  }else if(demo==='#renovate'){
   const a=V.start(1098);a.demo6=true;a.biz.lesson=true;
   const p=V.search(a,0,0),x=V.search(a,1,0);
   E.acquire(a,p.id,E.best(p),x.id);while(E.claim(a)){}
   swap(a);workCommand7('improve',p.id);openPage('improve',p.id)
  }else{
   preview6();
   if(demo==='#assets')openPage('assets');
   if(demo==='#gear'){
    const best=s.growth.bag.map(id=>G.roll(s,id)).sort((a,b)=>b.r-a.r||a.kind-b.kind)[0];
    openPage('gear6',best.kind,best.id)
   }
  }
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  return
 }
 if(location.hash==='#first'){
  if(s.signed&&!s.biz.lesson&&!s.trial){P.save(s);const next=V.start();next.biz.lesson=true;swap(next)}
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  return
 }
}
