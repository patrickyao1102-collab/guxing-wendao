// ================= R702 · 殷无赦 P2「御驾·亲征」换 Codex R698 A 版剑环（剑尖朝外，整齐转动的七剑环）（只进测试版）=================
// 作者 12-11：P2 建模帅，但身边的旧剑不搭 → 要 P5 那种整齐转动的剑环。素材：Codex交付/R698_殷无赦P2剑环（A_剑尖朝外 / 待机共用 / 动作_v1 / 五拍_v2）
//   → 在 Mac 上处理成 r702/（光层按非黑框裁剪、软光半分辨率、webp；meta.json 记每张图在 Codex 舞台上的框）：
//   i/   待机：body.webp = R694 去旧剑静态本体；rb / rf = 剑环后层 / 前层 0000–0095（96 帧一圈，每帧 3.75°）；jz = 剑阵、dj = 手持帝剑（各 48 帧，按 96 帧计数模 48 取）
//   t/   五拍 v2 第 95–156 帧（文件 94–155）的 帝剑 / 剑阵 / 剑环后 / 剑环前 + 按 v2 光层重烘的泛光 bl/ → r698 在这几帧不再画 v1 的七剑扇形，改画这里（定势 133–156 扇形收成剑环，末帧 = 剑环 0000）
//   a/<招>/  attack 飞剑直刺 / skill1 寒月七剑 / skill2 剑冢 / skill3 无赦 / hit 受击：b = 去旧剑本体（原裁框，Codex 舞台上 bodyXY / bodySize）；rb / rf = 剑环后 / 前层（飞出去的剑已抠掉）；
//        sp = 飞剑（每帧一张拼图：离环 → 命中 → 归位的剑 + 飞行拖光，记剑心、所在环槽、目标、走到目标的比例 w）；g = 招式光（寒月 / 剑冢 / 漩涡）；hY / hL / hT = 叶孤星 / 林雪 / 云霆 逐人命中光
//   pp/  P2→P3 变身开头：b = 第 1–39 帧去旧剑本体 + 原光效合成（同 r651 trans/t2 裁框，直接顶替），rb / rf = 剑环收向掌心消散（第 1–19 帧）；第 40 帧起 Codex 沿用原本体 → 接原 R667 t2。
// 坐标：Codex 舞台（脚锚 326,504）→ 屏幕 = 首领脚底 + (57,1) + (p − 脚锚) × 1.0135（同 r698 的配准：静态本体对上游戏 P2 旧待机）。
//   Codex 的动作本体对齐的是「动画版待机」，比静态本体整体偏 (+7,+5)（模板匹配头 / 躯干 / 脚量出来的）→ 动作本体统一挪 (−7,−5)，出招首帧不跳；剑环光层不挪（和待机剑环同一坐标）。
//   我方：Codex 按游戏三人站位画（叶孤星 975,615 / 云霆 1115,490 / 林雪 1180,640）→ 命中光按「打到的那个人」实际脚底平移；
//   飞剑：剑心 = 舞台点按首领换算 + w × (目标胸口实际位置 − 目标胸口按首领换算的位置)，再按 w 转过两条路径的夹角 → 刚离环时贴着剑环、到目标时正中实际站位（首领被挪到右下，Codex 舞台上的剑路不改就会扎偏约 90 像素）。
//   招式光：寒月（半空）按横向位置在首领 / 我方两套换算之间插值；剑冢落在我方三人；无赦漩涡跟目标走。
// 相位：Codex 每招都从剑环 0000 起播（第 n 帧 = 剑环 n−1），收招后待机从剑环 n 接着转。游戏里出招前先把剑环转到 0095：
//   差 ≤ 6 帧就照常转着等；差得多就「蓄势加速」—— 按正弦包络加速再减速，6–20 帧内转到 0095（每帧最多约 7 格 = 26°，七剑间隔 51°，不会看成倒转），下一帧正好接招式第 1 帧；
//   受击不能等 → 不用 Codex 受击光层，用待机剑环帧按 Codex 受击的逐帧相位 / 外扩比例 / 横抖（拟合自受击逐帧表）在当前相位上演「顿环、抖开、归位」，之后从相位 +18 接着转。
//   P2→P3：变身前同样先转到 0095 再放行 r651 的 t2 变身（变身第 1 帧剑环 = 0000）；剑环在前 19 帧从「待机剑环的位置 / 大小」平滑过渡到 Codex 收环轨迹（Codex 这段的环比待机环小约 11%，直接接会缩一下）。
// 招式（伤害数值和招式逻辑不改，只把结算挪到 Codex 事件帧、按人分开）：
//   飞剑直刺：第 28 帧刺中单体（目标规则同 r651：离叶孤星站位最近的人）；无赦：第 41 帧七剑集中单体；剑冢：第 38 帧全队各结算一次（剑按 3/2/2 分给三人，缺人就分给在场的人）；
//   寒月七剑：第 27/32/37/42/47/52/57 帧七剑依次打 叶 / 林 / 云 / 叶 / 林 / 云 / 叶（少于三人按在场的人轮换），每人总伤害仍是原来的 0.72 倍（原来每段全队 0.72/7，现在打到谁谁分摊）。
//   旧的 r651 P2 招式整屏特效、旧光轮（一圈旧剑 + 冰剑阵）、R691 带旧剑的动作本体全部不画。
// 画法：剑阵 / 剑环后层 / 招式光 / 后飞剑（drawFx 0，人物之后）→ 本体（drawUnit 里顶替 r651 那一笔）→ 帝剑 / 剑环前层 / 前飞剑 / 命中光（drawFx 1）。全部 lighter 加色；本体不淡入淡出，光层（帝剑、剑阵）出招时 4 帧左右淡出、回待机淡入。
// R702b（12-11）：手持帝剑接 Codex 动作_v2_持剑（hs/<招>/b|f）：出招 / 受击当帧从待机帝剑层切到该动作的逐帧持剑层（后层在本体下、前层在本体上，同本体挪 (−7,−5)）；
//   转 P3 用变身舞台坐标的持剑层，第 40 帧起帝剑化光融进变身、60 帧结束。
// 开关：window.R702_OFF = true 或网址带 ?r702off → 回到 R698 的 P2（v1 七剑扇形 + R691 本体）。
(function () {
  const OFF = () => { try { return !!window.R702_OFF || /[?&]r702off\b/.test(location.search); } catch (e) { return false; } };
  if (window.R702 || typeof drawUnit !== 'function' || typeof ctx === 'undefined' || !window.R651) return;
  const V = '?v=4', FPS = 24, nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const p3 = n => String(n).padStart(3, '0'), p4 = n => String(n).padStart(4, '0');
  const FOOT = [326, 504], P2X = [57, 1, 1.0135], SH = [-7, -5], RC0 = [326, 269];
  const FEET = { Y: [975, 615], L: [1180, 640], T: [1115, 490] }, ORD = ['Y', 'L', 'T'];
  const ACTS = ['attack', 'skill1', 'skill2', 'skill3'];
  let MJ = null; fetch('r702/meta.json' + V).then(r => r.json()).then(j => { MJ = j; }).catch(() => {});
  const LOG = []; const log = (a, o) => { LOG.push(Object.assign({ t: +nowS().toFixed(2), a }, o || {})); if (LOG.length > 400) LOG.shift(); };
  const IM = {}; const img = (p, q) => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r702/' + p + V; }
    if (!q && im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };
  const owns = () => !OFF() && !!MJ;
  const ok = im => im && im.complete && im.naturalWidth;

  // ---------- 素材清单 / 预载 ----------
  function wantIdle() { const L = ['i/body.webp'], I = MJ.idle; for (const k of ['rb', 'rf']) I[k].forEach((r, f) => { if (r) L.push('i/' + k + '/' + p4(f) + '.webp'); });
    for (const k of ['jz', 'dj']) I[k].forEach((r, f) => { if (r) L.push('i/' + k + '/' + p4(f) + '.webp'); }); return L; }
  function wantTail() { const L = [], T = MJ.trans; for (const k in T.L) for (const f in T.L[k].f) L.push('t/' + k + '/' + p4(+f) + '.webp'); for (const f of T.bloom) L.push('t/bl/' + p4(f) + '.jpg'); return L; }
  function wantHS(k) { const H = MJ.hs && MJ.hs[k], L = []; if (H) for (const ly of ['b', 'f']) H[ly].forEach((r, i) => { if (r) L.push('hs/' + k + '/' + ly + '/' + p3(i + 1) + '.webp'); }); return L; }
  function wantAct(k) { const A = MJ.act[k], L = wantHS(k), D = 'a/' + k + '/'; for (let f = 1; f <= A.n; f++) L.push(D + 'b/' + p3(f) + '.webp'); if (k === 'hit') return L;
    for (const ly of ['rb', 'rf', 'g']) (A[ly] || []).forEach((r, i) => { if (r) L.push(D + ly + '/' + p3(i + 1) + '.webp'); });
    A.sp.forEach((s, i) => { if (s) L.push(D + 'sp/' + p3(i + 1) + '.webp'); });
    for (const h in A.hl) for (const f in A.hl[h]) L.push(D + 'h' + h + '/' + p3(+f) + '.webp'); return L; }
  function wantPP() { const P = MJ.pp, L = wantHS('pp'); for (let f = 1; f <= P.n; f++) L.push('pp/b/' + p3(f) + '.webp'); for (const k of ['rb', 'rf']) for (const f in P[k]) L.push('pp/' + k + '/' + p3(+f) + '.webp'); return L; }
  const PRE = {}; function pre(key, fn) { if (!MJ || PRE[key]) return; PRE[key] = 1; for (const p of fn()) img(p, 1); }
  function pending(fn) { if (!MJ) return 1e9; let n = 0; for (const p of fn()) { const im = IM[p] || (img(p, 1), IM[p]); if (!ok(im)) { n++; if (im.__q && window.IMG_GUARD) IMG_GUARD.bump(im); } } return n; }
  function release(prefix) { for (const p in IM) if (p.startsWith(prefix)) { try { IM[p].src = ''; } catch (e) {} delete IM[p]; } for (const k in PRE) if (k.startsWith(prefix.replace(/\/$/, ''))) delete PRE[k]; }

  // ---------- 坐标 ----------
  function bossXf(e) { return { x: e.x + (e.ox || 0) + P2X[0], y: e.y + (e.oy || 0) + P2X[1], k: P2X[2] }; }
  const Sx = (xf, p) => [xf.x + (p[0] - FOOT[0]) * xf.k, xf.y + (p[1] - FOOT[1]) * xf.k];
  function heroMap(b) { const hs = ((b && b.heroes) || []).filter(h => h && h.alive), out = {}, used = new Set();
    for (const c of ORD) { let best = null, bd = 1e9; for (const h of hs) { if (used.has(h)) continue; const d = Math.hypot(h.x - FEET[c][0], h.y - FEET[c][1]); if (d < bd) { bd = d; best = h; } } if (best) { used.add(best); out[c] = best; } }
    return out; }

  // ---------- 剑环时钟 ----------
  // RG = { b, e, t0, p0（自然转：相位 = p0 + 经过帧数）, seek（蓄势加速）, hit（受击拟合）, hold（变身等素材时停住）}；NT = 剑阵 / 帝剑 48 帧计数（不受加速影响）
  let RG = null, CAST = null, TS = null, wasAct = false, JA = 1, JAt = 0, RA = 1;
  const md = (p, n) => ((p % n) + n) % n;
  function ringAt(t) { const R = RG;
    if (R.hit) { const f = Math.floor((t - R.hit.t0) * FPS + 1e-6), F = MJ.act.hit.fit; if (f < F.length) { const q = F[Math.max(0, f)]; return { p: R.hit.p + q[0], sc: q[1], tx: q[2] }; } R.t0 = R.hit.t0 + F.length / FPS; R.p0 = R.hit.p + F.length; R.hit = null; }
    if (R.seek) { const Q = R.seek, k = Math.floor((t - Q.ts) * FPS + 1e-6); if (k < 0) return { p: Q.ps }; if (k < Q.N) return { p: Q.ps + Q.cum[k] }; R.t0 = Q.ts + Q.N / FPS; R.p0 = Q.ps + (Q.N ? Q.cum[Q.N - 1] : 0) + 1; R.seek = null; }
    if (R.hold != null) return { p: R.hold };
    return { p: R.p0 + Math.floor((t - R.t0) * FPS + 1e-6) }; }
  // 从下一个帧边界起把剑环转到 0095，返回招式第 1 帧（剑环 0000）的时刻
  function seekTo95() { const t = nowS(), R = RG, cur = ringAt(t).p, tb = R.t0 + (Math.floor((t - R.t0) * FPS + 1e-6) + 1) / FPS, d = md(95 - cur, 96);
    let N, cum = []; if (d <= 6) { N = d; for (let i = 1; i <= d; i++) cum.push(i); }
    else { N = Math.max(6, Math.min(20, Math.ceil(d / 3.2))); const A = (d - N) * Math.PI / (2 * N); let s = 0, prev = 0;
      for (let k = 0; k < N; k++) { s += 1 + A * Math.sin(Math.PI * (k + .5) / N); let v = k === N - 1 ? d : Math.round(s); v = Math.max(prev + 1, Math.min(v, d - (N - 1 - k))); cum.push(v); prev = v; } }
    R.seek = { ts: tb, ps: cur, cum, N }; const tA = tb + N / FPS; log('seek', { cur: md(cur, 96), d, N, vmax: cum.reduce((m, v, i) => Math.max(m, v - (i ? cum[i - 1] : 0)), 0) }); return tA; }
  function initRG(b, e, p0) { RG = { b, e, t0: nowS(), p0, seek: null, hit: null, hold: null }; NT.t0 = nowS(); NT.n0 = p0; CAST = null; TS = null; JA = 1; RA = 1; log('idle', { p0 }); }
  const NT = { t0: 0, n0: 0 }; const ntAt = t => md(NT.n0 + Math.floor((t - NT.t0) * FPS + 1e-6), 48);

  // ---------- 当前 P2 状态 ----------
  // 返回 { e, s, k: 'idle'|'hit'|招式, f } 或 null（不是 P2 / 变身中 / r666 在放 R665 整段本体 / R698 过场中）
  function p2State(b) { if (!owns() || !b) return null; const M = b._r666, e = (M && M.e) || (b.enemies || []).find(isYws); if (!e || !e.alive) return null;
    let s; try { s = R651.st(e); } catch (er) { return null; } if (!s || s.form !== 1) return null; if (window.R698 && R698.active && R698.active()) return null;
    if (s.trans) return { e, s, k: 'trans' }; if (M && M.body) return { e, s, k: 'body' };
    let k = s.clip, f = 0; if (k !== 'idle' && MJ.act[k]) { f = Math.floor((nowS() - s.t0) * FPS + 1e-6); if (f >= MJ.act[k].n) { k = 'idle'; f = 0; } else f = Math.max(0, f); } else k = 'idle';
    return { e, s, k, f }; }

  // ---------- 画光层 ----------
  function lit(path, r, xf, a, sc) { if (!r) return; const im = img(path); if (!im) return; ctx.globalAlpha = a; const p = Sx(xf, r);
    if (sc) { const C = Sx(xf, RC0); ctx.save(); ctx.translate(C[0] + sc.tx, C[1]); ctx.scale(sc.s, sc.s); ctx.translate(-C[0], -C[1]); ctx.drawImage(im, p[0], p[1], r[2] * xf.k, r[3] * xf.k); ctx.restore(); return; }
    ctx.drawImage(im, p[0], p[1], r[2] * xf.k, r[3] * xf.k); }
  function heroFor(id, hc, b) { if (CAST && CAST.map && id in CAST.map) return CAST.map[id]; const m = heroMap(b); return m[hc] || null; }
  function deltaFor(A, xf, hc, H) { const P1 = A.tg[hc], ft = A.ft[hc], P1s = H ? [H.x + (H.ox || 0) + P1[0] - ft[0], H.y + (H.oy || 0) + P1[1] - ft[1]] : P1, B1 = Sx(xf, P1); return { P1s, B1, d: [P1s[0] - B1[0], P1s[1] - B1[1]] }; }
  function drawSprites(k, f, xf, plane, b) { const A = MJ.act[k], L = A.sp[f]; if (!L) return; const at = img('a/' + k + '/sp/' + p3(f + 1) + '.webp'); if (!at) return; ctx.globalAlpha = 1;
    for (const q of L) { const [ax, ay, x, y, w, h, pl, id, cx, cy, slx, sly, wg, hc] = q; if (pl !== plane) continue;
      const H = heroFor(id, hc, b), D = deltaFor(A, xf, hc, H), Sl = Sx(xf, [slx, sly]), C = Sx(xf, [cx, cy]);
      let th = Math.atan2(D.P1s[1] - Sl[1], D.P1s[0] - Sl[0]) - Math.atan2(D.B1[1] - Sl[1], D.B1[0] - Sl[0]); while (th > Math.PI) th -= 2 * Math.PI; while (th < -Math.PI) th += 2 * Math.PI;
      ctx.save(); ctx.translate(C[0] + wg * D.d[0], C[1] + wg * D.d[1]); ctx.rotate(th * wg); ctx.drawImage(at, ax, ay, w, h, (x - cx) * xf.k, (y - cy) * xf.k, w * xf.k, h * xf.k); ctx.restore(); } }
  function drawSkillLight(k, f, xf, b) { const A = MJ.act[k], r = A.g && A.g[f]; if (!r) return; const im = img('a/' + k + '/g/' + p3(f + 1) + '.webp'); if (!im) return;
    let d = [0, 0]; if (k === 'skill3') d = deltaFor(A, xf, 'Y', heroFor('t', 'Y', b)).d;
    else { const ds = ORD.map(c => deltaFor(A, xf, c, heroMap(b)[c] || null).d); d = [ds.reduce((s, v) => s + v[0], 0) / 3, ds.reduce((s, v) => s + v[1], 0) / 3]; }
    const cx = r[0] + r[2] / 2, w = Math.max(0, Math.min(1, (cx - 420) / 530)), p = Sx(xf, r); ctx.globalAlpha = 1; ctx.drawImage(im, p[0] + w * d[0], p[1] + w * d[1], r[2] * xf.k, r[3] * xf.k); }
  function drawHeroLights(k, f, b) { const A = MJ.act[k]; ctx.globalAlpha = 1;
    for (const hc in A.hl) { const r = A.hl[hc][f + 1]; if (!r) continue; const H = heroFor(r[4], hc, b); if (!H) continue; const im = img('a/' + k + '/h' + hc + '/' + p3(f + 1) + '.webp'); if (!im) continue;
      const ft = A.ft[hc]; ctx.drawImage(im, r[0] + H.x + (H.ox || 0) - ft[0], r[1] + H.y + (H.oy || 0) - ft[1], r[2], r[3]); } }
  // 受击（r651 在画这一帧时起播）：记下起播时刻的剑环相位，之后按拟合表演
  function syncHit(P) { if (P && P.k === 'hit' && RG && P.s.t0 && (!RG.hit || RG.hit.t0 !== P.s.t0)) { const hp = ringAt(P.s.t0).p; RG.seek = null; RG.hit = { t0: P.s.t0, p: hp }; log('hit', { p: md(hp, 96) }); } }
  function drawPlane(b, P, plane) { const xf = bossXf(P.e), t = nowS(); syncHit(P); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    try {
      if (P.k === 'idle' || P.k === 'hit' || (P.k === 'trans' && P.s.trans && P.s.trans.pre) || P.k === 'body') {
        const q = ringAt(t), pf = md(q.p, 96), I = MJ.idle, sc = q.sc ? { s: q.sc, tx: q.tx * xf.k } : null, ra = RA;
        if (ra > .01) lit('i/' + (plane ? 'rf' : 'rb') + '/' + p4(pf) + '.webp', I[plane ? 'rf' : 'rb'][pf], xf, ra, sc);
        const nf = ntAt(t); if (JA > .01) lit('i/' + (plane ? 'dj' : 'jz') + '/' + p4(nf) + '.webp', I[plane ? 'dj' : 'jz'][nf], xf, JA * ra);
      } else if (MJ.act[P.k]) { const A = MJ.act[P.k], f = P.f;
        if (!plane) { drawSkillLight(P.k, f, xf, b); lit('a/' + P.k + '/rb/' + p3(f + 1) + '.webp', A.rb[f], xf, 1); drawSprites(P.k, f, xf, 0, b); }
        else { lit('a/' + P.k + '/rf/' + p3(f + 1) + '.webp', A.rf[f], xf, 1); drawSprites(P.k, f, xf, 1, b); drawHeroLights(P.k, f, b); }
        if (JA > .01) { const nf = ntAt(t); lit('i/' + (plane ? 'dj' : 'jz') + '/' + p4(nf) + '.webp', MJ.idle[plane ? 'dj' : 'jz'][nf], xf, JA); }
      }
    } finally { ctx.restore(); } }

  // ---------- 本体：r651 画 P2 那一笔换掉 ----------
  let lastB = null;
  function bodyDraw(di, P, key, f) { const xf = bossXf(P.e); let im, r;
    if (key === 'idle') { im = img('i/body.webp'); r = MJ.idle.body; } else { im = img('a/' + key + '/b/' + p3(f + 1) + '.webp'); const q = MJ.act[key].body[f]; r = q && [q[0] + SH[0], q[1] + SH[1], q[2], q[3]]; }
    if (im && r) lastB = { im, r }; else if (lastB) ({ im, r } = lastB); else return false;
    const p = Sx(xf, r), hs = key !== 'idle' && MJ.hs && MJ.hs[key];
    if (hs) handSword(di, hs, key, f, 'b', q => { const a = Sx(xf, [q[0] + SH[0], q[1] + SH[1]]); return [a[0], a[1], q[2] * xf.k, q[3] * xf.k]; });
    di.call(ctx, im, p[0], p[1], r[2] * xf.k, r[3] * xf.k);
    if (hs) handSword(di, hs, key, f, 'f', q => { const a = Sx(xf, [q[0] + SH[0], q[1] + SH[1]]); return [a[0], a[1], q[2] * xf.k, q[3] * xf.k]; });
    return true; }
  // 手持帝剑（Codex 动作_v2_持剑）：后层（含被手指、袖口挡住的握柄）在本体下、前层在本体上，都 lighter；随本体一起挪 / 缩放
  function handSword(di, hs, key, f, ly, map) { const r = hs[ly][f]; if (!r) return; const im = img('hs/' + key + '/' + ly + '/' + p3(f + 1) + '.webp'); if (!im) return; const d = map(r);
    ctx.save(); ctx.filter = 'none'; ctx.globalCompositeOperation = 'lighter'; di.call(ctx, im, d[0], d[1], d[2], d[3]); ctx.restore(); }
  // P2→P3 变身开头（r651 trans/t2 第 1–39 帧）：剑环后层 → 去旧剑本体 → 剑环前层
  function ppDraw(di, f, args, orgIm) { const P = MJ.pp, c = P.crop, im = f <= P.n ? img('pp/b/' + p3(f) + '.webp') : orgIm; const [x, y, w, h] = args, sb = w / c[2], O = [x - c[0] * sb, y - c[1] * sb];
    const ring = plane => { const r = P[plane][f]; if (!r) return; const ri = img('pp/' + plane + '/' + p3(f) + '.webp'); if (!ri) return; const e = RG && RG.e, xf = e ? bossXf(e) : null;
      // 第 1 帧对上待机剑环（位置 / 大小），19 帧内平滑过渡到 Codex 收环轨迹（随本体）
      let o = O, s = sb; if (xf) { const q = Math.min(1, (f - 1) / 19), wgt = 1 - q * q * (3 - 2 * q), Cs = Sx(xf, RC0), io = [Cs[0] - 640 * xf.k, Cs[1] - 303 * xf.k]; o = [O[0] + (io[0] - O[0]) * wgt, O[1] + (io[1] - O[1]) * wgt]; s = sb + (xf.k - sb) * wgt; }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; di.call(ctx, ri, o[0] + r[0] * s, o[1] + r[1] * s, r[2] * s, r[3] * s); ctx.restore(); };
    // 手持帝剑（变身舞台坐标，同本体换算）：第 40 帧起化光，第 60 帧结束
    const hs = MJ.hs && MJ.hs.pp, hm = q => [O[0] + q[0] * sb, O[1] + q[1] * sb, q[2] * sb, q[3] * sb];
    if (!im) return false; ring('rb'); if (hs) handSword(di, hs, 'pp', f - 1, 'b', hm); di.call(ctx, im, x, y, w, h); if (hs) handSword(di, hs, 'pp', f - 1, 'f', hm); ring('rf'); return true; }
  drawUnit = (orig => function (u) {
    const b = B(); if (!isYws(u) || !owns() || !b) return orig.apply(this, arguments);
    let P = p2State(b); if (P && P.e !== u) P = null;
    if (P && P.k !== 'trans' && (!RG || RG.b !== b || RG.e !== u)) initRG(b, u, wasAct ? 1 : 0);
    // 12-11 修：原来在这里给 u.ai 套了一层包装却没把 __r684 / __r689 / __r693 / __o 标记带过去 → r684 / r689 / r693 每帧发现标记不在又各包一层，越包越深，打久了首领出手爆栈（Maximum call stack size exceeded）。
    //   现在不再包 u.ai：r651 的 AI 入口直接问 R702.ai()（见 r651_yws.js），P2 待机时由这里出招；没有包装，也就不存在重复包装。
    let tr = null; try { const s = R651.st(u); if (s && s.trans && s.trans.k === 't2' && !s.trans.pre) tr = s; } catch (er) {}
    if (!P && !tr) return orig.apply(this, arguments);
    syncHit(P);
    const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage; let done = false;
    ctx.drawImage = function (im) { const src = im && im.src;
      if (src) { if (/\/r651\/aura\/p2_/.test(src)) return;   // 旧光轮（一圈旧剑 + 冰剑阵）
        if (!done) { const m = /\/(?:r651|r691)\/p2\/(idle|hit|attack|skill[123])\/(\d{3})\.webp/.exec(src);
          if (m && P) { done = true; const key = m[1] === 'idle' ? 'idle' : m[1]; if (bodyDraw(di, P, MJ.act[key] || key === 'idle' ? key : 'idle', +m[2] - 1)) return; return di.apply(this, arguments); }
          const t2 = /\/r651\/trans\/t2\/(\d{3})\.webp/.exec(src); if (t2 && +t2[1] <= Math.max(MJ.pp.n, (MJ.hs && MJ.hs.pp && MJ.hs.pp.n) || 0)) { done = true; if (ppDraw(di, +t2[1], [].slice.call(arguments, 1, 5), im)) return; } } }
      return di.apply(this, arguments); };
    let r; try { r = orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; }
    // P2→P3：r651 要变身了 → 先把剑环转到 0095 再放行（转的这几帧把 pend 压住）
    try { const s = R651.st(u); if (P && P.k === 'idle' && s.form === 1 && s.pend > 1 && !s.trans && RG) { if (!TS) { pre('pp', wantPP); TS = { tA: seekTo95() }; log('p3seek'); } if (nowS() < TS.tA - .25 / FPS) s.pend = 0; }
      if (s.trans && s.trans.pre && RG && RG.hold == null) RG.hold = ringAt(nowS()).p; } catch (er) {}
    return r; })(drawUnit);

  // ---------- 出招 ----------
  async function waitF(e, k, f) { const s = R651.st(e); for (let i = 0; i < 900; i++) { if (s.clip !== k) return false; if (Math.floor((nowS() - s.t0) * FPS + 1e-6) >= f) return true; await nextFrame(); } return false; }
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .06);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) d = Math.round(d * .5);
    applyDamage(P, d, crit); }
  async function castP2(e, b) {
    for (let i = 0; i < 220 && window.R657 && R657.holding && R657.holding(); i++) await sleep(50);
    for (let i = 0; i < 240 && TS && R651.st(e).form === 1; i++) await nextFrame();   // 正在转环准备变身 P3：等变身完，这一手按 P3 出
    const s = R651.st(e), F = R651.ix() && R651.ix().forms[1]; if (!F || !F.anim || s.form !== 1 || s.trans || !RG || !e.alive) return undefined;   // 不归这里管（已经变身 / 关掉了）：交回 r651 原来的 AI
    const ks = Object.keys(F.anim.clips).filter(k => F.anim.clips[k].hit), sk = ks.filter(k => k !== 'attack');
    e.turn = (e.turn || 0) + 1;
    let k = (R651.force && R651.force.length) ? R651.force.shift() : (e.turn % 2 && ks.includes('attack')) || !sk.length ? 'attack' : sk[Math.floor(e.turn / 2) % sk.length];
    if (!F.anim.clips[k] || !MJ.act[k] || k === 'hit') k = 'attack'; const c = F.anim.clips[k], A = MJ.act[k];
    const hs = (b.heroes || [b.P]).filter(u => u && u.alive); if (!hs.length) return true;
    const slot = heroMap(b), order = ORD.map(x => slot[x]).filter(Boolean); for (const h of hs) if (!order.includes(h)) order.push(h);
    const tgt = hs.slice().sort((a, z) => Math.hypot(a.x - FEET.Y[0], a.y - FEET.Y[1]) - Math.hypot(z.x - FEET.Y[0], z.y - FEET.Y[1]))[0];   // 单体：同 r651（离叶孤星站位最近的人）
    const map = {}; if (k === 'attack' || k === 'skill3') map.t = tgt;
    else if (k === 'skill1') for (let i = 1; i <= 7; i++) map['s' + i] = order[(i - 1) % order.length];
    else ORD.forEach((x, i) => { map['h' + x] = slot[x] || order[i % order.length]; });
    // 素材到齐（最多等 2 秒，剑环照常转）→ 剑环转到 0095 → 下一帧起手
    pre('a/' + k, () => wantAct(k)); for (let t0 = nowS(); pending(() => wantAct(k)) && nowS() - t0 < 2;) await nextFrame();
    floatText(e.x + 40, e.y - 345, c.name || k, '#d9b8ff', 56, 1.2, BRUSH);
    const tA = seekTo95(); CAST = { k, map, tA }; while (nowS() < tA - .25 / FPS) await nextFrame();
    R651.play(e, k); s.t0 = tA; RG.seek = null; RG.hit = null; RG.hold = null; RG.t0 = tA; RG.p0 = 0; e.pose = 'cast';
    log('cast', { k, map: Object.fromEntries(Object.entries(map).map(([a, h]) => [a, h && h.name])) });
    if (typeof playSnd === 'function') playSnd(k === 'attack' ? 'sfx_charge' : 'sfx_ult', .6);
    const hits = A.hits.length ? A.hits : [c.hit];
    const cnt = new Map(); if (k === 'skill1') for (let i = 1; i <= 7; i++) { const h = map['s' + i]; cnt.set(h, (cnt.get(h) || 0) + 1); }
    for (let hi = 0; hi < hits.length; hi++) { if (!(await waitF(e, k, hits[hi] - 1))) break;
      if (k === 'skill1') { const P = map['s' + (hi + 1)]; hurt(e, P, .72 / (cnt.get(P) || 1)); S.shake = hi === hits.length - 1 ? 14 : 9; log('strike', { i: hi + 1, who: P && P.name }); }
      else if (k === 'skill2') { for (const P of hs) hurt(e, P, .72); S.shake = 14; }
      else { hurt(e, tgt, k === 'attack' ? 1 : 1.5); S.shake = 9; }
      if (typeof playSnd === 'function' && (!hi || hi === hits.length - 1)) playSnd('sfx_boom', .6); }
    await waitF(e, k, A.n); e.pose = null; setTimeout(() => { if (!(CAST && CAST.k === k && nowS() < CAST.tA + A.n / FPS)) { release('a/' + k + '/'); release('hs/' + k + '/'); } }, 400); await sleep(120); return true; }

  // ---------- 每帧：预载、帝剑 / 剑阵淡入淡出、光层 ----------
  updateBattle = (o => function (dt) { const b = B();
    try { if (b && owns()) { const M = b._r666, e = (M && M.e) || (b.enemies || []).find(isYws);
        if (e) { const s = R651.st(e);
          if ((M && M.mode === 'tide' && M.ints >= 1) || (window.R698 && R698.active && R698.active())) { pre('t', wantTail); pre('i', wantIdle); }
          if (s && s.form === 1) { pre('i', wantIdle); pre('a/hit', () => wantAct('hit')); if (s.pend > 1) pre('pp', wantPP); }   // 招式素材出招时才拉、打完放掉（四招一起留着手机内存吃不消）
          if (s && s.form >= 2 && !s.trans && PRE.i) { release('i/'); release('t/'); release('a/'); release('pp/'); release('hs/'); RG = null; CAST = null; TS = null; log('release'); } } } } catch (er) { console.warn('R702 upd', er); }
    return o.apply(this, arguments); })(updateBattle);
  drawBattle = (o => function () { try { wasAct = !!(window.R698 && R698.active && R698.active()); const b = B(), P = p2State(b);
      if (P && RG) { const t = nowS(), dt = Math.min(.1, Math.max(0, t - (JAt || t))); JAt = t; const want = P.k === 'idle' ? 1 : 0;   // 待机帝剑层：待机（含出招前转环）在手；出招 / 受击当帧切成该动作的逐帧持剑层（Codex：不要同时画两把帝剑），回待机当帧切回
        if (P.k === 'idle' || (MJ.hs && MJ.hs[P.k])) JA = want; else JA += (want - JA) * Math.min(1, dt * 6); if (Math.abs(want - JA) < .01) JA = want; const rw = P.k === 'body' ? 0 : 1; RA += (rw - RA) * Math.min(1, dt * 6); if (Math.abs(rw - RA) < .01) RA = rw;
        if (CAST && P.k === 'idle' && t > CAST.tA + 1 && !RG.seek) CAST = null; } } catch (er) {}
    return o.apply(this, arguments); })(drawBattle);
  drawFx = (orig => function (layer) { const L = layer || 0, r = orig.apply(this, arguments);
    try { if (L === 0 || L === 1) { const b = B(), P = p2State(b); if (P && RG && P.k !== 'trans' || (P && P.k === 'trans' && P.s.trans.pre && RG)) drawPlane(b, P, L); } } catch (er) { console.warn('R702 fx', er); }
    return r; })(drawFx);
  // r651 的 P2 旧招式整屏特效（r651/fx/p2_*）不画
  drawFx = (orig => function () { if (!owns()) return orig.apply(this, arguments); const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage;
    ctx.drawImage = function (im) { const src = im && im.src; if (src && /\/r651\/fx\/p2_/.test(src)) return; return di.apply(this, arguments); };
    try { return orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; } })(drawFx);

  // ---------- 给 r698 的接口：五拍第 95–156 帧（文件 94–155）的 v2 剑环 / 剑阵 / 帝剑 + 泛光 ----------
  function tail(f, plane, a, xf) { if (!MJ) return; const T = MJ.trans.L; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const k in T) { if (T[k].plane !== plane) continue; const r = T[k].f[f]; if (r) lit('t/' + k + '/' + p4(f) + '.webp', r, xf, a); } ctx.restore(); }
  const tailBloom = f => (MJ && MJ.trans.bloom.includes(f)) ? img('t/bl/' + p4(f) + '.jpg') : null;

  // r651 的 AI 入口调用：P2 归 R702 管时在这里出招并返回结果；返回 undefined = 不归这里管，r651 照原样出招。
  //   首领轮到出手时如果还在受击动作里，先等受击播完回到待机（最多 1 秒）再出招，免得走到旧招式那条路上。
  async function ai(e, b) { let Q = p2State(b); if (!Q || Q.e !== e || !RG) return undefined;
    for (let i = 0; i < 60 && Q && Q.k === 'hit'; i++) { await nextFrame(); Q = p2State(b); }
    if (!Q || Q.e !== e || Q.k !== 'idle' || !RG) return undefined;
    try { return await castP2(e, b); } catch (er) { console.warn('R702 cast', er); try { e.pose = null; } catch (e2) {} return true; } }
  window.R702 = { V, LOG, ai, meta: () => MJ, owns, on: owns, tail, tailBloom, TAIL0: 94, preTail: () => (pre('t', wantTail), pre('i', wantIdle)), pendingTail: () => MJ ? pending(wantTail) + pending(wantIdle) : 0,
    pendingAll: () => MJ ? pending(wantIdle) + ACTS.concat('hit').reduce((n, k) => n + pending(() => wantAct(k)), 0) + pending(wantPP) : 1e9,
    prePP: () => pre('pp', wantPP), pendingPP: () => MJ ? pending(wantPP) : 1e9,
    preAct: k => pre('a/' + k, () => wantAct(k)), pendingAct: k => MJ ? pending(() => wantAct(k)) : 1e9,
    preAll: () => { if (!MJ) return; pre('t', wantTail); pre('i', wantIdle); pre('pp', wantPP); for (const k of ACTS.concat('hit')) pre('a/' + k, () => wantAct(k)); },
    st: () => ({ RG, CAST, TS, JA, RA, ring: RG ? md(ringAt(nowS()).p, 96) : -1 }), p2: () => { const P = p2State(B()); return P && { k: P.k, f: P.f }; } };
})();
