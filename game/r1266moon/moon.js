// ================= R1266 · 弟子院西院月门的结界（作者 12-23 13:13）=================
// 「可以弄成那种网状的……也不发光」「白天可以进，晚上得门口有一个看法阵的，可以放人进去」
//   · 画：Codex R1066 手绘帧（两倍大，24 帧/秒）：白天收在门框上淡淡一圈；天黑合成一整面光网，光映在门柱和地上。
//   · 规矩：卯 / 午 / 酉 敞着；戌时合上，西院管事提灯守在门边——头一回直接往里闯会被弹回来，说过话以后见到人来就抬手放行，人进去了再合上；子时谁来都不放（走不进，规则还在 life.js）。
//   · 从院里往外走，随时放行。做任务自动走路经过也照样放行，走完接着走。
// 关掉：网址加 ?r1266off（退回原来那圈细环）
(() => {
  'use strict';
  if (window.R1266 || new URLSearchParams(location.search).has('r1266off') || !window.R986 || !window.LIFE1219 || typeof drawBaked !== 'function') return;
  const ID = 'tj_life_court', V = '?v=1', DEST = [2469, 1227, 132, 176], SPILL = [2421, 1219, 228, 252], W1 = 264, H1 = 352, X0 = 2535;
  const CLIP = { night: [48, 8, 1], open: [28, 7, 0], hit: [18, 6, 0], day: [48, 8, 1] };
  const GLOW = { night: [.737, .813, .888, .954, .994, .996, .961, .897, .822, .756, .716, .714], open: [.74, .81, .95, .81, .72, .66, .58, .48, .37, .26, .16, .08, .02, 0], hit: [.74, 1, 1, .98, .93, .87, .81, .76, .74] };
  const glow = (n, f) => { const g = GLOW[n]; if (!g) return 0; const u = f / CLIP[n][0] * g.length, i = Math.min(g.length - 1, Math.floor(u)), j = CLIP[n][2] ? (i + 1) % g.length : Math.min(g.length - 1, i + 1); return g[i] + (g[j] - g[i]) * (u - i); };
  const IM = {}, img = k => { let o = IM[k]; if (!o) { o = IM[k] = { ok: 0, im: new Image() }; o.im.onload = () => { o.ok = 1; }; o.im.src = 'r1266moon/' + k + '.webp' + V; } return o.ok ? o.im : null; };
  const drop = l => { for (const k of l) if (IM[k]) { IM[k].im.onload = null; IM[k].im.src = ''; delete IM[k]; } };
  const now = () => performance.now() / 1000, shi = () => LIFE1219.shi(), dark = () => { const s = shi(); return s === '戌' || s === '子'; };
  const flags = () => S.flags || (S.flags = {}), nap = s => new Promise(r => setTimeout(r, s * 1000));
  // 台词：Gemini 12-23
  const T = { open: ["孤星来了？我给你把结界分开，办完事早些出来。", "进去吧，里头好些师妹在打坐，脚下轻着点儿。", "天都黑了还忙活呢？门开了，趁大家还没歇下快去吧。", "来找同门办事？行，我抬手开道口子，别耽搁太晚啊。"], first: [["叶孤星", "哎哟！师姐，这月门怎么突然撞人啊？"], ["西院管事", "噗，你这孩子还是这么急。西院是女弟子住处，天一黑结界就合上了。"], ["叶孤星", "嘿，光顾着赶路给忘了……我找里头同门有点事，能进去不？"], ["西院管事", "正事哪能拦你？我抬手把结界分开，办妥了早点出来。"]], late: ["这么晚了，西院的姑娘们都歇下了，明儿一早再来吧。", "孤星，这会儿真不能放你进去，天大的事也等天亮再说。", "里头灯都熄了，别吵着师妹们睡觉，你也早点回屋歇着。"], day: "（白天结界倒是敞着，不过里头住的都是女弟子，没事还是别瞎往里钻。）" };
  let mode = 'day', t0 = 0, busy = false, away = 0, held = 0, lastY = 0, nO = 0, nL = 0, said = -99;
  const to = m => { mode = m; t0 = now(); }, keeper = () => (world.actors || []).find(a => a.npc && a.npc.key === 'h_gwn');
  const inside = p => p.y < 1398 && p.x > 1848 && p.x < 3088;
  function tick() {
    const p = world.player; if (!p) return; const t = now(), e = t - t0, up = p.y < lastY - .1, dx = Math.abs(p.x - X0); lastY = p.y;
    if (!dark()) { if (mode === 'night' || mode === 'hit') to('open'); else if (mode === 'close') to('open'); else if (mode === 'open' && e > 1.2) to('day'); return; }
    if (mode === 'day') { if (dx < 90 && p.y < 1440 && p.y > 1200) return; to('close'); return; }   // 人正站在门洞里，先不合
    if (mode === 'close') { if (e > 28 / 24) to('night'); return; }
    if (mode === 'hit') { if (e > 18 / 24) to('night'); return; }
    if (mode === 'open') {   // 人过去了、或者走远了，再合上
      if (e < 1.2) return; const far = inside(p) ? p.y < 1190 || dx > 260 : dx > 330 || p.y > (shi() === '子' ? 1436 : 1620) || p.y < 1398, gone = far || (t - held > 14 && (p.y < 1200 || p.y > 1450));
      away = gone ? away || t : 0; if (away && t - away > .7) { away = 0; to('close'); } return; }
    if (busy || world.locked || (typeof dialog !== 'undefined' && dialog)) return;
    if (inside(p)) { if (dx < 110 && p.y > 1170) { held = t; to('open'); } return; }   // 从里头出来
    const met = flags().r1266_met, late = shi() === '子';
    if (!late && met && dx < 190 && p.y < 1580 && p.y > 1398 && (up || (world.path && world.path.length))) { let_in(); return; }
    if (dx < 74 && p.y < 1450 && p.y > 1398 && up) bump(late);
  }
  const line = (a, n) => a[n % a.length];
  function let_in() { held = now(); to('open'); const k = keeper(); if (k && window.BUB && said + 25 < now()) { said = now(); BUB.say(k, line(T.open, nO++), { h: 104 }); } }
  // 撞上去：光丝一紧，人被轻轻推回来两步
  async function bump(late) {
    const p = world.player, path = world.path, tgt = world.walkTarget; busy = true; world.locked = true; world.path = null; world.walkTarget = null; p.moving = false; to('hit');
    try { if (typeof playSnd === 'function') playSnd('sfx_block', .35); } catch (e) {}
    await nap(.12); const y0 = p.y, s = now(); for (;;) { const u = Math.min(1, (now() - s) / .42); p.y = y0 + 46 * (1 - Math.pow(1 - u, 3)); if (u >= 1) break; await nap(.012); }
    try {
      if (late) await say('西院管事', line(T.late, nL++));
      else { if (!flags().r1266_met) { for (const [w, s1] of T.first) await say(w, s1); flags().r1266_met = 1; } else await say('西院管事', line(T.open, nO++)); held = now(); to('open'); await nap(.55); }
    } catch (e) { console.warn('R1266', e); }
    busy = false; world.locked = false; if (!late && path && path.length && !world.path) { world.path = path; }
  }
  async function talk() {   // 点管事、点月门
    if (!dark()) { await say('叶孤星', T.day); return; } if (shi() === '子') { await say('西院管事', line(T.late, nL++)); return; }
    flags().r1266_met = 1; await say('西院管事', line(T.open, nO++)); if (mode === 'night') { held = now(); to('open'); } }
  function cur() { const e = Math.max(0, (now() - t0) * 24); if (mode === 'close') return ['open', Math.max(0, 27 - Math.floor(e))]; const n = mode, [c, , lp] = CLIP[n]; return [n, lp ? Math.floor((lp && (n === 'day' || n === 'night') ? now() * 24 : e)) % c : Math.min(c - 1, Math.floor(e))]; }
  function drawNet() {
    let [n, f] = cur(), im = img(n); if (!im) { const alt = dark() ? 'night' : 'day'; im = img(alt); n = alt; f = 0; if (!im) return; }
    const c = CLIP[n][1]; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, f % c * W1, Math.floor(f / c) * H1, W1, H1, ...DEST); if (n === 'day') ctx.drawImage(im, f % c * W1, Math.floor(f / c) * H1, W1, H1, ...DEST); /* 白天石板亮，叠一层才看得见 */ ctx.restore(); }
  function drawSpill() { const [n, f] = cur(), a = glow(n, f), im = a > .01 && img('spill'); if (!im) return; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(im, ...SPILL); ctx.restore(); }
  drawBaked = (o => function (ob) { if (ob && ob.r986 === 'w') { drawNet(); return; } if (ob && ob.r1266) { drawSpill(); return; } return o.apply(this, arguments); })(drawBaked);
  const LIGHT = { bk: true, noBlock: true, r1266: 1, x: SPILL[0], y: SPILL[1], w: SPILL[2], h: SPILL[3], sy: 1398.6 };
  R986.objs = (o => function (id) {
    const r = o.apply(this, arguments); if (id !== ID) return r; try { tick(); } catch (e) { console.warn('R1266', e); }
    if (dark()) { img('night'); img('open'); img('hit'); img('spill'); if (mode !== 'day') drop(['day']); } else { img('day'); if (mode === 'day') drop(['night', 'open', 'hit', 'spill']); }
    if (mode !== 'day' && r.some(q => q.r986 === 'w')) r.push(LIGHT); return r;
  })(R986.objs);
  tileSetMap = (o => function (name) { if (name === ID) { to(dark() ? 'night' : 'day'); away = 0; busy = false; } const r = o.apply(this, arguments); if (name !== ID) drop(Object.keys(IM)); else if (dark()) { const p = world.player; if (p && Math.abs(p.x - X0) < 90 && p.y < 1450 && p.y > 1200) { held = now(); to('open'); t0 -= 2; } } return r; })(tileSetMap);
  window.R1266 = { talk, get mode() { return mode; }, to, T, bump };
})();
