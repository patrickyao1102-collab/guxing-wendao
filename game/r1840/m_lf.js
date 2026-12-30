(function(root) {
  "use strict";
  const M = root.R1840M = root.R1840M || {};
  const SITE = [
    { id: "in", c: [1230, 4050], r: 82, w: 1, hit: "nail", ph: 7 },
    { id: "p1", c: [1230, 3220], r: 82, w: 1, hit: "n1", ph: 14 },
    { id: "p2", c: [2320, 3188], r: 82, w: -1, hit: "n2", ph: 21 },
    { id: "ch", c: [3840, 2090], r: 82, w: -1, hit: null, charge: 1, ph: 28 },
    { id: "rc", c: [3630, 1780], r: 86, w: -1, hit: "col", recv: 1, ph: 35 },
    { id: "bo", c: [3120, 3020], r: 82, w: -1, hit: "bell", ph: 42 }
  ];
  const S = {};
  for (const s of SITE) {
    S[s.id] = s;
    s.to = [s.c[0] + 260 * s.w, s.c[1]];
  }
  const DRIFT = [[13, "fr/a", 0, 0, 0, "羽0"], [12, "sr/a", 0, 0, 0, "火0"], [13, "fr/a", 12, -206, 19, "羽1"], [12, "sr/a", 140, -273, 17, "火1"], [13, "fr/a", 37, -530, 38, "羽2"], [12, "sr/a", 37, -530, 34, "火2"], [13, "fr/a", 33, -828, 57, "羽3"], [12, "sr/a", 161, -895, 3, "火3"], [13, "fr/a", 77, -1323, 16, "羽4"], [12, "sr/a", 77, -1323, 20, "火4"], [13, "fr/a", 153, -1035, 35, "羽5"], [12, "sr/a", 281, -1102, 37, "火5"], [13, "fl/a", 0, 0, 54, "羽6"], [12, "sl/a", 0, 0, 6, "火6"], [13, "fl/a", 150, 251, 13, "羽7"], [12, "sl/a", 278, 184, 23, "火7"], [13, "fl/a", 710, 225, 32, "羽8"], [12, "sl/a", 710, 225, 40, "火8"], [13, "fl/a", 1252, -120, 51, "羽9"], [12, "sl/a", 1380, -187, 9, "火9"], [13, "fl/a", 1211, -393, 10, "羽10"], [12, "sl/a", 1211, -393, 26, "火10"], [13, "fl/a", 1440, -840, 29, "羽11"], [12, "sl/a", 1568, -907, 43, "火11"], [13, "fl/a", 1501, -1089, 48, "羽12"], [12, "sl/a", 1501, -1089, 12, "火12"]];
  const T = { full: 13, carry: 96, delay: 19, lead: 3, fogDelay: 4, fogDur: 19, pick: 62 };
  const el = (x, y, cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1;
  M.lf = {
    W: 4800,
    H: 4800,
    start: [1230, 4620],
    dir: -Math.PI / 2,
    zoom: 0.6,
    tiles: ["lf/g", 4, 4],
    packs: ["lf/idx.json"],
    warm: ["pad/a", "pad/b", "cld/a", "cld/h", "wire/b", "nail/a", "br1/b", "fr/a", "sr/a", "shd/a"],
    make(A, sv) {
      const h = A.hero, D = sv.done = sv.done || {}, scar = sv.scar = sv.scar || {};
      sv.gate = sv.gate || 0;
      let n = 0, active = null, pend = null, vr = { 1: 0, "-1": 0 }, prev = {}, an = {}, one = [], fxs = [], cloud = [h.x, h.y - 280], gust = null, fin = -1, view = null, out = false, gone = false, warned = {}, fogT = {}, orbT = -1e6, cldB = -1e6, lit = null;
      const later = (t, f) => fxs.push([n + t, f]), say1 = (k, s) => {
        if (!warned[k]) {
          warned[k] = 1;
          A.toast(s);
        }
      }, go = (id, st) => {
        an[id] = { st, t: n };
      }, db = (d) => Math.pow(10, d / 20);
      function free(x, y) {
        let ok = x >= 884 && x <= 1586 && y >= 2960 && y <= 4790 || x >= 899 && x <= 3727 && y >= 2936 && y <= 3286 || x >= 3022 && x <= 3718 && y >= 2240 && y <= 3250 || el(x, y, 3370, 1810, 958, 466);
        if (!ok) return false;
        if (el(x, y, 992, 3126, 92, 49) || el(x, y, 4010, 2090, 92, 49) || el(x, y, 3370, 1780, 168, 76)) return false;
        if (sv.gate < 2 && x >= (sv.gate ? 2512 : 1536) && x <= 4096 && y >= 2680 && y <= 3540) return false;
        return true;
      }
      function aim(x, y) {
        for (const s of SITE) if (!(s.hit && D[s.hit]) && Math.hypot(x - s.c[0], (y - s.c[1]) * 1.4) < 122) return s.c.slice();
        if (sv.orb === 1 && Math.hypot(x - 2908, y - 3080) < 110) return [2908, 3110];
        return [x, y];
      }
      function arm(s) {
        const v = vr[s.w] = vr[s.w] % 3 + 1;
        pend = { s, due: n + T.delay };
        active = null;
        gust = { x: s.w * 87, t: n + T.delay, c: s.c };
        const part = (s.w > 0 ? "br" : "bl") + v;
        A.want([part + "/b", "char/b", "cld/b"].concat(s.hit && s.hit !== "col" ? [s.hit + "/b"] : s.hit === "col" ? ["cond/b"] : []));
        later(T.delay - T.lead, () => {
          one.push({ key: part + "/b", t: n, z: 164, o: { dx: s.c[0] - 1230, dy: s.c[1] - 4050 }, id: "bolt" });
          cldB = n;
          lit = null;
          A.sfx(part + "_b", db(-3), ...s.c);
          A.sfx("cld_b", db(-8), ...s.c);
        });
        later(T.delay, () => impact(s));
        if (s.hit === "col") A.want(["bolt/b", "push/b", "up/b"], 0, 12);
      }
      function impact(s) {
        pend = null;
        scar[s.id] = 1;
        go("char_" + s.id, "b");
        A.sfx("char_b", db(-8), ...s.to);
        A.shake(4, 180);
        const t = s.hit;
        if (!t) {
          say1("miss", "雷劈空了。它只落在我站过那块砖的左边一格。攒满雷，快跑到柱子右边那块断砖上再离开");
          return;
        }
        if (t !== "col") {
          D[t] = 1;
          go(t, "b");
          A.sfx(t + "_b", t === "bell" ? 1 : 0.9, ...s.to);
        }
        if (t === "n1" || t === "n2") {
          const f = t === "n1" ? "fog1" : "fog2";
          later(1, () => A.want(f + "/b"));
          later(T.fogDelay, () => {
            fogT[f] = n;
            A.sfx(f + "_b", 0.9, ...s.to);
          });
          later(T.fogDelay + T.fogDur, () => {
            sv.gate = Math.max(sv.gate, t === "n1" ? 1 : 2);
          });
        }
        if (t === "bell") {
          later(6, () => {
            sv.orb = 1;
            orbT = n;
            A.sfx("orb_b", 0.9, 2908, 3105);
          });
        }
        if (t === "col") finale();
      }
      function finale() {
        fin = 0;
        const t0 = n;
        A.stopWalk();
        A.lock(true);
        view = [3010, 1020, 0.42];
        later(0, () => 0);
        one.push({ key: "cond/b", t: n, z: 44, id: "cond" });
        A.sfx("cond_b", db(-5));
        A.want(["push/b", "bolt/b", "up/b"], 0, 13);
        A.want(["col/b", "gap/b", "col/c", "sky1/a"]);
        later(12, () => A.sfx("boom_b", db(-3)));
        later(38, () => {
          A.sfx("col_b", db(-6));
          A.shake(14, 600);
        });
        later(41, () => {
          one.push({ key: "gap/b", t: n, z: 31, id: "gap" });
          A.sfx("gap_b", db(-2));
        });
        later(60, () => {
          D.col = 1;
          fin = -1;
        });
        later(78, () => {
          view = null;
          A.lock(false);
          Promise.resolve(A.solve()).then(() => {
            sv.sol = 1;
            if (sv.orb !== 2) later(20, () => A.toast(D.bell ? "桥边那颗珠子还在地上" : "回去的桥边挂着一口铜铃，芯里透着紫光"));
          });
        });
      }
      if (D.n1) sv.gate = Math.max(1, sv.gate);
      if (D.n2) sv.gate = 2;
      if (D.bell && !sv.orb) sv.orb = 1;
      if (sv.orb === 2 && !sv.got) later(24, () => {
        sv.got = 1;
        A.pearl("lei");
      });
      if (D.col && !sv.sol) later(30, () => {
        sv.sol = 1;
        A.solve();
      });
      function tick() {
        n++;
        for (let i = 0; i < fxs.length; i++) if (fxs[i][0] <= n) {
          const f = fxs.splice(i--, 1)[0];
          f[1]();
        }
        if (fin >= 0) fin++;
        const tx = gust && n < gust.t + 9 ? gust.c[0] : h.x, ty = (gust && n < gust.t + 9 ? gust.c[1] : h.y) - 280;
        cloud[0] += (tx - cloud[0]) * 0.19;
        cloud[1] += (ty - cloud[1]) * 0.19;
        const on = {};
        for (const s of SITE) if (Math.hypot(h.x - s.c[0], h.y - s.c[1]) <= s.r) on[s.id] = 1;
        for (const s of SITE) {
          const id = s.id;
          if (on[id] && !prev[id] && !pend && fin < 0) {
            if (s.recv) {
              if (active && active.s.charge && active.left && n <= active.until && !active.rc) {
                active.rc = s;
                go("brk", "h");
                A.sfx("wire_b", 0.6, ...s.c);
              }
            } else if (!active && !(s.hit && D[s.hit]) && !(s.charge && D.col)) {
              active = { s, until: n + T.full + T.carry, left: false, rc: null };
              go("pad_" + id, "b");
              A.sfx("pad_b", 0.9, ...s.c);
              A.want("pad/h");
              later(2, () => {
                one.push({ key: "wire/b", t: n, z: 115, o: { dx: s.c[0] - 1230, dy: s.c[1] - 4050 }, id: "wire" });
                A.sfx("wire_b", db(-3), ...s.c);
              });
              const a = active;
              later(13, () => {
                if (active === a) lit = n;
              });
            }
          }
          if (!on[id] && prev[id] && active) {
            if (active.rc === s) {
              go("brk", "a");
              arm(s);
            } else if (active.s === s && !active.left) {
              active.left = true;
              go("pad_" + id, "e");
              A.sfx("pad_e", db(-6), ...s.c);
              if (!s.charge) arm(s);
              else {
                active.until = Math.max(active.until, n + 60);
                A.want(["brk/h", "cond/b"]);
                if (!D.miss) say1("run", "雷还跟着我。快，去踩柱子右边那块断砖");
              }
            }
          }
        }
        if (active && active.left && !active.rc && n >= active.until) arm(active.s);
        if (sv.orb === 1 && n - orbT > 18 && Math.hypot(h.x - 2908, h.y - 3105) <= T.pick) {
          sv.orb = 2;
          go("orb", "u");
          A.sfx("orb_u", 1);
          A.stopWalk();
          later(8, () => {
            sv.got = 1;
            A.pearl("lei");
          });
        }
        prev = on;
        one = one.filter((o) => n - o.t < A.n(o.key));
        if (h.y < 4440) out = true;
        if ((out && h.y > 4700 || h.y > 4760) && !gone) {
          gone = true;
          A.leave();
          setTimeout(() => {
            gone = false;
            out = false;
          }, 1500);
        }
      }
      const age = (id) => an[id] ? n - an[id].t : 1e6, stt = (id) => an[id] && an[id].st;
      const front = (by, x, w) => h.y < by - 2 && Math.abs(h.x - x) < w && h.y > by - 330;
      function layers() {
        const L = [], f = n, put = (z, key, i, o) => L.push([z, (g) => A.draw(g, key, i, o)]);
        const big = fin >= 13;
        if (big) put(1, "push/b", fin - 13);
        else put(1, D.col ? "sky1/a" : "sky0/a", 0);
        if (!D.col && !big) {
          const k = f % 96;
          if (k >= 26 && k < 41) put(2, "skyl/a", k - 26);
        }
        put(h.y < 3120 && h.y > 2700 && Math.abs(h.x - 992) < 330 ? 104 : 24, "ban1/a", f);
        put(front(2090, 4010, 110) ? 104 : 7, "ban2/a", f);
        for (const [z, key, dx, dy, ph, id] of DRIFT) put(z, key, f + ph, { dx, dy, id });
        for (const s of SITE) {
          const o = { dx: s.c[0] - 1230, dy: s.c[1] - 4050, id: s.id };
          if (s.recv) {
            const hot = stt("brk") === "h";
            put(8, hot ? "brk/h" : "brk/a", f + s.ph, { id: "brk" });
          } else {
            const a = stt("pad_" + s.id), t2 = age("pad_" + s.id);
            if (a === "b") put(8, t2 < 14 ? "pad/b" : "pad/h", t2 < 14 ? t2 : t2 - 14, o);
            else if (a === "e" && t2 < 12) put(8, "pad/e", t2, o);
            else put(8, "pad/a", f + s.ph, o);
          }
          const c = "char_" + s.id, t = age(c), q = { dx: s.to[0] - 1490, dy: s.to[1] - 4050, id: c };
          if (t < 19) put(10, "char/b", t, q);
          else if (scar[s.id]) put(10, "char/c", 0, q);
        }
        if (!D.bell) put(10, "char/a", f, { dx: 2600 - 1490, dy: 3020 - 4050, id: "wind" });
        {
          const t = age("nail");
          put(front(4050, 1490, 80) ? 104 : 42, !D.nail ? "nail/a" : t < 18 ? "nail/b" : "nail/c", !D.nail ? f : t < 18 ? t : f);
        }
        for (const [id, x, y, w] of [["n1", 1490, 3220, 110], ["n2", 2060, 3188, 110]]) {
          const t = age(id);
          put(front(y, x, w) ? 104 : 42, !D[id] ? id + "/a" : t < 19 ? id + "/b" : id + "/c", !D[id] ? f : t);
        }
        for (const [id, nl] of [["fog1", "n1"], ["fog2", "n2"]]) {
          const t = fogT[id] == null ? -1 : n - fogT[id];
          if (!D[nl] || t < 0 && age(nl) < 30) put(18, id + "/a", f);
          else if (t >= 0 && t < 19) put(18, id + "/b", t);
        }
        {
          const t = age("bell");
          put(front(3020, 2860, 130) ? 104 : 39, !D.bell ? "bell/a" : t < 19 ? "bell/b" : "bell/c", !D.bell ? f : t);
        }
        if (sv.orb === 1) {
          const t = n - orbT;
          put(125, t < 18 ? "orb/b" : "orb/a", t < 18 ? t : f);
        } else if (sv.orb === 2 && age("orb") < 12) put(125, "orb/u", age("orb"));
        put(11, "big/a", f);
        const zc = front(1780, 3370, 190) ? 105 : 22;
        if (big) {
          put(zc, "bolt/b", fin - 13);
          put(30, "up/b", fin - 13);
          if (fin >= 39 && fin < 57) put(zc + 0.1, "col/b", fin - 39, { a: 0.55, id: "colb" });
        } else put(zc, D.col ? "col/c" : "col/a", 0);
        for (const o of one) put(o.z, o.key, n - o.t, Object.assign({ id: o.id }, o.o || {}));
        put(6, "shd/a", f, { dx: h.x - 26 - 1204, dy: h.y + 32 - 4742, id: "shd" });
        {
          let gx = 0, gy = 0;
          if (gust) {
            const k = n - gust.t, s = (a) => a * a * (3 - 2 * a), u = k < -16 || k > 17 ? 0 : k < -3 ? s((k + 16) / 13) : k <= 4 ? 1 : s(1 - (k - 4) / 13);
            gx = gust.x * 0.35 * u;
            gy = -18 * u;
          }
          const o = { dx: cloud[0] + gx - 1230, dy: cloud[1] + gy - 4430, id: "cld" }, hot = active && lit != null && n >= lit || pend && n - cldB > 14 && n < pend.due - 3, t = n - cldB;
          if (fin < 0 || fin < 20) put(155, t < 14 ? "cld/b" : hot ? "cld/h" : "cld/a", t < 14 ? t : f, o);
        }
        return L;
      }
      return { free, aim, tick, layers, cam: () => view, st: () => ({ sv, fin, pend: pend && pend.s.id, active: active && active.s.id }) };
    }
  };
})(window);
