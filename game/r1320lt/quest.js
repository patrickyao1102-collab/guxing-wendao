(function() {
  "use strict";
  const R = window.R1020, L = window.R1320_L, H = window.R1320H;
  if (!R || !R.run || !L || !H || window.R1320) return;
  if (window.R987) {
    console.warn("R1320：r987/lamp.js 还在，新支线不装");
    return;
  }
  const { ST, F, snd, wait, now, cam, camJump, team, scene, leave, xfWon, SITE } = R, D = "r1320lt/", V = "?v=4", POOL = "wyt2_7", ICE = "wyt2_6";
  const sm = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
  const say0 = (x) => x[1].replace(/（[^）]*）/g, "");
  const IM = {}, pic = (f) => {
    let o = IM[f];
    if (!o) {
      o = IM[f] = new Image();
      o.decoding = "async";
      o.src = D + f + ".webp" + V;
    }
    return o.complete && o.naturalWidth ? o : null;
  };
  const got = async (fs, ms = 12e3) => {
    const t = performance.now();
    while (!fs.every(pic) && performance.now() - t < ms) await wait(60);
  };
  const drop = (fs) => {
    for (const f of fs) {
      const o = IM[f];
      if (o) {
        try {
          o.src = "";
        } catch (e) {
        }
        delete IM[f];
      }
    }
  };
  const GOAL = { 1: () => ST().ltk ? "看看灯旁边那面冰壁" : "带着白虎妖丹，去北关城外冰窟的寒潭", 2: "制住寒蛟", 3: "把玄锋的话带给寒蛟", 4: "看着它吞下妖丹", 5: "收好龙鳞，离开冰窟" };
  const SPOT = { lamp: "旧铁灯", wall: "冰壁上的刻痕" }, ASK = { again: ["旧铁灯", ["再会寒蛟", "再准备准备"]], lose: ["没制住它", ["再战一次", "先去准备准备"]], loseTip: "寒蛟的修为不在第四层首领之下，练高些、备足丹药再来" };
  const LIN = { name: "真龙鳞", slot: "acc", maxhp: 120, maxmp: 40, def: 6, spd: 2, price: 0, sell: 0, noSell: 1, desc: "真龙离去时从颈侧落下的一片鳞，通体金色，还是温热的。" };
  try {
    const add = (id, o) => {
      if (!ITEM_DB[id]) ITEM_DB[id] = o;
    };
    add("lt_dan", { name: "白虎妖丹", key: true, cat: "任务", price: 0, sell: 0, desc: "玄锋从胸口逼出来的妖丹，托你带给城外寒潭里的小蛟。" });
    add("lt_mu", { name: "小木蛟", key: true, cat: "任务", price: 0, sell: 0, desc: "阿满自己刻的小木蛟，尾巴刻歪了。他托你送去城外寒潭。" });
    add("c_longlin", LIN);
  } catch (e) {
  }
  if (typeof itemIcon === "function") itemIcon = /* @__PURE__ */ ((o) => function(id, x, y, r) {
    const f = { lt_dan: "i_dan", lt_mu: "i_mu", c_longlin: "lin1" }[id], i = f && pic(f);
    if (!i) return o.apply(this, arguments);
    const h = r * 2.1, w = h * i.width / i.height;
    ctx.drawImage(i, x - w / 2, y - h / 2, w, h);
  })(itemIcon);
  const have = (id, on) => {
    try {
      const B = S.hero.bag, n = B[id] || 0;
      if (on && !n) addItem(id, 1);
      if (!on && n) delete B[id];
    } catch (e) {
    }
  };
  const PT = { cold: "pt_cold", rage: "pt_rage", hurt: "pt_hurt", soft: "pt_soft", aman: "pt_aman", moyuan: "pt_moyuan" };
  for (const k in PT) try {
    Object.defineProperty(IMG, "p_lt_" + k, { configurable: true, enumerable: true, get: () => pic(PT[k]) || void 0 });
  } catch (e) {
  }
  const sp = (w, name, p, color) => {
    SPEAKERS[w] = { name, color };
    if (p) SPEAKERS[w].p = "p_lt_" + p;
  };
  sp("寒蛟·冷", "寒蛟", "cold", "#9fdcff");
  sp("寒蛟·怒", "寒蛟", "rage", "#9fdcff");
  sp("寒蛟·伤", "寒蛟", "hurt", "#9fdcff");
  sp("寒蛟·软", "寒蛟", "soft", "#9fdcff");
  sp("寒蛟·画", "寒蛟", null, "#9fdcff");
  sp("林雪·画", "林雪", null, (SPEAKERS["林雪"] || {}).color);
  sp("金龙", "金龙", null, "#ffe9b8");
  sp("墨渊长老", "墨渊长老", "moyuan", "#d3defc");
  const browLight = (x, a) => {
    const f = pic("mof");
    if (!f) return;
    const b = 0.7 + 0.3 * Math.cos(now() * Math.PI * 2 / 1.6);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = a * (0.05 + 0.3 * b * b);
    ctx.drawImage(f, 11 * 128, 0, 128, 128, x + 135, 67, 90, 90);
    for (let q = 0.25 + b; q > 0.02; q -= 1) {
      ctx.globalAlpha = a * Math.min(1, q);
      ctx.drawImage(f, 10 * 128, 0, 128, 128, x + 135, 67, 90, 90);
    }
    ctx.globalCompositeOperation = "source-over";
  };
  if (typeof drawDialog === "function") drawDialog = /* @__PURE__ */ ((o) => function() {
    const d = dialog;
    if (d && d.p && /^p_lt_(cold|rage|hurt|soft|moyuan)$/.test(d.p)) {
      d._lt = d.p;
      d.p = null;
    }
    if (d && d._lt) {
      const im = IMG[d._lt];
      if (im && im.width) {
        const k = sm(d.slide), hold = LP === d._lt ? 1 : k;
        ctx.save();
        ctx.globalAlpha *= hold;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(im, mix(-480, 0, hold), 0, 480, 720);
        if (d._lt === "p_lt_moyuan") browLight(mix(-480, 0, hold), hold);
        ctx.restore();
        if (k > 0.98) LP = d._lt;
      }
    } else if (d) LP = null;
    return o.apply(this, arguments);
  })(drawDialog);
  const MOOD = { lt_084: "悲", lt_085: "悲", lt_086: "坚定", lt_088: "惊", lt_091: "笑", lt_093: "笑", lt_094: "笑", lt_095: "笑", lt_096: "笑", lt_097: "坚定", lt_098: "思", lt_099: "思", lt_100: "思", lt_105: "惊", lt_107: "惊", lt_109: "惊", lt_112: "坚定", lt_117: "坚定", lt_121: "笑", lt_071: "惊", lt_072: "严肃", lt_073: "笑", lt_078: "思", lt_127: "笑", lt_128: "笑", lt_129: "笑" };
  try {
    const nm = (s) => String(s).replace(/[^一-鿿0-9A-Za-z]/g, "").slice(0, 12), face = (w, e, p) => {
      if (!SPEAKERS[w + "·" + e]) SPEAKERS[w + "·" + e] = { name: w, color: (SPEAKERS[w] || {}).color, p };
    };
    face("玄锋", "悲", R.pkey("xf3"));
    face("阿满", "笑", "p_lt_aman");
    if (window.R650 && R650.MAP) {
      for (const k in L) for (const x of L[k]) if (MOOD[x[2]]) R650.MAP.set(x[0] + "|" + nm(say0(x)), [x[2], x[0], MOOD[x[2]]]);
    }
  } catch (e) {
    console.warn("R1320 表情", e);
  }
  let LP = null;
  const FACE = { lt_104: "冷", lt_106: "冷", lt_108: "怒", lt_110: "怒", lt_114: "伤", lt_116: "伤", lt_118: "画", lt_119: "软", lt_122: "软", lt_124: "画", lt_125: "软" };
  const talk = async (x) => {
    const w = x[0] === "寒蛟" ? "寒蛟·" + (FACE[x[2]] || "冷") : x[2] === "lt_123" ? "林雪·画" : x[0];
    await say(w, say0(x));
  };
  async function tell(list, cues = {}) {
    R.hushIn(1);
    try {
      for (const x of list) {
        if (x[3] === "toy" && !ST().ltToy) continue;
        const c = cues[x[2]] || cues[Object.keys(cues).find((k) => !/^lt_/.test(k) && x[1].startsWith(k))];
        if (c) {
          const p = c[0] && c[0]();
          if (c[1]) await p;
        }
        await talk(x);
        if (c && c[2]) await c[2]();
      }
    } finally {
      R.hushIn(0);
    }
  }
  if (typeof window.R517_PIC === "function") window.R517_PIC = /* @__PURE__ */ ((o) => function(n, k) {
    return n === 2 && String(k) === "3" ? D + "night.webp" + V : o.apply(this, arguments);
  })(window.R517_PIC);
  say = /* @__PURE__ */ ((o) => function(w, t) {
    if (w !== "玄锋" || t !== L.yi[0][1]) return o.apply(this, arguments);
    const a = arguments;
    return wait(1500).then(() => o.apply(this, a));
  })(say);
  const PIC = [];
  const board = { draw() {
    for (let i = PIC.length - 1; i >= 0; i--) {
      const q = PIC[i];
      if (q.out && now() - q.out > q.fo) {
        PIC.splice(i, 1);
      }
    }
    for (const q of PIC) {
      const im = pic(q.f);
      if (!im) continue;
      const e = now() - q.t0, a = sm(e / q.fi) * (q.out ? 1 - sm((now() - q.out) / q.fo) : 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = "#040912";
      ctx.fillRect(0, 0, 1280, 720);
      const [x, y, k] = q.at(e), s = Math.max(1280 / im.width, 720 / im.height) * k, w = 1280 / s, h = 720 / s;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(im, clamp(x * im.width - w / 2, 0, im.width - w), clamp(y * im.height - h / 2, 0, im.height - h), w, h, 0, 0, 1280, 720);
      if (q.over) q.over(e, a);
      ctx.restore();
    }
  } };
  function show(f, o = {}) {
    if (!S.overlay.includes(board)) S.overlay.unshift(board);
    const q = Object.assign({ f, t0: now(), fi: 1.1, fo: 0.9, at: (e) => [0.5, 0.5, 1 + 0.05 * (1 - Math.exp(-e / 9))] }, o);
    PIC.push(q);
    return q;
  }
  const hide = async (q, d) => {
    if (!q || q.out) return;
    if (d) q.fo = d;
    q.out = now();
    await wait(q.fo * 1e3);
  };
  const clearPics = () => {
    PIC.length = 0;
    const i = S.overlay.indexOf(board);
    if (i >= 0) S.overlay.splice(i, 1);
  };
  let BOOT = null;
  const js = (src) => new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => no(new Error("取不到 " + src));
    document.head.appendChild(s);
  });
  const litN = () => {
    let k = 0;
    while (k < 9 && F()["tw_clear_" + (k + 1)]) k++;
    return Math.max(2, k);
  };
  const suit = () => {
    try {
      const X = window.XINGYUN_WALK;
      if (X && X.active && X.img.ok) return X.img.getAttribute("src");
      if (window.YEGX_BP && YEGX_BP.on()) return "walk8/yegx_xin8.webp";
      const id = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : "orig", q = window.WALK5 && WALK5.sheets[id];
      return "walk8/" + (q ? q[0] : "yegx_walk8") + ".webp";
    } catch (e) {
      return "walk8/yegx_walk8.webp";
    }
  };
  function boot() {
    return BOOT || (BOOT = (async () => {
      const go = async (has, src) => {
        if (!has()) await js(src + V);
      };
      await go(() => window.R1305RIG, "r1305jiao/ql/rig.js");
      await go(() => window.R1320FX, D + "fxm.js");
      await go(() => window.R1320LEI, D + "leim.js");
      await go(() => window.ZL, D + "zl.js");
      if (!window.JL) window.JL = { K: ZL.BK, P: ZL.P };
      await go(() => window.XING, "r1305jiao/xing.js");
      await go(() => window.KUN, "r1305jiao/kun.js");
      await go(() => window.SUO, "r1305jiao/suo.js");
      await go(() => window.R1320S, D + "show.js");
      await go(() => window.TW3, D + "tw3.js");
      await go(() => R1320S.up, D + "up.js");
      R1320S.kit.wall = (c) => drawWall(c);
      {
        const s = suit();
        R1320S.kit.WHO[0][0] = s;
        R1320S.kit.img(s, s.includes("?") ? "" : V);
      }
      R1320S.load();
    })().catch((e) => {
      BOOT = null;
      throw e;
    }));
  }
  async function ready(ms = 3e4) {
    try {
      await boot();
    } catch (e) {
      console.warn("R1320 取脚本", e);
      return false;
    }
    const t = performance.now(), T0 = () => performance.now() - t;
    while (T0() < ms && !(R1320S.ready() && (R1320S.tw3 || !window.TW3 || T0() > 12e3))) await wait(80);
    R1320S.lit = litN();
    return R1320S.ready();
  }
  const G = { on: false, t: 0, run: false, rate: 1, last: 0, cam: null, q: null, extra: null, cues: [] };
  const PACE = [0, 0];
  function drawStage() {
    const n = now(), dt = Math.min(0.1, Math.max(0, n - G.last));
    if (G.auto && !document.hidden && n - G.last < 1) {
      PACE[0] += n - G.last;
      if (++PACE[1] >= 80) {
        if (PACE[0] / PACE[1] > 0.045 && window.R1320S) R1320S.kit.low = 1;
        PACE[0] = PACE[1] = 0;
      }
    }
    G.last = n;
    if (!window.R1320S) return;
    if (G.run) G.t += dt * G.rate;
    if (G.auto && BED && !BED.paused && BED.currentTime > 0.05) {
      const d = BED.currentTime - G.t;
      if (Math.abs(d) > 0.4) G.t = BED.currentTime;
      else G.t += clamp(d * 0.12, -dt * 0.5, 0.03);
    }
    const A = R1320S, t = G.t;
    A.need(t);
    try {
      if (G.pool) A.pool.draw(ctx, t, G.pool);
      else if (G.cam) A.kit.cave(ctx, t, { at: G.cam, q: G.q, lit: () => 0, tone: (t2) => G.tone ? G.tone.at(t2) : 1, over: G.extra, walk: (t2, n2, i) => {
        const T = STEP[i], x = T.at(t2);
        return Math.abs(x) < 0.5 ? null : [x, 0, Math.abs(T.at(t2 + 0.04) - T.at(t2 - 0.04)) > 1 ? 1 : 0, 0, 2];
      } });
      else A.frame(ctx, t);
    } catch (e) {
      if (!G.err) {
        G.err = 1;
        console.warn("R1320 台子", e);
      }
    }
    while (G.cues.length && t >= G.cues[0][0]) {
      const c = G.cues.shift();
      if (t - c[0] < 0.6) try {
        c[1]();
      } catch (e) {
      }
    }
  }
  function stageOn(o) {
    if (!G.on) {
      G.hud = S.hud;
      G.sc = S.scene;
    }
    Object.assign(G, { on: true, run: true, rate: 1, last: now(), err: 0, cues: [], extra: null, q: null, cam: null, tone: null, pool: null }, o);
    S.hud = false;
    world.locked = true;
    world.path = null;
    world.walkTarget = null;
    S.scene = drawStage;
  }
  function stageOff() {
    if (!G.on) return;
    G.on = false;
    S.scene = drawMap;
    S.hud = G.hud !== false;
    G.cues = [];
  }
  const track = (v0) => {
    const K = [[-1e9, -1e9, v0, v0]];
    const at = (t) => {
      let v = v0;
      for (const [a, b, x, y] of K) {
        if (t < a) break;
        v = t >= b ? y : mix(x, y, sm((t - a) / (b - a || 1)));
      }
      return v;
    };
    return { at, to(v, d = 1) {
      const t = G.t;
      K.push([t, t + d, at(t), v]);
      if (K.length > 24) K.splice(1, 8);
    }, set(v) {
      K.length = 1;
      K[0][2] = K[0][3] = v;
    } };
  };
  const cx = track(1600), cy = track(600), cz = track(1.12), look = (x, y, z, d = 1.4) => {
    cx.to(x, d);
    cy.to(y, d);
    cz.to(z, d);
  }, lookAt = (x, y, z) => {
    cx.set(x);
    cy.set(y);
    cz.set(z);
  };
  const tilt = track(0), puff = track(1), jaw = track(0), rch = track(0), STEP = [track(0), track(0), track(0)];
  const QL = R.quest({
    id: "r1320_lt",
    key: "lt",
    last: 6,
    name: "【万妖塔】寒潭龙吟",
    giver: [POOL, SPOT.lamp],
    where: "万妖塔二层 · 北关城外冰窟",
    cond: () => (ST().lt || 0) >= 1,
    desc: "玄锋散去之前，把一颗白虎妖丹交给你，托你带给城外寒潭里的小蛟。",
    goals: GOAL,
    reward: { items: [["c_longlin", 1], ["g_shui3", 1], ["juan5", 1], ["q_yu", 1], ["q_jing", 4]], gold: 1500, exp: 1500 },
    target: (n) => n >= 1 && n < 6 ? [POOL, n === 1 && ST().ltk === 1 ? SPOT.wall : SPOT.lamp] : [POOL, SPOT.lamp]
  });
  const st = () => ST().lt || 0;
  function fly(a, b, d, s0 = 58, s1 = 40) {
    return new Promise((res) => {
      let done = 0;
      R.fx((e) => {
        const im = pic("dan");
        const u = sm(e / d), x = mix(a[0], b[0], u), y = mix(a[1], b[1], u) - 26 * Math.sin(Math.PI * u), s = mix(s0, s1, u), k = e > d + 0.5 ? 1 - sm((e - d - 0.5) / 0.4) : Math.min(1, e * 4);
        if (im) {
          const i = Math.floor(e * 9) % 16;
          ctx.globalAlpha *= k;
          ctx.drawImage(im, i % 4 * 160, Math.floor(i / 4) * 160, 160, 160, x - s, y - s, s * 2, s * 2);
        }
        if (e > d && !done) {
          done = 1;
          res();
        }
        if (e > d + 0.95) return false;
      });
    });
  }
  const boss = () => (world.actors || []).find((a) => a.key === "r1020" && a.r1020 && /^xf_/.test(a.r1020.want || a.r1020.clip || ""));
  async function handover() {
    pic("dan");
    pic("i_dan");
    const a = boss(), at = SITE.xf.at, P = R.XF && R.XF.pose, pose = (p, o) => {
      if (a && P) try {
        return P(a, p, o) || 0;
      } catch (e) {
      }
      return 0;
    };
    await fadeOut(180);
    pose("kneel");
    camJump(...SITE.xf.cam);
    await fadeIn(320);
    await wait(700);
    await tell(L.tuo, { lt_083: [async () => {
      const d = pose("rise", { next: "xf_hands" }) * 1e3;
      setTimeout(() => {
        const p = world.player;
        snd("sfx_heal", 0.4);
        fly([at[0], at[1] - 105], [p.x + 8, p.y - 92], 1.5);
      }, d + 100);
      await wait(d * 0.62);
    }, true], lt_084: [() => cam(SITE.xf.cam[0], SITE.xf.cam[1] - 60, 2.2)], lt_087: [() => cam(...SITE.xf.cam, 1.8)] });
    await wait(500);
    if (st() < 1) {
      QL.set(1, true);
      have("lt_dan", 1);
      TIP = 1;
    }
  }
  let TIP = 0;
  H.BEF.push({ test: (l) => l[0] && /^城楼下风雪里，十/.test(l[0][1]) && st() < 1, fn: handover });
  const mates = () => (world.followers || []).filter((f) => !f.hidden), whoIs = (f) => {
    try {
      return f.key === PARTY_DB.linxue.walk ? 1 : f.key === PARTY_DB.yunting.walk ? 2 : 0;
    } catch (e) {
      return 0;
    }
  };
  const lay = () => {
    const p = world.player, tr = [[p.x, p.y, p.face]];
    let q = [p.x, p.y];
    mates().forEach((f) => {
      for (let k = 1; k <= 11; k++) tr.push([q[0] + (f.x - q[0]) * k / 11, q[1] + (f.y - q[1]) * k / 11, f.face]);
      q = [f.x, f.y];
    });
    world.trail = tr;
  };
  const crew = (P) => {
    const n = mates().map(whoIs);
    return [P[0], ...n.map((k) => {
      if (!k) {
        k = [1, 2].find((q) => !n.includes(q));
        if (k) n.push(k);
      }
      return P[k];
    })];
  };
  const HM = SITE.home.map, kid = () => R.actorOf("阿满"), beside = async () => {
    pic("pt_aman");
    cam(1270, 870, 1);
    await team(crew([[1405, 965, "left"], [1500, 918, "left"], [1594, 975, "left"]]));
    await wait(260);
  };
  const toyFx = (from, to, d) => new Promise((res) => {
    let done = 0;
    R.fx((e) => {
      const im = pic("i_mu");
      const u = sm((e - 0.9) / d), x = mix(from[0], to[0], u), y = mix(from[1], to[1], u) - 18 * Math.sin(Math.PI * u), s = 46, k = Math.min(1, e * 3) * (e > d + 1.3 ? 1 - sm((e - d - 1.3) / 0.4) : 1);
      if (im) {
        ctx.globalAlpha *= k;
        ctx.drawImage(im, x - s / 2, y - s / 2, s, s);
      }
      if (e > d + 0.9 && !done) {
        done = 1;
        res();
      }
      if (e > d + 1.8) return false;
    });
  });
  async function wood() {
    if (ST().ltToy || st() >= 5) return;
    pic("i_mu");
    pic("pt_aman");
    const k = kid() || { x: 1241, y: 900 };
    let held = 1;
    R.fx((e) => {
      const im = pic("i_mu");
      if (!held) return false;
      if (im) {
        ctx.globalAlpha *= Math.min(1, e * 2);
        ctx.drawImage(im, k.x - 46, k.y - 74, 44, 44);
      }
    });
    await tell(L.am, { lt_094: [() => {
      held = 0;
      const p = world.player;
      snd("ui_click", 0.4);
      return toyFx([k.x - 24, k.y - 52], [p.x - 6, p.y - 88], 0.7);
    }, false], lt_098: [async () => {
      cam(1230, 960, 1.4);
      await team(crew([[1262, 1128, "down"], [1190, 1062, "up"], [1340, 1084, "down"]]), "down");
      await wait(700);
    }, true] });
    held = 0;
    ST().ltToy = 1;
    have("lt_mu", 1);
  }
  H.AFT.push({ test: (l) => l.length && /木老虎和话，哥哥一定带到/.test(l[l.length - 1][1]) && !ST().ltToy, fn: wood });
  try {
    const L2 = TMAPS[HM].npcs, i = L2.findIndex((q) => q.name === "方桌"), j = L2.findIndex((q) => q.name === "阿满");
    if (i >= 0 && j > i) {
      const q = L2.splice(i, 1)[0];
      q.r -= 0.03;
      L2.push(q);
    }
  } catch (e) {
  }
  try {
    const n = TMAPS[HM].npcs.find((q) => q.name === "阿满"), t0 = n && n.talk;
    if (n) n.talk = async function() {
      if (RUN) return;
      const q = ST().am || 0, one = async (f) => {
        RUN = 1;
        halt();
        n.noLabel = true;
        try {
          await scene(f);
        } finally {
          RUN = 0;
          n.noLabel = false;
        }
      };
      if (st() < 5 && !ST().ltToy && (q === 2 || q === 3)) {
        await one(async () => {
          await beside();
          await wood();
        });
        return;
      }
      if (q === 3 && st() < 5) {
        await one(async () => {
          await beside();
          await tell(L.kan);
        });
        return;
      }
      if (st() >= 5 && ST().ltGave && !ST().ltTold && q >= 1) {
        await one(async () => {
          await beside();
          await tell(L.hui);
          ST().ltTold = 1;
        });
        if (q !== 3) return;
      }
      n.noLabel = true;
      try {
        return await t0.apply(this, arguments);
      } finally {
        n.noLabel = false;
      }
    };
  } catch (e) {
  }
  const LAMP = [1176, 652], WALL = [372, 612], WK = 0.433, WL = WALL[0] - 600 * WK, WT = WALL[1] - 735 * WK, onWall = (x, y) => [WL + x * WK, WT + y * WK], STAND = [[1330, 720, "left"], [1424, 690, "left"], [1512, 734, "left"]];
  const FRONT = [[1776, 616, "left"], [1888, 590, "left"], [1980, 634, "left"]];
  let RUN = 0;
  const halt = () => {
    world.locked = true;
    world.path = null;
    world.walkTarget = null;
    world.pending = null;
    try {
      if (window.QUEST_NAV && QUEST_NAV.on) QUEST_NAV.stop();
    } catch (e) {
    }
  };
  const lock = (fn) => async () => {
    if (RUN) return;
    RUN = 1;
    halt();
    try {
      await fn();
    } finally {
      RUN = 0;
      if (!G.on) world.locked = false;
    }
  };
  R.spot(POOL, SPOT.lamp, LAMP[0], LAMP[1] + 26, lock(() => lampTalk()), { h: 150, noLabel: false, cond: () => st() >= 1 });
  R.spot(POOL, SPOT.wall, WALL[0] + 70, WALL[1] + 24, lock(() => wallTalk()), { h: 190, cond: () => (ST().ltk || 0) >= 1 || st() >= 2 });
  R.block(POOL, LAMP[0] - 110, LAMP[1] - 44, 220, 40);
  R.block(POOL, WL + 6, 560, 1200 * WK - 12, 59);
  try {
    const B = TMAPS[POOL].baked, cs = B.cs || 40, b = B.blocked.split("");
    for (const c of [47, 48]) b[16 * B.cols + c] = "0";
    B.blocked = b.join("");
  } catch (e) {
  }
  const NEAR = [[462, 676, "up"], [338, 664, "up"], [590, 692, "up"]];
  async function arrive() {
    ST().ltk = 1;
    preload();
    await scene(async () => {
      cam(LAMP[0] + 60, LAMP[1] - 50, 1.6);
      await team(STAND, "left");
      await wait(900);
      cam(WALL[0] + 190, WALL[1] - 80, 2.6);
      await team(NEAR, "up", { spd: 340 });
      await wait(500);
      await readWall();
    }, { back: 0 });
    return met();
  }
  const met = () => {
    world.locked = true;
    ST().ltk = 2;
    preload();
    return meet(true);
  };
  async function lampTalk() {
    const n = st();
    if (n === 1 && !ST().ltk) return arrive();
    if (n === 1) return wallTalk();
    if (n === 2) {
      const c = await choose(...ASK.again);
      if (c !== 0) return;
      return meet(false);
    }
    if (n === 3) return after(true);
    if (n === 4) return dragon(true);
    if (n === 5) return pool(2);
  }
  const pan = /* @__PURE__ */ (() => {
    let a = [0.42, 0.6, 1.12], b = a, t0 = 0, d = 1;
    return { go(x, y, k, dd) {
      a = this.at();
      b = [x, y, k];
      t0 = now();
      d = dd;
    }, set(x, y, k) {
      a = b = [x, y, k];
      t0 = 0;
    }, at() {
      const u = sm((now() - t0) / d);
      return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
    } };
  })();
  async function wallTalk() {
    if (st() === 1) {
      await scene(readWall, { back: 0 });
      return met();
    }
    await got(["wall_"]);
    pan.set(0.5, 0.52, 1);
    const q = show("wall_", { at: () => pan.at(), fi: 0.9 });
    try {
      pan.go(0.5, 0.5, 1.06, 5);
      await wait(3200);
      await hide(q, 0.6);
    } finally {
      if (!q.out) q.out = now();
    }
  }
  async function readWall() {
    await got(["wall_"]);
    pan.set(0.5, 0.52, 1);
    const q = show("wall_", { at: () => pan.at(), fi: 0.9 });
    try {
      await wait(900);
      pan.go(0.3, 0.63, 1.62, 2);
      await wait(1500);
      await tell(L.ku.slice(0, 1));
      pan.go(0.71, 0.24, 1.55, 2);
      await wait(1300);
      await tell(L.ku.slice(1, 2));
      pan.go(0.5, 0.5, 1.08, 1.6);
      await team(crew([NEAR[0], NEAR[1], [1322, 706, "left"]]), "up", { fast: true });
      camJump(1236, 640);
      await wait(500);
      cam(1200, 640, 3.4);
      await hide(q, 0.8);
    } finally {
      if (!q.out) q.out = now();
    }
    await wait(500);
    await tell(L.ku.slice(2, 3));
    await ready();
    await fadeOut(260);
  }
  function preload() {
    boot().catch(() => {
    });
    for (const f of ["pt_cold", "pt_rage"]) pic(f);
  }
  const cold = track(1), up = track(0), mood = { back: track(0), rear: track(0), lunge: track(0) };
  function riseSpine(t, Q) {
    const K = R1320S.kit;
    K.idle(K.tw(t), 0.95, Q);
    K.mixPose(t, Q, [["back", mood.back.at, 0.1], ["rear", mood.rear.at, 0.12], ["lunge", mood.lunge.at, 0.08]]);
    const u = up.at(t);
    return K.toMap(Q, 0, 900 * (1 - u) * (1 - u) - 34 * Math.sin(Math.PI * Math.min(1, u)) * u, 1);
  }
  const oldChain = (c, t, Sx) => {
    if (up.at(t) < 0.35) return;
    const A = onWall(1196, 722), B = Sx.hook(-1.2);
    SUO.chain(c, A, B, { w: 24, sag: 96 + 26 * (1 - up.at(t)) - 58 * Math.max(0, mood.lunge.at(t)), t, vib: 0 });
  };
  const dry = (c, t, f) => {
    const u = up.at(t);
    if (u < 0.3) return;
    if (u > 0.62) return f();
    c.save();
    c.beginPath();
    c.rect(-400, -1600, 3200, 2038);
    c.clip();
    f();
    c.restore();
  };
  const RISE = { bare: 1, nopill: 1, spine: riseSpine, up: (t) => sm((up.at(t) - 0.25) / 0.5), jaw: (t) => jaw.at(t), pw: (t) => 0.3 + 0.5 * jaw.at(t), behind: (c, t, Sx) => {
    oldChain(c, t, Sx);
    dry(c, t, () => Sx.back(c));
  }, front: (c, t, Sx) => dry(c, t, () => Sx.front(c)) };
  const SURGE = [[1130, 446, 1.3, 0.1], [1500, 448, 1.5, 0.4], [940, 442, 1.2, 0.75], [1320, 446, 1.8, 1.1], [1640, 446, 1.3, 1.5], [1060, 446, 1.6, 1.9], [1410, 448, 1.7, 2.4], [1220, 446, 1.4, 2.9], [1560, 448, 1.7, 3.3]];
  const splashAt = (c, t) => {
    const K = R1320S.kit, e = t - G.t1, w = t - G.t2;
    if (w > 0 && w < 5.2 && e < 0) {
      c.save();
      for (const [x, y, k, d] of SURGE) {
        K.splash(c, (w - d) * 15, x, y, k);
        K.ring(c, 4 + w * 8, x, y - 22, 240 * k, 0.8 * sm(w / 0.6));
      }
      c.restore();
    }
    if (e < -0.05 || e > 2) return;
    K.splash(c, (e - 0.02) * 18, 1290, 432, 3.2);
    K.splash(c, (e - 0.2) * 16, 1110, 436, 1.8);
    K.splash(c, (e - 0.24) * 16, 1480, 436, 1.9);
    K.splash(c, (e - 0.7) * 14, 1300, 438, 2.2);
  };
  async function toStage(o) {
    S.flash = 0;
    await ready();
    if (!(S.fade > 0.95)) await fadeOut(260);
    const p = world.player, Q = crew(FRONT);
    [p, ...mates()].forEach((a, i) => {
      if (!Q[i]) return;
      [a.x, a.y] = Q[i];
      a.face = "left";
      a.moving = false;
    });
    lay();
    stageOn(o);
    await wait(60);
  }
  async function meet(first) {
    world.locked = true;
    QL.set(2, true);
    await got(["pt_cold", "pt_rage"]);
    for (const q of STEP) q.set(0);
    for (const k in mood) mood[k].set(0);
    up.set(0);
    jaw.set(0);
    G.t1 = 1e9;
    G.t2 = 1e9;
    lookAt(1640, 505, 0.98);
    cold.set(first ? 0 : 1);
    await toStage({ t: -300, cam: (t) => [cx.at(t), cy.at(t), cz.at(t)], q: RISE, extra: splashAt, tone: cold });
    if (first) {
      G.t2 = G.t + 0.25;
      sfx("ice_wind", 0.7);
      sfx("dive_in", 0.7);
    }
    await fadeIn(300);
    if (first) {
      await wait(700);
      sfx("dive_in", 0.8);
      await tell(L.ku.slice(3, 4));
      STEP[0].to(-34, 0.5);
      STEP[1].to(36, 0.55);
      STEP[2].to(40, 0.6);
      cold.to(0.45, 2.2);
      sfx("dive_in", 0.6);
      await tell(L.ku.slice(4, 5));
    } else await wait(300);
    snd("ice_wind", 0.7);
    S.shake = 0;
    look(1400, 470, 0.78, 1);
    cold.to(1, 1.8);
    await wait(500);
    G.t1 = G.t;
    sfx("up_burst", 1);
    sfx("jiao_out", 0.9);
    S.flash = 0.25;
    S.flashColor = "#eafcff";
    look(1195, 436, 0.64, 1.15);
    up.to(1, 1.05);
    mood.rear.to(1.1, 0.5);
    jaw.to(0.9, 0.35);
    await wait(520);
    mood.rear.to(0.15, 1.3);
    jaw.to(0.08, 0.9);
    await wait(900);
    sfx("roar", 0.7);
    await wait(500);
    const RAGE = [async () => {
      mood.back.to(0, 0.22);
      mood.lunge.to(0.95, 0.22);
      jaw.to(1.05, 0.16);
      look(1290, 380, 0.73, 0.34);
      sfx("rage_roar", 1);
      sfx("chain_taut", 0.9);
      await wait(900);
      mood.lunge.to(0.3, 1.1);
      jaw.to(0.35, 0.8);
    }, true, () => jaw.to(0.08, 0.4)];
    if (first) await tell(L.chu, { lt_104: [() => {
      mood.back.to(0.45, 1.2);
      look(1205, 434, 0.645, 2.8);
    }], lt_106: [() => {
      sfx("chain_pull", 0.7);
      mood.back.to(1, 0.6);
      jaw.to(0.22, 0.3);
    }, false, () => jaw.to(0.05, 0.5)], lt_107: [() => STEP[1].to(-14, 0.5)], lt_108: [() => {
      sfx("roar_low", 0.7);
      mood.back.to(0.1, 0.6);
      mood.lunge.to(0.5, 0.7);
      jaw.to(0.3, 0.4);
      look(1230, 432, 0.665, 2);
    }, false, () => jaw.to(0.1, 0.4)], lt_110: RAGE, lt_111: [() => {
      STEP[2].to(6, 0.4);
      look(1220, 436, 0.65, 1.4);
    }], lt_112: [() => {
      STEP[0].to(-40, 0.3);
      mood.back.to(0.9, 0.4);
    }] });
    else await tell(L.chu.filter((x) => x[2] === "lt_110"), { lt_110: RAGE });
    mood.back.to(0, 0.2);
    mood.lunge.to(1.2, 0.22);
    jaw.to(1.1, 0.15);
    sfx("roar", 1);
    await wait(320);
    return fight();
  }
  const NUM = { n: [12800, 290, 38, 20], o: [16e3, 950, 38, 13] };
  const setNum = (b, k) => {
    const q = NUM[k];
    if (b._num === k) {
      if (b.spd > q[3] * 1.1) b.spd = q[3];
      return;
    }
    const f = b._num ? b.hp / b.maxhp : 1;
    b.maxhp = q[0];
    b.hp = Math.max(1, Math.round(q[0] * f));
    b.atk = Math.round(q[1] * (b._rage ? 1.12 : 1));
    b.def = q[2];
    b.spd = q[3];
    b._num = k;
    if (b._r684) b._r684.form = null;
  };
  async function fight() {
    S.flash = 0.8;
    S.flashColor = "#eafcff";
    await fadeOut(220);
    stageOff();
    world.locked = true;
    const b = makeEnemy("tw_jiaowei", 8);
    Object.assign(b, { name: "寒蛟·潜鳞", boss: true, h: (b.h || 260) * 1.25, _jiao: 1 });
    setNum(b, window.R1305 ? "n" : "o");
    if (window.R631) {
      const ai = R631.jiaoAI(false);
      b._r631entry = 1;
      b.ai = async function(e) {
        setNum(e, e._jj ? "n" : "o");
        return ai.apply(this, arguments);
      };
    }
    const hold = setInterval(() => {
      try {
        const B = battle;
        if (!B || !B.enemies || !B.enemies.includes(b)) return;
        if (b._jj) setNum(b, "n");
        const up_ = b.alive && (b._jj ? b._jj.under : b.turn % 4 === 1);
        for (const P of B.heroes || []) {
          if (!up_ || !P.alive) {
            P._r987h = 0;
            continue;
          }
          if (P.buffs && P.buffs.def) P._r987h = 1;
          else if (P._r987h && P.buffs) P.buffs.def = 1;
        }
      } catch (e) {
      }
    }, 30);
    let win;
    try {
      const pr = startBattle({ title: "寒潭 · 寒蛟", bg: IMG.bg_hantan ? "bg_hantan" : "bg_tw2", boss: true, enemies: [b], exp: 0, gold: 1200 });
      await fadeIn(240);
      win = await pr;
    } finally {
      clearInterval(hold);
    }
    world.locked = true;
    S.scene = drawMap;
    if (win === false) {
      partyRevive(0.3);
      const p = world.player;
      [p.x, p.y] = [1560, 730];
      (world.followers || []).forEach((a, i) => {
        a.x = p.x + 60 + 50 * i;
        a.y = p.y + 40;
      });
      world.trail = (world.trail || []).map(() => [p.x, p.y, "up"]);
      world.cam = null;
      await fadeIn(200);
      const c = await choose(...ASK.lose);
      if (c === 0) {
        try {
          partyRevive(1);
        } catch (e) {
        }
        return meet(false);
      }
      toast(ASK.loseTip, 3600);
      world.locked = false;
      return;
    }
    QL.set(3, true);
    return after(false);
  }
  const LIEQ = { nopill: 0, jaw: (t) => jaw.at(t), pw: () => 0.12 };
  let pillA = null, toyA = null;
  const lieCam = (t) => [cx.at(t), cy.at(t), cz.at(t)];
  const props = (c, t) => {
    const im = pic("i_mu");
    if (toyA && im) {
      const a = toyA.at(t);
      if (a > 0.01) {
        c.save();
        c.globalAlpha *= a;
        c.fillStyle = "rgba(8,14,30,.35)";
        c.beginPath();
        c.ellipse(1742, 664, 22, 7, 0, 0, 7);
        c.fill();
        c.drawImage(im, 1712, 612, 58, 58);
        c.restore();
      }
    }
    const d = pic("dan");
    if (pillA && d) {
      const u = pillA.at(t);
      if (u > 1e-3 && u < 0.999) {
        const i = Math.floor(t * 9 + 9e3) % 16, x = mix(1762, 1734, sm(u)), y = mix(540, 586, sm(u)) - 18 * Math.sin(Math.PI * u) + 3.5 * Math.sin(t * 1.9), s = 56 * Math.min(1, u * 5);
        c.drawImage(d, i % 4 * 160, Math.floor(i / 4) * 160, 160, 160, x - s / 2, y - s / 2, s, s);
      }
    }
  };
  async function after(resume) {
    world.locked = true;
    const s = ST();
    await Promise.all([ready(), got(["pt_hurt", "pt_soft", "dan"])]);
    const K = R1320S.kit;
    Object.assign(K.LAY, { tilt: (t) => tilt.at(t), puff: (t) => puff.at(t), reach: (t) => rch.at(t) });
    tilt.set(-0.6);
    puff.set(2.1);
    jaw.set(0.22);
    rch.set(0);
    for (const q2 of STEP) q2.set(0);
    pillA = track(0);
    toyA = track(0);
    lookAt(1560, 560, 1.02);
    const q = Object.assign({}, LIEQ, { nopill: 1 });
    if (!resume) {
      S.fade = 1;
    } else await fadeOut(260);
    const p = world.player, Q = crew(FRONT);
    [p, ...mates()].forEach((a, i) => {
      if (!Q[i]) return;
      [a.x, a.y] = Q[i];
      a.face = "left";
      a.moving = false;
    });
    lay();
    stageOn({ t: -900, cam: lieCam, q, extra: props });
    let mem = null, boy = null;
    pic("night");
    if (s.ltToy) pic("boy");
    await fadeIn(900);
    sfx("roar_pant", 0.8);
    tilt.to(-0.88, 1);
    await wait(1300);
    await tell(L.ming, {
      lt_113: [() => {
        LP = null;
        look(1640, 600, 1.16, 2);
      }, false, async () => {
        tilt.to(-0.8, 0.12);
        puff.to(0.05, 0.15);
        jaw.to(0.02, 0.12);
        await wait(900);
      }],
      // 整个僵住
      lt_114: [() => {
        puff.to(0.9, 1.6);
        tilt.to(-0.46, 1.8);
      }],
      lt_115: [() => {
        snd("sfx_heal", 0.35);
        pillA.to(0.5, 1.4);
      }],
      lt_116: [() => tilt.to(-0.58, 0.9)],
      lt_117: [() => look(1680, 604, 1.24, 2.6)],
      lt_118: [async () => {
        tilt.to(0.05, 2.4);
        puff.to(1, 1.5);
        snd("ice_wind", 0.3);
        await wait(1500);
        await got(["night"]);
        mem = show("night", { fi: 1.6, at: (e) => [0.52 + 0.02 * sm(e / 10), 0.56, 1.04 + 0.1 * sm(e / 16)] });
        await wait(900);
      }, true],
      lt_119: [async () => {
        lookAt(432, 540, 1.5);
        await hide(mem, 1.2);
        mem = null;
        await wait(500);
        look(404, 548, 1.62, 5);
      }, true, async () => {
        lookAt(1668, 600, 1.2);
        look(1690, 604, 1.24, 2.4);
        await wait(500);
      }],
      // 石壁上那半截断链
      lt_120: [() => {
        tilt.to(-0.12, 1.6);
      }, false, () => {
        if (!s.ltToy) pillA.to(0.985, 1.2);
      }],
      lt_121: [() => {
        toyA.to(1, 1);
        snd("ui_click", 0.35);
        look(1716, 616, 1.42, 1.8);
      }],
      lt_122: [async () => {
        tilt.to(0.04, 0.9);
        await wait(700);
        rch.to(0.95, 0.8);
        await wait(1e3);
        rch.to(0.55, 0.5);
      }, true, () => rch.to(0, 1.4)],
      // 嘴尖碰了碰那条歪尾巴
      lt_123: [async () => {
        await got(["boy"]);
        boy = show("boy", { fi: 1.6, at: (e) => [0.5, 0.5, 1 + 0.1 * sm(e / 18)] });
        await wait(900);
      }, true],
      lt_125: [async () => {
        await hide(boy, 1.2);
        boy = null;
      }, true, () => {
        s.ltGave = 1;
        have("lt_mu", 0);
        pillA.to(0.985, 1.2);
      }]
    });
    if (mem) hide(mem);
    if (boy) hide(boy);
    tilt.to(0, 1.4);
    await wait(500);
    QL.set(4, true);
    have("lt_dan", 0);
    return dragon(false);
  }
  const off = () => {
    try {
      return document.hidden || typeof AUD === "undefined" || AUD.muted || !AUD.mode;
    } catch (e) {
      return true;
    }
  };
  const SX = {};
  function sfx(n, v = 0.8) {
    if (off()) return null;
    try {
      const d = { j: "r1305jiao/snd/", l: "r1003vo/sfx/", q: "r1251open/sfx/", a: "audio/", w: "r1219water/", y: "r720/sfx/" }, m = /^([a-z]):(.+)$/.exec(n), src = m ? d[m[1]] + m[2] : (/^(jiao_|ice_wind|lt_|lamp_)/.test(n) ? d.l : d.j) + n;
      const a = new Audio(src + ".mp3");
      a.volume = clamp(v, 0, 1);
      SX[src] = a;
      a.play().catch(() => {
      });
      return a;
    } catch (e) {
      return null;
    }
  }
  function hush(k, d = 0.5) {
    try {
      if (!AUD.musicGain || !AC) return;
      const g = AUD.musicGain.gain, t = AC.currentTime;
      if (hush.v == null) hush.v = g.value;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(k == null ? hush.v : hush.v * k, t + d);
      if (k == null) hush.v = null;
    } catch (e) {
    }
  }
  let BED = null, VOICE = null;
  const bedOf = () => {
    const a = new Audio(D + "hl.mp3" + V);
    a.preload = "auto";
    a.volume = 0.92;
    return a;
  };
  let PB = null, PV = null;
  const prime = () => {
    if (PB || off() || !G.on || G.auto || st() < 3 || st() > 4) return;
    const one = (src) => {
      try {
        const a = new Audio(src);
        a.preload = "auto";
        a.muted = true;
        const p = a.play();
        if (p) p.then(() => {
          if (a !== BED && a !== VOICE) {
            a.pause();
            try {
              a.currentTime = 0;
            } catch (e) {
            }
          }
          a.muted = false;
        }, () => {
          a.muted = false;
        });
        return a;
      } catch (e) {
        return null;
      }
    };
    PB = one(D + "hl.mp3" + V);
    PV = one(D + "vo/lt_071.mp3" + V);
  };
  addEventListener("pointerdown", prime, true);
  addEventListener("keydown", prime, true);
  const bed = {
    on() {
      bed.off(0);
      if (off()) return;
      try {
        const a = BED = PB || bedOf();
        PB = null;
        a.addEventListener("ended", () => {
          if (BED === a) {
            BED = null;
            if (G.on) hush(null, 2.5);
          }
        });
        a.muted = false;
        a.volume = 0.92;
        a.currentTime = Math.max(0, G.t);
        a.play().catch(() => {
          if (BED === a) BED = null;
        });
      } catch (e) {
        BED = null;
      }
    },
    off(d = 0.8) {
      const a = BED;
      BED = null;
      if (VOICE) {
        try {
          VOICE.pause();
        } catch (e) {
        }
        VOICE = null;
      }
      if (!a) return;
      if (!d) {
        try {
          a.pause();
        } catch (e) {
        }
        return;
      }
      const v = a.volume, t = performance.now(), k = () => {
        const u = (performance.now() - t) / 1e3 / d;
        if (u >= 1) {
          try {
            a.pause();
            a.src = "";
          } catch (e) {
          }
          return;
        }
        a.volume = v * (1 - u);
        setTimeout(k, 40);
      };
      k();
    }
  };
  document.addEventListener("visibilitychange", () => {
    const a = BED;
    if (!a) return;
    try {
      if (document.hidden) {
        a.pause();
        if (VOICE) VOICE.pause();
      } else {
        a.play().catch(() => {
        });
        if (VOICE && !VOICE.ended) VOICE.play().catch(() => {
        });
      }
    } catch (e) {
    }
  });
  const sayVo = (id) => {
    if (off()) return;
    try {
      const f = D + "vo/" + id + ".mp3" + V, a = VOICE = PV || new Audio();
      if (!a.src || !a.src.endsWith(f)) a.src = f;
      PV = a;
      a.muted = false;
      a.volume = 1;
      try {
        a.currentTime = 0;
      } catch (e) {
      }
      a.play().catch(() => {
      });
    } catch (e) {
    }
  };
  const sheet = () => R1320S.kit.SAY.concat(R1320S.SAYS).filter((q) => window.R1320_VO && R1320_VO[q[4]]).map((q) => [q[0] + (q[4] === "lt_073" ? 0.02 : 0.13), () => sayVo(q[4])]).sort((a, b) => a[0] - b[0]);
  const skip = { t0: 0, on: 0, k: 0 };
  const down = (e) => {
    if (G.on && G.auto && !skip.t0) skip.t0 = performance.now();
  }, upE = () => {
    skip.t0 = 0;
  };
  for (const n of ["pointerdown", "touchstart"]) addEventListener(n, down, true);
  for (const n of ["pointerup", "pointercancel", "touchend", "touchcancel", "blur"]) addEventListener(n, upE, true);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" || e.key === " ") down();
  }, true);
  addEventListener("keyup", upE, true);
  const skipDraw = { draw() {
    if (!G.auto) return;
    const k = skip.t0 ? clamp((performance.now() - skip.t0 - 120) / 880, 0, 1) : 0;
    if (typeof consumeTap === "function") consumeTap();
    ctx.save();
    ctx.font = `600 18px ${FONT}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = k > 0 ? 0.95 : Math.max(0, 0.55 - Math.max(0, G.t - 4) * 0.15);
    ctx.fillStyle = "#eaf4ff";
    ctx.strokeStyle = "rgba(0,0,0,.6)";
    ctx.lineWidth = 4;
    ctx.strokeText("长按跳过", 1212, 34);
    ctx.fillText("长按跳过", 1212, 34);
    if (k > 0) {
      ctx.beginPath();
      ctx.arc(1240, 34, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffe2a0";
      ctx.stroke();
    }
    ctx.restore();
    if (k >= 1) {
      skip.t0 = 0;
      skip.on = 1;
    }
  } };
  const canGL = () => {
    try {
      const c = document.createElement("canvas"), g = c.getContext("webgl2");
      if (!g) return false;
      const x = g.getExtension("WEBGL_lose_context");
      if (x) x.loseContext();
      return true;
    } catch (e) {
      return false;
    }
  };
  async function plain() {
    if (G.on) {
      await fadeOut(260);
      clearPics();
      stageOff();
    }
    await scene(async () => {
      await got(["pt_moyuan"], 5e3);
      camJump(LAMP[0] + 300, LAMP[1] - 40);
      await fadeIn(400);
      await tell(L.hua.concat(L.shou));
      await fadeOut(300);
    }, { back: 0 });
    done5();
    free();
    return closing(true);
  }
  const done5 = () => {
    QL.set(5, true);
    try {
      const o = R627.FS("f2j");
      o.bossWon = true;
      o.sealed = false;
      o.jiaoOutcome = "dragon";
      R627.applyDyn();
    } catch (e) {
    }
  };
  async function dragon(resume) {
    world.locked = true;
    const fine = await ready();
    if (R1320.NOFILM || !R1320.FORCE && (!fine || !canGL())) return plain();
    const A = R1320S, K = A.kit;
    if (resume || !G.on) {
      await fadeOut(260);
      lookAt(1690, 600, 1.2);
      K.LAY.tilt = () => 0;
      K.LAY.puff = () => 1;
      K.LAY.reach = () => 0;
      for (const q of STEP) q.set(0);
      stageOn({ t: -4, cam: lieCam, q: { nopill: 0 } });
      await fadeIn(500);
    }
    look(A.cam(0)[0], A.cam(0)[1], A.cam(0)[2], 1.6);
    tilt.to(0, 1.2);
    puff.to(1, 1.2);
    jaw.to(0, 0.8);
    if (toyA) toyA.to(0, 1.2);
    await wait(1750);
    K.mirrorPhase(G.t, 0);
    K.LAY.tilt = () => 0;
    K.LAY.puff = () => 1;
    K.LAY.reach = () => 0;
    pillA = null;
    Object.assign(G, { t: 0, cam: null, q: null, extra: null, cues: sheet(), auto: 1, last: now() });
    skip.on = 0;
    skip.t0 = 0;
    if (!S.overlay.includes(skipDraw)) S.overlay.push(skipDraw);
    hush(0, 0.8);
    bed.on();
    while (G.on && G.t < A.T.end && !skip.on) await wait(50);
    const cut = skip.on;
    if (cut) await fadeOut(350);
    G.auto = 0;
    skip.on = 0;
    const i = S.overlay.indexOf(skipDraw);
    if (i >= 0) S.overlay.splice(i, 1);
    if (cut) {
      bed.off(0.4);
      hush(null, 1.5);
    }
    done5();
    clearPics();
    return pool(cut ? 1 : 0);
  }
  async function pool(how) {
    world.locked = true;
    const fine = await ready();
    if (!fine || !R1320S.pool) {
      stageOff();
      hush(null, 1);
      free();
      return closing(true);
    }
    const A = R1320S, PL = A.pool, Q = { cam: lieCam, row: 3, walk: null, in: 1e9, out: 1e9 }, until = async (T) => {
      while (G.on && G.t < T) await wait(30);
    };
    got(["pt_moyuan", "mof"], 9e3);
    for (const q of STEP) q.set(0);
    pillA = toyA = null;
    if (how === 2) await fadeOut(260);
    if (how) S.fade = 1;
    lookAt(...how ? [1640, 520, 1.12] : PL.cam);
    const o = { t: A.U.el, run: true, cam: lieCam, q: null, extra: null, cues: [], pool: Q, auto: 0, last: now() };
    if (G.on) Object.assign(G, o);
    else stageOn(o);
    if (how) {
      Q.row = 2;
      await fadeIn(700);
    }
    await wait(how ? 200 : 450);
    look(1500, 462, 1.02, 0.9);
    Q.in = G.t + 0.55;
    await until(Q.in - 0.25);
    sfx("q:sweep", 0.95);
    await until(Q.in + 0.35);
    Q.row = 2;
    await until(Q.in + 0.8);
    look(1600, 590, 1.18, 1.5);
    await until(Q.in + PL.IN - 0.03);
    sfx("a:sfx_sword_ring", 0.3);
    await until(Q.in + PL.IN + 0.05);
    sfx("q:star", 0.42);
    await until(Q.in + PL.LAND + 0.3);
    await tell(L.shou.slice(0, 4), { lt_077: [() => look(1604, 586, 1.22, 5)], lt_078: [() => look(1600, 590, 1.18, 2.5)], lt_079: [() => look(1604, 586, 1.22, 6)] });
    await wait(260);
    Q.out = G.t + 0.1;
    sfx("q:star", 0.42);
    await until(Q.out + 0.26);
    sfx("a:sfx_sword_ring", 0.3);
    await until(Q.out + 0.34);
    sfx("q:sweep", 1);
    look(1545, 468, 1.06, 1.5);
    await until(Q.out + PL.OUT + 0.45);
    look(1409, 519, 0.9, 1.5);
    await wait(1250);
    await tell(L.shou.slice(4));
    {
      const g = G.t;
      Q.walk = (t, n, i) => {
        const e = t - g - (2 - i) * 0.2;
        return e > 0 ? [190 * e * Math.min(1, e / 0.35), 0, 1, 1, 2] : null;
      };
    }
    await wait(1500);
    await fadeOut(700);
    bed.off(1.6);
    hush(null, 1.8);
    clearPics();
    stageOff();
    free();
    return closing(true);
  }
  function free() {
    try {
      window.ZL && ZL.free();
      window.KUN && KUN.free();
      if (window.R1320S && R1320S.free) R1320S.free();
      delete window.TW3;
      if (window.R1320S) R1320S.tw3 = 0;
    } catch (e) {
    }
    BOOT = null;
    drop(["night", "boy", "pt_cold", "pt_rage", "pt_hurt", "pt_soft", "pt_moyuan", "mof", "dan"]);
  }
  async function closing(dark) {
    if (!dark) await fadeOut(200);
    world.locked = true;
    await scene(async () => {
      await team(crew([[1646, 704, "right"], [1738, 662, "right"], [1838, 690, "right"]]), "right", { fast: true });
      camJump(1700, 620);
      world.cam = null;
      await fadeIn(700);
      await wait(350);
    }, { back: 0.8 });
    world.locked = true;
    QL.set(6, true);
    await QL.pay();
  }
  const put = (k, f, x, y, w, h, sy) => {
    try {
      Object.defineProperty(IMG, "r1320_" + k, { configurable: true, enumerable: true, get: () => pic(f) || void 0 });
    } catch (e) {
    }
  };
  put("deng", "deng");
  put("bi", "bi");
  function drawWall(c) {
    const b = pic("bi");
    if (!b) return;
    c.save();
    c.fillStyle = "rgba(8,14,30,.30)";
    c.beginPath();
    c.ellipse(WALL[0] - 6, WALL[1] - 2, 250, 17, 0, 0, 7);
    c.fill();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(b, WL, WT, 1200 * WK, 760 * WK);
    if (st() < 3 && !(G.on && G.q === RISE) && window.SUO && SUO.ready()) {
      const a = onWall(1192, 722);
      SUO.chain(c, a, [948, 556], { w: 17, sag: 9, t: 0, vib: 0 });
      SUO.chain(c, [944, 558], [1002, 446], { w: 16, sag: 4, t: 0, vib: 0 });
    }
    c.restore();
  }
  const inPool = () => world && world.mapName === POOL;
  tileAmbientLow = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      if (inPool()) {
        drawWall(ctx);
        const d = pic("deng");
        if (d) {
          const s = 0.37;
          ctx.save();
          ctx.fillStyle = "rgba(6,14,30,.42)";
          ctx.beginPath();
          ctx.ellipse(LAMP[0] + 4, LAMP[1] - 4, 122, 17, 0, 0, 7);
          ctx.fill();
          ctx.drawImage(d, LAMP[0] - d.width * s / 2, LAMP[1] - 412 * s, d.width * s, d.height * s);
          ctx.restore();
        }
      }
    } catch (e) {
    }
    return r;
  })(tileAmbientLow);
  tileAmbientHigh = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      if (inPool()) {
        const f = pic("huo"), s = 0.37, x = LAMP[0] - 329 * s + 408 * s, y = LAMP[1] - 412 * s + 152 * s, t = now();
        if (f) {
          ctx.save();
          ctx.translate(x + 30 * s, y + 70 * s);
          ctx.transform(s, 0, -(0.1 * Math.sin(t * 3.1) + 0.06 * Math.sin(t * 7.3)) * s * 0.5, (1 + 0.07 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 11.7)) * s, 0, 0);
          ctx.globalAlpha *= 0.9 + 0.1 * Math.sin(t * 9);
          ctx.drawImage(f, -30, -70, 60, 84);
          ctx.restore();
        }
      }
    } catch (e) {
    }
    return r;
  })(tileAmbientHigh);
  let calm = 0;
  setInterval(() => {
    try {
      if (!S.started || !world.map || G.on || R.busy() || S.fade > 0.05) {
        calm = 0;
        return;
      }
      calm++;
      if (calm === 2 && world.mapName === HM && (ST().xfSeen || st())) pic("pt_aman");
      if (TIP && calm >= 3) {
        TIP = 0;
        toast("支线 · 寒潭龙吟：" + GOAL[1](), 3200);
        snd("ui_confirm", 0.5);
        return;
      }
      if (st() === 0 && ST().xfSeen && R.inF2(world.mapName) && calm >= 6) {
        calm = 0;
        catchUp();
        return;
      }
      if (inPool()) {
        if (calm === 2) {
          for (const f of ["deng", "huo", "bi", "wall_"]) pic(f);
          if (st() >= 1 && st() < 5) {
            preload();
            if (window.SUO) SUO.load();
          }
        }
        const p = world.player;
        if (st() === 1 && !ST().ltk && p.y < 775 && calm >= 2) {
          calm = 0;
          lock(arrive)();
          return;
        }
      }
    } catch (e) {
    }
  }, 300);
  let CU = 0;
  const ND = () => ["xf_kneel", "xf_hands", "xf_rise"].filter((k) => R.ART[k]);
  async function catchUp() {
    if (CU) return;
    CU = 1;
    try {
      await R.need(ND());
      if (!R.busy() && st() === 0 && R.inF2(world.mapName)) await catchDo();
    } finally {
      CU = 0;
    }
  }
  const catchDo = lock(async () => {
    const back = [world.mapName, world.player.x, world.player.y, world.player.face || "down"], X = SITE.xf;
    await fadeOut(400);
    const M = "wyt2_5";
    tileSetMap(M, X.team[0][0] / 64 - 0.5, X.team[0][1] / 64 - 0.8, "up");
    S.scene = drawMap;
    await scene(async () => {
      await R.need(ND());
      const a = R.XF.boss("kneel");
      await team(X.team, "up", { fast: true });
      camJump(...X.cam);
      await handover();
      leave(a);
      await fadeOut(400);
    }, { back: 0 });
    world.locked = true;
    tileSetMap(back[0], back[1] / 64 - 0.5, back[2] / 64 - 0.8, back[3]);
    S.scene = drawMap;
    await fadeIn(400);
  });
  const mig = () => {
    try {
      const f = F(), o = R627.FS("f2j");
      if (!f || !o || o._r1320) return;
      o._r1320 = 1;
      if (st() < 5) {
        o.bossWon = false;
        o.sealed = false;
        o.pin = false;
        delete o.jiaoOutcome;
      }
      if (f.r987 && st() === 0 && ST().xfSeen !== 1 && xfWon()) ST().ltOld = 1;
      if (f.sq && f.sq.r987_lamp) f.sq.r987_lamp.s = 3;
    } catch (e) {
    }
  };
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (/^wyt/.test(m || "")) mig();
    if (m !== POOL && G.on) stageOff();
    return orig.apply(this, arguments);
  })(tileSetMap);
  setTimeout(mig, 2500);
  window.R987 = { want: () => {
    const n = st();
    return inPool() && n >= 1 && n < 6 ? [n === 1 && ST().ltk === 1 ? SPOT.wall : SPOT.lamp] : [];
  }, xfWon, ST: () => ({ s: st() }), up: () => G.on, follow: () => inPool() && st() >= 1 && st() < 5 ? [mix(world.player.x, LAMP[0], 0.5), 0] : null };
  window.R1320 = { ST, st, Q: QL, G, NUM, boot, ready, handover, wood, arrive, wallTalk, meet, fight, after, dragon, pool, closing, catchUp, show, hide, reset() {
    const s = ST();
    for (const k of ["lt", "ltk", "ltToy", "ltGave", "ltTold", "ltOld"]) delete s[k];
    const q = QL.sq();
    q.s = 0;
    q.paid = 0;
  } };
  if (window.SQ_TEST_LIST && window.SQ_GO && !window.GX_RELEASE) {
    const L0 = SQ_TEST_LIST, G0 = SQ_GO, BT = [["a", "寒潭龙吟 · 城楼托丹"], ["b", "寒潭龙吟 · 刚进冰窟寒潭"], ["c", "寒潭龙吟 · 寒蛟出水开打"], ["d", "寒潭龙吟 · 打赢以后（唤名）"], ["e", "寒潭龙吟 · 吞丹化龙"], ["f", "寒潭龙吟 · 潭边（墨渊长老）"]].map(([k, name]) => ({ id: "r1320_" + k, name }));
    window.SQ_TEST_LIST = () => {
      const out = L0(), g = out.find(([n]) => /万妖塔/.test(n));
      if (g) g[1] = BT.concat(g[1]);
      else out.push(["万妖塔", BT]);
      return out;
    };
    window.SQ_GO = (id) => {
      const m = /^r1320_([a-f])$/.exec(id || "");
      if (!m) return G0(id);
      const k = m[1];
      R1320.reset();
      const s = ST(), o = R627.FS("f2j");
      R627.FS("f2x").bossWon = true;
      o.bossWon = false;
      o.sealed = false;
      delete o.jiaoOutcome;
      o._r1320 = 1;
      for (const c of ["anchor01", "anchor02", "rift01", "rift02", "river01", "river02"]) o["clear." + c] = true;
      o.riverCrossed = true;
      s.xfSeen = k === "a" ? 1 : 1;
      for (const a of ["yunting", "linxue"]) try {
        if (!(S.party || []).includes(a)) joinParty(a);
      } catch (e) {
      }
      S.hero.lv = Math.max(S.hero.lv, 25);
      if (k !== "a") {
        QL.set({ b: 1, c: 1, d: 3, e: 4, f: 5 }[k], true);
        have("lt_dan", k < "e" ? 1 : 0);
        s.ltToy = 1;
        if (k === "c") s.ltk = 2;
      }
      const at = [1640, 760];
      goMap(POOL, at[0] / 64 - 0.5, at[1] / 64 - 0.8, "up");
      if (k === "c" || k === "d" || k === "e" || k === "f") {
        const w = setInterval(() => {
          if (inPool() && !R.busy() && S.fade < 0.05) {
            clearInterval(w);
            lock(() => ({ c: () => meet(true), d: () => after(true), e: () => dragon(true), f: () => pool(2) })[k]())();
          }
        }, 400);
      }
    };
  }
})();
