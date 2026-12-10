// ================= R690 · 殷无赦 第一形态「临朝·托玺」换 Codex R690 v3 本体动作（只进测试版）=================
// 素材：Codex交付/R690_殷无赦P1眼神与玉玺/v3（1524×1444 画布，脚锚 (666,1367)）→ 在 Mac 上按游戏实际画的大小（全尺寸 × 0.2881×1.15 ≈ 0.3314，
//   和原 r651/p1 待机同一比例：待机可见高约 428 像素）缩好存 r690/b/<动作>/001.webp…，每段按全段 alpha 外接框裁（r690/meta.json 记裁框）。
// 动作：idle = 01_站姿待机（48 帧循环）；summon = 01_召阴兵（130）；edict = 02_圣旨谕令（169）；tally = 03_御赐兵符（128）；warn = 04_满员警告嗝令（73）；hit = 05_受击（91）。
//   全部 24fps 逐帧播，不慢放、不跳帧；动作末帧 = 待机第 1 帧，播完直接接待机 001。
// 接法：r651 照旧画 P1（影子、血条、名字、光轮都不动），只在它往画布上画 r651/p1/ 那张人物图的那一下，换成这里的当前帧（同一脚点）。
//   r666 一次性动作（硬直 / 反冲 / 暴怒拔剑）照旧顶替本体（那时 r651 是透明画的，这里跟着透明）。灵潮崩仍播 r651 的「退朝」（Codex 没交退朝）。
// 玉玺光：Codex 交的 玉玺发光 两层（玉内流光 48 帧循环 + 按动作逐帧的衣手反光），弱 / 中 / 强按灵潮高低选，lighter 叠加，位置按 玉玺中心坐标.json 逐帧；
//   原 叠加.mjs 的两级泛光已在 Mac 上预先烘进图里（省掉每帧整屏模糊）。取代 r687 的代码画光圈。
// 御赐兵符：本体 + Codex 的「兵符金光」整屏分射层（与本体同帧号，第 64 帧分射），按首领脚点平移。
// r689 出招经 R690.play() 拿动作长度和事件帧（召兵落印 77 / 降旨 106 / 分射 64 / 警告 42），首领这一手等动作播完就结束，不另加等待。
(function () {
  if (window.R690 || typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const V = '?v=1', FPS = 24, nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const pad = n => String(n).padStart(3, '0');
  let MJ = null; fetch('r690/meta.json' + V).then(r => r.json()).then(j => { MJ = j; }).catch(() => {});
  const IM = {}; const img = p => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r690/' + p + V; }
    if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };
  const bodyP = (k, f) => 'b/' + k + '/' + pad(f + 1) + '.webp';
  const M6 = () => { const b = B(); return b && b._r666; };
  // P1 = r666 托玺架势（锁血中、灵潮模式）且 r651 还在第一形态
  function on(u) { if (!MJ || window.R690_OFF) return false; const M = M6(); if (!M || M.e !== u || !u.alive || !M.lock || !(M.mode === 'tide' || M.mode === 'tide_r687')) return false;
    try { const s = R651.st(u); return s.form === 0 && !s.trans; } catch (e) { return false; } }
  const ST = u => u._r690 || (u._r690 = { k: 'idle', t0: nowS(), fu: null, last: null, hitLock: 0 });
  let pre = false;
  function preload() { if (pre || !MJ) return; pre = true; for (const k in MJ.clips) for (let f = 0; f < MJ.clips[k].n; f++) img(bodyP(k, f));
    for (let t = 0; t < 3; t++) for (let f = 0; f < 48; f++) img('g/l' + t + '/' + pad(f + 1) + '.webp'); }
  const preT = {}; function preTier(t) { if (preT[t] || !MJ) return; preT[t] = 1; for (const k in MJ.clips) for (let f = 0; f < MJ.clips[k].n; f++) img('g/r' + t + '/' + k + '/' + pad(f + 1) + '.webp'); }
  let preF = false; function preFu() { if (preF) return; preF = true; for (let f = 0; f < 128; f++) img('fu/' + pad(f + 1) + '.webp'); }
  function ready() { if (!MJ) return false; for (const p in IM) if (!(IM[p].complete && IM[p].naturalWidth)) return false; return pre; }

  // 起播：从这一刻算，下一次画就是第 1 帧、之后每 1/24 秒一帧（不重复首帧）。返回 { n, ev } 给 r689 算命中 / 收手时机
  function play(u, k) { if (!MJ || !MJ.clips[k]) return null; const s = ST(u); s.k = k; s.t0 = nowS(); if (k === 'tally') { preFu(); s.fu = s.t0; } if (k !== 'hit') s.hitLock = 1;
    const c = MJ.clips[k]; return { n: c.n, ev: (c.ev && c.ev[0]) || Math.round(c.n * .6), sec: c.n / FPS }; }
  function cur(u) { const s = ST(u), c = MJ.clips[s.k]; let f = Math.max(0, Math.floor((nowS() - s.t0) * FPS + 1e-6));
    if (s.k !== 'idle' && f >= c.n) { s.t0 += c.n / FPS; s.k = 'idle'; f = Math.max(0, Math.floor((nowS() - s.t0) * FPS + 1e-6)); }   // 动作末帧 = 待机 001 的前一姿：从动作结束那一刻起接待机第 1 帧
    if (s.k === 'idle') f %= MJ.clips.idle.n; return { k: s.k, f }; }

  function tier() { const M = M6(), v = Math.max(0, Math.min(1, (M && M.tide) || 0)); return v >= .85 ? 2 : v >= .5 ? 1 : 0; }
  // 画人物 + 玉玺光（在 r651 画人物那一下调用；globalAlpha / filter 沿用 r651 当时的设置）
  function drawBody(u, di) { const s = ST(u), { k, f } = cur(u), c = MJ.clips[k], A = MJ.anchor, S0 = MJ.scale, fx = u.x + (u.ox || 0), fy = u.y + (u.oy || 0);
    let im = img(bodyP(k, f)), L = s.last;
    if (im) L = s.last = { im, x: fx + (c.crop[0] - A[0]) * S0, y: fy + (c.crop[1] - A[1]) * S0, k, f };
    if (!L) return false;
    di.call(ctx, L.im, L.x, L.y, L.im.naturalWidth, L.im.naturalHeight);
    // 玉玺光
    const t = tier(); preTier(t); const sd = MJ.clips[L.k].seal[L.f]; if (sd) { const ph = ((Math.floor(nowS() * FPS) % 48) + 48) % 48, size = S0 * sd[2] * 800,
        x = fx + (sd[0] - A[0]) * S0 - size / 2, y = fy + (sd[1] - A[1]) * S0 - size / 2, lp = img('g/l' + t + '/' + pad(ph + 1) + '.webp'), rf = img('g/r' + t + '/' + L.k + '/' + pad(L.f + 1) + '.webp');
      const f0 = ctx.filter; ctx.save(); ctx.filter = 'none'; ctx.globalCompositeOperation = 'lighter';
      if (lp) di.call(ctx, lp, x, y, size, size);
      if (rf) { ctx.globalAlpha *= .72 + .14 * (1 - Math.cos(2 * Math.PI * ph / 48)); di.call(ctx, rf, x, y, size, size); }
      ctx.restore(); ctx.filter = f0; }
    return true; }
  // 兵符金光：Codex 参考战场脚点 (326,504)、比例 0.3331 → 按首领实际脚点平移、按本游戏比例缩
  function drawFu(u, di) { const s = ST(u); if (s.fu == null) return; const f = Math.floor((nowS() - s.fu) * FPS + 1e-6), F = MJ.fu; if (f < 0) return; if (f >= F.n) { s.fu = null; return; }
    const im = img('fu/' + pad(f + 1) + '.webp'); if (!im) return; const r = MJ.scale / 0.3330751355538342, x = u.x + (u.ox || 0) - F.ref_foot[0] * r, y = u.y + (u.oy || 0) - F.ref_foot[1] * r;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; di.call(ctx, im, x, y, F.w * r, F.h * r); ctx.restore(); }

  drawUnit = (orig => function (u) {
    if (!isYws(u) || !on(u)) return orig.apply(this, arguments);
    preload(); const s = ST(u), rs = R651.st(u);
    if (u.hurt > .6 && s.k === 'idle' && !s.hitLock) play(u, 'hit'); if (u.hurt < .2 && s.k === 'idle') s.hitLock = 0;   // 受击：待机中挨打才播（出招中不打断）
    if (!(rs.clip === 'idle' || rs.clip === 'hit' || s.k !== 'idle')) return orig.apply(this, arguments);   // r651 自己在播别的（灵潮崩「退朝」）：照旧
    const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage; let done = false;
    ctx.drawImage = function (im) { if (!done && im && im.src && /\/r651\/p1\//.test(im.src)) { done = true; try { if (drawBody(u, di)) return; } catch (e) { console.warn('R690', e); } } return di.apply(this, arguments); };
    let r; try { r = orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; }
    if (done) try { drawFu(u, di); } catch (e) {}
    return r; })(drawUnit);

  window.R690 = { on: u => isYws(u) && on(u), play, ready, st: u => ST(u), get meta() { return MJ; } };
})();
