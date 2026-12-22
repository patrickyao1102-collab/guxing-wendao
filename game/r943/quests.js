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
  const open = () => { const f = F(); return !!(f.ch1_free || f.ch1_after || f.ch2_roam || f.ch2_night || f.ch2_hall || f.ch2_liuyun) && !f.ch3; };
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
    // ---- 图 ----
    const IM = {};
    const pic = f => { let o = IM[f]; if (!o) { o = IM[f] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = f; } return o.ok ? o.im : null; };
    async function load(...fs) { const t0 = now(); fs.forEach(pic); while (fs.some(f => !pic(f)) && now() - t0 < 6000) await nap(60); }
    const F_ROC = 'r718_funiu/s/r718_forest_roc.webp', F_YE = 'r210/ye_A_cast.webp', F_SLASH = 'fx/fx3_slash_blue.webp', F_THRUST = 'fx/fx4_thrust.webp', F_BURST = 'fx/fx3_burst_blue.webp',
      F_POT = 'r1219life/props/kettle.webp', F_MEAT = 'r1219life/props/prep.webp', F_WOOD = 'r1229life/yard/D/007_wood.webp', F_FEATHER = 'nayue/feather.webp';
    // ---- 人 ----
    const find = n => n === HERO ? world.player : (world.actors || []).find(a => a._stg === n) || (world.actors || []).find(a => a._r943 === n || a._r943n === n) || (world.actors || []).find(a => a.npc && !a.npc.hidden && a.npc.name === n);
    // 没有行走图的配角，借 R782 已审的站姿：[站姿格, 头顶名字]
    const STAND = { 巡夜弟子: ['D4', '巡夜弟子'], 巡夜弟子乙: ['D3', '巡夜弟子'], 路过弟子: ['H2', '路过弟子'], 张长老: ['C2', '张长老'] };
    const STUB = { width: 160, height: 240 };
    function shadow(x, y, w = 22, k = .28) { ctx.fillStyle = 'rgba(0,0,0,' + k + ')'; ctx.beginPath(); ctx.ellipse(x, y, w, w * .3, 0, 0, 7); ctx.fill(); }
    function drawStand(a) { if (!window.R782 || !R782.ready) return;
      R782.render(() => { shadow(a.x, a.y); ctx.translate(a.x, a.y); if (a.dir < 0) ctx.scale(-1, 1); ctx.scale(.457, .457); ctx.drawImage(STUB, 0, 0, 160, 240, -80, -232, 160, 240); }, null, [a], STAND[a._stg][0]); }
    function make(n, x, y, face = 'down') {
      const p1 = window.R943NPC && R943NPC.PEOPLE.find(p => p[0] === n), p2 = window.R943Q2 && R943Q2.PEOPLE.find(p => p[0] === n);
      let a, label = n;
      if (p1) { a = addActor('n_r943_' + p1[1], x, y, n, '#cfd8ff'); a._r943 = n; }
      else if (p2 && !/^w_/.test(p2[1])) { a = addActor('n_r943b_' + n, x, y, n, '#cfd8ff'); a._r943b = n; a._r943n = n; }
      else if (p2) { a = addActor(p2[1], x, y, '', '#ddd'); a.h = 108; a.name = n; }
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
      clearInterval(guard); guard = setInterval(() => { if (!st) { clearInterval(guard); return; } world.locked = true; world.banner = null; for (const m of world.mobs || []) if (!m.hidden) { m.hidden = true; st.hid.push(m); } }, 200);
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
    // 黑着的时候摆台：map 换图、at 叶孤星 [x,y,朝向]、cast 其他人、only 只留戏里的人（默认是）、cam 镜头对准哪里、prep 额外摆设
    async function set(o) {
      begin();
      const swap = o.map && o.map !== world.mapName, at = o.at;
      if (swap || (o.map && o.again)) {
        unsky(); st.extra = []; st.hid = []; st.gone = []; st.moved = [];
        const T = TMAPS[o.map], s = at ? [at[0] / 64 - .5, at[1] / 64 - .8] : T.start || [5, 5];
        const mb = Object.getOwnPropertyDescriptor(T, 'mobs');   // 戏里进野外图：不出妖兽、不弹等级横幅
        if (mb) Object.defineProperty(T, 'mobs', { configurable: true, enumerable: true, writable: true, value: undefined });
        try { tileSetMap(o.map, s[0], s[1], (at && at[2]) || 'down'); } finally { if (mb) Object.defineProperty(T, 'mobs', mb); } S.scene = drawMap; world.locked = true; S.hud = false;
      } else for (const a of st.extra.splice(0)) drop(a);
      const p = world.player; world.banner = null; world.mobT = 1e9; p.moving = false; p._stgDraw = null; p.alpha = 1; p._z = p._tilt = 0;
      if (at) { p.x = at[0]; p.y = at[1]; turn(p, at[2] || 'down'); }
      const hide = a => { if (!a.hidden) { a.hidden = true; st.hid.push(a); } };
      for (const f of world.followers || []) hide(f);
      if (o.only !== false) { const g = world.actors.filter(a => a !== p && a.npc && a.follower == null); st.gone.push(...g); world.actors = world.actors.filter(a => !g.includes(a)); }
      for (const n in o.cast || {}) { const [x, y, d, al] = o.cast[n]; let a = find(n), g = st.gone.find(b => b._r943 === n || b._r943n === n || (b.npc && b.npc.name === n)); if (!a && g && !g._stg) { a = g; st.gone = st.gone.filter(b => b !== g); world.actors.push(g); }
        if (a && !a._stg) { if (!st.moved.some(m => m[0] === a)) st.moved.push([a, a.x, a.y, a.face, a.home, a.wait, a.npc]); a.npc = Object.assign({}, a.npc, { mark: () => false, noLabel: true }); a.home = null; a.tx = null; a.hidden = false; st.hid = st.hid.filter(b => b !== a); a.x = x; a.y = y; turn(a, d || 'down'); }
        else a = make(n, x, y, d);
        if (a) a.alpha = al == null ? 1 : al; }
      if (o.prep) o.prep();
      sky(); world.camFocus = o.cam || null;
      { const T = world.map.T, vw = W / VZ(), vh = H / VZ(), [cx, cy] = o.cam || [p.x, p.y - vh * .05];   // 镜头一次摆到位：对话开着时地图不更新，不能等它自己跟过来
        world.cam = { x: T.mw <= vw ? (T.mw - vw) / 2 : clamp(cx - vw / 2, T.x0 || 0, T.mw - vw), y: T.mh <= vh ? (T.mh - vh) / 2 : clamp(cy - vh / 2, 0, T.mh - vh) }; }
      if (swap) await ready(); if (st) world.locked = true;
    }
    function back() {
      const s = st; if (!s) return null; unsky(); st = null; clearInterval(guard); window.PORTALS_HIDE = s.ph; const swap = world.mapName !== s.map;
      const p0 = world.player; p0._stgDraw = null; p0.alpha = 1; p0._z = p0._tilt = 0; world.camFocus = null;
      if (swap) { tileSetMap(s.map, s.x / 64 - .5, s.y / 64 - .8, s.face); S.scene = drawMap; world.banner = null; }
      else {
        for (const a of s.extra) drop(a); for (const a of s.hid) a.hidden = false; for (const a of s.gone) if (!world.actors.includes(a)) world.actors.push(a);
        for (const [a, x, y, d, h, w, n] of s.moved) { a.npc = n; a.x = x; a.y = y; a.home = h; a.wait = w; a.alpha = 1; turn(a, d || 'down'); }
        turn(p0, s.face); for (const f of world.followers || []) { f.x = s.x; f.y = s.y; }
        world.trail = [[s.x, s.y, s.face]];
      }
      world.player.x = s.x; world.player.y = s.y; world.cam = null; world.mobT = 3; S.hud = s.hud; world.locked = s.lock;
      for (const k in IM) delete IM[k]; CY = null; api.kit = null;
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
    const thing = (x, y, draw) => { const a = addActor('none', x, y, '', '#fff'); a._stg = 'fx'; a._stgDraw = draw; if (st) st.extra.push(a); return a; };
    const prop = (f, x, y, h) => { pic(f); return thing(x, y, a => { const im = pic(f); if (!im) return; const w = h * im.width / im.height; shadow(a.x, a.y - 2, w * .42, .2); ctx.translate(a.x, a.y - (a._z || 0)); ctx.rotate(a._tilt || 0); ctx.drawImage(im, -w / 2, -h, w, h); }); };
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
    // 天鹏：收翅站着用伏牛镇林子里那张，张翅 / 飞起来用小院里那张
    function roc(x, y, z = 0) { pic(F_ROC); try { FZ_KIT.imgs(); } catch (e) {}
      const a = thing(x, y, b => { const t = now(), open = b.open && IMG.e_ly_roc, im = open || pic(F_ROC); if (!im) return; const h = open ? 196 : 184, w = h * im.width / im.height, k = Math.max(.35, 1 - (b._z || 0) / 260);
        shadow(b.x, b.y, w * .3 * k, .26 * k); ctx.translate(b.x, b.y - (b._z || 0) + (b.eat ? 0 : Math.sin(t / 500) * 1.6)); if (b.dir < 0) ctx.scale(-1, 1);
        if (b.eat) { const e = Math.abs(Math.sin(t / 110)); ctx.transform(1, 0, -.22 * e, 1 - .07 * e, 0, 0); }
        ctx.drawImage(im, -w / 2, -h, w, h); });
      a.dir = 1; a._z = z; return a; }
    async function fly(a, x, y, z, ms = 1100) { const x0 = a.x, y0 = a.y, z0 = a._z || 0; if (Math.abs(x - x0) > 8) a.dir = x > x0 ? 1 : -1; a.open = 1; await tween(ms, t => { const e = ease(t); a.x = lerp(x0, x, e); a.y = lerp(y0, y, e); a._z = lerp(z0, z, e) + Math.sin(t * Math.PI) * 46; }); a._z = z; a.open = 0; }
    { const sv = window.saveGame; if (typeof sv === 'function') window.saveGame = function (slot) { if (st && (!slot || slot === 'auto')) return; return sv.apply(this, arguments); }; }
    const api = { on: () => !!st, set, back, close, go, cut, lines, walk, turn, make, drop, find, fade, nap, load, prop, thing, dish, slash, burst, thrust, sword, pose, shade, frames, roc, fly, snd, pic, F: { ROC: F_ROC, YE: F_YE, POT: F_POT, WOOD: F_WOOD, FEATHER: F_FEATHER }, kit: null };
    return api;
  })();
  const cut = (text, shi, scene) => R943S.cut(text, shi, scene);   // 12-22：换场的旁白在新画面上念（见 quests.js 的 R943S）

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
      desc: '药园的赤阳萝卜接连几夜少了，李木急得团团转。', goals: ['', '傍晚陪李木在药园蹲守', ''],
      reward: { exp: 150, points: 20, xs: 15, items: [[['g_jy1', 'g_jy'], 1], [['q_sha'], 4]] } },
    { id: 'r943_crane', name: '星湖边的折纸鹤', giver: ['tj_life_court', '唐小桃'], target: ['tj_life_garden', '柳青青'], where: '天剑宗 · 外门弟子院 · 唐小桃',
      desc: '一只念情诗的纸鹤卡在芦苇里，唐小桃求你替周砚送去。', goals: ['', '把纸鹤送到柳青青手里（她在药圃）', '把柳青青的纸剑交给周砚（外门弟子院）'],
      reward: { exp: 150, points: 20, xs: 15, items: [[['g_mu'], 1]] } },
    { id: 'r943_sword', name: '听泉桥下的无名剑', giver: ['tj_houshan', '听泉桥'], target: ['tj_life_e1', '陆沉舟'], where: '天剑宗 · 后山听泉桥（夜里）',
      desc: '夜里的听泉潭无风起浪，水底有剑鸣。', goals: ['', '带着断剑去东院找陆沉舟', ''], hidden: true,
      reward: { exp: 220, points: 40, xs: 30, items: [[['r943_pearl'], 1], [['r943_fu'], 1], [['q_jing'], 2]] } },
  ];
  // 任务栏 / 江湖传闻横幅按 [id, n] 读奖励；这里的物品写成 [[候选 id…], n]，给它们一份解析好的
  const disp = r => Object.defineProperty(Object.assign({}, r), 'items', { enumerable: true, get() { return r.items.map(([ids, n]) => [gem(...ids) || ids[0], n]); } });
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', target: q.target || q.giver, n: 1, cond: open, accept: [], done: [], reward: disp(q.reward), r943: true, hidden: !!q.hidden };
    Object.defineProperty(d, 'goal', { enumerable: true, get() { return q.goals[step(q.id)] || q.goals[1]; } });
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
      await lines([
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
        ['李木', '叶师兄，您帮我瞅瞅这地？是不是闹了什么成了精的田鼠？'],
      ]);
      const k = await pick('勘察失窃的萝卜田', ['俯身看看被挖空的土坑', '沿着篱笆闻闻气味、找找脚印', '问星旋有没有感应到妖气']);
      if (k === 0) await lines([['叶孤星', '李木，你看这土坑。萝卜拔走以后，泥巴被人重新填平了，还用手掌拍实了，生怕伤着旁边的苗。哪家耗子精这么讲公德？'], ['李木', '诶？我光顾着心疼萝卜了，真没注意！'], [X, '哟，眼神挺尖啊。这手法，肯定是个大活人干的。']]);
      if (k === 1) await lines([['叶孤星', '这贼挺讲究，走之前还把脚印扫了。不过篱笆桩上蹭了点味儿……灵米锅巴混着八角桂皮。'], ['温念', '那不是……膳堂里炖大锅菜的味道吗？'], [X, '哈哈哈！偷菜还自带调料味儿，这贼也太不专业了！']]);
      if (k === 2) await lines([[X, '本神仙早扫过一圈了。妖气？屁都没有！倒是有股极淡的、受了伤的小兽血气，混着油烟味儿。放心去抓。'], ['叶孤星', '放心吧李木，不是妖兽。而且这人手脚挺规矩，没糟蹋你的地。']]);
      await lines([['李木', '可不管谁拔的，少一根我就少一份差事啊！叶师兄，您傍晚能不能陪我蹲一回？']]);
      if (!(await accept('r943_crop'))) return true;
      await lines([['叶孤星', '我过两天就下山了，闲着也是闲着，今晚帮你守一回。'], ['温念', '晚上山风凉，两位师兄蹲守时记得多添件衣裳。']]);
      return true;
    }
    if (s === 1) {
      await cut('黄昏。药园外的灌木丛后，叶孤星叼着一根狗尾巴草，李木攥着锄头大气不敢出。', '酉', { map: 'tj_life_garden', at: [1722, 612, 'left'], cast: { 李木: [1790, 600, 'left'] }, cam: [1480, 760] });
      await lines([
        ['李木', '叶、叶师兄，天都快黑透了，不会不来了吧？'],
        [X, '你堂堂少宗主，刚在演武场威风了一把，转头蹲泥巴地里抓偷萝卜的，传出去本神仙的脸往哪搁？'],
        ['叶孤星', '（心里）少废话，你昨天偷吃我桌上的灵果怎么不嫌丢人？——嘘，来了。'],
        async () => { R943S.make('许大勺', 900, 915, 'right'); await R943S.walk('许大勺', 1396, 900, { spd: 95, face: 'up' }); },
        ['', '小径上，一个系着发白围裙的大块头猫着腰摸了过来，努力把自己缩成一团，像头想藏进草丛的大黑熊。'],
        ['李木', '那、那不是膳堂的许大勺许师兄吗？！他管着外门百十号人的大锅，怎么跑我这儿拔萝卜？！'],
        ['', '许大勺只挑了两根长得最歪的萝卜，把土填平拍实，又从围裙兜里掏出一个小布包，塞进篱笆脚下的扁石头底下。'],
        [() => R943S.turn('许大勺', 'down')],
        ['许大勺', '对不住了李木师弟……这两根歪的，长老明日挑菜看不上。俺把这月攒的两块灵石压石头底下了，等那小家伙好了，俺再来赔罪……'],
        [X, '哟呵，偷菜还留钱？这大块头倒是个实心眼。小子，别急着一剑劈过去，这里头有意思了。'],
      ]);
      const k = await pick('如何现身拦住许大勺', ['亮出星痕剑吓唬他一下', '咳嗽一声，指指石头底下的灵石', '按住李木，悄悄跟上去看看']);
      const near = [() => Promise.all([R943S.walk(V, 1480, 908, { spd: 190, face: 'left' }), R943S.walk('李木', 1552, 922, { spd: 190, face: 'left' })]).then(() => R943S.turn('许大勺', 'right'))];
      if (k === 0) await lines([near, ['叶孤星', '许师兄，天都黑了，还不回膳堂刷锅，跑这儿拔萝卜干嘛呢？'], ['许大勺', '叶、叶少宗主！俺……俺不是偷！俺给钱了！你们要罚就罚俺，别、别去后山找……'], ['叶孤星', '我还没问呢，你倒自己把「后山」抖出来了。走吧，带我们去瞧瞧。']]);
      if (k === 1) await lines([near, ['叶孤星', '许师兄，两块下品灵石买两根歪萝卜，你这买卖做得可太亏了。'], ['许大勺', '俺知道这事办得不地道……俺不是贪嘴！你们要是信得过俺，跟俺来一趟成不？这事儿在人前实在没法说……'], ['李木', '许师兄你都把灵石放那儿了，我还能真拿锄头敲你啊？行吧，去看看！']]);
      if (k === 2) await lines([() => R943S.walk('许大勺', 900, 915, { spd: 95 }), ['叶孤星', '先别惊动他。连歪萝卜都挑着拔，还留了灵石，八成有难言之隐。咱们跟上去看看，省得冤枉好人。'], ['李木', '叶师兄想得周到！']]);
      await cut('后山，废弃柴房背风的石窝里垫着干草和一件旧棉袄，小泥炉上温着一罐萝卜米糊。棉袄里缩着一只巴掌大的小狐狸，通体雪白，只有尾巴尖一抹橘红，后腿缠着歪歪扭扭的布条。', null, { map: 'tj_houshan', at: [2092, 700, 'right'], cast: { 许大勺: [2166, 668, 'down'], 李木: [2246, 704, 'left'] }, cam: [2160, 690], prep() { R943S.prop(R943S.F.WOOD, 2262, 640, 86); R943S.prop(R943S.F.POT, 2112, 640, 52); } });
      await lines([
        ['许大勺', '乖啊，不烫了，慢点吃……'],
        ['李木', '这……这是赤尾灵狐的幼崽？！许师兄，你从哪儿捡的？'],
        ['许大勺', '五天前俺上后山拾柴火，在崖底荆棘丛里捡着的。后腿让滚石砸断了，冻得直打摆子。俺寻思着都是条命，就抱回来了。'],
        ['叶孤星', '赤尾灵狐天生火属，受了伤最怕寒，所以你才盯上了药园的赤阳萝卜？'],
        ['许大勺', '嗯。米汤它吐，肉沫它咽不下，唯独赤阳萝卜熬烂了它才肯吃两口。膳堂的萝卜都记在采买账上，而且膳堂明文不准养带毛的活物，俺不敢叫人知道……'],
        ['李木', '许师兄你傻不傻啊！药园每天挑剩的歪萝卜一大筐，本来就拿去沤肥的，我还能收你灵石不成？！'],
        ['许大勺', '俺怕连累你。私藏山野灵兽要是查下来，俺挨顿板子没啥，不能害你丢了药园的差事。'],
        [X, '切，你们天剑宗的弟子，嘴上一个比一个笨，心眼倒一个比一个实诚。小子，帮这大块头想个法子呗。'],
        ['叶孤星', '这是活血接骨的药，给它抹上，不出三天就能蹦跶。至于这小家伙的去处……'],
      ]);
      const c = await pick('如何安置受伤的小灵狐', ['让李木报备，留在药园当护园灵兽', '留在药园，也让温念常来照看、暖暖寒脉', '「干脆挂我名下养着」']);
      if (c === 0) await lines([['叶孤星', '膳堂不让养活物，药园可没这条规矩！药园最烦钻地的灵田鼠和噬叶虫，赤尾灵狐天生爱抓虫子。李木，你明日报备一声，说新收了只护园灵兽。'], ['李木', '对呀！有只灵狐帮我守园子，我夜里都能睡踏实觉了！'], ['许大勺', '叶师兄、李木师弟……俺嘴笨，明儿起你们来膳堂打饭，俺给你们多盛两勺肉！']]);
      if (c === 1) await lines([['叶孤星', '药园正好缺个捉虫的小帮手。而且——李木，你忘了温念师妹？她是天生寒脉，赤尾灵狐身上自带温火，一人一狐互相取暖，说不定对她经脉也有好处。'], ['李木', '哎呀！叶师兄你这脑子怎么长的！'], ['许大勺', '那敢情好！俺以后熬萝卜糊，顺手也给温师妹多熬一碗红枣赤阳羹！'], [X, '哟，一箭双雕啊小子，看不出来你还挺细心。']]);
      if (c === 2) await lines([['叶孤星', '要不干脆挂我名下？就说这是少宗主养的看门神兽，谁敢说半个不字？'], ['许大勺', '使不得使不得！叶师兄过两天不是要下山历练吗？'], ['李木', '这小狐狸放我药园就行，我明日报个「捉虫灵兽」的名头，再拉温师妹一起照看，稳妥得很！'], ['叶孤星', '行吧，这「少宗主特权」今天就先省下来了。']]);
      await cut('次日清晨，药园篱笆旁多了一个编得结结实实的竹窝。小灵狐蜷在温念膝头晒太阳，红尾巴尖一翘一翘。', '卯', { map: 'tj_life_garden', at: [1492, 936, 'left'], cast: { 温念: [1356, 906, 'down'], 李木: [1430, 900, 'left'], 许大勺: [1282, 910, 'right'] }, cam: [1400, 760] });
      await lines([
        ['温念', '叶师兄，它身上好暖和……抱着它坐了一刻钟，我指尖竟然一点也不凉了。'],
        ['李木', '执事长老今早来看了一眼，不仅没罚我，还夸我懂变通呢！叶师兄，这是我和许师兄的一点心意，你下山路上用得着。'],
        ['叶孤星', '那我就厚着脸皮收下了。小家伙，好好替李木看园子，别偷吃好萝卜啊。'],
        [X, '切，一群老实人凑一块儿，倒还挺像那么回事。'],
      ]);
      await finish('r943_crop');
      return true;
    }
    return false;
  }

  // ---------------- ② 星湖边的折纸鹤 ----------------
  async function crane() {
    const s = step('r943_crane');
    if (s !== 0) return false;
    await lines([
      ['', '星湖芦苇丛里卡着一只淡青色的折纸鹤，翅膀一扑棱一扑棱地泛着微光，像是灵力灌太满、飞到一半卡壳了。'],
      [X, '小子，芦苇里卡着个什么玩意儿？灵力灌得歪七扭八的，跟刚学画符的小孩似的，过去戳它一下！'],
      ['叶孤星', '传讯纸鹤？谁折的，折痕硬得像拿剑背压出来的……'],
      ['纸鹤', '「柳、柳师妹启。今日风大，星湖水凉。你的眼睛……像刚淬过灵泉的精铁一样亮，比我擦了三遍的铁剑还要好看……」'],
      ['叶孤星', '……啥玩意儿？夸姑娘眼睛像铁剑？'],
      [X, '哈哈哈哈！「像刚淬过灵泉的精铁」！天剑宗的弟子果然脑子里全长了剑锈！'],
      ['唐小桃', '嘘嘘嘘！叶师兄！别再戳了！再戳这纸鹤灵力就散了，周砚师兄练了三晚上的传音符就白费啦！'],
      ['叶孤星', '唐小桃？我就说哪儿有八卦哪儿就有你。这是周砚折的？'],
      ['唐小桃', '可不是嘛！周砚那根大木头暗恋柳青青师姐大半年了，托我教他写情诗。我教他写「秋水为神玉为骨」，他嫌太轻浮，非说修仙之人要实在，自己熬了两个通宵，憋出这么一篇……'],
      ['纸鹤', '「……膳堂早上的肉包冷了不好吃，我每日卯时三刻练完剑，顺路可以帮你排两个。若是不喜肉馅，素菜的也行。周砚顿首。」'],
      ['叶孤星', '「周砚顿首」……他这是写情诗还是写宗门公文呢？'],
      ['唐小桃', '放飞的时候他灵力一哆嗦，给吹进芦苇丛了，他自己羞得脸跟熟虾似的，跑去练剑台假装练剑了！叶师兄，好师兄，帮帮忙吧！我昨天讲八卦被纪霜师姐抓了个现行，她现在看我跟看贼似的，我一往那边走准被拎回去背门规！'],
      [X, '外门大师姐？听着是个难缠的母老虎。小子，帮一把呗，就当替那根大木头积德了，顺路还能看场好戏！'],
    ]);
    const k = await pick('送纸鹤的委托', ['「行，帮人帮到底。」', '「跑腿可以，你先把昨天的八卦讲一半？」']);
    if (k === 1) await lines([['唐小桃', '哎呀，那哪是抢灵石，其实是为了抢一株给师妹过生辰的灵花，这话可不能让纪师姐听见！']]);
    if (!(await accept('r943_crane'))) return true;
    await lines([['唐小桃', '叶师兄你真是大好人！柳青青师姐这会儿在药圃那边，千万小心纪师姐巡查啊！']]);
    return true;
  }
  async function liu() {
    const s = step('r943_crane'); if (s !== 1) return false;
    await cut('半路上，迎面走来一名发髻束得一丝不苟的英气少女，腰佩戒尺与长剑——外门大师姐纪霜。袖子里的纸鹤偏偏又开始发烫。');
    await lines([
      ['纪霜', '叶孤星，站住。'],
      ['叶孤星', '纪师姐好。师姐今日巡查外门，真是辛苦了。'],
      ['纪霜', '少贫嘴。演武场上你出了大风头，就忘了外门白日不得私传玩物的规矩？你袖子里藏着什么，灵气乱窜的，拿出来给我看看。'],
      [X, '完了完了，被盯上了！小子，机灵点儿，别把那根大木头卖了啊！'],
    ]);
    const k = await pick('应对纪霜的盘查', ['说是练控灵的废纸鹤，顺口「举报」有人偷烤灵薯', '说灵力不稳想请教，顺口提张长老正找她', '直说这是某个老实同门的一点心意']);
    if (k === 0) await lines([['叶孤星', '纪师姐冤枉啊，我刚突破，灵力控不稳，折了只纸鹤练控灵呢。倒是刚才路过练剑台，听见赵鸿轩那帮人躲在假山后头偷烤灵薯，烟都快冒过墙头了。'], ['纪霜', '赵鸿轩？前日刚丢了脸，还敢在练剑台生火？！……你这控灵术确实糙得没眼看。待我收拾完他，再回来查你的功课！'], ['纪霜', '……走过去的时候脚步轻点，别吵着柳师妹。']]);
    if (k === 1) await lines([['叶孤星', '不瞒师姐，我这灵力太刚猛，折个纸鹤都会把灵纹撑裂。本想找师姐请教，不过刚才碰到张长老的侍童，说张长老在执事堂急着找师姐核对下山弟子的名册呢。'], ['纪霜', '名册我明明清晨就交了……莫非有人临时换了组队？算了，正事要紧。你修为刚涨，下山前这两日少在湖边晃悠。走了！']]);
    if (k === 2) await lines([
      ['叶孤星', '纪师姐，这只笨纸鹤既不是违禁法器，也不是歪门邪道，只是某个闷头练剑、连话都不敢多说一句的老实同门，鼓了半年勇气才折出来的一点心意……师姐当真要当场拆了它？'],
      ['纸鹤', '「……铁剑还要好看，肉包冷了不好吃……」'],
      [X, '完了！社死了！这纸鹤是卧底吧！'],
      ['纪霜', '……简直胡闹！把姑娘的眼睛比作精铁，还提什么肉包，这都是谁教出来的蠢话！韵脚全乱了，平仄也没对上！'],
      ['叶孤星', '那……师姐的意思是，这纸鹤得没收？'],
      ['纪霜', '我今日风沙迷了眼，什么纸鹤也没看见！不过你替我带句话给练剑台那个挥剑像砍柴的傻小子——连句像样的话都不会写，不如亲手买两个热乎的肉包送过去！'],
      [X, '好家伙，这位大师姐嘴上像吞了把剑，心里头倒软和得很嘛！'],
    ]);
    await lines([
      ['柳青青', '叶师兄？难得见你来这边，是来找人，还是散心？'],
      ['叶孤星', '受人之托，送只「迷路」的纸鹤。先打个预防针，里头的话……实在得有点惊人。'],
      ['柳青青', '这折法……顺着剑脊压折痕，外门里除了周砚师兄，再没第二个人能把纸折得像铁片一样硬了。'],
      ['叶孤星', '合着你早就知道是他？'],
      ['', '柳青青点了点纸鹤的翅膀，周砚那板正又紧张的声音，从「精铁一样亮的眼睛」一直念到「周砚顿首」。她没有笑。'],
      ['柳青青', '其实我早猜到了。上个月连下五天雨，我在藏书阁待到傍晚，门槛边总多出一把干爽的油纸伞，伞柄缠着防滑的粗麻绳。前些天我着凉咳嗽，案头多了两包冰糖梨膏，纸包角折得跟这只纸鹤一模一样。'],
      ['叶孤星', '看不出来啊，周师兄嘴上笨得像块木头，背地里倒挺细心。'],
      ['柳青青', '他总以为自己藏得很好，路上撞见，跑得比受惊的灵鹿还快。'],
    ]);
    const c = await pick('替周砚说句话', ['「人笨了点，可这份实诚劲儿难找。」', '「纪师姐说，让他别写诗了，直接送热包子。」']);
    if (c === 0) await lines([['柳青青', '嗯，我明白。华丽的词句谁都会抄，可每天卯时三刻记着别人爱吃什么馅儿，这份心意比什么诗句都难得。']]);
    if (c === 1) await lines([['柳青青', '纪师姐竟然也看见了？她平日里板着脸，其实最护着外门的师弟师妹们了。']]);
    await lines([['', '柳青青在竹笺上写了两行小字，折成一柄小小的纸剑。'], ['柳青青', '叶师兄，麻烦你帮我交给周师兄吧。不用告诉唐小桃，省得她明天传得满山都是。'], ['叶孤星', '放心，我嘴巴严实着呢。']]);
    step('r943_crane', 2); toast('支线 · 星湖边的折纸鹤 —— ' + QS.r943_crane.goal, 2600);
    return true;
  }
  async function zhou() {
    if (step('r943_crane') !== 2) return false;
    await lines([
      ['周砚', '叶、叶师兄……唐小桃说你帮我送过去了……柳师妹她是不是觉得我太唐突，生气了？我就知道不该写那什么精铁……'],
      ['叶孤星', '自己打开看吧。对了，纪师姐让我捎句话——下次别折纸鹤了，要送自己亲手送。'],
      ['', '纸剑上两行清秀小字：「素菜馅的挺好。明日卯时三刻，翠竹亭外，周师兄不必再绕路了。」'],
      ['周砚', '……多谢叶师兄！多谢叶师兄！'],
      [X, '啧啧，瞧这傻小子乐的。喂，你说咱们以后走南闯北，会不会也碰上这么实诚的缘分？'],
      ['叶孤星', '谁知道呢。先管好眼前，别在黑风谷丢人就行。'],
    ]);
    await finish('r943_crane');
    return true;
  }

  // ---------------- ③ 听泉桥下的无名剑（隐藏） ----------------
  let busy = false;
  async function bridge() {
    if (busy || step('r943_sword') !== 0) return;
    busy = true;
    try {
      await lines([
        ['', '今夜全无半点山风，听泉潭面却泛起一圈圈急促的涟漪，水底深处传来「嗡——嗡——」的沉闷剑鸣。两名提灯的巡夜弟子脸色发白，从桥上退下来。'],
        ['巡夜弟子', '叶、叶师兄！别往桥上走了！莫不是万妖塔里逃出了什么妖物鬼物？'],
        ['巡夜弟子', '方才一点风都没有，水面自己冒泡，水底下还响剑声……'],
        ['叶孤星', '万妖塔有宗门大阵镇着，真有东西逃出来，长老们早到了。你们先去别处巡吧，我留这儿瞧瞧。'],
        [X, '这帮小家伙胆子也太小了。不过小子，底下确实有东西——一股极老、极沉的灵兽气息，憋屈得很，旁边还压着一股残破的古阵法波动，正跟潭底的水脉扯着劲儿。'],
        ['叶孤星', '残阵？听泉潭连着后山的地下灵泉，阵法坏了水脉，外门几处灵田都要受影响。深不深？'],
        [X, '约莫四五丈，对你现在的体魄不算啥。底下那老家伙没什么攻击性，就是灵力快被那截破铁疙瘩吸干了。'],
      ]);
      const k = await pick('如何探查潭底', ['运转破军剑意护体，跃入潭中', '以剑气分水，把水底那截东西挑上来']);
      if (k === 0) await lines([['叶孤星', '正好闷得慌，下去凉快凉快。破军剑意，凝！'], ['', '星辉化作护体水幕，叶孤星纵身入水，潜至潭底青石处——']]);
      else await lines([['叶孤星', '大半夜湿了衣裳可麻烦。星旋，帮我盯着阵眼的位置——分水！'], [X, '嚯，还学会偷懒了？往左偏三寸，别劈着底下那老乌龟的脑袋！'], ['', '一道星辰剑气贴着水面斩落，潭水被劈开半人宽的水隙，直透潭底。']]);
      await lines([
        ['', '水底青石缝里，一只磨盘大小、背甲长满青苔的老灵龟，正被一截生锈的断剑死死压着。断剑一离水，剑身哀鸣一声，表面的灰色光纹寸寸碎裂，潭面立刻恢复了镜子般的平静。'],
        [X, '这老家伙至少三四百岁了。它说——三十多年前，夜里天上掉下这么一截断剑，插在它睡觉的石缝边，剑上刻着一座「锁灵残阵」，遇水自启，锁死了它背上的水灵气，困了它整整三十多年。'],
        [X, '它还说，之前也弄出过动静，上面路过的小弟子全喊有妖物，跑得比兔子还快，只有你这小子真下来捞了它。'],
        ['', '老灵龟从舌底吐出一颗温润的淡青色灵珠，推到叶孤星脚边，仰头朝月亮舒展了一下四肢，慢悠悠潜回了深潭。'],
        ['叶孤星', '谢礼我收下了。以后好好晒月亮吧，老前辈。'],
        [X, '先别顾着看珠子，把那截断剑举起来，对着月亮照照剑脊上的纹路。'],
        ['叶孤星', '这纹路……不像咱们天剑宗的灵纹，倒像是把星图和山水折在一起的古阵？'],
        [X, '错不了，手法绝不是寻常散修画得出的。三十年前掉进天剑宗后山，里头八成藏着一段旧事。先用布包起来，明儿白天好好看看。'],
      ]);
      items(); addItem('r943_sword', 1);
      sq('r943_sword').s = 1; step('r943_sword', 1);
      toast('发现隐藏支线：听泉桥下的无名剑 —— ' + QS.r943_sword.goal, 3000);
    } finally { busy = false; }
  }
  async function lu() {
    if (step('r943_sword') !== 1) return false;
    await lines([
      ['', '东院最里头那间小院，门环落了薄灰，门槛边整整齐齐放着一个干净的空碗。叶孤星刚走近三步，怀里布包中的断剑忽然剧烈震颤，发出一声跨越了数十年的金铁共鸣。'],
      ['', '院里传来撞翻木凳的闷响。那扇半年没开过的旧木门，「吱呀」一声从里面拉开了。'],
      ['陆沉舟', '……你怀里拿的，是什么？'],
      ['叶孤星', '昨夜从听泉潭底捞上来的一截断剑。陆师兄……你认得这阵纹？'],
      ['陆沉舟', '九转锁灵纹……剑脊第三转处，少了一笔回锋。这是我陆家嫡脉才有的暗记。'],
      ['叶孤星', '这剑在潭底压了一只老灵龟三十多年，昨晚我才把它捞起来。陆师兄，这是你家长辈的遗物？'],
      ['陆沉舟', '……是我祖父当年游历时失落的阵剑，「听澜」。那时陆家还没出事。后来灭门那夜，歹人抢走了陆家半部阵图，族里的遗物都没剩下几件。我以为，世上再也见不到这枚印记了。'],
      [X, '三十年前掉在天剑宗后山……这小子的祖父当年怕是和什么人有过交集。他这会儿心里乱着呢，别说虚头巴脑的安慰话，怎么处理这把剑，你拿主意。'],
    ]);
    const k = await pick('如何面对陆沉舟', ['「物归原主。」', '「我下山以后，替你留心这阵纹。」', '「剑还你，算你欠我一顿茶。」']);
    if (k === 0) await lines([['叶孤星', '本来就是从水底顺手捞的，我一个练剑的也看不懂阵法。陆师兄，物归原主。'], ['陆沉舟', '……外门里，旁人避我都来不及。你不问我陆家得罪了什么仇家，不怕沾上麻烦？'], ['叶孤星', '我顶了十八年「天煞孤星」的名头，还怕沾麻烦？倒是麻烦该怕我才对。'], ['陆沉舟', '……多谢。这份情，陆沉舟记下了。']]);
    if (k === 1) await lines([['叶孤星', '剑你收好。我过两天就要下山历练，以后还会走更远。这九转锁灵纹我记住了，若在外头撞见相似的阵法，或者打听到陆家的消息，回来告诉你。'], ['陆沉舟', '你我素昧平生……为何帮我？'], ['叶孤星', '都是外门同门，哪来那么多为何？再说，西院的温师妹天天给你送粥，也不想看你一辈子把自己锁屋里吧。'], ['陆沉舟', '……大恩不言谢。你等我半刻。']]);
    if (k === 2) await lines([['叶孤星', '行了陆师兄，再不开门，你这门槛上的青苔都快比药园的草高了。剑还你，不过我也不是白捞的——等我历练回来，你得泡壶好茶请我，顺便教我认认这上面画的是啥天书。'], ['陆沉舟', '……屋里只有陈茶，你不嫌弃，随时来。'], ['叶孤星', '不嫌弃，我这人不挑。']]);
    await lines([
      ['陆沉舟', '我如今修为低微，没什么拿得出手的。这枚小破禁符是照着陆家残阵画的，只够破一次凝丹境以下的小阵，或在紧要关头搅乱敌人的阵眼。你下山带上。'],
      ['叶孤星', '陆师兄这手阵法造诣，可一点也不低微。那我就不客气了。'],
      [X, '啧，原以为你下山前就顾着显摆剑意，没想到还顺手帮了一只老乌龟、一个闷葫芦。不过那阵纹，我总觉得在哪儿见过类似的影子……以后可别忘了回来找这姓陆的小子聊聊。'],
    ]);
    try { if (S.hero.bag.r943_sword) { S.hero.bag.r943_sword--; if (S.hero.bag.r943_sword <= 0) delete S.hero.bag.r943_sword; } } catch (e) {}
    await finish('r943_sword');
    return true;
  }

  // 和 r943/npc.js 的人对话时先问这里
  window.R943Q = {
    QS, step, sq,
    async talk(name) {
      if (!open()) return false;
      if (name === '李木') return await crop();
      if (name === '唐小桃') return await crane();
      if (name === '柳青青') return await liu();
      if (name === '周砚') return await zhou();
      if (name === '陆沉舟') return await lu();
      return false;
    },
    mark(name) {   // 头顶感叹号
      if (!open()) return false;
      if (name === '李木') return step('r943_crop') < 3;
      if (name === '唐小桃') return step('r943_crane') === 0;
      if (name === '柳青青') return step('r943_crane') === 1;
      if (name === '周砚') return step('r943_crane') === 2;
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
      try { if (world.mapName === 'tj_houshan' && step('r943_sword') === 0 && open() && night() && typeof addTrigger === 'function') addTrigger(1250, 960, 90, () => bridge(), true, false); /* 12-22：原来写在 (950,750)，那是潭水里，走不到 */ } catch (e) { console.warn('r943q', e); }
      try { if (world.mapName === 'tj_life_garden' && step('r943_crop') === 0 && open()) { const a = R943S.make('温念', 1418, 1206, 'left'); a.npc.talk = () => R943Q.talk('李木'); } } catch (e) { console.warn('r943q', e); }
      return r;
    };
  }
  items(); setTimeout(items, 1500);
})();
