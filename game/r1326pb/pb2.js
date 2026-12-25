// ================= R1326 第二批 · 补的动作（名单在 list2.js）=================
// 全是现成的人、现成的图。每个动作出错、太慢都不会卡住剧情（pb.js 里统一兜底，最多 9 秒）。
// see = 镜头推近那件东西，一直停到这段话说完再拉回来；说话的框在下面，所以把东西摆在画面上半截。
(function () {
  const R1 = window.R1326; if (!R1 || !R1.two || window.R1326B) return;
  const ACT = R1.ACT, GEST = R1.GEST, K = R1.K, { put, go, face, pass, bow, sway, leave, spot, fade, near, like, obj, door, enter, rm, hook, limit, nap, snd, who } = K, a_ = K.a, R = window.R943S, Y = '叶孤星';
  const now = () => performance.now(), F = () => (S.flags = S.flags || {}), L = (a, b, t) => a + (b - a) * t, ez = t => t * t * (3 - 2 * t), P = () => world.player, T_ = () => world.map && world.map.T;
  const talking = () => { try { return !!(dialog || choice || sysPanel || (typeof battle !== 'undefined' && battle)); } catch (e) { return false; } };

  // 长乐坊输到第三把：「小子！再输一把，人家就要请你下桌了」上一把刚说过，这一把人已经被请下桌了，不再说第二遍（字没改）
  say = (o => function (w, t) { try { if (w === '星旋' && /^（小子！再输一把/.test(String(t)) && (F().qd_miss || 0) >= 3) return Promise.resolve(); } catch (e) {} return o.apply(this, arguments); })(say);

  // ---------------- 说完这段再收拾 ----------------
  let LATER = [], quiet0 = now(), STG = 0; const after = fn => { LATER.push([T_(), fn]); quiet0 = now(); };   // fn(还在这张图上吗)
  const playing = () => { const l = R1.LOG[R1.LOG.length - 1]; return !!l && l.t0 != null && l.t1 == null && l.m !== '错'; };   // 有一句正在演
  const flush = (Q, here) => { for (const [, fn] of Q) try { fn(here); } catch (e) { console.warn('R1326B', e); } };
  setInterval(() => { try { if (CM.k !== 1 && typeof battle !== 'undefined' && battle) { CM.n++; CM.k = 1; CM.on = 0; unclear(); } if (STG && R && R.on()) { if (S.hud) S.hud = false; if (!STM && STT && T_() !== STT) bail(); } if (!LATER.length) return; const T = T_(), left = LATER.filter(l => l[0] !== T); if (left.length) { LATER = LATER.filter(l => l[0] === T); flush(left, false); if (!LATER.length) return; }
    if (talking() || playing()) { quiet0 = now(); return; } const d = now() - quiet0; if (d < 420 || (world.locked && !STG && d < 6000)) return; const Q = LATER; LATER = []; flush(Q, true); } catch (e) {} }, 120);

  // ---------------- 镜头 ----------------
  const CM = { k: 1, n: 0, on: 0, T: null };
  if (typeof VZ === 'function' && typeof CZ === 'function') { VZ = (o => function () { const z = o.apply(this, arguments); return CM.k === 1 ? z : z * CM.k; })(VZ); CZ = (o => function () { const z = o.apply(this, arguments); return CM.k === 1 ? z : z * CM.k; })(CZ); }
  const MIXIN = 'r1220ic/k_qy_miletter.webp';
  const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function aim(x, y, k) { CM.k = k; const T = T_(), vw = W / VZ(), vh = H / VZ(); world.camFocus = [x, y]; world.cam = { x: T.mw <= vw ? (T.mw - vw) / 2 : lim(x - vw / 2, T.x0 || 0, T.mw - vw), y: T.mh <= vh ? (T.mh - vh) / 2 : lim(y - vh / 2, 0, T.mh - vh) }; }
  const mid = () => { const c = world.cam || { x: 0, y: 0 }, z = VZ(); return [c.x + W / z / 2, c.y + H / z / 2]; };
  // 推近了看、借地方演的时候，人头顶那些支线的感叹号、问号先不画（只在画的那一下把人名单挑空，画完就还）
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function () { if (!(CM.on || STG)) return o.apply(this, arguments); const A = world.actors; world.actors = (A || []).filter(a => !a.npc); try { return o.apply(this, arguments); } finally { world.actors = A; } })(tileAmbientHigh);
  async function see(x, y, k = 1.7, ms = 620) { const T = T_(); if (!T || !T.mw) return; const n = ++CM.n, k0 = CM.k, [x0, y0] = mid(), y1 = y + .12 * H / (VZ() / k0 * k); if (!CM.on) { CM.on = 1; CM.T = T; after(here => un(here)); }
    await tween(ms, t => { if (n !== CM.n || T_() !== T) return; const e = ez(t); aim(L(x0, x, e), L(y0, y1, e), L(k0, k, e)); }); }
  // 挡在那件东西前头的人（自己、同伴）先淡下去，看完再回来
  const CLR = []; function clear(x, y) { for (const a of [P(), ...(world.followers || [])]) if (a && !a.hidden && !CLR.some(c => c[0] === a) && Math.abs(a.x - x) < 70 && a.y > y - 16 && a.y - y < 156) { CLR.push([a, a.alpha ?? 1]); fade(a, .1, 260); } }
  const unclear = () => { for (const [a, v] of CLR.splice(0)) fade(a, v, 260); };
  async function un(here, ms = 480) { CM.on = 0; unclear(); const n = ++CM.n; if (!here) { CM.k = 1; return; } if (typeof battle !== 'undefined' && battle) { CM.k = 1; world.camFocus = null; return; } const T = T_(), k0 = CM.k, [x0, y0] = mid(); await tween(ms, t => { if (n !== CM.n) return; if (T_() !== T || (typeof battle !== 'undefined' && battle)) { CM.k = 1; return; } const e = ez(t), p = P(); aim(L(x0, p.x, e), L(y0, p.y - 40, e), L(k0, 1, e)); }); if (n === CM.n) { CM.k = 1; world.camFocus = null; } }
  // 东西在哪：o = 物件编号（几个写法用 | 隔开，取离主角最近的），没有就认脚边那个「点东西」的点
  function where(e) { if (e.xy) return e.xy; const p = P(), T = T_(); if (e.o && T && T.objs) { const re = new RegExp(e.o), L0 = T.objs.filter(o => re.test(o.id || '') || re.test(o.uid || '') || re.test(o.img || '')).map(o => [o.x + o.w / 2, o.y + o.h / 2]).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y)); if (L0.length) return L0[0]; }
    if (e.a) { const a = typeof e.a === 'string' ? a_(e.a) : null; if (a) return [a.x, a.y - 50]; }
    const s = (world.actors || []).filter(a => a.npc && a.npc.hidden).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; return s && Math.hypot(s.x - p.x, s.y - p.y) < 260 ? [s.x, s.y - 40] : [p.x, p.y - 60]; }

  // 手上的小动作离远了看不清：先把镜头推到这个人跟前（已经推近了就不动），这段话说完再拉回来
  async function close(n, k = 1.65) { const a = a_(n); if (a && !CM.on) await see(a.x, a.y - 56, k, 460); }

  // ---------------- 手里的东西 ----------------
  // 在一个人手边亮一样东西：up 离地多高，dx 往他面朝那边偏多少，to 抬到多高（凑近看），ms 停多久
  async function show(n, img, h = 22, ms = 1200, o = {}) { const a = a_(n); if (!a || !R) return null; const s = o.side || (a.face === 'left' ? -1 : 1), p = R.prop(img, a.x + s * (o.dx == null ? 18 : o.dx), a.y + 2, h, { sh: 0, up: o.up || 42 }); p.alpha = 0; await tween(180, t => { p.alpha = t; }); if (o.to) await tween(o.tms || 420, t => { p._z = L(o.up || 42, o.to, ez(t)); }); await nap(ms); if (o.keep) return p; if (o.to) await tween(320, t => { p._z = L(o.to, 36, ez(t)); }); await tween(200, t => { p.alpha = 1 - t; }); rm(p); return null; }
  // 从手里掉到地上，弹一下，转一转
  async function dropIt(n, img, h = 20, o = {}) { const a = a_(n); if (!a || !R) return null; const s = o.side || (a.face === 'left' ? -1 : 1), x0 = a.x + s * 16, p = R.prop(img, x0, a.y + 3, h, { up: o.up || 42 }), z0 = o.up || 42, z1 = o.to || 0; await tween(300, t => { p._z = L(z0, z1, t * t); p.x = x0 + s * 10 * t; p._tilt = s * t * 1.1; }); await tween(220, t => { p._z = z1 + 9 * Math.sin(t * Math.PI); p.x = x0 + s * (10 + 7 * t); p._tilt = s * (1.1 + .5 * t); }); after(() => rm(p)); return p; }
  const steam = (x, y, up, s, ms) => { if (!R || !R.steam) return null; const a = R.steam(x, y, up, s); if (ms) nap(ms).then(() => rm(a)); return a; };
  const glint = (x, y, up, s, ms) => { if (!R) return null; const g = R.glint(x, y, { up, s, ms: 1100 }); nap(ms || 1100).then(() => rm(g)); return g; };
  // 演完回原处：过一阵、人看不见的时候再放回去
  const back = (a, x, y, f, ms = 14000) => setTimeout(() => { if (!(world.actors || []).includes(a)) return; a.x = x; a.y = y; a.hidden = false; a.alpha = 1; face(a, f || 'down'); }, ms);
  const goAway = async (n, spd = 150) => { const a = a_(n); if (!a) return; const x = a.x, y = a.y, f = a.face; back(a, x, y, f, 12000); await leave(n, null, spd); };
  const dim = async (v, ms = 500) => { const v0 = S.fade || 0; await tween(ms, t => { S.fade = L(v0, v, t); }); };
  const guards = async (a, n = '城卫', look = '守楼梯的城卫') => { const d = STG ? [a.x - 430, a.y + 34] : door(), G = [-1, 1].map(i => put(n, d[0] + i * 30, d[1], 'up', { alpha: 0, look })).filter(Boolean); await Promise.all(G.map(async (g, i) => { fade(g, 1, 200); await limit(go(g, ...spot(a.x + (i ? 46 : -46), a.y + 4), 260), 2600); face(g, a); })); return G; };

  Object.assign(ACT, {
    async see(e) { const [x, y] = where(e); clear(x, y); await see(x, y, e.k || 1.7); },   // o / xy / a（人名）
    // —— 十年剑穗 ——
    async steleSee() { const o = obj('r213_sword_stele'); if (o) await see(o.x + o.w / 2, o.y + o.h * .7, 1.5); },
    async steleGift() { const o = obj('r213_sword_stele'); if (!o) return; if (R && !(world.actors || []).some(a => a._pbjar)) { const j = R.prop('r290i/r175i_wine.webp', o.x + o.w + 12, o.y + o.h + 6, 26); j._pbjar = 1; } await see(o.x + o.w / 2, o.y + o.h * .7, 1.5); },
    // —— 黑风寨的账本 ——
    async drumDrop() { await close('货郎', 1.5); const a = a_('货郎'); if (!a) return; face(a, Y); const p = await show('货郎', 'r1326pb/drum.webp', 24, 420, { dx: 20, up: 40, keep: true }); if (p) rm(p); await dropIt('货郎', 'r1326pb/drum.webp', 24, { up: 40 }); snd('ui_click', .8); await sway(a, .1, 460); },
    // 河边石滩（青阳镇下游西岸，借一块地方演）：人往后一仰倒下去，怀里滑出一封密信；林府护卫跑来把人看住，叶孤星拆信
    async spyDown() { let a = null; await stage({ map: 'qy_town', at: [2150, 1040, 'right'], cam: [2256, 1004], zoom: 1.35, only: false, prep() { a = put('行商', 2238, 1052, 'left'); } }); if (!a) return; hook(); await nap(260); await tween(180, t => { a._tilt = -.1 * t; }); await tween(420, t => { a._tilt = -.1 + 1.5 * t * t; }); S.shake = 6; snd('sfx_rock', .3); const l = R.prop(MIXIN, a.x - 24, a.y + 9, 16, { sh: 0 }); l.alpha = 0; await tween(280, t => { l.alpha = t; l.x = a.x - 24 - 20 * t; }); await nap(500); },
    async spyTied() { const p = P(), a = a_('行商'); await guards(a && !a.hidden && (a.alpha ?? 1) > .2 ? a : { x: p.x + 70, y: p.y }, '林府护卫', '林府护卫'); await show(Y, MIXIN, 22, 1100, { up: 44, to: 60 }); },
    // —— 三十年的桂花酿 ——
    // 走了的人过一阵回到原位：没办成要重新来，人都得在（第一批的刀客也一样，原来走了就不回来，要出门再进才在）
    async knifeLeave() { await goAway('外地刀客'); }, async scholarLeave() { await goAway('醉醺醺的书生'); }, async hengLeave() { await goAway('弹琵琶的姑娘', 190); },
    // —— 陨星护腕 ——
    // 歪柳树：图到了（q7a 根里裹着黑石头、q7b 只剩一个坑）就把地图上那棵换掉
    async treeSee(e) { const o = obj('r213_crooked_willow'), k = e.hole ? 'q7b' : 'q7a'; if (o && PIX('q7')) { const im = qi(k); for (let i = 0; i < 20 && !okI(im); i++) await nap(60); if (okI(im)) { IMG['r1326_' + k] = im; o.img = 'r1326_' + k; } } await ACT.see(e); },
    async flick() { await bow(Y); snd('sfx_sword_ring', .55); const o = obj('r213_crooked_willow'); if (o) { const x0 = o.x; await tween(520, t => { o.x = x0 + Math.sin(t * 40) * 2 * (1 - t); }); o.x = x0; } },
    async forge() { await close('王铁匠', 1.35); const a = a_('王铁匠'); if (!a) return; await dim(.42, 420); for (let i = 0; i < 4; i++) { await tween(260, t => { a._tilt = -.12 * t; }); await tween(110, t => { a._tilt = -.12 + .3 * t; }); S.shake = 4; snd('sfx_rock', .3); glint(a.x + 26, a.y + 6, 26, .16, 420); await tween(260, t => { a._tilt = .18 * (1 - t); }); await nap(120); } a._tilt = 0; await dim(0, 500); },
    // —— 平安符 ——
    async xiTurn() { await close('林溪', 1.35); const a = a_('林溪'); if (!a || !R) return; hook(); if (!a._pblamp) { const s = 'r213/o_rabbit_lantern.webp', c = R.prop(s, a.x + 20, a.y + 1, 44, { sh: 0, up: 22 }), d = c._stgDraw; c._stgDraw = (q, t) => { q.x = a.x + (a.face === 'left' ? -20 : 20); q.y = a.y + 1; q.alpha = a.hidden ? 0 : a.alpha ?? 1; q._tilt = Math.sin(now() / 420) * .05; return d(q, t); }; a._pblamp = c; }
      face(a, P().x > a.x ? 'left' : 'right'); for (let i = 0; i < 2; i++) await tween(420, t => { a._z = 7 * Math.sin(t * Math.PI); }); a._z = 0; await nap(260); face(a, Y); await sway(a, .08, 420); },
    // 河边放河灯（灯是从灵灯上剪下来的莲花头）
    async riverLamps() { await stage({ map: 'qy_town', at: [2190, 1052, 'right'], cam: [2330, 1016], zoom: 1.35, only: false, prep() { const g = put('林溪', 2252, 1066, 'right'); void g;
      [[2322, 1072, 0], [2346, 1046, 2]].forEach(([x, y, d], i) => { const b = R.thing(x, y, q => { const im = K.pic('r1326pb/lotus.webp'); if (!im) return; const t = now(); ctx.translate(q.x, q.y + Math.sin(t / 620 + d) * 1.5); ctx.rotate(Math.sin(t / 900 + d) * .05); ctx.drawImage(im, -18, -29, 36, 36 * im.naturalHeight / im.naturalWidth); }); b.alpha = 0; nap(i * 700).then(() => { tween(400, t => { b.alpha = t; }); return tween(26000, t => { b.x = x + 40 * t; b.y = y + 210 * t; }); }); }); } }, true); await nap(1700); },
    // 江映月试笛：有动作图（q3）就换上吹；没有就转过身来静一会儿
    async fluteTry() { const a = a_('江映月'); if (!a) return; if (!PIX('q3')) { await nap(300); await sway(a, .03, 900); return; } for (let i = 0; i < 25 && !okI(qi('q3')); i++) await nap(60); await close('江映月', 1.5); const BL = [2, 3, 4, 5, 4, 3], off = sheetOn(a, 'q3', 6, t => t < 400 ? 0 : t < 750 ? 1 : BL[((t - 750) / 300 | 0) % 6]); after(off); await nap(6000); },
    async xiLeave() { const a = a_('林溪'); if (!a) return; const x = a.x, y = a.y, p = P(), s = STG || p.x > x ? -1 : 1; await limit(go(a, ...spot(x + s * 150, y + 30), 190), 1500); face(a, Y); for (let i = 0; i < 2; i++) await tween(300, t => { a._tilt = .09 * Math.sin(t * Math.PI); }); a._tilt = 0; await nap(420); await limit(go(a, ...spot(x + s * 330, y + 70), 200), 1700); await fade(a, 0, 260); a.hidden = true; back(a, x, y, 'down', 16000); },
    // —— 据点 ——
    async tasselGive() { await close('据点长老', 1.4); await pass('r290i/c_jiansui.webp', Y, '据点长老', 28); },
    // —— 悦来的招牌菜：天黑下来，厨子端着砂锅，热气往上冒 ——
    async hornPot() { const a = a_('悦来厨子'); if (!a || !R || !R.casserole) return; hook(); face(a, 'down'); const c = R.casserole(a.x, a.y + 4, 26, { sh: 0, up: 34 }), s = steam(a.x, a.y + 5, 62, .34); c.alpha = 0; dim(.3, 500); await tween(300, t => { c.alpha = t; }); after(() => { rm(c); if (s) rm(s); dim(0, 400); }); setTimeout(() => dim(0, 500), 2600); },
    async hornStop() { await nap(500); },
    // —— 王铁匠的狼牙：剑放进水里，热气冒上来，再托起来看 ——
    async quench() { await close('王铁匠', 1.5); const a = a_('王铁匠'); if (!a || !R) return; hook(); const p = R.prop('r1226wi/w_qingfeng.webp', a.x + 34, a.y + 5, 46, { sh: 0, up: 34 }); p.alpha = 0; await tween(200, t => { p.alpha = t; }); await tween(420, t => { p._z = L(34, 4, ez(t)); }); steam(a.x + 34, a.y + 6, 26, .4, 2600); await nap(900); await tween(700, t => { p._z = L(4, 52, ez(t)); }); await nap(1300); after(() => rm(p)); },
    async lanLaugh() { const a = a_('许听澜'); if (!a) return; await nap(300); await sway(a, .035, 700); },
    async nightWind() { snd('sfx_wind', .5); },
    // —— 天字三号房 ——
    async guardDown() { const T = T_(), e = (T.exits || []).concat(T.doors || []).find(q => /corr/.test(q.to || '')), cs = T.cs || 16, d = e && !e.rect ? [(e.x + (e.w || 1) / 2) * cs, (e.y + (e.h || 1)) * cs] : door(), p = P(); let a = a_('查案的城卫'); if (!a) { a = put('查案的城卫', ...spot(d[0], d[1]), 'down', { alpha: 0 }); if (!a) return; fade(a, 1, 220); } await limit(go(a, ...spot(p.x + 92, p.y + 6), 250), 3200); face(a, Y); },
    // —— 九灯拱一枢 ——
    async porterSlip() { const a = a_('挑夫'); if (!a) return; const x = a.x, y = a.y; face(a, 'down'); await limit(go(a, ...spot(x, y + 210), 130), 2200); await fade(a, 0, 260); a.hidden = true; back(a, x, y, 'down', 20000); },
    async porterTied() { const a = a_('挑夫'); if (!a) return; hook(); const G = [-1, 1].map(i => put('玄天城城卫', ...spot(a.x + i * 46, a.y + 3), i < 0 ? 'right' : 'left', { alpha: 0 })).filter(Boolean); await Promise.all(G.map(g => fade(g, 1, 260))); await tween(300, t => { a._tilt = .2 * t; }); await sway(a, .05, 500); a._tilt = .2; after(() => { a._tilt = 0; fade(a, 0, 500); setTimeout(() => { a.hidden = true; }, 600); }); },
  });
  // 缺图单的图（list2.js 最上面 R1326_PIC）：到了就用，没到照旧
  const PIX = k => !!(window.R1326_PIC || {})[k], QF = k => 'r1326pb/' + k + '.webp', QI = {}, qi = k => { if (!QI[k]) { QI[k] = new Image(); QI[k].src = QF(k); } return QI[k]; };
  // 让一个人换成一张横排动作图来画（每格 320×480，脚在 160,464，画出来减半）：n 几格，f(过了几毫秒, 这个人) 给出画第几格；返回一个还原的函数
  const sheetOn = (a, k, n, f) => { const im = qi(k), d0 = a._stgDraw, t0 = now(); hook(); a._stgDraw = (q, t) => { if (!okI(im)) return d0 ? d0(q, t) : false; const w = im.naturalWidth / n, h = im.naturalHeight; ctx.drawImage(im, Math.max(0, Math.min(n - 1, f(now() - t0, q) | 0)) * w, 0, w, h, q.x - w / 4, q.y - 232, w / 2, h / 2); return true; }; return () => { a._stgDraw = d0; }; };
  // =====================================================================================
  // 东厢朝南
  // =====================================================================================
  const XI = '丹霞堂掌柜', DI = '百草轩掌柜', CAKES = 'r365/cakes.webp', CUPI = 'r1326pb/cup.webp', CUPC = PIX('q2') ? QF('q2s') : CUPI /* 师弟那只缺口的 */, DXS = () => ((F().sq || {}).dx_east || { s: 0, n: 0 });
  // 秋天还没凉透，师弟脖子上已经绕着围巾：这条支线走着的时候，百草轩掌柜站着就是围围巾的样子（围巾从中秋夜那张图上剪下来的）
  const SCF = {}; for (const k of ['idle', 'sit']) { const im = new Image(); im.src = 'r1326pb/che_scarf_' + k + '.webp?v=1'; SCF[k] = im; }
  const okI = im => im && im.complete && im.naturalWidth > 0, scarfed = a => a && a.npc && a.npc.name === DI && (a._pbsit || (DXS().s === 1 && world.mapName !== 'dx_home' && world.mapName !== 'qy_shelter'));   // 后山不围：他在那儿才说「那我把围巾带上」
  if (typeof walkFinalDraw === 'function') walkFinalDraw = (o => function (a) { try { if (scarfed(a) && !a._r365scarf && !a.moving && !a.hidden) { const im = a._pbsit ? SCF.sit : (a.face || 'down') === 'down' ? SCF.idle : null; if (okI(im)) { const c = a._pbsit ? 0 : Math.floor(now() / 320) % 4; ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.drawImage(im, c * 320, 0, 320, 480, a.x - 80, a.y - 232, 160, 240); ctx.restore(); return true; } } } catch (e) {} return o.apply(this, arguments); })(walkFinalDraw);
  // 玄天城有新旧两套坐标（r504 换过布局）：从别的图进城，换图那一步会把旧坐标换成新的；这里给的已经是新坐标，先打个 raw 记号，别再换一遍
  let FROM = ''; const raw = m => { try { if (m === 'xt_city' && world.mapName !== 'xt_city' && window.R504 && R504.on()) F().r504_pos = 'raw'; } catch (e) {} };
  const cityXY = name => { const n = ((TMAPS.xt_city || {}).npcs || []).find(q => q.name === name), U = (c, r) => [(c + .5) * 64, (r + .8) * 64]; if (!n) return null; if (window.R504 && R504.on()) { if (n._r504p && n._r504p.n) return U(...n._r504p.n); if (R504.conv) return R504.conv(...U(n.c, n.r), true); } return U(n.c, n.r); };
  // 借一张图演一小段，演完回原处（外门那套换场）
  async function stage(o, nightOn) { if (!R || !R.go) return false; const T = TMAPS[o.map]; if (!T) return false; const n0 = T.night, prep = o.prep; o.prep = () => { CM.n++; CM.k = 1; CM.on = 0; if (prep) prep(); if (o.away) P().x = -3000; };   /* away：这场叶孤星不在（他不该看见），人挪到画面外，收台子时自己回原处 */ if (nightOn) T.night = true;
    if (!STG) REAL = R1.HD.n ? { hud: R1.HD.hud, lk: R1.HD.lk } : { hud: S.hud, lk: !!world.locked }; if (!STG) FROM = world.mapName; STG = 1; STM = 1; raw(o.map); try { await limit(R.go(o), 16000); } catch (e) { console.warn('R1326B 台子', e); } STM = 0; STT = T_(); if (nightOn) after(() => { T.night = n0; }); after(here => { if (here && STG) stageOff(true); }); return true; }
  // 收台子：任务栏、能不能走动，都照开演之前的样子还回去（over = 话已经说完了，一定放开让人走）
  // 万一剧情自己换了地图、台子还没收：悄悄收掉，人留在新地图上，不能一直锁着
  let STM = 0, STT = null; const bail = () => { STG = 0; const m = world.mapName, p = P(), c = p.x / 64 - .5, r = p.y / 64 - .8, f = p.face; S.fade = 1; raw(FROM); R.back(); raw(m); tileSetMap(m, c, r, f); S.scene = drawMap; restore(false); tween(400, t => { S.fade = 1 - t; }); };
  let REAL = null; const restore = over => { const r = REAL || { hud: true, lk: false }; REAL = null; S.hud = r.hud; if (!over) world.locked = r.lk; else if (!talking()) world.locked = false; };
  async function stageOff(over) { if (!STG) return; STG = 0; STW = WRK = YAN = CKB = null; try { if (R && R.on()) { raw(FROM); if (S.fade > .9) { const f = R.back(); if (f) await limit(f(), 7000); await fadeIn(450); } else await limit(R.close(), 9000); } } finally { restore(over); } }
  const doorAt = (m, to) => { const d = ((TMAPS[m] && TMAPS[m].doors) || []).find(q => q && q.to === to); return d ? (d.rect ? [(d.rect[0] + d.rect[2]) / 2, d.rect[3]] : [d.x + (d.rw || 40) / 2, d.y + (d.rh || 16)]) : null; };
  // 丹霞堂的炉子（柜台右边矮凳上那只带盖的铜炉）：x、地面 y、炉盖离地多高。掌柜先走到炉子跟前，说完话再回原处
  // 丹霞堂掌柜坐着的样子（中秋夜那桌饭现成的几张：坐、低头看、往嘴里送）
  let YAN = null, CKB = null; const YF = {}; for (const k of ['sit', 'look', 'eat']) { const im = new Image(); im.src = 'r365/yan_' + k + '.webp'; YF[k] = im; }
  const sitter = (x, y) => R.thing(x, y, b => { const im = YF[b._k || 'sit']; if (!okI(im)) return; const k = 1;   /* 画人的那一层已经按地图放大过了 */ ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 2, 24 * k, 7 * k, 0, 0, 7); ctx.fill(); ctx.drawImage(im, b.x - 80 * k, b.y - 232 * k, 160 * k, 240 * k); });
  const furnace = () => { const q = obj('dx_04'); return q ? { x: q.x + q.w / 2, y: (q.sy || q.y + q.h) + 1, up: (q.sy || q.y + q.h) - q.y - q.h * .5 } : null; };
  async function toFurnace() { const a = a_(XI), q = furnace(); if (!a || !q || a._pbf) return; const x0 = a.x, y0 = a.y, f0 = a.face; a._pbf = 1; await limit(go(a, ...spot(q.x - 48, q.y + 14), 130), 1300); face(a, 'right'); after(async here => { a._pbf = 0; if (!here) return; await go(a, x0, y0, 130); face(a, f0 || 'down'); }); }
  // 糖桂花：一小撮从手里落到笼屉上（spill = 撒多了，有些落到外头去）
  const petals = (x, y, up, n, ms, spill) => { if (!R) return; const rnd = i => { const v = Math.sin(i * 127.1 + n * 11.7) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < n; i++) { const a = R.thing(x, y + 1 + i * .01, b => { ctx.translate(b.x, b.y - (b._z || 0)); ctx.fillStyle = i % 3 ? '#f0b53a' : '#ffd976'; ctx.beginPath(); ctx.ellipse(0, 0, 1.5, 1.1, i, 0, 7); ctx.fill(); }); const out = spill && i % 4 === 0, dx = (rnd(i) - .5) * (out ? 62 : 24), z1 = out ? 1 + rnd(i + 50) * 5 : 30 + rnd(i + 90) * 10; a._z = up; a.alpha = 0; nap(i * ms / n).then(() => { a.alpha = 1; return tween(420, t => { a.x = x + dx * t; a._z = up + 10 * Math.sin(t * Math.PI) - (up - z1) * t * t; }); }); after(() => rm(a)); } };
  Object.assign(ACT, {
    async stageOff() { await stageOff(); },
    async boxGive() { await pass('r1326pb/box.webp', XI, Y, 18); },   // 第一批里递的是一张红帖子，换成木匣
    async danOpen() { const a = a_(XI), q = furnace(); if (!a) return; await toFurnace(); await close(XI, 1.6); hook(); if (q) { steam(q.x, q.y + 1, q.up, .4, 3000); await tween(300, t => { a._tilt = .08 * t; }); await nap(700); await tween(300, t => { a._tilt = .08 * (1 - t); }); a._tilt = 0; } await nap(200); face(a, Y); },
    // 了结以后再去：丹霞堂里就他一个人守着炉子，身旁空着一张凳子（下一句就问「旁边这张空凳子……」）
    async stoolSee() { await toFurnace(); const a = a_(XI); if (!a || !R) return; const t = R.prop('r347/stool.webp', a.x - 62, a.y + 6, 46, {}); after(() => rm(t)); t.alpha = 0; await see(a.x - 24, a.y - 46, 1.6); await tween(260, v => { t.alpha = v; }); await nap(900); },
    // 一口茶喷在炉盖上：往前一呛，炉子上冒一股白气
    async teaSpray() { const a = a_(XI); if (!a) return; await toFurnace(); await close(XI, 1.6); hook(); const q = furnace(), x = q ? q.x : a.x + 40, y = q ? q.y : a.y + 2, up = q ? q.up : 40, s = x > a.x ? 1 : -1; face(a, s > 0 ? 'right' : 'left'); await tween(140, t => { a._tilt = -.07 * s * t; }); await tween(120, t => { a._tilt = s * (-.07 + .26 * t); }); steam(x, y, up, .6, 2600); steam(x + 12, y + 1, up - 8, .45, 2100); steam(x - 12, y + 1, up - 4, .4, 1800); S.shake = 3; await nap(420); await tween(420, t => { a._tilt = .19 * s * (1 - t); }); a._tilt = 0; await nap(500); },
    // 转过去低头拨炉灰，拨了好几下
    async pokeAsh() { const a = a_(XI); if (!a) return; await toFurnace(); await close(XI, 1.6); hook(); const q = furnace(), x = q ? q.x : a.x + 40, s = x > a.x ? 1 : -1; face(a, s > 0 ? 'right' : 'left'); await tween(320, t => { a._tilt = .17 * s * t; }); for (let i = 0; i < 3; i++) { if (q) steam(q.x - s * 12, q.y + 1, q.up * .35, .2, 700); await tween(230, t => { a._tilt = s * (.17 + .045 * Math.sin(t * Math.PI)); }); await nap(150); } await nap(700); await tween(360, t => { a._tilt = .17 * s * (1 - t); }); a._tilt = 0; },
    // 接过桂花糕，没打开，就那么托着
    async cakeHold() { await close(XI, 1.6); await pass(CAKES, Y, XI, 20); const a = a_(XI); if (!a) return; face(a, Y); await show(XI, CAKES, 20, 1700, { dx: 12, up: 44 }); },
    async balmHold() { await close(XI, 1.6); await pass('r324/cloth_bundle.webp', Y, XI, 18, 620); await show(XI, 'r324/cloth_bundle.webp', 18, 1200, { dx: 12, up: 46 }); },
    // 师弟：凑近看字、倒茶、看字条
    async herbOpen() { const a = a_(DI); if (a) await see(a.x, a.y - 60, 1.55); await nap(700); },
    async boxOpen() { await close(DI, 1.6); await pass('r1326pb/box.webp', Y, DI, 18, 560); const a = a_(DI); if (!a) return; await show(DI, 'r1220ic/k_life_note.webp', 17, 1100, { dx: 10, up: 48, to: 74, tms: 420 }); },
    async teaPour() { await close(DI, 1.6); const a = a_(DI); if (!a || !R) return; hook(); const s = P().x < a.x ? -1 : 1, x = a.x + s * 34, y = a.y + 5; const c = R.prop(CUPI, x + s * 10, y, 11, { sh: 0, up: 30 }), p = R.prop('r365/teapot.webp', x - s * 6, y + .5, 17, { sh: 0, up: 44, flip: s < 0 }); p.alpha = c.alpha = 0; await tween(200, t => { p.alpha = c.alpha = t; }); await tween(360, t => { p._tilt = -.5 * s * t; }); await nap(900); steam(x + s * 10, y + 1, 40, .16, 2400); await tween(300, t => { p._tilt = -.5 * s * (1 - t); }); await tween(200, t => { p.alpha = 1 - t; }); rm(p); await pass(CUPI, { x: c.x, y: c.y, npc: 0 }, Y, 11, 480); rm(c); },
    async noteRead() { await close(DI, 1.6); const a = a_(DI); if (!a) return; face(a, 'down'); await show(DI, 'r1220ic/k_life_note.webp', 18, 1800, { dx: 10, up: 48, to: 72, tms: 420 }); },
    // 一块一块撒糖桂花
    async cakeSugar() { await close(DI, 1.6); const a = a_(DI); if (!a || !R) return; hook(); face(a, 'down'); const x = a.x + 4, y = a.y + 6, c = R.prop(CAKES, x, y, 26, { sh: 0, up: 22 }); a._pbcake = c; after(() => { rm(c); a._pbcake = null; }); c.alpha = 0; await tween(220, t => { c.alpha = t; }); steam(x, y + 1, 46, .3, 5200); for (let i = 0; i < 3; i++) { petals(x - 7 + i * 7, y + 1, 58, 5, 260); await tween(420, t => { a._tilt = .04 * Math.sin(t * Math.PI * 2); }); await nap(160); } a._tilt = 0; },
    async sugarSpill() { await close(DI, 1.6); const a = a_(DI); if (!a || !R) return; hook(); face(a, 'down'); let c = a._pbcake; const x = a.x + 4, y = a.y + 6; if (!c || !(world.actors || []).includes(c)) { c = R.prop(CAKES, x, y, 26, { sh: 0, up: 22 }); after(() => rm(c)); await nap(200); } petals(x, y + 1, 62, 30, 460, 1); await nap(1300); },
    // 百草轩的门关了一半，掌柜坐在门边
    async doorSit() { const a = a_(DI), p = P(); if (!a) return; await dim(1, 320); const d = door(), x0 = a.x, y0 = a.y, f0 = a.face, q = spot(d[0] + 170, d[1] - 34); a.x = q[0]; a.y = q[1]; a._pbsit = 1; a.home = null; a.wait = 1e9; face(a, 'down'); const u = spot(q[0] - 94, q[1] - 32);   /* 坐在门垫右边，别坐在出门的光圈上 */ p.x = u[0]; p.y = u[1]; face(p, a); world.trail = []; (world.followers || []).forEach((g, i) => { g.x = u[0] - 54 - i * 40; g.y = u[1] - 6; }); const c = R && R.prop(CUPC, a.x + 2, a.y + 1, 11, { sh: 0, up: 44 }); world.cam = null;
      after(() => { if (c) rm(c); a._pbsit = 0; a.x = x0; a.y = y0; face(a, f0 || 'down'); }); await nap(60); await dim(0, 380); },
    // 没说开的那个结局：青阳的门口一个人坐着；玄天城东厢的灯，盏托还空着
    async endSit() { const d = doorAt('qy_town', 'qy_herb'); if (!d) return; await stage({ away: 1, map: 'qy_town', at: [d[0] + 700, d[1] + 420, 'down'], cam: [d[0] + 10, d[1] - 30], zoom: 1.25, cast: {}, prep() { const s = R.thing(d[0] + 4, d[1] + 14, b => { if (okI(SCF.sit)) { const k = 1;   /* 画人的那一层已经按地图放大过了 */ ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 2, 26 * k, 8 * k, 0, 0, 7); ctx.fill(); ctx.drawImage(SCF.sit, b.x - 80 * k, b.y - 232 * k, 160 * k, 240 * k); } }); void s; const c = R.prop(CUPC, d[0] + 6, d[1] + 15, 11, { sh: 0, up: 44 }); void c; } }, true); await nap(600); },
    async endEast() { if (!TMAPS.dx_east) return; await stage({ away: 1, map: 'dx_east', at: [120, 700, 'down'], cam: [700, 300], zoom: 1.25, prep() { YAN = sitter(704, 372); R.prop('r347/stool.webp', 681, 366, 44, { sh: 0 }); CKB = R.prop(CAKES, 792, 367, 36, { sh: 0, up: 78 }); } }, true); await nap(500); },
    async endEat() { const a = YAN; if (!a) return; for (let i = 0; i < 4; i++) { a._k = 'eat'; await nap(520); a._k = i % 2 ? 'sit' : 'look'; await nap(620); } a._k = 'look'; if (CKB) { const c = CKB; await tween(500, t => { c.alpha = 1 - t; }); } await nap(500); },
    // 说错话的那个结局：茶盏包好放进匣子；掌柜打开匣子；茶盏放回盏托，刚好合上，灯灭了
    async cupWrap() { await close(DI, 1.6); const a = a_(DI); if (!a) return; face(a, 'down'); await show(DI, CUPC, 12, 700, { dx: 8, up: 46 }); await show(DI, 'r1326pb/box.webp', 19, 700, { dx: 8, up: 44 }); },
    async boxBack() { if (!TMAPS.xt_danxia) return; const n = ((TMAPS.xt_danxia.npcs || []).find(q => q.name === XI)) || {}, x = ((n.c || 15) + .5) * 64, y = ((n.r || 8) + .8) * 64; await stage({ away: 1, map: 'xt_danxia', at: [x - 420, y + 230, 'right'], cam: [x, y - 40], zoom: 1.3, only: false }); const a = a_(XI); if (!a) return; face(a, 'down'); await show(XI, 'r1326pb/box.webp', 19, 650, { dx: 8, up: 44 }); await show(XI, CUPC, 12, 1700, { dx: 8, up: 46, to: 62 }); },
    async cupFit() { if (!TMAPS.dx_east) return; const B = TMAPS.dx_east.baked, o = B && (B.objs || []).find(q => /tea_single/.test(q.id || '')); await stage({ away: 1, map: 'dx_east', at: [120, 700, 'down'], cam: o ? [o.x + o.w / 2, o.y + o.h / 2 + 30] : [840, 290], zoom: 1.6 }, true); const q = obj('r347_tea_single'); await nap(700); if (q) { const im0 = q.img; q.img = 'r347_tea_pair'; snd('sfx_star', .3); after(() => { q.img = im0; }); } await nap(1500); await dim(1, 900); await nap(300); },
    async digHerb() { const a = a_(DI); if (!a) return; hook(); face(a, 'down'); await see(a.x, a.y - 50, 1.35); for (let i = 0; i < 3; i++) { await tween(260, t => { a._tilt = .24 * t; }); snd('sfx_rock', .2); await tween(260, t => { a._tilt = .24 * (1 - t); }); await nap(140); } a._tilt = 0; await nap(300); face(a, Y); },
  });
  // =====================================================================================
  // 迟了一刻的灯 · 万宝楼的赝品 · 三十个名字
  // =====================================================================================
  const LEI = '雷大勇', WU = '倚翠楼侍女', QIN = '秦老', GS = '贵客的管事', BOWL = 'r297/s/jail_chipped_bowl_24x13.webp', TIE = 'r1220ic/k_xt_tiezi.webp', OLDP = 'r1220ic/k_xt_zhangye.webp';
  // 镜头从一头慢慢扫到另一头
  async function pan(x0, y0, x1, y1, k, ms) { await see(x0, y0, k, 520); const n = ++CM.n, T = T_(), dy = .12 * H / VZ(); await tween(ms, t => { if (n !== CM.n || T_() !== T) return; const e = ez(t); aim(L(x0, x1, e), L(y0, y1, e) + dy, k); }); }
  // 万宝楼散场那几张整条帧：[几格, 每格宽]（源图两倍大，画到 160/256×240）；新雅间的墙往右挪了、案离墙近了，跟着换算（和 r326 一样）
  let STW = null, WRK = null; const A3 = { a: [4, 160], b: [3, 160], c: [6, 160], d: [4, 160], e: [3, 256], f: [3, 256], g: [4, 256], h: [1, 256], i: [1, 160] }, A3I = {}, NV = () => !!(window.R1288 && R1288.on && R1288.on.xt_wanbao_vip), vx = x => NV() ? x + 129 : x, vy = y => NV() ? Math.round(345 + (y - 370) * .8) : y;
  const strip3 = (k, x, y) => { for (const n of Object.keys(A3)) if (!A3I[n]) { const im = new Image(); im.src = 'r332/a03' + n + '.webp'; A3I[n] = im; } const t = R.thing(vx(x), vy(y), b => { const [n, w] = A3[b._s], im = A3I[b._s]; if (!okI(im)) return; const z = 1, sw = im.naturalWidth / n; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(b.x, b.y - 2, 24 * z, 7 * z, 0, 0, 7); ctx.fill(); ctx.drawImage(im, Math.min(n - 1, b._f || 0) * sw, 0, sw, im.naturalHeight, b.x - w / 2 * z, b.y - 232 * z, w * z, 240 * z); }); t._s = k; t._f = 0; return t; };
  const nod = async (n, v = .08, ms = 260) => { const a = a_(n); if (!a) return; hook(); const s = a.face === 'left' ? -1 : 1; await tween(ms, t => { a._tilt = v * s * t; }); await nap(180); await tween(ms, t => { a._tilt = v * s * (1 - t); }); a._tilt = 0; };
  Object.assign(ACT, {
    async crouch(e) { const [x, y] = where(e); hook(); await see(x, y, e.k); const p = P(), s = p.x < x ? 1 : -1; face(p, s > 0 ? 'right' : 'left'); await tween(300, t => { p._tilt = .2 * s * t; }); await nap(900); await tween(300, t => { p._tilt = .2 * s * (1 - t); }); p._tilt = 0; },
    async bloodTrail() { const o = obj('hx_blood') || { x: 300, y: 500, w: 400, h: 60 }; for (const x of [o.x + 60, o.x + 200, o.x + 340]) clear(x, o.y + 20); await pan(o.x + o.w - 20, o.y + o.h / 2, o.x + 30, o.y + o.h / 2, 1.5, 1900); },
    // 左手去够酒碗：人朝着我们，他的左手在画面右边
    async leiBowl() { await close(LEI, 1.8); const a = a_(LEI); if (!a) return; face(a, 'down'); await show(LEI, BOWL, 11, 1100, { side: 1, dx: 19, up: 30, to: 62, tms: 480 }); },
    async cupSlip() { await close(WU, 1.9); const a = a_(WU); if (!a || !R) return; hook(); face(a, 'down'); const c = R.prop('r1326pb/cup.webp', a.x + 12, a.y + 4, 12, { sh: 0, up: 48 }); c.alpha = 0; await tween(160, t => { c.alpha = t; }); await nap(260); await tween(260, t => { c._z = L(48, 30, t * t); }); const x0 = c.x; await tween(1300, t => { const k = 1 - t; c._tilt = Math.sin(t * 26) * .55 * k; c.x = x0 + Math.sin(t * 13) * 9 * k + 10 * t; c._z = 30 + Math.abs(Math.sin(t * 26)) * 3 * k; }); c._tilt = 0; await nap(500); after(() => rm(c)); },
    async cupWipe() { await close(WU, 1.9); const a = a_(WU); if (!a || !R) return; face(a, 'down'); const c = R.prop('r1326pb/cup.webp', a.x + 6, a.y + 4, 12, { sh: 0, up: 46 }); c.alpha = 0; await tween(160, t => { c.alpha = t; }); const x0 = c.x; await tween(1500, t => { c.x = x0 + Math.sin(t * 22) * 2.2; }); await tween(200, t => { c.alpha = 1 - t; }); rm(c); },
    async hallChaos() { S.shake = 12; snd('sfx_boom', .45); const a = a_(LEI), G = near(700).filter(b => who(b) !== LEI).slice(0, 5); G.forEach((b, i) => nap(i * 90).then(() => sway(b, .07, 420))); if (a) { const q = (world.map.def.doors || []).find(d => d && d.to === 'xt_city'), xy = q ? (q.rect ? [(q.rect[0] + q.rect[2]) / 2, (q.rect[1] + q.rect[3]) / 2] : [q.x + (q.rw || 40) / 2, q.y + (q.rh || 16) / 2]) : null; await nap(260); await limit(leave(LEI, xy, 210), 3600); } else await nap(700); },   // 从门垫上跑出去
    async bowlSpin() { const a = (world.actors || []).find(b => who(b) === LEI && b.hidden), x = a && a.home ? a.home[0] : 760, y = a && a.home ? a.home[1] : 905; await see(x, y - 10, 1.6); if (!R) return; hook(); const c = R.prop(BOWL, x, y, 13, { up: 0 }); await tween(1700, t => { c._tilt = Math.sin(t * 30) * .5 * (1 - t); c.x = x + Math.sin(t * 15) * 7 * (1 - t); }); after(() => rm(c)); },
    async leiFlip() { const a = a_(LEI); S.shake = 14; snd('sfx_boom', .55); if (!a) return; hook(); face(a, Y); await tween(260, t => { a._z = 16 * Math.sin(t * Math.PI); }); a._z = 0; await sway(a, .06, 240); },
    // —— 万宝楼 ——
    // 三天后：换到二楼雅间。管事走到北墙底下 → 指着墙上那把剑开口 → 掌柜一挥手，伙计踮脚摘下来递过去 → 管事捧着剑走了，墙上只剩一道浅印
    // 帧用现成的 r332/a03a～i（当初画好没用上的高清版；r326 那段「回忆 03」是同一场戏，这里演了就不再单放）
    async vipLater() { if (!TMAPS.xt_wanbao_vip) return; await stage({ away: 1, map: 'xt_wanbao_vip', at: [560, 760, 'up'], cam: [vx(800), 300], zoom: 1.12, only: false, prep() { STW = strip3('a', 820, 465); WRK = strip3('i', 758, 445); } }); for (const n of [QIN]) { const a = a_(n); if (a) a.hidden = true; }
      const b = put('万宝楼掌柜', vx(640), vy(440), 'right', { alpha: 0 }); if (b) fade(b, 1, 300); const g = STW; if (!g) return; for (let i = 0; i < 12; i++) { g._f = i % 4; [g.x, g.y] = [vx(820), vy(465 - 79 * (i + 1) / 12)]; await nap(110); } g._s = 'b'; g._f = 0; },
    async stewardPoint() { const g = STW; if (!g) return; g._s = 'b'; for (let i = 0; i < 3; i++) { g._f = i; await nap(260); } },
    async swordTaken() { const g = STW, w = WRK, b = a_('万宝楼掌柜'), q = obj('clue_wall_sword_4'); if (b) await nod(b, .1, 160); if (!g || !w) return;
      w._s = 'c'; for (let i = 0; i < 6; i++) { w._f = i; w.y = vy(445 - 95 * (i + 1) / 6); await nap(140); } w._s = 'd'; w._f = 0; await nap(220); w._f = 1; await nap(420); snd('ui_click', .5);
      if (q) { const x0 = q.x; q.x = -4000; const m = R.thing(x0 + q.w / 2, q.y + q.h, c => { const im = K.pic('r1288room/xt_wanbao_vip/empty.webp'); if (im) ctx.drawImage(im, c.x - q.w / 2, c.y - q.h, q.w, q.h); }); after(() => { q.x = x0; rm(m); }); }
      w._f = 2; await nap(240); w._f = 3; await nap(280); w._s = 'e'; for (const [f, x, y] of [[0, 758, 350], [1, 752, 369], [2, 736, 386]]) { w._f = f; w.x = vx(x); w.y = vy(y); if (f === 0) { g._s = 'f'; g._f = 0; } await nap(280); } w._s = 'h'; w._f = 0; g._f = 1; snd('sfx_ice', .25); await nap(280); g._f = 2; await nap(420); nap(1500).then(() => { w._s = 'i'; w._f = 0; });
      g._s = 'g'; (async () => { for (let i = 0; i < 22; i++) { g._f = i % 4; g.x = vx(820 - 10.3 * (i + 1)); g.y = vy(386 + 3.95 * (i + 1)); await nap(110); } await tween(260, t => { g.alpha = 1 - t; }); })(); await nap(1300); },
    async nightRing() { const v = S.fade || 0; await dim(.5, 700); snd('sfx_sword_ring', .3); await nap(1500); S.fade = v; await dim(0, 400); },
    async wuTaken() { const a = a_('小伍'); if (a && window.R322_TAKEN) { R322_TAKEN(a); await nap(1700); } },
    // 秦老说话，眼睛望着别处
    async qinBlind() { const a = a_(QIN); if (!a) return; await see(a.x, a.y - 60, 1.7); face(a, P().y > a.y + 30 ? (P().x > a.x ? 'left' : 'right') : 'down'); await nap(900); },
    async swordPan() { await pan(800, 130, 902, 130, 2, 2300); glint(902, 200, 70, .07, 1100); },
    async stewardCold() { const a = a_(GS); if (a) await see(a.x, a.y - 66, 1.8); await nap(500); },
    async bossSlap() { const a = a_('万宝楼掌柜'); if (a) { await nod(a, .12, 150); } },
    // —— 三十个名字 ——
    async seatWarm() { const [x, y] = where({}); await see(x, y, 1.6); const s = steam(x, y + 30, 40, .2, 2600); void s; await nap(700); },
    // 杜仲的屋子一直没画：借一间带书案、书架的空屋子，伙计领着进门，案上摊着那张纸
    async duRoom() { const m = TMAPS.xt_home_song ? 'xt_home_song' : 'xt_home_zheng', B = (TMAPS[m] || {}).baked, d = B && (B.objs || []).find(o => o.id === 'desk'); if (!d) return; const x = d.x + d.w / 2, y = d.sy || d.y + d.h; await stage({ map: m, at: [x - 30, y + 66, 'up'], cam: [x - 60, y - 40], zoom: 1.3, prep() { const p = R.prop(OLDP, x + 6, y + 1, 30, { sh: 0, up: Math.max(24, d.h * .5) }); void p; const h = put('丹霞堂伙计', x - 150, y + 60, 'right'); void h; } }); await nap(500); },
    async seeDye() { const g = (world.actors || []).find(a => a.npc && a.npc.name === '旧染坊'); if (g) await see(g.x, g.y - 70, 1.35); },
    // 月晦夜：散修一个接一个走进院门
    async dyeMarch() { const g = cityXY('旧染坊'); if (!g) return; const [x, y] = g; await stage({ away: 1, map: 'xt_city', at: [x - 560, y + 300, 'right'], cam: [x + 30, y + 10], zoom: 1.15 }, true); const N = ['等着入场的散修', '抱着刀的散修', '外乡散修女子', '落第老秀才', '镖师'], A = N.map((n, i) => put(n, ...spot(x + 90 + i * 74, y + 74), 'left', { alpha: 0 })).filter(Boolean); await Promise.all(A.map(a => fade(a, 1, 220))); await Promise.all(A.map(async (a, i) => { await nap(i * 620); await limit(go(a, x, y + 16, 150), 3600); face(a, 'up'); await fade(a, 0, 240); rm(a); })); },
    async listOpen() { await close(Y, 1.4); await show(Y, OLDP, 34, 1300, { up: 44, to: 66 }); for (const n of ['等着入场的散修', '抱着刀的散修']) face(n, Y); },
    async duOut() { const p = P(); if (a_('杜仲')) return; const A = ['等着入场的散修', '抱着刀的散修'].map(a_).filter(Boolean), d = [p.x + 330, p.y - 40]; await Promise.all(A.map((a, i) => limit(go(a, ...spot(d[0] + (i ? 40 : -40), d[1]), 190), 2200))); const z = put('杜仲', ...spot(d[0], d[1] - 6), 'down', PIX('q4') ? { alpha: 0, look: { key: 'none', cx: 'villager_m', h: 116 } } : { alpha: 0 }); if (z && PIX('q4')) { for (let i = 0; i < 25 && !okI(qi('q4')); i++) await nap(60); await see(p.x + 175, p.y - 56, 1.4); } if (z && PIX('q4')) sheetOn(z, 'q4', 5, (t, q) => q.moving ? 1 + (t / 190 | 0) % 4 : 0); if (z) { await fade(z, 1, 300); await Promise.all([limit(go(z, ...spot(p.x + 110, p.y), 80), 3400), ...A.map((a, i) => limit(go(a, ...spot(p.x + 110 + (i ? 52 : -52), p.y - 10), 84), 3400))]); face(z, Y); } },
    async cardSign() { await close('抱着刀的散修', 1.4); const n = '抱着刀的散修'; if (!a_(n)) return; await bow(n); await show(n, TIE, 22, 900, { up: 40, to: 60 }); if (a_('等着入场的散修')) await pass(TIE, n, '等着入场的散修', 22, 560); },
    async cardRound() { const L0 = ['等着入场的散修', '沈霜', Y].filter(n => a_(n)); for (let i = 0; i + 1 < L0.length; i++) await pass(TIE, L0[i], L0[i + 1], 22, 560); },
  });

  // =====================================================================================
  // 名录
  // =====================================================================================
  const HEI = { key: 'none', cx: 'villager_m', w9: 'heipao', h: 118 }, COP = () => (K.look('守门的捕快') ? '守门的捕快' : { key: 'none', cx: 'town_guard', h: 118 });
  let HANG = null; const hangIm = new Image();
  function hangMan(x, y) { if (HANG && (world.actors || []).includes(HANG)) return HANG; if (!R) return null; if (!hangIm.src) hangIm.src = 'r295/w_heipao.webp'; const k = 116 / 220; HANG = R.thing(x, y, b => { if (PIX('q5')) { const q5 = qi('q5'); if (!okI(q5)) return; const h5 = 262, w5 = h5 * q5.naturalWidth / q5.naturalHeight; ctx.translate(b.x, b.y - 244); ctx.rotate(Math.sin(now() / 760) * .05 * (b.sw == null ? 1 : b.sw)); ctx.drawImage(q5, -w5 / 2, 0, w5, h5); return; } if (!okI(hangIm)) return; const h = 236 * k; ctx.translate(b.x, b.y - 208); ctx.rotate(Math.sin(now() / 760) * .06 * (b.sw == null ? 1 : b.sw)); ctx.strokeStyle = '#3a3026'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 6); ctx.stroke(); ctx.scale(1, -1); ctx.drawImage(hangIm, 0, 0, 224, 240, -112 * k, -h, 224 * k, 240 * k); }); HANG.alpha = 0; after(() => { rm(HANG); HANG = null; }); return HANG; }
  const tub = () => ((T_() || {}).objs || []).filter(o => /tub|bath|barrel|basin/.test((o.id || '') + (o.img || ''))).sort((a, b) => b.w * b.h - a.w * a.h)[0];
  async function killer(x, y, toX, toY) { const a = put('黑袍刺客', x, y, 'down', { alpha: 0, look: HEI }); if (!a) return null; hook(); a._z = 0; const x0 = a.x, y0 = a.y; await tween(420, t => { a.alpha = Math.min(1, t * 3); a.x = L(x0, toX, ez(t)); a.y = L(y0, toY, ez(t)); a._z = 78 * Math.sin(t * Math.PI); }); a._z = 0; face(a, Y); return a; }
  Object.assign(ACT, {
    async bodyAway() { await dim(1, 420); await nap(520); await dim(0, 480); },
    async wetSteps() { const c = obj('water_cask'); clear(1240, 590); clear(1310, 510); await pan(c ? c.x + c.w / 2 : 1405, c ? c.y + c.h - 10 : 460, 1240, 604, 1.8, 1900); },
    async showBook() { await close('苏绫', 1.5); await pass('r290i/k_minglu_book.webp', Y, '苏绫', 24, 620); await show('苏绫', 'r290i/k_minglu_book.webp', 24, 1000, { dx: 8, up: 46, to: 56 }); },
    async liuKnee() { await close('小六', 1.5); const a = a_('小六'); if (!a) return; hook(); await tween(200, t => { a._z = -8 * t; a._tilt = .1 * t; }); await nap(420); await tween(300, t => { a._z = -8 * (1 - t); a._tilt = .1 * (1 - t); }); a._z = a._tilt = 0; },
    async hangFar() { const T = T_(), x = lim((T.mw || 960) / 2, 0, 4000), y = (T.mh || 720) * .5 + 62, p = P(), q = spot(x - 40, y + 200); p.x = q[0]; p.y = q[1]; face(p, 'up'); (world.followers || []).forEach((f, i) => { f.x = p.x + 60 + i * 44; f.y = p.y + 8; face(f, 'up'); }); world.trail = []; const h = hangMan(x, y); if (h) await tween(900, t => { h.alpha = .5 * t; }); await nap(600); },
    async hangNear() { const T = T_(), h = hangMan((T.mw || 960) / 2, (T.mh || 720) * .5 + 62), p = P(); if (h) { const q = spot(h.x - 30, h.y + 84); await limit(go(p, q[0], q[1], 120), 1800); face(p, 'up'); await see(h.x, h.y - 96, 1.2, 420); await tween(420, t => { h.alpha = .5 + .5 * t; }); } },
    async hangDown() { const h = HANG; if (!h || !R) return; await tween(700, t => { h.alpha = 1 - t; h.sw = 1 - t; }); const c = R.prop('r297/s/jail_thin_quilt_75x38.webp', h.x, h.y + 30, 46, { sh: 0 }); c.alpha = 0; await tween(420, t => { c.alpha = t; }); after(() => rm(c)); await nap(500); },
    // 出了后巷：换到花婆家门外（夜里），捕快等在那儿；图到了（q6）就是捕快牵着马
    async horseMan() { const im = PIX('q6') && qi('q6'), man = (x, y) => { if (im) { const a = R.thing(x, y, b => { if (okI(im)) ctx.drawImage(im, b.x - im.naturalWidth / 4, b.y - 232, im.naturalWidth / 2, im.naturalHeight / 2); }); a.name = '捕快'; return a; } return put('捕快', x, y, 'left', { look: COP() }); };
      const n = cityXY('花婆家'); if (!n || !R) { await enter('捕快', 96, 8, { look: COP() }); return; } const [x, y] = n; await stage({ map: 'xt_city', at: [x - 70, y + 62, 'right'], cam: [x + 20, y - 14], zoom: 1.2, only: false, prep() { man(x + 84, y + 66); } }, true); await nap(500); },
    async tubStab() { const o = tub(), p = P(), x = o ? o.x + o.w / 2 : p.x + 80, y = o ? o.y + o.h : p.y; if (o) { const q = spot(x - 96, y + 16); await limit(go(p, q[0], q[1], 200), 1700); } face(p, 'right'); if (R) R.slash(x - 20, y - 6, { s: .2, up: 40, ms: 380, sort: 6 }); snd('sfx_swing', .5); await nap(260); S.shake = 10; snd('sfx_ice', .3); await killer(x, y + 2, x + 70, y + 40); await nap(260); },
    async tubBurst() { const o = tub(), p = P(), x = o ? o.x + o.w / 2 : p.x - 120, y = o ? o.y + o.h : p.y; S.shake = 10; snd('sfx_swing', .5); await killer(x, y + 2, p.x + (x < p.x ? -52 : 52), p.y - 4); },
    async killerFlee() { const T = T_(), p = P(); let a = a_('黑袍刺客'); if (!a) a = put('黑袍刺客', ...spot(p.x + 90, p.y - 10), 'up', { look: HEI }); if (!a) return; hook(); face(a, 'up'); S.shake = 12; snd('sfx_boom', .5); const y0 = a.y; await tween(520, t => { a.y = L(y0, y0 - 150, t); a._z = 70 * Math.sin(t * Math.PI * .7); a.alpha = 1 - Math.max(0, t - .6) * 2.5; }); rm(a); void T; },
    // 天蒙蒙亮，押着刘独眼从悦来客栈出来；王婆婆扔下扫帚冲上来
    async liuEscort() { const d = doorAt('qy_town', 'qy_inn'); if (!d) return; await stage({ map: 'qy_town', at: [d[0] - 130, d[1] + 120, 'right'], cam: [d[0], d[1] + 70], zoom: 1.12, prep() { const f = F(), t0 = f.res_tod || ''; if (t0 !== 'dawn') { f.res_tod = 'dawn'; after(() => { if (f.res_tod === 'dawn') f.res_tod = t0; }); } } });   /* 天蒙蒙亮 */ const G = [put('刘独眼', d[0], d[1] + 26, 'down'), put('林府护卫', d[0] - 46, d[1] + 22, 'down'), put('林府护卫', d[0] + 46, d[1] + 22, 'down')].filter(Boolean); await Promise.all(G.map(a => moveActor(a, a.x, a.y + 92, 62))); G.forEach(a => face(a, 'down')); },
    async wangRush() { const a = a_('刘独眼'); if (!a) return; const w = put('王婆婆', ...spot(a.x + 330, a.y + 50), 'left'); if (!w) return; hook(); await limit(go(w, ...spot(a.x + 62, a.y + 14), 210), 2600); face(w, a); for (let i = 0; i < 3; i++) await sway(w, .08, 420); },
    async courtSet() { const S9 = [['顾长庚', 430, 560, 'up'], ['温既白', 604, 520, 'up']]; for (const [n, x, y, f] of S9) if (!a_(n)) { const a = put(n, ...spot(x, y), f, { alpha: 0 }); if (a) fade(a, 1, 300); } await see(500, 400, 1.12, 700); await nap(500); },
    async wenDown() { const a = a_('温既白'); if (!a) return; hook(); await sway(a, .06, 420); await tween(620, t => { a._tilt = 1.32 * t * t; }); S.shake = 4; await nap(500); after(() => { a._tilt = 0; }); },
    async lookUnder() { await nod(Y, .14, 260); }, async lookUp() { const p = P(); face(p, 'up'); await nap(700); }, async lookIn() { await nod(Y, .08, 200); },
  });
  // 某人说完某一句以后，先把台子收了再往下（紧跟着就换地图的那几场）
  const shut = async () => { if (!STG) return; STG = 0; await dim(1, 380); if (R && R.on()) { raw(FROM); const f = R.back(); if (f) await limit(f(), 6000); } restore(false); };
  const TAIL = [['星旋', '（这一回，该那位「白先生」', shut], ['星旋', '（……他怎么知道我们要出城', shut]];
  // 这几句我这边已经接着演了，别的模块不用再插一段：直接交给最里头那一层
  const MINE = [/^散场(?:的)?时(?:候)?，(?:有位|一位)贵客派来的管事/];
  // 框里整句都是括号、其实是旁白的：不挂名字，按名单里的短句放
  const TURN = ['（他把空担子往肩上一搭', '（她篮子里的花瓣'];
  say = (o => function (w, t) { const s = String(t || ''); if (!w && STG && MINE.some(r => r.test(s)) && R1.hit(s)) return sayNow('', t); if (w && TURN.some(k => s.startsWith(k))) return o.call(this, '', t); const f = TAIL.find(l => l[0] === w && s.startsWith(l[1])), r = o.apply(this, arguments); return f ? (async () => { const v = await r; try { await limit(Promise.resolve().then(f[2]), 7000); } catch (e) { console.warn('R1326B', e); } return v; })() : r; })(say);

  // 括号里的动作 → 当场演（框里不写了）
  const nm = w => String(w).split('·')[0], PIC = (img, h, o) => w => show(nm(w), img, h, 900, Object.assign({ up: 42, to: 54 }, o));
  GEST.push(
    [/一把按住/, async (w, t) => { const n = String((t.match(/按住(?:门口探头的)?([^（）]{2,8})）/) || [])[1] || ''), b = a_(n), g = a_(nm(w)); if (!b || !g) return; await limit(go(g, ...spot(b.x + 46, b.y + 3), 260), 1800); face(g, b); await sway(b, .08, 380); }],
    [/挡在秦老身前/, async () => { const q = a_(QIN); if (q) await limit(go(Y, ...spot(q.x + (P().x > q.x ? 62 : -62), q.y + 12), 250), 1600); }],
    [/御剑落地/, w => { const a = a_(nm(w)); if (!a) return; hook(); snd('sfx_swing', .35); return tween(520, t => { a._z = 170 * (1 - t * t); }); }],
    [/与你并肩|与叶孤星并肩/, async w => { const p = P(); await limit(go(nm(w), ...spot(p.x + 58, p.y + 4), 210), 1500); face(nm(w), p.face || 'up'); }],
    [/递上木匣/, w => pass('r1326pb/box.webp', nm(w), near(320).filter(a => who(a) !== nm(w))[0] || Y, 18, 620)],
    [/从柜底拿出一只小木匣|从箱底取出一只匣子/, PIC('r1326pb/box.webp', 19)],
    [/塞了一张折好的字条/, PIC('r1220ic/k_life_note.webp', 16)],
    [/递过桂花糕和一小包药/, async w => { await pass(CAKES, nm(w), Y, 20, 620); await pass('r324/cloth_bundle.webp', nm(w), Y, 16, 520); }],
    [/接过金桂/, async w => { await pass('r1220ic/k_dx_gui.webp', Y, nm(w), 28, 520); await nap(500); await pass('r1220ic/k_dx_gui.webp', nm(w), Y, 28, 520); }],
    [/摸出几枚灵石/, w => pass('r155/spirit_stone.webp', nm(w), Y, 14, 560)], [/摸出一把铜钥匙/, w => pass('r290i/k_qz_lock.webp', nm(w), Y, 16, 560)],
    [/用布包好，包了/, async w => { await show(nm(w), CUPC, 12, 700, { up: 44 }); await show(nm(w), 'r324/cloth_bundle.webp', 18, 700, { up: 44 }); }],
    [/翻柜上的账册|翻开账册|翻开一本厚|翻手里的灯册/, PIC('r1220ic/k_qy_liushui.webp', 22)], [/抖开那页旧账|展开那页旧账|攥紧名单/, PIC(OLDP, 30)],
    [/抽出一张一模一样的|接过请帖|凑近一看，倒吸|反手把请帖/, PIC(TIE, 24)], [/流水账拍在|把一本流水账/, PIC('r1220ic/k_qy_liushui.webp', 24)],
    [/小小的平安符/, w => pass('r290i/c_pingan.webp', nm(w), Y, 22, 480)], [/把护腕|捧着护腕/, PIC('r290i/c_yunxing.webp', 26)], [/寄拍木牌/, PIC('r1220ic/k_xt_yaopai.webp', 20)],
    [/腿一软|软坐|瘫|腿直打颤|手一抖|发颤|发抖|吓得退/, w => sway(nm(w), .08, 460)], [/一拍柜台|往桌上一顿|醒木一拍/, w => { S.shake = 3; return nod(w, .1, 130); }],
    [/看你一眼|看向|转过身|抬起眼|抬起头/, w => face(nm(w), Y)], [/低下头|低着头|低头|点头|点点头|磕了个头|磕在地上|闭上眼|闭了闭眼|叹|吐了口气|出了一口气/, w => nod(nm(w), .09)],
    [/走过来|凑过来|凑上来|走上前|上前|追到门口|拉到|拉进/, async w => { const a = a_(nm(w)); if (!a) return; const p = P(), d = Math.hypot(a.x - p.x, a.y - p.y); if (d > 96) await limit(go(a, ...spot(p.x + (a.x > p.x ? 76 : -76), p.y + 4), 170), 1500); face(a, Y); }]);
  window.R1326B = { see, un, CM, where, show, dropIt, after, back, dim, aim, stage, stageOff, pan, nod,
    need: k => k !== 'book' || (!!IMG.r297_ledger && (S.overlay || []).some(o => o && o.draw && /库房出入簿/.test(String(o.draw)))) };   // book：近看画面里那本出入簿摊着，字都在画上
})();
