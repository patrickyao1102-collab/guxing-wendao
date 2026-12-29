(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.run || R.SWORD) return;
  const { ST, sec, play, run, need, spr, ART, actor, anim, once, leave, spot, cam, pan, hold, trio, faceTo, fx, team, scene, quest, SITE, snd, wait, now, sm, lenOf, frameAt, MAN } = R;
  const T = (i, n) => sec("lu", i, n), M = "wyt_f2a";
  const T7 = () => {
    try {
      return R427.T7();
    } catch (e) {
      return {};
    }
  };
  const GRIP = [3005, 1762], FALL = [2610, 2225], STAND = [2640, 2150], SY = 2290, TEAM = [[2470, 2245, "right"], [2392, 2192, "right"], [2322, 2262, "right"]], CAM = [2490, 2090];
  const STELE = [2540, 2150], EYE = [["shui", "水阵眼", [3190, 2010], "剑阵东侧，点水阵眼"], ["huo", "火阵眼", [2540, 2290], "剑阵南侧，点火阵眼"], ["jin", "金阵眼", [2250, 2110], "剑阵西侧，点金阵眼"]];
  const DOME = { x: 2950, y: 2235, k: 1.5 }, KP = () => MAN() / 300;
  const lit = () => ST().eye || 0;
  const met = () => !!ST().luOld;
  const QL = quest({
    id: "r1020_lu",
    key: "lu",
    last: 5,
    name: "【万妖塔】拔剑的人",
    giver: [M, "陆不归"],
    where: "万妖塔二层 · 北关城外雪地的镇妖大剑",
    desc: "城外那柄镇妖大剑上，好像吊着个人。",
    reward: { items: [["r1020_yu", 1], ["q_jing", 2]], gold: 600, exp: 700 },
    goals: { 1: "走近北关城外雪地里的镇妖大剑，与被困的陆不归交谈。", 2: () => "查看剑阵旁的残碑，按水、火、金的顺序点亮三处阵眼。" + (ST().stele ? "（" + lit() + "/3）" : ""), 3: "剑阵散开后，查看摔进雪地里的陆不归。", 4: "走近安静下来的镇妖大剑，做出你的选择。" },
    target: (n) => n === 2 ? [M, ST().stele ? EYE.slice(lit()).map((e) => e[1]) : "残碑"] : n === 4 ? [M, "镇妖大剑"] : [M, "陆不归"]
  });
  try {
    if (!ITEM_DB.r1020_yu) ITEM_DB.r1020_yu = { name: "避寒玉", price: 0, sell: 300, cat: "杂物", desc: "一块温玉，握在手里不冷。陆不归塞给叶孤星的。" };
  } catch (e) {
  }
  let YU = null;
  const yu = () => {
    if (!YU) {
      YU = new Image();
      YU.src = "r1020/p/yu.webp?v=1";
    }
    return YU.complete && YU.naturalWidth ? YU : null;
  };
  if (typeof itemIcon === "function") itemIcon = /* @__PURE__ */ ((o) => function(id, x, y, r) {
    const i = id === "r1020_yu" && yu();
    if (!i) return o.apply(this, arguments);
    const s = r * 2.2;
    ctx.drawImage(i, x - s / 2, y - s / 2, s, s);
  })(itemIcon);
  ART.t_stele = { n: 1, c: 1, w: 130, h: 110, ax: 65, ay: 104, H: 175, f: 1, l: 1 };
  spot(M, "陆不归", ...STAND, () => talk(), { h: 150, cond: () => {
    const n = QL.st();
    return n >= 1 && n <= 3;
  } });
  spot(M, "残碑", ...STELE, async () => {
    if (QL.st() !== 2) {
      await say("", T(1, "点剑阵旁的残碑")[0][1]);
      return;
    }
    await scene(async () => {
      cam(CAM[0] - 90, CAM[1], 0.8);
      await play(ST().stele ? T(1, "点剑阵旁的残碑").slice(0, 1) : T(1, "点剑阵旁的残碑"));
    });
    if (!ST().stele) {
      ST().stele = 1;
      ST().eye = 0;
      toast("按水、火、金的顺序，点亮三处阵眼", 2600);
    }
  }, { h: 100, noLabel: true, clip: () => ({ clip: "t_stele", shadow: false }) });
  EYE.forEach((e, i) => spot(M, e[1], ...e[2], () => press(i), { h: 70, noLabel: true, clip: () => ({ clip: e[0] + (lit() > i ? "_loop" : "_off"), shadow: false }), cond: () => QL.st() >= 1 && QL.st() <= 2 }));
  spot(M, "镇妖大剑", ...STAND, async () => {
    if (QL.st() === 4) return choice4();
    await say(...T(3).find((x) => x[0] === "云霆"));
  }, { h: 170, cond: () => QL.st() >= 4 });
  const SC = { hang: true, dome: "flow", t0: 0 };
  const hangOn = () => world.mapName === M && QL.st() >= 1 && QL.st() <= 2 && SC.hang;
  R.LOW.push(() => {
    if (hangOn() && SC.dome) dome("B");
  });
  function dome(part) {
    const k = SC.dome === "rel" ? "rel" + part : "flow" + part, t = now() - SC.t0, f = SC.dome === "rel" ? frameAt(k, t, false) : frameAt(k, now(), true);
    if (SC.dome === "rel" && t >= lenOf(k)) return;
    spr(k, f, DOME.x, DOME.y, { k: DOME.k, a: SC.dome === "rel" ? 1 : 0.8 });
  }
  const decor = spot(M, "吊在剑上的人", GRIP[0], SY, () => talk(), { h: 60, noLabel: true, clip: () => ({ clip: "lu_hang", shadow: false, dy: GRIP[1] - SY, flip: true, over: () => {
    if (SC.dome) dome("F");
  } }), cond: hangOn });
  if (decor) decor.name = "";
  const hangA = () => (world.actors || []).find((a) => a.npc === decor);
  const whip = async () => {
    const a = hangA();
    snd("sfx_swing", 0.5);
    S.shake = 4;
    if (a) {
      Object.assign(a.r1020, { clip: "lu_hit", t0: now(), loop: false, seg: [0, 2], next: null });
      await wait(900);
      if (a.r1020) Object.assign(a.r1020, { clip: "lu_hang", t0: now(), loop: true, seg: null });
    }
  };
  async function talk() {
    const n = QL.st();
    if (n === 1) return meet();
    if (n === 2) {
      await say("陆不归", T(1, "点剑阵旁的残碑")[4][1]);
      return;
    }
    if (n === 3) return fallen();
  }
  async function meet() {
    const L = T(0), old = met();
    const list = old ? L.filter((x, i) => !(i >= 5 && i <= 9)) : L;
    await scene(async () => {
      await need(["lu_hang", "lu_hit", "flowB", "flowF"]);
      await pan(...CAM, 1.3);
      await hold(700);
      await team(TEAM);
      await run(list, [
        ["北关城外雪地里插着", () => {
        }],
        ["那人两手死死抱着剑柄", () => hold(300)],
        ["吊在剑上的瘦高男子扭过头", async () => {
          const a = hangA();
          if (a && a.r1020) a.r1020.hold = 0;
          await wait(900);
          if (a && a.r1020) a.r1020.hold = null;
        }],
        // 看见来人，腿不蹬了，僵在那儿
        ["一道细小蓝光抽在他屁股上", () => whip()]
      ]);
    });
    QL.set(2);
  }
  async function press(i) {
    const s = ST(), e = EYE[i], L = T(1, e[3]);
    if (QL.st() < 2) return talk();
    if (QL.st() !== 2) return;
    if (!s.stele) {
      toast("先看看剑阵旁那块残碑", 2e3);
      return;
    }
    if (lit() > i) return;
    if (lit() !== i) {
      s.eye = 0;
      S.flash = 0.35;
      S.flashColor = "#cfe8ff";
      whip();
      R.sync();
      await say("陆不归", T(1, "点剑阵旁的残碑")[4][1]);
      toast("顺序不对，阵眼全暗了", 2200);
      return;
    }
    await scene(async () => {
      R.holdTeam();
      await need([e[0] + "_on", e[0] + "_loop"]);
      cam(e[2][0] + (CAM[0] - e[2][0]) * 0.45, e[2][1] - 60, 0.8);
      const show = () => {
        const a = R.actorOf(e[1]);
        if (a) {
          a.r1020 = Object.assign({}, a.r1020, { clip: e[0] + "_on", src: e[0] + "_loop", t0: now(), loop: false, next: e[0] + "_loop", lock: 0 });
        }
        s.eye = i + 1;
        snd("sfx_heal", 0.4);
      };
      const w = [R.mate("linxue"), world.player, R.mate("yunting")][i], [ax, ay, ad, ak] = HAND[i];
      await play(L.slice(0, 2));
      R.unturn();
      if (w) {
        await R.walk(w, e[2][0] + ax, e[2][1] + ay, ad, 330);
        await wait(120);
        R.strike(w, ak, ad);
        snd("sfx_swing", 0.5);
        await wait(220);
      }
      show();
      await wait(900);
      if (w) R.rest(w);
      if (i === 2) team(TEAM);
      await pan(...CAM, 0.9);
      S.flash = 0.18;
      S.flashColor = ["#9fdcff", "#ffc9a0", "#fff0b8"][i];
      snd("sfx_sword_ring", 0.35);
      await wait(600);
      if (i === 2) {
        await release();
        await fallen(true);
      }
    });
    if (i < 2) toast("阵眼 " + lit() + " / 3", 1500);
  }
  const HAND = [[-118, 26, "right", "atk"], [-92, 14, "right", "cast"], [98, 14, "left", "atk"]];
  let FA = null;
  const PRY = [2806, 2262];
  async function release() {
    await need(["relB", "relF", "lu_hit", "lu_fall"]);
    await cam(...CAM, 0.7);
    SC.dome = "rel";
    SC.t0 = now();
    snd("sfx_ice", 0.6);
    await wait(lenOf("relF") * 1e3 - 200);
    SC.dome = null;
    SC.hang = false;
    R.sync();
    const A = ART.lu_hit, d0 = A.off[0], a = FA = actor("lu_hit", GRIP[0], SY, { loop: false, shadow: false, flip: true, dy: GRIP[1] - SY });
    const L = lenOf("lu_hit"), t0 = now(), far = GRIP[0] - FALL[0] - 40, drop = FALL[1] - 175 - GRIP[1];
    snd("sfx_swing", 0.6);
    await new Promise((res) => {
      const k = () => {
        const t = now() - t0, i = frameAt("lu_hit", t, false), u = Math.min(1, Math.max(0, (t - 0.25) / (L - 0.25)));
        a.x = GRIP[0] - far * sm(u);
        a.r1020.dy = GRIP[1] - SY + drop * u * u + A.off[i][1] - d0[1] < 0 ? GRIP[1] - SY + drop * u * u - 60 * Math.sin(u * Math.PI) : 0;
        if (t >= L) res();
        else setTimeout(k, 16);
      };
      k();
    });
    a.x = FALL[0];
    a.y = FALL[1];
    anim(a, "lu_fall", { loop: false, seg: [0, 3], dy: 0, shadow: true, flip: true });
    S.shake = 9;
    snd("sfx_rock", 0.6);
    ST().lu = 3;
  }
  async function fallen(cont) {
    const L = T(2);
    yu();
    await scene(async () => {
      await need(["lu_fall", "lu_run"]);
      SC.hang = false;
      if (!FA || !(world.actors || []).includes(FA)) FA = actor("lu_fall", ...FALL, { loop: false, seg: [0, 3], flip: true });
      const a = FA;
      cam(...CAM, cont ? 0.3 : 1);
      await team(TEAM);
      await run(L, [
        ["陆不归脸朝下", async () => {
          anim(a, "lu_fall", { loop: false, seg: [4, 19], flip: true });
          await wait(R.segLen("lu_fall", [4, 19]) * 1e3);
        }],
        // 把玉抛给叶孤星；转过身去，又盯上了剑柄
        ["他塞给叶孤星一块温玉", async () => {
          a.r1020.flip = false;
          await wait(250);
          const p = world.player, x0 = a.x - 34, y0 = a.y - 92;
          fx((t) => {
            const i = yu();
            if (!i || t > 0.75) return false;
            const u = sm(t / 0.6), x = x0 + (p.x + 24 - x0) * u, y = y0 + (p.y - 86 - y0) * u - 46 * Math.sin(Math.PI * u), k = 46;
            ctx.drawImage(i, x - k / 2, y - k / 2, k, k);
          });
          await wait(620);
          snd("ui_confirm", 0.5);
          await wait(450);
          a.r1020.flip = true;
          await wait(650);
        }],
        ["他悄悄摸出小凿子", async () => {
          anim(a, "lu_run", { loop: false, seg: [0, 3], flip: true });
          await wait(R.segLen("lu_run", [0, 3]) * 1e3);
          const x0 = a.x, y0 = a.y;
          anim(a, "lu_run", { loop: true, seg: [4, 5], flip: true });
          await R.tick(1.05, (u) => {
            a.x = x0 + (PRY[0] - x0) * u;
            a.y = y0 + (PRY[1] - y0) * u;
            a.r1020.dy = -5 * Math.abs(Math.sin(u * Math.PI * 3.5));
          });
          a.r1020.dy = 0;
          anim(a, "lu_run", { loop: false, seg: [6, 11], flip: true });
          await wait(R.segLen("lu_run", [6, 10]) * 1e3);
          S.shake = 12;
          S.flash = 0.3;
          S.flashColor = "#bfe4ff";
          snd("sfx_sword_ring", 0.8);
        }, true],
        ["我的娘啊", () => anim(a, "lu_run", { loop: false, seg: [12, 14], flip: true })],
        ["陆不归凿子也不要了", async () => {
          const O = ART.lu_run.off, q = [15, 23], x0 = a.x, y0 = a.y, D = R.segLen("lu_run", q), K = KP();
          anim(a, "lu_run", { loop: false, seg: q, flip: true });
          await R.tick(D, (u) => {
            const f = 15 + u * 9, i = Math.min(22, Math.floor(f)), w = Math.min(1, f - i);
            a.x = x0 - (O[i][0] + (O[i + 1][0] - O[i][0]) * w - O[14][0]) * K;
            a.y = y0 + (2318 - y0) * u;
          });
          const x1 = a.x;
          anim(a, "lu_run", { loop: true, seg: [20, 23], flip: true });
          trio().forEach((q2) => faceTo(q2, "left"));
          await R.tick(1.5, (u) => {
            a.x = x1 - 820 * u;
            a.r1020.a = 1 - sm((u - 0.8) / 0.2);
          });
          leave(a);
          await wait(350);
        }]
      ]);
      FA = null;
      ST().lu = 4;
    });
    QL.set(4);
  }
  const warm = (al) => {
    need(["flowB", "flowF"]);
    fx((t) => {
      if (t > 1.7) return false;
      const q = al * Math.sin(Math.PI * t / 1.7);
      spr("flowB", frameAt("flowB", now(), true), DOME.x, DOME.y, { k: DOME.k, a: q });
      spr("flowF", frameAt("flowF", now(), true), DOME.x, DOME.y, { k: DOME.k, a: q });
    });
  };
  const NEAR = [2650, 2215];
  async function choice4() {
    let c = 0;
    await scene(async () => {
      need(["flowB", "flowF"]);
      const L = T(3);
      cam(...CAM, 1);
      await team(TEAM);
      await run(L, [["闹腾散去", () => hold(900)], ["叶孤星独自走近大剑", async () => {
        await R.walk(world.player, ...NEAR, "right", 170);
        await wait(450);
      }]]);
      c = await choose("镇妖大剑", ["拂去剑上积雪，躬身行晚辈礼", "伸手轻触剑柄，感受前辈剑意"]);
      const A = T(3, c === 1 ? "选「伸手轻触剑柄，感受前辈剑意」" : "选「拂去剑上积雪，躬身行晚辈礼」"), Z = T(3, "之后都一样");
      const ring = async () => {
        snd("sfx_sword_ring", 0.6);
        S.shake = 3;
        warm(0.4);
        await wait(1200);
      };
      await run(A, [["他轻轻拂净剑身积雪", ring], ["掌心贴上玄铁剑柄", ring]]);
      await run(Z, [
        ["淡蓝剑光柔和地亮了一瞬", async () => {
          S.flash = 0.2;
          S.flashColor = "#bfe4ff";
          warm(0.8);
          snd("sfx_heal", 0.3);
          await wait(1700);
        }],
        ["三人对着大剑齐齐抱拳", async () => {
          trio().forEach((q) => faceTo(q, "right"));
          await wait(900);
          await team(TEAM.map(([x, y]) => [x - 120, y + 40, "left"]), "left");
        }]
      ]);
    });
    QL.set(5, true);
    try {
      T7().lu = 1;
    } catch (e) {
    }
    await QL.pay();
  }
  function retire() {
    try {
      for (const z of "ab") {
        const D = TMAPS["wyt_f2" + z];
        if (!D) continue;
        D.npcs = (D.npcs || []).filter((n) => !(n.r965lu || n.name === "灰衣青年" && !n.r1020s));
        if (D.baked && D.baked.objs) D.baked.objs = D.baked.objs.filter((o) => o.r965 !== "lu" && o.uid !== "r469_lu");
      }
      if (/^wyt_f2[ab]$/.test(world.mapName || "")) world.actors = (world.actors || []).filter((a) => !(a._foe && !T7().lu) && !(a.npc && a.npc.r965lu));
    } catch (e) {
    }
  }
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (/^wyt_f2/.test(m)) retire();
    const r = orig.apply(this, arguments);
    if (/^wyt_f2/.test(m)) setTimeout(retire, 0);
    if (m === M) {
      SC.hang = QL.st() <= 2;
      SC.dome = "flow";
      FA = null;
    }
    return r;
  })(tileSetMap);
  setInterval(() => {
    try {
      if (world.mapName === M && !R.busy() && S.hud !== false && QL.st() === 0) {
        if (T7().lu) ST().luOld = 1;
        QL.set(1);
      }
      if (world.mapName === M && QL.st() <= 2 && QL.st() >= 1 && !SC.hang && !R.busy()) {
        SC.hang = true;
        SC.dome = "flow";
      }
    } catch (e) {
    }
  }, 900);
  retire();
  R.SWORD = { QL, meet, press, fallen, choice4, SC, GRIP, FALL, EYE, STELE };
})();
