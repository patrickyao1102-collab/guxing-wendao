(function() {
  "use strict";
  if (window.KUN) return;
  const DIR = "r1305jiao/ql/", VER = "?v=" + (window.JIAO_M && JIAO_M.v || "?v=1").split("=")[1], TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  let IM = null, HOT = null, DK = null;
  const ok = (im) => !!(im && im.complete && im.naturalWidth), load = () => IM || (IM = (() => {
    const im = new Image();
    im.src = DIR + "chain.webp" + VER;
    try {
      window.IMG_GUARD && IMG_GUARD.bump(im);
    } catch (e) {
    }
    return im;
  })()), ready = () => ok(load());
  const cv = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const dark = () => {
    if (DK) return DK;
    const im = load(), w = im.width, h = im.height / 2, g = (DK = cv(w, h)).getContext("2d");
    g.drawImage(im, 0, 0, w, h, 0, 0, w, h);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(6,8,20,.66)";
    g.fillRect(0, 0, w, h);
    return DK;
  };
  const hot = () => {
    if (HOT) return HOT;
    const im = load(), w = im.width, h = im.height / 2, g = (HOT = cv(w, h)).getContext("2d");
    g.drawImage(im, 0, h, w, h, 0, 0, w, h);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(255,92,34,.86)";
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.35;
    g.drawImage(HOT, 0, 0);
    return HOT;
  };
  const WD = [[6, 62, 75], [7, 66, 78], [8, 62, 80], [8.5, 54, 82], [9, 46, 80], [10, 50, 60], [11, 50, 46], [12, 58, 42], [13, 72, 38], [14, 72, 35], [16, 70, 36], [17, 70, 32], [18, 64, 36], [19, 44, 52], [20, 52, 46], [21, 50, 60], [22, 36, 64], [24, 40, 58], [28, 40, 40]];
  const wide = (n) => {
    if (n <= WD[0][0]) return WD[0].slice(1);
    for (let i = 1; i < WD.length; i++) if (n <= WD[i][0]) {
      const a = WD[i - 1], b = WD[i], u = (n - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
    return WD[WD.length - 1].slice(1);
  };
  const mid = (L, n) => {
    const P = window.JL && JL.P || ZL.P, i = Math.floor(n), u = n - i, q = (j) => L.at(j, P[j][0], P[j][1]), a = q(i), b = q(i + 1), A = q(i - 1), B = q(i + 2), x0 = b[0] - A[0], y0 = b[1] - A[1], x1 = B[0] - a[0], y1 = B[1] - a[1], l0 = Math.hypot(x0, y0) || 1, l1 = Math.hypot(x1, y1) || 1, e = L.at(i, P[i][0] + 10, P[i][1]);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(y0 / l0 * (1 - u) + y1 / l1 * u, x0 / l0 * (1 - u) + x1 / l1 * u), Math.hypot(e[0] - a[0], e[1] - a[1]) / 10];
  };
  const loop = (L, o, j, front) => {
    const m = mid(L, o.n), s = m[3], r = o.r == null ? wide(o.n) : o.r.length ? o.r : [o.r, o.r], w = o.w || 24, R = (r[0] + r[1]) / 2 * s + w * 0.1, cc = (r[0] - r[1]) / 2 * s, k = (o.k == null ? 0.26 : o.k) * (front ? 1 : -1), gap = o.gap == null ? w * 1.06 : o.gap, off = (j - ((o.turns || 2) - 1) / 2) * gap, sl = 0.07 + 0.03 * j, tx = Math.cos(m[2]), ty = Math.sin(m[2]), nx = -ty, ny = tx;
    return (u) => {
      const th = Math.PI * u, c = cc + R * Math.cos(th), a = off + R * k * Math.sin(th) + (c - cc) * sl;
      return [m[0] + nx * c + tx * a, m[1] + ny * c + ty * a, Math.sin(th)];
    };
  };
  function lay(c, at, len, w, f) {
    const n = Math.max(1, Math.round(len / w)), m0 = c.getTransform();
    for (let i = 0; i < n; i++) {
      const p = at(i / n), q = at((i + 1) / n), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      c.setTransform(m0);
      c.transform((q[0] - p[0]) / l, (q[1] - p[1]) / l, -(q[1] - p[1]) / l, (q[0] - p[0]) / l, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      f(i, l, p[2] == null ? 1 : (p[2] + q[2]) / 2, (i + 0.5) / n);
    }
    c.setTransform(m0);
  }
  const put = (c, im, i, sy, l, w) => {
    const T = im.width / 2;
    c.drawImage(im, (i & 1) * T, sy, T, T, -l / 2 - 0.8, -w / 2, l + 1.6, w);
  };
  function wrap(c, L, o, front) {
    if (!ready() || !L) return;
    const w = o.w || 24, a0 = c.globalAlpha, A = o.a == null ? 1 : o.a, t = o.t || 0, im = load(), dk = dark(), ht = o.c === "b" ? null : hot(), H = im.height / 2, turns = o.turns || 2;
    if (A <= 0.01) return;
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    for (let j = 0; j < turns; j++) {
      const at = loop(L, o, j, front);
      let len = 0, p = at(0);
      for (let i = 1; i <= 12; i++) {
        const q = at(i / 12);
        len += Math.hypot(q[0] - p[0], q[1] - p[1]);
        p = q;
      }
      if (!front) {
        c.globalAlpha = a0 * A;
        lay(c, at, len, w, (i, l) => put(c, dk, i, 0, l, w));
        continue;
      }
      {
        const s = mid(L, o.n), ox = Math.cos(s[2]) * w * 0.16, oy = Math.sin(s[2]) * w * 0.16 + w * 0.1;
        c.save();
        c.globalAlpha = a0 * A * 0.34;
        c.translate(ox, oy);
        lay(c, at, len, w, (i, l) => put(c, dk, i, 0, l, w * 1.16));
        c.restore();
      }
      c.globalAlpha = a0 * A;
      lay(c, at, len, w, (i, l, z) => {
        put(c, im, i, 0, l, w);
        if (z < 0.9) {
          c.globalAlpha = a0 * A * (1 - z) * 0.8;
          put(c, dk, i, 0, l, w);
          c.globalAlpha = a0 * A;
        }
      });
      const g0 = o.glow || 0;
      if (g0 > 0.01) {
        c.globalCompositeOperation = "lighter";
        lay(c, at, len, w, (i, l, z) => {
          for (let g = g0 * z * (0.75 + 0.35 * Math.sin(t * 3.1 + i * 1.3 + j * 2)); g > 0.01; g -= 1) {
            c.globalAlpha = a0 * A * Math.min(1, g);
            put(c, ht || im, i, ht ? 0 : H, l, w);
          }
        });
        c.globalCompositeOperation = "source-over";
      }
    }
    c.restore();
    c.globalAlpha = a0;
  }
  const hook = (L, o) => {
    const m = mid(L, o.n), f = o.from || [m[0], m[1] - 1], d = (f[0] - m[0]) * -Math.sin(m[2]) + (f[1] - m[1]) * Math.cos(m[2]), p = loop(L, o, 0, true)(d > 0 ? 0 : 1);
    return [p[0], p[1]];
  };
  function link(c, A, B, o = {}) {
    if (!ready()) return () => A;
    const im = load(), w = o.w || 24, sag = o.sag || 0, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 + sag * 2, a0 = c.globalAlpha, al = o.a == null ? 1 : o.a, H = im.height / 2, ht = o.c === "b" ? null : hot(), qd = (u) => {
      const v = 1 - u;
      return [v * v * A[0] + 2 * v * u * mx + u * u * B[0], v * v * A[1] + 2 * v * u * my + u * u * B[1]];
    }, S = [0];
    let p = A;
    for (let i = 1; i <= 40; i++) {
      const q = qd(i / 40);
      S.push(S[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
      p = q;
    }
    const len = S[40], at = (s) => {
      if (s <= 0) return A;
      if (s >= len) return B;
      let j = 1;
      while (S[j] < s) j++;
      return qd((j - 1 + (s - S[j - 1]) / (S[j] - S[j - 1] || 1)) / 40);
    }, cut = o.to == null ? 1 : clamp(o.to, 0, 1), n = Math.max(1, Math.round(len / w));
    at.len = len;
    if (al <= 0.01) return at;
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.globalAlpha = a0 * al;
    const u2 = (u) => at(u * len);
    lay(c, u2, len, w, (i, l, z, u) => {
      if (u <= cut) put(c, im, i, 0, l, w);
    });
    if (o.glow) {
      c.globalCompositeOperation = "lighter";
      lay(c, u2, len, w, (i, l, z, u) => {
        if (u > cut) return;
        for (let g = typeof o.glow === "function" ? o.glow(u, i) : o.glow; g > 0.01; g -= 1) {
          c.globalAlpha = a0 * al * Math.min(1, g);
          put(c, ht || im, i, ht ? 0 : H, l, w);
        }
      });
    }
    c.restore();
    c.globalAlpha = a0;
    return at;
  }
  window.KUN = { wrap, link, hook, mid, wide, load, ready, free() {
    IM = HOT = DK = null;
  } };
})();
