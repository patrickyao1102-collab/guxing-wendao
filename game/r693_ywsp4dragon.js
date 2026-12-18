// ================= R693 · 殷无赦 P4「三头冥龙」（R697 起换 Codex R687C v9 分层版；只进测试版）=================
// 素材：Codex交付/R687C_P4三头冥龙/v9 → r693/v9/（Mac 上缩到游戏像素 1.25 倍；每帧把本体 + 六个头颈拼成一张 N 图、六个断颈拼成一张 C 图，v9.json 记拼图位置）
//   全程用 Codex「六首」同一构图（v9 接入说明：三至六首都留在同一构图，避免换整张主画）：本体 body + 成年 焰 / 魂 / 霜 + 幼 焰 / 魂 / 霜 六个头颈槽，
//   每槽按 r666b 龙头机制的当前状态画：正常 / 未长出（不画）/ 断颈（下垂 + 断口光）/ 火封 / 冰封 / 减疗封（断口外加封印光）/ 再生（36 帧从断口伸回原位，残颈同步缩回）。
//   7 段动作：idle 48 / attack 撕咬三连 60 / shot 追加火弹 24 / breath 吐息 72 / call 万戈齐发 60 / stomp 铁蹄踏朝 60 / hit 受击 24，24fps。
//   单体 / 群攻光效：头齐（出招要用的头都在）→ Codex 固定版 fixed/<招>_<站位>（叶孤星 0 / 云霆 1 / 林雪 2 / 群攻 g），不在的头嘴前那点蓄力光抠掉；
//     缺头（或目标不在三个站位上）→ Codex dragon.mjs 动态版：从活头嘴点拉光束打到目标实际位置（beam / bite / burst / ring / spark / dust / ground）。
//   变身：P3→P4 = Codex「P3_P4六槽」（光茧 → 爆开 → 龙落地，末帧 = 六槽只开成年三首的待机 000）；
//         P4→P5 = 六首齐全 → Codex「P4六首_P5」完整预制；其余（三首 / 有断颈封印 / 幼首没长全）→ Codex exitFromSnapshot：把当时的龙拍成快照碎块收拢，光效与帝君落姿同一套（不会突然补全头数）。
//     84 帧，从 r651 变身第 16 帧开始播，正好在 r651 第 100 帧换形态时播完；台词 / 配音 / 换曲照 r651 / r657 原时机（音乐满音量不动）。不做本体半透明交叉淡。
// 接法（不改 r651 / r666b）：
//   ① r651/index.json 的 forms[3] 改成新动作表（r684 出招规则、r657 配音 / 音效照常按动作名认）；r651 取 p4 帧和 t3 / t4 旧变身帧一律指到 1 像素空图。
//   ② 首领本体在 P4 和两段变身里由这里画（r651 / r666b 照常跑但画成全透明）。
//   ③ P4 出手由这里接管（包在 r651 AI 外面）：撕咬三连 = 普攻（单体三段）；吐息 = 原「冥焰齐喷」（全队），之后每颗活着的焰首追加一发火弹（单体）；铁蹄踏朝 / 万戈齐发 = 全队。
//   ④ 龙头机制（r666b）：开局三首；断颈没封住 → 原头长回 + 同属性幼首一颗，上限 6。
// 关掉：载入前设 window.R693_OFF = true（回到旧九首龙）。
(function () {
  if (window.R693 || window.R693_OFF || typeof drawUnit !== 'function' || !window.R651) return;
  const V = '?v=9', FPS = 24, REF = [326, 504], KF = 1.15, FEET = [[975, 615], [1115, 490], [1180, 640]];
  const SL = ['fire', 'soul', 'ice', 'youngFire', 'youngSoul', 'youngIce'], SLOTK = ['yan', 'hun', 'shuang'], YOUNG = { yan: 3, hun: 4, shuang: 5 };
  const PNAME = ['叶孤星', '云霆', '林雪'], TGT = [[974, 466, 615], [1114, 337, 490], [1180, 502, 640]];   // Codex 三个站位：[胸口 X, 胸口 Y, 脚底 Y]
  const NAME = { attack: '撕咬三连', breath: '冥焰吐息', shot: '追加火弹', call: '万戈齐发', stomp: '铁蹄踏朝', breath3: '三首齐喷' };
  const DYNHIT = { attack: [12, 18, 24], shot: [12], breath: [12, 13, 14] };
  // 冲击：每段命中的顿帧秒数 / 震屏 / 击退像素（作者要有打击感）
  const IMPACT = { breath3: [[.12, 16, 30], [.1, 15, 30], [.12, 18, 34]], attack: [[.07, 9, 18], [.07, 10, 20], [.13, 15, 34]], shot: [[.08, 10, 22]], breath: [[.1, 15, 28], [.05, 8, 22], [.05, 8, 22]], call: [[.1, 14, 26], [.06, 10, 24], [.06, 10, 24]], stomp: [[.12, 18, 32], [.06, 11, 26], [.06, 11, 26]] };
  const MULT = { attack: 1 / 3 * 1.05, shot: .3, breath: .72, call: .72, stomp: .72, breath3: 1.15 };
  const TOFF = 16, TN = 84, TBURST = { p34: 54, p45: 30 };   // 变身：从 r651 第 16 帧起播 84 帧；光最盛那帧震一下
  let J = null, patched = false;
  // R731（作者 12-12 16:06）：Codex R723D「冥焰吐息」三首错峰喷吐 = 龙的大招 breath3（三首齐喷）；旧的 breath（单头细光束）保留作普通喷吐，两种都会出。
  //   素材 r693/v9/N|C/breath3（同 v9 拼图格式，84 帧，原点换算到 v9）+ r693/v9/b3L/<fire|soul|ice>/（三路光层，0.5 倍存、黑底 lighter，框是战场坐标）；b3.json 记帧表和光层框。
  //   起手条件：成年焰 / 魂 / 霜三首都在（没断、没封）；命中按 Codex：焰首 27 帧打叶孤星站位、魂首 30 帧打云霆站位、霜首 33 帧打林雪站位（不在站位上的人跟第一下）。
  let B3 = null;
  fetch('r693/v9/v9.json' + V).then(r => r.json()).then(j => { J = j; return fetch('r693/v9/b3.json' + V).then(r => r.json()).then(b3 => { B3 = b3; J.acts.breath3 = b3.act; }).catch(() => {}); }).catch(() => {});
  const on = () => !!(J && patched && !window.R693_OFF);
  const now = () => performance.now() / 1000, p3 = n => String(n).padStart(3, '0'), clamp = v => Math.max(0, Math.min(1, v)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const formOf = e => { try { return R651.st(e).form; } catch (er) { return -1; } };
  const IM = {};
  R846Memory.onBattleEnd(() => {
    if (!window.R693_KEEP) R846Memory.purge(IM);
  });
  const img = (p, mk = true) => { let im = IM[p]; if (!im && mk) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r693/' + p + V; } return im && im.complete && im.naturalWidth ? im : null; };
  const drop = pre => { for (const p in IM) if (p.startsWith(pre)) { R846Memory.drop(IM[p]); delete IM[p]; } };
  const ready = L => { let ok = true; for (const p of L) if (!img(p)) ok = false; return ok; };
  const ACT = k => J && J.acts[k];
  function wantAct(k, cut) { const A = ACT(k); if (!A) return []; const L = []; for (let f = 0; f < A.n; f++) { L.push('v9/N/' + k + '/' + p3(f) + '.webp'); if (cut) L.push('v9/C/' + k + '/' + p3(f) + '.webp'); } return L; }
  function wantFixed(key) { const X = J && J.fixed[key]; if (!X) return []; const L = []; X.fr.forEach((q, t) => { if (q[1]) L.push('v9/fixed/' + key + '/' + p3(t) + '.webp'); }); return L; }
  function wantFx(ks) { const L = []; for (const k of ks) for (let i = 0; i < (J.fx[k] || 0); i++) L.push('v9/fx/' + k + '/' + p3(i) + '.jpg'); return L; }
  function wantTr(key) { const T = J && J.tr[key]; if (!T) return []; const L = []; T.fr.forEach((q, t) => { if (q[0]) L.push('v9/tr/' + key + '/' + p3(t) + '_b.webp'); if (q[1]) L.push('v9/tr/' + key + '/' + p3(t) + '_l.webp'); }); return L; }
  const FX_STATE = ['cut', 'grow', 'fire', 'ice', 'heal'], FX_DYN = ['charge', 'beam', 'bite', 'burst', 'ring', 'spark', 'dust', 'ground'];
  function wantB3() { const L = []; if (B3) for (const s of ['fire', 'soul', 'ice']) B3.lights[s].f.forEach((r, i) => { if (r) L.push('v9/b3L/' + s + '/' + p3(i) + '.jpg'); }); return L; }
  function wantBase(cut) { const L = [...wantAct('idle', cut), ...wantAct('hit', cut), ...wantFx(FX_STATE)]; for (let f = 0; f < 48; f++) L.push('orb/' + p3(f) + '.jpg'); return L; }

  // ---------- ① 改 r651 的 P4 动作表 + 帧路径改指空图 ----------
  function patchIX() { if (patched || !J) return; const IX = R651.ix && R651.ix(); if (!IX || !IX.forms || !IX.forms[3] || !IX.forms[3].anim) return;
    const F = IX.forms[3], ci = F.anim.clips.idle.crop, mk = (n, o) => Object.assign({ n, crop: ci, from: 0, back: 0 }, o);
    F.name = '三头冥龙·狂暴'; F._r693 = 1;
    // 顺序有意：r657 认不出的招名按「非普攻里的第几个」配音（铁蹄 skill / 万戈 skill2 / 吐息 skill3 = 原冥焰齐喷）；shot 无 hit → 不进随机出招
    F.anim.clips = { idle: mk(48, { loop: true, name: '待机' }), attack: mk(60, { hit: 13, hits: [13, 19, 25], name: NAME.attack, target: '单体' }), stomp: mk(60, { hit: 13, name: NAME.stomp, target: '全队' }),
      call: mk(60, { hit: 13, name: NAME.call, target: '全队' }), breath: mk(72, { hit: 13, name: NAME.breath, target: '全队' }), breath3: mk(84, { hit: 27, hits: [27, 30, 33], name: NAME.breath3, target: '全队' }), shot: mk(24, { name: NAME.shot, target: '单体' }), hit: mk(24, { name: '受击' }) };
    delete F.pose; for (const k of Object.keys(IX.fx || {})) if (/^p4_/.test(k)) delete IX.fx[k];
    for (const k of ['t3', 't4']) if (IX.trans && IX.trans[k]) IX.trans[k].burst = 0;   // r651 自己第 80 帧那下淡闪光不要（Codex 变身素材里自带光爆）
    patched = true;
    try { if (window.R666B && R666B.C) R666B.C.HEAD_MAX = 6; } catch (er) {} }
  const SRC0 = window.R691 && R691.src;
  const mySrc = p => (on() && /^(p4|trans\/t3|trans\/t4)\//.test(p)) ? 'r693/b.webp?' : (SRC0 ? SRC0(p) : null);   // 旧九首龙的本体帧 / 变身帧（t3 / t4）一帧都不拉
  if (window.R691) R691.src = mySrc; else window.R691 = { src: mySrc, patch: x => x, lag: () => 0 };
  function dropOldAura() { try { const R = R651.r663(); if (R.SH && R.SH.p4) delete R.SH.p4; if (R.AU && R.AU.p4) delete R.AU.p4; } catch (er) {} }   // 旧九首龙的光轮 / 脚下阵 / 环身冥焰不画
  { const iv = setInterval(() => { try { patchIX(); if (patched) dropOldAura(); } catch (er) {} }, 100); setTimeout(() => clearInterval(iv), 120000); }

  // ---------- 状态 ----------
  const ST = e => e._r693 || (e._r693 = { act: null, idleT0: now(), lastClip: 'idle', form: -1, grow: {}, tx: null });
  const M4 = () => { const b = B(); return b && b._r666 && b._r666.p4 || null; };
  // 槽状态：'normal' / 'off' / 'cut' / 'fire' / 'ice' / 'heal' / 0–35（再生帧）
  function slotStates(e) { const P4 = M4(), P = e ? ST(e) : null, t = now(), S = {};
    if (!P4) { SL.forEach((id, i) => { S[id] = i < 3 ? 'normal' : 'off'; }); return S; }
    SL.forEach((id, i) => { const h = P4.heads.find(x => x._r666h.slot === i && x._r666h.sub == null); let s;
      if (h) s = h._r666h.kind === 'neck' ? 'cut' : 'normal';
      else { const z = P4.sealed && P4.sealed[i]; s = z ? (z.why === 'shui' ? 'ice' : z.why === 'ah' ? 'heal' : 'fire') : 'off'; }
      if (s === 'normal' && P && P.grow[i] != null) { const g = Math.floor((t - P.grow[i]) * FPS + 1e-6); if (g >= 0 && g < 36) s = g; else delete P.grow[i]; }
      S[id] = s; });
    return S; }
  const needCut = S => SL.some(id => S[id] !== 'normal' && S[id] !== 'off');
  const curF = A => A.frz && now() < A.frz.until ? A.frz.f : Math.floor((now() - A.t0 - A.hs) * FPS + 1e-6);
  function frameOf(e) { const P = ST(e), s = R651.st(e), t = now();
    if (P.act) { const A = P.act, c = ACT(A.k); let f = curF(A); if (f < 0) f = 0;
      if (f < c.n) return { k: A.k, f };
      P.act = null; P.idleT0 = A.t0 + A.hs + c.n / FPS; }
    if (s.clip === 'hit') { const f = Math.floor((t - s.t0) * FPS + 1e-6); P.lastClip = 'hit'; if (f < 24) return { k: 'hit', f: Math.max(0, f) }; }
    if (P.lastClip === 'hit' && s.clip !== 'hit') { P.lastClip = s.clip; P.idleT0 = t; }
    return { k: 'idle', f: ((Math.floor((t - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48 }; }
  // 龙按 Codex 战位原样画（我方站位、单体 / 群攻光效都是按这个构图画的，光才打得到人身上）；只跟着首领的临时位移（ox / oy）走
  const offs = e => [e.ox || 0, e.oy || 0];
  // 变身素材是 r651 参考坐标（Codex 说明：源蛇、帝君按 r651 crop / anchor 放）；游戏里 r651 形态按首领站位 ×1.15 画，龙按 Codex 战位 ×1 画 →
  //   过场在光茧 / 光团盖住本体的那几帧里把整段素材的摆放从 r651 形态的位置平滑挪到龙的位置（不是本体淡入淡出）
  const TA = u => [KF, u.x + (u.ox || 0) - REF[0] * KF, u.y + (u.oy || 0) - REF[1] * KF], TB = u => [1, u.ox || 0, u.oy || 0];
  const TWIN = { p34: [26, 50], p45: [22, 46] };

  // ---------- ② 画本体：body + 各槽（Codex dragon.mjs plan() 的分层规则）----------
  // 返回加色层指令（断口光 / 封印 / 再生光），由调用方画在本体之后
  function drawDragon(c, e, k, f, a, dx, dy, opt = {}) { const A = ACT(k); if (!A) return []; const P = ST(e), S = opt.S || slotStates(e), cut = needCut(S);
    let N = img('v9/N/' + k + '/' + p3(f) + '.webp'), C = cut ? img('v9/C/' + k + '/' + p3(f) + '.webp') : null, fN = f, kN = k, fC = f, kC = k;
    if (N) P.lastN = { im: N, k, f }; else if (P.lastN) ({ im: N, k: kN, f: fN } = P.lastN);
    if (cut) { if (C) P.lastC = { im: C, k, f }; else if (P.lastC) ({ im: C, k: kC, f: fC } = P.lastC); }
    if (!N) return [];
    const ox = J.origin[0] + dx, oy = J.origin[1] + dy, frN = ACT(kN).fr[fN], aN = ACT(kN).N[fN], frC = C ? ACT(kC).fr[fC] : null, aC = C ? ACT(kC).C[fC] : null, add = [], clock = Math.floor(now() * FPS);
    const put = (im, r, x, y, w, h) => { if (im && r && w > .5 && h > .5) c.drawImage(im, r[0], r[1], r[2], r[3], x, y, w, h); };
    c.save(); c.globalAlpha *= a; if (opt.flash) c.filter = 'brightness(1.6)';
    for (const id of ['body', ...SL]) { const s = id === 'body' ? 'normal' : S[id]; if (s === 'off') continue; const L = frN.L[id];
      const growing = typeof s === 'number', p = growing ? ease(s / 35) : 0;
      if (s === 'normal' || p === 1) { const [x, y, w, h] = L.normal; put(N, aN[id], ox + x, oy + y, w, h); continue; }
      const LC = frC ? frC.L[id] : L, [tx, ty] = L.tip, [rx, ry] = L.root;
      if (C) { const [x, y, w, h] = LC.stump; if (growing) { const q = 1 - p; put(C, aC[id], ox + rx + (x - rx) * q, oy + ry + (y - ry) * q, w * q, h * q); } else put(C, aC[id], ox + x, oy + y, w, h); }
      if (growing && p > 0) { const [x, y, w, h] = L.normal, q = .04 + .96 * p, ax = tx + (rx - tx) * p, ay = ty + (ry - ty) * p; put(N, aN[id], ox + ax + (x - rx) * q, oy + ay + (y - ry) * q, w * q, h * q); }
      const gx = ox + tx + (rx - tx) * p, gy = oy + ty + (ry - ty) * p;
      add.push(['cut', clock % 16, gx, gy, 98, 51, 0, 1 - p]);
      if (growing) add.push(['grow', Math.floor(s * 16 / 36), gx, gy, 121, 121, 0, .62 * Math.min(1, (35 - s) / 5)]);
      else if (s === 'fire' || s === 'ice' || s === 'heal') add.push([s, clock % 16, gx, gy, 106, 86, 0, .84]); }
    c.restore();
    if (!opt.noCore) { const core = ACT(kN).fr[fN].core, orb = img('orb/' + p3(clock % 48) + '.jpg');   // 冥魂珠：跨动作同相位
      if (core && orb) { c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.drawImage(orb, core[0] + dx - 75, core[1] + dy - 75, 150, 150);
        if (P.orbBoost && now() < P.orbBoost) { c.globalAlpha *= clamp((P.orbBoost - now()) / .8) * .8; c.drawImage(orb, core[0] + dx - 110, core[1] + dy - 110, 220, 220); } c.restore(); } }
    return add; }
  // 黑底加色贴图（gain > 1 叠第二遍，等同 Codex 的 brightness，免得手机上开 filter）
  function fxd(c, k, i, x, y, w, h = w, ang = 0, gain = 1) { const n = J.fx[k] || 0; if (!n || gain <= .003 || w < 1 || h < 1) return; i = Math.max(0, Math.min(n - 1, Math.round(i))); const im = img('v9/fx/' + k + '/' + p3(i) + '.jpg'); if (!im) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); if (ang) c.rotate(ang); c.globalAlpha = Math.min(1, gain); c.drawImage(im, -w / 2, -h / 2, w, h);
    if (gain > 1) { c.globalAlpha = Math.min(1, gain - 1); c.drawImage(im, -w / 2, -h / 2, w, h); } c.restore(); }
  function drawBody(e, a) { const fr = frameOf(e), [dx, dy] = offs(e);
    ctx.save(); ctx.globalAlpha *= a * .38; ctx.fillStyle = '#05010a'; ctx.beginPath(); ctx.ellipse(338 + dx, 557 + dy, 230, 26, 0, 0, 7); ctx.fill(); ctx.restore();
    const add = drawDragon(ctx, e, fr.k, fr.f, a, dx, dy, { flash: e.hurt > .5 }); for (const q of add) fxd(ctx, ...q); }

  // ---------- 变身（Codex 84 帧；r651 变身第 16 帧起播，第 100 帧 r651 换形态时正好播完）----------
  function snapshot(e) {   // P4→P5 非六首齐全：拍下当前的龙（透明底、不含背景 / 我方 / 加色光）
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const c = cv.getContext('2d'), fr = frameOf(e);
    drawDragon(c, e, fr.k, fr.f, 1, 0, 0, { noCore: true }); return cv; }
  function snapTiles() { const T = []; for (let y = 0; y < 720; y += 12) for (let x = 0; x < 720; x += 12) { const h = Math.sin(x * 13.37 + y * 7.41) * 43758.5453, r = h - Math.floor(h);
    T.push([x, y, r, .51 - .42 * Math.min(1, Math.hypot(x - 326, y - 330) / 310) + .16 * r]); } return T; }
  let TILES = null;
  function drawSnap(X, t) { const q = clamp((t - 8) / 34), sn = X.snap; if (!sn) return;
    if (q === 0) { ctx.drawImage(sn, 0, 0); return; } if (q >= 1) return; TILES = TILES || snapTiles();
    for (const [x, y, r, st] of TILES) { const u = clamp((q - st) / (1 - st)), w = 12 * (1 - u);
      if (u === 0) { ctx.drawImage(sn, x, y, 12, 12, x, y, 12, 12); continue; } if (w < .3) continue;
      ctx.save(); ctx.translate(x + 6 + (326 - x) * u + Math.sin(Math.PI * u) * 115 * Math.cos(6.28 * r), y + 6 + (327 - y) * u - 115 * Math.sin(Math.PI * u)); ctx.rotate(u * (r - .5) * 8); ctx.drawImage(sn, x, y, 12, 12, -w / 2, -w / 2, w, w); ctx.restore(); } }
  function trT(X, k) { const [a, z] = TWIN[X.key], w = ease((k - a) / (z - a)), A = X.fi === 2 ? X.TA : X.TB, Z = X.fi === 2 ? X.TB : X.TA; return A.map((v, i) => v + (Z[i] - v) * w); }
  function trLayer(X, t, li) { const T = J.tr[X.key], q = T && T.fr[t], b = q && q[li]; if (!b) return; const im = img('v9/tr/' + X.key + '/' + p3(t) + (li ? '_l' : '_b') + '.webp'); if (!im) return;
    ctx.save(); if (li) ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, b[0], b[1], b[2] - b[0], b[3] - b[1]); ctx.restore(); }
  function inT(X, k, fn) { const [s, tx, ty] = trT(X, k); ctx.save(); ctx.translate(tx, ty); ctx.scale(s, s); try { fn(); } finally { ctx.restore(); } }
  const txFrame = X => X.t0 == null ? -1 : Math.floor((now() - X.t0) * FPS + 1e-6);
  function txUpdate(e, X) { if (X.t0 != null) return; const t = now(), due = X.rt0 + TOFF / FPS; if (t < due) return;
    if (!ready(wantTr(X.key)) && t < due + 1.5) return;   // 素材没拉完最多再等 1.5 秒（r651 那边换形态后台词还留 1.3 秒，够兜住）
    X.t0 = t; X.TA = TA(e); X.TB = TB(e);
    if (X.fi === 3) { const S = slotStates(e); X.full = SL.every(id => S[id] === 'normal'); if (!X.full) { X.snap = snapshot(e); } } }
  function txFx(X, k) { if (X.boom === X.t0 || k < TBURST[X.key]) return; X.boom = X.t0; S.shake = Math.max(S.shake || 0, 18); if (typeof playSnd === 'function') playSnd('sfx_boom', .6); }

  // 我方被击退：画的时候临时加横向偏移（不动 u.ox 本身）
  const knockOff = u => { const k = u._k693; if (!k) return 0; const a = now() - k.t0; if (a > .45) { u._k693 = null; return 0; } return k.amp * (a < .05 ? a / .05 : Math.pow(1 - (a - .05) / .4, 2)); };
  const hidden = (orig, self, args) => { ctx.save(); ctx.globalAlpha = 0; try { return orig.apply(self, args); } finally { ctx.restore(); } };   // 原链照跑（影子 / 计时），本体透明
  drawUnit = (orig => function (u) {
    if (u && u.side === 'hero' && u._k693) { const o = knockOff(u); if (o) { const ox = u.ox || 0; u.ox = ox + o; try { return orig.apply(this, arguments); } finally { u.ox = ox; } } }
    if (!u || !isYws(u) || !on()) return orig.apply(this, arguments);
    const s = R651.st(u), P = ST(u), tr = s.trans;
    try {
      const actor = tr && tr.T && tr.T.mode === 'actor' && (tr.fi === 2 || tr.fi === 3);
      if (actor && !tr.pre && (!P.tx || P.tx.rt0 !== tr.t0)) P.tx = { fi: tr.fi, rt0: tr.t0, t0: null, key: tr.fi === 2 ? 'p34' : 'p45' };
      const X = P.tx;
      if (X && (X.fi === 2 ? s.form <= 3 : s.form >= 3)) { txUpdate(u, X); const k = txFrame(X);
        if (k >= TN && !X.end) { X.end = 1; if (X.fi === 2) { P.idleT0 = X.t0 + TN / FPS; P.act = null; } else { if (s.form === 4 && s.clip === 'idle') s.t0 = X.t0 + TN / FPS; s.ringIn = X.t0 + TN / FPS; } }   // 帝君真身：光轮在过场播完后 0.6 秒淡入
        if (k >= TN && !s.trans) P.tx = null;
        else {
          if (k >= 0 && k < TN) { txFx(X, k); const r = hidden(orig, this, arguments);
            inT(X, k, () => { if (X.snap && k < 44) drawSnap(X, k); else trLayer(X, k, 0); }); return r; }
          const post = k >= TN;
          if (X.fi === 2 ? post : !post) return (drawBody(u, 1), hidden(orig, this, arguments));   // 三头冥龙（变身前 P4 / 变身后 P4 待机 000 起）
          // 其余：让 r651 按普通待机画（P3 冥蛇 / P5 帝君真身）——临时摘掉变身素材（tr.T），P5 那段 r651 还没换形态就临时把形态当 4
          const T0 = tr && tr.T, f0 = s.form, ri0 = s.ringIn; if (tr) tr.T = null;
          if (X.fi === 2 && !post && tr && T0) { const rf = (now() - tr.t0) * FPS; s.ringIn = now() - .6 * clamp(1 - (rf - 6) / (TOFF - 6)); try { return orig.apply(this, arguments); } finally { tr.T = T0; s.ringIn = ri0; } }   // 冥蛇身上的光轮 / 冥焰在 Codex 过场开播前 10 帧淡掉（过场素材里不带）
          if (X.fi === 3 && post) { s.form = 4; if (f0 !== 4 && s.clip === 'idle') { const t1 = s.t0; s.t0 = X.t0 + TN / FPS; try { return orig.apply(this, arguments); } finally { s.t0 = t1; if (tr) tr.T = T0; s.form = f0; } } }
          try { return orig.apply(this, arguments); } finally { if (tr) tr.T = T0; s.form = f0; } } }
      if (actor) {   // 变身还没开始（r651 在等素材）：前形态照常
        if (tr.fi === 3) return (drawBody(u, 1), hidden(orig, this, arguments));
        const T0 = tr.T; tr.T = null; try { return orig.apply(this, arguments); } finally { tr.T = T0; } }
      if (s.form === 3 && u.alive && !(tr && tr.T)) return (drawBody(u, 1), hidden(orig, this, arguments));
      return orig.apply(this, arguments);
    } finally { wrapAI(u); } })(drawUnit);

  // ---------- 每帧：龙头位置、预载、放内存 ----------
  function headPos(slot, e) { e = e || (B() && B()._r666 && B()._r666.e); if (!e || !J) return null; const fr = frameOf(e), A = ACT(fr.k), L = A && A.fr[Math.min(fr.f, A.n - 1)].L[SL[slot]]; if (!L) return null;
    const S = slotStates(e), [dx, dy] = offs(e);
    if (S[SL[slot]] === 'normal') return { x: Math.round(J.origin[0] + L.mouth[0] - 30 + dx), y: Math.round(J.origin[1] + L.mouth[1] + 2 + dy) };
    return { x: Math.round(J.origin[0] + L.tip[0] + dx), y: Math.round(J.origin[1] + L.tip[1] + dy) }; }
  function tick() { const b = B(), M = b && b._r666, e = M && M.e; if (!e || !on()) return; const P = ST(e), f = formOf(e), s = R651.st(e);
    if (f === 2) { if (s.trans || e.hp < e.maxhp * .45) { ready(wantBase(false)); ready(wantTr('p34')); } }
    if (f === 4 && !P.tx && P.form !== 4) { P.form = 4; P.act = null; drop('v9/'); drop('orb/'); return; }
    if (f !== 3) { if (f !== 4) P.form = f; return; }
    if (P.form !== 3) { P.form = 3; P.d34 = 0; if (!P.tx) P.idleT0 = now(); }
    if (!P.d34 && !(P.tx && P.tx.fi === 2)) { P.d34 = 1; drop('v9/tr/p34'); }   // 入场变身播完就放掉
    const S = slotStates(e), cut = needCut(S);
    ready(wantBase(cut)); ready(wantAct('attack', cut)); ready(wantFx(FX_DYN));   /* 普攻最常出，常驻 */
    if (s.trans || e.hp < e.maxhp * .3) ready(wantTr('p45'));
    if (P.hp0 != null && e.hp > P.hp0 + 1) P.orbBoost = now() + 1.2; P.hp0 = e.hp;   // 魂首回血：冥魂珠亮一下
    const P4 = M4(); if (P4) for (const h of P4.heads) { const p = headPos(h._r666h.slot, e); if (p) { h.x = p.x; h.y = p.y + 30; } } }
  updateBattle = (orig => function () { const r = orig.apply(this, arguments); try { patchIX(); tick(); } catch (er) { console.warn('R693 tick', er); } return r; })(updateBattle);

  // ---------- ④ 龙头标记（r666b drawHead 转到这里）：龙头本体 / 断颈 / 封印都画在龙身上了，这里只画选中圈 + 断颈小倒数 + 减疗 ----------
  function drawHead(u) { const H = u._r666h, b = B(), t = now(), p = headPos(H.slot); if (!p) return; const x = p.x, y = p.y, sel = b && (b.pickSel === u || (b._r666 && b._r666.p4 && b._r666.p4.sel === u));
    if (H.kind === 'neck') {   // 断颈：断口旁一个小倒数（再过几回合长回来）
      const n = Math.max(0, Math.ceil(H.t || 0)), NT = (window.R666B && R666B.C && R666B.C.NECK_TURNS) || 2, cx = x + 30, cy = y - 26;
      ctx.save(); ctx.fillStyle = 'rgba(30,4,10,.72)'; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,170,150,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(n / NT)); ctx.stroke();
      ctx.font = `600 16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe2d8'; ctx.fillText(String(n), cx, cy + 1); ctx.restore(); }
    if (sel) { ctx.save(); ctx.strokeStyle = `rgba(255,242,192,${.7 + .3 * Math.sin(t * 7)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke(); ctx.restore(); }
    if (H.ah > 0) { ctx.save(); ctx.font = `16px ${BRUSH}`; ctx.textAlign = 'center'; textOutline('疗', x + 26, y - 24, '#d8ccff', '#1a0a2a', 3); ctx.restore(); } }

  // ---------- 加色层（人物之上）：招式光效 / 变身光 ----------
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    try { if ((layer || 0) === 1 && on()) { const b = B(), M = b && b._r666, e = (M && M.e) || (b && b.enemies && b.enemies.find(isYws)); if (e && b.state !== 'end') { const P = ST(e), X = P.tx;
          if (X) { const k = txFrame(X); if (k >= 0 && k < TN) inT(X, k, () => trLayer(X, k, 1)); }
          else if (formOf(e) === 3 && P.act) drawLight(e, P.act); } } } catch (er) { console.warn('R693 fx', er); }
    return r; })(drawFx);
  let MC = null;   // 抠蓄力光用的离屏画布
  function drawLight(e, A) { const t = Math.max(0, curF(A)), c = ACT(A.k); if (!c || t >= c.n) return;
    if (A.mode === 'fixed') { const X = J.fixed[A.key], q = X && X.fr[t]; if (!q) return;
      if (q[2] < .999) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,' + (1 - q[2]).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      const box = q[1]; if (!box) return; let im = img('v9/fixed/' + A.key + '/' + p3(t) + '.webp'); if (!im) { if (A.lastL && A.lastL.f === t - 1) im = A.lastL.im; else return; } else A.lastL = { im, f: t };
      let src = im, w = box[2] - box[0], h = box[3] - box[1];
      if (A.dead.length && t < X.hits[0]) {   // 不在的头：嘴前蓄力光抠掉
        MC = MC || document.createElement('canvas'); if (MC.width < w || MC.height < h) { MC.width = Math.max(MC.width, w); MC.height = Math.max(MC.height, h); }
        const m = MC.getContext('2d'); m.globalCompositeOperation = 'copy'; m.drawImage(im, 0, 0, w, h); m.globalCompositeOperation = 'destination-out';
        const fr = c.fr[Math.min(q[0], c.n - 1)];
        for (const id of A.dead) { const L = fr.L[id]; if (!L) continue; const mx = J.origin[0] + L.mouth[0] - box[0], my = J.origin[1] + L.mouth[1] - box[1], g = m.createRadialGradient(mx, my, 6, mx, my, 44);
          g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.7, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = g; m.fillRect(mx - 46, my - 46, 92, 92); }
        m.globalCompositeOperation = 'source-over'; src = MC; }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; if (src === MC) ctx.drawImage(MC, 0, 0, w, h, box[0] + A.ox, box[1] + A.oy, w, h); else ctx.drawImage(im, box[0] + A.ox, box[1] + A.oy, w, h); ctx.restore(); return; }
    if (A.mode === 'b3') { ctx.save(); ctx.globalCompositeOperation = 'lighter';   // 三首冥焰：三路光层（框 = 战场坐标，跟着龙的临时位移）
      for (const s of ['fire', 'soul', 'ice']) { const r = B3.lights[s].f[t]; if (!r) continue; const im = img('v9/b3L/' + s + '/' + p3(t) + '.jpg'); if (im) ctx.drawImage(im, r[0] + A.ox, r[1] + A.oy, r[2], r[3]); }
      ctx.restore(); return; }
    // 动态版（Codex dragon.mjs plan() 的出招光路）：活头嘴点 → 目标实际位置
    const fr = c.fr[t], ox = J.origin[0] + A.ox, oy = J.origin[1] + A.oy, alive = A.alive.map(id => [id, ox + fr.L[id].mouth[0], oy + fr.L[id].mouth[1]]); if (!alive.length) return;
    if (t < 10) for (const [, x, y] of alive) fxd(ctx, 'charge', t, x, y, 88 - 7 * t, 88 - 7 * t, 0, .21 + .14 * t);
    const multi = A.k === 'breath';
    DYNHIT[A.k].forEach((hf, i) => { const [X, Y, F] = multi ? TGT[i] : A.tp, u = t - hf, pref = (multi ? ['fire', 'soul', 'ice'] : ['fire', 'ice', 'soul'])[i];
      const mouths = [alive.find(a => a[0] === pref) || alive[i % alive.length]];
      if (multi) mouths.push(...alive.filter(a => a[0] === ['youngIce', 'youngFire', 'youngSoul'][i] && !mouths.includes(a)));
      if (u >= -2 && u <= (multi ? 8 : 3)) for (const [, x, y] of mouths) { const q = clamp((u + 3) / 3), dx = (X - x) * q, dy = (Y - y) * q;
        fxd(ctx, 'beam', u + 2, x + dx / 2, y + dy / 2, Math.hypot(dx, dy) * 1.17, multi ? 205 : 140, Math.atan2(dy, dx), 1 - Math.max(0, u) / (multi ? 9 : 4));
        if (A.k === 'shot' && u < 0) fxd(ctx, 'charge', 8 + u, x + dx, y + dy, 72); }
      if (A.k === 'attack' && u >= -2 && u <= 6) fxd(ctx, 'bite', u + 2, X, Y, 255, 244);
      if (u < 0) return;
      if (u < 9) fxd(ctx, 'burst', u, X, Y, 235 + 10 * u, 235 + 10 * u, 0, 1.55 * (1 - u / 9));
      if (u < 12) { const w = 96 + 275 * (1 - (1 - u / 12) ** 2); fxd(ctx, 'ring', u, X, Y, w, w, 0, 1.2 * (1 - u / 12)); fxd(ctx, 'spark', u, X, Y, 260 + 22 * u, 260 + 22 * u, 0, 1.45 * (1 - u / 12)); fxd(ctx, 'dust', u, X, F - 28 - u * 4, 260, 160, 0, .46 * (1 - u / 12)); }
      const cnt = A.k === 'shot' ? 12 : 16; if (u < cnt) fxd(ctx, 'ground', Math.round(u * 15 / (cnt - 1)), X, F, 315, 240, 0, 1.35 * (1 - u / cnt)); }); }

  // ---------- ③ 出手 ----------
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  const slotOfHero = P => { let bi = -1, bd = 95; FEET.forEach((f, i) => { const d = Math.hypot(f[0] - P.x, f[1] - P.y); if (d < bd) { bd = d; bi = i; } }); return bi; };
  async function waitF(e, A, f) { for (let i = 0; i < 2400; i++) { if (ST(e).act !== A || B() !== A.b) return false; if (curF(A) >= f) return true; await nextFrame(); } return false; }
  async function cast(e, b, k, tgt0) { const P = ST(e), c = ACT(k); if (!c) return false;
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive); if (!hs.length) return false;
    const S = slotStates(e), cut = needCut(S), aliveIds = SL.filter(id => S[id] === 'normal'), deadIds = SL.filter(id => S[id] !== 'normal');
    const single = k === 'attack' || k === 'shot'; let tgt = null, st = -1, mode = 'fixed', key = null;
    if (single) { tgt = tgt0 && tgt0.alive ? tgt0 : hs.slice().sort((a, z) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(z.x - FEET[0][0], z.y - FEET[0][1]))[0]; st = slotOfHero(tgt);
      const need = k === 'attack' ? ['fire', 'ice', 'soul'] : ['fire']; if (st >= 0 && need.every(id => S[id] === 'normal')) key = k + '_' + st; else mode = 'dyn'; }
    else if (k === 'breath') { if (deadIds.length) mode = 'dyn'; else key = 'breath_g'; }
    else if (k === 'breath3') { mode = 'b3'; }
    else key = k + '_g';   // 铁蹄 / 万戈：Codex 仍用固定群攻（缺头只抠蓄力光）
    if (mode === 'fixed' && !(J.fixed[key])) mode = 'dyn';
    const L = [...wantAct(k, cut), ...(mode === 'fixed' ? wantFixed(key) : mode === 'b3' ? wantB3() : wantFx(FX_DYN))]; for (let i = 0; i < 240 && !ready(L); i++) await nextFrame();   // 帧拉完再起手（最多约 4 秒）
    { const t = now(), f = ((Math.floor((t - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48; if (!P.act && R651.st(e).clip !== 'hit' && f >= 32) for (let i = 0; i < 20; i++) { const g = ((Math.floor((now() - P.idleT0) * FPS + 1e-6) % 48) + 48) % 48; if (g === 47 || g < f) break; await nextFrame(); } }   // 待机快走完就等接缝（招式首帧 = 待机 000）
    const [ox, oy] = offs(e);
    const A = { k, b, t0: now() + .5 / FPS, hs: 0, frz: null, ox, oy, mode, key, dead: deadIds, alive: aliveIds, tp: tgt ? (st >= 0 ? TGT[st] : [tgt.x, tgt.y - 148, tgt.y]) : null }; P.act = A;
    try { R651.play(e, k); } catch (er) {}   // r651 计时 → r657 配音 / 出招音效 / 命中音效、r666b 认招
    e.pose = 'cast'; if (k !== 'attack') floatText(e.x + 40, e.y - 345, NAME[k], '#d9b8ff', k === 'shot' ? 44 : 56, 1.2, BRUSH);
    if (typeof playSnd === 'function') playSnd(single ? 'sfx_charge' : 'sfx_ult', .6);
    // 命中表：单体 → 目标挨每一段；全队 → 按 Codex 每人事件帧（站位 → 叶孤星 / 云霆 / 林雪；不在站位上的跟第一下）。同人多段只第一段扣血，其余只给反馈
    const G = new Map(); const put = (fr, u, dmg) => { if (!G.has(fr)) G.set(fr, []); G.get(fr).push([u, dmg]); };
    if (single) (mode === 'fixed' ? J.fixed[key].hits : DYNHIT[k]).forEach(fr => put(fr, tgt, true));
    else if (mode === 'b3') { const HF = [B3.lights.fire.hit, B3.lights.soul.hit, B3.lights.ice.hit]; for (const u of hs) { const si = slotOfHero(u); put(si >= 0 ? HF[si] : HF[0], u, true); } }
    else { const ev = mode === 'fixed' ? J.fixed[key].ev : PNAME.map((n, i) => [n, DYNHIT.breath[i]]), first = (mode === 'fixed' ? J.fixed[key].hits : DYNHIT.breath)[0];
      for (const u of hs) { const si = slotOfHero(u), frs = si >= 0 ? [...new Set(ev.filter(x => x[0] === PNAME[si]).map(x => x[1]))].sort((a, z) => a - z) : []; if (!frs.length) frs.push(first); frs.forEach((fr, j) => put(fr, u, j === 0)); } }
    const frames = [...G.keys()].sort((a, z) => a - z), IMP = IMPACT[k] || IMPACT.call;
    for (let i = 0; i < frames.length; i++) { const fr = frames[i]; if (!(await waitF(e, A, fr))) break;
      const [stop, shake, kb] = IMP[Math.min(i, IMP.length - 1)];
      for (const [u, dmg] of G.get(fr)) { if (!u.alive) continue; if (dmg) hurt(e, u, MULT[k] || .72); else u.hurt = 1; u._k693 = { t0: now(), amp: dmg ? kb : kb * .6 }; }
      A.frz = { until: now() + stop, f: fr }; A.hs += stop; S.shake = Math.max(S.shake || 0, shake);
      if (i === 0 && k === 'stomp') { S.flash = .18; S.flashColor = '#ffe2c0'; }
      if (typeof playSnd === 'function' && (i > 0 || single) && (single || i === frames.length - 1)) playSnd('sfx_boom', .55); }
    await waitF(e, A, c.n); if (P.act === A) { P.act = null; P.idleT0 = A.t0 + A.hs + c.n / FPS; }
    e.pose = null; return true; }
  async function p4AI(e, b) {
    for (let i = 0; i < 220 && window.R657 && R657.holding && R657.holding(); i++) await sleep(50);
    let k = R651.force && R651.force.length ? R651.force.shift() : null;
    if (k === 'breath3' && !(B3 && J.acts.breath3 && ['fire', 'soul', 'ice'].every(id => slotStates(e)[id] === 'normal'))) k = 'breath';
    if (!k || !NAME[k] || k === 'shot') { const P = ST(e), S3 = slotStates(e), big = !!(B3 && J.acts.breath3) && ['fire', 'soul', 'ice'].every(id => S3[id] === 'normal'), sk = ['stomp', 'call', 'breath'].concat(big ? ['breath3'] : []).filter(x => x !== P.lastSk);   // 没人指定：普攻 55%，连续 3 次普攻必出技能，技能不连放同一招
      P.atkRun = P.atkRun || 0; k = P.atkRun < 3 && (P.lastK !== 'attack' || Math.random() < .55) && Math.random() < .55 ? 'attack' : sk[Math.floor(Math.random() * sk.length)]; }
    { const P = ST(e); P.lastK = k; if (k === 'attack') P.atkRun = (P.atkRun || 0) + 1; else { P.atkRun = 0; P.lastSk = k; } }
    const ok = await cast(e, b, k, window.R693_TGT || null); if (!ok) return false;
    if (k === 'breath') { let n = 0; try { n = Math.min(2, R666B.live('yan').length); } catch (er) {} for (let i = 0; i < n && B() === b && e.alive; i++) { await sleep(80); await cast(e, b, 'shot', window.R693_TGT || null); } }   // 每颗活着的焰首追加一发火弹（最多 2 发）
    if (!window.R693_KEEP && !/^(idle|hit|attack)$/.test(k)) { drop('v9/N/' + k + '/'); drop('v9/C/' + k + '/'); }
    if (!window.R693_KEEP) drop('v9/fixed/'); await sleep(120); return true; }
  function wrapAI(e) { if (!e || !e.ai || e.ai.__r693) return; const inner = e.ai;
    const w = async function (en, bb) { const b = bb || B(); if (on() && J && formOf(en) === 3 && !R651.st(en).trans && b) { let r = true; try { r = await p4AI(en, b); } catch (er) { console.warn('R693 ai', er); }
        try { const R = en._r684, k = ST(en).lastK; if (R && !R.cur && k) R.cur = { kind: k === 'attack' ? 'atk' : 'big', k, name: NAME[k], big: k !== 'attack' }; } catch (er) {}   // 包在 r684 外层时替它记账（否则副轨会再补一下通用重击）
        return r; } return inner.apply(this, arguments); };
    w.__r693 = 1; for (const f of ['__r684', '__o', '__r689']) if (inner[f]) w[f] = inner[f]; e.ai = w; }

  // ---------- 给 r666b 的接口 ----------
  window.R693 = { on, init3: SLOTK.slice(), slotKind: i => SLOTK[i % 3], headPos: i => { const p = headPos(i); return p && { x: p.x, y: p.y }; }, drawHead,
    youngSlot: (kind, occ) => { const p = YOUNG[kind]; if (p != null && !occ.includes(p)) return p; for (const i of [3, 4, 5]) if (!occ.includes(i)) return i; return -1; },
    regrew: (slot, ys) => { try { const P4 = M4(), e = B()._r666.e, P = ST(e), t = now(); if (P4 && P4.sealed) { delete P4.sealed[slot]; delete P4.sealed[ys]; }
        P.grow[slot] = t; if (ys >= 0) P.grow[ys] = t; P.orbBoost = t + 1.2; S.shake = Math.max(S.shake || 0, 10); } catch (er) {} },   // 再生：两槽按 Codex 再生帧从断口伸回（36 帧）
    iconAnchor: () => ({ x: 230, y: 128 }),   // 龙首图标挪到首领名牌下方
    st: e => ST(e), J: () => J, states: e => slotStates(e || (B() && B()._r666 && B()._r666.e)), ready: () => !!J && ready(wantBase(false)), preload: k => !!J && ready(wantAct(k, true)), readyTr: k => !!J && ready(wantTr(k)),
    preloadAll: () => { if (!J) return false; window.R693_KEEP = 1; let ok = ready(wantBase(true)) && ready(wantFx(FX_DYN)); for (const k in J.acts) if (!ready(wantAct(k, true))) ok = false; for (const k in J.fixed) if (!ready(wantFixed(k))) ok = false; for (const k in J.tr) if (!ready(wantTr(k))) ok = false; return ok; },   // 录屏 / 测试用：全部预载
    cast, frameOf };
})();
