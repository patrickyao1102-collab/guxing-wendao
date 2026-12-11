# R718 伏牛镇：把 Codex v8 接入包（R700_伏牛镇/v8_接入包）转成游戏格式
# 用法：python3 -I tools/r718_convert.py <v8_接入包目录> <raw.json>
#   raw.json 由 node 读七个「地图数据.js」导出（R700.register 收集到的数组）
# 输出 game/r718_funiu/：
#   maps.js          十一张图的数据（id 统一改成 r718_*；阻挡表按行程编码压缩）
#   g/<图>_<列>_<行>.webp   地面按 1024 切块（手机只解码屏幕附近几块）
#   g/<图>_pv.webp   地面小预览（块没到时先顶着；小地图 / 脚步声取色也用它）
#   s/<键>.webp       精灵（同内容去重；比画出来的尺寸大很多的缩到画出尺寸）
import sys, os, json, hashlib, math
from PIL import Image

SRC, RAW = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game', 'r718_funiu')
os.makedirs(OUT + '/g', exist_ok=True); os.makedirs(OUT + '/s', exist_ok=True)
TILE = 1024
G = json.load(open(RAW, encoding='utf8'))
ren = lambda s: s.replace('r700_', 'r718_') if isinstance(s, str) else s

def rle(s):
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]: j += 1
        out.append(j - i); i = j
    return {'first': s[0], 'runs': out}

# ---------- 素材：键 → 文件 ----------
key_file = {}     # r718 键 → 源文件
for g in G:
    for k, p in g['assets'].items(): key_file[ren(k)] = os.path.join(SRC, g['folder'], p)

# 每个键在图里画出来的最大尺寸
drawn = {}
def use(k, w, h):
    a = drawn.get(k, (0, 0)); drawn[k] = (max(a[0], w), max(a[1], h))
maps = {}
for g in G:
    for mid0, m in g['maps'].items():
        mid = ren(mid0); b = m['baked']
        for o in b['objs']:
            if o.get('r700Flow'): continue
            for k in [o['img']] + (o.get('frames') or []): use(ren(k), o['w'], o['h'])
        for n in m['npcs']: pass
        maps[mid] = (g, m)

# 人物（站着的镇民 / 家丁）：按 h 定高，宽按原图比例
for mid, (g, m) in maps.items():
    for n in m['npcs']:
        k = ren(n['key']); im = Image.open(key_file[k]); h = n.get('h', 98); w = h * im.width / im.height; use(k, w, h)

# 去重：内容相同的文件只出一份
canon, by_hash, report = {}, {}, []
for k in sorted(key_file):
    if k.endswith('_ground'): continue
    f = key_file[k]
    if k not in drawn and not k.endswith('flow_tile'): continue
    hsh = hashlib.md5(open(f, 'rb').read()).hexdigest()
    if hsh in by_hash: canon[k] = by_hash[hsh]
    else: by_hash[hsh] = k; canon[k] = k
for k, c in canon.items():
    if k != c and k in drawn: use(c, *drawn[k])

sizes = {}
for k, c in canon.items():
    if k != c: continue
    im = Image.open(key_file[k]).convert('RGBA'); sw, sh = im.size
    if k.endswith('flow_tile'):
        im.save(f'{OUT}/s/{k}.webp', quality=88, method=6); sizes[k] = im.size; continue
    dw, dh = drawn[k]
    ra, rd = sw / sh, dw / dh
    if abs(ra - rd) / rd > .06: report.append(f'比例不符 {k}: 原图 {sw}×{sh}（{ra:.2f}）画成 {dw:.0f}×{dh:.0f}（{rd:.2f}）')
    if sw > dw * 1.15 or sh > dh * 1.15:
        nw, nh = max(1, math.ceil(dw)), max(1, math.ceil(dh))
        if sw / nw > 2.5: report.append(f'原图过大 {k}: {sw}×{sh} 只画 {dw:.0f}×{dh:.0f}，已缩')
        im = im.resize((nw, nh), Image.LANCZOS)
    im.save(f'{OUT}/s/{k}.webp', quality=90, method=6); sizes[k] = im.size

# ---------- 地面：切块 + 预览 ----------
grounds = {}
for mid, (g, m) in maps.items():
    gk = ren(m['baked']['ground']); f = key_file[gk]; b = m['baked']
    im = Image.open(f).convert('RGB')
    if im.size != (b['w'], b['h']): report.append(f'地面尺寸不符 {mid}: 图 {im.size} 数据 {b["w"]}×{b["h"]}'); im = im.resize((b['w'], b['h']), Image.LANCZOS)
    short = mid[5:]; tiles = []
    for ty in range(0, b['h'], TILE):
        for tx in range(0, b['w'], TILE):
            t = im.crop((tx, ty, min(b['w'], tx + TILE), min(b['h'], ty + TILE)))
            name = f'{short}_{tx // TILE}_{ty // TILE}'; t.save(f'{OUT}/g/{name}.webp', quality=86, method=6); tiles.append([name, tx, ty, t.width, t.height])
    s = min(1, 768 / max(b['w'], b['h'])); pv = im.resize((max(1, round(b['w'] * s)), max(1, round(b['h'] * s))), Image.LANCZOS)
    pv.save(f'{OUT}/g/{short}_pv.webp', quality=80, method=6)
    grounds[mid] = {'tiles': tiles, 'pv': f'g/{short}_pv.webp'}

# ---------- 地图数据 ----------
out = {}
for mid, (g, m) in maps.items():
    b = m['baked']; objs = []
    for o in b['objs']:
        o2 = {k: ren(v) for k, v in o.items() if k not in ('img_id',)}
        if o.get('r700Flow'):
            fl = o['r700Flow']; o2 = {'id': 'flow', 'uid': ren(o['uid']), 'x': fl['x'], 'y': fl['y'], 'w': fl['w'], 'h': fl['h'], 'sy': -2, 'flat': True, 'flow': {'speed': fl['speed'], 'tile': canon[ren(fl['tile'])]}}
            objs.append(o2); continue
        o2.pop('r700Flow', None)
        o2['img'] = canon[ren(o['img'])]
        if o.get('frames'): o2['frames'] = [canon[ren(k)] for k in o['frames']]
        if o.get('r700State'): o2['state'] = o2.pop('r700State')
        objs.append(o2)
    folk = []
    for n in m['npcs']:
        k = canon[ren(n['key'])]; w0, h0 = sizes[k]; h = n.get('h', 98); w = h * w0 / h0
        fx, fy = (n['c'] + .5) * 64, (n['r'] + .8) * 64
        objs.append({'id': 'folk', 'uid': ren(n['uid']), 'img': k, 'x': round(fx - w / 2, 1), 'y': round(fy - h, 1), 'w': round(w, 1), 'h': h, 'ax': fx, 'ay': fy, 'sy': fy, 'flat': False, 'flip': bool(n.get('flip')), 'folk': n.get('name')})
        folk.append([fx, fy])
    doors = []
    for d in m['doors']:
        doors.append({'x': d['x'], 'y': d['y'], 'rw': d['rw'], 'rh': d['rh'], 'to': ren(d['to']), 'at': d['at'], 'face': d['face'], 'label': d['label'], 'noGlow': bool(d.get('noGlow'))})
    chests = [{'c': c['c'], 'r': c['r'], 'label': c['label'], 'codexItems': c['namedItems']} for c in m['chests']]
    spots = [{'id': p['id'], 'label': p['label'], 'x': p['x'], 'y': p['y'], 'c': p['c'], 'r': p['r'], 'state': p.get('state'), 'kind': p.get('kind')} for p in m['hotspots']]
    ex = m.get('extra') or {}
    out[mid] = {'title': m['title'], 'indoor': bool(m['indoor']), 'start': m['start'], 'group': g['folder'],
        'baked': {'w': b['w'], 'h': b['h'], 'cs': b['cs'], 'cols': b['cols'], 'rows': b['rows'], 'blocked': rle(b['blocked']), 'objs': objs},
        'ground': grounds[mid], 'doors': doors, 'chests': chests, 'spots': spots, 'folk': folk,
        'story': [{'label': s['label'], 'x': s['x'], 'y': s['y']} for s in ex.get('storyPositions', [])],
        'rocBlock': ex.get('rocBlockWhenVisible')}
open(OUT + '/maps.js', 'w', encoding='utf8').write('// R718 伏牛镇地图数据（tools/r718_convert.py 从 Codex v8 接入包生成，勿手改）\nwindow.R718_DATA=' + json.dumps({'maps': out, 'sprites': {k: list(v) for k, v in sizes.items()}}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('\n'.join(report))
tot = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs)
print('输出', OUT, '%.1f MB' % (tot / 1048576), '精灵', len(sizes), '张')
