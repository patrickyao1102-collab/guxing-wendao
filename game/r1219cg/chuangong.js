// R1219 · 传功堂（作者 12-19：传功长老是教技能的，不该是选项条，要有技能列表可以学的样式）。
// 长老对话后直接打开传功堂：左侧角色页签、中间本门剑式列表、右侧当前重→下一重对比、所需卷轴 持有/所需、「传功」按钮。
// 结算完全走原来的 R779School.lesson / teach（初授免费）和 SKT.upgrade（扣卷、升重、存档），这里不另起数值。
// 渲染暂用问道录 R882 乌木暗金切图拼版；所有切图路径集中在 ART 里，Codex R893「传功堂」交付后只换 ART。
// 网址加 ?cg1219off 退回原来的选项条。
(() => {
  'use strict';
  const OFF = /[?&]cg1219off(?:[=&]|$)/.test(location.search);
  if (OFF) { window.R1219CG = { on: () => false, off: true }; return; }

  // ================= 切图配置（R893 交付后只改这里） =================
  // src：图片路径；ins：九宫格四边不拉伸的像素 [左, 上, 右, 下]（没有就整张拉伸）
  const ART = {
    frame:      { src: 'r882/q_quest_detail.webp', ins: [26, 26, 26, 26] },   // 整个传功堂底板
    title:      { src: 'r882/tip_name.webp', ins: [24, 16, 24, 16] },         // 顶部「传功堂」标题牌
    tab:        { src: 'r882/tab_normal.webp', ins: [12, 12, 12, 12] },       // 左侧角色页签
    tabOn:      { src: 'r882/tab_selected.webp', ins: [12, 12, 12, 12] },
    portrait:   { src: 'r882/portrait_normal.webp' },                         // 页签头像圈
    portraitOn: { src: 'r882/portrait_selected.webp' },
    row:        { src: 'r882/q_quest_row_normal.webp', ins: [22, 22, 22, 22] },   // 中间技能行
    rowOn:      { src: 'r882/q_quest_row_selected.webp', ins: [22, 22, 22, 22] },
    canUp:      { src: 'r882/badge_blank.webp', ins: [6, 4, 6, 4] },          // 行右上「可升」小签
    starLit:    { src: 'r882/star_lit.webp' },                                // 重数
    starDim:    { src: 'r882/star_dim.webp' },
    detail:     { src: 'r882/detail_9.webp', ins: [28, 28, 28, 28] },         // 右侧详情底
    divider:    { src: 'r882/divider_long.webp' },
    btnGo:      { src: 'r882/btn_l_primary.webp', ins: [19, 19, 19, 19] },    // 「传功」
    btnGoDown:  { src: 'r882/btn_l_pressed.webp', ins: [19, 19, 19, 19] },
    btnGoOff:   { src: 'r882/btn_l_disabled.webp', ins: [19, 19, 19, 19] },   // 灰态
    btnSmall:   { src: 'r882/btn_s_normal.webp', ins: [14, 14, 14, 14] },     // 「剑谱出处」「告辞」
    btnSmallDown: { src: 'r882/btn_s_pressed.webp', ins: [14, 14, 14, 14] },
    speech:     { src: 'r882/list_normal.webp', ins: [22, 22, 22, 22] },      // 底部长老一句话
  };
  // 文字颜色（跟 R882 一致）
  const COL = { ink: '#fff0d4', soft: '#dec5a2', gold: '#ffdb96', dim: '#9a8a72', jade: '#9ae3bb', red: '#ff9a7a', dark: '#2c1907' };

  // ================= 图片 =================
  const IM = {};
  const img = k => { const a = ART[k]; if (!a) return null; let im = IM[k]; if (!im) { im = IM[k] = new Image(); im.src = a.src; } if (UI.open && im.__q && window.IMG_GUARD && IMG_GUARD.bump) try { IMG_GUARD.bump(im); } catch (e) {} /* 开着就插队下，不然点了长老要干等几秒 */ return im.complete && im.naturalWidth ? im : null; };
  const ready = () => Object.keys(ART).every(k => img(k));
  function draw(k, x, y, w, h) {
    const im = img(k); if (!im) return false; const I = ART[k].ins;
    if (!I) { ctx.drawImage(im, x, y, w, h); return true; }
    const W0 = im.width, H0 = im.height, s = Math.min(1, w / (I[0] + I[2] + 1), h / (I[1] + I[3] + 1));
    const [l, t, r, b] = I, sx = [0, l, W0 - r, W0], sy = [0, t, H0 - b, H0], dx = [x, x + l * s, x + w - r * s, x + w], dy = [y, y + t * s, y + h - b * s, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const sw = sx[i + 1] - sx[i], sh = sy[j + 1] - sy[j], dw = dx[i + 1] - dx[i], dh = dy[j + 1] - dy[j]; if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, sx[i], sy[j], sw, sh, dx[i], dy[j], dw, dh); }
    return true;
  }
  // 分隔线：两端云头不拉伸
  function hline(x, y, w) { const im = img('divider'); if (!im) return; const E = 46, W0 = im.width, H0 = im.height, y0 = y - H0 / 2;
    ctx.drawImage(im, 0, 0, E, H0, x, y0, E, H0); ctx.drawImage(im, E, 0, W0 - 2 * E, H0, x + E, y0, w - 2 * E, H0); ctx.drawImage(im, W0 - E, 0, E, H0, x + w - E, y0, E, H0); }

  // ================= 数据 =================
  const f = () => S.flags || {};
  const SCH = () => window.R779School;
  const NAME = { hero: '叶孤星', yunting: '云霆', linxue: '林雪' };
  const CN = n => (window.SKT && SKT.CN[n]) || n;
  const students = () => (SCH()?.students?.() || ['hero']);
  const skillsOf = w => (SCH()?.classes?.[w] || []);
  // 一行技能的全部状态（每帧现算，升重后自然刷新）
  function row(w, id) {
    const node = SKT.nodeOf(w, id); if (!node) return null;
    const I = SKT.info(w, node), c = SKT.canUp(w, id), q = c && c.q, L = SCH().lesson(w, id);
    const tiers = SKT.tiersOf(id, w) || [], tier = I.tier || 1, max = I.max || 5;
    const have = q ? itemCount(q.item) + (q.t === 2 ? itemCount(SKT.bookId(id)) : 0) : 0;
    let state, btn;
    if (!I.learned) { state = 'locked'; btn = '未领悟'; }
    else if (!q) { state = 'max'; btn = '已圆满'; }
    else if (q.t > q.cap) { state = 'cap'; btn = '境界未到'; }
    else if (L && L.free) { state = 'free'; btn = '传功 · 初授免费'; }
    else if (!c.ok) { state = 'short'; btn = '卷轴不足'; }
    else { state = 'ok'; btn = '传功'; }
    return { w, id, node, I, q, c, L, tiers, tier, max, have, need: q ? q.n : 0, state, btn, ok: !!(L && L.ok),
      name: node.short, full: I.name || node.short, col: SKT.colOf(w, id), tgt: SKT.TGT[id] || '' };
  }
  const rows = w => skillsOf(w).map(id => row(w, id)).filter(Boolean);
  const anyUp = w => rows(w).some(r => r.ok);

  // ================= 界面状态 =================
  const UI = { open: false, hide: false, who: 'hero', sel: 0, taps: [], msg: '', msgT: 0, press: null, pressT: 0 };
  const L = {
    frame: { x: 70, y: 40, w: 1140, h: 642 },
    close: { x: 1088, y: 60, w: 100, h: 44 },
    tab: i => ({ x: 92, y: 116 + i * 84, w: 178, h: 74 }),
    row: i => ({ x: 286, y: 116 + i * 94, w: 416, h: 86 }),
    detail: { x: 716, y: 116, w: 472, h: 462 },
    go: { x: 832, y: 506, w: 240, h: 56 },
    speech: { x: 92, y: 594, w: 1096, h: 68 },
    origin: { x: 1056, y: 606, w: 116, h: 44 },
  };
  const inR = (t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h;
  const say0 = () => SCH()?.headline?.() || '';
  const note = (m, ms = 2600) => { UI.msg = m; UI.msgT = performance.now() + ms; };

  // ================= 画 =================
  const KAI = () => (window.R882 && R882.KAI) || ('"GuxingWKB","R201WK",' + FONT);
  function text(t, x, y, z, col, o = {}) {
    ctx.save(); ctx.font = (o.w || '600') + ' ' + z + 'px ' + (o.brush ? '"R201MS",' + BRUSH : KAI()); ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = col; if (!o.flat) { ctx.shadowColor = '#0a0300'; ctx.shadowOffsetY = 1; ctx.shadowBlur = 2; }
    ctx.fillText(String(t), x, y, o.max); ctx.restore();
  }
  function para(t, x, y, w, z, col, lh) { ctx.save(); ctx.font = '600 ' + z + 'px ' + KAI(); const ls = wrapText(String(t || ''), w); ctx.restore(); ls.forEach((l, i) => text(l, x, y + i * lh, z, col)); return ls.length; }
  function btn(r, label, kind) {   // kind: go / goOff / small
    const down = UI.press === r && performance.now() < UI.pressT;
    const k = kind === 'small' ? (down ? 'btnSmallDown' : 'btnSmall') : kind === 'goOff' ? 'btnGoOff' : (down ? 'btnGoDown' : 'btnGo');
    draw(k, r.x, r.y, r.w, r.h);
    text(label, r.x + r.w / 2, r.y + r.h / 2 + 1, kind === 'small' ? 19 : 22, kind === 'go' ? COL.dark : kind === 'goOff' ? COL.dim : COL.gold, { al: 'center', max: r.w - 20, flat: kind === 'go' });
  }
  function skIcon(id, x, y, r) {
    const n = SKT.nodeOf(UI.who, id), k = (n && n.icon) || id;
    try { if (window.UI_ICONS && UI_ICONS.has(UI_ICONS.key ? UI_ICONS.key(k) : k)) { UI_ICONS.draw(UI_ICONS.key ? UI_ICONS.key(k) : k, x, y, r, false); return; } } catch (e) {}
    try { if (window.SKILL_ICON) SKILL_ICON(k, x, y, r, {}); } catch (e) {}
  }
  function portrait(w, cx, cy, on) {
    const P = window.R818?.book?.portraits?.[w], r = on ? 25 : 22;
    if (P) { const [, a, b, z, im] = P, u = im && im.width * z; if (u) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.drawImage(im, im.width * a - u / 2, im.height * b - u / 2, u, u, cx - r, cy - r, r * 2, r * 2); ctx.restore(); } }
    const s = on ? 58 : 50; draw(on ? 'portraitOn' : 'portrait', cx - s / 2, cy - s / 2, s, s);
  }
  function stars(x, y, t, max) { for (let i = 0; i < max; i++) draw(i < t ? 'starLit' : 'starDim', x + i * 17, y - 7, 14, 14); }

  function render() {
    if (!UI.open) return;
    S.hud = false; world.locked = true;   // 升重窗关掉时会把地图 HUD 放出来，传功堂开着就一直压住
    if (!ready()) return;
    ctx.save(); ctx.fillStyle = 'rgba(6,3,1,.62)'; ctx.fillRect(0, 0, W, H); ctx.restore();   // 压暗地图
    const F = L.frame; draw('frame', F.x, F.y, F.w, F.h);
    draw('title', 640 - 130, F.y - 22, 260, 60); text('传功堂', 640, F.y + 8, 32, COL.gold, { al: 'center', brush: true, w: '400' });
    btn(L.close, '告辞', 'small');
    text('天剑诀 · 以卷升重', 104, 84, 17, COL.soft);
    // 左：角色页签
    students().forEach((w, i) => { const r = L.tab(i), on = w === UI.who; draw(on ? 'tabOn' : 'tab', r.x, r.y, r.w, r.h);
      portrait(w, r.x + 42, r.y + r.h / 2, on); text(NAME[w] || memberInfo(w).name, r.x + 76, r.y + r.h / 2 - (anyUp(w) ? 9 : 0), 22, on ? COL.gold : COL.ink);
      if (anyUp(w)) text('可升重', r.x + 77, r.y + r.h / 2 + 16, 14, COL.jade); });
    // 中：技能列表
    const list = rows(UI.who); if (UI.sel >= list.length) UI.sel = 0;
    list.forEach((s, i) => { const r = L.row(i), on = i === UI.sel; draw(on ? 'rowOn' : 'row', r.x, r.y, r.w, r.h);
      ctx.save(); if (!s.I.learned) ctx.globalAlpha = .55; skIcon(s.id, r.x + 48, r.y + r.h / 2, 28); ctx.restore();
      text(s.name, r.x + 90, r.y + 30, 23, s.I.learned ? (on ? COL.gold : COL.ink) : COL.dim);
      text(s.I.learned ? '第' + CN(s.tier) + '重 / ' + CN(s.max) + '重' : '未领悟', r.x + 90, r.y + 60, 15, s.I.learned ? COL.soft : COL.dim);
      if (s.I.learned) stars(r.x + r.w - 104, r.y + 60, s.tier, s.max);
      if (s.ok) { draw('canUp', r.x + r.w - 76, r.y + 16, 56, 26); text(s.state === 'free' ? '免费' : '可升', r.x + r.w - 48, r.y + 29, 15, COL.jade, { al: 'center' }); } });
    // 右：详情
    const s = list[UI.sel], D = L.detail; draw('detail', D.x, D.y, D.w, D.h);
    if (s) {
      const x = D.x + 26, wd = D.w - 52;
      skIcon(s.id, x + 34, D.y + 52, 32);
      text(s.full, x + 80, D.y + 38, 26, COL.gold, { max: wd - 84 });
      text(['天剑诀', s.col, s.tgt].filter(Boolean).join(' · ') + (s.I.cost ? ' · ' + s.I.cost : ''), x + 80, D.y + 70, 15, COL.soft, { max: wd - 84 });
      hline(x, D.y + 100, wd);
      let y = D.y + 126;
      if (!s.I.learned) { text('尚未领悟', x, y, 18, COL.gold); para(s.I.why || '', x, y + 30, wd, 17, COL.ink, 26); }
      else {
        text('当前 · 第' + CN(s.tier) + '重', x, y, 18, COL.gold); y += 28 + 24 * para(s.tiers[s.tier - 1] || s.I.desc || '', x, y + 28, wd, 17, COL.ink, 24);
        if (s.q) { y += 10; text('下一重 · 第' + CN(s.q.t) + '重', x, y, 18, COL.jade); y += 28 + 24 * para(s.tiers[s.q.t - 1] || '', x, y + 28, wd, 17, COL.jade, 24); }
        else { y += 10; text('已修至圆满', x, y, 18, COL.jade); y += 30; }
        y = Math.max(y, D.y + 318); hline(x, y, wd); y += 28;
        if (s.q) {
          if (s.state === 'free') text('所需 · 初授免费，不耗卷轴', x, y, 17, COL.jade);
          else if (!s.need) text('所需 · ' + s.q.label, x, y, 17, COL.jade);
          else { const it = ITEM_DB[s.q.item] || {}; try { itemIcon(s.q.item, x + 16, y, 16); } catch (e) {}
            text(it.name || s.q.label, x + 42, y, 18, COL.ink, { max: wd - 190 });
            text('持有 ' + s.have + ' / 所需 ' + s.need, x + wd, y, 18, s.have >= s.need ? COL.jade : COL.red, { al: 'right' }); }
          y += 30; const lvOk = s.q.t <= s.q.cap;
          text('升至第' + CN(s.q.t) + '重需 ' + s.q.lv + ' 级（当前 ' + S.hero.lv + ' 级）', x, y, 15, lvOk ? COL.soft : COL.red);
        }
      }
      btn(L.go, s.btn, s.ok ? 'go' : 'goOff');
    }
    // 底：长老一句话 + 剑谱出处
    const P = L.speech; draw('speech', P.x, P.y, P.w, P.h);
    text('传功长老', P.x + 26, P.y + P.h / 2, 22, COL.gold, { brush: true, w: '400' });
    const m = performance.now() < UI.msgT ? UI.msg : say0();
    text(m, P.x + 132, P.y + P.h / 2, 18, COL.ink, { max: L.origin.x - P.x - 150 });
    btn(L.origin, '剑谱出处', 'small');
  }
  const layer = { draw() { try { render(); } catch (e) { console.warn('R1219CG', e); } } };

  // ================= 操作 =================
  const press = r => { UI.press = r; UI.pressT = performance.now() + 140; };
  async function aside(fn) {   // 弹别的框（台词 / 升重窗）时，传功堂垫在底下照画，但不抢点击
    // 升重窗（r153）等是开局就常驻在 S.overlay 前面的层，传功堂这时挪到最底层，让它们画在上面
    const mv = i => { const k = S.overlay.indexOf(layer); if (k >= 0) S.overlay.splice(k, 1); if (UI.open) i ? S.overlay.push(layer) : S.overlay.unshift(layer); };
    UI.hide = true; mv(0); try { input.tapped = null; } catch (e) {}
    try { return await fn(); } finally { UI.hide = false; mv(1); UI.taps.length = 0; try { input.tapped = null; } catch (e) {} }
  }
  // 升一重：完全交给原来的结算（R779School.teach → 初授免费 或 SKT.upgrade 扣卷升重）
  async function upgrade(s) {
    if (!s) return false;
    if (!s.ok) { playSnd('ui_cancel'); note(s.L ? s.L.title.replace(/^.*· /, '') : s.btn); return false; }
    const t0 = s.tier, r = await aside(() => SCH().teach(s.w, s.id));
    const t1 = SKILL_TIER(s.w, s.id);
    if (r && t1 > t0) { try { if (typeof saveGame === 'function') saveGame(); } catch (e) {} note(s.name + ' · 第' + CN(t0) + '重 → 第' + CN(t1) + '重', 3200); return true; }
    return false;
  }
  async function tap(tp) {
    if (inR(tp, L.close)) { press(L.close); return 'close'; }
    if (inR(tp, L.origin)) { press(L.origin); playSnd('ui_click'); await aside(() => window.R1004_ORIGIN ? R1004_ORIGIN.open(UI.who) : say('传功长老', SCH().originLine)); return; }
    const st = students(); for (let i = 0; i < st.length; i++) if (inR(tp, L.tab(i))) { if (UI.who !== st[i]) { UI.who = st[i]; UI.sel = 0; playSnd('ui_click'); } return; }
    const list = rows(UI.who); for (let i = 0; i < list.length; i++) if (inR(tp, L.row(i))) { if (UI.sel !== i) { UI.sel = i; playSnd('ui_click'); } return; }
    if (inR(tp, L.go)) { press(L.go); await upgrade(list[UI.sel]); }
  }
  async function open(who) {
    if (UI.open || !window.SKT || !SCH()) return false;
    const st = students(); UI.who = st.includes(who) ? who : (st.find(anyUp) || st[0]); UI.sel = Math.max(0, rows(UI.who).findIndex(r => r.ok));
    UI.msg = ''; UI.msgT = 0; UI.taps.length = 0;
    for (const k in ART) img(k);
    const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    UI.open = true; S.overlay.push(layer); try { input.tapped = null; } catch (e) {} try { playSnd('ui_open'); } catch (e) {}
    try { for (;;) { await nextFrame(); if (UI.hide) continue; const tp = UI.taps.shift(); if (!tp || !ready()) continue; if (await tap(tp) === 'close') break; } }
    finally { UI.open = false; UI.hide = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = lock0; if (S.hud === false) S.hud = hud0; try { input.tapped = null; } catch (e) {} try { playSnd('ui_click'); } catch (e) {} }
    return true;
  }
  try { cv.addEventListener('pointerdown', e => { if (!UI.open || UI.hide) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}
  setTimeout(() => { for (const k in ART) img(k); }, 6000);

  window.R1219CG = { on: () => true, off: false, open, isOpen: () => UI.open, UI, ART, rows, row, upgrade, tap, L, gfx: { ready, draw, text, btn, portrait } };
})();
