// ================= R193 · 潭边垂钓（独立窗口）=================
// 作者 11-11 定的设计：看水面猜鱼、靠耐心和钓具的概率游戏（数据和概率在 r193_data.js）。
// 流程：钓具匣选竿 / 线 / 饵 → 按住蓄力抛竿 → 等（征兆）→ 看漂 → 往上一划提竿 → 搏鱼（按住收、松手放、往鱼反方向拖）→ 出水。
// 美术是 Codex R193F（r193_art.js 画）；图没读好时先画占位。
(function () {
  if (window.GX_RELEASE) { window.R193_ON = 0; return; }
  if (typeof S === 'undefined' || typeof ctx === 'undefined' || !window.R193) return;
  if (window.R193_ON === undefined) window.R193_ON = 0;   // 作者 11-11 认可方案；11-28「那个潭咱就不钓鱼了」——垂钓整个停了，进后庭也不再载钓鱼的画
  const SX = (k, v) => { try { return window.R193_SFX ? R193_SFX.play(k, v) : null; } catch (e) { return null; } }, SL = (k, v) => { try { return window.R193_SFX ? R193_SFX.loop(k, v) : null; } catch (e) { return null; } };
  const D = window.R193, now = () => performance.now() / 1000, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const WY0 = 285, NEAR = 640, FAR = 335;   // 照 R193F 背景：水面从 y≈285 往下；抛近落在 640，抛满落在 335
  const LAYN = ['浅水', '潭心', '深水'];
  // ---------- 物品 ----------
  for (const b of D.BAITS) ITEM_DB[b.id] = Object.assign(ITEM_DB[b.id] || {}, { name: b.name, cat: '钓具', sell: 0, desc: b.k + '饵。' + (b.like.length ? '特别招' + b.like.map(i => D.fish(i).name).join('、') + '。' : '什么鱼都吃一点。') + '（' + b.from + '）' });
  for (const f of D.FISH.concat(D.JUNK)) if (f.isNew && !f.junk) ITEM_DB['fish_' + f.id] = Object.assign(ITEM_DB['fish_' + f.id] || {}, { name: f.name, sell: f.sell || 0, cat: '食材', desc: '在云海后庭的钓鱼潭里钓到的' + f.name + '。' });
  const F = () => (S.flags = S.flags || {});
  const gear = () => { const f = F(); if (!f.r193_gear) f.r193_gear = { rods: ['rod_old'], lines: ['line_hemp'], rod: 'rod_old', line: 'line_hemp', bait: 'bait_worm' }; const g = f.r193_gear;
    for (const r of D.RODS) if (g.rods.indexOf(r.id) < 0 && itemCount(r.id) > 0) g.rods.push(r.id); for (const l of D.LINES) if (g.lines.indexOf(l.id) < 0 && itemCount(l.id) > 0) g.lines.push(l.id); return g; };   // 买的、人送的竿和线在行囊里
  const baits = () => D.BAITS.filter(b => itemCount(b.id) > 0);
  const SHI = () => (F().qz_shi || '午');
  // 天气：每天每个时辰定一次（卯时四成起雾，一成半下雨，子时偶尔雷雨）
  function wx() { const f = F(), k = (f.qz_day || 1) + SHI(); f.r193_wx = f.r193_wx || {}; if (!f.r193_wx[k]) { const s = SHI(), r = Math.random(); f.r193_wx[k] = s === '子' && r < .06 ? '雷雨' : r < .15 ? '雨' : s === '卯' && r < .55 ? '雾' : '晴'; } return f.r193_wx[k]; }
  // ---------- 输入 ----------
  const P = { x: 0, y: 0, down: false, x0: 0, y0: 0, t0: 0, taps: 0, swUp: 0, swDn: 0, key: 0, kl: 0, kr: 0 }; let ON = false;
  const toL = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  // 作者 11-12：「所有东西都用按钮来操控」——电脑、手机都只要点一下，不用按住、不用划。键盘：空格 = 大按钮，S = 松线，A / D = 左带 / 右带，1 2 3 = 浅水 / 潭心 / 深水
  window.addEventListener('pointerdown', e => { if (!ON) return; const [x, y] = toL(e); Object.assign(P, { x, y, x0: x, y0: y, t0: now(), down: true, vk: null }); P.taps++; }, true);
  window.addEventListener('pointermove', e => { if (!ON) return; const [x, y] = toL(e); P.x = x; P.y = y; }, true);
  for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { P.down = false; }, true);
  const KEYS = { Space: 'main', Enter: 'main', KeyW: 'main', ArrowUp: 'main', KeyS: 'loose', ArrowDown: 'loose', KeyA: 'L', ArrowLeft: 'L', KeyD: 'R', ArrowRight: 'R', Digit1: 'a0', Digit2: 'a1', Digit3: 'a2', Numpad1: 'a0', Numpad2: 'a1', Numpad3: 'a2' };
  window.addEventListener('keydown', e => { if (!ON) return; const k = KEYS[e.code]; if (!k) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; P.vk = k; P.x0 = P.y0 = -99; P.taps++; }, true);
  // 这一下点的是哪个按钮（鼠标 / 手指点在按钮上，或者键盘上对应的键）
  const hit = n => P.vk ? P.vk === n : !!BTN[n] && inR(BTN[n], P.x0, P.y0);
  const held = () => !!ST.reel, dragDir = () => ST.pull || 0;
  const inR = (r, x = P.x, y = P.y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  // ---------- 状态 ----------
  const ST = { ph: 'gear', t0: 0, pow: 0, fx: 640, fy: 500, fk: 1, layer: 0, plan: null, signs: [], nextSign: 0, cap: null, flt: 'idle', flt0: 0, seq: null, win: 0, fight: null, msg: '', msgT: 0, log: [], fxs: [] };
  window.R193_ST = ST; window.R193_P = P;
  const say1 = (m, s = 2) => { ST.msg = m; ST.msgT = now() + s; };
  const setFlt = a => { ST.flt = a; ST.flt0 = now(); ST.fdir = Math.random() < .5 ? -1 : 1; if (a === 'idle' || a === 'still') { ST.fa = 'idle'; ST.fa0 = now(); } };
  const fxAdd = (k, x, y, s = 1) => ST.fxs.push({ k, x, y, s, t0: now() });
  // 作者 11-11：要有按钮，玩家才知道怎么玩；11-12 换成 R193J 的玉石按钮、钓具匣、收竿签（位置照 R193J preview_layout）
  const BTN = { gq: { x: 24, y: H - 74, w: 160, h: 54 }, main: { x: 1050, y: 557, w: 150, h: 150 }, L: { x: 998, y: 614, w: 64, h: 64 }, R: { x: 1188, y: 614, w: 64, h: 64 },
    box: { x: 62, y: 568, w: 134, h: 116 }, tag: { x: 206, y: 588, w: 60, h: 108 },
    a2: { x: 1040, y: 490, w: 200, h: 64 }, a1: { x: 1040, y: 562, w: 200, h: 64 }, a0: { x: 1040, y: 634, w: 200, h: 64 }, loose: { x: 1074, y: 440, w: 102, h: 102 }, help: { x: 20, y: 18, w: 128, h: 48 }, gprev: { x: 300, y: 556, w: 160, h: 46 }, gnext: { x: 820, y: 556, w: 160, h: 46 } }; BTN.quit = BTN.gq;
  const ART = () => window.R193_ART;   // 画面在 r193_art.js（Codex R193F 素材）
  // ---------- 占位画法（素材没到时开发用） ----------
  function drawTmp(t) { ctx.fillStyle = '#9cc9d6'; ctx.fillRect(0, 0, W, WY0); const g = ctx.createLinearGradient(0, WY0, 0, H); g.addColorStop(0, '#3f8ea0'); g.addColorStop(1, '#1d4f60'); ctx.fillStyle = g; ctx.fillRect(0, WY0, W, H - WY0);
    for (const q of ST.fxs) { const u = (t - q.t0) / 1.6; if (u > 1) continue; ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(q.x, q.y, 10 + 60 * u * q.s, (10 + 60 * u * q.s) * .3, 0, 0, 7); ctx.stroke(); }
    const ten = ST.fight ? clamp(ST.fight.ten / ST.fight.cap, 0, 1.2) : 0, tipX = 1000 - ten * 60, tipY = 170 + ten * 90;
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(1240, 720); ctx.quadraticCurveTo(1150 - ten * 40, 400 + ten * 60, tipX, tipY); ctx.stroke();
    if (ST.ph !== 'gear' && ST.ph !== 'aim') { const fy = ST.fy + floatDy(t); ctx.strokeStyle = ten > .8 ? '#ff6a4a' : ten > .4 ? '#ffd27a' : 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.lineTo(ST.fx, fy); ctx.stroke();
      if (ST.ph !== 'fight') { ctx.fillStyle = '#e8462a'; ctx.fillRect(ST.fx - 3 * ST.fk, fy - 26 * ST.fk, 6 * ST.fk, 26 * ST.fk); } }
    if (ST.ph === 'aim' && held()) { ctx.fillStyle = 'rgba(255,255,255,.5)'; const y = NEAR - (NEAR - FAR) * ST.pow; ctx.beginPath(); ctx.ellipse(640, y, 30, 9, 0, 0, 7); ctx.fill(); } }
  // 浮漂上下：idle 轻轻浮动；dot 点一下；dun 顿；black 整支没入；rise 往上浮；drift 横移；sink 慢慢沉
  function floatDy(t) { const u = t - ST.flt0, k = ST.fk;
    switch (ST.flt) { case 'dot': return Math.max(0, Math.sin(Math.min(1, u / .25) * Math.PI)) * 6 * k; case 'dun': case 'dun2': return (u < .12 ? u / .12 : Math.max(0, 1 - (u - .12) / .5)) * 12 * k;
      case 'black': case 'yank': return Math.min(1, u / .18) * 34 * k; case 'rise': return -Math.min(1, u / .6) * 12 * k; case 'sink': case 'sink_slow': return Math.min(1, u / 1.2) * 20 * k;
      case 'drift': case 'drift_far': case 'dun_drag': case 'drag_slow': return 4 * k; case 'still': return 0; default: return Math.sin(t * 2.2) * 1.5 * k; } }
  function drawUI(t) {
    ctx.textAlign = 'center';
    if (ST.ph === 'gear') { const g = gear(), ro = D.rod(g.rod), li = D.line(g.line), b = D.bait(g.bait);
      ctx.fillStyle = 'rgba(20,14,8,.78)'; ctx.fillRect(300, 150, 680, 380); ctx.font = `34px ${BRUSH}`; ctx.fillStyle = '#ffe9b0'; ctx.fillText('钓具匣', 640, 206);
      ctx.font = `600 22px ${FONT}`; ctx.fillStyle = '#fff3d6';
      ctx.fillText('竿：' + ro.name + '　　线：' + li.name + '（承重 ' + li.cap + '）', 640, 262);
      ctx.fillText('饵：' + (b ? b.name + ' ×' + itemCount(b.id) : '没有饵了'), 640, 302);
      ctx.font = `18px ${FONT}`; ctx.fillStyle = '#d8ccb0'; ctx.fillText(SHI() + '时 · ' + wx() + '　　点竿 / 线 / 饵那一行可以换', 640, 340);
      ctx.font = `30px ${BRUSH}`; ctx.fillStyle = '#ffe39a'; ctx.fillText(b ? '点这里，去钓台' : '先去弄点饵', 640, 470); }
    if (ST.ph === 'aim') { ctx.font = `28px ${BRUSH}`; ctx.fillStyle = '#ffe9b0'; ctx.fillText(held() ? '蓄力…… ' + LAYN[layerOf(ST.pow)] : '按住蓄力，松手抛竿', 640, H - 40); }
    if (ST.ph === 'wait') { ctx.font = `600 17px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText(LAYN[ST.layer] + ' · 往下一划收竿重抛', 640, H - 24); }
    if (ST.ph === 'fight' && ST.fight) { ctx.font = `600 17px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('按住收线 · 它猛冲时松手 · 往它反方向拖', 640, H - 24); }
    if (ST.cap && t - ST.cap.t0 < 3.2) { ctx.save(); ctx.globalAlpha = Math.min(1, (3.2 - (t - ST.cap.t0)) / .6); ctx.font = `24px ${BRUSH}`; ctx.fillStyle = '#f6edd6'; ctx.fillText(ST.cap.s, 640, 214); ctx.restore(); }
    if (ST.msg && t < ST.msgT) { ctx.font = `40px ${BRUSH}`; ctx.fillStyle = '#ffe39a'; ctx.fillText(ST.msg, 640, 380); }
    if (ST.ph !== 'fight') { ctx.fillStyle = 'rgba(240,225,190,.92)'; ctx.fillRect(BTN.quit.x, BTN.quit.y, BTN.quit.w, BTN.quit.h); ctx.font = `600 22px ${FONT}`; ctx.fillStyle = '#3a1a06'; ctx.fillText(ST.ph === 'gear' ? '不钓了' : '收竿', BTN.quit.x + 80, BTN.quit.y + 35); }
  }
  const PV = { get down() { return !!held(); }, inR }; let API0 = null; const cardArt = id => { try { return API0 && API0.cardCanvas(id); } catch (e) { return null; } };
  const OV = { draw() { if (!ON) return; try { const t = now(), A = ART(); if (A && A.ready()) A.draw(ST, t, { floatDy, held, gear, D, BTN, wx, P: PV, rows: gearRows(), cardArt }); else { drawTmp(t); drawUI(t); } } catch (e) { console.warn('R193 draw', e); } } };
  const layerOf = p => p < .38 ? 0 : p < .72 ? 1 : 2;
  // ---------- 流程 ----------
  const frame = () => nextFrame();
  const busy = () => (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice);
  async function waitTap() { const s = P.taps; while (P.taps === s) await frame(); }
  function gearRows() { return { rod: { x: 300, y: 236, w: 680, h: 46 }, line: { x: 300, y: 290, w: 680, h: 46 }, bait: { x: 300, y: 344, w: 680, h: 46 }, go: { x: 525, y: 474, w: 230, h: 76 }, book: { x: 330, y: 484, w: 170, h: 56 }, extra: (window.R193_EXTRA ? R193_EXTRA() : []).map((e, i, a) => Object.assign(e, { x: 640 - a.length * 105 + i * 210 + 8, y: 398, w: 194, h: 40 })) }; }
  function cycle(list, cur) { const i = list.indexOf(cur); return list[(i + 1) % list.length]; }
  async function gearScreen() { ST.ph = 'gear'; const g = gear();
    while (true) { await frame(); if (busy()) continue; await waitTap(); if (inR(BTN.gq)) return false; const R = gearRows();
      if (inR(R.rod)) { g.rod = cycle(g.rods, g.rod); continue; } if (inR(R.line)) { g.line = cycle(g.lines, g.line); continue; }
      if (inR(R.bait)) { const bs = baits().map(b => b.id); if (bs.length) g.bait = cycle(bs, bs.includes(g.bait) ? g.bait : bs[bs.length - 1]); continue; }
      { const e = R.extra.find(q => inR(q)); if (e) { await R193_EXTRA_DO(e.k); continue; } }
      if (inR(R.book)) { await bookScreen(); ST.ph = 'gear'; continue; } if (inR(BTN.help)) { await guide(); ST.ph = 'gear'; continue; }
      if (inR(R.go)) { if (!baits().length) { say1('没有饵了', 1.4); continue; } if (!itemCount(g.bait)) g.bait = baits()[0].id; return true; } } }
  async function bookScreen() { ST.ph = 'book'; const N = D.FISH.length; ST.bi = ST.bi || 0;
    while (true) { await frame(); if (busy()) continue; await waitTap(); if (inR(BTN.gq)) return; ST.bi = (ST.bi + (P.x < 640 ? N - 1 : 1)) % N; try { playSnd('ui_confirm', .3); } catch (e) {} } }
  // 甩竿：点「浅水 / 潭心 / 深水」哪个就甩到哪一层（旧竹竿够不着深水）
  async function aim() { ST.ph = 'aim'; ST.pow = 0; ST.castT = 0; ST.holding = false; const g = gear(), maxP = D.rod(g.rod).far >= 2 ? 1 : .71; ST.maxP = maxP; let tp = P.taps;
    while (true) { await frame(); if (busy()) { tp = P.taps; continue; } ST.tutBtn = ST.tut ? 'a1' : null; if (P.taps === tp) continue; tp = P.taps;
      if (hit('box')) return false; if (hit('tag')) return 'quit'; if (hit('help')) { await guide(); ST.ph = 'aim'; tp = P.taps; continue; }
      const li = hit('a0') ? 0 : hit('a1') ? 1 : hit('a2') ? 2 : hit('main') ? (ST.lastLay != null ? ST.lastLay : 1) : -1; if (li < 0) continue;
      if (li === 2 && maxP < 1) { say1('这根竿短，够不着深水', 1.6); continue; }
      ST.lastLay = li; ST.tutBtn = null; ST.pow = li === 0 ? rnd(.1, .3) : li === 1 ? rnd(.45, .66) : rnd(.8, .97); ST.seed = rnd(-1, 1); ST.aimPt = aimPt(ST.pow); ST.holding = true; await sleepS(.38);
      ST.holding = false; ST.castT = now(); F().r193_n = (F().r193_n || 0) + 1; { const A = ART(); if (A && A.scareAll) A.scareAll(ST); }
      [ST.fx, ST.fy] = ST.aimPt; ST.cx = ST.fx; ST.cy = ST.fy; ST.layer = layerAt(ST.fy); ST.fk = 1 - ST.pow * .55;
      SX('cast');
      setFlt('idle'); { const t1 = now(); while (now() - t1 < .32) await frame(); } fxAdd('splash', ST.fx, ST.fy, ST.fk); SX('plop'); { const A = ART(); if (A && A.scatterAt) A.scatterAt(ST, ST.fx, ST.fy); } return true; } }
  // 图文玩法说明：四页，点右半边 / 「下一页」往后翻，左半边往前翻，最后一页点完合上
  async function guide() { const ph0 = ST.ph, t0 = now(); ST.ph = 'guide'; ST.gi = 0; ST.g0 = now(); F().r193_guide = 1;
    while (true) { await waitTap(); const back = hit('gprev') || P.vk === 'L'; if (back) ST.gi = Math.max(0, ST.gi - 1); else if (ST.gi >= 3) break; else ST.gi++; ST.g0 = now(); try { playSnd('ui_confirm', .3); } catch (e) {} }
    ST.ph = ph0; const dt = now() - t0; ST.t0 += dt; ST.nextSign += dt; }
  // 力度 → 落点：浅水（y 600→440）、潭心（425→235）、深水（228→100）；x 每一竿随一点，落点必须在能投漂的水里（R193J water）
  const powY = p => p < .38 ? 600 - p / .38 * 160 : p < .72 ? 425 - (p - .38) / .34 * 190 : 228 - (p - .72) / .28 * 128;
  const layerAt = y => (ART() && ART().LAYY ? ART().LAYY(y) : y < 230 ? 2 : y < 430 ? 1 : 0);
  function aimPt(p) { const y = powY(p), A = ART(); let x = 590 + ST.seed * (110 + (600 - y) * .7); if (A && A.inWater) { let i = 0; while (!A.inWater(x, y) && i++ < 60) x += (590 - x) * .1; } return [x, y]; }
  // 等鱼：征兆每 4–8 秒一个；往下一划 / 点「收竿」就收竿重抛（不费饵）
  async function waitBite() { const g = gear(), ro = D.rod(g.rod), o = { bait: g.bait, shi: SHI(), layer: ST.layer, wx: wx(), sens: ro.sens, once: F().r175_turtle ? { turtle: 1 } : null };
    ST.plan = D.plan(o); ST.signs = []; ST.ph = 'wait'; ST.t0 = now(); ST.nextSign = ST.t0 + rnd(2.5, 5); let tp = P.taps;
    if (ST.tut && D.fish('crucian')) { ST.plan = { fish: D.fish('crucian'), at: 5 }; }   // 头一回：一定是鲫鱼，带着钓上来
    while (true) { await frame(); const t = now(); if (busy()) { ST.t0 += 1 / 60; ST.nextSign += 1 / 60; continue; }
      if (P.taps !== tp) { tp = P.taps; if (hit('box')) return 'gear'; if (hit('tag')) return 'recast'; if (hit('help')) { await guide(); tp = P.taps; continue; }
        if (hit('main')) say1('还没咬钩——等浮漂动了再点', 1.6); }
      const el = t - ST.t0;
      if (ST.plan.fish && el >= ST.plan.at) return 'bite';
      if (!ST.plan.fish && el >= D.WAIT_MAX) { say1('……没动静', 1.4); return 'recast'; }
      if (t >= ST.nextSign && !(ST.plan.fish && ST.plan.fish.bite && ST.plan.fish.bite.still && el > ST.plan.at - 8)) { const k = D.sign(o, ST.plan); ST.signs.push(k); ST.cap = { s: D.SIGNS[k].name, t0: t, k }; showSign(k); ST.nextSign = t + rnd(4, 8); } } }
  function showSign(k) { const x = ST.fx + rnd(-140, 140), y = clamp(ST.fy + rnd(-50, 30), 95, 600); if (/ripple|bubbles|jump|scatter|whirl|weed|lotus|gold|silver|petals/.test(k)) fxAdd(k, x, y, ST.fk + .3); const A = ART(); if (A && A.spawn) A.spawn(k, ST); const snd = { frog_quiet: 'frog', croak: 'frog', bee: 'bee', kingfisher: 'kingfisher', egret: 'egret' }[k]; if (snd) setTimeout(() => SX(snd), k === 'egret' ? 900 : 200); }
  // 看漂 + 提竿（作者 11-12：每种鱼浮漂动法不一样，玩家自己判断）。浮漂播这条鱼自己那段（R193I3）：
  //   真咬钩那几帧之前提 = 提早（鱼吓跑）；那几帧里、或刚过去一点提 = 中鱼；过了 = 饵被吃了。湘妃竹竿早一帧、多 0.3 秒。
  //   白条是一直啄（循环）：只在那一下深点时提得中，三轮没提就把饵偷光了。
  const WIN = { crucian: [17, 21], minnow: [14, 17], shrimp: [8, 23], grass_carp: [4, 11], carp: [6, 23], yellow_catfish: [10, 15], perch: [3, 19], koi: [11, 23], silver_scale: [6, 15],
    starfish: [20, 23], salamander: [6, 23], golden_carp: [3, 15], turtle: [14, 23], jade_dragon_carp: [17, 23], debris: [6, 23] };
  async function biteAndStrike() { const f = ST.plan.fish, A = ART(), key = A && A.floatKey ? A.floatKey(f) : 'idle', a = A && A.sheet && A.sheet() && A.sheet()[key], ro = D.rod(gear().rod), sens = ro.sens >= 3;
    ST.ph = 'bite'; ST.realT = 0; let tp = P.taps; const struck = () => { if (P.taps === tp) return false; tp = P.taps; return hit('main'); };
    if (!a) { setFlt('black'); const t0 = now(); while (now() - t0 < .9) { await frame(); if (struck()) return 'hook'; } return 'late'; }
    const w = WIN[key] || [Math.floor(a.frame_count / 2), a.frame_count - 1], w0 = Math.max(0, w[0] - (sens ? 1 : 0)), nf = a.frame_count, fps = a.fps;
    const grace = (a.frames[Math.min(w[1] + 1, nf - 1)].black_float || w[1] >= nf - 1 ? .5 : .18) + (sens ? .3 : 0) + (ST.tut ? 1.5 : 0), endT = a.loop ? nf * 3 / fps : (w[1] + 1) / fps + grace;
    ST.fa = key; ST.fa0 = now(); ST.realT = ST.fa0 + w0 / fps;
    while (true) { await frame(); if (busy()) { ST.fa0 += 1 / 60; continue; } const u = now() - ST.fa0, n = Math.floor(u * fps);
      if (ST.tut) { const inw = n >= w0; ST.tutBtn = inw ? 'main' : null; ST.tutMsg = inw ? '就是现在——点「提竿」！' : '先别点，这几下轻点是试口……'; }
      if (struck()) { const m = a.loop ? n % nf : n, ok = a.loop ? m >= w0 && m <= w[1] + 1 : m >= w0; ST.tutBtn = null; ST.tutMsg = null;
        if (ok) { if (A.scareAll) A.scareAll(ST); return 'hook'; } return 'early'; }
      if (u > endT) { ST.tutBtn = null; ST.tutMsg = null; return 'late'; } } }
  async function fight() { const g = gear(), f = ST.plan.fish, A0 = ART(); ST.fight = D.fightInit(f, g.rod, g.line); ST.ph = 'fight'; let last = now(), dir = 0, sway = 0, tp = P.taps, wasB = false; ST.reel = true; ST.pull = 0;   // 一上钩就在收线；点「松线」松，点「收线」再收
    SX('hook'); const lp = SL('fight');
    try { while (true) { await frame(); const t = now(), dt = Math.min(.05, t - last); last = t; if (busy()) continue;
      if (P.taps !== tp) { tp = P.taps; if (hit('L')) ST.pull = ST.pull === -1 ? 0 : -1; else if (hit('R')) ST.pull = ST.pull === 1 ? 0 : 1; else if (hit('loose')) ST.reel = false; else if (hit('main')) ST.reel = true; }
      { const b = ST.fight.burst > 0; if (wasB && !b) ST.pull = 0; wasB = b; }   // 这一冲过去了，带竿回正
      if (ST.tut) { const q = ST.fight, hot = q.warn > 0 || (q.burst > 0 && !q.tired); ST.tutBtn = hot ? (ST.reel ? 'loose' : q.burst > 0 && ST.pull !== -q.dir ? (q.dir < 0 ? 'R' : 'L') : null) : ST.reel ? null : 'main';
        ST.tutMsg = hot ? (ST.reel ? '它要冲了——点「松线」！' : '往它冲的反方向带，它累得快') : ST.reel ? '收线中……盯着水面，一鼓就点「松线」' : '冲完了——点「收线」'; }
      dir = dragDir(); ST.drag = dir; ST.held = held();
      const r = D.fightStep(ST.fight, dt, held(), dir); const s = ST.fight;
      { const d = clamp(s.dist, 0, 1), sx = 600, sy = 585, cx = ST.cx || 600, cy = ST.cy || 400, kk = A0 && A0.kAt ? A0.kAt(cy) / .56 : 1;   // 远近：岸边（竹台前）到抛下去的地方；鱼往哪冲就往哪偏
        sway += ((s.burst > 0 ? s.dir * 1.3 : s.dir * .5) - sway) * Math.min(1, dt * 1.5); let x = sx + (cx - sx) * d + sway * 150 * kk * Math.max(.3, d) + Math.sin(t * 2) * 14, y = sy + (cy - sy) * d;
        if (A0 && A0.inWater) { let i = 0; while (!A0.inWater(x, y) && i++ < 40) { x += (sx - x) * .12; y += (sy - y) * .12; } } ST.fx = x; ST.fy = y; }
      if (s.burst > 0 && Math.random() < dt * 8) fxAdd('burst', ST.fx, ST.fy, ST.fk + .4);
      if (lp) lp.vol(.3 + .45 * clamp(s.ten / s.cap, 0, 1));
      if (r) { if (r === 'snap') SX('snap'); else if (r === 'lost') SX('plop', .5); return r; } } } finally { if (lp) lp.stop(.3); ST.tutBtn = null; ST.tutMsg = null; ST.reel = false; ST.pull = 0; } }
  async function landed(API, f) { const card = Object.assign({}, f, { r: f.junk ? '' : D.TIERS[f.t] });
    const book = F().r193_sg = F().r193_sg || {}; if (!f.junk) { const s = new Set(book[f.id] || []); ST.signs.forEach(k => s.add(k)); book[f.id] = [...s].slice(0, 8); }
    fxAdd('leap', ST.fx, ST.fy, 1.2); SX('lift');
    const A = ART(); if (!f.junk && A) ST.lift = { id: f.id, t0: now(), x: ST.fx, y: ST.fy }; if (A && A.cardArt) card.art = A.cardArt(f.id) || undefined;
    { const t0 = now(); while (now() - t0 < (ST.lift ? 1.25 : .7)) await frame(); }
    if (f.id === 'shrimp') addItem('bait_shrimp', 1); if (window.R193_LANDED) R193_LANDED(f);
    await API.showCard(card); ST.lift = null; API.G.phase = 'pond';
    ST.log.push(f.name); }
  const FAILS = { early: '提早了，鱼吓跑了——饵还在，接着等', late: '饵被吃光了', snap: '线断了——', lost: '脱钩了' };
  window.R193_ANGLE = async function (API) {
    const f = F(), G = API.G; API0 = API;
    if (!f.r193_kit) { f.r193_kit = 1; addItem('bait_worm', 12); addItem('bait_dough', 6); gear();
      await narrate('钓台柱子边多了一只旧木匣，匣盖上刻着一个「松」字。里面是那根旧竹竿、一卷麻线，还有一罐蚯蚓、一包面团。');
      await narrate('（钓鱼换了玩法：潭水清，看得见水底游着的鱼影，可看不清是什么鱼。要猜咬钩的是什么，得看浮漂——每种鱼咬钩，浮漂动法都不一样；水面、竿上落的小东西也是征兆。）');
      }
    { const A = ART(); if (A && !A.ready()) { try { await A.load(); } catch (e) {} } }
    if (window.R193_GIFTS) { try { await R193_GIFTS(); } catch (e) { console.warn('R193 gifts', e); } }
    const hud0 = S.hud; S.hud = false; world.locked = true; G.on = true; G.phase = 'pond'; G.caught = []; G.card = null; G.fv = false; G.sh = null;
    if (S.overlay.indexOf(OV) < 0) S.overlay.unshift(OV); ON = true; ST.log = []; ST.tut = !f.r193_tut; ST.keep = 0;
    // 声音：瀑布环境 / 雨，雷雨夜不时一声雷；配乐换成垂钓曲（白天古筝、月夜箫琴），收竿后回到钓台的曲子
    try { if (window.R193_SFX) R193_SFX.preload(); } catch (e) {}
    const amb = SL('amb'), w0 = wx(), rain = /雨/.test(w0) ? SL('rain') : null;
    const thunder = setInterval(() => { if (!ON) return; if (wx() === '雷雨' && Math.random() < .3) { ST.flashT = now(); setTimeout(() => SX('thunder'), 300); } }, 6000);
    try { if (typeof playBgm === 'function') playBgm(/戌|子/.test(SHI()) ? 'lib_xyq_dy_nightb' : 'lib_xyq_dy_daya', true); } catch (e) {}
    try {
      if (!f.r193_guide) { ST.ph = 'gear'; await guide(); }
      outer: while (await gearScreen()) {
        while (true) {
          if (!itemCount(gear().bait)) { say1('这种饵用完了', 1.4); break; }
          const am = ST.keep ? true : await aim(); ST.keep = 0; if (am === 'quit') break outer; if (!am) break;
          const w = await waitBite(); if (w === 'gear') { setFlt('idle'); break; } if (w === 'recast') continue;
          const r = await biteAndStrike(); const fish = ST.plan.fish;
          if (r !== 'early') addItem(gear().bait, -1);   // 鱼咬了钩就耗饵；提早只是吓跑
          if (r === 'early') { say1(FAILS.early, 1.8); await sleepS(.5); setFlt('idle'); ST.keep = 1; continue; }   // 提早了：鱼跑了，饵还在，浮漂留在原地接着等
          if (r !== 'hook') { say1(FAILS[r], 1.6); await sleepS(.6); setFlt('idle'); await sleepS(.6); continue; }
          const res = await fight(); ST.fight = null;
          if (res === 'land') { await landed(API, fish); if (ST.tut) { ST.tut = false; F().r193_tut = 1; say1('会了！往后就靠自己看漂了', 2.4); } continue; }
          const f2 = fish; say1(res === 'snap' ? (f2.t >= 3 ? '线断了——那一下的力气，' + D.line(gear().line).name + '吃不住' : '线断了') : FAILS.lost, 2.2); fxAdd('tail', ST.fx, ST.fy, 1.4); await sleepS(1.6);
        } }
      if (ST.log.length) await narrate('收竿。这一趟钓上来：' + ST.log.join('、') + '。');
    } finally { try { clearInterval(thunder); if (amb) amb.stop(.8); if (rain) rain.stop(.8); if (window.R193_SFX) R193_SFX.stopAll(.3); if (typeof playBgm === 'function') playBgm('bgm_shanmen', true); } catch (e) {}
      ON = false; const i = S.overlay.indexOf(OV); if (i >= 0) S.overlay.splice(i, 1); G.on = false; G.phase = ''; G.card = null; world.locked = false; S.hud = hud0; P.down = false; ST.fight = null; ST.lift = null; ST.crs = []; }
  };
  async function sleepS(s) { const t0 = now(); while (now() - t0 < s) await frame(); }
})();
