(function() {
  "use strict";
  const R = window.R1020;
  if (!R || !R.run || R.XF || !window.R720 || !R720.CFG[2] || !window.TOWER_STORY || !window.TOWER) return;
  const { ST, F, sec, play, run, need, ART, actor, anim, leave, spot, cam, camJump, pan, hold, held, tick, nudge, tremble, trio, faceTo, team, scene, snd, wait, now, MAN, lenOf, segLen } = R;
  const C = R720.CFG[2], MAP = C.map, T = (i, n) => sec("xf", i, n), SX = R.SITE.xf, FT = SX.at, TEAM = SX.team, CAM = SX.cam;
  const VH = () => H / VZ(), townCam = () => R.NEW ? [SX.town[0], world.map.T.mh - VH() * 0.18] : SX.town, menCam = () => R.NEW ? [SX.menCam[0], Math.max(CAM[1], 480 + VH() * 0.55)] : SX.menCam;
  const FS = () => R627.FS("f2x"), has = (k) => !!ART[k];
  const PH = {};
  const ph = (src) => {
    let i = PH[src];
    if (!i) {
      i = PH[src] = new Image();
      i.src = src;
    }
    return i.complete && i.naturalWidth ? i : null;
  };
  const POSE = { back: ["xf_back", "back"], turn: ["xf_turn", "front"], front: ["xf_turn", "front", "end"], kneel: ["xf_kneel", "front"], rise: ["xf_rise", "front"], hands: ["xf_hands", "front"], tiger: ["xf_tiger", "front"], shout: ["xf_shout", "front"], vanish: ["xf_vanish", "front"] };
  function still(w, a, alpha) {
    const i = w === "back" ? ph("r622f/5/o054.webp?v=3") : ph("r415/baihu_f1_pic.webp?v=1");
    if (!i) return;
    const [fx, fy] = w === "back" ? [38.5, 117] : [265, 498], k = MAN() / fy;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.drawImage(i, a.x - fx * k, a.y - fy * k, i.width * k, i.height * k);
    ctx.restore();
  }
  const xfDraw = (a, s) => {
    if (!has(s.want)) still(s.ph, a, s.a);
  };
  function pose(a, p, o = {}) {
    const [k, w, end] = POSE[p];
    if (has(k)) {
      anim(a, k, Object.assign({ want: k, ph: w, hold: null, seg: null, next: null }, end ? { seg: [12, 14], loop: true } : p === "turn" ? { seg: [0, 14], loop: false } : null, o));
      return p === "turn" ? R.segLen(k, [0, 14]) : lenOf(k);
    }
    a.r1020 = Object.assign({}, a.r1020, { clip: "xf_none", want: k, ph: w, t0: now(), over: xfDraw, shadow: true, a: a.r1020 ? a.r1020.a : 1 });
    return 1.2;
  }
  ART.xf_none = { n: 1, c: 1, w: 1, h: 1, ax: 0, ay: 0, H: 175, f: 1, l: 1 };
  const boss = (p) => {
    const a = actor("xf_none", ...FT, { over: xfDraw });
    pose(a, p);
    return a;
  };
  C.look = null;
  C.postA = null;
  C.postB = null;
  C.relic = null;
  C.reveal = null;
  C.pre = { A: [], lift: ["", ""], B: [] };
  try {
    TMAPS[MAP].npcs = TMAPS[MAP].npcs.filter((n) => n.name !== "断戟");
  } catch (e) {
  }
  const there = () => {
    try {
      return !FS().bossWon || !!(window.R968 && R968.back(2));
    } catch (e) {
      return false;
    }
  };
  const idle = spot(MAP, "玄锋", ...FT, async () => {
  }, { h: 180, noLabel: true, clip: () => ({ clip: has("xf_back") ? "xf_back" : "xf_none", want: "xf_back", ph: "back", over: xfDraw, a: ST().xfSeen ? 0.66 : 1 }), cond: there });
  const hideIdle = (on) => {
    const a = (world.actors || []).find((q) => q.npc === idle);
    if (a) a.hidden = on;
  };
  const PRE = T(0);
  let PRE_OK = false;
  const leapOff = (a) => {
    const s = a.r1020, t0 = now(), k0 = s && s.k || 1;
    if (!s) return;
    s.shadow = false;
    snd("sfx_wind", 0.8);
    const go = () => {
      const u = Math.min(1, (now() - t0) / 0.8);
      s.dy = -210 * u - 330 * u * (1 - u);
      s.k = k0 * (1 - 0.22 * u);
      s.a = u < 0.62 ? 1 : 1 - (u - 0.62) / 0.38;
      if (u < 1) setTimeout(go, 16);
      else a.hidden = true;
    };
    go();
  };
  const drop = async (a) => {
    leapOff(a);
    await wait(520);
    trio().forEach((q, i) => {
      moveActor(q, q.x + (SX.at[0] - q.x) * 0.3, FT[1] + 130 + i * 26, 520).catch(() => {
      });
    });
    await wait(560);
  };
  async function pre() {
    hideIdle(true);
    const seen = ST().xfMet;
    try {
      await scene(async () => {
        await need(["xf_back", "xf_turn"].filter(has));
        const a = boss("back");
        if (!seen) {
          snd("sfx_wind", 0.6);
          await pan(CAM[0], CAM[1], 2.4);
          await hold(600);
          await team(TEAM);
          await run(PRE, [
            ["北关城楼寒风凛冽", () => {
            }],
            ["他周身缠满", () => {
            }],
            ["玄锋手背青筋暴起", async () => {
              snd("sfx_wind", 0.85);
              await wait(350);
              await tremble(a, 1, 1.8);
              await wait(500);
            }],
            // 身子绷得发抖，还是没回头
            ["他猛地转身", async () => {
              S.shake = 10;
              snd("sfx_boom", 0.5);
              const d = pose(a, "turn");
              await wait(d * 1e3);
              if (a.r1020 && a.r1020.want === "xf_turn" && !a.r1020.loop) pose(a, "front");
              await Promise.all(trio().map((q) => nudge(q, 0, 40, 0.28)));
              await wait(150);
            }],
            ...["断戟横扫", "长戟横扫"].map((k) => [k, async () => {
              S.shake = 14;
              S.flash = 0.3;
              S.flashColor = "#dfeeff";
              snd("sfx_charge", 0.8);
              snd("sfx_boom", 0.45);
              await Promise.all(trio().map((q) => nudge(q, 0, 34, 0.25)));
              await wait(450);
            }])
          ]);
          await drop(a);
          await fadeOut(260);
          ST().xfMet = 1;
          FS()._stageSeen = 1;
          FS()._bossMet = true;
        } else {
          await fadeOut(200);
          await team(TEAM, "up", { fast: true });
          camJump(...CAM);
          pose(a, "front");
          await fadeIn(260);
          await say(...PRE.find((x) => x[1].startsWith("援兵不来又如何")));
          await drop(a);
          await fadeOut(260);
        }
        leave(a);
      }, { back: 0 });
    } finally {
      hideIdle(false);
    }
  }
  const pre0 = R720.pre;
  R720.pre = async function(name, s) {
    if (!s || s.n !== 2 || name !== MAP) return pre0.apply(this, arguments);
    await pre();
    PRE_OK = true;
    if (R720.TEST && R720.TEST.noFight) {
      await fadeIn(240);
      return "skip";
    }
    return true;
  };
  let INF = false;
  const fb = TOWER.fightBoss;
  TOWER.fightBoss = async function(n) {
    if (n !== 2 || world.mapName !== MAP) return fb.apply(this, arguments);
    if (!PRE_OK && !ST().xfSeen) {
      await fadeIn(200);
      await pre();
      world.locked = true;
      await fadeOut(240);
    }
    PRE_OK = false;
    INF = true;
    try {
      const w = await fb.apply(this, arguments);
      if (w === true && !ST().xfSeen) {
        await post();
        world.locked = true;
      }
      return w;
    } finally {
      INF = false;
    }
  };
  const N8 = "一二三四五六七八";
  const CARD = "八百年前", LOOK = " ", LAST = "  ";
  R.ASIDE.set(CARD, { card: CARD, ms: 2e3 });
  R.ASIDE.set(LOOK, { look: 1700 });
  R.ASIDE.set(LAST, { look: 4600 });
  const STORY = [[null, "", CARD]];
  for (let i = 0; i < 8; i++) {
    STORY.push([i + 1, "", i === 7 ? LAST : LOOK]);
    for (const x of sec("xf", 1, "第" + N8[i] + "幅")) if (x[0]) STORY.push([null, x[0], x[1]]);
  }
  TOWER_STORY.STORY[2] = STORY;
  const pic0 = window.R517_PIC;
  window.R517_PIC = (n, k) => n === 2 && k !== "s" ? "r1020/mem/0" + k + ".webp?v=1" : pic0 ? pic0(n, k) : null;
  const FACES = [[/^(放肆！|援兵不来又如何|滚出北关)/, "xf2"], [/^(……一个人都没有了|天剑宗把城收进塔里|魔化以后认不得人|……她回了|陛下——)/, "xf3"], [/^手艺见长了/, "xf4"], [/^阿满，爹回来晚了/, "xf5"]];
  const XF = /* @__PURE__ */ new Map();
  for (const s of R.L.xf) for (const b of s.b) for (const x of b[1]) if (x[0] === "玄锋") XF.set(x[1], 0);
  for (const x of sec("am", 1)) if (x[0] === "玄锋") XF.set(x[1], 0);
  for (const t of XF.keys()) XF.set(t, R.pkey((FACES.find((f) => f[0].test(t)) || [0, "xf1"])[1]));
  const RUN8 = STORY[STORY.length - 2][2];
  let G0 = null;
  let HN = 0;
  function hush(on) {
    HN++;
    try {
      if (typeof AC === "undefined" || !AC || !AUD.musicGain) return;
      const g = AUD.musicGain.gain, t = AC.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      if (on) {
        if (G0 == null) G0 = g.value;
        g.linearRampToValueAtTime(0, t + 0.06);
      } else if (G0 != null) {
        g.linearRampToValueAtTime(G0, t + 2.2);
        G0 = null;
      }
    } catch (e) {
    }
  }
  say = /* @__PURE__ */ ((orig) => function(who, text) {
    const sp = who === "玄锋" && SPEAKERS["玄锋"];
    if (sp) sp.p = XF.get(text) || R.pkey(typeof battle !== "undefined" && battle ? "xf2" : "xf1");
    if (text !== RUN8) return orig.apply(this, arguments);
    return Promise.resolve(orig.apply(this, arguments)).then((r) => {
      S.flash = 2.4;
      S.flashColor = "#ffffff";
      hush(true);
      const k = HN;
      setTimeout(() => {
        if (HN === k) hush(false);
      }, 9e3);
      return r;
    });
  })(say);
  const MEN = SX.men;
  const nn = (i) => String(i + 1).padStart(2, "0");
  function men(n) {
    return MEN.slice(0, n).map(([x, y, sd], i) => {
      const k = "bing" + (i % 3 + 1) + "_";
      if (has(k + "kneel")) return actor(k + "change", x, y, { loop: false, next: k + "kneel", flip: sd > 0, t0: now() + i % 7 * 0.06 });
      return actor("xf_none", x, y, { a: 0, flip: sd > 0, over: (a, s) => {
        const g = ph("r622k/npc/虎卫" + nn(i) + ".webp?v=3");
        if (!g) return;
        const k2 = MAN() / 140;
        ctx.save();
        ctx.globalAlpha *= s.a * 0.92;
        ctx.translate(a.x, a.y);
        if (s.flip) ctx.scale(-1, 1);
        ctx.drawImage(g, -96 * k2, -162 * k2, 192 * k2, 192 * k2);
        ctx.restore();
      } });
    });
  }
  async function post() {
    const s = ST(), f = FS();
    world.locked = true;
    hideIdle(true);
    R.hushIn(1);
    try {
      await scene(() => post1(s, f), { back: 1.2 });
    } finally {
      R.hushIn(0);
    }
    hideIdle(false);
    R.sync();
  }
  async function post1(s, f) {
    await fadeOut(200);
    const k0 = boss("kneel");
    await team(TEAM, "up", { fast: true });
    camJump(...CAM);
    await fadeIn(700);
    await wait(1100);
    if (R.XF.skipMem) R.XF.skipMem = false;
    else {
      const h0 = S.hud;
      S.hud = false;
      try {
        await play0.call(TOWER_STORY, 2, false);
      } finally {
        S.hud = h0;
        hush(false);
      }
    }
    {
      await need(["xf_kneel", "xf_rise", "xf_hands", "xf_tiger", "xf_shout", "xf_vanish"].filter(has));
      const a = k0;
      await run(T(2), [
        ["回忆散去", () => hold(1e3)],
        ["他撑着垛口慢慢站起身", () => {
          pose(a, "rise");
          return wait(has("xf_rise") ? lenOf("xf_rise") * 1e3 - 900 : 1200);
        }],
        // 撑着断戟站起来，八百年头一回转过身
        ["城下街巷死寂", async () => {
          snd("sfx_wind", 0.5);
          await pan(SX.town[0], R.NEW ? world.map.T.mh - VH() * 0.45 : SX.town[1], 2.3);
          await hold(1300);
        }],
        // 镜头替他看一眼城里：一个人影都没有
        ["……一个人都没有了", () => {
          R.over(VH() * 0.3);
          cam(...townCam(), 1.1);
        }],
        ["天剑宗把城收进塔里", () => cam(...CAM, 1.8)]
      ]);
      if ((s.xin || 0) >= 5) await run(T(2, "如果玩家已经查清《一封密信》"), [
        ["玄锋浑身猛地僵住", async () => {
          hush(true);
          await tremble(a, 0.3, 1.5);
          await wait(1500);
        }],
        ["他低头盯着自己沾满旧血的双手", async () => {
          pose(a, "hands");
          await hold(3e3);
          hush(false);
        }]
      ]);
      if (s.tiger && !s.tigerGiven) {
        let toy = null;
        await run(T(2, "如果玩家带着阿满的木老虎"), [
          ["叶孤星从怀里掏出那只小小的木老虎", async () => {
            const p = world.player;
            await R.walk(p, FT[0] + 118, FT[1] + 92, "left", 240);
            await wait(200);
            toy = held("t_tiger", p, -28, -84);
            snd("ui_click", 0.4);
            await wait(700);
          }],
          ["玄锋颤着手接过木老虎", async () => {
            await toy.to(a, 4, -92, 0.7);
            toy.off();
            toy = null;
            pose(a, "tiger");
            await wait(has("xf_tiger") ? lenOf("xf_tiger") * 1e3 : 1200);
            const p = world.player;
            R.walk(p, ...TEAM[0], 220);
          }]
        ]);
        if (toy) toy.off();
        s.tigerGiven = 1;
        if ((s.am || 0) < 3) s.am = 3;
      }
      const gone = (s.zhou || 0) >= 5, Z1 = T(2, "最后"), Z2 = T(2, "如果周栓已经先走了，上面这句换成");
      let M = [];
      await run([gone ? Z2[0] : Z1[0], ...Z2.slice(1)], [
        ["城楼下风雪里，十", async () => {
          S.flash = 0.3;
          S.flashColor = "#eef6ff";
          snd("sfx_wind", 0.6);
          M = men(gone ? 18 : 19);
          for (const m of M) if (m.r1020.clip === "xf_none") R.fade(m, 1, 1.1);
          await pan(...menCam(), 1.8);
          await hold(2e3);
        }],
        // 虎妖一头头褪成兵，齐齐跪下；周栓走了的，队尾空着一个位置
        ["玄锋缓缓抬起头", async () => {
          cam(CAM[0], CAM[1] - 40, 1.4);
          pose(a, "shout", { seg: [0, 6], loop: false });
          await wait(1500);
        }],
        ["他用尽最后一口气力", async () => {
          snd("sfx_wind", 0.5);
          await wait(450);
          hush(true);
        }],
        ["陛下——", () => {
          pose(a, "shout", { seg: [6, has("xf_shout") ? ART.xf_shout.n - 1 : 6], loop: false });
          cam(CAM[0], CAM[1] - 110, 2.4);
        }],
        ["喊声在空城上空", async () => {
          await pan(CAM[0], CAM[1] - 210, 1.8);
          await hold(1600);
        }],
        // 镜头往高处走，什么动静都没有
        ["玄锋闭上眼，和城下兄弟们", async () => {
          hush(false);
          cam(...menCam(), 1.7);
          await wait(900);
          const d = pose(a, "vanish", { loop: false });
          snd("sfx_heal", 0.4);
          if (!has("xf_vanish")) R.fade(a, 0, 2.6);
          for (const m of M) {
            const k = m.r1020.clip.slice(0, 6);
            if (has(k + "vanish")) anim(m, k + "vanish", { loop: false, next: null });
            else R.fade(m, 0, 2.4);
          }
          await wait(has("xf_vanish") ? d * 1e3 + 60 : 2700);
          leave(a);
        }],
        ["风雪卷过空荡荡", async () => {
          snd("sfx_wind", 0.6);
          await hold(2200);
        }]
      ]);
      await wait(300);
      s.xfSeen = 1;
      f._postSeen = 1;
      f._stageSeen = 1;
    }
  }
  const play0 = TOWER_STORY.play;
  TOWER_STORY.play = async function(n) {
    if (n !== 2 || !INF) return play0.apply(this, arguments);
    if (ST().xfSeen) return;
    await post();
    world.locked = true;
  };
  try {
    const up = (L) => {
      for (const x of L || []) if (typeof x[1] === "string") x[1] = x[1].replace(/三百年/g, "八百年");
    };
    const I = TOWER.MAZE.TXT[2].intro;
    up(I);
    const q = I.find((x) => x[0] === "星旋" && x[1].startsWith("这城墙的虚影"));
    if (q && window.R1020_WALL) q[1] = "这城墙、这雪，都是真的。是谁这么大手笔，把一整座城搬进塔里来了？";
    up(R427.TXT.plaza);
  } catch (e) {
  }
  {
    const mute = () => {
      try {
        const V = R648VO.V;
        for (let i = V.length - 1; i >= 0; i--) if (/^tw2_s01_00[13]$/.test(V[i][2])) V.splice(i, 1);
        return true;
      } catch (e) {
        return false;
      }
    };
    if (!mute()) setTimeout(mute, 3e3);
  }
  const noTag = () => {
    try {
      const D = TMAPS.wyt_f2c;
      if (!D) return;
      D.npcs = (D.npcs || []).filter((n) => n.name !== "遗物");
      D.baked.objs = D.baked.objs.filter((o) => o.r965 !== "relic" && o.r965 !== "flag");
      if (world.mapName === "wyt_f2c") world.actors = (world.actors || []).filter((q) => !(q.npc && q.npc.name === "遗物"));
    } catch (e) {
    }
  };
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (m === "wyt_f2c") noTag();
    const r = orig.apply(this, arguments);
    if (m === "wyt_f2c") setTimeout(noTag, 0);
    return r;
  })(tileSetMap);
  noTag();
  R.XF = { pre, post, boss, pose, STORY, there };
})();
