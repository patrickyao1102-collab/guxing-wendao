// ================= R1840 · 第三层「焚羽丹炉」四位神使的两场战斗（只进测试版）=================
// sl = 司露使＋监炉使（水火），tz = 司天使＋镇地使（乾坤）。画：Codex R1830～R1833；背景 R1837；音效 R1838。
// 交付画面 1920×1080，除以 1.5 就是游戏坐标；待机、受击、散掉画在各自的层次里，出招的光和实物画在人后 / 人前两层。
// 每格一张 webp，首尾相接放在 .pk 里：待机两秒内全解好留着，别的边放边解、放过就扔；没解出来就停在当前格。
(function () {
  'use strict';
  if (window.R1840B || typeof drawUnit !== 'function' || !window.R370_H || typeof makeEnemy !== 'function') return;
  const D = 'r1840/bt/', V = '?v=40', FPS = 24, Q = 1 / 1.5, H0 = window.R370_H, NOW = () => performance.now() / 1e3;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
  const BT = () => (typeof battle !== 'undefined' && battle) || null, IN = () => { const b = BT(); return b && b._r1840 ? b : null; };

  // ---------- 四个人 ----------
  // back / front：出招时画在所有人后面 / 前面的层；near：待机、受击、散掉时自己身上的层次；bob：待机上下浮动的方向
  const WHO = {
    sl: { nm: '司露使', at: [180, 500], wx: 'shui', h: 372, back: ['r', 'p'], front: ['o', 'x', 'f'], near: ['p', 'm', 'o', 'f'], col: '#bfefff',
      hp: 1.7, atk: 1.15, def: 1.05, spd: 34, seq: ['atk', 's1', 'atk', 's3'] },
    jl: { nm: '监炉使', at: [410, 655], wx: 'huo', h: 345, back: ['p', 'r'], front: ['o', 'x', 'f'], near: ['p', 'm', 'o', 'f'], col: '#ffcf8a',
      hp: 1.9, atk: 1.2, def: 1.15, spd: 29, seq: ['s1', 'atk', 's3', 'atk'] },
    st: { nm: '司天使', at: [180, 500], wx: 'jin', h: 385, back: ['r', 'o', 'p'], front: ['x', 'f'], near: ['o', 'p', 'm', 'f'], col: '#ffe9a8',
      hp: 2.35, atk: 1.2, def: 1.15, spd: 34, seq: ['s1', 's2', 'atk', 's3', 'atk'] },
    zd: { nm: '镇地使', at: [410, 655], wx: 'tu', h: 372, back: ['r', 'p'], front: ['o', 'x', 'f'], near: ['p', 'm', 'o', 'f'], col: '#f0d08a',
      hp: 2.7, atk: 1.17, def: 1.35, spd: 29, seq: ['atk', 'atk', 's3'] } };
  const PAIR = { sl: ['jl', 'sl'], tz: ['zd', 'st'] };   // 前排在前
  // 招：hit 命中格（从 1 数）；w 每下占几成；one 单体；xa/xb：单体时，画面从 xa 往左不动、从 xb 往右跟着目标走，中间拉过去
  const ACT = {
    sl: { atk: { t: '弹露', n: 30, hit: [13], hold: [[12, 2]], sk: [8], one: 1, k: 1, xa: 345, xb: 790, dimT: [[1, 1], [7, .7], [13, .5], [18, .55], [30, 1]] },
      s1: { t: '银翎引泉', n: 96, hit: [60], one: 1, cine: 1, k: 1.55, xa: 345, xb: 770, dimT: [[1, 1], [16, .6], [40, .55], [55, .51], [60, .45], [71, .45], [96, 1]], lift: [[28, 0], [32, 4], [39, 26], [48, 68], [54, 87], [61, 92], [65, 79], [71, 37], [76, 5], [78, 0]] },
// 星河化龙（R1891 司露使施法＋R1896 龙＋R1895 冰锥）：法阵里冒出水龙，绕一圈砸下来，斜着的冰锥雨，最后一根最大
      s3: { t: '星河化龙', n: 172, hit: [113, 126, 133, 146], w: [.35, .1, .1, .45], k: 1.3, hold: [[112, 3], [145, 4]], sk: [14, 5, 5, 17], dimT: [[1, 1], [14, .8], [30, .68], [70, .6], [108, .5], [112, .42], [118, .6], [140, .55], [145, .4], [150, .62], [172, 1]] },
      // 合体技·龙衔日：冰龙原画＋监炉使托起的日，龙把日撞碎在脚下
      h1: { t: '龙衔日', duo: 'jl', n: 150, hit: [110, 116, 124], w: [.55, .15, .3], k: 1.6, bleed: 1, hold: [[110, 5], [123, 2]], sk: [30, 8, 17], dimT: [[1, 1], [9, .8], [30, .64], [80, .56], [98, .42], [108, .36], [113, .5], [124, .56], [136, .88], [148, 1], [150, 1]] },
      // 合体技·水火绞杀：两股光从阵里盘上来，绞住三个人，勒紧，炸开
      h2: { t: '水火绞杀', duo: 'jl', n: 146, hit: [62, 80, 97, 109], w: [.12, .13, .5, .25], k: 1.6, bleed: 1, hold: [[96, 3], [97, 4], [110, 2]], sk: [5, 7, 28, 15], dimT: [[1, 1], [9, .8], [30, .62], [70, .52], [90, .38], [96, .34], [101, .5], [112, .58], [124, .88], [138, 1], [146, 1]] },
      // 合体技·沸海：海漫上来，日沉进海里烧开，巨浪裹着日拍下来
      h3: { t: '沸海', duo: 'jl', n: 164, hit: [76, 120, 126, 135], w: [.12, .5, .13, .25], k: 1.6, bleed: 1, hold: [[118, 3], [120, 4], [135, 2]], sk: [6, 30, 8, 16], dimT: [[1, 1], [9, .85], [30, .72], [90, .6], [112, .42], [119, .36], [124, .5], [135, .58], [147, .88], [158, 1], [164, 1]] } },
    jl: { atk: { t: '点灯', n: 34, hit: [14], hold: [[13, 2]], sk: [9], one: 1, k: 1, xa: 555, xb: 830, dimT: [[1, 1], [8, .7], [14, .5], [19, .55], [34, 1]] },
      s1: { t: '焚尘缘', n: 104, hit: [59, 76], w: [.4, .6], one: 1, cine: 1, bleed: 1, k: 1.6, xa: 540, xb: 800, hold: [[58, 3], [75, 4]], sk: [14, 17], dimT: [[1, 1], [10, .8], [30, .65], [58, .55], [65, .65], [75, .45], [83, .6], [95, .85], [104, 1]] },
      s3: { t: '再铸一轮日', n: 192, hit: [98, 116, 143], w: [.15, .2, .65], k: 1.3, bleed: 1, hold: [[95, 3], [113, 3], [136, 3], [142, 6]], sk: [8, 11, 24], dimT: [[1, 1], [16, .85], [36, .68], [80, .58], [95, .45], [101, .58], [113, .42], [119, .56], [136, .36], [143, .32], [150, .55], [170, .85], [192, 1]] } },
    st: { atk: { t: '量天一尺', n: 32, hit: [12], hold: [[11, 2]], sk: [9], one: 1, k: 1, xa: 435, xb: 800, dimT: [[1, 1], [6, .7], [12, .5], [17, .55], [32, 1]] },
      s1: { t: '一刻千年', n: 77, hit: [49], one: 1, cine: 1, bleed: 1, dyMax: 8, k: 1.55, xa: 830, xb: 900, hold: [[43, 3], [48, 3]], sk: [18], dimT: [[1, 1], [10, .82], [22, .68], [42, .6], [49, .45], [56, .65], [68, .9], [77, 1]] },
      s2: { t: '千羽金翎', n: 96, hit: [40, 55, 70], w: [.2, .3, .5], k: .85, xa: 420, xb: 780, sky: [14, 17, .68], dimT: [[1, 1], [14, .73], [27, .6], [38, .56], [41, .54], [52, .52], [56, .5], [65, .48], [69, .45], [74, .45], [84, .68], [96, 1]] },
      s3: { t: '天光倾落', n: 144, hit: [59, 78], w: [.7, .3], k: 1.25, bleed: 1, hold: [[47, 4], [61, 3]], sk: [26, 10], dimT: [[1, 1], [10, .92], [30, .72], [47, .58], [52, .62], [59, .8], [78, .8], [96, .72], [118, .82], [136, .97], [144, 1]] },
      // 合体技·天地合：天阵压下来、地阵顶上去，白珠金珠一合
      h4: { t: '天地合', duo: 'zd', n: 132, hit: [62, 85, 94], w: [.12, .6, .28], k: 1.6, bleed: 1, hold: [[84, 3], [86, 4], [95, 2]], sk: [6, 32, 10], dimT: [[1, 1], [9, .85], [30, .74], [60, .64], [78, .5], [85, .42], [92, .56], [104, .8], [118, 1], [132, 1]] },
      // 合体技·天光贯岳：倒悬的山从云里出来，天光灌进去，砸下来
      h5: { t: '天光贯岳', duo: 'zd', n: 140, hit: [92, 101], w: [.7, .3], k: 1.6, bleed: 1, hold: [[91, 3], [93, 4], [102, 2]], sk: [32, 11], dimT: [[1, 1], [9, .85], [30, .74], [67, .64], [85, .5], [92, .42], [99, .56], [111, .8], [125, 1], [140, 1]] },
      // 合体技·开天裂地：白珠劈开天，金珠顺着地缝冲到跟前，一撞
      h6: { t: '开天裂地', duo: 'zd', n: 136, hit: [72, 89, 98], w: [.14, .58, .28], k: 1.6, bleed: 1, hold: [[55, 2], [88, 3], [90, 4], [99, 2]], sk: [9, 32, 11], dimT: [[1, 1], [9, .85], [30, .74], [64, .64], [82, .5], [89, .42], [96, .56], [108, .8], [122, 1], [136, 1]] } },
    zd: { atk: { t: '印落', n: 34, hit: [15], hold: [[14, 2]], sk: [10], one: 1, k: 1, xa: 560, xb: 800, dimT: [[1, 1], [9, .7], [15, .5], [20, .55], [34, 1]] },
      s1: { t: '黄沙埋岳', n: 96, hit: [62, 73], w: [.4, .6], one: 1, cine: 1, k: 1.55, xa: 545, xb: 800, dimT: [[1, 1], [10, .6], [17, .59], [31, .52], [56, .45], [73, .45], [82, .59], [96, 1]] },
      // 五岳压顶（R1893）：掌中小山化成八卦，金线冲天，云裂开，巨手探下来扣住三个人，攥紧，崩成金线
      s3: { t: '五岳压顶', n: 192, hit: [115, 131, 145], w: [.35, .15, .5], k: 1.3, hold: [[114, 3], [144, 4]], sk: [15, 6, 17], dimT: [[1, 1], [14, .85], [36, .7], [60, .6], [100, .52], [114, .42], [120, .55], [140, .5], [144, .38], [150, .6], [172, .85], [192, 1]] } } };
  const HE = { sl: { a: ['jl', 's3', 0], b: ['sl', 's3', 0], k: .85, duo: [['sl', 'h1'], ['sl', 'h2'], ['sl', 'h3']] }, tz: { a: ['st', 's3', 0], b: ['zd', 's3', 28], k: .8, duo: [['st', 'h4'], ['st', 'h5'], ['st', 'h6']] } };   // 合招：两个人前后脚，每人这么多成
  const DIMJ = [[29, 1, 1], [36, .963, .971], [48, .88, .906], [49, .88, .906], [50, .831, .868], [51, .715, .777], [52, .575, .669], [53, .459, .578], [54, .41, .54], [62, .41, .54], [64, .451, .572], [66, .551, .65], [68, .677, .748], [70, .799, .843], [72, .886, .911], [75, .924, .941], [80, .975, .981], [85, 1, 1]];   // 开炉铸日：全场压暗（格、场景、人物）
  const SINK = [0, 0, 1.7, 5.6, 10.4, 14.3, 16, 16, 16, 16, 16, 16, 16, 15.8, 15.1, 14.1, 12.8, 11.3, 9.7, 8, 6.3, 4.7, 3.2, 1.9, .9, .2, 0];   // 地起：第 21 格起地面往下沉（游戏像素）
  const lerpT = (T, f, c) => { if (f <= T[0][0]) return T[0][c]; if (f >= T[T.length - 1][0]) return T[T.length - 1][c]; for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[c] + (b[c] - a[c]) * (f - a[0]) / (b[0] - a[0]); } return 1; };
  const sinkAt = f => SINK[cl(Math.round(f) - 21, 0, SINK.length - 1)] || 0;

  // ---------- 台词、音效 ----------
  // 四使台词（1230 新词）：1 开场 2 第二句 3 合招自己那句 4 倒下 5～7 喊招；[字, 秒]；声音 r1840/vo/n_*（神性处理）
  const VO = { st: [['尔等寿数，吾已数过。', 3.45], ['还剩，一刻。', 2.26], ['吾在上。', 1.66], ['吾数尽众生……独漏了自己。', 4.04], ['此刻，正午！', 2.27], ['一羽，一劫！', 2.5], ['九重，倾覆！', 2.84]],
    zd: [['万山负我之名，不敢移一寸。', 4.29], ['凡骨太轻，压不住命。', 3.27], ['吾在下。', 1.47], ['一万年了……容吾，歇一歇。', 4.46], ['黄沙，葬诸峰！', 2.85], ['群山，起身！', 2.45], ['五岳，压顶！', 2.45]],
    sl: [['一滴露里，映得出你这一生。', 3.55], ['莫慌，只是有些凉。', 2.67], ['水不容火。', 1.97], ['天亮了……露，该散了。', 3.36], ['百川，听召！', 2.89], ['星河为骨，化龙！', 3.69]],
    jl: [['入此炉者，不问姓名。', 3.77], ['你这一身因果，够烧三日。', 4.32], ['火不容水。', 2.18], ['原来……吾，也是柴。', 4.19], ['焚尽，尘缘！', 3.2], ['且看吾，再铸一轮日！', 4.58]], he: { tz: ['尔等，往何处去？', 3.18], sl: ['独独容不下你！', 2.8] } };
  const mute = () => { try { return typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode); } catch (e) { return false; } };
  const AU = {};
  function audio(src, vol) { if (mute()) return; try { let a = AU[src]; if (!a) { a = AU[src] = new Audio(src + V); a.preload = 'auto'; } a.currentTime = 0; a.volume = vol; const p = a.play(); if (p && p.catch) p.catch(() => {}); return a; } catch (e) {} }
  let sayTo = 0, VX = null;
  // 同一时间只让一个人开口：后开口的一来，前面那句 0.12 秒收住
  function hush() { const a = VX; VX = null; if (!a || a.paused || a.ended) return; const v = a.volume, t0 = NOW(), id = setInterval(() => { const k = (NOW() - t0) / .12; if (k >= 1 || VX === a) { clearInterval(id); if (VX !== a) { try { a.pause(); } catch (e) {} } return; } a.volume = v * (1 - k); }, 16); }
  function speak(w, i, force) { const both = w === 'he', L = both ? VO.he[i] : VO[w][i - 1]; if (!L || (!force && NOW() < sayTo)) return 0; sayTo = NOW() + L[1];
    try { const s = R657.SUB; s.who = both ? '二使' : WHO[w].nm; s.text = L[0]; s.t0 = NOW(); s.dur = Math.max(1.7, L[1] + .4); } catch (e) {}
    try { hush(); if (localStorage.getItem('r227_vo_off') !== '1') VX = audio('r1840/vo/n_' + w + '_' + i + '.mp3', .98); } catch (e) {} return L[1]; }
  const sfx = (w, a, v) => audio(D + 'snd/' + w + '_' + a + '.mp3', v || .8);

  // ---------- 图：.pk 里按格取 ----------
  let IDX = null, IDXP = null; const PK = {}, FR = new Map(), LAST = {}, LOW = {}, BGI = {}; let dec = 0, GEN = 0;
  const idx = () => IDXP || (IDXP = fetch(D + 'idx.json' + V).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { IDX = j; for (const w in ACT) for (const a in ACT[w]) { const B = ACT[w][a].body, c = B && j.who[w] && j.who[w][B[0] + '/m']; if (!c || j.who[w][a + '/m']) continue; const n = ACT[w][a].n, q = { n, at: c.at, b: [], o: [], e: [] }; for (let i = 0; i < n; i++) { const f = cl(Math.round(lerpT(B[1], i + 1, 1)) - 1, 0, c.n - 1); q.b.push(c.b[f]); q.o.push(c.o[f]); q.e.push(c.o[f + 1]); } j.who[w][a + '/m'] = q; } }).catch(e => { IDXP = null; throw e; }));
  function pk(f) { let o = PK[f]; if (o) return o; o = PK[f] = { b: null }; let n = 0;
    const go = () => fetch(D + f + '.pk' + V).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => { if (PK[f] === o) o.b = b; }).catch(e => { if (++n < 4) return new Promise(r => setTimeout(r, 600 * n)).then(go); delete PK[f]; throw e; }); o.p = go(); o.p.catch(() => {}); return o; }
  const clipOf = (w, a, l) => { const c = IDX && IDX.who[w]; return c && c[a + '/' + l]; };
  function want(key, f, from, to) { let q = FR.get(key); if (q) return q.p; const o = PK[f]; if (!o || !o.b || to <= from) return null; q = { bm: null }; FR.set(key, q); dec++; const g = GEN;
    q.p = createImageBitmap(o.b.slice(from, to, 'image/webp')).then(m => { dec--; if (g !== GEN || FR.get(key) !== q) m.close(); else q.bm = m; }, () => { dec--; if (FR.get(key) === q) FR.delete(key); }); return q.p; }
  const need = (w, a, l, i) => { const c = clipOf(w, a, l); return c && c.b[i] ? want(w + a + l + i, c.f || w, c.at + c.o[i], c.at + (c.e ? c.e[i] : c.o[i + 1])) : null; };
  const shut = k => { const q = FR.get(k); if (q) { FR.delete(k); if (q.bm) q.bm.close(); } };
  const AHEAD = 9;
  // 两个人一起出招时各少备几格；天幕只铺一张，另一个人的不解（手机内存）
  const skyOf = () => { const K = CAST.filter(c => clipOf(c.w, c.a, 'k')); return K[K.length - 1]; };
  const ahead = (w, a, i) => { const two = CAST.length > 1, K = two && skyOf(), N = two ? 4 : 6; for (const l of 'kmropxf') { if (l === 'k' && K && K.w !== w) continue; const c = clipOf(w, a, l); if (c) for (let j = i; j < Math.min(c.n, i + (l === 'm' ? AHEAD : N)); j++) need(w, a, l, j); } };
  // 取这一格；没解好就用同一层刚才那格（位置也用那格的）；过去的格马上扔，解得慢的手机也不会越积越多
  function cell(w, a, l, i) { const c = clipOf(w, a, l); if (!c) return null; i = cl(i, 0, c.n - 1); const id = w + a + l, keep = a === 'idle'; if (!c.b[i]) return null;
    let L = LAST[id]; const q = FR.get(id + i); if (q && q.bm) { if (!keep && L && L.i !== i) shut(id + L.i); L = LAST[id] = { i, bm: q.bm, b: c.b[i] }; } else need(w, a, l, i);
    if (!keep) { for (let j = LOW[id] || 0; j < i; j++) if (!L || j !== L.i) shut(id + j); LOW[id] = Math.max(LOW[id] || 0, i); }
    return L && FR.get(id + L.i) && FR.get(id + L.i).bm === L.bm ? L : null; }
  function wipe(w, a) { if (a === 'idle') return; const p = w + a; for (const l of 'kmropxf') { const c = clipOf(w, a, l); if (c) for (let i = 0; i < c.n; i++) shut(p + l + i); delete LAST[p + l]; delete LOW[p + l]; } }
  function dropAll() { GEN++; for (const k of [...FR.keys()]) shut(k); for (const k in LAST) delete LAST[k]; for (const k in LOW) delete LOW[k]; for (const k in PK) delete PK[k]; for (const k in BGI) { BGI[k].im.onload = BGI[k].im.onerror = null; BGI[k].im.src = ''; delete BGI[k]; } for (const k in AU) { try { AU[k].pause(); AU[k].removeAttribute('src'); } catch (e) {} delete AU[k]; } if (BC) { BC.width = BC.height = 1; BC = null; } for (const k in FXI) { FXI[k].im.onload = FXI[k].im.onerror = null; FXI[k].im.src = ''; delete FXI[k]; } CAST.length = 0; }
  try { R846Memory.onBattleEnd(() => setTimeout(() => { if (!BT() && !FIGHT && !READY.sl && !READY.tz) dropAll(); }, 500)); } catch (e) {}
  const bytes = () => { let s = 0; for (const q of FR.values()) if (q.bm) s += q.bm.width * q.bm.height * 4; return s; };

  // ---------- 提前下 ----------
  const BG2 = 1;   // 新战场（R1885：一个主色、暗、中间空），0＝旧的
  const READY = {}; let FIGHT = 0;
  function warm(kind) { if (READY[kind]) return READY[kind]; const ws = PAIR[kind];
    const p = READY[kind] = idx().then(() => { const im = BGI[kind] || (BGI[kind] = { im: new Image() }); if (!im.p) im.p = new Promise((ok, no) => { im.im.onload = () => { im.ok = 1; ok(); }; im.im.onerror = () => { if (BGI[kind] === im) delete BGI[kind]; no(Error('背景')); }; im.im.src = D + 'bg_' + kind + (BG2 ? (kind === 'tz' ? '3' : '2') : '') + '.webp' + V; try { IMG_GUARD.bump(im.im); } catch (e) {} });
      return Promise.all([im.p, ...(BG2 ? [] : [pk('bg_' + kind).p]), ...ws.map(w => pk(w).p), ...ws.flatMap(w => [...new Set(Object.values(IDX.who[w]).map(c => c.f).filter(Boolean))].map(f => pk(f).p))]); }); p.catch(() => {}).then(() => { READY[kind] = null; }); return p; }
  async function idleAll(kind) { const L = []; for (const w of PAIR[kind]) for (const l of 'mopf') { const c = clipOf(w, 'idle', l); if (c) for (let i = 0; i < c.n; i++) { const p = need(w, 'idle', l, i); if (p) L.push(p); } } await Promise.all(L); PAIR[kind].forEach(prime); }

  // ---------- 背景：底图＋几层会动的，合在一张小画布上，每 1/24 秒换一次 ----------
  let BC = null, BK = -1;
  function scene(kind) { const G = BGI[kind], L = IDX && (BG2 ? [] : IDX.bg[kind]), t = Math.floor(NOW() * FPS); if (!G || !G.ok || !L) return null;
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
  const CAST = []; const holdT = (A, f) => { let k = 0; if (A.hold) for (const h of A.hold) if (h[0] < f) k += h[1]; return k; };   // hold：[第几格（从 0 数）, 定住几格]
  const cf = C => { let f = Math.floor((NOW() - C.t0) * FPS); const H = ACT[C.w][C.a].hold; if (H) { let k = 0; for (const h of H) { if (f - k <= h[0]) break; k += Math.min(h[1], f - k - h[0]); } f -= k; } return f; };
  const seg = (im, B, x0, x1, u0, u1, kx, s, dy0, dy1) => {   // 把图里 [x0,x1) 这一段画到 [u0,u1)，左右两边分别下移 dy0、dy1
    const bx = B[0] * Q, by = B[1] * Q, bw = B[2] * Q, bh = B[3] * Q, a = Math.max(x0, bx), e = Math.min(x1, bx + bw); if (e - a < .5) return; const m = (u1 - u0) / (x1 - x0), sh = (dy1 - dy0) / (x1 - x0), ra = im.width / bw;
    ctx.save(); ctx.transform(m, sh, 0, 1, u0 + (a - x0) * m, dy0 + (a - x0) * sh); ctx.drawImage(im, (a - bx) * ra, 0, (e - a) * ra, im.height, 0, by, e - a, bh); ctx.restore(); };
  function put(C, l, f, op) { const q = cell(C.w, C.a, l, f); if (!q) return; const im = q.bm, B = q.b, w = C.warp; ctx.save(); ctx.globalCompositeOperation = op; if (ACT[C.w][C.a].bleed && l !== 'm') { ctx.translate(-14, -9); ctx.scale(1308 / 1280, 738 / 720); }   // 整屏的云、光往外撑一点，四边不露底
    if (!w) ctx.drawImage(im, B[0] * Q, B[1] * Q, B[2] * Q, B[3] * Q);
    else { const a = ACT[C.w][C.a], [dx, dy] = w; seg(im, B, -200, a.xa, -200, a.xa, 0, 0, 0, 0); seg(im, B, a.xa, a.xb, a.xa, a.xb + dx, 0, 0, 0, dy); if (a.one) seg(im, B, a.xb, 1700, a.xb + dx, 1700 + dx, 0, 0, dy, dy); else seg(im, B, a.xb, 1280, a.xb + dx, 1280, 0, 0, dy, dy); }
    ctx.restore(); }
  const OP = { k: 'source-over', p: 'screen', f: 'screen', o: 'source-over', x: 'source-over', r: 'source-over', m: 'source-over' };
  let UB = 1;   // 人物压到几成亮
  // ---------- 用画好的件、按时间带着动的招（每一帧都是新位置，跟着屏幕刷新走，不受 24 格限制） ----------
  const FXI = {}, FXL = { shan: ['m1', 'm2', 'm3', 'm4', 'm5', 'g1', 'g2', 'g3', 'g4', 'g5', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'pan', 'mai'] };
  const fxLoad = k => Promise.all(FXL[k].map(n => { const id = k + '/' + n; let q = FXI[id]; if (!q) { q = FXI[id] = { im: new Image() }; q.p = new Promise(r => { q.im.onload = () => { q.ok = 1; r(); }; q.im.onerror = () => { delete FXI[id]; r(); }; }); q.im.src = 'r1840/fx/' + id + '.webp' + V; } return q.p; }));
  const fxi = id => { const q = FXI[id]; return q && q.ok ? q.im : null; };
  const sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }, sg = (t, a, b) => cl((t - a) / (b - a), 0, 1), out3 = v => 1 - Math.pow(1 - cl(v, 0, 1), 3), back = v => { v = cl(v, 0, 1); const c = 1.35, q = v - 1; return 1 + (c + 1) * q * q * q + c * q * q; };
  // 一座山：从地线往上长。x、y＝山脚中点，s＝多大，up＝长出几成（可略过头），gl＝金线多亮，gy＝金线从山脚亮到几成高
  function hill(k, x, y, s, up, gl, gy = 1, al = 1) { const m = fxi('shan/m' + k), g = fxi('shan/g' + k); if (!m || up <= .01 || al <= .01) return; const w = 560 * s, h = 720 * s, top = 720 * [.689, .514, .333, .192, .07][k - 1], full = (720 - top) * s, dy = full * (1 - up);
    ctx.save(); ctx.globalAlpha *= al; ctx.beginPath(); ctx.rect(x - w / 2, y - h * 1.2, w, h * 1.2); ctx.clip(); ctx.drawImage(m, x - w / 2, y - h + dy, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * .55; ctx.drawImage(m, x - w / 2, y - h + dy, w, h); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'source-over';
    if (gl > .02 && g) { ctx.globalCompositeOperation = 'lighter'; const cut = y - full * gy + dy; if (gy < 1) { ctx.beginPath(); ctx.rect(x - w / 2, cut, w, y - cut + 2); ctx.clip(); } for (let q = gl; q > .01; q -= 1) { ctx.globalAlpha = al * Math.min(1, q); ctx.drawImage(g, x - w / 2, y - h + dy, w, h); } } ctx.restore(); }
  function disc(id, x, y, r, rot, al, sq = .34) { const im = fxi(id); if (!im || al <= .01 || r < 2) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, al); ctx.translate(x, y); ctx.scale(1, sq); ctx.rotate(rot); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore(); }
  const PATH = i => { const k = i / 4; return [545 + 330 * k, 668 - 26 * Math.sin(k * 3.1) - 22 * k]; };   // 五座山的脚，从她跟前一路到三个人跟前
  function shan(C, front) { const t = NOW() - C.t0, dx = C.warp ? C.warp[0] : 0, cx = 1085 + dx, cy = 632; if (t < 0) return;
    const T0 = .3, DT = .15, boom = 59 / 24, near3 = [[3, cx - 175, 702, .37], [5, cx - 10, 600, .56], [4, cx + 105, 708, .36]], wrap = 1.32, shut2 = 43 / 24;
    if (!front) {
      // 她脚下的山纹盘
      disc('shan/pan', 415, 662, 40 + 165 * out3(t / .5), t * .5, .95 * sm(t / .25) * (1 - sm(sg(t, 2.7, 3.35))));
      // 地脉：金线从她脚下一路亮过去，跟着浪头走
      const mai = fxi('shan/mai'), k = sm(sg(t, .18, 1.2)), off = 1 - sm(sg(t, 2.5, 3.1)); if (mai && k > 0 && off > 0) { const x0 = 420, len = cx - 420; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= off * (.75 + .25 * Math.sin(t * 9)); ctx.beginPath(); ctx.rect(x0, 560, len * k, 160); ctx.clip(); ctx.drawImage(mai, 0, 0, 1600, 200, x0, 618, len, 78); if (k < 1) { ctx.globalAlpha *= .9; ctx.drawImage(mai, 0, 0, 1600, 200, x0, 618, len, 78); } ctx.restore(); }
      // 敌人脚下的山纹盘
      disc('shan/pan', cx, cy + 14, 70 + 225 * out3(sg(t, 1.15, 1.7)) + 60 * out3(sg(t, boom, boom + .4)), -t * .6, (t < boom ? sm(sg(t, 1.12, 1.4)) * (1 + .8 * sm(sg(t, 1.9, 2.4))) : 1.6 * (1 - sm(sg(t, boom + .1, boom + .75)))));
      // 五座山跑过去：一座没落完，下一座已经起来
      for (let i = 0; i < 5; i++) { const a = T0 + i * DT, [x, y] = PATH(i), up = back(sg(t, a, a + .28)) * (1 - Math.pow(sg(t, a + .62, a + 1.1), 2)), s = .29 + .045 * i; hill([1, 2, 3, 2, 4][i], x + dx * i / 4, y, s, up, 1.5 * Math.exp(-Math.pow((t - a - .2) / .16, 2)) + .35); }
      const [k5, x, y, s] = near3[1]; ring(k5, x, y, s, 1, 0, 22); }
    else { ring(near3[0][0], near3[0][1], near3[0][2], near3[0][3], 0, 62, 0); ring(near3[2][0], near3[2][1], near3[2][2], near3[2][3], 2, -46, 0);
      // 合山崩开：六张连着放，两张之间短短接一下
      const q = (t - boom + .03) * 13.5; if (q >= 0 && q < 8) { const i = Math.min(5, Math.floor(q)), f = q - Math.floor(q), z = 215 + 125 * out3(q / 4), one = (j, al) => { const im = fxi('shan/x' + (j + 1)); if (im && al > .01) { ctx.save(); ctx.globalAlpha *= al; ctx.drawImage(im, cx - 25 - z, 520 + 26 * Math.max(0, q - 2.5) - z, z * 2, z * 2); ctx.restore(); } }; if (q < 6) { one(i, i === 5 ? 1 - f : 1 - sm((f - .55) / .45) * (i < 5 ? 1 : 0)); if (i < 5) one(i + 1, sm((f - .4) / .6)); } } }
    // 围住三个人的山：依次顶起，43 格一合，金线从山脚亮到山顶，59 格一起崩开
    function ring(kk, x, y, s, i, sx, sy) { const a = wrap + [0, .09, .18][i], up = back(sg(t, a, a + .32)), c = sm(sg(t, shut2 - .16, shut2)), sh = t > 2.05 && t < boom ? Math.sin(t * 70 + i) * 1.6 * sg(t, 2.05, boom) : 0, al = t < boom ? 1 : 1 - sg(t, boom, boom + .07); hill(kk, x + sx * c + sh, y + sy * c, s, up, t < shut2 ? .5 + 1.2 * Math.exp(-Math.pow((t - a - .2) / .14, 2)) : .6 + 1.9 * sm(sg(t, shut2, boom)), t < shut2 ? 1 : .12 + .88 * sm(sg(t, shut2, boom - .1)), al); } }
  const FX = { shan };
  function layers(front) { for (const C of CAST) { const n = ACT[C.w][C.a].n, f = cl(cf(C), 0, n - 1), A = ACT[C.w][C.a], W0 = WHO[C.w];
      if (!front) { ahead(C.w, C.a, f);
        if (CAST[0] === C) {   // 次序跟原片一样：先把战场压暗，再铺天幕（天幕本身不压），两个人的山、光、碎片都画在天幕上面
          let k = 1; for (const c of CAST) { const a = ACT[c.w][c.a]; if (a.dimT) k = Math.min(k, Math.max(CAST.length > 1 ? .06 : 0, lerpT(a.dimT, cl(cf(c), 0, a.n - 1) + 1, 1))); } if (k < .998) { ctx.fillStyle = `rgba(3,3,10,${(1 - k).toFixed(3)})`; ctx.fillRect(-30, -30, W + 60, H + 60); }   // 暗场表：[第几格, 场景剩几成亮]
          const c = skyOf(); if (c) { const a = ACT[c.w][c.a], i = cl(cf(c), 0, a.n - 1), T = a.sky || [14, 18], al = a.skyT ? lerpT(a.skyT, i + 1, 1) : (T[2] || 1) * Math.min(1, (i + 1) / T[0], (a.n - i) / T[1]); if (al > .01 && cf(c) >= 0) { ctx.save(); ctx.globalAlpha *= al; put(c, 'k', i, 'source-over'); ctx.restore(); } } }
        const o = clipOf(C.w, C.a, 'o'), d = o && o.dim && o.dim[f]; if (d) { ctx.fillStyle = `rgba(${d[1]},${d[2]},${d[3]},${d[0]})`; ctx.fillRect(-30, -30, W + 60, H + 60); }
        if (C.w === 'jl' && C.a === 's2' && !A.dimT) { const k = lerpT(DIMJ, f + 1, 1); if (k < .998) { ctx.fillStyle = `rgba(0,0,0,${(1 - k).toFixed(3)})`; ctx.fillRect(-30, -30, W + 60, H + 60); } } }
      if (A.fx) { ctx.save(); FX[A.fx](C, front); ctx.restore(); continue; } const ob = A.oBack && f + 1 >= A.oBack; let L = front ? W0.front : W0.back; if (ob) L = front ? L.filter(l => l !== 'o') : A.skyT ? ['o', ...L] : [...L, 'o']; for (const l of L) { const g = A.soft && l === 'f' ? f + 1 - A.hit[0] : 0; ctx.save(); if (g > 0 && g < 14) ctx.globalAlpha *= g < 8 ? A.soft : A.soft + (1 - A.soft) * (g - 7) / 7; put(C, l, f, OP[l]); ctx.restore(); } } }   // soft：炸开那一下只亮两格，后面人前的光压低，别把三个人盖成一片白

  // ---------- 画人 ----------
  const bob = (w, i) => (w === 'zd' ? -1 : -1) * 6.67 * Math.sin(2 * Math.PI * i / 96);   // 待机上下浮动，受击、散掉从任意一格切进来时把高度差慢慢收掉
  const st = u => u._r1840s || (u._r1840s = { t0: NOW() - Math.random() * 3.9, base: 0 });
  function idleF(s) { if (s.seek) { const k = (NOW() - s.seek.t0) / s.seek.T; if (k >= 1) return 0; return ((s.seek.from + s.seek.d * ez(k)) % 96 + 96) % 96; } return ((NOW() - s.t0) * FPS) % 96; }
  function near(u, a, i, x, y, al) { const w = u._r1840; for (const l of WHO[w].near) { const q = cell(w, a, l, i); if (!q) continue; const B = q.b; ctx.save(); if (al < 1) ctx.globalAlpha *= al; ctx.globalCompositeOperation = OP[l]; ctx.drawImage(q.bm, x + B[0] * Q - WHO[w].at[0], y + B[1] * Q - WHO[w].at[1], B[2] * Q, B[3] * Q); ctx.restore(); } }
  function draw(u, orig) { const w = u._r1840, s = st(u), t = NOW(), x = u.x + (u.ox || 0), y = u.y + (u.oy || 0); u.h = WHO[w].h;
    if (u.alive) { const k = u.key, hu = u.hurt, h0 = u.h; u.key = '__r627m_none'; u.hurt = 0; try { orig.call(this, u); } finally { u.key = k; u.hurt = hu; u.h = h0; } s.dead = 0; }
    const C = CAST.find(c => c.u === u);
    const sash = (f, n) => { if (w !== 'zd') return; const al = Math.max(1 - f / 6, (f - n + 10) / 8), g = al > .02 && cell(w, 'idle', 'o', 0); if (g) { const B = g.b; ctx.save(); ctx.globalAlpha *= Math.min(1, al); ctx.drawImage(g.bm, x + B[0] * Q - WHO[w].at[0], y + B[1] * Q - WHO[w].at[1], B[2] * Q, B[3] * Q); ctx.restore(); } };   // 镇地使的沙带：起手化开、收手聚回来，不突然没了
    if (!u.alive) { if (!s.dead) { s.dead = t; s.dy = bob(w, idleF(s)); s.hit = 0; sfx(w, 'down', .85); } const f = Math.floor((t - s.dead) * FPS); if (f >= 48) { if (!s.gone) { s.gone = 1; wipe(w, 'down'); } return; }
      ahead(w, 'down', f); if (!has0(w, 'down', f)) { near(u, 'idle', Math.floor(idleF(s)), x, y, 1); return; } near(u, 'down', f, x, y + s.dy * (1 - ez(f / 10)), 1); return; }
    const D0 = !C && CAST.find(c => ACT[c.w][c.a].duo === w); if (D0) { const n = ACT[D0.w][D0.a].n; sash(cl(cf(D0), 0, n - 1), n); s.ph = u.hurt; return; }   // 合体技：两个人都画在同一层里
    if (C) { const f = cl(cf(C), 0, ACT[w][C.a].n - 1), q = cell(w, C.a, 'm', f) || cell(w, 'idle', 'm', 0); if (q) { const B = q.b; ctx.drawImage(q.bm, x + B[0] * Q - WHO[w].at[0], y + B[1] * Q - WHO[w].at[1], B[2] * Q, B[3] * Q); }
      if (!clipOf(w, C.a, 'o')) sash(f, ACT[w][C.a].n);
      s.ph = u.hurt; return; }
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
  async function pre(w, a) { const L = []; if (ACT[w][a].fx) L.push(fxLoad(ACT[w][a].fx)); for (const l of 'kmropxf') for (let i = 0; i < 4; i++) { const p = need(w, a, l, i); if (p) L.push(p); } await within(Promise.all(L), 1500); }
  function start(u, a, P, delay) { const w = u._r1840, A = ACT[w][a], b = BT(); let warp = null;
    if (A.one && P) { const dx = P.x - HOME[0][0], dy = Math.min(P.y - HOME[0][1], A.dyMax || 99); if (Math.abs(dx) + Math.abs(dy) > 2) warp = [dx, dy]; }
    else if (A.xb) { const hs = b.heroes || [b.P]; if (hs.length > 1) { const dx = hs.reduce((s, h) => s + h.x, 0) / hs.length - 1090; if (Math.abs(dx) > 14) warp = [cl(dx, A.xa - A.xb + 60, 90), 0]; } }
    const C = { u, w, a, t0: NOW() + (delay || 0), warp, P, g: new Map() }; CAST.push(C); st(u).seek = null; if (a !== 'atk' || 1) setTimeout(() => { if (CAST.includes(C)) sfx(w, a, a === 'atk' ? .7 : .85); }, (delay || 0) * 1e3); return C; }
  function hurt(C, P, part) { if (!P || !P.alive) return; let g = C.g.get(P); if (!g) { const r = dmgCalc(C.u, P, C.k, .06); g = { d: r.d * (C.s || 1) * H0.guard(P), crit: r.crit }; C.g.set(P, g); } const b = BT(), q0 = b.quietCrit; b.quietCrit = true; if (!C.one) b._aoe = 1; try { applyDamage(P, Math.max(1, Math.round(g.d * part)), g.crit); } finally { b._aoe = 0; b.quietCrit = q0; } }
  async function until(C, f) { const b = BT(), t = C.t0 + (f - 1 + holdT(ACT[C.w][C.a], f - 1)) / FPS; while (BT() === b && NOW() < t) await nextFrame(); return BT() === b; }
  async function run(C) { const b = BT(), A = ACT[C.w][C.a]; C.one = A.one; const ev = [];
    if (A.rise) { const hs = (b.heroes || [b.P]).slice(), bk = hs.length > 2 ? hs.slice().sort((p, q) => p.y - q.y)[0] : null, L = hs.filter(h => h !== bk).sort((p, q) => p.x - q.x), O = [L[0], bk || L[1], bk ? L[1] : null]; A.rise.forEach((f, i) => ev.push([f, () => { const h = O[i]; hurt(C, h, A.wr); S.shake = Math.max(S.shake || 0, 4); }])); }
    A.hit.forEach((f, i) => ev.push([f, () => { const part = A.w ? A.w[i] : 1; if (A.one) hurt(C, C.P, part); else for (const P of heroes(b)) hurt(C, P, part); S.shake = Math.max(S.shake || 0, A.sk ? A.sk[i] : A.one ? 3 + 3 * part : 4 + 5 * part); }])); ev.sort((p, q) => p[0] - q[0]);
    try { for (const [f, fn] of ev) { if (!await until(C, f)) return; fn(); } await until(C, A.n + 1); } finally { const i = CAST.indexOf(C); if (i >= 0) CAST.splice(i, 1); unhold(C.u); wipe(C.w, C.a); } }
  async function perform(e, b, a, P) { const w = e._r1840, A = ACT[w][a]; await Promise.all([pre(w, a), settle(e)]); if (BT() !== b || !e.alive) return true; if (A.one && !P) { const hs = heroes(b); P = hs[Math.floor(Math.random() * hs.length)]; } const T = SHOUT[w][a]; if (T) { const t1 = NOW(); while (BT() === b && NOW() < sayTo && NOW() - t1 < 1.6) await nextFrame(); if (BT() !== b || !e.alive) return true;   // 前一句快说完了就等一等
       const k = e._sh40 || (e._sh40 = {}); k[a] = (k[a] || 0) + 1; if (a === 's1' && k[a] === 1) speak(w, 2, 1); else setTimeout(() => { if (BT() === b && e.alive) speak(w, T, 1); }, 250); } big(w, a); const C = start(e, a, P); C.k = A.k; const h0 = b._cineHide; if (!A.one || A.cine) b._cineHide = 1; try { await run(C); } finally { b._cineHide = h0; } return true; }   // 群招把顶栏收起来，月亮、日头、穹顶才不被挡（跟我方大招一样）
  async function he(e, b) { const J = HE[b._r1840]; if (J.duo) { b._duo = b._duo == null ? Math.floor(Math.random() * J.duo.length) : (b._duo + 1) % J.duo.length; const q = J.duo[b._duo]; if (await duo(b, q[0], q[1])) return true; }   // 三个合体技轮着放，第一个随机
     const [x, y] = [J.a, J.b].map(q => ({ u: b.enemies.find(u => u.alive && u._r1840 === q[0]), w: q[0], a: q[1], d: q[2] })); await Promise.all([pre(x.w, x.a), pre(y.w, y.a), settle(x.u), settle(y.u)]); if (BT() !== b) return true;
    const h1 = b._cineHide; b._cineHide = 1; speak(x.w, 3, 1); await sleep(1650); if (BT() !== b) return true; speak(y.w, 3, 1); await sleep(1750); if (BT() !== b) return true; speak('he', b._r1840, 1); H0.big(ACT[x.w][x.a].t + ' · ' + ACT[y.w][y.a].t, '#ffe9b8', 66); await sleep(900); b._cineHide = h1; if (BT() !== b) return true;
    const C1 = start(x.u, x.a, null, x.d / FPS), C2 = start(y.u, y.a, null, y.d / FPS); C1.k = ACT[x.w][x.a].k; C2.k = ACT[y.w][y.a].k; C1.s = C2.s = J.k; const h0 = b._cineHide; b._cineHide = 1; try { await Promise.all([run(C1), run(C2)]); } finally { b._cineHide = h0; } return true; }
  // 合体技（一整套画在一起的）：ACT[主位][招] 写 duo:'另一位'；HE[哪一对].duo=[主位, 招] 有了就用它，没有就还放旧的两招接着放
  async function duo(b, w, a) { const A = ACT[w][a], f = q => b.enemies.find(u => u.alive && u._r1840 === q), x = f(w), y = f(A.duo); if (!x || !y) return false; await Promise.all([pre(w, a), settle(x), settle(y)]); if (BT() !== b) return true;
    const h0 = b._cineHide; b._cineHide = 1; try { speak(w, 3, 1); await sleep(1650); if (BT() !== b) return true; speak(A.duo, 3, 1); await sleep(1750); if (BT() !== b) return true; speak('he', b._r1840, 1); H0.big(A.t, A.col || '#ffe9b8', 78); await sleep(500); if (BT() !== b) return true; await Promise.all([settle(x), settle(y)]);
      const C = start(x, a, null, 0); C.k = A.k; await run(C); unhold(y); } finally { b._cineHide = h0; } return true; }
  const SHOUT = { sl: { s1: 5, s3: 6 }, jl: { s1: 5, s3: 6 }, st: { s1: 5, s2: 6, s3: 7 }, zd: { s1: 5, s2: 6, s3: 7 } };
  let FORCE = null;
  async function ai(e, b) { const w = e._r1840; if (!w || !b._r1840) return false; e.pose = null; if (!heroes(b).length) return true; const n = e._n40 = (e._n40 || 0) + 1; b._he40 = (b._he40 || 0) + 1; const both = b.enemies.filter(u => u.alive && u._r1840).length > 1, q = WHO[w].seq; let a = q[(n - 1) % q.length];
    if (FORCE) { a = FORCE.a; const P = FORCE.i != null ? (b.heroes || [b.P])[FORCE.i] : null, f = FORCE; FORCE = null; try { return ACT[f.w] && ACT[f.w][f.a] && ACT[f.w][f.a].duo ? await duo(b, f.w, f.a) : f.a === 'he' ? await he(e, b) : await perform(b.enemies.find(u => u._r1840 === f.w && u.alive) || e, b, f.a, P); } catch (er) { console.warn('R1840 出招', er); CAST.length = 0; return true; } }
    try { if (both && b._he40 >= (b._heN ? 7 : 4)) { b._he40 = 0; b._heN = 1; e._n40--; return await he(e, b); } return await perform(e, b, a); } catch (er) { console.warn('R1840 出招', er); CAST.length = 0; e.ox = e.oy = 0; return true; } }

  // ---------- 挂上去 ----------
  drawUnit = (o => function (u) { const b = IN(); if (!b || !u) return o.apply(this, arguments);
    const go = () => { if (u._r1840 && IDX) return draw.call(this, u, o);
      let s = 0; for (const C of CAST) if (ACT[C.w][C.a].lift && C.P === u) s -= lerpT(ACT[C.w][C.a].lift, cl(cf(C), 0, 155) + 1, 1) * Q; if (s < -.3) { ctx.save(); ctx.translate(0, s); try { return o.apply(this, arguments); } finally { ctx.restore(); } } s = 0; for (const C of CAST) if (ACT[C.w][C.a].sink) s = sinkAt(cf(C) + 1) * (u.y < 550 ? .75 : 1); if (!s) return o.apply(this, arguments); ctx.save(); ctx.translate(0, s); try { return o.apply(this, arguments); } finally { ctx.restore(); } };
    // 挨打闪白：一次最多 0.08 秒，连着挨打半秒内只闪一次，看得清人（只管这两场）
    if (u.side === 'hero' && u.hurt > .5) { const t = NOW(), q = u._w40 || (u._w40 = { t: -9 }); if (t - q.t > .5) q.t = t; if (t - q.t > .08) { const h = u.hurt; u.hurt = .49; try { return lit(); } finally { u.hurt = h; } } }
    return lit(); function lit() { if (UB > .985) return go(); ctx.save(); ctx.filter = `brightness(${UB.toFixed(2)})`; const e0 = ctx.ellipse, own = Object.prototype.hasOwnProperty.call(ctx, 'ellipse'); if (CAST.some(c => ACT[c.w][c.a].litT)) ctx.ellipse = function (x, y, rx, ry, ...q) { const sh = this.fillStyle === 'rgba(0, 0, 0, 0.4)'; return e0.call(this, x, y, sh ? .01 : rx, sh ? .01 : ry, ...q); };   // 光柱里脚下那块黑影子会显成一块灰斑，这时不画
      try { return go(); } finally { if (own) ctx.ellipse = e0; else delete ctx.ellipse; ctx.restore(); } } })(drawUnit);
  drawFx = (o => function (l) { const b = IN(), L = l || 0; if (b && L === 0 && IDX) { drawBg(b); layers(false); UB = 1; for (const C of CAST) if (C.w === 'jl' && C.a === 's2' && !ACT.jl.s2.dimT) UB = lerpT(DIMJ, cl(cf(C), 0, 95) + 1, 2); for (const C of CAST) { const T = ACT[C.w][C.a].litT; if (T) UB = Math.min(UB, Math.max(CAST.length > 1 ? .35 : 0, lerpT(T, cl(cf(C), 0, 155) + 1, 1))); } } if (b && L === 1) layers(true); return o.apply(this, arguments); })(drawFx);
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
      setTimeout(() => { try { if (BT() && BT()._r1840) BGM29.audition('lib_r1840_sishi'); } catch (e) {} }, 30);   // 四使专用战斗曲（小云雀）
      const b = BT(); b._r1840 = kind; for (const u of b.enemies) if (u._r1840) { const Z = WHO[u._r1840]; u.x = Z.at[0]; u.y = Z.at[1]; u.h = Z.h; } BK = -1; sayTo = 0;
      const tips = b.enemies.map(u => u._p40).filter(Boolean); await fadeIn(200); (async () => { const [f, k] = PAIR[kind], cover = () => { try { return !!b.__warm || (window.LOADING_SHOWN && LOADING_SHOWN() > 0); } catch (e) { return false; } }; const t1 = NOW(); while (BT() === b && cover() && NOW() - t1 < 40) await sleep(100);   // 加载画面还盖着时不开口
        await sleep(500); if (tips.length && BT() === b) { tip(tips.length > 1 ? '雷火珠、青木珠一起亮了：两位神使攻防、气血都降了近四成' : tips[0]); await sleep(3300); }   // 提示框和字幕在同一处，先提示、后开口
        if (BT() !== b) return; const d = speak(k, 1); await sleep(d * 1e3 + 250); if (BT() === b && !CAST.length) speak(f, 1); })();
      win = await pr; S.scene = drawMap; if (win === 'flee') win = false; else if (win !== true) { win = false; try { partyRevive(.3); } catch (e) {} } }
    catch (e) { console.warn('R1840 战斗', e); S.scene = drawMap; } finally { FIGHT = 0; CAST.length = 0; world.locked = lk; if (!BT()) dropAll(); } return win; }

  try { const T = window.BGM_LIB && BGM_LIB.tracks; if (T) T.lib_r1840_sishi = { no: '四使', name: '四使 · 战斗', group: '戊 · 战斗', kind: 'bgm', file: 'r1840/bgm/sishi_2.mp3', vol: .74, desc: '小云雀', dur: 57 }; } catch (e) {}

  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const r = o.apply(this, arguments);
    try { const T = window.BGM29 && BGM29.T; if (T && cfg && !cfg.r1840 && !cfg.boss && !cfg.normalBgm && AUD.want === T.battle && BGM_LIB.tracks.lib_r1840_sishi && Math.random() < 1 / 6) BGM29.audition('lib_r1840_sishi'); } catch (e) {} return r; })(startBattle);
  window.R1840B = { fight, warm, WHO, ACT, HE, BASE, CAST, cf, speak, VO, force: (w, a, i) => { FORCE = { w, a, i }; }, stat: () => ({ mem: Math.round(bytes() / 1e5) / 10, n: FR.size, dec, pk: Object.keys(PK) }), idle: idleAll, st, drop: dropAll };
})();
