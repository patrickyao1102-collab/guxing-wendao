// ================= R1250 · 外门弟子院花草树木重拼（作者 12-23 09:17「花花草草还是不能动……还是有点糊」）=================
// 原来整张院子是一张图，树和花画死在里面，只能把图上那一小块扭一扭，幅度小、边上发虚；底图又只有 1 倍大，放到手机上糊。
// 现在按 Codex R936 的独立素材和坐标重拼：
//   ① 地面：不带花木的净底，1.5 倍清晰，切成 32 块，只载、只画看得见的几块（日夜各一套）；
//   ② 花木单独画：树根不动、树梢动，叶团另外再轻轻翻动；竹子整株弯。按脚底和人排前后，人走到后面会被挡住；
//   ④ 风（12-23 第二版，作者：「没感觉它会动」）：每隔五六秒一阵风从左往右扫过去，竹子、高枝弯下去再弹回来，花瓣竹叶被吹起来飘过路面，草面跟着亮一道；没风时轻轻晃。
//   ③ 屋顶、院墙、门楼、路牌这些压在花木前面的，另切一层照原样压回去；月门里的结界照旧。
// 走路的格子、出口、人物一概没动。关掉：网址加 ?r1250off（会退回原来那张整图的画法）
(() => {
  'use strict';
  const D = window.R1250YARD_DATA, ID = 'tj_life_court';
  if (window.R1250YARD || !D || new URLSearchParams(location.search).has('r1250off') || typeof TMAPS === 'undefined' || !TMAPS[ID] || !window.R986 || !R986.objs || typeof drawBaked !== 'function' || typeof drawGroundVis !== 'function') return;
  const ROOT = 'r1250yard/', V = '?v=2', MW = 6384, MH = 3080, S15 = 1.5, CW = 798, CH = 770, NX = 8, NY = 4, now = () => performance.now() / 1000;
  const night = () => { try { const s = LIFE1219.shi(); return s === '戌' || s === '子'; } catch (e) { return false; } };
  const here = () => typeof world !== 'undefined' && world && world.mapName === ID;
  const OPT = window.R1250OPT = Object.assign({ bmp: 1, leaf: 1, seg: 0, sweep: 1, lit: 1, petal: 1, plant: 1, front: 1 }, window.R1250OPT || {}), IW = im => im.naturalWidth || im.width, IH = im => im.naturalHeight || im.height;
  let live = false;   // 在这张图里才占内存
  const load = (f, cb) => { const o = { im: new Image(), ok: false }; const fin = () => { o.ok = true; cb && cb(o); }, done = () => { if (!OPT.bmp || typeof createImageBitmap !== 'function' || o.dead) return fin(); createImageBitmap(o.im).then(b => { if (o.dead) return b.close(); o.im = b; fin(); }, fin); }; o.im.onload = () => { if (o.im.decode) o.im.decode().then(done, done); else done(); }; o.im.onerror = () => { o.bad = 1; }; o.im.src = ROOT + f + V; return o; };

  const drop = o => { if (!o) return; o.dead = 1; o.im.onload = null; if (o.im.close) try { o.im.close(); } catch (e) {} };
  // ---------- ① 地面 ----------
  const TILE = new Map();
  const tile = (n, r, c) => { const k = (n ? 'N' : 'D') + r + c; let o = TILE.get(k); if (!o) { o = load('g/' + k + '.webp'); TILE.set(k, o); } return o; };
  const got = o => o && o.ok;
  function each(x0, y0, x1, y1, f) { const c0 = Math.max(0, Math.floor(x0 / CW)), c1 = Math.min(NX - 1, Math.floor(x1 / CW)), r0 = Math.max(0, Math.floor(y0 / CH)), r1 = Math.min(NY - 1, Math.floor(y1 / CH)); let all = true; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (f(r, c) === false) all = false; return all; }
  let M0 = null, tone = null, hold = 0;
  function ground(g, cam) {
    const z = VZ(), x0 = cam.x, y0 = cam.y, x1 = x0 + W / z, y1 = y0 + H / z, n = night(); M0 = null;
    if (tone !== n) { tone = n; hold = now(); cost = cnt = slow = 0; }
    const full = each(x0 - 2, y0 - 2, x1 + 2, y1 + 2, (r, c) => got(tile(n, r, c)));
    if (!full) { const w = g.naturalWidth || g.width, h = g.naturalHeight || g.height; if (w > 8) { const l = Math.max(0, x0 - 4), t = Math.max(0, y0 - 4), a = Math.min(MW, x1 + 4), b = Math.min(MH, y1 + 4); ctx.drawImage(g, l * w / MW, t * h / MH, (a - l) * w / MW, (b - t) * h / MH, l, t, a - l, b - t); } }
    each(x0 - 2, y0 - 2, x1 + 2, y1 + 2, (r, c) => { let o = TILE.get((n ? 'N' : 'D') + r + c); if (!got(o)) o = TILE.get((n ? 'D' : 'N') + r + c); if (got(o)) ctx.drawImage(o.im, c * CW, r * CH, IW(o.im) / S15, IH(o.im) / S15); });
    // 四周先载一圈；走远的、另一套时辰的丢掉
    each(x0 - 420, y0 - 300, x1 + 420, y1 + 300, (r, c) => { tile(n, r, c); });
    for (const [k, o] of TILE) { const r = +k[1], c = +k[2], far = c * CW > x1 + 900 || (c + 1) * CW < x0 - 900 || r * CH > y1 + 800 || (r + 1) * CH < y0 - 800, old = (k[0] === 'N') !== n; if (far || (old && full && now() - hold > 1)) { drop(o); TILE.delete(k); } }
    wind(now()); try { OPT.sweep && lv < 3 && sweep(cam); } catch (e) {}
    if (!(full && ready()) && now() - since < 9) window.__GPH = performance.now();   // 还没齐：载入画面先别撤，免得先闪一下没花没树的院子
  }
  drawGroundVis = (o => function (g, cam) { if (here() && g && !g.__r718) { wake(); return ground(g, cam); } return o.apply(this, arguments); })(drawGroundVis);

  // ---------- ② 花木图集：白天一张；夜里压一层月色；叶团另存一张，动的时候和树身错开 ----------
  let A = null, LF = null, F = {}, sheet = null, since = 0;
  const cells = D.cell, LH = Math.max(...cells.filter(c => c[4] < 2).map(c => c[1] + c[3])) + 2;
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function wake() { if (live) return; live = true; since = now(); A = load('plants.webp'); LF = load('leaf.webp'); GM = load('grass.webp'); RU = load('rune.webp'); SH = load('shine.webp'); PM = load('petal.webp', o => { const c = o.n = cvs(480, 40), g = c.getContext('2d'); g.drawImage(o.im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,64,140,.42)'; g.fillRect(0, 0, 480, 40); }); }
  const front = n => { const k = n ? 'N' : 'D'; return F[k] || (F[k] = load('front' + k + '.webp')); };
  // 夜色逐点乘上去（直接用画布的「正片叠底」会让半透明的叶边浮出一圈灰雾）。一次做几条，换时辰时不顿；进图时在载入画面后面一口气做完
  let next = null, band = null; const BH = 192, NT = [.335, .425, .625];
  const free = q => { if (!q) return; if (q.nc) q.nc.width = q.nc.height = 0; if (q.leaf) q.leaf.width = q.leaf.height = 0; };
  function build(n) {
    if (!got(A) || !got(LF)) return; if (sheet && sheet.n === n) { if (next) { free(next); next = null; } return; }
    const w = IW(A.im), h = IH(A.im); if (!next || next.n !== n) { free(next); next = { n, y: 0, body: A.im, nc: null, leaf: null }; if (n) { next.nc = next.body = cvs(w, h); } else next.y = h; }
    if (next.y < h) { if (!band) { band = cvs(w, BH); band.g = band.getContext('2d', { willReadFrequently: true }); } const g = next.nc.getContext('2d');
      for (let k = sheet ? 1 : 99; k-- && next.y < h; next.y += BH) { const bh = Math.min(BH, h - next.y); band.g.clearRect(0, 0, w, BH); band.g.drawImage(A.im, 0, next.y, w, bh, 0, 0, w, bh); const im = band.g.getImageData(0, 0, w, bh), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] *= NT[0]; d[i + 1] *= NT[1]; d[i + 2] *= NT[2]; } g.putImageData(im, 0, next.y); }
      if (next.y < h) return; }
    const leaf = next.leaf = cvs(w, LH), q = leaf.getContext('2d'), k = w / IW(LF.im); q.imageSmoothingQuality = 'high'; q.drawImage(LF.im, 0, 0, w, IH(LF.im) * k); q.globalCompositeOperation = 'source-in'; q.drawImage(next.body, 0, 0);
    free(sheet); sheet = next; next = null; if (band) { band.width = band.height = 0; band = null; }
  }
  const ready = () => !!sheet && got(front(night())) && got(RU);
  function sleep() { if (!live) return; live = false; for (const o of TILE.values()) drop(o); for (const o of [A, LF, RU, GM, SH, PM, F.D, F.N]) drop(o); TILE.clear(); free(sheet); free(next); sheet = next = A = LF = RU = GM = SH = PM = PT = null; F = {}; FLY.length = 0; if (wc) { wc.width = wc.height = 0; wc = pat = null; } }

  // ---------- 风 ----------
  // 一阵风 = 一道从左往右走的锋面。锋面到哪株，哪株先被压弯、撑住抖两下、再弹回来晃几下收住；高处比低处晚一点点，像鞭子
  let T = 0;
  const MOB = !!(window.R846Memory && R846Memory.mobile), PER = 5.6, SPD = 1050, SL = .16;
  const h01 = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const g0 = n => n * PER + h01(n) * 1.3, gk = n => .84 + .3 * h01(n + 77);   // 第几阵：起风时刻、大小
  const G = { n: 0, a: [] };   // 这会儿还管用的几阵
  function wind(t) { T = t; const n = Math.floor(t / PER); G.n = n; G.a.length = 0; for (let k = n - 3; k <= n; k++) G.a.push([k, g0(k), gk(k)]); }
  // 每种花木：[弯多少（占身高）, 至少, 至多, 压下去用几秒, 撑几秒, 弹回来一秒晃几下, 收得多快, 平时晃多少, 从多高开始动, 弯的力度]
  const KIND = [
    [.072, 9, 27, .5, .6, .78, 1.15, .012, .22, 1.35], [.098, 12, 34, .55, .65, .66, 1.0, .014, .03, 1.65], [.05, 4.5, 12, .26, .4, 1.45, 1.7, .016, .06, 1.15],
    [.05, 4.5, 11, .2, .34, 1.3, 1.7, .014, 0, 1.05], [.075, 6, 9, .3, .45, 1.3, 1.6, .016, .46, 1.1], [0, 0, 0, 1, 1, 1, 1, 0, 0, 1]];
  // 一阵风吹到某处 τ 秒以后，花木弯成几成（1 = 压到底，负的 = 弹过头）
  function env(K, tau) {
    if (tau <= 0) return 0; const r = K[3], hd = K[4]; if (tau < r) { const u = tau / r; return u * u * (3 - 2 * u); }
    if (tau < r + hd) { const u = (tau - r) / hd; return 1 + .12 * Math.sin(u * Math.PI) * Math.sin(u * 11); }
    const u = tau - r - hd; return u > 4.2 / K[6] ? 0 : Math.exp(-K[6] * u) * Math.cos(6.283 * K[5] * u);
  }
  const press = (K, x, y, lag) => { let e = 0; for (const [, t0, k] of G.a) e += k * env(K, T - t0 - (x + SL * y) / SPD - lag); return e; };
  const gustAt = (x, y) => { let e = 0; for (const [, t0, k] of G.a) { const d = T - t0 - (x + SL * y) / SPD; if (d > -.1 && d < 2.2) e = Math.max(e, k * Math.min(1, (d + .1) / .3) * Math.min(1, (2.2 - d) / 1.3)); } return e; };   // 风大不大：0 没风 1 正猛
  const P = D.plants.map((p, i) => { const [c, fl, x, y, w, h, sy, lit] = p, k = cells[c][4], K = KIND[k], A = Math.max(K[1], Math.min(K[2], h * K[0])), pad = A * 1.5 + 6;
    return { c: cells[c], ci: c, k, K, fl: fl ? -1 : 1, x, y, w, h, lit, A, I: Math.max(1.1, Math.min(4.2, h * K[7])), ph: (i * 2.399) % 6.283, dl: (i * 37 % 20) / 160, v0: K[8], pw: K[9], gn: -1, ob: { bk: true, noBlock: true, y1250: i, x: x - w / 2 - pad, y: y - h - 8, w: w + pad * 2, h: h + 12, sy } }; });
  const FR = D.front.map((f, i) => ({ s: f, ob: { bk: true, noBlock: true, f1250: i, x: f[4], y: f[5], w: f[2] / S15, h: f[3] / S15, sy: f[6] + .3 } }));
  let add = false, segT = 4, leafy = true, cost = 0, cnt = 0, slow = 0, lv = 0, lastF = 0;
  // 某高度（0 根 1 梢）此刻往旁边偏多少：风压过来往右弯，平时顺着同一个拍子轻轻晃（左边先、右边后，不是各晃各的）
  const bend = (p, v) => { if (v <= p.v0) return 0; const u = (v - p.v0) / (1 - p.v0), q = T * 1.15 - p.x * .0046 - u * .5 + p.ph * .12; return Math.pow(u, p.pw) * (p.A * press(p.K, p.x, p.y, p.dl + u * .1) + p.I * (Math.sin(q) + .35 * Math.sin(q * 2.3 + p.ph))); };
  // 画一段：图上 y 从 s0 到 s1（0 顶 1 底），上沿偏 d1、下沿偏 d0，中间斜着接起来
  function seg(im, p, c, a, b, d1, d0, lap, ex, ey) {
    const y0 = -p.h * (1 - a), y1 = -p.h * (1 - b), k = (d0 - d1) / (y1 - y0), sy = c[1] + c[3] * a, sh = c[3] * (b - a), lp = lap && !add ? Math.min(1.6, p.h * (1 - b)) : 0;
    ctx.setTransform(M0.a * p.fl, 0, M0.a * k, M0.d, M0.a * (p.x + d1 - k * y0 + ex) + M0.e, M0.d * (p.y + ey) + M0.f);
    ctx.drawImage(im, c[0], sy, c[2], sh + lp * c[3] / p.h, -p.w / 2, y0, p.w, y1 - y0 + lp);
  }
  const T0 = p => { let e = 0; for (const [, t0] of G.a) { const d = T - t0 - (p.x + SL * p.y) / SPD; if (d > 0) e += Math.min(1.4, d) - Math.max(0, Math.min(1.4, d - 9)); } return e; };   // 起风时叶子翻得更快（相位往前赶，不跳）
  // 笔数要省：风没到时整株只歪两三个像素，一笔画完；风正吹着、或刚弹回来那会儿才分段弯、才单独翻叶团
  function tall(im, lf, p, hot) {   // 树、竹、花丛、盆栽
    const c = p.c; if (!hot) { OPS++; seg(im, p, c, 0, 1, bend(p, 1), 0, false, 0, 0); return; }
    const n = p.k === 0 || p.k === 1 ? OPT.seg || segT : 2, B = [];
    for (let i = 0; i <= n; i++) { const v = p.v0 + (1 - p.v0) * i / n; B.push([v, bend(p, v)]); }
    if (p.v0 > .1) { OPS++; seg(im, p, c, 1 - p.v0, 1, 0, 0, false, 0, 0); } else B[0][0] = 0;
    OPS += n; for (let i = 0; i < n; i++) seg(im, p, c, 1 - B[i + 1][0], 1 - B[i][0], B[i + 1][1], B[i][1], true, 0, 0);
    if (lf && p.k < 2) { const g = gustAt(p.x, p.y), q = p.A * .24 * g; if (q > .8) { OPS += n; const w1 = T * 3.1 + p.ph * 3 + T0(p) * 5; for (let i = 0; i < n; i++) { const e1 = q * Math.sin(w1 + (i + 1) * 1.15), e0 = q * Math.sin(w1 + i * 1.15), ey = q * .42 * Math.sin(T * 3.4 + p.ph); seg(lf, p, c, 1 - B[i + 1][0], 1 - B[i][0], B[i + 1][1] + e1, B[i][1] + (i ? e0 : 0), true, 0, i ? ey : 0); } } }
  }
  function strip(im, p, hot) {   // 草丛、花带：一段一段接着弯，风从左往右过去
    const c = p.c, n = hot ? Math.max(2, Math.min(lv > 1 ? 2 : 4, Math.round(p.w / 105))) : p.w > 330 ? 2 : 1, sw = c[2] / n, dw = p.w / n; OPS += n;
    for (let i = 0; i < n; i++) { const wx = p.x + p.fl * (-p.w / 2 + (i + .5) * dw), q = T * 1.5 - wx * .0075, d = (hot ? p.A * press(p.K, wx, p.y, 0) : 0) + p.I * (Math.sin(q) + .4 * Math.sin(q * 2.3 + p.ph)), k = -d / p.h, o = i < n - 1 && !add ? 2.2 : 0;
      ctx.setTransform(M0.a * p.fl, 0, M0.a * k, M0.d, M0.a * p.x + M0.e, M0.d * p.y + M0.f); ctx.drawImage(im, c[0] + i * sw, c[1], sw + o * sw / dw, c[3], -p.w / 2 + i * dw, -p.h, dw + o, p.h); }
  }
  let OPS = 0, ops = 0;
  // 这株此刻要不要细画：锋面到了、还没弹完
  const isHot = p => { const h = p.w / 2; for (const [, t0] of G.a) { const d = T - t0 - (p.x + SL * p.y) / SPD, e = h / SPD; if (d > -e && d < p.K[3] + p.K[4] + 2.6 / p.K[6] + e + .2) return true; } return false; };
  function plant(p) {
    const s = sheet; if (!s) return; if (!M0) M0 = ctx.getTransform(); const c = p.c, lit = s.n && p.lit > .1 && OPT.lit ? Math.min(.8, p.lit * 1.35 * (p.k === 3 ? .8 : 1)) : 0;
    const a = ctx.globalAlpha, hot = p.k !== 5 && isHot(p);
    for (let pass = 0; pass < (lit ? 2 : 1); pass++) {   // 夜里灯下的：把白天那一版淡淡叠一层
      const im = pass ? A.im : s.body; if (pass) ctx.globalAlpha = a * lit; add = !!pass;
      if (p.k === 5) { OPS++; seg(im, p, c, 0, 1, 0, 0, false, 0, 0); } else if (p.k === 3) strip(im, p, hot); else tall(im, !pass && leafy && OPT.leaf ? s.leaf : null, p, hot);
    }
    add = false; ctx.globalAlpha = a; ctx.setTransform(M0);
  }
  drawBaked = (o => function (ob) {
    if (ob && ob.y1250 !== undefined) { try { plant(P[ob.y1250]); } catch (e) { if (M0) ctx.setTransform(M0); } return; }
    if (ob && ob.f1250 !== undefined) { const f = FR[ob.f1250].s, im = F[night() ? 'N' : 'D'] || F.D || F.N; if (got(im)) ctx.drawImage(im.im, f[0], f[1], f[2], f[3], f[4], f[5], f[2] / S15, f[3] / S15); return; }
    return o.apply(this, arguments);
  })(drawBaked);

  // ---------- ④ 草面上的风痕：锋面过处，草叶尖亮一道（只落在草上，路面、房子不沾）----------
  let RU = null, GM = null, SH = null, PT = null, wc = null, strk = null, pat = null;
  function sweep(cam) {
    if (!got(GM) || !got(SH)) return; const z = VZ(), vw = W / z, vh = H / z, n = night();
    if (!PT) { const c = cvs(1200, 800), g = c.getContext('2d'); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.setTransform(a ? -1 : 1, 0, 0, b ? -1 : 1, a ? 1200 : 0, b ? 800 : 0); g.drawImage(SH.im, 0, 0, 600, 400); } PT = c; }
    if (!strk) {   // 一道风：前沿清楚、后面拖着长短不一的几缕
      strk = cvs(256, 128); const g = strk.getContext('2d'), im = g.createImageData(256, 128), d = im.data;
      for (let y = 0; y < 128; y++) { const a = .5 + .5 * Math.sin(y * .19) * Math.sin(y * .071 + 1), len = .34 + .6 * a, k = .45 + .55 * (.5 + .5 * Math.sin(y * .33 + 2 * Math.sin(y * .11))); for (let x = 0; x < 256; x++) { const u = 1 - x / 255, f = u < .1 ? u / .1 : Math.max(0, 1 - (u - .1) / len), i = (y * 256 + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255 * f * f * (3 - 2 * f) * k; } } g.putImageData(im, 0, 0); }
    const Q = MOB ? .36 : .5, BW = 980;
    for (const [, t0, k] of G.a) {
      const fx = y => (T - t0) * SPD - SL * y, xa = Math.max(cam.x, fx(cam.y + vh) - BW), xb = Math.min(cam.x + vw, fx(cam.y)); if (xb - xa < 8) continue;
      const w = Math.ceil((xb - xa) * Q), h = Math.ceil(vh * Q); { const fw = Math.ceil(Math.min(BW, vw) * Q) + 2, fh = Math.ceil(vh * Q) + 2; if (!wc || wc.width < fw || wc.height < fh) { wc = cvs(fw, fh); pat = null; } }   // 一次开够大，风扫进来时不再每帧重开
      const g = wc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, wc.width, wc.height);
      g.setTransform(Q, 0, 0, Q, -xa * Q, -cam.y * Q); g.fillStyle = 'rgba(226,255,160,.3)'; g.fillRect(xa, cam.y, xb - xa, vh); g.fillStyle = pat || (pat = g.createPattern(PT, 'repeat')); g.fillRect(xa, cam.y, xb - xa, vh);
      g.globalCompositeOperation = 'destination-in'; g.setTransform(Q, 0, -SL * Q, Q, -xa * Q, -cam.y * Q); g.drawImage(strk, fx(0) - BW, cam.y - 2, BW, vh + 4);
      g.setTransform(Q, 0, 0, Q, -xa * Q, -cam.y * Q); g.drawImage(GM.im, 0, 0, MW, MH);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= Math.min(1, k) * (n ? .36 : .62); ctx.drawImage(wc, 0, 0, w, h, xa, cam.y, xb - xa, vh); ctx.restore();
    }
  }
  // ---------- 花瓣、竹叶：风到了哪棵树，就从哪棵树上卷下来几片，横着飘过路面再落地 ----------
  const FLY = [], MAXF = MOB ? 46 : 84, NAME = {}; let PM = null, lastT = 0;
  const SRC = { oldTao: [0, 1], peach: [1], peach2: [0, 2], peach3: [2, 0], peach4: [1], plum: [3], plum2: [3], lime: [4], bamboo2: [6, 5], bamboo3: [7], bamboo4: [5], bambooG: [7, 5] };
  (D.name || []).forEach((k, i) => { if (SRC[k]) NAME[i] = SRC[k]; });
  function puff(p, k) {
    const src = NAME[p.ci]; if (!src) return; const m = Math.round((p.k === 1 ? 6 : 9) * k * Math.min(1.2, p.w / 250) * (MOB ? .7 : 1));
    for (let i = 0; i < m && FLY.length < (lv ? MAXF >> 1 : MAXF); i++) { const u = Math.random(), hh = p.h * (.42 + .5 * Math.random()); FLY.push({ x: p.x + (u - .35) * p.w * .8, y: p.y, z: hh, vx: 210 + 190 * Math.random(), vz: 26 + 46 * Math.random(), gy: p.y + 10 + 150 * Math.random() * Math.random(), y0: p.y, s: src[i % src.length], sz: (p.k === 1 ? 30 : 22) * (.75 + .5 * Math.random()), a: Math.random() * 6.3, w: (Math.random() < .5 ? -1 : 1) * (2 + 3 * Math.random()), q: Math.random() * 6.3, t: -Math.random() * .35, g: 0, k }); }
  }
  const EDGE = {};   // 锋面进画面时，从左边带进来一把花瓣竹叶，横着飘过路面（画面里正好没有花树时也看得见风）
  function carry(n, k, x0, y0, y1) { if (EDGE.n === n) return; EDGE.n = n; const m = Math.round((MOB ? 11 : 18) * k); for (let i = 0; i < m && FLY.length < (lv ? MAXF >> 1 : MAXF); i++) { const y = y0 + (y1 - y0) * (i + Math.random()) / m, z = 60 + 130 * Math.random(); FLY.push({ x: x0 - 30 - 260 * Math.random(), y: y + z, z, vx: 380 + 200 * Math.random(), vz: 34 + 40 * Math.random(), gy: y + z + 60 * Math.random(), s: [0, 5, 1, 6, 2, 7, 0, 3, 1][Math.floor(Math.random() * 9)], sz: 24 * (.75 + .5 * Math.random()), a: Math.random() * 6.3, w: (Math.random() < .5 ? -1 : 1) * (2 + 3 * Math.random()), q: Math.random() * 6.3, t: -Math.random() * .5, g: 0, k }); if (FLY[FLY.length - 1].s >= 5) FLY[FLY.length - 1].sz *= 1.3; } }
  function petals() {
    const dt = Math.max(0, Math.min(.05, T - lastT)); lastT = T; if (!got(PM) || !sheet) return; const cam = world.cam || { x: 0, y: 0 }, z = VZ(), x0 = cam.x - 160, x1 = cam.x + W / z + 60, y0 = cam.y - 120, y1 = cam.y + H / z + 220;
    for (const [n, t0, k] of G.a) for (const p of P) if (p.gn < n && NAME[p.ci]) { const d = T - t0 - (p.x + SL * p.y) / SPD; if (d > .22) { p.gn = n; if (d < .7 && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) puff(p, k); } }
    for (const [n, t0, k] of G.a) { const d = T - t0 - (cam.x + SL * (cam.y + H / z / 2)) / SPD; if (d > 0 && d < .4) carry(n, k, cam.x, cam.y, cam.y + H / z); }
    if (!FLY.length) return; const nt = sheet.n, B = ctx.getTransform(), al = ctx.globalAlpha;
    for (let i = FLY.length - 1; i >= 0; i--) { const q = FLY[i]; q.t += dt; if (q.t < 0) continue;
      if (q.z > 0) { const w = gustAt(q.x, q.y); q.vx += ((130 + 300 * w) - q.vx) * dt * 1.6; q.vz -= (62 + 40 * Math.sin(q.t * 3.1 + q.q)) * dt; if (q.vz < -58) q.vz = -58; q.x += (q.vx + 34 * Math.sin(q.t * 2.6 + q.q)) * dt; q.z += q.vz * dt; q.y += (q.gy - q.y) * Math.min(1, dt * .9); q.a += q.w * dt * (.5 + q.vx / 260); }
      else { q.z = 0; q.g += dt; q.vx *= Math.exp(-dt * 5); q.x += q.vx * dt; if (q.g > 1.8) { FLY.splice(i, 1); continue; } }
      if (q.t > 9) { FLY.splice(i, 1); continue; } const sy = q.y - q.z; if (q.x < x0 - 260 || q.x > x1 + 200 || sy > y1) { if (q.x > x1 + 200) FLY.splice(i, 1); continue; }
      const f = q.z > 0 ? .3 + .7 * Math.abs(Math.cos(q.t * 3.3 + q.q)) : .5, c = Math.cos(q.a), n = Math.sin(q.a), s = q.sz / 40, o = Math.min(1, q.t * 5) * Math.min(1, (1.8 - q.g) / .9);
      if (q.z > 6 && q.z < 220) { ctx.globalAlpha = al * o * .2 * (1 - q.z / 260); ctx.setTransform(B); ctx.fillStyle = '#10200c'; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.sz * .42, q.sz * .17, 0, 0, 7); ctx.fill(); }
      ctx.globalAlpha = al * o * (nt ? .72 : 1); ctx.setTransform(B.a * c * s, B.d * n * s, -B.a * n * f * s, B.d * c * f * s, B.a * q.x + B.e, B.d * sy + B.f); ctx.drawImage(nt && PM.n || PM.im, q.s * 60, 0, 60, 40, -30, -20, 60, 40); }
    ctx.setTransform(B); ctx.globalAlpha = al;
  }
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function () { const r = o.apply(this, arguments); if (here() && OPT.petal) try { petals(); } catch (e) {} return r; })(tileAmbientHigh);
  if (R986.PL) for (const p of R986.PL) p.fl = 0;   // 原来那几片红花瓣是塔里的彼岸花，不搭，停掉

  // ---------- ③ 每帧交给引擎排前后 ----------
  if (R986.GATES && R986.GATES.w) { const w = R986.GATES.w; w[2] = w[3] = 0; }   // 月门结界还由 R986 画，门楼本身换成新切的清楚一层
  const SEAL = { bk: true, noBlock: true, r986: 'w', x: 2400, y: 1150, w: 280, h: 270, sy: 1398 };
  R986.objs = (o => function (id) {
    if (id !== ID) return o.apply(this, arguments);
    wake(); const n = night(); front(n); build(n);
    ops = ops * .95 + OPS * .05; OPS = 0;
    // 真掉帧了才逐级减：① 叶团不单独翻、花瓣减半 ② 少分段 ③ 草面亮痕也停。只看连着画的时候的实际间隔（切走、卡载入不算），重新进图恢复
    { const t = performance.now(), dt = t - lastF; lastF = t; if (T - since < 4 || dt > 140) { cost = cnt = 0; } else { cost += dt; if (++cnt >= 100) { slow = cost / cnt > 23 ? slow + 1 : 0; cost = cnt = 0; if (slow > 1 && lv < 3) { slow = 0; lv++; leafy = false; if (lv > 1) segT = 2; } } } }
    const cam = world.cam || { x: 0, y: 0 }, z = VZ(), x0 = cam.x - 8, y0 = cam.y - 8, x1 = cam.x + W / z + 8, y1 = cam.y + H / z + 8, out = [], inn = q => q.x < x1 && q.x + q.w > x0 && q.y < y1 && q.y + q.h > y0;
    if (sheet && OPT.plant) for (const p of P) if (inn(p.ob)) out.push(p.ob);
    if (inn(SEAL)) out.push(SEAL);
    if (OPT.front) for (const f of FR) if (inn(f.ob)) out.push(f.ob);
    return out;
  })(R986.objs);

  // 院里还摆着的几盆花（原来那批摆件，k:'p'）也跟着动：把引擎那一笔 drawImage 换成一条条斜着画
  const POT = /^new_(bamboo|orchid|bloom|herbs)$/;
  drawBaked = (o => function (ob) {
    const it = ob && ob.l1219; if (!it || it.k !== 'p' || !POT.test(it.id) || !here()) return o.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(ctx, 'drawImage'), d0 = ctx.drawImage, ph = it.x * .013; ctx.drawImage = function (im, x, y, w, h) { if (arguments.length !== 5) return d0.apply(ctx, arguments); const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, n = 7, top = .6, f = v => Math.pow(1 - v, 1.2) * (8 * press(KIND[4], x, y, .05) + 1.5 * (Math.sin(T * 1.4 + ph) + .35 * Math.sin(T * 3.3 + ph * 2))); d0.call(ctx, im, 0, ih * top, iw, ih * (1 - top), x, y + h * top, w, h * (1 - top));
      for (let i = 0; i < n; i++) { const a = top * i / n, b = top * (i + 1) / n, da = f(a / top), db = f(b / top), k = (db - da) / (h * (b - a)); ctx.save(); ctx.transform(1, 0, k, 1, da - k * (y + h * a), 0); d0.call(ctx, im, 0, ih * a, iw, ih * (b - a) + 1, x, y + h * a, w, h * (b - a) + h / ih); ctx.restore(); } };
    try { return o.apply(this, arguments); } finally { if (own) ctx.drawImage = d0; else delete ctx.drawImage; }
  })(drawBaked);

  tileSetMap = (o => function (name) { if (name === ID) { wake(); since = now(); leafy = true; segT = 4; slow = lv = 0; front(night()); } const r = o.apply(this, arguments); if (name !== ID) sleep(); return r; })(tileSetMap);
  window.R1250YARD = { P, FR, TILE, ready, stat: () => ({ ops: Math.round(ops), lv, live, tiles: TILE.size, leafy, segT, n: sheet && sheet.n }), rune: () => got(RU) ? RU.im : null, G, press, gustAt, FLY, KIND };
})();
