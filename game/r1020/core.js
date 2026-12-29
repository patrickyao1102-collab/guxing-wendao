(function() {
  "use strict";
  if (typeof TMAPS === "undefined" || typeof say !== "function" || !window.R627 || !window.R1020_L || !window.R1020_ART || window.R1020) return;
  const DIR = "r1020/", V = "?v=1", ART = window.R1020_ART, L = window.R1020_L;
  const now = () => performance.now() / 1e3, wait = (ms) => new Promise((r) => setTimeout(r, ms)), sm = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  const F = () => S.flags = S.flags || {};
  const ST = () => {
    const f = F();
    return f.r1020 || (f.r1020 = {});
  };
  const snd = (n, v) => {
    try {
      playSnd(n, v);
    } catch (e) {
    }
  };
  const partyHas = (k) => (S.party || []).includes(k);
  const xfWon = () => {
    try {
      return !!R627.FS("f2x").bossWon;
    } catch (e) {
      return false;
    }
  };
  for (const d in L) for (const s of L[d]) for (const b of s.b) b[1] = b[1].filter((x) => x[0] !== "任务栏");
  try {
    for (const g of window.R622_F2J.segs) for (const e of g.ev) if (e.k === "boss") {
      const w = e.when;
      Object.defineProperty(e, "when", { configurable: true, enumerable: true, get: () => xfWon() ? w : "r1020_xfFirst" });
    }
  } catch (e) {
  }
  const noOldBoss = () => {
    try {
      const B = R469.M(2, "c").B;
      if (B) B.length = 0;
      const D = TMAPS.wyt_f2c;
      if (!D) return;
      D.npcs = D.npcs.filter((n) => n.name !== "玄锋");
      D.baked.objs = D.baked.objs.filter((o) => !(o.r469 && o.r469.o && o.r469.o.id === "boss_pic"));
    } catch (e) {
    }
  };
  noOldBoss();
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (m === "wyt_f2c") noOldBoss();
    return orig.apply(this, arguments);
  })(tileSetMap);
  const sec = (d, i, name = "") => {
    const b = L[d][i].b.find((x) => x[0].replace(/[：:]$/, "") === name);
    if (!b) throw new Error("R1020 找不到台词 " + d + i + name);
    return b[1];
  };
  let QN = 0, Q0, DF = false, TURN = null;
  const hushIn = (on) => {
    if (on) {
      if (!QN++) {
        Q0 = window.R328_OFF;
        window.R328_OFF = true;
        TURN = null;
        try {
          DF = DLG_FACE.on;
          DLG_FACE.set(false);
        } catch (e) {
        }
      }
    } else if (QN && !--QN) {
      window.R328_OFF = Q0;
      try {
        if (DF) DLG_FACE.set(true);
      } catch (e) {
      }
    }
  };
  const play = async (list) => {
    hushIn(1);
    try {
      for (const x of list) await say(x[0], x[1]);
    } finally {
      hushIn(0);
    }
  };
  const NB = { "雪地里半埋着一块残碑": { panel: ["残碑", ["五行相克，顺克则开"]] } };
  const ASIDE = /* @__PURE__ */ new Map();
  for (const d in L) for (const s of L[d]) for (const b of s.b) for (const x of b[1]) if (!x[0]) {
    const k = Object.keys(NB).find((q) => x[1].startsWith(q));
    ASIDE.set(x[1], k ? NB[k] : {});
  }
  let TAP = 0;
  for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => {
    TAP = performance.now();
  }, true);
  const hold = async (ms) => {
    const t = performance.now();
    while (performance.now() - t < ms) {
      if (TAP > t && performance.now() - t > 350) {
        try {
          input.tapped = null;
        } catch (e) {
        }
        break;
      }
      await wait(40);
    }
  };
  const say0 = say;
  async function paper(t, z) {
    z = [].concat(z);
    if (!window.R1326 || !R1326.on) return showPanel(t, z);
    while (typeof dialog !== "undefined" && dialog) await wait(30);
    const p = say0("", z.join("\n")), d = dialog;
    if (d) Object.assign(d, { _pbz: { z, t, img: "", t0: performance.now() }, shown: 1e4 });
    return p;
  }
  const isAside = (who, text) => !who && ASIDE.has(text);
  const aside = async (text) => {
    const o = ASIDE.get(text) || {};
    if (o.act) return o.act(text);
    if (o.panel) return paper(o.panel[0], o.panel[1].slice());
    if (o.card) return bigTitle(o.card, "", o.ms || 1900);
    return o.look ? hold(o.look) : wait(o.ms || 320);
  };
  say = /* @__PURE__ */ ((orig) => function(who, text) {
    return isAside(who, text) ? aside(text) : orig.apply(this, arguments);
  })(say);
  const IM = {};
  function im(k, dir = "a/") {
    const id = dir + k;
    let o = IM[id];
    if (o && o.complete && !o.naturalWidth && performance.now() - o._t > 2500 && o._n < 4) {
      const n = o._n + 1;
      o = null;
      IM[id] = null;
      o = mk(id, n);
    }
    if (!o) o = mk(id, 0);
    return o.complete && o.naturalWidth ? o : null;
  }
  function mk(id, n) {
    const o = IM[id] = new Image();
    o._t = performance.now();
    o._n = n;
    o.decoding = "async";
    o.src = DIR + id + ".webp" + V + (n ? "&r=" + n : "");
    return o;
  }
  const need = async (ks, ms = 8e3) => {
    const t = performance.now();
    for (; ; ) {
      let ok = true;
      for (const k of ks) if (!im(k)) ok = false;
      if (ok) return true;
      if (performance.now() - t > ms) return false;
      await wait(60);
    }
  };
  const drop = (ks, dir = "a/") => {
    for (const k of ks) {
      const o = IM[dir + k];
      if (o) {
        try {
          o.src = "";
        } catch (e) {
        }
        delete IM[dir + k];
      }
    }
  };
  const MAN = () => {
    let p = 0;
    try {
      p = window.HGT && HGT.sc ? HGT.sc(1) : 0;
    } catch (e) {
    }
    return p > 60 && p < 400 ? p : 175;
  };
  function spr(k, f, x, y, o = {}) {
    const a = ART[k], i = im(k);
    if (!a || !i) return false;
    const s = MAN() / a.H * (o.k || 1);
    f = Math.max(0, Math.min(a.n - 1, f | 0));
    ctx.save();
    if (o.a != null) ctx.globalAlpha *= Math.max(0, Math.min(1, o.a));
    if (o.add) ctx.globalCompositeOperation = "lighter";
    ctx.translate(x, y);
    if (o.flip) ctx.scale(-1, 1);
    ctx.drawImage(i, f % a.c * a.w, Math.floor(f / a.c) * a.h, a.w, a.h, -a.ax * s, -a.ay * s, a.w * s, a.h * s);
    ctx.restore();
    return true;
  }
  const lenOf = (k) => {
    const a = ART[k];
    return a.d ? a.d.reduce((s, x) => s + x, 0) / 1e3 : a.n / a.f;
  };
  function frameAt(k, t, loop) {
    const a = ART[k], T = lenOf(k);
    if (loop) t = (t % T + T) % T;
    else if (t >= T) return a.n - 1;
    if (!a.d) return Math.min(a.n - 1, Math.floor(t * a.f));
    let u = t * 1e3;
    for (let i = 0; i < a.n; i++) {
      u -= a.d[i];
      if (u < 0) return i;
    }
    return a.n - 1;
  }
  if (typeof tileSetMap === "function") tileSetMap = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    drop(Object.keys(IM).filter((k) => k.startsWith("a/")).map((k) => k.slice(2)));
    if (!/^wyt/.test(arguments[0] || "")) drop(Object.keys(IM).filter((k) => k.startsWith("p/")).map((k) => k.slice(2)), "p/");
    return r;
  })(tileSetMap);
  function block(m, x, y, w, h) {
    try {
      const B = TMAPS[m] && TMAPS[m].baked;
      if (!B || !B.blocked) return;
      const cs = B.cs || 40, b = B.blocked.split("");
      for (let r = Math.floor(y / cs); r * cs < y + h; r++) for (let c = Math.floor(x / cs); c * cs < x + w; c++) if (c >= 0 && r >= 0 && c < B.cols && r < B.rows) b[r * B.cols + c] = "1";
      B.blocked = b.join("");
    } catch (e) {
    }
  }
  const segLen = (k, q) => {
    const a = ART[k];
    let s = 0;
    for (let i = q[0]; i <= q[1]; i++) s += a.d ? a.d[i] / 1e3 : 1 / a.f;
    return s;
  };
  function segAt(k, t, q, loop) {
    const T = segLen(k, q), a = ART[k];
    if (loop) t %= T;
    for (let i = q[0]; i <= q[1]; i++) {
      t -= a.d ? a.d[i] / 1e3 : 1 / a.f;
      if (t < 0) return i;
    }
    return q[1];
  }
  const state = (clip, o) => Object.assign({ clip, t0: now(), loop: ART[clip] ? !!ART[clip].l : true, next: null, flip: false, a: 1, k: 1, shadow: true }, o || {});
  const own = (a) => {
    a.j2 = { kind: "r1020" };
    a._r167k = 1;
    a._r550f = 1;
  };
  function actor(clip, x, y, o = {}) {
    const a = addActor("r1020", x, y, "", "#c9a86a");
    a.r1020 = state(clip, o);
    a.h = MAN();
    a.r1020tmp = 1;
    own(a);
    return a;
  }
  function anim(a, clip, o = {}) {
    const s = a.r1020 || {};
    a.r1020 = Object.assign({}, s, { clip, t0: now(), loop: ART[clip] ? !!ART[clip].l : true, next: null }, o);
    return a.r1020;
  }
  async function once(a, clip, next, o = {}) {
    await need([clip].concat(next ? [next] : []));
    anim(a, clip, Object.assign({ loop: false, next, seg: null, hold: null }, o));
    await wait((o.seg ? segLen(clip, o.seg) : lenOf(clip)) * 1e3);
  }
  const leave = (...as) => {
    world.actors = (world.actors || []).filter((a) => !as.includes(a));
  };
  const fade = (a, to, d) => new Promise((res) => {
    const t0 = now(), a0 = a.r1020.a;
    const k = () => {
      const u = Math.min(1, (now() - t0) / d);
      if (a.r1020) a.r1020.a = a0 + (to - a0) * u;
      if (u < 1) setTimeout(k, 16);
      else res();
    };
    k();
  });
  const mate = (k) => (world.followers || []).find((f) => !f.hidden && typeof PARTY_DB !== "undefined" && PARTY_DB[k] && f.key === PARTY_DB[k].walk) || null;
  const trio = () => [world.player, ...(world.followers || []).filter((f) => !f.hidden)];
  const faceTo = (a, f) => {
    if (!a) return;
    a.moving = false;
    a.face = f;
    a.face8 = f;
    if (a._c8) a._c8.dir = f;
    if (f === "left") a.dir = -1;
    if (f === "right") a.dir = 1;
  };
  const tick = (d, f) => new Promise((res) => {
    const t0 = now(), k = () => {
      const u = Math.min(1, (now() - t0) / d);
      f(u);
      if (u < 1) setTimeout(k, 16);
      else res();
    };
    k();
  });
  const nudge = async (a, dx, dy, d = 0.3) => {
    if (!a) return;
    const x0 = a.x, y0 = a.y;
    a.moving = false;
    await tick(d, (u) => {
      const e = 1 - (1 - u) * (1 - u);
      a.x = x0 + dx * e;
      a.y = y0 + dy * e;
    });
  };
  const walk = async (a, x, y, f, spd = 230) => {
    if (!a) return;
    await moveActor(a, x, y, spd);
    faceTo(a, f);
  };
  const tremble = async (a, d = 0.8, px = 2) => {
    await tick(d, (u) => {
      if (a && a.r1020) a.r1020.dx = u < 1 ? Math.sin(u * d * 71) * px * (1 - u * 0.5) : 0;
    });
  };
  const hopUp = async (a, n = 2, h = 16) => {
    for (let i = 0; i < n; i++) await tick(0.27, (u) => {
      if (a && a.r1020) a.r1020.dy = -h * Math.sin(Math.PI * u);
    });
  };
  const flicker = async (a) => {
    for (const [v, d] of [[0.32, 0.3], [0.95, 0.28], [0.42, 0.25], [1, 0.35]]) await fade(a, v, d);
  };
  const pan = (x, y, d = 1.2) => Promise.race([cam(x, y, d), wait(d * 1e3 + 900)]);
  function held(k, a, dx, dy, o = {}) {
    const h = { a, dx, dy, on: true }, m = {}, at = () => [h.a.x + h.dx, h.a.y + h.dy];
    fx((t) => {
      if (!h.on) return false;
      let [x, y] = at();
      if (m.d) {
        const u = sm((now() - m.t) / m.d);
        x = m.x + (m.b.x + m.dx - m.x) * u;
        y = m.y + (m.b.y + m.dy - m.y) * u - 26 * Math.sin(Math.PI * u);
      }
      spr(k, 0, x, y, { a: Math.min(1, t * 5), k: o.k || 1 });
    });
    h.to = async (b, bx, by, d = 0.55) => {
      const [x, y] = at();
      Object.assign(m, { x, y, b, dx: bx, dy: by, t: now(), d });
      await wait(d * 1e3);
      m.d = 0;
      h.a = b;
      h.dx = bx;
      h.dy = by;
    };
    h.off = () => {
      h.on = false;
    };
    return h;
  }
  const AZ = () => {
    try {
      const k = VZ() / CZ();
      return k > 0.2 && k < 3 ? k : 1;
    } catch (e) {
      return 1;
    }
  };
  function drawMan(a) {
    const s = a.r1020;
    if (!s || s.a <= 4e-3) return;
    let t = now() - s.t0;
    if (!s.loop && s.next && t >= (s.seg ? segLen(s.clip, s.seg) : lenOf(s.clip))) {
      anim(a, s.next, { seg: null, hold: null });
      return drawMan(a);
    }
    const f = s.hold != null ? s.hold : s.seg ? segAt(s.clip, t, s.seg, s.loop) : frameAt(s.clip, t, s.loop), x = a.x + (s.dx || 0), y = a.y + (s.dy || 0);
    const sh = s.shadow ? s.a * (/vanish|_ash/.test(s.clip) ? Math.max(0, 1 - t / (lenOf(s.clip) * 0.8)) : 1) : 0;
    if (sh > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(0,0,0,${0.3 * sh})`;
      ctx.beginPath();
      ctx.ellipse(a.x, a.y, 38, 11, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    if (s.under) s.under(a, s);
    spr(s.clip, f, x, y, { flip: s.flip, a: s.a, k: s.k }) || s.last && spr(s.last[0], s.last[1], x, y, { flip: s.flip, a: s.a, k: s.k });
    if (im(s.clip)) s.last = [s.clip, f];
    if (s.over) s.over(a, s);
  }
  const POSES = { yegx_atk: ["b_yegx_atk", 500, 322, 496, 0.88], yegx_cast: ["b_yegx_cast", 500, 334, 496, 1], yunting_atk: ["b_yunting_atk", 500, 308, 496, 0.9], yunting_cast: ["b_yunting_cast", 500, 216, 496, 1.02], linxue_atk: ["b_linxue_atk", 720, 482, 712, 0.95], linxue_cast: ["b_linxue_cast", 720, 543, 712, 0.95] };
  const whoOf = (a) => a === world.player ? "yegx" : ["yunting", "linxue"].find((k) => typeof PARTY_DB !== "undefined" && PARTY_DB[k] && a.key === PARTY_DB[k].walk);
  function drawPose(a) {
    const q = a._pose, P2 = POSES[q.k], i = P2 && IMG[P2[0]], w = i && (i.naturalWidth || i.width), h = i && (i.naturalHeight || i.height);
    if (!w) return false;
    const s = MAN() / P2[1] * P2[4], r = P2[1] / h, k = AZ();
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(k, k);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 52, 12, 0, 0, 7);
    ctx.fill();
    if (q.flip) ctx.scale(-1, 1);
    ctx.drawImage(i, -P2[2] * s, -P2[3] * s, w * r * s, h * r * s);
    ctx.restore();
    return true;
  }
  const rest = (a) => {
    if (a) a._pose = null;
  };
  async function strike(a, k, dir, d) {
    const w = a && whoOf(a);
    if (!w) return;
    faceTo(a, dir);
    a._pose = { k: w + "_" + k, flip: dir === "right" };
    if (d == null) return;
    await wait(d * 1e3);
    rest(a);
  }
  if (typeof drawActorT === "function") drawActorT = /* @__PURE__ */ ((orig) => function(a) {
    if (a && a._pose) {
      try {
        if (drawPose(a)) return;
      } catch (e) {
      }
    }
    if (a && a.key === "r1020") {
      if (!a.j2) own(a);
      if (a.hidden) return;
      try {
        if (a.npc && a.npc.r1020 && !(a.r1020 && a.r1020.lock)) {
          const q = a.npc.r1020();
          if (!a.r1020 || a.r1020.src !== q.clip) {
            a.r1020 = state(q.clip, q);
            a.r1020.src = q.clip;
          }
        }
        a.h = MAN() * AZ() * (a.npc && a.npc.hk || 1);
        ctx.save();
        try {
          const k = AZ();
          ctx.translate(a.x, a.y);
          ctx.scale(k, k);
          ctx.translate(-a.x, -a.y);
          drawMan(a);
        } finally {
          ctx.restore();
        }
      } catch (e) {
      }
      return;
    }
    return orig.apply(this, arguments);
  })(drawActorT);
  const P = (x, y) => [x / 64 - 0.5, (y + 20) / 64 - 0.8];
  function spot(m, name, x, y, talk, o = {}) {
    if (!TMAPS[m]) return null;
    const [c, r] = P(x, y - (o.clip ? 20 : 0));
    const n = { key: o.clip ? "r1020" : "none", c, r, name, hidden: !o.clip, h: o.h || 110, wander: false, r469: 1, r1020s: 1, noLabel: !!o.noLabel, r1020go: o.go, talk, cond: o.cond || (() => true), r1020: o.clip, mark: o.mark, hk: o.hk };
    TMAPS[m].npcs.push(n);
    return n;
  }
  function sync() {
    try {
      const def = world && TMAPS[world.mapName];
      if (!def || !world.actors) return;
      for (const n of def.npcs || []) {
        if (!n.r1020s) continue;
        const want = !!n.cond(), i = world.actors.findIndex((a) => a.npc === n);
        if (i >= 0 && n.r1020 && !world.actors[i].j2) own(world.actors[i]);
        if (want && i < 0) {
          const a = addActor(n.key, (n.c + 0.5) * 64, (n.r + 0.8) * 64, n.name, "#c9a86a");
          a.npc = n;
          a.h = n.h;
          a.dir = 1;
          if (n.hidden) a.hidden = true;
          if (n.r1020) own(a);
        } else if (!want && i >= 0 && !world.actors[i].talking) world.actors.splice(i, 1);
      }
    } catch (e) {
    }
  }
  const busy = () => world.locked || typeof battle !== "undefined" && battle || typeof dialog !== "undefined" && dialog || typeof choice !== "undefined" && choice || typeof sysPanel !== "undefined" && sysPanel || typeof MAP_LOADING === "function" && MAP_LOADING() || !!(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE());
  setInterval(() => {
    try {
      if (S.started !== false && world.map && !busy()) sync();
    } catch (e) {
    }
  }, 400);
  tileSetMap = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    setTimeout(sync, 0);
    return r;
  })(tileSetMap);
  const actorOf = (name) => (world.actors || []).find((a) => a.npc && a.npc.r1020s && a.npc.name === name);
  const near = (x, y, r) => {
    const p = world.player;
    return p && Math.hypot(p.x - x, p.y - y) < r;
  };
  const lockAll = () => {
    const p = world.player;
    world.locked = true;
    world.path = null;
    world.walkTarget = null;
    if (p) p.moving = false;
  };
  const R3 = () => window.R473;
  const cam = (x, y, d = 1.2) => {
    const R = R3();
    if (!R) return Promise.resolve();
    if (!R.CAM.on) R.camStart();
    return R.camTo(x, y, 1, d);
  };
  const camJump = (x, y) => {
    const R = R3();
    if (!R) return;
    if (!R.CAM.on) R.camStart();
    R.CAM.mv = null;
    R.CAM.fx = x;
    R.CAM.fy = y;
    R.CAM.z = 1;
  };
  const camOff = async (d = 0.7) => {
    const R = R3();
    if (!R || !R.CAM.on) return;
    if (d) {
      const p = world.player;
      await R.camTo(p.x, p.y, 1, d);
    }
    R.CAM.sp = 1;
    R.camStop();
  };
  let DEEP = 0, BACK = 0;
  let UM = 0, LT = 0, OVER = 0;
  const over = (v) => {
    OVER = v;
  };
  const place = (C) => {
    const T = world.map.T, vw = W / VZ(), vh = H / VZ();
    world.cam.x = Math.max(T.x0 || 0, Math.min(T.mw - vw, C.fx - vw / 2));
    world.cam.y = Math.max(0, Math.min(T.mh + OVER - vh, C.fy - vh * 0.55));
  };
  if (typeof updateMap === "function") updateMap = /* @__PURE__ */ ((orig) => function() {
    UM = performance.now();
    const r = orig.apply(this, arguments);
    try {
      const C = OVER && DEEP && R3().CAM;
      if (C && C.on && world.cam && world.map.T) place(C);
    } catch (e) {
    }
    return r;
  })(updateMap);
  const cl = (v) => Math.max(0, Math.min(1, v)), io3 = (v) => {
    v = cl(v);
    return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  };
  (function step() {
    requestAnimationFrame(step);
    const t = performance.now(), dt = Math.min(0.05, (t - LT) / 1e3);
    LT = t;
    if (DEEP && world.banner) world.banner = null;
    try {
      const R = R3(), C = R && R.CAM;
      if (!DEEP || !C || !C.on || t - UM < 60 || typeof battle !== "undefined" && battle || !world.cam || !world.map || !world.map.T) return;
      const m = C.mv, mix = (a, b, k) => a + (b - a) * k;
      if (m) {
        m.t += dt;
        const u = m.t / m.dur, k = io3(u);
        C.fx = mix(m.x0, m.x, k);
        C.fy = mix(m.y0, m.y, k);
        C.z = mix(m.z0, m.z, k);
        if (u >= 1) {
          C.mv = null;
          m.res();
        }
      }
      place(C);
    } catch (e) {
    }
  })();
  let FREE = null;
  const holdTeam = () => {
    if (FREE) return;
    const Fl = (world.followers || []).filter((f) => !f.hidden), sv = Fl.map((f) => f.follower);
    Fl.forEach((f) => {
      f.follower = null;
      f._lc = 1;
    });
    FREE = () => {
      const p = world.player;
      Fl.forEach((f, i) => {
        f.follower = sv[i];
      });
      const tr = [[p.x, p.y, p.face]];
      let q = [p.x, p.y];
      Fl.forEach((f) => {
        for (let k = 1; k <= 11; k++) tr.push([q[0] + (f.x - q[0]) * k / 11, q[1] + (f.y - q[1]) * k / 11, f.face]);
        q = [f.x, f.y];
      });
      world.trail = tr;
      FREE = null;
    };
  };
  function nearIn(a, s) {
    const c = world.cam, T = world.map && world.map.T;
    if (!c || !T) return;
    const vw = W / VZ(), vh = H / VZ(), x0 = c.x - 90, x1 = c.x + vw + 90, y0 = c.y - 16, y1 = c.y + vh + MAN() + 16, out = (x, y) => x < x0 || x > x1 || y < y0 || y > y1;
    if (!out(a.x, a.y) || out(s[0], s[1])) return;
    const dx = a.x - s[0], dy = a.y - s[1], lim = (v, m) => Math.max(-m, Math.min(m, v)), C = [];
    if (dy) C.push([s[0] + lim(dx, 150), dy > 0 ? y1 : y0]);
    if (dx) C.push([dx > 0 ? x1 : x0, s[1] + lim(dy, 110)]);
    const d = (p) => Math.hypot(p[0] - s[0], p[1] - s[1]), b = C.sort((p, q) => d(p) - d(q))[0];
    if (b && d(b) < Math.hypot(dx, dy)) {
      a.x = b[0];
      a.y = b[1];
    }
  }
  // 队伍不止三个人：第四、第五个人站到队伍后面不挡人、不进墙的空位（原来固定往右挤，正好站到对面说话的人身前）
  function seats(spots, n, face) {
    const L = spots.slice(), [x0, y0] = spots[0], f = spots[0][2] || face, dir = f === "right" ? -1 : f === "left" ? 1 : 0, T = world.map && world.map.T, ok = (x, y) => !T || walkable(T, ...cellOf(x, y));
    const cx = spots.reduce((v, q) => v + q[0], 0) / spots.length, cy = spots.reduce((v, q) => v + q[1], 0) / spots.length;
    while (L.length < n) {
      let b = null, bs = 1e9;
      for (let dy = dir ? -90 : 0; dy <= 40; dy += 10) for (let k = dir ? 80 : 0; k <= 420; k += 10) for (const g of dir ? [dir] : [-1, 1]) {
        const x = x0 + g * k, y = y0 + dy;
        if (!ok(x, y)) continue;
        let c = 0.5 * Math.hypot(x - cx, y - cy);
        for (const q of L) c += 600 * Math.max(0, 1 - Math.abs(x - q[0]) / 88) * Math.max(0, 1 - Math.abs(y - q[1]) / 170);
        if (c < bs) {
          bs = c;
          b = [x, y, f];
        }
      }
      L.push(b || [x0 + (dir || 1) * 95 * L.length, y0 + (L.length % 2 ? -45 : 15), f]);
    }
    return L;
  }
  async function team(spots, face = "up", o = {}) {
    holdTeam();
    const p = world.player, A = [p, ...(world.followers || []).filter((f) => !f.hidden)], turn = (a, f) => {
      a.face = f;
      a.moving = false;
      if (f === "left") a.dir = -1;
      if (f === "right") a.dir = 1;
    };
    if (A.length > spots.length) spots = seats(spots, A.length, face);
    await Promise.all(A.map(async (a, i) => {
      const s = spots[i], fc = s[2] || face;
      if (o.fast) {
        a.x = s[0];
        a.y = s[1];
        turn(a, fc);
        return;
      }
      nearIn(a, s);
      if (i) await wait(180 * i);
      if (Math.hypot(a.x - s[0], a.y - s[1]) > 6) await moveActor(a, s[0], s[1], o.spd || 300);
      turn(a, fc);
    }));
  }
  const faceAll = (f) => {
    for (const a of [world.player, ...world.followers || []]) {
      a.face = f;
      a.moving = false;
      if (f === "left") a.dir = -1;
      if (f === "right") a.dir = 1;
    }
  };
  async function scene(fn, o = {}) {
    if (!DEEP) S.toast = null;
    DEEP++;
    hushIn(1);
    const hud0 = S.hud;
    lockAll();
    if (!o.hud) S.hud = false;
    try {
      return await fn();
    } catch (e) {
      console.warn("R1020 演出", e);
    } finally {
      DEEP--;
      hushIn(0);
      if (!DEEP) {
        BACK++;
        try {
          await camOff(o.back == null ? 0.5 : o.back);
        } finally {
          BACK--;
        }
        OVER = 0;
        if (FREE) FREE();
        [world.player, ...world.followers || []].forEach(rest);
        world.actors = (world.actors || []).filter((a) => !a.r1020tmp);
        FX.length = 0;
        S.hud = true;
        world.locked = false;
        sync();
      } else S.hud = hud0;
    }
  }
  const FX = [], LOW = [], SCR = [];
  tileAmbientHigh = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      for (let i = FX.length - 1; i >= 0; i--) {
        ctx.save();
        let k;
        try {
          k = FX[i].draw(now() - FX[i].t0);
        } finally {
          ctx.restore();
        }
        if (k === false) FX.splice(i, 1);
      }
      for (const f of HIGH) f();
    } catch (e) {
    }
    return r;
  })(tileAmbientHigh);
  tileAmbientLow = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      for (const f of LOW) f();
    } catch (e) {
    }
    return r;
  })(tileAmbientLow);
  const HIGH = [() => {
    if (!OVER || !world.cam) return;
    const T = world.map.T, vh = H / VZ(), d = world.cam.y + vh - T.mh;
    if (d <= 0) return;
    const i = IMG["r627_2" + String(world.mapName).slice(5) + "_base"];
    if (!i || !i.naturalWidth) return;
    const k = i.naturalWidth / T.mw, x = world.cam.x, vw = W / VZ();
    ctx.save();
    ctx.translate(0, T.mh * 2);
    ctx.scale(1, -1);
    ctx.drawImage(i, x * k, (T.mh - d) * k, vw * k, d * k, x, T.mh - d, vw, d);
    ctx.restore();
  }];
  const fx = (draw) => {
    const o = { t0: now(), draw };
    FX.push(o);
    return o;
  };
  if (typeof textOutline === "function") textOutline = /* @__PURE__ */ ((orig) => function(t, x, y, col, oc) {
    if ((DEEP || BACK) && oc === "#1a0c00" && (col === "#fff4d8" || col === "#ffe08a") && /600 (18|19|20)/.test(ctx.font)) return;
    return orig.apply(this, arguments);
  })(textOutline);
  const overlay = { draw() {
    for (let i = SCR.length - 1; i >= 0; i--) {
      ctx.save();
      let k;
      try {
        k = SCR[i].draw(now() - SCR[i].t0);
      } catch (e) {
        k = false;
      } finally {
        ctx.restore();
      }
      if (k === false) SCR.splice(i, 1);
    }
  } };
  const screen = (draw) => {
    if (!S.overlay.includes(overlay)) S.overlay.unshift(overlay);
    const o = { t0: now(), draw };
    SCR.push(o);
    return o;
  };
  const glow = (x, y, h, i, w = 100) => {
    const g = window.R426 && R426.glow;
    if (!g) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    g({ x, y, w, h, kind: "rock", i }, now());
    ctx.restore();
  };
  const COL = { 燕霜: "#ffb3a8", 孙有德: "#cfe0b8", 鬼兵: "#c4cfdd", 陆不归: "#e8d2a6", 周栓: "#cfe0ff", 发狂的周栓: "#ff9a8a", 阿满: "#ffd9a0" };
  const FACE = { 燕霜: "yan1", 孙有德: "sun1", 鬼兵: "guard", 周栓: "zhou1", 发狂的周栓: "zhou1", 阿满: "aman1" };
  const pkey = (p) => "r1020_" + p;
  for (const p of ["yan1", "yan2", "sun1", "sun2", "sun3", "lu1", "lu2", "lu3", "guard", "zhou1", "zhou2", "zhou3", "aman1", "aman2", "aman3", "xf1", "xf2", "xf3", "xf4", "xf5", "bg_he", "bg_liang"]) try {
    if (!Object.getOwnPropertyDescriptor(IMG, pkey(p))) Object.defineProperty(IMG, pkey(p), { configurable: true, enumerable: true, get: () => im(p, "p/") || void 0 });
  } catch (e) {
  }
  for (const w in FACE) SPEAKERS[w] = Object.assign({}, SPEAKERS[w] || {}, { p: pkey(FACE[w]), color: COL[w] });
  const MOOD = [
    ["燕霜", /^(爽快！|痛快！|哈哈哈哈|原来如此|哈哈……我就知道|大燕三万)/, "yan2"],
    ["孙有德", /^(皇上下的是|我寒窗三十年)/, "sun3"],
    ["孙有德", /^(哎呀，八百年久了|那是……那是|可里面全是|把信还我|那晚玄锋来敲|我说……没有|我没想害死|可到头来)/, "sun2"],
    ["陆不归", /^(救命啊|不疼！|哎哟我的老腰|我的娘啊)/, "lu2"],
    ["陆不归", /^(你懂什么|喂！你们可)/, "lu3"],
    ["周栓", /^(别……别急着动剑|我叫周栓|别的弟兄早疯|我自己锁的|每次发狂|别的弟兄糊涂了|天剑宗的仙师|驱不散的|别让我变成)/, "zhou2"],
    ["周栓", /^(痛快……|要是见着|北关十九个)/, "zhou3"],
    ["阿满", /^(可每次跑到|怎么跑，也跑不到)/, "aman2"],
    ["阿满", /^(嘿嘿，爹以前|不晚，爹快吃)/, "aman3"]
  ];
  const LU = /* @__PURE__ */ new Set();
  for (const s of L.lu) for (const b of s.b) for (const x of b[1]) if (x[0] === "陆不归") LU.add(x[1]);
  const KEEP = {};
  say = /* @__PURE__ */ ((orig) => function(who, text) {
    try {
      let p = null;
      for (const [w, re, k] of MOOD) if (w === who && re.test(text)) {
        p = k;
        break;
      }
      if (!p && who === "陆不归" && LU.has(text)) p = "lu1";
      if (p || who in KEEP) {
        const sp = SPEAKERS[who] || (SPEAKERS[who] = {});
        if (!(who in KEEP)) KEEP[who] = sp.p;
        sp.p = p ? pkey(p) : KEEP[who];
      }
    } catch (e) {
    }
    return orig.apply(this, arguments);
  })(say);
  const unturn = () => {
    const p = world.player;
    if (TURN && p && p.face === TURN.to) faceTo(p, TURN.was);
    TURN = null;
  };
  say = /* @__PURE__ */ ((orig) => function(who, text) {
    try {
      const p = world.player;
      if (QN && DEEP && who && p && !p.moving && !(typeof battle !== "undefined" && battle)) {
        const m = who === "云霆" ? mate("yunting") : who === "林雪" ? mate("linxue") : null;
        if (TURN && p.face !== TURN.to) TURN = null;
        if (m) {
          const dx = m.x - p.x, dy = m.y - p.y, f = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? "left" : "right" : dy < 0 ? "up" : "down";
          if (!m.moving && f !== p.face && Math.hypot(dx, dy) < 520) {
            const was = TURN ? TURN.was : p.face;
            faceTo(p, f);
            TURN = { was, to: f };
          }
        } else unturn();
      }
    } catch (e) {
    }
    return orig.apply(this, arguments);
  })(say);
  const PRE = { wyt2_10: ["yan1", "yan2"], wyt2_11: ["guard", "zhou1", "zhou2", "zhou3"], wyt2_12: ["sun1", "sun2", "sun3"], wyt_f2a: ["lu1", "lu2", "lu3"], wyt2_9: ["aman1", "aman2", "aman3", "xf5"], wyt2_5: ["xf1", "xf2", "xf3", "xf4"] };
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    const r = orig.apply(this, arguments);
    for (const p of PRE[m] || []) im(p, "p/");
    return r;
  })(tileSetMap);
  const QS = {};
  function quest(d) {
    const Q = { id: d.id, name: d.name, giver: d.giver, where: d.where, type: "talk", n: 1, cond: d.cond || (() => true), accept: [], done: [], r987: 1, r1020: 1, reward: d.reward, desc: d.desc };
    const st = () => ST()[d.key] || 0;
    Object.defineProperty(Q, "target", { enumerable: true, get: () => d.target(st()) || d.giver });
    Object.defineProperty(Q, "goal", { enumerable: true, get: () => {
      const g = d.goals[st()];
      const v = g || d.goals[1];   // 12-30：没接、或者做完以后，第一步的目标是现算的，原来会把程序原文当成字显示出来
      return typeof v === "function" ? v() : v;
    } });
    const sq = () => {
      const f = F();
      f.sq = f.sq || {};
      return f.sq[d.id] || (f.sq[d.id] = { s: 0, n: 0 });
    };
    const reg = () => {
      if (window.SQ_DEFS && !SQ_DEFS.some((q) => q.id === d.id)) SQ_DEFS.push(Q);
    };
    reg();
    setTimeout(reg, 1500);
    const o = QS[d.id] = {
      d,
      Q,
      st,
      sq,
      done: () => st() >= d.last,
      set(n, quiet) {
        ST()[d.key] = n;
        sq().s = n >= d.last ? 3 : n >= 1 ? 1 : 0;
        if (!quiet && n >= 1 && n < d.last) toast("支线 · " + d.name.replace(/【.*?】/, "") + "：" + Q.goal, 2800);
        sync();
      },
      async pay() {
        const h = S.hero, r = d.reward, lv0 = h.lv, show = [], nm = d.name.replace(/【.*?】/, "");
        if (sq().paid) return;
        sq().paid = 1;
        if (r.gold) h.gold = (h.gold || 0) + r.gold;
        for (const [id, n] of r.items || []) if (ITEM_DB[id]) {
          addItem(id, n);
          show.push({ icon: "item:" + id, id, name: ITEM_DB[id].name, count: "×" + n, desc: ITEM_DB[id].desc || "" });
        }
        if (r.gold) show.push({ icon: "gold", id: "gold", name: "灵石", count: "×" + r.gold, desc: "" });
        snd("jingle_win", 0.7);
        if (window.itemGet) await itemGet(show, "支线完成 · " + nm);
        else await showPanel("支线完成 · " + nm, show.map((x) => "!" + x.name + " " + x.count));
        if (r.exp) {
          const ups = typeof gainExp === "function" ? gainExp(r.exp) : 0;
          toast("修为 +" + r.exp, 1800);
          if (ups && typeof levelUpShow === "function") await levelUpShow(lv0);
        }
        if (window.SQ_AFTER) try {
          await SQ_AFTER(Q);
        } catch (e) {
        }
      }
    };
    return o;
  }
  const WANT = [];
  const wantHere = () => {
    const s = /* @__PURE__ */ new Set();
    for (const w of WANT) {
      const n = w();
      if (n) s.add(n);
    }
    if (window.R987 && R987.want) for (const n of R987.want()) s.add(n);
    for (const id in QS) {
      const q = QS[id], n = q.st();
      if (n < 1 || q.done()) continue;
      const t = q.d.target(n);
      if (t && t[0] === world.mapName) for (const x of [].concat(t[1])) s.add(x);
    }
    return s;
  };
  HIGH.push(() => {
    const p = world.mapName;
    if (!p || DEEP || BACK) return;
    const w = wantHere();
    if (!w.size) return;
    const t = now();
    for (const a of world.actors || []) {
      const n = a.npc;
      if (!n || !(n.r1020s || n.r987) || !w.has(n.name)) continue;
      if (a.hidden) glow(a.x, a.y, n.h, 3);
      const my = a.y - (a.hidden ? n.h * 0.9 : MAN() * (n.hk || 1)) - 50 + Math.sin(t * 4) * 5;
      ctx.save();
      const g = ctx.createRadialGradient(a.x, my, 2, a.x, my, 46);
      g.addColorStop(0, "rgba(95,184,255,.45)");
      g.addColorStop(1, "rgba(95,184,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(a.x, my, 46, 0, 7);
      ctx.fill();
      ctx.font = `900 60px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      textOutline("!", a.x, my, "#7fd0ff", "#04203a", 7);
      ctx.restore();
    }
  });
  const ZONES = [];
  let ZA = { m: "", ok: false, t: 0 };
  setInterval(() => {
    try {
      const p = world.player;
      if (!p || busy()) return;
      if (ZA.m !== world.mapName) ZA = { m: world.mapName, ok: false, t: performance.now() };
      const h = ZONES.find((z) => z.map === ZA.m && (!z.cond || z.cond()) && p.x > z.rect[0] - 10 && p.x < z.rect[0] + z.rect[2] + 10 && p.y > z.rect[1] - 20 && p.y < z.rect[1] + z.rect[3] + 20);
      if (!h) {
        if (performance.now() - ZA.t > 600) ZA.ok = true;
        return;
      }
      if (!ZA.ok) return;
      ZA.ok = false;
      goMap(h.to, h.at[0] / 64 - 0.5, h.at[1] / 64 - 0.8, h.face || "up");
    } catch (e) {
    }
  }, 150);
  const goTo = (m, xy, face) => goMap(m, xy[0] / 64 - 0.5, xy[1] / 64 - 0.8, face || "up");
  const NAMES = (m) => ((TMAPS[m] || {}).title || m).split("·").pop().trim();
  function links(m) {
    const out = [], T = TMAPS[m];
    if (!T) return out;
    const sg = R627.SEG[m];
    if (sg) {
      for (const e of sg.g.ev) if (e.k === "go" && e.to) {
        const q = /^stage:(\d+):/.exec(e.to);
        if (!q) continue;
        const n = +q[1];
        if (n > 3 && sg.D && !sg.D.segs.some((s) => s.k === String(n))) continue;
        const to = n <= 3 ? "wyt_f2" + "abc"[n - 1] : "wyt" + sg.n + "_" + n;
        if (to === m || !TMAPS[to]) continue;
        const r = e.rect || [e.x - 40, e.y - 20, 80, 40];
        out.push({ to, pt: [r[0] + r[2] / 2, r[1] + r[3] / 2], req: e.req, sg, go: e.spawn && (!e.req || R627.when(e.req, sg.ns)) ? () => goTo(to, e.spawn) : null });
      }
    }
    const z = /^wyt_f2([abc])$/.exec(m);
    if (z && window.R619_F2) {
      const C = R619_F2.courts[z[1]];
      for (const p of C.pads || []) if (p.k === "exit") out.push({ to: z[1] === "a" && TMAPS.wyt2_11 ? "wyt2_11" : "wyt_f2" + p.to[0], pt: p.fx || [(p.c[0] - 0.5) * C.ts, (p.c[1] - 0.5) * C.ts] });
      if (z[1] === "c") out.push({ to: "wyt2_4", pt: [2520, 330] });
    }
    for (const e of T.exits || []) if (e.to && TMAPS[e.to]) {
      const cs = T.baked && T.baked.cs || 40;
      out.push({ to: e.to, pt: e.rect ? [e.rect[0], e.rect[1]] : [(e.x + (e.w || 1) / 2) * cs, (e.y + 0.4) * cs], go: e.at ? () => goMap(e.to, e.at[0], e.at[1], e.face || "down") : null });
    }
    for (const q of ZONES) if (q.map === m && (!q.cond || q.cond())) out.push({ to: q.to, pt: [q.rect[0] + q.rect[2] / 2, q.rect[1] + q.rect[3] / 2], go: () => goTo(q.to, q.at, q.face) });
    for (const n of T.npcs || []) {
      if (n.r1020go && n.cond && !n.cond()) continue;
      const q = { wyt_f2a: { 冰池: "wyt2_6" } }[m];
      const to = n.r1020go || q && q[n.name];
      if (to && TMAPS[to]) out.push({ to, pick: n.name, pt: [(n.c + 0.5) * 64, (n.r + 0.8) * 64] });
    }
    return out;
  }
  const inF2 = (m) => /^wyt_f2|^wyt2_/.test(m || "");
  function hop(from, to) {
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const m = q.shift();
      for (const e of links(m)) {
        if (e.to in prev || !inF2(e.to)) continue;
        prev[e.to] = [m, e];
        if (e.to === to) {
          let x = to, r = null;
          while (prev[x]) {
            r = prev[x][1];
            if (prev[x][0] === from) return r;
            x = prev[x][0];
          }
          return r;
        }
        q.push(e.to);
      }
    }
    return null;
  }
  let GO = null;
  const wengcheng = () => {
    const p = world.player;
    if (world.mapName === "wyt2_6") return { n: R627.FS("f2j").riverCrossed ? 1 : 0, east: p.y < 1010 ? "n" : p.y > 1350 ? "s" : "ice" };
    return { n: Object.keys(R469.ST(2).win).length, east: p.x > 3100 && p.y < 1010 };
  };
  const lead = (g, go, tip, ms) => Object.defineProperty(g, "tower", { enumerable: true, get: () => {
    GO = go;
    if (go) go.t = performance.now();
    if (tip) try {
      toast(tip, ms);
    } catch (e) {
    }
    return true;
  } });
  function navGoal(id, map, pick, msg) {
    const here = world.mapName;
    if (here === "wyt2_6") try {
      const k = wengcheng(), names = [].concat(pick || []), a = map === here && (world.actors || []).find((q) => q.npc && names.includes(q.npc.name)), e2 = map === here ? null : hop(here, map), y = a ? a.y : e2 ? e2.pt[1] : null, to = y == null ? k.east : y < 1010 ? "n" : "s";
      if (k.east === "ice") return { side: true, msg: "对岸要滑过去：往哪边点，就往哪边滑" };
      if (to !== k.east) {
        const pt = k.east === "s" ? [1160, 1420] : [1760, 940], rope = k.n && (world.actors || []).find((q) => q.npc && q.npc.name === "绳索" && Math.hypot(q.x - pt[0], q.y - pt[1]) < 160);
        return lead({ map: here, pt, actor: rope || void 0 }, { id, to: map, from: here, hold: pt, k }, k.n ? "" : "对岸要滑过去：往哪边点，就往哪边滑", 2600);
      }
    } catch (er) {
    }
    if (here === map) {
      const names = [].concat(pick || []), p = world.player, as = (world.actors || []).filter((a2) => a2.npc && names.includes(a2.npc.name)).sort((a2, b) => names.indexOf(a2.npc.name) - names.indexOf(b.npc.name) || Math.hypot(a2.x - p.x, a2.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      const a = as[0];
      if (!a) return { side: true, msg: msg || "就在这张图上，四处看看" };
      return lead({ map: here, pt: [a.x, a.y + (a.hidden ? 20 : 46)], actor: a }, null);
    }
    if (!inF2(here)) {
      const R = window.QUEST_ROUTE, stele = here === "wyt_base" && (world.actors || []).find((q) => q.npc && q.npc.name === "镇妖碑");
      if (stele) return lead({ map: here, pt: [stele.x, stele.y + 38], actor: stele }, null, "在镇妖碑上选第二层", 2e3);
      if (here !== "wyt_base" && TMAPS.tj_front && R && (here === "tj_front" || R.nextHop(here, "tj_front") !== void 0)) return { side: true, map: "tj_front", pick: "守剑长老" };
      return { side: true, msg: "在万妖塔第二层 · " + NAMES(map) };
    }
    const e = hop(here, map);
    if (!e) return { side: true, msg: "在" + NAMES(map) };
    if (e.req && e.sg && !R627.when(e.req, e.sg.ns)) return { side: true, msg: "前面的路还没通，先四处看看" };
    if (here === "wyt_f2c") try {
      const C = R619_F2.courts.c, k = wengcheng(), w = e.to === "wyt2_4" ? C.objs.filter((o) => o.type === "绞盘" && !R469.ST(2).win[o.id]).sort((a, b) => a.id < b.id ? -1 : 1)[0] : null, inE = !!w && w.id === "L6", pads = C.pads.filter((q) => q.k === "pair");
      const pd = inE && !k.east ? pads.find((q) => q.fx[0] < 3e3) : !inE && k.east ? pads.find((q) => q.fx[0] > 3e3) : null, pt = pd ? pd.fx : w ? [w.bx, w.by + 20] : null;
      if (pt) {
        return lead({ map: here, pt }, { id, to: e.to, from: here, hold: pt, k }, w ? "铁闸还落着，先去转绞盘" : "", 1800);
      }
    } catch (er) {
    }
    const go = { id, to: e.to, from: here }, tip = "自动寻路 · 前往" + NAMES(e.to);
    if (e.pick) {
      const a = (world.actors || []).find((q) => q.npc && q.npc.name === e.pick);
      return lead({ map: here, pt: [e.pt[0], e.pt[1] + 20], actor: a }, go, tip, 1600);
    }
    return lead({ map: here, pt: e.pt }, go, tip, 1600);
  }
  const onIce = (x, y) => {
    const g = R627.SEG.wyt2_6;
    return !!(g && g.g.ice) && g.g.ice.stops.some((q) => Math.hypot(q.world[0] - x, q.world[1] - y) < 36);
  };
  canStand = /* @__PURE__ */ ((orig) => function(T, x, y) {
    if (orig.apply(this, arguments)) return true;
    try {
      const p = world.player;
      return world.mapName === "wyt2_6" && !!p && x === p.x && y === p.y && onIce(x, y);
    } catch (e) {
      return false;
    }
  })(canStand);
  setInterval(() => {
    try {
      if (world.mapName !== "wyt2_6" || !world.player || busy() || S.fade > 0.05) return;
      const p = world.player, f = R627.FS("f2j");
      if (!f.riverCrossed && p.y < 1010 && !onIce(p.x, p.y)) {
        f.riverCrossed = true;
        R627.applyDyn();
      }
    } catch (e) {
    }
  }, 700);
  const F2Q = (id) => QS[id] ? QS[id].Q : id === "r987_lamp" && window.SQ_DEFS ? SQ_DEFS.find((q) => q.id === id) : null;
  const hookNav = () => {
    const N = window.R943NAV;
    if (!N || N._r1020) return !!N;
    N._r1020 = 1;
    const g0 = N.goal;
    N.goal = function(q, s, here) {
      try {
        if (q && F2Q(q.id) && s !== 3) {
          const t = s === 0 ? q.giver : q.target;
          if (t && inF2(t[0])) return navGoal(q.id, t[0], t[1], q.goal);
        }
      } catch (e) {
        console.warn("R1020 nav", e);
      }
      return g0.apply(this, arguments);
    };
    return true;
  };
  if (!hookNav()) {
    const iv = setInterval(() => {
      if (hookNav()) clearInterval(iv);
    }, 500);
    setTimeout(() => clearInterval(iv), 6e4);
  }
  const again = (id) => {
    if (window.R140Q) id === "__main" ? R140Q.goMain() : R140Q.goSide(id);
  };
  setInterval(() => {
    try {
      if (!GO) return;
      if (performance.now() - GO.t > 12e4) {
        GO = null;
        return;
      }
      if (world.mapName !== GO.from) {
        if (world.mapName !== GO.to) {
          GO = null;
          return;
        }
        if (busy()) return;
        const id = GO.id;
        GO = null;
        again(id);
        return;
      }
      if (GO.hold && world.mapName === "wyt2_6" && wengcheng().east === "ice") {
        GO.cut = 0;
        return;
      }
      const N0 = window.QUEST_NAV;
      if (busy()) {
        GO.cut = 1;
        return;
      }
      if (GO.cut) {
        GO.cut = 0;
        if (N0 && !N0.on && !world.path && world.mapName === GO.from) {
          const id = GO.id;
          GO = null;
          again(id);
          return;
        }
      }
      if (GO.hold) {
        const k = wengcheng(), nav2 = window.QUEST_NAV, p = world.player;
        if (k.east === "ice") return;
        if (k.n !== GO.k.n || k.east !== GO.k.east) {
          const id = GO.id;
          GO = null;
          again(id);
        } else if (nav2 && !nav2.on && !world.path && Math.hypot(p.x - GO.hold[0], p.y - GO.hold[1]) > 300) GO = null;
        return;
      }
      const nav = window.QUEST_NAV;
      if (nav && !nav.on && world.path) {
        GO = null;
        return;
      }
      if (nav && !nav.on && !world.path && !busy()) {
        const p = world.player;
        const e = links(GO.from).find((x) => x.to === GO.to), d = e ? Math.hypot(p.x - e.pt[0], p.y - e.pt[1]) : 999;
        if (d > 260) GO = null;
        else if (e.go && (GO.idle = (GO.idle || 0) + 1) >= 3 && !(S.fade > 0.05)) {
          GO.idle = 0;
          e.go();
        }
      } else GO.idle = 0;
    } catch (e) {
    }
  }, 350);
  const AVK = { 燕霜: ["yan1", 0.6, 0.26, 0.42], 孙有德: ["sun3", 0.47, 0.33, 0.44], 周栓: ["zhou1", 0.45, 0.31, 0.48] }, AVC = {};
  function avatar(name) {
    const q = AVK[name];
    if (!q) return null;
    if (AVC[name]) return AVC[name];
    const i = im(q[0], "p/");
    if (!i) return null;
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const g = c.getContext("2d"), bg = g.createRadialGradient(80, 70, 10, 80, 80, 90);
    bg.addColorStop(0, "#4a3240");
    bg.addColorStop(1, "#140a10");
    g.fillStyle = bg;
    g.fillRect(0, 0, 160, 160);
    const w = i.width * (q[3] || 0.42);
    g.drawImage(i, i.width * q[1] - w / 2, i.height * q[2] - w / 2, w, w, 0, 0, 160, 160);
    return AVC[name] = c;
  }
  const hookAv = () => {
    const R = window.R1223AV;
    if (!R || R._r1020) return !!R;
    R._r1020 = 1;
    const f0 = R.faceOf;
    R.faceOf = function(e) {
      try {
        if (e && e._r1020b) {
          const c = avatar(e._r1020b);
          if (c) return { im: c, k: "r1020_" + e._r1020b };
        }
      } catch (er) {
      }
      return f0.apply(this, arguments);
    };
    return true;
  };
  if (!hookAv()) {
    const iv = setInterval(() => {
      if (hookAv()) clearInterval(iv);
    }, 500);
    setTimeout(() => clearInterval(iv), 6e4);
  }
  const men = [];
  for (let r = 0; r < 3; r++) for (const sd of [-1, 1]) for (let c = 0; c < 3; c++) men.push([1678 + sd * (330 + c * 142 + r % 2 * 40), 905 + r * 104 + c * 12, sd]);
  men.push([1678 - 370, 905 + 3 * 104, -1]);
  const ICE = "wyt2_10", CITY = "wyt2_11", HALL = "wyt2_12", CELL = "wyt2_13", NEW = !!TMAPS[CITY];
  const SITE = NEW ? {
    xf: { at: [1678, 690], team: [[1678, 1e3, "up"], [1565, 1032, "up"], [1791, 1032, "up"]], cam: [1678, 880], town: [1678, 1760], menCam: [1678, 1130], men },
    // 城楼顶：玄锋站在北边缺口前
    book: { map: CITY, at: [1830, 1010] },
    // 粥棚旁书案上的守城册
    yan: { map: ICE, at: [2400, 1400], team: [[2180, 1440, "right"], [2085, 1392, "right"], [1992, 1452, "right"]], cam: [2330, 1340] },
    flags: [{ map: ICE, at: [3760, 950], img: "flag_a", sec: "东岸冰缝，拔出第一面", name: "卡在冰缝里的残旗" }, { map: ICE, at: [1040, 940], img: "flag_b", sec: "河心中滩，斩散游荡雪狼，取回第二面", name: "雪狼围着的战旗", wolf: 1 }, { map: ICE, at: [468, 2232], img: "flag_c", sec: "西岸雪沟，挖出第三面", name: "厚雪底下的旗角" }],
    plant: [[1850, 1290], [2320, 1120], [2800, 1290]],
    army: { near: [[1480, 1030], [3340, 1050], [1720, 1830], [2420, 1870], [3120, 1840]], far: [[1560, 800], [2240, 780], [2920, 820], [1900, 690], [2580, 700]] },
    // 两岸列阵
    guard: { map: CITY, at: [2620, 2160], team: [[2470, 2175, "right"], [2378, 2132, "right"], [2286, 2190, "right"]], cam: [2540, 2090] },
    // 南门边的鬼兵
    sun: { map: HALL, at: [960, 800], team: [[1160, 850, "left"], [1252, 805, "left"], [1346, 862, "left"]], cam: [1100, 780], hole: [1476, 745] },
    // 公案前的孙有德；hole = 地窖口
    cellar: { map: CELL, at: [888, 1640], team: [[760, 1665, "right"], [675, 1610, "right"], [675, 1715, "right"]], in: [250, 640], out: [1476, 800] },
    zhou: { map: CITY, at: [640, 1190], team: [[772, 1294, "left"], [842, 1240, "left"], [892, 1302, "left"]], cam: [640, 1165] },
    // 西城门前的石柱
    tiger: { map: CITY, at: [2230, 1480] },
    home: { map: "wyt2_9", door: [3430, 985], doorMap: CITY }
  } : {
    // 新地图没载到（?r1020mapoff）：退回原来的二层图
    xf: { at: [2500, 350], team: [[2500, 742, "up"], [2392, 770, "up"], [2608, 770, "up"]], cam: [2500, 500], town: [2500, 900], menCam: [2500, 700], men: men.map((m) => [m[0] + 822, m[1] - 330, m[2]]) },
    book: { map: "wyt_f2b", at: [1400, 2130] },
    yan: { map: "wyt_f2a", at: [4640, 1210], team: [[4480, 1250, "right"], [4400, 1205, "right"], [4400, 1295, "right"]], cam: [4600, 1190] },
    flags: [{ map: "wyt_f2a", at: [4870, 2060], img: "flag_a", sec: "东岸冰缝，拔出第一面", name: "卡在冰缝里的残旗" }, { map: "wyt_f2a", at: [3500, 1720], img: "flag_b", sec: "河心中滩，斩散游荡雪狼，取回第二面", name: "雪狼围着的战旗", wolf: 1 }, { map: "wyt_f2a", at: [900, 1980], img: "flag_c", sec: "西岸雪沟，挖出第三面", name: "厚雪底下的旗角" }],
    plant: [[4470, 1120], [4640, 1090], [4810, 1120]],
    army: { near: [[4640, 1010]], far: [[4640, 900]] },
    guard: { map: "wyt_f2b", at: [2780, 3e3], team: [[2640, 3040, "right"], [2560, 2985, "right"], [2560, 3095, "right"]], cam: [2680, 2990] },
    sun: { map: "wyt_f2b", at: [4140, 2120], team: [[3970, 2150, "right"], [3890, 2100, "right"], [3850, 2160, "right"]], cam: [4080, 2090], hole: [4310, 2080] },
    cellar: { map: "wyt_f2b", at: [4290, 2110] },
    zhou: { map: "wyt_f2b", at: [500, 2840], team: [[440, 2950, "up"], [350, 2920, "up"], [540, 2970, "up"]], cam: [520, 2800] },
    tiger: { map: "wyt_f2b", at: [660, 2560] },
    home: { map: "wyt2_9", door: [692, 2425], doorMap: "wyt_f2b" }
  };
  const M3 = window.R1020_M3 && R1020_M3.on ? R1020_M3 : null;
  if (NEW) {
    try {
      const L2 = R619_F2.courts.a.pads, i = L2.findIndex((p) => p.k === "exit");
      if (i >= 0) L2.splice(i, 1);
    } catch (e) {
    }
    ZONES.push({ map: "wyt_f2a", rect: [2570, 390, 310, 70], to: CITY, at: [2400, 2640] });
    if (M3) {
      try {
        const L2 = R619_F2.courts.b.pads, i = L2.findIndex((p) => p.k === "exit");
        if (i >= 0) L2.splice(i, 1);
      } catch (e) {
      }
      ZONES.push({ map: "wyt_f2b", rect: [2790, 290, 220, 60], to: "wyt_f2c", at: [2500, 3210] });
    }
    try {
      for (const e of TMAPS.wyt_f2b.exits) if (e.to === "wyt_f2a") {
        e.to = CITY;
        e.at = [2400 / 64 - 0.5, 700 / 64 - 0.8];
        e.face = "down";
        e.label = "回北关城内";
      }
      TMAPS.wyt_f2b.npcs = TMAPS.wyt_f2b.npcs.filter((n) => n.name !== "梅院" && n.name !== "巷口");
    } catch (e) {
    }
    ZONES.push({ map: "wyt_f2a", rect: [3060, 3690, 60, 130], to: ICE, at: [760, 2540] }, { map: "wyt2_9", rect: [1025, 1290, 350, 60], to: CITY, at: [3430, 1030], face: "down" });
    try {
      const A = TMAPS.wyt_f2a, o = A.baked.objs.find((q) => q.img === "r469_2a_signpost");
      if (o) {
        const x = 2990, y = 3560;
        A.baked.objs.push(Object.assign({}, o, { uid: o.uid + "_r1020", x, y, sy: y + o.h }));
        if (window.R970_LIVE) R970_LIVE.sign.push([x, y, "往冰河"]);
      }
    } catch (e) {
    }
    for (const m of ["wyt2_5", ICE, CITY].concat(M3 ? ["wyt_f2b", "wyt_f2c", "wyt2_4"] : [])) if (TMAPS[m]) TMAPS[m].snow = true;
  }
  try {
    if (window.R1020_SITE) Object.assign(SITE, window.R1020_SITE);
  } catch (e) {
  }
  window.R1020 = { seats, NB, ASIDE, paper, isAside, aside, hold, mate, trio, faceTo, tick, nudge, walk, tremble, hopUp, flicker, pan, held, strike, rest, unturn, holdTeam, navGoal, ZONES, goTo, NEW, WANT, block, ART, L, ST, sec, play, hushIn, im, need, drop, MAN, spr, lenOf, frameAt, segLen, segAt, actor, anim, once, leave, fade, spot, sync, busy, actorOf, near, lockAll, cam, camJump, camOff, over, team, faceAll, scene, fx, screen, FX, LOW, HIGH, glow, quest, QS, links, hop, SITE, snd, wait, now, sm, partyHas, xfWon, F, pkey, inF2, dbg: () => ({ GO, DEEP, fx: FX.length }) };
})();
