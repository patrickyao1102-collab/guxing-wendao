// ================= R627 起 · 万妖塔三~六层新怪战斗模型（Codex 各层「战斗」目录转出的 rNNNb/<key>/<动作>.webp）。只进测试版 =================
// 只用帧数够的动作（≥8 帧）；三~五层那些只有 3–4 帧的先不用（24fps 下会鬼畜），已让 Codex 重画。
(function () {
  if (typeof drawUnit !== 'function') return;
  const DIRS = { 3: 'r627b/', 4: 'r628b/', 5: 'r629b/', 6: 'r630b/' }, M = {}, IMR = {}, V = '?v=5';
  for (const n in DIRS) fetch(DIRS[n] + 'meta.json' + V).then(r => r.json()).then(j => { M[n] = j; }).catch(() => {});
  const img = p => { let im = IMR[p]; if (!im) { im = IMR[p] = document.createElement('img'); im.src = p + (p.indexOf('?') < 0 ? V : ''); } return im.complete && im.naturalWidth ? im : null; };
  const find = k => { const fl = window.world && world.mapName && /^wyt(\d)_/.exec(world.mapName); const order = fl ? [fl[1], 6, 5, 4, 3] : [6, 5, 4, 3];
    for (const n of order) { const m = M[n] && M[n][k]; if (m && m.idle && m.idle.n >= 8) return { n, m }; } return null; };
  const NAME = { tw_jiaowei: '守殿蛟卫', tw_shuiling: '泪水灵', tw_beijia: '贝甲巡使', tw_mingjiao: '鸣蛟', tw_huiyu: '烬羽', tw_dantong: '丹童傀儡', tongling: '铜翎监炉使', danmu: '丹母',
    tw_wajia: '瓦甲鳖', tw_chuanyan: '穿岩甲', tw_lingshi: '铜铃石狮', tw_miaozhu: '负城庙祝', tw_bingjia: '冰甲残兵', tw_mengkui: '梦傀', tw_yinbing: '执戈阴兵', tw_dengyong: '铜灯俑', tw_zhijie: '执节使', tw_tunming: '吞名獬', yinwushe_f1: '殷无赦' };
  window.R627M = { name: k => NAME[k] };
  const RING = { yinwushe_f1: 'yws', tw_miaozhu: 'shanshen' };   // 多形态首领第一形态的模型名 → r377 的光轮颜色（殷无赦幽紫、庙祝 / 山神土黄琥珀）；没列的用它自己的默认
  try { Object.defineProperty(IMG, '__r627m_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  // 招式特效：怪出手时在我方队伍中间播一段（黑底加色）
  const FXQ = [];
  R846Memory.onBattleEnd(() => { FXQ.length = 0; R846Memory.purge(IMR); });
  function fxFor(n, k) { try { const L = M[n] && M[n]._fx && M[n]._fx[k]; if (!L || !L.length || typeof battle === 'undefined' || !battle) return; const e = L[Math.floor(Math.random() * L.length)], hs = battle.heroes.filter(u => u.alive);
    if (!hs.length) return; FXQ.push({ e, src: DIRS[n] + 'fx/' + e.f + '.jpg', cx: hs.reduce((a, u) => a + u.x, 0) / hs.length, cy: hs.reduce((a, u) => a + u.y, 0) / hs.length - 110, t0: performance.now() / 1000 + .15 }); img(DIRS[n] + 'fx/' + e.f + '.jpg'); } catch (er) {} }
  if (typeof drawBattle === 'function') drawBattle = (orig => function () { const r = orig.apply(this, arguments); if (!FXQ.length) return r; const now = performance.now() / 1000; const c7 = window.R711 && R711.push();
    for (let i = FXQ.length - 1; i >= 0; i--) { const q = FXQ[i], f = Math.floor((now - q.t0) * 24); if (f < 0) continue; const im = img(q.src); if (!im || f >= q.e.n) { if (f >= q.e.n || now - q.t0 > 3) FXQ.splice(i, 1); continue; }
      const w = W * .62, h = w * q.e.h / q.e.w; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (f % 8) * q.e.w, Math.floor(f / 8) * q.e.h, q.e.w, q.e.h, q.cx - w / 2, q.cy - h / 2, w, h); ctx.restore(); }
    if (c7) R711.pop(); return r; })(drawBattle);
  window.R627M.fx = fxFor;
  drawUnit = (orig => function (u) {
    if (u && u._mkP && !u._r377 && RING[u._mkP[0]]) u._r377 = RING[u._mkP[0]];   // 首领光轮颜色按各自指定（R712：原来「凡是多形态首领一律幽紫」，以后新做的多形态首领会被套上殷无赦的颜色）
    if (u && u._mkP && typeof battle !== 'undefined' && battle && !battle._r627lay) { battle._r627lay = 1; u.x = W * .26; u.y = H * .68; }   // 居中靠后
    const k = u && u.side === 'enemy' && (u._mkP ? u._mkP[Math.min(u._mkP.length - 1, Math.floor((1 - Math.max(0, u.hp) / u.maxhp) * u._mkP.length))] : u._mk || (u._tw && u._tw.n === 3 ? (u._ph2 ? 'longnv_f2' : 'longnv_f1') : null)), F = k && find(k); if (!F) return orig.apply(this, arguments);   // 多形态首领：血量分段换形态
    const now = performance.now() / 1000, s = u._r627 || (u._r627 = { clip: 'idle', t0: now - Math.random() });
    if (!u.alive && !s.dead) { s.dead = 1; s.clip = 'death'; s.t0 = now; }
    if (u.alive) { s.dead = 0; if (u.pose === 'atk' && s.lp !== 'atk') { s.clip = F.m.attack2 && Math.random() < .4 ? 'attack2' : 'attack'; s.t0 = now; fxFor(F.n, k); } else if (u.hurt > .6 && s.clip === 'idle') { s.clip = 'hit'; s.t0 = now; } } s.lp = u.pose;
    // R716（12-12）：额外的循环动作（window.R627X[模型].hold，如霁月人形「举珠」蓄势）：蓄力中（_charge）或脚本要求（_r716hold）时代替待机循环；出手 / 倒下照旧优先
    const X = window.R627X && R627X[k] && R627X[k].hold; if (X && u.alive && (u._charge || u._r716hold) && (s.clip === 'idle' || s.clip === 'hit' || s.clip === 'hold')) { if (s.clip !== 'hold') { s.clip = 'hold'; s.t0 = now; } } else if (s.clip === 'hold') { s.clip = 'idle'; s.t0 = now; }
    let c = s.clip === 'hold' ? X : F.m[s.clip]; if (!c || (s.clip !== 'idle' && c.n < 8)) { s.clip = u.alive ? 'idle' : 'death'; c = F.m[s.clip] || F.m.idle; }
    let f = Math.floor((now - s.t0) * 24); if (f >= c.n) { if (s.clip === 'idle' || s.clip === 'hold') f %= c.n; else if (s.clip === 'death') f = c.n - 1; else { s.clip = 'idle'; s.t0 = now; c = F.m.idle; f = 0; } }
    const im = img(s.clip === 'hold' ? c.src : DIRS[F.n] + k + '/' + s.clip + '.webp'); if (!im) return orig.apply(this, arguments);
    if (u.alive) { const keep = u.key; u.key = '__r627m_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }
    const sc = u.h / (c.h * .78), x = u.x + u.ox, y = u.y + u.oy;
    ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, 1 - Math.max(0, now - s.t0 - .5) * 1.5); if (u.hurt > .5) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(im, (f % 6) * c.w, Math.floor(f / 6) * c.h, c.w, c.h, x - c.ax * sc, y - c.ay * sc, c.w * sc, c.h * sc); ctx.restore();
  })(drawUnit);
})();
