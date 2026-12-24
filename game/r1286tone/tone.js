// ================= R1286 · 地图调亮 =================
// 作者 12-23：「地图都要晴天明亮的感觉」；12-24 看过对照图：「调亮之后青阳镇可以」→ 先换青阳镇外三张（遁符落点、御兽战场、追鹏救援）：橄榄绿草地调成鲜绿、泥路提亮。
// 第二批（同一套调法，第四章以后的十张）：落云岭三张、苍月城南门和城主府、女娲秘境五张。灰石板、水、房子不动。
// 换的是 r1286tone/ 下的副本，原图没动。云阶松径和屋里那些还没点头，不在这里。关掉：网址加 ?r1286off
(() => {
  'use strict';
  if (window.R1286 || new URLSearchParams(location.search).has('r1286off')) return;
  const hit = k => /^(cx2\/g_(qy_(escape|defense|rescue)|ly_(ridge|midnorth|valley))|r107\/g_(cy_(gate|manor)|nw_(falls|temple|spring|creek|passage)))\.webp$/.test(k);
  // r107 那几张在线上可能按指纹取图（/_blob/…），一样换成副本
  const BLOB = { '6e45126aed82009b9d446405c635d212': 'cy_gate', '077dd98fd5292a8b6280656236952d49': 'cy_manor', '036c4d3efc1d6dc08bddc0f03992d92f': 'nw_falls', '511aa5e189f77b879cef64c1e9637b2a': 'nw_temple',
    'd91e4e902d4619fc08f54185599cf694': 'nw_spring', '2a2d69368c3be110b4d3bb7d96591cf7': 'nw_creek', '363a43a6df01679bfae12a77701eb5d5': 'nw_passage' };
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); if (!desc || !desc.set) return;
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) { try { const s = String(v), b = /^\/_blob\/([0-9a-f]{32})$/.exec(s); if (b && BLOB[b[1]]) v = 'r1286tone/r107/g_' + BLOB[b[1]] + '.webp'; else if (hit(s.split('?')[0])) v = 'r1286tone/' + s; } catch (e) {} return desc.set.call(this, v); } });
  // 绛荚、芦苇三张小图没抠干净，边上带一团发白的方块 → 换成抠净的（只在有它们的图里才下）
  const FIX = { r107_nsc_pod: 'nsc_pod', r107_nsc_reed: 'nsc_reed', r107_yyv_plant_reed: 'yyv_plant_reed' }, im = {}, t0 = {};
  if (typeof TMAPS !== 'undefined' && typeof IMG !== 'undefined') for (const M of Object.values(TMAPS)) if (M && M.r107 && M.baked) for (const o of M.baked.objs || []) { const old = o.img, n = FIX[old]; if (!n) continue; const k = 'r1286_' + n;
    if (!Object.getOwnPropertyDescriptor(IMG, k)) Object.defineProperty(IMG, k, { configurable: true, enumerable: false, set() {}, get() {
      if (!im[n]) { im[n] = new Image(); t0[n] = performance.now(); im[n].src = 'r1286tone/' + n + '.webp?v=1'; try { IMG_GUARD.bump(im[n]); } catch (e) {} }
      return im[n].complete && im[n].naturalWidth ? im[n] : performance.now() - t0[n] > 15000 ? IMG[old] : undefined; } });   // 十五秒还没下好就先用原来那张，不卡载入
    o.img = k; }
  window.R1286 = { hit };
})();
