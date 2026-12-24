// ================= R1291 · 丹炉（作者 12-24 13:11 定的 1503 暗金黑漆；火会动、仙鹤开炉会动）=================
// 作者：「左边是丹方，点了之后可以看到所需的药材是什么」「不同的药方放几味药材是不一样的」「药材看我们底下的行囊药材有多少」。
// 左边一格一张丹方纸（越珍贵样子越不同），点一张 → 纸铺开在正中：要哪几味、要几份、包里有几份、炼出来是什么、管什么用；「照方摆药」一次放好，「开炉」出丹。
// 炉子左边放主药（君臣佐使，两到四味），右边放引药（一到三味，认五行）；底下一排是乾坤袋里的药材，这张方子要用的排在最前头，缺的灰着。
// 炼丹那一出（作者 12-24 14:29：「应该是那个炉火中中间转，然后呢开盖，然后再冒出丹药来」）：药材进炉、合盖 → 镜头推近，丹在火里转成形 → 仙鹤展翅开盖，丹药一颗颗冒出来 → 收进葫芦；点一下跳过。画：Codex R1145、R1148。
// 方子、几味、出几颗、扣药、加丹全在 r957/alchemy.js 里，这里只管画和点哪里。画：Codex R1136。关掉：网址加 ?r1291off（回到原来那页）。
(function () {
  'use strict';
  if (window.R1291 || !window.R957 || !window.R386_KIT || new URLSearchParams(location.search).has('r1291off')) return;
  const Z = window.R957, U = Z.U, { BR, NUM } = R386_KIT, V = '?v=4', DIR = 'r1291dan/', kit = () => window.R1290 && R1290.kit;
  const { RECIPES, HWX, WXN, RB, YN, ONE, BUF, cnt, avail, known, analyze } = Z;
  const WXC = { jin: '#ffe08a', mu: '#9fe88f', shui: '#9bd8ff', huo: '#ff9c78', tu: '#e8c48a' }, ROLE = ['君', '臣', '佐', '使'];
  // ---------- 位置（1280×720，照 R1136 的 layout.json）----------
  const SEAT = (n, x) => ({ m1: [286], m2: [244, 345], m3: [194, 295, 396], m4: [145, 245, 345, 445], g1: [286], g2: [228, 342], g3: [172, 286, 400] })[(x < 640 ? 'm' : 'g') + n].map(y => [x, y, 104, 88]), MX = 330, GX = 854;
  const REC = i => [31 + 131 * (i % 2), 150 + 131 * Math.floor(i / 2), 126, 126], HERB = i => [154 + 123 * i, 604, 111, 93];
  const RL = [77, 542, 46, 29], RR = [191, 542, 46, 29], HL = [76, 626, 50, 50], HR = [1155, 626, 50, 50], AUTO = [441, 519, 199, 56], CLR = [663, 519, 182, 56], OPEN = [996, 469, 265, 92], CLOSE = [1161, 5, 116, 58], HINT = [436, 492, 414, 24], TITLE = [540, 8, 199, 52];
  const SHEET = [388, 26, 504, 540], S1 = [441, 584, 199, 56], S2 = [663, 584, 182, 56];   // 铺开的那张丹方和底下两枚按钮
  const GO = '#ffda76', SE = '#ffea9b', DI = '#b29b78', NO = '#ff9883', INK = '#241305';
  // 丹方的珍贵（作者 12-24 13:38 挑的样子：长方一张，底下卷起来，有点旧）：1 麻绳旧纸、2 青绫、3 紫锦玉轴、4 暗金双轴、5 赤锦龙轴；没参悟的是残页
  const RARE = { peiyuan: 2, jifeng: 2, qingxin: 2, juling: 2, xunzhen: 2, dinghun: 2, huihun: 3, jingang: 3, bingxin: 3, shengling: 3, cuihun: 4, tianyuan: 4, tongxin: 4, jiuzhuan: 5 }, rare = r => known(r) ? RARE[r.id] || 1 : 'x';
  // ---------- 图 ----------
  const SMALL = ['bg', 'lu', 'shadow', 'aura', 'divider', 'main_empty', 'main_filled', 'main_missing', 'main_tag', 'guide_empty', 'guide_filled', 'guide_missing', 'guide_tag', 'recipe_n', 'recipe_s', 'recipe_d', 'herb_n', 'herb_s', 'herb_d', 'auto_n', 'auto_p', 'auto_d', 'clear_n', 'clear_p', 'clear_d', 'close_n', 'open_n', 'open_p', 'open_d', 'page_l', 'page_r', 'bag_l', 'bag_r', 'anim_fire', 'fang_1', 'fang_2', 'fang_3', 'fang_4', 'fang_5', 'fang_x'];
  const I = {}, one = async n => { if (I[n]) return; const im = new Image(); im.src = DIR + n + '.webp' + V; try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im); } catch (e) {} await im.decode(); I[n] = im; };
  const load = () => Promise.all(SMALL.map(one));
  // ---------- 炼丹那一出：镜头、炉子、火里的丹、冒出来的丹、葫芦 ----------
  const BIG = ['huoxuan', 'danpei', 'maodan', 'danhuan', 'hulu'], LU = [443, 72, 400, 438], WIN = [520, 298, 240, 102], MAO = [105, 29, 286, 240], GOURD = [866, 214, 164, 197];
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  function plan(L, n) { const T = { in: 500 + L * 70 }; T.shut = T.in + 300; T.spin = T.shut + 110; T.open = T.spin + 2350; T.pill = T.open + 430; T.hover = T.pill + (n - 1) * 130 + 620; T.take = T.hover + 520; T.last = T.take + (n - 1) * 85 + 430; T.end = T.last + (I.hulu ? 560 : 260); return T; }
  function cam(t, T) { const a = ease(seg(t, T.shut - 180, T.shut + 520)), b = ease(seg(t, T.open - 60, T.open + 480)), c = ease(seg(t, T.end - 420, T.end)); return { z: mix(mix(mix(1, 1.6, a) + .14 * seg(t, T.shut + 520, T.open), 1.1, b), 1, c), y: mix(352, 250, b), b, dark: ease(seg(t, 0, 420)) * (1 - c) }; }
  const pad = {}; function pan(k, w, h) { const c = pad[k] || (pad[k] = document.createElement('canvas')); if (c.width !== w) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g; }
  // 火里那颗丹：一团光浆转着收圆，再透出这味丹自己的颜色（只借颜色，光泽还是画上的）；拿炉口的形状一遮，就在炉子里头
  function pellet(F, t, T) { if (!I.danpei || !I.huoxuan || t < T.spin || t > T.open + 200) return; const k = t - T.spin, i = k < 1440 ? Math.floor(k / 90) : 16 + Math.floor((k - 1440) / 80) % 8, u = ease(seg(k, 950, 1650)), out = ease(seg(t, T.open - 60, T.open + 200)), y = 102 + Math.sin(k / 260) * 4 - out * 74, D = mix(176, 208, seg(k, 0, 1100));
    const b = pan('b', 160, 160), cut = () => b.drawImage(I.danpei, (i % 6) * 160, Math.floor(i / 6) * 160, 160, 160, 0, 0, 160, 160); cut();
    if (u > 0) { const q = kit().src(F.r.pill), im = q && R1240MAT.im(q[0]); if (im) { b.save(); b.globalCompositeOperation = 'color'; b.globalAlpha = u; b.translate(80, 80); b.rotate(k / 520); b.drawImage(im, q[1], q[2], q[3], q[4], -60, -60, 120, 120); b.restore(); b.save(); b.globalCompositeOperation = 'soft-light'; b.globalAlpha = u * .75; b.translate(80, 80); b.rotate(k / 520); b.drawImage(im, q[1], q[2], q[3], q[4], -52, -52, 104, 104); b.restore(); const v = ease(seg(k, 1500, 2150)); if (v > 0) { b.save(); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = v * .62; b.translate(80, 80); b.rotate(k / 520); b.drawImage(im, q[1], q[2], q[3], q[4], -49, -49, 98, 98); b.restore(); b.save(); b.globalCompositeOperation = 'soft-light'; b.globalAlpha = v * .8; cut(); b.restore(); } b.globalCompositeOperation = 'destination-in'; cut(); } }
    const w = pan('w', 480, 204); w.imageSmoothingQuality = 'high'; if (I.aura) { w.globalCompositeOperation = 'lighter'; w.globalAlpha = (.5 + .3 * u + .14 * Math.sin(k / 170)) * seg(k, 0, 300); w.drawImage(I.aura, 240 - 165, y - 114, 330, 228); w.globalCompositeOperation = 'source-over'; } w.globalAlpha = seg(k, 0, 180); w.drawImage(pad.b, 240 - D / 2, y - D / 2, D, D);
    w.globalAlpha = 1; w.globalCompositeOperation = 'destination-in'; w.drawImage(I.huoxuan, 0, 0, 480, 204, 0, 0, 480, 204); ctx.save(); ctx.globalAlpha *= 1 - out; ctx.drawImage(pad.w, WIN[0], WIN[1], WIN[2], WIN[3]); ctx.restore(); }
  function stove(now, F, t, T) { const smoke = () => frame(I.anim_smoke, Math.floor((now - P.bs) / 125) % 16, 4, 300, 202, [494, 62, 300, 202]), calm = () => frame(I.anim_fire, Math.floor((now - P.bf) / 83.33) % 16, 8, 240, 102, WIN);
    if (!F) { smoke(); put_(I.lu, LU); calm(); return; }
    // 盖子：先抬起来等药材进去，合上；丹成了整个打开，仙鹤张着翅膀等着，收完再合
    let fr = -1; const q = T.end - 480; if (t < T.shut) fr = t < T.in ? Math.min(7, Math.floor(t / 46)) : Math.max(0, 7 - Math.floor((t - T.in) / 40)); else if (t >= q) { fr = Math.min(23, 16 + Math.floor((t - q) / 60)); P.bf = now - 12 * 83.33; P.bs = now - 12 * 125; } else if (t >= T.open) { const k = t - T.open; fr = k < 660 ? Math.min(11, Math.floor(k / 55)) : 11 + [0, 1, 2, 3, 4, 3, 2, 1][Math.floor((k - 660) / 90) % 8]; }
    const busy = t >= T.shut && t < T.open; ctx.save(); if (busy) ctx.translate(Math.sin(t / 17) * mix(.2, 1.3, seg(t, T.spin, T.open)), 0);
    if (fr >= 0 && I.anim_open) frame(I.anim_open, fr, 6, 488, 528, [396, 0, 488, 528]); else { smoke(); put_(I.lu, LU); if (!I.huoxuan || t < T.shut + 260) calm(); }
    const h = I.huoxuan ? ease(seg(t, T.shut, T.shut + 260)) * (1 - ease(seg(t, T.open, T.open + 380))) : 0; if (h > 0) { ctx.save(); ctx.globalAlpha *= h; frame(I.huoxuan, Math.floor((t - T.shut) / 62.5) % 24, 4, 480, 204, WIN); ctx.restore(); } pellet(F, t, T); ctx.restore();
    if (I.maodan && t >= T.open + 260) { const m = Math.floor((t - T.open - 260) / 66); if (m < 24) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .5; frame(I.maodan, m, 6, MAO[2], MAO[3], [396 + MAO[0], MAO[1], MAO[2], MAO[3]]); ctx.restore(); } } }
  const put_ = (im, r) => { if (im) ctx.drawImage(im, r[0], r[1], r[2], r[3]); };
  const fan = n => Array.from({ length: n }, (_, i) => { const a = (n < 2 ? 0 : (i / (n - 1) - .5) * Math.min(150, (n - 1) * 29)) * Math.PI / 180; return [640 + 238 * Math.sin(a), 304 - 182 * Math.cos(a)]; });   // 围着仙鹤排成一道弧
  function pills(F, t, T, k) { for (let i = 0; i < F.n; i++) { const s = T.pill + i * 130, g = ease(seg(t, T.take + i * 85, T.take + i * 85 + 430)); if (t < s || g >= 1) continue; const [tx, ty] = F.at[i], e = seg(t, s, s + 620), q = 1 - Math.pow(1 - e, 3); let x = mix(640, tx, Math.pow(q, 1.5)), y = mix(262, ty, q) - Math.sin(Math.PI * e) * 34, D = mix(16, 68, q), ring = seg(t, s + 520, s + 800); if (e >= 1) y += Math.sin((t - s) / 330 + i) * 3.5;
      if (g > 0) { x = mix(x, F.to[0], g); y = mix(y, F.to[1], g) - Math.sin(Math.PI * g) * 58; D = mix(68, 22, g); ring *= 1 - g; }
      if (ring > 0 && I.danhuan) { ctx.save(); ctx.globalAlpha *= ring; ctx.globalCompositeOperation = 'lighter'; frame(I.danhuan, Math.floor(t / 83 + i * 3) % 12, 4, 200, 200, [x - 61, y + 25 - 89, 126, 126]); ctx.restore(); }
      k.pic(F.r.pill, [x - D / 2, y - D / 2, D, D]); } }
  function gourd(F, t, T) { if (!I.hulu) return; const a = ease(seg(t, T.hover - 260, T.hover + 200)) * (1 - ease(seg(t, T.end - 150, T.end))); if (a <= 0) return; const i = t < T.take ? Math.min(4, Math.floor((t - T.hover + 260) / 110)) : t < T.last ? 5 + Math.floor((t - T.take) / 80) % 8 : Math.min(19, 13 + Math.floor((t - T.last) / 62)), [x, y, w, h] = GOURD; ctx.save(); ctx.globalAlpha *= a; frame(I.hulu, i, 5, 200, 240, [x + (1 - a) * 40, y + Math.sin(t / 400) * 4, w, h]); ctx.restore(); }
  // ---------- 状态 ----------
  const P = { sheet: null, bf: 0, bs: 0, open: false, hide: false, t0: 0, lp: 0, hp: 0, fly: [], fire: null, press: null, taps: [], sayT: 0 };
  const snd = (n, v) => { try { playSnd(n, v || .7); } catch (e) {} }, wait = ms => new Promise(r => setTimeout(r, ms));
  const say = (t, bad) => { U.say = t || ''; P.bad = !!bad; P.sayT = performance.now(); };
  const list = () => RECIPES.filter(known).concat(RECIPES.filter(r => !known(r))), pages = () => Math.ceil(RECIPES.length / 6);
  const lay = r => ({ m: SEAT(r.main.length, MX), g: SEAT(YN(r), GX) });
  const needOf = r => { const n = {}; for (const id of r.main) n[id] = (n[id] || 0) + 1; return n; };
  const canMake = r => { const n = needOf(r); if (!known(r) || Object.keys(n).some(id => cnt(id) < n[id])) return false; if (!ONE.has(r.id)) return true; let k = 0; for (const id of Z.bagHerbs()) if (HWX[id] === r.yin) k += cnt(id) - (n[id] || 0); return k >= YN(r); };
  // 底下那排：这张方子的主药（缺的也摆着）→ 能当引药的 → 别的
  function strip(r) { const bag = Z.bagHerbs(), main = r && known(r) ? [...new Set(r.main)] : [], yin = r && known(r) ? bag.filter(id => !main.includes(id) && HWX[id] === r.yin).sort((a, b) => (Z.COMMON.includes(b) ? 1 : 0) - (Z.COMMON.includes(a) ? 1 : 0) || cnt(b) - cnt(a)) : []; return [...main, ...yin, ...bag.filter(id => !main.includes(id) && !yin.includes(id))]; }
  const where = id => { const d = String((ITEM_DB[id] || {}).desc || ''), k = d.indexOf('】'); return (k > 0 ? d.slice(k + 1) : '').replace(/[。；].*$/, '').trim(); };
  // 丹药管什么用：两行短话
  function eff(r) { const p = ITEM_DB[r.pill] || {}, b = p.buf && BUF[p.buf]; if (b) return ['接下来' + (b[3] === 5 ? '五' : '三') + '场战斗', b[2]]; if (p.use === 'revive' || p.revive) return ['救起倒下的同伴', '恢复三成气血'];
    if (p.use === 'exp') return ['增长修为', '每颗涨当级的 15%']; const L = [], big = (n, t, z) => n >= 9999 ? t + '回满' : n >= z ? t + '几乎回满' : t + ' +' + n; if (p.hp) L.push(big(p.hp, '气血', 3000)); if (p.mp) L.push(big(p.mp, '灵力', 600)); if (L.length) return L; const k = kit(); return k.wrap(k.effect(p), 226, 20).slice(0, 2); }
  // ---------- 画 ----------
  const frame = (im, i, cols, w, h, r) => { if (im) ctx.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h, r[0], r[1], r[2], r[3]); };
  const down = n => P.press && P.press.n === n && performance.now() - P.press.t < 160;
  function draw() { if (!P.open || !I.bg) return; const k = kit(), now = performance.now(), { put, txt, num, pic, segs } = k, r = RB(U.rid), ok = r && known(r), a = analyze(), F = P.fire, t = F ? now - F.t0 : 0, C = F && cam(t, F.T), dk = F ? C.dark : 0, zoom = () => { ctx.save(); if (F) { ctx.translate(640, C.y); ctx.scale(C.z, C.z); ctx.translate(-640, -C.y); } };
    ctx.save(); try { ctx.globalAlpha *= Math.min(1, (now - P.t0) / 240); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.shadowColor = 'transparent'; zoom(); put(I.bg, [0, 0, 1280, 720]); put(I.shadow, [443, 474, 400, 48]); stove(now, F, t, F && F.T);
      ctx.save(); ctx.globalAlpha *= 1 - dk; txt('丹 炉', TITLE, 46, GO, { f: BR(), wt: 400 }); ctx.restore();
      // 左边：丹方
      txt('丹 方', [44, 84, 225, 50], 42, GO, { f: BR(), wt: 400 }); put(I.divider, [29, 137, 259, 12]); const L = list(), pg = pages(); P.lp = Math.max(0, Math.min(pg - 1, P.lp));
      L.slice(P.lp * 6, P.lp * 6 + 6).forEach((q, i) => { const [x, y, w, h] = REC(i), kn = known(q), on = q.id === U.rid; put(I[on ? 'recipe_s' : kn ? 'recipe_n' : 'recipe_d'], [x, y, w, h]); fang(rare(q), [x + 22, y + 7, 82, 84], !kn); txt(kn ? ITEM_DB[q.pill].name : '未参悟', [x + 9, y + 86, 108, 30], kn ? 25 : 20, kn ? canMake(q) ? '#c4f29a' : on ? SE : GO : DI, { f: BR(), wt: 400 }); });   // 药够、能炼的，名字是绿的
      ctx.save(); if (!P.lp) ctx.globalAlpha *= .4; put(I.page_l, RL); ctx.restore(); ctx.save(); if (P.lp >= pg - 1) ctx.globalAlpha *= .4; put(I.page_r, RR); ctx.restore(); num((P.lp + 1) + ' / ' + pg, [125, 542, 64, 28], 20, GO, 'center');
      // 右边：炼出来的是什么
      ctx.save(); ctx.globalAlpha *= .8 + .2 * Math.sin(now / 700); put(I.aura, [1004, 97, 247, 171]); ctx.restore();
      if (r) { if (ok) pic(r.pill, [1060, 118 + Math.sin(now / 900) * 3, 134, 134]); else fang('x', [1067, 116, 120, 138], true); txt(ok ? ITEM_DB[r.pill].name : '未参悟', [1004, 266, 245, 52], 42, GO, { f: BR(), wt: 400 }); if (ok && cnt(r.pill)) txt('已有 ' + cnt(r.pill), [1160, 246, 88, 22], 17, '#f0d5b0', { a: 'right' }); }
      for (const y of [321, 410]) put(I.divider, [1004, y, 247, 12]);
      if (r) { const E = ok ? eff(r) : k.wrap(r.src, 236, 21).slice(0, 2), y0 = E.length > 1 ? 337 : 354; E.forEach((s, i) => txt(s, [1007, y0 + i * 35, 241, 34], 23, '#ffe6ae')); const full = ONE.has(r.id) ? 1 : r.main.length + YN(r), less = ok && a.ok && !ONE.has(r.id) && a.n < full; txt(ok ? (ONE.has(r.id) ? '一炉只出 1 颗' : less ? '引药不全，出 ' + a.n + ' 颗' : '这一炉出 ' + full + ' 颗') : '从这里得到丹方', [1009, 423, 237, 39], ok ? 24 : 21, less ? NO : GO); }
      const go = ok && a.ok && !F; put(I[!go ? 'open_d' : down('open') ? 'open_p' : 'open_n'], OPEN); txt('开 炉', [1003, 472 + (down('open') ? 2 : 0), 251, 86], 48, go ? INK : '#d9cfb8', { f: BR(), wt: 400, light: go ? 2 : 0 }); put(I.close_n, CLOSE); txt('关 闭', [1168, 8, 102, 52], 27, GO, { f: BR(), wt: 400 });
      ctx.save(); ctx.globalAlpha *= 1 - dk;   // 炼丹时两边的格子和按钮退下去
      // 炉子两边：主药、引药
      if (ok) { const G = lay(r), need = needOf(r), busy = new Set(P.fly.filter(f => now < f.t0 + f.d && f.to >= 0).map(f => f.to)); G.m.forEach((q, i) => seat(q, i, r, need, busy.has(i) || F, k)); G.g.forEach((q, i) => seat(q, 4 + i, r, need, busy.has(4 + i) || F, k)); }
      put(I[!ok || F ? 'auto_d' : down('auto') ? 'auto_p' : 'auto_n'], AUTO); txt('照方摆药', [448, 522 + (down('auto') ? 2 : 0), 185, 50], 26, ok && !F ? GO : DI, { f: BR(), wt: 400 }); const any = U.slots.some(Boolean) && !F; put(I[!any ? 'clear_d' : down('clear') ? 'clear_p' : 'clear_n'], CLR); txt('清 空', [670, 522 + (down('clear') ? 2 : 0), 168, 50], 26, any ? GO : DI, { f: BR(), wt: 400 }); ctx.restore();
      // 底下：乾坤袋里的药材
      const H = strip(r), hp = Math.max(1, Math.ceil(H.length / 8)); P.hp = Math.max(0, Math.min(hp - 1, P.hp)); H.slice(P.hp * 8, P.hp * 8 + 8).forEach((id, i) => { const [x, y, w, h] = HERB(i), n = F ? cnt(id) : avail(id), use = ok && (r.main.includes(id) || HWX[id] === r.yin); put(I[n <= 0 ? 'herb_d' : use ? 'herb_s' : 'herb_n'], [x, y, w, h]); pic(id, [x + 22, y + 8, 68, 54], n <= 0); txt(WXN[HWX[id]], [x + 10, y + 8, 22, 22], 17, WXC[HWX[id]]); txt(ITEM_DB[id].name, [x + 10, y + 62, 62, 19], 15, n > 0 ? '#ffe6ae' : DI, { a: 'left' }); if (cnt(id)) num(n, [x + 66, y + 59, 36, 22], 20, n > 0 ? GO : NO, 'right'); else txt('缺', [x + 74, y + 59, 27, 22], 18, NO, { a: 'right' }); });
      if (!H.length) txt('乾坤袋里还没有药材，丹药铺有卖', [319, 630, 642, 44], 22, '#ffe6ae');
      if (hp > 1) { ctx.save(); if (!P.hp) ctx.globalAlpha *= .35; put(I.bag_l, HL); ctx.restore(); ctx.save(); if (P.hp >= hp - 1) ctx.globalAlpha *= .35; put(I.bag_r, HR); ctx.restore(); }
      const tip = U.say || (F || P.sheet ? '' : ok ? a.ok ? '摆好了，可以开炉' : '点下面的药材就能放进去，点格子拿出来' : r && cnt(r.fang) ? '乾坤袋里有这张丹方，去点「使用」参悟' : ''); if (tip) txt(tip, HINT, 19, P.bad && U.say ? NO : U.say ? SE : '#e9cf9c');
      ctx.restore();
      if (F) { const g = ctx.createRadialGradient(640, mix(352, 268, C.b), mix(190, 285, C.b), 640, mix(352, 268, C.b), mix(460, 610, C.b)); g.addColorStop(0, 'rgba(8,4,1,0)'); g.addColorStop(1, 'rgba(8,4,1,.95)'); ctx.save(); ctx.globalAlpha *= dk; ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); }
      // 飞着的药材、冒出来的丹
      P.fly = P.fly.filter(f => now < f.t0 + f.d); if (P.sheet) sheet(now, k); zoom(); if (F) { gourd(F, t, F.T); pills(F, t, F.T, k); } for (const f of P.fly) { const t = Math.max(0, (now - f.t0) / f.d); if (now < f.t0) { if (f.to < 0 && !f.z) pic(f.id, [f.a[0] - 25, f.a[1] - 25, 50, 50]); continue; } const e = t * t * (3 - 2 * t), z = f.z ? f.z[0] + (f.z[1] - f.z[0]) * Math.min(1, t * 1.6) : 25 * (f.to < 0 ? 1 - .55 * t : 1.15 - .15 * t), x = f.a[0] + (f.b[0] - f.a[0]) * e, y = f.a[1] + (f.b[1] - f.a[1]) * e - Math.sin(Math.PI * t) * f.h; ctx.save(); if (f.to < 0 && t > .8) ctx.globalAlpha *= (1 - t) / .2; pic(f.id, [x - z, y - z, z * 2, z * 2]); ctx.restore(); } ctx.restore();
      if (F) { ctx.save(); ctx.globalAlpha *= .8 * seg(t, 500, 900) * dk; txt('点一下跳过', [1030, 680, 222, 26], 18, '#d9c08c', { a: 'right' }); ctx.restore(); }
    } finally { ctx.restore(); } }
  function seat([x, y, w, h], i, r, need, hold, k) { const main = i < 4, id = main ? r.main[i] : null, v = hold ? null : U.slots[i], { put, txt, pic, num } = k, fam = main ? 'main_' : 'guide_';
    const good = v && (main ? r.main.includes(v) : HWX[v] === r.yin), lack = !v && !hold && (main ? cnt(id) < need[id] : !Z.bagHerbs().some(q => HWX[q] === r.yin && avail(q) > 0));
    put(I[fam + (v ? good ? 'filled' : 'missing' : lack ? 'missing' : 'empty')], [x, y, w, h]); const nm = s => txt(s, [x + 21, y + 57, 62, 19], 15, v ? good ? SE : NO : lack ? NO : '#e6cf9c');
    if (v) { pic(v, [x + 26, y + 11, 52, 46]); nm(ITEM_DB[v].name); }
    else if (main) { ctx.save(); ctx.globalAlpha *= .42; pic(id, [x + 26, y + 11, 52, 46]); ctx.restore(); nm(ITEM_DB[id].name); num(cnt(id), [x + 60, y + 40, 24, 18], 15, lack ? NO : GO, 'right'); }
    else { txt(WXN[r.yin], [x + 32, y + 12, 40, 44], 34, WXC[r.yin], { f: BR(), wt: 400 }); nm(lack ? '没有' + WXN[r.yin] + '药' : WXN[r.yin] + '性药'); }
    put(I[main ? 'main_tag' : 'guide_tag'], [x + 24, y - 17, 56, 28]); txt(main ? ROLE[i] : '引', [x + 34, y - 14, 36, 22], 20, INK, { light: 2, f: BR(), wt: 400 }); }
  function fang(n, [x, y, w, h], dim) { const im = I['fang_' + n]; if (!im) return; const z = Math.min(w / im.width, h / im.height), a = im.width * z, b = im.height * z; ctx.save(); if (dim) ctx.globalAlpha *= .8; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3; ctx.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); ctx.restore(); }
  // 铺开的丹方：从上往下打开，底下那道卷边跟着往下走
  // 每种纸能写字的地方（照 R1140 的说明，560×600 图里的 x、y、宽、高）
  const PEN = ['#38200c', '#7a4c1e', '#b0301a'], PAGE = { 1: [65, 75, 430, 390], 2: [65, 75, 430, 400], 3: [73, 68, 414, 390], 4: [79, 101, 402, 381], 5: [79, 112, 402, 384], x: [69, 105, 422, 382] };
  function sheet(now, k) { const s = P.sheet, r = RB(s.id), q = rare(r), im = I['juan_' + q]; if (!r) return; const { txt, pic, put } = k, D = 320; let u = Math.min(1, (now - s.t0) / D); if (s.out) u = Math.max(0, 1 - (now - s.out) / 190); u = 1 - (1 - u) * (1 - u);
    ctx.save(); ctx.globalAlpha *= .6 * Math.min(1, u * 1.6); ctx.fillStyle = '#080402'; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); if (s.out && now - s.out > 190) { P.sheet = null; return; } if (!im) return;
    // 上半张纸不动，底下那卷往下滚
    const [X, Y, W, H] = SHEET, foot = 104, vis = Math.max(foot + 40, H * u), z = im.height / H; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10; ctx.drawImage(im, 0, 0, im.width, (vis - foot) * z, X, Y, W, vis - foot); ctx.shadowColor = 'transparent'; ctx.drawImage(im, 0, (H - foot) * z, im.width, foot * z, X, Y + vis - foot, W, foot); ctx.restore();
    const g = W / 560, B = PAGE[q].map(v => v * g), x0 = X + B[0], x1 = x0 + B[2], mw = B[2], yb = Y + B[1] + B[3]; let y = Y + B[1];
    ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, Math.max(0, vis - foot + 6)); ctx.clip(); const [c1, c2, c3] = PEN, t = (s2, R, z2, c, a, f) => txt(s2, R, z2, c, { light: 2, a: a || 'center', ...(f ? { f: BR(), wt: 400 } : {}) }), ok = known(r);
    if (!ok) { t('残 页', [x0, y, mw, 58], 46, c1, 0, 1); y += 78; for (const l of ['字迹糊了，看不全', '找到整张丹方才能参悟']) { t(l, [x0, y, mw, 34], 24, c1); y += 37; } y += 16; t('这张方子在', [x0, y, mw, 30], 21, c2); y += 33; for (const l of k.wrap(r.src, mw - 20, 23).slice(0, 3)) { t(l, [x0, y, mw, 32], 23, c1); y += 33; } }
    else { t(ITEM_DB[r.pill].name, [x0, y, mw, 54], 46, c1, 0, 1); y += 60; const need = needOf(r), R0 = [...new Set(r.main)].map((id, i) => [ROLE[r.main.indexOf(id)], id, ITEM_DB[id].name, need[id], cnt(id)]), yc = Z.bagHerbs().filter(id => HWX[id] === r.yin).reduce((n, id) => n + Math.max(0, cnt(id) - (need[id] || 0)), 0); R0.push(['引', null, WXN[r.yin] + '性药材，哪味都行', YN(r), yc]); const st = Math.min(54, (yb - y - 72) / R0.length);
      for (const [ro, id, nm, n, h] of R0) { t(ro, [x0 + 2, y, 34, st], 27, c2, 0, 1); if (id) pic(id, [x0 + 40, y + 2, 48, st - 4]); t(nm, [x0 + (id ? 96 : 44), y, id ? 142 : 196, st], id ? 25 : 21, c1, 'left'); t('要' + n, [x1 - 122, y, 44, st], 21, c2); t('有' + h, [x1 - 68, y, 68, st], 22, h >= n ? c1 : c3, 'left'); y += st; }
      y = yb - 66; const E = eff(r); t(E.join('，'), [x0, y, mw, 32], 22, c1); y += 32; t(ONE.has(r.id) ? '一炉只出一颗' : '一炉出 ' + (r.main.length + YN(r)) + ' 颗', [x0, y, mw, 32], 22, c1); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= u; put(I[!ok ? 'auto_d' : down('auto') ? 'auto_p' : 'auto_n'], S1); txt('照方摆药', [S1[0] + 7, S1[1] + 3, 185, 50], 26, ok ? GO : DI, { f: BR(), wt: 400 }); put(I[down('shut') ? 'clear_p' : 'clear_n'], S2); txt('收 起', [S2[0] + 7, S2[1] + 3, 168, 50], 26, GO, { f: BR(), wt: 400 }); ctx.restore(); }
  function spread(q) { P.sheet = { id: q.id, t0: performance.now() }; const n = 'juan_' + rare(q); for (const x in I) if (/^juan_/.test(x) && x !== n) delete I[x]; one(n).then(() => { if (P.sheet && P.sheet.id === q.id) P.sheet.t0 = performance.now(); }).catch(() => { P.sheet = null; }); snd('ui_open', .5); }
  // ---------- 点 ----------
  const mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2 - 4];
  const seatOf = (r, i) => { const G = lay(r); return i < 4 ? G.m[i] : G.g[i - 4]; };
  const from = (r, id) => { const i = strip(r).slice(P.hp * 8, P.hp * 8 + 8).indexOf(id); return i < 0 ? [640, 650] : mid(HERB(i)); };
  function pick(q) { if (U.rid === q.id) return; U.rid = q.id; U.slots.fill(null); P.hp = 0; P.fly = []; say(''); }
  function putHerb(r, id) { if (!cnt(id)) { const w = where(id); say(ITEM_DB[id].name + (w ? '：' + w : ' 还没有'), 1); snd('ui_cancel'); return; } if (avail(id) <= 0) { say(ITEM_DB[id].name + ' 都放进去了'); snd('ui_cancel'); return; }
    const have = U.slots.slice(0, 4).filter(s => s === id).length, want = r.main.filter(m => m === id).length; let i = -1; if (have < want) { i = r.main.findIndex((m, j) => m === id && !U.slots[j]); if (i < 0) i = r.main.findIndex((m, j) => !U.slots[j]); }
    if (i < 0 && HWX[id] === r.yin) { const y = Array.from({ length: YN(r) }, (_, j) => 4 + j).find(j => !U.slots[j]); if (y != null) i = y; }
    if (i < 0) { say(HWX[id] === r.yin ? '格子都放满了，点格子可以拿出来' : want ? ITEM_DB[id].name + ' 放够了，引药要' + WXN[r.yin] + '性的' : ITEM_DB[id].name + '是' + WXN[HWX[id]] + '性，这张方子用不上', 1); snd('ui_cancel'); return; }
    const a = from(r, id); U.slots[i] = id; P.fly.push({ id, to: i, a, b: mid(seatOf(r, i)), t0: performance.now(), d: 300, h: 40 }); say(''); snd('ui_click'); }
  async function fire(r) { const a = analyze(); if (!a.ok) { say(a.why, 1); snd('ui_cancel'); return; } const L = U.slots.map((id, i) => [id, i]).filter(q => q[0]); say('');
    P.fire = { t0: performance.now() + 1e9, r, n: 0, T: plan(0, 1), at: [], to: [0, 0] }; try { await Promise.race([Promise.all(BIG.concat('anim_open', 'anim_smoke').map(n => one(n).catch(() => {}))), wait(1800)]);   // 开页时就在后台取了，这里一般不用等
      const R = Z.startFire(a, true); U.phase = 'board'; U.res = null;   // 药先扣、丹先进乾坤袋：演到一半跳过也不会少
      const t0 = performance.now(), n = Math.min(7, R.n), T = plan(L.length, n); P.fly = L.map(([id, i], m) => ({ id, to: -1, a: mid(seatOf(r, i)), b: [640, 240], t0: t0 + 150 + m * 70, d: 470, h: 96 }));
      P.fire = { t0, r, n, T, at: fan(n), to: I.hulu ? [GOURD[0] + GOURD[2] / 2, GOURD[1] + 40] : [1127, 188], skip: 0 };
      const Q = [[60, 'sfx_buff', .5], [T.in + 240, 'sfx_rock', .3], [T.spin, 'sfx_charge', .55], [T.spin + 1500, 'sfx_heal', .4], [T.open, 'sfx_wind', .5], [T.pill, 'jingle_win', .7], [T.take, 'ui_confirm', .5], [T.last, 'ui_click', .6]];
      for (;;) { await nextFrame(); const t = performance.now() - t0; while (Q.length && t >= Q[0][0]) { const q = Q.shift(); snd(q[1], q[2]); } if (P.fire.skip && t < T.pill) snd('jingle_win', .7); if (P.fire.skip || t >= T.end) break; }
      P.fire = null; P.fly = []; await got(R); }
    finally { P.fire = null; P.fly = []; } }
  // 获得框要压在丹炉页上面：和商店同一个做法
  async function got(R) { if (!window.itemGet) return; const it = ITEM_DB[R.pill]; P.hide = true; const li = S.overlay.indexOf(layer); if (li >= 0) S.overlay.splice(li, 1); const gi = S.overlay.findIndex(o => o && o.draw && /IG\.items|itemget_frame/.test(String(o.draw))); if (gi >= 0) S.overlay.splice(gi, 0, layer);
    try { input.tapped = null; } catch (e) {} try { await itemGet([{ icon: 'item:' + R.pill, id: R.pill, name: it.name, count: '×' + R.n, desc: it.desc || '' }], '丹成'); } catch (e) {}
    { const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); } if (P.open) S.overlay.push(layer); P.hide = false; P.taps.length = 0; try { input.tapped = null; } catch (e) {} }
  function autoPut(r, now) { const H0 = P.hp, src = {}; for (const id of strip(r)) src[id] = from(r, id); Z.fill(); P.hp = H0; P.bad = /^还缺/.test(U.say); P.sayT = now; P.fly = U.slots.map((id, i) => id && { id, to: i, a: src[id] || [640, 650], b: mid(seatOf(r, i)), t0: now + i * 45, d: 330, h: 46 }).filter(Boolean); }
  async function tap(p) { const { hit } = kit(), r = RB(U.rid), ok = r && known(r), now = performance.now(), press = n => { P.press = { n, t: now }; };
    if (P.sheet) { if (P.sheet.out) return; if (ok && hit(p, S1, 6)) { press('auto'); P.sheet.out = now; snd('ui_click'); autoPut(r, now + 160); return; } if (hit(p, S2, 6)) press('shut'); else if (hit(p, SHEET)) return; P.sheet.out = now; snd('ui_click'); return; }
    if (hit(p, CLOSE, 8)) return true;
    if (hit(p, RL, 12)) { if (P.lp > 0) { P.lp--; snd('ui_click'); } return; } if (hit(p, RR, 12)) { if (P.lp < pages() - 1) { P.lp++; snd('ui_click'); } return; }
    { const L = list().slice(P.lp * 6, P.lp * 6 + 6), i = L.findIndex((q, i) => hit(p, REC(i), 3)); if (i >= 0) { pick(L[i]); spread(L[i]); return; } }
    if (hit(p, OPEN, 4)) { press('open'); if (!ok) { say('这张丹方还没参悟', 1); snd('ui_cancel'); return; } await fire(r); return; }
    if (!ok) return;
    if (hit(p, AUTO, 5)) { press('auto'); autoPut(r, now); return; }
    if (hit(p, CLR, 5)) { press('clear'); if (U.slots.some(Boolean)) { U.slots.fill(null); P.fly = []; say(''); snd('ui_click'); } return; }
    const H = strip(r), hp = Math.max(1, Math.ceil(H.length / 8)); if (hit(p, HL, 8)) { if (P.hp > 0) { P.hp--; snd('ui_click'); } return; } if (hit(p, HR, 8)) { if (P.hp < hp - 1) { P.hp++; snd('ui_click'); } return; }
    { const id = H.slice(P.hp * 8, P.hp * 8 + 8).find((q, i) => hit(p, HERB(i), 2)); if (id) { putHerb(r, id); return; } }
    const G = lay(r), at = [...G.m.map((q, i) => [q, i]), ...G.g.map((q, i) => [q, 4 + i])].find(([q]) => hit(p, q, 2)); if (!at) return; const i = at[1];
    if (U.slots[i]) { say(''); U.slots[i] = null; snd('ui_click'); } else if (i < 4) { const id = r.main[i]; if (cnt(id) && avail(id) > 0) putHerb(r, id); else putHerb(r, id); } else { say('引药：' + WXN[r.yin] + '性的药材都行' + (ONE.has(r.id) ? '，要配齐' : '，少一味少出一颗')); snd('ui_click'); } }
  // ---------- 开、关 ----------
  const layer = { draw() { try { draw(); } catch (e) { console.warn('R1291', e); } } };
  try { cv.addEventListener('pointerdown', e => { if (!P.open || P.hide) return; e.stopImmediatePropagation(); e.preventDefault(); if (!P.fire) P.taps.push(toLogical(e)); else if (performance.now() - P.fire.t0 > 350) P.fire.skip = 1; try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}
  async function open() { if (P.open || P.busy || (typeof battle !== 'undefined' && battle)) return; P.busy = 1; const lock0 = world.locked, hud0 = S.hud; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    try { const g = Z.autoLearn(); await load(); for (const n of ['anim_smoke', 'anim_open', ...BIG]) one(n).catch(() => {}); S.hud = false; if (!U.rid || !known(RB(U.rid))) U.rid = (RECIPES.find(known) || RECIPES[0]).id; U.slots.fill(null); U.phase = 'board'; U.res = null; P.lp = Math.floor(list().findIndex(r => r.id === U.rid) / 6); Object.assign(P, { sheet: null, bf: 0, bs: 0, open: true, hide: false, t0: performance.now(), hp: 0, fly: [], fire: null, press: null, taps: [] }); say(g.length ? '参悟了乾坤袋里的丹方：' + g.join('、') : ''); S.overlay.push(layer); snd('ui_open');
      for (;;) { await nextFrame(); const p = P.taps.shift(); if (p && await tap(p)) break; } }
    finally { P.open = false; P.busy = 0; P.sheet = null; for (const x in I) if (/^juan_/.test(x)) delete I[x]; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = lock0; S.hud = hud0; for (const n of ['anim_smoke', 'anim_open', ...BIG]) delete I[n]; for (const n in pad) delete pad[n]; try { input.tapped = null; } catch (e) {} snd('ui_click'); } }
  window.R1291 = { plan, fire, on: () => !!kit(), open, P, strip, list, R: { AUTO, CLR, OPEN, CLOSE, RL, RR, HL, HR, S1, S2, SHEET }, REC, HERB, SEAT, lay };
})();
