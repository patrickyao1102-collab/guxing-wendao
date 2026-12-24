// ================= R1286 · 地图调亮 =================
// 作者 12-23：「地图都要晴天明亮的感觉」；12-24 看过对照图：「调亮之后青阳镇可以」→ 先换青阳镇外三张（遁符落点、御兽战场、追鹏救援）：橄榄绿草地调成鲜绿、泥路提亮。
// 换的是 r1286tone/ 下的副本，原图没动。云阶松径和屋里那些还没点头，不在这里。关掉：网址加 ?r1286off
(() => {
  'use strict';
  if (window.R1286 || new URLSearchParams(location.search).has('r1286off')) return;
  const hit = k => /^cx2\/g_qy_(escape|defense|rescue)\.webp$/.test(k);
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); if (!desc || !desc.set) return;
  Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) { try { const s = String(v); if (hit(s.split('?')[0])) v = 'r1286tone/' + s; } catch (e) {} return desc.set.call(this, v); } });
  window.R1286 = { hit };
})();
