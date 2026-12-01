// ================= R550 · 人物大小统一（只进测试版）=================
// 作者 12-02：「叶孤星在天剑宗大殿里人太大；广场上 NPC 太大。NPC 适当小一点点，叶孤星适当大一点点，让他们匹配。
//   不要把叶孤星放特别大，也不要把 NPC 放特别大。除了塔下荒原那种特殊的地图以外，其他地图好好斟酌。」
// 量过全游戏 150 张图（逐帧截人物实际画出来的不透明高度）：
//   叶孤星在屏幕上的高度从 92 到 147 像素不等（广场 102、大殿 122、屋里普遍 136～147，大得快塞满屏幕）；NPC 普遍比叶孤星高 4～15 个百分点。
// 做法：
//   ① 叶孤星（含同伴、NPC 一起）在屏幕上统一约 112 像素高（青阳镇 113 的样子）：每张图的 CHAR_SCALE 改成同一个值。
//      例外：塔下荒原（要看全貌）、天剑集市（作者早先定的远景小人 .68）。
//   ② NPC 第一次画时量它实际画出来的高度；比叶孤星高出 2 个百分点以上（又不到 1.5 倍——那是石像、神兽一类）就缩到和叶孤星一般高（略矮一点）。孩子、矮个子不动。
(function () {
  if (typeof CHAR_SCALE === 'undefined' || typeof TMAPS === 'undefined') return;
  const CZ0 = .986,   // 清爽镜头（r379 近一档 ×1.15）下约 112 像素
    SKIP = new Set(['tj_market', 'wyt_base', 'scale_test_A', 'scale_test_B', 'scale_test_C']);
  const apply = () => { for (const m of Object.keys(TMAPS)) if (!SKIP.has(m) && !/^m_/.test(m)) CHAR_SCALE[m] = CZ0; };
  setTimeout(apply, 60); setTimeout(apply, 1500);
  // NPC：第一次画的时候量一下它实际画出来多高（不透明像素，缓存在图片 + 裁切框上），比叶孤星高 2% 以上（又不到 1.5 倍）就缩到和叶孤星一般高
  const tc = document.createElement('canvas'), tx = tc.getContext('2d', { willReadFrequently: true }), OPQ = new Map(), IDS = new WeakMap(); let IDN = 0;
  function opaque(img, sx, sy, sw, sh) { let id = IDS.get(img); if (!id) { id = ++IDN; IDS.set(img, id); } const k = id + '|' + (sx | 0) + ',' + (sy | 0) + ',' + (sw | 0) + ',' + (sh | 0); if (OPQ.has(k)) return OPQ.get(k); let r = null;
    try { const W = Math.max(1, Math.round(sw / 3)), Hh = Math.max(1, Math.round(sh / 3)); tc.width = W; tc.height = Hh; tx.clearRect(0, 0, W, Hh); tx.drawImage(img, sx, sy, sw, sh, 0, 0, W, Hh); const d = tx.getImageData(0, 0, W, Hh).data; let t = -1, bt = -1;
      for (let y = 0; y < Hh && t < 0; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { t = y; break; }
      for (let y = Hh - 1; y >= 0 && bt < 0; y--) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { bt = y; break; }
      if (t >= 0) r = [t / Hh, (bt + 1) / Hh]; } catch (e) { r = null; }
    OPQ.set(k, r); return r; }
  let MEAS = null; const od = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) { if (MEAS && this === ctx && img && img.width > 8) { try { let sx = 0, sy = 0, sw = img.width, sh = img.height, dh; if (a.length === 8) { [sx, sy, sw, sh, , , , dh] = a; } else if (a.length === 4) dh = a[3]; else dh = img.height;
      const o = opaque(img, sx, sy, sw, sh); if (o) { const h = (o[1] - o[0]) * dh * Math.abs(this.getTransform().d); if (h > MEAS.h) MEAS.h = h; } } catch (e) {} } return od.call(this, img, ...a); };
  // 叶孤星画出来多高也同样量（每张图量一次，第 3 帧起算，避开刚进图镜头还在拉近的那几帧）；NPC 和他比
  let HERO = { m: null, h: 0, n: 0 };
  const measure = (fn, self, args) => { MEAS = { h: 0 }; let r; try { r = fn.apply(self, args); } finally { var h = MEAS.h; MEAS = null; } return [r, h]; };
  // 等所有脚本都挂好（r507 长老等各自换了画法）再包在最外层，缩放才对所有 NPC 生效
  const install = () => { if (typeof drawActorT !== 'function' || drawActorT._r550) return; drawActorT = (o => { const fn = function (a) {
    const m = world && world.mapName; if (!a || SKIP.has(m) || a.mob) return o.apply(this, arguments);
    if (a === world.player) { if (HERO.m !== m) HERO = { m, h: 0, n: 0, z: 0 }; if (HERO.n < 4) { const [r, h] = measure(o, this, arguments); HERO.n++; if (HERO.n >= 3 && h > 20) { HERO.h = h; HERO.z = CZ(); } return r; } return o.apply(this, arguments); }
    if (!a.npc) return o.apply(this, arguments);
    if (a._r550m !== m) { a._r550m = m; a._r550f = null; }
    if (a._r550f == null) { if (!HERO.h) return o.apply(this, arguments); const [r, h] = measure(o, this, arguments); const hero = HERO.h * CZ() / HERO.z;
      a._r550f = h > hero * 1.02 && h < hero * 1.5 ? +(hero * .99 / h).toFixed(3) : 1; return r; }
    if (a._r550f >= 1) return o.apply(this, arguments);
    const f = a._r550f; ctx.save(); ctx.translate(a.x, a.y); ctx.scale(f, f); ctx.translate(-a.x, -a.y); try { return o.apply(this, arguments); } finally { ctx.restore(); } }; fn._r550 = 1; return fn; })(drawActorT); };
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
  window.R550 = { CZ0, apply };
})();
