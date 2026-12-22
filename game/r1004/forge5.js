// ================= R1004 · 五行打造：先选部位，再放料（作者 12-23 第 17 条）=================
// 作者：「打造界面不能按部件打造，应该是武器、衣服、鞋子、护腕、饰品五个部位，点击哪个部位，然后就进入单独打造界面……
//         连续四次用四料打造都出了靴子，防具材料耗尽后仍没做出护腕……同时保留五行相生机制。」
// 改成：
//   ① 进「打造」先看到五个部位，点一个进去；里面左上角五个小页签随时换部位。
//   ② 左边只列这个部位能用的料：武器、护腕、饰品用「兵饰料」（牙、角、骨、晶、铁），衣服、鞋子用「防具料」（皮、丝、壳、鳞）；百搭料哪里都能放。
//   ③ 出的一定是选中的部位。原来「三料饰或鞋 / 四料腕或鞋 / 五料兵或甲」取消，份数改成只管好坏：3 份就能开炉，最多 5 份，多一份就多一次带出副属性的机会。
//   ④ 五行照旧：哪一行的料多就出哪一行；相邻相生（绿线）副属性、孔位更容易出，相克（红线）更难；料的境界决定成品境界。
// 八卦打造法那一页不动。计算在 r467_gearfuse.js 的 analyze 里（opts.part5）。回退：网址加 ?forge1004off
(function () {
  'use strict';
  const K = window.R394 && R394.K, CR = window.CRAFT, R8 = window.R813;
  if (!K || !CR || !R8 || !window.R386_KIT || /[?&]forge1004off/.test(location.search)) return;
  const { D, T, C, BR, KAI, inR } = R386_KIT, UI = K.UI, MAT = CR.MAT, WX = WX5.WX;
  const PART = [
    { s: 'weapon', n: '武器', c: 'W', m: '攻击', d: '牙、角、骨、晶、铁' },
    { s: 'armor', n: '衣服', c: 'A', m: '防御 · 气血', d: '皮、丝、壳、鳞' },
    { s: 'shoe', n: '鞋子', c: 'A', m: '防御 · 身法', d: '皮、丝、壳、鳞' },
    { s: 'wrist', n: '护腕', c: 'W', m: '攻击 · 防御', d: '牙、角、骨、晶、铁' },
    { s: 'acc', n: '饰品', c: 'W', m: '气血 · 灵力', d: '牙、角、骨、晶、铁' },
  ];
  const TAB = K.TABS.indexOf('打造'), IDX = TAB < 0 ? 0 : TAB;
  let part = null, t0 = -1, pg = 0;   // part：选中的部位下标；null = 还没选
  const cur = () => part == null ? null : PART[part];
  const okMat = (id, p) => { const m = MAT[id]; return !!m && !!ITEM_DB[id] && (!m.c || m.c === (p || cur()).c); };
  const five = () => !UI.method;
  const sync = () => { if (UI.t0 !== t0) { t0 = UI.t0; part = null; pg = 0; } };
  const sample = {};   // 每个部位拿一件凝丹普通款当图样
  const pic = p => sample[p.s] || (sample[p.s] = (() => { for (const t of [2, 1]) for (const el of ['jin', 'mu', 'shui', 'huo', 'tu']) { const l = ((CR.POOL[p.s] || {})[t] || {})[el] || []; const id = l.find(q => ITEM_DB[q] && !GEAR5.setOfItem(q)); if (id) return id; } return null; })());
  const mid = (s, x, y, z, col, fam, w) => T(s, x, y, z, col, fam || KAI(), w || 600, 'center');
  const count = p => Object.keys(MAT).reduce((n, id) => n + (okMat(id, p) ? K.have(id) : 0), 0);
  function choose(i) { if (part !== i) { part = i; pg = 0; UI.slots = UI.slots.map(v => v && okMat(v.id) ? v : null); Object.assign(UI, { arm: null, target: null, say: '', mf: 0, mp: 0, res: null }); } K.snd('ui_click'); }

  // ---------- 选部位那一页 ----------
  const card = i => ({ x: 66 + i * 232, y: 196, w: 220, h: 400 });
  const HEAD = { x: 505, y: 112, w: 294, h: 54 };   // 「五行打造法 / 八卦打造法」两枚页签
  const KIT0 = ['card_n_9', 'card_s_9', 'button_n', 'category_s', 'category_n', 'panel_well_9'];
  const woody = fn => { const F1 = window.R1220F, K0 = R386_KIT.KIT, sv = {}; if (F1 && K0) for (const n of KIT0) { const im = F1.art(n, 'r1220jl/kit/'); if (im && K0[n]) { sv[n] = K0[n]; K0[n] = im; } } try { fn(); } finally { for (const n in sv) K0[n] = sv[n]; } };
  function drawPick(now) { if (window.R1220F) R1220F.frame('plain'); woody(() => pickBody(now)); }
  function pickBody(now) {
    ctx.save(); ctx.beginPath(); ctx.rect(HEAD.x, HEAD.y, HEAD.w, HEAD.h); ctx.clip(); try { R8.board(now, CR.analyze(UI.slots, R8.options())); } finally { ctx.restore(); }
    mid('先选要打造的部位', 640, 180, 22, C.gold2, BR(), 400);
    PART.forEach((p, i) => { const r = card(i), n = count(p), cx = r.x + r.w / 2; D('card_n_9', r.x, r.y, r.w, r.h);
      if (R386_KIT.hit) R386_KIT.hit.reg(r);
      const id = pic(p); if (id) try { itemIcon(id, cx, r.y + 112, 62); } catch (e) {}
      mid(p.n, cx, r.y + 214, 34, C.gold2, BR(), 400); mid(p.m, cx, r.y + 254, 17, C.text);
      mid('用料：' + p.d, cx, r.y + 292, 15, C.sub); mid(n ? '身上能用的料 ' + n + ' 份' : '身上没有能用的料', cx, r.y + 322, 15, n ? C.green : C.red);
      D('button_n', cx - 66, r.y + 344, 132, 42); mid('打　造', cx, r.y + 366, 18, C.gold2); });
    mid('选哪个部位就出哪个部位 · 放 3～5 份料开炉', 640, 634, 17, C.sub);
  }

  // ---------- 左：部位页签 + 这个部位的料 ----------
  const ML = { x: 52, y: 124, w: 372, h: 548 }, ptab = i => ({ x: ML.x + 8 + i * 72, y: ML.y + 42, w: 69, h: 42 });
  const dm0 = K.drawMats, tm0 = K.tapMats;
  K.drawMats = function (title, only, selId, byLine) {
    if (!(UI.tab === IDX && five() && byLine && part != null)) return dm0.apply(this, arguments);
    const p = cur(); UI.mf = 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, ML.y + 36); ctx.rect(0, ML.y + 88, 1280, 720); ctx.clip();
    try { dm0.call(this, p.n + '用料', id => okMat(id), selId, byLine); } finally { ctx.restore(); }
    ctx.save(); ctx.beginPath(); ctx.rect(ML.x, ML.y + 36, ML.w, 52); ctx.clip(); D('panel_well_9', ML.x, ML.y, ML.w, ML.h); ctx.restore();
    PART.forEach((q, i) => { const r = ptab(i), on = i === part; D(on ? 'category_s' : 'category_n', r.x, r.y, r.w, r.h); mid(q.n, r.x + r.w / 2, r.y + r.h / 2 + 1, 18, on ? C.gold2 : C.text); });
  };
  K.tapMats = function (tp, only, byLine) {
    if (!(UI.tab === IDX && five() && byLine && part != null)) return tm0.apply(this, arguments);
    for (let i = 0; i < PART.length; i++) if (inR(tp, ptab(i))) { choose(i); return true; }
    if (tp.y > ML.y + 36 && tp.y < ML.y + 88 && tp.x > ML.x && tp.x < ML.x + ML.w) return true;
    UI.mf = 0; return tm0.call(this, tp, id => okMat(id), byLine); };

  // ---------- 右：这个部位能放什么、怎么放 ----------
  const pgR = i => ({ x: 1051 + i * 81, y: 143, w: 77, h: 36 }), PER = 6;
  const listAll = () => Object.keys(MAT).filter(id => okMat(id)).sort((a, b) => (K.have(b) > 0) - (K.have(a) > 0) || !!MAT[b].c - !!MAT[a].c || MAT[b].g - MAT[a].g || WX5.ORDER.indexOf(MAT[a].wx) - WX5.ORDER.indexOf(MAT[b].wx) || (a < b ? -1 : 1));
  const REALM = ['不限', '练气', '凝丹', '引魂'];
  const pager0 = R8.pager;
  R8.pager = function () {
    if (!five() || part == null) return pager0.apply(this, arguments);
    const p = cur(), ids = listAll(), np = Math.max(1, Math.ceil(ids.length / PER)), x = 1054; pg = Math.min(pg, np - 1);
    D('panel_well_9', 880, 124, 348, 548); T(p.n + '能用的料', 904, 161, 22, C.gold2, BR(), 400);
    if (np > 1) { K.btn(pgR(0), '上页', pg ? 'n' : 'd', 15); K.btn(pgR(1), '下页', pg < np - 1 ? 'n' : 'd', 15); }
    T('材料', 957, 200, 14, C.sub, KAI(), 500); mid('五行', 1080, 200, 14, C.sub); mid('境界', 1130, 200, 14, C.sub); mid('有', 1188, 200, 14, C.sub);
    ids.slice(pg * PER, pg * PER + PER).forEach((id, i) => { const y = 230 + i * 42, m = MAT[id], n = K.have(id); ctx.save(); if (!n) ctx.globalAlpha *= .5;
      if (i % 2 === 0) { ctx.fillStyle = '#b2d7ed0b'; ctx.fillRect(899, y - 20, 310, 40); }
      try { itemIcon(id, 925, y, 17); } catch (e) {} T(ITEM_DB[id].name, 957, y, 16, C.text); mid(m.wx ? WX[m.wx].n : '百搭', 1080, y, 15, C.sub); mid(REALM[Math.min(3, m.g || 0)], 1130, y, 15, C.sub); mid('×' + n, 1188, y, 15, n ? C.gold2 : C.sub); ctx.restore(); });
    const L = [['这一炉出：' + p.n, C.gold2, 19], ['放 3 份就能开炉，最多 5 份', C.text, 16], ['多放一份，多一次带出副属性的机会', C.text, 16], ['挨着的两份相生（绿线）更好，相克（红线）更差', C.green, 14], ['哪一行的料多，就出哪一行', C.sub, 15], ['料的境界高，成品境界就高 · 此法不出套装', C.sub, 15]];
    L.forEach(([s, c, z], i) => mid(s, x, 500 + i * 29, z, c));
  };

  // ---------- 接到剑炉 ----------
  const opt0 = R8.options; R8.options = () => Object.assign(opt0(), five() && part != null ? { part5: cur().s } : {});
  const pos0 = R8.position; R8.position = function (id) { if (five() && part != null && !okMat(id)) { K.speak(cur().n + '用不上「' + ITEM_DB[id].name + '」。'); return -1; } return pos0.apply(this, arguments); };
  const tap0 = R8.tap; R8.tap = function (p) {
    if (five() && part != null) for (let j = 0; j < 2; j++) if (inR(p, pgR(j))) { const np = Math.ceil(listAll().length / PER); pg = Math.max(0, Math.min(np - 1, pg + (j ? 1 : -1))); K.snd('ui_click'); return true; }
    return tap0.apply(this, arguments); };
  const d0 = K.DRAW[IDX], h0 = K.TAP[IDX];
  K.DRAW[IDX] = function (now) { sync(); return five() && part == null && !UI.res ? drawPick(now) : d0.apply(this, arguments); };
  K.TAP[IDX] = function (tp) { sync(); if (!(five() && part == null && !UI.res)) return h0.apply(this, arguments);
    if (inR(tp, HEAD)) return R8.tap(tp); for (let i = 0; i < PART.length; i++) if (inR(tp, card(i))) { choose(i); return; } };
  window.R1004F = { PART, choose, get part() { return part; }, okMat, back() { part = null; } };
})();
