// ================= R883 · 万妖塔第一层地面去糊（Codex R883，作者 12-19 审过：颜色、布局和改前一致，只是更清楚）=================
// 四张图的整张底图换成 R883「06_地面底图」：彼岸花海 wyt_f1（r424，5000×3800）、外苑 wyt_f1a / 中苑 wyt_f1b（r443 b 版，5040×3600）、
//   内苑 wyt_f1c（r473 灰石血纹，5040×3600）。尺寸、对位和原图一模一样（墙、栏杆、花丛、桥、道具都在原处），碰撞、前景条、物件都不动。
// 内苑「梦散之后」那版地面（after）R883 没单独画：仙府空地那一块保留原 after 画，其余部分用 R883 新地面（羽化接缝）。
// 做法：只在图片下载地址这一层把旧底图换成新文件（文件放在原目录里，纯净版照旧归 tower1 分包）。
// 对比 / 退回：网址加 ?r883off 就用旧底图。
(function () {
  if (/[?&]r883off\b/.test(location.search)) return;
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (!desc || !desc.set) return;
  const MAP = {
    'r424/f1/base.webp': 'r424/f1/base_r883.webp',
    'r443/b/a/base.webp': 'r443/b/a/base_r883.webp',
    'r443/b/b/base.webp': 'r443/b/b/base_r883.webp',
    'r473/inner/gray/base.webp': 'r473/inner/gray/base_r883.webp',
    'r473/inner/after/base.webp': 'r473/inner/after/base_r883.webp' };
  const ORG = (() => { try { return location.origin + '/'; } catch (e) { return '\u0000'; } })();
  const fix = v => { const s = String(v); const rel = s.startsWith(ORG) ? s.slice(ORG.length) : s; const q = rel.indexOf('?'), p = (q < 0 ? rel : rel.slice(0, q)).replace(/^\.\//, '');
    const n = MAP[p]; return n ? n + '?v=1' : v; };
  window.R883 = { on: true, map: MAP };
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) { return desc.set.call(this, fix(v)); } });
})();
