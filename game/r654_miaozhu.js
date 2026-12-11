// ================= R654 · 万妖塔五层首领「负城庙祝 → 负城山神」逐帧战斗（Codex R648 正式两批，只进测试版）=================
// 第一批：庙祝待机 48（循环）、普攻「引香」36（22 命中）、一技「碑行」48（31 命中）。
// 第二批：庙祝二技「万户归烟」36（23）、三技「封城印」36（23）、受击 12；转阶段「负城化山」48（全屏）；
//         山神待机 48（循环）、普攻「叩山」24（15）、一技「地脉翻身」32（21）、二技「千灯渡」32（21）、三技「古城压顶」32（21）、受击 12、倒下 48（停末帧）。
// 人物：Codex 2048×1280 统一画布、脚底锚点 (900,1180)、侧身朝右；每个动作按整段外框裁一次（不逐帧裁），缩 0.5 存 r654/[sh/]<动作>/001.webp…
//   参考战场 1280×720：庙祝缩 1/3、落脚 (305,463)；山神缩 5/12、落脚 (305,490)。位移已画在序列里，不再平移人物。
// 特效：r654/fx/<键>/001.jpg… 整屏 1280×720 加色，与人物第 1 帧同时起播，画在人物之上、界面之下；按人物命中帧结算一次。
//   单体 / 范围招的落点按叶孤星站位画好，打别人时整层挪到那人脚下；群体招按三人站位整体平移。
// 形态：b._mkP = ['tw_miaozhu','tw_shanshen']，按 r627 / r640 同一条血量分段（过半血换山神）；转阶段 r654/trans/ 全屏盖住战场和界面，播完从山神待机第 1 帧起。
//   庙祝形态里血不会被直接打穿（留 1 血等转阶段），保证一定见到山神。
// 24fps 逐帧硬切，不做半透明叠化；某帧没读好就停在上一帧。
(function () {
  if (typeof drawUnit !== 'function' || window.R654) return;
  const V = '?v=5', FPS = 24, ANC = [900, 1180];
  const FM = [
    { id: 'mz', dir: '', ref: [305, 463], sc: 1 / 3, h: 360, name: '负城庙祝', clips: {
      idle:   { n: 48, loop: true, crop: [468, 82, 692, 1108] },
      attack: { n: 36, hit: 22, crop: [130, 92, 1582, 1098], name: '引香', fx: 'attack', tg: '单体', m: 1 },
      skill:  { n: 48, hit: 31, crop: [124, 92, 1592, 1098], name: '碑行', fx: 'skill', tg: '单体', m: 1.5 },
      skill2: { n: 36, hit: 23, crop: [454, 82, 1048, 1108], name: '万户归烟', fx: 'skill2', tg: '单体', m: 1.6 },
      skill3: { n: 36, hit: 23, crop: [430, 70, 1100, 1120], name: '封城印', fx: 'skill3', tg: '范围', m: 1.3 },
      hit:    { n: 12, crop: [372, 92, 790, 1098] } } },
    { id: 'sh', dir: 'sh/', ref: [305, 490], sc: 5 / 12, h: 440, name: '负城山神', clips: {
      idle:   { n: 48, loop: true, crop: [256, 82, 1106, 1102] },
      attack: { n: 24, hit: 15, crop: [232, 86, 1522, 1108], name: '叩山', fx: 'sh_attack', tg: '单体', m: 1.1 },
      skill:  { n: 32, hit: 21, crop: [230, 86, 1300, 1108], name: '地脉翻身', fx: 'sh_skill', tg: '范围', m: 1.4 },
      skill2: { n: 32, hit: 21, crop: [216, 64, 1512, 1130], name: '千灯渡', fx: 'sh_skill2', tg: '群体', m: .8 },
      skill3: { n: 32, hit: 21, crop: [228, 86, 1444, 1108], name: '古城压顶', fx: 'sh_skill3', tg: '群体', m: 1 },
      hit:    { n: 12, crop: [234, 80, 1152, 1114] },
      death:  { n: 48, hold: true, crop: [262, 102, 1492, 1082] } } },
  ];
  const TR = { n: 48 };
  // 特效按整段外框裁过（黑边去掉省内存）：[x, y, w, h]，在 1280×720 参考战场里的位置
  const FXB = { attack: [207, 159, 936, 455], skill: [251, 124, 1028, 524], skill2: [332, 29, 825, 678], skill3: [331, 1, 944, 719],
    sh_attack: [336, 100, 937, 617], sh_skill: [306, 249, 967, 468], sh_skill2: [305, 24, 965, 678], sh_skill3: [412, 4, 868, 716] };
  const FEET = [[975, 615], [1115, 490], [1180, 640]];   // 游戏三人站位（叶孤星 / 云霆 / 林雪），Codex 参考图就是按这个画的
  const IMR = {};
  const img = p => { let im = IMR[p];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2500 && (im._n || 0) < 4) { IMR['_n' + p] = (im._n || 0) + 1; im = null; }
    if (!im) { im = IMR[p] = new Image(); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.decoding = 'async'; im.src = 'r654/' + p + V + (im._n ? '&r=' + im._n : ''); }
    return im.complete && im.naturalWidth ? im : null; };
  const pad = n => String(n).padStart(3, '0');
  const frP = (F, k, f) => F.dir + k + '/' + pad(f + 1) + '.webp', fxP = (k, f) => 'fx/' + k + '/' + pad(f + 1) + '.jpg', trP = f => 'trans/' + pad(f + 1) + '.jpg';
  const now = () => performance.now() / 1000;
  const isMz = u => u && u.side === 'enemy' && (u._r654 || ((u._mk === 'tw_miaozhu' || (u._mkP && u._mkP[0] === 'tw_miaozhu')) && (u.boss || u.name === '负城庙祝')));
  const segOf = u => u.hp <= 0 ? 1 : Math.min(1, Math.floor((1 - u.hp / u.maxhp) * 2));
  function want(fi, k) { const F = FM[fi], c = F.clips[k], L = []; for (let f = 0; f < c.n; f++) L.push(frP(F, k, f)); if (c.fx) for (let f = 0; f < c.n; f++) L.push(fxP(c.fx, f)); return L; }
  const readyList = L => { let ok = 0; for (const p of L) if (img(p)) ok++; return ok === L.length; };
  const readyForm = fi => { let ok = readyList(want(fi, 'idle')); if (ok) for (const k in FM[fi].clips) if (!readyList(want(fi, k))) ok = false; return ok; };
  const trL = () => { const L = []; for (let f = 0; f < TR.n; f++) L.push(trP(f)); return L; };
  // 先庙祝全套，再转阶段和山神全套
  let okA = [false, false], okT = false;
  function preload(fi) { if (!okA[0]) { if (!readyList(want(0, 'idle'))) return fi === 1 ? (okA[1] = readyForm(1)) : false; okA[0] = readyForm(0); }
    if (okA[0]) { okT = okT || readyList(trL()); if (okT && !okA[1]) okA[1] = readyForm(1); }
    return fi === 0 ? readyList(want(0, 'idle')) : okA[1] || readyList(want(1, 'idle')); }
  // 进五层就先拉帧，进战不用等
  setInterval(() => { try { if (!(okA[0] && okA[1] && okT) && window.world && /^wyt5_/.test(world.mapName || '')) preload(0); } catch (e) {} }, 1500);

  const ST = u => u._r654s || (u._r654s = { form: 0, clip: 'idle', t0: now() - Math.random() * 2, last: null, pend: 0, trans: null });
  function play(u, k) { const s = ST(u), c = FM[s.form].clips[k]; if (!c) return 0; s.clip = k; s.t0 = now() + .5 / FPS; return c.n; }
  function curFrame(u) { const s = ST(u), F = FM[s.form]; let c = F.clips[s.clip], f = Math.max(0, Math.floor((now() - s.t0) * FPS + 1e-6));
    if (f >= c.n) { if (c.loop) f %= c.n; else if (c.hold) f = c.n - 1; else { const b1 = s.form === 0 ? 1 : 0; s.clip = 'idle'; s.t0 = now() - b1 / FPS; return { k: 'idle', f: b1 }; } }   // 收势末帧 = 待机姿态：庙祝（R659 去抖版末帧≈待机第 1 帧）接待机第 2 帧，山神接第 1 帧
    return { k: s.clip, f }; }

  // ---------- 整屏加色特效 ----------
  const FXQ = [];
  function startFx(c, target) { if (!c.fx) return; let dx = 0, dy = 0;
    const hs = (typeof battle !== 'undefined' && battle && battle.heroes || []).filter(h => h && h.alive);
    if (c.tg !== '群体' && target) { dx = target.x - FEET[0][0]; dy = target.y - FEET[0][1]; }
    else if (hs.length === 3) { const H2 = hs.map(h => [h.x, h.y]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) { dx += (H2[i][0] - FEET[i][0]) / 3; dy += (H2[i][1] - FEET[i][1]) / 3; } }
    FXQ.push({ k: c.fx, n: c.n, t0: now(), dx, dy }); }
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    if ((layer || 0) === 1 && FXQ.length && typeof battle !== 'undefined' && battle) { const t = now();
      for (let i = FXQ.length - 1; i >= 0; i--) { const q = FXQ[i], f = Math.floor((t - q.t0) * FPS + 1e-6); if (f >= q.n) { FXQ.splice(i, 1); continue; }
        const im = img(fxP(q.k, f)) || q.lim; if (!im) continue; q.lim = im;
        const bx = FXB[q.k] || [0, 0, 1280, 720], kx = W / 1280, ky = H / 720;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (q.dx + bx[0]) * kx, (q.dy + bx[1]) * ky, bx[2] * kx, bx[3] * ky); ctx.restore(); } }
    return r; })(drawFx);

  // ---------- 庙祝形态不被一下打穿：留 1 血等转阶段 ----------
  applyDamage = (orig => function (t, d) { try { if (isMz(t) && t.alive && ST(t).form === 0 && t.hp - d < 1 && !(typeof battle !== 'undefined' && battle && battle._r640end)) d = Math.max(0, t.hp - 1); } catch (e) {}
    arguments[1] = d; return orig.apply(this, arguments); })(applyDamage);

  // ---------- 画首领 ----------
  try { Object.defineProperty(IMG, '__r654_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  function initUnit(u) { if (u._r654) return; u._r654 = 1; u._mkP = ['tw_miaozhu', 'tw_shanshen']; u.ai = AI; u.h = FM[0].h; if (!u._r377) u._r377 = 'shanshen'; }   // R712：脚下光圈 / 光轮用土黄琥珀（r377 里登记的 shanshen），原来没指定 → 通用的红
  drawUnit = (orig => function (u) {
    if (!isMz(u)) return orig.apply(this, arguments);
    initUnit(u); const s = ST(u), t = now();
    if (typeof battle !== 'undefined' && battle && battle._r654lay !== battle) { battle._r654lay = battle; battle._r627lay = 1; if (s.form) s.last = null; s.form = 0; s.clip = 'idle'; s.dead = 0; u.x = FM[0].ref[0]; u.y = FM[0].ref[1]; u.h = FM[0].h; }   // 首领站 Codex 参考站位（画面左中）
    const F = FM[s.form], ready = preload(s.form);
    if (u.alive) { const sg = segOf(u); if (sg > s.form && !s.trans) s.pend = sg; }
    if (!u.alive && !s.dead) { s.dead = t; if (F.clips.death) { play(u, 'death'); s.t0 = now() - 1e-4; } s.deathEnd = t + (F.clips.death ? F.clips.death.n / FPS + .6 : 1.2); }
    if (u.alive) { s.dead = 0; if (u.hurt > .6 && s.clip === 'idle' && F.clips.hit && !s.hitLock) { play(u, 'hit'); s.t0 = now() - 1e-4; s.hitLock = 1; } if (u.hurt < .2) s.hitLock = 0; }
    if (!ready && !s.last) { if (!u.alive) return; const kp = u._mkP; u._mkP = null; try { return orig.apply(this, arguments); } finally { u._mkP = kp; } }   // 帧还没到：先用原来的样子顶着
    if (u.alive) { const keep = u.key, km = u._mk, kp = u._mkP; u.key = '__r654_none'; u._mk = null; u._mkP = null; try { orig.apply(this, arguments); } finally { u.key = keep; u._mk = km; u._mkP = kp; } }   // 影子、血条、名字照旧
    const fr = curFrame(u), c = F.clips[fr.k]; s.shown = F.id + ':' + fr.k + ':' + (fr.f + 1);
    let im = img(frP(F, fr.k, fr.f)), x, y, w, h;
    if (im) { x = F.ref[0] - ANC[0] * F.sc + c.crop[0] * F.sc; y = F.ref[1] - ANC[1] * F.sc + c.crop[1] * F.sc; w = c.crop[2] * F.sc; h = c.crop[3] * F.sc; s.last = { im, x, y, w, h, fi: s.form }; }
    else if (s.last && s.last.fi === s.form) ({ im, x, y, w, h } = s.last); else return;
    const dx = u.x + (u.ox || 0) - F.ref[0], dy = u.y + (u.oy || 0) - F.ref[1];
    ctx.save(); if (!u.alive && !F.clips.death) ctx.globalAlpha *= Math.max(0, 1 - (t - s.dead) / 1.2);
    if (u.alive && u.hurt > .5) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, x + dx, y + dy, w, h); ctx.restore();
  })(drawUnit);

  // 换成山神后把庙祝的帧、庙祝特效、转阶段帧放掉（全部常驻解码后约 1.4GB，手机扛不住）；再打一场时重新拉
  function release() { for (const p in IMR) if (!/^(sh\/|fx\/sh_|_n)/.test(p)) { const im = IMR[p]; delete IMR[p]; try { im.onload = im.onerror = null; im.removeAttribute('src'); } catch (e) {} } okA[0] = false; okT = false; }
  // ---------- 转阶段：负城化山（全屏盖住战场和界面，阻塞战斗）----------
  async function runTrans(u) { const s = ST(u), b = battle, st0 = b.state; b.state = 'r654'; FXQ.length = 0;
    s.trans = { t0: now(), lim: null };
    const ov = { draw: () => drawTrans(s) }; if (S.overlay) S.overlay.push(ov);   // 走 S.overlay：画在整个战场和战斗界面（含后面模块加的血条）之上
    for (let i = 0; i < 160 && !(readyList(trL()) && readyList(want(1, 'idle'))); i++) await sleep(50);
    if (typeof playSnd === 'function') playSnd('sfx_ult', .7);
    s.trans.t0 = now(); while (now() - s.trans.t0 < TR.n / FPS) await nextFrame();
    s.form = 1; s.clip = 'idle'; s.t0 = now() - .5 / FPS; s.last = null; s.pend = 0; s.hitLock = 1;   // 播完从山神待机第 1 帧开始
    u.x = FM[1].ref[0]; u.y = FM[1].ref[1]; u.h = FM[1].h; u.name = FM[1].name; s.trans = null;
    if (S.overlay && S.overlay.indexOf(ov) >= 0) S.overlay.splice(S.overlay.indexOf(ov), 1);
    release();
    if (battle === b && b.state === 'r654') b.state = 'run';
    floatText(u.x + 60, u.y - FM[1].h - 20, FM[1].name, '#ffd59a', 56, 1.4, BRUSH); }
  function drawTrans(s) { if (!s.trans) return; const f = Math.max(0, Math.min(TR.n - 1, Math.floor((now() - s.trans.t0) * FPS + 1e-6))), im = img(trP(f)) || s.trans.lim;
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    if (im) { s.trans.lim = im; ctx.drawImage(im, 0, 0, W, H); } else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    // 下方预留字幕区（Codex：120,644 起 1040×64）：r657 的首领喊话字幕画在战场里会被这层盖住，这里照它的内容在字幕区再画一遍
    try { const U = window.R657 && R657.SUB, el = now() - (U ? U.t0 : 0);
      if (U && U.text && el < U.dur && typeof textOutline === 'function') { ctx.globalAlpha = Math.max(0, Math.min(1, el * 4, (U.dur - el) * 3)); ctx.font = `600 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        textOutline((U.who ? U.who + '：' : '') + U.text, W / 2, H * 676 / 720, '#f3e2ff', '#140620', 6); } } catch (e) {}
    ctx.restore(); }
  drawBattle = (orig => function () { const r = orig.apply(this, arguments); const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies) return r;
    const u = b.enemies.find(e => e && e._r654); if (!u) return r; const s = ST(u);
    if (s.pend > s.form && !s.trans && u.alive && b.state === 'run' && !dialog && !sysPanel) runTrans(u);
    return r; })(drawBattle);

  // 倒下动作播完（停在末帧）再收场
  endBattle = (orig => async function (win) { const b = typeof battle !== 'undefined' && battle, u = b && b.enemies && b.enemies.find(e => e && e._r654);
    if (win && u && u._r654s) { for (let i = 0; i < 400 && (!u._r654s.dead || now() < u._r654s.deathEnd); i++) await nextFrame(); }
    return orig.apply(this, arguments); })(endBattle);

  // ---------- 出招：普攻 / 三招技能轮换 ----------
  async function toSeam(u) { const s = ST(u); for (let i = 0; i < 120; i++) { const n = FM[s.form].clips.idle.n;
      if (s.clip === 'idle') { const f = Math.floor((now() - s.t0) * FPS + 1e-6) % n; if (f === n - 1) return; } else if (s.clip !== 'hit') return;   // 受击播完、待机走到第 48 帧再起手，接得上第 1 帧
      await nextFrame(); } }
  async function waitFrame(u, k, f) { const s = ST(u); for (let i = 0; i < 600; i++) { if (s.clip !== k) return; if (Math.floor((now() - s.t0) * FPS + 1e-6) >= f) return; await nextFrame(); } }
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  async function AI(e, b) {
    const s = ST(e); if (!preload(s.form) || s.trans) return false;   // 帧没读好：交回原来的出手
    const F = FM[s.form]; e.turn = (e.turn || 0) + 1;
    const SKS = ['skill', 'skill2', 'skill3'];
    let k = R654.force.length ? R654.force.shift() : (e.turn % 2 ? 'attack' : SKS[(e.turn / 2 - 1) % 3]); if (!F.clips[k] || !F.clips[k].hit) k = 'attack';
    const c = F.clips[k];
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive); if (!hs.length) return true;
    const tgt = hs.slice().sort((a, z) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(z.x - FEET[0][0], z.y - FEET[0][1]))[0];   // 特效落点画在叶孤星那里：打离那儿最近的人
    await toSeam(e); if (k !== 'attack') floatText(e.x + 60, e.y - F.h - 20, c.name, '#ffd59a', 56, 1.2, BRUSH);
    play(e, k); startFx(c, tgt); e.pose = 'cast';
    if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    await waitFrame(e, k, c.hit - 1);
    if (c.tg === '群体') { for (const P of hs) hurt(e, P, c.m); S.shake = 14; }
    else if (c.tg === '范围') { hurt(e, tgt, c.m); for (const P of hs) if (P !== tgt && Math.hypot(P.x - tgt.x, P.y - tgt.y) < 240) hurt(e, P, c.m * .5); S.shake = 12; }
    else { hurt(e, tgt, c.m); S.shake = k === 'attack' ? 8 : 11; }
    if (typeof playSnd === 'function') playSnd('sfx_boom', .6);
    await waitFrame(e, k, c.n); e.pose = null; await sleep(120); return true;
  }
  window.R654 = { force: [], FM, play, st: u => ST(u), ready: () => okA[0] && okA[1] && okT, preload };
})();
