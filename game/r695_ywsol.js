// ================= R695 · 殷无赦「新阴兵六类」（Codex R687F v2，B 版）+ P1「六芒星灵潮阵」（Codex R687A v2）——只进测试版 =================
// 素材：Codex交付/R687F_阴兵六类/v2 → 在 Mac 上按游戏实画大小缩好（r695/s/<n 普通 | e 御前>/<兵种>/<动作>/001.webp…，本体 1:1 画）；
//   光层（黑底加色，Codex 原为整屏审看坐标）拆成「施法者 c」+「代表目标 t / t2」两份（按离施法者胸口 / 各事件点远近分区），0.5 倍存，画时按实际施法者 / 目标重新挂点，lighter 叠加；
//   锁魂使的实体链（链NNN.png）0.75 倍存，按「施法者胸口 → 目标胸口」相似变换（旋转 + 伸缩）挂，普通混合。
//   兵种：zu 阴卒 / qi 阴骑 / xiaowei 校尉 / mingpan 冥判 / wuzhu 巫祝 / suohun 锁魂使；动作：rise 升起 / idle 待机 / hit 受击 / attack 普攻 / skill 三职技能 / extra 御前专属 / death 消散。
//   根运动（冲锋 / 突刺）按「审看里的出手方向 → 实际目标方向」旋转；阴骑冲阵 / 踏阵另按距离伸缩（冲到真正的后排）。升起按脚底线遮住地面以下。
// 六芒星灵潮阵：Codex 的 0–5 兵 6 段循环 + 点亮第 N 角过渡 → 在 Mac 上拆成「底阵 L0 + 每角增量 D1..D5（48 帧循环）+ 点亮过渡增量 E1..E5（18 帧）」，
//   这样场上哪几个角有兵就亮哪几个角（死了兵那一角会暗下去，不按人数从头点）；满员警告 = 第六角蓄满 C（48 帧）→ 保持 H；灵潮崩 = 强制爆发 B（96 帧，第 60 帧落光柱）。
//   后层（阵线、横推浪墙、跨殿卷浪）画在人物之下，前层（角位点灯、回玺灵脉、玉玺聚光、光尘、第六角蓄力、砸浪、三人命中…）画在人物之上，都 lighter；
//   Codex 的「现场受光 / 双层泛光」是照审看画面里的人物和殿柱算的，游戏里不用（接入说明：按运行时画面重算）→ Mac 上对光层自身做了一层低分辨率泛光烘进前层。
//   场景压暗按 Codex 播放表 dim（0 兵 0.26 → 5 兵 0.395 → 爆发最高 0.54），只压背景，不压人物。
// 本文件只管「画」和「素材」：玩法（召兵、出手、减伤、兵符…）仍在 r689（P1）/ r666b（P5），它们调用 window.R695。
(function () {
  if (window.R695 || typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const V = '?v=1', FPS = 24, nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const p3 = n => String(n).padStart(3, '0');
  let MS = null, MH = null;
  fetch('r695/meta_s.json' + V).then(r => r.json()).then(j => { MS = j; }).catch(() => {});
  fetch('r695/meta_h.json' + V).then(r => r.json()).then(j => { MH = j; }).catch(() => {});
  const IM = {}; const img = (p, q) => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r695/' + p + V; }
    if (!q && im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };   // q = 只是预载（排队），真要画的帧插队马上下
  const HOME = [636, 662];
  // R698（12-11 作者：六芒星「太大了，看不见」、阵型撑出屏幕、头被切）：整阵按地面透视压扁 + 收紧 —— 阵心 C0 → c，横向 sx、纵向 sy（压扁成躺在地上的星），
  //   阴兵本体（和施法者自带光层）缩到 q 倍；殷无赦 P1 本体缩到 bk 倍（脚底为锚），站位按新玺心反推（玉玺仍对上灵脉汇聚点）。
  //   上两角阴兵头顶 + 名牌在状态卡（y≈135）之下、下两角脚底在行动条（y≈655）之上、左角不碰屏幕边和左上名牌、右角（只亮光）不压我方。
  // R699（12-11 作者：殷无赦「不大又不好看，调个合适的距离」；上一版阵心在他脚下 → 左侧阴骑、冥判和他衣摆贴在一起，最左阴卒贴屏幕边）：
  //   殷无赦退到画面左后方（foot，比例 bk），六芒星阵整体挪到他身前偏右、他和我方三人之间的地面上（阵心 c，不再在他脚下），按地面透视压扁（sx / sy），
  //   阴兵缩到 q；上排兵头顶 + 名牌在状态卡之下、下排脚底在行动条之上、最左一角和他之间、最右两角和叶孤星之间都留空。
  //   灵脉仍汇聚在阵心上方（Codex 原玺心位置，跟着阵走），再由一道兵符金光（r690 单束金光）从汇聚点流到他手中玉玺 —— flow()。
  const LAY = Object.assign({ c0: [466, 462], c: [620, 505], sx: .59, sy: .66, q: .74, bk: .84, foot: [205, 495], sealOff: [82.72, -288.37] }, window.R698_LAY || {});
  const TX = (x, y) => [LAY.c[0] + (x - LAY.c0[0]) * LAY.sx, LAY.c[1] + (y - LAY.c0[1]) * LAY.sy];
  // R700（12-11 作者：六芒星的兵「看不见」——深色铠甲压在深色殿堂地面上）：阴兵缩到 q 后再放大一点（.68 → .74），并让他们从背景里「跳」出来：
  //   本体整体提亮 / 提对比（GLOW.fl，canvas filter；不支持 filter 的浏览器退回「同帧 lighter 叠一层」）；
  //   脚下一圈幽青魂火地面光（nayue/bloom 柔光贴图预先染成幽青，lighter，压扁成躺在地上的椭圆，约脚宽 1.3 倍，轻微呼吸明暗）；
  //   身后一层很淡的幽青背光（同一张柔光贴图，竖长，lighter，低透明度）——让轮廓和地面分开。升起 / 消散时两层光跟着淡入淡出。
  const GLOW = Object.assign({ fl: 'brightness(1.18) contrast(1.1)', gw: 1.3, ga: .9, ba: .36, bw: .72, bh: 1.15, gp: .45 }, window.R700_GLOW || {});
  //   （nayue/ 在开局排队里属「最后下」：真要画时插队）
  let GT = null; const GI = new Image(); GI.decoding = 'async'; GI.src = 'nayue/bloom.webp?v=1';
  function glowTex() { if (GT) return GT; if (!(GI.complete && GI.naturalWidth)) { if (GI.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(GI); return null; } const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.drawImage(GI, 0, 0, 256, 256);   // 原图衰减很陡（亮的只有正中一小点）→ 透明度开个根号把光晕铺开，再整张染成幽青
    try { const D = g.getImageData(0, 0, 256, 256), d = D.data; for (let i = 0; i < d.length; i += 4) { const v = d[i + 3] / 255 * Math.max(d[i], d[i + 1], d[i + 2]) / 255; d[i] = 70; d[i + 1] = 235; d[i + 2] = 215; d[i + 3] = Math.round(255 * Math.pow(v, GLOW.gp)); } g.putImageData(D, 0, 0); }
    catch (e) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgb(70,235,215)'; g.fillRect(0, 0, 256, 256); } return (GT = c); }
  const FILT = typeof ctx.filter === 'string';
  function drawGlow(u, q, fx, fy, front) { const T = glowTex(); if (!T) return; const S = u._r695, m = meta(S.v, S.t), bw = (m && m.idle ? m.idle.box[2] : 300) * LAY.q, n = q.c.n || 1;
    let k = 1; if (q.k === 'rise') k = Math.min(1, q.f / (n * .7)); else if (q.k === 'death') k = Math.max(0, 1 - q.f / (n * .6)); if (k <= .02) return;
    const t = nowS() + (S.ph == null ? (S.ph = Math.random() * 6) : S.ph); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!front) { const w = bw * .5 * GLOW.gw / .55, h = w * .3, a = GLOW.ga * k * (.8 + .2 * Math.sin(t * 2.4)); ctx.globalAlpha = a; ctx.drawImage(T, fx - w / 2, fy - h * .55, w, h); }
    else { const H = (u.h || 180) * GLOW.bh, w = bw * GLOW.bw; ctx.globalAlpha = GLOW.ba * k * (.9 + .1 * Math.sin(t * 1.7)); ctx.drawImage(T, fx - w / 2, fy - H * .5 - H * .55, w, H * 1.1); }
    ctx.restore(); }
  const NAME = { zu: '阴卒', qi: '阴骑', xiaowei: '校尉', mingpan: '冥判', wuzhu: '巫祝', suohun: '锁魂使' };
  const meta = (v, t) => MS && MS[v] && MS[v][t];
  const clipM = (S, k) => { const m = meta(S.v, S.t); return m && (m[k] || (k === 'skill' || k === 'extra' ? m.attack : null)); };

  // ---------- 预载 ----------
  const PRE = {};
  function pre(v, t, ks) { const m = meta(v, t); if (!m) return false; for (const k of ks || Object.keys(m)) { const c = m[k]; if (!c || PRE[v + t + k]) continue; PRE[v + t + k] = 1; const d = 's/' + v + '/' + t + '/' + k + '/';
      for (let f = 0; f < c.n; f++) { img(d + p3(f + 1) + '.webp', 1); if (c.L) for (const nm in c.L) if (c.L[nm].f[f]) img(d + nm + p3(f + 1) + '.webp', 1); }
      if (c.C) c.C.forEach((ch, i) => { for (const fi in ch.f) img(d + 'k' + i + '_' + p3(+fi) + '.webp', 1); }); } return true; }
  function ready(v, t, ks) { const m = meta(v, t); if (!m) return false; pre(v, t, ks); for (const k of ks || ['rise', 'idle']) { const c = m[k]; if (!c) continue; for (let f = 0; f < c.n; f++) if (!img('s/' + v + '/' + t + '/' + k + '/' + p3(f + 1) + '.webp', 1)) return false; } return true; }

  // ---------- 单位 ----------
  // u._r695 = { v, t, k, t0, tl: [目标], tl2: [], ang, ks, lastB }
  function attach(u, v, t, o) { const m = meta(v, t); u._r695 = Object.assign({ v, t, k: 'rise', t0: nowS(), tl: [], tl2: [] }, o || {}); pre(v, t, ['rise', 'idle', 'hit', 'death']);
    if (m && m.idle) { u.h = Math.round(-m.idle.box[1] * LAY.q); u.w = Math.round(m.idle.box[2] * .8 * LAY.q); } return u; }
  // 胸口：首领按审看首领（脚 360,565 → 胸 360,377）；阴兵按审看阴兵（脚下 138 / 240 高）；我方按审看叶孤星（脚 975,615 → 胸 975,466）
  function chest(u) { if (!u) return null; const x = u.x + (u.ox || 0), y = u.y + (u.oy || 0); if (isYws(u)) return { x, y: y - 188 };
    if (u._r695) return { x, y: y - (u.h || 240) * .575 }; return { x, y: y - (u.h || 240) * .62 }; }
  // 出手：返回 { n, ev: [事件帧 1 起…], sec }；o.tl = 代表目标 t 挂在谁身上（可多人），o.tl2 = t2；o.dir = 冲锋 / 链朝谁
  function play(u, k, o) { const S = u && u._r695; if (!S) return null; const c = clipM(S, k); if (!c) return null; const kk = meta(S.v, S.t)[k] ? k : 'attack';
    pre(S.v, S.t, [kk]); o = o || {}; S.k = kk; S.t0 = nowS(); S.tl = (o.tl || []).filter(Boolean); S.tl2 = (o.tl2 || []).filter(Boolean); S.dir = o.dir || S.tl[0] || null; S.xf = null;
    const ev = [...new Set((c.ev || []).map(e => e[0]))].sort((a, b) => a - b); return { n: c.n, ev: ev.length ? ev : [Math.round(c.n * .5)], sec: c.n / FPS, title: c.title }; }
  function cur(u) { const S = u._r695, m = meta(S.v, S.t); if (!m) return null; const now = nowS();
    if (!u.alive && S.k !== 'death') { S.k = 'death'; S.t0 = now; }
    else if (u.alive && u.hurt > .6 && S.k === 'idle') { S.k = 'hit'; S.t0 = now; }
    let c = m[S.k] || m.idle, f = Math.floor((now - S.t0) * FPS + 1e-6);
    if (f >= c.n) { if (S.k === 'idle') f %= c.n; else if (S.k === 'death') return { k: 'death', f: -1, c }; else { S.t0 += c.n / FPS; S.k = 'idle'; c = m.idle; f = Math.max(0, Math.floor((now - S.t0) * FPS)) % c.n; } }
    return { k: S.k, f: Math.max(0, f), c }; }
  // 根运动变换：审看方向（家 → 第一个事件点）转到实际方向（脚 → 目标胸口）；阴骑另按距离伸缩
  // 冲锋落点：审看里命中帧的脚点相对审看目标脚底（胸口 +150）的偏移，照搬到实际目标脚底；阴骑另按距离伸缩（真冲到后排），其余只转方向不伸缩
  function xform(u, q) { const S = u._r695; if (S.xf && S.xf.k === q.k && S.xf.t0 === S.t0) return S.xf; const xf = { k: q.k, t0: S.t0, cs: 1, sn: 0, s: 1 }, rt = q.c.root, T = S.dir;
    if (rt && T) { let fe = ((q.c.ev && q.c.ev[0] && q.c.ev[0][0]) || 24) - 1, qe = S.t === 'qi' && q.k === 'extra';
      if (qe) { let best = 0; rt.forEach((r, i) => { const d = Math.hypot(r[0], r[1]); if (d > best) { best = d; fe = i; } }); }
      const R = rt[Math.min(fe, rt.length - 1)], ref = (q.c.L && q.c.L.t && q.c.L.t.ref) || [975, 466];
      const rel = qe ? [-30, -20] : [HOME[0] + R[0] - ref[0], HOME[1] + R[1] - (ref[1] + 150)], ax = T.x + rel[0] - u.x, ay = T.y + rel[1] - u.y;
      if (Math.hypot(R[0], R[1]) > 30) { const th = Math.atan2(ay, ax) - Math.atan2(R[1], R[0]); xf.cs = Math.cos(th); xf.sn = Math.sin(th); if (S.t === 'qi') xf.s = Math.max(.4, Math.min(2.6, Math.hypot(ax, ay) / Math.hypot(R[0], R[1]))); } }
    return (S.xf = xf); }
  function rootAt(u, q) { const r = q.c.root && q.c.root[Math.min(q.f, q.c.root.length - 1)]; if (!r) return [0, 0]; if (q.k === 'rise' || q.k === 'death' || q.k === 'idle' || q.k === 'hit') return r;
    const X = xform(u, q); return [(r[0] * X.cs - r[1] * X.sn) * X.s, (r[0] * X.sn + r[1] * X.cs) * X.s]; }

  // 画本体（在 drawUnit 里）；光层 / 链排进 LQ，drawFx(1) 时画在所有人物之上
  const LQ = [];
  function drawBody(u) { const S = u._r695; if (S.hide) return true; const q = cur(u); if (!q) return false; if (q.f < 0) return true;
    const d = 's/' + S.v + '/' + S.t + '/' + q.k + '/', rt = rootAt(u, q), fx = u.x + (u.ox || 0) + rt[0], fy = u.y + (u.oy || 0) + rt[1], b = q.c.box;
    let im = img(d + p3(q.f + 1) + '.webp'); if (im) S.lastB = im; else im = S.lastB; if (!im) return false;
    drawGlow(u, q, u.x + (u.ox || 0) + (q.k === 'rise' || q.k === 'death' ? 0 : rt[0]), u.y + (u.oy || 0) + (q.k === 'rise' || q.k === 'death' ? 0 : rt[1]), 0); drawGlow(u, q, fx, Math.min(fy, u.y + (u.oy || 0) + 40), 1);
    ctx.save(); if (q.c.gc) { ctx.beginPath(); ctx.rect(0, 0, W, u.y + (u.oy || 0) + 1); ctx.clip(); }
    const hl = u.hurt > .5 && u.alive, q8 = LAY.q, bx = [fx + b[0] * q8, fy + b[1] * q8, b[2] * q8, b[3] * q8];
    if (FILT) ctx.filter = hl ? 'brightness(1.6)' : GLOW.fl; else if (hl) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, bx[0], bx[1], bx[2], bx[3]);
    if (!FILT && !hl) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .14; ctx.drawImage(im, bx[0], bx[1], bx[2], bx[3]); } ctx.restore();
    if (q.c.L || q.c.C) LQ.push({ u, q, d, fx, fy });
    return true; }
  function drawLights(e) { const { u, q, d, fx, fy } = e, S = u._r695, L = q.c.L, f = q.f;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (L) for (const nm in L) { const r = L[nm].f[f]; if (!r) continue; const im = img(d + nm + p3(f + 1) + '.webp'); if (!im) continue;
      if (nm === 'c') { const q8 = LAY.q; ctx.drawImage(im, fx + r[0] * q8, fy + r[1] * q8, r[2] * q8, r[3] * q8); continue; }
      const tl = nm === 't' ? S.tl : S.tl2; ctx.globalAlpha = tl.length > 2 ? .8 : 1; for (const T of tl) { if (!T) continue; const p = chest(T); ctx.drawImage(im, p.x + r[0], p.y + r[1], r[2], r[3]); } ctx.globalAlpha = 1; }
    ctx.restore();
    if (q.c.C) q.c.C.forEach((ch, i) => { const r = ch.f[f + 1]; if (!r) return; const T = S.tl[i] || S.tl[0]; if (!T) return; const im = img(d + 'k' + i + '_' + p3(f + 1) + '.webp'); if (!im) return;
      const p0 = { x: fx, y: fy - 120 * LAY.q }, p1 = chest(T), rx = ch.ref[0] - HOME[0], ry = ch.ref[1] - (HOME[1] - 120), ax = p1.x - p0.x, ay = p1.y - p0.y, th = Math.atan2(ay, ax) - Math.atan2(ry, rx), s = Math.hypot(ax, ay) / Math.hypot(rx, ry);
      ctx.save(); ctx.translate(p0.x, p0.y); ctx.rotate(th); ctx.scale(s, s); ctx.drawImage(im, r[0], r[1] + 120, r[2], r[3]); ctx.restore(); }); }

  // ---------- 画序：阴兵永远画在殷无赦之上（作者：重叠时先能看见 / 点到阴兵），也画在第六层「龙柱遮挡」之上（六芒星左角 98,462 正好在左龙柱后）----------
  // 做法：drawUnit 轮到阴兵时先记下不画；在 FX 队首放一个常驻条目（layer 1）——它在 drawFx(1) 里最先画：r651 龙柱遮挡之后、所有粒子 / 打击特效之前。
  let DEF = [], ORIG = null;
  // 名牌 / 血条按 u.h 摆在头顶：六芒星上两角（脚 y=278）头顶出了屏 → 画名牌那一下把 h 临时压到屏内
  function drawSol(u, orig, self, args) { if (u.alive) { const keep = u.key, h0 = u.h; u.key = '__r627m_none'; if (u.y - u.h < 64) u.h = Math.max(120, u.y - 64); try { orig.apply(self, args); } finally { u.key = keep; u.h = h0; } } drawBody(u); }
  // R698：殷无赦 P1 本体缩到 LAY.bk（以脚底为锚整笔缩放：本体、玉玺光、兵符光、r666 一次性动作都跟着），进出 P1 平滑过渡（与 r689 挪位同速）
  function bossK(u) { const on = !!(window.R689 && R689.p1 && R689.p1()) && !u._r698hold, t = nowS(), dt = Math.min(.1, t - (u._r695kt || t)); u._r695kt = t;
    const tg = on ? LAY.bk : 1; let k = u._r695k == null ? tg : u._r695k; k += (tg - k) * Math.min(1, dt * 5); if (Math.abs(tg - k) < .002) k = tg; u._r695k = k; return k; }
  drawUnit = (orig => function (u) { const S = u && u._r695; ORIG = orig;
    if (S && meta(S.v, S.t)) { DEF.push([u, this, arguments]); return; }
    if (isYws(u)) { const k = bossK(u); if (k !== 1) { const fx = u.x + (u.ox || 0), fy = u.y + (u.oy || 0); ctx.save(); ctx.translate(fx, fy); ctx.scale(k, k); ctx.translate(-fx, -fy);
        if (u._r695hs != null && u.h === u._r695hs) u.h = u._r695hb;   // 上一帧写的是缩过的身高：先还原，别越缩越小
        let r; try { r = orig.apply(this, arguments); } finally { ctx.restore(); } u._r695hb = u.h; u.h = u._r695hs = Math.round((u.h || 400) * k); return r; }
      if (u._r695hs != null && u.h === u._r695hs) { u.h = u._r695hb; u._r695hs = null; } }
    return orig.apply(this, arguments); })(drawUnit); drawUnit.__r695 = 1;
  function flushDef() { if (!DEF.length || !ORIG) return; const L = DEF; DEF = []; L.sort((a, c) => a[0].y - c[0].y); for (const [v, s, a] of L) { try { drawSol(v, ORIG, s, a); } catch (e) { console.warn('R695 def', e); } } }
  const ENT = { layer: 1, life: 1e12, t: 0, r695: 1, draw() { flushDef(); } };
  function entOn() { try { if (typeof FX !== 'undefined' && FX[0] !== ENT) { const i = FX.indexOf(ENT); if (i >= 0) FX.splice(i, 1); FX.unshift(ENT); } } catch (e) {} }

  // ---------- 六芒星灵潮阵 ----------
  // st = { lit: [5 个角当前亮度 0..1], tgt: [目标 0/1], tr: { k, t0 } 过渡, ch: t0 蓄满, hold: bool, bu: t0 爆发, back: t0 爆发后回潮, off: [dx,dy], a: 整体透明 }
  function hexNew() { return { lit: [0, 0, 0, 0, 0], tgt: [0, 0, 0, 0, 0], tr: [null, null, null, null, null], ch: null, hold: false, bu: null, back: null, a: 0, dim: 0, last: {} }; }
  function hPath(n, L, f) { return 'h/' + n + '/' + L + '/' + p3(f + 1) + '.webp'; }
  function hPre(n) { const m = MH && MH[n]; if (!m || PRE['h' + n]) return; PRE['h' + n] = 1; for (const L of ['b', 'f']) if (m[L]) for (let f = 0; f < m.n; f++) img(hPath(n, L, f), 1); }
  function hPreAll() { if (!MH) return false; for (const n of ['L0', 'D1', 'D2', 'D3', 'D4', 'D5', 'E1', 'E2', 'E3', 'E4', 'E5', 'H']) hPre(n); return true; }
  // mx = 0..1：0 = 按新阵型变换，1 = 原整屏坐标（灵潮崩后段的跨殿浪墙 / 落在我方的光柱用原坐标，不压扁）
  function hDraw(st, n, L, f, a, mx) { const m = MH[n]; if (!m || !m[L] || a <= .01) return; const im = img(hPath(n, L, f)) || st.last[n + L]; if (!im) return; st.last[n + L] = im; const r = m[L], o = st.off || [0, 0];
    const w = mx || 0, sx = LAY.sx + (1 - LAY.sx) * w, sy = LAY.sy + (1 - LAY.sy) * w, cx = LAY.c[0] + (LAY.c0[0] - LAY.c[0]) * w, cy = LAY.c[1] + (LAY.c0[1] - LAY.c[1]) * w;
    ctx.globalAlpha = Math.min(1, a); ctx.drawImage(im, cx + (r[0] + o[0] - LAY.c0[0]) * sx, cy + (r[1] + o[1] - LAY.c0[1]) * sy, r[2] * sx, r[3] * sy); }
  function hTick(st) { const t = nowS(), dt = Math.min(.1, t - (st.tk || t)); st.tk = t;
    for (let i = 0; i < 5; i++) { if (st.tr[i]) { const f = (t - st.tr[i]) * FPS; if (f >= 18) st.tr[i] = null; }
      const g = st.tgt[i] ? (st.tr[i] ? Math.max(0, Math.min(1, ((t - st.tr[i]) * FPS - 12) / 6)) : 1) : 0; st.lit[i] += (g - st.lit[i]) * Math.min(1, dt * (st.tgt[i] ? 14 : 3)); }
    if (st.bu != null && (t - st.bu) * FPS >= 96) { st.bu = null; st.back = t; st.a = 0; }
    if (st.ch != null && (t - st.ch) * FPS >= 48) { st.ch = null; st.hold = true; }
    const ga = st.on ? (st.back != null ? Math.min(1, (t - st.back) / .9) : 1) : 0; st.a += (ga - st.a) * Math.min(1, dt * 4);
    // 压暗：Codex dim（循环按亮角数插值；蓄满 / 爆发按逐帧表）
    let dm = 0; const D = MH.dim, n = st.lit.reduce((s, v) => s + v, 0);
    if (st.bu != null) dm = D.B[Math.min(95, Math.floor((t - st.bu) * FPS))]; else if (st.ch != null) dm = D.C[Math.min(47, Math.floor((t - st.ch) * FPS))]; else dm = (D.L0[0] + (D.L5[0] - D.L0[0]) * n / 5) * st.a + (st.hold ? .04 : 0);
    st.dim += (dm - st.dim) * Math.min(1, dt * 8); }
  function hLayer(st, L) { const t = nowS(), ph = Math.floor(t * FPS) % 48; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (st.bu != null) { const f = Math.floor((t - st.bu) * FPS); if (f < 96) { hPre('B'); hDraw(st, 'B', L, Math.max(0, f), 1, Math.max(0, Math.min(1, (f - 28) / 16))); } ctx.restore(); return; }
    if (st.ch != null) { const f = Math.max(0, Math.min(47, Math.floor((t - st.ch) * FPS))); hDraw(st, 'C', L, f, st.a); ctx.restore(); return; }
    hDraw(st, 'L0', L, ph, st.a);
    for (let i = 0; i < 5; i++) { if (st.lit[i] > .01) hDraw(st, 'D' + (i + 1), L, ph, st.a * st.lit[i]);
      if (st.tr[i]) { const f = Math.floor((t - st.tr[i]) * FPS); if (f >= 0 && f < 18) hDraw(st, 'E' + (i + 1), L, f, st.a * Math.max(0, Math.min(1, (18 - f) / 6))); } }
    if (st.hold) hDraw(st, 'H', L, 0, st.a * (.75 + .25 * Math.sin(t * 7))); ctx.restore(); if (L === 'f') flow(st); }
  // R699：灵脉汇聚点（阵心上方）→ 殷无赦手中玉玺：一道金光常连着（亮度随亮角数 / 蓄满走），另有一段光沿光束往玉玺流（0.75 秒一趟）
  let FB = null, FBM = null; fetch('r690/meta.json?v=2').then(r => r.json()).then(j => { FBM = j.beam; }).catch(() => {});
  function sealNow() { const b = B(), e = b && b._r666 && b._r666.e; if (!e || !isYws(e)) return null; const k = e._r695k || 1, fx = e.x + (e.ox || 0), fy = e.y + (e.oy || 0), S = e._r690;
    if (S && S.sx != null && window.R690 && R690.on(e)) return [fx + (S.sx - fx) * k, fy + (S.sy - fy) * k]; return [fx + LAY.sealOff[0] * k, fy + LAY.sealOff[1] * k]; }
  // R722（12-12 作者看宣传片：「玉玺那个黄光是什么意思？没看懂，不需要有那个黄光」）：这道阵心 → 玉玺的常连金光是代码挂的（借 r690 兵符单束金光贴图），
  //   默认关掉；要看回来：页面里 window.R722_SEALBEAM = true，或网址带 ?sealbeam
  const BEAM_ON = () => { try { return !!window.R722_SEALBEAM || /[?&]sealbeam\b/.test(location.search); } catch (e) { return false; } };
  function flow(st) { if (!BEAM_ON() || !FBM || !MH) return; if (!FB) { FB = new Image(); FB.src = 'r690/fu_beam.webp?v=2'; } if (!(FB.complete && FB.naturalWidth)) return;
    const t = nowS(), n = st.lit.reduce((s, v) => s + v, 0), bu = st.bu != null ? Math.max(0, 1 - (t - st.bu) * FPS / 20) : 1;
    let a = st.a * bu * (st.ch != null || st.hold ? .95 + .05 * Math.sin(t * 9) : .3 + .5 * n / 5); if (a < .02) return;
    const p0 = TX(MH.seal[0], MH.seal[1]), p1 = sealNow(); if (!p1) return; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy); if (d < 30) return;
    const BM = FBM, A0 = BM.anchor[0], L0 = BM.tip[0] - A0, kx = d / L0, ky = .55, ph = (t / .75) % 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(p0[0], p0[1]); ctx.rotate(Math.atan2(dy, dx));
    ctx.globalAlpha = Math.min(1, a * (.55 + .1 * Math.sin(t * 5))); ctx.drawImage(FB, 0, 0, BM.w, BM.h, -A0 * kx, -BM.anchor[1] * ky, BM.w * kx, BM.h * ky);
    const w = L0 * .32, x0 = A0 + (L0 + w) * ph - w, s0 = Math.max(A0, x0), s1 = Math.min(BM.tip[0], x0 + w);
    if (s1 > s0 + 2) { ctx.globalAlpha = Math.min(1, a * .9 * Math.sin(Math.PI * Math.min(1, ph * 1.15))); ctx.drawImage(FB, s0, 0, s1 - s0, BM.h, (s0 - A0) * kx, -BM.anchor[1] * ky * 1.3, (s1 - s0) * kx, BM.h * ky * 1.3); }
    ctx.restore(); }
  let HST = null;   // 当前要画的阵（r689 每帧交）
  const hex = { make: hexNew, pre: hPreAll, preAll: () => { if (!hPreAll()) return false; hPre('C'); hPre('B'); return true; }, ready: () => { if (!hPreAll()) return false; for (const p in IM) if (/^h\//.test(p) && !(IM[p].complete && IM[p].naturalWidth)) { IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(IM[p]); return false; } return true; },
    set: st => { HST = st; }, light: (st, i) => { st.tgt[i] = 1; st.tr[i] = nowS(); hPre('E' + (i + 1)); }, unlight: (st, i) => { st.tgt[i] = 0; st.tr[i] = null; },
    charge: st => { hPre('C'); st.ch = nowS(); st.hold = false; }, burst: st => { hPre('B'); st.bu = nowS(); st.ch = null; st.hold = false; }, calm: st => { st.hold = false; st.ch = null; },
    pos: i => { const v = MH && MH.pos.vertices[i]; return v ? TX(v.screenFoot[0], v.screenFoot[1]) : null; }, hit: () => (MH ? MH.hit : 60), seal: () => MH && TX(MH.seal[0], MH.seal[1]), meta: () => MH,
    bossFoot: () => (MH ? LAY.foot.slice() : null), lay: LAY };
  drawFx = (orig => function (layer) { const L = layer || 0; const b = B();
    if (L === 0) { DEF.length = 0; LQ.length = 0; entOn();
      try { const st = HST; if (st && b && MH && (st.on || st.a > .01 || st.bu != null)) { hTick(st); if (st.dim > .005) { ctx.save(); ctx.fillStyle = `rgba(4,2,10,${Math.min(.6, st.dim)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } hLayer(st, 'b'); } } catch (e) { console.warn('R695 hex0', e); } }
    const r = orig.apply(this, arguments);
    if (L === 1) { try { if (DEF.length) flushDef(); } catch (e) {}   // 保险：FX 条目没被画到（被别的模块清掉）就在这里补画
      try { const st = HST; if (st && b && MH && (st.on || st.a > .01 || st.bu != null)) hLayer(st, 'f'); } catch (e) { console.warn('R695 hex1', e); }
      try { for (const e of LQ) drawLights(e); } catch (e) { console.warn('R695 lq', e); } LQ.length = 0; }
    return r; })(drawFx);

  // ---------- 点选：阴兵热区放大，与首领重叠时先选阴兵 ----------
  function hitSol(t, list) { if (window.R711) t = R711.toW(t); let best = null, bd = 1e9; for (const u of list) { if (!u.alive || !u._r695) continue; const m = meta(u._r695.v, u._r695.t), bx = m && m.idle ? m.idle.box : [-120, -240, 240, 240];
      const hw = Math.max(80, Math.min(92, bx[2] * .36 * LAY.q)), top = u.y + bx[1] * LAY.q, bot = u.y + 20;
      if (t.x < u.x - hw || t.x > u.x + hw || t.y < top || t.y > bot) continue;   // R698：热区按缩小后的身形，五个角互不重叠（R699：这句上一版被并进注释里了 → 点哪都选中阴兵，修回）
      const d = Math.abs(t.x - u.x) + Math.abs(t.y - (u.y - (u.h || 240) * .5)) * .6; if (d < bd) { bd = d; best = u; } } return best; }

  // R699：P1 殷无赦退到左后方（脚 y≈495），按「脚 − 345 / 360 / 400」飘的招式名（召阴兵、御赐兵符、满朝文武、玺碎…）会顶进左上血条 → P1 时左半屏飘字最高到 y=240（字自己还会往上飘 50）
  if (typeof floatText === 'function') floatText = (o => function (x, y) { try { if (y < 240 && x < 600 && window.R689 && R689.p1 && R689.p1()) { const a = [...arguments]; a[1] = 240; return o.apply(this, a); } } catch (e) {} return o.apply(this, arguments); })(floatText);
  const pending = () => { let n = 0; for (const p in IM) { const im = IM[p]; if (!(im.complete && im.naturalWidth)) { n++; if (im.__q && window.IMG_GUARD) IMG_GUARD.bump(im); } } return n; };   // 测试 / 录屏：已请求的全部插队，返回还没到的张数
  window.R695 = { V, NAME, meta: () => MS, pre, ready, pending, attach, play, chest, hex, hitSol, isYws, glow: GLOW, dbg: () => ({ ms: !!MS, mh: !!MH, imgs: Object.keys(IM).length }) };
})();
