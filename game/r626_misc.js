// ================= R626 · 主线补缺：苍月城东街战斗背景 bg_cangyue + 北郊八卦锁魂阵碎裂逐帧（只进测试版） =================
// 东街一战原来借山道图 bg_shandao（r197_ch4.js:74）；破阵原来只有全屏闪红（r197_ch4.js:156），现在先在巨石血印上播 24 帧碎裂（黑底加色），红闪减弱。
// 星湖断碑 / 四象剑坪两张载入插画走 r624_illu.js 的同一套映射（文件放 r626/）。
(function () {
  const V = '?v=1', IMR = {};
  const img = p => { let im = IMR[p]; if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 1500 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR['_n' + p] = n; }
    if (!im) { im = IMR[p] = document.createElement('img'); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.src = 'r626/' + p + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : null; };
  try { if (!Object.getOwnPropertyDescriptor(IMG, 'bg_cangyue')) Object.defineProperty(IMG, 'bg_cangyue', { get: () => img('bg_cangyue.webp') || undefined, configurable: true }); } catch (e) {}
  const C = [2635, 593];   // m_cy_north 巨石血印中心（地图像素），帧 1024 方 1:1
  window.R626 = {
    bg: () => img('bg_cangyue.webp') ? 'bg_cangyue' : null,
    breakFx() { const im = img('break.jpg'); if (!im || typeof addFx !== 'function') return false;
      addFx({ life: 1, layer: 2, draw(f) { if (world.mapName !== 'm_cy_north') { f.t = f.life; return; } const fr = Math.min(23, Math.floor(f.t * 24));
        const cm = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1; ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cm.x), -Math.round(cm.y)); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, (fr % 6) * 512, Math.floor(fr / 6) * 512, 512, 512, C[0] - 512, C[1] - 512, 1024, 1024); ctx.restore(); } });
      return true; } };
  setTimeout(() => { img('bg_cangyue.webp'); img('break.jpg'); }, 5000);
})();
