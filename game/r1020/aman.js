(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.run || R.AMAN) return;
  const { ST, F, sec, play, run, need, ART, actor, anim, once, leave, fade, spot, cam, camJump, pan, hold, held, hopUp, faceTo, mate, tick, team, scene, quest, SITE, snd, wait, now, sm, lenOf, MAN } = R;
  const T = (i) => sec("am", i), H = SITE.home, G = SITE.tiger, HM = H.map, has = (k) => !!ART[k];
  const TK = 0.72, KK = 1.25, KDY = 24;
  const TABLE = [1190, 900], KID = [1190 + 74, 904], DAD = [1190 - 86, 904], TEAM = [[1435, 968, "left"], [1530, 921, "left"], [1624, 978, "left"]], CAM = [1280, 865];
  ART.hm_stool = { n: 1, c: 1, w: 120, h: 150, ax: 60, ay: 146, H: 432, f: 1, l: 1 };
  const stools = (a, s) => {
    for (const [x, y, k] of [[DAD[0] - 9, DAD[1] - 2, 1], [KID[0] + 5, KID[1] - 1, 0.86]]) {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,.24)";
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 26 * k, 7 * k, 0, 0, 7);
      ctx.fill();
      ctx.restore();
      R.spr("hm_stool", 0, x, y, { a: s.a, k });
    }
  };
  const TASK = ["拾起城门路边雪里的木老虎，进入亮灯小屋与阿满交谈。", "登上北关城楼击败玄锋，将阿满的木老虎交到他手里。", "重返亮灯小屋，把玄锋的话转告阿满。"];
  const jiaoFirst = () => {
    const n = ST().lt || 0;
    return n >= 1 && n < 5;
  };
  const open = () => !ST().xfSeen || !!ST().tiger;
  const QA = quest({
    id: "r1020_am",
    key: "am",
    last: 4,
    name: "【万妖塔】阿满的木老虎",
    giver: [G.map, "雪里的木老虎"],
    where: "万妖塔二层 · 去城门的路上",
    cond: open,
    desc: "雪堆里露出一只刻得歪歪扭扭的小木老虎。",
    reward: { items: [["q_jing", 4], ["g_jin2", 1]], gold: 900, exp: 1e3 },
    goals: { 1: TASK[0], 2: TASK[1], 3: () => jiaoFirst() ? "先去北关城外的冰窟，把妖丹交给寒蛟，再回来转告阿满。" : TASK[2] },
    target: (n) => n === 1 ? [HM, "阿满"] : n === 2 ? ["wyt2_5", "玄锋"] : jiaoFirst() ? ["wyt2_7", "旧铁灯"] : [HM, "阿满"]
  });
  R.WANT.push(() => !QA.st() && open() && world.mapName === G.map ? "雪里的木老虎" : null);
  spot(G.map, "雪里的木老虎", ...G.at, async () => {
    await scene(async () => {
      let toy = null;
      await run(T(0).slice(0, 2), [["雪夜去往城门的路上", async () => {
        const q = R.actorOf("雪里的木老虎"), p = world.player;
        if (q) faceTo(p, q.x >= p.x ? "right" : "left");
        await wait(250);
        if (q) q.hidden = true;
        toy = held("t_tiger", { x: G.at[0], y: G.at[1] }, 0, -4);
        snd("ui_confirm", 0.5);
        await toy.to(p, p.dir < 0 ? -28 : 28, -82, 0.55);
        await wait(350);
      }]]);
      if (toy) toy.off();
    });
    QA.set(1);
  }, { h: 60, noLabel: true, clip: () => ({ clip: "t_tiger", shadow: false }), cond: () => !QA.st() && open() });
  spot(H.doorMap, "亮灯的小屋", ...H.door, async () => {
    if (QA.st() === 1 && !ST().amDoor) {
      ST().amDoor = 1;
      snd("ui_click", 0.5);
    }
    return R.goTo(HM, [1200, 1170], "up");
  }, { h: 170, go: HM });
  spot(HM, "方桌", ...TABLE, async () => {
  }, { h: 60, noLabel: true, clip: () => ({ clip: "t_table", shadow: false, k: TK, over: stools }) });
  R.block(HM, TABLE[0] - 120, TABLE[1] - 60, 240, 60);
  const kidOn = () => QA.st() >= 1 && QA.st() < 4 && !HIDE;
  let HIDE = false;
  const kidClip = () => has("hm_wait") ? "hm_wait" : "aman_idle";
  spot(HM, "阿满", ...KID, () => talk(), { h: 150, hk: 0.8, clip: () => ({ clip: kidClip(), k: KK, dy: KDY, shadow: false }), cond: kidOn });
  async function talk() {
    const n = QA.st();
    if (n === 1) return first();
    if (n === 2) {
      await say("阿满", T(0).find((x) => x[1].startsWith("再替我带句话"))[1]);
      return;
    }
    if (n === 3) return home2();
  }
  async function first() {
    const L = T(0).slice(ST().amDoor ? 3 : 2);
    await scene(async () => {
      await need([kidClip()]);
      await pan(...CAM, 1);
      await hold(500);
      await team(TEAM);
      let toy = null;
      await run(L, [
        ["路旁一间小屋亮着灯", () => {
        }],
        ["七岁的残魂坐在桌边等爹", async () => {
          toy = held("t_tiger", world.player, -28, -82);
          snd("ui_click", 0.4);
          await wait(450);
          const k = R.actorOf("阿满");
          await hopUp(k, 2, 14);
          await wait(200);
        }],
        // 看见木老虎，高兴得在凳子上颠了两下
        // 谁也没说话：叶孤星回头看了看那两个，三个人都没出声
        ["三人顿时明白", async () => {
          const p = world.player;
          await wait(500);
          faceTo(p, "right");
          await wait(1e3);
          faceTo(p, "left");
          await wait(700);
        }]
      ]);
      if (toy) toy.off();
    });
    ST().tiger = 1;
    QA.set(2);
  }
  const together = (a, s) => {
    const A = ART.hm_light, q = R.im("hm_light");
    if (!q) return;
    const f = R.frameAt("hm_light", now() - s.t0, false), sx = f % A.c * A.w, sy = Math.floor(f / A.c) * A.h, u = MAN() / A.H, m = f === 26 ? 0.5 : f === 27 ? 1 : 0, cut = f === 27 ? 160 : 156;
    const half = (x0, x1, ax, x, y, k) => ctx.drawImage(q, sx + x0, sy, x1 - x0, A.h, x - (ax - x0) * u * k, y - A.ay * u * k, (x1 - x0) * u * k, A.h * u * k);
    ctx.save();
    ctx.globalAlpha *= s.a;
    if (f >= 28) half(0, A.w, A.ax, TABLE[0], TABLE[1] + 4, 1.12);
    else {
      half(0, cut, 81.75, DAD[0] + 34 * m, DAD[1], 1);
      half(cut, A.w, 215, KID[0] - 26 * m, KID[1] + KDY, KK);
    }
    ctx.restore();
  };
  async function home2() {
    await scene(async () => {
      await need(["hm_come", "hm_look", "hm_walk", "hm_sit", "hm_eat", "hm_food", "hm_back", "hm_light"].filter(has));
      HIDE = true;
      const old = R.actorOf("阿满");
      if (old) old.hidden = true;
      const kid = actor(kidClip(), ...KID, { k: KK, dy: KDY, shadow: false });
      cam(...CAM, 1);
      await team(TEAM);
      let dad = null, toy = null;
      const s0 = {};
      const dadDo = (k, o = {}) => {
        if (dad && has(k)) anim(dad, k, Object.assign({ seg: null, hold: null, next: null }, o));
      };
      await run(T(1), [
        ["这时门口飘进一缕雪光", async () => {
          await wait(500);
          snd("sfx_heal", 0.4);
          if (has("hm_come")) {
            dad = actor("hm_come", DAD[0] - 330, DAD[1], { loop: false, next: "hm_look" });
            await wait(lenOf("hm_come") * 1e3);
          } else {
            dad = actor("xf_none", DAD[0], DAD[1], { a: 0 });
            await fade(dad, 1, 1.2);
          }
        }],
        ["他没穿盔甲", () => hold(1100)],
        // 低头看看手里的木老虎
        // 走到桌边、坐下、把木老虎搁在桌上，做完了他才开口
        ["玄锋走到桌边", () => {
          return s0.sit = (async () => {
            dadDo("hm_walk");
            await moveActor(dad, DAD[0], DAD[1], 175);
            if (has("hm_sit")) {
              await once(dad, "hm_sit", null);
              dadDo("hm_sit", { hold: ART.hm_sit.n - 1 });
              toy = actor("hm_toy", TABLE[0] - 3, TABLE[1] + 5, { shadow: false, k: 1.6, dy: 21 });
            }
          })();
        }],
        // 他端起碗等着，阿满踮脚夹菜，吃上一口，再一起化光
        ["阿满夹了一筷子菜", async () => {
          dadDo("hm_eat", { hold: 5 });
          if (has("hm_food")) {
            kid.r1020.dx = 0;
            const lean = setInterval(() => {
              const q = kid.r1020;
              if (q) q.dx = Math.max(-26, (q.dx || 0) - 1.6);
            }, 40);
            await once(kid, "hm_food", null);
            clearInterval(lean);
          }
          dadDo("hm_eat");
          if (has("hm_back")) once(kid, "hm_back", "hm_wait", { dx: 0 });
          await wait(2600);
          snd("sfx_heal", 0.35);
          if (has("hm_light")) {
            leave(kid, dad);
            const a = actor("xf_none", TABLE[0], TABLE[1], { loop: false, shadow: false, over: together });
            setTimeout(() => {
              leave(a);
              if (toy) leave(toy);
            }, lenOf("hm_light") * 1e3 + 50);
            await wait(1400);
          } else {
            fade(kid, 0, 2.4);
            if (dad) fade(dad, 0, 2.4);
          }
        }, true],
        ["屋里的灯还亮着", () => hold(has("hm_light") ? 4400 : 1800)]
      ]);
      ST().am = 4;
    });
    HIDE = false;
    QA.set(4, true);
    await QA.pay();
  }
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (m === HM) try {
      R627.FS("f2k").memorySeen = true;
    } catch (e) {
    }
    return orig.apply(this, arguments);
  })(tileSetMap);
  R.AMAN = { QA, first, home2, HUT: { TEAM, CAM, KID, KK, KDY } };
})();
