(function() {
  "use strict";
  const S0 = window.R1320S;
  if (!S0 || S0.up) return;
  S0.up = 1;
  const K = S0.kit, { T, img, ok, X_, film, glow, column, pin, liu, gain, bloom, pop, mkTurn, pose0, snow, want, FX, Z, SHAPE, mixPose, caption, WHO } = K, { N, P, ARC, SL, SN, curve, sm, clamp, mix, road, along, follow, wave, fan, idle } = ZL, TAU = Math.PI * 2;
  const TX = { lt_074: ["墨渊长老", "八百年了。你做到了。", 3.37], lt_075: ["墨渊长老", "当年我说过，你哪天化龙，我哪天放你走。今日，我守约。", 7.68], lt_051: ["金龙", "多谢前辈。", 2.17], lt_052: ["金龙", "玄锋，阿满……天亮了。", 4.05], lt_076: ["叶孤星", "长老，当年为何非锁它不可？", 2.59], lt_077: ["墨渊长老", "那时它性子烈。一旦闹起来，前三层的生灵都要遭殃。", 5.22], lt_078: ["林雪", "如今放它走，长老放心了？", 2.59], lt_079: ["墨渊长老", "它化了龙，心也静了。当年说过的话，自该算数。", 6.11], lt_126: ["云霆", "灯还亮着。", 1.15], lt_127: ["叶孤星", "让它亮着吧。走，出去看看天。", 2.8] };
  const dur = (id) => S0.DUR && S0.DUR[id] || TX[{ lt_049: "lt_074", lt_050: "lt_075" }[id] || id][2];
  const U = { a: T.cut };
  U.p = U.a;
  U.h = U.p + 4.95;
  U.c = U.h + 3.82;
  U.d = U.c + 6.4;
  U.pass = [0.87, 2.97, 4.58, 5.62];
  U.out = U.d + 0.85;
  U.hit = U.out + 1.5;
  U.lao = U.hit + 1.15;
  U.l74 = U.l49 = U.lao + 2.3;
  U.l75 = U.l50 = U.l74 + dur("lt_074") + 0.3;
  U.lift = U.l75 + dur("lt_075") + 0.1;
  U.hold = U.lift + 0.62;
  U.cut = U.hold + 0.35;
  U.rel = U.cut + 4 / 24;
  U.open = U.rel + 0.2;
  U.bow = U.open + 2.5;
  U.l51 = U.bow + 0.55;
  U.dive = U.l51 + dur("lt_051") + 0.1;
  U.halt = U.dive + 5;
  U.l52 = U.halt + 1.15;
  U.lin = U.l52 + dur("lt_052") + 0.25;
  U.roar = U.lin + 1.15;
  U.go = U.roar + 1.35;
  U.gone = U.go + 2.1;
  U.shut = U.gone + 0.7;
  U.m = U.shut + 2;
  U.palm = U.m + 2.7;
  U.el = U.palm + 1.1;
  U.l76 = U.el + 2.75;
  U.l77 = U.l76 + dur("lt_076") + 0.35;
  U.l78 = U.l77 + dur("lt_077") + 0.35;
  U.l79 = U.l78 + dur("lt_078") + 0.35;
  U.leave = U.l79 + dur("lt_079") + 0.25;
  U.fade = U.leave + 1.35;
  U.le1 = U.fade + 1.35;
  U.le2 = U.le1 + dur("lt_126") + 0.45;
  U.walk = U.le2 + 1.35;
  U.end = U.le2 + dur("lt_127") + 2;
  U.end = U.el + 38;
  T.end = U.el;
  S0.U = U;
  const at_ = { lt_074: "l74", lt_075: "l75", lt_051: "l51", lt_052: "l52", lt_076: "l76", lt_077: "l77", lt_078: "l78", lt_079: "l79", lt_126: "le1", lt_127: "le2" }, SAYS = ["lt_074", "lt_075", "lt_051", "lt_052"].map((id) => [U[at_[id]], U[at_[id]] + dur(id) + 0.25, TX[id][0], TX[id][1], id]);
  S0.SAYS = SAYS;
  const tuan = (c, i, x, y, w, rot, a, flip) => {
    const im = X_("tuan");
    if (!ok(im) || a < 0.01) return;
    const a0 = c.globalAlpha;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(flip ? -1 : 1, 1);
    c.globalAlpha = a0 * Math.min(1, a);
    c.drawImage(im, i % 3 * 360, 0, 360, 270, -w / 2, -w * 0.375, w, w * 0.75);
    c.restore();
  };
  const rush = (c, t, v, k, seed, n = 9) => {
    if (k < 0.02) return;
    for (let i = 0; i < n; i++) {
      const r = (i * 7919 + seed * 131) % 997 / 997, q = (i * 3571 + seed * 17) % 991 / 991, s = 0.7 + 0.8 * q, y = (r * 1500 + t * v * (0.7 + 0.6 * q)) % 1500 - 390;
      tuan(c, i, 1280 * ((i * 0.618 + seed * 0.3) % 1) + 60 * Math.sin(t + i), y, 760 * s, 0.2 * Math.sin(i * 2.4), k * (0.45 + 0.55 * q), i & 1);
    }
  };
  const wipe = (c, e, k) => {
    if (k < 0.01) return;
    c.save();
    for (let i = 0; i < 4; i++) tuan(c, i, i & 1 ? 1240 : 40, i & 2 ? 690 : 30, 900, i * 0.9, k * 1.3, i & 1);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + i % 3 * 0.4, r = (40 + 300 * (i * 5 % 7 / 7)) * (1 + e * 1.1);
      tuan(c, i, 640 + r * 1.5 * Math.cos(a), 360 + r * Math.sin(a) + e * 260, 820 + 260 * (i % 4) / 4, a + e * 0.4, k * 1.25, i & 1);
    }
    c.restore();
  };
  const trail = (c, Q, V, t, al, sel, more) => {
    for (const j of [7, 12, 17, 22, 27, 32, 37]) {
      if (sel && !sel(j)) continue;
      const q = Q[j], a = Q[j - 1], b = Q[Math.min(N - 1, j + 1)];
      liu(c, t * 9 + j, q[0] * V[0] + V[1], q[1] * V[0] + V[2], Math.atan2(a[1] - b[1], a[0] - b[0]), q[2] * V[0] * 1.55, al * (0.55 + 0.45 * Math.sin(j * 1.7 + t * 2.2) ** 2), j & 1);
    }
    if (more) for (let k = 1; k < 5; k++) {
      const o = more(k * 330), p = more(k * 330 - 40);
      if (!o) break;
      liu(c, t * 9 + k, o[0] * V[0] + V[1], o[1] * V[0] + V[2], Math.atan2(p[1] - o[1], p[0] - o[0]), o[2] * V[0] * 1.9, al * (1 - k / 5.5), k & 1);
    }
  };
  const look = (jaw, pw, flow, horn, a = 0.86) => {
    Z.dir = 1;
    Z.lagK = 1;
    Z.rv = [0, 1, 0, 0];
    Z.wat = [0, 0, 0, 0];
    Z.ghost = 0;
    Z.run = [0, 0, 1, 0];
    Z.jaw = jaw;
    Z.pw = pw;
    Z.flow = flow;
    Z.horn = horn;
    Z.tint = [a * 1.02, a, a * 0.97];
    Z.rim = [0.16, 0.14, 0.11];
    Z.halo = 0.5;
    Z.hair = 1.1;
    Z.wh = 0.5;
    Z.wind = [0, 0];
    Z.fade = 1;
  };
  const paddle = (t, k, b = 0.5) => {
    Z.legs = [b + k * Math.sin(t * 6), b + 0.05 + k * Math.sin(t * 6 + 2), b - 0.07 + k * Math.sin(t * 6 + 1), b - 0.05 + k * Math.sin(t * 6 + 3)];
  };
  const Q0 = pose0();
  let SN1 = null;
  const streak = (c, t, v, a) => {
    if (!SN1) {
      SN1 = [];
      let r = 71;
      const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 130; i++) SN1.push([R(), R(), 0.5 + R(), R() * 6]);
    }
    c.save();
    c.strokeStyle = "#eef8ff";
    c.lineCap = "round";
    for (const [x, y, k, p] of SN1) {
      const Y = (y * 900 + t * 700 * k + v * 1e-3 * 420 * k * t) % 900 - 90, l = Math.min(70, v / 24 * 0.5 * k);
      c.globalAlpha = a * (0.25 + 0.5 * (k - 0.5));
      c.lineWidth = 1.2 + 1.5 * (k - 0.5);
      c.beginPath();
      c.moveTo(x * 1340 - 30 + 14 * Math.sin(t + p), Y);
      c.lineTo(x * 1340 - 30 + 14 * Math.sin(t + p) - l * 0.08, Y - l);
      c.stroke();
    }
    c.restore();
  };
  const AX = 610, CL = 940, RR = Math.hypot(AX, CL / TAU), kF = 0.6, kB = 0.33;
  const phi = curve(U.c - 1.2, -0.5, U.c - 0.3, -0.14, U.c + 0.12, 0, U.c + 0.87, 0.25, U.c + 1.62, 0.5, U.c + 2.42, 1, U.c + 2.97, 1.25, U.c + 3.52, 1.5, U.c + 4.2, 2, U.c + 4.58, 2.25, U.c + 4.97, 2.5, U.c + 5.3, 2.8, U.c + 5.85, 3.5, U.d + 0.5, 5.6), PH = (t) => -Math.PI / 2 + TAU * phi(t);
  const onH = (f, o) => {
    const d = Math.cos(f), k = mix(kB, kF, 0.5 + 0.5 * d);
    o[0] = 640 + AX * Math.sin(f) * mix(0.8, 1, 0.5 + 0.5 * d);
    o[1] = -CL * f / TAU + 70 * d;
    o[2] = k;
    o[4] = d;
    return o;
  };
  const spineC = (t, Q) => {
    let f = PH(t);
    for (let i = 0; i < N; i++) {
      onH(f, Q[i]);
      Q[i][3] = 1;
      Q[i][5] = f;
      if (i < N - 1) {
        const l = (ARC[i + 1] - ARC[i]) * 1.03;
        for (let j = 0; j < 4; j++) f -= l / 4 * mix(kB, kF, 0.5 + 0.5 * Math.cos(f)) / RR;
      }
    }
    const T0 = Q.map((q) => q[4]);
    wave(Q, (s, i) => (5 + 15 * s) * Math.sin(t * 6.2 - ARC[i] / 230));
    fan(Q, 33, 0.9, (n) => 0.035 * n * Math.sin(t * 5 - n * 0.42), 0.8, T0[35] < 0);
    for (let i = 0; i < N; i++) Q[i][4] = T0[i];
    return Q;
  };
  const yF = (n) => -CL * n + 70, yH = (t) => -CL * PH(t) / TAU, zC = curve(U.c - 0.3, 1.3, U.c + 1.5, 1.24, U.c + 2.85, 1.07, U.c + 3.9, 1.05, U.c + 4.7, 1.12, U.d, 1.18);
  const cyC = curve(U.c - 0.5, yF(0) + 210, U.c + 0.87, yF(0) + 50, U.c + 1.95, yF(0) - 140, U.c + 2.97, yF(1) + 85, U.c + 3.75, yF(1) - 130, U.c + 4.58, yF(2) + 80, U.c + 5.22, yF(2) - 190, U.c + 5.75, yF(3) - 110, U.d, yF(4) - 420, U.d + 0.4, yF(5) - 500), camC = (t) => [640, cyC(t), zC(t)];
  const WH = 2560, FH = 640, wall = (g, y, z, vy) => {
    const put = (im, a) => {
      if (!ok(im) || a < 0.02) return;
      g.globalAlpha = a;
      const n0 = Math.floor((y - 360 / z) / WH), n1 = Math.floor((y + 360 / z) / WH);
      for (let n = n0; n <= n1; n++) g.drawImage(im, 640 - 640 * z, 360 + (n * WH - y) * z, 1280 * z, WH * z + 1);
    };
    put(X_("nb_wall"), 1);
    put(X_("nb_wall_h"), clamp((Math.abs(vy) * z - 700) / 1700, 0, 0.7));
    g.globalAlpha = 1;
  };
  let PT = null;
  const passT = (y) => {
    if (!PT) {
      PT = [];
      for (let t = U.c - 0.8; t < U.d + 0.4; t += 1 / 60) PT.push([t, yH(t)]);
    }
    let a = 0, b = PT.length - 1;
    if (y > PT[0][1]) return PT[0][0];
    if (y < PT[b][1]) return 1e9;
    while (b - a > 1) {
      const m = a + b >> 1;
      PT[m][1] > y ? a = m : b = m;
    }
    return PT[b][0];
  };
  const HUE = [[255, 116, 144], [203, 242, 250], [102, 207, 255], [255, 150, 60], [255, 205, 91], [202, 146, 255], [109, 247, 198], [236, 190, 96], [244, 225, 255]], floorOf = (n) => clamp(2 - n, 1, 9), HOT = [1, 0], tintC = {};
  const tintOf = (n, src, sx, w) => {
    const f = floorOf(n), v = (n % 4 + 4) % 4, k = src + f + "_" + v + "_" + sx, q = tintC[k];
    if (q) {
      q.t = n;
      return q.c;
    }
    const im = X_(src);
    if (!ok(im)) return null;
    const c = document.createElement("canvas"), H = src === "nb_light" ? FH : 1600;
    c.width = w;
    c.height = H;
    const g = c.getContext("2d");
    g.drawImage(im, sx, src === "nb_light" ? v * FH : 0, w, H, 0, 0, w, H);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = `rgb(${HUE[f - 1]})`;
    g.fillRect(0, 0, w, H);
    for (const j in tintC) if (Math.abs(tintC[j].t - n) > 2 && tintC[j].s === src) {
      tintC[j].c.width = 1;
      delete tintC[j];
    }
    tintC[k] = { c, t: n, s: src };
    return c;
  };
  const litK = (n, t) => {
    const e = t - passT(n * FH + 330);
    return e < -0.7 ? 0 : e < 0 ? 0.1 + 0.9 * sm((e + 0.45) / 0.45) * 1 : 0.16 + 0.84 * Math.exp(-e * 1.05);
  };
  const floors = (c, t, y, z) => {
    const n0 = Math.floor((y - 360 / z) / FH), n1 = Math.floor((y + 360 / z) / FH), B0 = 0, G0 = 9, FU = X_("fu");
    for (let n = n0; n <= n1; n++) {
      const k = litK(n, t), Y = 360 + (n * FH - y) * z, X = 640 - 640 * z, f = floorOf(n);
      c.save();
      const word = (r0, a) => {
        if (!ok(FU) || a < 0.02) return;
        c.globalAlpha = Math.min(1, a);
        for (const [i, dx, s] of [[2, -262, 0.82], [1, -148, 0.82], [0, 0, 1.28], [3, 148, 0.82], [4, 262, 0.82]]) c.drawImage(FU, i * 150, (r0 + f - 1) * 120, 150, 120, X + (640 + dx - 50 * s) * z, Y + (294 - 40 * s) * z, 100 * s * z, 80 * s * z);
      };
      c.globalCompositeOperation = "lighter";
      word(B0, 0.75 * (1 - 0.85 * k));
      word(G0, 1.15 * k);
      if (k > 0.75) word(G0, (k - 0.75) * 2.2);
      const im = k > 0.02 ? tintOf(n, "nb_light", 0, 1280) : null;
      if (im) {
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = Math.min(1, k * 1.05);
        c.drawImage(im, X, Y, 1280 * z, FH * z);
        if (k > 0.6) {
          c.globalAlpha = (k - 0.6) * 0.9;
          c.drawImage(im, X, Y, 1280 * z, FH * z);
        }
      }
      c.restore();
    }
  };
  const bells = (c, t, y, z) => {
    const im = X_("nb_ling");
    if (!ok(im)) return;
    const n0 = Math.floor((y - 360 / z - 300) / FH), n1 = Math.floor((y + 360 / z) / FH) + 1;
    for (let n = n0; n <= n1; n++) for (const [x, y0, s] of [[199, -46, 0.74], [1083, -46, 0.74]]) {
      const wy = n * FH + y0, Y = 360 + (wy - y) * z, h = 300 * s;
      if (Y > 730 || Y + h * z < -10) continue;
      const e = t - passT(wy + h) + 0.05, sd = n * 1.7 + x, a = 0.015 * Math.sin(t * 1.3 + sd) + (e > 0 ? 0.34 * (x < 640 ? -1 : 1) * Math.min(1, e * 7) * Math.exp(-e * 0.75) * Math.cos(e * 6.2) : 0);
      c.save();
      c.translate(640 + (x - 640) * z, Y);
      c.rotate(a);
      c.scale(z * s, z * s);
      c.drawImage(im, -40, -4);
      c.restore();
    }
  };
  let EV = null;
  const eaves = (c, t, y, z) => {
    if (!EV) {
      EV = [];
      let r = 17;
      const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let f = 0; f < 4; f++) for (let j = 0; j < 26; j++) {
        const lf = j < 9 ? 90 + R() * 230 : j < 18 ? 960 + R() * 230 : 330 + R() * 620;
        EV.push([lf, 640 * f + (j < 18 ? 6 + R() * 40 : 590 + 30 * Math.sin(lf / 200)), R() * 0.5, 0.4 + R(), (R() - 0.5) * 60, R() * 6]);
      }
    }
    const n0 = Math.floor((y - 360 / z - 900) / WH), n1 = Math.floor((y + 360 / z) / WH);
    c.save();
    c.fillStyle = "#f2f9ff";
    for (let n = n0; n <= n1; n++) for (const [x, y0, d, k, vx, p] of EV) {
      const wy = n * WH + y0, e = t - passT(wy) - d;
      if (e < 0 || e > 1.9) continue;
      const Y = 360 + (wy + 60 * e + 330 * e * e * (0.6 + 0.4 * k) - y) * z;
      if (Y < -10 || Y > 730) continue;
      c.globalAlpha = 0.85 * (1 - sm((e - 1.2) / 0.7));
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.arc(640 + (x + vx * e + 9 * Math.sin(p + j * 2.1 + e * 3) + j * 5 - 640) * z, Y + j * 9 * Math.sin(p * 3 + j), (1.4 + 2.2 * k) * z * (1 - j * 0.22), 0, 7);
        c.fill();
      }
    }
    c.restore();
  };
  const near = (c, t, y, z, vy) => {
    const f = Math.pow(z, 1.6), s = 1.12 * f, H = 1600 * s, bl = clamp((Math.abs(vy) * 1.35 * f - 900) / 1900, 0, 0.6), n = Math.floor(y / FH), k = Math.max(litK(n, t), 0.7 * litK(n - 1, t));
    for (const [m, x0, ph, sx] of [["nb_near_a", -92, 0, 0], ["nb_near_b", 1280 + 92 - 360 * 1.12, 760, 360]]) {
      const X = 640 + (x0 - 640) * f, y0 = ((-y * 1.35 * f + ph * s) % H + H) % H;
      if (X > 1280 || X + 360 * s < 0) continue;
      const lt = k > 0.05 ? tintOf(n, "nb_near_l", sx, 360) : null;
      for (let Y = y0 - H; Y < 720; Y += H) {
        for (const [q, a] of [[m, 1 - bl * 0.5], [m + "h", bl]]) {
          const im = X_(q);
          if (!ok(im) || a < 0.02) continue;
          const a0 = c.globalAlpha;
          c.globalAlpha = a0 * a;
          c.drawImage(im, X, Y, 360 * s, H + 1);
          c.globalAlpha = a0;
        }
        if (lt) {
          c.save();
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = Math.min(1, k * 0.8);
          c.drawImage(lt, X, Y, 360 * s, H + 1);
          c.restore();
        }
      }
    }
  };
  let LC = null;
  const lightWall = (c, y, z, k) => lightOn(c, (a) => wall(a, y, z, 0), k, 0), lightOn = (c, paint, k, dy) => {
    const im = ZL.canvas();
    if (!im || k < 0.02 || K.low) return;
    if (!LC) LC = [[640, 360], [128, 72], [32, 18]].map(([w, h]) => {
      const q = document.createElement("canvas");
      q.width = w;
      q.height = h;
      return q;
    });
    const [A, B, C] = LC, a = A.getContext("2d"), b = B.getContext("2d"), d = C.getContext("2d");
    b.globalCompositeOperation = "copy";
    b.imageSmoothingQuality = "high";
    b.fillStyle = "#000";
    b.fillRect(0, 0, 128, 72);
    b.globalCompositeOperation = "lighter";
    b.drawImage(im, 0, 0, 128, 72);
    d.globalCompositeOperation = "copy";
    d.imageSmoothingQuality = "high";
    d.drawImage(B, 0, 0, 32, 18);
    a.setTransform(0.5, 0, 0, 0.5, 0, 0);
    a.globalCompositeOperation = "source-over";
    paint(a);
    a.globalCompositeOperation = "multiply";
    if (dy) {
      a.fillStyle = "#000";
      a.fillRect(0, 0, 1280, dy);
    }
    a.imageSmoothingEnabled = true;
    a.imageSmoothingQuality = "high";
    a.drawImage(C, 0, dy, 1280, 720);
    a.globalCompositeOperation = "source-over";
    c.save();
    c.globalCompositeOperation = "lighter";
    for (; k > 0.02; k -= 1) {
      c.globalAlpha = Math.min(1, k);
      c.drawImage(A, 0, 0, 1280, 720);
    }
    c.restore();
  };
  const sceneC = (c, t) => {
    const [x, y, z] = camC(t), vy = (camC(t + 0.02)[1] - camC(t - 0.02)[1]) / 0.04, V = [z, 640 - x * z, 360 - y * z], w0 = TAU * (phi(t + 0.02) - phi(t - 0.02)) / 0.04;
    wall(c, y, z, vy);
    c.save();
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "#8f93ab";
    c.fillRect(0, 0, 1280, 720);
    c.restore();
    floors(c, t, y, z);
    look(0.35 + 0.15 * Math.sin(t * 2), 1, 0.6, 0.8, 0.66);
    Z.step(t, spineC, TAU * t / 2.6);
    paddle(t, 0.15, 0.56);
    Z.lagK = clamp(150 / (w0 * RR * 0.21 + 1) * 1.6, 0.16, 1);
    const D = Z.Q.map((q) => q[4]), fr = (i) => sm((D[i] + 0.1) / 0.2);
    const more = (d) => onH(Z.Q[N - 1][5] - d / RR * 0.42, [0, 0, 1, 1, 0]), tailF = more(160)[4] >= 0;
    if (D.some((d) => d < 0.1)) {
      Z.mask((i) => [1 - fr(i), -1]);
      Z.halo = 0.3;
      Z.render(V);
      lightWall(c, y, z, 1.7);
      bells(c, t, y, z);
      eaves(c, t, y, z);
      trail(c, Z.Q, V, t, 0.55, (j) => D[j] < 0, tailF ? null : more);
      Z.draw(c, V);
    } else {
      bells(c, t, y, z);
      eaves(c, t, y, z);
    }
    if (D.some((d) => d > -0.1)) {
      const lk = Z.lagK;
      look(Z.jaw, 1, 0.62, 0.85, 0.72);
      Z.lagK = lk;
      paddle(t, 0.15, 0.56);
      Z.mask((i) => [fr(i), 1]);
      Z.halo = 0.42;
      Z.render(V);
      lightWall(c, y, z, 1.05);
      trail(c, Z.Q, V, t, 0.6, (j) => D[j] >= 0, tailF ? more : null);
      Z.draw(c, V);
    }
    near(c, t, y, z, vy);
    streak(c, t, Math.abs(vy), 0.35 * (1 - sm((t - U.c - 1.2) / 1.5)));
    bloom(c, 0.12);
    const e = t - U.c;
  };
  const KT = 0.26, KS = 0.205, kT = curve(U.dive + 0.1, KS, U.dive + 1.5, KT), JN = 12, RD_ = Math.PI / 180, MIST = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => "r472/o/blood_mist_0" + i + ".webp"), sm5 = (x) => {
    x = clamp(x, 0, 1);
    return x * x * x * (x * (6 * x - 15) + 10);
  };
  const hx = (K2) => {
    const R = curve(...K2.flatMap((k) => [k[0], k[1]])), H = curve(...K2.flatMap((k) => [k[0], k[2]])), f0 = K2[0][0], f1 = K2[K2.length - 1][0], n = Math.round(f1 - f0) + 1, A = [], B = [], L = [0];
    for (let i = 0; i < n; i++) {
      A.push(R(f0 + i));
      B.push(H(f0 + i));
      if (i) L.push(L[i - 1] + Math.hypot((A[i] + A[i - 1]) / 2 * RD_, A[i] - A[i - 1], (B[i] - B[i - 1]) / 0.866));
    }
    const g = (T2, f) => {
      const u = clamp(f - f0, 0, n - 1), i = Math.min(n - 2, Math.floor(u));
      return mix(T2[i], T2[i + 1], u - i);
    };
    return { f0, f1, r: (f) => g(A, f), h: (f) => g(B, f), len: L[n - 1], w: (f) => g(L, f), f: (d) => {
      if (d <= 0) return f0 + d / (A[0] * RD_ + 0.5);
      if (d >= L[n - 1]) return f1 + (d - L[n - 1]) / (A[n - 1] * RD_ + 0.5);
      let a = 0, b = n - 1;
      while (b - a > 1) {
        const m = a + b >> 1;
        L[m] <= d ? a = m : b = m;
      }
      return f0 + a + (d - L[a]) / (L[b] - L[a] || 1);
    } };
  };
  const P1 = hx([[165, 34, -512], [225, 92, -516], [280, 108, -524], [360, 112, -548], [450, 106, -596], [540, 94, -648], [600, 78, -694], [650, 50, -738], [690, 18, -770], [712, 5, -782]]);
  const P3 = hx([[-40, 128, -446], [13, 116, -458], [100, 106, -494], [200, 100, -536], [300, 98, -578], [380, 104, -612], [420, 112, -634], [460, 122, -638], [525, 134, -604], [600, 143, -536], [690, 158, -438], [780, 173, -330], [860, 182, -240], [930, 184, -196], [1e3, 176, -212], [1070, 152, -320], [1130, 126, -474], [1185, 104, -640], [1230, 84, -760], [1265, 60, -850], [1300, 40, -930]]);
  const lay = (Q, fA, iA, R, H, a, b, KT2) => {
    const put = (i, f2) => {
      const r = R(f2), c = Math.cos(f2 * RD_), q = Q[i];
      q[0] = r * Math.sin(f2 * RD_);
      q[1] = H(f2) + 0.5 * r * c;
      q[2] = KT2 * (1 + 0.05 * c);
      q[3] = 1;
      q[4] = c;
      q[5] = 0;
      q[6] = f2;
    }, go = (f2, l) => {
      for (let j = 0; j < 3; j++) {
        const d = 0.5 * Math.sign(l), k = Math.hypot(R(f2) * RD_, (R(f2 + d) - R(f2)) / d, (H(f2 + d) - H(f2)) / d / 0.866);
        f2 += l / 3 / Math.max(k, 0.12);
      }
      return f2;
    };
    if (iA >= a && iA < b) put(iA, fA);
    let f = fA;
    for (let i = iA - 1; i >= a; i--) {
      f = go(f, (ARC[i + 1] - ARC[i]) * KT2);
      put(i, f);
    }
    f = fA;
    for (let i = iA + 1; i < b; i++) {
      f = go(f, -(ARC[i] - ARC[i - 1]) * KT2);
      put(i, f);
    }
    return Q;
  };
  const poseW = () => Array.from({ length: N }, () => [0, 0, 1, 1, 1, 0, 0]), W1 = poseW(), W2 = poseW();
  const w1 = curve(U.out - 0.1, -30, U.out, 0, U.out + 0.22, 330, U.out + 0.5, 640, U.out + 0.78, P1.len - 215, U.out + 1, P1.len - 172, U.out + 1.24, P1.len - 200, U.hit - 0.125, P1.len - 178, U.hit - 0.083, P1.len - 122, U.hit - 0.042, P1.len - 52, U.hit, P1.len, U.hit + 1, P1.len);
  const burst = (t, Q) => {
    const w = w1(t);
    const KT2 = KS;
    for (let i = 0; i < N; i++) {
      const f = P1.f(w - ARC[i] * KT2), r = P1.r(f), c = Math.cos(f * RD_), q = Q[i];
      q[0] = r * Math.sin(f * RD_);
      q[1] = P1.h(f) + 0.5 * r * c;
      q[2] = KT2 * (1 + 0.05 * c);
      q[3] = sm((f - 168) / 30);
      q[4] = c;
      q[5] = 0;
      q[6] = f;
    }
    return Q;
  };
  const F0 = burst(U.hit, poseW())[JN][6], REST = 418, wR = P3.w(REST);
  const fJ = (t) => {
    const e = t - U.hit;
    if (e < 1.5) return curve(0, F0, 0.06, F0 - 26, 0.2, mix(F0, REST, 0.56), 0.42, mix(F0, REST, 0.92), 0.72, REST - 10, 1.15, REST + 3, 1.5, REST)(e);
    return REST + 5 * Math.sin((e - 1.5) * 0.42) * sm((U.dive - t) / 0.8);
  };
  const body = (t, Q, a, b) => {
    const e = t - U.hit, m = sm((e - 0.02) / 0.85);
    const KT2 = kT(t);
    if (t > U.dive) return lay(Q, P3.f(wR + sD(t)), JN, P3.r, P3.h, a, b, KT2);
    if (m >= 1) {
      const br = 1 + 0.014 * Math.sin(t * 0.9);
      return lay(Q, fJ(t), JN, (f) => P3.r(f) * br, P3.h, a, b, KT2);
    }
    return lay(Q, fJ(t), JN, (f) => mix(P1.r(f), P3.r(f), m) + 16 * Math.sin(Math.PI * m), (f) => mix(P1.h(f), P3.h(f), m), a, b, KT2);
  };
  const nP = [["back", curve(U.hit, 0, U.hit + 0.16, 1.2, U.hit + 0.8, 0.5, U.hit + 2, 0, U.dive - 0.15, 0, U.dive + 0.3, 0.9, U.dive + 0.8, 0.3), 0.06], ["hurt", curve(U.hit, 0, U.hit + 0.2, 0.7, U.hit + 0.9, 0), 0.05], ["nod", curve(U.lao + 0.8, 0, U.lao + 2.2, 0.3, U.lift, 0.3, U.open + 0.1, 0.12, U.open + 0.7, 0, U.bow, 0, U.bow + 0.85, 1.42, U.l51 + dur("lt_051") - 0.1, 1.36, U.dive + 0.25, 0.1), 0.09], ["rear", curve(U.open - 0.1, 0, U.open + 0.8, 0.75, U.open + 1.9, 0.55, U.bow, 0.15, U.bow + 0.7, 0), 0.08]];
  const TI_ = poseW(), neck = (t, Q) => {
    idle(t, 0.8, TI_);
    mixPose(t, TI_, nP);
    const KT2 = kT(t), A = Q[JN], dx = curve(U.hit, 0, U.hit + 1, 26, U.lift, 30, U.dive, 22)(t);
    for (let i = 0; i < JN; i++) {
      const u = 1 - i / JN;
      Q[i][0] = A[0] + (TI_[i][0] - TI_[JN][0]) * KT2 + dx * sm(u);
      Q[i][1] = A[1] + (TI_[i][1] - TI_[JN][1]) * KT2 - 6 * sm(u);
      Q[i][2] = A[2];
      Q[i][3] = 1;
      Q[i][4] = 1;
      Q[i][5] = 1;
      Q[i][6] = A[6];
    }
    return Q;
  };
  const soft = (Q, a, b, n) => {
    for (let k = 0; k < n; k++) {
      let px = Q[a - 1][0], py = Q[a - 1][1];
      for (let i = a; i <= b; i++) {
        const x = Q[i][0], y = Q[i][1];
        Q[i][0] = 0.5 * x + 0.25 * (px + Q[i + 1][0]);
        Q[i][1] = 0.5 * y + 0.25 * (py + Q[i + 1][1]);
        px = x;
        py = y;
      }
    }
    return Q;
  };
  const D3 = P3.w(1282) - wR, sD = curve(U.dive - 0.01, 0, U.dive + 0.3, -26, U.dive + 0.75, 150, U.dive + 1.6, D3 * 0.3, U.dive + 2.7, D3 * 0.6, U.dive + 3.6, D3 * 0.84, U.dive + 4.4, D3 * 0.97, U.dive + 5.4, D3);
  const upA = (t, Q) => body(t, Q, 0, N), upB = (t, Q) => {
    body(t, Q, JN, N);
    neck(t, Q);
    return Q;
  };
  const tHit = mkTurn(upA, U.hit, upB, U.hit + 1, JN), tDive = mkTurn(upB, U.dive, upA, U.dive + 0.7, JN);
  const join = (A, B, Q, k, T2) => {
    T2(A, B, Q, k);
    for (let i = 0; i < N; i++) {
      const w = k(i);
      Q[i][3] = mix(A[i][3], B[i][3], w);
      Q[i][4] = mix(A[i][4], B[i][4], w);
      Q[i][5] = mix(A[i][5], B[i][5], w);
      Q[i][6] = B[i][6];
    }
    return Q;
  };
  const HVX = curve(U.halt - 1, 6, U.go, 14), HVY = curve(U.halt - 1, -905, U.halt + 0.6, -930, U.lin, -934, U.roar, -926, U.go - 0.15, -916, U.go + 0.6, -944), hvP = [["nod", curve(U.halt + 0.1, 0, U.halt + 1.4, 1.15, U.lin + 0.3, 1.18, U.roar - 0.1, 0.2, U.roar + 0.3, 0), 0.09], ["rear", curve(U.halt - 0.4, 0.6, U.halt + 0.5, 0.3, U.halt + 1.3, 0, U.roar - 0.1, 0, U.roar + 0.45, 1.1, U.roar + 1, 0.85, U.go, 0.2), 0.08], ["back", curve(U.roar - 0.5, 0, U.roar - 0.08, 0.8, U.roar + 0.2, -0.15, U.go - 0.45, 0, U.go - 0.06, 1.3, U.go + 0.4, 0.4), 0.06]];
  const hover = (t, Q) => {
    idle(t, 1, Q);
    mixPose(t, Q, hvP);
    const x = HVX(t), y = HVY(t);
    for (const q of Q) {
      q[0] = x + (q[0] - 650) * KT;
      q[1] = y + (q[1] - 690) * KT;
      q[2] = KT;
      q[3] = 1;
      q[4] = 1;
      q[5] = 1;
    }
    return Q;
  };
  const tHov = mkTurn(upA, U.halt - 0.55, hover, U.halt + 0.55, 14);
  const RK = road([[-150, -500, 1], [-120, -660, 1], [-60, -800, 1], [30, -900, 1], [110, -970, 1], [150, -1050, 0.93], [96, -1118, 0.8], [-20, -1130, 0.66], [-108, -1092, 0.52], [-112, -1034, 0.41], [-30, -1002, 0.32], [52, -1016, 0.245], [66, -1054, 0.185], [16, -1076, 0.135], [-26, -1066, 0.095], [-12, -1050, 0.06], [2, -1056, 0.035], [0, -1062, 0.015]]), RW = (() => {
    const o = [0, 0, 1], W = [], st = 1;
    let w = 0;
    for (let a = 0; a <= RK.len; a += st) {
      along(RK, a, o);
      W.push([a, w]);
      w += st / (o[2] * KT);
    }
    return W;
  })(), wOf = (y) => {
    const o = [0, 0, 1];
    for (const [a, w] of RW) {
      along(RK, a, o);
      if (o[1] < y) return w;
    }
    return RW[RW.length - 1][1];
  }, W0 = wOf(-985);
  const atW = (w, o) => {
    const n = RW.length - 1;
    if (w <= 0) {
      along(RK, w * KT, o);
      return o;
    }
    if (w >= RW[n][1]) {
      along(RK, RW[n][0], o);
      o[2] = 6e-3;
      return o;
    }
    let a = 0, b = n;
    while (b - a > 1) {
      const m = a + b >> 1;
      RW[m][1] <= w ? a = m : b = m;
    }
    return along(RK, mix(RW[a][0], RW[b][0], (w - RW[a][1]) / (RW[b][1] - RW[a][1] || 1)), o);
  };
  const wK = curve(-0.5, -20, 0, 0, 0.06, 90, 0.16, 420, 0.3, 850, 0.7, 2050, 1.2, 3900, 1.8, 7200, 2.4, 13e3, 3, 24e3, 3.4, 34e3), fly = (t, Q) => {
    const e = t - U.go, w = W0 + wK(e), o = [0, 0, 1], am = sm(e / 0.5);
    for (let i = 0; i < N; i++) {
      atW(w - ARC[i] * 1.03, o);
      Q[i][0] = o[0];
      Q[i][1] = o[1];
      Q[i][2] = Math.max(2e-3, o[2] * KT);
      Q[i][3] = sm((o[2] - 0.02) / 0.05);
      Q[i][4] = 1;
      Q[i][5] = 1;
    }
    wave(Q, (s, i) => (0.3 + 0.7 * am) * (5 + 11 * s) * Math.sin(t * 6 - ARC[i] / 215));
    fan(Q, 32, 1, (n) => 0.03 * n * Math.sin(t * 4 - n * 0.42), 0.85);
    return Q;
  };
  const tFly = mkTurn(hover, U.go, fly, U.go + 0.14, 9);
  const tail = (t, Q, k = 1) => {
    const d = Q.map((q) => [q[4], q[5], q[6]]);
    wave(Q, (s, i) => k * (4 + 12 * s) * Math.sin(t * 2.4 - ARC[i] / 240) * sm((i - JN - 1) / 5));
    fan(Q, 33, 0.9, (n) => 0.035 * n * Math.sin(t * 2.6 - n * 0.42), 0.8, d[35][0] < 0);
    for (let i = 0; i < N; i++) {
      Q[i][4] = d[i][0];
      Q[i][5] = d[i][1];
      Q[i][6] = d[i][2];
    }
    return Q;
  };
  const spineW = (t, Q) => {
    const e = t - U.hit;
    if (e <= 0) {
      burst(t, Q);
      return tail(t, Q, 1.2);
    }
    if (t < U.dive) {
      if (e >= 1.35) {
        upB(t, Q);
        soft(Q, JN - 2, JN + 3, 2);
        return tail(t, Q);
      }
      upA(t, W1);
      upB(t, W2);
      join(W1, W2, Q, (i) => i >= JN ? 1 : curve(0, 0, 0.06, 0.08, 0.26, 0.62, 0.55, 0.98, 0.9, 1)(e - 0.1 * (JN - i) / JN), tHit);
      soft(Q, JN - 2, JN + 3, Math.min(2, Math.round(e * 2)));
      return tail(t, Q);
    }
    if (t < U.halt - 0.75) {
      const g2 = t - U.dive;
      if (g2 >= 1.1) {
        upA(t, Q);
        return tail(t, Q, 1.1);
      }
      upB(t, W1);
      upA(t, W2);
      join(W1, W2, Q, (i) => i >= JN ? 1 : sm((g2 - 0.22 - 0.3 * i / JN) / 0.5), tDive);
      soft(Q, JN - 2, JN + 3, 2);
      return tail(t, Q);
    }
    if (t < U.halt + 0.95) {
      upA(t, W1);
      tail(t, W1, 1.1);
      hover(t, W2);
      return join(W1, W2, Q, (i) => sm((t - U.halt + 0.7 - 0.45 * i / N) / 1.05), tHov);
    }
    const g = t - U.go;
    if (g <= 0) return hover(t, Q);
    if (g >= 0.66) return fly(t, Q);
    hover(Math.min(t, U.go + 0.1), W1);
    fly(t, W2);
    return join(W1, W2, Q, (i) => sm((g - 0.34 * Math.max(0, i - 4) / N) / 0.22), tFly);
  };
  const lg = (...k) => {
    const f = curve(...k.map((v, i) => i & 1 ? Math.log(v) : v));
    return (t) => Math.exp(f(t));
  };
  const zW = lg(U.d - 0.4, 1.22, U.d + 0.1, 1.26, U.out + 0.1, 1.62, U.out + 0.8, 2.02, U.hit, 2.22, U.lao + 0.5, 2.24, U.l74, 2.52, U.l75, 2.92, U.l75 + 5.1, 3.4, U.lift, 3.46, U.cut - 0.02, 3.5, U.open + 0.02, 2.16, U.open + 0.8, 1.92, U.open + 1.9, 1.8, U.l51 + 0.4, 2.1, U.dive - 0.1, 1.66, U.dive + 1.25, 0.7, U.dive + 2.6, 0.62, U.dive + 3.6, 0.64, U.halt + 0.2, 1.12, U.l52 + 0.5, 1.6, U.lin + 0.3, 1.7, U.roar + 0.2, 1.4, U.go - 0.1, 0.92, U.go + 0.7, 0.6, U.go + 1.6, 0.53, U.m, 0.505);
  const xW = curve(U.d, 0, U.lao - 0.75, 20, U.lao + 0.1, 98, U.l74, 126, U.l75, 168, U.l75 + 5.1, 212, U.lift, 216, U.cut - 0.02, 218, U.open + 0.02, 96, U.open + 0.8, 62, U.open + 1.9, 34, U.l51 + 0.4, 80, U.dive - 0.1, 40, U.dive + 1.3, 0, U.halt, 0, U.l52 + 0.5, 26, U.lin + 0.3, 30, U.go + 0.2, 8, U.go + 1.2, 0), yW = curve(U.d - 0.4, -372, U.d + 0.2, -420, U.out + 0.1, -545, U.out + 0.8, -630, U.hit, -690, U.lao + 1, -682, U.l74, -670, U.l75, -664, U.l75 + 5.1, -660, U.lift, -661, U.cut - 0.02, -664, U.open + 0.02, -722, U.open + 0.8, -726, U.open + 1.9, -708, U.l51 + 0.4, -664, U.dive - 0.1, -640, U.dive + 1.3, -378, U.dive + 2.7, -366, U.dive + 3.7, -430, U.halt + 0.2, -800, U.l52 + 0.5, -918, U.lin + 0.3, -924, U.roar + 0.2, -890, U.go - 0.1, -770, U.go + 0.7, -604, U.go + 1.6, -566, U.m, -548), camW = (t) => [xW(t), yW(t), zW(t)];
  const skS = curve(U.d - 0.4, 1.42, U.hit, 1.72, U.lift, 1.8, U.open + 1.8, 1.62, U.dive, 1.55, U.dive + 1.5, 1.17, U.dive + 3.6, 1.17, U.l52 + 0.4, 1.72, U.lin, 1.76, U.go + 0.7, 1.2, U.m, 1.15), skY = curve(U.d - 0.4, 380, U.hit, 300, U.lift, 306, U.open + 0.5, 262, U.open + 1.8, 236, U.dive, 262, U.dive + 1.5, 312, U.dive + 3.6, 310, U.l52 + 0.4, 214, U.lin, 208, U.go + 0.7, 302, U.m, 314);
  const dawnK = (t) => clamp((t - U.open - 0.45) / 2.9, 0, 1) * (1 - clamp((t - U.shut) / 1.5, 0, 1)), goldK = (t) => sm((t - U.open - 1) / 2) * (1 - sm((t - U.shut - 0.05) / 1.1)), rayK = (t) => sm((t - U.open - 0.9) / 1.6) * (1 - sm((t - U.shut + 0.3) / 0.9)), fullK = (t) => sm((t - U.dive - 0.5) / 4.2) * (1 - sm((t - U.shut + 0.1) / 1.4));
  let DM = null;
  const cvs = (w, h) => {
    const q = document.createElement("canvas");
    q.width = w;
    q.height = h;
    return q;
  };
  const skyW = (c, t, x) => {
    const a = X_("tw_sky"), b = X_("tw_dawn"), r = X_("tw_ray"), k = skS(t), cy = clamp(skY(t), 360 / k, 640 - 360 / k), cx = 640 + clamp(x * 0.22, -(640 - 640 / k), 640 - 640 / k), X = 640 - cx * k, Y = 360 - cy * k;
    if (ok(a)) c.drawImage(a, X, Y, 1280 * k, 640 * k);
    const dk = dawnK(t);
    if (dk > 4e-3 && ok(b)) {
      const wide = sm((dk - 0.62) / 0.38), sc = 0.1 + 0.9 * sm(dk / 0.8);
      if (wide > 0.01) {
        c.save();
        c.globalAlpha = wide;
        c.drawImage(b, X, Y, 1280 * k, 640 * k);
        c.restore();
      }
      if (wide < 0.99) {
        if (!DM) DM = cvs(1280, 720);
        const g = DM.getContext("2d"), hx0 = X + 640 * k;
        g.globalCompositeOperation = "copy";
        g.drawImage(b, hx0 - 640 * k * sc, Y, 1280 * k * sc, 640 * k * sc);
        g.globalCompositeOperation = "destination-in";
        g.save();
        g.translate(hx0, Y);
        g.scale(1.12, 1);
        const R = 330 * k * sc, G = g.createRadialGradient(0, 0, 0, 0, 0, R), a2 = Math.min(1, dk * 9);
        G.addColorStop(0, `rgba(0,0,0,${a2})`);
        G.addColorStop(0.6, `rgba(0,0,0,${a2})`);
        G.addColorStop(0.8, `rgba(0,0,0,${a2 * 0.55})`);
        G.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = G;
        g.fillRect(-2400, -2400, 4800, 4800);
        g.restore();
        c.save();
        c.globalAlpha = 1 - wide * wide;
        c.drawImage(DM, 0, 0);
        c.restore();
      }
    }
    const fk = fullK(t);
    if (fk > 0.01) {
      c.save();
      c.globalCompositeOperation = "soft-light";
      c.globalAlpha = fk * 0.42;
      const G = c.createLinearGradient(0, 0, 0, 720);
      G.addColorStop(0, "#ffe9b4");
      G.addColorStop(0.6, "#ffc58a");
      G.addColorStop(1, "#e89a78");
      c.fillStyle = G;
      c.fillRect(0, 0, 1280, 720);
      c.restore();
    }
    const rk = rayK(t);
    if (rk > 0.01 && ok(r)) {
      c.save();
      c.globalCompositeOperation = "screen";
      c.globalAlpha = Math.min(1, rk * (0.6 + 0.06 * Math.sin(t * 1.1)));
      const w = 1280 * k * mix(0.35, 1, rk), h = 640 * k * mix(0.4, 1, rk);
      c.drawImage(r, X + 640 * k - w / 2, Y, w, h);
      c.restore();
    }
  };
  const isle = (c, V, t) => {
    const im = X_("tw_isle"), z = V[0];
    if (!ok(im)) return;
    const s = 2 / 1.787 * z, y = -410 / 1.787 * z + V[2];
    if (y > 730) return;
    const x = -1304 / 1.787 * z + V[1];
    mist(c, t, V, [[-560, -120, 520, 0], [560, -150, 520, 3]]);
    c.drawImage(im, x, y, 1280 * s, 550 * s);
    mist(c, t, V, [[-610, 120, 640, 5], [600, 150, 640, 2], [-250, 268, 700, 6], [260, 282, 720, 1], [0, 320, 820, 4]]);
  };
  const mist = (c, t, V, L) => {
    const z = V[0];
    for (const [x, y, w, p] of L) {
      const f = t / 1.1 + p * 1.7, i = Math.floor(f), u = sm(f - i), X = (x + 26 * Math.sin(t * 0.09 + p)) * z + V[1], Y = y * z + V[2], h = w * 208 / 710;
      if (Y - h * z > 720) continue;
      const a0 = c.globalAlpha;
      for (const [j, a] of [[i, 1], [i + 1, u]]) {
        const im = img(MIST[(j % 8 + 8) % 8]);
        if (!ok(im) || a < 0.02) continue;
        c.globalAlpha = a0 * a;
        c.drawImage(im, X - w * z / 2, Y - h * z / 2, w * z, h * z);
      }
      c.globalAlpha = a0;
    }
  };
  const LAY5 = [[-58, 1.62, 0.26, 0], [84, 1.36, 0.3, 0.12], [64, 1.95, 0, 0.42], [-64, 2.25, 0, 0.62], [150, 2.9, 0, 0.02]], opK = (t) => t < U.shut ? sm((t - U.open) / 0.05) : 1 - sm((t - U.shut - 1.42) / 0.22), opE = (t) => t < U.shut + 0.02 ? t - U.open : 2.9 * (1 - sm((t - U.shut - 0.02) / 1.42));
  let GS = null;
  const seal5 = (c, t, V) => {
    const im = X_("tw_seal"), o = opK(t);
    if (o < 0.01 || !ok(im)) return;
    const cw = im.naturalWidth / 5;
    if (!GS) {
      GS = cvs(im.naturalWidth, im.naturalHeight);
      const g = GS.getContext("2d");
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = "#ffd98a";
      g.globalCompositeOperation = "source-over";
      g.filter = "none";
      {
        const T2 = cvs(GS.width / 4, GS.height / 4), h = T2.getContext("2d");
        h.drawImage(im, 0, 0, T2.width, T2.height);
      }
      g.globalCompositeOperation = "saturation";
      g.fillStyle = "#808080";
      g.fillRect(0, 0, GS.width, GS.height);
      g.globalCompositeOperation = "color-dodge";
      g.fillStyle = "#6a6a6a";
      g.fillRect(0, 0, GS.width, GS.height);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = "#ffd694";
      g.fillRect(0, 0, GS.width, GS.height);
    }
    const e = opE(t), z = V[0], gd = sm((e - 0.5) / 1.3);
    c.save();
    c.translate(V[1], -791 * z + V[2]);
    c.scale(z, z * 0.335);
    c.globalCompositeOperation = "lighter";
    LAY5.forEach(([r, s, a, d], k) => {
      const u = sm5((e - d) / 2.1), al = o * mix(1, a, sm((e - d - 0.5) / 1.6)), R = 145 * 1.157 * mix(1, s, u);
      if (al < 0.01) return;
      c.save();
      c.rotate((15 + r * u) * RD_);
      for (const [q, p] of [[im, 1 - gd], [GS, gd]]) if (p > 0.02) {
        c.globalAlpha = Math.min(1, al * p * 1);
        c.drawImage(q, k * cw, 0, cw, im.naturalHeight, -R, -R, 2 * R, 2 * R);
      }
      c.restore();
    });
    c.restore();
  };
  const BO = [0, 2, 5, 4, 3, 1], beamsAt = (t) => BO.map((o) => t < U.shut ? 1 - sm((t - U.open - 0.55 - 0.27 * o) / 0.62) : sm((t - U.shut - 0.55 - 0.16 * (5 - o)) / 0.45));
  const COLD = Array(9).fill(0), LIT = () => {
    const n = S0.lit == null ? 2 : S0.lit;
    return Array.from({ length: 9 }, (_, i) => i < n ? 1 : 0);
  }, AGE = Array(9).fill(-1);
  const MO = { "img": "mo", "fx": "mof", "cw": 246, "ch": 360, "k": 0.75, "idle": 10, "open": 13, "ground": 10, "sole": 462, "brow": [132, 69], "tips": [[104, 129], [102, 129], [55, 228], [23, 205], [38, 162], [52, 123], [79, 108], [96, 106], [95, 104], [68, 96], [48, 85], [29, 66], [27, 61]], "tw": 128, "nt": 8, "rw": 720, "rh": 92, "nr": 6, "ry": 0.539 }, MOX = 137, MOW = 44, moI = (t) => Math.floor((t * 9 % MO.idle + MO.idle) % MO.idle), moG = (t) => Math.floor((t * 7 % MO.ground + MO.ground) % MO.ground);
  let MC = null, MG = null;
  const moCell = (r, f, t, tint, wind, sw = 1, deep = 0) => {
    const im = X_(MO.img);
    if (!ok(im)) return null;
    const w = MO.cw, h = MO.ch, k = MO.k, X = f * w, Y = r * h, a = Math.round(168 * k), W = w + MOW;
    if (!MC) MC = [cvs(W, h), cvs(W, h)];
    const g = MC[0].getContext("2d"), m = MC[1].getContext("2d");
    g.clearRect(0, 0, W, h);
    g.imageSmoothingQuality = "high";
    g.drawImage(im, X, Y, a, h, 0, 0, a, h);
    for (let x = a; x < W; x++) {
      const L = w - a, D = x - a, e = (sw - 1) / L, p = Math.abs(e) < 1e-5 ? D : (Math.sqrt(Math.max(0, 1 + 4 * e * D)) - 1) / (2 * e);
      if (p >= L - 1) break;
      const q = p / L, d = wind * q * q * (3.2 * Math.sin(t * 5.1 - q * 4.2) + 1.6 * Math.sin(t * 8.3 - q * 7)) - 16 * (1 - sw) * q * q;
      g.drawImage(im, X + a + p, Y, 1, h, x, d * k, 1, h);
    }
    if (!tint) return MC[0];
    m.globalCompositeOperation = "copy";
    m.drawImage(MC[0], 0, 0);
    m.globalCompositeOperation = "multiply";
    if (deep) {
      m.globalAlpha = deep;
      m.drawImage(MC[0], 0, 0);
      m.globalAlpha = 1;
    }
    m.fillStyle = tint;
    m.fillRect(0, 0, W, h);
    m.globalCompositeOperation = "destination-in";
    m.drawImage(MC[0], 0, 0);
    m.globalCompositeOperation = "source-over";
    return MC[1];
  };
  const moAt = (c, x, y, u, o, f) => {
    c.save();
    c.translate(x, y);
    if (o.rot) c.rotate(o.rot);
    c.scale((o.flip ? -1 : 1) * u * (o.sx == null ? 1 : o.sx), u);
    c.translate(-MOX, -MO.sole);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    f(c);
    c.restore();
  };
  const moSword = (c, x, y, u, o) => {
    const im = X_(MO.img), a = o.sword || 0, h = o.hot || 0;
    if (!ok(im) || a + h < 0.01) return;
    const a0 = c.globalAlpha;
    moAt(c, x, y, u, o, (c2) => {
      const dr = () => c2.drawImage(im, MO.idle * MO.cw, 0, MO.cw, MO.ch, 0, 0, 328, 480);
      if (a > 0.01) {
        c2.globalAlpha = a0 * a;
        dr();
      }
      if (h > 0.01) {
        c2.globalCompositeOperation = "lighter";
        for (let q = h * 3; q > 0.02; q -= 1) {
          c2.globalAlpha = a0 * Math.min(1, q);
          dr();
        }
      }
    });
  };
  const moMan = (c, m, x, y, u, o, a = 1) => {
    if (!m) return;
    const a0 = c.globalAlpha;
    moAt(c, x, y, u, o, (c2) => {
      c2.globalAlpha = a0 * a;
      c2.drawImage(m, 0, 0, m.width / MO.k, 480);
    });
  };
  const moGlow = (c, m, x, y, u, rgb, a, o) => {
    if (!m || a < 0.02) return;
    if (!MG) MG = [cvs(92, 120), cvs(29, 38)];
    const g = MG[0].getContext("2d"), q = MG[1].getContext("2d");
    g.globalCompositeOperation = "copy";
    g.imageSmoothingQuality = "high";
    g.drawImage(m, 9, 13, m.width / MO.k * 0.19512, 93.7);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = `rgb(${rgb})`;
    g.fillRect(0, 0, 92, 120);
    q.globalCompositeOperation = "copy";
    q.imageSmoothingQuality = "high";
    q.drawImage(MG[0], 0, 0, 29, 38);
    const a0 = c.globalAlpha;
    moAt(c, x, y, u, o, (c2) => {
      c2.globalCompositeOperation = "screen";
      const K_ = 1 / 0.19512;
      for (const [i, p] of [[1, 1], [0, 0.8]]) {
        c2.globalAlpha = Math.min(1, a0 * a * p);
        c2.drawImage(MG[i], -9 * K_, -13 * K_, 92 * K_, 120 * K_);
      }
    });
  };
  const moLight = (c, n, x, y, w, a) => {
    const im = X_(MO.fx);
    if (!ok(im) || a < 0.01) return;
    const a0 = c.globalAlpha, m0 = c.globalCompositeOperation;
    c.globalCompositeOperation = "lighter";
    for (let q = a; q > 0.02; q -= 1) {
      c.globalAlpha = a0 * Math.min(1, q);
      c.drawImage(im, n * MO.tw, 0, MO.tw, MO.tw, x - w / 2, y - w / 2, w, w);
    }
    c.globalAlpha = a0;
    c.globalCompositeOperation = m0;
  };
  const moQi = (t) => {
    const i = Math.floor((t * 14 % MO.nr + MO.nr) % MO.nr);
    return [i % 2 * MO.rw, MO.tw + (i >> 1) * MO.rh];
  };
  const moRibbon = (c, t, pts, w, a) => {
    const im = X_(MO.fx), n = pts.length - 1;
    if (!ok(im) || a < 0.01 || n < 1) return;
    const [sx, sy] = moQi(t), d = MO.rw / n;
    c.save();
    c.globalCompositeOperation = "lighter";
    const a0 = c.globalAlpha;
    for (let j = 0; j < n; j++) {
      const [x0, y0] = pts[j], [x1, y1] = pts[j + 1], l = Math.hypot(x1 - x0, y1 - y0);
      if (l < 0.3) continue;
      c.save();
      c.translate(x0, y0);
      c.rotate(Math.atan2(y1 - y0, x1 - x0));
      for (let q = a; q > 0.02; q -= 1) {
        c.globalAlpha = a0 * Math.min(1, q);
        c.drawImage(im, sx + j * d, sy, d, MO.rh, 0, -w * MO.ry, l + 0.5, w);
      }
      c.restore();
    }
    c.restore();
  };
  const moBeam = (c, t, a, b, w, al) => moRibbon(c, t, [a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)], b], w, al);
  const moPast = (P2, t, back, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) o.push(P2(t - back * i / n));
    return o;
  }, moBez = (a, b, d, v) => {
    const q = 1 - v;
    return [a[0] * q * q + 2 * b[0] * q * v + d[0] * v * v, a[1] * q * q + 2 * b[1] * q * v + d[1] * v * v];
  }, moCub = (a, b, d, e, v) => {
    const q = 1 - v, A = q * q * q, B = 3 * q * q * v, C = 3 * q * v * v, D = v * v * v;
    return [a[0] * A + b[0] * B + d[0] * C + e[0] * D, a[1] * A + b[1] * B + d[1] * C + e[1] * D];
  };
  const moPulse = (t) => 0.7 + 0.3 * Math.cos(TAU * t / 1.6), moBrow = (c, t, x, y, u, o, k, big = 1) => {
    const b = moPulse(t);
    moAt(c, x, y, u, o, (c2) => {
      moLight(c2, 9, MO.brow[0], MO.brow[1], (86 + 40 * k) * big, 0.4 * b + 0.24 * k);
      moLight(c2, 8, MO.brow[0], MO.brow[1], (44 + 34 * k) * big, b + 0.9 * k);
    });
  };
  const moSwing = curve(-9, 1.12, 0, 1.12, 0.13, 0.56, 0.46, 1.09, 0.8, 1), moLean = curve(-9, 1, 0, 1, 0.13, -0.5, 0.4, 0.14, 0.64, 0);
  const LH = 72, moU = LH / 480, MTS = 0.78, laoS = (t) => mix(0.42, 1, 1 - Math.pow(1 - clamp((t - U.lao) / MTS, 0, 1), 1.8)), laoP = (t) => {
    const e = t - U.lao, v = 1 - Math.pow(1 - clamp(e / MTS, 0, 1), 1.6), w = e - MTS, b = w > 0 ? Math.exp(-w * 5) * Math.sin(w * 10) : 0, p = moCub([660, -940], [480, -690], [396, -618], [300, -630], v);
    return [p[0] - 8 * b, p[1] + 2.5 * b + 1.4 * Math.sin(t * 1.5) * sm((e - 1.4) / 1)];
  };
  const moAct = (t) => {
    const n = MO.open, a = t - U.lift, b = t - U.open - 1.9;
    return a < 0 || b > 0.8 ? [0, moI(t)] : [1, clamp(Math.floor(a < 0.62 ? a / 0.62 * 8.01 : t < U.cut ? 8 : b < 0 ? 9 + (t - U.cut) * 24 : (n - 0.01) * (1 - b / 0.8)), 0, n - 1)];
  };
  const elder = (c, t, V, gd = 0) => {
    if (t < U.lao) return;
    const z = V[0], tS = U.lao + MTS, W = (q) => {
      const p = laoP(Math.max(U.lao, q));
      return [p[0] * z + V[1], p[1] * z + V[2]];
    }, [X, Y] = W(t), e = t - U.lao, w = t - tS, u = moU * z * laoS(t);
    if (X < -120 || X > 2200) return;
    const [r, f] = moAct(t), o = { rot: -0.17 * moLean(w) }, tipS = (q) => {
      const p = W(q), k = moU * z * laoS(q);
      return [p[0] - 124 * k, p[1] + 2 * k];
    };
    {
      const k = sm((e - 0.5) / 0.7) * (1 - 0.4 * gd);
      if (k > 0.02) {
        c.save();
        c.globalCompositeOperation = "screen";
        redT(c, 0, X - 6 * z, Y - 14 * z, 170 * z, 0.2 * k, 0, -0.12);
        redT(c, 2, X + 14 * z, Y - 36 * z, 160 * z, 0.17 * k, 1, 0.16);
        c.restore();
      }
    }
    {
      const a = w < 0 ? 1 : 1 - sm((w - 0.04) / 0.4);
      if (a > 0.01) moRibbon(c, t, moPast(tipS, Math.min(t, tS - 0.05), 0.46, 16), (27 + 16 * sm(w / 0.4)) * z * laoS(t), 1.7 * a);
    }
    const m = moCell(r, f, t, gd > 0.02 ? `rgb(${mix(250, 255, gd) | 0},${mix(240, 242, gd) | 0},${mix(250, 216, gd) | 0})` : "rgb(250,240,250)", w < 0 ? 1.6 : r ? 0.55 : 0.25, moSwing(w), 0.62);
    moGlow(c, m, X, Y, u, gd > 0.5 ? "255,220,165" : "120,146,232", 0.15 * sm(e / 0.3), o);
    moSword(c, X, Y, u, { ...o, sword: 1, hot: 0.08 + 0.5 * (1 - sm(w / 0.3)) });
    moMan(c, m, X, Y, u, o);
    {
      const a = w < 0 ? 0.55 : 0.55 * (1 - sm(w / 0.25));
      if (a > 0.02) moRibbon(c, t + 0.2, moPast(tipS, Math.min(t, tS - 0.05), 0.26, 9), 17 * z * laoS(t), a);
    }
    const bk = t < U.hold - 0.06 ? 0 : t < U.rel ? 1.25 * sm((t - U.hold + 0.06) / 0.07) * (1 - 0.35 * sm((t - U.hold - 0.1) / 0.25)) : 0.8 * Math.exp(-(t - U.rel) / 0.5);
    moBrow(c, t, X, Y, u, o, bk, 1.15);
    const tp = (i) => {
      const p = MO.tips[clamp(i, 0, MO.open - 1)] || [28, 62];
      return [X + (p[0] - 3 - MOX) * u, Y + (p[1] - 4 - MO.sole) * u];
    }, F = tp(MO.open - 1);
    {
      const k = sm((t - U.hold - 0.08) / 0.2);
      if (k > 0.01 && t < U.rel) {
        const p = tp(f);
        moLight(c, 1 + (Math.floor(t * 12) & 1), p[0], p[1], (120 + 60 * k) * u, 0.55 + 0.6 * k);
      }
    }
    {
      const n = Math.floor((t - U.rel + 1 / 24) * 24);
      if (n >= 0 && n < MO.nt) moLight(c, n, F[0], F[1], 330 * u, 1.5);
    }
    const g = t - U.rel, B_ = [V[1], -791 * z + V[2]];
    if (g > 0 && g < 0.75) {
      const E = [mix(F[0], B_[0], 1.72), mix(F[1], B_[1], 1.72)], q = (v) => [mix(F[0], E[0], v), mix(F[1], E[1], v)], hd = clamp(g / 0.33, 0, 1), tl = clamp((g - 0.15) / 0.36, 0, 1);
      if (hd - tl > 0.01) moBeam(c, t, q(hd), q(tl), (17 + 5 * sm(g / 0.3)) * z, 1.9 * (1 - sm((g - 0.42) / 0.3)));
    }
  };
  const LAG5 = [0.3, 0.22, 0.15, 0.08, 0], CUTA = () => {
    const p = laoP(U.rel), a = [p[0] + ((MO.tips[MO.open - 1] || [28, 62])[0] - MOX) * moU, p[1] + ((MO.tips[MO.open - 1] || [28, 62])[1] - MO.sole) * moU];
    return Math.atan2((-791 - a[1]) / 0.335, -a[0]);
  };
  const sealCut = (c, t, V) => {
    const e = t - U.open;
    if (e <= 0 || t > U.shut) return seal5(c, t, V);
    const im = X_("tw_seal");
    if (!ok(im)) return;
    if (!GS) seal5(c, t, V);
    const z = V[0], cw = im.naturalWidth / 5, an = CUTA(), nx = -Math.sin(an), ny = Math.cos(an), e2 = Math.max(0, e - 0.42), gd = sm((e2 - 0.5) / 1.3), R0 = 145 * 1.157, RD_2 = Math.PI / 180;
    c.save();
    c.translate(V[1], -791 * z + V[2]);
    c.scale(z, z * 0.335);
    c.globalCompositeOperation = "lighter";
    LAY5.forEach(([r, s, a, d], k) => {
      const u = sm5((e2 - d) / 2.1), al = mix(1, a, sm((e2 - d - 0.5) / 1.6)), R = R0 * mix(1, s, u), l = e - LAG5[k], D = l > 0 ? 34 * (1 - Math.exp(-l / 0.16)) + 46 * sm(l / 1.6) : 0, hot = l > 0 ? Math.exp(-l / 0.16) : 0;
      if (al < 0.01) return;
      for (const h of D > 0.2 ? [-1, 1] : [0]) {
        c.save();
        if (h) {
          c.translate(nx * D * h, ny * D * h);
          c.rotate(an);
          c.beginPath();
          c.rect(-900, h < 0 ? -900 : 0, 1800, 900);
          c.clip();
          c.rotate(-an);
        }
        c.rotate((15 + r * u) * RD_2);
        for (const [q, p] of [[im, 1 - gd + 1.3 * hot], [GS, gd]]) for (let v = al * p; v > 0.02; v -= 1) {
          c.globalAlpha = Math.min(1, v);
          c.drawImage(q, k * cw, 0, cw, im.naturalHeight, -R, -R, 2 * R, 2 * R);
        }
        c.restore();
      }
    });
    c.restore();
    const ca = sm(e / 0.03) * (1 - sm((e - 0.18) / 0.6));
    if (ca > 0.01) {
      const p = (k) => [V[1] + Math.cos(an) * R0 * 1.12 * k * z, (-791 + Math.sin(an) * R0 * 1.12 * k * 0.335) * z + V[2]];
      moBeam(c, t + 0.1, p(1), p(-1), (15 + 22 * sm(e / 0.5)) * z, 1.7 * ca);
      const n = Math.floor(e * 24) + 2;
      if (n < MO.nt) moLight(c, n, V[1], -791 * z + V[2], 175 * z, 1.5);
    }
    if (e < 0.55) for (let i = 0; i < 10; i++) {
      const q = (i - 4.5) / 5, l = e - Math.abs(q) * 0.16, sd = i & 1 ? 1 : -1;
      if (l < 0 || l > 0.3) continue;
      const bx = Math.cos(an) * R0 * q, by = Math.sin(an) * R0 * q, ln = 58 + 26 * (i * 5 % 3);
      K.pin(c, "st", Math.min(12, 4 + l * 34), 0, 146, V[1] + bx * z, (-791 + by * 0.335) * z + V[2], ln * z / 560 * 1.5, 0.22 * z, Math.atan2(ny * sd * 0.335 + 0.1 * q, nx * sd + 0.25 * q), 0.9 * (1 - sm((l - 0.1) / 0.2)));
    }
  };
  let GL9 = null;
  let RT = null;
  const redT = (c, i, x, y, w, a, flip, rot) => {
    const im = X_("tuan");
    if (!ok(im) || a < 0.01) return;
    if (!RT) {
      RT = cvs(1080, 270);
      const g = RT.getContext("2d");
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(206,112,124,.62)";
      g.fillRect(0, 0, 1080, 270);
    }
    const a0 = c.globalAlpha;
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(flip ? -1 : 1, 1);
    c.globalAlpha = a0 * Math.min(1, a);
    c.drawImage(RT, i % 3 * 360, 0, 360, 270, -w / 2, -w * 0.375, w, w * 0.75);
    c.restore();
  };
  let ICI = null;
  const ici = () => {
    if (ICI) return ICI;
    const dk = K.cavern && K.cavern();
    if (!dk) return null;
    ICI = cvs(1632, 300);
    const g = ICI.getContext("2d");
    g.drawImage(dk, 0, 0, 1632, 300, 0, 0, 1632, 300);
    g.globalCompositeOperation = "destination-in";
    const G = g.createLinearGradient(0, 0, 0, 300);
    G.addColorStop(0, "rgba(0,0,0,.0)");
    G.addColorStop(0.16, "rgba(0,0,0,.9)");
    G.addColorStop(0.55, "#000");
    G.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = G;
    g.fillRect(0, 0, 1632, 300);
    return ICI;
  };
  const rock = (c, a, b, ice) => {
    const im = ici(), D = "#02070f", O = "rgba(2,7,15,0)";
    if (b <= a) return;
    c.save();
    let G = c.createLinearGradient(0, a - 240, 0, a);
    G.addColorStop(0, O);
    G.addColorStop(0.5, "rgba(2,7,15,.5)");
    G.addColorStop(1, D);
    c.fillStyle = G;
    c.fillRect(0, a - 240, 1280, 241);
    c.fillStyle = D;
    c.fillRect(0, a, 1280, b - a);
    G = c.createLinearGradient(0, b, 0, b + 230);
    G.addColorStop(0, D);
    G.addColorStop(0.3, "rgba(2,7,15,.82)");
    G.addColorStop(0.62, "rgba(2,7,15,.36)");
    G.addColorStop(1, O);
    c.fillStyle = G;
    c.fillRect(0, b - 1, 1280, 231);
    if (ice && im && b > -420 && b < 740) {
      c.globalCompositeOperation = "screen";
      for (const [o, al] of [[0, 0.46], [-40, 0.28], [-84, 0.16]]) {
        c.globalAlpha = al;
        c.drawImage(im, 0, 0, 1632, 300, -80, b - 8 + o, 1440, 420);
      }
    }
    c.restore();
  };
  const rockDn = (c, u, ice = 1) => {
    u = clamp(u, 0, 1);
    rock(c, mix(-1500, 980, u), mix(-420, 2060, u), ice);
  }, rockUp = (c, u) => rockDn(c, 1 - u);
  const wipeR = (c, e, k) => {
    if (k < 0.01) return;
    c.save();
    for (let i = 0; i < 4; i++) redT(c, i, i & 1 ? 1240 : 40, i & 2 ? 690 : 30, 900, k * 1.3, i & 1, i * 0.9);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + i % 3 * 0.4, r = (40 + 300 * (i * 5 % 7 / 7)) * (1 + e * 1.1);
      redT(c, i, 640 + r * 1.5 * Math.cos(a), 360 + r * Math.sin(a) + e * 260, 820 + 260 * (i % 4) / 4, k * 1.25, i & 1, a + e * 0.4);
    }
    c.restore();
  };
  const scale1 = (c, x, y, s, e) => {
    const im = X_("lin1");
    if (!ok(im)) return;
    c.save();
    c.translate(x, y);
    c.rotate(0.5 * Math.sin(e * 2.5 + 0.6) - 0.3);
    c.scale(s / 220 * (0.62 + 0.38 * Math.abs(Math.cos(e * 1.7))), s / 220);
    c.drawImage(im, -110, -110);
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= Math.max(0, 0.14 + 0.14 * Math.sin(e * 5));
    c.drawImage(im, -110, -110);
    c.restore();
  };
  let SH = null, SM_ = null;
  const lit2 = (m, k, paint) => {
    const A = SM_[0], a = A.getContext("2d");
    a.globalCompositeOperation = "source-over";
    a.globalAlpha = 1;
    a.fillStyle = "#000";
    a.fillRect(0, 0, 640, 360);
    a.drawImage(SH, 0, 0, 640, 360);
    a.globalCompositeOperation = "multiply";
    paint(a);
    a.globalCompositeOperation = "source-over";
    m.globalCompositeOperation = "lighter";
    for (; k > 0.02; k -= 1) {
      m.globalAlpha = Math.min(1, k);
      m.drawImage(A, 0, 0, 1280, 720);
    }
  };
  const shell = (B, gold, k) => ({
    shell: (m) => {
      const w = Math.round(1280 * B.a), h = Math.round(720 * B.a);
      if (!SH || SH.width !== w || SH.height !== h) {
        SH = cvs(w, h);
        SM_ = [cvs(640, 360), cvs(128, 72), cvs(32, 18), cvs(32, 18)];
      }
      const g = SH.getContext("2d"), M = m.getTransform();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.globalAlpha = 1;
      g.clearRect(0, 0, w, h);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      g.setTransform(M.a, M.b, M.c, M.d, M.e - B.e, M.f - B.f);
      return g;
    },
    shellEnd: (m) => {
      m.save();
      m.setTransform(B);
      m.globalAlpha = 1;
      m.globalCompositeOperation = "source-over";
      m.imageSmoothingEnabled = true;
      m.imageSmoothingQuality = "high";
      m.drawImage(SH, 0, 0, 1280, 720);
      const im = ZL.canvas();
      if (k > 0.02 && im) {
        const [, b1, b2, b3] = SM_, p = b1.getContext("2d"), q = b2.getContext("2d"), v = b3.getContext("2d");
        p.globalCompositeOperation = "copy";
        p.imageSmoothingQuality = "high";
        p.drawImage(im, 0, 0, 128, 72);
        q.globalCompositeOperation = "copy";
        q.imageSmoothingQuality = "high";
        q.drawImage(b1, 0, 0, 32, 18);
        v.globalCompositeOperation = "source-over";
        v.fillStyle = "#000";
        v.fillRect(0, 0, 32, 18);
        v.drawImage(b2, 0, 0);
        lit2(m, k, (a) => {
          a.imageSmoothingEnabled = true;
          a.imageSmoothingQuality = "high";
          a.drawImage(b3, 0, 0, 640, 360);
        });
      }
      if (gold > 0.02) lit2(m, gold * 1.5, (a) => {
        const G = a.createLinearGradient(0, 0, 0, 360);
        G.addColorStop(0, "#ffdf9c");
        G.addColorStop(0.55, "#d79a5a");
        G.addColorStop(1, "#5a3a30");
        a.fillStyle = G;
        a.fillRect(0, 0, 640, 360);
      });
      m.restore();
    }
  });
  const sceneW = (c, t) => {
    const [x, y, z] = camW(t), V = [z, 640 - x * z, 360 - y * z], B = c.getTransform(), e = t - U.d, h = t - U.hit, g = t - U.go, gd = goldK(t);
    if (!window.TW3 || !S0.tw3) {
      c.fillStyle = "#2a1620";
      c.fillRect(0, 0, 1280, 720);
      return;
    }
    skyW(c, t, x);
    isle(c, V, t);
    const alive = t > U.out - 0.1 && t < U.go + 3, sp = t > U.l52 && t < U.l52 + dur("lt_052") ? 0.07 + 0.15 * Math.abs(Math.sin((t - U.l52) * 5.2)) * (0.6 + 0.4 * Math.sin((t - U.l52) * 1.9)) : t > U.l51 && t < U.l51 + dur("lt_051") - 0.3 ? 0.06 + 0.16 * Math.abs(Math.sin((t - U.l51) * 5)) : 0;
    let D = null, OT = null;
    const any = [0, 0, 0];
    const col = (dk, hl) => {
      const a = curve(U.d, 0.84, U.open, 0.84, U.open + 2, 0.8, U.halt, 0.78, U.go, 0.76, U.go + 1, 0.6, U.go + 2.2, 0.5)(t) * dk;
      Z.tint = [a * mix(1, 1.05, gd), a * mix(0.95, 0.99, gd), a * mix(1, 0.9, gd)];
      Z.rim = [mix(0.3, 0.38, gd), mix(0.1, 0.28, gd), mix(0.14, 0.13, gd)];
      Z.halo = hl * (1 - 0.55 * gd);
    };
    if (alive) {
      look(Math.max(sp, curve(U.out, 0.7, U.out + 0.8, 0.2, U.hit - 0.12, 0.55, U.hit, 1, U.hit + 0.7, 0.1, U.hit + 1.6, 0.03, U.dive + 0.2, 0.1, U.dive + 1, 0.45, U.halt, 0.1, U.halt + 0.8, 0.03, U.roar - 0.12, 0.02, U.roar + 0.1, 1, U.roar + 0.95, 0.9, U.go - 0.1, 0.12, U.go + 0.1, 0.6, U.go + 1, 0.2)(t)), 1, curve(U.out, 1.2, U.out + 1, 0.7, U.hit - 0.1, 1.5, U.hit + 0.6, 0.55, U.open, 0.5, U.open + 1.5, 0.42, U.roar, 0.4, U.roar + 0.2, 0.85, U.go, 0.8, U.go + 1, 0.5)(t), curve(U.out, 1.2, U.out + 1, 0.7, U.hit, 1.5, U.lao, 0.55, U.open + 1.5, 0.5, U.roar + 0.2, 0.9, U.go, 0.9, U.go + 1, 0.5)(t), 0.86);
      const wv = curve(U.hit - 0.1, 0, U.hit, 0.2, U.hit + 0.1, 1.4, U.hit + 0.8, 0.2, U.hit + 2, 0)(t) - 1.2 * curve(U.roar - 0.1, 0, U.roar + 0.1, 1, U.roar + 1, 0.7, U.go, 0)(t);
      Z.step(t, spineW, TAU * t / 3);
      Z.wind = [-60 * wv * KT * 2, 30 * wv * KT * 2];
      Z.lagK = h < 1 ? curve(U.out, 0.3, U.out + 0.8, 0.55, U.hit - 0.3, 1, U.hit - 0.1, 0.45, U.hit + 0.3, 0.6, U.hit + 0.8, 1)(t) : g > -0.1 ? curve(-0.1, 1, 0.05, 0.35, 0.3, 0.45, 1, 0.6)(g) : curve(U.dive, 1, U.dive + 1, 0.55, U.dive + 3.4, 0.5, U.halt + 0.4, 1)(t);
      if (h < 0 || t > U.dive + 0.5 && t < U.halt) paddle(t, 0.13, 0.52);
      else {
        const s = Math.sin(t * 1.6), k = sm(h / 0.8), q = sm((g + 0.05) / 0.2);
        Z.legs = [mix(mix(-0.3, 0.1 * s, k), 0.6, q), mix(mix(0.3, -0.09 * s, k), 0.65, q), mix(mix(0.2, 0.08 * s, k), 0.55, q), mix(mix(-0.2, 0.08 * s, k), 0.55, q)];
      }
      D = Z.Q.map((q) => q[4]);
      OT = Z.Q.map((q) => Math.max(q[5] || 0, sm((-q[1] - 772) / 40)));
      for (let i = 0; i < N; i++) {
        const v = Z.Q[i][3], f = sm((D[i] + 0.1) / 0.2);
        any[0] = Math.max(any[0], v * (1 - f) * (1 - OT[i]));
        any[1] = Math.max(any[1], v * f * (1 - OT[i]));
        any[2] = Math.max(any[2], v * OT[i]);
      }
    }
    const fr = (i) => sm((D[i] + 0.1) / 0.2), run = !alive ? 0 : h < 0.3 ? 0.62 * (1 - sm(h / 0.3)) : g > 0 ? 0.7 * sm(g / 0.1) : 0.5 * sm((t - U.dive - 0.4) / 0.6) * (1 - sm((t - U.halt + 0.3) / 0.6)), VS = Z.Q.map ? Z.Q.map((q) => q[3]) : null;
    const pass = (m, f, sel, dk, hl) => {
      m.save();
      m.setTransform(B);
      m.globalAlpha = 1;
      m.globalCompositeOperation = "source-over";
      Z.mask(f);
      col(dk, hl);
      if (run > 0.02) trail(m, Z.Q, V, t, run, sel, null);
      Z.draw(m, V);
      m.restore();
    };
    for (let i = 0; i < 9; i++) {
      const q = t - (U.out - 0.8 + i * 0.088);
      COLD[i] = q < 0 ? 0 : 1.75 * sm(q / 0.06) * Math.exp(-Math.max(0, q - 0.06) * (i > 6 ? 2.4 : 4.2));
    }
    const bm = beamsAt(t), pulse = 0.9 * pop(t, U.hit, 1) + (h > 0 ? 0.35 * Math.exp(-h * 2.2) : 0), from = y + 360 / z < -300 ? 3 : 0;
    TW3.draw(c, V[1], V[2], z, t, { levels: LIT(), ages: AGE }, Object.assign(shell(B, gd * 0.85, alive && h > -2 ? 0.9 : 0), {
      cold: COLD,
      beam: bm,
      beamA: 1 + pulse,
      sealA: 1 - opK(t),
      from,
      behind: (m) => {
        if (any[0] > 0.02) pass(m, (i) => [(1 - fr(i)) * (1 - OT[i]) * VS[i], -1], (j) => D[j] < 0 && OT[j] < 0.5 && VS[j] > 0.5, 0.8, 0.34);
      },
      before: (m) => {
        if (any[1] > 0.02) pass(m, (i) => [fr(i) * (1 - OT[i]) * VS[i], 1], (j) => D[j] >= 0 && OT[j] < 0.5 && VS[j] > 0.5, 1, 0.42);
      }
    }));
    sealCut(c, t, V);
    if (any[2] > 0.02) pass(c, (i) => [OT[i] * VS[i], D[i] < -0.05 ? -1 : 1], (j) => OT[j] >= 0.5 && VS[j] > 0.5, 1, 0.42);
    {
      const k = t - U.out, im = X_("guang");
      if (k > -0.12 && k < 1.1 && ok(im)) {
        const a = sm((k + 0.12) / 0.08) * (1 - sm((k - 0.12) / 0.8)), w = 150 * (1 + 0.8 * sm(k / 0.5)) * z, hh = 520 * sm((k + 0.12) / 0.14) * z;
        c.save();
        c.translate(V[1], -604 * z + V[2]);
        c.scale(1, -1);
        c.globalCompositeOperation = "screen";
        for (const [ww, p] of [[1, 0.95], [0.45, 0.9], [1.9, 0.45]]) {
          c.globalAlpha = Math.min(1, a * p);
          c.drawImage(im, -w * ww / 2, -20 * z, w * ww, hh);
        }
        c.restore();
        c.save();
        c.globalCompositeOperation = "screen";
        for (let i = 0; i < 12; i++) {
          const an = i / 12 * TAU, r = (30 + 190 * (1 - Math.exp(-Math.max(0, k + 0.05) / 0.28))) * (0.75 + 0.4 * (i * 5 % 7) / 7);
          tuan(c, i, Math.cos(an) * r * z + V[1], (-560 + Math.sin(an) * r * 0.42) * z + V[2], (70 + 90 * k) * z, an * 0.3, 0.8 * sm((k + 0.1) / 0.1) * (1 - sm((k - 0.25) / 0.8)), i & 1);
        }
        c.restore();
      }
    }
    if (h >= 0 && h < 2.2) {
      const S9 = X_("tw_s_sky"), L5 = X_("tw_seal"), cw = ok(L5) ? L5.naturalWidth / 5 : 0;
      c.save();
      c.globalCompositeOperation = "lighter";
      const f0 = curve(0, 1, 0.09, 1, 0.22, 0.55, 0.6, 0.22, 1.4, 0)(h), W = 290 * 680 / 620 * z;
      if (ok(S9) && f0 > 0.01) {
        const sk = 290 * 0.335 / 174, hh = 288 * sk * z, yy = (-791 - 102 * sk) * z + V[2];
        for (let q = f0 * 3.2; q > 0.02; q -= 1) {
          c.globalAlpha = Math.min(1, q);
          c.drawImage(S9, V[1] - W / 2, yy, W, hh);
        }
        if (!GL9) {
          GL9 = cvs(170, 72);
          const g2 = GL9.getContext("2d");
          g2.filter = "blur(3px)";
          g2.drawImage(S9, 0, 0, 170, 72);
          g2.filter = "none";
          g2.globalCompositeOperation = "source-atop";
          g2.fillStyle = "rgba(255,60,48,.65)";
          g2.fillRect(0, 0, 170, 72);
        }
        for (let q = f0 * 2.6; q > 0.02; q -= 1) {
          c.globalAlpha = Math.min(1, q);
          c.drawImage(GL9, V[1] - W / 2, yy, W, hh);
        }
      }
      if (cw) for (const [q0, s1] of [[0, 1.75], [0.1, 1.5], [0.24, 1.3]]) {
        const q = h - q0;
        if (q < 0 || q > 0.75) continue;
        const u = 1 - (1 - q / 0.75) ** 2.4, R = 145 * 1.157 * mix(1, s1, u) * z, a = (1 - sm(q / 0.75)) * 1;
        c.save();
        c.translate(V[1], -791 * z + V[2]);
        c.scale(1, 0.335);
        c.rotate(0.26 + q * 0.5);
        for (const k of [0, 1]) {
          c.globalAlpha = a;
          c.drawImage(L5, k * cw, 0, cw, L5.naturalHeight, -R, -R, 2 * R, 2 * R);
        }
        c.restore();
      }
      c.restore();
      if (h < 0.45) for (const [an, l, red] of [[0.08, 1.25, 1], [3.06, 1.25, 1], [0.62, 0.95, 0], [2.52, 0.95, 0], [-0.45, 1, 1], [3.6, 1, 1], [1.35, 0.75, 0], [1.9, 0.7, 1]]) {
        const a = [V[1], -791 * z + V[2]], dx = 150 * Math.cos(an) * l * z, dy = 50 * Math.sin(an) * l * z, L = Math.hypot(dx, dy), f = Math.min(12, 4 + h * 40), al = 1 - sm((h - 0.16) / 0.26);
        if (red) K.pinT(c, "#ff3b30", "st", f, 0, 146, a[0], a[1], L / 560, 0.62 * z * 0.6, Math.atan2(dy, dx), al);
        K.pin(c, "st", f, 0, 146, a[0], a[1], L / 560, (red ? 0.3 : 0.55) * z * 0.6, Math.atan2(dy, dx), al);
      }
      c.save();
      c.translate(V[1], (-745 + 20 * h) * z + V[2]);
      c.scale(0.42 * z, 0.42 * z);
      c.translate(-330, -330);
      glow(c, "xf", 13 + h * 5, 0.85 * (1 - sm((h - 1.4) / 0.8)));
      c.restore();
    }
    {
      const k = t - U.roar;
      if (k > 0 && k < 1.9) {
        c.save();
        c.globalCompositeOperation = "screen";
        for (let j = 0; j < 3; j++) {
          const q = k - j * 0.3;
          if (q < 0 || q > 1.2) continue;
          for (let i = 0; i < 14; i++) {
            const an = i / 14 * TAU + j * 0.4, r = 60 + 330 * (1 - Math.exp(-q / 0.42));
            redT(c, i + j, (Math.cos(an) * r + 40) * z + V[1], (-960 + Math.sin(an) * r * 0.72) * z + V[2], (70 + 80 * q) * z, 0.42 * sm(q / 0.12) * (1 - sm((q - 0.35) / 0.8)), i & 1, an);
          }
        }
        c.restore();
      }
    }
    {
      const l = t - U.lin;
      if (l > -0.35 && t < U.m) {
        const s = U._ls || (U._ls = (() => {
          const Q = poseW();
          spineW(U.lin, Q);
          return [Q[8][0] - 6, Q[8][1] + 14];
        })()), n = l < 0 ? Z.at(9, 640, 470) : [s[0] + 9 * l + 9 * Math.sin(l * 2.3), s[1] + 12 * l + 17 * l * l];
        c.save();
        c.globalAlpha = sm((l + 0.35) / 0.3) * (1 - sm((n[1] + 250) / 200));
        scale1(c, n[0] * z + V[1], n[1] * z + V[2], Math.max(7, 12 * z), Math.max(0, l));
        c.restore();
      }
    }
    if (g > 1.2 && g < 3.4) {
      c.save();
      c.translate(V[1], -1152 * z + V[2]);
      c.scale(0.34, 0.34);
      c.translate(-330, -330);
      glow(c, "xf", 16.5 + (g - 1.4) * 5, 0.9 * sm((g - 1.2) / 0.25) * (1 - sm((g - 2.6) / 0.7)));
      c.restore();
    }
    elder(c, t, V, gd);
    const fl = 0.22 * pop(t, U.out, 1) + 0.24 * pop(t, U.hit, 1) + 0.08 * pop(t, U.open + 0.06, 1) + 0.06 * pop(t, U.shut + 1.5, 1);
    gain(c, fl);
    bloom(c, 0.1 + 0.5 * fl - 0.045 * gd);
    if (e < 0.34) {
      wipeR(c, 0.2 + e * 1.7, 1 - sm((e - 0.06) / 0.26));
    }
  };
  const skyS = (c, t, e, k, big) => {
    const a = X_("tw_sky"), S1 = 1.2 + (big ? 0.1 : 0) + 0.03 * k, Y = -20 - 14 * k;
    if (ok(a)) {
      c.drawImage(a, 640 - 640 * S1 - 18 * k, Y, 1280 * S1, 640 * S1);
    }
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 12; i++) {
      const q = i / 12, x = 640 + 760 * Math.cos(i * 2.4) + 60 * k * Math.sin(i * 3.1), y = 40 + 190 * q + 26 * k * Math.cos(i * 1.7), w = 420 + 200 * (i * 5 % 7) / 7;
      redT(c, i, x, y, w * (1 + 0.1 * k), 0.055, i & 1, 0.3 * Math.sin(i) + 0.22 * k);
    }
    c.restore();
    const f = 0.3 * Math.exp(-(((e + 0.42) / 0.05) ** 2)) + 0.45 * Math.exp(-(((e + 0.2) / 0.045) ** 2)) + (e > -0.03 ? 0.62 * Math.exp(-Math.max(0, e) / 0.2) + 0.5 * Math.exp(-(((e - 0.16) / 0.04) ** 2)) : 0);
    if (f > 0.02 && ok(a)) {
      if (!DM) DM = cvs(1280, 720);
      const g = DM.getContext("2d");
      g.globalCompositeOperation = "copy";
      g.drawImage(a, 640 - 640 * S1 - 18 * k, Y, 1280 * S1, 640 * S1);
      g.globalCompositeOperation = "destination-in";
      const G = g.createRadialGradient(640, 10, 0, 640, 10, 620);
      G.addColorStop(0, "#000");
      G.addColorStop(0.45, "rgba(0,0,0,.62)");
      G.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = G;
      g.fillRect(0, 0, 1280, 720);
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let q = f * 1.9; q > 0.02; q -= 1) {
        c.globalAlpha = Math.min(1, q);
        c.drawImage(DM, 0, 0);
      }
      c.restore();
    }
  };
  const CS_ = Array(9).fill(0), sceneS = (c, t, X, big) => {
    const [a, q, b] = X, e = t - q, k = (t - a) / (b - a), z = big ? mix(0.9, 0.97, k) : mix(0.605, 0.635, k), V = [z, 640, 330 + 721 * z], B = c.getTransform();
    if (!window.TW3 || !S0.tw3) {
      c.fillStyle = "#2a1620";
      c.fillRect(0, 0, 1280, 720);
      return;
    }
    skyS(c, t, e, k, big);
    isle(c, V, t);
    for (let i = 0; i < 9; i++) {
      const u = e - 0.01 - (8 - i) * 0.052;
      CS_[i] = u < 0 ? 0 : 3.2 * sm(u / 0.035) * (Math.exp(-u / 0.22) + 0.16 * Math.exp(-u / 0.7));
    }
    TW3.draw(c, V[1], V[2], z, t, { levels: LIT(), ages: AGE }, Object.assign(shell(B, 0, 0), { cold: CS_, beamA: 1 + (e > 0 ? 1.1 * Math.exp(-e / 0.22) : 0), from: 0 }));
    const tip = [640, 330], top = big ? -90 : -60;
    K.lei(c, "C", [600, top - 20], [tip[0] - 92, tip[1] + 210], q + 0.05, t, 0.4, { a: 0.75, flip: 1 });
    K.lei(c, "A", [650, top - 20], tip, q, t, 0.95);
    K.lei(c, "B", [640, top - 20], tip, q + 0.03, t, 0.45, { a: 0.7 });
    K.iceB(c, tip[0], tip[1] + 6, big ? 0.5 : 0.4, 0.92, q, t, 0.3, 0.42, 14.2);
    K.iceB(c, tip[0], tip[1] + 6, big ? 0.72 : 0.58, 0.9, q + 0.09, t, 2.1, 0.32, 14.8);
    const fl = 0.1 * pop(t, q, 1) + 0.4 * sm((t - b + 0.07) / 0.07);
    gain(c, fl);
    bloom(c, 0.1 + 0.45 * Math.min(1, fl));
  };
  const camP = (t) => {
    const e = t - U.p, lz = curve(0, Math.log(0.96), 0.12, Math.log(0.92), 1, Math.log(0.503), 3.78, Math.log(0.525), 4.12, Math.log(0.74), 4.65, Math.log(2.886), 4.95, Math.log(3.05));
    return [curve(0, 700, 0.12, 720, 1, 1282, 3.78, 1330, 4.12, 1500, 4.65, 1701, 4.95, 1701)(e), curve(0, 1075, 0.12, 1056, 1, 722, 3.78, 720, 4.12, 800, 4.65, 913, 4.95, 913)(e), Math.exp(lz(e))];
  };
  const RP = road([[424, 1210, 1.12], [450, 1150, 1.16], [530, 1020, 1.16], [660, 890, 1.12], [740, 760, 1.06], [760, 620, 1], [850, 505, 0.96], [1010, 470, 0.93], [1140, 540, 0.93], [1220, 650, 0.95], [1340, 715, 0.97], [1460, 690, 0.98], [1540, 600, 1], [1620, 520, 1], [1700, 480, 1]]), KP = 0.335, uP_ = curve(0, 130, 0.25, 660, 0.7, 1080, 1.3, 1340, 2.4, 1600, 3.4, 1830, 4.2, 1990, 4.95, 2120), spineP = (t, Q) => {
    follow(RP, uP_(t - U.p), KP, Q);
    wave(Q, (s, i) => (10 + 20 * s) * Math.sin(t * 4.6 - ARC[i] / 250));
    fan(Q, 33, 0.9, (n) => 0.035 * n * Math.sin(t * 5 - n * 0.42), 0.8, 0);
    return Q;
  };
  const sceneP = (c, t) => {
    const e = t - U.p, [x, y, z] = camP(t), V = [z, 640 - x * z, 360 - y * z], q = z / 0.5, put = (g, f, p, a = 1) => {
      const im = X_(f);
      if (!ok(im)) return;
      const k = 0.5 * Math.pow(q, p), cx = 1280 + (x - 1280) * mix(1, p, 0.5), cy = 720 + (y - 720) * mix(1, p, 0.5);
      const hw = 640 / k, hh = 360 / k, X = clamp(cx, hw, 2560 - hw), Y = clamp(cy, hh, 1440 - hh);
      g.globalAlpha = a;
      g.drawImage(im, 640 - X * k, 360 - Y * k, 2560 * k, 1440 * k);
      g.globalAlpha = 1;
    }, paint = (g) => {
      put(g, "cy", 0.8);
      put(g, "cz", 1);
    };
    paint(c);
    c.save();
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "#a9b3d6";
    c.fillRect(0, 0, 1280, 720);
    c.restore();
    {
      const im = X_("cd");
      if (ok(im)) {
        const hw = 640 / z, hh = 360 / z, X = clamp(x, hw, 2560 - hw), Y = clamp(y, hh, 1440 - hh), fl = 0.82 + 0.1 * Math.sin(t * 5.3) + 0.06 * Math.sin(t * 11.1);
        c.save();
        c.globalCompositeOperation = "lighter";
        for (const [sx, w, h, ox, oy] of [[0, 300, 150, 1552, 826], [310, 220, 80, 1176, 552]]) {
          c.globalAlpha = 0.8 * fl;
          c.drawImage(im, sx, 0, w, h, 640 + (ox - X) * z, 360 + (oy - Y) * z, w * z, h * z);
        }
        c.restore();
      }
    }
    look(0.3 + 0.12 * Math.sin(t * 2), 1, 0.8, 0.9, 0.94);
    Z.step(t, spineP, TAU * t / 2.4);
    paddle(t, 0.14, 0.56);
    Z.lagK = 0.38;
    Z.halo = 0.62;
    Z.render(V);
    lightOn(c, (g) => paint(g), 1.5, 0);
    {
      const o = [0, 0, 1], u0 = uP_(e);
      trail(c, Z.Q, V, t, 0.55, null, (d) => {
        along(RP, Math.max(0, u0 - SL * KP - d * 0.5), o);
        return u0 - SL * KP - d * 0.5 > 0 ? [o[0], o[1], KP * o[2]] : null;
      });
    }
    Z.draw(c, V);
    if (e < 1.8) {
      c.save();
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 12; i++) {
        const a = -1.05 + (i % 6 - 2.5) * 0.26, r = (40 + 330 * (1 - Math.exp(-e / 0.34))) * (0.5 + 0.55 * (i * 5 % 7) / 7), X = 424 + Math.cos(a) * r, Y = 1190 + Math.sin(a) * r;
        tuan(c, i, X * V[0] + V[1], Y * V[0] + V[2], (200 + 220 * e) * z, i * 0.7, 0.75 * (1 - sm((e - 0.3) / 1.4)), i & 1);
      }
      c.restore();
      K.iceB(c, 424 * z + V[1], 1196 * z + V[2], 0.75 * z, 0.9, U.p + 0.02, t, -0.4, 0.8, 14);
    }
    put(c, "cj", 1.28);
    snow(c, t, 0.9);
    bloom(c, 0.1);
  };
  const HW_ = U.c - U.h, HB = "r1020/a/aman_idle.webp", HK = 0.6, HAT = [640, 470], KH = 0.365;
  const camH = (t) => {
    const e = t - U.h;
    return [mix(620, 594, sm((e - 0.1) / 2)), mix(350, 344, sm((e - 0.3) / 1.6)) - 60 * sm((e - 2.95) / 0.8), 1.099 + 0.1967 * Math.min(0, e) + 0.24 * sm((e - 0.1) / 2.2)];
  };
  const hvH = [["see", curve(U.h + 0.7, 0, U.h + 1.35, 0.95, U.h + 2.7, 1.02, U.h + 3.05, 0), 0.1], ["nod", curve(U.h + 0.7, 0, U.h + 1.3, 0.75, U.h + 2.7, 0.85, U.h + 3, 0), 0.08], ["back", curve(U.h + 0.3, 0.7, U.h + 0.9, 0.1, U.h + 2.7, 0.1, U.h + 3.02, 1.2, U.h + 3.2, 0), 0.06], ["rear", curve(U.h + 2.95, 0, U.h + 3.2, 1.2), 0.06]];
  const hovH = (t, Q) => {
    idle(t, 1, Q);
    mixPose(t, Q, hvH);
    const x = 352 + 8 * Math.sin(t * 0.9), y = 226 + 9 * Math.sin(t * 1.3) + 26 * sm((t - U.h - 2.75) / 0.25) - 60 * sm((t - U.h - 3) / 0.4);
    for (const q of Q) {
      q[0] = x + (q[0] - 650) * KH;
      q[1] = y + (q[1] - 640) * KH;
      q[2] = KH;
      q[3] = 1;
    }
    return Q;
  };
  const RI = road([[-1500, 420, 1], [-1e3, 250, 1], [-560, 90, 1], [-160, 10, 1], [170, 40, 1], [430, 110, 1], [640, 170, 1]]), inH = (t, Q) => {
    const e = t - U.h;
    follow(RI, curve(-0.2, 500, 0, 860, 0.35, 1480, 0.7, 1880, 1, 2060, 1.4, 2150, 2, 2170)(e), KH, Q);
    wave(Q, (s, i) => (8 + 18 * s) * Math.sin(t * 5.6 - ARC[i] / 240));
    return Q;
  };
  const RO = road([[-200, 300, 1], [150, 230, 1], [420, 130, 1], [640, -20, 1], [800, -240, 1], [900, -520, 1], [960, -900, 1], [990, -1500, 1]]), outH = (t, Q) => {
    const e = t - U.h - 3;
    follow(RO, curve(-0.2, 560, 0, 660, 0.25, 1080, 0.5, 1720, 0.82, 2700)(e), KH, Q);
    wave(Q, (s, i) => (8 + 20 * s) * Math.sin(t * 6.4 - ARC[i] / 240));
    return Q;
  };
  const poseH = () => Array.from({ length: N }, () => [0, 0, 1, 1, 0]), H1 = poseH(), H2 = poseH(), tIn = mkTurn(inH, U.h + 0.35, hovH, U.h + 1.25, 12), tOut = mkTurn(hovH, U.h + 2.95, outH, U.h + 3.3, 8);
  const spineH = (t, Q) => {
    const e = t - U.h;
    if (e < 0.3) return inH(t, Q);
    if (e < 1.75) {
      inH(t, H1);
      hovH(t, H2);
      tIn(H1, H2, Q, (i) => sm((e - 0.32 - 0.42 * i / N) / 0.85));
      return Q;
    }
    if (e < 2.96) return hovH(t, Q);
    hovH(t, H1);
    outH(t, H2);
    tOut(H1, H2, Q, (i) => sm((e - 2.98 - 0.34 * i / N) / 0.24));
    return Q;
  };
  let BY = null;
  const kidH = (c, V, t, lit) => {
    const im = img(HB);
    if (!ok(im)) return;
    const e = t - U.h, f = e < 0.62 ? 11 : e < 0.76 ? 12 : e < 0.9 ? 13 : 14, k = HK * V[0], x = V[1] + HAT[0] * V[0], y = V[2] + HAT[1] * V[0];
    if (!BY) BY = cvs(160, 240);
    const g = BY.getContext("2d");
    g.globalCompositeOperation = "copy";
    g.drawImage(im, f % 8 * 160, (f >> 3) * 240, 160, 240, 0, 0, 160, 240);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = `rgba(34,26,48,${(0.3 * (1 - lit)).toFixed(3)})`;
    g.fillRect(0, 0, 160, 240);
    if (lit > 0.05) {
      g.fillStyle = `rgba(255,206,120,${(0.16 * lit).toFixed(3)})`;
      g.fillRect(0, 0, 160, 240);
    }
    c.fillStyle = "rgba(8,10,26,.42)";
    c.beginPath();
    c.ellipse(x, y - 2, 30 * V[0], 8 * V[0], 0, 0, 7);
    c.fill();
    c.drawImage(BY, x - 80 * k, y - 232 * k, 160 * k, 240 * k);
  };
  let SHD_ = null;
  const shed = (c, V, e) => {
    if (e < 0 || e > 1.7) return;
    if (!SHD_) {
      SHD_ = [];
      let r = 23;
      const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 84; i++) SHD_.push([268 + R() * 706, R() * 0.55, 0.4 + R(), (R() - 0.5) * 26, R() * 6]);
    }
    c.save();
    for (let i = 0; i < 9; i++) {
      const u = e - 0.06 * (i * 5 % 7), x = 300 + i * 82;
      if (u < 0 || u > 1.1) continue;
      tuan(c, i, V[1] + x * V[0], V[2] + (252 + 118 * u * u) * V[0], 190 * V[0] * (0.7 + 0.4 * u), 0, 0.3 * Math.min(1, u * 8) * (1 - u / 1.1), i & 1);
    }
    c.fillStyle = "#dfeaff";
    for (const [x, d, k, vx, p] of SHD_) {
      const u = e - d;
      if (u < 0 || u > 1.1) continue;
      const y = 250 + 26 * u + 230 * u * u * (0.6 + 0.4 * k);
      if (y > 470) continue;
      c.globalAlpha = 0.8 * (1 - sm((u - 0.7) / 0.4));
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.arc(V[1] + (x + vx * u + j * 4) * V[0], V[2] + (y + j * 5 * Math.sin(p * 3 + j)) * V[0], (1 + 1.6 * k) * V[0] * (1 - j * 0.24), 0, 7);
        c.fill();
      }
    }
    c.restore();
  };
  const sceneH = (c, t) => {
    const [x, y, z] = camH(t), V = [z, 640 - x * z, 360 - y * z], e = t - U.h, im = X_("hut"), il = X_("hutl"), paint = (g, q) => {
      const p = q || im;
      if (ok(p)) g.drawImage(p, V[1], V[2], 1240 * z, 700 * z);
    }, lit = sm((e - 0.25) / 0.8) * (1 - 0.8 * sm((e - 3.1) / 0.5));
    paint(c);
    shed(c, V, e - 0.4);
    look(0.1 + 0.05 * Math.sin(t * 2) + 0.5 * sm((e - 2.95) / 0.15), 1, curve(U.h, 0.9, U.h + 1.2, 0.45, U.h + 2.8, 0.5, U.h + 3.1, 1.1)(t), 0.8, 0.92);
    Z.step(t, spineH, TAU * t / 2.8);
    {
      const k = sm((e - 0.9) / 0.6) * (1 - sm((e - 2.9) / 0.25)), s1 = Math.sin(t * 1.7);
      paddle(t, 0.15 * (1 - k), 0.56 * (1 - k));
      Z.legs = Z.legs.map((v, i) => v + k * [0.1, -0.09, 0.08, 0.08][i] * s1);
      Z.lagK = mix(0.34, 1, k);
    }
    Z.halo = 0.55;
    Z.wind = e > 2.95 ? [0, 60 * KH * sm((e - 2.95) / 0.1)] : [-20 * KH, 0];
    Z.render(V);
    lightOn(c, (g) => paint(g, il), 1.25, 0);
    kidH(c, V, t, lit);
    Z.draw(c, V);
    snow(c, t, 0.9);
    bloom(c, 0.1);
  };
  const yeX = 1776, palm = [yeX - 12, 512], lightM = curve(U.m, 0.55, U.m + 1.6, 0);
  const down = (c, t, a) => {
    const im = X_("tw_beam");
    if (!ok(im) || a < 0.01) return;
    c.save();
    for (const [q, p, w] of [["screen", 0.7, 760], ["screen", 0.5, 420]]) {
      c.globalCompositeOperation = q;
      c.globalAlpha = a * p;
      c.drawImage(im, 1700 - w / 2, -560, w, 1240);
    }
    c.restore();
  };
  const dropL = (c, t) => {
    const e = t - U.m - 0.3, n = U.palm - U.m - 0.3, k = clamp(e / n, 0, 1), g = t - U.palm, tk = sm((g - 1.7) / 0.6), y = mix(150, palm[1], 1 - Math.pow(1 - k, 1.6)) - (g > 0 ? 3 * Math.sin(g * 2.2) * (1 - tk) : 0) + 16 * tk, x = palm[0] + 70 * (1 - sm(k)) * Math.sin(e * 2.1) + 10 * tk;
    if (e > 0 && tk < 1) {
      c.save();
      c.globalAlpha = 1 - tk;
      scale1(c, x, y, mix(30, 19, sm(k)), e);
      c.restore();
    }
    if (g > -0.1 && g < 1.5) {
      c.save();
      c.translate(palm[0], palm[1]);
      c.scale(0.24, 0.24);
      c.translate(-330, -240);
      glow(c, "xf", 17 + (g + 0.1) * 5, 0.9 * (1 - sm((g - 0.9) / 0.5)));
      c.restore();
    }
  };
  const shotM = (c, t) => K.cave(c, t, { row: t > U.m + 1.7 ? 3 : 4, walk: () => null, lit: (t2) => 0.3 + 0.22 * lightM(t2), at: (t2) => {
    const u = sm((t2 - U.m) / 2.5), v = sm((t2 - U.palm + 0.5) / 1.5);
    return [mix(mix(1660, 1700, u), 1716, v), mix(mix(420, 486, u), 500, v), mix(mix(1.12, 1.46, u), 1.4, v)];
  }, over: (c2, t2) => {
    down(c2, t2, lightM(t2));
    dropL(c2, t2);
  } });
  const LE = 1592, LY = 632, MU = 186 / (MO.sole - 30), PIN = 1.55, poolW = (P2, q) => {
    const e = q - P2.in, g = q - P2.out;
    if (g > 0.72) return moCub([LE, LY - 26], [LE - 170, LY - 20], [LE - 300, LY - 170], [LE - 330, -160], Math.min(1.25, Math.pow((g - 0.72) / 0.92, 2)));
    const v = 1 - Math.pow(1 - clamp(e / PIN, 0, 1), 1.75), p = moCub([770, 226], [1190, 480], [1400, 346], [LE, LY - 26], v), w = e - PIN, b = w > 0 ? Math.exp(-w * 5) * Math.sin(w * 10) : 0;
    return [p[0] + 13 * b, p[1] + 4 * b];
  };
  const moPool = (c, t, P2) => {
    const e = t - P2.in, go = t - P2.out;
    if (e < 0 || go > 2.1) return;
    const u = MU, w = e - PIN, PW = (q) => poolW(P2, q), P0 = PW(t), TN = "rgb(206,216,240)";
    const land = Math.pow(clamp((w - 0.34) / 0.24, 0, 1), 1.8) * (1 - sm((go - 0.3) / 0.3)), x = P0[0], y = P0[1] + 26 * land, q0 = PW(t - 0.04), up = go > 0.72 ? Math.atan2(q0[1] - P0[1], q0[0] - P0[0] + 1e-3) : 0;
    const stand = sm((w - 0.36) / 0.1) * (1 - sm((go - 0.34) / 0.1)), flip = Math.cos(Math.PI * sm((go - 0.52) / 0.17)), o = { flip: 1, sx: Math.abs(flip) < 0.52 ? 0.52 * Math.sign(flip || 1) : flip, rot: go > 0.72 ? Math.min(0.34, up * 0.4) : 0.17 * moLean(w) * (go > 0 ? 0 : 1) };
    for (let i = 0; i < 12; i++) {
      const q = i * 0.085, l = e - q;
      if (l < 0 || l > 1) continue;
      const p = PW(P2.in + q);
      if (p[1] > 446) break;
      K.ring(c, 3 + l * 11, p[0] - 10, p[1] + 34, 150 + 60 * l, 0.85 * (1 - sm((l - 0.3) / 0.7)));
    }
    K.foot(c, x, LY - 2, 1, Math.max(land * (1 - sm(go / 0.5)), 0.45 * sm((w + 0.35) / 0.3) * (1 - sm((go - 0.72) / 0.25))));
    const tipS = (q) => {
      const p = PW(q);
      return [p[0] + 124 * u, p[1] + 3];
    };
    {
      const a = w < 0 ? 1 : 1 - sm((w - 0.04) / 0.4);
      if (a > 0.01) moRibbon(c, t, moPast((q) => tipS(Math.max(P2.in - 0.1, q)), Math.min(t, P2.in + PIN - 0.06), 0.5, 16), 66 + 40 * sm(w / 0.4), 1.4 * a);
    }
    if (go > 0.76) {
      const a = sm((go - 0.76) / 0.1) * (1 - sm((go - 1.62) / 0.42));
      moRibbon(c, t, moPast((q) => {
        const p = PW(q);
        return [p[0] - 124 * u * Math.cos(o.rot), p[1] - 124 * u * Math.sin(o.rot) + 3];
      }, t, Math.min(0.42, go - 0.74), 16), 70, 1.6 * a);
    }
    const inK = (w - 0.38) / 0.36, outK = 1 - go / 0.3, bk = go > -0.1 ? outK : inK, sw = go > 0.1 ? sm((go - 0.27) / 0.09) : 1 - sm((w - 0.38) / 0.1), hot = go > 0.1 ? sm((go - 0.22) / 0.06) * (1 - 0.55 * sm((go - 0.36) / 0.3)) : Math.max((0.45 + 0.12 * sm((w - 0.1) / 0.2)) * (1 - sm((w - 0.42) / 0.14)), sm((w - 0.22) / 0.12) * (1 - sm((w - 0.42) / 0.14)));
    const m = stand < 1 ? moCell(0, moI(t), t, TN, w < 0 || go > 0.7 ? 1.5 : 0.3, go > 0 ? 1 + 0.1 * sm((go - 0.7) / 0.3) : moSwing(w)) : null;
    if (m) moGlow(c, m, x, y, u, "150,182,255", 0.3, o);
    moSword(c, x, P0[1], u, { ...o, sword: sw, hot });
    if (m) moMan(c, m, x, y, u, o);
    if (stand > 0) {
      const g = moCell(2, moG(t), t, TN, 0);
      moGlow(c, g, x, y, u, "150,182,255", 0.24 * stand, o);
      moMan(c, g, x, y, u, o, stand);
    }
    for (const [q, a] of [[w - 0.52, 0.34], [go - 0.4, 0.4]]) if (q > 0 && q < 0.9) {
      c.save();
      c.globalCompositeOperation = "screen";
      for (const [i, d] of [[0, -1], [1, 1], [2, -0.3]]) tuan(c, i, x + d * (22 + 58 * (1 - Math.exp(-q / 0.3))), LY - 6, 70 + 70 * q, 0, a * sm(q / 0.08) * (1 - sm((q - 0.25) / 0.6)), i & 1);
      c.restore();
    }
    const bx = x + (MOX - MO.brow[0]) * u, by = y - (MO.sole - MO.brow[1]) * u;
    if (bk > 0 && bk < 1) {
      const L = [], P_ = (v) => moBez([x + 10, LY - 20], [x + 78, LY - 96], [bx, by], sm(v));
      for (let i = 0; i <= 10; i++) L.push(P_(clamp(bk - (go > -0.1 ? -1 : 1) * 0.04 * i, 0, 1)));
      moRibbon(c, t, L, 26, 1.8);
      moLight(c, 2, L[0][0], L[0][1], 84, 1.1);
    }
    moBrow(c, t, x, y, u, o, Math.max(1.1 * Math.exp(-Math.abs(w - 0.74) / 0.15), go > -0.2 ? 1.1 * Math.exp(-Math.abs(go - 0.02) / 0.11) : 0), 0.92);
  };
  S0.pool = { IN: PIN, LAND: PIN + 0.95, OUT: 1.75, cam: [1716, 500, 1.4], draw: (c, t, P2) => K.cave(c, t, { row: P2.row, walk: P2.walk || (() => null), lit: (t2) => 0.3 + 0.22 * lightM(t2), at: P2.cam, over: (c2, t2) => {
    down(c2, t2, lightM(t2));
    dropL(c2, t2);
    moPool(c2, t2, P2);
  } }) };
  let XF = null;
  const SC = [["p", U.h, sceneP, spineP, camP], ["h", U.c, sceneH, spineH, camH], ["c", U.d, sceneC, spineC, camC], ["w", U.m, sceneW, spineW, camW], ["m", 1e9, shotM]], at = (t) => SC.find((s) => t < s[1]);
  K.add({ on: (t) => t >= T.x1[0] && t < T.x1[2] || t >= T.x3[0] && t < T.x3[2], frame: (c, t) => {
    K.now(t);
    const base = c.getTransform();
    c.save();
    c.globalAlpha = 1;
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    sceneS(c, t, t < T.x1[2] ? T.x1 : T.x3, t > T.x1[2]);
    c.setTransform(base);
    caption(c, t, K.SAY);
    c.restore();
  }, spineAt: () => null });
  const USE = [[["xf"], (t) => t > U.hit - 0.3 && t < U.hit + 2.2 ? Math.max(13, 13 + (t - U.hit) * 5) : 0], [["st"], (t) => t > U.hit - 0.4 && t < U.hit + 0.5 ? clamp(4 + (t - U.hit) * 40, 3, 12) : 0], ...[T.x1, T.x3].flatMap((X) => [[["st"], (t) => t > X[1] - 0.5 && t < X[1] + 0.7 ? clamp(7.6 + (t - X[1]) * 30, 2, 13) : 0], [["bg"], (t) => t > X[1] - 0.4 && t < X[1] + 0.8 ? Math.max(10, 10 + (t - X[1]) * 22) : 0]]), [["xf"], (t) => t > U.go + 0.9 && t < U.go + 3.2 ? Math.max(16.5, 16.5 + (t - U.go - 1.4) * 5) : 0], [["xf"], (t) => t > U.palm - 0.4 && t < U.palm + 1.4 ? Math.max(17, 17 + (t - U.palm + 0.1) * 5) : 0]];
  K.add({
    on: (t) => t >= T.cut,
    veil: (c, t) => {
      const e = t - T.cut + 0.28;
      if (e > 0) rockDn(c, e / 0.56);
    },
    frame: (c, t) => {
      K.now(t);
      const base = c.getTransform();
      c.save();
      c.globalAlpha = 1;
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      const s = at(t);
      if (s[0] === "m") {
        s[2](c, t);
        const e = t - U.m;
        if (e < 0.34) {
          c.setTransform(base);
          rockUp(c, 0.5 + e / 0.6);
        }
      } else {
        c.fillStyle = "#050a16";
        c.fillRect(0, 0, 1280, 720);
        s[2](c, t);
        const x = (t - U.h + 0.3) / 0.3;
        if (x > 0 && x < 1) {
          c.setTransform(base);
          if (!XF) XF = cvs(c.canvas.width, c.canvas.height);
          const g = XF.getContext("2d");
          g.setTransform(base);
          g.globalAlpha = 1;
          g.globalCompositeOperation = "source-over";
          sceneH(g, t);
          c.save();
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalAlpha = sm(x);
          c.drawImage(XF, 0, 0);
          c.restore();
        }
      }
      c.setTransform(base);
      {
        const e = t - T.cut + 0.28;
        if (e < 0.56) rockDn(c, e / 0.56);
        const h = t - U.d + 0.24;
        if (h > 0 && h < 0.48) rockDn(c, h / 0.48, 0);
        const q = t - U.m + 0.3;
        if (q > 0 && t < U.m) rockUp(c, q / 0.6);
      }
      caption(c, t, SAYS);
      const f = sm((t - U.end + 0.7) / 0.7);
      if (f > 0) {
        c.globalAlpha = f;
        c.fillStyle = "#000";
        c.fillRect(0, 0, 1280, 720);
      }
      c.restore();
    },
    need: (t) => {
      for (const [ids, f] of USE) for (let d = 0; d < 0.3; d += 0.04) {
        const v = f(t + d);
        if (!v) continue;
        const i = Math.floor(v);
        for (const id of ids) for (const j of [i, i + 1, i + 2]) if (j >= 1 && j <= FX.F[id][1]) want(id, j);
      }
    },
    load: () => {
      img(HB);
      [MO.img, MO.fx, "fu", "cy", "cz", "cj", "cd", "hut", "hutl", "tuan", "nb_wall", "nb_wall_h", "nb_light", "nb_near_a", "nb_near_b", "nb_near_ah", "nb_near_bh", "nb_near_l", "nb_ling", "tw_sky", "tw_dawn", "tw_ray", "tw_isle", "tw_seal", "tw_beam", "guang", "lin1"].forEach(X_);
      MIST.forEach((f) => img(f));
      if (window.TW3 && !S0.tw3) TW3.ready.then(() => {
        S0.tw3 = 1;
      }, () => {
      });
    },
    spineAt: (t) => {
      const s = at(t);
      if (!s[3]) return null;
      const Q = pose0();
      s[3](t, Q);
      const v = s[4] ? s[4](t) : [640, 360, 1];
      return { id: s[0], Q: Q.map((q) => q.slice()), view: [v[2], 640 - v[0] * v[2], 360 - v[1] * v[2]] };
    }
  });
})();
