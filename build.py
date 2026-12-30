"""Bundle the standalone game. Design documentation stays in the repository."""
import argparse
import base64
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def source(name):
    return (ROOT / 'src' / name).read_text('utf8')


def pages(h5=False, board='', boards=None, title_board=''):
    if boards is not None:
        if (not h5 or board or len(boards) != 3 or len(set(boards)) != 3 or
                not all(re.fullmatch(r'[a-z0-9]{18}', item) for item in boards)):
            raise ValueError('Expected three unique TapTap public IDs: income, rent, ads.')
    if board and (not h5 or not re.fullmatch(r'[a-z0-9]{18}', board)):
        raise ValueError('Pass the 18-character TapTap leaderboard ID only with --taptap.')
    if title_board and (not boards or title_board in boards or not re.fullmatch(r'[a-z0-9]{18}', title_board)):
        raise ValueError('Expected a separate title leaderboard ID alongside --boards.')
    channel = 'const RentChannel=' + json.dumps({'h5': h5, 'board': boards or board, 'titleBoard': title_board})
    font = (ROOT / 'art/shuidong.css').read_text('utf8')
    music = base64.b64encode((ROOT / 'art/river-dusk.mp3').read_bytes()).decode('ascii')
    mark = base64.b64encode((ROOT / 'art/studio-fire-monkey.png').read_bytes()).decode('ascii')
    def webp(filename):
        return base64.b64encode((ROOT / 'art' / filename).read_bytes()).decode('ascii')
    welcome = source('welcome.html').replace('<!--LOGO-->', webp('shouzujie-logo.webp'))
    arrival = source('welcome.css').replace('<!--TOWN-->', webp('welcome-huizhou.webp'))
    style = '\n'.join((font, source('numbers.css'), source('studio.css'), source('walk.css'), source('interiors.css'), source('terrace.css'), source('compact.css'), source('taptap.css'), source('profile.css'), arrival))
    art = '\n;'.join((source('model.js'), source('venues.js'), source('resorts.js'), source('atlas.js'), source('frontage.js')))
    scripts = ('tokens', 'dongjiang-bridges','dongjiang-civic','dongjiang-homes','dongjiang','jinli-panda','jinli-creek','jinli-street','street-plan','jinli','axis-palace','axis-gates','axis-hutong','axis','pu-sky','pu-bund','pu-ferry','pujiang','park-avenue','park-terrace','park-life','manhattan','regions', 'site-work', 'sunlight', 'avenue', 'numbers', 'lodging', 'tenancies', 'exchange', 'tower', 'business', 'honors', 'empire', 'rewards', 'rental-goals', 'walk-clock', 'quay', 'walk-view', 'walk', 'vault', 'interiors', 'taptap', 'cloud-save', 'medals', 'honor-tap', 'profile', 'consent', 'welcome', 'studio')
    version = json.loads((ROOT / 'package.json').read_text('utf8'))['version']
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        raise ValueError('Expected a numeric game version.')
    logic = '\n;'.join([channel, art] + [source(name + '.js') for name in scripts])
    logic = logic.replace('__STREET_VERSION__', version)
    if h5:
        save_key = "const key='rent_street_live_30';"
        if logic.count(save_key) != 1:
            raise ValueError('Check save namespace before packaging.')
        logic = logic.replace(save_key, "const key='rent_tap_h5_v1';")
    notices = '\n'.join((ROOT / 'docs' / f).read_text('utf8') for f in
                         ('PocketCity-LICENSE.txt', 'CornerCafe-NOTICE.txt', 'CornerCafe-LICENSE.txt'))
    style += '\n/*\n' + notices + '\n*/'
    return {
        'index.html': source('studio.html').replace('<!--WELCOME-->', welcome).replace('<!--STYLE-->', style).replace('<!--SCORE-->', music).replace('<!--STUDIO-->', mark).replace('<!--LOGIC-->', logic),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--web', type=Path, metavar='DIRECTORY', help='Write web pages only')
    cli.add_argument('--taptap', action='store_true', help='Build a portrait TapTap H5 channel package')
    cli.add_argument('--board-id', default='', help='Public TapTap leaderboard ID. Omit to hide the board.')
    cli.add_argument('--title-board', default='', help='Optional latest-value title board for TapTap testers')
    cli.add_argument('--boards', nargs=3, metavar=('INCOME','RATE','ADS'), help='Three public leaderboard IDs')
    args = cli.parse_args()
    out = args.web or ROOT / ('tap-dist' if args.taptap else 'dist')
    out.mkdir(exist_ok=True, parents=True)
    files = pages(args.taptap, args.board_id, args.boards, args.title_board)
    if args.taptap:
        print('TapTap H5 | portrait | leaderboard:', 'world' if args.boards else 'enabled' if args.board_id else 'disabled')
    for name, data in files.items():
        size = (out / name).write_bytes(data.encode('utf8'))
        print(name, size)
    if args.web is None:
        with zipfile.ZipFile(ROOT / ('taptap.zip' if args.taptap else 'game.zip'), 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for name in files:
                archive.write(out / name, 'game/' + name)


if __name__ == '__main__':
    main()
