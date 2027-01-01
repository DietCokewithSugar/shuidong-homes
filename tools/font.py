"""Rebuild the single bundled SC family after copy changes (fonttools + fonts-noto-cjk)."""
import base64, io, os, string
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset

root = Path(__file__).resolve().parents[1]
folder = Path(os.getenv('NOTO_CJK_DIR', '/usr/share/fonts/opentype/noto'))
sources = [p for p in (root/'src').glob('*') if p.suffix in ('.js', '.css', '.html')]
charset = set(string.printable+'¥−，。！？…“”‘’（）人民币万亿%')
for src in sources:
    charset.update(src.read_text('utf8'))
charset.update("模拟广告刷新仅供试玩不播放真实广告提前退出")
charset.update((root/"tools/samples45.js").read_text("utf8"))
points = {ord(ch) for ch in charset if ch.isprintable() or ch in '\u3000\xa0'}
css = ['/*\n'+(root/'docs/NotoSans-OFL.txt').read_text('utf8')+'*/']
for style, weight in (('Regular',400),('Bold',700)):
    font = TTFont(folder/f'NotoSansCJK-{style}.ttc',fontNumber=2,recalcTimestamp=False)
    assert ' CJK SC' in font['name'].getDebugName(1)
    cmap = font.getBestCmap()
    missing = points-set(cmap)
    if missing:
        raise ValueError('Missing glyphs '+''.join(map(chr,sorted(missing))))
    assert len({font['hmtx'][cmap[ord(i)]][0] for i in string.digits})==1
    opts = subset.Options()
    opts.hinting = False
    opts.layout_features = []
    opts.recommended_glyphs = True
    select = subset.Subsetter(options=opts)
    select.populate(unicodes=points)
    select.subset(font)
    family = 'Shuidong'
    full, ps = family+' '+style, family+'-'+style
    for tag in list(font['name'].names):
        if tag.nameID in (1,3,4,6,16):
            tag.string = {1:family,3:ps,4:full,6:ps,16:family}[tag.nameID].encode(tag.getEncoding())
    cff = font['CFF '].cff
    cff.fontNames[0] = ps
    cff.topDictIndex[0].FamilyName = family
    cff.topDictIndex[0].FullName = full
    font.flavor = 'woff'
    buf = io.BytesIO()
    font.save(buf)
    data = base64.b64encode(buf.getvalue()).decode('ascii')
    css.append(f'@font-face{{font-family:{family};font-style:normal;font-weight:{weight};font-display:block;src:url(data:font/woff;base64,{data}) format("woff")}}')
    print(style,len(points),'code points',len(buf.getvalue()),'bytes')
(root/'art/shuidong.css').write_text('\n'.join(css)+'\n','utf8')
