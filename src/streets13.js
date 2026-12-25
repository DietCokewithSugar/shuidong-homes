// The map owns projection and effects only. The engine validates the plot,
// computes adjacency and settles the rent bubble on the simulation clock.
const Streets13=(()=>{
 const cap=28,choices=new WeakMap(),map=document.getElementById('map6');
 const bubble=document.createElement('button');
 bubble.id='bubble13';bubble.hidden=true;map.appendChild(bubble);
 const motion=()=>!s.quiet&&!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const district=land=>Math.floor(land/cap);
 const lot=land=>pad(land%cap+1)+'号地';
 function choice(p,x){
  const pick=choices.get(p);
  return pick&&pick.tenant===x?.id&&Street13.valid(s,p,pick.land)?pick.land:Street13.slot(s,p)
 }
 const gain=(p,x)=>x?Street13.preview(s,p,x,choice(p,x)):0;
 function bonusRate(p,x,extra){
  const base=Match9.quote(p,x).net;
  return gain11(E.gain(s,base+extra)-E.gain(s,base))
 }
 function location(p,x){
  if(!x||!s.deals.some(h=>h.c===p.c))return '';
  const land=choice(p,x),kind=Street13.kind(x),bonus=gain(p,x);
  const summary=bonus?kind+' '+bonusRate(p,x,bonus):kind+' · 缺邻居';
  return '<details class="lots13" data-p="'+p.id+'" data-x="'+x.id+'"><summary>'+
   '<b>'+lot(land)+'</b><strong>'+summary+'</strong><span>选址</span></summary><div class="choose13"></div></details>'
 }
 function showPicker(details){
  const p=leads().find(h=>h.id===+details.dataset.p),x=person(+details.dataset.x);
  if(!p||!x)return;
  const own=s.deals.filter(h=>h.c===p.c),occupied=new Set(own.map(h=>h.land6)),land=choice(p,x);
  const blocks=new Set([district(Street13.slot(s,p)),...own.map(h=>district(h.land6))]);
  const name=n=>(blocks.size>1?'片区'+(district(n)+1)+' · ':'')+lot(n);
  const plots=[];
  for(const b of blocks)for(let n=b*cap;n<(b+1)*cap;n++){
   if(!occupied.has(n))plots.push({n,add:Street13.preview(s,p,x,n)})
  }
  plots.sort((a,b)=>b.add-a.add||a.n-b.n);
  const choicesMarkup=plots.map(({n,add})=>'<option value="'+n+'" '+(n===land?'selected':'')+'>'+name(n)+(add?'　'+bonusRate(p,x,add):'　暂无组合')+'</option>').join('');
  const near=own.filter(h=>district(h.land6)===district(land)&&ADJ13[p.c][land%cap].includes(h.land6%cap));
  const neighbors=near.map(h=>lot(h.land6)+' · '+(h.client?Street13.kind(h.client):'自动招租')).join('，');
  const picker=details.querySelector('.choose13');
  picker.innerHTML='<select aria-label="选择地块">'+choicesMarkup+'</select>'+
   '<canvas width="560" height="440" aria-label="签约后的街区预览"></canvas>'+
   '<p>'+(neighbors?'相邻 '+neighbors:'这里还没有邻居')+'</p><small>同类租客住在相邻地块，新签房屋加收基础租金的 '+(s.office?.stars>=3?8:4)+'%。每栋只加一次。</small>';
  District.preview13(picker.querySelector('canvas'),{...p,land6:land,client:x},own.filter(h=>district(h.land6)===district(land)));
  picker.querySelector('select').onchange=e=>{
   const n=+e.target.value;
   if(screenName!=='view'||!plots.some(a=>a.n===n))return;
   choices.set(p,{tenant:x.id,land:n});refresh()
  }
 }
 document.addEventListener('toggle',e=>{
  if(e.target.matches?.('details.lots13[open]'))showPicker(e.target)
 },true);
 let pending=null,projection=null,celebration=null;
 function signed(id){pending={owner:s,id}}
 function burst(id,text){
  celebration?.el.remove();celebration=null;
  if(!motion())return;
  const el=document.createElement('div');el.className='coins13';el.setAttribute('aria-hidden','true');
  for(let i=-2;i<=2;i++){
   const coin=document.createElement('i');
   coin.style.setProperty('--dx',i*26+'px');coin.style.setProperty('--dy',(-94+9*i*i)+'px');
   coin.style.animationDelay=(80+Math.abs(i)*43)+'ms';el.append(coin)
  }
  const label=document.createElement('b');label.textContent=text;el.append(label);
  map.append(el);celebration={el,id,owner:s};
  setTimeout(()=>{el.remove();if(celebration?.el===el){celebration=null;tick()}},1460)
 }
 function anchor(el,t){
  el.style.left=t.px+'px';el.style.top=(t.py-t.rise-6)+'px'
 }
 function project(targets,focus,width,height){
  projection={targets,focus,width,height,owner:s,city:s.city};tick()
 }
 function hide(){
  bubble.hidden=true;map.classList.remove('awarding13')
 }
 function tick(){
  if(modal.open||document.hidden)return hide();
  if(pending){
   const {id,owner}=pending;pending=null;
   const p=owner===s&&s.deals.find(h=>h.id===id&&h.c===s.city);
   if(p){
    hide();District.arrive13(p,motion());
    burst(id,p.street?Street13.kind(p.client)+' '+gain11(ownedRate13(p.street)):p.client?'入住成功':'购入成功');
    return
   }
  }
  if(!projection||projection.owner!==s||projection.city!==s.city)return hide();
  const {targets,focus,width,height}=projection;
  if(celebration){
   const t=targets.find(t=>t.id===celebration.id);
   if(t&&celebration.owner===s&&motion()){
    anchor(celebration.el,t);map.classList.add('awarding13');bubble.hidden=true;return
   }
   celebration.el.remove();celebration=null
  }
  if(s.trial||!s.biz||s.time<(s.nextBubble??8)||!targets.length)return hide();
  const visible=t=>t.px>=46&&t.px<=width-46&&t.py>=62&&t.py-t.rise<height-48;
  const t=targets.find(t=>t.id===focus&&visible(t))||targets.find(visible);
  const p=t&&s.deals.find(h=>h.c===s.city&&h.id===t.id);
  const fee=p&&E.prize(s,p);
  if(!fee)return hide();
  // Keep the whole 44px target clear of the location button and camera bar.
  bubble.style.left=t.px+'px';
  bubble.style.top=Math.max(95,t.py-t.rise-6)+'px';
  map.classList.toggle('awarding13',t.id===focus);
  const text='+'+compact11(fee);
  if(bubble.dataset.do!=='bubble13:'+p.id||bubble.dataset.value!==text){
   bubble.dataset.do='bubble13:'+p.id;bubble.dataset.value=text;
   bubble.innerHTML='<i aria-hidden="true">¥</i><b>'+text+'</b>';
   bubble.setAttribute('aria-label',p.name+' · 领取租金奖励 '+cash(fee))
  }
  bubble.hidden=false
 }
 function claim(id){
  if(modal.open||document.hidden||bubble.hidden||bubble.dataset.do!=='bubble13:'+id)return;
  const amount=E.bubble(s,id);hide();
  if(amount){burst(id,'+'+cash(amount));commit('额外租金 +'+cash(amount))}
 }
 return {location,choice,gain,signed,tick,project,claim}
})();
