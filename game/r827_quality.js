// R827 · 品质外框。三套 8×8 透明图集，光晕、火星和星芒都在原画序列内。
(() => {
  'use strict';
  const size = 192;
  function load(src) {
    const im = new Image();
    im.src = src;
    window.IMG_GUARD?.bump(im);
    return im;
  }
  const frames = [0, 1, 2].map(i => load('r467/frame_' + i + '.webp?v=1'));
  const cycles = {3:4200, 5:3000, 6:2400};
  for (const [g, name] of [[3,'purple'], [5,'red'], [6,'gold']])
    frames[g] = load('r827/' + name + '.webp?v=82701');

  // 老存档与炼器仍按原编号计算。旧橙档沿用紫框，红、金仍为 5、6。
  function grade(id) {
    const it = ITEM_DB[id];
    // 作者 12-21：珍稀材料也套金光框（同金装的动态金框）。
    // 作者 12-22：料分三等——金框（首领核心）、蓝框（次一等）、无框（小怪掉）
    if (!it?.slot) { const q = it?.mat && window.CRAFT?.MAT?.[id]?.q; return q === 'gold' ? 6 : q === 'blue' ? 2 : -1; }
    const g = GEARFUSE.gradeOf(id);
    return g === 4 ? 3 : g;
  }

  function draw(id, x, y, w, h, panel = false) {
    const g = grade(id), im = frames[g];
    if (!im?.naturalWidth || !im.complete) return;
    const i = cycles[g] ? Math.floor(performance.now() % cycles[g] * 64 / cycles[g]) : 0;
    const u = (i % 8) * size, v = (i >> 3) * size;
    // 小格只提交一张图。动态框的边线距图块边缘 24px，外侧留给光晕。
    const pad = g < 3 ? 5 : 24;
    if (!panel) {
      const bleed = w * pad / (size - 2 * pad);
      ctx.drawImage(im, u, v, size, size, x - bleed, y - bleed, w + 2*bleed, h + 2*bleed);
      return;
    }
    // 大框按九宫格拉伸四边，跳过透明中心，保留四角比例和文字留白。
    const edge = pad + (g < 3 ? 25 : 14);
    const scale = Math.min(g < 3 ? .66 : 1, w / 100, h / 100);
    const inset = (edge - pad) * scale, outer = pad * scale;
    const src = [0, edge, size - edge, size];
    const X = [x - outer, x + inset, x + w - inset, x + w + outer];
    const Y = [y - outer, y + inset, y + h - inset, y + h + outer];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      if (a === 1 && b === 1) continue;
      ctx.drawImage(im, u + src[a], v + src[b], src[a+1] - src[a], src[b+1] - src[b],
        X[a], Y[b], X[a+1] - X[a], Y[b+1] - Y[b]);
    }
  }
  function slot(id, cx, cy, side) {
    // R1240：装备外框换成 Codex 的乌木托盘（绿蓝紫红金），铺子、剑炉、合成、战利品、详情一处改全跟着换；没载到仍用旧框
    if (window.R1240MAT?.slot?.(id, cx, cy, side)) return;
    draw(id, cx - side/2, cy - side/2, side, side);
  }
  function detail(id, x, y, w, h) {
    draw(id, x + 2, y + 2, w - 4, h - 4, true);
  }
  // 放在图标、五行徽记、灵窍和数量下面。兼容单独取图的早期装备及昼夜轮。
  const icon = itemIcon;
  itemIcon = function(id, x, y, r) {
    if (r >= 11 && (ITEM_DB[id]?.slot || grade(id) === 6)) slot(id, x, y, r * 2.24);
    return icon.apply(this, arguments);
  };
  window.R827 = {slot, detail, grade, draw};
  if (window.GEAR_GLOW) GEAR_GLOW.box = (phase, x, y, w, h, id) => {
    if (phase === 1) detail(id, x, y, w, h);
  };
})();
