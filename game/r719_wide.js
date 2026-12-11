// R719（仅测试版）：殷无赦「广角战斗」试验场
// 作者 12-11 23:01：拉远以后阴兵还是离叶孤星很近，放技能也不好看 → 先单独做一个测试版：以殷无赦为例，超大广角，两边人都比较小，小怪随便召，看能不能做好。
//   只在测试面板「殷无赦·广角测试」入口（或网址加 ?r719）打开，正常战斗完全不受影响；这场打完自动关掉、六芒星阵参数还原。
// ① 广角：人物和光效 × K（0.58）。镜头 = 屏幕 C + z·(世界点 − 镜头中心 c)；常态 z = K，世界坐标按「屏幕 = (640,590) + K·(世界 − (640,900))」摆，
//    首领在左后方中间，六芒星阵（阴兵）在他身前和两侧散开，我方三人在右侧拉开，中间留一大片空场给技能飞行。
//    背景：殷无赦大殿原图以地面线（y 385）为锚缩到 0.84，四边露出的地方用原图边缘拉伸 + 压暗 + 暗角临时补（正式广角背景另派 Codex 画）。
//    r651 前景龙柱、血殿底图、首领技能整屏底图都按背景走（不跟人物缩）。
// ② 技能镜头：我方大招（星旋 sun、星落 xingluo2、队友「破」/ 大招演出收顶栏）、技能自带推镜（r83 cameraZoom）、首领转阶段 → 镜头推近 ×1.5（转阶段 ×1.6），
//    对准「出招方和命中区之间偏命中区」（转阶段对准首领胸口），0.45 秒缓入、演完 0.4 秒缓出拉回广角；普攻不推。推镜时背景跟着推，四边不露底，不晃不闪。
// ③ 点选热区、血条名牌、飘字、命中特效、连线光效都画在世界坐标里，跟着镜头走；名牌 / 血条 / 飘字反向放大到净 0.8（手机上看得清）；
//    热区（屏幕像素）：小怪 ≥ 81×（身高+60）×0.58，阴兵 ≥ 93 宽，龙首图标点选区 44×44。
// 接入：借 r711 的镜头接口（index.html drawBattle 的 zIn / 各模块 R711.push / toW / box）——广角开着时 R711 这些方法改走本文件的镜头。
(function () {
  'use strict';
  if (window.R719 || !window.R711 || typeof drawBattle !== 'function') return;
  const K = .58, C = [640, 360], S0 = [640, 590], F0 = [640, 900];          // 常态：屏幕 = S0 + K·(世界 − F0)
  const PUSH = 1.5, PUSH_T = 1.6, T_IN = .45, T_OUT = .4;
  // 屏幕布局（常态广角下的屏幕坐标，脚点）
  const LAYOUT = { boss: [262, 405], hexC: [482, 535], hexRX: 200, hexRY: 118, heroes: [[935, 535], [1075, 440], [1160, 615]],
    // 其他敌人（P5 御前阴兵、召唤物…）：原来按 1280×720 原比例摆的脚点 → 左半场（间距按 0.9 缩、人按 K 缩 → 彼此更开）
    enemy: p => [40 + p[0] * .72, 20 + p[1] * .92] };
  const BGK = .84, BGA = [640, 385];                                          // 背景缩放与锚点（地面线）
  const nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle && battle.units) ? battle : null;
  const ON = () => !!window.R719_ON && !!B();
  const toWB = s => [F0[0] + (s[0] - S0[0]) / K, F0[1] + (s[1] - S0[1]) / K];   // 常态屏幕 → 世界
  const c0 = [F0[0] + (C[0] - S0[0]) / K, F0[1] + (C[1] - S0[1]) / K];          // 常态镜头中心（世界）
  const cam = { z: K, cx: c0[0], cy: c0[1] };
  let tw = null, key = 'base', depth = 0, T0 = [], bgPhase = 0, pushInfo = null, lastB = null;

  // ---------- 镜头 ----------
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const boss = b => (b._r666 && b._r666.e) || b.enemies.find(isYws) || null;
  const chestW = u => [u.x + (u.ox || 0), u.y + (u.oy || 0) - (u.h || 200) * .55];
  function hitZone(b, side) { const L = b.units.filter(u => u && u.alive && u.side === side); if (!L.length) return null; let x = 0, y = 0; for (const u of L) { const c = chestW(u); x += c[0]; y += c[1]; } return [x / L.length, y / L.length]; }
  function want(b) {   // 返回 { key, z, c }
    let cine = false; try { cine = !!R711.st().cine; } catch (e) {}
    const e = boss(b), trans = e && ((window.R651 && R651.st && R651.st(e) && R651.st(e).trans) || (window.R698 && R698.active && R698.active()));
    if (trans) return { key: 'trans', z: K * PUSH_T, c: chestW(e) };
    if (pushInfo && pushInfo.ult && ultOver(b, pushInfo)) pushInfo = null;
    const zm = pushInfo && pushInfo.zm;
    if (pushInfo && (pushInfo.ult || (zm && zm.s > 1.03) || (cine && pushInfo.cine))) return { key: 'push' + pushInfo.id, z: K * PUSH, c: pushInfo.c };
    if (cine && b._cineHide) { const a = b.active || b.P; if (a && a.side === 'hero') { const hz = hitZone(b, 'enemy'), ac = chestW(a); pushInfo = { id: Math.random(), cine: 1, c: hz ? [ac[0] + (hz[0] - ac[0]) * .6, ac[1] + (hz[1] - ac[1]) * .6] : ac }; return { key: 'push' + pushInfo.id, z: K * PUSH, c: pushInfo.c }; } }
    if (pushInfo && !pushInfo.ult) pushInfo = null;
    return { key: 'base', z: K, c: c0 };
  }
  function clampC(z, c) {   // 推镜时看得到的范围不出背景（常态画面）
    const r = K / z, hx = C[0] * r, hy = C[1] * r, bs = [S0[0] + K * (c[0] - F0[0]), S0[1] + K * (c[1] - F0[1])];
    bs[0] = Math.max(hx, Math.min(1280 - hx, bs[0])); bs[1] = Math.max(hy, Math.min(720 - hy, bs[1]));
    return [F0[0] + (bs[0] - S0[0]) / K, F0[1] + (bs[1] - S0[1]) / K]; }
  let lastT = -1;
  function tick() { const b = B(), t = nowS(); if (t === lastT) return; lastT = t; if (!b) return;
    if (b !== lastB) { lastB = b; cam.z = K; cam.cx = c0[0]; cam.cy = c0[1]; tw = null; key = 'base'; pushInfo = null; }
    const w = want(b); const c = clampC(w.z, w.c);
    if (w.key !== key) { key = w.key; tw = { t0: t, d: w.key === 'base' ? T_OUT : T_IN, z0: cam.z, x0: cam.cx, y0: cam.cy, z1: w.z, x1: c[0], y1: c[1] }; }
    else if (tw) { tw.x1 = c[0]; tw.y1 = c[1]; tw.z1 = w.z; }
    if (tw) { const k = Math.min(1, (t - tw.t0) / tw.d), e = ease(k); cam.z = Math.exp(Math.log(tw.z0) + (Math.log(tw.z1) - Math.log(tw.z0)) * e); cam.cx = tw.x0 + (tw.x1 - tw.x0) * e; cam.cy = tw.y0 + (tw.y1 - tw.y0) * e; if (k >= 1) tw = null; } }
  const M = () => new DOMMatrix([cam.z, 0, 0, cam.z, C[0] - cam.z * cam.cx, C[1] - cam.z * cam.cy]);
  const MB = new DOMMatrix([K, 0, 0, K, C[0] - K * c0[0], C[1] - K * c0[1]]), MBI = MB.inverse();
  const BGS = new DOMMatrix([BGK, 0, 0, BGK, BGA[0] * (1 - BGK), BGA[1] * (1 - BGK)]);   // 背景原图 → 常态画面
  const tf = m => ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
  const W7 = {
    on: () => true, k: () => cam.z,
    xf() { tick(); T0.push(ctx.getTransform()); depth++; tf(M()); bgPhase = 0; },
    xfInv() { tf(MBI); bgPhase = 1; },                                   // 背景：当前镜头 · 常态镜头⁻¹（常态时 = 不动；推镜时背景一起推）
    out() { if (depth > 0) { depth--; T0.pop(); } bgPhase = 0; },
    push() { ctx.save(); W7.xf(); return true; }, pop(ok) { if (ok === false) return; ctx.restore(); W7.out(); },
    wrapDraw(fn) { const ok = W7.push(); try { return fn(); } finally { W7.pop(ok); } },
    toW: p => p && Object.assign({}, p, { x: cam.cx + (p.x - C[0]) / cam.z, y: cam.cy + (p.y - C[1]) / cam.z }),
    toS: p => p && Object.assign({}, p, { x: C[0] + cam.z * (p.x - cam.cx), y: C[1] + cam.z * (p.y - cam.cy) }),
    box: bx => { if (!bx) return bx; const a = W7.toS({ x: bx.x0, y: bx.y0 }), c = W7.toS({ x: bx.x1, y: bx.y1 }); return { x0: a.x, y0: a.y, x1: c.x, y1: c.y }; },
  };
  const R0 = Object.assign({}, R711);
  for (const k of Object.keys(W7)) R711[k] = function () { return ON() ? W7[k].apply(this, arguments) : R0[k].apply(this, arguments); };

  // ---------- 背景：缩到 0.84、四边拉伸补边 + 压暗 + 暗角（按图缓存） ----------
  const BGC = new WeakMap();
  function bgComp(im) { let c = BGC.get(im); if (c) return c; c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const s = Math.max(1280 / iw, 720 / ih), sw = 1280 / s, sh = 720 / s, sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    const x0 = BGA[0] * (1 - BGK), y0 = BGA[1] * (1 - BGK), w = 1280 * BGK, h = 720 * BGK, e = 6 / s;
    g.fillStyle = '#05040a'; g.fillRect(0, 0, 1280, 720);
    // 四边：原图贴边那一条拉伸铺满（地面往下延、柱子往两边延），四角用角上那一小块
    g.drawImage(im, sx, sy, sw, e, x0, 0, w, y0 + 1); g.drawImage(im, sx, sy + sh - e, sw, e, x0, y0 + h - 1, w, 720 - y0 - h + 1);
    g.drawImage(im, sx, sy, e, sh, 0, y0, x0 + 1, h); g.drawImage(im, sx + sw - e, sy, e, sh, x0 + w - 1, y0, 1280 - x0 - w + 1, h);
    g.drawImage(im, sx, sy, e, e, 0, 0, x0, y0); g.drawImage(im, sx + sw - e, sy, e, e, x0 + w, 0, 1280 - x0 - w, y0);
    g.drawImage(im, sx, sy + sh - e, e, e, 0, y0 + h, x0, 720 - y0 - h); g.drawImage(im, sx + sw - e, sy + sh - e, e, e, x0 + w, y0 + h, 1280 - x0 - w, 720 - y0 - h);
    // 补出来的边压暗（越往外越暗），再放原图
    const fade = (gx0, gy0, gx1, gy1, rx, ry, rw, rh) => { const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, 'rgba(3,2,8,.82)'); gr.addColorStop(1, 'rgba(3,2,8,.25)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); };
    fade(0, 0, 0, y0, 0, 0, 1280, y0); fade(0, 720, 0, y0 + h, 0, y0 + h, 1280, 720 - y0 - h); fade(0, 0, x0, 0, 0, 0, x0, 720); fade(1280, 0, x0 + w, 0, x0 + w, 0, 1280 - x0 - w, 720);
    g.drawImage(im, sx, sy, sw, sh, x0, y0, w, h);
    // 接缝：原图边缘 24 像素羽化压暗，和补边接上
    const seam = (gx0, gy0, gx1, gy1, rx, ry, rw, rh) => { const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, 'rgba(3,2,8,.3)'); gr.addColorStop(1, 'rgba(3,2,8,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, rh); };
    seam(0, y0, 0, y0 + 24, x0, y0, w, 24); seam(0, y0 + h, 0, y0 + h - 24, x0, y0 + h - 24, w, 24); seam(x0, 0, x0 + 24, 0, x0, y0, 24, h); seam(x0 + w, 0, x0 + w - 24, 0, x0 + w - 24, y0, 24, h);
    // 暗角
    const v = g.createRadialGradient(640, 400, 380, 640, 400, 860); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, 1280, 720);
    BGC.set(im, c); return c; }
  // ---------- 世界层里的整屏底 / 背景层素材：不跟人物缩 ----------
  const ADD = /^(lighter|screen|plus-lighter|color-dodge)$/, full = (x, y, w, h) => x <= 1 && y <= 1 && x + w >= 1279 && y + h >= 719;
  const BGIMG = /\/r651\/(bg\/|sk\/[^/]+\/bg\/)/;
  const fr0 = ctx.fillRect, di0 = ctx.drawImage;
  const atBg = (self, fn) => { const T = T0[T0.length - 1]; self.save(); self.setTransform(T); tf(M()); tf(MBI); try { return fn(); } finally { self.restore(); } };   // 背景层：当前镜头 · 常态⁻¹
  ctx.fillRect = function (x, y, w, h) { if (depth > 0 && ON() && T0.length && !ADD.test(this.globalCompositeOperation) && full(x, y, w, h)) { const T = T0[T0.length - 1]; this.save(); this.setTransform(T); try { return fr0.call(this, 0, 0, 1280, 720); } finally { this.restore(); } } return fr0.apply(this, arguments); };
  ctx.drawImage = function () { const a = arguments, n = a.length; if (depth > 0 && ON() && T0.length && a[0]) {
      const src = a[0].src || '';
      if (BGIMG.test(src)) return atBg(this, () => { tf(BGS); return di0.apply(this, a); });   // 前景龙柱、血殿、首领技能整屏底：按背景走
      if (!ADD.test(this.globalCompositeOperation)) { const x = n === 9 ? a[5] : a[1], y = n === 9 ? a[6] : a[2], w = n === 9 ? a[7] : n === 5 ? a[3] : 0, h = n === 9 ? a[8] : n === 5 ? a[4] : 0;
        if (w && h && full(x, y, w, h)) { const T = T0[T0.length - 1]; this.save(); this.setTransform(T); try { return di0.apply(this, a); } finally { this.restore(); } } } }
    return di0.apply(this, a); };
  if (typeof drawImageFit === 'function') drawImageFit = (o => function (im, x, y, w, h) { if (bgPhase && depth > 0 && ON() && im && x === 0 && y === 0 && w >= 1279 && h >= 719) { bgPhase = 0; return di0.call(ctx, bgComp(im), 0, 0, 1280, 720); } return o.apply(this, arguments); })(drawImageFit);

  // ---------- 站位 ----------
  let LAY0 = null;
  function layHex(on) { const L = window.R695 && R695.hex && R695.hex.lay; if (!L) return; if (on) { if (!LAY0) LAY0 = { c: L.c.slice(), sx: L.sx, sy: L.sy, foot: L.foot.slice() };
      L.c = toWB(LAYOUT.hexC); L.sx = LAYOUT.hexRX / K / 368; L.sy = LAYOUT.hexRY / K / 184; L.foot = toWB(LAYOUT.boss); }
    else if (LAY0) { Object.assign(L, { c: LAY0.c, sx: LAY0.sx, sy: LAY0.sy, foot: LAY0.foot }); LAY0 = null; } }
  function place(b) { b._r651lay = b; b._r627lay = 1;
    const e = boss(b), bw = toWB(LAYOUT.boss); if (e) { e.x = bw[0]; e.y = bw[1]; if (e._r695home) e._r695home = bw.slice(); }
    const hs = b.heroes || [b.P]; hs.forEach((u, i) => { if (!u) return; if (!u._r719n) u._r719n = [u.x, u.y]; const p = toWB(LAYOUT.heroes[i % 3]); u.x = p[0]; u.y = p[1]; });
    for (const u of b.enemies) { if (!u || u === e || u._r689 || u._r666h) continue; const s = u._r719;
      if (!s || u.x !== s.wx || u.y !== s.wy) { const o = s && u.x === s.wx && u.y === s.wy ? [s.ox, s.oy] : [u.x, u.y], p = toWB(LAYOUT.enemy(o)); u._r719 = { ox: o[0], oy: o[1], wx: p[0], wy: p[1] }; u.x = p[0]; u.y = p[1]; } } }
  let wasOn = false;
  function sync() { const on = ON(); if (on !== wasOn) { wasOn = on; layHex(on); } if (!window.R719_ON) return; if (!B() && wasOn === false && window.__r719seen) { window.R719_ON = 0; window.__r719seen = 0; } if (B()) window.__r719seen = 1; }
  setInterval(() => { try { if (window.R719_ON && !B() && window.__r719seen) { window.R719_ON = 0; window.__r719seen = 0; layHex(false); wasOn = false; } } catch (e) {} }, 500);
  // 选目标：广角下人挨得近、首领 / 龙身框大 → 点到的若同时落在几个人的热区里，取胸口离点最近的那个（target_pick 按 battle.enemies 顺序取第一个命中的：这一下临时把最近的挪到最前）
  function pickOrder(b) { const t = typeof input !== 'undefined' && input.tapped; if (!t || b.state !== 'pick') return null; const w = W7.toW(t);
    const hit = e => Math.abs(w.x - e.x) < Math.max(70, (e.w || 120) * .5) && w.y < e.y + 30 && w.y > e.y - (e.h || 200) - 30;
    const L = b.enemies.filter(e => e && e.alive && hit(e)); if (L.length < 2) return null;
    const d = e => { const c = chestW(e); return Math.hypot(w.x - c[0], (w.y - c[1]) * .8) / Math.max(60, Math.min(160, (e.h || 200) * .35)); };
    L.sort((p, q) => d(p) - d(q)); const keep = b.enemies.slice(); b.enemies.splice(0, b.enemies.length, L[0], ...keep.filter(e => e !== L[0])); return keep; }
  updateBattle = (o => function () { let keep = null; try { sync(); if (ON()) { place(battle); keep = pickOrder(battle); } } catch (e) { console.warn('R719 place', e); }
    try { return o.apply(this, arguments); } finally { if (keep && battle) battle.enemies.splice(0, battle.enemies.length, ...keep); } })(updateBattle);
  // 画：r83 技能推镜改由本镜头接（普攻不推），名牌 / 血条 / 飘字反向放大
  drawBattle = (o => function () { if (!ON()) return o.apply(this, arguments); try { sync(); place(battle); } catch (e) {}
    const zf = window.__R83ZOOM; let zm = null; if (zf) { try { zm = zf(); } catch (e) {} }
    if (zm && zm.s > 1.03) { if (!pushInfo || !pushInfo.zm) pushInfo = { id: Math.random(), zm, c: [zm.px, zm.py] }; else pushInfo.zm = zm; } else if (pushInfo && pushInfo.zm) pushInfo = null;
    window.__R83ZOOM = null; try { return o.apply(this, arguments); } finally { if (window.__R83ZOOM == null && zf && zm) window.__R83ZOOM = zf; } })(drawBattle);
  // 我方大招：出手期间推镜（对准出招方与命中区之间、偏命中区）
  if (typeof doHeroAction === 'function') doHeroAction = (o => async function (k) { const b = B(); if (!ON() || !b || !/^(ult|sun|xingluo2|jue)$/.test(String(k || ''))) return o.apply(this, arguments);
    const a = b.active || b.P, hz = hitZone(b, 'enemy'), ac = chestW(a), id = Math.random(), pi = pushInfo = { id, ult: 1, t0: nowS(), c: hz ? [ac[0] + (hz[0] - ac[0]) * .6, ac[1] + (hz[1] - ac[1]) * .6] : ac };
    try { return await o.apply(this, arguments); } finally { pi.done = nowS(); } })(doHeroAction);
  // 大招的光效多半不等 doHeroAction 返回就自己播（FX 队列）→ 推镜至少停 ULT_HOLD 秒，并等这一手收招（轮回到「跑条」）再拉回
  const ULT_HOLD = 2.6;
  function ultOver(b, pi) { if (!pi.done) return false; const t = nowS(); if (t - pi.t0 < ULT_HOLD) return false; return b.state === 'run' || b.state === 'menu' || t - pi.done > 1.5; }
  const NET = .8, up = () => Math.max(1, NET / cam.z);
  const around = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); try { return fn(); } finally { ctx.restore(); } };
  if (typeof textOutline === 'function') textOutline = (o => function (t, x, y) { if (depth > 0 && ON() && / 18px /.test(ctx.font)) { const self = this, a = arguments; return around(x, y, up(), () => o.apply(self, a)); } return o.apply(this, arguments); })(textOutline);
  { const H0 = window.R169_HPBAR; if (H0) window.R169_HPBAR = function (u, cx, by) { if (!(depth > 0 && ON())) return H0.apply(this, arguments); const self = this, a = arguments; return around(cx, by + 4, up(), () => H0.apply(self, a)); }; }
  if (typeof floatText === 'function') floatText = (o => function () { if (!ON()) return o.apply(this, arguments); const ad = addFx;
    addFx = function (f) { const d = f && f.draw; if (typeof d === 'function') f.draw = function (ff) { if (depth > 0) return around(ff.x, ff.y, up(), () => d.apply(this, arguments)); return d.apply(this, arguments); }; return ad.call(this, f); };
    try { return o.apply(this, arguments); } finally { addFx = ad; } })(floatText);

  // r666 灵潮条 / r666b P5 法力条挂在「首领框 + 名牌下缘」上，但它们画在光效层（镜头里）→ 广角时把这两个对外接口换回世界坐标
  if (window.R655) { const bo = R655.boxOf, po = R655.plateXf;
    if (bo) R655.boxOf = u => { const r = bo(u); if (!r || !ON()) return r; const a = W7.toW({ x: r.x0, y: r.y0 }), c = W7.toW({ x: r.x1, y: r.y1 }); return { x0: a.x, y0: a.y, x1: c.x, y1: c.y }; };
    if (po) R655.plateXf = () => { const p = po(); if (!p || !ON()) return p; const w = W7.toW({ x: p.x, y: p.y }); return { x: w.x, y: w.y, s: p.s / cam.z }; }; }

  // ---------- 入口：测试面板「殷无赦·广角测试」 ----------
  async function go() { window.R719_ON = 1; window.__r719seen = 0; try { if (window.R666) R666.next = 'tide'; } catch (e) {}
    if (window.R640 && R640.goFloor) return R640.goFloor(6); }
  if (/[?&]r719\b/.test(location.search)) window.R719_AUTO = 1;
  (function addBtn(n) { const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 60) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    if (document.getElementById('r719btn')) return; const x = document.createElement('button'); x.id = 'r719btn'; x.textContent = '殷无赦·广角测试'; x.onclick = go; pan.appendChild(x); })();
  // 首领测试选层面板里也放一个
  (function addBtn2(n) { const pan = document.getElementById('r640p'); if (!pan) { if ((n || 0) < 60) setTimeout(() => addBtn2((n || 0) + 1), 500); return; }
    if (document.getElementById('r719btn2')) return; const x = document.createElement('button'); x.id = 'r719btn2'; x.textContent = '殷无赦·广角测试'; x.onclick = () => { pan.hidden = true; go(); }; pan.appendChild(x); })();

  // 对比录像用：同一帧按「现行版」站位画一遍（R719 关、首领 / 阴兵 / 我方回原站位），画完换回
  function normalPos(b, u) { const e = boss(b); if (u === e) return (window.R689 && R689.p1 && R689.p1() && LAY0) ? LAY0.foot : [360, 565];
    if (u._r689 && LAY0 && window.R695 && R695.hex.meta()) { const v = R695.hex.meta().pos.vertices[u._r689.slot]; if (v) return [LAY0.c[0] + (v.screenFoot[0] - 466) * LAY0.sx, LAY0.c[1] + (v.screenFoot[1] - 462) * LAY0.sy]; }
    if (u._r719n) return u._r719n; if (u._r719) return [u._r719.ox, u._r719.oy]; return null; }
  function asNormal(fn) { const b = B(); if (!b || !window.R719_ON) return fn(); const sv = [];
    for (const u of b.units) { const p = normalPos(b, u); if (!p) continue; sv.push([u, u.x, u.y, u._r695home]); u.x = p[0]; u.y = p[1]; if (u._r695home) u._r695home = p.slice(); }
    window.R719_ON = 0; try { return fn(); } finally { window.R719_ON = 1; for (const [u, x, y, h] of sv) { u.x = x; u.y = y; if (h) u._r695home = h; } sync(); } }
  window.R719 = { on: ON, go, K, cam, LAYOUT, asNormal, scr(fn) { if (!(depth > 0 && ON() && T0.length)) return fn(); ctx.save(); ctx.setTransform(T0[T0.length - 1]); try { return fn(); } finally { ctx.restore(); } },
    st: () => ({ on: ON(), z: cam.z, c: [cam.cx, cam.cy], key, push: !!pushInfo }), toWB };
})();
