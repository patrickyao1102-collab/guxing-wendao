// ================= R1038 · 贪狼剑意起手「点星式」（作者 12-23 04:31）=================
// 作者原话：点了追魂以后要卡很久，脚底才转六芒星，手指再转。改成一点就直接切到跟点星一样的施法姿势，手指和脚底的血色六芒星同时开始转，转完就发招；
//   剑不要了；夺魄、绝影也这样；技能时间越久，两个六芒星就转得越久。脚下的阵慢慢转，指尖的六芒星照旧。
// 这个文件是默认的起手；网址加 ?qsmode=sword（或 localStorage qs_ver=sword）就不接管，交回 qishou.js（v23，一个字没动）。
//
// 「卡很久」查到的来源，这里逐个去掉：
//   ① v23 点了以后先多等 0.35 秒，再等大立绘弹完 0.95 秒，光效时钟才开始走 → 都去掉，这三招不再弹大立绘；
//   ② 追魂 / 绝影的光效大图（cxfx/yg，解码后约 109MB）每放完一招就释放，下一招点了才重新读、重新解码、重新算光晕 → 在招式栏里选中这一招（或点选目标）时就先备好；夺魄的图同理；
//   ③ 剑：切姿势的第一帧就已经是点星那张人物，待机的剑不淡出；④ v23 脚下的阵头 4 帧透明度是 0、指尖的阵要半秒才亮 → 第一帧就看得见，两个一起起。
// 只动「点下去 → 出招」这一段的人物姿势和两个六芒星；光效、伤害、数值、音效、喊招文件都不动。
// 图：r1222qs/dx/ c00～c11 = 默认白袍血色点星姿势（原 r1222qs/cast 压小）；其他衣服各一张（那套衣服自己的施法图，只把星光预先改成血红）；
//     指尖六芒星 = 线上 v23 那个（点星指尖阵原画罩血红），原色原亮度；h3 = 点星指尖阵最外圈旋光预先存红，只在凝聚那半秒往指尖收；脚下血阵仍用 r1222qs/f/ 的 D_back / E_front，颜色不动。
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search);
  let ver = Q.get('qsmode'); try { if (!ver) ver = localStorage.getItem('qs_ver'); } catch (e) {}
  if (window.R1222QS || ver === 'sword' || Q.get('qs') === 'sword' || Q.has('qs915off')) return;
  const META = window.R1222QS_META; if (!META || !META.D_back || !META.E_front) return;
  const KEYS = /^b_yegx(_atk|_cast)?$/, VERQ = '?v=1';
  // rel：技能光效里的出招点（ms，和原来一样）；word：配音里招名两字的起音（秒）；D：点下去到光效时钟起步（ms）→ 六芒星一共转 D + rel：夺魄 1.4 秒 / 追魂 1.65 秒 / 绝影 2.25 秒
  const SK = {
    duopo: { rel: 1200, word: 1.35, D: 200, slot: 'hero:duopo' },
    zhuihun: { rel: 1350, word: 1.40, D: 300, slot: 'hero:tanlang' },
    jueying: { rel: 1850, word: 1.45, D: 400, slot: 'hero:jueying' },
  };
  const KEY2SK = { jueying: 'jueying', tanlang: 'zhuihun', duopo: 'duopo' };
  // 每套衣服施法图里指尖那颗星的位置（图高 500 的像素），指尖六芒星按它定位
  const STAR = { baipao: [74, 90], heiyao: [77, 91], jiaoling: [77, 91], guxing: [81, 91], guxing0: [81, 91], tianjian: [83, 91] }, STAR0 = [74, 90];
  const outfit = () => { try { const o = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : 'baipao'; return o === 'changfu' ? 'baipao' : o; } catch (e) { return 'baipao'; } };

  // ---------- 图：开打就读，全部解码好才算好 ----------
  const mk = src => { const im = new Image(); im.__ok = 0; im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { im.__ok = 1; }); }; im.src = src; return im; };
  const bump = im => { try { if (im && !im.__ok && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} };
  let DB = null, EF = null; const HX = [], MAN = {};
  const FIT = /^(changfu|heiyao|jiaoling|guxing0?|tianjian|d\d+)$/;
  function loadMan(id) { if (MAN[id]) return MAN[id]; if (id === 'baipao') { const L = []; for (let i = 0; i < 12; i++) L.push(mk('r1222qs/dx/c' + String(i).padStart(2, '0') + '.webp' + VERQ)); return (MAN[id] = L); } return FIT.test(id) ? (MAN[id] = [mk('r1222qs/dx/' + id.replace('guxing0', 'guxing') + '.webp' + VERQ)]) : null; }
  function load() {
    if (!HX.length) HX.push(mk('r1222qs/dx/h3.webp' + VERQ));
    try { const M = window.R68Material; if (M && M.preload) Promise.resolve(M.preload('')).catch(() => {}); } catch (e) {}
    const M = loadMan(outfit());
    if (!DB) { DB = []; EF = []; for (let i = 0; i < 48; i++) { DB.push(mk('r1222qs/f/D_back/' + i + '.webp?v=5')); EF.push(mk('r1222qs/f/E_front/' + i + '.webp?v=5')); } }
    loadHun(); for (const L of [HX, M || [], DB, EF, ...(HIM ? Object.values(HIM) : [])]) L.forEach(bump);
  }
  function drop() { const d = im => { try { window.R846Memory && R846Memory.drop && R846Memory.drop(im); } catch (e) {} }; if (DB) { DB.forEach(d); EF.forEach(d); } if (HIM) for (const k in HIM) HIM[k].forEach(d); DB = EF = HIM = null; const cur = outfit(); for (const id in MAN) if (id !== cur) { MAN[id].forEach(d); delete MAN[id]; } }
  const all = L => !!L && L.length > 0 && L.every(im => im.__ok);
  const r68 = () => { try { return !!(R68Material.inspect && R68Material.inspect().ready); } catch (e) { return false; } };
  const ok = () => all(HX) && all(DB) && all(EF) && r68();
  // 那套衣服的血色图没读好（或以后新加的衣服没有）：姿势用它自己的施法图，两个六芒星照样转
  const manImg = t => { const id = outfit(), L = MAN[id]; return all(L) ? L[L.length > 1 ? Math.floor(t / 1000 * 12) % L.length : 0] : null; };
  try { window.R846Memory?.onBattleEnd?.(drop); } catch (e) {}
  const has3 = () => { try { const sk = (S.hero && S.hero.skills) || []; return sk.includes('tanlang') || sk.includes('jueying') || sk.includes('duopo'); } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments); try { if (has3()) load(); } catch (e) {} return r; })(startBattle);

  // ---------- 光效的图：选中这一招时先备好（原来是出招后才读，每次都要等）----------
  const WARM = {};
  function warm(k) { const id = k === 'duopo' ? 'duopo' : 'yg';
    try {
      if (id === 'yg') { if (typeof CXFX === 'undefined' || !CXFX.packs.yg || CXFX.packs.yg.inst || CXFX.packs.yg.loading) return; CXFX.load('yg').then(inst => { try { inst && inst.fns.ensureBuilt && inst.fns.ensureBuilt(); } catch (e) {} }); }
      else if (window.R83P && R83P.preload && R83P.DEFS.duopo15 && WARM.duopo !== battle) { WARM.duopo = battle; WARM.duopoOk = null; const b = battle; Promise.resolve(R83P.preload(R83P.DEFS.duopo15)).then(() => { if (battle === b) WARM.duopoOk = b; }); }
    } catch (e) {} }
  const fxReady = sk => { try { return sk === 'duopo' ? WARM.duopoOk === battle : !!CXFX.packs.yg.inst; } catch (e) { return false; } };
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle; if (!b || b.P !== b.main && b.P && b.P.ally) return;
    if (b.state === 'pick') { if (KEY2SK[b.pickK]) warm(b.pickK); return; }
    if (b.state !== 'menu') return;
    const s = b.menu && b.menu.sub && window.R86 && R86.SEL ? R86.SEL() : null; if (s && !s.disabled && KEY2SK[s.k]) warm(s.k);
    else if (!(window.R846Memory && R846Memory.mobile) && !b.__qsWarm && has3()) { b.__qsWarm = 1; const sk = S.hero.skills; if (sk.includes('tanlang') || sk.includes('jueying')) warm('tanlang'); }   // 电脑上内存宽裕，轮到叶孤星就先备着
  } catch (e) {} }, 120);

  // ---------- 时钟 ----------
  let HELD = null, holdSlot = null, OP = null, last = 0, rafOn = false;
  const kick = () => { if (rafOn) return; rafOn = true; last = performance.now(); requestAnimationFrame(tick); };
  function playHeld(h) { if (!h || h.used) return; h.used = true; try { h.a.currentTime = 0; h.a.play().catch(() => {}); } catch (e) {} }
  function tq(o) {   // 光效时钟（ms），没起来是 -1；夺魄的光效在 r83p 里，用它记下的起点
    if (!o.fx && o.sk === 'duopo' && window.__R83ID === 'duopo15' && window.__R83T0 >= o.t0) { const t0 = window.__R83T0; o.fx = { get t() { return performance.now() - t0; } }; }
    if (!o.fx) return -1;
    const e = o.fx.t; if (o.off == null) o.off = Math.max(0, o.el - e); return e;
  }
  function tick(now) {
    rafOn = false;
    if (HELD && !HELD.used && (!OP || OP.vo !== HELD) && now - HELD.at > 1200) { playHeld(HELD); HELD = null; }
    if (!OP) { if (HELD && !HELD.used) { rafOn = true; requestAnimationFrame(tick); } last = now; return; }
    const o = OP, dt = Math.min(100, now - last), P = o.P, sk = SK[o.sk]; last = now;
    if (!(battle && battle.freeze)) o.el += dt;
    const e = tq(o), lead = sk.word * 1000 + 40 - sk.rel;   // 喊招要比光效起步早这么多，招名两字才咬在出手上
    if (o.vo && !o.vo.used && (e >= 0 ? e >= -lead : lead > 0 && o.el >= sk.D - lead && (fxReady(o.sk) || o.el > 2600))) playHeld(o.vo);
    if (o.fadeAt == null && (o.done || (e >= sk.rel + 200 && P.pose == null))) o.fadeAt = o.el;
    if ((o.fadeAt != null && o.el - o.fadeAt > 170) || !battle || !P.alive) { if (o.vo) playHeld(o.vo); OP = null; return; }
    rafOn = true; requestAnimationFrame(tick);
  }
  function begin(P, sk) {
    const vo = HELD && !HELD.used && HELD.sk === sk && performance.now() - HELD.at < 1500 ? HELD : null;
    OP = { P, sk, el: 0, t0: performance.now(), fx: null, off: null, fadeAt: null, done: false, popped: false, vo }; P.pose = 'cast';
    if (!rafOn) kick(); else last = performance.now(); return OP;
  }

  // ---------- 画 ----------
  const cl = x => Math.max(0, Math.min(1, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); }, eo = x => 1 - (1 - cl(x)) * (1 - cl(x));
  const UNIT = 250, AX = 216.25, AYD = 192;
  // 脚下的阵：作者 12-23「法阵不需要转那么快吧，就脚底那个」→ 匀速慢转，每秒 13.5 度（夺魄转过约 19 度、追魂约 23 度、绝影约 31 度），不加速。
  //   48 格转 60 度，慢下来一格要停将近 0.1 秒，所以相邻两格按比例化着走，不会一顿一顿
  const FOOT = 13.5 / 1.25 / 1000, FC = {};
  function foot(name, L, t) {
    const n = 36 + t * FOOT, i = Math.floor(n), f = n - i, a = i % 48, b = (i + 1) % 48, M = META[name], c = FC[name] || (FC[name] = document.createElement('canvas')); if (c.width !== 433) { c.width = 433; c.height = 260; }
    const g = c.getContext('2d'); g.clearRect(0, 0, 433, 260); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - f; g.drawImage(L[a], M[a][0], M[a][1], M[a][2], M[a][3]); g.globalAlpha = f; g.drawImage(L[b], M[b][0], M[b][1], M[b][2], M[b][3]); return c;
  }
  // 指尖六芒星的转角 n：匀速转，出手前半秒越转越急
  const FORM = 420, form = t => { const p = cl(t / FORM); return .5 * p * (2 - p) + .5 * ez(p); };
  const spin = (t, e, rel) => { let n = 36 + t * .058; const q = e - (rel - 480); if (q > 0) { const u = Math.min(q, 480); n += .11 * u * u / 960 + .11 * Math.max(0, q - 480); } return n; };
  // 指尖六芒星：作者 12-23 05:33 点名「线上现在这个是合格的，晶莹璀璨的血色、有点粉」→ 原样用 v23 的画法（点星指尖阵同一套四层原画 R68Material.array，罩血红、留三成原光，滤色 + 加亮叠），颜色亮度一点不改；
  //   只是画布换成两倍清楚的（v23 是 224 像素，手机上放大会软），凝聚时从中间一点聚成
  const SR = 112, SQ = 2; let SCV = null, SRD = null, SBL = null;
  function seal(x, y, s, tm, a, hot) {
    const M = window.R68Material; if (!M || !M.array || a <= 0) return;
    if (!SCV) { const mkc = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }; SCV = mkc(2 * SR * SQ); SRD = mkc(2 * SR * SQ); SBL = mkc(SR); }
    const N = 2 * SR * SQ, g = SCV.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.save(); g.scale(SQ, SQ); g.translate(SR, SR); g.rotate(-.08); M.array(g, tm, { x: 0, y: 0, rx: 34, ry: 74, a: 1 }); g.restore();
    const r = SRD.getContext('2d'); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, N, N); r.drawImage(SCV, 0, 0); r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(255,16,40,.82)'; r.fillRect(0, 0, N, N); r.globalCompositeOperation = 'source-over';
    const b = SBL.getContext('2d'); b.clearRect(0, 0, SR, SR); b.filter = 'blur(3px)'; b.drawImage(SRD, 0, 0, SR, SR); b.filter = 'none';
    const w = 2 * SR * s; ctx.save(); const a0 = ctx.globalAlpha * a, d = (im, op, al) => { ctx.globalCompositeOperation = op; ctx.globalAlpha = Math.min(1, a0 * al); ctx.drawImage(im, x - w / 2, y - w / 2, w, w); };
    d(SRD, 'screen', 1); d(SRD, 'lighter', .6 + .4 * hot); d(SBL, 'lighter', .3 + .3 * hot); d(SCV, 'lighter', .28 + .2 * hot); ctx.restore();
  }
  function hexa(x, y, k, n, a, z, hot, t) {
    const g = 1 - cl(t / 460);
    if (g > 0) { const w = .3 + .95 * g; ctx.save(); ctx.translate(x, y); ctx.rotate(-.08); ctx.scale(37 * k * w, 80 * k * w); ctx.rotate(t * .007); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * .75 * ez(g * 1.5); ctx.drawImage(HX[0], -1, -1, 2, 2); ctx.restore(); }   // 旋光往指尖收
    seal(x, y, 1.08 * k * z, (n - 36) * 14 / 288, a, hot);
  }
  // 脚下飘上来的魂影（作者 12-23：从六芒星往上飘一条一条的鬼魂 / 火焰才有压迫力）：Codex R1040 手绘帧，身后、身前各一层。
  //   阵亮满（0.16 秒）→ A 升起一遍 → B 环绕循环 → 出手前 10 帧接 C，全部吸进指尖，最后一缕进去的那一帧光束射出。
  //   画布 520×420、脚底中心 (260,330)，和血阵同一个比例；C 原来收拢在 (155.5,139)，进游戏平移到指尖（不拉伸）。HUN 为空就什么都不画
  const HUN = {"v":1,"A":{"back":[[109,309,10,10],[87,300,32,29],[75,271,104,58],[72,260,272,69],[72,252,363,77],[68,245,368,84],[73,236,373,93],[72,223,379,106],[71,207,372,121],[69,199,377,130],[69,190,379,137],[67,183,389,145]],"front":[[177,358,14,22],[176,345,19,35],[175,332,24,49],[170,319,34,61],[167,302,38,78],[161,282,194,99],[118,280,253,102],[110,226,261,156],[110,217,289,164],[111,210,292,171],[109,200,299,180],[108,176,302,204]]},"B":{"back":[[68,178,386,151],[67,179,388,149],[70,179,383,150],[68,173,387,155],[65,174,397,154],[67,167,394,161],[66,170,392,158],[77,168,377,160],[70,167,385,160],[66,167,386,160],[65,166,389,161],[61,166,389,162],[62,169,391,159],[61,173,393,155],[63,174,397,153],[62,181,402,147],[64,180,402,148],[63,175,399,153],[64,182,388,146],[69,184,377,143],[72,184,379,144],[76,182,372,146],[70,180,378,147],[67,180,385,148]],"front":[[111,176,296,203],[111,185,287,195],[110,186,292,194],[107,180,296,200],[107,173,303,208],[106,173,302,207],[107,171,305,209],[108,172,302,207],[108,174,305,206],[108,184,306,195],[110,193,301,187],[113,207,295,173],[112,190,294,190],[113,201,285,179],[113,193,287,187],[114,187,286,193],[113,184,291,196],[112,185,297,195],[111,182,295,198],[111,182,302,197],[111,179,302,200],[108,175,301,204],[109,174,300,205],[108,165,301,215]]},"C":{"back":[[68,171,386,157],[67,137,388,203],[71,126,382,204],[69,92,384,230],[104,138,296,165],[109,138,261,143],[114,137,218,96],[129,138,177,73],[146,138,107,54],[156,139,51,37]],"front":[[111,180,298,200],[111,137,319,250],[110,139,314,249],[109,138,310,230],[144,138,273,197],[137,138,249,157],[142,138,210,130],[147,137,165,100],[150,137,121,79],[154,137,36,29]]}};
  const HCX = 260, HCY = 330, HC = [155.5, 139], HMS = 1000 / 24, HT0 = 160, HIN = -10 * HMS, HA = .85; let HIM = null;
  function loadHun() { if (!HUN || HIM) return; HIM = {}; for (const s of ['A', 'B', 'C']) for (const l of ['back', 'front']) HIM[s + l] = HUN[s][l].map((b, i) => mk('r1222qs/hun/' + s + '_' + l + '_' + String(i).padStart(2, '0') + '.webp?v=' + HUN.v)); }
  const hunOk = () => { if (!HUN || !HIM) return false; for (const k in HIM) if (!all(HIM[k])) return false; return true; };
  function hun(o, l, cx, by, k, t, r, live, tip) {   // tip：指尖在画面上的位置
    if (o.hun == null) o.hun = hunOk(); if (!o.hun || t < HT0 || r >= 0) return;   // 点招那一刻没读好，这一招就不画，不半路冒出来
    const put = (s, i, al, dx = 0, dy = 0) => { const im = HIM[s + l][i], b = HUN[s][l][i]; if (!im || !b || al <= .01) return; ctx.save(); ctx.globalAlpha *= al * HA * live; ctx.drawImage(im, cx + (b[0] - HCX) * k + dx, by + (b[1] - HCY) * k + dy, b[2] * k, b[3] * k); ctx.restore(); };
    const q = r - HIN;
    if (q >= 0) { const i = Math.min(9, Math.floor(q / HMS)), u = ez(q / (3 * HMS)); put('C', i, l === 'front' ? .88 : 1, (tip[0] - cx - (HC[0] - HCX) * k) * u, (tip[1] - by - (HC[1] - HCY) * k) * u); return; }
    const i = Math.floor((t - HT0) / HMS), na = 12, nb = 24; if (i < na) { put('A', i, 1); return; }
    // 接 C 之前 0.125 秒：从循环里随便哪一帧，化到能接上 C 开头的那一帧
    const m = r > -1e6 && q > -3 * HMS ? 1 + q / (3 * HMS) : 0, bi = (i - na) % nb; put('B', bi, 1 - m); if (m > 0) put('B', (nb + Math.floor(q / HMS)) % nb, m);
  }
  function paint(o, e, sprite, A) {
    const [, cx, by, hh] = A, k = hh / UNIT, sk = SK[o.sk], rel = sk.rel, t = e >= 0 ? o.off + e : o.el, r = e - rel;   // r：离出招点多久
    const fade = o.fadeAt != null ? cl((o.el - o.fadeAt) / 170) : 0, live = 1 - fade;
    const n = spin(t, e, rel);
    const hot = r >= 0 ? cl(1 - r / 260) : .55 * ez((r + 110) / 110);                       // 出手那一下两个阵一起亮
    const fa = (.55 + .45 * ez(t / 120)) * (r > 0 ? 1 - ez((r - 50) / 300) : 1) * live, fz = (.66 + .34 * eo(t / 160)) * (r > 0 ? 1 + .16 * eo(r / 300) : 1);
    const ha = (.7 + .3 * ez(t / 120)) * (r > 0 ? 1 - ez((r - 30) / 210) : 1) * live, hz = (.12 + .88 * form(t)) * (r > 0 ? .84 + .75 * eo(r / 230) : 1 - .16 * ez((r + 150) / 130));
    const ring = (name, L, a, z) => { if (a <= .003) return; const im = foot(name, L, t); ctx.save(); ctx.translate(cx, by); ctx.scale(z, z); const dx = -AX * k, dy = -AYD * k, w = 433 * k, h = 260 * k; ctx.globalAlpha = a; ctx.drawImage(im, dx, dy, w, h);
      if (hot > .01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * hot * .8; ctx.drawImage(im, dx, dy, w, h); } ctx.restore(); };
    // 身子：抬指时往前一送站稳；出手前往后收一点；出招那一刻往前一点，再慢慢回正。脚一直踩在原地
    const lean = .034 * (1 - eo(t / 170)) + (r < 0 ? .036 * ez((r + 260) / 200) * (1 - ez((r + 35) / 35)) : 0) - (r > -35 ? .062 * ez((r + 35) / 60) * (1 - ez((r - 130) / 300)) : 0);
    ring('D_back', DB, fa, fz);
    const p = STAR[outfit()] || STAR0, idle = fade > 0 ? cl(fade * 2) : 0, im = manImg(t);
    const s = hh / 500, w = hh * (im ? im.naturalWidth : 616) / 500, ty = (p[1] + 3 - 500) * s, tip = [cx + (p[0] + 15) * s - w / 2 - lean * ty, by + ty];
    hun(o, 'back', cx, by, k, t, e >= 0 ? r : -1e9, live, tip);
    if (idle > 0) { const q = [...A]; q[0] = 'b_yegx'; ctx.save(); ctx.globalAlpha *= idle; sprite.apply(this, q); ctx.restore(); }
    const ma = fade > 0 ? 1 - ez(fade) : 1;
    ctx.save(); ctx.globalAlpha *= ma; ctx.translate(cx, by); ctx.transform(1, 0, -lean, 1, 0, 0);
    if (im) ctx.drawImage(im, -w / 2, -hh, w, hh); else { ctx.translate(-cx, -by); const q = [...A]; q[0] = 'b_yegx_cast'; sprite.apply(this, q); }
    ctx.restore();
    if (ha > .003) { const q = hh / 240, py = (p[1] - 500) * s, px = p[0] * s - w / 2 - lean * py; hexa(cx + px - 22.8 * q, by + py - 3.6 * q, q, n, ha, hz, hot, t); }   // 离指尖的远近、上下和 v23 一样
    ring('E_front', EF, fa, fz); hun(o, 'front', cx, by, k, t, e >= 0 ? r : -1e9, live, tip);
  }

  // ---------- 接进出招 ----------
  function install() {
    const sprite = drawSprite;
    drawSprite = function (key, cx) {
      const o = OP;
      if (o && ok() && KEYS.test(key) && battle && o.P === battle.P && Math.abs(cx - (o.P.x + (o.P.ox || 0))) < 60) { try { return paint.call(this, o, tq(o), sprite, arguments); } catch (e) { console.error('R1038', e); OP = null; } }
      return sprite.apply(this, arguments);
    };
    if (typeof ygPlay === 'function') ygPlay = (orig => async function (P, id) {
      const fx = await orig.apply(this, arguments);
      try { if (OP && OP.P === P && OP.sk === id && fx) OP.fx = fx; } catch (e) {}
      return fx;
    })(ygPlay);
    const waitEl = async (o, ms) => { const b0 = battle; while (OP === o && battle === b0 && o.el < ms) await new Promise(r => requestAnimationFrame(r)); };
    // 大立绘不弹（作者 12-23 05:09：点下去马上起手、不要大立绘挡住）；想看带立绘的加 ?qspop=1（照弹，但不再让出招等它）
    const POP = Q.has('qspop'); if (typeof portraitPop === 'function') portraitPop = (orig => function (u) {
      const o = OP; if (!o || o.done || o.popped || u !== o.P) return orig.apply(this, arguments);
      o.popped = true; if (POP) try { Promise.resolve(orig.apply(this, arguments)).catch(() => {}); } catch (e) {} return waitEl(o, SK[o.sk].D);
    })(portraitPop);
    const wrapIn = (obj, name) => { if (!obj || typeof obj[name] !== 'function') return;
      obj[name] = (orig => async function (P, t) {
        if (!P || P.ally || !t || (battle && P !== battle.P)) return orig.apply(this, arguments);
        warm(name === 'duopo' ? 'duopo' : 'tanlang');
        if (!ok()) { load(); if (HELD && !HELD.used) playHeld(HELD); HELD = null; P.pose = 'cast'; return orig.apply(this, arguments); }   // 图没读好：照旧直接出招，不半路插进来
        const me = begin(P, name); if (name === 'jueying') try { playSnd('sfx_charge', .45); } catch (e) {}   // 绝影起手到喊招有大半秒没声音，用 v23 起手原来那一声垫上（追魂、夺魄本来就有）
        try { return await orig.apply(this, arguments); } finally { me.done = true; if (!me.fx && P.pose === 'cast') P.pose = null; }
      })(obj[name]); };
    if (typeof YGX !== 'undefined') { wrapIn(YGX, 'zhuihun'); wrapIn(YGX, 'jueying'); }
    const mp = HTMLMediaElement.prototype, op = mp.play;
    mp.play = function () {
      if (holdSlot && !HELD) { try { const V = window.VOICE29, id = V && V.chosen(holdSlot.slot), src = id && BGM29.src(id);
        if (src && (this.src === src || this.currentSrc === src || String(this.src).endsWith(String(src).replace(/^\.?\//, '')))) { HELD = { a: this, at: performance.now(), used: false, sk: holdSlot.sk }; kick(); return Promise.resolve(); } } catch (e) {} }
      return op.apply(this, arguments);
    };
    setTimeout(() => { if (typeof doHeroAction === 'function') doHeroAction = (orig => function (k) {
      let hs = null;
      try { const b = battle, P = b && b.P, sk = KEY2SK[k];
        if (sk && ok() && P && !P.ally && typeof CXS !== 'undefined' && CXS.on && !(sk === 'zhuihun' && b.tanlangFails > 0) && !(sk === 'duopo' && !R1222QS.duopoWrapped)) hs = { sk, slot: SK[sk].slot };
      } catch (e) {}
      if (hs) { if (HELD && !HELD.used) playHeld(HELD); HELD = null; holdSlot = hs; }
      try { return orig.apply(this, arguments); } finally { holdSlot = null; }
    })(doHeroAction); }, 0);
    const findDuopo = () => { try { const c = window.SK4 && SK4.ACT; if (c && typeof c.duopo === 'function' && !c.duopo.__qs) { wrapIn(c, 'duopo'); c.duopo.__qs = 1; window.R1222QS.duopoWrapped = true; return true; } } catch (e) {} return false; };
    if (!findDuopo()) setTimeout(findDuopo, 1500);
  }
  window.R1222QS = { ver: 'dianxing', SK, load, drop, warm, get op() { return OP; }, get held() { return HELD; }, get ready() { return ok(); }, fxReady, duopoWrapped: false };
  let inst = false; const go = () => { if (inst) return; inst = true; install(); };
  if (document.readyState === 'complete') go(); else { window.addEventListener('load', go); setTimeout(go, 8000); }
})();
