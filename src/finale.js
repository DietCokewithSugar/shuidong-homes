// A short postcard over the actual street. Receipts, trophies and save writes
// belong to the transaction, and never depend on this optional presentation.
const CityFinale=(()=>{
 'use strict';
 const {sin,cos,PI,max,min,abs}=Math,turn=2*PI;
 const sat=x=>max(0,min(1,x)),ramp=(a,b,x)=>sat((x-a)/(b-a));
 const smooth=(a,b,x)=>{const q=ramp(a,b,x);return q*q*(3-2*q)};
 const wave=(x,at,length)=>sat(1-abs(x-at)/length);
 const look=[
  ['#081e34','#08265c6a','#ffdc8a'],['#341327','#3c0e358c','#ffd588'],
  ['#36161c','#59242150','#ffda76'],['#10153b','#11154886','#9ffafb'],
  ['#0f1b38','#0c204c83','#ffd582'],['#012a44','#041a5482','#79fff1']
 ];
 const wing='<svg aria-hidden="true" viewBox="0 0 74 14"><path d="M0 7 51 5.8 55 7l-4 1.2zM65 0q1 6 8 7-7 1-8 7-1-6-8-7 7-1 8-7M37 2h16l3 1H41zM37 12h16l3-1H41z"/></svg>';
 // Same piano scale as the street. One dry pluck + a short glass overtone.
 const melody=[[0,4,7,12,16],[2,7,9,14,19],[0,7,9,12,19],[4,7,11,14,19],[2,5,9,12,17],[0,7,12,16,24]];
 function score(city,audio){
  let ctx,level,bus,idx=0;
  const beats=[.07,.29,.51,.83,1.45],notes=melody[city];
  function silence(){
   if(!bus)return;
   const last=bus;bus=null;
   try{last.gain.setTargetAtTime(0,ctx.currentTime,.01);setTimeout(()=>last.disconnect(),80)}catch{}
  }
  function play(t){
   if(idx===beats.length||beats[idx]>t)return;
   while(beats[idx+1]<=t)idx++;
   const note=idx++;
   try{
    const option=audio?.();if(!option?.volume||!option.context||option.context.state!=='running')return;
    ctx=option.context;
    if(!bus){bus=ctx.createGain();bus.connect(ctx.destination)}
    level=sat(option.volume);bus.gain.value=.032*level;
    const hz=261.626*2**(notes[note]/12),start=ctx.currentTime;
    function bell(f,volume,d){
     const o=ctx.createOscillator(),env=ctx.createGain();
     o.frequency.value=f;o.connect(env);env.connect(bus);env.gain.setValueAtTime(.0001,start);
     env.gain.linearRampToValueAtTime(volume,start+.013);env.gain.exponentialRampToValueAtTime(.0001,start+d);
     o.start(start);o.stop(start+d+.01)
    }
    bell(hz,1,.93);bell(hz*2.007,.18,.34);
    if(note===3||note===4)bell(hz*.25,.77,1.28)
   }catch{}
  }
  return {play,silence}
 }
 let active;
 function start({city,quiet=false,paused,audio,done,next=Empire.cities[city+1]}){
  active?.stop();
  const [deep,wash,foil]=look[city];
  const host=document.createElement('section'),before=document.activeElement;
  host.id='cityFinale';host.dataset.city=city;
  host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-labelledby','cityFinaleTitle');
  host.style.setProperty('--deep',deep);host.style.setProperty('--wash',wash);host.style.setProperty('--foil',foil);
  const subtitle=city===5?'马尔代夫，已收入囊中':next?'下一站<b></b>':'十种房型已集齐';
  const heading=city===5?'六城圆满':Empire.cities[city]+'<i>，</i>已收入囊中';
  host.innerHTML='<canvas aria-hidden="true"></canvas><div class="finaleTitle" id="cityFinaleTitle"><span>'+wing+Empire.label(city,9)+wing+'</span><strong>'+heading+'</strong><p>'+subtitle+'</p></div><button type="button">跳过</button>';
  if(host.querySelector('b'))host.querySelector('b').textContent=Number.isInteger(next)?Empire.cities[next]:next;
  const button=host.querySelector('button'),title=host.querySelector('.finaleTitle');
  const canvas=host.querySelector('canvas'),music=score(city,audio);
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  quiet=!!(quiet||media?.matches);
  canvas.hidden=quiet;
  document.body.append(host);document.body.classList.add('cityShow');
  let live=true,raf=0,previous=null,elapsed=0,paint;
  function end(reason){
   if(!live)return;
   live=false;active=null;cancelAnimationFrame(raf);
   document.removeEventListener('visibilitychange',pause);
   document.removeEventListener('keydown',keys,true);
   music.silence();host.remove();document.body.classList.remove('cityShow');
   canvas.width=canvas.height=0;
   if(before?.isConnected&&!before.closest('[inert]'))before.focus?.({preventScroll:true});
   if(reason)done?.(reason)
  }
  // A native onHide can freeze the next frame without changing document.hidden.
  function pause(){previous=null;music.silence()}
  function reduce(){
   quiet=canvas.hidden=true;music.silence();title.style.transform=''
  }
  function keys(e){
   if(!['Escape','Enter',' ','Tab'].includes(e.key))return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.key==='Tab'){host.classList.add('usingKeys');button.focus({preventScroll:true})}
   else if(!e.repeat)end('skip')
  }
  function frame(now){
   if(!live)return;
   if(document.hidden||paused?.()){pause();raf=requestAnimationFrame(frame);return}
   if(previous!==null)elapsed+=max(0,now-previous)*.001;
   previous=now;
   if(!quiet&&media?.matches)reduce();
   if(elapsed>=(quiet?1.8:3.2)){end('finish');return}
   const t=elapsed,show=quiet?1:smooth(.47,1.02,t),fade=quiet?1:smooth(3.2,2.84,t);
   title.style.opacity=show*fade;
   if(!quiet)title.style.transform='translateY('+(1-show)*17+'px)';
   host.style.setProperty('--dusk',quiet?.72:smooth(.05,.7,t)*fade);
   host.style.setProperty('--shade',show*fade);
   if(!quiet){
    music.play(t);
    try{
     if(!paint)paint=effect(canvas,city,title);
     canvas.style.opacity=fade;paint(t)
    }catch{reduce()}
   }
   raf=requestAnimationFrame(frame)
  }
  document.addEventListener('keydown',keys,true);document.addEventListener('visibilitychange',pause);
  host.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(button.contains(e.target))end('skip')});
  button.focus({preventScroll:true});
  active={pause,stop:()=>end(),skip:()=>end('skip')};
  raf=requestAnimationFrame(frame);
  return active
 }

 function glow(color){
  const el=document.createElement('canvas');el.width=el.height=72;
  const g=el.getContext('2d'),map=g.createRadialGradient(36,36,0,36,36,36);
  for(const [r,a] of [[0,'ff'],[.14,'c5'],[.45,'53'],[1,'00']])map.addColorStop(r,color+a);
  g.fillStyle=map;g.fillRect(0,0,72,72);return el
 }
 // A single, resolution-capped, transparent layer. Use the same plan axes as
 // the source maps, sampling the current orthographic projection once a frame.
 function effect(canvas,city,title){
  const c=canvas.getContext('2d'),cream='#fffddd',gold='#ffbc3d',mint='#66fff2';
  const fire=glow('#ff9821'),lime=glow('#24f9ff'),rose=glow('#ff3775');
  let w=0,h=0,x0,y0,sx,sy,sz,r,captionTop;
  const x=u=>x0+sx*u,y=(v,z=0)=>y0+sy*v+sz*z;
  const axis=(a,u,v)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)];
  // Convert immutable city lamps to map axes only once, never measure the
  // rendering stage per lamp. The deck position is independent of the map.
  const lamps=([Dongjiang,Jinli,null,Pujiang,Manhattan][city]?.lights||[])
   .map(([u,v,z])=>[...axis(.68,u,v),z]);
  let seed=7302+city;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const specks=Array.from({length:64},()=>({u:rand(),v:rand(),k:rand(),p:rand()*turn}));
  function glowAt(tex,X,Y,a,b,f){
   if(f<=0||a<=0||b<=0)return;
   c.globalAlpha=sat(f);c.drawImage(tex,X-a,Y-b,a*2,b*2)
  }
  function dot(X,Y,R,color,f){
   if(f<=0||R<=0)return;
   c.globalAlpha=sat(f);c.fillStyle=color;c.beginPath();c.arc(X,Y,R,0,turn);c.fill()
  }
  function ray(X,Y,U,V,color,b,f){
   if(f<=0)return;
   c.globalAlpha=sat(f);c.strokeStyle=color;c.lineWidth=b;
   c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke()
  }
  function star(X,Y,size,f,color=cream){
   if(f<=0||size<=0)return;
   c.save();c.translate(X,Y);c.scale(size*.77,size);
   c.globalAlpha=sat(f);c.fillStyle=color;c.beginPath();
   c.moveTo(0,-1);c.quadraticCurveTo(.05,-.06,1,0);c.quadraticCurveTo(.05,.06,0,1);
   c.quadraticCurveTo(-.05,.06,-1,0);c.quadraticCurveTo(-.05,-.06,0,-1);c.fill();c.restore()
  }
  function beacon(X,Y,start,t,tex=fire,k=1){
   const glow=smooth(start-.21,start,t)*smooth(start+.85,start+.12,t),peak=wave(t,start,.18);
   glowAt(tex,X,Y,r*k*(24+peak*33),r*k*(24+peak*32),glow);
   glowAt(tex,X,Y,r*k*91,r*k*4,glow*.65);
   star(X,Y,r*k*(10+15*peak),glow)
  }
  // Pools rise out of the water. Two opposite sweeps are timed to meet
  // under the Old Town, then run upstream along the branch of the Xizhi.
  function huizhou(){
   const shores=[
    [[-266,-79],[-209,-67],[-174,-37],[-132,-21],[-91,-15],[-61,-6],[-41,12],[-25,17],[8,22],[26,28],[39,28],[44,13],[40,-11],[38,-35],[44,-58],[76,-80],[116,-108]],
    [[-262,-22],[-231,-19],[-189,4],[-143,26],[-93,37],[-53,60],[-18,78],[12,85],[49,89],[94,112],[140,150]],
    [[112,-86],[76,-57],[63,-28],[69,2],[71,34],[93,60],[157,92],[229,76]]
   ];
   const bulbs=[];
   shores.forEach((line,j)=>{
    const path=Dongjiang.path(Dongjiang.curve(line));
    for(let i=0;i<path.l;i+=5.1){
     const [u,v]=path.at(i),[U,V]=path.at(i,j===0?4:-4);
     const at=[.33+i*.0038,.5+(path.l-i)*.0034,1.25+abs(i-118)*.004][j];
     bulbs.push({u,v,U,V,at})
    }
   });
   return t=>{
    for(const [i,b] of bulbs.entries()){
     const life=t-b.at;if(life<0)continue;
     const X=x(b.u),Y=y(b.v,1.65),p=wave(life,.13,.19),z=.85+.15*sin(t*5+i*11);
     glowAt(fire,X,Y,(11+8*p)*r,(11+6*p)*r,z*(.54+p*.4));
     dot(X,Y,r*(1.45+p),cream,z);
     if(i%3===1){
      const U=x(b.U),V=y(b.V);
      glowAt(fire,U,V,3*r,11*r,.52*z);
      for(let j=0;j<4;j++){
       const shift=r*3*sin(j*7+i*5+t*3);
       ray(U+shift-r*1.5,V+j*2*r,U+shift+r*1.4,V+j*2*r,gold,r,.67*z-j*.12)
      }
     }
     if(i%10===3)star(X,Y,10*r,p)
    }
    for(const [i,[u,v,z]] of lamps.entries()){
     const X=x(u),Y=y(v,z);
     const at=1.07+i*.051;
     glowAt(fire,X,Y,r*9,r*11,smooth(at-.1,at,t));
     dot(X,Y,r*1.6,cream,smooth(at-.1,at,t));
     if(i%3===0)beacon(X,Y,at,t,fire,.55)
    }
   }
  }
  // Red silk ribs, a bright opening and a trailing tassel. The lanterns drift
  // up from Yulin Road and the theatre while the shells fall under gravity.
  function chengdu(t){
   for(const [i,[u,v,z]] of lamps.entries()){
    const q=t-.26-i*.025;if(q<0)continue;
    const X=x(u),Y=y(v,z);
    glowAt(fire,X,Y,12*r,10*r,.88);dot(X,Y,1.6*r,cream,1)
   }
   for(const [cx,cy,at,radius] of [[.26,.29,.9,63],[.72,.18,1.24,78],[.57,.38,1.8,61],[.18,.14,2.06,45]]){
    const age=t-at,X=cx*w,Y=cy*h;
    if(age<-.42||age>1.18)continue;
    if(age<0){
     const dy=age*age*420*r;
     ray(X,Y+dy,X,Y+dy+16*r,gold,1.75*r,1);
     glowAt(fire,X,Y+dy,9*r,14*r,1);continue
    }
    beacon(X,Y,at,t);
    for(let i=0;i<40;i++){
     const a=turn*i/40,k=radius*r*(i%2?.69:1);
     const spread=k*(1-Math.exp(-3.6*age)),tail=k*(1-Math.exp(-3.6*max(0,age-.126)));
     const f=smooth(1.1,.34,age),x1=X+cos(a)*spread,y1=Y+sin(a)*spread+age*age*42*r;
     ray(x1,y1,X+cos(a)*tail,Y+sin(a)*tail+max(0,age-.126)**2*42*r,i%2?'#ff744b':gold,1.3*r,f);
     dot(x1,y1,1.6*r,cream,f)
    }
   }
   for(let i=0;i<20;i++){
    const {u,v,k,p}=specks[i],age=t-i*.061-.09;
    if(age<=0)continue;
    const X=(.09+u*.82)*w+sin(age*1.8+p)*19*r,Y=(.58+v*.3)*h-age*(.19+.092*k)*h;
    const scale=(.36+k*.9)*r;
    glowAt(fire,X,Y,26*scale,29*scale,smooth(0,.27,age));
    c.save();c.translate(X,Y);c.rotate(.18*sin(age*2+p));c.scale(scale,scale);
    c.globalAlpha=smooth(0,.27,age);
    c.fillStyle='#f64522';c.beginPath();c.ellipse(0,0,7.5,9,0,0,turn);c.fill();
    c.strokeStyle='#ffae3b';c.lineWidth=1;c.beginPath();c.ellipse(0,0,4.4,9,0,0,turn);c.stroke();
    c.fillStyle='#ffda70';c.fillRect(-4,-9.2,8,1.7);c.fillRect(-4,7,8,2.4);c.fillRect(-.8,10,1.6,5.3);
    c.fillStyle='#fff5bc';c.beginPath();c.ellipse(0,4,3.7,3.3,0,0,turn);c.fill();
    c.restore()
   }
  }
  function beijing(t){
   // Hips and upturned corners share the height and width of the gates.
   for(const [i,[v,z,b]] of [[-48,10,14],[-91,13,20],[-117,11,17],[-130,10,14]].entries()){
    const at=.47+i*.21,f=smooth(at,at+.17,t),X=x(39),Y=y(v,z),B=b*sx;
    glowAt(fire,X,Y,B*1.82,20*r,.85*f);
    c.strokeStyle=cream;c.globalAlpha=f*.93;c.lineWidth=1.7*r;c.beginPath();
    c.moveTo(X-B,Y-1.6*r);c.bezierCurveTo(X-B*.86,Y+2.6*r,X+B*.86,Y+2.6*r,X+B,Y-1.6*r);c.stroke();
    for(const d of [-1,1])star(X+d*B,Y-1.6*r,8*r,wave(t,at+.23,.35))
   }
   for(const {u,v,k,p} of specks){
    const f=smooth(.26,.73,t),a=(t*(.26+.13*k)+v)%1;
    const X=(u*1.3-.34+.41*a)*w+sin(p+6*a)*19*r,Y=(a*1.3-.18)*h;
    const size=(.25+k**3)*r;
    glowAt(fire,X,Y,14*size,14*size,.55*f);
    c.save();c.translate(X,Y);c.rotate(p+t*(1.6+k));
    c.scale(size*(.26+.74*abs(cos(5*a+p))),size);c.globalAlpha=f*.98;
    c.fillStyle=k>.55?'#ffdf55':'#ffac26';c.beginPath();
    c.moveTo(0,5);c.quadraticCurveTo(-3,1,-10,-3);c.bezierCurveTo(-9,-8,-2,-10,-1,-8);
    c.lineTo(0,-5);c.lineTo(1,-8);c.bezierCurveTo(3,-10,9,-7,10,-3);c.quadraticCurveTo(3,1,0,5);c.fill();
    c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(-1,3,0,0);
    for(const i of [-2,-1,1,2]){c.moveTo(0,4);c.lineTo(i*3,-7+abs(i))}
    c.strokeStyle='#fffa9a';c.lineWidth=.79;c.stroke();c.restore()
   }
  }
  function beam(X,Y,delta,amount,tint,width=1){
   if(amount<=0)return;
   c.save();c.translate(X,Y);c.rotate(delta);
   const beam=c.createLinearGradient(0,0,0,-Y*1.6);
   beam.addColorStop(0,tint+'bb');beam.addColorStop(.68,tint+'52');beam.addColorStop(1,tint+'00');
   c.globalAlpha=sat(amount);c.fillStyle=beam;
   c.beginPath();c.moveTo(0,1);c.lineTo(-Y*.088*width,-Y*1.63);c.lineTo(Y*.088*width,-Y*1.63);c.fill();
   c.restore()
  }
  function shanghai(t){
   for(let j=0;j<4;j++){
    const [a,b,z]=[[19,-117,74],[45,-156,72],[69,-132,64],[94,-151,86]][j];
    const [u,v]=axis(.47,a,b),X=x(u),Y=y(v,z),at=.65+.11*j;
    const rise=smooth(at-.38,at,t),f=.69+.23*sin(j*2+t*5),col=j%2?mint:'#ff8bcb';
    glowAt(j%2?lime:rose,X,Y,20*r,19*r,rise*f);
    const foot=y(v);
    ray(X,foot,X,foot+(Y-foot)*rise,col,1.4*r,rise*f);
    beam(X,Y,sin(t*1.93+j*.97)*.78-.35,rise*.87,col);
    star(X,Y,(10+wave(t,at+.2,.21)*10)*r,rise)
   }
   for(const [i,[u,v,z]] of lamps.entries()){
    const X=x(u),Y=y(v,z),f=smooth(.62,.97,t-i*.009),col=(i%4)<2;
    glowAt(col?lime:rose,X,Y,12*r,10*r,f*(.71+.28*sin(i*.43+t*7)));
    dot(X,Y,1.4*r,col?mint:'#ffd5ef',f);
    if(i%7===1)beam(X,Y,.82*sin(t*1.84+i*.2),.44*f,col?mint:'#ff8bcb',.65)
   }
   // The light boats follow the river centreline rather than crossing streets.
   for(const sign of [-1,1])for(let i=0;i<32;i++){
    const a=sign*(-174+(t-.46)*141-i*1.8),b=-60+.64*a-56*Math.tanh((a+10)/74)+9*sign;
    const [u,v]=axis(.47,a,b),f=smooth(32,0,i),X=x(u),Y=y(v);
    glowAt(sign<0?lime:rose,X,Y,r*7,r*7,.39*f);dot(X,Y,r*1.52,cream,f)
   }
  }
  function manhattan(t){
   // Five floors on the podium, twin setbacks and rooftop beacons. Model
   // coordinates are local to the San Remo, scaled 1.145 on the avenue.
   const [u,v]=axis(-.645,-41,-155),f=smooth(.32,1.3,t);
   for(const d of [-1,1]){
    const [a,b]=axis(-.645,d*10.63*1.145,0),X=x(u+a),Y=y(v+b,60.35);
    glowAt(fire,X,Y,26*r,26*r,.75*f);
    beam(X,Y,d*(.4+.22*sin(2.7*t))+.21,.75*f,'#ffdf83',1.23);
    star(X,Y,r*14,f)
   }
   for(let row=0;row<14;row++){
    const at=.28+row*.075,lit=smooth(at,at+.115,t);
    if(!lit)continue;
    const base=row<8,z=(base?2.5+2.75*row:25.08+2.31*(row-8))*1.145;
    for(const d of base?[0]:[-1,1]){
     const n=base?17:4,a=d*10.63,b=base?7.01:4.73;
     for(let j=0;j<n;j++){
      const [U,V]=axis(-.645,(a+(j-(n-1)/2)*2.04)*1.145,b*1.145);
      const X=x(u+U),Y=y(v+V,z);
      glowAt(fire,X,Y,6*r,4*r,.45*lit);
      ray(X,Y,X,Y+max(1.5,abs(sz)*1.28),(j+row)%4?cream:gold,max(1.15,sx),lit)
     }
    }
   }
   const p=Avenue.landmarkPoint();
   if(p){
    for(let i=0;i<8;i++){
     const s=smooth(.6+.095*i,.76+.095*i,t),Y=p.baseY+(p.y-p.baseY)*(.11+i*.11);
     glowAt(fire,p.x,Y,max(9*r,sx*7),3*r,s*.79);
     for(const d of [-1,1])dot(p.x+d*2*sx,Y,r*1.17,cream,s)
    }
    for(const d of [-1,1])beam(p.x,p.y,d*(.5+.39*sin(2.6*t)),f*.86,'#ffe698')
   }
   for(const [i,[u,v,z]] of lamps.entries()){
    const X=x(u),Y=y(v,z),on=smooth(1,1.28,t-.27*sin(i*.29));
    glowAt(fire,X,Y,6*r,6*r,.82*on);dot(X,Y,1.18*r,cream,on)
   }
  }
  function maldives(t){
   // Twin wakes sweep in from the notch, scatter foam and meet at the tip.
   const size=min(4.92*sx,w/35.5,h/34,(captionTop-30*r)/22);
   const center=min(y(3,-1.4),captionTop-r*16-size*.76*17);
   for(const side of [-1,1])for(let i=0;i<190;i++){
    const q=i/189,p=q*PI,age=t-(.17+q*1.55);if(age<0)break;
    const f=1-.38*smooth(.12,.68,age),j=4.5*i+2.1*t,crest=(sin(i*3.21+side)+.5*sin(i*7.73+t*4))*2;
    const X=x0+side*(size*16*sin(p)**3+r*crest);
    const Y=center-size*.76*(13*cos(p)-5*cos(2*p)-2*cos(3*p)-cos(4*p))+sin(j)*1.5*r;
    const spread=(4+smooth(.09,.68,age)*12)*r;
    const alpha=f*(.75+.25*sin(j));
    glowAt(lime,X,Y,spread,spread,.51*alpha);
    dot(X,Y,1.63*r,cream,alpha);
    if(i%2){
     const xx=X+spread*cos(j*.67+8*i),yy=Y+spread*sin(j*.57+i*7);
     dot(xx,yy,1.34*r,mint,alpha);
     if(i%11===1)star(xx,yy,9*r*alpha,f)
    }
   }
   for(const {u,v,k,p} of specks){
    const X=x0+sx*(u-.5)*195,Y=y0+sy*(v-.5)*212+sin(p+2*t)*r*2;
    const a=smooth(.52,1.4,t)*(.5+.5*sin(p+t*4));
    glowAt(lime,X,Y,9*r,9*r,.68*a);
    ray(X-k*r*4,Y,X+r*2,Y,mint,1.38*r,a)
   }
   beacon(x0,center+size*.76*17,1.81,t,lime)
  }
  const paint=[null,chengdu,beijing,shanghai,manhattan,maldives];
  const draw=city===0?huizhou():paint[city];
  return t=>{
   if(w!==canvas.clientWidth||h!==canvas.clientHeight){
    w=canvas.clientWidth;h=canvas.clientHeight;captionTop=title.offsetTop;
    const dpr=min(devicePixelRatio||1,2,Math.sqrt(800000/max(1,w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);r=min(1.86,max(.78,min(w,h)/378));
    c.lineCap='round'
   }
   if(!w||!h)return;
   c.clearRect(0,0,w,h);
   const origin=Avenue.screen(0,0,0);if(!origin)return;
   [x0,y0]=origin;
   sx=(Avenue.screen(...Dongjiang.world(100,0))[0]-x0)/100;
   sy=(Avenue.screen(...Dongjiang.world(0,100))[1]-y0)/100;
   sz=(Avenue.screen(0,0,100)[1]-y0)/100;
   const p=Avenue.landmarkPoint();
   if(p&&t<.94)beacon(p.x,p.y,.24,t,city>2?lime:fire);
   draw(t);
   if(p&&t>1.22)beacon(p.x,p.y,1.63,t,city===5?lime:fire)
  }
 }
 return {start}
})();
