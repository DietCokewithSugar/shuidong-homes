"""Bundle the standalone game. Design documentation stays in the repository."""
import argparse
import base64
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def source(name):
    return (ROOT / 'src' / name).read_text('utf8')


def pages():
    font = (ROOT / 'art/shuidong.css').read_text('utf8')
    music = base64.b64encode((ROOT / 'art/river-dusk.mp3').read_bytes()).decode('ascii')
    style = '\n'.join((font, source('numbers.css'), source('studio.css'), source('walk.css'), source('interiors.css'), source('terrace.css'), source('compact.css')))
    art = '\n;'.join((source('model.js'), source('venues.js'), source('resorts.js'), source('atlas.js'), source('frontage.js')))
    scripts = ('tokens', 'regions', 'site-work', 'sunlight', 'avenue', 'numbers', 'lodging', 'tenancies', 'exchange', 'tower', 'business', 'empire', 'rewards', 'rental-goals', 'walk-clock', 'quay', 'walk-view', 'walk', 'vault', 'interiors', 'studio')
    logic = '\n;'.join([art] + [source(name + '.js') for name in scripts])
    return {
        'index.html': source('studio.html').replace('<!--STYLE-->', style).replace('<!--SCORE-->', music).replace('<!--LOGIC-->', logic),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--web', type=Path, metavar='DIRECTORY', help='Write web pages only')
    args = cli.parse_args()
    out = args.web or ROOT / 'dist'
    out.mkdir(exist_ok=True, parents=True)
    files = pages()
    for name, data in files.items():
        size = (out / name).write_bytes(data.encode('utf8'))
        print(name, size)
    if args.web is None:
        with zipfile.ZipFile(ROOT / 'game.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for name in files:
                archive.write(out / name, 'game/' + name)


if __name__ == '__main__':
    main()
