// ================= R693 · 殷无赦 P4 换 Codex「三头冥龙」（R687C v8，作者已认可；只进测试版）=================
// 素材：Codex交付/R687C_P4三头冥龙/v8 → r693/（Mac 上按全动作外接框裁掉透明余量、缩到游戏像素 1.25 倍存 webp q80；光效 webp、冥魂珠原样）
//   h3 = 三首（焰 / 魂（冠，居中最高）/ 霜），h6 = 六首（上排同三首，下排三颗幼首：焰幼 / 魂幼 / 霜幼）。
//   每套 7 段：idle 48 / attack 撕咬三连 60 / shot 追加火弹 24 / breath 吐息 72 / call 万戈齐发 60 / stomp 铁蹄踏朝 60 / hit 受击 24，24fps，招式首尾 = 待机 000。
//   本体按 Codex 1280×720 固定战位画（origin / drawSize 换算到裁框后的 r693/p4.json sets.*.origin / size）；冥魂珠 48 帧按 core 居中 150×150 加色叠，跨动作保持相位。
//   招式光效：每帧 [裁框, 场景亮度]：先把整场乘亮度（压黑），再按裁框 lighter 加同帧 webp；空框跳过。
//   命中：按 Codex 时序 hitFrames / 每人 events（本地帧号从 0 起），命中当帧结算 + 短顿帧（本体与光效一起定住）+ 震屏 + 我方被击退。
// 接法（不改 r651 本体）：
//   ① r651/index.json 的 forms[3] 改成新动作表（r684 出招规则、r657 配音 / 音效照常按动作名认）；r651 取 p4 帧一律指到 1 像素空图（r651 自己那套只当计时器）。
//   ② 首领本体在 P4 由这里画（r651 / r666b 照常跑但画成全透明）；P3→P4 变身最后一段、P4→P5 变身开头一段与新龙交叉淡入淡出（R667 变身素材画的是旧九首龙）。
//   ③ P4 出手由这里接管（包在 r651 AI 外面）：撕咬三连 = 普攻（单体三段）；吐息 = 原「冥焰齐喷」（全队），之后每颗活着的焰首追加一发火弹（单体，原「焰首多打一段」）；
//      铁蹄踏朝 / 万戈齐发 = 全队；霜首冻结 / 迟滞、魂首回血照旧走 r666b。
//   ④ 龙头机制（r666b）：开局三首；断颈没封住 → 原头长回 + 同属性幼首一颗，上限 6；有幼首就换六首本体（交叉淡入）。
// 关掉：载入前设 window.R693_OFF = true（回到旧九首龙）。
(function () {
  if (window.R693 || window.R693_OFF || typeof drawUnit !== 'function' || !window.R651) return;
  const V = '?v=1', FPS = 24, FOOT = [360, 565], FEET = [[975, 615], [1115, 490], [1180, 640]], PERSON = { 叶孤星: 0, 云霆: 1, 林雪: 2 };
  const SLOTK = ['yan', 'hun', 'shuang'], YOUNG = { yan: 3, hun: 4, shuang: 5 };
  const NAME = { attack: '撕咬三连', breath: '冥焰吐息', shot: '追加火弹', call: '万戈齐发', stomp: '铁蹄踏朝' };
  // 冲击：每段命中的顿帧秒数 / 震屏 / 击退像素（作者要有打击感）
  const IMPACT = { attack: [[.07, 9, 18], [.07, 10, 20], [.13, 15, 34]], shot: [[.08, 10, 22]], breath: [[.1, 15, 28], [.05, 8, 22], [.05, 8, 22]], call: [[.1, 14, 26], [.06, 10, 24], [.06, 10, 24]], stomp: [[.12, 18, 32], [.06, 11, 26], [.06, 11, 26]] };
  const MULT = { attack: 1 / 3 * 1.05, shot: .3, breath: .72, call: .72, stomp: .72 };
  let J = null, patched = false;
  fetch('r693/p4.json' + V).then(r => r.json()).then(j => { J = j; }).catch(() => {});
  const on = () => !!(J && patched && !window.R693_OFF);
  const now = () => performance.now() / 1000, p3 = n => String(n).padStart(3, '0'), clamp = v => Math.max(0, Math.min(1, v));
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const formOf = e => { try { return R651.st(e).form; } catch (er) { return -1; } };
  const IM = {};
  const img = (p, mk = true) => { let im = IM[p]; if (!im && mk) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r693/' + p + V; } return im && im.complete && im.naturalWidth ? im : null; };
  const drop = pre => { for (const p in IM) if (p.startsWith(pre)) { IM[p].src = ''; delete IM[p]; } };
  const clipJ = (set, k) => J && J.sets[set] && J.sets[set].clips[k];
  function want(set, k) { const c = clipJ(set, k); if (!c) return []; const L = []; for (let f = 0; f < c.n; f++) L.push(set + '/' + k + '/' + p3(f) + '.webp'); if (c.L) c.L.forEach((q, f) => { if (q[0]) L.push(set + '/' + k + '/L/' + p3(f) + '.webp'); }); return L; }
  const ready = L => { let ok = true; for (const p of L) if (!img(p)) ok = false; return ok; };
  function wantBase() { const L = []; for (const s of ['h3', 'h6']) L.push(...want(s, 'idle'), ...want(s, 'hit')); for (let f = 0; f < 48; f++) L.push('orb/' + p3(f) + '.jpg'); return L; }

  // ---------- ① 改 r651 的 P4 动作表 + 帧路径改指空图 ----------
  function patchIX() { if (patched || !J) return; const IX = R651.ix && R651.ix(); if (!IX || !IX.forms || !IX.forms[3] || !IX.forms[3].anim) return;
    const F = IX.forms[3], ci = F.anim.clips.idle.crop, mk = (n, o) => Object.assign({ n, crop: ci, from: 0, back: 0 }, o);
    F.name = '三头冥龙·狂暴'; F._r693 = 1;
    // 顺序有意：r657 认不出的招名按「非普攻里的第几个」配音（铁蹄 skill / 万戈 skill2 / 吐息 skill3 = 原冥焰齐喷）；shot 无 hit → 不进随机出招
    F.anim.clips = { idle: mk(48, { loop: true, name: '待机' }), attack: mk(60, { hit: 13, hits: [13, 19, 25], name: NAME.attack, target: '单体' }), stomp: mk(60, { hit: 13, name: NAME.stomp, target: '全队' }),
      call: mk(60, { hit: 13, name: NAME.call, target: '全队' }), breath: mk(72, { hit: 13, name: NAME.breath, target: '全队' }), shot: mk(24, { name: NAME.shot, target: '单体' }), hit: mk(24, { name: '受击' }) };
    delete F.pose; for (const k of Object.keys(IX.fx || {})) if (/^p4_/.test(k)) delete IX.fx[k];
    for (const k of ['t3', 't4']) if (IX.trans && IX.trans[k]) IX.trans[k].burst = 0;   // R694：r651 自己第 80 帧那下淡闪光不要了，光爆由这里按 TB 帧打
    patched = true;
    try { if (window.R666B && R666B.C) R666B.C.HEAD_MAX = 6; } catch (er) {} }
  const SRC0 = window.R691 && R691.src;
  const mySrc = p => (on() && /^(p4|trans\/t3|trans\/t4)\//.test(p)) ? 'r693/b.webp?' : (SRC0 ? SRC0(p) : null);   // R694：旧九首龙的变身帧（t3 / t4）也指空图，一帧都不拉
  if (window.R691) R691.src = mySrc; else window.R691 = { src: mySrc, patch: x => x, lag: () => 0 };
  function dropOldAura() { try { const R = R651.r663(); if (R.SH && R.SH.p4) delete R.SH.p4; if (R.AU && R.AU.p4) delete R.AU.p4; } catch (er) {} }   // 旧九首龙的光轮 / 脚下阵 / 环身冥焰不画
  { const iv = setInterval(() => { try { patchIX(); if (patched) dropOldAura(); } catch (er) {} }, 100); setTimeout(() => clearInterval(iv), 120000); }

  // ---------- 状态 ----------
  const ST = e => e._r693 || (e._r693 = { act: null, idleT0: now(), set: 'h3', setFrom: null, setT: 0, lastClip: 'idle', form: -1 });
  const M4 = () => { const b = B(); return b && b._r666 && b._r666.p4 || null; };
  const wantSet = () => { const P4 = M4(); return P4 && P4.heads.some(h => h._r666h.slot >= 3) ? 'h6' : 'h3'; };
  const curF = A => A.frz && now() < A.frz.until ? A.frz.f : Math.floor((now() - A.t0 - A.hs) * FPS + 1e-6);
  function frameOf(e) { const P = ST(e), s = R651.st(e), t = now();
    if (P.act) { const A = P.act, c = clipJ(A.set, A.k); let f = curF(A); if (f < 0) f = 0;
      if (f < c.n) return { set: A.set, k: A.k, f };
      P.act = null; P.idleT0 = A.t0 + A.hs + c.n / FPS; }
    if (s.clip === 'hit') { const f = Math.floor((t - s.t0) * FPS + 1e-6); P.lastClip = 'hit'; if (f < 24) return { set: P.set, k: 'hit', f: Math.max(0, f) }; }
    if (P.lastClip === 'hit' && s.clip !== 'hit') { P.lastClip = s.clip; P.idleT0 = t; }
    return { set: P.set, k: 'idle', f: ((Math.floor((t - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48 }; }
  const offs = e => [e.x + (e.ox || 0) - FOOT[0], e.y + (e.oy || 0) - FOOT[1]];

  // ---------- ② 画本体 ----------
  function drawSet(e, set, k, f, a) { const S = J.sets[set], P = ST(e), [dx, dy] = offs(e); let im = img(set + '/' + k + '/' + p3(f) + '.webp');
    if (!im) im = (P.last && P.last.set === set && P.last.im) || img(set + '/idle/000.webp'); else if (a >= .999) P.last = { set, im };
    if (!im || a <= .003) return;
    ctx.save(); ctx.globalAlpha *= a; if (e.hurt > .5) ctx.filter = 'brightness(1.6)'; ctx.drawImage(im, S.origin[0] + dx, S.origin[1] + dy, S.size[0], S.size[1]); ctx.restore();
    const c = clipJ(set, k), core = c && c.core[Math.min(f, c.n - 1)], orb = img('orb/' + p3(Math.floor(now() * FPS) % 48) + '.jpg');   // 冥魂珠：跨动作同相位
    if (core && orb) { ctx.save(); ctx.globalAlpha *= a * 1; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(orb, core[0] + dx - 75, core[1] + dy - 75, 150, 150);
      if (P.orbBoost && now() < P.orbBoost) { ctx.globalAlpha *= clamp((P.orbBoost - now()) / .8) * .8; ctx.drawImage(orb, core[0] + dx - 110, core[1] + dy - 110, 220, 220); } ctx.restore(); } }
  function drawBody(e, a, forceSet) { const P = ST(e), t = now(); const fr = frameOf(e); if (forceSet && fr.k === 'idle') fr.set = forceSet;
    const [dx, dy] = offs(e); ctx.save(); ctx.globalAlpha *= a * .38; ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.ellipse(338 + dx, 557 + dy, 230, 26, 0, 0, 7); ctx.fill(); ctx.restore();
    const q = P.setFrom && !forceSet ? clamp((t - P.setT) / .45) : 1;
    if (q < 1 && fr.k === 'idle') { drawSet(e, P.setFrom, 'idle', fr.f, a * (1 - q)); drawSet(e, fr.set, 'idle', fr.f, a * q); } else { if (q >= 1) P.setFrom = null; drawSet(e, fr.set, fr.k, fr.f, a); } }

  // ---------- R694 变身光爆（作者 12-11：变身时还先播旧九首龙、再换新龙 → 旧图一帧都不许出现；Codex 新变身动画到之前先用光爆顶）----------
  //   P3→P4：冥蛇待机 → 第 TB[2]-CH 帧起冥魂紫珠在身上聚能 → 第 TB[2] 帧白金光爆（整屏白闪顶满 + 震屏 + fx3 紫 / 金爆 + 日轮光 + 粒子），白屏那一帧直接换成三头冥龙待机；
  //   P4→P5：三头冥龙待机 → 同样聚能 → 光爆 → 帝君真身待机。不做半透明交叉淡。台词 / 配音 / 换曲（r657 变身一开始就换、满音量）都不动，时长照 r651 的 100 帧 + 1.3 秒。
  const TB = { 2: 60, 3: 56 }, CH = 22;
  const bodyC = u => { const [dx, dy] = offs(u), S3 = J && J.sets.h3; return S3 ? [S3.origin[0] + S3.size[0] / 2 + dx, S3.origin[1] + S3.size[1] * .48 + dy] : [u.x + (u.ox || 0), u.y + (u.oy || 0) - 240]; };
  function charge(u, lead) { const [x, y] = bodyC(u), life = Math.max(.2, lead / FPS) + .12; if (typeof fx !== 'function') return;
    fx('fx3_orb_violet', { x, y, loop: true, life, scale: k => .9 + 2.4 * k * k, alpha: k => .35 + 1.1 * k, fadeIn: .15 });
    fx('fx3_orb_gold', { x, y, loop: true, life, scale: k => .5 + 1.6 * k * k, alpha: k => .2 + .9 * k, fadeIn: .25 }); }
  function burst(u, fi) { const [x, y] = bodyC(u);
    S.flash = 1.15; S.flashColor = fi === 2 ? '#fff6e6' : '#f6efff'; S.shake = Math.max(S.shake || 0, 26);
    if (typeof fx === 'function') { fx('fx3_burst_violet', { x, y, scale: 3.6, alpha: 1.5 }); fx('fx3_burst_gold', { x, y, scale: 2.7, alpha: 1.3, speed: .8 }); fx('fx3_sun_gold', { x, y, scale: 1.5, alpha: k => 1.2 * (1 - k), once: true });
      setTimeout(() => { try { fx('fx3_burst_violet', { x, y, scale: 5, alpha: .9, speed: .7 }); } catch (e) {} }, 120); }
    if (typeof particleBurst === 'function') { particleBurst(x, y, 70, ['#ffffff', '#f0dcff', '#ffe08a', '#a06aff'], 700, 1.1, 8); particleBurst(x, y, 40, ['#d9b8ff', '#fff4c0'], 380, 1.4, 6); }
    if (typeof playSnd === 'function') playSnd('sfx_boom', .7); }

  // 我方被击退：画的时候临时加横向偏移（不动 u.ox 本身）
  const knockOff = u => { const k = u._k693; if (!k) return 0; const a = now() - k.t0; if (a > .45) { u._k693 = null; return 0; } return k.amp * (a < .05 ? a / .05 : Math.pow(1 - (a - .05) / .4, 2)); };
  drawUnit = (orig => function (u) {
    if (u && u.side === 'hero' && u._k693) { const o = knockOff(u); if (o) { const ox = u.ox || 0; u.ox = ox + o; try { return orig.apply(this, arguments); } finally { u.ox = ox; } } }
    if (!u || !isYws(u) || !on()) return orig.apply(this, arguments);
    const s = R651.st(u), P = ST(u), tr = s.trans; let r;
    try {
      if (tr && tr.T && tr.T.mode === 'actor' && (tr.fi === 2 || tr.fi === 3)) {   // R694 变身：旧九首龙素材一帧不画——前形态本体 → 光爆（白屏顶满那一帧换身）→ 后形态本体
        const f = tr.pre ? 0 : (now() - tr.t0) * FPS, isP3 = tr.fi === 2, FB = TB[tr.fi];
        if (!tr.pre && P.c694 !== tr.t0 && f >= FB - CH) { P.c694 = tr.t0; charge(u, FB - f); }
        if (!tr.pre && P.b694 !== tr.t0 && f >= FB && (isP3 || R651.readyForm(4))) { P.b694 = tr.t0; burst(u, tr.fi); if (isP3) { P.trIn = 1; P.idleT0 = now(); P.set = 'h3'; P.setFrom = null; P.act = null; } }
        const after = P.b694 === tr.t0;
        if (isP3 && after) { ctx.save(); ctx.globalAlpha = 0; try { r = orig.apply(this, arguments); } finally { ctx.restore(); } drawBody(u, 1, 'h3'); return r; }   // 新龙（影子 / 名牌照旧由原链画，本体透明）
        if (!isP3 && !after) { ctx.save(); ctx.globalAlpha = 0; try { r = orig.apply(this, arguments); } finally { ctx.restore(); } drawBody(u, 1); return r; }   // 光爆前：还是三头冥龙
        // 其余：让 r651 按普通待机画（P3 冥蛇 / P5 帝君真身）——临时摘掉变身素材（tr.T），P5 那段临时把形态当 4
        const T0 = tr.T, f0 = s.form; tr.T = null; if (!isP3) s.form = 4;
        try { r = orig.apply(this, arguments); } finally { tr.T = T0; s.form = f0; } return r; }
      if (tr && !tr.T && tr.hold && tr.fi === 3 && P.b694 !== tr.t0) { P.b694 = tr.t0; burst(u, 3); }   // 保险：P5 帧一直没读好、变身演完才换身 → 换身这一下也打光爆
      if (s.form === 3 && u.alive && !(tr && tr.T)) { P.trIn = 0; ctx.save(); ctx.globalAlpha = 0; try { r = orig.apply(this, arguments); } finally { ctx.restore(); } drawBody(u, 1); return r; }
      return (r = orig.apply(this, arguments));
    } finally { wrapAI(u); } })(drawUnit);

  // ---------- 每帧：换套、龙头位置、预载 ----------
  function headPos(slot, e) { e = e || (M4() && B()._r666.e); if (!e || !J) return null; const P = ST(e), fr = frameOf(e), set = fr.set, c = clipJ(set, fr.k), m = c && c.mouth[Math.min(fr.f, c.n - 1)];
    const q = m && m[slot] || (clipJ('h6', 'idle').mouth[0][slot]); if (!q) return null; const [dx, dy] = offs(e); return { x: Math.round(q[0] - 30 + dx), y: Math.round(q[1] + 2 + dy) }; }
  function tick() { const b = B(), M = b && b._r666, e = M && M.e; if (!e || !on()) return; const P = ST(e), f = formOf(e), s = R651.st(e);
    if (f !== 3) { if (P.form === 3) { P.act = null; drop('h3/attack'); drop('h6/attack'); } P.form = f; if (f === 2 && (s.trans || e.hp < e.maxhp * .45)) ready(wantBase()); if (f !== 2 || !s.trans) P.set = 'h3'; return; }
    if (P.form !== 3) { P.form = 3; if (!P.trIn) { P.idleT0 = now(); P.set = 'h3'; } }
    ready(wantBase()); ready(want(P.set, 'attack'));   /* 普攻最常出，常驻 */ if (P.hp0 != null && e.hp > P.hp0 + 1) P.orbBoost = now() + 1.2; P.hp0 = e.hp;   // 魂首回血：冥魂珠亮一下
    const w = wantSet(); if (w !== P.set && !P.act) { P.setFrom = P.set; P.set = w; P.setT = now(); }
    const P4 = M4(); if (P4) for (const h of P4.heads) { const p = headPos(h._r666h.slot, e); if (p) { h.x = p.x; h.y = p.y + 30; } } }
  updateBattle = (orig => function () { const r = orig.apply(this, arguments); try { patchIX(); tick(); } catch (er) { console.warn('R693 tick', er); } return r; })(updateBattle);

  // ---------- ④ 龙头标记（r666b drawHead 转到这里）：成头本体已画在龙身上，只画选中圈；断颈画暗红伤口光 + 倒数圈；封颈画封印 ----------
  function drawHead(u) { const H = u._r666h, b = B(), t = now(), p = headPos(H.slot); if (!p) return; const x = p.x, y = p.y, sel = b && (b.pickSel === u || (b._r666 && b._r666.p4 && b._r666.p4.sel === u));
    if (H.kind === 'neck') { const r = 26 * (1 + Math.sin(t * 5 + H.slot) * .12); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 2, x, y, r * 1.8); g.addColorStop(0, 'rgba(255,70,50,.85)'); g.addColorStop(.45, 'rgba(160,20,30,.45)'); g.addColorStop(1, 'rgba(80,0,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255,150,130,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, H.t) / 2); ctx.stroke(); ctx.font = `20px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('断', x, y, '#ffd0c0', '#3a0008', 4); ctx.restore(); }
    if (sel) { ctx.save(); ctx.strokeStyle = `rgba(255,242,192,${.7 + .3 * Math.sin(t * 7)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke(); ctx.restore(); }
    if (H.ah > 0) { ctx.save(); ctx.font = `16px ${BRUSH}`; ctx.textAlign = 'center'; textOutline('疗', x + 26, y - 24, '#d8ccff', '#1a0a2a', 3); ctx.restore(); } }
  function drawSealed() { const P4 = M4(); if (!P4 || !P4.sealed) return; const t = now();
    for (const k in P4.sealed) { const i = +k; if (P4.heads.some(h => h._r666h.slot === i)) continue; const p = headPos(i); if (!p) continue; const z = P4.sealed[k], ice = z.why === 'shui', col = ice ? '#9fe6ff' : z.why === 'ah' ? '#d8ccff' : '#ffb070';
      ctx.save(); ctx.globalAlpha = .8 + .2 * Math.sin(t * 2 + i); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 30); g.addColorStop(0, col + 'cc'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.font = `18px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('封', p.x, p.y, '#fff6e0', '#2a0a00', 4); ctx.restore(); } }

  // ---------- 招式光效（人物之上）：乘场景亮度 → lighter 叠同帧 ----------
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    try { if ((layer || 0) === 1 && on()) { const b = B(), M = b && b._r666, e = M && M.e; if (e && formOf(e) === 3 && b.state !== 'end') { drawSealed(); const A = ST(e).act; if (A) drawLight(A); } } } catch (er) { console.warn('R693 fx', er); }
    return r; })(drawFx);
  function drawLight(A) { const c = clipJ(A.set, A.k); if (!c || !c.L) return; const f = Math.max(0, curF(A)); if (f >= c.n) return; const q = c.L[f]; if (!q) return;
    if (q[1] < .999) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,' + (1 - q[1]).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (!q[0]) return; const im = img(A.set + '/' + A.k + '/L/' + p3(f) + '.webp') || (A.lastL && A.lastL.f === f - 1 ? A.lastL.im : null); if (!im) return; A.lastL = { im, f };
    const sh = f >= A.shiftFrom ? 1 : 0, x0 = q[0][0] + A.dx * sh + A.ox, y0 = q[0][1] + A.dy * sh + A.oy;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, x0, y0, q[0][2] - q[0][0], q[0][3] - q[0][1]); ctx.restore(); }

  // ---------- ③ 出手 ----------
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  const slotOfHero = P => { let bi = -1, bd = 95; FEET.forEach((f, i) => { const d = Math.hypot(f[0] - P.x, f[1] - P.y); if (d < bd) { bd = d; bi = i; } }); return bi; };
  const PNAME = ['叶孤星', '云霆', '林雪'];
  async function waitF(e, A, f) { for (let i = 0; i < 2400; i++) { if (ST(e).act !== A || B() !== A.b) return false; if (curF(A) >= f) return true; await nextFrame(); } return false; }
  async function cast(e, b, k, tgt0) { const P = ST(e), set = P.set, c = clipJ(set, k); if (!c) return false;
    const L = want(set, k); for (let i = 0; i < 240 && !ready(L); i++) await nextFrame();   // 帧拉完再起手（最多约 4 秒）
    { const t = now(), f = ((Math.floor((t - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48; if (!P.act && R651.st(e).clip !== 'hit' && f >= 32) for (let i = 0; i < 20; i++) { const g = ((Math.floor((now() - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48; if (g === 47 || g < f) break; await nextFrame(); } }   // 待机快走完就等接缝（招式首帧 = 待机 000）
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive); if (!hs.length) return false;
    const single = k === 'attack' || k === 'shot'; let tgt = null, dx = 0, dy = 0;
    if (single) { tgt = tgt0 && tgt0.alive ? tgt0 : hs.slice().sort((a, z) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(z.x - FEET[0][0], z.y - FEET[0][1]))[0]; dx = tgt.x - FEET[0][0]; dy = tgt.y - FEET[0][1]; if (Math.hypot(dx, dy) < 30) dx = dy = 0; }
    const [ox, oy] = offs(e);
    const A = { k, set, b, t0: now() + .5 / FPS, hs: 0, frz: null, dx, dy, ox, oy, shiftFrom: k === 'attack' ? 16 : 12 }; P.act = A;
    try { R651.play(e, k); } catch (er) {}   // r651 计时 → r657 配音 / 出招音效 / 命中音效、r666b 认招
    e.pose = 'cast'; if (k !== 'attack') floatText(e.x + 40, e.y - 345, NAME[k], '#d9b8ff', k === 'shot' ? 44 : 56, 1.2, BRUSH);
    if (typeof playSnd === 'function') playSnd(single ? 'sfx_charge' : 'sfx_ult', .6);
    // 命中表：单体按 hitFrames；全队按每人 events（我方站位 → 叶孤星 / 云霆 / 林雪；第四人跟第一下）
    const G = new Map(); const put = (fr, u) => { if (!G.has(fr)) G.set(fr, []); G.get(fr).push(u); };
    if (single) c.hits.forEach(fr => put(fr, tgt)); else for (const u of hs) { const si = slotOfHero(u), fr = si >= 0 && c.ev[PNAME[si]] != null ? c.ev[PNAME[si]] : c.hits[0]; put(fr, u); }
    const frames = [...G.keys()].sort((a, z) => a - z), IMP = IMPACT[k] || IMPACT.call;
    for (let i = 0; i < frames.length; i++) { const fr = frames[i]; if (!(await waitF(e, A, fr))) break;
      const [stop, shake, kb] = IMP[Math.min(i, IMP.length - 1)];
      for (const u of G.get(fr)) { if (!u.alive) continue; hurt(e, u, MULT[k] || .72); u._k693 = { t0: now(), amp: kb }; }
      A.frz = { until: now() + stop, f: fr }; A.hs += stop; S.shake = Math.max(S.shake || 0, shake);
      if (i === 0 && (k === 'stomp' || (k === 'attack' && false))) { S.flash = .18; S.flashColor = '#ffe2c0'; }
      if (typeof playSnd === 'function' && (i > 0 || single) && (single || i === frames.length - 1)) playSnd('sfx_boom', .55); }
    await waitF(e, A, c.n); if (P.act === A) { P.act = null; P.idleT0 = A.t0 + A.hs + c.n / FPS; }
    e.pose = null; return true; }
  async function p4AI(e, b) {
    for (let i = 0; i < 220 && window.R657 && R657.holding && R657.holding(); i++) await sleep(50);
    let k = R651.force && R651.force.length ? R651.force.shift() : null;
    if (!k || !NAME[k] || k === 'shot') { const P = ST(e), sk = ['stomp', 'call', 'breath'].filter(x => x !== P.lastSk);   // 没人指定：普攻 55%，连续 3 次普攻必出技能，技能不连放同一招
      P.atkRun = P.atkRun || 0; k = P.atkRun < 3 && (P.lastK !== 'attack' || Math.random() < .55) && Math.random() < .55 ? 'attack' : sk[Math.floor(Math.random() * sk.length)]; }
    { const P = ST(e); P.lastK = k; if (k === 'attack') P.atkRun = (P.atkRun || 0) + 1; else { P.atkRun = 0; P.lastSk = k; } }
    const ok = await cast(e, b, k); if (!ok) return false;
    if (k === 'breath') { let n = 0; try { n = Math.min(2, R666B.live('yan').length); } catch (er) {} for (let i = 0; i < n && B() === b && e.alive; i++) { await sleep(80); await cast(e, b, 'shot'); } }   // 每颗活着的焰首追加一发火弹（最多 2 发）
    if (!window.R693_KEEP && !/^(idle|hit|attack)$/.test(k)) drop(ST(e).set + '/' + k + '/');
    await sleep(120); return true; }
  function wrapAI(e) { if (!e || !e.ai || e.ai.__r693) return; const inner = e.ai;
    const w = async function (en, bb) { const b = bb || B(); if (on() && J && formOf(en) === 3 && !R651.st(en).trans && b) { let r = true; try { r = await p4AI(en, b); } catch (er) { console.warn('R693 ai', er); }
        try { const R = en._r684, k = ST(en).lastK; if (R && !R.cur && k) R.cur = { kind: k === 'attack' ? 'atk' : 'big', k, name: NAME[k], big: k !== 'attack' }; } catch (er) {}   // 包在 r684 外层时替它记账（否则副轨会再补一下通用重击）
        return r; } return inner.apply(this, arguments); };
    w.__r693 = 1; for (const f of ['__r684', '__o', '__r689']) if (inner[f]) w[f] = inner[f]; e.ai = w; }

  // ---------- 给 r666b 的接口 ----------
  window.R693 = { on, init3: SLOTK.slice(), slotKind: i => SLOTK[i % 3], headPos: i => { const p = headPos(i); return p && { x: p.x, y: p.y }; }, drawHead,
    youngSlot: (kind, occ) => { const p = YOUNG[kind]; if (p != null && !occ.includes(p)) return p; for (const i of [3, 4, 5]) if (!occ.includes(i)) return i; return -1; },
    regrew: (slot, ys) => { try { const P4 = M4(), e = B()._r666.e; if (P4 && P4.sealed) { delete P4.sealed[slot]; delete P4.sealed[ys]; } ST(e).orbBoost = now() + 1.2; S.shake = Math.max(S.shake || 0, 10); S.flash = .22; S.flashColor = '#d9b8ff';
        setTimeout(() => { try { for (const i of [slot, ys]) { if (i < 0) continue; const p = headPos(i); if (p && typeof particleBurst === 'function') particleBurst(p.x, p.y, 34, ['#d9b8ff', '#fff', '#8a4aff'], 380, .8, 7); } } catch (er) {} }, 60); } catch (er) {} },
    iconAnchor: () => ({ x: 230, y: 128 }),   // 龙首图标挪到首领名牌下方（原挂点在头顶，六首时压住上排龙头）
    st: e => ST(e), J: () => J, ready: () => !!J && ready(wantBase()), preload: (set, k) => !!J && ready(want(set, k)), cast, frameOf };
})();
