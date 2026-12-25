// ================= R943 · 天剑宗外门第一阶段支线（3 条，剧本：Gemini 12-21，作者审过）。只进测试版 =================
// ① 药园的「偷菜贼」（李木 → 蹲守 → 许大勺与受伤的小灵狐）
// ② 星湖边的折纸鹤（唐小桃 → 纪霜拦路 → 柳青青 → 周砚）
// ③ 听泉桥下的无名剑（隐藏：夜里独自走上后山听泉桥 → 老灵龟 → 陆沉舟）
// 作者 12-21 定：不写单纯偷窃、不写鬼怪；奖励给宝石 / 淬灵料 / 星辰点 / 悬赏点，不给吃的。
// 存档：S.flags.sq[id].s（0 未接 / 1 进行中 / 3 完成），步骤 S.flags.r943[id]。
(function () {
  if (window.GX_RELEASE) return;
  const F = () => (S.flags = S.flags || {});
  const sq = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });
  const step = (id, v) => { const L = F().r943 = F().r943 || {}; if (v !== undefined) L[id] = v; return L[id] || 0; };
  const late = () => (F().c9 || 0) >= 1 && !open(), openL = () => open() || late();   // 12-23：偷菜贼、无名剑下山前没做的，第九章回宗门还能接，台词换成回来以后的
  const met = () => step('r943_moon') > 0;   // 已经在别的支线里认识温念（R1252：库房那条重写后不再提她）
  const open = () => { const f = F(); return !!(f.ch1_free || f.ch1_after || f.ch2_roam || f.ch2_night || f.ch2_hall || f.ch2_liuyun) && !f.ch3; };
  const doing = id => sq(id).s === 1;   // 12-23：接下的支线不管主线走到哪都能接着做完（原来第一次下山后 open() 一关，做到一半的就没人搭理了）
  const night = () => { try { return F().qz_shi === '戌' || F().qz_shi === '子' || (window.TOD && TOD() === 'night'); } catch (e) { return false; } };
  const X = '星旋';
  const lines = L => R943S.lines(L), V = '叶孤星';
  async function pick(title, opts) { const k = await choose(title, opts); return k < 0 ? 0 : k; }
  // 12-22：剧情里写着黄昏、子夜、清晨时，画面临时切到那个时辰，这一段演完再切回来（只借用天剑宗五时辰的画面，时钟不往前走）。
  // 原来的时辰记在存档里：万一演到一半存了档，下次读进来自动还原。
  window.R943T = (() => {
    const TODS = { '卯': 'dawn', '酉': 'dusk', '戌': 'night', '子': 'night' };
    let depth = 0, lock = null;
    function set(s) {
      const f = F();
      if (!f.r943_tod) f.r943_tod = { shi: f.qz_shi || '', tod: f.res_tod || '', clk: f.clk ? Object.assign({}, f.clk) : null };
      if (lock === null) { lock = !!world.locked; world.locked = true; }   // 演的时候不让别的自动事件插进来
      f.qz_shi = s; f.res_tod = TODS[s] || '';
    }
    function back() {
      const f = F(), k = f.r943_tod; if (!k) return;
      f.qz_shi = k.shi; f.res_tod = k.tod; if (k.clk) f.clk = k.clk; delete f.r943_tod;
    }
    async function run(fn) {
      depth++;
      try { return await fn(); }
      finally {
        if (--depth === 0 && (F().r943_tod || R943S.on())) {
          const tod = !!F().r943_tod; try { await fadeOut(450); } catch (e) {}
          back(); const moved = R943S.back(); if (tod) await new Promise(r => setTimeout(r, 900));   // 底图每 0.8 秒认一次时辰，换好再亮
          if (moved) await moved();
          try { await fadeIn(450); } catch (e) {}
          if (lock !== null) { world.locked = lock; lock = null; }
        }
      }
    }
    setInterval(() => { try { if (!depth && S.flags && S.flags.r943_tod) back(); } catch (e) {} }, 1000);
    return { set, back, run };
  })();
    // 12-22 画面调度（舞台）：剧情写「换了地方、来了人、动了手」时，地图、站位真的跟着换，整段演完回到原来的地图和位置。
  // 只用现成素材，台词一句不动。演到一半不自动存档，免得下次读档落在戏里的地方。
  window.R943S = (() => {
    const HERO = '叶孤星', nap = ms => new Promise(r => setTimeout(r, ms)), now = () => performance.now();
    let st = null, guard = 0;
    // 换图时 R162 会按「出没出天剑宗」改时辰（星湖不算在内，会被放回白天）：戏里定好的时辰换完图照旧
    function swapMap(m, ...a) { const f = S.flags, q = f.qz_shi, o = f.res_tod, c = f.clk && Object.assign({}, f.clk); tileSetMap(m, ...a); if ((f.r943_tod || /^tj_/.test(m)) && (f.qz_shi !== q || f.res_tod !== o)) { f.qz_shi = q; f.res_tod = o; if (c) f.clk = c; } }
    // ---- 图 ----
    const IM = {};
    const pic = f => { let o = IM[f]; if (!o) { o = IM[f] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = f; } return o.ok ? o.im : null; };
    async function load(...fs) { const t0 = now(); fs.forEach(pic); while (fs.some(f => !pic(f)) && now() - t0 < 6000) await nap(60); }
    const F_ROC = 'r718_funiu/s/r718_forest_roc.webp', F_YE = 'r210/ye_A_cast.webp', F_SLASH = 'fx/fx3_slash_blue.webp', F_THRUST = 'fx/fx4_thrust.webp', F_BURST = 'fx/fx3_burst_blue.webp',
      F_POT = 'r1219life/props/kettle.webp', F_MEAT = 'r1219life/props/prep.webp', F_WOOD = 'r1229life/yard/D/007_wood.webp', F_FEATHER = 'nayue/feather.webp',
      F_REED = 'r871/tj_yj_b/定稿2/02_山石草木/023_岩岸芦苇.png', F_SWORD = 'r424/f1/broken_sword_1.webp', F_PEARL = 'r400i/g_shui.webp', F_PLANT = 'r293/o_broadplant_2.webp', F_STONE = 'r155/spirit_stone.webp', F_NOTE = 'r297/s/old_prop_document_30x42.webp',
      F_TEA = 'r365/teapot.webp', F_MUSH = 'cx2/forest_mushrooms.webp', F_BASKET = 'r344/s/02A_herb_basket.webp', F_LAMP = 'r239/r_healing_lantern.webp', F_BOWL = 'r297/s/jail_chipped_bowl_24x13.webp', F_TRAY = 'r1229life/garden/D/003_trays.webp', F_CUB = 'r107/n_cub.webp', F_PILLS = 'r704/pills.webp', F_BUNS = 'r1219life/props/buns.webp', F_HE = 'r943/zhihe.webp?v=1', F_TOOLS = 'r1229life/garden/D/005_tools.webp', F_TABLE = 'r1219life/props/teadesk.webp';
    // ---- 人 ----
    const find = n => n === HERO ? world.player : (world.actors || []).find(a => a._stg === n) || (world.actors || []).find(a => a._r943 === n || a._r943n === n) || (world.actors || []).find(a => a.npc && !a.npc.hidden && a.npc.name === n);
    // 没有行走图的配角，借 R782 已审的站姿：[站姿格, 头顶名字]
    const STAND = { 巡夜弟子: ['D4', '巡夜弟子'], 巡夜弟子乙: ['D3', '巡夜弟子'], 路过弟子: ['H2', '路过弟子'], 张长老: ['C2', '张长老'] };
    // 会走路的内门执事：借天剑宗弟子那套行走图（r107/wk_r118_m：正 / 背 / 侧三行，每行站 1 格 + 走 6 格，侧面朝左）
    const WALKER = { 内门执事: 1, 内门执事乙: 1 }, F_WK = 'r107/wk_r118_m.webp';
    function drawWalker(a) { const im = pic(F_WK); if (!im) return; const t = now(), s = a._wk || (a._wk = { x: a.x, y: a.y, t: -1e9 }); if (Math.hypot(a.x - s.x, a.y - s.y) > .05) s.t = t; s.x = a.x; s.y = a.y;
      const mv = t - s.t < 140, r = a.face === 'up' ? 1 : a.face === 'down' ? 0 : 2, f = mv ? 1 + Math.floor(t / 125) % 6 : 0; shadow(a.x, a.y); ctx.translate(a.x, a.y); if (r === 2 && a.face === 'right') ctx.scale(-1, 1); ctx.scale(.44, .44); ctx.drawImage(im, f * 160, r * 240, 160, 240, -80, -232, 160, 240); }
    const STUB = { width: 160, height: 240 };
    function shadow(x, y, w = 22, k = .28) { ctx.fillStyle = 'rgba(0,0,0,' + k + ')'; ctx.beginPath(); ctx.ellipse(x, y, w, w * .3, 0, 0, 7); ctx.fill(); }
    function drawStand(a) { if (!window.R782 || !R782.ready) return;
      R782.render(() => { shadow(a.x, a.y); ctx.translate(a.x, a.y); if (a.dir < 0) ctx.scale(-1, 1); ctx.scale(.457, .457); ctx.drawImage(STUB, 0, 0, 160, 240, -80, -232, 160, 240); }, null, [a], STAND[a._stg][0]); }
    function make(n, x, y, face = 'down') {
      hook();
      const p1 = window.R943NPC && R943NPC.PEOPLE.find(p => p[0] === n), p2 = window.R943Q2 && R943Q2.PEOPLE.find(p => p[0] === n);
      let a, label = n;
      if (p1) { a = addActor('n_r943_' + p1[1], x, y, n, '#cfd8ff'); a._r943 = n; }
      else if (p2 && !/^w_/.test(p2[1])) { a = addActor('n_r943b_' + n, x, y, n, '#cfd8ff'); a._r943b = n; a._r943n = n; }
      else if (p2) { a = addActor(p2[1], x, y, '', '#ddd'); a.h = 108; a.name = n; }
      else if (WALKER[n]) { a = addActor('none', x, y, '', '#ddd'); label = '内门执事'; a._stgDraw = drawWalker; }
      else if (STAND[n]) { a = addActor('none', x, y, '', '#ddd'); label = STAND[n][1]; a._stgDraw = drawStand; }
      else return null;
      a._stg = n; a.npc = { name: label, scripted: true, noLabel: !!st, mark: () => false, talk: async () => {} }; turn(a, face); if (st) st.extra.push(a); return a;
    }
    function turn(a, d) { if (typeof a === 'string') a = find(a); if (!a) return;
      if (d && !/^(up|down|left|right)$/.test(d)) { const b = find(d); if (!b) return; const dx = b.x - a.x, dy = b.y - a.y; d = Math.abs(dx) > Math.abs(dy) * .8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
      a.face = d; a.face8 = d; if (d === 'left') a.dir = -1; if (d === 'right') a.dir = 1; a.moving = false; a._r943s = a._r950s = null; }
    const drop = a => { if (typeof a === 'string') a = find(a); if (a) world.actors = world.actors.filter(b => b !== a); };
    // ---- 进出 ----
    function begin() {
      if (st) return;
      const p = world.player;
      st = { map: world.mapName, x: p.x, y: p.y, face: p.face || 'down', hud: S.hud, lock: !!world.locked, extra: [], hid: [], gone: [], moved: [], def: null };
      world.locked = true; world.path = null; world.walkTarget = null; S.hud = false; st.ph = window.PORTALS_HIDE; window.PORTALS_HIDE = 1; hook();
      clearInterval(guard); guard = setInterval(() => { if (!st) { clearInterval(guard); return; } world.locked = true; world.banner = null; if (S.toast && /^此地有/.test(S.toast.text)) S.toast = null; for (const m of world.mobs || []) if (!m.hidden) { m.hidden = true; st.hid.push(m); } }, 200);
    }
    // 后山崖顶的底图自己不分昼夜（只换天色），外门几张图的黄昏、清晨也很淡：戏里借 tileDraw 现成的夜色 / 压色画法，演完还原
    function sky() {
      const d = world.map && world.map.def, m = world.mapName, hs = m === 'tj_houshan'; if (!st || !d || !(hs || /^tj_life_/.test(m))) return;
      const t = window.TOD ? TOD() : ''; if (!st.def) st.def = [d, d.night, d.nightCol, d.tint];
      if (hs) { d.night = t === 'night'; d.nightCol = 'rgb(138,152,212)'; }
      d.tint = t === 'dusk' ? (hs ? 'rgb(255,216,176)' : 'rgb(238,208,200)') : t === 'dawn' ? 'rgb(255,240,224)' : st.def[3];
    }
    const unsky = () => { if (st && st.def) { const [d, a, b, c] = st.def; d.night = a; d.nightCol = b; d.tint = c; st.def = null; } };
    async function ready() { const t0 = now(); await nap(80); while (now() - t0 < 25000) { let b = false; try { b = !!((window.MAP_LOADING && MAP_LOADING()) || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)); } catch (e) {} if (!b) break; await nap(80); } }
    // 镜头推近：地图和人一起放大 z 倍（借镜头缩放现成的两个覆盖口），演完还原
    function zoom(z) { if (!st) return; if (st.zm) { const [m, a, b] = st.zm; if (a == null) delete ZOOM_TEST[m]; else ZOOM_TEST[m] = a; if (b == null) delete CHAR_SCALE_TEST[m]; else CHAR_SCALE_TEST[m] = b; st.zm = null; }
      if (z && z !== 1) { const m = world.mapName, A = window.ZOOM_TEST = window.ZOOM_TEST || {}, B = window.CHAR_SCALE_TEST = window.CHAR_SCALE_TEST || {}, q = A[m] || (typeof MAP_ZOOM === 'object' && MAP_ZOOM[m]) || 1, k = Math.min(z, 1 / q), c = B[m] || (typeof CHAR_SCALE === 'object' && CHAR_SCALE[m]) || 1; st.zm = [m, A[m], B[m]]; A[m] = q * k; B[m] = c * k; } }
    // 黑着的时候摆台：map 换图、at 叶孤星 [x,y,朝向]、cast 其他人、only 只留戏里的人（默认是）、cam 镜头对准哪里、prep 额外摆设
    // 镜头慢慢移：移到 [x, y]、远近 z（平时 = 1，最多轻推一点），边说话也照样移（说话时地图不更新，这里自己摆镜头）
    let panN = 0;
    async function pan(x, y, z, ms = 3000) {
      if (!st) return; const n = ++panN, z0 = st.z || 1, V0 = VZ(), c = world.cam || { x: 0, y: 0 }, x0 = c.x + W / V0 / 2, y0 = c.y + H / V0 / 2;
      await tween(ms, t => { if (!st || n !== panN) return; const e = t * t * (3 - 2 * t); aim(lerp(x0, x, e), lerp(y0, y, e), lerp(z0, z, e)); });
    }
    function aim(x, y, z) { if (!st) return; st.z = z; zoom(z); const T = world.map.T, vw = W / VZ(), vh = H / VZ(); world.camFocus = [x, y]; world.cam = { x: T.mw <= vw ? (T.mw - vw) / 2 : clamp(x - vw / 2, T.x0 || 0, T.mw - vw), y: T.mh <= vh ? (T.mh - vh) / 2 : clamp(y - vh / 2, 0, T.mh - vh) }; }
    async function set(o) {
      begin();
      const swap = o.map && o.map !== world.mapName, at = o.at;
      if (swap || (o.map && o.again)) {
        unsky(); zoom(0); st.extra = []; st.hid = []; st.gone = []; st.moved = [];
        const T = TMAPS[o.map], s = at ? [at[0] / 64 - .5, at[1] / 64 - .8] : T.start || [5, 5];
        const mb = Object.getOwnPropertyDescriptor(T, 'mobs');   // 戏里进野外图：不出妖兽、不弹等级横幅
        if (mb) Object.defineProperty(T, 'mobs', { configurable: true, enumerable: true, writable: true, value: undefined });
        try { swapMap(o.map, s[0], s[1], (at && at[2]) || 'down'); } finally { if (mb) Object.defineProperty(T, 'mobs', mb); } S.scene = drawMap; world.locked = true; S.hud = false;
      } else for (const a of st.extra.splice(0)) drop(a);
      const p = world.player; world.banner = null; world.mobT = 1e9; p.moving = false; p._stgDraw = null; p.alpha = 1; p._z = p._tilt = 0;
      if (at) { p.x = at[0]; p.y = at[1]; turn(p, at[2] || 'down'); }
      const hide = a => { if (!a.hidden) { a.hidden = true; st.hid.push(a); } };
      for (const f of world.followers || []) hide(f);
      if (o.only !== false) { const g = world.actors.filter(a => a !== p && a.npc && a.follower == null); st.gone.push(...g); world.actors = world.actors.filter(a => !g.includes(a)); }
      for (const n in o.cast || {}) { const [x, y, d, al] = o.cast[n]; let a = find(n), g = st.gone.find(b => b._r943 === n || b._r943n === n || (b.npc && b.npc.name === n)); if (!a && g && !g._stg) { a = g; st.gone = st.gone.filter(b => b !== g); world.actors.push(g); }
        if (a && !a._stg) { if (!st.moved.some(m => m[0] === a)) st.moved.push([a, a.x, a.y, a.face, a.home, a.wait, a.npc]); a.npc = Object.assign({}, a.npc, { mark: () => false, noLabel: true }); a.home = null; a.tx = null; a.hidden = false; a._stgDraw = null; a._stgAct = 0; a._tilt = 0; st.hid = st.hid.filter(b => b !== a); a.x = x; a.y = y; turn(a, d || 'down'); }
        else a = make(n, x, y, d);
        if (a) a.alpha = al == null ? 1 : al; }
      if (o.prep) o.prep(); if (o.need) await need(...o.need);
      sky(); zoom(o.zoom); st.z = o.zoom || 1; panN++; world.camFocus = o.cam || null;
      { const T = world.map.T, vw = W / VZ(), vh = H / VZ(), [cx, cy] = o.cam || [p.x, p.y - vh * .05];   // 镜头一次摆到位：对话开着时地图不更新，不能等它自己跟过来
        world.cam = { x: T.mw <= vw ? (T.mw - vw) / 2 : clamp(cx - vw / 2, T.x0 || 0, T.mw - vw), y: T.mh <= vh ? (T.mh - vh) / 2 : clamp(cy - vh / 2, 0, T.mh - vh) }; }
      if (swap) await ready(); if (st) world.locked = true;
    }
    function back() {
      const s = st; if (!s) return null; unsky(); zoom(0); st = null; clearInterval(guard); window.PORTALS_HIDE = s.ph; const swap = world.mapName !== s.map;
      const p0 = world.player; p0._stgDraw = null; p0.alpha = 1; p0._z = p0._tilt = 0; world.camFocus = null;
      if (swap) { swapMap(s.map, s.x / 64 - .5, s.y / 64 - .8, s.face); S.scene = drawMap; world.banner = null; }
      else {
        for (const a of s.extra) drop(a); for (const a of s.hid) a.hidden = false; for (const a of s.gone) if (!world.actors.includes(a)) world.actors.push(a);
        for (const [a, x, y, d, h, w, n] of s.moved) { a._stgDraw = null; a._stgAct = 0; a._tilt = 0; a.npc = n; a.x = x; a.y = y; a.home = h; a.wait = w; a.alpha = 1; turn(a, d || 'down'); }
        turn(p0, s.face); for (const f of world.followers || []) { f.x = s.x; f.y = s.y; }
        world.trail = [[s.x, s.y, s.face]];
      }
      world.player.x = s.x; world.player.y = s.y; world.cam = null; world.mobT = 3; S.hud = s.hud; world.locked = s.lock;
      for (const k in IM) if (IM[k].ok) delete IM[k]; CY = null; api.kit = api.he = api.jian = null;
      for (const f of s.after || []) try { f(); } catch (e) { console.warn('r943s', e); }
      return swap ? ready : null;
    }
    async function close() { if (!st) return; try { await fadeOut(450); } catch (e) {} const f = back(); if (f) await f(); try { await fadeIn(450); } catch (e) {} }
    async function go(o) { try { await fadeOut(400); } catch (e) {} if (o.shi) R943T.set(o.shi); await set(o); if (o.shi) await nap(900); try { await fadeIn(400); } catch (e) {} }
    // 旁白换场：先黑、摆好台、亮起来，旁白在新画面上念。没给 o 的照老样子：黑底念旁白
    async function cut(text, shi, o) {
      try { await fadeOut(450); } catch (e) {}
      if (shi) try { R943T.set(shi); } catch (e) {}
      if (!o) { await say('', text); try { await fadeIn(450); } catch (e) {} return; }
      try { await set(o); } catch (e) { console.warn('r943s', e); }
      if (shi) await nap(900);   // 底图每 0.8 秒认一次时辰，换好再亮
      try { await fadeIn(450); } catch (e) {}
      const p = o.play ? Promise.resolve().then(o.play).catch(e => console.warn('r943s', e)) : null;
      await say('', text); if (p) await p;
    }
    // 台词表：[谁, 说什么] 照念；夹着的函数 = 边念下一句边演，[函数] = 演完再往下
    async function lines(L) { let p = null; const run = f => Promise.resolve().then(f).catch(e => console.warn('r943s', e));
      for (const l of L) { if (typeof l === 'function') { p = run(l); continue; } if (typeof l[0] === 'function') { await run(l[0]); continue; }
        await say(l[0], l[1]); if (p) { await p; p = null; } }
      if (p) await p; }
    // ---- 走位 ----
    async function walk(n, x, y, o = {}) {
      const a = typeof n === 'string' ? find(n) : n; if (!a || !st) return;
      let pts = [[x, y]];
      if (!o.straight) try { const T = world.map.T, [c0, r0] = cellOf(a.x, a.y), [c1, r1] = cellOf(x, y), q = findPath(T, c0, r0, c1, r1); if (q && q.length > 1) { pts = smoothPath(T, a.x, a.y, q.slice(1)); pts[pts.length - 1] = [x, y]; } } catch (e) {}
      const v = (o.spd || 125) * (typeof AZ === 'function' ? AZ() : 1);
      for (const q of pts) { if (!st) return; if (a.face8 !== undefined) a.face8 = face8Of(q[0] - a.x, q[1] - a.y); await moveActor(a, q[0], q[1], v); }
      if (o.face) turn(a, o.face);
    }
    async function fade(n, v, ms = 500) { const a = typeof n === 'string' ? find(n) : n; if (!a) return; const v0 = a.alpha ?? 1; await tween(ms, t => { a.alpha = lerp(v0, v, t); }); }
    // 拱手：上身朝面对的方向一欠
    async function bow(n) { const a = typeof n === 'string' ? find(n) : n; if (!a) return; const s = a.face === 'left' ? -1 : 1; await tween(280, t => { a._tilt = .15 * s * t; }); await nap(320); await tween(300, t => { a._tilt = .15 * s * (1 - t); }); a._tilt = 0; }
    // ---- 画：离地 / 歪身子 / 自己画的角色。装在最外层，免得身高统一那一层把天鹏、剑影当成人去缩 ----
    function hook() {
      if (drawActorT._stg) return;
      const o = drawActorT;
      drawActorT = function (a, t) {
        if (!a || a.hidden) return o.apply(this, arguments);
        if (a._stgDraw) { ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; let ok; try { ok = a._stgDraw(a, t); } catch (e) {} ctx.restore(); if (ok !== false) return; }
        if (a._z || a._tilt) { ctx.save(); ctx.translate(a.x, a.y - (a._z || 0)); ctx.rotate(a._tilt || 0); ctx.translate(-a.x, -a.y); try { return o.apply(this, arguments); } finally { ctx.restore(); } }
        return o.apply(this, arguments);
      };
      drawActorT._stg = 1;
    }
    const thing = (x, y, draw) => { hook(); const a = addActor('none', x, y, '', '#fff'); a._stg = 'fx'; a._stgDraw = draw; if (st) st.extra.push(a); return a; };
    // 摆一件东西：o.up 离地多高（桌上、手里），o.sh 0 = 不画影子，o.flip 左右反过来
    const prop = (f, x, y, h, o = {}) => { pic(f); const a = thing(x, y, a => { const im = pic(f); if (!im) return; const w = h * im.width / im.height; if (o.sh !== 0) shadow(a.x, a.y - 2, w * .42, .2); ctx.translate(a.x, a.y - (a._z || 0)); if (o.flip) ctx.scale(-1, 1); ctx.rotate(a._tilt || 0); ctx.drawImage(im, -w / 2, -h, w, h); }); a._z = o.up || 0; return a; };
    // 拿在手里的东西：跟着人走、跟着人一起淡出
    const carry = (n, f, dx, up, h, o = {}) => { const b = find(n), a = prop(f, b.x, b.y + 1, h, Object.assign({ sh: 0, up }, o)), d = a._stgDraw; a.alpha = b.alpha ?? 1;
      a._stgDraw = (q, t) => { q.x = b.x + dx * (b.face === 'left' || (b.dir < 0 && b.face !== 'right') ? -1 : 1); q.y = b.y + 1; q.alpha = b.hidden ? 0 : b.alpha ?? 1; return d(q, t); }; return a; };
    // 小玉瓶：万宝阁药架那张图上最素的一只白瓶（只取瓶身瓶颈）
    const bottle = (x, y, h = 20, o = {}) => { pic(F_PILLS); const a = thing(x, y, a => { const im = pic(F_PILLS); if (!im) return; const k = h / 97; if (o.sh !== 0) shadow(a.x, a.y - 1, 26 * k, .22); ctx.translate(a.x - 33.5 * k, a.y - (a._z || 0) - h); ctx.scale(k, k); ctx.beginPath(); ctx.ellipse(33.5, 66, 33, 30.5, 0, 0, 7); ctx.rect(18, 0, 31, 46); ctx.clip(); ctx.drawImage(im, o.green ? 456 : 109, 286, 67, 97, 0, 0, 67, 97); }); a._z = o.up || 0; return a; };
    // 大图里只取一块：蒸笼（两个热包子）、砂锅（灶台以上那只锅）
    const cut1 = (f, sx, sy, sw, sh) => (x, y, h, o = {}) => { pic(f); const a = thing(x, y, a => { const im = pic(f); if (!im) return; const w = h * sw / sh; if (o.sh !== 0) shadow(a.x, a.y - 2, w * .46, .26); ctx.translate(a.x, a.y - (a._z || 0)); ctx.rotate(a._tilt || 0); ctx.drawImage(im, sx, sy, sw, sh, -w / 2, -h, w, h); if (a.empty) { const k = w / sw, g = ctx.createRadialGradient(-20 * k, -h + 104 * k, 4, 0, -h + 88 * k, 140 * k); g.addColorStop(0, '#a98a5e'); g.addColorStop(.45, '#6d5236'); g.addColorStop(1, '#33241a'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(3 * k, -h + 80 * k, 141 * k, 57 * k, 0, 0, 7); ctx.fill(); } }); a._z = o.up || 0; return a; };   // empty：锅吃空了，露出锅底
    const buns = cut1(F_BUNS, 57, 28, 122, 146), casserole = cut1(F_POT, 6, 0, 404, 234), stand = cut1('r255/bing1/o_plant.webp', 14, 91, 92, 208);
    // 茶壶上的热气：热肉包那张逐帧图里只取上面的白气
    const steam = (x, y, up, s = .22) => { aimg('baozi'); return thing(x, y, a => { ctx.translate(a.x, a.y - up); ctx.beginPath(); ctx.rect(-60 * s, -64 * s, 130 * s, 62 * s); ctx.clip(); cell('baozi', Math.floor(now() / 1000 * 9) % 12, 100, 84, s); }); };
    // 微光一闪一闪：现成的星光条循环放
    const glint = (x, y, o = {}) => { pic(F_BURST); return thing(x, y, a => { const im = pic(F_BURST); if (!im) return; const ms = o.ms || 1500, k = (now() % ms) / ms, s = o.s || .1; ctx.globalCompositeOperation = 'lighter'; ctx.translate(a.x, a.y - (o.up || 0)); ctx.scale(s, s); ctx.drawImage(im, (o.f ?? Math.min(9, Math.floor(k * 10))) * 384, 0, 384, im.height, -192, -im.height / 2, 384, im.height); }); };
    // ---- Codex 12-23 逐帧图（r943/a/*.webp，按格排好）：[帧数, 每行几格, 格宽, 格高] ----
    const ANI = { jian: [12, 6, 220, 220], baozi: [12, 6, 200, 200], zhou_pull: [12, 6, 240, 240], liu_bundle: [10, 5, 240, 240], pair: [16, 4, 420, 300], gui_up: [12, 6, 240, 240], gui_pearl: [12, 6, 240, 240], gui_down: [10, 5, 240, 240], gui_splash: [34, 7, 240, 240], moon_a: [8, 4, 192, 240], moon_b: [16, 8, 192, 240], moon_c: [8, 4, 192, 240], water_in: [12, 4, 512, 384], water_cut: [20, 4, 512, 384], roc_eat: [12, 4, 416, 416], roc_back: [8, 4, 416, 416], roc_preen: [10, 4, 416, 416], fox_sit: [12, 6, 128, 128], fox_run: [12, 6, 128, 128], fox_sleep: [12, 6, 128, 128], fox_hurt: [12, 6, 128, 128], roc_fly: [16, 4, 398, 258] };
    const apath = k => 'r943/a/' + k + '.webp?v=1', aimg = k => pic(apath(k)), need = (...ks) => load(...ks.map(apath));
    function cell(k, f, ax, ay, s, flip) { const im = aimg(k); if (!im) return false; const [n, c, w, h] = ANI[k]; f = Math.max(0, Math.min(n - 1, Math.floor(f))); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, (f % c) * w, Math.floor(f / c) * h, w, h, -ax * s, -ay * s, w * s, h * s); return true; }
    // 放一段逐帧：seq 放哪几格、loop false = 放完停在最后一格
    function clip(k, x, y, o = {}) { aimg(k); const a = thing(x, y, b => { const n = ANI[b.k][0], q = b.seq, m = q ? q.length : n, i = Math.floor((now() - b.t0) / 1000 * b.fps), j = b.loop === false ? Math.min(m - 1, i) : i % m; if (b.sh) shadow(b.x, b.y - 1, b.sh, .24); ctx.translate(b.x, b.y - (b._z || 0)); ctx.rotate(b._tilt || 0); cell(b.k, q ? q[j] : j, b.ax, b.ay, b.s, b.flip); });
      Object.assign(a, { k, s: .4, ax: ANI[k][2] / 2, ay: ANI[k][3], fps: 8, t0: now() }, o); a._z = o.up || 0; return a; }
    const playC = (a, o) => Object.assign(a, { seq: null, loop: true }, o, { t0: now() });
    // 人物换成专门画的动作（拔草、捆草）；unact 换回平时的样子
    function act(n, k, o = {}) { const a = typeof n === 'string' ? find(n) : n; if (!a) return; hook(); aimg(k); const t0 = now(); a._stgAct = 1; a._stgDraw = b => { if (!aimg(k)) return false; shadow(b.x, b.y, 24, .26); ctx.translate(b.x, b.y - (b._z || 0)); return cell(k, Math.floor((now() - t0) / 1000 * (o.fps || 8)) % ANI[k][0], o.ax ?? 120, o.ay ?? 232, o.s || .424, o.flip); }; }
    const unact = n => { const a = typeof n === 'string' ? find(n) : n; if (a) { a._stgDraw = null; a._stgAct = 0; a._hgt = null; } };
    // 赤尾小灵狐：sit 坐 · run 跑 · sleep 蜷着睡 · hurt 趴着、腿上缠布条
    const fox = (x, y, dir = -1, m = 'sit') => { aimg('fox_' + m); const a = thing(x, y, b => { shadow(b.x, b.y - 1, 15, .24); ctx.translate(b.x, b.y - (b._z || 0)); cell('fox_' + b.m, Math.floor(now() / 1000 * (b.m === 'run' ? 16 : 7)) % 12, 64, 119, .46, b.dir > 0); }); a.dir = dir; a.m = m; return a; };
    async function hop(a, x, y, spd = 90) { const x0 = a.x, y0 = a.y, d = Math.hypot(x - x0, y - y0); if (Math.abs(x - x0) > 4) a.dir = x > x0 ? 1 : -1; a.m = 'run'; await tween(d / spd * 1000, t => { a.x = lerp(x0, x, t); a.y = lerp(y0, y, t); }); a.m = 'sit'; }
    // 听泉潭的老灵龟：up 浮上来 · pearl 吐珠、舒展四肢 · down 潜回去；水花和三段一格对一格
    function gui(x, y) { ['gui_up', 'gui_pearl', 'gui_down', 'gui_splash'].forEach(aimg); const G = { up: ['gui_up', 12, 0], pearl: ['gui_pearl', 12, 12], down: ['gui_down', 10, 24] };
      const a = thing(x, y, b => { const [k, n, o] = G[b.p], f = Math.min(n - 1, Math.floor((now() - b.t0) / 1000 * b.fps)), bob = f === n - 1 && b.p !== 'down' ? Math.sin(now() / 620) * 1.5 : 0; if (b.p === 'down' && f === n - 1) return; ctx.translate(b.x, b.y - bob); cell(k, f, 120, 182, .52); cell('gui_splash', o + f, 120, 182, .52); }); Object.assign(a, { p: 'up', t0: now(), fps: 9 }); return a; }
    // 温念窗台的月见草：a 没开 · b 星力缠上去、抽苞 · c 带着花苞
    function moonpot(x, y, up) { aimg('moon_a'); const a = thing(x, y, b => { const t = now(); if (b.m === 'b' && t - b.t0 > 16 / 7 * 1000) b.m = 'c'; ctx.translate(b.x, b.y - up); cell('moon_' + b.m, b.m === 'b' ? (t - b.t0) / 1000 * 7 : Math.floor(t / 210) % 8, 94, 232, .4); }); a.m = 'a'; return a; }
    const moon = m => { const a = (world.actors || []).find(b => b._keep === 'moonpot'); if (a) { a.m = m; a.t0 = now(); } };
    // 折纸鹤（r943/zhihe.webp：从「折纸传心」原画里那只纸鹤裁出来、拆开两翅分段弯折的逐帧图；格 190×170，身子在 95,100；0–15 扇翅一轮、16 歇着、17 两翅合拢）
    // mode：stuck 卡在芦苇里扑腾 · orbit 绕着人飞 · hover 停在人旁边飞 · read 念信（泛光、翅膀一张一合）· sleeve 藏在袖口露个头 · hand 落在手心
    function zhihe(x, y, up, o = {}) { pic(F_HE); let pt = now(), ph = 0, cx = x, cy = y, cz = up, md = '', mt = pt, sc = .3, gl = 0, face = 1;
      const a = thing(x, y, b => { const im = pic(F_HE), t = now(), dt = Math.min(90, t - pt), k = api.az(); pt = t; if (o.when && !o.when()) return; if (b.mode !== md) { md = b.mode; mt = t; }
        const p = typeof b.host === 'string' ? find(b.host) : b.host, age = t - mt; let tx = x, ty = y, tz = up, f = 16, tilt = 0, s = .3, glow = .14, fol = 170, side = b.side || (p && p.dir < 0 ? 1 : -1), want = 0;
        const flap = fps => { ph = (ph + dt / 1000 * fps) % 16; return Math.floor(ph); };
        if (md === 'stuck' || !p) { const c = t % 2700; fol = 40;   // 扑腾一阵、歇一口气、再扑腾
          if (c < 1650) { f = flap(30); tilt = Math.sin(t / 78) * .17 + Math.sin(t / 230) * .13; tx += Math.sin(t / 97) * 3; tz += Math.abs(Math.sin(t / 165)) * 9; glow = .34; } else { f = flap(9); tilt = -.2 + Math.sin(t / 260) * .06; glow = .12; } }
        else if (md === 'orbit') { const g = Math.PI + age / 1000 * 4.3; f = flap(24); fol = 70; tx = p.x + Math.cos(g) * 47 * k; ty = p.y + (Math.sin(g) > 0 ? 3 : -3); tz = 52 + 26 * Math.min(1, age / 1500) + Math.sin(g) * -9; tilt = Math.sin(g) * .16; glow = .3; }
        else if (md === 'hover') { f = flap(17); tx = p.x + side * (b.off || 40) * k; ty = p.y + 2; tz = (b.up || 76) + Math.sin(t / 380) * 5; want = -side; tilt = Math.sin(t / 540) * .05; }
        else if (md === 'read') { tx = p.x + side * (b.off || 42) * k; ty = p.y + 2; tz = (b.up || 80) + Math.sin(t / 620) * 3; want = -side; s = .36; f = Math.round((.5 - .5 * Math.cos(age / 1250 * 2 * Math.PI)) * 8); glow = .62 + .24 * Math.sin(t / 230); }
        else if (md === 'sleeve') { const d = p.face === 'left' || (p.dir < 0 && p.face !== 'right') ? -1 : 1; tx = p.x + d * 11 * k; ty = p.y + 2; tz = 36 + Math.sin(t / 310) * 1.5; want = d; s = .24; f = 17; fol = 110; tilt = Math.sin(t / 105) * .1; glow = .3 + .26 * Math.abs(Math.sin(t / 260));
          if (b.jolt) { f = [17, 0, 1, 2, 1, 0][Math.floor(t / 55) % 6]; tilt = Math.sin(t / 48) * .3; tz += 6 + Math.abs(Math.sin(t / 95)) * 9; s = .28; glow = .75; } }
        else if (md === 'hand') { const d = p.face === 'left' || (p.dir < 0 && p.face !== 'right') ? -1 : 1; tx = p.x + d * 13 * k; ty = p.y + 2; tz = 46; want = d; s = .24; f = age < 700 ? flap(12) : 16; fol = 260; glow = .2; }
        const e = 1 - Math.exp(-dt / fol), vx = (tx - cx) * e; const bx = b.x, by = b.y;
        if (im) { sc += (s - sc) * Math.min(1, dt / 220); gl += (glow - gl) * Math.min(1, dt / 160); face = want || (Math.abs(vx) > .5 ? (vx > 0 ? 1 : -1) : face);
          ctx.translate(bx + (cx - bx) / k, by - cz); 
          const r = 104 * sc, g = ctx.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, `rgba(176,255,246,${gl * .95})`); g.addColorStop(.45, `rgba(130,240,240,${gl * .42})`); g.addColorStop(1, 'rgba(120,230,235,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2);
          ctx.rotate(tilt); if (face < 0) ctx.scale(-1, 1); ctx.scale(sc, sc); if (md === 'sleeve') { ctx.beginPath(); ctx.rect(-95, -100, 190, 104); ctx.clip(); }
          const q = [(f % 9) * 190, Math.floor(f / 9) * 170, 190, 170, -95, -100, 190, 170]; ctx.drawImage(im, ...q); if (gl > .25) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(.24, gl * .3); ctx.drawImage(im, ...q); } }
        cx += vx; cy += (ty - cy) * e; cz += (tz - cz) * e; b.x = cx; b.y = cy; });
      Object.assign(a, { mode: o.mode || 'stuck', host: o.host, side: o.side }); return a; }
    // 小纸剑（Codex 12-23，12 帧轻飞）：lit = 念信时泛光，lift = 再抬高多少，flip = 剑尖朝左
    function zhijian(x, y, up) { aimg('jian'); let gl = 0; const a = thing(x, y, b => { const t = now(); gl += ((b.lit ? .7 + .2 * Math.sin(t / 230) : .12) - gl) * .12; ctx.translate(b.x, b.y - up - (b.lift || 0)); const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 44); g.addColorStop(0, `rgba(190,250,255,${gl * .8})`); g.addColorStop(.5, `rgba(140,232,240,${gl * .3})`); g.addColorStop(1, 'rgba(130,225,235,0)'); ctx.fillStyle = g; ctx.fillRect(-44, -44, 88, 88); cell('jian', Math.floor(t / 90) % 12, 99, 123, b.lit ? .36 : .32, b.flip); }); return a; }
    // 换个动作，等它演一会儿
    async function heDo(mode, o = {}, ms = 0) { const a = api.he; if (!a) return; Object.assign(a, o, { mode }); if (ms) await nap(ms); }
    const after = fn => { if (st) (st.after = st.after || []).push(fn); else fn(); };   // 演完、回到原地以后再做
    const forget = id => { if (st) st.gone = st.gone.filter(a => a._keep !== id); world.actors = world.actors.filter(a => a._keep !== id); };   // 常驻的小东西用完了，撤掉
    const hideKeep = id => { const a = (world.actors || []).find(b => b._keep === id); if (a && !a.hidden && st) { a.hidden = true; st.hid.push(a); } };
    // 常驻在地图上的小东西（花盆、小灵狐）：不算戏里的，演完不收
    function keep(id, fn) { if ((world.actors || []).some(a => a._keep === id)) return; const s = st; st = null; try { const a = fn(); if (a) { a._stg = 'keep'; a._keep = id; } } finally { st = s; } }
    // 一盘肉：膳堂备菜桌那张图上的一只浅盘（只取那一圈）
    const dish = (x, y, w = 60) => { pic(F_MEAT); return thing(x, y, a => { const im = pic(F_MEAT); if (!im) return; const h = w * 57 / 86; shadow(a.x, a.y, w * .45, .22); ctx.translate(a.x, a.y - (a._z || 0) - h / 2); ctx.rotate(a._tilt || 0); ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); ctx.clip(); ctx.drawImage(im, 39, 160, 172, 114, -w / 2, -h / 2, w, h); }); };
    // 一段剑光 / 光爆：现成的特效条，放完自己收
    function flash(f, cw, n, x, y, o = {}) { pic(f); const t0 = now(), ms = o.ms || 420;
      const a = thing(x, y + (o.sort ?? 30), () => { const k = (now() - t0) / ms, im = pic(f); if (k >= 1) { drop(a); return; } if (!im) return; const s = o.s || .25, h = im.height;
        ctx.translate(x, y - (o.up ?? 48)); ctx.rotate(o.rot || 0); ctx.scale(o.flip ? -s : s, s); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, Math.min(n - 1, Math.floor(k * n)) * cw, 0, cw, h, -cw / 2, -h / 2, cw, h); }); return a; }
    const slash = (x, y, o) => flash(F_SLASH, 512, 12, x, y, o), burst = (x, y, o) => flash(F_BURST, 384, 10, x, y, o), thrust = (x, y, o) => flash(F_THRUST, 1100, 8, x, y, Object.assign({ s: .2 }, o));
    const snd = (n, v = .6) => { try { playSnd(n, v); } catch (e) {} };
    // 叶孤星出剑：用他当前这身衣服的战斗站姿（idle / atk / cast），按地图身高缩
    async function sword() { try { const L = YEGX_OUTFIT.list, o = L.find(x => x.id === YEGX_OUTFIT.get()), i = (o && o.img) || L[0].img; if (st) st.sw = i; await load(i.b_yegx, i.b_yegx_atk, i.b_yegx_cast, F_SLASH, F_THRUST, F_BURST); } catch (e) {} }
    function pose(k) { const p = world.player; if (!k) { p._stgDraw = null; return; } p._pose = k;
      p._stgDraw = a => { const i = st && st.sw, im = i && pic(i[{ idle: 'b_yegx', atk: 'b_yegx_atk', cast: 'b_yegx_cast' }[a._pose]]); if (!im) return false;
        const s = 99 / 496, fx = im.width * (a._pose === 'atk' ? .565 : .52); shadow(a.x, a.y); ctx.translate(a.x, a.y - (a._z || 0)); if (a.dir > 0) ctx.scale(-1, 1); ctx.scale(s, s); ctx.drawImage(im, -fx, -im.height + 4); }; }
    // 残影：叶孤星现成的剑招帧（r210 ye_A_cast，8 帧），只调成青色、半透明
    let CY = null;
    function cyan() { if (CY) return CY; const im = pic(F_YE); if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(30,205,190,.5)'; x.fillRect(0, 0, c.width, c.height); return CY = c; }
    function shade(x, y, dir) { pic(F_YE); const tr = [];
      const a = thing(x, y, b => { const im = cyan(); if (!im) return; const t = now(), s = .46, f = Math.max(0, Math.min(7, b.f | 0));
        tr.unshift([b.x, b.y - (b._z || 0), f, b.dir, t]); while (tr.length && t - tr[tr.length - 1][4] > 260) tr.pop();
        const one = (px, py, g, d, al, op) => { ctx.save(); ctx.globalAlpha *= al; if (op) ctx.globalCompositeOperation = op; ctx.translate(px, py); if (d < 0) ctx.scale(-1, 1); ctx.scale(s, s); ctx.drawImage(im, g * 240, 0, 240, 320, -120, -312, 240, 320); ctx.restore(); };
        for (const q of tr) if (Math.hypot(q[0] - b.x, q[1] - b.y) > 14) one(q[0], q[1], q[2], q[3], .14 * (1 - (t - q[4]) / 260), 'lighter');
        const g = ctx.createRadialGradient(b.x, b.y - 46, 6, b.x, b.y - 46, 78), k = .2 + .05 * Math.sin(t / 420); g.addColorStop(0, `rgba(120,255,235,${k})`); g.addColorStop(1, 'rgba(120,255,235,0)'); ctx.fillStyle = g; ctx.fillRect(b.x - 80, b.y - 126, 160, 160);
        one(b.x, b.y - (b._z || 0), f, b.dir, .82); one(b.x, b.y - (b._z || 0), f, b.dir, .3 + .06 * Math.sin(t / 300), 'lighter'); });
      a.dir = dir; a.f = 0; return a; }
    async function frames(a, L, ms = 90) { for (const f of L) { a.f = f; await nap(ms); } }
    // 银翼天鹏（Codex 12-23，和洛尘那只同一只）：站着 / 低头吃 eat / 转身背对 back / 理羽 preen / 点头 nod；open = 展翅（R750 悬浮帧）
    function roc(x, y, z = 0) { ['roc_back', 'roc_fly', 'roc_eat', 'roc_preen'].forEach(aimg);
      const a = thing(x, y, b => { const t = now(), m = b.open ? 'fly' : b.eat ? 'eat' : b.m || 'idle'; if (m !== b._m) { b._m = m; b.t0 = t; } const e = (t - b.t0) / 1000, k = Math.max(.35, 1 - (b._z || 0) / 260), L = b.dir > 0; shadow(b.x, b.y, 50 * k, .26 * k); ctx.translate(b.x, b.y - (b._z || 0));
        if (m === 'fly') return cell('roc_fly', Math.floor(e * 15) % 16, 171, 150, .87, L);
        if (m === 'eat') return cell('roc_eat', Math.floor(e * 11) % 12, 185, 383, .607, L);
        if (m === 'back') return cell('roc_back', e * 9, 185, 383, .607, L);
        if (m === 'preen') return cell('roc_preen', Math.floor(e * 8) % 10, 185, 383, .607, L);
        if (m === 'nod') return cell('roc_eat', [11, 0, 1, 0, 11, 0, 1, 0, 11][Math.min(8, Math.floor(e * 7))], 185, 383, .607, L);
        cell('roc_back', [0, 0, 1, 2, 2, 1][Math.floor(e * 2.4) % 6], 185, 383, .607, L); });
      a.dir = 1; a._z = z; return a; }
    async function fly(a, x, y, z, ms = 1100) { const x0 = a.x, y0 = a.y, z0 = a._z || 0; if (Math.abs(x - x0) > 8) a.dir = x > x0 ? 1 : -1; a.open = 1; await tween(ms, t => { const e = ease(t); a.x = lerp(x0, x, e); a.y = lerp(y0, y, e); a._z = lerp(z0, z, e) + Math.sin(t * Math.PI) * 46; }); a._z = z; a.open = 0; }
    { const sv = window.saveGame; if (typeof sv === 'function') window.saveGame = function (slot) { if (st && (!slot || slot === 'auto')) return; return sv.apply(this, arguments); }; }
    const api = { ANI, cell, pan, aim, az: () => typeof AZ === 'function' ? AZ() : 1, on: () => !!st, set, back, close, go, cut, lines, walk, turn, bow, steam, make, drop, find, fade, nap, load, prop, thing, dish, carry, bottle, glint, fox, hop, keep, hideKeep, forget, after, buns, casserole, stand, need, clip, playC, act, unact, moonpot, moon, zhihe, heDo, he: null, gui0: gui, zhijian, jian: null, slash, burst, thrust, sword, pose, shade, frames, roc, fly, snd, pic, F: { ROC: F_ROC, YE: F_YE, POT: F_POT, WOOD: F_WOOD, FEATHER: F_FEATHER, REED: F_REED, SWORD: F_SWORD, PEARL: F_PEARL, PLANT: F_PLANT, STONE: F_STONE, NOTE: F_NOTE, TEA: F_TEA, MUSH: F_MUSH, BASKET: F_BASKET, LAMP: F_LAMP, BOWL: F_BOWL, TRAY: F_TRAY, BUNS: F_BUNS, HE: F_HE, TOOLS: F_TOOLS, TABLE: F_TABLE }, kit: null };
    return api;
  })();
  const cut = (text, shi, scene) => R943S.cut(text, shi, scene);   // 12-22：换场的旁白在新画面上念（见 quests.js 的 R943S）

  // 12-23 作者（折纸鹤「去找柳青青」卡住）：病根是任务栏、寻路只认一个写死的「目标人」，走到下一步也不换人。
  // 每条支线按步骤写明这一步该去哪、找谁（QDEF.nav：[地图, 人名] 或 [地图, '', x, y]），任务栏文字、地点、自动带路都从这里取。
  // 弟子房没有门格、只能从楼前名册进，寻路原来说「目的地太远」：这里领到名册前，直接进那间房再接着走到人跟前。
  window.R943NAV = (() => {
    const SIDE = { tj_life_e1: '东院', tj_life_e3: '东院', tj_life_w1: '西院', tj_life_w2: '西院' };
    // 进弟子房：R986 起找东 / 西院管事（关掉 R986 时还是楼前名册）
    const ROOM = new Proxy(SIDE, { get: (o, k) => { if (!o[k]) return undefined; const has = n => (world.actors || []).some(a => a.npc && a.npc.name === n); return has(o[k] + '名册') ? o[k] + '名册' : o[k] + '管事'; } });
    const HOME = { zhou: 'tj_life_e3', lu: 'tj_life_e3', jiang: 'tj_life_w2', shen: 'tj_life_w2', xu: 'tj_life_w1', tang: 'tj_life_e1' };
    const AREA = { yard: 'tj_life_yard', hall: 'tj_life_hall', court: 'tj_life_court', garden: 'tj_life_garden' };
    // 生活区排班的人（周照、唐砚……）换时辰会换地方：问排班表现在在哪
    function whereIs(map, name) {
      try { const C = window.LIFE1219_CHAT || {}, k = Object.keys(C).find(k => C[k][0] === name); if (!k) return [map, name]; const w = LIFE1219.whereOf(k); return w ? [w === 'room' ? HOME[k] || map : AREA[w] || map, name] : null; } catch (e) { return [map, name]; }
    }
    function bind(d, q, st) {
      d._nav = () => (q.nav && q.nav[st()]) || q.giver;
      Object.defineProperty(d, 'target', { enumerable: true, get() { const n = d._nav(); return [n[0], n[1] || q.giver[1]]; } });
    }
    const LAMP = q => { const n = LIFE1219_Q.step(q.id); return n === 1 ? ['tj_life_e3', '桌上的油灯'] : n === 2 ? ['tj_life_yard', '周照'] : q.giver; };
    const mine = q => !!(q && (q.r943 || q.life1219));
    const now = (q, s) => s === 0 ? q.giver : q._nav ? q._nav() : q.id === 'tj_life_lamp' ? LAMP(q) : q.id === 'tj_life_ribbon' && LIFE1219_Q.step(q.id) === 2 ? q.giver : q.target;
    // 给 r140 的自动寻路：现在该去哪
    function goal(q, s, here) {
      if (!mine(q)) return null;
      const n = now(q, s); let map = n[0], pick = n[1];
      if (pick && pick !== '桌上的油灯') { const w = whereIs(map, pick); if (!w) return { side: true, map: here, msg: '夜深了，' + pick + '已经歇下，天亮再来' }; map = w[0]; }
      if (ROOM[map] && here !== map) return { side: true, map: 'tj_life_court', pick: ROOM[map], enter: map };
      if (n[2] != null) return { map, pt: [n[2], n[3]] };
      return { side: true, map, pick, msg: q.goal };
    }
    // 给 r287 的任务栏：这一步写什么、地点写哪
    function hud(q, s) { if (!mine(q) || s !== 1) return null; const n = now(q, s), w = n[1] && n[1] !== '桌上的油灯' ? whereIs(n[0], n[1]) : null; return { step: q.goal, map: (w && w[0]) || n[0] }; }
    // 走到名册前：直接进房，寻路不断
    function enter(room) {
      const m = (TMAPS.tj_life_court || {}), M = TMAPS[room]; if (!M || world.mapName !== 'tj_life_court') return false;
      const hot = (world.actors || []).find(a => a.npc && a.npc.name === ROOM[room]), p = world.player;
      if (!hot || Math.hypot(hot.x - p.x, hot.y - p.y) > 220) { toast('夜深了，西院闭了门，明早卯时再来', 2400); return false; }
      const st = M.start || [8, 9]; goMap(room, st[0], st[1], 'up'); return true;
    }
    return { bind, goal, hud, enter };
  })();

  // 道具（只做任务物和奖励里没有的）
  function items() {
    if (typeof ITEM_DB === 'undefined') return;
    if (!ITEM_DB.r943_pearl) ITEM_DB.r943_pearl = { name: '润泉灵珠', price: 0, sell: 0, key: true, desc: '听泉潭老灵龟吐出的灵珠，温润如玉，握在手里有股清凉的水灵气。' };
    if (!ITEM_DB.r943_fu) ITEM_DB.r943_fu = { name: '陆氏小破禁符', price: 0, sell: 0, key: true, desc: '陆沉舟照着陆家残阵画的玉符，可破一次凝丹境以下的小阵，或搅乱敌人的阵眼。' };
    if (!ITEM_DB.r943_sword) ITEM_DB.r943_sword = { name: '无名断剑', price: 0, sell: 0, key: true, desc: '从听泉潭底捞起的一截断剑，剑脊上刻着看不懂的暗金古阵纹。' };
  }
  const gem = (...ids) => { for (const id of ids) if (typeof ITEM_DB !== 'undefined' && ITEM_DB[id]) return id; return null; };

  // 任务登记（任务栏、自动寻路沿用生活区那套）
  const QDEF = [
    { id: 'r943_crop', name: '药园的「偷菜贼」', giver: ['tj_life_garden', '李木'], where: '天剑宗 · 药圃与灵泉 · 李木',
      desc: '药园的赤阳萝卜接连几夜少了，李木急得团团转。', goals: ['', '再去找李木，傍晚陪他在药园蹲守', ''],
      reward: { exp: 150, points: 20, xs: 15, items: [[['g_jy1', 'g_jy'], 1], [['q_sha'], 4]] } },
    { id: 'r943_crane', name: '星湖边的折纸鹤', giver: ['tj_yj_b', '折纸鹤'], target: ['tj_life_garden', '柳青青'], where: '天剑宗 · 星湖 · 芦苇边',
      desc: '一只念情诗的纸鹤卡在芦苇里，唐小桃求你替周砚送去。', goals: ['看看星湖芦苇丛里扑腾的折纸鹤', '带着传音纸鹤去药圃', '把纸鹤交给药圃的柳青青', '把小纸剑带去东院练剑场，交给周砚', '第二天清晨去星湖边看看周砚和柳青青'],
      nav: [['tj_yj_b', '折纸鹤'], ['tj_life_garden', '柳青青'], ['tj_life_garden', '柳青青'], ['tj_life_court', '周砚'], ['tj_yj_b', '', 900, 770]],
      reward: { exp: 150, points: 20, xs: 15, items: [[['g_mu'], 1]] } },
    { id: 'r943_sword', name: '听泉桥下的无名剑', giver: ['tj_houshan', '听泉桥'], target: ['tj_life_e1', '陆沉舟'], where: '天剑宗 · 后山听泉桥（夜里）',
      desc: '夜里的听泉潭无风起浪，水底有剑鸣。', goals: ['', '带着断剑去东院甲一找陆沉舟', ''], nav: [null, ['tj_life_e1', '陆沉舟']], hidden: true,
      reward: { exp: 220, points: 40, xs: 30, items: [[['r943_pearl'], 1], [['r943_fu'], 1], [['q_jing'], 2]] } },
    { id: 'r943_yuexia', name: '星湖月下', giver: ['tj_yj_b', '湖心断碑'], where: '天剑宗 · 星湖（月圆夜）',   // 画面在 r943/yx.js
      desc: '月圆的晚上，星湖水缓缓地流，月亮落在水里，轻轻晃着。', goals: ['', '月圆的晚上，再去星湖看看', ''], hidden: true,
      reward: { exp: 150, points: 20, xs: 15, items: [[['g_mu'], 1]] } },
  ];
  // 任务栏 / 江湖传闻横幅按 [id, n] 读奖励；这里的物品写成 [[候选 id…], n]，给它们一份解析好的
  const disp = r => Object.defineProperty(Object.assign({}, r), 'items', { enumerable: true, get() { return r.items.map(([ids, n]) => [gem(...ids) || ids[0], n]); } });
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', n: 1, cond: q.id === 'r943_crane' ? () => openC() : openL, accept: [], done: [], reward: disp(q.reward), r943: true, hidden: !!q.hidden };
    Object.defineProperty(d, 'goal', { enumerable: true, get() { return q.goals[q.id === 'r943_crane' ? cs() : step(q.id)] || q.goals[1]; } });
    R943NAV.bind(d, q, () => q.id === 'r943_crane' ? cs() : step(q.id));
    QS[q.id] = d;
  }
  function reg() {
    if (!window.SQ_DEFS) return false;
    for (const d of Object.values(QS)) if (!SQ_DEFS.some(x => x.id === d.id)) SQ_DEFS.push(d);
    if (window.TJ_SIDE_REG) for (const d of Object.values(QS)) try { TJ_SIDE_REG(d.id, () => sq(d.id).s >= 3); } catch (e) {}
    return true;
  }
  if (!reg()) setTimeout(reg, 0); setTimeout(reg, 1500);
  function rewardText(r) {
    const out = ['修为 +' + r.exp, '星辰点 +' + r.points, '悬赏点 +' + r.xs];
    for (const [ids, n] of r.items) { const id = gem(...ids); if (id) out.push(ITEM_DB[id].name + ' ×' + n); }
    return out;
  }
  async function accept(id) {
    const d = QS[id];
    const k = await choose('支线 · ' + d.name, ['接下（报酬：' + rewardText(QDEF.find(x => x.id === id).reward).join('、') + '）', '下次再说']);
    if (k !== 0) return false;
    sq(id).s = 1; step(id, 1); try { playSnd('ui_confirm'); } catch (e) {} toast('接取支线：' + d.name + ' —— ' + d.goal, 2600); return true;
  }
  async function finish(id) {
    items(); const d = QS[id], h = S.hero, r = QDEF.find(x => x.id === id).reward, lv0 = h.lv;
    sq(id).s = 3; step(id, 3);
    h.points = (h.points || 0) + r.points; h.xs = (h.xs || 0) + r.xs;
    for (const [ids, n] of r.items) { const it = gem(...ids); if (it) addItem(it, n); }
    const ups = typeof gainExp === 'function' ? gainExp(r.exp) : 0;
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('支线完成 · ' + d.name, rewardText(r));
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    try { window.TJ_SIDE_CHECK && TJ_SIDE_CHECK(); } catch (e) {}
  }

  // ---------------- ① 药园的「偷菜贼」 ----------------
  async function crop() {
    const s = step('r943_crop');
    if (s === 0) {
      if (late()) await lines([
        ['李木', '温师妹，这可咋办呀，药圃里的赤阳萝卜今早又莫名少了三根！'], ['李木', '明早长老就要来清点灵植，叫他查出缺数，非罚我去面壁不可！'],
        ['叶孤星', '李师弟，温师妹，别来无恙啊！我刚历练回山，正巧路过药圃。'], ['叶孤星', '看李师弟急得团团转，这大比将近，药圃里出了什么事？'],
        ['温念', '见过叶师兄！师兄在外除魔斩妖的事，宗门里早就传遍啦。'], [X, '哟，从前背地喊你废柴，如今个个客气得很，本神仙都听乐了！'],
        ...(met() ? [] : [['叶孤星', '谢了，温师妹。大热天还披着氅衣，你是……寒脉？'],
        ['温念', '嗯，天生寒脉。引气的时候灵气总在经脉里凝成霜，卡在练气五重快三年了。常来李师兄这儿讨些赤阳萝卜的边角料，煮水驱驱寒。'],
        ['叶孤星', '卡在同一个门槛上久了，确实不好受。不过卡着不代表过不去，兴许只是还没碰上对脾气的法子。'],
        ['温念', '……谢谢叶师兄。外门里，还是头一回有人这么宽慰我。']]),
        ['李木', '叶师兄，您帮我看看这地？是不是闹了什么成了精的田鼠？'],
      ]); else await lines([
        ['李木', '温师妹，真不是师兄小气，这赤阳萝卜闹了怪事！今早一数，又少了三根！明日执事长老就要来盘账……'],
        ['叶孤星', '哟，李木，前两天分任务的时候，不是还乐得喊「太好了不用下山」吗？怎么才两天，脸就皱成苦瓜了？'],
        ['李木', '叶、叶师兄！不……少宗主！'],
        ['叶孤星', '别介，喊叶师兄就行，喊少宗主我浑身刺挠。药园丢东西了？'],
        ['温念', '见过叶师兄。前日演武场上，叶师兄那一剑……大家都在说，真替师兄高兴。'],
        [X, '啧啧，昨天还背后叫你天煞孤星呢，今天就夸你那一剑了！诶，这小姑娘身上灵气怎么凉飕飕的，跟揣了块寒冰似的？'],
        ['叶孤星', '谢了，温师妹。大热天还披着氅衣，你是……寒脉？'],
        ['温念', '嗯，天生寒脉。引气的时候灵气总在经脉里凝成霜，卡在练气五重快三年了。常来李师兄这儿讨些赤阳萝卜的边角料，煮水驱驱寒。'],
        ['叶孤星', '卡在同一个门槛上久了，确实不好受。不过卡着不代表过不去，兴许只是还没碰上对脾气的法子。'],
        ['温念', '……谢谢叶师兄。外门里，还是头一回有人这么宽慰我。'],
        ['李木', '叶师兄，您帮我看看这地？是不是闹了什么成了精的田鼠？'],
      ]);
      const k = await pick('勘察失窃的萝卜田', ['俯身看看被挖空的土坑', '沿着篱笆闻闻气味、找找脚印', '问星旋有没有感应到妖气']);
      if (k === 0) await lines([['叶孤星', '李木，你看这土坑。萝卜拔走以后，泥巴被人重新填平了，还用手掌拍实了，生怕伤着旁边的苗。哪家耗子精这么讲公德？'], ['李木', '诶？我光顾着心疼萝卜了，真没注意！'], [X, '哟，眼神挺尖啊。这手法，肯定是个大活人干的。']]);
      if (k === 1) await lines([['叶孤星', '这贼挺讲究，走之前还把脚印扫了。不过篱笆桩上蹭了点味儿……灵米锅巴混着八角桂皮。'], ['温念', '那不是……膳堂里炖大锅菜的味道吗？'], [X, '哈哈哈！偷菜还自带调料味儿，这贼也太不专业了！']]);
      if (k === 2) await lines([[X, '本神仙早扫过一圈了。妖气？屁都没有！倒是有股极淡的、受了伤的小兽血气，混着油烟味儿。放心去抓。'], ['叶孤星', '放心吧李木，不是妖兽。而且这人手脚挺规矩，没糟蹋你的地。']]);
      await lines([['李木', '可不管谁拔的，少一根我就少一份差事啊！叶师兄，您傍晚能不能陪我蹲一回？']]);
      if (!(await accept('r943_crop'))) return true;
      await lines([['叶孤星', late() ? '别慌，今晚我陪李师弟在药圃守一夜，把偷萝卜的贼揪出来！' : '我过两天就下山了，闲着也是闲着，今晚帮你守一回。'], ['温念', '晚上山风凉，两位师兄蹲守时记得多添件衣裳。']]);
      return true;
    }
    if (s === 1) {
      await cut('黄昏。药园外的灌木丛后，叶孤星叼着一根狗尾巴草，李木攥着锄头大气不敢出。', '酉', { map: 'tj_life_garden', at: [1680, 1120, 'left'], cast: { 李木: [1752, 1104, 'left'] }, cam: [1400, 1030] });
      await lines([
        ['李木', '叶、叶师兄，天都快黑透了，不会不来了吧？'],
        [X, late() ? '啧，堂堂少宗主大比前不修炼，反倒猫在菜地抓贼，真够出息！' : '你堂堂少宗主，刚在演武场威风了一把，转头蹲泥巴地里抓偷萝卜的，传出去本神仙的脸往哪搁？'],
        ['叶孤星', late() ? '（心里）闭嘴，刚刚不还说赤阳萝卜炖汤香，这会儿倒装起清高了？——嘘，来了。' : '（心里）少废话，你昨天偷吃我桌上的灵果怎么不嫌丢人？——嘘，来了。'],
        async () => { R943S.make('许大勺', 860, 1178, 'right'); await R943S.walk('许大勺', 1376, 1180, { straight: true, spd: 100, face: 'down' }); },
        ['', '小径上，一个系着发白围裙的大块头猫着腰摸了过来，努力把自己缩成一团，像头想藏进草丛的大黑熊。'],
        ['李木', '那、那不是膳堂的许大勺许师兄吗？！他管着外门百十号人的大锅，怎么跑我这儿拔萝卜？！'],
        ['', '许大勺只挑了两根长得最歪的萝卜，把土填平拍实，又从围裙兜里掏出一个小布包，塞进篱笆脚下的扁石头底下。'],
        [() => R943S.turn('许大勺', 'left')],
        ['许大勺', '对不住了李木师弟……这两根歪的，长老明日挑菜看不上。我把这月攒的两块灵石压石头底下了，等那小家伙好了，我再来赔罪……'],
        [X, '哟呵，偷菜还留钱？这大块头倒是个实心眼。小子，别急着一剑劈过去，这里头有意思了。'],
      ]);
      const k = await pick('如何现身拦住许大勺', ['亮出星痕剑吓唬他一下', '咳嗽一声，指指石头底下的灵石', '按住李木，悄悄跟上去看看']);
      const near = [() => Promise.all([R943S.walk(V, 1470, 1184, { spd: 190, face: 'left' }), R943S.walk('李木', 1556, 1180, { spd: 190, face: 'left' })]).then(() => R943S.turn('许大勺', 'right'))];
      if (k === 0) await lines([near, ['叶孤星', '许大勺，天都黑了，还不回膳堂刷锅，跑这儿拔萝卜干嘛呢？'], ['许大勺', '叶、叶师兄！我……我不是偷！我给钱了！你们要罚就罚我，别、别去后山找……'], ['叶孤星', '我还没问呢，你倒自己把「后山」抖出来了。走吧，带我们去看看。']]);
      if (k === 1) await lines([near, ['叶孤星', '许大勺，两块下品灵石买两根歪萝卜，你这买卖做得可太亏了。'], ['许大勺', '我知道这事办得不地道……我不是贪嘴！你们要是信得过我，跟我来一趟行吗？这事在人前实在没法说……'], ['李木', '许师兄你都把灵石放那儿了，我还能真拿锄头敲你啊？行吧，去看看！']]);
      if (k === 2) await lines([() => R943S.walk('许大勺', 860, 1178, { straight: true, spd: 95 }), ['叶孤星', '先别惊动他。连歪萝卜都挑着拔，还留了灵石，八成有难言之隐。我们跟上去看看，省得冤枉好人。'], ['李木', '叶师兄想得周到！']]);
      await cut('后山，废弃柴房背风的石窝里垫着干草和一件旧棉袄，小泥炉上温着一罐萝卜米糊。棉袄里缩着一只巴掌大的小狐狸，通体雪白，只有尾巴尖一抹橘红，后腿缠着歪歪扭扭的布条。', null, { map: 'tj_houshan', at: [2092, 700, 'right'], cast: { 许大勺: [2166, 668, 'down'], 李木: [2246, 704, 'left'] }, cam: [2160, 690], prep() { R943S.prop(R943S.F.WOOD, 2262, 640, 86); R943S.prop(R943S.F.POT, 2112, 640, 52); R943S.fox(2196, 694, -1, 'hurt'); } });
      await lines([
        ['许大勺', '乖啊，不烫了，慢点吃……'],
        ['李木', '这……这是赤尾灵狐的幼崽？！许师兄，你从哪儿捡的？'],
        ['许大勺', '五天前我上后山拾柴火，在崖底荆棘丛里捡着的。后腿让滚石砸断了，冻得直发抖。我想着都是条命，就抱回来了。'],
        ['叶孤星', '赤尾灵狐天生火属，受了伤最怕寒，所以你才盯上了药园的赤阳萝卜？'],
        ['许大勺', '嗯。米汤它吐，肉沫它咽不下，唯独赤阳萝卜熬烂了它才肯吃两口。膳堂的萝卜都记在采买账上，而且膳堂明文不准养带毛的活物，我不敢叫人知道……'],
        ['李木', '许师兄你傻不傻啊！药园每天挑剩的歪萝卜一大筐，本来就拿去沤肥的，我还能收你灵石不成？！'],
        ['许大勺', '我怕连累你。私藏山野灵兽要是查下来，我挨顿板子没什么，不能害你丢了药园的差事。'],
        [X, '切，你们天剑宗的弟子，嘴上一个比一个笨，心眼倒一个比一个实诚。小子，帮这大块头想个法子呗。'],
        ['叶孤星', '这是活血接骨的药，给它抹上，不出三天就能蹦跶。至于这小家伙的去处……'],
      ]);
      const c = await pick('如何安置受伤的小灵狐', ['让李木报备，留在药园当护园灵兽', '留在药园，也让温念常来照看、暖暖寒脉', '「干脆挂我名下养着」']);
      if (c === 0) await lines([['叶孤星', '膳堂不让养活物，药园可没这条规矩！药园最烦钻地的灵田鼠和噬叶虫，赤尾灵狐天生爱抓虫子。李木，你明日报备一声，说新收了只护园灵兽。'], ['李木', '对呀！有只灵狐帮我守园子，我夜里都能睡踏实觉了！'], ['许大勺', '叶师兄、李木师弟……我嘴笨，明天起你们来膳堂打饭，我给你们多盛两勺肉！']]);
      if (c === 1) await lines([['叶孤星', '药园正好缺个捉虫的小帮手。而且——李木，你忘了温念师妹？她是天生寒脉，赤尾灵狐身上自带温火，一人一狐互相取暖，说不定对她经脉也有好处。'], ['李木', '哎呀！叶师兄你这脑子怎么长的！'], ['许大勺', '那太好了！我以后熬萝卜糊，顺手也给温师妹多熬一碗红枣赤阳羹！'], [X, '哟，一箭双雕啊小子，看不出来你还挺细心。']]);
      if (c === 2) await lines([['叶孤星', '要不干脆挂我名下？就说这是少宗主养的看门神兽，谁敢说半个不字？'], ['许大勺', late() ? '叶师兄总在外面历练，哪顾得上它？小狐狸还是留给我养吧。' : '使不得使不得！叶师兄过两天不是要下山历练吗？'], ['李木', '这小狐狸放我药园就行，我明日报个「捉虫灵兽」的名头，再拉温师妹一起照看，稳妥得很！'], ['叶孤星', '行吧，这「少宗主特权」今天就先省下来了。']]);
      await cut('次日清晨，药园篱笆旁多了一个编得结结实实的竹窝。小灵狐蜷在温念膝头晒太阳，红尾巴尖一翘一翘。', '卯', { map: 'tj_life_garden', at: [1452, 1196, 'left'], cast: { 温念: [1306, 1180, 'down'], 李木: [1382, 1176, 'left'], 许大勺: [1226, 1184, 'right'] }, cam: [1340, 1060], prep() { R943S.fox(1334, 1196, -1, 'sleep'); } });
      await lines([
        ['温念', '叶师兄，它身上好暖和……抱着它坐了一刻钟，我指尖竟然一点也不凉了。'],
        ['李木', late() ? '执事长老今早来看了一眼，不仅没罚我，还夸我懂变通呢！多谢叶师兄！这包淬灵砂您收好，宗门大比上准用得着！' : '执事长老今早来看了一眼，不仅没罚我，还夸我懂变通呢！叶师兄，这是我和许师兄的一点心意，你下山路上用得着。'],
        ['叶孤星', '那我就厚着脸皮收下了。小家伙，好好替李木看园子，别偷吃好萝卜啊。'],
        [X, '切，一群老实人凑一块儿，倒还挺像那么回事。'],
      ]);
      await finish('r943_crop');
      return true;
    }
    return false;
  }

  // ---------------- ② 星湖边的折纸鹤（12-23：台词 Gemini 重写，一字不改；画面见 R943S.zhihe）----------------
  // 步骤：0 湖边看见纸鹤 → 1 带着纸鹤去药圃（路上遇纪霜）→ 2 交给柳青青 → 3 小纸剑带给练剑场的周砚 → 4 第二天清晨去星湖边 → 完成
  const HE = '纸鹤·周砚的声音', JIAN = '纸剑·柳青青的声音';
  function cs() {   // 走到第几步；做到一半的旧存档（原来只有三步）折算过来
    const q = sq('r943_crane'), f = F(); if (q.s >= 3) return 9;
    if (q.s === 1 && !f.r943_cv) { f.r943_cv = 1; if (step('r943_crane') === 2) step('r943_crane', 3); }
    return step('r943_crane');
  }
  const openC = () => (open() || (F().c9 || 0) >= 1) && sq('r943_jishuang').s !== 1;   // 纪霜那条做到一半时先不冒出来，免得两条抢周砚
  const goC = n => { step('r943_crane', n); toast('支线 · 星湖边的折纸鹤 —— ' + QS.r943_crane.goal, 2600); };
  // 送信路上：纸鹤一直跟在叶孤星身后飞
  function follow() { R943S.keep('he', () => R943S.zhihe(world.player.x - 60, world.player.y, 76, { mode: 'hover', host: V, when: () => (cs() === 1 || cs() === 2) && !R943S.on() })); }
  // 进图后等屏幕上没别的事再开演
  let waitC = 0;
  function arriveC(map, ok, fn) {
    clearInterval(waitC); const t0 = performance.now();
    waitC = setInterval(() => { try {
      if (world.mapName !== map || !ok()) return clearInterval(waitC);
      if (performance.now() - t0 < 1200 || dialog || choice || battle || world.locked || S.menu || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)) return;
      clearInterval(waitC); fn();
    } catch (e) { clearInterval(waitC); } }, 250);
  }
  async function heSee() {   // 走近芦苇丛，先看见它；点它才往下演
    if (cs() !== 0 || !openC() || F().r943_he) return; F().r943_he = 1;
    await lines([
      ['', '星湖边微风拂过，一只白纸折成的纸鹤卡在芦苇丛里扑腾。'],
      ['叶孤星', '咦，哪儿来的纸鹤？翅膀都沾上水了。'],
    ]);
  }
  async function crane() {
    if (cs() !== 0) return false;
    await heSee();
    const R = R943S;
    await R.go({ shi: '午', map: 'tj_yj_b', zoom: 1.15, cam: [800, 660], at: [852, 712, 'left'], prep() { R.he = R.zhihe(694, 696, 48, { mode: 'stuck' }); } });
    await lines([
      [async () => { await R.walk(V, 748, 719, { spd: 120, face: 'left' }); await R.nap(260); R.snd('sfx_ice', .35); R.burst(694, 696, { s: .16, up: 50, sort: 0, ms: 520 }); await R.heDo('orbit', { host: V }, 2300); await R.heDo('read', { side: -1 }, 500); }],   // 一碰，它亮起来，绕着他飞一圈
      ['', '叶孤星伸手一碰，纸鹤亮起微光，传出一个生硬的男声。'],
      [HE, '柳师妹，你的眼睛很亮，像刚淬过火的精铁。'],
      () => R.heDo('hover'),
      ['叶孤星', '……什么？拿精铁夸姑娘眼睛？'],
      [X, '哈哈哈！这是传音纸鹤，把话存进去，谁碰就用存话人的声音念！'],
      [X, '哪来的呆头鹅，这是打算表白呢，还是打算打铁呢？'],
      async () => { R.make('唐小桃', 1160, 670, 'left'); await R.walk('唐小桃', 846, 712, { spd: 190, face: 'left' }); R.turn(V, 'right'); },
      ['', '一阵急促的脚步声跑近，扎着双丫髻的少女气喘吁吁停在湖边。'],
      ['唐小桃', '叶师兄快别碰了！那纸鹤不是给你的！'],
      ['叶孤星', '外门最爱打听事的唐小桃？这纸鹤是你折的？'],
      ['唐小桃', '才不是我！是外门弟子周砚师兄折的。'],
      ['唐小桃', '他剑练得扎实，嘴却极笨，喜欢药圃的柳青青师妹大半年了。'],
      ['唐小桃', '攒了半年劲才写了传音符，放飞时手一抖，一头栽进了芦苇里！'],
      ['叶孤星', '他自己怎么不来捡？'],
      ['唐小桃', '他以为飞走了，这会儿正躲在练剑场紧张得发抖呢！'],
      ['唐小桃', '叶师兄，求你帮忙送去药圃吧！我怕被外门大师姐纪霜抓住。'],
      [X, '啧，帮木头师兄牵回红线，小子你就接了吧，权当看乐子。'],
      ['叶孤星', '行吧，反正闲着也是闲着，我替他跑一趟。'],
      () => R.heDo('orbit', { host: V }, 1500).then(() => R.heDo('hover', { side: -1 })),
      ['唐小桃', '太好了！千万别让纪霜师姐看见啊！'],
    ]);
    if (!(await accept('r943_crane'))) return true;
    F().r943_cv = 1; R.forget('he0'); R.after(follow);   // 接了活：湖边那只收掉，换成一直跟在身后的
    return true;
  }
  async function meet() {   // 去药圃的路上：石阶边，纪霜迎面走来
    if (cs() !== 1) return false;
    const R = R943S;
    await R.go({ shi: '午', map: 'tj_life_garden', zoom: 1.15, cam: [1730, 1080], at: [1500, 1176, 'right'], cast: { 纪霜: [2010, 1200, 'left'] }, prep() { R.hideKeep('he'); R.he = R.zhihe(1430, 1178, 76, { mode: 'hover', host: V, side: -1 }); } });
    const A = '纪霜';
    await lines([
      async () => { R.nap(700).then(() => R.heDo('sleeve')); R.walk(V, 1648, 1150, { straight: true, spd: 60, face: 'right' }); for (const [x, y] of [[1836, 1207], [1742, 1212], [1738, 1146]]) await R.walk(A, x, y, { straight: true, spd: 125 }); R.turn(A, 'left'); },   // 从石阶那头上来，迎面撞见
      ['', '通往药圃的石阶上，纪霜迎面走来，腰间挂着外门执法牌。'],
      () => R.bow(A),
      ['纪霜', '见过叶师兄。外门药圃重地，师兄今日怎么有空过来？'],
      ['叶孤星', '哦，纪师妹在巡查呢，我随便走走，这就过去。'],
      () => R.walk(V, 1694, 1178, { straight: true, spd: 145, face: 'right' }).then(() => R.walk(V, 1716, 1210, { straight: true, spd: 145, face: 'right' })),   // 脚下加快，从她身边过去
      ['', '叶孤星心里暗暗叫苦，生怕连累周砚被罚抄门规，脚下加快了步子。'],
      () => R.heDo('sleeve', { jolt: 1 }),   // 袖口里猛地扑腾
      ['', '不料袖口一蹭，里面替周砚捎的纸鹤猛地扑腾起来，亮起微光。'],
      [HE, '柳师妹，你的眼睛像精铁，心性像磨剑石，我都十分佩服。'],
      [async () => { R.heDo('sleeve', { jolt: 0 }); await R.walk(V, 1850, 1206, { straight: true, spd: 120, face: 'left' }); R.turn(A, 'right'); }],
      ['', '石阶上一片寂静，纪霜的目光缓缓落在了叶孤星袖口上。'],
      [X, '哈哈哈！小子，这纸鹤真会挑时候，看你怎么替人家圆！'],
      ['纪霜', '叶师兄，方才那声音……莫非是有外门弟子托您往药圃带东西？'],
    ]);
    const k = await pick('应对纪霜的盘查', ['老实交代', '硬着头皮说是自己练字折的']);
    await lines([[() => R.heDo('hover', { side: -1, off: 38, up: 82 }, 700)]]);   // 从袖子里拿出来
    if (k === 0) await lines([
      ['叶孤星', '瞒不过纪师妹，是替外门一位师弟捎句话，他嘴笨，别罚他了。'],
      ['纪霜', '外门除了周砚，没人会拿磨剑石夸姑娘。'],
      ['纪霜', '念在他平时练剑刻苦，这回便算了。'],
    ]);
    else await lines([
      ['叶孤星', '咳，我在符纸上练字，顺手折着玩的，哪料到它自己响了！'],
      ['纪霜', '叶师兄练字，竟能练出外门周砚的声音？'],
      ['叶孤星', '呃……可能是我学人说话比较像？'],
    ]);
    await lines([
      () => R.nap(700).then(() => R.bow(A)).then(() => R.walk(A, 1716, 1118, { straight: true, spd: 70 })).then(() => R.turn(A, 'right')),
      ['', '纪霜板着脸顿了顿，微微欠身，往旁边让开了半步。'],
      ['纪霜', '叶师兄请便吧，只是药圃灵草娇贵，别在里头耽搁太久。'],
      ['纪霜', '也烦请师兄替我带句话给写信的人。'],
      ['纪霜', '下回再拿铁块夸姑娘，罚他抄门规十遍。'],
      () => R.heDo('hover', { side: 1, off: 40, up: 76 }),
      ['叶孤星', '哈哈，纪师妹放心，话一定原封不动带到！'],
      [X, '哟，这外门大师姐看着一板一眼，心肠倒挺软嘛。'],
    ]);
    goC(2);
    return true;
  }
  async function liu() {
    if (cs() === 1) await meet();
    if (cs() !== 2) return false;
    const R = R943S, A = '柳青青';
    await R.go({ shi: '午', map: 'tj_life_garden', zoom: 1.15, cam: [1930, 1080], at: [1830, 1204, 'right'], cast: { 柳青青: [2020, 1178, 'left'] }, need: ['liu_bundle', 'jian'], prep() { R.hideKeep('he'); R.act('柳青青', 'liu_bundle', { fps: 7 }); R.prop(R.F.TOOLS, 2110, 1184, 46, { sh: 0 }); R.he = R.zhihe(1770, 1206, 76, { mode: 'hover', host: V, side: -1 }); } });
    await lines([
      () => R.walk(V, 1898, 1192, { straight: true, spd: 60, face: 'right' }),
      ['', '药圃里药香阵阵，一名白衣少女蹲在花畦边，细心给灵草打捆。'],
      ['叶孤星', '请问，是药圃的柳青青师妹吗？'],
      [() => { R.unact(A); R.turn(A, 'left'); }],   // 放下手里的草，站起来
      ['柳青青', '是我。叶师兄，你怎么到药圃来了？'],
      ['叶孤星', '我替人捎了样东西，不过……话有点怪，师妹你别笑。'],
      async () => { await R.heDo('hover', { host: A, side: -1, off: 38, up: 78 }, 1100); const a = R.find(A); R.burst(a.x - 38 * R.az(), a.y, { s: .14, up: 78, sort: 0, ms: 520 }); await R.heDo('read', {}, 500); },   // 递过去，她轻轻一碰
      ['', '叶孤星掏出皱巴巴的纸鹤递过去，柳青青伸手轻轻一碰。'],
      [HE, '柳师妹，你的眼睛像精铁，心性像磨剑石。'],
      [HE, '我嘴笨，不会说话，只想问你……明天愿不愿意一起吃早饭？'],
      () => R.heDo('hover'),
      ['叶孤星', '……完了，这听着像下战书，不像约饭。'],
      [X, '哈哈哈，这木头师兄，能活到现在真不容易。'],
      () => R.heDo('hand'),   // 念完，落在她手心
      ['', '柳青青却没有笑，她双手捧着纸鹤，耳根泛起一层红晕。'],
      ['柳青青', '他还是老样子，满脑子都是剑和铁。'],
      ['叶孤星', '师妹你不觉得好笑吗？'],
      ['柳青青', '前阵子下雨，药圃门口总多出一把旧油纸伞。'],
      ['柳青青', '上个月我着凉咳嗽，桌上莫名其妙多了罐熬好的梨膏。'],
      ['柳青青', '是谁放的，我其实早就知道了。'],
      async () => { const a = R.find(A), d = 34 * R.az(); R.burst(a.x - d, a.y, { s: .16, up: 66, sort: 0, ms: 700 }); await R.nap(420); const j = R.jian = R.zhijian(a.x - d, a.y + 2, 66); j.flip = true; j.alpha = 0; await R.fade(j, 1, 500); },
      ['', '柳青青从袖中取出淡青符纸，低语几句，灵巧地折成一柄小纸剑。'],
      async () => { const j = R.jian, p = world.player, x0 = j.x; await tween(1300, t => { const e = ease(t); j.x = lerp(x0, p.x + 22 * R.az(), e); j.y = lerp(j.y, p.y + 2, e); j.lift = Math.sin(t * Math.PI) * 22 - 18 * e; }); },   // 飘到叶孤星手边
      ['柳青青', '叶师兄，劳烦把这个带给周师兄吧。'],
      ['叶孤星', '嘿，纸鹤换纸剑，师妹你这回信够讲究的！'],
    ]);
    goC(3);
    return true;
  }
  async function zhou() {
    if (cs() !== 3) return false;
    const R = R943S, A = '周砚'; let on = true;
    await R.go({ shi: '午', map: 'tj_life_court', zoom: 1.15, cam: [4180, 990], at: [3960, 1100, 'right'], cast: { 周砚: [4236, 1066, 'right'] }, need: ['jian'] });   // 东院练剑场，兵器架和木桩跟前
    const chop = (async () => { const a = R.find(A); while (on && a) { await tween(300, t => { a._tilt = -.13 * Math.sin(t * Math.PI / 2); }); R.slash(4296, 1044, { s: .17, up: 46, ms: 380, sort: 0 }); R.snd('slash', .22); await tween(130, t => { a._tilt = -.13 + .3 * t; }); await tween(320, t => { a._tilt = .17 * (1 - t); }); await R.nap(300); } if (a) a._tilt = 0; })();   // 一下一下劈木桩
    await lines([
      () => R.walk(V, 4122, 1086, { straight: true, spd: 80, face: 'right' }),
      ['', '练剑场角落，外门弟子周砚正反复劈着基础剑招，满头大汗。'],
      ['叶孤星', '周砚？别劈了，木桩都快被你砍成柴火了。'],
      [async () => { on = false; await chop; R.turn(A, 'left'); }],
      ['', '周砚猛地收剑，脸涨得通红，结结巴巴看向叶孤星。'],
      ['周砚', '叶、叶师兄！你找我有事？'],
      ['叶孤星', '你的纸鹤掉星湖里了，我顺手帮你送到了药圃。'],
      ['周砚', '啊？！你……你都听见了？！'],
      ['', '周砚脸色一白，差点连手里的铁剑都没握住。'],
      ['叶孤星', '不止我听见了，你们纪霜师姐也听见了。'],
      ['叶孤星', '她让我给你带句话——下回再拿铁块夸姑娘，罚抄门规十遍。'],
      ['周砚', '完了……柳师妹肯定气坏了，以后再也不理我了……'],
      ['叶孤星', '先别急着绝望，人家有回信给你。'],
      async () => { const p = world.player, a = R.find(A), z = R.az(), j = R.jian = R.zhijian(p.x + 22 * z, p.y + 2, 48), x0 = j.x; await R.nap(250); await tween(1100, t => { const e = ease(t); j.x = lerp(x0, a.x - 34 * z, e); j.y = lerp(p.y + 2, a.y + 2, e); j.lift = 18 * e; }); R.burst(j.x, j.y, { s: .14, up: 66, sort: 0, ms: 520 }); j.lit = 1; },
      ['', '叶孤星递过那柄小纸剑，周砚颤着手碰了一下。'],
      [JIAN, '周师兄，梨膏很甜，伞我也收好了。'],
      [JIAN, '明早辰时，星湖边见，我带肉包子，你记得来。'],
      () => { if (R.jian) R.jian.lit = 0; },
      ['', '周砚僵在原地，整张脸红到了脖子根，好半天才回过神。'],
      ['周砚', '她……她没嫌我嘴笨？还叫我吃包子？'],
      ['叶孤星', '还不止呢，人家早知道伞和梨膏都是你放的。'],
      ['周砚', '多谢叶师兄！大恩大德，我……我请你吃十个包子！'],
      [X, '嘿，木头开窍了，这买卖不亏。'],
    ]);
    on = false; goC(4);
    return true;
  }
  async function dawn() {   // 第二天清晨，星湖边
    if (cs() !== 4) return false;
    const R = R943S;
    let two = null;   // 两人并排坐着分包子的背影（16 格：0–1 拿着 · 2–7 递过去 · 8–9 吃 · 10–13 挠头、笑 · 14–15 歇着）
    await R.go({ shi: '卯', map: 'tj_yj_b', zoom: 1.15, cam: [850, 660], at: [1330, 562, 'left'], only: true, need: ['pair', 'baozi'], prep() { two = R.clip('pair', 850, 716, { s: .27, ax: 210, ay: 288, seq: [0, 1], fps: 1.6, sh: 48 }); two.dir = 1; R.kit = R.clip('baozi', 850, 726, { s: .17, ax: 100, ay: 184, fps: 9 }); R.he = R.zhihe(930, 712, 78, { mode: 'hover', host: two, side: 1, off: 74 }); } });
    await lines([
      ['', '次日清晨，星湖波光粼粼，岸边青石上并排坐着一高一矮两道身影。'],
      ['', '两人中间摊着油纸包，几个白胖的热肉包子正冒着白气。'],
      () => { R.playC(two, { seq: [2, 3, 4, 5, 6, 7], fps: 4, loop: false }); },
      ['周砚', '柳师妹，这包子皮薄馅大，趁热吃。'],
      () => { R.playC(two, { seq: [8, 9], fps: 1.8 }); },
      ['柳青青', '嗯，很香。周师兄你自己也吃，别坐得像根木桩。'],
      ['周砚', '我……我平时练剑站习惯了。'],
      ['柳青青', '对了，昨晚纪霜师姐也去药圃找过我。'],
      ['周砚', '啊？大师姐罚你了？'],
      ['柳青青', '没有，她给了我两张新符纸，说你的字太丑，让我教教你。'],
      () => { R.playC(two, { seq: [10, 11, 12, 11, 12, 13, 9, 9], fps: 4 }); return R.heDo('orbit', {}, 2600).then(() => R.heDo('hover')); },
      ['', '周砚挠着头傻笑起来，柳青青也跟着弯起了眼角。'],
      () => { R.playC(two, { seq: [8, 9], fps: 1.8 }); },
      ['', '远处树荫下，叶孤星抱着胳膊看着湖边，嘴角微微扬起。'],
      [X, '哟，看人家分包子看得这么入迷，你这天煞孤星也眼馋了？'],
      ['叶孤星', '滚一边去，我只是饿了，也想去买两个热包子吃！'],
    ]);
    F().r943_cday = F().qz_day || 1; await finish('r943_crane');
    return true;
  }

  // ---------------- ③ 听泉桥下的无名剑（隐藏） ----------------
  let busy = false;
  async function bridge() {
    if (busy || step('r943_sword') !== 0) return;
    busy = true;
    try {
      await R943S.go({ shi: '子', at: [1330, 962, 'left'], cast: { 巡夜弟子: [1232, 950, 'right'], 巡夜弟子乙: [1158, 984, 'right'] }, cam: [1250, 890], need: ['gui_up', 'gui_pearl', 'gui_down', 'gui_splash', 'water_cut', 'water_in'], prep() { const R = R943S; R.carry('巡夜弟子', R.F.LAMP, 21, 24, 24); R.carry('巡夜弟子乙', R.F.LAMP, 21, 24, 24); R.kit = [R.glint(1240, 800, { s: .22, ms: 1100 }), R.glint(1290, 776, { s: .16, ms: 1500 })]; } });
      await lines([
        ['', '今夜全无半点山风，听泉潭面却泛起一圈圈急促的涟漪，水底深处传来「嗡——嗡——」的沉闷剑鸣。两名提灯的巡夜弟子脸色发白，从桥上退下来。'],
        ['巡夜弟子', '叶、叶师兄！别往桥上走了！莫不是万妖塔里逃出了什么妖物鬼物？'],
        ['巡夜弟子', '方才一点风都没有，水面自己冒泡，水底下还响剑声……'],
        ['叶孤星', '万妖塔有宗门大阵镇着，真有东西逃出来，长老们早到了。你们先去别处巡吧，我留这儿看看。'],
        () => { R943S.fade('巡夜弟子', 0, 700); return R943S.fade('巡夜弟子乙', 0, 700); },
        [X, '这帮小家伙胆子也太小了。不过小子，底下确实有东西——一股极老、极沉的灵兽气息，憋屈得很，旁边还压着一股残破的古阵法波动，正跟潭底的水脉扯着劲儿。'],
        ['叶孤星', '残阵？听泉潭连着后山的地下灵泉，阵法坏了水脉，外门几处灵田都要受影响。深不深？'],
        [X, '约莫四五丈，对你现在的体魄不算什么。底下那老家伙没什么攻击性，就是灵力快被那截破铁疙瘩吸干了。'],
      ]);
      const k = await pick('如何探查潭底', ['运转破军剑意护体，跃入潭中', '以剑气分水，把水底那截东西挑上来']);
      if (k === 0) await lines([['叶孤星', '正好闷得慌，下去凉快凉快。破军剑意，凝！'], async () => { await R943S.walk(V, 1262, 918, { straight: true, spd: 170, face: 'up' }); const p = world.player; await tween(380, k => { p._z = Math.sin(k * Math.PI * .8) * 60; p.y = 918 - 90 * k; p.alpha = 1 - k; }); p._z = 0; R943S.kit2 = R943S.clip('water_in', 1262, 836, { s: .6, ax: 256, ay: 190, fps: 11, loop: false }); R943S.snd('sfx_ice', .5); }, ['', '星辉化作护体水幕，叶孤星纵身入水，潜至潭底青石处——']]);
      else await lines([['叶孤星', '大半夜湿了衣裳可麻烦。星旋，帮我盯着阵眼的位置——分水！'], [X, '嚯，还学会偷懒了？往左偏三寸，别劈着底下那老乌龟的脑袋！'], async () => { await R943S.sword(); R943S.turn(V, 'left'); R943S.pose('cast'); await R943S.nap(260); R943S.pose('atk'); const w = R943S.kit2 = R943S.clip('water_cut', 1262, 836, { s: .68, ax: 256, ay: 200, fps: 11, loop: false }); w.alpha = 0; R943S.fade(w, 1, 160); R943S.snd('sfx_sword_ring', .6); await R943S.nap(700); R943S.pose(); R943S.turn(V, 'up'); }, ['', '一道星辰剑气贴着水面斩落，潭水被劈开半人宽的水隙，直透潭底。']]);
      if (k === 0) { const p = world.player; p.x = 1262; p.y = 930; R943S.fade(R943S.kit2, 0, 500).then(() => R943S.drop(R943S.kit2)); await R943S.fade(V, 1, 400); R943S.turn(V, 'up'); }
      await lines([
        [async () => { const R = R943S; if (Array.isArray(R.kit)) R.kit.forEach(R.drop); const s = R.kit = R.prop(R.F.SWORD, 1262, 858, 74, { sh: 0 }); if (R.kit2) R.fade(R.kit2, 0, 900).then(() => R.drop(R.kit2)); R.gui = R.gui0(1160, 838); s.alpha = 0; R.burst(1262, 830, { s: .34, up: 0 }); R.snd('sfx_sword_ring', .5); await tween(1100, t => { s.alpha = Math.min(1, t * 2); s._z = 44 * t; s.y = 850 + 40 * t; }); }],
        ['', '水底青石缝里，一只磨盘大小、背甲长满青苔的老灵龟，正被一截生锈的断剑死死压着。断剑一离水，剑身哀鸣一声，表面的灰色光纹寸寸碎裂，潭面立刻恢复了镜子般的平静。'],
        [X, '这老家伙至少三四百岁了。它说——三十多年前，夜里天上掉下这么一截断剑，插在它睡觉的石缝边，剑上刻着一座「锁灵残阵」，遇水自启，锁死了它背上的水灵气，困了它整整三十多年。'],
        [X, '它还说，之前也弄出过动静，上面路过的小弟子全喊有妖物，跑得比兔子还快，只有你这小子真下来捞了它。'],
        [async () => { const R = R943S, s = R.kit, p = world.player, g = R.gui, z = R.az(); if (g) { g.p = 'pearl'; g.t0 = performance.now(); } await R.nap(1350); const q = R.pearl = R.prop(R.F.PEARL, 1160 + 54 * z, 840, 19); await tween(1000, t => { q.x = lerp(1160 + 54 * z, p.x + 34, t); q.y = lerp(840, p.y + 8, t); q._z = 78 * (1 - t) + Math.sin(t * Math.PI) * 34; }); R.nap(1500).then(() => { if (g) { g.p = 'down'; g.t0 = performance.now(); } }); R.kit2 = R.glint(q.x, q.y + 1, { up: 10, s: .1, ms: 1700 }); }],
        ['', '老灵龟从舌底吐出一颗温润的淡青色灵珠，推到叶孤星脚边，仰头朝月亮舒展了一下四肢，慢悠悠潜回了深潭。'],
        ['叶孤星', '谢礼我收下了。以后好好晒月亮吧，老前辈。'],
        () => { R943S.drop(R943S.pearl); R943S.drop(R943S.kit2); },
        [X, '先别顾着看珠子，把那截断剑举起来，对着月亮照照剑脊上的纹路。'],
        [async () => { const R = R943S, s = R.kit, p = world.player, x0 = s.x, y0 = s.y, z0 = s._z; await tween(700, t => { s.x = lerp(x0, p.x, t); s.y = lerp(y0, p.y + 2, t); s._z = lerp(z0, 152, t); s._tilt = Math.PI * t * .94; }); R.glint(s.x, s.y, { up: 118, s: .14, ms: 1800 }); }],
        ['叶孤星', '这纹路……不像我们天剑宗的灵纹，倒像是把星图和山水折在一起的古阵？'],
        [X, '错不了，手法绝不是寻常散修画得出的。三十年前掉进天剑宗后山，里面八成藏着一段旧事。先用布包起来，明天白天好好看看。'],
      ]);
      items(); addItem('r943_sword', 1);
      sq('r943_sword').s = 1; step('r943_sword', 1);
      toast('发现隐藏支线：听泉桥下的无名剑 —— ' + QS.r943_sword.goal, 3000);
    } finally { busy = false; }
  }
  async function lu() {
    if (step('r943_sword') !== 1) return false;
    await R943S.go({ shi: '午', map: 'tj_life_court', at: [3900, 790, 'left'], zoom: 1.15, cam: [3720, 640], prep() { R943S.prop(R943S.F.BOWL, 3606, 616, 9); } });   // 东院最里头那扇旧木门：站在门外演
    R943S.walk(V, 3800, 742, { straight: true, spd: 80, face: 'left' });
    await lines([
      ['', '东院最里面那间小院，门环落了薄灰，门槛边整整齐齐放着一个干净的空碗。叶孤星刚走近三步，怀里布包中的断剑忽然剧烈震颤，发出一声跨越了数十年的金铁共鸣。'],
      ['', '院里传来撞翻木凳的闷响。那扇半年没开过的旧木门，「吱呀」一声从里面拉开了。'],
      [async () => { const R = R943S, a = R.make('陆沉舟', 3662, 612, 'down'); a.alpha = 0; await R.fade(a, 1, 350); await R.walk(a, 3682, 716, { straight: true, spd: 80, face: 'right' }); R.kit = R.carry(V, R.F.SWORD, 17, 22, 44); }],
      ['陆沉舟', '……你怀里拿的，是什么？'],
      ['叶孤星', '昨夜从听泉潭底捞上来的一截断剑。陆师弟……你认得这阵纹？'],
      ['陆沉舟', '九转锁灵纹……剑脊第三转处，少了一笔回锋。这是我陆家嫡脉才有的暗记。'],
      ['叶孤星', '这剑在潭底压了一只老灵龟三十多年，昨晚我才把它捞起来。陆师弟，这是你家长辈的遗物？'],
      ['陆沉舟', '……是我祖父当年游历时失落的阵剑，「听澜」。那时陆家还没出事。后来灭门那夜，歹人抢走了陆家半部阵图，族里的遗物都没剩下几件。我以为，世上再也见不到这枚印记了。'],
      [X, '三十年前掉在天剑宗后山……这小子的祖父当年怕是和什么人有过交集。他这会儿心里乱着呢，别说虚头巴脑的安慰话，怎么处理这把剑，你拿主意。'],
    ]);
    const k = await pick('如何面对陆沉舟', ['「物归原主。」', late() ? '「我替你留心这阵纹。」' : '「我下山以后，替你留心这阵纹。」', '「剑还你，算你欠我一顿茶。」']);
    if (k === 0) await lines([['叶孤星', '本来就是从水底顺手捞的，我一个练剑的也看不懂阵法。陆师弟，物归原主。'], ['陆沉舟', '……外门里，旁人避我都来不及。你不问我陆家得罪了什么仇家，不怕沾上麻烦？'], ['叶孤星', '我顶了十八年「天煞孤星」的名头，还怕沾麻烦？倒是麻烦该怕我才对。'], ['陆沉舟', '……多谢。这份情，陆沉舟记下了。']]);
    if (k === 1) await lines([['叶孤星', late() ? '剑你收好。这断剑上的古怪阵纹我记下了，往后出门历练，一定替你留意。' : '剑你收好。我过两天就要下山历练，以后还会走更远。这九转锁灵纹我记住了，若在外头撞见相似的阵法，或者打听到陆家的消息，回来告诉你。'], ['陆沉舟', step('r943_theft') > 2 ? '……为何帮我？' : '你我素昧平生……为何帮我？'], ['叶孤星', '都是外门同门，哪来那么多为何？再说，西院的温师妹天天给你送粥，也不想看你一辈子把自己锁屋里吧。'], ['陆沉舟', '……大恩不言谢。你等我半刻。']]);
    if (k === 2) await lines([['叶孤星', '行了陆师弟，再不开门，你这门槛上的青苔都快比药园的草高了。' + (late() ? '断剑可不白还，等宗门大比结束，我得来讨陆师弟一壶好茶喝。' : '剑还你，不过我也不是白捞的——等我历练回来，你得泡壶好茶请我，顺便教我认认这上面画的是啥天书。')], ['陆沉舟', '……屋里只有陈茶，你不嫌弃，随时来。'], ['叶孤星', '不嫌弃，我这人不挑。']]);
    await lines([
      ['陆沉舟', late() ? '多谢叶师兄。这枚小破禁符是我亲手画的，还请师兄收下。大比遇上阵修，或出门探秘境，撕开它或许能解一时之急。' : '我如今修为低微，没什么拿得出手的。这枚小破禁符是照着陆家残阵画的，只够破一次凝丹境以下的小阵，或在紧要关头搅乱敌人的阵眼。你下山带上。'],
      ['叶孤星', '陆师弟这手阵法造诣，可一点也不低微。那我就不客气了。'],
      [X, late() ? '怪了，这断剑上的古怪阵纹，本神仙好像在哪儿见过似的……小子，这师弟背着大事呢，往后有空记得常来他院里坐坐。' : '啧，原以为你下山前就顾着显摆剑意，没想到还顺手帮了一只老乌龟、一个闷葫芦。不过那阵纹，我总觉得在哪儿见过类似的影子……以后可别忘了回来找这姓陆的小子聊聊。'],
    ]);
    try { if (S.hero.bag.r943_sword) { S.hero.bag.r943_sword--; if (S.hero.bag.r943_sword <= 0) delete S.hero.bag.r943_sword; } } catch (e) {}
    await finish('r943_sword');
    return true;
  }

  // 和 r943/npc.js 的人对话时先问这里
  window.R943Q = {
    QS, step, sq, finish,
    async talk(name) {
      const op = openL();
      if (name === '李木' && (op || doing('r943_crop'))) return await crop();
      if (name === '折纸鹤' && openC()) return await crane();
      if (name === '柳青青') return await liu();
      if (name === '周砚') return await zhou();
      if (name === '陆沉舟') return await lu();
      return false;
    },
    mark(name) {   // 头顶感叹号
      const op = openL();
      if (name === '李木') return op ? step('r943_crop') < 3 : doing('r943_crop');
      if (name === '折纸鹤') return openC() && cs() === 0;
      if (name === '柳青青') return cs() === 1 || cs() === 2;
      if (name === '周砚') return cs() === 3;
      if (name === '陆沉舟') return step('r943_sword') === 1;
      return false;
    },
  };
  { const t0 = R943Q.talk; R943Q.talk = n => R943T.run(() => t0.call(R943Q, n)); }
  // 后山听泉桥：夜里走上桥面触发隐藏支线
  if (typeof tileSetMap === 'function') {
    const enter = tileSetMap;
    tileSetMap = function () {
      const r = enter.apply(this, arguments);
      // 只在夜里进后山时埋一次触发点（白天过桥不受影响）
      try { if (world.mapName === 'tj_houshan' && step('r943_sword') === 0 && openL() && night() && typeof addTrigger === 'function') addTrigger(1250, 960, 90, () => R943T.run(bridge), true, false); /* 12-22：原来写在 (950,750)，那是潭水里，走不到 */ } catch (e) { console.warn('r943q', e); }
      try {   // 折纸鹤：湖边常驻的芦苇和那只纸鹤、跟在身后的、路上和清晨的两段、练剑的周砚
        const m = world.mapName, q = cs(), R = R943S;
        if (m === 'tj_yj_b') {   // 图上原有的芦苇（185,551）离能走的地方两百多像素、隔着水，伸手够不着：栏杆外另有一丛
          for (const [i, x, y, h] of [[1, 640, 700, 62], [2, 676, 694, 84], [3, 712, 690, 72]]) R.keep('reed' + i, () => R.prop(R.F.REED, x, y, h, { sh: 0 }));
          if (openC() && q === 0) {
            R.keep('he0', () => R.zhihe(694, 696, 48, { mode: 'stuck', when: () => cs() === 0 })); const a = world.actors.find(b => b._keep === 'he0');
            if (a && !a.npc) a.npc = { name: '折纸鹤', noLabel: true, mark: () => R943Q.mark('折纸鹤'), talk: async () => { if (cs() === 0) await R943Q.talk('折纸鹤'); } };
            if (!F().r943_he) addTrigger(748, 740, 170, () => R943T.run(heSee), true, false);
          }
          if (q === 4) arriveC('tj_yj_b', () => cs() === 4, () => R943T.run(dawn));
        }
        if (/^tj_/.test(m) && (q === 1 || q === 2)) follow();
        if (m === 'tj_life_garden' && q === 1) arriveC('tj_life_garden', () => cs() === 1, () => R943T.run(meet));
        const z = m === 'tj_life_court' && q >= 1 && q <= 3 && world.actors.find(b => b._r943 === '周砚'); if (z) { z.x = 4236; z.y = 1066; z.home = null; R.turn(z, 'right'); }   // 送信这阵子，周砚在东院练剑场对着木桩
      } catch (e) { console.warn('r943q', e); }
      try { if (world.mapName === 'tj_life_garden' && sq('r943_crop').s >= 3) R943S.keep('fox', () => R943S.fox(1276, 1206, 1)); } catch (e) { console.warn('r943q', e); }   // 小灵狐留在药园，跟着李木
      try { if (world.mapName === 'tj_life_garden' && step('r943_crop') === 0 && openL()) { const a = R943S.make('温念', 1418, 1206, 'left'); a.npc.talk = () => R943Q.talk('李木'); } } catch (e) { console.warn('r943q', e); }
      return r;
    };
  }
  items(); setTimeout(items, 1500);
})();
