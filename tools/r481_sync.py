#!/usr/bin/env python3
"""R481：按小云雀代理的进度文件（files.json）重写 game/r481_toweraudio.js 里的到货清单（// <<DATA … // DATA>>）。
只登记文件真的在 game/ 里的；首领 / 我方台词（r473/vo）进 bossvo，小怪喊话和音效（r481/vo、r481/sfx）进 have，配乐进 bgm / bgmin。"""
import json, os, re, sys
G = os.path.join(os.path.dirname(__file__), '..', 'game')
F = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/n4/tower_audio/files.json'
d = json.load(open(F))
bossvo, have, txt, bgm, bgmin, indef, jump = {}, [], {}, {}, {}, {}, {}
for x in d:
    p = (x.get('path') or '').replace('game/', '', 1)
    if not p or not os.path.exists(os.path.join(G, p)): continue
    k = x['key']
    if p.startswith('r473/vo/'): bossvo[k] = [x.get('who') or '', x.get('text') or '']
    elif p.startswith('r481/bgm/'):
        if '_in_' in k:
            bgmin[k] = round(float(x.get('climax') or 10), 2); w = k.split('_')[0]
            if float(x.get('climax_jump_db') or 0) > jump.get(w, -1): jump[w] = float(x.get('climax_jump_db') or 0); indef[w] = k   # 默认用爆发最猛的那版
        else: bgm[k] = round(float(x.get('dur') or 120), 1)
    else: have.append(k); txt[k] = (x.get('who') or '') + ('：' if x.get('who') else '') + (x.get('text') or x.get('prompt') or '')[:60]
D = {'bossvo': bossvo, 'have': sorted(set(have)), 'txt': txt, 'bgm': bgm, 'bgmin': bgmin, 'indef': indef}
p = os.path.join(G, 'r481_toweraudio.js'); s = open(p, encoding='utf-8').read()
s2 = re.sub(r'(// <<DATA\n).*?(\n\s*// DATA>>)', lambda m: m.group(1) + '  const D = ' + json.dumps(D, ensure_ascii=False) + ';' + m.group(2), s, flags=re.S)
assert s2 != s or 'const D = ' + json.dumps(D, ensure_ascii=False) in s
open(p, 'w', encoding='utf-8').write(s2)
print('bossvo', len(bossvo), 'have', len(have), 'bgm', len(bgm), 'bgmin', len(bgmin))
