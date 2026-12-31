// Run after both builds. Writes only to work/qa, with separate throwaway saves.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'work/qa/bar');
fs.mkdirSync(out,{recursive:true});
const sizes=[[320,568],[360,640],[390,844],[568,320],[609,320],[610,320],[620,320],[640,360],[667,320],[740,360],[844,390],[1024,768]];
function measure(){
 const find=q=>document.querySelector(q), box=q=>find(q).getBoundingClientRect();
 const fail=[];
 const check=(ok,msg)=>{if(!ok)fail.push(msg)};
 find('#welcome[open] #gateLocal')?.click();
 const landed=()=>{if(!find('#landlord .honorFace')||!find('#cash').textContent)return setTimeout(landed,80);
  try{
   const a=box('#landlord'),b=box('#wallet'),c=box('#mapTools'),d=box('#location'),m=box('#world');
   check(a.top===b.top&&a.bottom===b.bottom&&a.height>=44,'alignment');
   check(a.right+4<=b.left&&d.top>=a.bottom&&b.right<=m.right,'bounds');
   check(c.left>=b.right+3||c.top>=b.bottom&&c.left>d.right,'settings');
   for(const q of ['#landlord','#wallet button:first-child','#wallet button:last-child','#location','#garageButton','#mapTools button']){
    const r=box(q),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    check(target?.closest('button')===find(q),'target '+q)
   }
   for(const q of ['#cash','#rate']){
    const el=find(q),raw=el.dataset.num;
    for(const sample of [raw,'9999万','9999亿亿','9999万亿亿']){
     const label=sample===raw?raw:(q==='#cash'?'¥':'+')+sample;
     Numbers.amount(el,label);
     const t=box(q),r=el.closest('button').getBoundingClientRect();
     check(t.right<=r.right+.5&&t.left>=r.left-.5,q+' '+label+' over '+Math.ceil(Math.max(t.right-r.right,r.left-t.left)))
    }
    Numbers.amount(el,raw)
   }
   for(const [q,label] of [['#landlord','房东主页'],['#wallet button:first-child','收租账本'],['#wallet button:last-child','收租账本']]){
    find(q).click();check(find('#title')?.textContent===label&&find('#playerBar').inert,'open '+q);
    find('[data-act="close"]')?.click();check(!find('#playerBar').inert,'close')
   }
   document.body.dataset.result=[a.y,b.y,a.height,b.height,fail.join(',')||'PASS'].join(' / ')
  }catch(e){document.body.dataset.result=String(e)}
 };
 document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(landed)))
}
const run=Date.now();
const rows=sizes.map(([w,h],i)=>{
 const tap=i%2,build=tap?'tap-dist':'dist',file='bar-'+w+'x'+h+'.html';
 let html=fs.readFileSync(path.join(root,build,'index.html'),'utf8')
  .replace(/const key='rent_(tap_h5_v1|street_live_30)'/,"const key='bar_qa_"+run+"_"+i+"'")
  .replace('</body>','<script>('+measure.toString()+')()</script></body>');
 if(tap)html=html.replace('<head>','<head><script>window.tap={getMenuButtonBoundingClientRect:()=>({bottom:37})}</script>');
 fs.writeFileSync(path.join(out,file),html);
 return '<section><div>'+w+' × '+h+(tap?' TapTap':' Web')+'<output></output></div><div class="crop"><iframe width="'+w+'" height="'+h+'" src="'+file+'"></iframe></div></section>'
});
fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:5px;background:#2f4541;color:#fff;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:6px}iframe{border:0;display:block}section{max-width:100%}.crop{height:150px;overflow:hidden}output{margin-left:8px;color:#ffda68}</style>'+rows.join('')+'<script>setInterval(()=>document.querySelectorAll("iframe").forEach(f=>f.closest("section").querySelector("output").textContent=f.contentDocument?.body?.dataset.result||"…"),450)</script>');
