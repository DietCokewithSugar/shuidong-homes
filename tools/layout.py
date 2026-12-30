"""Prepare isolated local mobile and landscape regression checks. Never deploy work/qa."""
import sys
from pathlib import Path
from subprocess import run
from time import time_ns

root = Path(__file__).resolve().parents[1]
out = root / 'work/qa'
run([sys.executable, 'build.py', '--web', str(out)], cwd=root, check=True)
street = (out / 'index.html').read_text('utf8')
save = "const key='rent_street_live_30';"
start = 'startWithConsent()\n})();'
if street.count(save) != 1 or street.count(start) != 1:
    raise RuntimeError('Check the save key and startup hooks before building the test harness.')
street = street.replace(save, f"const key='qa_street_{time_ns()}_'+location.search;")
# Target the rendered parcel in each city's street plan. The test must still
# dispatch a real pointer click and pass the independent ray/mesh hit test.
avenue = 'return {init,update,pick,adjust}'
if street.count(avenue) != 1:
    raise RuntimeError('Check the Avenue test adapter.')
street = street.replace(avenue, """return {init,update,pick,adjust,
    parcelCenter(slot){
      const pin=scene.pins.find(p=>p.slot===slot);
      const [x,y]=position({...pin,h:pin.h*.45});
      return [x/width,y/height]
    }}""")
bench = (root / 'tests/studio-bench.js').read_text('utf8')
street = street.replace(start, 'boot();\n' + bench + '\n})();')
if 'rent_street_live_30' in street:
    raise RuntimeError('The test harness must not access production saves.')
(out / 'street-test.html').write_text(street, encoding='utf8')
(out / 'qa.html').write_bytes((root / 'tests/studio.html').read_bytes())
print('Serve work/qa locally and open qa.html and qa.html?wide.')
(out / 'walk.html').write_bytes((root / 'tests/walk.html').read_bytes())
(out / 'terrace.html').write_bytes((root / 'tests/terrace.html').read_bytes())
