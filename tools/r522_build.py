# R522：Codex R516 一层剧情演出关键帧 → game/r522/（全部缩到一半=游戏里的显示尺寸，webp）+ game/r522_meta.js
import json, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/r516/定稿'
OUT = os.path.join(os.path.dirname(__file__), '..', 'game', 'r522')
MAN = {'温行舟': 'wen', '顾长庚': 'gu', '沈知微': 'shen', '梦中师尊': 'shizun', '顾长庚/断剑': 'sword', '沈知微/梦中仙府': 'abode', '通用/头顶气泡': 'bubble'}
meta = {}
def conv(src, dst, half=True, q=86):
    im = Image.open(src).convert('RGBA')
    if half: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=q, method=6); return im.size
for cn, key in MAN.items():
    d = json.load(open(os.path.join(SRC, cn, 'anim.json'))); base = os.path.join(SRC, cn); M = {'a': {}, 'n': {}}
    half = key != 'bubble'
    for k, a in d.get('assets', {}).items():
        sz = conv(os.path.join(base, a['file']), os.path.join(OUT, key, k + '.webp'), half and k != 'portrait' and not k.startswith('dream_'), 84)
        if k == 'portrait': im = Image.open(os.path.join(base, a['file'])).convert('RGBA').resize((640, 960), Image.LANCZOS); im.save(os.path.join(OUT, key, 'portrait.webp'), 'WEBP', quality=88, method=6); sz = (640, 960)
        M['a'][k] = list(sz)
    for k, a in d.get('animations', {}).items():
        fr = a['frames']; sz = None
        for i, f in enumerate(fr): sz = conv(os.path.join(base, f), os.path.join(OUT, key, k, '%02d.webp' % (i + 1)), half)
        M['n'][k] = {'n': len(fr), 'fps': a['fps'], 'loop': bool(a.get('loop')), 'sz': list(sz), 'to': a.get('to'), 'from': a.get('from')}
    for x in ('lessonComposition', 'anchorPx', 'insetsPx'):
        if x in d: M[x] = d[x]
    if key == 'bubble': M['assets'] = d['assets']
    meta[key] = M
open(os.path.join(OUT, '..', 'r522_meta.js'), 'w').write('// R522：Codex R516 一层剧情演出关键帧（tools/r522_build.py 生成）\nwindow.R522_META = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('ok', {k: (len(v['a']), len(v['n'])) for k, v in meta.items()})
