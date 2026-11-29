// ================= R512 · 绛蘅形态二「花冢」更狠（只进测试版）=================
// 作者 11-30 08:52：「花妖 P 二阶段之后，它技能应该要比 P 一要更加炫酷啊，然后更加伤害威力更大」
// 伤害：换成花冢那一刻起攻击 ×1.3（刀瓣、花葬、花开召来的花魇都跟着更疼）；形态一不动。特效由 Codex R512 重画，到了再接。
(function () {
  const K = 1.3;
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies) return;
    for (const e of b.enemies) if (e && e._tw && e._tw.n === 1 && e._ph2 && !e._r512) { e._r512 = 1; e.atk = Math.round(e.atk * K); if (e._atk0b) e._atk0b = e.atk; } } catch (e) {} }, 200);
  window.R512 = { K };
})();
