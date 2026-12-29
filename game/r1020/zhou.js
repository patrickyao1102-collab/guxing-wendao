(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.run || R.ZHOU) return;
  const { ST, sec, play, run, need, actor, anim, once, spot, cam, pan, hold, mate, faceTo, tick, nudge, walk, team, scene, quest, SITE, snd, wait, now, lenOf, segLen } = R;
  const T = (i, n) => sec("zh", i, n), Z = SITE.zhou, NM = "周栓";
  const QZ = quest({
    id: "r1020_zhou",
    key: "zhou",
    last: 5,
    name: "【万妖塔】趁我还清醒",
    giver: [Z.map, NM],
    where: "万妖塔二层 · 北关西城门",
    desc: "西城门那边传来铁链声，一下一下，像有人在拿头撞柱子。",
    reward: { items: [["g_jin2", 1], ["q_jing", 3]], gold: 900, exp: 900 },
    goals: { 1: "前往北关西城门石柱下，与铁链锁身的半妖将领周栓交谈。", 2: "查看石柱与铁链，倾听周栓的心愿。", 3: "迎战挣断铁链、妖气失控的周栓。", 4: "在周栓最后清醒的一瞬挥剑送他解脱。" },
    target: () => [Z.map, NM]
  });
  const idle = () => {
    const n = QZ.st();
    if (n >= 5) return { clip: "z_human", hold: 31, loop: false, shadow: false };
    return n <= 1 ? { clip: "z_bang", shadow: false } : { clip: "z_idle", shadow: false };
  };
  spot(Z.map, NM, ...Z.at, () => talk(), { h: 190, noLabel: false, clip: idle, cond: () => QZ.st() < 5 });
  spot(Z.map, "断掉的铁链", ...Z.at, async () => {
    snd("sfx_wind", 0.4);
    await wait(500);
  }, { h: 120, noLabel: true, clip: idle, cond: () => QZ.st() >= 5 });
  const [zx, zy] = Z.at;
  R.block(Z.map, zx - 150, zy - 60, 120, 60);
  R.block(Z.map, zx - 40, zy - 110, 240, 60);
  const stage = (clip) => {
    const a = R.actorOf(NM);
    if (a) a.hidden = true;
    return actor(clip, zx, zy, { shadow: false });
  };
  const unstage = (b) => {
    R.leave(b);
    const a = R.actorOf(NM);
    if (a) {
      a.hidden = false;
      a.r1020 = null;
    }
  };
  async function talk() {
    const n = QZ.st();
    if (n <= 1) return meet();
    if (n === 2) return look();
    if (n === 3) return rage();
    if (n === 4) return release();
  }
  const thud = (a) => {
    let n = -1;
    const D = lenOf("z_bang"), iv = setInterval(() => {
      const s = a.r1020;
      if (!s || s.clip !== "z_bang" || !(world.actors || []).includes(a)) return clearInterval(iv);
      const t = now() - s.t0 - 0.7, m = Math.floor(t / D);
      if (t >= 0 && m !== n) {
        n = m;
        S.shake = Math.max(S.shake, 5);
        snd("sfx_rock", 0.4);
      }
    }, 40);
  };
  async function meet() {
    await scene(async () => {
      await need(["z_bang", "z_idle"]);
      const a = stage("z_bang");
      thud(a);
      await pan(...Z.cam, 1.2);
      await hold(2600);
      await team(Z.team);
      await run(T(0), [
        ["西城门楼的石柱下", () => {
        }],
        ["他半边身子", () => {
        }],
        ["铁链哗啦作响", () => hold(700)],
        ["云霆手按剑柄欲上前", async () => {
          const f = mate("yunting");
          if (f) await walk(f, f.x - 52, f.y - 12, "left", 170);
          snd("sfx_swing", 0.3);
          await wait(200);
          anim(a, "z_idle");
          await wait(800);
        }],
        // 云霆刚上前一步，他停住了
        ["周栓咧嘴想笑", () => wait(600)]
      ]);
      unstage(a);
    });
    QZ.set(2);
  }
  async function look() {
    let win = false;
    await scene(async () => {
      await need(["z_bang", "z_idle", "z_break"]);
      const a = stage("z_idle");
      cam(...Z.cam, 0.8);
      await team(Z.team);
      await run(T(1, "点石柱与铁链"), [
        ["粗铁链绷得笔直", () => hold(700)],
        ["话未说完，他仅存的人眼", async () => {
          S.shake = 5;
          snd("sfx_charge", 0.4);
          anim(a, "z_break", { loop: false, seg: [0, 3] });
          await wait(750);
        }],
        ["周栓咬紧牙关，用后脑", async () => {
          anim(a, "z_bang", { seg: null, loop: false });
          await wait(700);
          S.shake = 12;
          snd("sfx_rock", 0.75);
          await wait(lenOf("z_bang") * 1e3 - 700);
        }],
        // 自己狠狠撞一下，把那股劲压回去
        ["鲜血溅上石柱", async () => {
          anim(a, "z_idle");
          await hold(900);
        }]
      ]);
      ST().zhou = 3;
      win = await fight(a, false);
    });
    after(win);
  }
  async function rage() {
    let win = false;
    await scene(async () => {
      await need(["z_idle", "z_break"]);
      const a = stage("z_idle");
      cam(...Z.cam, 0.8);
      await team(Z.team);
      win = await fight(a, true);
    });
    after(win);
  }
  async function fight(a, again) {
    const L = T(2);
    await run(again ? L.slice(0, 2) : L, [
      ["话音未落，周栓体内妖气", async () => {
        S.shake = 6;
        snd("sfx_charge", 0.5);
        anim(a, "z_break", { loop: false, seg: [0, 13] });
        await wait(segLen("z_break", [0, 8]) * 1e3);
        S.shake = 13;
        snd("sfx_boom", 0.55);
        snd("sfx_rock", 0.5);
        await wait(segLen("z_break", [9, 13]) * 1e3 + 250);
      }],
      // 第 9 格链子崩断
      ["他双眼彻底赤红", async () => {
        anim(a, "z_break", { loop: false, seg: [13, 17] });
        S.shake = 8;
        snd("sfx_claw", 0.5);
        R.trio().forEach((q) => nudge(q, 30, 8, 0.3));
        await wait(segLen("z_break", [13, 17]) * 1e3 + 350);
      }]
    ]);
    R.leave(a);
    const win = await R.fight("zhou", "西城门 · 周栓");
    if (!win) {
      unstage(a);
      await fadeIn(200);
      return false;
    }
    ST().zhou = 4;
    await final();
    return true;
  }
  async function release() {
    await scene(async () => {
      await fadeOut(240);
      await final();
    });
    after(true);
  }
  async function final() {
    await need(["z_break", "z_turn", "z_human"]);
    const B = T(2, "战斗中"), L = T(3);
    const a = stage("z_break");
    anim(a, "z_break", { hold: 17 });
    await team(Z.team, "up", { fast: true });
    R.camJump(...Z.cam);
    await fadeIn(400);
    const said = R.said == null ? 4 : R.said;
    R.said = null;
    await run(B.slice(Math.min(4, said)), [["周栓双目赤红如血", async () => {
      S.shake = 7;
      snd("sfx_claw", 0.6);
      anim(a, "z_break", { loop: false, hold: null, seg: [16, 19] });
      const lx = mate("linxue");
      await Promise.all([wait(segLen("z_break", [16, 19]) * 1e3 + 150), nudge(lx, 36, 12, 0.26)]);
    }]]);
    const list = ST().xfSeen ? L.filter((x) => !x[1].startsWith("要是见着玄锋将军")) : L;
    const p = world.player, D = (c, s) => segLen(c, s) * 1e3;
    await run(list, [
      ["利爪将落的一瞬", () => wait(600)],
      // 扑到一半，定住
      ["他硬生生在半空拧转", async () => {
        anim(a, "z_turn", { loop: false, seg: null });
        await wait(D("z_turn", [0, 8]));
        S.shake = 11;
        snd("sfx_rock", 0.85);
        snd("sfx_claw", 0.4);
        await wait(D("z_turn", [9, 19]));
      }],
      // 两只爪子扣进墙里
      ["碎石飞溅，他死死钉住自己", () => wait(450)],
      // 叶孤星一步抢上去，一剑；收剑退开
      ["叶孤星眼眶发红", async () => {
        const x = zx + 122 - p.x, y = zy + 34 - p.y;
        R.strike(p, "atk", "left");
        snd("sfx_swing", 0.6);
        await nudge(p, x, y, 0.16);
        S.flash = 0.55;
        S.flashColor = "#e8f2ff";
        S.shake = 9;
        snd("sfx_sword_ring", 0.9);
        await wait(850);
        R.rest(p);
        await wait(250);
        walk(p, p.x - x, p.y - y, "left");
      }],
      ["红光从周栓眼里褪去", async () => {
        snd("sfx_heal", 0.3);
        anim(a, "z_human", { loop: false, seg: [0, 11] });
        await wait(D("z_human", [0, 11]) + 250);
      }],
      ["他靠着冰冷石柱缓缓滑坐", async () => {
        anim(a, "z_human", { loop: false, seg: [11, 24] });
        await wait(D("z_human", [11, 24]) + 200);
      }],
      ["年轻将领轻轻闭上眼", async () => {
        await wait(300);
        snd("sfx_wind", 0.4);
        anim(a, "z_human", { loop: false, seg: [24, 31] });
        await wait(D("z_human", [24, 31]) + 100);
      }],
      ["空荡荡的城门石柱下", () => hold(1900)]
    ]);
    R.leave(a);
    ST().zhou = 5;
    const o = R.actorOf(NM);
    if (o) o.hidden = true;
  }
  async function after(win) {
    if (!win) {
      toast("养好伤、备足丹药再来", 2400);
      R.sync();
      return;
    }
    QZ.set(5, true);
    await QZ.pay();
  }
  setInterval(() => {
    try {
      if (world.mapName === Z.map && QZ.st() === 0 && !R.busy() && S.hud !== false && !S.toast && R.near(zx, zy, 1500)) QZ.set(1);
    } catch (e) {
    }
  }, 1100);
  R.ZHOU = { QZ, meet, look, rage, release };
})();
