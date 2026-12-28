// Injected only in work/qa, never part of a release build or the production save namespace.
window.inspectLot=inspectLot;
const realNow=Date.now;
window.scenario=k=>{
 // The scripted negotiation advances time explicitly via advanceBusiness.
 // Slow rendering must not expire an offer between two consecutive assertions.
 const start=realNow();Date.now=['five','manhattan'].includes(k)?()=>start:realNow;
 close();if(folded)setFolded(false);preview=k==='start'?'#test':'#'+k;s=k==='start'?E.start(41):sample();
 s.quiet=k!=='villa';tab=k==='agents'||k==='talents'?k:'houses';mode=1;effects();redraw(true);
 if(s.gift)away();else if(k==='five'||k==='manhattan')desk.open();else if(k==='talents')openTree();else if(k==='villa'){s.money=2e8;s.myth=219;purchase(6,1,false)}
 return s
}

window.advanceBusiness=seconds=>{E.advance(s,seconds);redraw();desk.refresh()};
