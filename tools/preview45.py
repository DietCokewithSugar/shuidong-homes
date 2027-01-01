"""Single-file preview only. No SDK, no monetization or leaderboard traffic."""
from pathlib import Path
import sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build import pages
page=pages()['index.html']
key="const key='rent_street_live_30';"
anchor='const GarageUI=(()=>{'
assert page.count(key)==page.count(anchor)==1
preview="""RentChannel.jobPreview={label:'模拟广告刷新',play(){
 return new Promise(resolve=>{
  const el=document.createElement('dialog');
  el.style.cssText='max-width:92vw;width:316px;color:#194f3d;background:#fff9e9;border-radius:20px;border:1px solid #8d7044;padding:20px;text-align:center';
  el.innerHTML='<style>dialog::backdrop{background:#0e271fe0}</style><h2>模拟广告刷新</h2><p style="font-size:14px;margin:10px auto">仅供试玩，不播放真实广告</p><div style="height:8px;background:#e1e6cc;border-radius:10px;overflow:hidden"><div style="width:100%;height:100%;background:#24835e;transform-origin:left"></div></div><button class="plain" style="margin:18px auto 0;padding-inline:24px">提前退出</button>';
  document.body.append(el);el.showModal();
  const timer=setTimeout(()=>end('complete'),2300);
  function end(reason){clearTimeout(timer);el.close();el.remove();resolve(reason)}
  el.querySelector('button').onclick=()=>end('skipped');
  el.oncancel=e=>{e.preventDefault();end('skipped')};
  el.onkeydown=e=>{if(e.key==="Escape")e.stopPropagation()};
  el.querySelector('div div').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],2300)
 })
}};
"""
page=page.replace(key,"const key='rent_street_landmark_preview_045';").replace(anchor,preview+anchor)
page=page.replace('<title>收租街</title>','<title>收租街 · 投资倒计时与六城地标</title>')
def insert(key,replacement):
    global page
    assert page.count(key)==1, key
    page=page.replace(key,replacement)
insert('function settings(){',(ROOT/'tools/samples45.js').read_text('utf8')+'\nfunction settings(){')
insert("panel('settings','设置',volumeSlider","panel('settings','设置',sampleLink()+volumeSlider")
insert("if(k==='privacy'&&page==='settings')","if(k==='samples'){samples(x);return}\n if(k==='privacy'&&page==='settings')")
insert('if(!vault?.write(state))','if(!practiceRoot&&!vault?.write(state))')
insert("if(changed){\n    leaveFinale(false);","if(changed){\n    practiceRoot=null;leaveFinale(false);")
insert("if(!page&&!city()&&E.portfolio(s,0).total)walk.open()", "if(practiceRoot){toast('样例中暂停拍风景');return}if(!page&&!city()&&E.portfolio(s,0).total)walk.open()")
insert("saveOK?'本机自动存档'", "practiceRoot?'样例不存档':saveOK?'本机自动存档'")
insert('</style></head>',"""
#dialog .sampleGrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px auto 12px}
#dialog .sampleGrid button{display:grid;place-items:center;gap:2px;background:#e2f0d9;border:1px solid #a1c4a5;color:#164e39;border-radius:12px;padding:6px 3px;min-height:55px}
#dialog .sampleGrid:first-of-type button{background:#ffedb0;border-color:#ebb843;color:#674214}
#dialog .sampleGrid small{font-size:12px}
#dialog .sampleGrid button:active{transform:scale(.97)}
</style></head>""")
dest=ROOT/'work'/'收租街_v0.45.0_投资倒计时与六城地标试玩.html'
dest.parent.mkdir(exist_ok=True)
dest.write_text(page,encoding='utf8')
print(dest)
