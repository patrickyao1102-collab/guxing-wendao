// ================= R486 · 绛蘅（万妖塔一层首领）第四轮：Codex R472「花冢本体与血仆转场」定稿接进战斗（只进测试版）=================
// 素材：Codex交付/R472_绛蘅战斗建模重画/第四轮_花冢本体与血仆转场/定稿（说明见那里的「时间轴说明.md」）。
//   tools/r486_build.py → game/r486/*.webp（裁透明边、按屏幕上的大小缩过）+ game/r486_meta.js（window.R486_META：尺寸表、五招每帧拍数、两条时间轴）。
// 坐标：战场 1280×720，她的脚点 (335,615)，队伍在右。人物定稿 1600×1200 画布、脚点 (760,1080)；花中人按 0.38 画（浮空），花冢按 0.9 画（根盘落地）。
//
// 这个文件管的事（画法仍是 R474 那套「定稿图 + 动作图」，画法本身在 r474_pose.js）：
//   ① 形态一「花中人」：三张图——定稿站姿（平时）/ 入梦（双臂扬起）/ 花开（一手前送）。蓄力 = 花开那张 + 身上的光一明一暗；
//      花刃：扬臂（入梦图）→ 前送（花开图），特效仍是第三轮那套从她手里飞出去的花刃（r474_jhbattle.js 放，这里只换她身上的图）；
//      入梦：用第四轮新画的「入梦」整屏特效（大网罩住我方、脚下花影），起手是花开图、第 11 帧换入梦图。
//   ② 形态二「花冢」：九张图——定稿全貌（平时）/ 起手蓄力 / 花刃 / 入梦 / 花开 / 吸梦 / 花葬 / 发怒（血剩三成半以下的平时）/ 消散。
//      五招特效都是整屏 1280×720 的 back（画在人物后面）/ front（画在人物前面）两层，各 24 张，每张按 anim.json 的拍数（24 Hz）停留；
//      第 1～10 帧她是「起手蓄力」，第 11 帧换成这招的出招图，第 22 帧回到定稿全貌；伤害跳字正好落在命中帧（hitFrame）。
//        刀瓣（r421 形态二的普攻，连砍两下）→ 花刃特效（第二下从第 8 帧起、开头 0.2 秒淡入，免得两遍一模一样）；
//        花葬 → 花葬（中段整屏换景，散了交回原战场）；花开 → 花开（两朵巨花破土，末帧停住，花魇慢慢显出来接替它们）；
//        吸梦 → 吸梦（第 18 帧回血，和 r421 的「吸梦 +xx」跳字对齐）；入梦（形态二没有这招，测试面板挨个放时能看到）。
//      音效：R474SND 的 jh_<招>_cast（起手）/ jh_<招>_hit（命中帧），文件在 r481/sfx（r481_toweraudio.js 登记）；台词配音走 r473 的挂钩（照常响）。
//   ③ 一转二过场 7.25 秒：r421 的 become() 换形态那一手，照「过场/timeline.json」逐件拼（每秒 12 个采样，相邻采样之间位置 / 透明度插值、换件交叉淡入，不跳）：
//      花中人站姿 → 放出血仆 → 血仆甲乙各三只爬出、梦丝牵着 → 吸精气、回吸红丝 → 六只依次被抽干化灰 → 花苞破土 → 盛放 → 花心睁眼 → 花冢定稿。
//      放的时候战斗停住（那一手没放完谁都不动），背景压暗一点；配音 jiangheng_turn 在开头放（r473 表情一变成「怒」就放）；「花冢」两个大字挪到花心睁眼之后。
//   ④ 死：照「消散/timeline.json」4 秒——先停在本体，0.44 秒换低垂的消散姿势，冠缘和根梢飘出刃瓣碎灰、根梢炭屑，再让位给细灰，3.85 秒清场；散完才收场说最后那句。
//   ⑤ 作者的规矩：缓、不闪白、不震屏、不鬼畜抖动（她出手 / 换形态 / 倒下时，老的代码特效、震屏、闪白、粒子都关掉；挨打不抖，只微微一晃 + 一圈淡白边）。
// 新 / 旧：总开关还是 R474 那个（gx_r474_jh：新 = R472 真画 / 旧 = R460）；新里面再分「第四轮花冢（默认）/ 第三轮」（gx_r486_jh）。
// 测试面板：第四轮 / 第三轮切换、「绛蘅：看一转二过场」、「绛蘅：形态二五招挨个放」（R474 的「直接开打绛蘅」「直接看形态二」照用，开关在第四轮时看到的就是新的）。
// 接口：window.R486HZ = { on(), set(on), owns(e), body(u), demo(name), turnDemo(), M, … }。owns / body 给 r474_jhbattle.js 问「这只归不归你」。
(function () {
  const M = window.R486_META, PO = window.R474POSE, JH = window.R474JH, H = window.R370_H, AI = window.R370_AI;
  if (!M || !PO || !JH || !H || !AI || !window.TOWER || typeof drawUnit !== 'function' || typeof S === 'undefined') return;
  const LSK = 'gx_r486_jh';
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let MINE = LSG(LSK, '1') !== '0';
  const ON = () => { try { return MINE && JH.on(); } catch (e) { return false; } };
  const DIR = 'r486/', VER = '?v=1';
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const nowR = () => performance.now() / 1000;          // 真实时间：特效、过场、消散
  const clkP = () => { try { return JH.clk(); } catch (e) { return nowR(); } };   // R474 的时钟（命中会定格一下）：动作图的切换跟它走
  const FOOT = M.foot, AX = M.anchor[0], AY = M.anchor[1];
  const snd = (k, delay = 0) => { const go = () => { try { if (window.R474SND) R474SND.play(k); } catch (e) {} }; if (delay > 0) setTimeout(go, delay * 1000); else go(); };
  const until = (f, cap = 30) => new Promise(res => { const t0 = nowR(); const k = () => { if (f() || nowR() - t0 > cap) res(); else requestAnimationFrame(k); }; k(); });
  const wait = s => (s > 0 ? sleep(s * 1000) : Promise.resolve());

  // ---------- 图 ----------
  const IM = {};
  const ok = im => im && im.complete && im.naturalWidth;
  function pim(path) { let im = IM[path]; if (!im) { im = IM[path] = new Image(); im.decoding = 'async'; im.src = DIR + path + '.webp' + VER; } return im; }
  const dec = im => { try { if (im.decode) im.decode().catch(() => {}); } catch (e) {} };
  const POSES = { f1: ['f1/idle', 'f1/rumeng', 'f1/huakai'], f2: ['f2/idle', 'f2/charge', 'f2/huaren', 'f2/rumeng', 'f2/huakai', 'f2/ximeng', 'f2/huazang', 'f2/anger', 'f2/defeat'] };
  const TLIMG = T => T.assets.map(a => a.img);
  const poseReady = f => POSES[f].every(n => ok(pim(n)));
  const tlReady = T => TLIMG(T).every(n => ok(pim(n)));
  // 五招特效：fx/<招>/b01.webp（back）、f01.webp（front）；全透明的帧没有文件（尺寸表里记 0）
  const fxPath = (k, L, i) => (M.fx[k].dir || 'fx/') + k + '/' + L + String(i + 1).padStart(M.fx[k].pad || 2, '0');   // R518 新三招在 r518/fx/、三位编号
  const fxIm = (k, L, i) => (M.fx[k][L][i] ? pim(fxPath(k, L, i)) : null);
  function fxLoad(k) { const X = M.fx[k]; for (const L of ['b', 'f']) for (let i = 0; i < X.n; i++) { const im = fxIm(k, L, i); if (im) dec(im); } }
  const fxReady = k => { const X = M.fx[k]; for (const L of ['b', 'f']) for (let i = 0; i < X.n; i++) { const im = fxIm(k, L, i); if (im && !ok(im)) return false; } return true; };
  // 每招每帧的开始时刻（秒）：T[i] = 第 i+1 帧开始，T[n] = 放完
  const TT = {}; for (const k in M.fx) { const a = [0]; for (const d of M.fx[k].ticks) a.push(a[a.length - 1] + d / 24); TT[k] = a; }
  let LOADED = false;
  function loadAll() {
    if (LOADED) return; LOADED = true;
    setTimeout(() => { try { r557load(); } catch (e) {} }, 5000);   // R557 逐帧变身：开打几秒后在后台慢慢下
    for (const f of ['f1', 'f2']) for (const n of POSES[f]) dec(pim(n));
    for (const T of [M.turn, M.diss]) for (const n of TLIMG(T)) dec(pim(n));
    // 特效一共 240 张整屏图：先下形态一会用的「入梦」，其余等她的本体图到齐了再一招一招接着下（不和开场抢）
    fxLoad('rumeng');
    const rest = ['huaren', 'huazang', 'huakai', 'ximeng']; let i = 0;
    const next = () => { if (i >= rest.length) return; if (!poseReady('f1') || (i && !fxReady(rest[i - 1]))) { setTimeout(next, 400); return; } fxLoad(rest[i++]); setTimeout(next, 300); };
    setTimeout(next, 600); }
  async function ensureFx(k, cap = 2.5) { fxLoad(k); await until(() => fxReady(k), cap); }

  // 一张图 → R474POSE 要的 { im, fr, sc }：fr = [页, sx, sy, w, h, ox, oy]（ox, oy 是图左上角相对脚点、按图片像素），sc = 图片像素 → 屏幕
  const PSCALE = n => (n.startsWith('f1/') ? M.scale.f1 : M.scale.f2);
  const SRCC = new Map();
  function srcImg(n) { let o = SRCC.get(n); if (o === undefined) { const m = M.img[n]; if (!m) { SRCC.set(n, null); return null; } const [, , x, y, w, h, s] = m;
      o = { im: pim(n), fr: [0, 0, 0, Math.round(w * s), Math.round(h * s), (x - AX) * s, (y - AY) * s], sc: PSCALE(n) / s }; SRCC.set(n, o); } return o; }
  // R474 形态一出招写的是它自己的帧名（f1|atk_huaren|7 这种）：换成花中人的三张图
  function map474(key) { const [f, a, i] = key.split('|');
    if (f === 'f2') return a === 'charge' ? 'f2/charge' : 'f2/idle';
    if (a === 'charge') return 'f1/huakai';
    if (a === 'atk_huaren') return +i >= 11 ? 'f1/huakai' : 'f1/rumeng';    // 花刃：扬臂 → 前送
    if (a === 'atk_rumeng') return +i >= 15 ? 'f1/rumeng' : 'f1/huakai';
    return 'f1/idle'; }
  // R558（Codex 12-02）残花·噬心：第三阶段整套换成残忍形态——同画布、同脚点，直接顶替花冢定稿；平时站姿是 12 帧血光呼吸循环
  const P3D = 'r558/', P3V = '?v=1', P3IM = {};
  const p3im = n => { let im = P3IM[n]; if (!im) { im = P3IM[n] = new Image(); im.decoding = 'async'; im.src = P3D + 'pose/' + n + '.webp' + P3V; } return im; };
  // R559（Codex 12-02）降临·噬心：残忍形态换成竖直悬枝凶树（六个修士吊在枝上，血囊搏动）。整屏 1280×720 坐标、脚点 (335,615)，按 R557 的 0.618 配准；
  //   姿态裁成公共框 520×545（左上 80,70），待机是 16 帧 24fps 的摇晃循环（人在晃、血囊在跳）。R559 没下完就退回 R558。
  const ZS0 = .68, P9D = 'r559/', P9V = '?v=1', P9IM = {}, P9ROI = [80, 70, 520, 545], P9SC = (.612 / .618) / ZS0;
  const p9im = n => { let im = P9IM[n]; if (!im) { im = P9IM[n] = new Image(); im.decoding = 'async'; im.src = P9D + 'pose/' + n + '.webp' + P9V; } return im; };
  const p9Ready = () => ['idle', 'cast', 'charge', 'idle_loop'].every(n => ok(p9im(n)));
  const p3Ready = () => p9Ready() || ['idle', 'cast', 'charge', 'idle_loop'].every(n => ok(p3im(n)));
  let P3NOW = false;
  const P3MAP = n => (n === 'f2/defeat' ? null : n === 'f2/charge' ? ['charge', 'f2/charge'] : (n === 'f2/idle' || n === 'f2/anger') ? ['idle', 'f2/idle'] : ['cast', 'f2/huaren']);
  function p3src(n) { const m = P3MAP(n); if (!m) return null;
    if (p9Ready()) { const [x, y, w, h] = P9ROI, dx = x - FOOT[0], dy = y - FOOT[1];
      if (m[0] === 'idle') { const i = Math.floor(nowR() * 24) % 16; return { im: p9im('idle_loop'), fr: [0, 0, i * h, w, h, dx, dy], sc: P9SC }; }
      return { im: p9im(m[0]), fr: [0, 0, 0, w, h, dx, dy], sc: P9SC }; }
    const b = srcImg(m[1]); if (!b) return null;
    if (m[0] === 'idle') { const i = Math.floor(nowR() * 12) % 12, f = b.fr; return { im: p3im('idle_loop'), fr: [0, i * f[3], 0, f[3], f[4], f[5], f[6]], sc: b.sc }; }
    return { im: p3im(m[0]), fr: b.fr, sc: b.sc }; }
  const src = key => { const n = key.startsWith('h|') ? key.slice(2) : map474(key); if (P3NOW && p3Ready()) { const o = p3src(n); if (o) return o; } return srcImg(n); };
  // 两招整屏特效（千刃血华 / 噬心）：Codex 按花冢 0.68 的位置画在整屏坐标里，所以放的时候不再缩（zs = 1）
  try { fetch(P3D + 'fx.json' + P3V).then(r => r.json()).then(J => { for (const [k, hit, n] of [['qianren', 6, 23], ['shixin', 12, 22]]) { if (!J[k]) continue;
      M.fx[k] = { name: k, n, ticks: Array(n).fill(1), hit, pose: 4, idle: n - 1, heal: null, cast: [430, 448], charge: [430, 448], party: M.fx.huaren.party, b: J[k].b, f: J[k].f, dir: '../r558/fx/', pad: 2 };
      const a = [0]; for (const d of M.fx[k].ticks) a.push(a[a.length - 1] + d / 24); TT[k] = a; } }).catch(() => {}); } catch (e) {}
  const p3load = () => { ['idle', 'cast', 'charge', 'idle_loop'].forEach(n => { dec(p9im(n)); dec(p3im(n)); }); try { seqLoad(R559); } catch (e) {} try { r560load(); } catch (e) {} try { r561load(); } catch (e) {} for (const k of ['qianren', 'shixin']) if (M.fx[k]) fxLoad(k); };

  // ---------- 她是谁、归不归我 ----------
  const isBoss = u => !!(u && u.side === 'enemy' && u._tw && u._tw.n === 1);
  const formOf = u => (u._ph2 ? 'f2' : 'f1');
  let TURN = null;   // 正在放一转二过场：{ e, t0, demo }
  const body = u => !!(ON() && isBoss(u) && (poseReady(formOf(u)) || (TURN && TURN.e === u) || (u._hz && u._hz.diss)));
  const owns = e => !!(ON() && isBoss(e) && (e._ph2 || e._r486own) && poseReady('f2'));
  function state(u) { try { if (window.R473 && R473.stateOf) return R473.stateOf(u); } catch (e) {} return !u.alive || u.hp <= 0 || u._defeat ? 'defeat' : u._charge ? 'smirk' : u._ph2 ? 'angry' : 'normal'; }
  const HZ = u => u._hz || (u._hz = { lastHurt: -9, sway: -9, diss: null });
  function baseKey(u, st) {
    if (formOf(u) === 'f1') return st === 'smirk' ? 'h|f1/huakai' : 'h|f1/idle';
    if (st === 'smirk') return 'h|f2/charge';
    return 'h|f2/idle'; }   // R554（作者 12-02：花刃放完「脸变得很狰狞」）：血剩三成半以下原来换「发怒」那张（皱眉瞪眼），停用——一直用定稿全貌，怒意由身上更足的红光表达
  // R554（作者 12-02）：花冢「体积太大了……召唤小怪都看不见了，适当缩小一点点」→ 形态二整株（本体、五招特效、消散）以脚点为中心缩到 0.82；
  //   一转二过场从花苞那段起慢慢从 1 缩到 0.82，接上平时那张不跳。
  const ZS = .68;   // R556（作者 12-02 19:05：「尽量再弄小一点，还是全屏的，看起来太难受了」）.82 → .68
  const BODYH = { f1: 330, f2: Math.round(420 * ZS) };
  const zAt = (zs, fn) => { if (zs === 1) return fn(); ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(zs, zs); ctx.translate(-FOOT[0], -FOOT[1]); try { return fn(); } finally { ctx.restore(); } };
  // 作者 12-02：「小怪突然就出来了，然后突然就吸收了，这过程太短了……吸收完之后应该是变成花苞，再变成巨大的花妖」
  //   → 一转二过场分段放慢：放出血仆 / 血仆爬出、站定牵丝 ×2.2；吸精气、化灰 ×2；花苞 ×2；盛放、睁眼照旧。段落按时间轴里第一次出现的那件找（crawl / absorb / bud / open）。
  const WARP = (() => { const T = M.turn, first = id => { const k = T.s.findIndex(a => a.some(r => r[0] === id)); return k < 0 ? null : k / T.rate; };
    const ids = {}; T.assets.forEach((a, i) => { ids[a.img] = i; });
    const tc = first(ids['cut/crawl_a']), ta = first(ids['cut/absorb']), tb = first(ids['cut/bud']), to = first(ids['cut/open']);
    if ([tc, ta, tb, to].some(v => v == null)) return null;
    const seg = [[0, Math.max(0, tc - .1), 1], [Math.max(0, tc - .1), ta, 1.5], [ta, tb, 1.5], [tb, to, 1.5], [to, 1e9, 1]];
    const toWall = tl => { let w = 0; for (const [a, b, f] of seg) { if (tl <= a) break; w += (Math.min(tl, b) - a) * f; } return w; };
    const toTL = w => { let acc = 0; for (const [a, b, f] of seg) { const d = (b - a) * f; if (w <= acc + d) return a + (w - acc) / f; acc += d; } return w; };
    return { toWall, toTL, tb, tf: first(ids['f2/idle']) || T.dur }; })();
  const tlOf = w => (WARP ? WARP.toTL(w) : w), wallOf = tl => (WARP ? WARP.toWall(tl) : tl);
  const turnZ = tl => (WARP ? lerp(1, ZS, sm((tl - WARP.tb) / Math.max(.3, WARP.tf - WARP.tb))) : ZS);   // 引擎用 u.h 算伤害跳字、影子的位置（花冢的花心大约在脚点上方 0.7 × 420）

  // ---------- 她出手 / 换形态 / 倒下时：老特效、震屏、闪白、粒子、背景压暗都关掉 ----------
  let MUTE = 0, NODIM = 0;
  const MUTED = new Set(['fx_tw_rumeng', 'fx_tw_huazang', 'fx3_burst_red', 'fx3_slash_gold', 'fx3_orb_violet', 'fx_tw_none']);
  if (typeof fx === 'function') fx = (o => function (name) { if (MUTE > 0 && MUTED.has(name)) return addFx({ life: 0, layer: 1, draw() {} }); return o.apply(this, arguments); })(fx);
  if (typeof particleBurst === 'function') particleBurst = (o => function () { if (MUTE > 0) return; return o.apply(this, arguments); })(particleBurst);
  try { for (const k of ['shake', 'flash']) { const d = Object.getOwnPropertyDescriptor(S, k); let v = d && !d.get ? d.value : 0;
      const get = d && d.get ? () => d.get.call(S) : () => v, set = d && d.set ? x => d.set.call(S, x) : x => { v = x; };
      Object.defineProperty(S, k, { configurable: true, enumerable: true, get, set(x) { if (MUTE > 0 && x > (get() || 0)) return; set(x); } }); } } catch (e) {}
  if (typeof dimTo === 'function') dimTo = (o => function (v, ms) { if (NODIM > 0 && v > .12) return o.call(this, .12, ms); return o.apply(this, arguments); })(dimTo);   // 特效的 back 层自带压暗，引擎那一层别再叠
  async function muted(fn) { MUTE++; try { return await fn(); } finally { MUTE--; } }

  // ---------- 五招整屏特效 ----------
  let FXEND = 0;   // 正在放的特效什么时候放完（真实时间）
  const fxIdle = () => until(() => nowR() >= FXEND - .08, 4);
  // 放第 k 招：从第 first 帧（从 1 起）放到末帧；hold = 末帧停多久，fade = 停完淡出多久，fadeIn = 开头淡入（从中间起放时用）
  // 形态二缩小后，整屏特效（1280×720）也以脚点缩 0.82——缩完四周会露出没铺到的一条：把图最边上那一列 / 一行拉伸补满（边上只是压暗的底色），看不出框
  function blitZ(im, r, zs) {
    const F0 = FOOT[0], F1 = FOOT[1], x0 = F0 + zs * (r[0] - F0), y0 = F1 + zs * (r[1] - F1), w = r[2] * zs, h = r[3] * zs;
    const edge = r[0] <= 2 || r[1] <= 2 || r[0] + r[2] >= 1278 || r[1] + r[3] >= 718;
    if (!edge) { ctx.drawImage(im, x0, y0, w, h); return; }
    // 碰到画面边的那几张：缩完四周会露出一圈没铺到的硬边——在离屏画布上画，再乘一张「贴着缩后边界往里 90 像素慢慢淡掉」的遮罩
    const C = blitZ.c || (blitZ.c = document.createElement('canvas')); if (C.width !== 1280) { C.width = 1280; C.height = 720; }
    const g = C.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1280, 720); g.drawImage(im, x0, y0, w, h);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(maskOf(x0, y0, x0 + w, y0 + h), 0, 0); g.globalCompositeOperation = 'source-over';
    ctx.drawImage(C, 0, 0); }
  const MASKS = new Map();
  function maskOf(x0, y0, x1, y1) {
    const k = [x0, y0, x1, y1].map(v => Math.round(v)).join(','); let m = MASKS.get(k); if (m) return m;
    m = document.createElement('canvas'); m.width = 1280; m.height = 720; const g = m.getContext('2d'), D = g.createImageData(1280, 720), d = D.data, F = 90;
    const ax = x => Math.max(0, Math.min(1, x0 > 1 ? (x - x0) / F : 1)) * Math.max(0, Math.min(1, x1 < 1279 ? (x1 - x) / F : 1));
    const ay = y => Math.max(0, Math.min(1, y0 > 1 ? (y - y0) / F : 1)) * Math.max(0, Math.min(1, y1 < 719 ? (y1 - y) / F : 1));
    const AX = new Float32Array(1280); for (let x = 0; x < 1280; x++) { const v = ax(x); AX[x] = v * v * (3 - 2 * v); }
    for (let y = 0; y < 720; y++) { let v = ay(y); v = v * v * (3 - 2 * v); for (let x = 0; x < 1280; x++) d[(y * 1280 + x) * 4 + 3] = Math.round(255 * v * AX[x]); }
    g.putImageData(D, 0, 0); if (MASKS.size > 8) MASKS.clear(); MASKS.set(k, m); return m; }
  function playFx(k, o = {}) {
    const X = M.fx[k], T = TT[k], first = o.first || 1, base = T[first - 1], t0 = o.t0 || nowR(), run = T[X.n] - base, hold = o.hold || 0, fade = o.fade == null ? .25 : o.fade, fadeIn = o.fadeIn || 0;
    const end = t0 + run + hold + fade; FXEND = Math.max(FXEND, end);
    const at = () => { const t = nowR() - t0; if (t < 0 || t > run + hold + fade) return null; let a = fadeIn > 0 ? sm(t / fadeIn) : 1; const tt = base + Math.min(t, run - 1e-4);
      let i = first - 1; while (i < X.n - 1 && T[i + 1] <= tt) i++;
      if (t > run + hold) a *= 1 - sm((t - run - hold) / Math.max(.01, fade));
      return { i, a, fr: (tt - T[i]) / (T[i + 1] - T[i]), last: i === X.n - 1 }; };
    const zs = o.zs || 1, blit = (L, i, a) => { const r = X[L][i], im = fxIm(k, L, i); if (!r || !ok(im) || a <= .003) return false; ctx.save(); ctx.globalAlpha *= Math.min(1, a); if (zs !== 1) { blitZ(im, r, zs); ctx.restore(); return true; } ctx.drawImage(im, r[0], r[1], r[2], r[3]); ctx.restore(); return true; };
    const layer = (L, lay) => addFx({ life: run + hold + fade + Math.max(0, t0 - nowR()) + .3, layer: lay, draw() { const s = at(); if (!s) return;
        // 末帧这一层是空的（花葬、花刃的 back 最后一张全透明）：把上一张在这一帧里慢慢淡掉，不一下子跳回原战场
        if (s.last && !X[L][s.i] && s.i > 0) { blit(L, s.i - 1, s.a * (1 - sm(s.fr))); return; }
        blit(L, s.i, s.a); } });
    // R518：Codex R512 新三招带每帧的「压暗」（backgroundRGB 折算）：特效底下先铺一层黑，先压暗再发光
    if (X.dark) addFx({ life: run + hold + fade + Math.max(0, t0 - nowR()) + .3, layer: 0, draw() { const s = at(); if (!s) return; const d = (X.dark[s.i] || 0) * s.a; if (d <= .004) return;
        ctx.save(); ctx.globalAlpha = Math.min(.8, d); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); } });
    return { back: layer('b', 0), front: layer('f', 1), t0, end, hitT: T[X.hit - 1] - base, poseT: Math.max(0, T[X.pose - 1] - base), idleT: T[X.idle - 1] - base, healT: X.heal ? T[X.heal - 1] - base : 0 }; }
  // 出招时她身上的图：起手蓄力（形态一用花开图）→ 第 11 帧换这招的出招图 → 第 22 帧回平时
  const CAST = { f2: { huaren: 'f2/huaren', rumeng: 'f2/rumeng', huakai: 'f2/huakai', ximeng: 'f2/ximeng', huazang: 'f2/huazang' }, f1: { rumeng: 'f1/rumeng', huaren: 'f1/huakai' } };
  function poseMove(e, k, P) {
    const f = formOf(e), c = clkP(), cast = (CAST[f][k] || CAST[f].huaren || 'f1/huakai'), wind = f === 'f2' ? 'f2/charge' : 'f1/huakai';
    const steps = P.poseT > .05 ? [[c, 'h|' + wind, .18], [c + P.poseT, 'h|' + cast, .12]] : [[c, 'h|' + cast, .15]];
    PO.act(e, { t0: c, ts: c + P.hitT - .06, te: c + P.idleT, L: f === 'f2' ? 8 : 22, S: f === 'f2' ? .012 : .05, steps }); }
  function move(e, k, o = {}) { if (formOf(e) === 'f2' && o.zs == null) o = Object.assign({}, o, { zs: ZS }); const P = playFx(k, o); poseMove(e, k, P); return P; }

  // 刀瓣（形态二普攻，一手连砍两下）→ 花刃
  if (H.strike) H.strike = (o => async function (e, b, P, name, mult, fxName) {
    if (!owns(e) || !P) return o.apply(this, arguments);
    await fxIdle(); await ensureFx('huaren');
    const first = name ? 1 : 8, X = move(e, 'huaren', { first, fadeIn: first > 1 ? .2 : 0 }), a = [...arguments]; a[5] = 'fx_tw_none';
    snd('jh_daoban_cast'); snd('jh_daoban_hit', X.hitT);
    e._jHold = nowR() + X.hitT;   // r474 的 dashTo 认这个：她不冲过去，原地等到命中帧再落伤害
    try { return await muted(() => o.apply(this, a)); }
    finally { e._jHold = 0; } })(H.strike);

  // 入梦 / 花葬（群攻）：引擎的 aoe 从调用到落伤害约 0.75 秒（喊招名、压暗）——提前起手，让伤害正好落在命中帧
  if (H.aoe) H.aoe = (o => async function (e, b, name, fxName) {
    const k = name === '入梦' || name === '血根汲' ? 'rumeng' : name === '花葬' ? 'huazang' : null;   // R556 血根汲借入梦的丝网特效
    if (!k || !ON() || !isBoss(e) || !poseReady(formOf(e))) return o.apply(this, arguments);
    e._r486own = 1; MUTE++; NODIM++;
    try { await fxIdle(); await ensureFx(k); const X = move(e, k), a = [...arguments]; a[3] = 'fx_tw_none';
      snd('jh_' + k + '_cast'); snd('jh_' + k + '_hit', X.hitT);
      await wait(X.hitT - .75); return await o.apply(this, a); }
    finally { e._r486own = 0; MUTE--; NODIM--; } })(H.aoe);

  // 蓄力（花葬前一手）：老的紫球、震屏关掉，身上换起手蓄力图（state = smirk 自己会换）
  if (H.charge) H.charge = (o => async function (e) { if (!owns(e)) return o.apply(this, arguments); return muted(() => o.apply(this, arguments)); })(H.charge);

  // 花开：r421 先喊「花开」、半秒后召花魇——喊招名那一刻起手；花魇先藏着，特效末帧停住、慢慢淡掉时它们再显出来
  let BLOOM = null;
  const BLOOM_HOLD = .45, BLOOM_FADE = .6;
  if (H.big) H.big = (o => function (t) {
    try { const b = typeof battle !== 'undefined' && battle;
      if (TURN && !TURN.demo && TURN.e && t === TURN.e._tw.f2name) { const w = TURN.t0 + (TURN.fb ? 6.3 : wallOf(6.62)) - nowR(), args = arguments; if (w > 0) { setTimeout(() => o.apply(this, args), w * 1000); return; } }   // 「花冢」大字挪到花心睁眼之后
      if (t === '花开' && b) { const e = (b.enemies || []).find(u => u.alive && owns(u)); if (e) { fxLoad('huakai'); const X = move(e, 'huakai', { hold: BLOOM_HOLD, fade: BLOOM_FADE }); BLOOM = { e, X }; snd('jh_huakai_cast'); snd('jh_huakai_hit', X.hitT); } } } catch (er) {}
    return o.apply(this, arguments); })(H.big);
  if (H.summon) H.summon = (o => function (b, e) {
    if (!owns(e)) return o.apply(this, arguments);
    const n0 = b.enemies.length; let r; MUTE++; try { r = o.apply(this, arguments); } finally { MUTE--; }
    try { const X = BLOOM && BLOOM.e === e ? BLOOM.X : null, end = X ? X.t0 + TT.huakai[M.fx.huakai.n] + BLOOM_HOLD + .1 : nowR() + .2, show = clkP() + (end - nowR());
      for (const u of b.enemies.slice(n0)) u._jShow = show;   // r474 的 drawUnit 认 _jShow：到点之前不画，之后 0.5 秒慢慢显出来
      BLOOM = null; } catch (er) {}
    return r; })(H.summon);

  // ---------- 一转二过场 / 消散：时间轴逐件拼 ----------
  // 一个采样里的每一件：[件号, at.x, at.y, 宽, 锚点 u, v, 透明度, 角度]；丝线：[件号, from.x, from.y, to.x, to.y, 透明度]
  const isLine = r => r.length === 6;
  function piece(T, r, a) {
    const A = T.assets[r[0]], m = M.img[A.img], im = pim(A.img); if (!m || !ok(im) || a <= .003) return;
    const [W0, H0, x0, y0, cw, ch] = m; ctx.save(); ctx.globalAlpha *= Math.min(1, a);
    if (isLine(r)) { const [p0, p1] = A.uv, P0 = [p0[0] * W0, p0[1] * H0], P1 = [p1[0] * W0, p1[1] * H0], dx = r[3] - r[1], dy = r[4] - r[2], L = Math.hypot(dx, dy), L0 = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
      if (L < 1) { ctx.restore(); return; } const k = L / L0;
      ctx.translate(r[1], r[2]); ctx.rotate(Math.atan2(dy, dx) - Math.atan2(P1[1] - P0[1], P1[0] - P0[0])); ctx.scale(k, k); ctx.drawImage(im, x0 - P0[0], y0 - P0[1], cw, ch); }
    else { const k = r[3] / W0; ctx.translate(r[1], r[2]); if (r[7]) ctx.rotate(-r[7] * Math.PI / 180);   // 角度：逆时针为正（屏幕 y 朝下，所以取负）
      ctx.drawImage(im, (x0 - r[4] * W0) * k, (y0 - r[5] * H0) * k, cw * k, ch * k); }
    ctx.restore(); }
  // 相邻两个采样之间：同一件（同件号、第几次出现）位置、大小、透明度插值；只在一边有的件交叉淡入淡出（不跳帧）
  const near = (p, q) => isLine(p) ? Math.hypot(p[1] - q[1], p[2] - q[2]) < 60 && Math.hypot(p[3] - q[3], p[4] - q[4]) < 60 : Math.hypot(p[1] - q[1], p[2] - q[2]) < 50 && Math.abs(p[3] - q[3]) < p[3] * .35 + 2;
  function tag(S) { const c = {}; return S.map(r => { const n = c[r[0]] = (c[r[0]] || 0) + 1; return r[0] + '#' + n; }); }
  // r486b（作者 11-29 早：一转二过场「不够流畅」）：原时间轴里换姿势（花中人→放血仆→吸干→花苞→盛放→睁眼→花冢）、血仆化灰都是 1/12 秒硬切，
  //   中间几张定格不动。这里在载入时把时间轴改一遍：① 每次换件，新旧两张重叠约 0.5 秒交叉淡入淡出；② 定格的那几张（花苞 / 盛放 / 睁眼）缓缓推近 4%、微微上浮，不再像幻灯片。
  //   只改内存里的 M.turn，画法不变；配对改成「同一件里找最近的那张」，插进来的重叠件不会把别的件配错。
  (function smoothTurn(T) {
    if (!T || !T.s || T._smooth) return; T._smooth = 1;
    const BODY = new Set([11, 14, 2, 7, 13, 3, 12]), PUP = { 0: 1, 4: 5 }, HOLD = new Set([7, 13, 3]), Wn = 3, N = T.s.length;
    const S0 = T.s.map(a => a.map(r => r.slice())), add = T.s.map(() => []), al = r => (r.length === 6 ? 5 : 6);
    const smf = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const bodyAt = k => { const j = S0[k].findIndex(r => BODY.has(r[0])); return j < 0 ? null : j; };
    // ① 身子换件
    for (let k = 1; k < N; k++) { const ja = bodyAt(k - 1), jb = bodyAt(k); if (ja == null || jb == null) continue;
      const P = S0[k - 1][ja], Q = S0[k][jb]; if (P[0] === Q[0]) continue;
      for (let i = Math.max(0, k - Wn); i < Math.min(N, k + Wn); i++) { const f = smf((i - (k - Wn) + .5) / (2 * Wn)), jj = bodyAt(i); if (jj == null) continue;
        const cur = T.s[i][jj], g = Math.max(.75, Math.min(1.4, Math.sqrt(Q[3] / P[3]))), wp = 1 + (g - 1) * f, wq = 1 / g + (1 - 1 / g) * f;   // 大小差得多的（花苞→盛放→睁眼）旧的跟着长、新的从小一点长到位，不跳个
        if (i < k) { cur[6] *= (1 - f); cur[3] *= wp; add[i].push({ at: jj + 1, r: Object.assign(Q.slice(), { 6: Q[6] * f, 3: Q[3] * wq }) }); }
        else { cur[6] *= f; cur[3] *= wq; add[i].push({ at: jj, r: Object.assign(P.slice(), { 6: P[6] * (1 - f), 3: P[3] * wp }) }); } } }
    // ② 血仆化灰（同一个位置 a → a_ash、b → b_ash）
    for (let k = 1; k < N; k++) { const A = S0[k - 1], B = S0[k];
      for (let j = 0; j < Math.min(A.length, B.length); j++) { if (PUP[A[j][0]] !== B[j][0]) continue; const P = A[j], Q = B[j];
        for (let i = Math.max(0, k - Wn); i < Math.min(N, k + Wn); i++) { const f = smf((i - (k - Wn) + .5) / (2 * Wn)), cur = T.s[i][j]; if (!cur) continue;
          if (i < k && cur[0] === P[0]) { cur[6] *= (1 - f); add[i].push({ at: j + 1, r: Object.assign(Q.slice(), { 6: Q[6] * f }) }); }
          else if (i >= k && cur[0] === Q[0]) { cur[6] *= f; add[i].push({ at: j, r: Object.assign(P.slice(), { 6: P[6] * (1 - f) }) }); } } } }
    // ③ 定格的花苞 / 盛放 / 睁眼：整段推近 4%、上浮 6 像素（按这一件出现的头尾算，交叉淡入那几帧也跟着动）
    const span = {}; S0.forEach((a, k) => a.forEach(r => { if (HOLD.has(r[0])) { const o = span[r[0]] = span[r[0]] || [k, k]; o[1] = k; } }));
    const grow = (r, k) => { const sp = span[r[0]]; if (!sp) return; const u = Math.max(0, Math.min(1, (k - sp[0] + Wn) / (sp[1] - sp[0] + 2 * Wn))); r[3] *= 1 + .04 * u; r[2] -= 6 * u; };
    T.s.forEach((a, k) => { const ins = add[k].sort((x, y) => y.at - x.at); for (const o of ins) a.splice(o.at, 0, o.r); a.forEach(r => { if (!(r.length === 6) && HOLD.has(r[0])) grow(r, k); }); });
  })(M.turn);
  function drawTL(T, t, alpha = 1) {
    const q = Math.max(0, t) * T.rate, i = Math.floor(q), f = q - i, N = T.s.length;
    if (i >= N - 1) { for (const r of T.s[N - 1]) piece(T, r, r[isLine(r) ? 5 : 6] * alpha); return; }
    const A = T.s[i], B = T.s[i + 1], tb = B.map((r, j) => 'b' + j), mA = new Map(), used = new Set(), ta = A.map((r, j) => 'a' + j);
    { const free = A.map((r, j) => j); B.forEach((r, j) => { let best = -1, bd = 1e9; for (const ja of free) { const p = A[ja]; if (p[0] !== r[0] || p.length !== r.length || !near(p, r)) continue; const d = Math.hypot(p[1] - r[1], p[2] - r[2]); if (d < bd) { bd = d; best = ja; } }
      if (best >= 0) { free.splice(free.indexOf(best), 1); mA.set(tb[j], A[best]); ta[best] = tb[j]; } }); }
    const ops = r => r[isLine(r) ? 5 : 6];
    // 先画只在前一个采样里有的（正在淡出）
    const gone = []; B.forEach((r, j) => { if (mA.has(tb[j])) used.add(tb[j]); });
    A.forEach((r, j) => { if (!used.has(ta[j])) gone.push(r); });
    for (const r of gone) piece(T, r, ops(r) * (1 - f * f) * alpha);
    B.forEach((r, j) => { const p = used.has(tb[j]) ? mA.get(tb[j]) : null;
      if (p) { const o = r.map((v, n) => (n === 0 ? v : lerp(p[n], v, f))); if (!isLine(r)) { o[4] = r[4]; o[5] = r[5]; } piece(T, o, o[isLine(o) ? 5 : 6] * alpha); }
      else piece(T, r, ops(r) * sm(f) * alpha); }); }

  // 一转二：r421 的 become()（换形态那一手）外面包一层，过场放完这一手才算完——这期间战斗停着
  // R557（Codex 12-02）：一转二换成逐帧真动画——24fps、162 帧、6.75 秒，三层 fx（全屏天色/倒伏花海/花瓣风暴/血纹/冲击波）、body（她和六个血仆）、front（近景掠瓣）。
  //   终帧本体和花冢待机图逐像素对齐（Codex 按 0.618 配准，游戏里是 0.9×0.68=0.612，以脚点为中心缩 0.99 对上）。
  //   这一转一开打就在后台下（一共 400 多张，裁过边的 webp）；到换形态时没下完，就退回原来的拼图版过场。
  const R557 = { meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618 };
  try { fetch('r557/meta.json?v=1').then(r => r.json()).then(j => { R557.meta = j; }).catch(() => {}); } catch (e) {}
  function r557load() { const m = R557.meta; if (!m || R557.started) return; R557.started = true;
    let i = 0; const L = ['fx', 'body', 'front'], next = () => { for (let k = 0; k < 18 && i < m.n * 3; k++, i++) { const l = L[i % 3], f = Math.floor(i / 3); if (!m.rects[l][f]) continue; const im = new Image(); im.decoding = 'async'; im.src = 'r557/' + l + '/' + String(f + 1).padStart(3, '0') + '.webp?v=1'; R557.im[l][f] = im; } if (i < m.n * 3) setTimeout(next, 120); }; next(); }
  const r557ready = () => { const m = R557.meta; if (!m || !R557.started) return false; for (const l of ['fx', 'body', 'front']) for (let f = 0; f < m.n; f++) if (m.rects[l][f] && !ok(R557.im[l][f])) return false; return true; };
  function r557draw(t) { const m = R557.meta, f = Math.max(0, Math.min(m.n - 1, Math.floor(t * m.fps))); ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(R557.K, R557.K); ctx.translate(-FOOT[0], -FOOT[1]);
    for (const l of ['fx', 'body', 'front']) { const r = m.rects[l][f], im = R557.im[l][f]; if (r && ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } ctx.restore(); }
  // R559 降临：通用的逐帧序列（和 R557 同一套：三层裁边 webp，按脚点缩 K 画）
  const R559 = { dir: 'r559/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618 };
  try { fetch('r559/meta.json?v=1').then(r => r.json()).then(j => { R559.meta = j; }).catch(() => {}); } catch (e) {}
  function seqLoad(Q) { const m = Q.meta; if (!m || Q.started) return; Q.started = true;
    let i = 0; const L = ['fx', 'body', 'front'], next = () => { for (let k = 0; k < 18 && i < m.n * 3; k++, i++) { const l = L[i % 3], f = Math.floor(i / 3); if (!m.rects[l][f]) continue; const im = new Image(); im.decoding = 'async'; im.src = Q.dir + l + '/' + String(f + 1).padStart(3, '0') + '.webp?v=1'; Q.im[l][f] = im; } if (i < m.n * 3) setTimeout(next, 120); }; next(); }
  const seqReady = Q => { const m = Q.meta; if (!m || !Q.started) return false; for (const l of ['fx', 'body', 'front']) for (let f = 0; f < m.n; f++) if (m.rects[l][f] && !ok(Q.im[l][f])) return false; return true; };
  function seqDraw(Q, t) { const m = Q.meta, f = Math.max(0, Math.min(m.n - 1, Math.floor(t * m.fps))); ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(Q.K, Q.K); ctx.translate(-FOOT[0], -FOOT[1]);
    for (const l of ['fx', 'body', 'front']) { const r = m.rects[l][f], im = Q.im[l][f]; if (r && ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } ctx.restore(); }
  // 进第三阶段时放：等最多 wait 秒没下完就不放（直接换形态）；放的这 7 秒战斗停着，她的本体整个换成序列
  async function playP3Turn(e, b, wait = 2, onT) { try { seqLoad(R559); } catch (er) {} await until(() => seqReady(R559), wait); if (!seqReady(R559)) return false;
    const dur = R559.meta.n / R559.meta.fps; TURN = { e, t0: nowR(), seq: R559 }; const hide0 = b && b._cineHide; if (b) b._cineHide = 1; bgDim(TURN.t0, dur + .3, .2);
    try { if (onT) onT(TURN.t0); await until(() => nowR() - TURN.t0 >= dur, 10); return true; }
    finally { TURN = null; if (b) b._cineHide = hide0; e.x = FOOT[0]; e.y = FOOT[1]; } }
  const TURN_DUR0 = wallOf(M.turn.dur);
  let TURN_DUR = TURN_DUR0;
  function bgDim(t0, dur, peak = .3) {   // 只压背景（fx 第 0 层画在背景之上、人物之下），缓进缓出
    return addFx({ life: dur + .2, layer: 0, draw() { const t = nowR() - t0, a = peak * sm(t / .6) * (1 - sm((t - dur + .8) / .8)); if (a <= .004) return; ctx.save(); ctx.fillStyle = `rgba(16,2,8,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }); }
  async function playTurn(e, b, demo, inner) {
    loadAll(); await until(() => tlReady(M.turn), 3);
    r557load(); await until(() => r557ready(), 1.5); const fb = r557ready(); TURN_DUR = fb ? R557.meta.n / R557.meta.fps : TURN_DUR0;
    TURN = { e, t0: nowR(), demo, fb }; if (demo) { try { R473.vo('jiangheng_turn'); } catch (er) {} } const hide0 = b && b._cineHide; if (b) b._cineHide = 1; bgDim(TURN.t0, TURN_DUR + .3);
    try { const r = inner ? await muted(inner) : true; await until(() => nowR() - TURN.t0 >= TURN_DUR + .25, 12); return r; }
    finally { TURN = null; if (b) b._cineHide = hide0; e.x = FOOT[0]; e.y = FOOT[1]; e.h = BODYH[formOf(e)]; e._ps = null; } }   // 过场的最后一件就是花冢定稿：接上平时那张，不再交叉淡入

  // r421 的出手：换形态那一手放过场；形态二满足回血条件先放吸梦；每一手收尾等特效放完
  if (AI.tw_bianhua) AI.tw_bianhua = (o => async function (e, b) {
    if (!ON() || !isBoss(e) || !poseReady(formOf(e))) return o.apply(this, arguments);
    if (e._turnNow && !e._ph2) { const args = arguments, me = this; return playTurn(e, b, false, () => o.apply(me, args)); }
    try { if (owns(e) && !e._turnNow && !e._burnt) { const fl = H.addsAlive(b, e), cap = Math.round(e.maxhp * .5);   // 和 r421 回血的条件一样
        if (fl.length && e.hp < cap) { await fxIdle(); await ensureFx('ximeng'); const X = move(e, 'ximeng'); snd('jh_ximeng_cast'); snd('jh_ximeng_hit', X.hitT); await wait(X.healT); } } } catch (er) {}   // 第 18 帧回血：r421 的「吸梦 +xx」这时才跳
    const r = await o.apply(this, arguments);
    if (isBoss(e)) { e.h = BODYH[formOf(e)]; await fxIdle(); }
    return r; })(AI.tw_bianhua);

  // 倒下：消散放完（3.85 秒清场）再收场、说最后那句（r473）；r474_pose 那边的「等消散」对她来说已经等过了
  if (typeof applyDamage === 'function') applyDamage = (o => function (t) { if (!body(t) || !t.alive) return o.apply(this, arguments); MUTE++; try { return o.apply(this, arguments); } finally { MUTE--; } })(applyDamage);
  if (typeof endBattle === 'function') endBattle = (orig => async function (win) {
    try { const b = typeof battle !== 'undefined' && battle; const e = win && b && (b.enemies || []).find(u => isBoss(u) && body(u));
      if (e) { await until(() => e._hz && e._hz.diss, 1.5); const D = e._hz && e._hz.diss; if (D) await until(() => nowR() - D.t0 >= 3.85, 5); } } catch (er) {}
    return orig.apply(this, arguments); })(endBattle);
  function dissStart(u) { const j = HZ(u); if (j.diss) return j.diss; const cur = u._ps && u._ps.cur ? u._ps.cur.key : baseKey(u, 'normal');
    j.diss = { t0: nowR(), from: cur };
    try { const s = PO.ST(u); s.act = null; s.diss = { r0: j.diss.t0 + 3.85 - PO.DUR - .5 }; } catch (e) {}   // r474_pose 的 left(b) 按这个算：她这边自己等，那边不再多等
    return j.diss; }

  // ---------- 画本体 ----------
  // 绕身的花瓣：花中人几片慢慢绕；花冢从冠缘慢慢飘落几片（慢、不闪）
  const AUR = []; { let sd = 9; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) AUR.push({ a0: r() * 6.283, r: .75 + r() * .45, h: r(), sz: 3 + r() * 2.4, rot: r() * 6.28, vr: (r() - .5) * 2.4, col: r(), sp: .8 + r() * .4, x: r(), d: r() }); }
  const PCOL = ['#e8283e', '#c81428', '#ff5a6e'];
  function petal(x, y, s, rot, col, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a; ctx.fillStyle = PCOL[Math.floor(col * 2.99)];
    ctx.beginPath(); ctx.moveTo(0, -s * 1.6); ctx.quadraticCurveTo(s * .42, -s * .2, 0, s * 1.2); ctx.quadraticCurveTo(-s * .42, -s * .2, 0, -s * 1.6); ctx.fill(); ctx.restore(); }
  function aura(front, now, f) {
    if (f === 'f1') { const Hh = BODYH.f1; for (let i = 0; i < 8; i++) { const p = AUR[i], ang = p.a0 + now * .45 * p.sp, s = Math.sin(ang); if ((s > 0) !== front) continue;
        petal(Math.cos(ang) * 120 * p.r, -Hh * (.18 + .62 * p.h) + s * 26 + Math.sin(now * .9 + i) * 6, p.sz * (front ? 1.8 : 1.4), p.rot + now * p.vr, p.col, front ? .7 : .45); } return; }
    if (!front) return;
    for (let i = 0; i < 12; i++) { const p = AUR[i], per = 7 + p.d * 4, k = ((now / per) + p.d) % 1;   // 从冠缘往右下飘落、慢慢淡掉
      const x = -260 + p.x * 600 + k * 140 + Math.sin(now * .7 + i) * 18, y = -470 + p.h * 180 + k * 300;
      petal(x, y, p.sz * 1.5, p.rot + now * p.vr * .5, p.col, Math.sin(Math.PI * k) * .6); } }
  const GLOW = { normal: [[255, 108, 128], .4], smirk: [[255, 96, 110], .95], angry: [[255, 60, 80], .55] };
  function drawBody(u, now, st) {
    const f = formOf(u), j = HZ(u), [x, y] = [u.x + (u.ox || 0), u.y + (u.oy || 0)], [glow, p0] = GLOW[st] || GLOW.normal;
    let power = st === 'smirk' ? p0 * (.75 + .25 * Math.sin(now * 3)) : p0; if (f === 'f2') power *= .55;
    if (f === 'f1') { PO.draw(u, now, src, x, y, { glow, power, float: 3, back: () => aura(false, now, f), front: () => aura(true, now, f) }); return; }
    if (u._p3 && r560ok()) { drawP3(u); return; }   // R560 到了：第三阶段整个按拆层画
    P3NOW = !!u._p3; const p3art = P3NOW && p3Ready(); if (P3NOW && !p3art) p3load();
    // 花冢：根盘落地，不浮；整株以脚点为轴极轻地「呼吸」（纵向 ±0.6%）；挨打不往后仰，只微微一晃 + 一圈淡白边
    const hk = nowR() - j.sway, sway = hk >= 0 && hk < .6 ? Math.sin(Math.PI * hk / .6) : 0, br = Math.sin(now * 1.1) * .006;
    if (u._p3) { const pr = .75 + .25 * Math.sin(nowR() * 5.2), g = ctx.createRadialGradient(x, y - 190, 20, x, y - 190, 330); g.addColorStop(0, `rgba(255,20,45,${.42 * pr})`); g.addColorStop(.55, `rgba(150,0,25,${.22 * pr})`); g.addColorStop(1, 'rgba(80,0,10,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 340, y - 520, 680, 600); ctx.restore(); }   // R556 残花·噬心：身后翻涌的血光
    ctx.save(); if (u._p3 && !p3art) ctx.filter = 'saturate(1.55) brightness(.8) contrast(1.22) hue-rotate(-8deg)';   // 残忍形态图还没到时的临时调色   // R556：暗血色调（正式残忍形态美术之后换）
    ctx.translate(x, y); ctx.rotate(-.01 * sway); ctx.scale(ZS, ZS * (1 + br));
    if (u._weak && p3art) ctx.filter = 'saturate(.45) brightness(.72) contrast(1.05)';   // R556 枯萎·虚弱（R560 正式虚弱形态到之前先压色）
    try { PO.draw(u, now, src, 0, 0, { glow: sway > .05 ? [255, 236, 230] : glow, power: sway > .05 ? Math.max(power, .5 * sway) : power, float: 0, front: () => aura(true, now, f) }); if (P3NOW && p9Ready() && (u._p3k || DEV)) husks(u, now); } finally { P3NOW = false; }
    ctx.restore(); }
  // ================= R560（Codex 12-02）噬枝枯萎：第三阶段整套拆层 =================
  //   树（idle_loop / cast / charge_loop）+ 六个人各自（sway 活人晃 / wither 36 帧被吸干 / husk 干尸晃 / 出招时 cast_live、cast_husk）+ 六条血流 fx
  //   + 虚弱（enter 24 帧 → idle_loop）+ 死亡（defeat / defeat_weak 48 帧）+ 噬心落在人身上的 kill 30 帧。全是 R559 的 1280×720 坐标，脚点 (335,615)，按 K 缩。
  const R560 = { meta: null, im: {}, started: false, ok: false, K: .612 / .618 };
  try { fetch('r560/meta.json?v=1').then(r => r.json()).then(j => { R560.meta = j; }).catch(() => {}); } catch (e) {}
  const q6 = n => R560.meta && R560.meta.sequences[n];
  const empty6 = r => !r || (r[2] <= 1 && r[3] <= 1);
  function im6(n, i) { const k = n + '|' + i; let im = R560.im[k]; if (!im) { im = R560.im[k] = new Image(); im.decoding = 'async'; im.src = 'r560/' + q6(n).webp_pattern.replace('%04d', String(i + 1).padStart(4, '0')) + '?v=1'; } return im; }
  function r560load() { const m = R560.meta; if (!m || R560.started) return; R560.started = true; const L = [];
    for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty6(v.rects_xywh_px[i])) L.push([k, i]);
    let j = 0; const next = () => { for (let c = 0; c < 24 && j < L.length; c++, j++) im6(L[j][0], L[j][1]); if (j < L.length) setTimeout(next, 90); }; next(); }
  function r560ok() { if (R560.ok) return true; const m = R560.meta; if (!m || !R560.started) return false;
    for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty6(v.rects_xywh_px[i]) && !ok(im6(k, i))) return false; return (R560.ok = true); }
  function blit6(n, i) { const v = q6(n); if (!v) return; i = Math.max(0, Math.min(v.frame_count - 1, i | 0)); const r = v.rects_xywh_px[i]; if (empty6(r)) return; const im = im6(n, i); if (ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); }
  const k6 = (fn) => { ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(R560.K, R560.K); ctx.translate(-FOOT[0], -FOOT[1]); try { fn(); } finally { ctx.restore(); } };
  let CAST6 = -99, WEAK6 = -99;
  function drawP3(u) { const t = nowR(), lp = Math.floor(t * 24) % 16; k6(() => {
    if (u._weak) { const w = t - WEAK6; if (w < 1) blit6('weak/enter', w * 24); else blit6('weak/idle_loop', lp); return; }
    const ct = t - CAST6, cast = ct >= 0 && ct < .5, ci = ct * 24, n = u._p3k || 0;
    if (cast) blit6('tree/cast', ci); else if (u._charge) blit6('tree/charge_loop', lp); else blit6('tree/idle_loop', lp);
    for (let k = 0; k < 6; k++) { const id = k + 1;
      if (DEV && DEV.k === k) { const wi = (t - DEV.t0) * 24; if (wi < 36) { blit6('captive/' + id + '/wither', wi); continue; } }
      const dead = k < n; if (cast) blit6('captive/' + id + '/cast_' + (dead ? 'husk' : 'live'), ci); else blit6('captive/' + id + '/' + (dead ? 'husk' : 'sway'), lp); }
    if (DEV) { const di = (t - DEV.t0) * 24 - 8; if (di >= 0 && di < 24) blit6('fx/drain_' + (DEV.k + 1), di); } }); }
  function drawP3Defeat(u, t) { k6(() => blit6(u._weak ? 'defeat_weak' : 'defeat', t * 24)); }
  // 噬心落在人身上：以目标脚点为原点（画布 400×500，脚点 200,460）；心飞出那几帧整体转到朝绛蘅心核
  function kill6(P) { if (!r560ok() || !P) return false; const t0 = nowR(), v = q6('kill'), C = [FOOT[0] + (430 - FOOT[0]) * R560.K, FOOT[1] + (448 - FOOT[1]) * R560.K];
    const tx = P.x, ty = P.y, ch = [tx, ty - 460 + 279], a0 = Math.atan2(-.6674, -.7447), a1 = Math.atan2(C[1] - ch[1], C[0] - ch[0]);
    addFx({ life: v.frame_count / 24 + .1, layer: 2, draw() { const i = Math.floor((nowR() - t0) * 24); if (i >= v.frame_count) return; const r = v.rects_xywh_px[i]; if (empty6(r)) return; const im = im6('kill', i); if (!ok(im)) return;
      ctx.save(); if (i >= 12) { ctx.translate(ch[0], ch[1]); ctx.rotate(a1 - a0); ctx.translate(-ch[0], -ch[1]); } ctx.drawImage(im, tx - 200 + r[0], ty - 460 + r[1], r[2], r[3]); ctx.restore(); } }); return true; }

  // ================= R561（Codex 12-02）噬心·血柱：作者 22:58「大招特效不明显，可以有红色光柱……显得很厉害」 =================
  //   四拍：蓄（心核血光冲天）→ 裂（天顶裂口、目标脚下法阵）→ 落（第 22 帧血柱砸下＝命中）→ 夺（心从柱里被扯出，32–40 帧飞回树的心核）→ 散。
  //   三层：screen（整屏压暗，垫在人物下面）/ core（树这边，R559 坐标、按 K 缩）/ pillar（目标脚点为原点，640×1000，脚点 320,940）；另有 lock 16 帧预告法阵。
  const R561 = { meta: null, im: {}, started: false, ok: false };
  try { fetch('r561/meta.json?v=1').then(r => r.json()).then(j => { R561.meta = j; }).catch(() => {}); } catch (e) {}
  const q61 = n => R561.meta && R561.meta.sequences[n];
  function im61(n, i) { const k = n + '|' + i; let im = R561.im[k]; if (!im) { im = R561.im[k] = new Image(); im.decoding = 'async'; im.src = 'r561/' + q61(n).webp_pattern.replace('%04d', String(i + 1).padStart(4, '0')) + '?v=1'; } return im; }
  function r561load() { const m = R561.meta; if (!m || R561.started) return; R561.started = true; for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty6(v.rects_xywh_px[i])) im61(k, i); }
  function r561ok() { if (R561.ok) return true; const m = R561.meta; if (!m || !R561.started) return false; for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty6(v.rects_xywh_px[i]) && !ok(im61(k, i))) return false; return (R561.ok = true); }
  const CORE61 = () => [FOOT[0] + (430 - FOOT[0]) * R560.K, FOOT[1] + (448 - FOOT[1]) * R560.K];
  const PC = document.createElement('canvas');
  function pillar61(i, fx, fy) { const v = q61('pillar'), r = v.rects_xywh_px[i]; if (empty6(r)) return; const im = im61('pillar', i); if (!ok(im)) return; const ox = fx - 320, oy = fy - 940;
    const H = R561.meta.heart_flight, hf = H.frames.find(o => o.frame === i + 1);
    if (!hf) { ctx.drawImage(im, ox + r[0], oy + r[1], r[2], r[3]); return; }
    // 32–40 帧：心和血线从柱图里抠出来，柱照画；心沿弧线飞向树的心核（参考方向朝左，转到真实方向）
    if (PC.width !== r[2] || PC.height !== r[3]) { PC.width = r[2]; PC.height = r[3]; } const g = PC.getContext('2d'); g.clearRect(0, 0, r[2], r[3]); g.drawImage(im, 0, 0);
    const hr = hf.rect_xywh_px, tr = hf.tether && hf.tether.rect_xywh_px; g.clearRect(hr[0] - r[0], hr[1] - r[1], hr[2], hr[3]); if (tr) g.clearRect(tr[0] - r[0], tr[1] - r[1], tr[2], tr[3]);
    ctx.drawImage(PC, ox + r[0], oy + r[1]);
    const S0 = [ox + H.flight_from_px[0], oy + H.flight_from_px[1]], T = CORE61(), D = [T[0] - S0[0], T[1] - S0[1]], L = Math.hypot(D[0], D[1]) || 1, N = [-D[1] / L, D[0] / L], k = Math.sqrt(L / 115);
    const P = i + 1 >= 40 ? T : [S0[0] + hf.u * D[0] + N[0] * hf.arc_height_px * k, S0[1] + hf.u * D[1] + N[1] * hf.arc_height_px * k];
    const w = Math.min(1, Math.max(0, (i + 1 - 32) / 2)), ang = (Math.atan2(D[1], D[0]) - Math.PI) * w, c = hf.center_px;
    if (tr) { const tt = hf.tether, A0 = [tt.source_attach_px[0] - c[0], tt.source_attach_px[1] - c[1]], ca = Math.cos(ang), sa = Math.sin(ang), A = [P[0] + A0[0] * ca - A0[1] * sa, P[1] + A0[0] * sa + A0[1] * ca];
      const Tip = [A[0] + tt.reach * (T[0] - A[0]), A[1] + tt.reach * (T[1] - A[1])], len = Math.hypot(Tip[0] - A[0], Tip[1] - A[1]);
      if (len > 1) { ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(Tip[1] - A[1], Tip[0] - A[0]) - Math.PI); ctx.drawImage(im, tr[0] - r[0], tr[1] - r[1], tr[2], tr[3], 0, -tr[3] / 2, len, tr[3]); ctx.restore(); } }
    ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(ang); ctx.drawImage(im, hr[0] - r[0], hr[1] - r[1], hr[2], hr[3], hr[0] - c[0], hr[1] - c[1], hr[2], hr[3]); ctx.restore(); }
  // 放一次噬心血柱：返回命中时刻、心到心核时刻、总时长（秒，从现在算）
  function blood61(Pt) { if (!r561ok() || !Pt) return null; const t0 = nowR(), n = R561.meta.main_frame_count, fx = Pt.x, fy = Pt.y, fi = () => Math.floor((nowR() - t0) * 24);
    addFx({ life: n / 24 + .1, layer: 0, draw() { const i = fi(); if (i >= n) return; const v = q61('screen'), r = v.rects_xywh_px[i]; if (empty6(r)) return; const im = im61('screen', i); if (ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } });
    addFx({ life: n / 24 + .1, layer: 2, draw() { const i = fi(); if (i >= n) return; const v = q61('core'), r = v.rects_xywh_px[i]; if (!empty6(r)) { const im = im61('core', i); if (ok(im)) k6(() => ctx.drawImage(im, r[0], r[1], r[2], r[3])); } pillar61(i, fx, fy); } });
    CAST6 = nowR(); const E = R561.meta.events; return { hitT: (E.hit - 1) / 24, heartT: (E.heart_fly_end - 1) / 24, dur: n / 24 }; }
  // 噬心·锁定：目标脚下慢转的预告法阵，直到 stop() 或 12 秒
  function lock61(Pt) { if (!r561ok() || !Pt) return () => {}; let on = true; const t0 = nowR();
    addFx({ life: 12, layer: 0, draw() { if (!on || !Pt.alive) return; const i = Math.floor((nowR() - t0) * 24) % 16, v = q61('lock'), r = v.rects_xywh_px[i]; if (empty6(r)) return; const im = im61('lock', i); if (ok(im)) ctx.drawImage(im, Pt.x - 320 + r[0], Pt.y - 940 + r[1], r[2], r[3]); } });
    return () => { on = false; }; }

  // R556 噬枝（R560 拆层美术到之前的顶替）：被吞掉的人那一块按原图重画一遍，压成灰褐干尸色；正在吞的那个从活人色慢慢褪成干尸色、一抽一抽地抖
  //   六人在 R559 整屏画布里的位置（左上、右上、左中、右中、左下、右下），心核 (430,448)
  //   每个人一张遮罩（按 idle 图里浅色衣袍 + 肤色抠的，r559/pose/cap1..6.webp），框是 R559 整屏坐标
  const CAPB = [[258, 258, 62, 116], [456, 276, 53, 107], [313, 323, 66, 117], [424, 353, 59, 84], [274, 371, 70, 173], [463, 388, 59, 156]];
  const CAPM = CAPB.map((_, k) => { const im = new Image(); im.src = P9D + 'pose/cap' + (k + 1) + '.webp' + P9V; return im; }), CAPC = CAPB.map(() => document.createElement('canvas'));
  let DEV = null;   // { k, t0 }：正在被吞的那个
  function husks(u, now) { const S0 = src(u._ps && u._ps.cur && u._ps.cur.key || 'h|f2/idle'); if (!S0 || !ok(S0.im)) return; const n = u._p3k || 0, r = S0.fr;
    for (let k = 0; k < 6; k++) { let a = k < n ? 1 : 0, jit = 0; if (DEV && DEV.k === k) { const t = nowR() - DEV.t0; a = Math.min(1, Math.max(0, (t - .3) / 1.0)); jit = t < 1.3 ? Math.sin(t * 55) * (1 - t / 1.3) * 4 : 0; }
      if (a <= .01 || !ok(CAPM[k])) continue; const [bx, by, bw, bh] = CAPB[k], c = CAPC[k]; if (c.width !== bw) { c.width = bw; c.height = bh; } const g = c.getContext('2d');
      // 当前帧里这个人那一块（idle 图在 ROI 里的偏移：bx-80, by-70），压成灰褐干尸色，再按遮罩抠出来
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, bw, bh); g.filter = 'grayscale(.9) sepia(.7) brightness(.5) contrast(1.4)'; g.drawImage(S0.im, r[1] + bx - 80, r[2] + by - 70, bw, bh, 0, 0, bw, bh); g.filter = 'none';
      g.globalCompositeOperation = 'destination-in'; g.drawImage(CAPM[k], 0, 0); g.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(c, (bx - FOOT[0]) * P9SC + jit, (by - FOOT[1]) * P9SC, bw * P9SC, bh * P9SC); ctx.restore(); } }
  // 吞一个：1.6 秒——那人一抽一抽地挣、血丝顺枝回流到心核、血囊一跳
  async function devour(e, k) { if (r560ok()) { DEV = { k, t0: nowR() }; S.shake = 8; try { playSnd('sfx_hit_heavy', .8); } catch (er) {} try { window.R556 && R556.scream && R556.scream(k); } catch (er) {}   // R560：wither 第 8 帧惨叫、第 20 帧血流到心核、第 36 帧成干尸
      await wait(8 / 24); S.shake = 12; S.flash = .2; S.flashColor = '#4a0008'; await wait(12 / 24); S.shake = 10; try { playSnd('sfx_heal', .7); } catch (er) {} await wait(16 / 24 + .1); DEV = null; return; }
    DEV = { k, t0: nowR() }; const [bx, by, bw, bh] = CAPB[k], K = .612 / .618, P = p => [FOOT[0] + (p[0] - FOOT[0]) * K, FOOT[1] + (p[1] - FOOT[1]) * K];
    const A = P([bx + bw / 2, by + bh * .35]), C = P([430, 448]); S.shake = 10; S.flash = .25; S.flashColor = '#4a0008';
    try { playSnd('sfx_hit_heavy', .8); } catch (er) {}
    const t0 = nowR(); addFx({ life: 1.7, layer: 2, draw() { const t = nowR() - t0; if (t < .25 || t > 1.5) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const q = ((t - .25) * 1.3 + i / 14) % 1, x = A[0] + (C[0] - A[0]) * q + Math.sin(q * 9 + i) * 6, y = A[1] + (C[1] - A[1]) * q - Math.sin(q * 3.14) * 18;
        ctx.fillStyle = `rgba(255,${30 + i * 4},40,${.75 * Math.sin(q * 3.14)})`; ctx.beginPath(); ctx.arc(x, y, 3.2 + 2 * Math.sin(q * 3.14), 0, 6.283); ctx.fill(); } ctx.restore(); } });
    await wait(1.2); S.shake = 14; try { playSnd('sfx_heal', .7); } catch (er) {}
    try { particleBurst(C[0], C[1], 26, ['#ff2a3a', '#8a0012', '#ffb0b0'], 220, .7, 5); } catch (er) {} await wait(.5); DEV = null; }

  // 接进引擎的 drawUnit：影子 / 血条 / 名字照旧（引擎画），本体换成这里的图；过场、消散时整个换成时间轴
  const MYKEY = 'jh486_body'; let CUR = null;
  drawUnit = (orig => function (u) {
    if (!body(u)) return orig.apply(this, arguments);
    if (u.x !== FOOT[0] || u.y !== FOOT[1]) { u.x = FOOT[0]; u.y = FOOT[1]; }   // 按定稿说明的脚点摆（r421 换形态会挪她）
    const now = clkP(), st = state(u), j = HZ(u);
    if (TURN && TURN.e === u) { try { if (TURN.seq) { seqDraw(TURN.seq, nowR() - TURN.t0); return; } if (TURN.fb) { r557draw(nowR() - TURN.t0); return; } const tl = tlOf(nowR() - TURN.t0); zAt(turnZ(tl), () => drawTL(M.turn, tl)); } catch (e) {} return; }
    if (st === 'defeat' || j.diss) { const D = dissStart(u), t = nowR() - D.t0; if (t > 4) return;
      if (u._p3 && r560ok()) { if (t < 2.05) drawP3Defeat(u, t); return; }   // R560 残忍形态的死亡：血囊爆开、干尸坠地、主干断裂化灰（48 帧）
      try { zAt(ZS, () => drawTL(M.diss, t)); if (t < .4) { const C = src(D.from); if (C && ok(C.im) && !/idle$/.test(D.from)) { ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(ZS, ZS); ctx.translate(-FOOT[0], -FOOT[1]); ctx.globalAlpha *= 1 - sm(t / .4); const fr = C.fr; ctx.drawImage(C.im, u.x + fr[5] * C.sc, u.y + fr[6] * C.sc, fr[3] * C.sc, fr[4] * C.sc); ctx.restore(); } } } catch (e) {}
      return; }
    if (u.hurt > .85 && now - j.lastHurt > .35) { j.lastHurt = now; if (formOf(u) === 'f1') PO.hit(u, now); else j.sway = nowR(); }
    const f = formOf(u); if (j.form && j.form !== f) { u._ps = null; } j.form = f;
    PO.pick(u, now, baseKey(u, st));
    const k0 = u.key, vk0 = u._vk, hu = u.hurt, h0 = u.h, br0 = u._break;
    u.key = MYKEY; u._vk = undefined; u.hurt = 0; u.h = BODYH.f1; if (br0 > 0) u._break = 0; CUR = { u, now, st, done: false };   // hurt = 0：引擎挨打时的 brightness(2.2) 闪白、左右抖都不要
    try { orig.apply(this, arguments); }
    finally { const c = CUR; CUR = null; u.key = k0; u._vk = vk0; u.hurt = hu; u.h = h0; u._break = br0; if (!c || !c.done) { try { drawBody(u, now, st); } catch (e) {} } } })(drawUnit);
  drawSprite = (orig => function (key) { if (key === MYKEY) { if (CUR && !CUR.done) { CUR.done = true; try { drawBody(CUR.u, CUR.now, CUR.st); } catch (e) {} } return; } return orig.apply(this, arguments); })(drawSprite);

  // ---------- 开打：先下本体图；召唤位排在她根盘前面 ----------
  const SLOTS = [[600, 690], [790, 640], [470, 700], [880, 700]];
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) {
    const on = (() => { try { return ON() && cfg && cfg.tower === 1 && cfg.boss; } catch (e) { return false; } })();
    if (on) loadAll();
    const r = orig.apply(this, arguments);
    try { if (on && typeof battle !== 'undefined' && battle) for (const e of battle.enemies) if (isBoss(e) && e._yw) e._yw.sslots = SLOTS.map(s => s.slice()); } catch (e) {}
    return r; })(startBattle);
  if (typeof window.VS_BATTLE_READY === 'function') window.VS_BATTLE_READY = (o => function (b) { const r = o.apply(this, arguments); try { if (ON() && b && (b.enemies || []).some(isBoss)) return r && poseReady('f1'); } catch (e) {} return r; })(window.VS_BATTLE_READY);

  // ---------- 测试 / 录预览：不扣血，只放画面和音效 ----------
  const bossOf = b => b && (b.enemies || []).find(u => isBoss(u) && u.alive);
  async function demo(name, b = typeof battle !== 'undefined' && battle) {
    const e = bossOf(b); if (!e) return; const k = { 刀瓣: 'huaren', 花刃: 'huaren' }[name] || name; if (!M.fx[k]) return;
    await fxIdle(); await ensureFx(k); const X = move(e, k, k === 'huakai' ? { hold: BLOOM_HOLD, fade: BLOOM_FADE } : {});
    const sk = formOf(e) === 'f2' && k === 'huaren' ? 'daoban' : k; snd('jh_' + sk + '_cast'); snd('jh_' + sk + '_hit', X.hitT);
    await wait(X.end - nowR()); }
  async function pauseDuring(b, fn) { const s0 = b.state; if (s0 === 'run' || s0 === 'menu') { b.state = 'act'; b.menu = null; } try { return await fn(); } finally { if (b === battle && b.state === 'act') b.state = 'run'; } }
  async function fiveDemo() {
    const b = await openBoss(); if (!b) return; const e = bossOf(b); if (!e) return;
    await pauseDuring(b, async () => {
      if (!e._ph2) { const B = e._tw, f2 = TOWER.FORM && TOWER.FORM[B.f2]; e._ph2 = 1; e._charge = null; if (f2) e.key = f2.key; e.h = BODYH.f2; e.name = B.ep + ' · ' + B.name + '「' + B.f2name + '」 Lv' + e.lv; e._ps = null; await sleep(800); }
      for (const n of ['huaren', 'rumeng', 'huakai', 'ximeng', 'huazang']) { try { toast('绛蘅 · 形态二 · ' + M.fx[n].name, 1600); } catch (er) {} await demo(n, b); await sleep(700); } }); }
  async function openBoss() {
    try { const q = document.getElementById('dbgPanel'); if (q) q.hidden = true; } catch (e) {}
    if (!(typeof battle !== 'undefined' && battle)) TOWER.fightBoss(1);
    for (let i = 0; i < 150 && !(typeof battle !== 'undefined' && battle && battle.enemies && bossOf(battle) && poseReady('f1')); i++) await sleep(100);
    return typeof battle !== 'undefined' && battle; }
  // 看一转二：她还在形态一就压到半血、下一手立刻换形态（真走 r421 的 become）；已经是形态二就把过场单独再放一遍
  async function turnDemo() {
    const b = await openBoss(); if (!b) return; const e = bossOf(b); if (!e) return;
    if (e._ph2) return pauseDuring(b, () => playTurn(e, b, true, null));
    await sleep(600); e.hp = Math.round(e.maxhp * .5); e._turnNow = 1; e.gauge = 999;
    if (b.state === 'menu') { b.state = 'run'; b.menu = null; if (b.active) b.active.gauge = 0; } }

  // ---------- 测试面板 ----------
  let row = null;
  function mark() { if (row) for (const bt of row.querySelectorAll('button[data-v]')) bt.className = (bt.dataset.v === '1') === MINE ? 'on' : ''; }
  function set(on) { MINE = !!on; LSS(LSK, MINE ? '1' : '0'); if (MINE) loadAll(); mark(); try { toast('绛蘅战斗：' + (MINE ? '第四轮（花冢本体 · 血仆转场）' : '第三轮（R474）') + (JH.on() ? '' : '——总开关还在「旧（R460）」，先点上面的「新」'), 2400); } catch (e) {} }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r486]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 绛蘅第四轮（花中人三姿 / 花冢九姿 / 一转二过场 / 消散，记在本机）'; h.setAttribute('data-r486', '1');
      row = document.createElement('div'); row.className = 'row';
      for (const [v, t] of [['1', '绛蘅：第四轮花冢（新）'], ['0', '绛蘅：第三轮（R474）']]) { const bt = document.createElement('button'); bt.textContent = t; bt.dataset.v = v; bt.onclick = () => set(v === '1'); row.appendChild(bt); }
      const t1 = document.createElement('button'); t1.textContent = '绛蘅：看一转二过场'; t1.onclick = () => { turnDemo(); }; row.appendChild(t1);
      const t2 = document.createElement('button'); t2.textContent = '绛蘅：形态二五招挨个放'; t2.onclick = () => { fiveDemo(); }; row.appendChild(t2);
      p.appendChild(h); p.appendChild(row); mark(); };
    // 面板每次打开整个重画：一直盯着，我们这几行没了就补上（和 r474 一样）
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r486]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  // R556 第三阶段出招用：起残忍形态出招图 + 放整屏特效，返回命中时刻（hitT，秒）
  async function p3fx(e, k) { p3load(); CAST6 = nowR(); if (!M.fx[k]) return null; await fxIdle(); await ensureFx(k, 2); const X = move(e, k, { zs: 1 }); return X; }
  window.R486HZ = { blood61, lock61, r561ok, kill6, r560ok, weak: e => { WEAK6 = nowR(); }, devour, p3fx, p3Ready, p3load, playP3Turn, p9Ready, R559, on: ON, set, owns, body, demo, fiveDemo, turnDemo, playTurn, drawTL, M, TT, loadAll, poseReady, fxReady, ensureFx, state: () => ({ TURN, FXEND, MUTE }) };
})();
