// One writer for a local game. The original, flat save remains readable by v0.23.
// Web Locks supply exclusion. For older WebViews, check both a lease and the last
// snapshot on every write. Hidden / frozen pages relinquish their lease.
const RentalVault=(()=>{
 function open({key,host=window,doc=document,ready,suspend,paused,problem}){
  const id=Array.from(host.crypto.getRandomValues(new Uint32Array(4))).join('-');
  const lock=key+':writer',ask=lock+':ask',backup=key+':previous';
  let held=false,pending=false,unlock=null,baseline,storage,expires=0,closed=false,serial=0;
  let native=!!host.navigator?.locks,requested=false,readOnly=false;
  try{storage=host.localStorage;storage.getItem(key)}catch{storage=null}
  const now=()=>Date.now();
  function holder(){
   try{return JSON.parse(storage.getItem(lock))||{}}catch{return {}}
  }
  function renew(){
   if(!storage||readOnly)return true;
   expires=now()+12000;
   try{
    storage.setItem(lock,JSON.stringify({id,until:expires}));
    return holder().id===id
   }catch{
    problem();
    // In older WebViews a full quota can block the lease itself. Retain
    // read access for recovery without ever saving an unlocked snapshot.
    if(!native)readOnly=true;
    return true
   }
  }
  function release(save){
   if(!held)return;
   if(save)suspend();
   held=false;
   if(storage&&holder().id===id)try{storage.removeItem(lock)}catch{}
   unlock?.();unlock=null;
   if(!doc.hidden&&!closed)paused()
  }
  function owns(){
   if(!held)return false;
   if(!storage)return true;
   try{
    if(storage.getItem(key)!==baseline||!native&&!readOnly&&holder().id!==id){
     release(false);return false
    }
    return true
   }catch{problem();return false}
  }
  function write(state){
   if(!owns()||!storage||readOnly)return false;
   try{
    const data=JSON.stringify(state);
    if(baseline===data)return true;
    if(baseline)try{storage.setItem(backup,baseline)}catch{}
    try{storage.setItem(key,data)}
    catch{
     // The optional snapshot must never crowd out the live game.
     storage.removeItem(backup);storage.setItem(key,data)
    }
    baseline=data;return true
   }catch{problem();return false}
  }
  function grant(){
   if(doc.hidden||closed)return false;
   const h=holder();
   if(!native&&h.id&&h.id!==id&&h.until>now())return false;
   if(!renew())return false;
   let current=null,previous=null;
   try{current=storage?.getItem(key)??null;previous=storage?.getItem(backup)??null}
   catch{storage=null}
   const changed=current!==baseline;
   baseline=current;held=true;requested=false;
   ready(current,previous,changed);
   if(!storage||readOnly)problem();
   return true
  }
  function claim(){
   if(pending||held||closed||doc.hidden)return;
   if(!native){if(!grant())paused();return}
   pending=true;
   host.navigator.locks.request(lock,{ifAvailable:true},l=>{
    pending=false;
    if(!l||!grant()){if(!doc.hidden)paused();return}
    return new Promise(resolve=>{unlock=resolve})
   }).catch(e=>{
    if(!pending)throw e;
    pending=false;native=false;claim()
   })
  }
  function takeover(){
   if(held||doc.hidden)return;
   requested=true;
   try{storage?.setItem(ask,id+'#'+(++serial))}catch{}
   claim()
  }
  host.addEventListener('storage',e=>{
   if(e.key===ask&&held&&e.newValue?.split('#')[0]!==id)release(true);
   else if(e.key===key&&held)owns();
   else if(e.key===lock){
    if(held&&!native&&!readOnly&&holder().id!==id)release(false);
    if(!held&&!e.newValue)claim()
   }
  });
  host.addEventListener('pagehide',()=>{closed=true;release(true)});
  host.addEventListener('pageshow',()=>{closed=false;claim()});
  doc.addEventListener('visibilitychange',()=>doc.hidden?release(true):claim());
  host.setInterval(()=>{
   if(closed||doc.hidden)return;
   if(held){if(owns()&&now()+8200>expires&&!renew())release(false)}
   else if(requested||!(holder().until>now()))claim()
  },1500);
  return {claim,takeover,write,owns,active:()=>held}
 }
 return {open}
})();
if(typeof module!=='undefined')module.exports=RentalVault;
