// ================= R536 · 系统入口看得见（只进测试版）=================
// 作者 12-01 07:14：「叶孤星那个星纹，我找了半天也不知道在哪里调整。还有我们做的那个装备栏，我也不知道在哪里……很多东西我这个创作者都不知道在哪里。」
// 原来：全身装备面板只能「点左上角头像」打开，没有任何提示；星纹只能在战斗里轮到叶孤星时点剑旁那枚小圆盘换。
// 现在：
//   1) 左上角每个头像右上角常驻一枚小「装」签，第一次打开之前头像外圈一直轻轻闪；
//   2) 第一次有了能换的装备（或者拿到星痕剑），等画面静下来星旋说一句：点头像看身上穿戴、换装备；
//   3) 全身装备面板里，叶孤星拿着星痕剑时，左下「眼下出手」旁边列出已经点亮的星纹，点一下就换，平时就能定好出手的五行（战斗里照样能换）。
(function () {
  if (typeof cv === 'undefined' || typeof partyList !== 'function' || !window.R389 || !window.WX5) return;
  const F = () => (S.flags = S.flags || {});
  const AV = i => ({ x: 192 + i * 64, y: 42, r: 30 });   // 和 r389_panel.js 里头像的位置一致
  const hudOn = () => world.map && S.scene === drawMap && S.hud && !world.locked && !dialog && !choice && !sysPanel && !S.menu && !(typeof battle !== 'undefined' && battle) && !R389.isOpen() && !(window.R386 && R386.isOpen && R386.isOpen());
  const FONT0 = typeof FONT !== 'undefined' ? FONT : 'serif';

  // ---------- 1) 头像上的「装」签 ----------
  try { S.overlay.push({ draw() { try {
    if (!hudOn()) return; const pl = partyList(), now = performance.now(), fresh = !F().r536_opened;
    for (let i = 0; i < pl.length; i++) { const a = AV(i);
      if (fresh) { const k = .5 + .5 * Math.sin(now / 320); ctx.save(); ctx.strokeStyle = `rgba(255,214,120,${.35 + .45 * k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 3 + k * 2, 0, 7); ctx.stroke(); ctx.restore(); }
      const bx = a.x + a.r * .74, by = a.y - a.r * .62; ctx.save(); ctx.fillStyle = 'rgba(120,28,18,.95)'; ctx.strokeStyle = 'rgba(255,220,150,.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe9b8'; ctx.font = `700 12px ${FONT0}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('装', bx, by + .5); ctx.restore(); }
  } catch (e) {} } }); } catch (e) {}
  R389.open = (o => function () { try { F().r536_opened = 1; } catch (e) {} return o.apply(this, arguments); })(R389.open);
  // 头像点击是 r389 自己在 pointerdown 里直接调内部 open 的，这里另听一下，只为记「打开过」
  try { window.addEventListener('pointerdown', e => { try { if (!hudOn() || e.target !== cv) return; const p = toLogical(e), pl = partyList(); for (let i = 0; i < pl.length; i++) { const a = AV(i); if (Math.hypot(p.x - a.x, p.y - a.y) <= a.r) { F().r536_opened = 1; return; } } } catch (er) {} }, true); } catch (e) {}

  // ---------- 2) 第一次有东西可换：星旋提一句 ----------
  const spare = () => { try { const b = S.hero.bag || {}; for (const id in b) { const it = typeof ITEM_DB !== 'undefined' && ITEM_DB[id]; if (it && /weapon|armor|shoe|acc|wrist/.test(it.slot || it.kind || it.type || '')) return true; } } catch (e) {} return false; };
  setInterval(() => { try { const f = F(); if (f.r536_said || f.r536_opened || !window.SAY_LATER || !S.started) return; const xh = WX5.isXH(S.hero && S.hero.equip && S.hero.equip.weapon);
      if (!(xh || spare())) return; f.r536_said = 1;
      SAY_LATER(async () => { await say('星旋', '对了小子——左上角你们几个的头像，点一下就是全身的穿戴：武器、衣甲、护腕、靴子、饰品都在那儿换，新打的、新捡的也从那儿穿上。'); if (xh) await say('星旋', '星痕剑的星纹也在那儿挑。剑出什么五行，就克什么妖兽——出门前先定好，打起来再换也行。'); });
    } catch (e) {} }, 2500);

  // ---------- 3) 装备面板里换星纹 ----------
  const CH = () => { const o = WX5.XH(); return WX5.ORDER.filter(k => o.own[k]); };
  const chipR = (i, n) => ({ x: 484 - (n - i) * 31, y: 620, w: 28, h: 28 });
  const show = () => { try { const U = R389.UI; return R389.isOpen() && U.who === 'hero' && WX5.isXH(S.hero.equip.weapon) && CH().length >= 2; } catch (e) { return false; } };
  try { S.overlay.push({ draw() { try { if (!show()) return; const own = CH(), cur = WX5.XH().cur, WX = WX5.WX;
      ctx.save(); ctx.font = `600 13px ${FONT0}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#cdbf9c'; ctx.fillText('星纹', chipR(0, own.length).x - 5, 634);
      own.forEach((k, i) => { const r = chipR(i, own.length), on = k === cur; ctx.fillStyle = on ? 'rgba(90,60,20,.95)' : 'rgba(14,18,22,.85)'; ctx.strokeStyle = on ? '#ffd98a' : 'rgba(200,180,140,.55)'; ctx.lineWidth = on ? 2 : 1.2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(r.x, r.y, r.w, r.h, 6) : ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = WX[k].c || '#fff'; ctx.font = `700 15px ${FONT0}`; ctx.textAlign = 'center'; ctx.fillText(WX[k].n, r.x + r.w / 2, r.y + r.h / 2 + 1); });
      ctx.restore(); } catch (e) {} } }); } catch (e) {}
  // r389 打开时在 canvas 的捕获阶段吞掉点击、自己排队处理；这里挂在 window 捕获阶段，比它先一步看是不是点在星纹签上
  try { window.addEventListener('pointerdown', e => { try { if (!show() || e.target !== cv) return; const p = toLogical(e), own = CH();
      for (let i = 0; i < own.length; i++) { const r = chipR(i, own.length); if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { e.stopImmediatePropagation(); e.preventDefault(); WX5.XH().cur = own[i]; try { playSnd('ui_confirm', .6); } catch (er) {} return; } } } catch (er) {} }, true); } catch (e) {}
})();

// ================= 万妖塔一层：进门先看敌情（推荐等级、推荐装备）=================
// 作者 12-01 07:14：「夯不啷当进了万妖塔，也不说推荐等级，也不说推荐什么装备……第一只小怪我打了很久很久很久。」
// 作者 08:37 改口：难是对的，不要降难度；要告诉玩家什么等级去刷、配什么装备。一层小怪按 12～13 级刷（花魇约 830 血 / 70 攻），原样不动。
(function () {
  if (typeof MOB_DB === 'undefined' || typeof TMAPS === 'undefined') return;
  const F = () => (S.flags = S.flags || {});
  const tune = () => {};   // 作者 12-01 08:37：「难是对的」——一层难度不动，只告诉玩家几级去、配什么装备
  tune(); setTimeout(tune, 3000); setTimeout(tune, 10000);
  // 第一次从塔下荒原进一层：先弹敌情
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const prev = world && world.mapName, r = o.apply(this, arguments);
    try { tune(); if (/^wyt_f1/.test(name) && prev === 'wyt_base' && !F().r536_f1intel && window.SAY_LATER) { F().r536_f1intel = 1;
      SAY_LATER(async () => {
        await showPanel('万妖塔 · 第一层 · 彼岸花海', ['!推荐等级：12 级以上（不够也能进，打不动就回去练）', '本层怪物：花魇、梦傀、血蝶魂、花缚石狻猊（多属木）', '克制：金克木（星痕剑金纹）、火次克木（云霆）', '首领：绛蘅（木），在花海最深处', '这一层能找到：灵草、炼器材料、一两本秘籍、几件装备', '推荐装备：凝丹档（11 级）兵器、衣甲各一件以上，金性兵器最好；回春丹带足']);
        await say('星旋', '记着：这层的东西全是木性，你那星痕剑换成金纹再走。打不动就退，塔又不会跑。');
      }); } } catch (e) {}
    return r; })(tileSetMap);
})();

// ---------- 翻找小手：真点过三回以后才变回小号（SEARCH_HAND 在 r230_search.js）----------
(function () {
  if (typeof doInteract !== 'function') return;
  // Codex R530 会诊：反复点同一个空柜不该算三回 → 只数「不同的」翻找处；点下去时小手猛地一握
  doInteract = (o => function (h) { try { if (h && h.type === 'npc' && h.a && h.a.npc && (h.a.npc.r230 || h.a.npc.r316)) { const f = (S.flags = S.flags || {}), key = (world.mapName || '') + ':' + (h.a.npc.r230 || h.a.npc.name || ''); f.r536_hs = f.r536_hs || {};
      if (window.SEARCH_HAND_PRESS) SEARCH_HAND_PRESS(); if (!f.r536_hs[key]) { f.r536_hs[key] = 1; if (window.SEARCH_HAND_USED) SEARCH_HAND_USED(); } } } catch (e) {} return o.apply(this, arguments); })(doInteract);
})();

// ================= 获得物品框：写「用途」=================
// 作者 12-01：「获得之后，玩家根本不知道那是什么东西……捡到一大堆材料也不知道该怎么用」
// 获得物品框里装备那一行本来就写简介（点开看详情）；其余东西原来写一句来历，现在改成写一句「用途」——拿去哪、做什么。来历留在行囊里看。
(function () {
  if (typeof window.itemGet !== 'function' || typeof ITEM_DB === 'undefined') return;
  const FORGE = '云海大亭剑炉';
  const USE = id => { const it = ITEM_DB[id]; if (!it || it.slot) return '';
    if (/^m_wx_/.test(id)) return '用途：云海大亭剑炉打装备、点星纹';
    if (/^m_/.test(id)) return '用途：云海大亭剑炉打造装备的料';
    if (/^q_/.test(id)) return '用途：剑炉强化装备（+1～+5）';
    if (/^g_(jin|mu|shui|huo|tu)\d?$/.test(id)) return '用途：剑炉镶嵌进装备的灵窍';
    if (/^g_/.test(id)) return '用途：剑炉镶嵌进装备，加属性';
    if (/^h_/.test(id)) return '用途：炼丹用的灵草，先收着';
    if (/^(jp|bk)_|^juan\d|^yujian$/.test(id)) return '用途：行囊里点开，参悟招式';
    if (/^p_|^cook_|^x_|^moon_/.test(id)) return '用途：战斗中点「道具」服下';
    if (/^fb_/.test(id)) return '用途：剑炉打专属套装的稀有料';
    return ''; };
  const idOf = it => it && (it.id || (/^item:/.test(String(it.icon || '')) ? String(it.icon).slice(5) : ''));
  window.itemGet = (o => function (items, title) { try { for (const it of items || []) { const id = idOf(it), u = id && ITEM_DB[id] && (!it.name || String(it.name).indexOf(ITEM_DB[id].name) >= 0) && USE(id); if (u) it.desc = u; } } catch (e) {} return o.apply(this, arguments); })(window.itemGet);   // 名字对得上才写用途（有的框只借了别的东西的图标）
  window.ITEM_USE = USE;
})();
