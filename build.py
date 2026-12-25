"""Bundle the game and player guide as two standalone, offline-capable pages."""
import argparse
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def source(name):
    return (ROOT / 'src' / name).read_text('utf8')


def pages():
    font = (ROOT / 'art/shuidong.css').read_text('utf8')
    style = '\n'.join((font, source('numbers.css'), source('studio.css')))
    art = '\n;'.join((source('model.js'), source('atlas.js')))
    scripts = ('tokens', 'regions', 'site-work', 'avenue', 'numbers', 'empire', 'studio')
    logic = '\n;'.join([art] + [source(name + '.js') for name in scripts])
    guide = (ROOT / 'docs/玩家旅程.html').read_text('utf8')
    return {
        'index.html': source('studio.html').replace('<!--STYLE-->', style).replace('<!--LOGIC-->', logic),
        'journey.html': guide.replace('<!--STYLE-->', font).replace('<!--ART-->', art),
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
