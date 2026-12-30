const {E,styles,rounds,save,wait,refresh,visit,act}=require('./bot39.cjs'),fs=require('fs'),A=require('node:assert/strict');
const budgets=[1e6,1e7,1e8,1e9,1e10,1e11,1e12,1e13];
const read=p=>JSON.parse(fs.readFileSync(p+'.json'));
function pause(s){
 // Paid offers, currencies, taps and rolls remain untouched. The player
 // suspends agents and technology while comparing purchases.
 for(const [c,o] of s.offices.entries())if(o.team.length&&o.on){visit(s,c);o.on=false;wait(s,2)}
 for(let i=0;i<s.auto.length;i++)if(s.auto[i]){s.auto[i]=false;wait(s,2)}
}
function fund(s,b){
 let elapsed=0;
 while(E.cash(s)<BigInt(b)*E.S){
  const sec=Number((BigInt(b)*E.S-E.cash(s)+E.rateX(s)-1n)/E.rateX(s));A(sec>0&&sec<1e6);
  wait(s,sec);elapsed+=sec
 }
 return elapsed
}
function snapshot(s,b){
 const a=structuredClone(s);pause(a);fund(a,b);A(E.valid(a));return a
}
function compare(st,c,budget,log=false){
 const s=structuredClone(st);visit(s,c);
 const old=E.rateX(s),original=E.globalX(s),max=BigInt(budget)*E.S;
 A(max<=E.cash(s));A(E.owned(s)>=5);
 let spent=0n,clicks=0,num=0,prev=1,trace=[],pure=0n;
 // Choose the largest guaranteed gain on affordable 1,5,10,100-unit buttons.
 // No prior draw is inspected. Separately total debits before advancing time.
 while(true){
  let pick=null;
  for(let t=0;t<10;t++)for(const n of [1,5,10,100]){
   const x=E.due(s,c,t,n);if(x>max-spent)break;
   const gain=E.marginal(s,c,t,n);
   if(!pick||gain>pick.gain)pick={t,n,x,gain}
  }
  if(!pick)break;
  if(clicks)wait(s,prev===pick.n?3:5);
  const before=E.cash(s),per=E.rateX(s),base=E.localX(s,c);
  const {n,t}=pick;act(s,t,n);prev=n;
  const delta=before-E.cash(s);spent+=delta;A(delta===pick.x&&delta>0n&&spent<=max);
  const actual=E.rateX(s)-per;A(actual>0n);
  pure+=(E.localX(s,c)-base)*original;
  if(log)trace.push({t,n,cost:E.dec(delta),inc:E.dec(actual),balance:E.dec(E.cash(s)),rate:E.dec(E.rateX(s))});
  num+=n;clicks++;A(clicks<500,'too many orders')
 }
 A(spent>0n&&E.valid(s));A(E.catalog[c].every((_,t)=>E.due(s,c,t)>max-spent));
 const gain=E.rateX(s)-old,paid=E.yuan(spent);
 const end=E.cash(s),a=E.cash(st),control=structuredClone(st);
 wait(s,1);wait(control,1);
 const received=(E.cash(s)-end)-(E.cash(control)-a);
 A.equal(received,gain);
 // A paired branch with no further purchases must cover this incremental
 // outlay in the first whole second at or above the forecast.
 const seconds=Number((spent+gain-1n)/gain);
 A(gain*BigInt(seconds-1)<spent&&gain*BigInt(seconds)>=spent);
 if(budget===1e10){
  const balance=E.cash(s),baseline=E.cash(control);
  wait(s,seconds-1);wait(control,seconds-1);
  const net=received+(E.cash(s)-balance)-(E.cash(control)-baseline);
  A.equal(net,BigInt(seconds)*gain);A(net>=spent&&net-gain<spent)
 }
 return {c,budget,paid,inc:E.yuan(gain),pure:E.yuan(pure),seconds:paid/E.yuan(gain),cross:seconds,clicks,num,starting:E.yuan(old),title:gain!==pure,trace:log?trace:undefined,exact:[spent,gain,received].map(E.dec)}
}
function run(dir,style,size,full){
 const groups=[];
 for(let i=0;i<size;i++)for(const r of rounds){
  const st=read(dir+'/'+style+'-'+i+'-r'+r);
  const targets=full||i===0?budgets:[1e10];
  for(const budget of targets){
   const a=snapshot(st,budget);
   const rows=a.offices.map((_,c)=>compare(a,c,budget,budget===1e10&&i===0&&style==='normal'));
   const wins=rows.slice(1).map((x,j)=>x.inc>rows[j].inc&&x.seconds<rows[j].seconds);
   groups.push({style,i,r,budget,wait:a.time-st.time,rows,wins});
  }
 }
 save(dir+'/compare-'+style,groups);
 console.log(style,'branches',groups.reduce((t,g)=>t+g.rows.length,0),'losses',groups.filter(x=>x.wins.includes(false)).length,'100',groups.filter(x=>x.budget===1e10&&x.wins.includes(false)).length)
}
if(require.main===module){
 const [dir='work/runs',size='1',chosen,full='0']=process.argv.slice(2);
 for(const st of chosen&&chosen!=='all'?[chosen]:styles)run(dir,st,+size,+full)
}
module.exports={compare,snapshot,read,pause,fund,budgets};
