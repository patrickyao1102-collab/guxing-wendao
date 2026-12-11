// ================= R655 · 首领战界面让开首领（只进测试版）=================
// 录屏里发现首领战界面挡住首领：① 行动圆盘（R86/R87 圆形剑印）压在首领腿前；② 首领名牌长血条（r375）压在肩膀上；③ 脚下妖阵光轮（r377）太显眼；
// ④ 首领招式名（碑行等，floatText 毛笔大字）太贴顶上「请选择行动」那行。
// 方案（Claude 主会话定）：只在首领战（殷无赦 r651 / 负城庙祝 r654 / 其他万妖塔首领 _tw）里改，普通战斗一律不动。
//   ① 圆盘整体挪到右下、当前行动队员左边（在首领右缘和我方左缘之间），点选 / 悬停坐标跟着反算；
//   ② 名牌按首领这一帧实际画出来的图像外框（跟踪 drawUnit 里正常混合的 drawImage）放到头顶上方，居中；顶上留出「请选择行动」那条，放不下就缩小（最小 0.6）；
//   ③ 脚下光轮（地上光 + 妖阵）透明度 ×0.5、尺寸 ×0.82（r377 里 R377_SEALK 钩子）；
//   ④ 首领战里首领的毛笔招式名若落在顶部 150 像素以内，往下挪 40 像素；名牌现在在头顶，喊招式名那一两秒名牌淡下去让字露出来。
(function () {
  if (window.R655 || typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const isMz = u => u && (u._r654 || u._mk === 'tw_miaozhu' || (u._mkP && /miaozhu|shanshen/.test(u._mkP.join(','))));
  const isYws = u => u && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const isBossU = u => u && u.side === 'enemy' && (u._tw || isYws(u) || isMz(u) || (u.boss && u._mkP));
  const bossFight = () => { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies) return null;
      let best = null; for (const u of b.enemies) if (isBossU(u) && u.alive !== false && (!best || (u.maxhp || 0) > (best.maxhp || 0))) best = u;
      if (!best && b.cfg && b.cfg.boss && /首领测试/.test(b.cfg.title || '')) best = b.enemies.find(u => u && u.boss && u.alive !== false) || null;
      return best; } catch (e) { return null; } };

  // ---------- 跟踪首领这一帧实际画出来的外框（游戏坐标） ----------
  let track = null;
  const di = CanvasRenderingContext2D.prototype.drawImage;
  ctx.drawImage = function (im, a, b2, c, d, e, f, g, h) {
    if (track && ctx.globalCompositeOperation === 'source-over' && ctx.globalAlpha > .3) { try {
      let x, y, w, hh; if (arguments.length >= 9) { x = e; y = f; w = g; hh = h; } else if (arguments.length >= 5) { x = a; y = b2; w = c; hh = d; } else { x = a; y = b2; w = im.width; hh = im.height; }
      if (Math.abs(w) > 60 && Math.abs(hh) > 60) { const M = track.inv.multiply(ctx.getTransform());
        for (const [px, py] of [[x, y], [x + w, y], [x, y + hh], [x + w, y + hh]]) { const q = M.transformPoint(new DOMPoint(px, py)); const B = track.box; if (q.x < B.x0) B.x0 = q.x; if (q.x > B.x1) B.x1 = q.x; if (q.y < B.y0) B.y0 = q.y; if (q.y > B.y1) B.y1 = q.y; } } } catch (er) {} }
    return di.apply(this, arguments); };
  drawUnit = (orig => function (u) {
    if (!(u && u.alive && isBossU(u) && bossFight() === u) || track) return orig.apply(this, arguments);
    let inv; try { inv = ctx.getTransform().inverse(); } catch (e) { return orig.apply(this, arguments); }
    const zm = window.__R83ZOOM && window.__R83ZOOM();
    track = { inv, box: { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 } };
    try { return orig.apply(this, arguments); } finally { const B = track.box; track = null;
      if (B.x1 > B.x0 && !zm) { const o = u._r655 || (u._r655 = { x0: B.x0, y0: B.y0, x1: B.x1, y1: B.y1 }), k = .12; for (const kk of ['x0', 'y0', 'x1', 'y1']) o[kk] += (B[kk] - o[kk]) * k; } } })(drawUnit);
  const boxOf0 = u => u && u._r655 ? u._r655 : u ? { x0: u.x - 130, x1: u.x + 130, y0: u.y - (u.h || 300), y1: u.y } : null;
  const boxOf = u => { const B = boxOf0(u); return window.R711 ? R711.box(B) : B; };   // R711 拉远镜头：世界框 → 屏幕框

  // ---------- ③ 脚下光轮减半（r377 读这个钩子） ----------
  window.R377_SEALK = u => (bossFight() && isBossU(u)) ? { a: .5, s: .82 } : null;

  // ---------- ② 名牌长血条挪到头顶上方 ----------
  const TOPBAR = 58, CARDL = 486;   // 顶上「某某 · 请选择行动」那条墨带；右上我方状态卡左缘
  let plate = null, ptgt = null, nameT = null;
  function plateXf() { const e = bossFight(); if (!e) return null; const B = boxOf(e); if (!B) return null;
    const cx = (B.x0 + B.x1) / 2, room = B.y0 - 6 - TOPBAR; let s = Math.max(.6, Math.min(.78, room / 96));
    s = Math.min(s, (CARDL - 16) / 680);   // 右边是我方三张状态卡（左缘约 488），名牌不伸过去
    const w = 680 * s, x = Math.max(8, Math.min(CARDL - 4 - w, cx - w / 2)), y = Math.max(TOPBAR, B.y0 - 6 - 96 * s);
    const t = { s, x, y }; if (!ptgt || ptgt.e !== e) ptgt = { e, ...t }; else for (const k of ['s', 'x', 'y']) ptgt[k] += (t[k] - ptgt[k]) * .15; return ptgt; }
  function hookPlate() { if (plate || !S.overlay) return !!plate; const L = S.overlay.find(l => l && typeof l.draw === 'function' && !l._r655 && /mainBoss\(b\)/.test(String(l.draw)) && /boss_plate/.test(String(l.draw)));
    if (!L) return false; plate = L; L._r655 = 1;
    L.draw = (o => function () { const t = plateXf(); if (!t) return o.apply(this, arguments);
      // r375 画在 (452,148) 起、缩 0.78 的 680×96 名牌：整体换算到 (t.x, t.y)、缩 t.s
      // 首领喊招式名（毛笔大字飘在头顶）那一两秒：名牌淡到很浅，让字露出来，喊完再回来
      let q = 0; try { const f = nameT && nameT.fx; if (f && typeof FX !== 'undefined' && FX.includes(f)) { const k = f.t / f.life; q = Math.min(1, k / .1, (1.15 - k) / .25); } } catch (e) {} q = Math.max(0, Math.min(1, q));
      ctx.save(); if (q > 0) ctx.globalAlpha *= 1 - .85 * q; const k = t.s / .78; ctx.translate(t.x - 452 * k, t.y - 148 * k); ctx.scale(k, k); try { return o.apply(this, arguments); } finally { ctx.restore(); } })(L.draw);
    return true; }
  { let n = 0; const iv = setInterval(() => { if (hookPlate() || ++n > 120) clearInterval(iv); }, 500); }

  // ---------- ① 行动圆盘挪到右下、当前行动队员左边 ----------
  const DCX = 632, DCY = 372, RX = 130, RY = 150;   // R86 圆盘中心、半宽（含圆章）、半高
  function ringOff() { const b = battle, e = bossFight(); if (!e || !b || !b.menu || b.menu.sub) return null;
    if (!(window.R86_RING && R86_RING.on && R86_RING.on())) return null;
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive !== false), P = (b.active && b.active.side === 'hero' ? b.active : b.P) || hs[0]; if (!P) return null;
    const B = boxOf(e), bossR = B ? B.x1 : 420, heroL = Math.min(...hs.map(u => u.x - 115));   // 队员身体 + 往左伸的剑约 115 像素
    // 横：尽量贴着我方最左那位的左边（右下、靠近出手的人），但不压到首领右缘；竖：压低到底部行动条上方（说明字在圆心下 196）
    let cx = Math.min(heroL - 12 - RX, P.x - 115 - 12 - RX); cx = Math.max(bossR + RX + 16, cx); cx = Math.max(DCX + 40, Math.min(W - RX - 300, cx));
    const cy = 446;
    return { dx: Math.round(cx - DCX), dy: Math.round(cy - DCY) }; }
  let lastOff = null;
  drawBattleMenu = (orig => function () {
    let o = null; try { o = ringOff(); } catch (e) {} lastOff = o; if (!o) return orig.apply(this, arguments);
    const ix = input.x, iy = input.y; input.x = ix - o.dx; input.y = iy - o.dy; ctx.save(); ctx.translate(o.dx, o.dy);
    try { return orig.apply(this, arguments); } finally { ctx.restore(); input.x = ix; input.y = iy; } })(drawBattleMenu);
  handleMenuTap = (orig => function (tap) {
    let o = null; try { o = ringOff(); } catch (e) {} if (!o || !tap) return orig.apply(this, arguments);
    return orig.call(this, Object.assign({}, tap, { x: tap.x - o.dx, y: tap.y - o.dy })); })(handleMenuTap);
  try { if (window.R86_RING && R86_RING.pos) { const p0 = R86_RING.pos; R86_RING.pos = k => { const p = p0(k); let o = null; try { o = ringOff(); } catch (e) {} return p && o ? { x: p.x + o.dx, y: p.y + o.dy } : p; }; } } catch (e) {}

  // ---------- ④ 首领毛笔招式名别贴顶 ----------
  if (typeof floatText === 'function') floatText = (orig => function (x, y, t, col, size, dur, font) {
    try { if (y < 150 && size >= 46 && typeof BRUSH !== 'undefined' && font === BRUSH && bossFight()) { const a = [...arguments]; a[1] = y + 40; nameT = { fx: null };
        const ad = addFx; let r; addFx = o => (nameT.fx = o, ad(o)); try { r = orig.apply(this, a); } finally { addFx = ad; } return r; } } catch (e) {}
    return orig.apply(this, arguments); })(floatText);

  window.R655 = { bossFight, boxOf, ringOff, plateXf, get lastOff() { return lastOff; }, get nameT() { return nameT; }, get plateHooked() { return !!plate; } };
})();
