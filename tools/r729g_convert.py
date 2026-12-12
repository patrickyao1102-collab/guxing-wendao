# R729 鬼兵六类（Codex 定稿_鬼兵 两包）→ game/r695/g/：本体按 alpha 裁框存 webp（记每帧裁框），光层整张存 webp（黑底加色），
# 两种播放表统一成 meta.json（r695_ywsol.js 的 GH 渲染读）。用法：python3 -I r729g_convert.py <含两包的目录> <game 目录>
import sys, os, json, re
from PIL import Image
SRC, GAME = sys.argv[1], sys.argv[2]
ZU = os.path.join(SRC, '阴卒阴骑校尉/定稿_鬼兵/'); MP = os.path.join(SRC, '冥判巫祝锁魂使/定稿_鬼兵/')
OUT = os.path.join(GAME, 'r695/g/')
META = {'fps': 24, 'roles': {}}
def r2(v): return [round(v[0], 2), round(v[1], 2)]
def save_body(src_pat, n, out_dir):
    os.makedirs(out_dir, exist_ok=True); boxes = []
    for i in range(1, n + 1):
        im = Image.open(src_pat % i).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
        if not bb: boxes.append(None); continue
        im.crop(bb).save(os.path.join(out_dir, '%03d.webp' % i), quality=88, method=5); boxes.append([bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]])
    return boxes
def save_light(src_pat, n, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for i in range(1, n + 1):
        p = src_pat % i
        if not os.path.exists(p): continue
        Image.open(p).convert('RGB').save(os.path.join(out_dir, '%03d.webp' % i), quality=82, method=5)
def pat(base, p): return os.path.join(base, p.replace('%03d', '%03d'))

# ---------------- 阴卒 / 阴骑 / 校尉 ----------------
Z = json.load(open(ZU + '播放.json')); EM = Z['engineMapping']['r695GameplayEventFrames']; ENT = Z['entry']
for t, R in Z['roles'].items():
    G = {'name': R['name'], 's': {v: round(R['placement'][v]['uniformScale'], 4) for v in ('n', 'e')}, 'A': {}, 'C': {}}
    od = OUT + t + '/'
    def asset(key, p, n, src, disp, anc=None):
        save_light(ZU + p, n, od + key); G['A'][key] = {'n': n, 'src': src, 'sz': disp}
        if anc is not None: G['A'][key]['anc'] = anc
    # 光层
    for k, f in R['fx'].items():
        anc = f['anchor']; src = f['source']
        af = [[round(a[0] / src[0], 4), round(a[1] / src[1], 4)] for a in anc] if isinstance(anc[0], list) else [round(anc[0] / src[0], 4), round(anc[1] / src[1], 4)]
        if 'rear' in f and 'front' in f:
            asset(k + '_r', f['rear'], f['frames'], src, f['display'], af); asset(k + '_f', f['front'], f['frames'], src, f['display'], af)
        else: asset(k, f['pattern'], f['frames'], src, f['display'], af)
        if f.get('presentationRevision', {}).get('opacityByFrame') and k in G['A']: G['A'][k]['op'] = f['presentationRevision']['opacityByFrame']
    # 入场三层（共用 R728）
    for L in ENT['layers']:
        key = {'施令玺光': 'seal', '入场_1': 'entry1', '入场_2': 'entry2'}[L['path']]
        if key not in G['A']: asset(key, L['pattern'], L['n'], L['source'], L['display'], [round(L['anchor'][0] / L['source'][0], 4), round(L['anchor'][1] / L['source'][1], 4)])
    def track(c):
        T = []; last = [0, -120]
        for q in c['track']:
            if q.get('weapon'): last = q['weapon']
            d = {'tip': r2(last)}
            if q.get('chest'): d['ch'] = r2(q['chest'])
            elif q.get('head'): d['ch'] = [round(q['head'][0], 2), round(q['head'][1] * .6, 2)]
            if q.get('crest'): d['cr'] = r2(q['crest'])
            if q.get('hoof'): d['hf'] = r2(q['hoof'])
            T.append(d)
        return T
    for ck, c in R['clips'].items():
        n = c['frames']; boxes = save_body(ZU + c['pattern'], n, od + 'b_' + ck)
        C = {'n': n, 'body': {'d': 'b_' + ck, 'n': n, 'anc': c['anchor'], 'box': boxes, 'tr': track(c)}, 'L': [], 'title': c['name']}
        for a in R['appearance'].get(ck, []):
            A = G['A'][a['key']]; L = {'a': a['key'], 's': a.get('start', 1), 'n': A['n'], 'm': 'pt', 'b': 'feet', 'z': 'o' if a.get('side') == 'front' else 'u', 'sc': bool(a.get('scaleWithRole')), 'loop': bool(a.get('loop'))}
            if a.get('offset'): L['off'] = a['offset']
            C['L'].append(L)
        if ck == 'idle' and not any(L['loop'] for L in C['L']):
            for L in C['L']: L['loop'] = True
        tm = R['timing'].get(ck, {})
        def shot(sh, b):
            out = [{'a': sh['flight'], 's': sh['launch'], 'arr': sh['frame'], 'n': G['A'][sh['flight']]['n'], 'm': 'fly', 'from': 'tip', 'b': b, 'z': 'f', 'rot': 1}]
            imp = sh.get('impact')
            if imp:
                if imp + '_r' in G['A']:
                    out.append({'a': imp + '_r', 's': sh['impactStart'], 'n': G['A'][imp + '_r']['n'], 'm': 'pt', 'b': b, 'z': 'ut'})
                    out.append({'a': imp + '_f', 's': sh['impactStart'], 'n': G['A'][imp + '_f']['n'], 'm': 'pt', 'b': b, 'z': 'f'})
                else: out.append({'a': imp, 's': sh['impactStart'], 'n': G['A'][imp]['n'], 'm': 'pt', 'b': b, 'z': 'f'})
            return out
        for sh in tm.get('shots', []): C['L'] += shot(sh, 'tgt')
        if 'charge' in tm:
            ch = tm['charge']; C['L'].append({'a': ch['trail'], 's': ch['trackStart'], 'n': G['A'][ch['trail']]['n'], 'm': 'pt', 'b': 'hoof', 'z': 'u', 'rot': 'tgtF'})
            g = ch['impact']; C['L'].append({'a': g + '_r', 's': ch['impactStart'], 'n': G['A'][g + '_r']['n'], 'm': 'pt', 'b': 'tgtF', 'off': ch['landOffset'], 'z': 'ut'})
            C['L'].append({'a': g + '_f', 's': ch['impactStart'], 'n': G['A'][g + '_f']['n'], 'm': 'pt', 'b': 'tgtF', 'off': ch['landOffset'], 'z': 'f'})
            lf = ch['lanceFlight']; C['L'] += shot(dict(lf, impact=None), 'tgt')
        if 'crest' in tm:
            C['L'].append({'a': tm['crest'], 's': 1, 'n': G['A'][tm['crest']]['n'], 'm': 'pt', 'b': 'feet', 'z': 'o', 'sc': True})
            if tm.get('crestHalo'): C['L'].insert(0, {'a': tm['crestHalo'], 's': 1, 'n': G['A'][tm['crestHalo']]['n'], 'm': 'pt', 'b': 'crest', 'z': 'o', 'sc': True})
            for br in tm['branches']: C['L'] += shot(br, 'ally%d' % br['targetSlot'])
        for fx in tm.get('fx', []):
            C['L'].append({'a': fx['key'], 's': fx['start'], 'n': G['A'][fx['key']]['n'], 'm': 'pt', 'b': 'chest' if fx['bind'] == 'upperBody' else 'feet', 'z': 'f'})
        C['ev'] = (EM[t].get('attack') if ck == 'attack' else EM[t].get('extra') if ck == 'skill' else c.get('events')) or []
        G['C'][ck] = C
    # 升起：待机第 1 帧 + r695 升起根运动（按 n / e），第 4 帧起显形、地面以下裁掉；点卯三层
    rs = ENT['r695Rise']; I = G['C']['idle']['body']
    G['C']['rise'] = {'n': max(ENT['n'], rs['e'][t]['n']), 'title': '点卯上殿', 'ev': [], 'gc': 1, 'bs': ENT['bodyStartFrame'],
        'body': dict(I, n=1, rise={v: rs[v][t]['root'] for v in ('n', 'e')}),
        'L': [{'a': 'seal', 's': 1, 'n': 16, 'm': 'pt', 'b': 'seal', 'z': 'f'}, {'a': 'entry1', 's': 1, 'n': 16, 'm': 'pt', 'b': 'feet', 'z': 'u'}, {'a': 'entry2', 's': 17, 'n': 16, 'm': 'pt', 'b': 'feet', 'z': 'f'}] + [dict(L, loop=True) for L in G['C']['idle']['L'] if L['z'] in ('u', 'o') and not L['a'].startswith('idle_glow')]}
    META['roles'][t] = G; print(t, {k: v['n'] for k, v in G['C'].items()})

# ---------------- 冥判 / 巫祝 / 锁魂使 ----------------
M = json.load(open(MP + '播放.json'))
BIND = {'summonFeet': 'feet', 'chest': 'chest', 'emperorSeal': 'seal', 'targetChest': 'tgt', 'partyChest1': 'p1', 'partyChest2': 'p2', 'partyChest3': 'p3', 'allyFeet': 'allyF', 'allyChest': 'ally'}
Z2 = {'underUnit': 'u', 'effects': 'f', 'underTarget': 'ut', 'underAlly': 'ut'}
CK = {'rise': 'rise', 'idle': 'idle', 'attack': 'attack', 'skill': 'skill', 'hurt': 'hit', 'death': 'death'}
for t, R in M['roles'].items():
    G = {'name': R['name'], 's': {'n': 1, 'e': 1}, 'A': {}, 'C': {}}; od = OUT + t + '/'
    for k, a in R['light'].items():
        save_light(MP + a['pattern'], a['n'], od + k); G['A'][k] = {'n': a['n'], 'src': a['size'], 'sz': a['size']}
        if a.get('routeSource'): G['A'][k]['rs'] = a['routeSource']; G['A'][k]['ra'] = a['routeAim']
    for ck0, c in R['clips'].items():
        ck = CK[ck0]; b = c['body']; boxes = save_body(MP + b['pattern'], b['n'], od + 'b_' + ck); ax, ay = b['anchor']
        tr = []; lt = [ax, ay - 120]; lc = [ax, ay - 150]
        for q in b['track']:
            lt = q.get('weaponTip') or lt; lc = q.get('chest') or lc
            tr.append({'tip': [round(lt[0] - ax, 2), round(lt[1] - ay, 2)], 'ch': [round(lc[0] - ax, 2), round(lc[1] - ay, 2)]})
        C = {'n': c['frameCount'], 'title': c['title'], 'body': {'d': 'b_' + ck, 'n': b['n'], 'anc': b['anchor'], 'box': boxes, 'tr': tr, 'static': b.get('playMode') == 'static'}, 'L': []}
        if c.get('bodyStartFrame'): C['bs'] = c['bodyStartFrame']
        ev = [e['frame'] for e in c.get('events', []) if e['kind'] in ('damage', 'shieldApplied', 'chainBurst')]
        C['ev'] = ev or c.get('hitFrames', [])
        for L in c.get('layers', []):
            A = G['A'][L['asset']]; o = {'a': L['asset'], 's': L['startFrame'], 'n': L['n'], 'z': Z2[L['z']], 'loop': bool(L.get('loop'))}
            if L.get('gain', 1) != 1: o['g'] = L['gain']
            if L['mode'] == 'point':
                o['m'] = 'pt'; o['b'] = BIND[L['bind']]
                an = L['anchor']; o['anc'] = an if L['anchorSpace'] == 'fraction' else [round(an[0] / A['src'][0], 4), round(an[1] / A['src'][1], 4)]
                if L.get('displaySize'): o['sz'] = L['displaySize']
                if L.get('offset') and L['offset'] != [0, 0]: o['off'] = L['offset']
            elif L['mode'] == 'bolt':
                o.update({'m': 'fly', 'from': 'tip', 'b': BIND[L['bindTo']], 'anc': L['anchor'], 'sz': L['displaySize'], 'arr': L['startFrame'] + L['reachAfter'], 'lift': L.get('lift', 0), 'rot': 1})
            elif L['mode'] == 'mappedRaster':
                o.update({'m': 'ray', 'from': 'tip', 'b': BIND[L['bindTo']], 'th': L['thickness'], 'ls': L.get('lastSocketFrame')})
                if L.get('endOffset') and L['endOffset'] != [0, 0]: o['eo'] = L['endOffset']
                if L.get('endFrame'): o['ef'] = L['endFrame']
            C['L'].append(o)
        G['C'][ck] = C
    G['C']['rise']['gc'] = 0
    META['roles'][t] = G; print(t, {k: v['n'] for k, v in G['C'].items()})
json.dump(META, open(OUT + 'meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
