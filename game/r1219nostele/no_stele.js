// 12-19 外院去碑 · 藏经阁外院（tj_scripture）
// 作者 12-19 实玩截图：「这些碑根本就没用，尬，取消」——外院左右两列白玉剑纹石碑（tj_memorial_stele ×6：左 3、右 3）。
// 改：① 从外院物件里去掉 6 块碑；② 碑脚下的碰撞格放开（每块 2 格，只放开原来碰撞是碑的那几格）；
//     ③ R777 夜色层 night.webp 是整图画死的夜景（里面也有这 6 块碑），只在内存里把碑的位置柔化掉，免得夜里留下淡淡的碑影。原文件不改。
// 武器架、藏经阁规告示牌、水缸、长青剑仙像、法阵、灯、栏杆等都不动。
(() => {
  'use strict';
  const ID = 'tj_scripture', STELE = 'tj_memorial_stele';
  // 6 块碑的世界坐标（x, y, w, h；脚底 y = y + h 附近）
  let RECTS = [];
  function strip() {
    try {
      const M = typeof TMAPS !== 'undefined' && TMAPS[ID]; const B = M && M.baked; if (!B || !B.objs) return;
      const src = typeof CXB2 !== 'undefined' && CXB2[ID];
      for (const L of [B.objs, src && src.objs]) {
        if (!Array.isArray(L)) continue;
        for (let i = L.length - 1; i >= 0; i--) if (L[i] && L[i].id === STELE) { if (L === B.objs || !RECTS.length) RECTS.push([L[i].x, L[i].y, L[i].w, L[i].h, L[i].sy || L[i].ay || L[i].y + L[i].h]); L.splice(i, 1); }
      }
      if (!RECTS.length) return;
      // 碑脚两格碰撞：碑底座那一行 + 上一行，只在碑的横向范围内
      for (const T of [B, src]) {
        if (!T || typeof T.blocked !== 'string' || T._r1219ns) continue;
        const b = T.blocked.split(''), cs = T.cs || 32, cols = T.cols;
        for (const [x, , w, , foot] of RECTS) {
          const c0 = Math.floor((x + 16) / cs), c1 = Math.floor((x + w - 16) / cs), r1 = Math.floor((foot - 1) / cs), r0 = r1 - 2;
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { const k = r * cols + c; if (b[k] === '1') b[k] = '0'; }
        }
        T.blocked = b.join(''); T._r1219ns = 1;
      }
    } catch (e) { console.warn('[外院去碑]', e); }
  }
  strip();
  // 夜色层：碑的位置用周围颜色柔化（同 r779_maps.js lights793 的做法），只改内存
  const done = new WeakSet();
  function softenNight() {
    try {
      const b = window.R779Maps && R779Maps.get && R779Maps.get(); if (!b || b.mapId !== ID || !b.images || done.has(b)) return;
      const im = b.images[b.night]; if (!im || !(im.naturalWidth || im.width)) return;
      done.add(b);
      const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d'), sx = W / b.w, sy = H / b.h; c.drawImage(im, 0, 0); c.scale(sx, sy);
      const rects = RECTS.length ? RECTS : [];
      for (const [x, y, w, h] of rects) {
        // 往外多取一圈，取样时用碑两侧的地面颜色
        const X = x - 26, Y = y - 10, Wd = w + 52, Hd = h + 24;
        const small = document.createElement('canvas'); small.width = 2; small.height = 6;
        const s = small.getContext('2d'); s.imageSmoothingQuality = 'high';
        // 左列取碑左侧那条地面，右列取碑右侧那条地面（不取碑本身），拉伸后左右自然过渡
        s.drawImage(im, X * sx, Y * sy, 22 * sx, Hd * sy, 0, 0, 1, 6);
        s.drawImage(im, (x + w + 4) * sx, Y * sy, 22 * sx, Hd * sy, 1, 0, 1, 6);
        c.save(); c.beginPath(); c.rect(X, Y, Wd, Hd); c.clip(); c.drawImage(small, X, Y, Wd, Hd); c.restore();
      }
      b.images[b.night] = cv;
    } catch (e) { console.warn('[外院去碑] night', e); }
  }
  if (typeof tileDraw === 'function') { const o = tileDraw; tileDraw = function () { if (world && world.mapName === ID) softenNight(); return o.apply(this, arguments); }; for (const k of Object.keys(o)) try { tileDraw[k] = o[k]; } catch (e) {} }
  if (typeof tileSetMap === 'function') { const o = tileSetMap; tileSetMap = function (name) { if (name === ID) strip(); return o.apply(this, arguments); }; for (const k of Object.keys(o)) try { tileSetMap[k] = o[k]; } catch (e) {} }
  window.R1219_NO_STELE = { rects: () => RECTS.slice() };
})();
