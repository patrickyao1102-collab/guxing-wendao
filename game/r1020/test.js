(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !window.SQ_TEST_LIST || !window.SQ_GO || window.GX_RELEASE) return;
  const S0 = R.SITE, L = [
    ["start", "从关外进城（第二层从头开始，三道铁闸也重新落下）", {}, "wyt_f2a", [2700, 3400]],
    ["jie", "关城街巷（香案没点、三只箱子没开）", {}, "wyt_f2b", [2650, 3120]],
    ["weng", "瓮城兵器库（三道闸重新落下，军袍、箱子都没动过）", {}, "wyt_f2c", [2650, 3150]],
    ["qiang", "城墙之上（那场小仗还在）", {}, "wyt2_4", [2650, 2940]],
    ["book", "守城册（两条案子从这开始）", {}, S0.book.map, S0.book.at],
    ["yan1", "双鱼旗 · 见燕霜", { book: 1, yan: 1 }, S0.yan.map, S0.yan.at],
    ["yan2", "双鱼旗 · 找三面旗", { book: 1, yan: 2 }, S0.yan.map, S0.yan.at],
    ["yan3", "双鱼旗 · 插旗、打燕霜", { book: 1, yan: 3, fl: { 0: 1, 1: 1, 2: 1 } }, S0.yan.map, S0.yan.at],
    ["xin1", "一封密信 · 守门鬼兵", { book: 1, yan: 5, plant: 1, xin: 1 }, S0.guard.map, S0.guard.at],
    ["xin2", "一封密信 · 盘问孙有德", { book: 1, yan: 5, plant: 1, xin: 2 }, S0.sun.map, S0.sun.at],
    ["xin3", "一封密信 · 地窖铁盒", { book: 1, yan: 5, plant: 1, xin: 3 }, S0.cellar.map, S0.cellar.in || S0.cellar.at],
    ["xin4", "一封密信 · 对质、打孙有德", { book: 1, yan: 5, plant: 1, xin: 4 }, S0.sun.map, S0.sun.at],
    ["xin5", "一封密信 · 三万战魂归乡", { book: 1, yan: 5, plant: 1, xin: 5 }, S0.yan.map, S0.yan.at],
    ["zhou1", "趁我还清醒 · 从头", { zhou: 1 }, S0.zhou.map, S0.zhou.at],
    ["zhou2", "趁我还清醒 · 看石柱、开打", { zhou: 2 }, S0.zhou.map, S0.zhou.at],
    ["zhou4", "趁我还清醒 · 打赢以后", { zhou: 4 }, S0.zhou.map, S0.zhou.at],
    ["lu1", "拔剑的人 · 从头", { lu: 1 }, "wyt_f2a", [2440, 2160]],
    ["lu2", "拔剑的人 · 三处阵眼", { lu: 2, stele: 1 }, "wyt_f2a", [2440, 2160]],
    ["lu4", "拔剑的人 · 对剑选择", { lu: 4 }, "wyt_f2a", [2440, 2160]],
    ["am0", "阿满 · 雪里的木老虎", {}, S0.tiger.map, S0.tiger.at],
    ["am1", "阿满 · 亮灯小屋", { am: 1 }, S0.home.map, [1200, 1150]],
    ["am3", "阿满 · 爹回来吃饭", { am: 3, tiger: 1, tigerGiven: 1, xfSeen: 1 }, S0.home.map, [1200, 1150]],
    ["xf0", "玄锋 · 上城楼（两条分支都带上）", { book: 1, yan: 5, plant: 1, xin: 6, am: 2, tiger: 1 }, "wyt2_5", null],
    ["xf1", "玄锋 · 只看战后（不打）", { book: 1, yan: 5, plant: 1, xin: 6, am: 2, tiger: 1, xfMet: 1 }, "wyt2_5", null],
    ["xf2", "玄锋 · 战后城楼上（跳过八幅回忆，周栓已走）", { book: 1, yan: 5, plant: 1, xin: 6, am: 2, tiger: 1, xfMet: 1, zhou: 5 }, "wyt2_5", null],
    ["xf3", "玄锋 · 战后城楼上（什么支线都没做，十九人都在）", { xfMet: 1 }, "wyt2_5", null]
  ];
  const T0 = SQ_TEST_LIST, G0 = SQ_GO, B = L.map((q) => ({ id: "r1020_t_" + q[0], name: "二层新剧情 · " + q[1] }));
  window.SQ_TEST_LIST = () => {
    const o = T0(), g = o.find(([n]) => /万妖塔/.test(n));
    if (g) g[1] = B.concat(g[1]);
    else o.push(["万妖塔", B]);
    return o;
  };
  window.SQ_GO = (id) => {
    const m = /^r1020_t_(\w+)$/.exec(id || "");
    if (!m) return G0(id);
    const q = L.find((x) => x[0] === m[1]);
    return R.jump(q[2], q[3], q[4], q[0]);
  };
  const MID = { hero: [1135, 207, 215, 135, 35], yunting: [1288, 200, 241, 128, 35], linxue: [1236, 250, 220, 136, 37] };
  startBattle = /* @__PURE__ */ ((orig) => function(cfg) {
    const r = orig.apply(this, arguments);
    if (R.TESTING && cfg && cfg.boss) {
      let n = 0;
      const iv = setInterval(() => {
        const b = battle;
        if (!b || ++n > 40) return clearInterval(iv);
        const H = b.heroes || [];
        if (!H.length || n < 6 && H.length < 3) return;
        clearInterval(iv);
        for (const u of H) {
          const q = MID[u.ally || "hero"];
          if (!q) continue;
          const full = u.hp >= u.maxhp * 0.98;
          if (u.maxhp < q[0]) {
            u.maxhp = q[0];
            if (full) u.hp = q[0];
          }
          if (u.maxmp < q[1]) {
            u.maxmp = q[1];
            u.mp = q[1];
          }
          u.atk = Math.max(u.atk, q[2]);
          u.def = Math.max(u.def, q[3]);
          u.spd = Math.max(u.spd, q[4]);
        }
      }, 50);
    }
    return r;
  })(startBattle);
  endBattle = /* @__PURE__ */ ((orig) => async function() {
    const b = battle, r = await orig.apply(this, arguments);
    try {
      if (R.TESTING && b && b.P && S.hero.maxhp) S.hero.hp = Math.min(S.hero.hp, S.hero.maxhp);
    } catch (e) {
    }
    return r;
  })(endBattle);
  {
    const k = (/[?&]f2=(\w+)/.exec(location.search) || [])[1];
    if (k && (L.some((q) => q[0] === k) || /^jiao[a-d]$/.test(k) && window.R987) && window.TJ1220) {
      let ok = 0;
      try {
        ok = sessionStorage.getItem("r1020_f2") === k;
      } catch (e) {
      }
      if (!ok) {
        const iv = setInterval(() => {
          if (document.readyState !== "complete") return;
          clearInterval(iv);
          try {
            sessionStorage.setItem("r1020_f2", k);
          } catch (e) {
            return;
          }
          TJ1220.go("xiashan");
        }, 200);
      } else {
        let n = 0;
        const iv = setInterval(() => {
          try {
            if (!S.started || !world.map || !world.player || world.locked || dialog || battle) {
              n = 0;
              return;
            }
            if (++n < 3) return;
            clearInterval(iv);
            sessionStorage.removeItem("r1020_f2");
            R.TESTING = true;
            window.SQ_GO(/^jiao/.test(k) ? "r987_" + k.slice(4) : "r1020_t_" + k);
          } catch (e) {
          }
        }, 300);
      }
    }
  }
  R.jump = async (set, map, at, k) => {
    R.TESTING = true;
    const f = R.F();
    f.r1020 = Object.assign({ luOld: 0 }, JSON.parse(JSON.stringify(set)));
    f.sq = f.sq || {};
    for (const id in R.QS) {
      delete f.sq[id];
    }
    for (const a of ["yunting", "linxue"]) try {
      if (!(S.party || []).includes(a)) joinParty(a);
    } catch (e) {
    }
    S.hero.lv = Math.max(S.hero.lv, 21);
    try {
      partyRest();
    } catch (e) {
    }
    for (const id in R.QS) {
      const o = R.QS[id], n = o.st();
      if (n) o.set(n, true);
    }
    if (/^(jie|weng|qiang|start)$/.test(k)) {
      try {
        const L2 = R469.LOOT2();
        for (const q in L2) delete L2[q];
        R427.RUN.f2 = {};
        delete f.coatBrushed;
        delete f.coatRead;
        const s = R627.FS("f2x");
        for (const q of ["west", "east", "4.clear.1"]) delete s[q];
      } catch (e) {
      }
    }
    if (k === "weng") {
      try {
        R469.ST(2).win = {};
        R427.T7().hu = 0;
      } catch (e) {
      }
    }
    if (!/^(start|jie|weng)$/.test(k)) {
      try {
        const w = R469.ST(2);
        w.win = w.win || {};
        for (const o of R619_F2.courts.c.objs) if (o.type === "绞盘") w.win[o.id] = 1;
      } catch (e) {
      }
    }
    if (k === "start") {
      try {
        R469.ST(2).win = {};
        R427.T7().hu = 0;
        const s = R627.FS("f2x");
        delete s.bossWon;
        delete s._postSeen;
        delete s._stageSeen;
        delete s._bossMet;
      } catch (e) {
      }
    }
    if (map === "wyt2_5") {
      const s = R627.FS("f2x");
      if (/^xf[123]$/.test(k)) s.bossWon = true;
      else delete s.bossWon;
      delete s._postSeen;
      delete s._stageSeen;
      await R.goTo(map, /^xf[123]$/.test(k) ? [1678, 1200] : [600, 1700], "up");
      if (/^xf[123]$/.test(k)) {
        R.XF.skipMem = k !== "xf1";
        for (let i = 0, n = 0; i < 300 && n < 8; i++) {
          await R.wait(100);
          n = world.mapName === map && !R.busy() && !(S.fade > 0.05) && !(window.LOADING_SHOWN && LOADING_SHOWN() > 0.05 && i < 120) ? n + 1 : 0;
        }
        await R.XF.post();
        try {
          R627.applyDyn();
        } catch (e) {
        }
        world.locked = false;
      }
      return;
    }
    await R.goTo(map, k === "am0" ? [at[0] + 120, at[1] + 40] : [at[0] - (map === "wyt_f2a" ? 0 : 150), at[1] + 60], "up");
  };
})();
