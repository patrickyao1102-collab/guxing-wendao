// ================= 12-19 · 天剑集市「悬赏榜」：头目 / 妖王悬赏（作者 12-19：「应该有一个专门可以接悬赏任务的……这样就可以找到 BOSS 在哪儿接，不然现在根本就感觉是随机遇到」）=================
// 地点：天剑集市南边那块「告示」木牌（原来点开是「宗门贡献榜」，只有一句话）→ 改成悬赏榜；木牌旁多一位「悬赏执事」，点他也开同一块榜。
// 榜上：R370_YW 里不上玄天城讨伐榜的头目（衔星·赤焰狼王 / 盘根·老松魈 / 碎岩·铁鳞穿山甲）+ 榜外的镇岳·黑甲犀王，
//       玄天城讨伐榜的五只妖王等玩家到过那一片地方才列出来（天剑宗阶段不列去不了的地方）。
// 每行：头目名、在哪、推荐等级、报酬、状态（尚未开放 / 未接 / 已接 / 可交付 / 已完成）。点一行右边看详情；报酬格子点一下弹物品详情（REWTIP）。
// 接下 → 进任务栏（支线 SQ_DEFS，id = xs_<头目>），点任务栏自动寻路到头目跟前，小地图画圈；打倒（S.flags.yw_<id>）→ 可交付，回榜前交付，乌木 F 通告框发报酬。
// 接的时候已经打倒过 → 当场交付。和「落星坡火狼」主线分支（r1219lx）各管各的：同一次打倒，两边各完成一次、各发各的报酬，互不计数。
// 界面：r505ui 乌木描金大框 / 标题签 / 分隔线（Codex 手绘）+ r882 问道录乌木切图（行、详情底、按钮、格子），不用代码画框和光。
// 新台词都是占位：// 台词待 Gemini 定稿
// 12-19 晚 作者：「悬赏肯定是……拿了衣服以后再出现」→ 取得流云仙衣（S.flags.ch2_liuyun / seal_liuyun==='claimed'，或已下山）之前：
//   木牌照旧是「宗门贡献榜」老样子（原来的那句话），悬赏执事不出现；取得仙衣之后才换成悬赏榜、执事站出来。
(() => {
  'use strict';
  if (window.R1219XS || typeof TMAPS === 'undefined' || !TMAPS.tj_market || !window.R370_YW || !window.SQ_DEFS) return;
  const MAP = 'tj_market', CLERK = '悬赏执事', BOARD0 = '宗门贡献榜', BOARD = '悬赏榜';
  const F = () => (S.flags = S.flags || {});
  const unlocked = () => { const f = F(); return !!(f.ch2_liuyun || f.seal_liuyun === 'claimed' || f.ch2_depart || f.ch3); };   // 取得流云仙衣以后
  const H = () => S.hero || {};
  // ---------- 报酬（妖王本身的法宝 / 内丹照旧由讨伐发；这里是悬赏另给的赏格）----------
  const REW = {
    xingwolf:     { gold: 500, xs: 45, items: [['p_big', 2]] },   // 12-23：延后到林雪入队、17 级，赏格跟着提
    songxiao:     { gold: 260, xs: 30, items: [['p_big', 2]] },
    chuanshanjia: { gold: 300, xs: 30, items: [['p_mp', 2]] },
    boar:         { gold: 400, xs: 40, items: [['p_big', 2]] },
    wolf:         { gold: 450, xs: 40, items: [['p_big', 2]] },
    leopard:      { gold: 500, xs: 45, items: [['p_mp', 2]] },
    spider:       { gold: 550, xs: 50, items: [['p_revive', 1]] },
    treant:       { gold: 600, xs: 55, items: [['p_revive', 1], ['g_jy5', 1]] },   // R1220 02:17：大悬赏两条各一颗五级经验宝石（荆棘妖姬 + 黑甲犀王）
    rhino:        { gold: 1500, xs: 120, items: [['p_revive', 2], ['g_jy5', 1]] },   // R1220 02:17：经验宝石来源卡死，只这两条给五级
  };
  // 头目「为什么还没露面」的说明（mini 的露面条件在各自文件里）
  const WHY = { get xingwolf() { return window.WOLF1223 && !WOLF1223.open() ? '林雪入队以后，它才会在陨星坑里露面' : '手里有了真剑，它才会在陨星坑里露面'; }, songxiao: '下山（第二章）以后，松风林道才见得到它', chuanshanjia: '下山路过山外树林、办完那里的事，北边空地才有它的动静' };
  const CNN = n => { const D = '零一二三四五六七八九'; return n < 10 ? D[n] : n < 20 ? '十' + (n % 10 ? D[n % 10] : '') : D[Math.floor(n / 10)] + '十' + (n % 10 ? D[n % 10] : ''); };
  const YW = () => R370_YW;
  const beaten = y => !!F()['yw_' + y.id];
  const fiveDone = () => YW().filter(q => !q.hidden).every(beaten);
  const zoneOf = m => { const r = /^(m_[a-z]+|[a-z]+)_/.exec(m || ''); return r ? r[1] : m; };
  const visitedZone = m => { const z = zoneOf(m), V = F().visited || {}; if (zoneOf(world.mapName) === z) return true; for (const k in V) if (V[k] && zoneOf(k) === z) return true; return false; };
  const kind = y => y.mini ? '头目' : y.hidden ? '隐藏妖王' : '妖王';
  const secret = y => !y.mini && !!y.hidden;   // 榜外的隐藏妖王：开放之前不露名字和样子（头目在 R370 里也标了 hidden，那是「不上讨伐榜」的意思）
  // 榜上列哪些：头目 + 榜外犀王 一直列；讨伐榜五妖王到过那片地方（或已揭过玄天城讨伐榜）才列
  const listed = () => YW().filter(y => REW[y.id] && (y.mini || y.hidden || beaten(y) || F().r370_fb0 || visitedZone(y.map) || sq(y).s)).sort((a, b) => a.lv - b.lv);
  const id = y => 'xs_' + y.id;
  const sq = y => { const f = F(), k = id(y); return ((f.sq = f.sq || {})[k] = f.sq[k] || { s: 0, n: 0 }); };
  const mapTitle = m => String((TMAPS[m] && TMAPS[m].title) || m || '').replace(/^天剑宗 · /, '');
  function opened(y) {   // 能不能接 → { ok, why }
    if (beaten(y)) return { ok: true, why: '' };
    const lv = H().lv || 1;
    if (y.mini) { let c = true; try { c = !y.cond || !!y.cond(); } catch (e) { c = false; } if (!c) return { ok: false, why: WHY[y.id] || '时机未到' }; }
    else if (y.hidden) { if (!F().r370_fb0 || !fiveDone()) return { ok: false, why: '讨伐榜上的五只妖王全数伏诛之后，下山路深处才会有它的动静' }; }
    else if (!F().r370_fb0) return { ok: false, why: '先去玄天城天剑宗据点前院，看一眼那块讨伐榜' };
    if (lv < y.lv - 4) return { ok: false, why: '修为到 ' + CNN(y.lv - 4) + ' 级前后才找得到它（现在 ' + lv + ' 级）' };
    return { ok: true, why: '' };
  }
  function state(y) {   // locked / avail / doing / ready / done
    const s = sq(y);
    if (s.s === 3) return 'done';
    if (s.s === 1) return beaten(y) ? 'ready' : 'doing';
    return opened(y).ok ? 'avail' : 'locked';
  }
  const ST_TXT = { locked: '尚未开放', avail: '未接', doing: '已接', ready: '可交付', done: '已完成' };
  const ST_COL = { locked: '#9a8a72', avail: '#ffdb96', doing: '#9ae3bb', ready: '#ffb86a', done: '#cdbfa6' };

  // ---------- 任务栏：每只头目一条支线 ----------
  const QS = {};
  for (const y of YW()) { if (!REW[y.id] || SQ_DEFS.some(q => q.id === id(y))) continue; const r = REW[y.id];
    const Q = { id: id(y), name: '悬赏 · ' + y.ep + ' ' + y.name, giver: [MAP, CLERK], where: '天剑集市 · 悬赏榜', cond: () => false,
      desc: '天剑集市悬赏榜上的' + kind(y) + '「' + y.ep + ' · ' + y.name + '」，出没在' + (y.where || mapTitle(y.map)) + '。' + (y.tip ? '打法：' + y.tip : ''),
      type: 'kill', kill: { maps: [y.map], mobs: ['__xs_' + y.id + '__'] }, n: 1, reward: { gold: r.gold, xs: r.xs, items: r.items } };
    Object.defineProperty(Q, 'goal', { enumerable: true, get() { return '打倒' + kind(y) + '「' + y.ep + ' · ' + y.name + '」（' + mapTitle(y.map) + '）'; } });
    SQ_DEFS.push(Q); QS[y.id] = Q; }
  // 寻路：没到那张图 → 一路走过去；到了 → 直接走到头目跟前（走近会问打不打）；打完 → 回集市找悬赏执事
  function goal(y) {
    const s = sq(y);
    if (s.s !== 1) return { side: true, msg: '这条悬赏已经交付了' };
    if (beaten(y)) return { side: true, map: MAP, pick: CLERK, msg: '回天剑集市悬赏榜交付' };
    if (world.mapName !== y.map) return { side: true, map: y.map, msg: null };
    return { side: false, map: y.map, pt: y.pos.slice(), msg: y.ep + ' · ' + y.name + ' 就在附近' };
  }
  const install = () => { const R = window.R140Q; if (!R || !R.GO) return false;
    for (const y of YW()) if (QS[y.id]) Object.defineProperty(R.GO, id(y), { configurable: true, enumerable: true, get() { return goal(y); } });
    try { if (window.R284S && R284S.T) for (const y of YW()) if (QS[y.id]) R284S.T[id(y)] = () => beaten(y) ? {} : { area: [y.map, y.pos[0], y.pos[1], 150, y.ep + ' · ' + y.name] }; } catch (e) {}
    return true; };
  if (!install()) { const iv = setInterval(() => { if (install()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 60000); }
  const trackIt = k => { const f = F(); if (!Array.isArray(f.qt_track)) f.qt_track = []; const t = f.qt_track, i = t.indexOf(k); if (i >= 0) t.splice(i, 1); t.unshift(k); if (t.length > 2) t.length = 2; };

  // ---------- 接 / 交 ----------
  function giveReward(y) {
    const r = REW[y.id], h = H();
    h.gold = (h.gold || 0) + r.gold; h.xs = (h.xs || 0) + r.xs;
    for (const [it, n] of r.items) if (ITEM_DB[it]) addItem(it, n);
    return ['灵石 +' + r.gold + '　悬赏点 +' + r.xs, r.items.filter(([it]) => ITEM_DB[it]).map(([it, n]) => ITEM_DB[it].name + ' ×' + n).join('　')].filter(Boolean);
  }
  async function turnIn(y, already) {
    const s = sq(y); if (s.s === 3) return; s.s = 3; s.n = 1;
    const out = [(already ? '「' + y.ep + ' · ' + y.name + '」早已伏诛，悬赏当场兑付' : '「' + y.ep + ' · ' + y.name + '」伏诛，悬赏兑付')].concat(giveReward(y));
    try { playSnd('jingle_win', .5); } catch (e) {}
    await showPanel('悬赏交付 · ' + y.ep + ' ' + y.name, out);
    try { if (typeof saveGame === 'function') saveGame(); } catch (e) {}
  }
  async function accept(y) {
    const s = sq(y); if (s.s) return;
    if (beaten(y)) { s.s = 1; s.n = 1; await turnIn(y, true); return; }
    s.s = 1; s.n = 0; trackIt(id(y));
    try { playSnd('ui_confirm'); } catch (e) {}
    toast('接下悬赏：' + y.ep + ' · ' + y.name + '　点右上任务栏自动带路', 2800);
    try { if (typeof saveGame === 'function') saveGame(); } catch (e) {}
  }

  // ---------- 界面 ----------
  const ART = {
    panel: { src: 'r505ui/panel.webp?v=1' }, ptitle: { src: 'r505ui/panel_title.webp?v=1' }, divider: { src: 'r505ui/divider.webp?v=1' },
    row: { src: 'r882/q_quest_row_normal.webp', ins: [22, 22, 22, 22] }, rowOn: { src: 'r882/q_quest_row_selected.webp', ins: [22, 22, 22, 22] },
    detail: { src: 'r882/detail_9.webp', ins: [28, 28, 28, 28] }, slot: { src: 'r882/bag_normal.webp' }, badge: { src: 'r882/badge_blank.webp', ins: [6, 4, 6, 4] },
    btnGo: { src: 'r882/btn_l_primary.webp', ins: [19, 19, 19, 19] }, btnGoDown: { src: 'r882/btn_l_pressed.webp', ins: [19, 19, 19, 19] }, btnOff: { src: 'r882/btn_l_disabled.webp', ins: [19, 19, 19, 19] },
    btnS: { src: 'r882/btn_s_normal.webp', ins: [14, 14, 14, 14] }, btnSDown: { src: 'r882/btn_s_pressed.webp', ins: [14, 14, 14, 14] },
  };
  const PIC = { xingwolf: 'r388/xingwolf_pic.webp?v=1', songxiao: 'r1225ls/songxiao_pic.webp?v=1' /* R1225：换成「杖倚千峰」新老松魈 */, chuanshanjia: 'r399/chuanshanjia_pic.webp', boar: 'r372/yw_boar.webp?v=1', wolf: 'r372/yw_wolf.webp?v=1', leopard: 'r372/yw_leopard.webp?v=1', spider: 'r372/yw_spider.webp?v=1', treant: 'r372/yw_treant.webp?v=1' };
  const IM = {};
  const load = (k, src) => { let im = IM[k]; if (!im) { im = IM[k] = new Image(); im.src = src; try { window.IMG_GUARD?.bump?.(im); } catch (e) {} } return im.complete && im.naturalWidth ? im : null; };
  const img = k => ART[k] ? load(k, ART[k].src) : null;
  const pic = y => PIC[y.id] ? load('pic_' + y.id, PIC[y.id]) : null;
  const ready = () => Object.keys(ART).every(k => img(k));
  function draw(k, x, y, w, h) { const im = img(k); if (!im) return; const I = ART[k].ins; if (!I) { ctx.drawImage(im, x, y, w, h); return; }
    const W0 = im.width, H0 = im.height, s = Math.min(1, w / (I[0] + I[2] + 1), h / (I[1] + I[3] + 1)), [l, t, r, b] = I, sx = [0, l, W0 - r, W0], sy = [0, t, H0 - b, H0], dx = [x, x + l * s, x + w - r * s, x + w], dy = [y, y + t * s, y + h - b * s, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const sw = sx[i + 1] - sx[i], sh = sy[j + 1] - sy[j], dw = dx[i + 1] - dx[i], dh = dy[j + 1] - dy[j]; if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, sx[i], sy[j], sw, sh, dx[i], dy[j], dw, dh); } }
  function nine2(im, x, y, w, h, L, T, R, B) {   // r505ui 2 倍图九宫格（同 jade_appear）
    const SX = [0, L, im.width - R, im.width], SY = [0, T, im.height - B, im.height], DX = [x, x + L / 2, x + w - R / 2, x + w], DY = [y, y + T / 2, y + h - B / 2, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const sw = SX[i + 1] - SX[i], sh = SY[j + 1] - SY[j], dw = DX[i + 1] - DX[i], dh = DY[j + 1] - DY[j]; if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, SX[i], SY[j], sw, sh, DX[i], DY[j], dw, dh); } }
  function three2(im, L, R, x, y, w, h) { const l = L / 2, r = R / 2; ctx.drawImage(im, 0, 0, L, im.height, x, y, l, h); ctx.drawImage(im, L, 0, im.width - L - R, im.height, x + l, y, Math.max(1, w - l - r), h); ctx.drawImage(im, im.width - R, 0, R, im.height, x + w - r, y, r, h); }
  const COL = { ink: '#fff0d4', soft: '#dec5a2', gold: '#ffdb96', dim: '#9a8a72', jade: '#9ae3bb', red: '#ff9a7a', dark: '#2c1907' };
  const KAI = () => (window.R882 && R882.KAI) || ('"GuxingWKB","R201WK",' + FONT);
  function text(t, x, y, z, col, o = {}) { ctx.save(); ctx.font = (o.w || '600') + ' ' + z + 'px ' + (o.brush ? '"GuxingDF","R201MS",' + BRUSH : KAI()); ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col; if (!o.flat) { ctx.shadowColor = '#0a0300'; ctx.shadowOffsetY = 1; ctx.shadowBlur = 2; } ctx.fillText(String(t), x, y, o.max); ctx.restore(); }
  function para(t, x, y, w, z, col, lh, maxL = 9) { ctx.save(); ctx.font = '600 ' + z + 'px ' + KAI(); const al = wrapText(String(t || ''), w), ls = al.slice(0, maxL); if (al.length > maxL) ls[maxL - 1] = ls[maxL - 1].slice(0, -1) + '…'; ctx.restore(); ls.forEach((l, i) => text(l, x, y + i * lh, z, col)); return ls.length; }
  function fitPic(im, x, y, w, h, alpha = 1) { const s = Math.min(w / im.width, h / im.height), dw = im.width * s, dh = im.height * s; ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore(); }
  function rewIcon(k, x, y, r) {   // k: $gold / $xs / 物品 id
    if (k[0] === '$') { try { const m = GEAR_TIP_ITEM(k, {}); if (m && m.iconFn) { m.iconFn(x, y, r); return; } } catch (e) {} text(k === '$gold' ? '石' : '赏', x, y, r, COL.gold, { al: 'center', brush: true }); return; }
    try { itemIcon(k, x, y, r); } catch (e) {} }

  const UI = { open: false, sel: 0, taps: [], press: null, pressT: 0, msg: '', msgT: 0, hits: [] };
  const L = {
    frame: { x: 70, y: 46, w: 1140, h: 636 },
    close: { x: 1080, y: 76, w: 96, h: 42 },
    list: { x: 104, y: 128, w: 560 },
    rowH: 56, gap: 4,
    detail: { x: 680, y: 128, w: 500, h: 470 },
    go: { x: 810, y: 530, w: 240, h: 52 },
    foot: { y: 632 },
  };
  const rowR = (i, n) => { const p = Math.min(L.rowH + L.gap, (L.foot.y - 18 - L.list.y) / (n || 1)); return { x: L.list.x, y: L.list.y + i * p, w: L.list.w, h: p - L.gap }; };   // 12-25：榜上到了九只，照死高度排会压住底下执事那句话 → 按张数收一点
  const inR = (t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h;
  const note = (m, ms = 2600) => { UI.msg = m; UI.msgT = performance.now() + ms; };
  const LINE0 = '集市南头这块榜，贴的都是附近山里成了气候的东西。量力而行。';   // 台词待 Gemini 定稿
  function btnLabel(st) { return { locked: '尚未开放', avail: '接下悬赏', doing: '带我去', ready: '交付悬赏', done: '已经交付' }[st]; }
  function render() {
    if (!UI.open) return;
    S.hud = false; world.locked = true;
    if (!ready()) return;
    UI.hits = [];
    ctx.save(); ctx.fillStyle = 'rgba(6,3,1,.62)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const Fr = L.frame, P = img('panel'); nine2(P, Fr.x, Fr.y, Fr.w, Fr.h, 96, 82, 96, 82); nine2(P, Fr.x, Fr.y, Fr.w, Fr.h, 96, 82, 96, 82);
    const tw = 380, th = 64; three2(img('ptitle'), 48, 48, 640 - tw / 2, Fr.y - th / 2 + 6, tw, th); text('天剑集市 · 悬赏榜', 640, Fr.y + 8, 28, COL.gold, { al: 'center', brush: true, w: '400' });
    const down = r => UI.press === r && performance.now() < UI.pressT;
    draw(down(L.close) ? 'btnSDown' : 'btnS', L.close.x, L.close.y, L.close.w, L.close.h); text('合上', L.close.x + L.close.w / 2, L.close.y + L.close.h / 2 + 1, 19, COL.gold, { al: 'center' });
    text('头目 · 妖王悬赏', L.list.x + 6, L.list.y - 22, 17, COL.soft);
    const list = listed(); if (UI.sel >= list.length) UI.sel = 0;
    list.forEach((y, i) => { const r = rowR(i, list.length), on = i === UI.sel, st = state(y), lock = st === 'locked';
      draw(on ? 'rowOn' : 'row', r.x, r.y, r.w, r.h);
      const im = pic(y); ctx.save(); ctx.beginPath(); ctx.rect(r.x + 12, r.y + 5, 78, r.h - 10); ctx.clip();
      if (im && !(secret(y) && lock)) fitPic(im, r.x + 12, r.y + 5, 78, r.h - 10, lock ? .45 : 1); else text('？', r.x + 51, r.y + r.h / 2, 30, COL.dim, { al: 'center', brush: true });
      ctx.restore();
      const nm = (secret(y) && lock) ? kind(y) + ' · ？？？' : y.ep + ' · ' + y.name;
      text(nm, r.x + 100, r.y + r.h * (r.h < 52 ? .29 : .34), 20, lock ? COL.dim : on ? COL.gold : COL.ink, { max: 260 });
      text(((secret(y) && lock) ? '某处' : mapTitle(y.map)) + '　推荐 ' + y.lv + ' 级', r.x + 100, r.y + r.h * .73, 14, lock ? COL.dim : COL.soft, { max: 256 });
      const rw = REW[y.id]; text('赏 ' + rw.gold + ' 灵石', r.x + 364, r.y + r.h / 2, 15, lock ? COL.dim : COL.soft, { max: 92 });
      draw('badge', r.x + r.w - 98, r.y + r.h / 2 - 14, 88, 28); text(ST_TXT[st], r.x + r.w - 54, r.y + r.h / 2, 15, ST_COL[st], { al: 'center' });
      UI.hits.push({ r, a: 'row', i }); });
    // 右：详情
    const y = list[UI.sel], D = L.detail; draw('detail', D.x, D.y, D.w, D.h);
    if (y) {
      const st = state(y), lock = st === 'locked', hide = secret(y) && lock, x = D.x + 24, wd = D.w - 48, im = pic(y);
      if (im && !hide) fitPic(im, x, D.y + 14, wd, 110, lock ? .5 : 1); else text('？', D.x + D.w / 2, D.y + 70, 64, COL.dim, { al: 'center', brush: true });
      text(hide ? kind(y) + ' · ？？？' : kind(y) + ' · ' + y.ep + ' ' + y.name, x, D.y + 142, 24, COL.gold, { max: wd - 120 });
      text(ST_TXT[st], x + wd, D.y + 142, 18, ST_COL[st], { al: 'right' });
      text((hide ? '出没：未知' : '出没：' + (y.where || mapTitle(y.map))) + '　推荐 ' + y.lv + ' 级（现在 ' + (H().lv || 1) + ' 级）', x, D.y + 168, 15, COL.soft, { max: wd });
      const dv = img('divider'); if (dv) three2(dv, 120, 120, x, D.y + 182, wd, 11);
      let yy = D.y + 206;
      if (lock) { text('尚未开放', x, yy, 17, COL.red); yy += 26 + 24 * para(opened(y).why, x, yy + 26, wd, 16, COL.ink, 24, 2); }
      else if (st === 'doing') { text('已接 · 去' + mapTitle(y.map) + '找到它', x, yy, 17, COL.jade); yy += 26 + 24 * para(y.tip || '', x, yy + 24, wd, 16, COL.ink, 21, 4); }
      else if (st === 'ready') { text('已经打倒 · 交付领赏', x, yy, 17, COL.gold); yy += 50; }
      else if (st === 'done') { text('悬赏已兑付', x, yy, 17, COL.soft); yy += 50; }
      else { text('打法', x, yy, 17, COL.gold); yy += 26 + 24 * para(y.tip || '', x, yy + 24, wd, 16, COL.ink, 21, 4); }
      // 报酬格子（点一下看详情）
      const ry = D.y + 334; text('报酬', x, ry - 22, 16, COL.soft);
      const rw = REW[y.id], cells = [['$gold', rw.gold], ['$xs', rw.xs]].concat(rw.items.filter(([k]) => ITEM_DB[k]));
      cells.forEach(([k, n], i) => { const cx = x + i * 66, r = { x: cx, y: ry, w: 56, h: 55 }; draw('slot', r.x, r.y, r.w, r.h); rewIcon(k, cx + 28, ry + 27, 20);
        text(k[0] === '$' ? String(n) : '×' + n, cx + 52, ry + 47, 12, COL.ink, { al: 'right' }); UI.hits.push({ r, a: 'rew', k, n }); });
      const lab = btnLabel(st), ok = st === 'avail' || st === 'doing' || st === 'ready';
      draw(!ok ? 'btnOff' : down(L.go) ? 'btnGoDown' : 'btnGo', L.go.x, L.go.y, L.go.w, L.go.h);
      text(lab, L.go.x + L.go.w / 2, L.go.y + L.go.h / 2 + 1, 21, ok ? COL.dark : COL.dim, { al: 'center', flat: ok });
    }
    // 底：悬赏执事一句
    const m = performance.now() < UI.msgT ? UI.msg : LINE0;
    text(CLERK, L.list.x + 6, L.foot.y, 20, COL.gold, { brush: true, w: '400' }); text(m, L.list.x + 100, L.foot.y, 17, COL.ink, { max: 960 });
  }
  const layer = { draw() { try { render(); } catch (e) { console.warn('R1219XS', e); } } };
  const press = r => { UI.press = r; UI.pressT = performance.now() + 140; };
  let goAfter = null;
  async function aside(fn) { const k = S.overlay.indexOf(layer); UI.hide = true; try { return await fn(); } finally { UI.hide = false; UI.taps.length = 0; try { input.tapped = null; } catch (e) {} } }
  async function tap(tp) {
    if (inR(tp, L.close)) { press(L.close); return 'close'; }
    for (const h of UI.hits) if (inR(tp, h.r)) {
      if (h.a === 'row') { if (UI.sel !== h.i) { UI.sel = h.i; try { playSnd('ui_click'); } catch (e) {} } return; }
      if (h.a === 'rew') { try { playSnd('ui_click'); } catch (e) {} try { window.REWTIP && REWTIP.open(h.k, h.r, h.n); } catch (e) {} return; }
    }
    const y = listed()[UI.sel]; if (!y || !inR(tp, L.go)) return;
    const st = state(y); press(L.go);
    if (st === 'avail') { await aside(() => accept(y)); note(beaten(y) ? '这一只已经伏诛，赏格当场兑给你。' : '记下了。它在' + mapTitle(y.map) + '，点任务栏就能带你过去。'); }   // 台词待 Gemini 定稿
    else if (st === 'ready') { await aside(() => turnIn(y, false)); note('好手段。赏格收好。'); }   // 台词待 Gemini 定稿
    else if (st === 'doing') { goAfter = id(y); return 'close'; }
    else { try { playSnd('ui_cancel'); } catch (e) {} note(st === 'locked' ? opened(y).why : '这一张已经兑付过了。'); }
  }
  async function open() {
    if (UI.open) return false;
    for (const k in ART) img(k); for (const y of YW()) pic(y);
    const list = listed(); UI.sel = Math.max(0, list.findIndex(y => state(y) === 'ready')); if (state(list[UI.sel] || {}) !== 'ready') { const i = list.findIndex(y => state(y) === 'avail'); if (i >= 0) UI.sel = i; }
    UI.msg = ''; UI.msgT = 0; UI.taps.length = 0; goAfter = null;
    const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    UI.open = true; S.overlay.push(layer); try { input.tapped = null; } catch (e) {} try { playSnd('ui_open'); } catch (e) {}
    try { for (;;) { await nextFrame(); if (UI.hide) continue; const tp = UI.taps.shift(); if (!tp || !ready()) continue; if (await tap(tp) === 'close') break; } }
    finally { UI.open = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = lock0; if (S.hud === false) S.hud = hud0; try { input.tapped = null; } catch (e) {} }
    if (goAfter) { const k = goAfter; goAfter = null; trackIt(k); setTimeout(() => { try { R140Q.goSide(k); } catch (e) {} }, 60); }
    return true;
  }
  const tipBusy = () => { try { return !!(window.REWTIP && REWTIP.busy()); } catch (e) { return false; } };
  try { cv.addEventListener('pointerdown', e => { if (!UI.open || UI.hide || tipBusy()) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}

  // ---------- 集市：告示牌 → 悬赏榜；木牌旁站一位悬赏执事 ----------
  const CLERK_AT = [[1960, 3420], [1990, 3460], [1500, 3430], [1734, 3520]];
  function setupMarket() {
    const D = TMAPS[MAP]; if (!D || !window.R779Maps || !R779Maps.ready || !R779Maps.ready.has(MAP)) return;   // R779 进坊才重排 NPC（不认识的名字会被丢掉），等它排完再改
    const ns = D.npcs = D.npcs || [];
    const b = ns.find(n => n.name === BOARD0 || n.name === BOARD);
    if (b && !b.r1219xs0) b.r1219xs0 = { name: b.name === BOARD ? BOARD0 : b.name, talk: b.talk, random: b.random, has: Object.prototype.hasOwnProperty.call(b, 'talk') };   // 记下木牌原来的样子
    if (!unlocked()) {   // 取得流云仙衣之前：木牌照旧、不见执事
      if (b && b.r1219xs0) { const o = b.r1219xs0; b.name = o.name; if (o.has) b.talk = o.talk; else delete b.talk; b.random = o.random; }
      for (let i = ns.length - 1; i >= 0; i--) if (ns[i].name === CLERK && ns[i].r1219xs) ns.splice(i, 1);
      return;
    }
    if (b) { b.name = BOARD; b.talk = async () => { await open(); }; b.random = false; }
    if (!ns.some(n => n.name === CLERK)) {
      const B = R779Maps.get(MAP), ok = p => !B || !B.valid || B.valid(p); const at = CLERK_AT.find(ok) || CLERK_AT[0];
      ns.push({ key: 'none', cx: 'scribe', c: at[0] / 64 - .5, r: at[1] / 64 - .8, h: 118, name: CLERK, face: 'down', wander: false, r1219xs: 1,
        talk: async () => { await open(); } });
    }
  }
  tileSetMap = (o => function (name) { if (name === MAP) try { setupMarket(); } catch (e) { console.warn('R1219XS market', e); } return o.apply(this, arguments); })(tileSetMap);

  // ---------- 打倒了 → 可交付 ----------
  let acc = 0;
  updateMap = (o => function (dt) { o.apply(this, arguments); acc += dt || 0; if (acc < .5) return; acc = 0;
    try { for (const y of YW()) { if (!QS[y.id]) continue; const s = sq(y); if (s.s === 1 && beaten(y) && s.n < 1) { s.n = 1; toast('悬赏「' + y.ep + ' · ' + y.name + '」已办妥 · 回天剑集市悬赏榜交付', 3200); } } } catch (e) {} })(updateMap);

  window.R1219XS = { open, listed, state, opened, accept, turnIn, REW, UI, L, setupMarket, unlocked };
})();
