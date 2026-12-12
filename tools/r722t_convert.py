# R722 灵潮崩散 / 玉玺碎裂 → 游戏素材 game/r722t/（在作者 Mac 的 Cowork 虚拟机里跑：python3 r722t_convert.py <R722_灵潮崩散 目录> <输出目录>）
# 版本选用按审稿结论（反馈_1212c/R722_v4_通过、v5_反馈、v6_反馈）：
#   12-12 全部定稿（主会话最终清单）：A1 = v3（1–24、40–72）+ v4（25–39）；A2 = v6（1–23）+ v5（24–72）；A3 = v6；A4 = v5；A5 = v6（37–40 用 v7）
#   B1 = v2；B2 = v6（1–14）+ v5（15–23）+ v7（24–36）；B3 = v8；B4、B5 = v6；B6 = v6（1–19）+ v5（20–28）
# 以后再换某段：改下面 SRC 对应行，重跑本脚本覆盖 game/r722t/，把 game/r722_tide.js 里 AV 加一。
# 输出：
#   场面层（1920×1080，= 战场 ×1.5）：按全段亮区外接框裁，存 0.5 倍（= 战场 0.75 倍），游戏里按战场坐标画回（lighter）
#   单体命中件 A3（384，锚胸口）/ 地面余波件 A4（768，锚脚底 384,640）：按场面层同一比例 ÷1.5 存（= 游戏实画大小）
#   玉玺件 B1 / B6（768，锚玺心）：存 0.4114 倍（游戏里画 0.2057 倍 = Codex 对照图「768 画布在 1280 战场上 158 像素」，按首领当前缩放再乘 k/0.84）
#   人物 A5 / B3 / B4 / B5（R690 v4 画布 1524×1444，脚锚 666,1367）：按全段不透明外接框裁，缩 0.33137（= r690/meta.json scale，和现有待机同比例）
import sys, os, json
from PIL import Image
import numpy as np
SRC_DIR, OUT = sys.argv[1], sys.argv[2]
A, Bd = 'A_灵潮崩散/', 'B_玉玺碎裂/'
SRC = {
  'a1': [(1, 24, 'v3/' + A + 'A1_场面层_人物身前'), (25, 39, 'v4/' + A + 'A1_场面层_人物身前'), (40, 72, 'v3/' + A + 'A1_场面层_人物身前')],
  'a2': [(1, 23, 'v6/' + A + 'A2_场面身后层'), (24, 72, 'v5/' + A + 'A2_场面身后层')],
  'a3': [(1, 24, 'v6/' + A + 'A3_单体命中件')],
  'a4': [(1, 24, 'v5/' + A + 'A4_地面余波件')],
  'a5': [(1, 36, 'v6/' + A + 'A5_怒举玉玺'), (37, 40, 'v7/' + A + 'A5_怒举玉玺'), (41, 48, 'v6/' + A + 'A5_怒举玉玺')],   # 37–40 = v7 擦掉左肩杂笔
  'b1': [(1, 36, 'v2/' + Bd + '玉玺件 · 裂纹到崩碎')],
  'b2': [(1, 14, 'v6/' + Bd + 'B2_场面层_碎玉飞散'), (15, 23, 'v5/' + Bd + 'B2_场面层_碎玉飞散'), (24, 36, 'v7/' + Bd + 'B2_场面层_碎玉飞散')],   # 24–36 = v7 返修（接 023 那五块往下落）
  'b3': [(1, 36, 'v8/' + Bd + 'B3_玺碎受震')],                       # v8 定稿（后撤半步、侧脸、袖子冲开）
  'b4': [(1, 48, 'v6/' + Bd + 'B4_失玺硬直')],
  'b5': [(1, 36, 'v6/' + Bd + 'B5_回玺')],
  'b6': [(1, 19, 'v6/' + Bd + 'B6_玉玺件_回玺光'), (20, 28, 'v5/' + Bd + 'B6_玉玺件_回玺光')],
}
KIND = {'a1': 'field', 'a2': 'field', 'b2': 'field', 'a3': 'piece', 'a4': 'piece', 'b1': 'seal', 'b6': 'seal', 'a5': 'body', 'b3': 'body', 'b4': 'body', 'b5': 'body'}
STORE = {'field': .5, 'piece': 1 / 1.5, 'seal': .4114, 'body': 0.3313710302091402}
LOOP = {'b4'}
def frames(k):
    L = []
    for a, b, d in SRC[k]:
        for f in range(a, b + 1):
            ext = 'webp' if KIND[k] == 'body' else 'jpg'
            p = os.path.join(SRC_DIR, d, '%03d.%s' % (f, ext)); assert os.path.isfile(p), p; L.append(p)
    return L
meta = {'v': 1, 'src': {k: ['%d-%d %s' % s for s in v] for k, v in SRC.items()}, 'clips': {}}
for k in SRC:
    fs = frames(k); kind = KIND[k]; sc = STORE[kind]
    ims = [Image.open(p) for p in fs]; W0, H0 = ims[0].size
    if kind == 'body':
        ims = [im.convert('RGBA') for im in ims]; box = None
        for im in ims:
            bb = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
            if bb: box = bb if not box else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    else:
        ims = [im.convert('RGB') for im in ims]; box = None
        for im in ims:
            a = np.asarray(im).max(axis=2); ys, xs = np.nonzero(a > 10)
            if len(xs): bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); box = bb if not box else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
        box = tuple(int(v) for v in box)
        box = (max(0, box[0] - 4), max(0, box[1] - 4), min(W0, box[2] + 4), min(H0, box[3] + 4))
    w, h = max(1, round((box[2] - box[0]) * sc)), max(1, round((box[3] - box[1]) * sc))
    od = os.path.join(OUT, k); os.makedirs(od, exist_ok=True)
    for i, im in enumerate(ims):
        c = im.crop(box).resize((w, h), Image.LANCZOS)
        if kind != 'body':   # 黑底：压掉 jpg 暗部噪点（加色叠加时不起灰）
            a = np.asarray(c).astype(np.int16); a = np.where(a < 5, 0, a).astype(np.uint8); c = Image.fromarray(a)
            c.save(os.path.join(od, '%03d.webp' % (i + 1)), 'WEBP', quality=84, method=5)
        else:
            c.save(os.path.join(od, '%03d.webp' % (i + 1)), 'WEBP', quality=90, alpha_quality=95, method=5)
    pj = json.load(open(os.path.join(SRC_DIR, SRC[k][0][2], '播放.json')))
    m = {'n': len(fs), 'canvas': [W0, H0], 'box': list(box), 'store': sc, 'size': [w, h], 'anchor': pj.get('anchor_px'), 'ev': pj.get('events'), 'loop': k in LOOP}
    if kind == 'body':
        sj = json.load(open(os.path.join(SRC_DIR, SRC[k][0][2], '玉玺中心坐标.json'))); c0 = list(sj['clips'].values())[0]
        m['seal'] = [f['center_px'] for f in c0['frames']]
    meta['clips'][k] = m; print(k, len(fs), box, (w, h), flush=True)
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('ok')
