#!/usr/bin/env python3
# R520 · Codex R513「绛蘅出场动画重做」定稿（苏醒 48 / 降下 96 / 掩袖笑 48 / 待机 24 帧，24 fps，按层：actor、tree_mask、canopy_light、roots_front、shadow、fx_back、fx_front）
#        → game/r520/<段>/<层><帧>.webp + game/r520_meta.js（window.R520_AP）。给 r473_bossstage.js 的现身演出用（只进测试版）。
# 每层每帧：裁到不透明外框、转 webp；尺寸表记 [x, y, w, h]（内苑地图世界坐标，按 display_size 画）；全透明 / 1×1 的帧记 0。
import os, sys, json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); OUT = os.path.join(ROOT, 'r520')
LAY = {'actor': 'a', 'tree_mask': 'm', 'canopy_light': 'c', 'roots_front': 'r', 'shadow': 's', 'fx_back': 'b', 'fx_front': 'f'}
def conv(job):
    clip, lk, i, L = job
    src = os.path.join(SRC, clip, L['png']); dw, dh = L['display_size_px']; x, y = L['world_xy_px']
    if [dw, dh] == [1, 1]: return (clip, lk, i), 0
    im = Image.open(src).convert('RGBA'); sx, sy = dw / im.width, dh / im.height; bb = im.getchannel('A').getbbox()
    if not bb: return (clip, lk, i), 0
    c = im.crop(bb); n = f'{clip}/{LAY[lk]}{i:03d}'; p = os.path.join(OUT, n + '.webp'); os.makedirs(os.path.dirname(p), exist_ok=True)
    c.save(p, 'WEBP', quality=85, method=5, alpha_quality=90)
    return (clip, lk, i), [round(x + bb[0] * sx, 1), round(y + bb[1] * sy, 1), round((bb[2] - bb[0]) * sx, 1), round((bb[3] - bb[1]) * sy, 1)]
def main():
    top = json.load(open(os.path.join(SRC, 'anim.json'), encoding='utf8')); jobs = []; clips = {}
    for c in top['clips']:
        a = json.load(open(os.path.join(SRC, c['anim']), encoding='utf8')); cid = c['id']
        clips[cid] = {'n': len(a['frames']), 'fps': a['fps'], 'loop': bool(a.get('loop')), 'foot': [f['foot_world_px'] for f in a['frames']]}
        for f in a['frames']:
            for lk, L in f['layers'].items(): jobs.append((cid, lk, f['index'], L))
    with ProcessPoolExecutor() as ex: res = dict(ex.map(conv, jobs))
    for cid, C in clips.items():
        for lk, k in LAY.items(): C[k] = [res.get((cid, lk, i), 0) for i in range(1, C['n'] + 1)]
        C['foot'] = [[round(v, 1) for v in p] for p in C['foot']]
    meta = {'order': top['play_order'], 'draw': top['draw_order'], 'stand': top['map']['standing_foot_world_px'], 'clips': clips}
    with open(os.path.join(ROOT, 'r520_meta.js'), 'w', encoding='utf8') as f:
        f.write('// R520 · Codex R513 绛蘅出场（四段、按层）的尺寸表（tools/r520_build.py 生成，别手改）。只进测试版。\n')
        f.write('window.R520_AP = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('ok', sum(1 for v in res.values() if v), 'imgs')
if __name__ == '__main__': main()
