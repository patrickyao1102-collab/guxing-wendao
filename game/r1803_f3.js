(function() {
  "use strict";
  if (window.R1803 || !window.R1803_M || !window.R1803X || typeof TMAPS !== "object" || typeof tileDraw !== "function") return;
  const M = window.R1803_M, X = window.R1803X, D = "r1803/map/", V = "?v=1", Z = 0.75, CZ3 = 1.278;
  const LS = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }, SET = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
    }
  };
  const OFF = () => LS("gx_r1803_off") === "1", TILE2 = () => LS("gx_r1803_tile") === "2";
  const KEYS = ["a", "b", "c", "u", "v"], NM = { a: "沉城外", b: "龙宫里", c: "龙女殿", u: "缄声井", v: "听潮舱" };
  const FNAME = "沉渊龙宫", PN = ["双鲤阵", "听螺阵", "珠贝阵", "双龙阵"];
  const ID = (k) => "wyt3_" + k, kOf = (m) => {
    const r = /^wyt3_([abcuv])$/.exec(m || "");
    return r ? r[1] : null;
  }, cur = () => kOf(world && world.mapName);
  const P = (x, y) => [x / 64 - 0.5, y / 64 - 0.8];
  const nowS = () => performance.now() / 1e3;
  const partyHas = (k) => (S.party || []).includes(k);
  const FS = () => {
    const f = S.flags = S.flags || {};
    const q = f.r1803 || (f.r1803 = { flags: {}, broken: {}, mob: {} });
    return q;
  };
  const old3 = () => {
    try {
      return window.R627 ? R627.FS("f3") : {};
    } catch (e) {
      return {};
    }
  };
  const cleared = () => !!FS().boss || !!old3().bossWon;
  const has3 = (f) => !!(f && (FS().flags[f] || old3()[f]));
  const IM = {}, T = {};
  let tileV = TILE2() ? 2 : 1;
  const srcOf = (id) => {
    const a = M.A[id];
    if (!a) return null;
    return D + (tileV === 2 && M.A2[id] ? M.A2[id] : a[2]) + V;
  };
  function img(src) {
    let o = IM[src];
    if (!o || o.bad && performance.now() - o.t > 2500 && o.n < 6) {
      const n = o ? o.n + 1 : 0, im = new Image();
      o = IM[src] = { im, ok: false, bad: false, t: performance.now(), n };
      im.decoding = "async";
      im.onload = () => {
        o.ok = true;
      };
      im.onerror = () => {
        o.bad = true;
        o.t = performance.now();
      };
      const pk = PK[src.slice(D.length).split("?")[0]];
      if (pk) pack(pk[0]).then((b) => {
        const u = URL.createObjectURL(b.slice(pk[1], pk[1] + pk[2], "image/webp"));
        im.onload = () => {
          o.ok = true;
          URL.revokeObjectURL(u);
        };
        im.src = u;
      }).catch(() => im.onerror());
      else im.src = src + (n ? "&r=" + n : "");
    }
    return o;
  }
  const PKB = {}, PK = window.R1803_PK || {};
  const pack = (n) => PKB[n] || (PKB[n] = fetch(D + n + ".bin" + V).then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.blob();
  }).catch((e) => {
    delete PKB[n];
    throw e;
  }));
  const COMMON = ["light", "暖光", "石面受光", "烛焰", "标3", "标5", "标6", "标7", "标8", "阵0", "阵1", "阵2", "阵3", "crack", "wave", "wake", "pearls", "拾物0", "拾物1", "空枢", "定枢", "枢turn", "枢drop", "枢drain"];
  const wants = (k) => {
    const s = new Set(COMMON.concat(M.per[k]));
    if (tileV === 2) {
      for (const x of ["前景雾", "雾_1", "雾_2", "压边", "脚影"]) s.add(x);
      s.delete("sun");
    }
    if (k === "c") s.add("霁月");
    return [...s].filter((id) => M.A[id]);
  };
  const tileSrc = (k, i, j) => D + "g" + tileV + "/" + k + "_" + i + "_" + j + ".webp" + V;
  const lan = (k) => D + "g" + tileV + "/" + k + "_lan.webp" + V;
  const BLANK = document.createElement("canvas");
  BLANK.width = BLANK.height = 1;
  let BOUND = "";
  function bindT(k) {
    BOUND = k + tileV;
    for (const id in T) delete T[id];
    for (const id of wants(k)) {
      const o = img(srcOf(id));
      Object.defineProperty(T, id, { configurable: true, enumerable: true, get() {
        const q = o.ok ? o : IM[srcOf(id)] || o;
        return q.ok ? q.im : q.bad ? BLANK : void 0;
      } });
    }
  }
  const allIn = (k) => DONE === k + tileV || wants(k).every((id) => {
    const o = img(srcOf(id));
    return o.ok || o.bad;
  });
  let DONE = "";
  function ready(k) {
    if (DONE === k + tileV) return 1;
    const L = wants(k);
    let n = 0;
    for (const id of L) if (img(srcOf(id)).ok) n++;
    const p = world.player, G = M.G[k];
    let g = 0, gn = 0;
    if (p && kOf(world.mapName) === k) for (const [i, j] of near(k, p.x - 1100, p.y - 700, 2200, 1400)) {
      gn++;
      if (img(tileSrc(k, i, j)).ok) g++;
    }
    if (gn && g === gn && n === L.length) DONE = k + tileV;
    return n / L.length * 0.75 + (gn ? g / gn : 0) * 0.25;
  }
  const near = (k, x, y, w, h) => {
    const [W0, H0] = M.G[k], t = M.TILE, out = [];
    for (let j = Math.max(0, Math.floor(y / t)); j <= Math.min(Math.ceil(H0 / t) - 1, Math.floor((y + h) / t)); j++) for (let i = Math.max(0, Math.floor(x / t)); i <= Math.min(Math.ceil(W0 / t) - 1, Math.floor((x + w) / t)); i++) out.push([i, j]);
    return out;
  };
  X.setGround((c, m, x, y, w, h) => {
    const t = M.TILE;
    for (const [i, j] of near(m.k, x, y, w, h)) {
      const o = img(tileSrc(m.k, i, j));
      if (o.ok) c.drawImage(o.im, i * t, j * t, o.im.width + 1, o.im.height + 1);
    }
    for (const [i, j] of near(m.k, x - 700, y - 500, w + 1400, h + 1e3)) img(tileSrc(m.k, i, j));
  });
  for (const k of KEYS) M.W[k].k = k;
  for (const k of KEYS) Object.defineProperty(IMG, "r1803_" + k, { configurable: true, get() {
    const o = img(lan(k));
    return o.ok ? o.im : void 0;
  } });
  {
    const o = window.MAP_EXTRA_READY;
    window.MAP_EXTRA_READY = (n) => {
      let a = 1;
      try {
        a = o ? o(n) : 1;
      } catch (e) {
      }
      if (a == null) a = 1;
      const k = kOf(n);
      return k ? Math.min(a, ready(k)) : a;
    };
  }
  try {
    R846Memory.onLeave((name) => {
      DONE = "";
      const k = kOf(name);
      if (!k) for (const n in PKB) delete PKB[n];
      const keep = new Set(k ? wants(k).map(srcOf) : []);
      for (const s in IM) if (!keep.has(s) && !/_lan\.webp/.test(s) && !(k && s.includes("/" + k + "_"))) {
        R846Memory.drop(IM[s].im);
        delete IM[s];
      }
    });
  } catch (e) {
  }
  const NAV = {};
  const nav = (k) => NAV[k] || (NAV[k] = X.navigatorFor(M.W[k]));
  const live = X.life(M.A, T, M.idx), paint1 = X.paint1(M.A, T), paint2 = X.paint2(M.A, T);
  const LU = (o) => o.kind === "talk" && o.name === "陆砚";
  M.W.a.events.push({ kind: "home", name: "塔下荒原", x: 2760, y: 3720 });
  const up = { kind: "up", name: "第四层", x: 1728, y: 1008 };
  const again = () => {
    try {
      return cleared() && !!window.R968 && R968.back(3);
    } catch (e) {
      return false;
    }
  };
  M.W.c.events.push(up);
  const find = (k, o) => k + "find" + o.name;
  function shown(k, o) {
    const F = FS();
    if (o.kind === "zone") return false;
    if (LU(o)) return k === "v" && !F.flags.carverGone;
    if (o.kind === "mob") return !F.mob[o.uid];
    if (o.kind === "fight" || o.kind === "pearl") return !has3(o.flag);
    if (o.kind === "boss") return !cleared() || BS.keep || again();
    if (o.kind === "up") return cleared() && !BS.keep;
    return true;
  }
  const view = (k) => {
    const m = Object.create(M.W[k]);
    m.events = M.W[k].events.filter((o) => shown(k, o) && !(FADE && LU(o)) && o.kind !== "home" && o.kind !== "up" && !(o.kind === "boss"));
    m.portals = M.W[k].portals.slice();
    if (k === "a") m.portals.push({ x: 2760, y: 3720, type: "home", id: 3, n: 90 });
    return m;
  };
  const ports = (k) => {
    const L = M.W[k].portals.map((p) => p);
    if (k === "a") L.push(HOME);
    if (k === "c" && cleared() && !BS.keep) L.push(UPP);
    return L;
  };
  const HOME = { x: 2760, y: 3720, type: "home", id: 3, n: 90 }, UPP = { x: up.x, y: up.y, type: "up", id: 3, n: 91 };
  const CS3 = 40;
  function mask(k) {
    const n = nav(k), [w, h] = M.G[k], c = Math.ceil(w / CS3), r = Math.ceil(h / CS3);
    let s = "";
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) s += n.clear(i * CS3 + 20, j * CS3 + 20) ? "0" : "1";
    return [s, c, r];
  }
  const spot = (k, o) => {
    const [c, r] = P(o.x, o.y);
    return { key: "none", c, r, name: o.name, hidden: true, h: o.kind === "talk" || o.kind === "boss" || o.kind === "fight" ? 132 : 60, wander: false, r1803: o, noLabel: true, talk: () => act(k, o), cond: () => shown(k, o) };
  };
  for (const k of KEYS) {
    const m = M.W[k], [bl, cols, rows] = mask(k), s = m.spawn || nav(k).mid(m.start), name = ID(k);
    const npcs = m.events.filter((o) => !["zone", "mob", "home", "up", "back"].includes(o.kind)).map((o) => spot(k, o));
    TMAPS[name] = {
      title: "万妖塔 · 第三层 · " + FNAME + " · " + NM[k],
      name,
      indoor: false,
      leaves: false,
      chests: [],
      npcs,
      start: P(s[0], s[1]),
      baked: { ground: "r1803_" + k, w: m.W, h: m.H, cs: CS3, cols, rows, blocked: bl, objs: [] },
      exits: []
    };
    MAP_ZOOM[name] = Z;
    CHAR_SCALE[name] = CZ3;
  }
  CZ = /* @__PURE__ */ ((o) => function() {
    return cur() ? VZ() * CZ3 / Z : o.apply(this, arguments);
  })(CZ);
  let LP = null;
  const isT = (t) => !!cur() && world.map && world.map.T === t;
  canStand = /* @__PURE__ */ ((o) => function(t, x, y) {
    return isT(t) ? nav(cur()).clear(x, y) : o.apply(this, arguments);
  })(canStand);
  lineFree = /* @__PURE__ */ ((o) => function(t, a, b, c, d) {
    return isT(t) ? nav(cur()).direct(a, b, c, d) : o.apply(this, arguments);
  })(lineFree);
  const snap = (n, x, y, R = 260) => {
    if (n.clear(x, y)) return [x, y];
    for (let r = 12; r <= R; r += 12) for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12 + Math.PI / 2, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r;
      if (n.clear(u, v)) return [u, v];
    }
    return null;
  };
  function route(x, y) {
    const k = cur(), n = nav(k), p = world.player, t = snap(n, x, y);
    if (!t) return null;
    const m = M.W[k];
    let q = null;
    try {
      q = n.route(p.x, p.y, t[0], t[1], false) || n.route(p.x, p.y, t[0], t[1], true);
    } catch (e) {
    }
    return q;
  }
  let WANT = null;
  findPath = /* @__PURE__ */ ((o) => function(t, sc, sr, tc, tr) {
    if (!isT(t)) return o.apply(this, arguments);
    LP = null;
    const x = (tc + 0.5) * CS3, y = (tr + 0.5) * CS3, w = WANT && Math.hypot(WANT[0] - x, WANT[1] - y) < 60 ? WANT : [x, y];
    WANT = null;
    const q = route(w[0], w[1]);
    if (!q) return null;
    LP = q;
    return [[sc, sr], [tc, tr]];
  })(findPath);
  smoothPath = /* @__PURE__ */ ((o) => function(t) {
    if (!isT(t)) return o.apply(this, arguments);
    const q = LP || [];
    LP = null;
    return q.map((a) => a.slice());
  })(smoothPath);
  let CLK = 0, LAST = 0, LOCK = null, WARP = null, GEAR = null, REST = null, RPEND = null, preT = 0;
  const ST = { warp: null };
  const free = () => !world.locked && !(typeof dialog !== "undefined" && dialog) && !(typeof choice !== "undefined" && choice) && !(typeof sysPanel !== "undefined" && sysPanel) && !(typeof battle !== "undefined" && battle) && !S.menu && !(typeof MAP_LOADING === "function" && MAP_LOADING());
  const dist = (o) => {
    const p = world.player, q = live.pos(o, CLK);
    return Math.hypot(p.x - q.x, p.y - q.y);
  };
  const stop = () => {
    world.path = null;
    world.walkTarget = null;
    world.pending = null;
    if (world.player) world.player.moving = false;
  };
  function put(x, y) {
    const p = world.player;
    p.x = x;
    p.y = y;
    p.moving = false;
    for (const f of world.followers || []) {
      f.x = x;
      f.y = y;
    }
    world.trail = (world.trail || []).map(() => [x, y, p.face || "down"]);
    world.cam = null;
  }
  tileUpdate = /* @__PURE__ */ ((o) => function(dt) {
    const k = cur();
    if (!k) return o.apply(this, arguments);
    if (input.tapped && !input.tapped.key && free()) {
      const c = world.cam || { x: 0, y: 0 };
      WANT = [input.tapped.x / VZ() + c.x, input.tapped.y / VZ() + c.y];
    }
    const r = o.apply(this, arguments);
    if (cur() !== k) return r;
    const t = nowS();
    CLK += Math.min(0.1, Math.max(0, t - (LAST || t)));
    LAST = t;
    try {
      tick(k);
    } catch (e) {
      console.warn("R1803", e);
    }
    return r;
  })(tileUpdate);
  let SEENMAP = "";
  function tick(k) {
    const p = world.player;
    if (!p) return;
    if (SEENMAP !== world.mapName + "|" + (world.map && world.map.T ? 1 : 0)) {
      SEENMAP = world.mapName + "|1";
      LOCK = ports(k).find((q2) => Math.hypot(p.x - q2.x, p.y - q2.y) < 106) || null;
      if (!nav(k).clear(p.x, p.y)) {
        const q2 = snap(nav(k), p.x, p.y, 600);
        if (q2) put(q2[0], q2[1]);
      }
      BL = null;
      entered(k);
    }
    if (WARP) return runWarp(k);
    if (GEAR) {
      GEAR.f = Math.floor((CLK - GEAR.t0) * 24);
      if (GEAR.f >= 32) {
        const g = GEAR;
        GEAR = null;
        FS().flags[g.o.flag] = true;
        world.locked = false;
        toast("暗渠水落，宝箱已露出。", 2200);
      }
      return;
    }
    if (LOCK && Math.hypot(p.x - LOCK.x, p.y - LOCK.y) > 106) LOCK = null;
    if (!free()) return;
    const q = ports(k).find((q2) => q2 !== LOCK && Math.pow((p.x - q2.x) / 58, 2) + Math.pow((p.y - q2.y) / 42, 2) < 1);
    if (q) {
      pad(k, q);
      return;
    }
    for (const o of M.W[k].events) {
      if (o.kind === "back" && o !== BL && Math.hypot(p.x - o.x, p.y - o.y) < 62) {
        BL = o;
        back(k, o);
        return;
      }
      if (o.kind === "mob" && shown(k, o) && dist(o) < (o.elite ? 118 : 88) && CLK > SAFE) {
        fightMob(k, o);
        return;
      }
    }
    if (BL && Math.hypot(p.x - BL.x, p.y - BL.y) > 110) BL = null;
    if (CLK > preT) {
      preT = CLK + 1;
      if (window.R1803B) {
        for (const o of M.W[k].events) if (o.kind === "mob" && shown(k, o) && dist(o) < 1e3) {
          R1803B.preload(MIX[o.id]);
          break;
        }
      }
    }
    if (k === "c" && !cleared() && p.y < 1235 && Math.abs(p.x - 1728) < 520 && CLK > SAFE) bossMeet();
  }
  let BL = null, SAFE = 0;
  async function intro() {
    const F = FS().flags;
    if (F.intro3 || F.muqian) return;
    F.intro3 = true;
    world.locked = true;
    try {
      await talk([["星旋", "硬闯吃亏！左边那艘破沉船里有香火灵气，去讨件信物能挡龙威。"], ["叶孤星", "走，先去那艘沉船里看看。"]]);
    } finally {
      world.locked = false;
    }
  }
  function entered(k) {
    bindT(k);
    if (k === "b") {
      const w = () => {
        if (cur() !== "b") return;
        if (!free()) return setTimeout(w, 300);
        intro();
      };
      setTimeout(w, 900);
    }
    if (k === "c" && !cleared() && window.R1436 && R1436.warm) R1436.warm();
    const p = world.player;
    for (const o of M.W[k].events) if (o.kind === "back" && Math.hypot(p.x - o.x, p.y - o.y) < 130) BL = o;
    SAFE = CLK + 0.8;
  }
  const ask = (txt, map, yes = "传送", no = "暂不") => window.F_CONFIRM ? F_CONFIRM.ask({ title: "前往", text: txt, sub: "万妖塔 · 第三层", map, options: [yes, no] }) : choose(txt, [yes, no]);
  async function pad(k, p) {
    LOCK = p;
    REST = world.path && world.path.length ? world.path.slice() : null;
    RPEND = world.pending;
    stop();
    world.locked = true;
    try {
      if (p.type === "fake" && FS().broken[k + p.n]) {
        toast("珠贝纹已裂，潮声散了。", 1800);
        return;
      }
      if (p.type === "home") {
        const c2 = await choose("万妖塔 · 第三层", ["回塔下荒原", "下到第二层", "留在这层"]);
        if (c2 === 0) return void (window.R472 && R472.goWasteland ? R472.goWasteland() : goMap("wyt_base"));
        if (c2 === 1) return void goMap(TMAPS.wyt2_5 ? "wyt2_5" : "wyt_f2", ...TMAPS.wyt2_5 ? P(2500, 2600) : []);
        return;
      }
      if (p.type === "up") {
        if (await ask("是否进入「万妖塔 · 第四层」？", "wyt4_1", "进入", "暂不进入") === 0) return void goMap("wyt_f4");
        return;
      }
      const to = p.type === "gate" ? k === "a" ? "b" : "c" : null;
      const c = await ask(to ? "是否进入「" + FNAME + " · " + NM[to] + "」？" : "是否传送？　" + PN[p.id], ID(to || k));
      if (c !== 0) {
        REST = null;
        return;
      }
      WARP = { p, t0: CLK, moved: false, to };
      const pl = world.player;
      pl.x = p.x;
      pl.y = p.y;
      try {
        playSnd("sfx_water", 0.5);
      } catch (e) {
      }
      world.hold = 1;
      return;
    } finally {
      if (!WARP) world.locked = false;
    }
  }
  async function runWarp(k) {
    const w = WARP, p = w.p, pl = world.player, f = Math.min(39, Math.floor((CLK - w.t0) * 24));
    world.locked = true;
    if (f >= 20 && !w.moved) {
      w.moved = true;
      if (w.to) {
        WARP = null;
        ST.warp = null;
        pl.alpha = 1;
        world.hold = 0;
        const m = M.W[w.to], s = m.spawn || nav(w.to).mid(m.start);
        goMap(ID(w.to), ...P(s[0], s[1]), "up");
        return;
      }
      if (p.type === "fake") {
        FS().broken[k + p.n] = true;
        REST = null;
      }
      const [x, y] = nav(k).mid(p.to);
      put(x, y);
      LOCK = ports(k).find((q) => Math.hypot(x - q.x, y - q.y) < 106) || null;
    }
    ST.warp = X.warpPose(f, p, pl.x, pl.y);
    for (const a of [pl].concat(world.followers || [])) a.alpha = ST.warp.alpha;
    if (f >= 39) {
      WARP = null;
      ST.warp = null;
      for (const a of [pl].concat(world.followers || [])) a.alpha = 1;
      world.hold = 0;
      world.locked = false;
      if (p.type === "fake") toast("珠贝纹已裂，潮声散了。", 1800);
      if (REST) {
        const q = REST;
        REST = null;
        while (q.length && Math.hypot(q[0][0] - p.x, q[0][1] - p.y) < 90) q.shift();
        while (q.length && Math.hypot(q[0][0] - pl.x, q[0][1] - pl.y) < 90) q.shift();
        if (q.length && nav(k).direct(pl.x, pl.y, q[0][0], q[0][1])) {
          world.path = q;
          world.pending = RPEND;
          world.walkTarget = { x: q[q.length - 1][0], y: q[q.length - 1][1] };
        }
      }
    }
  }
  async function back(k, o) {
    stop();
    world.locked = true;
    let c = 1;
    try {
      c = await ask("是否返回「" + FNAME + " · " + NM[o.to] + "」？", ID(o.to), "返回", "暂不");
    } finally {
      world.locked = false;
    }
    if (c !== 0) return;
    let to;
    if (k === "u") to = [1065, 1200];
    else if (k === "v") to = [765, 2764];
    else {
      const m = M.W[o.to];
      to = nav(o.to).mid(m.exit);
    }
    const q = snap(nav(o.to), to[0], to[1]) || to;
    goMap(ID(o.to), ...P(q[0], q[1]), "down");
  }
  const GOLD = 240, gem = () => {
    try {
      const id = window.GEARFUSE && GEARFUSE.towerGem && GEARFUSE.towerGem(3, "chest");
      return id && ITEM_DB[id] ? id : null;
    } catch (e) {
      return null;
    }
  };
  const MORE = { r1595_a3: [["h957_bilian", 2]], r1595_b3: [["f957_shengling", 1], ["h957_lingzhi", 1]] };
  async function openBox(o) {
    const F = FS().flags;
    F[o.flag] = true;
    if (o.legacyFlag) {
      F[o.legacyFlag] = true;
      try {
        old3()[o.legacyFlag] = true;
      } catch (e) {
      }
    }
    const it = (o.items && o.items.length ? o.items : (MORE[o.flag] || []).concat([["gold", GOLD]])).slice(), g = gem();
    if (g) it.push([g, 1]);
    const L = [];
    try {
      playSnd("ui_confirm");
    } catch (e) {
    }
    for (const [id, c] of it) {
      if (id === "gold") {
        S.hero.gold += c;
        L.push("灵石 ×" + c);
      } else if (ITEM_DB[id]) {
        addItem(id, c);
        L.push(ITEM_DB[id].name + " ×" + c);
      }
    }
    S.flash = 0.3;
    S.flashColor = "#ffe9a0";
    if (L.length) await showPanel("打开宝箱", L.map((l) => "!" + l));
  }
  async function act(k, o) {
    const F = FS().flags;
    if (o.kind === "boss") return bossMeet(true);
    if (o.kind === "talk") {
      if (LU(o)) return carver();
      const L = F["talk_" + k + o.name] ? o.lines.slice(-1) : o.lines;
      for (const t of L) await say(o.name, t);
      F["talk_" + k + o.name] = true;
      return;
    }
    if (o.kind === "room") {
      if (o.text) await say("", o.text);
      if (await ask("是否进入「" + FNAME + " · " + o.name + "」？", ID(o.to), "进入", "暂不进入") !== 0) return;
      const m = M.W[o.to], s = m.spawn || nav(o.to).mid(m.start);
      goMap(ID(o.to), ...P(s[0], s[1]), "up");
      return true;
    }
    if (o.kind === "pearl") {
      F[o.flag] = true;
      toast("拾得 " + o.name, 2e3);
      try {
        playSnd("ui_confirm");
      } catch (e) {
      }
      return;
    }
    if (o.kind === "gear") {
      if (F[o.flag]) {
        toast("水已退入暗渠，珠枢落定。", 1800);
        return;
      }
      if (o.requires && !has3(o.requires)) {
        toast(o.requires === "hasPearl" ? "台上空着一处珠槽。往西找一找镇水明珠。" : "先转动东水枢。", 2400);
        return;
      }
      setTimeout(() => {
        world.locked = true;
        GEAR = { o, f: 0, t0: CLK };
        try {
          playSnd("sfx_water", 0.6);
        } catch (e) {
        }
      }, 30);
      return;
    }
    if (o.kind === "box") {
      if (has3(o.flag) || o.legacyFlag && has3(o.legacyFlag)) {
        toast("空的箱子", 1400);
        return;
      }
      if (o.gate && !F[o.gate]) {
        toast("水流压着匣盖。先启动附近的珠台。", 2200);
        return;
      }
      return openBox(o);
    }
    if (o.kind === "fight") return jiao(o);
    F[find(k, o)] = true;
    await say("", F[o.after_flag] ? o.after_text : o.text);
  }
  const who = (k, n, alt) => partyHas(k) ? n : alt;
  async function talk(L) {
    for (const [w, t] of L) if (w) await say(w, t);
  }
  async function carver() {
    const F = FS().flags, J = "老刻字匠";
    if (F.muqian) return;
    await talk([
      ["星旋", "他刻的是海沉木，能聚香火灵气，专门用来祭东海大妖的。"],
      [who("linxue", "林雪", "叶孤星"), "老人家，你在这沉船里刻什么呢？"],
      [J, "海祭的木签。快刻完了，船队过几天就来取。"],
      [who("yunting", "云霆", "星旋"), "每枚上面都刻着同一个名字——霁月。"],
      ["叶孤星", "几百枚都没人领……老人家，你知道没人会来了吧？"],
      [J, "我又不瞎，城都沉了，哪还有什么船队。"],
      [who("linxue", "林雪", "叶孤星"), "那你为什么还年年都刻？"],
      [J, "当年大潮扑城，是东海龙女霁月拿龙珠托住城基，救了满城人。"],
      [J, "往后年年海祭，城里人举着木签喊她名字，她听见了就应一声。"],
      [J, "后来人一代代搬光了，再没人喊她。"],
      [J, "我怕我一停手，这世上就没人记得她叫什么。"],
      ["星旋", "这老魂快散透了，连船舱都出不去，全靠这把刻刀吊着口气。"],
      [J, "几位小仙师，这海沉木带着海祭香火，揣在身上能挡城里的龙威。"],
      [J, "老朽魂力微弱，过不去。这最后一枚，能替我带给她吗？"],
      ["叶孤星", "行，正好我们要进城，这枚木签我替你送到。"],
      [J, "替我念给她听……就当今年的海祭，没断。"]
    ]);
    F.muqian = true;
    F.heardJiyue = true;
    FADE = { t0: CLK, d: 2.2 };
    try {
      playSnd("sfx_star", 0.6);
    } catch (e) {
    }
    await sleep(2200);
    FADE = null;
    F.carverGone = true;
    await showPanel("获得", ["!海沉木签"]);
  }
  let FADE = null;
  const LOST = "败下阵来……养好伤、备足丹药再来";
  const MIX = { chaluli: ["tw_chaluli", "tw_chaluli"], duanlan: ["tw_duanlan", "tw_shanhuji"], shanhuji: ["tw_shanhuji", "tw_chaluli"], qiaoxie: ["tw_qiaoxie", "tw_duanlan"], lianren: ["tw_lianren", "tw_shuiling"], shengjiao: ["tw_shengjiao", "tw_lianren"], shuiling: ["tw_shuiling", "tw_shengjiao"], beijia: ["tw_beijia", "tw_qiaoxie"], zhaoye: ["tw_zhaoye", "tw_beijia"] };
  const mk = (t) => {
    const u = makeEnemy(MOB_DB[t] ? t : "tw_shuiling", 5);
    u._mk = t;
    if (window.R1803B) R1803B.dress(u, t);
    return u;
  };
  async function fightMob(k, o) {
    stop();
    world.locked = true;
    try {
      playSnd("sfx_claw", 0.6);
    } catch (e) {
    }
    S.flash = 0.4;
    S.flashColor = "#dff6ff";
    const ks = MIX[o.id] || [o.model, o.model];
    try {
      if (window.R1803B) await Promise.race([R1803B.preload(ks), sleep(6e3)]);
    } catch (e) {
    }
    await fadeOut(200);
    const pr = startBattle({ title: "万妖塔 · " + FNAME, bg: "bg_tw3", enemies: ks.map(mk), exp: 120, gold: 120 });
    await fadeIn(200);
    const win = await pr;
    S.scene = drawMap;
    if (win !== false && win !== "flee") FS().mob[o.uid] = 1;
    else if (win === false) {
      partyRevive(0.3);
      const m = M.W[k], s = m.spawn || nav(k).mid(m.start);
      put(s[0], s[1]);
      LOCK = ports(k).find((q) => Math.hypot(s[0] - q.x, s[1] - q.y) < 106) || null;
      toast(LOST, 2600);
    }
    SAFE = CLK + 2.5;
    world.locked = false;
  }
  async function jiao(o) {
    await say("", o.text);
    const c = await choose("缄声井", ["迎战", "再看看"]);
    if (c !== 0) return;
    world.locked = true;
    await fadeOut(200);
    const u = makeEnemy(MOB_DB.tw_jiaowei ? "tw_jiaowei" : "tw_shuiling", 5);
    u.name = "鸣蛟";
    u._mk = "tw_mingjiao";
    u.hp = u.maxhp = u.hp * 2;
    u.h = Math.round(u.h * 1.25);
    const pr = startBattle({ title: "万妖塔 · 缄声井", bg: "bg_tw3", enemies: [u], exp: 120, gold: 120 });
    await fadeIn(200);
    const win = await pr;
    S.scene = drawMap;
    if (win !== false && win !== "flee") {
      FS().flags[o.flag] = true;
      try {
        old3().mingjiaoFreed = true;
      } catch (e) {
      }
      await say("", o.win);
    } else if (win === false) {
      partyRevive(0.3);
      const s = nav("u").mid(M.W.u.start);
      put(s[0], s[1]);
      toast(LOST, 2600);
    }
  }
  const BS = { keep: false, a: 1, x: 1783, y: 895 };
  const PRE = () => [
    ["霁月", "外人止步。谁准你们踏进本宫的城？"],
    ["星旋", "东海龙族的纯血！她把本命龙珠死死镇在城基里，一步都挪不开！"],
    ["叶孤星", "前辈，这城早被收进了万妖塔，城里没有活人了。"],
    ["霁月", "放肆！城里的人都在！只是潮声太吵，他们躲在屋里罢了。"],
    [who("linxue", "林雪", "星旋"), "满城屋门大开，连半点活人气息都没有，大家早就搬走了。"],
    ["霁月", "胡言乱语！本宫违抗族令以龙珠托城，他们怎会一声不吭地走？"],
    ["霁月", "再往前一步，休怪本宫用东海怒潮将你们碾碎！"],
    [partyHas("yunting") ? "云霆" : "", "说不通。"],
    ["叶孤星", "先制住她，别伤着那颗龙珠！"]
  ];
  const POST = () => {
    const q = FS().flags.muqian, L = [["霁月", "哪怕妖力散尽……本宫也不会松手。城塌了，他们住哪儿？"], [who("linxue", "林雪", "星旋"), "龙珠已经裂了，再撑下去，你连真灵都要散了。"]];
    return q ? [L.concat([["叶孤星", "霁月！"]]), [["霁月", "……在。"], ["霁月", "原来……真的只剩最后一枚了。"], ["霁月", "多谢你，替他们喊了最后一声。"]], [["星旋", "违抗族令守一座空城，这东海小公主倒比不少修士讲信义。"]]] : [L.concat([["叶孤星", "前辈，城里真的没人了，松手吧。"], ["霁月", "……我不信。可本宫也真的，托不动了。"]]), [], []];
  };
  const cam = (x, y) => {
    world.camFocus = [x, y];
  };
  async function walkAll() {
    const p = world.player, F0 = world.followers || [];
    const spots = [[1700, 1085], [1590, 1105], [1822, 1110], [1500, 1090]];
    world.scripted = true;
    FOL = FOL || F0;
    world.followers = [];
    try {
      await Promise.race([Promise.all([p, ...F0].slice(0, 4).map((a, i) => {
        const q = snap(nav("c"), ...spots[i]) || spots[i];
        return moveActor(a, q[0], q[1], 260);
      })), sleep(6e3)]);
    } finally {
      world.scripted = false;
    }
    for (const a of [p, ...F0]) {
      a.moving = false;
      a.face = "up";
      a.face8 = "up";
    }
  }
  let busyBoss = false, FOL = null, MEET = false;
  function dissolve(ms) {
    try {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 720;
      c.getContext("2d").drawImage(cv, 0, 0, 1280, 720);
      const t0 = performance.now(), k = () => (performance.now() - t0) / ms;
      const o = { draw() {
        const a = 1 - k();
        if (a <= 0) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = "source-over";
        ctx.drawImage(c, 0, 0, 1280, 720);
        ctx.restore();
      } };
      S.overlay.push(o);
      setTimeout(() => {
        const i = S.overlay.indexOf(o);
        if (i >= 0) S.overlay.splice(i, 1);
        c.width = c.height = 0;
      }, ms + 120);
    } catch (e) {
      console.warn("R1803 dissolve", e);
    }
  }
  startBattle = /* @__PURE__ */ ((o) => function(cfg) {
    const mine = !!(cfg && cfg.tower === 3 && busyBoss && !OFF());
    if (mine) dissolve(360);
    const pr = o.apply(this, arguments);
    if (mine && pr && pr.then) pr.then((win) => {
      dissolve(620);
      S.scene = drawMap;
      if (win === true && MEET) stage();
    });
    return pr;
  })(startBattle);
  const freeFol = () => {
    if (!FOL) return;
    const p = world.player;
    world.followers = FOL;
    FOL = null;
    world.trail = [[p.x, p.y, p.face || "up"]];
    for (const f of world.followers) f.alpha = 1;
  };
  async function rematch() {
    if (busyBoss) return;
    busyBoss = true;
    stop();
    world.locked = true;
    try {
      await R968.ask(3);
    } finally {
      busyBoss = false;
      world.locked = false;
      SAFE = CLK + 2;
    }
  }
  async function bossMeet(tap) {
    if (cleared()) {
      if (again()) await rematch();
      else if (window.R968 && cleared()) toast("霁月 · " + R968.leftText(3), 2200);
      return;
    }
    if (busyBoss) return;
    busyBoss = true;
    stop();
    world.locked = true;
    const F = FS();
    try {
      cam(1740, 960);
      await walkAll();
      cam(1740, 960);
      await sleep(350);
      if (!F.met) {
        await talk(PRE());
        F.met = 1;
      } else await say("霁月", "再往前一步，休怪本宫用东海怒潮将你们碾碎！");
      world.locked = true;
      MEET = true;
      let win;
      try {
        win = await bossFight();
      } finally {
        MEET = false;
      }
      world.locked = true;
      S.scene = drawMap;
      if (win) {
        F.boss = 1;
        const o3 = old3();
        try {
          Object.assign(o3, { bossWon: true, floor3Clear: true, done_s5_longnv_0: true });
        } catch (e) {
        }
        await bossAfter();
      } else {
        partyRevive(0.3);
        freeFol();
        put(1728, 1420);
        world.camFocus = null;
        toast(LOST, 3e3);
      }
    } catch (e) {
      console.warn("R1803 boss", e);
    } finally {
      busyBoss = false;
      BS.keep = false;
      world.camFocus = null;
      freeFol();
      world.locked = false;
      SAFE = CLK + 2.5;
    }
  }
  async function bossFight() {
    NOSTORY = true;
    try {
      if (window.R1436 && R1436.real) return await R1436.real();
      await fadeOut(240);
      const pr = TOWER.fightBoss(3);
      await fadeIn(240);
      return await pr;
    } finally {
      NOSTORY = false;
    }
  }
  if (window.TOWER && TOWER.fightBoss) TOWER.fightBoss = /* @__PURE__ */ ((o) => async function(n) {
    if (n === 3 && !OFF() && window.R1436 && R1436.real && !R1436.busy()) return R1436.real();
    return o.apply(this, arguments);
  })(TOWER.fightBoss);
  let NOSTORY = false;
  if (window.TOWER_STORY && TOWER_STORY.play) TOWER_STORY.play = /* @__PURE__ */ ((o) => function(n) {
    if (NOSTORY && n === 3) return Promise.resolve();
    return o.apply(this, arguments);
  })(TOWER_STORY.play);
  function stage() {
    if (BS.keep) return;
    BS.keep = true;
    BS.a = 1;
    const p = world.player;
    const sp = [[1700, 1085], [1590, 1105], [1822, 1110], [1500, 1090]];
    [p, ...FOL || world.followers || []].slice(0, 4).forEach((a, i) => {
      a.x = sp[i][0];
      a.y = sp[i][1];
      a.face = "up";
      a.moving = false;
    });
    world.trail = (world.trail || []).map(() => [p.x, p.y, "up"]);
    world.cam = null;
    cam(1740, 960);
  }
  async function bossAfter() {
    stage();
    if (S.fade > 0.05) await fadeIn(260);
    await sleep(500);
    const [A, B, C] = POST();
    await talk(A);
    if (B.length) {
      await sleep(900);
      await talk(B);
    }
    BS.t0 = CLK;
    try {
      playSnd("sfx_star", 0.8);
    } catch (e) {
    }
    await sleep(2600);
    BS.keep = false;
    await talk(C);
    await prize();
  }
  async function prize() {
    const f = S.flags;
    if (f.tw_prize_3) return;
    let L = null;
    try {
      L = R469.CFG[3].prize;
    } catch (e) {
    }
    if (!L) return;
    f.tw_prize_3 = 1;
    const got = [];
    for (const [id, c] of L) if (ITEM_DB[id]) {
      addItem(id, c);
      got.push(ITEM_DB[id].name + (c > 1 ? " ×" + c : ""));
    }
    if (got.length) await showPanel("万妖塔 · 第三层", ["镇妖图卷又展开了一幅。", "!获得：" + got.join("、")]);
  }
  const label = (t, x, y, c = "#fff4d8", s = 24) => {
    ctx.font = "600 " + s + "px " + FONT;
    ctx.textAlign = "center";
    textOutline(t, x, y, c, "#04182a", 5);
  };
  tileDraw = /* @__PURE__ */ ((o) => function() {
    const k = cur();
    if (!k) return o.apply(this, arguments);
    return draw3(k);
  })(tileDraw);
  function draw3(k) {
    const z = VZ(), c = world.cam || { x: 0, y: 0 }, m = view(k), p = world.player, now = nowS();
    if (BOUND !== k + tileV) bindT(k);
    ctx.fillStyle = "#05060a";
    ctx.fillRect(0, 0, W, H);
    if (!allIn(k)) return;
    ctx.save();
    ctx.scale(z, z);
    const cm = { x: Math.round(c.x), y: Math.round(c.y), w: W / z + 1, h: H / z + 1 }, F = FS(), fl = new Proxy(F.flags, { get: (t, q) => t[q] || (typeof q === "string" && /^done_/.test(q) ? has3(q) : void 0) });
    const L = live.layer(m, CLK, { broken: F.broken, flags: fl, warp: ST.warp, gear: GEAR });
    const near1 = [];
    let lamp = null;
    const st = Object.assign({}, L, { add(g) {
      L.add(g);
      const { q, draw, shadow, on, fr } = g;
      const s = AZ();
      for (const a of world.actors) if (!a.hidden) q.push([a.y, () => {
        ctx.save();
        if (a.alpha != null && a.alpha < 1) ctx.globalAlpha *= Math.max(0, a.alpha);
        ctx.translate(a.x, a.y);
        ctx.scale(s, s);
        ctx.translate(-a.x, -a.y);
        drawActorT(a, now);
        ctx.restore();
      }]);
      if (k === "c" && (!cleared() || BS.keep || again())) {
        const u = BS.t0 && BS.keep ? Math.max(0, 1 - (CLK - BS.t0) / 2.2) : 1;
        if (u > 0) {
          shadow(BS.x, BS.y, 221, 115, 0.85 * u);
          q.push([BS.y, () => draw("霁月", BS.x, BS.y + 20 - (1 - u) * 60, 223.5, 298, u, false, fr % 72)]);
          if (u < 1) q.push([BS.y + 1, () => {
            draw("pearls", BS.x, BS.y + 30, 420, 420, Math.sin(Math.min(1, (1 - u) * 1.4) * Math.PI), false, fr);
          }]);
        }
      }
      if (k === "c" && cleared() && !BS.keep) q.push([5, () => g.seal(3, up.x, up.y, 226, 164)]);
      if (FADE && k === "v") {
        const o = M.W.v.events.find(LU), u = Math.max(0, 1 - (CLK - FADE.t0) / FADE.d), r = 168 / 110;
        q.push([o.y, () => {
          ctx.save();
          ctx.globalAlpha *= u;
          ctx.drawImage(T.lu, 0, 0, 192, 192, o.x - 96 * r, o.y - 162 * r - (1 - u) * 30, 192 * r, 192 * r);
          ctx.restore();
          draw("pearls", o.x, o.y + 30, 300, 340, Math.sin(Math.min(1, (1 - u) * 1.3) * Math.PI), false, fr);
        }]);
      }
    } });
    ctx.imageSmoothingQuality = "medium";
    (tileV === 2 ? paint2 : paint1)(ctx, m, cm, CLK, p ? { x: p.x, y: p.y, alpha: 0 } : null, st);
    ctx.translate(-cm.x, -cm.y);
    if (world.walkTarget) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,240,180,.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(world.walkTarget.x, world.walkTarget.y, 24, 10, 0, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    if (p) for (const o of m.events) {
      const q = live.pos(o, CLK);
      if (q.x < cm.x - 100 || q.x > cm.x + cm.w + 100 || q.y < cm.y - 60 || q.y > cm.y + cm.h + 260) continue;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (o.kind === "mob") label(o.name, q.x, q.y - o.h - (o.elite ? 40 : 14), o.elite ? "#ffc58a" : "#ff9a8a", 22);
      else if (o.kind === "talk") label(k === "v" ? "老刻字匠" : o.name, q.x, q.y - 196);
      else if (o.kind === "fight") label(o.name, q.x, q.y - 316, "#ff9a8a", 24);
      else if (d < 190) label(o.kind === "back" ? NM[o.to] : o.name, q.x, q.y - (o.kind === "box" ? 76 : o.kind === "gear" ? 150 : o.kind === "room" ? 118 : o.kind === "back" ? 60 : 66), "#ffe9b0", 22);
    }
    for (const q of ports(k)) if (p && Math.hypot(p.x - q.x, p.y - q.y) > 60 && Math.hypot(p.x - q.x, p.y - q.y) < 330 && !F.broken[k + q.n]) label(q.type === "gate" ? NM[k === "a" ? "b" : "c"] : q.type === "home" ? "塔下" : q.type === "up" ? "第四层" : PN[q.id], q.x, q.y - 92, "#bfefff", 22);
    if (k === "c" && (!cleared() || again())) label("霁月", BS.x, BS.y - 296, "#ff9a8a", 24);
    ctx.restore();
    ctx.imageSmoothingQuality = "high";
    if (tileV === 2 && T["压边"]) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(T["压边"], 0, 0, W, H);
      ctx.restore();
    } else {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, H * 1.05);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,8,.42)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    const bn = world.banner;
    if (bn && bn.t < 2.6) {
      const a = Math.min(1, bn.t / 0.3) * Math.min(1, (2.6 - bn.t) / 0.5), QR = window.QUEST_RECT, by = QR && QR.y > 50 && S.hud !== false ? QR.y + QR.h + 14 : 92;
      window.BANNER_Y = by;
      if (!(window.R169_DRAWBANNER && R169_DRAWBANNER(bn, a, by))) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = `46px ${BRUSH}`;
        ctx.textAlign = "center";
        const w = ctx.measureText(bn.text).width + 120;
        panel(W / 2 - w / 2, by, w, 74);
        textOutline(bn.text, W / 2, by + 52, "#ffe08a", "#2a1000", 5);
        ctx.restore();
      }
    }
  }
  const S0 = (k) => {
    const m = M.W[k], s = m.spawn || nav(k).mid(m.start);
    return P(s[0], s[1]);
  };
  goMap = ((o) => {
    const f = async function(name, c, r, face) {
      if (!OFF()) {
        if (/^wyt_f3a?$/.test(name || "") || name === "wyt3_1") return o.call(this, ID("a"), ...P(2760, 3700), "up");
        if (name === "wyt3_5") return o.call(this, ID("c"), ...cleared() && c != null ? P(1728, 1180) : S0("c"), "up");
        const q = { wyt3_2: "a", wyt3_3: "b", wyt3_4: "b", wyt3_A: "u", wyt3_B: "v" }[name];
        if (q) return o.call(this, ID(q), ...S0(q), "up");
        if (c == null && kOf(name)) return o.call(this, name, ...S0(kOf(name)), face || "up");
      }
      return o.apply(this, arguments);
    };
    for (const k of Object.keys(o)) {
      try {
        f[k] = o[k];
      } catch (e) {
      }
    }
    return f;
  })(goMap);
  const ART = {}, artOf = (to) => {
    const k = kOf(to);
    if (!k) return null;
    const f = { a: "load1", u: "load1", b: "load2", v: "load3", c: "load3" }[k];
    let a = ART[f];
    if (!a) {
      a = ART[f] = { im: new Image(), ok: false, swap: 1, need: 1, min: 0, key: "r1803_" + f, col: "#FFF2D5", use() {
      } };
      a.im.onload = () => {
        a.ok = true;
      };
      a.im.onerror = () => {
        a.bad = true;
      };
      a.im.src = "r1803/" + f + ".webp" + V;
    }
    return a.bad ? null : a;
  };
  const wrapArt = () => {
    const A = window.LOADING_MAP_ART;
    if (typeof A !== "function" || !A.__r727 || A.__r1803) return !!(A && A.__r1803);
    let last = null;
    const f = function(to) {
      if (arguments.length < 2 && last && last[0] === to) return last[1];
      const a = artOf(to);
      if (a) {
        last = [to, a];
        return a;
      }
      last = null;
      return A.apply(this, arguments);
    };
    Object.assign(f, A);
    f.__r1803 = 1;
    window.LOADING_MAP_ART = f;
    return true;
  };
  if (!wrapArt()) {
    let n = 0;
    const iv = setInterval(() => {
      if (wrapArt() || ++n > 200) clearInterval(iv);
    }, 200);
  }
  const setTile = (v) => {
    SET("gx_r1803_tile", v);
    tileV = +v;
    DONE = "";
    const k = cur();
    if (k) {
      bindT(k);
      try {
        LOADING_KICK();
      } catch (e) {
      }
    }
  };
  try {
    const add = () => {
      const pn = document.getElementById("dbgPanel");
      if (!pn || pn.querySelector("[data-r1803]")) return;
      const h = document.createElement("h4");
      h.textContent = "12-29 新加 · 第三层沉渊龙宫（新图）";
      h.setAttribute("data-r1803", "1");
      const row = document.createElement("div");
      row.className = "row";
      const b = (t, f) => {
        const x = document.createElement("button");
        x.textContent = t;
        x.onclick = () => {
          try {
            pn.hidden = true;
          } catch (e) {
          }
          f(x);
        };
        row.appendChild(x);
        return x;
      };
      for (const k of KEYS) b("去" + NM[k], () => goMap(ID(k), ...S0(k), "up"));
      b("地面：旧的亮青", () => setTile("1"));
      b("地面：新的水痕", () => setTile("2"));
      b("清掉第三层进度（重打）", () => {
        S.flags.r1803 = { flags: {}, broken: {}, mob: {} };
        const o = old3();
        for (const q of Object.keys(o)) delete o[q];
        toast("第三层的怪、宝箱、首领都重置了", 2e3);
      });
      b(OFF() ? "第三层：现在走旧图（点一下换新）" : "第三层：现在走新图（点一下换旧）", (x) => {
        SET("gx_r1803_off", OFF() ? "0" : "1");
        toast(OFF() ? "已换回旧三层，重新进塔生效" : "已换成新三层，重新进塔生效", 2200);
        x.textContent = OFF() ? "第三层：现在走旧图（点一下换新）" : "第三层：现在走新图（点一下换旧）";
      });
      pn.appendChild(h);
      pn.appendChild(row);
    };
    const watch = (p) => {
      add();
      new MutationObserver(() => {
        if (!p.querySelector("[data-r1803]")) add();
      }).observe(p, { childList: true });
    };
    if (document.getElementById("dbgPanel")) watch(document.getElementById("dbgPanel"));
    else {
      const mo = new MutationObserver(() => {
        const p = document.getElementById("dbgPanel");
        if (p) {
          mo.disconnect();
          watch(p);
        }
      });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
  } catch (e) {
  }
  window.R1803 = { M, nav, live, FS, act, pad, fightMob, bossMeet, bossAfter, cleared, route, snap, put, setTile, ID, S0, BS, clk: () => CLK, state: () => ({ LOCK, WARP, GEAR, REST, SAFE, busyBoss }) };
})();
