"""A standalone Manhattan tour. This entry and its save key stay outside the live page."""
from pathlib import Path
import sys
root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))
from build import pages

def replace_one(s, old, new):
    if s.count(old) != 1:
        raise ValueError('Review the preview hooks after an entry-point change.')
    return s.replace(old, new)

page = pages()['index.html']
page = replace_one(page, 'clock=0,stamp=0,timer=0', 'clock=45,stamp=0,timer=0')
page = replace_one(page, "const key='rent_street_live_30';", "const key='rent_street_centralpark_visit_1';")
page = replace_one(page, 'return fresh()\n}\nlet mapEvent=', '''const a=fresh();
 a.city=a.frontier=a.runs=4;
 a.mapSeed=271828;
 a.offices.push(E.start(731).offices[0],E.start(732).offices[0],E.start(733).offices[0],E.start(734).offices[0]);
 a.money=Math.ceil(E.price(a,a.city,0)*5.16);
 return a
}
let mapEvent=''')
page = replace_one(page, 's=load(last,prev);launch();return', '''s=load(last,prev);launch();
    if(s.city===4&&!s.gift)Avenue.adjust('city');
    return''')
page = replace_one(page,'<title>收租街</title>','<title>收租街 · 曼哈顿中央公园金秋</title>')
assert 'rent_street_live_30' not in page
target = root / 'work' / '收租街_曼哈顿中央公园金秋试玩.html'
target.parent.mkdir(exist_ok=True)
target.write_text(page, encoding='utf8')
print(target)
