// ================= FB1223 · 院子里的花草树木动起来（作者 12-22 23:31「花草像贴图，没生机」；12-23 06:11「花草不能动……有改吗」）=================
// 真机上量过：弟子院的树冠原来只摆一两个像素，等于没动；膳堂外院、药圃的树和花圃完全是死的。这里不加图、不换图：
//   ① 弟子院（r986/court.js）摆幅加大一倍；
//   ② 膳堂外院、药圃：底图上的树冠、竹子、藤萝、花丛按小块轻轻扭动，四边不动所以没有接缝；石头、灯、墙不框进来；
//   ③ 药圃十块花圃：花叶起伏，围栏、门洞、木牌不动；膳堂外院的盆花、花槽、盆竹、灯串跟着轻摆。
// 一块一秒重画约十二次，只画看得见的，离开就放掉。关掉：网址加 ?sway1223off
(() => {
  'use strict';
  if (window.SWAY1223 || new URLSearchParams(location.search).has('sway1223off') || typeof drawBaked !== 'function') return;
  const now = () => performance.now() / 1000, gust = (t, p) => .62 + .38 * Math.sin(t * .37 + p), wob = (t, p) => Math.sin(t * 1.25 + p) + .38 * Math.sin(t * 2.6 + p * 2.1);
  if (window.R986 && R986.PL && !R986.PL.k1223) { R986.PL.k1223 = 1; for (const p of R986.PL) p.amp = Math.min(7.5, p.amp * 2.1); }

  // 底图像素坐标：左 上 右 下（底图是地图的 1.5 倍大）
  const SPOT = {
    tj_life_yard: { amp: 7, L: [[0, 60, 290, 330], [260, 150, 440, 500], [440, 40, 780, 290], [930, 70, 1380, 280], [2200, 90, 2620, 285], [2900, 10, 3480, 320], [3400, 100, 3600, 500], [0, 550, 440, 860], [3110, 540, 3600, 860], [0, 1020, 215, 1170], [0, 1590, 430, 1900], [3270, 1720, 3600, 2090], [3390, 2070, 3600, 2352], [3225, 1590, 3430, 1730], [0, 1990, 180, 2150], [3340, 1130, 3600, 1330]] },
    tj_life_garden: { amp: 6, L: [[0, 20, 340, 300], [360, 30, 740, 290], [760, 90, 1170, 300], [0, 390, 215, 810], [1310, 90, 1650, 240], [1975, 90, 2190, 255], [2400, 140, 2830, 330], [2920, 60, 3230, 290], [3250, 30, 3600, 340], [3400, 400, 3600, 800], [260, 630, 410, 780], [3190, 625, 3340, 780], [985, 575, 1075, 760], [2525, 575, 2612, 760], [20, 1000, 285, 1180], [3325, 1010, 3590, 1170], [0, 1220, 250, 1560], [0, 1690, 285, 1820], [3350, 1250, 3600, 1510], [3310, 1700, 3590, 1860], [0, 1815, 300, 2110], [3300, 1860, 3600, 2110], [130, 2170, 400, 2330], [1285, 2240, 1440, 2340], [2135, 2150, 2315, 2330], [3190, 2140, 3390, 2330]] } };
  // 一行切几段，段与段的分界各自左右挪；头尾两条分界不动
  function row(g, im, sx, y0, y1, X, D) { for (let j = 0; j < X.length - 1; j++) { const a = X[j], b = X[j + 1], a1 = a + D[j], b1 = b + D[j + 1]; if (b1 > a1) g.drawImage(im, sx + a, y0.s, b - a, y1 - y0.d, a1, y0.d, b1 - a1, y1 - y0.d); } }
  const bump = v => { const u = Math.min(1, v / .22); return u * u * (3 - 2 * u) * Math.pow(Math.max(0, 1 - v), .75); }, U5 = [0, .2, .4, .6, .8, 1], W5 = [0, .85, 1, 1, .85, 0];

  const P = {}; for (const id in SPOT) P[id] = SPOT[id].L.map(([a, b, c, d], i) => ({ id, x: a, y: b, w: c - a, h: d - b, amp: SPOT[id].amp, ph: i * 1.713, t: -1 }));
  function spot(p) {
    const G = IMG['l1219_' + p.id], gw = G && (G.naturalWidth || G.width), M = TMAPS[p.id]; if (!gw || !M) return; const K = M.baked.w / 3600, t = now(), q = 3600 / gw;   // 底图换别的清晰度也对得上
    if (p.src !== G) { p.src = G; if (!p.c0) { p.c0 = document.createElement('canvas'); p.c1 = document.createElement('canvas'); } p.c0.width = p.c1.width = p.w; p.c0.height = p.c1.height = p.h; p.c0.getContext('2d').drawImage(G, p.x / q, p.y / q, p.w / q, p.h / q, 0, 0, p.w, p.h); p.t = -1; }
    if (t - p.t > .08 || t < p.t) { p.t = t; const g = p.c1.getContext('2d'), n = Math.max(8, Math.min(18, Math.round(p.h / 22))), X = U5.map(u => Math.round(u * p.w)), A = p.amp * Math.min(1, p.w / 260) * gust(t, p.x * .002);
      for (let i = 0; i < n; i++) { const y0 = Math.round(p.h * i / n), y1 = Math.round(p.h * (i + 1) / n), v = (i + .5) / n, b = A * bump(v); row(g, p.c0, 0, { s: y0, d: y0 }, y1, X, U5.map((u, j) => W5[j] * b * wob(t, p.ph - v * .9 + u * 1.7))); } }
    ctx.drawImage(p.c1, p.x * K, p.y * K, p.w * K, p.h * K);
  }
  const view = (x, y, w, h) => { const c = world.cam || { x: 0, y: 0 }, z = VZ(); return !(x + w < c.x - 20 || x > c.x + W / z + 20 || y + h < c.y - 20 || y > c.y + H / z + 20); };
  if (window.R986) R986.objs = (o => function (id) {
    const r = o.apply(this, arguments) || [], L = P[id]; if (!L) return r; const M = TMAPS[id], G = IMG['l1219_' + id], gw = G && (G.naturalWidth || G.width); if (!gw || !M || !M.baked) return r; const k = M.baked.w / 3600;
    for (const p of L) { const x = p.x * k, y = p.y * k, w = p.w * k, h = p.h * k; if (view(x, y, w, h)) r.push({ bk: true, flat: true, noBlock: true, sw1223: p, x, y, w, h, sy: -900 }); } return r;
  })(R986.objs);
  drawBaked = (o => function (ob) { if (ob && ob.sw1223) { try { spot(ob.sw1223); } catch (e) {} return; } return o.apply(this, arguments); })(drawBaked);

  // ---------- 花圃、盆花（R933 摆放件）----------
  const RE = /^(?:garden\/[DN]\/(b)\d|yard\/[DN]\/\d+_(?:new_)?(jasmine|flower|bloom|bamboo|festoon))\.webp$/, C = {};
  const BX = [.045, .15, .26, .36, .64, .74, .85, .955], KEEP = { jasmine: .55, flower: .5, bloom: .62, bamboo: .6 };
  function slot(f) { let o = C[f]; if (o) return o; const m = RE.exec(f); o = C[f] = { k: m[1] ? 'bed' : m[2], ph: (f.charCodeAt(f.length - 6) * 7 + f.length) % 63 / 10, t: -1, im: new Image(), ok: false };
    o.im.onload = () => { o.ok = true; o.w = o.im.naturalWidth; o.h = o.im.naturalHeight; o.c = document.createElement('canvas'); o.c.width = o.w; o.c.height = o.h; }; o.im.src = 'r1229life/' + f + '?v=6'; return o; }
  function paint(o, t) {
    const g = o.c.getContext('2d'), p = o.ph, w = o.w, h = o.h; g.clearRect(0, 0, w, h);
    if (o.k === 'bed') { const top = .74, n = 13, X = BX.map(u => Math.round(u * w)), G0 = .3;   // 左右围栏、中间门洞、下面的栏杆木牌照原样
      const y9 = Math.round(h * top); g.drawImage(o.im, 0, y9, w, h - y9, 0, y9, w, h - y9);
      g.drawImage(o.im, 0, 0, X[0], y9, 0, 0, X[0], y9); g.drawImage(o.im, X[7], 0, w - X[7], y9, X[7], 0, w - X[7], y9);
      for (let i = 0; i < n; i++) { const y0 = Math.round(y9 * i / n), y1 = Math.round(y9 * (i + 1) / n), v = (i + .5) / n, b = 5 * gust(t, p) * Math.pow(1 - v, .6) * (v < .1 ? .55 : 1);
        row(g, o.im, 0, { s: y0, d: y0 }, y1, X, BX.map((u, j) => j === 0 || j === 7 || ((j === 3 || j === 4) && v * top > G0) ? 0 : b * wob(t, p - v * .8 + u * 5))); }
      return; }
    if (o.k === 'festoon') { const n = 12; for (let i = 0; i < n; i++) { const y0 = Math.round(h * i / n), y1 = Math.round(h * (i + 1) / n), v = (i + .5) / n; g.drawImage(o.im, 0, y0, w, y1 - y0, 4.5 * v * v * gust(t, p) * wob(t * .9, p), y0, w, y1 - y0); } return; }
    const top = KEEP[o.k], n = 24, A = o.k === 'bamboo' ? 6 : o.k === 'jasmine' ? 4.5 : 4;
    for (let i = 0; i < n; i++) { const y0 = Math.round(h * i / n), y1 = Math.round(h * (i + 1) / n), v = (i + .5) / n; g.drawImage(o.im, 0, y0, w, y1 - y0, v > top ? 0 : A * Math.pow(1 - v / top, 1.1) * gust(t, p) * wob(t - v * .5, p), y0, w, y1 - y0); }
  }
  if (window.L933 && L933.draw) L933.draw = (old => function (c, it, U, ox) {
    if (!it || !RE.test(it.f || '')) return old.apply(this, arguments); const o = slot(it.f); if (!o.ok) return old.apply(this, arguments);
    const t = now(); if (t - o.t > .08 || t < o.t) { o.t = t; paint(o, t); } c.drawImage(o.c, it.left * U + (ox || 0), it.top * U, it.w * U, it.h * U);
  })(L933.draw);

  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments);
    try { for (const id in P) if (id !== name) for (const p of P[id]) if (p.c0) { p.c0.width = p.c1.width = 0; p.c0 = p.c1 = p.src = null; } for (const f in C) if (!(name === 'tj_life_garden' && f[0] === 'g') && !(name === 'tj_life_yard' && f[0] === 'y')) { if (C[f].c) C[f].c.width = 0; delete C[f]; } } catch (e) {} return r; })(tileSetMap);
  window.SWAY1223 = { P, C, RE };
})();
