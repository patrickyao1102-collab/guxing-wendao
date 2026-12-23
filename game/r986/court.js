// R986 · 外门弟子院（tj_life_court）与生活区门口（作者 12-22 23:41 反馈 1–9、10）
//  ① 出口都有传送法阵：膳堂外院 / 天剑集市 / 药圃、膳堂内外、四间卧室用全游戏统一的那种（door_portals_all.js）；
//     藏经阁 / 演武广场 / 星湖三座画在路面上的法阵：外圈慢慢转、整阵一明一暗，外加同一套光柱、光粒、地名。
//  ② 门分前后两层：人走到门楼、门柱后面会被挡住，从门洞里走过去。西院月门的结界只在门洞里，外圈转、中间呼吸发光。
//  ③ 花草树木：树冠随风轻摆（根部、石头、灯都不动），花树偶尔落几片花瓣。
// 底图 hubD / hubN 已把横穿草地的结界边线、东院那座孤零零的花墙月门去掉（原图在 _claude_tmp/反馈2341/备份/）。
// 关掉：网址加 ?r986off
(() => {
  'use strict';
  if (window.R986 || new URLSearchParams(location.search).has('r986off') || typeof TMAPS === 'undefined' || !TMAPS.tj_life_court || typeof drawBaked !== 'function') return;
  const ID = 'tj_life_court', V = '?v=2', IM = {};
  const img = k => { let o = IM[k]; if (!o) { o = IM[k] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r986/' + k + '.webp' + V; } return o.ok ? o.im : null; };
  const night = () => { try { const s = LIFE1219.shi(); return s === '戌' || s === '子'; } catch (e) { return false; } };
  const R = window.R986 = {};

  // ---------- ① 出口法阵 ----------
  // 画在路面上的三座：[x, y, 半宽, 半高, 图, 光色]
  // 12-23 作者：「尽量把法阵放到道路尽头一点」→ 三座从路中间（y 616）挪到路头（y 244）；阵心图样不再画死在地面里，单独一张（r1250yard/rune.webp 竖排三格）
  const PAINT = [[448, 244, 120.2, 46.4, 'gold', '255,196,96', 0], [1370, 244, 120.6, 46.5, 'blue', '96,170,255', 1], [5001, 244, 121.2, 47, 'teal', '90,240,200', 2]];
  const SPOT = { tj_life_yard: [896, 3004], tj_market: [3200, 3004], tj_life_garden: [5472, 3004] };
  function fixDoors(list, id) {
    for (const d of list || []) {
      if (!d || !d.life1219) continue;
      if (id === ID) {
        const p = PAINT.find(q => Math.abs((d.x + (d.w || 1) / 2) * 32 - q[0]) < 90 && d.y < 12);
        d.pScale = 1;   // 按原大小画，不因为旁边有门柱花木就缩小
        if (p) { d.r986 = p; d.spotAt = [p[0], p[1]]; } else if (SPOT[d.to]) d.spotAt = SPOT[d.to].slice();
      }
      d.noGlow = false;
    }
  }
  const LIFE = Object.keys(TMAPS).filter(k => TMAPS[k] && TMAPS[k].life1219);
  for (const id of LIFE) { fixDoors(TMAPS[id].exits, id); fixDoors(TMAPS[id].doors, id); }
  function painted(p, now) {
    const im = img('arr_' + p[4] + (night() ? 'N' : 'D')), k = p[3] / p[2], b = .5 + .5 * Math.sin(now * 2.1);
    const RUNE = window.R1250YARD && R1250YARD.rune && R1250YARD.rune(); if (RUNE) ctx.drawImage(RUNE, 0, p[6] * 166, 394, 166, p[0] - 131, p[1] - 55, 262, 110);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, k);
    if (im) { ctx.save(); ctx.rotate(now * .22); const s = p[2] * 1.2; ctx.drawImage(im, -s, -s, s * 2, s * 2); ctx.restore(); }
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p[2] * 1.18);
    g.addColorStop(0, `rgba(${p[5]},${.16 + .24 * b})`); g.addColorStop(.72, `rgba(${p[5]},${.08 + .12 * b})`); g.addColorStop(.86, `rgba(${p[5]},${.16 + .3 * b})`); g.addColorStop(1, `rgba(${p[5]},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p[2] * 1.18, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (typeof window.R277_EDGE === 'function') { const e0 = window.R277_EDGE;
    window.R277_EDGE = function (circle, T, d, x, y, now, f) { if (d && d.r986) return e0.call(this, (cx, cy, nw) => painted(d.r986, nw), T, d, x, y, now, f); return e0.apply(this, arguments); }; }

  // ---------- ② 门楼前层 ----------
  const GATES = { e: [3660, 1150, 350, 270, 1398], w: [2400, 1150, 280, 270, 1398], c: [640, 2590, 540, 340, 2893], m: [2930, 2560, 520, 380, 2918], g: [5180, 2620, 480, 340, 2920] };
  function drawGate(k, now) {
    const q = GATES[k], im = img('gate_' + k + (night() ? 'N' : 'D'));
    if (k === 'w') {   // 结界：只在月门门洞里
      const x = 2535, y = 1315, r = 63, b = .5 + .5 * Math.sin(now * 1.9), ring = img('arr_moon');
      ctx.save(); ctx.translate(x, y);
      if (ring) { ctx.save(); ctx.rotate(now * .18); const s = r * 1.03; ctx.drawImage(ring, -s, -s, s * 2, s * 2); ctx.restore(); }
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.12); g.addColorStop(0, `rgba(110,240,230,${.03 + .13 * b})`); g.addColorStop(.8, `rgba(90,220,215,${.05 + .16 * b})`); g.addColorStop(1, 'rgba(90,220,215,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.12, 0, 7); ctx.fill(); ctx.restore();
    }
    if (im) ctx.drawImage(im, q[0], q[1], q[2], q[3]);
  }

  // ---------- ③ 树冠随风 ----------
  // [左, 上, 右, 下]（整图坐标 ÷4）、摆幅（像素）、落瓣（1 = 花树）
  const PL = [[176, 90, 262, 140, 3.4, 1], [165, 18, 226, 62, 3, 1], [0, 175, 57, 246, 2.6, 0], [196, 178, 252, 226, 3.6, 0], [462, 164, 504, 216, 3, 1], [692, 246, 776, 302, 3, 1], [774, 134, 816, 182, 2.6, 0], [764, 204, 810, 246, 2.4, 0], [1128, 58, 1204, 122, 3.2, 1], [1118, 190, 1194, 248, 2.6, 0], [1080, 250, 1132, 298, 4, 0],
    [398, 344, 456, 392, 1.8, 0], [440, 360, 498, 408, 3, 1], [496, 380, 572, 438, 3, 1], [574, 400, 638, 464, 3.2, 1], [100, 316, 174, 396, 4.2, 0], [30, 404, 96, 440, 3.6, 0], [38, 432, 108, 480, 3.2, 1], [18, 482, 98, 528, 3.2, 1], [992, 390, 1112, 460, 1.8, 0], [304, 552, 370, 612, 1.8, 0], [396, 594, 484, 652, 3.4, 0], [490, 582, 604, 648, 1.8, 0], [598, 552, 706, 608, 1.8, 0], [914, 542, 996, 604, 3.4, 1],
    [1128, 540, 1198, 590, 1.8, 0], [1010, 592, 1084, 652, 1.8, 0], [456, 682, 540, 748, 2.6, 0], [1226, 318, 1284, 356, 3.6, 0], [1238, 352, 1294, 402, 1.8, 0], [1424, 458, 1490, 502, 3.8, 0], [1432, 508, 1500, 554, 3, 1], [1498, 498, 1566, 552, 3.2, 1], [1496, 138, 1564, 188, 3.2, 1], [1314, 202, 1378, 246, 3, 1], [1030, 676, 1104, 750, 2.2, 0], [234, 10, 300, 58, 3.6, 0], [700, 14, 768, 60, 3, 1]]
    .map(([a, b, c, e, amp, fl], i) => ({ x: a * 4, y: b * 4, w: (c - a) * 4, h: (e - b) * 4, amp, fl, ph: i * 1.713, t: -1 }));
  const NS = 11;
  const bump = v => { const u = Math.min(1, v / .2); return u * u * (3 - 2 * u) * Math.pow(Math.max(0, 1 - v), .85); };
  function sway(p, now) {
    const G = IMG['l1219_' + ID]; if (!G || !(G.width || G.naturalWidth)) return;
    if (p.src !== G) { p.src = G; const c = p.c0 || (p.c0 = document.createElement('canvas')); c.width = p.w; c.height = p.h; c.getContext('2d').drawImage(G, p.x, p.y, p.w, p.h, 0, 0, p.w, p.h); if (!p.c1) { p.c1 = document.createElement('canvas'); p.c1.width = p.w; p.c1.height = p.h; } p.t = -1; }
    if (now - p.t > .062 || now < p.t) {   // 一秒重画约十六次，够顺又不吃性能
      p.t = now; const g = p.c1.getContext('2d'), m = Math.round(p.w * .16), gust = .55 + .45 * Math.sin(now * .37 + p.x * .0011);
      for (let i = 0; i < NS; i++) { const y0 = Math.round(p.h * i / NS), y1 = Math.round(p.h * (i + 1) / NS), h = y1 - y0, v = (i + .5) / NS;
        const dx = p.amp * bump(v) * gust * (Math.sin(now * 1.25 + p.ph - v * .7) + .35 * Math.sin(now * 2.6 + p.ph * 2.1 - v * 1.6));
        g.drawImage(p.c0, 0, y0, m, h, 0, y0, m + dx, h); g.drawImage(p.c0, p.w - m, y0, m, h, p.w - m + dx, y0, m - dx, h); g.drawImage(p.c0, m, y0, p.w - 2 * m, h, m + dx, y0, p.w - 2 * m, h); }
    }
    ctx.drawImage(p.c1, p.x, p.y);
  }
  const view = (x, y, w, h) => { const c = world.cam || { x: 0, y: 0 }, z = VZ(); return !(x + w < c.x - 20 || x > c.x + W / z + 20 || y + h < c.y - 20 || y > c.y + H / z + 20); };
  // r1219life 每帧重排物件时来取
  R.objs = id => {
    if (id !== ID) return [];
    const out = [];
    for (const p of PL) if (view(p.x, p.y, p.w, p.h)) out.push({ bk: true, flat: true, noBlock: true, r986: p, x: p.x, y: p.y, w: p.w, h: p.h, sy: -900 });
    for (const k in GATES) { const q = GATES[k]; if (view(q[0], q[1], q[2], q[3])) out.push({ bk: true, noBlock: true, r986: k, x: q[0], y: q[1], w: q[2], h: q[3], sy: q[4] }); }
    return out;
  };
  drawBaked = (o => function (ob, now) { if (ob && ob.r986) { const t = performance.now() / 1000; if (typeof ob.r986 === 'string') drawGate(ob.r986, t); else sway(ob.r986, t); return; } return o.apply(this, arguments); })(drawBaked);

  // 花瓣：只在看得见的花树下，一次最多八片
  const FALL = []; let next = 0, lastT = 0;
  const pet = [1, 2, 3, 4].map(i => { const im = new Image(); im.src = 'r494/a_petal' + i + '.webp'; return im; });
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function () {
    const r = o.apply(this, arguments);
    try { if (world.mapName !== ID) { FALL.length = 0; return r; }
      const t = performance.now() / 1000, dt = Math.min(.05, t - lastT); lastT = t;
      if (t > next && FALL.length < 8) { const L = PL.filter(p => p.fl && view(p.x, p.y, p.w, p.h)); next = t + .7 + Math.random() * 1.1; if (L.length) { const p = L[Math.floor(Math.random() * L.length)]; FALL.push({ x: p.x + p.w * (.2 + .6 * Math.random()), y: p.y + p.h * (.2 + .35 * Math.random()), fy: p.y + p.h * (.86 + .3 * Math.random()), v: 26 + Math.random() * 16, a: Math.random() * 6, i: Math.floor(Math.random() * 4), t: 0, g: 0 }); } }
      for (let i = FALL.length - 1; i >= 0; i--) { const q = FALL[i]; q.t += dt; if (q.y < q.fy) { q.y += q.v * dt; q.x += (14 + 16 * Math.sin(q.t * 1.7 + q.a)) * dt; } else q.g += dt; if (q.g > 2.4) { FALL.splice(i, 1); continue; }
        const im = pet[q.i]; if (!im.naturalWidth) continue; const s = 15 / Math.max(im.naturalWidth, im.naturalHeight); ctx.save(); ctx.globalAlpha *= Math.min(1, q.t * 2) * Math.min(1, (2.4 - q.g) / 1.2) * .95; ctx.translate(q.x, q.y); ctx.rotate(q.a + (q.g ? 0 : Math.sin(q.t * 2.3) * .9)); ctx.scale(1, q.g ? .6 : .55 + .45 * Math.abs(Math.cos(q.t * 2.1 + q.a))); ctx.drawImage(im, -im.naturalWidth * s / 2, -im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); ctx.restore(); }
    } catch (e) {}
    return r;
  })(tileAmbientHigh);

  tileSetMap = (o => function (name) {
    if (name === ID) { for (const k in GATES) { img('gate_' + k + 'D'); img('gate_' + k + 'N'); }   /* 1223：夜里那套也先载好，不然刚进院时人会站在门楼屋顶上 */ for (const p of PAINT) img('arr_' + p[4] + 'D'); img('arr_moon'); for (const k of ['guanshi_dong', 'guanshi_xi']) { img(k + '_idle'); img(k + '_portrait'); } }
    const r = o.apply(this, arguments);
    try { if (TMAPS[name] && TMAPS[name].life1219) fixDoors(world.map && world.map.T && world.map.T.doors, name);
      if (name !== ID) for (const p of PL) if (p.c0) { p.c0.width = p.c1.width = 0; p.c0 = p.c1 = p.src = null; } } catch (e) {}
    return r;
  })(tileSetMap);
  // ---------- 两院管事（Codex R989：16 帧正面待机 8 列 2 行，每格 160×240，脚底 80,232；半身像 781×900）----------
  R.keeper = (a, k, n) => { const im = img(k + '_idle'); if (!im) return false; const f = Math.floor(performance.now() / 150 + a.x) % 16, s = 95 / 224;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 7, 0, 0, 7); ctx.fill(); if (n) ctx.filter = 'brightness(.8) saturate(.88)'; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, f % 8 * 160, Math.floor(f / 8) * 240, 160, 240, a.x - 80 * s, a.y - 232 * s, 160 * s, 240 * s); ctx.restore(); return true; };
  for (const [n, k] of [['东院管事', 'guanshi_dong'], ['西院管事', 'guanshi_xi']]) try { const key = 'p_r989_' + k; Object.defineProperty(IMG, key, { configurable: true, get() { return img(k + '_portrait') || undefined; } }); SPEAKERS[n] = Object.assign({}, SPEAKERS[n] || {}, { p: key, name: n }); } catch (e) { console.warn('R986 portrait', e); }
  R.PL = PL; R.PAINT = PAINT; R.GATES = GATES;
})();
