# R546 · Codex R521 定稿「内苑梦中仙府空地（渐变梦境区）」接进现有内苑（R473）：
#   在现有 r473_inner_meta 上改：行走格换 R521 的、被 R521 拿掉的物件/传送阵去掉、灰石血纹地面（底图 + 15 行前景）换 R521 的、另出「梦散之后」地面（after）。
#   仙府、雾另存到 game/r522/abode/r521_*.webp，由 r522_jiansui.js 画（要做散开）。
# 用法：python3 tools/r546_r521inner.py <R521 定稿目录（含 内苑/ 内苑_梦散之后/）>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import r473_build as B
from PIL import Image
D = sys.argv[1]; ROOT = B.ROOT
mp = os.path.join(ROOT, 'game', 'r473_inner_meta.js'); s = open(mp, encoding='utf-8').read(); M = json.loads(s[s.index('=') + 1:s.rindex(';')])
A = json.load(open(os.path.join(D, '内苑', 'placement.json'), encoding='utf-8'))
sup = set(A.get('suppressed_source_instances') or [])
M['grid'] = A['grid']
M['tp'] = [t for t in M['tp'] if t['id'] not in sup]
M['objs'] = [o for o in M['objs'] if o['id'] not in sup and o['id'][2:] not in sup]
for name, sub in (('gray', '内苑'), ('after', '内苑_梦散之后')):
    gd = os.path.join(D, sub); P = json.load(open(os.path.join(gd, 'placement.json'), encoding='utf-8'))
    B.save(Image.open(os.path.join(gd, 'map_base.png')).convert('RGB'), 'base', name + '/')
    gov = B.chunks(gd, P, name + '/')
    rows = {r for r, *_ in gov}
    M['grounds'][name] = {'base': True, 'ov': [o for o in M['ov'] if o[0] not in rows] + gov}
    if name == 'after': M['afterGrid'] = P['grid']
od = os.path.join(ROOT, 'game', 'r522', 'abode'); os.makedirs(od, exist_ok=True)
for f, n in (('dream_abode', 'r521_abode'), ('dream_abode_mist', 'r521_mist')):
    Image.open(os.path.join(D, '内苑', 'objects', f + '.png')).convert('RGBA').save(os.path.join(od, n + '.webp'), 'WEBP', quality=86, method=5)
open(mp, 'w', encoding='utf-8').write('// R473 · 万妖塔一层内苑重画（Codex）尺寸表：tools/r473_build.py 生成、tools/r546_r521inner.py 接 R521 仙府空地，别手改\nwindow.R473_INNER_META = ' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('sup', sorted(sup)); print('objs', len(M['objs']), 'tp', [t['id'] for t in M['tp']])
