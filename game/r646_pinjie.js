// R646 测试版专用：拼接法新室内（Codex R644 拼接样稿）接入
// 作者 12-09：游戏室内必须是拼接法（地面一层 + 每件家具单独立件、按脚底线前后遮挡），不能用整张概念图。
// 每张图的素材在 r646/<地图名>/：ground.webp（地面+墙+窗+地上光斑）、p/*.webp 立件 + props.json（x,y,w,h,foot_y,flat,wall）、
// light.webp（窗格光束 / 灯笼光晕，overlay 叠在最上层）、mask.png（白可走黑挡）。
// 接法：替换该图 baked 的地面、物件、碰撞格；NPC / 调查点若落进家具里，挪到最近的空地。出口不动。
(function () {
  if (typeof TMAPS === 'undefined') return;
  const MAPS = ['lin_study', 'qy_house'];
  const V = '?v=1';
  const load = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  async function prep(m) {
    const d = TMAPS[m]; if (!d || !d.baked) return;
    const base = 'r646/' + m + '/';
    let P; try { P = await (await fetch(base + 'props.json' + V)).json(); } catch (e) { return; }
    const [g, l, mk] = await Promise.all([load(base + 'ground.webp' + V), load(base + 'light.webp' + V), load(base + 'mask.png' + V)]);
    if (!g || !mk) return;
    const ims = await Promise.all(P.map(p => load(base + p.file + V)));
    IMG['r646g_' + m] = g; if (l) IMG['r646l_' + m] = l;
    const objs = [];
    P.forEach((p, i) => { if (!ims[i]) return; const k = 'r646_' + m + '_' + i; IMG[k] = ims[i];
      objs.push({ id: k, uid: k, bk: true, img: k, x: p.x, y: p.y, w: p.w, h: p.h, sy: p.wall ? -5e8 + p.foot_y : p.foot_y, flat: !!(p.flat || p.wall), flip: false, r646: 1 }); });
    if (l) objs.push({ id: 'r646l_' + m, uid: 'r646l_' + m, bk: true, img: 'r646l_' + m, x: 0, y: 0, w: g.width, h: g.height, sy: 1e9, flat: false, flip: false, r646light: 1 });
    // 碰撞：mask 按格取样，一格里黑的多就挡
    const B = d.baked, cs = B.cs || 8, cols = Math.ceil(g.width / cs), rows = Math.ceil(g.height / cs);
    const cv = document.createElement('canvas'); cv.width = g.width; cv.height = g.height; const cx = cv.getContext('2d'); cx.drawImage(mk, 0, 0, g.width, g.height);
    const px = cx.getImageData(0, 0, g.width, g.height).data; let bl = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let dark = 0, n = 0;
      for (let y = r * cs + 1; y < Math.min(g.height, (r + 1) * cs); y += 3) for (let x = c * cs + 1; x < Math.min(g.width, (c + 1) * cs); x += 3) { n++; if (px[(y * g.width + x) * 4] < 128) dark++; }
      bl += dark * 2 > n ? '1' : '0'; }
    // 出口格保持能走
    const arr = bl.split('');
    for (const e of d.exits || []) for (let r = e.y; r < e.y + (e.h || 1); r++) for (let c = e.x; c < e.x + (e.w || 1); c++) if (r >= 0 && r < rows && c >= 0 && c < cols) arr[r * cols + c] = '0';
    bl = arr.join('');
    d.baked = Object.assign({}, B, { ground: 'r646g_' + m, w: g.width, h: g.height, cs, cols, rows, blocked: bl, objs });
    d._r646 = 1;
    // NPC / 调查点落进家具：挪到最近的空地（地图格 64px，c/r 是 64 格坐标）
    const free = (X, Y) => { const c = Math.floor(X / cs), r = Math.floor(Y / cs); return c >= 0 && r >= 0 && c < cols && r < rows && bl[r * cols + c] === '0'; };
    const near = (X, Y) => { if (free(X, Y)) return [X, Y]; for (let rad = cs; rad < 400; rad += cs) for (let a = 0; a < 16; a++) { const x = X + Math.cos(a / 16 * Math.PI * 2) * rad, y = Y + Math.sin(a / 16 * Math.PI * 2) * rad; if (free(x, y)) return [x, y]; } return [X, Y]; };
    for (const n of d.npcs || []) { if (typeof n.c !== 'number') continue; const X = (n.c + .5) * 64, Y = (n.r + .8) * 64, [x, y] = near(X, Y); n.c = x / 64 - .5; n.r = y / 64 - .8; }
    if (Array.isArray(d.start)) { const [x, y] = near((d.start[0] + .5) * 64, (d.start[1] + .8) * 64); d.start = [x / 64 - .5, y / 64 - .8]; }
  }
  // 光层用 overlay 叠加
  if (typeof drawBaked === 'function') drawBaked = (o => function (ob, now) {
    if (ob && ob.r646light) { const im = IMG[ob.img]; if (!im) return; ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(im, ob.x, ob.y, ob.w, ob.h); ctx.restore(); return; }
    return o.apply(this, arguments);
  })(drawBaked);
  window.R646 = { MAPS, ready: Promise.all(MAPS.map(m => prep(m).catch(e => console.warn('R646', m, e)))) };
})();
