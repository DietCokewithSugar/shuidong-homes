"""Build an offline Huizhou preview with a separate save namespace."""
from pathlib import Path
import sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from build import pages

page = pages()['index.html']
key = "const key='rent_street_live_30';"
if page.count(key) != 1:
    raise ValueError('Check the web save namespace before packaging.')
page = page.replace(key, "const key='rent_street_dongjiang_preview_01';")
page = page.replace('<title>收租街</title>', '<title>收租街 · 东江两岸</title>')
output = ROOT / 'work' / '收租街_东江两岸试玩.html'
output.parent.mkdir(exist_ok=True)
output.write_text(page, encoding='utf-8')
print(output)
