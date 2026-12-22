// R1004 · 火折子的图标（Codex R1013）：只登记图标，拿到时弹窗里用；它不进行囊
(function () { 'use strict';
  if (typeof ITEM_DB === 'undefined' || typeof itemIcon !== 'function') return; const ID = 'r1004_hzz', im = new Image(); im.src = 'r1004/huozhezi.webp?v=1';
  Object.defineProperty(ITEM_DB, ID, { enumerable: false, value: { name: '火折子', desc: '守阁弟子巡夜用的，一吹就着', price: 0, sell: 0 } });
  itemIcon = (o => function (id, x, y, r) { if (id !== ID) return o.apply(this, arguments); try { if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} if (im.complete && im.naturalWidth) ctx.drawImage(im, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2); })(itemIcon);
})();
