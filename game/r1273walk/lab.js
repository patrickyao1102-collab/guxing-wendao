// ================= R1273 · 走路测试（作者 12-23：「你把这些都放到测试版里面做一个行走帧，就单独行走的，好吧？我去测一下。」）=================
// 只进测试版（tools/build_release.py 的 TEST_ONLY_JS）。进法：/play/?part=walk 直接进；测试面板最上面也有「走路测试」按钮。
// 只走路：没有剧情、没有怪、没有路人，不读不写存档。移速、镜头、摇杆、翻帧都用游戏自己的，和正式走路一样。
// 上排按钮当场换人 / 换衣服，下排：一排人一起走、自动走、换地图、镜头远近、退出。
(function () {
  if (window.GX_RELEASE) return;
  const ON = new URLSearchParams(location.search).get('part') === 'walk';
  const goto = part => { const u = new URLSearchParams(location.search); if (part) u.set('part', part); else u.delete('part'); location.search = u.toString(); };
  // ---- 测试面板入口（面板每次打开整块重画，按钮被冲掉就放回最上面）----
  (function addBtn(n) {
    const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 60) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    const h = document.createElement('h4'); h.textContent = '走路测试'; const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); b.textContent = ON ? '退出走路测试' : '只走路，几套衣服换着比'; b.onclick = () => goto(ON ? '' : 'walk'); row.appendChild(b);
    const put = () => { if (!pan.contains(row)) pan.prepend(h, row); }; put(); new MutationObserver(put).observe(pan, { childList: true });
  })();
  if (!ON) return;

  // ---- 不碰存档 ----
  try { const sp = Storage.prototype, g0 = sp.getItem, s0 = sp.setItem, r0 = sp.removeItem, hit = k => /^gx_save|^gx_playing/.test(String(k)), mem = {};
    sp.getItem = function (k) { return this === localStorage && hit(k) ? (k in mem ? mem[k] : null) : g0.apply(this, arguments); };
    sp.setItem = function (k, v) { if (this === localStorage && hit(k)) { mem[k] = String(v); return; } return s0.apply(this, arguments); };
    sp.removeItem = function (k) { if (this === localStorage && hit(k)) { delete mem[k]; return; } return r0.apply(this, arguments); }; } catch (e) {}

  // ---- 几个人的走路图：五行 = 下 / 左下 / 左 / 左上 / 上，格子 224×240，脚底 (112,232)；stand 站立格，first 第一张走路格 ----
  // 12-25 作者定要测的「新样子」：原来的衣服为底，袖子放宽、站着的手松开、脸和发冠重画。图是两倍大（每格 448×480，s: 2），手机上脸才细
  const WHO = [
    { n: '白袍·云山', src: 'walk8/yegx_xin8.webp?v=957', s: 1.5, stand: 8, first: 0, cnt: 8, k: .44 },
    { n: '流云仙衣', src: 'walk8/yegx_baijin8.webp?v=957', s: 1.5, stand: 8, first: 0, cnt: 8, k: .44 },
    { n: '白袍·常服', src: 'walk8/yegx_walk8.webp?v=957', stand: 8, first: 0, cnt: 8, k: .44 },
    { n: '原来的衣服', src: 'walk8/yegx_yuan8.webp?v=1', stand: 8, first: 0, cnt: 8, k: .44 },
    { n: '原衣更顺滑', srcs: [0, 1, 2, 3, 4].map(i => 'walk8/yuan24_' + i + '.webp?v=1'), cnt: 24, k: .44, sit: 3 },   // 一轮 24 张（每个方向一张图，8×3 格），站姿用上面那套
    { n: '云霆', src: 'walk8c/yunting.webp', stand: 0, first: 1, cnt: 8, k: 95 / 224 },
    { n: '林雪', src: 'walk8c/linxue.webp', stand: 0, first: 1, cnt: 8, k: 95 / 224 },
  ];
  for (const w of WHO) { if (w.srcs) { let k = 0; w.ims = w.srcs.map(u => { const m = new Image(); m.onload = () => { if (++k === w.srcs.length) w.ok = 1; }; m.src = u; return m; }); } else { w.im = new Image(); w.im.onload = () => { w.ok = 1; }; w.im.src = w.src; } }
  const MAPS = [['tj_yj_c', 670, 664, '四象剑坪'], ['tj_houshan', 1600, 955, '后山'], ['tj_shanmen', 1690, 560, '天剑山门'], ['tj_market', 3744, 3384, '集市']];
  const ZOOMS = [[1, '正常'], [1.5, '近一点'], [2.1, '贴近看']];
  const L = window.WALKLAB = { who: 0, line: false, auto: false, map: 0, zoom: 0, WHO, MAPS };
  let ready = false;

  // ---- 镜头远近（人和地图一起放大）----
  const zk = () => ZOOMS[L.zoom][0];
  VZ = (o => function () { return o.apply(this, arguments) * zk(); })(VZ);
  CZ = (o => function () { return o.apply(this, arguments) * zk(); })(CZ);

  // ---- 画人：翻帧和 r97_walk8.js 一样，按真走出去的路程翻（全速时一张 0.16 秒，一轮 8 张 1.28 秒）----
  const ROW = { down: [0, 0], down_left: [1, 0], left: [2, 0], up_left: [3, 0], up: [4, 0], right: [2, 1], down_right: [1, 1], up_right: [3, 1] };
  const D = { acc: 0, x: null, y: null, mv: false, s: 0 };
  function phase(moving) {   // 返回 -1 = 站住；否则 0~8 的小数（一轮 8 份）
    const p = world.player, now = performance.now();
    if (!moving) { D.acc = 0; D.x = p.x; D.y = p.y; D.mv = false; return -1; }
    if (D.x == null || !D.mv) { D.x = p.x; D.y = p.y; }
    const d = Math.min(40, Math.hypot(p.x - D.x, p.y - D.y)); D.x = p.x; D.y = p.y; D.mv = true;
    const full = WALK_FINAL_SPEED * AZ() * ((window.MAP_SPEED && MAP_SPEED[world.mapName]) || 1) * .16;
    D.acc += d / Math.max(1, full);
    if (d < .05) { if (!D.s) D.s = now; if (now - D.s > 150) return -1; } else D.s = 0;
    return D.acc % 8;
  }
  function man(c, w, r, ph, x, y, height) {
    if (w.srcs && ph < 0) w = WHO[w.sit]; if (!w.ok) return;
    const i = Math.floor(ph * w.cnt / 8) % w.cnt, sc = w.k * height / 95; let im = w.im, sx = (ph < 0 ? w.stand : w.first + i) * 224, sy = r[0] * 240;
    if (w.ims) { im = w.ims[r[0]]; sx = i % 8 * 224; sy = Math.floor(i / 8) * 240; }
    c.save(); c.translate(x, y); if (r[1]) c.scale(-1, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    const S2 = w.s || 1; c.drawImage(im, sx * S2, sy * S2, 224 * S2, 240 * S2, -112 * sc, -232 * sc, 224 * sc, 240 * sc); c.restore();
  }
  const GAP = 70;
  const hook = () => { if (typeof WalkLab === 'undefined' || !WalkLab.draw || !window.WALK8) return setTimeout(hook, 200);
    WalkLab.draw = (od => function (c, id, kind, dir, ph0, moving, x, y, height) {
      const r = ROW[dir]; if (!ready || kind !== 'guxing' || !r) return od.apply(this, arguments);
      const ph = phase(moving);
      if (!L.line) { man(c, WHO[L.who], r, ph, x, y, height); return { frame: 0 }; }
      WHO.filter(w => !w.solo).forEach((w, i) => { const px = x + (i - 2) * GAP;
        if (i !== 2) { c.save(); c.fillStyle = 'rgba(20,24,34,.28)'; c.beginPath(); c.ellipse(px, y - 1, 24, 7.5, 0, 0, 7); c.fill(); c.restore(); }
        man(c, w, r, ph, px, y, height);
        c.save(); c.font = '600 11.5px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(10,14,26,.8)'; c.strokeText(w.n, px, y + 11); c.fillStyle = '#fff3d0'; c.fillText(w.n, px, y + 11); c.restore(); });
      return { frame: 0 };
    })(WalkLab.draw);
  };
  hook();

  // ---- 按钮 ----
  const BT = () => { const o = []; let x = 262; const y = 12, h = 56;
    WHO.forEach((w, i) => { const wd = w.n.length > 3 ? 150 : 104; o.push({ x, y, w: wd, h, t: w.n, on: !L.line && L.who === i, f: () => { L.who = i; L.line = false; } }); x += wd + 10; });
    x = 262; const y2 = 78;
    for (const [t, wd, on, f] of [
      [L.line ? '一排一起走 开' : '一排一起走', 164, L.line, () => { L.line = !L.line; }],
      [L.auto ? '自动走 开' : '自动走', 130, L.auto, () => { L.auto = !L.auto; A.n = -1; if (!L.auto) input.joy = null; }],
      ['镜头：' + ZOOMS[L.zoom][1], 168, L.zoom > 0, () => { L.zoom = (L.zoom + 1) % ZOOMS.length; }],
      ['换地图', 116, false, () => { L.map = (L.map + 1) % MAPS.length; enter(); }],
      ['退出', 92, false, () => goto('')]]) { o.push({ x, y: y2, w: wd, h: 50, t, on, f }); x += wd + 10; }
    return o; };
  const toL = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
  let eat = null, fa = 1;
  const stop = e => { e.stopImmediatePropagation(); e.preventDefault(); };
  window.addEventListener('pointerdown', e => { if (!ready || e.target !== cv || !free()) return; const p = toL(e), b = BT().find(b => p.x >= b.x - 4 && p.x <= b.x + b.w + 4 && p.y >= b.y - 4 && p.y <= b.y + b.h + 4);
    if (b) { eat = e.pointerId; stop(e); b.f(); } else if (L.auto) { L.auto = false; if (!(p.x < 300 && p.y > H - 320)) input.joy = null; } }, { capture: true });   // 手一碰摇杆或者画面就停掉自动走
  window.addEventListener('keydown', () => { if (L.auto) { L.auto = false; input.joy = null; } });
  for (const ev of ['pointerup', 'pointercancel', 'pointermove']) window.addEventListener(ev, e => { if (e.pointerId !== eat) return; stop(e); if (ev !== 'pointermove') eat = null; }, { capture: true });
  const free = () => world && world.map && S.scene === drawMap && !(typeof MAP_LOADING === 'function' && MAP_LOADING());
  drawMapHud = (o => function () { const r = o.apply(this, arguments); if (!ready || !free()) return r;
    fa += ((world.player.moving ? .4 : 1) - fa) * .12; ctx.save(); ctx.globalAlpha = fa; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';   // 走起来按钮淡下去，不挡人
    for (const b of BT()) { roundRect(b.x, b.y, b.w, b.h, 14); ctx.fillStyle = b.on ? 'rgba(150,98,30,.92)' : 'rgba(18,22,36,.74)'; ctx.fill(); ctx.lineWidth = b.on ? 2.6 : 1.4; ctx.strokeStyle = b.on ? '#ffe08a' : 'rgba(232,196,120,.55)'; ctx.stroke();
      ctx.font = '600 23px ' + FONT; ctx.fillStyle = b.on ? '#fff6d8' : '#eadfc4'; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 1); }
    ctx.restore(); return r; })(drawMapHud);

  // ---- 自动走：八个方向走一圈回到原处，停一停再走。一个人走大圈，一排人走小圈（剑坪刚好走得开）----
  const A = { t: 0, n: -1 }, Q = Math.SQRT1_2, SEQ = [[1, 0], [Q, Q], [0, 1], [-Q, Q], [-1, 0], [-Q, -Q], [0, -1], [Q, -Q]], REST = 1.1;
  const LEGS = () => L.line || L.map ? [.75, .75, .75, .75, .75, .75, .75, .75] : [1.8, .6, .8, .6, 1.8, .6, .8, .6];
  const HOME = () => L.map ? null : L.line ? [586, 446] : [468, 462];
  function auto(dt) { const g = LEGS(), sum = g.reduce((a, b) => a + b, 0), p = world.player;
    if (A.n < 0 || A.line !== L.line || A.t >= sum + REST) { const h = HOME(); if (h && Math.hypot(p.x - h[0], p.y - h[1]) > 14) { p.x = h[0]; p.y = h[1]; D.x = null; } A.t = 0; A.n = 0; A.line = L.line; }
    let u = A.t, i = 0; while (i < 8 && u >= g[i]) u -= g[i++]; input.joy = i < 8 ? { x: SEQ[i][0], y: SEQ[i][1], m: 1 } : null; A.t += dt; }
  let last = performance.now();
  setInterval(() => { const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; if (!ready || !free()) return;
    if (L.auto) auto(dt);
    if (window.YEGX_BP) { const v = window.YEGX_OUTFIT && YEGX_OUTFIT.get() === 'guxing' ? 1 : YEGX_BP.on() ? 0 : 2; if (seen !== null && seen !== v) { L.who = v; L.line = false; } seen = v; }   // 在问道录里换了装，这里跟着换
    sweep(); }, 33);
  let seen = null;

  // ---- 只留他一个人：路人、怪、剧情触发点、出口、对话都清掉 ----
  function sweep() { const p = world.player, T = world.map && world.map.T; if (!p) return;
    if (world.actors && world.actors.some(a => a !== p)) world.actors = world.actors.filter(a => a === p);
    if (world.triggers && world.triggers.length) world.triggers.length = 0; if (world.mobs && world.mobs.length) world.mobs.length = 0; if (world.followers && world.followers.length) world.followers.length = 0;
    if (T && T.doors && T.doors.length) T.doors = [];
    if (S.party && S.party.length) S.party = []; S.quest = ''; if (world.locked) world.locked = false; if (S.fade) S.fade = 0; try { if (dialog) dialog = null; if (choice) choice = null; } catch (e) {} }
  function enter() { const m = MAPS[L.map]; L.auto = false; A.n = -1; input.joy = null; S.hud = true; S.fade = 0; tileSetMap(m[0], m[1] / 64 - .5, m[2] / 64 - .8, 'down'); S.scene = drawMap; world.locked = false; D.x = null; ready = true; sweep(); }
  const boot = n => { if (typeof tileSetMap !== 'function' || !TMAPS[MAPS[0][0]] || !WHO[L.who].ok && n < 60) return setTimeout(() => boot(n + 1), 200);
    const st = document.createElement('style'); st.textContent = '#r640b,#tjBtn{display:none!important}#dbgBtn{opacity:.4}'; document.head.appendChild(st); enter(); };
  if (document.readyState === 'complete') setTimeout(() => boot(0), 200); else window.addEventListener('load', () => setTimeout(() => boot(0), 200));
})();
