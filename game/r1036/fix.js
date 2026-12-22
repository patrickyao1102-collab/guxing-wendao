// R1036 · 作者 12-23 凌晨报的小毛病
//  ① 凝元丹用上自己的图标（Codex R888「朱华玉莲」，12-18 画好一直没接，之前拿大还丹的图顶着）
(() => {
  if (window.R1036) return; window.R1036 = {};
  const im = new Image(); let ok = false;
  im.onload = () => { ok = true; try { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, 0, 0, 256, 256); IMG.ic_n_ningyuan = c; } catch (e) {} };
  im.src = 'r1036/ningyuan.webp?v=1';
  try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {}   // 图片排队：插到最前面先下
  if (typeof itemIcon === 'function') itemIcon = (o => function (id, x, y, r) {
    if (id !== 'n_ningyuan') return o.apply(this, arguments);
    if (!ok) { try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} return o.apply(this, arguments); }
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2); ctx.restore();
  })(itemIcon);
  window.R1036.ning = () => ok;
})();
