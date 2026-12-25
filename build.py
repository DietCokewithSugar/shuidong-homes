from pathlib import Path
import os, sys, json,zipfile,base64
P=Path(__file__).resolve().parent
get=lambda path:Path(path).read_text('utf8')
src=lambda name:get(P/'src'/name)
j=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
scenes=[]
for i in (0,2,4):
 folder=P/'work'/str(i)
 s=json.loads(get(folder/'district.json'));c=json.loads(get(folder/'city.json'))
 scenes.append(dict(traffic=[r['p'] for r in s['routes'] if r['kind']=='car'],scene={'meta':s['meta']},city={'seasons':[c['seasons'][0]]}))
scenes.append(dict(traffic=[],scene={'meta':{}},city={'seasons':[]}))
tpl=src('frame.html')
services=P/'services.local.json'
if not services.exists():services=P/'services.default.json'
logic='\n'.join(src(x+'.js') for x in ['config','economy','model','numbers','miniatures','street','district','services','ink','neighborhood','showcase','pairs','desk','opening','estate','career','workshop','management','idle','chain','streets13','broker13','interface'])
if '--web' in sys.argv:
 logic=logic.replace('const api=()=>globalThis.tap;', 'const api=()=>undefined;')
elif services.exists():
 cfg=json.loads(get(services))
 import re
 assert set(cfg)=={'board','achievements','ads'} and isinstance(cfg['ads'],bool)
 assert not cfg['board'] or re.fullmatch('[0-9a-z]{18}|[0-9]{1,20}',cfg['board'])
 assert all(re.fullmatch('[a-z]+',k) and re.fullmatch('[a-zA-Z0-9_-]{1,40}',v) for k,v in cfg['achievements'].items())
 logic=logic.replace("const SERVICES={board:'',achievements:{},ads:false};",'const SERVICES='+j(cfg)+';')
notice='\n'.join([get(P/'docs/PocketCity-LICENSE.txt'),get(P/'docs/CornerCafe-NOTICE.txt'),get(P/'docs/CornerCafe-LICENSE.txt')])

for token,value in [('STYLE',get(P/'art/shuidong.css')+'\n'+src('game.css')+'\n'+src('neighborhood.css')+'\n'+src('showcase.css')+'\n'+src('desk.css')+'\n'+src('opening.css')+'\n'+src('estate.css')+'\n'+src('career.css')+'\n'+src('workshop.css')+'\n'+src('gameplay.css')+'\n'+src('numbers.css')+'\n'+src('management.css')+'\n'+src('idle.css')+'\n'+src('chain.css')+'\n'+src('streets13.css')+'\n'+src('broker13.css')),('CITIES',j(scenes)),('BLOCKS',src('blocks.json')),('LOGIC',logic),('NOTICE',notice)]:
 tpl=tpl.replace('<!--'+token+'-->',value)
for name in ('people',):
 image=base64.b64encode((P/'art'/(name+'.webp')).read_bytes()).decode()
 tpl=tpl.replace('SPRITE_'+name,'data:image/webp;base64,'+image)
mask='data:image/svg+xml;base64,'+base64.b64encode((P/'art/people-mask.svg').read_bytes()).decode()
tpl=tpl.replace('SPRITE_mask',mask)

# Two independent entry points. Only classic reads property_journal_v6.
out=Path(sys.argv[sys.argv.index('--web')+1]) if '--web' in sys.argv else P/'dist'
out.mkdir(exist_ok=True,parents=True)
font=get(P/'art/shuidong.css')
style=font+'\n'+src('numbers.css')+'\n'+src('studio.css')
art=src('model.js')+'\n;'+src('atlas.js')
code='\n;'.join(src(k+'.js') for k in ('model','atlas','tokens','avenue','numbers','empire','studio'))
street=src('studio.html').replace('<!--STYLE-->',style).replace('<!--LOGIC-->',code)
classic=tpl.replace("btn('credits','地图署名与制作说明','plain')","'<a href=./index.html>回到收租街</a>'+btn('credits','地图署名与制作说明','plain')")
journey=get(P/'docs/玩家旅程.html').replace('<!--STYLE-->',font).replace('<!--ART-->',art)
files={'index.html':street,'classic.html':classic,'journey.html':journey}
for name,data in files.items():
 (out/name).write_text(data,'utf8')
 print(name,len(data.encode()))
if '--web' not in sys.argv:
 with zipfile.ZipFile(P/'game.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for name in files:z.write(out/name,'game/'+name)
