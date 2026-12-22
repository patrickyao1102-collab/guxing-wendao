// ================= FB1223 · 能翻的东西都亮一点（作者 12-22 23:26 反馈第 3 条）=================
// 作者：「这种发光代表有东西探索非常好，这个可以遍布整个游戏……有这种淡淡发光的都说明可以去探索一下」
// 野外的树、草丛、山石和一部分屋里的柜子（r426_search.js）、能摇的树（r964）早就亮着；这里把剩下的补齐，用同一种光（R426.glow）：
//   · 屋里能翻的衣柜、书桌、行李架、博古架……（r230_search.js）：没翻过的亮，翻过的不亮；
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
  tileAmbientHigh = (o => function () { const r = o.apply(this, arguments);
    try {
      const now = performance.now(); if (map !== world.map || now - t0 > 2000) { map = world.map; t0 = now; collect(); }
      if (!L.length || battle || S.hud === false) return r;
      const c = world.cam || { x: 0, y: 0 }, z = VZ(), t = now / 1000; let n = 0; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const p of L) { if (p.x < c.x - 60 || p.x > c.x + W / z + 60 || p.y < c.y - 40 || p.y > c.y + H / z + 160 || !p.on()) continue; R426.glow(p, t); if (++n >= 12) break; }
      ctx.restore();
    } catch (e) {} return r; })(tileAmbientHigh);
  window.GLOW1223 = { collect, get list() { return L; } };
})();
