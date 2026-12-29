// Twelve scenic slots, independent from the economy.
const WalkClock=(()=>{
 const period=45,hours=['07:00','13:00','17:30','20:00'];
 const places=[
  ['第一笼早茶',-8,4.75,1.52, e=>!e.phase],
  ['瓦檐下的橘猫',-4.8,-2.52,1,e=>!e.rain&&e.phase<2],
  ['归帆灯',-.8,13,1.85,e=>e.phase===3],
  ['雨伞设计师',.25,3.72,2.4,e=>e.rain,1],
  ['骑车的邮差',3.2,-2.44,2,e=>e.phase===1&&!e.rain,3],
  ['写生的阿青',7.05,5.91,2.2,e=>e.phase===2&&!e.rain,5],
  ['九重晴影',-14,-12,10.5,e=>e.phase===2&&!e.rain],
  ['半江拱月',-19,13,2.2,e=>e.phase===3],
  ['听雨亭',8.45,5.1,4.5,e=>e.rain],
  ['狮头迎春',-10.6,-2.58,1.8,e=>e.fest&&!e.phase],
  ['满树流光',-2.45,5.6,4,e=>e.fest&&e.phase>=2],
  ['金鳞巡江',8,15.2,1.8,e=>e.fest&&e.phase===3],
 ].map(([name,x,y,z,when,need=0],id)=>({id,name,x,y,z,when,need}));
 function sky(n){
  const slot=n%12,phase=n%4,day=Math.floor(slot/4),fest=day===2,rain=[1,4,6].includes(slot);
  return {slot,phase,day,fest,rain,time:hours[phase],people:(fest?12:day?7:4)+(phase===0?4:phase===3?-2:1)-(rain?2:0)}
 }
 function clean(input){
  const int=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
  const marks=places.map(p=>int(input?.marks?.[p.id],2));
  const guest=int(input?.guest,5);
  return {slot:int(input?.slot,11),elapsed:int(input?.elapsed,period-1),marks,guest:guest>=3&&marks[guest]?guest:null}
 }
 function next(id,slot){
  for(let i=0;i<12;i++)if(places[id].when(sky(slot+i)))return (slot+i)%12
 }
 function shoot(book,id,homes){
  const p=places[id];if(!p||homes<p.need||!p.when(sky(book.slot)))return false;
  book.marks[id]=2;return true
 }
 return {period,places,sky,clean,next,shoot}
})();
if(typeof module!=='undefined')module.exports=WalkClock;
