// ================= R623 · 邪修长老（炼魂谷长老）换 Codex 逐帧战斗模型 + 阴煞鬼狱 / 吸魂突破引魂 逐帧特效（只进测试版）=================
// 作者 12-08：主线补缺第一批。原来长老只有两张单张老图（e_elder / e_elder2），大招用的是通用紫光（fx3_burst_violet）。
// 素材：Codex R623（768 方画布、落脚 (384,645)、24fps），转成 384 方图集放 r623/e/；技能为黑底加色，转成 640×360 图集放 r623/fx/。
// 画法：接在 drawUnit 上，遇到长老就按动作画逐帧（待机循环；出手、受击各播一遍接回待机；变成引魂境时连播 吸魂→突破→变身 再进引魂待机；倒下播消散）。
(function () {
  if (typeof drawUnit !== 'function') return;
  const V = '?v=2', IM = {}; let M = null;
  fetch('r623/meta.json' + V).then(r => r.json()).then(j => { M = j; }).catch(() => {});
  const IMR = {}; const img = (p) => { let im = IMR[p]; if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 1500 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR[p] = null; IMR['_n' + p] = n; }   // 加载失败（开局几百张图一起下时偶尔会断）就隔一会儿重下，最多 6 次
    if (!im) { im = IMR[p] = document.createElement('img'); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.src = 'r623/' + p + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : null; };   // 不用 onload（游戏里有地方改写了加载回调），直接看 complete
  const ready = () => { if (!M) return false; let ok = true; for (const k of ['idle', 'attack', 'hit', 'risen']) if (!img('e/' + k + '.webp')) ok = false; return ok; };
  const isElder = u => u && u.side === 'enemy' && (u.key === 'e_elder' || u.key === 'e_elder2' || /炼魂谷长老/.test(u.name || ''));
  try { Object.defineProperty(IMG, '__r623_none', { get() { return undefined; }, configurable: true }); } catch (e) {}   // 占位键：drawSprite 当成「还在下载」，什么都不画
  const FIG = 292;   // 384 方格里人物从头顶到脚底约 292 像素，按 u.h 缩放
  function frame(u, now) {
    const s = u._r623 || (u._r623 = { clip: 'idle', t0: now, q: [] });
    const two = u.key === 'e_elder2' || /引魂/.test(u.name || '');
    if (two && !s.two) { s.two = 1; s.q = ['breakthru', 'transform']; s.clip = 'absorb'; s.t0 = now; }   // 进引魂境：吸魂→突破→变身
    if (!u.alive && !s.dead) { s.dead = 1; s.clip = 'death'; s.t0 = now; s.q = []; }
    if (u.alive && s.clip !== 'absorb' && s.clip !== 'transform' && !s.q.length) {
      if (u.pose === 'atk' && s.lastPose !== 'atk' && s.clip !== 'attack') { s.clip = 'attack'; s.t0 = now; }
      else if (u.hurt > .6 && s.clip !== 'hit' && s.clip !== 'attack') { s.clip = 'hit'; s.t0 = now; } }
    s.lastPose = u.pose;
    const c = M.e[s.clip] || M.e.idle; let f = Math.floor((now - s.t0) * M.fps);
    if (f >= c.n) { if (c.loop) f %= c.n; else if (s.clip === 'death') return null;
      else { s.clip = s.q.length ? s.q.shift() : (s.two ? 'risen' : 'idle'); s.t0 = now; f = 0; } }
    return { clip: s.clip, f };
  }
  drawUnit = (orig => function (u) {
    if (!isElder(u) || !ready()) return orig.apply(this, arguments);
    const now = performance.now() / 1000, fr = frame(u, now);
    if (!fr) return;   // 消散播完：不再画
    const im = img('e/' + fr.clip + '.webp'); if (!im) return orig.apply(this, arguments);
    if (u.alive) { const keep = u.key; u.key = '__r623_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }   // 借原函数画影子、血条、名字，本体不画
    const C = M.cell, sc = u.h / FIG, x = u.x + u.ox, y = u.y + u.oy;
    ctx.save(); ctx.drawImage(im, (fr.f % M.cols) * C, Math.floor(fr.f / M.cols) * C, C, C, x - M.anchor[0] * sc, y - M.anchor[1] * sc, C * sc, C * sc); ctx.restore();
  })(drawUnit);
  // ---------- 技能特效：黑底加色，叠在战场上 ----------
  const FX = [];
  window.R623 = { _d: () => ({ fx: FX.map(e => e.key + '@' + Math.round(e.cx) + ',' + Math.round(e.cy)), M: !!M, im: Object.keys(IMR).filter(k => IMR[k] && IMR[k].src).map(k => k + ':' + IMR[k].complete + '/' + IMR[k].naturalWidth) }), fx(key, cx, cy, w) { if (!M || !M.fx[key] || !img('fx/' + key + '.jpg')) return 0; FX.push({ key, cx, cy, w: w || W * .62, t0: performance.now() / 1000 }); return M.fx[key].n / M.fps * 1000; }, ready };
  if (typeof drawBattle === 'function') drawBattle = (orig => function () {
    const r = orig.apply(this, arguments); if (!FX.length || !M) return r;
    const now = performance.now() / 1000; const c7 = window.R711 && R711.push();
    for (let i = FX.length - 1; i >= 0; i--) { const e = FX[i], m = M.fx[e.key], im = img('fx/' + e.key + '.jpg'), f = Math.floor((now - e.t0) * (e.rate || M.fps));
      if (f < 0) continue;
      if (!im || f >= m.n) { FX.splice(i, 1); continue; }
      const h = e.w * M.fxh / M.fxw; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(im, (f % M.fxcols) * M.fxw, Math.floor(f / M.fxcols) * M.fxh, M.fxw, M.fxh, e.cx - e.w / 2, e.cy - h / 2, e.w, h); ctx.restore(); }
    if (c7) R711.pop(); return r; })(drawBattle);

  // ---------- 阵眼 · 骷髅符印（战斗里）：Codex 静态符印，打碎时播 12 帧碎裂 ----------
  drawUnit = (orig => function (u) {
    if (!u || !u.eye || !img('m/eye.webp')) return orig.apply(this, arguments);
    const now = performance.now() / 1000, x = u.x + u.ox, cy = u.y + u.oy - u.h * .55, S = u.h * 1.25;
    if (!u.alive) { if (!u._r623brk) u._r623brk = now; const f = Math.floor((now - u._r623brk) * 24), im = img('m/eyefx.webp'); if (im && f < 12) { ctx.save(); ctx.drawImage(im, (f % 4) * 384, Math.floor(f / 4) * 384, 384, 384, x - S * .6, cy - S * .6, S * 1.2, S * 1.2); ctx.restore(); } return; }
    u._r623brk = 0;
    const keep = u.key; u.key = '__r623_none'; try { orig.apply(this, arguments); } finally { u.key = keep; }
    const fl = 1 + Math.sin(now * 3) * .03; ctx.save(); if (u.hurt > .5) ctx.filter = 'brightness(2)';
    ctx.drawImage(img('m/eye.webp'), x - S * fl / 2, cy - S * fl / 2 + Math.sin(now * 1.7) * 6, S * fl, S * fl); ctx.restore();
  })(drawUnit);
  // ---------- 地图上的长老：正面盘坐 → 触发后 32 帧起身 → 站定 ----------
  const MS = 205 / 470;   // 384×512 画布，站立身高约 470 像素 → 地图上约 205
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    if (!a || a.key !== 'e_elder' || !img('m/me_sit.webp') || !img('m/mapelder.webp') || !img('m/me_stand.webp')) return orig.apply(this, arguments);
    const t = performance.now() / 1000, fy = a.y + (a.r623dy || 0), W0 = 384 * MS, H0 = 512 * MS, x = a.x - 192 * MS, y = fy - 496 * MS;
    ctx.save();
    const LI = img('m/lamp.webp'); if (LI && world.mapName === 'm_xx_b2' && !(S.flags && S.flags.ch4s >= 6)) for (let i = 0; i < 7; i++) {   // 身后七盏魂灯（Codex 实体），半空缓缓浮动
      const ang = -Math.PI / 2 + (i - 3) * .42, lx = a.x + Math.cos(ang) * 135, ly = fy - 118 + Math.sin(ang) * 55 + Math.sin(t * 1.3 + i) * 6;
      ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly - 18, 0, lx, ly - 18, 34); g.addColorStop(0, 'rgba(140,255,170,.55)'); g.addColorStop(1, 'rgba(40,200,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly - 18, 34, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(LI, lx - 26, ly - 48, 52, 52); }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(a.x, fy, 46, 12, 0, 0, 7); ctx.fill();
    if (!a.r623rise) ctx.drawImage(img('m/me_sit.webp'), x, y, W0, H0);
    else { const f = Math.floor((t - a.r623rise) * 24); if (f >= 32) ctx.drawImage(img('m/me_stand.webp'), x, y, W0, H0); else ctx.drawImage(img('m/mapelder.webp'), (f % 8) * 384, Math.floor(f / 8) * 512, 384, 512, x, y, W0, H0); }
    ctx.restore();
  })(drawActorT);
  window.R623.ascend = function (u, w) {
    const now = performance.now() / 1000, E = M.e;
    const lead = E.rage.n / M.fps;
    const span = (E.absorb.n + E.breakthru.n + E.transform.n) / M.fps;
    u._r623 = { two: 1, clip: 'rage', t0: now, q: ['absorb', 'breakthru', 'transform'] };
    img('fx/xihun.jpg');
    FX.push({ key: 'xihun', cx: u.x, cy: u.y - u.h * .55, w, t0: now + lead, rate: M.fx.xihun.n / span });
    return Math.ceil((lead + span) * 1000);
  };
  window.R623.impactMs = u => M && isElder(u) && M.e.attack.hit ? (M.e.attack.hit - 1) * 1000 / M.fps : 0;
  window.R623.castAt = (u, ms) => {
    const h = R623.impactMs(u);
    if (h) setTimeout(() => { if (u.alive) u._r623 = { two: u._r623 && u._r623.two, clip: 'attack', t0: performance.now() / 1000, q: [] }; }, Math.max(0, ms - h));
  };
  window.R623.lamp = () => img('m/lamp.webp');
  window.R623.rise = a => { if (a) a.r623rise = performance.now() / 1000; return 1400; };

  // ---------- R623 地图人物：炼魂谷头目（含入场）、豆腐汉子、卖豆腐的妇人、城主府侍女、苍月城主 · 四向 16 帧走路 ----------
  // 键名 'r623:xxx'（剧情里 addActor 用）；苍月城主原来借林家长老的 cx:lin_elder，这里按名字换掉
  const NPCK = { toumu: 1, tfnan: 1, tfnv: 1, shinv: 1, cymaster: 1 };
  const npcOf = a => { if (!a) return null; if (typeof a.key === 'string' && a.key.startsWith('r623:')) return a.key.slice(5); if (a.key === 'cx:lin_elder' && a.label === '苍月城主') return 'cymaster'; return null; };
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    const k = npcOf(a); if (!k || !NPCK[k]) return orig.apply(this, arguments);
    const t = performance.now() / 1000, f = a.face || 'down', dir = f === 'up' ? 'up' : f === 'left' ? 'left' : f === 'right' ? 'right' : 'down';
    let im = null, fr = 0;
    if (a.r623entry && k === 'toumu') { fr = Math.floor((t - a.r623entry) * 24); if (fr < 16) im = img('n/toumu_entry.webp'); }
    if (!im) { if (a.moving) { im = img('n/' + k + '_' + dir + '.webp'); fr = Math.floor(t * 24 + (a.x || 0)) % 16; } else if (dir === 'down') { const id = img('n/' + k + '_idle.webp'); if (id) { im = id; fr = -1; } } if (!im) { im = img('n/' + k + '_' + dir + '.webp'); fr = 0; } }
    if (!im) return orig.apply(this, arguments);
    const sc = (a.h || 112) / 285, br = a.moving ? 0 : Math.sin(t * 2 + a.x) * .8;
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 8, 0, 0, 7); ctx.fill();
    if (fr < 0) ctx.drawImage(im, a.x - 128 * sc, a.y - 309 * sc + br, 256 * sc, 320 * sc);
    else ctx.drawImage(im, (fr % 4) * 256, Math.floor(fr / 4) * 320, 256, 320, a.x - 128 * sc, a.y - 309 * sc + br, 256 * sc, 320 * sc);
    ctx.restore();
  })(drawActorT);
  // 对话半身：只给还没有立绘的人挂上
  for (const [nm, k] of [['炼魂谷头目', 'toumu'], ['卖豆腐的妇人', 'tfnv'], ['豆腐汉子', 'tfnan'], ['侍女', 'shinv']]) {
    const key = 'p_r623_' + k; try { if (!Object.getOwnPropertyDescriptor(IMG, key)) Object.defineProperty(IMG, key, { get: () => img('n/' + k + '_p.webp') || undefined, configurable: true }); } catch (e) {}
    try { if (typeof SPEAKERS === 'object' && !(SPEAKERS[nm] && SPEAKERS[nm].p)) SPEAKERS[nm] = Object.assign({}, SPEAKERS[nm] || {}, { p: key }); } catch (e) {} }
  window.R623.npc = k => window.R623 ? 'r623:' + k : null;
  // 预载
  setTimeout(() => { if (!M) return; for (const k in M.e) img('e/' + k + '.webp'); for (const k in M.fx) img('fx/' + k + '.jpg'); for (const k of ['eye', 'eyefx', 'lamp', 'mapelder', 'me_sit', 'me_stand']) img('m/' + k + '.webp'); for (const k in NPCK) for (const a of ['idle', 'down', 'left', 'right', 'up', 'p']) img('n/' + k + '_' + a + '.webp'); img('n/toumu_entry.webp'); }, 4000);
})();
