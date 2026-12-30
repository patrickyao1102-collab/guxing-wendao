(function(root) {
  "use strict";
  const BASE = new URL(".", document.currentScript.src).href, M = root.R1840M = root.R1840M || {};
  const VW = 1280, VH = 720, TILE = 1200, OVER = 0.36;
  const CAP = { p: 112e6, t: 46e6 };
  const BIT = { sh: 1, lf: 2, sz: 4, qk: 8 };
  const S = {};
  const h = { x: 0, y: 0, dir: Math.PI / 2, moving: false, travel: 0, alpha: 1, lift: 0 };
  const cam = { x: 0, y: 0, z: 0.6, set: false };
  let cur = null, mod = null, def = null, A = null, clock = 0, ticks = 0, tickAcc = 0, locks = 0, act = null, path = null, plays = [], shakeT = 0, shakeP = 0, shakeD = 1, dead = false, err = null, frameNo = 0;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const E = root.R1840E = { V: "?v=1", speed: 360, zk: 1, host: {}, h, M, busy: () => !!(locks || act), get zoom() {
    return cam.z;
  }, get cam() {
    return cam;
  }, get A() {
    return A;
  }, get mod() {
    return mod;
  }, get cur() {
    return cur;
  }, get err() {
    return err;
  }, get view() {
    return A && A.view;
  }, get zoomNow() {
    return cam.z;
  } };
  const url = (p) => BASE + p + E.V;
  function script(z) {
    if (M[z]) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = url("m_" + z + ".js");
      s.onload = ok;
      s.onerror = () => no(new Error("m_" + z));
      document.head.appendChild(s);
    });
  }
  async function grab(p, type, n = 4) {
    for (let i = 0; ; i++) {
      try {
        const r = await fetch(url(p));
        if (!r.ok) throw new Error(p + " " + r.status);
        return await (type === "json" ? r.json() : r.arrayBuffer());
      } catch (e) {
        if (i >= n) throw e;
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
  }
  function store(z) {
    return S[z] || (S[z] = { z, idx: {}, buf: {}, got: 0, all: 1, fr: /* @__PURE__ */ new Map(), tl: /* @__PURE__ */ new Map(), over: {}, bytes: 0, tbytes: 0, q: [], hot: [], run: 0, p: null, last: /* @__PURE__ */ new Map() });
  }
  function load(z) {
    const s = store(z);
    if (s.p) return s.p;
    s.dead = false;
    return s.p = (async () => {
      await script(z);
      const d = M[z];
      for (const p of d.packs) Object.assign(s.idx, await grab(p, "json"));
      const files = [...new Set(Object.values(s.idx).map((e) => e.f))], sets = [d.tiles[0], ...d.more || []], jobs = [];
      const [, nc, nr] = d.tiles;
      for (const f of files) jobs.push([z + "/" + f, "buf"]);
      for (const t of sets) {
        jobs.push([t + "_s.webp", "over", t]);
        for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) jobs.push([`${t}_${r}${c}.webp`, "buf"]);
      }
      s.all = jobs.length;
      let k = 0;
      await Promise.all(Array.from({ length: 6 }, async () => {
        while (k < jobs.length) {
          const [p, kind, t] = jobs[k++], b = await grab(p);
          if (s.dead) return;
          s.buf[p] = b;
          if (kind === "over") s.over[t] = await dec(b, 0, b.byteLength);
          s.got++;
        }
      }));
      if (s.dead) return;
      const [x, y] = d.start, v = viewAt(x, y, (d.zoom || 0.6) * E.zk, d);
      await Promise.all([ground(null, d.tiles[0], v, s, d), ...(d.also || []).map(([p, q]) => ground(null, d.tiles[0], viewAt(p, q, (d.zoom || 0.6) * E.zk, d), s, d)), ...(d.warm || []).map((key) => warm(s, key)), ...Object.keys(s.idx).filter((key) => {
        const e = s.idx[key];
        return e.n === 1 && e.w * e.h * e.k * e.k * 4 < 12e5;
      }).map((key) => {
        const f = frame(s, s.idx[key], key, 0);
        f.pin = 1;
        return warm(s, key);
      })]);
    })().catch((e) => {
      s.p = null;
      throw e;
    });
  }
  const dec = (b, o, e) => createImageBitmap(new Blob([new Uint8Array(b, o, e - o)], { type: "image/webp" }));
  function drop(z) {
    const s = S[z];
    if (!s) return;
    if (z === cur) exit();
    s.dead = true;
    for (const m of [s.fr, s.tl]) for (const f of m.values()) f.bm && f.bm.close();
    for (const k in s.over) s.over[k] && s.over[k].close();
    delete S[z];
  }
  function pump(s) {
    while (s.run < 4 && (s.hot.length || s.q.length)) {
      const f = s.hot.length ? s.hot.pop() : s.q.shift();
      if (f.st !== 1) continue;
      f.st = 2;
      s.run++;
      dec(f.b, f.o, f.e).then((bm) => {
        s.run--;
        if (s.dead) return bm.close();
        f.bm = bm;
        f.st = 3;
        f.h = 0;
        f.sz = bm.width * bm.height * 4;
        if (f.tile) s.tbytes += f.sz;
        else s.bytes += f.sz;
        f.cb && f.cb.forEach((c) => c());
        f.cb = null;
        pump(s);
      }).catch(() => {
        s.run--;
        f.st = 0;
        f.cb && f.cb.forEach((c) => c());
        f.cb = null;
        pump(s);
      });
    }
  }
  function ask(s, m, id, make, first) {
    let f = m.get(id);
    if (!f) m.set(id, f = make());
    f.t = frameNo;
    if (f.st === 0) {
      f.st = 1;
      (first ? s.hot : s.q).push(f);
      f.h = first;
      pump(s);
    } else if (f.st === 1 && first && !f.h) {
      f.h = 1;
      s.hot.push(f);
    }
    return f;
  }
  function frame(s, e, key, i, first) {
    return ask(s, s.fr, key + "#" + i, () => ({ b: s.buf[s.z + "/" + e.f], o: e.o[i], e: e.o[i + 1], st: 0, bm: null, t: 0, big: big(e) }), first);
  }
  const big = (e) => e.big == null ? e.big = e.loop && e.n * e.w * e.h * e.k * e.k * 4 > 3e7 ? 1 : 0 : e.big;
  function warm(s, key, a = 0, b = 1e9) {
    const e = s.idx[key];
    if (!e) return Promise.resolve();
    const all = [];
    if (e.base) all.push(warm(s, e.base));
    for (let i = a; i < Math.min(e.n, b); i++) {
      const f = frame(s, e, key, i);
      if (f.st < 3) all.push(new Promise((r) => (f.cb = f.cb || []).push(r)));
    }
    return Promise.all(all);
  }
  function relax(s) {
    if (!s || s.dead) return;
    for (const [m, k] of [[s.fr, "bytes"], [s.tl, "tbytes"]]) for (const [id, f] of m) if (f.st === 3 && !f.pin) {
      f.bm.close();
      f.bm = null;
      f.st = 0;
      s[k] -= f.sz;
      m.delete(id);
    }
    for (const l of [s.q, s.hot]) for (const f of l) if (f.st === 1) {
      f.st = 0;
      f.h = 0;
    }
    s.q = [];
    s.hot = [];
    s.last.clear();
  }
  function sweep(s) {
    for (const [m, k, cap] of [[s.fr, "bytes", CAP.p], [s.tl, "tbytes", CAP.t]]) {
      if (k === "bytes") {
        for (const [id, f] of m) if (f.big && f.st === 3 && f.t < frameNo - 40) {
          f.bm.close();
          f.bm = null;
          f.st = 0;
          s.bytes -= f.sz;
          m.delete(id);
        }
      }
      if (s[k] <= cap) continue;
      const old = [...m.entries()].filter(([, f]) => f.st === 3 && !f.pin && f.t < frameNo - 3).sort((a, b) => a[1].t - b[1].t);
      for (const [id, f] of old) {
        if (s[k] <= cap * 0.85) break;
        let used = false;
        for (const l of s.last.values()) if (l.f === f && l.t > frameNo - 3) used = true;
        if (used) continue;
        f.bm.close();
        f.bm = null;
        f.st = 0;
        s[k] -= f.sz;
        m.delete(id);
      }
    }
    if (s.last.size > 200) {
      for (const [k, l] of s.last) if (l.t < frameNo - 200) s.last.delete(k);
    }
    if (s.hot.length > 90) {
      for (const f of s.hot.splice(0, s.hot.length - 60)) if (f.st === 1) {
        f.h = 0;
        if (f.cb) s.q.push(f);
        else f.st = 0;
      }
    }
    if (s.q.length > 420) {
      const keep = [];
      let cut = s.q.length - 300;
      for (const f of s.q) {
        if (f.st !== 1) continue;
        if (cut > 0 && !f.cb) {
          cut--;
          if (!f.h) f.st = 0;
          else keep.push(f);
        } else keep.push(f);
      }
      s.q = keep;
    }
  }
  function viewAt(cx, cy, z, d = def) {
    const w = VW / z, H = VH / z;
    const x = w >= d.W ? (d.W - w) / 2 : clamp(cx - w / 2, 0, d.W - w), y = H >= d.H ? (d.H - H) / 2 : clamp(cy - H / 2, 0, d.H - H);
    return { x, y, w, h: H, z };
  }
  function ground(g, set, v = A.view, s = S[cur], d = def) {
    const o = s.over[set], wait = [], whole = () => {
      g.imageSmoothingQuality = "high";
      g.drawImage(o, 0, 0, d.W, d.H);
    };
    if (v.z <= OVER) {
      if (g && o) whole();
      return Promise.resolve();
    }
    const [, nc, nr] = d.tiles, L = [];
    let miss = 0;
    const c0 = Math.max(0, Math.floor(v.x / TILE)), c1 = Math.min(nc - 1, Math.floor((v.x + v.w) / TILE)), r0 = Math.max(0, Math.floor(v.y / TILE)), r1 = Math.min(nr - 1, Math.floor((v.y + v.h) / TILE));
    const get = (r, c) => {
      const p = `${set}_${r}${c}.webp`;
      return ask(s, s.tl, p, () => ({ b: s.buf[p], o: 0, e: s.buf[p].byteLength, st: 0, bm: null, t: 0, tile: 1 }), true);
    };
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const f = get(r, c);
      if (f.bm) L.push([f, c, r]);
      else {
        miss++;
        if (!g) wait.push(new Promise((q) => (f.cb = f.cb || []).push(q)));
      }
    }
    if (g) {
      if (miss && o) whole();
      const T = g.getTransform(), k = T.a;
      for (const [f, c, r] of L) {
        const x = c * TILE, y = r * TILE, w = f.bm.width / 0.75, H = f.bm.height / 0.75;
        const a = Math.round(x * k + T.e), b = Math.round(y * k + T.f), a1 = Math.round((x + w) * k + T.e), b1 = Math.round((y + H) * k + T.f);
        if (T.b === 0 && k > 0) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(f.bm, a, b, a1 - a, b1 - b);
          g.setTransform(T);
        } else g.drawImage(f.bm, x, y, w + 1, H + 1);
      }
      const vx = Math.cos(h.dir), vy = Math.sin(h.dir), nx = Math.floor((v.x + v.w / 2 + vx * (v.w / 2 + 500)) / TILE), ny = Math.floor((v.y + v.h / 2 + vy * (v.h / 2 + 400)) / TILE);
      if (nx >= 0 && nx < nc && ny >= 0 && ny < nr) get(ny, nx);
    }
    return Promise.all(wait);
  }
  function mkA(z, sv) {
    const s = S[z];
    const a = {
      view: null,
      hero: h,
      sv,
      z,
      rev: 0,
      now: () => clock,
      tick: () => ticks,
      n: (key) => (s.idx[key] || { n: 0 }).n,
      has: (key) => !!s.idx[key],
      want(keys, i = 0, n = 1e9) {
        for (const k of [].concat(keys)) warm(s, k, i, i + n);
      },
      box: (key) => s.idx[key],
      setView(v) {
        a.view = v;
      },
      ground: (g, set) => {
        ground(g, set, a.view, s, def);
      },
      over(g, set) {
        const o = s.over[set];
        if (o) {
          g.imageSmoothingQuality = "high";
          g.drawImage(o, 0, 0, def.W, def.H);
        }
        return !!o;
      },
      groundWarm: (set, x, y, z2) => ground(null, set, viewAt(x, y, z2 || (def.zoom || 0.6) * E.zk), s, def),
      walkTo: (x, y) => goto(x, y),
      /* 画一格。o={dx,dy 整件挪,a 透明,rot,flip,s,px,py 绕哪转,id 同一样东西的记号,blend} */
      draw(g, key, i, o) {
        const e = s.idx[key];
        if (!e) {
          if (!a.miss) a.miss = {};
          a.miss[key] = 1;
          return false;
        }
        o = o || {};
        const al = o.a == null ? 1 : o.a;
        if (al <= 3e-3) return false;
        i = Math.floor(i);
        i = e.loop ? (i % e.n + e.n) % e.n : clamp(i, 0, e.n - 1);
        const dx = o.dx || 0, dy = o.dy || 0, v = a.view, id = o.id || key.split("/")[0] + "|" + Math.round(dx) + "|" + Math.round(dy);
        let x = e.x, y = e.y;
        if (e.at) [x, y] = e.at[i];
        const sc = o.s == null ? 1 : o.s, turned = o.rot || o.flip || sc !== 1, pad = turned ? Math.max(e.w, e.h) * Math.max(1, sc) : 0;
        if (v && !o.all && (x + dx > v.x + v.w + pad || y + dy > v.y + v.h + pad || x + dx + e.w < v.x - pad || y + dy + e.h < v.y - pad)) {
          if (e.loop && !big(e) && frameNo % 5 === 0 && x + dx < v.x + v.w + 420 && y + dy < v.y + v.h + 360 && x + dx + e.w > v.x - 420 && y + dy + e.h > v.y - 360) for (let k = 0; k < Math.min(e.n, 16); k++) frame(s, e, key, (i + k) % e.n);
          return false;
        }
        if (e.base) {
          a.draw(g, e.base, 0, Object.assign({}, o, { id: id + "~0" }));
          if (o.still) return true;
        }
        const ahead = e.n < 2 ? 0 : e.loop ? Math.min(e.n - 1, big(e) ? 6 : 14) : 9;
        const near = !e.loop || big(e) ? 3 : 0;
        for (let k = ahead; k > 0; k--) {
          const j = e.loop ? (i + k) % e.n : i + k;
          if (j < e.n) frame(s, e, key, j, k <= near);
        }
        let f = frame(s, e, key, i, true);
        let L = s.last.get(id);
        if (f.bm) {
          if (!L) s.last.set(id, L = {});
          L.f = f;
          L.e = e;
          L.x = x;
          L.y = y;
          L.t = frameNo;
        } else {
          a.late = (a.late || 0) + 1;
          a.lk = a.lk || {};
          a.lk[key] = (a.lk[key] || 0) + 1;
          if (L && L.f.bm && L.t > frameNo - 30) {
            f = L.f;
            x = L.x;
            y = L.y;
            L.t = frameNo;
            f.t = frameNo;
            const e2 = L.e;
            if (e2 !== e) return paint(g, f, e2, x, y, dx, dy, o, al, sc, turned);
          } else {
            for (let k = 1; k < 6; k++) {
              const q = s.fr.get(key + "#" + (e.loop ? (i - k + e.n) % e.n : Math.max(0, i - k)));
              if (q && q.bm) {
                f = q;
                break;
              }
            }
            if (!f.bm) return false;
          }
        }
        return paint(g, f, e, x, y, dx, dy, o, al, sc, turned);
      },
      play(key, o) {
        const p = Object.assign({ key, t0: ticks, n: a.n(key), z: 60 }, o || {});
        plays.push(p);
        a.want(key);
        return p;
      },
      stop(p) {
        plays = plays.filter((q) => q !== p);
      },
      sfx(p, vol = 1, x, y) {
        if (!p) return;
        if (x != null) vol *= clamp(1.35 - dist(x, y, h.x, h.y) / 1500, 0, 1);
        if (vol > 0.02 && E.host.sfx) E.host.sfx(url(p.includes("/") ? p : `${z}/snd/${p}.mp3`), vol);
      },
      move(pts, ms, o) {
        return new Promise((ok) => {
          let q = [[h.x, h.y], ...pts], len = [0];
          for (let i = 1; i < q.length; i++) len.push(len[i - 1] + dist(...q[i - 1], ...q[i]));
          act = Object.assign({ q, len, ms: Math.max(1, ms), t: 0, done: ok }, o || {});
          path = null;
        });
      },
      hop(o) {
        path = null;
        return a.move([o.to], o.ms || 450, { arc: o.arc || 0, slide: o.slide }).then(() => o.then && o.then());
      },
      lock(v) {
        locks = v ? 1 : 0;
        if (v) {
          path = null;
          h.moving = false;
        }
      },
      busy: () => !!(locks || act),
      stopWalk() {
        path = null;
        h.moving = false;
      },
      shake(p, ms) {
        shakeP = p;
        shakeT = shakeD = ms / 1e3;
        E.host.shake && E.host.shake(p, ms);
      },
      pearl: (id) => E.host.pearl && E.host.pearl(id),
      toast: (t) => E.host.toast && E.host.toast(t),
      say: (w, t) => Promise.resolve(E.host.say && E.host.say(w, t)),
      solve: () => Promise.resolve(E.host.solve && E.host.solve(BIT[z])),
      fight: (id) => {
        const p = Promise.resolve(E.host.fight ? E.host.fight(id) : true);
        let on = true;
        setTimeout(() => on && relax(s), 900);
        return p.then((w) => {
          on = false;
          return w;
        });
      },
      leave: () => E.host.leave && E.host.leave(),
      home() {
        place(...def.start);
      },
      place
    };
    return a;
  }
  function paint(g, f, e, x, y, dx, dy, o, al, sc, turned) {
    const ga = g.globalAlpha, gc = g.globalCompositeOperation;
    g.globalAlpha = ga * al;
    if (o.blend) g.globalCompositeOperation = o.blend;
    if (turned) {
      const px = o.px == null ? x + e.w / 2 : o.px, py = o.py == null ? y + e.h / 2 : o.py;
      g.save();
      g.translate(px + dx, py + dy);
      if (o.rot) g.rotate(o.rot);
      g.scale(o.flip ? -sc : sc, sc);
      g.drawImage(f.bm, x - px, y - py, e.w, e.h);
      g.restore();
    } else g.drawImage(f.bm, x + dx, y + dy, e.w, e.h);
    g.globalAlpha = ga;
    g.globalCompositeOperation = gc;
    return true;
  }
  function place(x, y, dir) {
    h.x = x;
    h.y = y;
    if (dir != null) h.dir = dir;
    h.moving = false;
    h.lift = 0;
    act = null;
    path = null;
    cam.set = false;
  }
  const inB = (x, y) => x > 4 && y > 4 && x < def.W - 4 && y < def.H - 4;
  const free = (x, y) => inB(x, y) && mod.free(x, y);
  function clear(ax, ay, bx, by) {
    const n = Math.ceil(dist(ax, ay, bx, by) / 14) || 1;
    for (let i = 1; i <= n; i++) if (!free(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false;
    return true;
  }
  function route(ax, ay, bx, by) {
    if (free(bx, by) && clear(ax, ay, bx, by)) return [[bx, by]];
    const C = 40, nc = Math.ceil(def.W / C), nr = Math.ceil(def.H / C), N = nc * nr, G = new Float32Array(N).fill(1e9), P = new Int32Array(N).fill(-1), F = new Int8Array(N), D = new Uint8Array(N);
    const px = (i) => (i % nc + 0.5) * C, py = (i) => (Math.floor(i / nc) + 0.5) * C, ok = (i) => F[i] || (F[i] = free(px(i), py(i)) ? 1 : -1);
    const hs = (i) => Math.hypot(px(i) - bx, py(i) - by), heap = [];
    const push = (i, f) => {
      let k = heap.length;
      heap.push([f, i]);
      while (k) {
        const p = k - 1 >> 1;
        if (heap[p][0] <= heap[k][0]) break;
        [heap[p], heap[k]] = [heap[k], heap[p]];
        k = p;
      }
    };
    const pop = () => {
      const t = heap[0], l = heap.pop();
      if (heap.length) {
        heap[0] = l;
        let k = 0;
        for (; ; ) {
          let c = 2 * k + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[k][0] <= heap[c][0]) break;
          [heap[c], heap[k]] = [heap[k], heap[c]];
          k = c;
        }
      }
      return t[1];
    };
    const c0 = Math.floor(ax / C), r0 = Math.floor(ay / C);
    let best = -1, bh = dist(ax, ay, bx, by) - 12;
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
      const x2 = c0 + c, y2 = r0 + r, i = y2 * nc + x2;
      if (x2 < 0 || y2 < 0 || x2 >= nc || y2 >= nr || ok(i) < 0 || !clear(ax, ay, px(i), py(i))) continue;
      G[i] = dist(ax, ay, px(i), py(i));
      push(i, G[i] + hs(i));
    }
    const goal = Math.floor(by / C) * nc + Math.floor(bx / C);
    while (heap.length) {
      const i = pop();
      if (D[i]) continue;
      D[i] = 1;
      const e = hs(i);
      if (e < bh) {
        bh = e;
        best = i;
      }
      if (i === goal) {
        best = i;
        break;
      }
      const c = i % nc, r = Math.floor(i / nc);
      for (let k = 0; k < 8; k++) {
        const dc = [1, -1, 0, 0, 1, 1, -1, -1][k], dr = [0, 0, 1, -1, 1, -1, 1, -1][k], c2 = c + dc, r2 = r + dr, j = r2 * nc + c2;
        if (c2 < 0 || r2 < 0 || c2 >= nc || r2 >= nr || D[j] || ok(j) < 0) continue;
        if (k > 3 && (ok(r * nc + c2) < 0 || ok(r2 * nc + c) < 0)) continue;
        const q = G[i] + (k > 3 ? 56.6 : 40);
        if (q < G[j]) {
          G[j] = q;
          P[j] = i;
          push(j, q + hs(j));
        }
      }
    }
    if (best < 0) return [];
    let pts = [];
    for (let i = best; i >= 0; i = P[i]) pts.push([px(i), py(i)]);
    pts.reverse();
    if (free(bx, by)) {
      const l = pts[pts.length - 1];
      if (clear(...l, bx, by)) pts.push([bx, by]);
    }
    const out = [];
    let x = ax, y = ay;
    for (let i = 0; i < pts.length; ) {
      let j = i;
      for (let k = Math.min(pts.length - 1, i + 40); k > i; k--) if (clear(x, y, ...pts[k])) {
        j = k;
        break;
      }
      out.push(pts[j]);
      [x, y] = pts[j];
      i = j + 1;
    }
    return out;
  }
  function goto(x, y, src = "tap") {
    let q = mod.aim ? mod.aim(x, y, h, src) : [x, y];
    if (!q || act || locks) {
      path = null;
      return;
    }
    let then = null;
    if (!Array.isArray(q)) {
      then = q.then;
      q = q.to;
      if (!q) {
        path = null;
        then && then();
        return;
      }
    }
    const pts = route(h.x, h.y, q[0], q[1]);
    path = { pts, then, want: q, stuck: 0 };
    if (!pts.length) arrive();
  }
  function arrive() {
    const p = path;
    path = null;
    h.moving = false;
    if (p && p.then && !act && !locks) p.then();
  }
  function step(dx, dy, d) {
    let gone = 0;
    while (d > 0.01) {
      const s = Math.min(6, d);
      d -= s;
      const a0 = Math.atan2(dy, dx);
      let ok = false;
      for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) {
        const a = a0 + t, c = Math.cos(t), nx = h.x + Math.cos(a) * s * c, ny = h.y + Math.sin(a) * s * c;
        if (free(nx, ny)) {
          h.x = nx;
          h.y = ny;
          gone += s * c;
          ok = true;
          break;
        }
      }
      if (!ok) break;
    }
    return gone;
  }
  const turn = (dx, dy) => {
    h.dir = Math.atan2(dy, dx);
  };
  let holdT = 0, hopAsk = 0;
  function tryHop(dx, dy) {
    if (!mod.hop || act || locks) return false;
    const r = mod.hop(h, dx, dy);
    if (!r) return false;
    A.hop(r);
    return true;
  }
  function walk(dt, inp) {
    if (act) {
      const a = act;
      a.t += dt * 1e3;
      const k0 = clamp(a.t / a.ms, 0, 1), k = a.slide ? 1 - (1 - k0) ** 2 : a.arc ? k0 * k0 * (3 - 2 * k0) : k0, L = a.len[a.len.length - 1] * k;
      let i = 1;
      while (i < a.q.length - 1 && a.len[i] < L) i++;
      const p = a.q[i - 1], q = a.q[i], u = a.len[i] > a.len[i - 1] ? (L - a.len[i - 1]) / (a.len[i] - a.len[i - 1]) : 1, ox = h.x, oy = h.y;
      h.x = p[0] + (q[0] - p[0]) * u;
      h.y = p[1] + (q[1] - p[1]) * u;
      h.lift = (a.arc || 0) * 4 * k0 * (1 - k0);
      const m = dist(h.x, h.y, ox, oy);
      h.moving = !a.slide && m > 0.01;
      if (h.moving) h.travel += m;
      if (!a.slide && m > 0.5 && !a.face) turn(q[0] - p[0], q[1] - p[1]);
      if (a.face != null) h.dir = a.face;
      if (k0 >= 1) {
        h.lift = 0;
        act = null;
        h.moving = false;
        a.done();
      }
      return;
    }
    if (locks || inp.free === false) {
      path = null;
      h.moving = false;
      return;
    }
    if (inp.tap) {
      const [x, y] = toWorld(...inp.tap);
      holdT = 0.35;
      goto(x, y);
      if (act || locks) return;
    } else if (inp.hold) {
      holdT -= dt;
      if (holdT <= 0) {
        holdT = 0.18;
        const [x, y] = toWorld(...inp.hold);
        if (dist(x, y, h.x, h.y) > 70) goto(x, y, "hold");
        if (act || locks) return;
      }
    }
    const sp = (def.speed || E.speed) * dt, v = inp.vec;
    if (v && (v[0] || v[1])) {
      path = null;
      const l = Math.hypot(...v), dx = v[0] / l, dy = v[1] / l;
      turn(dx, dy);
      const m = step(dx, dy, sp * Math.min(1, l));
      h.travel += m;
      h.moving = m > 0.2;
      if (m < sp * 0.45) {
        hopAsk += dt;
        if (hopAsk > 0.06) {
          hopAsk = 0;
          tryHop(dx, dy);
        }
      } else hopAsk = 0;
      return;
    }
    hopAsk = 0;
    if (path) {
      let left = sp;
      while (path && left > 0.01) {
        const q = path.pts[0];
        if (!q) {
          arrive();
          break;
        }
        const dx = q[0] - h.x, dy = q[1] - h.y, d = Math.hypot(dx, dy);
        if (d < 1) {
          path.pts.shift();
          if (!path.pts.length) arrive();
          continue;
        }
        turn(dx, dy);
        const w = Math.min(d, left), m = step(dx, dy, w);
        h.travel += m;
        left -= w;
        h.moving = true;
        if (m < w * 0.4) {
          path.stuck++;
          if (path.stuck === 4) {
            const p = path;
            path.pts = route(h.x, h.y, ...p.want);
            if (!path.pts.length) arrive();
          } else if (path.stuck > 12) {
            if (!tryHop(dx / d, dy / d)) arrive();
          }
          break;
        } else if (w >= d) {
          path.stuck = 0;
        }
      }
      if (!path) h.moving = h.moving && !!act;
    } else h.moving = false;
  }
  function toWorld(sx, sy) {
    if (mod.pick) {
      const p = mod.pick(sx, sy);
      if (p) return p;
    }
    const v = A.view || viewAt(h.x, h.y, cam.z);
    return [v.x + sx / v.z, v.y + sy / v.z];
  }
  function enter(z, sv, at) {
    exit();
    def = M[z];
    cur = z;
    const s = store(z);
    dead = false;
    clock = 0;
    ticks = 0;
    tickAcc = 0;
    plays = [];
    locks = 0;
    err = null;
    shakeT = 0;
    if (!s.over[def.tiles[0]]) {
      load(z);
    }
    A = mkA(z, sv);
    const p = at || def.start;
    h.alpha = 1;
    h.travel = 0;
    place(p[0], p[1], def.dir == null ? -Math.PI / 2 : def.dir);
    mod = def.make(A, sv || {});
    if (at && !free(...at) && !(mod.okAt && mod.okAt(...at))) place(...def.start);
    look(0);
    return mod;
  }
  function exit() {
    act = null;
    path = null;
    mod = null;
    plays = [];
    if (cur) for (const l of [S[cur]]) l && l.last.clear();
    cur = null;
  }
  function damp(k, x, to, T, dt) {
    if (dt <= 0) return x;
    const w = 2 / T, q = w * dt, e = 1 / (1 + q + 0.48 * q * q + 0.235 * q * q * q), d = x - to, t = ((cam[k] || 0) + w * d) * dt;
    cam[k] = ((cam[k] || 0) - w * t) * e;
    return to + (d + t) * e;
  }
  function look(dt) {
    let c = mod.cam && mod.cam(h), base = (def.zoom || 0.6) * E.zk;
    const free0 = !c;
    if (!c) c = [h.x, h.y - 70, base];
    if (!cam.set || c[3]) {
      cam.x = c[0];
      cam.y = c[1];
      cam.z = c[2];
      cam.vx = cam.vy = cam.vz = 0;
      cam.hold = 0;
      cam.set = true;
    } else {
      if (!free0) cam.hold = 1;
      else if (cam.hold > 0) cam.hold = Math.max(0, cam.hold - dt * 0.9);
      const v = viewAt(c[0], c[1], c[2]), T = free0 ? 0.13 + 0.2 * (cam.hold || 0) : 0.33;
      cam.x = damp("vx", cam.x, v.x + v.w / 2, T, dt);
      cam.y = damp("vy", cam.y, v.y + v.h / 2, T, dt);
      cam.z = Math.exp(damp("vz", Math.log(cam.z), Math.log(c[2]), T, dt));
      if (Math.abs(cam.z - c[2]) < 3e-4 && Math.abs(cam.vz) < 2e-3) {
        cam.z = c[2];
        cam.vz = 0;
      }
    }
    A.view = viewAt(cam.x, cam.y, cam.z);
  }
  function update(dt, inp) {
    if (!mod) return;
    dt = clamp(dt, 0, 0.1);
    inp = inp || {};
    walk(dt, inp);
    if (!mod) return;
    clock += dt;
    tickAcc += dt * 24;
    let n = 0;
    while (tickAcc >= 1 && n++ < 3) {
      tickAcc -= 1;
      ticks++;
      mod.tick(h);
      if (!mod) return;
      for (const p of plays.slice()) if (ticks - p.t0 >= p.n) {
        if (!p.keep) plays = plays.filter((q) => q !== p);
        if (!p.fin) {
          p.fin = 1;
          p.then && p.then();
          if (!mod) return;
        }
      }
    }
    if (tickAcc >= 1) tickAcc = 0;
    if (shakeT > 0) shakeT -= dt;
    look(dt);
  }
  const pic = { im: null };
  {
    const im = new Image();
    im.onload = () => pic.im = im;
    im.src = new URL("../r1804/a/ye.webp", BASE).href;
  }
  const ROW = [2, 1, 0, 1, 2, 3, 4, 3], U = 0.75, STR = 135 / 8 * 1.35;
  h.stride = 1.35;
  function man(g, q, bare) {
    if (!pic.im) return;
    const o = (Math.round((q.dir == null ? Math.PI / 2 : q.dir) * 4 / Math.PI) % 8 + 8) % 8, f = q.moving ? Math.floor(Math.abs((q.travel || 0) / STR)) % 8 : 8;
    g.save();
    g.globalAlpha *= q.alpha == null ? 1 : q.alpha;
    g.translate(q.x, q.y);
    if (!bare && !q.noShade) shade(g, 1 - (q.lift || 0) / 160);
    g.translate(0, -(q.lift || 0));
    g.imageSmoothingQuality = "high";
    if (o === 0 || o === 1 || o === 7) g.scale(-1, 1);
    g.drawImage(pic.im, 224 * f, 240 * ROW[o], 224, 240, -112 * U, -232 * U, 224 * U, 240 * U);
    g.restore();
  }
  function shade(g, k) {
    g.save();
    g.scale(1, 0.32);
    const r = g.createRadialGradient(0, 0, 4, 0, 0, 56);
    r.addColorStop(0, `rgba(8,4,10,${0.55 * k})`);
    r.addColorStop(0.6, `rgba(8,4,10,${0.28 * k})`);
    r.addColorStop(1, "rgba(8,4,10,0)");
    g.fillStyle = r;
    g.beginPath();
    g.arc(0, 0, 56, 0, 7);
    g.fill();
    g.restore();
  }
  E.man = man;
  E.heroFrame = (q = h) => {
    const o = (Math.round(q.dir * 4 / Math.PI) % 8 + 8) % 8;
    return { row: ROW[o], flip: o === 0 || o === 1 || o === 7, f: q.moving ? Math.floor(Math.abs((q.travel || 0) / STR)) : -1 };
  };
  function heroDraw(g) {
    const o = mod.hero && mod.hero(h), y = h.y;
    g.save();
    if (o) {
      if (o.a != null) g.globalAlpha *= o.a;
      if (o.dy) g.translate(0, o.dy);
    }
    if (E.host.hero) {
      if (h.lift) {
        g.translate(0, -h.lift);
      }
      E.host.hero(g, h);
    } else man(g, h);
    g.restore();
    h.y = y;
  }
  function world(g, v, jx = 0, jy = 0) {
    const T = g.getTransform(), k = T.a * v.z;
    g.setTransform(k, 0, 0, k, Math.round(T.e - v.x * k + jx * T.a), Math.round(T.f - v.y * k + jy * T.a));
  }
  E.world = world;
  function scene(g, t) {
    const L = mod.layers(t) || [];
    L.push([100, heroDraw]);
    for (const p of plays) L.push([p.z, (q) => A.draw(q, p.key, p.fin && p.keep ? p.n - 1 : ticks - p.t0, p)]);
    L.forEach((l, i) => {
      l[2] = i;
    });
    L.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    for (const l of L) l[1](g, t);
  }
  function render(g) {
    if (!mod) return;
    frameNo++;
    const s = S[cur], t = clock;
    g.save();
    g.fillStyle = "#05030a";
    g.fillRect(0, 0, VW, VH);
    g.beginPath();
    g.rect(0, 0, VW, VH);
    g.clip();
    let jx = 0, jy = 0;
    if (shakeT > 0) {
      const k = shakeP * shakeT / shakeD;
      jx = Math.sin(clock * 91) * k;
      jy = Math.cos(clock * 77) * k;
    }
    if (!(mod.paint && mod.paint(g, A.view, t, heroDraw, { world, scene, jx, jy }))) {
      g.save();
      world(g, A.view, jx, jy);
      g.imageSmoothingEnabled = true;
      ground(g, mod.base ? mod.base() : def.tiles[0], A.view, s, def);
      scene(g, t);
      g.restore();
    }
    if (mod.overlay) {
      g.save();
      mod.overlay(g, t);
      g.restore();
    }
    g.restore();
    sweep(s);
  }
  E.load = load;
  E.progress = (z) => S[z] ? Math.min(1, S[z].got / S[z].all) : 0;
  E.drop = drop;
  E.enter = enter;
  E.CAP = CAP;
  E.exit = exit;
  E.relax = () => relax(S[cur]);
  E.update = update;
  E.render = render;
  E.route = route;
  E.viewAt = viewAt;
  E.place = place;
  E.stat = () => {
    const s = S[cur];
    return s ? { parts: Math.round(s.bytes / 1e6), tiles: Math.round(s.tbytes / 1e6), wait: s.q.length + s.hot.length, late: A.late || 0, miss: A.miss, lk: A.lk } : null;
  };
})(window);
