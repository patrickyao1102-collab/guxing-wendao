// ================= R1840 · 第三层「焚羽丹炉」四位神使的两场战斗（只进测试版）=================
// sl = 司露使＋监炉使（水火），tz = 司天使＋镇地使（乾坤）。画：Codex R1830～R1833；背景 R1837；音效 R1838。
// 交付画面 1920×1080，除以 1.5 就是游戏坐标；待机、受击、散掉画在各自的层次里，出招的光和实物画在人后 / 人前两层。
// 每格一张 webp，首尾相接放在 .pk 里：待机两秒内全解好留着，别的边放边解、放过就扔；没解出来就停在当前格。
(function () {
  'use strict';
  if (window.R1840B || typeof drawUnit !== 'function' || !window.R370_H || typeof makeEnemy !== 'function') return;
  const D = 'r1840/bt/', V = '?v=3', FPS = 24, Q = 1 / 1.5, H0 = window.R370_H, NOW = () => performance.now() / 1e3;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
  const BT = () => (typeof battle !== 'undefined' && battle) || null, IN = () => { const b = BT(); return b && b._r1840 ? b : null; };

  // ---------- 四个人 ----------
  // back / front：出招时画在所有人后面 / 前面的层；near：待机、受击、散掉时自己身上的层次；bob：待机上下浮动的方向
  const WHO = {
    sl: { nm: '司露使', at: [180, 500], wx: 'shui', h: 372, back: ['r', 'p'], front: ['o', 'f'], near: ['p', 'm', 'o', 'f'], col: '#bfefff',
      hp: 1.7, atk: 1.15, def: 1.05, spd: 34, seq: ['atk', 's1', 'atk', 's2'] },
    jl: { nm: '监炉使', at: [410, 655], wx: 'huo', h: 345, back: ['p', 'r'], front: ['o', 'f'], near: ['p', 'm', 'o', 'f'], col: '#ffcf8a',
      hp: 1.9, atk: 1.2, def: 1.15, spd: 29, seq: ['s1', 'atk', 's2', 'atk'] },
    st: { nm: '司天使', at: [180, 500], wx: 'jin', h: 385, back: ['o', 'p'], front: ['f'], near: ['o', 'p', 'm', 'f'], col: '#ffe9a8',
      hp: 2.35, atk: 1.2, def: 1.15, spd: 34, seq: ['s1', 's2', 'atk', 's3', 'atk'] },
    zd: { nm: '镇地使', at: [410, 655], wx: 'tu', h: 372, back: ['r', 'p'], front: ['o', 'f'], near: ['p', 'm', 'o', 'f'], col: '#f0d08a',
      hp: 2.7, atk: 1.17, def: 1.35, spd: 29, seq: ['atk', 's1', 'atk', 's2'] } };
  const PAIR = { sl: ['jl', 'sl'], tz: ['zd', 'st'] };   // 前排在前
  // 招：hit 命中格（从 1 数）；w 每下占几成；one 单体；xa/xb：单体时，画面从 xa 往左不动、从 xb 往右跟着目标走，中间拉过去
  const ACT = {
    sl: { atk: { t: '弹露', n: 36, hit: [23], one: 1, k: 1, xa: 345, xb: 790, dimT: [[1, 1], [8, .6], [15, .55], [23, .45], [26, .45], [36, 1]] },
      s1: { t: '银翎引泉', n: 96, hit: [60], one: 1, cine: 1, k: 1.55, xa: 345, xb: 770, dimT: [[1, 1], [16, .6], [40, .55], [55, .51], [60, .45], [71, .45], [96, 1]], lift: [[28, 0], [32, 4], [39, 26], [48, 68], [54, 87], [61, 92], [65, 79], [71, 37], [76, 5], [78, 0]] },
      s2: { t: '玉壶坠月', n: 156, hit: [71, 86, 101], w: [.2, .3, .5], k: 1.25, xa: 345, xb: 800, oBack: 1, sky: [14, 18], dimT: [[1, 1], [21, .45], [53, .37], [59, .32], [71, .28], [86, .23], [101, .18], [119, .18], [138, .45], [156, 1]] } },
    jl: { atk: { t: '点灯', n: 36, hit: [24], one: 1, k: 1, xa: 555, xb: 830, dimT: [[1, 1], [7, .6], [10, .6], [15, .45], [26, .45], [30, .6], [36, 1]] },
      s1: { t: '添柴', n: 96, hit: [40, 56, 72], w: [.2, .3, .5], one: 1, cine: 1, k: 1.6, xa: 540, xb: 800, dimT: [[1, 1], [16, .6], [34, .52], [39, .45], [44, .5], [54, .45], [61, .49], [70, .45], [79, .45], [87, .6], [96, 1]] },
      s2: { t: '开炉铸日', n: 156, hit: [67, 87, 108], w: [.15, .3, .55], k: 1.3, xa: 690, xb: 860, oBack: 1, sky: [14, 18], dimT: [[1, 1], [14, .6], [22, .45], [43, .33], [52, .26], [58, .18], [72, .25], [80, .18], [94, .22], [99, .18], [117, .18], [127, .3], [138, .45], [147, .65], [156, 1]] } },
    st: { atk: { t: '量天一尺', n: 36, hit: [21], one: 1, k: 1, xa: 435, xb: 800, dimT: [[1, 1], [5, .72], [8, .6], [11, .55], [18, .53], [20, .45], [23, .45], [30, .69], [36, 1]] },
      s1: { t: '日晷正午', n: 96, hit: [66], one: 1, cine: 1, dyMax: 8, k: 1.55, xa: 430, xb: 790, dimT: [[1, 1], [16, .73], [27, .6], [57, .56], [61, .45], [69, .45], [80, .56], [96, 1]] },
      s2: { t: '千羽金翎', n: 96, hit: [40, 55, 70], w: [.2, .3, .5], k: .85, xa: 420, xb: 780, sky: [14, 17, .68], dimT: [[1, 1], [14, .73], [27, .6], [38, .56], [41, .54], [52, .52], [56, .5], [65, .48], [69, .45], [74, .45], [84, .68], [96, 1]] },
      s3: { t: '天落', n: 156, hit: [73, 93, 114], w: [.15, .3, .55], k: 1.25, xa: 0, xb: 0, sky: [14, 17, .96], dimT: [[1, 1], [14, .58], [22, .45], [50, .43], [54, .33], [58, .26], [64, .36], [74, .32], [80, .35], [94, .25], [99, .3], [108, .22], [113, .18], [118, .18], [130, .36], [138, .45], [148, .73], [156, 1]] } },
    zd: { atk: { t: '印落', n: 36, hit: [21], one: 1, k: 1, xa: 560, xb: 800, dimT: [[1, 1], [6, .6], [12, .49], [20, .45], [25, .45], [30, .63], [36, 1]] },
      s1: { t: '黄沙埋岳', n: 96, hit: [62, 73], w: [.4, .6], one: 1, cine: 1, k: 1.55, xa: 545, xb: 800, dimT: [[1, 1], [10, .6], [17, .59], [31, .52], [56, .45], [73, .45], [82, .59], [96, 1]] },
      s2: { t: '地起', n: 156, hit: [70, 87, 112], w: [.15, .3, .55], k: 1.2, xa: 560, xb: 780, oBack: 1, sky: [14, 18], dimT: [[1, 1], [14, .6], [22, .45], [51, .32], [59, .3], [70, .27], [87, .22], [104, .2], [111, .18], [120, .18], [138, .46], [149, .72], [156, 1]] } } };
  const HE = { sl: { a: ['jl', 's2', 0], b: ['sl', 's2', 16], k: .85 }, tz: { a: ['zd', 's2', 0], b: ['st', 's3', 6], k: .8 } };   // 合招：两个人前后脚，每人这么多成
  const DIMJ = [[29, 1, 1], [36, .963, .971], [48, .88, .906], [49, .88, .906], [50, .831, .868], [51, .715, .777], [52, .575, .669], [53, .459, .578], [54, .41, .54], [62, .41, .54], [64, .451, .572], [66, .551, .65], [68, .677, .748], [70, .799, .843], [72, .886, .911], [75, .924, .941], [80, .975, .981], [85, 1, 1]];   // 开炉铸日：全场压暗（格、场景、人物）
  const SINK = [0, 0, 1.7, 5.6, 10.4, 14.3, 16, 16, 16, 16, 16, 16, 16, 15.8, 15.1, 14.1, 12.8, 11.3, 9.7, 8, 6.3, 4.7, 3.2, 1.9, .9, .2, 0];   // 地起：第 21 格起地面往下沉（游戏像素）
  const lerpT = (T, f, c) => { if (f <= T[0][0]) return T[0][c]; if (f >= T[T.length - 1][0]) return T[T.length - 1][c]; for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[c] + (b[c] - a[c]) * (f - a[0]) / (b[0] - a[0]); } return 1; };
  const sinkAt = f => SINK[cl(Math.round(f) - 21, 0, SINK.length - 1)] || 0;

  // ---------- 台词、音效 ----------
  const VO = { sl: [['露水未干，不许过。', 2.4], ['冷一点，就不动了。', 2.3], ['水来！', 1.15], ['露……尽了……', 2.4]], jl: [['炉火不可断。缺柴。', 3.2], ['拿你添。', 1.7], ['火来！', 1.15], ['火……灭了？', 1.9]],
    st: [['天在上，低头。', 2.5], ['量一量，你有几斤几两。', 3.3], ['天落！', 1.3], ['天……塌了……', 2.4]], zd: [['脚下这块地，是我的。', 3.3], ['站不稳，就别站了。', 3], ['地起！', 1.2], ['地……归你了……', 2.2]] };
  const mute = () => { try { return typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode); } catch (e) { return false; } };
  const AU = {};
  function audio(src, vol) { if (mute()) return; try { let a = AU[src]; if (!a) { a = AU[src] = new Audio(src + V); a.preload = 'auto'; } a.currentTime = 0; a.volume = vol; const p = a.play(); if (p && p.catch) p.catch(() => {}); return a; } catch (e) {} }
  let sayTo = 0;
  function speak(w, i, force) { const L = VO[w][i - 1]; if (!L || (!force && NOW() < sayTo)) return 0; sayTo = NOW() + L[1];
    try { const s = R657.SUB; s.who = WHO[w].nm; s.text = L[0]; s.t0 = NOW(); s.dur = Math.max(1.7, L[1] + .4); } catch (e) {}
    try { if (localStorage.getItem('r227_vo_off') !== '1') audio('r1840/vo/' + w + '_' + i + '.mp3', .98); } catch (e) {} return L[1]; }
  const sfx = (w, a, v) => audio(D + 'snd/' + w + '_' + a + '.mp3', v || .8);

  // ---------- 图：.pk 里按格取 ----------
  let IDX = null, IDXP = null; const PK = {}, FR = new Map(), LAST = {}, LOW = {}, BGI = {}; let dec = 0, GEN = 0;
  const idx = () => IDXP || (IDXP = fetch(D + 'idx.json' + V).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { IDX = j; }).catch(e => { IDXP = null; throw e; }));
  function pk(f) { let o = PK[f]; if (o) return o; o = PK[f] = { b: null }; let n = 0;
    const go = () => fetch(D + f + '.pk' + V).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => { if (PK[f] === o) o.b = b; }).catch(e => { if (++n < 4) return new Promise(r => setTimeout(r, 600 * n)).then(go); delete PK[f]; throw e; }); o.p = go(); o.p.catch(() => {}); return o; }
  const clipOf = (w, a, l) => { const c = IDX && IDX.who[w]; return c && c[a + '/' + l]; };
  function want(key, f, from, to) { let q = FR.get(key); if (q) return q.p; const o = PK[f]; if (!o || !o.b || to <= from) return null; q = { bm: null }; FR.set(key, q); dec++; const g = GEN;
    q.p = createImageBitmap(o.b.slice(from, to, 'image/webp')).then(m => { dec--; if (g !== GEN || FR.get(key) !== q) m.close(); else q.bm = m; }, () => { dec--; if (FR.get(key) === q) FR.delete(key); }); return q.p; }
  const need = (w, a, l, i) => { const c = clipOf(w, a, l); return c && c.b[i] ? want(w + a + l + i, w, c.at + c.o[i], c.at + c.o[i + 1]) : null; };
  const shut = k => { const q = FR.get(k); if (q) { FR.delete(k); if (q.bm) q.bm.close(); } };
  const AHEAD = 9;
  // 两个人一起出招时各少备几格；天幕只铺一张，另一个人的不解（手机内存）
  const skyOf = () => { const K = CAST.filter(c => clipOf(c.w, c.a, 'k')); return K[K.length - 1]; };
  const ahead = (w, a, i) => { const two = CAST.length > 1, K = two && skyOf(), N = two ? 4 : 6; for (const l of 'kmropf') { if (l === 'k' && K && K.w !== w) continue; const c = clipOf(w, a, l); if (c) for (let j = i; j < Math.min(c.n, i + (l === 'm' ? AHEAD : N)); j++) need(w, a, l, j); } };
  // 取这一格；没解好就用同一层刚才那格（位置也用那格的）；过去的格马上扔，解得慢的手机也不会越积越多
  function cell(w, a, l, i) { const c = clipOf(w, a, l); if (!c) return null; i = cl(i, 0, c.n - 1); const id = w + a + l, keep = a === 'idle'; if (!c.b[i]) return null;
    let L = LAST[id]; const q = FR.get(id + i); if (q && q.bm) { if (!keep && L && L.i !== i) shut(id + L.i); L = LAST[id] = { i, bm: q.bm, b: c.b[i] }; } else need(w, a, l, i);
    if (!keep) { for (let j = LOW[id] || 0; j < i; j++) if (!L || j !== L.i) shut(id + j); LOW[id] = Math.max(LOW[id] || 0, i); }
    return L && FR.get(id + L.i) && FR.get(id + L.i).bm === L.bm ? L : null; }
  function wipe(w, a) { if (a === 'idle') return; const p = w + a; for (const l of 'kmropf') { const c = clipOf(w, a, l); if (c) for (let i = 0; i < c.n; i++) shut(p + l + i); delete LAST[p + l]; delete LOW[p + l]; } }
  function dropAll() { GEN++; for (const k of [...FR.keys()]) shut(k); for (const k in LAST) delete LAST[k]; for (const k in LOW) delete LOW[k]; for (const k in PK) delete PK[k]; for (const k in BGI) { BGI[k].im.onload = BGI[k].im.onerror = null; BGI[k].im.src = ''; delete BGI[k]; } for (const k in AU) { try { AU[k].pause(); AU[k].removeAttribute('src'); } catch (e) {} delete AU[k]; } if (BC) { BC.width = BC.height = 1; BC = null; } CAST.length = 0; }
  try { R846Memory.onBattleEnd(() => setTimeout(() => { if (!BT() && !FIGHT && !READY.sl && !READY.tz) dropAll(); }, 500)); } catch (e) {}
  const bytes = () => { let s = 0; for (const q of FR.values()) if (q.bm) s += q.bm.width * q.bm.height * 4; return s; };

  // ---------- 提前下 ----------
  const READY = {}; let FIGHT = 0;
  function warm(kind) { if (READY[kind]) return READY[kind]; const ws = PAIR[kind];
    const p = READY[kind] = idx().then(() => { const im = BGI[kind] || (BGI[kind] = { im: new Image() }); if (!im.p) im.p = new Promise((ok, no) => { im.im.onload = () => { im.ok = 1; ok(); }; im.im.onerror = () => { if (BGI[kind] === im) delete BGI[kind]; no(Error('背景')); }; im.im.src = D + 'bg_' + kind + '.webp' + V; try { IMG_GUARD.bump(im.im); } catch (e) {} });
      return Promise.all([im.p, pk('bg_' + kind).p, ...ws.map(w => pk(w).p)]); }); p.catch(() => {}).then(() => { READY[kind] = null; }); return p; }
  async function idleAll(kind) { const L = []; for (const w of PAIR[kind]) for (const l of 'mopf') { const c = clipOf(w, 'idle', l); if (c) for (let i = 0; i < c.n; i++) { const p = need(w, 'idle', l, i); if (p) L.push(p); } } await Promise.all(L); PAIR[kind].forEach(prime); }

  // ---------- 背景：底图＋几层会动的，合在一张小画布上，每 1/24 秒换一次 ----------
  let BC = null, BK = -1;
  function scene(kind) { const G = BGI[kind], L = IDX && IDX.bg[kind], t = Math.floor(NOW() * FPS); if (!G || !G.ok || !L) return null;
    if (!BC) { BC = document.createElement('canvas'); BC.width = 1280; BC.height = 720; BK = -1; }
    // 解得慢时少往前要几格；过去的格不管解没解好都扔，只留正在用的那格（不然整圈都留在内存里）
    const i = t % 96, ah = dec > 30 ? 3 : 7; if (BK !== t) for (let k = 0; k < L.length; k++) { const id = 'bg' + kind + k + '_'; for (let j = 0; j < ah; j++) { const f = (i + j) % 96; want(id + f, 'bg_' + kind, L[k].o[f], L[k].o[f + 1]); } }
    if (BK === t) return BC; BK = t; const g = BC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(G.im, 0, 0, 1280, 720);
    for (let k = 0; k < L.length; k++) { const q = L[k], id = 'bg' + kind + k + '_', c = FR.get(id + i), b = q.b; if (c && c.bm) q.last = i; for (let j = 7; j < 96; j++) { const f = (i + j) % 96; if (f !== q.last) shut(id + f); }
      const c2 = FR.get(id + (q.last == null ? i : q.last)); if (c2 && c2.bm) { g.globalCompositeOperation = q.s ? 'screen' : 'source-over'; g.drawImage(c2.bm, b[0] * Q, b[1] * Q, b[2] * Q, b[3] * Q); } }
    g.globalCompositeOperation = 'source-over'; return BC; }
  function drawBg(b) { const c = scene(b._r1840); if (!c) return; let s = 0; for (const C of CAST) if (ACT[C.w][C.a].sink) s = sinkAt(cf(C) + 1);
    if (S.shake > 0) ctx.drawImage(c, -30, -17, W + 60, H + 34);   // 震屏时四边不露黑
    if (s < .3) ctx.drawImage(c, 0, 0, W, H); else { ctx.drawImage(c, 0, 0, 1280, 326, 0, 0, W, 326); const N = 20, y0 = 326, h = 203 / N; for (let i = 0; i < N; i++) { const a = y0 + i * h, d0 = s * ez(i / N), d1 = s * ez((i + 1) / N); ctx.drawImage(c, 0, a, 1280, h, 0, a + d0, W, h + d1 - d0 + .6); } ctx.drawImage(c, 0, 529, 1280, 191 - s, 0, 529 + s, W, 191 - s); }
    ctx.fillStyle = `rgba(4,4,12,${(.08 + (b.dim || 0)).toFixed(3)})`; ctx.fillRect(-30, -30, W + 60, H + 60); }

  // ---------- 出招时整屏的那几层 ----------
  const CAST = []; const cf = C => Math.floor((NOW() - C.t0) * FPS);
  const seg = (im, B, x0, x1, u0, u1, kx, s, dy0, dy1) => {   // 把图里 [x0,x1) 这一段画到 [u0,u1)，左右两边分别下移 dy0、dy1
    const bx = B[0] * Q, by = B[1] * Q, bw = B[2] * Q, bh = B[3] * Q, a = Math.max(x0, bx), e = Math.min(x1, bx + bw); if (e - a < .5) return; const m = (u1 - u0) / (x1 - x0), sh = (dy1 - dy0) / (x1 - x0), ra = im.width / bw;
    ctx.save(); ctx.transform(m, sh, 0, 1, u0 + (a - x0) * m, dy0 + (a - x0) * sh); ctx.drawImage(im, (a - bx) * ra, 0, (e - a) * ra, im.height, 0, by, e - a, bh); ctx.restore(); };
  function put(C, l, f, op) { const q = cell(C.w, C.a, l, f); if (!q) return; const im = q.bm, B = q.b, w = C.warp; ctx.save(); ctx.globalCompositeOperation = op;
    if (!w) ctx.drawImage(im, B[0] * Q, B[1] * Q, B[2] * Q, B[3] * Q);
    else { const a = ACT[C.w][C.a], [dx, dy] = w; seg(im, B, -200, a.xa, -200, a.xa, 0, 0, 0, 0); seg(im, B, a.xa, a.xb, a.xa, a.xb + dx, 0, 0, 0, dy); if (a.one) seg(im, B, a.xb, 1700, a.xb + dx, 1700 + dx, 0, 0, dy, dy); else seg(im, B, a.xb, 1280, a.xb + dx, 1280, 0, 0, dy, dy); }
    ctx.restore(); }
  const OP = { k: 'source-over', p: 'screen', f: 'screen', o: 'source-over', r: 'source-over', m: 'source-over' };
  let UB = 1;   // 人物压到几成亮
  function layers(front) { for (const C of CAST) { const n = ACT[C.w][C.a].n, f = cl(cf(C), 0, n - 1), A = ACT[C.w][C.a], W0 = WHO[C.w];
      if (!front) { ahead(C.w, C.a, f);
        if (CAST[0] === C) {   // 次序跟原片一样：先把战场压暗，再铺天幕（天幕本身不压），两个人的山、光、碎片都画在天幕上面
          let k = 1; for (const c of CAST) { const a = ACT[c.w][c.a]; if (a.dimT) k = Math.min(k, lerpT(a.dimT, cl(cf(c), 0, a.n - 1) + 1, 1)); } if (k < .998) { ctx.fillStyle = `rgba(3,3,10,${(1 - k).toFixed(3)})`; ctx.fillRect(-30, -30, W + 60, H + 60); }   // 暗场表：[第几格, 场景剩几成亮]
          const c = skyOf(); if (c) { const a = ACT[c.w][c.a], i = cl(cf(c), 0, a.n - 1), T = a.sky || [14, 18], al = (T[2] || 1) * Math.min(1, (i + 1) / T[0], (a.n - i) / T[1]); if (al > .01 && cf(c) >= 0) { ctx.save(); ctx.globalAlpha *= al; put(c, 'k', i, 'source-over'); ctx.restore(); } } }
        const o = clipOf(C.w, C.a, 'o'), d = o && o.dim && o.dim[f]; if (d) { ctx.fillStyle = `rgba(${d[1]},${d[2]},${d[3]},${d[0]})`; ctx.fillRect(-30, -30, W + 60, H + 60); }
        if (C.w === 'jl' && C.a === 's2' && !A.dimT) { const k = lerpT(DIMJ, f + 1, 1); if (k < .998) { ctx.fillStyle = `rgba(0,0,0,${(1 - k).toFixed(3)})`; ctx.fillRect(-30, -30, W + 60, H + 60); } } }
      const ob = A.oBack && f + 1 >= A.oBack; let L = front ? W0.front : W0.back; if (ob) L = front ? L.filter(l => l !== 'o') : [...L, 'o']; for (const l of L) { const g = A.soft && l === 'f' ? f + 1 - A.hit[0] : 0; ctx.save(); if (g > 0 && g < 14) ctx.globalAlpha *= g < 8 ? A.soft : A.soft + (1 - A.soft) * (g - 7) / 7; put(C, l, f, OP[l]); ctx.restore(); } } }   // soft：炸开那一下只亮两格，后面人前的光压低，别把三个人盖成一片白

  // ---------- 画人 ----------
  const bob = (w, i) => (w === 'zd' ? -1 : -1) * 6.67 * Math.sin(2 * Math.PI * i / 96);   // 待机上下浮动，受击、散掉从任意一格切进来时把高度差慢慢收掉
  const st = u => u._r1840s || (u._r1840s = { t0: NOW() - Math.random() * 3.9, base: 0 });
  function idleF(s) { if (s.seek) { const k = (NOW() - s.seek.t0) / s.seek.T; if (k >= 1) return 0; return ((s.seek.from + s.seek.d * ez(k)) % 96 + 96) % 96; } return ((NOW() - s.t0) * FPS) % 96; }
  function near(u, a, i, x, y, al) { const w = u._r1840; for (const l of WHO[w].near) { const q = cell(w, a, l, i); if (!q) continue; const B = q.b; ctx.save(); if (al < 1) ctx.globalAlpha *= al; ctx.globalCompositeOperation = OP[l]; ctx.drawImage(q.bm, x + B[0] * Q - WHO[w].at[0], y + B[1] * Q - WHO[w].at[1], B[2] * Q, B[3] * Q); ctx.restore(); } }
  function draw(u, orig) { const w = u._r1840, s = st(u), t = NOW(), x = u.x + (u.ox || 0), y = u.y + (u.oy || 0); u.h = WHO[w].h;
    if (u.alive) { const k = u.key, hu = u.hurt, h0 = u.h; u.key = '__r627m_none'; u.hurt = 0; try { orig.call(this, u); } finally { u.key = k; u.hurt = hu; u.h = h0; } s.dead = 0; }
    const C = CAST.find(c => c.u === u);
    if (!u.alive) { if (!s.dead) { s.dead = t; s.dy = bob(w, idleF(s)); s.hit = 0; sfx(w, 'down', .85); } const f = Math.floor((t - s.dead) * FPS); if (f >= 48) { if (!s.gone) { s.gone = 1; wipe(w, 'down'); } return; }
      ahead(w, 'down', f); if (!has0(w, 'down', f)) { near(u, 'idle', Math.floor(idleF(s)), x, y, 1); return; } near(u, 'down', f, x, y + s.dy * (1 - ez(f / 10)), 1); return; }
    if (C) { const f = cl(cf(C), 0, ACT[w][C.a].n - 1), q = cell(w, C.a, 'm', f) || cell(w, 'idle', 'm', 0); if (q) { const B = q.b; ctx.drawImage(q.bm, x + B[0] * Q - WHO[w].at[0], y + B[1] * Q - WHO[w].at[1], B[2] * Q, B[3] * Q); } s.ph = u.hurt; return; }
    if (u.hurt > .6 && !(s.ph > .6)) { const f = s.hit ? (t - s.hit) * FPS : 99; if (f > 9) { s.dy = f < 18 ? 0 : bob(w, idleF(s)); s.hit = t - (f < 18 ? 2 / FPS : 0); s.seek = null; if (!(s.snd > t - .5)) { s.snd = t; sfx(w, 'hit', .55); } } } s.ph = u.hurt;
    if (s.hit) { const f = Math.floor((t - s.hit) * FPS); if (f < 18) { ahead(w, 'hit', f); if (!has0(w, 'hit', f)) near(u, 'idle', Math.floor(idleF(s)), x, y, 1); else near(u, 'hit', f, x, y + s.dy * (1 - ez(f / 10)), 1); return; } s.hit = 0; s.t0 = t; wipe(w, 'hit'); }
    near(u, 'idle', Math.floor(idleF(s)), x, y, 1); if (!(s.pf > t - .4)) { s.pf = t; prime(w); } }
  // 受击、散掉说来就来：头几格一直备着
  function prime(w) { for (const a of ['hit', 'down']) for (const l of 'mopf') { const c = clipOf(w, a, l); if (c) for (let j = 0; j < 6; j++) need(w, a, l, j); } }
  const has0 = (w, a, f) => { if (f > 3) return true; const q = FR.get(w + a + 'm' + f); return !!(q && q.bm) || !!LAST[w + a + 'm']; };
  // 出招的第一格＝待机第一格：先让待机顺着（或倒着）很快走回第一格，再起手，身子不跳
  async function settle(u) { const s = st(u); while (s.hit && NOW() - s.hit < 18 / FPS) await nextFrame(); const f = idleF(s); if (f < 2.5 || f > 93.5) { s.t0 = NOW() - (f < 2.5 ? 0 : f / FPS - 4); return; }
    const d = f <= 48 ? -f : 96 - f, T = .12 + Math.abs(d) / 110; s.seek = { from: f, d, t0: NOW(), T }; const b = BT(); while (BT() === b && s.seek && NOW() - s.seek.t0 < T) await nextFrame(); }
  const unhold = u => { const s = st(u); s.seek = null; s.t0 = NOW(); };

  // ---------- 出招 ----------
  const heroes = b => (b.heroes || [b.P]).filter(u => u && u.alive);
  const HOME = [[975, 615], [1115, 490], [1180, 640]];
  const big = (w, a) => H0.big(ACT[w][a].t, WHO[w].col, a === 'atk' ? 50 : ACT[w][a].one ? 62 : 72);
  const within = (p, ms) => Promise.race([p, sleep(ms)]);
  async function pre(w, a) { const L = []; for (const l of 'kmropf') for (let i = 0; i < 4; i++) { const p = need(w, a, l, i); if (p) L.push(p); } await within(Promise.all(L), 1500); }
  function start(u, a, P, delay) { const w = u._r1840, A = ACT[w][a], b = BT(); let warp = null;
    if (A.one && P) { const dx = P.x - HOME[0][0], dy = Math.min(P.y - HOME[0][1], A.dyMax || 99); if (Math.abs(dx) + Math.abs(dy) > 2) warp = [dx, dy]; }
    else if (A.xb) { const hs = b.heroes || [b.P]; if (hs.length > 1) { const dx = hs.reduce((s, h) => s + h.x, 0) / hs.length - 1090; if (Math.abs(dx) > 14) warp = [cl(dx, A.xa - A.xb + 60, 90), 0]; } }
    const C = { u, w, a, t0: NOW() + (delay || 0), warp, P, g: new Map() }; CAST.push(C); st(u).seek = null; if (a !== 'atk' || 1) setTimeout(() => { if (CAST.includes(C)) sfx(w, a, a === 'atk' ? .7 : .85); }, (delay || 0) * 1e3); return C; }
  function hurt(C, P, part) { if (!P || !P.alive) return; let g = C.g.get(P); if (!g) { const r = dmgCalc(C.u, P, C.k, .06); g = { d: r.d * (C.s || 1) * H0.guard(P), crit: r.crit }; C.g.set(P, g); } const b = BT(), q0 = b.quietCrit; b.quietCrit = true; if (!C.one) b._aoe = 1; try { applyDamage(P, Math.max(1, Math.round(g.d * part)), g.crit); } finally { b._aoe = 0; b.quietCrit = q0; } }
  async function until(C, f) { const b = BT(), t = C.t0 + (f - 1) / FPS; while (BT() === b && NOW() < t) await nextFrame(); return BT() === b; }
  async function run(C) { const b = BT(), A = ACT[C.w][C.a]; C.one = A.one; const ev = [];
    if (A.rise) { const hs = (b.heroes || [b.P]).slice(), bk = hs.length > 2 ? hs.slice().sort((p, q) => p.y - q.y)[0] : null, L = hs.filter(h => h !== bk).sort((p, q) => p.x - q.x), O = [L[0], bk || L[1], bk ? L[1] : null]; A.rise.forEach((f, i) => ev.push([f, () => { const h = O[i]; hurt(C, h, A.wr); S.shake = Math.max(S.shake || 0, 4); }])); }
    A.hit.forEach((f, i) => ev.push([f, () => { const part = A.w ? A.w[i] : 1; if (A.one) hurt(C, C.P, part); else for (const P of heroes(b)) hurt(C, P, part); S.shake = Math.max(S.shake || 0, A.one ? 3 + 3 * part : 4 + 5 * part); }])); ev.sort((p, q) => p[0] - q[0]);
    try { for (const [f, fn] of ev) { if (!await until(C, f)) return; fn(); } await until(C, A.n + 1); } finally { const i = CAST.indexOf(C); if (i >= 0) CAST.splice(i, 1); unhold(C.u); wipe(C.w, C.a); } }
  async function perform(e, b, a, P) { const w = e._r1840, A = ACT[w][a]; await Promise.all([pre(w, a), settle(e)]); if (BT() !== b || !e.alive) return true; if (A.one && !P) { const hs = heroes(b); P = hs[Math.floor(Math.random() * hs.length)]; } if (a === 's1') speak(w, 2); big(w, a); const C = start(e, a, P); C.k = A.k; const h0 = b._cineHide; if (!A.one || A.cine) b._cineHide = 1; try { await run(C); } finally { b._cineHide = h0; } return true; }   // 群招把顶栏收起来，月亮、日头、穹顶才不被挡（跟我方大招一样）
  async function he(e, b) { const J = HE[b._r1840], [x, y] = [J.a, J.b].map(q => ({ u: b.enemies.find(u => u.alive && u._r1840 === q[0]), w: q[0], a: q[1], d: q[2] })); await Promise.all([pre(x.w, x.a), pre(y.w, y.a), settle(x.u), settle(y.u)]); if (BT() !== b) return true;
    speak(x.w, 3, 1); H0.big(ACT[x.w][x.a].t + ' · ' + ACT[y.w][y.a].t, '#ffe9b8', 66); setTimeout(() => { if (BT() === b) speak(y.w, 3, 1); }, 1050);
    const C1 = start(x.u, x.a, null), C2 = start(y.u, y.a, null, y.d / FPS); C1.k = ACT[x.w][x.a].k; C2.k = ACT[y.w][y.a].k; C1.s = C2.s = J.k; const h0 = b._cineHide; b._cineHide = 1; try { await Promise.all([run(C1), run(C2)]); } finally { b._cineHide = h0; } return true; }
  let FORCE = null;
  async function ai(e, b) { const w = e._r1840; if (!w || !b._r1840) return false; e.pose = null; if (!heroes(b).length) return true; const n = e._n40 = (e._n40 || 0) + 1; b._he40 = (b._he40 || 0) + 1; const both = b.enemies.filter(u => u.alive && u._r1840).length > 1, q = WHO[w].seq; let a = q[(n - 1) % q.length];
    if (FORCE) { a = FORCE.a; const P = FORCE.i != null ? (b.heroes || [b.P])[FORCE.i] : null, f = FORCE; FORCE = null; try { return f.a === 'he' ? await he(e, b) : await perform(b.enemies.find(u => u._r1840 === f.w && u.alive) || e, b, f.a, P); } catch (er) { console.warn('R1840 出招', er); CAST.length = 0; return true; } }
    try { if (both && b._he40 >= (b._heN ? 7 : 4)) { b._he40 = 0; b._heN = 1; e._n40--; return await he(e, b); } return await perform(e, b, a); } catch (er) { console.warn('R1840 出招', er); CAST.length = 0; e.ox = e.oy = 0; return true; } }

  // ---------- 挂上去 ----------
  drawUnit = (o => function (u) { const b = IN(); if (!b || !u) return o.apply(this, arguments);
    const go = () => { if (u._r1840 && IDX) return draw.call(this, u, o);
      let s = 0; for (const C of CAST) if (ACT[C.w][C.a].lift && C.P === u) s -= lerpT(ACT[C.w][C.a].lift, cl(cf(C), 0, 155) + 1, 1) * Q; if (s < -.3) { ctx.save(); ctx.translate(0, s); try { return o.apply(this, arguments); } finally { ctx.restore(); } } s = 0; for (const C of CAST) if (ACT[C.w][C.a].sink) s = sinkAt(cf(C) + 1) * (u.y < 550 ? .75 : 1); if (!s) return o.apply(this, arguments); ctx.save(); ctx.translate(0, s); try { return o.apply(this, arguments); } finally { ctx.restore(); } };
    // 挨打闪白：一次最多 0.08 秒，连着挨打半秒内只闪一次，看得清人（只管这两场）
    if (u.side === 'hero' && u.hurt > .5) { const t = NOW(), q = u._w40 || (u._w40 = { t: -9 }); if (t - q.t > .5) q.t = t; if (t - q.t > .08) { const h = u.hurt; u.hurt = .49; try { return lit(); } finally { u.hurt = h; } } }
    return lit(); function lit() { if (UB > .985) return go(); ctx.save(); ctx.filter = `brightness(${UB.toFixed(2)})`; try { return go(); } finally { ctx.restore(); } } })(drawUnit);
  drawFx = (o => function (l) { const b = IN(), L = l || 0; if (b && L === 0 && IDX) { drawBg(b); layers(false); UB = 1; for (const C of CAST) if (C.w === 'jl' && C.a === 's2' && !ACT.jl.s2.dimT) UB = lerpT(DIMJ, cl(cf(C), 0, 95) + 1, 2); } if (b && L === 1) layers(true); return o.apply(this, arguments); })(drawFx);
  endBattle = (o => async function (win) { const b = IN(); if (b && win) { const t = NOW(); while (BT() === b && NOW() - t < 2.6 && b.enemies.some(u => u._r1840 && !(u._r1840s && u._r1840s.gone))) await sleep(30); } return o.apply(this, arguments); })(endBattle);
  applyDamage = (o => function (t) { const was = t && t.alive, r = o.apply(this, arguments); try { if (was && t._r1840 && !t.alive && IN()) setTimeout(() => speak(t._r1840, 4, 1), 200); } catch (e) {} return r; })(applyDamage);

  // ---------- 珠子 ----------
  const pearl = k => { try { return !!S.flags.r1840.pearl[k]; } catch (e) { return false; } };
  const weak = (u, k) => { for (const f of ['atk', 'def', '_atk0', '_def0', 'def0']) if (typeof u[f] === 'number') u[f] = Math.round(u[f] * k); };
  const PHP = { fy: .72, us: .62 }, less = (u, k) => { u.hp = u.maxhp = Math.round(u.maxhp * k); };   // 只降攻防省不了几手，珠子再压掉两成气血，才算「轻松很多」
  const tip = t => { try { toast(t, 3200); } catch (e) {} };
  startBattle = (o => function () { const r = o.apply(this, arguments); try { const b = BT(), e = b && (b.enemies || []).find(u => u._tw && u._tw.id === 'tw_fenyu'); if (e && !e._h68) { e._h68 = 1; e.hp = e.maxhp = Math.round(e.maxhp * 1.2); }   /* 关底首领：比四位神使更厚 */ if (e && pearl('shui') && !e._p40) { e._p40 = 1; weak(e, .75); less(e, PHP.fy); setTimeout(() => tip('寒水珠压住了焚羽的火：他攻防降了两成半，气血少了近三成'), 1800); } } catch (e) {} return r; })(startBattle);
  const PEARL = { jl: ['shui', '寒水珠压住了炉火：监炉使攻防、气血都降了近四成'], st: ['lei', '雷火珠劈开了天光：司天使攻防、气血都降了近四成'], zd: ['mu', '青木珠扎进了土里：镇地使攻防、气血都降了近四成'] };

  // ---------- 开打 ----------
  const HEAD = { sl: [30, -308], jl: [8, -310], st: [25, -302], zd: [28, -302] };   // 行动条小头像：只裁脸
  const KEY = {}; for (const w in WHO) { const key = KEY[w] = 'e_r1840_' + w; try { if (window.WX5) WX5.ENEMY[key] = WHO[w].wx; MEDAL_FACE[key] = { fx: .5, fy: .27, span: .5 }; } catch (e) {} let pic = null;
    try { Object.defineProperty(IMG, key, { configurable: true, enumerable: true, set() {}, get() { if (pic) return pic; const q = FR.get(w + 'idlem0'), c = clipOf(w, 'idle', 'm'); if (!q || !q.bm || !c) return undefined; const v = document.createElement('canvas'); const [hx, hy] = HEAD[w], B = c.b[0], A = WHO[w].at, k = q.bm.width / (B[2] * Q), n = 104; const d = Math.round(n * k); v.width = v.height = d * 2; v.getContext('2d').drawImage(q.bm, (A[0] + hx - n / 2 - B[0] * Q) * k, (A[1] + hy - n / 2 - B[1] * Q) * k, n * k, n * k, d / 2, d * .04, d, d); return pic = v; /* 行动条只取图上方正中的一半，脸要放在那一格里 */ } }); } catch (e) {} }
  const BASE = { hp: 4400, atk: 225, def: 130 };   // 见 乙_进度.md 的模拟结果
  function unitOf(w) { const Z = WHO[w], u = makeEnemy('tw_dantong', 8); u.name = Z.nm; u.key = KEY[w]; u._mk = null; u._r1840 = w; u._r968n = 1;   /* 塔里小怪的统一数值（r968）不套给他们 */ u.hp = u.maxhp = Math.round(BASE.hp * Z.hp); u.atk = Math.round(BASE.atk * Z.atk); u.def = Math.round(BASE.def * Z.def); u.def0 = u.def; u.spd = Z.spd; u.h = Z.h; u.ai = ai; u.elite = 1; u.portrait = null; const q = PEARL[w]; if (q && pearl(q[0])) { weak(u, .62); less(u, PHP.us); u._p40 = q[1]; } return u; }
  async function fight(kind, opt = {}) { if (BT() || FIGHT) return false; FIGHT = 1; const lk = world.locked; world.locked = true; let win = false;
    try { S.flash = .4; S.flashColor = '#fff';
      const R = warm(kind).then(() => 1, () => 0); let ok = await Promise.race([R, sleep(1500).then(() => 2)]); if (ok === 2) { tip('神使正在现身……'); ok = await Promise.race([R, sleep(60000).then(() => 0)]); }
      if (!ok) { tip('网络太慢，神使没能现身，稍后再试'); return false; }
      const all = idleAll(kind); await within(all, 5000); await fadeOut(200);
      const pr = startBattle(Object.assign({ title: '万妖塔 · 焚羽丹炉', bg: 'bg_tw4', enemies: PAIR[kind].map(unitOf), exp: kind === 'tz' ? 320 : 240, gold: kind === 'tz' ? 260 : 180, flee: true, r1840: kind }, opt.cfg || {}));
      const b = BT(); b._r1840 = kind; for (const u of b.enemies) if (u._r1840) { const Z = WHO[u._r1840]; u.x = Z.at[0]; u.y = Z.at[1]; u.h = Z.h; } BK = -1; sayTo = 0;
      const tips = b.enemies.map(u => u._p40).filter(Boolean); await fadeIn(200); (async () => { const [f, k] = PAIR[kind], cover = () => { try { return !!b.__warm || (window.LOADING_SHOWN && LOADING_SHOWN() > 0); } catch (e) { return false; } }; const t1 = NOW(); while (BT() === b && cover() && NOW() - t1 < 40) await sleep(100);   // 加载画面还盖着时不开口
        await sleep(500); if (tips.length && BT() === b) { tip(tips.length > 1 ? '雷火珠、青木珠一起亮了：两位神使攻防、气血都降了近四成' : tips[0]); await sleep(3300); }   // 提示框和字幕在同一处，先提示、后开口
        if (BT() !== b) return; const d = speak(k, 1, 1); await sleep(d * 1e3 + 250); if (BT() === b && !CAST.length) speak(f, 1, 1); })();
      win = await pr; S.scene = drawMap; if (win === 'flee') win = false; else if (win !== true) { win = false; try { partyRevive(.3); } catch (e) {} } }
    catch (e) { console.warn('R1840 战斗', e); S.scene = drawMap; } finally { FIGHT = 0; CAST.length = 0; world.locked = lk; if (!BT()) dropAll(); } return win; }

  window.R1840B = { fight, warm, WHO, ACT, HE, BASE, CAST, cf, speak, VO, force: (w, a, i) => { FORCE = { w, a, i }; }, stat: () => ({ mem: Math.round(bytes() / 1e5) / 10, n: FR.size, dec, pk: Object.keys(PK) }), idle: idleAll, st, drop: dropAll };
})();
