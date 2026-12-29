(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.fight || R.CASE) return;
  const { ST, sec, play, need, spr, actor, anim, once, leave, fade, spot, near, cam, pan, hold, team, trio, mate, faceTo, tick, nudge, walk, tremble, flicker, held, scene, fx, screen, quest, SITE, snd, wait, now, sm, lenOf, frameAt, faceAll, xfWon } = R;
  const T = (i, n) => sec("an", i, n);
  async function run(list, cues = []) {
    R.hushIn(1);
    try {
      for (const x of list) {
        const c = cues.find((q) => x[1].startsWith(q[0]));
        if (R.isAside(x[0], x[1])) {
          R.unturn();
          try {
            await (c ? c[1]() : R.aside(x[1]));
          } catch (e) {
            console.warn("R1020 动作", e);
          }
          continue;
        }
        if (c) {
          const p = c[1]();
          if (c[2]) await p;
        }
        await say(x[0], x[1]);
        if (c && c[3]) await c[3]();
      }
    } finally {
      R.hushIn(0);
    }
  }
  R.run = run;
  const Y = SITE.yan, FL = SITE.flags, flagN = () => Object.keys(ST().fl || {}).length;
  const QY = quest({
    id: "r1020_yan",
    key: "yan",
    last: 5,
    name: "【万妖塔】双鱼旗",
    giver: [SITE.book.map, "守城册"],
    where: "万妖塔二层 · 北关城里的守城册",
    cond: () => !!ST().book,
    desc: "守城册上写着：将军致信燕军，求放百姓出城。燕军没有回信。",
    reward: { items: [["g_shui3", 1], ["q_jing", 3]], gold: 900, exp: 900 },
    goals: { 1: "前往城外冰河，与冰面上擦枪的女将残魂燕霜交谈。", 2: () => "沿冰河两岸找回三面裹着军魂的赤红双鱼战旗。（" + flagN() + "/3）", 3: "返回冰河中央插回三面战旗，与燕霜堂堂正正打一场。", 4: "听燕霜吐露心结，进城追查回信下落。" },
    target: (n) => n === 2 ? (FL.find((f, i) => !(ST().fl || {})[i] && f.map === world.mapName) || FL.find((f, i) => !(ST().fl || {})[i])) && ((f) => [f.map, f.name])(FL.find((f, i) => !(ST().fl || {})[i] && f.map === world.mapName) || FL.find((f, i) => !(ST().fl || {})[i])) : [Y.map, "燕霜"]
  });
  const QX = quest({
    id: "r1020_xin",
    key: "xin",
    last: 6,
    name: "【万妖塔】一封密信",
    giver: [SITE.guard.map, "守门的鬼兵"],
    where: "万妖塔二层 · 北关城门口",
    cond: () => QY.done(),
    desc: "燕霜说回信送进了北关，守城册上却写着没有回信。两边对不上。",
    reward: { items: [["juan4", 1], ["q_jing", 4]], gold: 1200, exp: 1200 },
    goals: { 1: "前往北关城门口，向守门的鬼兵残魂打听当年回信的下落。", 2: "前往城东大粮仓，盘问监军孙有德并识破他的谎言。", 3: "探查粮仓地窖，打开铁盒取出当年被藏匿的密信。", 4: "回到粮仓大厅当面对质，击败孙有德。", 5: "将密信带回城外冰河交给燕霜，送她与三万战魂归乡。" },
    target: (n) => n === 1 ? [SITE.guard.map, "守门的鬼兵"] : n === 2 || n === 4 ? [SITE.sun.map, "孙有德"] : n === 3 ? [SITE.cellar.map, R.NEW ? "贴着镇魂符的铁盒" : "粮仓地窖"] : [Y.map, "燕霜"]
  });
  spot(SITE.book.map, "守城册", ...SITE.book.at, async () => {
    lock();
    try {
      snd("ui_click", 0.5);
      await R.paper("守城册", ["北关守将　玄锋", "将军致信燕军，求放百姓出城。燕军没有回信。"]);
      if (!ST().book) {
        ST().book = 1;
        QY.set(1);
      }
    } finally {
      world.locked = false;
    }
  }, { h: 90 });
  const lock = R.lockAll;
  R.WANT.push(() => !ST().book && world.mapName === SITE.book.map ? "守城册" : null);
  const yanClip = () => {
    const s = ST();
    return { clip: (s.yan || 0) <= 1 ? "yan_wipe" : "yan_idle", flip: (s.yan || 0) > 1 };
  };
  spot(Y.map, "燕霜", ...Y.at, () => talkYan(), { h: 180, clip: yanClip, cond: () => !!ST().book && !QX.done() });
  const planted = () => !!ST().plant;
  const OLD3 = ["flag_a_old", "flag_b_old", "flag_c_old"];
  ["a", "b", "c"].forEach((k) => {
    R.ART["flag_" + k + "_old"] = R.ART["flag_" + k];
  });
  const CLIP3 = ["flag_a", "flag_b", "flag_c"], FIRE3 = ["fire_a", "fire_b", "fire_c"];
  SITE.plant.forEach((p, i) => spot(Y.map, "双鱼战旗", p[0], p[1], async () => {
    if (QX.done()) {
      snd("sfx_wind", 0.45);
      await wait(500);
    }
  }, { h: 200, noLabel: true, clip: () => ({ clip: (QX.done() ? OLD3 : CLIP3)[i], shadow: false }), cond: () => planted() && !HIDE.flags }));
  const HIDE = { flags: false, yan: false };
  const stageYan = (clip) => {
    const a = R.actorOf("燕霜");
    if (a) a.hidden = true;
    return actor(clip, Y.at[0], Y.at[1], { flip: clip !== "yan_wipe" });
  };
  const unstage = () => {
    const a = R.actorOf("燕霜");
    if (a) {
      a.hidden = false;
      a.r1020 = null;
    }
  };
  async function talkYan() {
    const s = ST(), n = s.yan || 0, me = R.actorOf("燕霜");
    if (me && me.r1020 && n > 1) me.r1020.flip = world.player.x <= me.x;
    if (QX.st() === 5) return finale();
    if (QY.done()) {
      const t = T(3);
      await say("燕霜", t[t.length - 1][1]);
      return;
    }
    if (n <= 1) return meet();
    if (n === 2) {
      const t = T(0);
      await say("燕霜", t.find((x) => x[1].startsWith("少年，帮我找回"))[1]);
      return;
    }
    if (n === 3) return duel();
    if (n === 4) return heart();
  }
  async function meet() {
    await scene(async () => {
      await need(["yan_wipe", "yan_rise", "yan_idle"]);
      need(["yan_command", "far_rise", "far_idle"]);
      const a = stageYan("yan_wipe");
      await pan(...Y.cam, 1.5);
      await hold(900);
      await team(Y.team);
      await run(T(0), [
        ["城外冰河寒雾浓重", () => {
        }],
        ["听见脚步声", async () => {
          snd("sfx_swing", 0.35);
          await once(a, "yan_rise", "yan_idle");
          await wait(220);
          anim(a, "yan_idle", { flip: true });
          S.shake = 5;
          snd("sfx_wind", 0.8);
          await Promise.all(trio().map((q) => nudge(q, -24, 0, 0.3)));
          await wait(200);
        }],
        // 提枪往冰上一顿，两岸冰面底下的残魂一排排亮起来，又被风吹散
        ["她银枪往冰面重重一顿", async () => {
          if (R.im("yan_command")) {
            anim(a, "yan_command", { loop: false, seg: [12, 16] });
            await wait(430);
            anim(a, "yan_idle");
          }
          S.shake = 10;
          snd("sfx_ice", 0.8);
          snd("sfx_rock", 0.4);
          cam(Y.cam[0], Y.cam[1] - (R.NEW ? 290 : 60), 0.9);
          const L = ARMY.far.map((p) => actor("far_rise", p[0], p[1], { loop: false, next: "far_idle", shadow: false, a: 0.55 }));
          await wait(2e3);
          snd("sfx_wind", 0.5);
          await Promise.all(L.map((q) => fade(q, 0, 0.7)));
          leave(...L);
          cam(...Y.cam, 0.9);
        }]
      ]);
      ST().yan = 2;
      leave(a);
      unstage();
    });
    QY.set(2);
  }
  async function pull(q) {
    const p = world.player;
    if (!q) return;
    faceTo(p, q.x >= p.x ? "right" : "left");
    await wait(280);
    S.shake = 6;
    snd("sfx_ice", 0.75);
    q.r1020 = Object.assign({}, q.r1020, { lock: 1 });
    await tick(0.65, (u) => {
      if (q.r1020) {
        q.r1020.dy = -56 * sm(u);
        q.r1020.a = 1 - Math.max(0, u - 0.45) / 0.55;
      }
    });
  }
  FL.forEach((f, i) => spot(
    f.map,
    f.name,
    ...f.at,
    async () => {
      const s = ST();
      if ((s.yan || 0) !== 2) return;
      await scene(async () => {
        await cam(f.at[0], f.at[1] - 40, 0.8);
        if (f.wolf) {
          await fadeOut(220);
          await R.camOff(0);
          S.hud = true;
          const pr = TOWER.fightMobs(2, ["tw_shuanglang", "tw_shuanglang", "tw_shuanglang"]);
          await fadeIn(240);
          const win = await pr;
          world.locked = true;
          S.scene = drawMap;
          S.hud = false;
          await fadeIn(200);
          if (!win) {
            partyRevive(0.3);
            toast("养好伤再来", 2200);
            return;
          }
        }
        s.fl = s.fl || {};
        const t = T(1, f.sec).filter((x) => x[0]), end = (x) => x[1].startsWith("三面齐了");
        await pull(R.actorOf(f.name));
        s.fl[i] = 1;
        R.sync();
        snd("ui_confirm", 0.5);
        await play(t.filter((x) => !end(x) || flagN() >= 3));
        if (flagN() >= 3 && !t.some(end)) await play(T(1, FL[2].sec).filter(end));
        toast("双鱼战旗 " + flagN() + " / 3", 2e3);
        if (flagN() >= 3) QY.set(3);
      });
    },
    { h: 170, noLabel: true, clip: () => ({ clip: f.img, shadow: false }), cond: () => (ST().yan || 0) === 2 && !(ST().fl || {})[i] }
  ));
  const ARMY = SITE.army;
  function army(a = 1) {
    const out = [];
    for (const p of ARMY.far) out.push(actor("far_rise", p[0], p[1], { loop: false, next: "far_idle", shadow: false, a }));
    for (const p of ARMY.near) out.push(actor("near_rise", p[0], p[1], { loop: false, next: "near_idle", shadow: false, a }));
    return out;
  }
  const armyDo = (L, k) => {
    for (const a of L) {
      const far = a.r1020.clip.startsWith("far");
      anim(a, (far ? "far_" : "near_") + k, { loop: false, next: null });
    }
  };
  async function duel() {
    const s = ST();
    let win = false;
    await scene(async () => {
      const again = !!s.plant;
      await need(["yan_idle", ...CLIP3, "near_rise", "near_idle", "far_rise", "far_idle"]);
      const a = stageYan("yan_idle");
      cam(...Y.cam, 1.2);
      await team(Y.team);
      const t = T(2);
      if (!again) {
        HIDE.flags = true;
        s.plant = 1;
        const pl = [];
        for (let i = 0; i < 3; i++) {
          const q = actor(CLIP3[i], ...SITE.plant[i], { shadow: false, dy: -84, a: 0 });
          pl.push(q);
          await tick(0.2, (u) => {
            q.r1020.dy = -84 * (1 - u * u);
            q.r1020.a = u;
          });
          S.shake = 7;
          snd("sfx_ice", 0.75);
          snd("sfx_rock", 0.3);
          await wait(320);
        }
        HIDE.flags = false;
        R.sync();
        leave(...pl);
        await wait(300);
      }
      const L = army(0.5);
      await wait(again ? 300 : 2100);
      await play(again ? [t[2]] : t.slice(2));
      leave(...L);
      leave(a);
      win = await R.fight("yan", "冰河 · 燕霜");
      unstage();
      R.drop(["near_rise", "near_idle", "far_rise", "far_idle"]);
      if (!win) {
        await fadeIn(200);
        return;
      }
      QY.set(4, true);
      const b = stageYan("yan_idle"), p = world.player, more = T(2, "战斗中").filter((x) => x[0]).slice(R.said == null ? 2 : R.said);
      await team(Y.team, "right", { fast: true });
      R.camJump(...Y.cam);
      p.x = Y.at[0] - 150;
      p.y = Y.at[1] + 10;
      R.strike(p, "atk", "right");
      await fadeIn(400);
      if (more.length) await play(more);
      snd("sfx_sword_ring", 0.7);
      await wait(1e3);
      R.rest(p);
      snd("sfx_swing", 0.3);
      await wait(350);
      await walk(p, ...Y.team[0]);
      await wait(200);
      leave(b);
      unstage();
      await heart1();
    });
    if (!win) toast("养好伤、备足丹药再来，旗还插在这儿", 2600);
    else await afterHeart();
  }
  async function heart1() {
    const a = stageYan("yan_idle");
    cam(...Y.cam, 0.6);
    await run(T(3), [
      ["燕霜收枪退后半步", async () => {
        snd("sfx_swing", 0.35);
        await nudge(a, 30, 0, 0.4);
        await wait(300);
      }],
      ["她笑声渐歇", async () => {
        await flicker(a);
        await wait(250);
      }]
    ]);
    await nudge(a, -30, 0, 0.35);
    leave(a);
    unstage();
    ST().yan = 5;
  }
  async function heart() {
    await scene(async () => {
      cam(...Y.cam, 1);
      await team(Y.team);
      await heart1();
    });
    await afterHeart();
  }
  async function afterHeart() {
    QY.set(5, true);
    await QY.pay();
    QX.set(1);
  }
  const G = SITE.guard;
  spot(G.map, "守门的鬼兵", ...G.at, async () => {
    if (QX.st() !== 1) {
      await say("鬼兵", "……");
      return;
    }
    await scene(async () => {
      await need(["guard_idle"]);
      cam(...G.cam, 1);
      await team(G.team);
      const g = R.actorOf("守门的鬼兵");
      await run(T(4), [["……燕军快马", async () => {
        await wait(500);
        if (g && g.r1020) g.r1020.flip = true;
        await wait(450);
      }, true]]);
    });
    QX.set(2);
  }, { h: 180, clip: () => ({ clip: "guard_idle" }), cond: () => QX.st() >= 1 && !QX.done() });
  const U = SITE.sun;
  const holeAt = U.hole;
  spot(U.map, "孙有德", ...U.at, () => talkSun(), { h: 185, clip: () => ({ clip: "sun_idle" }), cond: () => QX.st() >= 1 && QX.st() < 5 });
  const CL = SITE.cellar, openHole = () => QX.st() >= 3;
  let LID = 0;
  if (R.NEW) {
    R.LOW.push(() => {
      if (world.mapName !== U.map || !openHole()) return;
      const i = IMG.r1020_hole;
      if (!i) return;
      const t = LID ? (now() - LID) / 0.4 : 1;
      if (t >= 1) {
        LID = 0;
        ctx.drawImage(i, 1357, 465, 238, 206);
        return;
      }
      const ky = i.height / 206, b = IMG.r627_212_base, kb = b ? (b.naturalWidth || b.width) / 2200 : 0, u = t < 0.45 ? 1 - t / 0.45 : 0, v = t < 0.45 ? 0 : Math.sin((t - 0.45) / 0.55 * Math.PI / 2);
      ctx.drawImage(i, 0, 104 * ky, i.width, 102 * ky, 1357, 569, 238, 102);
      if (u > 0.02 && b) ctx.drawImage(b, 1360 * kb, 568 * kb, 234 * kb, 100 * kb, 1360, 569, 234, 100 * u);
      if (v > 0.02) ctx.drawImage(i, 0, 0, i.width, 104 * ky, 1357, 569 - 104 * v, 238, 104 * v);
    });
    spot(U.map, "粮仓地窖", ...holeAt, () => R.goTo(CL.map, CL.in, "down"), { h: 90, cond: openHole, go: CL.map });
    spot(CL.map, "木梯", 232, 500, () => R.goTo(U.map, CL.out, "left"), { h: 200, go: U.map });
    spot(CL.map, "贴着镇魂符的铁盒", ...CL.at, async () => {
      if (QX.st() === 3) return cellar();
      toast("空的箱子");
    }, { h: 70, noLabel: true, clip: () => ({ clip: QX.st() >= 4 ? "t_box2" : "t_box", shadow: false }) });
  } else spot(U.map, "粮仓地窖", ...holeAt, async () => {
    if (QX.st() === 3) return cellar();
  }, { h: 90, clip: () => ({ clip: "t_hole", shadow: false }), cond: () => openHole() && !QX.done() });
  const stageSun = (clip) => {
    const a = R.actorOf("孙有德");
    if (a) a.hidden = true;
    return actor(clip, U.at[0], U.at[1]);
  };
  async function talkSun() {
    const n = QX.st();
    if (n === 2) {
      await scene(async () => {
        await need(["sun_idle", "sun_walk"]);
        const a = stageSun("sun_idle");
        cam(...U.cam, 1);
        await team(U.team);
        await run(T(5), [
          ["孙有德拢着长袖轻轻摇头", async () => {
            anim(a, "sun_idle");
            await wait(1500);
          }],
          ["孙有德眼皮一跳", async () => {
            await Promise.all([tremble(a, 0.45, 2.5), nudge(a, -20, 0, 0.25)]);
            await wait(450);
          }],
          // 身子一抖，退了半步
          ["叶孤星顺着眼角往后角一扫", async () => {
            const p = world.player;
            faceTo(p, "right");
            fx((t) => {
              if (t > 2.6) return false;
              if (R.NEW) R.glow(holeAt[0], holeAt[1] - 95, 80, 2, 200);
              else R.glow(holeAt[0], holeAt[1] + 8, 70, 2, 170);
            });
            await pan(holeAt[0] - (R.NEW ? 200 : 60), holeAt[1], 0.9);
            await hold(1100);
            faceTo(p, U.team[0][2]);
          }],
          ["真烧了？", () => cam(...U.cam, 0.7)],
          ["云霆挥剑挑飞", async () => {
            const f = mate("yunting") || (world.followers || [])[0];
            cam(holeAt[0] - (R.NEW ? 200 : 60), holeAt[1], 0.9);
            if (f) {
              await walk(f, ...R.NEW ? [holeAt[0] - 108, holeAt[1] - 30] : [holeAt[0] - 90, holeAt[1] + 40], "right", 420);
              await wait(150);
              R.strike(f, "atk", "right");
            }
            snd("sfx_swing", 0.7);
            await wait(130);
            LID = now();
            ST().xin = 3;
            R.sync();
            snd("sfx_rock", 0.5);
            S.shake = 8;
            await wait(520);
            if (f) R.rest(f);
            await hold(1300);
          }]
        ]);
        leave(a);
        const b = R.actorOf("孙有德");
        if (b) b.hidden = false;
      });
      QX.set(3);
      return;
    }
    if (n === 4) return face();
    if (n === 3) {
      await say("孙有德", T(5).find((x) => x[1].startsWith("那是……那是"))[1]);
      return;
    }
    if (n === 1) await say("孙有德", T(5)[2][1]);
  }
  async function cellar() {
    await scene(async () => {
      await need(["t_box", "t_box2"]);
      let box = null;
      if (R.NEW) cam(CL.at[0] - 90, CL.at[1] - 40, 1);
      else {
        await fadeOut(320);
        box = actor("t_box", ...CL.at, { shadow: false });
        R.camJump(CL.at[0] - 60, CL.at[1]);
      }
      await team(CL.team || [[CL.at[0] - 130, CL.at[1] + 40, "right"], [CL.at[0] - 210, CL.at[1], "right"], [CL.at[0] - 200, CL.at[1] + 80, "right"]], "right", { fast: !R.NEW });
      if (!R.NEW) await fadeIn(320);
      let letter = null;
      await hold(400);
      await run(T(6), [["叶孤星削断铜锁", async () => {
        const p = world.player;
        await walk(p, CL.at[0] - 112, CL.at[1] + 16, "right", 240);
        await wait(150);
        R.strike(p, "atk", "right");
        snd("sfx_swing", 0.7);
        await wait(130);
        S.shake = 5;
        snd("sfx_rock", 0.3);
        if (box) anim(box, "t_box2");
        else {
          const a = R.actorOf("贴着镇魂符的铁盒");
          if (a) {
            a.r1020.clip = "t_box2";
            a.r1020.lock = 1;
          }
        }
        await wait(480);
        R.rest(p);
        await wait(200);
        letter = held("t_letter", { x: CL.at[0], y: CL.at[1] }, 0, -18, { k: 1.3 });
        snd("ui_click", 0.4);
        await letter.to(p, 26, -84, 0.6);
        await wait(500);
      }]]);
      if (letter) letter.off();
      if (box) leave(box);
      toast("得到 燕霜的密信", 2200);
      ST().xin = 4;
    });
    QX.set(4);
  }
  async function face() {
    let win = false;
    const s = ST();
    await scene(async () => {
      await need(["sun_idle", "sun_trans"]);
      const a = stageSun("sun_idle");
      cam(...U.cam, 1);
      await team(U.team);
      const t = T(7);
      const letter = held("t_letter", world.player, -28, -84, { k: 1.3 });
      if (!s.sunSeen) {
        await run(t, [
          ["叶孤星捏着信跃出地窖", async () => {
            snd("ui_click", 0.4);
            await wait(550);
            S.shake = 3;
            await Promise.all([nudge(a, -34, 0, 0.28), tremble(a, 0.5, 3)]);
            await wait(300);
          }],
          ["他满身执念骤然炸开", async () => {
            S.shake = 8;
            snd("sfx_charge", 0.6);
            anim(a, "sun_trans", { loop: false });
            await wait(700);
            letter.off();
            S.shake = 10;
            snd("sfx_boom", 0.4);
            trio().forEach((q) => nudge(q, 40, 0, 0.3));
            await wait(lenOf("sun_trans") * 1e3 - 600);
          }]
        ]);
        s.sunSeen = 1;
      } else {
        snd("sfx_charge", 0.5);
        anim(a, "sun_trans", { loop: false });
        await wait(lenOf("sun_trans") * 1e3);
      }
      letter.off();
      leave(a);
      win = await R.fight("sun", "大粮仓 · 孙有德");
      if (!win) {
        const q = R.actorOf("孙有德");
        if (q) q.hidden = false;
        await fadeIn(200);
        return;
      }
      await need(["sunh_idle", "sunh_ash"]);
      s.xin = 5;
      const b = actor("sunh_idle", U.at[0], U.at[1]);
      await team(U.team, "right", { fast: true });
      R.camJump(...U.cam);
      await fadeIn(400);
      await run(T(7, "战斗之后"), [["绿火熄灭", () => hold(1200)], ["惨绿魂火彻底散尽", async () => {
        snd("sfx_wind", 0.5);
        anim(b, "sunh_ash", { loop: false });
        await wait(lenOf("sunh_ash") * 1e3 + 500);
      }]]);
      leave(b);
    });
    if (win) QX.set(5);
    else toast("养好伤、备足丹药再来", 2400);
  }
  async function finale() {
    await scene(async () => {
      await need(["yan_idle", "yan_command", "yan_hold", "t_letter"]);
      const a = stageYan("yan_idle");
      cam(...Y.cam, 1.2);
      await team(Y.team);
      let L = [], fires = null;
      need(["near_rise", "near_idle", "far_rise", "far_idle", ...FIRE3]);
      const t = T(8), flagsTo = (K) => {
        for (const q of world.actors || []) if (q.npc && q.npc.name === "双鱼战旗" && q.npc.r1020s) {
          const i = SITE.plant.findIndex((p) => Math.abs(p[0] - q.x) < 40 && Math.abs(p[1] - q.y) < 60);
          if (i >= 0) {
            q.r1020 = { clip: K[i], src: CLIP3[i], t0: now() - i * 0.3, loop: true, a: 1, k: 1, shadow: false, lock: 1 };
          }
        }
      };
      let let1 = null;
      await run(t, [
        ["叶孤星递过泛黄密信", async () => {
          const p = world.player;
          let1 = held("t_letter", p, 30, -84, { k: 1.3 });
          snd("ui_click", 0.4);
          await walk(p, Y.at[0] - 118, Y.at[1] + 22, "right");
          await wait(200);
          await let1.to(a, -26, -96, 0.6);
        }],
        ["燕霜盯着自己亲手封下的火漆", async () => {
          await hold(2200);
          if (let1) {
            let1.off();
            let1 = null;
          }
          walk(world.player, ...Y.team[0]);
        }],
        // 她低头看着那枚火漆，半天没动
        ["她不再迟疑", async () => {
          anim(a, "yan_idle", { flip: false });
          await wait(420);
          snd("sfx_swing", 0.5);
          await once(a, "yan_command", "yan_hold");
          await wait(150);
        }],
        ["三面双鱼战旗轰然燃起", async () => {
          await need(["near_rise", "near_idle", "far_rise", "far_idle", ...FIRE3], 5e3);
          S.shake = 10;
          snd("sfx_boom", 0.5);
          flagsTo(FIRE3);
          cam(Y.cam[0], Y.cam[1] - (R.NEW ? 190 : 70), 1.8);
          L = army(1);
          need(["near_raise", "near_ascend", "far_raise", "far_ascend", "yan_ascend", "sky"]);
          await wait(1700);
          if (R.NEW) {
            await cam(Y.cam[0], Y.cam[1] + 260, 2);
            await cam(Y.cam[0], Y.cam[1] - 40, 1.6);
          }
        }, true],
        ["三万残魂齐齐举枪", async () => {
          await need(["near_raise", "far_raise"], 5e3);
          armyDo(L, "raise");
          S.shake = 8;
          snd("sfx_charge", 0.5);
          await wait(1600);
          await need(["near_ascend", "far_ascend", "yan_ascend", "sky"], 8e3);
          anim(a, "yan_ascend", { loop: false });
          await wait(340);
          armyDo(L, "ascend");
          setTimeout(() => sky(), 900);
          await wait(lenOf("yan_ascend") * 1e3 + 300);
          leave(a, ...L);
          await need(OLD3, 3e3);
          await wait(1300);
          flagsTo(OLD3);
        }],
        ["风雪归静", async () => {
          snd("sfx_wind", 0.35);
          await hold(2200);
        }]
      ]);
      ST().xin = 6;
    });
    QX.set(6, true);
    await QX.pay();
    R.drop(["near_rise", "near_idle", "near_raise", "near_ascend", "far_rise", "far_idle", "far_raise", "far_ascend", "sky", ...FIRE3]);
  }
  function sky() {
    const A = R.ART.sky, D = lenOf("sky");
    screen((t) => {
      if (t > D) return false;
      const i = R.im("sky"), f = frameAt("sky", t, false);
      if (i) ctx.drawImage(i, f % A.c * A.w, Math.floor(f / A.c) * A.h, A.w, A.h, -A.ax * 2, -A.ay * 2, A.w * 2, A.h * 2);
    });
  }
  R.CASE = { QY, QX, talkYan, meet, duel, heart, cellar, face, finale, sky, army };
})();
