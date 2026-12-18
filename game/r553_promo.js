// ================= R553 · 试玩版（五张图）：网址加 ?promo=1 才生效（只进测试版）=================
// 作者 12-02：「再出一个测试版，只出五张地图：天剑宗广场、万妖塔楼下、内苑、中苑、外苑，把插画给我弄好；另外搞一个网址，我过去测试一下。」
//   「把装备给我，云霆林雪里面都弄上一套不太完美的装备——不需要五属三洞全加满的神装，弄点紫装就好，能打死，但是也挺费力的那种。」
// 进法：/play/game.html?promo=1 → 主标题点「初入仙途」→ 直接站在演武广场（不走开场剧情）。
//   · 只开五张图：演武广场 tj_front、塔下荒原 wyt_base、彼岸花海外苑 / 中苑 / 内苑 wyt_f1a / b / c。去别处：塔里别的层送回塔下荒原，其余送回演武广场守剑长老身边。
//   · 载入插画：五张图的专属插画进标题就先下好；过图时插画至少停 5 秒（R_PROMO，loading.js / r478 认）。
//   · 队伍：叶孤星 + 云霆 + 林雪，16 级；三人各一身紫装（4 条副属性取中间值 + 1 个灵窍、强化 +2），不是满配金装。
//   · 不碰正式存档：试玩里不读也不写 gx_save_*（玩完关掉，原来的测试存档原样）。
(function () {
  if (!/[?&]promo=1\b/.test(location.search)) return;
  window.R_PROMO = 1;
  // ---- 存档隔离 ----
  try { const sp = Storage.prototype, g0 = sp.getItem, s0 = sp.setItem, r0 = sp.removeItem, hit = k => /^gx_save|^gx_playing/.test(String(k));
    const mem = {}; sp.getItem = function (k) { return this === localStorage && hit(k) ? (k in mem ? mem[k] : null) : g0.apply(this, arguments); };
    sp.setItem = function (k, v) { if (this === localStorage && hit(k)) { mem[k] = String(v); return; } return s0.apply(this, arguments); };
    sp.removeItem = function (k) { if (this === localStorage && hit(k)) { delete mem[k]; return; } return r0.apply(this, arguments); }; } catch (e) {}
  const ALLOW = new Set(['tj_front', 'wyt_base', 'wyt_f1a', 'wyt_f1b', 'wyt_f1c']);
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // ---- 只开五张图 ----
  const redirect = name => { if (ALLOW.has(name)) return null; if (/^wyt_/.test(name)) { const T = TMAPS.wyt_base; return ['wyt_base', T.start[0], T.start[1], '试玩版只开放万妖塔第一层（彼岸花海）']; }
    const h = (window.R502 && R502.HOME) || ['tj_front', ...P(2730, 1440)]; return [h[0], h[1], h[2], '试玩版只开放演武广场和万妖塔']; };
  const T0 = tileSetMap; tileSetMap = function (name, c, r, face) { const rd = S.started ? redirect(name) : null; if (rd) { try { toast(rd[3], 2200); } catch (e) {} return T0.call(this, rd[0], rd[1], rd[2], face || 'down'); } return T0.apply(this, arguments); };
  // ---- 五张图的插画先下好 ----
  const pre = () => { try { fetch('r478/illu.json?v=1').then(r => r.json()).then(j => { for (const m of ALLOW) if (j.maps[m]) LOADING_MAP_ART(m); }); } catch (e) {} };
  if (document.readyState === 'complete') pre(); else window.addEventListener('load', pre);
  // ---- 紫装 ----
  const SLOTS = ['weapon', 'wrist', 'armor', 'shoe', 'acc'];
  const WANT = { weapon: ['atkP', 'crit', 'cd', 'atkF'], wrist: ['atkP', 'crit', 'atkF', 'defF'], armor: ['hpP', 'defP', 'hpF', 'defF'], shoe: ['spdP', 'hpP', 'defP', 'hpF'], acc: ['atkP', 'hpP', 'crit', 'mpP'] };
  function purple(sl, used) { const f = window.GEARFUSE; if (!f || !f.newInst) return null; let base = null, sc = -1;
    for (const id in ITEM_DB) { const it = ITEM_DB[id]; if (!it || it.slot !== sl || id.includes('~') || it.r467shop || used.has(id)) continue; let t = 0; try { t = f.tierOfId(id); } catch (e) {} if (t !== 2 || (f.XIAN && f.XIAN[id])) continue;
      const s = (it.atk || 0) + (it.def || 0) + (it.maxhp || 0) / 8 + (it.spd || 0) * 1.5; if (it.rk === 2 && s > sc) { sc = s; base = id; } }
    if (!base) for (const id in ITEM_DB) { const it = ITEM_DB[id]; if (it && it.slot === sl && !id.includes('~') && !it.r467shop) { let t = 0; try { t = f.tierOfId(id); } catch (e) {} if (t === 2 && !(f.XIAN && f.XIAN[id])) { base = id; break; } } }
    if (!base) return null; used.add(base);
    const pool = (f.POOL2 && f.POOL2[sl]) || [], keys = WANT[sl].filter(k => pool.includes(k)); for (const k of pool) if (keys.length < 4 && !keys.includes(k)) keys.push(k);
    const lines = keys.slice(0, 4).map(k => { const a = f.valOf(k, 2); return [k, a ? +((a[0] + a[2]) / 2).toFixed(a[2] < 1 ? 3 : 0) : 1]; });
    const id = f.newInst(base, lines, 1, null); try { window.CRAFT && CRAFT.setRefine(id, 2); } catch (e) {} return id; }
  function gear() { const h = S.hero; h.bag = h.bag || {}; h.equip = h.equip || {}; h.gems = h.gems || {}; const used = new Set();
    for (const sl of SLOTS) { const id = purple(sl, used); if (!id) continue; const old = h.equip[sl]; if (old && ITEM_DB[old]) { try { applyItemStats(old, -1); } catch (e) {} }
      h.equip[sl] = id; try { applyItemStats(id, 1); } catch (e) {} h.gems[id] = [GEARFUSE.presetOrb('jin', 3, sl)]; }
    for (const k of ['yunting', 'linxue']) { const e = window.allyEqOf ? allyEqOf(k) : null; if (!e) continue; for (const sl of SLOTS) { const id = purple(sl, used); if (id) { e[sl] = id; h.gems[id] = [GEARFUSE.presetOrb('jin', 3, sl)]; } } }
    try { const f = window.GEARFUSE; f && f.heroSync && f.heroSync(); } catch (e) {}
    h.hp = h.maxhp; h.mp = h.maxmp; }
  // ---- 「初入仙途」直接到演武广场 ----
  window.R553_START = async function () {
    const F = S.flags = S.flags || {};
    Object.assign(F, { hs_impact: 1, hs_meet: 1, ch1_free: 1, ch2_roam: 1, r502_hint: 1, r502_met: 1, first_art: 1, qingxiao: 1, tw_teaser_1: 1, tw_teaser_2: 1, tw_teaser_3: 1, tw_teaser_4: 1, tw_teaser_5: 1, tw_teaser_6: 1 });
    try { localStorage.setItem('gx_r473_inner', '1'); } catch (e) {}
    S.party = ['yunting', 'linxue'];
    const h = S.hero; for (let i = 0; i < 40 && h.lv < 16; i++) gainExp(expNeed(h.lv));
    h.skills = ['dianxing', 'pojun', 'tanlang', 'xingluo', 'jueying', 'huti', 'juling']; h.sword = true;
    try { gear(); } catch (e) { console.warn('R553 gear', e); }
    S.started = true; S.hud = true; S.fade = 0; world.locked = false;
    const st = P(2400, 1760); tileSetMap('tj_front', st[0], st[1], 'up'); S.scene = drawMap;
    await new Promise(() => {});   // 之后就是自由走动（part1 不再往下走）
  };
  if (typeof part1 === 'function') part1 = window.R553_START;
})();
