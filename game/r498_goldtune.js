// ================= R498 · 满配金装数值 + 合成辅助道具（只进测试版）=================
// 作者 11-29 06:5x～07:07：一身满配金装是终局目标（九十多级打不过去才去冲，一个副本一个副本刷一周），从约 400～500 小时降到 40～50 小时；
//   不压宝石数值、不压满配伤害；满配不要治疗、不要吸血；同一件装备可以出两条相同词条；新加 2～3 种合成辅助道具（名字不能叫「轮回」）。
// 主要的改动在 r467_gearfuse.js（打造 / 合成的几率表、同名两条、溯洄玉撤回、定魄香、护灵符的新用处，注释都标了 r498）和 r489（满配兵器、护腕的词条）。
// 这个文件只管「东西从哪来」和几处说明文字：
//   · 溯洄玉（合完撤回重合）：万妖塔每层首领头一回打赢给 2 枚；九曜试炼二重三成、三重每趟 1 枚（r411 里加的）；铸剑师 / 王铁匠店里 6000 灵石一枚。
//   · 定魄香（这一炉合砸的机会减半）：首领头一回给 2 支；九曜试炼二重、三重每趟 1 支；剑炉合成页 800 灵石一支。
//   · 铁鳞（金行防具料）原来没有能反复拿的出处：锁链怨灵、巡夜弟子 25% 掉一片。
//   · 千年寒铁：说明不再写「只有万妖塔里有」——水曜试炼三重也掉（作者：保留试炼掉落，改说明）。
// 测试面板：「r498：给我合成辅助道具」（溯洄玉 / 定魄香 / 护灵符各 5）。
(function () {
  const G = window.GEARFUSE; if (!G || !G.FUSE || typeof ITEM_DB === 'undefined') return;
  const FU = G.FUSE, UNDO = FU.UNDO, DP = FU.DP;
  // 首领头一回打赢（r424 / r443 / r473 / r469 都读 TXT[n].prize 或 CFG 的 prize）
  try { const T = window.TOWER && TOWER.MAZE && TOWER.MAZE.TXT; if (T) for (const n in T) { const X = T[n]; X.prize = (X.prize || []).filter(p => p[0] !== UNDO && p[0] !== DP).concat([[UNDO, 2], [DP, 2]]); } } catch (e) {}
  try { const C = window.R469 && R469.CFG; if (C) for (const n in C) { const X = C[n]; if (X && typeof X === 'object' && Array.isArray(X.prize)) X.prize = X.prize.filter(p => p[0] !== UNDO && p[0] !== DP).concat([[UNDO, 2], [DP, 2]]); } } catch (e) {}
  // 店：卖护灵符的地方（铸剑师 / 王铁匠 / 玄兵阁）顺带卖溯洄玉
  if (ITEM_DB[UNDO]) ITEM_DB[UNDO].price = 6000;
  try { for (const m of Object.keys(TMAPS)) for (const n of (TMAPS[m].npcs || [])) if (Array.isArray(n.shop) && (n.shop.includes('f_bolingsha') || n.shop.includes(G.SAND) || n.shop.includes('q_sha'))) { if (!n.shop.includes(UNDO)) n.shop.push(UNDO); if (!n.shop.includes(DP)) n.shop.push(DP); } } catch (e) {}
  // 铁鳞
  try { if (ITEM_DB.m_tielin && typeof DROPS !== 'undefined') for (const k of ['e_xwraith', 'e_xguard3']) { DROPS[k] = DROPS[k] || []; if (!DROPS[k].some(d => d[0] === 'm_tielin')) DROPS[k].push(['m_tielin', .25]); } } catch (e) {}
  // 千年寒铁的说明
  try { const it = ITEM_DB.m_qnhantie; if (it && !/水曜/.test(it.desc)) it.desc = String(it.desc || '') + '万妖塔里有，玉佩「万妖塔冲层」的水曜三重偶尔也带出一块。合五级灵珠要它。'; } catch (e) {}
  try { const CR = window.CRAFT; for (const el of ['jin', 'mu', 'shui', 'huo', 'tu']) { const it = ITEM_DB[CR.gemId(el, 4)]; if (it && it.desc) it.desc = it.desc.replace('五级要万妖塔里的料', '五级要一块千年寒铁'); } } catch (e) {}

  // 测试面板
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r498]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 合成辅助道具（r498）'; h.setAttribute('data-r498', '1');
      const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button'); b.textContent = 'r498：给我合成辅助道具';
      b.onclick = async () => { const got = [[UNDO, 5], [DP, 5], [FU.WARD, 5]]; for (const [id, n] of got) addItem(id, n); try { p.hidden = true; } catch (e) {}
        if (window.itemGet) await itemGet(got.map(([id, n]) => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + n, desc: ITEM_DB[id].desc })), '合成辅助道具'); };
      row.appendChild(b); p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r498]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R498 = { UNDO, DP };
})();
