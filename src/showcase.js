// The table, listing book, renovation bench and album share the live engine objects.
const M=Market;
let featured=0,sheetIndex=0,albumIndex=0,refitChoice=-1,marketTime=-1,guestKey='',soldSnapshot=null;
const tourOn=()=>document.body.classList.contains('tour');
const tint=(x,sign='')=>(x>0?'+':x===0?'':'−')+Math.abs(x*100).toFixed(1)+sign;
const rarityStamp=p=>'<span class="level l'+p.r+'">'+(p.r>0?'✦ ':'')+RAR[p.r]+'</span>';
const iconData=[
 'M4 20V4h16v16M2 20h20M4 13h16M12 4v9M9 9v1m6-1v1M9 16h6',
 'M4 18v3m15-3v3M3 12V7q0-3 3-3h12q3 0 3 3v5M7 13h10M2 18v-6a2.5 2.5 0 0 1 5 0v2h10v-2a2.5 2.5 0 0 1 5 0v6z',
 'M12 4v15m-5 2h10M8 3h8l4 10H4zM18 13v4',
 'M12 2v4M9 6h6l3 5H6zM9 11v5a3 3 0 0 0 6 0v-5M3 16l-1 1m19-1 1 1M5 20l-1 2m15-2 1 2',
 'M3 20V4h18v16H3Zm9-16v16M3 12h18M1 21h22M7 8l1-1m8 10 1-1',
 'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5'
];
function brush(k){return '<i><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+iconData[k]+'"/></svg></i>'}
const lotsPerPage=()=>innerWidth>=730?6:innerHeight<715?3:4;
function fixture(k){return '<span aria-hidden="true" class="fixture" style="--fx:'+k%3*50+'%;--fy:'+Math.floor(k/3)*100+'%"></span>'}
function fitted(p){return p.ren.length?'<div class="fitted">'+p.ren.map(k=>'<span>'+fixture(k)+M.works[k]+'</span>').join('')+'</div>':''}
function house(p,cl=''){
 const code=[p.t,p.c||0,p.r||0,+!!p.starter,...(Array.isArray(p.ren)?p.ren.filter(Number.isInteger):[])];
 return `<canvas width="1" height="1" data-shape="${code.join(',')}" role="img" aria-label="${homeType(p)}立体模型" class="tile room modelSheet geo6 ${cl}"></canvas>`
}
function sealTags(p,interactive=true){
 return p.tags.map(k=>{
 const lit=p.ren?.includes(k%6);
 const text=(lit?ico('check'):k>=6?ico('star'):brush(k%6))+M.tags[k];
 const cl='feature '+(k>=6?'super ':'')+(lit?'linked':'');
 return interactive?btn('affix:'+k,text,cl):'<span class="'+cl+'">'+text+'</span>'
 }).join('')
}
function points(c,n=25,step=1){return Array.from({length:n},(_,i)=>100*M.index(s,c,(i-n+1)*step))}
function spark(a,big=false){
 let w=big?340:104,h=big?110:40,hi=Math.max(...a),lo=Math.min(...a),scale=Math.max(hi-lo,2),y=v=>+(h-6-(h-12)*(v-lo)/scale).toFixed(1),x=i=>+(5+i*(w-10)/(a.length-1)).toFixed(1);
 const path=a.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' '),col=a.at(-1)>=a[0]?'#28745d':'#bc532d';
 return '<svg class="spark" role="img" aria-label="指数从 '+a[0].toFixed(1)+' 到 '+a.at(-1).toFixed(1)+'" viewBox="0 0 '+w+' '+h+'"><path d="M4 '+(h-4)+' H'+(w-4)+'M4 '+(h/2)+' H'+(w-4)+'" stroke="#b8b29f" stroke-dasharray="3 4" fill="none"/><path d="'+path+' V'+(h-4)+' H5Z" fill="'+col+'" opacity=".09"/><path d="'+path+'" stroke="'+col+'" stroke-width="'+(big?2.8:2)+'" stroke-linejoin="round" fill="none"/><circle cx="'+(w-5)+'" cy="'+y(a.at(-1))+'" r="3.8" fill="'+col+'" stroke="#fffbef"/></svg>'
}
const band=(a,n=5)=>'<span class="bars">'+Array.from({length:n},(_,i)=>'<i class="'+(i<a?'inked':'')+'"></i>').join('')+'</span>';
function comparison(p,paid,ref){
 let x=paid/ref,g=1-x;
 const pos=v=>Math.max(2,Math.min(98,50+(v-1)*130));
 return `<div class="priceRail" role="img" aria-label="参考价 ${full(ref)}，报价 ${full(paid)}">
 <div class="between"><strong class="${g>=.12?'hot':''}">${Math.abs(g)<.0005?'接近参考价':(g>=.12?'捡漏 · ':'')+(g>0?'低':'高')+'于参考 '+pc(Math.abs(g))}</strong><small>${p.kind==='sub'?'转租参考':'同类估值'} ${cash(ref)}</small></div>
 <div class="tickTrack"><span style="left:${Math.min(50,pos(x))}%;width:${Math.abs(pos(x)-50)}%"></span><b style="left:${pos(x)}%"></b></div></div>`
}
function bidType(p){return p.kind==='dev'?'自建':p.kind==='sub'?'转租':'产权'}
function newsStrip(c){
 const a=points(c),delta=a.at(-1)/a.at(-2)-1;
 return btn('trends',ico('chart')+'<span>当地行情</span>'+spark(a)+'<strong>'+(a.at(-1)).toFixed(1)+'</strong><small class="'+(delta>=0?'green':'accent')+'">'+tint(delta,'%')+'</small>','tape')
}
function trends(){
 const c=s.city,a=points(c,37),e=M.event(s,c),d=a.at(-1)/a.at(-2)-1;
 panel(CITY[c].name+'楼市',`<div class="indicator">${flex('房价指数','较上月 '+tint(d,'%'))}<b>${a.at(-1).toFixed(1)}</b>${spark(a,true)}${flex('36 个月前 · '+a[0].toFixed(1),'本月 · '+a.at(-1).toFixed(1),'small')}</div>
 <div class="marketEvent">${ico('pin')}<span class="grow"><strong>${e.name}</strong><small>全城 ${tint(e.city,'%')} · ${M.sectors[e.i]}另计 ${tint(e.shift,'%')}</small></span>${band(6-Math.floor(s.month)%6,6)}</div>
 <div class="sectorTable">${[0,2,7,10].map((t,k)=>{const v=M.index(s,c,0,t);return '<div><span>'+M.sectors[k]+'</span><div class="mid"><b style="left:'+Math.min(50,50+(v-1)*400)+'%;width:'+Math.abs((v-1)*400)+'%"></b></div><strong>'+(v*100).toFixed(1)+'</strong></div>'}).join('')}</div>
 <details><summary>房价怎么变？</summary>${note('每 6 个游戏月换一次消息。本地周期叠加消息，分区指数限制在 88 到 112。新挂牌、房产估价、开发成本和交付价随之变化。已经挂出的产权房保留原报价，租约净租不变。签下第一套后日历开始推进。')}${note('图里是当前城市近 36 个月的模拟历史，包含开局前的行情。')}</details>`,'第 '+(Math.floor(s.month)+1)+' 月 · '+(e.until-Math.floor(s.month))+' 个月后换期',(s.owned.length?btn('cities','城市对比'):btn('back','返回'))+btn('bargains','找折价房','primary',s.peak<CITY[c].open))
}
function clouds(){
 return `<svg viewBox="0 0 640 430" class="skyInk" fill="none" aria-hidden="true" stroke="#342c22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(495 44) rotate(8)"><path fill="#ffda75" d="M-23 0Q-22-21-2-23Q22-26 23-2Q26 22 2 24Q-23 23-23 0Z"/>${Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36})" d="M0-33l${i%2?2:-1} -${i%3?7:11}"/>`).join('')}</g>
 <path fill="#fffdf6" d="M49 95C23 93 23 72 45 70 49 51 66 52 72 58 84 34 113 46 113 63 138 60 143 83 127 89Q119 94 86 94Z"/><path d="M63 104h22m11 0h8"/>
 <path d="M151 32q11-4 16 6q3-10 15-11m-5 27q8-3 13 5q2-8 11-10"/>
 <path d="M553 155q41 2 45-1q12-12-8-14c-1-14-20-19-25-5-12-5-19 1-17 8-18 1-15 12 5 12Z" fill="#fffdf5"/>
 </svg>`
}
function shortLabel(p){return esc(p.name)+(p.kind==='dev'?' · '+(p.units||1)+'套':' · '+p.room)}
function paging(pageNumber,pages,cmd){
 if(pages<2)return '';
 return '<div class="pageTurns">'+btn(cmd+':-1',ico('back')+'上页','chip',!pageNumber)+'<b>'+(pageNumber+1)+' / '+pages+'</b>'+btn(cmd+':1','下页'+ico('next'),'chip',pageNumber===pages-1)+'</div>'
}
function bestTenant(p){return p.kind==='sub'?V.idle(s,p.c).sort((a,b)=>V.extra(p,b)-V.extra(p,a))[0]:null}
function dealRow(p,owned=false){
 let q=owned?{cash:E.value(s,p),net:E.bill(p).net}:E.investment(s,p,bestTenant(p)),mark=s.saved.includes(p),g=owned?0:M.gap(s,p);
 let tag=p.signature!=null?'独家':p.urgent&&!owned?'急售':owned&&p.client?esc(p.client.name):bidType(p);
 return `<button class="lot" data-do="${owned?'manage':'view'}:${p.id}">
 ${house(p,'lotThumb')}<span class="grow"><span class="lotName"><b>${esc(p.name)}</b> ${rarityStamp(p)}${mark?ico('mark'):''}</span>
 <small>${owned?CITY[p.c].name+' · ':''}${tag} · ${homeType(p)} · ${p.area}㎡</small>
 ${p.tags.length?'<span class="rareLine">'+p.tags.map(k=>(k>5?'✦ ':'')+M.tags[k]).join(' · ')+'</span>':''}</span>
 <span class="end"><b>${cash(q.cash)}</b><small class="green">+${cash(owned?q.net:q.increment)}/月</small>${owned?'<small>装修 '+p.lv+'/'+T.max(p)+'</small>':'<small>年化 '+pc(q.roi)+'</small>'}${owned?'':g>=.12?'<strong class="hot">低 '+pc(g)+'</strong>':g<-.02?'<small>高 '+pc(-g)+'</small>':''}</span></button>`
}
function detail(id){
 const p=s.deals.find(h=>h.id===id);
 if(!p)return back();
 const b=E.bill(p),paid=p.paid+(p.renCost||0),ask=E.own(p);
 const tenant=btn('choose:'+p.id,(p.client?face(p.client.face):iconPerson())+'<span class="grow"><b>'+(p.client?esc(p.client.name)+'已入住':'自动出租中')+'</b></span><strong>'+(p.client?'换租':'选租客')+'</strong>','tenantLine');
 const stats=`<div class="stats">${metric('累计投入',cash(paid))}${metric(ask?'现在可售':'可退押金',cash(E.value(s,p)))}${metric('净年回报',pc(b.net*12/paid))}</div>`;
 const body=profile5(p,p.client)+fitted(p)+cashStrip(b)+tenant+stats+`<details><summary>收支明细</summary>${incomeBar(b)}<div class="ledger">${netRows(b)}</div>${note(ask?'年税率 '+pc(CITY[p.c].tax)+'，估值随行情变动。转售扣 3.3%，非自建房受持有期限制。':'退租取回 '+full(p.deposit)+'，租客回到人脉簿。')}</details>`;
 panel(label(p),body,CITY[p.c].name+' · '+bidType(p)+' · 装修 '+p.lv+'/'+T.max(p),btn('sell:'+id,ask?'卖出房产':'退租结清')+btn('improve:'+p.id,p.lv>=T.max(p)?'装修记录':'装修房屋','primary'));hud()
}

























function incomeBar(b){
 const segments=[['净租',b.net,'#488467'],['上家租金',b.up,'#dbaf66'],['空置',b.vacancy,'#c67e5e'],['税费',b.tax,'#9a83a2'],['维护',b.service,'#989c94'],['管理',b.admin||0,'#547c92']].filter(q=>q[1]>0);
 return '<div class="incomeBar" role="img" aria-label="'+segments.map(q=>q[0]+num(q[1])).join('，')+'">'+segments.map(([n,v,c])=>'<i title="'+n+' '+full(v)+'" style="flex:'+v+';background:'+c+'"></i>').join('')+'</div><div class="legend">'+segments.map(([n,v,c])=>'<span><i style="background:'+c+'"></i>'+n+'</span>').join('')+'</div>'
}
function improve(id){
 let p=s.deals.find(x=>x.id===id);if(!p)return back();
 const candidates=M.works.map((name,k)=>{
  const u=E.improve(s,p,k),inc=u?netChange(E.bill(u.p).net-E.bill(p).net):0,link=p.tags.some(t=>t%6===k),pair=u&&M.pairs(u.p)>M.pairs(p);
  return {name,k,u,link,pair,inc}
 });
 let opt=candidates[refitChoice];
 if(!opt?.u)opt=candidates.slice().filter(x=>x.u).sort((a,b)=>b.inc-a.inc)[0];
 const k=opt?.k,u=opt?.u,t=u?.p||p;
 const compare=u?`<div class="refitStats">${metric(TRAITS[k],p.attrs[k]+' → '+t.attrs[k])}${metric('全局月净租','+'+cash(opt.inc))}${metric('回本',opt.inc>0?Math.ceil(u.cost/opt.inc)+' 月':'—')}</div>`:'';
 const partners=M.styles.findIndex(a=>a.includes(k)),plus=k==null?-1:M.styles[partners].find(x=>x!==k);
 const outcome=u?(opt.pair?'完成「'+M.theme[partners]+'」':('搭配'+M.works[plus]+'可组成「'+M.theme[partners]+'」')):'已用完装修位';
 const body=`<div class="beforeAfter"><div>${house((u?p:{...p,lv:0,ren:[]}),'smallModel')}<small>${u?'装修前':'原貌'}</small></div><div class="workMark">${u?fixture(k):ico('check')}</div><div>${house(t,'smallModel')}<small>${u?'翻新效果':'当前外观'}</small></div></div>
 <div class="refitList">${candidates.map(({k:n,name,link,u,pair,inc})=>btn('tryfit:'+n,fixture(n)+'<span><b>'+name+'</b><small>'+(p.ren.includes(n)?'已装修':!u?'无空位':(link?'契合 · ':pair?'成套 · ':'')+'+'+cash(inc)+'/月')+'</small></span>','refitPick '+(k===n?'on':'')+(p.ren.includes(n)?' complete':''),!u)).join('')}</div>
 ${compare}<div class="outcome">${u&&opt.link?'✦ 词条契合　':''}${outcome}</div>
 <details><summary>装修搭配与效果</summary>${M.styles.map((v,i)=>flex(M.theme[i],v.map(n=>M.works[n]).join(' ＋ '),v.every(n=>t.ren.includes(n))?'green':'')).join('')}${note('每项仅一次。每项装修都会更新模型和属性。拖动房屋可转动查看。词条契合和成套可提高满租租金，转租房加成较小。回本月数按当前租约扣除新增公司管理费后估算。')}</details>`;
 panel('装修房屋',body,esc(p.name)+' · '+p.lv+' / '+T.max(p)+' 项',wallet()+(u?payBtn('up:'+id+':'+k,'确认装修 '+cash(u.cost),u.cost):btn('back','返回房产','primary')));hud()
}
function affix(k){
 const p=s.folio.stamps[k],b=k>5;
 panel(M.tags[k],`<div class="traitTitle">${brush(k%6)}<div>${badge(b?'金色词条':'特色词条',b?'q4':'q1')}<h3>契合 · ${M.works[k%6]}</h3></div></div>
 <div class="stats">${metric('满租租金',b?'+1.6%':'+0.9%')}${metric('产权估值',b?'+2.2%':'+1.2%')}${metric('产权装修','再加 1.2%')}</div>
 ${note('搭配后，转租房额外加租 0.5%。词条与成套增租合计不超过 8.5%，估值加成不超过 6%。')}
 ${p?slip(p):note('签下带这个词条的房源，就会永久记录在图鉴里。')}`,'词条收藏 · '+M.sets[k%6],btn('back','返回')+(p&&s.deals.some(h=>p.id===h.id)?btn('manage:'+p.id,'管理房产','primary'):btn('specials','找词条房','primary')))
}
function slip(p){
 const g=1-p.paid/p.ref;
 return `<div class="deed relic">${flex(CITY[p.c].name+' · 第 '+(Math.floor(p.month)+1)+' 月',rarityStamp(p))}
 <div class="engraving">${house(p,'print')}${g>=.12?'<div class="stampSeal">捡漏<br>入册</div>':''}</div><h2>${shortLabel(p)}</h2>
 <div class="features">${sealTags(p,false)}</div>${flex('签约 '+cash(p.paid),g>0?'低于参考 '+pc(g):'已收录')}</div>`
}
function relic(i){
 const p=s.folio.best[i];if(!p)return back();
 const active=s.deals.some(h=>h.id===p.id);
 panel('最佳房契',slip(p)+note('先看品质，再比词条数量、金色词条和成交折价。出售后仍保留最高记录。'),homeType(p)+' · '+(active?'持有中':'已转手'),btn('back','返回')+(active?btn('manage:'+p.id,'管理房产','primary'):btn('market','查看房源','primary')))
}
function trophyBook(){
 const f=s.folio,done=Object.keys(f.stamps);
 return '<div class="between"><b>收齐 '+M.sets.filter((_,i)=>f.stamps[i]&&f.stamps[i+6]).length+' / 6 组</b><small>累计捡漏 '+f.wins+' 次</small></div><div class="trophyGrid">'+M.sets.map((name,k)=>'<section><b>'+brush(k)+name+'</b>'+[k,k+6].map(n=>btn('affix:'+n,(f.stamps[n]?house(f.stamps[n],'stampHome'):ico('lock'))+'<span>'+M.tags[n]+'</span>',(n>5?'gold ':'')+(f.stamps[n]?'stored':'empty'))).join('')+'</section>').join('')+'</div>'+note('点词条看代表房产。转手后仍保留，遇到品质更高的会更新记录。')
}
