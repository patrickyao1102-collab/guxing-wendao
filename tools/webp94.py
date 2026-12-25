#!/usr/bin/env python3
# 构建时把地图、怪兽、特效里的无损大图转成画质 94 的 webp（仓库里的原图不碰，透明一位不动）。build_release.py 调 run(目录)。
# 12-25 定的规矩：
#   · 人物、立绘、换装、战斗里的人形一张不压，藏经阁也不碰 —— 只转 DIRS 里写明的那些，别的一概不动；
#   · 每张转完都跟原图比，差得超过 LIMIT 里的线就不要，照用原图；带透明边的另外比边上那一圈；
#   · 结果按原图内容存着（CACHE），原图没变就直接拿，不重新转。换编码器或改线的时候把 VER 加一。
import os, io, sys, struct, hashlib, tempfile
VER = 'v1'
CACHE = os.environ.get('GX_WEBP94_CACHE') or os.path.expanduser('~/.cache/gx_webp94')
MIN = 150000
DIRS = ('r777/', 'r785/', 'r797/', 'cx2/', 'r254f2/g_', 'r254f2/o_', 'revisions/r69_ly_cave/', 'hs1218/', 'r213/g_', 'r217/g_', 'r217/o_', 'r263/', 'r847/', 'r800/', 'r193g/', 'r1219ui/', 'ui3/', 'ui_icons/',
        'rig/v175_e_boar', 'rig/v175_e_rhino', 'rig/v175_e_spider', 'rig/v175_e_wolf2', 'rig/v175_e_xbat', 'rig/v175_e_xspider', 'rig/v175_m_', 'rig/v_spiderq')
KEEP = ('r777/tj_scripture/', 'r777/tj_library/', 'cx2/npc', 'revisions/r69_ly_cave/cx2/r69_lincangtian', 'revisions/r69_ly_cave/r69_lincangtian')   # 藏经阁；r69 里坐着的林苍天
# 肉眼看不出的线（0～255，已乘上透明度）：平均差、整块偏色（16×16 一块的平均差里最大的那块）、边上那一圈的平均差、边上一百个点里最差的那个、里面一千个点里最差的那个
LIMIT = {'平均': 3.0, '整块': 4.5, '边平均': 3.5, '边九九': 20, '里面千一': 40}

def want(rel):
    return rel.endswith('.webp') and rel.startswith(DIRS) and not rel.startswith(KEEP) and 'lincang' not in rel
def lossless(b):
    if b[:4] != b'RIFF' or b[8:12] != b'WEBP': return False
    i = 12
    while i + 8 <= len(b):
        t = b[i:i + 4]
        if t == b'VP8L': return True
        if t in (b'VP8 ', b'ANMF', b'ALPH'): return False
        n = struct.unpack('<I', b[i + 4:i + 8])[0]; i += 8 + n + (n & 1)
    return False
def diff(A, B):
    """两张 RGBA（uint8）差多少，一条一条算，不另占整张的内存"""
    import numpy as np
    H, W = A.shape[:2]; s = n = es = en = 0; hi = np.zeros(256, np.int64); he = np.zeros(256, np.int64); blk = 0.0
    for y in range(0, H, 256):
        a = A[y:y + 256]; b = B[y:y + 256]; al = a[..., 3].astype(np.int32)
        d = (a[..., :3].astype(np.int32) - b[..., :3]) * al[..., None] // 255; m = np.abs(d).max(2)
        v = al > 0; e = v & (al < 255); f = al == 255
        s += int(np.abs(d).sum()); n += int(v.sum()) * 3; es += int(np.abs(d)[e].sum()); en += int(e.sum()) * 3
        hi += np.bincount(m[f], minlength=256)[:256]; he += np.bincount(m[e], minlength=256)[:256]
        h, w = d.shape[0] // 16 * 16, W // 16 * 16
        if h and w: blk = max(blk, float(np.abs(d[:h, :w].reshape(h // 16, 16, w // 16, 16, 3).mean((1, 3))).max()))
    def pct(h, p):
        t = h.sum()
        return 0 if t < 200 else int(np.searchsorted(np.cumsum(h), t * p))
    return {'平均': s / max(1, n), '整块': blk, '边平均': es / max(1, en), '边九九': pct(he, .99), '里面千一': pct(hi, .999)}
def convert(raw):
    """→ (新内容或 None, 差多少, 为什么不要)"""
    from PIL import Image
    import numpy as np
    Image.MAX_IMAGE_PIXELS = None
    im = Image.open(io.BytesIO(raw)); im.load()
    if im.mode not in ('RGB', 'RGBA'): return None, None, '颜色格式 ' + im.mode
    o = io.BytesIO(); im.save(o, 'WEBP', quality=94, alpha_quality=100, method=4); d = o.getvalue()
    if len(d) >= len(raw) * .85: return None, None, '省不到一成半'
    A = np.asarray(im.convert('RGBA')); del im; B = np.asarray(Image.open(io.BytesIO(d)).convert('RGBA'))
    if A.shape != B.shape or not (A[..., 3] == B[..., 3]).all(): return None, None, '透明变了'
    q = diff(A, B); bad = [k for k in LIMIT if q[k] > LIMIT[k]]
    return (None if bad else d), q, '、'.join('%s %.1f 超过 %s' % (k, q[k], LIMIT[k]) for k in bad)
def one(fp):
    raw = open(fp, 'rb').read()
    if len(raw) < MIN or not lossless(raw): return None
    k = os.path.join(CACHE, VER + '_' + hashlib.sha256(raw).hexdigest()[:40])
    if os.path.isfile(k + '.no'): return fp, 0, open(k + '.no', encoding='utf8').read(), 0
    if os.path.isfile(k + '.webp'): d = open(k + '.webp', 'rb').read(); open(fp, 'wb').write(d); return fp, len(raw) - len(d), '', 0
    try: d, q, why = convert(raw)
    except Exception as e: return fp, 0, '转不了：%s' % e, 0
    os.makedirs(CACHE, exist_ok=True); t = tempfile.NamedTemporaryFile(dir=CACHE, delete=False); t.write(d if d else why.encode('utf8')); t.close(); os.replace(t.name, k + ('.webp' if d else '.no'))
    if d: open(fp, 'wb').write(d); return fp, len(raw) - len(d), '', 1
    return fp, 0, why, 1
def run(root):
    L = []
    for r, _, fs in os.walk(root):
        for f in fs:
            p = os.path.join(r, f); rel = os.path.relpath(p, root).replace(os.sep, '/')
            if want(rel) and os.path.getsize(p) >= MIN: L.append(p)
    L.sort(key=lambda p: -os.path.getsize(p))
    try:
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(max_workers=int(os.environ.get('GX_WEBP94_JOBS') or 0) or None) as ex: R = [x for x in ex.map(one, L) if x]
    except Exception as e:
        print('  [转 94 并行失败，改单线程]', e); R = [x for x in map(one, L) if x]
    no = [x for x in R if x[1] <= 0]; new = sum(x[3] for x in R)
    print('  无损大图转 94：%d 张，省 %.0f MB；比过以后照用原图 %d 张；这次新转 %d 张，其余从缓存拿' % (len(R) - len(no), sum(x[1] for x in R) / 1048576, len(no), new))
    for x in no: print('    照用原图', os.path.relpath(x[0], root), x[2])
    if new and os.environ.get('GITHUB_OUTPUT'): open(os.environ['GITHUB_OUTPUT'], 'a').write('webp94_new=1\n')
    return R
if __name__ == '__main__': run(sys.argv[1])
