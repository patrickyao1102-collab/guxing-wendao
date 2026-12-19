// ================= R917 · 仙器谱（接进问道录「神器」页那只会转的白金镇天盘）=================
// 作者 12-20：盘的样式和旋转都不动。九个星位 = 九件仙器。
//   · 现在能点亮的三件：星痕剑（天枢 · 叶孤星兵器）、流云仙衣（天璇 · 叶孤星衣服）、昼夜轮（摇光 · 洛尘兵器）——玩家拿到才亮。
//   · 其余六件：星位灰暗 + 「封」字（封字牌是从 Codex 的仙器谱总界面里裁下来的原画），点开只提示「尚未现世」。
//   · 点亮的仙器点开：乌木描金弹窗，左边 R917 展示大图 + Codex 手绘器身流光（24 帧透明 PNG，24fps 循环，不叠任何代码画的光），右边来历。
//   · 弹窗里每样东西都能点：大图 → 全屏观器；器名 / 详情按钮 → 原来的装备详情框；星位那一行 → 说明。
// 素材：r917/（由 ChatGPT--孤星问道/Codex交付/R917_仙器谱 缩到 720×1280 转 webp）
(function () {
  if (typeof SHENQI === 'undefined' || !window.R62_DISC) return;
  const DIR = 'r917/', FPS = 24, NF = 24;
  // 来历：R917 交付里没有文字，先写占位
  const XQ = {
    0: { key: 'xinghen', name: '星痕剑', who: 'hero', slotName: '兵器',
      lore: '专为九曜剑典打造的长剑，剑身嵌着九点星痕。剑意流过时，星痕一颗颗亮起，像把一片夜空握在手里。修为每进一境，便多一道星纹苏醒。' },   // 台词待 Gemini 定稿
    1: { key: 'liuyun', name: '流云仙衣', who: 'hero', slotName: '衣服',
      lore: '爹给的"极品灵器"——其实是一件极品仙器。穿上可幻化成任何衣物模样，遇险自动护体，防御随修为增长。' },   // 台词待 Gemini 定稿（暂用游戏里原有的说明）
    6: { key: 'zhouye', name: '昼夜轮', who: 'luochen', slotName: '兵器',
      lore: '洛尘的本命兵器。金轮承昼，银轮载夜，两轮相扣，日月在其中流转不息。每逢昼夜交替，出手便重一分。' },   // 台词待 Gemini 定稿
  };
  // 名字 / 说明写回神器表（右边卷轴、已收集数都会跟着用）
  for (const i in XQ) { const q = SHENQI[i], x = XQ[i]; q.name = x.name; q.desc = x.lore; }

  const bag = () => (S.hero && S.hero.bag) || {}, eq = () => (S.hero && S.hero.equip) || {};
  const hasId = re => Object.values(eq()).some(v => v && re.test(v)) || Object.keys(bag()).some(k => re.test(k) && bag()[k] > 0);
  // 拿到才亮（也认测试 / 剧情记号 S.flags.sq_序号）
  function lit(i) {
    if (!XQ[i]) return false;
    const f = !!(S.flags && S.flags['sq_' + i]);
    if (i == 0) return f || hasId(/^w_xinghen/);
    if (i == 1) return f || hasId(/^a_liuyun$/);
    if (i == 6) return f || !!((S.party && S.party.includes('luochen')) || (S.allyEq && S.allyEq.luochen));
    return false;
  }
  window.XQP917 = { lit, XQ };
  // 打开装备详情用哪件：玩家手上实际那把
  function gearId(i) {
    if (i == 6) return 'w_zhouye818';
    if (i == 1) return 'a_liuyun';
    const e = Object.values(eq()).find(v => v && /^w_xinghen/.test(v)); if (e) return e;
    const b = Object.keys(bag()).find(k => /^w_xinghen/.test(k) && bag()[k] > 0); return b || 'w_xinghen';
  }

  // ---------- 素材 ----------
  const IMG9 = {};
  const load = (k, src) => { if (IMG9[k] !== undefined) return; IMG9[k] = null; const im = new Image(); im.onload = () => { IMG9[k] = im; }; im.src = DIR + src + '?v=1'; };
  load('feng', 'feng.webp'); for (const i in XQ) load(XQ[i].key + '_icon', XQ[i].key + '_icon.webp');
  function loadShow(key) { load(key + '_show', key + '_show.webp'); for (let f = 0; f < NF; f++) load(key + '_f' + f, key + '/' + String(f).padStart(2, '0') + '.webp'); }

  // ---------- 盘：图标换成 R917 原画、未现世的灰暗 + 封 ----------
  const draw0 = R62_DISC.draw;
  R62_DISC.draw = function (cx, cy, size, own, opts = {}) {
    if (!(S.menu && MTABS[S.menu.tab] === '神器')) return draw0.apply(this, arguments);
    const icon0 = opts.icon;
    const o = Object.assign({}, opts, { unlockable: false, dimSealed: true, feng: IMG9.feng,
      icon: (i, x, y, r) => { const im = XQ[i] && IMG9[XQ[i].key + '_icon']; if (im) { ctx.drawImage(im, x - r, y - r, r * 2, r * 2); return; } if (icon0) icon0(i, x, y, r); } });
    return draw0.call(this, cx, cy, size, own, o);
  };

  // ---------- 神器页：亮 / 封按 lit() 算（只在这一帧里借用 S.flags，画完原样放回，不写进存档） ----------
  let POP = null;   // { i, t0, big }
  const dq0 = drawQuest;
  drawQuest = function (B) {
    if (!(S.menu && MTABS[S.menu.tab] === '神器')) { POP = null; return dq0.apply(this, arguments); }
    const fl = S.flags || (S.flags = {}), keep = [];
    for (let i = 0; i < 9; i++) { const k = 'sq_' + i; keep.push([k, Object.prototype.hasOwnProperty.call(fl, k), fl[k]]); fl[k] = lit(i) ? 1 : 0; }
    let r; try { r = dq0.apply(this, arguments); } finally { for (const [k, had, v] of keep) { if (had) fl[k] = v; else delete fl[k]; } }
    SEEN = performance.now();
    return r;
  };
  // 弹窗画在整屏最上层（问道录正文区有裁切，画在 drawQuest 里会被切掉）；装备详情框开着时再压在弹窗上面
  let SEEN = 0;
  if (window.GEAR_TIP) { const late0 = GEAR_TIP.late; GEAR_TIP.late = () => !!POP || !!(late0 && late0()); }
  if (typeof frameInner === 'function') frameInner = (o => function () { const r = o.apply(this, arguments);
    if (POP && !(S.menu && MTABS[S.menu.tab] === '神器' && performance.now() - SEEN < 500)) POP = null;
    if (POP) { ctx.save(); try { if (typeof cv !== 'undefined' && cv) ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.globalAlpha = 1; drawPop(); } catch (e) { console.warn('R917 仙器谱', e); POP = null; }
      try { if (window.GEAR_TIP && GEAR_TIP.isOpen()) { ctx.globalAlpha = 1; GEAR_TIP.drawTop(); } } catch (e) {} ctx.restore(); }
    return r; })(frameInner);

  // ---------- 弹窗 ----------
  const K = () => (window.R882 && R882.on && R882.on()) ? R882 : null;
  const KAI = () => (window.R882 && R882.KAI) || FONT;
  const GOLD = '#f2d391', GOLD2 = '#C2AD78', INK = '#E4DDC9';
  const PN = { x: 150, y: 36, w: 980, h: 648 };
  const IMR = { x: 186, y: 70, w: 326, h: 580 };      // 9:16 展示图
  const RX = 556, RW = 540;
  let HIT = [];
  const inR = (t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h;
  function showImg(key, x, y, w, h) {
    const show = IMG9[key + '_show']; if (!show) return;
    ctx.drawImage(show, x, y, w, h);
    const f = Math.floor((performance.now() - POP.t0) / 1000 * FPS) % NF, fr = IMG9[key + '_f' + f];
    if (fr) ctx.drawImage(fr, x, y, w, h);   // Codex 手绘流光帧，直接叠（source-over，和 Codex 合成预览一致）
  }
  function drawPop() {
    const i = POP.i, x = XQ[i], q = SHENQI[i], k8 = K(); HIT = [];
    ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(6,3,1,.82)'; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (POP.big) {   // 全屏观器：整张展示图按屏高铺开，点任意处回去
      const h = H - 20, w = h * 9 / 16, bx = (W - w) / 2; showImg(x.key, bx, 10, w, h);
      ctx.strokeStyle = 'rgba(196,160,92,.85)'; ctx.lineWidth = 2; ctx.strokeRect(bx - 1, 9, w + 2, h + 2);
      ctx.font = `600 15px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = GOLD2; ctx.fillText('点任意处返回', bx + w + 24, H - 30);
      HIT.push({ r: { x: 0, y: 0, w: W, h: H }, on: () => { POP.big = false; } });
      ctx.restore(); return;
    }
    if (!(k8 && k8.nine('tip_9', PN.x, PN.y, PN.w, PN.h))) { ctx.fillStyle = '#1a0f08'; ctx.fillRect(PN.x, PN.y, PN.w, PN.h); ctx.strokeStyle = '#a8813f'; ctx.lineWidth = 2; ctx.strokeRect(PN.x + 4, PN.y + 4, PN.w - 8, PN.h - 8); }
    // 左：展示大图 + 流光
    ctx.fillStyle = '#0b0603'; ctx.fillRect(IMR.x - 6, IMR.y - 6, IMR.w + 12, IMR.h + 12);
    showImg(x.key, IMR.x, IMR.y, IMR.w, IMR.h);
    if (!IMG9[x.key + '_show']) { ctx.font = `600 16px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = GOLD2; ctx.fillText('载入中…', IMR.x + IMR.w / 2, IMR.y + IMR.h / 2); }
    ctx.strokeStyle = '#b8914c'; ctx.lineWidth = 2; ctx.strokeRect(IMR.x - 5, IMR.y - 5, IMR.w + 10, IMR.h + 10);
    ctx.strokeStyle = 'rgba(120,88,40,.9)'; ctx.lineWidth = 1; ctx.strokeRect(IMR.x - 1, IMR.y - 1, IMR.w + 2, IMR.h + 2);
    HIT.push({ r: IMR, on: () => { POP.big = true; } });
    // 右：页眉「仙器谱」、器名、星位、来历
    ctx.textBaseline = 'middle';
    ctx.font = `600 17px ${KAI()}`; ctx.textAlign = 'left'; ctx.fillStyle = GOLD2; ctx.fillText('仙　器　谱', RX, 84);
    if (k8) k8.hline('divider_long', RX, 104, RW); else { ctx.fillStyle = 'rgba(184,145,76,.55)'; ctx.fillRect(RX, 104, RW, 1); }
    ctx.font = `48px ${KAI()}`; ctx.fillStyle = GOLD; ctx.shadowColor = '#0a0300'; ctx.shadowOffsetY = 2; ctx.shadowBlur = 3; ctx.fillText(x.name, RX, 152); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    const nw = ctx.measureText(x.name).width;
    ctx.font = `600 14px ${FONT}`; ctx.fillStyle = 'rgba(194,173,120,.8)'; ctx.fillText('点名字看器物详情', RX + nw + 18, 160);
    HIT.push({ r: { x: RX - 4, y: 124, w: nw + 150, h: 56 }, on: () => openGear(i) });
    const owner = x.who === 'luochen' ? '洛尘' : '叶孤星';
    ctx.font = `600 18px ${FONT}`; ctx.fillStyle = GOLD2; ctx.fillText(q.star + '位 · ' + owner + ' · ' + x.slotName, RX, 200);
    HIT.push({ r: { x: RX - 4, y: 184, w: 300, h: 34 }, on: () => note(q.star + '位：仙器谱九曜星位之一，归' + owner + '的' + x.slotName + '。') });
    if (k8) k8.hline('divider_long', RX, 228, RW); else { ctx.fillStyle = 'rgba(184,145,76,.55)'; ctx.fillRect(RX, 228, RW, 1); }
    ctx.font = `600 20px ${KAI()}`; ctx.fillStyle = GOLD; ctx.fillText('来　历', RX, 262);
    ctx.font = `18px ${FONT}`; ctx.fillStyle = INK;
    wrapText(x.lore, RW - 10).slice(0, 9).forEach((l, j) => ctx.fillText(l, RX, 298 + j * 32));
    // 底部按钮
    const b1 = { x: RX + 60, y: 594, w: 170, h: 50 }, b2 = { x: RX + RW - 230, y: 594, w: 170, h: 50 };
    if (POP.note && performance.now() - POP.note.t < 3000) { ctx.font = `600 16px ${FONT}`; ctx.fillStyle = GOLD; ctx.textAlign = 'center'; ctx.fillText(POP.note.text, RX + RW / 2, 566); ctx.textAlign = 'left'; }
    btn(b1, '器物详情', 'primary'); btn(b2, '关　闭', 'normal');
    HIT.push({ r: b1, on: () => openGear(i) }, { r: b2, on: () => { POP = null; } });
    ctx.restore();
  }
  function btn(r, t, st) {
    const k8 = K(); if (k8 && k8.btn(r.x, r.y, r.w, r.h, t, st)) return;
    ctx.fillStyle = st === 'primary' ? '#c69a4e' : '#2a180c'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = '#b8914c'; ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.font = `600 19px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = st === 'primary' ? '#2c1907' : GOLD; ctx.fillText(t, r.x + r.w / 2, r.y + r.h / 2 + 1); ctx.textAlign = 'left';
  }
  function openGear(i) {
    const id = gearId(i);
    if (!(window.GEAR_TIP && ITEM_DB[id] && GEAR_TIP.open(id, { who: XQ[i].who === 'luochen' ? '洛尘' : '', btns: [{ label: '关　闭' }] }))) note(XQ[i].name + '：' + (ITEM_DB[id] && ITEM_DB[id].desc || '器物详情暂缺'));
  }
  function note(text) { if (POP) POP.note = { text: String(text).slice(0, 34), t: performance.now() }; }
  function openPop(i) { loadShow(XQ[i].key); POP = { i, t0: performance.now(), big: false }; }
  window.XQP917.open = openPop; window.XQP917.close = () => { POP = null; }; window.XQP917.isOpen = () => !!POP; window.XQP917._hit = () => HIT.map(h => h.r);

  // ---------- 点按 ----------
  const disc = B => ({ cx: B.x + 255, cy: B.y + B.h / 2 + 4, R: Math.min(186, B.h / 2 - 54) });
  const mu0 = menuUpdate;
  menuUpdate = function () {
    const m = S.menu, t = input.tapped;
    if (!(m && MTABS[m.tab] === '神器')) { POP = null; return mu0.apply(this, arguments); }
    if (POP) {
      if (window.GEAR_TIP && GEAR_TIP.isOpen()) return mu0.apply(this, arguments);   // 详情框开着：交给详情框
      if (!t) return;
      input.tapped = null;
      if (t.key) { POP = null; return; }
      const h = HIT.find(h => inR(t, h.r));
      if (h) { try { playSnd('ui_click'); } catch (e) {} h.on(); }
      else if (!POP.big && !inR(t, PN)) POP = null;   // 点弹窗外面：关
      return;
    }
    if (t && !t.key && !(window.GEAR_TIP && GEAR_TIP.isOpen())) {
      let L = null; try { L = menuLayout(); } catch (e) {}
      if (L) { const d = disc(L.body), hr = Math.max(40, 95 * R62_DISC.scaleFor(d.R) / 1024);
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 9, x = d.cx + Math.cos(a) * d.R, y = d.cy + Math.sin(a) * d.R;
          if (Math.hypot(t.x - x, t.y - y) < hr) { const r = mu0.apply(this, arguments);   // 原来的：选中这一位、右边卷轴换成它
            if (lit(i)) openPop(i); else toast('此仙器尚未现世', 1800);
            return r; } } }
    }
    return mu0.apply(this, arguments);
  };
})();
