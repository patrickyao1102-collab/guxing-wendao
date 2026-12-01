# R551 · Codex R547「千丝坠」分层序列帧 → game/r551/<层>.webp 图集 + game/r551/meta.json
# 用法：python3 tools/r551_build.py <R547_梦傀首千丝坠 目录>
# 48 帧取单数帧 24 帧（12fps，运行时相邻帧交叉淡化）；全屏两层（暗场、碎丝花雨）缩到 1/3，其余缩到 0.45——手机内存吃得消，画面上看不出差别。
import json, math, sys
from pathlib import Path
from PIL import Image
R = Image.Resampling.LANCZOS
SRC = Path(sys.argv[1]); OUT = Path(__file__).resolve().parent.parent / 'game' / 'r551'; OUT.mkdir(parents=True, exist_ok=True)
A = json.loads((SRC / 'anim.json').read_text())
IDX = list(range(1, A['frames'] + 1, 2)); meta = {'n': len(IDX), 'fps': A['fps'] / 2, 'hit': A['hitTimeSeconds'], 'dur': A['durationSeconds'], 'layers': []}
for i, L in enumerate(A['layers']):
    k = 1 / 3 if L['size'] == [1280, 720] else .45
    fw, fh = max(1, round(L['size'][0] * k)), max(1, round(L['size'][1] * k)); cols = max(1, min(len(IDX), 4096 // fw)); rows = math.ceil(len(IDX) / cols)
    sh = Image.new('RGBA', (cols * fw, rows * fh))
    for j, n in enumerate(IDX):
        im = Image.open(SRC / L['pattern'].replace('{N:03d}', '%03d' % n)).convert('RGBA').resize((fw, fh), R)
        sh.alpha_composite(im, ((j % cols) * fw, (j // cols) * fh))
    fn = 'l%d.webp' % i; sh.save(OUT / fn, quality=85, method=6)
    meta['layers'].append({'id': L['id'], 'file': fn, 'cols': cols, 'fw': fw, 'fh': fh, 'w': L['size'][0], 'h': L['size'][1], 'anchor': L['anchor'], 'pos': L['position'], 'target': L.get('target')})
    print(L['id'], sh.size)
Image.open(SRC / '千丝坠_招名.png').convert('RGBA').save(OUT / 'name.webp', quality=90, method=6)
meta['name'] = Image.open(SRC / '千丝坠_招名.png').size
(OUT / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')))
