(function() {
  "use strict";
  if (window.XING) return;
  const DIR = "r1305jiao/ql/", VER = "?v=" + (window.JIAO_M && JIAO_M.v || "?v=1").split("=")[1], IM = {}, R = 236 / 640, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const load = (k) => IM[k] || (IM[k] = (() => {
    const im = new Image();
    im.decoding = "async";
    im.src = DIR + "x" + k + ".webp" + VER;
    try {
      window.IMG_GUARD && IMG_GUARD.bump(im);
    } catch (e) {
    }
    return im;
  })()), ok = (im) => !!(im && im.complete && im.naturalWidth);
  let SC = null;
  const sheet = () => SC || (SC = Object.assign(document.createElement("canvas"), { width: 256, height: 256 }));
  function draw(c, o) {
    const im = load(o.c || "b");
    if (!ok(im) || !(o.on > 5e-3)) return;
    const k = o.k == null ? 1 : o.k, on = o.on, hot = o.hot || 0, t = o.t || 0, a0 = c.globalAlpha, D = o.r / R, h = D / 2, rs = o.rot || 0, rr = o.ring == null ? -rs * 0.6 : o.ring;
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.translate(o.x, o.y);
    c.rotate(o.a || 0);
    c.scale(1, k);
    if (o.half) {
      c.beginPath();
      c.rect(-D, o.half > 0 ? 0 : -D, D * 2, D);
      c.clip();
    }
    if (o.hole) {
      c.beginPath();
      c.rect(-D, -D, D * 2, D * 2);
      for (let i = 0; i <= 6; i++) {
        const q = rs + i * TAU / 6, s = o.r * 0.505;
        c[i ? "lineTo" : "moveTo"](Math.cos(q) * s, Math.sin(q) * s);
      }
      c.clip("evenodd");
    }
    const cell = (i, g, al, mode, off = 0) => {
      if (al <= 4e-3) return;
      c.save();
      if (off) c.translate(0, off / Math.max(0.2, k));
      c.rotate(g);
      c.globalCompositeOperation = mode;
      for (let q = al; q > 4e-3; q -= 1) {
        c.globalAlpha = a0 * Math.min(1, q);
        i < 3 ? c.drawImage(im, i * 512, 0, 512, 512, -h, -h, D, D) : c.drawImage(im, (i - 3) * 256, 512, 256, 256, -h, -h, D, D);
      }
      c.restore();
    };
    const pu = 0.5 + 0.5 * Math.sin(t * 2.3 + (o.ph || 0)), w = o.w == null ? 1 : o.w;
    if (o.thick) {
      cell(0, rs, on * 0.55, "source-over", o.thick);
      cell(1, rs, on * 0.3, "source-over", o.thick);
    }
    cell(4, rr, on * w * (0.5 + 0.15 * pu + 0.8 * hot), "lighter");
    cell(3, rs, on * w * (0.8 + 0.28 * pu + 1.3 * hot), "lighter");
    cell(0, rs, on * 0.96, "source-over");
    cell(2, rr, on, "source-over");
    cell(1, rs, on, "source-over");
    if (hot > 0.01) {
      cell(1, rs, on * hot, "lighter");
      cell(2, rr, on * hot * 0.7, "lighter");
    }
    {
      const G = window.GUANG && GUANG.of(c);
      if (G) {
        G.save();
        if (o.half) {
          G.beginPath();
          G.rect(-D, o.half > 0 ? 0 : -D, D * 2, D);
          G.clip();
        }
        G.save();
        G.rotate(rs);
        G.globalAlpha = Math.min(1, a0 * on * (0.62 + 0.2 * pu + 0.6 * hot));
        G.drawImage(im, 512, 0, 512, 512, -h, -h, D, D);
        G.drawImage(im, 0, 0, 512, 512, -h, -h, D, D);
        G.restore();
        G.restore();
      }
    }
    {
      const s = sheet(), g = s.getContext("2d"), p = (t * 0.42 + (o.ph || 0) * 0.37) % 1.7 - 0.35;
      if (p > -0.3 && p < 1.3) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "copy";
        g.save();
        g.translate(128, 128);
        g.rotate(rs);
        g.drawImage(im, 0, 0, 512, 512, -128, -128, 256, 256);
        g.restore();
        g.globalCompositeOperation = "source-in";
        const L = g.createLinearGradient(20, 40, 236, 216);
        const e = (q, v) => L.addColorStop(clamp(q, 0, 1), o.c === "r" ? `rgba(255,226,160,${v})` : `rgba(214,246,255,${v})`);
        e(p - 0.16, 0);
        e(p - 0.03, 0.55);
        e(p, 0.95);
        e(p + 0.03, 0.5);
        e(p + 0.13, 0);
        g.fillStyle = L;
        g.fillRect(0, 0, 256, 256);
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = a0 * on * 0.85;
        c.drawImage(s, -h, -h, D, D);
      }
    }
    c.restore();
    c.globalAlpha = a0;
    c.globalCompositeOperation = "source-over";
  }
  const SH = [];
  for (let i = 0; i < 6; i++) {
    const q = -Math.PI / 2 + i * TAU / 6, p = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], d = TAU / 12;
    SH.push([p(q, 1.02), p(q + d, 0.58), p(q, 0.44)], [p(q, 1.02), p(q - d, 0.58), p(q, 0.44)], [p(q - d, 0.52), p(q + d, 0.52), [0, 0]]);
  }
  function burst(c, o, e) {
    const im = load(o.c || "b");
    if (!ok(im) || e < 0 || e > 1.3) return;
    const a0 = c.globalAlpha, D = o.r / R, h = D / 2, k = o.k == null ? 1 : o.k;
    c.save();
    c.imageSmoothingEnabled = true;
    c.translate(o.x, o.y);
    c.rotate(o.a || 0);
    c.save();
    c.scale(1, k);
    c.globalCompositeOperation = "lighter";
    {
      const f = Math.exp(-e * 7) * 2.2, z = 1 + e * 1.6;
      for (let q = f; q > 0.01; q -= 1) {
        c.globalAlpha = a0 * Math.min(1, q);
        c.drawImage(im, 0, 512, 256, 256, -h * z, -h * z, D * z, D * z);
      }
    }
    c.restore();
    {
      const G = window.GUANG && GUANG.of(c);
      if (G) {
        G.save();
        G.scale(1, k);
        G.globalAlpha = Math.min(1, a0 * 1.4 * Math.exp(-e * 4));
        G.drawImage(im, 0, 0, 512, 512, -h, -h, D, D);
        G.drawImage(im, 512, 0, 512, 512, -h, -h, D, D);
        G.restore();
      }
    }
    const fl = 1 - sm((e - 0.55) / 0.7), sp = 1 - Math.exp(-e * 3.2);
    SH.forEach((T, i) => {
      const m = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3], v = 1 + 0.7 * (i * 37 % 10 / 10), r0 = o.rot || 0, C = Math.cos(r0), S = Math.sin(r0), mx = m[0] * C - m[1] * S, my = m[0] * S + m[1] * C;
      c.save();
      c.translate(mx * o.r * (1 + sp * v), my * o.r * k * (1 + sp * v) + 150 * e * e * (o.g == null ? 1 : o.g));
      c.rotate((i % 2 ? 1 : -1) * (1.2 + i * 0.13) * e * 2);
      c.scale(1, k + (1 - k) * sp * 0.7);
      c.scale(Math.cos(e * (3 + i % 4)) * 0.5 + 0.5, 1);
      c.rotate(r0);
      c.translate(-m[0] * o.r, -m[1] * o.r);
      c.beginPath();
      T.forEach((p, j) => c[j ? "lineTo" : "moveTo"](p[0] * o.r, p[1] * o.r));
      c.closePath();
      c.clip();
      c.globalAlpha = a0 * fl;
      c.drawImage(im, 0, 0, 512, 512, -h, -h, D, D);
      c.drawImage(im, 512, 0, 512, 512, -h, -h, D, D);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = a0 * fl * 0.8 * Math.exp(-e * 1.6);
      c.drawImage(im, 512, 0, 512, 512, -h, -h, D, D);
      c.restore();
    });
    c.restore();
    c.globalAlpha = a0;
  }
  window.XING = { draw, burst, load: (...k) => (k.length ? k : ["b", "r"]).forEach(load), ready: (...k) => (k.length ? k : ["b", "r"]).every((q) => ok(load(q))), free() {
    for (const f in IM) delete IM[f];
    SC = null;
  } };
})();
