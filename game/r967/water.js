// ================= R967 · 药圃与灵泉：水渠、灵泉、飞瀑流起来（作者 12-22：「花圃沟渠的水为什么不能流动啊……做成流动型的」）=================
// 水的颜色和纹理全部取自这张图原来画好的水（日、夜各一套），只是让它动：
//   · 两条水渠：水从灵泉两侧出来，沿渠往下、拐弯、再往下，两边对称；桥、石墩、台阶、花都压在水上面，不会被水盖住。
//   · 灵泉池面：细纹慢慢往外漾；池前两道水阶往下淌；四道飞瀑往下落，落水处水花一胀一收。
// 坐标 = 底图像素 = 世界坐标（2400×1640）。只画镜头里看得见的部分，每秒最多更新 30 次。
// 关掉：网址加 ?water967off
(function () {
  'use strict';
  if (/[?&]water967off\b/.test(location.search) || typeof tileAmbientLow !== 'function') return;
  const MAP = 'tj_life_garden', DIR = 'r967/', V = '?v=1', IM = {};
  const im = f => { let o = IM[f]; if (!o) { o = IM[f] = new Image(); o.src = DIR + f + '.webp' + V; } return o.complete && o.naturalWidth ? o : null; };
  // [x, y, w, h, 方向]
  const HALF = [[780, 503, 30, 226, 'd'], [618, 898, 154, 24, 'l'], [581, 924, 30, 254, 'd'], [618, 1180, 154, 26, 'r'], [780, 1206, 30, 236, 'd']];
  const CAN = [
    { box: [570, 505, 250, 945], mask: 'canL', seg: HALF },
    { box: [1580, 505, 250, 945], mask: 'canR', seg: HALF.map(([x, y, w, h, d]) => [2400 - x - w, y, w, h, d === 'l' ? 'r' : d === 'r' ? 'l' : 'd']) }];
  const POOL = [818, 180, 764, 430], FALL = [[1060, 262, 58, 62], [1166, 250, 76, 78], [1290, 262, 52, 62], [1184, 188, 34, 56]];
  const VC = 46, VF = 96;                      // 渠水、飞瀑每秒走多少像素
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const C = {}; let last = 0, lastN = null;
  // 把首尾相接的长条铺进一段渠里，顺水流方向一直走
  function seg(g, S, t, v, h) { const [x, y, w, hh, d] = S;
    g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip();
    if (d === 'd') { const L = v.height; let o = (t * VC + x * .7) % L; for (let yy = y - L + o; yy < y + hh; yy += L) g.drawImage(v, x, yy, w, L); }
    else { const L = h.width, dir = d === 'r' ? 1 : -1; let o = ((dir * t * VC) % L + L) % L; for (let xx = x - L + o; xx < x + w; xx += L) g.drawImage(h, xx, y, L, hh); }
    g.restore(); }
  function canal(K, t, n) { const v = im('v' + n), h = im('h' + n), m = im(K.mask); if (!v || !h || !m) return null;
    const [bx, by, bw, bh] = K.box, c = C[K.mask] || (C[K.mask] = mkc(bw, bh)), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, bw, bh); g.translate(-bx, -by);
    for (const S of K.seg) seg(g, S, t, v, h);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return c; }
  function tile(g, d, ox, oy, w, h, s) { const W = d.width * s, H = d.height * s; ox = (ox % W + W) % W; oy = (oy % H + H) % H;
    for (let y = oy - H; y < h; y += H) for (let x = ox - W; x < w; x += W) g.drawImage(d, x, y, W, H); }
  function pool(t, n) { const low = im('low' + n), det = im('det' + n), m = im('pool'); if (!low || !det || !m) return null;
    const [, , w, h] = POOL, c = C.pool || (C.pool = mkc(w, h)), g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.drawImage(low, 0, 0, w, h);
    g.globalCompositeOperation = 'hard-light';
    tile(g, det, 10 * Math.sin(t * .35), t * 9, w, h, 1);                        // 主纹：从瀑下往外漾
    g.globalAlpha = .55; tile(g, det, 90 + t * 6, 40 + t * 15 + 5 * Math.sin(t * .6), w, h, 1.35);   // 第二层走得快一点，两层交错就有波光
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return c; }
  // 池前两道水阶：台阶的画保留，只让水光顺着台阶往下淌（中灰 = 不变，叠上去时用 hard-light）
  const STEP = [960, 500, 484, 112];
  function steps(t, n) { const det = im('det' + n), m = im('steps'); if (!det || !m) return null;
    const [, , w, h] = STEP, c = C.steps || (C.steps = mkc(w, h)), g = c.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); tile(g, det, 30, t * 40, w, h, .8);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return c; }
  function falls(t, n) { const f = im('fall' + n), m = im('falls'); if (!f || !m) return null;
    const [px, py, w, h] = POOL, c = C.falls || (C.falls = mkc(w, h)), g = c.getContext('2d'), L = f.height * 1.7;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    FALL.forEach(([x, y, fw, fh], i) => { g.save(); g.beginPath(); g.rect(x - px, y - py, fw, fh); g.clip();
      const o = (t * VF + i * 13) % L; for (let yy = y - py - L + o; yy < y - py + fh; yy += L) g.drawImage(f, x - px, yy, fw, L + .5); g.restore(); });
    g.globalCompositeOperation = 'destination-in'; g.drawImage(m, 0, 0); return c; }
  // 落水处的水花：几圈细沫往外散
  function splash(t, night) { ctx.save(); ctx.lineCap = 'round';
    for (const [x, y, w, h] of FALL.slice(0, 3)) { const cx = x + w / 2, cy = y + h + 4;
      for (let k = 0; k < 3; k++) { const u = (t * .8 + k / 3 + x * .01) % 1; ctx.strokeStyle = night ? 'rgba(170,225,240,1)' : 'rgba(235,255,252,1)'; ctx.globalAlpha = .34 * Math.sin(u * Math.PI); ctx.lineWidth = 1.8 - u;
        ctx.beginPath(); ctx.ellipse(cx, cy + u * 7, w * (.42 + u * .55), 5 + u * 10, 0, .15, Math.PI - .15); ctx.stroke(); } }
    ctx.restore(); }
  const isN = () => { try { const g = IMG['l1219_' + MAP]; return g && /gardenN/.test(g.src || '') ? 'N' : 'D'; } catch (e) { return 'D'; } };
  const S2 = {};
  tileAmbientLow = (orig => function (T, cam, now) {
    const r = orig.apply(this, arguments);
    try {
      if (world && world.mapName === MAP) {
        const t = performance.now() / 1000, n = isN();
        if (t - last > .031 || n !== lastN) { last = t; lastN = n; S2.L = canal(CAN[0], t, n); S2.R = canal(CAN[1], t, n); S2.P = pool(t, n); S2.F = falls(t, n); S2.S = steps(t, n); }
        if (S2.P) ctx.drawImage(S2.P, POOL[0], POOL[1]);
        if (S2.S) { ctx.save(); ctx.globalCompositeOperation = 'hard-light'; ctx.drawImage(S2.S, STEP[0], STEP[1]); ctx.restore(); }
        if (S2.F) { ctx.drawImage(S2.F, POOL[0], POOL[1]); splash(t, n === 'N'); }
        if (S2.L) ctx.drawImage(S2.L, CAN[0].box[0], CAN[0].box[1]);
        if (S2.R) ctx.drawImage(S2.R, CAN[1].box[0], CAN[1].box[1]);
      }
    } catch (e) { if (!S2.e) { S2.e = 1; console.warn('r967', e); } }
    return r;
  })(tileAmbientLow);
  window.R967 = { CAN, POOL, FALL };
})();
