// ================= R654 · 万妖塔五层首领「负城庙祝」逐帧战斗（Codex R648 正式第一批，只进测试版）=================
// 第一批到货：待机 48 帧（循环）、普攻「引香」36 帧（第 22 帧命中）、一技能「碑行」48 帧（第 31 帧命中），各配一段整屏加色特效。
// 人物：Codex 2048×1280 统一画布、脚底锚点 (900,1180)、侧身朝右；每个动作按整段的外框裁一次（不逐帧裁），再缩到 0.5 存 r654/<动作>/001.webp…
//   参考战场 1280×720 里脚点落在 (305,463)，整张画布缩到 1/3（待机约叶孤星 1.5 倍高）。出手跨步已画在序列里，不再平移人物。
// 特效：r654/fx/<动作>/001.jpg… 整屏 1280×720 加色，与人物第 1 帧同时起播，画在全部人物之上、界面之下；按人物命中帧结算一次。
//   单体招的落点按叶孤星站位画好（引香 → 胸口 982,448；碑行 → 脚下 977,610），打别人时整层挪到那人脚下。
// 24fps 逐帧硬切，不做半透明叠化；某帧没读好就停在上一帧。还没交的（后续动作、山神、转阶段）不接，首领其余照旧。
(function () {
  if (typeof drawUnit !== 'function' || window.R654) return;
  const V = '?v=1', FPS = 24, REF = [305, 463], ANC = [900, 1180], SC = 1 / 3, STORE = .5;
  const CLIPS = {
    idle:   { n: 48, loop: true, crop: [448, 84, 710, 1114], name: '待机' },
    attack: { n: 36, hit: 22, crop: [38, 94, 1670, 1100], name: '引香', fx: 'attack', pt: [982, 448] },
    skill:  { n: 48, hit: 31, crop: [54, 96, 1660, 1092], name: '碑行', fx: 'skill', pt: [977, 610] },
  };
  const FEET = [[975, 615], [1115, 490], [1180, 640]];   // 游戏三人站位（叶孤星 / 云霆 / 林雪），Codex 参考图就是按这个画的
  const IMR = {};
  const img = p => { let im = IMR[p];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2500 && (im._n || 0) < 4) { IMR['_n' + p] = (im._n || 0) + 1; im = null; }
    if (!im) { im = IMR[p] = new Image(); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.decoding = 'async'; im.src = 'r654/' + p + V + (im._n ? '&r=' + im._n : ''); }
    return im.complete && im.naturalWidth ? im : null; };
  const pad = n => String(n).padStart(3, '0');
  const frP = (k, f) => k + '/' + pad(f + 1) + '.webp', fxP = (k, f) => 'fx/' + k + '/' + pad(f + 1) + '.jpg';
  const now = () => performance.now() / 1000;
  const isMz = u => u && u.side === 'enemy' && (u._r654 || u._mk === 'tw_miaozhu' && (u.boss || u.name === '负城庙祝'));
  function want(k) { const c = CLIPS[k], L = []; for (let f = 0; f < c.n; f++) L.push(frP(k, f)); if (c.fx) for (let f = 0; f < c.n; f++) L.push(fxP(c.fx, f)); return L; }
  const readyList = L => { let ok = 0; for (const p of L) if (img(p)) ok++; return ok === L.length; };
  let allOk = false; function preload() { if (allOk) return true; const a = readyList(want('idle')); if (a) allOk = readyList(want('attack')) & readyList(want('skill')); return a; }
  // 进五层就先把待机帧拉下来，进战不用等
  setInterval(() => { try { if (!allOk && window.world && /^wyt5_/.test(world.mapName || '')) preload(); } catch (e) {} }, 1500);

  const ST = u => u._r654s || (u._r654s = { clip: 'idle', t0: now() - Math.random() * 2, last: null });
  function play(u, k) { const s = ST(u); s.clip = k; s.t0 = now() + .5 / FPS; return CLIPS[k].n; }
  function curFrame(u) { const s = ST(u); let c = CLIPS[s.clip], f = Math.max(0, Math.floor((now() - s.t0) * FPS + 1e-6));
    if (f >= c.n) { if (c.loop) f %= c.n; else { s.clip = 'idle'; s.t0 = now(); return { k: 'idle', f: 0 }; } }   // 收势末帧 = 待机姿态，接待机第 1 帧
    return { k: s.clip, f }; }

  // ---------- 整屏加色特效 ----------
  const FXQ = [];
  function startFx(k, target) { const c = CLIPS[k]; if (!c.fx) return; let dx = 0, dy = 0; if (target) { dx = target.x - FEET[0][0]; dy = target.y - FEET[0][1]; } FXQ.push({ k: c.fx, n: c.n, t0: now(), dx, dy }); }
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    if ((layer || 0) === 1 && FXQ.length && typeof battle !== 'undefined' && battle) { const t = now();
      for (let i = FXQ.length - 1; i >= 0; i--) { const q = FXQ[i], f = Math.floor((t - q.t0) * FPS + 1e-6); if (f >= q.n) { FXQ.splice(i, 1); continue; }
        const im = img(fxP(q.k, f)) || q.lim; if (!im) continue; q.lim = im;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, q.dx, q.dy, W, H); ctx.restore(); } }
    return r; })(drawFx);

  // ---------- 画首领 ----------
  try { Object.defineProperty(IMG, '__r654_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  function initUnit(u) { if (u._r654) return; u._r654 = 1; u.ai = AI; u.h = 360; }
  drawUnit = (orig => function (u) {
    if (!isMz(u)) return orig.apply(this, arguments);
    initUnit(u); const s = ST(u), t = now();
    if (typeof battle !== 'undefined' && battle && battle._r654lay !== battle) { battle._r654lay = battle; battle._r627lay = 1; u.x = REF[0]; u.y = REF[1]; s.clip = 'idle'; }   // 首领站 Codex 参考站位（画面左中）
    const ready = preload();
    if (!u.alive && !s.dead) s.dead = t; if (u.alive) s.dead = 0;
    if (!ready && !s.last) return orig.apply(this, arguments);   // 帧还没到：先用原来的样子顶着
    if (u.alive) { const keep = u.key, km = u._mk; u.key = '__r654_none'; u._mk = null; try { orig.apply(this, arguments); } finally { u.key = keep; u._mk = km; } }   // 影子、血条、名字照旧
    const fr = curFrame(u), c = CLIPS[fr.k]; s.shown = fr.k + ':' + (fr.f + 1);
    let im = img(frP(fr.k, fr.f)), x, y, w, h;
    if (im) { x = REF[0] - ANC[0] * SC + c.crop[0] * SC; y = REF[1] - ANC[1] * SC + c.crop[1] * SC; w = c.crop[2] * SC; h = c.crop[3] * SC; s.last = { im, x, y, w, h }; }
    else if (s.last) ({ im, x, y, w, h } = s.last); else return;
    const dx = u.x + (u.ox || 0) - REF[0], dy = u.y + (u.oy || 0) - REF[1];
    ctx.save(); if (!u.alive) ctx.globalAlpha *= Math.max(0, 1 - (t - s.dead) / 1.2);
    if (u.hurt > .5) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, x + dx, y + dy, w, h); ctx.restore();
  })(drawUnit);

  // ---------- 出招：普攻引香 / 一技能碑行轮换 ----------
  async function toSeam(u) { const s = ST(u); for (let i = 0; i < 80; i++) { if (s.clip !== 'idle') return; const f = Math.floor((now() - s.t0) * FPS + 1e-6) % CLIPS.idle.n; if (f === CLIPS.idle.n - 1) return; await nextFrame(); } }   // 待机走到第 48 帧再起手，接得上第 1 帧
  async function waitFrame(u, k, f) { const s = ST(u); for (let i = 0; i < 600; i++) { if (s.clip !== k) return; if (Math.floor((now() - s.t0) * FPS + 1e-6) >= f) return; await nextFrame(); } }
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  async function AI(e, b) {
    if (!preload()) return false;   // 帧没读好：交回原来的出手
    e.turn = (e.turn || 0) + 1;
    const k = (R654.force.length ? R654.force.shift() : (e.turn % 3 === 0 ? 'skill' : 'attack')), c = CLIPS[k];
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive); if (!hs.length) return true;
    const tgt = hs.slice().sort((a, z) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(z.x - FEET[0][0], z.y - FEET[0][1]))[0];   // 特效落点画在叶孤星那里：打离那儿最近的人
    await toSeam(e); if (k !== 'attack') floatText(e.x + 60, e.y - 380, c.name, '#ffd59a', 56, 1.2, BRUSH);
    play(e, k); startFx(k, tgt); e.pose = 'cast';
    if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    await waitFrame(e, k, c.hit - 1);
    hurt(e, tgt, k === 'attack' ? 1 : 1.5); S.shake = k === 'attack' ? 8 : 12;
    if (typeof playSnd === 'function') playSnd('sfx_boom', .6);
    await waitFrame(e, k, c.n); e.pose = null; await sleep(120); return true;
  }
  window.R654 = { force: [], CLIPS, play, st: u => ST(u), ready: () => allOk || (preload(), allOk) };
})();
