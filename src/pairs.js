// A pairing is a preview local to the open screen. IDs, not ranks or positions, bind the two sides.
const Match9=(()=>{
 const homes=s=>Venture.available(s).filter(p=>p.kind==='sub'&&p.c===s.city);
 function choice(s,pid,cid){
  const houses=homes(s),tenants=Venture.idle(s);
  const p=houses.find(p=>p.id===pid),x=tenants.find(x=>x.id===cid);
  return {houses,tenants,p,x}
 }
 function quote(p,x){
  const temp=x?Venture.assign({...p},x):p;
  return Engine.bill(temp,Engine.best(temp))
 }
 function allowed(s,shown,pid,cid){
  if(pid!==shown[0]||cid!==(shown[1]||0))return false;
  const p=Venture.available(s).find(h=>h.id===pid&&h.c===s.city);
  if(!p)return false;
  return Engine.own(p)?cid===0:!!cid&&Venture.idle(s).some(x=>x.id===cid)
 }
 function only(s,pid=0,cid=0){
  const {houses,tenants}=choice(s,pid,cid);
  if(houses.length!==1||tenants.length!==1)return null;
  const p=houses[0],x=tenants[0];
  return (!pid||pid===p.id)&&(!cid||cid===x.id)?{p,x}:null
 }
 return {homes,choice,quote,allowed,only}
})();
function pairs9(pid=0,cid=0){
 const {houses,tenants,p,x}=Match9.choice(s,pid,cid);
 locationArgs=[p?.id||0,x?.id||0];
 const tile=(k,id,art,title,line,selected)=>`<button data-do="${k}:${id}" class="tile9" aria-pressed="${selected}">
  ${art}<span><b>${title}</b><small>${line}</small></span><em>${ico('check')}</em></button>`;
 const left=houses.map(h=>tile('room9',h.id,house(h,'matchHome9'),esc(h.name)+' '+h.room,'签约 '+cash(E.ask(s,h)),h===p)).join('');
 const right=tenants.map(t=>tile('guest9',t.id,face(t.face),esc(t.name),
  TRAITS[t.f]+(p&&V.fit(p,t)?' · 合拍 ×1.5':t.legacy?'':' · +'+pctRate(V.premium(t)))+
  (Street13.kind(t)?'<br>'+Street13.kind(t):''),t===x)).join('');
 const row='<div class="pairLabel9"><b>房源 '+houses.length+'</b>'+ico('key')+'<b>租客 '+tenants.length+'</b></div>';
 const list='<div class="pairGrid9"><div>'+(left||btn('seek4:0','找房'))+'</div><div>'+(right||btn('seek4:1','找人'))+'</div></div>';
 const ready=p&&x;
 const pair='<div class="selection9"><span>'+(p?esc(p.name)+' '+p.room:'选房子')+'</span>'+ico('right')+'<span>'+(x?esc(x.name):'选租客')+'</span></div>';
 const sum='<div class="estimate9">签后增收 <b>'+(ready?gain11(E.gain(s,Match9.quote(p,x).net+Streets13.gain(p,x))):'—')+'</b></div>';
 panel(s.demo6?'配对试玩':'配对签约',row+list,'',pair+sum+btn('review9',ready?'核对租约':p?'先选租客':x?'先选房子':'选房和租客','primary',!ready))
}
function matchAction9(k,id,cid){
 if(k==='pairs9'||k==='reselect13'){
  const only=k==='pairs9'&&Match9.only(s,id,cid);
  if(only)openPage('view',only.p.id,only.x.id);
  else openPage('pairs9',id||0,cid||0);
  return true
 }
 if(!['room9','guest9','review9'].includes(k))return false;
 if(screenName!=='pairs9')return true;
 let [pid,tid]=locationArgs;
 if(k==='review9'){
  const {p,x}=Match9.choice(s,pid,tid);
  if(p&&x)openPage('view',p.id,x.id);
  else refresh();
  return true
 }
 if(k==='room9')pid=id;else tid=id;
 const offsets=Array.from(document.querySelectorAll('.pairGrid9>div'),el=>el.scrollTop);
 locationArgs=[pid,tid];refresh();
 document.querySelectorAll('.pairGrid9>div').forEach((el,i)=>el.scrollTop=offsets[i]);
 $('sheet').querySelector('[data-do="'+k+':'+id+'"]')?.focus({preventScroll:true});
 return true
}
