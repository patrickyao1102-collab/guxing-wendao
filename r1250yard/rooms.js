// ================= R1250 · 男女弟子房的花草、窗外竹林和花枝动起来（作者 12-23 09:17）=================
// 原来（fb1223/room.js）盆栽只摆两个像素，等于没动；窗外的竹子、桃花画死在墙上，一点不动。这里：
//   · 盆栽（竹、兰、桃）：盆不动，枝叶从根往梢越摆越大；
//   · 四间屋的窗：竹叶、桃枝随风动，窗格、雕花、远山不动。
//   12-23 第二版（作者：「没感觉它会动」）：和院子里一样，隔五六秒一阵风从左往右吹过来，压弯、弹回、收住；没风时轻轻晃。
// 做法：把那一小块图按「哪里能动多少」逐点挪，没有接缝，也不发虚。一秒约二十次，只算看得见的，离开就放掉。关掉：网址加 ?r1250off
(() => {
  'use strict';
  if (window.R1250ROOM || new URLSearchParams(location.search).has('r1250off') || typeof TMAPS === 'undefined' || !window.L933 || !window.R986 || !R986.objs) return;
  const ROOM = { tj_life_e1: 'r1', tj_life_e3: 'r2', tj_life_w1: 'r3', tj_life_w2: 'r4' };
  // 房、窗的位置（世界像素）、b 竹 / p 桃、在 win.webp 里的行、宽、高
  const WIN = [['r1', 110, 20, 250, 136, 'b', 0, 250, 136], ['r3', 170, 20, 166, 144, 'p', 136, 166, 144], ['r3', 590, 20, 250, 136, 'b', 280, 250, 136], ['r4', 510, 20, 148, 140, 'p', 416, 148, 140], ['r4', 890, 20, 210, 136, 'b', 556, 210, 136]];
  const POT = /^r[1-4]\/[DN]\/\d+_(bamboo|orchid|bloom)\.webp$/, MOB = !!(window.R846Memory && R846Memory.mobile), GAP = MOB ? .05 : .033, now = () => performance.now() / 1000, C = 8;
  // 风：第 n 阵在 g0(n) 起，锋面从左往右走；压下去 .4 秒、撑 .55 秒、弹回来晃几下收住
  const h01 = n => { const x = Math.sin(n * 127.1 + 3.3) * 43758.5453; return x - Math.floor(x); }, PER = 5.8, SPD = 760;
  function press(t, x, f) { const n = Math.floor(t / PER); let e = 0; for (let k = n - 2; k <= n; k++) { const d = t - k * PER - h01(k) * 1.2 - x / SPD, s = .84 + .3 * h01(k + 50); if (d <= 0) continue;
    if (d < .42) { const u = d / .42; e += s * u * u * (3 - 2 * u); } else if (d < .97) { const u = (d - .42) / .55; e += s * (1 + .12 * Math.sin(u * 3.14) * Math.sin(u * 11)); } else { const u = d - .97; if (u < 4) e += s * Math.exp(-1.25 * u) * Math.cos(6.283 * f * u); } } return e; }
  const read = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let bad = false, WM = null, ms = 0, runs = 0; const LIVE = {};
  { const im = new Image(); im.onload = () => { try { const c = read(im.naturalWidth, im.naturalHeight), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); WM = { w: c.width, d: g.getImageData(0, 0, c.width, c.height).data }; } catch (e) { bad = true; } }; im.src = 'r1250yard/win.webp?v=2'; }
  // 一块会动的图：src 原样、wt 每个格点能挪多少像素、ph 每个格点的拍子
  function make(im, sx, sy, sw, sh, w, h, weight, W1, seed) {
    const c = read(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, sw, sh, 0, 0, w, h);
    const src = g.getImageData(0, 0, w, h), out = g.createImageData(w, h); out.data.set(src.data); const nx = Math.ceil(w / C) + 1, ny = Math.ceil(h / C) + 1, wt = new Float32Array(nx * ny), ph = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = Math.min(1, i * C / w), v = Math.min(1, j * C / h); wt[j * nx + i] = weight(u, v); ph[j * nx + i] = seed + 2.1 * Math.sin(u * 5.3 + seed) + 1.7 * Math.sin(v * 6.1 + u * 3.7 + seed * 2) - v * 1.2; }
    return { c, g, w, h, s: src.data, out, nx, ny, wt, ph, W1, seed, t: -1, dx: new Float32Array(nx * ny), dy: new Float32Array(nx * ny) };
  }
  // W1 = { x0, k（图上一个像素合多少世界像素）, lean 风里弯多少, idle 平时晃多少, f 弹回来一秒晃几下 }
  function step(o, t) {
    const { w, h, s, nx, ny, wt, ph, dx, dy, W1 } = o, d = o.out.data, xm = w - 1.001, ym = h - 1.001, E = [];
    for (let i = 0; i < nx; i++) E.push(press(t, W1.x0 + i * C * W1.k, W1.f));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * nx + i, a = wt[q]; if (!a) { dx[q] = dy[q] = 0; continue; } const p = ph[q], e = E[i], fl = Math.abs(e) * .22 * Math.sin(t * 8.5 + p * 2), wx = (W1.x0 + i * C * W1.k) * .011;
      dx[q] = -a * (W1.lean * (e + fl) + W1.idle * (Math.sin(t * 1.25 - wx + p * .5) + .4 * Math.sin(t * 2.9 + p * 1.6))); dy[q] = -a * (W1.lean * .24 * (Math.abs(e) + fl * 1.6) + W1.idle * .4 * Math.sin(t * 1.7 + p)); }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const k = j * nx + i; if (!(wt[k] || wt[k + 1] || wt[k + nx] || wt[k + nx + 1])) continue;
      const y0 = j * C, y1 = Math.min(h, y0 + C), x0 = i * C, x1 = Math.min(w, x0 + C);
      for (let y = y0; y < y1; y++) { const f = (y - y0) / C, ax = dx[k] + (dx[k + nx] - dx[k]) * f, bx = dx[k + 1] + (dx[k + nx + 1] - dx[k + 1]) * f, ay = dy[k] + (dy[k + nx] - dy[k]) * f, by = dy[k + 1] + (dy[k + nx + 1] - dy[k + 1]) * f, ex = (bx - ax) / C, ey = (by - ay) / C; let X = x0 + ax, Y = y + ay, p = (y * w + x0) * 4;
        for (let x = x0; x < x1; x++, X += 1 + ex, Y += ey, p += 4) {
          const u = X < 0 ? 0 : X > xm ? xm : X, v = Y < 0 ? 0 : Y > ym ? ym : Y, xi = u | 0, yi = v | 0, fx = u - xi, fy = v - yi, q = (yi * w + xi) * 4, r = q + w * 4, a0 = s[q + 3], a1 = s[q + 7], a2 = s[r + 3], a3 = s[r + 7];
          let w0 = (1 - fx) * (1 - fy) * a0, w1 = fx * (1 - fy) * a1, w2 = (1 - fx) * fy * a2, w3 = fx * fy * a3; const A = w0 + w1 + w2 + w3; if (A < .5) { d[p + 3] = 0; continue; } const I = 1 / A; w0 *= I; w1 *= I; w2 *= I; w3 *= I;
          d[p] = s[q] * w0 + s[q + 4] * w1 + s[r] * w2 + s[r + 4] * w3; d[p + 1] = s[q + 1] * w0 + s[q + 5] * w1 + s[r + 1] * w2 + s[r + 5] * w3; d[p + 2] = s[q + 2] * w0 + s[q + 6] * w1 + s[r + 2] * w2 + s[r + 6] * w3; d[p + 3] = A; } }
    }
    o.g.putImageData(o.out, 0, 0);
  }
  const run = (o, t) => { if (t - o.t < GAP && t >= o.t) return; o.t = t; const a = performance.now(); step(o, t); ms += performance.now() - a; runs++; };
  // ---- 窗 ----
  function win(ob) {
    const i = ob.w1250, q = WIN[i], im = IMG['l1219_' + world.mapName], iw = im && (im.naturalWidth || im.width); if (!iw || !WM) return; const k = iw / TMAPS[world.mapName].baked.w; let o = LIVE['w' + i];
    if (!o || o.im !== im) { const R = MOB ? 1.5 : 2, get = (u, v) => WM.d[((q[6] + Math.min(q[8] - 1, Math.round(v * q[8]))) * WM.w + Math.min(q[7] - 1, Math.round(u * q[7]))) * 4] / 255; o = LIVE['w' + i] = make(im, q[1] * k, q[2] * k, q[3] * k, q[4] * k, q[3] * R, q[4] * R, (u, v) => { const a = get(u, v); return a < .02 ? 0 : a * 1.3; }, { x0: q[1], k: 1 / R, lean: (q[5] === 'b' ? 9.5 : 8) * R, idle: 1.7 * R, f: q[5] === 'b' ? .7 : .95 }, i * 1.9 + .4); o.im = im; }
    const t = now(); run(o, t); ctx.drawImage(o.c, q[1], q[2], q[3], q[4]);
  }
  drawBaked = (o => function (ob) { if (ob && ob.w1250 !== undefined) { try { win(ob); } catch (e) { bad = true; console.warn('R1250 窗', e); } return; } return o.apply(this, arguments); })(drawBaked);
  R986.objs = (o => function (id) { const r = o.apply(this, arguments) || [], k = ROOM[id]; if (!k || bad || !WM) return r; WIN.forEach((q, i) => { if (q[0] === k) r.push({ bk: true, flat: true, noBlock: true, w1250: i, x: q[1], y: q[2], w: q[3], h: q[4], sy: -950 }); }); return r; })(R986.objs);
  // ---- 盆栽 ----
  const IMS = {};
  function pot(f, kind, x0) {
    let o = LIVE[f]; if (o) return o.g ? o : null; let im = IMS[f]; if (!im) { im = IMS[f] = new Image(); im.src = 'r1229life/' + f + '?v=6'; } if (!im.complete || !im.naturalWidth) return null;
    const w = im.naturalWidth, h = im.naturalHeight, top = kind === 'bloom' ? .6 : .57, lean = h * (kind === 'bloom' ? .085 : .1); let sd = 7; for (const ch of f) sd = sd * 31 + ch.charCodeAt(0) >>> 0;
    // 图四边留 30 像素，摆出去不会被切掉
    const pad = 30, c = read(w + pad * 2, h); c.getContext('2d').drawImage(im, pad, 0); o = LIVE[f] = make(c, 0, 0, c.width, h, c.width, h, (u, v) => v >= top ? 0 : Math.pow(1 - v / top, .95) * (.75 + .5 * Math.abs(u - .5)), { x0, k: .5, lean, idle: h * .016, f: 1.1 }, sd % 628 / 100); o.pad = pad; o.iw = w; return o;
  }
  function hook() {
    L933.draw = (old => function (c, it, U, ox) { const m = it && !bad && POT.exec(it.f || ''); if (!m || !ROOM[world.mapName]) return old.apply(this, arguments); let o = null; try { o = pot(it.f, m[1], it.left * U); if (o) run(o, now()); } catch (e) { bad = true; } if (!o) return old.apply(this, arguments);
      const k = it.w * U / o.iw; c.drawImage(o.c, it.left * U + (ox || 0) - o.pad * k, it.top * U, o.c.width * k, it.h * U); })(L933.draw);
  }
  if (document.readyState === 'complete') hook(); else addEventListener('load', hook);   // 等 fb1223/room.js 接完再接，免得又被它抢回去
  tileSetMap = (o => function (name) { const r = o.apply(this, arguments); if (!ROOM[name]) for (const k in LIVE) { if (LIVE[k].c) LIVE[k].c.width = LIVE[k].c.height = 0; delete LIVE[k]; } return r; })(tileSetMap);
  window.R1250ROOM = { LIVE, WIN, stat: () => ({ bad, live: Object.keys(LIVE).length, ms: runs ? +(ms / runs).toFixed(2) : 0, runs }) };
})();
