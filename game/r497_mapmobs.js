// ================= R497 · 万妖塔一层明雷：鬼火换成怪物的小号模型（只进测试版）=================
// 作者 11-29 06:30：「小怪的话，不用鬼火了吧。用游戏建模，飘在空中——怪物的建模，但是不要那么大，最好有动画的，飘在路中间。」
//
// 做法：
//   · 地图上的明雷（引擎 index.html「兽火 / 鬼火」那段生成的 world.mobs，a.fire 上记着档位和等级）在外苑 wyt_f1a、中苑 wyt_f1b
//     不再画火，改画这只怪在战斗里用的那张图（r415/<怪>_hi.webp，R415 图集；战斗里也是这张——花魇、梦傀、血蝶魂、花缚石狻猊）。
//     开打时第一只敌人本来就是 a.mob（引擎 mobFight），所以「地图上飘的是哪只，开打打的就是哪只」。
//   · 大小：人物约 130 世界像素高，怪 70～90（石狻猊身子宽，压到 70；精英 ×1.15）。
//   · 悬浮在路中间、离地一点（石狻猊是石头，只离地一丁点），脚下一圈淡影子；出生点和游荡目标离栏杆 / 花坛边至少一个身位（不贴墙、不像插在栏杆里）；
//     动画：缓慢上下浮动（约 3.4 秒一个来回）+ 呼吸缩放（±2%）+ 待机四帧慢速交叉淡入（每帧约 0.9 秒，不硬切、不抖、不闪）。
//   · 朝向玩家：原画面朝左，玩家在右边就翻过来；翻身用 0.35 秒的横向收放（像转身），不是一下子翻。追人的时候往前微微倾一点。
//   · 走近（约 300 像素内）：身上一圈淡淡的档位色光晕慢慢亮起来（提示「它看到你了 / 再走就碰上了」）。
//   · 颜色等级提示（原来鬼火的 绿弱 / 蓝同级 / 紫精英 / 红越级 / 金灵）：脚下一圈光圈 + 头顶名字的颜色。名字等级走近才显（远处看光圈颜色）。
//   · 战斗标题里的「鬼火」换成这只怪的名字。
//   · 内苑 wyt_f1c：r473 已经把明雷画成走路的梦傀（入梦百姓），这里不动；只是引擎随机挑怪时内苑也可能挑出花魇 / 血蝶 / 石狻猊，
//     原来照样画成梦傀、一碰却打花魇——这几只在内苑也画成本来的样子（梦傀照旧走 r473 那套）。
//   · 画在「物件 + 人物按脚底 y 排序」那一遍里（drawActorT），所以前景栏杆照常挡住 / 被挡住；名字画在最上层。
//   · 手机性能：每种怪的四张待机帧在第一次用到时缩成小图缓存（还有一张描边光晕图，按档位染色一次），之后每只每帧只画几张小图。
// 测试面板：「一层明雷：怪物 / 鬼火」（记在本机 gx_r497_mob，默认怪物）。
// 接口：window.R497MOB = { on(), set(on), spawnDemo() }。
(function () {
  const META = window.R415_META;
  if (!META || typeof drawActorT !== 'function' || typeof tileAmbientHigh !== 'function' || typeof world === 'undefined') return;
  const LSK = 'gx_r497_mob';
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let ON = LSG(LSK, '1') !== '0';
  const VER = '';   // 和战斗（rig/../r415/<怪>_hi.webp）、r421 预载用同一个网址，浏览器只下一份
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); };

  // 每只怪：地图上的身高（世界像素）、离地多高
  const LOOK = {
    tw_huayan: { id: 'huayan', H: 84, lift: 20 },
    tw_mengkui: { id: 'mengkui', H: 88, lift: 18 },
    tw_xuedie: { id: 'xuedie', H: 82, lift: 10 },
    tw_shini: { id: 'shini', H: 70, lift: 4 },
    // r599b（12-04）：二～六层的怪（R415 图集；五、六层新怪的图在 r599/m，META 由 r599b 补）
    tw_xuewei: { id: 'xuewei', H: 88, lift: 4 }, tw_bingjia: { id: 'bingjia', H: 90, lift: 4 }, tw_shuanglang: { id: 'shuanglang', H: 74, lift: 4 }, tw_nukui: { id: 'nukui', H: 84, lift: 6 },
    tw_jiaowei: { id: 'jiaowei', H: 88, lift: 6 }, tw_shuiling: { id: 'shuiling', H: 78, lift: 16 }, tw_huiyu: { id: 'huiyu', H: 80, lift: 18 }, tw_dantong: { id: 'dantong', H: 80, lift: 4 },
    tw_wajia: { id: 'wajia', H: 70, lift: 4 }, tw_chuanyan: { id: 'chuanyan', H: 76, lift: 4 }, tw_yinbing: { id: 'yinbing', H: 92, lift: 6 }, tw_dengyong: { id: 'dengyong', H: 80, lift: 4 } };
  const lookOf = a => (a && a.fire && LOOK[a.mob] && META[LOOK[a.mob].id] ? LOOK[a.mob] : null);
  const zoneOf = () => { const m = world && world.mapName; return m === 'wyt_f1a' ? 'a' : m === 'wyt_f1b' ? 'b' : m === 'wyt_f1c' ? 'c' : /^(wyt_f[2-6][abc]|wyt2_4)$/.test(m || '') ? 'x' : null; };   // r599b（12-04）：二～六层的明雷也画成怪物小模型（原来是绿色小鬼火）
  // 这只归不归我画：外苑 / 中苑全归；内苑只管不是梦傀的（梦傀交给 r473 的走路梦傀）
  function mine(a) { if (!ON || !a || !a.fire || a.hidden) return false; const z = zoneOf(); if (!z) return false; const L = lookOf(a); if (!L) return false;
    if (z === 'c' && a.mob === 'tw_mengkui') return false; return true; }

  const TIER = () => window.FIRE_TIER || {};
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const lite = c => c.map(v => Math.min(255, v + 70));

  // ---------- 图：原图集 → 每种怪四张待机小图 + 一张光晕图 ----------
  const SC = 2;   // 缓存图按地图大小的 2 倍存（镜头放大 / 高清屏也不糊），画的时候再缩
  const SRC = {}, CACHE = {};
  const ok = im => im && im.complete && im.naturalWidth;
  function src(id) { let im = SRC[id]; if (!im) { im = SRC[id] = new Image(); im.src = 'r415/' + (META[id].file || id) + '.webp' + VER; } return im; }
  // 一种怪的缓存：{ fr: [canvas×4], glow: canvas, fx, fy（脚点在小图里的位置）, k（世界像素 / 小图像素）}
  function prep(L) {
    let C = CACHE[L.id]; if (C) return C.fr ? C : null;
    const im = src(L.id); if (!ok(im)) return null;
    const Mm = META[L.id], mm = Mm.main, cols = mm.cols || 3;
    // 原图集一帧 fw×fh；这只在战斗里画 h 高（整帧），身子 bodyH 高 → 地图上身子 L.H 高
    const s = L.H / Mm.bodyH * Mm.h / mm.fh * SC;   // 原图像素 → 小图像素
    const w = Math.ceil(mm.fw * s) + 24, h = Math.ceil(mm.fh * s) + 24, fx = mm.footX * s + 12, fy = mm.footY * s + 12;
    const fr = [];
    for (let i = 0; i < 4; i++) {   // 第 0～3 帧是待机（R415 图集：0～3 待机、4 起手、5 出招、6 收招）
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      // 一次缩太多会糊出锯齿：先缩到一半大小的中间图，再缩到目标
      const sx = (i % cols) * mm.fw, sy = Math.floor(i / cols) * mm.fh;
      const mid = document.createElement('canvas'); mid.width = Math.ceil(mm.fw * Math.max(s, .5)); mid.height = Math.ceil(mm.fh * Math.max(s, .5)); const mg = mid.getContext('2d'); mg.imageSmoothingQuality = 'high';
      mg.drawImage(im, sx, sy, mm.fw, mm.fh, 0, 0, mid.width, mid.height);
      g.drawImage(mid, 0, 0, mid.width, mid.height, 12, 12, mm.fw * s, mm.fh * s);
      fr.push(c); }
    // 光晕：第 0 帧的剪影，往四周错开叠几层（不用 ctx.filter，iPhone 上的 Safari 不认）
    const glow = document.createElement('canvas'); glow.width = w; glow.height = h; const gg = glow.getContext('2d');
    for (let r = 2; r <= 7; r += 2.5) for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; gg.globalAlpha = .16; gg.drawImage(fr[0], Math.cos(an) * r, Math.sin(an) * r); }
    gg.globalAlpha = 1; gg.globalCompositeOperation = 'source-in'; gg.fillStyle = '#fff'; gg.fillRect(0, 0, w, h);
    C = CACHE[L.id] = { fr, glow, tint: {}, w, h, fx, fy, k: 1 / SC };
    return C; }
  // 光晕按档位染色（每种怪 × 每档一张，用到才做）
  function glowOf(C, tier) { let c = C.tint[tier]; if (c) return c; const T = TIER()[tier]; if (!T) return null;
    c = C.tint[tier] = document.createElement('canvas'); c.width = C.w; c.height = C.h; const g = c.getContext('2d');
    g.drawImage(C.glow, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = rgba(T.c, 1); g.fillRect(0, 0, C.w, C.h); return c; }
  // 进一层就把四只的图先拉下来（不等碰到第一只才开始下）
  let warmed = null; function warm() { const m = world && world.mapName; if (warmed === m) return; warmed = m; const ty = (world.map && world.map.def && world.map.def.mobs && world.map.def.mobs.types) || Object.keys(LOOK); for (const t of ty) { const L = LOOK[t]; if (L && META[L.id]) src(L.id); } }   // r599b：只拉这张图会刷的怪（原来一进塔把所有怪的大图都拉下来）

  // ---------- 每只的动画状态 ----------
  function J(a) { return a._r497 || (a._r497 = { ph: Math.random() * 20, face: 1, faceT: 1, glow: 0, lean: 0, last: 0 }); }
  const nowS = () => performance.now() / 1000;
  function step(a, j, now) {
    const dt = Math.min(.1, Math.max(0, now - (j.last || now))); j.last = now;
    const p = world.player; if (!p) return;
    const dx = p.x - a.x, dp = Math.hypot(dx, p.y - a.y);
    // 朝向玩家（原画朝左：face = 1 朝左，-1 朝右）；左右差 24 像素以内不转，免得来回翻
    if (dx > 24) j.faceT = -1; else if (dx < -24) j.faceT = 1;
    const sp = dt / .35 * 2; j.face += Math.max(-sp, Math.min(sp, j.faceT - j.face));
    // 走近发光：300 像素起慢慢亮，140 像素内最亮
    const want = sm((300 - dp) / 160); j.glow += (want - j.glow) * Math.min(1, dt * 3);
    const lw = a.moving ? .06 * (a.dir || 1) : 0; j.lean += (lw - j.lean) * Math.min(1, dt * 4); }

  // ---------- 画本体（在物件 + 人物排序那一遍里）----------
  function drawBody(a, now) {
    const L = lookOf(a), C = prep(L), j = J(a); step(a, j, now);
    const f = a.fire, T = TIER()[f.tier] || { c: [80, 170, 255] }, c = T.c, t = now + j.ph;
    const big = f.tier === 'purple' ? 1.15 : 1, H = L.H * big;
    const bob = Math.sin(t * 1.85) * (L.id === 'shini' ? 1.5 : 5), breath = 1 + Math.sin(t * 1.6 + 1) * .02, lift = L.lift + bob;
    const x = a.x, y = a.y;
    ctx.save();
    // 脚下光圈（档位颜色）：一圈淡淡的光 + 一道细线圈
    let g = ctx.createRadialGradient(x, y, 2, x, y, H * .55); g.addColorStop(0, rgba(c, .30 + .15 * j.glow)); g.addColorStop(.7, rgba(c, .10)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, H * .55, H * .17, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 1.6; ctx.strokeStyle = rgba(c, .45 + .25 * j.glow + Math.sin(t * 1.3) * .08); ctx.beginPath(); ctx.ellipse(x, y, H * .38, H * .115, 0, 0, 7); ctx.stroke();
    // 影子：浮高了淡一点、小一点
    const sk = 1 - (lift - L.lift) * .012; g = ctx.createRadialGradient(x, y, 0, x, y, H * .3 * sk);
    g.addColorStop(0, 'rgba(8,0,6,.34)'); g.addColorStop(1, 'rgba(8,0,6,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, H * .3 * sk, H * .085 * sk, 0, 0, 7); ctx.fill();
    if (!C) {   // 图还没下好：先画一团小小的档位色光点顶着（一般看不到，进图就开始下了）
      g = ctx.createRadialGradient(x, y - 40, 2, x, y - 40, 26); g.addColorStop(0, rgba(c, .7)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 40, 26, 0, 7); ctx.fill(); ctx.restore(); return; }
    // 本体：脚点落在 (x, y - lift)；呼吸缩放从脚点往上；转身 = 横向收放
    ctx.translate(x, y - lift); ctx.rotate(j.lean); ctx.scale(big * j.face, big * breath);
    const k = C.k, dw = C.w * k, dh = C.h * k, ox = -C.fx * k, oy = -C.fy * k;
    // 走近：身后一圈档位色光晕
    if (j.glow > .02) { const gc = glowOf(C, f.tier); if (gc) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = j.glow * (.55 + Math.sin(t * 2.2) * .12); ctx.drawImage(gc, ox, oy, dw, dh); ctx.globalCompositeOperation = 'source-over'; } }
    // 待机四帧慢慢交叉淡入：0 → 1 → 2 → 3 → 0 …，每帧 0.9 秒，后半段淡到下一帧
    const P = .9, u = t / P, i0 = Math.floor(u) % 4, i1 = (i0 + 1) % 4, mix = sm((u % 1 - .45) / .55);
    ctx.globalAlpha = 1; ctx.drawImage(C.fr[i0], ox, oy, dw, dh);
    if (mix > .01) { ctx.globalAlpha = mix; ctx.drawImage(C.fr[i1], ox, oy, dw, dh); }
    ctx.restore(); }

  // ---------- 头顶名字（画在最上层，不被栏杆挡）----------
  function drawLabel(a, now) {
    const L = lookOf(a), f = a.fire, T = TIER()[f.tier]; if (!T) return; const p = world.player; if (!p) return;
    const dd = Math.hypot(p.x - a.x, p.y - a.y), na = clamp01((460 - dd) / 110); if (na <= 0) return;
    const md = MOB_DB[a.mob] || {}, nm = (T.tag ? T.tag + '·' : '') + (md.name || '') + ' Lv' + (window.R1020LV ? R1020LV(f.lv) : f.lv), j = J(a), t = now + j.ph;
    const H = L.H * (f.tier === 'purple' ? 1.15 : 1), z = typeof AZ === 'function' ? AZ() : 1, top = (L.lift + Math.sin(t * 1.85) * (L.id === 'shini' ? 1.5 : 5) + H + 16) * z;
    ctx.save(); ctx.globalAlpha = na; ctx.translate(a.x, a.y - top); ctx.scale(z, z); ctx.font = `700 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    textOutline(nm, 0, 0, rgba(lite(T.c), 1), 'rgba(0,0,0,.85)', 4); ctx.restore(); }

  drawActorT = (orig => function (a, now) {
    try { if (mine(a)) { drawBody(a, now != null ? now : nowS()); return; } } catch (e) {}
    return orig.apply(this, arguments); })(drawActorT);
  // 引擎在这一层画鬼火（和 r473 的走路梦傀）：我的这几只先藏起来，画完再补上名字
  tileAmbientHigh = (orig => function (T, cam, now) {
    let my = null;
    try { if (ON && zoneOf()) { warm(); my = (world.mobs || []).filter(mine); for (const a of my) a.hidden = true; } } catch (e) { my = null; }
    let r; try { r = orig && orig.apply(this, arguments); } finally { if (my) for (const a of my) a.hidden = false; }
    try { if (my && !(typeof battle !== 'undefined' && battle) && !(typeof dialog !== 'undefined' && dialog)) for (const a of my.sort((p, q) => p.y - q.y)) drawLabel(a, now != null ? now : nowS()); } catch (e) {}
    return r; })(tileAmbientHigh);

  // ---------- 飘在路中间：出生点 / 游荡目标离栏杆、花坛边至少一个身位 ----------
  // 原来刷怪只要那一格能站就行，常常贴着栏杆刷出来；鬼火小看不出，换成怪的模型就像半个身子插在栏杆里。
  const CLR = [[-62, 0], [62, 0], [0, -34], [0, 34], [-46, -26], [46, -26], [-46, 26], [46, 26]];
  const clear = (T, x, y) => canStand(T, x, y) && CLR.every(([ox, oy]) => canStand(T, x + ox, y + oy));
  function inZone(def, x, y) { if (!def.mobs || !def.mobs.zone || typeof cellOf !== 'function') return true; const [c, r] = cellOf(x, y); return def.mobs.zone(c, r); }
  function settle(a, T, def) {   // 挪到附近最近的「路中间」；找不到就留在原地
    if (clear(T, a.x, a.y)) return; const p = world.player;
    for (let R = 40; R <= 360; R += 40) for (let k = 0; k < 16; k++) { const an = k / 16 * Math.PI * 2, x = a.x + Math.cos(an) * R, y = a.y + Math.sin(an) * R * .7;
      if (clear(T, x, y) && inZone(def, x, y) && (!p || Math.hypot(x - p.x, y - p.y) > 420)) { a.x = x; a.y = y; a.home = [x, y]; a.tx = null; a.ty = null; return; } } }
  if (typeof spawnTileMob === 'function') spawnTileMob = (orig => function (T, def) { const n = world.mobs ? world.mobs.length : 0; const r = orig.apply(this, arguments);
    try { const a = world.mobs[world.mobs.length - 1]; if (world.mobs.length > n && mine(a)) { settle(a, T, def); a._r497s = 1; } } catch (e) {} return r; })(spawnTileMob);
  if (typeof tileMobs === 'function') tileMobs = (orig => function (dt, T, free) {
    try { if (ON && zoneOf() && world.mobs) for (const a of world.mobs) if (mine(a)) {
      if (!a._r497s) { a._r497s = 1; settle(a, T, world.map.def); }   // 读档 / 切开关之前就刷出来的
      if (a.tx != null && !clear(T, a.tx, a.ty)) { a.tx = null; a.ty = null; a.moving = false; a.wait = .3; } } } catch (e) {}   // 游荡不往墙边去（追人不管）
    return orig.apply(this, arguments); })(tileMobs);

  // ---------- 开打：标题里的「鬼火」换成怪名 ----------
  let PEND = null;
  if (typeof mobFight === 'function') mobFight = (orig => function (a) { try { PEND = mine(a) ? { name: (MOB_DB[a.mob] || {}).name, t: nowS() } : null; } catch (e) { PEND = null; } return orig.apply(this, arguments); })(mobFight);
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) {
    try { if (PEND && nowS() - PEND.t < 3 && cfg && typeof cfg.title === 'string' && PEND.name) cfg.title = cfg.title.replace(/鬼火|兽火/, PEND.name); } catch (e) {} PEND = null;
    return orig.apply(this, arguments); })(startBattle);

  // ---------- 测试面板 ----------
  let row = null;
  function mark() { if (row) for (const b of row.querySelectorAll('button[data-v]')) b.className = (b.dataset.v === '1') === ON ? 'on' : ''; }
  function set(on) { ON = !!on; LSS(LSK, ON ? '1' : '0'); mark(); try { toast('一层明雷：' + (ON ? '怪物（小号模型）' : '鬼火'), 2000); } catch (e) {} }
  // 测试用：在主角身边摆一圈（四种怪 × 几档颜色）
  function spawnDemo() { const def = world.map && world.map.def; if (!def || !def.mobs || !zoneOf()) { try { toast('先进万妖塔一层', 1600); } catch (e) {} return; }
    const p = world.player, tiers = ['green', 'blue', 'purple', 'gold'], ks = Object.keys(LOOK);
    // 摆在主角四周「路中间」的空地上（离墙一个身位、彼此隔开），不往花坛里摆——花坛的花是盖在人上面的遮挡层，摆进去会被花盖住、看着像半透明
    const T = world.map.T, got = [];
    for (let R = 280; R <= 560 && got.length < ks.length; R += 40) for (let k = 0; k < 24 && got.length < ks.length; k++) { const an = k / 24 * Math.PI * 2, x = p.x + Math.cos(an) * R, y = p.y + Math.sin(an) * R * .7;
      if (clear(T, x, y) && got.every(([u, v]) => Math.hypot(u - x, v - y) > 150)) got.push([x, y]); }
    ks.forEach((t, i) => { const md = MOB_DB[t]; if (!md || !got[i]) return; const [x, y] = got[i];
      const a = addActor(md.key, x, y, md.name, '#a55'); a.mob = t; a.home = [x, y]; a.wait = 99; a._r497s = 1; world.mobs.push(a); window.FIRE_DECORATE(a, def, tiers[i]); a.fire.tier = tiers[i]; a.fire.lv = def.mobs.lvR ? def.mobs.lvR[0] : S.hero.lv; }); }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r497]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔一层明雷（记在本机）'; h.setAttribute('data-r497', '1');
      row = document.createElement('div'); row.className = 'row';
      for (const [v, t] of [['1', '一层明雷：怪物'], ['0', '一层明雷：鬼火']]) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => set(v === '1'); row.appendChild(b); }
      const d = document.createElement('button'); d.textContent = '身边摆一圈明雷'; d.onclick = () => { try { const q = document.getElementById('dbgPanel'); if (q) q.hidden = true; } catch (e) {} spawnDemo(); }; row.appendChild(d);
      p.appendChild(h); p.appendChild(row); mark(); };
    // 面板每次打开都会整个重画（innerHTML），一直盯着：我们这几行没了就补上
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r497]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R497MOB = { on: () => ON, set, spawnDemo, LOOK, mine, prep };
})();
