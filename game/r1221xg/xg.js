// ================= R1221 · 小怪接入（Codex R921–R924 四批，27 套）：新画站姿 / 蓄力 / 出手 + 手绘普攻命中 + 手绘招牌技 =================
// 素材：Codex交付/R921小怪第一批_后山、R922小怪第二批_下山路、R923_小怪第三批_树林幽影林、R924_小怪第四批_苍月地下
// 打包：~/nh/xg/tools/build.py → game/r1221xg/*.webp + meta.js（window.R1221XG_META）。特效只抽帧，不重画；24fps 播放。
// 画法和万妖塔内苑梦傀一样（r474_pose.js「定稿图 + 动作图」）：
//   · 有新站姿的（C 档 17 只 + 喽啰 4 款 + 弓手）：平时一张定稿站姿轻浮；出手换蓄力 / 出手图；挨打后仰 + 白边；倒下淡出。
//   · 没有新站姿的（苍狼妖将、影纹蛛姬、荆棘妖姬、金丝蛛后、锁链怨灵、邪修、看守、符修、巡夜、邪修弟子）：平时照旧，出手那一下换成新画的蓄力 / 出手图。
// 节奏（作者 12-20：小怪招牌技「偏慢」）：招牌技起手到命中 ≤ 0.75 秒（蓄力图 0.3 秒 + 特效前段 ≤ 10 帧）；普攻起手到命中 ≈ 0.25–0.35 秒。
// 不碰：妖王（_yw）、boss、梦傀（_ny）、塔怪；角色技能不动。
(function () {
  const M = window.R1221XG_META, PO = window.R474POSE, H = window.R370_H;
  if (!M || !PO || typeof drawUnit !== 'function' || typeof enemyAct !== 'function') return;
  const DIR = 'r1221xg/', VER = '?v=1', FPS = 24;
  const LSK = 'gx_r1221xg'; let ON = true; try { ON = localStorage.getItem(LSK) !== '0'; } catch (e) {}
  const nowS = () => performance.now() / 1000;
  const clamp01 = v => Math.max(0, Math.min(1, v)), sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
  const IM = {}, ok = im => im && im.complete && im.naturalWidth;
  const pim = n => { let im = IM[n]; if (!im) { im = IM[n] = new Image(); im.src = DIR + n + VER; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } return im; };
  const files = k => { const m = M[k], L = Object.values(m.poses).map(p => p[0]).concat([m.nfx.f, m.sfx.f]); if (m.proj) L.push(m.proj.f); if (m.arrow) L.push(m.arrow.f); if (m.whip) L.push(m.whip.f); return L; };
  const load = k => files(k).forEach(pim);
  const ready = k => files(k).every(n => ok(pim(n)));

  // ---------- 每只：近战（冲上去）还是远程、出声、招牌技附带 ----------
  const MELEE = { wolf: 1, wolf2: 1, boar: 1, grunt_a: 1, grunt_b: 1, grunt_c: 1, grunt_d: 1, wolfking: 1, rhino: 1, leopard: 1, ywolf: 1, spider: 1, spiderq: 1, xbat: 1, xspider: 1, xguard1: 1, corpse: 1 };
  const SN = {   // [普攻出手声, 招牌技放出声]
    wolf: ['sfx_claw', 'sfx_ice'], monkey: ['sfx_rock', 'sfx_boom'], tree: ['sfx_vine', 'sfx_vine'], wolf2: ['sfx_claw', 'sfx_ice'], boar: ['sfx_hit_heavy', 'sfx_boom'],
    grunt_a: ['sfx_swing', 'sfx_wind'], grunt_b: ['sfx_swing', 'sfx_boom'], grunt_c: ['sfx_swing', 'sfx_sword_ring'], grunt_d: ['sfx_swing', 'sfx_sword_ring'], archer: ['sfx_wind', 'sfx_wind'],
    wolfking: ['sfx_swing', 'sfx_sword_ring'], rhino: ['sfx_hit_heavy', 'sfx_boom'], leopard: ['sfx_claw', 'sfx_boom'], ywolf: ['sfx_claw', 'sfx_beam'], spider: ['sfx_claw', 'sfx_vine'],
    treant: ['sfx_vine', 'sfx_vine'], spiderq: ['sfx_claw', 'sfx_star'], xbat: ['sfx_claw', 'sfx_wind'], xwraith: ['sfx_beam', 'sfx_beam'], xspider: ['sfx_claw', 'sfx_rock'],
    xiexiu: ['sfx_beam', 'sfx_ult'], xguard1: ['sfx_swing', 'sfx_boom'], xguard2: ['sfx_beam', 'sfx_boom'], xguard3: ['sfx_beam', 'sfx_star'], corpse: ['sfx_claw', 'sfx_beam'], ghost: ['sfx_ice', 'sfx_ice'], dizi: ['sfx_beam', 'sfx_star'] };
  const SK = {   // 招牌技：倍率、附带、招名颜色
    wolf: [1.45, 0, '#9fd8ff'], monkey: [1.4, 'stun', '#ffc06a'], tree: [1.3, 'bind', '#9fe07a'], wolf2: [1.45, 0, '#a8e0ff'], boar: [1.5, 'stun', '#ffb04a'],
    grunt_a: [1.45, 0, '#a8d8ff'], grunt_b: [1.55, 0, '#ffb04a'], grunt_c: [1.45, 0, '#7ff0c8'], grunt_d: [1.5, 0, '#ff6a5a'], archer: [1.5, 0, '#d8f07a'],
    wolfking: [1.55, 0, '#b0c8ff'], rhino: [1.5, 'stun', '#ffc06a'], leopard: [1.4, 'burn', '#ff8a3a'], ywolf: [1.45, 0, '#c09aff'], spider: [1.3, 'bind', '#c0a0ff'],
    treant: [1.35, 'bind', '#ff6a8a'], spiderq: [1.4, 'bind', '#ffe07a'], xbat: [1.45, 0, '#ff5a7a'], xwraith: [1.3, 'bind', '#7ff0a0'], xspider: [1.45, 'stun', '#d8e8ff'],
    xiexiu: [1.4, 'mp', '#d08aff'], xguard1: [1.5, 0, '#ffc860'], xguard2: [1.4, 'burn', '#ff9a4a'], xguard3: [1.35, 'mp', '#8ac8ff'], corpse: [1.35, 'bind', '#ff5a5a'], ghost: [1.4, 0, '#9ff0e0'], dizi: [1.35, 'mp', '#ff8ac8'] };
  const EFF = {
    bind: P => { P.gauge = Math.min(P.gauge, -40); floatText(P.x, P.y - P.h - 30, '缚', '#ff9aa8', 34); },
    stun: P => { P.gauge = Math.min(P.gauge, -55); floatText(P.x, P.y - P.h - 30, '震', '#e8e0c8', 34); },
    mp: P => { const d = Math.min(P.mp || 0, 20); P.mp = (P.mp || 0) - d; if (d) floatText(P.x, P.y - P.h - 30, '灵力 -' + d, '#b48cff', 32); },
    burn: P => { P._burn = Math.max(P._burn || 0, 2); floatText(P.x, P.y - P.h - 30, '灼烧', '#ff8a3a', 34); } };

  // ---------- 认怪 ----------
  const BYKEY = { m_wolf: 'wolf', m_monkey: 'monkey', m_tree: 'tree', e_wolf2: 'wolf2', e_boar: 'boar', e_archer: 'archer', e_wolfking: 'wolfking', e_rhino: 'rhino', e_leopard: 'leopard',
    e_ywolf: 'ywolf', e_spider: 'spider', e_treant: 'treant', e_spiderq: 'spiderq', e_xbat: 'xbat', e_xwraith: 'xwraith', e_xspider: 'xspider', e_xiexiu: 'xiexiu',
    e_xguard1: 'xguard1', e_xguard2: 'xguard2', e_xguard3: 'xguard3', e_corpse: 'corpse', e_corpse2: 'corpse', e_corpse3: 'corpse', e_ghost: 'ghost', e_ghost2: 'ghost', e_ghost3: 'ghost' };
  const GRUNT = { e_grunt: 'grunt_a', e_grunt_b: 'grunt_b', e_grunt_c: 'grunt_c', e_grunt_d: 'grunt_d' };
  function kindOf(u) {
    if (!ON || !u || u.side !== 'enemy') return null;
    if (u._xgk !== undefined) return u._xgk;
    let k = null;
    if (!(u._yw || u.boss || u._ny || u.portrait || (u.ai && !u._xgAI))) {   // 妖王、boss、剧情战自带打法的都不动
      const n = String(u.name || '').replace(/^\u200b/, '');
      if (u.key === 'e_grunt') k = GRUNT[u._vk] || ['grunt_a', 'grunt_b', 'grunt_c', 'grunt_d'][Math.floor(Math.random() * 4)];
      else if (BYKEY[u.key]) k = BYKEY[u.key];
      else if (/^邪修弟子/.test(n)) k = 'dizi';
      else if (n === '尸傀') k = 'corpse'; else if (n === '阴魂') k = 'ghost';
    }
    if (k && !M[k]) k = null;
    u._xgk = k; if (k) load(k); return k; }
  const full = k => !!M[k].still;   // 有新站姿：整只换；没有：平时照旧，出手换新图

  // ---------- 图 ----------
  const SRC = {};
  function srcOf(k) { return SRC[k] || (SRC[k] = key => { const p = M[k].poses[key] || M[k].poses.charge; return { im: pim(p[0]), fr: [0, 0, 0, p[1], p[2], p[3], p[4]], sc: M[k].sc }; }); }
  const has = (k, p) => !!M[k].poses[p];
  const J = u => u._xgj || (u._xgj = {});
  const acting = u => { const a = u._ps && u._ps.act; return !!(a && nowS() < a.te); };

  const NKEY = 'xg1221_body'; let CUR = null;
  function drawBody(u, now) { PO.draw(u, now, srcOf(u._xgk), u.x + (u.ox || 0), u.y + (u.oy || 0), { float: M[u._xgk].b === 4 && /xbat|ghost|xwraith/.test(u._xgk) ? 4 : 1.6 }); }
  function viaOrig(orig, self, args, u, k, h) {   // 影子、血条、名字照旧，本体换成新画
    const k0 = u.key, vk0 = u._vk, hu = u.hurt, h0 = u.h, n0 = u.name, had = Object.prototype.hasOwnProperty.call(u, '_vk');
    u.key = NKEY; u._vk = '__xg_none'; u.hurt = 0; if (h) u.h = h; if (typeof n0 === 'string' && /^(尸傀|阴魂|邪修弟子)/.test(n0)) u.name = '\u200b' + n0;   // r625 按名字认怪，避开
    CUR = { u, done: false };
    try { orig.apply(self, args); }
    finally { const c = CUR; CUR = null; u.key = k0; if (had) u._vk = vk0; else delete u._vk; u.hurt = hu; u.h = h0; u.name = n0; if (!c || !c.done) { try { drawBody(u, nowS()); } catch (e) {} } } }
  // 近战冲上去：整只（连影子、血条）用引擎自己的 u.ox 往前挪，命中后退回原位
  function dashOff(u, now) { const D = J(u).dash; if (!D) return; let v = 0;
    if (now >= D.d) { u.ox = 0; J(u).dash = null; return; }
    if (now < D.a) v = 0; else if (now < D.b) v = D.L * sm((now - D.a) / (D.b - D.a)); else if (now < D.c) v = D.L; else v = D.L * (1 - sm((now - D.c) / (D.d - D.c)));
    u.ox = v; }
  drawUnit = (orig => function (u) {
    const k = kindOf(u); if (!k || !ready(k)) return orig.apply(this, arguments);
    const now = nowS(), j = J(u), m = M[k]; dashOff(u, now);
    if (!full(k)) {   // 没有新站姿：只在出手的那一下换新图
      if (!u.alive || !acting(u)) return orig.apply(this, arguments);
      PO.pick(u, now, 'charge'); return viaOrig(orig, this, arguments, u, k, null); }
    if (!j.fix) { j.fix = 1; const left = Math.max(...Object.values(m.poses).map(p => -p[3])) * m.sc; if (u.x - left < 8) u.x = Math.round(left + 8); }   // 宽的别出画
    if (!u.alive) {   // 倒下：定稿图往下沉一点淡出（0.7 秒），影子跟着淡
      if (!j.dead) j.dead = now; const t = now - j.dead; if (t > .7) return;
      ctx.save(); ctx.globalAlpha *= 1 - sm(t / .7); const C = srcOf(k)('still'); if (ok(C.im)) { const fr = C.fr; ctx.drawImage(C.im, 0, 0, fr[3], fr[4], u.x + (u.ox || 0) + fr[5] * C.sc, u.y + (u.oy || 0) + fr[6] * C.sc + t * 18, fr[3] * C.sc, fr[4] * C.sc); } ctx.restore(); return; }
    j.dead = 0;
    if (u.hurt > .6 && now - (j.lastHurt || 0) > .3) { j.lastHurt = now; PO.hit(u, now); }
    PO.pick(u, now, 'still');
    return viaOrig(orig, this, arguments, u, k, m.bodyH + 6); })(drawUnit);
  drawSprite = (orig => function (key) { if (key === NKEY) { if (CUR && !CUR.done) { CUR.done = true; try { drawBody(CUR.u, nowS()); } catch (e) {} } return; } return orig.apply(this, arguments); })(drawSprite);

  // 行动条小头像（有新站姿的换成新画的头）
  if (typeof drawBattleHud === 'function') drawBattleHud = (orig => function () {
    const b = typeof battle !== 'undefined' && battle, sw = [];
    try { if (b && typeof IMG === 'object') for (const u of b.units || []) { const k = kindOf(u); if (k && full(k)) { const im = pim(M[k].icon); if (!ok(im)) continue; const key = 'xg1221_icon_' + k; if (IMG[key] !== im) IMG[key] = im; sw.push([u, u.key]); u.key = key; } } } catch (e) {}
    try { return orig.apply(this, arguments); } finally { for (const [u, k0] of sw) u.key = k0; } })(drawBattleHud);

  // ---------- 特效（Codex 手绘逐帧，黑底加色）----------
  // 命中点 = 特效峰值帧的亮度重心，对到被打那个人的胸口；size = 画出来的边长
  function runFx(X, t0, P, size, al = 1) {
    const im = pim(X.f), dur = X.n / FPS;
    return addFx({ life: dur + Math.max(0, t0 - nowS()) + .3, layer: 1, draw() {
      const t = nowS() - t0; if (t < 0 || t >= dur || !ok(im)) return; const i = Math.min(X.n - 1, Math.floor(t * FPS));
      const cx = P.x + (P.ox || 0), cy = P.y + (P.oy || 0) - (P.h || 240) * .5, x = cx - X.c[0] * size, y = cy - X.c[1] * size;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= al * Math.min(1, (dur - t) / .12 + .15);
      ctx.drawImage(im, (i % X.cols) * X.sz, Math.floor(i / X.cols) * X.sz, X.sz, X.sz, x, y, size, size); ctx.restore(); } }); }
  const handOf = (e, k) => { const m = M[k]; return [e.x + (e.ox || 0) + m.hand[0] * m.s, e.y + (e.oy || 0) + m.hand[1] * m.s]; };
  const chest = P => [P.x + (P.ox || 0), P.y + (P.oy || 0) - (P.h || 240) * .52];
  // 山魈翻岩（手绘透明帧）：从手里抛物线飞过去
  function rockFly(e, k, P, t0, d) { const R = M[k].proj, im = pim(R.f), [hx, hy] = handOf(e, k), [tx, ty] = chest(P), z = 120;
    addFx({ life: d + Math.max(0, t0 - nowS()) + .1, layer: 1, draw() { const t = nowS() - t0; if (t < 0 || t > d || !ok(im)) return; const q = t / d, x = hx + (tx - hx) * q, y = hy + (ty - hy) * q - Math.sin(q * Math.PI) * 110, i = Math.floor(t * FPS) % R.n;
      ctx.drawImage(im, i * R.sz, 0, R.sz, R.sz, x - z / 2, y - z / 2, z, z); } }); }
  // 弓手：手绘箭矢直飞
  function arrowFly(e, k, P, t0, d) { const A = M[k].arrow, im = pim(A.f), [hx, hy] = handOf(e, k), [tx, ty] = chest(P), an = Math.atan2(ty - hy, tx - hx);
    addFx({ life: d + Math.max(0, t0 - nowS()) + .1, layer: 1, draw() { const t = nowS() - t0; if (t < 0 || t > d || !ok(im)) return; const q = t / d;
      ctx.save(); ctx.translate(hx + (tx - hx) * q, hy + (ty - hy) * q); ctx.rotate(an); ctx.drawImage(im, -A.w * .9, -A.h * .45, A.w * .9, A.h * .9); ctx.restore(); } }); }
  // 荆棘妖姬：手绘藤鞭从手里伸到目标
  function whip(e, k, P, t0, d) { const W0 = M[k].whip, im = pim(W0.f), [hx, hy] = handOf(e, k), [tx, ty] = chest(P), L = Math.hypot(tx - hx, ty - hy) * 1.05, an = Math.atan2(ty - hy, tx - hx), h = L * W0.fh / W0.fw;
    addFx({ life: d + Math.max(0, t0 - nowS()) + .1, layer: 1, draw() { const t = nowS() - t0; if (t < 0 || t > d || !ok(im)) return; const i = Math.min(W0.n - 1, Math.floor(t / d * W0.n));
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(hx, hy); ctx.rotate(an); ctx.drawImage(im, (i % W0.cols) * W0.fw, Math.floor(i / W0.cols) * W0.fh, W0.fw, W0.fh, 0, -h / 2, L, h); ctx.restore(); } }); }

  // ---------- 出招 ----------
  const snd = n => { try { if (n && typeof playSnd === 'function') playSnd(n); } catch (e) {} };
  const heroes = b => (H && H.heroes ? H.heroes(b) : (b.heroes || [b.P]).filter(u => u.alive));
  const guard = P => (H && H.guard ? H.guard(P) : 1);
  function hitOne(e, P, mult) { let { d, crit } = dmgCalc(e, P, mult, .08); d = Math.round(d * guard(P));
    const b = battle, q0 = b && b.quietCrit; if (b) b.quietCrit = 1; try { applyDamage(P, d, crit); } finally { if (b) b.quietCrit = q0; } snd('sfx_hit'); return d; }
  const waitUntil = async t => { const w = t - nowS(); if (w > 0) await sleep(w * 1000); };
  const lungeL = (e, P) => Math.max(20, (P.x + (P.ox || 0)) - (e.x + (e.ox || 0)) - 175);
  function plan(e, k, steps, ts, te, L) { PO.act(e, { t0: nowS(), ts, te, L: 14, S: .05, steps }); }
  const dash = (e, a, b, c, d, L) => { J(e).dash = { a, b, c, d, L }; };
  async function normal(e, b) {
    const hs = heroes(b); if (!hs.length) return true; const P = hs[Math.floor(Math.random() * hs.length)], k = e._xgk, m = M[k], X = m.nfx, t0 = nowS();
    const mel = MELEE[k], ranged = !mel, fly = k === 'monkey' ? .26 : k === 'archer' ? .16 : k === 'treant' ? .2 : 0;
    const tStrike = t0 + (mel ? .13 : .1), hitT = mel ? tStrike + .1 : tStrike + Math.max(.12, fly), te = hitT + (mel ? .32 : .22);
    const wind = has(k, 'wind') ? 'wind' : 'charge';
    const steps = [[t0, wind, .06], [tStrike - .03, 'strike', .05]]; if (has(k, 'rec')) steps.push([hitT + .12, 'rec', .1]);
    plan(e, k, steps, tStrike, te); if (mel) dash(e, tStrike - .03, hitT - .01, hitT + .08, te - .02, lungeL(e, P)); snd(SN[k][0]);
    if (k === 'monkey') rockFly(e, k, P, tStrike, fly); else if (k === 'archer') arrowFly(e, k, P, tStrike, fly); else if (k === 'treant') whip(e, k, P, tStrike - .05, fly + .15);
    runFx(X, hitT - X.hit / FPS, P, (P.h || 240) * 1.15, .82);
    await waitUntil(hitT); if (P.alive) hitOne(e, P, 1);
    await waitUntil(te); return true; }
  async function skill(e, b) {
    const hs = heroes(b); if (!hs.length) return true; const P = hs[Math.floor(Math.random() * hs.length)], k = e._xgk, m = M[k], X = m.sfx, S0 = SK[k], t0 = nowS();
    const mel = MELEE[k], fxT = t0 + .3, hitT = fxT + X.hit / FPS, ts = Math.max(t0 + .24, hitT - .1), te = Math.max(hitT + .3, fxT + X.n / FPS - .1);
    const steps = [[t0, 'charge', .06]]; if (has(k, 'wind') && ts - .12 > t0 + .16) steps.push([ts - .12, 'wind', .06]); steps.push([ts - .03, 'strike', .05]); if (has(k, 'rec')) steps.push([hitT + .2, 'rec', .12]);
    plan(e, k, steps, ts, te); if (mel) dash(e, hitT - .15, hitT - .02, hitT + .12, te, lungeL(e, P) * .85);
    try { if (H && H.big) H.big(m.sig, S0[2], 60); else floatText(W / 2, 300, m.sig, S0[2], 60, 1.5); } catch (er) {}
    snd('sfx_charge'); setTimeout(() => snd(SN[k][1]), 300);
    if (k === 'monkey') rockFly(e, k, P, ts, Math.max(.12, hitT - ts - .05));
    runFx(X, fxT, P, (P.h || 240) * 1.7);
    await waitUntil(hitT); if (P.alive) { const d = hitOne(e, P, S0[0]); if (S0[1] && P.alive && d > 0) try { EFF[S0[1]](P); } catch (er) {} }
    await waitUntil(te); return true; }
  const TRACE = [];
  async function ai(e, b) {
    const k = kindOf(e); if (!k || !ready(k) || !e.alive) return false;
    if (e._xgN == null) e._xgN = -Math.floor(Math.random() * 2);   // 几只同场时招牌技错开一手
    e._xgN++; const sk = e._xgN > 0 && e._xgN % 3 === 0; TRACE.push(k + ':' + (sk ? 'skill' : 'normal')); if (TRACE.length > 60) TRACE.shift();
    return sk ? skill(e, b) : normal(e, b); }
  enemyAct = (orig => async function (e) {
    const k = kindOf(e); if (!k) return orig.apply(this, arguments);
    try { if (!e._xgAI) { e._xgAI = 1; const a0 = e.ai; e.ai = async function (en, b) { const r = await ai(en, b); if (r) return r; return a0 ? a0.apply(this, arguments) : false; }; } } catch (er) {}
    const had = Object.prototype.hasOwnProperty.call(e, '_vk'), vk = e._vk, at = e.atkType, rd = ready(k);
    if (rd) { e._vk = '__xg_none'; e.atkType = 'xg'; }   // 别让老序列帧那层先空等「出手蓄力」，也别让老的「射箭 / 冲撞」那层抢先出手
    try { return await orig.apply(this, arguments); } finally { if (rd) { if (had) e._vk = vk; else delete e._vk; e.atkType = at; } } })(enemyAct);
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) {
    try { for (const e of (cfg && cfg.enemies) || []) { if (e) { e._xgk = undefined; } } } catch (er) {}
    const r = orig.apply(this, arguments);
    try { for (const e of (cfg && cfg.enemies) || []) { e._xgk = undefined; const k = kindOf(e); if (k) load(k); } } catch (er) {}
    return r; })(startBattle);
  if (typeof window.VS_BATTLE_READY === 'function') window.VS_BATTLE_READY = (o => function (b) { const r = o.apply(this, arguments);
    try { const ks = ((b && b.enemies) || []).map(kindOf).filter(Boolean); if (ks.length) return r && ks.every(ready); } catch (e) {} return r; })(window.VS_BATTLE_READY);

  // 图鉴等处用的静态图：有新站姿的换成新站姿
  const STILL_KEYS = { m_wolf: 'wolf', m_monkey: 'monkey', m_tree: 'tree', e_wolf2: 'wolf2', e_boar: 'boar', e_grunt: 'grunt_a', e_archer: 'archer', e_rhino: 'rhino', e_leopard: 'leopard', e_ywolf: 'ywolf', e_xbat: 'xbat', e_xspider: 'xspider', e_corpse: 'corpse', e_ghost: 'ghost' };
  try { if (ON && typeof IMG === 'object') for (const [key, k] of Object.entries(STILL_KEYS)) { const im = new Image(); im.onload = () => { try { Object.defineProperty(IMG, key, { get() { return im; }, set() {}, configurable: true, enumerable: true }); } catch (e) {} }; im.src = DIR + M[k].poses.still[0] + VER; } } catch (e) {}

  async function demo(e, w = 'normal') { const b = battle; if (!b || !kindOf(e)) return false; return w === 'skill' ? skill(e, b) : normal(e, b); }
  window.R1221XG = { M, kindOf, ready, load, demo, skill, normal, TRACE, on: () => ON, set: v => { ON = !!v; try { localStorage.setItem(LSK, ON ? '1' : '0'); } catch (e) {} } };
})();
