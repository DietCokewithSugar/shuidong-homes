"""Prepare an isolated test directory. Serve it locally, never deploy it."""
from pathlib import Path
from time import time_ns
from subprocess import run
import sys
root=Path(__file__).resolve().parent.parent
out=root/'work'/'qa'
run([sys.executable,'build.py','--web',str(out)],cwd=root,check=True)
src=(out/'classic.html').read_text(encoding='utf8')
src=src.replace("property_journal_v","qa_"+str(time_ns())+"_'+location.search+window.name+'_v")
(out/'play.html').write_text(src,encoding='utf8')
(out/'layout.html').write_bytes((root/'tests'/'layout.html').read_bytes())
(out/"reveal.html").write_bytes((root/"tests"/"reveal.html").read_bytes())
(out/"performance.html").write_bytes((root/"tests"/"performance.html").read_bytes())
(out/"play.html").write_text(src.replace("enterDraw5(directPreview);window", (root/"tests"/"bench.js").read_text()+"\nenterDraw5(directPreview);window"),encoding="utf8")
print("Open layout.html in a local test server rooted at work/qa.")
street=(out/'index.html').read_text('utf8')
street=street.replace("const key='rent_street_14',preview=", "const key='qa_street_"+str(time_ns())+"_'+location.search;let preview=")
assert 'rent_street_14' not in street and 'boot()\n})();' in street
(out/'street-test.html').write_text(street.replace('boot()\n})();','boot();\n'+(root/'tests/studio-bench.js').read_text()+'\n})();'),encoding='utf8')
(out/'qa.html').write_bytes((root/'tests/studio.html').read_bytes())
print("Open qa.html for the incremental mode checks.")
