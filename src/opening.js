// Reveal is a presentation of one saved draw. No timers can buy or reroll anything.
let showing=null;
const rarPct=n=>Number((n/100).toFixed(2))+'%';
function rankNote(){
 const k=V.rank(s),next=V.levels[k+1],base=V.levels[k];
 const clue=['首单出租后可遇稀有','稀有概率提升','开放典藏','开放传世','传世概率提升','达到最高概率'][k];
 return `<div class="rise5"><div><b>在租峰值 ${s.biz.record} 套</b><small>${next?'到 '+next+' 套 · '+clue:'全部品质已开放'}</small></div>${prog(s.biz.record-base,next?next-base:1).replace('width:0%',next?'width:0%':'width:100%')}</div>`
}
function chanceTable(k=-1){
 const rows=V.channels.map((_,j)=>V.weights(s,j,k));
 return '<table class="chance4"><thead><tr><th>品质</th><th>朋友</th><th>广告</th><th>中间商</th></tr></thead><tbody>'+RAR.map((n,i)=>'<tr><td>'+n+'</td>'+rows.map(w=>'<td>'+rarPct(w[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function seek4(k){
 if(k===2&&!V.permit(s))return back();
 const b=s.biz,pity=b.pity[k],guarantee=RAR[V.floor(s)],human=k===1;
 panel(['找房','找人','找产权房'][k],rankNote()+(s.signed?'<div class="boost6">'+ico('star')+(human?'好租客':'好房')+'概率相对 +'+G.boost(s).total[+human]+'% · 已计入</div>':'')+
 `${V.rank(s)===0?'<div class="early5">'+(human?'开局只会认识常见或优选租客':'开局只有旧开间和老公房')+'</div>':''}<div class="channels4">${V.channels.map((n,j)=>{
  const r=V.reason(s,k,j),[base,percent]=V.rate(s,k,j);
  return channelsMarkup(k,n,j,r,pity===7?'本次至少'+guarantee+' · '+RAR[base]+'以上 '+percent+'%':RAR[base]+'及以上 '+percent+'%',percent)
 }).join('')}</div>
 <div class="pity4"><span>${guarantee}保底</span>${band(pity,8)}<strong>${8-pity} 次内</strong></div>
 ${k===2?flex('急售保底','再找 '+(5-b.dry)+' 次内','small'):''}
 <details><summary>本次概率与费用</summary>${chanceTable(k)}
 ${note('每次获得一条线索，签约另付。在租峰值达 2、4、8、15 套时，中间商费用分别降低 15%、30%、40%、45%。找转租、找人、找产权分别保底，换渠道不影响次数。在租套数按同时出租的最高纪录计算，退租不降档。') }
 ${k===2?note('本城在租满 3 套后，非急售时有 20% 机会发现尚未收集、当前可出的本地独家房。'):''}</details>`,CITY[s.city].name+' · '+['授权转租','租客人脉','产权房源'][k],wallet()+btn(human?'contacts':'market',human?'已认识 '+V.pool(s).length+' 人':'已找到 '+leads().length+' 套','linebtn'));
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
 const text=V.fit(p,x)?'契合加租 +2.5%':can?'装「'+M.works[k]+'」可加租 2.5%':'未契合 · 仍有租客溢价';
 return '<div class="match5">'+esc(x.name)+'喜欢'+TRAITS[k]+' · '+v+' / 70　'+text+'</div>'
}
function profile5(p,x=null,hideHint=false){
 return `<div class="profile5"><div class="modelColumn5">${house(p,'house5')}<small>拖动旋转 · 双指缩放</small></div>${radar5(p,x?.f??-1)}</div>
 <div class="propHead5">${rarityStamp(p)}<strong>${homeType(p)} · ${p.area}㎡</strong>${p.units>1?badge(p.units+' 套'):''}
 ${btn('playback:'+p.id,ico('refresh')+'回放','playback5')}</div>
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
 const {k,q,preview,returnTo}=showing;
 endOpening();
 if(preview){go('theatre',k,q.r);return}
 if(returnTo){go(...returnTo);return}
 go(k===1?'human':'view',q.id)
}
function perform5(q,k,preview=false,returnTo=null){
 endOpening();
 const who=k===1,r=q.r,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const title=who?esc(q.name):shortLabel(q),kind=who?esc(q.job):homeType(q)+' · '+q.area+'㎡';
 const tags=who?[[TRAITS[q.f]+'偏好',false],['租金 +'+pctRate(V.premium(q)),r>=2]]:q.tags.map(i=>[M.tags[i],i>=6]).sort((a,b)=>Number(a[1])-Number(b[1]));
 const open=[380,470,680,870,1090][r],step=who?340:r>=3?540:370;
 const pop=open+(r>=3?720:460),done=pop+(tags.length?step*(tags.length-1)+450:360);
 const run=showing={q,k,preview,returnTo,timers:[]};
 const later=(t,f)=>run.timers.push(setTimeout(()=>{if(showing===run)f()},reduce?0:t));
 screenName='opening';locationArgs=[];modal.dataset.page='opening';modal.classList.remove('wide');
 $('sheet').innerHTML=`<div class="pull5 ql${r} ${reduce?'calm5':''}" style="--cue:${open}ms">
 <div class="pullTop5"><span>${preview?'演出预览 · 不计入存档':returnTo?'回放 · 不扣费':CITY[q.c].name+'　·　'+V.channels[q.j??q.channel]}</span>${btn('skip5','跳过','skip5')}</div>
 <div class="pullTitle5"><div class="quality5">${r===4?'✦　✦　✦　':''}${RAR[r]}${who?'租客':k===0?'转租房':'房产'}${r===4?'　✦　✦　✦':''}</div>
 <h2 id="dialogTitle">${title}</h2><span>${kind}</span></div>
 <div class="stage5"><div class="world5"><div class="rays5"></div><div class="halo5"></div>
 <div class="ring5"><span></span><span></span><span></span><span></span></div>
 <div class="sparks5">${openingSparks(r)}</div><div class="prize5">${who?'<div class="portraitMedal5">'+face(q.face,'actor5')+'</div>':house(q,'tower5')}</div>
 <div class="shine5"></div>${keyBox5(who)}</div></div>
 <div class="pullFooter5"><div class="surprises5" aria-live="polite">${tags.map(()=>'<span class="token5" aria-hidden="true">✧</span>').join('')}</div>
 <div class="cue5" role="status">${who?'打开名片':'拆封房源'}</div>
 ${btn('skip5',preview?'其他品质':returnTo?'返回详情':who?'查看租客':'查看房子','enter5')}</div>
 </div>`;
 if(!modal.open)modal.showModal();District.release();District.models();
 const stage=$('sheet').querySelector('.pull5'),cue=stage.querySelector('.cue5'),slots=stage.querySelectorAll('.token5');
 stage.querySelector('.skip5').focus({preventScroll:true});
 chime5(-5,.18);
 if(r>=2)later(open*.49,()=>chime5(0));
 later(open,()=>{stage.classList.add('opened5');cue.textContent=tags.length?(who?'租客偏好':'房产词条'):'已揭晓';chime5([2,4,7,9,12][r],.7)});
 if(r>2)later(open+115,()=>chime5(r===4?19:12,.68));
 tags.forEach(([t,gold],i)=>later(pop+i*step,()=>{
  slots[i].classList.add('exposed5');slots[i].classList.toggle('gold5',gold);slots[i].removeAttribute('aria-hidden');slots[i].textContent=(gold?'✦ ':'')+t;
  chime5((gold?14:7)+i*3,.55)
 }));
 later(done,()=>{
  stage.classList.add('settled5');cue.textContent='';
  const b=stage.querySelector('.enter5');b.focus({preventScroll:true});
  if(r<2&&!preview&&!returnTo)later(reduce?50:480,finish5)
 })
}
function theatre(k=2,r=4){
 const names=['常见','优选','稀有','典藏','传世'];
 panel('出场动画预览',`<div class="tryScene5">${k===1?face(1,'sampleActor5'):house({t:[0,3,9,10,15][r],starter:!r,lv:0},'sampleModel5')}</div>
 <div class="demoTabs5">${[2,1].map(i=>btn('theatre:'+i+':'+r,i===1?'租客':'房产','chip '+(k===i?'on':''))).join('')}</div>
 <div class="demoTabs5">${names.map((n,i)=>btn('theatre:'+k+':'+i,n,'chip '+(i===r?'on':''))).join('')}</div>
 ${note('这里展示样例。预览不消耗游戏币，也不会修改房源、租客或保底。')}`,'演示 · 与经营进度分开',btn('close','回到经营')+btn('sample5:'+k+':'+r,'播放'+names[r]+(k===1?'租客':'房产'),'primary'))
}
function sample5(k,r){
 const demo=k===1?{name:'许禾',job:'绘本画师',r,face:1,f:4}:{t:[0,3,9,10,15][r],lv:0,starter:!r,r,name:['下塘旧屋','沿街阁楼','栖霞里','枫庭别院','云端公馆'][r],room:[102,306,308,701,3601][r],area:[22,45,165,245,540][r],tags:[[],[1],[7],[5,10],[6,10,11]][r]};
 perform5(demo,k,true)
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
 if(['#gear','#renovate','#city'].includes(demo)){
  if(!s.demo6){
   beforeDemo7=s;
   if(initial!==true)P.save(s)
  }
  if(demo==='#renovate'){
   const a=V.start(1098);a.demo6=true;a.biz.lesson=true;
   const p=V.search(a,0,0),x=V.search(a,1,0);
   E.acquire(a,p.id,E.best(p),x.id);while(E.claim(a)){}
   swap(a);workCommand7('improve',p.id);openPage('improve',p.id)
  }else{
   preview6();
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
 if(location.hash!=='#reveal')return;
 if(modal.open)closePage();
 prev=[];go('theatre',2,4);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}

