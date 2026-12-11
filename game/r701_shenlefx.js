// ================= R701 · 神乐七招换 Codex「R689 自由版 · 神乐光感重做」新光效（只进测试版）=================
// 素材：Codex交付/R689自由版_神乐光感重做 —— v5：神罚仙音（单体 / 五敌，B 版无字音轮；A 版篆字五音也接入，默认关）、清心曲（含自疗）、音障（施放 / 循环 / 碎裂）、回魂引；
//   v4：寂灭仙曲、万籁归元、风弦、心弦·替命（施放 / 循环 / 触发）。
// Codex 给的是按演示站位烘好的整屏黑底 RGB 前 / 后两层（1280×720，24 fps）。在 Mac 上处理成 r701/<段>/：
//   每帧把光按「锚点分组」拆开（施法者 C、目标 T、我方各人 H_ye / H_shen / H_lin、敌人 E0…E4、敌阵整体 Ge、随施法者的其余光 Gh），
//   组权重是绕人身的软椭圆（多人重叠处按权重归一，组和 = 原图），每组按非黑外接框裁切，大于 15 万像素的半分辨率存；
//   再按 Codex 说明的两级泛光（320×180 半径 3 ×0.5 + 160×90 半径 5 ×0.22）给每组烘一张 1/4 分辨率泛光；同一帧的各组拼成一张图集：
//   b/NNNN.webp = 后层（人物后，drawFx 0），f/NNNN.webp = 前层 + 泛光（人物前，drawFx 1）；meta.json 记每块的图集位置、演示坐标、组锚点、逐帧压暗 / 去色 / 短闪、事件帧。
// 游戏里重新定位：每组的演示锚点（脚底 + 身高）→ 游戏里实际那个人的脚底（敌人按身高比缩放 0.7–1.8），
//   敌阵整体（音环天穹、月轮、地面涟漪阵）按演示敌阵重心 / 散布 → 实际敌阵重心 / 散布；我方随施法者的光按神乐实际站位平移。
//   所以命中光落在游戏里实际的每个敌人 / 队友身上；敌人比演示多时（寂灭演示 3 敌）多出来的人复用前几人的命中光。
// 时序（帧号从 0 起，每帧 1/24 秒）—— 伤害 / 治疗数字在 Codex 事件帧弹出：
//   神罚仙音  84 帧：F30 / 42 / 54 三击（五敌版第一击按 Codex 落点 F30–34 逐人；之后两击由近及远每人晚 1 帧），每击每人 40% 魂伤（同原数值）。
//   清心曲    42 帧：F23 解异常，F25 回血（35% × 层数加成，同原）；目标 = 气血比例最低的队友（同原），是神乐自己时用「自疗」版。
//   音障      60 帧：F40 全队护盾（25% × 层数加成，2 / 3 回合，同原）+ R681 的受伤 -15%；之后每人身上挂 48 帧循环，护盾被打穿时放 12 帧碎裂。
//   寂灭仙曲 144 帧：F72–96「定格」只给背景和人物压饱和度（最多 60%，光层保持原色）；F90 全体 170% 必中穿透（同原）+ 顿帧 90ms + 轻震屏；F110 全队回 18% 气血（同原）。
//     （12-11 审片：原来整屏去色 + 白光叠成灰白一片 → 压暗打 6 折、泛光降到 0.3、光层亮度 F90–93 满亮后 6 帧内回落到一半，F112 起再回升；月轮星宿颜色和敌人轮廓都看得见）
//   飘字：放招期间同一目标的伤害 / 暴击字归一组，组内每条晚 0.11 秒、左右竖直错开；不同目标的组上下错层；全屏同时最多 4 组，多的等最早那组散了再出。
//   万籁归元 120 帧：F84 全队回满（R681 原规则）+ 顿帧 90ms + 轻震屏；凤鸣用 Codex 实战片的整段音轨（5 秒，约 F24 那一声），和画面同时起。
//   风弦      36 帧：F18 生效。替命施放 48 帧：F30 系命；挂着时每人身上 48 帧同心结循环；触发 24 帧（F3 那一下）。回魂引 72 帧：F48 复起（回 30%）。
// 施法动作沿用现有本体（P.pose = 'cast'），人物帧不改。技能数值、目标规则不改。
// 开关：window.R701_OFF = true 或网址带 ?r701off → 全部回到旧特效；window.R701_SHENFA_A = true（或 ?r701a）→ 神罚用 A 版（篆字五音）。
// ================= R708 · 换 Codex v6「加实体」版（R706 v6，只进测试版）=================
// 素材 r708/<段>/（神罚单体 / 五敌 B、清心 / 自疗、寂灭、万籁、风弦、替命施放 / 循环 / 触发、回魂；音障 v6b 施放 yz6 / 单人挂载循环 yzl6 / 受击 yzh6 / 碎裂 yzb00…44 按起始相位）；神罚 A 版仍用 r701。
//   R707 衬底默认加强：KD 0.42 → 0.52、LIFT 1.5 → 1.9。
//   v6 每帧六层：back / front / shineBack / shineFront 是黑底加色光（lighter），jadeBack / jadeFront 是带 alpha 的「实物」（玉莲、磬、月盘、红玉结、竹叶……，source-over 正常叠加）。
//   Mac 上同样按锚点分组：光按软权重拆，实物按连通块整块归组（不切开）；每帧每侧一张 RGBA 图集，块类型 r[9]：0 光 / 1 泛光 / 2 实物 / 3 亮光。
//   画序（同 Codex 图层读取.mjs）：后侧 光+泛光 → 实物 → 亮光 → 人物 → 前侧 光+泛光 → 实物 → 亮光。衬底（R707）只按加色光层算，不压实物。
//   帧数比 v4 / v5 长 29–33%，事件帧按 v6 交付说明（F0 起）：
//   神罚 110 帧：F56 / 68 / 80 三击（五敌版第一击 F56–60 逐人）。清心 55 帧：F29 解异常、F31 回血。寂灭 188 帧：F114 月盘开裂 = 全体 170% + 顿帧震屏，F134 全队回 18%。
//   万籁 156 帧：F102 回满（三人 F102 / 104 / 106 依次亮起）+ 顿帧，凤鸣晚 18 帧起。风弦 48 帧：F24 生效。替命施放 62 帧：F38 系命；循环 48 帧；触发 31 帧（F3）。回魂 72 帧：F48 复起。
// 开关：window.R708_V5 = true（或 ?r708v5）→ 切回 v4 / v5 素材和旧事件帧对比。
(function () {
  'use strict';
  if (window.R701 || !window.SK4 || !SK4.ACT || typeof ALLY2_ACT === 'undefined') return;
  const OFF = () => { try { return !!window.R701_OFF || /[?&]r701off\b/.test(location.search); } catch (e) { return false; } };
  const SFA = () => { try { return !!window.R701_SHENFA_A || /[?&]r701a\b/.test(location.search); } catch (e) { return false; } };
  const V6SET = new Set(['sfB1', 'sfB5', 'qx', 'qxs', 'jm', 'wl', 'fx', 'tmc', 'tml', 'tmh', 'hh', 'yz', 'yzl', 'yzh']), V6N = { yz: 'yz6', yzl: 'yzl6', yzh: 'yzh6' };
  const V6 = () => { try { return !(window.R708_V5 || /[?&]r708v5\b/.test(location.search)); } catch (e) { return true; } };
  const KEY = n => (V6() && V6SET.has(n) ? 'r708/' + (V6N[n] || n) : 'r701/' + n);   // 段名 → 素材目录
  const YZB = ph => (V6() ? 'r708/yzb' + String((Math.round(((ph % 48) + 48) % 48 / 4) * 4) % 48).padStart(2, '0') : 'r701/yzb');   // v6b 碎裂按当前循环相位取（每 4 帧一档）
  // 事件帧：v5 = 原 v4 / v5 素材；v6 = Codex R706 v6 交付说明
  const EVS = { v5: { sf: [30, 42, 54], sfE: 74, qx: [23, 25, 36], jm: { hit: 90, heal: 110, end: 132, sh: 0 }, wl: [84, 112, 0], fx: [18, 30], tm: [30, 44], hh: [48, 64] },
                v6: { sf: [56, 68, 80], sfE: 100, qx: [29, 31, 46], jm: { hit: 114, heal: 134, end: 176, sh: 24 }, wl: [102, 142, 18], fx: [24, 40], tm: [38, 52], hh: [48, 64] } };
  const EV = cid => (CL[cid] && CL[cid].m && CL[cid].m.v === 6 ? EVS.v6 : EVS.v5);
  const V = '?v=1', FPS = 24, NOW = () => performance.now();
  const B = () => (typeof battle !== 'undefined' ? battle : null);
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  const heroesAlive = () => { const b = B(); return b ? (b.heroes || [b.P]).filter(u => u && u.alive) : []; };
  const heroesAll = () => { const b = B(); return b ? (b.heroes || [b.P]).filter(Boolean) : []; };
  const LOG = [];

  // ---------- 素材 ----------
  const CL = {};   // cid → { m: meta, im: { b: [], f: [] }, p: Promise, ok }
  function loadMeta(cid) { const c = CL[cid] || (CL[cid] = {}); if (!c.pm) c.pm = fetch(cid + '/meta.json' + V).then(r => r.json()).then(j => { c.m = j; return j; }).catch(() => null); return c.pm; }
  // 逐帧流式载入（不一次解码整段：寂灭整段解码要近 800MB）：播到第 i 帧时预取 i…i+AHEAD 帧并异步解码，每段只留最近用到的 CAP 张，其余放掉
  const AHEAD = 12, CAP = 32;
  function imgOf(c, L, i) { const k = L + i; let e = c.lru.get(k); if (e) { c.lru.delete(k); c.lru.set(k, e); return e; }
    const fr = c.m.fr[i]; if (!fr || !fr[L]) return null; const im = new Image(); im.decoding = 'async'; e = { im, ok: false };
    im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { e.ok = true; }); }; im.src = c.id + '/' + L + '/' + String(i).padStart(4, '0') + '.webp' + V;
    c.lru.set(k, e); while (c.lru.size > CAP) c.lru.delete(c.lru.keys().next().value); return e; }
  function want(c, i, n) { const N = c.m.n; for (let j = 0; j < n; j++) { const q = c.loop ? (i + j) % N : i + j; if (q >= N) break; imgOf(c, 'b', q); imgOf(c, 'f', q); } }
  function loadClip(cid) { const c = CL[cid] || (CL[cid] = {}); if (c.p) return c.p; c.id = cid; c.lru = new Map(); c.loop = /\/(yzl|tml)\d*$/.test(cid);
    c.p = loadMeta(cid).then(m => { if (!m) return false; want(c, 0, AHEAD);   // 先把开头几帧载好
      const ps = [...c.lru.values()].map(e => new Promise(r => { const t = setInterval(() => { if (e.ok || e.im.complete && !e.im.naturalWidth) { clearInterval(t); r(); } }, 30); setTimeout(() => { clearInterval(t); r(); }, 5000); }));
      return Promise.all(ps).then(() => { c.ok = true; return true; }); });
    return c.p; }
  function dropClip(cid) { const c = CL[cid]; if (c && c.lru) { c.lru.clear(); c.p = null; c.ok = false; } }
  const BIG = ['jm', 'wl', 'sfB5', 'sfA5', 'sfB1', 'sfA1', 'hh'];
  // 神乐在队：开战后空闲时先把常用的小段下好；大段放招时再载、战斗结束释放
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments);
    try { for (const k in CL) if (BIG.includes(k.split('/')[1])) dropClip(k); setTimeout(() => { try { if (OFF() || !heroesAll().some(u => u.ally === 'shenle')) return; for (const k of ['qx', 'qxs', 'yz', 'yzl', 'yzb', 'tmc', 'tml', 'tmh', 'fx']) loadClip(KEY(k)); for (const k of BIG) loadMeta(KEY(k)); } catch (e) {} }, 1200); } catch (e) {}
    return r; })(startBattle);

  // ---------- 站位映射：组 → 实际的人 ----------
  const foot = u => [u.x, u.y];
  // ctx: { P 施法者, T 目标（我方）, E 敌人列表 }
  function maps(m, cx) { const out = {}, G = m.groups, hs = heroesAll(), es = cx.E || [];
    const role = { ye: hs.find(u => !u.ally) || null, shen: cx.P, lin: hs.find(u => u.ally && u !== cx.P) || null };
    const one = (a, u, s) => ({ ax: a[0], ay: a[1], bx: u.x, by: u.y, s });
    const dE = []; for (const k in G) if (G[k].t === 'e') dE.push(G[k].a);
    for (const k in G) { const g = G[k], a = g.a;
      if (g.t === 'C' || g.t === 'Gh') { const P = cx.P; if (P && a) out[k] = [{ ax: a[0], ay: a[1], bx: P.x, by: P.y, s: 1 }]; }
      else if (g.t === 'T') { const u = cx.T || cx.P; if (u) out[k] = [one(a, u, Math.max(.85, Math.min(1.2, u.h / a[2])))]; }
      else if (g.t === 'h') { const u = role[k.slice(2)]; if (u && (u.alive || cx.dead)) out[k] = [one(a, u, 1)]; }
      else if (g.t === 'e' && es.length) { const i = +k.slice(1), L = [];   // 敌人比演示多：多出来的复用前几人的命中光；比演示少：演示里多出来的那几道落到现有敌人身上（i % n）
        if (i >= es.length) { const u = es[i % es.length]; L.push(one(a, u, Math.max(.7, Math.min(1.8, u.h / a[2])))); }
        else for (let j = i; j < es.length; j += dE.length) { const u = es[j]; L.push(one(a, u, Math.max(.7, Math.min(1.8, u.h / a[2])))); }
        out[k] = L; }
      else if (g.t === 'Ge' && es.length && dE.length) {   // 敌阵整体：重心对重心，散布比例缩放（0.8–1.2）
        const n = Math.min(dE.length, es.length) || 1, dd = dE.slice(0, dE.length), cxd = dd.reduce((s, p) => s + p[0], 0) / dd.length, cyd = dd.reduce((s, p) => s + p[1] - p[2] * .4, 0) / dd.length;
        const cxa = es.reduce((s, u) => s + u.x, 0) / es.length, cya = es.reduce((s, u) => s + u.y - u.h * .4, 0) / es.length;
        const sp = L => Math.sqrt(L.reduce((s, p) => s + (p[0] - L.cx) ** 2 + (p[1] - L.cy) ** 2, 0) / L.length);
        const A = dd.map(p => [p[0], p[1] - p[2] * .4]); A.cx = cxd; A.cy = cyd; const Bq = es.map(u => [u.x, u.y - u.h * .4]); Bq.cx = cxa; Bq.cy = cya;
        const s = es.length > 1 && n > 1 ? Math.max(.8, Math.min(1.2, sp(Bq) / Math.max(1, sp(A)))) : 1;
        out[k] = [{ ax: cxd, ay: cyd, bx: cxa, by: cya, s }]; } }
    return out; }

  // ---------- 画一帧 ----------
  // 块类型 r[9]：0 / 无 = 光（lighter），1 = 泛光（lighter × glowK），2 = 实物（source-over，透明度 jadeA，不受光层亮度曲线影响），3 = 亮光（lighter）
  function drawFrame(c, i, L, mp, alpha, glowK, jadeA) { const m = c.m, fr = m && m.fr[i]; if (!fr || !fr[L] || !c.lru) return; if (L === 'b') want(c, i, AHEAD); const e = imgOf(c, L, i), im = e && e.im; if (!im || !im.complete || !im.naturalWidth) return;
    const a0 = alpha == null ? 1 : alpha, ja = jadeA == null ? a0 : jadeA;
    ctx.save(); ctx.imageSmoothingEnabled = true;
    for (const r of fr[L]) { const T = mp[r[0]]; if (!T) continue; const tp = r[9] || 0;
      ctx.globalCompositeOperation = tp === 2 ? 'source-over' : 'lighter'; ctx.globalAlpha = Math.max(0, Math.min(1, tp === 2 ? ja : tp === 1 ? a0 * (glowK == null ? .55 : glowK) : a0)); if (ctx.globalAlpha <= .003) continue;
      for (const t of T) ctx.drawImage(im, r[1], r[2], r[3], r[4], t.bx + (r[5] - t.ax) * t.s, t.by + (r[6] - t.ay) * t.s, r[7] * t.s, r[8] * t.s); }
    ctx.restore(); }

  // ================= R707 · 光效衬底（亮背景上让加色光「亮起来」，光本身不做实）=================
  // 光层是黑底 RGB 用 lighter 叠加：蓝天白云、亮色山景上加色几乎不显、颜色被洗成白。每帧画光之前，在背景上（人物之前）做三件事：
  //   ① 局部压暗衬底：同一帧前后两层光按 1/4 分辨率画一张小图 → 灰度 × GAIN → 模糊（半径 BLUR 像素 @1/4）× LIFT，
  //      背景乘上 (1 − KD × 它)：光周围背景暗一圈柔晕，光就跳出来；光本身不变。
  //   ② 颜色保真：背景再乘上 (1 − KC × (灰度×GAIN − 光色))（逐通道，≤ 1）：光底下的背景往光的色相上偏，
  //      加色后保留自己的颜色、不被洗成白（黑处系数 = 1，不出方框）。
  //   ③ 施法微压暗：寂灭仙曲 / 万籁归元 / 神罚仙音群体版，整段背景（不含人物、UI）再压 CAST，开头 8 帧渐入、最后 12 帧渐回。
  //   强度按背景亮度自适应：bf = (背景平均亮度 × (1 − 招式自带压暗/2) − L0) / (L1 − L0)，夹在 0–1；暗背景（殷无赦大殿）bf ≈ 0 → 基本不加。
  //   背景平均亮度：战斗背景图缩到 32×18 算一次（按图缓存；开战 1.2 秒时先算）。
  // 参数 window.R707 可现场改；window.R707_OFF = true 或网址带 ?r707off → 关掉衬底（光效照旧）。不改素材、不改数值。
  const UOFF = () => { try { return !!window.R707_OFF || /[?&]r707off\b/.test(location.search); } catch (e) { return false; } };
  const R7 = window.R707 = Object.assign({ KD: .52, KC: .4, GAIN: 2, BLUR: 6, LIFT: 1.9, CAST: .16, L0: .25, L1: .5, DS: 4 }, window.R707 || {});
  const LUMC = new Map(); let LC = null;
  function lumOf(src) { if (!LC) { LC = document.createElement('canvas'); LC.width = 32; LC.height = 18; } const x = LC.getContext('2d', { willReadFrequently: true });
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, 32, 18); x.drawImage(src, 0, 0, 32, 18);
    const d = x.getImageData(0, 0, 32, 18).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; return s / (d.length / 4) / 255; }
  function bgLum(b) { const k = b && b.cfg && b.cfg.bg, im = k && typeof IMG !== 'undefined' ? IMG[k] : null, key = k + '|' + (im && im.src || '');
    if (LUMC.has(key)) return LUMC.get(key); let v = .5;
    try { if (im) { if (!im.complete || !im.naturalWidth) return .5; v = lumOf(im); } else v = lumOf(ctx.canvas) / Math.max(.3, .85 - (b.dim || 0)); } catch (e) {}   // 没有背景图（渐变底）：量画面
    LUMC.set(key, v); return v; }
  const brightK = b => { const L = bgLum(b) * (1 - .5 * Math.min(.6, b.dim || 0)); return Math.max(0, Math.min(1, (L - R7.L0) / Math.max(.01, R7.L1 - R7.L0))); };
  const HAS_FILTER = (() => { try { const x = document.createElement('canvas').getContext('2d'); x.filter = 'blur(2px)'; return x.filter === 'blur(2px)'; } catch (e) { return false; } })();
  let UC = null;
  function ucv() { const ds = Math.max(2, R7.DS || 4), w = Math.max(16, Math.round(W / ds)), h = Math.max(9, Math.round(H / ds));
    if (!UC || UC.w !== w || UC.h !== h) { const mk = (a, b2) => { const c = document.createElement('canvas'); c.width = a; c.height = b2; return { c, x: c.getContext('2d') }; };
      UC = { w, h, s: w / W, m: mk(w, h), g: mk(w, h), g2: mk(w, h), d: mk(w, h), c: mk(w, h), t: mk(w, h), q: mk(Math.max(8, w >> 2), Math.max(5, h >> 2)) }; }
    return UC; }
  const fill = (o, col, op, a) => { o.x.filter = 'none'; o.x.globalCompositeOperation = op || 'source-over'; o.x.globalAlpha = a == null ? 1 : a; o.x.fillStyle = col; o.x.fillRect(0, 0, o.c.width, o.c.height); };
  const put = (o, src, op, a, f) => { o.x.globalCompositeOperation = op; o.x.globalAlpha = a; if (f) o.x.filter = f; o.x.drawImage(src.c || src, 0, 0, o.c.width, o.c.height); if (f) o.x.filter = 'none'; };
  // 通用：画衬底。rects(cb) 逐块回调 cb(img, sx, sy, sw, sh, dx, dy, dw, dh, alpha)（游戏坐标）；cast 0–1 = 施法微压暗进度。在画背景之后、画人物和光之前调用。
  function underlay(b, rects, cast) { if (UOFF() || !b) return; const bf = brightK(b), kd = R7.KD * bf, kc = R7.KC * bf, cd = (cast || 0) * R7.CAST * (.35 + .65 * bf);
    if (cd > .004) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(.5, cd); ctx.fillStyle = '#000'; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore(); }
    if (kd < .01 && kc < .01) return;
    const U = ucv(), s = U.s; fill(U.m, '#000'); U.m.x.globalCompositeOperation = 'lighter'; let any = 0;
    rects((im, sx, sy, sw, sh, dx, dy, dw, dh, a) => { if (a <= .003) return; U.m.x.globalAlpha = Math.min(1, a); U.m.x.drawImage(im, sx, sy, sw, sh, dx * s, dy * s, dw * s, dh * s); any = 1; });
    if (!any) return;
    fill(U.g, '#000'); put(U.g, U.m, 'source-over', 1); fill(U.g, '#808080', 'saturation');                       // 灰度（亮度）
    fill(U.g2, '#000'); for (let k = R7.GAIN; k > .001; k -= 1) put(U.g2, U.g, 'lighter', Math.min(1, k));          // × GAIN
    fill(U.d, '#000');                                                                                               // 模糊外扩 × LIFT
    if (HAS_FILTER) { for (let k = R7.LIFT; k > .001; k -= 1) put(U.d, U.g2, 'lighter', Math.min(1, k), 'blur(' + R7.BLUR + 'px)'); }
    else { fill(U.q, '#000'); U.q.x.imageSmoothingEnabled = true; put(U.q, U.g2, 'source-over', 1); U.d.x.imageSmoothingEnabled = true; for (let k = R7.LIFT; k > .001; k -= 1) put(U.d, U.q, 'lighter', Math.min(1, k)); }
    fill(U.t, '#fff'); if (kd >= .01) put(U.t, U.d, 'difference', kd);                                                // 1 − KD·D
    if (kc >= .01) { fill(U.c, '#fff'); put(U.c, U.g2, 'difference', kc); put(U.c, U.m, 'lighter', kc); put(U.t, U.c, 'multiply', 1); }   // × (1 − KC·(G − 光色))
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.drawImage(U.t.c, 0, 0, W, H); ctx.restore(); }
  // R701 片段的逐块遍历（前后两层一起算衬底）
  function clipRects(c, i, mp, alpha, glowK) { return cb => { const fr = c.m && c.m.fr[i]; if (!fr || !c.lru) return;
    for (const L of ['b', 'f']) { if (!fr[L]) continue; const e = imgOf(c, L, i), im = e && e.im; if (!im || !im.complete || !im.naturalWidth) continue;
      for (const r of fr[L]) { const T = mp[r[0]]; if (!T || r[9] === 2) continue; const a = alpha * (r[9] === 1 ? (glowK == null ? .55 : glowK) : 1);   // 实物层不进衬底
        for (const t of T) cb(im, r[1], r[2], r[3], r[4], t.bx + (r[5] - t.ax) * t.s, t.by + (r[6] - t.ay) * t.s, r[7] * t.s, r[8] * t.s, a); } } }; }
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments); setTimeout(() => { try { if (B()) bgLum(B()); } catch (e) {} }, 1200); return r; })(startBattle);   // 开战时先量背景亮度

  // ---------- 播放：返回 { until(帧), hold(ms), done } —— 帧时钟按 performance.now，顿帧时画面停在当帧 ----------
  function play(cid, cx, opt = {}) { if (!cid.includes('/')) cid = KEY(cid); const c = CL[cid], m = c.m, b0 = B(); const st = { t0: NOW(), held: 0, frz: null, end: false };
    const frame = () => { const t = NOW(); if (st.frz) { if (t < st.frz.until) return st.frz.f; st.held += st.frz.ms; st.frz = null; } return Math.floor((t - st.t0 - st.held) * FPS / 1000 + 1e-6); };
    let mp = maps(m, cx), lastMap = 0; const remap = () => { const t = NOW(); if (t - lastMap > 250) { lastMap = t; mp = maps(m, cx); } };
    const useTl = opt.tl !== false, dimK = opt.dimK == null ? 1 : opt.dimK;
    const done = new Promise(res => { st.res = res; });
    const fin = () => { if (!st.end) { st.end = true; FTA = Math.max(0, FTA - 1); st.res(); } }; FTA++;
    const env = i => (opt.env ? opt.env(i) : 1) * (opt.alpha == null ? 1 : opt.alpha), ja = opt.alpha == null ? 1 : opt.alpha;
    const grayOf = i => opt.gray ? Math.min(.6, ((m.tl[Math.max(0, Math.min(m.n - 1, i))] || [0, 0, 0])[1]) * .6) : 0;
    const desat = (g, rects) => { if (g <= .01) return; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = g; ctx.fillStyle = '#808080';
      if (rects) for (const u of rects) ctx.fillRect(u.x + (u.ox || 0) - u.h * .45, u.y + (u.oy || 0) - u.h * 1.08, u.h * .9, u.h * 1.15); else ctx.fillRect(0, 0, W, H); ctx.restore(); };
    addFx({ life: 9999, layer: 0, update(f) { if (st.end || B() !== b0) { f.t = f.life; fin(); return; } const i = frame(); if (i >= m.n) { f.t = f.life; fin(); return; }
        if (useTl && b0) { const tl = m.tl[Math.max(0, i)] || [0, 0, 0]; b0.dim = tl[0] * dimK; if (tl[2] > .03) { S.flash = Math.max(S.flash || 0, tl[2]); S.flashColor = '#ffffff'; } } },
      draw() { if (st.end) return; remap(); const i = frame(); if (i >= 0 && i < m.n) { if (opt.under !== false) try { underlay(b0, clipRects(c, i, mp, env(i), opt.glowK), opt.cast ? Math.min(1, i / 8, (m.n - 1 - i) / 12) : 0); } catch (e) {} desat(grayOf(i)); drawFrame(c, i, 'b', mp, env(i), opt.glowK, ja); } } });   // 先压背景饱和度，再画后层光
    addFx({ life: 9999, layer: 1, update(f) { if (st.end) f.t = f.life; }, draw() { if (st.end) return; const i = frame(); if (i >= 0 && i < m.n) { const g = grayOf(i); if (g > .01 && b0) desat(g, b0.units.filter(u => u.alive)); drawFrame(c, i, 'f', mp, env(i), opt.glowK, ja); } } });   // 人物身上同样压饱和度，前层光保持原色
    const api = { n: m.n, frame, done, stop: fin, cid, v: m.v || 5,
      until: async fi => { for (let k = 0; k < 400 && !st.end; k++) { const i = frame(); if (i >= fi) return; const ms = st.frz ? st.frz.until - NOW() : (fi - i) * 1000 / FPS - ((NOW() - st.t0 - st.held) % (1000 / FPS)); await sleep(Math.max(4, Math.min(ms, 200))); } },
      hold: ms => { const f = frame(); st.frz = { f, until: NOW() + ms, ms }; } };
    window.R701 && (R701.last = api); return api;
  }
  // ---------- 飘字分组：放招期间同一目标的伤害 / 暴击字一组，组内错开位置和时间；全屏同时最多 4 组，多的排队 ----------
  let FTA = 0, curT = null; const FG = new Map(), GL = 750;
  if (typeof applyDamage === 'function') applyDamage = (o => function (t) { if (!FTA || !t) return o.apply(this, arguments); const pv = curT; curT = t; try { return o.apply(this, arguments); } finally { curT = pv; } })(applyDamage);
  if (typeof floatText === 'function') floatText = (o => function (x, y) { if (!FTA || !curT || OFF()) return o.apply(this, arguments);
    const a = [...arguments], t = curT, now = NOW(); let g = FG.get(t);
    if (!g || now - g.last > GL) { const act = [...FG.entries()].filter(([k, v]) => k !== t && v.last > now - GL).map(([, v]) => v);
      let start = now; if (act.length >= 4) start = Math.min(...act.map(v => v.last)) + GL;   // 已有 4 组：等最早那组散了再出
      g = { n: 0, last: start, start, row: act.length % 4 }; FG.set(t, g); }
    const k = g.n++, at = Math.max(now, g.start + k * 110); g.last = at;
    a[0] = Math.max(64, Math.min(W - 64, x + (k ? (k % 2 ? 28 : -28) : 0)));   // 靠屏幕边的敌人：字不出画 a[1] = y - g.row * 26 - (k % 3) * 40;
    if (at - now > 8) { setTimeout(() => o.apply(null, a), at - now); return; } return o.apply(this, a); })(floatText);
  async function ready(cid) { if (OFF()) return false; if (!cid.includes('/')) cid = KEY(cid); try { const ok = await Promise.race([loadClip(cid), sleep(6000).then(() => false)]); return !!(ok && CL[cid].ok); } catch (e) { return false; } }
  const hitStop2 = async (pl, ms, shake) => { pl.hold(ms); S.shake = Math.max(S.shake || 0, shake); try { await hitStop(ms); } catch (e) { await sleep(ms); } };

  // ====================== 招式 ======================
  const A = SK4.ACT, OLD = { shenfa: A.shenfa, qxq: A.qxq, yinzhang: A.yinzhang, ult: ALLY2_ACT.shenle.ult };
  const TIER = (w, id) => (window.SKILL_TIER ? SKILL_TIER(w, id) : 1), K = T => 1 + ([0, 0, .15, .3, .45, .6][T] || 0);
  const bxv = SK4.bxv;

  // 神罚仙音（秘传 · 全体三段魂伤：每段每人 40%，同 r76）—— v6：F56 / 68 / 80（五敌第一击 F56–60 逐人）；A 版 / v5：F30 / 42 / 54
  A.shenfa = async function (P) {
    const es0 = aliveEnemies(); if (!es0.length) return;
    const one = es0.length === 1, cid = (SFA() ? 'sfA' : 'sfB') + (one ? '1' : '5');
    if (!(await ready(cid))) return OLD.shenfa.apply(this, arguments);
    P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('神 罚 仙 音', '#e6d8ff', '漫天音符 · 自上压落'); } catch (e) {} snd('sfx_charge', .7);
    const es = es0.slice(); const pl = play(cid, { P, E: es }, { cast: !one }), E = pl.v === 6 ? EVS.v6 : EVS.v5;
    const firstAt = i => one ? E.sf[0] : E.sf[0] + Math.min(i, 4);
    for (const [w, base] of [[0, E.sf[0]], [1, E.sf[1]], [2, E.sf[2]]]) {
      const at = es.map((t, i) => w === 0 ? firstAt(i) : base + Math.min(i, 4)); let f0 = Math.min(...at);
      for (let fi = f0; fi <= Math.max(...at); fi++) { await pl.until(fi); let hit = 0;
        es.forEach((t, i) => { if (at[i] !== fi || !t.alive) return; const { d, crit } = dmgCalc(P, t, .4, .1); applyDamage(t, d, crit); hit++; });
        if (hit) { S.shake = Math.max(S.shake || 0, w === 2 ? 11 : 8); if (fi === f0) snd('sfx_hit', .65); } }
      LOG.push(['shenfa', w, pl.frame()]); }
    await pl.until(E.sfE); P.pose = null; await pl.done; try { dimTo(0, 250); } catch (e) {}
  };

  // 清心曲（气血比例最低的队友回 35% × 层数加成，解异常；同原）—— v6：F29 净化、F31 回复
  A.qxq = async function (P) {
    const u = heroesAlive().sort((a, c) => a.hp / a.maxhp - c.hp / c.maxhp)[0]; if (!u) return;
    const cid = u === P ? 'qxs' : 'qx'; if (!(await ready(cid))) return OLD.qxq.apply(this, arguments);
    P.pose = 'cast'; try { skillBanner('清 心 曲', '#c8ffd8', '笛音流过 · 伤处自愈'); } catch (e) {} snd('sfx_heal', .7);
    const pl = play(cid, { P, T: u }), E = pl.v === 6 ? EVS.v6 : EVS.v5;
    await pl.until(E.qx[0]); if (u.buffs) { u.buffs.stun = 0; u.buffs.frozen = 0; } u.frozenFx = 0;
    await pl.until(E.qx[1]); const h = Math.min(u.maxhp - u.hp, Math.round(u.maxhp * .35 * K(TIER('shenle', 'qxq')))); u.hp += h; floatText(u.x, u.y - u.h - 30, '+' + h, '#7dffa8', 44); snd('sfx_heal', .5); LOG.push(['qxq', u.name, h, pl.frame()]);
    await pl.until(E.qx[2]); P.pose = null; await pl.done;
  };

  // 音障（全队护盾 25% × 层数加成，2 / 3 回合，同 r76；R681 附带受伤 -15% 3 回合）
  //   v6b：施放 78 帧，F58 得盾，F77 接常驻（施放播完才开始画每人身上的循环，循环从 F0 起）；v5：F40 得盾
  let YZC = 0;
  A.yinzhang = async function (P) {
    if (!(await ready('yz'))) return OLD.yinzhang.apply(this, arguments); loadClip(KEY('yzl')); if (V6()) { loadClip(KEY('yzh')); for (let q = 0; q < 48; q += 4) loadClip(YZB(q)); } else loadClip(KEY('yzb'));
    P.pose = 'cast'; try { skillBanner('音 障', '#c8ffd8', '音符结墙 · 刀剑不入'); } catch (e) {} snd('sfx_buff', .7);
    const pl = play('yz', { P }), v6 = pl.v === 6, E = v6 ? [58, 70] : [40, 52]; const T = TIER('shenle', 'yinzhang'), r = .25 * K(T);
    if (v6) YZC++;
    try {
      await pl.until(E[0]); snd('sfx_buff', .5);
      for (const u of heroesAlive()) { const v = Math.round(u.maxhp * r); (u.bx || (u.bx = {})).hs = { v: Math.max(v, bxv(u, 'hs')), n: T >= 3 ? 3 : 2, wall: true, r701: 1 }; floatText(u.x - 20, u.y - u.h * .55, '护盾 ' + v, '#c8ffd8', 26, 1.0); }
      const R = window.R681; if (R && R.C) { for (const u of heroesAlive()) { (u.bx || (u.bx = {})).r681yz = { v: R.C.YZ_DR, n: R.C.YZ_N }; try { floatText(u.x, u.y - u.h - 40 - 70, '受伤 -' + Math.round(R.C.YZ_DR * 100) + '%', '#9fd3ff', 30); } catch (e) {} } try { R.LOG.push(['yzdr']); } catch (e) {} }
      LOG.push(['yinzhang', pl.frame()]); await pl.until(E[1]); P.pose = null; await pl.done;
    } finally { if (v6) { YZC = Math.max(0, YZC - 1); const t = NOW(); for (const s of LP.values()) if (s.yz) s.yz = t; } }   // 接常驻：循环从 F0 起，不渐入
  };

  // 寂灭仙曲（必杀：全体 170% 必中穿透 + 全队回 18%，同原）—— v6：F114 月盘开裂 = 爆点，F134 回血；光层亮度曲线整体后移 24 帧
  //   R708：亮背景（brightK > 0.4）上，爆点前后（F97–144）光层亮度再 × 0.85，人和敌人轮廓不被白光吃掉（实物层不压）
  ALLY2_ACT.shenle.ult = async function (P) {
    if (!(await ready('jm'))) return OLD.ult.apply(this, arguments);
    P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('九音录 · 寂灭仙曲', '#fff4d8', '天地无声，神魂寂灭'); } catch (e) {} snd('sfx_charge');
    const E = CL[KEY('jm')].m.v === 6 ? EVS.v6 : EVS.v5, J = E.jm, sh = J.sh, bk = (() => { try { return brightK(battle) > .4 ? .85 : 1; } catch (e) { return 1; } })();
    const env0 = i => i < 72 ? 1 : i < 90 ? .8 : i < 94 ? 1 : i < 100 ? 1 - (i - 94) / 6 * .5 : i < 112 ? .5 : i < 120 ? .5 + (i - 112) / 8 * .4 : .9;
    const es = aliveEnemies().slice(); const pl = play('jm', { P, E: es }, { cast: true, gray: true, dimK: .6, glowK: .3, env: i => env0(i - sh) * (i >= J.hit - 17 && i <= J.hit + 30 ? bk : 1) });
    await pl.until(72 + sh); snd('sfx_wind', .3);
    await pl.until(J.hit); snd('sfx_ult');   // 爆点不再额外闪白 / 暴击红闪（去色定格里会糊成一片）
    { const qc = battle.quietCrit; battle.quietCrit = true; try { for (const t of es) if (t.alive) { const { d } = dmgCalc(P, t, 1.7, 0); applyDamage(t, d, true, { pierce: true }); } } finally { battle.quietCrit = qc; } }
    await hitStop2(pl, 90, 9); LOG.push(['jimie', pl.frame(), bk]);
    await pl.until(J.heal); snd('sfx_heal', .6); for (const u of battle.heroes) if (u.alive) healUnit2(u, u.maxhp * .18);
    await pl.until(J.end); P.pose = null; await pl.done; try { dimTo(0, 250); } catch (e) {}
  };

  // ---------- R681 新招（万籁归元 / 风弦 / 回魂引 / 替命）：只换演出，apply 里的结算原样 ----------
  let phoenix = null; try { phoenix = new Audio('r701/fenghuang.mp3' + V); phoenix.preload = 'auto'; } catch (e) {}
  function installR681() { const R = window.R681; if (!R || !R.FX || R.FX.__r701) return !!(R && R.FX && R.FX.__r701); const F = R.FX, O = Object.assign({}, F); F.__r701 = 1;
    F.wanlai = async function (P, apply) { if (!(await ready('wl'))) return O.wanlai.apply(this, arguments);
      P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('九音录 · 万籁归元', '#fff4d8', '万籁归于一音 · 伤尽愈'); } catch (e) {} snd('sfx_heal', .6);
      const pl = play('wl', { P }, { cast: true }), E = pl.v === 6 ? EVS.v6 : EVS.v5;
      (async () => { if (E.wl[2]) await pl.until(E.wl[2]); try { if (phoenix && !OFF()) { phoenix.currentTime = 0; phoenix.volume = .85; phoenix.play().catch(() => {}); } } catch (e) {} })();   // v6 凤鸣晚 18 帧
      await pl.until(E.wl[0]); snd('sfx_heal', .8); apply(); await hitStop2(pl, 90, 6); LOG.push(['wanlai', pl.frame()]);
      await pl.until(E.wl[1]); P.pose = null; await pl.done; try { dimTo(0, 250); } catch (e) {} };
    F.fengxian = async function (P, u, apply) { if (!(await ready('fx'))) return O.fengxian.apply(this, arguments);
      P.pose = 'cast'; try { skillBanner('风 弦', '#c8ffd8', '一弦急音 · 催你先行'); } catch (e) {} snd('sfx_buff', .7);
      const pl = play('fx', { P, T: u }), E = pl.v === 6 ? EVS.v6 : EVS.v5; await pl.until(E.fx[0]); snd('sfx_wind', .5); apply(); LOG.push(['fengxian', u.name, pl.frame()]); await pl.until(E.fx[1]); P.pose = null; await pl.done; };
    F.huihun = async function (P, u, apply) { if (!(await ready('hh'))) return O.huihun.apply(this, arguments);
      P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('九音录 · 回魂引', '#e8fff4', '笛音引魂 · 魂归其位'); } catch (e) {} snd('sfx_charge', .6);
      const pl = play('hh', { P, T: u, dead: true }), E = pl.v === 6 ? EVS.v6 : EVS.v5; await pl.until(E.hh[0]); snd('sfx_heal'); apply(); LOG.push(['huihun', u.name, pl.frame()]);
      await pl.until(E.hh[1]); P.pose = null; await pl.done; try { dimTo(0, 250); } catch (e) {} };
    F.timing = async function (P, u, apply) { if (!(await ready('tmc'))) return O.timing.apply(this, arguments); loadClip(KEY('tml')); loadClip(KEY('tmh'));
      P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('心 弦 · 替 命', '#ffe7b0', '一弦系命 · 替你一死'); } catch (e) {} snd('sfx_heal', .6);
      const pl = play('tmc', { P, T: u }), E = pl.v === 6 ? EVS.v6 : EVS.v5; await pl.until(E.tm[0]); snd('sfx_buff', .6); apply(); LOG.push(['timing', u.name, pl.frame()]); await pl.until(E.tm[1]); P.pose = null; await pl.done; };
    F.timingHit = function (u) { const c = CL[KEY('tmh')]; if (OFF() || !c || !c.ok) return O.timingHit.apply(this, arguments); const P = heroesAll().find(x => x.ally === 'shenle') || u; play('tmh', { P, T: u }, { tl: false }); LOG.push(['tmHit', u.name]); };
    F.timingMark = function (u, now) { const c = CL[KEY('tml')]; if (OFF() || !c || !c.ok) return O.timingMark.apply(this, arguments); };   // 挂身循环改在人物前后层里画（见下）
    return true; }
  if (!installR681()) { const w = setInterval(() => { if (installR681()) clearInterval(w); }, 700); setTimeout(() => clearInterval(w), 30000); }

  // ---------- 挂身循环：音障（每人）/ 替命同心结（被系的人），人物前后两层；护盾被打穿 → 碎裂 ----------
  const LP = new Map();   // u → { yz: t0, tm: t0, hsOn, hits: [{ t0, slot }] }
  const loopFrame = cid => { const c = CL[cid]; return c && c.m ? Math.floor(NOW() * FPS / 1000) % c.m.n : -1; };   // 各人同相位：同一时刻只用到同一帧，省内存
  const CK = n => { const c = CL[n.includes('/') ? n : KEY(n)]; return c && c.ok ? c : null; };
  // v6b 音障：单人挂载（脚底 (975,615)、参考身高 240，按身高等比缩放）；循环帧按每人自己的挂上时刻走（接得上施放末帧）
  //   受击：Codex「音障三回合状态.mjs」——按来向选最近的一支笛，受击层（只含亮笛 + 涟漪）整体平移到那支笛，按那支笛在前 / 后画在人物前 / 后；
  //   碎裂：取当前循环相位（每 4 帧一档）的碎裂段，替掉这个人的常驻，其余人不受影响。
  const tube = (age, k) => { const g = .30 + 2 * Math.PI * (k + age / 48) / 8; return { x: -3 + 240 * .293 * Math.cos(g), y: 240 * (-.36 + .092 * Math.sin(g)), side: Math.sin(g) > 0 ? 1 : 0 }; };
  const yzAge = s => Math.max(0, Math.floor((NOW() - s.yz) * FPS / 1000));
  const yzS = u => Math.max(.7, Math.min(1.4, (u.h || 240) / 240));
  function yzHit(u, src) { const s = LP.get(u); if (!s || !s.yz || !V6() || !CK('yzh')) return; const sc = yzS(u);
    let aim = [-66, -86]; if (src && src.x != null) { const dx = (src.x - u.x) / sc, dy = (src.y - (src.h || 200) * .5 - u.y) / sc + 86, L = Math.hypot(dx, dy) || 1; aim = [dx / L * 108, -86 + dy / L * 40]; }
    const age = yzAge(s); let best = 0, bd = 1e9; for (let k = 0; k < 8; k++) { const q = tube(age, k), d = Math.hypot(q.x - aim[0], q.y - aim[1]); if (d < bd) { bd = d; best = k; } }
    (s.hits || (s.hits = [])).push({ t0: NOW(), slot: best }); if (s.hits.length > 3) s.hits.shift(); LOG.push(['yzHit', u.name, best]); }
  if (typeof applyDamage === 'function') applyDamage = (o => function (t, d) { const hs = t && t.side === 'hero' && t.alive && t.bx && t.bx.hs; const on = !!(hs && hs.r701 && hs.v > 0), a = (B() || {}).active;
    const r = o.apply(this, arguments); try { if (on && d > 0 && !OFF() && t.bx && t.bx.hs && t.bx.hs.v > 0) yzHit(t, a && a !== t ? a : null); } catch (e) {} return r; })(applyDamage);
  function loopDraw(LN) { const b = B(); if (!b || OFF()) return; const L = LN ? 'f' : 'b'; const sh = heroesAll().find(x => x.ally === 'shenle'), v6 = V6();   // R708：原来把 0 / 1 直接当层名传给 drawFrame，挂身循环一直没画出来
    for (const u of heroesAll()) { let s = LP.get(u); if (!s) LP.set(u, s = {});
      const hs = u.bx && u.bx.hs, on = !!(u.alive && hs && hs.r701 && hs.n > 0 && hs.v > 0);
      if (LN === 0) { if (on && !s.yz && !(v6 && YZC)) s.yz = NOW();
        if (!on && s.yz) { const ph = yzAge(s); s.yz = 0; s.hits = []; const bk = v6 ? YZB(ph) : KEY('yzb'); if (u.alive && s.hsOn && !hs && CK(bk)) { play(bk, { P: sh || u, T: u }, { tl: false }); LOG.push(['yzBreak', u.name, bk]); } } s.hsOn = on;
        const tm = u.alive && u._r681tm > 0; if (tm && !s.tm) s.tm = NOW(); if (!tm) s.tm = 0; }
      let c;
      if (s.yz && (c = CK('yzl'))) {
        if (c.m.v === 6) { const a = c.m.groups.T.a, sc = yzS(u), age = yzAge(s); drawFrame(c, age % c.m.n, L, { T: [{ ax: a[0], ay: a[1], bx: u.x, by: u.y, s: sc }] }, 1);
          const ch = CK('yzh'); if (ch && s.hits) { s.hits = s.hits.filter(h => (NOW() - h.t0) * FPS / 1000 < ch.m.n);
            for (const h of s.hits) { const hf = Math.floor((NOW() - h.t0) * FPS / 1000), q = tube(age, h.slot), q0 = tube(hf, 3); if (q.side !== LN) continue;
              const ah = ch.m.groups.T.a, mp = { T: [{ ax: ah[0], ay: ah[1], bx: u.x + (q.x - q0.x) * sc, by: u.y + (q.y - q0.y) * sc, s: sc }] }; drawFrame(ch, hf, 'b', mp, 1); drawFrame(ch, hf, 'f', mp, 1); } } }
        else { const i = loopFrame(c.id), role = u.ally === 'shenle' ? 'H_shen' : !u.ally ? 'H_ye' : 'H_lin', a = c.m.groups[role].a;
          const k = Math.min(1, (NOW() - s.yz) / 300); drawFrame(c, i, L, { [role]: [{ ax: a[0], ay: a[1], bx: u.x, by: u.y, s: 1 }] }, k); } }
      if (s.tm && (c = CK('tml'))) { const i = loopFrame(c.id), a = c.m.groups.T.a; drawFrame(c, i, L, { T: [{ ax: a[0], ay: a[1], bx: u.x, by: u.y, s: Math.max(.85, Math.min(1.2, u.h / a[2])) }] }, Math.min(1, (NOW() - s.tm) / 300)); } } }
  const MGR = [{ life: 1e9, layer: 0, draw() { loopDraw(0); } }, { life: 1e9, layer: 1, draw() { loopDraw(1); } }];
  if (typeof updateBattle === 'function') updateBattle = (o => function () { const r = o.apply(this, arguments); try { if (B()) for (const f of MGR) if (!FX.includes(f)) { f.t = 0; FX.push(f); } } catch (e) {} return r; })(updateBattle);
  // 新循环在时，旧 R77「音律墙」护罩不再叠画（只在画这个人时临时藏起护盾，画完放回）
  if (typeof drawUnit === 'function') drawUnit = (o => function (u) { const hs = u && u.bx && u.bx.hs; if (hs && hs.r701 && !OFF() && CK('yzl')) { u.bx.hs = undefined; try { return o.apply(this, arguments); } finally { u.bx.hs = hs; } } return o.apply(this, arguments); })(drawUnit);

  window.R701 = { CL, loadClip, loadMeta, play, maps, LOG, OLD, installR681, underlay, bgLum, brightK, KEY, EVS, V6 };
})();
