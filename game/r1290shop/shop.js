// ================= R1290 · 每间铺子各有样子（作者 12-24）=================
// 作者：「杂货铺看起来太单调了，不是颜色单调，是界面单调……各个商铺都要」；看过概念图：「唯一像（游戏界面）的就是一四五一了」＝符阵坊这张：深色说明板＋六个发光的货格。
// 先换符阵坊一间；杂货铺、丹药铺照这个路子重画中，画好按同一份写法加进 L.js。别的铺子照旧走 r779_shop.js。
// 只管画和点哪里；货、价钱、扣款、回购、确认全在 r402_shop.js 里，一行没动。接在 R778 那个换皮口子上。关掉：网址加 ?r1290off
(function () {
  'use strict';
  if (window.R1290 || new URLSearchParams(location.search).has('r1290off') || !window.R778 || !window.R1290L || !window.R386_KIT) return;
  const LL = window.R1290L, { KAI, BR, NUM, D } = R386_KIT, V = '?v=1', DIR = 'r1290shop/', old = { prepare: R778.prepare, draw: R778.draw, tap: R778.tap };
  const KEYS = ['atk', 'def', 'maxhp', 'maxmp', 'spd', 'baseHeal'];
  const kindOf = (title, who) => { const s = String(title || '') + ' ' + String(who || ''); return /兵甲|兵器|铁匠|玄兵|剑器/.test(s) ? 'bing' : /丹|药|百草|灵草/.test(s) ? 'dan' : /典籍|技能书/.test(s) ? 'ji' : /符|阵/.test(s) ? 'fu' : 'za'; };
  // ---------- 图 ----------
  const NAMES = ['bg', 'tag_n', 'tag_s', 'tag_d', 'mode_n', 'mode_s', 'tab_n', 'tab_s', 'sq_n', 'sq_p', 'sq_d', 'max_n', 'max_p', 'buy_n', 'buy_p', 'buy_d', 'close_n', 'close_p', 'coin_bar', 'page_l', 'page_r', 'sel'];
  const IM = {};
  async function load(k) { const L = LL[k], I = IM[k] || (IM[k] = {}), fs = {}; for (const n of NAMES) fs[n] = L.dir + n + '.webp'; if (L.anim) fs.anim = L.dir + L.anim.f; if (L.plate) fs.plate = L.dir + 'title.webp'; if (L.racks) for (const q in L.racks) fs['rack_' + q] = L.dir + L.racks[q].f; if (L.slots[0].shadow || L.de.shadow) fs.shadow = L.dir + 'shadow.webp'; if (L.de.div) fs.div = L.dir + 'divider.webp'; fs.coin = L.coin || (k === 'bing' ? 'dan/coin.webp' : L.dir + 'coin.webp');
    await Promise.all(Object.keys(fs).map(async n => { if (I[n]) return; const im = new Image(); im.src = DIR + fs[n] + V; try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im); } catch (e) {} await im.decode(); I[n] = im; }));
    for (const o in IM) if (o !== k) delete IM[o];   // 只留眼前这间的图
    return I; }
  async function prepare(title, who) { const k = kindOf(title, who); if (!LL[k]) return old.prepare(title, who); try { await load(k); return 'n:' + k; } catch (e) { console.warn('R1290 铺子的图没到，用原来的柜台', e); return old.prepare(title, who); } }
  // ---------- 小工具 ----------
  const hit = (p, r, d = 0) => !!r && p.x >= r[0] - d && p.x < r[0] + r[2] + d && p.y >= r[1] - d && p.y < r[1] + r[3] + d;
  // 横着三段拉：两头的角花不变形
  function plate(im, r, cap = 16) { if (!im) return; const [x, y, w, h] = r, z = h / im.height, c = Math.min(cap, im.width / 2 - 1), cw = c * z;
    if (Math.abs(w - im.width * z) < 3 || w < cw * 2 + 2) { ctx.drawImage(im, x, y, w, h); return; }
    ctx.drawImage(im, 0, 0, c, im.height, x, y, cw, h); ctx.drawImage(im, c, 0, im.width - 2 * c, im.height, x + cw, y, w - 2 * cw, h); ctx.drawImage(im, im.width - c, 0, c, im.height, x + w - cw, y, cw, h); }
  function shade(light) { if (light) { ctx.shadowColor = 'rgba(255,240,200,.55)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = .8; } else { ctx.shadowColor = 'rgba(13,3,0,.95)'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1.2; } }
  function txt(s, r, z, c, o = {}) { s = String(s); if (!s) return 0; const f = o.f || KAI(), wt = o.wt || 600; let k = z; ctx.font = `${wt} ${k}px ${f}`; let m = ctx.measureText(s).width; if (m > r[2]) { k = Math.max(11, k * r[2] / m); ctx.font = `${wt} ${k}px ${f}`; m = Math.min(r[2], ctx.measureText(s).width); }
    const a = o.a || 'center'; ctx.save(); ctx.textAlign = a; ctx.textBaseline = 'middle'; shade(o.light); ctx.fillStyle = c; ctx.fillText(s, a === 'center' ? r[0] + r[2] / 2 : a === 'right' ? r[0] + r[2] : r[0], r[1] + r[3] / 2 + 1, r[2] + 2); ctx.restore(); return m; }
  // 一行里几段不同颜色，整行居中或靠左
  function segs(L, r, z, a, light) { ctx.font = `600 ${z}px ${KAI()}`; let w = L.reduce((s, q) => s + ctx.measureText(q[0]).width, 0), k = 1; if (w > r[2]) k = r[2] / w; const zz = z * k; ctx.font = `600 ${zz}px ${KAI()}`; w *= k; let x = a === 'center' ? r[0] + (r[2] - w) / 2 : r[0]; ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; shade(light); for (const [s, c] of L) { ctx.fillStyle = c; ctx.fillText(s, x, r[1] + r[3] / 2 + 1); x += ctx.measureText(s).width; } ctx.restore(); }
  function wrap(s, w, z) { ctx.font = `600 ${z}px ${KAI()}`; const L = []; let l = ''; for (const c of String(s).replace(/\s+/g, ' ').match(/[0-9.%+~～\-]+|[\s\S]/g) || []) { if (ctx.measureText(l + c).width > w && l && !/^[，。、；：！？）》」]/.test(c)) { L.push(l); l = c.trim() ? c : ''; } else l += c; } if (l) L.push(l); return L; }
  // ---------- 货的图：用行囊同一套图标，去掉透明边，按货位放稳 ----------
  const HOW = id => { const it = ITEM_DB[id] || {}; return it.slot === 'weapon' && it.wtype !== 'quan' ? 'w' : it.slot === 'armor' ? 'a' : 's'; };
  const src = id => { const P = window.R1240MAT && R1240MAT.PIC; if (!P) return null; const it = ITEM_DB[id] || {}, fg = ((S.hero || {}).fg || {})[id]; let b = null; try { b = GEAR6.baseOf(id); } catch (e) {} for (const k of [id, b, it.base, fg && fg.b, String(id).split('~')[0], String(id).split('@')[0], it.tag]) if (k && P[k]) return P[k]; return null; };
  // 回来的是画出来有多宽（脚下的影子跟着它）
  function pic(id, r, o = {}) { const P = src(id), im = P && R1240MAT.im(P[0]); const [x, y, w, h] = r, cx = x + w / 2;
    if (!im) { const q = Math.min(w, h) * .43; try { itemIcon(id, cx, (o.base || y + h) - q * 1.05, q / 1.12); } catch (e) {} return q * 2; }
    const [, sx, sy, sw, sh] = P; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (o.halo) { ctx.shadowColor = o.halo; ctx.shadowBlur = 12; } else { ctx.shadowColor = 'rgba(9,2,0,.8)'; ctx.shadowBlur = 5; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 5; }
    if (o.dim) ctx.globalAlpha *= .55;
    if (o.how === 'w') { const len = Math.hypot(sw, sh), z = Math.min(h / len, w / (len * .36)); ctx.translate(cx, y + h / 2); ctx.rotate(Math.PI * .75); ctx.drawImage(im, sx, sy, sw, sh, -sw * z / 2, -sh * z / 2, sw * z, sh * z); ctx.restore(); return len * z * .3; }
    const z = Math.min(w / sw, h / sh, o.max || 9), dw = sw * z, dh = sh * z, by = o.how === 'a' && !o.base ? y + dh : (o.base || y + h); ctx.drawImage(im, sx, sy, sw, sh, cx - dw / 2, by - dh, dw, dh); ctx.restore(); return dw; }
  // ---------- 这一页 ----------
  const fresh = u => { u.sel = null; u.qty = 1; u.arm = null; u.msg = ''; u.more = 0; };
  // 兵甲坊：兵器挂兵器架、衣甲上甲架。一页里两样都有就用「四件兵器＋两副甲」那面墙，只有一样就整面换成兵器墙或甲墙；鞋、护腕、饰品补在空位上
  function pagesOf(list, L) { const P = []; if (!L.racks) { const n = L.slots.length; for (let i = 0; i < list.length; i += n) P.push({ ids: list.slice(i, i + n), slots: L.slots }); return P.length ? P : [{ ids: [], slots: L.slots }]; }
    const W = [], A = [], Z = []; for (const id of list) { const h = HOW(id); (h === 'w' ? W : h === 'a' ? A : Z).push(id); }
    const take = (n, X) => { const o = X.splice(0, n); while (o.length < n && Z.length) o.push(Z.shift()); while (o.length < n) o.push(null); return o; };
    while (W.length || A.length || Z.length) { if (!A.length) P.push({ ids: take(6, W), slots: L.racks.w.slots, rack: 'w' }); else if (!W.length && !Z.length) P.push({ ids: take(6, A), slots: L.racks.a.slots, rack: 'a' }); else P.push({ ids: [...take(4, W), ...take(2, A)], slots: L.slots }); }
    return P.length ? P : [{ ids: [], slots: L.slots }]; }
  function state(u, a, L) { const { list, cats } = a.shown(), P = pagesOf(list, L), pages = P.length; u.page = Math.max(0, Math.min(pages - 1, u.page)); const { ids, slots, rack } = P[u.page]; if (!u.sel || !ids.includes(u.sel)) { u.sel = ids.find(Boolean) || null; u.qty = 1; u.arm = null; u.more = 0; } if (u.sel) u.qty = Math.max(1, Math.min(u.qty, Math.max(1, a.maxQty(u.sel)))); return { ids, slots, rack, cats: cats.length > 1 ? cats : [], pages }; }
  const spread = (r, w0, n, gap) => { const w = Math.min(w0, (r[2] - gap * (n - 1)) / n), t = w * n + gap * (n - 1), x = r[0] + (n < 4 ? 0 : (r[2] - t) / 2); return Array.from({ length: n }, (_, i) => [x + i * (w + gap), r[1], w, r[3]]); };
  // 分类太多（卖东西时行囊里什么都有）：一排放得下几个就放几个，最后一格「更多」换下一组，不把字挤小
  function tabsOf(u, L, cats) { const C = ['全部', ...cats].map((t, i) => ({ t, i })), g = 6, room = Math.max(3, Math.floor((L.tabs[2] + g) / ((L.tabMin || Math.min(L.tabW, 64)) + g))); let V = C;
    if (C.length > room) { const k = room - 1, n = Math.ceil(C.length / k); if (u.tabAt == null || u.tabAt >= n) u.tabAt = 0; if (u.tabCat !== u.cat) { u.tabCat = u.cat; u.tabAt = Math.floor(u.cat / k); } V = [...C.slice(u.tabAt * k, u.tabAt * k + k)]; while (V.length < k) V.push(null); V.push({ t: '更多', i: -1, n }); }
    const R = spread(L.tabs, L.tabW, V.length, V.length > 5 ? g : 8); return V.map((v, i) => v && ({ ...v, r: R[i] })).filter(Boolean); }
  const modes = u => u.armory ? [['buy', '买'], ['sell', '卖'], ['back', '回购']] : [['buy', '买'], ['sell', '卖']];
  const slotBox = (s, how) => s.box[how] || s.box.s, slotGlow = (s, how) => s.glow[how] || s.glow.s;
  const xsOnly = (u, a, id) => u.mode === 'buy' && !a.priceOf(id) && ITEM_DB[id].xs > 0;
  const descR = L => [L.de.desc[0] - 6, L.de.desc[1] - 6, L.de.desc[2] + 12, L.de.desc[3] + 12];
  const canMore = (u, a, id) => { const it = ITEM_DB[id]; return !!(it && it.slot && window.GEAR_TIP && !(u.armory && u.mode === 'buy') && !it.r406); };
  // ---------- 画 ----------
  function draw(u, a) { if (!/^n:/.test(u.skin || '')) return old.draw(u, a);
    const k = u.skin.slice(2), L = LL[k], I = IM[k]; if (!L || !I || !I.bg) return; const now = performance.now(), { ids, slots, rack, cats, pages } = state(u, a, L), de = L.de, lt = !!de.light, sell = u.mode === 'sell', back = u.mode === 'back', gold = S.hero.gold || 0, xs0 = S.hero.xs || 0;
    ctx.save(); try { ctx.globalAlpha *= Math.min(1, (now - u.t0) / 200); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.shadowColor = 'transparent';
      ctx.drawImage(I.bg, 0, 0, 1280, 720); if (rack && I['rack_' + rack]) ctx.drawImage(I['rack_' + rack], ...L.racks[rack].r);
      const A = L.anim, af = A ? Math.floor(now / 1000 * A.fps) : 0, ON = L.onCol || ['#fff1bb', 0], OFF = L.offCol || ['#fff1d0', 0], tc = L.tabCap || 16; const anim = (r, ph) => { ctx.save(); if (A.blend) ctx.globalCompositeOperation = A.blend; if (A.a) ctx.globalAlpha *= A.a; ctx.drawImage(I.anim, (af + (ph || 0)) % A.n * A.fw, 0, A.fw, A.fh, ...r); ctx.restore(); };
      if (A && A.r && !A.top) anim(A.r);
      if (I.plate) ctx.drawImage(I.plate, ...L.plate); txt(u.title, L.title.r, L.title.z, L.title.c, { f: BR(), wt: 400, light: L.title.light });
      { const M = modes(u); spread(L.mode, L.modeW, M.length, 8).forEach((r, i) => { const on = u.mode === M[i][0]; plate(I[on ? 'mode_s' : 'mode_n'], r, tc); const c = on ? ON : OFF; txt(M[i][1], [r[0] + 6, r[1], r[2] - 12, r[3]], L.modeZ, c[0], { light: c[1] }); }); }
      if (cats.length) for (const { t, i, r } of tabsOf(u, L, cats)) { const on = u.cat === i; plate(I[on ? 'tab_s' : 'tab_n'], r, tc); const c = on ? ON : OFF; txt(t, [r[0] + 6, r[1], r[2] - 12, r[3]], L.tabZ, i < 0 ? '#ffdc8e' : c[0], { light: c[1] }); }
      { const c = L.coinBar; ctx.drawImage(I.coin_bar, ...c.r); ctx.drawImage(I.coin, ...c.i); txt('灵石', c.l, 19, c.lc || '#fff1d0', { light: c.light }); txt(gold, c.v, c.light ? 24 : 21, c.vc || '#ffdc8e', { f: NUM(), wt: 700, light: c.light }); }
      ctx.drawImage(I.close_n, ...L.close); if (!L.closeX) txt('关 闭', [L.close[0] + 8, L.close[1], L.close[2] - 16, L.close[3]], 20, '#fff1d0');
      if (!u.sel) { const s = slots, x = Math.min(...s.map(q => q.tag[0])), X = Math.max(...s.map(q => q.tag[0] + q.tag[2])); txt(back ? '还没有能回购的东西' : sell ? '行囊里没有能卖的东西' : '今天的货卖完了', [x, L.row ? 330 : 300, X - x, 40], 24, lt ? '#fff1d0' : '#ffdf96'); }
      // 货
      ids.forEach((id, i) => { if (!id) return; const s = slots[i], it = ITEM_DB[id], on = id === u.sel, how = L.two ? HOW(id) : 's', box = slotBox(s, how), pr = a.priceOf(id), xo = xsOnly(u, a, id), poor = !sell && !a.maxQty(id);
        if (on) { ctx.save(); if (L.selBlend) ctx.globalCompositeOperation = L.selBlend; ctx.globalAlpha *= .82 + .18 * Math.sin(now / 420); ctx.drawImage(I.sel, ...slotGlow(s, how)); ctx.restore(); }
        if (s.an) anim(s.an, s.ph);
        if (L.row) plate(I[poor ? 'tag_d' : on ? 'tag_s' : 'tag_n'], s.tag, 0);   // 杂货铺：货站在牌子的台面上，牌子先画
        const sh = s.shadow; if (sh) { ctx.save(); ctx.globalAlpha *= .9; ctx.drawImage(I.shadow, ...sh); ctx.restore(); }
        const lift = on ? Math.sin(now / 520) * 1.5 - 1.5 : 0; pic(id, [box[0], box[1] + lift, box[2], box[3]], { how, base: s.base ? s.base + lift : 0, dim: poor, halo: L.halo ? 'rgba(150,205,255,.75)' : null });
        if (!L.row) plate(I[poor ? 'tag_d' : on ? 'tag_s' : 'tag_n'], s.tag, L.tagCap || 14);
        const col = L.col[poor ? 'd' : on ? 's' : 'n'], nc = (!lt || L.row) && !poor && !on && it.slot && window.GEAR_COL && GEAR_COL(id) || col[0], tl = lt && !L.row && !on && !poor;
        txt(a.shortName(it.name), s.name, L.nz, nc, { light: tl });
        let up = 0; if (!sell && !back && it.slot && !it.r406) try { const { cur, out } = a.deltas('hero', id); up = cur === id ? 0 : Math.sign(out.reduce((t, [, d]) => t + d, 0)); } catch (e) {}
        if (L.row) { const n = back ? (a.ticket(id) || {}).n : a.have(id), q = !sell && !back && (it.r467shop || it.jp852) ? [it.jp852 ? '精品' : '未鉴定', it.jp852 ? '#a9d4f5' : '#b7e89e'] : n > 0 ? [(sell || back ? '有' : '已有') + n, '#f2d8b8'] : null; const P = [[String(xo ? it.xs : pr), L.pz, col[1], `700 ${L.pz}px ${NUM()}`], [xo ? ' 赏点' : ' 灵石', 13, '#ffe8ad', `600 13px ${KAI()}`]]; if (q) P.push(['　' + q[0], 13, q[1], `600 13px ${KAI()}`]);
          let w = 0; for (const e of P) { ctx.font = e[3]; w += e[4] = ctx.measureText(e[0]).width; } const z = Math.min(1, s.price[2] / w); let x = s.price[0] + (s.price[2] - w * z) / 2; ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; shade(0); for (const e of P) { ctx.font = e[3].replace(/[\d.]+px/, e[1] * z + 'px'); ctx.fillStyle = e[2]; ctx.fillText(e[0], x, s.price[1] + s.price[3] / 2 + 1); x += e[4] * z; } ctx.restore();
          if (up) txt(up > 0 ? '▲' : '▼', [s.tag[0] + s.tag[2] - 32, s.name[1], 16, 22], 12, up > 0 ? '#b7e88f' : '#ffa68a'); return; }
        const ps = String(xo ? it.xs + ' 赏' : pr); ctx.font = `700 ${L.pz}px ${NUM()}`; const pw = Math.min(s.price[2], ctx.measureText(ps).width), cw = xo ? 0 : s.coin[2] + 2;
        const mid = s.name[1] < s.price[1] - 8 ? s.tag[0] + s.tag[2] / 2 : (s.coin[0] + s.price[0] + s.price[2]) / 2, x0 = mid - (cw + pw) / 2; if (!xo) ctx.drawImage(I.coin, x0, s.coin[1], s.coin[2], s.coin[3]); txt(ps, [x0 + cw, s.price[1], pw + 1, s.price[3]], L.pz, xo ? '#9cc3e8' : col[1], { f: NUM(), wt: 700, a: 'left', light: tl });
        // 小字：卖的时候有几件；没鉴定的、精品；比身上穿的好还是差
        const tx = Math.max(s.tag[0], box[0]), tw = Math.min(s.tag[2], box[2]), ty = L.two ? s.tag[1] - 24 : box[1] + 1; /* 兵器架上写在牌子上沿，药柜和多宝阁写在格子上角 */ if (sell || back) { const n = back ? (a.ticket(id) || {}).n : a.have(id); if (n > 1) txt('×' + n, [tx, ty, tw - 4, 20], 18, '#fff1d0', { f: NUM(), wt: 700, a: 'right' }); }
        else { if (it.r467shop || it.jp852) txt(it.jp852 ? '精品' : '未鉴定', [tx + 4, ty, 60, 20], 15, it.jp852 ? '#9cc3e8' : '#b9f0a0', { a: 'left' }); if (up) txt(up > 0 ? '▲' : '▼', [tx + tw - 26, ty, 22, 20], 16, up > 0 ? '#9be37f' : '#ff9f83', { a: 'right' }); } });
      if (pages > 1) { const g = L.page; ctx.save(); if (!u.page) ctx.globalAlpha *= .35; ctx.drawImage(I.page_l, ...g.l); ctx.restore(); ctx.save(); if (u.page >= pages - 1) ctx.globalAlpha *= .35; ctx.drawImage(I.page_r, ...g.r); ctx.restore(); if (g.t) txt((u.page + 1) + ' / ' + pages, g.t, 15, g.c, { f: NUM() }); else { const y = g.l[1] + g.l[3] + 4; txt(u.page + 1, [g.l[0] - 6, y, g.l[2] + 12, 18], 15, '#ffdc8e', { f: NUM(), wt: 700 }); txt(pages, [g.r[0] - 6, y, g.r[2] + 12, 18], 15, '#ffdc8e', { f: NUM(), wt: 700 }); } }
      if (A && A.r && A.top) anim(A.r);
      const id = u.sel, it = id && ITEM_DB[id]; if (it) detail(u, a, L, I, id, it, now);
      if (it && u.more && canMore(u, a, id)) more(u, a, id);
    } finally { ctx.restore(); } }
  function detail(u, a, L, I, id, it, now) { const de = L.de, lt = !!de.light, sell = u.mode === 'sell', back = u.mode === 'back', gold = S.hero.gold || 0, xs0 = S.hero.xs || 0, q = L.qty, t = L.total;
    if (de.icon) { if (de.shadow) ctx.drawImage(I.shadow, ...de.shadow); pic(id, de.icon, { base: de.base, how: 's', halo: L.halo ? 'rgba(150,205,255,.75)' : null }); }
    const gc = !lt && it.slot && window.GEAR_COL && GEAR_COL(id); txt(it.name, de.name, de.nz, gc || de.nc, { a: de.na, light: lt });
    let wx = ''; try { const e = (window.WX5 && WX5.GEAR[id]) || (window.CRAFT && CRAFT.MAT[id] && CRAFT.MAT[id].wx); if (e) wx = ' · ' + WX5.WX[e].n + '系'; } catch (e) {}
    txt(a.catOf(id) + wx + '　已有 ' + a.have(id), de.info2 || de.info, de.iz, de.ic, { light: lt, a: de.ia }); if (de.div) ctx.drawImage(I.div, ...de.div);
    // 说明：装备写主属性和换上以后的涨跌；丹药杂物写它自己的说明
    const R = de.desc, rows = [];
    if (it.slot) { const rng = u.armory && u.mode === 'buy' ? a.ranges(id) : KEYS.filter(k => it[k]).map(k => [k, it[k], it[k]]); rows.push(rng.map(([k, l, h], i) => [(i ? '　' : '') + a.SN[k] + ' ' + (l > 0 ? '+' : '') + l + (h !== l ? '～' + h : ''), de.dc]));
      if (u.armory && u.mode === 'buy') rows.push([[it.quality === 3 ? '精品：三条副属性、一孔' : it.quality === 2 ? '随机两条副属性 · 两孔' : it.quality === 1 ? '随机一条副属性' : '数值每件不一样', de.ic]]);
      const M = a.members(), w = M[(u.member || 0) % M.length], lack = it.lvReq && (S.hero.lv || 1) < it.lvReq, g = []; g.push([a.whoName(w) + (M.length > 1 ? ' ›　' : '　'), de.ic]);
      const { cur, out } = a.deltas(w, id); if (cur === id) g.push(['正穿着', de.ic]); else if (!out.length) g.push(['换上持平', de.ic]); else for (const [k, d] of out.slice(0, 3)) g.push([a.SN[k] + (d > 0 ? '▲' : '▼') + Math.abs(d) + '　', d > 0 ? de.good : de.bad]);
      if (lack) g.push(['要 ' + it.lvReq + ' 级', de.bad]); rows.push(g); if (canMore(u, a, id) && de.rows > 2) rows.push([['点这里看全部属性', de.ic]]);
      const n = Math.min(rows.length, de.rows), h = Math.min(30, R[3] / n); rows.slice(0, n).forEach((l, i) => segs(l, [R[0], R[1] + (R[3] - h * n) / 2 + i * h, R[2], h], Math.min(de.dz, h - 4), de.da, lt)); }
    else { const s = String(it.desc || [it.hp ? '气血 +' + it.hp : '', it.mp ? '灵力 +' + it.mp : '', it.revive ? '救起倒下的同伴' : ''].filter(Boolean).join('　') || it.eff || '').replace(/【[^】]*】/g, '').replace(/\n+/g, ' '); let z = de.dz + 1, l = wrap(s, R[2], z); while (z > 13 && l.length * (z + 6) > R[3] + 6) { z--; l = wrap(s, R[2], z); } const h = Math.min(z + (L.row ? 7 : 11), R[3] / Math.max(1, l.length)); l.forEach((x, i) => txt(x, [R[0], R[1] + (de.da === 'left' ? 0 : (R[3] - h * l.length) / 2) + i * h, R[2], h], z, de.dc, { a: de.da, light: lt })); }
    // 数量、合计、买
    const pr = a.priceOf(id), mx = a.maxQty(id), xo = xsOnly(u, a, id), xsN = u.mode === 'buy' ? (it.xs || 0) * u.qty : 0, tot = pr * u.qty, left = sell ? gold + tot : gold - tot, xl = xs0 - xsN, can = sell ? a.have(id) >= u.qty : mx >= u.qty && left >= 0 && xl >= 0;
    const B = q.bc || ['#fff1d0', '#b5a58f', 0], bl = { light: B[2] }; txt('数量', q.l, q.lz || 20, q.lc, { light: lt }); ctx.drawImage(I[u.qty > 1 ? 'sq_n' : 'sq_d'], ...q.m); txt('−', q.m, 25, B[u.qty > 1 ? 0 : 1], bl); txt(u.qty, q.v, 25, q.vc, { f: NUM(), wt: 700, light: lt }); ctx.drawImage(I[u.qty < mx ? 'sq_n' : 'sq_d'], ...q.p); txt('+', q.p, 25, B[u.qty < mx ? 0 : 1], bl); ctx.drawImage(I.max_n, ...q.x); txt('最多', q.x, q.bc ? 21 : 19, B[mx > 1 && u.qty < mx ? 0 : 1], bl);
    txt(sell ? '卖得' : '合计', t.l, 19, t.lc, { light: lt }); { const s = String(xo ? xsN : tot); ctx.font = `700 31px ${NUM()}`; const w = Math.min(t.v[2], ctx.measureText(s).width), ux = t.v[0] + t.v[2]; const x = t.mid ? t.mid[0] + (t.mid[2] - w - 8 - 38) / 2 : lt || L.halo ? t.v[0] : ux - w; txt(s, [x, t.v[1], w + 1, t.v[3]], 31, t.vc, { f: NUM(), wt: 700, a: 'left', light: lt }); txt(xo ? '悬赏点' : '灵石', [x + w + 8, t.u[1], 60, t.u[3]], t.mid ? 16 : 18, t.uc, { a: 'left', light: lt }); }
    const ms = u.msg && now - u.msgT < 2400; txt(ms ? u.msg : back ? '按卖出时的价钱取回' : sell ? '卖后有 ' + left + ' 灵石' : xl < 0 ? '悬赏点还差 ' + (-xl) : left < 0 ? '灵石还差 ' + (-left) : xsN ? (xo ? '换后余 ' + xl + ' 悬赏点' : '另要悬赏点 ' + xsN + '，买后余 ' + left + ' 灵石') : '买后余 ' + left + ' 灵石', L.left.r, L.left.z || 17, ms ? (u.msgOk ? de.good : de.bad) : !sell && (left < 0 || xl < 0) ? de.bad : L.left.c, { light: lt });
    const armed = sell && u.arm && u.arm.id === id && now - u.arm.t < 3500; ctx.drawImage(I[!can ? 'buy_d' : now - u.press < 160 ? 'buy_p' : 'buy_n'], ...L.buy); txt(sell ? (armed ? '再点一下' : '卖 出') : back ? '回 购' : !can && !mx && !pr ? '没有了' : xo ? '兑 换' : '买 入', [L.buy[0] + 14, L.buy[1], L.buy[2] - 28, L.buy[3]], L.bz, can ? '#ffeab1' : '#b5a58f'); }
  // 装备的全部属性：全游戏统一的那份详情
  const MORE = [404, 70, 472, 580];
  function more(u, a, id) { const [x, y, w, h] = MORE; ctx.save(); ctx.fillStyle = 'rgba(6,2,1,.62)'; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = '#17100c'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16); try { D('panel_detail_9', x, y, w, h); } catch (e) {} txt(ITEM_DB[id].name, [x + 30, y + 24, w - 60, 40], 30, window.GEAR_COL && GEAR_COL(id) || '#ffdf96', { f: BR(), wt: 400 }); try { GEAR_TIP.inline(id, x + 60, y + 96, w - 120, h - 168, { key: 'r1290', cmp: S.hero.equip && S.hero.equip[ITEM_DB[id].slot] }); } catch (e) {} txt('点一下收起', [x, y + h - 48, w, 26], 17, '#c9b48e'); ctx.restore(); }
  // ---------- 点 ----------
  async function tap(u, a, p) { if (!/^n:/.test(u.skin || '')) return old.tap(u, a, p);
    const L = LL[u.skin.slice(2)], q = L.qty, snd = n => { try { playSnd(n, .7); } catch (e) {} };
    if (u.more) { u.more = 0; snd('ui_click'); return; }
    if (hit(p, L.close, 8)) return true;
    const { ids, slots, cats, pages } = state(u, a, L);
    { const M = modes(u), i = spread(L.mode, L.modeW, M.length, 8).findIndex(r => hit(p, r, 3)); if (i >= 0) { if (u.mode !== M[i][0]) { u.mode = M[i][0]; u.cat = u.page = u.tabAt = 0; fresh(u); snd('ui_click'); } return; } }
    if (cats.length) { const q = tabsOf(u, L, cats).find(q => hit(p, q.r, 3)); if (q) { if (q.i < 0) { u.tabAt = (u.tabAt + 1) % q.n; snd('ui_click'); } else if (u.cat !== q.i) { u.cat = q.i; u.page = 0; fresh(u); snd('ui_click'); } return; } }
    if (pages > 1) { if (hit(p, L.page.l, 16)) { if (u.page > 0) { u.page--; fresh(u); snd('ui_click'); } return; } if (hit(p, L.page.r, 16)) { if (u.page < pages - 1) { u.page++; fresh(u); snd('ui_click'); } return; } }
    const id = u.sel, it = id && ITEM_DB[id];
    if (it) { const mx = a.maxQty(id);
      if (hit(p, q.m, 8)) { if (u.qty > 1) { u.qty--; u.arm = null; snd('ui_click'); } return; }
      if (hit(p, q.p, 8)) { if (u.qty < mx) { u.qty++; u.arm = null; snd('ui_click'); } return; }
      if (hit(p, q.x, 6)) { if (mx > 1 && u.qty !== mx) { u.qty = mx; u.arm = null; snd('ui_click'); } return; }
      if (hit(p, L.buy, 4)) { await a.trade(performance.now()); return; } }
    const i = ids.findIndex((d, i) => { if (!d) return false; const s = slots[i], b = slotBox(s, L.two ? HOW(d) : 's'); return hit(p, s.tag, 3) || hit(p, b); });
    if (i >= 0) { if (u.sel !== ids[i]) { fresh(u); u.sel = ids[i]; snd('ui_click'); } else if (canMore(u, a, ids[i])) { u.more = 1; snd('ui_click'); } return; }
    if (it && it.slot && hit(p, descR(L))) { const R = L.de.desc, n = a.members().length; if (canMore(u, a, id) && (n < 2 || p.y > R[1] + R[3] * .66)) u.more = 1; else if (n > 1) u.member = ((u.member || 0) + 1) % n; snd('ui_click'); } }
  Object.assign(R778, { prepare, draw, tap });
  window.R1290 = { LL, IM, kindOf, load };
})();
