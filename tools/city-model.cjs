// Standalone reproducible model, matching the demonstration city. Run from project root.
const fs=require('node:fs');
const city=({huizhou:0,chengdu:1,beijing:2,shanghai:3,manhattan:4})[process.argv[2]]??0;
const doc={createElement:()=>({getContext:()=>null,addEventListener(){}})};
const file=n=>fs.readFileSync('src/'+n+'.js','utf-8')
const base=['model','venues','resorts','atlas','frontage','tokens','walk-clock','quay','site-work','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis','pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions','sunlight'].map(file).join('\n;');
const code=base+'\n;'+file('avenue').split(' let sidebarRatio=')[0]+`
 return function(quality,starter,city){
   Regions.configure(271828);sites=Regions.sites(city);levels=Array(10).fill(0);
   // A developed demonstration save, created only in the model renderer
   let list=starter?[]:samples([11,9,7,5,4,3,3,2,1,1],[]);
   return blocks(city,list,-1,new Float32Array(0),quality?list.map((_,i)=>i):[])
 }
})();return {Regions,Avenue,Dongjiang,Jinli,Imperial,Pujiang,Manhattan};`
const {Regions,Avenue,Dongjiang,Jinli,Imperial,Pujiang,Manhattan}=new Function('document',code)(doc);

const D=[Dongjiang,Jinli,Imperial,Pujiang,Manhattan][city];
const name=city===4?'曼哈顿_中央公园金秋':city===3?'上海_浦江两岸':city===2?'北京_中轴皇城':city?'成都_熊猫竹谷':'惠州_东江两岸';
const bounds=city===4?{cx:-45,cy:-65,w:186,h:178}:city===3?{cx:28,cy:-34,w:183,h:177}:city===2?{cx:39,cy:-5,w:188,h:188}:city?{cx:0,cy:8,w:183,h:171}:{cx:-42,cy:26,w:170,h:151};
const {cx,cy,w,h}=bounds;
const box={u:cx,v:cy,w:w+9,h:h+49,k:3,quality:true,plainTrees:true,
 edge:(x,y,r)=>Math.abs(x-cx)+r<w&&Math.abs(y-cy)+r<h};
const obj=Avenue(true,false,city),parts=D.layers(271828,box);
parts['业主房产']=obj.solid;
parts[city===4?'游船、喷泉与黄色出租车':city===3?'浦江游轮与车流':city===2?'有轨电车与车流':city?'车流与叠瀑':'车流与游船']=Regions.traffic(city,true,22,88,false,[],box,true);
require('./trim.cjs')(parts,D,bounds);
fs.mkdirSync('work',{recursive:true});
console.log(require('./export.cjs')(parts,'work/'+name+'.glb',name.replace('_',' · ')));
