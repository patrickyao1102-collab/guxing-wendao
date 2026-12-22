// ================= R969 · 万妖塔二层蛟窟：寒潭的水流动、寒蛟游动（作者 12-22：「冰窟寒潭还得是流动的，然后蛟也是动态的」）=================
// · 镇链深潭（wyt2_7）：潭水轻轻流；潭底一双冰蓝眼睛拖着黑影游来游去。12-23 起：渡灯亮着时眼睛追着灯走；灯被风吹灭 → 越游越快（R969.stir）→ 整幅破水、对话、开打都在 r987/lamp.js。
//   图上原来画死的蛟和「蛟身水纹」不再画。伏蛟以后眼睛半睁；直战打赢以后没有眼睛。
// · 冰窟冻河（wyt2_6）：冰面不动，冰底下的暗流往东淌；冰下蛟影在河底慢慢巡游，头一回滑冰时照旧跟着人游走（那段演出在 r627_floor.js，没动）。
// 关掉：网址加 ?jiao969off
(function () {
  'use strict';
  if (/[?&]jiao969off\b/.test(location.search) || typeof tileAmbientLow !== 'function' || typeof drawBaked !== 'function' || typeof TMAPS === 'undefined') return;
  const DIR = 'r969/', V = '?v=11'/* 图没换，版本号不动 */, IM = {};
  const im = f => { let o = IM[f]; if (!o) { o = IM[f] = new Image(); o.src = DIR + f + '.webp' + V; } return o.complete && o.naturalWidth ? o : null; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const now = () => performance.now() / 1000, C = {}, L = {};
  const due = (k, t, ms) => { if (t - (L[k] || 0) < ms / 1000 && t >= (L[k] || 0)) return false; L[k] = t; return true; };
  function tile(g, d, ox, oy, w, h, s) { const W = d.width * s, H = d.height * s; ox = (ox % W + W) % W; oy = (oy % H + H) % H; for (let y = oy - H; y < h; y += H) for (let x = ox - W; x < w; x += W) g.drawImage(d, x, y, W, H); }
  // ---------- 深潭：两层水纹对着慢慢流；潭底黑沉沉的，寒蛟一双冰蓝的眼睛游来游去 ----------
  const P7 = [180, 60, 2440, 410], K = .5;
  let calm = false, gone = false, BURST = null;
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // 眼睛此刻在哪、睁多大、朝哪边游。平时在潭底慢慢游来游去，隔一阵眨一下；破水前越游越快（作者 12-22 四改：「蓝晶晶的眼睛……动来动去，然后轰轰轰盘旋飞出来」）
  const RX = 470, at = (ph, k) => [1220 + RX * Math.sin(ph) * k, 214 + 74 * Math.sin(ph * 1.7 + .8)];
  // 12-23《渡口的灯》：渡灯点亮以后眼睛追着灯走（R987.follow 给出灯在哪），停在灯正下方，微微晃
  let LX = null, LT = 0; const tail = [];
  function lampEye(t) { const q = window.R987 && R987.follow && R987.follow(); if (!q || gone) { LX = null; tail.length = 0; return null; }
    const tx = Math.max(150, Math.min(P7[2] - 150, q[0] - P7[0])), dt = Math.min(.1, Math.max(0, t - LT)); LT = t; if (LX == null) LX = 1220 + RX * Math.sin(t * .21); const v0 = tx - LX, stp = Math.max(-430 * dt, Math.min(430 * dt, v0 * Math.min(1, dt * 1.6))); LX += stp;
    const p = [LX + 9 * Math.sin(t * 1.1), 268 + 12 * Math.sin(t * .8)]; tail.unshift(p); if (tail.length > 90) tail.length = 90; const u = t % 5.2, o = 1 - .97 * Math.max(0, 1 - Math.abs(u - 2.2) / .15); return { o, p, trail: i => tail[Math.min(tail.length - 1, i * 4)], v: Math.max(-1, Math.min(1, v0 / 260)) }; }
  function eye(t) { const le = lampEye(t); if (le) return le; const w = calm ? .10 : .21, ph = t * w, u = t % (calm ? 9 : 5.2), n = Math.floor(t / 5.2) % 3; let o = 1 - .97 * Math.max(0, 1 - Math.abs(u - 2.2) / .15) - (n === 1 ? .97 * Math.max(0, 1 - Math.abs(u - 2.62) / .13) : 0); if (calm) o *= .5;
    return { o: Math.max(0, o), p: at(ph, 1), trail: i => at(ph - i * .055, 1), v: Math.cos(ph) }; }
  function eyes(g, x, y, o, s, k, v) { if (o < .02) return; g.save(); g.translate(x, y); g.rotate((v || 0) * .07); g.scale(s, s);
    for (const d of [-1, 1]) { const far = 1 - .22 * Math.max(0, -d * (v || 0)); g.save(); g.translate(d * 62 * (1 - .12 * Math.abs(v || 0)), 0); g.scale(-d * far, far); g.rotate(.30); const h = 17 * o;
      g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(0, 0, 2, 0, 0, 88); r.addColorStop(0, `rgba(120,232,255,${.70 * o * k})`); r.addColorStop(.35, `rgba(40,150,255,${.30 * o * k})`); r.addColorStop(1, 'rgba(0,50,160,0)'); g.fillStyle = r; g.fillRect(-90, -90, 180, 180);
      g.globalCompositeOperation = 'source-over'; g.beginPath(); g.moveTo(-35, 0); g.quadraticCurveTo(-4, -h * 1.35, 35, -h * .15); g.quadraticCurveTo(2, h * 1.15, -35, 0); const e = g.createRadialGradient(0, -h * .1, 1, 0, 0, 34); e.addColorStop(0, '#f4feff'); e.addColorStop(.28, '#9cf0ff'); e.addColorStop(.62, '#38b4ff'); e.addColorStop(1, '#0f5fd8'); g.globalAlpha = Math.min(1, o * 1.3) * k; g.fillStyle = e; g.fill();
      g.beginPath(); g.ellipse(1, -h * .08, 3.4, h * .78, 0, 0, 7); g.fillStyle = '#021026'; g.fill(); g.beginPath(); g.ellipse(-7, -h * .42, 4, h * .16, -.3, 0, 7); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); g.restore(); } g.restore(); }
  // 眼睛后面拖着的一截黑影：顺着刚才游过的路，越往后越细
  function body(g, E) { if (!E.trail) return; g.save(); g.fillStyle = 'rgba(2,14,26,.30)'; for (let i = 0; i < 22; i++) { const [x, y] = E.trail(i), r = (i < 2 ? 78 : 66 * (1 - i / 24)) * K; g.beginPath(); g.ellipse(x * K, (y + 16) * K, r * 1.5, r * .62, 0, 0, 7); g.fill(); } g.restore(); }
  function pool(t) { const lo = im('low7'), d = im('det7'), m = im('pool7'); if (!lo || !d || !m) return C.p7 || null;
    const c = C.p7 || (C.p7 = mk(P7[2] * K, P7[3] * K)); if (!due('p7', t, 40)) return c; const g = c.getContext('2d'), w = c.width, h = c.height;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.drawImage(lo, 0, 0, w, h);
    const E = BURST ? BURST.E : gone ? null : eye(t), q = BURST ? 1.25 + BURST.eye * .3 : 1.25;
    if (E) { const x = E.p[0] * K, y = E.p[1] * K; body(g, E); g.save(); g.translate(x, y + 6); g.scale(1, .34); const r = g.createRadialGradient(0, 0, 20, 0, 0, 260); r.addColorStop(0, 'rgba(0,12,26,.72)'); r.addColorStop(1, 'rgba(0,12,26,0)'); g.fillStyle = r; g.fillRect(-260, -260, 520, 520); g.restore(); eyes(g, x, y, E.o, K * q, 1, E.v); }
    g.globalCompositeOperation = 'hard-light'; g.globalAlpha = .8; tile(g, d, -t * 11, 7 * Math.sin(t * .4), w, h, K); g.globalAlpha = .45; tile(g, d, 90 + t * 8, 30 + t * 4, w, h, K * 1.4);
    if (E && calm) { const x = E.p[0] * K, y = (E.p[1] + 46) * K, a = .5 + .08 * Math.sin(t * 5.3) + .05 * Math.sin(t * 8.7); g.globalCompositeOperation = 'lighter'; g.save(); g.translate(x, y); g.scale(1, .55); const l = g.createRadialGradient(0, 0, 3, 0, 0, 120); l.addColorStop(0, `rgba(255,206,120,${a})`); l.addColorStop(.35, `rgba(255,176,84,${a * .35})`); l.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = l; g.fillRect(-120, -120, 240, 240); g.restore(); }
    if (E) { g.globalCompositeOperation = 'source-over'; eyes(g, E.p[0] * K, E.p[1] * K, E.o, K * q, .62, E.v); }   // 水纹盖过以后再透一层上来，隔着水也看得清
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, w, h); return c; }
  // ---------- 灯灭以后：潭底那双眼睛睁大、越游越快，水面一阵阵抖（整幅破水由 r987/lamp.js 接着播 Codex R980 那段动画）----------
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  function stir(sec) { if (gone || !world || world.mapName !== 'wyt2_7' || BURST) return Promise.resolve(false);
    return new Promise(res => { const E = eye(now()); BURST = { t0: now(), dur: sec || 1.8, eye: 0, ph: 0, E, a0: Math.asin(Math.max(-1, Math.min(1, (E.p[0] - 1220) / RX))), res }; snd('sfx_wind', .5); }); }
  function end(ok) { const B = BURST; BURST = null; if (B) B.res(ok); }
  function low(B) { const t = now() - B.t0, u = Math.min(1, t / B.dur), ang = B.a0 + t * 1.6 + 3.4 * t * t, rx = RX * (1 + .15 * sm(u)); B.eye = sm(t / .6);
    B.E = { o: 1, p: [1220 + rx * Math.sin(ang), 214 + 96 * Math.sin(ang + 1.2)], trail: i => [1220 + rx * Math.sin(ang - i * .13), 214 + 96 * Math.sin(ang - i * .13 + 1.2)], v: Math.cos(ang) };
    if (t > .4) S.shake = Math.max(S.shake || 0, 2 + 6 * u); if (t >= B.dur) end(true); }
  tileAmbientHigh = (orig => function () { const r = orig.apply(this, arguments); if (BURST) try { low(BURST); } catch (e) { end(false); } return r; })(tileAmbientHigh);
  // ---------- 冻河：冰底下的暗流 ----------
  const P6 = [0, 1000, 2800, 440];
  function river(t) { const d = im('det6'), m = im('river6'); if (!d || !m) return C.r6 || null;
    const c = C.r6 || (C.r6 = mk(700, 110)); if (!due('r6', t, 50)) return c; const g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#808080'; g.fillRect(0, 0, 700, 110);
    tile(g, d, t * 11, 2 * Math.sin(t * .5), 700, 110, .62); g.globalAlpha = .5; tile(g, d, 60 + t * 19, 20, 700, 110, .9);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0, 700, 110); return c; }
  tileAmbientLow = (orig => function (T, cam, n) { const r = orig.apply(this, arguments);
    try { const m = world && world.mapName; if (m === 'wyt2_7') { const c = pool(now()); if (c) ctx.drawImage(c, ...P7); }
      else if (m === 'wyt2_6') { const c = river(now()); if (c) { ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha *= .75; ctx.drawImage(c, ...P6); ctx.restore(); } } } catch (e) {}
    return r; })(tileAmbientLow);
  // ---------- 游动：一条横着的身子切成窄条，浪从头传到尾 ----------
  // 头（前三成）整块轻轻浮沉，不切不歪；往后摆幅慢慢加大。amp 摆幅，sp 快慢
  const HEAD = .27;
  function swim(g, src, t, amp, sp, ox, oy, st) { const W = src.naturalWidth || src.width, H = src.naturalHeight || src.height, hx = Math.round(W * HEAD);
    const y = u => { const k = Math.max(0, (u - HEAD) / (1 - HEAD)); return amp * (.16 * Math.sin(t * sp) * (1 - k) + k ** 1.15 * Math.sin(t * sp - k * 5.4) + .16 * k * Math.sin(t * sp * .5 + k * 2)); };
    g.drawImage(src, 0, 0, hx, H, ox, oy + y(0), hx, H);
    for (let x = hx; x < W; x += st) { const w = Math.min(st, W - x), a = y((x + w / 2) / W); g.drawImage(src, x, 0, w, H, ox + x, oy + a, w + .6, H); } }
  const PAD = 70;
  function shadow(t) { const s = im('shadow'); if (!s) return C.s6 || null; const W = s.naturalWidth, H = s.naturalHeight, c = C.s6 || (C.s6 = mk((W + PAD * 2) * .5, (H + PAD * 2) * .5)); if (!due('s6', t, 40)) return c;
    const g = c.getContext('2d'); g.setTransform(.5, 0, 0, .5, 0, 0); g.clearRect(0, 0, W + PAD * 2, H + PAD * 2); swim(g, s, t, 32, 2.1, PAD, PAD, 8); return c; }
  drawBaked = (orig => function (o) {
    if (!o || o.r627w == null || !world || (world.mapName !== 'wyt2_7' && world.mapName !== 'wyt2_6')) return orig.apply(this, arguments);
    const id = o.uid || '';
    if (world.mapName === 'wyt2_7') {
      if (/_蛟身水纹$/.test(id)) { if (im('pool7') && im('det7')) return; return orig.apply(this, arguments); }
      if (/_寒蛟$/.test(id)) { if (im('pool7') && im('det7')) return; return orig.apply(this, arguments); }   // 水面上不再画蛟，只留潭底的眼睛（pool 里）
      return orig.apply(this, arguments); }
    if (/_冰下蛟影$/.test(id)) { const t = now(), c = im('shadow') && shadow(t); if (!c) return orig.apply(this, arguments); IMG.r969_s = c;
      const w = c.width * 2, h = c.height * 2, u = Math.sin(t * .11), lp = window.R987 && R987.follow && R987.follow(); let sx = 520 + 330 * u;
      if (lp) { const tx = Math.max(-260, Math.min(2800 - w + 260, lp[0] - w * .34)), dt = Math.min(.1, Math.max(0, t - (L.st || t))); if (L.sx == null) L.sx = sx; L.sx += Math.max(-520 * dt, Math.min(520 * dt, (tx - L.sx) * Math.min(1, dt * 1.4))); sx = L.sx; } else L.sx = null; L.st = t;
      const q = Object.assign({}, o, { img: 'r969_s', x: sx, y: o.y + (o.h - h) / 2 + 6 + 10 * Math.sin(t * .37), w, h }); return orig.call(this, q, arguments[1]); }
    return orig.apply(this, arguments); })(drawBaked);
  // 伏蛟以后眼睛半睁、很慢；直战打赢（蛟已化水）就什么都没有
  setInterval(() => { try { if (!world || world.mapName !== 'wyt2_7') return; const f = (S.flags && S.flags.r627) || {}, st = f.f2j || {}; calm = !!(st.sealed && st.bossWon); gone = !!(st.bossWon && !st.sealed); } catch (e) {} }, 500);
  // 寒潭的战斗背景（Codex R977）：左边水、右边岸。进图就载；没载到时 r627_floor.js 照旧用雪城那张
  const BGB = new Image(); BGB.onload = () => { IMG.bg_hantan = BGB; };
  tileSetMap = (orig => function (m) { if (m === 'wyt2_7' && !BGB.src) BGB.src = DIR + 'x/bgb.webp?v=1'; return orig.apply(this, arguments); })(tileSetMap);
  window.R969 = { pool, river, shadow, stir, eye };
})();
