// R566（12-03）：Codex 交的 R563（迷惑 / 吞噬双首 / 三道噬心）和 R565（双首共生·回魂 / 噬·花仆）两包特效的播放器。只进测试版。
//   坐标：stage = R557 / R559 的 1280×720 舞台（脚点 335,615，按 K 缩，同 R486 的 k6）；at = 以单位脚点为原点；rot = 以单位脚点为原点、转到指定方向；link = 两点之间拉伸。
//   replace_actor 的几段（迷惑起手、吞噬双首花冢、三柱心核）播放时把本体藏起来（u._fxHide 到期自动恢复）。
(function () {
  const nowR = () => performance.now() / 1000;
  const ok = im => im && im.complete && im.naturalWidth > 0;
  const empty = r => !r || (r[2] <= 1 && r[3] <= 1);
  const K = .612 / .618;
  const P = { r563: { meta: null, im: {}, st: 0 }, r565: { meta: null, im: {}, st: 0 }, r568: { meta: null, im: {}, st: 0 } };   // r568：花葬缠裹（12-03）
  for (const k in P) try { fetch(k + '/meta.json?v=1').then(r => r.json()).then(j => { P[k].meta = j; }).catch(() => {}); } catch (e) {}
  const q = (p, n) => P[p].meta && P[p].meta.sequences[n];
  function im(p, n, i) { const key = n + '|' + i; let m = P[p].im[key]; if (!m) { m = P[p].im[key] = new Image(); m.decoding = 'async'; m.src = p + '/' + q(p, n).webp_pattern.replace('%04d', String(i + 1).padStart(4, '0')) + '?v=1'; } return m; }
  function load() { let all = true; for (const p in P) { const m = P[p].meta; if (!m) { all = false; continue; } if (P[p].st) continue; P[p].st = 1; const L = [];
      for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty(v.rects_xywh_px[i])) L.push([k, i]);
      const batch = P[p].im; let j = 0; const nx = () => { if (batch !== P[p].im) return; for (let c = 0; c < 20 && j < L.length; c++, j++) im(p, L[j][0], L[j][1]); if (j < L.length) setTimeout(nx, 80); }; nx(); } return all; }
  const wants = () => typeof battle !== 'undefined' && battle && battle.cfg?.tower === 1 && battle.cfg.boss;
  setInterval(() => { if (wants()) load(); }, 350);
  R846Memory.onBattleEnd(() => {
    for (const p in P) { R846Memory.purge(P[p].im); P[p].im = {}; P[p].st = 0; P[p].ok = false; }
  });
  function ready(p) { const m = P[p].meta; if (!m || !P[p].st) return false; if (P[p].ok) return true;
    for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty(v.rects_xywh_px[i]) && !ok(im(p, k, i))) return false; return (P[p].ok = true); }
  const FOOT = () => (window.R486HZ && R486HZ.M && R486HZ.M.foot) || [335, 615];
  const CORE = () => { const F = FOOT(); return [F[0] + (430 - F[0]) * K, F[1] + (448 - F[1]) * K]; };
  // o: { mode: 'stage' | 'at' | 'rot' | 'link', u, x, y, s, ang, A(), B(), layer, loop, stop() }
  function play(p, n, o = {}) { const v = q(p, n); if (!v || typeof addFx !== 'function') return { dur: 0 }; const t0 = nowR(), N = v.frame_count, an = v.anchor_px;
    const fx = addFx({ life: o.loop ? 600 : N / 24 + .15, layer: o.layer == null ? 2 : o.layer, draw() {
      let i = Math.floor((nowR() - t0) * 24);
      if (o.loop) { if (o.stop && o.stop()) { fx.life = 0; return; } i %= N; } else if (i >= N) return;
      const r = v.rects_xywh_px[i]; if (empty(r)) return; const m = im(p, n, i); if (!ok(m)) return;
      ctx.save(); try {
        if (o.mode === 'stage') { const F = FOOT(); let z = 1, dx = 0; if (o.f2) try { const T = R486HZ.f2tf(); z = T.s; dx = T.dx; } catch (e) {} ctx.translate(F[0] + dx, F[1]); ctx.scale(K * z, K * z); ctx.translate(-F[0], -F[1]); ctx.drawImage(m, r[0], r[1], r[2], r[3]); }
        else if (o.mode === 'link') { const A = o.A(), B = o.B(), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1; ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(L / 720, 1); ctx.drawImage(m, r[0] - an[0], r[1] - an[1], r[2], r[3]); }
        else { const u = o.u, x = u ? u.x + (u.ox || 0) : o.x, y = u ? u.y + (u.oy || 0) + (o.dy || 0) : o.y, s = o.s || 1; ctx.translate(x, y); if (o.ang) ctx.rotate(o.ang); ctx.scale(s, s); ctx.drawImage(m, r[0] - an[0], r[1] - an[1], r[2], r[3]); }
      } finally { ctx.restore(); } } });
    return { dur: N / 24, fx, ev: v.events || {} }; }
  // 从单位朝心核方向的转角（素材默认朝左上 45°）
  const aim = u => { const C = CORE(), a = Math.atan2(C[1] - (u.y - (u.h || 200) * .5), C[0] - u.x); return a - Math.atan2(-.707107, -.707107); };
  const hide = (u, sec) => { if (u) u._fxHide = nowR() + sec; };
  window.addEventListener('load', () => { try { if (typeof drawUnit === 'function') drawUnit = (orig => function (u) { if (u && u._fxHide && nowR() < u._fxHide) return; return orig.apply(this, arguments); })(drawUnit); } catch (e) {} });
  // 花葬缠裹：每位我方角色脚下各生一份花茧，同时起播；第 22 帧命中（t 秒后正好命中）
  function wrapAll(b, t) { if (!ready('r568')) return; const H = (b && b.heroes || []).filter(h => h && h.alive); const st = Math.max(0, t - 21 / 24);
    setTimeout(() => { for (const h of H) if (h.alive) play('r568', 'huazang_wrap', { mode: 'at', u: h, s: (h.h || 250) / 470 * 1.08, layer: 1 }); }, st * 1000); }
  window.R566 = { ready, play, aim, hide, CORE, load, nowR, wrapAll };
})();
