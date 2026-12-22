// ================= FB1223 · 能翻的东西都亮一点（作者 12-22 23:26 反馈第 3 条）=================
// 作者：「这种发光代表有东西探索非常好，这个可以遍布整个游戏……有这种淡淡发光的都说明可以去探索一下」
// 野外的树、草丛、山石和一部分屋里的柜子（r426_search.js）、能摇的树（r964）早就亮着；这里把剩下的补齐，用同一种光（R426.glow）：
//   · 屋里能翻的衣柜、书桌、行李架、博古架……（r230_search.js）：没翻过的亮，翻过的不亮；
//   · 原来一处能摸的都没有的户外图（后山、弟子院、藏经阁外院、集市、天剑山门、云阶松径、落星坡、城主府、女娲秘境、伏牛镇……）：从图上现成的树、灌木、山石、柴垛里挑几处补上，摸法、掉落、多久再长都走 r426 那一套；万妖塔里有自己的宝箱机关，不加。
//   · 旧书架这类「翻找」点（r316 藏经阁的竹简架）、挖藏宝那几处照旧自己画。
// 只画屏幕里看得见的，一屏最多十二处；对话、剧情里不画。关掉：网址加 ?glow1223off
(() => {
  'use strict';
  if (window.GLOW1223 || new URLSearchParams(location.search).has('glow1223off') || !window.R426 || typeof R426.glow !== 'function' || typeof tileAmbientHigh !== 'function') return;
  const F = () => S.flags || {};
  let map = null, L = [], t0 = 0;
  function collect() {
    L = []; let i = 0;
    for (const a of world.actors || []) { const n = a.npc; if (!n) continue;
      if (n.r230 && window.R230S) L.push({ x: a.x, y: a.y - 30, w: 96, h: 116, kind: 'furn', i: i++, on: () => !a.hiddenGone && !R230S.done(n.r230) });
      else if (n.fb1glow) L.push({ x: a.x, y: a.y, w: n.fb1glow.w || 70, h: n.fb1glow.h || 80, kind: 'bush', i: i++, on: n.fb1glow.on || (() => true) }); }
  }
  // ---------- 一处都没有的户外图：补几处 ----------
  const SKIP = /^(wyt|tj_life_(hall|e|w)|qy_(shelter|defense)|m_nw_temple|xt_dyeyard|ml_|r6\d\d_)/, NO = /wall|lamp|lantern|pillar|column|post|rail|door|window|strip|border|canopy|screen|banner|flag|gate|house|hall|store|stall|seat|stool|tent|lion|wolf|statue|robe|chain|crystal|shard|core|castle|台|栏|亭|旗|灯|塔|门|墙|弟子|仙鹤|星旋|灵草|灵晶|草光|箱|碑|柱|阶|口|虎|龙|雀|武|剑/i;
  const KIND = [['tree', /tree|pine|birch|maple|camphor|osmanthus|scholar|cypress|willow|ginkgo|redwood|rowan|albizia|magnolia|plum|peach|bamboo|fir\b|松|竹|柏|杨|梅|银杏|桃/i], ['rock', /rock|boulder|stump|mushroom|cliff|logs?\b|woodpile|firewood|junk|岩|石|峰/i], ['bush', /shrub|bush|fern|grass|reed|hedge|bloom|flower|weeds|scrub|orchid|iris|herbs|草|花|蕨|灌|茅/i]];
  // 这三张图的草木没有名字，照画面量的位置（整图坐标：脚底 x, y, 宽, 高, 种类）；走不到跟前的下面会自己去掉
  const HAND = { tj_life_yard: [[300, 795, 150, 60, 'bush'], [2120, 790, 150, 60, 'bush'], [2150, 1145, 130, 90, 'bush'], [285, 1270, 150, 110, 'bush'], [885, 1455, 140, 60, 'bush'], [1490, 1455, 120, 60, 'bush']], tj_life_garden: [[165, 790, 150, 100, 'bush'], [2235, 790, 150, 100, 'bush'], [165, 1210, 150, 90, 'bush'], [2235, 1240, 150, 90, 'bush']], tj_yj_b: [[1141, 498, 150, 130, 'tree'], [1383, 769, 150, 100, 'bush'], [1121, 925, 130, 90, 'bush']], tj_yj_c: [[2203, 495, 180, 90, 'bush'], [2303, 737, 150, 120, 'tree']] };
  const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function more() {
    const m = world.mapName, M = TMAPS[m], T = world.map && world.map.T; if (!M || !T || M._fb1more || M.indoor || SKIP.test(m) || !world.player) return;
    const old = R426.SP[m]; if (!old) return; if (old.some(p => !p.hidden)) { M._fb1more = 1; return; }
    let src = (T.objs || []).filter(o => !o.flat && o.w > 34 && o.h > 34 && o.w < 520 && o.h < 520).map(o => { const n = [o.n, o.name, o.id, o.img_id, o.img].filter(q => typeof q === 'string').join(' '); const k = NO.test(n) ? null : (KIND.find(q => q[1].test(n)) || [])[0]; return k && { x: o.x + o.w / 2, y: o.sy != null && o.sy > o.y ? o.sy : o.y + o.h, w: o.w, h: o.h, kind: k, key: n + Math.round(o.x) }; }).filter(Boolean);
    if (m === 'tj_life_court' && window.R986 && R986.PL) src = R986.PL.map(p => ({ x: p.x + p.w / 2, y: p.y + p.h - 14, w: p.w, h: p.h, kind: 'tree', key: 'pl' + p.x }));
    if (HAND[m]) src = HAND[m].map(([x, y, w, h, kind]) => ({ x, y, w, h, kind, key: 'h' + x }));
    if (src.length < (HAND[m] ? 1 : 2)) { if ((M._fb1try = (M._fb1try || 0) + 1) > 6) M._fb1more = 1; return; }   // 素材包还没到，过一会再来
    M._fb1more = 1;
    // 从叶孤星脚下走得到的格子
    const cs = T.cs || CS, seen = new Set(), q = [cellOf(world.player.x, world.player.y)], id = (c, r) => r * 4096 + c; seen.add(id(...q[0]));
    for (let i = 0; i < q.length && i < 160000; i++) { const [c, r] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = id(c + a, r + b); if (!seen.has(k) && walkable(T, c + a, r + b)) { seen.add(k); q.push([c + a, r + b]); } } }
    const reach = (x, y) => { for (let dy = HAND[m] ? -96 : 12; dy <= 84; dy += 12) for (let dx = -36; dx <= 36; dx += 18) if (seen.has(id(Math.floor((x + dx) / cs), Math.floor((y + dy) / cs)))) return true; return false; };
    const av = []; for (const a of world.actors || []) if (a.npc && !a.npc.r426) av.push([a.x, a.y, 130]); for (const c of world.chests || []) av.push([(c.c + .5) * 64, (c.r + 1) * 64, 150]);
    for (const e of [].concat(M.exits || [], M.doors || [], T.doors || [])) { const p = e.spotAt || (e.x != null && e.w != null ? [(e.x + e.w / 2) * cs, (e.y + (e.h || 1) / 2) * cs] : null); if (p) av.push([p[0], p[1], HAND[m] ? 130 : 190]); }
    const cand = src.filter(o => o.x > 60 && o.y > 120 && o.x < T.mw - 60 && o.y < T.mh - 20 && reach(o.x, o.y) && !av.some(v => Math.hypot(v[0] - o.x, v[1] - o.y) < v[2])).sort((a, b) => hash(m + a.key) - hash(m + b.key));
    const n = Math.max(3, Math.min(8, Math.round(T.mw * T.mh / 1600000))), out = []; for (const o of cand) { if (out.length >= n) break; if (out.some(p => Math.hypot(p.x - o.x, p.y - o.y) < 340)) continue; o.i = old.length + out.length; delete o.key; out.push(o); }
    M.npcs = M.npcs || [];
    for (const p of out) { old.push(p); const N = { key: 'none', c: p.x / 64 - .5, r: p.y / 64 - .8, name: '摸索', hidden: true, noLabel: true, h: Math.max(70, Math.min(170, p.h * .7)), wander: false, r426: p, talk: () => {} }; M.npcs.push(N);
      const a = addActor('none', p.x, p.y, N.name, '#c9a86a'); a.npc = N; a.h = N.h; a.hidden = true; }
  }
  tileAmbientHigh = (o => function () { const r = o.apply(this, arguments);
    try {
      const now = performance.now(); if (map !== world.map || now - t0 > 2000) { map = world.map; t0 = now; collect(); if (!battle && !world.locked && S.scene === drawMap) more(); }
      if (!L.length || battle || S.hud === false) return r;
      const c = world.cam || { x: 0, y: 0 }, z = VZ(), t = now / 1000; let n = 0; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const p of L) { if (p.x < c.x - 60 || p.x > c.x + W / z + 60 || p.y < c.y - 40 || p.y > c.y + H / z + 160 || !p.on()) continue; R426.glow(p, t); if (++n >= 12) break; }
      ctx.restore();
    } catch (e) {} return r; })(tileAmbientHigh);
  window.GLOW1223 = { collect, more, get list() { return L; } };
})();
