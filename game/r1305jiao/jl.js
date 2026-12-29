(function() {
  "use strict";
  const R = window.R1305RIG;
  if (!R || window.JL) return;
  const DIR = "r1305jiao/ql/", VER = "?v=" + (window.JIAO_M && JIAO_M.v || "?v=1").split("=")[1], TAU = Math.PI * 2, N = 41, K = 0.4867, OX = 0, OY = 118.7, WL = 545, LAGS = 9, DL = 0.03;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }, mix = (a, b, t) => a + (b - a) * t;
  const P = R.P, ARC = [0];
  for (let i = 1; i < N; i++) ARC.push(ARC[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const SL = ARC[N - 1], SN = ARC.map((a) => a / SL);
  const tangs = (Q) => Q.map((q, i) => {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)];
    return Math.atan2(a[1] - b[1], a[0] - b[0]);
  });
  const TH0 = tangs(P), NOR = TH0.map((a) => [-Math.sin(a), Math.cos(a)]);
  function curve(...k) {
    const n = k.length / 2, x = [], y = [], h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      x.push(k[2 * i]);
      y.push(k[2 * i + 1]);
    }
    for (let i = 0; i < n - 1; i++) {
      h.push(x[i + 1] - x[i]);
      d.push((y[i + 1] - y[i]) / h[i]);
    }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) {
      const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
      m[i] = (a + b) / (a / d[i - 1] + b / d[i]);
    }
    return (t) => {
      if (t <= x[0]) return y[0];
      if (t >= x[n - 1]) return y[n - 1];
      let i = 0;
      while (t > x[i + 1]) i++;
      const u = (t - x[i]) / h[i], v = 1 - u;
      return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v;
    };
  }
  const S = (s) => s.split(" ").map((p) => p.split(",").map(Number)), P0 = [[1150, 356], [1085, 300], [1e3, 245], [900, 222], [800, 212], [710, 222], [640, 262], [600, 325], [610, 392], [665, 440], [735, 482], [775, 535], [755, 590], [690, 622], [600, 618], [510, 592], [420, 572], [330, 590], [262, 640], [228, 710], [252, 780], [320, 835], [410, 868], [500, 872], [580, 848], [665, 828], [750, 838], [815, 880], [832, 940], [800, 1e3], [725, 1040], [630, 1055], [530, 1050], [430, 1020], [330, 1e3], [235, 1025], [175, 1090], [175, 1160], [250, 1205], [360, 1205], [470, 1215]], D = (Q) => Q.map((q, i) => [q[0] - P0[i][0], q[1] - P0[i][1]]);
  const SHAPE = {
    back: D(S("1030,345 966,283 890,220 795,188 698,186 612,212 552,266 534,338 560,404 620,450 686,490 732,540 718,594 660,627 576,624 492,599 406,582 324,602 263,653 233,719 257,785 322,836 410,866 496,869 573,845 652,824 731,833 793,875 809,935 777,991 706,1031 615,1048 519,1043 424,1015 328,999 238,1027 180,1091 179,1160 250,1205 356,1207 466,1215")),
    lunge: D(S("1352,462 1286,404 1204,344 1106,300 1002,274 896,262 794,272 706,308 652,366 652,436 698,494 742,546 738,604 680,641 594,642 503,613 414,590 323,603 250,650 212,718 233,790 302,846 394,881 487,887 572,862 660,841 750,849 822,891 844,955 813,1018 739,1061 641,1078 539,1072 436,1042 331,1019 231,1043 168,1107 167,1179 244,1225 357,1225 470,1233")),
    up: D(S("1122,250 1050,203 960,162 862,146 764,154 682,186 622,240 594,312 610,386 668,437 738,480 778,534 758,590 692,623 602,619 512,593 422,572 332,589 264,638 230,708 253,779 321,835 411,868 501,872 581,848 666,828 751,838 816,880 833,940 801,1000 726,1040 631,1055 531,1050 431,1020 331,1000 236,1025 176,1090 176,1160 251,1205 361,1205 471,1215")),
    // 昂首：脖子立起来，头仰着往后收
    rear: D(S("1006,122 928,112 838,116 742,132 656,164 592,214 558,284 556,358 592,424 656,470 722,510 764,558 744,610 682,638 594,630 506,602 418,580 330,598 264,648 230,716 252,786 320,840 410,872 500,876 580,852 664,832 748,841 812,883 829,942 797,1001 722,1041 628,1056 528,1051 429,1021 330,1001 235,1026 175,1091 175,1161 250,1206 360,1206 470,1216")),
    // 往下一点：头从最高处劈下来，下巴压低
    nod: D(S("1246,486 1196,414 1122,346 1030,292 930,256 828,244 730,262 658,312 628,376 654,440 712,490 754,540 742,598 682,632 594,630 504,602 415,581 325,597 256,645 221,714 244,785 313,841 403,875 494,880 576,856 662,835 748,844 816,886 834,946 803,1006 729,1046 633,1062 533,1056 432,1026 330,1005 234,1030 173,1095 173,1166 249,1211 360,1211 471,1221")),
    // 挨打：胸口凹进去，头被带开
    hurt: D(S("1046,250 988,190 906,150 808,146 716,170 640,218 588,284 568,356 588,420 634,462 688,500 722,548 704,600 646,630 562,626 476,598 390,578 306,598 244,650 212,720 236,790 306,844 396,876 486,880 566,856 650,835 734,844 798,886 814,946 782,1004 708,1044 614,1059 515,1053 417,1023 318,1003 224,1028 166,1093 166,1162 242,1207 352,1207 462,1217")),
    tailUp: D(S("1150,356 1085,300 1000,245 900,222 800,212 710,222 640,262 600,325 610,392 665,440 735,482 775,535 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 888,978 973,984 1062,948 1132,876 1178,782 1202,683 1213,585 1213,497 1204,427 1177,344 1116,253 1028,185")),
    tailHit: D(S("1150,356 1085,300 1000,245 900,222 800,212 710,222 640,262 600,325 610,392 665,440 735,482 775,535 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 876,992 953,1027 1049,1037 1149,1037 1253,1031 1355,1024 1453,1021 1542,1024 1611,1031 1697,1046 1805,1069 1912,1096")),
    tailL: D(S("1150,356 1085,300 1000,245 900,222 800,212 710,222 640,262 600,325 610,392 665,440 735,482 775,535 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 816,1006 750,1061 658,1086 557,1089 454,1078 356,1050 274,995 230,918 220,849 229,762 263,658 319,562")),
    tailR: D(S("1150,356 1085,300 1000,245 900,222 800,212 710,222 640,262 600,325 610,392 665,440 735,482 775,535 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 864,1000 934,1048 1028,1071 1128,1078 1232,1078 1334,1071 1431,1057 1518,1039 1585,1022 1671,1004 1780,988 1890,981")),
    slump: D(S("1466,1002 1386,972 1290,944 1190,922 1092,906 1002,898 926,874 872,824 838,766 800,704 768,650 748,612 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 800,1000 725,1040 630,1055 530,1050 430,1020 330,1000 235,1025 175,1090 175,1160 250,1205 360,1205 470,1215")),
    slumpLift: D(S("1424,850 1348,836 1256,852 1166,886 1076,908 990,906 916,880 866,828 834,768 798,706 768,650 748,612 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 800,1000 725,1040 630,1055 530,1050 430,1020 330,1000 235,1025 175,1090 175,1160 250,1205 360,1205 470,1215")),
    gore: D(S("1392,664 1330,592 1252,520 1160,466 1058,432 968,424 890,440 826,470 772,502 742,534 748,560 770,576 755,590 690,622 600,618 510,592 420,572 330,590 262,640 228,710 252,780 320,835 410,868 500,872 580,848 665,828 750,838 815,880 832,940 800,1000 725,1040 630,1055 530,1050 430,1020 330,1000 235,1025 175,1090 175,1160 250,1205 360,1205 470,1215")),
    // 压低从左扫起：头探到左下
    sweepL: D(S("1010,640 950,566 896,486 836,410 764,350 684,316 612,326 564,378 570,440 624,484 690,520 734,566 722,618 664,646 578,642 490,614 402,592 316,606 250,654 218,722 240,792 310,846 400,880 490,885 571,861 657,840 743,849 808,891 826,950 794,1010 720,1050 625,1065 526,1059 427,1029 328,1008 234,1033 175,1097 175,1167 250,1212 360,1212 471,1222")),
    sweepR: D(S("1420,420 1346,372 1258,328 1158,300 1052,286 946,284 844,300 756,336 696,392 688,458 728,512 768,560 760,616 702,652 616,652 524,624 432,598 340,608 264,654 224,722 244,794 312,850 402,885 494,891 578,866 666,845 754,853 826,895 847,959 815,1022 741,1065 643,1081 541,1075 438,1045 333,1022 232,1046 169,1110 168,1182 246,1228 359,1228 472,1236"))
  };
  const tailAlong = (T, k = 1) => {
    const pts = [];
    for (let i = 0; i < T.length - 1; i++) {
      const a = T[Math.max(0, i - 1)], b = T[i], c = T[i + 1], d = T[Math.min(T.length - 1, i + 2)];
      for (let j = 0; j < 12; j++) {
        const t = j / 12, f = (p, q, r, z) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - z) * t * t + (3 * q - p - 3 * r + z) * t * t * t);
        pts.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
      }
    }
    pts.push(T[T.length - 1]);
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const at = (u) => {
      if (u >= L[L.length - 1]) {
        const a = pts[pts.length - 2], b = pts[pts.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = u - L[L.length - 1];
        return [b[0] + (b[0] - a[0]) / l * e, b[1] + (b[1] - a[1]) / l * e];
      }
      let j = 1;
      while (L[j] < u) j++;
      const q = (u - L[j - 1]) / (L[j] - L[j - 1] || 1);
      return [mix(pts[j - 1][0], pts[j][0], q), mix(pts[j - 1][1], pts[j][1], q)];
    };
    return P.map((p, i) => {
      if (i < 27) return [0, 0];
      const q = at((ARC[i] - ARC[27]) * k);
      return [q[0] - p[0], q[1] - p[1]];
    });
  }, T0 = [P[27][0], P[27][1]];
  SHAPE.t1 = tailAlong([T0, [890, 1010], [985, 1010], [1060, 930], [1090, 800], [1130, 690], [1210, 640]]);
  SHAPE.t2 = tailAlong([T0, [900, 1025], [1010, 1015], [1090, 905], [1112, 740], [1092, 560], [1030, 390], [930, 270], [800, 230]], 1.06);
  SHAPE.t3 = tailAlong([T0, [900, 1025], [1e3, 1010], [1070, 900], [1105, 740], [1190, 590], [1340, 500], [1520, 510], [1690, 620], [1790, 780]], 1.14);
  SHAPE.t4 = tailAlong([T0, [905, 1035], [1040, 1070], [1200, 1050], [1370, 1012], [1540, 1006], [1740, 1040], [1960, 1080]], 1.22);
  SHAPE.t5 = tailAlong([T0, [900, 1025], [1e3, 1012], [1085, 930], [1135, 800], [1200, 670], [1310, 590], [1440, 590], [1545, 680], [1590, 800]]);
  SHAPE.t6 = tailAlong([T0, [905, 1035], [1030, 1060], [1155, 1030], [1275, 945], [1400, 890], [1520, 915], [1600, 1010], [1640, 1130]]);
  const TI = 3.2;
  const UP = curve(0, 0, 2.6, 0, 3.45, 1, 3.95, 0.84, 4.45, 1.04, 4.78, 0.1, 5, 0, 6.2, 0), TU = 6.2;
  function idle(t, amp, Q) {
    const ph = TAU * t / TI;
    for (let i = 0; i < N; i++) {
      const s = SN[i], a = (11 + 22 * sm(s / 0.35) + 8 * sm((s - 0.6) / 0.3)) * amp * Math.sin(ph - TAU * SL * s / 1650), hd = (1 - sm(s / 0.3)) * amp, w2 = sm((s - 0.69) / 0.2), b = w2 * (32 + 52 * sm((s - 0.78) / 0.22)) * Math.sin(ph * 1.8 - TAU * SL * s / 820);
      Q[i][0] = P[i][0] + NOR[i][0] * (a + b) + hd * 13 * Math.sin(ph + 0.6);
      Q[i][1] = P[i][1] + NOR[i][1] * (a + b) + hd * 21 * Math.sin(ph - 0.4) + 5 * Math.sin(ph * 0.5);
    }
    const u = UP((t % TU + TU) % TU);
    if (!idle.off) {
      const n0 = 31;
      let px = Q[n0][0], py = Q[n0][1], ang = 0;
      const O = Q.map((q) => [q[0], q[1]]);
      for (let i = n0 + 1; i < N; i++) {
        ang += (u * 0.36 * (1 - 0.35 * sm((i - 37) / 3)) + (1 - 0.6 * u) * 0.062 * Math.sin(ph * 0.9 - (i - n0) * 0.3)) * sm((i - n0) / 4);
        const dx = O[i][0] - O[i - 1][0], dy = O[i][1] - O[i - 1][1], c = Math.cos(ang), s = Math.sin(ang);
        px += dx * c - dy * s;
        py += dx * s + dy * c;
        Q[i][0] = px;
        Q[i][1] = py;
      }
    }
    return Q;
  }
  const MOVES = {
    // —— 寒蛟自己的 ——
    bite: {
      dur: 1.6,
      amp: curve(0, 1, 0.2, 0.3, 1, 0.3, 1.6, 1),
      jaw: curve(0, 0, 0.22, 0.1, 0.42, 1, 0.56, 1, 0.63, 0, 0.8, 0.06, 1.1, 0),
      pw: curve(0, 0.12, 0.4, 0.7, 0.6, 1, 0.9, 0.5, 1.5, 0.12),
      shake: [0.63, 0.82],
      s: [["back", curve(0, 0, 0.2, 0.75, 0.36, 1, 0.46, 0.4, 0.54, 0), 0.05], ["lunge", curve(0.36, 0, 0.5, 0.7, 0.6, 1.32, 0.7, 1.26, 0.86, 1.2), 0.07, curve(0.86, 1, 1.1, 0.42, 1.42, 0), -0.15], ["nod", curve(0.44, 0, 0.6, 0.34, 0.72, 0.3, 0.9, 0), 0.05]]
    },
    breath: {
      dur: 2.75,
      amp: curve(0, 1, 0.3, 0.25, 2.1, 0.25, 2.75, 1),
      jaw: curve(0, 0, 0.12, 0, 0.45, 0.22, 0.58, 0.35, 0.7, 1, 1.6, 1, 1.92, 0),
      pw: curve(0, 0.12, 0.5, 0.8, 0.74, 1, 1.6, 0.9, 2.3, 0.12),
      shake: [0.74, 1.66],
      s: [["back", curve(0, 0, 0.16, 0.25, 0.42, 0.92, 0.56, 1, 0.66, 0.3, 0.72, 0), 0.054], ["lunge", curve(0, 0, 0.55, 0, 0.6, 0.1, 0.7, 0.86, 0.76, 1.05, 0.86, 1, 1.66, 1), 0.09, curve(1.66, 1, 1.78, 0.38, 1.9, 0), -0.16], ["up", curve(1.62, 0, 1.86, 0.6, 1.98, 0.66, 2.16, 0.4, 2.46, 0.06, 2.7, 0), -0.16]]
    },
    // 尾巴往左拉满 → 贴着潭底一把扫到右边，整潭水出去 → 慢慢收回来
    tide: {
      dur: 3.1,
      amp: curve(0, 1, 0.25, 0.25, 1.6, 0.2, 3.1, 1),
      jaw: curve(0, 0, 0.3, 0.1, 0.55, 0.8, 0.9, 0.9, 1.2, 0.2, 1.5, 0),
      pw: curve(0, 0.12, 0.5, 0.8, 0.8, 1, 1.4, 0.6, 2.6, 0.12),
      s: [["tailL", curve(0, 0, 0.2, 0.55, 0.44, 1.04, 0.54, 1, 0.74, 0), 0], ["tailR", curve(0.52, 0, 0.74, 0.8, 0.9, 1.06, 1.05, 1), 0, curve(1.05, 1, 1.7, 0.55, 2.7, 0), -0.1], ["sweepL", curve(0, 0, 0.3, 0.5, 0.5, 0.62, 0.74, 0.1, 0.86, 0), 0.05], ["lunge", curve(0.56, 0, 0.84, 0.62, 1, 0.7, 1.2, 0.5, 1.7, 0), 0.06]]
    },
    // 尾巴像蝎子一样高高翘起来，照着岸上拍下去
    slam: {
      dur: 2.1,
      amp: curve(0, 1, 0.2, 0.25, 1.1, 0.2, 2.1, 1),
      jaw: curve(0, 0, 0.3, 0.1, 0.55, 0.7, 0.8, 0.8, 1.05, 0),
      pw: curve(0, 0.12, 0.35, 0.8, 0.65, 1, 1, 0.5, 1.7, 0.12),
      big: curve(0.06, 0, 0.3, 0.5, 0.62, 0.9, 0.86, 1.25, 1.15, 1.1, 1.75, 0),
      air: curve(0, 0, 0.06, 0, 0.16, 1, 1.5, 1, 1.85, 0),
      s: [["t1", curve(0.02, 0, 0.14, 0.72, 0.2, 0.8, 0.28, 0.42, 0.38, 0), 0], ["t2", curve(0.12, 0, 0.2, 0.2, 0.28, 0.58, 0.38, 1, 0.58, 1.02, 0.66, 0.74, 0.76, 0.12, 0.82, 0), 0], ["t5", curve(0.58, 0, 0.66, 0.26, 0.76, 0.88, 0.82, 0.86, 0.9, 0.3, 0.97, 0), 0], ["t6", curve(0.76, 0, 0.82, 0.14, 0.9, 0.72, 0.96, 1.02, 1.04, 1, 1.22, 1), 0, curve(1.22, 1, 1.46, 0.5, 1.9, 0), -0.05], ["back", curve(0, 0, 0.22, 0.6, 0.46, 0.8, 0.62, 0.1, 0.7, 0), 0.05], ["nod", curve(0.5, 0, 0.66, 0.5, 0.8, 0.44, 1.3, 0), 0.05]]
    },
    // 三口连着咬
    triple: {
      dur: 2.35,
      amp: curve(0, 1, 0.15, 0.15, 1.8, 0.15, 2.35, 1),
      jaw: curve(0, 0, 0.12, 0.6, 0.24, 1, 0.33, 0, 0.44, 0.5, 0.62, 1, 0.74, 0, 0.86, 0.6, 1.02, 1, 1.18, 0, 1.4, 0.2, 1.8, 0),
      pw: curve(0, 0.3, 0.3, 1, 1.4, 1, 2.2, 0.3),
      shake: [1.16, 1.4],
      s: [["back", curve(0, 0, 0.1, 0.6, 0.17, 0.3, 0.22, 0), 0.04], ["lunge", curve(0.14, 0, 0.28, 1.2, 0.36, 1.1, 0.5, 0), 0.05], ["sweepL", curve(0.38, 0, 0.54, 0.75, 0.6, 0.6, 0.7, 0), 0.05], ["sweepR", curve(0.56, 0, 0.7, 1.12, 0.8, 1, 0.92, 0), 0.04], ["rear", curve(0.8, 0, 0.95, 0.72, 1.02, 0.6, 1.12, 0), 0.05], ["gore", curve(1, 0, 1.14, 1.12, 1.26, 1.08, 1.4, 1), 0.05, curve(1.4, 1, 1.7, 0.4, 2.1, 0), -0.14]]
    },
    // 冰河吐息：先仰头聚气，再一口轰出去，压着打很久
    river: {
      dur: 3,
      amp: curve(0, 1, 0.3, 0.2, 2.3, 0.2, 3, 1),
      jaw: curve(0, 0, 0.2, 0.3, 0.5, 0.5, 0.78, 0.55, 0.88, 1, 1.72, 1, 2, 0),
      pw: curve(0, 0.3, 0.6, 1, 1.75, 1, 2.6, 0.3),
      shake: [0.9, 1.74],
      s: [["back", curve(0, 0, 0.2, 0.4, 0.6, 1.15, 0.78, 1.3, 0.86, 0.3, 0.92, 0), 0.05], ["lunge", curve(0.78, 0, 0.88, 0.8, 0.98, 1.28, 1.15, 1.16, 1.74, 1.2), 0.08, curve(1.74, 1, 1.98, 0.4, 2.4, 0), -0.16]]
    },
    // 冰河吐息（12-25 重摆）：吸满 → 探出去，光柱先从上压到脚下，再抬起来扫回去 → 收
    he: {
      dur: 4.6,
      amp: curve(0, 1, 0.3, 0.2, 3.6, 0.2, 4.6, 1),
      jaw: curve(0, 0, 0.2, 0.3, 0.5, 0.5, 0.84, 0.55, 0.96, 1, 3.24, 1, 3.5, 0),
      pw: curve(0, 0.3, 0.6, 1, 3.2, 1, 4.1, 0.3),
      shake: [1, 3.2],
      s: [["back", curve(0, 0, 0.2, 0.4, 0.6, 1.1, 0.84, 1.25, 0.93, 0.3, 0.99, 0), 0.05], ["lunge", curve(0.84, 0, 0.95, 0.8, 1.04, 1.2, 1.2, 1.08, 3.2, 1), 0.08, curve(3.2, 1, 3.46, 0.4, 4, 0), -0.16], ["nod", curve(1.1, 0, 1.6, 0.2, 2.05, 0.38, 2.4, 0.36, 3, 0.04, 3.2, 0), 0.06]]
    },
    // 仰天一啸，往下一顿，冰棘破石
    spike: {
      dur: 2.7,
      amp: curve(0, 1, 0.3, 0.2, 1.9, 0.2, 2.7, 1),
      jaw: curve(0, 0, 0.2, 0.2, 0.4, 1, 0.7, 1, 0.86, 0.4, 1.5, 0.3, 1.9, 0),
      pw: curve(0, 0.3, 0.5, 1, 1.5, 1, 2.4, 0.3),
      shake: [0.4, 0.7],
      s: [["rear", curve(0, 0, 0.22, 0.5, 0.46, 1.2, 0.66, 1.24, 0.78, 0.1, 0.84, 0), 0.05], ["nod", curve(0.68, 0, 0.8, 1.1, 0.88, 1.3, 1.02, 1.16, 1.5, 1.1), 0.06, curve(1.5, 1, 1.8, 0.4, 2.25, 0), -0.16]]
    },
    // 角芒：蓄光（仰着）→ 低头一顶
    horns: {
      dur: 3,
      amp: curve(0, 1, 0.4, 0.25, 2.2, 0.25, 3, 1),
      jaw: curve(0, 0, 1.2, 0, 1.34, 0.55, 1.7, 0.6, 2.1, 0),
      pw: curve(0, 0.12, 0.7, 0.8, 1.2, 1, 1.9, 1, 2.7, 0.12),
      shake: [1.4, 1.75],
      s: [["back", curve(0, 0, 0.3, 0.6, 0.8, 0.95, 1.16, 1.18, 1.24, 0.4, 1.32, 0), 0.05], ["gore", curve(1.18, 0, 1.3, 0.9, 1.38, 1.22, 1.5, 1.12, 1.8, 1.1), 0.06, curve(1.8, 1, 2.1, 0.4, 2.6, 0), -0.16]]
    },
    // 寒齿起头：慢慢把头低下去，盯着水面
    gaze: { dur: 9, amp: curve(0, 1, 1, 0.6, 8, 0.6, 9, 1), jaw: curve(0, 0, 0.5, 0.12, 2.4, 0.1, 3, 0), pw: curve(0, 0.12, 0.8, 0.7, 8, 0.7, 9, 0.12), s: [["nod", curve(0, 0, 1.1, 0.5, 2.2, 0.72, 8.2, 0.72, 9, 0), -0.08], ["lunge", curve(0, 0, 1.4, 0.22, 8.2, 0.24, 9, 0), 0.05]] },
    // 角芒（新）：说着话慢慢昂起来，两只角把光吸满，定住一拍，三格之内连头带身子劈出去
    cleave: {
      dur: 5.4,
      amp: curve(0, 1, 1, 0.7, 2.6, 0.15, 2.95, 0.02, 3.3, 0.1, 5.4, 1),
      jaw: curve(0, 0, 2.94, 0, 3.02, 1, 3.5, 0.9, 4, 0),
      pw: curve(0, 0.12, 1.2, 0.5, 2.7, 1, 3.9, 1, 5, 0.12),
      s: [["back", curve(0, 0, 0.9, 0.4, 2, 0.95, 2.9, 1.24, 3, 1.2, 3.07, 0.3, 3.12, 0), 0.03], ["rear", curve(0.8, 0, 2.2, 0.26, 2.9, 0.36, 3, 0.3, 3.08, 0), 0.03], ["gore", curve(3, 0, 3.08, 0.9, 3.14, 1.42, 3.3, 1.3, 3.9, 1.22), 0.03, curve(3.9, 1, 4.4, 0.38, 5.1, 0), -0.16]]
    },
    // 双角裂渊：吸光、昂首、停一拍，再劈下来
    abyss: {
      dur: 4.2,
      amp: curve(0, 1, 0.4, 0.3, 3.2, 0.3, 4.2, 1),
      jaw: curve(0, 0, 0.5, 0.3, 0.9, 1, 1.5, 1, 1.75, 0.3, 1.9, 1, 2.5, 0.8, 3, 0),
      pw: curve(0, 0.3, 0.8, 1, 2.8, 1, 3.8, 0.3),
      shake: [0.9, 1.5],
      s: [["back", curve(0, 0, 0.3, 0.7, 0.55, 0.4, 0.7, 0), 0.05], ["rear", curve(0.4, 0, 0.9, 1.05, 1.3, 1.25, 1.66, 1.4, 1.78, 0.3, 1.86, 0), 0.06], ["gore", curve(1.72, 0, 1.84, 1.1, 1.92, 1.42, 2.08, 1.3, 2.6, 1.26), 0.05, curve(2.6, 1, 3, 0.4, 3.6, 0), -0.16]]
    },
    // 挣链子：左扯、右扯、往前拽、被拉回来
    thrash: {
      dur: 2.5,
      amp: curve(0, 1, 0.1, 0.2, 2.2, 0.3, 2.5, 1),
      jaw: curve(0, 0, 0.1, 0.6, 0.3, 0.3, 0.5, 1, 0.8, 0.5, 1, 1, 1.5, 1, 1.8, 0.3, 2.2, 0),
      pw: curve(0, 0.2, 0.5, 0.8, 1.2, 1, 2.2, 0.3),
      shake: [1, 1.5],
      s: [["sweepL", curve(0, 0, 0.16, 0.7, 0.26, 0.75, 0.4, 0), 0.03], ["sweepR", curve(0.28, 0, 0.46, 0.85, 0.54, 0.8, 0.68, 0), 0.03], ["back", curve(0.56, 0, 0.72, 0.9, 0.8, 0.85, 0.92, 0), 0.03], ["lunge", curve(0.82, 0, 1, 1.35, 1.12, 1.2, 1.5, 1.32, 1.62, 0.4, 1.72, 0), 0.05], ["hurt", curve(1.56, 0, 1.7, 1.05, 1.84, 0.6, 2.2, 0), 0.02]]
    },
    tug: { dur: 1.1, amp: curve(0, 1, 0.1, 0.5, 1.1, 1), jaw: curve(0, 0, 0.14, 0.5, 0.4, 0.2, 0.6, 0), pw: curve(0, 0.3, 0.2, 0.8, 0.8, 0.3), s: [["sweepR", curve(0, 0, 0.14, 0.55, 0.22, 0.5, 0.4, 0), 0.04], ["hurt", curve(0.26, 0, 0.4, 0.5, 0.55, 0.2, 0.8, 0), 0.02]] },
    // 倒下：最后仰头一声，整条身子塌到石台上（不自动起来）
    fall: {
      dur: 1e9,
      amp: curve(0, 1, 0.2, 0.4, 1.4, 0.2, 2.2, 0.35),
      jaw: curve(0, 0, 0.2, 1, 0.8, 1, 1.15, 0.4, 1.4, 0.3, 1.7, 0.05, 2.4, 0.05),
      pw: curve(0, 0.5, 0.5, 0.9, 1.2, 0.3, 2, 0.04),
      shake: [0.25, 0.8],
      s: [["rear", curve(0, 0, 0.3, 1, 0.8, 1.1, 1, 0.6, 1.2, 0), 0.05], ["slump", curve(0.86, 0, 1.1, 0.55, 1.3, 1.04, 1.42, 0.97, 1.56, 1.01, 1.7, 1), 0.02]]
    },
    lift: { dur: 1e9, amp: () => 0.35, jaw: curve(0, 0.05, 0.5, 0.25, 1, 0.12), pw: curve(0, 0.04, 0.6, 0.3), s: [["slump", curve(0, 1, 0.6, 0.4, 1, 0), 0.02], ["slumpLift", curve(0.1, 0, 0.7, 0.7, 1.1, 1), 0.02]] },
    beam: {
      dur: 2.75,
      amp: curve(0, 1, 0.3, 0.25, 2.1, 0.25, 2.75, 1),
      jaw: curve(0, 0, 0.12, 0, 0.45, 0.22, 0.58, 0.35, 0.7, 1, 1.5, 1, 1.86, 0),
      pw: curve(0, 0.12, 0.5, 0.8, 0.74, 1, 1.5, 0.9, 2.3, 0.12),
      shake: [0.74, 1.58],
      s: [["back", curve(0, 0, 0.16, 0.25, 0.42, 0.92, 0.56, 1, 0.66, 0.3, 0.72, 0), 0.054], ["lunge", curve(0, 0, 0.55, 0, 0.6, 0.1, 0.7, 0.86, 0.76, 1.05, 0.86, 1, 1.58, 1), 0.09, curve(1.58, 1, 1.7, 0.38, 1.82, 0), -0.16], ["up", curve(1.56, 0, 1.8, 0.92, 1.92, 1, 2.1, 0.62, 2.42, 0.1, 2.7, 0), -0.16]]
    },
    // 寒息（12-25 重摆）：往后一收 → 探出去张口 → 头慢慢压低，光柱跟着从上扫到下 → 收
    xi: {
      dur: 3.9,
      amp: curve(0, 1, 0.3, 0.25, 3.1, 0.25, 3.9, 1),
      jaw: curve(0, 0, 0.12, 0, 0.45, 0.22, 0.62, 0.35, 0.76, 1, 2.62, 1, 2.9, 0),
      pw: curve(0, 0.12, 0.5, 0.8, 0.78, 1, 2.6, 0.95, 3.4, 0.12),
      shake: [0.8, 2.6],
      s: [["back", curve(0, 0, 0.16, 0.25, 0.42, 0.92, 0.6, 1, 0.7, 0.3, 0.76, 0), 0.054], ["lunge", curve(0, 0, 0.6, 0, 0.65, 0.1, 0.75, 0.86, 0.82, 1.02, 0.95, 0.94, 2.6, 0.9), 0.09, curve(2.6, 1, 2.8, 0.42, 3.2, 0), -0.16], ["nod", curve(0.95, 0, 1.6, 0.12, 2.3, 0.3, 2.6, 0.3), 0.07, curve(2.6, 1, 2.8, 0.4, 3.1, 0), -0.16]]
    },
    // 角芒（12-25 重摆）：昂着头，两只角聚电 → 低头一顶，角对着三个人，连劈三下，每一下头往前顶一顶 → 收
    lei: {
      dur: 4.4,
      amp: curve(0, 1, 0.4, 0.25, 3.6, 0.25, 4.4, 1),
      jaw: curve(0, 0, 1.2, 0, 1.34, 0.5, 1.6, 0.55, 1.9, 0.3, 2, 0.7, 2.5, 0.3, 2.65, 0.8, 3.2, 0.4, 3.6, 0),
      pw: curve(0, 0.12, 0.7, 0.8, 1.2, 1, 3.2, 1, 4, 0.12),
      shake: [1.4, 3.1],
      s: [["back", curve(0, 0, 0.3, 0.6, 0.8, 0.95, 1.16, 1.18, 1.24, 0.4, 1.32, 0), 0.05], ["lunge", curve(1.18, 0, 1.3, 0.72, 1.38, 0.92, 1.6, 0.8, 1.94, 0.74, 2.02, 0.96, 2.3, 0.82, 2.58, 0.76, 2.68, 1.1, 3.2, 0.92), 0.06, curve(3.2, 1, 3.5, 0.4, 4, 0), -0.16], ["nod", curve(1.18, 0, 1.32, 0.4, 1.5, 0.46, 3.2, 0.44), 0.06, curve(3.2, 1, 3.5, 0.4, 4, 0), -0.16]]
    },
    horn: {
      dur: 2.2,
      amp: curve(0, 1, 0.3, 0.3, 1.6, 0.3, 2.2, 1),
      jaw: curve(0, 0, 0.5, 0, 0.72, 0.5, 0.95, 0.62, 1.4, 0.1, 1.6, 0),
      pw: curve(0, 0.12, 0.5, 0.85, 0.8, 1, 1.3, 0.6, 2, 0.12),
      shake: [0.8, 1.15],
      s: [["rear", curve(0, 0, 0.2, 0.3, 0.5, 1, 0.66, 1.04, 0.78, 0.15, 0.84, 0), 0.05], ["nod", curve(0.64, 0, 0.72, 0.2, 0.8, 1, 0.86, 1.08, 0.96, 1, 1.2, 0.96), 0.08, curve(1.2, 1, 1.46, 0.4, 1.8, 0), -0.18]]
    },
    sky: {
      dur: 2.9,
      amp: curve(0, 1, 0.4, 0.3, 2.1, 0.3, 2.9, 1),
      jaw: curve(0, 0, 0.3, 0, 0.62, 1, 1.75, 0.9, 2.2, 0),
      pw: curve(0, 0.12, 0.6, 1, 1.8, 1, 2.6, 0.12),
      shake: [0.62, 1.8],
      s: [["back", curve(0, 0, 0.22, 0.6, 0.4, 0.2, 0.5, 0), 0.05], ["rear", curve(0.18, 0, 0.5, 0.9, 0.64, 1.18, 0.8, 1.1, 1.8, 1.12), 0.07, curve(1.8, 1, 2.1, 0.5, 2.6, 0), -0.16]]
    },
    sweep: {
      dur: 2.7,
      amp: curve(0, 1, 0.3, 0.2, 1.7, 0.2, 2.7, 1),
      jaw: curve(0, 0, 0.3, 0.1, 0.5, 0.9, 0.62, 1, 1.45, 1, 1.85, 0),
      pw: curve(0, 0.12, 0.4, 0.8, 0.6, 1, 1.45, 0.9, 2.3, 0.12),
      shake: [0.6, 1.42],
      s: [["back", curve(0, 0, 0.2, 0.7, 0.34, 0.3, 0.44, 0), 0.05], ["sweepL", curve(0.2, 0, 0.42, 0.85, 0.54, 1, 0.66, 0.96, 0.95, 0.5, 1.22, 0.1, 1.36, 0), 0.06], ["sweepR", curve(0.68, 0, 0.95, 0.5, 1.22, 0.95, 1.38, 1.04, 1.5, 1), 0.02, curve(1.5, 1, 1.85, 0.45, 2.4, 0), -0.16]]
    },
    hurt: { dur: 0.85, amp: curve(0, 1, 0.06, 0.4, 0.85, 1), jaw: curve(0, 0, 0.05, 0.5, 0.3, 0.3, 0.5, 0), pw: curve(0, 0.12, 0.06, 0.5, 0.6, 0.12), s: [["hurt", curve(0, 0, 0.06, 0.8, 0.12, 1.05, 0.22, 0.8, 0.42, 0.2, 0.56, -0.12, 0.72, 0), -0.05]] },
    roar: {
      dur: 2.1,
      amp: curve(0, 1, 0.3, 0.4, 1.6, 0.4, 2.1, 1),
      jaw: curve(0, 0, 0.3, 0, 0.5, 1, 1.45, 1, 1.8, 0),
      pw: curve(0, 0.12, 0.5, 1, 1.4, 0.9, 2.1, 0.12),
      shake: [0.5, 1.45],
      s: [["back", curve(0, 0, 0.24, 0.9, 0.38, 0.5, 0.5, 0), 0.05], ["rear", curve(0.3, 0, 0.5, 1.1, 0.6, 1.2, 0.72, 1.1, 1.4, 1.1), 0.06, curve(1.4, 1, 1.7, 0.4, 2.05, 0), -0.14]]
    }
  };
  const SWORD = [783, 283], toRaw = (p) => [(p[0] - OX) / K, (p[1] - OY) / K], TAIL = P.slice().reverse();
  function road(w0, w1) {
    const all = (w0 || []).map(toRaw).concat(TAIL, (w1 || []).map(toRaw)), pts = [];
    for (let i = 0; i < all.length - 1; i++) {
      const a = all[Math.max(0, i - 1)], b = all[i], c = all[i + 1], d = all[Math.min(all.length - 1, i + 2)];
      for (let j = 0; j < 10; j++) {
        const t = j / 10, f = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t);
        pts.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
      }
    }
    pts.push(all[all.length - 1]);
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, L, len: L[L.length - 1], head: L[((w0 || []).length + N - 1) * 10] };
  }
  function along(R0, a) {
    const { pts, L, len } = R0;
    if (a <= 0) return pts[0];
    if (a >= len) return pts[pts.length - 1];
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (L[m] <= a) lo = m;
      else hi = m;
    }
    const u = (a - L[lo]) / (L[hi] - L[lo]);
    return [mix(pts[lo][0], pts[hi][0], u), mix(pts[lo][1], pts[hi][1], u)];
  }
  const WAYS = {
    enter: (at) => {
      const R0 = road(at || [[-760, 200], [-420, 60], [-40, 10], [380, 14], [760, 30], [1040, 120], [1150, 300], [1090, 500], [900, 640], [660, 690], [430, 650], [300, 618]]);
      return { R0, dur: 2.7, go: curve(0, 260, 0.5, R0.len * 0.2, 1.2, R0.len * 0.5, 1.9, R0.len * 0.8, 2.4, R0.len * 0.985, 2.7, R0.len), sc: () => 1, k: (e) => sm((e - 2) / 1.1) };
    },
    back: () => {
      const R0 = road([[1500, -900], [1420, -420], [1350, -90], [1290, 180], [1180, 400], [1010, 560], [800, 660], [560, 690], [380, 650], [300, 620]]);
      return { R0, dur: 2.2, go: curve(0, 900, 0.5, R0.len * 0.4, 1.3, R0.len * 0.8, 1.9, R0.len * 0.985, 2.2, R0.len), sc: () => 1, k: (e) => sm((e - 1.5) / 1.1) };
    },
    surge: () => {
      const R0 = road([[520, 1500], [330, 1120], [120, 900]]);
      return { R0, dur: 1.25, go: curve(0, R0.len * 0.12, 0.35, R0.len * 0.45, 0.8, R0.len * 0.86, 1.1, R0.len * 0.985, 1.25, R0.len), sc: () => 1, k: (e) => sm((e - 0.85) / 0.6) };
    },
    dive: () => {
      const R0 = road(null, [[606, 262], [640, 312], [622, 388], [566, 470], [520, 560], [500, 660], [496, 900], [496, 2900]]);
      return { R0, dur: 1.5, hold: 1, go: curve(0, R0.head, 0.2, R0.head - 40, 0.55, R0.head + 640, 1.5, R0.len), sc: () => 1, k: () => 0, wig: 1 };
    },
    up: () => {
      const R0 = road(null, [[590, 170], [640, 90], [660, -20], [650, -200], [650, -900], [650, -1900]]);
      return { R0, dur: 1.5, hold: 1, go: curve(0, R0.head, 0.22, R0.head - 60, 0.5, R0.head + 500, 1, R0.head + 3e3, 1.5, R0.len), sc: () => 1, k: () => 0, wig: 1 };
    },
    soul: (at) => {
      const R0 = road(null, [[600, 230], [690, 300], [790, 330], [870, 300], [at[0] - 40, at[1] + 18], at]);
      return { R0, dur: 2.4, hold: 1, go: curve(0, R0.head, 0.35, R0.head + 30, 1.1, R0.head + 900, 2.4, R0.len + SL), sc: (a) => clamp((R0.len - a) / 620, 0, 1), k: () => 0, wig: 1, ghost: curve(0, 0, 0.5, 0.35, 1.2, 1, 2.4, 1) };
    }
  };
  const IM = {}, load = (f) => IM[f] || (IM[f] = (() => {
    const im = new Image();
    im.decoding = "async";
    im.src = DIR + f + ".webp" + VER;
    try {
      window.IMG_GUARD && IMG_GUARD.bump(im);
    } catch (e) {
    }
    return im;
  })()), ok = (im) => !!(im && im.complete && im.naturalWidth);
  const ready = () => ["body", "glow", "bits"].every((f) => ok(load(f)));
  const bin = (s) => {
    const b = atob(s), a = new Uint8Array(b.length);
    for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i);
    return a.buffer;
  };
  const VS1 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec4 a0,a1,a2,a3,a4;uniform vec4 lo[5],rg[5];uniform sampler2D B;uniform float wt,hair;uniform vec4 view;uniform float ly;out vec2 uv,sp;out float sv,la,sgv;
vec2 bone(int k,int l,vec2 p){vec4 b=texelFetch(B,ivec2(k,l),0),m=texelFetch(B,ivec2(k,10),0);vec2 d=p-texelFetch(B,ivec2(k,9),0).xy;if(m.z<0.)d=2.*dot(d,m.xy)*m.xy-d;return vec2(b.x*d.x-b.y*d.y,b.y*d.x+b.x*d.y)+b.zw;}
void main(){vec4 v0=lo[0]+a0*rg[0],v1=lo[1]+a1*rg[1],w0=lo[2]+a2*rg[2],v3=lo[3]+a3*rg[3],v4=lo[4]+a4*rg[4];uv=v0.xy;sv=v3.w;
float Dd=v3.z,lg=(min(.17*(1.-exp(-Dd/150.)),.2099)+v4.z*.03)/.03;int i=int(lg);float f=lg-float(i);int k[6];float w[6];k[0]=int(v0.z+.5);k[1]=int(v0.w+.5);k[2]=int(v1.x+.5);k[3]=int(v1.y+.5);k[4]=int(v1.z+.5);k[5]=int(v1.w+.5);w[0]=w0.x;w[1]=w0.y;w[2]=w0.z;w[3]=w0.w;w[4]=v3.x;w[5]=v3.y;
int m=0;for(int j=1;j<6;j++)if(w[j]>w[m])m=j;float sg=floor(texelFetch(B,ivec2(k[m],10),0).w/16.);vec2 p=vec2(0.);float s=0.,al=0.;la=0.;for(int j=0;j<6;j++){float q=texelFetch(B,ivec2(k[j],10),0).w,g=floor(q/16.);al+=w[j];if(g!=sg)continue;p+=w[j]*mix(bone(k[j],i,uv),bone(k[j],i+1,uv),f);s+=w[j];la+=w[j]*(abs(q-g*16.-ly)<.5?1.:0.);}p/=s;la=smoothstep(.3,.8,la/al);sgv=sg;
float a=min(21.,.092*Dd)*hair,ph=2.*wt-Dd/40.-sv/190.;p+=v4.xy*a*(sin(ph)+.35*sin(wt*3.-Dd/23.-sv/110.));
float r=distance(uv,vec2(1145.,358.));p+=v4.w*vec2(6.*cos(wt-r/80.),13.*sin(2.*wt-r/62.));
p=p*view.x+view.yz;sp=p;gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.);}`;
  const WATER = `uniform float wl,edge,ag;
float wd(vec2 s,float w){return s.y-(wl+(1.+ag)*(2.6*sin(s.x*.031+w*1.6)+1.8*sin(s.x*.073-w*2.3)));}
vec2 wob(vec2 s,float w){float d=wd(s,w),k=smoothstep(0.,10.,d);return vec2((2.6+d*.05)*sin(s.y*.21+w*2.1+s.x*.012)+1.8*sin(s.y*.47-w*2.9),1.4*sin(s.x*.07+w*1.7))*k*(1.+ag*.9);}
vec4 water(vec4 c,vec2 s,float w){float d=wd(s,w),sx=604.-(s.y-400.)*.12-max(0.,s.y-500.)*.16,on=1.-smoothstep(-6.,2.,s.x-sx),k=smoothstep(-1.,7.,d)*mix(on,1.,edge);float ca=pow(max(0.,.5+.5*sin(s.x*.058+sin(s.y*.066+w*1.1)*1.7+w*.9)*sin(s.y*.15-s.x*.026+sin(s.x*.04-w*.8)*1.5)),5.);
vec3 u=c.rgb*vec3(.56,.83,.96)*.96+vec3(.035,.28,.42)*c.a*.40+vec3(.24,.62,.70)*ca*c.a*.55;float f=clamp(1.0-d/560.,.52,.96)*mix(1.,on,edge),ln=exp(-(d-1.)*(d-1.)/7.)*on*(.5+.5*sin(s.x*.21+w*2.3+sin(s.x*.05-w)*2.))*.62;return vec4(mix(c.rgb,u,k)+vec3(.72,.92,1.)*ln*c.a,c.a)*(1.-k+k*f)*mix(1.,on,edge*smoothstep(540.,565.,s.y));}`;
  const FS1 = `#version 300 es
precision highp float;uniform sampler2D T,G;uniform float wt,Pw,fade,gh,air,air0,dk;in vec2 uv,sp;in float sv,la,sgv;out vec4 o;
${WATER}
float cl(float v){return clamp(v,0.,1.);}
void main(){vec2 jx=dFdx(uv),jy=dFdy(uv);float ja=dot(jx,jx),jb=dot(jx,jy),jc=dot(jy,jy),jt=ja+jc,jd=sqrt(max(0.,jt*jt-4.*(ja*jc-jb*jb))),jr=(jt+jd)/max(1e-6,jt-jd);if(abs(sgv-floor(sgv+.5))>.004||jr>90.)discard;vec2 uw=uv+wob(sp,wt)/0.4867;vec4 t=texture(T,uw/1254.);vec3 g=texture(G,uw/1254.).rgb;float U=uv.x*.71770,Z=uv.y*.71770,ti=.5+.5*sin(Z*.022+U*.005-wt),lv=Pw*.29+.74,ge=(.35+.67*ti+.25*Pw)*lv,me=(.58+.42*sin(.031*U+wt+.012*Z))*lv;
vec3 c1=mix(vec3(70.,176.,255.),vec3(196.,232.,255.),g.b)/255.,c2=mix(vec3(84.,190.,255.),vec3(214.,240.,255.),g.b)/255.,e=c1*cl(g.r*ge)*.52+c2*cl(g.g)*me*.62;
float q=cl((Pw-.12)/.88);e*=(1.-.42*q*q*(3.-2.*q))*(1.-.45*t.rgb);
vec3 L0=c1*(.25+.95*dot(t.rgb,vec3(.33,.45,.22)))*t.a;
o=vec4(mix(t.rgb+e,L0*1.25+e*1.5,gh),t.a*(1.-.72*gh))*fade*la*(1.-smoothstep(30.,80.,jr));vec4 o1=water(o,sp,wt);o=mix(o1,o,air*smoothstep(air0-50.,air0+20.,sv));o*=1.-edge*smoothstep(-6.,2.,sp.x-(604.-(sp.y-400.)*.12-max(0.,sp.y-500.)*.16))*smoothstep(air0-10.,air0+50.,sv);o.rgb*=mix(vec3(1.),vec3(.50,.63,.94),dk);}`;
  const VS2 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 p;uniform sampler2D B;uniform mat3 J;uniform float wt,wh;uniform vec4 view,box;out vec2 uv,sp;
vec2 bone(int l,vec2 q){vec4 b=texelFetch(B,ivec2(1,l),0),m=texelFetch(B,ivec2(1,10),0);vec2 d=q-texelFetch(B,ivec2(1,9),0).xy;if(m.z<0.)d=2.*dot(d,m.xy)*m.xy-d;return vec2(b.x*d.x-b.y*d.y,b.y*d.x+b.x*d.y)+b.zw;}
void main(){uv=(p-box.xy+box.zw)/vec2(${R.size[0]}.,${R.size[1]}.);vec2 q=(J*vec3(p,1.)).xy;float r=distance(p,vec2(1140.,358.)),lg=wh*.10*(1.-exp(-r/220.))/.03;int i=int(lg);vec2 s=mix(bone(i,q),bone(i+1,q),lg-float(i));
float u=clamp((r-20.)/330.,0.,1.),a=wh*17.*u*u*(3.-2.*u);s+=vec2(.5*a*cos(wt-r/90.),a*sin(2.*wt-r/70.));s=s*view.x+view.yz;sp=s;gl_Position=vec4(s.x/640.-1.,1.-s.y/360.,0.,1.);}`;
  const FS2 = `#version 300 es
precision highp float;uniform sampler2D T;uniform float fade,wt,dk;in vec2 uv,sp;out vec4 o;
${WATER}
void main(){o=water(texture(T,uv)*fade,sp,wt);o.rgb*=mix(vec3(1.),vec3(.50,.63,.94),dk);}`;
  let G = null;
  function gpu() {
    if (G) return G.dead ? null : G;
    const cv = document.createElement("canvas");
    let q = 1.5;
    try {
      const real = window.cv && window.cv.width ? window.cv.width / 1280 : 1.5;
      q = clamp(real, 1, window.R846Memory && R846Memory.mobile ? 1.35 : 2);
    } catch (e) {
    }
    cv.width = Math.round(1280 * q);
    cv.height = Math.round(720 * q);
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    G = { cv, gl, q, dead: !gl };
    if (!gl) return null;
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("QL " + gl.getShaderInfoLog(o));
      return o;
    };
    const prog = (v, f, at) => {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
      at.forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("QL link " + gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i);
        u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name);
      }
      return { p, u };
    };
    try {
      G.A = prog(VS1, FS1, ["a0", "a1", "a2", "a3", "a4"]);
      G.B = prog(VS2, FS2, ["p"]);
      const buf = (t, d) => {
        const b = gl.createBuffer();
        gl.bindBuffer(t, b);
        gl.bufferData(t, d, gl.STATIC_DRAW);
        return b;
      };
      G.va = gl.createVertexArray();
      gl.bindVertexArray(G.va);
      buf(gl.ARRAY_BUFFER, new Uint16Array(bin(R.v)));
      for (let i = 0; i < 5; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.UNSIGNED_SHORT, true, 40, i * 8);
      }
      buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin(R.t)));
      const grid = (b, st) => {
        const [x, y, w, h] = b, nx = Math.ceil(w / st), ny = Math.ceil(h / st), v = [], t = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x + w * i / nx, y + h * j / ny);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const a = j * (nx + 1) + i;
          t.push(a, a + 1, a + nx + 1, a + nx + 1, a + 1, a + nx + 2);
        }
        const va = gl.createVertexArray();
        gl.bindVertexArray(va);
        buf(gl.ARRAY_BUFFER, new Float32Array(v));
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(t));
        return { va, n: t.length };
      };
      G.g = { jc: grid(R.box.jc, 200), jo: grid(R.box.jo, 200), wh: grid(R.box.wh, 9) };
      gl.bindVertexArray(null);
      G.bt = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, G.bt);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const ex = gl.getExtension("EXT_texture_filter_anisotropic");
      G.tx = {};
      G.tex = (f, pm) => {
        if (G.tx[f]) return G.tx[f];
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, load(f));
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        return G.tx[f] = t;
      };
      G.lo = [];
      G.rg = [];
      for (let i = 0; i < 20; i++) {
        G.lo.push(R.lo[i]);
        G.rg.push(R.hi[i] - R.lo[i]);
      }
      cv.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        G = null;
      });
    } catch (e) {
      console.warn("R1305 jl", e);
      G.dead = true;
      return null;
    }
    return G;
  }
  function free() {
    if (!G || !G.gl) {
      G = null;
      return;
    }
    try {
      const x = G.gl.getExtension("WEBGL_lose_context");
      x && x.loseContext();
    } catch (e) {
    }
    G = null;
    for (const f in IM) delete IM[f];
  }
  const BT0 = new Float32Array(N * 11 * 4);
  for (let k = 0; k < N; k++) {
    BT0[(9 * N + k) * 4] = P[k][0];
    BT0[(9 * N + k) * 4 + 1] = P[k][1];
    const o = (10 * N + k) * 4;
    BT0[o] = Math.cos(TH0[k]);
    BT0[o + 1] = Math.sin(TH0[k]);
    BT0[o + 2] = 1;
    BT0[o + 3] = 0;
  }
  const JN = [-Math.sin(31 * Math.PI / 180), Math.cos(31 * Math.PI / 180)], C0 = [1096, 338];
  function make() {
    const BT = Float32Array.from(BT0);
    const L = { t: 0, mv: null, m0: 0, way: null, ghost: 0, fade: 1, scale: 1, dx: 0, dy: 0, zoom: null, wl: WL, edge: 1, ag: 0, amp: 1, rate: 1, ib: 0, i0: 0 };
    L.ti = (t) => L.ib + (t - L.i0) * L.rate;
    L.speed = (r, t = L.now()) => {
      if (r === L.rate) return;
      L.ib = L.ti(t);
      L.i0 = t;
      L.rate = r;
    };
    const now = () => performance.now() / 1e3;
    let base = now();
    L.now = () => L.fix != null ? L.fix : now() - base;
    const tmp = Array.from({ length: LAGS + 1 }, () => Array.from({ length: N }, () => [0, 0, 1]));
    L.act = (name, o = {}) => {
      L.mv = Object.assign({ m: MOVES[name], name }, o);
      L.m0 = L.now();
      return MOVES[name].dur;
    };
    L.go = (name, at) => {
      if (at && L.scale !== 1) at = [((at[0] - OX) / K - L.dx - 600) / L.scale + 600, ((at[1] - OY) / K - L.dy - 1215) / L.scale + 1215].map((v, i) => v * K + (i ? OY : OX));
      const w = L.way = WAYS[name](at);
      w.name = name;
      w.t0 = L.now();
      L.mv = null;
      return w.dur;
    };
    L.jolt = () => {
      L.jt = L.now();
    };
    const M0 = 9, M1 = 29, LM = ARC[M1] - ARC[M0], INST = [];
    L.INST = INST;
    function seg(s) {
      const key = s.p.map(toRaw), pts = [];
      for (let q = 0; q < key.length - 1; q++) {
        const A = key[Math.max(0, q - 1)], B0 = key[q], C = key[q + 1], D0 = key[Math.min(key.length - 1, q + 2)];
        for (let j = 0; j < 14; j++) {
          const t = j / 14, f = (p, q0, r0, s0) => 0.5 * (2 * q0 + (r0 - p) * t + (2 * p - 5 * q0 + 4 * r0 - s0) * t * t + (3 * q0 - p - 3 * r0 + s0) * t * t * t);
          pts.push([f(A[0], B0[0], C[0], D0[0]), f(A[1], B0[1], C[1], D0[1])]);
        }
      }
      pts.push(key[key.length - 1]);
      const Ls = [0];
      for (let q = 1; q < pts.length; q++) Ls.push(Ls[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
      const len = Ls[Ls.length - 1];
      return { L: s.L, k: s.k, dir: s.dir, R0: { pts, L: Ls, len }, u: len / s.k, h0: Math.max(s.h ? s.h[0] : 0, 118 * s.k) / K, h1: Math.max(s.h ? s.h[1] : 0, 118 * s.k) / K };
    }
    L.fly = (segs, o = {}) => {
      const S1 = segs.map(seg), A = [0];
      for (const h of S1) A.push(A[A.length - 1] + h.u);
      L.wv = { t: L.now(), at: 0, v: o.v || 2450, hold: 1, want: 1, S: S1, A, len: o.len || 4300, loop: o.loop !== false };
      L.way = null;
      L.mv = null;
    };
    L.flyAt = () => {
      const W = L.wv;
      if (!W) return 9;
      const n = W.S.length - 1;
      return n + (W.at - W.A[n]) / W.S[n].u;
    };
    L.leave = () => {
      const W = L.wv;
      if (W && W.loop) {
        W.loop = W.only = false;
        W.len = Math.max(0, W.at - W.A[W.S.length - 1]);
        W.want = 1;
        W.v = 2900;
      }
    };
    L.flyDone = () => {
      const W = L.wv;
      return !W || !W.loop && W.at - W.len > W.A[W.S.length];
    };
    const place = (W, q, out) => {
      let lo = 0, hi = W.S.length - 1;
      while (lo < hi) {
        const m = lo + hi + 1 >> 1;
        if (W.A[m] <= q) lo = m;
        else hi = m - 1;
      }
      const h = W.S[lo], d = (q - W.A[lo]) * h.k, p = along(h.R0, d);
      out[0] = p[0];
      out[1] = p[1];
      if (d < 0 || d > h.R0.len) {
        const e = d < 0 ? [h.R0.pts[0], h.R0.pts[1], d] : [h.R0.pts[h.R0.pts.length - 2], h.R0.pts[h.R0.pts.length - 1], d - h.R0.len], l = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) || 1;
        out[0] += (e[1][0] - e[0][0]) / l * e[2];
        out[1] += (e[1][1] - e[0][1]) / l * e[2];
      }
      out[2] = h.k;
      out[3] = h;
      out[4] = d;
      return out;
    };
    function weaveStep(t) {
      const W = L.wv, dt = Math.min(0.1, Math.max(0, t - W.t)), n = W.S.length - 1;
      W.t = t;
      W.hold += (W.want - W.hold) * Math.min(1, dt * 4);
      W.at += dt * W.v * W.hold;
      const past = W.at - W.A[n + 1];
      if (W.loop && past > 700) {
        W.v += (300 - W.v) * Math.min(1, dt * 2.2);
        if (past > LM * 2 + ARC[M0]) W.at -= LM;
      }
      if (W.loop && W.at - W.len > W.A[n]) W.only = true;
      const from = Math.max(0, W.only ? W.A[n] : W.loop ? Math.min(W.at - W.len, W.A[n]) : W.at - W.len), cnt = Math.min(6, Math.max(1, Math.ceil((W.at - ARC[M0] - from) / LM) + 1));
      INST.length = 0;
      const jx = t - (L.jt || -9), B1 = [], C1 = [];
      for (let j = 0; j < cnt; j++) {
        const bt = (L._bt || (L._bt = []))[j] || (L._bt[j] = Float32Array.from(BT)), on = [0, 0, 0];
        let any = 0;
        for (let l = 0; l < LAGS; l++) {
          const Q = tmp[l], u = W.at - l * DL * W.v * W.hold - j * LM;
          for (let i = 0; i < N; i++) {
            const o = Q[i], r = place(W, u - ARC[i], o), q = u - ARC[i], h = r[3], w = Math.sin((t - l * DL) * 4.6 + q / 230) * 15 * h.k + (jx > 0 && jx < 1 ? 40 * h.k * Math.exp(-5 * jx) * Math.sin(jx * 30 - ARC[i] / 260) : 0), b = along(h.R0, r[4] - 20), c = along(h.R0, r[4] + 20), g = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
            o[0] -= (c[1] - b[1]) / g * w;
            o[1] += (c[0] - b[0]) / g * w;
            if (!l) {
              const hid = q < from || r[4] < h.h0 || r[4] > h.R0.len - h.h1 || i > M1 + 1 || j && i < M0 - 1, m = (10 * N + i) * 4;
              bt[m] = BT[m];
              bt[m + 1] = BT[m + 1];
              bt[m + 2] = h.dir;
              bt[m + 3] = W.S.indexOf(h) * 16 + (hid ? 15 : h.L);
              if (!hid) {
                on[h.L] = 1;
                any = 1;
              }
            }
          }
          const a = tangs(Q);
          for (let i = 0; i < N; i++) {
            const d = a[i] - TH0[i], s = Q[i][2], o = (l * N + i) * 4;
            bt[o] = Math.cos(d) * s;
            bt[o + 1] = Math.sin(d) * s;
            bt[o + 2] = Q[i][0];
            bt[o + 3] = Q[i][1];
          }
        }
        if (any) INST.push({ bt, on });
        if (!j) {
          for (let i = 0; i < LAGS * N * 4; i++) BT[i] = bt[i];
          L.Q = tmp[0].map((q) => [q[0], q[1]]);
        }
      }
      const hq = place(W, W.at, [0, 0]);
      {
        const z = place(W, from, [0, 0]);
        L.rump = W.only || from <= 0 || z[4] < z[3].h0 || z[4] > z[3].R0.len - z[3].h1 ? null : { x: z[0] * K + OX, y: z[1] * K + OY, k: z[3].k, L: z[3].L };
      }
      L.nose = { x: hq[0] * K + OX, y: hq[1] * K + OY, k: hq[3].k, L: hq[3].L, i: W.S.indexOf(hq[3]), in: hq[4] < hq[3].h0 || hq[4] > hq[3].R0.len - hq[3].h1 };
    }
    function spine(t, Q) {
      const M = L.mv && L.mv.m, x = M ? t - L.m0 : 0, on = M && x > -0.3;
      idle(L.ti(t), (on ? M.amp(x) : 1) * L.amp, Q);
      if (on) {
        let rc = 0;
        if (M.shake && x > M.shake[0] && x < M.shake[1]) {
          const d = M.shake[1] - M.shake[0], q = (x - M.shake[0]) / d;
          rc = sm(q / 0.08) * sm((1 - q) / 0.1) * (0.05 * (0.5 - 0.5 * Math.cos(TAU * 2.1 * (x - M.shake[0]))));
        }
        for (const [n, f, ld, g, lg] of M.s) {
          const S0 = SHAPE[n];
          for (let i = 0; i < N; i++) {
            const s = SN[i];
            let w2 = f(x + ld * s);
            if (g) w2 *= g(x + lg * s);
            if (rc && w2 > 0.3) w2 -= rc * (1 - s * 0.6);
            if (w2) {
              Q[i][0] += S0[i][0] * w2;
              Q[i][1] += S0[i][1] * w2;
            }
          }
        }
      }
      const bg = on && M.big ? M.big(x) : 0;
      for (let i = 0; i < N; i++) Q[i][2] = bg ? 1 + bg * sm((i - 27) / 9) : 1;
      const w = L.way;
      if (w) {
        const e = t - w.t0;
        if (e < w.dur + 0.5 || w.hold) {
          const u = w.go(e), k = w.k(e);
          for (let i = 0; i < N; i++) {
            const a = u - ARC[i], p = along(w.R0, a);
            Q[i][0] = mix(p[0], Q[i][0], k);
            Q[i][1] = mix(p[1], Q[i][1], k);
            Q[i][2] = mix(w.sc(a), 1, k);
            if (a > 0 && k < 1) {
              const g = 26 * (1 - k) * (w.wig ? sm(e / 0.8) : sm(a / 500)) * Math.sin(e * 9 - ARC[i] / 170), b = along(w.R0, a - 30), c = along(w.R0, a + 30), l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
              Q[i][0] -= (c[1] - b[1]) / l * g;
              Q[i][1] += (c[0] - b[0]) / l * g;
            }
          }
        }
      }
      if (L.scale !== 1 || L.dx || L.dy) for (let i = 0; i < N; i++) {
        Q[i][0] = (Q[i][0] - 600) * L.scale + 600 + L.dx;
        Q[i][1] = (Q[i][1] - 1215) * L.scale + 1215 + L.dy;
        Q[i][2] *= L.scale;
      }
      return Q;
    }
    let H = [1, 0, 0, 0];
    const pt = (x, y) => {
      const dx = x - P[1][0], dy = y - P[1][1];
      return [(H[0] * dx - H[1] * dy + H[2]) * K + OX, (H[1] * dx + H[0] * dy + H[3]) * K + OY];
    };
    L.jaw = 0;
    L.pw = 0.12;
    L.at = (n, x, y) => {
      const o = n * 4, dx = x - P[n][0], dy = y - P[n][1];
      return [(BT[o] * dx - BT[o + 1] * dy + BT[o + 2]) * K + OX, (BT[o + 1] * dx + BT[o] * dy + BT[o + 3]) * K + OY];
    };
    L.rot = (n) => Math.atan2(BT[n * 4 + 1], BT[n * 4]);
    L.size = (n) => Math.hypot(BT[n * 4], BT[n * 4 + 1]);
    L.step = () => {
      const t = L.t = L.now();
      if (L.mv && t - L.m0 > L.mv.m.dur + 0.35) L.mv = null;
      const M = L.mv && L.mv.m, x = M ? t - L.m0 : 0;
      L.air = M && M.air ? M.air(x) : 0;
      L.jaw = M ? M.jaw(x) + (M.shake && x > M.shake[0] && x < M.shake[1] ? 0.03 * Math.sin(TAU * 3 * x) : 0) : 0;
      L.pw = Math.max(L.pw0 || 0.12, M ? M.pw(x) : 0.12);
      if (L.way && !L.way.hold && t - L.way.t0 > L.way.dur + 0.5) L.way = null;
      if (L.way) {
        const e = t - L.way.t0;
        L.pw = Math.max(L.pw, L.way.hold ? sm(e / 0.4) : 1 - sm((e - 1.6) / 1.4));
        L.ghost = L.way.ghost ? L.way.ghost(e) : 0;
      } else L.ghost = 0;
      if (L.wv) {
        L.pw = Math.max(L.pw, 0.3, 1 - (t - (L.jt || -9)) * 1.6);
        weaveStep(t);
        L.wt = TAU * L.ti(t) / TI;
        return;
      }
      INST.length = 0;
      for (let k = 0; k < N; k++) {
        const o = (10 * N + k) * 4;
        BT[o + 2] = 1;
        BT[o + 3] = k > (L.tailOff || 99) ? 15 : 0;
      }
      for (let l = 0; l < LAGS; l++) {
        const Q = spine(t - l * DL, tmp[l]), a = tangs(Q);
        for (let i = 0; i < N; i++) {
          const d = a[i] - TH0[i], s = Q[i][2], o = (l * N + i) * 4;
          BT[o] = Math.cos(d) * s;
          BT[o + 1] = Math.sin(d) * s;
          BT[o + 2] = Q[i][0];
          BT[o + 3] = Q[i][1];
        }
      }
      H = [BT[4], BT[5], BT[6], BT[7]];
      L.mouth = pt(1112, 362 + 34 * L.jaw);
      {
        const h = (k, x2, y) => {
          const o = k * 4, dx = x2 - P[k][0], dy = y - P[k][1];
          return [(BT[o] * dx - BT[o + 1] * dy + BT[o + 2]) * K + OX, (BT[o + 1] * dx + BT[o] * dy + BT[o + 3]) * K + OY];
        };
        L.horns = [h(4, 560, 40), h(2, 838, 48)];
        L.tips = [h(2, 967, 28), h(1, 1060, 72)];
      }
      L.head = pt(P[1][0], P[1][1]);
      L.chest = [tmp[0][11][0] * K + OX, tmp[0][11][1] * K + OY];
      L.Q = tmp[0];
      L.wt = TAU * L.ti(t) / TI;
      L.tipU = UP((L.ti(t) % TU + TU) % TU);
    };
    L.render = (ly = 0, bt = BT) => {
      const g = gpu();
      if (!g || !ready()) return null;
      const { gl } = g, wt = L.wt % (TAU * 60);
      gl.viewport(0, 0, g.cv.width, g.cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      const T = g.tex("body", true), GL = g.tex("glow", false), BI = g.tex("bits", true);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, g.bt);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 11, 0, gl.RGBA, gl.FLOAT, bt);
      let u = g.A.u;
      gl.useProgram(g.A.p);
      gl.uniform1i(u.B, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, T);
      gl.uniform1i(u.T, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, GL);
      gl.uniform1i(u.G, 2);
      gl.uniform4fv(u.lo, g.lo);
      gl.uniform4fv(u.rg, g.rg);
      gl.uniform1f(u.wt, wt);
      gl.uniform1f(u.hair, 1);
      gl.uniform4f(u.view, K, OX, OY, 0);
      gl.uniform1f(u.Pw, L.pw);
      gl.uniform1f(u.fade, L.fade);
      gl.uniform1f(u.gh, L.ghost);
      gl.uniform1f(u.ly, ly);
      gl.uniform1f(u.wl, L.wl);
      gl.uniform1f(u.edge, L.edge);
      gl.uniform1f(u.ag, L.ag);
      gl.uniform1f(u.air, L.air || 0);
      gl.uniform1f(u.air0, ARC[29]);
      gl.uniform1f(u.dk, L.dk || 0);
      gl.bindVertexArray(g.va);
      gl.drawElements(gl.TRIANGLES, R.nt * 3, gl.UNSIGNED_SHORT, 0);
      const head = L.fade * (Math.abs(bt[(10 * N + 1) * 4 + 3] % 16 - ly) < 0.5 ? 1 : 0);
      if (!head) {
        gl.bindVertexArray(null);
        return g.cv;
      }
      u = g.B.u;
      gl.useProgram(g.B.p);
      gl.uniform1i(u.B, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, BI);
      gl.uniform1i(u.T, 1);
      gl.uniform1f(u.wt, wt);
      gl.uniform4f(u.view, K, OX, OY, 0);
      gl.uniform1f(u.fade, head * (1 - 0.8 * L.ghost));
      gl.uniform1f(u.wl, L.wl);
      gl.uniform1f(u.edge, L.edge);
      gl.uniform1f(u.ag, L.ag);
      gl.uniform1f(u.dk, L.dk || 0);
      const bit = (n, J, wh) => {
        gl.uniformMatrix3fv(u.J, false, J);
        gl.uniform1f(u.wh, wh);
        gl.uniform4f(u.box, R.box[n][0], R.box[n][1], R.pos[n][0], R.pos[n][1]);
        gl.bindVertexArray(g.g[n].va);
        gl.drawElements(gl.TRIANGLES, g.g[n].n, gl.UNSIGNED_SHORT, 0);
      }, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      if (L.jaw <= 0.02) bit("jc", I, 0);
      bit("wh", I, 1);
      if (L.jaw > 0.02) {
        const o = L.jaw * 0.9 - 1, a = 1 + o * JN[0] * JN[0], b = o * JN[0] * JN[1], d = 1 + o * JN[1] * JN[1];
        bit("jo", [a, b, 0, b, d, 0, C0[0] - a * C0[0] - b * C0[1], C0[1] - b * C0[0] - d * C0[1], 1], 0);
      }
      gl.bindVertexArray(null);
      return g.cv;
    };
    const sml = document.createElement("canvas"), s2 = document.createElement("canvas");
    sml.width = 160;
    sml.height = 90;
    s2.width = 64;
    s2.height = 36;
    L.drawBack = (c) => {
      L.step();
      const im = L.render();
      if (!im) return false;
      const a0 = c.globalAlpha, FX = window.QLFX;
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      const g = sml.getContext("2d"), h = s2.getContext("2d");
      g.globalCompositeOperation = "copy";
      g.imageSmoothingQuality = "high";
      g.drawImage(im, 0, 0, 160, 90);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "rgb(70,170,255)";
      g.fillRect(0, 0, 160, 90);
      h.globalCompositeOperation = "copy";
      h.imageSmoothingQuality = "high";
      h.drawImage(sml, 0, 0, 64, 36);
      c.globalCompositeOperation = "screen";
      c.globalAlpha = a0 * (0.3 + 0.5 * L.pw) * 0.5;
      c.drawImage(s2, 0, 0, 1280, 720);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a0;
      c.drawImage(im, 0, 0, 1280, 720);
      c.restore();
      return true;
    };
    L.drawLayer = (c, ly) => {
      if (L.wv) {
        for (let j = INST.length - 1; j >= 0; j--) if (INST[j].on[ly]) one(c, ly, INST[j].bt);
      } else one(c, ly, BT);
    };
    const one = (c, ly, bt) => {
      const im = L.render(ly, bt);
      if (!im) return;
      const a0 = c.globalAlpha;
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      const g = sml.getContext("2d"), h = s2.getContext("2d");
      g.globalCompositeOperation = "copy";
      g.imageSmoothingQuality = "high";
      g.drawImage(im, 0, 0, 160, 90);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "rgb(70,170,255)";
      g.fillRect(0, 0, 160, 90);
      h.globalCompositeOperation = "copy";
      h.imageSmoothingQuality = "high";
      h.drawImage(sml, 0, 0, 64, 36);
      c.globalCompositeOperation = "screen";
      c.globalAlpha = a0 * (0.72 + 0.51 * L.pw) * 0.5;
      c.drawImage(s2, 0, 0, 1280, 720);
      c.globalCompositeOperation = "source-over";
      c.globalAlpha = a0;
      c.drawImage(im, 0, 0, 1280, 720);
      c.restore();
    };
    L.drawFront = (c) => {
      if (window.QLFX) QLFX.loop(c, "dust", L.t, 0.5 * L.fade, 2.4);
    };
    return L;
  }
  window.JL = { WL, N, P, make, ensure: () => gpu(), MOVES, SWORD, curve, sm, ready, free, load: () => {
    ["body", "glow", "bits"].forEach(load);
  }, get gpu() {
    return G;
  }, K, OX, OY, spineToScreen: (p) => [p[0] * K + OX, p[1] * K + OY] };
})();
