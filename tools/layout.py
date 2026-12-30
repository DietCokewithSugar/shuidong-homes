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
street = street.replace(save, f"const key='qa_street_{time_ns()}_'+location.search+crypto.randomUUID();")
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

# Native controls can be exercised locally without making real ad requests.
stub = (root / 'tests/season-bench.js').read_text('utf8')
fixture = street.replace('const host=RentChannel.h5?', stub + '\nconst host=RentChannel.h5?')
fixture = fixture.replace('const RentChannel={"h5": false, "board": ""}',
    'const RentChannel={h5:true,board:["aaaaaaaaaaaaaaaaaa","bbbbbbbbbbbbbbbbbb","cccccccccccccccccc"]}')
fixture = fixture.replace('const rights=RentConsent.open',
    'localStorage.setItem(key+":consent",JSON.stringify(RentConsent.record({agreed:true})));\nconst rights=RentConsent.open')
(out / 'season-test.html').write_text(fixture, encoding='utf8')
(out / 'season.html').write_bytes((root / 'tests/season.html').read_bytes())
