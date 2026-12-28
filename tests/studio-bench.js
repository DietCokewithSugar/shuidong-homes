// Injected only in work/qa, never part of a release build or the production save namespace.
window.inspectLot=inspectLot;
window.parcelCenter=i=>Avenue.parcelCenter(i);
const realNow=Date.now;
window.scenario=k=>{
 // The scripted negotiation advances time explicitly via advanceBusiness.
 // Slow rendering must not expire an offer between two consecutive assertions.
 const start=realNow();Date.now=k==='five'?()=>start:realNow;
 close();if(folded)setFolded(false);preview=k==='start'?'#test':'#'+k;s=k==='start'?E.start(41):sample();
 s.quiet=k!=='villa';tab=k==='agents'||k==='talents'?k:'houses';mode=1;effects();redraw(true);
 if(s.gift)away();else if(k==='five')desk.open();else if(k==='talents')openTree();else if(k==='villa'){s.money=2e8;s.myth=219;purchase(6,1,false)}
 return s
}

window.advanceBusiness=seconds=>{E.advance(s,seconds);redraw();desk.refresh()};

// These hooks exist only in the generated local harness. Ordinary HUD and
// controls stay visible to exercise their real geometry at narrow breakpoints.
window.terraceSetup=k=>{
 if(!playing())return false;
 if(walk?.active())walk.leave();
 close();if(folded)setFolded(false);preview='';tab='houses';mode=1;unlockFlash=null;
 const now=realNow();Date.now=()=>now;s=E.start(51,now);s.quiet=true;
 if(k==='contract'){
  E.buy(s,0,0,3);B.start(s,0);B.lease(s,0,0,0);B.local.sign(s,0,0,2)
 }
 if(k==='legacy'){
  E.buy(s,0,0,3);for(let i=0;i<5;i++){E.advance(s,300);E.buy(s,0,0)}E.advance(s,1e8);
  s=E.rebirth(s,[0,0,0,0,1])
 }
 if(k==='plan'||k==='interior'){
  E.buy(s,0,0,4);E.advance(s,18);E.buy(s,0,0);E.advance(s,14);E.improve(s,0,0);
  if(k==='interior')E.advance(s,9)
 }
 if(k==='active'){Date.now=realNow;s.quiet=false}
 if(!E.valid(s))throw Error('invalid test state');
 effects();redraw(true);return true
};
window.terraceTime=n=>{E.advance(s,n);sync()};
window.walkSnapshot=()=>({money:s.money,earned:s.earned,rate:E.local(s,0),count:E.sealCount(s),paid:E.sum(s.seals||[]),away:s.gift?.amount||0});
window.walkQuiet=value=>{s.quiet=value;effects()};
window.seedOldAlbum=()=>{
 window.terraceSetup('new');
 E.buy(s,0,0,1);s.stamp-=90000;
 localStorage.setItem(key+'_walk_1',JSON.stringify(WalkClock.clean({marks:[2,1]})));
 if(!save())throw Error('save failed');
 return window.walkSnapshot()
};
