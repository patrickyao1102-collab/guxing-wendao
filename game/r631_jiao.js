// ================= R631 · 二层蛟窟：寒蛟·潜鳞（直战 / 补封两形态，半血换一套）、霜钳、引灯魇逐帧战斗模型 + 12 套招式（只进测试版） =================
// 战斗：蒙面人、方烈、炼魂谷头目、邪修弟子、尸傀、阴魂 —— 待机循环，出手、受击各播一遍接回待机，倒下单播（Codex 768 方画布缩成 384 图集放 r631/e/<id>/）。
// 招式：黑底加色 23 帧，r631/fx/（头目幽冥鬼火第 14 帧命中、弟子摄魂铃第 15 帧命中）。
// 地图：键名 'r625:zhang' / 'r625:linzs' / 'r625:mask'，另外按原来的键换：张长老（r135 的 _r135==='elder'，滑倒那段不换）、n_linzhenshan → 林震山、n_xguard 系里名字叫「蒙面人」的。
(function () {
  if (typeof drawUnit !== 'function') return;
  const V = '?v=9', IMR = {}; let M = null;
  fetch('r631/meta.json' + V).then(r => r.json()).then(j => { M = j; }).catch(() => {});
  const img = p => { let im = IMR[p]; if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 1500 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR['_n' + p] = n; }
    if (!im) { im = IMR[p] = document.createElement('img'); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.src = 'r631/' + p + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : null; };
  const idOf = u => { if (!u || u.side !== 'enemy') return null; const n = u.name || '';
    if (/^寒蛟/.test(n)) return /受制/.test(n) ? 'jiaos' : 'jiao'; if (n === '霜钳') return 'qian'; if (n === '引灯魇') return 'yan'; return null; };
  try { Object.defineProperty(IMG, '__r631_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  const FIG = 292, BIG = { jiao: 1, jiaos: 1 };
  function frame(u, id, now) {
    const E = M.e[id], s = u._r631 || (u._r631 = { clip: 'idle', t0: now - Math.random() * .5 });
    if (!u.alive && !s.dead) { s.dead = 1; s.clip = 'death'; s.t0 = now; }
    if (u.alive) { s.dead = 0; if (u.pose === 'atk' && s.lastPose !== 'atk') { s.clip = 'attack'; s.t0 = now; } else if (u.hurt > .6 && s.clip === 'idle') { s.clip = 'hit'; s.t0 = now; } }
    s.lastPose = u.pose; if (u._r631entry) { u._r631entry = 0; s.clip = 'entry'; s.t0 = now; }
    if (u._r631play) { s.clip = u._r631play; s.t0 = now; u._r631play = null; }
    const half = E.half_idle && u.hp < u.maxhp * .5 && u.alive, nm = half && E['half_' + s.clip] ? 'half_' + s.clip : s.clip;
    const c = E[nm] || E.idle; let f = Math.floor((now - s.t0) * M.fps);
    if (f >= c.n) { if (c.loop) f %= c.n; else if (s.clip === 'death') f = c.n - 1; else { s.clip = 'idle'; s.t0 = now; f = 0; return { clip: half ? 'half_idle' : 'idle', f: 0 }; } }
    return { clip: E[nm] ? nm : 'idle', f };
  }
  drawUnit = (orig => function (u) {
    const id = M && idOf(u); if (!id || !M.e[id]) return orig.apply(this, arguments);
    if (BIG[id] && u.hp <= u.maxhp * .75 && !u._r846Half) { u._r846Half = true; prepare(id,true); }
    if (BIG[id] && u.alive && M.e[id].half_idle) {
      const half = u.hp < u.maxhp * .5;
      if (half && !u._r849half && img('e/' + id + '/half_idle.webp')) {
        u._r849half = true;
        for (const key in M.e[id]) if (key !== 'idle' && key !== 'death' && M.e[id]['half_' + key]) {
          const path = 'e/' + id + '/' + key + '.webp';
          R846Memory.drop(IMR[path]); delete IMR[path];
        }
      } else if (!half && u._r849half) { u._r849half = false; prepare(id,false); }
    }
    if (BIG[id]) u._r377 = 'ice';
    if (BIG[id] && typeof battle !== 'undefined' && battle && !battle._r631lay) {   // 首领居中靠后，小怪在前两侧完整露出（作者 12-09：别让蛟身盖住小怪）
      battle._r631lay = 1; u.x = W * .27; u.y = H * .66;
      for (const e of battle.enemies) { if (e === u) continue; if (e.name === '霜钳') { e.x = W * .13; e.y = H * .84; } else if (e.name === '引灯魇') { e.x = W * .065; e.y = H * .56; } } }   // 首领光轮/妖阵用冰蓝，别用通用的红粉色
    const now = performance.now() / 1000, fr = frame(u, id, now), im = img('e/' + id + '/' + fr.clip + '.webp');
    if (!im || !img('e/' + id + '/idle.webp')) return orig.apply(this, arguments);
    if (u.alive) { const keep = u.key; u.key = '__r631_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }
    const sc = u.h / FIG * (BIG[id] ? 1.35 : 1), x = u.x + u.ox, y = u.y + u.oy;
    ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, now - u._r631.t0 - 1.0) * 1.5); if (u.hurt > .5) ctx.filter = 'brightness(1.8)';
    const [cw, ch, ax, ay] = M.e[id]._cell || [384, 384, 192, 322.5], wd = cw > ch, s2 = wd ? sc * 1.2 : sc, y2 = wd ? y - 55 : y; ctx.drawImage(im, (fr.f % 6) * cw, Math.floor(fr.f / 6) * ch, cw, ch, x - ax * s2, y2 - ay * s2, cw * s2, ch * s2);   // 横向盘身的宽画布：放大一点、往上提，别被下方行动条挡住 ctx.restore();
  })(drawUnit);
  // ---------- 招式特效 ----------
  const FX = [];
  window.R631 = { _ok: () => !!M && Object.keys(M.fx).every(k => img('fx/' + k + '.jpg')) && Object.keys(M.e).every(id => ['idle', 'attack', 'hit'].every(c => img('e/' + id + '/' + c + '.webp'))), play(u, clip) { u._r631play = clip; }, fx(key, cx, cy, w) { if (!M || !M.fx[key] || !img('fx/' + key + '.jpg')) return 0; FX.push({ key, cx, cy, w: w || W * .6, t0: performance.now() / 1000 }); return Math.round((M.fx[key].hit - 1) / M.fps * 1000); },
    fxAt(key, cx, cy, w, hitMs) { if (!M || !M.fx[key]) return; const h = (M.fx[key].hit - 1) / M.fps * 1000; setTimeout(() => R631.fx(key, cx, cy, w), Math.max(0, hitMs - h)); } };   // 让命中帧落在 hitMs 毫秒后
  if (typeof drawBattle === 'function') drawBattle = (orig => function () {
    const r = orig.apply(this, arguments); if (!FX.length || !M) return r; const now = performance.now() / 1000; const c7 = window.R711 && R711.push();
    for (let i = FX.length - 1; i >= 0; i--) { const e = FX[i], m = M.fx[e.key], im = img('fx/' + e.key + '.jpg'), f = Math.floor((now - e.t0) * M.fps);
      if (!im || f >= m.n) { FX.splice(i, 1); continue; } const h = e.w * 9 / 16;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (f % 8) * 640, Math.floor(f / 8) * 360, 640, 360, e.cx - e.w / 2, e.cy - h / 2, e.w, h); ctx.restore(); }
    if (c7) R711.pop(); return r; })(drawBattle);
  // 寒蛟出招：蓄潮 → 翻池（全队）→ 掠冰 → 逆鳞泉，循环；补封形态同招更弱
  const heroMid = b => { const hs = b.heroes.filter(u => u.alive); return [hs.reduce((s, u) => s + u.x, 0) / Math.max(1, hs.length), hs.reduce((s, u) => s + u.y, 0) / Math.max(1, hs.length) - 110]; };
  window.R631.jiaoAI = sealed => async (en, b) => { en.turn = (en.turn || 0) + 1; const p = sealed ? 's_' : 'j_', t = en.turn % 4, [cx, cy] = heroMid(b);
    if (en.turn === 1 && !en._said) { en._said = 1; }
    if (t === 1) { R631.play(en, 'xc'); R631.fx(p + 'xc', en.x + en.ox, en.y - en.h * .5, W * .5); toast('寒蛟蓄潮——下一轮翻池，记得防御！', 2200); await sleep(900); return true; }
    if (t === 2) { R631.play(en, 'fc'); R631.fxAt(p + 'fc', cx, cy, W * .75, 950); return enemyAoE(en, '翻池', 'fx3_burst_violet', sealed ? .95 : 1.4, '#9fe6ff'); }
    if (t === 3) { R631.play(en, 'attack'); return false; }
    R631.play(en, 'nl'); R631.fxAt(p + 'nl', cx, cy, W * .6, 950); return enemyAoE(en, '逆鳞泉', 'fx3_burst_violet', sealed ? .55 : .75, '#9fe6ff'); };
  // R846 只准备本场敌人。半血动作在血量接近阈值时再启动。
  function prepare(id, half) {
    for (const c in M.e[id]) if (c[0] !== '_' && c.startsWith('half_') === half) img('e/' + id + '/' + c + '.webp');
  }
  const start = startBattle;
  startBattle = function () {
    const result = start.apply(this, arguments);
    if (M && battle) for (const u of battle.enemies) {
      const id = idOf(u);
      if (!id || !M.e[id]) continue;
      prepare(id,false);
      const prefix = {jiao:'j_', jiaos:'s_', qian:'q_', yan:'y_'}[id];
      for (const k in M.fx) if (k.startsWith(prefix)) img('fx/' + k + '.jpg');
    }
    return result;
  };
  R846Memory.onBattleEnd(() => {
    FX.length = 0;
    R846Memory.purge(IMR);
  });
})();
