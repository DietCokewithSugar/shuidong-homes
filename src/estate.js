// Every parcel represents a running contract. Self-built properties group units by building.
let block5=0;
const localHomes5=c=>s.deals.filter(p=>p.c===c);
function greens5(c,double){
 const accent=['#90b889','#87b4aa','#bdad7b','#b7a3bb','#9eafba'][c];
 const road=y=>`<g transform="translate(0 ${y})"><path d="M-12 0H736" stroke="#fffcf1" stroke-width="48"/><path d="M-12 0H736" stroke="#ccc6b6" stroke-width="36"/><path d="M-12 0H736" stroke="#fffbe9" stroke-width="2.5" stroke-dasharray="20 12"/>${[59,598].map(x=>`<path d="M${x} -16v32" stroke="#fffaeb" stroke-dasharray="4 3" stroke-width="17"/>`).join('')}<g transform="translate(${180+68*c} -10)"><rect width="29" height="14" rx="5" fill="#716d62"/><rect y="-2" width="29" height="14" rx="4" fill="${['#e5a754','#418684','#da7652','#fbd668','#739eaa'][c]}"/><rect x="5" width="17" height="10" rx="2" fill="#fff9ea"/><path d="M6 0v10M19 0v10" stroke="#6d766e" stroke-width="4"/></g></g>`;
 const tree=(x,y,i)=>`<g transform="translate(${x} ${y}) scale(${[1,.85,1.2][i%3]})"><ellipse cx="4" cy="2" rx="15" ry="6" fill="#44472826"/><path d="M0 1v-19" stroke="#84674b" stroke-width="4"/><ellipse cy="-23" rx="12" ry="17" fill="#699072"/><ellipse cx="-3" cy="-27" rx="10" ry="14" fill="${i%2?accent:'#b2c483'}"/><ellipse cx="-6" cy="-32" rx="4" ry="6" fill="#fffcd040"/></g>`;
 return `<svg class="land5" aria-hidden="true" viewBox="0 0 720 520" preserveAspectRatio="none"><rect rx="22" width="720" height="520" fill="${accent}" opacity=".22"/><g fill="#faf6ea" stroke="#d6d1be" stroke-width="2"><rect x="41" y="21" width="638" height="${double?210:425}" rx="36"/>${double?'<rect x="41" y="293" width="638" height="204" rx="36"/>':''}</g>${road(double?260:478)}
 ${[22,698].map((x,k)=>[72,116,212,345,401,441].map((y,i)=>tree(x,y-(i%2)*5,i+k)).join('')).join('')}
 <g fill="#fdf8e6" stroke="#d8cfb9" stroke-width="1.5"><path d="M2 155h41v29H2M718 155h-40v29h40"/></g></svg>`
}
function cityScene5(c,n,large=false){
 const all=localHomes5(c),list=all.slice(n*6,n*6+6),size=list.length,rows=size>3?2:1,cols=Math.ceil(size/rows);
 if(!size)return `<div class="emptyCity5">${clouds()}${btn('seek4:0',ico('home')+'去找本城第一套房','linebtn')}</div>`;
 return `<div class="district5 count${size} ${large?'inspect5':''}" style="--cols:${cols};--rows:${rows}">${greens5(c,rows===2)}
 <div class="plots5">${list.map((p,i)=>{
 const price=cash(E.bill(p).net),kind=p.kind==='dev'?'自建 ×'+p.units:E.own(p)?'产权':'转租';
 return `<button class="parcel5 rank${p.r}" data-do="manage:${p.id}" aria-label="${label(p)}，${kind}，月净租${price}">
 ${house(p,'mini5')}<span class="marker5"><span>${p.r>2?'✦ ':''}${kind}</span><b>${price}</b></span></button>`
 }).join('')}</div></div>`
}
function propertyMain5(c){
 const n=localHomes5(c).length,count=T.local(s,c);
 return `<div class="estate5"><div class="miniMap5">${cityScene5(c,0)}</div>${btn('assets','<b>'+CITY[c].name+' · 在租 '+count+' 套</b><span>'+(n>6?'显示最近 6 处 · ':'')+'全部房产'+ico('next')+'</span>','address5')}</div>`
}
function ownedRow5(p,showCity=false){
 const tenant=p.client?.name??(p.guest!=null?NEIGHBORS[p.guest][0]:E.own(p)?'自动出租':'待配对');
 const portrait=p.client?face(p.client.face):p.guest!=null?face(p.guest):'<span class="emptyTenant5">'+iconPerson()+'</span>';
 const labelValue=E.own(p)?'当前可售':'可退押金',value=E.value(s,p),rent=E.bill(p).net;
 return `<button class="ownedRow5" data-do="manage:${p.id}" aria-label="${label(p)}，租客${esc(tenant)}，${labelValue}${full(value)}，月净租${full(rent)}">
 <span class="ownedVisual5">${house(p,'ownedModel5')}</span>
 <span class="ownedInfo5"><span class="ownedHeading5"><strong>${esc(p.name)}</strong>${rarityStamp(p)}</span>
 <small class="ownedKind5">${showCity?CITY[p.c].name+' · ':''}${E.own(p)?p.kind==='dev'?'自建产权 · '+p.units+' 套':'永久产权':'转租合同'} · ${homeType(p)}</small>
 <span class="ownedFacts5"><span class="ownedTenant5">${portrait}<span><small>入住租客</small><b>${esc(tenant)}</b></span></span>
 <span><small>${labelValue}</small><b>${cash(value)}</b></span><span><small>月净租</small><b class="green">+${cash(rent)}</b></span></span></span></button>`
}
function assets(){
 const c=s.city,all=localHomes5(c),size=lotsPerPage(),pages=Math.max(1,Math.ceil(all.length/size));
 block5=Math.max(0,Math.min(pages-1,block5));
 const cities=CITY.map((t,i)=>[i,t.name]).filter(([i])=>i===c||!!s.owned.length&&s.peak>=CITY[i].open);
 const own=all.filter(E.own).reduce((a,p)=>a+p.units,0),sub=T.local(s,c)-own,net=all.reduce((x,p)=>x+E.bill(p).net,0);
 panel(CITY[c].name+' · 我的房产',`${cities.length>1?'<div class="switchCity5">'+cities.map(([i,t])=>btn('city5:'+i,t,'chip '+(i===c?'on':''))).join('')+'</div>':''}
 <div class="total5"><span>转租 <b>${sub}</b> 套${own||s.owned.length?'　产权 <b>'+own+'</b> 套':''}</span><span>月净租 <b>${cash(net)}</b></span></div>
 <div class="assetRows5">${all.slice(block5*size,(block5+1)*size).map(p=>ownedRow5(p)).join('')||note('签约后，房子会出现在这里。')}</div>${paging(block5,pages,'block5')}
 <div class="hint5">点房屋查看详情 · 月净租尚未分摊公司管理费</div>`,FRONTAGES[c]+' · '+all.length+' 处',btn('assetList',ico('book')+'跨城清单')+btn('seek4:0',ico('home')+'找房','primary'),true)
}
function estateAction5(k,id,j){
 if(k==='skip5'){finish5();return true}
 if(showing)return true;
 if(k==='sample5'){sample5(id,j);return true}
 if(k==='theatre'){go('theatre',id,j);return true}
 if(k==='playback'||k==='replayPerson'){
   const x=k==='replayPerson'?person(id):s.deals.find(h=>h.id===id)||leads().find(h=>h.id===id);
   if(x)perform5(x,k==='replayPerson'?1:E.own(x)?2:0,false,[screenName,...locationArgs]);return true
 }
 if(k==='assets'){block5=0}
 if(k==='assetList'){cityFilter=-1;page=0}
 if(k==='block5'){block5+=id;refresh(false);return true}
 if(k==='city5'){
  if(s.owned.length&&CITY[id]&&s.peak>=CITY[id].open&&s.city!==id){
   target=candidate=featured=block5=sheetIndex=searchMode=0;highlight=[];marketFilter='all';s.city=id;layer='owned';prev=[];
   P.save(s);District.init(s.city,s.weather);draw();go('assets')
  }return true
 }
 return false
}
