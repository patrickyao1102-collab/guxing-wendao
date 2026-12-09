// ================= R503 · 悬剑台开阵入塔 / 回程落地演出（只进测试版）=================
// 作者 11-29 23:02：入口挪到演武广场悬剑台（r502）以后「细化这个任务」。原来点了守剑长老「进万妖塔」直接黑屏切荒原，
//   设定「阵纹是门、悬剑是锁」画面上一点没有。这里补一段开阵演出：
//   1. 长老说完「站到阵纹里来」，叶孤星和同伴走上台，在悬剑正前方站成一排，面朝悬剑；
//   2. 长老掐剑诀（Codex R503 素材 D，到货前长老不动）；
//   3. 阵纹从外圈往里亮起（A_ignite → A_open）、悬剑苏醒（B_wake → B_loop）；
//   4. 外圈升起光幕罩住整座台（C_rise），最满那一帧人被带走，光被吸回悬剑（C_take）；淡白，切塔下荒原。
//   回程：荒原法坛「回演武广场」落在悬剑正前方（不再落在石阶顶），悬剑一闪、光幕撑开把人送回（C_arrive），阵纹余光熄掉（A_fade）。
//   第二次起只放短版（不走 A_ignite / B_wake 的完整一遍）。
// 素材：Codex R503（towergate/ 图集；没载完的那段不画，演出照走）。
//   到货后把帧拼成横排图集放进 towergate/，在 SEQ 里登记 { n: 帧数, fps, cols, w, h, ax, ay, layers: ['back','front'] }，
//   w/h/ax/ay 都是游戏里的显示尺寸（Codex 画的是 2 倍，图集按 1 倍或 2 倍存都行，scale 写在 s 里）。
(function () {
  if (!window.TOWER || !window.R502 || typeof TMAPS === 'undefined' || !TMAPS.tj_front) return;
  const MAP = 'tj_front', WASTE = 'wyt_base';
  const RING = [2720, 1250];      // 阵纹圆心（地面图 cx2/g_tj_front.webp 上量的）
  const SWORD = [2720, 1330];     // 悬剑物件锚点（index.html CXB2.tj_front floating_sword）
  // 站位：悬剑正前方、剑和石阶之间那一片台面（32px 碰撞格上都能站）
  const SPOT = [[2720, 1376], [2652, 1368], [2788, 1368]];   // 叶孤星居中，同伴左右
  const F = () => (S.flags = S.flags || {});

  // ---------- 帧动画 ----------
  // 每段：back 画在人物脚下（tileAmbientLow），front 画在人物上面（tileAmbientHigh）。
  // Codex R503（11-30 交付）帧表照 Codex 说明.md；图集已缩成 1 倍。第一版是金色，作者嫌厚重：白天先换成月白青辉、夜里淡金白玉（Claude 按 Codex 四套配色方案的色调从金色版调色，Codex 重新设计的光效到了再整套覆盖）。
  const A = { w: 640, h: 640, ax: 320, ay: 512, at: RING, layers: ['back', 'front'] }, B = { w: 320, h: 704, ax: 160, ay: 640, at: SWORD, layers: ['back', 'front'] }, C = { w: 640, h: 960, ax: 320, ay: 832, at: RING, layers: ['back', 'front'] };
  const SEQ = {
    A_ignite: { ...A, n: 30, fps: 20, cols: 25 }, A_open: { ...A, n: 24, fps: 16, cols: 24, loop: true }, A_fade: { ...A, n: 16, fps: 20, cols: 16 },
    B_wake: { ...B, n: 28, fps: 24, cols: 28 }, B_loop: { ...B, n: 24, fps: 24, cols: 24, loop: true },
    C_rise: { ...C, n: 16, fps: 20, cols: 16 }, C_take: { ...C, n: 24, fps: 20, cols: 24, peak: 9 }, C_arrive: { ...C, n: 20, fps: 20, cols: 20, peak: 8 },
    // R508（Codex 11-30「星宿回环」）只拿它新画的白色星环 / 星点 / 光柱一闪 / 飘散碎光，叠在原来这套阵纹、剑光、光幕上面
    // （作者 11-30 08:54：「之前那个剑跟阵面亮起的光芒挺明显、挺贴合……你结合一下」——原来的不换，新的加上去）
    S_open: { ...A, n: 24, fps: 16, cols: 25, loop: true, layers: ['front'], src: 'r508/A_open', g: 'S' }, S_fade: { ...A, n: 16, fps: 20, cols: 25, layers: ['front'], src: 'r508/A_fade', g: 'S' },
    S_rise: { ...C, n: 16, fps: 20, cols: 25, src: 'r508/C_rise', g: 'S' }, S_take: { ...C, n: 24, fps: 20, cols: 25, src: 'r508/C_take', g: 'S' }, S_arrive: { ...C, n: 20, fps: 20, cols: 25, src: 'r508/C_arrive', g: 'S' },
  };
  // 作者 11-30 09:35 看了离线对比不喜欢（「开阵特效你怎么结合成这样子了」）→ 默认关掉，还是原来那套；测试面板能开（gx_r508_mix=1）
  const PAIR0 = { A_open: 'S_open', A_fade: 'S_fade', C_rise: 'S_rise', C_take: 'S_take', C_arrive: 'S_arrive' };
  const MIX = () => { try { return localStorage.getItem('gx_r508_mix') === '1'; } catch (e) { return false; } };
  const PAIR = new Proxy({}, { get: (o, k) => MIX() ? PAIR0[k] : undefined });
  // 叠放次序（Codex 说明）：地面 → A 底 → C 后半圈 → B 后 → 地图上的剑 / 人物 → B 前 → A 前 → C 前半圈
  const ORDER = { back: ['A', 'C', 'S', 'B'], front: ['B', 'A', 'C', 'S'] };
  // 守剑长老掐剑诀（D）：整张人物图，脚底对准长老站的位置；放的时候把地图上的长老藏起来
  const DSEQ = { D_raise: { n: 12, fps: 18, cols: 12 }, D_hold: { n: 12, fps: 18, cols: 12, loop: true }, D_lower: { n: 10, fps: 18, cols: 10 } };
  const DW = 164, DH = 240;
  const IMGS = {};
  const ORDER_ = 0;
  // 白天 / 夜里两套光色（作者 11-30 07:12：「白天跟晚上用两套光效」）：白天月白青辉（towergate/），夜里淡金白玉（towergate/night/）
  const NIGHT = () => { try { return !!(window.TOD && TOD() === 'night'); } catch (e) { return false; } };
  const img = (id, ly) => { const v = NIGHT() ? 'night/' : '', k = v + ((SEQ[id] && SEQ[id].src) || id) + '_' + ly; if (IMGS[k] !== undefined) return IMGS[k]; IMGS[k] = null; const im = new Image(); im.onload = () => { IMGS[k] = im; }; im.src = 'towergate/' + k + '.webp?v=2'; return null; };
  const live = [];   // 正在放的 { id, t0, at, alpha }
  function play(id, o = {}) { const q = SEQ[id]; if (!q) return null; for (const ly of q.layers) img(id, ly); const e = { id, t0: performance.now(), at: o.at || q.at, alpha: o.alpha == null ? 1 : o.alpha }; live.push(e); if (PAIR[id] && !o.solo) { const s2 = play(PAIR[id], { at: o.at, alpha: o.alpha, solo: 1 }); if (s2) e.pair = s2; } return e; }
  function stop(e) { if (e && e.pair) stop(e.pair); const i = live.indexOf(e); if (i >= 0) live.splice(i, 1); }
  const durMs = id => SEQ[id] ? SEQ[id].n / SEQ[id].fps * 1000 : 0;
  function drawLayer(ly, now) { if (world.mapName !== MAP) return;
    const ord = ORDER[ly]; const L = live.slice().sort((a, b) => ord.indexOf((SEQ[a.id] && SEQ[a.id].g) || a.id[0]) - ord.indexOf((SEQ[b.id] && SEQ[b.id].g) || b.id[0]));
    for (const e of L) { const i = live.indexOf(e), q = SEQ[e.id]; if (!q) { live.splice(i, 1); continue; }
      let f = Math.floor((now - e.t0) / 1000 * q.fps); if (f >= q.n) { if (q.loop) f %= q.n; else { if (ly === 'front') live.splice(i, 1); continue; } }
      if (!q.layers.includes(ly)) continue; const im = img(e.id, ly); if (!im) continue;
      const s = q.s || 1, sw = q.w / s, sh = q.h / s;
      ctx.save(); ctx.globalAlpha *= e.alpha; ctx.drawImage(im, (f % q.cols) * sw, Math.floor(f / q.cols) * sh, sw, sh, e.at[0] - q.ax, e.at[1] - q.ay, q.w, q.h); ctx.restore(); }
    if (ly === 'front') drawElder(now); }
  // ---------- 长老掐诀 ----------
  const DIM = {}; const dimg = id => { if (DIM[id] !== undefined) return DIM[id]; DIM[id] = null; const im = new Image(); im.onload = () => { DIM[id] = im; }; im.src = 'towergate/' + id + '.webp'; return null; };
  let elderAnim = null;   // { id, t0, a }
  const elder = () => (world.actors || []).find(a => a.npc && a.npc.key === 'n_scholar');
  // R507 到了以后，掐诀改用 R507 的正面新形象（在长老本人身上换帧，不再藏人另画）；R507 没载到才退回 R503 的 D
  function elderPlay(id) { if (window.R507 && R507.ready()) { const ms = R507.play('n_scholar', id); if (ms) { elderAnim = { id, r507: 1 }; return ms; } }
    const a = elder(); if (!a || !DSEQ[id]) return 0; dimg(id); if (!dimg(id)) return 0; elderAnim = { id, t0: performance.now(), a }; a.hidden = true; return DSEQ[id].n / DSEQ[id].fps * 1000; }
  function elderStop() { if (elderAnim && elderAnim.r507) { try { R507.idle('n_scholar'); } catch (e) {} } else if (elderAnim && elderAnim.a) elderAnim.a.hidden = false; elderAnim = null; }
  function drawElder(now) { const e = elderAnim; if (!e || e.r507) return; const q = DSEQ[e.id], im = dimg(e.id); if (!im) return;
    let f = Math.floor((now - e.t0) / 1000 * q.fps); if (f >= q.n) f = q.loop ? f % q.n : q.n - 1;
    const sc = (window.R503 && R503.DSC) || .5, w = DW * sc, h = DH * sc;   // 地图上的人物按 160×240 帧缩一半画（drawActorT：80×120，脚底往下 4）
    ctx.drawImage(im, f * DW * (im.height / DH), 0, DW * (im.height / DH), im.height, e.a.x - w / 2, e.a.y + 4 - h, w, h); }
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (o => function (T, cam, now) { const r = o.apply(this, arguments); try { drawLayer('back', performance.now()); } catch (e) {} return r; })(tileAmbientLow);
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function (T, cam, now) { const r = o.apply(this, arguments); try { drawLayer('front', performance.now()); } catch (e) {} return r; })(tileAmbientHigh);

  // ---------- 小工具 ----------
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const snd = (k, v) => { try { playSnd(k, v); } catch (e) {} };
  const party = () => [world.player, ...(world.followers || [])];
  function hold(fs) { for (const f of fs) { f._r503f = f.follower; f._lc = 1; f.follower = null; } }      // 队友脱离跟随（主循环见 f._lc 就不管）
  function unhold(fs) { for (const f of fs) { if (f._r503f !== undefined) { f.follower = f._r503f; delete f._r503f; delete f._lc; } } }
  const setHidden = v => { for (const a of party()) if (a) a.hidden = v; };
  async function whiteOut(ms) { S.flashColor = '#fff7e2'; const t0 = performance.now(); while (performance.now() - t0 < ms) { S.flash = Math.min(1, (performance.now() - t0) / ms) + .05; await wait(16); } S.flash = 1.05; }

  // ---------- 配乐（小云雀 11-30，作者：「这两个配乐都好好听」）----------
  //   B 版 20 秒 → 开阵专用（lib_r503_kaizhen）；A 版 25 秒 → 留作激动人心的时刻（重大喜事、主角受人称赞等），先进配乐库（lib_r503_jiang），以后剧情要用直接调
  try { const lib = window.BGM_LIB && BGM_LIB.tracks, G = '开阵 / 激昂（小云雀 11-30）';
    if (lib) { if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.push(G);
      lib.lib_r503_kaizhen = { no: '阵1', name: '开阵（悬剑台入塔）', group: G, kind: 'bgm', file: 'r503/bgm/kaizhen.mp3', vol: .8, desc: '小云雀 Seed Audio 1.0 · 20 秒，古琴剑鸣起势、十五秒全奏爆发；悬剑台开阵演出用' };
      lib.lib_r503_jiang = { no: '阵2', name: '激昂（大喜事 / 受人称赞）', group: G, kind: 'bgm', file: 'r503/bgm/jiang.mp3', vol: .8, desc: '小云雀 Seed Audio 1.0 · 25 秒，第一版开阵曲；作者定为激动人心的时刻备用' }; } } catch (e) {}
  const KZ_AT = 8.5;   // 从第 8.5 秒放起：光幕升起那一下正好接上全奏爆发（第 15 秒前后）
  const music = () => { try { if (!(window.BGM29 && BGM_LIB && BGM_LIB.tracks.lib_r503_kaizhen)) return; BGM29.play('lib_r503_kaizhen', { at: KZ_AT, fin: .5 });
    // 第一次放时文件还没载完，seek 不生效：载到能 seek 了再跳到 KZ_AT（照 r481 seekWhenReady）
    let n = 0; const id = setInterval(() => { try { const a = AUD.bgm && AUD.bgm.a; if (++n > 60 || AUD.bgmName !== 'lib_r503_kaizhen') return clearInterval(id); if (a && a.readyState >= 1) { if (a.currentTime < KZ_AT - .6) a.currentTime = KZ_AT; clearInterval(id); } } catch (e) { clearInterval(id); } }, 50); } catch (e) {} };

  // ---------- 开阵入塔 ----------
  let BUSY = false;
  async function enterCine() { const first = !F().r503_seen; F().r503_seen = 1;
    const p = world.player, fs = (world.followers || []).slice(); world.locked = true; world.path = null; world.walkTarget = null;
    // 1. 走上台：先到石阶口中线，再上台站定（同伴各自走到左右）
    hold(fs);
    // 11-30 作者：从守剑长老那里进塔黑屏——人本来就站在台上时 moveActor 走 0 距离，tween(0 毫秒) 那一帧坐标算成 NaN，镜头跟着变 NaN 再也回不来。已经到了就不走
    const go = (a, x, y, spd) => { if (!a || Math.hypot(a.x - x, a.y - y) < 2) { if (a) { a.x = x; a.y = y; } return Promise.resolve(); } return moveActor(a, x, y, spd || 200); };
    await Promise.all([go(p, SPOT[0][0], Math.max(SPOT[0][1], Math.min(p.y, 1440))).then(() => go(p, SPOT[0][0], SPOT[0][1])),
      ...fs.slice(0, 2).map((f, i) => go(f, SPOT[i + 1][0], Math.max(SPOT[i + 1][1], Math.min(f.y, 1440)), 210).then(() => go(f, SPOT[i + 1][0], SPOT[i + 1][1], 210)))]);
    for (const a of party()) if (a) a.face = 'up';
    preload(); for (let k = 0; k < 40 && !allReady(); k++) await wait(100);   // 图集最多等 4 秒，没到的段跳过
    await wait(first ? 350 : 150);
    music();
    // 2. 长老掐剑诀
    const dr = elderPlay('D_raise'); if (dr) { await wait(dr); elderPlay('D_hold'); }
    // 3. 阵纹亮、悬剑醒
    snd('sfx_sword_ring', .8);
    if (SEQ.A_ignite && first) { play('A_ignite'); if (SEQ.B_wake) play('B_wake'); await wait(Math.max(durMs('A_ignite'), durMs('B_wake'))); }
    const aOpen = play('A_open'), bLoop = play('B_loop');
    S.shake = Math.max(S.shake || 0, 3); await wait(first ? 600 : 250);
    // 4. 光幕升起 → 最满那帧人走 → 光吸回剑里
    snd('sfx_charge', .7);
    if (SEQ.C_rise) { play('C_rise'); await wait(durMs('C_rise')); }
    let took = false;
    if (SEQ.C_take) { const q = SEQ.C_take; play('C_take'); await wait(q.peak / q.fps * 1000); setHidden(true); took = true; snd('sfx_beam', .8); await wait(durMs('C_take') - q.peak / q.fps * 1000); }
    if (!took) { snd('sfx_beam', .8); }
    stop(aOpen); stop(bLoop);
    if (elderAnim) { const dl = elderPlay('D_lower'); setTimeout(elderStop, dl || 0); }
    await whiteOut(took ? 260 : 520);
    setHidden(false); unhold(fs);
  }

  // ---------- 回程落地 ----------
  let ARRIVE = false;
  async function arriveCine() { const fs = (world.followers || []).slice(); world.locked = true;
    hold(fs); const p = world.player;
    p.x = SPOT[0][0]; p.y = SPOT[0][1]; fs.slice(0, 2).forEach((f, i) => { f.x = SPOT[i + 1][0]; f.y = SPOT[i + 1][1]; });
    for (const a of party()) if (a) a.face = 'down';
    if (SEQ.C_arrive) { const q = SEQ.C_arrive; setHidden(true); play('C_arrive'); snd('sfx_beam', .6); await wait(q.peak / q.fps * 1000); setHidden(false); await wait(durMs('C_arrive') - q.peak / q.fps * 1000); }
    else { S.flashColor = '#fff7e2'; S.flash = .55; snd('sfx_sword_ring', .5); }
    if (SEQ.A_fade) play('A_fade');
    await wait(350);
    // 队友重新跟上：给一条从主角往石阶方向的轨迹，他们从两边退到主角身后（不往剑那边挤）
    world.trail = []; for (let k = 0; k <= 60; k++) world.trail.push([p.x, p.y + k * 6, 'down']);
    unhold(fs); world.locked = false; }
  // 荒原法坛「回演武广场」→ 落点改到悬剑正前方，进图后放落地演出
  R502.HOME_AT = SPOT[0].slice(); R502.HOME[1] = SPOT[0][0] / 64 - .5; R502.HOME[2] = SPOT[0][1] / 64 - .8;
  goMap = (o => async function (name, c, r, face) { try { if (name === MAP && world && world.mapName === WASTE) ARRIVE = true; } catch (e) {} return o.apply(this, arguments); })(goMap);
  let PRE = ''; const preload = () => { const v = NIGHT() ? 'n' : 'd'; if (PRE === v) return; PRE = v; for (const id in SEQ) if (SEQ[id].g !== 'S' || MIX()) for (const ly of SEQ[id].layers) img(id, ly); if (!window.R507) for (const id in DSEQ) dimg(id); };
  const allReady = () => Object.keys(SEQ).filter(id => SEQ[id].g !== 'S' || MIX()).every(id => SEQ[id].layers.every(ly => img(id, ly))) && (window.R507 ? R507.ready() : Object.keys(DSEQ).every(id => DIM[id]));
  updateMap = (o => function (dt) { const r = o.apply(this, arguments); try { if (world.cam && !(isFinite(world.cam.x) && isFinite(world.cam.y))) world.cam = null; } catch (e) {} try { if (world.mapName === MAP && (ARRIVE || Math.hypot(world.player.x - RING[0], world.player.y - RING[1]) < 1000)) preload(); } catch (e) {}   /* R649：开阵演出图集解码后约 650MB，只在走近悬剑台（或从塔里回来）时才下，进演武广场不再全下 */
    try { if (ARRIVE && world.mapName === MAP && S.scene === drawMap && !(window.MAP_LOADING && MAP_LOADING()) && !(S.fade > .05)) { ARRIVE = false; arriveCine().catch(e => { console.warn('R503 arrive', e); world.locked = false; }); } } catch (e) {}
    return r; })(updateMap);

  // ---------- 接到进塔上：在演武广场悬剑台前点「进万妖塔」才放 ----------
  const E0 = TOWER.enter;
  TOWER.enter = async function () {
    if (!BUSY && world && world.mapName === MAP && world.player && Math.hypot(world.player.x - SWORD[0], world.player.y - SWORD[1]) < 420) {
      BUSY = true;
      // r472 那两句兜底的话（没跟长老说过话就进塔才有）要在开阵之前说完，不然人已经被光带走了长老才开口
      if (!F().tw_told) { F().tw_told = 1; await say('守剑长老', '这柄悬剑底下镇着一座塔，九层，层层镇着凶戾之物。老夫守这柄剑，也守这道门。'); await say('守剑长老', '老夫送你们去塔下。进哪一层，碑上自有分晓；打不过就退回荒原，那些东西出不了塔。'); }
      try { await enterCine(); } catch (e) { console.warn('R503 enter', e); try { setHidden(false); unhold(world.followers || []); } catch (e2) {} } finally { BUSY = false; } }
    return E0.apply(this, arguments); };

  // ---------- 悬剑台：点剑本身的说明，知道了塔以后多一句 ----------
  try { const M = TMAPS[MAP], sp = (M.npcs || []).find(n => n.name === '悬剑台');
    if (sp && Array.isArray(sp.talk)) { const base = sp.talk.slice(); sp.talk = async () => { for (const t of base) await say('', t); if (F().r502_met) await say('', '（剑下那一圈阵纹，便是万妖塔的门。要进去，找一旁的守剑长老。）'); else if (F().r502_hint) await say('', '（铸剑师说过，万妖塔的入口就在这柄悬剑底下。一旁站着位长老。）'); }; } } catch (e) {}

  // ---------- 测试面板 ----------
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r503]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 悬剑台开阵入塔演出（r503；Codex R503 光效未到货前只有走位、剑鸣、淡白）'; h.setAttribute('data-r503', '1');
      const row = document.createElement('div'); row.className = 'row'; const hide = () => { try { p.hidden = true; } catch (e) {} };
      const b = document.createElement('button'); b.textContent = '重看开阵入塔（完整版）'; b.title = '清掉「看过」记号，送到守剑长老身边，点他进万妖塔'; b.onclick = () => { delete F().r503_seen; F().r502_met = 1; hide(); R502.goHome(); }; row.appendChild(b);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r503]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R503_MUSIC = music;
  window.R503 = { SEQ, DSEQ, play, stop, enterCine, arriveCine, elderPlay, elderStop, SPOT, RING, SWORD, DSC: .5 };
})();
