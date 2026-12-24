// ================= R1304 · 开始界面：能转的九曜星盘 =================
// 作者 12-24 00:29：「看一下《仙剑奇侠传三》那个开始界面，它是个轮盘……应该是一个可旋转的、可动态的，然后有那些按钮。这是开始的游戏界面，很重要」
//   08:50：「我觉得盘应该有六个标志」→ 初入仙途、前尘再续、问道设定、画卷琴音、原著长卷、执笔之人；08:57：「换成两张，一张是看海的，一张是城池那个」；20:35：「这个轮盘会转吗？」
// 三套画面，每次打开随机一套（网址加 #title=day / night / gate 可以指定）：
//   day 山海镜湖（白天）、night 镜湖星夜（Codex R1192）；gate 城门黑日（Codex R1086 → R1200，画里的黑日就是轮盘）
//   21:33：「这个转的太快了吧？是一直在缓缓的转呀。」→ 盘子自己一直慢慢地转，两分钟不到一圈；六块牌子跟着走，谁走到剑尖底下谁慢慢亮起来。
// 玩法：点哪块牌子，它原地亮一下就进去，不甩盘子；手指按着也能拨，松手慢慢缓下来，回到原来的速度。电脑：← → 拨一格，回车进剑尖底下那块。
// 接在 index.html 的标题循环上：画面走 R176_TITLE.draw，选中的牌子走 R1304.take()。
(function () {
  'use strict';
  if (window.R1304) return;
  const DIR = 'r1304wheel/', V = '?v=1', TAU = Math.PI * 2, STEP = TAU / 6, pad = i => String(i).padStart(2, '0');
  let key = ['day', 'night', 'gate'][Math.floor(Math.random() * 3)];
  try { const q = location.hash.match(/title=(day|night|gate)/); if (q) key = q[1]; } catch (e) {}
  const G = key === 'gate', N = key === 'night', sub = G ? 'c/' : N ? 'n/' : 'd/', L = {}, T0 = performance.now();
  const NEED = ['bg', 'front', 'ring2', 'ring3', 'core', 'bead', 'sword', 'plate_on', 'plate_off', 'txt_1', 'txt_2', 'txt_3', 'txt_4', 'txt_5', 'txt_6'].concat(G ? ['track', 'title', 'flame_00', 'ye', 'ye_00'] : ['ring1', 'glow', 'water', 'ye_00']), MORE = [];
  for (let i = 1; i < 12; i++) { MORE.push('ye_' + pad(i)); if (G) MORE.push('flame_' + pad(i)); }
  const load = k => { const im = new Image(); im.decoding = 'async'; im.onload = () => { L[k] = im; if (NEED.every(q => L[q])) MORE.splice(0).forEach(load); }; im.src = DIR + (k === 'title' && !G ? '' : sub) + k + '.webp' + V; };
  NEED.concat(G ? [] : ['title']).forEach(load);
  const ready = () => NEED.every(k => L[k]) && !!L.title;

  // 盘心、半径；六块牌子的位置（t＝0 在最上面，顺时针每 1 格一块）
  const C = G ? { x: 908, y: 264.5, R: 236 } : N ? { x: 640, y: 335, S: 575, r: 219, b: 107, d: 31, K: 190, R: 300 } : { x: 640, y: 285, S: 440, r: 184, b: 96.5, d: 24, K: 160, R: 236 };
  const HEX = [[906, 84], [1128, 196], [1126, 349], [909, 460], [697, 349], [693, 196]];   // 城门黑日：六块牌子照原画的位置，转的时候沿着这一圈滑过去
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function at(t) { if (!G) { const a = t * STEP; return [C.x + C.r * Math.sin(a), C.y - C.r * Math.cos(a)]; }
    t = (t % 6 + 6) % 6; const i = Math.floor(t), f = t - i, q = k => HEX[(i + k + 6) % 6]; return [cr(q(-1)[0], q(0)[0], q(1)[0], q(2)[0], f), cr(q(-1)[1], q(0)[1], q(1)[1], q(2)[1], f)]; }

  const W0 = TAU / 110;   // 自己转：110 秒一圈
  let rot = 0, vel = W0, aim = null, sec = 0, last = 0, down = null, pend = -1, lit = -1, litT = -9, seen = -1e9, ups = [], mouse = null; const KJ = [1, 0, 0, 0, 0, 0];   // KJ：每块牌子亮到几成（同一时刻只有最靠近剑尖的那块是亮的，半秒换过去，字不发糊）
  const top = () => ((-Math.round(rot / STEP)) % 6 + 6) % 6;
  const plates = () => [0, 1, 2, 3, 4, 5].map(j => { const p = at(j + rot / STEP); return [j, p[0], p[1]]; });
  const TX = {};   // 牌上的字：选中、没选中各一个颜色
  const txt = (j, on) => { if (G) return L['txt_' + (j + 1)]; const k = j + '|' + on; if (TX[k]) return TX[k]; const im = L['txt_' + (j + 1)], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = on ? '#431f07' : N ? '#fcfdff' : '#042826'; g.fillRect(0, 0, c.width, c.height); return (TX[k] = c); };
  const put = (im, x, y, w, h, r, fx) => { if (!im) return; ctx.save(); ctx.translate(x, y); if (r) ctx.rotate(r); if (fx) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); };
  // 会动的人：城门黑日只有头发、发带、衣袖那三块在动，拼回整张再画，不留接缝
  let yeC = null, yeF = -1; const YR = [[0, 0, 352, 552], [512, 104, 728, 592], [656, 600, 960, 880]];
  function person(f) { while (f > 0 && !L['ye_' + pad(f)]) f--; if (!G) return L['ye_' + pad(f)]; if (!yeC) { yeC = document.createElement('canvas'); yeC.width = 1366; yeC.height = 960; }
    if (yeF !== f) { yeF = f; const g = yeC.getContext('2d'), im = L['ye_' + pad(f)]; g.clearRect(0, 0, 1366, 960); g.drawImage(L.ye, 0, 0); let x = 0; for (const [a, b, c, d] of YR) { g.drawImage(im, x, 0, c - a, d - b, a, b, c - a, d - b); x += c - a; } } return yeC; }

  function step(now) { const dt = Math.min(.05, Math.max(0, now - last)); last = now; sec += dt; seen = performance.now();
    if (down) { /* 手指按着：跟着手走 */ }
    else if (aim != null) { const d = aim - rot; vel += (d * 14 - vel * 7.6) * dt; rot += vel * dt; if (Math.abs(d) < .01) { aim = null; } }
    else { vel += (W0 - vel) * (1 - Math.exp(-dt * 1.5)); rot += vel * dt; }
    const t = top(), hv = mouse && !down ? plateAt(mouse) : -1; for (let j = 0; j < 6; j++) { const g = j === lit || j === t || j === hv ? 1 : 0; KJ[j] += (g - KJ[j]) * (1 - Math.exp(-dt * (j === lit ? 14 : 6))); if (Math.abs(g - KJ[j]) < .004) KJ[j] = g; }
    if (lit >= 0 && now - litT > .42) { pend = lit; lit = -1; } }
  function board(now, canLoad, flashIdx) {
    const P = plates().sort((p, q) => KJ[p[0]] - KJ[q[0]] || p[2] - q[2]);
    for (const [j, x, y] of P) { const k = j === flashIdx ? 1 : KJ[j], dimm = j === 1 && !canLoad, pop = j === lit ? 1 + .06 * Math.sin(Math.min(1, (now - litT) / .42) * Math.PI) : 1;
      ctx.save(); if (dimm) ctx.globalAlpha *= .5; const mix = (im0, im1, w0, h0, w1, h1, ox0, oy0, ox1, oy1, fx) => { ctx.save(); ctx.globalAlpha *= k < 1 ? 1 : 0; put(im0, x + ox0, y + oy0, w0 * pop, h0 * pop, 0, fx); ctx.restore(); if (k > .01) { ctx.save(); ctx.globalAlpha *= k; put(im1, x + ox1, y + oy1, w1 * pop, h1 * pop); ctx.restore(); } };
      if (G) { const fx = x > C.x + 60, w1 = 245 + 37 * k; mix(L.plate_off, L.plate_on, 245, 101, w1, w1 * 123 / 282, 0, 0, 0, 0, fx); const tw = (132 + 22 * k) * pop; put(txt(j), x + (2 * k + (fx ? 1 : 9) * (1 - k)), y + 5 * k - 10 * (1 - k), tw, tw * 110 / 360); }
      else { const w0 = N ? 206 : 168, h0 = w0 * (N ? 92 / 236 : 74 / 186), w1 = N ? 206 + 50 * k : 168 + 24 * k, h1 = w1 * (N ? 91 / 306 : 69 / 209); mix(L.plate_off, L.plate_on, w0, h0, w1, h1, 0, 0, 0, 0); const tw = (N ? 118 + 16 * k : 104 + 10 * k) * pop, a = Math.max(0, Math.min(1, k * 2.4 - .7)); ctx.save(); ctx.globalAlpha *= 1 - a; put(txt(j, false), x, y, tw, tw * .29); ctx.restore(); if (a > .01) { ctx.save(); ctx.globalAlpha *= a; put(txt(j, true), x, y, tw, tw * .29); ctx.restore(); } }
      ctx.restore(); }
  }
  function draw(now, flashIdx, canLoad) {
    step(now); const f = Math.floor(sec * 10) % 12; ctx.save(); const s = W / 1280; if (s !== 1) ctx.scale(s, H / 720); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(L.bg, 0, 0, 1280, 720);
    if (G) {
      put(L.track, 892, 300.5, 727, 486); let k = f; while (k > 0 && !L['flame_' + pad(k)]) k--; put(L['flame_' + pad(k)], C.x, C.y, 572, 540); put(L.ring2, C.x, C.y, 572, 540, 0);
      ctx.save(); ctx.translate(C.x, C.y); ctx.scale(1, 540 / 572); ctx.rotate(rot * .8); ctx.drawImage(L.ring3, -286, -286, 572, 572); ctx.restore();
      const z = 31 * (1 + .18 * Math.sin(sec * 2.1)); put(L.core, C.x, C.y, z * 1.5, z * 1.5);
      for (const [x, y, d, p] of [[736, 127, 9, 0], [751, 117, 7, 1], [1133, 242, 8, 2], [1098, 388, 6, 3], [861, 63, 10, 4], [1115, 198, 7, 5], [697, 261, 9, 6], [1045, 419, 9, 7]]) { ctx.save(); ctx.globalAlpha = .55 + .45 * Math.sin(sec * 2.3 + p * 1.7); put(L.bead, x + 4 * Math.sin(sec * .7 + p), y - (sec * 9 + p * 13) % 26 + 13, d, d); ctx.restore(); }
      for (const [x, y, w, h, r, p] of [[683, 114, 43, 80, -16, 0], [1209, 265, 47, 91, 27, 2], [1094, 455, 45, 83, 34, 4]]) put(L.sword, x + 5 * Math.sin(sec * .8 + p), y + 7 * Math.sin(sec * 1.1 + p), w, h, (r + 3 * Math.sin(sec * .9 + p)) * Math.PI / 180);
      ctx.drawImage(person(f), 0, 0, 1024, 720); board(now, canLoad, flashIdx);   /* 牌子转到剑那边时从剑前面过，字不被挡住 */ put(L.front, 640 + 3 * Math.sin(sec * .3), 360, 1286, 723); put(L.title, 260, 634, 444, 128);
    } else {
      ctx.save(); ctx.globalAlpha = .82 + .18 * Math.sin(sec * .9); ctx.drawImage(L.water, 0, 0, 1280, 720); ctx.globalAlpha = .86 + .14 * Math.sin(sec * 1.3 + 1); ctx.drawImage(L.glow, 0, 0, 1280, 720); ctx.restore();
      N ? put(L.title, 190, 120, 316, 107) : put(L.title, 228, 98, 332, 112);
      const A = [rot, -rot * .8, rot * 1.25]; for (let j = 0; j < 3; j++) put(L['ring' + (j + 1)], C.x, C.y, C.S, C.S, A[j]);
      const z = 1 + .05 * Math.sin(sec * 1.7); put(L.core, C.x, C.y, C.K * z, C.K * z); for (let j = 0; j < 9; j++) { const t = A[2] + TAU * j / 9; put(L.bead, C.x + C.b * Math.sin(t), C.y - C.b * Math.cos(t), C.d, C.d); }
      N ? put(L.sword, 640, 109, 91, 218) : put(L.sword, 665, 97, 169, 182); board(now, canLoad, flashIdx);
      N ? put(person(f), 1145, 435, 318, 398) : put(person(f), 590, 600, 216, 196); ctx.drawImage(L.front, 0, 0, 1280, 720);
    }
    ctx.restore();
  }

  // ---------- 手势：拨盘子、点牌子 ----------
  const live = () => performance.now() - seen < 300 && !(window.GXSYS && GXSYS.isOpen) && !(window.R1304A && R1304A.isOpen) && !window.__R1304_PAGE;
  const pos = e => { const p = toLogical(e); return { x: p.x * 1280 / W, y: p.y * 720 / H }; };
  const plateAt = p => { let b = -1, bd = 1e9; for (const [j, x, y] of plates()) { const dx = Math.abs(p.x - x), dy = Math.abs(p.y - y); if (dx < (N ? 104 : G ? 104 : 88) && dy < (N ? 40 : 34)) { const d = dx + dy * 2; if (d < bd) { bd = d; b = j; } } } return b; };
  const ang = p => Math.atan2(p.y - C.y, p.x - C.x);
  window.addEventListener('pointerdown', e => { if (!live() || down || e.target !== cv) return; const p = pos(e), r = Math.hypot(p.x - C.x, p.y - C.y), j = plateAt(p); if (j < 0 && r > C.R) return;
    down = { id: e.pointerId, a: ang(p), x: p.x, y: p.y, moved: false, j, t: performance.now() }; aim = null; ups = [[performance.now(), rot]]; }, true);
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && live()) mouse = pos(e); if (!down || e.pointerId !== down.id) return; const p = pos(e), a = ang(p); if (Math.hypot(p.x - down.x, p.y - down.y) > 9) down.moved = true;
    if (down.moved) { const d = a - down.a; rot += Math.atan2(Math.sin(d), Math.cos(d)); ups.push([performance.now(), rot]); if (ups.length > 6) ups.shift(); } down.a = a; }, true);
  const up = e => { if (!down || e.pointerId !== down.id) return; const d = down; down = null;
    if (d.moved) { const n = performance.now(), u = ups.find(q => n - q[0] < 120) || ups[0], v = n - u[0] > 8 ? (rot - u[1]) / (n - u[0]) * 1000 : 0; vel = Math.max(-1.6, Math.min(1.6, v)); return; }   // 松手：带一点余劲，慢慢缓回自己的速度
    vel = W0; if (e.type !== 'pointerup' || d.j < 0 || lit >= 0) return; lit = d.j; litT = last; };
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  const near = r => Math.round(r / STEP) * STEP;
  window.addEventListener('keydown', e => { if (!live()) return; if (e.key === 'ArrowLeft') aim = near((aim == null ? rot : aim) + STEP); else if (e.key === 'ArrowRight') aim = near((aim == null ? rot : aim) - STEP); else if ((e.key === 'Enter' || e.key === ' ') && lit < 0) { lit = top(); litT = last; } });

  // 进了游戏就把这几十兆的图放掉
  const bye = setInterval(() => { try { if (!S.started) return; clearInterval(bye); setTimeout(() => { if (performance.now() - seen < 1500) return; for (const k in L) { L[k].src = ''; delete L[k]; } for (const k in TX) delete TX[k]; if (yeC) yeC.width = yeC.height = 0; }, 4000); } catch (e) {} }, 1500);
  window.GX_TITLE_WHEEL = true;   // 右上角那枚设定图标不用再画，盘上有「问道设定」
  window.R1304 = { on: true, key, get rot() { return rot; }, set rot(v) { rot = v; }, get vel() { return vel; }, set vel(v) { vel = v; }, press(j) { lit = j; litT = last; }, top, plates, take() { const p = pend; pend = -1; return p; }, waited: () => performance.now() - T0 };
  window.R176_TITLE = { ready, draw, hit: () => -1, theme: key };
})();
