// One row per active contract. Filtering the portfolio never changes the city on the map.
const localHomes5=c=>s.deals.filter(p=>p.c===c);
const rowLabel8=(name,tenant,value,rent)=>name+'，租客'+tenant+'，房产估值'+full(value)+'，本房收益'+gain11(rent);
function estateRow8(p,multi){
 const x=p.client,tenant=x?esc(x.name):'自动招租';
 // The sale proceeds of a sublet are just its deposit. Show the building's market estimate here.
 const value=M.appraisal(s,p),rent=ownedRate13(E.bill(p).net);
 const caption=esc(p.name)+(p.kind==='dev'?' ×'+p.units:' '+p.room);
 const name=(multi?CITY[p.c].name+' · ':'')+caption;
 return `<button class="homeRow8" data-do="manage:${p.id}" aria-label="${rowLabel8(name,tenant,value,rent)}">
  <span class="building8">${house(p,'homeModel8')}<small>${name}</small></span>
  <span class="tenant8">${x?face(x.face):iconPerson()}<small>${tenant}</small></span>
  <b class="value8" title="${full(value)}">${cash(value)}</b>
  <b class="rent8">${gain11(rent)}</b></button>`
}
function assets(){
 const cities=[...new Set(s.deals.map(p=>p.c))].sort((a,b)=>a-b);
 if(!cities.includes(cityFilter))cityFilter=-1;
 const entries=cityFilter<0?s.deals.slice():localHomes5(cityFilter);
 if(assetSort==='net')entries.sort((a,b)=>E.bill(b).net-E.bill(a).net);
 if(assetSort==='value')entries.sort((a,b)=>M.appraisal(s,b)-M.appraisal(s,a));
 const size=10,pages=Math.max(1,Math.ceil(entries.length/size));
 page=Math.max(0,Math.min(page,pages-1));
 const multi=cities.length>1;
 const switcher=multi?'<select id="places8" aria-label="筛选城市">'+[-1,...cities].map(i=>'<option value="'+i+'" '+(cityFilter===i?'selected':'')+'>'+(i<0?'全部城市':CITY[i].name)+'</option>').join('')+'</select>':'';
 const col=(k,t)=>'<button data-do="order8:'+k+'" aria-pressed="'+(assetSort===k)+'">'+t+(assetSort===k?' ↓':'')+'</button>';
 const head='<div class="columns8"><span>房子</span><span>租客</span>'+col('value','房产估值')+col('net','每秒收益')+'</div>';
 const rows=entries.slice(page*size,(page+1)*size).map(p=>estateRow8(p,multi&&cityFilter<0)).join('');
 panel('我的房产',rows?head+rows:note('暂无房产'),
  (multi?'':cities.length?CITY[cities[0]].name+' · ':'')+'共 '+entries.length+' 处',
  rows?paging(page,pages,'page'):btn('seek4:0','去找房','primary'),false,switcher);
 if(multi)$('places8').onchange=e=>{cityFilter=+e.target.value;page=0;refresh(false);$('places8')?.focus({preventScroll:true})}
}

// A new market month should not recreate the canvases or move a row under the player's finger.
function updateAppraisals8(){
 const homes=new Map(s.deals.map(p=>[p.id,p]));
 for(const row of $('sheet').querySelectorAll('.homeRow8')){
  const p=homes.get(Number(row.dataset.do.split(':')[1]));if(!p)continue;
  const value=M.appraisal(s,p),el=row.querySelector('.value8');
  el.title=full(value);Numbers8.text(el,cash(value));
  const rent=ownedRate13(E.bill(p).net);
  Numbers8.text(row.querySelector('.rent8'),gain11(rent));
  row.setAttribute('aria-label',rowLabel8(row.querySelector('.building8 small').textContent,row.querySelector('.tenant8 small').textContent,value,rent))
 }
}
