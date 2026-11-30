// ================= R531 · 装备栏新站姿 + 手里拿的就是身上那把剑（只进测试版）=================
// 作者 11-30：「装备全身图应该换一个姿势，不然和那五个框框不搭」「带上武器之后……那个剑也替换成同图标的剑」「加五之后可以发光」。
// Codex R528 样张：叶孤星站姿（空手握剑）+ 手指一层 + 每把剑一张竖直原画（握柄中心 128,820）。
// 画法：身子 → 剑（按握点旋转 195°）→ 手指盖在剑柄上。强化到 +5 以上，剑带一圈灵光，越高越亮。
// 同一张剑图转 45° 做背包图标（r531i/<id>.webp，接在 R490 换图那一层后面）。
// 样张只有 6 把剑；别的剑还没画，先拿寒铁剑顶着（全套到了就都有了）。
(function () {
  if (typeof TMAPS === 'undefined') return;
  const HAVE = new Set(['w_wood', 'w_hantie', 'w_zidian', 'w_qiushui', 'w_yujin', 'w_kurong']);
  const V = 2, IM = {}, pic = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = 'r531/' + k + '.webp?v=' + V; } return o.complete && o.naturalWidth ? o : null; };
  // 背包图标：R490 读 r490i/<id>.webp 的地方，这 6 把改读新图
  try { const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), RX = /(^|\/)(?:r490i|r406i|r389i|r290i|r370i|r400i|r366i)\/(w_[a-z0-9_]+)\.webp(\?.*)?$/;
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) { try { if (typeof v === 'string') { const m = v.match(RX); if (m && HAVE.has(m[2])) v = 'r531i/' + m[2] + '.webp?v=' + V; } } catch (e) {} return d.set.call(this, v); } }); } catch (e) {}
  const A = { canvas: [777, 1462], grip: [174, 752], rot: 197 * Math.PI / 180, wsc: .85, wgrip: [128, 820] };   // 11-30 22:5x 第二版站姿（作者嫌第一版太秀气）
  const GLOW = { jin: '#fff1b8', mu: '#9dff9a', shui: '#8fd8ff', huo: '#ff9a5a', tu: '#ffd27a' };
  const ON = false;   // 11-30 23:03 作者：第二版站姿也不行，先关掉、装备栏用回原来的图；新站姿挑定了再打开
  window.R531_DRAW = function (cx, foot, wid) { if (!ON) return false;
    const body = pic('yegx_body'), hand = pic('yegx_hand'); if (!body || !hand) return false;
    const key = wid && HAVE.has(wid) ? wid : 'w_hantie', sw = pic(key);
    const s = 417 / A.canvas[1], x0 = cx - A.canvas[0] * s / 2 + 18, y0 = foot - A.canvas[1] * s;
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(body, x0, y0, A.canvas[0] * s, A.canvas[1] * s);
    if (sw) { let lv = 0; try { lv = window.REFINE_FX && wid ? REFINE_FX.lvOf(wid) : 0; } catch (e) {}
      ctx.save(); ctx.translate(x0 + A.grip[0] * s, y0 + A.grip[1] * s); ctx.rotate(A.rot); ctx.scale(s * A.wsc, s * A.wsc);
      if (lv >= 5) { const it = ITEM_DB[wid] || {}, c = GLOW[it.wx] || '#bfe6ff', t = performance.now() / 1000, k = Math.min(1, .55 + (lv - 5) * .12) * (.8 + .2 * Math.sin(t * 2.4));
        ctx.shadowColor = c; ctx.shadowBlur = 26 * k; ctx.globalAlpha = 1; }
      ctx.drawImage(sw, -A.wgrip[0], -A.wgrip[1]);
      if (lv >= 5) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .32; ctx.drawImage(sw, -A.wgrip[0], -A.wgrip[1]); }
      ctx.restore(); }
    ctx.drawImage(hand, x0, y0, A.canvas[0] * s, A.canvas[1] * s);
    ctx.restore(); return true; };
  setTimeout(() => { ['yegx_body', 'yegx_hand', ...HAVE].forEach(pic); }, 3000);
})();
