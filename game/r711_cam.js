// R711（仅测试版）：战斗镜头按人数自动拉远 + 小怪头顶精简
// 作者 12-11：「只要场上多了小怪，不管哪个 BOSS，就看不清，是不是人塞太满了？」
//   ① 敌方存活数（含首领、召唤物）≤3 → 1.0；4 → 0.9；5 → 0.85；6、7 → 0.8；8 个以上 → 0.7。
//      以「地面中线」为锚，我方、敌方、首领、召唤物、技能光效统一缩放（大家一起缩），背景不缩（镜头后拉）。
//      人数变了先等 0.5 秒稳定再变，变时 0.5 秒缓动；转阶段 / 全屏演出期间临时回到 1.0。
//   ② 小怪（非首领、非精英）：名字只在选目标 / 被点中 / 正在出手时显示，血条缩一档；
//      状态小字（「名×2」「攻×2 速+50%」之类）缩一档，同时飘出的互相错开不重叠。首领、精英照旧。
//   不改任何数值、不改首领机制。关闭：window.R711_OFF = 1 或网址加 ?r711off
// 接入点：index.html 底层 drawBattle 的 zIn（人物 + 光效层套这层变换，背景只跟技能推镜）；
//   各脚本里画在世界坐标、但在 drawBattle 包装外层画的东西用 R711.push()/pop() 包；点选热区用 R711.toW(点) 换回世界坐标。
(function () {
  'use strict';
  if (window.R711) return;
  const OFF = () => !!window.R711_OFF || /[?&]r711off\b/.test(location.search);
  const GX = 640, GY = 590;                       // 锚点：画面横向中线 × 地面线（battle_layout FOOT_Y .82）
  const HOLD = .5, DUR = .5;                      // 人数稳定 0.5 秒才变；缓动 0.5 秒
  const nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle && battle.units) ? battle : null;
  let cur = 1, from = 1, to = 1, t0 = 0, dur = DUR, cand = 1, candT = 0, lastB = null, depth = 0, T0 = [], lastT = 0;

  function ratioFor(n) { return n >= 8 ? .7 : n >= 6 ? .8 : n === 5 ? .85 : n === 4 ? .9 : 1; }
  function enemyCount(b) { let n = 0; for (const u of b.units) if (u && u.side === 'enemy' && u.alive && !u._r711skip) n++; return n; }
  // 全屏演出：转阶段视频、变身、大招收起 HUD 等 → 临时回 1.0
  function cine(b) {
    try {
      if (b._cineHide || b._lcHide) return true;
      if (b.state === 'yws') return true;
      for (const u of b.enemies || []) {
        if (u && u._r651 && u._r651.trans) return true;           // 殷无赦转阶段
        if (u && u._r654s && u._r654s.trans) return true;         // 庙祝变身
      }
      if (window.R698 && R698.active && R698.active()) return true; // 殷无赦 P2 变身演出
      if (typeof window.R711_CINE === 'function' && window.R711_CINE(b)) return true;
    } catch (e) {}
    return false;
  }
  function tick() {
    const b = B(), t = nowS();
    if (!b) { cur = from = to = cand = 1; lastB = b; return; }   // 关掉（R711_OFF）时照常算，只是不画：开关来回切时比例不跳
    if (b !== lastB) {                               // 新开一场：直接用当前人数，不从 1.0 慢慢缩
      lastB = b; const r = ratioFor(enemyCount(b)); cur = from = to = cand = r; candT = t; lastT = t; return;
    }
    if (t === lastT) return; lastT = t;
    const c = cine(b), r = c ? 1 : ratioFor(enemyCount(b));
    if (r !== cand) { cand = r; candT = t; }
    const ready = c || (t - candT >= HOLD);
    if (ready && cand !== to) { from = cur; to = cand; t0 = t; dur = c ? .3 : DUR; }
    const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    cur = from + (to - from) * e; if (Math.abs(cur - to) < .0005) cur = to;
  }
  const on = () => { tick(); return !OFF() && !!B() && Math.abs(cur - 1) > .0005; };
  // 世界 → 屏幕：G + c·(p − G)
  function xf() { T0.push(ctx.getTransform()); depth++; ctx.translate(GX, GY); ctx.scale(cur, cur); ctx.translate(-GX, -GY); }
  function xfInv() { ctx.translate(GX, GY); ctx.scale(1 / cur, 1 / cur); ctx.translate(-GX, -GY); }
  function out() { if (depth > 0) { depth--; T0.pop(); } }
  function push() { if (!on()) return false; ctx.save(); xf(); return true; }
  function pop(ok) { if (ok === false) return; ctx.restore(); out(); }
  function wrapDraw(fn) { const ok = push(); try { return fn(); } finally { pop(ok); } }
  const k = () => (on() ? cur : 1);
  const toW = p => { if (!p || !on()) return p; return Object.assign({}, p, { x: GX + (p.x - GX) / cur, y: GY + (p.y - GY) / cur }); };
  const toS = p => { if (!p || !on()) return p; return Object.assign({}, p, { x: GX + (p.x - GX) * cur, y: GY + (p.y - GY) * cur }); };
  const box = bx => { if (!bx || !on()) return bx; return { x0: GX + (bx.x0 - GX) * cur, x1: GX + (bx.x1 - GX) * cur, y0: GY + (bx.y0 - GY) * cur, y1: GY + (bx.y1 - GY) * cur }; };

  // 世界层里画整屏铺底（压暗、闪白、整屏视频…）：不套镜头（否则四边露出未压暗的边）；叠加光（lighter / screen）照常跟镜头
  try {
    const ADD = /^(lighter|screen|plus-lighter|color-dodge)$/;
    const full = (x, y, w, h) => x <= 1 && y <= 1 && x + w >= W - 1 && y + h >= H - 1;
    const scr = (fn, self, args) => { const T = T0[T0.length - 1]; self.save(); self.setTransform(T); try { return fn.apply(self, args); } finally { self.restore(); } };
    const fr = ctx.fillRect;
    ctx.fillRect = function (x, y, w, h) { if (depth > 0 && T0.length && !ADD.test(this.globalCompositeOperation) && full(x, y, w, h)) return scr(fr, this, arguments); return fr.apply(this, arguments); };
    const di0 = ctx.drawImage;
    ctx.drawImage = function () { const a = arguments, n = a.length; if (depth > 0 && T0.length && !ADD.test(this.globalCompositeOperation)) { const x = n === 9 ? a[5] : a[1], y = n === 9 ? a[6] : a[2], w = n === 9 ? a[7] : n === 5 ? a[3] : 0, h = n === 9 ? a[8] : n === 5 ? a[4] : 0; if (w && h && full(x, y, w, h)) return scr(di0, this, a); }
      return di0.apply(this, a); };
  } catch (e) { console.warn('R711 guard', e); }

  // ---------- ② 小怪头顶精简 ----------
  const ELITE_KEYS = new Set(['e_wolfking', 'e_spiderq', 'e_ly_eagle', 'e_ly_wolf']);
  function isMinion(u) {
    if (!u || u.side !== 'enemy') return false;
    if (u.boss || u.isBoss || u.elite || u._tw || u._mkP || u._r651 || u._r654 || u._r654s) return false;
    if (/^(精英|金灵)/.test(u.name || '')) return false;
    if (ELITE_KEYS.has(u.key)) return false;
    const sz = window.BATTLE_SIZE && BATTLE_SIZE[u.key]; if (sz && sz >= 255) return false;
    if ((u.h || 0) >= 270) return false;
    return true;
  }
  function showName(u, b) { return b.state === 'pick' || b.pickSel === u || b.__picked === u || b.active === u || (b.r681sel === u); }
  // 底层 drawUnit 用 `600 18px` 在 (u.x + u.ox, 血条上方) 写名字；阴兵等延后画的单位不经过外层 drawUnit 包装，所以在 textOutline 这一层按「名字 + 横坐标」认出来再跳过
  if (typeof textOutline === 'function') textOutline = (o => function (t, x) { const b = B();
    if (b && !OFF() && typeof t === 'string' && / 18px /.test(ctx.font)) { for (const u of b.units) if (u && u.name === t && Math.abs(u.x + (u.ox || 0) - x) < 1.5 && isMinion(u) && !showName(u, b)) return; }
    return o.apply(this, arguments); })(textOutline);
  // 血条：小怪缩到 0.8（以血条中心为锚）
  { const H0 = window.R169_HPBAR; if (H0) window.R169_HPBAR = function (u, cx, by) { const b = B(); if (!b || OFF() || !isMinion(u)) return H0.apply(this, arguments);
      ctx.save(); ctx.translate(cx, by + 4); ctx.scale(.8, .8); ctx.translate(-cx, -(by + 4)); try { return H0.apply(this, arguments); } finally { ctx.restore(); } }; }
  // 状态小字：非数字、字号 ≤ 34 的飘字缩一档；同一时刻飘在相近位置的互相错开
  const RECENT = [];
  if (typeof floatText === 'function') floatText = (o => function (x, y, text, color, size) { const b = B();
    if (!b || OFF()) return o.apply(this, arguments);
    const a = [...arguments]; let sz = size == null ? 44 : size; const s = String(text == null ? '' : text);
    const label = !/^[+\-]?\d+$/.test(s.trim()) && sz <= 34;
    if (!label) return o.apply(this, a);
    sz = Math.round(sz * .82); a[4] = sz;
    const t = nowS(); for (let i = RECENT.length - 1; i >= 0; i--) if (t - RECENT[i].t > .45) RECENT.splice(i, 1);
    const w = Math.max(40, s.length * sz * .95); let yy = y;
    for (let n = 0; n < 6; n++) { const hit = RECENT.find(r => Math.abs(r.x - x) < (r.w + w) / 2 && Math.abs(r.y - yy) < (r.h + sz) / 2 + 2); if (!hit) break; yy = hit.y - (hit.h + sz) / 2 - 4; }
    a[1] = yy; RECENT.push({ x, y: yy, w, h: sz, t });
    return o.apply(this, a); })(floatText);

  window.R711 = { on, k, xf, xfInv, out, push, pop, wrapDraw, toW, toS, box, isMinion, ratioFor, enemyCount, G: [GX, GY],
    st: () => ({ cur, to, cand, n: B() ? enemyCount(B()) : 0, cine: B() ? cine(B()) : false }) };
})();
