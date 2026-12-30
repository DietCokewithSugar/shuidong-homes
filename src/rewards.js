// Presentation only. A single short-lived overlay, no game RNG and no per-spark DOM nodes.
const Rewards=(()=>{
 const {PI,sin,cos,max,min,sqrt}=Math,T=2*PI;
 const $=id=>document.getElementById(id);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const enabled=()=>!document.hidden&&!document.body.classList.contains('quiet')&&!reduced.matches;
 const clamp=t=>min(1,max(0,t)),out=t=>1-(1-t)**3;
 const colors=['#ffbe2b','#60eb9e','#41dafe','#cd86ff','#ffcb32'];
 let canvas,ctx,frame=0,events=[],animations=new Map();
 function clear(){
  if(frame)cancelAnimationFrame(frame);
  events=[];frame=0;
  for(const a of animations.values())a.cancel();
  animations.clear();
  if(canvas){canvas.remove();canvas=null;ctx=null}
 }
 function start(){
  if(canvas)return;
  canvas=document.createElement('canvas');canvas.id='rewards';canvas.setAttribute('aria-hidden','true');
  const w=innerWidth,h=innerHeight,d=min(window.devicePixelRatio||1,1.6,sqrt(1150000/(w*h)));
  canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);
  ctx=canvas.getContext('2d');ctx.scale(d,d);ctx.lineJoin='round';
  document.body.append(canvas)
 }
 function center(el){
  const b=el.getBoundingClientRect();
  return [b.left+b.width/2,b.top+b.height/2]
 }
 function pulse(el,color){
  if(!enabled()||!el?.animate)return;
  animations.get(el)?.cancel();
  const a=el.animate([{transform:'scale(1)'},{transform:'scale(1.14)',filter:'drop-shadow(0 0 6px '+color+')',offset:.32},{transform:'scale(.97)',offset:.72},{transform:'scale(1)'}],{duration:350,easing:'ease-out'});
  animations.set(el,a);a.onfinish=()=>{if(animations.get(el)===a)animations.delete(el)}
 }
 function circle(x,y,r,fill,border,w=1.5){
  ctx.beginPath();ctx.arc(x,y,r,0,T);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(border){ctx.strokeStyle=border;ctx.lineWidth=w;ctx.stroke()}
 }
 function gem(x,y,r,a,color,points){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();
  for(let i=0;i<points*2;i++){
   const b=PI*i/points,l=i%2?r*(points===4?.28:.52):r;
   ctx.lineTo(sin(b)*l,-cos(b)*l)
  }
  ctx.closePath();ctx.fillStyle=color;ctx.strokeStyle=points===5?'#884414':'#fffce4';
  ctx.lineWidth=points===5?1.6:1;ctx.stroke();ctx.fill();
  if(r>6)circle(-r*.14,-r*.18,r*.18,'#fffce8');
  ctx.restore()
 }
 function tokenAt(x,y,turn,r,mint){
  ctx.save();ctx.translate(x,y);ctx.rotate(.4*sin(turn));ctx.scale(max(.19,Math.abs(cos(turn))),1);
  const edge=mint?'#0b5341':'#984613';
  circle(.5,1.7,r,mint?'#24886b':'#ee8412',edge,1.8);
  circle(0,0,r,mint?'#8affbd':'#ffdf4b',edge,1.5);
  circle(0,0,r*.73,mint?'#47dca2':'#ffb32b',mint?'#1c9666':'#e9921d',1);
  ctx.strokeStyle='#fffacf';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.82,3.34,4.8);ctx.stroke();
  if(mint)gem(0,0,r*.48,.1,'#fffad1',4);
  else{
   ctx.strokeStyle=edge;ctx.lineWidth=1.7;ctx.beginPath();
   ctx.moveTo(-3.2,-3.7);ctx.lineTo(0,0);ctx.lineTo(3.2,-3.7);ctx.moveTo(0,0);ctx.lineTo(0,5);
   for(const h of [0,2.5]){ctx.moveTo(-3.4,h);ctx.lineTo(3.4,h)}
   ctx.stroke()
  }
  ctx.restore()
 }
 function sparks(e,t){
  const {x,y,color,r,big,local}=e;
  const u=clamp(t/.47);
  if(u<1){
   const wave=out(u);
   ctx.globalAlpha=.8*(1-u);
   circle(x,y,r*(.08+.8*wave),null,color,6*(1-u)+1);
   circle(x,y,r*(.06+.73*wave),null,'#fffde3',2.6);
   const light=ctx.createRadialGradient(x,y,0,x,y,r*.86);
   light.addColorStop(0,'#fffde7');light.addColorStop(.4,color+'88');light.addColorStop(1,color+'00');
   circle(x,y,r*.86,light)
  }
  const total=big?32:local?10:18;
  for(let i=0;i<total;i++){
   const a=T*i/total+.16*sin(i*9),p=clamp((t-(i%4)*.017)/(.52+(i%7)*.047));
   if(!p||p>=1)continue;
   const d=r*(.58+.5*(i*17%13)/13),reach=(.15+.87*out(p))*d,xx=x+cos(a)*reach,yy=y+sin(a)*reach*.86+(p*p-.36*p)*d*.58;
   const size=(.32+sin(PI*p)*.78)*(local?5:big?9:7);
   ctx.globalAlpha=clamp((1-p)*4);
   if(i%3===0){
    const trail=(1-p)**2*r*.29;
    ctx.strokeStyle=i%2?color:'#fffef3';ctx.lineWidth=2.8*(1-p)+.4;
    ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-cos(a)*trail,yy-sin(a)*trail);ctx.stroke()
   }else gem(xx,yy,size,p*(i%2?2:-3)+a,i%4===1?'#ffdf54':i%3===1?'#fff7bb':color,i%4===1?5:4)
  }
 }
 function confetti(e,t){
  const width=min(500,innerWidth),palette=[e.color,'#ff7657','#61dfbf','#ffe461','#fffcdf'];
  for(let i=0;i<36;i++){
   const p=clamp((t-i%5*.033)/(.99+.14*(i%5)));
   if(!p||p===1)continue;
   const side=i%2?1:-1;
   const x=e.x+side*width*(.06+(.19+.27*(i*7%11)/11)*out(p)) + sin(i+9*p)*12;
   const y=e.y+width*(.18-.92*p*(1+(i%6)*.17)+1.62*p*p);
   ctx.save();ctx.globalAlpha=clamp((1-p)*3);ctx.translate(x,y);ctx.rotate(p*8+i);
   ctx.fillStyle=palette[i%5];ctx.fillRect(-3,-6,6*cos(i+p*17),11);ctx.restore()
  }
 }
 function flight(e,t){
  const {x,y,tx,ty,mint}=e;
  for(let i=0;i<e.amount;i++){
   const p=clamp((t-.035*i)/.73);
   if(p<=0||p>=1)continue;
   const a=i*2.4-.9,reach=32+(i%3)*15;
   const z=out(clamp(p/.45)),u=clamp((p-.29)/.71)**2;
   const x0=x+cos(a)*reach*z,y0=y+sin(a)*reach*.62*z-38*z+20*p*p;
   const xx=x0+(tx-x0)*u,yy=y0+(ty-y0)*u-60*u*(1-u);
   ctx.globalAlpha=clamp((1-p)*10);
   if(u>.04){
    ctx.strokeStyle=mint?'#8fffcaaf':'#ffe37cdd';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+(x0-tx)*.065,yy+(y0-ty)*.065);ctx.stroke()
   }
   tokenAt(xx,yy,p*7+i*3.7,(mint?9:11)*(.55+.45*z),mint)
  }
  if(t>.71&&!e.hit){
   e.hit=true;pulse(e.target,e.color)
  }
 }
 function draw(now){
  frame=0;
  if(!enabled())return clear();
  ctx.clearRect(0,0,innerWidth,innerHeight);
  events=events.filter(e=>{
   const t=(now-e.at)/1000;
   if(t<0)return true;
   if(t>e.life)return false;
   if(t<.95)sparks(e,t);
   if(e.big)confetti(e,t);
   if(e.amount)flight(e,t);
   ctx.globalAlpha=1;
   return true
  });
  if(events.length)frame=requestAnimationFrame(draw);
  else{canvas.remove();canvas=null;ctx=null}
 }
 function showcase(canvas,card,level){
  if(!enabled())return;
  const start=performance.now(),grand=card.q===4;
  const pose=Atlas.entrance(canvas,card.t,card.c,level,grand);
  let last=-100;
  function rotate(now){
   if(!canvas.isConnected)return;
   const p=enabled()?clamp((now-start)/(grand?920:690)):1;
   if(now-last>=40||p===1){pose(p);last=now}
   if(p<1)requestAnimationFrame(rotate)
  }
  requestAnimationFrame(rotate);
  play('win',canvas,card.q,1,280)
 }
 // Passive collection is a single composited icon, no full-screen particle pass.
 function coin(position){
  if(!enabled()||events.length||$('rentCoin'))return;
  const [x,y]=position,[u,v]=center($('cashIcon'));
  if(y<130||y>innerHeight-40)return;
  const el=document.createElement('i');el.id='rentCoin';el.setAttribute('aria-hidden','true');
  el.innerHTML=token('coin',19);
  document.body.append(el);
  if(!el.animate){el.remove();return}
  const path=(a,b,s)=>'translate3d('+a+'px,'+b+'px,0) scale('+s+')';
  const a=el.animate([
   {transform:path(x,y,.48),opacity:0},
   {transform:path(x-10,y-28,1.2),opacity:1,offset:.2},
   {transform:path((x+u)/2-22,(v+y)/2-48,1),opacity:1,offset:.6},
   {transform:path(u,v,.55),opacity:.2}
  ],{duration:880,easing:'cubic-bezier(.45,0,.66,.86)'});
  animations.set(el,a);
  a.onfinish=()=>{animations.delete(el);el.remove()};
  a.oncancel=()=>el.remove()
 }
 function play(kind,source,q=0,count=1,delay=0,target=null){
  if(!enabled()||!source)return;
  if(kind==='rent'){coin(source);return}
  if(kind==='fountain'){
   if(events.length||source[1]<92)return;
   const [tx,ty]=center($('cashIcon'));
   events.push({x:source[0],y:source[1],tx,ty,amount:7,target:$('cash'),color:'#ffca43',
    r:42,local:true,at:performance.now(),life:1.08});
   start();if(!frame)frame=requestAnimationFrame(draw);return
  }
  const local=kind==='press'||kind==='node'||kind==='trait';
  const big=kind==='win'||kind==='rebirth'||kind==='open'||kind==='take';
  const mint=['build','renovate','open'].includes(kind);
  const amount=kind==='take'?11:mint?min(8,3+q+Math.floor(sqrt(count))):0;
  const [x,y]=Array.isArray(source)?source:center(source);
  if(amount)target??=$(mint?'rate':'cash');
  const [tx,ty]=amount?center(target):[0,0];
  const color=kind==='renovate'?'#4affc6':colors[q]||colors[0];
  const r=local?(kind==='press'?42:31):big?min(228,innerWidth*.49):min(134,76+q*13+count*3);
  const e={x,y,tx,ty,target,mint,amount,color,r,local,big,at:performance.now()+delay,life:big?1.8:amount?1.14:.9};
  if(kind==='node')pulse(source,color);
  if(events.length>=5)events.shift();
  events.push(e);start();
  if(!frame)frame=requestAnimationFrame(draw)
 }
 window.addEventListener('resize',clear);
 document.addEventListener('visibilitychange',clear);
 return {play,clear,pulse,showcase}
})();
