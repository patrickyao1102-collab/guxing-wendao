#!/usr/bin/env python3
# R569（Codex 12-03）血莲花冢 → game/r569/：PNG 转 webp，meta 转成 R564 播放器认的格式（r486_huazhong.js 的 R564 段直接读）
#   待机按 duration_ticks 持帧：展开成每 tick 一张（重复帧复制同一张 webp），播放器照 24fps 走就是 1.5 秒一圈
import json, os, sys, shutil
from PIL import Image
SRC = sys.argv[1]; DST = sys.argv[2]
M = json.load(open(os.path.join(SRC, 'meta.json')))
os.makedirs(DST, exist_ok=True)
def conv(rel, out):
    o = os.path.join(DST, out); os.makedirs(os.path.dirname(o), exist_ok=True)
    if not os.path.exists(o): Image.open(os.path.join(SRC, rel)).save(o, 'WEBP', quality=88, method=4)
    return o
R = lambda f: None if f.get('empty') or f['rect'] == [0, 0, 1, 1] else f['rect']
out = {'fps': 24, 'anchor': [335, 615], 'clips': {}}
for k, c in M['clips'].items():
    if k == 'turn':
        L = {'fx': [], 'body': [], 'front': []}
        for i, fr in enumerate(c['frames']):
            for ly in L:
                f = fr['layers'][ly]; r = R(f); L[ly].append(r)
                if r: conv(f['file'], f'turn/{ly}/{i+1:04d}.webp')
        out['clips'][k] = {'n': len(c['frames']), 'loop': False, 'layers': L}; continue
    ticks = c.get('frame_duration_ticks') or [1] * len(c['frames'])
    rects = []; j = 0
    for i, fr in enumerate(c['frames']):
        r = R(fr); src = conv(fr['file'], f'{k}/_src{i:04d}.webp') if r else None
        for t in range(ticks[i]):
            rects.append(r)
            if r: shutil.copyfile(src, os.path.join(DST, k, f'{j+1:04d}.webp'))
            j += 1
    for f in os.listdir(os.path.join(DST, k)):
        if f.startswith('_src'): os.remove(os.path.join(DST, k, f))
    d = {'n': len(rects), 'loop': bool(c.get('loop')), 'rects': rects}
    for x in ('hit_frame', 'hit_time_seconds', 'r486_sync'):
        if x in c: d[x] = c[x]
    out['clips'][k] = d
json.dump(out, open(os.path.join(DST, 'meta.json'), 'w'), ensure_ascii=False)
print({k: v['n'] for k, v in out['clips'].items()})

# ---- 第二步（作者 12-03 20:23「按现在的做法，自己加点代码让它更好看」）：不改颜色，只给花冠以下的光根丝 / 血莲法阵
#      提一点亮度、饱和度，再叠一层柔光泛光（screen 混合），帧四周留 PAD 像素给光晕；turn 不动
if len(sys.argv) > 3 and sys.argv[3] == '--glow':
    import numpy as np
    from PIL import ImageFilter
    PAD = 18; SPLIT = 205; FEATHER = 40
    meta = json.load(open(os.path.join(DST, 'meta.json')))
    for k, c in meta['clips'].items():
        if 'rects' not in c or k == 'turn': continue
        done = {}
        for i, r in enumerate(c['rects']):
            if not r: continue
            p = os.path.join(DST, k, f'{i+1:04d}.webp')
            im = Image.open(p).convert('RGBA'); w, h = im.size
            a = np.asarray(im).astype(np.float32) / 255.
            y = np.arange(h)[:, None, None]; m = np.clip((y - SPLIT) / FEATHER, 0, 1)
            rgb = a[..., :3]; al = a[..., 3:]
            lum = rgb.mean(-1, keepdims=True); boost = np.clip(lum + (rgb - lum) * 1.12, 0, 1) * 1.12
            rgb2 = np.clip(rgb * (1 - m) + boost * m, 0, 1)
            big = np.zeros((h + 2 * PAD, w + 2 * PAD, 4), np.float32); big[PAD:PAD + h, PAD:PAD + w, :3] = rgb2; big[PAD:PAD + h, PAD:PAD + w, 3:] = al
            gl = np.zeros_like(big); gl[PAD:PAD + h, PAD:PAD + w, :3] = rgb2 * al; gl[PAD:PAD + h, PAD:PAD + w, 3:] = al * m
            gi = Image.fromarray((gl * 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(9)); g = np.asarray(gi).astype(np.float32) / 255.
            k2 = .55 * g[..., 3:]
            col = big[..., :3] * big[..., 3:]; glowc = g[..., :3] / np.maximum(g[..., 3:], 1e-3)
            out_a = np.clip(big[..., 3:] + k2 * (1 - big[..., 3:]), 0, 1)
            out_c = np.clip(col + glowc * k2 * (1 - col), 0, 1)   # screen
            res = np.concatenate([out_c / np.maximum(out_a, 1e-3), out_a], -1)
            Image.fromarray((np.clip(res, 0, 1) * 255).astype(np.uint8), 'RGBA').save(p, 'WEBP', quality=88, method=4)
            c['rects'][i] = [r[0] - PAD, r[1] - PAD, r[2] + 2 * PAD, r[3] + 2 * PAD]
    json.dump(meta, open(os.path.join(DST, 'meta.json'), 'w'), ensure_ascii=False)
    print('glow done')
