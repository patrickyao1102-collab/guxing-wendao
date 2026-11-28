#!/usr/bin/env python3
# R486 · 绛蘅（万妖塔一层首领）Codex R472 第四轮「花冢本体与血仆转场」定稿 → game/r486/ + game/r486_meta.js（给 game/r486_huazhong.js 用）。
# 用法：python3 tools/r486_build.py <Codex交付/R472_绛蘅战斗建模重画/第四轮_花冢本体与血仆转场/定稿>
# 素材说明见定稿目录里的「时间轴说明.md」：人物 1600×1200 透明画布、脚点 (760,1080)；花中人 previewScale 0.38（浮空），花冢 0.9（根盘落地）；
#   战场坐标 1280×720，预览里她的脚点 (335,615)。五招特效是整屏 1280×720 的 back / front 两层（各 24 张），时基 24 Hz，每帧拍数见 frameDurationTicks。
# 这里做的事：
#   ① 每张图裁到不透明的外框（透明底），按「屏幕上会画多大」缩一下（手机 DPR 2 也够清楚），转 webp（质量 90）；
#   ② 尺寸表：每张图的原画布大小、裁出来的那块在原画布里的位置、缩放 s（webp 像素 = 原画像素 × s）；
#   ③ 五招：每帧的拍数、命中帧、换姿帧、回站姿帧（吸梦还有回血帧）；
#   ④ 一转二过场 / 消散：timeline.json 压成紧凑数组（每秒 12 个采样，每个采样是一串从后往前叠画的分件）。
# 高分辨率定稿目录不用（游戏里用不上 3200×2400）。
import os, sys, json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
OUT = os.path.join(ROOT, 'r486')
META_JS = os.path.join(ROOT, 'r486_meta.js')
Q = dict(quality=90, method=5, alpha_quality=90)

# 文件 → (输出名, 缩放)。缩放按屏幕上画的大小定：花中人画 0.38 → 存 0.5；花冢画 0.9 → 存 1；血仆画 ≤0.21 → 存 0.3；爬出 / 丝线 / 碎灰画得更小。
IMGS = {
    'f1/定稿站姿.png': ('f1/idle', .5), 'f1/入梦.png': ('f1/rumeng', .5), 'f1/花开.png': ('f1/huakai', .5),
    'f2/定稿全貌.png': ('f2/idle', 1), 'f2/起手蓄力.png': ('f2/charge', 1), 'f2/花刃.png': ('f2/huaren', 1), 'f2/入梦.png': ('f2/rumeng', 1),
    'f2/花开.png': ('f2/huakai', 1), 'f2/吸梦.png': ('f2/ximeng', 1), 'f2/花葬.png': ('f2/huazang', 1), 'f2/发怒.png': ('f2/anger', 1), 'f2/消散.png': ('f2/defeat', 1),
    '血仆/甲_战斗站姿.png': ('pup/a', .3), '血仆/甲_被吸干化灰.png': ('pup/a_ash', .3), '血仆/乙_战斗站姿.png': ('pup/b', .3), '血仆/乙_被吸干化灰.png': ('pup/b_ash', .3),
    '过场/分件/放出血仆.png': ('cut/release', .5), '过场/分件/吸精气.png': ('cut/absorb', .5),
    '过场/分件/花苞破土.png': ('cut/bud', 1), '过场/分件/盛放.png': ('cut/open', 1), '过场/分件/花心睁眼.png': ('cut/awaken', 1),
    '过场/分件/甲_爬出.png': ('cut/crawl_a', .2), '过场/分件/乙_爬出.png': ('cut/crawl_b', .22),
    '过场/分件/牵偶梦丝.png': ('cut/dreamline', .3), '过场/分件/回吸红丝.png': ('cut/bloodline', .3),
    '消散/分件/刃瓣碎灰.png': ('diss/petalash', .2), '消散/分件/根梢炭屑.png': ('diss/rootash', .2), '消散/分件/细灰.png': ('diss/cinders', .2),
}
FX = {'花刃': 'huaren', '入梦': 'rumeng', '花开': 'huakai', '吸梦': 'ximeng', '花葬': 'huazang'}

def conv(job):
    src, name, s = job
    im = Image.open(os.path.join(SRC, src)).convert('RGBA'); W, H = im.size
    bb = im.getchannel('A').getbbox()
    if not bb: return name, [W, H, 0, 0, 0, 0, s]
    x0, y0, x1, y1 = bb; c = im.crop(bb)
    if s != 1: c = c.resize((max(1, round((x1 - x0) * s)), max(1, round((y1 - y0) * s))), Image.LANCZOS)
    p = os.path.join(OUT, name + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True); c.save(p, 'WEBP', **Q)
    return name, [W, H, x0, y0, x1 - x0, y1 - y0, s]   # 原画布宽高、裁出来那块在原画布里的 x, y, w, h、缩放

def main():
    jobs = [(k, v[0], v[1]) for k, v in IMGS.items()]
    fxm = {}
    for cn, key in FX.items():
        a = json.load(open(os.path.join(SRC, 'fx', cn, 'anim.json'), encoding='utf8'))
        fxm[key] = {'name': cn, 'ticks': a['frameDurationTicks'], 'hit': a['hitFrame'], 'pose': a.get('poseSwitchFrame', 11), 'idle': a.get('idleReturnFrame', 22),
                    'heal': a.get('healFrame'), 'cast': a['castSocket'], 'charge': a['chargeSocket'], 'party': a['referencePartyFeet'], 'n': a['frames']}
        for L in ('back', 'front'):
            for i in range(1, a['frames'] + 1): jobs.append((f'fx/{cn}/{L}/{i}.png', f'fx/{key}/{L[0]}{i:02d}', 1))
    with ProcessPoolExecutor() as ex: res = dict(ex.map(conv, jobs))
    img = {k: v for k, v in res.items() if not k.startswith('fx/')}
    for key, m in fxm.items():
        for L in ('b', 'f'):
            # 每帧：[x, y, w, h]（整屏 1280×720 里那一块），全透明的帧记 0
            m[L] = [(lambda r: r[2:6] if r[4] else 0)(res[f'fx/{key}/{L}{i:02d}']) for i in range(1, m['n'] + 1)]
    # 时间轴：分件名 → 图名；每个采样里每一件：[件号, at.x, at.y, width, anchor.u, anchor.v, opacity, angle]，丝线：[件号, from.x, from.y, to.x, to.y, opacity]
    def tl(path):
        t = json.load(open(os.path.join(SRC, path), encoding='utf8'))
        cat = t['assetCatalog']; names = sorted(cat)
        inv = {v: k for k, v in IMGS.items()}
        assets = []
        for n in names:
            f = cat[n]['file']; o = {'id': n, 'img': IMGS[f][0]}
            if 'endpointsUV' in cat[n]: o['uv'] = cat[n]['endpointsUV']
            assets.append(o)
        r = lambda v: round(v, 2)
        S = []
        for smp in t['samples']:
            row = []
            for e in smp:
                i = names.index(e['asset'])
                if 'from' in e: row.append([i, r(e['from'][0]), r(e['from'][1]), r(e['to'][0]), r(e['to'][1]), r(e.get('opacity', 1))])
                else: row.append([i, r(e['at'][0]), r(e['at'][1]), r(e['width']), r(e['anchor'][0]), r(e['anchor'][1]), r(e.get('opacity', 1)), r(e.get('angle') or 0)])
            S.append(row)
        o = {'rate': t['sampleRate'], 'dur': t['durationSeconds'], 'assets': assets, 's': S}
        if 'puppets' in t: o['puppets'] = t['puppets']
        return o
    A = json.load(open(os.path.join(SRC, 'anim.json'), encoding='utf8'))
    meta = {'canvas': A['canvas'], 'anchor': A['anchor'], 'scale': {'f1': A['forms']['f1']['previewScale'], 'f2': A['forms']['f2']['previewScale']},
            'foot': [335, 615], 'img': img, 'fx': fxm, 'turn': tl('过场/timeline.json'), 'diss': tl('消散/timeline.json')}
    with open(META_JS, 'w', encoding='utf8') as f:
        f.write('// R486 · 绛蘅「花中人 / 花冢」定稿、五招特效、一转二过场、消散的尺寸表和时间轴（tools/r486_build.py 生成，别手改）\n')
        f.write('window.R486_META = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('ok', len(res), 'files')

if __name__ == '__main__': main()
