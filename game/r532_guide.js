// 12-22 作者：江湖传闻改名「九州见闻」（修仙世界，不要武侠味）
// ================= R532 · 江湖传闻：让玩家知道「下一步去哪、哪儿有事做、哪儿有副本」（只进测试版）=================
// 作者 12-01：「这个游戏有点像无头苍蝇，就是跟着主线去走……玩家要知道要去哪里，哪里有副本；
//   在这个阶段要设置一些主线的插曲，让玩家去做支线、主线；支线不是必须的，但要鼓励，也不能特别繁琐。」
// 做法（Claude 定的，参考仙剑 / 手游的「江湖传闻 / 委托」提示，不打断、不弹对话）：
//   ① 主线换了新目标 → 屏幕上方滑出一条横幅「主线 · 新目标」+ 一句目标 + 「前往：哪张图」，4 秒自己收走。
//   ② 一张图里有新的支线可以接 → 进这张图时横幅「江湖传闻 · 这里有 N 件事等人帮手」+ 头一件的报酬，提醒找头顶「！」的人。
//   ③ 别的地方有新支线解锁了（主线推进到那一步）→ 横幅「江湖传闻 · 某地某人好像遇上了麻烦」。
//   ④ 万妖塔开了 → 横幅「副本开启 · 万妖塔」+ 在哪进。
//   点横幅 → 打开「江湖传闻」簿：去过的地方里所有能接的支线（在哪、找谁、给什么）+ 开着的副本。
//   每条只提醒一次；排队一条一条出，战斗 / 对话 / 菜单里不出。
(function () {
  if (typeof drawMapHud !== 'function' || typeof TMAPS === 'undefined') return;
  const F = () => (S.flags = S.flags || {});
  const G = () => (F().r532 = F().r532 || { q: '', seen: {}, here: {}, tower: 0, init: 0 });
  const title = id => { try { return ((TMAPS[id] && TMAPS[id].title) || (window.MAPS && MAPS[id] && MAPS[id].title) || id).replace(/\s+/g, ''); } catch (e) { return id; } };
  const shortT = id => title(id).replace(/^.*·/, '');
  const visited = id => !!((F().visited || {})[id]);
  const Q = () => window.R140Q;
  const rewardOf = q => { try { return window.SQ_REWARD_TEXT ? SQ_REWARD_TEXT(q) : ''; } catch (e) { return ''; } };
  // 现在能接、还没接的支线
  function openQuests() { const R = Q(); if (!R) return []; const st = R.stOf(), out = [];
    for (const q of R.SQ) { const s = st[q.id]; if (s && s.s !== 0) continue; let ok = false; try { ok = R.avail(q); } catch (e) {} if (ok && q.giver && TMAPS[q.giver[0]]) out.push(q); }
    return out; }
  const towerOpen = () => !!(F().r502_hint || F().r502_met);

  // ---------- 横幅 ----------
  let tick = 0, lastMap = '';
  const queue = []; let cur = null;
  // fix1222g：主线横幅跟着当前目标走——目标又换了，排队里和正在放的旧目标都撤掉（原来剧情一锁人就往后拖，人进了藏经阁还在说「去外院」）
  const stale = b => b.kind === 'main' && b.q !== String(S.quest || '');
  const push = (kind, head, body, sub) => { for (let i = queue.length - 1; i >= 0; i--) if (stale(queue[i])) queue.splice(i, 1); if (queue.length < 6) queue.push({ kind, head, body, sub: sub || '', t: 0, q: String(S.quest || '') }); };
  const DUR = 4.6;
  const busy = () => S.hud === false || !world.map || S.menu || dialog || choice || world.locked || (typeof sysPanel !== 'undefined' && sysPanel) || (typeof battle !== 'undefined' && battle);
  let rect = null, last = performance.now();
  function drawBanner() {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; rect = null;
    if (cur && stale(cur)) cur = null; while (queue.length && stale(queue[0])) queue.shift();
    if (!cur) { if (busy() || !queue.length) return; cur = queue.shift(); }
    if (busy()) return;   // 被打断就停在原地，回来接着放
    cur.t += dt; if (cur.t > DUR) { cur = null; return; }
    const a = Math.min(1, cur.t / .35, (DUR - cur.t) / .45), slide = (1 - Math.min(1, cur.t / .35)) * -18;
    const w = 560, h = cur.sub ? 86 : 66, x = (W - w) / 2, y = 78 + slide;
    const col = cur.kind === 'main' ? '#f3d58a' : cur.kind === 'tower' ? '#ff9a7a' : '#9fd7ff';
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(10,14,22,0)'); g.addColorStop(.12, 'rgba(10,14,22,.82)'); g.addColorStop(.88, 'rgba(10,14,22,.82)'); g.addColorStop(1, 'rgba(10,14,22,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.globalAlpha = a * .9; ctx.fillRect(x + 60, y, w - 120, 1.5); ctx.fillRect(x + 60, y + h - 1.5, w - 120, 1.5); ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '24px ' + FT.head; ctx.fillStyle = col; ctx.fillText(cur.head, W / 2, y + 21);
    { ctx.font = '24px ' + FT.head; const hw = ctx.measureText(cur.head).width, sx = W / 2 - hw / 2 - 40; ctx.fillStyle = '#b3342a'; ctx.fillRect(sx, y + 8, 28, 28);
      ctx.strokeStyle = 'rgba(255,235,220,.6)'; ctx.lineWidth = 1; ctx.strokeRect(sx + 2.5, y + 10.5, 23, 23);
      ctx.font = '19px ' + FT.brush; ctx.fillStyle = '#fff4ea'; ctx.fillText(cur.kind === 'main' ? '主' : cur.kind === 'tower' ? '塔' : '闻', sx + 14, y + 23); }
    ctx.font = 'bold 18px ' + FT.bold; ctx.fillStyle = '#f4f0e6'; ctx.fillText(cur.body, W / 2, y + 47);
    if (cur.sub) { ctx.font = '15px ' + FT.kai; ctx.fillStyle = 'rgba(236,226,200,.8)'; ctx.fillText(cur.sub, W / 2, y + 69, 430); }
    ctx.restore(); rect = [x + 40, y, w - 80, h];
  }
  // 常驻小按钮：小地图下面一枚朱印「闻」，右上角数字 = 现在能接的委托数（没有就不显示）
  let btn = null, nOpen = 0;
  function drawBtn() { btn = null; if (S.hud === false || !world.map || S.menu || (typeof battle !== 'undefined' && battle)) return;
    if (tick % 30 === 0) { try { nOpen = openQuests().filter(q => !q.hidden && visited(q.giver[0])).length + (towerOpen() ? 1 : 0); } catch (e) {} }
    if (!nOpen) return; const x = 32, y = 204, w = 46, h = 46, t = performance.now() / 1000;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.fillStyle = '#b3342a'; ctx.fillRect(x, y, w, h); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,235,220,.7)'; ctx.lineWidth = 1.2; ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
    ctx.font = '28px ' + FT.brush; ctx.fillStyle = '#fff4ea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('闻', x + w / 2, y + h / 2 + 1);
    const bx = x + w - 2, by = y + 2, rr2 = 11; ctx.fillStyle = '#f3d58a'; ctx.beginPath(); ctx.arc(bx, by, rr2 + Math.sin(t * 3) * .8, 0, 7); ctx.fill();
    ctx.font = 'bold 14px ' + FT.bold; ctx.fillStyle = '#5a2a10'; ctx.fillText(String(nOpen), bx, by + 1);
    ctx.font = '13px ' + FT.kai; ctx.fillStyle = 'rgba(255,248,230,.92)'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText('九州见闻', x + w / 2, y + h + 12); ctx.fillText('九州见闻', x + w / 2, y + h + 12);
    ctx.restore(); btn = [x - 4, y - 8, w + 16, h + 26]; }
  drawMapHud = (o => function () { const r = o.apply(this, arguments); try { watch(); drawBtn(); drawBanner(); } catch (e) { console.warn('R532', e); } return r; })(drawMapHud);
  try { cv.addEventListener('pointerdown', e => { if (B.open || !btn || busy()) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if (p.x >= btn[0] && p.x <= btn[0] + btn[2] && p.y >= btn[1] && p.y <= btn[1] + btn[3]) { e.stopImmediatePropagation(); e.preventDefault(); openBook(); } }, true); } catch (e) {}

  // ---------- 江湖传闻簿（作者 12-01：告示 / 传闻要精致——几种字体、加粗、颜色分开、报酬放进格子里，第一次看就想玩）----------
  const FT = { head: '"GuxingDF","R201MS","Ma Shan Zheng",serif', brush: '"R201MS","GuxingDF","Ma Shan Zheng",serif', bold: '"GuxingWKB","Noto Serif SC",serif', kai: '"GuxingKai","R201WK","STKaiti",serif', song: '"R201NS","Noto Serif SC","Songti SC",serif' };
  const DIFF = { '简单': ['#3f7d4a', '#e4f0dc'], '普通': ['#2f5f8a', '#dfe9f3'], '困难': ['#a8382b', '#f6e0d9'], '极难': ['#7a2a7a', '#f0dff0'] };
  const B = { open: false, t: 0, scroll: 0, max: 0, hits: [], drag: null, wasLocked: false };
  function bookData() {
    const here = world.mapName, all = openQuests().filter(q => visited(q.giver[0])), secret = [...new Set(all.filter(q => q.hidden).map(q => q.giver[0]))], qs = all.filter(q => !q.hidden).sort((a, b) => (b.giver[0] === here) - (a.giver[0] === here));
    return { qs, secret, tower: towerOpen(), main: String(S.quest || '') };
  }
  async function openBook() { if (B.open) return; B.open = true; B.t = 0; B.scroll = 0; B.data = bookData(); B.wasLocked = !!world.locked; world.locked = true; try { playSnd('ui_open'); } catch (e) {} }
  function closeBook(then) { B.open = false; world.locked = B.wasLocked; try { playSnd('ui_close'); } catch (e) {} if (then) setTimeout(then, 0); }
  window.R532_BOOK = openBook;
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const txt = (t, x, y, font, col, al = 'left') => { ctx.font = font; ctx.fillStyle = col; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); return ctx.measureText(t).width; };
  function seal(x, y, w, h, t, font) { ctx.save(); ctx.fillStyle = '#b3342a'; rr(x, y, w, h, 4); ctx.fill(); ctx.strokeStyle = 'rgba(255,235,220,.55)'; ctx.lineWidth = 1.2; rr(x + 3, y + 3, w - 6, h - 6, 2); ctx.stroke();
    txt(t, x + w / 2, y + h / 2 + 1, font, '#fff4ea', 'center'); ctx.restore(); }
  function rewardRow(q, xr, cy) {   // 从右往左排：物品格子 → 修为 / 灵石 / 星辰点小签
    const r = q.reward || {}, items = (r.items || []).concat(r.bonus || []).filter(([id]) => !/^p_(small|big|mp)$/.test(id)).slice(0, 3); let x = xr; if (!items.length) items.push(...(r.items || []).slice(0, 2));
    const chips = []; if (r.gold) chips.push(['灵石', r.gold, '#9a6a12']); if (r.exp) chips.push(['修为', r.exp, '#4a6a8a']); if (r.points || r.star) chips.push(['星辰', (r.points || 0) + (r.star || 0), '#7a4a9a']); if (r.xs) chips.push(['悬赏', r.xs, '#3f7d6a']);
    for (const [k, v, c] of chips.reverse()) { ctx.font = 'bold 16px ' + FT.bold; const w = ctx.measureText(k + ' ' + v).width + 20; x -= w;
      ctx.fillStyle = 'rgba(255,250,236,.9)'; rr(x, cy - 15, w, 30, 15); ctx.fill(); ctx.strokeStyle = c; ctx.globalAlpha = .55; ctx.lineWidth = 1.2; rr(x, cy - 15, w, 30, 15); ctx.stroke(); ctx.globalAlpha = 1;
      txt(k, x + 10, cy + 1, '15px ' + FT.kai, '#7a5a3c'); ctx.font = '15px ' + FT.kai; const kw = ctx.measureText(k + ' ').width; txt(String(v), x + 10 + kw, cy + 1, 'bold 16px ' + FT.bold, c); x -= 8; }
    for (const [id, n] of items.reverse()) { const S2 = 58; x -= S2;
      if (!(window.R169 && R169.ok('item_normal') && R169.part('item_normal', x, cy - S2 / 2, S2, S2))) { ctx.fillStyle = 'rgba(60,40,24,.12)'; rr(x, cy - S2 / 2, S2, S2, 8); ctx.fill(); }
      try { ctx.save(); itemIcon(id, x + S2 / 2, cy, 21); ctx.restore(); } catch (e) {}
      B.hits.push({ r: [x, cy - S2 / 2, S2, S2], id, n });
      if (n > 1) { ctx.font = 'bold 15px ' + FT.bold; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(40,24,12,.9)'; ctx.strokeText('×' + n, x + S2 - 5, cy + S2 / 2 - 10); ctx.fillStyle = '#fff6dc'; ctx.fillText('×' + n, x + S2 - 5, cy + S2 / 2 - 10); }
      x -= 8; }
    return x;
  }
  function drawBook() {
    if (!B.open) return; const d = B.data; B.t += 1 / 60; const k = Math.min(1, B.t / .22); B.hits = [];
    ctx.save(); ctx.fillStyle = 'rgba(8,6,4,' + (.55 * k) + ')'; ctx.fillRect(0, 0, W, H);
    const w = 1040, h = 640, x = (W - w) / 2, y = (H - h) / 2 + (1 - k) * 16; ctx.globalAlpha = k;
    if (!(window.R169 && R169.ok('paper_scroll') && R169.part('paper_scroll', x, y, w, h))) { ctx.fillStyle = '#efe4cc'; rr(x, y, w, h, 18); ctx.fill(); }
    // 题头：大楷标题 + 朱印 + 一句小引
    txt('九州见闻', W / 2, y + 74, '46px ' + FT.head, '#3a2616', 'center');
    seal(W / 2 + 112, y + 52, 40, 44, '闻', '26px ' + FT.brush);
    txt('四方有事，不做也无妨；做了，自有好处', W / 2, y + 116, '17px ' + FT.kai, '#8a6c52', 'center');
    const cx0 = x + 120, cx1 = x + w - 120, top = y + 142, bot = y + h - 110; let cy = top - B.scroll;
    ctx.save(); ctx.beginPath(); ctx.rect(cx0 - 10, top, cx1 - cx0 + 20, bot - top); ctx.clip();
    const row = (hgt, fn) => { if (cy + hgt > top - 4 && cy < bot + 4) fn(cy); cy += hgt; };
    if (d.tower) row(86, yy => { ctx.fillStyle = 'rgba(179,52,42,.07)'; rr(cx0, yy + 6, cx1 - cx0, 72, 10); ctx.fill();
      seal(cx0 + 14, yy + 22, 56, 40, '副本', 'bold 19px ' + FT.bold);
      txt('万妖塔', cx0 + 88, yy + 34, '32px ' + FT.brush, '#8a2b20'); txt('第一层「彼岸花海」已开 · 越往上越凶，掉的料越好', cx0 + 88, yy + 62, '16px ' + FT.kai, '#7a5a3c');
      txt('天剑宗演武广场 · 悬剑旁找守剑长老', cx1 - 14, yy + 42, 'bold 17px ' + FT.bold, '#5a3a22', 'right'); });
    if (d.qs.length) {
      row(40, yy => { txt('委  托', cx0, yy + 22, '24px ' + FT.head, '#5a3a22'); ctx.fillStyle = 'rgba(90,58,34,.35)'; ctx.fillRect(cx0 + 74, yy + 22, cx1 - cx0 - 74, 1);
        txt('共 ' + d.qs.length + ' 件 · 点一条，自动带路过去', cx1, yy + 8, '14px ' + FT.kai, '#9a7c5c', 'right'); });
      for (const q of d.qs) row(92, yy => {
        const here = q.giver[0] === world.mapName, rt = (window.SQ_REWARD_TEXT ? SQ_REWARD_TEXT(q) : '') || '', m = rt.match(/【(简单|普通|困难|极难)】/), dk = m ? m[1] : '';
        ctx.fillStyle = here ? 'rgba(255,248,230,.75)' : 'rgba(255,250,240,.45)'; rr(cx0, yy + 4, cx1 - cx0, 82, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(122,90,60,.28)'; ctx.lineWidth = 1; rr(cx0, yy + 4, cx1 - cx0, 82, 10); ctx.stroke();
        ctx.fillStyle = here ? '#c79a3a' : 'rgba(122,90,60,.35)'; ctx.fillRect(cx0, yy + 14, 4, 62);
        let nx = cx0 + 20; nx += txt(q.name, nx, yy + 32, 'bold 25px ' + FT.bold, '#3b2516') + 12;
        if (dk) { const [c, bg] = DIFF[dk]; ctx.font = 'bold 14px ' + FT.bold; const tw = ctx.measureText(dk).width + 16; ctx.fillStyle = bg; rr(nx, yy + 21, tw, 22, 11); ctx.fill(); txt(dk, nx + 8, yy + 33, 'bold 14px ' + FT.bold, c); nx += tw + 8; }
        if (here) { ctx.font = 'bold 14px ' + FT.bold; const tw = ctx.measureText('就在这儿').width + 16; ctx.fillStyle = '#c79a3a'; rr(nx, yy + 21, tw, 22, 11); ctx.fill(); txt('就在这儿', nx + 8, yy + 33, 'bold 14px ' + FT.bold, '#fffaf0'); }
        txt('◉ ' + shortT(q.giver[0]) + ' · 找' + q.giver[1], cx0 + 22, yy + 64, '17px ' + FT.kai, '#7a5a3c');
        rewardRow(q, cx1 - 16, yy + 45);
        B.hits.push({ r: [cx0, yy + 4, cx1 - cx0, 82], q });
      });
    } else row(60, yy => txt('眼下没有能接的委托，先跟着主线走，新的传闻自会冒出来。', W / 2, yy + 30, '19px ' + FT.kai, '#7a5a3c', 'center'));
    if (d.secret && d.secret.length) {
      row(40, yy => { txt('隐  藏', cx0, yy + 22, '24px ' + FT.head, '#5a3a22'); ctx.fillStyle = 'rgba(90,58,34,.35)'; ctx.fillRect(cx0 + 74, yy + 22, cx1 - cx0 - 74, 1); });
      for (const m of d.secret) row(56, yy => {
        ctx.fillStyle = 'rgba(90,70,120,.08)'; rr(cx0, yy + 4, cx1 - cx0, 46, 10); ctx.fill(); ctx.strokeStyle = 'rgba(90,70,120,.28)'; ctx.lineWidth = 1; rr(cx0, yy + 4, cx1 - cx0, 46, 10); ctx.stroke();
        txt(shortT(m), cx0 + 20, yy + 28, 'bold 21px ' + FT.bold, '#4a3a62'); txt('有隐藏支线', cx1 - 16, yy + 28, '18px ' + FT.kai, '#6a5a82', 'right'); });
    }
    ctx.restore();
    B.max = Math.max(0, cy + B.scroll - bot);
    if (B.max > 0) { const th = bot - top, hh = Math.max(40, th * th / (th + B.max)), yy = top + (th - hh) * (B.scroll / B.max); ctx.fillStyle = 'rgba(90,58,34,.25)'; rr(cx1 + 14, yy, 5, hh, 3); ctx.fill(); }
    // 底部：主线一行（朱印「主」）+ 合上
    if (d.main) { seal(cx0, bot + 22, 34, 34, '主', '20px ' + FT.brush); const mt = d.main.length > 34 ? d.main.slice(0, 33) + '…' : d.main; txt(mt, cx0 + 46, bot + 40, 'bold 19px ' + FT.bold, '#5a3a22'); }
    const bw = 120, bx = cx1 - bw, by = bot + 20; ctx.fillStyle = 'rgba(90,58,34,.85)'; rr(bx, by, bw, 40, 20); ctx.fill(); txt('合　上', bx + bw / 2, by + 21, '20px ' + FT.head, '#f6ead2', 'center'); B.close = [bx, by, bw, 40];
    ctx.restore();
  }
  drawMapHud = (o => function () { const r = o.apply(this, arguments); try { drawBook(); } catch (e) { console.warn('R532 book', e); } return r; })(drawMapHud);
  const inR = (p, r) => r && p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3];
  try {
    cv.addEventListener('pointerdown', e => { if (!B.open || (window.GEAR_TIP && GEAR_TIP.isOpen())) return; e.stopImmediatePropagation(); e.preventDefault(); let p; try { p = toLogical(e); } catch (er) { return; } B.drag = { y0: p.y, s0: B.scroll, moved: false, p }; }, true);
    cv.addEventListener('pointermove', e => { if (!B.open || !B.drag) return; let p; try { p = toLogical(e); } catch (er) { return; } const dy = p.y - B.drag.y0; if (Math.abs(dy) > 6) B.drag.moved = true; B.scroll = Math.max(0, Math.min(B.max, B.drag.s0 - dy)); }, true);
    window.addEventListener('pointerup', e => { if (!B.open || !B.drag) return; const D = B.drag; B.drag = null; if (D.moved || B.t < .25) return; const p = D.p;
      if (inR(p, B.close)) return closeBook();
      const h = B.hits.find(h => inR(p, h.r)); if (h && h.id) { if (window.REWTIP) try { REWTIP.open(h.id, { x: h.r[0], y: h.r[1], w: h.r[2], h: h.r[3] }, h.n); playSnd('ui_click'); } catch (er) {} return; }
      if (h) return closeBook(() => { try { R140Q.goSide(h.q.id); } catch (er) {} });
      closeBook(); }, true);
    cv.addEventListener('wheel', e => { if (!B.open) return; B.scroll = Math.max(0, Math.min(B.max, B.scroll + e.deltaY * .6)); e.preventDefault(); e.stopImmediatePropagation(); }, { passive: false, capture: true });
    window.addEventListener('keydown', e => { if (B.open && (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter')) { e.stopImmediatePropagation(); closeBook(); } }, true);
  } catch (e) {}
  try { cv.addEventListener('pointerdown', e => { if (B.open || !rect || !cur || busy()) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if (p.x >= rect[0] && p.x <= rect[0] + rect[2] && p.y >= rect[1] && p.y <= rect[1] + rect[3]) { e.stopImmediatePropagation(); e.preventDefault(); cur = null; openBook(); } }, true); } catch (e) {}

  // ---------- 什么时候提醒 ----------
  
  function watch() {
    if (++tick % 20) return;                          // 一秒查三次就够
    if (!Q() || !S.started || !world.map) return;
    const g = G(), qs = openQuests();
    if (!g.init) { g.init = 1; g.q = String(S.quest || ''); for (const q of qs) g.seen[q.id] = 1; g.tower = towerOpen() ? 1 : 0; return; }   // 老存档第一次：现有的不刷屏
    // ① 主线新目标
    const mq = String(S.quest || '');
    if (mq && mq !== g.q) { g.q = mq; let dest = ''; try { const R = window.QUEST_ROUTE && QUEST_ROUTE.RULES, r = R && R.find(([re]) => re.test(mq)), x = r && r[1](); if (x && x.map && x.map !== world.mapName) dest = '前往：' + shortT(x.map); } catch (e) {}
      const i = mq.search(/[：:]/), body = (i > 0 && i <= 12 ? mq.slice(i + 1) : mq).trim(); const nh = qs.filter(q => q.giver[0] === world.mapName && !q.hidden).length; if (nh) dest = (dest ? dest + '　·　' : '') + '临走前，这里还有 ' + nh + ' 件支线可做';
      push('main', '主线 · 新目标', body.length > 28 ? body.slice(0, 27) + '…' : body, dest); }
    // ④ 副本开启
    if (!g.tower && towerOpen()) { g.tower = 1; push('tower', '副本开启 · 万妖塔', '天剑宗演武广场，悬剑旁找守剑长老', '点这里看看还有哪些事可做'); }
    // ③ 别处新解锁的支线
    for (const q of qs) if (!g.seen[q.id]) { g.seen[q.id] = 1;
      if (q.hidden) continue;                         // 12-22：隐藏支线靠自己撞见，不往外报（原来会报成「演武广场的演武广场，好像遇上了点麻烦」）
      if (q.giver[0] === world.mapName) continue;     // 就在这张图里的，交给 ②
      if (!visited(q.giver[0])) continue;               // 没去过的地方先不提，去了自然看到「！」
      push('side', '九州见闻', shortT(q.giver[0]) + '的' + q.giver[1] + '，好像遇上了点麻烦', '点这里看看'); }
    // ② 进图时：这里有几件事
    if (world.mapName !== lastMap) { lastMap = world.mapName;
      const here = qs.filter(q => q.giver[0] === world.mapName && !q.hidden), key = here.map(q => q.id).sort().join(',');
      if (here.length && g.here[world.mapName] !== key) { g.here[world.mapName] = key; const r = rewardOf(here[0]);
        push('side', '九州见闻 · ' + shortT(world.mapName), '这里有 ' + here.length + ' 件事等人帮手 —— 找头顶「！」的人', r ? '比如「' + here[0].name + '」：' + r.split('、').slice(0, 2).join('、') + (r.split('、').length > 2 ? ' 等' : '') : ''); } }
  }
})();
