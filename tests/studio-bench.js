// Injected only in work/qa, never part of a release build or the production save namespace.
window.inspectLot=inspectLot;
window.parcelCenter=i=>Avenue.parcelCenter(i);
const realNow=Date.now;
function scenarioState(scenario){
 const a=E.start(921451);
 if(scenario==='inherit'){
  // A real rebirth, with a carried deed and ordinary purchases of both types.
  a.money=a.earned=1e7;
  for(let i=0;i<45&&!(a.album[1]?.q>=2);i++)E.buy(a,0,1,1);
  if(!(a.album[1]?.q>=2))throw Error('missing heirloom fixture');
  E.advance(a,1e7);
  const run=E.rebirth(a,[0,0,0,0,1]);
  run.money=8000;E.buy(run,0,0,10);E.advance(run,16);
  E.buy(run,0,1,1);run.money=260;return run
 }
 if(scenario==='manhattan'){
  E.buy(a,0,0,3);a.money=a.earned=1e13;
  for(let c=1;c<=4;c++){a.time=c*E.interval;a.offices[c-1].earned=1e13;E.open(a,c)}
  a.city=4;a.money=6e10;return a
 }
 if(scenario==='shanghai'){
  E.buy(a,0,0,3);a.money=a.earned=1e10;
  for(let c=1;c<=3;c++){
   a.time=c*2900;a.offices[c-1].earned=1e10;E.open(a,c)
  }
  a.city=3;a.money=5e8;return a
 }
 a.earned=scenario==='agents'?21000:scenario==='away'?250000:scenario==='villa'?1.2e8:1.1e9;
 a.money=a.earned*.61;
 for(let t=0;t<=E.maxType(a);t++)E.buy(a,0,t,t<2?13:t<4?6:1);
 if(scenario==='talents')a.time=E.interval;
 E.hire(a,0);E.promote(a,0,0);
 if(['skyline','districts','tour'].includes(scenario)){
  a.earned=1e17;a.money=8e17;
  for(let c=1;c<6;c++){
   a.time+=E.interval;
   a.offices[c-1].earned=a.earned;
   E.open(a,c)
  }
  if(scenario==='skyline'){
   a.city=3;
   for(let i=9;i>=0;i--)E.buy(a,3,i,i<8?8:1);
   E.hire(a,3)
  }else if(scenario==='tour'){
   a.city=1;
   for(let c=0;c<6;c++){
    a.offices[c].earned=1e18;
    for(let i=0;i<10;i++)E.buy(a,c,i,1)
   }
  }else{
   a.city=1;a.money=2e14;
   for(let c=1;c<6;c++){a.offices[c].earned=0;E.buy(a,c,0,4)}
  }
 }
 if(scenario==='five'){
  a.earned=1e15;a.money=1e14;
  for(let c=1;c<5;c++){
   a.time+=E.interval;a.offices[c-1].earned=1e15;E.open(a,c);
   a.offices[c].earned=1e13;
   for(let t=0;t<3;t++)E.buy(a,c,t,t===0?5:2)
  }
  a.city=1;a.offices[0].on=false
 }
 if(scenario==='away'){a.stamp-=360000;E.settle(a,a.stamp+360000)}
 return a
}

window.scenario=k=>{
 // The scripted negotiation advances time explicitly via advanceBusiness.
 // Slow rendering must not expire an offer between two consecutive assertions.
 const start=realNow();Date.now=['five','manhattan'].includes(k)?()=>start:realNow;
 close();if(folded)setFolded(false);s=k==='start'?E.start(41):scenarioState(k);
 s.quiet=k!=='villa';tab=k==='agents'||k==='talents'?k:'houses';mode=1;effects();redraw(true);
 if(s.gift)away();else if(k==='villa'){s.money=2e8;s.myth=219;s.totalGrades[4]=0;purchase(6,1,false)}
 return s
}

window.advanceBusiness=seconds=>{E.advance(s,seconds);redraw()};

// These hooks exist only in the generated local harness. Ordinary HUD and
// controls stay visible to exercise their real geometry at narrow breakpoints.
window.terraceSetup=k=>{
 if(!playing())return false;
 if(walk?.active())walk.leave();
 close();if(folded)setFolded(false);tab='houses';mode=1;unlockFlash=null;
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
