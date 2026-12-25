// ================= R1290 · 每间铺子各有样子（作者 12-24）=================
// 作者 11:45：「商店用这种风格（1460、1462、1463）是对的，左边是商铺、右边是行囊」「杂货铺要木头那种黄；丹药铺用绿很正常」「行囊我们已经换成乾坤袋了」。
// 左边：横幅（店名）＋分类＋九张货卡＋数量合计购买；右边：现在的乾坤袋，一页十六格，点包里的东西就能卖。画：Codex R1116。
//   杂货铺（za，木黄）杂货、聚宝斋、酒楼、绣坊……；丹药铺（dan，木黄药柜；作者 12-24 14:46 嫌绿，换掉）百草轩、丹霞堂；符阵坊（fu，紫）符阵坊、典籍阁；兵甲坊（bing，深棕）铁匠铺、玄兵阁、兵甲坊。
// 只管画和点哪里；货、价钱、扣款、回购、确认全在 r402_shop.js 里，一行没动。接在 R778 那个换皮口子上。图没到就用原来的柜台。关掉：网址加 ?r1290off
(function () {
  'use strict';
  if (window.R1290 || new URLSearchParams(location.search).has('r1290off') || !window.R778 || !window.R1290L || !window.R386_KIT) return;
  const LL = window.R1290L, { KAI, BR, NUM } = R386_KIT, V = '?v=4', DIR = 'r1290shop/', old = { prepare: R778.prepare, draw: R778.draw, tap: R778.tap };
  const KEYS = ['atk', 'def', 'maxhp', 'maxmp', 'spd', 'baseHeal'], CREAM = '#fff1cf', GOLD = '#ffe5a4', GOOD = '#a5e08a', BAD = '#ff9f83', SOFT = '#e4c497';
  const kindOf = (title, who) => { const s = String(title || '') + ' ' + String(who || ''); return /兵甲|兵器|铁匠|玄兵|剑器/.test(s) ? 'bing' : /丹|药|百草|灵草/.test(s) ? 'dan' : /符|阵|典籍|技能书/.test(s) ? 'fu' : 'za'; };
  const SIGN = { dan: '丹药铺' };   // 作者 12-24 12:29：「不应该叫百草轩，应该叫丹药铺，以后不论遇到什么卖丹药的都可以重复利用」→ 牌子统一写丹药铺，底下小字写是哪一家
  const PLACE = () => { const m = world.mapName || ''; return /^qy_|^lin_/.test(m) ? '青阳镇' : /^xt_/.test(m) ? '玄天城' : /^(tj_|qingzhu)/.test(m) ? '天剑宗' : /^fn_/.test(m) ? '伏牛镇' : /^m_cy_/.test(m) ? '苍月城' : ''; };
  const HOME = u => world.mapName === 'xt_danxia' ? '丹霞堂' : u.title;   // 12-25：「东厢朝南」了结以后阿澈搬去丹霞堂，在那儿跟他买药，底下小字原来写的还是「百草轩」
  // ---------- 图 ----------
  const SHARE = ['buy_n', 'buy_p', 'buy_d', 'card_s', 'field', 'max_n', 'max_p', 'max_d', 'minus_n', 'minus_p', 'minus_d', 'plus_n', 'plus_p', 'plus_d', 'page_l', 'page_r', 'small_n', 'small_p', 'small_d'], PACK = ['pack', 'slot_n', 'slot_s', 'tab_n', 'tab_s', 'close_n', 'close_p', 'coin', 'bounty', 'detail'];
  const C = {}, P = {}, OWN = {}; let ART = null;
  const one = async (box, n, f) => { if (box[n]) return; const im = new Image(); im.src = DIR + f + '.webp' + V; try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im); } catch (e) {} await im.decode(); box[n] = im; };
  async function load(k) { const o = OWN[k] || (OWN[k] = {}); await Promise.all([...SHARE.map(n => one(C, n, 'c/' + n)), ...PACK.map(n => one(P, n, 'pack/' + n)), ...LL[k].own.map(n => one(o, n, k + '/' + n))]); for (const x in OWN) if (x !== k) delete OWN[x]; ART = o; }
  async function prepare(title, who) { const k = kindOf(title, who); if (!LL[k]) return old.prepare(title, who); try { await load(k); return 'n:' + k; } catch (e) { console.warn('R1290 铺子的图没到，用原来的柜台', e); return old.prepare(title, who); } }
  // ---------- 小工具 ----------
  const hit = (p, r, d = 0) => !!r && p.x >= r[0] - d && p.x < r[0] + r[2] + d && p.y >= r[1] - d && p.y < r[1] + r[3] + d;
  const put = (im, r) => { if (im) ctx.drawImage(im, r[0], r[1], r[2], r[3]); };
  function nine(im, r, c, z = 1) { if (!im) return; const [x, y, w, h] = r, W = im.width, H = im.height, d = c * z, X = [[0, c, x, d], [c, W - 2 * c, x + d, w - 2 * d], [W - c, c, x + w - d, d]], Y = [[0, c, y, d], [c, H - 2 * c, y + d, h - 2 * d], [H - c, c, y + h - d, d]]; for (const [sx, sw, dx, dw] of X) for (const [sy, sh, dy, dh] of Y) ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }
  function rim(im, r, c, e, z = 1) { if (!im) return; const [x, y, w, h] = r, W = im.width, H = im.height, d = c * z, t = e * z, q = (...a) => ctx.drawImage(im, ...a); q(c, 0, W - 2 * c, e, x + d, y, w - 2 * d, t); q(c, H - e, W - 2 * c, e, x + d, y + h - t, w - 2 * d, t); q(0, H * .33, e, H * .16, x, y + d, t, h - 2 * d); q(W - e, H * .33, e, H * .16, x + w - t, y + d, t, h - 2 * d); q(0, 0, c, c, x, y, d, d); q(W - c, 0, c, c, x + w - d, y, d, d); q(0, H - c, c, c, x, y + h - d, d, d); q(W - c, H - c, c, c, x + w - d, y + h - d, d, d); }   // 只要四边和四角
  function three(im, r, c) { if (!im) return; const [x, y, w, h] = r, z = h / im.height, d = c * z; if (Math.abs(w - im.width * z) < 3) { ctx.drawImage(im, x, y, w, h); return; } ctx.drawImage(im, 0, 0, c, im.height, x, y, d, h); ctx.drawImage(im, c, 0, im.width - 2 * c, im.height, x + d, y, w - 2 * d, h); ctx.drawImage(im, im.width - c, 0, c, im.height, x + w - d, y, d, h); }
  function shade(light) { if (light === 2) { ctx.shadowColor = 'transparent'; return; } ctx.shadowColor = light ? 'rgba(255,236,190,.6)' : 'rgba(10,3,0,.95)'; ctx.shadowBlur = light ? 0 : 2; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = light ? 1 : 1.2; }
  function txt(s, r, z, c, o = {}) { s = String(s == null ? '' : s); if (!s) return 0; const f = o.f || KAI(), wt = o.wt || 600; let k = z; ctx.font = `${wt} ${k}px ${f}`; let m = ctx.measureText(s).width; if (m > r[2]) { k = Math.max(11, k * r[2] / m); ctx.font = `${wt} ${k}px ${f}`; m = Math.min(r[2], ctx.measureText(s).width); }
    const a = o.a || 'center'; ctx.save(); ctx.textAlign = a; ctx.textBaseline = 'middle'; shade(o.light); ctx.fillStyle = c; ctx.fillText(s, a === 'center' ? r[0] + r[2] / 2 : a === 'right' ? r[0] + r[2] : r[0], r[1] + r[3] / 2 + 1, r[2] + 2); ctx.restore(); return m; }
  const num = (s, r, z, c, a) => txt(s, r, z, c, { f: NUM(), wt: 700, a: a || 'left' });
  function segs(L, r, z, a) { ctx.font = `600 ${z}px ${KAI()}`; let w = L.reduce((s, q) => s + ctx.measureText(q[0]).width, 0); const k = Math.min(1, r[2] / w), zz = z * k; ctx.font = `600 ${zz}px ${KAI()}`; w *= k; let x = a === 'right' ? r[0] + r[2] - w : a === 'center' ? r[0] + (r[2] - w) / 2 : r[0]; ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; shade(0); for (const [s, c] of L) { ctx.fillStyle = c; ctx.fillText(s, x, r[1] + r[3] / 2 + 1); x += ctx.measureText(s).width; } ctx.restore(); }
  function wrap(s, w, z) { ctx.font = `600 ${z}px ${KAI()}`; const L = []; let l = ''; for (const c of String(s).replace(/\s+/g, ' ').match(/[0-9.%+~～\-]+|[\s\S]/g) || []) { if (ctx.measureText(l + c).width > w && l && !/^[，。、；：！？）》」]/.test(c)) { L.push(l); l = c.trim() ? c : ''; } else l += c; } if (l) L.push(l); return L; }
  // 货的图：和乾坤袋同一套，去掉透明边，居中放进格子
  const src = id => { const Q = window.R1240MAT && R1240MAT.PIC; if (!Q) return null; const it = ITEM_DB[id] || {}, fg = ((S.hero || {}).fg || {})[id]; let b = null; try { b = GEAR6.baseOf(id); } catch (e) {} for (const k of [id, b, it.base, fg && fg.b, String(id).split('~')[0], String(id).split('@')[0], it.tag]) if (k && Q[k]) return Q[k]; return null; };
  function pic(id, r, dim) { const q = src(id), im = q && R1240MAT.im(q[0]), [x, y, w, h] = r; if (!im) { try { itemIcon(id, x + w / 2, y + h / 2, Math.min(w, h) * .4); } catch (e) {} return; }
    const [, sx, sy, sw, sh] = q, z = Math.min(w / sw, h / sh); ctx.save(); if (dim) ctx.globalAlpha *= .5; ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 2; ctx.drawImage(im, sx, sy, sw, sh, x + (w - sw * z) / 2, y + (h - sh * z) / 2, sw * z, sh * z); ctx.restore(); }
  const gcol = (id, d) => { const it = ITEM_DB[id] || {}; return it.slot && window.GEAR_COL && GEAR_COL(id) || d; };
  const effect = it => String(it.desc || [it.hp ? '气血 +' + it.hp : '', it.mp ? '灵力 +' + it.mp : '', it.revive ? '救起倒下的同伴' : ''].filter(Boolean).join('　') || it.eff || '').replace(/【[^】]*】/g, '').replace(/\n+/g, ' ').trim();
  // ---------- 位置（1280×720）----------
  const cell = i => [37 + 259 * (i % 3), 249 + 106 * Math.floor(i / 3), 250, 84], slot = i => [862 + 101 * (i % 4), 134 + 110 * Math.floor(i / 4), 88, 88];
  const B1 = [44, 566, 112, 37], B2 = [165, 566, 112, 37], PL = [327, 572, 18, 24], PR = [449, 572, 18, 24], MI = [256, 630, 39, 41], FI = [297, 630, 54, 41], PU = [352, 630, 39, 41], MA = [393, 630, 60, 41], BUY = [588, 617, 210, 68], CLOSE = [1165, 25, 82, 36], QL = [969, 594, 18, 24], QR = [1127, 594, 18, 24], TIP = [844, 122, 428, 502];
  const PTAB = [['gear', '装备'], ['use', '丹药'], ['mat', '材料'], ['book', '秘籍'], ['quest', '任务']], ptab = i => [857 + 81 * i, 80, 77, 36];
  const pcat = id => { let c = 'mat'; try { c = bagCatOf(id); } catch (e) {} if (ITEM_DB[id] && ITEM_DB[id].cat === '任务') c = 'quest'; return PTAB.some(q => q[0] === c) ? c : 'mat'; };
  const fresh = u => { u.sel = null; u.qty = 1; u.arm = null; u.msg = ''; u.tip2 = 0; u.look = null; };
  function state(u, a) { const { list, cats } = a.shown(), pages = Math.max(1, Math.ceil(list.length / 9)); u.page = Math.max(0, Math.min(pages - 1, u.page)); const ids = list.slice(u.page * 9, u.page * 9 + 9);
    if (!u.sel || !ids.includes(u.sel)) { u.sel = ids[0] || null; u.qty = 1; u.arm = null; } if (u.sel) u.qty = Math.max(1, Math.min(u.qty, Math.max(1, a.maxQty(u.sel))));
    const bag = bagIds(), n = {}; for (const id of bag) { const c = pcat(id); n[c] = (n[c] || 0) + 1; } if (!u.pc) u.pc = ['gear', 'use', 'mat'].find(c => n[c]) || 'gear';
    const all = bag.filter(id => pcat(id) === u.pc), pp = Math.max(1, Math.ceil(all.length / 16)); u.pp = Math.max(0, Math.min(pp - 1, u.pp || 0)); return { ids, pages, cats: cats.length > 1 ? cats : [], list, all, items: all.slice(u.pp * 16, u.pp * 16 + 16), pp }; }
  // 分类页签：五个以内用宽的，六个用窄的，再多就最后一格「更多」换下一组
  function tabsOf(u, cats) { const T = ['全部', ...cats].map((t, i) => ({ t, i })); let Q = T; if (T.length > 6) { const n = Math.ceil(T.length / 5); if (u.tabAt == null || u.tabAt >= n) u.tabAt = 0; if (u.tabCat !== u.cat) { u.tabCat = u.cat; u.tabAt = Math.floor(u.cat / 5); } Q = T.slice(u.tabAt * 5, u.tabAt * 5 + 5); while (Q.length < 5) Q.push(null); Q.push({ t: '更多', i: -1, n }); }
    const w = Q.length > 5 ? 126 : 151, g = Q.length > 5 ? 5 : 6; return Q.map((q, i) => q && { ...q, r: [28 + i * (w + g), 197, w, 40] }).filter(Boolean); }
  const first = {}; const tabIcon = (u, a, t) => { const k = u.mode + (u.title || '') + t; if (!(k in first)) { try { first[k] = a.shown().list.find(id => a.catOf(id) === t) || (u.mode === 'buy' ? u.ids : bagIds()).find(id => a.catOf(id) === t) || null; } catch (e) { first[k] = null; } } return first[k]; };
  const xsOnly = (u, a, id) => u.mode === 'buy' && !a.priceOf(id) && ITEM_DB[id].xs > 0;
  const small = (r, s, on, off) => { put(C[off ? 'small_d' : on ? 'small_p' : 'small_n'], r); txt(s, [r[0] + 6, r[1], r[2] - 12, r[3]], 18, off ? '#c5b7a4' : GOLD); };
  // ---------- 画 ----------
  function draw(u, a) { if (!/^n:/.test(u.skin || '')) return old.draw(u, a); const k = u.skin.slice(2), L = LL[k], I = OWN[k]; if (!L || !I || !I.sign) return;
    const now = performance.now(), s = state(u, a), sell = u.mode === 'sell', back = u.mode === 'back', id = u.sel, it = id && ITEM_DB[id];
    ctx.save(); try { ctx.globalAlpha *= Math.min(1, (now - u.t0) / 200); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.shadowColor = 'transparent'; ctx.fillStyle = '#0c0805'; ctx.fillRect(0, 0, 1280, 720);
      put(I.sign, [0, 0, 834, 195]); put(I.cabinet, [0, 195, 834, 525]); const sign = SIGN[k] || u.title; txt(sign, L.t, L.z, L.c, { f: BR(), wt: 400, light: L.light }); txt(sell ? '卖出 · 乾坤袋里的东西' : back ? '回购 · 按卖出的价钱' : [PLACE(), sign === HOME(u) ? '' : HOME(u)].filter(Boolean).join(' · '), [L.s[0] - 40, L.s[1], L.s[2] + 80, L.s[3]], 18, CREAM);
      for (const { t, i, r } of tabsOf(u, s.cats)) { const on = u.cat === i; three(I[on ? 'tab_s' : 'tab_n'], r, 20); const q = i > 0 ? tabIcon(u, a, t) : null; if (q) { pic(q, [r[0] + 12, r[1] + 6, 28, 28]); txt(t, [r[0] + 42, r[1], r[2] - 50, r[3]], 21, on ? '#fff3cd' : CREAM); } else txt(t, [r[0] + 10, r[1], r[2] - 20, r[3]], 21, on ? '#fff3cd' : i < 0 ? GOLD : CREAM); }
      if (!s.ids.length) txt(back ? '还没有能回购的东西' : sell ? '乾坤袋里没有能卖的东西' : '今天的货卖完了', [37, 380, 768, 40], 24, CREAM);
      if (s.ids.length) for (let i = s.ids.length; i < 9; i++) { ctx.save(); ctx.globalAlpha *= .42; put(I.card_n, cell(i)); ctx.restore(); }   // 空着的货位也留个底，不露一大片空板
      s.ids.forEach((q, i) => card(u, a, I, q, cell(i), sell, back));
      if (u.armory) { small(B1, back ? '返回买入' : '回购 (' + a.returns().length + ')', back); small(B2, sell ? '返回买入' : '卖出', sell); } else small(B1, sell ? '返回买入' : '卖出', sell);
      if (s.pages > 1) { ctx.save(); if (!u.page) ctx.globalAlpha *= .4; put(C.page_l, PL); ctx.restore(); ctx.save(); if (u.page >= s.pages - 1) ctx.globalAlpha *= .4; put(C.page_r, PR); ctx.restore(); num((u.page + 1) + ' / ' + s.pages, [352, 571, 90, 26], 20, CREAM, 'center'); }
      if (it) foot(u, a, id, it, now, sell, back);
      pack(u, a, s);
      if (u.tip2 && (u.look || id)) tip(u, a, u.look || id, !u.look, now);
    } finally { ctx.restore(); } }
  function card(u, a, I, id, r, sell, back) { const [x, y] = r, it = ITEM_DB[id], on = id === u.sel, pr = a.priceOf(id), xo = xsOnly(u, a, id), poor = !sell && !a.maxQty(id);
    put(on ? C.card_s : I[poor ? 'card_d' : 'card_n'], r); put(I.slot, [x + 9, y + 7, 70, 70]); pic(id, [x + 15, y + 13, 58, 58], poor && !on);
    const jp = !sell && !back && (it.r467shop || it.jp852) ? it.jp852 ? '精品' : '未鉴定' : '', n = back ? (a.ticket(id) || {}).n : a.have(id); txt(a.shortName(it.name), [x + 90, y + 10, jp ? 100 : 148, 32], 24, poor ? '#d3c5b8' : gcol(id, on ? '#fff3cd' : CREAM), { a: 'left', wt: 600 });
    if (jp) txt(jp, [x + 192, y + 14, 50, 24], 14, it.jp852 ? '#a9d4f5' : '#b7e89e', { a: 'right' });
    put(xo ? P.bounty : P.coin, [x + 90, y + 51, 19, 19]); num(xo ? it.xs : pr, [x + 113, y + 47, 66, 27], 20, poor ? '#ff9d8b' : on ? '#fff4b4' : GOLD);
    if (sell || back) num('×' + n, [x + 178, y + 47, 60, 27], 17, CREAM, 'right');
    else if (it.slot && !it.r406) { let up = 0; try { const { cur, out } = a.deltas('hero', id); up = cur === id ? 0 : Math.sign(out.reduce((t, [, d]) => t + d, 0)); } catch (e) {} if (up) txt(up > 0 ? '▲' : '▼', [x + 214, y + 48, 24, 24], 15, up > 0 ? GOOD : BAD, { a: 'right' }); }
    else if (n > 0) txt('已有 ' + n, [x + 172, y + 48, 66, 26], 14.5, SOFT, { a: 'right' }); }
  // 底下一行：名字、单价、数量、合计、购买；中间那句是它管什么用（装备写换上以后涨跌）
  function foot(u, a, id, it, now, sell, back) { const pr = a.priceOf(id), mx = a.maxQty(id), xo = xsOnly(u, a, id), xsN = u.mode === 'buy' ? (it.xs || 0) * u.qty : 0, gold = S.hero.gold || 0, xs0 = S.hero.xs || 0, tot = pr * u.qty, can = sell ? a.have(id) >= u.qty : mx >= u.qty && gold >= tot && xs0 >= xsN, B = [480, 572, 322, 24];
    const y1 = 616, y2 = 653;
    txt(it.name, [59, y1, 134, 30], 23, gcol(id, '#fff3cd'), { a: 'left' }); txt(sell ? '收价' : '单价', [59, y2, 40, 24], 16, CREAM, { a: 'left' }); put(xo ? P.bounty : P.coin, [103, y2 + 3, 18, 18]); num(xo ? it.xs : pr, [126, y2, 66, 24], 18, GOLD);
    txt('数量', [205, 637, 46, 26], 17, CREAM); put(C[u.qty > 1 ? 'minus_n' : 'minus_d'], MI); put(C.field, FI); num(u.qty, [FI[0] + 3, FI[1], FI[2] - 6, FI[3]], 21, CREAM, 'center'); put(C[u.qty < mx ? 'plus_n' : 'plus_d'], PU); put(C[u.qty < mx && mx > 1 ? 'max_n' : 'max_d'], MA);
    txt(sell ? '可得' : '合计', [495, 620, 80, 24], 17, CREAM, { a: 'left' }); put(xo ? P.bounty : P.coin, [494, 654, 22, 22]); num(xo ? xsN : tot, [521, 651, 62, 28], 21, GOLD); if (xsN && !xo) segs([['另要悬赏点 ' + xsN, xs0 < xsN ? BAD : SOFT]], [495, 678, 90, 18], 13);
    const armed = sell && u.arm && u.arm.id === id && now - u.arm.t < 3500; put(C[!can ? 'buy_d' : now - u.press < 160 ? 'buy_p' : 'buy_n'], BUY); txt(sell ? (armed ? '再点一下' : '卖 出') : back ? '回 购' : can ? (xo ? '兑 换' : '购 买') : gold < tot ? '灵石不够' : xs0 < xsN ? '悬赏点不够' : '没有了', [BUY[0] + 24, BUY[1], BUY[2] - 48, BUY[3]], can ? 32 : 24, can ? CREAM : '#c5b7a4', { f: BR(), wt: 400 });
    if (u.msg && now - u.msgT < 2600) { txt(u.msg, B, 16, u.msgOk ? GOOD : BAD, { a: 'right' }); return; }
    if (it.slot) { const M = a.members(), w = M[(u.member || 0) % M.length], g = [[a.whoName(w) + '　', SOFT]]; let cur, out = []; try { ({ cur, out } = a.deltas(w, id)); } catch (e) {} if (it.lvReq && (S.hero.lv || 1) < it.lvReq) g.push(['要 ' + it.lvReq + ' 级　', BAD]); if (cur === id) g.push(['正穿着', SOFT]); else if (!out.length) g.push(['换上持平', SOFT]); else for (const [q, d] of out.slice(0, 3)) g.push([a.SN[q] + (d > 0 ? '▲' : '▼') + Math.abs(d) + '　', d > 0 ? GOOD : BAD]); segs(g, B, 16, 'right'); }
    else { let e = effect(it); if (e.length > 21) e = e.slice(0, 20) + '…'; txt(e, B, 16, CREAM, { a: 'right' }); } }
  function pack(u, a, s) { put(P.pack, [834, 0, 446, 720]); txt('乾坤袋', [866, 23, 140, 40], 33, GOLD, { f: BR(), wt: 400 }); txt(PTAB.find(q => q[0] === u.pc)[1] + ' · ' + s.all.length + ' 样', [1030, 32, 124, 26], 17, '#f5d7ab'); put(P.close_n, CLOSE); txt('关 闭', [CLOSE[0] + 6, CLOSE[1], CLOSE[2] - 12, CLOSE[3]], 18, CREAM);
    PTAB.forEach(([c, t], i) => { const r = ptab(i), on = u.pc === c; put(P[on ? 'tab_s' : 'tab_n'], r); txt(t, [r[0] + 6, r[1], r[2] - 12, r[3]], 19, on ? '#fff3c5' : '#f0d5b0'); });
    for (let i = 0; i < 16; i++) { const r = slot(i), id = s.items[i], on = id && (id === u.look || u.mode === 'sell' && id === u.sel); put(P[on ? 'slot_s' : 'slot_n'], r); if (!id) continue; pic(id, [r[0] + 10, r[1] + 10, 68, 68]); const n = a.have(id); if (n > 1) num(n, [r[0] + 34, r[1] + 60, 44, 20], 16, CREAM, 'right'); txt(ITEM_DB[id].name, [r[0] - 5, r[1] + 88, 98, 21], 16.5, gcol(id, CREAM)); }
    if (!s.all.length) txt('这一类还没有', [862, 340, 392, 40], 20, SOFT);
    if (s.pp > 1) { ctx.save(); if (!u.pp) ctx.globalAlpha *= .4; put(C.page_l, QL); ctx.restore(); ctx.save(); if (u.pp >= s.pp - 1) ctx.globalAlpha *= .4; put(C.page_r, QR); ctx.restore(); num((u.pp + 1) + ' / ' + s.pp, [1012, 593, 90, 26], 20, CREAM, 'center'); } else txt('点包里的东西就能卖', [900, 593, 316, 26], 15, '#b99b72');
    put(P.coin, [872, 659, 27, 27]); txt('灵石', [905, 659, 46, 28], 20, GOLD); num((S.hero.gold || 0).toLocaleString('en-US'), [958, 659, 104, 28], 22, CREAM); put(P.bounty, [1072, 659, 27, 27]); txt('悬赏点', [1104, 659, 68, 28], 20, GOLD); num(S.hero.xs || 0, [1179, 659, 60, 28], 22, CREAM); }
  // 详情：盖在乾坤袋的格子上；再点一下收起
  function tip(u, a, id, shop) { const it = ITEM_DB[id], [x, y, w, h] = TIP; ctx.fillStyle = '#1f1511'; ctx.fillRect(x + 6, y + 6, w - 12, h - 12); rim(P.detail, TIP, 36, 10, 1.15); put(P.slot_n, [x + 26, y + 26, 88, 88]); pic(id, [x + 36, y + 36, 68, 68]);
    let wx = ''; try { const e = (window.WX5 && WX5.GEAR[id]) || (window.CRAFT && CRAFT.MAT[id] && CRAFT.MAT[id].wx); if (e) wx = ' · ' + WX5.WX[e].n + '系'; } catch (e) {}
    txt(it.name, [x + 132, y + 30, w - 160, 38], 29, gcol(id, '#fff3cd'), { f: BR(), wt: 400, a: 'left' }); txt(a.catOf(id) + wx + '　已有 ' + a.have(id), [x + 132, y + 76, w - 160, 26], 17, SOFT, { a: 'left' });
    const X = x + 32, W = w - 64, Y = y + 132, foot = y + h - 74; ctx.fillStyle = 'rgba(214,168,96,.35)'; ctx.fillRect(X, Y - 8, W, 1); ctx.fillRect(X, foot - 8, W, 1);
    const roll = shop && u.mode === 'buy' && (u.armory || it.r406 || it.r467shop);
    if (it.slot && roll) { let rng = []; try { rng = u.armory || it.r406 ? a.ranges(id) : KEYS.filter(q => it[q]).map(q => [q, it[q], it[q]]); } catch (e) { rng = KEYS.filter(q => it[q]).map(q => [q, it[q], it[q]]); } let yy = Y + 6; for (const [q, l, m] of rng.slice(0, 5)) { txt(a.SN[q], [X, yy, 120, 32], 20, CREAM, { a: 'left' }); num((l > 0 ? '+' : '') + l + (m !== l ? ' ～ +' + m : ''), [X + 120, yy, W - 120, 32], 21, gcol(id, GOLD), 'right'); yy += 36; }
      const say = it.quality === 3 ? '精品：三条副属性、一孔' : it.quality === 2 ? '随机带两条副属性，两个孔' : it.quality === 1 ? '随机带一条副属性' : it.r467shop ? '' : '每件的数值都不一样'; if (say) { txt(say, [X, yy + 6, W, 28], 18, SOFT, { a: 'left' }); yy += 44; } else yy += 8; const d = effect(it); if (d) wrap(d, W, 17).slice(0, 5).forEach((l, i) => txt(l, [X, yy + i * 27, W, 27], 17, '#cdb68f', { a: 'left' })); }
    else if (it.slot && window.GEAR_TIP) { try { GEAR_TIP.inline(id, X, Y + 4, W, foot - Y - 16, { key: 'r1290', glow: false, cmp: S.hero.equip && S.hero.equip[it.slot] }); } catch (e) {} }
    else { let z = 20, l = wrap(effect(it), W, z); while (z > 15 && l.length * (z + 11) > foot - Y - 20) { z--; l = wrap(effect(it), W, z); } l.forEach((q, i) => txt(q, [X, Y + 8 + i * (z + 11), W, z + 11], z, CREAM, { a: 'left' })); }
    if (it.slot) { const M = a.members(), m = M[(u.member || 0) % M.length]; let cur; try { cur = a.deltas(m, id).cur; } catch (e) {} txt(a.whoName(m) + (M.length > 1 ? ' ›' : '') + '　现在：' + ((ITEM_DB[cur] || {}).name || '没穿'), [X, foot - 2, W, 26], 17, SOFT, { a: 'left' }); }
    txt('点一下收起', [X, foot + 24, W, 24], 15, '#b99b72'); }
  // ---------- 点 ----------
  async function tap(u, a, p) { if (!/^n:/.test(u.skin || '')) return old.tap(u, a, p); const s = state(u, a), snd = n => { try { playSnd(n, .7); } catch (e) {} }, mode = m => { u.mode = m; u.cat = u.page = u.tabAt = 0; fresh(u); snd('ui_click'); };
    if (hit(p, CLOSE, 8)) return true;
    if (u.tip2 && hit(p, TIP)) { const id = u.look || u.sel, n = a.members().length; if (id && ITEM_DB[id].slot && n > 1 && p.y > TIP[1] + TIP[3] - 84 && p.y < TIP[1] + TIP[3] - 48) u.member = ((u.member || 0) + 1) % n; else { u.tip2 = 0; u.look = null; } snd('ui_click'); return; }
    if (p.x >= 834) { const i = PTAB.findIndex((q, i) => hit(p, ptab(i), 2)); if (i >= 0) { if (u.pc !== PTAB[i][0]) { u.pc = PTAB[i][0]; u.pp = 0; u.look = null; snd('ui_click'); } return; }
      if (s.pp > 1) { if (hit(p, QL, 20)) { if (u.pp > 0) { u.pp--; snd('ui_click'); } return; } if (hit(p, QR, 20)) { if (u.pp < s.pp - 1) { u.pp++; snd('ui_click'); } return; } }
      const id = s.items.find((q, i) => { const r = slot(i); return hit(p, [r[0] - 4, r[1] - 2, 98, 110]); }); if (!id) return; snd('ui_click');
      if (!a.canSell(id)) { u.look = id; u.tip2 = 1; return; }
      if (u.mode === 'sell' && u.sel === id) { u.tip2 = u.tip2 ? 0 : 1; u.look = null; return; }
      if (u.mode !== 'sell') { u.mode = 'sell'; } u.cat = u.tabAt = 0; fresh(u); const L = a.shown().list, k = L.indexOf(id); if (k < 0) { u.look = id; u.tip2 = 1; return; } u.sel = id; u.page = Math.floor(k / 9); return; }
    { const q = tabsOf(u, s.cats).find(q => hit(p, q.r, 3)); if (q) { if (q.i < 0) { u.tabAt = (u.tabAt + 1) % q.n; snd('ui_click'); } else if (u.cat !== q.i) { u.cat = q.i; u.page = 0; fresh(u); snd('ui_click'); } return; } }
    if (hit(p, B1, 3)) { mode(u.armory ? (u.mode === 'back' ? 'buy' : 'back') : u.mode === 'sell' ? 'buy' : 'sell'); return; } if (u.armory && hit(p, B2, 3)) { mode(u.mode === 'sell' ? 'buy' : 'sell'); return; }
    if (s.pages > 1) { if (hit(p, PL, 20)) { if (u.page > 0) { u.page--; fresh(u); snd('ui_click'); } return; } if (hit(p, PR, 20)) { if (u.page < s.pages - 1) { u.page++; fresh(u); snd('ui_click'); } return; } }
    const id = u.sel; if (id) { const mx = a.maxQty(id); if (hit(p, MI, 6)) { if (u.qty > 1) { u.qty--; u.arm = null; snd('ui_click'); } return; } if (hit(p, PU, 5)) { if (u.qty < mx) { u.qty++; u.arm = null; snd('ui_click'); } return; } if (hit(p, MA, 5)) { if (mx > 1 && u.qty !== mx) { u.qty = mx; u.arm = null; snd('ui_click'); } return; } if (hit(p, BUY, 4)) { await a.trade(performance.now()); return; } }
    const i = s.ids.findIndex((q, i) => hit(p, cell(i), 2)); if (i >= 0) { const q = s.ids[i]; if (q === u.sel) { u.look = null; u.tip2 = u.tip2 ? 0 : 1; } else { const t = u.tip2 && !u.look; fresh(u); u.sel = q; u.tip2 = t ? 1 : 0; } snd('ui_click'); } }
  Object.assign(R778, { prepare, draw, tap });
  window.R1290 = { LL, kindOf, load, state, cell, slot, tabsOf, kit: { hit, put, nine, rim, three, txt, num, segs, wrap, pic, src, effect }, R: { B1, B2, PL, PR, MI, PU, MA, BUY, CLOSE, TIP } };
})();
