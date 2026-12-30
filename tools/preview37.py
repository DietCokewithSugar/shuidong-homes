"""Build the isolated, offline trial with separate save slots. Never used in release packaging."""
import sys,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from build import pages
version=json.loads((root/'package.json').read_text())['version']
source=pages()['index.html']
assert source.count("const key='rent_street_live_30';")==1
text=source.replace("const key='rent_street_live_30';","const key='rent_trial_037';")
dest=root/'dist'/'trial.html'
dest.parent.mkdir(exist_ok=True)
dest.write_text(text)
if '--slots' not in sys.argv: sys.exit()
saves=json.loads((root/'work/previews.json').read_text())
assert set(saves)=={'mirror','r1','r5','r10'}
css="""
#pickRun{border:0;inset:0;width:100%;height:100%;max-width:100%;max-height:100%;padding:0;background:#276853;position:fixed;z-index:11000;overflow-y:auto;color:#433222}
#pickRun:not([open]){display:none}
#pickRun .routeWrap{position:relative;width:min(94%,394px);margin:auto;min-height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:18px 4px}
#pickRun .routeWrap img{width:min(67%,33vh);height:auto;filter:drop-shadow(0 6px 10px #16382340);margin:0 auto -8px;z-index:1}
#pickRun .routeList{width:100%;background:#fffaeb;border:2px solid #593a26;border-radius:24px;padding:16px 14px 12px;box-shadow:0 5px 0 #ba823c,0 16px 36px #102d2455}
#pickRun h2{display:flex;justify-content:space-between;align-items:center;font-size:19px;line-height:1.3;margin:0 3px 10px}
#pickRun .version{font:600 12px/1.5 inherit;color:#946335;font-size:12px}
#pickRun button{display:flex;align-items:center;justify-content:space-between;gap:9px;text-align:left;width:100%;padding:9px 11px;margin:6px 0 0;min-height:57px;border-radius:14px;border:1px solid #dfceb1;background:#fffdf6;box-shadow:0 2px 0 #e8d2aa;color:#493423}
#pickRun button>span{flex:1}
#pickRun button strong,#pickRun button small{display:block;font-size:15px;line-height:1.45}
#pickRun button small{color:#74614c;font-weight:500;font-size:12px}
#pickRun button i{color:#11644c;font-weight:700;font-style:normal;font-size:13px}
#pickRun button:first-of-type{background:linear-gradient(140deg,#236f56,#0f5344);border-color:#0c4233;color:white;box-shadow:0 2px 0 #0b4337}
#pickRun button:first-of-type :is(i,small){color:#ffe6a8}
#pickRun button:active{transform:translateY(2px);box-shadow:none}
#pickRun p{color:#806646;text-align:center;font-size:12px;margin:13px 0 0;line-height:1.5}
@media(max-height:650px){#pickRun .routeWrap img{width:154px}#pickRun button{min-height:52px;padding:6px 10px}}
@media(orientation:landscape) and (max-height:560px){#pickRun .routeWrap img{display:none}#pickRun .routeWrap{width:min(96%,660px);padding:7px}#pickRun #routeBtns{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}#pickRun .routeList{padding:10px 12px}#pickRun h2{margin-bottom:0}}
"""
picker="""<dialog id="pickRun" aria-label="选择试玩进度"><div class="routeWrap"><img id="trialBrand" alt="收租街"><div class="routeList"><h2>选择试玩进度<span class="version">经济试玩 · v__STREET_VERSION__</span></h2><div id="routeBtns"></div><p>各进度独立保存 · 在设置里可切换</p></div></div></dialog>"""
picker=picker.replace('__STREET_VERSION__',version)
js="""
(()=>{
 const saves=SEED_DATA;
 const choices=[
  ['mirror','成都 · 截图复现','重生 1 次 · 钵钵鸡店 120 套'],
  ['new','惠州 · 从头经营','开局 165 元 · 第一套毛坯房'],
  ['r1','成都 · 带钱进城','重生 1 次 · 约 106 亿现金'],
  ['r5','马尔代夫 · 首次抵达','重生 5 次 · 六城全部开放'],
  ['r10','马尔代夫 · 再度出发','重生 10 次 · 满级天赋']
 ];
 const pick=document.querySelector('#pickRun'),buttons=document.querySelector('#routeBtns');
 document.querySelector('#trialBrand').src=document.querySelector('#welcome .streetLogo').src;
 const scope=id=>'rent_trial_037'+(id==='new'?'':'_'+id);
 for(const [id,name,sub] of choices){
  const btn=document.createElement('button');btn.dataset.slot=id;
  let resume=false;
  try{resume=!!localStorage.getItem(scope(id)+'_five')}catch{}
  btn.innerHTML=token(id==='mirror'?'city':id==='new'?'home':id==='r1'?'coin':id==='r5'?'key':'crown',29)+'<span><strong>'+name+'</strong><small>'+(resume?'本机已保存进度':sub)+'</small></span><i>'+(resume?'继续':'进入')+' ›</i>';
  btn.onclick=()=>{pick.close();launchSlot(scope(id),saves[id])};
  buttons.append(btn)
 }
 pick.addEventListener('cancel',ev=>ev.preventDefault());
 pick.showModal();
 function launchSlot(saveName,checkpoint){
  STUDIO
 }
})();
""".replace('SEED_DATA',json.dumps(saves,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
studio=(root/'src/studio.js').read_text().replace('__STREET_VERSION__',version).replace("const key='rent_street_live_30';","const key='rent_trial_037';")
assert text.count(studio)==1
trial=studio.replace("const key='rent_trial_037';","const key=saveName;").replace("const fresh=()=>E.start(","const fresh=()=>checkpoint?{...JSON.parse(JSON.stringify(checkpoint)),stamp:Date.now()}:E.start(")
trial=trial.replace("  act('tips',ico('home',25)", """  act('trialPicker',ico('city',25)+'<span>切换试玩进度<small>本机保存，互不覆盖</small></span>'+ico('next',18),'tapRank')+
  act('tips',ico('home',25)""").replace("if(k==='privacy'&&page==='settings')","if(k==='trialPicker'&&page==='settings'){save();location.reload();return}\n if(k==='privacy'&&page==='settings')")
text=text.replace(studio,js.replace('STUDIO',trial)).replace('#welcome:before{','#welcome:before,#pickRun:before{').replace('</style>',css+'</style>',1).replace('<body>','<body>'+picker,1)
(root/'dist/slots.html').write_text(text)
