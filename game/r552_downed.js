// ================= R552 · 我方倒下 → 重伤跪地（只进测试版）=================
// 作者 12-02：「云霆记得有受伤无法再战的战斗动画立绘的，打魔族的时候有啊，可以用那个；同时叶孤星也应该设置类似云霆那种，包括林雪。」
// 以前只有打魔族那一场脚本里云霆会跪（r189 的 yt_inj）；其他战斗里我方血打空了人就没了。
// 现在：任何战斗里叶孤星 / 云霆 / 林雪血打空（倒下），都放重伤 9 帧（中招 → 击退 → 撑剑跪下），之后一直跪在原位喘气；被救起（复活）就照常站起来。
// 图：云霆 r193/yt_injured.webp（R196），叶孤星、林雪 Codex R549（同规格：9 帧 384×300，原画布 640×500、底边中点对齐站位）。
(function () {
  if (typeof drawUnit !== 'function') return;
  const SRC = { b_yegx: 'r552/yg_injured.webp?v=2', b_linxue: 'r552/lx_injured.webp?v=1', b_yunting: 'r193/yt_injured.webp' };
  const IM = {}; const pic = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = SRC[k]; } return o.complete && o.naturalWidth ? o : null; };
  const DUR = [80, 70, 90, 70, 70, 80, 100, 120, 120], FW = 384, FH = 300;
  function draw(u) { const im = pic(u.key); if (!im) return false;
    let ms = performance.now() - u._r552t, f = 0; while (f < 8 && ms >= DUR[f]) { ms -= DUR[f]; f++; }
    const H0 = u.h, Wd = H0 * 640 / 500, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), br = f === 8 ? Math.sin(performance.now() / 1000 * 2.2) : 0, hh = H0 * (1 + br * .008);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y, H0 * .3, H0 * .06, 0, 0, 7); ctx.fill();
    ctx.drawImage(im, f * FW, 0, FW, FH, x - Wd / 2, y - hh, Wd, hh); ctx.restore(); return true; }
  const install = () => { if (drawUnit._r552) return; const o = drawUnit; const fn = function (u) {
      if (u && u.side === 'hero' && SRC[u.key]) {
        if (!u.alive) { if (u._r552t == null) u._r552t = performance.now(); if (u._injT == null && draw(u)) return; }
        else if (u._r552t != null) u._r552t = null; }
      return o.apply(this, arguments); }; fn._r552 = 1; drawUnit = fn; };
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
  for (const k in SRC) pic(k);
})();
