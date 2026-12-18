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
  let generation = 0;
  R846Memory.onBattleEnd(() => {
    generation++; LOADED = false; SRCC.clear(); MASKS.clear();
    for (const part of [R560,R561]) {
      R846Memory.purge(part.im); part.started = part.ok = false;
    }
    R846Memory.purge(G576.im); R846Memory.purge(BUBIM);
    for (const table of [IM, P3IM, P9IM, R564.im]) R846Memory.purge(table);
    R564.started = R564.ok = false; R564.T = R564.B = R613O = null;
    for (const part of [R614, R615]) {
      part.stream.length = 0;
      for (const seq of Object.values(part.seg)) {
        seq.started = false; seq.im = {fx:[], body:[], front:[]};
      }
    }
    for (const seq of [R557,R559,R572,R573,R575,R577,R580,R610,R613,R616,R617]) {
      seq.started = false; seq.im = {fx:[], body:[], front:[]};
    }
  });
  function loadAll() {
    const run = generation;
    if (LOADED) return; LOADED = true;
    r564load();
    setTimeout(() => { if (run !== generation) return; try { const Q = R577.meta ? R577 : R575.meta ? R575 : R572; if (!R564_OFF && Q.meta) { seqLoad(Q); if (Q.gen) genLoad(Q); } else { r557load(); if (window.JHV && JHV.old) { seqLoad(R580); seqLoad(R616); setTimeout(() => { if (run !== generation) return; try { if (R617.meta) { seqLoad(R617); seqLoad(R613); } r614load(); } catch (er) {} }, 6000); } } } catch (e) {} }, 3000);   // gx_hzv 老版：R580 + R616 拼接也提前下   // R572 新一转二（12-03）；没有才退回 R557
    // 三阶段转场和吸收特效随 p3load 在二阶段准备。
    for (const f of ['f1', 'f2']) for (const n of POSES[f]) dec(pim(n));
    for (const T of [M.turn, M.diss]) for (const n of TLIMG(T)) dec(pim(n));
    // 后续各招沿用 ensureFx 在演出前载入，避免整场特效一起解码。
    fxLoad('rumeng');
  }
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
  const p3load = () => { ['idle', 'cast', 'charge', 'idle_loop'].forEach(n => { dec(p9im(n)); dec(p3im(n)); }); try { if (!R564_OFF) r614load(); seqLoad(NWP3() ? P3SEQ() : R559); if (OLDBUD()) { seqLoad(R617); seqLoad(R613); } } catch (e) {} try { r560load(); } catch (e) {} try { r561load(); } catch (e) {} for (const k of ['qianren', 'shixin']) if (M.fx[k]) fxLoad(k); };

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
  let ZS = .68, DX = 0;   // 作者 12-03 12:51：竖版花冢「好丑」，用回横版——再缩小一点（.68 → .58）、往后挪一点（左移 45）。变身放完 1.2 秒慢慢缩过去；进三阶段前 .8 秒慢慢回到 .68 接 R559
  const ZT = .58, DXT = -45; let ZTW = null; const zTo = (z, dx, dur) => { ZTW = { z0: ZS, dx0: DX, z, dx, t0: nowR(), dur }; }; const zTick = () => { if (!ZTW) return; const k = sm((nowR() - ZTW.t0) / ZTW.dur); ZS = ZTW.z0 + (ZTW.z - ZTW.z0) * k; DX = ZTW.dx0 + (ZTW.dx - ZTW.dx0) * k; if (k >= 1) ZTW = null; };
  //   // R556（作者 12-02 19:05：「尽量再弄小一点，还是全屏的，看起来太难受了」）.82 → .68
  const BODYH = { f1: 330, f2: Math.round(420 * ZS) };
  const zAt = (zs, fn) => { if (zs === 1) return fn(); ctx.save(); ctx.translate(FOOT[0] + DX, FOOT[1]); ctx.scale(zs, zs); ctx.translate(-FOOT[0], -FOOT[1]); try { return fn(); } finally { ctx.restore(); } };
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
    const F0 = FOOT[0], F1 = FOOT[1], x0 = F0 + DX + zs * (r[0] - F0), y0 = F1 + zs * (r[1] - F1), w = r[2] * zs, h = r[3] * zs;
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
  function move(e, k, o = {}) { if (formOf(e) === 'f2' && o.zs == null) o = Object.assign({}, o, { zs: ZS }); const P = playFx(k, o); poseMove(e, k, P);
    try { if (formOf(e) === 'f2' && !e._p3 && R564.ok) { const ck = CLIP64[o.clip || k]; if (ck) { const c = R564.meta.clips[ck], hs = (c.hit_frame || 14) / 24; e._c564 = { k: ck, w: nowR(), t0: nowR() + Math.max(0, P.hitT - hs) }; } } } catch (er) {} return P; }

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
    try { await fxIdle(); await ensureFx(k); const X = move(e, k, name === '血根汲' ? { clip: 'xuegenji' } : {}), a = [...arguments]; a[3] = 'fx_tw_none';
      snd('jh_' + k + '_cast'); snd('jh_' + k + '_hit', X.hitT);
      if (k === 'huazang') try { window.R566 && R566.wrapAll && R566.wrapAll(b, X.hitT); } catch (er) {}   // R568：花葬把我方每个人裹进花茧
      await wait(X.hitT - .75); return await o.apply(this, a); }
    finally { e._r486own = 0; MUTE--; NODIM--; } })(H.aoe);

  // 蓄力（花葬前一手）：老的紫球、震屏关掉，身上换起手蓄力图（state = smirk 自己会换）
  if (H.charge) H.charge = (o => async function (e) { if (!owns(e)) return o.apply(this, arguments); return muted(() => o.apply(this, arguments)); })(H.charge);

  // 花开：r421 先喊「花开」、半秒后召花魇——喊招名那一刻起手；花魇先藏着，特效末帧停住、慢慢淡掉时它们再显出来
  let BLOOM = null;
  const BLOOM_HOLD = .45, BLOOM_FADE = .6;
  if (H.big) H.big = (o => function (t) {
    try { const b = typeof battle !== 'undefined' && battle;
      if (TURN && !TURN.demo && TURN.e && t === TURN.e._tw.f2name) { const w = TURN.t0 + (TURN.bloom || (TURN.fb ? 6.3 : wallOf(6.62))) - nowR(), args = arguments; if (w > 0) { setTimeout(() => o.apply(this, args), w * 1000); return; } }   // 「花冢」大字挪到花心睁眼之后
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
    let i = 0; const run = generation, L = ['fx', 'body', 'front'], next = () => { if (run !== generation) return; for (let k = 0; k < 18 && i < m.n * 3; k++, i++) { const l = L[i % 3], f = Math.floor(i / 3); if (!m.rects[l][f]) continue; const im = new Image(); im.decoding = 'async'; im.src = 'r557/' + l + '/' + String(f + 1).padStart(3, '0') + '.webp?v=1'; R557.im[l][f] = im; } if (i < m.n * 3) setTimeout(next, 120); }; next(); }
  const r557ready = () => { const m = R557.meta; if (!m || !R557.started) return false; for (const l of ['fx', 'body', 'front']) for (let f = 0; f < m.n; f++) if (m.rects[l][f] && !ok(R557.im[l][f])) return false; return true; };
  function r557draw(t) { const m = R557.meta, f = Math.max(0, Math.min(m.n - 1, Math.floor(t * m.fps))); ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(R557.K, R557.K); ctx.translate(-FOOT[0], -FOOT[1]);
    for (const l of ['fx', 'body', 'front']) { const r = m.rects[l][f], im = R557.im[l][f]; if (r && ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } ctx.restore(); }
  // R559 降临：通用的逐帧序列（和 R557 同一套：三层裁边 webp，按脚点缩 K 画）
  const R559 = { dir: 'r559/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618 };
  try { fetch('r559/meta.json?v=1').then(r => r.json()).then(j => { R559.meta = j; }).catch(() => {}); } catch (e) {}
  // R572（12-03 23:50）一转二「一滴血，开出一棵树」6 秒 144 帧；R573 二转三「光树被她吸干」7 秒 168 帧——作者 22:31「这一定要做新的」
  //   R572 的 F9–F140 是整屏过场（fx 层自带不透明的放大战场），所以整段画在所有人物上面（第 1 层特效），fx 层在这段不按脚点缩，免得屏边漏缝
  //   第一次必须看完；看过以后点一下屏幕可以跳到结尾（记在本机）
  const R572 = { dir: 'r572/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, plate: [9, 140], top: 1, skipKey: 'gx_r572_seen', bloom: 5.1 };
  // R575（12-04 00:10）一转二原地版：作者 00:03「过渡很突兀、跟之前不搭」——不再切特写、不铺整屏假背景，她全程原比例原地变；褪色、轻推镜头由这里的代码做
  // R576（12-04 00:50）作者 00:13–00:21：一转二改成「万梦归冢」——入梦的人抢着被她吃掉（前 120 帧 R576 + 后 72 帧 R575 原地版结苞绽放，共 192 帧 8 秒）
  //   梦傀、梦仆和 P1 没打完的小怪由这里摆、套 Codex 画的通用「被吸干」特效；齐声台词混好放在 r576/vo.mp3，被吸的时刻和画面同一张表
  const R575 = { dir: 'r576/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, skipKey: 'gx_r576_seen', bloom: 7.25,
    desat: [[0, 0], [.3, 0], [.9, .55], [4.4, .55], [5.4, 0]],   // 秒：真战场和我方褪色（她本人的颜色由美术自己管）
    push: [[0, 1], [1.4, 1.08], [6.6, 1.08], [7.6, 1]], pivot: [335, 470], xfade: .34, gen: 1, vo: 'r576/vo.mp3?v=1' };
  // R577（12-04 03:45）一转二「万梦归冢」v4：十个茧此起彼伏地破、一群人爬过来、从近到远吸成枯骨，心跳两下「嘣」地炸开、她以新造型 A2 诞生；300 帧 12.5 秒
  //   作者 03:38：音乐全程不弱化、从第一帧起就是高潮 —— 一进来就切首领战曲的高潮段，把曲子最重的一记对到 F265「嘣」；鬼声 / 她的台词 / 心跳 / 音效混在 r577/vo.mp3（不含音乐）
  //   法阵不画在帧里：F205 扎根起由这里慢慢亮起；梦傀、梦仆、一阶段剩下的小怪也被红丝原地吸干、变灰成干尸，F265 冲击波一过才散掉
  const R577 = { dir: 'r577/', ver: 3, meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, skipKey: 'gx_r577_seen', bloom: 264 / 24,
    xfade: .34, gen: 2, vo: 'r577/vo.mp3?v=11', arr: [[0, 0], [204 / 24, 0], [240 / 24, .55], [264 / 24, .55], [272 / 24, 1]], bgm: { k: 'lib_p2_n7', hit: 44.35, vol: .8 }, voVol: 1 };   // 作者 08:03 两句喊声加大；mix_v10b 整体留了 2.5 dB 防「嘣」过冲，这里音量 .8→1 补回来   // 作者 05:17：用首领战那首（剑风疾·对决），最激烈
  // R580（Codex 12-04 07:3x）一转二前置「唤醒人茧」：作者 07:09「地上莫名其妙出现那么多花苞……前面要个动画帧」—— 她「醒醒吧，我的客人们——」说完、「有人要搅了你们的好梦呢！」一开口，
  //   红光灌进地里，人茧从近到远顶出地面、两只石兽被花根缠住；72 帧 3 秒，末帧接 R577 F001。只在新版（gx_hz_new=1）里放
  const R580 = { dir: 'r580/', ver: 2, meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, sfx: 'r580/sfx.mp3?v=1', at: 4.35, xin: .35 };   // at：「有人闯园……」一开口（14:35 重录那条约 4.4 秒），R580 放完正好接 R577   // xin：开头 0.35 秒和她平时的样子交叉淡化
  // R616（12-05 20:30）作者 19:36「老版花冢比新的有压迫力，一转二用老模型、变身思路参考新版」→ 老版一转二改成 R580 v2 施法唤醒人茧(72) + R616 破茧爬来吸干化尘(96) + R557 F077–F162 结苞盛放(86) = 254 帧 10.6 秒
  const R616 = { dir: 'r616/', ver: 1, meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1 };
  const OBLOOM = (72 + 96 + 46) / 24;
  // 作者 21:21「一转二由大变小、由小变大，不流畅」：实录逐帧比对，过场最后一帧的花冢比变完平时画的花冢大 17%、偏右上（平时 = 0.855×过场 + (3.7, 88)）→ 从 R616 开头到结束慢慢把整段收过去，最后一帧和平时那张严丝合缝
  const OCORR = f => { const k0 = Math.max(0, Math.min(1, (f - 72) / 181)), k = k0 * k0 * (3 - 2 * k0); return [1 - .145 * k, 3.7 * k, 88.3 * k]; };   // R557 F123 盛放那一下（合成里第 215 帧）
  function OCOMP() { try { if (!R580.meta || !R616.meta || !R557.meta) return null; seqLoad(R580); seqLoad(R616); if (!seqReady(R580) || !seqReady(R616) || !r557ready()) return null;
    const L = ['fx', 'body', 'front'], rects = { fx: [], body: [], front: [] }, im = { fx: [], body: [], front: [] };
    for (const [q, a, z] of [[R580, 0, 72], [R616, 0, 96], [R557, 76, 162]]) for (let f = a; f < z; f++) for (const l of L) { rects[l].push(q.meta.rects[l][f]); im[l].push(q.im[l][f]); }
    return { dir: 'r616/', meta: { n: rects.fx.length, fps: 24, rects }, im, started: true, K: R557.K, top: 1, xin: .35, skipKey: 'gx_r616_seen', bloom: (72 + 96 + 74) / 24, _old: 1, corr: OCORR }; } catch (er) { return null; } }
  const G576 = { im: {}, n: { absorb: 24, silk: 12, kneel_glow: 12 } };
  const imG = (k, i) => { const key = k + i; let im = G576.im[key]; if (!im) { im = G576.im[key] = new Image(); im.decoding = 'async'; im.src = 'r576/gen/' + k + '/' + String(i + 1).padStart(2, '0') + '.webp?v=1'; } return im; };
  function genLoad(Q) { Q = Q || R575; try { if (Q === R577) jhPreload(); } catch (er) {} for (const k in G576.n) for (let i = 0; i < G576.n[k]; i++) imG(k, i); try { if (!Q.au) { Q.au = new Audio(Q.vo); Q.au.preload = 'auto'; } } catch (e) {} }
  // 吸收时间表（帧）：F067 梦仆、F085 梦傀 + P1 剩下的小怪；从 F040 起红丝缠上，第 14 帧吸干、本体消失
  function genRun(Q, b, e, t0) { if (!Q.gen || !b) return; const F = f => f / 24, list = [];
    const mk = (kind, x, y) => { try { const m = R474NY.make(kind); const u = unit(Object.assign({ side: 'enemy' }, m)); u.x = x; u.y = y; u.gauge = -1e9; u._r576 = 1; u._fxHide = t0 + .6; b.enemies.push(u); b.units.push(u); return u; } catch (er) { return null; } };
    const left = (b.enemies || []).filter(x => x && x.alive && x !== e && !x._tw);
    const pu = mk('meng_pu', 545, 650), kui = mk('meng_kui', 140, 655);
    if (pu) list.push([pu, 67]); if (kui) list.push([kui, 85]); for (const u of left) list.push([u, 85]);
    const hand = () => [FOOT[0] + 18, FOOT[1] - 250];
    for (const [u, fa] of list) { const T = t0 + F(fa), done = T + F(14), x = u.x, y = u.y, h = u.h || 300;
      setTimeout(() => { try { u._fxHide = 1e12; u.alive = false; u.hp = 0; for (const A of [b.units, b.enemies]) { const i = A.indexOf(u); if (i >= 0) A.splice(i, 1); } } catch (er) {} }, (done - nowR()) * 1000 + 30); }
    addFx({ life: 9, layer: 1, draw() { const t = nowR(); if (!TURN || TURN.seq !== Q) return;
      for (const [u, fa] of list) { const T = t0 + F(fa), x = u.x, y = u.y, h = u.h || 300, cy = y - h * .55;
        if (t >= t0 + F(40) && t < T + F(14)) { const k = Math.floor((t - t0) * 24) % 12, A = hand();
          const g = imG('kneel_glow', k); if (ok(g)) ctx.drawImage(g, x - 128 * h / 300, y - 64 * h / 300, 256 * h / 300, 128 * h / 300);
          const sl = imG('silk', k); if (ok(sl)) { const dx = x - A[0], dy = cy - A[1], L = Math.hypot(dx, dy) || 1; ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(L / 720, 1); ctx.drawImage(sl, 0, -32); ctx.restore(); } }
        if (t >= T && t < T + 1) { const i = Math.floor((t - T) * 24); if (i < 24) { const im = imG('absorb', i), s = h / 420; if (ok(im)) ctx.drawImage(im, x - 256 * s, y - 740 * s, 512 * s, 768 * s); } } } } });
    try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) && localStorage.getItem('r227_vo_off') !== '1') { const a = Q.au || new Audio(Q.vo); a.currentTime = 0; a.volume = .95; a.play().catch(() => {}); } } catch (er) {} }
  // R577 的程序那一半：梦傀、梦仆摆在人群里，一阶段剩下的小怪原地不动；F060 起红丝缠上，F175 起跟着画面里那一串一起被吸，吸干变灰褐干尸，F265 冲击波扫过散掉
  // 作者 08:03「谁敢搅娘娘的梦、入梦者不得归再大声一点，最好配上气泡字幕，显得很震撼」：梦游人喊的话冒在头顶，用剑穗支线那套梦境气泡（r522/bubble，Codex 画的九宫格框 + 尾巴）
  //   齐声那一下八个人头顶一起冒、正中再压一行血红大字，带一点抖；只在 R577 过场里画（TURN.seq 不是它就不画）
  const BUBIM = {}; const bubIm = n => { let o = BUBIM[n]; if (!o) { o = BUBIM[n] = new Image(); o.decoding = 'async'; o.src = 'r522/bubble/' + n + '.webp?v=1'; } return o; };
  function bub9(im, x, y, w, h) { const sL = 100, sT = 42, sR = 100, sB = 42, L = sL / 2, T = sT / 2, R = sR / 2, B = sB / 2, iw = im.naturalWidth, ih = im.naturalHeight;   // r522_meta 里 dream_bubble_9slice 的 insetsPx，图是 2 倍图
    const cols = [[0, sL, x, L], [sL, iw - sL - sR, x + L, w - L - R], [iw - sR, sR, x + w - R, R]], rows = [[0, sT, y, T], [sT, ih - sT - sB, y + T, h - T - B], [ih - sB, sB, y + h - B, B]];
    for (const [sy, sh, dy, dh] of rows) for (const [sx, sw, dx, dw] of cols) if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }
  function vBubble(Q, at, x, y, text, life, o = {}) { const sz = o.size || 22, shake = o.shake || 0, col = o.col || '#f6e9ff';
    addFx({ life: Math.max(0, at - nowR()) + life + 1, layer: 2, draw() { const t = nowR() - at; if (t < 0 || t > life || !TURN || TURN.seq !== Q) return;
      const im = bubIm('dream_bubble_9slice'), tl = bubIm('dream_bubble_tail'); if (!ok(im)) return;
      const a = Math.min(1, t / .1, (life - t) / .25), pop = t < .2 ? .55 + .45 * sm(t / .2) + .14 * Math.sin(Math.PI * t / .2) : 1;
      ctx.save(); ctx.globalAlpha *= a; ctx.font = `700 ${sz}px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`;
      const tw = ctx.measureText(text).width, w = Math.max(110, tw + 56), h = sz + 30, cx = Math.max(w / 2 + 8, Math.min(1272 - w / 2, x)), cy = Math.max(h + 20, y);
      const j = shake ? (Math.random() - .5) * shake : 0, k = shake ? (Math.random() - .5) * shake : 0;
      ctx.translate(cx + j, cy + k); ctx.scale(pop, pop); bub9(im, -w / 2, -h - 12, w, h); if (ok(tl)) ctx.drawImage(tl, Math.max(-w / 2 + 22, Math.min(w / 2 - 22, x - cx)) - 12.5, -17, 25, 14);
      ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(255,40,70,.75)'; ctx.shadowBlur = 10; ctx.fillText(text, 0, -h / 2 - 11); ctx.restore(); } }); }
  function bigShout(Q, at, text, life, y = 150, sz = 64) {   // 正中一行血红大字：砸下来（放大→落定）、一直微抖、收尾淡掉
    addFx({ life: Math.max(0, at - nowR()) + life + 1, layer: 2, draw() { const t = nowR() - at; if (t < 0 || t > life || !TURN || TURN.seq !== Q) return;
      const a = Math.min(1, t / .08, (life - t) / .35), s = t < .22 ? 1.6 - .6 * sm(t / .22) : 1 + .02 * Math.sin(t * 22);
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(640 + (Math.random() - .5) * 4, y + (Math.random() - .5) * 4); ctx.scale(s, s);
      ctx.font = `900 ${sz}px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(30,0,6,.9)'; ctx.strokeText(text, 0, 0); ctx.shadowColor = 'rgba(255,30,50,.9)'; ctx.shadowBlur = 24; ctx.fillStyle = '#ff4a5a'; ctx.fillText(text, 0, 0);
      ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,220,210,.85)'; ctx.fillText(text, 0, -2); ctx.restore(); } }); }
  // 时间（R577 第一帧起的秒）和 r577/vo.mp3（mix_v10b）里每句的位置一致；人的位置用 动态分镜_v6/timing.json 的出茧点（画面坐标），头顶按远近往上抬
  const R577VIC = { V1: [860, 560], V2: [90, 520], V3: [640, 415], V4: [1180, 650], V6: [700, 640], V8: [1240, 470], V9: [520, 520], V10: [1060, 560] };
  const R577W0 = { V6: 145, V1: 151, V9: 157, V2: 163, V3: 169, V10: 181, V4: 187, V8: 199 };
  function r577bubbles(Q, t0) { const head = id => { const [x, y] = R577VIC[id], d = Math.max(0, Math.min(1, (680 - y) / 340)); return [FOOT[0] + (x - FOOT[0]) * Q.K, FOOT[1] + (y - 150 - 120 * (1 - d) - FOOT[1]) * Q.K]; };
    const say = (t, id, text, life, o) => { const [x, y] = head(id); vBubble(Q, t0 + t, x, y, text, life, o); };
    say(.5, 'V1', '谁敢搅娘娘的梦——！', 2.15, { size: 30, shake: 3 });
    say(.78, 'V2', '嘻嘻……', .9, { size: 19 }); say(1.28, 'V3', '不许醒——', 1.35, { size: 19 }); say(1.92, 'V10', '留下来——', 1, { size: 19 }); say(2.2, 'V9', '娘娘说了——', .42, { size: 19 });
    const U0 = 2.62, U1 = 5.06;   // 作者 08:27：齐声那一圈气泡、「娘……」的气泡都取消，只留正中一行大字
    bigShout(Q, t0 + U0, '入梦者——不得归——！', U1 - U0 + .15);
    setTimeout(() => { try { if (TURN && TURN.seq === Q) S.shake = Math.max(S.shake || 0, 7); } catch (er) {} }, (t0 + U0 - nowR()) * 1000);
    say(6.32, 'V4', '谁也不许醒——', 1.38, { size: 21 }); say(6.55, 'V8', '护住娘娘的梦——！', 1.65, { size: 23, shake: 2 });
  }
  function genRun577(Q, b, e, t0) { if (!b) return; const F = f => f / 24, list = [];
    try { bubIm('dream_bubble_9slice'); bubIm('dream_bubble_tail'); r577bubbles(Q, t0); } catch (er) {}
    Q._t0 = t0; setTimeout(() => { try { if (TURN && TURN.seq === Q && !TURN.demo) jhSay('post'); } catch (er) {} }, (t0 + F(291) - nowR()) * 1000);   // 诞生那一刻放狠话（F291 起，接到二阶段待机里说完）
    // 作者 04:35：梦傀、梦仆站着跟趴着爬的人不搭 —— 过场里不再召它们（二阶段开打后照旧召）。
    // 一阶段没打死的小怪：人茧刚裂开时她先把它们吸掉（F008 红丝缠上，F024 起一个接一个吸干、慢慢枯成灰褐干尸，F060 前散成灰），不跟爬过来的人站在一起
    const left = (b.enemies || []).filter(x => x && x.alive && x !== e && !x._tw);
    left.forEach((u, i) => list.push([u, 24 + 6 * (i % 6)]));
    for (const [u, fa] of list) { u._huskAt = t0 + F(fa + 6); u._huskGone = t0 + F(58 + 2 * list.indexOf(list.find(x => x[0] === u))); }
    const n = list.length;
    setTimeout(() => { for (const [u] of list) try { u.alive = false; u.hp = 0; u._gone = 1; u._huskAt = 0; for (const A of [b.units, b.enemies]) { const i = A.indexOf(u); if (i >= 0) A.splice(i, 1); } } catch (er) {} }, (t0 + F(76) - nowR()) * 1000);
    // r556 的「转阶段吞掉一阶段小怪：每只回一成血、攻击 +10%，五回合」照旧算，只是挪到她诞生之后跳字（小怪已经在过场里被吃掉了）
    if (n) setTimeout(() => { try { if (!e.alive) return; const h = Math.min(e.maxhp - e.hp, Math.round(e.maxhp * .1 * n)); if (h > 0) { e.hp += h; floatText(FOOT[0], FOOT[1] - 360, '吞噬 +' + h, '#ff4a5a', 50); }
      e._p1k = 1 + .1 * n; e.atk = Math.round(e.atk * e._p1k); e._p1T = 6; setTimeout(() => { try { floatText(FOOT[0], FOOT[1] - 310, '攻击 +' + (10 * n) + '% · 五回合', '#ff7a8a', 38); } catch (er) {} }, 500); } catch (er) {} }, (t0 + F(284) - nowR()) * 1000);
    const hand = () => [FOOT[0] + 18, FOOT[1] - 250];
    addFx({ life: 4, layer: 1, draw() { const t = nowR(); if (!TURN || TURN.seq !== Q) return;
      for (const [u, fa] of list) { const T = t0 + F(fa), x = u.x, y = u.y, h = u.h || 300, cy = y - h * .55;
        if (t >= t0 + F(8) && t < T + F(18)) { const k = Math.floor((t - t0) * 24) % 12, A = hand();
          const g = imG('kneel_glow', k); if (ok(g)) ctx.drawImage(g, x - 128 * h / 300, y - 64 * h / 300, 256 * h / 300, 128 * h / 300);
          const sl = imG('silk', k); if (ok(sl)) { const dx = x - A[0], dy = cy - A[1], L = Math.hypot(dx, dy) || 1; ctx.save(); ctx.translate(A[0], A[1]); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(L / 720, 1); ctx.drawImage(sl, 0, -32); ctx.restore(); } }
        for (const S0 of [T, u._huskGone]) if (t >= S0 && t < S0 + 1) { const i = Math.floor((t - S0) * 24); if (i < 24) { const im = imG('absorb', i), s = h / 420; if (ok(im)) ctx.drawImage(im, x - 256 * s, y - 740 * s, 512 * s, 768 * s); } } } } });
    try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) && localStorage.getItem('r227_vo_off') !== '1') { const a = Q.au || new Audio(Q.vo); a.currentTime = 0; a.volume = Q.voVol || .8; a.play().catch(() => {}); } } catch (er) {}
    for (const [f, line, life] of [[124, '别急……', 1.2], [176, '一个一个来。', 1.6]]) setTimeout(() => { try { if (TURN && TURN.seq === Q) floatText(FOOT[0] + 40, FOOT[1] - 330, line, '#ffd9c0', 34, life); } catch (er) {} }, (t0 + F(f) - nowR()) * 1000);   // 她这一句的字幕
    // 音乐（作者 03:38「全程不要弱化……变身就是高燃点」）：一进来切首领战曲高潮段、音量提上去，曲子最重的一记对到 F265「嘣」
    try { if (Q.bgm && window.BGM29 && BGM29.play) { const L = window.BGM_LIB && BGM_LIB.tracks[Q.bgm.k]; if (L && Q.bgm.vol) L.vol = Q.bgm.vol; if (!Q._bgmPre) BGM29.play(Q.bgm.k, { at: Math.max(0, Q.bgm.hit - 264 / 24), fin: .05, fout: .3 }); Q._bgmPre = false; } } catch (er) {} }   // 作者 07:09：战斗曲要盖满全程 → 变身前那句台词一开口就进首领战曲高潮（playTurn 外层先放），这里不再重起
  // 被吸干的小怪：画成灰褐干尸（只用滤镜改它原来那张图），冲击波一过就淡掉
  window.addEventListener('load', () => { try { if (typeof drawUnit === 'function') drawUnit = (orig => function (u) { const t = nowR();
    if (u && u._huskAt && t >= u._huskAt) { const k = Math.min(1, (t - u._huskAt) / .5), g = u._huskGone && t > u._huskGone ? Math.max(0, 1 - (t - u._huskGone) / .35) : 1; if (g <= 0) return;
      ctx.save(); ctx.globalAlpha *= g; ctx.filter = 'grayscale(' + (.85 * k).toFixed(2) + ') sepia(' + (.55 * k).toFixed(2) + ') brightness(' + (1 - .3 * k).toFixed(2) + ') contrast(' + (1 + .15 * k).toFixed(2) + ')';
      try { return orig.apply(this, arguments); } finally { ctx.restore(); } }
    return orig.apply(this, arguments); })(drawUnit); } catch (e) {} });
  const R573 = { dir: 'r573/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, skipKey: 'gx_r573_seen' };
  // R610（12-04）二转三按老版 R559 的感觉重做：死寂 → 枯焚 → 结萼（整棵光树缩成一颗滴血的大花苞）→ 拔枝悬魂（妖树从花苞里一顿一顿拔出来）→ 睁眼噬心 → 降临；首帧 = R573 F001（A2 光树）、终帧 = 残忍形态 idle，逐像素一致
  //   作者 15:43「现在的二转三还没之前震撼」16:07「在一个树里面开出一座妖异的 P3 树是对的」16:45「老建模的二转三，就是那种感觉」18:59「花苞要大一点、血腥一点」
  const R610 = { dir: 'r610/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, skipKey: 'gx_r610_seen' };
  // R613（12-04 21:20）后半段重画：F054 起光树卷缠成大血苞 → 跟着鼓点四下鼓胀（F089/F106/F123/F132）→ F140 音乐最重一记炸开 → 主干从血雾里蹿出、展枝、依次垂下悬魂 → F172 开冠、F176 睁眼才第一次看到完整三阶段模型 → F192 = 残忍形态 idle。作者 20:17「一定是转完之后才会出现 P 三建模」
  const R613 = { dir: 'r613/', meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1, skipKey: 'gx_r613_seen' };
  // R617（12-05 21:45）作者 21:21「二转三用新版那种血苞的方式」：老版（gx_hzv 1/2，横版花冢）二转三 = R617 横版花冢卷瓣成苞(84) + R613 F085–F192；帧号和 R613 一一对应，吸收插段、音乐、台词全照新版
  const R617 = { dir: 'r617/', ver: 1, meta: null, im: { fx: [], body: [], front: [] }, started: false, K: .612 / .618, top: 1 };
  let R613O = null; const OLDBUD = () => !!(window.JHV && JHV.old && R617.meta && R613.meta);
  const R613B = () => { if (!OLDBUD()) return R613; if (R613O) return R613O; seqLoad(R617); seqLoad(R613); if (!seqReady(R617) || !seqReady(R613)) return R613;
    const L = ['fx', 'body', 'front'], rects = { fx: [], body: [], front: [] }, im = { fx: [], body: [], front: [] };
    for (let f = 0; f < R613.meta.n; f++) { const q = f < 84 ? R617 : R613; for (const l of L) { rects[l].push(q.meta.rects[l][f]); im[l].push(q.im[l][f]); } }
    return (R613O = { dir: 'r617/', meta: { n: R613.meta.n, fps: 24, rects }, im, started: true, K: R613.K, top: 1, skipKey: 'gx_r617_seen', _o: 1 }); };
  const NWP3 = () => r564ok() || OLDBUD();
  const P3SEQ = () => (OLDBUD() ? R613B() : R613.meta ? R613 : R610.meta ? R610 : R573);
  const IS613 = Q => Q === R613 || (Q && Q._o);
  // R614（12-04 22:20）作者 21:34：进三阶段时场上没打完的小怪被血苞吸进去、她回血，小怪越多花苞越妖、过场多补几秒新帧 →
  //   Codex 画了 A/B/C/D 四段各 24 帧（一段比一段妖，首帧接 R613 F132、末帧接 F133），有 k 只就在 F132 后插 k 段；外加一条 24 帧血流（从每只小怪拉到花苞）
  const R614 = { seg: {}, stream: [] };
  for (const sg of ['A', 'B', 'C', 'D']) { const Q = R614.seg[sg] = { dir: 'r614/' + sg + '/', meta: null, im: { fx: [], body: [], front: [] }, started: false }; try { fetch(Q.dir + 'meta.json?v=1').then(r => r.json()).then(j => { Q.meta = j; }).catch(() => {}); } catch (e) {} }
  // R615（12-05 05:50）作者 05:39：台词太短、人还没被拖就开口 → Codex 把每段从 24 帧拉到 96 帧（F01–10 抽根、F11–80 拖拽约 3 秒、F81–88 吞下、F89–96 回落）；到了就用 R615，没到用 R614
  const R615 = { seg: {}, stream: [], n: 96, drag: 11, gulp: 81 }; R614.n = 24; R614.drag = 10; R614.gulp = 18;
  for (const sg of ['A', 'B', 'C', 'D']) { const Q = R615.seg[sg] = { dir: 'r615/' + sg + '/', meta: null, im: { fx: [], body: [], front: [] }, started: false }; try { fetch(Q.dir + 'meta.json?v=1').then(r => r.ok ? r.json() : null).then(j => { if (j) Q.meta = j; }).catch(() => {}); } catch (e) {} }
  const ABSQ = () => (R615.seg.A.meta ? R615 : R614);
  const r614load = () => { const Z = ABSQ(); if (Z === R615) { for (const sg in R615.seg) try { seqLoad(R615.seg[sg]); } catch (e) {} if (!R615.stream.length) for (let i = 1; i <= 96; i++) { const im = new Image(); im.decoding = 'async'; im.src = 'r615/stream/' + String(i).padStart(3, '0') + '.webp?v=1'; R615.stream.push(im); } return; }
 for (const sg in R614.seg) try { seqLoad(R614.seg[sg]); } catch (e) {} if (!R614.stream.length) for (let i = 1; i <= 24; i++) { const im = new Image(); im.decoding = 'async'; im.src = 'r614/stream/' + String(i).padStart(3, '0') + '.webp?v=1'; R614.stream.push(im); } };
  const r614ready = k => { const Z = ABSQ(); for (const sg of ['A', 'B', 'C', 'D'].slice(0, k)) if (!seqReady(Z.seg[sg])) return false; return Z.stream.length === Z.n && Z.stream.every(ok); };
  const ABS_AT = 132, BUD = [371, 392];   // 插段接在 R613 F132 后；花苞中心（R613 F132 本体框 189,171,363,444 的中心）
  function P3COMP(k) { const B = P3SEQ(); if (!k || !IS613(B) || !seqReady(B) || !r614ready(k)) return B;
    const Z = ABSQ(), L = ['fx', 'body', 'front'], rects = { fx: [], body: [], front: [] }, im = { fx: [], body: [], front: [] };
    const parts = [[B, 0, ABS_AT]].concat(['A', 'B', 'C', 'D'].slice(0, k).map(sg => [Z.seg[sg], 0, Z.n]), [[B, ABS_AT, B.meta.n]]);
    for (const [q, a, z] of parts) for (let f = a; f < z; f++) for (const l of L) { rects[l].push(q.meta.rects[l][f]); im[l].push(q.im[l][f]); }
    return { dir: B.dir, meta: { n: rects.fx.length, fps: 24, rects }, im, started: true, K: B.K, top: 1, skipKey: B.skipKey, _k: k, _n: Z.n }; }
  // 场上还活着的小怪（不含她自己），最多 4 只；新版且 R613 + R614 都下好了才吸
  const absList = (e, b) => { try { return (b.enemies || []).filter(u => u !== e && u.alive && !u._tw).slice(0, 4); } catch (er) { return []; } };
  const p3K = (e, b) => { let k = 0; try { if (((!R564_OFF && r564ok()) || OLDBUD()) && IS613(P3SEQ()) && seqReady(P3SEQ())) { const L = absList(e, b); if (L.length && r614ready(L.length)) k = L.length; } } catch (er) {} e._absK = k; e._absL = k ? absList(e, b) : []; return k; };
  function absorbFx(e, b, u, i, t0) {   // 作者 12-05 03:51：被吸的时候也配个音 → 两只首领各有一句（梦仆首痴迷地献身、梦傀首惊慌惨叫），在根须抽出去缠住它那一刻（段内第 6 帧）开口
    const Z = ABSQ(), N = Z.n; { const ts0 = t0 + (ABS_AT + N * i + 6) / 24; setTimeout(() => { try { if (!u.alive) return; u._absorbed = 1; const k = u._ny === 'meng_pu_shou' ? 'mps_absorbed' : u._ny === 'meng_kui_shou' ? 'mks_absorbed' : null; } catch (er) {} }, Math.max(0, (ts0 - nowR()) * 1000)); }   // 第 i 段（0 起）：血流从小怪拉到花苞 → 小怪化成血雾 → 她回血；花苞外一层一段比一段亮的红光
    const ts = t0 + (ABS_AT + N * i) / 24, F = 24, DG = Z.drag, GU = Z.gulp, sx = () => u.x, sy = () => u.y - (u.h || 200) * .45;
    addFx({ life: N / 24 + .6, layer: 1, draw() { const t = nowR() - ts; if (t < 0) return; const f = Math.floor(t * F);
      const g = Math.min(1, t / .25) * (t > (GU + 6) / 24 ? Math.max(0, 1 - (t - (GU + 6) / 24) / .4) : 1), a = (.35 + .17 * i) * g;   // 花苞外的红光
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = 210 + 40 * i, gr = ctx.createRadialGradient(BUD[0], BUD[1], 20, BUD[0], BUD[1], R); gr.addColorStop(0, 'rgba(255,40,60,' + a + ')'); gr.addColorStop(.5, 'rgba(200,0,30,' + a * .5 + ')'); gr.addColorStop(1, 'rgba(120,0,20,0)'); ctx.fillStyle = gr; ctx.fillRect(BUD[0] - R, BUD[1] - R, R * 2, R * 2); ctx.restore();
      if (f >= 4 && f < GU + 4) { const im = Z.stream[(f - 4) % Z.n]; if (ok(im)) { const x0 = sx(), y0 = sy(), dx = BUD[0] - x0, dy = BUD[1] - y0, len = Math.hypot(dx, dy); const al = Math.min(1, (f - 4) / 3) * Math.min(1, (GU + 4 - f) / 3);
        ctx.save(); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'lighter'; ctx.translate(x0, y0); ctx.rotate(Math.atan2(dy, dx) + Math.PI); ctx.drawImage(im, -len - 40, -100, len + 80, 200); ctx.globalAlpha = al * .6; ctx.drawImage(im, -len - 40, -70, len + 80, 140); ctx.restore(); } } } });   // 血流图左端是花苞端：转 180° 让左端朝花苞
    // 第 10 帧起把那只小怪往花苞拖（越拖越快），第 18 帧（花苞猛胀）它被吸没：直接扣到 0 血走正常的死亡流程，她回血
    const DR = (Z.seg[['A', 'B', 'C', 'D'][i]].meta || {}).drag;   // R615：Codex 给了每帧根须缠绕中心（F11 在 780,537 → F80 到苞口 430,227）——小怪身体中心从原地渐渐并到这条线上，被一路拖进苞口
    if (N > 24 && DR && DR.length) { setTimeout(() => { try { if (!u.alive) return; const hh = (u.h || 200) * .45, c0 = [u.x, u.y - hh], r0 = DR[0]; const id = setInterval(() => { try { if (!u.alive || !TURN) { clearInterval(id); return; } const q = (nowR() - ts) * 24 - DG, f = Math.max(0, Math.min(DR.length - 1, q)), a = Math.floor(f), b2 = Math.min(DR.length - 1, a + 1), fr = f - a, r = [DR[a][0] + (DR[b2][0] - DR[a][0]) * fr, DR[a][1] + (DR[b2][1] - DR[a][1]) * fr], w = Math.min(1, f / (DR.length - 1)), k = 1 - w * w * (3 - 2 * w); u.x = r[0] + (c0[0] - r0[0]) * k; u.y = r[1] + (c0[1] - r0[1]) * k + hh; if (q >= DR.length) clearInterval(id); } catch (er) { clearInterval(id); } }, 30); } catch (er) {} }, Math.max(0, (ts - nowR() + DG / 24) * 1000)); } else
    setTimeout(() => { try { if (!u.alive) return; const x0 = u.x, y0 = u.y, t1 = nowR(); const id = setInterval(() => { try { const k = Math.min(1, (nowR() - t1) / ((GU - DG) / 24)), w = N > 24 ? k : k * k; u.x = x0 + (BUD[0] + 60 - x0) * w * .7; u.y = y0 + (FOOT[1] - y0) * w * .7; if (k >= 1 || !u.alive) clearInterval(id); } catch (er) { clearInterval(id); } }, 30); } catch (er) {} }, Math.max(0, (ts - nowR() + DG / 24) * 1000));
    setTimeout(() => { try { if (u.alive) { const hx = u.x, hy = u.y - (u.h || 200) * .5; const ft = floatText; try { floatText = function () {}; applyDamage(u, u.hp + 1); } catch (er) {} finally { floatText = ft; } /* 走正常死亡流程（小怪化成梦丝散掉），但不飘伤害数字 */ if (u.alive) { u.hp = 0; u.alive = false; } u.dead = 1; u._gone = 1; try { particleBurst(hx, hy, 40, ['#ff2a3a', '#7a0010', '#ffb0b8'], 320, .9, 7, -30); } catch (er) {} }
      const h = Math.min(e.maxhp - e.hp, Math.round(e.maxhp * .08)); if (h > 0) { e.hp += h; floatText(BUD[0] + 20, BUD[1] + 70, '+' + h, '#ff7a8a', 46); } S.shake = Math.max(S.shake || 0, 8 + 3 * i); } catch (er) {} }, Math.max(0, (ts - nowR() + GU / 24) * 1000)); }
  const P3EYE = () => (IS613(P3SEQ()) ? 176 : 140);   // 「残花 · 噬心」大字和红闪：R613 在睁眼那帧，老的在黑瓣扫屏那帧
  for (const Q of [R580, R616, R617, R577, R575, R572, R573, R610, R613]) try { fetch(Q.dir + 'meta.json?v=' + (Q.ver || 1)).then(r => r.json()).then(j => { Q.meta = j; }).catch(() => {}); } catch (e) {}
  const seen = Q => { try { return !!localStorage.getItem(Q.skipKey); } catch (e) { return false; } };
  const keyAt = (K, t) => { if (!K) return 0; if (t <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const w = (t - K[i][0]) / Math.max(1e-6, K[i + 1][0] - K[i][0]), e = w * w * (3 - 2 * w); return K[i][1] + (K[i + 1][1] - K[i][1]) * e; } return K[K.length - 1][1]; };
  function seqTop(Q, t0, dur) {   // 整段画在人物上面；看过的可以点屏幕跳过
    if (Q.push && !window.__R83ZOOM) { const zf = () => { if (!TURN || TURN.seq !== Q) { if (window.__R83ZOOM === zf) window.__R83ZOOM = null; return null; } const v = keyAt(Q.push, nowR() - TURN.t0); return v > 1.0005 ? { s: v, px: Q.pivot[0], py: Q.pivot[1] } : null; }; window.__R83ZOOM = zf; }
    addFx({ life: dur + 3, layer: 1, draw() { if (!TURN || TURN.seq !== Q) return; const t = nowR() - TURN.t0;   // 作者 07:55「中间卡一下又回来」：特效的计时比 nowR 快约 3%（实测 12.5 秒过场快了 0.4～0.7 秒），原来 dur+.4 会在过场还没完时被提前删掉 → 她整个消失半秒再冒出来；寿命放宽，结束由 TURN 换掉来管
      const d = keyAt(Q.desat, t); if (d > .01) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = d; ctx.fillStyle = '#808080'; ctx.fillRect(-60, -60, W + 120, H + 120); ctx.restore(); }   // 战场、我方褪色（她本人随后画在上面）
      if (Q.arr && r564ok()) { const a = keyAt(Q.arr, t); if (a > .01) drawArray('idle_loop', 0, a); }   // R577：法阵不在帧里，扎根起由程序亮起（在光树下面）
      if (Q.xin && t < Q.xin) { ctx.save(); ctx.globalAlpha *= sm(t / Q.xin); try { seqDraw(Q, t); } finally { ctx.restore(); } } else seqDraw(Q, t);
      if (Q.xfade && r564ok() && t > dur - Q.xfade) { const k = Math.min(1, (t - dur + Q.xfade) / Q.xfade); ctx.save(); ctx.globalAlpha = k; try { if (!Q.arr) drawArray('idle_loop', 0, k); blit64('idle_loop', 0); } finally { ctx.restore(); } }   // 末尾和平时的光树（带光晕）交叉淡入，不闪
    } });
    if (!seen(Q)) return; const sk = ev => { if (TURN && TURN.seq === Q) { const left = dur - (nowR() - TURN.t0); if (left > .4) TURN.t0 -= left - .25; } };
    window.addEventListener('pointerdown', sk, true); window.addEventListener('keydown', sk, true);
    setTimeout(() => { window.removeEventListener('pointerdown', sk, true); window.removeEventListener('keydown', sk, true); }, (dur + 1) * 1000); }
  const markSeen = Q => { try { localStorage.setItem(Q.skipKey, '1'); } catch (e) {} };
  function seqLoad(Q) { const m = Q.meta; if (!m || Q.started) return; Q.started = true;
    let i = 0; const run = generation, L = ['fx', 'body', 'front'], next = () => { if (run !== generation) return; for (let k = 0; k < 18 && i < m.n * 3; k++, i++) { const l = L[i % 3], f = Math.floor(i / 3); if (!m.rects[l][f]) continue; const im = new Image(); im.decoding = 'async'; im.src = Q.dir + l + '/' + String(f + 1).padStart(3, '0') + '.webp?v=' + (Q.ver || 1); Q.im[l][f] = im; } if (i < m.n * 3) setTimeout(next, 120); }; next(); }
  const seqReady = Q => { const m = Q.meta; if (!m || !Q.started) return false; for (const l of ['fx', 'body', 'front']) for (let f = 0; f < m.n; f++) if (m.rects[l][f] && !ok(Q.im[l][f])) return false; return true; };
  function seqDraw(Q, t) { const m = Q.meta, f = Math.max(0, Math.min(m.n - 1, Math.floor(t * m.fps)));
    const pl = Q.plate && f + 1 >= Q.plate[0] && f + 1 <= Q.plate[1]; if (pl) { const r = m.rects.fx[f], im = Q.im.fx[f]; if (r && ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); }   // 整屏过场底：不缩
    const cf = Q.corr ? Q.corr(f) : null, rf = m.rects.fx[f]; if (cf && rf && rf[2] >= 1200 && !pl) { const im = Q.im.fx[f]; ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(Q.K, Q.K); ctx.translate(-FOOT[0], -FOOT[1]); if (ok(im)) ctx.drawImage(im, rf[0], rf[1], rf[2], rf[3]); ctx.restore(); }   // 整屏的暗红天色不跟着收，免得边上露缝
    ctx.save(); if (cf) { ctx.translate(cf[1], cf[2]); ctx.scale(cf[0], cf[0]); } ctx.translate(FOOT[0], FOOT[1]); ctx.scale(Q.K, Q.K); ctx.translate(-FOOT[0], -FOOT[1]);
    for (const l of ['fx', 'body', 'front']) { if (pl && l === 'fx') continue; if (cf && l === 'fx' && rf && rf[2] >= 1200) continue; const r = m.rects[l][f], im = Q.im[l][f]; if (r && ok(im)) ctx.drawImage(im, r[0], r[1], r[2], r[3]); } ctx.restore(); }
  // ================= R564（Codex 12-03，作者 05:38 通过）竖版花冢：换掉横版花冢的待机 / 六招 / 蓄力 / 倒下，一转二 turn、二转三 bridge =================
  //   全是 R557 / R559 的 1280×720 坐标，脚点 (335,615)，按 K 缩（同 R557）。没下完就照旧用横版。
  const R564DIR = 'r579';   // R579（12-04 03:55）二阶段全部动作换成新造型 A2（头顶金红彼岸花光冕）；光晕、法阵同 R571
  const R564DIR_OLD = 'r571';   // R571（12-03 23:10）光树层 + 程序法阵；turn/bridge 暂借 R569（R572/R573 新变身做好后换）   // R569（Codex 12-03 19:54）血莲花冢：沿用 R564 的播放器和坐标，只换素材目录
  const R564 = { meta: null, im: {}, started: false, ok: false, K: .612 / .618, T: null, B: null };
  try { fetch(R564DIR + '/meta.json?v=4').then(r => r.json()).then(j => { R564.meta = j; }).catch(() => {}); } catch (e) {}
  const im64 = (path) => { let im = R564.im[path]; if (!im) { im = R564.im[path] = new Image(); im.decoding = 'async'; im.src = R564DIR + '/' + path + '.webp?v=4'; } return im; };
  const pad4 = i => String(i + 1).padStart(4, '0');
  function r564load() { const m = R564.meta; if (R564_OFF || !m || R564.started) return; R564.started = true; const L = [];
    for (const [k, c] of Object.entries(m.clips)) { if (c.layers) { for (const l of ['fx', 'body', 'front']) c.layers[l].forEach((r, i) => { if (r) L.push(k + '/' + l + '/' + pad4(i)); }); } else c.rects.forEach((r, i) => { if (r) L.push(k + '/' + pad4(i)); }); }
    let i = 0; const run = generation, next = () => { if (run !== generation) return; for (let n = 0; n < 16 && i < L.length; n++, i++) im64(L[i]); if (i < L.length) setTimeout(next, 90); }; next();
    try { if (m.array) for (const n of ['glow', 'outer', 'middle', 'core']) imA(n); } catch (er) {}
    const t = m.clips.turn, bq = m.clips.bridge;
    R564.T = { dir: '', meta: { n: t.n, fps: 24, rects: t.layers }, im: { fx: t.layers.fx.map((r, i) => r && im64('turn/fx/' + pad4(i))), body: t.layers.body.map((r, i) => r && im64('turn/body/' + pad4(i))), front: t.layers.front.map((r, i) => r && im64('turn/front/' + pad4(i))) }, started: true, K: R564.K };
    R564.B = { dir: '', meta: { n: bq.n, fps: 24, rects: { fx: bq.rects.map(() => null), body: bq.rects, front: bq.rects.map(() => null) } }, im: { fx: [], body: bq.rects.map((r, i) => r && im64('bridge/' + pad4(i))), front: [] }, started: true, K: R564.K }; }
  const R564_OFF = (() => { try { return localStorage.getItem('gx_hz_new') !== '1'; } catch (e) { return true; } })();   // 作者 12-04 01:16：测试版先用老版（横版花冢 + R557 一转二 + R559 二转三）；新版（竖版光树 + 新变身）继续做，本机设 gx_hz_new=1 才启用，效果好了再换
  function r564ok() { if (R564_OFF) return false; if (R564.ok) return true; const m = R564.meta; if (!m || !R564.started) return false;
    for (const [k, c] of Object.entries(m.clips)) { if (c.layers) { for (const l of ['fx', 'body', 'front']) for (let i = 0; i < c.n; i++) if (c.layers[l][i] && !ok(im64(k + '/' + l + '/' + pad4(i)))) return false; } else for (let i = 0; i < c.n; i++) if (c.rects[i] && !ok(im64(k + '/' + pad4(i)))) return false; }
    return (R564.ok = true); }
  function blit64(k, i, sway = 0) { const c = R564.meta.clips[k]; i = Math.max(0, Math.min(c.n - 1, i | 0)); const r = c.rects[i]; if (!r) return; const im = im64(k + '/' + pad4(i)); if (!ok(im)) return;
    ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(R564.K, R564.K); if (sway) ctx.rotate(-.012 * sway); ctx.translate(-FOOT[0], -FOOT[1]); ctx.drawImage(im, r[0], r[1], r[2], r[3]); ctx.restore(); }
  const CLIP64 = { huaren: 'huaren', rumeng: 'rumeng', huakai: 'huakai', ximeng: 'ximeng', huazang: 'huazang', xuegenji: 'xuegenji' };
  // R571（12-03 23:10）：地面血莲法阵单独一层，程序按连续时间平滑转（作者 22:31「光圈转得卡卡的」）。四张俯视圆图先绕中心转、再压扁到 (cx,cy,rx,ry)
  const ARR = { im: {}, t0: 0 };   // t0：法阵转角从这刻起算（一转二结束时清零，接上过场末帧的正对法阵）
  const imA = n => { let im = ARR.im[n]; if (!im) { im = ARR.im[n] = new Image(); im.decoding = 'async'; im.src = R564DIR + '/array/' + n + '.webp?v=1'; } return im; };
  function drawArray(k, fi, mul = 1) { const A = R564.meta && R564.meta.array; if (!A) return; const c = R564.meta.clips[k] || {}, t = nowR();
    const lerp = (L) => { if (!L) return 0; const i0 = Math.max(0, Math.min(L.length - 1, Math.floor(fi))), i1 = Math.min(L.length - 1, i0 + 1), w = fi - Math.floor(fi); return L[i0] * (1 - w) + L[i1] * w; };
    const ch = lerp(c.ach), fl = lerp(c.afl), b = (1 - Math.cos(2 * Math.PI * t / (A.breath_seconds || 1.5))) / 2;
    let fade = 1; if (k === 'defeat') { const K = A.defeat_opacity_keys, f1 = fi + 1; fade = 0; for (let i = 0; i < K.length - 1; i++) if (f1 >= K[i][0] && f1 <= K[i + 1][0]) { const w = (f1 - K[i][0]) / Math.max(1, K[i + 1][0] - K[i][0]); fade = K[i][1] + (K[i + 1][1] - K[i][1]) * w; } }
    if (fade <= .01) return; const OR = A.opacity_range || {}, RS = A.rotation_deg_per_second || {};
    ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(R564.K, R564.K); ctx.translate(-FOOT[0], -FOOT[1]);
    for (const n of ['glow', 'outer', 'middle', 'core']) { const im = imA(n); if (!ok(im)) continue; const r = OR[n] || [1, 1], a = Math.min(1, (r[0] + (r[1] - r[0]) * b) * (1 + .12 * ch)) * fade * mul;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(A.cx, A.cy); ctx.scale(A.rx, A.ry); ctx.rotate((RS[n] || 0) * Math.PI / 180 * Math.max(0, t - ARR.t0));
      const g = 1 + .32 * ch + .16 * fl; if (g > 1.01) ctx.filter = 'brightness(' + g.toFixed(3) + ')';
      ctx.drawImage(im, -1, -1, 2, 2); ctx.restore(); }
    ctx.restore(); }
  function draw564(u, st) { const j = HZ(u), t = nowR(), c = u._c564; const hk = t - j.sway, sway = hk >= 0 && hk < .6 ? Math.sin(Math.PI * hk / .6) : 0;
    let k, fi;
    if (c && t >= c.t0 && t - c.t0 < R564.meta.clips[c.k].n / 24) { k = c.k; fi = (t - c.t0) * 24; }
    else if (c && t < c.t0) { k = 'charge'; fi = Math.min(11, (t - c.w) * 24); }   // 起手前那一小段：先收势蓄力
    else if (st === 'smirk') { j.ch = j.ch || t; k = 'charge'; fi = Math.min(11, (t - j.ch) * 24); }
    else { j.ch = 0; k = 'idle_loop'; const n = R564.meta.clips.idle_loop.n; fi = (t * 24) % n; }   // 原来写死 % 16：R569 起待机展开成 36 帧，只放了前 16 帧就跳回，也是卡的原因之一
    drawArray(k, fi); blit64(k, fi, sway); }
  // 进第三阶段时放：等最多 wait 秒没下完就不放（直接换形态）；放的这 7 秒战斗停着，她的本体整个换成序列
  // 12-05 作者「挺连贯但说不上哪里不对，细细检查」：二转三「噔」的红闪退掉后，要等约 0.9 秒过场才开始——这段又露出彩色的二阶段画面和顶栏，过场第 2 帧一下变黑白，像跳了一下。
  //   → 「噔」一响就把画面压成暗红黑白、收起顶栏，一直压到过场开播后第 3 帧（那时过场自己已经是黑白死寂），再 0.15 秒退掉：从「噔」到死寂一气呵成
  function p3Bridge(b) { const t0 = nowR(); if (b) { if (b._p3h0 === undefined) b._p3h0 = b._cineHide; b._cineHide = 1; }
    addFx({ life: 6, layer: 1, draw() { const t = nowR() - t0; let k = Math.min(1, t / .22); if (TURN && TURN.t0) { const u = nowR() - TURN.t0 - 3 / 24; if (u > 0) k *= Math.max(0, 1 - u / .15); if (u > .15) return; } else if (t > 4) { if (b && b._p3h0 !== undefined && !TURN) { b._cineHide = b._p3h0; b._p3h0 = undefined; } return; }
      if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 1280, 720); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(118,138,140)'; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); } }); }   /* 色调跟过场开头的青灰死寂对上 */
  async function playP3Turn(e, b, wait = 2, onT) { try { if ((!R564_OFF && r564ok()) || OLDBUD()) p3Bridge(b); } catch (er) {} const QN = P3SEQ(); try { seqLoad(QN); } catch (er) {} await until(() => seqReady(QN), Math.min(wait, 1.5)); const nw = NWP3() && seqReady(QN); const Q = nw ? QN : R559;   // R573 到了就用新的（首帧接光树、终帧和 R559 同一配准），否则照旧
    if (!nw) { try { seqLoad(R559); } catch (er) {} await until(() => seqReady(R559), wait); if (!seqReady(R559)) return false; }
    if (ZS !== .68 || DX !== 0) { zTo(.68, 0, .8); await until(() => !ZTW, 2); }
    if (!nw && r564ok()) { TURN = { e, t0: nowR(), seq: R564.B }; await until(() => nowR() - TURN.t0 >= 1, 3); TURN = null; }
    let QP = Q; if (nw && e._absK) { QP = P3COMP(e._absK); if (!QP._k) e._absK = 0; }   // R614：吸几只就插几段
    const dur = QP.meta.n / QP.meta.fps; e._p3seq = 1; TURN = { e, t0: nowR(), seq: QP }; const hide0 = b && (b._p3h0 !== undefined ? b._p3h0 : b._cineHide); if (b) { b._p3h0 = undefined; b._cineHide = 1; } bgDim(TURN.t0, dur + .3, .2);
    if (nw) { seqTop(QP, TURN.t0, dur); setTimeout(() => markSeen(QN), dur * 1000); }
    if (QP._k) (e._absL || []).forEach((u, i) => absorbFx(e, b, u, i, TURN.t0));
    // 作者 12-05 04:27：被吸时要癫狂、要骂她——两只首领在花苞收拢、根须缠上来时就开始哭喊咒骂（两个人叠在一起更乱），到血苞炸开那一记被硬生生掐断
    // 作者 12-05 05:25：两个人叠在一起很乱、节奏搭不上 → 五版试听（localStorage gx_absvo=1～5，0 = 不配）：每只首领只在「轮到吸它」的那一秒前后说一句短的，按顺序、不叠；血苞炸开一记全部掐断
    //   1 只有抽气闷哼  2 一声短喊（梦仆「娘娘——！」梦傀「不要……」）  3 求饶（「娘娘……饶命……」「我还……想做梦……」）  4 梦仆闷哼、梦傀痴语「能回到娘娘身体里……真好……」  5 两个都心甘情愿（「娘娘……拿去吧……」「能回到娘娘身体里……真好……」）
    // 作者 12-05 05:39：台词太短、人还站着就开口 → 换成长句（abp_l* 梦仆、abk_l* 梦傀），每只在「它被拖进花苞」那一刻（本段 F11）才开口；一句说完下一句再接，不叠；血苞炸开后半秒收掉
    //   五版（localStorage gx_absvo）：1 梦傀「还没梦完」+ 梦仆「您的食物」  2「您说过」+「还能替您做事」  3「好冷」+「您的食物」  4「您说过」+「您的食物」  5「好冷」+「还能替您做事」；0 = 不配
    const ABSV = { 1: { pu: 'abp_l3', kui: 'abk_l1' }, 2: { pu: 'abp_l2', kui: 'abk_l2' }, 3: { pu: 'abp_l3', kui: 'abk_l3' }, 4: { pu: 'abp_l3', kui: 'abk_l2' }, 5: { pu: 'abp_l2', kui: 'abk_l3' } },   /* 06:50 句中长停顿再收紧；两只都吸时后一只只剩约 4.3 秒，五版都挑说得完的搭配 */
      ABSD = { abp_l1: 5.49, abp_l2: 4.26, abp_l3: 2.85, abk_l1: 4.94, abk_l2: 3.76, abk_l3: 3.92 };
    if (QP._k && window.R474NY && R474NY.mvo) { const L = e._absL || [], SN = QP._n || 24, Z = ABSQ(), hit = (140 + SN * QP._k) / 24; let v = 4; try { const q = localStorage.getItem('gx_absvo'); if (q != null && q !== '') v = +q; } catch (er) {}
      const V = ABSV[v]; let at = 0;
      L.forEach((u, i) => { const k = V ? (u._ny === 'meng_pu_shou' ? V.pu : u._ny === 'meng_kui_shou' ? V.kui : null) : null; if (!k) return; const t = Math.max((ABS_AT + SN * i + Z.drag) / 24, at); if (t > hit - 1) return; at = t + ABSD[k] + .12; setTimeout(() => { try { if (TURN) R474NY.mvo(k); } catch (er) {} }, t * 1000); });
      setTimeout(() => { try { R474NY.mvoStop && R474NY.mvoStop(); } catch (er) {} }, (hit + .5) * 1000); }
    try { if (onT) onT(TURN.t0); await until(() => nowR() - TURN.t0 >= dur, dur + 3); return true; }
    finally { TURN = null; if (b) b._cineHide = hide0; e.x = FOOT[0]; e.y = FOOT[1]; } }
  const TURN_DUR0 = wallOf(M.turn.dur);
  let TURN_DUR = TURN_DUR0;
  function bgDim(t0, dur, peak = .3) {   // 只压背景（fx 第 0 层画在背景之上、人物之下），缓进缓出
    return addFx({ life: dur + 2.5, layer: 0, draw() { const t = nowR() - t0, a = peak * sm(t / .6) * (1 - sm((t - dur + .8) / .8)); if (a <= .004) return; ctx.save(); ctx.fillStyle = `rgba(16,2,8,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }); }
  // 作者 12-04 06:20：一转二不能无缘无故召这么多 —— 先说话（觉得他们难缠，才唤醒满园的人），变完还要放狠话。配音 r577/jh_pre.mp3、jh_post.mp3（小云雀，参考她本人 jh_meet 的嗓音）
  const JH_LINES = { absorb: { src: 'r614/jh_absorb.mp3?v=1', dur: 3.9, subs: [[0, '……都回来吧。你们的梦，本就是我的。', 4.2, 'pre2']] }, pre1: { src: 'r577/jh_pre1.mp3?v=3', dur: 2.4, text: '嘶……还真有点难缠。', subs: [] }, pre: { src: 'r577/jh_pre.mp3?v=9', dur: 4.73, subs: [[0.3, '都醒醒——有人闯园，要坏你们的好梦！', 4.3, 'pre2']] },   // 作者 18:01「配音怎么换了，之前的就很好」：「都醒醒」用回作者通过的 pre_d 原录音（jh_pre_v6 后半，一字不动）；「难缠」一句按原嗓子重录 p1_n   // 作者 17:27 / 17:37：照魔族高手那一战——挨了一下，立绘对话说「难缠」（这时还是一阶段的普通战斗曲，不停、不切）；对话完变凶「都醒醒」，这一刻才切首领战曲、从高潮燃起来。同一条录音（pre_k）在两句中间的停顿处分成两段   // 作者 16:58：半血那一下吃痛、不耐烦——「嘶……还真有点难缠。」（pre_k 整条不剪，jh_meet_4 声纹距离 40.6）   // 作者 14:02–14:30：音色参考开战前剧情（jh_meet_4）、加重特效、改掉翻译腔；「都醒醒」要有气势 → 重录放声厉喝那条（音高上沿 605 Hz）。整段一口气录、不剪
    post: { src: 'r577/jh_post.mp3?v=6', dur: 8.9, subs: [[0, '满园的梦……都在这儿了！', 3.4, 'post1'], [4.2, '——下一个，轮到你们！', 2.7, 'post2', '#ff7a7a', 40]] } };   // 作者 14:30：结尾要有笑声 →「轮到你们！」后面接一串狂笑（同一条录音里，6.9 秒起）
  const JHA = {}, KA = {}; function jhPreload() { try { for (const k of ['jh_rumeng_hit', 'jh_huazang_hit']) if (!KA[k]) { KA[k] = new Audio('r481/sfx/' + k + '.mp3'); KA[k].preload = 'auto'; } } catch (er) {} try { bubIm('dream_bubble_9slice'); bubIm('dream_bubble_tail'); } catch (er) {} try { if (window.JHV && JHV.old && !KA.crowd) { KA.crowd = new Audio('r616/crowd.mp3?v=1'); KA.crowd.preload = 'auto'; } } catch (er) {} try { if (!R580.au) { R580.au = new Audio(R580.sfx); R580.au.preload = 'auto'; } } catch (er) {} for (const k in JH_LINES) if (!JHA[k]) try { JHA[k] = new Audio(JH_LINES[k].src); JHA[k].preload = 'auto'; } catch (er) {} }
  // 作者 06:40「加点代码特效」：只用发光、压暗四角、闪、震，不画任何东西
  function jhFx(kind, dur) { const t0 = nowR(), cx = FOOT[0] + 10, cy = FOOT[1] - 220;
    const glow = (d, r0, rgb, peak, layer = 0) => addFx({ life: d + 1.5, layer, draw() { const t = nowR() - t0, a = peak * sm(t / .35) * (1 - sm((t - d + .5) / .5)) * (.82 + .18 * Math.sin(t * 6.5)); if (a <= .004) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, r0); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2); ctx.restore(); } });
    const vig = (d, peak, rgb = '110,0,14') => addFx({ life: d + 1.5, layer: 2, draw() { const t = nowR() - t0, a = peak * sm(t / .4) * (1 - sm((t - d + .6) / .6)); if (a <= .004) return;
      ctx.save(); const VW = 1280, VH = 720, g = ctx.createRadialGradient(VW / 2, VH / 2, VH * .32, VW / 2, VH / 2, VW * .72); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); ctx.restore(); } });   // 这个文件里 H 是 R370_H（不是画布高），所以写死 1280×720
    try {
      if (kind === 'pre1') { glow(dur, 260, '255,40,60', .32); S.shake = Math.max(S.shake || 0, 3); }
      else if (kind === 'pre2') { glow(dur, 360, '255,30,70', .42); vig(dur, .55); setTimeout(() => { try { S.flash = .22; S.flashColor = '#5a0010'; S.shake = 7; } catch (er) {} }, (dur - .6) * 1000); }
      else if (kind === 'ka') { glow(dur, 470, '255,50,70', .78); vig(dur, .6); }
      else if (kind === 'post1') { glow(dur, 400, '255,150,90', .42); vig(dur, .32, '90,10,0'); S.shake = Math.max(S.shake || 0, 4); }
      else if (kind === 'post2') { S.shake = 16; S.flash = .45; S.flashColor = '#8a0012'; glow(dur, 420, '255,20,40', .5); vig(dur, .72); }
    } catch (er) {} }
  function jhSay(k, y) { const L = JH_LINES[k]; jhPreload(); if (y == null) y = FOOT[1] - 330;
    try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) && localStorage.getItem('r227_vo_off') !== '1') { const a = JHA[k]; a.currentTime = 0; a.volume = .95; a.play().catch(() => {}); } } catch (er) {}
    for (const [t, s, life, fx, col, size] of L.subs) setTimeout(() => { try { if (fx) jhFx(fx, life); } catch (er) {} try { floatText(FOOT[0] + 40, y, s, col || '#ffd9c0', size || 32, life); } catch (er) {} }, t * 1000);
    return L.dur; }
  // gx_hzv 1/2（老版画面）：一转二也配上开战前那副嗓子——半血挨一下「嘶……还真有点难缠。」→「咔」二阶段曲从高潮切进 →「都醒醒——」和 R557 血仆爬出一起起 → F123 盛放正落在曲子重拍 → 变完「满园的梦……都在这儿了！——下一个，轮到你们！」接狂笑
  async function playTurnOld(e, b, inner) { const C = window.JHV.c; let h0 = b ? b._cineHide : undefined;
    try { e._turnVo = 1; S.shake = 26; S.flash = .7; S.flashColor = '#5a0010'; playSnd('sfx_ult', .9); e.hurt = 1; setTimeout(() => { try { e.hurt = 1; } catch (er) {} }, 450); } catch (er) {}
    if (b) b._cineHide = 1; jhPreload(); r557load(); await until(() => false, .7);
    const tp1 = nowR(); try { const pr = window.say('绛蘅', JH_LINES.pre1.text); jhSay('pre1'); jhFx('pre1', JH_LINES.pre1.dur); await pr; } catch (er) {} await until(() => nowR() - tp1 >= JH_LINES.pre1.dur + .25, 5);
    await until(() => r557ready(), 2); await until(() => !!(e._oc = OCOMP()), 6);
    const KAT = .33, ka = () => { try { S.flash = .6; S.flashColor = '#ff1a3a'; S.shake = 20; jhFx('ka', .8); if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode))) for (const [k, v] of [['jh_rumeng_hit', .95], ['jh_huazang_hit', .7]]) { const A = KA[k] || (KA[k] = new Audio('r481/sfx/' + k + '.mp3')); A.currentTime = 0; A.volume = v; A.play().catch(() => {}); } } catch (er) {}
      try { const L = window.BGM_LIB && BGM_LIB.tracks[C.p2]; if (L) L.vol = .8; BGM29.play(C.p2, { at: C.ka, fin: .04, fout: .25 }); } catch (er) {} };
    let r; e._osay = 1;
    if (e._oc) {   // R616 拼接版：她一开口「都醒醒——」就抬手施法；手按到地上那一下（F008）「咔」、二阶段曲从高潮切进；R616 F54/F66 两声心跳；R557 F123 盛放落在曲子 6 小节后的重拍（N7 52.94 / N10 ≈80.6）
      jhSay('pre', FOOT[1] - 300); const OQ = e._oc, ot0 = nowR(); const p = playTurn0(e, b, false, inner); setTimeout(ka, KAT * 1000);
      // 作者 12-07 01:55：新版一转二里梦游人的声音（原录音，不改）全部放进老模型这版：她「都醒醒……好梦！」说完（5.0 秒），人群「谁敢搅娘娘的梦——！」；7.2 秒起被吸进去的魂齐喊「入梦者——不得归——！」一直喊到盛放
      try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) && localStorage.getItem('r227_vo_off') !== '1') { const A = KA.crowd || (KA.crowd = new Audio('r616/crowd.mp3?v=1')); A.currentTime = 0; A.volume = 1; A.play().catch(() => {}); } } catch (er) {}
      try { bigShout(OQ, ot0 + 5.05, '谁敢搅娘娘的梦——！', 2.0, 150, 44); bigShout(OQ, ot0 + 7.2, '入梦者——不得归——！', 2.85); setTimeout(() => { try { if (TURN && TURN.seq === OQ) S.shake = Math.max(S.shake || 0, 7); } catch (er) {} }, 7200); } catch (er) {}
      setTimeout(() => { try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode))) { const A = KA.heart || (KA.heart = new Audio('r616/heart.mp3?v=1')); A.currentTime = 0; A.volume = .9; A.play().catch(() => {}); } } catch (er) {} }, ((72 + 53) / 24 - .35) * 1000);
      try { r = await p; } finally { e._osay = 0; e._oc = null; } }
    else { ka(); await until(() => false, Math.max(.3, C.hit - C.ka - 123 / 24)); jhSay('pre', FOOT[1] - 300); try { r = await playTurn0(e, b, false, inner); } finally { e._osay = 0; } }
    const d = jhSay('post', FOOT[1] - 330), tq = nowR(); if (b) b._cineHide = h0; await until(() => nowR() - tq >= 6.9, 9);
    return r; }
  async function playTurn(e, b, demo, inner) {
    if (!demo && inner && window.JHV && JHV.old && !r564ok()) return playTurnOld(e, b, inner);
    const say = !demo && !!inner && r564ok() && !!R577.meta;   // 只在新版一转二（R577）里说：变之前一句、变完一句狠话
    let h580;
    if (say) { try { e._turnVo = 1; } catch (er) {} try { S.shake = 26; S.flash = .7; S.flashColor = '#5a0010'; playSnd('sfx_ult', .9); e.hurt = 1; setTimeout(() => { try { e.hurt = 1; } catch (er) {} }, 450); } catch (er) {} try { R474NY.load('meng_kui_shou'); R474NY.load('meng_pu_shou'); } catch (er) {}   /* 作者 16:58：半血那一下她要像真挨了一下（受击晃身，用 R472 的受击帧），带点不耐烦；顺手先下变身后要召的两只首领 */   // 作者 14:59「一转二转的时候寡淡、莫名其妙」：学二转三，触发那一刻先「噔」一下（同一记爆音 + 震屏 + 暗红闪），顶栏也趁闪光收起；停 0.7 秒她再开口   // 作者 08:27「背景里还有老版的配音」：r473 换形态那句（「……竟还不肯睡？也罢……」）新版不再放，台词由这里的 jh_pre / jh_post 说
      h580 = b ? b._cineHide : undefined; if (b) b._cineHide = 1;   // 顶栏在她开口时就收起（原来在红光入地那一刻才收，像突然切了画面）
      jhPreload(); try { seqLoad(R580); seqLoad(R577); genLoad(R577); } catch (er) {} await until(() => false, .7);
      const tp1 = nowR(); try { const pr = window.say('绛蘅', JH_LINES.pre1.text); jhSay('pre1'); jhFx('pre1', JH_LINES.pre1.dur); await pr; } catch (er) {} await until(() => nowR() - tp1 >= JH_LINES.pre1.dur + .25, 5);   // 立绘对话（音乐停着），点一下她才变凶；点得快也等她把这句说完、停一拍
      const KA_GAP = .47, tk = nowR(), tR577 = tk + KA_GAP + JH_LINES.pre.dur;   // 作者 18:19「中间要咔一下，然后再准备变身」：对话完先「咔」——脆响 + 红闪 + 震屏 + 她身上一亮，首领战曲就在这一下燃起来（落在曲子 43.15 秒那一记鼓上，最重一记仍对 F265「嘣」）；停半拍再喊「都醒醒」
      try { S.flash = .6; S.flashColor = '#ff1a3a'; S.shake = 20; jhFx('ka', .8); if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode))) for (const [k, v] of [['jh_rumeng_hit', .95], ['jh_huazang_hit', .7]]) { const A = KA[k] || (KA[k] = new Audio('r481/sfx/' + k + '.mp3')); A.currentTime = 0; A.volume = v; A.play().catch(() => {}); } } catch (er) {}
      try { const Q = R577; if (Q.bgm && window.BGM29 && BGM29.play) { const L = window.BGM_LIB && BGM_LIB.tracks[Q.bgm.k]; if (L && Q.bgm.vol) L.vol = Q.bgm.vol; BGM29.play(Q.bgm.k, { at: Math.max(0, Q.bgm.hit - (tR577 - nowR()) - 264 / 24), fin: .04, fout: .25 }); } } catch (er) {}
      R577._bgmPre = true; await until(() => nowR() - tk >= KA_GAP, 1);
      const d = jhSay('pre', FOOT[1] - 300), t = nowR();
      R577._bgmPre = true; const bgmGo = () => { try { const Q = R577; if (Q.bgm && window.BGM29 && BGM29.play) { const L = window.BGM_LIB && BGM_LIB.tracks[Q.bgm.k]; if (L && Q.bgm.vol) L.vol = Q.bgm.vol; const at = Math.max(0, Q.bgm.hit - (d - (nowR() - t)) - 264 / 24); try { const A = AUD.bgm && AUD.bgm.a; if (AUD.bgmName === Q.bgm.k && A && !A.paused && Math.abs(A.currentTime - at) < .35) return; } catch (er) {} BGM29.play(Q.bgm.k, { at, fin: .06, fout: .3 }); } } catch (er) {} };
      // 首领战曲已在上面「咔」那一下起了（r556 进二阶段时不再先起这首，见 holdBgm）   // 从她开口就是首领战曲高潮，最重一记照样落在 F265「嘣」。晚 0.9 秒再切：r556 进二阶段那一下也在同一刻切这首（交叉淡化要 0.4 秒），同时切两次会把曲子整个停掉（07:46 实录里过场全程没音乐）
      const a580 = Math.max(.3, d - (R580.meta ? R580.meta.n / R580.meta.fps : 3));   // R580 正好在她说完时放完、接上 R577（台词变长不留定格）
      await until(() => nowR() - t >= a580, a580 + 1);
      if (R580.meta && seqReady(R580)) { const dur = R580.meta.n / R580.meta.fps;
        TURN = { e, t0: nowR(), demo: false, seq: R580 }; bgDim(TURN.t0, dur + .9, .3); seqTop(R580, TURN.t0, dur);
        try { if (!(typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode))) { const a = R580.au || (R580.au = new Audio(R580.sfx)); a.currentTime = 0; a.volume = .9; a.play().catch(() => {}); } } catch (er) {}
        await until(() => nowR() - TURN.t0 >= dur, dur + 1); }   // 不清 TURN：下面 R577 马上接上（这一两帧停在 F072，和 R577 F001 几乎一样）
      await until(() => nowR() - t >= d, d + 1); }
    const r = await playTurn0(e, b, demo, inner);
    if (b && h580 !== undefined) b._cineHide = h580;   // R577 收尾按它起头时的值还原（那时已被 R580 设成 1），这里还原成 R580 之前的
    if (say && R577._t0 != null) { const tEnd = R577._t0 + 291 / 24 + JH_LINES.post.dur, t2 = R577._t0 + 291 / 24 + JH_LINES.post.subs[1][0]; let L2 = null;
      const sp = (async () => { await until(() => nowR() >= t2, 9); try { if (window.R556 && R556.openShou && b) L2 = await R556.openShou(e, b, true); } catch (er) {} try { if (L2 && L2.length && window.R474NY && R474NY.mvo) { setTimeout(() => { try { if (L2.some(u => u.alive && u._ny === 'meng_pu_shou')) R474NY.mvo('mps_start'); } catch (er) {} }, 900); setTimeout(() => { try { if (L2.some(u => u.alive && u._ny === 'meng_kui_shou')) R474NY.mvo('mks_start'); } catch (er) {} }, 3400); } } catch (er) {} })();   /* 作者 12-05 04:23「全部放进去」：两只首领一出场就各报一句（她们是另外两个人，可以压在她的笑声上） */   // 作者 17:00：花冢一成形就召梦仆首领 + 梦傀首领——落在她喊「——下一个，轮到你们！」那一下
      await until(() => nowR() >= tEnd, 9); await sp;   // 狠话说完再开打
      if (L2 && L2.length) await until(() => { const A = JHA.post; return !A || A.ended || A.paused || nowR() >= tEnd + 3.2; }, 6);   // 等她笑完再放（狂笑尾巴约 2.6 秒，别和梦傀首的喊声叠在一起）
      try { if (L2 && L2.length && R556.shouAoe) await R556.shouAoe(b, L2); } catch (er) {} }   // 两只一出场先各放一次全体大招
    return r; }
  async function playTurn0(e, b, demo, inner) {
    loadAll(); await until(() => tlReady(M.turn), 3);
    r564load(); if (!R564_OFF) await until(() => r564ok(), 3); const v = r564ok();
    const QT = R577.meta ? R577 : R575.meta ? R575 : R572; try { seqLoad(QT); if (QT.gen) genLoad(QT); } catch (er) {} if (v) await until(() => seqReady(QT), 4); const nw = v && seqReady(QT);
    if (!nw) r557load(); if (!v) await until(() => r557ready(), 1.5); const fb = !nw && r557ready(); TURN_DUR = nw ? QT.meta.n / QT.meta.fps : v ? R564.T.meta.n / 24 : fb ? R557.meta.n / R557.meta.fps : TURN_DUR0;
    const OC = e._osay && fb ? e._oc : null; if (OC) TURN_DUR = OC.meta.n / 24;   // gx_hzv 老版：R580 + R616 + R557 后半
    TURN = { e, t0: nowR(), demo, fb: fb && !OC, seq: OC || (nw ? QT : v ? R564.T : null), bloom: OC ? OC.bloom : nw ? QT.bloom : 0 }; if (OC) seqTop(OC, TURN.t0, TURN_DUR); if (nw) { ARR.t0 = TURN.t0 + TURN_DUR; seqTop(QT, TURN.t0, TURN_DUR); try { (QT.gen === 2 ? genRun577 : genRun)(QT, b, e, TURN.t0); } catch (er) {} setTimeout(() => markSeen(QT), TURN_DUR * 1000); } if (demo) { try { R473.vo('jiangheng_turn'); } catch (er) {} } const hide0 = b && b._cineHide; if (b) b._cineHide = 1; bgDim(TURN.t0, TURN_DUR + .3);
    try { let r = true;
      if (inner && nw && QT === R577) {   // R577：换形态那一手（闪白、震屏、粒子、「花冢」大字）挪到 F265「嘣」那一下一起炸；r421 的三句旧台词不再飘（她这次说的是「别急……一个一个来。」，在 vo 里）
        await until(() => nowR() - TURN.t0 >= 264 / 24, 13); const B = e._tw, L0 = B && B.turn; if (B) B.turn = []; try { r = await muted(inner); } finally { if (B) B.turn = L0; } }
      else if (inner && e._osay) { if (OC) await until(() => nowR() - TURN.t0 >= OC.bloom, 13); const B = e._tw, L0 = B && B.turn; if (B) B.turn = []; try { r = await muted(inner); } finally { if (B) B.turn = L0; } }   // 作者 21:21「后面的还没出现前面就出现了」：开头和她平时的样子交叉淡化时，底下那张已经被换成了花冢 → 换形态那一手等到花冢长成（R557 F151）才做   // gx_hzv 老版：她这次是真开口说的，r421 那三句飘字不再出
      else if (inner) r = await muted(inner);
      await until(() => nowR() - TURN.t0 >= TURN_DUR + .25, 12); return r; }
    finally { TURN = null; if (b) b._cineHide = hide0; e.x = FOOT[0]; e.y = FOOT[1]; e.h = r564ok() && formOf(e) === 'f2' ? 520 : BODYH[formOf(e)]; e._ps = null; } }   // 过场的最后一件就是花冢定稿：接上平时那张，不再交叉淡入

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
      if (e) { await until(() => e._hz && e._hz.diss, 1.5); const D = e._hz && e._hz.diss; if (D) await until(() => nowR() - D.t0 >= 1.4, 5); }   /* 12-05 作者说整场有不连贯的地方：她散掉以后空场 3 秒才出遗言 → 散到一半就开口，遗言配着她消散 */ } catch (er) {}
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
    const f = formOf(u), j = HZ(u), [x, y] = [u.x + (u.ox || 0) + (f === 'f2' && !u._p3 ? DX : 0), u.y + (u.oy || 0)], [glow, p0] = GLOW[st] || GLOW.normal;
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
  try { fetch('r560/meta.json?v=2').then(r => r.json()).then(j => { R560.meta = j; }).catch(() => {}); } catch (e) {}
  const q6 = n => R560.meta && R560.meta.sequences[n];
  const empty6 = r => !r || (r[2] <= 1 && r[3] <= 1);
  function im6(n, i) { const k = n + '|' + i; let im = R560.im[k]; if (!im) { im = R560.im[k] = new Image(); im.decoding = 'async'; im.src = 'r560/' + q6(n).webp_pattern.replace('%04d', String(i + 1).padStart(4, '0')) + '?v=2'; } return im; }
  function r560load() { const m = R560.meta; if (!m || R560.started) return; R560.started = true; const L = [];
    for (const [k, v] of Object.entries(m.sequences)) for (let i = 0; i < v.frame_count; i++) if (!empty6(v.rects_xywh_px[i])) L.push([k, i]);
    let j = 0; const run = generation, next = () => { if (run !== generation) return; for (let c = 0; c < 24 && j < L.length; c++, j++) im6(L[j][0], L[j][1]); if (j < L.length) setTimeout(next, 90); }; next(); }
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
  try { fetch('r561/meta.json?v=2').then(r => r.json()).then(j => { R561.meta = j; }).catch(() => {}); } catch (e) {}
  const q61 = n => R561.meta && R561.meta.sequences[n];
  function im61(n, i) { const k = n + '|' + i; let im = R561.im[k]; if (!im) { im = R561.im[k] = new Image(); im.decoding = 'async'; im.src = 'r561/' + q61(n).webp_pattern.replace('%04d', String(i + 1).padStart(4, '0')) + '?v=2'; } return im; }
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
    if (u._p3 && !u._p3seq && !u.__p3hold && nowR() - (u._p3t0 || (u._p3t0 = nowR())) < 4) { u.__p3hold = 1; const p3 = u._p3; u._p3 = 0; try { return drawUnit.apply(this, arguments); } finally { u._p3 = p3; u.__p3hold = 0; } }   // 12-05 老版实录：进三阶段那一刻到 R559 开播前有将近一秒先露出三阶段妖树（还带着顶栏）→ 变身放出来之前一律还画二阶段
    if (u.x !== FOOT[0] || u.y !== FOOT[1]) { u.x = FOOT[0]; u.y = FOOT[1]; }   // 按定稿说明的脚点摆（r421 换形态会挪她）
    const now = clkP(), st = state(u), j = HZ(u);
    if (u._ph2 && !TURN && !u._r849phase) {
      u._r849phase = true;
      for (const n of POSES.f1) if (!POSES.f2.includes(n)) {
        SRCC.delete(n); R846Memory.drop(IM[n]); delete IM[n];
      }
    }
    zTick(); if (formOf(u) === 'f2' && !u._p3 && !TURN && !HZ(u).zin) { HZ(u).zin = 1; zTo(ZT, DXT, 1.2); }
    if (TURN && TURN.e === u && TURN.seq && TURN.seq.xin && !u.__xin) { const xk = (nowR() - TURN.t0) / TURN.seq.xin; if (xk < 1) { const T0 = TURN; ctx.save(); ctx.globalAlpha *= 1 - sm(xk); TURN = null; u.__xin = 1; try { drawUnit(u); } catch (e) {} finally { TURN = T0; u.__xin = 0; ctx.restore(); } return; } }   // 过场开头：平时那张淡出（上面 seqTop 里过场那张同时淡入）
    if (TURN && TURN.e === u) { try { if (TURN.seq) { if (!TURN.seq.top) seqDraw(TURN.seq, nowR() - TURN.t0); return; } if (TURN.fb) { r557draw(nowR() - TURN.t0); return; } const tl = tlOf(nowR() - TURN.t0); zAt(turnZ(tl), () => drawTL(M.turn, tl)); } catch (e) {} return; }
    if (st === 'defeat' || j.diss) { const D = dissStart(u), t = nowR() - D.t0; if (t > 4) return;
      if (u._p3 && r560ok()) { if (t < 2.05) drawP3Defeat(u, t); return; }
      if (formOf(u) === 'f2' && !u._p3 && r564ok()) { if (t < 2.05) blit64('defeat', t * 24); return; }   // R560 残忍形态的死亡：血囊爆开、干尸坠地、主干断裂化灰（48 帧）
      try { zAt(ZS, () => drawTL(M.diss, t)); if (t < .4) { const C = src(D.from); if (C && ok(C.im) && !/idle$/.test(D.from)) { ctx.save(); ctx.translate(FOOT[0], FOOT[1]); ctx.scale(ZS, ZS); ctx.translate(-FOOT[0], -FOOT[1]); ctx.globalAlpha *= 1 - sm(t / .4); const fr = C.fr; ctx.drawImage(C.im, u.x + fr[5] * C.sc, u.y + fr[6] * C.sc, fr[3] * C.sc, fr[4] * C.sc); ctx.restore(); } } } catch (e) {}
      return; }
    if (u.hurt > .85 && now - j.lastHurt > .35) { j.lastHurt = now; if (formOf(u) === 'f1') PO.hit(u, now); else j.sway = nowR(); }
    if (formOf(u) === 'f2' && u._p3 && !u._p3seq && !R564_OFF && r564ok() && nowR() - (u._p3t0 || (u._p3t0 = nowR())) < 4) { u.h = 520; try { draw564(u, st); } catch (e) {} return; }   // 作者 12-04 20:17：「一定是转完之后才会出现 P 三建模」——进三阶段那一刻 r556 先把 _p3 置上，过场还没开始（镜头推近约 0.9 秒）就闪出残忍形态再跳回光树，这是不对的：过场开始前照旧画二阶段的光树（最多 4 秒，过场没放成才直接换）。15:43 我误以为作者要这一闪而加回来过，别再加
    if (formOf(u) === 'f2' && !u._p3 && r564ok()) { u.h = 520; try { draw564(u, st); } catch (e) {} return; }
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
  async function p3fx(e, k) { p3load(); CAST6 = nowR(); if (!M.fx[k]) return null; await fxIdle(); await ensureFx(k, 6); const X = move(e, k, { zs: 1 }); return X; }
  window.R486HZ = { oldTurnBgm: () => { try { return !!(window.JHV && JHV.old && !r564ok() && R557.meta); } catch (er) { return false; } }, p3K, absN: () => ABSQ().n, p3Eye: (e) => { try { return P3EYE() + ABSQ().n * ((e && e._absK) || 0); } catch (er) { return 140; } }, holdBgm: () => { try { return ON() && !!R577.meta && r564ok(); } catch (e) { return false; } }, nk2At: () => { try { if (!ON() || !R577.meta || !r564ok()) return null; return Math.max(0, R577.bgm.hit - (JH_LINES.pre.dur - .9) - 264 / 24 - 1.62); } catch (e) { return null; } }, jhFx: (k, d) => jhFx(k, d), jhSay: k => jhSay(k), newOk: () => r564ok() && seqReady(R577) && seqReady(R573), newLoad: () => { try { r564load(); seqLoad(R577); genLoad(R577); seqLoad(R573); } catch (e) {} }, f2tf: () => ({ s: ZS / .68, dx: DX }), blood61, lock61, r561ok, kill6, r560ok, weak: e => { WEAK6 = nowR(); }, devour, p3fx, p3Ready, p3load, playP3Turn, p9Ready, R559, on: ON, set, owns, body, demo, fiveDemo, turnDemo, playTurn, drawTL, M, TT, loadAll, poseReady, fxReady, ensureFx, state: () => ({ TURN, FXEND, MUTE }) };
})();
