(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.paper || R.PATH || !window.TOWER || !TOWER.MAZE || !window.R427 || !window.R469) return;
  const { ART, ASIDE, scene, cam, pan, camJump, hold, wait, snd, team, actor, leave, fade, need, anim, segLen, faceTo, nudge, paper } = R, T2 = TOWER.MAZE.TXT[2], X = R427.TXT;
  const bare = (t) => String(t).replace(/^（[^）]*）/, "");
  const act = (t, f) => {
    if (typeof t === "string") ASIDE.set(t, { act: f });
  };
  const tip = (t, s, ms = 2e3) => act(t, async () => {
    toast(s, ms);
    await wait(120);
  });
  const still = (f) => async (t) => {
    const lk = world.locked, hd = S.hud;
    world.locked = true;
    S.hud = false;
    try {
      await f(t);
    } finally {
      S.hud = hd;
      world.locked = lk;
    }
  };
  const roar = (v) => {
    try {
      if (window.R481 && R481.HAVE.has("xf_huxiao")) R481.sfx("xf_huxiao", 0, v);
      else snd("sfx_claw", v);
    } catch (e) {
    }
  };
  const intro = (L) => scene(async () => {
    R.holdTeam();
    snd("sfx_wind", 0.6);
    await wait(500);
    await pan(2700, 660, 3.2);
    snd("sfx_wind", 0.35);
    await hold(900);
    for (const x of L) if (x[0]) await say(x[0], x[1]);
  }, { back: 1.8 });
  TOWER.MAZE.lines = /* @__PURE__ */ ((o) => function(L) {
    return L === T2.intro && world.mapName === "wyt_f2a" ? intro(L) : o.apply(this, arguments);
  })(TOWER.MAZE.lines);
  act(T2.intro[0][1], still(async () => {
    snd("sfx_wind", 0.6);
    await hold(1200);
  }));
  act(X.plaza[0][1], async () => {
    await scene(async () => {
      R.holdTeam();
      snd("sfx_wind", 0.4);
      await pan(2500, 1300, 1.5);
      await pan(2500, 1950, 2.4);
      await wait(200);
    }, { back: 0.9 });
    world.locked = true;
  });
  act(X.bow[0][1], async () => {
    await scene(async () => {
      const p = world.player;
      faceTo(p, "up");
      await wait(200);
      try {
        if (window.R1326 && R1326.K.bow) await Promise.race([R1326.K.bow(p), wait(1600)]);
      } catch (e) {
      }
      await wait(400);
      snd("sfx_buff", 0.4);
      S.flash = 0.22;
      S.flashColor = "#e8f4ff";
      await nudge(p, 0, 7, 0.16);
      await wait(260);
      await nudge(p, 0, -7, 0.35);
      snd("sfx_wind", 0.35);
      await wait(700);
    }, { back: 0.3 });
    world.locked = true;
  });
  tip(X.bowDone, "三炷香静静燃着", 1500);
  act(T2.mechLines[0], still(() => wait(1050)));
  act(T2.mechLines[1], still(async () => {
    await wait(750);
    roar(0.55);
    S.shake = 9;
    await wait(1300);
  }));
  act(T2.mechLines[2], still(() => wait(1050)));
  tip(T2.mech + "已经转开了。", T2.mech + "已经转开了", 1400);
  if (window.R1020G) R1020G.rise = /* @__PURE__ */ ((o) => async function() {
    const hd = S.hud;
    S.hud = false;
    try {
      return await o.apply(this, arguments);
    } finally {
      S.hud = hd;
    }
  })(R1020G.rise);
  for (const t of [T2.gateShut, R469.CFG && R469.CFG[2] && R469.CFG[2].gateShut]) act(t, still(async () => {
    snd("sfx_rock", 0.5);
    S.shake = 4;
    await wait(380);
  }));
  ART.hu19_kneel = { n: 2, c: 2, w: 636, h: 439, ax: 400, ay: 433, H: 413, f: 1.4, l: 1 };
  const HU = [3880, 862], HCAM = [3760, 800], HT = [[3704, 884, "right"], [3614, 832, "right"], [3522, 904, "right"]];
  const hu0 = R427.hu;
  R427.hu = async () => {
    const T = R427.T7();
    if (T.hu) return false;
    if (world.mapName !== "wyt_f2c" || !R427.give) return hu0();
    let win = false;
    await scene(async () => {
      need(["hu19_kneel", "bing2_vanish"]);
      pan(...HCAM, 1);
      await team(HT);
      snd("sfx_sword_ring", 0.3);
      await wait(500);
      for (const x of X.huMeet) if (x[0]) await say(x[0], x[1]);
      await fadeOut(220);
      await R.camOff(0);
      S.hud = true;
      const pr = R427.fightElite("huwei19", 2);
      await fadeIn(260);
      win = await pr;
      world.locked = true;
      S.scene = drawMap;
      S.hud = false;
      if (!win) {
        await fadeIn(240);
        partyRevive(0.3);
        for (const x of X.huLose) await say(x[0], x[1]);
        return;
      }
      await need(["hu19_kneel", "bing2_vanish"], 4e3);
      T.hu = 1;
      const k = actor("hu19_kneel", ...HU, {});
      await team(HT, "right", { fast: true });
      camJump(...HCAM);
      await fadeIn(260);
      snd("sfx_rock", 0.35);
      await wait(500);
      for (const x of X.huAfter) {
        if (x[0] === "叶孤星") {
          const p = world.player;
          faceTo(p, "up");
          await wait(700);
          await say(x[0], bare(x[1]));
          await wait(150);
          faceTo(p, "right");
        } else if (x[0]) await say(x[0], bare(x[1]));
        else {
          snd("sfx_ice", 0.5);
          snd("sfx_wind", 0.5);
          const b = actor("bing2_vanish", HU[0] + 6, HU[1], { loop: false, seg: [11, 19], shadow: false, k: 1.35 });
          fade(k, 0, 0.45);
          await wait(segLen("bing2_vanish", [11, 19]) * 1e3 + 250);
          leave(k, b);
        }
      }
      await R427.give("虎卫十九", [["r_shuangwen", 1]]);
    }, { back: 0.6 });
    world.locked = true;
    return true;
  };
  const COAT = [["库前挂着一排冬衣", 800], ["叶孤星掸去袖上的雪", 1900], ["衣襟翻开，护身符绣", 2700], ["白鹤翅尖上", 2200], ["叶孤星把线头掖回袖口", 900], ["袖口折得整整齐齐", 2700]];
  const ONE = [
    ["箱盖内侧钉着一张纸", () => paper("箱盖里钉着的纸", "七村共制")],
    ["西垛崩。楼旗折", (t) => paper("倒下的大旗", t)],
    ["西台来报，改以鼓换班", (t) => paper("裂了的战鼓", t)],
    ["木头上有两道刻痕", () => paper("第二道刻痕旁边", "明春再量")],
    ["冰面下有一道裂开的洞口", still(async () => {
      snd("sfx_ice", 0.5);
      await wait(300);
    })],
    ["绳子还卷在对岸的桩上", async () => {
      toast("绳子还卷在对岸的桩上，得先滑过河去", 2400);
      await wait(120);
    }],
    ["再往上，是长青剑仙亲手落的封印", async () => {
      toast("再往上，是长青剑仙亲手落的封印", 2200);
      await wait(120);
    }],
    ["（还过不去。）", async () => {
      toast("还过不去", 1400);
      await wait(120);
    }]
  ];
  for (const [k, ms] of COAT) ONE.push([k, still(async () => {
    if (k.startsWith("叶孤星掸")) snd("sfx_swing", 0.25);
    await hold(ms);
  })]);
  say = /* @__PURE__ */ ((o) => function(who, text) {
    if (!who && typeof text === "string" && R.inF2(world.mapName)) {
      const q = ONE.find((z) => text.startsWith(z[0]));
      if (q) return q[1](text);
    }
    return o.apply(this, arguments);
  })(say);
  if (window.R1020G) R1020G.look = () => scene(async () => {
    await pan(1250, 3400 - H / VZ() * 0.5, 1.9);
    await hold(2400);
  }, { back: 1.2 });
  for (const [m, x, y] of [["wyt2_6", 675, 2200], ["wyt2_9", 520, 660], ["wyt2_9", 530, 1090], ["wyt2_9", 1660, 640], ["wyt2_9", 1380, 1150]]) for (const n of TMAPS[m] && TMAPS[m].npcs || []) if (n.name === "机关" && Math.hypot((n.c + 0.5) * 64 - x, (n.r + 0.8) * 64 - y) < 40) n.cond = () => false;
  R.PATH = { intro, ONE, HT, HU };
})();
