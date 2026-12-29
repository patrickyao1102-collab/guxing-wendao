(function() {
  "use strict";
  if (window.GUANG) return;
  const TINT = [0, 0, "rgb(186,214,255)", "rgb(132,168,255)", "rgb(128,120,255)"], W = 384, H = 216, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  let E = null, g = null, L = [], used = 0, main = null, gain = 1, INV = null;
  const mk = (w, h) => {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), x = c.getContext("2d");
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = "high";
    return { c, x, w, h };
  };
  function init() {
    E = mk(W, H);
    g = E.x;
    for (let i = 1; i <= 5; i++) L.push([mk(W >> i, H >> i), mk(W >> i, H >> i)]);
  }
  function begin(c) {
    if (!E) init();
    main = c;
    if (used || !E.black) {
      E.black = 1;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
    }
    used = 0;
  }
  function of(c, map) {
    if (!E || !main) return null;
    let M;
    if (c === main) M = c.getTransform();
    else if (map) {
      const m = c.getTransform(), B = main.getTransform();
      const s = map[2];
      M = { a: m.a * s * B.a, b: m.b * s * B.d, c: m.c * s * B.a, d: m.d * s * B.d, e: (m.e * s + map[0]) * B.a + B.e, f: (m.f * s + map[1]) * B.d + B.f };
    } else return null;
    const q = W / main.canvas.width;
    g.setTransform(M.a * q, M.b * q, M.c * q, M.d * q, M.e * q, M.f * q);
    g.globalAlpha = clamp(c.globalAlpha, 0, 1);
    g.globalCompositeOperation = "lighter";
    used++;
    return g;
  }
  function end(c, o = {}) {
    if (!E || !used) return;
    const k = (o.k == null ? 1 : o.k) * gain;
    if (k <= 0.01) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    let src = E;
    for (const [d] of L) {
      d.x.globalCompositeOperation = "copy";
      d.x.globalAlpha = 1;
      d.x.drawImage(src.c, 0, 0, d.w, d.h);
      if (src === E) {
        d.x.globalCompositeOperation = "multiply";
        d.x.drawImage(d.c, 0, 0);
        d.x.globalCompositeOperation = "lighter";
        d.x.globalAlpha = 0.55;
        d.x.drawImage(E.c, 0, 0, d.w, d.h);
        d.x.globalAlpha = 1;
      }
      src = d;
    }
    const Q = window.__GK || { halo: 0.62, lit: 0.3, wt: [0.3, 0.42, 0.56, 0.66, 0.72], hot: 0.45 }, wt = Q.wt;
    let up = null;
    for (let i = L.length - 1; i >= 0; i--) {
      const [d, u] = L[i];
      u.x.globalCompositeOperation = "copy";
      u.x.globalAlpha = wt[i];
      u.x.drawImage(d.c, 0, 0);
      if (up) {
        u.x.globalCompositeOperation = "lighter";
        u.x.globalAlpha = 0.62;
        u.x.drawImage(up.c, 0, 0, u.w, u.h);
      }
      u.x.globalAlpha = 1;
      if (TINT[i]) {
        u.x.globalCompositeOperation = "multiply";
        u.x.fillStyle = TINT[i];
        u.x.fillRect(0, 0, u.w, u.h);
      }
      up = u;
    }
    if (o.keep > 0) {
      const v = INV || (INV = mk(W >> 1, H >> 1)), u = L[0][1];
      v.x.globalCompositeOperation = "source-over";
      v.x.globalAlpha = 1;
      v.x.fillStyle = "#fff";
      v.x.fillRect(0, 0, v.w, v.h);
      v.x.globalCompositeOperation = "difference";
      v.x.globalAlpha = Math.min(1, o.keep);
      v.x.drawImage(E.c, 0, 0, v.w, v.h);
      v.x.globalAlpha = 1;
      u.x.globalCompositeOperation = "multiply";
      u.x.drawImage(v.c, 0, 0, u.w, u.h);
      u.x.globalCompositeOperation = "source-over";
    }
    const a0 = c.globalAlpha, m0 = c.getTransform(), cw = c.canvas.width, ch = c.canvas.height;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.globalCompositeOperation = "color-dodge";
    for (let q = k * Q.lit; q > 0.01; q -= 1) {
      c.globalAlpha = a0 * Math.min(1, q);
      c.drawImage(L[3][1].c, 0, 0, cw, ch);
    }
    c.globalCompositeOperation = "screen";
    for (let q = k * Q.halo; q > 0.01; q -= 1) {
      c.globalAlpha = a0 * Math.min(1, q);
      c.drawImage(L[0][1].c, 0, 0, cw, ch);
    }
    c.restore();
    c.setTransform(m0);
  }
  window.GUANG = { begin, of, end, get used() {
    return used;
  }, set gain(v) {
    gain = v;
  }, get gain() {
    return gain;
  }, get E() {
    return E;
  }, free() {
    E = g = main = INV = null;
    L = [];
    used = 0;
  } };
})();
