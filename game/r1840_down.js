(function() {
  "use strict";
  if (typeof drawUnit !== "function" || window.R1840D) return;
  const SRC = { b_luochen: "r1840/bt/lc_down.webp?v=1", b_shenle: "r1840/bt/sy_down.webp?v=1" }, IM = {};
  const pic = (k) => {
    let o = IM[k];
    if (!o) {
      o = IM[k] = new Image();
      o.src = SRC[k];
    }
    return o.complete && o.naturalWidth ? o : null;
  };
  const END = [3, 6, 9, 12, 16, 20, 24, 28].map((v) => v * 1e3 / 24), FW = 480, FH = 375;
  function draw(u) {
    const im = pic(u.key);
    if (!im) return false;
    const ms = performance.now() - u._r1840t;
    let f = 0;
    while (f < 8 && ms >= END[f]) f++;
    const h = u.h, w = h * 1.28, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), hh = h * (1 + (f === 8 ? Math.sin(performance.now() / 1e3 * 2.2) * 8e-3 : 0));
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.4)";
    ctx.beginPath();
    ctx.ellipse(x, y, h * 0.3, h * 0.06, 0, 0, 7);
    ctx.fill();
    ctx.drawImage(im, f * FW, 0, FW, FH, x - w / 2, y - hh, w, hh);
    ctx.restore();
    return true;
  }
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    if (u && u.side === "hero" && SRC[u.key]) {
      if (!u.alive) {
        if (u._r1840t == null) u._r1840t = performance.now();
        if (u._injT == null && draw(u)) return;
      } else if (u._r1840t != null) u._r1840t = null;
    }
    return o.apply(this, arguments);
  })(drawUnit);
  if (typeof startBattle === "function") startBattle = /* @__PURE__ */ ((o) => function() {
    const r = o.apply(this, arguments);
    try {
      for (const u of battle && battle.heroes || []) if (SRC[u.key]) pic(u.key);
    } catch (e) {
    }
    return r;
  })(startBattle);
  window.R1840D = { pic, SRC };
})();
