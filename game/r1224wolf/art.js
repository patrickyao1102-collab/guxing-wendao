// ================= R1224 · 赤焰狼王三阶段手绘帧（Codex R1043，22 段 × 24 帧）=================
// 只管画和播：打法在 fb1223/wolf.js，它调这里的 WOLFART.play / loop / prep。
//   · 画序照 Codex：地光、天火 → 鬃火 → 狼身 → 身前火 → 我方三人 → 火浪 / 陨星 / 爆焰。身后三层在「底层特效」里画（在所有人后面），最前一层在人物之上。
//   · 脚底每帧跟 footTrack；扑谁就把扑出去的那段路径按比例偏到谁脚下（画稿是按前排 975,615 画的）。火浪、陨星的三个落点和游戏三人站位一致，不用挪。
//   · 图集用到才载，招式演完放掉；字节开打时先进缓存。没有代码画的光圈、星芒、描边。
(function () {
  'use strict';
  const M = window.R1224WOLF_META;
  if (!M || window.WOLFART || typeof drawUnit !== 'function' || typeof addFx !== 'function' || !window.R388) return;
  const DIR = 'r1224wolf/', VER = '?v=1', FPS = 24, HOME = [332, 632], ANC = [432, 632], FRONT = [975, 615];
  const now = () => performance.now() / 1000, ok = im => !!(im && im.complete && im.naturalWidth);
  // ---------- 图 ----------
  const IM = {};
  function img(f) { let im = IM[f]; if (!im) { im = IM[f] = new Image(); im.decoding = 'async'; im.src = DIR + f + VER; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } return im; }
  const files = a => Object.values(M[a].L).map(q => q.f);
  const want = a => { for (const f of files(a)) img(f); };
  const ready = a => files(a).every(f => ok(IM[f]));
  function prep(a, ms = 1500) { want(a); return Promise.race([Promise.all(files(a).map(f => { const im = img(f); return im.decode ? im.decode().catch(() => {}) : 0; })), sleep(ms)]); }
  const drop = a => { for (const f of files(a)) delete IM[f]; };
  const warmed = {};
  function warm(list) { const q = []; for (const a of list) for (const f of files(a)) if (!warmed[f]) { warmed[f] = 1; q.push(DIR + f + VER); }
    const one = async () => { while (q.length) { const u = q.shift(); try { await fetch(u); } catch (e) {} } }; return Promise.all([one(), one(), one()]); }
  // ---------- 画 ----------
  // 画一层：局部层以脚底为锚，全场层原点在左上角；off = 整层再挪多少
  function layer(a, L, i, fx, fy) {
    const q = M[a].L[L]; if (!q) return; const k = q.fr[i - 1]; if (k == null || k < 0) return; const im = IM[q.f]; if (!ok(im)) return;
    const r = q.r[k], full = L === 'b' || L === 't', x = full ? r[4] + fx : r[4] + fx - ANC[0], y = full ? r[5] + fy : r[5] + fy - ANC[1];
    ctx.drawImage(im, r[0], r[1], r[2], r[3], x, y, r[6], r[7]); }
  const IDLE = { 1: '01_idle', 2: '08_idle', 3: '13_idle' }, HIT = { 1: '19_hit', 2: '20_hit', 3: '21_hit' };
  // 当前该画哪一段的第几帧。A = {a 段, t0, mode: once 播一遍 / loop 循环 / hold 停末帧（火还在动：末尾几帧来回） , to 扑向谁}
  function cur(u) { const A = u._wA, t = now(); let a, i, to = null;
    if (A) { const n = Math.floor((t - A.t0) * FPS); a = A.a; to = A.to;
      if (A.mode === 'loop') i = 1 + n % 24;
      else if (n < 24) i = n + 1;
      else if (A.mode === 'hold') { const k = Math.floor(n - 24) % 12; i = k < 6 ? 23 - k : 17 + (k - 6) + 1; i = Math.max(17, Math.min(24, i)); }   // 17–24 来回：姿势停住，火照烧
      else if (A.mode === 'end') i = 24;
      else { a = IDLE[u._wf]; i = 1 + n % 24; to = null; } }
    else { a = IDLE[u._wf || 1]; i = 1 + Math.floor((t - (u._w0 || 0)) * FPS) % 24; }
    if (!ready(a) && u._wLast && ready(u._wLast[0])) return u._wLast;   // 还没解好：先停在上一张，不空一下
    return (u._wLast = [a, i, to]); }
  function at(u, a, i, to) {   // 这一帧脚底在哪、全场层挪多少
    const f = M[a].foot[i - 1] || HOME, far = Math.max(...M[a].foot.map(p => p[0])), cl = v => Math.max(-14, Math.min(14, v || 0));
    const p = to && far > HOME[0] + 5 ? Math.max(0, Math.min(1, (f[0] - HOME[0]) / (far - HOME[0]))) : 0, dx = to ? to[0] - FRONT[0] : 0, dy = to ? to[1] - FRONT[1] : 0;
    return { x: f[0] + dx * p + cl(u.ox), y: f[1] + dy * p + cl(u.oy) * .4, dx, dy, p }; }
  const mine = u => !!(u && u._wolfart);
  const unitOf = () => { const b = typeof battle !== 'undefined' && battle; return b ? (b.enemies || []).find(mine) : null; };
  function drawBack() { const u = unitOf(); if (!u) return; const [a, i, to] = cur(u), P = at(u, a, i, to);
    ctx.save(); ctx.imageSmoothingQuality = 'high'; layer(a, 'b', i, P.dx * P.p, P.dy * P.p); for (const L of ['m', 'w', 'f']) layer(a, L, i, P.x, P.y); ctx.restore(); }
  function drawFront() { const u = unitOf(); if (!u || !u._wLast) return; const [a, i, to] = u._wLast; if (!M[a].L.t) return; const P = at(u, a, i, to);
    ctx.save(); ctx.imageSmoothingQuality = 'high'; layer(a, 't', i, to ? P.dx : 0, to ? P.dy : 0); ctx.restore(); }
  drawUnit = (o => function (u) { if (mine(u)) return; return o.apply(this, arguments); })(drawUnit);   // 本体在底层特效里画（在我方三人身后），通用的描边光、骨骼动作都不走
  // ---------- 播 ----------
  // 播一段；ev = {帧号: 函数}，过了那一帧结算一次。mode 见 cur()
  function play(u, a, o = {}) {
    return new Promise(res => { const b = battle; prep(a).then(() => {
      if (battle !== b || !b) return res(false);
      const A = u._wA = { a, t0: now(), mode: o.mode || 'once', to: o.to || null }; let last = 0;
      addFx({ life: 30, layer: 1, draw(f) {
        const i = 1 + Math.floor((now() - A.t0) * FPS);
        for (let j = last + 1; j <= Math.min(i, 24); j++) if (o.ev && o.ev[j]) { try { o.ev[j](); } catch (e) { console.warn('R1224 ev', e); } }
        last = Math.max(last, Math.min(i, 24));
        if (i > 24 || !battle || u._wDie && A.a !== '22_fall') { f.life = 0; res(true); } }, onEnd() { res(true); } });
    }); }); }
  const loop = (u, a, to = null) => { want(a); u._wA = { a, t0: now(), mode: 'loop', to }; };
  const rest = u => { u._wA = null; u._w0 = now(); };
  // ---------- 开打 / 受击 / 倒下 ----------
  const SETS = { 1: ['01_idle', '19_hit', '02_bite', '03_charge', '04_leap', '05_pant', '06_recover'], 2: ['07_ignite', '08_idle', '20_hit', '09_strike', '10_flare', '11_wave'], 3: ['12_split', '13_idle', '21_hit', '14_lift', '15_summon', '16_meteors', '17_pant', '18_rise'] };
  startBattle = (o => function (cfg) { const r = o.apply(this, arguments);
    try { if (cfg && cfg.yw === 'xingwolf' && battle) for (const u of battle.enemies) if (u._yw && u._yw.id === 'xingwolf') {
      Object.assign(u, { _wolfart: 1, _wf: 1, _w0: now(), _noBar: 1, h: 250, x: HOME[0], y: HOME[1] });
      want('01_idle'); want('19_hit'); want('02_bite'); warm([...SETS[1], ...SETS[2], ...SETS[3], '22_fall']);
      addFx({ life: 1e9, layer: 0, draw(f) { if (!battle || !unitOf()) { f.life = 0; return; } drawBack(); } });
      addFx({ life: 1e9, layer: 1, draw(f) { if (!battle || !unitOf()) { f.life = 0; return; } drawFront(); } }); } } catch (e) { console.warn('R1224', e); } return r; })(startBattle);
  applyDamage = (o => function (t, d) { const me = mine(t) && t.alive, r = o.apply(this, arguments);
    try { if (me) {
      if (!t.alive) { t._wDie = now(); if (battle) battle._wDie = now(); prep('22_fall', 400).then(() => { t._wDie = now(); if (battle) battle._wDie = now(); t._wA = { a: '22_fall', t0: now(), mode: 'end' }; }); try { playSnd('sfx_wolf_howl', .8); } catch (e) {} }
      else if (d > 0 && !t._wA) { const a = HIT[t._wf]; if (ready(a)) t._wA = { a, t0: now(), mode: 'once' }; else want(a); }
      else if (d > 0 && t._wA && t._wA.mode === 'once' && now() - t._wA.t0 > 1 && ready(HIT[t._wf])) t._wA = { a: HIT[t._wf], t0: now(), mode: 'once' }; } } catch (e) {}
    return r; })(applyDamage);
  endBattle = (o => async function () { try { const b = battle; if (b && b._wDie) { await sleep(300); const left = 1.5 - (now() - b._wDie); if (left > 0) await sleep(left * 1000); } } catch (e) {} return o.apply(this, arguments); })(endBattle);
  try { R846Memory.onBattleEnd(() => { for (const f in IM) delete IM[f]; }); } catch (e) {}
  function phase(u, n) { for (const a of SETS[u._wf] || []) if (!SETS[n].includes(a) && a !== '19_hit') drop(a); u._wf = n; want(IDLE[n]); want(HIT[n]); }
  window.WOLFART = { M, HOME, SETS, play, loop, rest, prep, want, drop, warm, phase, ready, on: u => mine(u) };
})();
