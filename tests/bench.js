// Local harness only. Never include with a release.
window.inspect6=()=>({...District.metrics(),name:CITY[s.city].name,width:$('atlas').width,height:$('atlas').height});
window.fill6=c=>{
 s.city=c;District.init(c);s.money=9e10;
 const list=localHomes5(c);for(let i=list.length;i<28;i++){
  const p=E.gen(s,c,[15,10,8,13,14,1,2,11][i%8],'own',i%8,3);
  s.offers[c].push(p);E.acquire(s,p.id,E.best(p))
 }
 draw()
};
window.rotate6=()=>District.control('right',true);
window.reset6view=()=>District.control('home');
window.extra6=()=>{let p=E.gen(s,s.city,11,'own',0,4);s.offers[s.city].push(p);E.acquire(s,p.id,E.best(p));draw()};

window.verifyPortfolio7=()=>{
 const disk=P.load();
 return !!disk&&!s.demo6&&disk.deals.length===s.deals.length&&disk.deals.length>=2&&
  E.totals(disk).net===E.totals(s).net&&disk.deals.every((p,i)=>p.id===s.deals[i].id)
};
