// The promenade clock is independent of the economy. An outing lasts three scenic days.
const WalkClock=(()=>{
 const period=45, phases=['早市','午后','黄昏','入夜'],hours=['07:00','13:00','17:30','20:00'];
 const days=['平日','周末','花灯节'],topics=['街头小物','有缘租客','江畔地标','节庆限定'];
 const places=[
  // Position denotes the physical subject, including its height above the quay.
  ['第一笼早茶','早市 · 榕树旁的点心档',-8,4.75,1.52, e=>!e.phase,0,'揭开竹盖，最上面一笼还在冒热气。','竹蒸笼'],
  ['瓦檐下的橘猫','晴天 · 花铺门口',-4.8,-2.52,1,e=>!e.rain&&e.phase<2,0,'它每天都来等花铺老板打开木门。','橘猫摆件'],
  ['归帆灯','夜晚 · 东江渡口',-.8,13,1.85,e=>e.phase===3,0,'末班船靠岸前，总会先亮起两盏灯。','灯船模型'],
  ['雨伞设计师','雨天 · 沿江步道',.25,3.72,2.4,e=>e.rain,1,'阿绫把试做的第一把伞留在了门边。','樱红纸伞',1],
  ['骑车的邮差','晴朗午后 · 骑楼前',3.2,-2.44,2,e=>e.phase===1&&!e.rain,1,'周叔送完最后一封信，想在江边租个落脚处。','邮政单车',3],
  ['写生的阿青','晴朗黄昏 · 望江亭',7.05,5.91,2.2,e=>e.phase===2&&!e.rain,1,'她把住处的窗框也画进了风景。','落日画架',5],
  ['九重晴影','晴朗黄昏 · 西山塔',-14,-12,10.5,e=>e.phase===2&&!e.rain,2,'站在江堤，刚好能看清塔檐上的最后一道金光。','古塔模型'],
  ['半江拱月','夜晚 · 西边的石桥',-19,13,2.2,e=>e.phase===3,2,'灯光落在水面，两道弧线拼成一轮圆月。','石桥模型'],
  ['听雨亭','雨天 · 望江亭',8.45,5.1,4.5,e=>e.rain,2,'檐下的雨点一串串落下，凉亭里多了几位听众。','亭子模型'],
  ['狮头迎春','花灯节早市 · 茶楼前',-10.6,-2.58,1.8,e=>e.fest&&!e.phase,3,'鼓点一响，金狮先给老街坊们拜个早年。','醒狮'],
  ['满树流光','花灯节黄昏或夜晚 · 江边榕树',-2.45,5.6,4,e=>e.fest&&e.phase>=2,3,'榕树上挂着每家每户写下的心愿。','红灯笼'],
  ['金鳞巡江','花灯节夜晚 · 东江',8,15.2,1.8,e=>e.fest&&e.phase===3,3,'龙首划过江面，沿岸所有的花灯一起亮了。','金龙舟']
 ].map(([name,hint,x,y,z,when,topic,story,gift,need=0],id)=>({id,name,hint,x,y,z,when,topic,story,gift,need}));
 const prizes=['一楼添置留声机','二楼迎来橘猫','街角钟楼修复','每晚都有龙舟和烟花'];
 function sky(n){
  const slot=n%12,phase=n%4,day=Math.floor(slot/4),fest=day===2,rain=[1,4,6].includes(slot);
  return {slot,phase,day,fest,rain,weather:rain?'阵雨':['晴','晴','晚霞','晴夜'][phase],time:hours[phase],label:days[day]+' · '+phases[phase],people:(fest?12:day?7:4)+(phase===0?4:phase===3?-2:1)-(rain?2:0)}
 }
 function clean(input){
  const int=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:0;
  const marks=places.map(p=>int(input?.marks?.[p.id],2));
  const guest=int(input?.guest,5);
  return {slot:int(input?.slot,11),elapsed:int(input?.elapsed,period-1),marks,guest:guest>=3&&marks[guest]?guest:null}
 }
 function advance(book,seconds){
  if(!Number.isFinite(seconds)||seconds<0)return;
  const t=book.elapsed+seconds;book.slot=(book.slot+Math.floor(t/period))%12;book.elapsed=t%period
 }
 function next(id,slot){
  for(let i=0;i<12;i++)if(places[id].when(sky(slot+i)))return (slot+i)%12
 }
 function shoot(book,id,homes,gold){
  const p=places[id];if(!p||homes<p.need||!p.when(sky(book.slot)))return false;
  const old=book.marks[id];book.marks[id]=Math.max(old,gold?2:1);
  return {first:!old,improved:old<book.marks[id],total:book.marks.filter(Boolean).length}
 }
 const focus=t=>1-Math.abs(((t/1900)%1)*2-1);
 return {period,places,phases,topics,days,prizes,sky,clean,advance,next,shoot,focus}
})();
if(typeof module!=='undefined')module.exports=WalkClock;
