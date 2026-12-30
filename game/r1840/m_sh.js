(function(root) {
  "use strict";
  const M = root.R1840M = root.R1840M || {};
  const T = {
    r0: { c: [4016, 2550], z: 40, k: "red", art: "r0", crack: [3935, 2598], ph: 0 },
    i0: { c: [2400, 3024], z: 43, k: "ice", art: "i0", ph: 5 },
    r1: { c: [2400, 2122], z: 38, k: "red", art: "r1", ph: 0 },
    i1: { c: [2133, 2002], z: 37, k: "ice", art: "i1", ph: 0 },
    rx: { c: [2410, 1985], z: 37, k: "red", art: "r1", ph: 8 },
    r2: { c: [2040, 1854], z: 36, k: "red", art: "r1", ph: 25 },
    i2: { c: [2290, 1780], z: 36, k: "ice", art: "i1", ph: 11 },
    r3: { c: [2480, 1680], z: 35, k: "red", art: "r1", ph: 17 },
    in: { c: [2300, 1558], z: 34, k: "ice", art: "i1", ph: 22 },
    if: { c: [2752, 1534], z: 34, k: "ice", art: "i1", ph: 30 },
    r4: { c: [2485, 1416], z: 33, k: "red", art: "r1", ph: 30 }
  };
  const C0 = { r1: [2400, 2122], i1: [2133, 2002], r0: [4016, 2550], i0: [2400, 3024] };
  for (const id in T) {
    const t = T[id], o = C0[t.art];
    t.dx = t.c[0] - o[0];
    t.dy = t.c[1] - o[1];
    if (t.k === "red" && !t.crack) t.crack = [t.c[0] + 81, t.c[1] + 37];
  }
  const EDGE = { D: [2400, 2258], G: [2422, 1273] };
  const ADJ = { D: ["r1"], r1: ["D", "i1", "rx"], rx: ["r1"], i1: ["r1", "r2"], r2: ["i1", "i2"], i2: ["r2", "r3"], r3: ["i2", "in", "if"], in: ["r3", "r4"], if: ["r3", "r4"], r4: ["in", "if", "G"], G: ["r4"] };
  const at = (n) => EDGE[n] || T[n].c;
  const el = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2;
  const inD = (x, y) => el(x, y, 2400, 2550, 488, 333) <= 1;
  const inG = (x, y) => el(x, y, 2400, 1020, 399, 268) <= 1 && el(x, y, 2400, 944, 290, 140) > 1;
  function land(x, y) {
    if (inD(x, y)) return true;
    if (x >= 2784 && x <= 4796 && y >= 2430 && y <= 2676) {
      const nar = (cx, hw) => Math.max(0, Math.min(1, (Math.abs(x - cx) - hw) / 90));
      const k = Math.min(nar(4385, 96), nar(4016, 78));
      return y >= 2430 + (1 - k) * 78 && y <= 2676 - (1 - k) * 82;
    }
    if (x >= 1004 && x <= 2030 && y >= 2430 && y <= 2672) return true;
    if (el(x, y, 1004, 2551, 145, 121) <= 1) return true;
    if (x >= 2246 && x <= 2554 && y >= 2700 && y <= 3830) return true;
    return el(x, y, 2400, 4078, 399, 268) <= 1 && el(x, y, 2400, 4098, 290, 149) > 1;
  }
  const bridge = (x, y) => x >= 2226 && x <= 2578 && y >= 1230 && y <= 2300;
  M.sh = {
    W: 4800,
    H: 5100,
    start: [4640, 2550],
    dir: Math.PI,
    zoom: 0.6,
    tiles: ["sh/g", 4, 5],
    more: ["sh/h"],
    packs: ["sh/idx.json"],
    warm: ["pud/a", "pud/b", "r0/a", "wet/a", "fw/b"],
    make(A, sv) {
      sv.cool = sv.cool || {};
      sv.melt = sv.melt || {};
      let node = "D", shoe = "", anim = {}, plan = [], wait = 0, tr = -1, trB = 0, foot = [], side = 1, last = null, safe = [2900, 2550], inPud = false, inI0 = false, armed = false, gone = false, stage = "", camT = 0, camA = null, warned = {}, orbT = 0, still = 0, fighting = false, fxs = [], tide = 0;
      const h = A.hero, now = () => A.tick(), done = (id) => T[id].k === "red" ? !!sv.cool[id] : !!sv.melt[id];
      const say1 = (k, s) => {
        if (warned[k]) return;
        warned[k] = 1;
        A.toast(s);
      };
      const go = (id, st) => {
        anim[id] = { st, t: now() };
      };
      const age = (id) => anim[id] ? now() - anim[id].t : 1e9;
      const later = (n, fn) => fxs.push([now() + n, fn]);
      const fx = (key, z, o) => A.play(key, Object.assign({ z }, o || {}));
      const swapped = () => !!sv.open && tr < 0;
      function burn(id, back) {
        A.lock(true);
        go(id, "x");
        A.sfx(T[id].art + "_x", 0.9);
        later(5, () => A.move([back.p], 420, { slide: true }).then(() => {
          node = back.n;
          A.lock(false);
          wait = 14;
          plan = [];
          say1("burn", "烫！鞋上还沾着火，得先沾点水再来");
          if (id === "r1" && !sv.star && !sv.melt.i0) {
            later(5, () => {
              sv.star = 1;
              A.sfx("star_b", 0.9);
              star = now();
            });
          }
        }));
      }
      function slip(id, back) {
        A.lock(true);
        go(id, "y");
        A.sfx(T[id].art + "_y", 0.9);
        later(4, () => A.move([back.p], 460, { slide: true }).then(() => {
          node = back.n;
          A.lock(false);
          wait = 14;
          plan = [];
          say1("slip", back.n !== "D" && T[back.n].k === "red" ? "鞋是湿的，站不住冰。脚下黑石边那道火缝还红着，点它一下" : "鞋是湿的，站不住冰，得让鞋底带上火");
        }));
      }
      function stepOn(id, back) {
        const t = T[id];
        if (done(id)) return true;
        if (t.k === "red") {
          if (shoe !== "w") {
            burn(id, back);
            return false;
          }
          A.lock(true);
          go(id, "b");
          A.sfx(t.art + "_b", 0.9);
          later(7, () => {
            shoe = "f";
            sv.cool[id] = 1;
          });
          later(12, () => A.lock(false));
          return true;
        }
        if (shoe !== "f") {
          slip(id, back);
          return false;
        }
        A.lock(true);
        go(id, "b");
        A.sfx(t.art + "_b", 0.9);
        if (id === "i0") {
          wheel();
          return true;
        }
        later(9, () => {
          shoe = "w";
          sv.melt[id] = 1;
        });
        if (id === "if" && !sv.orb) {
          later(6, () => {
            sv.orb = 1;
            orbT = now();
            A.sfx("orb_b", 1);
          });
          later(30, take);
          later(44, () => A.lock(false));
        } else later(12, () => A.lock(false));
        return true;
      }
      function take() {
        if (sv.orb !== 1) return;
        sv.orb = 2;
        plan = [];
        A.sfx("orb_u", 1);
        fx("orb/u", 101);
        later(11, () => {
          sv.got = 1;
          A.pearl("shui");
        });
      }
      let star = -1e9, wh = -1e9;
      function wheel() {
        sv.melt.i0 = 1;
        plan = [];
        camT = 1;
        const t0 = now();
        wh = t0;
        A.want(["vein/b", "shl/b", "whl/b", "whl/c", "spl/b"]);
        later(6, () => {
          fx("vein/b", 49);
          A.sfx("vein_b", 0.4);
        });
        later(20, () => {
          go("shl", "b");
          A.sfx("shl_b", 0.8);
          A.shake(5, 260);
        });
        later(24, () => {
          sv.whl = 1;
          go("whl", "b");
          A.sfx("whl_b", 0.8);
        });
        later(36, () => {
          fx("spl/b", 108);
          A.sfx("spl_b", 0.8);
        });
        later(50, () => {
          shoe = "w";
          A.lock(false);
          camT = 0;
        });
      }
      function splash() {
        fx("spl/b", 108);
        A.sfx("spl_b", 0.8);
        later(15, () => {
          shoe = "w";
        });
      }
      function ignite(id) {
        if (!sv.cool[id] || shoe === "f" || T[id] && age(id) < 12) return;
        A.lock(true);
        go(id, "z");
        A.sfx(T[id].art + "_z", 0.9);
        later(7, () => {
          shoe = "f";
        });
        later(12, () => A.lock(false));
      }
      function jump(to) {
        const from = node, p0 = from === "D" || from === "G" ? [h.x, h.y] : T[from].c, p1 = at(to), d = Math.hypot(p1[0] - h.x, p1[1] - h.y);
        const back = { n: from, p: from === "D" ? EDGE.D : from === "G" ? EDGE.G : p0 };
        A.want([].concat(...(ADJ[to] || []).filter((n) => T[n] && !done(n)).map((n) => [T[n].art + "/b", T[n].art + (T[n].k === "red" ? "/x" : "/y")])), 0, 9);
        return { to: p1, ms: 230 + d * 1.35, arc: 30, then() {
          node = to;
          if (T[to]) {
            const was = done(to);
            if (!stepOn(to, back)) return;
            if (!was) plan = [];
          }
          next();
        } };
      }
      function next() {
        if (!plan.length) {
          if (plan.end) {
            const e = plan.end;
            plan = [];
            A.walkTo(...e);
          }
          return;
        }
        const p = plan;
        const n = p.shift();
        if (!ADJ[node].includes(n)) {
          plan = [];
          return;
        }
        A.hop(jump(n));
      }
      function pathTo(goal) {
        const prev = { [node]: null }, q = [node];
        for (const n of q) {
          if (n === goal) break;
          if (n !== node && T[n] && !done(n)) continue;
          for (const m of ADJ[n]) if (!(m in prev)) {
            prev[m] = n;
            q.push(m);
          }
        }
        if (!(goal in prev)) return null;
        const r = [];
        for (let n = goal; n !== node; n = prev[n]) r.unshift(n);
        return r;
      }
      const stoneAt = (x, y) => {
        let b = null, bd = 1.25;
        for (const id in T) {
          if (id === "r0" || id === "i0") continue;
          const d = el(x, y, T[id].c[0], T[id].c[1] - 6, 128, 62);
          if (d < bd) {
            bd = d;
            b = id;
          }
        }
        return b;
      };
      function free(x, y) {
        if (sv.open) return land(x, y) || inG(x, y) || bridge(x, y);
        if (node === "D") return land(x, y);
        if (node === "G") return inG(x, y);
        const c = T[node].c;
        return el(x, y, c[0], c[1], 92, 26) <= 1;
      }
      function aim(x, y, _, src) {
        plan = [];
        if (wait > 0 && src === "hold") return null;
        if (sv.open) return [x, y];
        if (T[node] && sv.cool[node] && shoe !== "f" && (Math.hypot(x - T[node].crack[0], y - T[node].crack[1]) < 95 || stoneAt(x, y) === node)) return { to: null, then: () => ignite(node) };
        if (node === "D" && sv.cool.r0 && shoe !== "f" && Math.hypot(x - T.r0.crack[0], y - T.r0.crack[1]) < 60) return { to: [3990, 2560], then: () => {
          if (Math.hypot(h.x - 3990, h.y - 2560) < 60) ignite("r0");
        } };
        const s = stoneAt(x, y), goal = s || (land(x, y) ? "D" : inG(x, y) ? "G" : null);
        if (goal && goal === node) return node === "D" || node === "G" ? [x, y] : null;
        if (goal) {
          const r = pathTo(goal);
          if (!r) return node === "D" ? [x, y] : null;
          const run = () => {
            plan = r;
            plan.end = goal === "D" || goal === "G" ? [x, y] : null;
            next();
          };
          if (node === "D" || node === "G") {
            const e = EDGE[node];
            return { to: e, then: () => {
              if (Math.hypot(h.x - e[0], h.y - e[1]) < 40) run();
            } };
          }
          return { to: null, then: run };
        }
        if (node === "D") return [x, y];
        const o = pick(x - h.x, y - h.y, 0.5);
        return o ? { to: null, then: () => A.hop(jump(o)) } : node === "G" ? [x, y] : null;
      }
      function pick(dx, dy, min) {
        const l = Math.hypot(dx, dy) || 1;
        let b = null, bd = min;
        for (const n of ADJ[node]) {
          const c = at(n), ex = c[0] - h.x, ey = c[1] - h.y, d = (ex * dx + ey * dy) / l / (Math.hypot(ex, ey) || 1);
          if (d > bd) {
            bd = d;
            b = n;
          }
        }
        return b;
      }
      function hop(_, dx, dy) {
        if (sv.open || wait > 0) return null;
        plan = [];
        if (node === "D" || node === "G") {
          const e = EDGE[node];
          if (Math.abs(h.x - e[0]) > 130 || Math.abs(h.y - e[1]) > 70) return null;
          const n2 = pick(dx, dy, 0.35);
          return n2 ? jump(n2) : null;
        }
        const n = pick(dx, dy, 0.45);
        return n ? jump(n) : null;
      }
      function breakGate() {
        A.lock(true);
        plan = [];
        A.stopWalk();
        A.want(["gate/b", "brk/b"]);
        A.want(["mask/b", "tide/b"], 0, 12);
        A.move([[2400, 1096]], 60 + Math.hypot(h.x - 2400, h.y - 1096) * 3).then(() => {
          h.dir = -Math.PI / 2;
          A.lock(true);
          later(3, () => {
            tr = 0;
            trB = now();
            if (!sv.gate) {
              sv.gate = 1;
              go("gate", "b");
              A.sfx("gate_b", 1);
            }
            fx("brk/b", 72);
            A.sfx("brk_b", 0.58);
            A.sfx("mask_b", 0.66);
            A.sfx("dl_b", 0.48);
            A.sfx("dr_b", 0.42);
            A.sfx("wu_b", 0.15);
            A.sfx("wd_b", 0.14);
            A.shake(6, 500);
            A.groundWarm("sh/h", h.x, h.y - 70);
          });
        });
      }
      function swapDone() {
        tr = -1;
        sv.open = 1;
        sv.gate = 1;
        delete sv.redo;
        anim = {};
        stage = "hold";
        later(14, () => {
          stage = "";
        });
        later(34, () => {
          A.lock(false);
          if (!sv.won) say1("back", "火闸开了，两池换了位。走黑桥回双凤台");
        });
      }
      function gather() {
        fighting = true;
        A.lock(true);
        stage = "fight";
        A.stopWalk();
        A.want(["mist/b", "flame/b"]);
        const X = 2400, Y = 2640;
        A.move([[X, Y]], 80 + Math.hypot(h.x - X, h.y - Y) * 2.8).then(() => {
          later(3, () => {
            h.dir = Math.PI * 0.75;
            A.sfx("mist_b", 1);
            fx("mist/b", 107);
          });
          later(14, () => {
            h.dir = -Math.PI / 3;
            A.sfx("flame_b", 1);
            fx("flame/b", 107);
          });
          later(32, async () => {
            const w = await A.fight("sl");
            stage = "";
            A.lock(false);
            fighting = false;
            armed2 = false;
            if (w) {
              sv.won = 1;
              await A.solve();
              sv.sol = 1;
              if ((sv.orb || 0) < 2) setTimeout(() => A.toast("远处那块冰里好像还冻着东西。到双凤台正中站一会儿，水火还能换回来"), 1200);
            } else {
              node = "D";
              A.home();
              h.dir = Math.PI;
              armed = false;
            }
          });
        });
      }
      let armed2 = true;
      function redo() {
        sv.redo = 1;
        delete sv.open;
        node = "D";
        A.lock(true);
        stage = "wide";
        A.want(["mask/b", "tide/b"], 48, 12);
        later(8, () => {
          tide = 1;
          trB = now();
          A.sfx("mask_b", 0.66);
          A.sfx("wu_b", 0.2);
        });
      }
      function tick() {
        if (gone) return;
        const n = now();
        for (let i = 0; i < fxs.length; i++) if (fxs[i][0] <= n) {
          const f = fxs.splice(i--, 1)[0];
          f[1]();
        }
        if (wait > 0) wait--;
        const m = last ? Math.hypot(h.x - last[0], h.y - last[1]) : 99;
        if (h.moving && shoe && !A.hero.lift && m > 46) {
          side = -side;
          const a = h.dir + Math.PI / 2;
          foot.push({ x: h.x + Math.cos(a) * 11 * side, y: h.y + Math.sin(a) * 7 * side, r: a, f: side < 0, k: shoe === "w" ? "fw/b" : "ff/b", t: n });
          if (foot.length > 14) foot.shift();
          last = [h.x, h.y];
          if (side > 0) A.sfx(shoe === "w" ? "fw_b" : "ff_b", 0.14);
        } else if (!last) last = [h.x, h.y];
        if (tr >= 0) {
          tr = n - trB;
          if (tr === 4) {
            stage = "wide";
          }
          if (tr >= 60) swapDone();
          return;
        }
        if (tide) {
          const k = n - trB;
          if (k >= 60) {
            tide = 0;
            stage = "";
            A.lock(false);
            shoe = shoe || "f";
            A.toast("水火又换回来了，去看看那块冰");
          }
          return;
        }
        if (A.busy()) return;
        if (sv.orb === 1 && n - orbT > 24 && Math.hypot(h.x - 2786, h.y - 1546) < 60) take();
        if (node === "D" && !sv.open) {
          const p = h.x > 4300 && h.x < 4490 && h.y > 2400 && h.y < 2690;
          if (p && !inPud) {
            go("pud", "b");
            A.sfx("pud_b", 0.9);
            later(3, () => {
              shoe = "w";
            });
          }
          inPud = p;
          if (Math.abs(h.x - 4016) < 106 && h.y > 2400 && h.y < 2690 && !sv.cool.r0) {
            A.stopWalk();
            const s = h.x > 4016 ? 1 : -1;
            stepOn("r0", { n: "D", p: [4016 + s * 190, 2550] });
          }
          const q = Math.abs(h.x - 2400) < 180 && h.y > 2968 && h.y < 3080;
          if (q && !inI0) {
            if (!sv.melt.i0) {
              A.stopWalk();
              A.move([[2400, 3012]], 180).then(() => stepOn("i0", { n: "D", p: [2400, 2900] }));
            } else if (shoe === "f" && sv.whl) splash();
          }
          inI0 = q;
        }
        if (node === "G" && !sv.open && el(h.x, h.y, 2400, 1092, 130, 62) < 1) {
          if (shoe === "f") breakGate();
          else say1("dry", "冰箍纹丝不动。鞋是湿的，得带着火上来");
        }
        if (sv.open && !sv.won && !fighting) {
          const d = el(h.x, h.y, 2400, 2550, 430, 285);
          if (d > 1.25) armed2 = true;
          else if (d < 1 && armed2) gather();
        }
        if (sv.open && sv.won && (sv.orb || 0) < 2) {
          if (!h.moving && el(h.x, h.y, 2400, 2550, 120, 90) < 1) {
            if (++still > 36) {
              still = 0;
              redo();
            }
          } else still = 0;
        }
        if (h.x < 4560) armed = true;
        if (armed && h.x > 4700 || h.x > 4768) {
          gone = true;
          A.leave();
          setTimeout(() => {
            gone = false;
            armed = false;
            if (A.hero.x > 4680) A.place(4600, 2550, Math.PI);
          }, 1500);
        }
      }
      function tile(L, id, t24) {
        const t = T[id], a = anim[id], o = { dx: t.dx, dy: t.dy, id };
        let k = done(id) ? "c" : "a", i = t24 + t.ph;
        if (a) {
          const n = A.n(t.art + "/" + a.st), j = now() - a.t;
          if (j < n) {
            k = a.st;
            i = j;
          } else delete anim[id];
        }
        L.push([t.z, (g) => A.draw(g, t.art + "/" + k, i, o)]);
      }
      const off = typeof document !== "undefined" ? document.createElement("canvas") : null;
      function layers(t) {
        const L = [], f = Math.floor(t * 24), n = now();
        const oldShown = !sv.open || tr >= 0 || tide;
        if (oldShown) {
          {
            const a = anim.pud, j = a ? n - a.t : 99;
            L.push([40, (g) => j < 15 ? A.draw(g, "pud/b", j) : A.draw(g, "pud/a", f)]);
          }
          for (const id in T) tile(L, id, f);
          if (!sv.orb) L.push([65, (g) => A.draw(g, "orb/a", f)]);
          else if (sv.orb === 1) {
            const j = n - orbT;
            L.push([65, (g) => j < 18 ? A.draw(g, "orb/b", j) : A.draw(g, "orb/c", f)]);
          }
          if (!sv.gate) L.push([68, (g) => A.draw(g, "gate/a", f)]);
          else if (anim.gate && n - anim.gate.t < 18) L.push([68, (g) => A.draw(g, "gate/b", n - anim.gate.t)]);
          if (sv.star && !sv.melt.i0) {
            const j = n - star;
            L.push([76, (g) => A.draw(g, j < 19 ? "star/b" : "star/c", j)]);
          }
          const here = T[node] && sv.cool[node] ? node : null;
          if (here && shoe === "w" && !A.busy()) {
            const c = T[here].crack;
            L.push([66, (g) => A.draw(g, "fire/a", f, { dx: c[0], dy: c[1] - 4, s: 0.9 + 0.12 * Math.sin(t * 5), px: 0, py: 0, id: "crk" })]);
          }
        }
        {
          const zf = h.y < 3990 && h.y > 3600 ? 104 : 52;
          const w = anim.whl, j = w ? n - w.t : 99;
          L.push([zf, (g) => !sv.whl ? A.draw(g, "whl/a", f) : j < 18 ? A.draw(g, "whl/b", j) : A.draw(g, "whl/c", w ? j - 18 : f)]);
          const s = anim.shl, q = s ? n - s.t : 99;
          if (oldShown && !(sv.open && tr < 0)) {
            if (!sv.melt.i0 || n - wh < 20) L.push([zf + 1, (g) => A.draw(g, "shl/a", f)]);
            else if (q < 18) L.push([zf + 1, (g) => A.draw(g, "shl/b", q)]);
          }
        }
        const k = tr >= 0 ? tr : tide ? 59 - (n - trB) : -1;
        if (k >= 0) {
          L.push([80, (g) => {
            const v = A.view, W = 960, H = 540;
            if (off.width !== W) {
              off.width = W;
              off.height = H;
            }
            const o = off.getContext("2d");
            o.setTransform(1, 0, 0, 1, 0, 0);
            o.globalCompositeOperation = "source-over";
            o.clearRect(0, 0, W, H);
            const q = W / v.w;
            o.setTransform(q, 0, 0, q, -v.x * q, -v.y * q);
            o.imageSmoothingQuality = "high";
            if (!A.draw(o, "mask/b", k, { all: 1 })) return;
            o.globalCompositeOperation = "source-in";
            A.over(o, "sh/h");
            g.drawImage(off, v.x, v.y, v.w, H / q);
          }]);
          L.push([81, (g) => A.draw(g, "tide/b", k, { all: 1 })]);
        }
        for (const p of foot) {
          const j = n - p.t;
          if (j < 18) L.push([66, (g) => A.draw(g, p.k, j, { dx: p.x, dy: p.y, rot: p.r, flip: p.f, px: 0, py: 0, id: "ft" + p.t })]);
        }
        if (shoe && !h.lift) L.push([111, (g) => A.draw(g, shoe === "w" ? "wet/a" : "fire/a", f, { dx: h.x, dy: h.y, a: h.moving ? 0.85 : 1, id: "shoe" + shoe })]);
        else if (shoe) L.push([111, (g) => A.draw(g, shoe === "w" ? "wet/a" : "fire/a", f, { dx: h.x, dy: h.y - h.lift, id: "shoe" + shoe })]);
        return L;
      }
      function cam() {
        if (stage === "wide" || stage === "hold") {
          const k = tr >= 0 ? Math.min(1, Math.max(0, (tr - 14) / 26)) : 1;
          return [2400, tide ? 2450 : 1500 + 1e3 * k * k * (3 - 2 * k), 1280 / 4800];
        }
        if (stage === "fight") return [2400, 2540, 0.72];
        if (camT) return [2400, 3545, 0.49];
        return null;
      }
      if (sv.orb === 2 && !sv.got) later(24, () => {
        sv.got = 1;
        A.pearl("shui");
      });
      if (sv.won && !sv.sol) later(30, () => {
        sv.sol = 1;
        A.solve();
      });
      const okAt = (x, y) => land(x, y);
      return { free, aim, hop, tick, layers, cam, okAt, base: () => swapped() ? "sh/h" : "sh/g", st: () => ({ node, shoe, sv, tr, stage, wait, plan: plan.length }) };
    }
  };
})(window);
