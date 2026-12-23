// R1254 · 天剑集市四间铺子开张（作者 12-23：「材料、宝石不知道去哪弄」「应该有专门卖材料的一个商人」「天剑商阁里面有很多还没有利用上的，去利用上」）
//   天剑商阁（store129）：卖打造料——炼气 30、凝丹 150（每天 10 份）、凝丹稀有 600（每天 3 份）。引魂料、首领核心料不卖。原来的破阵灵晶、灵犀玉坠留在「奇珍」。
//   寻宝阁（store132 大帐篷）：万宝转轮的分号，抽数、保底、每段 20 抽都和玄天城万宝楼共用一份（r852/board.js）。
//   宝石铺（store131）：十种宝石一级常备 300；二级 750，每天 3 颗。经验宝石不卖。
//   换料铺（store133 葫芦房）：同一档三份换一份，想要哪种换哪种。引魂料也能换；首领核心料、妖王内丹、星辰砂不换。
//   灵草摊添五样药材，学会炼丹以后再添丹方。丹药只在老丹师的摊子（r986/market.js）。
//   每天限量按现实日（r968 那只不能往回拨的钟），记在 S.flags.r1254；老存档没有这一项就当今天还没买过。
//   货架版面照兵甲坊（r800）：招牌、货架、右栏由 r800 和集市房子的原图拼成，托盘用 R1240MAT，没载到就退回普通物品图标。
// 关掉：网址加 ?r1254off
(function () {
  'use strict';
  if (window.R1254 || new URLSearchParams(location.search).has('r1254off') || !window.CRAFT || !window.R386_KIT || !window.R402_SHOP || !window.TMAPS && typeof TMAPS === 'undefined') return;
  const CR = CRAFT, MAT = CR.MAT, K = R386_KIT, { BR, KAI, NUM, inR } = K, MAP = 'tj_market', DIR = 'r1254shop/', V = '?v=1';
  const F = () => (S.flags = S.flags || {}), H = () => S.hero, has = id => !!ITEM_DB[id], have = id => { try { return itemCount(id) || 0; } catch (e) { return 0; } };
  const snd = (n, v) => { try { playSnd(n, v || .6); } catch (e) {} };

  // ================= 一、货单、定价、限量 =================
  const PRICE = { q1: 30, q2: 150, b2: 600, gem1: 300, gem2: 750 }, DAY = { q2: 10, b2: 3, gem2: 3 };
  const NOSWAP = { m_neidan: 1, m_xcsha: 1 };   // 星痕剑进阶、丹药要用的，不进换料
  const tierOf = id => { const m = MAT[id]; if (!m || m.q === 'gold' || NOSWAP[id]) return null; return m.g === 0 ? 'wx' : (m.q === 'blue' ? 'b' : 'q') + m.g; };
  const WXO = { jin: 0, mu: 1, shui: 2, huo: 3, tu: 4 }, CO = { W: 0, A: 1 };
  const byKind = (a, b) => (CO[MAT[a].c] ?? 2) - (CO[MAT[b].c] ?? 2) || (WXO[MAT[a].wx] ?? 9) - (WXO[MAT[b].wx] ?? 9) || (a < b ? -1 : 1);
  const matsOf = t => Object.keys(MAT).filter(id => has(id) && tierOf(id) === t).sort(byKind);
  const GK = ['zat', 'zap', 'zcr', 'zcd', 'zpt', 'zxx', 'zhl', 'zdf', 'zhp', 'zsp'], gems = lv => GK.map(k => 'g_' + k + (lv > 1 ? lv : '')).filter(has);
  const RARE = ['yunxingshi', 'c_jade'], HERB = ['h957_qingling', 'h957_chiyang', 'h957_hanquan', 'h957_jinxian', 'h957_huangjing'], FANG = ['f957_dahuan', 'f957_xuangui', 'f957_chiyang'];
  const kindOf = id => /^g_z..2$/.test(id) ? 'gem2' : /^g_z..$/.test(id) ? 'gem1' : tierOf(id);
  const now = () => window.GX_NOW ? GX_NOW() : Date.now();
  const dayNo = () => { const x = new Date(now()); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
  function rec() { const f = F(), t = dayNo(); let r = f.r1254; if (!r || typeof r !== 'object') r = f.r1254 = { d: t, n: {} }; if (t > (r.d || 0)) { r.d = t; r.n = {}; } r.n = r.n || {}; return r; }   // 日子只往后走才补货
  const leftOf = k => DAY[k] ? Math.max(0, DAY[k] - (rec().n[k] || 0)) : 99;
  const KN = { q2: '凝丹料', b2: '稀有料', gem2: '二级宝石' };
  const fangOpen = id => { try { const A = R957.A(); if (!A.learned || have(id)) return false; const r = R957.RECIPES.find(q => 'f957_' + q.id === id || q.fang === id || q.f === id); return !(r && R957.known(r)) && !A.known[id.slice(5)]; } catch (e) { return false; } };
  const RULE = {
    天剑商阁: { key: 'special', ids: () => [...matsOf('q1'), ...matsOf('q2'), ...matsOf('b2'), ...RARE.filter(has)] },
    宝石铺: { key: 'gem', ids: () => [...gems(1), ...gems(2)] },
    百草轩: { key: null, ids: () => ['moon_dew', ...HERB, ...FANG.filter(fangOpen)].filter(has) },
  };
  for (const w in RULE) Object.assign(RULE[w], { who: w, price: id => PRICE[kindOf(id)] ?? null, left: id => /^f957_/.test(id) ? (have(id) ? 0 : 1) : leftOf(kindOf(id)),
    full: id => { const k = kindOf(id); return KN[k] ? '今天的' + KN[k] + '只剩 ' + leftOf(k) + ' 份了，明日再补' : '这件已经有了'; }, bought: (id, n) => { const k = kindOf(id); if (DAY[k]) { const r = rec(); r.n[k] = (r.n[k] || 0) + n; } } });
  const rule = who => (RULE[who] && (who !== '百草轩' || (typeof world !== 'undefined' && world.mapName === MAP))) ? RULE[who] : null;
  // 「哪里有卖」读的货单
  const reg = () => { const o = window.R1240SHOP = window.R1240SHOP || {}; o['天剑商阁（天剑集市）'] = ['q1', 'q2', 'b2'].flatMap(matsOf); o['宝石铺（天剑集市）'] = [...gems(1), ...gems(2)]; o['百草轩（天剑集市）'] = HERB.filter(has); };
  reg();

  // ================= 二、版面 =================
  const ART = {}, art = (n, dir) => { const p = (dir || DIR) + n + '.webp'; let o = ART[p]; if (!o) { o = ART[p] = new Image(); o.src = p + (dir ? '?v=1' : V); try { window.IMG_GUARD && IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const NEED = [['cabinet'], ['side'], ['action', 'r800/'], ['card', 'r800/'], ['controls', 'r800/']];   // 展台图不算必需：没载到只是少个台子，不退回旧货架
  const TF = '"GuxingDF","R201MS",' + '"GuxingWKB",' + FONT, KF = '"GuxingWKB","R201WK",' + FONT, NF = '"Times New Roman","R201NS",' + FONT;
  const GOLD = '#ffdf96', CREAM = '#fff2d5', PALE = '#d9bd94', RED = '#ff9f83', GREEN = '#9ae3a8', DIM = '#9a8468';
  const COL = { gold: '#ffd876', blue: '#8fc4ff', plain: '#f4e6cb' }, WXN = { jin: '金', mu: '木', shui: '水', huo: '火', tu: '土' }, REALM = { 0: '五行精', 1: '炼气境', 2: '凝丹境', 3: '引魂境' };
  const M = () => window.R1240MAT, frameOf = id => { try { return M().frame(id); } catch (e) { return MAT[id] && MAT[id].q === 'blue' ? 'blue' : 'plain'; } }, colOf = id => { const it = ITEM_DB[id] || {}; return it.slot && typeof GEAR_COL === 'function' ? GEAR_COL(id) || CREAM : COL[frameOf(id)] || CREAM; };
  function show(im, x, y, w, h) { if (im) ctx.drawImage(im, x, y, w, h); }
  function txt(s, x, y, z, c, a, w, f) { s = String(s); ctx.save(); const wt = f === TF ? '400 ' : '600 '; ctx.font = wt + z + 'px ' + (f || KF); if (w) while (z > 11 && ctx.measureText(s).width > w) { z -= 1; ctx.font = wt + z + 'px ' + (f || KF); } ctx.textAlign = a || 'left'; ctx.textBaseline = 'middle'; ctx.shadowColor = '#000d'; ctx.shadowBlur = 2; ctx.shadowOffsetY = 1; ctx.fillStyle = c || CREAM; ctx.fillText(s, x, y + 1); ctx.restore(); }
  function lines(s, w, z) { ctx.save(); ctx.font = '600 ' + z + 'px ' + KF; const out = []; let t = ''; for (const c of String(s)) { if (ctx.measureText(t + c).width > w && !/[，。、；：！？）」]/.test(c)) { out.push(t); t = c; } else t += c; } if (t) out.push(t); ctx.restore(); return out; }
  function para(s, x, y, w, z, c, lh, max) { const l = lines(s, w, z); l.slice(0, max).forEach((q, i) => txt(i === max - 1 && l.length > max ? q.slice(0, -1) + '…' : q, x, y + i * lh, z, c)); return Math.min(max, l.length) * lh; }
  function edge(x, y, w, h, r, fill, stroke, l) { ctx.beginPath(); ctx.moveTo(x + r, y); for (const [a, b] of [[w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]]) ctx.lineTo(x + a, y + b); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = l || 1; ctx.stroke(); } }
  const grad = (y, h, ...c) => { const g = ctx.createLinearGradient(0, y, 0, y + h); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); return g; };
  function button(r, t, on, dis, z) { edge(r.x, r.y + 2, r.w, r.h - 4, 6, grad(r.y, r.h, ...(on ? ['#926035', '#51311e'] : ['#482e20', '#160e0a'])), dis ? '#6d543a' : on ? GOLD : '#a27a4d'); edge(r.x + 3, r.y + 5, r.w - 6, r.h - 10, 4, null, dis ? '#7a5e4055' : '#d0a26677'); txt(t, r.x + r.w / 2, r.y + r.h / 2, z || 17, dis ? DIM : on ? CREAM : GOLD, 'center', r.w - 14); }
  const sprite = (x, y, w, h, X, Y, W, Hh) => { const c = art('controls', 'r800/'); if (c) ctx.drawImage(c, x, y, w, h, X, Y, W || w, Hh || h); };
  function money(p, x, y, z, c, w) { show(art('spirit_stone', 'r155/'), x, y - z / 2, z, z); txt(p, x + z + 4, y, z, c || GOLD, 'left', w, NF); }
  // 一只托盘：材料、装备走 itemIcon（R1240MAT 已经接管），宝石和杂货自己垫一只托盘
  function tray(id, x, y, s) { const it = ITEM_DB[id] || {}, m = M(); if (m && !MAT[id] && !it.slot) { const t = m.im('r1240mat/tray_' + frameOf(id) + '.webp'); if (t) { ctx.drawImage(t, x - s / 2, y - s / 2, s, s); if (m.pic(ctx, id, x, y, Math.round(s * .67))) return; itemIcon(id, x, y, s * .33); return; } } try { itemIcon(id, x, y, s / 2.24); } catch (e) {} }
  const emblem = (id, x, y, r) => { const w = MAT[id] && MAT[id].wx; if (w) try { WX5.emblem(w, x, y, r, 1); } catch (e) {} };
  const PART = { W: '兵器、护腕、饰品', A: '衣甲、鞋履' };
  const partOf = id => { const it = ITEM_DB[id] || {}; if (MAT[id]) return '打' + (PART[MAT[id].c] || '哪个部位都行'); if (it.gem) { const m = /镶进(.+?)的孔/.exec(it.desc || ''); return m ? '镶' + m[1] : '镶嵌'; } return it.slot ? '饰品' : '奇珍'; };
  const effOf = id => { const m = /「(.+?)」/.exec((ITEM_DB[id] || {}).desc || ''); return m ? m[1] : ''; };
  const nameOf = id => { const it = ITEM_DB[id] || {}; return it.gem ? String(it.name).split('·')[0] : it.name; };
  const TITLE = { special: '天剑商阁', treasure: '寻宝阁', gem: '宝石铺', swap: '换料铺' }, SUB = { special: '打造材料', treasure: '万宝转轮', gem: '镶嵌宝石', swap: '三份换一份' };
  const CLOSE = { x: 1158, y: 24, w: 92, h: 42 }, CELL = i => ({ x: 29 + 195 * (i % 4), y: 246 + 106 * Math.floor(i / 4), w: 191, h: 84 }), PER = 12;
  const SX = 857, SW = 400, CX = 1057;   // 右栏
  function shell(key) {
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = '#0e0906'; ctx.fillRect(0, 0, 1280, 720);
    show(art('sign_' + key), 0, 0, 834, 195); show(art('cabinet'), 0, 195, 834, 525); show(art('side'), 834, 0, 446, 720);
    ctx.save(); ctx.font = '400 50px ' + TF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const g = ctx.createLinearGradient(0, 66, 0, 120); g.addColorStop(0, '#fff3c9'); g.addColorStop(.55, '#f3cf7f'); g.addColorStop(1, '#c08b45'); ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; ctx.fillStyle = g; ctx.fillText([...TITLE[key]].join('\u200a'), 357, 93); ctx.restore();
    txt('天剑集市 · ' + SUB[key], 370, 156, 19, CREAM, 'center'); for (const s of [-1, 1]) { ctx.fillStyle = '#d8a95e88'; ctx.fillRect(s < 0 ? 238 : 470, 156, 32, 1); }
    button(CLOSE, '关 闭', false, false, 18);
  }
  function tabs(list, on, x0, w) { list.forEach((t, i) => { const x = x0 + i * w; if (i === on) edge(x + 2, 199, w - 6, 38, 6, grad(199, 38, '#8a5a30', '#4a2c18'), GOLD, 1.4); txt(t, x + w / 2 - 1, 218, 20, i === on ? CREAM : '#e0c391', 'center', w - 12); if (i && i !== on && i - 1 !== on) { ctx.fillStyle = '#c4935255'; ctx.fillRect(x - 2, 206, 1, 24); } }); }
  function card(i, id, on, dim) { const r = CELL(i); if (on) { ctx.save(); ctx.shadowColor = '#ffb555'; ctx.shadowBlur = 8; show(art('card', 'r800/'), r.x, r.y, r.w, r.h); edge(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6, grad(r.y, r.h, '#f9c27160', '#ac642a30', '#f5b36159'), GOLD, 2); ctx.restore(); } else show(art('card', 'r800/'), r.x, r.y, r.w, r.h); ctx.save(); if (dim) ctx.globalAlpha *= .5; tray(id, r.x + 38, r.y + 42, 68); emblem(id, r.x + 14, r.y + 67, 10); ctx.restore(); return r; }
  function pager(p, n) { txt('◀', 335, 584, 14, p ? GOLD : '#836f5b', 'center'); txt((p + 1) + '  /  ' + n, 396, 584, 19, CREAM, 'center'); txt('▶', 457, 584, 14, p + 1 < n ? GOLD : '#836f5b', 'center'); }
  const pageTap = p => p.x > 303 && p.x < 491 && p.y > 560 && p.y < 608 ? (p.x < 396 ? -1 : 1) : 0;
  // 右栏：展台 + 名字 + 几枚小牌
  function stand(id, chips, big) { const st = art('stage', 'r1240mat/'); if (st) ctx.drawImage(st, CX - 165, 62, 330, 330 * st.height / st.width); const t = performance.now() / 1000, y = 192 + Math.sin(t * 1.4) * 2.5, f = frameOf(id); if (f !== 'plain') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(CX, 190, 8, CX, 190, 130); g.addColorStop(0, 'rgba(' + (f === 'gold' ? '255,190,70' : '90,160,255') + ',.26)'); g.addColorStop(1, 'rgba(90,160,255,0)'); ctx.fillStyle = g; ctx.fillRect(CX - 140, 70, 280, 250); ctx.restore(); }
    let ok = false; try { ok = M().pic(ctx, id, CX, y, big || 128); } catch (e) {} if (!ok) try { itemIcon(id, CX, y, 52); } catch (e) {}
    txt(ITEM_DB[id].name, CX, 334, 30, colOf(id), 'center', 330, TF); chips = chips.filter(Boolean); ctx.save(); ctx.font = '600 16px ' + KF; const w = chips.map(c => ctx.measureText(c[0]).width + 24); ctx.restore(); let x = CX - (w.reduce((a, b) => a + b, 0) + (chips.length - 1) * 8) / 2; chips.forEach((c, i) => { edge(x, 356, w[i], 27, 6, '#2c1b11d0', '#a27a4d'); txt(c[0], x + w[i] / 2, 370, 16, c[1] || '#ecd3a2', 'center'); x += w[i] + 8; }); }
  function info(rows, y, bottom) { for (const [k, s, c, max] of rows) { if (!s || y > bottom - 20) continue; txt(k, SX + 10, y, 17, '#ffcf83'); y += para(s, SX + 58, y, SW - 74, 17, c || CREAM, 23, Math.min(max || 2, Math.floor((bottom - y) / 23) + 1)) + 6; } return y; }
  function purse(y) { ctx.fillStyle = '#bd91535c'; ctx.fillRect(SX + 6, y - 24, SW - 12, 1); txt('身上灵石', SX + 14, y, 18, PALE); money((H().gold || 0).toLocaleString('en-US'), SX + 100, y, 22, GOLD, 200); }

  // ---------- 货架页（天剑商阁、宝石铺）：买卖仍由 R402 执行，这里只管画和点 ----------
  const TB = { special: [['炼气料', 'q1'], ['凝丹料', 'q2'], ['稀有料', 'b2'], ['奇珍', null]], gem: [['一级宝石', 'gem1'], ['二级宝石', 'gem2']] };
  const PF = [['兵器 · 护腕 · 饰品', 'W', 190], ['衣甲 · 鞋履', 'A', 122]], PF0 = 498;
  const B_MODE = { x: 44, y: 565, w: 126, h: 39 };
  const ST = { t: 0, part: '' };
  const SELLT = [['材料', id => !!MAT[id]], ['装备', id => !!ITEM_DB[id].slot], ['其他', id => !MAT[id] && !ITEM_DB[id].slot]];
  function goods(u, a) { const list = a.shown().list; if (u.mode === 'sell') return list.filter(SELLT[Math.min(2, ST.t)][1]); const t = TB[u.rule.key][ST.t] || TB[u.rule.key][0]; return list.filter(id => t[1] ? kindOf(id) === t[1] : !kindOf(id) || RARE.includes(id)).filter(id => !ST.part || !MAT[id] || MAT[id].c === ST.part || !MAT[id].c); }
  function state(u, a) { u.cat = 0; const l = goods(u, a), n = Math.max(1, Math.ceil(l.length / PER)); u.page = Math.max(0, Math.min(n - 1, u.page)); const ids = l.slice(u.page * PER, u.page * PER + PER); if (!ids.includes(u.sel)) { u.sel = ids[0] || null; u.qty = 1; u.arm = null; } u.qty = Math.max(1, Math.min(u.qty, u.sel ? Math.max(1, a.maxQty(u.sel)) : 1)); return { ids, n }; }
  function draw(u, a) {
    const key = u.rule.key, sell = u.mode === 'sell', { ids, n } = state(u, a), t = performance.now(); ctx.save();
    try {
      shell(key);
      if (sell) tabs(SELLT.map(q => q[0]), ST.t, 30, 122); else { tabs(TB[key].map(q => q[0]), ST.t, 30, 112); if (key === 'special' && ST.t < 3) { let x = PF0; for (const [s, k, w] of PF) { const on = ST.part === k; edge(x, 202, w - 8, 32, 5, on ? '#7a4f2bd0' : '#241711c0', on ? GOLD : '#7d6041'); txt(s, x + w / 2 - 4, 218, 16, on ? CREAM : '#cfae7f', 'center'); x += w; } } }
      ids.forEach((id, i) => { const p = a.priceOf(id), poor = !sell && !a.maxQty(id), k = kindOf(id), out = !sell && DAY[k] && !leftOf(k), r = card(i, id, id === u.sel, poor), x = r.x + 77, c = have(id);
        txt(nameOf(id), x, r.y + 20, 19, colOf(id), 'left', 108); if (out) txt('售完', x, r.y + 43, 16, RED); else money(p, x, r.y + 43, 17, poor ? RED : GOLD); if (c) txt((sell ? '×' : '有 ') + c, r.x + r.w - 9, r.y + 43, 15, sell ? CREAM : GREEN, 'right'); txt(partOf(id), x, r.y + 65, 14, id === (typeof u === 'undefined' ? X.sel : u.sel) ? '#fff0cf' : '#cdb088', 'left', 110); });
      if (!ids.length) txt(sell ? '这一类没有能卖的' : '这一类暂时没有货', 420, 397, 24, PALE, 'center');
      button(B_MODE, sell ? '返回买入' : '卖出', sell); pager(u.page, n);
      const lim = !sell && TB[key][ST.t] && DAY[TB[key][ST.t][1]], msg = u.msg && t - u.msgT < 3300;
      txt(msg ? u.msg : sell ? '选中东西，在下面卖出' : lim ? KN[TB[key][ST.t][1]] + '每天进货 ' + lim + ' 份，今天还剩 ' + leftOf(TB[key][ST.t][1]) + ' 份' : '常备，不限量', 797, 584, 16, msg ? (u.msgOk ? GREEN : RED) : lim && !leftOf(TB[key][ST.t][1]) ? RED : PALE, 'right', 318);
      const id = u.sel, it = id && ITEM_DB[id];
      if (it) { const p = a.priceOf(id), mx = a.maxQty(id), k = kindOf(id), out = !sell && DAY[k] && !leftOf(k);
        txt(nameOf(id), 82, 633, 22, colOf(id), 'left', 106, TF); txt('单价', 82, 665, 16, PALE); money(p, 120, 665, 17); txt('数量', 209, 650, 17); sprite(0, 89, 197, 41, 256, 630); txt(u.qty, 324, 650, 20, CREAM, 'center'); txt(sell ? '可得' : '合计', 495, 632, 17, PALE); money(p * u.qty, 495, 665, 21, !sell && !mx ? RED : GOLD);
        ctx.save(); if (!mx) ctx.globalAlpha *= .6; show(art('action', 'r800/'), 587, 616, 210, 68); ctx.restore(); const arm = sell && u.arm && u.arm.id === id && t - u.arm.t < 3500; txt(out ? '今日售完' : !mx ? '灵石不足' : sell ? (arm ? '确认卖出' : '卖 出') : '购 买', 692, 650, 29, mx ? CREAM : PALE, 'center', 160, TF);
        detail(id, sell, a); }
      purse(664);
    } finally { ctx.restore(); }
  }
  function detail(id, sell, a) { const it = ITEM_DB[id], m = MAT[id], k = kindOf(id);
    stand(id, m ? [[REALM[m.g]], [m.q === 'blue' ? '稀有' : '常见', COL[m.q] || CREAM], m.wx && ['五行·' + WXN[m.wx]], ['有 ' + have(id) + ' 份', GREEN]] : it.gem ? [[(k === 'gem2' ? '二' : '一') + '级'], ['有 ' + have(id) + ' 颗', GREEN]] : [['有 ' + have(id) + ' 件', GREEN]]);
    let src = []; if (m) try { src = M().from(id).filter(q => q[0] !== '有卖').slice(0, 2).map(q => [q[0], q[1], CREAM, 2]); } catch (e) {}
    const d = String(it.desc || '').replace(/【[^】]*】/g, '').replace(/（(?:蓝框 · )?(?:凝丹|引魂)境料[^）]*）/, '').replace(/镶进.*$/, '').trim();
    const st = it.slot ? Object.keys(a.SN).filter(s => it[s]).map(s => a.SN[s] + ' +' + it[s]).join('　') : '';
    info([...src, m && ['用处', '剑炉打造' + (PART[m.c] || '，哪个部位都能放') + '。三到五份开一炉' + (m.g === 2 ? '，凝丹料占几成，就有几成机会出凝丹境的装备' : m.g === 1 ? '，全放炼气料出的是炼气境的装备' : ''), CREAM, 3], it.gem && ['效果', effOf(id), GREEN], it.gem && ['镶在', (/镶进(.+?)的孔/.exec(it.desc || '') || [0, ''])[1]], it.gem && ['合成', '两颗一样的，剑炉「宝石合成」合一颗高一级的'], st && ['属性', st, GREEN], d && !it.gem && ['说明', d, PALE, 3]].filter(Boolean), 410, 634); }
  async function tap(u, a, p) {
    if (inR(p, CLOSE)) return true; const key = u.rule.key, sell = u.mode === 'sell', { ids, n } = state(u, a), re = () => { u.page = 0; u.sel = null; u.qty = 1; u.arm = null; u.msg = ''; snd('ui_click'); };
    if (p.y > 194 && p.y < 242) { const w = sell ? 122 : 112, i = Math.floor((p.x - 30) / w), len = sell ? 3 : TB[key].length; if (i >= 0 && i < len) { if (ST.t !== i) { ST.t = i; re(); } return; } if (!sell && key === 'special' && ST.t < 3) { let x = PF0; for (const [, k, w2] of PF) { if (p.x >= x && p.x < x + w2) { ST.part = ST.part === k ? '' : k; re(); return; } x += w2; } } return; }
    if (inR(p, B_MODE)) { u.mode = sell ? 'buy' : 'sell'; ST.t = 0; ST.part = ''; re(); return; }
    const pg = pageTap(p); if (pg) { const q = u.page + pg; if (q >= 0 && q < n) { u.page = q; u.sel = null; u.qty = 1; snd('ui_click'); } return; }
    const i = ids.findIndex((_, j) => inR(p, CELL(j))); if (i >= 0) { if (u.sel !== ids[i]) { u.sel = ids[i]; u.qty = 1; u.arm = null; u.msg = ''; snd('ui_click'); } return; }
    if (!u.sel) return; const mx = a.maxQty(u.sel);
    if (p.y > 620 && p.y < 682 && p.x > 250 && p.x < 458) { u.qty = Math.max(1, Math.min(Math.max(1, mx), p.x < 300 ? u.qty - 1 : p.x < 350 ? u.qty : p.x < 394 ? u.qty + 1 : mx)); u.arm = null; snd('ui_click'); return; }
    if (p.x > 584 && p.x < 802 && p.y > 610 && p.y < 690) { if (!mx) { u.msg = !sell && !leftOf(kindOf(u.sel)) ? u.rule.full(u.sel).replace('只剩 0 份了', '卖完了') : '灵石不够'; u.msgOk = false; u.msgT = performance.now(); snd('ui_cancel'); return; } await a.trade(performance.now()); }
  }
  const preload = () => { for (const q of NEED) art(...q); art('stage', 'r1240mat/'); for (const k in TITLE) art('sign_' + k); art('spirit_stone', 'r155/'); };   // 一进集市就先载，点掌柜时不用等
  const okNow = key => [...NEED, ['sign_' + key]].every(q => art(...q));
  const ready = async key => { const l = [...NEED, ['sign_' + key]]; for (let i = 0; i < 40; i++) { if (l.every(q => art(...q))) return true; await new Promise(r => setTimeout(r, 50)); } return l.every(q => art(...q)); };
  // 网慢时先用普通货架开门，图一到就换过来
  setInterval(() => { try { const u = R402_SHOP.UI; if (u.open && !u.hide && !u.skin && u.rule && u.rule.key && okNow(u.rule.key)) { u.page = 0; u.sel = null; u.skin = 'r1254'; } } catch (e) {} }, 300);
  if (window.R778) { const p0 = R778.prepare, d0 = R778.draw, t0 = R778.tap;
    R778.prepare = async function (title, who) { const r = R402_SHOP.UI.rule; if (r && r.key && RULE[who] === r) { ST.t = 0; ST.part = ''; if (await ready(r.key)) return 'r1254'; return null; } return p0.apply(this, arguments); };
    R778.draw = function (u, a) { return u.skin === 'r1254' ? draw(u, a) : d0.apply(this, arguments); };
    R778.tap = function (u, a, p) { return u.skin === 'r1254' ? tap(u, a, p) : t0.apply(this, arguments); }; }

  // ---------- 获得物品框：铺子的画面垫在下面 ----------
  async function gotItem(layer, st, id, n, title) { if (!window.itemGet) return; st.hide = true; const li = S.overlay.indexOf(layer); if (li >= 0) S.overlay.splice(li, 1);
    const gi = S.overlay.findIndex(o => o && o.draw && /IG\.items|itemget_frame/.test(String(o.draw))); if (gi >= 0) { S.overlay.splice(gi, 0, layer); st.under = true; }
    try { input.tapped = null; await itemGet([{ icon: 'item:' + id, id, name: ITEM_DB[id].name, count: '×' + n, desc: ITEM_DB[id].desc || '' }], title); } catch (e) {}
    const i2 = S.overlay.indexOf(layer); if (i2 >= 0) S.overlay.splice(i2, 1); if (st.open) S.overlay.push(layer); st.hide = st.under = false; st.taps.length = 0; try { input.tapped = null; } catch (e) {} }

  // ---------- 换料铺：同一档三份换一份 ----------
  const XT = [['炼气料', 'q1'], ['凝丹料', 'q2'], ['凝丹稀有', 'b2'], ['引魂料', 'q3'], ['引魂稀有', 'b3'], ['五行精', 'wx']];
  const X = { open: false, hide: false, under: false, taps: [], t: 0, page: 0, sel: null, give: [], msg: '', ok: false, msgT: 0, arm: 0, gp: 0 };
  const SLOT = i => ({ x: SX + 62 + i * 96, y: 330, w: 84, h: 84 }), OWN = i => ({ x: SX + 12 + (i % 5) * 76, y: 470 + Math.floor(i / 5) * 78, w: 72, h: 72 }), OPER = 10, B_X = { x: SX + 40, y: 634, w: 320, h: 56 }, OPG = [{ x: SX + 262, y: 432, w: 60, h: 32 }, { x: SX + 328, y: 432, w: 60, h: 32 }];
  const tierNow = () => XT[X.t][1], own = () => matsOf(tierNow()).filter(id => id !== X.sel && have(id) > 0).sort((a, b) => have(b) - have(a));
  const used = id => X.give.filter(u => u.id === id).length, usedLn = (id, ln) => X.give.filter(u => u.id === id && (u.ln || '') === (ln || '')).length;
  // 先拿没带属性的，再拿带得最差的
  function unit(id) { const l = CR.stacks(id).slice().reverse(); for (const s of l) if (s.n > usedLn(id, s.ln)) return { id, ln: s.ln || null }; return null; }
  function fill() { X.give = []; X.arm = 0; if (!X.sel) return; for (;;) { let best = null, bn = 0; for (const id of own()) { const plain = CR.stacks(id).filter(s => !s.ln).reduce((t, s) => t + s.n, 0) - usedLn(id, null); if (plain > bn) { bn = plain; best = id; } } if (!best || X.give.length >= 3) break; X.give.push({ id: best, ln: null }); } while (X.give.length < 3) { const id = own().find(q => have(q) > used(q)); const u = id && unit(id); if (!u) break; X.give.push(u); } }
  const say1 = (s, ok) => { X.msg = s; X.ok = !!ok; X.msgT = performance.now(); if (!ok) snd('ui_cancel'); };
  function xdraw() { const t = performance.now(), list = matsOf(tierNow()), n = Math.max(1, Math.ceil(list.length / PER)); X.page = Math.min(X.page, n - 1); const ids = list.slice(X.page * PER, X.page * PER + PER); ctx.save();
    try { shell('swap'); tabs(XT.map(q => q[0]), X.t, 30, 130);
      ids.forEach((id, i) => { const r = card(i, id, id === X.sel), x = r.x + 77, c = have(id); txt(nameOf(id), x, r.y + 20, 19, colOf(id), 'left', 108); txt('三份换一', x, r.y + 43, 15, GOLD); txt(c ? '有 ' + c : '没有', r.x + r.w - 9, r.y + 43, 15, c ? GREEN : DIM, 'right'); txt(partOf(id), x, r.y + 65, 14, id === (typeof u === 'undefined' ? X.sel : u.sel) ? '#fff0cf' : '#cdb088', 'left', 110); });
      pager(X.page, n); const msg = X.msg && t - X.msgT < 3300; txt(msg ? X.msg : '先在架上挑想要的，再放上同一档的三份料', 797, 584, 16, msg ? (X.ok ? GREEN : RED) : PALE, 'right', 318);
      const tot = own().reduce((s, id) => s + have(id), 0); txt('这一档能拿来换的', 212, 634, 17, PALE); txt(tot + ' 份', 212, 664, 21, tot ? CREAM : DIM); txt(X.sel ? '最多能换 ' + Math.floor(tot / 3) + ' 份' : '三份换一份', 492, 634, 18, CREAM); txt('首领核心料、妖王内丹、星辰砂不换', 492, 664, 15, DIM);
      if (!X.sel) { txt('想要哪一样？', CX, 300, 28, GOLD, 'center', 0, TF); txt('点左边架上的一样', CX, 344, 18, PALE, 'center'); }
      else { tray(X.sel, CX, 136, 124); emblem(X.sel, CX - 44, 180, 15); txt(ITEM_DB[X.sel].name, CX, 222, 28, colOf(X.sel), 'center', 320, TF); txt(partOf(X.sel) + '　·　有 ' + have(X.sel) + ' 份', CX, 254, 16, '#ecd3a2', 'center', 370);
        txt('拿这三份换', CX, 304, 18, GOLD, 'center'); for (const s of [-1, 1]) { ctx.fillStyle = '#bd91535c'; ctx.fillRect(s < 0 ? SX + 20 : CX + 64, 304, 116, 1); }
        for (let i = 0; i < 3; i++) { const r = SLOT(i), u = X.give[i], im = M() && M().im('r1240mat/tray_empty.webp'); if (u) { tray(u.id, r.x + 42, r.y + 42, 84); emblem(u.id, r.x + 13, r.y + 71, 11); if (u.ln) { edge(r.x + 4, r.y + 60, 76, 20, 4, '#120a06d8', null); txt(CR.lineText(u.ln, true), r.x + 42, r.y + 70, 13, GREEN, 'center', 72); } } else if (im) ctx.drawImage(im, r.x, r.y, 84, 84); else edge(r.x, r.y, 84, 84, 6, '#1a110b', '#7d6041'); }
        const o = own(), np = Math.max(1, Math.ceil(o.length / OPER)); X.gp = Math.min(X.gp, np - 1); txt('身上这一档的料', SX + 14, 448, 17, PALE); if (np > 1) { button(OPG[0], '◀', false, !X.gp, 14); button(OPG[1], '▶', false, X.gp >= np - 1, 14); }
        if (!o.length) txt('这一档身上没有别的料', CX, 530, 19, DIM, 'center'); o.slice(X.gp * OPER, X.gp * OPER + OPER).forEach((id, i) => { const r = OWN(i), c = have(id) - used(id); ctx.save(); if (!c) ctx.globalAlpha *= .4; tray(id, r.x + 36, r.y + 36, 72); emblem(id, r.x + 12, r.y + 60, 9); ctx.restore(); edge(r.x + 44, r.y + 50, 26, 19, 4, '#120a06d8', null); txt(c, r.x + 57, r.y + 60, 15, c ? '#fff4dc' : DIM, 'center'); });
        const can = X.give.length === 3, ln = X.give.some(u => u.ln); ctx.save(); if (!can) ctx.globalAlpha *= .6; show(art('action', 'r800/'), B_X.x, B_X.y - 2, B_X.w, B_X.h + 4); ctx.restore(); txt(!can ? '还差 ' + (3 - X.give.length) + ' 份' : X.arm && t - X.arm < 3500 ? '里头有带属性的，再点一次' : '换 一 份', CX, 662, X.arm && t - X.arm < 3500 && can ? 20 : 27, can ? CREAM : PALE, 'center', 280, TF); }
    } finally { ctx.restore(); } }
  async function xtap(p) { const list = matsOf(tierNow()), n = Math.max(1, Math.ceil(list.length / PER));
    if (p.y > 194 && p.y < 242 && p.x > 30 && p.x < 810) { const i = Math.floor((p.x - 30) / 130); if (i !== X.t && XT[i]) { X.t = i; X.page = 0; X.gp = 0; X.sel = null; X.give = []; X.msg = ''; snd('ui_click'); } return; }
    const pg = pageTap(p); if (pg) { const q = X.page + pg; if (q >= 0 && q < n) { X.page = q; snd('ui_click'); } return; }
    const ids = list.slice(X.page * PER, X.page * PER + PER), i = ids.findIndex((_, j) => inR(p, CELL(j))); if (i >= 0) { X.sel = ids[i]; X.gp = 0; X.msg = ''; fill(); snd('ui_click'); return; }
    if (!X.sel) return; for (let j = 0; j < 3; j++) if (inR(p, SLOT(j)) && X.give[j]) { X.give.splice(j, 1); X.arm = 0; snd('ui_click'); return; }
    const o = own(), np = Math.max(1, Math.ceil(o.length / OPER)); for (let j = 0; j < 2; j++) if (np > 1 && inR(p, OPG[j])) { const q = X.gp + (j ? 1 : -1); if (q >= 0 && q < np) { X.gp = q; snd('ui_click'); } return; }
    const on = o.slice(X.gp * OPER, X.gp * OPER + OPER), k = on.findIndex((_, j) => inR(p, OWN(j))); if (k >= 0) { if (X.give.length >= 3) return say1('三份已经放满，点上面的可以拿下来'); const u = unit(on[k]); if (!u) return say1('这一样已经全放上去了'); X.give.push(u); X.arm = 0; snd('ui_click'); return; }
    if (inR(p, B_X)) { if (X.give.length < 3) return say1('还差 ' + (3 - X.give.length) + ' 份同一档的料'); const t = performance.now(); if (X.give.some(u => u.ln) && !(X.arm && t - X.arm < 3500)) { X.arm = t; snd('ui_click'); return; }
      const need = {}; for (const u of X.give) { const q = u.id + '|' + (u.ln || ''); need[q] = (need[q] || 0) + 1; } for (const q in need) { const [id, ln] = [q.slice(0, q.indexOf('|')), q.slice(q.indexOf('|') + 1)], s = CR.stacks(id).find(s => (s.ln || '') === ln); if (!s || s.n < need[q] || tierOf(id) !== tierNow() || id === X.sel) { fill(); return say1('身上的料变了，重新放一次'); } }
      const id = X.sel; if (tierOf(id) !== tierNow()) return; for (const u of X.give) CR.takeUnit(u.id, u.ln); addItem(id, 1); X.arm = 0; snd('ui_confirm'); say1('换到 ' + ITEM_DB[id].name, true); fill(); await gotItem(xlayer, X, id, 1, '换到'); X.msgT = performance.now(); } }
  const xlayer = { draw() { if (!X.open || X.hide && !X.under) return; try { xdraw(); } catch (e) { console.warn('R1254 swap', e); } } };
  async function openSwap() { if (X.open) return; await ready('swap'); const l0 = world.locked, h0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    const h = XT.map(q => matsOf(q[1]).reduce((s, id) => s + have(id), 0)); Object.assign(X, { open: true, hide: false, under: false, t: Math.max(0, h[1] >= 3 ? 1 : h.findIndex(n => n >= 3)), page: 0, sel: null, give: [], msg: '', arm: 0, gp: 0 }); X.taps.length = 0; S.overlay.push(xlayer); try { input.tapped = null; } catch (e) {} snd('ui_open');
    try { for (;;) { await nextFrame(); const p = X.taps.shift(); if (!p) continue; if (inR(p, CLOSE)) break; await xtap(p); } }
    finally { X.open = false; const i = S.overlay.indexOf(xlayer); if (i >= 0) S.overlay.splice(i, 1); world.locked = l0; if (S.hud === false) S.hud = h0; try { input.tapped = null; } catch (e) {} snd('ui_click'); } }
  cv.addEventListener('pointerdown', e => { if (!X.open || X.hide) return; e.stopImmediatePropagation(); e.preventDefault(); X.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true);

  // ---------- 寻宝阁：转轮的规矩全在 r852/board.js，这里只换版面 ----------
  const B1 = { x: SX + 8, y: 634, w: 186, h: 56 }, B10 = { x: SX + 206, y: 634, w: 186, h: 56 };
  const NOTE = { green: '两条属性', blue: '三条属性，一个孔', purple: '四条属性，两个孔', mat2: '凝丹料', mat3: '引魂料', gem1: '五行灵珠', gem2: '五行灵珠', quench: '强化装备用', fuse: '合成装备用', sand: '剥离一条属性', redo: '重来一次合成', bag: '退回四成灵石' };
  const wheel = { close: CLOSE, tap: p => inR(p, B1) ? 1 : inR(p, B10) ? 10 : 0,
    draw(now, W) { const t = W.tierNow(), w = W.WS(), hot = W.hotOf(now), ex = W.exOf(t), left = W.wheelLeft(), cost = W.WCOST[t], U = W.UI, busy = !!U.spin, gold = H().gold || 0; ctx.save();
      try { shell('treasure'); txt('每样都写明了机会，抽到什么当场进乾坤袋', 420, 218, 18, '#e0c391', 'center');
        W.PRIZES.forEach((p, i) => { const r = CELL(i), on = i === hot, x = r.x + 77; if (on) { ctx.save(); ctx.shadowColor = '#ffb555'; ctx.shadowBlur = 14; } show(art('card', 'r800/'), r.x, r.y, r.w, r.h); if (on) { edge(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6, grad(r.y, r.h, '#ffd98a90', '#c9803a55', '#ffcf7a88'), GOLD, 2.5); ctx.restore(); }
          const id = ex[p.k]; if (id && has(id)) tray(id, r.x + 38, r.y + 42, 68); else { const tr = M() && M().im('r1240mat/tray_plain.webp'); if (tr) ctx.drawImage(tr, r.x + 4, r.y + 8, 68, 68); show(art('spirit_stone', 'r155/'), r.x + 18, r.y + 22, 40, 40); }
          txt(p.cn.replace('成品 · ', ''), x, r.y + 20, 19, i === 2 ? '#d3a5ff' : i === 1 ? '#8fc4ff' : i === 0 ? '#94e08a' : CREAM, 'left', 108); txt(p.p + '%', x, r.y + 43, 18, GOLD, 'left', 60, NF); txt(NOTE[p.k] || '', x, r.y + 65, 14, on ? '#fff0cf' : '#cdb088', 'left', 110); });
        const msg = U.msg && now - U.msgT < 3200; txt(msg ? U.msg : '抽数、保底和玄天城万宝楼的转轮合在一起算', 420, 584, 16, msg ? RED : PALE, 'center', 700); txt('这一段已抽', 212, 634, 17, PALE); txt((W.WMAX - left) + ' / ' + W.WMAX, 212, 664, 21); txt('这里头没有：', 492, 624, 16, PALE); txt('成语装备、套装、首领核心料、经验宝石', 492, 650, 16, '#c9ae86', 'left', 306);
        txt((t >= 3 ? '引魂段' : '凝丹段') + '  一抽 ' + cost + ' 灵石', SX + 16, 100, 23, GOLD, 'left', 0, TF); txt('十连只收九抽的钱', SX + 16, 132, 17, PALE); ctx.fillStyle = '#bd91535c'; ctx.fillRect(SX + 6, 154, SW - 12, 1);
        [['这一段还能抽', left + ' 次', left ? CREAM : RED], ['必出成品', '再抽 ' + Math.max(1, 10 - w.since) + ' 次内', CREAM], ['必出紫坯', '再抽 ' + Math.max(1, 40 - w.sinceP) + ' 次内', '#d3a5ff']].forEach(([a, b, c], i) => { txt(a, SX + 16, 180 + i * 30, 18, PALE); txt(b, SX + SW - 16, 180 + i * 30, 18, c, 'right'); });
        ctx.fillRect(SX + 6, 262, SW - 12, 1); txt('这次抽到', SX + 16, 288, 19, GOLD); const got = U.results ? U.results.flatMap(r => r.got) : [];
        if (!got.length) txt(busy ? '……' : '还没抽', CX, 420, 20, DIM, 'center'); { const two = got.length > 11, cw = two ? 186 : SW - 40; got.slice(0, 22).forEach((s, i) => txt(s, SX + 16 + (two ? Math.floor(i / 11) * 194 : 0), 318 + (i % 11) * 25, 17, /紫坯/.test(s) ? '#d3a5ff' : /蓝件/.test(s) ? '#8fc4ff' : /绿件/.test(s) ? '#94e08a' : CREAM, 'left', cw)); }
        for (const [r, s, n, c] of [[B1, '抽一次', 1, cost], [B10, '十　连', 10, cost * 9]]) { const ok = !busy && left >= n && gold >= c; ctx.save(); if (!ok) ctx.globalAlpha *= .55; show(art('action', 'r800/'), r.x, r.y - 2, r.w, r.h + 4); ctx.restore(); txt(s, r.x + r.w / 2, r.y + 19, 21, ok ? CREAM : PALE, 'center', 0, TF); txt(c + ' 灵石', r.x + r.w / 2, r.y + 41, 15, gold >= c ? GOLD : RED, 'center'); }
        txt('身上灵石', SX + 14, 620, 16, PALE); money(gold.toLocaleString('en-US'), SX + 90, 620, 18, GOLD);
      } finally { ctx.restore(); } } };
  async function openWheel() { if (!window.R852) return; await R852.open('wheel', await ready('treasure') ? wheel : null); }

  // ================= 三、掌柜、招牌 =================
  const HI = ['客官随便看看。', '都是好东西，识货的人才看得出。'];   // r169 柜台里现成的招呼语；新台词等 Gemini
  const P = (x, y) => [x / 64 - .5, y / 64 - .8], keepOpen = async (who, fn) => { await say(who, HI[Math.floor(Math.random() * HI.length)]); window.__r336ShopOk = 1; try { await fn(); } finally { window.__r336ShopOk = 0; } };
  // [名字, 站位, 图, 站立格 x y w h, 脚中心, 开店]。人都是游戏里现成的，集市里没有同脸的
  const PEOPLE = [
    ['寻宝阁掌柜', [1195, 1000], 'r295/w_gongzi.webp?v=1', [76, 10, 71, 222, 36], () => openWheel()],
    ['宝石铺掌柜', [1011, 2965], 'r253w/woman.webp', [54, 20, 121, 213, 58], () => openShop(gems(1), '宝石铺')],
    ['换料铺掌柜', [3515, 2945], 'r782/stand.webp?v=dsxD1219', [458, 1045, 228, 481, 115], () => openSwap()],
  ];
  const BY = {}; for (const p of PEOPLE) BY[p[0]] = p; const PIM = {}, pim = p => { let o = PIM[p]; if (!o) { o = PIM[p] = new Image(); o.src = p; try { window.IMG_GUARD && IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const BOARD = [['寻宝阁', 1194, 712, 966], ['宝石铺', 1011, 2678, 2909], ['换料铺', 3515, 2660, 2856]];   // 招牌挂在房子正面：中心 x y、排序
  function people() { const D = TMAPS[MAP]; if (!D || !window.R779Maps || !R779Maps.ready.has(MAP)) return; const ns = D.npcs || []; for (const [name, at, , , go] of PEOPLE) if (!ns.some(n => n.name === name)) { const [c, r] = P(...at); ns.push({ key: 'none', cx: 'scribe', c, r, h: 118, name, face: 'down', wander: false, mapLabel: 'shop', r1254: 1, talk: () => keepOpen(name, go) }); }
    const s = ns.find(n => n.name === '天剑商阁' && !n.r1254); if (s) { s.r1254 = 1; s.talk = () => keepOpen('宗务值事', () => openShop(['yunxingshi'], '天剑商阁')); } }
  let bim = null; function boards() { const T = world.map && world.map.T; if (world.mapName !== MAP || !T || !T.objs || !T.objs.some(o => o.r777) || T.objs.some(o => o.r1254)) return; if (!bim) { bim = new Image(); bim.src = DIR + 'board.webp' + V; } if (!bim.complete || !bim.naturalWidth) return;
    BOARD.forEach(([n, x, y, sy], i) => T.objs.push({ bk: true, r1254: 1, id: 'board' + n, uid: 'r1254_board_' + i, x: x - 79, y: y - 24, w: 158, h: 49, ax: x, sy, flat: false, flip: false, src: ['b', 382 * i, 0, 382, 118], r777: { b: bim } })); }
  tileSetMap = (o => function (name) { if (name === MAP) try { people(); } catch (e) { console.warn('R1254 people', e); } const r = o.apply(this, arguments); if (name === MAP) { try { boards(); for (const p of PEOPLE) pim(p[2]); preload(); } catch (e) { console.warn('R1254 board', e); } } return r; })(tileSetMap);
  setInterval(() => { try { if (world.mapName === MAP) boards(); } catch (e) {} }, 700);
  // 借「抄书人」的站姿骨架（脚点、影子、身高统一都走它），只把身体换成自己的那一格；轻轻呼吸
  drawActorT = (o => function (a) { const p = a && a.npc && a.npc.r1254 && world.mapName === MAP && BY[a.npc.name], im = p && pim(p[2]); if (!im) return o.apply(this, arguments);
    const [sx, sy, sw, sh, foot] = p[3], own = Object.hasOwn(ctx, 'drawImage'), prev = ctx.drawImage, br = Math.sin(performance.now() / 1000 * 2.1 + a.x) * .5 + .5; let used = false;
    ctx.drawImage = function (i0, ...q) { const [x, y, w, h] = q.slice(-4), ih = q.length === 8 ? q[3] : i0.height, iw = q.length === 8 ? q[2] : i0.width; if (used || q.length !== 4 && q.length !== 8 || iw >= ih || ih < 100 || !(h > 0)) return prev.call(this, i0, ...q); used = true; const base = y + h * (ih === 240 ? 232 / 240 : 1), hh = (ih === 240 ? h * .9 : h) * (1 + .012 * br), k = hh / sh; return prev.call(this, im, sx, sy, sw, sh, x + w / 2 - foot * k, base - hh, sw * k, hh); };
    try { return o.apply(this, arguments); } finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; } })(drawActorT);

  window.R1254 = { rule, RULE, PRICE, DAY, leftOf, rec, tierOf, kindOf, matsOf, gems, openSwap, openWheel, X, ST, SWAP: XT, PEOPLE, BOARD, HI, reg, fill };
  if (typeof world !== 'undefined' && world.mapName === MAP) try { people(); } catch (e) {}
})();
