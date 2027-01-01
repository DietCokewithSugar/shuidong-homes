// Compare the same existing decision rules and seeds across two source trees.
// Usage: node tests/compare-versions45.cjs /path/to/v0.44.0 work/curve
const A=require('node:assert/strict'),path=require('node:path');
if(!process.argv[2])throw Error('Provide the path to a v0.44.0 checkout.');
const prev=require(path.resolve(process.argv[2],'tests/bot39.cjs'));
const next=path.resolve(process.argv[3]||'work/curve');
const result=[];
for(const style of prev.styles){
 let count=0;
 for(let i=0;i<8;i++){
  const data=require(path.join(next,style+'-'+i+'.json'));
  const run=prev.journey(style,391221+8857*i,100);
  A.deepEqual(run.path,data.path);
  count+=run.path.length
 }
 result.push({style,paths:count,mismatch:0})
}
console.log(JSON.stringify(result,null,2))
