(function() {
  "use strict";
  const M = window.R1020_MAPS, X = window.R622_F2X, K = window.R622_F2K;
  if (!M || !X || !M["5"] || /[?&]r1020mapoff/.test(location.search)) return;
  const SHORT = window.R1020_SHORT = /[?&]f2short/.test(location.search);
  const V = "?v=1", IMR = {}, GS = 0.8;
  const lz = (key, src, g) => {
    try {
      Object.defineProperty(IMG, key, { configurable: true, get() {
        let im = IMR[key];
        if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2e3 && im._n < 6) {
          const n = im._n + 1;
          im = null;
          IMR["_n" + key] = n;
        }
        if (!im) {
          im = IMR[key] = new Image();
          im._t = performance.now();
          im._n = IMR["_n" + key] || 0;
          im._m = src.split("/")[2];
          if (g) {
            im.__gs = g.gs || GS;
            im.__pw = g.w;
            im.__ph = g.h;
          }
          im.src = src + V + (im._n ? "&r=" + im._n : "");
        }
        return im.complete && im.naturalWidth ? im : void 0;
      } });
    } catch (e) {
    }
  };
  const go = (id, x, y, rect, to, spawn, label, req) => ({ k: "go", id, x, y, r: 96, when: "always", to, req: req || "", spawn, rect, label });
  const seg = (k, id, name, rs, ev, dyn) => {
    const m = M[k];
    for (const o of m.ov) lz("r627_2" + k + "_" + o[5], "r1020/m/" + k + "/" + o[5] + ".webp");
    lz("r627_2" + k + "_base", "r1020/m/" + k + "/base.webp", m);
    return { k, id, name, w: m.w, h: m.h, mask: m.mask, mcols: m.mcols, ov: m.ov, ev, dyn: dyn || [], rs, ent: {}, init: {}, r1020: 1 };
  };
  const S = X.segs, at = S.findIndex((s) => s.k === "5"), i4 = S.findIndex((s) => s.k === "4"), M3 = window.R1020_M3;
  if (M3 && M3.on) {
    M["4"] = M3.m4;
    const o4 = S[i4], E = (id, o) => Object.assign({}, o4.ev.find((e) => e.id === id), o);
    S[i4] = seg("4", "04_城墙之上", "城墙之上", [2500, 3e3], [
      E("断柱梯", { y: 3230, rect: [2200, 3210, 600, 46], spawn: [2500, 520], label: "下到瓮城" }),
      E("雪尾铜槛", { y: 590, rect: [2340, 560, 320, 47], spawn: [310, 2200], label: "上北关城楼" }),
      E("西垛倒旗", { x: 1708, y: 2e3 }),
      E("东台裂鼓", { x: 3483, y: 1900 }),
      E("望街", { x: 1250, y: 2620 }),
      E("1", { x: 1808, y: 1150, r: 170 })
    ]);
  }
  const s4 = S[i4];
  S[at] = seg("5", "05_北关城楼", "北关城楼", [310, 2200], [
    SHORT ? go("下城楼", 305, 2360, [150, 2330, 310, 60], "stage:11:", [2400, 720], "下城楼，回城内") : go("下城楼", 305, 2360, [150, 2330, 310, 60], "stage:4:", [2500, 760], "回城墙之上"),
    { k: "go", id: "塔梯", x: 2420, y: 860, r: 96, when: "bossWon", to: "stage:6:", req: "bossWon", spawn: null, rect: [2350, 830, 140, 50], label: "上第三层" },
    { k: "boss", id: "玄锋", x: 1678, y: 700, r: 150, when: "!bossWon", enemy: "玄锋", set: { bossWon: true } }
  ], []);
  const e4 = s4 && s4.ev.find((e) => e.to === "stage:5:");
  if (e4) e4.spawn = [310, 2200];
  if (M3 && M3.on) for (const m in M3.an) {
    const A = M3.an[m], d = "r1020/m/" + A.dir + "/", K2 = (n) => lz("r1020a_" + A.dir + n, d + n + ".webp");
    for (const a of A.a) K2(a[0]);
    for (const a of A.s) {
      K2(a.n);
      if (a.n2) K2(a.n2);
    }
    if (A.dir === "3") ["coat1", "coat2"].forEach(K2);
    if (A.dir === "4") K2("cloud");
    else K2("crate_open");
  }
  S.push(seg("10", "10_城外冰河", "城外冰河", [760, 2540], [go("回关外", 735, 2660, [520, 2640, 430, 55], "stage:1:", [2900, 3660], "回关外")]));
  S.push(seg("11", "11_北关城内", "北关城内", [2400, 2640], [
    go("南门", 2400, 2850, [2230, 2820, 340, 60], "stage:1:", [2700, 780], "出城，回关外"),
    SHORT ? go("北门", 2400, 600, [2250, 590, 300, 50], "stage:5:", [310, 2200], "上北关城楼") : go("北门", 2400, 600, [2250, 590, 300, 50], "stage:2:", [2500, 3180], "往关城街巷、城楼"),
    go("大粮仓", 3810, 1880, [3650, 1850, 320, 55], "stage:12:", [1100, 1760], "进大粮仓")
  ]));
  S.push(seg("12", "12_大粮仓", "大粮仓", [1100, 1740], [go("出粮仓", 1100, 1880, [880, 1850, 440, 60], "stage:11:", [3810, 1990], "出粮仓")]));
  S.push(seg("13", "13_粮食地窖", "粮食地窖", [250, 610], []));
  lz("r1020_hole", "r1020/m/12/hole.webp");
  if (window.MAP_ZOOM == null && typeof MAP_ZOOM === "undefined") {
  }
  const s9 = K && K.segs.find((s) => s.k === "9");
  if (s9) {
    s9.ev = s9.ev.filter((e) => e.k !== "go");
    s9.name = "亮灯的小屋";
  }
  try {
    R846Memory.onLeave((name) => {
      for (const key in IMR) {
        const im = IMR[key];
        if (!im || !im._m || ({ 2: "wyt_f2b", 3: "wyt_f2c" }[im._m] || "wyt2_" + im._m) === name) continue;
        R846Memory.drop(im);
        delete IMR[key];
        delete IMR["_n" + key];
      }
    });
  } catch (e) {
  }
  window.R1020M = { M, IMR };
})();
