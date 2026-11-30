#!/usr/bin/env python3
# R518 · Codex R512「花冢形态二技能加强」定稿（花葬 / 花开 / 吸梦，整屏 1280×720 back/front 两层、24 Hz）→ game/r518/fx/ + game/r518_meta.js
# 用法：python3 tools/r518_build.py <Codex交付/R512_花冢形态二技能加强/定稿>
# 跟 tools/r486_build.py 的特效部分同一套：每帧裁到不透明外框、转 webp，尺寸表记 [x,y,w,h]（全透明帧记 0）。
# 另外把 actorPlayback 里每帧的 backgroundRGB 折成「压暗程度」（1 - 三色平均，0～1），游戏里在特效底层铺一层黑来做「先压暗再发光」。
import os, sys, json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game')
OUT = os.path.join(ROOT, 'r518')
Q = dict(quality=84, method=5, alpha_quality=88)
FX = {'花葬': 'huazang', '花开': 'huakai', '吸梦': 'ximeng'}
num = lambda v: json.loads(v) if isinstance(v, str) else v

def conv(job):
    src, name = job
    im = Image.open(os.path.join(SRC, src)).convert('RGBA'); bb = im.getchannel('A').getbbox()
    if not bb: return name, 0
    c = im.crop(bb); c = c.resize((max(1, round(c.width * .7)), max(1, round(c.height * .7))), Image.LANCZOS)   # 存 0.7 倍（画的时候按原尺寸拉回去），省一半流量
    p = os.path.join(OUT, name + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True); c.save(p, 'WEBP', **Q)
    return name, [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]]

def main():
    jobs, fxm = [], {}
    for cn, key in FX.items():
        a = json.load(open(os.path.join(SRC, 'fx', cn, 'anim.json'), encoding='utf8'))
        n = int(num(a['frames'])); ap = a.get('actorPlayback') or {}; sm = ap.get('samples') or []
        dark = [round(max(0, 1 - sum(s.get('backgroundRGB', [1, 1, 1])) / 3), 3) for s in sm][:n]
        fxm[key] = {'name': cn, 'ticks': num(a['frameDurationTicks']), 'hit': int(num(a['hitFrame'])), 'pose': int(num(a.get('poseSwitchFrame', 11))),
                    'idle': int(num(a.get('idleReturnFrame', 22))), 'heal': int(num(a['healFrame'])) if a.get('healFrame') else None,
                    'cast': num(a['castSocket']), 'charge': num(a['chargeSocket']), 'party': num(a['referencePartyFeet']), 'n': n,
                    'dir': '../r518/fx/', 'pad': 3, 'dark': dark}
        for L in ('back', 'front'):
            for i in range(1, n + 1): jobs.append((f'fx/{cn}/{L}/{i}.png', f'fx/{key}/{L[0]}{i:03d}'))
    with ProcessPoolExecutor() as ex: res = dict(ex.map(conv, jobs))
    for key, m in fxm.items():
        for L in ('b', 'f'): m[L] = [res[f'fx/{key}/{L}{i:03d}'] for i in range(1, m['n'] + 1)]
    with open(os.path.join(ROOT, 'r518_meta.js'), 'w', encoding='utf8') as f:
        f.write('// R518 · Codex R512 花冢三招新特效的尺寸表（tools/r518_build.py 生成，别手改）。在 r486_meta.js 之后、r486_huazhong.js 之前载入：把 R486_META.fx 里这三招换掉。只进测试版。\n')
        f.write('window.R518_FX = ' + json.dumps(fxm, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('try { if (window.R486_META && R486_META.fx) Object.assign(R486_META.fx, window.R518_FX); } catch (e) {}\n')
    print('ok', len(res))
if __name__ == '__main__': main()
