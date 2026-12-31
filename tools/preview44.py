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
page=page.replace(key,"const key='rent_street_garage_preview_044';").replace(anchor,preview+anchor)
page=page.replace('<title>收租街</title>','<title>收租街 · 快捷车库</title>')
dest=ROOT/'work'/'收租街_v0.44.0_快捷车库试玩.html'
dest.parent.mkdir(exist_ok=True)
dest.write_text(page,encoding='utf8')
print(dest)
