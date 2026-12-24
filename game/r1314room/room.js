// ================= R1314 · 屋子返工（12-25 终审单第五节）=================
// 悦来大堂：坐客放大以后每桌多挡一格，靠着桌子的书生往右让一让；阿焰家东厢：空着的半间添一块竹叶毯、一个书架、一盏落地灯、一盆蕨、墙上一幅山水；
// 巡城司大堂：通停尸房、牢房的两个法阵原来有一半在墙外，挪进屋里；城主府正堂：左右两条黑边接成窗墙和石板地，能走，四角摆盆竹。只动这几处。关掉：网址加 ?r1314roomoff
(() => {
  'use strict';
  if (window.R1314ROOM || typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || new URLSearchParams(location.search).has('r1314roomoff')) return;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const bk = m => { try { if (window.R283) R283.apply(m); } catch (e) {} return TMAPS[m] && TMAPS[m].baked && TMAPS[m].baked.blocked ? TMAPS[m].baked : null; };   // R283 的碰撞表是进图时才套、对不上原格子就不套：先让它套好，再在上面改
  const block = (B, x0, y0, x1, y1, v = '1') => { const c = B.cs, G = B.blocked.split(''); for (let r = Math.round(y0 / c); r < Math.round(y1 / c); r++) for (let q = Math.round(x0 / c); q < Math.round(x1 / c); q++) if (r >= 0 && q >= 0 && r < B.rows && q < B.cols) G[r * B.cols + q] = v; B.blocked = G.join(''); };
  // 悦来大堂六桌：[桌子中心 x, 脚底 y, 往上挡多高]；车夫那桌靠着南墙，桌后少挡一格，不然够不着他说话
  { const B = bk('qy_inn'); if (B) { for (const [x, y, h] of [[718, 725, 109], [1193, 728, 109], [721, 907, 109], [1187, 910, 109], [718, 1116, 84], [1188, 1120, 109]]) block(B, x - 91, y - h, x + 91, y);
    for (const n of TMAPS.qy_inn.npcs || []) if (n.name === '醉醺醺的书生') [n.c, n.r] = P(1346, 1000); } }
  // 城主府正堂：墙和地往两边接长到地图边上（图在 r1310floor），接出来的地也能走；四角各一盆竹；最下面两把客椅椅脚补挡
  { const B = bk('m_cy_council'); if (B) { block(B, 16, 336, 448, 1248, '0'); block(B, 1472, 336, 1904, 1248, '0'); for (const x of [706, 1219]) block(B, x - 46, 1100, x + 46, 1126);
    for (const [x, y] of [[262, 420], [1658, 420], [262, 1150], [1658, 1150]]) { B.objs.push({ id: 'r1314_cy_bamboo', uid: 'r1314_cy' + x + '_' + y, img: 'r1314_cy_bamboo', x: x - 80, y: y - 214, w: 160, h: 219, sy: y, flat: false, flip: x > 960, noBlock: true, noPre: true }); block(B, x - 40, y - 32, x + 40, y); } } }
  // 阿焰家东厢：[图, x, y, 宽, 高, 脚底, 贴地或贴墙]
  const ADD = [['x_scroll', 726, 52, 212, 141, -9, 1], ['x_rug', 330, 455, 340, 155, -8, 1], ['x_shelf', 822, 466, 152, 126, 592], ['x_lamp', 914, 228, 54, 144, 372], ['x_fern', 14, 535, 81, 105, 640]];
  { const B = bk('dx_east'); if (B && B.objs) { for (const [f, x, y, w, h, sy, fl] of ADD) B.objs.push({ id: 'r1314_' + f, uid: 'r1314_' + f, img: 'r1314_' + f, x, y, w, h, sy, flat: !!fl, flip: false, noBlock: true, noPre: true });
    block(B, 824, 560, 976, 592); block(B, 916, 352, 968, 376); block(B, 24, 612, 88, 640); } }
  const PIC = { dx_east: ADD.map(q => [q[0], 'r347/']), m_cy_council: [['cy_bamboo', 'r1314room/']] };
  const pics = m => { for (const [f, dir] of PIC[m]) { const k = 'r1314_' + f; if (IMG[k]) continue; const im = new Image(); im.onload = () => { IMG[k] = im; }; im.src = dir + f + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } };
  // 巡城司大堂两个侧门：[门中心 x, y, 半宽, 半高, 法阵 x, 回来站哪里 x]
  const SIDE = { ml_morgue: [40, 402, 26, 36, 58, 112], ml_jail: [960, 537, 26, 34, 942, 888] };
  const Y = TMAPS.ml_yamen; if (Y) for (const to in SIDE) { const [x, y, rw, rh, sx, ax] = SIDE[to];
    for (const d of Y.doors || []) if (d.to === to) Object.assign(d, { x, y, rw, rh, spotAt: [sx, y], __rug: [sx, y] });
    const T = TMAPS[to]; if (T) for (const e of [].concat(T.exits || [], T.doors || [])) if (e.to === 'ml_yamen') e.at = P(ax, y); }
  tileSetMap = (o => function (m) { try { if (PIC[m]) pics(m); } catch (e) {} return o.apply(this, arguments); })(tileSetMap);
  window.R1314ROOM = { ADD, SIDE };
})();
