(function() {
  "use strict";
  if (window.R1803B && window.R1803B.dress) return;
  const B0 = window.R1803_B;
  if (!B0 || typeof MOB_DB !== "object") return;
  const SH = B0.sh, CL = B0.clips, FX = B0.fx, D = "r1803/", V = "?v=1", FPS = 24, NATIVE = 240;
  const nowS = () => performance.now() / 1e3, sm = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  const BT = () => typeof battle !== "undefined" && battle || null;
  const DB = {
    // 名字、血、攻、防、速、五行、普攻倍数、招式倍数、身高（交付里的净高，算点击框和血条位置）
    lianren: ["莲刃螳", 700, 58, 13, 18, "mu", 1, 1.4, 290],
    duanlan: ["断缆翁", 880, 60, 20, 11, "shui", 1, 1.4, 245],
    shuiling: ["泪水灵", 640, 48, 12, 16, "shui", 1, 1.25, 245],
    shengjiao: ["吹笙鲛", 660, 52, 12, 16, "shui", 1, 1.3, 245],
    shanhuji: ["珊瑚麂", 760, 56, 15, 17, "mu", 1, 1.4, 215],
    qiaoxie: ["桥洞蟹", 1e3, 56, 26, 9, "tu", 1, 1.45, 205],
    chaluli: ["茶炉狸", 680, 56, 13, 18, "huo", 1, 1.4, 208],
    beijia: ["贝甲巡使·闻潮", 1700, 64, 24, 14, "shui", 1.1, 0.85, 336],
    zhaoye: ["掌珠使·照夜", 1560, 66, 18, 17, "shui", 1.1, 0.85, 336]
  };
  const ELITE = { beijia: 1, zhaoye: 1 };
  const IM = {};
  const img = (f) => {
    let o = IM[f];
    if (!o || o.bad && performance.now() - o.t > 2500 && o.n < 5) {
      const im = new Image(), n = o ? o.n + 1 : 0;
      o = IM[f] = { im, ok: false, t: performance.now(), n };
      im.decoding = "async";
      o.p = new Promise((r) => {
        im.onload = () => {
          const d = () => {
            o.ok = true;
            r();
          };
          im.decode ? im.decode().then(d, d) : d();
        };
        im.onerror = () => {
          o.bad = true;
          o.t = performance.now();
          r();
        };
      });
      im.src = D + f + V + (n ? "&r=" + n : "");
    }
    return o;
  };
  const sheetP = (k) => Promise.all((SH[k] ? SH[k].files : []).map((f) => img("mob/" + f).p));
  function cell(k, i, x, y, a, shadowOnly, bodyOnly) {
    const q = SH[k];
    if (!q) return false;
    i = Math.max(0, Math.min(q.n - 1, i));
    const o = img("mob/" + q.files[Math.floor(i / q.per)]);
    if (!o.ok) return false;
    const j = i % q.per, sx = j % q.cols * q.pw, sy = Math.floor(j / q.cols) * q.rowh;
    if (a != null) ctx.globalAlpha *= a;
    if (!bodyOnly) ctx.drawImage(o.im, sx, sy + q.ch + 2, q.qw, q.qh, x - q.qx, y - q.qy, q.qw, q.qh);
    if (!shadowOnly) ctx.drawImage(o.im, sx, sy, q.cw, q.ch, x - q.ax, y - q.ay, q.cw, q.ch);
    return true;
  }
  const BIN = {}, FR = {}, FF = B0.fxf || {};
  function bin(k0) {
    const k = FF[k0] || k0;
    if (BIN[k]) return BIN[k].p;
    const o = BIN[k] = { ok: false };
    o.p = fetch(D + "fx/" + k + ".bin" + V).then((r) => {
      if (!r.ok) throw Error(r.status);
      return r.arrayBuffer();
    }).then((b) => {
      o.b = b;
      o.ok = true;
    }).catch((e) => {
      console.warn("R1803 特效", k, e);
      delete BIN[k];
    });
    return o.p;
  }
  function frame(k, l, i) {
    const F = FX[k] && FX[k][l], q = F && F[i];
    if (!q) return null;
    const id = k + l + i;
    let f = FR[id];
    if (!f) {
      const o = BIN[FF[k] || k];
      if (!o || !o.ok) return null;
      f = FR[id] = { bm: null };
      const bl = new Blob([new Uint8Array(o.b, q[0], q[1])], { type: "image/webp" });
      if (typeof createImageBitmap === "function") createImageBitmap(bl).then((b) => {
        if (FR[id] === f) f.bm = b;
        else b.close();
      }).catch(() => {
      });
      else {
        const im = new Image(), u = URL.createObjectURL(bl);
        im.onload = () => {
          f.bm = im;
          URL.revokeObjectURL(u);
        };
        im.src = u;
      }
    }
    return f.bm;
  }
  const ahead = (k, i) => {
    for (const l of ["b", "f", "m"]) if (FX[k] && FX[k][l]) for (let j = i; j < i + 7; j++) frame(k, l, j);
  };
  const wipe = (k, i) => {
    for (const l of ["b", "f", "m"]) for (let j = 0; j < i; j++) {
      const id = k + l + j, f = FR[id];
      if (f) {
        try {
          f.bm && f.bm.close && f.bm.close();
        } catch (e) {
        }
        delete FR[id];
      }
    }
  };
  function dropAll() {
    for (const id in FR) {
      try {
        FR[id].bm && FR[id].bm.close && FR[id].bm.close();
      } catch (e) {
      }
      delete FR[id];
    }
    for (const k in BIN) delete BIN[k];
    for (const f in IM) {
      if (/_i_0/.test(f)) continue;
      try {
        R846Memory.drop(IM[f].im);
      } catch (e) {
      }
      delete IM[f];
    }
  }
  try {
    R846Memory.onBattleEnd(dropAll);
  } catch (e) {
  }
  const movesOf = (m) => ELITE[m] ? [m + "_0", m + "_1", m + "_2"] : [m + "_0", m + "_1"];
  const idOf = (t) => String(t || "").replace(/^tw_/, "");
  function preload(ks) {
    const ms = [...new Set(ks.map(idOf))].filter((m) => DB[m]);
    const L = [];
    for (const m of ms) {
      L.push(sheetP(m + "_i"), sheetP(m + "_0"));
      for (const c of movesOf(m)) if (FX[c]) L.push(bin(c));
    }
    const late = () => {
      for (const m of ms) for (const c of movesOf(m)) sheetP(c);
      if (ms.includes("zhaoye") && ms.includes("beijia")) {
        sheetP("zhaoye_c");
        sheetP("beijia_c");
        bin("combo");
      }
    };
    return Promise.all(L).then(late);
  }
  for (const m in DB) {
    const [name, hp, atk, def, spd, wx, , , h] = DB[m], key = "e_r1803_" + m;
    MOB_DB["tw_" + m] = Object.assign({}, MOB_DB["tw_" + m] || {}, { name, hp, atk, def, spd, h: Math.round(h / 0.88), atkType: "claw", mh: 104 }, m === "shuiling" ? {} : { key });
    try {
      if (window.WX5) WX5.ENEMY[key] = wx;
    } catch (e) {
    }
    let pic = null;
    const get = () => {
      if (pic) return pic;
      const q = SH[m + "_i"], o = img("mob/" + q.files[0]);
      if (!o.ok) return void 0;
      const c = document.createElement("canvas");
      c.width = q.cw;
      c.height = q.ch;
      c.getContext("2d").drawImage(o.im, 0, 0, q.cw, q.ch, 0, 0, q.cw, q.ch);
      return pic = c;
    };
    try {
      Object.defineProperty(IMG, key, { configurable: true, enumerable: true, get, set() {
      } });
    } catch (e) {
    }
  }
  function dress(u, t) {
    const m = idOf(t);
    if (!DB[m]) return u;
    u._r1803 = m;
    u.key = "e_r1803_" + m;
    u.name = DB[m][0];
    u._famed = 0;
    u.ai = ai;
    return u;
  }
  const BTN = { x1: 104, y0: 330, y1: 600 };
  const ext = (m) => {
    const q = SH[m + "_i"];
    return { l: q.ax, r: q.cw - q.ax, h: q.ay };
  };
  function layout(es) {
    const L = es.map((e) => [e, ext(e._r1803)]);
    if (L.length === 1) {
      const [e, x] = L[0];
      e.x = Math.max(330, x.l + 112);
      e.y = 610;
      return;
    }
    if (L.length !== 2) return;
    L.sort((a, b) => a[1].h - b[1].h);
    const [[f, fx], [k, kx]] = L;
    k.x = Math.max(190, Math.round(kx.l + 112));
    k.y = 500;
    f.x = Math.max(410, Math.round(fx.l + 112), k.x + 150);
    f.y = 655;
  }
  startBattle = /* @__PURE__ */ ((o) => function() {
    const pr = o.apply(this, arguments);
    try {
      const b = BT(), es = b && (b.enemies || []);
      if (es && es.length && es.every((e) => e._r1803 && SH[e._r1803 + "_i"])) layout(es);
    } catch (e) {
      console.warn("R1803 站位", e);
    }
    return pr;
  })(startBattle);
  const heroesOf = (b) => (b.heroes || [b.P]).filter((u) => u && u.alive);
  let CAST = null;
  const cf = () => CAST ? Math.floor((nowS() - CAST.t0) * FPS) : -1;
  const snd = (n, v) => {
    try {
      playSnd(n, v);
    } catch (e) {
    }
  };
  async function slide(us, to, ms) {
    const t0 = nowS(), from = us.map((u) => [u.ox || 0, u.oy || 0]);
    for (; ; ) {
      const k = sm((nowS() - t0) * 1e3 / ms);
      us.forEach((u, i) => {
        u.ox = from[i][0] + (to[i][0] - from[i][0]) * k;
        u.oy = from[i][1] + (to[i][1] - from[i][1]) * k;
      });
      if (k >= 1 || !BT()) break;
      await sleep(12);
    }
  }
  const HITS = { duanlan: "sfx_boom", shuiling: "sfx_water", chaluli: "sfx_claw", shanhuji: "sfx_boom", qiaoxie: "sfx_boom", lianren: "sfx_swing", shengjiao: "sfx_star", beijia: "sfx_water", zhaoye: "sfx_star" };
  function hurt(e, b, P, mult, m) {
    if (!P.alive) return;
    const H2 = window.R370_H;
    let { d, crit } = dmgCalc(e, P, mult, 0.07);
    d = Math.max(1, Math.round(d * (H2 ? H2.guard(P) : 1)));
    applyDamage(P, d, crit);
    P._r1803k = { t: nowS(), a: 1 };
    snd(HITS[m] || "sfx_claw", 0.8);
    snd("sfx_hurt", 0.6);
    S.shake = Math.max(S.shake || 0, 7);
  }
  async function perform(e, b, k) {
    const C = CL[k], m = C.m, H2 = window.R370_H, who = C.who || [m], us = who.map((w) => w === e._r1803 ? e : (b.enemies || []).find((u) => u.alive && u._r1803 === w)).filter(Boolean);
    if (us.length < who.length) return false;
    const hs = heroesOf(b);
    if (!hs.length) return true;
    const single = C.hit.length === 1;
    await Promise.race([Promise.all([FX[k] ? bin(k) : 0, ...us.map((u) => sheetP(u._r1803 + "_" + (k === "combo" ? "c" : k.slice(-1))))]), sleep(2500)]);
    if (BT() !== b) return true;
    let dx, dy, sx = 1, sy = 1, T = null;
    const f0 = C.pos || [[330, 562]];
    if (single) {
      T = hs[Math.floor(Math.random() * hs.length)];
      dx = T.x - 944;
      dy = T.y - 561;
    } else {
      const A = C.foot, n = A.length, ax = A.reduce((s, q) => s + q[0], 0) / n, ay = A.reduce((s, q) => s + q[1], 0) / n;
      dx = hs.reduce((s, P) => s + P.x, 0) / hs.length - ax;
      dy = hs.reduce((s, P) => s + P.y, 0) / hs.length - ay;
      sx = Math.max(1, (ax + dx) / ax);
      sy = Math.max(1, (ay + dy) / ay);
      dx = Math.min(0, dx);
      dy = Math.min(0, dy);
    }
    const to = us.map((u, i) => [f0[i][0] * sx + dx - u.x, f0[i][1] * sy + dy - u.y]);
    if (C.name && H2) H2.big(C.name, m === "chaluli" ? "#ffd9a0" : "#bfefff", 62);
    const far = Math.max(...to.map((q, i) => Math.hypot(q[0] - (us[i].ox || 0), q[1] - (us[i].oy || 0))));
    ahead(k, 0);
    await slide(us, to, Math.max(160, Math.min(420, far * 1.4)));
    if (BT() !== b) return true;
    CAST = { k, t0: nowS(), dx, dy, sx, sy, us, last: 0 };
    for (const u of us) u._r1803c = CAST;
    snd("sfx_charge", 0.6);
    const at = async (f) => {
      while (BT() === b && CAST && cf() < f - 1) await sleep(8);
      return BT() === b;
    };
    const order = single ? [T] : hs.slice().sort((p, q) => p.x - q.x), mult = single ? k.endsWith("_0") ? DB[m][6] : DB[m][7] : k === "combo" ? 1.15 : DB[m][7];
    if (!single) b._aoe = 1;
    try {
      for (let i = 0; i < order.length; i++) {
        if (!await at(C.hit[Math.min(i, C.hit.length - 1)])) return true;
        hurt(e, b, order[i], mult, m);
      }
    } finally {
      b._aoe = 0;
    }
    await at(C.n);
    CAST = null;
    for (const u of us) {
      u._r1803c = null;
      u._r1803i = nowS();
    }
    wipe(k, 999);
    await slide(us, us.map(() => [0, 0]), Math.max(200, Math.min(460, far * 1.5)));
    return true;
  }
  async function ai(e, b) {
    const m = e._r1803;
    if (!m) return false;
    e.pose = null;
    const n = e._r1803n = (e._r1803n || 0) + 1;
    let k;
    if (ELITE[m]) {
      const mate = (b.enemies || []).some((u) => u.alive && u !== e && ELITE[u._r1803] && u._r1803 !== m);
      if (mate && m === "zhaoye" && n % 4 === 0) k = "combo";
      else k = m + "_" + (n % 3 === 0 ? "2" : n % 3 === 2 ? "1" : "0");
    } else k = m + "_" + (n % 3 === 2 ? "1" : "0");
    if (FORCE) {
      k = FORCE;
      FORCE = null;
    }
    try {
      await perform(e, b, k);
    } catch (er) {
      console.warn("R1803 出招", er);
      CAST = null;
      e._r1803c = null;
      e.ox = e.oy = 0;
    }
    return true;
  }
  let FORCE = null;
  function poseOf(u) {
    const c = u._r1803c, m = u._r1803;
    if (c && CAST === c) {
      const C = CL[c.k], f = Math.max(0, Math.min(C.n - 1, cf())), i = c.us.indexOf(u), t = C.who && C.who.length > 1 ? C.tl[f][i] : C.tl[f];
      if (t[0] === "i") return [m + "_i", Math.floor((t[1] - 1) / 2) % 42, 0, 0];
      const mv = C.mv && C.mv[t[1] - 1];
      return [m + "_" + t[0], t[1] - 1, mv ? mv[0] : 0, mv ? mv[1] : 0];
    }
    if (u._r1803p == null) u._r1803p = Math.random() * 3.5;
    return [m + "_i", Math.floor((nowS() + u._r1803p) * 12) % 42, 0, 0];
  }
  drawUnit = /* @__PURE__ */ ((orig) => function(u) {
    if (!u || !u._r1803 || !SH[u._r1803 + "_i"]) {
      const k2 = u && u._r1803k;
      if (k2 && u.side === "hero") {
        const t2 = nowS() - k2.t;
        if (t2 < 0.55) {
          const a2 = Math.sin(Math.min(1, t2 / 0.1) * Math.PI / 2) * Math.max(0, 1 - Math.max(0, t2 - 0.1) / 0.45), o = u.ox || 0;
          u.ox = o + 20 * a2;
          try {
            return orig.apply(this, arguments);
          } finally {
            u.ox = o;
          }
        }
        u._r1803k = null;
      }
      return orig.apply(this, arguments);
    }
    const t = nowS();
    if (!u.alive) {
      if (u._r1803d == null) u._r1803d = t;
    } else u._r1803d = null;
    if (u.alive) {
      const key = u.key, mk = u._mk;
      u.key = "__r627m_none";
      u._mk = null;
      try {
        orig.apply(this, arguments);
      } finally {
        u.key = key;
        u._mk = mk;
      }
    }
    const [k, i, mx, lift] = poseOf(u), x0 = u.x + (u.ox || 0) + mx, y0 = u.y + (u.oy || 0);
    let kx = 0, br = 1, a = 1, sy = 1, sk = 0;
    if (u.hurt > 0) {
      const h = Math.min(1, u.hurt);
      kx = -22 * h * h;
      sk = -0.07 * h;
      if (h > 0.6) br = 1.75;
    }
    if (!u.alive) {
      const d = (t - u._r1803d) / 0.95;
      if (d >= 1) return;
      a = 1 - sm(d);
      sk = -0.16 * sm(d * 1.3);
      sy = 1 - 0.16 * sm(d);
      br = 1 + 1.1 * Math.sin(Math.min(1, d * 1.5) * Math.PI);
    }
    ctx.save();
    if (lift) {
      ctx.save();
      cell(k, i, x0 + kx, y0, a * Math.max(0.35, 1 - lift / 260), true);
      ctx.restore();
    }
    ctx.translate(x0 + kx, y0 - lift);
    ctx.transform(1, 0, -sk, sy, 0, 0);
    if (br > 1.02) ctx.filter = `brightness(${br.toFixed(2)})`;
    if (!cell(k, i, 0, 0, a, false, !!lift)) cell(u._r1803 + "_i", 0, 0, 0, a);
    ctx.restore();
  })(drawUnit);
  const put = (k, l, i, dx, dy, op) => {
    const F = FX[k] && FX[k][l];
    if (!F || !F[i]) return;
    const bm = frame(k, l, i) || CAST && CAST["l" + l];
    if (!bm) return;
    if (CAST) CAST["l" + l] = null;
    const f = FR[k + l + i];
    if (f && f.bm && CAST) CAST["l" + l] = f.bm;
    ctx.save();
    ctx.globalCompositeOperation = op;
    try {
      ctx.drawImage(bm, dx, dy, 1280 * CAST.sx, 720 * CAST.sy);
    } catch (e) {
    }
    ctx.restore();
  };
  drawFx = /* @__PURE__ */ ((orig) => function(layer) {
    const L = layer || 0, C = CAST && CL[CAST.k], on = C && BT();
    if (on && L === 0) {
      const f = Math.max(0, Math.min(C.n - 1, cf())), d = C.dim[f] || 0;
      if (f >= CAST.last + 6) {
        CAST.last = f;
      }
      ahead(CAST.k, f);
      if (d > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(4,10,28,${(0.76 * d).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      put(CAST.k, "m", f, CAST.dx, CAST.dy, "source-over");
      put(CAST.k, "b", f, CAST.dx, CAST.dy, "screen");
    }
    const r = orig.apply(this, arguments);
    if (on && L === 1 && CAST) {
      const f = Math.max(0, Math.min(C.n - 1, cf()));
      put(CAST.k, "f", f, CAST.dx, CAST.dy, "screen");
      for (const l of ["b", "f", "m"]) for (let j = f - 5; j < f - 2; j++) {
        const id = CAST.k + l + j, q = FR[id];
        if (q) {
          try {
            q.bm && q.bm.close && q.bm.close();
          } catch (e) {
          }
          delete FR[id];
        }
      }
    }
    return r;
  })(drawFx);
  async function test(ks) {
    if (BT()) return;
    world.locked = true;
    await Promise.race([preload(ks), sleep(6e3)]);
    await fadeOut(150);
    const pr = startBattle({ title: "第三层 · 试打", bg: "bg_tw3", enemies: ks.map((t) => {
      const u = makeEnemy("tw_" + t, 5);
      u._mk = "tw_" + t;
      return dress(u, t);
    }), exp: 0, gold: 0 });
    await fadeIn(150);
    await pr;
    S.scene = drawMap;
    try {
      partyRevive(1);
    } catch (e) {
    }
    world.locked = false;
  }
  window.R1803B = { DB, CL, FX, dress, layout, ext, BTN, preload, perform, test, force: (k) => {
    FORCE = k;
  }, cast: () => CAST, cf, stat: () => ({ fr: Object.keys(FR).length, im: Object.keys(IM).length, bin: Object.keys(BIN).length }) };
  try {
    const add = () => {
      const pn = document.getElementById("dbgPanel");
      if (!pn || pn.querySelector("[data-r1803b]")) return;
      const h = document.createElement("h4");
      h.textContent = "12-29 新加 · 第三层九只妖怪，点名试打";
      h.setAttribute("data-r1803b", "1");
      const row = document.createElement("div");
      row.className = "row";
      for (const [ks, t] of [[["lianren", "shuiling"], "莲刃螳＋泪水灵"], [["duanlan", "shanhuji"], "断缆翁＋珊瑚麂"], [["shengjiao", "lianren"], "吹笙鲛＋莲刃螳"], [["qiaoxie", "chaluli"], "桥洞蟹＋茶炉狸"], [["beijia"], "闻潮"], [["zhaoye"], "照夜"], [["zhaoye", "beijia"], "双使合击"]]) {
        const x = document.createElement("button");
        x.textContent = t;
        x.onclick = () => {
          try {
            pn.hidden = true;
          } catch (e) {
          }
          test(ks);
        };
        row.appendChild(x);
      }
      pn.appendChild(h);
      pn.appendChild(row);
    };
    const watch = (p) => {
      add();
      new MutationObserver(() => {
        if (!p.querySelector("[data-r1803b]")) add();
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
})();
