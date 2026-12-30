(function() {
  "use strict";
  if (window.R1868F || typeof drawUnit !== "function" || !window.R370_H || !window.R370_AI) return;
  const D = "r1868/", V = "?v=1", FPS = 24, Q = 1 / 1.5, H0 = window.R370_H, NOW = () => performance.now() / 1e3, BASE = "__r627m_none";
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (v) => {
    v = cl(v, 0, 1);
    return v * v * (3 - 2 * v);
  };
  const BT = () => typeof battle !== "undefined" && battle || null, B4 = () => window.R1804B, stg = (e) => B4().st(e);
  const LAY = "kmropf", BACK = ["r", "o", "p"], NEAR = ["o", "p", "m", "f"], OP = { k: "source-over", p: "screen", f: "screen", o: "source-over", r: "source-over", m: "source-over" };
  const lerpT = (T, f) => {
    if (!T || !T.length) return 1;
    if (f <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (f <= T[i][0]) {
      const a = T[i - 1], b = T[i];
      return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]);
    }
    return T[T.length - 1][1];
  };
  let IDX = null, IDXP = null, dec = 0, GEN = 0, DEAD = 0;
  const PK = {}, FR = /* @__PURE__ */ new Map(), LAST = {}, LOW = {};
  const idx = () => IDXP || (IDXP = fetch(D + "idx.json" + V).then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  }).then((j) => {
    IDX = j;
  }).catch((e) => {
    IDXP = null;
    throw e;
  }));
  function pk(w) {
    let o = PK[w];
    if (o) return o;
    o = PK[w] = { b: null };
    let n = 0;
    const go = () => fetch(D + w + ".pk" + V).then((r) => {
      if (!r.ok) throw Error(r.status);
      return r.blob();
    }).then((b) => {
      if (PK[w] === o) o.b = b;
    }).catch((e) => {
      if (++n < 4) return new Promise((r) => setTimeout(r, 700 * n)).then(go);
      delete PK[w];
      throw e;
    });
    o.p = go();
    o.p.catch(() => {
    });
    return o;
  }
  const clip = (w, a, l) => {
    const c = IDX && IDX.who[w];
    return c && c[a + "/" + l];
  }, tab = (w, a) => IDX && IDX.act[w] && IDX.act[w][a];
  function want(key, w, from, to) {
    let q = FR.get(key);
    if (q) return q.p;
    const o = PK[w];
    if (!o || !o.b || to <= from) return null;
    q = { bm: null };
    FR.set(key, q);
    dec++;
    const g = GEN;
    q.p = createImageBitmap(o.b.slice(from, to, "image/webp")).then((m) => {
      dec--;
      if (g !== GEN || FR.get(key) !== q) m.close();
      else q.bm = m;
    }, () => {
      dec--;
      if (FR.get(key) === q) FR.delete(key);
    });
    return q.p;
  }
  const need = (w, a, l, i) => {
    const c = clip(w, a, l);
    return c && c.b[i] ? want(w + a + l + i, w, c.at + c.o[i], c.at + c.o[i + 1]) : null;
  };
  const shut = (k) => {
    const q = FR.get(k);
    if (q) {
      FR.delete(k);
      if (q.bm) q.bm.close();
    }
  };
  const ahead = (w, a, i, n) => {
    for (const l of LAY) {
      const c = clip(w, a, l);
      if (c) for (let j = i; j < Math.min(c.n, i + (n || 8)); j++) need(w, a, l, j);
    }
  };
  function cell(w, a, l, i) {
    const c = clip(w, a, l);
    if (!c) return null;
    const id = w + a + l;
    i = cl(i, 0, c.n - 1);
    let L = LAST[id];
    if (!c.b[i]) return null;
    const q = FR.get(id + i);
    if (q && q.bm) {
      if (L && L.i !== i) shut(id + L.i);
      L = LAST[id] = { i, bm: q.bm, b: c.b[i] };
    } else need(w, a, l, i);
    if (a === "idle") {
      for (let j = 10; j < 90; j++) {
        const f = (i + j) % c.n;
        if (!L || f !== L.i) shut(id + f);
      }
      for (let j = 1; j < 7; j++) need(w, a, l, (i + j) % c.n);
    } else {
      for (let j = LOW[id] || 0; j < i; j++) if (!L || j !== L.i) shut(id + j);
      LOW[id] = Math.max(LOW[id] || 0, i);
    }
    return L && FR.get(id + L.i) && FR.get(id + L.i).bm === L.bm ? L : null;
  }
  function wipe(w, a) {
    for (const l of LAY) {
      const c = clip(w, a, l), p = w + a + l;
      if (c) for (let i = 0; i < c.n; i++) shut(p + i);
      delete LAST[p];
      delete LOW[p];
    }
  }
  const forget = (w) => {
    if (IDX && IDX.act[w]) for (const a in IDX.act[w]) wipe(w, a);
    delete PK[w];
  };
  function dropAll() {
    GEN++;
    for (const k of [...FR.keys()]) shut(k);
    for (const k in LAST) delete LAST[k];
    for (const k in LOW) delete LOW[k];
    for (const k in PK) delete PK[k];
    CAST = null;
    ST.t0 = 0;
    TRANS = null;
  }
  try {
    R846Memory.onBattleEnd(() => setTimeout(() => {
      if (!BT()) dropAll();
    }, 500));
  } catch (e) {
  }
  const within = (p, ms) => Promise.race([p, sleep(ms)]);
  async function needSt(s) {
    try {
      await idx();
      await pk("p" + s).p;
      const w = "p" + s, L = [];
      for (const l of LAY) for (let i = 0; i < 6; i++) {
        const p = need(w, "idle", l, i);
        if (p) L.push(p);
      }
      await Promise.all(L);
      return true;
    } catch (e) {
      DEAD++;
      console.warn("R1868", s, e);
      return false;
    }
  }
  const ok = (s) => !!(IDX && IDX.who["p" + s] && PK["p" + s] && PK["p" + s].b);
  const on = () => {
    try {
      return DEAD < 3 && localStorage.getItem("gx_r1868_off") !== "1";
    } catch (e) {
      return DEAD < 3;
    }
  };
  let CAST = null, TRANS = null, CDIM = 1;
  const ST = { t0: 0, hit: 0, ph: 0, dead: 0 };
  const cf = (C) => Math.floor((NOW() - C.t0) * FPS);
  function put(w, a, l, f, dx, dy) {
    const q = cell(w, a, l, f);
    if (!q) return false;
    const B = q.b;
    ctx.save();
    ctx.globalCompositeOperation = OP[l];
    ctx.drawImage(q.bm, B[0] * Q + (dx || 0), B[1] * Q + (dy || 0), B[2] * Q, B[3] * Q);
    ctx.restore();
    return true;
  }
  const boss = () => {
    const b = BT();
    return b && b.enemies && b.enemies.find((u) => B4() && B4().isFy(u));
  };
  function layers(front) {
    const e = boss();
    if (!e || !IDX) return;
    const s = stg(e), C = CAST;
    if (!front) {
      const w = "p" + s, A = C ? tab(C.w, C.a) : tab(w, "idle");
      let k = A ? lerpT(A.dimT, C ? cl(cf(C), 0, A.n - 1) + 1 : 1) : 1;
      CDIM += cl(k - CDIM, -0.08, 0.08);
      if (C) {
        const f = cl(cf(C), 0, A.n - 1);
        ahead(C.w, C.a, f, 9);
        if (CDIM < 0.995) {
          ctx.fillStyle = `rgba(6,2,8,${(1 - CDIM).toFixed(3)})`;
          ctx.fillRect(-30, -30, W + 60, H + 60);
        }
        if (clip(C.w, C.a, "k")) {
          const al = A.skyT ? lerpT(A.skyT, f + 1) : Math.min(1, (f + 1) / 14, (A.n - f) / 18);
          if (al > 0.01) {
            ctx.save();
            ctx.globalAlpha *= al;
            ctx.globalCompositeOperation = A.skyS ? "screen" : "source-over";
            const q = cell(C.w, C.a, "k", f);
            if (q) ctx.drawImage(q.bm, 0, 0, W, H);
            ctx.restore();
          }
        }
        for (const l of BACK) put(C.w, C.a, l, f);
      } else if (CDIM < 0.995) {
        ctx.fillStyle = `rgba(6,2,8,${(1 - CDIM).toFixed(3)})`;
        ctx.fillRect(-30, -30, W + 60, H + 60);
      }
    } else if (C) {
      const f = cl(cf(C), 0, tab(C.w, C.a).n - 1);
      put(C.w, C.a, "f", f);
    }
  }
  const near = (w, a, f, al) => {
    let d = false;
    for (const l of NEAR) {
      if (al < 1) {
        ctx.save();
        ctx.globalAlpha *= al;
      }
      d = put(w, a, l, f) || d;
      if (al < 1) ctx.restore();
    }
    return d;
  };
  function draw(u, orig) {
    const s = stg(u), w = "p" + s, t = NOW(), keep = u.key, hu = u.hurt;
    u.h = 360;
    if (u.alive) {
      u.key = BASE;
      u.hurt = 0;
      ctx.ellipse = function(x, y, rx, ry, ...r) {
        if (Math.abs(rx - u.h * 0.26) < 0.5 && Math.abs(ry - u.h * 0.06) < 0.5) return;
        return CanvasRenderingContext2D.prototype.ellipse.call(this, x, y, rx, ry, ...r);
      };
      try {
        orig.call(this, u);
      } finally {
        u.key = keep;
        u.hurt = hu;
        delete ctx.ellipse;
      }
      ST.dead = 0;
    }
    u._noR377 = 1;
    if (!ST.t0) ST.t0 = t;
    const C = CAST;
    if (C) {
      const f = cl(cf(C), 0, tab(C.w, C.a).n - 1);
      if (!put(C.w, C.a, "m", f) && f < 6) near(w, "idle", 0, 1);
      ST.ph = hu;
      return;
    }
    if (!u.alive) {
      if (!ST.dead) {
        ST.dead = t;
      }
      const A = tab(w, "down");
      if (A) {
        const f = Math.min(A.n - 1, Math.floor((t - ST.dead) * FPS));
        ahead(w, "down", f);
        if (!near(w, "down", f, 1) && f < 8) near(w, "idle", Math.floor((t - ST.t0) * FPS % 96), 1);
      } else near(w, "idle", Math.floor((ST.dead - ST.t0) * FPS % 96), 1 - ez((t - ST.dead - 0.6) / 2.4));
      return;
    }
    if (hu > 0.6 && !(ST.ph > 0.6) && !(t - ST.hit < 0.7) && tab(w, "hit")) {
      ST.hit = t;
      try {
        R1868F.snd("hit");
      } catch (e) {
      }
    }
    ST.ph = hu;
    if (ST.hit) {
      const A = tab(w, "hit"), f = Math.floor((t - ST.hit) * FPS);
      if (A && f < A.n) {
        ahead(w, "hit", f);
        if (!near(w, "hit", f, 1)) near(w, "idle", 0, 1);
        return;
      }
      ST.hit = 0;
      ST.t0 = t;
      wipe(w, "hit");
    }
    near(w, "idle", Math.floor((t - ST.t0) * FPS % 96), 1);
    if (!(ST.pf > t - 0.5)) {
      ST.pf = t;
      if (tab(w, "hit")) ahead(w, "hit", 0, 5);
    }
  }
  const heroes = (b) => H0.heroes(b);
  const COL = { 1: "#ffb04a", 2: "#ff7a5a", 3: "#d9a0ff", 4: "#ffe08a" };
  const SEQ = { 1: ["s1", "atk", "s2", "s3"], 2: ["atk", "s1", "s2", "s3"], 3: ["s1", "atk", "s2", "s3"], 4: ["s1", "s2", "atk", "s3"] };
  const POW = { atk: 2.4, s1: 2, s2: 2.15, s3: 3.5 };
  function hurt(C, P, part) {
    if (!P || !P.alive) return;
    let g = C.g.get(P);
    if (!g) {
      const r = dmgCalc(C.u, P, C.k, 0.06);
      g = { d: r.d * H0.guard(P), crit: r.crit };
      C.g.set(P, g);
    }
    const b = BT(), q0 = b.quietCrit;
    b.quietCrit = true;
    if (!C.one) b._aoe = 1;
    try {
      applyDamage(P, Math.max(1, Math.round(g.d * part)), g.crit);
      P._f4hit = NOW();
    } finally {
      b._aoe = 0;
      b.quietCrit = q0;
    }
  }
  async function settle(w) {
    const n = 96;
    while (ST.hit && NOW() - ST.hit < 18 / FPS) await nextFrame();
    const f = (NOW() - ST.t0) * FPS % n;
    if (f > 3 && f < n - 3) {
      const d = f <= 48 ? -f : n - f, T = Math.min(0.35, 0.1 + Math.abs(d) / 200), t0 = NOW(), b = BT(), s0 = ST.t0;
      while (BT() === b && NOW() - t0 < T) {
        const k = ez((NOW() - t0) / T);
        ST.t0 = NOW() - (f + d * k) / FPS;
        await nextFrame();
      }
    }
  }
  async function run(u, w, a, P, evs) {
    const b = BT(), A = tab(w, a), L = [];
    for (const l of LAY) for (let i = 0; i < 6; i++) {
      const p = need(w, a, l, i);
      if (p) L.push(p);
    }
    await Promise.all([within(Promise.all(L), 1800), settle(w)]);
    if (BT() !== b) return false;
    const C = CAST = { u, w, a, t0: NOW(), one: A.one, k: (POW[a] || 1) * (A.k || 1), g: /* @__PURE__ */ new Map() }, h0 = b._cineHide;
    if (a !== "atk") b._cineHide = 1;
    const ev = (A.hit || []).map((f, i) => [f, () => {
      const part = A.w ? A.w[i] : 1 / A.hit.length;
      if (A.one) hurt(C, P && P.alive ? P : heroes(b)[0], part);
      else for (const h of heroes(b)) hurt(C, h, part);
      S.shake = Math.max(S.shake || 0, A.one ? 4 + 4 * part : 6 + 8 * part);
    }]).concat(evs || []).sort((x, y) => x[0] - y[0]);
    R1868F.snd(w + "_" + a);
    try {
      for (const [f, fn] of ev) {
        while (BT() === b && cf(C) + 1 < f) await nextFrame();
        if (BT() !== b) return false;
        fn();
      }
      while (BT() === b && cf(C) < A.n) await nextFrame();
    } finally {
      CAST = null;
      b._cineHide = h0;
      ST.t0 = NOW();
      wipe(w, a);
    }
    return BT() === b;
  }
  let FORCE = null;
  async function act(e, b) {
    const s = stg(e), w = "p" + s, n = e._n68 = (e._n68 && e._s68 === s ? e._n68 : 0) + 1;
    e._s68 = s;
    let q = SEQ[s].filter((a2) => tab(w, a2));
    if (!q.length) return false;
    let a = q[(n - 1) % q.length];
    if (FORCE) {
      a = FORCE;
      FORCE = null;
    }
    const A = tab(w, a), hs = heroes(b);
    if (!hs.length) return true;
    const P = hs[Math.floor(Math.random() * hs.length)];
    H0.big(A.t, COL[s], a === "atk" ? 54 : a === "s3" ? 80 : 66);
    e._charge = null;
    e.pose = null;
    await run(e, w, a, P);
    if (BT() === b && a === "s3") await H0.tired(e);
    return true;
  }
  async function trans(e, to, swap) {
    const w = "p" + to;
    await within(needSt(to), 9e3);
    if (!ok(to) || !tab(w, "m")) return false;
    const A = tab(w, "m");
    await run(e, w, "m", null, [[A.sw || Math.round(A.n * 0.55), () => B4().bgTo(to)]]);
    swap();
    return true;
  }
  if (typeof endBattle === "function") endBattle = /* @__PURE__ */ ((o) => async function(win) {
    const b = BT(), e = boss();
    if (b && win && e && on() && ok(stg(e)) && tab("p" + stg(e), "down")) {
      const n = tab("p" + stg(e), "down").n / FPS, t = NOW();
      while (BT() === b && !e.alive && NOW() - t < n + 1 && !(ST.dead && NOW() - ST.dead > n + 0.5)) await nextFrame();
    }
    return o.apply(this, arguments);
  })(endBattle);
  const AU = {};
  function snd(k) {
    const f = k === "hit" ? "hit.mp3" : IDX && IDX.act[k.slice(0, 2)] && IDX.act[k.slice(0, 2)][k.slice(3)] ? k + ".mp3" : null;
    if (!f) return;
    try {
      if (typeof AUD !== "undefined" && (AUD.muted || !AUD.mode)) return;
      const a = AU[k] || (AU[k] = new Audio(D + "snd/" + f + V));
      a.currentTime = 0;
      a.volume = k === "hit" ? 0.5 : 0.85;
      const p = a.play();
      if (p && p.catch) p.catch(() => {
      });
    } catch (e) {
    }
  }
  window.R1868F = { on, need: needSt, ok, draw, layers, act, trans, idx, snd, forget: (s) => forget("p" + s), SEQ, POW, force: (a) => {
    FORCE = a;
  }, stat: () => {
    let m = 0;
    for (const q of FR.values()) if (q.bm) m += q.bm.width * q.bm.height * 4;
    return { mem: Math.round(m / 1e5) / 10, n: FR.size, dec, pk: Object.keys(PK), C: CAST && CAST.w + CAST.a };
  }, get cast() {
    return CAST;
  }, get IDX() {
    return IDX;
  }, drop: dropAll };
})();
