(function() {
  "use strict";
  if (window.R1320S) return;
  const { N, P, ARC, SL, SN, NOR, curve, sm, clamp, mix, road, along, follow, wave, fan, idle, BK } = ZL, TAU = Math.PI * 2;
  const BEAT = { m119: { bite: 3.5, still: 8.4, lampIn: 8.9, lampMid: 10.5, lampOut: 11, look: 11.6, rum: 12.5, rolls: [12.5, 13.1], x1: [13.28, 14.26, 14.52], x3: [1e6, 1e6, 1e6], s1: 14.64, k1: 19.42, k2: 21.9, s2: 22.49, s3: 26.8, born: 30.74, roar: 32.85, roarE: 33.88, up: 34.44, k3: 34.65, b: [35.02, 35.42, 35.82, 36.21], go: 36.21, cut: 37.44 } };
  const T = Object.assign({}, BEAT[window.R1320MUS] || BEAT.m119);
  T.mus = T.s1 - 2.17;
  T.gulp = T.bite + 0.9;
  T.pul0 = T.gulp + 0.2;
  T.pul1 = T.still - 0.1;
  T.roll = T.s1 - 0.04;
  T.rise = T.rise0 = T.s1 + 0.95;
  T.rise1 = T.rise + 2.2;
  T.flick = T.lampMid - 0.15;
  T.d1 = T.k1 + 0.6;
  T.d2 = T.s2 + 0.5;
  T.v71 = T.s1 + 1.05;
  T.v72 = T.v71 + 1.3;
  T.v73 = T.born + 0.3;
  T.swap = T.born;
  T.end = T.cut;
  const IM = {}, img = (f, v = "?v=3") => IM[f] || (IM[f] = (() => {
    const im = new Image();
    im.src = f + v;
    return im;
  })()), ok = (im) => im && im.complete && im.naturalWidth, X_ = (f) => img("r1320lt/" + f + ".webp");
  const pt = (s) => s.split(" ").map((p) => p.split(",").map(Number)), D = (S1) => S1.map((q, i) => [q[0] - P[i][0], q[1] - P[i][1]]);
  const SHAPE = {
    // 低头往岸上看：头从高处探下来（see 看灯，see2 在它上面再往右带）
    see: D(pt("1262,640 1218,552 1164,464 1098,388 1012,330 916,300 822,304 746,340 706,400 706,464 738,520 768,566 752,612 692,636 602,630 510,602 420,580 330,596 260,644 226,714 250,786 318,840 408,872 498,876 578,852 663,832 748,841 813,883 831,943 799,1003 724,1043 629,1058 529,1053 429,1023 330,1003 235,1028 175,1093 175,1163 250,1208 360,1208 470,1218")),
    see2: (() => {
      const R = Array.from({ length: N }, () => [0, 0]);
      for (let i = 0; i < 12; i++) {
        const w = sm(1 - i / 11);
        R[i] = [118 * w, -52 * w];
      }
      return R;
    })(),
    back: D(pt("1030,345 966,283 890,220 795,188 698,186 612,212 552,266 534,338 560,404 620,450 686,490 732,540 718,594 660,627 576,624 492,599 406,582 324,602 263,653 233,719 257,785 322,836 410,866 496,869 573,845 652,824 731,833 793,875 809,935 777,991 706,1031 615,1048 519,1043 424,1015 328,999 238,1027 180,1091 179,1160 250,1205 356,1207 466,1215")),
    lunge: D(pt("1352,462 1286,404 1204,344 1106,300 1002,274 896,262 794,272 706,308 652,366 652,436 698,494 742,546 738,604 680,641 594,642 503,613 414,590 323,603 250,650 212,718 233,790 302,846 394,881 487,887 572,862 660,841 750,849 822,891 844,955 813,1018 739,1061 641,1078 539,1072 436,1042 331,1019 231,1043 168,1107 167,1179 244,1225 357,1225 470,1233")),
    rear: D(pt("1006,122 928,112 838,116 742,132 656,164 592,214 558,284 556,358 592,424 656,470 722,510 764,558 744,610 682,638 594,630 506,602 418,580 330,598 264,648 230,716 252,786 320,840 410,872 500,876 580,852 664,832 748,841 812,883 829,942 797,1001 722,1041 628,1056 528,1051 429,1021 330,1001 235,1026 175,1091 175,1161 250,1206 360,1206 470,1216")),
    nod: D(pt("1246,486 1196,414 1122,346 1030,292 930,256 828,244 730,262 658,312 628,376 654,440 712,490 754,540 742,598 682,632 594,630 504,602 415,581 325,597 256,645 221,714 244,785 313,841 403,875 494,880 576,856 662,835 748,844 816,886 834,946 803,1006 729,1046 633,1062 533,1056 432,1026 330,1005 234,1030 173,1095 173,1166 249,1211 360,1211 471,1221")),
    // 往上拔：下半截盘在水里，上半截拧成一根往上顶，头朝着洞顶
    up: (() => {
      const R = road([[905, -372], [868, -300], [818, -208], [768, -108], [724, 4], [694, 124], [688, 246], [712, 356], [756, 452], [790, 544], [776, 640], [706, 704], [608, 724], [504, 718], [400, 714], [304, 738], [244, 806], [248, 884], [316, 936], [412, 958], [510, 960], [608, 952], [704, 960], [770, 1008], [782, 1078], [732, 1140], [642, 1168], [542, 1166], [438, 1152], [336, 1152], [236, 1176], [140, 1196], [44, 1186], [-40, 1140]]), o = [0, 0, 1];
      return D(ARC.map((a) => {
        along(R, a, o);
        return [o[0], o[1]];
      }));
    })(),
    // 盘低：身子沉进水里，只剩头颈弓在水面上，头往右上指
    coil: D(pt("1196,470 1118,452 1022,424 922,416 822,432 736,480 682,556 676,642 716,722 772,792 822,862 846,946 836,1032 786,1104 706,1150 612,1166 516,1156 424,1140 336,1150 268,1196 236,1262 262,1330 332,1378 422,1404 512,1408 598,1392 684,1372 768,1384 832,1426 850,1486 820,1546 748,1588 654,1604 554,1600 454,1570 354,1550 258,1574 198,1636 198,1704 272,1746 382,1746")),
    hurt: D(pt("1046,250 988,190 906,150 808,146 716,170 640,218 588,284 568,356 588,420 634,462 688,500 722,548 704,600 646,630 562,626 476,598 390,578 306,598 244,650 212,720 236,790 306,844 396,876 486,880 566,856 650,835 734,844 798,886 814,946 782,1004 708,1044 614,1059 515,1053 417,1023 318,1003 224,1028 166,1093 166,1162 242,1207 352,1207 462,1217"))
  };
  const FX = window.R1320FX, FR = {};
  let BIN = null, NOW = 0;
  const loadBin = () => fetch("r1320lt/fx.bin").then((r) => r.arrayBuffer()).then((b) => {
    BIN = b;
  });
  const key = (id, i) => FX.F[id][0] + clamp(i, 1, FX.F[id][1]) - 1, want = (id, i) => {
    const k = key(id, i), q = FX.T[k];
    if (!q || FR[k] || !BIN) return;
    FR[k] = { t: NOW };
    createImageBitmap(new Blob([new Uint8Array(BIN, q[0], q[1])], { type: "image/webp" })).then((b) => {
      if (FR[k]) FR[k].b = b;
      else b.close();
    }, () => {
      if (FR[k]) FR[k].bad = 1;
    });
  };
  const cell = (c, id, i, a) => {
    if (i < 1 || i > FX.F[id][1] || a <= 3e-3) return;
    const k = key(id, i), q = FX.T[k], f = FR[k];
    if (!q) return;
    if (f) f.t = NOW;
    if (!f || !f.b) {
      want(id, i);
      return;
    }
    const a0 = c.globalAlpha;
    c.globalAlpha = a0 * Math.min(1, a);
    c.drawImage(f.b, q[2], q[3], q[4], q[5]);
    c.globalAlpha = a0;
  };
  const film = (c, id, f, a = 1) => {
    const n = FX.F[id][1];
    if (f < 1 || f >= n + 1 || a <= 0) return;
    const i = Math.floor(f), u = f - i;
    cell(c, id, i, a * (u < 0.02 ? 1 : 1 - u * u));
    if (u >= 0.02 && i < n) cell(c, id, i + 1, a * (1 - (1 - u) * (1 - u)));
  };
  const glow = (c, id, f, a = 1, op = "screen") => {
    const m = c.globalCompositeOperation;
    c.globalCompositeOperation = op;
    film(c, id, f, a);
    c.globalCompositeOperation = m;
  };
  const pin = (c, id, f, ax, ay, x, y, kx, ky, rot, a = 1, op = "screen") => {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(kx, ky);
    c.translate(-ax, -ay);
    c.globalCompositeOperation = op;
    cell(c, id, Math.floor(f), a);
    c.restore();
  };
  const S0 = 1.15, X0 = 970, Y0 = -259, M = BK * S0, OX = X0, OY = Y0 + 118.7 * S0;
  const AX = 560, AY = 1010, toMap = (Q, dx, dy, k = 1) => {
    for (const q of Q) {
      q[0] = (q[0] - AX) * M * k + OX + AX * M + dx;
      q[1] = (q[1] - AY) * M * k + OY + AY * M + dy;
      q[2] = (q[2] || 1) * M * k;
    }
    return Q;
  };
  const J = ZL.make("jiao"), Z = ZL.make("long");
  const tw0 = curve(-9e3, -9e3, 0, 0, T.still - 0.5, T.still - 0.5, T.still + 0.7, T.still + 0.02, T.look, T.still + 0.1, T.roll - 0.2, T.still + 0.25, T.roll + 0.8, T.still + 0.95, T.roll + 5, T.still + 7.2, T.cut, T.still + 26.7, T.cut + 900, T.still + 926.7);
  let TWO = 0;
  const tw = (t) => tw0(t) + TWO;
  const pop = (t, q, k) => {
    const e = t - q;
    return e < 0 || e > 0.32 ? 0 : k * curve(0, 1, 0.045, 0.94, 0.09, 0.62, 0.14, 0.3, 0.2, 0.12, 0.32, 0)(e);
  };
  const BC = curve(0, 1, 0.05, 0.92, 0.11, 0.55, 0.17, 0.8, 0.25, 0.46, 0.33, 0.62, 0.45, 0.4, 0.62, 0.16, 1, 0), boom = (t, q, k) => {
    const e = t - q;
    return e < 0 || e > 1 ? 0 : k * BC(e);
  };
  const FL = (t) => boom(t, T.s1, 0.2) + boom(t, T.s2, 0.17) + boom(t, T.s3, 0.22) + pop(t, T.born, 0.16) + T.b.reduce((a, q) => a + pop(t, q, 0.045), 0) + pop(t, T.go + 0.05, 0.07);
  const SHK = (t) => {
    let y = 0;
    for (const [q, k] of [[T.s1, 9], [T.s2, 8], [T.s3, 9], [T.go + 0.04, 9]]) {
      const e = t - q;
      if (e >= 0 && e < 0.15) y += k * Math.exp(-e / 0.05) * Math.cos(TAU * 11 * e);
    }
    return y;
  };
  const bornF = (t) => {
    const e = t - T.born;
    return e < 0.2 ? 0 : 1 + curve(0.2, 16.4, 1.1, 19, 2.4, 23.9)(e);
  };
  const mixPose = (t, Q, L) => {
    for (const [n, f, ld] of L) {
      const S2 = SHAPE[n];
      for (let i = 0; i < N; i++) {
        const w = f(t + (ld || 0) * (1 - SN[i]));
        if (w) {
          Q[i][0] += S2[i][0] * w;
          Q[i][1] += S2[i][1] * w;
        }
      }
    }
    return Q;
  };
  const LIE = road([[1692, 641], [1645, 631], [1597, 622], [1549, 613], [1503, 599], [1464, 572], [1438, 534], [1414, 490], [1384, 450], [1342, 425], [1297, 424], [1258, 448], [1226, 480], [1188, 487], [1153, 456], [1123, 411], [1086, 374], [1038, 355], [988, 364], [950, 398], [924, 442], [888, 474], [842, 477], [808, 450], [782, 414], [748, 394], [712, 400], [690, 430], [680, 474], [674, 530], [670, 610]]), LN = ARC.map((a) => {
    const o = along(LIE, a * M);
    return [o[0], o[1]];
  });
  const reach = curve(0, 0, T.bite - 1.6, 0, T.bite - 0.62, -0.75, T.bite - 0.3, -0.85, T.bite - 0.12, 1.12, T.bite + 0.1, 1, T.bite + 0.5, 0.55, T.gulp + 0.3, -0.35, T.gulp + 1.4, -0.1, T.still, 0, T.look, 0, T.look + 1.1, -0.25, T.roll, -0.2, T.roll + 0.16, -1.1, T.roll + 0.5, -0.85, T.rise0, -0.8), tilt = curve(0, 0, T.bite - 1.6, 0, T.bite - 0.6, -0.26, T.bite - 0.3, -0.28, T.bite - 0.12, 0.03, T.bite + 0.12, 0.02, T.gulp - 0.15, -0.42, T.gulp + 0.55, -0.5, T.gulp + 2.2, -0.18, T.still - 0.3, 0, T.look, 0, T.look + 1.5, -0.24, T.roll - 0.05, -0.26, T.roll + 0.16, -0.92, T.roll + 0.5, -0.8, T.rise0 - 0.4, -0.82, T.rise0 + 0.35, -0.45, T.rise0 + 0.8, -0.8);
  const breath = (t) => Math.sin(TAU * tw(t) / 4.2);
  const TUP = curve(0, 0, 2.6, 0, 3.45, 1, 3.95, 0.84, 4.45, 1.04, 4.78, 0.1, 5, 0, 6.2, 0), TPH = -2.12, tailU = (t) => TUP(((tw(t) + TPH) % 6.2 + 6.2) % 6.2), SLAP = [4.78 - 6.2 - TPH, 4.78 - TPH];
  const LAY = { tilt: () => 0, reach: () => 0, puff: () => 1 }, lieSpine = (t, Q) => {
    const b = breath(t) * LAY.puff(t), rc = reach(t) + LAY.reach(t), an = tilt(t) + LAY.tilt(t);
    for (let i = 0; i < N; i++) {
      Q[i][0] = LN[i][0];
      Q[i][1] = LN[i][1] - 4.5 * b * Math.exp(-(((i - 9) / 5) ** 2)) - 3 * b * Math.exp(-(((i - 17) / 3) ** 2));
      Q[i][2] = M;
      Q[i][3] = 1;
    }
    for (let i = 6; i >= 0; i--) {
      const A = an * sm((6.8 - i) / 4.5), c = Math.cos(A), s = Math.sin(A), dx = LN[i][0] - LN[i + 1][0], dy = LN[i][1] - LN[i + 1][1];
      Q[i][0] = Q[i + 1][0] + c * dx - s * dy;
      Q[i][1] = Q[i + 1][1] + s * dx + c * dy;
    }
    for (let i = 0; i < 9; i++) {
      const w = sm(1 - i / 9) * rc;
      Q[i][0] += 24 * w;
      Q[i][1] += -4 * w;
    }
    {
      const u = tailU(t), ph = TAU * tw(t) / 3.2;
      let a = 0;
      for (let i = 31; i < N; i++) {
        a += (u * 0.4 * (1 - 0.35 * sm((i - 37) / 3)) + (1 - 0.6 * u) * 0.07 * Math.sin(ph * 0.9 - (i - 31) * 0.3)) * sm((i - 30) / 4);
        const c = Math.cos(a), s = Math.sin(a), dx = LN[i][0] - LN[i - 1][0], dy = LN[i][1] - LN[i - 1][1];
        Q[i][0] = Q[i - 1][0] + c * dx - s * dy;
        Q[i][1] = Q[i - 1][1] + s * dx + c * dy;
      }
    }
    return Q;
  };
  const uP = [
    ["back", curve(T.rise0 + 0.9, 0, T.rise0 + 1.5, 0.55, T.rise1 + 0.3, 0.25, T.k1 - 0.75, 0.3, T.k1 - 0.33, 1.25, T.k1 - 0.16, 0.1, T.d1 + 0.3, 0.2, T.d1 + 1, 0.15, T.k2 - 0.72, 0.2, T.k2 - 0.34, 1.35, T.k2 - 0.16, 0.1, T.s2 + 0.5, 0.1, T.d2 + 0.9, 0.25, T.d2 + 1.6, 0.45, T.s3 - 0.8, 0.2, T.s3, 0.1, T.s3 + 1.2, 0.35, T.s3 + 2.2, 0.05, T.born - 0.55, 0.75, T.born - 0.14, 1.35, T.born + 0.1, 0, T.roar - 0.55, 0.15, T.roar - 0.08, 1.15, T.roar + 0.1, 0, T.up - 0.1, 0.2, T.up + 0.1, 0), 0.06],
    ["up", curve(T.k1 - 0.3, 0, T.k1, 1.04, T.k1 + 0.1, 0.97, T.d1 - 0.05, 1.05, T.d1 + 0.24, 0.1, T.d1 + 0.5, 0, T.up, 0, T.k3, 0.96, T.k3 + 0.1, 0.9, T.b[0] - 0.02, 0.97, T.b[0] + 0.12, 1.06, T.b[1] - 0.02, 1.04, T.b[1] + 0.12, 1.13, T.b[2] - 0.02, 1.11, T.b[2] + 0.12, 1.2, T.go - 0.02, 1.18, T.go + 0.2, 1.25), 0.05],
    ["rear", curve(T.rise0 + 0.55, 0, T.rise0 + 0.95, 0.75, T.rise0 + 1.5, 0.3, T.rise1 + 0.5, 0.1, T.k1 - 0.3, 0, T.d1 + 0.6, 0.1, T.k2 - 0.28, 0, T.k2 + 0.02, 1.25, T.k2 + 0.18, 1.05, T.s2 - 0.02, 1.18, T.s2 + 0.1, 0.2, T.s2 + 0.45, 0.7, T.d2, 0.8, T.d2 + 0.3, 0.1, T.s3 - 1.2, 0.55, T.s3 - 0.1, 0.75, T.s3 + 0.12, -0.1, T.s3 + 0.9, 0.35, T.s3 + 2, 0.75, T.s3 + 2.9, 0.95, T.born - 0.3, 0.5, T.born - 0.1, 0, T.born + 0.13, 1.38, T.born + 0.6, 0.95, T.born + 1.1, 0.3, T.roar - 0.5, 0.25, T.roar - 0.08, 0, T.roar + 0.13, 1.34, T.roar + 0.5, 1.04, T.roarE, 0.95, T.roarE + 0.3, 0.05), 0.09],
    ["hurt", curve(T.d1 + 0.02, 0, T.d1 + 0.34, 0.85, T.d1 + 0.9, 0.15, T.d1 + 1.2, 0, T.s2 - 0.02, 0, T.s2 + 0.09, 1.25, T.s2 + 0.4, 0.55, T.d2, 0.5, T.d2 + 0.34, 0.9, T.d2 + 1, 0.2, T.d2 + 1.6, 0, T.s3 - 0.02, 0, T.s3 + 0.1, 1.2, T.s3 + 0.55, 0.55, T.s3 + 1, 0.1, T.s3 + 1.5, 0), 0.05],
    ["nod", curve(T.s3 + 0.02, 0, T.s3 + 0.22, 0.7, T.s3 + 0.8, 0.5, T.s3 + 1.3, 0, T.born + 0.8, 0, T.born + 1.3, 0.55, T.roar - 0.6, 0.6, T.roar - 0.1, 0.2, T.roar + 0.06, 0), 0.05],
    ["see", curve(T.born + 0.7, 0, T.born + 1.25, 0.62, T.roar - 0.62, 0.66, T.roar - 0.15, 0), 0.1],
    ["coil", curve(T.roarE + 0.02, 0, T.up - 0.06, 1, T.up + 0.05, 1.02, T.up + 0.16, 0), 0.05]
  ];
  const tall = curve(T.k2 - 0.2, 0, T.k2 + 0.03, 0.9, T.s2 - 0.02, 1.05, T.s2 + 0.1, 0.15, T.d2, 0.4, T.d2 + 0.3, 0, T.s3 - 0.9, 0, T.s3 - 0.1, 0.45, T.s3 + 0.12, 0, T.s3 + 1.6, 0.1, T.born - 0.15, 0.3, T.born + 0.13, 1.1, T.born + 0.6, 0.7, T.born + 1.2, 0.1, T.roar - 0.1, 0, T.roar + 0.13, 1.15, T.roar + 0.5, 0.92, T.roarE, 0.7, T.roarE + 0.3, 0);
  const lift = curve(T.rise1, 0, T.k1 - 0.8, 0, T.k1 - 0.33, 26, T.k1, -34, T.k1 + 0.1, -24, T.d1 - 0.05, -42, T.d1 + 0.3, 34, T.d1 + 0.62, -6, T.d1 + 0.9, 2, T.k2 - 0.72, 0, T.k2 - 0.34, 30, T.k2, -212, T.k2 + 0.1, -196, T.s2 - 0.02, -226, T.s2 + 0.08, -196, T.d2, -214, T.d2 + 0.32, 36, T.d2 + 0.66, -8, T.d2 + 1, 0, T.d2 + 1.5, 4, T.s3 - 0.9, -150, T.s3 - 0.1, -182, T.s3 + 0.1, -142, T.s3 + 0.7, -178, T.s3 + 2.2, -196, T.born - 0.16, -178, T.born + 0.14, -238, T.born + 0.8, -206, T.roar - 0.1, -190, T.roar + 0.14, -226, T.roarE, -214, T.up - 0.08, 40, T.up + 0.02, 46, T.k3, -22, T.k3 + 0.1, -14, T.b[0], -22, T.b[0] + 0.13, -46, T.b[1], -44, T.b[1] + 0.13, -72, T.b[2], -70, T.b[2] + 0.13, -100, T.go, -96, T.go + 0.3, -110), grow = curve(T.s2, 1, T.s3, 1.02, T.born - 0.2, 1.05, T.born + 0.15, 1.13, T.born + 0.7, 1.07, T.roar - 0.08, 1.05, T.roar + 0.14, 1.15, T.roarE, 1.13, T.up - 0.1, 1.06, T.go, 1.1, T.go + 1, 1.1);
  const strain = curve(T.k1 - 0.02, 0, T.k1 + 0.15, 1, T.d1 - 0.05, 1.15, T.d1 + 0.2, 0, T.k2, 0, T.k2 + 0.15, 1, T.d2, 1, T.d2 + 0.2, 0, T.s3 - 1, 0, T.s3 - 0.5, 0.8, T.born - 0.6, 1.2, T.born, 0.3, T.roar, 0.2, T.up, 0, T.k3 + 0.1, 1, T.go, 1.2, T.go + 0.2, 0);
  const LAG = (t) => {
    let k = 1;
    for (const [a, b, v] of [[T.roll, T.roll + 0.5, 0.4], [T.k1 - 0.34, T.k1 + 0.22, 0.3], [T.d1 - 0.02, T.d1 + 0.42, 0.34], [T.k2 - 0.36, T.k2 + 0.22, 0.3], [T.s2 - 0.02, T.s2 + 0.3, 0.4], [T.d2 - 0.02, T.d2 + 0.42, 0.34], [T.s3 - 0.02, T.s3 + 0.3, 0.4], [T.born - 0.18, T.born + 0.5, 0.34], [T.roar - 0.16, T.roar + 0.26, 0.34], [T.roarE + 0.05, T.k3 + 0.2, 0.3], [T.b[0], T.go, 0.5]]) k = Math.min(k, 1 - (1 - v) * sm((t - a + 0.1) / 0.1) * (1 - sm((t - b) / 0.28)));
    return k;
  };
  const amp_ = curve(T.rise0, 0.4, T.rise1 + 0.5, 0.95, T.k1 - 0.5, 0.7, T.k1, 0.25, T.d1 + 0.6, 0.8, T.k2, 0.35, T.d2 + 1.2, 0.7, T.s3, 0.5, T.s3 + 1, 0.9, T.born, 0.4, T.born + 1, 1.1, T.roar - 0.1, 0.5, T.roar + 0.5, 0.85, T.roarE, 0.9, T.up, 0.2, T.go, 0.15);
  const upSpine = (t, Q) => {
    idle(tw(t), amp_(t), Q);
    {
      const ph = TAU * tw(t) / 3.2;
      for (let i = 26; i < N; i++) {
        const q = SN[i], w = sm((q - 0.69) / 0.2) * (14 + 30 * sm((q - 0.78) / 0.22)) * Math.sin(ph * 1.8 - TAU * SL * q / 820);
        Q[i][0] += NOR[i][0] * w;
        Q[i][1] += NOR[i][1] * w;
      }
    }
    mixPose(t, Q, uP);
    {
      const th = tall(t);
      if (th > 0) for (let i = 0; i < N; i++) {
        const w = sm(1 - SN[i] / 0.44) * th;
        Q[i][1] -= 88 * w;
        Q[i][0] += 30 * w * Math.sin(tw(t) * 1.7);
      }
    }
    {
      const sr = strain(t);
      if (sr > 0) for (let i = 0; i < N; i++) {
        const s = SN[i], w = sr * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, s * 1.15)));
        Q[i][0] += w * (24 * Math.sin(t * 6.1 - s * 5.2) + 10 * Math.sin(t * 3.7 + s * 4));
        Q[i][1] += w * 13 * Math.sin(t * 5.3 - s * 6.5 + 1);
      }
    }
    ZL.relen(Q, 20, 1, sm((t - T.k1 + 0.5) / 0.2));
    return toMap(Q, 0, lift(t), grow(t));
  };
  const kUp = (t, i) => {
    const p = (t - T.rise0) / (T.rise1 - T.rise0);
    return i >= 14 ? sm(p * 2.3) : sm((p - 0.24 * (1 - i / 14)) * 2.5);
  };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), seg = (A, i, j) => Math.atan2(A[j][1] - A[i][1], A[j][0] - A[i][0]), pose0 = () => Array.from({ length: N }, () => [0, 0, 1, 1, 0]);
  const mkTurn = (fa, ta, fb, tb, R) => {
    let D2 = null;
    return (L, U, Q, k) => {
      const one = (i, j) => wrap(seg(U, i, j) - seg(L, i, j));
      if (!D2) {
        const A = pose0(), B = pose0(), d = D2 = [];
        fa(ta, A);
        fb(tb, B);
        const f = (i, j) => wrap(seg(B, i, j) - seg(A, i, j));
        let p = 0;
        for (let i = R; i > 0; i--) d[i - 1] = p = p + wrap(f(i, i - 1) - p);
        p = 0;
        for (let i = R; i < N - 1; i++) d[i + 1] = p = p + wrap(f(i, i + 1) - p);
      }
      const kr = k(R);
      Q[R][0] = mix(L[R][0], U[R][0], kr);
      Q[R][1] = mix(L[R][1], U[R][1], kr);
      Q[R][2] = mix(L[R][2], U[R][2], kr);
      Q[R][3] = 1;
      const go = (i, j) => {
        const kk = k(j), a = seg(L, i, j) + kk * (D2[j] + wrap(one(i, j) - D2[j])), l = mix(Math.hypot(L[j][0] - L[i][0], L[j][1] - L[i][1]), Math.hypot(U[j][0] - U[i][0], U[j][1] - U[i][1]), kk);
        Q[j][0] = Q[i][0] + Math.cos(a) * l;
        Q[j][1] = Q[i][1] + Math.sin(a) * l;
        Q[j][2] = mix(L[j][2], U[j][2], kk);
        Q[j][3] = 1;
      };
      for (let i = R; i > 0; i--) go(i, i - 1);
      for (let i = R; i < N - 1; i++) go(i, i + 1);
      return Q;
    };
  };
  const turn = mkTurn((t, Q) => lieSpine(t, Q), T.rise0, (t, Q) => upSpine(t, Q), T.rise1, 14);
  const TU = [0, 1].map(() => Array.from({ length: N }, () => [0, 0, 1, 1])), jSpine = (t, Q) => {
    if (t <= T.rise0) return lieSpine(t, Q);
    if (t >= T.rise1 + 0.3) return upSpine(t, Q);
    lieSpine(t, TU[0]);
    upSpine(t, TU[1]);
    return turn(TU[0], TU[1], Q, (i) => kUp(t, i));
  };
  const KG = 1.1, PG = M * KG, EN = [1340, 392];
  let W1 = null, C0 = null;
  const setup = () => {
    const Q = Array.from({ length: N }, () => [0, 0, 1, 1]);
    upSpine(T.go, Q);
    C0 = Q.map((q) => [q[0], q[1]]);
    const h = C0[0];
    W1 = [];
    let x = h[0], y = h[1], a = Math.atan2(C0[0][1] - C0[2][1], C0[0][0] - C0[2][0]);
    for (let d = 0; d < 6200; d += 26) {
      W1.push([x, y]);
      const step = 26 / 420;
      a += clamp(-Math.PI / 2 - a, -step, step);
      x += Math.cos(a) * 26;
      y += Math.sin(a) * 26;
    }
  };
  const backAt = (a, o) => {
    let i = 0, d = a;
    while (i < N - 2) {
      const l2 = Math.hypot(C0[i + 1][0] - C0[i][0], C0[i + 1][1] - C0[i][1]);
      if (d <= l2) break;
      d -= l2;
      i++;
    }
    const l = Math.hypot(C0[i + 1][0] - C0[i][0], C0[i + 1][1] - C0[i][1]) || 1, u = d / l;
    o[0] = mix(C0[i][0], C0[i + 1][0], u);
    o[1] = mix(C0[i][1], C0[i + 1][1], u);
    return o;
  };
  const goU = (e) => curve(0, 0, 0.035, 40, 0.12, 700, 0.19, 1060, 0.4, 1480, 0.8, 2060, 1.3, 2780, 2, 4100, 2.6, 5600)(e), spd = (e) => Math.max(0, (goU(e + 0.02) - goU(e - 0.02)) / 0.04);
  const zSpine = (t, Q) => {
    const e = t - T.go;
    upSpine(Math.min(t, T.go), Q);
    if (e <= 0) return Q;
    if (!W1) setup();
    const u = goU(e), F = zSpine.F || (zSpine.F = Array.from({ length: N }, () => [0, 0, 1, 1, 0])), st = 1 + 0.2 * sm(spd(e) / 6500), o = [0, 0];
    let a = u;
    for (let i = 0; i < N; i++) {
      if (a >= 0) {
        const q = a / 26, n = Math.min(W1.length - 2, Math.floor(q)), f = q - n;
        o[0] = mix(W1[n][0], W1[n + 1][0], f);
        o[1] = mix(W1[n][1], W1[n + 1][1], f);
      } else backAt(-a, o);
      F[i][0] = o[0];
      F[i][1] = o[1];
      F[i][2] = PG;
      if (i < N - 1) a -= (ARC[i + 1] - ARC[i]) * PG * st;
    }
    const am = sm((e - 0.35) / 0.6);
    wave(F, (s, i) => am * (5 + 17 * s) * Math.sin(e * 7.6 - ARC[i] / 200));
    ZL.fan(F, 32, 1, (n) => sm((e - 0.4) / 0.5) * 0.04 * n * Math.sin(e * 5.2 - n * 0.42), 0.78);
    const k = sm(e / 0.09);
    for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) Q[i][j] = mix(Q[i][j], F[i][j], k);
    return Q;
  };
  const P7 = [180, 60, 2440, 410];
  let PC = null;
  const tile = (g, d, ox, oy, w, h, s) => {
    const W = d.width * s, H = d.height * s;
    ox = (ox % W + W) % W;
    oy = (oy % H + H) % H;
    for (let y = oy - H; y < h; y += H) for (let x = ox - W; x < w; x += W) g.drawImage(d, x, y, W, H);
  };
  const pool = (c, t) => {
    const lo = img("r969/low7.webp", "?v=11"), d = img("r969/det7.webp", "?v=11"), m = img("r969/pool7.webp", "?v=11");
    if (!ok(lo) || !ok(d) || !ok(m)) return;
    if (!PC) {
      PC = document.createElement("canvas");
      PC.width = 1220;
      PC.height = 205;
    }
    const g = PC.getContext("2d"), w = 1220, h = 205;
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, h);
    g.drawImage(lo, 0, 0, w, h);
    g.globalCompositeOperation = "hard-light";
    g.globalAlpha = 0.8;
    tile(g, d, -t * 14, 8 * Math.sin(t * 0.5), w, h, 0.5);
    g.globalAlpha = 0.5;
    tile(g, d, 90 + t * 10, 30 + t * 6, w, h, 0.7);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    g.drawImage(m, 0, 0, w, h);
    c.drawImage(PC, ...P7);
  };
  const ring = (c, f, x, y, w, a) => {
    const im = img("r1305jiao/ch/splash.webp");
    if (!ok(im) || a <= 0) return;
    const i = (Math.floor(f) % 16 + 16) % 16, k = w / 480, a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(im, i % 4 * 480, Math.floor(i / 4) * 120, 480, 120, x - w / 2, y - 60 * k, w, 120 * k);
    c.globalAlpha = a0;
  };
  const splash = (c, f, x, y, k, a = 1) => {
    const im = img("r1305jiao/ch/splash.webp");
    if (!ok(im) || f < 0 || f >= 16) return;
    const i = Math.floor(f), a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(im, i % 6 * 320, 480 + Math.floor(i / 6) * 232, 320, 232, x - 160 * k, y - 208 * k, 320 * k, 232 * k);
    c.globalAlpha = a0;
  };
  let CAM = null, SLP = null;
  const WHO = [["walk8/yegx_walk8.webp", 8, 1776, 616, 1], ["walk8c/linxue.webp", 0, 1888, 590, 1], ["walk8c/yunting.webp", 0, 1980, 634, 1.02]];
  let FT_ = null;
  const foot = (c, x, y, k = 1, a = 1) => {
    if (!FT_) {
      FT_ = document.createElement("canvas");
      FT_.width = 128;
      FT_.height = 44;
      const g = FT_.getContext("2d");
      g.scale(1, 44 / 128);
      for (const [r, v] of [[64, 0.62], [38, 0.52]]) {
        const q = g.createRadialGradient(64, 64, 0, 64, 64, r);
        q.addColorStop(0, `rgba(4,8,20,${v})`);
        q.addColorStop(0.45, `rgba(4,8,20,${v * 0.62})`);
        q.addColorStop(1, "rgba(4,8,20,0)");
        g.fillStyle = q;
        g.fillRect(0, 0, 128, 128);
      }
    }
    const a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(FT_, x - 58 * k, y - 20 * k, 116 * k, 40 * k);
    c.globalAlpha = a0;
  };
  let KEEP = 0;
  const windP = curve(T.s1 - 0.02, 0, T.s1 + 0.1, 1.3, T.s1 + 0.9, 0.35, T.k1 - 0.1, 0.25, T.k1 + 0.1, 0.9, T.k1 + 0.7, 0.4, T.d1 + 0.4, 0.9, T.d1 + 1, 0.3, T.s2, 0.4, T.s2 + 0.12, 1.2, T.d2 + 0.5, 0.7, T.s3 - 0.1, 0.35, T.s3 + 0.12, 1.4, T.s3 + 1.2, 0.5, T.born - 0.05, 0.5, T.born + 0.12, 1.35, T.born + 1, 0.3, T.roar - 0.1, 0.2, T.roar + 0.16, 1.6, T.roarE, 1.1, T.up, 0.3, T.up + 0.12, 1.2, T.b[2], 0.5, T.go, 0.4, T.go + 0.16, 1.8, T.go + 1.2, 0.5, T.cut + 0.1, 0.15);
  const people = (c, t) => {
    WHO.slice().sort((a, b) => a[3] - b[3]).forEach((w_, n) => {
      const [f, st, x, y, k] = w_, im = img(f);
      if (!ok(im)) return;
      const d = [0, 0.07, 0.13][n], ST = [[T.s1 + 0.05 + d, 16, 0.3], [T.v72 + 1.25 + d * 1.6, 56, 0.85], [T.s3 + 0.05 + d, 14, 0.32]];
      let bk = 0, mv = -1;
      for (const [a, w2, l] of ST) {
        bk += w2 * sm((t - a) / l);
        if (t > a && t < a + l) mv = (t - a) / l;
      }
      const first = st ? 0 : 1;
      let col = st, r = t < T.s1 + 0.1 + d * 2 ? 2 : 3;
      if (mv >= 0) col = first + (7 - Math.floor(mv * 7.99)) % 8;
      if (t > T.go + 0.16 + d) {
        r = CAM && CAM.row != null ? CAM.row : 4;
        col = st;
      }
      const wk = CAM && CAM.walk && CAM.walk(t, n, WHO.indexOf(w_)), h = 199 * k, w = h * 224 / 240;
      let X = x + bk, Y = y + bk * 0.2;
      if (wk) {
        X += wk[0];
        Y += wk[1];
        r = wk[4];
        if (wk[2]) col = first + (Math.floor(t * 9.5 + n * 2) % 8 + 8) % 8;
      }
      if (!KEEP) foot(c, X, Y - 3);
      const wd = windP(t);
      if (wd < 0.03 || wk) {
        c.save();
        c.translate(X, 0);
        if (wk && wk[3]) c.scale(-1, 1);
        {
          const Z2 = im.naturalWidth / 2016 || 1;
          c.drawImage(im, col * 224 * Z2, r * 240 * Z2, 224 * Z2, 240 * Z2, -w / 2, Y - h * 232 / 240, w, h);
        }
        c.restore();
        return;
      }
      const top = Y - h * 232 / 240;
      for (let q = 0; q < 240; q += 2) {
        const v = q / 240, hem = Math.exp(-(((v - 0.76) / 0.15) ** 2)) + 0.45 * Math.exp(-(((v - 0.3) / 0.14) ** 2)), ox = wd * hem * (15 + 5 * Math.sin(t * 5.4 - v * 7 + n * 1.7));
        {
          const Z2 = im.naturalWidth / 2016 || 1;
          c.drawImage(im, col * 224 * Z2, (r * 240 + q) * Z2, 224 * Z2, 2 * Z2, X - w / 2 + ox, top + v * h, w, 2 / 240 * h + 0.4);
        }
      }
    });
  };
  const flame = (c, t, x, y, k) => {
    const im = X_("huo");
    if (!ok(im)) return;
    const g = curve(0, 0, 0.12, 1, 0.5, 0.35, 0.8, 0.7, 1.4, 0)(t - T.flick), sk = 0.1 * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 7.3) + 0.55 * g * Math.sin(t * 15), sy = 1 + 0.07 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 11.7) - 0.34 * g;
    c.save();
    c.translate(x + 30 * k, y + 70 * k);
    c.transform(k, 0, -sk * k * 0.5, sy * k, 0, 0);
    c.globalAlpha *= 0.9 + 0.1 * Math.sin(t * 9) - 0.3 * g;
    c.drawImage(im, -30, -70, 60, 84);
    c.restore();
  };
  const LAMP = [1176, 652], lamp = (c, t) => {
    const im = X_("deng");
    if (!ok(im)) return;
    const k = 0.37, x = LAMP[0] - 658 * k / 2, y = LAMP[1] - 412 * k;
    c.fillStyle = "rgba(6,14,30,.42)";
    c.beginPath();
    c.ellipse(LAMP[0] + 4, LAMP[1] - 4, 122, 17, 0, 0, 7);
    c.fill();
    c.drawImage(im, x, y, 658 * k, 430 * k);
    flame(c, t, x + 408 * k, y + 152 * k, k);
  };
  const pill = (c, t) => {
    const im = X_("dan");
    if (!ok(im) || t > T.bite + 0.5) return;
    const u = sm((t - T.bite + 0.14) / 0.2), m = J.mouth(), x = mix(1734, m[0] + 6, u), y = mix(586 + 3.5 * Math.sin(t * 1.9), m[1] - 2, u) - 16 * Math.sin(Math.PI * u), s = 56 * mix(1, 0.5, u * u), i = Math.floor(t * 9) % 16, a0 = c.globalAlpha;
    c.globalAlpha = a0 * (1 - sm((t - T.bite - 0.04) / 0.1));
    c.drawImage(im, i % 4 * 160, Math.floor(i / 4) * 160, 160, 160, x - s / 2, y - s / 2, s, s);
    c.globalAlpha = a0;
  };
  const PK = 0.902, NK = [1331, 94], PIL = [{ x: 962, y: 206, s: [0, 92, 224], r: [57, 78], a: -1.9, b: 1, flip: 1 }, { x: 1772, y: 206, s: [96, 86, 206], r: [35, 74], a: 1.9, b: 1 }, { x: 812, y: 448, s: [186, 130, 324], r: [77, 108], a: -0.95, flip: 1 }, { x: 1912, y: 448, s: [320, 126, 316], r: [54, 106], a: 0.95 }];
  const pl = (p) => ({ w: p.s[1] * PK, h: p.s[2] * PK, x: p.x - p.s[1] * PK / 2, y: p.y - p.s[2] * PK }), PR = PIL.map((p) => {
    const q = pl(p);
    return [q.x + p.r[0] * PK, q.y + p.r[1] * PK];
  });
  const CH = "r1305jiao/ch/", TIE = [{ n: 9.2, w: 23 }, { n: 10.9, w: 23 }, { n: 18.6, w: 28 }, { n: 13.7, w: 28 }], ORD = [2, 1, 0, 3], BK_ = ORD.reduce((o, i, k) => {
    o[i] = T.b[k];
    return o;
  }, []);
  const grip = curve(T.k1 - 0.16, 0, T.k1 + 0.04, 1.25, T.d1 + 0.2, 1, T.d1 + 0.9, 0.25, T.k2 - 0.06, 0.3, T.k2 + 0.04, 1.25, T.s2 + 0.1, 1.35, T.d2 + 0.3, 1, T.d2 + 1.1, 0.3, T.s3 - 0.8, 0.5, T.s3 + 0.1, 1.2, T.born - 0.3, 0.8, T.born + 0.2, 0.6, T.roar, 0.5, T.k3 - 0.06, 0.5, T.k3 + 0.04, 1.45, T.go, 1.5), LT0 = [1, 2, 0, 3].map((j) => T.k1 - 0.44 + 0.09 * j), runeG = (t, i, u = 0) => {
    const e = t - LT0[i] - 0.1 * (u > 0 ? 1 : 0) - 0.26 * u;
    return e < 0 ? 0.07 + 0.3 * (t > T.s1 && t < T.s1 + 0.7 ? BC(t - T.s1) : 0) : 0.07 + 0.93 * sm(e / 0.1) + 1.1 * Math.exp(-e / 0.16) * sm(e / 0.05);
  };
  const slack = curve(T.rise0, 1, T.rise1, 0.75, T.k1 - 0.3, 0.85, T.k1 - 0.02, 0, T.d1 + 0.05, 0, T.d1 + 0.4, 1, T.k2 - 0.34, 0.9, T.k2 - 0.02, 0, T.d2 + 0.05, 0, T.d2 + 0.4, 1, T.d2 + 1.5, 0.8, T.s3 - 0.6, 0.05, T.s3, 0.02, T.s3 + 0.15, 0.14, T.s3 + 0.6, 0.02, T.born, 0.03, T.roar, 0.06, T.roarE, 0.06, T.up - 0.1, 0.9, T.k3 - 0.02, 0);
  const crawl = (t) => 30 * t + 90 * (sm((t - T.k1) / 0.7) + sm((t - T.k2) / 0.8) + sm((t - T.s3) / 0.9) + sm((t - T.k3) / 0.6));
  const zha = (c, f, x, y, k, a = 1) => {
    const im = X_("zha"), i = Math.floor(f);
    if (!ok(im) || i < 0 || i > 8) return;
    const a0 = c.globalAlpha, m = c.globalCompositeOperation;
    c.globalAlpha = a0 * a * [1, 1, 1, 1, 1, 0.95, 0.8, 0.55, 0.28][i];
    c.globalCompositeOperation = "lighter";
    c.drawImage(im, i % 4 * 256, Math.floor(i / 4) * 256, 256, 256, x - 128 * k, y - 128 * k, 256 * k, 256 * k);
    {
      const G = LU.of(c, 1);
      if (G) G.drawImage(im, i % 4 * 256, Math.floor(i / 4) * 256, 256, 256, x - 128 * k, y - 128 * k, 256 * k, 256 * k);
    }
    c.globalAlpha = a0;
    c.globalCompositeOperation = m;
  };
  const pillar = (c, i, t) => {
    const im = img(CH + "pil.webp"), rd = img(CH + "pilr.webp"), p = PIL[i], q = pl(p);
    if (!ok(im)) return;
    const a0 = c.globalAlpha, e = t - BK_[i];
    c.drawImage(im, p.s[0], 0, p.s[1], p.s[2], q.x, q.y, q.w, q.h);
    const g = e < 0 ? runeG(t, i) * (0.82 + 0.18 * Math.sin(t * 2.3 + i)) + 1.1 * grip(t) * sm((t - T.s1) / 0.1) + 1.4 * sm((e + 0.22) / 0.2) : 2.6 * Math.exp(-e / 0.1);
    if (ok(rd) && g > 0.02) {
      c.globalAlpha = a0 * Math.min(1, g);
      c.drawImage(rd, p.s[0], 0, p.s[1], p.s[2], q.x, q.y, q.w, q.h);
      c.globalCompositeOperation = "lighter";
      for (let v = (g - 0.75) * 0.7; v > 0.01; v -= 1) {
        c.globalAlpha = a0 * Math.min(1, v);
        c.drawImage(rd, p.s[0], 0, p.s[1], p.s[2], q.x, q.y, q.w, q.h);
      }
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a0;
    }
    ring(c, tw(t) * 9 + i * 5, p.x, p.y - 4, p.b ? 170 : 240, 0.7);
    if (e > -0.02 && e < 0.8) {
      const cx2 = q.x + q.w * 0.5, y1 = q.y + q.h * 0.42;
      for (let j = 0; j < 3; j++) zha(c, (e - j * 0.045) * 24, cx2, y1 + j * q.h * 0.16, p.b ? 0.62 : 0.85);
    }
  };
  const burst = (c, n, f, x, y, k, a = 1) => {
    const im = img(CH + n + ".webp"), i = Math.floor(f);
    if (!ok(im) || i < 0 || i > 15) return;
    const a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(im, i % 4 * 256, Math.floor(i / 4) * 256, 256, 256, x - 128 * k, y - 128 * k, 256 * k, 256 * k);
    c.globalAlpha = a0;
  };
  const tie = (i, t) => ({ n: TIE[i].n, w: TIE[i].w, from: PR[i], glow: (0.35 + 0.2 * Math.sin(t * 2.6 + i)) * runeG(t, i, 1) + 0.9 * grip(t), t });
  let WLM = 380, WFM = 40, KU = 1, SOAK = null;
  const SAGL = [30, 34, 40, 20], soak = (c, x0, y0, x1, y1, fd, draw) => {
    if (x1 < x0) [x0, y0, x1, y1] = [x1, y1, x0, y0];
    const W = c.canvas.width, H = c.canvas.height;
    if (!SOAK) SOAK = document.createElement("canvas");
    if (SOAK.width !== W || SOAK.height !== H) {
      SOAK.width = W;
      SOAK.height = H;
    }
    const g = SOAK.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.setTransform(c.getTransform());
    g.save();
    draw(g);
    g.restore();
    g.translate(x0, y0);
    g.rotate(Math.atan2(y1 - y0, x1 - x0));
    const q = g.createLinearGradient(0, 0, 0, fd);
    q.addColorStop(0, "rgba(0,0,0,0)");
    q.addColorStop(0.18, "rgba(0,0,0,.30)");
    q.addColorStop(0.6, "rgba(0,0,0,.80)");
    q.addColorStop(1, "#000");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = q;
    g.fillRect(-4e3, 0, 8e3, 4e3);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(SOAK, 0, 0);
    c.restore();
  };
  const dip = (c, i, A, B, sag, t, body) => {
    const x0 = PIL[i].x, y0 = PIL[i].y - (PIL[i].b ? 10 : 20), x1 = B[0], y1 = WLM + 3;
    let hit = null, deep = 0;
    for (let j = 0; j <= 28; j++) {
      const u = j / 28, v = 1 - u, x = mix(A[0], B[0], u), y = v * v * A[1] + 2 * v * u * ((A[1] + B[1]) / 2 + sag * 2) + u * u * B[1], d = y - mix(y0, y1, clamp((x - x0) / (x1 - x0 || 1), 0, 1));
      if (d > 0 && !hit) hit = [x, y];
      if (d > deep) deep = d;
    }
    if (deep < 4) return body(c);
    if (hit && deep > 10) ring(c, tw(t) * 7 + i * 4, hit[0], hit[1] + 2, 96, 0.55);
    soak(c, x0, y0, x1, y1, WFM * 0.8, body);
  };
  const wets = (c, t, Q, front, a) => {
    if (a < 0.03) return;
    for (let i = 7; i < N - 1; i++) {
      const p = Q[i][1] - WLM - 9, q = Q[i + 1][1] - WLM - 9;
      if (p > 0 === q > 0) continue;
      const x = mix(Q[i][0], Q[i + 1][0], p / (p - q)), w = 214, y = WLM + 5;
      if (x < 430) continue;
      if (front) {
        c.save();
        c.beginPath();
        c.rect(x - w / 2, y, Math.min(w, i < 12 ? Q[9][0] - 26 - x + w / 2 : w), 40);
        c.clip();
      }
      ring(c, tw(t) * 6.5 + i * 3, x, y, w, a * (front ? 0.95 : 0.75));
      if (front) c.restore();
    }
  };
  const wrapAt = (c, L, i, t, front) => {
    const e = t - BK_[i];
    if (e > 0.16) return;
    const W = tie(i, t);
    W.a = e < 0 ? 1 : 1 - e / 0.16;
    const n = Math.floor(W.n), u = W.n - n, y = mix(L.Q[n][1], L.Q[n + 1][1], u);
    if (y - 52 > WLM + WFM) return;
    if (y + 58 < WLM || t > T.go) {
      KUN.wrap(c, L, W, front);
      return;
    }
    soak(c, 0, WLM, 1, WLM, WFM, (g) => KUN.wrap(g, L, W, front));
  };
  const FLY = [];
  {
    let r = 53;
    const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) FLY.push(Array.from({ length: 30 }, () => [R(), R(), R(), R(), R()]));
  }
  const chainOf = (c, L, i, t) => {
    const e = t - BK_[i];
    if (e > 1.25 || !window.KUN || !KUN.ready()) return;
    const W = tie(i, t), A = PR[i], w = W.w, z = w * 1.75, rd = img("r1305jiao/ql/zi.webp"), a0 = c.globalAlpha;
    if (e < 0) {
      const B2 = KUN.hook(L, W), sag = slack(t) * mix(SAGL[i], PIL[i].b ? 58 : 80, KU);
      dip(c, i, A, B2, sag, t, (c2) => {
        const at = KUN.link(c2, A, B2, { w, sag, t, glow: (u) => 0.22 + 0.9 * Math.pow(0.5 + 0.5 * Math.sin((u * 2.2 - t * 0.9 + i * 0.3) * TAU), 5) * runeG(t, i, u) + 0.8 * grip(t) });
        if (!ok(rd) || !at.len) return;
        const gap = 64, n2 = Math.floor(at.len / gap), run = crawl(t), sh = run % gap, G = 0.75 * grip(t);
        for (let j = 0; j <= n2; j++) {
          const s0 = j * gap + sh;
          if (s0 < 14 || s0 > at.len - 14) continue;
          const p = at(s0), id = ((j - Math.floor(run / gap)) % 12 + 12) % 12, ed = Math.min(1, (s0 - 14) / 40, (at.len - 14 - s0) / 40), tb = -0.24 + 0.2 * (s0 / at.len), v = e > tb ? 0 : ed * (runeG(t, i, Math.max(0.01, s0 / at.len)) + G) * (0.85 + 0.25 * Math.sin(t * 3 + j * 1.9)) + 1.6 * sm((e - tb + 0.07) / 0.07);
          for (let q = v; q > 0.02; q -= 1) {
            c2.globalAlpha = a0 * Math.min(1, q);
            c2.globalCompositeOperation = q < v ? "lighter" : "source-over";
            c2.drawImage(rd, id * 96, 0, 96, 96, p[0] - z / 2, p[1] - z / 2 - w * 0.1, z, z);
          }
          c2.globalCompositeOperation = "source-over";
          c2.globalAlpha = a0;
          if (e > tb - 0.02) zha(c2, (e - tb) * 26 + 2, p[0], p[1], PIL[i].b ? 0.42 : 0.55);
        }
      });
      return;
    }
    const B = hookAt(i), im = img("r1305jiao/ql/chain.webp"), D_ = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.min(30, Math.round(D_ / w)), an = Math.atan2(B[1] - A[1], B[0] - A[0]), nx = -Math.sin(an), ny = Math.cos(an);
    if (ok(im)) for (let j = 0; j < n; j++) {
      const q = FLY[i][j], u = (j + 0.5) / n, sp = 1 - Math.exp(-e * 2.6), dd = (q[0] - 0.5) * 380 * sp + 60 * Math.sin(u * 19) * sp, al = (q[1] - 0.5) * 260 * sp - (1 - u) * 90 * sp, x = mix(A[0], B[0], u) + nx * dd + Math.cos(an) * al, y = mix(A[1], B[1], u) + ny * dd + Math.sin(an) * al - 190 * q[2] * e + 520 * e * e;
      if (y > PIL[i].y + 30) continue;
      c.save();
      c.globalAlpha = a0 * (1 - sm((e - 0.75) / 0.45));
      c.translate(x, y);
      c.rotate(an + (q[3] - 0.5) * 16 * e);
      c.drawImage(im, (j & 1) * 96, 0, 96, 96, -w / 2, -w / 2, w * 1.05, w);
      c.restore();
      if (e < 0.5 && j % 3 === 0) zha(c, (e - 0.01 * j) * 24 + 1, x, y, PIL[i].b ? 0.4 : 0.52, 0.9);
    }
    zha(c, e * 22 + 2, A[0], A[1], PIL[i].b ? 0.9 : 1.25);
    zha(c, e * 22 + 2, B[0], B[1], PIL[i].b ? 0.95 : 1.3);
  };
  const HK = [], HQ = Array.from({ length: N }, () => [0, 0, 1, 1]), hookAt = (i) => HK[i] || (HK[i] = (() => {
    upSpine(BK_[i], HQ);
    const n = TIE[i].n, a = Math.floor(n), u = n - a, x = mix(HQ[a][0], HQ[a + 1][0], u), y = mix(HQ[a][1], HQ[a + 1][1], u), g = Math.atan2(HQ[a + 1][1] - HQ[a][1], HQ[a + 1][0] - HQ[a][0]), wd = KUN.wide(n), d = (PR[i][0] - x) * -Math.sin(g) + (PR[i][1] - y) * Math.cos(g), r = (d > 0 ? wd[0] : -wd[1]) * HQ[a][2];
    return [x - Math.sin(g) * r, y + Math.cos(g) * r];
  })());
  const blink = (t, p, k) => {
    const u = ((t + p) % k + k) % k;
    return curve(0, 0, 0.04, 1, 0.09, 0.25, 0.14, 0.95, 0.22, 0.5, 0.42, 0)(u);
  };
  const cloudD = curve(T.rum - 0.4, 1, T.rum + 1.6, 0.12, T.rum + 3, 0), push = curve(T.born, 0, T.born + 0.22, 0.1, T.roar - 0.1, 0.03, T.roar + 0.3, 0.26, T.roarE, 0.3, T.go, 0.16, T.go + 0.3, 0.34, T.cut + 2, 0.1);
  const holeR = curve(T.roar - 0.02, 0, T.roar + 0.12, 0.42, T.roar + 0.3, 0.8, T.roar + 0.8, 0.96, T.roarE, 1.04, T.go, 0.86, T.go + 0.25, 1, T.cut + 2, 0.9), HX = 1410, HY = 6;
  let HM = null, CV = null;
  const holeMask = () => {
    if (HM) return HM;
    HM = document.createElement("canvas");
    HM.width = 512;
    HM.height = 256;
    const g = HM.getContext("2d");
    let r = 5;
    const R = () => (r = r * 16807 % 2147483647) / 2147483647, blob = (x, y, rx, ry, a) => {
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      const G = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      G.addColorStop(0, `rgba(0,0,0,${a})`);
      G.addColorStop(0.62, `rgba(0,0,0,${a * 0.92})`);
      G.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = G;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    };
    blob(256, 128, 188, 92, 1);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU, q = 0.8 + 0.22 * R();
      blob(256 + 170 * q * Math.cos(a), 128 + 84 * q * Math.sin(a), 26 + 34 * R(), 16 + 20 * R(), 0.55 + 0.4 * R());
    }
    return HM;
  };
  let DG = null;
  const cavern = () => {
    if (DG) return DG;
    const im = img("r1305jiao/ch/bg2.webp");
    if (!ok(im)) return null;
    DG = document.createElement("canvas");
    DG.width = 1632;
    DG.height = 514;
    const g = DG.getContext("2d");
    g.drawImage(im, 0, 0, 1632, 514, 0, 0, 1632, 514);
    g.globalCompositeOperation = "destination-in";
    const G = g.createLinearGradient(0, 0, 0, 514);
    G.addColorStop(0, "#000");
    G.addColorStop(0.86, "#000");
    G.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = G;
    g.fillRect(0, 0, 1632, 514);
    return DG;
  };
  const fogLine = (c, t) => {
    const tu = X_("tuan");
    if (!ok(tu)) return;
    const a0 = c.globalAlpha;
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 9; i++) {
      const w = 460 + 60 * (i % 3), x = 470 + i * 232 + 40 * Math.sin(tw(t) * 0.22 + i * 1.7), y = 52 + 12 * Math.sin(i * 2.3);
      c.globalAlpha = a0 * (0.2 + 0.05 * Math.sin(tw(t) * 0.4 + i));
      c.drawImage(tu, i % 3 * 360, 0, 360, 270, x - w / 2, y - w * 0.24, w, w * 0.48);
    }
    c.restore();
  };
  const cloudsIn = (c, t) => {
    const D2 = -560 * cloudD(t), im = X_("yun");
    const a0 = c.globalAlpha, w = 2300, h = w * 460 / 1280, kk = w / 1280, dt = t - T.s3, X1 = 330 + 30 * Math.sin(t * 0.23) - dt * 14;
    c.drawImage(im, X1, -478 + D2, w, h);
    c.globalAlpha = a0 * 0.62;
    c.save();
    c.translate(2600, 0);
    c.scale(-1, 1);
    c.drawImage(im, 20 - dt * 22, -560 + D2 * 1.15, w * 1.06, h * 1.06);
    c.restore();
    const calm = 1 - 0.8 * sm((t - T.born - 0.5) / 1.5), fa = blink(dt, 0.95, 2.3) * calm, fb = blink(dt, 0.2, 3.1) * calm, both = [T.s1 - 0.12, T.s2 - 0.1, T.s3 - 0.12, ...T.rolls].reduce((m, q) => Math.max(m, t > q - 0.02 ? Math.exp(-(t - q) / 0.16) : 0), 0);
    c.globalCompositeOperation = "lighter";
    for (const [n, x, f] of [["shan_a", 20, Math.max(fa, both)], ["shan_b", 880, Math.max(fb, both)]]) {
      const q = X_(n);
      if (!ok(q) || f < 0.02) continue;
      c.globalAlpha = a0 * Math.min(1, f);
      c.drawImage(q, X1 + x * kk, -478 + D2 + 140 * kk, q.width * kk, q.height * kk);
      c.globalAlpha = a0 * f * 0.34;
      c.drawImage(im, X1, -478 + D2, w, h);
    }
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = a0;
  };
  const MO = [1388, -560], holeL = (t) => Math.max(0.95 * holeR(t), 0.95 * Math.max(...[T.s1, T.s2, T.s3].map((q) => t < q - 0.1 ? 0 : t < q ? sm((t - q + 0.1) / 0.1) : t < q + 1.2 ? Math.max(BC(t - q), Math.exp(-(t - q) / 0.4)) : 0)));
  const clouds = (c, t) => {
    const cq = CAM && CAM.q;
    if (t < T.look - 0.5 && !cq) return;
    const dk = cavern();
    if (dk && cq) {
      c.save();
      c.translate(860, 0);
      c.scale(-1, 1);
      c.drawImage(dk, 428, -548, 1990, 627);
      c.restore();
    }
    if (dk) {
      c.save();
      c.beginPath();
      c.rect(400, -1600, 2e3, 1060);
      c.clip();
      c.translate(0, -1088);
      c.scale(1, -1);
      c.drawImage(dk, 430, -548, 1990, 627);
      c.restore();
      c.drawImage(dk, 430, -548, 1990, 627);
    }
    const pk = push(t), hr = holeR(t), sk = X_("yun"), VX = 300, VY = -1240, VW = 2400, VH = 1300, q = 0.5;
    if (t < T.rum - 0.3 || !ok(sk)) {
      fogLine(c, t);
      return;
    }
    if (!CV) {
      CV = document.createElement("canvas");
      CV.width = Math.round(VW * q);
      CV.height = Math.round(VH * q);
    }
    const g = CV.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, CV.width, CV.height);
    g.setTransform(q, 0, 0, q, -VX * q, -VY * q);
    g.save();
    g.translate(HX, HY);
    g.scale(1 + pk, 1 + pk * 0.8);
    g.translate(-HX, -HY - 400 - 60 * pk);
    cloudsIn(g, t);
    g.restore();
    g.globalCompositeOperation = "destination-in";
    {
      const G = g.createLinearGradient(0, -620, 0, -40);
      G.addColorStop(0, "#000");
      G.addColorStop(0.35, "rgba(0,0,0,.80)");
      G.addColorStop(0.72, "rgba(0,0,0,.34)");
      G.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = G;
      g.fillRect(VX, VY, VW, VH);
    }
    if (hr > 0.02) {
      const rw = 620 * hr, rh = 300 * hr;
      g.globalCompositeOperation = "destination-out";
      g.globalAlpha = 0.9 * sm((hr - 0.12) / 0.42);
      g.drawImage(holeMask(), MO[0] - rw, MO[1] + 40 - rh, rw * 2, rh * 2);
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = "source-over";
    c.drawImage(CV, VX, VY, VW, VH);
    {
      const L = holeL(t), im = X_("guang");
      if (L > 0.02 && ok(im)) {
        c.save();
        c.globalCompositeOperation = "screen";
        for (const [w, h, a] of [[620, 1120, 0.62], [330, 1060, 0.44], [1080, 1010, 0.34]]) {
          c.globalAlpha = Math.min(1, L * a * (0.94 + 0.06 * Math.sin(t * 1.3 + w)));
          c.drawImage(im, MO[0] - w / 2, MO[1] - 70, w, h);
        }
        const tu2 = X_("tuan");
        if (ok(tu2)) for (let i = 0; i < 7; i++) {
          const a = i / 7 * TAU, w = 420;
          c.globalAlpha = Math.min(1, L * 0.55);
          c.drawImage(tu2, i % 3 * 360, 0, 360, 270, MO[0] + 240 * Math.cos(a) - w / 2, MO[1] + 20 + 70 * Math.sin(a) - w * 0.375, w, w * 0.75);
        }
        c.restore();
      }
    }
    fogLine(c, t);
    const tu = X_("tuan");
    if (!ok(tu)) return;
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [t0, k0, n] of [[T.roar, 0.62, 23], [T.roar + 0.46, 0.45, 21], [T.go + 0.03, 0.55, 21]]) {
      const e = t - t0;
      if (e < 0 || e > 2.4) continue;
      const R = 170 + 800 * (1 - Math.exp(-e / 0.4)), al = k0 * Math.min(1, e * 10) * Math.pow(1 - e / 2.4, 1.2);
      for (let i = 0; i < n; i++) {
        const v = i * 37 % 11 / 11, a = (i + 0.5 * v) / n * TAU + t0 * 3 + e * 0.1, x = HX + R * (0.94 + 0.14 * v) * Math.cos(a), y = HY + R * 0.44 * (0.94 + 0.14 * v) * Math.sin(a);
        if (y > 150) continue;
        const w = (210 + 380 * R / 970) * (0.8 + 0.5 * v);
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(a) * 0.5 * Math.sign(Math.cos(a)) + e * (v - 0.5) * 0.5);
        c.scale(Math.cos(a) < 0 ? 1 : -1, 1);
        c.globalAlpha = al * (1 - sm((y - 60) / 90));
        c.drawImage(tu, i % 3 * 360, 0, 360, 270, -w / 2, -w * 0.375, w, w * 0.75);
        c.restore();
      }
    }
    c.restore();
  };
  let SN0 = null;
  const snow = (c, t, a) => {
    if (!SN0) {
      SN0 = [];
      let r = 7;
      const R = () => (r = r * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 150; i++) SN0.push([R() * 1360, R() * 800, 0.5 + R() * 1.1, R() * 6.28, 0.3 + R() * 0.7]);
    }
    c.fillStyle = "#eaf6ff";
    for (const [x, y, k, p, o] of SN0) {
      const X = ((x - tw(t) * 46 * k + 18 * Math.sin(tw(t) * 0.9 + p)) % 1360 + 1360) % 1360 - 40, Y = ((y + tw(t) * 62 * k) % 800 + 800) % 800 - 40;
      c.globalAlpha = a * o * 0.7;
      c.beginPath();
      c.arc(X, Y, 1 + 1.3 * k, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  };
  const ICE = [];
  {
    let r = 41;
    const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 38; i++) {
      const a = (i + R() * 0.8) / 38 * TAU * 3, q = 0.5 + 0.5 * R();
      ICE.push({ x: 1400 + Math.cos(a) * 800 * q, y: 318 + Math.sin(a) * 112 * q, n: Math.floor(R() * 8), s: (0.3 + 0.55 * R()) * (0.7 + 0.4 * Math.sin(a)), h: 60 + 190 * R(), d: R() * 0.35, w: (R() - 0.5) * 1.5, a: R() * 6, p: R() * 6 });
    }
  }
  const ices = (c, t, front) => {
    const im = X_("bing");
    if (!ok(im) || t < T.roar || t > T.roarE + 1.4) return;
    for (const o of ICE) {
      if (o.y > 385 !== front) continue;
      const e = t - T.roar - 0.06 - o.d, d = t - T.roarE - 0.1 - o.d;
      if (e < 0) continue;
      const up = o.h * (1 - Math.exp(-e / 0.32)) + 7 * Math.sin(e * 2.1 + o.p), y = o.y - (d > 0 ? Math.max(0, up - 900 * d * d) : up), land = d > 0 && up - 900 * d * d <= 0;
      if (land) {
        const tl = Math.sqrt(up / 900);
        splash(c, (d - tl) * 20, o.x, o.y + 6, 0.32 * o.s / 0.5);
        continue;
      }
      const s = 96 * o.s;
      ring(c, tw(t) * 9 + o.p * 3, o.x, o.y, 70 * o.s / 0.5, 0.5 * Math.min(1, e * 3));
      c.save();
      c.translate(o.x, y);
      c.rotate(o.a + o.w * e);
      c.globalAlpha *= Math.min(1, e * 8);
      c.drawImage(im, o.n * 96, 0, 96, 96, -s / 2, -s / 2, s, s);
      c.restore();
    }
  };
  const frU = curve(T.s1 + 0.1, 1.1, T.s1 + 0.55, 0.985, T.s1 + 2, 0.915, T.s2, 0.895, T.s2 + 0.1, 0.885, T.s2 + 0.6, 0.74, T.s2 + 1.45, 0.635, T.s3 - 0.1, 0.6, T.s3 + 0.1, 0.585, T.s3 + 0.65, 0.455, T.s3 + 1.3, 0.385, T.s3 + 2.05, 0.285, T.s3 + 2.75, 0.185, T.s3 + 3.25, 0.1, T.born - 0.22, 0.02, T.born + 0.06, -0.1), fr = (t) => frU(t) * SL, turning = (t) => t > T.s1 + 0.1 && t < T.born + 0.1;
  const whenAt = (s) => {
    let a = T.s1 + 0.1, b = T.born + 0.06;
    if (s >= 1) return a + 0.3;
    for (let k = 0; k < 22; k++) {
      const m = (a + b) / 2;
      frU(m) > s ? a = m : b = m;
    }
    return (a + b) / 2;
  };
  const LIN = [];
  {
    let r = 97;
    const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 250; i++) {
      const s = R();
      LIN.push({ s, t: whenAt(s) - 0.05 + R() * 0.22, o: (R() - 0.5) * 120, vx: -40 + 130 * R(), vy: -110 - 300 * R(), n: Math.floor(R() * 8), k: 0.5 + 0.9 * R(), w: (R() - 0.5) * 5, a: R() * 6, l: 1 + 1.3 * R(), p: R() * 6 });
    }
  }
  const LQ = Array.from({ length: N }, () => [0, 0, 1, 1]);
  const lins = (c, t) => {
    const im = X_("lin");
    if (!ok(im) || t < T.s1 || t > T.born + 2.6) return;
    c.save();
    c.globalCompositeOperation = "screen";
    for (const o of LIN) {
      const e = t - o.t;
      if (e < 0 || e > o.l) continue;
      if (o.x == null) {
        jSpine(o.t, LQ);
        let i = 0;
        while (i < N - 1 && SN[i] < o.s) i++;
        const q = LQ[i];
        o.x = q[0] + o.o * 0.5;
        o.y = q[1] + o.o * 0.3;
      }
      const b = 1 - Math.exp(-e * 1.5), x = o.x + o.vx * e + 26 * Math.sin(e * 2.4 + o.p), y = o.y + o.vy * (e * 0.55 + b * 0.45) + 70 * e * e, s = 40 * o.k * 0.8, al = Math.min(1, e * 9) * (1 - sm((e - o.l + 0.7) / 0.7));
      c.globalAlpha = al;
      c.save();
      c.translate(x, y);
      c.rotate(o.a + o.w * e);
      c.scale(1, 0.55 + 0.45 * Math.cos(e * 5 + o.p));
      c.drawImage(im, o.n * 40, 0, 40, 40, -s / 2, -s / 2, s, s);
      c.restore();
    }
    c.restore();
  };
  const DU = { lt_071: 0.86, lt_072: 2.14, lt_073: 1.83 }, line = (at, who, tx, id) => [at, at + DU[id] + 0.32, who, tx, id], SAY = [line(T.v71, "叶孤星", "哪来的雷？", "lt_071"), line(T.v72, "星旋", "是化龙的天劫。都退后！", "lt_072"), line(T.v73, "叶孤星", "成了，真化龙了！", "lt_073")];
  const caption = (c, t, L0 = SAY) => {
    for (const [a, b, who, tx] of L0) {
      if (t < a || t > b) continue;
      const al = Math.min(1, (t - a) / 0.3, (b - t) / 0.3);
      c.save();
      c.globalAlpha = al;
      const g = c.createLinearGradient(0, 560, 0, 720);
      g.addColorStop(0, "rgba(4,8,18,0)");
      g.addColorStop(0.45, "rgba(4,8,18,.62)");
      g.addColorStop(1, "rgba(4,8,18,.82)");
      c.fillStyle = g;
      c.fillRect(0, 560, 1280, 160);
      c.font = '30px "GuxingKai","STKaiti","KaiTi",serif';
      c.textAlign = "left";
      c.textBaseline = "middle";
      const nx = 96 + Math.max(88, c.measureText(who).width + 24), W = 1184 - nx, L = [""];
      for (const ch of tx) {
        if (c.measureText(L[L.length - 1] + ch).width > W && !/[，。！？、」…—]/.test(ch)) L.push("");
        L[L.length - 1] += ch;
      }
      const y0 = L.length > 1 ? 638 : 656;
      c.lineJoin = "round";
      c.lineWidth = 5;
      c.strokeStyle = "rgba(0,0,0,.75)";
      c.fillStyle = "#ffdc96";
      c.strokeText(who, 96, y0);
      c.fillText(who, 96, y0);
      c.fillStyle = "#f4f8ff";
      L.forEach((s, i) => {
        c.strokeText(s, nx, y0 + i * 42);
        c.fillText(s, nx, y0 + i * 42);
      });
      c.restore();
    }
  };
  const cx = curve(0, 1540, T.bite - 0.3, 1582, T.gulp + 0.7, 1500, T.gulp + 2.6, 1120, T.still, 1090, T.lampIn, 1124, T.lampMid, 1196, T.lampOut, 1204, T.look + 0.4, 1402, T.rum + 0.6, 1420, T.s1 - 0.1, 1400, T.s1 + 0.9, 1400, T.rise1, 1440, T.k1 - 0.9, 1430, T.k1 - 0.2, 1385, T.d1 + 0.5, 1390, T.k2 - 0.3, 1385, T.d2, 1385, T.d2 + 1.2, 1390, T.s3 - 1, 1370, T.s3 + 0.7, 1370, T.s3 + 2, 1360, T.born - 0.4, 1384, T.born + 0.35, 1410, T.roar - 0.5, 1430, T.roar + 0.1, 1410, T.roarE, 1410, T.up, 1410, T.end, 1410), cy = curve(0, 452, T.bite - 0.3, 490, T.gulp + 0.7, 470, T.gulp + 2.6, 430, T.still, 440, T.lampIn, 482, T.lampMid, 566, T.lampOut, 566, T.look + 0.4, 434, T.rum + 0.6, 418, T.s1 - 0.1, 116, T.s1 + 0.9, 120, T.rise1, 214, T.k1 - 0.9, 204, T.k1 - 0.2, 112, T.d1 + 0.5, 122, T.k2 - 0.3, 104, T.d2, 84, T.d2 + 1.2, 104, T.s3 - 1, 44, T.s3 + 0.7, 34, T.s3 + 2, 8, T.born - 0.4, -40, T.born + 0.16, -58, T.born + 0.45, -40, T.born + 1.05, 112, T.roar - 0.35, 112, T.roar + 0.14, -26, T.roarE, -14, T.up, 112, T.k3, 74, T.go, 46, T.go + 0.45, 20, T.go + 0.78, -60, T.go + 1, -190, T.go + 1.23, -560, T.go + 1.6, -1250), cz = curve(0, 1.06, T.bite - 0.3, 1.26, T.gulp + 0.7, 1.16, T.gulp + 2.6, 0.98, T.still, 1, T.lampIn, 1.13, T.lampMid, 1.46, T.lampOut, 1.48, T.look + 0.4, 1, T.rum + 0.6, 0.9, T.s1 - 0.1, 0.69, T.s1 + 0.9, 0.7, T.rise1, 0.84, T.k1 - 0.9, 0.82, T.k1 - 0.2, 0.688, T.d1 + 0.5, 0.7, T.k2 - 0.3, 0.69, T.d2, 0.69, T.d2 + 1.2, 0.73, T.s3 - 1, 0.74, T.s3 - 0.1, 0.71, T.s3 + 0.7, 0.73, T.s3 + 2, 0.84, T.born - 0.4, 0.79, T.born + 0.16, 0.705, T.born + 0.45, 0.71, T.born + 1.05, 0.725, T.roar - 0.35, 0.725, T.roar + 0.16, 0.655, T.roarE, 0.668, T.up, 0.7, T.k3, 0.672, T.go, 0.66, T.go + 0.6, 0.68, T.go + 2, 0.74);
  if (!window.JL) window.JL = { K: ZL.BK, P: ZL.P };
  const S = SUO.make(J);
  S.lit = (n, M_) => {
    const t = NOW, dim = n % 3 === 0 ? 0.5 + 0.2 * Math.sin(tw(t) * 1.7 + n) : 0.1 + 0.4 * Math.pow(Math.max(0, Math.sin(tw(t) * 0.8 + n * 2.1)), 14);
    return dim;
  };
  const gain = (c, g) => {
    while (g > 0.02) {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.min(1, g);
      c.drawImage(c.canvas, 0, 0);
      c.restore();
      g -= 1;
    }
  };
  let BM = null;
  const bloom = (c, k) => {
    if (k < 0.02 || kit.low) return;
    if (!BM) BM = [[320, 180], [80, 45]].map(([w, h2]) => {
      const q = document.createElement("canvas");
      q.width = w;
      q.height = h2;
      return q;
    });
    const [a, b] = BM, g = a.getContext("2d"), h = b.getContext("2d");
    g.globalCompositeOperation = "copy";
    g.imageSmoothingQuality = "high";
    g.drawImage(c.canvas, 0, 0, 320, 180);
    g.globalCompositeOperation = "multiply";
    g.drawImage(a, 0, 0);
    g.drawImage(a, 0, 0);
    h.globalCompositeOperation = "copy";
    h.imageSmoothingQuality = "high";
    h.drawImage(a, 0, 0, 80, 45);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = Math.min(1, k * 0.7);
    c.drawImage(a, 0, 0, c.canvas.width, c.canvas.height);
    c.globalAlpha = Math.min(1, k);
    c.drawImage(b, 0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  };
  const mirror = (c, wl, shore, al, t) => {
    const im = ZL.canvas();
    if (!im || al < 0.02 || shore - wl < 4) return;
    const q = im.width / 1280, hh = Math.min(shore, 720) - wl;
    c.save();
    c.globalCompositeOperation = "screen";
    for (let d = 0; d < hh; d += 4) {
      const sy = (wl - (d + 4) * 3.4) * q;
      if (sy < 0) break;
      c.globalAlpha = al * (1 - 0.75 * d / hh);
      c.drawImage(im, 0, sy, im.width, 4 * 3.4 * q, 5 * Math.sin(d * 0.32 + t * 2.6) * (0.3 + d / hh), wl + d, 1280, 4.4);
    }
    c.restore();
  };
  const waves = (c, t) => {
    c.save();
    c.beginPath();
    c.rect(400, 70, 2e3, 386);
    c.clip();
    for (const [q, k, x, y] of [[T.s1, 1, 1230, 398], [T.s1 + 0.16, 0.8, 1230, 398], [T.k1 - 0.1, 0.8, 1330, 392], [T.d1 + 0.3, 1, 1330, 392], [T.d1 + 0.46, 0.8, 1330, 392], [T.k2 - 0.1, 0.9, 1330, 392], [T.s2, 0.6, 1330, 392], [T.d2 + 0.32, 1, 1330, 392], [T.d2 + 0.5, 0.8, 1330, 392], [T.s3, 0.6, 1340, 372], [T.born, 1, 1330, 378], [T.born + 0.16, 0.8, 1330, 378], [T.roar + 0.04, 1, 1330, 378], [T.roar + 0.24, 1, 1330, 378], [T.roar + 0.52, 0.9, 1330, 378], [T.roar + 0.88, 0.8, 1330, 378], [T.roar + 1.3, 0.7, 1330, 378], [T.up + 0.05, 1, EN[0], EN[1] - 8], [T.up + 0.26, 0.9, EN[0], EN[1] - 8], [T.go + 0.05, 1, EN[0], EN[1] - 8], [T.go + 0.26, 0.8, EN[0], EN[1] - 8]]) {
      const e = t - q;
      if (e < 0 || e > 1.7) continue;
      const w = 360 + 1900 * (1 - Math.exp(-e / 0.6)), a = k * (1 - e / 1.7) * Math.min(1, e * 12);
      ring(c, 5 + e * 7, x, y, w, a);
      c.globalCompositeOperation = "screen";
      ring(c, 5 + e * 7, x, y, w * 0.985, a);
      ring(c, 9 + e * 7, x, y, w * 0.95, a * 0.8);
      c.globalCompositeOperation = "source-over";
    }
    c.restore();
  };
  const LIU = [[0, 0], [1, 0], [0, 1], [1, 1]], liu = (c, n, x, y, rot, k, a, flip) => {
    const im = X_("liu");
    if (!ok(im) || a < 0.02) return;
    const [u, v] = LIU[(Math.floor(n) % 4 + 4) % 4];
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(k, flip ? -k : k);
    c.globalCompositeOperation = "screen";
    c.globalAlpha = Math.min(1, a);
    c.drawImage(im, u * 443, v * 221, 443, 221, -418, -95, 443, 221);
    c.restore();
  };
  let TQ = null;
  const pinT = (c, rgb, id, f, ax, ay, x, y, kx, ky, rot, a) => {
    if (a < 0.02) return;
    if (!TQ) {
      TQ = document.createElement("canvas");
      TQ.width = 900;
      TQ.height = 720;
    }
    const g = TQ.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#000";
    g.fillRect(0, 0, 900, 720);
    cell(g, id, Math.floor(f), 1);
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = 1;
    g.fillStyle = rgb;
    g.fillRect(0, 0, 900, 720);
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(kx, ky);
    c.translate(-ax, -ay);
    c.globalCompositeOperation = "screen";
    c.globalAlpha = Math.min(1, a);
    c.drawImage(TQ, 0, 0);
    c.restore();
  };
  const strike = (c, A, B, q, t, w = 1, sd = 0) => {
    const e = t - q;
    if (e < -0.17 || e > 0.56) return;
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), an = Math.atan2(B[1] - A[1], B[0] - A[0]);
    for (const [d, al, kw, fl, da] of [[0, 1, 1, 1, 0], [0.1, 0.85, 0.8, -1, 0.035], [0.22, 0.62, 1.15, 1, -0.03]]) {
      const u = e - d;
      if (u < (d ? 0 : -0.17) || u > 0.32) continue;
      const f = u < 0 ? 7.6 + u * 34 : Math.min(13, 7.6 + u * 30), a = al * (u < 0 ? 0.7 : 1 - sm((u - 0.1) / 0.2)), fy = (sd & 1 ? -1 : 1) * fl * w * kw;
      if (f < 2) continue;
      pinT(c, "#c02236", "st", f, 0, 146, A[0], A[1], L / 440, fy * 2.1, an + da, a * 0.55);
      pin(c, "st", f, 0, 146, A[0], A[1], L / 440, fy, an + da, a);
      if (u > -0.05 && u < 0.13) pin(c, "st", f, 0, 146, A[0], A[1], L / 440, fy * 1.05, an + da, a, "lighter");
    }
  };
  const iceB = (c, x, y, k, sq, q, t, rot = 0, a = 0.72, f0 = 12.2) => {
    const e = t - q;
    if (e < 0 || e > 0.5) return;
    const f = f0 + e * 20, u = 1 + 0.35 * (1 - Math.exp(-e / 0.12));
    pin(c, "bg", f, 380, 350, x, y, k * u, k * u * sq, rot, a * (1 - sm((e - 0.22) / 0.28)));
  };
  const chips = (c, x, y, k, q, t, rot = 0) => {
    const e = t - q;
    if (e < 0 || e > 0.55) return;
    pin(c, "fa", 17 + e * 16, 380, 350, x, y + 120 * e * e, k * (1 + e), k * (1 + e), rot, 1 - sm((e - 0.3) / 0.25), "source-over");
  };
  const pour = (c, x, y, w, a) => {
    const im = X_("guang");
    if (a < 0.02 || !ok(im)) return;
    const y0 = MO[1] - 60, h = (y - y0) * 1.12;
    c.save();
    c.globalCompositeOperation = "screen";
    for (const [k, p] of [[1, 0.9], [0.45, 0.9], [1.9, 0.4]]) {
      c.globalAlpha = Math.min(1, a * p);
      c.drawImage(im, mix(MO[0], x, 0.75) - w * k / 2, y0, w * k, h);
    }
    c.restore();
  };
  const TOP = (i) => [MO[0] - 40 + 26 * (i * 37 % 5 - 2), MO[1] + 30];
  const LT = { A: 218, B: 279, C: 350 }, SEQ = [5, 6, 5, 7, 6, 8, 7, 6], HOLD = 0.46, leiF = (e) => e < -0.12 ? 0 : e < 0 ? 1 + Math.floor((e + 0.12) / 0.03) : e < HOLD ? SEQ[Math.min(7, Math.floor(e / HOLD * 8))] : 9 + Math.floor((e - HOLD) / 0.065);
  const leiAt = (c, k, f, A, B, kx, fl) => {
    const r = R1320LEI[k][f - 1], vx = 300 - LT[k], vy = 723, ky = Math.hypot(B[0] - A[0], B[1] - A[1]) / Math.hypot(vx, vy);
    c.translate(A[0], A[1]);
    c.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.PI / 2);
    c.scale((fl ? -1 : 1) * kx * ky, ky);
    c.rotate(-(Math.atan2(vy, vx) - Math.PI / 2));
    c.translate(-LT[k], -12);
    return r;
  };
  const lei = (c, k, A, B, q, t, kx = 1, o = {}) => {
    const f = leiF(t - q), im = X_("lei");
    if (f < 1 || f > 14 || !ok(im)) return;
    c.save();
    c.globalCompositeOperation = "screen";
    const r = leiAt(c, k, f, A, B, kx, o.flip), a0 = o.a == null ? 1 : o.a;
    c.globalAlpha = a0;
    c.drawImage(im, ...r);
    {
      const G = LU.of(c, f < 9 ? 1 : 0.6);
      if (G) G.drawImage(im, ...r);
    }
    if (f >= 5 && f <= 8) {
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = a0 * (f < 7 ? 0.75 : 0.45);
      c.drawImage(im, ...r);
    }
    c.restore();
  };
  const arc = (c, k, p, q, t, sd, a, w = 1) => {
    const im = X_("lei");
    if (!ok(im) || a < 0.03 || Math.hypot(q[0] - p[0], q[1] - p[1]) < 8) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = Math.min(1, a);
    const r = leiAt(c, k, [11, 10, 12, 11, 10][Math.floor(t * 15 + sd) % 5], p, q, w, sd & 1);
    c.drawImage(im, ...r);
    {
      const G = LU.of(c, 0.8);
      if (G) G.drawImage(im, ...r);
    }
    c.restore();
  };
  const crackle = (c, L, q, t, dur = 0.95) => {
    const e = t - q;
    if (e < 0.02 || e > dur) return;
    const a = 1 - sm((e - 0.35) / (dur - 0.35)), Q = L.Q;
    for (let j = 0; j < 7; j++) {
      const i0 = Math.floor((j * 5.3 + Math.floor(t * 7.5) * 3.7) % 34 + 1), i1 = Math.min(N - 1, i0 + 3 + j % 3);
      arc(c, "ACB"[j % 3], [Q[i0][0], Q[i0][1] - 18], [Q[i1][0], Q[i1][1] + 14], t, j, a * 0.85, 1.6);
    }
    for (let i = 0; i < 4; i++) if (t < BK_[i]) arc(c, "AC"[i & 1], KUN.hook(L, tie(i, t)), PR[i], t + 0.03 * i, i, a * 0.9, 0.9);
  };
  const TOPL = [MO[0] - 30, MO[1] + 16];
  const thunder = (c, t, L) => {
    for (const [q, f] of [[T.s1, 0], [T.s2, 1], [T.s3, 2]]) {
      const e = t - q;
      if (e < -0.14 || e > 0.92) continue;
      const Q = L.Q;
      if (f === 0) {
        lei(c, "C", [TOPL[0] + 60, TOPL[1]], [1530, 372], q + 0.05, t, 0.42, { a: 0.85, flip: 1 });
        lei(c, "A", [TOPL[0] - 110, TOPL[1] + 10], [952, 392], q + 0.09, t, 0.36, { a: 0.75 });
        lei(c, "B", TOPL, [1206, 408], q, t, 0.62);
      } else if (f === 1) {
        const b = [Q[16][0] + 6, Q[16][1] - 24];
        lei(c, "C", [TOPL[0] + 90, TOPL[1]], [1560, 380], q + 0.06, t, 0.42, { a: 0.8, flip: 1 });
        lei(c, "A", TOPL, b, q, t, 0.95);
        lei(c, "B", [TOPL[0] - 40, TOPL[1]], [b[0] + 10, b[1] - 4], q + 0.04, t, 0.4, { a: 0.6 });
      } else {
        const h = L.horns(), b = [(h[0][0] + h[1][0]) / 2 - 6, (h[0][1] + h[1][1]) / 2 + 40];
        lei(c, "A", [TOPL[0] - 130, TOPL[1]], [Q[17][0], Q[17][1] - 20], q + 0.05, t, 0.55, { a: 0.85 });
        lei(c, "C", [TOPL[0] + 120, TOPL[1]], [1690, 384], q + 0.1, t, 0.42, { a: 0.8, flip: 1 });
        lei(c, "B", TOPL, b, q, t, 1.25);
        lei(c, "A", [TOPL[0] + 30, TOPL[1]], b, q + 0.03, t, 0.8, { a: 0.7, flip: 1 });
      }
    }
  };
  const GD = curve(T.s1, 0, T.s2, 0.1, T.s3, 0.22, T.s3 + 2, 0.42, T.born - 0.25, 0.6, T.born, 2.4, T.born + 0.18, 2, T.born + 0.8, 0.55, T.roar - 0.1, 0.5, T.roar + 0.1, 1, T.roarE, 0.65, T.up, 0.5, T.k3, 0.7, T.go, 0.85, T.go + 0.3, 1, T.cut, 0.6), shine = (c, a) => {
    if (a < 0.03 || kit.low) return;
    LU.begin(c);
    for (let q = a; q > 0.02; q -= 1) LU.dragon(c, Math.min(1, q));
    LU.end(c, 1, true);
    const im = ZL.canvas();
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 0.84;
    c.drawImage(im, 0, 0, c.canvas.width, c.canvas.height);
    c.restore();
    LU.begin(c);
  }, THK = (t) => [T.s1, T.s2, T.s3].some((q) => t > q - 0.14 && t < q + 0.9);
  const GT = Array.from({ length: 30 }, (_, j) => {
    const s = 0.985 - j / 29 * 0.97;
    let i = 0;
    while (i < N - 1 && SN[i] < s) i++;
    return [whenAt(s), i];
  });
  const gather = (c, t, L) => {
    if (t < T.s1 || t > T.born + 0.6) return;
    for (let j = 0; j < 30; j++) {
      const e = t - GT[j][0] + 0.05;
      if (e < 0 || e > 0.6) continue;
      const Q = L.Q[GT[j][1]], v = j & 1, a = 1 - sm((e - 0.28) / 0.3), z = Q[2] / M;
      if (Q[1] > 470) continue;
      pin(c, "lo", 34 + e * 13, 240, 235, Q[0] + (v ? 12 : -10), Q[1] - 6 - 90 * e, 0.66 * z, 0.66 * z, (v - 0.5) * 0.9 + 0.5 * Math.sin(j * 2.1), a);
      if (j % 2) pin(c, "fa", 17 + e * 12, 380, 350, Q[0], Q[1] - 50 * e, 0.42 * z, 0.42 * z, j * 1.3, a, "source-over");
    }
  };
  const wallArt = (c, t) => {
    const b = X_("bi"), k = 0.433, x = 372 - 600 * k, y = 612 - 735 * k;
    if (!ok(b)) return;
    c.fillStyle = "rgba(8,14,30,.30)";
    c.beginPath();
    c.ellipse(366, 610, 250, 17, 0, 0, 7);
    c.fill();
    c.drawImage(b, x, y, 1200 * k, 760 * k);
    if (0) {
      SUO.chain(c, [x + 1192 * k, y + 722 * k], [948, 556], { w: 17, sag: 9, t: 0, vib: 0 });
      SUO.chain(c, [944, 558], [1002, 446], { w: 16, sag: 4, t: 0, vib: 0 });
    }
  };
  let mapT_ = () => {
  };
  const LU = /* @__PURE__ */ (() => {
    const W = 384, H = 216, mk = (w, h) => {
      const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), x = c.getContext("2d");
      x.imageSmoothingEnabled = true;
      x.imageSmoothingQuality = "high";
      return { c, x, w, h };
    }, COLD = [0, 0, "rgb(186,214,255)", "rgb(132,168,255)", "rgb(128,120,255)"], WARM = [0, 0, "rgb(255,226,176)", "rgb(255,204,132)", "rgb(255,186,110)"];
    let E = null, L = [], main = null, used = 0;
    const begin = (c) => {
      if (!E) {
        E = mk(W, H);
        for (let i = 1; i <= 5; i++) L.push([mk(W >> i, H >> i), mk(W >> i, H >> i)]);
        used = 1;
      }
      main = c;
      if (used) {
        E.x.setTransform(1, 0, 0, 1, 0, 0);
        E.x.globalCompositeOperation = "source-over";
        E.x.globalAlpha = 1;
        E.x.fillStyle = "#000";
        E.x.fillRect(0, 0, W, H);
      }
      used = 0;
    };
    const of = (c, a = 1) => {
      if (!E || c !== main || kit.low) return null;
      const M2 = c.getTransform(), q = W / main.canvas.width, g = E.x;
      g.setTransform(M2.a * q, M2.b * q, M2.c * q, M2.d * q, M2.e * q, M2.f * q);
      g.globalAlpha = clamp(c.globalAlpha * a, 0, 1);
      g.globalCompositeOperation = "lighter";
      used++;
      return g;
    };
    const dragon = (c, a) => {
      const im = ZL.canvas();
      if (!im || a < 0.02 || !E || c !== main || kit.low) return;
      const g = E.x;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = Math.min(1, a);
      g.drawImage(im, 0, 0, W, H);
      used++;
    };
    const end = (c, k, warm) => {
      if (!E || !used || k < 0.02 || kit.low) return;
      const T_ = warm ? WARM : COLD;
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
      const wt = [0.3, 0.42, 0.56, 0.66, 0.72];
      let up = null;
      for (let i = 4; i >= 0; i--) {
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
        if (T_[i]) {
          u.x.globalCompositeOperation = "multiply";
          u.x.fillStyle = T_[i];
          u.x.fillRect(0, 0, u.w, u.h);
        }
        up = u;
      }
      c.save();
      const w = c.canvas.width, h = c.canvas.height;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.globalCompositeOperation = "color-dodge";
      for (let q = k * (warm ? 0.62 : 0.34); q > 0.01; q -= 1) {
        c.globalAlpha = Math.min(1, q);
        c.drawImage(L[3][1].c, 0, 0, w, h);
      }
      c.globalCompositeOperation = "screen";
      for (let q = k * 0.62; q > 0.01; q -= 1) {
        c.globalAlpha = Math.min(1, q);
        c.drawImage(L[0][1].c, 0, 0, w, h);
      }
      c.restore();
    };
    return { begin, of, dragon, end };
  })();
  const goldLook = (t, lit, wl, shore, e) => {
    const w = tw(t);
    Z.jaw = t < T.born - 0.3 ? J.jaw : curve(T.born - 0.3, 0.1, T.born - 0.1, 0, T.born + 0.14, 0.95, T.born + 0.7, 0.1, T.roar - 0.06, 0.05, T.roar + 0.1, 1.12, T.roarE - 0.2, 1.02, T.roarE + 0.2, 0, T.k3 - 0.15, 0.1, T.k3, 0.95, T.b[0], 0.8, T.go - 0.05, 0.7, T.go + 0.1, 1, T.go + 1.2, 0.3)(t);
    Z.pw = curve(T.s1, 0.6, T.born, 1, T.born + 1, 0.7, T.roar, 1, T.roarE, 0.9, T.k3, 1, T.go + 0.3, 1)(t);
    const a = mix(0.74, 0.88, lit);
    Z.tint = [a, a * 0.99, a * 0.99];
    Z.rim = [0.13, 0.12, 0.11];
    Z.wat = [wl, 1, shore, 0];
    Z.wcol = [0.05, 0.25, 0.3];
    Z.wa = 0.6;
    Z.halo = curve(T.s1, 0.1, T.s3, 0.22, T.born, 0.5, T.born + 1, 0.38, T.roar, 0.5, T.go, 0.5)(t);
    Z.hair = 1.1;
    Z.flow = curve(T.s1, 0.3, T.born, 1.1, T.born + 1, 0.55, T.roar, 0.9, T.roarE, 0.65, T.k3, 1, T.go + 0.4, 0.9)(t);
    Z.horn = curve(T.born - 0.28, 0, T.born + 0.05, 2, T.born + 0.9, 0.75, T.roar - 0.2, 0.6, T.roar + 0.14, 0.8, T.roarE, 0.8, T.go, 1.2)(t);
    Z.wh = curve(T.born, 0.5, T.roar - 0.5, 0.7, T.roar - 0.1, 0.22, T.roar + 0.5, 0.3, T.roarE, 0.7, T.up, 0.5, T.go - 0.1, 0.3)(t);
    {
      const wd = curve(T.born, -0.4, T.born + 0.14, 1.2, T.born + 0.9, 0.2, T.roar - 0.1, 0, T.roar + 0.16, 1.7, T.roar + 0.7, 1.05, T.roarE, 0.8, T.up, 0)(t);
      if (t < T.born) Z.wind = J.wind;
      else if (t < T.up) Z.wind = [-86 * wd - 12 * wd * Math.sin(w * 2.1), -16 * Math.min(1, Math.abs(wd)) - 26 * wd];
      else {
        const v = curve(T.up, 0, T.k3, 1.4, T.k3 + 0.25, 0.2, T.b[0] + 0.08, 0.7, T.b[0] + 0.3, 0.2, T.b[1] + 0.08, 0.7, T.b[1] + 0.3, 0.2, T.b[2] + 0.08, 0.7, T.b[2] + 0.3, 0.2, T.go, 0.4, T.go + 0.1, 1, T.go + 0.4, 0.3)(t);
        Z.wind = [-10 * v, 70 * v];
      }
    }
    if (t < T.born) Z.legs = J.legs;
    else {
      const g = sm(e / 0.25), sp = curve(T.born, 0, T.born + 0.14, 1.5, T.born + 0.8, 0.5, T.roar - 0.1, -0.4, T.roar + 0.13, 1.6, T.roarE, 0.9, T.up - 0.1, -0.3, T.k3, 1.5, T.go, 1.3)(t), q = Math.sin(w * 1.5), q2 = Math.sin(w * 1.5 + 1.4);
      Z.legs = [mix(-0.26 * sp + 0.09 * q, 0.62 + 0.14 * Math.sin(e * 6), g), mix(0.2 * sp + 0.09 * q2, 0.66 + 0.14 * Math.sin(e * 6 + 2), g), mix(-0.16 * sp + 0.08 * q2, 0.55 + 0.15 * Math.sin(e * 6 + 1), g), mix(0.14 * sp + 0.08 * q, 0.55 + 0.15 * Math.sin(e * 6 + 3), g)];
    }
  };
  function cave(c, t) {
    NOW = t;
    const cm = CAM && CAM.at(t), away = t > T.cut, Qm = CAM && CAM.q, fl = FL(t), z = cm ? cm[2] : cz(t), view = [z, 640 - (cm ? cm[0] : cx(t)) * z, 360 - (cm ? cm[1] : cy(t)) * z + SHK(t)], base = (LU.begin(c), c.getTransform()), mapT = () => {
      c.setTransform(base);
      c.transform(z, 0, 0, z, view[1], view[2]);
    }, batT = () => {
      mapT();
      c.transform(S0, 0, 0, S0, X0, Y0);
    }, swapped = t >= T.born + 0.1 && !Qm;
    mapT_ = mapT;
    if (Qm && Qm.behind) {
      if (S.broke != null) S.whole();
    } else {
      S.broke = -99;
      S.fly = [];
    }
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.fillStyle = "#070d1c";
    c.fillRect(0, 0, 1280, 720);
    mapT();
    const pl_ = img("r1320lt/plate.webp");
    if (ok(pl_)) c.drawImage(pl_, 400, 0);
    if (CAM && CAM.q) {
      const q = img("r1320lt/plate_l.webp");
      if (ok(q)) {
        c.drawImage(q, 0, 0);
        c.save();
        c.scale(-1, 1);
        c.drawImage(q, -1, 0);
        c.restore();
      }
    }
    pool(c, tw(t));
    const dusk = curve(0, 0.2, T.still, 0.3, T.look, 0.4, T.rum, 0.46, T.s1, 0.8, T.s1 + 2, 0.92, T.k1, 1)(t), lit = Math.min(1, Math.max(fl * 5, 1 - dusk, curve(T.s2, 0, T.s2 + 0.8, 0.12, T.s3, 0.14, T.s3 + 2, 0.32, T.born - 0.2, 0.5, T.born, 0.9, T.born + 0.5, 0.5, T.roar, 0.36, T.roar + 0.12, 0.62, T.roarE, 0.44, T.k3, 0.42, T.go, 0.55, T.go + 0.1, 0.8, T.go + 0.6, 0.34, T.end, 0.22)(t), cm ? CAM.lit(t) : 0)), dk = mix(0.4, 1, lit), wr = curve(T.s3, 0, T.born, 0.5, T.end, 0.25)(t);
    c.setTransform(base);
    const tn = cm && CAM.tone ? CAM.tone(t) : 1, cc = (v) => Math.round(255 * mix(1, v, tn));
    c.globalCompositeOperation = "multiply";
    c.fillStyle = `rgb(${cc(mix(dk * 0.72, dk, wr + lit * 0.4))},${cc(mix(dk * 0.84, dk, wr * 0.8 + lit * 0.4))},${cc(Math.min(1, dk * 1.14))})`;
    c.fillRect(0, 0, 1280, 720);
    c.globalCompositeOperation = "source-over";
    const LQ_ = swapped ? Z : J, ku = Qm && Qm.spine ? 1 : t >= T.rise1 + 0.3 ? 1 : t <= T.rise0 ? 0 : kUp(t, 16), wl = view[2] + z * mix(429, Y0 + 556 * S0, ku), shore = view[2] + z * mix(458, 456, ku), amb = mix(0.6, 1, lit);
    WLM = (wl - view[2]) / z;
    WFM = mix(27, 44, ku);
    KU = ku;
    const lie = 1 - ku;
    mapT();
    waves(c, t);
    clouds(c, t);
    if (!Qm || !Qm.bare) for (const i of [0, 1]) pillar(c, i, t);
    if (!swapped) {
      J.step(t, Qm && Qm.spine || jSpine, TAU * tw(t) / ZL.TI);
      S.want = 0.11;
      S.step(tw(t));
    }
    J.lagK = Qm ? 1 : LAG(t);
    if (!Qm && t > T.s1 && t <= T.cut) {
      const e = t - T.go;
      Z.lagK = e < 0 ? LAG(t) : clamp(150 / (spd(e) * 0.21 + 1), 0.05, 1);
      Z.step(t, t < T.go ? jSpine : zSpine, TAU * tw(t) / ZL.TI);
    }
    if (Qm && Qm.behind) {
      mapT();
      Qm.behind(c, t, S);
    }
    const RG = !(Qm && Qm.bare) && t < T.go + 1.3;
    if (RG) {
      for (let i = 0; i < 4; i++) wrapAt(c, LQ_, i, t, false);
      for (const i of [0, 1]) chainOf(c, LQ_, i, t);
    }
    wets(c, t, LQ_.Q, false, lie);
    ices(c, t, false);
    if (!Qm) {
      for (const q of SLAP) if (t > q - 0.02 && t < q + 1.4) {
        if (!SLP) {
          SLP = Array.from({ length: N }, () => [0, 0, 1, 1]);
          lieSpine(SLAP[1], SLP);
        }
        const e = t - q, x = SLP[37][0], y = 452;
        splash(c, e * 17, x, y, 1.25);
        splash(c, (e - 0.06) * 15, x + 70, y + 6, 0.8);
        ring(c, 4 + e * 8, x, y + 2, 180 + 300 * (1 - Math.exp(-e / 0.5)), 0.9 * (1 - e / 1.4));
      }
    }
    const inW = t > T.rise0 + 0.4 || !!(Qm && Qm.spine), ra = (Qm && Qm.spine ? Qm.up(t) : sm((t - T.rise0 - 0.4) / 0.8) * (1 - 0.85 * sm(-lift(t) / 130))) * (1 - 0.45 * sm((t - T.go - 1.4) / 1.2)), wx = mix(X0 + 262 * S0, EN[0] - 20, sm((t - T.up + 0.4) / 0.4)), wy = Y0 + 560 * S0;
    if (inW) ring(c, tw(t) * 8, wx, wy, 620, 0.75 * ra * (1 - sm((t - T.cut) / 4)));
    {
      const e = t - T.born;
      if (e > -0.06 && e < 0.8) for (const [x, kx, ky, d] of [[1335, 1.55, 1.42, 0], [1335, -1.15, 1.75, 0.04]]) {
        const u = e - d;
        if (u > -0.05) pin(c, "au", 10.5 + (u + 0.05) * 22, 450, 505, x, 470, kx, ky, 0, (d ? 0.3 : 0.44) * sm((u + 0.05) / 0.06) * (1 - sm((u - 0.3) / 0.45)));
      }
      if (!Qm) for (const [q, kk] of [[T.k1 - 0.22, 0.55], [T.k2 - 0.24, 0.72], [T.up, 1]]) {
        const g = t - q;
        if (g > -0.4 && g < 0.56) {
          const f = g < -0.02 ? 8 + (g + 0.4) * 7.4 : Math.min(15.6, 11.2 + g * 22), a = sm((g + 0.4) / 0.18) * (1 - sm((g - 0.24) / 0.3)) * mix(0.75, 1, kk), v = g < -0.02;
          c.save();
          c.beginPath();
          c.rect(400, -1700, 2e3, 2154);
          c.clip();
          for (const id of ["wb", "wf"]) {
            pin(c, id, f, 312, 545, EN[0] - 2, EN[1] + (v ? 14 : 52), 1.95 * mix(0.8, 1, kk), (v ? 1.35 : 2) * kk, 0, a, "source-over");
            if (g > 0) pin(c, id, f, 312, 545, EN[0] - 10, EN[1] + 52, -1.5 * mix(0.8, 1, kk), 1.6 * kk, 0, a * 0.5, "source-over");
          }
          c.restore();
        }
      }
    }
    c.setTransform(base);
    const e_ = t - T.go;
    if (!swapped) {
      const pu = (t - T.pul0) / (T.pul1 - T.pul0), l = tw(t), F = fr(t), tn2 = !Qm && turning(t);
      J.run = pu > 0 && pu < 1.1 ? [mix(150, 2700, clamp(pu, 0, 1) ** 1.12), 0.5 * Math.min(1, pu * 7) * (1 - 0.35 * pu) * (1 - sm((pu - 0.9) / 0.2)), 230, 0] : [0, 0, 1, 0];
      J.jaw = curve(T.bite - 0.3, 0, T.bite - 0.16, 0.85, T.bite + 0.02, 0.8, T.bite + 0.1, 0, T.roll + 0.04, 0, T.roll + 0.12, 1.05, T.roll + 0.8, 0.25, T.rise0 + 0.6, 0.1, T.rise0 + 0.9, 0.75, T.rise1 + 0.3, 0.1, T.k1 - 0.2, 0.1, T.k1, 0.95, T.d1, 0.8, T.d1 + 0.4, 0.5, T.d1 + 0.9, 0.1, T.k2 - 0.2, 0.1, T.k2, 0.9, T.s2, 0.7, T.s2 + 0.08, 1.1, T.d2 + 0.2, 0.8, T.d2 + 0.9, 0.2, T.s3 - 0.1, 0.25, T.s3 + 0.08, 1.15, T.s3 + 0.9, 0.6, T.s3 + 1.6, 0.3, T.s3 + 2.4, 0.75, T.born - 0.5, 0.5, T.born - 0.15, 0.05, T.born + 0.12, 0.9)(t);
      J.pw = curve(0, 0.12, T.pul1, 0.3, T.still + 0.8, 0.05, T.rum, 0.08, T.s1, 0.1, T.s1 + 0.1, 0.7, T.k1, 0.6, T.s2, 0.8, T.s3, 0.8, T.born, 1)(t);
      if (Qm && Qm.jaw) J.jaw = Qm.jaw(t);
      if (Qm && Qm.pw) J.pw = Qm.pw(t);
      J.tint = [amb * 0.95, amb * 0.98, amb * 1.05];
      const rm = 0.1 + 1.3 * Math.min(1, fl);
      J.rim = [rm, rm * 1.2, rm * 1.7];
      J.wat = [wl, 1, shore, Qm && Qm.spine ? 0 : mix(ARC[10] + 40, 0, sm(((t >= T.rise1 + 0.3 ? 1 : t <= T.rise0 ? 0 : kUp(t, 3)) - 0.72) / 0.28))];
      J.wa = mix(0.92, 0.8, ku);
      J.wfd = lie > 0.02 ? mix(33 * z, 260, ku) : 260;
      J.wcol = [mix(0.16, 0.1, ku), mix(0.46, 0.42, ku), mix(0.6, 0.46, ku)];
      J.legH = [sm(lie * 1.6), sm(lie * 1.6), 0, 0];
      J.shade = lie > 0.04 ? { dx: -9 * z, dy: 17 * z, a: 0.46 * lie, y0: view[2] + z * 458 } : null;
      J.halo = 0.3 + 0.15 * sm((t - T.s2) / 2);
      J.legs = [0.1 * Math.sin(l * 1.5), -0.08 * Math.sin(l * 1.5 + 0.6), 0.07 * Math.sin(l * 1.4 + 2), 0.06 * Math.sin(l * 1.4 + 3)];
      J.hair = curve(T.roll, 1, T.s1 + 0.1, 1.4, T.k1, 1.1, T.s3, 1.3, T.born, 1.2)(t);
      J.flow = curve(T.s1, 0, T.s1 + 0.2, 0.5, T.k1, 0.3, T.s2, 0.5, T.s3, 0.6, T.born, 1)(t);
      J.horn = curve(T.s1, 0, T.s1 + 0.1, 0.8, T.s1 + 1, 0.2, T.s2, 0.4, T.s3, 0.8, T.born, 0.8)(t);
      {
        const wd = curve(T.k1 - 0.2, 0, T.k1, 1.5, T.k1 + 0.3, 0.2, T.d1 + 0.1, -1.3, T.d1 + 0.6, 0, T.k2 - 0.2, 0, T.k2, 1.5, T.k2 + 0.3, 0.2, T.d2 + 0.1, -1.3, T.d2 + 0.6, 0, T.s3, 0, T.s3 + 0.1, 0.9, T.s3 + 0.7, 0.1)(t);
        J.wind = [-20 * wd, 74 * wd];
      }
      J.ghost = 0;
      if (!tn2) {
        J.rv = [0, 1, 0, 0];
        J.draw(c, view);
      } else {
        const edge = 1.25 + 0.5 * Math.min(1, fl * 4);
        if (F < SL * 1.02) {
          goldLook(t, lit, wl, shore, e_);
          Z.rv = [F, 150, 2, edge];
          Z.ghost = 0;
          Z.run = [F, 0.9, 210, 0];
          Z.fade = 1;
          Z.draw(c, view);
          shine(c, GD(t));
        }
        J.rv = [F, 150, 1, edge * 0.9];
        J.run = [F, 0.7, 170, 0];
        J.draw(c, view);
      }
      if (ku > 0.9) mirror(c, wl, shore, curve(T.rise1, 0.1, T.s2, 0.22, T.born, 0.6)(t), t);
      mapT();
      S.halo(c, (Qm && Qm.spine && Qm.up ? Qm.up(t) : 1) * curve(0, 0.55, T.still, 0.5, T.still + 0.8, 0.22, T.rum, 0.3, T.s1, 0.7, T.s3, 0.85, T.s3 + 2.4, 0.5, T.born - 0.5, 0)(t));
    } else if (!away) {
      const e = t - T.go;
      goldLook(t, lit, wl, shore, e);
      Z.rv = [0, 1, 0, 0];
      Z.ghost = 0;
      Z.run = [0, 0, 1, 0];
      Z.fade = 1;
      if (e > 0.04 && W1) {
        mapT();
        c.save();
        c.beginPath();
        c.rect(400, -2600, 2e3, 2600 + EN[1] + 22);
        c.clip();
        const u = goU(e);
        for (let k = 0; k < 7; k++) {
          const q = u - 130 - k * 330, al = (k < 6 ? 1 : 0.5) * sm(e / 0.12) * (1 - sm((e - 1.5) / 0.9));
          if (q < 0) continue;
          const n = clamp(Math.floor(q / 26), 0, W1.length - 3), A = W1[n], B2 = W1[n + 2], rot = Math.atan2(B2[1] - A[1], B2[0] - A[0]);
          liu(c, e * 11 + k * 1.3, A[0], A[1], rot, 1.45, al * 0.95, k % 2);
        }
        c.restore();
        c.setTransform(base);
      }
      Z.draw(c, view);
      shine(c, GD(t));
      if (lift(t) > -120 || e > 0) mirror(c, wl, shore, 0.55, t);
    }
    if (lie > 0.03) {
      mapT();
      wets(c, t, LQ_.Q, true, lie);
    }
    if (RG) {
      mapT();
      for (let i = 0; i < 4; i++) wrapAt(c, LQ_, i, t, true);
    }
    mapT();
    if (inW) {
      c.save();
      c.beginPath();
      c.rect(wx - 400, wy - 6, 800, 110);
      c.clip();
      ring(c, tw(t) * 8 + 4, wx, wy, 620, 0.75 * ra * (1 - sm((t - T.cut) / 4)));
      c.restore();
    }
    if (!Qm) for (const [q, dx, dy, k, s] of [[T.s1 + 0.02, -120, 30, 2.6, 17], [T.s1 + 0.06, -250, 34, 1.6, 15], [T.s1 + 0.08, 30, 34, 1.7, 15], [T.k1 - 0.16, 0, 34, 1.7, 17], [T.d1 + 0.22, 0, 32, 3, 25], [T.d1 + 0.27, -170, 36, 1.8, 21], [T.d1 + 0.29, 170, 36, 1.8, 21], [T.k2 - 0.18, 0, 34, 2.2, 17], [T.d2 + 0.24, 0, 32, 3.2, 25], [T.d2 + 0.29, -190, 36, 1.9, 21], [T.d2 + 0.31, 190, 36, 1.9, 21], [T.d2 + 0.5, 40, 38, 1.4, 16]]) {
      const f = (t - q) * s;
      splash(c, f, EN[0] + dx, EN[1] + dy, k);
      if (t - q > 0 && t - q < 0.3) {
        c.globalCompositeOperation = "screen";
        splash(c, f, EN[0] + dx, EN[1] + dy, k);
        c.globalCompositeOperation = "source-over";
      }
    }
    {
      const e = t - T.up;
      {
        const im = img(CH + "vortex.webp"), al = sm((e + 0.62) / 0.35) * (1 - sm((e - 0.02) / 0.25));
        if (ok(im) && al > 0.01) {
          const W = 820 * curve(-0.62, 0.62, -0.08, 1, 0.15, 1.2)(e);
          c.save();
          c.beginPath();
          c.rect(400, -900, 2e3, 1358);
          c.clip();
          c.translate(EN[0] - 4, EN[1] + 22);
          c.scale(1, 0.27);
          c.rotate(-t * 2.6 - 5 * sm((e + 0.62) / 0.6));
          c.globalCompositeOperation = "screen";
          c.globalAlpha = al;
          c.drawImage(im, -W / 2, -W / 2, W, W);
          c.globalAlpha = al * 0.5;
          c.drawImage(im, -W / 2, -W / 2, W, W);
          c.restore();
        }
      }
      for (const [q, dx, dy, k, s] of [[0.02, 0, 30, 3.1, 20], [0.16, -150, 34, 1.7, 17], [0.18, 150, 34, 1.7, 17], [1.8, 6, 34, 2.6, 14], [1.98, -90, 36, 1.5, 15]]) {
        splash(c, (e - q) * s, EN[0] + dx, EN[1] + dy, k);
        if (e - q < 0.3) {
          c.globalCompositeOperation = "screen";
          splash(c, (e - q) * s, EN[0] + dx, EN[1] + dy, k);
          c.globalCompositeOperation = "source-over";
        }
      }
    }
    if (!Qm || !Qm.bare) {
      for (const i of [2, 3]) pillar(c, i, t);
      if (RG) for (const i of [2, 3]) chainOf(c, LQ_, i, t);
    }
    if (Qm && Qm.front) {
      mapT();
      Qm.front(c, t, S);
    }
    ices(c, t, true);
    if (!Qm) {
      mapT();
      thunder(c, t, LQ_);
      for (const [q, x, y] of [[T.s1, 1206, 410], [T.s1 + 0.05, 1530, 376], [T.s2 + 0.06, 1560, 384], [T.s3 + 0.1, 1690, 388]]) iceB(c, x, y, q === T.s1 ? 1.15 : 0.8, 0.36, q, t, 0, 0.8);
      for (const q of [T.s1, T.s2, T.s3]) if (t > q && t < q + 1) {
        c.save();
        if (q === T.s1) {
          c.beginPath();
          c.rect(400, -900, 2e3, 1340);
          c.clip();
        }
        crackle(c, LQ_, q, t);
        c.restore();
      }
    }
    mapT();
    if (!Qm) {
      gather(c, t, LQ_);
      for (const [k, i] of ORD.entries()) {
        const e = t - T.b[k];
        if (e > 0 && e < 1.5) {
          const A = PR[i], B = hookAt(i);
          c.save();
          c.translate(mix(A[0], B[0], 0.5) - 330, mix(A[1], B[1], 0.5) - 330 + e * 40);
          glow(c, "xf", 17 + e * 4.6, 1 - sm((e - 0.8) / 0.7));
          c.restore();
        }
      }
      batT();
      glow(c, "xf", bornF(t), 0.9);
    }
    mapT();
    if (!Qm) lins(c, t);
    {
      const e = t - T.go - 0.75;
      if (e > 0) {
        batT();
        c.translate(110, -40 + e * 52);
        glow(c, "xf", 11.5 + e * 5.6, 0.95 * sm(e / 0.3));
        mapT();
      }
    }
    c.save();
    if (kit.wall) kit.wall(c, t);
    (kit.wall || wallArt)(c, t);
    lamp(c, t);
    if (cm && CAM.under) CAM.under(c, t);
    if (!swapped && !(Qm && Qm.nopill)) pill(c, t);
    people(c, t);
    if (cm && CAM.over) CAM.over(c, t);
    c.restore();
    c.setTransform(base);
    if (!cm) LU.end(c, 1, !THK(t));
    snow(c, t, 0.8);
    gain(c, fl);
    bloom(c, 0.07 + 0.55 * Math.min(1, fl) + curve(T.s2, 0, T.s3, 0.06, T.born, 0.2, T.born + 1, 0.12, T.roar + 0.1, 0.18, T.go, 0.18, T.end, 0.12)(t));
    {
      const kp = (cm ? 0.85 : curve(T.look, 0.8, T.s1 - 0.15, 0.8, T.s1, 0.25, T.go, 0.25)(t)) * (1 - sm(fl * 6));
      if (kp > 0.03) {
        mapT();
        KEEP = 1;
        c.globalAlpha = kp;
        people(c, t);
        c.globalAlpha = 1;
        KEEP = 0;
      }
    }
    c.setTransform(base);
    if (t >= 0 && t < 0.6 && window.R1320SNAP) {
      c.globalAlpha = 1 - t / 0.6;
      c.fillStyle = "#000";
      c.fillRect(0, 0, 1280, 720);
      c.globalAlpha = 1;
    }
    if (!away) caption(c, t);
    c.restore();
    c.globalAlpha = 1;
  }
  const at_ = (q, a, b, f0, v) => (t) => t > q - a && t < q + b ? Math.max(f0, f0 + (t - q) * v) : 0, USE = [...[T.s1, T.s1 + 0.05, T.s2 + 0.06, T.s3 + 0.1].map((q) => [["bg"], at_(q, 0.3, 0.8, 12, 20)]), [["au"], (t) => t > T.born - 0.4 && t < T.born + 0.9 ? Math.max(9, 10.5 + (t - T.born + 0.05) * 22) : 0], ...[T.k1 - 0.22, T.k2 - 0.24, T.up].map((q) => [["wb", "wf"], (t) => t > q - 0.7 && t < q + 0.7 ? t < q - 0.02 ? Math.max(8, 8 + (t - q + 0.4) * 7.4) : Math.min(15.6, 11.2 + (t - q) * 22) : 0]), [["xf"], (t) => t > T.born ? bornF(t) : 0], [["xf"], (t) => t > T.go + 0.6 && t < T.go + 3 ? 11.5 + (t - T.go - 0.75) * 5.6 : 0], ...T.b.map((q) => [["xf"], (t) => t > q - 0.1 && t < q + 1.5 ? 17 + Math.max(0, t - q) * 4.6 : 0])];
  const need = (t) => {
    for (const k of ["fa", "lo"]) if (t > T.s1 - 0.2 && t < T.born + 0.8) for (let j = k === "lo" ? 34 : 17; j <= FX.F[k][1]; j++) want(k, j);
    for (const [ids, f] of USE) for (let d = 0; d < 0.3; d += 0.04) {
      const v = f(t + d);
      if (!v) continue;
      const i = Math.floor(v);
      for (const id of ids) for (const j of [i, i + 1]) if (j >= 1 && j <= FX.F[id][1]) want(id, j);
    }
    for (const k in FR) if (FR[k].b && Math.abs(t - FR[k].t) > 0.7) {
      FR[k].b.close && FR[k].b.close();
      delete FR[k];
    }
  };
  const pend = () => Object.values(FR).some((f) => !f.b && !f.bad);
  const LIST = ["r1320lt/plate.webp", "r1320lt/plate_l.webp", "walk8/yegx_walk8.webp", "walk8c/linxue.webp", "walk8c/yunting.webp", CH + "splash.webp", CH + "pil.webp", CH + "pilr.webp", CH + "vortex.webp", "r1305jiao/ch/bg2.webp", "r1305jiao/ql/zi.webp", "r1305jiao/ql/chain.webp", ...["yun", "shan_a", "shan_b", "deng", "huo", "dan", "bing", "lin", "liu", "tuan", "guang", "bi", "lei", "zha"].map((f) => "r1320lt/" + f + ".webp")];
  const loadAll = () => {
    ZL.preload("jiao");
    ZL.preload("long");
    SUO.load();
    KUN.load();
    loadBin();
    LIST.forEach((f) => img(f));
    ["low7", "det7", "pool7"].forEach((f) => img("r969/" + f + ".webp", "?v=11"));
  };
  const UPS = [], kit = { LAY, tailU, cavern, breath, upSpine, idle, toMap, mirrorPhase: (a, b) => {
    TWO += tw0(a) - tw0(b);
  }, S, PIL, EN, T, IM, img, ok, X_, CH, FX, FR, key, want, cell, film, glow, pin, pinT, strike, iceB, chips, pour, liu, gain, bloom, pop, tw, SHAPE, mixPose, mkTurn, pose0, snow, flame, LAMP, WHO, foot, caption, SAY, lei, arc, zha, tile, ring, splash, Z, J, cave: (c, t, cam) => {
    CAM = cam;
    try {
      cave(c, t);
    } finally {
      CAM = null;
    }
  }, add: (u) => UPS.push(u), now: (t) => {
    NOW = t;
  } };
  const upAt = (t) => UPS.find((u) => u.on(t)) || null;
  window.R1320S = window.LTA = { kit, FR, want, T, BEAT, cave, frame: (c, t) => {
    const u = upAt(t);
    u ? u.frame(c, t) : cave(c, t);
    if (!u && t < T.cut) UPS.forEach((v) => v.veil && v.veil(c, t));
  }, need: (t) => {
    need(t);
    UPS.forEach((u) => u.need && u.need(t));
  }, pend, free: () => {
    for (const k in FR) {
      const f = FR[k];
      if (f.b) try {
        f.b.close();
      } catch (e) {
      }
      delete FR[k];
    }
    BIN = null;
    for (const k in IM) delete IM[k];
    CV = DG = null;
    try {
      SUO.free();
    } catch (e) {
    }
    UPS.forEach((u) => u.free && u.free());
  }, load: () => {
    loadAll();
    UPS.forEach((u) => u.load && u.load());
  }, ready: () => !!BIN && ZL.ready("jiao") && ZL.ready("long") && SUO.ready() && KUN.ready() && Object.values(IM).every(ok), Z, J, S, tw, cam: (t) => [cx(t), cy(t), cz(t), SHK(t)], spineAt: (t) => {
    const u = upAt(t);
    if (u) return u.spineAt(t);
    if (t > T.cut) return null;
    const Q = pose0(), z = cz(t);
    (t < T.go ? jSpine : zSpine)(t, Q);
    return { id: t < T.born + 0.1 ? "j" : "z", Q, view: [z, 640 - cx(t) * z, 360 - cy(t) * z] };
  } };
})();
