// R846 原尺寸图集切片。只给实际绘制的格子分配像素，换图后仍能从源图精确重建。
(function () {
  'use strict';
  const live = new Map(), end = new Set();
  let bytes = 0;
  const mobile = navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) <= 900;
  const limit = (mobile ? 128 : 192) * 1024 * 1024;   // 12-20：玄天城一屏的切片超过 48MB，LRU 每帧淘汰又重建，掉到 20 帧（卡成 PPT）→ 放大
  // R849 仅用于调用方独占的资源。移除 src 时不要走下载守卫的失败重试。
  function drop(im) {
    if (im instanceof HTMLImageElement) {
      im.onload = im.onerror = null;
      if (window.IMG_GUARD?.cancel) IMG_GUARD.cancel(im);
      im.removeAttribute('src');
    } else if (im instanceof HTMLCanvasElement) {
      if (live.has(im)) discard(im);
      im.width = im.height = 0;
    }
  }
  function purge(table) {
    for (const key in table) { drop(table[key]); delete table[key]; }
  }
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  window.R846_BYTES = () => [Math.round(bytes / 1048576), live.size, Math.round(limit / 1048576)];
  function discard(c) {
    const surface = live.get(c);
    bytes -= surface.width * surface.height * 4;
    live.delete(c);
    surface.width = surface.height = 0;
  }
  function source(im) {
    return im?._r846Fill?.() || im?._r846Tile || im;
  }
  // 尺寸和标记放在无上下文的句柄上。只有 LRU 内的切片拥有像素缓冲。
  function region(im, x, y, w, h, ox=0, oy=0, fw=w, fh=h) {
    const c = document.createElement('canvas');
    c.width = fw; c.height = fh;
    const context = c.getContext;
    function fill() {
      let surface = live.get(c);
      if (surface) {
        live.delete(c); live.set(c, surface);
        return surface;
      }
      const size = c.width * c.height * 4;
      const src = source(im);
      surface = document.createElement('canvas');
      surface.width = c.width; surface.height = c.height;
      const cpu = mobile && src.width * src.height > 4194304;
      draw.call(surface.getContext('2d', {willReadFrequently:cpu}), src, x,y,w,h, ox,oy,w,h);
      while (live.size && bytes + size > limit) discard(live.keys().next().value);
      live.set(c, surface); bytes += size;
      return surface;
    }
    c._r846Fill = fill;
    // 编辑的画布由调用者持有，不允许淘汰后重画覆盖它。
    c.getContext = function () {
      const g = context.apply(c, arguments);
      if (!g || arguments[0] !== '2d') return g;
      draw.call(g, fill(), 0, 0);
      discard(c);
      delete c._r846Fill; delete c.getContext;
      return g;
    };
    return c;
  }
  CanvasRenderingContext2D.prototype.drawImage = function (im) {
    if (im && (im._r846Fill || im._r846Tile)) arguments[0] = source(im);
    return draw.apply(this, arguments);
  };
  const skills = new Map();
  function onSkillEnd(key, fn) { skills.set(key, fn); end.add(fn); }
  function finishSkill(key) { skills.get(key)?.(); }
  const mapEnd = new Set();
  function leave(name) {
    clear();
    // 碰撞网格已独立建好，旧地图的遮罩不必跟随常驻图集。需要时可按原像素重读。
    masks = new WeakMap();
    for (const fn of mapEnd) { try { fn(name); } catch (e) { console.error('R846 map', e); } }
  }
  // 只存碰撞检测用的 alpha，分带读取，保留每一个像素的原始阈值。
  let masks = new WeakMap();
  function alpha(im) {
    if (masks.has(im)) return masks.get(im);
    const w = im.width, h = im.height;
    if (!w || !h) return null;
    const c = document.createElement('canvas');
    c.width = w; c.height = Math.min(h,128);
    try {
      const g = c.getContext('2d', { willReadFrequently:true });
      const d = new Uint8Array(w*h);
      for (let y=0; y<h; y+=128) {
        const n = Math.min(128,h-y);
        g.clearRect(0,0,w,n);
        g.drawImage(im,0,y,w,n,0,0,w,n);
        const a = g.getImageData(0,0,w,n).data;
        for (let i=3,j=w*y; i<a.length; i+=4) d[j++] = a[i];
      }
      const mask = {w,h,d};
      masks.set(im,mask);
      return mask;
    } catch (_) { return null; }
    finally { c.width = c.height = 0; }
  }
  function clear() { for (const c of live.keys()) discard(c); }
  // 保留战前仍在 LRU 的地图切片，不扩大预算。WeakSet 不阻止中途淘汰。
  let beforeBattle;
  function enteringBattle() { beforeBattle = new WeakSet(live.keys()); }
  function finish() {
    for (const c of live.keys()) if (!beforeBattle?.has(c)) discard(c);
    beforeBattle = null;
    for (const fn of end) { try { fn(); } catch (e) { console.error('R846 battle', e); } }
  }
  window.R846Memory = {
    source,
    enteringBattle, onSkillEnd, finishSkill, drop, purge, mobile, region, alpha, leave, finish, onLeave: fn => mapEnd.add(fn), onBattleEnd: fn => end.add(fn),
    usage: () => ({ bytes, count: live.size })
  };
})();
