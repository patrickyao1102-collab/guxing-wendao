// R1265 雷和光尘的手绘帧怎么取、怎么贴（图集 = Codex R1058；fxmeta.js 由 packfx.py 生成）。原画 24 帧，前后两格按时间过渡，不闪
(function () {
  'use strict';
  const M = window.R1265FX; if (!M || window.QLFX) return;
  const DIR = 'r1265ql/', VER = '?v=1', IM = {}, ok = im => !!(im && im.complete && im.naturalWidth);
  const img = f => { let im = IM[f]; if (!im) { im = IM[f] = new Image(); im.decoding = 'async'; im.src = DIR + f + '.webp' + VER; try { window.IMG_GUARD && IMG_GUARD.bump(im); } catch (e) {} } return im; };
  const FRONT = { blast: 1, landA: 1, landB: 1, landC: 1 };   // 碎石、落地是普通叠放，其余滤色
  function cell(c, n, i, a) { const r = M[n][i - 1]; if (!r || a <= .003) return; c.globalAlpha *= a; c.drawImage(IM[n], r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7]); }
  // 画第 f 格（可带小数，从 1 起）；调用前把画布原点摆好
  function at(c, n, f, op) { const im = img(n); if (!ok(im) || op <= 0) return; const L = M[n].length, i = Math.floor(f), m = f - i; c.save(); c.globalCompositeOperation = FRONT[n] ? 'source-over' : 'screen'; if (i >= 1 && i <= L) { c.save(); cell(c, n, i, op * (m < .5 || FRONT[n] ? 1 : 2 - 2 * m)); c.restore(); } if (i + 1 >= 1 && i + 1 <= L && !FRONT[n]) { c.save(); cell(c, n, i + 1, op * Math.min(1, 2 * m)); c.restore(); } c.restore(); }
  // 循环的地光、光尘（坐标就是 1280×720）
  function loop(c, n, t, op, per) { const im = img(n); if (!ok(im) || op <= 0) return; const u = (t / per * 24) % 24, a = Math.floor(u), m = u - a; c.save(); c.globalCompositeOperation = 'screen'; for (const [i, w] of [[a + 1, 1 - m], [(a + 1) % 24 + 1, m]]) { c.save(); cell(c, n, i, op * w); c.restore(); } c.restore(); }
  // 雷柱一类横着射的：嘴在 (120,350)、打到 (1020,350)，中段 [360,760) 拉长缩短；from、to 是屏幕坐标
  function ray(c, n, f, from, to, op = 1) {
    if (!ok(img(n))) return; const dx = to[0] - from[0], dy = to[1] - from[1], dist = Math.hypot(dx, dy) * 1.5; let e = dist - 900, s = 2 / 3; if (e < -330) { s *= dist / 570; e = -330; }
    c.save(); c.translate(from[0], from[1]); c.rotate(Math.atan2(dy, dx)); c.scale(s, s); c.translate(-120, -350); const m = 400 + e, part = (x, w, f2) => { c.save(); c.beginPath(); c.rect(x - .4, -400, w + .8, 1500); c.clip(); f2(); at(c, n, f, op); c.restore(); };
    if (n === 'charge') at(c, n, f, op); else if (n === 'roll') { c.translate(e, 0); at(c, n, f, op); } else { part(-400, 760, () => {}); part(360, m, () => { c.translate(360, 0); c.scale(m / 400, 1); c.translate(-360, 0); }); part(360 + m, 2000, () => c.translate(e, 0)); }
    c.restore(); }
  // 贴在一点上：图上的 (ax,ay) 对到屏幕 p，放大 s
  function pin(c, n, f, p, ax, ay, s, op = 1, rot = 0) { c.save(); c.translate(p[0], p[1]); if (rot) c.rotate(rot); c.scale(s, s); c.translate(-ax, -ay); at(c, n, f, op); c.restore(); }
  const want = l => l.forEach(img), ready = l => l.every(n => ok(img(n)));
  window.QLFX = { M, at, loop, ray, pin, want, ready, drop: () => { for (const k in IM) delete IM[k]; } };
})();
