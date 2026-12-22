// R985 · 屋子比屏幕窄时，画面永远居中（作者 12-22 23:24：叶孤星居室「屏幕全部被移到左边去了」）
// 病根：剧情镜头（world.camFocus）和刚进图还没更新的那一下，都把横向夹在 0，屋子就贴到左边，对话期间地图不更新、一直歪着。
// 纵向：平时由 r1219height/view.js 的对话框避让管；剧情镜头开着时它不管，这里补上。
(() => {
  'use strict';
  if (window.R985_CAM || typeof tileDraw !== 'function' || typeof VZ !== 'function') return;
  const d0 = tileDraw;
  tileDraw = function () {
    try {
      const T = world.map && world.map.T, vw = W / VZ();
      if (T && T.mw && T.mw < vw - 1) { const x = (T.mw - vw) / 2; if (!world.cam) world.cam = { x, y: T.mh <= H / VZ() ? (T.mh - H / VZ()) / 2 : Math.max(0, Math.min(T.mh - H / VZ(), world.player.y - H / VZ() * .55)) }; else if (Math.abs(world.cam.x - x) > .5) world.cam.x = x;
        // 剧情镜头开着时 view.js 不管，叶孤星会被对话框整个盖住（他那张截图里只露出一点头发）：矮屋子一并往上让
        const p = world.player; if (world.camFocus && p && !p.hidden && S.scene === drawMap && typeof dialog !== 'undefined' && dialog && T.mh <= H / VZ() + 40) { const want = p.y - (H - 236) / VZ(); if (world.cam.y < want - .5) world.cam.y += Math.max(.5, (want - world.cam.y) * .25); } }
    } catch (e) {}
    return d0.apply(this, arguments);
  };
  window.R985_CAM = 1;
})();
