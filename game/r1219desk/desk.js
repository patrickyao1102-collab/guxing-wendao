// R1219 · 叶孤星居室（tj_room）书案 / 椅子按人物比例缩小 + 衣柜换回原来的青绿竹纹衣柜
// 作者 12-19：「桌子会不会过于大了」——书案 264×158（比叶孤星高出一倍多），椅子 73×83（椅背快到人胸口）。
//   书案连桌上物件按 0.75 缩（198×119；12-19 作者看了 0.56 版说「太小、太空」，调大），前沿（脚底 y=572）和中线（x=825）不动，
//   这样第一章「放残卷 → 星旋修复 → 盘膝突破（r873）」的站位 (824,615) 一点不用改；椅子按 0.8 缩，仍在书案正后方。
//   碰撞格跟着换：旧书案 / 椅子那一大块放开，新的只挡实际落地的那一块。
//   夜色乘色层（r777 night.webp）和光晕层里画着旧的大书案轮廓 → 只在内存里把那一块抹平（原文件不改）。
// 作者 12-19：「我原来的衣柜，你怎么给我换了这个臭东西」——R777 重绘居室时把 plain_cabinet 换成了红木牡丹柜（obj0.webp），
//   这里换回原来的 cx2 青绿竹纹对开门衣柜（bedroom_wardrobe_r6_180940），所有剧情阶段都一样；换装 / 踏云靴的发光提示（r134）用的就是这只。
(() => {
  'use strict';
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_room || /[?&]desk1219=0/.test(location.search)) return;
  const DESK = 'room-r6-study_desk-5', CHAIR = 'room-r6-study_chair-6', WARD = 'room-r6-wardrobe-2', WARD_IMG = 'cx2_bedroom_wardrobe_r6_180940';
  // R1219 青竹比例基准：居室人物放大到 ×1.3 后，0.75 的书案相对人物只剩 0.58（≈ 作者说「太小、太空」的 0.56 版），
  //   所以书案 / 椅子缩小关掉（= 原大，相对人物 0.77 ≈ 作者认可的 0.75 观感）；碰撞和夜色层也保持原样。衣柜换回照旧。
  //   想回到缩小版：网址加 ?desk075=1
  const D075 = /[?&]desk075=1/.test(location.search);
  const DS = D075 ? .75 : 1, AX = 825, AY = 572;   // 书案：以前沿中点为锚缩放
  const CS_ = D075 ? .8 : 1;                       // 椅子
  const SHRINK = DS !== 1 || CS_ !== 1;
  const W_BOX = { x: 896, y: 165.6, w: 150, h: 164.4, sy: 329, ax: 971, ay: 329 };   // 衣柜：原图 292×320 等比，右边、脚底对齐 R777 那只的位置
  const sc = (v, a, s) => a + (v - a) * s;
  function fixDesk(o) {
    if (!o || o._d1219) return; o._d1219 = 1; if (!SHRINK) return;
    const x1 = sc(o.x, AX, DS), y1 = sc(o.y, AY, DS);
    Object.assign(o, { x: x1, y: y1, w: o.w * DS, h: o.h * DS, sy: sc(o.sy || AY, AY, DS) });
    if (o.ax != null) o.ax = sc(o.ax, AX, DS); if (o.ay != null) o.ay = sc(o.ay, AY, DS);
  }
  function fixChair(o) {
    if (!o || o._d1219) return; o._d1219 = 1; if (!SHRINK) return;
    const bx = o.x + o.w / 2, by = o.y + o.h;                 // 椅子脚底中点 → 跟着书案挪，再按自己的比例缩
    const nx = sc(bx, AX, DS), ny = sc(by, AY, DS), w = o.w * CS_, h = o.h * CS_;
    Object.assign(o, { x: nx - w / 2, y: ny - h, w, h, sy: ny - 3 });
    if (o.ax != null) o.ax = nx; if (o.ay != null) o.ay = ny - 3;
  }
  function fixWard(o) { if (!o) return; Object.assign(o, W_BOX, { img: WARD_IMG, flip: false }); delete o.r777; delete o.src; delete o.match; o._d1219 = 1; }
  const byUid = (list, u) => (list || []).find(o => o.uid === u);
  // 原始数据先改一次（buildTileMap 从这里拷物件；r134 衣柜发光用的也是这只）
  const B = TMAPS.tj_room.baked;
  if (B && B.objs) { fixDesk(byUid(B.objs, DESK)); fixChair(byUid(B.objs, CHAIR)); const w = byUid(B.objs, WARD); if (w) fixWard(w); }

  // 碰撞（8px 格）：旧书案 / 椅子放开，新位置挡上
  const CLEAR = [[62, 72, 87, 118], [51, 57, 99, 108]];
  const BLOCK = [[64, 72, 91, 114], [55, 63, 99, 107]];
  function fixBlock(T) {
    if (!T || !T.block || T.block._d1219 || CS !== 8 || !SHRINK) return;
    for (const [r0, r1, c0, c1] of CLEAR) for (let r = r0; r <= r1; r++) if (T.block[r]) for (let c = c0; c <= c1; c++) T.block[r][c] = 0;
    for (const [r0, r1, c0, c1] of BLOCK) for (let r = r0; r <= r1; r++) if (T.block[r]) for (let c = c0; c <= c1; c++) T.block[r][c] = 1;
    try { T.block._d1219 = 1; } catch (e) {}
  }
  // 地图物件（R777 合并后的那份）：衣柜换回原图，书案 / 椅子保证是缩过的
  function fixObjs(T) {
    if (!T || !T.objs || T.objs._d1219) return;
    for (let i = 0; i < T.objs.length; i++) {
      const o = T.objs[i];
      if (o.uid === DESK || o.id === 'oil_desk') fixDesk(o);
      else if (o.uid === CHAIR) fixChair(o);
      else if (o.id === 'plain_cabinet' && (o.r777 || o.img !== WARD_IMG)) { const src = byUid(B && B.objs, WARD); const n = Object.assign({}, src || o, { bk: true }); fixWard(n); T.objs[i] = n; }
    }
    try { T.objs._d1219 = 1; } catch (e) {}
  }
  // R777 夜色层 / 光晕层里旧书案、旧牡丹柜的轮廓：内存里抹平（取四周颜色缩成几个像素再拉回去，地面只剩平滑的明暗）
  const SOFT = [[684, 360, 284, 222]], SOFT_W = [[888, 126, 160, 46]];
  function soften(b) {
    if (!b || b._d1219 || !b.images) return; b._d1219 = 1;
    for (const key of [b.night, b.glow]) {
      const im = b.images[key]; if (!im || !im.width) continue;
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
      const c = cv.getContext('2d'), sx = cv.width / b.w, sy = cv.height / b.h; c.drawImage(im, 0, 0);
      for (const [x, y, w, h] of key === b.glow ? (SHRINK ? SOFT : []) : (SHRINK ? SOFT.concat(SOFT_W) : SOFT_W)) {
        const sm = document.createElement('canvas'); sm.width = 4; sm.height = 3; const s = sm.getContext('2d'); s.imageSmoothingQuality = 'high';
        s.drawImage(im, x * sx, y * sy, w * sx, h * sy, 0, 0, 4, 3);
        c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        if (key === b.glow) { c.fillStyle = '#000'; c.fillRect(x * sx, y * sy, w * sx, h * sy); }
        else c.drawImage(sm, 0, 0, 4, 3, x * sx, y * sy, w * sx, h * sy);
        c.restore();
      }
      b.images[key] = cv;
    }
  }
  function tick() {
    try {
      if (world.mapName !== 'tj_room' || !world.map) return;
      const T = world.map.T; fixObjs(T); fixBlock(T);
      const b = window.R779Maps && R779Maps.get('tj_room'); if (b) soften(b);
    } catch (e) {}
  }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function () { const r = o.apply(this, arguments); tick(); return r; })(tileSetMap);
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (o => function () { tick(); return o.apply(this, arguments); })(tileAmbientLow);
  window.R1219DESK = { tick, DS, CS: CS_ };
})();
