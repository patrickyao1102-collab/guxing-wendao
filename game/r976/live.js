// ================= R976 · 二层第一张「关外」· 魔化后的虎营（在 R970 上重铺；作者 12-22：「彼岸花海第一层那么恐怖，这一层怎么感觉就是很像普通凡间的军营？」「不是阴兵，是妖兵」）=================
// R976 新加：幽蓝火、镇妖巨剑的剑纹一明一暗、悬着的符灯、紫色魔气、冻在冰里的虎卫（小怪）走近了破冰扑出来。
// ================= 下面沿用 R970（作者 12-22：「用拼接法做，那些素材火可以动、水可以流」）=================
// 火盆 / 营火：Codex 手绘 12 帧循环，每盆错开；火光把脚下的雪映暖，跟着火一明一暗。营旗：一整面旗切成竖条，浪从旗杆传到旗尾。冰池：两层水纹对着慢慢流，薄冰漂。
// 位置都在 meta.js 的 R970_LIVE。关掉整张新图：网址加 ?gw970off
(function () {
  'use strict';
  const L = window.R970_LIVE; if (!L || typeof drawBaked !== 'function' || typeof tileAmbientLow !== 'function' || !window.R619_F2 || !window.R970_A || R619_F2.courts.a !== window.R970_A) return;
  const MAP = 'wyt_f2a', V = '?v=1', IM = {}, C = {}; const im = f => { let o = IM[f]; if (!o) { o = IM[f] = new Image(); o.src = 'r976/' + f + '.webp' + V; } return o.complete && o.naturalWidth ? o : null; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, now = () => performance.now() / 1000;
  try { if (TMAPS[MAP]) TMAPS[MAP].snow = true; } catch (e) {}
  const SW = L.sword;
  const vis = (x, y, r) => { const c = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1; return x > c.x - r && x < c.x + W / z + r && y > c.y - r && y < c.y + H / z + r; };
  // ---------- 雪地上的火光 ----------
  function glowTex() { if (C.g) return C.g; const c = C.g = mk(256, 128), g = c.getContext('2d'); g.scale(1, .5); const r = g.createRadialGradient(128, 128, 6, 128, 128, 128); r.addColorStop(0, 'rgba(120,214,255,.95)'); r.addColorStop(.35, 'rgba(58,150,255,.42)'); r.addColorStop(1, 'rgba(20,80,220,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return c; }
  const flick = (t, p) => .82 + .1 * Math.sin(t * 7.3 + p) + .08 * Math.sin(t * 12.7 + p * 2.1);
  // ---------- 冰池 ----------
  function pool(t) { const a = im('water'), b = im('wdet'), f = im('pool_frame'), fl = im('floe'); if (!a || !b || !f) return; const [x, y, w, h] = L.pool, K = .6, cw = Math.round(w * K), ch = Math.round(h * K), c = C.p || (C.p = mk(cw, ch));
    if (t - (C.pt || 0) > .045 || t < (C.pt || 0)) { C.pt = t; const g = c.getContext('2d'), tl = (d, ox, oy, s) => { const W2 = d.width * s, H2 = d.height * s; ox = (ox % W2 + W2) % W2; oy = (oy % H2 + H2) % H2; for (let yy = oy - H2; yy < ch; yy += H2) for (let xx = ox - W2; xx < cw; xx += W2) g.drawImage(d, xx, yy, W2, H2); };
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; tl(a, t * 13, 3 * Math.sin(t * .5), .55); g.globalCompositeOperation = 'hard-light'; g.globalAlpha = .6; tl(b, 70 - t * 9, 20 + t * 3, .8);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const s = g.createLinearGradient(0, 0, 0, ch); s.addColorStop(0, 'rgba(4,40,60,.6)'); s.addColorStop(.3, 'rgba(4,40,60,0)'); g.fillStyle = s; g.fillRect(0, 0, cw, ch);
      if (fl) { const P = [[0, .22, .1, .62, .5], [.26, .1, .62, .34, .8], [.42, .36, .4, .74, .4], [.83, .17, .82, .4, .6]]; for (const [sx, sw, px, py, v] of P) { const W3 = fl.width * sw * K * .95, H3 = fl.height * K * .95, xx = px * cw + Math.sin(t * .12 * v + px * 9) * 34 * K, yy = py * ch + Math.sin(t * .6 * v + px * 5) * 2.2; g.globalAlpha = .92; g.drawImage(fl, fl.width * sx, 0, fl.width * sw, fl.height, xx - W3 / 2, yy - H3 / 2, W3, H3); } g.globalAlpha = 1; } }
    ctx.drawImage(c, x + w * .042, y + h * .12, w * .916, h * .8); ctx.drawImage(f, x, y, w, h); }
  tileAmbientLow = (orig => function () { const r = orig.apply(this, arguments);
    try { if (world && world.mapName === MAP) { const t = now(); if (vis(L.pool[0] + 300, L.pool[1] + 130, 420)) pool(t);
      const g = glowTex(); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [x, y, k] of L.fire) if (vis(x, y, 300)) { const R = (k === 'c' ? 330 : 270) * (.96 + .05 * Math.sin(t * 6 + x)); ctx.globalAlpha = .42 * flick(t, x); ctx.drawImage(g, x - R / 2 * 1.15, y - R * .33, R * 1.15, R * .58); } for (const [x, y] of L.lamp) if (vis(x, y, 260)) { ctx.globalAlpha = .34 * (.85 + .15 * Math.sin(t * 1.7 + x)); ctx.drawImage(g, x - 150, y + 10, 300, 150); }
      if (vis(SW[0] + 280, SW[1] + 560, 700)) { const u = .5 + .5 * Math.sin(t * 1.25), a = im('array'); if (a) { ctx.globalAlpha = .16 + .34 * u; ctx.drawImage(a, SW[0] + 280 - 450, SW[1] + 590 - 186, 900, 371); } ctx.globalAlpha = .30 + .28 * u; ctx.drawImage(g, SW[0] + 280 - 420, SW[1] + 400, 840, 420); }
      ctx.restore(); } } catch (e) {}
    return r; })(tileAmbientLow);
  // ---------- 火、旗：跟着火盆、旗杆那一件一起画，前后遮挡才对 ----------
  function fire(cx, foot, w, ph) { const s = im('flame_b'); if (!s) return; const t = now(), f = (t * 12 + ph) % 12, i = Math.floor(f), h = w * 210 / 160; ctx.drawImage(s, i * 160, 0, 160, 210, cx - w / 2, foot - h, w, h);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .34 * flick(t, ph); const g = glowTex(); ctx.drawImage(g, cx - w * 1.1, foot - h * .95, w * 2.2, h * 1.3); ctx.restore(); }
  function flag(x, y) { const s = im('flag_claw'); if (!s) return; const t = now(), W2 = s.width, H2 = s.height, n = 25, st = W2 / n, ph = x * .013, gu = .75 + .25 * Math.sin(t * .37 + ph); let px = x, off = 0;
    for (let i = 0; i < n; i++) { const u = i / n, a = Math.sin(t * 5.2 * gu - u * 7.5 + ph), dy = a * 9 * u ** .8 + u * u * 10 * (1.2 - gu), w = st * (.93 - .10 * Math.abs(Math.cos(t * 5.2 * gu - u * 7.5 + ph)) * u); ctx.drawImage(s, i * st, 0, st, H2, px, y + dy, w + .7, H2);
      const sh = Math.cos(t * 5.2 * gu - u * 7.5 + ph) * u; if (sh > .12) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.restore(); } px += w; } }
  drawBaked = (orig => function (o) { const here = o && world && world.mapName === MAP && o.id === 'r469_ov';
    if (here && o.img === 'r469_2a_lamp') { const t = now(), p = o.x * .017 + o.y * .011, q = Object.assign({}, o, { y: o.y + Math.sin(t * 1.3 + p) * 7 }), r0 = orig.call(this, q, arguments[1]); try { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 + .2 * Math.sin(t * 2.3 + p); const g = glowTex(); ctx.drawImage(g, q.x + o.w / 2 - 62, q.y + o.h * .52 - 62, 124, 124); ctx.restore(); } catch (e) {} return r0; }
    const r = orig.apply(this, arguments);
    if (here && o.img === 'r469_2a_sword') try { const g = im('sword_glow'), t = now(), u = .5 + .5 * Math.sin(t * 1.25); if (g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 + .65 * u; ctx.drawImage(g, o.x, o.y, o.w, o.h); ctx.globalAlpha = .22 * u; ctx.drawImage(g, o.x - 6, o.y - 6, o.w + 12, o.h + 12); const q = C.sE || (C.sE = spark('110,215,255')); for (let i = 0; i < 12; i++) { const v = (t * .22 + i / 12) % 1, an = i * 2.4; ctx.globalAlpha = Math.sin(v * Math.PI) * .85; ctx.drawImage(q, o.x + o.w * .46 + Math.cos(an + v) * 130 - 8, o.y + o.h * .93 - v * 330 + Math.sin(an) * 30, 14, 20); } ctx.restore(); } } catch (e) {}
    if (o && world && world.mapName === MAP && o.id === 'r469_ov') { try { const k = o.img;
      if (k === 'r469_2a_brazier') fire(o.x + o.w / 2, o.y + o.h * .30, 84, o.x % 12); else if (k === 'r469_2a_campfire') fire(o.x + o.w / 2, o.y + o.h * .66, 100, o.x % 12); else if (k === 'r469_2a_flagpole_skull') flag(o.x + o.w * .56, o.y + 62); } catch (e) {} }
    if (o && world && world.mapName === MAP && o.id === 'r469_ov') { try { const k = o.img;
      if (k === 'r469_2a_signpost') sign(o);
      if (o.r469loot && window.R469 && R469.LOOT2 && R469.LOOT2()[o.r469loot]) { const b = im('crate_open'); if (b) ctx.drawImage(b, o.x, o.y + o.h - b.height); } } catch (e) {} }
    return r; })(drawBaked);
  // ---------- 路标上的字 ----------
  function sign(o) { const t = (L.sign.find(s => s[0] === o.x && s[1] === o.y) || [])[2]; if (!t) return; ctx.save(); ctx.font = '600 25px "LXGW WenKai","Kaiti SC","STKaiti",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const x = o.x + o.w / 2, y = o.y + o.h * .385;
    ctx.fillStyle = 'rgba(255,238,206,.35)'; ctx.fillText(t, x + 1, y + 1.4); ctx.fillStyle = '#2b1a10'; ctx.fillText(t, x, y); ctx.restore(); }
  // ---------- 传送阵：石盘嵌在雪地里，纹路一明一暗；出口 = 虎头（青），成对的 = 双刀（金），断阵 = 裂开的红纹 ----------
  const PK = { E: 'tiger', P: 'blade', X: 'broken', Q: 'blade' }, PC = { E: '120,205,255', P: '255,205,110', X: '255,90,70', Q: '255,205,110' };
  window.R970_A.drawPad = (p, used, dead, t, going) => { const b = im('pad'), g = im('pad_' + PK[p.g]); if (!b || !g) return true; const [x, y] = p.fx, w = 300, h = 156, ph = p.c[0] * 1.7 + p.c[1]; ctx.save(); ctx.drawImage(b, x - w / 2, y - h / 2, w, h);
    let a = used ? .16 : .72 + .28 * Math.sin(t * 2.1 + ph); if (!used && p.g === 'X') a *= Math.sin(t * 17 + ph) * Math.sin(t * 5.3) > .55 ? .35 : 1; ctx.globalAlpha = a; ctx.drawImage(g, x - w / 2, y - h / 2, w, h);
    if (!used) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .30 * a; ctx.drawImage(g, x - w / 2, y - h / 2, w, h); const k = PC[p.g], n = 9; for (let i = 0; i < n; i++) { const u = (t * .33 + i / n) % 1, an = i * 2.4 + ph, px = x + Math.cos(an) * w * .40, py = y + Math.sin(an) * h * .36 - u * 88; ctx.globalAlpha = Math.sin(u * Math.PI) * .8; const q = C['s' + p.g] || (C['s' + p.g] = spark(k)); ctx.drawImage(q, px - 8, py - 11, 16, 22); } }
    ctx.restore(); return !going; };
  function spark(k) { const c = mk(32, 44), g = c.getContext('2d'); g.scale(1, 44 / 32); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.25, 'rgba(' + k + ',.8)'); r.addColorStop(1, 'rgba(' + k + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return c; }
  // ---------- 冻在冰里的小怪：远看是冰坨子，走近了冰壳发抖、炸开，才扑过来 ----------
  const ICEW = 122, ICEH = 188, near = 250;
  const frozen = a => a._ice !== 2;   // undefined = 冻着；数字 0<t = 正在破；2 = 出来了
  function shards() { if (C.sh) return C.sh; const s = im('ice_broken'); if (!s) return null; const A = [], w = s.width, h = s.height, nx = 3, ny = 5, P = []; let k = 7; const rd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([(i + (i && i < nx ? (rd() - .5) * .8 : 0)) * w / nx, (j + (j && j < ny ? (rd() - .5) * .8 : 0)) * h / ny]);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = P[j * (nx + 1) + i], b = P[j * (nx + 1) + i + 1], c = P[(j + 1) * (nx + 1) + i], d = P[(j + 1) * (nx + 1) + i + 1];
      for (const T of rd() < .5 ? [[a, b, c], [b, d, c]] : [[a, b, d], [a, d, c]]) { const x0 = Math.min(...T.map(q => q[0])), y0 = Math.min(...T.map(q => q[1])), x1 = Math.max(...T.map(q => q[0])), y1 = Math.max(...T.map(q => q[1])), e = mk(Math.ceil(x1 - x0) + 2, Math.ceil(y1 - y0) + 2), g = e.getContext('2d'); g.translate(-x0, -y0); g.beginPath(); T.forEach((q, n) => n ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.clip(); g.drawImage(s, 0, 0);
        const cx = (x0 + x1) / 2 / w - .5, cy = (y0 + y1) / 2 / h; A.push({ e, x: cx, y: cy, vx: cx * 620 + (rd() - .5) * 160, vy: -260 - (1 - cy) * 260 - rd() * 160, vr: (rd() - .5) * 9 }); } }
    return C.sh = A; }
  const hide = (f, on) => { const l = (world.mobs || []).filter(a => !a.hidden && frozen(a)); for (const a of l) a.hidden = true; try { return f(); } finally { for (const a of l) a.hidden = false; } };
  if (typeof tileMobs === 'function') tileMobs = (orig => function (dt, T, free) { if (!world || world.mapName !== MAP) return orig.apply(this, arguments); const t = now(), p = world.player;
    for (const a of world.mobs || []) { if (a._ice === 2 || a.hidden) continue; a.moving = false; a.tx = null; if (!a._ice) { a._t = a._t || 3 + Math.random() * 90; if (free && Math.hypot(p.x - a.x, (p.y - a.y) * 1.3) < near) { a._ice = t; a._n = (a._n || 0); try { playSnd('sfx_ice', .35); } catch (e) {} } }
      else if (t - a._ice > .62 && !a._b) { a._b = 1; S.shake = Math.max(S.shake || 0, 5); try { playSnd('sfx_ice', .6); } catch (e) {} BR.push({ x: a.x, y: a.y, t }); a.dir = p.x > a.x ? 1 : -1; } else if (t - a._ice > .95) { a._ice = 2; a.wait = .2; } }
    return hide(() => orig.call(this, dt, T, free)); })(tileMobs);
  const BR = [];
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a) { if (!a || !a.mob || a._ice === 2 || !world || world.mapName !== MAP || !(world.mobs || []).includes(a)) return orig.apply(this, arguments); const t = now(), s = im('ice_broken'), k = a._ice ? t - a._ice : 0, out = a._b;
    const sx = a._ice && !out ? Math.sin(t * 61) * (2 + k * 7) : 0; ctx.save(); ctx.translate(sx, 0); if (out) orig.apply(this, arguments); else orig.call(this, a, a._t || 3); if (s && !out) { const h = ICEH, w = ICEW; ctx.globalAlpha *= .58; ctx.drawImage(s, a.x - w / 2, a.y - h * .93, w, h); ctx.globalAlpha = .16 + (a._ice ? .5 * Math.min(1, k / .6) : 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s, a.x - w / 2, a.y - h * .93, w, h); } ctx.restore(); })(drawActorT);
  // ---------- 魔气：贴着地慢慢飘的紫雾；冰壳炸开的碎冰 ----------
  function fog() { if (C.f) return C.f; const c = C.f = mk(256, 128), g = c.getContext('2d'); g.scale(1, .5); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(150,80,255,.55)'); r.addColorStop(.5, 'rgba(96,48,200,.24)'); r.addColorStop(1, 'rgba(60,20,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return c; }
  tileAmbientHigh = (orig => function () { if (!world || world.mapName !== MAP) return orig.apply(this, arguments); const A = arguments, r = hide(() => orig.apply(this, A));
    try { const t = now(), c = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1, vw = W / z, vh = H / z, f = fog(); ctx.save(); ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 9; i++) { const px = 1500, py = 1050, x = ((i * 577 + t * (10 + i % 4 * 5) - c.x * .92) % px + px) % px - 250, y = ((i * 389 + 30 * Math.sin(t * .2 + i) - c.y * .92) % py + py) % py - 160, w = 460 + i % 3 * 170; if (x > vw || y > vh) continue; ctx.globalAlpha = .42 + .2 * Math.sin(t * .5 + i * 1.7); ctx.drawImage(f, c.x + x, c.y + y, w, w * .42); } ctx.restore();
      const S0 = shards(); for (let i = BR.length - 1; i >= 0; i--) { const b = BR[i], u = t - b.t; if (u > .9 || !S0) { if (u > .9) BR.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = Math.min(1, (0.9 - u) / .35); for (const q of S0) { const X = b.x + q.x * ICEW + q.vx * u, Y = b.y - ICEH * .95 + q.y * ICEH + q.vy * u + 900 * u * u, k = ICEW / (im('ice_broken').width); ctx.save(); ctx.translate(X, Y); ctx.rotate(q.vr * u); ctx.drawImage(q.e, -q.e.width * k / 2, -q.e.height * k / 2, q.e.width * k, q.e.height * k); ctx.restore(); } ctx.restore(); } } catch (e) {}
    return r; })(tileAmbientHigh);
  window.R970 = { L };
})();
