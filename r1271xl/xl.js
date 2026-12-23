// ================= R1271 · 叶孤星「星落」「星落·无上境」（作者 12-23 下午全部重想）=================
// 作者原话：「前期是漫天繁星落下几颗星星，后期是漫天繁星落下无数繁星，然后星辰冲击力，每一颗星辰是有光感的，甚至有不同颜色的」「光感起码要借助神乐的技能，还有点星的那种光」。
// 图 = Codex R1071 分层逐帧（光层黑底加色、碎石透明底），一层一层在这里拼：天暗下来、满天繁星 → 几颗亮起来 → 由远到近落下来 → 砸进敌阵，光把地面和人照亮。
//   c_<色>.webp 每色一张（星身 / 星尾 / 亮起 / 落地后 / 落地前），stone 碎石，big 最重一颗；bback / bfront / bstone / ember 是满屏的，逐帧 webp 接成一个 .bin 边播边解。
// 12-23 傍晚第二版：作者「棒棒糖」「天空都不出现法阵」「一点锋利感都没有，星光是有冲击力的、有棱角的」→ 天上先凝出一座星阵（R1073），星从阵里一颗颗刺出来（R1074 锋利的星光，照开场流星 + 点星那颗星画），砸到地上炸成光刺。
// 只换画面和声音：数值、耗蓝、学会条件、喊招都不动，伤害仍走 R854.star。退回上一版：网址加 ?xl=r1224。
// 试招：R1271XL.test('xl', 3)、R1271XL.test('ws', 3)
(() => {
  'use strict';
  let ver = null; try { ver = new URLSearchParams(location.search).get('xl') || localStorage.getItem('xl_ver'); } catch (e) {}
  if (window.R1271XL || ver === 'old' || ver === 'r1224' || typeof skXingluo !== 'function' || typeof addFx !== 'function') return;
  const DIR = 'r1271xl/', V = '?v=1', FPS = 24, CO = ['lan', 'jin', 'qing', 'hong', 'zi', 'bai'], IMGS = CO.map(c => 'c_' + c).concat('stone', 'big', 'sky1', 'sky2', 'sky3'), FILMS = ['bburst', 'bstone', 'ember', 'zhen', 'wzhen'];
  const cl = x => Math.max(0, Math.min(1, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, q) => a + (b - a) * q, snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };

  // ---------- 图：先拉到内存（压缩的），开打轮到自己时才解开，用完就放 ----------
  let M = null, got = 0, busy = false; const SRC = {}, BMP = {}, JOB = {}, REEL = {};
  const all = k => IMGS.map(n => n + '.webp').concat((k === 'ws' ? ['wzhen', 'bburst', 'bstone', 'ember'] : k === 'xl' ? ['zhen', 'ember'] : FILMS).map(n => n + '.bin')), full = k => !!M && all(k).every(f => SRC[f]);   // 两招各下各的：无上境那座阵大，用不到就不下
  async function load(n = 3, k) {
    if (busy || full(k)) return; busy = true; const get = async f => { const r = await fetch(DIR + f + V); if (!r.ok) throw Error(r.status + ' ' + f); return r; };
    try { if (!M) M = await (await get('meta.json')).json(); const q = all(k).filter(f => !SRC[f]); await Promise.all(Array.from({ length: n }, async () => { while (q.length) { const f = q.shift(); for (let k = 0; k < 4; k++) { try { SRC[f] = f.endsWith('.bin') ? await (await get(f)).arrayBuffer() : await (await get(f)).blob(); got++; break; } catch (e) { if (k === 3) console.warn('R1271', f, e); else await new Promise(r => setTimeout(r, 500 * (k + 1))); } } } })); } catch (e) { console.warn('R1271', e); } busy = false; }
  const open = n => { if (BMP[n] || JOB[n] || !SRC[n + '.webp']) return JOB[n]; const tk = JOB[n] = createImageBitmap(SRC[n + '.webp']).then(b => { if (JOB[n] !== tk) { b.close(); return; } BMP[n] = b; JOB[n] = null; }, () => { JOB[n] = null; }); return tk; };
  const has = L => L.every(n => BMP[n]), shut = () => { cell.lite = false; for (const k in DOT) delete DOT[k]; for (const n of IMGS) { JOB[n] = null; if (BMP[n]) { BMP[n].close(); BMP[n] = null; } } for (const n in REEL) { for (const b of REEL[n].values()) if (b && b.close) b.close(); delete REEL[n]; } };
  // 胶片：手里只留正在放的和接下来要用的几张
  function want(n, L) { const F0 = n.split('@')[0], T = M.film[F0], B = SRC[F0 + '.bin'], R = REEL[n] || (REEL[n] = new Map()); if (!B) return R; for (const [j, v] of R) if (j !== R.last && !L.includes(j)) { if (v && v.close) v.close(); R.delete(j); } for (const j of L) if (T[j] && !R.has(j)) { R.set(j, 0); createImageBitmap(new Blob([new Uint8Array(B, T[j][0], T[j][1])], { type: 'image/webp' })).then(b => { if (REEL[n] === R && R.has(j)) R.set(j, b); else b.close(); }).catch(() => {}); } return R; }
  const run6 = (i, len, loop) => Array.from({ length: 7 }, (_, k) => loop ? (i + k) % len : i + k), cue = (n, i) => want(n, run6(i, M.film[n].length));
  function put(n, i, L, x, y, sx, sy, ax, ay, a, op) { const T = M.film[n.split('@')[0]]; if (i < 0 || i >= T.length) return; const R = want(n, L); if (R.get(i)) R.last = i; const j = R.last, b = j != null && R.get(j), q = b && T[j]; if (!b || a <= .004) return; ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = op; ctx.translate(x, y); ctx.scale(sx, sy); ctx.drawImage(b, q[2] - ax, q[3] - ay, q[4], q[5]); ctx.restore(); }
  function film(n, f, x, y, s, ax, ay, a, op, sx = s) { const len = M.film[n.split('@')[0]].length, i = Math.floor(f) - 1; put(n, i, run6(i, len, n.startsWith('ember')), x, y, sx, s, ax, ay, a, op); }
  // 天上的星阵：凝成 → 转 → 收。z = { n, x, y, s, sy, ax, ay, t0, fd 凝成用多久, t1 什么时候收 }
  const zi = (z, t) => { const G = M.seg[z.n], q = (t - z.t0) / z.fd; return q < 0 ? -1 : t >= z.t1 ? Math.min(G[3], G[2] + Math.floor((t - z.t1) * FPS)) : q < 1 ? Math.floor(q * G[1]) : G[1] + Math.floor((t - z.t0 - z.fd) * FPS) % (G[2] - G[1]); };
  function zhen(z, t, k, sh) { if (!z) return; const i = zi(z, t), G = M.seg[z.n]; if (i < 0) { cue(z.n, 0); return; } if (i >= G[3]) return; if (z.dim) k *= 1 - .42 * ez((t - z.dim) / .8) + .42 * ez((t - z.t1 + .75) / .4); const L = [...new Set(Array.from({ length: 9 }, (_, q) => zi(z, t + q / 32)))].filter(q => q >= 0); put(z.n, i, L, z.x, z.y, z.s, z.sy, z.ax, z.ay, k, 'lighter'); if (sh && z.g) put(z.n, i, L, z.g[0], z.g[1], z.s * .6, z.sy * .5, z.ax, z.ay, k * .26, 'lighter'); }
  // 图集里一格：p = 第几张（可带小数，光层前后两张按亮度过渡）；锚点 (ax,ay) 放到 (x,y)
  function cell(at, part, p, ax, ay, x, y, s, a = 1, rot = 0, sx = 1, solid) {
    const B = BMP[at], L = M.a[at][part]; if (!B || !L || a <= .004) return; const n = L.length, i = Math.floor(p), m = p - i; ctx.save(); if (!solid) ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s * sx, s * (cell.sy || 1)); const a0 = ctx.globalAlpha * a;
    const one = (k, w) => { const r = L[k]; if (!r || w <= .02) return; ctx.globalAlpha = a0 * w; ctx.drawImage(B, r[0], r[1], r[2], r[3], r[4] - ax, r[5] - ay, r[6], r[7]); };
    if (cell.lite) one(((m < .5 ? i : i + 1) % n + n) % n, 1); else if (solid) { one(i, 1); if (i + 1 < n) one(i + 1, m); } else { one((i % n + n) % n, part.length === 1 && s <= .13 ? 1 : 1 - m); if (part.length === 1) { if (s > .13) one((i + 1) % n, m); } else if (i + 1 < n) one(i + 1, m); }
    ctx.restore(); }
  const hat = (H, f, end) => { if (f <= H[0]) return 0; for (let i = 0; i < H.length - 1; i++) if (f < H[i + 1]) return i + (f - H[i]) / (H[i + 1] - H[i]); return H.length - 1 + .999 * cl((f - H[H.length - 1]) / (end - H[H.length - 1])); };   // 落地第几帧 → 图集第几张

  const RGB = { lan: '70,120,255', jin: '255,190,70', qing: '60,240,200', hong: '255,70,110', zi: '190,90,255', bai: '190,215,255', big: '110,170,255' }, GL = {};
  function glow(c, x, y, rr, a, k = 1) { if (a <= .01) return; let g = GL[c]; if (!g) { g = GL[c] = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d'), G = q.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, .62], [.12, .46], [.3, .24], [.55, .085], [.8, .018], [1, 0]].forEach(([p, v]) => G.addColorStop(p, `rgba(${RGB[c]},${v})`)); q.fillStyle = G; q.fillRect(0, 0, 128, 128); } ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, a); ctx.drawImage(g, x - rr, y - rr * k, rr * 2, rr * 2 * k); ctx.restore(); }

  const fig = (k, x, y, s, a, rot) => cell('big', 'born', Math.min(k, M.a.big.born.length - 1), 320, 320, x, y, s, a, rot);   // 一朵完整的星芒（天上的繁星也是它，缩小了用）

  // 飞着的星：本体一层，底下再垫一层压宽的，把那道光撑粗、撑亮
  function fly(at, part, p, ax, ay, x, y, s, a, r, L) { if (s > .13 && !cell.lite) { cell.sy = 2.6; cell(at, part, Math.floor(p), ax, ay, x, y, s, a * .5, r, L * 1.04); } cell.sy = s > .13 ? 1.25 : 2; cell(at, part, p, ax, ay, x, y, s, a, r, L); cell.sy = 1; }

  // ---------- 一颗星 ----------
  // { c 颜色, k 哪一种星(A/B/C), S 从阵里哪儿出来, T 落点, t0 开始凝, tf 动身, d 落多久, s0→s1 大小, h 炸开多大, big }
  function star(o, t, front) {
    const at = 'c_' + o.c;
    if (o.far) { if (front || t < o.tf || t > o.tf + o.d) return; const u = (t - o.tf) / o.d; fly(at, 'C', (t + o.ph) * 12, 1280, 256, mix(o.S[0], o.T[0], u), mix(o.S[1], o.T[1], u), mix(o.s0, o.s1, u), Math.sin(Math.PI * Math.min(1, u * 1.05)), Math.atan2(o.T[1] - o.S[1], o.T[0] - o.S[0]), 1.3); return; }
    if (t < o.t0 || t >= o.tf + o.d) return; const r = Math.atan2(o.T[1] - o.S[1], o.T[0] - o.S[0]), bn = o.big ? 2.1 : 1.15, N = M.a.big.born.length - 1;
    if (t < o.tf) { if (front) return; const q = (t - o.t0) / (o.tf - o.t0); glow(o.big ? 'big' : o.c, o.S[0], o.S[1], 330 * o.s0 * bn, .55 * ez(q * 2)); fig(Math.min(N, q * (N + .5)), o.S[0], o.S[1], o.s0 * bn * (o.big ? 1.5 : 1.25), 1, r); return; }
    const u = (t - o.tf) / o.d; if (front !== (u > .4)) return;
    const e = Math.pow(u, 1.9), x = mix(o.S[0], o.T[0], e), y = mix(o.S[1], o.T[1] - (o.big ? 40 : 14), e), s = mix(o.s0, o.s1, Math.pow(u, 1.6)), L = mix(.25, o.big ? 1.3 : 1.6, ez(u * 2));   // 先一点星芒，再把后面那道光一下子拉直
    glow(o.big ? 'big' : o.c, x, y, 360 * s, .5); glow(o.big ? 'big' : o.c, o.T[0], o.T[1], (o.big ? 520 : 260) * (.4 + .6 * u), .75 * u * u * u, .4);
    if (o.big) fly('big', 'S', (t + o.ph) * 12, 1600, 384, x, y, s, 1, r, L); else fly(at, o.k || 'A', (t + o.ph) * 12, 1280, 256, x, y, s, 1, r, L); }
  // 快落地时，地上先被照亮；落地：碎石和身后的光画在敌人后面，炸开的光画在敌人前面
  let P0 = { many: false };
  function crowd(L, t) { const A = []; for (const o of L) { if (o.big || o.far) continue; const f = (t - o.tf - o.d) * FPS; if (f >= 0 && f < 26) { o.k = 1 - f / 26; A.push(o); } } for (const o of A) { let n = 0; for (const q of A) if (q !== o) { const dx = (q.T[0] - o.T[0]) / 210, dy = (q.T[1] - o.T[1]) / 90, d = dx * dx + dy * dy; if (d < 1) n += (1 - d) * q.k; } const w = 1 / (1 + .62 * n); o.w = o.w == null ? w : o.w + (w - o.w) * .25; } }
  function land(o, t, front) {
    if (o.big || o.far) return; const th = o.tf + o.d, [x, y] = o.T; if (t < th) return; const f = 1 + (t - th) * FPS; if (f > 30) return; const w = o.w || 1;
    if (!front) { if (o.stone !== 0) cell('stone', 'stone', Math.min(11, hat(M.hf, f, 32)), 600, 560, x, y, o.h, 1 - ez((f - 22) / 8), 0, 1, 1); if (!cell.lite) glow(o.c, x, y, 620 * o.h, .7 * w * (1 - ez((f - 2) / 14)), .42); return; }
    if (f <= 18.9) cell('c_' + o.c, 'burst', hat(M.bf, f, 19), 640, 860, x, y, o.h * (o.fl ? 1 : 1.06), w, 0, o.fl ? -1 : 1); }
  // 最重的一颗：光刺顶到天上、铺到两边
  function boom(o, t, front) { const f = 1 + (t - o.tf - o.d) * FPS, [x, y] = o.T, s = Math.max(o.h, (y + 6) / 860), sx = Math.max(s, (1300 - x) / 960, (x + 20) / 960);
    if (f < 1) { if (f > -10) { cue('bburst', 0); cue('bstone', 0); } return; } if (f > 48) return; if (front) { glow('big', x, y - 60, 1000, .6 * (1 - ez((f - 2) / 22))); film('bburst', f, x, y, s, 960, 860, 1, 'lighter', sx); } else { glow('big', x, y, 1100, .8 * (1 - ez((f - 4) / 30)), .35); film('bstone', f + 3, x, y, s * .74, 960, 756, 1, 'source-over', s * .74); } }

  const FIELD = (() => { let r = 77; const q = () => (r = (r * 16807) % 2147483647) / 2147483647, L = []; for (let i = 0; i < 96; i++) { const y = -8 + 258 * Math.pow(q(), 1.35); L.push([q() * 1300 - 10, y, .022 + .05 * Math.pow(q(), 3) * (1 - y / 400), CO[(q() * 6) | 0], q() * 6.28, 1.2 + q() * 2.6, q()]); } return L; })();
  // 天上的繁星每颗先画好一张小图（光晕 + 星芒），之后每颗只贴一次
  const DOT = {}; function dot(c, v) { const id = c + v; if (DOT[id]) return DOT[id]; const B = BMP.big, L = M.a.big.born, q = L[L.length - 1]; if (!B || !q) return null; const d = document.createElement('canvas'); d.width = d.height = 96; const g = d.getContext('2d'); g.globalCompositeOperation = 'lighter'; glow(c, -999, -999, 1, .02); g.globalAlpha = .75; g.drawImage(GL[c], 8, 8, 80, 80); g.globalAlpha = 1; g.translate(48, 48); g.rotate(v * .5 - .78); const s = 96 / 640 * .95; g.scale(s, s); g.imageSmoothingQuality = 'high'; g.drawImage(B, q[0], q[1], q[2], q[3], q[4] - 320, q[5] - 320, q[6], q[7]); return DOT[id] = d; }
  function field(t, k, gone) { const n = cell.lite ? 56 : 96; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a0 = ctx.globalAlpha; for (let i = 0; i < n; i++) { const f = FIELD[i]; if (gone && f[6] < gone) continue; const a = k * cl((t - .15 - f[6] * .35) * 4) * (.55 + .45 * Math.sin(f[4] + t * f[5])); const d = dot(f[3], i & 3), w = 1000 * f[2]; if (d && a > .01) { ctx.globalAlpha = a0 * a; ctx.drawImage(d, f[0] - w / 2, f[1] - w / 2, w, w); } } ctx.restore(); film('ember@sky', 1 + (t * 9) % 48, 640, -14, -.62, 640, 720, k * .95, 'lighter', 1.05); }

  // ---------- 播放：自己走时间，顿帧时停住 ----------
  let OP = null;
  function run(P) { P0 = P;   // P = { dur, dark, stars, ev, ember }
    const b = battle, o = OP = { t: 0, b }, ev = P.ev.slice().sort((x, y) => x[0] - y[0]); let i = 0, pt = 0, done = false; const lite = window.R846Memory && R846Memory.mobile && P.stars.length > 12;
    return new Promise(res => {
      const fin = () => { if (!done) { done = true; if (OP === o) OP = null; res(); } }, live = () => OP === o && b === battle, kin = t => ez(t / .4) * (1 - ez((t - P.dur + .5) / .5));
      const bk = addFx({ life: 60, layer: 0, draw() { if (!live()) return; const t = o.t, k = kin(t); cell.lite = lite; if (P.many) crowd(P.stars, t); ctx.save(); ctx.fillStyle = `rgba(3,6,22,${(P.dark * k).toFixed(3)})`; ctx.fillRect(-900, -700, 3080, 2120); const q = t * 2, a = Math.floor(q) % 3, m = q - Math.floor(q); for (const [n, w] of [[a, 1], [(a + 1) % 3, m]]) { const B = BMP['sky' + (n + 1)]; if (B) { ctx.globalAlpha = k * w * .96; ctx.drawImage(B, -40, -30, 1360, 566); } } ctx.restore(); field(t, k, P.gone ? P.gone(t) : 0); zhen(P.zh, t, k, true);
        for (const s of P.stars) { land(s, t, false); if (s.big) boom(s, t, false); } for (const s of P.stars) star(s, t, false); cell.lite = false; } });
      addFx({ life: 60, layer: 1, update(f) { if (!live()) { f.t = f.life; bk.t = bk.life; fin(); return; } const d = Math.min(.1, Math.max(0, f.t - pt)); pt = f.t; if (b.freeze) return; o.t += d; while (i < ev.length && ev[i][0] <= o.t) { try { ev[i][1](); } catch (e) { console.warn('R1271', e); } i++; } if (o.t >= P.dur) { f.t = f.life; bk.t = bk.life; fin(); } },
        draw() { if (!live()) return; const t = o.t; cell.lite = lite; for (const s of P.stars) star(s, t, true); for (const s of P.stars) { land(s, t, true); if (s.big) boom(s, t, true); } if (P.ember && t > P.ember) { const e = t - P.ember; film('ember', 1 + (e * FPS) % 48, 640, 720, 1, 640, 720, ez(e / .5) * kin(t), 'lighter'); } cell.lite = false; }, onEnd: fin }); }); }

  // 剑尖一点星光飞上天，天上凝阵
  const up = (u, z) => ({ far: 1, c: 'bai', S: [u.x - 58, u.y - (u.h || 200) * .62], T: [z.x, z.y], t0: 0, tf: .1, d: .42, s0: .22, s1: .1, ph: 0 });
  // ---------- 星落：天上一座星阵，阵里落下来几颗 ----------
  function planXL(u, ts, hit) {
    const n = Math.max(6, Math.min(9, ts.length * 2)), L = [], ev = [], gx = ts.reduce((s, e) => s + e.x, 0) / ts.length, gy = Math.min(612, ts.reduce((s, e) => s + e.y, 0) / ts.length + 6), cnt = ts.map(() => 0);
    const z = { n: 'zhen', x: Math.max(470, Math.min(640, gx + 190)), y: 158, s: .64, sy: .6, ax: 960, ay: 300, t0: .4, fd: 1.05, g: [gx, gy - 6] }, RING = [.12, .62, .34, .86, .02, .5, .24, .74, .94];   // 从阵圈上哪儿出来
    for (let i = 0; i < n; i++) { const j = i % ts.length, e = ts[j], k = cnt[j]++, a = RING[i] * 6.283, S = [z.x + 90 + 330 * Math.cos(a), z.y + 88 * Math.sin(a)], tf = 1.62 + i * .17; L.push({ e: j, c: CO[i % 6], k: 'ABC'[i % 3], S, T: [e.x + [0, -34, 30, -18][k % 4], e.y + [0, 8, -8, 4][k % 4]], t0: tf - .34, tf, d: .46, s0: .22, s1: .5, h: .42, ph: i * .37, fl: i & 1 }); }
    // 作者 12-23 16:04：初级版不要最后那颗最大的（留给无上境，两招才有对比）。它那三份伤害并到每个敌人挨的最后一颗上
    const end = new Map(); L.forEach(s => end.set(s.e, s)); const last = L[n - 1], tb = last.tf + last.d, stars = [up(u, z)].concat(L); z.t1 = tb + .15;
    ev.push([.05, () => snd('sfx_sword_ring', .6)], [.12, () => snd('sfx_swing', .4)], [.5, () => snd('sfx_star', .6)], [.75, () => snd('sfx_wind', .4)], [1.3, () => snd('sfx_star', .45)]);
    for (const s of L) { const fin = end.get(s.e) === s; ev.push([s.tf, () => snd('sfx_swing', .34)], [s.tf + s.d, () => { snd('sfx_hit', .55); snd('sfx_boom', fin ? .7 : .34); S.shake = Math.max(S.shake || 0, fin ? 12 : 7); hit(ts[s.e], fin ? 2 : 0); }]); }
    ev.push([tb + .3, () => snd('sfx_wind', .45)], [tb + .6, () => snd('sfx_star', .3)]);
    return { P: { dur: tb + 1.45, dark: .52, stars, ev, ember: tb + .1, zh: z }, cnt }; }
  // ---------- 星落·无上境：整个天都是阵，满天繁星全落下来 ----------
  function planWS(u, ts, hit) {
    let rs = 20241223; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, L = [], ev = [], gx = ts.reduce((s, e) => s + e.x, 0) / ts.length, gy = Math.min(612, ts.reduce((s, e) => s + e.y, 0) / ts.length + 6), z = { n: 'wzhen', x: 640, y: 166, s: .72, sy: .5, ax: 960, ay: 330, t0: .4, fd: 1.3, dim: 1.7 }, T0 = 1.75;
    let t = T0, i = 0; while (t < T0 + 3.1) { const q = cl((t - T0) / 2.6), y = mix(372, 640, Math.pow(rnd(), .8)), k = (y - 372) / 268, x = rnd() < .42 ? ts[(rnd() * ts.length) | 0].x + (rnd() - .5) * 220 : mix(-60, 860, rnd()), sx = x + mix(170, 420, rnd()), d = mix(.56, .42, q); L.push({ c: CO[i % 6], k: 'ABC'[(rnd() * 3) | 0], S: [sx, mix(30, 330, rnd()) * mix(.75, 1, k)], T: [x, y], t0: Math.max(T0 - .5, t - mix(.3, .6, rnd())), tf: t, d, s0: mix(.1, .16, k), s1: mix(.2, .5, k), h: mix(.16, .38, k), ph: rnd() * 2, stone: i % 3 ? 0 : 1, fl: rnd() < .5 }); i++; t += mix(.075, .019, q); }
    for (let j = 0; j < 90; j++) { const q = Math.pow(rnd(), .7), tf = T0 - .1 + q * 3.3, x = rnd() * 1250; L.push({ far: 1, c: CO[j % 6], S: [x + 110 + rnd() * 120, -30 + rnd() * 110], T: [x, 300 + rnd() * 66], t0: tf - .01, tf, d: .42 + rnd() * .2, s0: .07, s1: .12 + rnd() * .08, h: .1, ph: rnd() * 2 }); }   // 天边也在落，远得只剩一道道光
    L.sort((a, b) => a.T[1] - b.T[1]); const wave = (tt, v, sh) => ev.push([tt, () => { snd('sfx_boom', v); snd('sfx_star', .3); S.shake = Math.max(S.shake || 0, sh); for (const e of ts) hit(e, false); }]); wave(T0 + 1, .5, 8); wave(T0 + 1.9, .7, 11); wave(T0 + 2.75, .9, 14);
    ev.push([.05, () => snd('sfx_sword_ring', .7)], [.12, () => snd('sfx_swing', .5)], [.5, () => snd('sfx_star', .6)], [.8, () => snd('sfx_wind', .5)], [1.2, () => snd('sfx_star', .6)]); for (let q = 0; q < 14; q++) ev.push([T0 + .45 + q * .2, () => { snd(q % 3 ? 'sfx_hit' : 'sfx_boom', mix(.18, .42, q / 14)); S.shake = Math.max(S.shake || 0, 3 + q * .4); }]);
    const big = { big: 1, S: [z.x + 20, z.y], T: [gx, gy], t0: T0 + 2.75, tf: T0 + 3.6, d: .48, s0: .32, s1: 1, h: 1.15, ph: 0 }, tb = big.tf + big.d, R2 = [[-250, -40, 'zi'], [230, -56, 'jin'], [-120, 34, 'qing'], [150, 40, 'hong'], [-330, 30, 'bai'], [330, 14, 'lan']].map((a, j) => ({ c: a[2], k: 'ABC'[j % 3], S: [gx + a[0] + 300, 60 + j * 34], T: [gx + a[0], gy + a[1]], t0: big.t0 + .2 + j * .05, tf: big.tf + .03 + j * .035, d: .44, s0: .16, s1: .56, h: .6, ph: j * .3, fl: j & 1 })); z.t1 = big.tf + .05;
    ev.push([big.tf - .5, () => quiet(true)], [big.tf - .08, () => quiet(false)], [big.tf, () => snd('sfx_swing', 1)], [tb, () => { snd('sfx_boom', 1); snd('sfx_beam', .7); snd('sfx_crit', .7); S.shake = Math.max(S.shake || 0, 28); for (const e of ts) hit(e, true); S.flash = .42; S.flashColor = '#dfeaff'; }], [tb + .4, () => { snd('sfx_wind', .8); S.shake = Math.max(S.shake || 0, 10); }], [tb + .9, () => snd('sfx_star', .35)]);
    return { P: { dur: tb + 1.95, dark: .66, stars: [up(u, z)].concat(L, R2, big), ev, ember: tb + .25, many: true, zh: z, gone: t => cl((t - T0) / 3.4) }, cnt: ts.map(() => 3) }; }
  let hush = null;   // 最后一颗落下之前，全场静一下
  function quiet(on) { try { const G = [AUD.sfxGain, AUD.musicGain].filter(Boolean), t = AC.currentTime; if (on && !hush) { hush = G.map(g => [g, g.gain.value]); for (const [g, v] of hush) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(v * .15, t + .09); } } else if (!on && hush) { for (const [g, v] of hush) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + .3); } hush = null; } } catch (e) { hush = null; } }

  // ---------- 接进出招 ----------
  const until = async (ok, ms) => { const t0 = performance.now(), b = battle; while (!ok() && performance.now() - t0 < ms && battle === b) await new Promise(r => setTimeout(r, 30)); return ok() && battle === b; };
  const prev = skXingluo; let boot = false;
  skXingluo = async function (u) {
    const ws = !!window.XL_WUSHANG, ts = u && !u.ally && battle ? aliveEnemies() : []; if (!ts.length || OP) return prev.apply(this, arguments);
    const b0 = battle; boot = true; try { const kd = ws ? 'ws' : 'xl'; if (!full(kd)) { load(4, kd); if (!await until(() => { if (!busy) load(4, kd); return full(kd); }, 20000)) return battle === b0 ? prev.apply(this, arguments) : undefined; } IMGS.forEach(open); if (!await until(() => has(IMGS), 5000)) { shut(); return battle === b0 ? prev.apply(this, arguments) : undefined; } } finally { boot = false; }
    const mult = window.XL_MULT || 2, MAIN = 3, cnt = new Map(), hit = (e, main) => { if (!e || !e.alive) return; let d = 0, crit = false; for (let i = 0; i < (main === 2 ? MAIN + 1 : main ? MAIN : 1); i++) { const r = R854.star(u, e, cnt.get(e), mult); d += r.d; crit = r.crit; } if (!main && battle.cfg && battle.cfg.sunKill) d = Math.min(d, Math.max(0, Math.ceil(e.hp) - 1)); if (d > 0) applyDamage(e, d, main ? crit : false); };
    const { P, cnt: C } = (ws ? planWS : planXL)(u, ts, hit); ts.forEach((e, i) => cnt.set(e, C[i] + MAIN));   // 总伤害不变：小星每下一份，最重那下三份（初级版并在每个敌人的最后一颗上，一共四份）
    u.pose = 'cast'; try { await run(P); } finally { u.pose = null; quiet(false); setTimeout(() => { if (!OP) shut(); }, 1500); } };

  const lendYet = () => { try { const F = S.flags || {}; return !F.xlw_seen && !F.hs_left && !F.ch2_roam; } catch (e) { return false; } };   // 开局借力那一战放的是无上境：一进游戏就悄悄先下好
  const knows = () => { try { const s = (S.hero && S.hero.skills) || []; return s.includes('xingluo2') || s.includes('pojun'); } catch (e) { return false; } };
  const top = () => { try { return /无上/.test(S.hero.realm || ''); } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const r = o.apply(this, arguments); try { if (cfg && (cfg.sunKill || cfg.xlLend)) load(4, 'ws'); else if (knows()) load(4, 'xl'); } catch (e) {} return r; })(startBattle);
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle; if (b) { if (OP || boot) return; if (b.P && !b.P.ally && b.state === 'menu' && b.menu && b.menu.sub && (full('xl') || full('ws')) && (knows() || b.cfg && b.cfg.xlLend)) IMGS.forEach(open); return; } if (!S.started || !world.map || (window.MAP_LOADING && MAP_LOADING()) || (window.IMG_GUARD && IMG_GUARD.pending > 6)) return; if (lendYet() && !full('ws')) load(1, 'ws'); else if (knows() && !full('xl')) load(1, 'xl'); else if (top() && !full('ws')) load(1, 'ws'); } catch (e) {} }, 800);
  try { R846Memory.onBattleEnd(() => { OP = null; quiet(false); shut(); }); } catch (e) {}

  async function test(k = 'xl', n = 3, bg = 'bg_night') {
    const wait = async (ok, ms) => { const t0 = performance.now(); while (!ok() && performance.now() - t0 < ms) await new Promise(r => setTimeout(r, 100)); return ok(); }, T = [['狼妖', 'm_wolf', 200], ['山魈', 'm_monkey', 230], ['树妖精', 'm_tree', 210], ['狼妖', 'm_wolf', 200], ['树妖精', 'm_tree', 210]];
    if (!battle) { try { dialog = null; world.locked = false; } catch (e) {} if (!S.hero.skills.includes('xingluo2')) S.hero.skills.push('xingluo2'); startBattle({ title: '星落试招', bg, solo: true, cannotLose: true, exp: 0, gold: 0, enemies: T.slice(0, Math.max(1, Math.min(5, n))).map(([name, key, h]) => ({ name, key, hp: 9e6, maxhp: 9e6, atk: 1, def: 4, spd: 5, h, color: '#5a6a7a' })) }); }
    load(4, k); if (!await wait(() => battle && battle.state === 'menu' && !battle.P.ally && !battle.__warm && full(k), 90000)) return '没等到出手（图 ' + got + '/' + all(k).length + '）'; battle.P.mp = Math.max(battle.P.mp, 60); if (k === 'ws') battle.cfg.xlLend = true; doHeroAction(k === 'ws' ? 'xl_wushang' : 'xingluo2'); return '放了'; }
  window.R1271XL = { run, open, has: () => has(IMGS), shut, IMGS, test, load, full, get op() { return OP; }, get M() { return M; }, planXL, planWS, BMP };
})();
