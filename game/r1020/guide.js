(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.navGoal || !window.QUEST_ROUTE || !window.R627 || R.GUIDE) return;
  const PRE = "万妖塔二层 · ", KEY = "r1020_return", won = () => R.xfWon();
  const LABEL = { wyt_f2a: "穿过关外雪营，从北门进城", wyt2_11: "往北走，去关城街巷", wyt_f2b: "往北走，进瓮城兵器库", wyt2_4: "沿城墙登上北关城楼", wyt2_5: "去见城头上那位守将" };
  const CN = "零一二三";
  function label(m) {
    if (m === "wyt_f2c") {
      let n = 0;
      try {
        n = Object.keys(R469.ST(2).win).length;
      } catch (e) {
      }
      return n < 3 ? "转开绞盘，升起铁闸（" + Math.min(n, 3) + "/3）" : "三道铁闸都升起来了，往北上城墙";
    }
    if (S.flags && S.flags.r1806_xf2) return "再上城楼，见玄锋";   // 12-30：旧档——旧版打过玄锋、没看过新战后戏的
    return LABEL[m] || "回北关城内，往城楼去";
  }
  function sync() {
    const f = S.flags, m = world && world.mapName;
    if (!f || !S.started || !world.map) return;
    if (!R.inF2(m) || won()) {
      if (KEY in f) {
        if ((S.quest || "").startsWith(PRE)) S.quest = f[KEY] || "";
        delete f[KEY];
      }
      return;
    }
    if ("r779_return" in f) return;
    if (!(KEY in f)) f[KEY] = (S.quest || "").startsWith(PRE) ? "" : S.quest || "";
    else if (S.quest && !S.quest.startsWith(PRE)) f[KEY] = S.quest;
    const q = PRE + label(m);
    if (S.quest !== q) S.quest = q;
  }
  QUEST_ROUTE.RULES.unshift([/^万妖塔二层 · /, () => R.navGoal("__main", "wyt2_5", "玄锋", label(world.mapName))]);
  tileSetMap = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      sync();
    } catch (e) {
    }
    return r;
  })(tileSetMap);
  setInterval(() => {
    try {
      if (S.scene === drawMap && !world.locked && !battle) sync();
    } catch (e) {
    }
  }, 450);
  R.GUIDE = { sync, label };
})();
