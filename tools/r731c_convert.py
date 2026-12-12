# R731c：把 Codex 整幅 1280×720 序列（body RGBA + light 黑底 RGB）裁成游戏用帧：body → webp（按 alpha 裁框），light → jpg（按亮度裁框）
# 用法：python3 -I r731c_convert.py <源目录(含 body/ light/)> <输出目录> → 打印 {"n":…, "b":[框…], "l":[框…]}（框 = [x, y, w, h]，整幅坐标；空帧 null）
import sys, os, json
from PIL import Image
import numpy as np
def conv(src, out, light_thr=3, q_b=86, q_l=86):
    meta = {'b': [], 'l': []}; n = 0
    for ly in ('body', 'light'):
        d = os.path.join(src, ly)
        if not os.path.isdir(d): continue
        fs = sorted(f for f in os.listdir(d) if f.endswith('.png')); n = max(n, len(fs))
        key = 'b' if ly == 'body' else 'l'; os.makedirs(os.path.join(out, key), exist_ok=True)
        for i, f in enumerate(fs):
            im = Image.open(os.path.join(d, f)); a = np.asarray(im)
            if ly == 'body': m = a[..., 3] > 2
            else: m = a[..., :3].max(-1) >= light_thr
            ys, xs = np.nonzero(m)
            if not len(xs): meta[key].append(None); continue
            x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
            c = im.crop((x0, y0, x1, y1))
            if ly == 'body': c.save(os.path.join(out, 'b', '%03d.webp' % i), quality=q_b, method=5)
            else: c.convert('RGB').save(os.path.join(out, 'l', '%03d.jpg' % i), quality=q_l)
            meta[key].append([x0, y0, x1 - x0, y1 - y0])
    meta['n'] = n
    for k in ('b', 'l'):
        if not meta[k]: meta.pop(k)
    return meta
if __name__ == '__main__':
    print(json.dumps(conv(sys.argv[1], sys.argv[2])))
