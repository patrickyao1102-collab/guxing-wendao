// ================= R1004 · 剑谱出处（作者 12-23 第 10 条）=================
// 作者：「建议做一个剑谱出处说明，把各大秘籍的来源都写上。每一项前面画秘籍图标，后面写清楚来源。现在点击剑谱出处只提示了卷二的来源，没有说明卷四的来源。」
// 传功堂右下角「剑谱出处」点开就是这一页：左边「剑诀五卷」和五个人，右边一条一条列，拖着看。
// 卷二～卷五的来源不是手写死的：典籍阁的价钱、支线奖励、宝箱、塔里首领的首通奖励都从游戏数据里现取，改了掉落这里跟着变。
//   写死的只有四处规矩：小桃誊抄（r162 COPY）、首领头一回打倒必掉一卷（r298）、高等级首领另有机会再掉（r162）、历练嘉奖（r140 MS）。改那几处时这里跟着改。
// 回退：网址加 ?origin1004off
(function () {
  'use strict';
  if (/[?&]origin1004off/.test(location.search) || typeof TMAPS === 'undefined' || !window.SKT) return;
  const CN = ['', '一', '二', '三', '四', '五', '六', '七'], WHO = ['juan', 'hero', 'yunting', 'linxue', 'shenle', 'luochen'];
  const NAME = { juan: '剑诀五卷', hero: '叶孤星', yunting: '云霆', linxue: '林雪', shenle: '神乐', luochen: '洛尘' };
  const COL = { ink: '#fff0d4', soft: '#dec5a2', gold: '#ffdb96', dim: '#9a8a72', jade: '#9ae3bb', key: '#ffc078' };
  // 典籍阁以前不卖卷四、卷五，后来开了；旧说明还写着「典籍阁不售」，改对
  const fixDesc = () => { try { const t = { juan4: '记载剑诀精要的典籍。在「技能」页给任一已学的招参悟到第四重。21 级起典籍阁有兑，首领身上、宝箱里也有，还可以请小桃誊抄。', juan5: '记载剑诀精要的典籍。在「技能」页给任一已学的招参悟到第五重。31 级起典籍阁每章可兑两册，首领身上、宝箱里也有，还可以请小桃誊抄。' }; for (const k in t) if (ITEM_DB[k]) ITEM_DB[k].desc = t[k]; } catch (e) {} };
  setTimeout(fixDesc, 1500);

  // ---------- 五卷的来源 ----------
  const OLD = /^wyt_f[2-6]/;   // 二到六层的旧图，现在走不到
  const uniq = l => { const m = new Map(); for (const s of l) m.set(s, (m.get(s) || 0) + 1); return [...m].map(([s, n]) => s + (n > 1 ? '（' + n + ' 处）' : '')); };
  const title = m => String((TMAPS[m] || {}).title || m).replace(/^天剑宗 · /, '').replace(/^万妖塔 · 第(.)层 · .* · /, '万妖塔$1层 · ').replace(/^彼岸花海/, '万妖塔一层 · 彼岸花海');
  const chests = id => { const o = []; for (const m in TMAPS) if (!OLD.test(m)) for (const c of TMAPS[m].chests || []) if ((c.items || []).some(i => i[0] === id)) o.push(title(m)); return uniq(o); };
  const quests = id => (window.SQ_DEFS || []).filter(q => { const r = q.reward || {}; return [...(r.items || []), ...(r.bonus || [])].some(i => i[0] === id); }).map(q => '「' + String(q.name).replace(/【.*?】/, '') + '」');
  const PRIZE = { 2: '二层玄锋', 3: '三层霁月', 4: '四层焚羽' };
  const prize = id => { const o = []; for (const n of [2, 3, 4]) { let p = null; try { p = n === 2 ? TOWER.MAZE.TXT[2].prize : R469.CFG[n].prize; } catch (e) {} if ((p || []).some(i => i[0] === id)) o.push('万妖塔' + PRIZE[n]); } return o; };
  const SHOP = { juan2: 0, juan3: 11, juan4: 21, juan5: 31 };   // 和 r60_market.js 的 R779Books、r854/skills.js 一致
  const COPY = { juan2: [1, 150, { m_fang: 2 }], juan3: [2, 420, { m_tooth: 2, m_fang: 2 }], juan4: [3, 1100, { m_horn: 1, m_tooth: 3 }], juan5: [4, 2200, { m_horn: 2, m_tooth: 4 }] };
  const HEAD = { juan2: 3, juan3: 6, juan4: 10, juan5: 10 };
  const KILL = { juan3: '10 级和以前，每个首领头一回打倒都掉一本', juan4: '11 级起，每个首领头一回打倒都掉一本；17 级起，打倒首领另有一半机会再掉一本', juan5: '21 级起，头一回打倒首领，三个里有一个掉的是卷五；23 级起，打倒首领另有三成机会再掉一本' };
  const nm = id => (ITEM_DB[id] || {}).name || id;
  function juan(id) { const it = ITEM_DB[id], n = +id.slice(4), L = [], c = COPY[id];
    const buy = (SHOP[id] ? SHOP[id] + ' 级起，' : '') + '天剑集市 · 典籍阁，' + it.price + ' 灵石' + (it.xs ? ' + ' + it.xs + ' 悬赏点' : '') + (id === 'juan2' ? '（头一本 120 灵石）' : id === 'juan5' ? '，每章最多两本' : '');
    L.push(['买', buy]);
    L.push(['抄', '和小桃熟络到 ' + c[0] + ' 级，请她誊抄：' + Object.entries(c[2]).map(([m, k]) => nm(m) + '×' + k).join('、') + '，纸墨钱 ' + c[1] + ' 灵石']);
    const kill = [KILL[id], ...prize(id).map(s => s + '头一回打赢送一本')].filter(Boolean); if (kill.length) L.push(['首领', kill.join('；')]);
    const q = quests(id); L.push(['支线', [q.length ? q.join('、') : '', '做完 ' + HEAD[id] + ' 条支线，宗门嘉奖一本'].filter(Boolean).join('；')]);
    const b = chests(id); if (b.length || n >= 4) L.push(['宝箱', [b.join('、'), n >= 4 ? (n === 4 ? 17 : 23) + ' 级起，野外没开过的宝箱偶尔多出一本' : ''].filter(Boolean).join('；')]);
    return { icon: (x, y, r) => { try { itemIcon(id, x, y, r); } catch (e) {} }, name: nm(id), sub: '每招升到第' + CN[n] + '重用' + (n === 5 ? '；第六重要两本、第七重要三本' : ''), right: '持有 ' + itemCount(id), ok: itemCount(id) > 0, lines: L }; }

  // ---------- 每个人的招式从哪学 ----------
  const REQ = { xingluo: ['天璇', 2], xingyun: ['星罗', 3], jueying: ['追魂', 3], duopo: ['绝影', 4] };
  const SP = { 'hero.doubleStar': '黑风寨打完、回林府结算时领悟；或者通关万妖塔一层', 'hero.tunshi': '15 级，剧情里由白衣人传授', 'hero.sun': '81 级，集齐《九曜剑典》并领悟终式',
    'yunting.qianggong': '云霆入队时就会', 'yunting.ult': '云霆入队后，去天剑集市典籍阁领《九天神雷》秘传，不花灵石；没去领的，下山出发时自动领悟', 'yunting.yunlei': '穿齐云雷一套四件就能用；第九章以后不穿也会' };
  function skill(w, node) { const id = node.id, lv = ((R854.skills[w] || {})[id] || {}).lv || [1], I = SKT.info(w, node), x = (SK4.X[w] || {})[id] || {}, bk = SK4.bookId(w, id), L = [];
    let s = (window.R1004_LEARN || {})[w + '.' + id] || SP[w + '.' + id];
    if (!s && x.kind === 'mi' && ITEM_DB[bk]) s = '天剑集市 · 典籍阁买' + ITEM_DB[bk].name + '，' + ITEM_DB[bk].price + ' 灵石' + (ITEM_DB[bk].xs ? ' + ' + ITEM_DB[bk].xs + ' 悬赏点' : '') + '；' + lv[0] + ' 级在技能页参悟';
    if (!s && w === 'hero' && REQ[id]) s = lv[0] + ' 级，先把「' + REQ[id][0] + '」参悟到' + CN[REQ[id][1]] + '重，自动领悟';
    if (!s) s = lv[0] <= 1 || (w !== 'hero' && lv[0] <= 6) ? NAME[w] + '入队时就会' : lv[0] + ' 级自动领悟，不用书';
    L.push(['学', s]);
    L.push(['升重', lv.length > 1 ? lv.slice(1).map((v, i) => CN[i + 2] + '重 ' + v + ' 级').join(' · ') + '，每重一本对应的剑诀' + (lv.length > 5 ? '（六重两本、七重三本卷五）' : '') : '这一招只有一重，不用升']);
    return { icon: (cx, y, r) => skIcon(node, cx, y, r), name: I.name || node.short, sub: x.kind === 'aux' ? '辅助' : x.kind === 'mi' ? '秘传' : '', right: I.learned ? '已会 · ' + CN[I.tier || 1] + '重' : '还不会', ok: !!I.learned, lines: L }; }
  function skIcon(n, x, y, r) { const k = n.icon || n.id;
    try { if (window.UI_ICONS && UI_ICONS.has(UI_ICONS.key ? UI_ICONS.key(k) : k)) { UI_ICONS.draw(UI_ICONS.key ? UI_ICONS.key(k) : k, x, y, r, false); return; } } catch (e) {}
    try { if (window.SKILL_ICON) SKILL_ICON(k, x, y, r, {}); } catch (e) {} }
  function rows(w) { if (w === 'juan') return ['juan2', 'juan3', 'juan4', 'juan5'].map(juan);
    const T = SKILL_TREE[w]; if (!T) return []; const seen = new Set(), o = [];
    for (const n of [...T.cols.flatMap(c => c[1]), T.ult]) if (n && !seen.has(n.id)) { seen.add(n.id); try { o.push(skill(w, n)); } catch (e) { console.warn('R1004 origin', w, n.id, e); } }
    return o; }

  // ---------- 页面 ----------
  const F = { x: 70, y: 40, w: 1140, h: 642 }, V = { x: 286, y: 104, w: 900, h: 540 }, CLOSE = { x: 1088, y: 54, w: 100, h: 44 }, tab = i => ({ x: 92, y: 104 + i * 90, w: 178, h: 78 });
  const UI = { open: false, who: 'juan', list: [], sc: 0, max: 0, tap: null, d: null };
  const inR = (t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h, joined = w => w === 'juan' || w === 'hero' || (S.party || []).includes(w);
  const LX = 170, LW = V.w - LX - 40, LH = 25, Z = 18;
  const KAI = () => (window.R882 && R882.KAI) || ('"GuxingWKB","R201WK",' + FONT);
  function lay() { UI.list = rows(UI.who); ctx.save(); ctx.font = '600 ' + Z + 'px ' + KAI(); let y = 0;
    for (const r of UI.list) { r.y = y; r.wl = r.lines.map(([k, t]) => [k, wrapText(t, LW)]); r.h = 62 + r.wl.reduce((a, l) => a + l[1].length * LH + 5, 0) + 10; y += r.h + 8; }
    ctx.restore(); UI.max = Math.max(0, y - 8 - V.h); UI.sc = Math.min(UI.sc, UI.max); }
  function draw() { if (!UI.open) return; const X = R1219CG.gfx; if (!X.ready()) return; S.hud = false; world.locked = true;
    ctx.save(); ctx.fillStyle = 'rgba(6,3,1,.62)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    X.draw('frame', F.x, F.y, F.w, F.h); X.draw('title', 510, F.y - 22, 260, 60); X.text('剑谱出处', 640, F.y + 8, 32, COL.gold, { al: 'center', brush: true, w: '400' }); X.btn(CLOSE, '返回', 'small');
    WHO.forEach((w, i) => { const r = tab(i), on = w === UI.who, my = r.y + r.h / 2; X.draw(on ? 'tabOn' : 'tab', r.x, r.y, r.w, r.h);
      if (w === 'juan') { try { itemIcon('juan4', r.x + 40, my, 22); } catch (e) {} } else X.portrait(w, r.x + 42, my, on);
      X.text(NAME[w], r.x + 74, my - (joined(w) ? 0 : 10), w === 'juan' ? 21 : 22, on ? COL.gold : COL.ink); if (!joined(w)) X.text('还没入队', r.x + 75, my + 15, 14, COL.dim); });
    ctx.save(); ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip();
    for (const r of UI.list) { const y = V.y + r.y - UI.sc; if (y > V.y + V.h || y + r.h < V.y) continue; X.draw('row', V.x, y, V.w - 14, r.h);
      r.icon(V.x + 52, y + 50, 32); X.text(r.name, V.x + 100, y + 32, 24, COL.gold); ctx.save(); ctx.font = '600 24px ' + KAI(); const nw = ctx.measureText(r.name).width; ctx.restore(); if (r.sub) X.text(r.sub, V.x + 114 + nw, y + 33, 16, COL.soft);
      X.text(r.right, V.x + V.w - 40, y + 32, 17, r.ok ? COL.jade : COL.dim, { al: 'right' });
      let ly = y + 68; for (const [k, ls] of r.wl) { X.text(k, V.x + 156, ly, Z, COL.key, { al: 'right' }); ls.forEach((l, j) => X.text(l, V.x + LX, ly + j * LH, Z, COL.ink)); ly += ls.length * LH + 5; } }
    ctx.restore();
    if (UI.max > 0) { const bh = Math.max(50, V.h * V.h / (V.h + UI.max)), by = V.y + (V.h - bh) * UI.sc / UI.max; ctx.save(); ctx.fillStyle = 'rgba(255,219,150,.14)'; ctx.fillRect(V.x + V.w - 8, V.y, 5, V.h); ctx.fillStyle = 'rgba(255,219,150,.7)'; ctx.fillRect(V.x + V.w - 8, by, 5, bh); ctx.restore(); }
    X.text(UI.max > 0 ? '上下拖着看 · 悬赏点从支线、讨伐榜得' : '悬赏点从支线、讨伐榜得', V.x + V.w / 2, 662, 15, COL.soft, { al: 'center' }); }
  const layer = { draw() { try { draw(); } catch (e) { console.warn('R1004 origin', e); } } };
  async function open(who) { if (UI.open || !window.R1219CG || !R1219CG.gfx) return false; UI.who = WHO.includes(who) ? who : 'juan'; UI.sc = 0; UI.tap = UI.d = null; fixDesc(); lay(); UI.open = true; S.overlay.push(layer); try { playSnd('ui_open'); } catch (e) {}
    try { for (;;) { await nextFrame(); const t = UI.tap; UI.tap = null; if (!t) continue; if (inR(t, CLOSE)) break; const i = WHO.findIndex((w, i) => inR(t, tab(i))); if (i >= 0 && WHO[i] !== UI.who) { UI.who = WHO[i]; UI.sc = 0; lay(); try { playSnd('ui_click'); } catch (e) {} } } }
    finally { UI.open = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); try { input.tapped = null; playSnd('ui_click'); } catch (e) {} } return true; }
  const eat = e => { e.stopImmediatePropagation(); e.preventDefault(); try { input.tapped = null; } catch (e2) {} };
  cv.addEventListener('pointerdown', e => { if (!UI.open) return; eat(e); UI.d = { p: toLogical(e), sc: UI.sc, mv: 0 }; }, true);
  window.addEventListener('pointermove', e => { if (!UI.open || !UI.d) return; const dy = toLogical(e).y - UI.d.p.y; UI.d.mv = Math.max(UI.d.mv, Math.abs(dy)); if (UI.d.mv > 6) UI.sc = Math.max(0, Math.min(UI.max, UI.d.sc - dy)); }, true);
  window.addEventListener('pointerup', () => { if (UI.open && UI.d && UI.d.mv <= 6) UI.tap = UI.d.p; UI.d = null; }, true);
  cv.addEventListener('wheel', e => { if (!UI.open) return; eat(e); UI.sc = Math.max(0, Math.min(UI.max, UI.sc + e.deltaY)); }, { capture: true, passive: false });
  window.R1004_ORIGIN = { open, rows, UI, lay };
})();
