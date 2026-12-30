(function(root) {
  "use strict";
  const M = root.R1840M = root.R1840M || {};
  const N = { "门": [["一"], 2400, 4624, 1, 13, 1, 14], "一": [["门", "二"], 2400, 4434, 1, 22, 1, 22], "二": [["一", "三"], 2400, 4244, 1, 34, 1, 41], "三": [["二", "右", "左"], 2400, 4054, 1, 6, 1, 24], "左": [["三", "岔一"], 2254, 3864, 1, 36, 0, 44], "右": [["三", "折"], 2546, 3864, 1, 0, 1, 21], "折": [["右", "岔一"], 2302, 3694, 1, 40, 1, 12], "岔一": [["折", "外一", "左", "内一"], 2036, 3764, 1, 30, 1, 9], "外一": [["岔一", "外二"], 1772, 3812, 1, 15, 1, 25], "外二": [["外一", "外三"], 1510, 3740, 1, 21, 1, 35], "外三": [["外二", "外四", "黑"], 1260, 3610, 1, 27, 1, 22], "外四": [["外三", "岔二"], 1110, 3444, 1, 21, 1, 39], "黑": [["外三"], 985, 3698, 1, 43, 1, 2], "内一": [["岔一", "内二"], 1772, 3636, 1, 16, 0, 43], "内二": [["内一", "内三"], 1540, 3524, 1, 16, 0, 25], "内三": [["内二", "岔二"], 1410, 3364, 0, 24, 1, 2], "岔二": [["外四", "近一", "内三", "远一"], 1250, 3274, 1, 22, 1, 15], "远一": [["岔二", "远二"], 1020, 3110, 1, 11, 0, 22], "远二": [["远一", "远三"], 1126, 2940, 1, 35, 0, 31], "远三": [["远二", "远四"], 1326, 2776, 0, 38, 1, 40], "远四": [["远三", "短桥"], 1582, 2662, 1, 3, 0, 46], "近一": [["岔二", "近二"], 1430, 3110, 1, 44, 1, 26], "近二": [["近一", "近三"], 1430, 2940, 2, 0, 2, 0], "近三": [["近二", "短桥"], 1694, 2842, 2, 0, 2, 0], "短桥": [["近三", "鼎边", "远四"], 1954, 2886, 1, 25, 1, 46], "鼎边": [["短桥", "眼"], 2100, 3054, 1, 26, 1, 10], "眼": [["鼎边"], 2400, 3100, 1, 0, 1, 0] };
  const DENY = [[-0, 0, 0, 0], [0.012, 0.012, 0, 0], [0.044, 0.044, -0, 0], [0.092, 0.11, 5e-3, 0], [0.151, 0.21, 0.016, 0], [0.218, 0.326, 0.025, 0], [0.288, 0.443, 0.026, 0], [0.357, 0.554, 0.019, 0], [0.419, 0.656, 0.014, 0], [0.472, 0.747, 0.021, 0], [0.51, 0.817, 0.044, -0.0115], [0.529, 0.856, 0.076, -0.04], [0.53, 0.855, 0.103, -0.0705], [0.53, 0.83, 0.117, -0.0854], [0.53, 0.79, 0.117, -0.0726], [0.53, 0.749, 0.106, -0.0309], [0.53, 0.717, 0.092, 0.0286], [0.53, 0.702, 0.079, 0.0868], [0.53, 0.705, 0.072, 0.1244], [0.53, 0.722, 0.071, 0.1293], [0.53, 0.737, 0.071, 0.1016], [0.53, 0.74, 0.065, 0.0533], [0.522, 0.719, 0.053, 34e-4], [0.502, 0.672, 0.037, -0.0305], [0.472, 0.606, 0.022, -0.0389], [0.433, 0.531, 0.012, -0.0245], [0.389, 0.454, 7e-3, 0], [0.34, 0.378, 5e-3, 0], [0.288, 0.307, 3e-3, 0], [0.236, 0.24, 1e-3, 0], [0.184, 0.184, -0, 0], [0.136, 0.136, 0, 0], [0.092, 0.092, 0, 0], [0.054, 0.054, -0, 0], [0.025, 0.025, -0, 0], [7e-3, 7e-3, 0, 0], [-0, 0, 0, 0]];
  const GUI = [[2400, 3100, 2400, 1980, 180, 0.82], [2400, 3101.09, 2400, 1981.09, 180, 0.82], [2400, 3103.5, 2400, 1983.5, 180, 0.82], [2400, 3105.91, 2400, 1985.91, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2400, 3107, 2400, 1987, 180, 0.82], [2397, 3108, 2403, 1985, 180, 0.82], [2394, 3105, 2406, 1987, 180, 0.82], [2392, 3096, 2409, 1993, 180, 0.82], [2390, 3084, 2412, 2003, 180, 0.82], [2388, 3068, 2415, 2015, 180, 0.82], [2387, 3050, 2417, 2030, 180, 0.82], [2386, 3029, 2419, 2047, 180, 0.82], [2386, 3006, 2420, 2065, 180, 0.82], [2386, 2983, 2421, 2084, 180, 0.82], [2387, 2958, 2422, 2104, 180, 0.82], [2389, 2935, 2421, 2124, 180, 0.82], [2390, 2912, 2421, 2143, 180, 0.82], [2393, 2890, 2419, 2161, 180, 0.82], [2395, 2872, 2418, 2176, 180, 0.82], [2398, 2856, 2415, 2190, 180, 0.82], [2401, 2845, 2413, 2200, 180, 0.82], [2401, 2845, 2413, 2200, 180, 0.82], [2401, 2845, 2413, 2200, 180, 0.82], [2401, 2845, 2412.88, 2206.43, 178.2, 0.82], [2401, 2845, 2412.54, 2224.68, 173.11, 0.82], [2401, 2845, 2412.01, 2253.17, 165.16, 0.82], [2401, 2845, 2411.32, 2290.32, 154.79, 0.82], [2401, 2845, 2410.5, 2334.57, 142.45, 0.82], [2401, 2845, 2409.57, 2384.32, 128.56, 0.82], [2401, 2845, 2408.57, 2438.02, 113.58, 0.82], [2401, 2845, 2407.53, 2494.08, 97.93, 0.82], [2401, 2845, 2406.47, 2550.92, 82.07, 0.82], [2401, 2845, 2405.43, 2606.98, 66.42, 0.82], [2401, 2845, 2404.43, 2660.68, 51.44, 0.82], [2401, 2845, 2403.5, 2710.43, 37.55, 0.775], [2401, 2845, 2402.68, 2754.68, 25.21, 0.657], [2401, 2845, 2401.99, 2791.83, 14.84, 0.497], [2401, 2845, 2401.46, 2820.32, 6.89, 0.323], [2401, 2845, 2401.12, 2838.57, 1.8, 0.163], [2401, 2845, 2401, 2845, 0, 0.045], [2401, 2845, 2401, 2845, 0, 0], [2401, 2845, 2401, 2845, 0, 0]];
  const SHUT = [["yd", "b", 1, 13], ["yt", "b", 1, 13], ["ding", "b", 1, 16], ["ct", "b", 1, 15], ["cd", "b", 1, 15], ["t3", "b", 13, 24], ["t2", "b", 14, 26], ["d3", "b", 14, 25], ["d2", "b", 15, 27], ["t1", "b", 17, 29], ["t4", "b", 17, 31], ["d1", "b", 18, 30], ["d4", "b", 18, 32], ["t5", "b", 20, 34], ["d5", "b", 21, 35], ["t6", "b", 22, 36], ["yt", "g", 23, 40], ["t7", "b", 23, 38], ["yd", "g", 23, 40], ["d6", "b", 23, 37], ["d7", "b", 24, 39], ["gold", "b", 41, 60], ["gui", "b", 41, 58], ["sky", "b", 61, 79], ["sand", "b", 61, 79]];
  const LAND = { "yt": 2206, "t1": 1969, "t2": 2227, "t3": 2428, "t4": 2039, "t5": 2345, "t6": 2655, "t7": 3028, "yd": 2838, "d1": 3100, "d2": 2870, "d3": 2619, "d4": 3041, "d5": 2735, "d6": 2423, "d7": 2049 };
  const WALK = { "51": [279, 322], "52": [257, 355], "53": [260, 374], "54": [264, 389], "55": [269, 402], "56": [276, 325, 338, 413], "57": [289, 312, 349, 422], "58": [357, 431], "59": [364, 439], "60": [370, 447], "61": [375, 454], "62": [380, 460], "63": [384, 465], "64": [387, 466], "65": [390, 468], "66": [393, 470], "67": [395, 471], "68": [398, 472], "69": [399, 473], "70": [401, 474], "71": [402, 475], "72": [403, 476], "73": [404, 476], "74": [405, 476], "75": [405, 477], "76": [282, 319, 405, 477], "77": [259, 342, 405, 477], "78": [246, 355, 405, 477], "79": [235, 366, 405, 476], "80": [227, 374, 404, 476], "81": [219, 382, 403, 475], "82": [213, 388, 402, 475], "83": [207, 394, 400, 474], "84": [201, 473], "85": [197, 472], "86": [192, 470], "87": [188, 469], "88": [185, 467], "89": [181, 466], "90": [178, 464], "91": [175, 462], "92": [173, 459], "93": [170, 457], "94": [168, 454], "95": [166, 452], "96": [165, 449], "97": [163, 445], "98": [162, 442], "99": [161, 440], "100": [160, 441], "101": [159, 442], "102": [158, 443], "103": [158, 443], "104": [158, 443], "105": [157, 444], "106": [157, 444], "107": [158, 443], "108": [158, 443], "109": [158, 443], "110": [159, 442], "111": [160, 441], "112": [161, 440], "113": [158, 439], "114": [154, 437], "115": [151, 436], "116": [148, 434], "117": [146, 432], "118": [143, 430], "119": [141, 427], "120": [139, 425], "121": [137, 422], "122": [135, 419], "123": [133, 415], "124": [132, 412], "125": [130, 407], "126": [129, 403], "127": [128, 202, 203, 398], "128": [127, 200, 209, 392], "129": [126, 199, 215, 386], "130": [126, 198, 222, 379], "131": [125, 197, 229, 372], "132": [125, 196, 239, 362], "133": [124, 196, 250, 351], "134": [124, 196, 265, 336], "135": [124, 196], "136": [124, 196], "137": [125, 196], "138": [125, 197], "139": [126, 198], "140": [126, 199], "141": [127, 200], "142": [128, 202], "143": [129, 204], "144": [130, 206], "145": [132, 209], "146": [133, 212], "147": [135, 215], "148": [137, 219], "149": [143, 223], "150": [149, 228], "151": [156, 233], "152": [164, 239], "153": [173, 246], "154": [182, 255, 283, 318], "155": [192, 268, 274, 327], "156": [203, 333], "157": [216, 338], "158": [233, 343], "159": [254, 344], "160": [259, 342], "161": [259, 342], "162": [259, 342], "163": [259, 342], "164": [259, 342], "165": [259, 342], "166": [259, 342], "167": [259, 342], "168": [259, 342], "169": [259, 342], "170": [259, 342], "171": [259, 342], "172": [259, 342], "173": [259, 342], "174": [259, 342], "175": [259, 342], "176": [259, 342], "177": [259, 342], "178": [259, 342], "179": [259, 342], "180": [259, 342], "181": [259, 342], "182": [259, 342], "183": [259, 342], "184": [259, 342], "185": [259, 342], "186": [259, 342], "187": [259, 342], "188": [259, 342], "189": [259, 342], "190": [259, 342], "191": [259, 342], "192": [259, 342], "193": [259, 342], "194": [259, 342], "195": [259, 342], "196": [259, 342], "197": [259, 342], "198": [259, 342], "199": [259, 342] };
  const EYE = "眼", BLK = "黑", FAR = 0.2667, sm = (k) => (k = k < 0 ? 0 : k > 1 ? 1 : k, k * k * (3 - 2 * k)), cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const PLATE = [];
  for (let i = 1; i <= 7; i++) PLATE.push("t" + i, "d" + i);
  const POSE_L = [1, 1, 6, 6, 6, 6, 9, 9, 9, 9, 9, 9, 9, 6, 6, 6, 1, 1], POSE_S = [1, 1, 6, 6, 6, 9, 9, 9, 9, 9, 9, 9, 9, 9, 6, 6, 6, 1, 1];
  const BEND = [0, 0.061, 0.216, 0.425, 0.648, 0.844, 0.972, 1, 1, 1, 0.984, 0.906, 0.777, 0.617, 0.445, 0.278, 0.136, 0.037, 0];
  M.qk = {
    W: 4800,
    H: 4800,
    start: [2400, 4624],
    dir: -Math.PI / 2,
    zoom: 0.6,
    tiles: ["qk/g", 4, 4],
    more: ["qk/h"],
    also: [[2400, 456]],
    packs: ["qk/idx.json"],
    warm: ["gd/a", "gt/a", "gd/b", "gt/b", "e4/c"],
    make(A, sv) {
      const h = A.hero, now = () => A.tick();
      let node = "门", fxs = [], press = {}, deny = null, pick_ = null, shut = -1, wait = 0, merge = sv.closed ? 1 : 0, mGoal = merge, want = null, armed = true, fight = false, gone = false, after = 0, warned = {}, seen = {}, tips = null, C0 = null, end = null;
      const later = (n, fn) => fxs.push([now() + n, fn]), say1 = (k, s) => {
        if (!warned[k]) {
          warned[k] = 1;
          A.toast(s);
        }
      };
      const G = (n) => [N[n][1], N[n][2]], K = (n) => [4800 - N[n][1], 5080 - N[n][2]];
      const lit = (n, sky) => {
        const v = N[n][sky ? 5 : 3];
        if (v !== 2) return v === 1;
        if (press[n] && press[n].on) return true;
        const p = ((A.now() - (sky ? 0.8 : 0)) % 3.2 + 3.2) % 3.2;
        return p < 1.6;
      };
      const solid = (n) => N[n][3] && N[n][5];
      if (!sv.met) {
        sv.met = 1;
        later(20, () => A.toast("天上也站着一个我。我走一步，他也走一步"));
      }
      function stand(n) {
        press[n] = { on: 1, t: now() };
        const g = art(n, 0), k = art(n, 1);
        if (n !== EYE) {
          if (g) A.sfx(g + "_b", 0.6);
          A.sfx(k + "_b", 0.45);
        }
      }
      function leave(n) {
        if (press[n]) {
          press[n].on = 0;
        }
      }
      function art(n, sky) {
        if (n === EYE) return null;
        const v = N[n][sky ? 5 : 3];
        if (!sky && n === "门") return null;
        if (!sky && n === BLK) return "hei";
        return (v === 0 ? "d" : v === 2 ? "x" : "g") + (sky ? "t" : "d");
      }
      stand("门");
      function step(to) {
        const from = node, slow = N[to][3] === 2 || N[to][5] === 2;
        want = null;
        press[to] = { on: 1, t: now() + 99, wait: 1 };
        return { to: G(to), ms: slow ? 500 : 560, then() {
          leave(from);
          node = to;
          stand(to);
          wait = 0;
          seen[to] = 1;
          if (to === "短桥") A.want(["ding/b", "ct/b", "cd/b", "yt/b", "yd/b"]);
          if (to === "鼎边") A.want(PLATE.map((p) => p + "/b").concat("yt/g", "yd/g"));
          if (to === "外三" && !sv.yu) A.want(["es/b", "yu/b", "hei/b"]);
          if (to === BLK && !sv.yu) feather();
          else if (to === EYE) close();
        } };
      }
      function refuse(to) {
        const a = G(node), b = G(to), dark = solid(to);
        want = null;
        if (deny) return;
        A.lock(true);
        deny = { t: now(), to, d: [b[0] - a[0], b[1] - a[1]], dark, sky: !N[to][5] || dark && !lit(to, 1) };
        h.dir = Math.atan2(deny.d[1], deny.d[0]);
        wait = 16;
        later(9, () => {
          if (!dark) A.sfx("deb_b", 0.8);
          A.sfx("el_b", 0.8);
        });
        later(37, () => {
          deny = null;
          A.lock(false);
          if (dark) say1("dark", "那两块一明一暗。等天上地下都亮了再迈");
          else if (!N[to][5]) say1("sky", "天上那块断了，他没处落脚，我也过不去");
          else say1("gnd", "脚下这块断了，换条路");
        });
      }
      function attempt(to, src) {
        if (!N[to] || !N[node][0].includes(to)) return null;
        if (solid(to) && lit(to, 0) && lit(to, 1)) return step(to);
        if (solid(to) && src === "vec") {
          want = null;
          return null;
        }
        if (src !== "tap" && wait > 0) return null;
        refuse(to);
        return null;
      }
      const dirPick = (dx, dy, min) => {
        const l = Math.hypot(dx, dy) || 1;
        let b = null, bd = min;
        for (const n of N[node][0]) {
          const ex = N[n][1] - h.x, ey = N[n][2] - h.y, d = (ex * dx + ey * dy) / l / Math.hypot(ex, ey);
          if (d > bd) {
            bd = d;
            b = n;
          }
        }
        return b;
      };
      function hop(_, dx, dy) {
        if (sv.closed) return null;
        if (node === "门" && dy > 0.7 && Math.abs(dx) < 0.6) {
          out();
          return null;
        }
        const n = dirPick(dx, dy, 0.6);
        return n ? attempt(n, "vec") : null;
      }
      function out() {
        if (gone) return;
        gone = true;
        A.leave();
        setTimeout(() => {
          gone = false;
          armed = false;
        }, 1500);
      }
      function aim(x, y, _, src) {
        if (sv.closed) return [x, y];
        if (deny || src === "hold" && wait > 0) return null;
        if (split() && topTap) {
          x = 4800 - x;
          y = 5080 - y;
        }
        let b = null, bd = 1;
        for (const n in N) {
          const d = Math.max(Math.abs(x - N[n][1]) / 125, Math.abs(y - N[n][2]) / 74);
          if (d < bd) {
            bd = d;
            b = n;
          }
        }
        if (b === node) return null;
        if (node === "门" && y > 4715) return { to: null, then: out };
        if (b && !N[node][0].includes(b)) {
          const r = known(b);
          if (r) {
            b = r;
          } else b = null;
        }
        if (!b) {
          if (Math.hypot(x - h.x, y - h.y) < 90) return null;
          b = dirPick(x - h.x, y - h.y, 0.72);
        }
        if (!b) return null;
        return { to: null, then: () => {
          const s = attempt(b, src || "tap");
          if (s) A.hop(s);
        } };
      }
      function known(t) {
        const pr = { [node]: null }, q = [node];
        for (const n2 of q) {
          if (n2 === t) break;
          for (const m of N[n2][0]) if (!(m in pr) && (seen[m] || m === "门") && solid(m)) {
            pr[m] = n2;
            q.push(m);
          }
        }
        if (!(t in pr)) return null;
        let n = t;
        while (pr[n] !== node) n = pr[n];
        if (n !== t) plan = t;
        return n;
      }
      let plan = null, topTap = false;
      function feather() {
        A.lock(true);
        pick_ = { t: now() };
        A.want(["es/b", "tip/b", "yu/b", "pose1/a", "pose6/a", "pose9/a"]);
        A.want(["fall/b", "trail/b"]);
        later(13, () => A.sfx("es_b", 0.8));
        later(21, () => {
          A.sfx("tip_b", 0.7);
          A.sfx("yu_b", 0.8);
        });
        later(40, () => {
          mGoal = 1;
        });
        later(58, () => {
          A.sfx("fall_b", 0.9);
          A.sfx("trail_b", 0.6);
        });
        later(87, () => {
          sv.yu = 1;
          A.toast("得了一根焦了尾巴的金羽");
        });
        later(104, () => {
          mGoal = 0;
        });
        later(112, () => {
          pick_ = null;
        });
        later(124, () => A.lock(false));
      }
      function close() {
        A.lock(true);
        shut = 0;
        C0 = now();
        mGoal = 1;
        A.want(["ding/b", "ct/b", "cd/b", "yt/b", "yd/b", "t3/b", "t2/b", "d3/b", "d2/b"]);
        A.shake(5, 700);
      }
      function brawl() {
        fight = true;
        A.lock(true);
        A.stopWalk();
        after = now();
        A.want(["sky/b", "sand/b"]);
        later(2, () => {
          A.sfx("sky_b", 0.9);
          A.sfx("sand_b", 0.9);
        });
        later(44, async () => {
          const w = await A.fight("tz");
          fight = false;
          A.lock(false);
          after = 0;
          if (w) {
            sv.won = 1;
            await A.solve();
            sv.sol = 1;
          } else {
            A.home();
            armed = false;
            far = false;
          }
        });
      }
      let far = false;
      if (sv.won && !sv.sol) later(30, () => {
        sv.sol = 1;
        A.solve();
      });
      if (sv.closed) {
        node = EYE;
        armed = false;
      }
      function tick() {
        const n = now();
        for (let i = 0; i < fxs.length; i++) if (fxs[i][0] <= n) {
          const f = fxs.splice(i--, 1)[0];
          f[1]();
        }
        if (wait > 0) wait--;
        if (merge !== mGoal) {
          merge = cl(merge + (mGoal > merge ? 1 : -1) / (shut >= 0 ? 12 : 15), 0, 1);
        }
        if (shut >= 0) {
          const k = n - C0 + 1;
          shut = k;
          for (const c of SHUT) if (c[2] === k && k <= 60 && !(c[0] === "yt" && c[1] === "g") && !(c[0] === "yd" && c[1] === "g")) A.sfx(c[0] + "_" + c[1], c[0][0] === "t" || c[0][0] === "d" ? 0.5 : 0.8);
          if (k === 14) A.want(["gold/b", "gui/b"]);
          if (k === 40) A.want(["sky/b", "sand/b", "sky/c", "sand/c"]);
          if (k === 40) {
            A.shake(9, 420);
            A.groundWarm("qk/h", 2400, 2540, 0.5);
          }
          const g = GUI[Math.min(59, k - 1)];
          h.x = g[0];
          h.y = g[1];
          if (k >= 62) {
            shut = -1;
            sv.closed = 1;
            end = n;
            press = {};
            A.lock(false);
            brawl();
          }
          return;
        }
        if (sv.closed && !sv.won && !fight) {
          const d = Math.hypot((h.x - 2400) / 1138, (h.y - 2540) / 697);
          if (d > 1.08) far = true;
          if (far && d < 0.86) {
            far = false;
            fight = true;
            A.lock(true);
            A.stopWalk();
            A.move([[2400, 2800]], 100 + Math.hypot(h.x - 2400, h.y - 2800) * 2.8).then(brawl);
          }
        }
        if (sv.closed) {
          if (h.y < 4480) armed = true;
          if (armed && h.y > 4640 && !gone) out();
        }
        if (plan && !A.busy() && !sv.closed) {
          const t = plan;
          plan = null;
          if (t !== node) {
            const b = known(t);
            if (b) {
              const s = attempt(b, "tap");
              if (s) A.hop(s);
              else plan = null;
            }
          }
        }
      }
      const inTile = (x, y) => {
        const t = N[node];
        return Math.abs(x - t[1]) < 34 && Math.abs(y - t[2]) < 22;
      };
      function free(x, y) {
        if (!sv.closed) return inTile(x, y);
        const r = WALK[Math.floor(y / 24)];
        if (!r) return false;
        const c = x / 8;
        for (let i = 0; i < r.length; i += 2) if (c >= r[i] + 1 && c <= r[i + 1] - 1) return true;
        return false;
      }
      const tim = (n) => press[n] && !press[n].wait ? now() - press[n].t : -1;
      function tiles(L, f, k) {
        for (const n in N) {
          if (n === EYE) continue;
          const c = G(n);
          let fade = 1;
          if (k >= 0) {
            const d = Math.hypot(c[0] - 2400, (c[1] - 2540) / 0.62);
            fade = 1 - sm((k - 10) / 14) * (1 - sm((d - 1410) / 200));
            if (fade <= 0) continue;
          }
          for (const s of [0, 1]) {
            const a = art(n, s);
            if (!a) continue;
            const p = s ? K(n) : c, o = { dx: p[0] - ORG[a][0], dy: p[1] - ORG[a][1], a: fade, id: n + s };
            let st = "a", i = f + N[n][s ? 6 : 4];
            if (N[n][s ? 5 : 3] === 2) i = Math.floor(((A.now() - (s ? 0.8 : 0)) % 3.2 + 3.2) % 3.2 * 77 / 3.2);
            const j = tim(n);
            if (press[n] && press[n].on && j >= 0) {
              st = j < 14 ? "b" : "c";
              i = j < 14 ? j : 0;
            }
            L.push([31, (g) => A.draw(g, a + "/" + st, i, o)]);
          }
        }
        if (!sv.yu) {
          const j = pick_ ? now() - pick_.t - 21 : -1;
          if (j < 0) L.push([90, (g) => A.draw(g, "tip/a", f)]);
          else if (j < 12) L.push([90, (g) => A.draw(g, "tip/b", j)]);
        }
      }
      const act = (id, k) => {
        let r = null;
        for (const c of SHUT) if (c[0] === id && k >= c[2]) r = c;
        return r;
      };
      function board(L, f, k) {
        for (const id of ["ding", "ct", "cd"]) {
          const z = id === "ding" ? 51 : 46;
          if (k < 1) L.push([z, (g) => A.draw(g, id + "/a", f, { id, still: merge > 0.5 })]);
          else if (k <= A.n(id + "/b")) L.push([z, (g) => A.draw(g, id + "/b", k - 1)]);
        }
        for (const id of [...PLATE, "yt", "yd"]) {
          const eye = id[0] === "y", c = act(id, k), z0 = LAND[id] / 1e4;
          if (!c) L.push([eye ? 53 : 12, (g) => A.draw(g, id + "/a", f, { id, still: merge > 0.5 })]);
          else if (k <= c[3]) L.push([(eye ? 70 : 65) + z0, (g) => A.draw(g, id + "/" + c[1], k - c[2], { id })]);
          else if (eye && c[1] === "b") L.push([70 + z0, (g) => A.draw(g, id + "/b", 99)]);
          else L.push([(eye ? 70 : 60) + z0, (g) => A.draw(g, id + "/c", 0, { id })]);
        }
      }
      function layers(t) {
        const L = [], f = Math.floor(t * 24), n = now();
        if (!sv.closed) {
          tiles(L, f, shut);
          board(L, f, shut);
          if (shut >= 41) {
            L.push([95, (g) => A.draw(g, "gold/b", shut - 41)]);
            if (shut <= 58) L.push([96, (g) => A.draw(g, "gui/b", shut - 41)]);
          }
        } else if (end && n - end < 10) {
          L.push([60, (g) => {
            const a = g.globalAlpha;
            g.globalAlpha = a * (1 - (n - end) / 10);
            const Q = [];
            tiles(Q, f, 61);
            board(Q, f, 61);
            Q.sort((p, q) => p[0] - q[0]);
            for (const q of Q) q[1](g);
            g.globalAlpha = a;
          }]);
        }
        if (after) {
          const j = n - after - 2;
          if (j >= 0) for (const id of ["sky", "sand"]) L.push([82, (g) => j < 19 ? A.draw(g, id + "/b", j) : A.draw(g, id + "/c", j - 19)]);
        }
        if (deny && !deny.dark) {
          const j = n - deny.t - 9;
          if (j >= 0 && j < 18) {
            const c = deny.sky ? K(deny.to) : G(deny.to);
            L.push([113, (g) => A.draw(g, "deb/b", j, { dx: c[0] - 2546, dy: c[1] - 1216, rot: deny.sky ? 0 : Math.PI, px: 2546, py: 1216, id: "deb" })]);
          }
        }
        if (pick_) {
          const k = n - pick_.t;
          if (k >= 21 && k < 58) L.push([128, (g) => A.draw(g, "yu/b", k - 21)]);
          if (k >= 58 && k < 88) L.push([126, (g) => A.draw(g, "trail/b", k - 58)], [128, (g) => A.draw(g, "fall/b", k - 58)]);
          else if (k >= 88 && k < 108) L.push([128, (g) => A.draw(g, "fall/b", 29, { s: 1 - 0.75 * sm((k - 96) / 12), px: 1006, py: 3576, a: 1 - sm((k - 104) / 4) })]);
        }
        return L;
      }
      const off = typeof document !== "undefined" ? document.createElement("canvas") : null, OS = 340;
      function pose(o, n, bend) {
        const d = (q) => A.draw(q, "pose" + n + "/a", 0, { all: 1 });
        if (!bend) return d(o);
        o.save();
        o.translate(-11 * bend, 0);
        o.save();
        o.beginPath();
        for (const p of [[-104, 8], [-69, -44], [-43, -76], [31, -76], [77, 8]]) o.lineTo(p[0], p[1]);
        o.clip();
        d(o);
        o.restore();
        o.save();
        o.translate(4, -70);
        o.rotate(0.84 * bend);
        o.translate(-4, 70);
        o.beginPath();
        o.rect(-145, -212, 300, 157);
        o.clip();
        d(o);
        o.restore();
        o.restore();
        return true;
      }
      function ghost(g, x, y, rot, a, heroDraw, k) {
        if (off.width !== OS * 2) off.width = off.height = OS * 2;
        const o = off.getContext("2d");
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = "source-over";
        o.clearRect(0, 0, OS * 2, OS * 2);
        o.setTransform(1.4, 0, 0, 1.4, OS, OS + 150);
        let rim = null, j = 0;
        const n = now();
        if (deny && n - deny.t >= 9 && n - deny.t < 27) {
          j = n - deny.t - 9;
          pose(o, POSE_L[j], 0);
          rim = ["el/b", j, false];
        } else if (pick_ && n - pick_.t >= 13 && n - pick_.t < 32) {
          j = n - pick_.t - 13;
          o.save();
          o.scale(-1, 1);
          pose(o, POSE_S[j], POSE_S[j] === 9 ? BEND[j] : 0);
          o.restore();
          rim = ["es/b", j, false];
        } else {
          o.save();
          o.translate(-h.x, -h.y);
          const ns = h.noShade;
          h.noShade = 1;
          heroDraw(o);
          h.noShade = ns;
          o.restore();
          const q = root.R1840E.heroFrame();
          rim = ["e" + q.row + (q.f >= 0 ? "/a" : "/c"), q.f >= 0 ? q.f : Math.floor(A.now() * 24), q.flip];
        }
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = "source-atop";
        o.fillStyle = "rgba(120,190,255,.34)";
        o.fillRect(0, 0, OS * 2, OS * 2);
        o.globalCompositeOperation = "source-over";
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.globalAlpha *= a;
        g.save();
        g.scale(1, 0.32);
        const r = g.createRadialGradient(0, 0, 4, 0, 0, 50);
        r.addColorStop(0, "rgba(4,10,30,.5)");
        r.addColorStop(1, "rgba(4,10,30,0)");
        g.fillStyle = r;
        g.beginPath();
        g.arc(0, 0, 50, 0, 7);
        g.fill();
        g.restore();
        g.drawImage(off, -OS / 1.4, -(OS + 150) / 1.4, OS * 2 / 1.4, OS * 2 / 1.4);
        g.restore();
        if (rim && a > 0.3 && Math.abs(rot - Math.PI) < 0.3) A.draw(g, rim[0], rim[1], { dx: x - 2400, dy: y - 456, rot: rot - Math.PI, flip: rim[2], px: 2400, py: 456, a: a * 0.9, id: "rim" });
      }
      function people(L, heroDraw) {
        const n = now();
        let gx = 0, gy = 0, sx = 4800 - h.x, sy = 5080 - h.y, rot = Math.PI, a = 0.82;
        if (deny) {
          const d = DENY[Math.min(36, n - deny.t)], q = deny.dark ? 0.45 : 1;
          gx = deny.d[0] * d[0] * q;
          gy = deny.d[1] * d[0] * q;
          const ex = -deny.d[0], ey = -deny.d[1];
          sx += (ex * d[1] + ey * d[2]) * q;
          sy += (ey * d[1] - ex * d[2]) * q;
          rot += d[3];
          if (!deny.sky && !deny.dark) {
            const u = deny.d;
            gx = u[0] * d[1] * 0.8;
            gy = u[1] * d[1] * 0.8;
          }
        }
        if (shut > 0) {
          const q = GUI[Math.min(59, shut - 1)];
          sx = q[2];
          sy = q[3];
          rot = q[4] * Math.PI / 180;
          a = q[5];
        }
        L.push([100, (g) => {
          const k = pick_ ? n - pick_.t : 0;
          if (k >= 80 && k < 94) {
            g.save();
            g.translate(h.x, h.y);
            pose(g, k < 84 || k > 90 ? 1 : 6, 0);
            g.restore();
            return;
          }
          g.save();
          g.translate(gx, gy);
          heroDraw(g);
          g.restore();
        }]);
        if (!sv.closed && a > 0.02) L.push([99, (g) => ghost(g, sx, sy, rot, a, heroDraw)]);
      }
      const split = () => !sv.closed && merge < 1;
      let vT = null, vB = null, cx = null, cy = 0;
      function views() {
        const zk = root.R1840E.zk || 1, z0 = 0.6 * zk, k = sm(merge), z = z0 * Math.pow(FAR / z0, k), W = 1280 / z, H = 360 / z;
        if (cx == null) {
          cx = h.x;
          cy = h.y;
        }
        const gx = cl(cx, W / 2, 4800 - W / 2), gy = cl(cy - 40, H / 2, 4800 - H / 2), kx = cl(4800 - cx, W / 2, 4800 - W / 2), ky = cl(5080 - cy + 40, H / 2, 4800 - H / 2);
        const mk = (x, y, fy) => {
          const X = x + (2400 - x) * k, Y = y + (fy - y) * k;
          return { x: X - W / 2, y: Y - H / 2, w: W, h: H, z };
        };
        const q = 180 / FAR;
        vT = mk(kx, ky, 2540 - q);
        vB = mk(gx, gy, 2540 + q);
      }
      function half(g, v, y, t, heroDraw, X) {
        g.save();
        g.beginPath();
        g.rect(0, y, 1280, 360);
        g.clip();
        g.translate(0, y);
        A.setView(v);
        X.world(g, v, X.jx, X.jy);
        A.ground(g, "qk/g");
        const L = layers(t);
        people(L, heroDraw);
        L.forEach((l, i) => {
          l[2] = i;
        });
        L.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
        for (const l of L) l[1](g);
        g.restore();
      }
      let lt = 0;
      function paint(g, view, t, heroDraw, X) {
        const dt = Math.min(0.1, Math.max(0, t - lt));
        lt = t;
        if (!split() && sv.closed) {
          cx = null;
          return false;
        }
        if (cx == null) {
          cx = h.x;
          cy = h.y;
        }
        const f = 1 - Math.exp(-dt * 9);
        cx += (h.x - cx) * f;
        cy += (h.y - cy) * f;
        views();
        half(g, vT, 0, t, heroDraw, X);
        half(g, vB, 360, t, heroDraw, X);
        const a = 1 - sm(merge * 1.4);
        if (a > 0.01) {
          g.save();
          g.globalAlpha = a;
          let q = g.createLinearGradient(0, 336, 0, 384);
          q.addColorStop(0, "rgba(6,4,12,0)");
          q.addColorStop(0.47, "rgba(6,4,12,.85)");
          q.addColorStop(0.53, "rgba(6,4,12,.85)");
          q.addColorStop(1, "rgba(6,4,12,0)");
          g.fillStyle = q;
          g.fillRect(0, 336, 1280, 48);
          q = g.createLinearGradient(0, 0, 1280, 0);
          q.addColorStop(0, "rgba(214,160,72,0)");
          q.addColorStop(0.5, "rgba(244,204,120,.9)");
          q.addColorStop(1, "rgba(214,160,72,0)");
          g.fillStyle = q;
          g.fillRect(0, 359, 1280, 2);
          g.restore();
        }
        A.setView(vB);
        return true;
      }
      function pick(sx, sy) {
        if (!split()) return null;
        topTap = sy < 360;
        const v = topTap ? vT : vB;
        if (!v) return null;
        return [v.x + sx / v.z, v.y + (sy - (topTap ? 0 : 360)) / v.z];
      }
      function cam() {
        if (sv.closed && fight) {
          const k = sm((now() - (end && now() - end < 60 ? end : after)) / 30);
          return [2400, 2540, FAR + (0.44 - FAR) * k, 1];
        }
        if (!sv.closed) return [2400, 2540, FAR, 1];
        return null;
      }
      function hero() {
        return null;
      }
      return { free, aim, hop, tick, layers, cam, paint, pick, base: () => sv.closed ? "qk/h" : "qk/g", st: () => ({ node, sv, shut, merge, deny: !!deny, fight, pick: !!pick_ }), toScreen: (x, y) => {
        if (!split() || !vB) {
          const v = A.view;
          return [(x - v.x) * v.z, (y - v.y) * v.z];
        }
        return [(x - vB.x) * vB.z, 360 + (y - vB.y) * vB.z];
      }, okAt: (x, y) => free(x, y) };
    }
  };
  const ORG = { gd: [2400, 4434], gt: [2400, 456], hei: [985, 3698], dd: [1410, 3364], dt: [2546, 1216], xd: [1430, 2940], xt: [3370, 2140] };
})(window);
