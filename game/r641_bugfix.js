// ================= 12-09 查bug 小修补（只进测试版；见 查bug报告_1209.md）=================
(function () {
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function') return;
  // ① 苍月城地下一层 · 阴湿密道（m_xx_b1）：南边「返回山坡入口」的传送阵前面一整排（第 204 行）是墙，阵在墙外，人走不过去 → 回不了地面。
  //    只把阵正上方那一格宽的口子（x 139–148，第 203–204 行）打开，别的不动。地下图是后来才建的，所以进图时再补。
  const fixB1 = def => { if (!def || def._r641) return; if (!(def.exits || []).some(e => e.to === 'm_cy_north' && e.y === 205 && e.x === 139)) return;
    def._r641 = 1; (def.open = def.open || []).push([139, 203, 10, 2]); };
  tileSetMap = (orig => function (name) { try { if (name === 'm_xx_b1') fixB1(TMAPS.m_xx_b1); } catch (e) {} return orig.apply(this, arguments); })(tileSetMap);
})();
