// ================= R1252 · 礼包匣子（通用；作者 12-23：第一次到剑炉别一口气塞三十一样，改成一只新手大礼包，在乾坤袋里点开，一件件落进托盘）=================
// GIFTBOX.define(id, { name, icon, desc, items, from, cta, art, onClaim })
//   items：数组，或返回数组的函数（每次打开现算）。一项：[物品id, 数量] ／ ['gold'|'points'|'xs', 数量] ／ { id, n, name, f, make }
//          make() = 自己发这一样（比如现打一把带属性的剑）；f = 托盘颜色（plain green blue purple red gold），不写按物品自己的品级
//   art：{ closed, open, frames: [掀盖图, 帧数, 格宽, 格高], glow: [光图, 帧数, 每行几格] }，icon：128 小图标。没给就用现成的描金紫檀宝箱
// GIFTBOX.grant(id)        放一只进行囊（不弹框，弹不弹由调用的人定）
// GIFTBOX.open(id)         打开那只匣子的大框；收下返回 'claimed'，没收就关掉返回 'later'，匣子还在
// GIFTBOX.guide(id)        手指一步步带玩家：问道录 → 乾坤袋 → 点匣子 → 打开；跳过 = 直接打开
// 匣子归在乾坤袋「任务」一类：不能卖、不能丢、不能分解。东西在按下「全部收下」的那一刻一次发完、同时撤掉匣子，中途退出不会少也不会重。
(function () {
  'use strict';
  if (window.GIFTBOX || typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || !S.overlay) return;
  const BOX = {}, IM = {}, now = () => performance.now();
  const DEF_ART = { closed: 'r103/chest_05_gilded_zitan_closed.webp', open: 'r103/chest_05_gilded_zitan_open.webp' };
  const GOLD = 'fx/fx3_burst_gold.webp';
  const im = p => { if (!p) return null; let o = IM[p]; if (!o) { o = IM[p] = new Image(); o.src = p; } return o.complete && o.naturalWidth ? o : null; };
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  const xq = (k, i, v) => { try { window.playXyqSfx && playXyqSfx(k, i, v); } catch (e) {} };   // 掀盖 = 锦盒古筝上行，落料 = 灵石晶莹，收下 = 轻快灵光
  const cut = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), eo = t => 1 - Math.pow(1 - t, 3);
  const has = id => !!(S.hero && S.hero.bag && S.hero.bag[id] > 0);
  const NAMES = { gold: '灵石', points: '星辰点', xs: '悬赏点' }, COIN = { gold: 'r155/spirit_stone.webp', points: 'r201/a059.webp', xs: 'r366i/k_xs.webp' };
  const rowsOf = id => { const d = BOX[id]; let L = typeof d.items === 'function' ? d.items() : d.items; return (L || []).map(r => Array.isArray(r) ? { id: r[0], n: r[1] } : r).filter(r => r && (NAMES[r.id] || ITEM_DB[r.id])); };
  const nameOf = r => r.name || NAMES[r.id] || ITEM_DB[r.id].name;

  function define(id, d) {
    BOX[id] = d;
    ITEM_DB[id] = Object.assign(ITEM_DB[id] || {}, { name: d.name, price: 0, sell: 0, key: true, task: 1, nosell: 1, r1252box: 1, desc: d.desc || '点「打开」，里面的东西一次拿齐。' });
    const a = Object.assign({}, DEF_ART, d.art || {}); im(a.closed); im(a.open); if (d.icon) im(d.icon); if (a.frames) im(a.frames[0]); if (a.glow) im(a.glow[0]); im(GOLD); d._art = a;
    return id;
  }
  // 这一箱里要用到的图先取好，免得落进托盘时还是代替用的小圆标
  function preload(L) { const M = window.R1240MAT; for (const r of L) { if (COIN[r.id]) im(COIN[r.id]); else if (M && M.PIC[r.id]) M.im(M.PIC[r.id][0]); } }
  function grant(id, n = 1) { const b = S.hero.bag; b[id] = (b[id] || 0) + n; }
  function give(r) {
    if (r.make) return r.make(r); const h = S.hero;
    if (r.id === 'gold') h.gold = (h.gold || 0) + r.n; else if (r.id === 'points') h.points = (h.points || 0) + r.n; else if (r.id === 'xs') h.xs = (h.xs || 0) + r.n;
    else addItem(r.id, r.n);
  }

  // ---------- 大框 ----------
  let P = null;   // 正开着的那只
  const PX = 110, PW = 1060, PY = 18, PH = 684;
  const grid = n => { const c = n <= 5 ? Math.max(1, n) : n <= 12 ? 6 : n <= 28 ? 7 : 8, r = Math.ceil(n / c), dx = Math.min(142, (PW - 70) / c), dy = Math.min(122, 478 / Math.max(r, 1)), s = Math.min(90, dy - 32); return { c, r, dx, dy, s, x0: 640 - (c - 1) * dx / 2, y0: 152 + (488 - r * dy) / 2 + s / 2 }; };
  const cell = (g, i, n) => { const last = Math.floor(i / g.c) === g.r - 1, k = last ? n - (g.r - 1) * g.c : g.c; return [640 - (k - 1) * g.dx / 2 + (i % g.c) * g.dx, g.y0 + Math.floor(i / g.c) * g.dy]; };
  const T_LID = 700, LID = 960, T_UP = 2150, T_DROP = 2500, STEP = 80, FLY = 340;   // 合着晃两下 → 掀盖 12 帧（每帧 80 毫秒）→ 金光涌一会儿 → 升到顶上 → 一件件落
  const B_OK = { x: 530, y: 640, w: 220, h: 50 }, B_X = { x: PX + PW - 66, y: PY + 16, w: 46, h: 46 };
  const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  function open(id) {
    if (P || !BOX[id] || !has(id) || (typeof battle !== 'undefined' && battle)) return Promise.resolve('no');
    return new Promise(res => { const L = rowsOf(id); preload(L); P = { id, d: BOX[id], L, g: grid(L.length), t0: now(), res, lock: !!world.locked, land: 0, rows: L.map(r => r.id) }; world.locked = true; snd('ui_open', .6); if (S.overlay.indexOf(ov) < 0) S.overlay.push(ov); });
  }
  function shut(r) { const q = P; if (!q) return; P = null; const i = S.overlay.indexOf(ov); if (i >= 0) S.overlay.splice(i, 1); world.locked = q.lock; q.res(r); }
  const tEnd = () => T_DROP + P.L.length * STEP + FLY;
  function claim() {
    const q = P; if (!q || !has(q.id)) return shut('later');
    const b = S.hero.bag; b[q.id]--; if (!b[q.id]) delete b[q.id];
    for (const r of q.L) try { give(r); } catch (e) { console.warn('R1252 gift', r, e); }
    try { q.d.onClaim && q.d.onClaim(); } catch (e) { console.warn('R1252 gift claim', e); }
    if (S.menu && S.menu.sel === q.id) S.menu.sel = null;
    xq('item', 0, .85); shut('claimed'); try { toast('全部收进了乾坤袋', 1800); } catch (e) {}
  }
  function drawBox(x, y, w, k) {   // k：0 合着 → 1 掀开
    const a = P.d._art, F = a.frames && im(a.frames[0]);
    if (F) { const [, n, fw, fh] = a.frames, f = Math.min(n - 1, Math.floor(k * n)), c = Math.floor(F.naturalWidth / fw), h = w * fh / fw; ctx.drawImage(F, f % c * fw, Math.floor(f / c) * fh, fw, fh, x - w / 2, y - h / 2, w, h); return; }
    const A = im(a.closed), B = im(a.open), one = (m, al, dy) => { if (!m || al <= 0) return; const h = w * m.naturalHeight / m.naturalWidth; ctx.save(); ctx.globalAlpha *= al; ctx.drawImage(m, x - w / 2, y + w * .32 - h + dy, w, h); ctx.restore(); };
    one(A, k < .5 ? 1 : 0, 0); one(B, k < .5 ? 0 : 1, 0);
  }
  const FR = { plain: 'plain', green: 'green', blue: 'blue', purple: 'purple', red: 'red', gold: 'gold' };
  function tray(r, x, y, s, al) {
    const M = window.R1240MAT, f = r.f || (NAMES[r.id] ? 'gold' : M ? M.frame(r.id) : 'plain'), t = M && M.im('r1240mat/tray_' + (FR[f] || 'plain') + '.webp');
    ctx.save(); ctx.globalAlpha *= al; if (t) ctx.drawImage(t, x - s / 2 - 1, y - s / 2 - 1, s + 2, s + 2); else if (!(window.R882 && R882.nine && R882.nine(f === 'plain' ? 'bag_normal' : 'bag_' + f, x - s / 2, y - s / 2, s, s))) { ctx.fillStyle = '#2a1a10'; ctx.fillRect(x - s / 2, y - s / 2, s, s); }
    ctx.restore(); return f;
  }
  const COL = { gold: '#ffd876', blue: '#8fc4ff', plain: '#f4e6cb', green: '#94e08a', purple: '#d3a5ff', red: '#ff8a78' };
  function item(r, x, y, s) {
    const M = window.R1240MAT; if (r.id === 'gold' || r.id === 'points' || r.id === 'xs') { const m = im(COIN[r.id]); if (m) { ctx.drawImage(m, x - s * .34, y - s * .34, s * .68, s * .68); return; } }
    if (!(M && M.pic(ctx, r.id, x, y, Math.round(s * .7)))) try { itemIcon(r.id, x, y, s * .32); } catch (e) {}
  }
  function paint() {
    const q = P, t = now() - q.t0, KAI = (window.R882 && R882.KAI) || FONT, g = q.g, n = q.L.length, all = t >= tEnd();
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = Math.min(1, t / 220); ctx.fillStyle = 'rgba(8,5,4,.84)'; ctx.fillRect(0, 0, W, H);
    const pk = eo(cut(t, T_UP - 120, T_UP + 260));
    if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; if (!(window.R882 && R882.nine && R882.nine('tip_9', PX, PY, PW, PH))) { ctx.fillStyle = 'rgba(26,16,10,.96)'; roundRect(PX, PY, PW, PH, 16); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#c9a24e'; ctx.stroke(); }
      ctx.restore(); }
    // 匣子：先在正中合着、晃两下、掀盖，再升到顶上
    const lid = cut(t, T_LID, T_LID + LID), up = eo(cut(t, T_UP, T_UP + 320)), shake = t > 380 && t < T_LID ? Math.sin(t / 26) * 3.2 * cut(t, 380, T_LID) : 0;
    const bx = 640 + shake, by = 330 + (84 - 330) * up, bw = (470 * (.6 + .4 * eo(cut(t, 0, 320)))) * (1 - up) + 196 * up;
    if (lid > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const R = bw * (.62 + .1 * Math.sin(t / 300)), a = .5 * lid * (1 - up * .45), gd = ctx.createRadialGradient(bx, by, 6, bx, by, R); gd.addColorStop(0, `rgba(255,220,130,${a})`); gd.addColorStop(1, 'rgba(255,190,70,0)'); ctx.fillStyle = gd; ctx.fillRect(bx - R, by - R, R * 2, R * 2);
      const G = im(GOLD), fk = cut(t, T_LID + 420, T_LID + 1000); if (G && fk > 0 && fk < 1) { ctx.translate(bx, by); const s = 1.15; ctx.scale(s, s); ctx.drawImage(G, Math.min(9, Math.floor(fk * 10)) * 384, 0, 384, G.height, -192, -G.height / 2, 384, G.height); } ctx.restore(); }
    drawBox(bx, by, bw, lid);
    const GL = q.d._art.glow, gm = GL && im(GL[0]); if (gm && lid > .6) { const c = GL[2], gw = gm.naturalWidth / c, gh = gm.naturalHeight / Math.ceil(GL[1] / c), f = Math.floor(t / 1000 * 12) % GL[1], w = bw, h = w * gh / gw; ctx.save(); ctx.globalAlpha *= cut(lid, .6, 1); ctx.drawImage(gm, f % c * gw, Math.floor(f / c) * gh, gw, gh, bx - w / 2, by - h / 2, w, h); ctx.restore(); }
    if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `36px ${BRUSH}`; ctx.fillStyle = '#ffdf9a'; ctx.shadowColor = '#1a0a02'; ctx.shadowBlur = 6; ctx.fillText(q.d.name, PX + 40, PY + 52); if (q.d.from) { ctx.font = `600 18px ${KAI}`; ctx.fillStyle = '#cdb68c'; ctx.fillText(q.d.from, PX + 42, PY + 88); } ctx.restore(); }
    // 托盘先摆好，东西一件件落进去
    let landed = 0;
    q.L.forEach((r, i) => { const [x, y] = cell(g, i, n), k = cut(t, T_DROP + i * STEP, T_DROP + i * STEP + FLY), f = tray(r, x, y, g.s, pk * (k >= 1 ? 1 : .55));
      if (k <= 0) return; if (k >= 1) landed++;
      const e = eo(k), fx = bx + (x - bx) * e, fy = by + (y - by) * e - Math.sin(k * Math.PI) * 60, b = cut(t, T_DROP + i * STEP + FLY, T_DROP + i * STEP + FLY + 180), z = k < 1 ? .55 + .45 * e : 1 + .14 * Math.sin(b * Math.PI) * (1 - b);
      ctx.save(); ctx.translate(fx, fy); ctx.scale(z, z); item(r, 0, 0, g.s); ctx.restore();
      if (k >= 1) { const nm = nameOf(r), c = COL[f] || COL.plain; ctx.textBaseline = 'middle';
        if (r.n > 1) { const s = '×' + r.n.toLocaleString(); ctx.font = `700 18px ${KAI}`; const w = ctx.measureText(s).width; ctx.fillStyle = 'rgba(12,6,3,.82)'; roundRect(x + g.s / 2 - w - 14, y + g.s / 2 - 25, w + 12, 22, 5); ctx.fill(); ctx.fillStyle = '#fff4dc'; ctx.textAlign = 'right'; ctx.fillText(s, x + g.s / 2 - 8, y + g.s / 2 - 13); }
        ctx.textAlign = 'center'; let z2 = 18; ctx.font = `600 ${z2}px ${KAI}`; while (z2 > 14 && ctx.measureText(nm).width > g.dx - 6) { z2--; ctx.font = `600 ${z2}px ${KAI}`; } ctx.fillStyle = c; ctx.fillText(nm, x, y + g.s / 2 + 15, g.dx - 4); } });
    if (!q.s1 && t >= T_LID + 160) { q.s1 = 1; xq('chest', 8, .9); } if (!q.s2 && t >= T_DROP) { q.s2 = 1; xq('chest', 7, .6); }
    q.land = landed;
    if (all) { const p = .5 + .5 * Math.sin(t / 190); ctx.save(); ctx.shadowColor = '#ffc24a'; ctx.shadowBlur = 14 + 12 * p; if (!(window.R882 && R882.btn && R882.btn(B_OK.x, B_OK.y, B_OK.w, B_OK.h, '全部收下', 'primary', { z: 22 }))) { ctx.fillStyle = '#b98a35'; roundRect(B_OK.x, B_OK.y, B_OK.w, B_OK.h, 12); ctx.fill(); ctx.font = `700 22px ${KAI}`; ctx.fillStyle = '#2c1907'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('全部收下', 640, B_OK.y + 26); } ctx.restore();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 30px ${KAI}`; ctx.fillStyle = '#e8c27a'; ctx.fillText('×', B_X.x + B_X.w / 2, B_X.y + B_X.h / 2); }
    ctx.restore();
  }
  const safe = () => { if (!P) return; try { paint(); } catch (e) { console.warn('R1252 gift', e); try { ctx.restore(); } catch (e2) {} } };
  // 问道录整页是在 HUD 里画的，比 S.overlay 晚：开着问道录时跟在 HUD 后头画，不然整个大框被它盖住（第一次真机录像就是这样，点得动、看不见）
  const inHud = () => { try { return S.hud && !(typeof battle !== 'undefined' && battle) && !dialog && !choice && !sysPanel; } catch (e) { return false; } };
  if (typeof drawMapHud === 'function') drawMapHud = (o => function () { const r = o.apply(this, arguments); if (P && inHud()) safe(); return r; })(drawMapHud);
  const ov = { draw() { if (!inHud()) safe(); } };
  let ate = false;
  window.addEventListener('pointerdown', e => { if (!P) return; e.stopImmediatePropagation(); e.preventDefault(); ate = true; let p; try { p = toLogical(e); } catch (er) { return; }
    const t = now() - P.t0; if (t < 350) return; if (t < tEnd()) { P.t0 = now() - tEnd(); P.s1 = P.s2 = 1; return; }   // 等不及：点一下全落好
    if (inR(p, { x: B_OK.x - 20, y: B_OK.y - 12, w: B_OK.w + 40, h: B_OK.h + 24 })) claim(); else if (inR(p, B_X)) { snd('ui_cancel', .5); shut('later'); } }, true);
  window.addEventListener('pointerup', e => { if (ate) { ate = false; e.stopImmediatePropagation(); try { input.tapped = null; } catch (er) {} } }, true);
  window.addEventListener('keydown', e => { if (!P) return; e.stopImmediatePropagation(); if (now() - P.t0 >= tEnd() && (e.key === 'Enter' || e.key === ' ')) claim(); }, true);

  // ---------- 行囊里：图标、「打开」按钮 ----------
  if (typeof itemIcon === 'function') itemIcon = (o => function (id, x, y, r) { const d = BOX[id]; if (!d) return o.apply(this, arguments); const m = im(d.icon) || im(d._art.closed); if (!m) return; const s = r * 2 / Math.max(m.naturalWidth, m.naturalHeight), w = m.naturalWidth * s, h = m.naturalHeight * s; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(m, x - w / 2, y - h / 2, w, h); ctx.restore(); })(itemIcon);
  let oR = null, oT = 0; const RAW = [236, 652, 140, 40];   // 「打开」按钮：跟乾坤袋左边「使用」同一个位置
  function hook() { if (!window.R1240MAT || !R1240MAT.show || R1240MAT._gb) return; R1240MAT._gb = 1; R1240MAT.show = (o => function (m, A) { const r = o.apply(this, arguments), id = m && m.sel; if (BOX[id] && has(id)) { A.action(RAW[0], RAW[1], RAW[2], '打开', () => open(id), true, true, RAW[3]);
    try { const T = A.C.getTransform(), k = W / A.C.canvas.width; oR = [(RAW[0] * T.a + T.e) * k, (RAW[1] * T.d + T.f) * k, RAW[2] * T.a * k, RAW[3] * T.d * k]; oT = now(); } catch (e) {} } return r; })(R1240MAT.show); }
  hook(); setTimeout(hook, 0); window.addEventListener('load', hook); setTimeout(hook, 3000);
  // 没有 R1240 那一页时走老界面的「使用」
  if (typeof useBtn === 'function') useBtn = (o => function (L) { const id = S.menu && S.menu.sel; if (BOX[id] && has(id)) return openR() ? { x: oR[0], y: oR[1], w: oR[2], h: oR[3] } : { x: L.body.x + L.body.w - 170, y: L.body.y + L.body.h - 92, w: 150, h: 56 }; return o.apply(this, arguments); })(useBtn);
  if (typeof useItemOn === 'function') useItemOn = (o => function (id) { if (BOX[id]) { void open(id); return; } return o.apply(this, arguments); })(useItemOn);
  const openR = () => now() - oT < 400 ? oR : null;

  // ---------- 手指带路 ----------
  let gd = false;
  async function guide(id) {
    if (gd || P || !has(id) || !window.SPOT || !window.SPOT_STEPS) return 'no'; gd = true; preload(rowsOf(id)); const d = BOX[id], K = SPOT_STEPS;
    const cellR = () => { try { const c = bagCells(menuLayout()).find(c => c.id === id); return c ? [c.x, c.y, c.w, c.h] : null; } catch (e) { return null; } };
    try {
      const r = await SPOT.run([
        { title: '打开问道录', text: '点右下角的「问道录」。', rect: () => S.menu ? null : K.BAG, done: () => !!S.menu },
        { title: '乾坤袋', text: '点左边的「乾坤袋」。', rect: () => K.tabR('乾坤袋'), done: () => K.isTab('乾坤袋') },
        { title: '找到' + d.name, text: () => cellR() ? '点一下「' + d.name + '」。' : '在「任务」这一类里，先点一下。', rect: () => cellR() || (window.R833 ? R833.locate(id) : null), done: () => !!P || (K.isTab('乾坤袋') && S.menu.sel === id && !!cellR()) },
        { title: '打开', text: '点「打开」。', rect: () => openR() || (() => { try { const b = useBtn(menuLayout()); return b ? [b.x, b.y, b.w, b.h] : null; } catch (e) { return null; } })(), done: () => !!P },
      ]);
      if (r === 'skip' && !P) { if (!has(id)) return 'claimed'; return await open(id); }
      while (P) await new Promise(q => setTimeout(q, 120)); return has(id) ? 'later' : 'claimed';
    } finally { gd = false; }
  }
  window.GIFTBOX = { define, grant, has, open, guide, rows: rowsOf, isOpen: id => !!P && (!id || P.id === id), guiding: () => gd, okR: () => P && now() - P.t0 >= tEnd() ? B_OK : null, BOX };
})();
