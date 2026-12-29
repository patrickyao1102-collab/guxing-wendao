(function() {
  "use strict";
  const R = window.R1020, M3 = window.R1020_M3;
  if (!R || !M3 || !M3.on || !window.R469 || typeof drawBaked !== "function" || window.R1020G) return;
  const now = () => performance.now() / 1e3, B = "wyt_f2b", C = "wyt_f2c", T = "wyt2_4", AN = M3.an, KEY = (d, n) => "r1020a_" + d + n;
  const win = (L) => {
    try {
      return !!R469.ST(2).win[L];
    } catch (e) {
      return false;
    }
  }, loot = (k) => {
    try {
      return !!R469.LOOT2()[k];
    } catch (e) {
      return false;
    }
  }, lit = () => {
    try {
      return !!R427.RUN.f2.nuo;
    } catch (e) {
      return false;
    }
  };
  for (const m in AN) {
    const A = AN[m], D = TMAPS[m];
    if (!D || !D.baked) continue;
    const base = { id: "r1020_an", flip: false, noBlock: true, noPre: true };
    A.a.forEach(([n, x, y, w, h, sy, fr, c, f, fw, fh, flip], i) => D.baked.objs.push(Object.assign({}, base, { uid: "r1020_an" + A.dir + "_" + i, img: KEY(A.dir, n), x, y, w, h, sy: sy < 0 ? y : sy, flat: sy < 0, an: { fr, c, f, fw, fh, flip, p: (x * 7 + y * 3) % fr } })));
    A.s.forEach((q, i) => D.baked.objs.push(Object.assign({}, base, { uid: "r1020_st" + A.dir + "_" + i, img: KEY(A.dir, q.n), x: q.x, y: q.y, w: q.w, h: q.h, sy: q.sy, flat: false, st: q })));
  }
  const cell = (im, a, i, o) => {
    const sx = i % a.c * a.fw, sy = Math.floor(i / a.c) * a.fh;
    if (!a.flip) return ctx.drawImage(im, sx, sy, a.fw, a.fh, o.x, o.y, o.w, o.h);
    ctx.save();
    ctx.translate(o.x * 2 + o.w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(im, sx, sy, a.fw, a.fh, o.x, o.y, o.w, o.h);
    ctx.restore();
  };
  const WS = {};
  const reset = (q) => {
    for (const L of ["L4", "L5", "L6"]) {
      const v = q ? false : win(L);
      WS[L] = { w: v, wt: -99, g: v, gt: -99 };
    }
  };
  reset(true);
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (m === C) reset();
    const r = orig.apply(this, arguments);
    if (m === B) void IMG[KEY("2", "altar1")], void IMG[KEY("2", "crate_open")];
    if (m === C) for (const n of ["coat1", "coat2", "crate_open"]) void IMG[KEY("3", n)];
    return r;
  })(tileSetMap);
  const DRAW = {
    altar(im, o, q) {
      const i2 = lit() && IMG[KEY("2", q.n2)];
      if (i2) ctx.drawImage(i2, ...q.r2);
      else ctx.drawImage(im, o.x, o.y, o.w, o.h);
    },
    coat(im, o) {
      const s = window.R1020C, i2 = s === "flip" ? IMG[KEY("3", "coat2")] : s === "brush" ? IMG[KEY("3", "coat1")] : im;
      ctx.drawImage(i2 || im, o.x, o.y, o.w, o.h);
    },
    winch(im, o, q) {
      const s = WS[q.L];
      if (win(q.L) !== s.w) {
        s.w = !s.w;
        s.wt = now();
        if (!s.w) s.g = false;
      }
      const u = now() - s.wt;
      cell(im, q, !s.w ? 0 : u < 2.4 ? 1 + Math.floor(u * 12) % 12 : 12, o);
    },
    gate(im, o, q) {
      const s = WS[q.L], u = now() - s.gt;
      cell(im, q, !s.g ? 0 : u < 1.3 ? Math.min(12, 1 + Math.floor(u * 9.5)) : 13, o);
    }
  };
  drawBaked = /* @__PURE__ */ ((orig) => function(o) {
    if (o && o.id === "r1020_an") {
      const im = IMG[o.img];
      if (!im) return;
      if (o.st) return DRAW[o.st.kind](im, o, o.st);
      const a = o.an;
      return cell(im, a, Math.floor(now() * a.f + a.p) % a.fr, o);
    }
    const r = orig.apply(this, arguments);
    if (o && o.r469loot && (world.mapName === B || world.mapName === C) && loot(o.r469loot)) {
      const b = IMG[KEY(world.mapName === B ? "2" : "3", "crate_open")];
      if (b) ctx.drawImage(b, o.x - 3, o.y + o.h - b.height, b.width, b.height);
    }
    return r;
  })(drawBaked);
  tileAmbientLow = /* @__PURE__ */ ((orig) => function() {
    try {
      if (world.mapName === T && world.cam && world.cam.y < 530) {
        const c = IMG[KEY("4", "cloud")], x = now() * 9 % 5e3;
        if (c) {
          ctx.drawImage(c, x, 0, 5e3, 530);
          ctx.drawImage(c, x - 5e3, 0, 5e3, 530);
        }
      }
    } catch (e) {
    }
    return orig.apply(this, arguments);
  })(tileAmbientLow);
  async function rise(L, snd) {
    const q = AN[C].s.find((a) => a.kind === "gate" && a.L === L), s = WS[L];
    const up = () => {
      if (s && !s.g) {
        s.g = true;
        s.gt = now();
      }
      if (snd) snd();
    };
    if (!q || world.mapName !== C) return up();
    R.lockAll();
    try {
      await R.wait(500);
      R.lockAll();
      await R.cam(q.x + q.w / 2, q.y + q.h * 0.8, 1.3);
      up();
      S.shake = 7;
      await R.wait(1900);
      await R.camOff(1.1);
    } catch (e) {
      if (!s.g) up();
    }
  }
  const look = (t) => R.scene(async () => {
    const vh = H / VZ();
    R.over(vh * 0.3);
    await R.cam(1250, 3400 - vh * 0.18, 1.8);
    await say("", t);
  });
  const P = (x, y) => [x / 64 - 0.5, y / 64 - 0.8], put = (n, x, y) => {
    [n.c, n.r] = P(x, y);
  };
  try {
    const D = TMAPS[C], W = D.npcs.filter((n) => n.name === "绞盘");
    [[1410, 1945], [1100, 865], [4100, 715]].forEach((p, i) => W[i] && put(W[i], ...p));
    const h = D.npcs.find((n) => n.name === "虎卫十九"), o = D.baked.objs.find((q) => q.uid === "r469_hu");
    if (h) put(h, 3880, 862);
    if (o) {
      o.x = 3880 - 80;
      o.y = 849 - 220;
      o.sy = 869;
    }
    const talk = (k) => async () => {
      const W2 = window.R622W;
      if (!W2) return;
      world.locked = true;
      try {
        await W2[k]();
      } finally {
        world.locked = false;
      }
    };
    R.spot(C, "积雪的军袍", 3690, 700, talk("rack"), { h: 190 });
    R.spot(C, "衣箱", 3450, 742, talk("chest"), { h: 90 });
  } catch (e) {
    console.warn("R1020 瓮城点位", e);
  }
  try {
    for (const [m, x, w] of [[B, 58, 9], [C, 56, 13]]) {
      const e = TMAPS[m].exits[0];
      if (e) {
        e.x = x;
        e.w = w;
      }
    }
  } catch (e) {
  }
  try {
    const nm = { 1708: "倒下的大旗", 3483: "裂了的战鼓", 1250: "塌了的垛口" };
    for (const n of TMAPS[T].npcs) {
      const k = nm[Math.round((n.c + 0.5) * 64)];
      if (k) n.name = k;
    }
  } catch (e) {
  }
  const F = () => S.flags = S.flags || {};
  const f2x = (k) => {
    try {
      return !!R627.FS("f2x")[k];
    } catch (e) {
      return false;
    }
  };
  R.HIGH.push(() => {
    const m = world.mapName;
    if (m === B || m === C) {
      const pr = TMAPS[m].r469props || {}, z = m === B ? "b" : "c";
      for (const i in pr) if (!loot(z + i)) {
        const o = pr[i];
        R.glow(o[1] + o[3] / 2, o[2] + o[4], 90, 1 + +i);
      }
      if (m === B) {
        if (!lit()) R.glow(2500, 1550, 150, 2, 150);
      } else {
        for (const o of M3.c.objs) if (/^L/.test(o.id) && !win(o.id)) R.glow(o.bx, o.by, 170, 3, 130);
        if (!F().coatRead) R.glow(3690, 690, 200, 4, 120);
      }
    } else if (m === T) {
      if (!f2x("west")) R.glow(1500, 1880, 150, 1, 160);
      if (!f2x("east")) R.glow(3483, 1810, 260, 2, 180);
      R.glow(1250, 2690, 120, 3, 160);
    }
  });
  const FOE = [["tw_nukui", 1690, 1130], ["tw_bingjia", 1812, 1230], ["tw_nukui", 1935, 1140]];
  const foes = () => {
    try {
      if (world.mapName !== T || !world.actors) return;
      const on = !f2x("4.clear.1"), A = world.actors.filter((a) => a.r1020foe);
      if (!on) {
        if (A.length) world.actors = world.actors.filter((a) => !a.r1020foe);
        return;
      }
      if (A.length) return;
      for (const [k, x, y] of FOE) {
        const d = MOB_DB[k];
        if (!d) continue;
        const a = addActor(d.key, x, y, d.name, "#a55");
        a.mob = k;
        a.h = d.mh;
        a.fire = { tier: "blue", lv: 16 };
        a.r1020foe = 1;
      }
    } catch (e) {
    }
  };
  setInterval(foes, 400);
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    const r = orig.apply(this, arguments);
    if (m === T) setTimeout(foes, 0);
    return r;
  })(tileSetMap);
  window.R1020G = { rise, look, WS, foes };
})();
