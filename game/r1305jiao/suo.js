(function() {
  "use strict";
  if (window.SUO) return;
  const DIR = "r1305jiao/ql/", VER = "?v=" + (window.JIAO_M && JIAO_M.v || "?v=1").split("=")[1], IM = {}, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const load = (f) => IM[f] || (IM[f] = (() => {
    const im = new Image();
    im.onerror = () => {
      im._bad = 1;
    };
    im.src = DIR + f + ".webp" + VER;
    return im;
  })()), ok = (im) => im && im.complete && im.naturalWidth > 0;
  const FILES = ["zi", "chain", "halo"], ready = () => FILES.every((f) => ok(load(f))) && (!window.XING || XING.ready("b"));
  let DK = null;
  const darkChain = () => {
    if (DK) return DK;
    const im = load("chain"), c = document.createElement("canvas");
    c.width = im.width;
    c.height = im.height / 2;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0, im.width, c.height, 0, 0, im.width, c.height);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "rgba(6,14,34,.62)";
    g.fillRect(0, 0, c.width, c.height);
    return DK = c;
  };
  const R0 = { n: 7.6, a: 246, k: 0.47, star: 210, tilt: 0.02 };
  function make(L) {
    const Kk = window.JL.K, S = { rot: 0, spin: 0.12, want: 0.12, glow: 0.35, t: null, ox: 0, oy: 0, vx: 0, vy: 0, px: null, py: 0, pull: [0, 0], lit: null };
    const PJ = window.JL.P, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const neck = (n) => {
      const i = Math.floor(n), u = n - i, q = (j) => L.at(j, PJ[j][0], PJ[j][1]), a = q(i), b = q(i + 1), A = q(i - 1), B = q(i + 2), x0 = b[0] - A[0], y0 = b[1] - A[1], x1 = B[0] - a[0], y1 = B[1] - a[1], l0 = Math.hypot(x0, y0) || 1, l1 = Math.hypot(x1, y1) || 1;
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(y0 / l0 * (1 - u) + y1 / l1 * u, x0 / l0 * (1 - u) + x1 / l1 * u)];
    };
    S.zh = 1;
    S.grip = 0;
    S.ang = 0;
    S.broke = null;
    S.step = (t) => {
      const dt = S.t == null ? 0 : clamp(t - S.t, 0, 0.1);
      S.t = t;
      S.spin += (S.want - S.spin) * Math.min(1, dt * 3);
      S.rot = (S.rot + dt * S.spin * 0.16) % 1;
      S.ang += dt * (0.42 + 1.5 * clamp(S.grip, 0, 1.4) + S.spin * 0.5);
      const p = neck(R0.n);
      if (S.px == null) {
        S.px = p[0];
        S.py = p[1];
      }
      const ax = p[0] - S.px, ay = p[1] - S.py;
      S.px = p[0];
      S.py = p[1];
      if (dt > 0 && Math.hypot(ax, ay) < 60) {
        S.vx += -ax * 7 - S.ox * 90 * dt - S.vx * 9 * dt;
        S.vy += -ay * 7 - S.oy * 90 * dt - S.vy * 9 * dt;
        S.vx = clamp(S.vx, -160, 160);
        S.vy = clamp(S.vy, -160, 160);
        S.ox = clamp(S.ox + S.vx * dt, -7, 7);
        S.oy = clamp(S.oy + S.vy * dt, -10, 10);
      }
      const ax0 = wrap(p[2] - Math.PI / 2), r = ax0 * 0.62 + R0.tilt + 0.035 * Math.sin(t * 1.5) + S.ox * 8e-3, s = L.size ? L.size(7) : 1, k = Kk * s * (1 - 0.1 * clamp(S.grip, 0, 1.2));
      S.f = { x: p[0] + S.ox + S.pull[0], y: p[1] + S.oy + S.pull[1] + 2.4 * Math.sin(t * 1.3 + 0.8), ux: Math.cos(r), uy: Math.sin(r), r, k };
    };
    const spot = (th) => {
      const f = S.f, sn = Math.sin(th), cs = Math.cos(th), q = 1 + 0.07 * cs, a = R0.a * f.k * sn * q, b = R0.a * R0.k * f.k * cs * q;
      return [f.x + f.ux * a - f.uy * b, f.y + f.uy * a + f.ux * b];
    };
    S.hook = (th) => S.f ? spot(th) : [640, 360];
    const NL = 30;
    function ring(c, front) {
      const im = load("chain"), f = S.f;
      if (!ok(im) || !f || f.k < 0.02 || S.broke != null) return;
      const m0 = c.getTransform(), a0 = c.globalAlpha, dth = TAU / NL, W0 = im.width / 2, H0 = im.height / 2, w = R0.a * f.k * dth * 1.1, dk = darkChain(), up = Math.sqrt(1 - R0.k * R0.k), L1 = [];
      for (let i = 0; i < NL; i++) {
        const th = i * dth + S.rot * dth * 2, cs = Math.cos(th);
        if (front ? cs > -0.03 : cs <= 0.05) L1.push([cs, th, i]);
      }
      L1.sort((p, q) => front ? p[0] - q[0] : q[0] - p[0]);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      const set = (th, cs) => {
        const p = spot(th - dth / 2), q = spot(th + dth / 2), ex = q[0] - p[0], ey = q[1] - p[1], z = w * (1 + 0.1 * cs), g = 1.06;
        c.setTransform(m0);
        c.transform(ex * g, ey * g, -f.uy * z * up, f.ux * z * up, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
      };
      for (const [cs, th, i] of L1) {
        set(th, cs);
        c.globalAlpha = a0;
        c.drawImage(dk, (i & 1) * W0, 0, W0, H0, -0.5, -0.5, 1, 1);
        if (front) {
          c.globalAlpha = a0 * clamp(0.35 + 0.8 * Math.max(0, cs), 0, 1);
          c.drawImage(im, (i & 1) * W0, 0, W0, H0, -0.5, -0.5, 1, 1);
        }
      }
      c.globalCompositeOperation = "lighter";
      for (const [cs, th, i] of L1) {
        let g = (S.lit ? S.lit(i % 12, 12) : S.glow) * (front ? 0.3 + 0.7 * Math.max(0, cs) : 0.25) * S.zh;
        if (g <= 0.01) continue;
        set(th, cs);
        while (g > 0.01) {
          c.globalAlpha = a0 * Math.min(1, g);
          c.drawImage(im, (i & 1) * W0, H0, W0, H0, -0.5, -0.5, 1, 1);
          g -= 1;
        }
      }
      c.setTransform(m0);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a0;
    }
    const star = (half) => {
      const f = S.f, g = clamp(S.grip, 0, 1.4);
      return { x: f.x, y: f.y, r: R0.star * f.k * (1 + 0.012 * Math.sin((S.t || 0) * 2.3)), k: R0.k, a: f.r, rot: S.ang, ring: -S.ang * 0.5, c: "b", on: S.zh, hot: 0.1 + 0.1 * Math.sin((S.t || 0) * 2.1) + 0.55 * g, half, hole: 1, t: S.t || 0, thick: half > 0 ? 5 : 0 };
    };
    S.starAt = star;
    S.snap = () => {
      if (S.broke != null) return;
      S.o0 = star(0);
      S.o0.hole = 0;
      S.broke = S.t || 0;
      const f = S.f;
      S.fly = [];
      for (let i = 0; i < NL; i++) {
        const th = i / NL * TAU, p = spot(th), v = 150 + 190 * Math.random();
        S.fly.push({ x: p[0], y: p[1], vx: Math.sin(th) * v, vy: Math.cos(th) * v * R0.k - 190 - 130 * Math.random(), r: f.r + Math.random(), w: -9 + 18 * Math.random(), i, z: R0.a * f.k * TAU / NL * (1 + 0.1 * Math.cos(th)) });
      }
    };
    S.whole = () => {
      S.broke = null;
      S.fly = null;
    };
    S.back = (c) => {
      if (S.broke != null) return;
      ring(c, false);
      if (window.XING && S.zh > 0.01) XING.draw(c, star(-1));
    };
    S.front = (c) => {
      if (S.broke == null) {
        if (window.XING && S.zh > 0.01) XING.draw(c, star(1));
        ring(c, true);
        return;
      }
      const e = (S.t || 0) - S.broke;
      if (e > 1.7) return;
      if (window.XING) XING.burst(c, S.o0, e);
      const im = load("chain");
      if (!ok(im)) return;
      const W0 = im.width / 2, H0 = im.height / 2, a0 = c.globalAlpha;
      for (const q of S.fly) {
        c.save();
        c.globalAlpha = a0 * (1 - sm((e - 0.9) / 0.75));
        c.translate(q.x + q.vx * e, q.y + q.vy * e + 560 * e * e);
        c.rotate(q.r + q.w * e);
        c.drawImage(im, (q.i & 1) * W0, 0, W0, H0, -q.z / 2, -q.z / 2, q.z, q.z);
        c.restore();
      }
      c.globalAlpha = a0;
    };
    S.halo = (c, k = 1) => {
      const im = load("halo");
      if (!ok(im)) return;
      const p = L.at(1, 815, 0), r = L.rot(1), s = (L.size ? L.size(1) : 1) * Kk, a0 = c.globalAlpha;
      c.save();
      c.translate(p[0], p[1]);
      c.rotate(r);
      c.scale(s, s);
      c.globalCompositeOperation = "lighter";
      let g = k * (0.62 + 0.2 * Math.sin(S.t * 1.9) + 0.75 * Math.max(0, L.pw - 0.12));
      while (g > 0.01) {
        c.globalAlpha = a0 * Math.min(1, g);
        c.drawImage(im, 0, 0, 318, 295);
        g -= 1;
      }
      {
        const G = window.GUANG && GUANG.of(c);
        if (G) {
          G.save();
          G.globalAlpha = Math.min(1, a0 * k * (0.42 + 0.5 * Math.max(0, L.pw - 0.12)));
          G.drawImage(im, 0, 0, 318, 295);
          G.restore();
        }
      }
      c.restore();
    };
    return S;
  }
  function chain(c, A, B, o = {}) {
    const im = load("chain");
    if (!ok(im)) return;
    const w = o.w || 20, TW = im.width / 2, TH = im.height / 2, seg = TW * w / TH, sag = o.sag || 0, n = 40, P = [];
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 + sag * 2, dx = B[0] - A[0], dy = B[1] - A[1], D = Math.hypot(dx, dy) || 1, vb = o.vib || 0, tt = o.t || 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, v = vb ? vb * Math.sin(Math.PI * t) * Math.sin(tt * 47 + t * 9) : 0;
      P.push([u * u * A[0] + 2 * u * t * mx + t * t * B[0] - dy / D * v, u * u * A[1] + 2 * u * t * my + t * t * B[1] + dx / D * v]);
    }
    const L = [0];
    for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const len = L[n], cut = o.to == null ? 1 : o.to, at = (s) => {
      if (s <= 0) return P[0];
      if (s >= len) return P[n];
      let j = 1;
      while (L[j] < s) j++;
      const q = (s - L[j - 1]) / (L[j] - L[j - 1] || 1);
      return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * q, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * q];
    };
    const cnt = Math.max(1, Math.round(len / seg)), sl = len / cnt, m0 = c.getTransform(), a0 = c.globalAlpha, last = Math.ceil(cnt * cut);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    for (let pass = 0; pass < 2; pass++) {
      if (pass) {
        if (!o.glow) break;
        c.globalCompositeOperation = "lighter";
      }
      for (let i = 0; i < last; i++) {
        const p = at(i * sl), q = at((i + 1) * sl), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        let g = 1;
        if (pass) {
          g = o.glow((i + 0.5) / cnt, i);
          if (g <= 0.01) continue;
        }
        c.setTransform(m0);
        c.transform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        const sx = i % 2 * TW;
        while (g > 0.01) {
          c.globalAlpha = a0 * Math.min(1, g);
          c.drawImage(im, sx, pass ? TH : 0, TW, TH, -l / 2 - 0.8, -w / 2, l + 1.6, w);
          g -= 1;
        }
      }
    }
    if (o.glow && o.rune !== 0) {
      const ri = load("ring");
      if (ok(ri)) {
        const z = o.rune || w * 1.02;
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < last; i += 2) {
          const p = at((i + 1) * sl), q = at((i + 1.2) * sl), g0 = o.glow((i + 0.5) / cnt, i);
          let ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
          if (ang > 1.571) ang -= Math.PI;
          if (ang < -1.571) ang += Math.PI;
          c.setTransform(m0);
          c.translate(p[0], p[1]);
          c.rotate(ang * 0.55);
          for (let g = g0 * 0.9; g > 0.02; g -= 1) {
            c.globalAlpha = a0 * Math.min(1, g);
            c.drawImage(ri, (i / 2 + (o.r0 || 0)) % 12 * 96, 96, 96, 96, -z / 2, -z / 2, z, z);
          }
        }
      }
    }
    c.setTransform(m0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = a0;
    return at;
  }
  window.SUO = { make, chain, img: load, load: () => {
    FILES.forEach(load);
    window.XING && XING.load("b");
  }, ready, R0, sm, free() {
    for (const f in IM) delete IM[f];
    DK = null;
  } };
})();
