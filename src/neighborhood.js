// Stable household IDs share the original hand-drawn atlas.
const T=Engine.Town;
const roster=c=>HOUSEHOLDS[c];
const sheetTile=(i,kind,cl='')=>`<span aria-hidden="true" class="tile ${kind} ${cl}" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%;--hy:${[.55,34.1,66.7,100][Math.floor(i/4)]}%;--gy:${[2,35.8,68.4,100][Math.floor(i/4)]}%"></span>`;
const face=(i,cl='')=>sheetTile(i<0?15:i,'face',cl);
const room=(i,cl='',p)=>house(p||{t:i},cl);
const say=(name,t)=>`<div class="letter"><h3>${name}</h3><p>${t}</p></div>`;
const requestText=i=>{const [k,b,l,d]=NEIGHBORS[i][2];return TRAITS[k]+' '+b+' · '+TRAITS[l]+' '+d};
const leadBy=i=>s.town.leads.find(p=>p.signature===i);
const leadOwned=i=>s.deals.find(p=>p.signature===i);

let searchMode=0,highlight=[],lastIncome=0,trackCash=-1,oldDelivery='';
function neighborhoodFlag(){
 const a=$('neighborFlag');if(!a||tourOn())return;
 const list=leads(),v=V.idle(s),code=[s.city,list.length,v.length].join('|');
 if(a.dataset.code===code)return;a.dataset.code=code;a.innerHTML=btn('market',ico('home')+'房源 '+list.length,'chip')+btn('contacts',iconPerson()+'可配对 '+v.length,'chip')
}
function incomePulse(){
 const elapsed=Math.floor(s.month);if(trackCash<0||elapsed<trackCash)trackCash=elapsed;
 if(elapsed!==trackCash){
   if(!s.quiet&&!modal.open&&elapsed-trackCash===1&&s.deals.length&&!document.hidden&&window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
    const r=document.createElement('div');r.className='income';r.textContent='收租中 '+gain11(E.perSecond(s));$('map6').appendChild(r);
    setTimeout(()=>r.remove(),1750)
   }
   trackCash=elapsed
 }
}
function nearTick(){neighborhoodFlag();incomePulse();Streets13.tick()}

function club(){
 const c=s.city,ready=Math.min(3,T.local(s,c)),selected=s.town.projects[c];
 let a=s.deals.filter(p=>p.c===c).reduce((t,p)=>t+Math.round(p.base*.026)*p.units,0);
 panel('共建'+FRONTAGES[c],`<h3>${ready===3?'街坊议事会':'本城还需出租 '+(3-ready)+' 套房'}</h3>

 ${note('本城同时在租 3 套，就可以共建一处公共空间。选定后长久保留。')}
 ${CLUBS[c].map((t,k)=>`<div class="project">${flex('<strong>'+t+'</strong>',selected?selected===k+1?badge('已建成','q1'):badge('未选用'):btn('proposal:'+(k+1),'查看方案','chip',ready<3))}
 ${note(k===0?'商业活力带动出租。本城所有在营及新签房源增加基础租金的 2.6%。当前 '+gain11(selected===1?ownedRate13(a):E.gain(s,a))+'。':'提供工具与共享空间。本城每次装修费用降低 30%，每套房可装修 4 项。')}</div>`).join('')}`,'街区共建 · '+CITY[c].name,btn('assets','看房产','primary'));hud()
}
function proposal(k){
 const c=s.city,add=s.deals.filter(p=>p.c===c).reduce((t,p)=>t+Math.round(p.base*.026)*p.units,0);
 panel(CLUBS[c][k-1],note('一次投入 '+full(T.pledge(c))+'。'+(k===1?'本城每套房每月增加 2.6% 基础租金。':'本城改造费降低 30%，每套上限增加到 4 项。')+'建成后不能改成另一方案。'),'共建确认 · '+CITY[c].name,btn('back','再想想')+(k===1?trade11('fund:'+k,'确认共建',T.pledge(c),E.gain(s,add)):payBtn('fund:'+k,'确认共建',T.pledge(c))));hud()
}
function collection(){
 const t=s.town;
 let body=note('本城在租满 3 套后，找产权房有机会发现独家房源。买入点亮房契，转卖后仍保留。');
 body+=CITY.map((c,j)=>{
 if(s.peak<c.open||j>0&&!s.owned.length)return '';
 const known=roster(j).filter(n=>t.found.includes(n)||leadBy(n));
 return `<div class="between shelf"><h3>${c.name} · ${FRONTAGES[j]}</h3><small>${known.filter(n=>t.found.includes(n)).length}/${roster(j).length} 份</small></div><div class="album contracts">${known.map(n=>{
 const q=NEIGHBORS[n],got=t.found.includes(n);
 return btn(got?'deed:'+n:s.city===j?'view:'+leadBy(n).id:'travel:'+n,house({c:j,t:q[6]})+`<b>${q[5]}</b>${badge(got?'已收藏':'待买入',got?'q4':'q1')}`,'collect gained')
 }).join('')}</div>`
 }).join('');
 panel('独家房契　'+t.found.length+'/'+NEIGHBORS.length,body,'城市收藏',btn('album','建筑图鉴')+btn('seek4:2','找产权房','primary'),true)
}

function negotiate(id){
 const p=E.listed(s).find(h=>h.id===id);
 if(!p||p.signature!=null||p.cut!=null)return back();
 const [mood,line]=OWNER_TALK[T.host(p)],chances=G.bids(s,p);
 const a=E.ask(s,p);
 panel('跟房东谈一谈',`<div class="dealArt">${house(p,'hero')}<div><small>本次报价</small><h3>${full(a)}</h3>${badge(mood,'q3')}<p>“${line}”</p></div></div>
 <h3>你的还价${G.boost(s).total[2]?badge('议价 +'+G.boost(s).total[2]+' 点 · 已计入','q1'):''}</h3><div class="bids">${CUTS.map((k,n)=>btn('bid:'+id+':'+n,`<span class="grow"><b>${full(T.cost(s,p,k))}</b><small>少付 ${k}% · ${full(a-T.cost(s,p,k))}</small></span><span class="offerMeter"><strong>${chances[n]}% 接受</strong>${prog(chances[n],100)}</span>${ico('next')}`,'bid')).join('')}</div>
 ${note('限一次，没谈成仍可原价签约。')}`,label(p),btn('back','返回'));hud()
}
function deltaRows(b){return (b.guest?flex('住户加租','+'+full(b.guest),'green'):'')+(b.club?flex('街区共建增收','+'+full(b.club),'green'):'')+(b.street?flex('邻里组合加租','+'+full(b.street),'green'):'')}
function typeview(i){
 const r=s.types[i],owned=s.deals.filter(p=>p.t===i),local=leads().filter(p=>p.t===i);
 panel(homeType(s.folio.best[i]||{t:i}),`<div class="dealArt">${house(s.folio.best[i]||{t:i},'showroom')}<div>${r==null?badge('未签约'):badge('最高 · '+RAR[r],'q'+r)}<h3>${GRADE[TYPE[i][1]]}</h3><p>${s.folio.best[i]?.starter?'老街上的起步房，翻新后更好出租。':ROOM_NOTES[i]}</p></div></div>
 ${s.folio.best[i]?btn('relic:'+i,ico('book')+'最佳房契 · '+shortLabel(s.folio.best[i])+ico('next'),'quickLine'):''}
 <h3>当前持有 ${owned.reduce((sum,p)=>sum+p.units,0)} 套</h3>${owned.slice(0,3).map(p=>dealRow(p,true)).join('')}
 <h3>${CITY[s.city].name} · 当前挂牌</h3>${local.map(p=>dealRow(p)).join('')||note('暂时没有这种户型。')}`,'建筑图鉴 · '+pad(i+1),btn('back','返回')+btn('market','去房源簿','primary'))
}
function townAction(k,id,y){
 const i=Number(y);
 if(k==='bubble13'){Streets13.claim(id);return true}
 if(k==='bid'){
  const outcome=T.haggle(s,id,i);if(!outcome)return true;
  back();commit(outcome.cut?'谈妥了，少付 '+full(outcome.less):'房东坚持原价，仍可签约',outcome.cut?'new':'tap');return true
 }

 if(k==='fund'){
  if(T.fund(s,s.city,id)){closePage();commit(CLUBS[s.city][id-1]+'开业了','new')}
  return true
 }
 if(k==='travel'){
  const c=T.city(id);s.city=c;layer='offer';searchMode=0;highlight=[];closePage();District.init(c,s.weather);draw();P.save(s);if(checkTrade()&&leadBy(id))openPage('view',leadBy(id).id);return true
 }
 return false
}
function celebrate(title,desc){
 if(!modal.open)return;
 const p=document.createElement('div');p.className='received';
 Numbers8.html(p,ico('key')+'<span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span>');
 $('panelBody').prepend(p)
}

function deed(i){
 const q=NEIGHBORS[i],house=leadOwned(i),c=T.city(i);
 if(!s.town.found.includes(i))return collection();
 const cost=house?.paid??Math.round(q[8]*(s.town.replies[i]===1?.88:1));
 const n=s.town.found.indexOf(i)+1;
 const body=`<div class="deed"><div class="between"><small>${CITY[c].name}　·　${FRONTAGES[c]}</small><small>第 ${pad(n)} 份</small></div>
 <div class="engraving">${room(q[6],'print',house||{t:q[6],c})}<div class="stampSeal">独家<br>房契</div></div>
 <h2>${q[5]}</h2><small>${TYPE[q[6]][0]}　·　${q[7]} m²　·　${house?'持有中':'已转手'}</small><p>${q[9]}</p>
 <div class="between"><strong>签约价　${full(cost)}</strong><span>${face(i%15)} ${q[0]}</span></div></div>
 `;
 panel('独家房契',body,'收藏　'+s.town.found.length+' / '+NEIGHBORS.length,btn('collection','房契册')+(house?btn('manage:'+house.id,'管理房产','primary'):btn('close','回到街区','primary')))
}

