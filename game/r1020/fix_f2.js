(() => {
  "use strict";
  function install() {
    if (window.R1751) return true;
    if (!window.R1020 || typeof textOutline !== "function" || typeof floatText !== "function") return false;
    const cav = () => world.mapName === "wyt2_5" && typeof battle !== "undefined" && battle?.enemies?.some((e) => e._tw?.id === "tw_baihu" && e._bh?.form === 3);
    textOutline = /* @__PURE__ */ ((o) => function(s, x, y, ...a) {
      if (s === "骑兵冲锋" && x === 0 && y === 0 && cav()) x -= 342 / (Math.abs(ctx.getTransform().a) || 1);
      return o.call(this, s, x, y, ...a);
    })(textOutline);
    floatText = /* @__PURE__ */ ((o) => function(x, y, s, ...a) {
      if (s === "冲散" && cav()) {
        const h = battle.heroes.find((p) => p.name === "叶孤星" && p.x === x);
        if (h) {
          x -= 34;
          y = h.y - 14;
        }
      }
      return o.call(this, x, y, s, ...a);
    })(floatText);
    return window.R1751 = true;
  }
  let n = 0;
  const go = () => {
    if (!install() && ++n < 900) setTimeout(go, 200);
  };
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
})();
