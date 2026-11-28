// ================= R489 · 金装发光 + 测试按钮「叶孤星：一身满配金装」（只进测试版）=================
// 作者 11-29 05:05～05:07：
//   「这个框也要发金光」——装备详情框（r477 的 GEAR_TIP.open / inline）按品级给外框加光：
//     金装：明显的金光，慢慢呼吸、一道柔光顺着框慢慢流（不闪、不抖）；红、橙、紫依次弱一点的本色光（只呼吸，红装带一丝很淡的流光）；蓝绿白不加。
//     品级只看名字颜色，框里不写「金装」二字（r477 已经去掉了，这里也不加）。
//   行囊格子里、装备面板格子里的金装图标外面也加一圈相称的金光：一圈淡金色的晕 + 一小段慢慢绕圈的亮光。
//     强化过的装备 r407（REFINE_FX）已经画了金纹框、灵光、灵焰，这一圈只是垫在图标边上的一层薄光，不再加火焰星芒，免得太花。
//   「用现有图标做一身叶孤星的装备，全金装的极品装备，我看一下光效」——测试面板加按钮「叶孤星：一身满配金装」：
//     兵器、护腕、衣甲、鞋履、饰品五个部位，各挑凝丹档里最好的那件（四字顶尖件，按主属性打分挑；身上 / 行囊里已经有星痕剑这类仙器、而且它更好时就用它），
//     每件 5 条副属性全摇到上限（详情框挂「最大」）、3 个灵窍镶满（五行灵珠 + 两颗本命同属性五级灵珠）、强化 +5、带灵韵，直接穿到叶孤星身上；
//     原来身上的那几件收回行囊。穿上走原来的增量加法（applyItemStats），副属性那一笔交给 r467 的 heroSync——在装备面板里卸下，属性一点不差地退回。
// 光怎么画：外框光晕是离屏画好一次（按框的大小、品级记住），每帧只贴图 + 调透明度（呼吸）；流光用锥形渐变描边，转一圈约 9 秒。
//   画布按逻辑像素 1280×720 缩放（手机 3 倍像素），shadowBlur 不跟着缩放，所以光晕都在离屏按 2 倍画好再贴，手机上大小一样。
(function () {
  if (typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || typeof cv === 'undefined' || typeof ctx === 'undefined') return;
  const GF = () => window.GEARFUSE;
  const gradeOf = id => { try { const f = GF(); return f && id && ITEM_DB[id] ? f.gradeOf(id) : -1; } catch (e) { return -1; } };
  // 品级（r467 GRADES 的序号）：3 紫、4 橙、5 红、6 金。a：光晕多亮；out：往框外晕开多宽（逻辑像素）；br：呼吸幅度；flow：流光多亮（0 = 不流）
  const GL = {
    6: { c: [255, 214, 92], a: 1, out: 26, br: .22, flow: 1 },
    5: { c: [255, 96, 78], a: .66, out: 19, br: .18, flow: .3 },
    4: { c: [255, 160, 70], a: .5, out: 15, br: .15, flow: 0 },
    3: { c: [190, 132, 255], a: .38, out: 12, br: .12, flow: 0 } };
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  const phase = (x, y) => (x * .0037 + y * .0021);

  // ---- 外框光晕：离屏画一次（2 倍像素），框内挖空（框自己的底会盖住，挖空是为了嵌入用法——那里没有框底）----
  const K = 2, HALO = {};
  function halo(g, w, h, r) { const key = g + ':' + Math.round(w) + 'x' + Math.round(h) + ':' + r; if (HALO[key]) return HALO[key]; const P = GL[g]; if (!P) return null;
    const o = P.out, c = mk((w + o * 2) * K, (h + o * 2) * K), x = c.getContext('2d'); x.scale(K, K);
    // 几层由宽到窄的描边叠出来的光：外层淡而宽，里层亮而窄；再加一层 shadowBlur 让边缘软一点
    x.save(); x.shadowColor = rgba(P.c, .95); x.shadowBlur = o * .9 * K; x.strokeStyle = rgba(P.c, .55); x.lineWidth = 3; rr(x, o, o, w, h, r); x.stroke(); x.restore();
    for (let i = 5; i >= 1; i--) { x.strokeStyle = rgba(P.c, .07 + (5 - i) * .035); x.lineWidth = i * o * .32; rr(x, o, o, w, h, r); x.stroke(); }
    x.strokeStyle = rgba([255, 246, 214], g === 6 ? .55 : .3); x.lineWidth = 1.4; rr(x, o + .7, o + .7, w - 1.4, h - 1.4, r); x.stroke();   // 贴着框边的一道亮线
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; rr(x, o + 5, o + 5, w - 10, h - 10, Math.max(2, r - 4)); x.fill();   // 框里头挖掉（只留边上那一圈往里渗一点点）
    const keys = Object.keys(HALO); if (keys.length > 40) delete HALO[keys[0]];
    return (HALO[key] = { c, o }); }

  // 流光：锥形渐变（两段亮光，一前一后），顺着框描一圈。wide：外面那道宽的柔光；不然是框边上那道细亮线
  function flow(g, x, y, w, h, r, now, wide) { const P = GL[g]; if (!P || !P.flow || typeof ctx.createConicGradient !== 'function') return;
    const t = now / 1000, a0 = (t / 9) * Math.PI * 2 + phase(x, y), cg = ctx.createConicGradient(a0, x + w / 2, y + h / 2), A = P.flow, c = P.c;
    cg.addColorStop(0, rgba(c, 0)); cg.addColorStop(.05, rgba(c, .9 * A)); cg.addColorStop(.085, rgba([255, 250, 228], A)); cg.addColorStop(.13, rgba(c, .5 * A)); cg.addColorStop(.2, rgba(c, 0));
    cg.addColorStop(.5, rgba(c, 0)); cg.addColorStop(.56, rgba(c, .55 * A)); cg.addColorStop(.6, rgba(c, .7 * A)); cg.addColorStop(.66, rgba(c, 0)); cg.addColorStop(1, rgba(c, 0));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = cg;
    if (wide) { const ga = ctx.globalAlpha; for (const [lw, al] of [[22, .16], [12, .26], [6, .38]]) { ctx.lineWidth = lw; ctx.globalAlpha = ga * al; rr(ctx, x, y, w, h, r); ctx.stroke(); } }
    else { ctx.lineWidth = 2.2; rr(ctx, x + 1, y + 1, w - 2, h - 2, r); ctx.stroke(); }
    ctx.restore(); }

  // 给一块方框按品级发光。ph 0：在框底之前画（光晕、外层流光）；ph 1：框画完之后（框边上的流光细线）。k：整体再乘的透明度
  function box(ph, x, y, w, h, id, o) { try { const g = gradeOf(id); if (!GL[g]) return; o = o || {}; const r = o.r == null ? 16 : o.r, k = o.k == null ? 1 : o.k, now = performance.now(), P = GL[g];
      const br = 1 - P.br + P.br * (.5 + .5 * Math.sin(now / 1000 * Math.PI * 2 / 3.6 + phase(x, y) * 3));   // 3.6 秒一呼一吸
      if (ph === 0) { const hc = halo(g, w, h, r); if (hc) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= P.a * br * k; ctx.drawImage(hc.c, x - hc.o, y - hc.o, w + hc.o * 2, h + hc.o * 2); ctx.restore(); }
        if (P.flow) { ctx.save(); ctx.globalAlpha *= k; flow(g, x, y, w, h, r, now, true); ctx.restore(); } }
      else if (P.flow) { ctx.save(); ctx.globalAlpha *= k; flow(g, x, y, w, h, r, now, false); ctx.restore(); } } catch (e) { try { ctx.restore(); } catch (e2) {} } }

  // ---- 金装图标外面那一圈光（行囊、装备面板、详情框抬头）----
  let RING = null;
  function ringImg() { if (RING) return RING; const n = 128, c = mk(n, n), g = c.getContext('2d'), R = n / 2, rg = g.createRadialGradient(R, R, 0, R, R, R);
    // 以图标半径 r 为 1：画布半径 = 1.5r。0.8r 以内透明（图标盖着），r 那里最亮，1.5r 散尽
    rg.addColorStop(0, 'rgba(255,214,92,0)'); rg.addColorStop(.52, 'rgba(255,214,92,0)'); rg.addColorStop(.64, 'rgba(255,220,110,.75)'); rg.addColorStop(.7, 'rgba(255,236,170,.95)'); rg.addColorStop(.78, 'rgba(255,206,84,.5)'); rg.addColorStop(1, 'rgba(255,190,60,0)');
    g.fillStyle = rg; g.fillRect(0, 0, n, n); return (RING = c); }
  function ringOn() { try { return !!((S.menu && !S.menu.savePage) || (window.R389 && R389.isOpen && R389.isOpen()) || (window.GEAR_TIP && GEAR_TIP.isOpen && GEAR_TIP.isOpen())); } catch (e) { return false; } }
  function ringUnder(id, x, y, r, now) { if (gradeOf(id) !== 6 || !(r > 4)) return; const t = now / 1000, br = .78 + .22 * Math.sin(t * Math.PI * 2 / 3.6 + phase(x, y) * 3), R = r * 1.5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .75 * br; ctx.drawImage(ringImg(), x - R, y - R, R * 2, R * 2); ctx.restore(); }
  function ringOver(id, x, y, r, now) { if (gradeOf(id) !== 6 || !(r > 4) || typeof ctx.createConicGradient !== 'function') return; const t = now / 1000, a0 = t / 6 * Math.PI * 2 + phase(x, y), cg = ctx.createConicGradient(a0, x, y);
    cg.addColorStop(0, 'rgba(255,220,110,0)'); cg.addColorStop(.08, 'rgba(255,236,170,.85)'); cg.addColorStop(.16, 'rgba(255,220,110,0)'); cg.addColorStop(1, 'rgba(255,220,110,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = cg; ctx.lineWidth = Math.max(1.5, r * .09); ctx.beginPath(); ctx.arc(x, y, r * 1.04, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (typeof itemIcon === 'function') itemIcon = (o => function (id, x, y, r) { let on = false; try { on = typeof id === 'string' && ITEM_DB[id] && ITEM_DB[id].slot && ringOn() && gradeOf(id) === 6; } catch (e) {}
    if (!on) return o.apply(this, arguments); const now = performance.now(); try { ringUnder(id, x, y, r, now); } catch (e) {} const res = o.apply(this, arguments); try { ringOver(id, x, y, r, now); } catch (e) {} return res; })(itemIcon);

  // =====================================================================================================
  // 测试按钮：叶孤星一身满配金装
  // =====================================================================================================
  const SLOTS = ['weapon', 'wrist', 'armor', 'shoe', 'acc'];
  // 每个部位想要的五条副属性（按叶孤星的打法排：兵器、饰品偏攻，衣、鞋偏守和先手）；不在这个部位能开的里面的跳过，用能开的补齐
  const WANT = { weapon: ['atkP', 'crit', 'cd', 'pj', 'atkF']   /* r498（作者 11-29 07:04）：叶孤星的兵器不要「治疗」，换成固定攻击 */, wrist: ['atkP', 'crit', 'atkF', 'pj', 'ke'] /* r498：护腕满配不要吸血 */, armor: ['hpP', 'defP', 'fz', 'dx', 'hpF'], shoe: ['spdP', 'xj', 'hpP', 'defP', 'dx'], acc: ['cd', 'crit', 'atkP', 'ny', 'spdP'] };
  const score = it => (it.atk || 0) + (it.def || 0) + (it.maxhp || 0) / 8 + (it.maxmp || 0) / 10 + (it.spd || 0) * 1.5;
  // 凝丹档里最好的那件：只在四字顶尖件（rk 3，什么副属性都能开）和仙器里挑，按主属性打分
  const owned = id => { const h = S.hero || {}; return (h.equip || {})[ITEM_DB[id].slot] === id || (h.bag || {})[id] > 0; };
  function best(sl) { const f = GF(); let top = null, sc = -1;
    for (const id in ITEM_DB) { const it = ITEM_DB[id]; if (!it || it.slot !== sl || id.includes('~') || it.r467shop) continue; let t = 0; try { t = f.tierOfId(id); } catch (e) {} if (t !== 2) continue;
      if (!(it.rk === 3 || (f.XIAN && f.XIAN[id] && owned(id)))) continue;   // 仙器只在已经有了的时候算（凭空给一把星痕剑会触发「选头一道星纹」那段剧情）
      const s = score(it); if (s > sc) { sc = s; top = id; } }
    return top; }
  function linesFor(base, sl) { const f = GF(), t = f.tierOfId(base) || 2, pool = (f.POOL2 && f.POOL2[sl]) || [], keys = WANT[sl].filter(k => pool.includes(k));
    for (const k of pool) if (keys.length < 5 && !keys.includes(k)) keys.push(k);
    return keys.slice(0, 5).map(k => { const a = f.valOf(k, t); return [k, a ? a[2] : 1]; }); }
  // 直接穿上（不走 equipItem：那边会挡等级、还会弹 R119 换装面板，一口气换五件要连弹五张）——和 r389 面板卸下时一样的增量加减
  function wear(id) { const h = S.hero, it = ITEM_DB[id], sl = it.slot; h.equip = h.equip || {}; const old = h.equip[sl]; if (old === id) return;
    if (old && ITEM_DB[old]) { try { applyItemStats(old, -1); } catch (e) {} h.bag[old] = (h.bag[old] || 0) + 1; }
    if ((h.bag[id] || 0) > 0) { h.bag[id]--; if (h.bag[id] <= 0) delete h.bag[id]; }
    h.equip[sl] = id; try { applyItemStats(id, 1); } catch (e) {} }
  function makeSet() { const f = GF(), h = S.hero, CR = window.CRAFT; if (!f || !h || !CR) return [];
    h.gems = h.gems || {}; h.refine = h.refine || {}; h.bag = h.bag || {}; const got = [];
    // 灵窍（11-29 r491 新规矩）：每件第一窍镶「五行灵珠」，另两窍镶叶孤星本命（跟手里那把剑走）同属性的五级灵珠
    const hasWx = !!ITEM_DB.g_wx;
    for (const sl of SLOTS) { const base = best(sl); if (!base) continue; const lines = linesFor(base, sl), ly = f.LY[sl] && f.LY[sl][0] ? f.LY[sl][0][0] : null; let id;
      if (f.XIAN && f.XIAN[base]) {   // 仙器只有一件（星痕剑），身上记的东西在 S.hero.gu 里；只有已经有了的才会挑到它
        id = base;
        const r = f.recOf(id); if (r) { r.s = lines.map(l => l[0] + ':' + l[1]); r.k = 3; r.ly = ly; } }
      else id = f.newInst(base, lines, 3, ly);
      CR.setRefine(id, 5);   // 已经穿在身上的（星痕剑）把强化差额补到人身上；行囊里的直接记 +5，穿上时一起加
      wear(id); got.push(id); }
    // 本命 = 叶孤星眼下出手的五行（跟手里那把剑走），兵器穿上以后再看
    let E = 'jin'; try { E = (WX5.heroWx && WX5.heroWx()) || E; } catch (e) {}
    for (const id of got) h.gems[id] = hasWx ? ['wx', E + '5', E + '5'] : [E + '5', E + '5', E + '5'];   // 'wx' = 五行灵珠（r467 第六节的记法）
    try { f.heroSync(); } catch (e) {}
    h.hp = h.maxhp; h.mp = h.maxmp;
    return got; }
  async function button() { let got = []; try { got = makeSet(); } catch (e) { console.warn('R489 make', e); }
    if (!got.length) return;
    try { const p = document.getElementById('dbgPanel'); if (p) p.hidden = true; } catch (e) {}   // 收起测试面板，好看获得框
    if (window.itemGet) { try { await itemGet(got.map(id => ({ icon: 'item:' + id, id, name: ITEM_DB[id].name.replace(/（[^）]*）$/, ''), desc: (window.GEAR_TIP ? GEAR_TIP.brief(id) : '') })), '满配金装 · 已穿上'); } catch (e) {} } }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r489]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 金装光效'; h.setAttribute('data-r489', '1');
      const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button'); b.textContent = '叶孤星：一身满配金装'; b.onclick = () => { button(); }; row.appendChild(b);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r489]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.GEAR_GLOW = { box, ringUnder, ringOver, GL };
  window.R489 = { makeSet, best, linesFor, button };
})();
