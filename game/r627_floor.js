// ================= R627 起 · 万妖塔三~六层（Codex 新格式整层重做）通用接入：五段大地图 + 物件排序 + 40 像素遮罩 + 条件物件 / 动态碰撞 + 事件（机关、拾取、遗物、宝箱、NPC、明雷、首领、段间传送）。只进测试版 =================
// 数据：window.R627_F3（r627f_meta.js，conv.py 从 Codex交付/R627_万妖塔三层沉渊龙宫重做 转出）。四、五、六层以后同一套接（R628_F4 / R629_F5 / R630_F6）。
// 进塔走到第三层（goMap('wyt_f3')）就进新三层第一段；旧 r469 三层留着，测试面板关掉 gx_r627_off 可切回。
// R712（12-11 · 万妖塔一至六层审计「第一档 · 接线硬伤」）：
//   ① 记号按「哪一包地图」分开记：f2x 城墙之上 / 城楼内殿、f2j 蛟窟两张、f2k 第七夜 / 旧院内室、f3～f6 各层。玄锋、寒蛟、霁月、殷无赦原来共用一个 bossWon，
//      先打寒蛟就能跳过玄锋。老存档进来自动搬家（bossWon 按「二层已镇 / 寒蛟结局 / 三层、六层自己的通关记号」各归各位）。
//      各包的 meta 数据没动——转换工具 conv.py 和 Codex 原始交付已不在本机，拆分做在读数据这一层，以后重新转出来也不会丢。
//   ② 条件式补上「或」和大小比较（原来只认「且 / 等于」，「sealed || bossWon」「A_step < 3」「B_step >= 2」一律算假，对应的物件要么永远不显示、要么永远不消失）。
//      条件变了以后当场增减本图的点位（原来只在进图那一下算一次：打完霁月得出去再进来，上楼的点才出现）。
//   ③ 宝箱：给真东西（老三苑图 R469.CHEST 配好的那批分过来；灵石也改加到钱袋 S.hero.gold，原来加到了一个没人用的地方）、开过记账；四、五层每个迷宫段加两只箱子。
//   ④ 首领：见面对白接回来（头一回全放，打输再来只放首领最后一句）、通关奖励照老图只发一次；五、六层打赢记「已镇」+ 闯塔录；打输退回本段入口（原来留在原地，立刻又开打）。
//   ⑤ 每层第一段入口可以直接回塔下荒原；六层御座后的出口改成一句旁白 + 回荒原（原来通往不存在的第七层，黑屏卡死）。
//   ⑥ 空点位不再弹「拾得 一物 / 内部名字」；有台词稿的接上（蛟窟初入 / 初见河 / 河底影、旧院内室五处）；蛟窟「查看第四链」换成正式旁白。
(function () {
  const FL = [[2, 'R622_F2X'], [2, 'R622_F2J'], [2, 'R622_F2K'], [3, 'R627_F3'], [4, 'R628_F4'], [5, 'R629_F5'], [6, 'R630_F6']].filter(([n, v]) => window[v]); if (!FL.length || typeof TMAPS !== 'object') return;
  const OFF = () => { try { return localStorage.getItem('gx_r627_off') === '1'; } catch (e) { return false; } };
  const ZM = .6;   // 作者 12-08 22:08：地图太大、人物显小、摆件（鹿）显大 → 新图统一缩到 0.6（原来跟云海大亭一样 0.75），人物大小不变
  const V = '?v=3', CS = 40, P = (x, y) => [x / 64 - .5, y / 64 - .8], CN = '一二三四五六七八九';
  const FNAME = { 2: '北关雪城', 3: '沉渊龙宫', 4: '焚羽丹房', 5: '山神古城', 6: '阴兵宫城' };
  const F0 = () => (S.flags = S.flags || {});
  const SEG = {}, MN = (n, k) => 'wyt' + n + '_' + k, cur = () => SEG[world && world.mapName];
  // ---------- 记号：每包地图一个本子 ----------
  const NSK = { R622_F2X: 'f2x', R622_F2J: 'f2j', R622_F2K: 'f2k', R627_F3: 'f3', R628_F4: 'f4', R629_F5: 'f5', R630_F6: 'f6' };
  const OWN = {}, own = (ns, k) => { if (k) (OWN[k] = OWN[k] || new Set()).add(ns); };   // 记号名 → 哪几包在用（老存档搬家时查）
  const toks = w => !w || w === 'always' ? [] : String(w).split(/\|\||&&|&/).map(t => t.trim().replace(/^!/, '').replace(/\s*(==|!=|<=|>=|=|<|>).*$/, '').trim()).filter(Boolean);
  const CODEF = { f2j: ['read.NW', 'read.NE', 'read.SW', 'heard3', 'pin', 'sealed', 'bossWon', 'jiaoOutcome', 'riverCrossed', 'shadowPassed'], f2k: ['nightIn', 'nightDone', 'memorySeen'] };   // 代码里直接写的记号
  for (const ns in CODEF) for (const k of CODEF[ns]) own(ns, k);
  function migrate(f) {   // 老存档：原来所有图记在同一个本子里 → 各归各包
    const old = {}; for (const k of Object.keys(f)) { old[k] = f[k]; delete f[k]; }
    const put = (ns, k, v) => { (f[ns] = f[ns] || {})[k] = v; };
    for (const k in old) { if (k === '_v' || k === 'bossWon') continue; const o = OWN[k]; if (o) for (const ns of o) put(ns, k, old[k]); else put('_misc', k, old[k]); }
    if (old.bossWon) {   // 四个首领共用过的那一个：按旁证分——玄锋看「二层已镇」，寒蛟看有没有记过结局，霁月、殷无赦看各自的通关记号
      if (F0().tw_clear_2) put('f2x', 'bossWon', true); if (old.jiaoOutcome) put('f2j', 'bossWon', true);
      if (old.floor3Clear || old.done_s5_longnv_0) put('f3', 'bossWon', true); if (old.floor6Clear || old.done_emperor) put('f6', 'bossWon', true); }
    f._v = 2; }
  const ROOT = () => { const f = (F0().r627 = F0().r627 || {}); if (f._v !== 2) migrate(f); return f; };
  const FS = ns => { const f = ROOT(); ns = ns || (cur() || {}).ns || '_misc'; return f[ns] || (f[ns] = {}); };
  const INIT = {};
  const AL = { f2x: { 'clear.1': '4.clear.1' } };   // 数据里同一件事写了两个名字的（城墙那组怪：物件认 clear.1，开打记的是 4.clear.1）
  const DER = { f5: { lit: () => !!gv('r629LampLit', 'f5'), unlit: () => !gv('r629LampLit', 'f5') } };   // 拓碑房的龟灯：物件写的是 lit / unlit，故事记的是 r629LampLit
  function gv(k, ns) { const d = DER[ns] && DER[ns][k]; if (d) return d(); const a = AL[ns] && AL[ns][k]; if (a) k = a; const f = FS(ns); return k in f ? f[k] : (INIT[ns] || {})[k]; }
  const lit = v => { v = v.trim().replace(/^['"]|['"]$/g, ''); return v === 'true' ? true : v === 'false' ? false : v === 'null' ? null : (v !== '' && !isNaN(+v) ? +v : v); };
  const term = (t, ns) => { t = t.trim(); if (!t) return true; const m = /^(.+?)\s*(==|!=|<=|>=|<|>|=)\s*(.+)$/.exec(t);
    if (m) { const a = gv(m[1].trim(), ns), b = lit(m[3]), op = m[2];
      if (op === '<' || op === '>' || op === '<=' || op === '>=') { const x = +(a == null ? 0 : a), y = +b; return op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y; }
      const eq = typeof b === 'boolean' ? !!a === b : b === null ? a == null : a === b || (typeof b === 'number' && (a == null ? 0 : a) === b); return op === '!=' ? !eq : eq; }
    return t[0] === '!' ? !gv(t.slice(1).trim(), ns) : !!gv(t, ns); };
  const when = (w, ns) => { if (!w || w === 'always') return true; ns = ns || (cur() || {}).ns; if (!ns) return false; return String(w).split('||').some(p => p.split(/&&|&/).every(t => term(t, ns))); };
  const setF = (o, ns) => { const f = FS(ns); if (Array.isArray(o)) o.forEach(k => f[k] = true); else if (typeof o === 'string') f[o] = true; else for (const k in o || {}) f[k] = o[k]; applyDyn(); };
  const isSet = (o, ns) => { const ks = Object.keys(o || {}); return ks.length > 0 && ks.every(k => gv(k, ns) === o[k]); };
  // 图：IMG 上挂懒加载的取值器
  const IMR = {}; const lazy = (key, src) => { try { if (Object.getOwnPropertyDescriptor(IMG, key)) return; Object.defineProperty(IMG, key, { configurable: true, get() { let im = IMR[key];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2000 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR['_n' + key] = n; }
    if (!im) { im = IMR[key] = new Image(); im._t = performance.now(); im._n = IMR['_n' + key] || 0; im.src = src + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : undefined; } }); } catch (e) {} };
  R846Memory.onLeave(name => {
    const keep = 'r627_' + name.replace(/^wyt(\d)_/, '$1') + '_';
    for (const key in IMR) if ((key.startsWith('r627_') && !key.startsWith(keep)) || (key.startsWith('r627npc_') && !name.startsWith('wyt'))) {
      R846Memory.drop(IMR[key]); delete IMR[key]; delete IMR['_n' + key];
    }
  });
  const SDLG = {};
  // ---------- 宝箱里的东西：老三苑图（r469_floors.js 的 CHEST）配好的那批，按「苑 + 第几只」点名分到新图 ----------
  // 三层 9 只 → 新图 5 只；四层 10 只、五层 10 只 → 各 6 只新加的（每个迷宫段两只，深处那只给得好）；六层 12 只里挑 6 只的东西放进现有的两只（余下的等六层前三段有箱子位再分）。
  const oldLoot = (n, refs) => { const C = (window.R469 && R469.CHEST && R469.CHEST[n]) || {}, m = new Map(); for (const [z, i] of refs) for (const [id, c] of (((C[z] || [])[i] || [])[2] || [])) m.set(id, (m.get(id) || 0) + c); return [...m]; };
  const LOOT = { f3: { s1_shell_5: [['a', 0], ['a', 1]], s2_cargo_4: [['a', 2], ['b', 0]], s3_wheel_4: [['b', 1], ['b', 2]], s4_votive_3: [['c', 1], ['c', 2]], s5_moon_3: [['c', 0]] },
    f6: { s4_chest: [['a', 0], ['b', 1], ['b', 3]], s5_chest: [['c', 0], ['c', 2], ['c', 3]] } };
  // 四、五层新加的箱子：[脚底 x, 脚底 y, 老箱子]。位置用碰撞格算过：走得到、离主路（入口 → 机关 → 出口的最短路）至少 800 像素、离机关 / 明雷 / 出入口 340 像素以上、四周两格空地、前面没有物件挡。
  const NEWCHEST = {
    wyt4_1: [[300, 1790, [['a', 0]]], [4700, 2830, [['a', 1], ['a', 2]]]], wyt4_2: [[1030, 310, [['b', 0], ['b', 2]]], [2700, 3150, [['b', 1]]]], wyt4_3: [[820, 300, [['c', 1], ['c', 2]]], [4690, 3110, [['c', 0], ['c', 3]]]],
    wyt5_1: [[4700, 2350, [['a', 0]]], [300, 310, [['a', 1], ['a', 2]]]], wyt5_2: [[1060, 430, [['b', 0], ['b', 2]]], [4700, 1150, [['b', 1]]]], wyt5_3: [[300, 310, [['c', 1], ['c', 2]]], [4700, 750, [['c', 0], ['c', 3]]]],
    // 12-22：六层老箱子原来只发出 6 份（s4_chest、s5_chest），剩下 6 份放进前三段；wyt6_2 第一只是老中苑第一只（天元丹丹方由 r957/alchemy.js 补）
    wyt6_1: [[500, 1900, [['a', 1]]], [4700, 700, [['a', 2], ['a', 3]]]], wyt6_2: [[4700, 1900, [['b', 0]]], [300, 900, [['b', 2]]]], wyt6_3: [[4700, 1100, [['c', 1]]]] };
  const newChests = (name, n) => (NEWCHEST[name] || []).map(([x, y, refs]) => ({ c: x / 64 - .5, r: y / 64 - 1, items: oldLoot(n, refs) })).filter(ch => ch.items.length);
  const gem = n => { try { const id = window.GEARFUSE && GEARFUSE.towerGem && GEARFUSE.towerGem(n, 'chest'); return id && ITEM_DB[id] ? id : null; } catch (e) { return null; } };   // 塔里开箱子有机会带一颗灵晶（r467 的规矩，老图认 wyt_fN，新图在这里补）
  async function openLoot(items, n) { items = items.slice(); const g = gem(n); if (g) items.push([g, 1]);
    try { playSnd('ui_confirm'); } catch (e) {} const lines = [];
    for (const [id, c] of items) { if (id === 'gold') { S.hero.gold += c; lines.push('灵石 ×' + c); } else if (typeof ITEM_DB !== 'undefined' && ITEM_DB[id]) { addItem(id, c); lines.push(ITEM_DB[id].name + ' ×' + c); } }
    S.flash = .3; S.flashColor = '#ffe9a0'; if (lines.length) await showPanel('打开宝箱', lines.map(l => '!' + l)); }
  if (typeof doInteract === 'function') doInteract = (orig => function (h) { try { const s = cur(); if (s && h && h.type === 'chest' && h.ch && !h.ch.opened) { const g = gem(s.n); if (g) h.ch.items = [...(h.ch.items || []), [g, 1]]; } } catch (e) {} return orig.apply(this, arguments); })(doInteract);
  // ---------- 点位 ----------
  // 没有文字的点（Codex 给配音 / 镜头预留的）：有台词稿的接台词，其余不做成可点的（原来一点就弹「拾得 一物」或者把内部名字露出来）
  const KNOWN = { pearl: '镇水明珠' };
  const PICKLINE = { wyt2_9: { 窗柱: ['C05'], 针篮: ['C06'], 壶: ['C07'], 门闩: ['C08'] } };   // 旧院内室（Codex 稿 C05～C08；木剑那一处和「M」同一句，留 M）
  const HAND = { wyt2_7: /^(NW|NE|SW|SE|pin|查看第四链)$/, wyt2_8: /^点名$/, wyt2_4: /^望街$/ };   // 代码里单独处理的点
  const dead = (name, e) => (e.k === 'pick' || e.k === 'text') && !e.text && !KNOWN[e.tgt] && !(PICKLINE[name] && PICKLINE[name][e.id]) && !(HAND[name] && HAND[name].test(e.id));
  for (const [n, vn] of FL) { const D = window[vn], ns = NSK[vn] || ('f' + n);
    for (const g of D.segs) { const name = MN(n, g.k), dir = D.dir + g.k + '/'; SEG[name] = { n, g, D, ns }; INIT[ns] = Object.assign(INIT[ns] || {}, g.init || {}); if (g.dlg) SDLG[n] = Object.assign(SDLG[n] || {}, g.dlg);
      for (const k in g.init || {}) own(ns, k);
      for (const e of g.ev) { toks(e.when).forEach(k => own(ns, k)); toks(e.req).forEach(k => own(ns, k)); for (const k in e.set || {}) own(ns, k); for (const k in e.commit || {}) own(ns, k); own(ns, e.after_flag); for (const c of e.choices || []) for (const k in c.commit || {}) own(ns, k); if (e.k === 'npc') own(ns, 'seen_' + e.id); }
      for (const d of g.dyn || []) toks(d.when).forEach(k => own(ns, k)); for (const o of g.ov) toks(o[6]).forEach(k => own(ns, k));
      lazy('r627_' + n + g.k + '_base', dir + 'base.webp');
      const objs = [];
      for (const [x, y, w, h, sy, f, wh, id] of g.ov) { const key = 'r627_' + n + g.k + '_' + f; lazy(key, dir + f + '.webp');
        objs.push({ id: 'r627_ov', uid: key + '_' + id, img: key, x, y, w, h, sy: sy < 0 ? y : sy, flat: sy < 0, flip: false, noBlock: true, noPre: true, r627w: wh, r627ns: ns }); }
      const npcs = [], spot = (nm, x, y, talk, h = 110, cond) => { const [c, r] = P(x, y + 20); npcs.push({ key: 'none', c, r, name: nm, hidden: true, h, wander: false, r469: 1, r627: 1, talk, cond }); };
      for (const e of g.ev) if ((e.k === 'npc' || e.k === 'npcimg') && e.img) { const [c, r] = P(e.x, e.y + 20), nm = e.tgt, cn = ({ tinglan: '汀兰', luyan: '陆砚', lu: '陆衡', luheng: '陆衡', shen: '沈露白', shu: '捧露鼠', shenheng: '沈蘅' })[nm] || (/^[\x00-\x7f]*$/.test(nm || '') ? '' : nm); /* 头顶显示中文名；没有对照的英文代号不露出来 */ lazy('r627npc_' + nm, D.dir + 'npc/' + nm + '.webp');
          npcs.push({ key: 'r627npc:' + nm, c, r, name: cn, hidden: false, h: 120, wander: false, r469: 1, r627: 1, talk: () => e.k === 'npcimg' ? near(name, e) : fire(name, e), cond: () => when(e.when, ns) }); }
      for (const e of g.ev) if (e.k !== 'fight' && e.k !== 'boss' && e.k !== 'npcimg' && !(e.k === 'npc' && e.img) && !dead(name, e)) spot(e.k === 'go' ? (e.label || '前往') : e.k === 'story' ? (e.id || '查看') : e.k === 'rope' ? '绳索' : e.k === 'npc' ? (e.tgt || '人') : e.k === 'chest' ? '宝箱' : '机关', e.x, e.y, () => fire(name, e), 110, () => when(e.when, ns));
      const rs = { x: g.rs[0], y: g.rs[1] };
      TMAPS[name] = { title: '万妖塔 · 第' + CN[n - 1] + '层 · ' + (FNAME[n] ? FNAME[n] + ' · ' : '') + g.name, name, indoor: false, leaves: false, chests: newChests(name, n), npcs, start: P(rs.x, rs.y),
        baked: { ground: 'r627_' + n + g.k + '_base', w: g.w, h: g.h, cs: CS, cols: g.mcols, rows: Math.round(g.mask.length / g.mcols), blocked: g.mask, objs }, exits: [] };
      if (typeof MAP_ZOOM === 'object') MAP_ZOOM[name] = ZM; } }
  // 地图 NPC 静态立姿（第七夜虎卫值夜图，192 方、脚底 (96,162)）
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) { if (!a || typeof a.key !== 'string' || !a.key.startsWith('r627npc:')) return orig.apply(this, arguments);
    const im = IMG['r627npc_' + a.key.slice(8)]; if (!im) return; const sc = .95, br = Math.sin(performance.now() / 700 + a.x) * .8;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 26, 8, 0, 0, 7); ctx.fill(); ctx.drawImage(im, a.x - 96 * sc, a.y - 162 * sc + br, 192 * sc, 192 * sc);
    if (a._say && performance.now() - a._say.t < 900) { ctx.font = 'bold 26px serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6d0'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; const yy = a.y - 230 - (performance.now() - a._say.t) / 30; ctx.strokeText(a._say.s, a.x, yy); ctx.fillText(a._say.s, a.x, yy); }
    ctx.restore(); })(drawActorT);
  // 条件物件
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o) { if (o && o.r627w && !when(o.r627w, o.r627ns)) return; return orig.apply(this, arguments); })(drawBaked);
  // 条件变了：本图的点位当场增减（引擎只在进图那一下按条件摆一次）
  function syncSpots() { try { const s = cur(), def = s && TMAPS[world.mapName]; if (!def || !world.actors) return;
    for (const n of def.npcs || []) { if (!n.r627 || !n.cond) continue; const want = !!n.cond(), i = world.actors.findIndex(a => a.npc === n);
      if (want && i < 0) { const a = addActor(n.key, (n.c + .5) * 64, (n.r + .8) * 64, n.name, n.color || '#c9a86a'); a.npc = n; a.h = n.h || 108; a.dir = n.dir || 1; a.face = n.face; if (n.hidden) a.hidden = true; }
      else if (!want && i >= 0 && !world.actors[i].talking) world.actors.splice(i, 1); } } catch (e) {} }
  // 动态碰撞：when 成立 = 挡着
  function applyDyn() { try { const s = cur(); if (!s || !world.map || !world.map.T) return; const T = world.map.T;
    for (const d of s.g.dyn || []) { const v = when(d.when, s.ns) ? 1 : 0; for (const [x, y, w, h] of d.rects) for (let r = Math.floor(y / CS); r < Math.ceil((y + h) / CS); r++) for (let c = Math.floor(x / CS); c < Math.ceil((x + w) / CS); c++) if (T.block[r]) T.block[r][c] = v; } } catch (e) {} syncSpots(); }
  tileSetMap = (orig => function (m) { const r = orig.apply(this, arguments); if (SEG[m]) setTimeout(applyDyn, 0); return r; })(tileSetMap);
  setInterval(() => { try { if (cur() && !world.locked && !(typeof dialog !== 'undefined' && dialog) && !(typeof battle !== 'undefined' && battle)) syncSpots(); } catch (e) {} }, 500);
  // 进塔第三层 → 新三层第一段
  goMap = (orig => async function (name, c, r, face) { const m = /^wyt_f([3-6])a?$/.exec(name || ''); if (m && !OFF()) { const n = +m[1], nm = MN(n, '1'); if (TMAPS[nm]) { const s = SEG[nm].g; return orig.call(this, nm, ...P(s.rs[0], s.rs[1]), 'up'); } } return orig.apply(this, arguments); })(goMap);
  const hasFloor = n => !!(TMAPS[MN(n, '1')] || TMAPS['wyt_f' + n] || TMAPS['wyt_f' + n + 'a']);
  const toWaste = () => (window.R472 && R472.goWasteland ? R472.goWasteland() : goMap('wyt_base'));
  // ---------- 事件 ----------
  // R649：r622f / r628f / r629f 三层没有 dialog.json（台词都在下面的 SDLG 里），不去请求，免得每次开游戏三个 404
  let DLG = {}; for (const [n, vn] of FL) if (!/^r62[289]f\/$/.test(window[vn].dir)) fetch(window[vn].dir + 'dialog.json' + V + '&tu1225=2').then(r => r.json()).then(j => { DLG[n] = Object.assign(DLG[n] || {}, j); }).catch(() => {});
  const N = t => say('', t);
  async function line(n, id) { const d = (DLG[n] || {})[id] || (SDLG[n] || {})[id]; if (!d) return; const r = (d.role || '')[0], who = d.speaker || ({ 叶: '叶孤星', 陆: '陆不归', 云: '云霆', 林: '林雪' }[r]) || (d.role || '').split('，')[0] || ''; await say(who === '系统' ? '' : who, d.text); }
  // ---------- 首领：见面对白、通关奖励（照老三苑图 r469 的）、入档 ----------
  const meetOf = n => { try { return n === 2 ? TOWER.MAZE.TXT[2].meet : R469.CFG[n].meet; } catch (e) { return null; } };
  const prizeOf = n => { if (n===5 || n===6) return [['q_sui',1]]; try { return n === 2 ? TOWER.MAZE.TXT[2].prize : R469.CFG[n].prize; } catch (e) { return null; } };
  async function bossMeet(s) { const M = meetOf(s.n); if (!M || !M.length) return; const F = FS(s.ns), who = ((window.TOWER && TOWER.BOSS[s.n]) || {}).name;
    if (!F._bossMet) { F._bossMet = true; for (const [w, t] of M) await say(w, t); return; }
    const L = M.slice().reverse().find(x => x[0] === who) || M[M.length - 1]; await say(L[0], L[1]); }   // 打输再来：只放首领最后那一句
  async function bossPrize(n) { const f = F0(); if (f['tw_prize_' + n]) return; const L = prizeOf(n); if (!L || !L.length) return; f['tw_prize_' + n] = 1; const got = [];
    for (const [id, c] of L) if (typeof ITEM_DB !== 'undefined' && ITEM_DB[id]) { addItem(id, c); got.push(ITEM_DB[id].name + (c > 1 ? ' ×' + c : '')); }
    if (got.length) await showPanel('万妖塔 · 第' + CN[n - 1] + '层', ['镇妖图卷又展开了一幅。', '!获得：' + got.join('、')]); }
  const backOff = s => { try { const p = world.player, [x, y] = s.g.rs; p.x = x; p.y = y; p.moving = false; world.path = null; world.walkTarget = null; world.cam = null; for (const f of world.followers || []) { f.x = x; f.y = y; } world.trail = (world.trail || []).map(() => [x, y, p.face || 'up']); } catch (e) {} };
  const LOST = '败下阵来……养好伤、备足丹药再来';
  async function fight(name, e, boss) {
    if ((!e.set || !Object.keys(e.set).length) && /^![\w.]+$/.test(e.when || '')) e.set = { [e.when.slice(1)]: true };   // 没写胜后标记的明雷：把 when 的反面当标记，免得打完还在
    const s = SEG[name], ns = s.ns; world.locked = true;
    if (boss && s.n === 2 && +s.g.k >= 6) { const sealed = !!FS(ns).sealed;
      const c = await choose('潭灯', [sealed ? '迎战（第四链已紧，寒蛟受制）' : '直接迎战完整翻池的寒蛟', '再看看']); if (c !== 0) { world.locked = false; const p = world.player; p.y += 120; return; }
      await line(2, sealed ? 'Jiao_08' : 'Jiao_07');
      try { if (window.R969 && R969.burst) await R969.burst(); } catch (er) {}   // 12-22 作者：对完话，潭底红眼睁大，寒蛟轰地扑出水面，再进战斗
      await fadeOut(240); const b = makeEnemy('tw_jiaowei', 8), mul = sealed ? 3 : 4.6; Object.assign(b, { name: '寒蛟·潜鳞' + (sealed ? '（受制）' : ''), boss: true, hp: Math.round(b.hp * mul), maxhp: Math.round(b.maxhp * mul), atk: Math.round(b.atk * (sealed ? 1.1 : 1.35)), h: (b.h || 260) * 1.25 }); if (window.R631) { b.ai = R631.jiaoAI(sealed); b._r631entry = 1; }   // 寒蛟模型（R631）到之前先用蛟卫放大顶着   // 蛟窟深潭首领：寒蛟模型接好前先用蛟卫放大顶着
      const pr = startBattle({ title: '镇链 · 深潭', bg: IMG.bg_hantan ? 'bg_hantan' : 'bg_tw2', boss: true, enemies: [b], exp: 600, gold: 500 }); await fadeIn(240); const win = await pr; S.scene = drawMap;
      if (win !== false) { setF(e.set, ns); FS(ns).jiaoOutcome = sealed ? 'seal' : 'fight'; applyDyn(); await line(2, sealed ? 'Jiao_13' : 'Jiao_12'); toast(sealed ? '获得 第四声·虎纹铜扣' : '获得 潭底遗蜕', 2600); }
      else { partyRevive(.3); const p = world.player; p.x = 1400; p.y = 680; toast('败下阵来……养好伤再来' + (sealed ? '' : '，也可以先去东南补封'), 2600); }
      world.locked = false; return; }
    if (boss && !(TOWER.BOSS && TOWER.BOSS[s.n])) {   // 五、六层旧塔里没有首领：用 Codex 新模型现做（五层负城庙祝、六层殷无赦三形态）
      const six = s.n === 6, b = makeEnemy('tw_bingjia', 6 + s.n * 2); Object.assign(b, { name: six ? '幽冥帝君 · 殷无赦' : '负城庙祝', boss: true, hp: b.hp * (six ? 9 : 6), maxhp: b.maxhp * (six ? 9 : 6), atk: Math.round(b.atk * (six ? 1.6 : 1.35)), h: (b.h || 260) * (six ? 1.9 : 1.5) });
      if (!six) b.hp=b.maxhp=21000;
      if (six) b._mkP = ['yinwushe_f1', 'yinwushe_f2', 'yinwushe_f3']; else b._mk = 'tw_miaozhu';
      if (six) await say('殷无赦', '跪下。'); await fadeOut(240);
      try { window.R511 && R511.noteTry && R511.noteTry(s.n); } catch (er) {}
      const pr = startBattle({ title: s.g.name, bg: 'bg_tw' + s.n, enemies: [b], ...R854.tower(s.n), gold: 600 * s.n, boss: true, flee: false, tower: s.n }); /* 12-22：补上塔首领标记（和一到四层 TOWER.fightBoss 一样），原来漏了，首领奖励按普通精英给、六层自选紫坯不出 */ await fadeIn(240); const win = await pr; S.scene = drawMap;
      if (win !== false) { setF(e.set, ns);
        if (win === true) { R854.clear(s.n); await bossPrize(s.n); try { window.R511 && R511.noteWin && R511.noteWin(s.n); } catch (er) {} } }   // 五、六层入档：塔亮一层、镇妖碑能选下一层、守剑长老发赏、闯塔录、镇妖图卷；「回塔下荒原」由 r472 接着问
      else { partyRevive(.3); backOff(s); toast(LOST, 3000); }
      world.locked = false; return; }
    if (boss) { const st = window.R720 ? await R720.pre(name, s, e) : false; if (st === 'skip') { world.locked = false; return; } if (!st) await bossMeet(s);   // R720：有地图演出的层由它接管见面（看过演出 / 打输再来只放最后一句）
      world.locked = true; await fadeOut(240); const win = await TOWER.fightBoss(s.n); world.locked = true; S.scene = drawMap;
      if (win) { setF(e.set, ns); await fadeIn(240); await bossPrize(s.n); } else { partyRevive(.3); backOff(s); await fadeIn(240); toast(LOST, 3000); }
      world.locked = false; return; }
    const byName = nm => { if (typeof MOB_DB === 'undefined') return null; for (const k in MOB_DB) if (MOB_DB[k].name === nm) return k; return null; };
    if (e.members && e.members.length) { const ks = e.members.map(m => byName(m) || ((R469.CFG[s.n] || {}).mobs || ['tw_bingjia'])[0]), lv = (s.n - 2) * 3 + 2; await fadeOut(200); const pr = startBattle({ title: '万妖塔 · ' + s.g.name, bg: 'bg_tw' + s.n, enemies: ks.map(k => { const u = makeEnemy(k, lv); u._mk = k; const nm = window.R627M && R627M.name(k); if (nm) u.name = nm; return u; }), exp: [0,60,120,165,225,290,345][s.n], gold: 40 * s.n }); await fadeIn(200); const win = await pr; S.scene = drawMap; if (win !== false) setF(e.set, ns); world.locked = false; return; }
    if (s.n === 2 && +s.g.k >= 6 && window.R631) { const lv = 7, mk = nm => { const u = makeEnemy('tw_jiaowei', lv); u.name = nm; return u; }; await fadeOut(200); const pr = startBattle({ title: s.g.name, bg: 'bg_tw2', enemies: [mk('霜钳'), mk('引灯魇')], exp: 160, gold: 90 }); await fadeIn(200); const win = await pr; S.scene = drawMap; if (win !== false) setF(e.set, ns); world.locked = false; return; }   // 蛟窟明雷：霜钳 + 引灯魇（R631 模型）
    const t = typeof MOB_DB !== 'undefined' && MOB_DB[e.enemy] ? e.enemy : ((window.R469 && R469.CFG[s.n] && R469.CFG[s.n].mobs.find(k => MOB_DB[k])) || 'tw_bingjia'), mk = () => { const u = makeEnemy(t, lv); u._mk = e.enemy || t; const nm = window.R627M && R627M.name(u._mk); if (nm) u.name = nm; return u; }, lv = (s.n - 2) * 3 + 2;
    await fadeOut(200); const pr = startBattle({ title: '万妖塔 · ' + s.g.name, bg: 'bg_tw' + s.n, enemies: [mk(), mk()], exp: [0,60,120,165,225,290,345][s.n], gold: 40 * s.n }); await fadeIn(200);
    const win = await pr; S.scene = drawMap; if (win !== false) { setF(e.set, ns); if (e.wintext) await N(e.wintext); } else if (s.g.sub) { partyRevive(.3); const p = world.player; p.x = s.g.rs[0]; p.y = s.g.rs[1]; } world.locked = false; }
  function near(name, a) { const s = SEG[name]; let best = null, bd = 1e9; for (const e of s.g.ev) if (e.k === 'story' && when(e.when, s.ns)) { const d = Math.hypot(e.x - a.x, e.y - a.y); if (d < bd && d < 260) { bd = d; best = e; } } if (best) return fire(name, best); }
  async function fire(name, e) {
    const s = SEG[name], ns = s.ns;
    if (!when(e.when, ns)) { const alt = s.g.ev.find(q => q !== e && q.k !== 'fight' && q.k !== 'boss' && q.k !== 'npcimg' && Math.hypot(q.x - e.x, q.y - e.y) < 40 && when(q.when, ns) && !dead(name, q)); return alt ? fire(name, alt) : undefined; }   // 同一个位置按条件换着用的几个点（旧匣 / 还笏 / 空位）：点到过期的那个就转给当前有效的
    if (e.k === 'mech' && isSet(e.set, ns)) return;   // 已经解开的机关：不再提示「还没找过」
    if (e.req && !when(e.req, ns)) { await N(e.hint || '（还过不去。）'); return; }
    if (e.k === 'go') { const T = e.to || 'return';
      if (T === 'return') { if (s.g.k !== '1') return;   // 每层第一段的入口：回塔下荒原，或者下到上一层
        const down = s.n > 2 && TMAPS[MN(s.n - 1, '5')] ? SEG[MN(s.n - 1, '5')].g : null, opts = ['回塔下荒原', down ? '下到第' + CN[s.n - 2] + '层 · ' + down.name : '下到第' + CN[s.n - 2] + '层', '留在这层'];
        const c = await choose('万妖塔 · 第' + CN[s.n - 1] + '层', opts);
        if (c === 0) return toWaste();
        if (c === 1) { if (down) return goMap(MN(s.n - 1, '5'), ...P(down.w / 2, down.h - 500), 'up'); if (window.R469) return goMap(R469.MAPN(2, 'c')); }
        return; }
      if (T === 'next' || T === 'boss') {
        if (!hasFloor(s.n + 1)) { await N('再往上，是长青剑仙亲手落的封印。'); const c = await choose('万妖塔 · 第' + CN[s.n - 1] + '层', ['回塔下荒原', '留在这层']); if (c === 0) return toWaste(); return; }   // 六层御座后：七层还没有图
        return goMap('wyt_f' + (s.n + 1)); }
      let tg = null, sp = e.spawn;
      if (T.startsWith('seg:')) tg = s.D.segs.find(q => q.id === T.slice(4));
      else if (T.startsWith('stage:')) { const [, st, ent] = T.split(':');
        if (s.n === 2 && +st <= 3 && window.R469) { const sp2 = sp || [2500, 400]; return goMap(R469.MAPN(2, 'abc'[+st - 1]), ...P(sp2[0], sp2[1]), 'down'); }   // 二层前三段还在 r469
        tg = s.D.segs.find(q => q.k === st); if (!tg && s.n === 2 && +st >= 6) return goMap('wyt_f3'); if (!tg) tg = s.D.segs[+st - 1]; if (tg && !sp) sp = tg.ent[ent]; }
      if (!tg) return; sp = sp || tg.rs; return goMap(MN(s.n, tg.k), ...P(sp[0], sp[1]), 'up'); }
    if (e.k === 'rope') { if (!FS(ns).riverCrossed) { await N('绳子还卷在对岸的桩上，得先滑过河去，从北岸把它放下来。'); return; } world.locked = true; await fadeOut(220); const pl = world.player; pl.x = e.dest[0]; pl.y = e.dest[1]; for (const f of world.followers || []) { f.x = pl.x; f.y = pl.y; } world.cam = null; setF(Object.keys(e.set || {}).length ? e.set : { riverCrossed: true }, ns); await fadeIn(220); world.locked = false; return; }   // 蛟窟冻河：沿绳渡河
    if (e.k === 'mech') { if (e.text) await N(e.text); S.flash = .5; S.flashColor = '#ffe2b0'; try { playSnd('sfx_ult', .4); } catch (er) {} await sleep(450); setF(e.set, ns); return; }
    if (HAND.wyt2_7.test(e.id) && name === 'wyt2_7') return deep(e, ns);   // 蛟窟深潭：四锚
    if (s.n === 2 && s.g.k === '8' && (e.id === '入夜' || e.id === '点名')) return night(e, ns);
    if (name === 'wyt2_4' && e.id === '望街') { const F = FS(ns); world.locked = true; F.looking = true;   // 城墙之上「云隙望街」：Codex 画了一张从垛口望下去的街巷小景（物件认 looking），原来没人打开它
      try { const t = window.R1020_WALL ? '（风把雪吹开一道缝。垛口底下，关城的街巷一条条露出来，屋顶一层一层都是雪，一点灯火也没有。）' : '（风把雪吹开一道缝。垛口底下，关城的街巷一条条露出来，有几户窗里还亮着灯。）'; if (window.R1020G) await R1020G.look(t); else await N(t); } finally { F.looking = false; world.locked = false; } return; }   // 第七夜：值夜点名
    if (e.k === 'pick') { const L = PICKLINE[name] && PICKLINE[name][e.id];
      if (L) for (const id of L) await line(s.n, id); else if (e.text) for (const t of e.text.split('\n')) await N(t); else if (KNOWN[e.tgt]) toast('拾得 ' + KNOWN[e.tgt], 2000);
      setF(e.set, ns); return; }
    if (e.k === 'story') { const af = e.after_flag && gv(e.after_flag, ns);
      if (af) { if (e.after_play) for (const id of e.after_play) await line(s.n, id); else if (e.after_text) await N(e.after_text); else if (e.text) await N(e.text); return; }
      if (e.prompt) { const c = await choose(e.prompt, ['是', '再想想']); if (c !== 0) return; }
      const done = Object.keys(e.commit || {}).length && Object.keys(e.commit).every(k => gv(k, ns) === e.commit[k]);
      const ids = done && e.rep ? e.rep : (e.play || []); if (e.text && !ids.length) await N(e.text); else if (e.text) await N(e.text);
      for (const id of ids) await line(s.n, id);
      if (e.choices && e.choices.length && !done) { const c = await choose('', e.choices.map(x => x.label)); const ch = e.choices[c] || e.choices[0]; for (const id of ch.play || []) await line(s.n, id); setF(ch.commit, ns); }
      setF(e.commit, ns); return; }
    if (e.k === 'text') { if (e.text) await N(e.text); setF(e.set, ns); return; }
    if (e.k === 'chest') { if (isSet(e.set, ns)) { toast('空的箱子'); return; }   // 开过的不再给（蛟窟三只原来能反复开）
      const refs = LOOT[ns] && LOOT[ns][e.id], items = refs ? oldLoot(s.n, refs) : []; setF(e.set, ns); await openLoot(items.length ? items : [['gold', 80 * s.n]], s.n); return; }
    if (e.k === 'npc') { const seen = FS(ns)['seen_' + e.id], ids = seen ? (e.repeat || []) : (e.first || []); for (const id of ids) await line(s.n, id); FS(ns)['seen_' + e.id] = true; setF(e.set, ns); return; }
  }
  const busy = () => world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice) || (typeof sysPanel !== 'undefined' && sysPanel) || (typeof MAP_LOADING === 'function' && MAP_LOADING());
  // 走进出口带就换图（rearm：进图时人在带里不算，先走出去再走进来）
  let ARM = { m: '', ok: false };
  setInterval(() => { try { const p = world.player; if (!p || world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog)) return;
    if (ARM.m !== world.mapName) { ARM = { m: world.mapName, ok: false, t: performance.now() }; }
    const s = cur(); let hit = null;
    if (s) { for (const e of s.g.ev) if (e.k === 'go' && e.rect && when(e.when, s.ns)) { const [x, y, w, h] = e.rect; if (p.x > x - 20 && p.x < x + w + 20 && p.y > y - 60 && p.y < y + h + 60) hit = e; } }
    else if (world.mapName === 'wyt_f2c' && SEG.wyt2_4 && Math.abs(p.x - 2500) < 400 && p.y < 380) hit = { k: 'go', to: 'stage:4:', spawn: [2500, 3000] };   // 二层瓮城北口「断柱梯」→ 城墙之上
    if (!hit) { if (performance.now() - ARM.t > 600) ARM.ok = true; return; }
    if (!ARM.ok) return; ARM.ok = false; fire(s ? world.mapName : 'wyt2_4', hit); } catch (er) {} }, 150);
  // ---------- 蛟窟深潭：西北 / 东北 / 西南三座锚叩链听声，西北锚室取虎纹镇钉，东南空锚补封（补封后寒蛟受第四链压制，直战则完整翻池） ----------
  async function deep(e, ns) { try { return await deep0(e, ns); } finally { applyDyn(); } }
  async function deep0(e, ns) {
    const F = FS(ns), SND = { NW: '高', NE: '中', SW: '低' };
    if (SND[e.id]) { await N('（叩了叩' + { NW: '西北', NE: '东北', SW: '西南' }[e.id] + '锚室的垂链。铁链一声' + SND[e.id] + '，远远从潭底应回来。）'); F['read.' + e.id] = true;
      if (F['read.NW'] && F['read.NE'] && F['read.SW'] && !F.heard3) { F.heard3 = true; await N('（三声都听过了。东南那座，始终没有应声。）'); } return; }
    if (e.id === 'pin') { if (F.pin || F.sealed || F.bossWon) { await N('（锚室里只剩空钉座。）'); return; } F.pin = true; await N('拿到了。回东南那间。'); toast('获得 虎纹镇钉', 2000); return; }
    if (e.id === '查看第四链') { await N(F.sealed ? '第四条锁链绷得笔直。' : '钉眼空着。'); return; }   // 原来露出来的是写给程序的备注「按 sealed 显示绷紧或空眼。」；这两句是审计文档的建议句，待作者过目
    if (e.id === 'SE') { if (F.sealed) { await N('（第四链已经绷紧，钉眼里压着虎纹镇钉。）'); return; } if (F.bossWon) { await N('（潭底已经静了。）'); return; }
      await line(2, 'Jiao_05');
      const c = await choose('东南空锚', ['用虎纹镇钉补封', '留着断口', '再看看']);
      if (c === 0) { if (!F.pin) { await N('镇钉在西北锚室，沿中道向北再往左。'); return; }
        S.flash = .6; S.flashColor = '#cfe8ff'; S.shake = 6; try { playSnd('sfx_ult', .4); } catch (er) {} await sleep(500); F.pin = false; F.sealed = true;
        await N('（镇钉压进钉眼，第四条锁链一节节绷直，潭水里传来一声闷响。）'); await line(2, 'Jiao_06'); }
      return; } }
  // ---------- 第七夜：入夜旁白，点名台前「请点名」→ 十九名虎卫依次应名「在！」 ----------
  async function night(e, ns) { const F = FS(ns);
    if (e.id === '入夜') { if (F.nightIn) return; F.nightIn = true; await line(2, 'B02'); await line(2, 'B03'); return; }
    await line(2, 'B04'); const c = await choose('十九个名字', ['请点名', '再走走']); if (c !== 0) return;
    world.locked = true; await line(2, 'B05');
    const gs = world.actors.filter(a => typeof a.key === 'string' && a.key.startsWith('r627npc:虎卫')).sort((a, b) => a.key.localeCompare(b.key));
    for (const g of gs) { g._say = { s: '在！', t: performance.now() }; try { playSnd('ui_click', .25); } catch (er) {} await sleep(250); }
    await sleep(900); F.nightDone = true; await line(2, 'B06'); world.locked = false; }
  // 进第七夜自动播入夜旁白
  setInterval(() => { try { if (world.mapName === 'wyt2_8' && !world.locked && !FS('f2k').nightIn && !(typeof dialog !== 'undefined' && dialog)) { const s = cur(), e = s && s.g.ev.find(q => q.id === '入夜'); if (e) fire('wyt2_8', e); } } catch (er) {} }, 800);
  // 走到就自己说的那几句（Codex 稿里按「点位」写的台词；点位本身不做成可点的）：[点位, 记号, 台词, 多近才说（0 = 进图就说）]
  const CUES = { wyt2_6: [['初入', 'cue_in', ['Jiao_01'], 0], ['初见河', 'cue_river', ['Jiao_02'], 200]], wyt2_9: [['留门', 'memorySeen', ['C01', 'C02', 'C03', 'C04'], 0]] };
  setInterval(() => { try { const L = CUES[world.mapName]; if (!L || busy()) return; const s = cur(), F = FS(s.ns), p = world.player; if (!p) return;
      for (const [id, flag, ids, r] of L) { if (F[flag]) continue; const e = s.g.ev.find(q => q.id === id); if (!e || (r && Math.hypot(p.x - e.x, p.y - e.y) > r)) continue;
        F[flag] = true; (async () => { world.locked = true; world.path = null; world.walkTarget = null; if (flag === 'memorySeen') F.memoryPlaying = true; try { for (const i of ids) await line(s.n, i); } finally { if (flag === 'memorySeen') F.memoryPlaying = false; world.locked = false; } })(); return; } } catch (er) {} }, 600);   // 旧院内室回忆播放时记 memoryPlaying（街坊孩子的点位认它；孩子还没有图）
  // 明雷 / 首领：走近就开打
  setInterval(() => { try { const s = cur(); if (!s || world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog)) return; const p = world.player; if (!p) return;
    for (const e of s.g.ev) if ((e.k === 'fight' || e.k === 'boss') && when(e.when, s.ns) && (Math.hypot(p.x - e.x, p.y - e.y) < (e.r || 85) + (s.g.sub ? 90 : 0) || (e.k === 'boss' && window.R720 && R720.crossed(world.mapName, e, p)))) { /* R720：有地图演出的层，走过殿中线就触发（给镜头留出路程） */ fight(world.mapName, e, e.k === 'boss' || /longnv|fenyu|xuanyue/.test(e.enemy || '')); return; } } catch (er) {} }, 200);
  try { for (const z of 'abc') if (typeof MAP_ZOOM === 'object' && TMAPS['wyt_f2' + z]) MAP_ZOOM['wyt_f2' + z] = ZM; } catch (e) {}   // 二层前三段（r469）一起缩
  // 二层关城街巷 → 第七夜（虎卫值夜）、旧院内室（梅院）
  try { const Bm = TMAPS.wyt_f2b; if (Bm) for (const [k, x, y, nm, t] of [['8', 2908, 1975, '巷口', '巷子深处还亮着一点灯火，像是有人在值夜。'], ['9', 692, 2425, '梅院', '院门虚掩着，里面那间屋子许久没人住了。']]) if (SEG['wyt2_' + k]) { const [c, r] = P(x, y + 20);
      Bm.npcs.push({ key: 'none', c, r, name: nm, hidden: true, h: 110, wander: false, r469: 1, talk: async () => { const g = SEG['wyt2_' + k].g; await say('', t); return goMap('wyt2_' + k, ...P(g.rs[0], g.rs[1]), 'up'); } }); } } catch (e) {}
  // 二层外关冰池 → 蛟窟（A1 冰窟·冻河南口）
  try { const A = TMAPS.wyt_f2a; if (A && SEG.wyt2_6) { const [c, r] = P(4342, 775 + 20); A.npcs.push({ key: 'none', c, r, name: '冰池', hidden: true, h: 110, wander: false, r469: 1, talk: async () => { const g = SEG.wyt2_6.g; await say('', '冰面下有一道裂开的洞口，寒气直往上涌。'); return goMap('wyt2_6', ...P(g.rs[0], g.rs[1]), 'up'); } }); } } catch (e) {}
  // ---------- 蛟窟冻河：滑冰（冰面.json：23×3 格、每格 120、白柱挡路；从停身点朝一个方向滑，撞到冰柱 / 岸才停） ----------
  let SL = null, SH = null;   // SH：冰下蛟影演出（R712 · 讨论记录第八节④：图上的「冰下蛟影」认 !shadowPassed，原来滑冰代码从没写过它）
  // 影子跟着人游：横滑时跟着人的位移挪三成五；说完那句以后 40 帧（24 帧 / 秒）里再游开 140 像素、淡掉
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o) { if (!SH || !o || o.r627w !== '!shadowPassed') return orig.apply(this, arguments);
    const p = world.player, k = SH.ph === 2 ? Math.min(1, (performance.now() - SH.t1) / 1000 * 24 / 40) : 0, dx = ((p ? p.x : SH.x0) - SH.x0) * .35 + SH.dx * 140 * k;
    ctx.save(); ctx.globalAlpha *= 1 - k; ctx.translate(dx, 0); try { return orig.apply(this, arguments); } finally { ctx.restore(); } })(drawBaked);
  // R712：滑冰时镜头跟人（原来每帧把镜头清空、又跳过了引擎更新镜头那一段 → 整段滑行画面停在地图左上角，看不见人、也看不见冰下蛟影）
  const camOn = p => { try { const T = world.map.T, VWd = W / VZ(), VHd = H / VZ(), cl = (v, a, b) => Math.max(a, Math.min(b, v));
      world.cam = { x: T.mw <= VWd ? (T.mw - VWd) / 2 : cl(p.x - VWd / 2, T.x0 || 0, T.mw - VWd), y: T.mh <= VHd ? (T.mh - VHd) / 2 : cl(p.y - VHd * .55, 0, T.mh - VHd) }; } catch (e) { world.cam = null; } };
  const iceOf = () => { const s = cur(); return s && s.g.ice; };
  const iceW = (I, c) => [I.origin[0] + c[0] * I.step + I.center_offset[0], I.origin[1] + c[1] * I.step + I.center_offset[1]];
  if (typeof updateMap === 'function') updateMap = (orig => function (dt) {
    try { const I = iceOf(), p = world.player;
      if (SL) { const t = (performance.now() - SL.t0) / 1000, f = t * 24 / SL.fr, n = SL.pts.length;   // 按 Codex 给的帧数滑：fr 帧走完
        const k = Math.min(n - 1, f * (n - 1)), i = Math.floor(k), u = k - i, a = SL.pts[i], b = SL.pts[Math.min(n - 1, i + 1)];
        p.x = a[0] + (b[0] - a[0]) * u; p.y = a[1] + (b[1] - a[1]) * u; p.moving = false; for (const fl of world.followers || []) { fl.x = p.x; fl.y = p.y + 6; }
        camOn(p); if (f >= 1) { const e = SL.end, F = FS((cur() || {}).ns || 'f2j'); SL = null; world.locked = false;
          if (e[0] === I.north[0] && e[1] === I.north[1] && !F.riverCrossed) { F.riverCrossed = true; applyDyn(); line(2, 'Jiao_04'); }
          else if (SH && SH.ph === 0) { SH.ph = 1; const sh = SH; (async () => { try { await line(2, 'Jiao_03'); } catch (er) {} if (SH === sh) { sh.ph = 2; sh.t1 = performance.now(); } })(); } }   // 头一回横滑到停身点：叶孤星「它跟到咱们脚下了。」，说完影子游走
        return; }
      if (I && p && !world.locked && !(typeof dialog !== 'undefined' && dialog)) {
        const st = I.stops.find(q => Math.hypot(q.world[0] - p.x, q.world[1] - p.y) < 36);
        if (st) { let dx = 0, dy = 0; const K = input.keys || {};
          if (K.ArrowLeft || K.a) dx = -1; else if (K.ArrowRight || K.d) dx = 1; else if (K.ArrowUp || K.w) dy = -1; else if (K.ArrowDown || K.s) dy = 1;
          else if (input.joy && Math.hypot(input.joy.x, input.joy.y) > .4) { if (Math.abs(input.joy.x) > Math.abs(input.joy.y)) dx = Math.sign(input.joy.x); else dy = Math.sign(input.joy.y); }
          else if (input.tapped && !input.tapped.key) { const cm = world.cam || { x: 0, y: 0 }, wx = input.tapped.x / VZ() + cm.x, wy = input.tapped.y / VZ() + cm.y, vx = wx - p.x, vy = wy - p.y; if (Math.hypot(vx, vy) > 50) { if (Math.abs(vx) > Math.abs(vy)) dx = Math.sign(vx); else dy = Math.sign(vy); input.tapped = null; } }   // 手机：点哪边就往哪边滑
          else if (world.walkTarget) { const vx = world.walkTarget.x - p.x, vy = world.walkTarget.y - p.y; if (Math.hypot(vx, vy) > 50) { if (Math.abs(vx) > Math.abs(vy)) dx = Math.sign(vx); else dy = Math.sign(vy); } }
          const ed = (dx || dy) && I.edges.find(e => e.start[0] === st.cell[0] && e.start[1] === st.cell[1] && e.direction[0] === dx && e.direction[1] === dy);
          if (ed) { world.path = null; world.walkTarget = null; world.locked = true; p.face = dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down';
            SL = { pts: [st.world].concat(ed.through.map(c => iceW(I, c))), fr: ed.frames, t0: performance.now(), end: ed.end }; try { playSnd('ui_click', .3); } catch (er) {}
            if (dx && !SH && !FS((cur() || {}).ns || 'f2j').shadowPassed) SH = { ph: 0, dx, x0: p.x, m: world.mapName };   // 冰面.json「first_horizontal」：头一回横着滑，冰下蛟影跟着游
            return; } } } } catch (er) { SL = null; }
    try { if (SH && world.mapName !== SH.m) SH = null; else if (SH && SH.ph === 2 && (performance.now() - SH.t1) / 1000 * 24 >= 40) { FS('f2j').shadowPassed = true; SH = null; } } catch (er) { SH = null; }   // 第 40 帧影子游没了 → 记 shadowPassed；没演完就出图，影子留着，下回横滑重演
    return orig.apply(this, arguments); })(updateMap);
  // ---------- 测试面板：直接去各层首领那一段；清掉新图的记号（重打首领、重开箱子用） ----------
  const JUMP = [['wyt2_5', '二层城楼内殿（玄锋）'], ['wyt2_7', '二层镇链深潭（寒蛟）'], ['wyt3_5', '三层托城殿（霁月）'], ['wyt4_5', '四层缺翎丹台（焚羽）'], ['wyt5_5', '五层负城殿（庙祝）'], ['wyt6_5', '六层不散朝（殷无赦）']];
  function resetAll() { const f = F0(); f.r627 = { _v: 2 }; for (const k of Object.keys(f)) if (/^chest_wyt\d_/.test(k)) delete f[k]; applyDyn(); try { toast('万妖塔新图的机关 / 首领 / 宝箱记号已清（已镇层数、奖励记号不动）', 2600); } catch (e) {} }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r712]')) return; const h = document.createElement('h4'); h.textContent = '12-11 新加 · 万妖塔新图：直接去各层首领那一段'; h.setAttribute('data-r712', '1'); p.appendChild(h);
      const row = document.createElement('div'); row.className = 'row';
      for (const [m, t] of JUMP) { if (!SEG[m]) continue; const b = document.createElement('button'); b.textContent = t; b.onclick = () => { try { p.hidden = true; } catch (e) {} const g = SEG[m].g; goMap(m, ...P(g.rs[0], g.rs[1]), 'up'); }; row.appendChild(b); }
      const b = document.createElement('button'); b.textContent = '清掉新图记号（重打首领 / 重开箱子）'; b.onclick = resetAll; row.appendChild(b); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r712]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R627 = { SEG, FS, ROOT, OWN, when, applyDyn, syncSpots, fire, fight, MN, migrate, resetAll, LOOT, NEWCHEST, oldLoot };
})();
