// ================= 12-23 · 小地图 / M 大地图修整（作者 12-23 00:01 第 3 条「很多小地图都太模糊」）=================
// 清晰度本身在 index.html 的 thumb / thumbHi（按屏幕实际像素画）。这里补三类单靠放大修不好的：
//  ① 伏牛镇十一张：缩略图原来拿 768 宽的小预览顶着，放大必糊 → 另出一套 1680 的（r1223map/pv/），只在开大地图时才下。
//  ② 万宝谷两张：会动的人、石门、光层是一整张帧图，小地图把整张帧图压进去，变成一块块黑 → 只画第一帧，光层不画。
//     万妖塔 3–6 层最里那张：首领位置上糊着一小张迷宫图 → 不画。
//  ③ 外门弟子院一带：屋里的床桌、花圃是另一套画法，小地图上是空地板 → 补画上去。
(function () {
  'use strict';
  const BG = {};
  window.MM_HIBG = id => { if (!/^r718_/.test(id)) return null; let o = BG[id]; if (!o) { o = BG[id] = new Image(); o.src = 'r1223map/pv/' + id + '.webp?v=1'; } return o.complete && o.naturalWidth ? o : 'wait'; };
  if (window.R846Memory) R846Memory.onLeave(() => { for (const k in BG) { R846Memory.drop(BG[k]); delete BG[k]; } });
  window.MM_OBJ = (x, o, s, X0) => {
    if (/_boss_pic$/.test(o.uid || '')) return true;
    if (!o.r704) return false; if (o.scr) return true;
    const c = o.clip && window.R704 && R704.CLIP && R704.CLIP[o.clip], im = IMG[o.img]; if (!c || !im) return false;
    x.drawImage(im, 0, 0, c[0], c[1], (o.x - X0) * s, o.y * s, o.w * s, o.h * s); return true;
  };
  const L = window.LIFE1219, K = window.L933; if (!L || !K) return;
  const X = window.MM_EXTRA = window.MM_EXTRA || {};
  for (const id of Object.keys(K.META)) if (!X[id]) X[id] = (x, s) => {
    const M = L.MAPS[id]; if (!M) return; const n = !!(window.TOD && TOD() === 'night'), C = K.mix(id, L.compose(M.s, 12, 0, n), n);
    for (const it of C.items.filter(i => i.k === 'L').sort((a, b) => (a.sy || a.y) - (b.sy || b.y))) K.draw(x, it, M.U * s, 0);
  };
  // 摆件图是进图后才下的：到齐以后重画一次
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments);
    if (K.META[name]) for (const t of [2500, 7000]) setTimeout(() => { try { if (world.mapName === name) MM_CLEAR(name); } catch (e) {} }, t); return r; })(tileSetMap);
})();
