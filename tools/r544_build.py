"""R544 · 后山云径（Codex R542 中峰 + 上峰）→ 游戏数据。
用法：python3 tools/r544_build.py <R542 交付目录> game/r544
- 按游戏比例 K=0.74 缩放（和后山崖顶、落星坡一致）。
- 地面层（ground / surface / decal 里的静物）烘成一张 g.webp；星湖水面第 0 帧也烘进去，动画帧另出。
- actors 里的静物打成一张图集 a.webp（+ 坐标），运行时从图集直接画，不切画布。
- 会动的（宫灯、旗、泉瀑、浑天仪剑环、剑魂静/亮、湖面）各出一张帧表 anim_<名>.webp。
- 碰撞：Codex 32px 一格（1=可走）→ 游戏 16px 一格（1=挡）。
"""
import json, math, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, sys.argv[1])
import render_layout as RL  # Codex 交付里的读图函数
R = Image.Resampling.LANCZOS
SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
K = 0.74; CS = 16
LAKE_STEP = 4   # 湖面 48 帧取 12 帧，运行时帧间交叉淡化，省内存
meta = {}
for mid in ['B_中峰', 'C_上峰']:
    d = SRC / mid; L = json.loads((d / 'layout.json').read_text()); key = mid[0]
    od = OUT / key; od.mkdir(exist_ok=True)
    W, H = L['canvas']; w2, h2 = round(W * K), round(H * K)
    # ---- 地面 ----
    can = RL.ground(d, L, 0)
    rank = {s: i for i, s in enumerate(L['draw_order'])}
    flat_anim, actors_static, actors_anim = [], [], []
    # 作者 12-02：流云仙衣在原后山的九曜锁灵阵里，这里不能再摆一件 → 锁灵阵铃、丝线、仙衣都不要
    DROP = ('seal_anchor', 'contact_seal_anchor', 'seal_threads', 'cloud_vestment')
    L['objects'] = [o for o in L['objects'] if not o['id'].startswith(DROP)]
    L['story_points'] = [p for p in L['story_points'] if p['id'] != 'seal']
    for o in sorted(L['objects'], key=lambda o: (rank[o['layer']], o['sort_y'], o.get('tie', 0))):
        a = L['assets'][o['asset']]
        if o['layer'] != 'actors':
            if a['frames'] > 1: flat_anim.append(o); continue
            im = RL.frame(d, a, 0); size = tuple(o.get('draw_size', [round(i * o.get('scale', 1)) for i in im.size]))
            if im.size != size: im = im.resize(size, R)
            off = o.get('offset_px', [0, 0]); ax = o['anchor']; p = o['position']
            can.alpha_composite(im, (round(p[0] + off[0] - ax[0] * im.width), round(p[1] + off[1] - ax[1] * im.height)))
        elif a['frames'] > 1 or o.get('states'): actors_anim.append(o)
        else: actors_static.append(o)
    can.resize((w2, h2), R).convert('RGB').save(od / 'g.webp', quality=90, method=6)
    # ---- 静物图集（逐件缩放后按行排） ----
    pieces, x, y, rowh, AW = [], 0, 0, 0, 2048
    for o in actors_static:
        a = L['assets'][o['asset']]; im = RL.frame(d, a, 0)
        size = tuple(o.get('draw_size', [round(i * o.get('scale', 1)) for i in im.size]))
        if im.size != size: im = im.resize(size, R)
        off = o.get('offset_px', [0, 0]); ax = o['anchor']; p = o['position']
        wx, wy = (p[0] + off[0] - ax[0] * im.width) * K, (p[1] + off[1] - ax[1] * im.height) * K
        bb = im.getbbox()
        if not bb: continue
        im = im.crop(bb); wx += bb[0] * K; wy += bb[1] * K
        sw, sh = max(1, round(im.width * K)), max(1, round(im.height * K)); im = im.resize((sw, sh), R)
        if x + sw > AW: x, y, rowh = 0, y + rowh + 2, 0
        pieces.append((im, x, y, dict(id=o['id'], s=[x, y, sw, sh], x=round(wx, 1), y=round(wy, 1), sy=round(o['sort_y'] * K, 1), tie=o.get('tie', 0))))
        x += sw + 2; rowh = max(rowh, sh)
    atlas = Image.new('RGBA', (AW, y + rowh + 2))
    for im, px, py, _ in pieces: atlas.alpha_composite(im, (px, py))
    atlas.save(od / 'a.webp', quality=92, method=6)
    # ---- 帧表 ----
    sheets = {}
    def sheet(name, step=1):
        if name in sheets: return sheets[name]
        a = L['assets'][name]; n = a['frames']; idx = list(range(0, n, step))
        fw, fh = [max(1, round(v * K)) for v in a['frame_size']]
        cols = max(1, min(len(idx), 2048 // fw)); rows = math.ceil(len(idx) / cols)
        sh = Image.new('RGBA', (cols * fw, rows * fh))
        for j, i in enumerate(idx):
            sh.alpha_composite(RL.frame(d, a, i).resize((fw, fh), R), ((j % cols) * fw, (j // cols) * fh))
        fn = 'anim_' + name + '.webp'; sh.save(od / fn, quality=90, method=6)
        sheets[name] = dict(file=fn, n=len(idx), cols=cols, fw=fw, fh=fh, fps=a['fps'] / step)
        return sheets[name]
    def anim_obj(o, flat):
        a = L['assets'][o['asset']]; st = o.get('states')
        names = st if st else {'idle': o['asset']}
        for nm in names.values(): sheet(nm, LAKE_STEP if nm == 'star_lake_water' else 1)
        s0 = sheets[names.get('idle', o['asset'])]
        off = o.get('offset_px', [0, 0]); ax = o['anchor']; p = o['position']
        dw = o.get('draw_size', [a['frame_size'][0] * o.get('scale', 1), a['frame_size'][1] * o.get('scale', 1)])
        return dict(id=o['id'], states={k: v for k, v in names.items()}, x=round((p[0] + off[0] - ax[0] * dw[0]) * K, 1), y=round((p[1] + off[1] - ax[1] * dw[1]) * K, 1),
                    w=round(dw[0] * K, 1), h=round(dw[1] * K, 1), sy=round(o['sort_y'] * K, 1), tie=o.get('tie', 0), ph=o.get('phase_frames', 0), flat=flat)
    anims = [anim_obj(o, True) for o in flat_anim] + [anim_obj(o, False) for o in actors_anim]
    for g in L['ground']['day']:   # 地面层里的动画（星湖水面）
        if 'asset' in g and L['assets'][g['asset']]['frames'] > 1:
            # 水面之上的地面层（岸土、草、压边石、地砖）另出一张透明图，盖在动画水面上，岸线才圆顺
            import copy; L2 = copy.deepcopy(L); L2['ground']['day'] = [x for x in L['ground']['day'] if x['order'] > g['order']]
            ov = RL.ground(d, L2, 0).resize((w2, h2), R); ov.save(od / 'over.webp', quality=90, method=6)
            anims.insert(0, dict(id='over', over=True, states={}, x=0, y=0, w=w2, h=h2, sy=0.5, tie=0, ph=0, flat=True))
            sheet(g['asset'], LAKE_STEP); x0, y0 = g['position']; gw, gh = g['size']
            anims.insert(0, dict(id=g['id'], states={'idle': g['asset']}, x=round(x0 * K, 1), y=round(y0 * K, 1), w=round(gw * K, 1), h=round(gh * K, 1), sy=0, tie=0, ph=0, flat=True, xfade=True))
    # ---- 碰撞 ----
    rows = L['collision']['rows']; ccs = L['collision'].get('cell', 32) if isinstance(L['collision'], dict) else 32
    cols2, rows2 = math.ceil(w2 / CS), math.ceil(h2 / CS); bl = []
    for r in range(rows2):
        for c in range(cols2):
            ox, oy = (c + .5) * CS / K, (r + .5) * CS / K; rr, cc = int(oy // ccs), int(ox // ccs)
            ok = 0 <= rr < len(rows) and 0 <= cc < len(rows[rr]) and rows[rr][cc] == '1'
            bl.append('0' if ok else '1')
    sp = {k: [round(v[0] * K), round(v[1] * K)] for k, v in L['spawns'].items()}
    pts = {p['id']: dict(name=p.get('name'), kind=p.get('kind'), pos=[round(p['position'][0] * K), round(p['position'][1] * K)], r=round(p.get('interaction_radius', p.get('impact_radius', 60)) * K)) for p in L['story_points']}
    meta[key] = dict(w=w2, h=h2, cs=CS, cols=cols2, rows=rows2, blocked=''.join(bl), atlas=[p[3] for p in pieces], sheets=sheets, anims=anims, spawns=sp, points=pts)
    print(mid, w2, h2, 'static', len(pieces), 'anims', len(anims), 'sheets', len(sheets))
(OUT.parent / 'r544_data.js').write_text('// R544 · 后山云径数据（tools/r544_build.py 生成，别手改）\nwindow.R544_DATA = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
