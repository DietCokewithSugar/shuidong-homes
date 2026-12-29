// The economic transaction is complete before this layer starts. No game RNG is consumed.
const SiteWork=(()=>{
 const {sin,cos,PI,max,min}=Math;
 const unit=t=>min(1,max(0,t));
 const smooth=t=>{t=unit(t);return t*t*(3-2*t)};
 // Reveal the actual walls floor by floor. The scaffold and moving work deck
 // share the scene depth buffer, so nearer houses correctly occlude them.
 function mesh(job,p){
  const {pin,renovate,existing,after,before}=job,{x,y,h}=pin;
  const m=new Mini.Mesh(),box=m.box.bind(m);
  m.locate(x,y,0,1,pin.a||0);
  const top=max(h,2.7);
  const lift=smooth((p-.035)/.69),level=.16+lift*(top+.22);
  const work=renovate||existing;
  const fade=1-smooth((p-.66)/.17),cap=(work?top+.92:level+.95)*fade;
  if(cap>.06){
   const beam=renovate?'59cbb1':'ffb434';
   for(const i of [-1,1])for(const j of [-1,1]){
    box(i*4.53,j*4.53,.13,.17,.17,cap,'685745');
    box(i*4.53,j*4.53,cap,.39,.39,.25,beam)
   }
   for(let z=1;z<cap;z+=3.4){
    box(0,4.53,z,9.1,.13,.13,'ffe3a3');box(4.53,0,z,.13,9.1,.13,'ffe3a3')
    // Cross-braces lock into the newly raised storey.
    const high=min(z+3.4,cap);
    for(const s of [-1,1]){
     const a=4.54*s;
     m.f('b37844',1,[a,4.54,z],[0,4.54,high],[0,4.54,high+.15],[a,4.54,z+.15]);
     m.f('ce9455',1,[4.54,a,z],[4.54,0,high],[4.54,0,high+.15],[4.54,a,z+.15])
    }
   }
   const bar=min(level,cap);
   for(const side of [-1,1]){
    box(0,4.55*side,bar,9.85,.54,.35,beam);
    box(side*4.55,0,bar,.54,9.28,.35,beam);
    for(let i=-3;i<=3;i++){
     box(i*1.28,4.55*side,bar+.36,.54,.55,.05,'fff5c8');
     box(side*4.55,i*1.28,bar+.36,.55,.54,.05,'fff5c8')
    }
   }
   if(!work)box(0,0,bar+.01,8.5,8.5,.10,'f3c985')
   // A small pennant travels on the work deck, clear of the roof.
   box(4.51,-4.51,bar,.12,.12,1.91,'674735');
   m.f(work?'3eaf96':'e96337',1,[4.51,-4.51,bar+1.92],[4.51,-4.51,bar+.78],
    [5.91,-4.51+.32*sin(16*p),bar+1.32])
  }
  // Small solid puffs expand at the foot of the scaffold, then dissipate.
  const dust=unit((p-.09)/.56);
  if(dust&&dust<1)for(let i=0;i<8;i++){
   const a=PI*i/4,r=4.4+dust*1.7,size=sin(PI*dust)*(.65+.22*sin(17*i));
   m.leaf(cos(a)*r,sin(a)*r,.18+dust*.79,size,size*1.25,'fff0ce',5)
  }
  const src=work&&p<.46&&before?before:after;
  if(job.frame?.length!==src.length)job.frame=new Float32Array(src.length);
  const frame=job.frame;frame.set(src);
  for(let j=0;j<frame.length;j+=6){
   const z=frame[j+2];
   if(!work&&p<.73)frame[j+2]=min(level,z);
   else if(!work&&p<.94)frame[j+2]+=max(z-.22,0)*.035*sin((p-.73)/.21*PI);
   if(work&&p<.8){
    const light=max(0,1-Math.abs(z-level)/1.25);
    for(let k=3;k<6;k++)frame[j+k]+=(255-frame[j+k])*light*.86
   }
  }
  return [frame,m.seal()]
 }
 // Screen-space accents are composited directly on the moving layer.
 function accent(ctx,job,p,pos,k){
  if(!ctx.save)return;
  if(job.renovate||job.gain||job.kind){
   const [x,top]=pos,base=top+job.pin.h*k*Math.cos(.738);
   const px=ctx.canvas.width,scale=min(2,max(.9,px/390)),r=min(k*7,px*.39);
   const tone=job.renovate?'#46ffd3':['#ffc444','#82ffaf','#51dbff','#dc94ff','#ffe343'][job.quality||0];
   const open=smooth(p/.25),fade=1-smooth((p-.6)/.4);
   ctx.save();ctx.translate(x,base);ctx.globalAlpha=open*fade;
   // Trace the four actual corners of this parcel before the roof lands.
   const a=.68+(job.pin.a||0),s=k*5.02;
   ctx.lineJoin='round';ctx.beginPath();
   for(let i=0;i<4;i++){
    const u=i===1||i===2?1:-1,v=i>1?1:-1;
    const dx=s*(u*cos(a)-v*sin(a)),dy=s*(u*sin(a)+v*cos(a))*sin(.738);
    if(!i)ctx.moveTo(dx,dy);else ctx.lineTo(dx,dy)
   }
   ctx.closePath();
   ctx.strokeStyle=tone+'91';ctx.lineWidth=5*scale;ctx.stroke();
   ctx.strokeStyle='#fff9cf';ctx.lineWidth=1.6*scale;ctx.stroke();
   if(!job.renovate&&p>.55){
    const f=(p-.55)/.45;
    ctx.globalAlpha=sin(PI*f);
    for(let j=0;j<10;j++){
     const a=PI*j/5,u=r*cos(a)*(.46+f*.8),v=r*sin(a)*(.3+.21*f);
     ctx.save();ctx.translate(u,v+(top-base)*.78-r*1.08*sin(PI*f));
     ctx.rotate(a+f*6);ctx.fillStyle=[tone,'#fff2ae','#ea7958','#6fe4bf'][j%4];
     ctx.fillRect(-1.55*scale,-3*scale,3.1*scale,6*scale);ctx.restore()
    }
   }
   if(job.renovate){
    for(let i=0;i<5;i++){
     const a=(i%2?1:-1)*(.44+.11*i),u=(p*1.36+i*.21)%1;
     ctx.globalAlpha=sin(PI*u)*fade;ctx.strokeStyle='#0c8364';ctx.lineJoin='round';
     const xx=r*a,yy=(top-base-r*.5)*u,l=5*scale;
     ctx.beginPath();ctx.moveTo(xx-l,yy);ctx.lineTo(xx,yy-l);ctx.lineTo(xx+l,yy);
     ctx.lineWidth=5*scale;ctx.stroke();ctx.lineWidth=2.6*scale;ctx.strokeStyle='#caffea';ctx.stroke()
    }
   }
   ctx.restore()
  }
  if(p<.49)return;
  const f=unit((p-.49)/.51);
  const [x,y]=pos,c=job.renovate?'#b5fff1':'#fff29c';
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=sin(PI*f);
  for(let j=0;j<8;j++){
   const a=PI*j/4+f*.38,r=(2.2+f*5.4)*k,b=(.33+.16*cos(a*4))*k+2;
   ctx.save();ctx.translate(cos(a)*r,sin(a)*r*.65-1.6*k*f);ctx.rotate(f*1.2);
   ctx.beginPath();ctx.moveTo(0,-b*1.55);ctx.lineTo(.26*b,-.23*b);ctx.lineTo(b,0);
   ctx.lineTo(.26*b,.23*b);ctx.lineTo(0,1.55*b);ctx.lineTo(-.26*b,.23*b);
   ctx.lineTo(-b,0);ctx.lineTo(-.26*b,-.23*b);ctx.closePath();
   ctx.fillStyle=c;ctx.strokeStyle=job.renovate?'#357e71':'#c28115';ctx.lineWidth=1.4;ctx.stroke();ctx.fill();ctx.restore()
  }
  ctx.restore()
 }
 function climate(ctx,city,t,scale,water){
  if(!ctx.save)return;
  const w=ctx.canvas.width,h=ctx.canvas.height,ratio=min(2,w/460+.5);
  ctx.save();
  if(city===3){
   // Small banks of drifting mist stay along the quays.
   for(let i=0;i<3;i++){
    const x=w*(.45+.47*sin(t*.13+i*2.3)),y=water(x);
    const g=ctx.createRadialGradient(x,y,0,x,y,w*.28);
    g.addColorStop(0,'rgba(249,253,255,.32)');g.addColorStop(1,'rgba(225,250,255,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
   }
  }else if(city===5){
   ctx.strokeStyle='#fff';ctx.lineWidth=1.45*ratio;
   for(let i=0;i<17;i++){
    const x=w*((i*.455+t*.009)%1),y=water(x)+scale*3.6*sin(i*2);
    const z=max(0,sin(t*2+i*7.7))**5*ratio;
    // Glints follow the projected lagoon band.
    if(z<.12||y<0||y>h)continue;
    ctx.globalAlpha=min(1,z*.83);ctx.beginPath();ctx.moveTo(x-z*3,y);ctx.lineTo(x+z*3,y);
    ctx.moveTo(x,y-z*2.2);ctx.lineTo(x,y+z*2.2);ctx.stroke()
   }
  }else{
   const opacity=ctx.globalAlpha??1,rain=city===1,snow=city===2,n=rain?58:snow?42:city===0?9:19;
   for(let i=0;i<n;i++){
    const speed=(rain?.75:snow?.078:.13)*(1+.27*cos(i*1.9));
    const v=(t*speed+i*.617)%1,y=v*h;
    const x=w*((1+i*.35477+v*(rain?-.2:.32)+sin(i+t*1.2)*(rain?0:.045))%1);
    ctx.globalAlpha=opacity*(rain?.41:snow?.91:.77)*min(1,8*v,8*(1-v));
    if(rain){
     ctx.strokeStyle='#e2faff';ctx.lineWidth=ratio;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2.5*ratio,y+10*ratio);ctx.stroke()
    }else{
     const r=ratio*(1.3+.52*cos(i*3));
     ctx.fillStyle=snow?'#fff':city===0?'#fff0b0':i%2?'#e8831b':'#ffbc42';
     ctx.beginPath();ctx.ellipse(x,y,snow?r:r*1.89,r,sin(t*2.4+i)*2,0,PI*2);ctx.fill()
    }
   }
  }
  ctx.restore()
 }
 return {mesh,accent,climate}
})();
