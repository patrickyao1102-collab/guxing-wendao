// 12-19 主线两支线 · 「三日后修为检测」这一步改成：宗门内到处转一转（任意完成 2 个支线任务 x/2）
// 作者 12-19：「都说了，这个主线任务改成：宗门内到处转一转，任意完成2个支线任务」。
// ① 三日自由期（S.flags.ch1_free 且还没测灵碑）主线文字 = 三日后修为检测：宗门内到处转一转（任意完成2个支线任务 n/2）
//    n = 天剑宗内支线已完成数（S.flags.sq[id].s === 3，已完成的也算）+ 外部登记的（TJ_SIDE_REG）。
// ② 满 2 → S.flags.zx2_done = 1，主线变「三日后修为检测：前往演武广场测灵碑」，进演武广场照旧弹「三日已到」→ part5。
// ③ 后山兽火改可选：不再拦演武广场（r134 的拦截、early_pace 的测灵碑弹窗在没满 2 之前都不触发，广场可以正常穿过去集市）。
// ④ 藏经阁一层三人（守阁长者 / 抄经弟子 / 借书的女弟子）、演武广场书生弟子在三日自由期也出现 → 「抄够十遍」「一本讲御剑的书」可做。
// ⑤ 点任务栏自动带路：去最近的未完成支线 NPC；地点显示「天剑宗」。
// ⑥ 老存档（停在「后山历练」/「前往测灵碑」这一步的）自动换成新目标，进度按已完成支线算。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_front) return;
  const F = () => S.flags || (S.flags = {});
  const on = () => { const f = F(); return !!(f.ch1_free && !f.ch1_after && !f.ch2_roam); };
  const NEED = 2;
  // ---- 计数接口 ----
  const EXTRA = window.TJ_SIDE_EXTRA = window.TJ_SIDE_EXTRA || {};
  window.TJ_SIDE_REG = (id, fn) => { EXTRA[id] = fn; };
  const TJ_MAP = m => /^tj_|^qingzhu_/.test(m || '') || (window.TJ_SIDE_MAPS || []).includes(m);
  const sqState = id => { const s = (F().sq || {})[id]; return s ? s.s || 0 : 0; };
  const tjQuests = () => (window.SQ_DEFS || []).filter(q => q && q.giver && !q.main && TJ_MAP(q.giver[0]));   // 12-19 狼王引导：主线分支（落星坡火狼）不算支线
  function count() {
    const ids = new Set();
    for (const q of tjQuests()) if (sqState(q.id) === 3) ids.add(q.id);
    for (const id in EXTRA) { try { if (!ids.has(id) && EXTRA[id]()) ids.add(id); } catch (e) {} }
    return ids.size;
  }
  window.TJ_SIDE_COUNT = count;
  const TXT = n => '三日后修为检测：宗门内到处转一转（任意完成2个支线任务 ' + Math.min(NEED, n) + '/' + NEED + '）';
  const DONE_TXT = '三日后修为检测：前往演武广场测灵碑';
  window.ZX2_ON = () => on() && !F().zx2_done;          // early_pace / r134 用：没满 2 之前不弹测灵碑、不拦广场
  window.ZX2_QUEST = () => F().zx2_done ? DONE_TXT : TXT(count());
  function check() {
    if (!on()) return;
    const f = F(), n = count();
    if (!f.zx2_done && n >= NEED) {
      f.zx2_done = 1; S.quest = DONE_TXT;
      try { toast('主线推进：宗门里转够了——去演武广场测灵碑', 2600); } catch (e) {}
      return;
    }
    const want = f.zx2_done ? DONE_TXT : TXT(n);
    if (S.quest !== want && (/^三日后修为检测|^三日之约/.test(S.quest || '') || !S.quest)) S.quest = want;
  }
  window.TJ_SIDE_CHECK = check;
  let acc = 0;
  updateMap = (orig => function (dt) { orig.apply(this, arguments); acc += dt || 0; if (acc >= .5) { acc = 0; try { check(); } catch (e) {} } })(updateMap);
  tileSetMap = (orig => function () { const r = orig.apply(this, arguments); try { check(); } catch (e) {} return r; })(tileSetMap);

  // ---- 藏经阁一层 / 书生弟子：三日自由期也在 ----
  const show = (mid, name) => { const n = ((TMAPS[mid] && TMAPS[mid].npcs) || []).find(n => n.name === name); if (!n) return; const c0 = n.cond; n.cond = () => on() || (!c0 || c0()); };
  for (const nm of ['守阁长者', '抄经弟子', '借书的女弟子']) show('tj_library', nm);
  show('tj_scripture', '扫地杂役');
  show('tj_front', '书生弟子');
  // 12-25：接了没交就下山的（大师兄那条本来就让人去松风林道打兽火），回来以后这几个人原来再也不出现，永远交不掉 → 手上还压着这条时，人在老地方等着
  const held = (mid, name, q) => { const n = ((TMAPS[mid] && TMAPS[mid].npcs) || []).find(n => n.name === name); if (!n) return; const c0 = n.cond; n.cond = () => !c0 || !!c0() || !!(F().ch2_depart && [1, 2].includes(sqState(q))); };
  held('tj_front', '大师兄', 'tj_beast'); held('tj_front', '书生弟子', 'tj_book'); held('tj_library', '借书的女弟子', 'tj_book'); held('tj_library', '守阁长者', 'tj_copy'); held('tj_library', '抄经弟子', 'tj_copy');

  // ---- 带路：最近的未完成支线 NPC ----
  const npcOn = (mid, name) => { const n = ((TMAPS[mid] && TMAPS[mid].npcs) || []).find(n => n.name === name && !n.hidden); if (!n) return false; try { return !n.cond || !!n.cond(); } catch (e) { return false; } };
  function targets() {
    const out = [];
    for (const q of tjQuests()) { const s = sqState(q.id); if (s === 3) continue; try { if (q.cond && !q.cond()) continue; } catch (e) { continue; }
      let t = q.giver;
      if (s === 1 && q.type === 'talk' && q.target) t = q.target;
      else if (s === 1 && q.type !== 'talk') { const st = (F().sq || {})[q.id] || {}; const p = q.type === 'item' ? (typeof itemCount === 'function' ? itemCount(q.item) : 0) : (st.n || 0); if (p < q.n) continue; }   // 打怪 / 收集类还没做完：不带路（可选）
      if (npcOn(t[0], t[1])) out.push({ map: t[0], pick: t[1], q }); }
    return out;
  }
  function hops(from, to) {
    if (from === to) return 0; const R = window.QUEST_ROUTE; if (!R || !R.linksOf) return 99;
    const seen = new Set([from]); let fr = [from];
    for (let d = 1; d < 12 && fr.length; d++) { const nx = []; for (const m of fr) { let L = []; try { L = R.linksOf(m) || []; } catch (e) {} for (const e of L) { if (!e || !e.to || seen.has(e.to)) continue; if (e.to === to) return d; seen.add(e.to); nx.push(e.to); } } fr = nx; }
    return 99;
  }
  function goal() {
    const here = world.mapName, L = targets().map(t => Object.assign(t, { d: hops(here, t.map) })).sort((a, b) => a.d - b.d);
    const t = L[0]; if (!t) return { map: '', side: 1, destLabel: '天剑宗', msg: '天剑宗里头顶有「！」的人找你帮忙，四处转转' };
    return { map: t.map, side: 1, pick: t.pick, destLabel: '天剑宗' };
  }
  const R = window.QUEST_ROUTE;
  if (R && Array.isArray(R.RULES)) {
    R.RULES.unshift([/宗门内到处转一转/, goal]);
    R.RULES.unshift([/前往演武广场测灵碑/, () => ({ map: 'tj_front', destLabel: '演武广场' })]);
  }
  // 测灵碑：满 2 后人已经在广场上 → 点任务栏直接弹「三日已到」
  const NAV = window.QUEST_NAV;
  if (NAV && NAV.start) { const st0 = NAV.start; NAV.start = function () {
    if (on() && F().zx2_done && world.mapName === 'tj_front' && !world.locked && !dialog && !choice) { stele(); return; }
    return st0.apply(this, arguments); }; }
  let busy = false;
  async function stele() {
    if (busy) return; busy = true;
    try { world.locked = true; world.path = null; world.walkTarget = null;
      const c = await choose('演武广场 · 测灵碑', ['三日已到——去参加修为检测', '再准备一下']);
      if (c === 0) { F().ch1_free = 0; F().ch1_after = 1; S.quest = ''; await fadeOut(600); await caption('三日后', 1500); await part5(); }
      else world.locked = false;
    } finally { busy = false; }
  }
  window.ZX2_STELE = stele;
  window.ZX2 = { count, targets, goal, check };
})();
