// ================= R651 · 万妖塔六层首领「殷无赦」五形态逐帧战斗（Codex R639 正式交付，只进测试版）=================
// 血量五段：临朝·托玺 → 拔剑·御剑 → 九首冥蛇 → 九首冥龙·狂暴 → 不散朝·帝君真身。
// 人物：Codex 1524 画布大图按 0.5 存（显示约 0.288，手机 2 倍屏也不糊），r651/pN/<动作>/001.webp…，脚点对齐参考战场 (326,504)。
// 招式：人物与整屏加色特效（r651/fx/<形态>_<动作>/001.jpg…）同帧起播，按人物命中帧结算一次。
// 转阶段：r651/trans/tN/ 全屏 24fps 序列，形态切换时阻塞战斗播完再继续；没到货的先闪光 + 形态名顶着。
// 没到货的形态：用该形态主姿静图（r651/pN/pose.webp）+ 呼吸顶着。所有素材清单在 r651/index.json（tools 生成）。
(function () {
  if (typeof drawUnit !== 'function' || window.R651) return;
  const V = '?v=5', REF = [326, 504], FPS = 24; let IX = null;
  fetch('r651/index.json' + V).then(r => r.json()).then(j => { IX = j; }).catch(() => {});
  const IMR = {};
  const img = p => { let im = IMR[p];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2500 && (im._n || 0) < 5) { IMR['_n' + p] = (im._n || 0) + 1; im = null; }
    if (!im) { im = IMR[p] = new Image(); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.decoding = 'async'; im.src = 'r651/' + p + V + (im._n ? '&r=' + im._n : ''); }
    return im.complete && im.naturalWidth ? im : null; };
  const pad = n => String(n).padStart(3, '0');
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const now = () => performance.now() / 1000;
  const form = i => IX && IX.forms[Math.max(0, Math.min(4, i))];
  const clipOf = (F, k) => F && F.anim && F.anim.clips[k];
  const frPath = (F, k, f) => F.id + '/' + k + '/' + pad(f + 1) + '.webp';
  const fxPath = (k, f) => 'fx/' + k + '/' + pad(f + 1) + '.' + ((IX && IX.fx[k] && IX.fx[k].ext) || 'jpg');
  const segOf = u => u.hp <= 0 ? 4 : Math.min(4, Math.floor((1 - u.hp / u.maxhp) * 5));

  // ---------- 预载：当前形态全部帧 + 招式特效；空了再拉下一形态和下一段转阶段 ----------
  function want(fi) { const F = form(fi); if (!F) return [];
    const L = []; if (F.anim) for (const k in F.anim.clips) { const c = F.anim.clips[k]; for (let f = 0; f < c.n; f++) L.push(frPath(F, k, f)); const fk = F.id + '_' + k, X = IX.fx[fk]; if (X) for (let f = 0; f < X.n; f++) L.push(fxPath(fk, f)); }
    if (F.pose) L.push(F.id + '/pose.webp'); return L; }
  function wantTrans(fi) { const T = IX && IX.trans['t' + (fi + 1)]; if (!T) return []; const L = []; for (let f = 0; f < T.n; f++) L.push('trans/t' + (fi + 1) + '/' + pad(f + 1) + '.' + (T.ext || 'jpg')); return L; }
  function release(fi) { const F = form(fi); if (!F) return; for (const k in IMR) { const p = k.replace(/^_n/, ''); if (p.startsWith(F.id + '/') || p.startsWith('fx/' + F.id + '_') || p.startsWith('trans/t' + (fi + 1) + '/')) { const im = IMR[k]; if (im && im.src) im.src = ''; delete IMR[k]; } } }   // 上一形态的帧换完就放掉，手机内存吃不消五形态全留着
  function readyList(L) { let ok = 0; for (const p of L) if (img(p)) ok++; return ok === L.length; }
  function preload(fi) { if (!IX) return false; const a = readyList(want(fi)); if (a) { readyList(wantTrans(fi)); if (fi < 4) readyList(want(fi + 1)); } return a; }

  // ---------- 每个首领的状态 ----------
  const ST = u => u._r651 || (u._r651 = { form: 0, clip: 'idle', t0: now() - Math.random(), pend: 0, trans: null, last: null });
  function play(u, clip) { const s = ST(u), F = form(s.form); if (!clipOf(F, clip)) return 0; s.clip = clip; s.t0 = now() + .5 / FPS; return clipOf(F, clip).n; }   // 本帧已画完待机，下一帧正好是招式第 1 帧
  function curFrame(u) { const s = ST(u), F = form(s.form), c = clipOf(F, s.clip); if (!c) return { c: null, f: 0 };
    let f = Math.max(0, Math.floor((now() - s.t0) * FPS + 1e-6));
    if (f >= c.n) { if (c.loop) f %= c.n; else if (s.clip === 'death') f = c.n - 1; else { const ci = clipOf(F, 'idle'), b = (c.back || 0) % ci.n; s.clip = 'idle'; s.t0 = now() - b / FPS; return { c: ci, k: 'idle', f: b }; } }   // 招式末帧 = 待机某帧（Codex 写明），下一帧从它后面一帧续播，不跳
    return { c, k: s.clip, f }; }

  // ---------- 招式特效（整屏加色，画在全部人物之上、界面之下）----------
  const FXQ = [];
  // Codex 整屏特效按参考站位画好落点；参考站位就是游戏三人站位（叶孤星 975,615 / 云霆 1115,490 / 林雪 1180,640），站位变了才整层平移
  const FEET = [[975, 615], [1115, 490], [1180, 640]];
  function startFx(key, u, target) { const X = IX && IX.fx[key]; if (!X) return; let dx = 0, dy = 0; if (target === 'self') { FXQ.push({ key, t0: now(), dx: u.x - REF[0], dy: u.y - REF[1] }); return; }
    const hs = ((battle && battle.heroes) || []).filter(h => h.alive);
    if (target && X.pts && X.pts.length === 1) { dx = target.x - FEET[0][0]; dy = target.y - FEET[0][1]; }   // 单体：参考落点画在叶孤星脚下，换人就整层挪到目标脚下
    else if (hs.length === 3) { const H2 = hs.map(h => [h.x, h.y]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) { dx += (H2[i][0] - FEET[i][0]) / 3; dy += (H2[i][1] - FEET[i][1]) / 3; } }
    FXQ.push({ key, t0: now(), dx, dy }); }
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    if ((layer || 0) === 1 && FXQ.length && typeof battle !== 'undefined' && battle) { const t = now();
      for (let i = FXQ.length - 1; i >= 0; i--) { const q = FXQ[i], X = IX.fx[q.key], f = Math.floor((t - q.t0) * FPS + 1e-6); if (f >= X.n) { FXQ.splice(i, 1); continue; }
        const im = img(fxPath(q.key, f)) || q.lim; if (!im) continue; q.lim = im;
        ctx.save(); if (X.blend !== 'normal') ctx.globalCompositeOperation = 'lighter'; const k = W / 1280; if (X.crop) ctx.drawImage(im, (X.crop[0] + q.dx) * k, (X.crop[1] + q.dy) * k, X.crop[2] * k, X.crop[3] * k); else ctx.drawImage(im, q.dx * k, q.dy * k, W, H); ctx.restore(); } }
    return r; })(drawFx);

  // ---------- 画首领 ----------
  try { Object.defineProperty(IMG, '__r651_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  function initUnit(u) { if (u._yws) return; u._yws = 1; u._mkP = ['yws1', 'yws2', 'yws3', 'yws4', 'yws5']; u._r377 = 'yws'; u.ai = u.ai || AI; u.h = 380; }
  drawUnit = (orig => function (u) {
    if (!isYws(u) || !IX) return orig.apply(this, arguments);
    initUnit(u); const s = ST(u);
    if (typeof battle !== 'undefined' && battle && battle._r651lay !== battle) { battle._r651lay = battle; battle._r627lay = 1; u.x = REF[0]; u.y = REF[1]; s.form = segOf(u); s.clip = 'idle'; }   // 首领站画面中后方偏左（Codex 参考站位）
    preload(s.form);
    if (u.alive) { const seg = segOf(u); if (seg > s.form && !s.trans) s.pend = seg; }
    const F = form(s.form), dx = u.x + (u.ox || 0) - REF[0], dy = u.y + (u.oy || 0) - REF[1], t = now();
    // 死亡：有 death 动作就播，没有就当前姿势淡出
    if (!u.alive && !s.dead) { s.dead = t; if (clipOf(F, 'death')) { play(u, 'death'); s.t0 = now() - 1e-4; } s.deathEnd = t + (clipOf(F, 'death') ? clipOf(F, 'death').n / FPS + .5 : 1.4); }
    if (u.alive) { s.dead = 0; if (u.hurt > .6 && s.clip === 'idle' && clipOf(F, 'hit') && !s.hitLock) { play(u, 'hit'); s.t0 = now() - 1e-4; s.hitLock = 1; }   /* 受击在画这一帧时起播：这一帧就画受击第 1 帧，不重复 */ if (u.hurt < .2) s.hitLock = 0; }
    if (u.alive) { const keep = u.key; u.key = '__r651_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }   // 影子、血条、名字照旧
    const TR = s.trans && s.trans.T && s.trans.T.mode === 'actor' ? s.trans : null;
    if (TR) { const T = TR.T, f = Math.max(0, Math.min(T.n - 1, Math.floor((t - TR.t0) * FPS + 1e-6))), tim = img('trans/' + TR.k + '/' + pad(f + 1) + '.webp') || TR.lim;   // 变身演出顶替本体（同一位置、同一大小，首尾帧对齐前后形态待机）
      if (tim) { TR.lim = tim; const q = T.n > 1 ? f / (T.n - 1) : 1, A = T.a, B = T.b, k = A[0] + (B[0] - A[0]) * q, ox = A[1] + (B[1] - A[1]) * q, oy = A[2] + (B[2] - A[2]) * q, c = T.crop;
        ctx.save(); ctx.drawImage(tim, u.x + (u.ox || 0) + ox + (c[0] - T.anchor[0]) * k, u.y + (u.oy || 0) + oy + (c[1] - T.anchor[1]) * k, c[2] * k, c[3] * k); ctx.restore(); }
      return; }
    let im = null, x, y, w, h, sy = 1;
    if (F.anim) { const fr = curFrame(u); s.shown = fr.k + ':' + (fr.f + 1); if (fr.c) { im = img(frPath(F, fr.k, fr.f)); const P = F.place, S = F.anim.scale, c = fr.c.crop;
        if (!im && s.last && s.last.F === F) ({ im, x, y, w, h } = s.last); else if (im) { x = P.x0 + c[0] / S * P.s; y = P.y0 + c[1] / S * P.s; w = c[2] / S * P.s; h = c[3] / S * P.s; } } }
    if (!im && F.pose) { im = img(F.id + '/pose.webp'); const p = F.pose; x = p.x; y = p.y; w = p.w; h = p.h; sy = 1 + Math.sin(t * 2.1) * .011; }   // 静图顶着：轻呼吸
    if (!im) { if (u.alive) { const keep = u._mkP; u._mkP = ['yinwushe_f1', 'yinwushe_f2', 'yinwushe_f3']; try { return orig.apply(this, arguments); } finally { u._mkP = keep; } } return; }
    if (F.anim && im) s.last = { F, im, x, y, w, h };
    ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, Math.min(1, (s.deathEnd - t) / .6));
    if (u.hurt > .5) ctx.filter = 'brightness(1.6)';
    const bot = y + h; ctx.drawImage(im, x + dx, bot + dy - h * sy, w, h * sy); ctx.restore();
  })(drawUnit);

  // ---------- 出招：普攻 / 技能轮换，人物 + 特效同帧起播，命中帧结算 ----------
  const SK = { attack: 1.0 };
  // 出手第 1 帧 ≈ 待机第 1 帧：等待机循环走到接缝附近（第 47、48、1、2 帧）再起手，免得从待机中段硬切过去一跳
  async function toSeam(u, k) { const s = ST(u), F = form(s.form), c = clipOf(F, 'idle'), a = clipOf(F, k); if (!c || !a) return; const want = ((a.from || 0) - 1 + c.n) % c.n;   // 待机走到出手首帧的前一帧再起手
    for (let i = 0; i < 80; i++) { if (s.clip !== 'idle') return; const f = Math.floor((now() - s.t0) * FPS + 1e-6) % c.n; if (f === want) return; await nextFrame(); } }
  async function waitFrame(u, k, f) { const s = ST(u); for (let i = 0; i < 600; i++) { if (s.clip !== k) return; if (Math.floor((now() - s.t0) * FPS + 1e-6) >= f) return; await nextFrame(); } }
  function hurt(e, P, mult) { if (!P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  async function AI(e, b) {
    // 首领的重要台词（转阶段、P5 现身）还没念完：先别出招，最多等 11 秒（r657 的喊话队列）
    for (let i = 0; i < 220 && window.R657 && R657.holding && R657.holding(); i++) await sleep(50);
    const s = ST(e), F = form(s.form);
    if (!F || !F.anim) {   // 没到货的形态（静图顶着）：原地出招，不冲过去
      e.turn = (e.turn || 0) + 1; const fk = R651.force && R651.force.length ? R651.force.shift() : null; if (fk ? fk !== 'attack' : e.turn % 2 === 0) return enemyAoE(e, '幽冥朝令', 'fx3_burst_violet', .7, '#c79bff');
      const P = b.P && b.P.alive ? b.P : (b.heroes || [b.P]).find(u => u.alive); if (!P) return true; await sleep(350);
      if (typeof fx === 'function') fx('fx3_burst_violet', { x: P.x, y: P.y - P.h * .5, scale: .9, alpha: 1.3 }); hurt(e, P, 1); S.shake = 9; await sleep(600); return true; }
    const ks = Object.keys(F.anim.clips).filter(k => F.anim.clips[k].hit), sk = ks.filter(k => k !== 'attack');
    e.turn = (e.turn || 0) + 1;
    let k = (R651.force && R651.force.length) ? R651.force.shift() : (e.turn % 2 && ks.includes('attack')) || !sk.length ? 'attack' : sk[Math.floor(e.turn / 2) % sk.length];
    if (!F.anim.clips[k]) k = ks[0]; const c = F.anim.clips[k]; if (!c) return false;
    const all = /全/.test(c.target || '') , hs = (b.heroes || [b.P]).filter(u => u.alive), tgt = all ? null : hs.slice().sort((a, c) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(c.x - FEET[0][0], c.y - FEET[0][1]))[0];   // 单体招的整屏特效从首领手里飞向参考站位（叶孤星），所以打离那里最近的人，特效不用挪
    await toSeam(e, k); if (k !== 'attack') floatText(e.x + 40, e.y - 345, c.name || k, '#d9b8ff', 56, 1.2, BRUSH);
    play(e, k); startFx(F.id + '_' + k, e, /自/.test(c.target || '') ? 'self' : tgt); e.pose = 'cast';
    if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    const self = /自/.test(c.target || ''), hits = c.hits && c.hits.length > 1 ? c.hits : [c.hit];
    for (let hi = 0; hi < hits.length; hi++) { await waitFrame(e, k, hits[hi] - 1); if (ST(e).clip !== k) break;   // 多段命中（寒月七剑七剑）按帧号分摊伤害
      if (self) { const hp = Math.round(e.maxhp * .03); e.hp = Math.min(e.maxhp, e.hp + hp); floatText(e.x, e.y - 300, '+' + hp, '#9dffb0', 40); S.shake = 6; }
      else if (all) { for (const P of hs) hurt(e, P, .72 / hits.length); S.shake = hi ? 6 : 14; } else { hurt(e, tgt, (k === 'attack' ? 1 : 1.5) / hits.length); S.shake = 9; }
      if (typeof playSnd === 'function' && (!hi || hi === hits.length - 1)) playSnd('sfx_boom', .6); }
    await waitFrame(e, k, c.n); e.pose = null; await sleep(120); return true;
  }

  // ---------- 转阶段（阻塞战斗）----------
  async function runTrans(u) { const s = ST(u), b = battle, fi = s.form, T = IX.trans['t' + (fi + 1)], st0 = b.state; b.state = 'yws'; s.trans = { t0: now(), T, k: 't' + (fi + 1), fi };
    FXQ.length = 0;
    if (T) { for (let i = 0; i < 120 && !readyList(wantTrans(fi)); i++) await sleep(50); s.trans.t0 = now(); const dur = T.n / FPS; let swapped = false;
      while (now() - s.trans.t0 < dur) { if (!swapped && now() - s.trans.t0 > dur * (T.swap || .5)) { swapped = true; s.form = fi + 1; s.clip = 'idle'; s.t0 = now(); } await nextFrame(); }
      s.form = fi + 1; if (T.mode === 'actor') { s.clip = 'idle'; s.t0 = now(); s.trans = { t0: s.trans.t0, T: null, k: s.trans.k, fi, hold: now(), line: T.line || IX.lines[s.trans.k], tl: dur }; const h0 = now(); while (now() - h0 < 1.3) await nextFrame(); } }
    else { const t0 = now(); s.trans.t0 = t0; while (now() - t0 < 1.5) { if (now() - t0 > .7 && s.form === fi) { s.form = fi + 1; s.clip = 'idle'; s.t0 = now(); S.shake = 14; } await nextFrame(); } }
    if (!(s.trans && s.trans.hold)) { s.clip = 'idle'; s.t0 = now(); } s.trans = null; s.pend = segOf(u) > s.form ? segOf(u) : 0;
    release(fi); const F = form(s.form); floatText(u.x + 40, u.y - 360, F.name, '#e6c2ff', 46, 1.4, BRUSH);
    if (battle === b && b.state === 'yws') b.state = st0 === 'yws' ? 'run' : 'run'; }
  drawBattle = (orig => function () { const r = orig.apply(this, arguments); const b = typeof battle !== 'undefined' && battle; if (!b || !IX) return r;
    const u = b.enemies.find(isYws); if (!u) return r; const s = ST(u);
    if (s.pend > s.form && !s.trans && u.alive && b.state === 'run' && !dialog && !sysPanel) { runTrans(u); }
    if (s.trans) drawTrans(s); else if (!u.alive && s.dead && now() < s.deathEnd && IX.lines.death && s.form === 4) sub(IX.lines.death, Math.min(1, (now() - s.dead) * 2));
    return r; })(drawBattle);
  function sub(text, a) { text = String(text).replace(/（[^）]*）/g, ''); ctx.save(); ctx.globalAlpha = a; ctx.font = `600 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(text, W / 2, window.R657_SUBY ? R657_SUBY() : H - 112, '#f3e2ff', '#140620', 6); ctx.restore(); }
  function drawTrans(s) { const tr = s.trans, t = now() - tr.t0, T = tr.T, line = (T && T.line) || IX.lines[tr.k];
    if (tr.hold) { if (tr.line) sub(tr.line, Math.max(0, Math.min(1, (tr.hold + 1.3 - now()) * 3))); return; }   // 变身演完，台词再留一会儿
    if (T && T.mode === 'actor') { if (line) sub(line, Math.max(0, Math.min(1, t * 4))); return; }
    if (T) { const f = Math.min(T.n - 1, Math.floor(t * FPS + 1e-6)), im = img('trans/' + tr.k + '/' + pad(f + 1) + '.' + (T.ext || 'jpg')) || tr.lim; if (im) { tr.lim = im; ctx.save(); if (T.blend === 'add') ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, 0, 0, W, H); ctx.restore(); }
      if (line) sub(line, Math.max(0, Math.min(1, (t - T.n / FPS * .25) * 3, (T.n / FPS - t) * 3))); return; }
    const k = Math.min(1, t / 1.5), a = Math.sin(k * Math.PI);   // 占位：幽紫闪光 + 形态名
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(150,80,255,${a * .55})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    if (line) sub(line, a); }

  // 死亡动作播完再收场
  endBattle = (orig => async function (win) { const b = typeof battle !== 'undefined' && battle; const u = b && b.enemies && b.enemies.find(isYws);
    if (win && u && u._r651) { for (let i = 0; i < 400 && (!u._r651.dead || now() < u._r651.deathEnd); i++) await nextFrame(); }
    return orig.apply(this, arguments); })(endBattle);

  window.R651 = { force: [], play, ix: () => IX, st: u => ST(u), ready: () => { const b = typeof battle !== 'undefined' && battle, u = b && b.enemies.find(isYws); return !!IX && (!u || readyList(want(ST(u).form))); },
    readyForm: i => !!IX && readyList(want(i)) && (i < 1 || readyList(wantTrans(i - 1))),
    readyAll: () => { if (!IX) return false; let ok = true; for (let i = 0; i < 5; i++) { if (!readyList(want(i))) ok = false; if (!readyList(wantTrans(i))) ok = false; } return ok; } };
})();
