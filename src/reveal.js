// Drive through the tunnel, brake on the turntable, then stamp the award.
// Game state is settled before the presentation. No drawing or audio callback
// can consume a key or replace the vehicle selected by the game.
const CarReveal=(()=>{
 const {PI,sin,cos,min,max,abs,pow}=Math,TAU=2*PI;
 const clamp=x=>min(1,max(0,x)),ramp=(a,b,x)=>clamp((x-a)/(b-a)),ease=x=>x*x*(3-2*x),out=x=>1-pow(1-x,3);
 const palettes=[
  ['#111f30','#36536d','#8db4c9','#daeef4'],
  ['#071f27','#065755','#22c682','#b5ffce'],
  ['#101936','#123882','#148cf0','#9af8ff'],
  ['#170f35','#442076','#ac4efc','#ffd3ff'],
  ['#28162a','#773729','#f6971c','#fff6a2'],
  ['#210a2d','#8a143e','#fe4149','#ffdf8c']
 ];
 let current=null,audio;
 function stop(){if(current)current(false)}
 function music(context,level,q,hit){
  try{
   const c=context||(audio??=new (window.AudioContext||window.webkitAudioContext)());
   if(c.state==='suspended')c.resume().catch(()=>{});
   const mix=c.createGain(),nodes=[];
   mix.connect(c.destination);mix.gain.value=.18*clamp(level);
   const start=c.currentTime;
   function play(at,from,to,length,gain,type='sine',attack=.02){
    const o=c.createOscillator(),g=c.createGain(),t=start+at;
    o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+length);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(g);g.connect(mix);o.start(t);o.stop(t+length+.02);nodes.push(o)
   }
   play(0,128,55,.35,.7);play(.08,37,172,hit,.64,'triangle',hit*.64);play(.08,54,258,hit,.26,'triangle',hit*.65);
   for(const i of [0,1])play(.23+i*.14,680+i*160,420+i*120,.12,.26,'triangle');
   play(hit-.025,154,44,.58,1.2);
   const chord=[392,493.88,587.33,783.99,987.77,1174.66];
   for(let i=0;i<min(q+3,6);i++){
    const hz=chord[i];play(hit+.015+i*.085,hz*1.005,hz,.93,.42-i*.035);
    play(hit+.015+i*.085,hz*2.006,hz*2,.34,.104)
   }
   return ()=>{const t=c.currentTime;mix.gain.setTargetAtTime(.0001,t,.013);for(const o of nodes)o.stop(t+.065);setTimeout(()=>mix.disconnect(),96)}
  }catch{return null}
 }
 function play({a,prizes,finish,sound,context,volume=1}){
  stop();
  if(document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
  const q=a.q,[_dark,base,lit,pale]=palettes[q],gold='#ffdc72',cream='#fff9dc';
  const fresh=prizes.some(p=>p.id===a.id&&p.fresh);
  const host=document.createElement('div'),before=document.activeElement;
  host.id='garagePremiere';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label',a.tier+' · '+a.name);
  host.innerHTML='<canvas aria-hidden="true"></canvas><div class="premiereHead"><b>房东车库</b><button type="button" data-act="car:skip">跳过</button></div>';
  document.body.append(host);
  const button=host.querySelector('button'),canvas=host.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
  const hit=q<3?.87:q===3?1.02:1.13,duration=hit+(q<3?1.46:q===3?1.76:1.98);
  let live=true,raf=0,start,fade=null;
  function end(done=true){
   if(!live)return;
   live=false;cancelAnimationFrame(raf);current=null;host.remove();
   document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',hide);
   document.removeEventListener('keydown',key,true);
   try{fade?.()}catch{}
   if(before?.isConnected)before.focus?.({preventScroll:true});
   if(done)finish()
  }
  function key(e){
   if(!['Escape','Enter',' ','Tab'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();if(!e.repeat&&e.key!=='Tab')end()
  }
  const hide=e=>{if(document.hidden||e.type==='pagehide')end()};
  host.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(button.contains(e.target))end()});
  document.addEventListener('keydown',key,true);
  document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',hide);
  button.focus({preventScroll:true});
  current=end;
  if(!c||!Motor.frame){end();return}
  if(sound)fade=music(context,volume,q,hit);
  // Paint soft glows once. All additive blooms and flares reuse these sprites.
  function glowMap(col){
   const e=document.createElement('canvas');e.width=e.height=96;
   const ctx=e.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
   g.addColorStop(0,col);g.addColorStop(.2,col+'b0');g.addColorStop(.57,col+'38');g.addColorStop(1,col+'00');
   ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return e
  }
  const bloom=glowMap(lit),white=glowMap('#ffffdd'),amber=glowMap('#ffb242'),shade=glowMap('#000619');
  let k=(a.id+23)*7387;
  const rand=()=>((k=(Math.imul(1664525,k)+1013904223)>>>0)/4294967296);
  const bits=Array.from({length:78+q*9},()=>{const angle=rand()*TAU;return {x:cos(angle),y:sin(angle),z:rand(),r:rand(),u:rand()}});
  let W=0,H=0,w,h,wide,cx,cy,unit,layer,bg,road,stage;
  function grad(y,v,...colors){
   const g=c.createLinearGradient(0,y,0,v);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function measure(){
   W=host.clientWidth;H=host.clientHeight;
   const dpr=min(2,window.devicePixelRatio||1,Math.sqrt(1050000/(W*H||1)));
   canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
   wide=W/H>1.23;unit=wide?min(W/691,H/360):min(W/406,H/622);unit=max(.1,unit);
   w=W/unit;h=H/unit;cx=wide?.296*w:.5*w;cy=wide?.52*h:.468*h;
   layer=dpr*unit;
   bg=grad(-cy, h-cy,'#050f1a',_dark,base,_dark,'#040e1c');
   road=grad(23,h-cy,base,_dark,'#071020','#080e1a');
   stage=grad(8,97,'#0b1623',base,_dark,'#050b15')
  }
  function opacity(v){c.globalAlpha=clamp(v)}
  function glint(img,x,y,rx,ry,alpha){
   if(alpha<=0||rx<.01||ry<.01)return;
   opacity(alpha);c.drawImage(img,x-rx,y-ry,rx*2,ry*2)
  }
  function line(x,y,u,v,color,width,alpha){
   opacity(alpha);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function oval(x,y,rx,ry,col,alpha,l=0){
   opacity(alpha);c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
   if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function shape(col,alpha,...pts){
   opacity(alpha);c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
  }
  function shine(x,y,size,alpha,col){
   if(alpha<=0)return;
   c.save();c.translate(x,y);c.scale(size,size);shape(col,alpha,0,-1,.16,-.18,.76,0,.16,.18,0,1,-.16,.18,-.76,0,-.16,-.18);c.restore()
  }
  function tunnel(t,z,hitAge){
   const v=max(w,h),advance=z*1.18+z*z*1.38;
   const visibility=1-ramp(-.13,.27,hitAge)*.84;
   opacity(1);c.fillStyle=bg;c.fillRect(-cx,-cy,w,h);
   c.fillStyle=road;c.fillRect(-cx,23,w,h);
   glint(bloom,0,1,380,268,.64);
   // Octagonal overhead braces and their floor reflections travel in depth.
   for(let j=0;j<8;j++){
    const p=(j+advance)%8,scale=.22*pow(1.52,p);
    c.save();c.scale(scale,scale);
    const strength=visibility*ramp(0,.95,p)*ramp(8,6,p);
    for(let side=-1;side<=1;side+=2){
     c.save();c.scale(side,1);
     shape('#04091c',.84*strength,-.1,-133,105,-133,174,-54,174,44,157,44,157,-49,98,-121,-.1,-121);
     line(99,-121,157,-49,pale,2.1,strength*.65);
     line(157,-49,157,44,lit,2.4,strength*.58);
     line(157,44,157,86,lit,2.1,strength*.27);
     shape(cream,strength*.88,18,-129,86,-129,92,-124,18,-124);
     shape(pale,strength*.97,109,-114,143,-75,137,-73,104,-110);
     c.restore()
    }
    c.restore()
   }
   for(let side=-1;side<=1;side+=2){
    c.save();c.scale(side,1);
    for(const x of [51,93,103,211]){
     line(0,10,x*9,10+v,lit,x===93?6:1.4,visibility*.6)
    }
    line(0,10,4*v,v*.6,cream,2,visibility);
    for(let j=0;j<10;j++){
     const p=(j+advance*2)%10,s=pow(1.55,p);
     shape(cream,.85*visibility*ramp(0,4,p),s*5,10+s*3,5.45*s,10+s*3,6.55*s,10+s*3.62,6.01*s,10+s*3.62)
    }
    c.restore()
   }
   c.globalCompositeOperation='lighter';
   glint(bloom,0,0,223,132,.5+z*.42);glint(white,0,3,396,7,.59*visibility);
   for(const p of bits){
    const d=pow((p.z+z*.69+z*z*.58)%1,2),r=25+d*v*.94,l=r+7+54*p.u*z+d*133;
    line(r*p.x,r*p.y,l*p.x,l*p.y,p.r>.46?pale:lit,.5+p.r*2,d*visibility)
   }
   c.globalCompositeOperation='source-over'
  }
  function celebrate(t){
   const age=max(0,t),pop=out(ramp(-.14,.3,t)),pulse=1-ramp(.01,.82,age);
   if(!pop)return;
   c.globalCompositeOperation='lighter';
   glint(bloom,0,-42,394,322,pop*(.69+.31*pulse));
   // Spotlights from the far ends of the turntable and fan of cut-glass rays.
   for(const s of [-1,1]){
    const x=s*151;
    shape(pale,pop*.12,x,42,x+s*(-133+67*sin(age*1.48)),-cy,x+s*77,-cy);
    shape(cream,pop*.07,x,37,x-s*142,-cy,x-s*70,-cy);
    glint(white,x,36,75,31,pop*.75)
   }
   for(let j=0;j<36;j++){
    const p=bits[j],ang=j*TAU/36+age*.091,dx=cos(ang),dy=sin(ang);
    const len=(142+167*p.z+104*pulse)*pop;
    const width=1+p.r*10;
    shape(j%3?lit:pale,pop*(.05+p.r*.12),0,9,len*dx-width*dy,len*dy+width*dx,len*dx+width*dy,len*dy-width*dx)
   }
   glint(white,0,-20,228,181,pop*(.58+pulse*.37));
   glint(white,0,7,360,3,pop*.74);
   c.globalCompositeOperation='source-over';
   c.save();c.translate(0,48);c.scale(pop,pop);c.translate(0,-48);
   oval(0,57,197,53,'#04081a',1);
   oval(0,51,197,51,lit,1);
   oval(0,48,197,51,pale,.83);
   oval(0,46,197,51,stage,1);
   oval(0,46,190,48,pale,.62,.9);oval(0,46,165,42,lit,.71,2);
   for(let i=0;i<50;i++){
    const x=(i*TAU/50+age*.33)%TAU;
    line(170*cos(x),46+43.5*sin(x),186*cos(x),46+47*sin(x),i%5?lit:cream,1.3,.67)
   }
   glint(bloom,0,43,188,46,.86);glint(white,0,99,104,7,.86);
   for(let j=0;j<3;j++){
    const ang=(age*1.15+TAU*j/3)%TAU;
    if(ang>PI)continue;
    const x=197*cos(ang),y=51+51*sin(ang);
    c.save();c.translate(x,y);c.rotate(-.25*cos(ang));
    glint(white,0,0,46,3.5,.77);glint(white,0,0,10,10,.67);
    shine(0,0,6,.86,cream);c.restore()
   }
   c.restore()
  }
  function burst(t){
   if(t<0)return;
   c.globalCompositeOperation='lighter';
   const move=out(ramp(0,1.4,t));
   for(let i=0;i<bits.length;i++){
    const p=bits[i],r=move*(78+p.z*245),x=p.x*r,y=p.y*r+t*t*(19+p.u*34)-19;
    const strength=(.3+.7*p.r)*ramp(0,.22,t)*(1-ramp(1.12,2.7,t));
    if(t<.8){
     const u=(1-t/.8)*r*.26;
     line(x,y,x-p.x*u,y-p.y*u,i%3?pale:gold,.6+p.r*2,strength*(1-t/.8))
    }
    if(abs(x)<130&&y>-80&&y<70)continue;
    if(i%4===1){
     const pwr=pow(.5+.5*sin(t*6.7+23*p.z),3);
     glint(i%3?white:amber,x,y,17*pwr,17*pwr,strength*.52);
     shine(x,y,1+(3+p.r*8)*pwr,strength,pale)
    }else if(i%5===0){
     c.save();c.translate(x,y);c.rotate(i+t*3);shape(i%2?lit:gold,strength,-3,0,0,-6,3,0,0,6);c.restore()
    }else oval(x,y,.4+p.u*1.5,.4+p.u*1.5,i%2?gold:pale,strength)
   }
   c.globalCompositeOperation='source-over'
  }
  const dark=document.createElement('canvas');dark.width=300;dark.height=165;
  const mask=dark.getContext('2d');
  let frame=null,lastAngle=10,detailed=false;
  function car(t,z,age){
   const brake=out(ramp(-.175,.53,age)),angle=.948*(1-brake)-.121*sin(brake*PI);
   const crisp=age>=.53;
   if(!frame||crisp!==detailed||abs(angle-lastAngle)>.004){
    frame=Motor.frame(a.id,angle,crisp);lastAngle=angle;detailed=crisp
   }
   const size=.47+.4*z*z+.13*brake+.075*sin(brake*PI);
   const y=-7-8*(1-z)+6*sin(brake*PI);
   c.save();c.translate(0,y);c.scale(size,size);
   glint(shade,0,48,188,49,1);glint(shade,0,48,171,38,1);
   const reveal=ease(ramp(-.045,.19,age));
   const w=378,h=w*.55;
   if(reveal>0){
    c.save();c.beginPath();c.ellipse(0,48,160,47,0,0,TAU);c.clip();
    c.translate(0,111);c.scale(1,-.71);
    opacity(.16);c.drawImage(frame,-w*.5,-h*.5,w,h);c.restore()
   }
   opacity(1);c.drawImage(frame,-w*.5,-h*.5,w,h);
   if(reveal<1){
    mask.clearRect(0,0,300,165);mask.drawImage(frame,0,0);mask.globalCompositeOperation='source-in';
    mask.fillStyle='#020b18';mask.fillRect(0,0,300,165);mask.globalCompositeOperation='source-over';
    opacity((1-reveal)*.945);c.drawImage(dark,-w*.5,-h*.5,w,h)
   }
   c.globalCompositeOperation='lighter';
   for(let side=-1;side<=1;side+=2){
    const beam=ease(ramp(.135+(side+1)*.068,.27+(side+1)*.068,t))*(1-ramp(-.115,.039,age));
    if(beam){
     const x=side*43,y=57;
     const lamp=grad(y,y+277,'#fffcecd0','#fffdf054','#fffee900');
     shape(lamp,.83*beam,x,y,x+side*122,y+288,x-side*59,y+288);
     glint(white,x+side*9,y+84,31,126,.33*beam);
     glint(white,x,y,64,37,beam*.8);glint(white,x,y,122,5,beam);glint(white,x,y,23,15,beam);
     line(x-13,y+side*2,x+13,y-side*2,'#ffffea',4,beam)
    }
   }
   if(age>0&&age<.24)glint(white,0,-13,278,115,(1-age/.24)*.68);
   c.restore()
  }
  function lettering(s,size,x,y,color,edge=0){
   c.font='700 '+size+'px Shuidong';c.textAlign='center';c.textBaseline='middle';
   if(edge){c.lineJoin='round';c.lineWidth=edge;c.strokeStyle=_dark;c.strokeText(s,x,y+1)}
   c.fillStyle=color;c.fillText(s,x,y)
  }
  function award(age){
   if(age<.08)return;
   const show=out(ramp(.08,.43,age)),jump=show+.095*sin(PI*show);
   c.save();
   if(wide)c.translate(.457*w,-28);
   else c.translate(0,-167);
   c.scale(jump,jump);
   glint(shade,0,2,160,49,.86);
   for(let i=-1;i<=1;i+=2){
    c.save();c.scale(i,1);
    for(let j=0;j<3;j++){
     const x=95-j*11,y=-11+j*8;
     shape(j===1?pale:gold,1,33,y,x,y-3,x-8,y+2,31,y+4)
    }
    c.restore()
   }
   shape(_dark,1,-54,-20,61,-20,48,20,-66,20);
   shape(grad(-20,20,cream,pale,lit),1,-54,-19,60,-19,48,16,-65,16);
   opacity(1);c.transform(1,0,-.11,1,0,0);lettering(a.tier,23,0,-1,_dark);c.restore();
   const x=wide?.457*w:0,y=wide?-28:-167;
   for(let i=0;i<=q;i++){
    const v=out(ramp(.19+.043*i,.38+.043*i,age)),dx=x+(i-q/2)*25,dy=y-42-7*cos((i-q/2)*.65);
    if(!v)continue;
    c.save();opacity(1);c.translate(dx,dy);c.rotate(1.1*(1-v));c.scale(v+.28*sin(v*PI),v+.28*sin(v*PI));c.beginPath();
    for(let j=0;j<10;j++){const ang=j*TAU/10,r=j%2?5.1:10.9;c.lineTo(r*sin(ang),-r*cos(ang))}
    c.closePath();c.lineWidth=2;c.strokeStyle=_dark;c.stroke();c.fillStyle=grad(-11,11,'#fffee6',gold,'#ff9b35');c.fill();c.restore();
    shine(dx+4,dy-5,9*sin(PI*v),.86,cream)
   }
   const title=out(ramp(.25,.53,age));
   if(!title)return;
   c.save();c.translate(x,(wide?25:164)+19*(1-title));
   glint(shade,0,0,222,65,.94*title);
   c.save();c.transform(1,0,-.08,1,0,0);
   opacity(title);
   const size=min(wide?36:44,265/a.name.length);
   lettering(a.name,size,0,1,grad(-20,20,'#fffef4','#fffedc',gold),6);
   c.restore();
   const sub=out(ramp(.44,.78,age)),y2=wide?44:52;
   c.translate(0,7*(1-sub));opacity(sub);
   lettering('秒租 +'+a.rent+'%   ·   '+a.perk,16,0,y2,cream,3.5);
   const msg=fresh?'新车入库':'再次入库';
   const y3=wide?77:94;
   lettering(msg,15,0,y3,pale,2);
   for(const s of [-1,1]){
    line(s*44,y3,s*91,y3,pale,.85,sub);
    shine(s*94,y3,4.8,sub,cream)
   }
   c.restore()
  }
  function tick(now){
   if(!live)return;
   if(start==null)start=now;
   const t=(now-start)/1000;
   if(t>=duration){end();return}
   try{
    if(!host.isConnected){end(false);return}
    if(host.clientWidth!==W||host.clientHeight!==H)measure();
    const z=ramp(0,hit,t),age=t-hit;
    c.setTransform(layer,0,0,layer,layer*cx,layer*cy);
    tunnel(t,z,age);celebrate(age);car(t,z,age);
    if(age<.28){
     const impact=ease(ramp(-.084,.03,age))*(1-ramp(.03,.28,age));
     c.globalCompositeOperation='lighter';glint(white,0,7,313,83,impact*.79);glint(white,0,9,505,8,impact);c.globalCompositeOperation='source-over'
    }
    burst(age);award(age);
    if(t>duration-.16)host.style.opacity=String(ramp(duration,duration-.16,t));
    raf=requestAnimationFrame(tick)
   }catch{end()}
  }
  raf=requestAnimationFrame(tick)
 }
 return {play,stop}
})();
