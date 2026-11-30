#!/usr/bin/env python3
# R519 · Codex R500「绛蘅一转二补帧」（花苞破土 4 帧 → 花苞到盛放 4 帧 → 静眠 4 帧，新 timeline.json 8.4 秒）→ game/r519/cut/ + game/r519_meta.js
# 用法：python3 tools/r519_build.py <Codex交付/R500_绛蘅一转二补帧>
# timeline 跟 r486 过场同一格式；「原轴分件/…」那些件游戏里已经有（r486/…），只把新画的 12 张转出来，再把 R486_META.turn 换成新时间轴。
import os, sys, json, importlib.util
from PIL import Image
SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); OUT = os.path.join(ROOT, 'r519', 'cut')
spec = importlib.util.spec_from_file_location('r486b', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r486_build.py')); sys.argv = [sys.argv[0], SRC]
r486b = importlib.util.module_from_spec(spec); spec.loader.exec_module(r486b)
num = lambda v: json.loads(v.replace("'", '"')) if isinstance(v, str) and v[:1] in '[{' else (float(v) if isinstance(v, str) else v)
t = json.load(open(os.path.join(SRC, 'timeline.json'), encoding='utf8'))
cat = num(t['assetCatalog']); names = sorted(cat); img = {}; assets = []
os.makedirs(OUT, exist_ok=True)
for n in names:
    f = cat[n]['file']
    if f.startswith('原轴分件/'): gname = r486b.IMGS[f[len('原轴分件/'):]][0]
    else:
        im = Image.open(os.path.join(SRC, f)).convert('RGBA'); W, H = im.size; bb = im.getchannel('A').getbbox()
        c = im.crop(bb); c.save(os.path.join(OUT, n + '.webp'), 'WEBP', quality=90, method=5, alpha_quality=90)
        gname = '../r519/cut/' + n; img[gname] = [W, H, bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], 1]
    o = {'id': n, 'img': gname}
    if 'endpointsUV' in cat[n]: o['uv'] = cat[n]['endpointsUV']
    assets.append(o)
r = lambda v: round(v, 2); S = []
for smp in num(t['samples']) if isinstance(t['samples'], str) else t['samples']:
    row = []
    for e in smp:
        i = names.index(e['asset'])
        if 'from' in e: row.append([i, r(e['from'][0]), r(e['from'][1]), r(e['to'][0]), r(e['to'][1]), r(e.get('opacity', 1))])
        else: row.append([i, r(e['at'][0]), r(e['at'][1]), r(e['width']), r(e['anchor'][0]), r(e['anchor'][1]), r(e.get('opacity', 1)), r(e.get('angle') or 0)])
    S.append(row)
turn = {'rate': num(t['sampleRate']), 'dur': num(t['durationSeconds']), 'assets': assets, 's': S}
if 'puppets' in t: turn['puppets'] = num(t['puppets'])
with open(os.path.join(ROOT, 'r519_meta.js'), 'w', encoding='utf8') as f:
    f.write('// R519 · Codex R500 绛蘅一转二补帧：新时间轴 + 12 张新件（tools/r519_build.py 生成，别手改）。r486_meta.js 之后、r486_huazhong.js 之前载入；只进测试版。\n')
    f.write('(function () { const IMG = ' + json.dumps(img, ensure_ascii=False, separators=(',', ':')) + ', TURN = ' + json.dumps(turn, ensure_ascii=False, separators=(',', ':')) + ';\n')
    f.write('  try { if (window.R486_META) { Object.assign(R486_META.img, IMG); TURN._smooth = 1; /* 新时间轴 Codex 已补过中间帧，r486 按旧件号写的平滑不再套 */ R486_META.turn = TURN; } } catch (e) {} })();\n')
print('ok', len(img), 'new imgs', len(S), 'samples', turn['dur'])
