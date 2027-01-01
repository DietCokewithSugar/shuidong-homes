// Optional release tool. The game and its regular builds do not depend on sharp.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const sharp=require('sharp');
const out=path.resolve(__dirname,'../work/qa/tap-achievements');
async function build(){
 const source=['tokens','garage','honors','medals'].map(name=>fs.readFileSync(path.resolve(__dirname,'../src/'+name+'.js'),'utf8')).join(';\n');
 const entries=vm.runInNewContext(source+';Honors.tap.map(h=>({...h,svg:honorPin(h,256)}))');
 const rows=[];
 fs.mkdirSync(path.join(out,'icons'),{recursive:true});
 for(const {id,title,desc,kind,svg} of entries){
  const icon_file='icons/'+id+'.png';
  await sharp(Buffer.from(svg)).png().toFile(path.join(out,icon_file));
  rows.push({display_id:'szj_'+id,title,sub_title:desc,is_hidden:kind==='hidden',icon_file})
 }
 fs.writeFileSync(path.join(out,'achievements.json'),JSON.stringify(rows,null,2));
 console.log(rows.length+' achievements in '+out)
}
build().catch(error=>{console.error(error);process.exitCode=1});
