// ================= R651 · 万妖塔六层首领「殷无赦」五形态逐帧战斗（Codex R639 正式交付，只进测试版）=================
// 血量五段：临朝·托玺 → 拔剑·御剑 → 九首冥蛇 → 九首冥龙·狂暴 → 不散朝·帝君真身。
// 人物：Codex 1524 画布大图按 0.5 存（显示约 0.288，手机 2 倍屏也不糊），r651/pN/<动作>/001.webp…，脚点对齐参考战场 (326,504)。
// 招式：人物与整屏加色特效（r651/fx/<形态>_<动作>/001.jpg…）同帧起播，按人物命中帧结算一次。
// 转阶段：r651/trans/tN/ 全屏 24fps 序列，形态切换时阻塞战斗播完再继续；没到货的先闪光 + 形态名顶着。
// 没到货的形态：用该形态主姿静图（r651/pN/pose.webp）+ 呼吸顶着。所有素材清单在 r651/index.json（tools 生成）。
(function () {
  if (typeof drawUnit !== 'function' || window.R651) return;
  const V = '?v=12', REF = [326, 504], FPS = 24;
  // 作者 12-10：首领站位和我方不搭 → 脚底从 Codex 参考站位 (326,504) 挪到 (360,565)、整体放大 1.15 倍。素材仍按参考站位算，画的时候整体换算：屏幕 = 脚底 + (参考坐标 − REF) × K
  const FOOT = [360, 565], K = 1.15; let IX = null;
  fetch('r651/index.json' + V).then(r => r.json()).then(j => { IX = window.R691 && R691.patch ? R691.patch(j) : j; try { borrow5(IX); } catch (er) { console.warn('R739 borrow', er); } })   // R691：P2/P3/P5 补帧版动作（只进测试版）改帧数 / 命中帧.catch(() => {});
  const IMR = {};
  const img = p => { let im = IMR[p];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2500 && (im._n || 0) < 5) { IMR['_n' + p] = (im._n || 0) + 1; im = null; }
    if (!im) { im = IMR[p] = new Image(); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.decoding = 'async'; im.src = ((window.R691 && R691.src && R691.src(p)) || 'r651/' + p) + V + (im._n ? '&r=' + im._n : ''); }
    return im.complete && im.naturalWidth ? im : null; };
  const pad = n => String(n).padStart(3, '0');
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const now = () => performance.now() / 1000;
  const form = i => IX && IX.forms[Math.max(0, Math.min(4, i))];
  const clipOf = (F, k) => F && F.anim && F.anim.clips[k];
  const frPath = (F, k, f) => F.id + '/' + ((F.anim && F.anim.clips[k] && F.anim.clips[k].body) || k) + '/' + pad(f + 1) + '.webp';   // R739：借招（clip.body）用本形态已有动作的帧
  // R739（12-13 作者：P5「只有一两招」）：帝君真身收回前几形态的人形招式——本体动作用 P5 自己的「阴兵出阵 / 百官叩首」，特效用 P1 / P2 原有整屏特效（不新画）。
  //   寒月七剑 / 剑冢 / 无赦（P2 御剑）、朕言即律（P1 圣旨）。特效按「本体命中帧 − 特效命中帧」晚起手，命中对齐。c.w = r684 抽招权重，c.m = 伤害倍率。
  const BORROW = { p5: { x_hanyue: { body: 'attack', fx: 'p2_skill1', name: '寒月七剑', target: '全队', m: 1, w: .8, small: 1 }, x_jianzhong: { body: 'attack', fx: 'p2_skill2', name: '剑冢', target: '全队', m: 1.2, w: .7 },
      x_wushe: { body: 'attack', fx: 'p2_skill3', name: '无赦', target: '单体', m: 1.8, w: 1.2 }, x_zhenyan: { body: 'bow', fx: 'p1_skill', name: '朕言即律', target: '全队', m: .9, w: .6, mpDrain: .08, small: 1 } },
    // R739b（12-13 作者：P3「技能太少」）：九首冥蛇唤阴兵「万戈齐发」（P4 原特效：阴兵长戈斜落三人）、「冥蛇扑咬」（P4 俯冲扑咬特效挪到目标脚下，重击单体）；本体动作用 P3 自己的吐息 / 噬咬
    p3: { x_wange: { body: 'breath', fx: 'p4_call', name: '万戈齐发', target: '全队', m: .9, w: .9, small: 1 }, x_pu: { body: 'attack', fx: 'p4_attack', name: '冥蛇扑咬', target: '单体', m: 1.5, w: 1 } } };
  function borrow5(J) { if (!J || !J.forms || window.R739_OFF) return;
    for (const fid in BORROW) { const F = J.forms.find(f => f.id === fid); if (!F || !F.anim) continue; const C = F.anim.clips;
      for (const k in BORROW[fid]) { const o = BORROW[fid][k], B0 = C[o.body], X = J.fx[o.fx]; if (!B0 || !X || !B0.hit) continue; const d = B0.hit - X.hit;
        C[k] = Object.assign({}, B0, o, { hit: B0.hit, fxDelay: d, hits: o.fx === 'p2_skill1' && X.hit === 16 ? [16, 17, 18, 19, 20, 23, 24].map(h => h + d) : undefined }); } }
    try { const F3 = J.forms.find(f => f.id === 'p3'); if (F3 && F3.anim.clips.shed) F3.anim.clips.shed.w = .3; } catch (er) {}   // R739b（R745 ★03）：蜕鳞（回血）权重压到 0.3，不再六手里三手回血 
  }
  const fxPath = (k, f) => 'fx/' + k + '/' + pad(f + 1) + '.' + ((IX && IX.fx[k] && IX.fx[k].ext) || 'jpg');
  const segOf = u => u.hp <= 0 ? 4 : Math.min(4, Math.floor((1 - u.hp / u.maxhp) * 5));

  // ---------- 预载：当前形态全部帧 + 招式特效；空了再拉下一形态和下一段转阶段 ----------
  function want(fi) { const F = form(fi); if (!F) return [];
    const L = []; if (F.anim) for (const k in F.anim.clips) { const c = F.anim.clips[k]; for (let f = 0; f < c.n; f++) L.push(frPath(F, k, f)); const fk = c.fx || (F.id + '_' + k), X = IX.fx[fk]; if (X && !(SKX && SKX[fk]) && !(F.id === 'p5' && F6 && F6[k])) for (let f = 0; f < X.n; f++) L.push(fxPath(fk, f)); }
    if (F.pose) L.push(F.id + '/pose.webp'); return L.concat(want663(F)); }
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
  // 作者 12-10：群体招要盖住我方三人（之前 P5 那几招常落在三人左边打空）。下面这些群体招按命中那几帧的主体外框（工具量出来的中心 c、宽 w）
  // 整层平移 + 放大：中心对准三人身体中心，宽度至少盖住三人（×1.1，最多放大 1.6 倍）。从首领身上发出的吐息 / 火焰（九幽吐息、冥焰齐喷）
  // 和按三人站位画好的（朕言即律、退朝）不动；万戈齐发原本就斜落在三人身上也不动；铁蹄踏朝的冲击波从首领脚下扩散，按首领新脚底放大 1.3 倍让它扫到三人。单体招一律整层挪到目标脚下。
  const RET = { p2_skill1: [933, 318, 441], p2_skill2: [944, 358, 420], p5_bow: [900, 460, 549], p5_moon: [900, 455, 345], p5_night: [887, 312, 349] };
  const CORR = { p2_attack: [-25, 190] };   // 飞剑直刺命中帧剑光画在叶孤星头顶上方约 200 像素：往下挪到胸口
  const LAG = key => { try { return window.R691 && R691.lag ? R691.lag(key) / FPS : 0; } catch (e) { return 0; } };   // R691 补帧版动作变长：特效晚起手这么多帧，命中帧仍与人物命中帧对齐
  function startFx(key, u, target, dl) { const X = IX && IX.fx[key]; if (!X) return; let dx = 0, dy = 0; const now = () => performance.now() / 1000 + (dl != null ? dl : LAG(key)); if (target === 'self') { FXQ.push({ key, t0: now(), dx: 0, dy: 0, self: u }); return; }
    const hs = ((battle && battle.heroes) || []).filter(h => h.alive);
    if (target) { dx = target.x - FEET[0][0] + (CORR[key] ? CORR[key][0] : 0); dy = target.y - FEET[0][1] + (CORR[key] ? CORR[key][1] : 0); }   // 单体：参考落点画在叶孤星身上，打谁就整层挪到谁脚下
    else if (key === 'p4_stomp') { FXQ.push({ key, t0: now(), dx: 0, dy: 0, T: { ax: 330, ay: 560, cx: u.x, cy: u.y, s: 1.3 } }); return; }
    else if (RET[key] && hs.length) { const R = RET[key], xs = hs.map(h => h.x), x0 = Math.min(...xs), x1 = Math.max(...xs), hh = hs.reduce((a, h) => a + (h.h || 240), 0) / hs.length;
      const cx = (x0 + x1) / 2, cy = hs.reduce((a, h) => a + h.y, 0) / hs.length - hh * .45, gw = (x1 - x0) + hh * .6, sc = Math.max(1, Math.min(1.6, gw * 1.1 / R[2]));
      FXQ.push({ key, t0: now(), dx: 0, dy: 0, T: { ax: R[0], ay: R[1], cx, cy, s: sc } }); return; }
    else if (hs.length === 3) { const H2 = hs.map(h => [h.x, h.y]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < 3; i++) { dx += (H2[i][0] - FEET[i][0]) / 3; dy += (H2[i][1] - FEET[i][1]) / 3; } }
    FXQ.push({ key, t0: now(), dx, dy }); }
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    if ((layer || 0) === 1 && FXQ.length && typeof battle !== 'undefined' && battle) { const t = now();
      for (let i = FXQ.length - 1; i >= 0; i--) { const q = FXQ[i], X = IX.fx[q.key], f = Math.floor((t - q.t0) * FPS + 1e-6); if (f >= X.n) { FXQ.splice(i, 1); continue; } if (f < 0) continue;
        const im = img(fxPath(q.key, f)) || q.lim; if (!im) continue; q.lim = im;
        ctx.save(); if (X.blend !== 'normal') ctx.globalCompositeOperation = 'lighter'; const k = W / 1280; if (q.self) { ctx.translate((q.self.x + (q.self.ox || 0)) * k, (q.self.y + (q.self.oy || 0)) * k); ctx.scale(K, K); ctx.translate(-REF[0] * k, -REF[1] * k); } else if (q.T) { ctx.translate(q.T.cx * k, q.T.cy * k); ctx.scale(q.T.s, q.T.s); ctx.translate(-q.T.ax * k, -q.T.ay * k); } if (X.crop) ctx.drawImage(im, (X.crop[0] + q.dx) * k, (X.crop[1] + q.dy) * k, X.crop[2] * k, X.crop[3] * k); else ctx.drawImage(im, q.dx * k, q.dy * k, W, H); ctx.restore(); } }
    return r; })(drawFx);

  // ---------- 真身（P5）倒下演出：跟配音等长 ----------
  // 12-11 作者 / 录全程的同事：倒下配音 yws_death 长 10.3 秒，原来消散 + 字幕只有约 4 秒，之后空场只剩声音在念。→ 演出拉到和配音等长，不改画面内容只改时序：
  //   倒下后先照常播待机循环（24fps 原帧，不慢放、不抽帧），身后光轮 / 环身光在 DV.aura 秒内慢慢散掉；等待机循环走到接缝（待机末帧 → death 第 1 帧，两帧对齐）
  //   再原速播 death，让消散的收尾对上配音末尾；字幕按配音里的停顿分三句出（时间点量自 r657/vo/yws_death.mp3 的静音段：1.02–2.86 / 3.92–6.23 / 7.23–8.62 秒）。
  //   配音真正开口的时刻从 R657.LOG 的 vo+ 记录取（r657 让倒下台词插队，正常就是倒下那一帧）；没有这条配音（R657 没载入）就照旧约 4 秒。演完才出胜利结算（下面 endBattle 等 deathEnd）。
  const DV = { segs: [[0, 2.7, '散了吧……'], [2.86, 6.05, '都散了吧。'], [6.23, 10.95, '……原来站着的人，是这个样子。']], aura: 5 };
  function dvDur() { try { const v = window.R657 && R657.D && R657.D.vo && R657.D.vo.yws_death; return v && v[2] > 5 ? v[2] : 0; } catch (e) { return 0; } }
  function dvStart(t0) { try { const L = R657.LOG; for (let i = L.length - 1; i >= 0; i--) if (L[i][0] === 'vo+' && L[i][1] === 'yws_death') return L[i][2] >= t0 - .3 ? L[i][2] : 0; } catch (e) {} return 0; }
  function deathTick(u, s, F, t) { const D = s.dth, dc = clipOf(F, 'death'), ci = clipOf(F, 'idle');
    if (!D.tv) { D.tv = dvStart(D.t0) || (t - D.t0 > 3 ? D.t0 : 0); if (!D.tv) return; }
    if (s.clip === 'death') { D.ts = s.t0; return; }
    if (s.clip !== 'idle') { curFrame(u); if (s.clip !== 'idle') return; }   // 倒下时正在受击 / 出招：等这段播完回到待机
    if (D.plan == null || D.pt0 !== s.t0) { const want = D.tv + D.dur - dc.n / FPS - .1, P = ci.n / FPS; D.pt0 = s.t0; D.plan = s.t0 + Math.ceil((Math.max(t, want - .7) - s.t0) / P - 1e-6) * P; }   // death 起播 = 不早于「配音末尾 − death 时长 − 0.8 秒」的第一个待机接缝
    if (t >= D.plan - 1e-4) { D.ts = D.plan; s.clip = 'death'; s.t0 = D.plan; s.deathEnd = Math.max(D.plan + dc.n / FPS + .5, D.tv + D.dur + .4); } }

  // ---------- 画首领 ----------
  try { Object.defineProperty(IMG, '__r651_none', { get() { return undefined; }, configurable: true }); } catch (e) {}
  function initUnit(u) { if (u._yws) return; u._yws = 1; u._r377k = .4; u._mkP = ['yws1', 'yws2', 'yws3', 'yws4', 'yws5']; u._r377 = 'yws'; u.ai = u.ai || AI; u.h = 380; }
  drawUnit = (orig => function (u) {
    if (!isYws(u) || !IX) return orig.apply(this, arguments);
    initUnit(u); const s = ST(u);
    if (typeof battle !== 'undefined' && battle && battle._r651lay !== battle) { battle._r651lay = battle; battle._r627lay = 1; u.x = FOOT[0]; u.y = FOOT[1]; s.form = segOf(u); s.clip = 'idle'; }   // 首领站画面中后方偏左（Codex 参考站位）
    preload(s.form);
    if (u.alive) { const seg = segOf(u); if (seg > s.form && !s.trans) s.pend = seg; }
    const F = form(s.form), dx = u.x + (u.ox || 0) - REF[0], dy = u.y + (u.oy || 0) - REF[1], t = now();
    // 死亡：有 death 动作就播，没有就当前姿势淡出
    if (!u.alive && !s.dead) { s.dead = t; const dc = clipOf(F, 'death'), vd = dc && s.form === 4 ? dvDur() : 0;
      if (vd) { s.dth = { t0: t, tv: 0, ts: 0, dur: vd }; s.deathEnd = t + 30; }   // 真身倒下：演出跟配音走（见 deathTick），deathEnd 等 death 起播时再定
      else { s.dth = null; if (dc) { play(u, 'death'); s.t0 = now() - 1e-4; } s.deathEnd = t + (dc ? dc.n / FPS + .5 : 1.4); } }
    if (!u.alive && s.dth) { if (!s.dth.ts) deathTick(u, s, F, t); try { if (typeof battle !== 'undefined' && battle) battle._cineHide = true; } catch (er) {} }   // 倒下演出期间收起顶栏「××行动中」（同大招演出）
    if (u.alive) { s.dead = 0; if (s.dth) s.dth = null; if (u.hurt > .6 && s.clip === 'idle' && clipOf(F, 'hit') && !s.hitLock) { play(u, 'hit'); s.t0 = now() - 1e-4; s.hitLock = 1; }   /* 受击在画这一帧时起播：这一帧就画受击第 1 帧，不重复 */ if (u.hurt < .2) s.hitLock = 0; }
    if (u.alive) { const keep = u.key; u.key = '__r651_none'; try { orig.apply(this, arguments); } finally { u.key = keep; } }   // 影子、血条、名字照旧
    const TR = s.trans && s.trans.T && s.trans.T.mode === 'actor' && !s.trans.pre ? s.trans : null;
    if (TR) { const T = TR.T, f = Math.max(0, Math.min(T.n - 1, Math.floor((t - TR.t0) * FPS + 1e-6))), tim = img('trans/' + TR.k + '/' + pad(f + 1) + '.webp') || TR.lim;   // 变身演出顶替本体（同一位置、同一大小，首尾帧对齐前后形态待机）
      const ra = Math.max(0, 1 - f / 10), F0 = form(TR.fi); if (ra > 0 && F0) ringBack(u, F0, TR.fi, t, ra);   // R667 素材里不带光轮 / 脚下阵：头 10 帧让上一形态的光轮淡出，免得一下没了
      if (tim) { TR.lim = tim; const q = T.n > 1 ? f / (T.n - 1) : 1, A = T.a, B = T.b, k = A[0] + (B[0] - A[0]) * q, ox = A[1] + (B[1] - A[1]) * q, oy = A[2] + (B[2] - A[2]) * q, c = T.crop;
        ctx.save(); ctx.drawImage(tim, u.x + (u.ox || 0) + (ox + (c[0] - T.anchor[0]) * k) * K, u.y + (u.oy || 0) + (oy + (c[1] - T.anchor[1]) * k) * K, c[2] * k * K, c[3] * k * K); ctx.restore(); }
      if (ra > 0 && F0) ringFront(u, F0, TR.fi, t, ra); s.ringIn = t;
      return; }
    if (SKA && SKA.u === u && SKA.hide && SKA.f >= SKA.hide[0] && SKA.f <= SKA.hide[1]) return;
    if (s.trans && s.trans.pre) { s.clip = 'idle'; s.t0 = t - (s.trans.ff + .5) / FPS; }   // 变身素材还没拉完：停在变身前那一帧待机等着
    let im = null, x, y, w, h, sy = 1;
    if (F.anim) { const fr = curFrame(u); s.shown = fr.k + ':' + (fr.f + 1); if (fr.c) { im = img(frPath(F, fr.k, fr.f)); const P = F.place, S = F.anim.scale, c = fr.c.crop;
        if (!im && s.last && s.last.F === F) ({ im, x, y, w, h } = s.last); else if (im) { x = P.x0 + c[0] / S * P.s; y = P.y0 + c[1] / S * P.s; w = c[2] / S * P.s; h = c[3] / S * P.s; } } }
    if (!im && F.pose) { im = img(F.id + '/pose.webp'); const p = F.pose; x = p.x; y = p.y; w = p.w; h = p.h; sy = 1 + Math.sin(t * 2.1) * .011; }   // 静图顶着：轻呼吸
    if (!im) { if (u.alive) { const keep = u._mkP; u._mkP = ['yinwushe_f1', 'yinwushe_f2', 'yinwushe_f3']; try { return orig.apply(this, arguments); } finally { u._mkP = keep; } } return; }
    if (F.anim && im) s.last = { F, im, x, y, w, h };
    const fade = !u.alive ? Math.max(0, Math.min(1, (s.deathEnd - t) / .6)) : 1, rin = (s.ringIn ? Math.max(0, Math.min(1, (t - s.ringIn) / .6)) : 1) * (!u.alive && s.dth ? Math.max(0, 1 - (t - s.dth.t0) / DV.aura) : 1); ringBack(u, F, s.form, t, fade * rin);   // 变身完新形态的光轮 0.6 秒淡入
    ctx.save(); if (!u.alive) ctx.globalAlpha *= fade;
    if (u.hurt > .5) ctx.filter = 'brightness(1.6)';
    const X0 = u.x + (u.ox || 0) + (x - REF[0]) * K, B0 = u.y + (u.oy || 0) + (y + h - REF[1]) * K; ctx.drawImage(im, X0, B0 - h * K * sy, w * K, h * K * sy); ctx.restore(); ringFront(u, F, s.form, t, fade * rin);
    if (F.anim && u.alive) { const ci = F.anim.clips.idle.crop, S0 = F.anim.scale, P0 = F.place; u.h = Math.round((REF[1] - (P0.y0 + ci[1] / S0 * P0.s)) * K * .92); }   // r377 光、血条按这一形态实际身高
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
    // R702（P2 新剑环）：P2 的出招由 r702 接手（去旧剑本体 + 剑环配合光层）。在 AI 入口直接问它，不在外面给 e.ai 套包装（套包装没带标记会被 r684 / r693 反复再包，爆栈）
    if (window.R702 && R702.ai) { const r7 = await R702.ai(e, b); if (r7 !== undefined) return r7; }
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
    if (SKX && SKX[F.id + '_' + k]) return skCast(e, b, F, k, c);   // R661 全屏技能
    const all = /全/.test(c.target || '') , hs = (b.heroes || [b.P]).filter(u => u.alive), tgt = all ? null : hs.slice().sort((a, c) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(c.x - FEET[0][0], c.y - FEET[0][1]))[0];   // 单体招的整屏特效从首领手里飞向参考站位（叶孤星），所以打离那里最近的人，特效不用挪
    await toSeam(e, k); if (k !== 'attack') floatText(e.x + 40, e.y - 345, c.name || k, '#d9b8ff', 56, 1.2, BRUSH);
    play(e, k); if (c.fx) startFx(c.fx, e, tgt, (c.fxDelay || 0) / FPS); else if (!(F.id === 'p5' && start663(k, tgt))) startFx(F.id + '_' + k, e, /自/.test(c.target || '') ? 'self' : tgt); e.pose = 'cast';
    if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    const self = /自/.test(c.target || ''), hits = c.hits && c.hits.length > 1 ? c.hits : [c.hit];
    for (let hi = 0; hi < hits.length; hi++) { await waitFrame(e, k, hits[hi] - 1); if (ST(e).clip !== k) break;   // 多段命中（寒月七剑七剑）按帧号分摊伤害
      if (self) { const hp = Math.round(e.maxhp * .03); e.hp = Math.min(e.maxhp, e.hp + hp); floatText(e.x, e.y - 300, '+' + hp, '#9dffb0', 40); S.shake = 6; }
      else if (all) { for (const P of hs) { hurt(e, P, .72 * (c.m || 1) / hits.length); if (c.mpDrain && !hi && P.alive && P.maxmp && P.mp) { const d = Math.round(P.maxmp * c.mpDrain); P.mp = Math.max(0, P.mp - d); floatText(P.x, P.y - P.h - 40, '灵力 -' + d, '#9fb0ff', 28); } } S.shake = hi ? 6 : 14; } else { hurt(e, tgt, (c.m || (k === 'attack' ? 1 : 1.5)) / hits.length); S.shake = c.m > 1.8 ? 16 : 9; }
      if (typeof playSnd === 'function' && (!hi || hi === hits.length - 1)) playSnd('sfx_boom', .6); }
    await waitFrame(e, k, c.n); e.pose = null; await sleep(120); return true;
  }

  // ---------- 转阶段（阻塞战斗）----------
  // 作者 12-10「变身太快」→ Codex R667 加长版：四段各 100 帧、24fps 原速（约 4.2 秒）：1–20 帧蓄势、21–76 变化、77–100 亮相（第 80 帧光爆，聚能 / 冲击波都画在素材里）。
  //   代码这边只配合：素材没拉完前首领定在当前待机帧等着；蓄势段地面轻震、画面压暗（人物不暗），第 80 帧光爆时震屏 + 一下淡闪光，亮相段压暗退掉；
  //   末帧 = 新形态待机第 1 帧（Codex 核过投影差 0），直接接新形态待机。台词照常念完再开打（r657 holding）。
  async function runTrans(u) { const s = ST(u), b = battle, fi = s.form, T = IX.trans['t' + (fi + 1)], st0 = b.state; b.state = 'yws';
    const actor = T && T.mode === 'actor'; let ff = 0; { const c = clipOf(form(fi), 'idle'); if (c && s.clip === 'idle') ff = Math.max(0, Math.floor((now() - s.t0) * FPS + 1e-6)) % c.n; }
    s.trans = { t0: now(), T, k: 't' + (fi + 1), fi, pre: actor ? now() : 0, ff };
    FXQ.length = 0;
    if (actor) { const p0 = now(); while (!readyList(wantTrans(fi)) && now() - p0 < 6) await nextFrame(); s.trans.pre = 0; }
    if (T) { for (let i = 0; i < 120 && !readyList(wantTrans(fi)); i++) await sleep(50); s.trans.t0 = now(); const dur = T.n / FPS; let swapped = false;
      let burst = false; while (now() - s.trans.t0 < dur) { const f = (now() - s.trans.t0) * FPS; if (T.burst && !burst && f >= T.burst - 1) { burst = true; S.flash = .35; S.flashColor = '#fff4e6'; S.shake = 16; } if (!swapped && now() - s.trans.t0 > dur * (T.swap || .5)) { swapped = true; s.form = fi + 1; s.clip = 'idle'; s.t0 = now(); } await nextFrame(); }
      s.form = fi + 1; if (T.mode === 'actor') { s.clip = 'idle'; s.t0 = now(); s.trans = { t0: s.trans.t0, T: null, k: s.trans.k, fi, hold: now(), line: T.line || IX.lines[s.trans.k], tl: dur }; const h0 = now(); while (now() - h0 < 1.3) await nextFrame(); } }
    else { const t0 = now(); s.trans.t0 = t0; while (now() - t0 < 1.5) { if (now() - t0 > .7 && s.form === fi) { s.form = fi + 1; s.clip = 'idle'; s.t0 = now(); S.shake = 14; } await nextFrame(); } }
    if (!(s.trans && s.trans.hold)) { s.clip = 'idle'; s.t0 = now(); } s.trans = null; s.pend = segOf(u) > s.form ? segOf(u) : 0;
    release(fi); const F = form(s.form); floatText(u.x + 40, u.y - 360, F.name, '#e6c2ff', 46, 1.4, BRUSH);
    if (battle === b && b.state === 'yws') b.state = st0 === 'yws' ? 'run' : 'run'; }
  drawBattle = (orig => function () { const r = orig.apply(this, arguments); const b = typeof battle !== 'undefined' && battle; if (!b || !IX) return r;
    const u = b.enemies.find(isYws); if (!u) return r; const s = ST(u);
    if (s.pend > s.form && !s.trans && u.alive && b.state === 'run' && !dialog && !sysPanel) { runTrans(u); }
    if (s.trans) drawTrans(s); else if (!u.alive && s.dead && now() < s.deathEnd && IX.lines.death && s.form === 4) {
      if (s.dth) { const el = s.dth.tv ? now() - s.dth.tv : -1; for (const g of DV.segs) if (el >= g[0] && el < g[1]) sub(g[2], Math.max(0, Math.min(1, (el - g[0]) * 4, (g[1] - el) * 4))); }   // 字幕分三句跟着配音出
      else sub(IX.lines.death, Math.min(1, (now() - s.dead) * 2)); }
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
    if (win && u && u._r651) { const w0 = now(); while ((!u._r651.dead || now() < u._r651.deathEnd) && now() - w0 < 20) await nextFrame(); }   // 12-11：按时间等（原来最多等 400 帧，60 帧屏上不到 7 秒，盖不住拉长后的倒下演出）
    return orig.apply(this, arguments); })(endBattle);


  // ================= R661 · 全屏技能（Codex R661：每招 bg 底景 / fx 主特效 / fg 前景三层 1280×720 序列 + 书法招名）+ 第六层新战场 =================
  // 叠放：战场背景 → 技能 bg（drawFx(0) 最前）→ 人物 → 龙柱遮挡 → 技能 fx → 技能 fg → 书法招名 → 界面。
  // 时间轴：特效从自己第 0 帧起播，人物招式在「特效第一个命中帧 − 人物命中帧」处起手，两边命中对齐；人物收招回待机，特效独立播完。
  // 命中帧多段按 sk.json 的 hits 逐段结算；震屏 / 闪白按表；单体招 fx、fg 整层挪到目标脚下（bg 不挪）。
  // 内存：只在出招时按帧往前拉 12 帧、播过的帧立即放掉（P5 一招 136 帧 × 3 层，整段留着手机吃不消）。
  // 作者 12-10：不要整屏换景的 R661 大招，技能特效用回 R639 那套（只修群体招盖住三人）。R661 文件留着，USE661 打开才用。
  const USE661 = false; let SKX = null; if (USE661) fetch('r651/sk/index.json' + V).then(r => r.json()).then(j => { SKX = j; }).catch(() => {});
  const SKC = {}; let SKA = null;
  const p3 = n => String(n).padStart(3, '0');
  const skP = (key, L, f) => 'sk/' + key + '/' + L + '/' + p3(f) + '.webp';
  function skImg(p, mk) { let im = SKC[p]; if (!im && mk) { im = SKC[p] = new Image(); im.decoding = 'async'; im.src = 'r651/' + p + V; } return im && im.complete && im.naturalWidth ? im : null; }
  function skWant(key, a, b) { const J = SKX[key]; let ok = true; for (const L of ['bg', 'fx', 'fg']) { const B = J.L[L]; for (let f = Math.max(0, a); f <= Math.min(J.n - 1, b); f++) if (B[f] && !skImg(skP(key, L, f), 1)) ok = false; } if (!skImg('sk/' + key + '/cal.webp', 1)) ok = false; return ok; }
  function skDrop(key, below) { const pre = 'sk/' + key + '/'; for (const p in SKC) if (p.startsWith(pre) && !p.endsWith('cal.webp') || (below == null && p.startsWith(pre))) { const f = +p.slice(-8, -5); if (below == null || f < below) { const im = SKC[p]; if (im) im.src = ''; delete SKC[p]; } } }
  const skF = A => Math.floor((now() - A.t0) * FPS + 1e-6);
  // 第六层战场：P1–P4 冥府金銮殿，P5 不散朝·血月（变身时 1 秒换过去）；龙柱遮挡层画在人物前，技能底景盖住殿景时跟着淡掉
  const BGI = {}; ['hall', 'blood', 'hall_fg', 'blood_fg'].forEach(k => { const im = new Image(); im.decoding = 'async'; im.src = 'r651/bg/' + k + '.webp' + V; BGI[k] = im; });
  let BGJ = null; fetch('r651/bg/bg.json' + V).then(r => r.json()).then(j => { BGJ = j; }).catch(() => {});
  const okI = im => im && im.complete && im.naturalWidth;
  const BGS = { blood: 0, t: 0 };
  function bgTick(b, u) { const s = ST(u), want = s.form >= 4 ? 1 : 0, t = now(); if (!BGS.b || BGS.b !== b) { BGS.b = b; BGS.blood = want; BGS.t = t; }
    const d = want - BGS.blood; BGS.blood += Math.sign(d) * Math.min(Math.abs(d), Math.max(0, t - BGS.t) / 1.0); BGS.t = t;
    const k = BGS.blood >= 1 ? 'blood' : 'hall'; if (okI(BGI[k])) { IMG.__r651bg = BGI[k]; b.cfg.bg = '__r651bg'; } }
  function skBgAlpha() { if (!SKA) return 0; const B = SKA.J.L.bg[SKA.f]; return B ? (SKA.J.ba ? SKA.J.ba[SKA.f] : 1) : 0; }
  function drawPillars() { const b = typeof battle !== 'undefined' && battle; if (!b || b.cfg.bg !== '__r651bg' || !BGJ) return; const a = 1 - skBgAlpha(); if (a <= .01) return; const k = W / 1280;
    ctx.save(); for (const [nm, al] of [['hall_fg', 1 - BGS.blood], ['blood_fg', BGS.blood]]) { if (al <= .01 || !okI(BGI[nm])) continue; const c = BGJ[nm]; ctx.globalAlpha = a * al; ctx.drawImage(BGI[nm], c[0] * k, c[1] * k, c[2] * k, c[3] * k); } ctx.restore(); }
  function skLayer(A, L) { const B = A.J.L[L][A.f]; if (!B) return; const im = skImg(skP(A.key, L, A.f)) || (A.last[L] && A.last[L].f === A.f - 1 ? A.last[L].im : null); if (!im) return; A.last[L] = { im, f: A.f };
    const k = W / 1280, mv = L !== 'bg'; ctx.drawImage(im, (B[0] + (mv ? A.dx : 0)) * k, (B[1] + (mv ? A.dy : 0)) * k, B[2] * k, B[3] * k); }
  function skCal(A) { const [a, z] = A.J.cal, f = A.f; if (f < a || f > z) return; const im = skImg('sk/' + A.key + '/cal.webp'); if (!im) return; const t = (now() - A.t0) * FPS;
    const al = Math.max(0, Math.min(1, (t - a) / 3, (z + 1 - t) / 3)); const k = W / 1280; ctx.save(); ctx.globalAlpha = al; ctx.drawImage(im, 24 * k, 60 * k, 460 * k, 144 * k); ctx.restore(); }
  function skTick(A) { const f = skF(A); if (f === A.f) return; const f0 = A.f; A.f = f;
    for (let g = f0 + 1; g <= f; g++) { for (const q of A.J.shake) if (q[0] === g) A.sh = { v: q[1], end: g + q[2] }; if (A.J.flash.includes(g)) { S.flash = A.J.name === '血月坠落' ? .25 : .5; S.flashColor = '#ffffff'; } }
    if (A.sh && f <= A.sh.end) S.shake = Math.max(S.shake || 0, A.sh.v); else A.sh = null;
    if (A.kneel) { const K = A.kneel; let y = 0; for (let i = 0; i < K.length - 1; i++) if (f >= K[i]['帧'] && f <= K[i + 1]['帧']) { const q = (f - K[i]['帧']) / Math.max(1, K[i + 1]['帧'] - K[i]['帧']); y = K[i]['脚底下移像素'] + (K[i + 1]['脚底下移像素'] - K[i]['脚底下移像素']) * q; }
      for (const h of (battle.heroes || [])) if (h.alive) h.oy = y; }
    if (f < A.J.n) { skWant(A.key, f, f + 12); skDrop(A.key, f - 1); } }
  drawFx = (orig => function (layer) { const L = layer || 0; const b = typeof battle !== 'undefined' && battle;
    if (SKA && (!b || SKA.b !== b)) { skDrop(SKA.key); SKA = null; }
    if (L === 0 && b) { const u = b.enemies && b.enemies.find(isYws); if (u && IX) bgTick(b, u);
      if (BGS.b === b && BGS.blood > 0 && BGS.blood < 1 && okI(BGI.blood)) { ctx.save(); ctx.globalAlpha = BGS.blood; ctx.drawImage(BGI.blood, 0, 0, W, H); ctx.restore(); }
      if (SKA) { skTick(SKA); skLayer(SKA, 'bg'); } }
    if (L === 1 && b) drawPillars();
    const r = orig.apply(this, arguments);
    if (L === 1 && SKA) { skLayer(SKA, 'fx'); skLayer(SKA, 'fg'); skCal(SKA); }
    return r; })(drawFx);
  async function skWaitF(A, f) { for (let i = 0; i < 2400; i++) { if (SKA !== A || skF(A) >= f) return; await nextFrame(); } }
  async function skCast(e, b, F, k, c) {
    const key = F.id + '_' + k, J = SKX[key], s = ST(e), hs = (b.heroes || [b.P]).filter(u => u.alive);
    const self = /自/.test(c.target || ''), single = !self && J.anchor && typeof J.anchor[0] === 'number', per = !self && !single && J.anchor && Array.isArray(J.anchor[0]) && J.hits.length > 1 && J.hits.length === J.anchor.length;
    const near = (P) => hs.slice().sort((a, c2) => Math.hypot(a.x - P[0], a.y - P[1]) - Math.hypot(c2.x - P[0], c2.y - P[1]))[0];
    const tgt = single ? near(FEET[0]) : null; let dx = 0, dy = 0; if (tgt) { dx = tgt.x - FEET[0][0]; dy = tgt.y - FEET[0][1]; }
    for (let i = 0; i < 60 && !skWant(key, 0, 12); i++) await sleep(50);   // 先拉前 13 帧
    const lead = (J.hits[0] || 0) - (c.hit || 1), ci = clipOf(F, 'idle'), wantI = ((c.from || 0) - 1 + ci.n) % ci.n;
    const seam = lead > 0 ? ((wantI - lead - 1) % ci.n + ci.n) % ci.n : wantI;   // 人物先起手（lead≤0）时特效往后推   // 特效先起：让人物起手那一刻正好走到待机接缝
    for (let i = 0; i < 80 && s.clip === 'idle'; i++) { if (Math.floor((now() - s.t0) * FPS + 1e-6) % ci.n === seam) break; await nextFrame(); }
    const A = SKA = { key, J, b, u: e, t0: now() + (.5 + Math.max(0, -lead - 1)) / FPS, f: -1, dx, dy, last: {}, hide: J.name === '蜕鳞' ? [1, 76] : null, kneel: J['我方受击关键帧'] || null };
    e.pose = 'cast'; if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    const startChar = (async () => { if (lead > 0) await skWaitF(A, lead); play(e, k); })();
    const mult = k === 'attack' ? 1 : 1.5;
    for (let hi = 0; hi < J.hits.length; hi++) { await skWaitF(A, J.hits[hi]); if (SKA !== A) break;
      if (self) { const hp = Math.round(e.maxhp * .03 / J.hits.length); e.hp = Math.min(e.maxhp, e.hp + hp); floatText(e.x, e.y - 300, '+' + hp, '#9dffb0', 40); }
      else if (single) { if (tgt && tgt.alive) hurt(e, tgt, mult / J.hits.length); else { const t2 = hs.find(h => h.alive); if (t2) hurt(e, t2, mult / J.hits.length); } }
      else if (per) { const P = near(J.anchor[hi]); if (P && P.alive) hurt(e, P, .9); }
      else for (const P of hs) if (P.alive) hurt(e, P, .72 / J.hits.length);
      if (typeof playSnd === 'function' && (!hi || hi === J.hits.length - 1)) playSnd('sfx_boom', .6); }
    await startChar; await skWaitF(A, J.n);
    if (A.kneel) for (const h of (b.heroes || [])) h.oy = 0;
    if (SKA === A) { SKA = null; skDrop(key); } e.pose = null; await sleep(120); return true; }
  // 录屏用：等当前技能接下来几帧解码好（不走定时器，虚拟时钟下也能等）
  function skNext() { const A = SKA; if (!A) return Promise.resolve(); const L = []; const f = Math.max(0, skF(A));
    for (const Ly of ['bg', 'fx', 'fg']) for (let g = f; g <= Math.min(A.J.n - 1, f + 3); g++) if (A.J.L[Ly][g]) { skImg(skP(A.key, Ly, g), 1); const im = SKC[skP(A.key, Ly, g)]; if (im && !(im.complete && im.naturalWidth)) L.push(im.decode().catch(() => {})); }
    return Promise.all(L); }

  // ================= R663 · 殷无赦专属脚下阵 / 身后光轮（五形态）+ P3–P5 环身光效（48 帧循环）+ P5 四招豪华版特效 =================
  // 画序（Codex 定）：光轮 halo → 环身后层 back → 脚下阵 seal → 本体 → 环身前层 front。有了专属阵和光轮，r377 通用紫圈对殷无赦关掉（_r377k = 0）。
  // 光轮绕图心慢转 + 呼吸；脚下阵在圆形空间里慢转再压回椭圆（P2 七剑插地，剑柄要朝上，不转只呼吸）。坐标都按 Codex 参考站位给，画时同人物一起换算到新脚底 ×K。
  let SH = null, AU = {}, F6 = null;
  // 作者 12-10：P1 金色光轮 / 脚下阵像金圈把人框住 → 改滤色混合、约 45% 透明、光轮缩小 15%（P4 前层冥焰试过调淡，作者要原强度）
  // 12-10 作者：P5 白龙光轮要原强度（不再压 45%）；七剑要回来 → 从环身后层抠出的纯七剑层 aura/p5/swords（不含血月、阴将，r666 自己画月和兵），只在 r666 关掉后层时补画
  const RLOOK = { p1: { op: 'screen', a: .45, hs: .85 } };
  fetch('r651/aura/sealhalo.json' + V).then(r => r.json()).then(j => { SH = j; }).catch(() => {});
  for (const pid of ['p3', 'p4', 'p5']) fetch('r651/aura/' + pid + '/aura.json' + V).then(r => r.json()).then(j => { AU[pid] = j; }).catch(() => {});
  fetch('r651/fx663/index.json' + V).then(r => r.json()).then(j => { F6 = j; }).catch(() => {});
  const sc2 = (u, px, py) => [u.x + (u.ox || 0) + (px - REF[0]) * K, u.y + (u.oy || 0) + (py - REF[1]) * K];
  function auraLayer(u, F, L, t, a) { const A = AU[F.id]; if (!A || !A[L] || !F.anim) return; const f = Math.floor(t * FPS) % A[L].n, im = img('aura/' + F.id + '/' + L + '/' + pad(f + 1) + '.webp') || (u._auL && u._auL[F.id + L]); if (!im) return; (u._auL || (u._auL = {}))[F.id + L] = im;
    const c = A[L].crop, P = F.place, S0 = F.anim.scale, [x, y] = sc2(u, P.x0 + c[0] / S0 * P.s, P.y0 + c[1] / S0 * P.s); ctx.save(); ctx.globalAlpha *= a * ((RLOOK[F.id] || {})[L] || 1); ctx.drawImage(im, x, y, c[2] / S0 * P.s * K, c[3] / S0 * P.s * K); ctx.restore(); }
  function ringBack(u, F, fi, t, a) { if (!SH || s663off) return; const E = SH[F.id]; u._r377k = 0; if (!E) return;
    { const im = img('aura/' + F.id + '_halo.webp'); if (im) { const LK = RLOOK[F.id] || {}, [cx, cy] = sc2(u, E.halo.pos[0], E.halo.pos[1]), d = E.halo.size[0] * K * (LK.hs || 1) * (1 + Math.sin(t * 1.7) * .02); ctx.save(); ctx.globalAlpha *= a * (LK.a || .92); if (LK.op) ctx.globalCompositeOperation = LK.op; ctx.translate(cx, cy); ctx.rotate(t * .12); ctx.drawImage(im, -d / 2, -d / 2, d, d); ctx.restore(); } }
    auraLayer(u, F, 'back', t, a); if (F.id === 'p5' && AU.p5 && AU.p5.swords && AU.p5.back && AU.p5.back.n <= 1) auraLayer(u, F, 'swords', t, a);
    { const im = img('aura/' + F.id + '_seal.webp'); if (im) { const [cx, cy] = sc2(u, E.seal.pos[0], E.seal.pos[1]), w = E.seal.size[0] * K, h = E.seal.size[1] * K, br = .85 + Math.sin(t * 1.9) * .08, LK = RLOOK[F.id] || {}; ctx.save(); ctx.globalAlpha *= a * br * (LK.a ? LK.a / .92 : 1); if (LK.op) ctx.globalCompositeOperation = LK.op; ctx.translate(cx, cy);
        if (F.id === 'p2') ctx.drawImage(im, -w * E.seal.anc[0], -h * E.seal.anc[1], w, h); else { ctx.scale(1, h / w); ctx.rotate(t * .08); ctx.drawImage(im, -w / 2, -w / 2, w, w); } ctx.restore(); } } }
  function ringFront(u, F, fi, t, a) { if (!SH || s663off) return; auraLayer(u, F, 'front', t, a); }
  let s663off = false;
  function want663(F) { const L = []; if (!F) return L; if (SH && SH[F.id]) L.push('aura/' + F.id + '_halo.webp', 'aura/' + F.id + '_seal.webp'); const A = AU[F.id]; if (A) for (const Ly of ['back', 'front', 'swords']) if (A[Ly]) for (let f = 0; f < A[Ly].n; f++) L.push('aura/' + F.id + '/' + Ly + '/' + pad(f + 1) + '.webp');
    if (F.id === 'p5' && F6) for (const k in F6) for (const Ly of ['back', 'front']) F6[k][Ly].forEach((b, f) => { if (b) L.push('fx663/' + k + '/' + Ly + '/' + pad(f + 1) + '.webp'); }); return L; }
  // P5 四招：back 画在人物后（drawFx 0），front 画在人物前（drawFx 1）；单体招按目标选 Codex 给的三套落点（叶孤星 / 云霆 / 林雪）
  const F6Q = [];
  function start663(k, target) { if (!F6) return false; let key = k; if (k === 'attack' && target) { if (/云霆/.test(target.name || '')) key = 'attack_yt'; else if (/林雪/.test(target.name || '')) key = 'attack_lx'; } if (!F6[key]) return false; F6Q.push({ key, t0: now() + LAG('p5_' + k) }); return true; }
  function draw663(L) { const t = now(); for (let i = F6Q.length - 1; i >= 0; i--) { const q = F6Q[i], X = F6[q.key], f = Math.floor((t - q.t0) * FPS + 1e-6); if (f >= X.n) { if (L === 1) F6Q.splice(i, 1); continue; } if (f < 0) continue;
      const b = X[L ? 'front' : 'back'][f]; if (!b) continue; const im = img('fx663/' + q.key + '/' + (L ? 'front' : 'back') + '/' + pad(f + 1) + '.webp'); if (!im) continue; const k = W / 1280;
      ctx.drawImage(im, (X.org[0] + b[0]) * k, (X.org[1] + b[1]) * k, b[2] * k, b[3] * k); } }
  drawFx = (orig => function (layer) { const L = layer || 0; if (L === 0 && F6Q.length && typeof battle !== 'undefined' && battle) draw663(0); const r = orig.apply(this, arguments); if (L === 1 && F6Q.length && typeof battle !== 'undefined' && battle) draw663(1); return r; })(drawFx);
  // ---------- 变身时画面压暗（背景之上、人物之下）+ 蓄势段地面轻震 ----------
  drawFx = (orig => function (layer) { const L = layer || 0; const r = orig.apply(this, arguments);
    try { const b = typeof battle !== 'undefined' && battle; if (!b || !IX || L !== 0) return r; const u = b.enemies && b.enemies.find(isYws); const s = u && u._r651, tr = s && s.trans; if (!tr || !tr.T || tr.T.mode !== 'actor') return r;
      const f = tr.pre ? 0 : (now() - tr.t0) * FPS, A = tr.T.acts || {}, a1 = (A['蓄势'] || [1, 20])[1], a2 = (A['亮相'] || [77, 100])[0], n = tr.T.n;
      const dim = .4 * Math.max(0, Math.min(1, f / a1, (n - f) / Math.max(1, n - a2)));
      if (!tr.pre && f < a1) S.shake = Math.max(S.shake || 0, 1.5 + 4 * f / a1);
      if (dim > .005) { ctx.save(); ctx.fillStyle = 'rgba(8,2,18,' + dim.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    } catch (e) {} return r; })(drawFx);
  window.R651 = { r663: () => ({ SH, AU, F6 }), skx: () => SKX, ska: () => SKA, skNext, skWant, force: [], play, ix: () => IX, st: u => ST(u), ready: () => { const b = typeof battle !== 'undefined' && battle, u = b && b.enemies.find(isYws); return !!IX && (!u || readyList(want(ST(u).form))); },
    readyForm: i => !!IX && readyList(want(i)) && (i < 1 || readyList(wantTrans(i - 1))),
    readyAll: () => { if (!IX) return false; let ok = true; for (let i = 0; i < 5; i++) { if (!readyList(want(i))) ok = false; if (!readyList(wantTrans(i))) ok = false; } return ok; } };
})();
