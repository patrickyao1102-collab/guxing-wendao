(function() {
  if (window.R1805M_ON || !window.R1805M || !window.R1805 || typeof drawUnit !== "function") return;
  window.R1805M_ON = 1;
  const { A, S: SP } = window.R1805M, D = "r1805/mob/", V = "?v=1", FPS = 24, pi = Math.PI;
  const clamp = (a, l = 0, h = 1) => Math.max(l, Math.min(h, a)), smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)), nowS = () => performance.now() / 1e3;
  const U = {
    tw_lutang: { id: 18, body: 205, skill: "落星锤", N: 24, hit: 13, melee: 1, arc: 4, lift: 1, travel: 778, fx: ["s18", "light0", "light1", "light2"], n0: 12, n1: 60 },
    tw_jingxiao: { id: 19, body: 205, skill: "锦鲤翻波", N: 24, hit: 13, melee: 0, arc: 0, travel: 331, fx: ["s19", "s30", "s240", "s241", "s242", "tw_jingxiao_fx"], n0: 12, n1: 70 },
    tw_yandiao: { id: 20, body: 178, skill: "双尾掠", N: 48, hit: 27, melee: 1, arc: 100, travel: 780, fx: ["fx20", "light0", "light2"], n0: 0, n1: 48 },
    tw_guiniang: { id: 21, body: 205, skill: "醉撞山门", N: 48, hit: 27, melee: 1, arc: 27, travel: 807, fx: ["fx21", "light0", "light2"], n0: 0, n1: 48 },
    tw_zhiyuan: { id: 22, body: 205, skill: "断线剪", N: 24, hit: 13, melee: 1, arc: 96, travel: 818, fx: ["s22", "s29", "s220", "s221", "s222"], n0: 12, n1: 60 },
    tw_gengyuan: { id: 23, body: 205, skill: "催更鼓", N: 48, hit: 31, melee: 0, arc: 0, travel: 331, fx: ["s23", "s28", "light0", "light1", "light2"], n0: 24, n1: 80 },
    tw_moxiao: { id: 24, body: 205, skill: "横扫千峰", N: 24, hit: 13, melee: 1, arc: 24, travel: 834, fx: ["s24", "s31", "s240", "s241", "s242"], n0: 12, n1: 70 },
    xuanque: { id: 25, body: 287, skill: "千钧落钥", N: 48, hit: 33, melee: 1, arc: 25, travel: 779, fx: ["fx25", "light0", "light2"], n0: 0, n1: 48 },
    yunxiu: { id: 26, body: 287, skill: "掌上开城", N: 24, hit: 13, melee: 0, arc: 0, travel: 331, fx: ["s26", "s32", "light0", "light1", "light2"], n0: 12, n1: 70 }
  };
  const KH = 1.1;
  const IM = {};
  function img(n) {
    let q = IM[n];
    if (!q) {
      const im = new Image();
      im.decoding = "async";
      q = IM[n] = { im, n: 0 };
      const src = D + n + (/_fx$/.test(n) ? ".jpg" : ".webp") + V;
      im.onerror = () => {
        if (q.n++ < 4) setTimeout(() => {
          im.src = src + "&r=" + q.n;
        }, 800 * q.n);
        else q.bad = 1;
      };
      im.src = src;
    }
    return q.im.complete && q.im.naturalWidth ? q.im : null;
  }
  const need = (k) => ["_idle", "_attack", "_hit", "_death"].map((s) => k + s).concat(U[k].fx);
  const load = (ks) => ks.map((k) => U[k] ? need(k).map(img).every(Boolean) : true).every(Boolean);
  if (window.R846Memory) R846Memory.onBattleEnd(() => {
    setTimeout(() => {
      if (typeof battle !== "undefined" && battle) return;
      for (const n in IM) {
        try {
          IM[n].im.onerror = null;
          IM[n].im.removeAttribute("src");
        } catch (e) {
        }
        delete IM[n];
      }
    }, 300);
  });
  R1805.preMob = (ks) => load(ks);
  let g = ctx, lightClock = 0;
  const DRAW = {};
  function painted(id, j, x, y, w, h, a, add = false) {
    const n = id < 3 ? "light" + id : ([20, 21, 25].includes(id) ? "fx" : "s") + id, im = img(n), f = SP[n] && SP[n][j];
    if (!im || !f || a <= 0) return;
    g.save();
    g.globalAlpha *= clamp(a);
    if (add) g.globalCompositeOperation = "screen";
    g.drawImage(im, f[0], f[1], f[2], f[3], x - w / 2, y - h / 2, w, h);
    g.restore();
  }
  const cel = (id, n) => {
    const L = SP[([20, 21, 25].includes(id) ? "fx" : "s") + id], f = L && L[n];
    return f ? { width: f[2], height: f[3] } : { width: 1, height: 1 };
  };
  const len = (id) => (SP[([20, 21, 25].includes(id) ? "fx" : "s") + id] || []).length;
  function shadow(x, y, w, a = 0.94) {
    g.save();
    g.globalAlpha *= clamp(a) * 0.55;
    const r = g.createRadialGradient(x, 0, 0, x, 0, w / 2);
    r.addColorStop(0, "rgba(12,8,14,.9)");
    r.addColorStop(0.6, "rgba(12,8,14,.5)");
    r.addColorStop(1, "rgba(12,8,14,0)");
    g.translate(0, y);
    g.scale(1, 0.13);
    g.fillStyle = r;
    g.fillRect(x - w / 2, -w / 2, w, w);
    g.restore();
  }
  function radiance(x, y, w, h, a, core = false) {
    const k = h < w * 0.53 ? 0 : 2;
    painted(k, 3 + Math.floor(lightClock / 3) % 5, x, y, w * 1.94, h * 2.18, a * (core ? 0.87 : 0.68), true);
  }
  function four(id, j, p, x, y, front) {
    const d = j - p, k = d + 6;
    function lay(f, X, Y, w, h, v = 1) {
      if (f < 0 || f >= 24) return;
      g.save();
      g.beginPath();
      if (front) g.rect(-900, 502, 3e3, 500);
      else g.rect(-900, -600, 3e3, 1102);
      g.clip();
      painted(id, f, X, Y, w, h, v);
      g.restore();
    }
    if (id === 21 && k >= 0 && k < 24) {
      const u = smooth(k / 7), w = k < 6 ? 87 + 142 * u : 274 + Math.min(205, (k - 6) * 34), h = w * 0.63, tx = 688 + 301 * u + Math.max(0, k - 7) * 6, ty = 375 + 162 * u - 118 * Math.sin(pi * u);
      lay(k, tx, ty - h * 0.45, w, h, 1 - smooth((k - 19) / 5));
    }
    if (id === 20 && k >= 0 && k < 24) {
      const t = clamp(k / 11), w = 254 + 201 * t;
      lay(k, 630 + 465 * t, 430 - 43 * Math.sin(t * pi) + d * 1.2, w * 0.93, w * 0.44, 1 - smooth((k - 18) / 6));
    }
    if (id === 25) {
      const f = d + 4;
      if (f >= 0 && f < 24) {
        const u = clamp(f / 4), c = cel(25, f);
        let h = 365 + 42 * Math.sin(clamp(f / 13) * pi);
        const w = h * clamp(c.width / c.height, 0.38, 1.6), bottom = 125 + 422 * u * u + 32 * smooth((f - 2) / 3);
        if (f >= 12) h *= 1 - 0.67 * smooth((f - 12) / 11);
        lay(f, 887 + 28 * u, bottom - h / 2, w, h, 1 - smooth((f - 19) / 4));
      }
    }
  }
  function finale(id, d, pass2) {
    const rise = (a, b) => smooth((d - a) / (b - a)), env = (a, b, c, e) => rise(a, b) * (1 - rise(c, e)), water = id !== 26;
    const light = (k, n, x, y, w, h, a) => painted((water ? 240 : 0) + k, clamp(Math.floor(n), 0, 11), x, y, w, h, a, true), put = (k, n, x, y, w, h, a = 1, add = false) => {
      if (n >= 0 && n < len(k) && a > 0) painted(k, n, x, y, w, h, a, add);
    };
    const highlight = env(-13, -1, id === 24 ? 15 : 4, id === 24 ? 31 : 20), frame = clamp(4 + Math.floor((d + 2) / 5), 3, 7);
    if (d < -16 || d > 32) return;
    if (pass2 === 0) {
      const tx = id === 24 ? 906 : 953;
      light(0, frame, tx, 519, 615, 153, 0.86 * highlight);
      light(0, frame, tx, 536, 431, 85, 0.96 * highlight);
      light(0, frame, 331, 514, 321, 87, 0.54 * highlight);
      light(2, frame, tx, 367, 556, 354, 0.59 * highlight);
    }
    if (id === 24) {
      const source = (t) => t < 0 ? t + 8 : t < 16 ? 8 + Math.floor(t * 6 / 16) : t - 2;
      if (pass2 === 0) {
        const n = source(d), w = 274 + 486 * rise(-10, 1) - 94 * rise(15, 25), cx = 460 + 401 * rise(-10, 1) + 56 * rise(0, 17) + 43 * rise(15, 26);
        if (n >= 0 && n < 24) {
          const im = cel(24, n), h = w * clamp(im.height / im.width, 0.18, 0.415);
          put(24, n, cx, 493 + 11 * rise(1, 16) + 25 * rise(15, 25) - h / 2, w, h, env(-9, -4, 15, 26));
          if (d >= 0 && d < 16) put(24, n, cx, 493 + 11 * rise(1, 16) - h / 2, w, h, 0.22 + 0.17 * rise(8, 13), true);
        }
        light(1, 5 + d * 0.66, 965, 403, 434, 230, env(-4, 0, 4, 11) * 0.66);
        light(1, frame, 875 + 42 * rise(1, 16), 514, 507, 80, 0.77 * highlight);
        if (d >= 15) {
          const l = rise(15, 30);
          put(31, Math.floor((d - 15) * 0.75), 839 + 109 * l, 349 - 36 * l, 717 - 124 * l, 257, env(14, 18, 23, 31));
        }
      }
      if (pass2 === 2) {
        light(0, frame, 941, 540, 523, 74, 0.5 * highlight);
        light(1, 4 + d * 0.46, 914, 504, 475, 116, env(-4, 0, 7, 13));
        const n = source(d - 3);
        put(24, n, 774 + 222 * rise(-6, 15), 521, 487, 84, env(-5, 2, 15, 27) * 0.81);
        if (d >= 19) put(31, d - 19, 928 + 63 * rise(19, 31), 492, 477, 120, 0.84 * env(18, 21, 26, 31));
      }
      return;
    }
    if (id === 19) {
      const foam = (start, tx, ty, width, height) => {
        const t = d - start;
        if (t < 0 || t > 16) return;
        const f = Math.floor(t * 0.72), a = env(start - 1, start + 3, start + 10, start + 17), w = width * (0.63 + 0.37 * smooth(t / 8)), h = height * (0.44 + 0.56 * Math.sin(pi * t / 16));
        put(30, f, tx, ty - h / 2, w, h, a);
        light(0, f, tx, ty - 14, w * 1.45, 96, a);
      };
      if (pass2 === 0) {
        light(0, frame, 599, 515, 561, 124, 0.9 * env(-16, -7, -3, 10));
        foam(-15, 514, 528, 397, 212);
        foam(-3, 973, 549, 536, 298);
        if (d >= -3 && d <= 11) {
          const im = img("tw_jingxiao_fx"), f = d + 12;
          if (im) {
            g.save();
            g.globalCompositeOperation = "screen";
            g.globalAlpha *= 0.72 * env(-4, 0, 4, 12);
            g.drawImage(im, f % 8 * 384, Math.floor(f / 8) * 288, 384, 288, 657, 230, 594, 383);
            g.restore();
          }
        }
      }
      if (pass2 === 1 && d >= -12 && d <= 8) {
        const poses = [0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 12, 12, 13, 14, 15, 15], t = (d + 12) / 20, f = poses[Math.floor(d) + 12], im = cel(19, f), X = 476 + 546 * t, Y = 488 - 208 * (4 * t * (1 - t)) + 22 * t, ratio = 0.79 + 0.13 * Math.sin(pi * t), w = im.width * ratio, h = im.height * ratio, al = env(-13, -10, 6, 9);
        light(2, frame, X, Y, 388, 289, 0.52 * al);
        put(19, f, X, Y, w, h, al);
      }
      if (pass2 === 2) {
        foam(-13, 484, 538, 306, 110);
        foam(3, 987, 568, 439, 143);
        light(1, 4 + d * 0.57, 936, 454, 321, 220, env(-3, 1, 4, 12) * 0.7);
      }
      return;
    }
    if (id === 26) openGate(d, pass2, light, put, rise, env);
  }
  function openGate(d, pass2, light, put, rise, env) {
    const track = [[402, 291], [405, 291], [410, 293], [412, 291], [416, 285], [420, 284], [425, 289], [441, 292], [451, 295], [454, 298], [455, 300], [466, 305], [451, 322], [453, 320], [458, 316], [462, 316]];
    let [X, Y] = track[clamp(d + 12, 0, 15)];
    X += 16 * rise(-11, -8) + 40 * rise(2, 8);
    const open = env(-13, -10, 8, 15), beam = env(-5, -1, 3, 11);
    if (pass2 === 0) {
      light(2, 4 + rise(-4, 4) * 2, X, Y - 34, 419, 271, 0.71 * open);
      light(0, 5, X, Y - 3, 384, 100, 0.87 * open);
      light(0, 5, 725, 526, 590, 141, beam * 0.64);
      light(1, 4 + d * 0.54, 972, 433, 393, 305, env(-4, 1, 4, 13));
      light(2, 5 + d * 0.34, 962, 423, 395, 332, env(-3, 0, 3, 12) * 0.66);
    }
    if (pass2 === (d >= 4 ? 0 : 1) && open > 0) {
      const j = clamp(d + 12, 0, 15), c = cel(26, j), w = [81, 105, 132, 158, 172, 188, 210, 221, 226, 232, 238, 241, 245, 246, 246, 246][j], h = w * c.height / c.width, bottom = Y + Math.max(0, j - 11) * 6 + 9;
      put(26, j, X, bottom - h / 2, w, h, open);
      const gx = X + w * 0.104, gy = Y - 24;
      if (d >= -5 && d < 12) {
        const f = clamp(Math.floor((d + 5) * 0.72), 0, 11), reach = 55 + 474 * rise(-5, 1);
        g.save();
        g.translate(gx, gy);
        g.rotate(0.324);
        put(32, f, reach / 2, 0, reach, 42 + 172 * rise(-4, 2), beam, true);
        g.restore();
        light(2, f, gx, gy, 124, 101, beam * 0.94);
      }
    }
    if (pass2 === 2) {
      light(0, 4 + d * 0.39, 956, 538, 570, 99, env(-5, 0, 4, 15));
      light(1, 4 + d * 0.56, 934, 501, 353, 144, env(-3, 1, 5, 13) * 0.86);
    }
  }
  function spell(id, d, x, y, pass2) {
    if ([24, 19, 26].includes(id)) return finale(id, d, pass2);
    const tint = id === 22 ? 220 : 0, uv = (n, start, l) => smooth((n - start) / l), env = (n, a, b, c, e) => uv(n, a, b - a) * (1 - uv(n, c, e - c)), light = (k2, f, X, Y, w, h, v) => painted(tint + k2, clamp(Math.floor(f), 0, 11), X, Y, w, h, v, true), put = (k2, f, X, B, w, h, v) => {
      if (f >= 0 && f < len(k2)) painted(k2, f, X, B - h / 2, w, h, v);
    };
    if (id === 23) {
      for (const beat of [18, 36]) {
        const t = d - beat;
        if (t < -12 || t > 19) continue;
        const f = t + 9, u = uv(t, -7, 10), xx = 391 + 568 * u, bright = env(t, -8, 0, 4, 17);
        if (pass2 === 0) {
          light(0, f * 0.43, xx, 526, 420 + 270 * u, 126, bright);
          light(1, 4 + (t + 6) * 0.72, 366, 445, 202, 163, env(t, -9, -6, -5, 2));
          light(2, 4 + (t + 6) * 0.82, 347, 446, 142, 114, env(t, -9, -6, -5, 1));
          light(2, 4 + t * 0.45, xx, 480, 435, 217, 0.75 * bright);
          light(1, 4 + t * 0.55, xx + 17, 462, 445, 274, env(t, -6, -1, 4, 12) * 0.95);
          for (const [shift, offset, spread, base, mult] of [[0, 26, 309, 509, 1], [3, -124, 280, 539, 0.74]]) {
            const n = f - shift;
            if (n < 0 || n > 23) continue;
            const c = cel(23, n), w = spread * (0.68 + 0.61 * u), h = clamp(c.height / c.width, 0.19, 0.57) * w * mult, pos = xx + offset - Math.max(0, shift) * 34, v = env(n, -1, 4, 16, 24);
            shadow(pos, base - 6, w * 1.07, 0.85 * v);
            put(23, n, pos, base, w, h, v);
          }
        }
        if (pass2 === 2) {
          const n = t + 8, v = env(n, 0, 5, 15, 24);
          if (n >= 0 && n < 24) {
            const c = cel(23, n), w = 292 + 137 * u, h = clamp(c.height / c.width, 0.15, 0.56) * w * 0.53;
            shadow(xx - 8, 574, w * 1.08, 0.82 * v);
            put(23, n, xx - 8, 583, w, h, v);
            light(0, 4 + 0.32 * t, xx, 561, w + 90, 79, 0.94 * v);
            light(2, 4 + t * 0.44, xx - 20, 540, 322, 96, 0.86 * v);
            light(1, 4 + t * 0.45, xx - 38, 535, 419, 152, 0.74 * v);
            light(1, 4 + t * 0.68, xx, 528, w * 1.05, 105, env(t, -5, 1, 3, 10) * 0.86);
          }
          for (const [off, tx, ty, w, height] of [[-4, 590, 528, 97, 139], [0, 1096, 546, 113, 163]]) {
            const a = t - off;
            if (a < -4 || a > 15) continue;
            const l = clamp(a / 13), b = Math.sin(pi * l), X = tx + l * 61, Y = ty - b * height, op = env(a, -4, 1, 11, 16);
            shadow(X, ty, w, 0.72 * op * (1 - 0.58 * b));
            light(2, 4 + 2 * b, X - 6, Y - 35, w * 1.94, w * 1.6, op * 0.64);
            put(28, Math.round(l * 11), X, Y, w, w * 0.82, op);
          }
        }
      }
      return;
    }
    const power = env(d, -14, 0, 4, 21), k = clamp(Math.floor(5 + d * 0.39), 0, 11);
    if (!power) return;
    if (pass2 === 0) {
      const dest = id === 18 ? 887 : 936;
      light(0, k, dest, 519, 614, 154, 0.83 * power);
      light(0, k, dest, 536, 446, 83, 0.95 * power);
      light(0, k, x, 512, 336, 105, 0.5 * power);
      if (id !== 18) light(1, k, dest, 514, 515, 75, 0.79 * power);
      light(2, k, dest, id === 18 ? 485 : 364, 540, 347, 0.65 * power);
      if (id === 18) {
        const n = d + 6;
        if (n >= 0 && n < 24) {
          const c = cel(18, n), grow = uv(d, -3, 6), w = 103 + 481 * grow, h = w * clamp(c.height / c.width, 0.2, 0.7);
          put(18, n, 884 + 34 * grow, 556, w, h, env(d, -6, 0, 10, 18));
        }
        if (d < 1) light(2, k, x + (d < -3 ? 10 : 110), y - (d < -3 ? 200 : 53), 234, 205, env(d, -12, -5, -2, 1));
        light(1, 4 + d * 0.55, 885, 426, 521, 374, env(d, -3, 0, 5, 15));
      } else if (id === 22) {
        const n = d + 11, u = uv(d, -12, 13), v = env(d, -12, -6, 7, 16), w = 175 + 312 * u, X = 435 + 393 * u + 42 * uv(d, 1, 13), B = 411 - 81 * Math.sin(pi * u) + 12 * uv(d, 0, 13);
        if (n >= 0 && n < 24) {
          light(2, k, X, B - 116, w * 1.33, 315, 0.53 * v);
          put(22, n, X, B, w, 237 * (0.51 + 0.49 * u), v);
        }
        light(1, 5 + d * 0.62, 966, 310, 378, 287, env(d, -4, 0, 4, 12));
      }
    }
    if (pass2 === 1 && id === 18) {
      const w = 194 + 240 * uv(d, -1, 5);
      put(18, d + 5, 900, 570, w, w * 0.26, env(d, -3, 0, 8, 18));
    }
    if (pass2 === 1 && id === 22 && d >= -9 && d <= 15) {
      const q = d < 0 ? Math.floor((d + 9) * 4 / 9) : 4 + Math.floor(d / 2);
      put(29, q, 936, 348 + 78 * uv(d, 0, 15), 397 + 251 * uv(d, -2, 13), 126, 0.92 * env(d, -9, -3, 9, 16));
    }
    if (pass2 === 2) {
      light(0, k, 941, 540, 523, 74, 0.5 * power);
      if (id === 18) {
        light(1, 4 + d * 0.68, 886, 514, 354, 178, env(d, -2, 1, 4, 11));
        light(2, 5 + d * 0.86, 886, 532, 239, 149, 0.95 * env(d, -3, 0, 3, 10));
      } else if (id === 22) {
        light(1, 4 + d * 0.54, 928, 381, 270, 140, env(d, -4, 0, 4, 10) * 0.92);
        light(1, 4 + d * 0.4, 925, 522, 375, 115, env(d, -5, 0, 7, 16));
        light(2, 5 + d * 0.38, 970, 292, 298, 173, 0.74 * env(d, -4, 0, 5, 13));
      }
    }
  }
  let ACT = null;
  const st = (u) => u._f5s || (u._f5s = { clip: "idle", t0: nowS() - Math.random() * 3 });
  function sample(q) {
    const c = U[q.k], n = Math.min(c.n1 - 1, c.n0 + Math.floor((nowS() - q.t0) * FPS + 1e-6)), long = c.N > 24, changed = [18, 19, 22, 24, 26, 23].includes(c.id), single = changed && c.id !== 23;
    const inAtk = changed ? n >= 24 && n < 24 + c.N : n < c.N, j = changed ? n < 24 ? 60 + n : n < 24 + c.N ? n - 24 : n - 24 - c.N : n, peak = c.hit - 1;
    let x = 331, ground = 514, air = 0;
    if (inAtk && c.melee) {
      const u = smooth((j - (long ? 6 : 2)) / (peak - (long ? 6 : 2))) * (1 - smooth((j - peak - (long ? 4 : 1)) / (c.N - peak - (long ? 5 : 2))));
      x += u * ((c.id === 21 ? 847 : c.id === 25 ? 726 : c.travel) - 331);
      ground += u * 24;
      if (c.id === 20) air = 89 * Math.sin(pi * clamp((j - 5) / 25)) + 34 * Math.sin(pi * clamp((j - 33) / 13));
      else if (c.id === 25) air = 86 * Math.sin(pi * clamp((j - 22) / 10));
      else if (c.id !== 21) air = c.arc * Math.sin(clamp((j - 3) / 10) * pi);
    } else if (inAtk && c.id === 23) air = 68 * Math.sin(pi * clamp((j - 18) / 12));
    return { c, n, j, inAtk, x, y: ground - air, ground, fxT: changed ? n - 24 - (single ? 12 : 0) : -99, peak, long, changed, over: (nowS() - q.t0) * FPS >= c.n1 - c.n0 };
  }
  function enter(q) {
    const m = q.u, t = q.P, sx = (t.x - q.x0) / 621, k = KH, sl = (t.y - q.y0 - 24 * k) / 621;
    ctx.save();
    ctx.transform(sx, sl, 0, k, q.x0 - 331 * sx, q.y0 - 514 * k - 331 * sl);
    g = ctx;
    lightClock = Math.floor((nowS() - q.t0) * FPS);
  }
  const toReal = (q, x, y) => {
    const t = q.P, sx = (t.x - q.x0) / 621, sl = (t.y - q.y0 - 24 * KH) / 621;
    return [q.x0 + (x - 331) * sx, q.y0 + (y - 514) * KH + (x - 331) * sl];
  };
  function pass(q, p) {
    const s = sample(q);
    enter(q);
    try {
      if (s.changed) spell(s.c.id, s.fxT, s.x, s.y, p);
      else if (s.inAtk) {
        if (p === 0) {
          radiance(s.x + 34, s.y - 38, 98, 49, 0.42 * smooth(s.j / 6) * (1 - smooth((s.j - s.c.N + 8) / 8)), true);
          const h = s.j - s.peak;
          if (h >= 0 && h < 12) painted(0, h, 952, 538, 307, 98, 0.9, true);
          if (s.c.id === 21) four(21, s.j, s.peak, s.x, s.y, false);
        }
        if (p === 1 && s.c.id !== 21) four(s.c.id, s.j, s.peak, s.x, s.y, false);
        if (p === 2) four(s.c.id, s.j, s.peak, s.x, s.y, true);
      }
    } finally {
      ctx.restore();
    }
  }
  try {
    Object.defineProperty(IMG, "__f5_none", { get() {
      return void 0;
    }, configurable: true });
  } catch (e) {
  }
  function body(u, k, clip, f, x, y, bh) {
    const old = clip === "hit" || clip === "death", m = old ? [24, 320, 288, 6, 160, 258, { tw_yandiao: 186, tw_jingxiao: 224, tw_zhiyuan: 195 }[k] || 225] : A[k + "_" + clip], im = img(k + "_" + clip);
    if (!m || !im) return false;
    const [n, w, h, cols, ax, ay, b] = m, i = clamp(f, 0, n - 1), s = bh / b;
    ctx.drawImage(im, i % cols * w, Math.floor(i / cols) * h, w, h, x - ax * s, y - ay * s, w * s, h * s);
    return true;
  }
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    const k = u && u._f5 && u.side === "enemy" && u._mk, c = k && U[k];
    if (!c) return o.apply(this, arguments);
    if (!img(k + "_idle")) {
      load([k]);
      return o.apply(this, arguments);
    }
    const s = st(u), t = nowS(), bh = c.body * KH;
    if (!s.h) {
      s.h = 1;
      u.h = bh * 0.96;
    }
    if (!u.alive) {
      if (!s.dead) {
        s.dead = t;
        s.x = u.x;
        s.y = u.y;
        if (ACT && ACT.u === u) ACT = null;
      }
      const f2 = Math.floor((t - s.dead) * FPS), a = 1 - clamp((t - s.dead - 1.1) / 0.7);
      if (a > 0) {
        ctx.save();
        ctx.globalAlpha *= a;
        body(u, k, img(k + "_death") ? "death" : "idle", Math.min(23, f2), u.x, u.y, bh);
        ctx.restore();
      }
      return;
    }
    s.dead = 0;
    const q = ACT && ACT.u === u ? ACT : null;
    if (u.hurt > 0.6 && s.clip === "idle" && !q && !s.hl) {
      s.clip = "hit";
      s.t0 = t;
      s.hl = 1;
    }
    if (u.hurt < 0.2) s.hl = 0;
    {
      const kk = u.key, mk = u._mk;
      u.key = "__f5_none";
      u._mk = null;
      try {
        o.apply(this, arguments);
      } finally {
        u.key = kk;
        u._mk = mk;
      }
    }
    let x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), f = Math.floor((t - s.t0) * FPS), clip = s.clip;
    if (q) {
      const a = sample(q);
      [x, y] = toReal(q, a.x, a.y);
      clip = a.inAtk ? "attack" : "idle";
      f = a.j;
      if (clip === "attack" && !img(k + "_attack")) clip = "idle";
      if (a.c.melee && a.inAtk) {
        const [gx, gy] = toReal(q, a.x, a.ground);
        g = ctx;
        shadow(gx, gy, bh * 1.05, 0.8);
      }
    } else if (clip === "hit") {
      if (f >= 24 || !img(k + "_hit")) {
        s.clip = clip = "idle";
        s.t0 = t;
        f = 0;
      }
    }
    if (clip === "idle" && !q) f = Math.floor((t - s.t0) * FPS) % 84;
    if (clip === "idle" && q) f = f % 84;
    ctx.save();
    if (u.hurt > 0.55 && !q) ctx.filter = "brightness(1.5)";
    body(u, k, clip, f, x, y, bh);
    ctx.restore();
    if (q) pass(q, 1);
  })(drawUnit);
  drawFx = /* @__PURE__ */ ((o) => function(layer) {
    const q = ACT;
    if (q && !(typeof battle !== "undefined" && battle)) ACT = null;
    if (ACT && !layer) {
      const s = sample(q), a = s.changed ? smooth((s.fxT + 16) / 13) * (1 - smooth((s.fxT - 8) / 17)) : smooth(s.j / 9) * (1 - smooth((s.j - s.c.N + 9) / 9)) * 0.6;
      if (a > 0) {
        ctx.save();
        ctx.globalAlpha *= 0.3 * clamp(a);
        ctx.fillStyle = "#170f19";
        ctx.fillRect(-W, -H, 3 * W, 3 * H);
        ctx.restore();
      }
      pass(q, 0);
    }
    const r = o.apply(this, arguments);
    if (ACT && (layer || 0) === 1) pass(ACT, 2);
    return r;
  })(drawFx);
  const snd = (k, v = 1) => {
    try {
      playSnd(k, v);
    } catch (e) {
    }
  };
  const waitF = async (q, n) => {
    while (ACT === q && (nowS() - q.t0) * FPS < n) await nextFrame();
  };
  function hurt(e, P, k = 1) {
    if (!P || !P.alive) return;
    let { d, crit } = dmgCalc(e, P, k, 0.08);
    if (P.buffs.def) {
      d = Math.round(d * 0.4);
      delete P.buffs.def;
      floatText(P.x, P.y - P.h - 10, "格挡", "#9fd3ff", 36);
    } else if (P.buffs.shield) {
      d = Math.round(d * 0.5);
      P.buffs.shield--;
      if (!P.buffs.shield) delete P.buffs.shield;
    }
    applyDamage(P, d, crit);
    snd("sfx_hurt");
  }
  async function AI(e, b) {
    const k = e._mk, c = U[k];
    if (!c || !img(k + "_attack") || !c.fx.every((n) => img(n))) {
      load([k]);
      return false;
    }
    const hs = (b.heroes || [b.P]).filter((h) => h && h.alive);
    if (!hs.length) return true;
    const P = hs[Math.floor(Math.random() * hs.length)], q = ACT = { u: e, k, P, t0: nowS(), x0: e.x + (e.ox || 0), y0: e.y + (e.oy || 0) };
    const s0 = st(e);
    s0.clip = "idle";
    floatText(e.x + 30, e.y - e.h - 26, c.skill, "#ffe79f", 46, 1.1, BRUSH);
    snd("sfx_charge", 0.5);
    const at = (c.id === 23 ? 24 : c.n0 === 12 ? 24 : 0) + c.hit - 1 - c.n0;
    const knock = async (p, w) => {
      const t = nowS();
      while (nowS() - t < 0.55 && P.alive) {
        P.ox = w * Math.sin(clamp((nowS() - t) / 0.55) * pi);
        await nextFrame();
      }
      P.ox = 0;
    };
    if (c.id === 23) {
      await waitF(q, 18);
      snd("sfx_boom", 0.5);
      S.shake = 6;
      knock(P, 16);
      await waitF(q, 36);
    } else await waitF(q, at);
    if (ACT !== q) return true;
    hurt(e, P);
    snd(c.id === 19 ? "sfx_boom" : c.melee ? "sfx_claw" : "sfx_boom", 0.7);
    S.shake = c.body > 250 ? 12 : 8;
    knock(P, c.N > 24 ? 40 : 26);
    await waitF(q, c.n1 - c.n0);
    if (ACT === q) ACT = null;
    const s = st(e);
    s.clip = "idle";
    s.t0 = nowS() - (c.id < 99 ? 0 : 0);
    await sleep(120);
    return true;
  }
  R1805.mobAI = AI;
  R1805.mobU = U;
  R1805.mobReady = (k) => load([k]);
  R1805.mobAct = () => ACT;
})();
