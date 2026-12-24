// ================= R1298 · 幽影林的暗（作者 12-24 16:55：「幽影林就应该是暗的啊」）=================
// 原来只在整张图上盖一层很淡的灰（10%），看着是「灰」，不是「暗」。这里照载入插画、战斗背景那种青蓝夜色压一层；
// 按来历里写的「青蓝雾霭终年弥漫，林下菌菇入夜生光」：地上的菌菇、挂花的老树会发出淡淡的青光、紫光，林子里有流萤，几团雾慢慢飘。
// 人身边留一圈淡淡的亮，路看得清。只管追虎迷径、林尽闻声两张；地图、摆件、剧情一样没动。关掉：网址加 ?r1298off
(function () {
  'use strict';
  if (window.R1298 || typeof tileAmbientHigh !== 'function' || typeof TMAPS === 'undefined' || new URLSearchParams(location.search).has('r1298off')) return;
  const YY = { m_yy_tiger: 1, m_yy_verge: 1 };
  const dot = st => { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'), r = g.createRadialGradient(96, 96, 0, 96, 96, 96); for (const [t, s] of st) r.addColorStop(t, s); g.fillStyle = r; g.fillRect(0, 0, 192, 192); return c; };
  let P = null;
  const make = () => P = {
    teal: dot([[0, 'rgba(150,255,235,.72)'], [.12, 'rgba(90,235,220,.40)'], [.45, 'rgba(30,150,160,.15)'], [1, 'rgba(0,60,80,0)']]),
    vio: dot([[0, 'rgba(215,180,255,.55)'], [.14, 'rgba(160,110,245,.31)'], [.5, 'rgba(90,50,190,.12)'], [1, 'rgba(30,0,80,0)']]),
    moon: dot([[0, 'rgba(196,232,236,.34)'], [.4, 'rgba(120,186,200,.18)'], [1, 'rgba(60,120,150,0)']]),
    mist: dot([[0, 'rgba(150,205,215,.20)'], [.5, 'rgba(120,180,200,.11)'], [1, 'rgba(90,150,180,0)']]) };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  let last = null, L = [];
  const lamps = T => { last = T; L = []; let i = 0;
    for (const q of T.objs || []) { i++; const s = q.img || '';
      if (/mushroom/.test(s)) L.push([q.x + q.w / 2, q.y + q.h * .55, 150, i % 3 === 0, i]);
      else if (/vine_tree|wisteria/.test(s) && rnd(i, 1) < .5) L.push([q.x + q.w * .5, q.y + q.h * .72, 210, true, i]);
      else if (/fern|reed|shrub/.test(s) && rnd(i, 2) < .16) L.push([q.x + q.w / 2, q.y + q.h * .6, 90, !!(i % 2), i]); } };
  function dusk(T, cam, now) {
    if (!P) make(); if (last !== T) lamps(T);
    const z = VZ(), vw = W / z, vh = H / z, x0 = cam.x, y0 = cam.y, p = world.player;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(100,134,157)'; ctx.fillRect(x0 - 2, y0 - 2, vw + 4, vh + 4);
    ctx.globalCompositeOperation = 'lighter';
    if (p && !p.hidden) { ctx.globalAlpha = .5; ctx.drawImage(P.moon, p.x - 300, p.y - 360, 600, 600); }
    for (const [x, y, r, v, i] of L) { if (x + r < x0 || x - r > x0 + vw || y + r < y0 || y - r > y0 + vh) continue; ctx.globalAlpha = .76 + .24 * Math.sin(now * 1.1 + i * 1.7); ctx.drawImage(v ? P.vio : P.teal, x - r, y - r, r * 2, r * 2); }
    // 流萤：跟着地图走，不粘在屏幕上
    const cw = 1700, ch = 1000;
    for (let k = 0; k < 34; k++) { const a = Math.sin(now * .8 + k * 2.4); if (a < .08) continue;
      const wx = rnd(k, 11) * cw + Math.sin(now * .23 + k) * 60, wy = rnd(k, 12) * ch + Math.cos(now * .31 + k * 2) * 40;
      const px = x0 + ((wx - x0) % cw + cw) % cw - 60, py = y0 + ((wy - y0) % ch + ch) % ch - 40; if (px > x0 + vw + 20 || py > y0 + vh + 20) continue;
      const s = 9 + rnd(k, 13) * 9; ctx.globalAlpha = a * .8; ctx.drawImage(k % 4 ? P.teal : P.vio, px - s, py - s, s * 2, s * 2); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .42;
    for (let k = 0; k < 6; k++) { const w = 900 + rnd(k, 21) * 700, h = 260 + rnd(k, 22) * 160, span = vw + w * 2, sx = ((rnd(k, 23) * span + now * (7 + k * 2) - x0 * .6) % span + span) % span - w, sy = ((rnd(k, 24) * (vh + h) - y0 * .6) % (vh + h) + vh + h) % (vh + h) - h / 2; ctx.drawImage(P.mist, x0 + sx - w / 2, y0 + sy - h / 2, w, h); }
    ctx.restore();
  }
  tileAmbientHigh = (o => function (T, cam, now) { const r = o.apply(this, arguments); try { if (YY[world.mapName] && cam && T) dusk(T, cam, now); } catch (e) {} return r; })(tileAmbientHigh);
  window.R1298 = { YY };
})();
