// Standalone reproducible model, matching the demonstration city. Run from project root.
const fs=require('node:fs');
const doc={createElement:()=>({getContext:()=>null,addEventListener(){}})};
const file=n=>fs.readFileSync('src/'+n+'.js','utf-8')
const base=['model','venues','resorts','atlas','frontage','tokens','walk-clock','quay','site-work','dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','regions','sunlight'].map(file).join('\n;');
const code=base+'\n;'+file('avenue').split(' let sidebarRatio=')[0]+`
 return function(quality,starter){
   Regions.configure(271828);sites=Regions.sites(0);levels=Array(10).fill(0);
   // A developed demonstration save, created only in the model renderer
   let list=starter?[]:samples([11,9,7,5,4,3,3,2,1,1],[]);
   return blocks(0,list,-1,new Float32Array(0),quality?list.map((_,i)=>i):[])
 }
})();return {Mini,Regions,Avenue,Dongjiang,Sunlight};`
const {Mini,Regions,Avenue,Dongjiang:D,Sunlight}=new Function('document',code)(doc);

const box={u:-42,v:26,w:179,h:200,k:3,quality:true,plainTrees:true,
 edge:(x,y,r)=>Math.abs(x+42)+r<170&&Math.abs(y-26)+r<151};
const obj=Avenue(true,false),parts=D.layers(271828,box);
parts['业主房产']=obj.solid;
parts['车流与游船']=Regions.traffic(0,true,22,88,false,[],box,true);
require('./trim.cjs')(parts,D);
fs.mkdirSync('work',{recursive:true});
console.log(require('./export.cjs')(parts,'work/惠州_东江两岸.glb'));
