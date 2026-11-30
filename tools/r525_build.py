# R525：Codex R515 彼岸花灯 / 陈伯 / 地面点缀 → game/r525/（缩到显示尺寸的 2 倍→1 倍），外苑入口长廊两块前景抹掉四盏红宫灯
import json, os, sys, cv2, numpy as np
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/r515/定稿'
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); OUT = os.path.join(G, 'r525')
def half(src, dst, q=88):
    im = Image.open(src).convert('RGBA'); im = im.resize((max(1, im.width // 2), max(1, im.height // 2)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=q, method=6); return im.size
meta = {'lamp': {}, 'deco': {}, 'chen': {}}
for grp, key in (('彼岸花灯', 'lamp'), ('地面点缀', 'deco')):
    d = json.load(open(os.path.join(SRC, grp, 'anim.json')))
    for k, a in d['assets'].items():
        fr = a['frames']; sz = None
        for i, f in enumerate(fr): sz = half(os.path.join(SRC, grp, f), os.path.join(OUT, key, k + ('' if len(fr) == 1 else '_%02d' % (i + 1)) + '.webp'))
        meta[key][k] = {'n': len(fr), 'fps': a.get('fps', 0), 'w': sz[0], 'h': sz[1], 'ax': a['anchor'][0] / 2, 'ay': a['anchor'][1] / 2}
dc = json.load(open(os.path.join(SRC, '陈伯', 'anim.json')))
print('chen keys', list(dc.keys()))
for k in ('idle', 'startle', 'listen', 'bow'):
    fs = sorted(os.listdir(os.path.join(SRC, '陈伯', k))); sz = None
    for i, f in enumerate(fs): sz = half(os.path.join(SRC, '陈伯', k, f), os.path.join(OUT, 'chen', k + '_%02d.webp' % (i + 1)))
    meta['chen'][k] = {'n': len(fs), 'w': sz[0], 'h': sz[1]}
p = Image.open(os.path.join(SRC, '陈伯', 'portrait.png')).convert('RGBA').resize((640, 960), Image.LANCZOS); p.save(os.path.join(OUT, 'chen', 'portrait.webp'), 'WEBP', quality=88, method=6)
# 长廊：抹掉四盏红宫灯（灯 + 上面那截吊绳），用周围的颜色补
LAMPS = {'ov_14_1': [(725, 201), (1023, 201)], 'ov_14_2': [(265, 201), (650, 202)]}
meta['hang'] = []
for f, pts in LAMPS.items():
    im = cv2.imread(os.path.join(G, 'r443', 'b', 'a', f + '.webp'), cv2.IMREAD_UNCHANGED); bgr = np.ascontiguousarray(im[:, :, :3]); m = np.zeros(bgr.shape[:2], np.uint8)
    for x, y in pts: cv2.rectangle(m, (x - 3, y - 14), (x + 26, y + 36), 255, -1); cv2.rectangle(m, (x + 6, y + 36), (x + 17, y + 58), 255, -1)
    out = cv2.inpaint(bgr, m, 7, cv2.INPAINT_TELEA); im[:, :, :3] = out
    cv2.imwrite(os.path.join(OUT, f + '.png'), im); Image.open(os.path.join(OUT, f + '.png')).save(os.path.join(OUT, f + '.webp'), 'WEBP', quality=90, method=6); os.remove(os.path.join(OUT, f + '.png'))
    x0 = 1260 if f == 'ov_14_1' else 2520
    for x, y in pts: meta['hang'].append([x0 + x + 11, 3285 + y - 12])
open(os.path.join(G, 'r525_meta.js'), 'w').write('// R525：Codex R515 彼岸花灯 / 陈伯 / 地面点缀（tools/r525_build.py 生成）\nwindow.R525_META = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('ok', {k: len(v) for k, v in meta.items()})
