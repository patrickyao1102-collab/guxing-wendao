// ================= R625 · 主线补缺：六个小首领 / 小怪逐帧战斗模型 + 幽冥鬼火 / 摄魂铃逐帧特效 + 张长老、林震山、蒙面人地图走路（只进测试版） =================
// 战斗：蒙面人、方烈、炼魂谷头目、邪修弟子、尸傀、阴魂 —— 待机循环，出手、受击各播一遍接回待机，倒下单播（Codex 768 方画布缩成 384 图集放 r625/e/<id>/）。
// 招式：黑底加色 23 帧，r625/fx/（头目幽冥鬼火第 14 帧命中、弟子摄魂铃第 15 帧命中）。
// 地图：键名 'r625:zhang' / 'r625:linzs' / 'r625:mask'，另外按原来的键换：张长老（r135 的 _r135==='elder'，滑倒那段不换）、n_linzhenshan → 林震山、n_xguard 系里名字叫「蒙面人」的。
(function () {
  if (typeof drawUnit !== 'function') return;
  const V = '?v=4', IMR = {}; let M = null;   // R664 第三项 12-10：出手换 Codex 按旧版大弓步重画的 36 帧（1.5 秒，第 20 帧命中，meta 带命中帧），待机/受击/倒下仍是 R660 补帧版
  fetch('r625/meta.json' + V).then(r => r.json()).then(j => { M = j; }).catch(() => {});
  const img = p => { let im = IMR[p]; if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 1500 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR['_n' + p] = n; }
    if (!im) { im = IMR[p] = document.createElement('img'); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.src = 'r625/' + p + V + (im._n ? '&r=' + im._n : ''); if (im.decode) im.decode().catch(() => {}); } return im.complete && im.naturalWidth ? im : null; };
  const idOf = u => { if (!u || u.side !== 'enemy') return null; const n = u.name || '';
    if (n === '蒙面人') return 'mask'; if (n === '方烈' || u.key === 'e_fanglie') return 'fanglie'; if (n === '炼魂谷头目' || u.key === 'e_xxboss') return 'toumu';
    if (/^邪修弟子/.test(n)) return 'dizi'; if (n === '尸傀' || /^e_corpse/.test(u.key || '')) return 'corpse'; if (n === '阴魂' || /^e_ghost/.test(u.key || '')) return 'ghost'; return null; };
  try { Object.defineProperty(IMG, '__r625_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  const FIG = 292;
  function frame(u, id, now) {
    const E = M.e[id], s = u._r625 || (u._r625 = { clip: 'idle', t0: now - Math.random() * .5 });
    if (!u.alive && !s.dead) { s.dead = 1; s.clip = 'death'; s.t0 = now; }
    if (u.alive) { s.dead = 0; if (u.pose === 'atk' && s.lastPose !== 'atk') { s.clip = 'attack'; s.t0 = now; } else if (u.hurt > .6 && s.clip === 'idle') { s.clip = 'hit'; s.t0 = now; } }
    s.lastPose = u.pose;
    const c = E[s.clip] || E.idle; let f = Math.floor((now - s.t0) * M.fps);
    if (f >= c.n) { if (c.loop) f %= c.n; else if (s.clip === 'death') f = c.n - 1; else { s.clip = 'idle'; s.t0 = now; f = 0; } }
    return { clip: s.clip, f };
  }
  drawUnit = (orig => function (u) {
    const id = M && idOf(u); if (!id || !M.e[id]) return orig.apply(this, arguments);
    const now = performance.now() / 1000, fr = frame(u, id, now), im = img('e/' + id + '/' + fr.clip + '.webp');
    if (!im || !img('e/' + id + '/idle.webp')) return orig.apply(this, arguments);
    if (u.alive) { const keep = u.key; u.key = '__r625_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }
    const sc = u.h / FIG, x = u.x + u.ox, y = u.y + u.oy;
    ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, now - u._r625.t0 - M.e[id].death.n / M.fps) * 1.5); if (u.hurt > .5) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(im, (fr.f % 6) * 384, Math.floor(fr.f / 6) * 384, 384, 384, x - 192 * sc, y - 322.5 * sc, 384 * sc, 384 * sc); ctx.restore();
  })(drawUnit);
  // ---------- 招式特效 ----------
  const FX = [];
  window.R625 = { _ok: () => !!M && Object.keys(M.fx).every(k => img('fx/' + k + '.jpg')) && Object.keys(M.e).every(id => ['idle', 'attack', 'hit'].every(c => img('e/' + id + '/' + c + '.webp'))), fx(key, cx, cy, w) { if (!M || !M.fx[key] || !img('fx/' + key + '.jpg')) return 0; FX.push({ key, cx, cy, w: w || W * .6, t0: performance.now() / 1000 }); return Math.round((M.fx[key].hit - 1) / M.fps * 1000); },
    fxAt(key, cx, cy, w, hitMs) { if (!M || !M.fx[key]) return; const h = (M.fx[key].hit - 1) / M.fps * 1000; setTimeout(() => R625.fx(key, cx, cy, w), Math.max(0, hitMs - h)); } };   // 让命中帧落在 hitMs 毫秒后
  if (typeof drawBattle === 'function') drawBattle = (orig => function () {
    const r = orig.apply(this, arguments); if (!FX.length || !M) return r; const now = performance.now() / 1000; const c7 = window.R711 && R711.push();
    for (let i = FX.length - 1; i >= 0; i--) { const e = FX[i], m = M.fx[e.key], im = img('fx/' + e.key + '.jpg'), f = Math.floor((now - e.t0) * M.fps);
      if (!im || f >= m.n) { FX.splice(i, 1); continue; } const h = e.w * 9 / 16;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (f % 8) * 640, Math.floor(f / 8) * 360, 640, 360, e.cx - e.w / 2, e.cy - h / 2, e.w, h); ctx.restore(); }
    if (c7) R711.pop(); return r; })(drawBattle);
  window.R625.impactMs = u => {
    const id = M && idOf(u), c = id && M.e[id] && M.e[id].attack;
    return c && c.hit ? (c.hit - 1) * 1000 / M.fps : 0;
  };
  window.R625.castAt = (u, ms) => {
    const h = R625.impactMs(u);
    if (h) setTimeout(() => { if (u.alive) u._r625 = { clip: 'attack', t0: performance.now() / 1000 }; }, Math.max(0, ms - h));
  };
  // R664：尸傀（e_corpse）、邪修弟子（e_xiexiu）等同时挂着「序列帧妖兽」图集，那边的出手包装会先按它自己的命中帧原地等一段再冲，
  // 和这里的出手片段对不上（命中时片段早播完了）。六只由本文件接管时，出手期间让序列帧那层当它不存在，时序只按本文件的命中帧走。
  if (typeof enemyAct === 'function') enemyAct = (o => async function (e) {
    const id = M && idOf(e); if (!id || !M.e[id] || !e.alive || !img('e/' + id + '/attack.webp')) return o.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(e, '_vk'), k = e._vk; e._vk = '__r625_none';
    try { return await o.apply(this, arguments); } finally { if (had) e._vk = k; else delete e._vk; }
  })(enemyAct);
  // ---------- 地图人物 ----------
  const MAPK = a => { const k = a && a.key; if (a && a._r135 === 'elder' && !(a._f > 0)) return 'zhang';   // 张长老：滑倒那段（_f>0）仍用原来的滑倒图集
    if (typeof k !== 'string') return null; if (k.startsWith('r625:')) return k.slice(5); if (k === 'n_linzhenshan') return 'linzs'; if (/^n_xguard/.test(k) && a.label === '蒙面人') return 'mask'; return null; };
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    const k = MAPK(a); if (!k) return orig.apply(this, arguments);
    const t = performance.now() / 1000, f = a.face || 'down', dir = f === 'up' ? 'up' : f === 'left' ? 'left' : f === 'right' ? 'right' : 'down';
    let im = null, fr = 0;
    if (a.moving) { im = img('n/' + k + '_' + dir + '.webp'); fr = Math.floor(t * 24 + (a.x || 0)) % 16; }
    else if (dir === 'down') { im = img('n/' + k + '_idle.webp'); fr = -1; }
    if (!im) { im = img('n/' + k + '_' + dir + '.webp'); fr = 0; }
    if (!im) return orig.apply(this, arguments);
    const sc = (a.h || 112) / 285, br = a.moving ? 0 : Math.sin(t * 2 + a.x) * .8;
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 8, 0, 0, 7); ctx.fill();
    if (fr < 0) ctx.drawImage(im, a.x - 128 * sc, a.y - 309 * sc + br, 256 * sc, 320 * sc);
    else ctx.drawImage(im, (fr % 4) * 256, Math.floor(fr / 4) * 320, 256, 320, a.x - 128 * sc, a.y - 309 * sc + br, 256 * sc, 320 * sc);
    ctx.restore();
  })(drawActorT);
  R846Memory.onBattleEnd(() => {
    FX.length = 0;
    for (const key of Object.keys(IMR)) if (/^(e|fx)\//.test(key)) delete IMR[key];
  });
  const start = startBattle;
  startBattle = function () {
    const result = start.apply(this, arguments);
    if (M && battle) for (const u of battle.enemies) {
      const id = idOf(u);
      if (!id || !M.e[id]) continue;
      for (const clip in M.e[id]) img('e/' + id + '/' + clip + '.webp');
      for (const k in M.fx) img('fx/' + k + '.jpg');
    }
    return result;
  };
})();
