from pathlib import Path
import os, sys, json,zipfile,base64
P=Path(__file__).resolve().parent
get=lambda path:Path(path).read_text('utf8')
src=lambda name:get(P/'src'/name)
j=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
scenes=[]
for i in range(5):
 folder=P/'work'/str(i)
 s=json.loads(get(folder/'district.json'));c=json.loads(get(folder/'city.json'))
 scenes.append(dict(traffic=[r['p'] for r in s['routes'] if r['kind']=='car'],scene={'meta':s['meta']},city={'seasons':[c['seasons'][0]]}))
tpl=src('frame.html')
services=P/'services.local.json'
if not services.exists():services=P/'services.default.json'
logic='\n'.join(src(x+'.js') for x in ['config','economy','model','numbers','miniatures','street','district','services','ink','neighborhood','showcase','pairs','desk','opening','estate','career','workshop','management','idle','interface'])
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

for token,value in [('STYLE',get(P/'art/shuidong.css')+'\n'+src('game.css')+'\n'+src('neighborhood.css')+'\n'+src('showcase.css')+'\n'+src('desk.css')+'\n'+src('opening.css')+'\n'+src('estate.css')+'\n'+src('career.css')+'\n'+src('workshop.css')+'\n'+src('gameplay.css')+'\n'+src('numbers.css')+'\n'+src('management.css')+'\n'+src('idle.css')),('CITIES',j(scenes)),('BLOCKS',src('blocks.json')),('LOGIC',logic),('NOTICE',notice)]:
 tpl=tpl.replace('<!--'+token+'-->',value)
for name in ('people',):
 image=base64.b64encode((P/'art'/(name+'.webp')).read_bytes()).decode()
 tpl=tpl.replace('SPRITE_'+name,'data:image/webp;base64,'+image)
if '--web' in sys.argv:
 out=Path(sys.argv[sys.argv.index('--web')+1])
 out.mkdir(exist_ok=True,parents=True)
 (out/'index.html').write_text(tpl,'utf8')
 guide=P/'docs/玩家旅程.html'
 if guide.exists():
  journey=get(guide).replace('<link rel="stylesheet" href="../art/shuidong.css"><link rel="stylesheet" href="../src/numbers.css">','<style>'+get(P/'art/shuidong.css')+src('numbers.css')+'</style>')
  journey=journey.replace('<script src="../src/numbers.js"></script>','<script>'+src('numbers.js')+'</script>')
  (out/'journey.html').write_text(journey,'utf8')
 print('Web',len(tpl.encode()))
 sys.exit(0)
(P/'dist').mkdir(exist_ok=True)
(P/'dist/index.html').write_text(tpl,'utf8')
with zipfile.ZipFile(P/'game.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:z.write(P/'dist/index.html','game/index.html')
print('HTML',len(tpl.encode()),'ZIP',os.stat(P/'game.zip').st_size)
