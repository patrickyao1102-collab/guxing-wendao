// ================= R322 · 支线关键场面动画（Codex R313 第二批：整屏回忆 / 失败结局 / 特写 / 叠在地图上的光效）（只进测试版）=================
// 作者 11-16：「支线任务的重要场景都要做动画帧」。说到对应那句话之前，先播这一段（点一下可跳过），播完再出这句话。
//   full  —— 整屏回忆（黑底铺满）
//   over  —— 叠在当前画面上（如护城灵枢十灯齐明）
//   close —— 画面压暗，中间出一张特写（断指、灯槽黑粉、灯油里的水）
(function () {
  if (typeof say !== 'function') return;
  const C = { r313_01: [10, 3, 'full'], r313_03: [8, 3, 'full'], r313_13: [10, 3, 'full'], r313_07: [8, 3, 'full'],
    r313_12: [10, 6, 'over'], r313_11: [6, 5, 'close'], r313_14: [6, 5, 'close'], r313_05c: [1, 1, 'close'] };
  const HOLD = 900;
  const cache = {}; const img = (k, i) => { const id = (k === 'r313_14' ? 'r313_14b' : k) + '_' + String(i).padStart(3, '0'); if (!cache[id]) { const im = new Image(); im.src = 'r322/' + id + '.webp'; cache[id] = im; } return cache[id]; };
  const pre = k => { for (let i = 0; i < C[k][0]; i++) img(k, i); };
  const ON = [
    // 作者 11-16：回忆要在地图上用人物小人演，不要整屏插画——这一段先撤掉
    // [/^是老夫订的。钥匙是老夫借的。剑，是老夫初七夜里亲手换的。/, 'r313_01', '回忆 · 初七夜里'],
    // 作者 11-16：回忆要在地图上用人物小人演，不要整屏插画——这一段先撤掉
    // [/^散场的时候，有位贵客派来的管事上了二楼雅间/, 'r313_03', ''],
    // 作者 11-16：回忆要在地图上用人物小人演，不要整屏插画——这一段先撤掉
    // [/^凶手没进过那间屋子。门闩上的血指印在里面/, 'r313_13', '回忆 · 后巷'],
    // 作者 11-16：回忆要在地图上用人物小人演，不要整屏插画——这一段先撤掉
    // [/^今天是我爹的忌日。那三坛酒，是他这辈子最得意的手艺/, 'r313_07', '回忆 · 昨夜的地窖'],
    [/^闻讯赶来的城卫统领朝老人深深一揖/, 'r313_12', ''],
    [/^灯座灵槽的缝里，沾着一层极细的黑色粉末/, 'r313_11', ''],
    [/^灯座底下的油壶，壶嘴上挂着一圈水渍/, 'r313_14', ''],
    [/^河边石滩。那人被逼到水边，索性一把扯下手套/, 'r313_05c', ''],
  ];
  const dur = k => C[k][0] / C[k][1] * 1000 + (C[k][0] === 1 ? 1700 : HOLD);
  const hub = () => { try { return world.mapName === 'xt_city' && world.map.T.objs.find(o => o.id === 'xt_spirit_hub_r18') || null; } catch (e) { return null; } };
  let cur = null; const SEEN = new Set();   // 特写同一张只在一次游戏里播一回（三盏灯不用看三遍）
  const layer = { draw() { if (!cur) return; const k = cur.k, [n, fps, mode] = C[k], t = performance.now() - cur.t0, total = dur(k);
    const i = Math.min(n - 1, Math.floor(t / 1000 * fps)), a = Math.min(1, t / 300, Math.max(0, (total + 300 - t) / 300)), im = img(k, i), ok = im.complete && im.naturalWidth;
    ctx.save();
    if (mode === 'full') { ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
      if (ok) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); } }
    else if (mode === 'over' && k === 'r313_12' && hub()) { const o = hub(), z = VZ(), c = world.cam || { x: 0, y: 0 }, q = .8; ctx.globalAlpha = a; if (ok) ctx.drawImage(im, (o.x + o.w / 2 - c.x) * z - 640 * q, (o.y + o.h * .87 - c.y) * z - 605 * q, 1280 * q, 720 * q); }   // 12-25：灯火围着护城灵枢亮、光罩罩在灵枢上（原来画在屏幕正中，罩的是主角）
    else if (mode === 'over') { ctx.globalAlpha = a; if (ok) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); } }
    else { ctx.globalAlpha = a * .62; ctx.fillStyle = '#05070c'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
      if (ok) { const s = Math.min(1, (H * .62) / im.naturalHeight) * (im.naturalWidth <= 256 ? 1.6 : 1), w = im.naturalWidth * s, h = im.naturalHeight * s;
        if (k === 'r313_05c') { ctx.translate(W, 0); ctx.scale(-1, 1); }   // 12-25：这张画的是右手，案子里说的是左手 → 左右翻过来
        ctx.drawImage(im, (W - w) / 2, H * .42 - h / 2, w, h); if (k === 'r313_05c') { ctx.scale(-1, 1); ctx.translate(-W, 0); } } }
    ctx.globalAlpha = 1;
    if (cur.title) { ctx.font = `600 26px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,240,210,.85)'; ctx.fillText(cur.title, 36, 52); }
    ctx.font = `20px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,240,210,.55)'; ctx.fillText('点一下跳过', W - 30, H - 26); ctx.restore(); } };
  if (typeof consumeTap === 'function') consumeTap = (o => function () { const t = o.apply(this, arguments); if (t && cur) cur.tap = 1; return t; })(consumeTap);   // 12-25：锁住的时候主循环先把点击吃了，「点一下跳过」点了没反应 → 谁拿到都算
  const play = (k, title) => new Promise(res => { pre(k); cur = { k, title, t0: performance.now() };
    try { playSnd('sfx_star', .4); } catch (e) {}
    const total = dur(k) + 300; let done = false;
    const end = () => { if (done) return; done = true; cur = null; res(); };
    const skip = () => { if (performance.now() - (cur ? cur.t0 : 0) > 400) end(); };
    setTimeout(end, total); const poll = () => { if (done) return; try { if (typeof consumeTap === 'function') consumeTap(); if (cur && cur.tap) { cur.tap = 0; skip(); } } catch (e) {} requestAnimationFrame(poll); }; requestAnimationFrame(poll); });
  // 画在最上层（小地图、血条、行囊按钮之上）：挂在对话框绘制之前
  if (typeof drawDialog === 'function') drawDialog = (o => function () { try { layer.draw(); } catch (e) {} return o.apply(this, arguments); })(drawDialog);
  if (typeof drawMapHud === 'function') drawMapHud = (o => function () { if (cur) return; return o.apply(this, arguments); })(drawMapHud);
  say = (orig => async function (who, text) { const T0 = window.R374 && R374.both ? R374.both(text) : [String(text || '')], is = re => T0.some(t => re.test(t));
    for (const [re, k, title] of ON) if (is(re)) { if (C[k][2] === 'close' && SEEN.has(k)) break; SEEN.add(k); try { const hb = k === 'r313_12' && hub(); if (hb && window.R221 && R221.look) R221.look(hb.x + hb.w / 2, hb.y + hb.h * .8, 1); await (window.R221 && R221.quiet ? R221.quiet(() => play(k, title)) : play(k, title)); } catch (e) {} break; }   // 特写的时候任务栏、九州见闻、人名都收起来
    return orig.apply(this, arguments); })(say);
  // ---------- 地图上直接演：人物动作帧叠在这个人原来站的位置（作者 11-16：「在地图上就直接演绎」）----------
  const A = { r313_02: [6, 5, 120, 232, 240, 240], r313_04: [4, 4, 120, 232, 240, 240], r313_06: [4, 4, 120, 232, 240, 240], r313_16: [4, 4, 120, 232, 240, 240],
    r313_09: [5, 4, 80, 232, 160, 240], r313_15: [6, 6, 80, 232, 160, 240], r313_15_knife: [6, 6, 80, 80, 160, 160], r313_17: [8, 6, 80, 232, 160, 240], r313_18_he: [4, 5, 80, 232, 160, 240], r313_18_lian: [4, 5, 80, 232, 160, 240] };
  const ACT_ON = [
    [/^（被两个捕快一左一右架着出了门）/, 'r313_02', '小伍'], [/^秦老被巡城司带走那天/, 'r313_04', '秦老'], [/^他把担子挑起来，一步一步往林府走/, 'r313_06', '货郎'],
    [/^苏晚把信看了很久/, 'r313_09', '苏晚'], [/^雷大勇的刀飞了出去/, 'r313_15', '雷大勇', 'r313_15_knife'], [/刘独眼突然浑身一抖，指着他叫了起来/, 'r313_16', '刘独眼'], [/^黑袍人翻过屋脊跑了/, 'r313_17', '黑袍人'],
  ];
  const acts = [];
  const actor = n => { try { return (world.actors || []).find(a => a.npc && a.npc.name === n && !a.hidden); } catch (e) { return null; } };
  // 12-25：秦老、小伍、货郎的小人 12-24 以后都重画过，那几格动作还是旧样子，一演就像换了个人 → 不放旧图，让地图上这个人自己走：
  //   秦老、小伍：两个城卫从门口进来，一前一后把他带出去；货郎：挑着担子往林府那边走，走出画面为止。
  const px = cr => [(cr[0] + .5) * 64, (cr[1] + .8) * 64], big = () => { try { return AZ(); } catch (e) { return 1; } };
  const goes = async (a, x, y, spd, ok, gap) => { let pts = [[x, y]]; try { const T = world.map.T, [c0, r0] = cellOf(a.x, a.y), [c1, r1] = cellOf(x, y), q = findPath(T, c0, r0, c1, r1); if (q && q.length > 1) pts = smoothPath(T, a.x, a.y, q.slice(1)); } catch (e) {}
    if (gap) { let left = gap; while (pts.length) { const [qx, qy] = pts[pts.length - 1], [px0, py0] = pts.length > 1 ? pts[pts.length - 2] : [a.x, a.y], l = Math.hypot(qx - px0, qy - py0); if (l > left) { pts[pts.length - 1] = [qx + (px0 - qx) * left / l, qy + (py0 - qy) * left / l]; break; } left -= l; pts.pop(); } }
    for (const [qx, qy] of pts) { if (!ok()) return false; await moveActor(a, qx, qy, spd); } return ok(); };
  const gone = async a => { for (let i = 9; i >= 0; i--) { a.alpha = i / 10; await new Promise(r => setTimeout(r, 25)); } world.actors = world.actors.filter(q => q !== a); };
  const own = a => { try { R840Walk.ready(a); } catch (e) {} a.talking = false; a.home = null; a.tx = null; a.wander = false; a.npc = Object.assign({}, a.npc, { name: '', noLabel: true, wander: false, talk: async () => {}, cx: a.npc.name === '秦老' ? 'qinlao' : a.npc.cx }); };   // 名字拿掉：头顶的任务牌、名字都认名字，人走了牌子不能还顶着（拿掉以前先让走路那层认一下人，不然它不肯挪）
  const squad = () => { const d = px(world.map.def.start), z = big(), ix = window.R328 ? R328.index() : new Map(), g = ['玄天城城卫', '查案的城卫'].map(n => ix.get(n)).find(Boolean); const mk = dy => { const b = addActor(g.key, d[0] + dy * 26 * z, d[1], g.name, g.color || '#c9a86a'); b.npc = Object.assign({}, g, { talk: async () => {}, cond: null, wander: false, hidden: false, mark: null, _walkin: 1, noLabel: true }); b.h = g.h || 108; b.face = 'up'; return b; };
    return g ? [mk(-1), mk(1)] : []; };
  const taken = async a => { const T = world.map.T, on = () => !!world.map && world.map.T === T, ok = () => on() && world.actors.includes(a), d = px(world.map.def.start), z = big(), sp = 235 * z;
    own(a); const G = squad(); await Promise.all(G.map((b, i) => goes(b, a.x, a.y, sp * 1.25, on, (i ? 92 : 46) * z)));
    if (!on()) return; await new Promise(r => setTimeout(r, 260));
    // 出去：后面那个先掉头带路，他跟在中间，另一个压在后头
    const out = (b, wait) => new Promise(r => setTimeout(r, wait)).then(() => goes(b, d[0], d[1], sp, b === a ? ok : on)).then(v => v && gone(b)); await Promise.all([...(G[1] ? [out(G[1], 0)] : []), out(a, 230), ...(G[0] ? [out(G[0], 520)] : [])]); };
  window.R322_TAKEN = a => { taken(a).catch(e => console.warn('R322', e)); };
  // 雷大勇：两个城卫冲进来一左一右把他夹住，一直到这场说完；说完三个人一起下场（下回进门他本来就不在了）
  const pin = async (a, back) => { const T = world.map.T, on = () => !!world.map && world.map.T === T, z = big(); let G = [];
    const talking = () => { try { return !!(battle || dialog || choice || sysPanel || world.locked); } catch (e) { return false; } };
    try { await new Promise(r => setTimeout(r, 700)); if (on()) { G = squad(); await Promise.all(G.map((b, i) => goes(b, a.x + (i ? 44 : -44) * z, a.y + 4, 330 * z, on, 0))); G.forEach((b, i) => { if (!on()) return; b.x = a.x + (i ? 44 : -44) * z; b.y = a.y + 4; b.face = i ? 'left' : 'right'; b.dir = i ? -1 : 1; }); } } catch (e) {}
    let n = 0; const iv = setInterval(() => { if (on() && talking()) { n = 0; return; } if (on() && ++n < 4) return; clearInterval(iv); back(); if (on()) [a, ...G].forEach(q => gone(q)); }, 250); };
  // 黑袍人从花婆家屋顶上跑过去、翻过屋脊；刘独眼由两个护卫押在堂上，手指着右边的温既白（原来这两段都画在主角身上）
  const STAGE = {
    r313_17: () => { if (world.mapName !== 'xt_city') return null; const z = big(); return { x: 2900, y: 2842, top: 1, shade: false, at: ms => { const u = Math.min(1, ms / 1170); return { x: 2900 + 150 * u, y: 2842 - 74 * u - Math.sin(Math.min(1, u * 1.15) * Math.PI) * 26 * z }; } }; },
    r313_16: () => world.mapName !== 'ml_yamen' ? null : { x: 492, y: 588, flip: true, stay: 1, as: '刘独眼', look: [500, 588, 2] } };
  const walks = { 秦老: taken, 小伍: taken, 货郎: async a => { const T = world.map.T, x0 = world.player.x, ok = () => !!world.map && world.map.T === T && world.actors.includes(a) && Math.abs(a.x - x0) < W / VZ() / 2 + 150; own(a);
    const L = (world.actors || []).find(q => q.npc && q.npc.name === '林府管事') || { x: 1416, y: 905 }; await goes(a, L.x, L.y + 70, 135 * big(), ok); if (world.map.T === T) world.actors = world.actors.filter(q => q !== a); } };
  const act = (k, name, extra) => { try { const a = actor(name), p = a || world.player; if (!p) return; if (walks[name] && a) { walks[name](a).catch(e => console.warn('R322', name, e)); return; } const [n, fps] = A[k]; for (let i = 0; i < n; i++) img(k, i);
      const o = { k, x: p.x, y: p.y, t0: performance.now(), a, flip: !!(a && a.npc && a.npc.flip), sc: man() }; if (a) { o.alpha0 = a.alpha == null ? 1 : a.alpha; a.alpha = 0; }
      const st = !a && STAGE[k] && STAGE[k](); let ghost = null; if (st) { Object.assign(o, st); o.T = world.map.T; if (st.look && window.R221 && R221.look) R221.look(...st.look); if (st.as && window.R221 && R221.person) { ghost = R221.person(st.as, o.x, o.y, 'down'); ghost.alpha = 0; } }   // ghost：场上记一个他，下一句他开口就不会再叫一个他从门口走进来
      acts.push(o); if (!o.top) lay(o);
      // 12-25：刀要钉在柱子上——云来客栈新大堂里，钉在他身后中间那根柱子（原来钉在他身边的半空）；镜头往下带，人和柱子都在对话框上面
      if (extra) { for (let i = 0; i < A[extra][0]; i++) img(extra, i); const hall = world.mapName === 'xt_inn_hall'; acts.push(Object.assign({ k: extra, t0: performance.now() + 300, T: world.map && world.map.T }, hall ? { x: 800, y: 462, flip: true, clip: [772, 372, 220, 180] } : { x: p.x + 110, y: p.y - 60 })); if (hall && window.R221 && R221.look) R221.look(p.x, p.y, 2); }
      const back = () => { const i = acts.indexOf(o); if (i >= 0) acts.splice(i, 1); try { const j = o.T.objs.indexOf(o.q); if (j >= 0) o.T.objs.splice(j, 1); } catch (e) {} if (a) a.alpha = o.alpha0; if (ghost && window.R221) R221.drop(ghost); };
      if (k === 'r313_15' && a) pin(a, back); else if (o.stay && window.R221 && R221.after) R221.after(world.map.T, back); else setTimeout(back, n / fps * 1000 + (o.top ? 60 : 1400)); } catch (e) {} };
  // 12-25：人跟地图上的人一样高（图里站直 224 格、按半大画是 112），按脚底线跟家具排前后
  const man = () => { try { return HGT.sc(112) || 1; } catch (e) { return 1; } };
  const one = (o, t) => { const [n, fps, ax, ay, w, h] = A[o.k], dt = t - o.t0, s = o.sc || 1; if (dt < 0) return; const im = img(o.k, Math.min(n - 1, Math.floor(dt / 1000 * fps))); if (!(im.complete && im.naturalWidth)) return;
    if (o.at) Object.assign(o, o.at(dt)); ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(...o.clip); ctx.clip(); } ctx.translate(o.x, o.y);
    if (!/knife/.test(o.k) && o.shade !== false) { const three = o.k === 'r313_16'; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, (three ? 46 : 20) * s, (three ? 9 : 6) * s, 0, 0, 7); ctx.fill(); }   // 脚下的影子
    if (o.flip) ctx.scale(-1, 1); ctx.drawImage(im, -ax * s, -ay * s, w * s, h * s); ctx.restore(); };
  const lay = o => { try { const T = world.map && world.map.T, [, , ax, ay, w, h] = A[o.k], s = o.sc; o.T = T; if (!T || !T.objs) return; o.q = { bk: true, id: 'r322_fx', uid: 'r322_fx', img: 'r322_fx', r322: o, x: o.x - ax * s, y: o.y - ay * s, w: w * s, h: h * s, sy: o.y, ax: o.x, ay: o.y, noBlock: true, noPre: true }; T.objs.push(o.q); } catch (e) {} };
  if (typeof drawBaked === 'function') drawBaked = (orig => function (q) { if (q && q.r322) return one(q.r322, performance.now()); return orig.apply(this, arguments); })(drawBaked);
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) { orig && orig.apply(this, arguments); const t = performance.now();
    for (const o of acts.slice()) { if (o.q) continue; if (o.T && world.map && world.map.T !== o.T) { acts.splice(acts.indexOf(o), 1); continue; }   // 钉在柱子上的刀：出了这间屋就收，原来会跟到别的地图去
      one(o, t); } })(tileAmbientHigh);
  say = (orig => function (who, text) { const T0 = window.R374 && R374.both ? R374.both(text) : [String(text || '')], is = re => T0.some(t => re.test(t)); for (const [re, k, name, extra] of ACT_ON) if (is(re)) { act(k, name, extra); break; } return orig.apply(this, arguments); })(say);
  window.R322_ACT = act;
  window.R322_PLAY = play; window.R322_BUSY = () => !!cur;
})();
