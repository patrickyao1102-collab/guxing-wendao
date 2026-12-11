// ================= R698 · 殷无赦 P1→P2「五拍」转阶段（Codex R694 v1）+ P2 新版待机（去旧剑本体 + 新七剑光层）（只进测试版）=================
// R699（12-11）：前四拍（文件 0–131）光层换 Codex R698「五拍 v2」加强版（碎玺掌心聚亮 + 外层金白浪 / 内层碧光分开扩散 + 玉屑；静怒暗焰压进脚下紫金蓄光；
//   帝威有高度的浪墙横推 + 三人各自爆心 / 冲击环 / 退光；拔剑双股螺旋收光 + 金柱分芯与外焰 + 出鞘横扫）：v2 的 外晕 / 彩光 / 白芯 三档在 Mac 上相加合成一层（同一平面），
//   照旧按非黑框裁、整屏软光半分辨率；泛光按 v2 光层 + 剑层重烘；闪白 / 震屏换 v2 逐帧事件表（第 105 帧出鞘多了震屏，闪白整体略收）。帧数、节拍、事件帧、本体与 v1 相同。
//   v2 的七剑是「剑环 A」版：111 帧起出的剑（剑环后）和 133–156「扇形归环」接的是新剑环待机，和游戏现在的 P2 待机（v1 七剑扇形）接不上
//   → 七剑 / 剑阵 / 帝剑和第五拍「定势」（132–155）仍用 v1，剑环正式版以后另接。新层：xg 玺心蓄光 / bxs 白芯爆心 / wl 碎玺外浪 / nl 碧金内浪 / xs 帝威蓄势 /
//   ld 帝威浪底 / qw 紫金浪墙 / r1–r3 重伤环 / nx 内旋碎金 / lx 螺旋归玺 / zw 金柱外焰 / zx 金柱白芯 / hs 出鞘横扫（其余同名层为 v2 新图）。
// 素材：Codex交付/R694_殷无赦转P2演出/v1 → 在 Mac 上处理成 r698/：
//   b/0000–0155.webp = 「本体」去旧剑显示轨（560×540 画布按 alpha 外接框裁，meta.body 记框；舞台脚锚 (326,504)，舞台像素 = 游戏像素）；
//   <层>/NNNN.webp  = 27 个光层（黑底 RGB，按每帧非黑外接框裁；整屏大的软光层 0.5 倍存，meta.L[层].sc），lighter 叠加；
//   bl/NNNN.jpg     = Codex 两级泛光（320×180 半径 3 ×0.5 + 160×90 半径 5 ×0.22）按全部光层逐帧烘好的 320×180 小图，放大 lighter 叠加；
//   a/s0–s6.mp3     = 01_五拍连播 的合成冲击声 / 剑鸣，在每个顿帧处切段（顿帧时声音跟着停 0.1 秒，之后接着放，不和画面错开）。
// 时序（文件号 = 时序表帧 − 1）：碎玺 1–19（3 爆点、3–4 白芯）/ 静怒 20–48（22 台词一）/ 帝威 49–72（53 起波，58/60/62 打三人）/ 拔剑 73–132（80 台词二，105 剑鸣，111–129 每 3 帧一剑）/ 定势 133–156。
// 画法（Codex 接入说明）：先压暗舞台（只压背景，不压人物）→ 后光（drawFx 0）→ 本体（drawUnit）→ 前光 → 泛光（drawFx 1）→ 闪白、震屏（S.flash / S.shake，按逐帧事件表）。
// 坐标：
//   本体与首领身上的光：舞台点 p → 锚点 + (p − (326,504)) × k。开场锚点 / 比例 = P1 当时的脚底和缩放（r695 把 P1 缩到 0.86），碎玺这 18 帧（闪白 + 震屏里）平滑过渡到
//   P2 位置 (360,565) + (57,1)、比例 1.0135 —— 这是 Codex 显示轨对上游戏 P2 旧待机的实测配准（Codex 自己说原版轨要左移 51，这里用模板匹配量的头躯对齐值），过场末帧直接接 P2 待机不跳。
//   命中 1–3 / 闪爆 1–3：Codex 是按游戏三人站位画的（叶孤星 975,615 / 云霆 1115,490 / 林雪 1180,640）→ 按各自实际站位平移。
//   帝威波 / 地裂（从首领脚下扫到我方）：首领端跟首领锚点、我方端跟三人重心，中间线性（横向伸缩 + 纵向错切）。
// 玩法：P1 第三次砸玉玺（r666 连续打断 3 次 → M.rage）那一刻接管（不再播 r666 的旧「暴怒 + 拔剑」两段），战斗停走（state = yws698），过场完直接进持剑（R666.forceMode）。
//   帝威波 58 / 60 / 62 帧各打我方一人（叶孤星 / 云霆 / 林雪）：沿用 P1 原暴怒数值 —— 打到只剩 20 血（不致死，防御减 60%），P2 第一剑「最大血 60%」的设计不变。
//   顿帧：时序表 3 / 53 / 58 / 60 / 62 帧各停 0.1 秒（声音同停）。台词一 = r657 现成配音 ywsm_rage_1；台词二「既然如此——朕，御驾亲征。」12-11 傍晚补了配音
//   （r657/vo/ywsm_t12_qinzheng.mp3，小云雀 3 个候选，见下面「台词二配音」；之前只出字幕）。
//   帝威（49 帧）起配乐切 P2「七剑出鞘」。
// P2 待机（Codex「其他 P2 招式没有改造」，旧剑仍烘在其他动作里）：P2 待机 / 受击时，r651 画旧待机那一笔换成新版本体（0155 那张）+ 新七剑 / 帝剑 / 剑阵光层（0155–0202 循环）；
//   出其他招式时本体照旧（旧剑在动作里），新剑光层 6 帧淡出、回待机再 6 帧淡入（光层可以淡，本体不交叉淡）。
// 开关：window.R698_OFF = true 或网址带 ?r698off → 旧过场 + 旧待机。
// R702（12-11）：P2 换 Codex R698「A 版剑环」后，第 95–156 帧（文件 94–155）的 帝剑 / 剑阵 / 七剑 / 泛光 改由 R702 画 v2 版（剑环后层 111 起、定势 133–156 扇形收成剑环，末帧 = 剑环 0000），
//   这里不再画 v1 的 jz / j1–j7 / dijian 和这几帧的 v1 泛光；P2 待机 / 受击也交给 R702（r702_ywsp2ring.js）。R702 关掉（R702_OFF）就照旧。
(function () {
  const OFF = () => { try { return !!window.R698_OFF || /[?&]r698off\b/.test(location.search); } catch (e) { return false; } };
  if (window.R698 || typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const V = '?v=2', FPS = 24, nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const p4 = n => String(n).padStart(4, '0');
  let MJ = null; fetch('r698/meta.json' + V).then(r => r.json()).then(j => { MJ = j; }).catch(() => {});
  const IM = {}; const img = (p, q) => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r698/' + p + V; }
    if (!q && im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };
  const FOOT = [326, 504], HOME = [360, 565], P2X = [57, 1, 1.0135], FEET = [[975, 615], [1115, 490], [1180, 640]], RAGE_HP = 20;
  const HS = [2, 52, 57, 59, 61], HOLD = .1;   // 顿帧（文件号）
  const ASEG = [0, 3, 53, 58, 60, 62, 105];      // 音效段起播时刻（× 1/24 秒，按过场自己的时钟）
  const HERO = { h1: 0, f1: 0, r1: 0, h2: 1, f2: 1, r2: 1, h3: 2, f3: 2, r3: 2 }, WAVE = new Set(['bo', 'dl', 'ld', 'qw']);
  const IDLE_L = ['jz', 'j1', 'j2', 'j3', 'j4', 'j5', 'j6', 'j7', 'dijian'], LINE2 = '既然如此——朕，御驾亲征。';
  const LOG = []; const log = (a, o) => { LOG.push(Object.assign({ t: +nowS().toFixed(2), a }, o || {})); if (LOG.length > 500) LOG.shift(); };
  const off = () => { try { return typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode); } catch (e) { return false; } };

  // ---------- 台词二配音（12-11 小云雀 Seed Audio 1.5，挂 ref_yinwushe 参考音 = P1 人形帝王声线，干声，响度 -16 LUFS 同 yws_p1n_* / ywsm_precap；做法见 小云雀配音流程备忘_1211.md）----------
  // 3 个候选：r657/vo/ywsm_t12_qinzheng_c1..c3.mp3，游戏默认用 L2PICK 那一个（复制成 r657/vo/ywsm_t12_qinzheng.mp3）；三个候选都进测试面板「声音测试」（VOICE_LAB，写法同 r689）。
  // 键用 ywsm_ 开头 = R657 里的「必念」台词（排队不作废，首领等它快念完才出下一手）；走 R657.vo 单声道排队，字幕随配音一起出（R657 画）。
  // 小云雀原声句内两处停顿各 1.0–1.3 秒（整句约 5 秒，过场只剩 2.7 秒），剪成「既然如此」后 0.62 秒、「朕」后 0.50 秒 → 整句约 4 秒；没剪的原声在云端 /home/claude/ywsm4/seg/*_orig.wav。
  const L2KEY = 'ywsm_t12_qinzheng', L2DUR = 4.02, L2PICK = 1;   // L2DUR = 默认候选的时长（秒）
  const L2DESC = ['冷而慢，压着怒意，像从牙缝里一个字一个字挤出来；朕之后顿半秒；御驾亲征一字一顿，沉稳落地，最后一个字往下收',
    '平静得可怕，声音压得很低，怒意藏在冷里；既然如此轻而慢，朕加重后停顿，御驾亲征低沉厚重、不紧不慢，像在金殿上宣一道旨',
    '前半句冷冷带过，带一丝被冒犯后的冷笑，随即收住；朕字沉下去、顿住；御驾亲征比前面更重更慢，杀意和帝王威压都在里面，但不提高音量、不喊'];   // 候选 1–3 的语气（小云雀提示词原话）
  function l2reg() { try { const A = window.R657, D = A && A.D && A.D.vo; if (!D) return false; if (!D[L2KEY]) D[L2KEY] = ['殷无赦', LINE2, L2DUR]; return true; } catch (e) { return false; } }
  l2reg();
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []); L2DESC.forEach((d, j) => L.push({ group: '殷无赦·转 P2「御驾亲征」配音候选（小云雀 12-11）', name: '既然如此——朕，御驾亲征 候选' + (j + 1) + (L2PICK === j + 1 ? '（游戏默认）' : ''), desc: '“' + LINE2 + '” ' + d, src: 'r657/vo/' + L2KEY + '_c' + (j + 1) + '.mp3' })); } catch (e) {}

  // ---------- 预载 ----------
  const R7 = () => !!(window.R702 && R702.owns && R702.owns());   // R702 接管第 94 帧起的剑 / 剑阵 / 帝剑 / 泛光 和 P2 待机
  function want(idleOnly) { const L = []; if (!MJ) return L; const r7 = R7();
    if (!idleOnly) for (let i = 0; i < 156; i++) L.push('b/' + p4(i) + '.webp');
    L.push('b/0155.webp');
    for (const k in MJ.L) { if (idleOnly && !IDLE_L.includes(k)) continue; for (const f in MJ.L[k].f) { if (idleOnly && +f < 155) continue; if (r7 && IDLE_L.includes(k) && +f >= 94) continue; L.push(k + '/' + p4(+f) + '.webp'); } }
    if (!idleOnly) for (const f of MJ.bloom) if (f <= 155 && !(r7 && f >= 94)) L.push('bl/' + p4(f) + '.jpg');
    return L; }
  let preT = 0, preI = 0;
  function pre() { if (!MJ) return false; if (!preT) { preT = 1; for (const p of want(false)) img(p, 1); } return true; }
  function preIdle() { if (!MJ) return false; if (!preI) { preI = 1; for (const p of want(true)) img(p, 1); } return true; }
  function pending(idleOnly) { if (!MJ) return 1e9; let n = 0; if (!idleOnly && R7()) { try { R702.preTail(); n += R702.pendingTail(); } catch (e) {} } for (const p of want(idleOnly)) { const im = IM[p] || (img(p, 1), IM[p]); if (!(im.complete && im.naturalWidth)) { n++; if (im.__q && window.IMG_GUARD) IMG_GUARD.bump(im); } } return n; }
  function release() { const keep = new Set(want(true)); for (const p in IM) if (!keep.has(p)) { try { IM[p].src = ''; } catch (e) {} delete IM[p]; } preT = 0; }

  // ---------- 过场状态 ----------
  let X = null;   // { b, e, M, vt, last, hold, hsi, ai, fi, from, dim, tg, st0, tw, ready, lastB }
  function heroMap(b) { const hs = ((b && b.heroes) || []).filter(h => h && h.alive), out = [null, null, null], used = new Set();
    for (let i = 0; i < 3; i++) { let best = null, bd = 1e9; for (const h of hs) { if (used.has(h)) continue; const d = Math.hypot(h.x - FEET[i][0], h.y - FEET[i][1]); if (d < bd) { bd = d; best = h; } } if (best) { used.add(best); out[i] = best; } }
    return out; }
  function start(b, M) { const e = M.e; pre();
    X = { b, e, M, vt: 0, last: nowS(), hold: 0, hsi: 0, ai: 0, fi: -1, from: { x: e.x, y: e.y, k: e._r695k || 1 }, dim: 0, tg: heroMap(b), st0: b.state, tw: nowS(), ready: false, lastB: null, kb: [] };
    M.rage = false; M.body = null; M.stagger = 0; M.mode = 'r698'; delete e._r695home; e._r698hold = 1; e.gauge = 0;
    try { if (window.R657 && R657.VQ) R657.VQ.length = 0; } catch (er) {}   // 排队没念的旧台词（玺碎、阴兵喊话…）作废，台词一按时出
    log('start', { from: [Math.round(e.x), Math.round(e.y), +(X.from.k).toFixed(3)], pend: pending(false) }); }
  function playA(i) { if (off()) return; try { const a = new Audio('r698/a/s' + i + '.mp3' + V); a.volume = .95; a.play().catch(() => {}); } catch (e) {} }
  function sub(text, dur) { try { const A = window.R657; if (A && A.SUB) { Object.assign(A.SUB, { who: '殷无赦', text, t0: nowS(), dur }); return; } } catch (e) {} try { toast('殷无赦：' + text, 2600); } catch (e) {} }
  function hitHero(i) { const H = X.tg[i]; if (!H || !H.alive) return;
    let loss = Math.max(0, H.hp - RAGE_HP); if (H.buffs && H.buffs.def) { delete H.buffs.def; loss = Math.round(loss * .4); try { floatText(H.x, H.y - H.h - 10, '格挡', '#9fd3ff', 36); } catch (e) {} }
    const h0 = H.hp; H.hp = Math.max(1, H.hp - loss); H.hurt = 1; X.kb.push({ H, t0: nowS() });
    if (h0 > H.hp) try { floatText(H.x + (Math.random() * 30 - 15), H.y - H.h * .7, String(h0 - H.hp), '#ff6a5a', 58); } catch (e) {}
    try { if (typeof sfx === 'function') sfx('hit'); } catch (e) {}
    log('hit', { who: H.name, hp: [h0, H.hp], max: H.maxhp }); }
  function onFrame(k) { const ev = MJ.ev[k] || [k + 1, 0, 0, 0, 0], tl = k + 1; X.dim = ev[1];
    if (ev[2] > 0) { try { S.flash = Math.max(S.flash || 0, ev[2]); S.flashColor = '#fff4e2'; } catch (e) {} }
    if (ev[3] || ev[4]) { try { S.shake = Math.max(S.shake || 0, Math.hypot(ev[3], ev[4]) * .9); } catch (e) {} }
    if (tl === 22) { let ok = false; try { const A = window.R657; if (A && A.D && A.D.vo && A.D.vo.ywsm_rage_1) { A.vo('ywsm_rage_1'); ok = true; } } catch (e) {} if (!ok) sub(MJ.voice[0].text, 3.2); log('line1', { vo: ok }); }
    if (tl === 49) { try { if (window.R657 && R657.music) R657.music('yws', 1); } catch (e) {} log('bgm'); }
    if (tl === 58) hitHero(0); if (tl === 60) hitHero(1); if (tl === 62) hitHero(2);
    if (tl === 80) X.l2 = 1; }
  // 台词二：第 80 帧起，等台词一念完再出（台词一配音 3.2 秒，实际约第 91 帧出）。有配音 → R657.vo（字幕跟着配音出；到 140 帧台词一还没念完就交给 R657 排队，必念不丢）；
  //   R657 不在 / 没登记上 → 只出字幕（旧做法）。配音约 4 秒，会念到过场结束后 1.3 秒左右（P2 开打头一息），R657.holding() 会让首领等它念完再出手。
  function line2() { if (X.l2 !== 1) return; let busy = false; try { busy = !!(window.R657 && R657.busy && R657.busy()); } catch (e) {} if (busy && X.fi < 140) return; X.l2 = 2;
    let ok = false; try { const A = window.R657; if (l2reg() && typeof A.vo === 'function') { A.vo(L2KEY); ok = true; } } catch (e) {}
    if (!ok) sub(LINE2, 3.4); log('line2', { vo: ok, f: X.fi }); }
  function tick() { if (!X) return; const b = B(); if (b !== X.b) { X = null; return; }
    const t = nowS(); let dt = Math.min(.1, Math.max(0, t - X.last)); X.last = t;
    for (let i = X.kb.length - 1; i >= 0; i--) { const q = X.kb[i], a = (t - q.t0) / .42; if (a >= 1) { q.H.ox = 0; X.kb.splice(i, 1); continue; } q.H.ox = 34 * (a < .22 ? Math.sin(a / .22 * Math.PI / 2) : Math.cos((a - .22) / .78 * Math.PI / 2)); }   // 受击后仰：往右推 34 再回来
    if (!X.ready) { if (pending(false) === 0 || t - X.tw > 4) { X.ready = true; log('ready', { wait: +(t - X.tw).toFixed(2) }); } else return; }
    if (X.hold > 0) { X.hold -= dt; if (X.hold > 0) return; dt = -X.hold; X.hold = 0; }
    X.vt += dt;
    while (X.hsi < HS.length && X.vt >= (HS[X.hsi] + 1) / FPS) { const bd = (HS[X.hsi] + 1) / FPS, over = X.vt - bd; X.hsi++; X.vt = bd - 1e-6; X.hold = HOLD - over; if (X.hold > 0) break; X.vt = bd + (-X.hold); X.hold = 0; }
    const f = Math.floor(X.vt * FPS + 1e-6);
    for (let k = X.fi + 1; k <= Math.min(f, 155); k++) onFrame(k); X.fi = Math.max(X.fi, Math.min(f, 155));
    line2();
    if (X.hold <= 0) while (X.ai < ASEG.length && X.vt >= ASEG[X.ai] / FPS - 1e-6) playA(X.ai++);
    const q = ease(Math.max(0, Math.min(1, (X.fi - 1) / 17))); X.e.x = X.from.x + (HOME[0] - X.from.x) * q; X.e.y = X.from.y + (HOME[1] - X.from.y) * q;
    if (f >= 156) finish(); }
  const ease = p => p * p * (3 - 2 * p);
  function finish() { const { b, e, M } = X; for (const q of X.kb) q.H.ox = 0; X = null;
    e.x = HOME[0]; e.y = HOME[1]; e._r695k = 1; delete e._r698hold; delete e._r695home;
    try { const s = R651.st(e); s.form = 1; s.clip = 'idle'; s.t0 = nowS(); s.pend = 0; s.last = null; s.trans = null; } catch (er) {}
    M.rage = false; M.body = null; M.mode = 'switch'; try { R666.forceMode('sword'); } catch (er) { console.warn('R698 sword', er); } M.body = null;
    IDL.t0 = nowS(); IDL.a = 1;
    try { const nm = R651.ix().forms[1].name; floatText(e.x + 40, e.y - 360, nm, '#e6c2ff', 46, 1.4, typeof BRUSH !== 'undefined' ? BRUSH : undefined); } catch (er) {}
    if (b.state === 'yws698') b.state = 'run'; release(); log('end', { mode: M.mode }); }

  // ---------- 坐标 ----------
  function bossXf() { if (X) { const q = ease(Math.max(0, Math.min(1, (X.fi - 1) / 17))), a = { x: X.from.x - X.from.k, y: X.from.y - 2 * X.from.k, k: X.from.k }, z = { x: HOME[0] + P2X[0], y: HOME[1] + P2X[1], k: P2X[2] };
      return { x: a.x + (z.x - a.x) * q, y: a.y + (z.y - a.y) * q, k: a.k + (z.k - a.k) * q }; }
    const b = B(), e = b && b._r666 && b._r666.e; return e ? { x: e.x + (e.ox || 0) + P2X[0], y: e.y + (e.oy || 0) + P2X[1], k: P2X[2] } : { x: HOME[0] + P2X[0], y: HOME[1] + P2X[1], k: P2X[2] }; }
  // 整屏光层（冲击环、玉屑、倒卷、剑气、帝威波、地裂…）在 Codex 舞台上是贴着画面边的：挪到首领实际位置 / 伸缩后，贴边那一侧会露出一条硬边
  //   → 量出这一帧画到屏上的外框，贴边的那几侧以首领脚底为中心再放大，直到盖过屏幕边（最多 1.6 倍）。
  function cover(r, map, ax, ay) { const c = [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]].map(p => map(p[0], p[1])), xs = c.map(p => p[0]), ys = c.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let s = 1;
    if (r[0] <= 1 && x0 > 0 && ax > x0) s = Math.max(s, ax / (ax - x0)); if (r[0] + r[2] >= 1279 && x1 < W && x1 > ax) s = Math.max(s, (W - ax) / (x1 - ax));
    if (r[1] <= 1 && y0 > 0 && ay > y0) s = Math.max(s, ay / (ay - y0)); if (r[1] + r[3] >= 719 && y1 < H && y1 > ay) s = Math.max(s, (H - ay) / (y1 - ay));
    s = Math.min(1.6, s); if (s > 1.001) { ctx.translate(ax, ay); ctx.scale(s, s); ctx.translate(-ax, -ay); } }
  function drawLayer(k, f, xf, a) { const L = MJ.L[k], r = L && L.f[f]; if (!r) return; const im = img(k + '/' + p4(f) + '.webp'); if (!im) return; ctx.globalAlpha = a;
    if (HERO[k] != null) { const i = HERO[k], H = X && X.tg[i], dx = H ? H.x + (H.ox || 0) - FEET[i][0] : 0, dy = H ? H.y + (H.oy || 0) - FEET[i][1] : 0; if (X && !H) return; ctx.drawImage(im, r[0] + dx, r[1] + dy, r[2], r[3]); return; }
    if (WAVE.has(k) && X) { const hs = X.tg.filter(Boolean), HC = [(FEET[0][0] + FEET[1][0] + FEET[2][0]) / 3, (FEET[0][1] + FEET[1][1] + FEET[2][1]) / 3];
      const HG = hs.length ? [hs.reduce((s, h) => s + h.x, 0) / hs.length, hs.reduce((s, h) => s + h.y, 0) / hs.length] : HC, HCc = hs.length ? [hs.reduce((s, h) => s + FEET[X.tg.indexOf(h)][0], 0) / hs.length, hs.reduce((s, h) => s + FEET[X.tg.indexOf(h)][1], 0) / hs.length] : HC;
      const bx = xf.x, by = xf.y, sx = (HG[0] - bx) / (HCc[0] - FOOT[0]), dyB = by - FOOT[1], dyH = HG[1] - HCc[1], sh = (dyH - dyB) / (HCc[0] - FOOT[0]);
      ctx.save(); ctx.transform(sx, sh, 0, 1, bx - FOOT[0] * sx, dyB - FOOT[0] * sh); ctx.drawImage(im, r[0], r[1], r[2], r[3]);
      // 波是贴着左右画面边的：横向伸缩后两边露出的空档，用最边上一条像素拉过去补满（光是连续的一片，看不出拉伸）
      const iw = im.naturalWidth, ih = im.naturalHeight, sw = Math.max(1, Math.round(iw * 12 / r[2])), xL = FOOT[0] - bx / sx, xR = FOOT[0] + (W - bx) / sx;
      if (r[0] <= 1 && xL < r[0]) ctx.drawImage(im, 0, 0, sw, ih, xL, r[1], r[0] - xL + 1, r[3]);
      if (r[0] + r[2] >= 1279 && xR > r[0] + r[2]) ctx.drawImage(im, iw - sw, 0, sw, ih, r[0] + r[2] - 1, r[1], xR - r[0] - r[2] + 1, r[3]);
      ctx.restore(); return; }
    ctx.save(); cover(r, (x, y) => [xf.x + (x - FOOT[0]) * xf.k, xf.y + (y - FOOT[1]) * xf.k], xf.x, xf.y - 200 * xf.k);
    ctx.drawImage(im, xf.x + (r[0] - FOOT[0]) * xf.k, xf.y + (r[1] - FOOT[1]) * xf.k, r[2] * xf.k, r[3] * xf.k); ctx.restore(); }
  function drawPlane(f, plane, a, only) { const xf = bossXf(), r7 = !only && f >= 94 && R7(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const k in MJ.L) { if (MJ.L[k].plane !== plane) continue; if (only && !only.includes(k)) continue; if (r7 && IDLE_L.includes(k)) continue; drawLayer(k, f, xf, a); }
    if (r7) { try { R702.tail(f, plane, a, xf); } catch (e) {} }
    if (plane === 'front' && !only && (r7 ? R702.tailBloom(f) : MJ.bloom.includes(f))) { const im = r7 ? R702.tailBloom(f) : img('bl/' + p4(f) + '.jpg'); if (im) { ctx.save(); ctx.globalAlpha = a; cover([0, 0, 1280, 720], (x, y) => [xf.x + (x - FOOT[0]) * xf.k, xf.y + (y - FOOT[1]) * xf.k], xf.x, xf.y - 200 * xf.k); ctx.drawImage(im, xf.x - FOOT[0] * xf.k, xf.y - FOOT[1] * xf.k, 1280 * xf.k, 720 * xf.k); ctx.restore(); } }
    ctx.restore(); }

  // ---------- P2 新版待机 ----------
  const IDL = { t0: 0, a: 0, at: 0 };
  function idleState(u) { if (!MJ || OFF() || R7() || !isYws(u) || !u.alive) return 0; const b = B(), M = b && b._r666; let s; try { s = R651.st(u); } catch (e) { return 0; }
    if (!s || s.form !== 1 || s.trans) return 0; if (M && M.body) return 0; return (s.clip === 'idle' || s.clip === 'hit') ? 2 : 1; }   // 2 = 待机 / 受击（换新本体）；1 = P2 在出别的招（旧本体，光层淡出）
  function p2form(u) { if (!MJ || OFF() || R7()) return false; try { const s = R651.st(u); return s.form === 1 && !s.trans; } catch (e) { return false; } }
  function idleFile() { const t = nowS(); if (!IDL.t0) IDL.t0 = t; const f = Math.floor((t - IDL.t0) * FPS + 1e-6); return 155 + ((f + 1) % 48); }

  // ---------- 开演前：等我方技能演出播完（12-11）----------
  // 第三次砸玺是我方这一手结算完才判的，那一刻我方的技能特效、招名横幅、伤害飘字往往还在播，五拍直接开演会叠在一起。
  //   → 暴怒已判但先不开演：战斗停走（state = yws698，首领气条清零、不播 r666 的碎玺本体——碎玺由五拍第一拍演），等场上我方演出播完再开演；
  //   最多等 PREW_MAX 秒，到点还没播完的我方特效直接收掉（寿命截到当前，回调照常走）。砸玺那一下自带的「玺碎」飘字 / 碎光是结算后才加的，不算我方特效、不等也不收。
  //   「还在播」= 我方这一手还没收招（state = act 且出手的是我方）/ 我方出手期间加进通用特效表 FX 的东西（特效、伤害飘字；addFx 时打标记）还有没播完的（剩 6 秒以上的当常驻光，不管）/ 书法招名横幅（S.overlay 里带 t 的那种）还在。
  let PREW = null; const PREW_MAX = 2;
  const fxList = () => { try { return typeof FX !== 'undefined' && Array.isArray(FX) ? FX : []; } catch (e) { return []; } };
  if (typeof addFx === 'function') addFx = (o => function (f) { try { const b = B(); if (f && b && b.state === 'act' && b.active && b.active.side === 'hero') f.__r698h = 1; } catch (e) {} return o.apply(this, arguments); })(addFx);
  const fxLive = f => f && f.__r698h && typeof f.life === 'number' && f.life - f.t > .1 && f.life - f.t < 6;
  function heroBusy(b, H) { try {
      if (b.state === 'act' && b.active && b.active.side === 'hero') return 'act';
      for (const f of fxList()) if (fxLive(f)) return 'fx';
      for (const o of (S.overlay || [])) if (o && typeof o.t === 'number' && typeof o.draw === 'function' && Object.keys(o).length <= 2) return 'banner';
    } catch (e) {} return ''; }
  function sweepFx(H) { let n = 0; try { for (const f of fxList()) if (fxLive(f)) { f.life = f.t; n++; } } catch (e) {} return n; }

  // ---------- 挂点 ----------
  updateBattle = (o => function (dt) { const b = B();
    try { if (b && !OFF() && MJ) { const M = b._r666;
        if (!X && M && M.e && M.lock && M.mode === 'tide' && M.ints >= 1) pre();   // 第一次砸玺之后就开始拉过场素材
        if (!X && M && M.e && M.e.alive && M.lock && M.mode === 'tide' && M.rage && b.state !== 'end') { pre();
          if (!PREW || PREW.M !== M) { PREW = { b, M, t0: nowS() }; M.body = null; M.stagger = 0; log('hold', { fx: fxList().filter(fxLive).length, st: b.state }); }
          const why = heroBusy(b, PREW), el = nowS() - PREW.t0;
          if (!why || el >= PREW_MAX) { const n = why ? sweepFx(PREW) : 0; log('go', { wait: +el.toFixed(2), why: why || '', swept: n }); PREW = null; start(b, M); }
          else { M.e.gauge = 0; if (b.state === 'run') b.state = 'yws698'; } }
        else if (PREW) { if (PREW.b === b && !X && b.state === 'yws698') b.state = 'run'; PREW = null; }
        if (X && X.b === b && b.state === 'run') b.state = 'yws698';
        if (X && X.b === b) { X.e.gauge = 0; for (const h of b.heroes || []) if (h.gauge > 96) h.gauge = 96; } } } catch (er) { console.warn('R698 upd', er); }
    return o.apply(this, arguments); })(updateBattle);
  // 过场中首领那一手：等过场完（过场末尾直接进持剑，这一手算掉）
  const mine = e => (X && X.e === e) || (PREW && PREW.M.e === e);
  enemyAct = (o => async function (e) { if (mine(e)) { for (let i = 0; i < 460 && mine(e); i++) await new Promise(r => setTimeout(r, 50)); return; } return o.apply(this, arguments); })(enemyAct);
  drawBattle = (o => function () { try { tick(); } catch (er) { console.warn('R698 tick', er); X = null; }
    try { const b = B(), e = b && b._r666 && b._r666.e; if (e && !X) { const st = idleState(e), t = nowS(), dt = Math.min(.1, t - (IDL.at || t)); IDL.at = t; if (st) preIdle(); IDL.a += ((st === 2 ? 1 : 0) - IDL.a) * Math.min(1, dt * 6); if (IDL.a < .01 && st !== 2) IDL.a = 0; } } catch (er) {}
    return o.apply(this, arguments); })(drawBattle);
  drawUnit = (orig => function (u) {
    if (X && u === X.e) { const f = Math.max(0, X.fi), im = img('b/' + p4(f) + '.webp'); if (im) X.lastB = { im, bb: MJ.body[f] }; const LB = X.lastB; if (!LB) return;   // 这一帧没到就顶上一帧（不画空）
      const xf = bossXf(); ctx.save(); ctx.drawImage(LB.im, xf.x + (LB.bb[0] - FOOT[0]) * xf.k, xf.y + (LB.bb[1] - FOOT[1]) * xf.k, LB.im.naturalWidth * xf.k, LB.im.naturalHeight * xf.k); ctx.restore(); return; }
    const ist = isYws(u) ? idleState(u) : 0; if (!ist && !(isYws(u) && p2form(u))) return orig.apply(this, arguments);
    const bi = ist === 2 ? img('b/0155.webp') : null;
    // r651 画 P2 待机 / 受击那一笔 → 换成新版本体（影子、血条、受击提亮、透明度照旧）；r651 的 P2 旧光轮（一圈旧剑 + 脚下冰剑阵）整个 P2 都不画（新剑阵 / 七剑在光层里）
    const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage; let done = false;
    ctx.drawImage = function (im) { const src = im && im.src; if (src && /\/r651\/aura\/p2_/.test(src)) return;
      if (bi && !done && src && /\/(r651|r691)\/p2\/(idle|hit)\//.test(src)) { done = true; const bb = MJ.body[155], xf = bossXf(); return di.call(this, bi, xf.x + (bb[0] - FOOT[0]) * xf.k, xf.y + (bb[1] - FOOT[1]) * xf.k, bi.naturalWidth * xf.k, bi.naturalHeight * xf.k); } return di.apply(this, arguments); };
    try { return orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; } })(drawUnit);
  drawFx = (orig => function (layer) { const L = layer || 0, b = B();
    if (L === 0 && X && b === X.b && X.dim > .003) { ctx.save(); ctx.fillStyle = `rgba(4,2,10,${Math.min(.6, X.dim)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const r = orig.apply(this, arguments);
    try { if (b && MJ && (L === 0 || L === 1)) { const pl = L === 0 ? 'back' : 'front';
        if (X && b === X.b && X.ready) drawPlane(Math.max(0, X.fi), pl, 1);
        else if (!X && IDL.a > .01) { const e = b._r666 && b._r666.e; if (e && e.alive && idleState(e)) drawPlane(idleFile(), pl, IDL.a, IDLE_L); } } } catch (er) { console.warn('R698 fx', er); }
    return r; })(drawFx);

  window.R698 = { V, LOG, meta: () => MJ, pre, preIdle, pending, ready: () => pending(false) === 0, st: () => X, idle: () => IDL, on: () => !OFF() && !!MJ,
    frame: () => (X ? X.fi : -1), active: () => !!X, holding: () => !!PREW };
})();
