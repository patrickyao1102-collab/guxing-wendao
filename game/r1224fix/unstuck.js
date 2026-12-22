// 12-23 作者：「叶孤星进入女生宿舍以后会卡住，动不了」→ 总的保底：叶孤星落在站不了的地方、四周也挪不开时，自动挪到最近能走的地方。
// 只在能自由走动时管（剧情里摆位、对话、战斗都不碰）；要连着四次（约 1 秒）都动不了才挪，免得误伤贴墙走的情况。
(function () {
  'use strict';
  if (typeof canStand !== 'function' || typeof drawMap !== 'function') return;
  let n = 0, last = '';
  const DIR = [[8, 0], [-8, 0], [0, 8], [0, -8], [8, 8], [-8, 8], [8, -8], [-8, -8]];
  // 从 (x,y) 出发能走到多大一片（到 400 格就够，算「通」）
  function room(T, x, y) {
    const seen = new Set([x + ',' + y]), q = [[x, y]]; let k = 0;
    while (q.length && k < 400) { const [a, b] = q.pop(); k++; for (const [i, j] of DIR.slice(0, 4)) { const u = a + i, v = b + j, s = u + ',' + v; if (!seen.has(s) && canStand(T, u, v)) { seen.add(s); q.push([u, v]); } } }
    return k;
  }
  function nearest(T, x, y) {
    x = Math.max(0, Math.min(T.mw, x)); y = Math.max(0, Math.min(T.mh, y));
    const R = Math.hypot(T.mw, T.mh);
    for (let d = 8; d < R; d += d < 200 ? 12 : 24) { const m = Math.max(8, Math.ceil(d / 14)); for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2, u = Math.round(x + Math.cos(a) * d), v = Math.round(y + Math.sin(a) * d);
      if (u > 0 && v > 0 && u < T.mw && v < T.mh && canStand(T, u, v) && room(T, u, v) >= 400) return [u, v]; } }
    return null;
  }
  window.UNSTUCK = { nearest, hits: [] };
  setInterval(() => {
    try {
      const p = world && world.player, T = world && world.map && world.map.T;
      if (!p || !T || !T.mw || S.scene !== drawMap || world.locked || (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice) || (typeof battle !== 'undefined' && battle) || S.menu || p.hidden || world.camFocus) { n = 0; return; }
      if (canStand(T, p.x, p.y) || DIR.some(([a, b]) => canStand(T, p.x + a, p.y + b))) { n = 0; return; }
      const k = world.mapName + '|' + (p.x | 0) + '|' + (p.y | 0); n = k === last ? n + 1 : 1; last = k;
      if (n < 4) return; n = 0;
      const a = nearest(T, p.x, p.y); if (!a) return;
      UNSTUCK.hits.push(k + '>' + a); p.x = a[0]; p.y = a[1]; world.path = null; world.walkTarget = null;
    } catch (e) {}
  }, 250);
})();
