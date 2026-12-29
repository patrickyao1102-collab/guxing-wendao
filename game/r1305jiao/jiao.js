(function() {
  "use strict";
  const M = window.JIAO_M, H = window.R370_H;
  if (!M || !H || !window.JCH || window.R1305 || !window.R631 || typeof drawUnit !== "function" || typeof createImageBitmap !== "function" || new URLSearchParams(location.search).has("oldjiao")) return;
  const DIR = "r1305jiao/", V = M.v || "?v=1", nowS = () => performance.now() / 1e3, MEM = window.R846Memory || {}, C = {
    HALF: 0.5,
    POS: [250, 590],
    NG: 22,
    NQ: 4,
    HQ: 4,
    PK: 2,
    NH: 46,
    NUM: [12800, 290, 38, 20],
    HORN: 5.5,
    RIFT: 4.5,
    LOW: 0.06
    /* 寒蛟的数。NUM：血、攻、防、身法；HORN 角芒、RIFT 双角裂渊各几倍；LOW：双角裂渊没放过之前，血最多打到几成 */
  }, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = JL.sm;
  const isJ = (u) => !!(u && u.side === "enemy" && /^寒蛟/.test(u.name || "")), heroes = (b) => H.heroes(b), pick = (b) => {
    const L2 = heroes(b);
    return L2[Math.floor(Math.random() * L2.length)];
  }, B = () => typeof battle !== "undefined" ? battle : null;
  const P1 = ["jhorn", "jfang", "jfangl"], P2 = ["jstormb", "jstormf", "jfreeze", "jfang", "jfangl", "jspb", "jspf", "jhorn", "jrift"];
  const SEA1 = ["wei1", "xi1", "lang1", "dian1", "lei1"], SEA2 = ["xi1", "lang2", "dian1", "lei1"], load = (two) => {
    if (window.JSHUI) JSHUI.want(two ? SEA2 : SEA1);
    if (two === 0 || !two) JQFX.want(P1);
    if (two) JQFX.want(P2);
    leiLoad();
    JL.load();
    SUO.load();
    JCH.load(two !== 0);
    lamp();
  }, readyNow = () => JL.ready() && SUO.ready() && JCH.ready(0) && JQFX.ready(P1);
  let bgOld = null;
  function lamp() {
    const im = JCH.img("bg1");
    if (typeof IMG === "undefined" || !im) return;
    const go = () => {
      if (im.naturalWidth && IMG.bg_hantan !== im) {
        bgOld = IMG.bg_hantan;
        IMG.bg_hantan = im;
      }
    };
    im.complete ? go() : im.addEventListener("load", go, { once: true });
  }
  function drop() {
    if (bgOld) {
      IMG.bg_hantan = bgOld;
      bgOld = null;
    }
    JQFX.drop();
    leiFree();
    window.JSHUI && JSHUI.free();
    JL.free();
    SUO.free();
    JCH.free();
    X = L = null;
    hush();
  }
  if (MEM.onBattleEnd) MEM.onBattleEnd(drop);
  const mute = () => {
    try {
      return document.hidden || typeof AUD !== "undefined" && (AUD.muted || !AUD.mode);
    } catch (e) {
      return false;
    }
  };
  const snd = (k, vol = 0.9, ms = 0) => {
    const go = () => {
      if (mute() || !(M.snd || []).includes(k)) return;
      try {
        const a = new Audio(DIR + "snd/" + k + ".mp3" + V);
        a.volume = Math.min(1, vol) * (talking() ? 0.5 : 1);
        LOUD.add(a);
        a.onended = () => LOUD.delete(a);
        a.play().catch(() => {
        });
      } catch (e) {
      }
    };
    if (ms > 0) setTimeout(go, ms);
    else go();
  };
  const LOUD = /* @__PURE__ */ new Set();
  let talkEnd = 0;
  const talking = () => !!(cur && !cur.paused && !cur.ended && nowS() < talkEnd);
  const LOOP = {};
  function loop(k, vol) {
    const o = LOOP[k];
    if (!vol) {
      if (o) {
        o.pause();
        delete LOOP[k];
      }
      return;
    }
    if (o) {
      o.volume = vol;
      return;
    }
    if (mute() || !(M.snd || []).includes(k)) return;
    try {
      const a = LOOP[k] = new Audio(DIR + "snd/" + k + ".mp3" + V);
      a.loop = true;
      a.volume = vol;
      a.play().catch(() => {
      });
    } catch (e) {
    }
  }
  const hush = () => {
    for (const k in LOOP) loop(k, 0);
  };
  const SAY = M.say || {};
  let cur = null, SUB = null, said = {};
  function shout(id) {
    const q = SAY[id];
    if (!q || !q.t) return 0;
    const d = q.d || Math.max(1.6, q.t.length * 0.2);
    SUB = { s: q.t, p: q.p, t0: nowS(), d };
    try {
      cur && cur.pause();
    } catch (e) {
    }
    cur = null;
    try {
      if (!mute() && localStorage.getItem("r227_vo_off") !== "1" && q.v !== 0) {
        const a = cur = new Audio(DIR + "vo/" + id + ".mp3" + V);
        a.volume = 1;
        talkEnd = nowS() + (q.sp || d) - 0.1;
        for (const z of LOUD) if (!z.ended && !z.paused) z.volume *= 0.4;
        for (const k in LOOP) {
          const z = LOOP[k], v0 = z.volume;
          z.volume = v0 * 0.5;
          setTimeout(() => {
            if (LOOP[k] === z && z.volume < v0) z.volume = v0;
          }, (q.sp || d) * 1e3);
        }
        quiet(0.3, Math.max(600, (q.sp || d) * 1e3 - 100), 420);
        a.play().catch(() => {
        });
      }
    } catch (e) {
    }
    return q.sp || d;
  }
  let gl = -1;
  const growl = (vol = 0.9, ms = 0) => {
    gl = (gl + 1 + Math.floor(Math.random() * 3)) % 4;
    snd(["roar_bite", "roar_low", "roar_tail", "roar_horn"][gl], vol, ms);
  };
  const once = (id) => {
    if (said[id]) return 0;
    said[id] = 1;
    return shout(id);
  };
  const say = (id, hit, p = 0.34) => {
    if (said[id] && Math.random() >= p) return 0;
    said[id] = 1;
    return Math.max(0, shout(id) + 0.1 - hit);
  };
  function drawSub(c) {
    if (!SUB) return;
    const t = nowS() - SUB.t0, a = Math.min(1, t * 6) * Math.min(1, (SUB.d + 0.5 - t) * 3);
    if (a <= 0) {
      if (t > 0.05) SUB = null;
      return;
    }
    c.save();
    {
      const z = window.__R83ZOOM && window.__R83ZOOM();
      if (z) {
        c.translate(z.px, z.py);
        c.scale(1 / z.s, 1 / z.s);
        c.translate(-z.px - (z.dx || 0), -z.py - (z.dy || 0));
      }
    }
    c.globalAlpha *= a;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `44px ${typeof BRUSH !== "undefined" ? BRUSH : FONT}`;
    textOutline(SUB.p ? SUB.p.reduce((z, w) => t >= w[0] ? w[1] : z, "") : SUB.s, 640, B() && !B()._cineHide ? typeof S !== "undefined" && S.toast ? 540 : 622 : 664, "#dff4ff", "#041020", 10);
    c.restore();
  }
  let X = null, L = null, base = null;
  const KEY = "yw_tw_jiao_new";
  if (typeof VSPRITE_ADD === "function") {
    VSPRITE_ADD(KEY, "../r1305jiao/dot", { idleEnd: 0, impact: 1, n: 1, cols: 1, fw: 420, fh: 470, footX: 210, footY: 450, fps: 8 }, 470, false, false);
    (window.VS_SCALE = window.VS_SCALE || {})[KEY] = 1;
  }
  const num = (e) => {
    const q = C.NUM;
    if (e.maxhp === q[0] && e._njk) return;
    const f = Math.max(0, Math.min(1, e.hp / e.maxhp));
    e.maxhp = q[0];
    e.hp = Math.max(1, Math.round(q[0] * f));
    e.atk = Math.round(q[1] * (e._rage ? 1.12 : 1));
    e.def = q[2];
    e.spd = e._rage ? Math.round(q[3] * 1.12) : q[3];
    e._njk = 1;
    if (e._r684) e._r684.form = null;
  };
  function wear(e) {
    num(e);
    L = JL.make();
    X = JCH.make(L);
    e._jj = { L, X, under: false };
    e._key0 = e.key;
    e.key = KEY;
    e._vk = void 0;
    e._va = null;
    e._noR377 = true;
    e._r712on = 0;
    e.h = 470;
    e.x = C.POS[0];
    e.y = C.POS[1];
    e.ox = e.oy = 0;
    base = e;
    {
      const bt = B();
      if (bt) bt.quietCrit = 1;
    }
    X.slap = () => {
      if (!L.mv) snd("dive", 0.22);
    };
    let pullAt = -9;
    X.pull = (id) => {
      const q = nowS();
      if (q - pullAt < (id === "old" ? 2.4 : 3.2)) return;
      pullAt = q;
      snd("chain_pull", 0.24);
    };
    X.pre.push(stormBack);
    X.post.push(stormFront);
    X.mid.push(() => {
    });
    SUB = null;
    said = {};
    flow();
  }
  window.R377_BODY = /* @__PURE__ */ ((o) => function(u) {
    if (!u || !u._jj) return o ? o.apply(this, arguments) : false;
    return true;
  })(window.R377_BODY);
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    if (!isJ(u) || !B()) return o.apply(this, arguments);
    if (!u._jj) {
      if (!readyNow()) {
        load();
        return;
      }
      wear(u);
      u._r631entry = 0;
      emerge();
    }
    if (!u.alive) {
      if (!u._jj.dead) {
        u._jj.dead = nowS();
        fallen(u);
      }
      return;
    }
    if (u.hurt > 0.6 && !L.mv && !L.way && nowS() - (u._jj.hit0 || 0) > 0.6) {
      u._jj.hit0 = nowS();
      L.act("hurt");
    }
    const n = u.name, own = Object.prototype.hasOwnProperty.call(ctx, "ellipse"), e0 = ctx.ellipse;
    u.name = "⁠" + n;
    ctx.ellipse = function(x, y, a, b) {
      if (Math.abs(a - u.h * 0.26) < 0.05 && Math.abs(b - u.h * 0.06) < 0.05) return;
      return e0.apply(this, arguments);
    };
    try {
      return o.apply(this, arguments);
    } finally {
      u.name = n;
      if (own) ctx.ellipse = e0;
      else delete ctx.ellipse;
    }
  })(drawUnit);
  let back = null, front = null, glow = null;
  function flow() {
    const b = B();
    if (back && back.b === b) return;
    back = addFx({ life: 1e9, layer: 0, draw(f) {
      if (B() !== b || !X) {
        f.life = 0;
        back = null;
        hush();
        return;
      }
      if (window.GUANG) {
        JQFX.push = 1 + 0.5 * Math.min(1, (PN.n || 0) / 26) * Math.exp(-Math.max(0, nowS() - PN.t) / 0.13);
        GUANG.begin(ctx);
        const i = glow ? FX.indexOf(glow) : -1;
        if (i >= 0 && i < FX.length - 1) {
          FX.splice(i, 1);
          FX.push(glow);
        }
      }
      try {
        moveBody();
        X.draw(ctx);
      } catch (e) {
        console.warn("R1305 draw", e);
      }
      calm();
    } });
    back.b = b;
    front = addFx({ life: 1e9, layer: 2, draw(f) {
      if (B() !== b || !X) {
        f.life = 0;
        return;
      }
      drawSub(ctx);
    } });
    glow = addFx({ life: 1e9, layer: 1, draw(f) {
      if (B() !== b || !X) {
        f.life = 0;
        glow = null;
        return;
      }
      if (window.GUANG) GUANG.end(ctx, { k: 1 + 0.25 * X.p2 });
    } });
  }
  let tugAt = 0;
  function calm() {
    if (X && X.sink && L) {
      const q = clamp((nowS() - X.sink) / (X.sinkD || 1.75), 0, 1);
      L.dy = 1180 * q * q * (1.6 - 0.6 * q);
      L.dx = 40 * q;
    }
    if (!X || !base || !base.alive) return;
    const t = nowS();
    loop("vortex_loop", X.vs > 0.1 ? 0.22 * X.vs : 0);
    if (!L.mv && !L.way && X.p2 > 0.9 && t > tugAt) {
      if (tugAt) {
        L.act("tug");
        snd("chain_pull", 0.4);
        X.flare = 0.8;
        setTimeout(() => {
          if (X) X.to("flare", 0, 0.5);
        }, 200);
      }
      tugAt = t + 3.4 + Math.random() * 2.6;
    }
  }
  const atMouth = (k = 1) => () => L && L.mouth ? [(L.mouth[0] - 553) * k, (L.mouth[1] - 297) * k] : [0, 0], atHorn = (x, y, k = 1) => () => {
    const p = L.at(1, 1010, 170);
    return [(p[0] - x) * k, (p[1] - y) * k];
  };
  let storm = 0;
  const looped = (n, a) => {
    if (a > 0.01 && JQFX.M[n]) JQFX.at(ctx, n, 1 + Math.floor(nowS() * 16) % 16, a);
  };
  function stormBack() {
    storm += ((X.p2 > 0.9 && !L.gone && base && base.alive ? 1 : 0) - storm) * 0.05;
    looped("jstormb", storm * 0.62);
  }
  function stormFront() {
    looped("jstormf", storm * 0.28);
    if (X.horn > 0.01) hornLight(X.horn);
  }
  function hornLight(a) {
    if (!(window.JQFX && JQFX.M.jhorn) || !L.tips) return;
    const [p, q] = L.tips, x = nowS(), f = 13 + x * 18 % 12, k = (X.p2 > 0.5 ? 0.58 : 0.46) * (0.8 + 0.3 * Math.min(1, a)), one = (P, ax, x0) => {
      ctx.save();
      ctx.translate(P[0], P[1]);
      ctx.scale(k, k);
      ctx.translate(-ax, -254);
      JQFX.clip(ctx, x0, -20, 320, 520, () => JQFX.at(ctx, "jhorn", f, Math.min(1, a * 1.3)));
      ctx.restore();
    };
    one(p, 528, 320);
    one(q, 112, 0);
  }
  const PN = { t: -9, x: 0, y: 0 };
  let CAMK = null;
  function cam(...k) {
    const t0 = nowS(), b = B(), end = k[k.length - 1][0];
    CAMK = k;
    const zf = () => {
      const t = nowS() - t0, q = nowS() - PN.t;
      if (CAMK !== k || B() !== b || !b || t > end && q > 0.2) {
        if (window.__R83ZOOM === zf) window.__R83ZOOM = null;
        return null;
      }
      let i = 0;
      while (i < k.length - 2 && t > k[i + 1][0]) i++;
      const a = k[i], c = k[i + 1], u = clamp((t - a[0]) / Math.max(1e-3, c[0] - a[0]), 0, 1), e = c[4] === "snap" ? 1 - Math.pow(1 - u, 4) : c[4] === "in" ? u * u * u : sm(u), m = (j) => a[j] + (c[j] - a[j]) * e, p = q < 0.2 ? Math.exp(-q / 0.05) * Math.cos(q * 34) : 0;
      return { s: m(1) * (1 + 0.022 * Math.abs(p) + (p ? Math.hypot(PN.x, PN.y) * Math.abs(p) / 560 : 0)), px: m(2), py: m(3), dx: PN.x * p, dy: PN.y * p };
    };
    window.__R83ZOOM = zf;
  }
  function punch(n) {
    PN.n = n;
    PN.t = nowS();
    PN.x = Math.min(16, n * 0.55);
    PN.y = Math.min(9, n * 0.3);
    if (!window.__R83ZOOM) cam([0, 1, 640, 360], [0.2, 1, 640, 360]);
  }
  const QT = {};
  function quiet(v, ms, back2 = 200) {
    if (window.__onquiet) window.__onquiet(v, ms, back2);
    try {
      if (!AUD.musicGain) return;
      const g = AUD.musicGain.gain, t = AC.currentTime;
      if (!QT.on) QT.base = g.value;
      QT.on = 1;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(QT.base * v, t + 0.14);
      g.setValueAtTime(QT.base * v, t + ms / 1e3);
      g.linearRampToValueAtTime(QT.base, t + (ms + back2) / 1e3);
      clearTimeout(QT.h);
      QT.h = setTimeout(() => {
        QT.on = 0;
      }, ms + back2 + 80);
    } catch (e) {
    }
  }
  let BODY = null;
  const body = (...k) => {
    BODY = { k, t0: nowS() };
  };
  function moveBody() {
    if (!L || X && X.sink || !BODY) return;
    const { k, t0 } = BODY, t = nowS() - t0;
    let i = 0;
    while (i < k.length - 2 && t > k[i + 1][0]) i++;
    const a = k[i], c = k[i + 1], u = clamp((t - a[0]) / Math.max(1e-3, c[0] - a[0]), 0, 1), e = c[4] === "snap" ? 1 - Math.pow(1 - u, 3) : c[4] === "in" ? u * u * u : sm(u);
    L.dx = (a[1] + (c[1] - a[1]) * e) / JL.K;
    L.dy = (a[2] + (c[2] - a[2]) * e) / JL.K;
    L.scale = a[3] + (c[3] - a[3]) * e;
    if (t > k[k.length - 1][0]) BODY = null;
  }
  function wind(T, o = {}) {
    const f = o.f || [500, 270], h = o.hold || 0.5, k = o.k || 1.12;
    cam([0, 1, ...f], [T - 0.12, o.z || 1.1, ...f], [T + 0.07, 1, ...f, "snap"], [T + 1.6, 1, 640, 360]);
    body([0, 0, 0, 1], [Math.max(0.01, T - 0.5), 0, 0, 1], [T - 0.1, -(o.back || 40), -(o.up || 16), 1.03], [T + 0.05, o.fwd || 0, o.down || 0, k, "snap"], [T + h, (o.fwd || 0) * 0.92, (o.down || 0) * 0.9, k - 0.01], [T + h + 0.9, 0, 0, 1]);
  }
  let cineN = 0;
  const cine = (on) => {
    const b = B();
    if (!b) return;
    if (on) {
      if (!cineN++) cine.old = b._cineHide;
      b._cineHide = 1;
    } else if (cineN && !--cineN) b._cineHide = cine.old;
  };
  const holdSeq = (n, h = []) => {
    const q = [];
    for (let i = 0; i < n; i++) {
      const e = h.find((z) => z[0] === i);
      for (let j = 0; j < (e ? e[1] : 1); j++) q.push(i);
    }
    return q;
  };
  const label = (t, c = "#dff6ff", s = 66) => {
    if (!window.JIAO_NOLABEL) floatText(812, 262, t, c, s, 1.5, BRUSH);
  }, clock = () => {
    const t0 = performance.now();
    return (s) => sleep(Math.max(0, s * 1e3 - (performance.now() - t0)));
  }, shake = (n) => {
    if (n >= 12) punch(n);
  }, flash = (a, c = "#9fd4ff") => {
    S.flash = a;
    S.flashColor = c;
  };
  function hurt(e, P, mult, crit = 0.08) {
    if (!P || !P.alive) return 0;
    const r = dmgCalc(e, P, mult, crit), d = Math.round(r.d * H.guard(P));
    applyDamage(P, d, r.crit);
    return d;
  }
  async function all(e, b, mult, gauge, word, gap = 90) {
    b._aoe = 1;
    try {
      for (const P of heroes(b).sort((x, y) => x.x - y.x)) {
        const g = P.buffs && (P.buffs.def || P.buffs.shield);
        hurt(e, P, mult, 0.05);
        if (!g && P.alive && gauge) {
          P.gauge = Math.min(P.gauge, gauge);
          if (word) floatText(P.x, P.y - P.h - 30, word, "#bfeaff", 36);
        }
        await sleep(gap);
      }
    } finally {
      b._aoe = 0;
    }
  }
  function strain(T, k = 1) {
    if (!X) return;
    X.to("grip", 0.45 * k, Math.max(0.1, T - 0.1));
    setTimeout(() => {
      if (X) {
        X.to("grip", 1.25 * k, 0.07);
        setTimeout(() => X && X.to("grip", 0, 0.9), 380);
      }
    }, T * 1e3 + 160);
  }
  const act = (n) => {
    L.way = null;
    L.edge = n === "slam" || n === "fall" ? 0 : 1;
    return L.act(n);
  }, bright = (v, d = 0.25) => {
    if (X) X.to("flare", v, d);
  };
  const FCH = [[0, 30, 566], [11, 545, 585], [15, 540, 585], [18, 573, 501], [19, 605, 523], [20, 653, 576], [21, 672, 645], [22, 693, 680], [23, 747, 685], [24, 760, 693], [30, 1053, 605], [31, 1133, 635], [32, 1107, 315], [33, 867, 315], [34, 645, 339], [35, 475, 328], [36, 547, 320], [37, 493, 413], [38, 493, 475], [39, 480, 545], [61, 300, 560]];
  function jaws(P, T, k = 1) {
    const s = (P.h || 250) / 270 * k, D = 26 / 24, st = Math.max(0, T - 8.4 / 24);
    setTimeout(() => {
      if (!X) return;
      fx24(D, (x) => {
        const f = 1 + x * 24;
        ctx.save();
        ctx.translate(P.x, P.y + 6);
        ctx.scale(s, s);
        ctx.translate(-380, -560);
        JQFX.at(ctx, "jfang", f, 1);
        JQFX.at(ctx, "jfangl", f, 1);
        ctx.restore();
      });
    }, st * 1e3);
  }
  async function bite(e, b, P, mult, nm = "寒齿") {
    if (nm) label(nm, "#dcecff");
    const w = 0.05, t = clock();
    dim(0.44, w + 0.5);
    await t(w);
    act("bite");
    strain(0.6, 0.9);
    bright(0.6, 0.3);
    snd("roar_bite", 0.95, 60);
    snd("bite", 0.8, 180);
    jaws(P, 0.6);
    mirrorOn(1.9, (x) => 0.4 * sm((x - 0.4) / 0.2) * (1 - sm((x - 1.2) / 0.6)));
    await t(w + 0.6);
    snd("snap", 1);
    snd("ice_bite", 0.9);
    punch(22);
    hurt(e, P, mult);
    await t(w + 0.95);
    snd("burst", 0.4);
    dim(0, 0.7);
    bright(0, 0.6);
    await t(w + 1.7);
    return true;
  }
  const fx24 = (dur, draw, layer = 1) => addFx({ life: dur, layer, draw(f) {
    try {
      draw(f.t);
    } catch (e) {
      console.warn("R1305 qfx", e);
      f.life = 0;
    }
  } });
  const wide = (n, f, A, Z, w = 1, op = 1) => {
    const a = Math.atan2(Z[1] - A[1], Z[0] - A[0]);
    ctx.save();
    ctx.translate(A[0], A[1]);
    ctx.rotate(a);
    ctx.scale(1, w);
    ctx.rotate(-a);
    ctx.translate(-A[0], -A[1]);
    JQFX.ray(ctx, n, f, A, Z, op);
    ctx.restore();
  };
  const RF = { L: [], t: -9, m: 0 };
  function mirrorOn(dur, amp) {
    const b = B(), t0 = nowS(), cv0 = ctx.canvas;
    fx24(dur, (x) => {
      const m = RF.m = amp(x);
      if (m <= 0.01 || nowS() - RF.t > 0.25) return;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const q of RF.L) {
        ctx.globalAlpha = m;
        ctx.drawImage(q.c, q.x - q.w / 2, q.y - 2, q.w, q.h * 0.86);
      }
      ctx.restore();
    }, 0);
    fx24(dur, () => {
      if (RF.m <= 0.01 || B() !== b) return;
      const M2 = ctx.getTransform(), k = M2.a;
      RF.t = nowS();
      heroes(b).forEach((P, i) => {
        const w = 250, h = (P.h || 250) * 1.02, q = RF.L[i] || (RF.L[i] = { c: Object.assign(document.createElement("canvas"), { width: 150, height: 160 }) });
        q.x = P.x;
        q.y = P.y;
        q.w = w;
        q.h = h;
        const g = q.c.getContext("2d");
        g.globalCompositeOperation = "copy";
        g.save();
        g.translate(0, 160);
        g.scale(1, -1);
        g.drawImage(cv0, (P.x - w / 2) * k + M2.e, (P.y - h) * M2.d + M2.f, w * k, h * M2.d, 0, 0, 150, 160);
        g.restore();
        g.globalCompositeOperation = "destination-in";
        const r = g.createLinearGradient(0, 0, 0, 160);
        r.addColorStop(0, "rgba(0,0,0,.95)");
        r.addColorStop(0.5, "rgba(0,0,0,.45)");
        r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 150, 160);
        const r2 = g.createLinearGradient(0, 0, 150, 0);
        r2.addColorStop(0, "rgba(0,0,0,0)");
        r2.addColorStop(0.24, "#000");
        r2.addColorStop(0.76, "#000");
        r2.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r2;
        g.fillRect(0, 0, 150, 160);
      });
      RF.L.length = Math.min(RF.L.length, heroes(b).length);
    }, 2);
  }
  let FC = null;
  const veil = (x0, x1, draw) => {
    if (!FC) FC = Object.assign(document.createElement("canvas"), { width: 960, height: 540 });
    const c = FC.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.clearRect(0, 0, 960, 540);
    c.setTransform(0.75, 0, 0, 0.75, 0, 0);
    draw(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "destination-in";
    const r = c.createLinearGradient(x0 * 0.75, 0, x1 * 0.75, 0);
    r.addColorStop(0, "rgba(0,0,0,0)");
    r.addColorStop(1, "#000");
    c.fillStyle = r;
    c.fillRect(0, 0, 960, 540);
    ctx.drawImage(FC, 0, 0, 960, 540, 0, 0, 1280, 720);
    {
      const G = window.GUANG && GUANG.of(ctx);
      if (G) {
        G.save();
        G.globalAlpha = 0.42;
        G.drawImage(FC, 0, 0, 960, 540, 0, 0, 1280, 720);
        G.restore();
      }
    }
  };
  const lit = (dur, k) => fx24(dur, (x) => {
    const im = JCH.img(X.p2 > 0.5 ? "bg3" : "bg1"), a = k(x);
    if (a <= 0.01 || !im.complete) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let v = a; v > 0.01; v -= 1) {
      ctx.globalAlpha = Math.min(1, v);
      ctx.drawImage(im, 0, 0, 1280, 720);
    }
    ctx.restore();
  }, 0);
  async function breath(e, b, mult) {
    const on = window.JSHUI && JSHUI.ok("xi1");
    if (!on) return bite(e, b, pick(b), mult * 1.6);
    JSHUI.prime("xi1", 0);
    label("寒息", "#cfe6ff", 72);
    const t = clock(), S0 = 0.78, K = 1.25, D = 83 / 24 / K, G0 = -0.16, G1 = 0.36, g = (x) => G0 + (G1 - G0) * sm((x - 0.16) / 1.35), hitAt = (a) => {
      let x = 0;
      while (x < 1.6 && g(x) < a) x += 0.01;
      return S0 + x;
    };
    dim(0.62, 0.6);
    await t(0);
    strain(0.94);
    act("xi");
    snd("charge_in", 0.8, 60);
    bright(0.8, 0.5);
    cam([0, 1, 560, 330], [S0 - 0.04, 1.05, 520, 320], [S0 + 0.08, 1, 860, 420, "snap"], [S0 + 2.4, 1, 640, 360]);
    await t(S0);
    snd(on ? "leng" : "ice_beam", 1);
    punch(20);
    X.hit(520, 560, 1.4, 0.9);
    if (on) {
      const q = JSHUI.start("xi1", 0, K), x0 = X;
      lit(D, (x) => (x < 0.07 ? 0.8 * x / 0.07 : 0.3 + 0.5 * Math.exp(-(x - 0.07) / 0.12) + 0.05 * Math.sin(x * 47)) * (1 - sm((x - 1.98) / 0.25)));
      fx24(D, (x) => {
        if (X !== x0) return;
        const a = g(x), M2 = L.mouth;
        JSHUI.ray(ctx, q, M2, [M2[0] + Math.cos(a) * 100, M2[1] + Math.sin(a) * 100], { s: 0.8, w: 1.22 + 0.05 * Math.sin(x * 61), a: 1, g: 0.22 });
      });
      setTimeout(q.stop, D * 1e3 + 30);
    }
    const Ps = heroes(b).map((P) => ({ P, at: hitAt(Math.atan2(P.y - P.h * 0.5 - 372, P.x - 640)) })).sort((x, y) => x.at - y.at);
    for (const { P, at } of Ps) {
      await t(at);
      punch(18);
      snd("ice_bite", 0.55);
      hurt(e, P, mult * 0.7, 0.05);
      if (P.alive && !(P.buffs && (P.buffs.def || P.buffs.shield))) {
        P.gauge = Math.min(P.gauge, -25);
        floatText(P.x, P.y - P.h - 30, "冻住", "#bfeaff", 36);
      }
      fx24(0.9, (x) => {
        P.ox = 18 * sm(x / 0.08) * (1 - sm((x - 0.3) / 0.5));
        if (x > 0.87) P.ox = 0;
      }, 0);
    }
    await t(S0 + 1.72);
    punch(24);
    await all(e, b, mult * 0.3, 0, "", 60);
    dim(0, 1.2);
    bright(0, 0.8);
    await t(S0 + 2.9);
    return true;
  }
  const reel = (n, o = {}) => {
    const N = JQFX.M[n].length, fps = o.fps || 22, [px, py] = o.pin || [640, 640], k = o.k || 1;
    fx24(N / fps, (x) => {
      ctx.save();
      ctx.translate(px + (o.dx || 0), py + (o.dy || 0));
      ctx.scale(k, k);
      ctx.translate(-px, -py);
      JQFX.at(ctx, n, 1 + x * fps, o.op || 1);
      ctx.restore();
    }, o.layer == null ? 1 : o.layer);
  };
  function sea(n, o) {
    const q = JSHUI.start(n, o.from, o.rate), end = o.to, env = () => {
      const t = q.t();
      return sm((t - o.from) / 0.16) * (1 - sm((t - end + 0.7) / 0.7));
    }, dur = (end - o.from) / o.rate, x0 = X;
    const pre = (c) => {
      if (X !== x0) return;
      const a = env();
      X.sea = a;
      JSHUI.back(c, q, a);
      if (X.dark > 3e-3 && a > 0.01) {
        c.fillStyle = `rgba(3,8,28,${X.dark * (1 - 0.42 * X.p2) * a})`;
        c.fillRect(-40, -40, 1360, 800);
      }
    }, post = (c) => {
      if (X !== x0) return;
      const t = q.t(), d = o.dip;
      if (d) JSHUI.dip(c, q, env() * sm((t - d[0]) / 0.3) * (1 - sm((t - d[1]) / 0.5)), 0, d[2], d[3], 720 - d[2], d[4]);
    };
    X.pre.push(pre);
    X.post.unshift(post);
    setTimeout(() => {
      if (X !== x0) return;
      X.pre = X.pre.filter((f) => f !== pre);
      X.post = X.post.filter((f) => f !== post);
      X.sea = 0;
      q.stop();
    }, dur * 1e3 + 40);
    fx24(dur, () => {
      const t = q.t(), f = o.feet;
      if (f) {
        const a = env() * sm((t - f[0]) / 0.25) * (1 - sm((t - f[1]) / 0.6));
        if (a > 0.01) for (const P of heroes(B())) JSHUI.feet(ctx, q, a * 0.86, P.x, P.y);
      }
      JSHUI.front(ctx, q, sm((t - o.f0) / 0.1) * (1 - sm((t - o.f1) / 0.35)) * 0.97);
    });
    return q;
  }
  function shove(at, n = 30) {
    setTimeout(() => {
      const b = B();
      if (!b || !X) return;
      heroes(b).forEach((P, i) => fx24(1, (x) => {
        const u = Math.max(0, x - i * 0.06);
        P.ox = n * sm(u / 0.1) * (1 - sm((u - 0.22) / 0.6));
        if (x > 0.97) P.ox = 0;
      }, 0));
    }, at * 1e3);
  }
  async function tail(e, b, mult) {
    if (!window.JSHUI || !JSHUI.ok("lang1")) return tailLite(e, b, mult);
    JSHUI.prime("lang1", 0.42);
    label("掠潮", "#dcecff", 74);
    const t = clock(), K = 1.3, F0 = 0.42, S0 = 0.34, at = (c) => S0 + (c - F0) / K, T = at(2.4);
    dim(0.22, 0.5);
    bright(0.5, 0.4);
    cam([0, 1, 640, 360], [S0 + 0.2, 1.03, 460, 400], [at(1.95), 1.06, 620, 330], [T + 0.02, 1, 900, 430, "snap"], [T + 1.8, 1, 640, 360]);
    body([0, 0, 0, 1], [0.3, -26, 6, 1], [0.62, 46, 10, 1.05, "snap"], [T, 30, 6, 1.04], [T + 1.1, 0, 0, 1]);
    act("tide");
    strain(0.5, 0.8);
    snd("roar_tail", 1, 60);
    snd("tail", 0.8, 300);
    await t(S0);
    snd("sea1", 1);
    X.hit(330, 580, 1.8, 1.2);
    sea("lang1", { from: F0, rate: K, to: 5, f0: 1.55, f1: 3.42, feet: [2.6, 4.5], dip: [0.75, 3.6, 470, 620, 610] });
    await t(at(1.05));
    shake(8);
    await t(at(2.08));
    punch(16);
    shove(T - at(2.08));
    await t(T);
    punch(30);
    await all(e, b, mult, 0, "", 80);
    bright(0, 0.8);
    await t(at(3.2));
    dim(0, 1);
    await t(at(4.7));
    return true;
  }
  async function tailLite(e, b, mult, nm = "掠潮") {
    label(nm, "#dcecff", 74);
    const t = clock();
    dim(0.3, 0.5);
    wind(0.8, { fwd: 60, down: 20, k: 1.12, hold: 0.7, back: 70, f: [430, 470], z: 1.08 });
    act(X.p2 > 0.5 ? "spike" : "tide");
    snd("roar_tail", 1, 60);
    snd("tail", 0.9, 380);
    await t(0.78);
    X.hit(430, 600, 2.2, 2.2);
    snd("burst", 1);
    punch(20);
    for (const P of heroes(b)) X.fx.push({ k: "splash", x: P.x, y: P.y + 8, s: 1.5, t0: nowS() + 0.28, d: 0.8, fps: 20 });
    await t(1.2);
    punch(26);
    await all(e, b, mult, 0, "", 70);
    dim(0, 1);
    await t(2.6);
    return true;
  }
  async function slam(e, b, P, mult) {
    const wet = window.JSHUI && JSHUI.ok("wei1");
    if (wet) JSHUI.prime("wei1", 0.45);
    label("尾击", "#dcecff");
    const T = 0.92, t = clock();
    dim(0.22, 0.4);
    bright(0.5, 0.3);
    cam([0, 1, 700, 380], [T - 0.06, 1.05, 800, 420], [T + 0.06, 1, 900, 470, "snap"], [T + 1.2, 1, 640, 360]);
    body([0, 0, 0, 1], [T - 0.3, -30, -8, 1.02], [T, 46, 6, 1.05, "snap"], [T + 0.34, 42, 6, 1.05], [T + 1, 0, 0, 1]);
    setTimeout(() => {
      if (X && L) act("slam");
    }, 70);
    snd("roar_tail", 1);
    snd("tail", 1, 300);
    X.hit(440, 600, 1.4, 1.2);
    if (wet) {
      const K = 1.4, F0 = 0.45, S0 = T - (1.5 - F0) / K;
      setTimeout(() => {
        if (!X) return;
        snd("sea3", 0.95);
        sea("wei1", { from: F0, rate: K, to: 3.3, f0: 1.1, f1: 2.15, feet: [1.7, 2.8] });
      }, S0 * 1e3);
    }
    if (!wet) setTimeout(() => {
      if (X) X.fx.push({ k: "splash", x: P.x, y: P.y + 8, s: 1.8, t0: nowS(), d: 0.8, fps: 20 });
    }, (T - 0.04) * 1e3);
    await t(T + 0.01);
    punch(28);
    if (!wet) snd("burst", 1);
    snd("bite", 0.6);
    {
      const o0 = P.ox || 0;
      fx24(0.8, (x) => {
        P.ox = 30 * sm(x / 0.08) * (1 - sm((x - 0.2) / 0.5));
        if (x > 0.77) P.ox = 0;
      }, 0);
    }
    hurt(e, P, mult);
    bright(0, 0.6);
    dim(0, 1.1);
    await t(T + 1.35);
    return true;
  }
  async function charge(e, b, two) {
    e._charge = null;
    toast(two ? "寒蛟把整座大阵的光都吸到了角上——下一下最狠，防御！" : "寒蛟的龙角亮了起来——下一下最狠，防御！", 2600);
    growl(0.75, 120);
    X.to("horn", two ? 1.5 : 1, 0.6);
    X.to("halo", two ? 2.6 : 1.9, 0.8);
    bright(two ? 1.2 : 0.7, 0.6);
    snd("rune_on", 0.8);
    snd("ice", 0.4, 700);
    shake(5);
    L.act("tug");
    e._jj.horn = 1;
    e._jj.under = true;
    await sleep(1500);
    return true;
  }
  async function hornsOff(e) {
    e._jj.horn = 0;
    e._jj.under = false;
    X.to("horn", 0, 0.5);
    X.to("halo", X.p2 > 0.5 ? 1.5 : 0.9, 0.9);
    bright(0, 0.7);
  }
  const wide1 = (fn) => async (e, b, mult) => {
    cine(true);
    try {
      return await fn(e, b, mult);
    } finally {
      cine(false);
    }
  };
  const horns = wide1(horns0), abyss = wide1(abyss0);
  function gather(T, D, k = 1) {
    const x0 = X, on = window.JSHUI && JSHUI.ok("dian1"), rate = 46 / 24 / D;
    if (on) JSHUI.prime("dian1", 0);
    setTimeout(() => {
      if (X !== x0) return;
      snd("dian", 0.9);
      if (!on) return;
      const q = JSHUI.start("dian1", 0, rate), cen = () => {
        const [p, r] = L.tips || [[470, 90], [560, 80]], h = L.at(1, 1010, 170);
        return [((p[0] + r[0]) / 2 + h[0]) / 2, ((p[1] + r[1]) / 2 + h[1]) / 2];
      };
      lit(D, (x) => (0.05 + 0.16 * x / D) * k * (0.5 + 0.5 * Math.sin(x * 31) * Math.sin(x * 12.7)));
      fx24(D, (x) => {
        if (X !== x0) return;
        const c = cen();
        JSHUI.light(ctx, q, c[0], c[1], 0, 0.92 * k, 0.92 * k, 0.8 * sm(x / 0.2), 0.2);
      });
      setTimeout(q.stop, D * 1e3 + 30);
    }, Math.max(0, T - D) * 1e3);
  }
  function bolts(c0, K, W, G) {
    const x0 = X;
    if (!(window.JSHUI && JSHUI.ok("lei1"))) return;
    const q = JSHUI.start("lei1", c0, K), D = (72 / 24 - c0) / K, H2 = [0.04, 0.8, 1.58].map((v) => (v - c0) / K), nth = (x) => x < H2[1] - 0.02 ? 0 : x < H2[2] - 0.02 ? 1 : 2;
    lit(D, (x) => {
      let a = 0;
      H2.forEach((h, i) => {
        if (h > -0.05 && x >= h) a += G[i] * Math.exp(-(x - h) / [0.1, 0.1, 0.17][i]);
      });
      return a;
    });
    fx24(D, (x) => {
      if (X !== x0) return;
      const i = nth(x), [p, r] = L.tips || [[600, 220], [640, 230]];
      heroes(B()).sort((u, v) => u.x - v.x).forEach((P, k) => JSHUI.ray(ctx, q, k % 2 ? p : r, [P.x, P.y - P.h * 0.46], { w: W[i] * [1, 0.9, 1.1][k % 3], flip: (k + i) % 2, a: 1, g: 0.22 }));
    });
    setTimeout(q.stop, D * 1e3 + 30);
  }
  const LEI = {}, LN = "h1 h2 h3 r1 r2 r3 e1 e2 v1 v2 v3 v4 v5 g1 g2".split(" "), LB = { h: [276.5, 147], v1: [128, 660], v2: [128, 657], v3: [96, 618], v4: [63, 618], v5: [116, 657], g1: [330, 139], g2: [330, 89] };
  const leiLoad = () => LN.forEach((k) => {
    if (!LEI[k]) {
      const i = LEI[k] = new Image();
      i.decoding = "async";
      i.src = DIR + "lei/" + k + ".webp" + V;
    }
  }), leiOk = () => LN.every((k) => LEI[k] && LEI[k].complete && LEI[k].naturalWidth), leiFree = () => {
    for (const k in LEI) {
      LEI[k].src = "";
      delete LEI[k];
    }
  };
  function lei(k, x, y, r, sx, sy, a, g = 0.3) {
    const im = LEI[k], c = LB[k] || LB.h;
    if (!im || !im.naturalWidth || a <= 0.01) return;
    for (const z of [ctx, window.GUANG && GUANG.of(ctx)]) {
      if (!z) continue;
      z.save();
      z.globalAlpha *= z === ctx ? Math.min(1, a) : Math.min(1, a * g);
      z.globalCompositeOperation = z === ctx ? "screen" : "lighter";
      z.translate(x, y);
      if (r) z.rotate(r);
      z.scale(sx, sy);
      z.drawImage(im, -c[0], -c[1]);
      z.restore();
    }
  }
  const jit = (n, k) => {
    const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  }, run = (s) => s.trim().split(/\s+/).map((q) => q === "." ? null : q.split(":").map((z, i) => i ? +z : z));
  const tips = () => {
    const [p, r] = L.tips || [[580, 182], [613, 208]];
    return [[p[0] - 24, p[1] - 86], [r[0] + 48, r[1] - 94]];
  };
  function hornLei(q, w = 1, big = 1.08) {
    const x0 = X, L0 = run(q);
    fx24(L0.length / 24, (x) => {
      const n = Math.min(L0.length - 1, Math.floor(x * 24 + 0.01)), f = L0[n];
      if (X !== x0 || !f) return;
      const [p, r] = tips(), mx = (p[0] + r[0]) / 2, my = (p[1] + r[1]) / 2 + 6, H2 = heroes(B());
      if (!H2.length) return;
      let tx = 0, ty = 0;
      H2.forEach((P) => {
        tx += P.x;
        ty += P.y - P.h * 0.46;
      });
      tx = tx / H2.length - mx;
      ty = ty / H2.length - my;
      const s = Math.hypot(tx, ty) / 656 * big * (1 + 0.018 * jit(n, 1));
      lei(f[0], mx + 3 * jit(n, 2), my + 3 * jit(n, 3), Math.atan2(ty, tx) - 0.494 + 0.012 * jit(n, 4), s, s * w, (f[1] == null ? 1 : f[1]) * 0.94, 0.15);
    });
  }
  function ground(z, d) {
    const x0 = X, H2 = heroes(B());
    if (!H2.length) return;
    const mx = H2.reduce((s, P) => s + P.x, 0) / H2.length, my = H2.reduce((s, P) => s + P.y, 0) / H2.length;
    const one = (x, y, s0, a, k) => fx24(d, (q) => {
      if (X !== x0) return;
      const u = q / d, n = Math.floor(q * 24) + k * 7, s = s0 * (0.84 + 0.3 * Math.sqrt(u)), m = (n >> 1) % 2 ? -1 : 1;
      if (u < 0.4) lei("g1", x, y, 0, s * m, s * 0.92, a * 0.5 * (1 - 0.7 * u / 0.4), 0.08);
      lei("g2", x, y + 2, 0, s * 1.12 * m, s, a * Math.min(1, u * 6) * (1 - sm((u - 0.5) / 0.5)), 0.16);
    }, 0);
    one(mx, my + 8, z * 1.18, 1, 0);
    H2.forEach((P, k) => one(P.x, P.y - 2, z * 0.5 * (P.h / 250), 0.55, k + 1));
  }
  function pillar(P, k, ms, q, z = 1) {
    const x0 = X, L0 = run(q);
    setTimeout(() => X === x0 && fx24(L0.length / 24, (x) => {
      const n = Math.min(L0.length - 1, Math.floor(x * 24 + 0.01)), f = L0[n];
      if (X !== x0 || !f) return;
      const m = (n + k) % 3 === 1 ? -1 : 1, s = z * (P.y + 40) / 640;
      lei(f[0], P.x + 3 * jit(n, k), P.y - 2, 0, m * z * 1.12, Math.max(s, z), f[1] == null ? 1 : f[1], 0.26);
    }), ms);
  }
  function upLei(q) {
    const x0 = X, L0 = run(q);
    fx24(L0.length / 24, (x) => {
      const n = Math.min(L0.length - 1, Math.floor(x * 24 + 0.01)), f = L0[n];
      if (X !== x0 || !f) return;
      tips().forEach((p, i) => lei(f[0], p[0], p[1] + 14, (i ? 0.12 : -0.1) + 0.02 * jit(n, i), (n + i) % 2 ? -1.1 : 1.1, 0.9, f[1] == null ? 1 : f[1]));
    });
  }
  const bai = (a, d = 0.13) => fx24(d, (x) => {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = a * (1 - x / d);
    ctx.fillStyle = "rgb(196,222,255)";
    ctx.fillRect(-60, -60, 1400, 840);
    ctx.restore();
  });
  const jolt = (b, n) => fx24(0.45, (x) => {
    for (const P of heroes(b)) P.ox = x > 0.42 ? 0 : n * Math.exp(-x / 0.16) * Math.cos(x * 95);
  }, 0);
  async function horns0(e, b, mult) {
    const on = window.JSHUI && JSHUI.ok("lei1");
    S.toast = null;
    label("角芒", "#dcecff", 84);
    if (!window.JIAO_NOSAY) shout("p1_horns");
    const T = 2.5, t = clock(), K = 1.15, x0 = X;
    X.to("horn", 0.9, 0.7);
    X.to("halo", 1.5, 1.2);
    bright(0.8, 1.4);
    dim(0.74, 1.5);
    snd("rune_on", 0.5, 300);
    gather(T - 0.12, 2.2);
    setTimeout(() => {
      if (X && L) act("lei");
      if (on) JSHUI.prime("lei1", 0);
    }, Math.max(0, (T - 1.36) * 1e3));
    setTimeout(() => X && strain(0.85, 1.1), Math.max(0, (T - 1.45) * 1e3));
    setTimeout(() => X === x0 && quiet(0.12, 460, 90), Math.max(0, (T - 0.55) * 1e3));
    cam([0, 1, 470, 260], [T - 0.5, 1.08, 480, 240], [T - 0.06, 1.09, 500, 250], [T + 0.06, 1, 820, 400, "snap"], [T + 2.6, 1, 640, 360]);
    await t(T);
    snd("roar_horn", 0.7);
    snd("lei3", 0.85);
    if (leiOk()) {
      const HIT2 = [0, 0.54, 1.06];
      lit(1.9, (x) => [0.8, 0.85, 1.3].reduce((s, g, i) => s + (x >= HIT2[i] ? g * Math.exp(-(x - HIT2[i]) / [0.08, 0.08, 0.12][i]) : 0), 0));
      hornLei("h1 h1 r1 h1 r1 e1:.9 e1:.55 e2:.6 e2:.4 e2:.2 . . . h2 h2 r2 h2 r2 r2:.8 e1:.9 e1:.6 e2:.6 e2:.35 . . h3 h3 r3 h2 h3 r3 h3 r2 h3 r3 h2 r3 r3:.85 r3:.6 e1 e1:.85 e1:.6 e2:.8 e2:.7 e2:.55 e2:.4 e2:.25 e2:.12", 1.12);
      for (let i = 0; i < 3; i++) {
        await t(T + HIT2[i]);
        ground([0.62, 0.74, 1.12][i], [0.42, 0.46, 1.05][i]);
        if (i === 2) {
          bai(0.2, 0.09);
          snd("lei4", 1);
        }
        await t(T + HIT2[i] + 0.05);
        punch([24, 28, 44][i]);
        jolt(b, 7 + 5 * i);
        await all(e, b, mult * [0.25, 0.25, 0.5][i], i === 2 ? -10 : 0, "", 35);
      }
      X.to("horn", 0, 0.5);
      await t(T + HIT2[2] + 1);
      dim(0, 1);
      hornsOff(e);
      await t(T + HIT2[2] + 1.8);
      return true;
    }
    bolts(0, K, [1, 1, 1.12], [0.9, 0.9, 1.5]);
    const HIT = [0.04, 0.8, 1.58].map((v) => v / K);
    for (let i = 0; i < 3; i++) {
      await t(T + HIT[i] + 0.05);
      punch([20, 22, 34][i]);
      if (!on) snd("ice_spike", 1);
      jolt(b, 6 + 3 * i);
      await all(e, b, mult * [0.25, 0.25, 0.5][i], i === 2 ? -10 : 0, "", 35);
    }
    X.to("horn", 0, 0.5);
    await t(T + HIT[2] + 0.75);
    dim(0, 1);
    hornsOff(e);
    await t(T + HIT[2] + 1.6);
    return true;
  }
  const dim = (v, d) => {
    if (X) X.to("dark", v, d);
  };
  const sealFx = (from, fps, op) => {
    for (const [n, ly] of [["jsealb", 0], ["jsealf", 1]]) fx24((30 - from) / fps, (x) => JQFX.at(ctx, n, from + 1 + x * fps, op), ly);
  };
  async function rage(e, b, sealed) {
    e._rage = 1;
    e._turnNow = 0;
    hornsOff(e);
    for (const P of heroes(b)) if (P.buffs) delete P.buffs.def;
    const hide = b._cineHide;
    b._cineHide = 1;
    try {
      JCH.load(1);
      if (JQFX.free) JQFX.free(P1.filter((n) => !P2.includes(n)));
      JQFX.want(P2);
      if (window.JSHUI) {
        JSHUI.drop(SEA1.filter((n) => !SEA2.includes(n)));
        JSHUI.want(SEA2);
      }
      X.dry = 0;
      await sleep(300);
      act("gaze");
      snd("chain_pull", 0.4);
      const d = window.JIAO_NOSAY ? 0.6 : shout("snap") || 4.2, t = clock();
      X.to("halo", 1.3, d);
      X.S.want = 0.4;
      setTimeout(() => {
        if (X) {
          act("tug");
          snd("chain_pull", 0.6);
          strain(0.4, 0.8);
        }
      }, Math.max(0, d * 0.55 - 0.1) * 1e3);
      await t(Math.max(0.1, d - 0.75));
      act("thrash");
      snd("chain_pull", 1);
      growl(1, 260);
      dim(0.34, 0.5);
      X.S.want = 1.1;
      X.to("grip", 1, 0.7);
      const q0 = Math.max(0.1, d - 0.75);
      await t(q0 + 1.06);
      X.snap();
      X.to("grip", 0, 0.1);
      snd("chain_snap", 1);
      snd("seal_open", 0.8);
      punch(30);
      flash(0.1);
      quiet(0.3, 2600, 500);
      const q = q0 + 2.05;
      await t(q);
      act("roar");
      snd("rage_roar", 1, 160);
      X.to("vs", 1, 1.6);
      X.to("ag", 1, 1.1);
      await t(q + 0.42);
      X.to("p2", 1, 0.9);
      snd("vortex_loop", 0.7);
      snd("up_burst", 0.9);
      punch(26);
      shake(14);
      X.hit(420, 600, 2.2, 1.6);
      X.tether = 0;
      bright(1, 0.3);
      await t(q + 1.15);
      bright(0, 0.8);
      for (let i = 0; i < 4; i++) {
        const k = [0, 1, 3, 2][i];
        setTimeout(() => {
          if (!X) return;
          X.pop(k);
          shake(12);
          snd("pillar_up", 0.85);
        }, i * 170);
        setTimeout(() => {
          if (!X) return;
          X.ignite(k);
          snd("rune_on", 1);
          punch(12);
        }, 620 + i * 200);
      }
      await t(q + 2.55);
      for (let i = 0; i < 4; i++) {
        const k = [0, 3, 1, 2][i];
        setTimeout(() => {
          if (!X) return;
          X.latch(k);
          snd("lock_on", 0.95, 170);
          setTimeout(() => shake(10), 210);
        }, i * 150);
      }
      await t(q + 3.35);
      act("hurt");
      growl(0.9);
      strain(1.3, 1.2);
      X.S.want = 0.3;
      X.S.glow = 1.4;
      await t(q + 4.2);
      act("roar");
      snd("rage_roar", 1, 160);
      L.speed(1.45);
      L.amp = 1.25;
      X.to("halo", 1.5, 0.8);
      bright(1.1, 0.3);
      shake(18);
      dim(0, 0.8);
      await t(q + 4.8);
      bright(0, 0.8);
      await all(e, b, sealed ? 0.5 : 0.7, -20, "震退");
      if (!sealed) {
        e.atk = Math.round(e.atk * 1.12);
        e.spd = Math.round(e.spd * 1.12);
      }
      tugAt = nowS() + 4;
      JQFX.drop && JQFX.free && JQFX.free(P1.filter((n) => !P2.includes(n)));
      await t(q + 5.8);
    } finally {
      b._cineHide = hide;
    }
    return true;
  }
  async function triple(e, b, mult) {
    label("三连狂噬", "#dcecff", 74);
    const w = 0, t = clock(), Ps = heroes(b), At = [0.33, 0.74, 1.18];
    dim(0.54, w + 0.4);
    bright(0.8, 0.2);
    await t(w);
    strain(1.1, 1.2);
    act("triple");
    snd("roar_bite", 1);
    snd("roar_low", 0.8, 400);
    snd("roar_bite", 1, 820);
    mirrorOn(2.6, (x) => 0.4 * sm((x - 0.2) / 0.2) * (1 - sm((x - 1.8) / 0.7)));
    cam([0, 1, 640, 330], [0.24, 1.03, 700, 350], [0.36, 1, 760, 400, "snap"], [0.66, 1.04, 820, 430], [0.78, 1, 820, 430, "snap"], [1.08, 1.07, 880, 470], [1.2, 1, 880, 470, "snap"], [2.4, 1, 640, 360]);
    for (let i = 0; i < 3; i++) {
      const P = Ps[i % Ps.length];
      if (P) jaws(P, At[i], [1, 1.04, 1.26][i]);
    }
    for (let i = 0; i < 3; i++) {
      await t(w + At[i]);
      const P = Ps[i % Ps.length];
      snd("snap", 1);
      snd("ice_bite", 0.7);
      punch(i === 2 ? 30 : 18);
      if (P && P.alive) hurt(e, P, mult * (i === 2 ? 1.35 : 1), 0.1);
    }
    await t(w + 1.5);
    dim(0, 0.8);
    bright(0, 0.6);
    await t(w + 2.4);
    return true;
  }
  async function river(e, b, mult) {
    const on = window.JSHUI && JSHUI.ok("xi1");
    if (!on) return triple(e, b, mult);
    JSHUI.prime("xi1", 0);
    label("冰河吐息", "#dcecff", 78);
    const t = clock(), S0 = 0.96, K = 1, D = 83 / 24, G = [[0, -0.2], [0.14, -0.2], [1.05, 0.4], [1.3, 0.4], [2.2, -0.14], [3.5, -0.14]], g = (x) => {
      let i = 0;
      while (i < G.length - 2 && x > G[i + 1][0]) i++;
      const a = G[i], c = G[i + 1];
      return a[1] + (c[1] - a[1]) * sm((x - a[0]) / (c[0] - a[0]));
    };
    dim(0.64, 0.7);
    await t(0);
    strain(1.2, 1.2);
    act("he");
    snd("charge_in", 0.9, 60);
    snd("ibreath", 0.8, 420);
    bright(1.1, 0.6);
    X.to("vs", 2.2, 0.6);
    cam([0, 1, 560, 330], [S0 - 0.04, 1.06, 500, 330], [S0 + 0.08, 1, 860, 420, "snap"], [S0 + 3, 1, 640, 360]);
    await t(S0);
    snd(on ? "leng" : "ice_beam", 1);
    snd("leng", 0.8, 1180);
    punch(26);
    X.hit(620, 600, 1.6, 1);
    if (on) {
      const q = JSHUI.start("xi1", 0, K), x0 = X;
      lit(D, (x) => (x < 0.07 ? 1 * x / 0.07 : 0.36 + 0.56 * Math.exp(-(x - 0.07) / 0.14) + 0.05 * Math.sin(x * 47)) * (1 - sm((x - 2.42) / 0.3)));
      fx24(D, (x) => {
        if (X !== x0) return;
        const a = g(x), M2 = L.mouth;
        JSHUI.ray(ctx, q, M2, [M2[0] + Math.cos(a) * 100, M2[1] + Math.sin(a) * 100], { s: 0.86, w: 1.45 + 0.06 * Math.sin(x * 61), a: 1, g: 0.24 });
      });
      setTimeout(q.stop, D * 1e3 + 30);
    }
    fx24(3.3, (x) => {
      const o = sm((x - 0.55) / 0.5) * (1 - sm((x - 2.5) / 0.8));
      if (o > 0.01) for (const c of [[830, 650, 0.62, 0], [990, 628, 0.74, 0.1], [1150, 640, 0.66, 0.2]]) {
        ctx.save();
        ctx.translate(c[0], c[1]);
        ctx.scale(c[2], c[2] * 0.55);
        ctx.translate(-400, -400);
        JQFX.at(ctx, "jfreeze", 14 + Math.min(10, Math.max(0, x - 0.55 - c[3]) * 16), o * 0.8);
        ctx.restore();
      }
    }, 0);
    const M0 = [650, 380], Ps = heroes(b), an = (P) => Math.atan2(P.y - P.h * 0.5 - M0[1], P.x - M0[0]), when = (P, k) => {
      const a = an(P);
      let x = k ? 1.3 : 0.14;
      while (x < (k ? 2.2 : 1.05) && (k ? g(x) > a : g(x) < a)) x += 0.01;
      return S0 + x;
    };
    const H2 = [];
    for (const P of Ps) H2.push({ P, at: when(P, 0), k: 0 }, { P, at: when(P, 1), k: 1 });
    H2.sort((x, y) => x.at - y.at);
    for (const { P, at, k } of H2) {
      await t(at);
      punch(k ? 16 : 22);
      snd("ice_bite", 0.6);
      if (!P.alive) continue;
      hurt(e, P, mult * (k ? 0.5 : 0.55), 0.05);
      if (k && P.alive && !(P.buffs && (P.buffs.def || P.buffs.shield))) {
        P.gauge = Math.min(P.gauge, -25);
        floatText(P.x, P.y - P.h - 30, "冻住", "#bfeaff", 36);
      }
      fx24(0.7, (x) => {
        P.ox = 22 * sm(x / 0.08) * (1 - sm((x - 0.26) / 0.38));
        if (x > 0.67) P.ox = 0;
      }, 0);
    }
    await t(S0 + 2.5);
    X.to("vs", 1, 1.2);
    dim(0, 1.1);
    bright(0, 0.8);
    await t(S0 + 3.5);
    return true;
  }
  async function spike(e, b, mult) {
    label("逆鳞冰棘", "#dcecff", 78);
    const w = 0, T = w + 0.84, t = clock();
    dim(0.56, w + 0.5);
    bright(1.1, w + 0.4);
    wind(T, { fwd: 60, down: 24, k: 1.08, hold: 0.6, back: 30, up: 50 });
    await t(w);
    act("spike");
    strain(1, 1.1);
    growl(1);
    mirrorOn(2.6, (x) => 0.45 * sm((x - 0.9) / 0.3) * (1 - sm((x - 1.7) / 0.8)));
    await t(w + 0.6);
    const o = { fps: 22, k: 1.12, pin: [820, 640] };
    reel("jspb", { ...o, layer: 0 });
    reel("jspb", { ...o, op: 0.4 });
    reel("jspf", o);
    await t(T);
    punch(22);
    snd("ice_row", 1);
    snd("ice_spike", 0.8);
    await t(w + 1.32);
    punch(28);
    await all(e, b, mult, -15, "", 60);
    bright(0, 0.6);
    dim(0, 1.2);
    await t(w + 2.5);
    return true;
  }
  async function burst(e, b, mult) {
    if (!window.JSHUI || !JSHUI.ok("lang2")) return burst0(e, b, mult);
    JSHUI.prime("lang2", 0.78);
    label("倒卷", "#dcecff", 80);
    const t = clock(), K = 1.35, F0 = 0.78, S0 = 0.3, at = (c) => S0 + (c - F0) / K, T = at(2.82);
    dim(0.26, 0.5);
    X.to("horn", 0.9, 0.3);
    X.to("halo", 1.7, 0.4);
    X.to("vs", 2.4, 0.5);
    bright(0.8, 0.3);
    cam([0, 1, 420, 420], [at(1.6), 1.05, 440, 430], [at(2.3), 1.05, 620, 300], [T + 0.02, 1, 900, 430, "snap"], [T + 1.9, 1, 640, 360]);
    act("spike");
    strain(1.1, 1.3);
    growl(1);
    snd("vortex_loop", 0.8);
    await t(S0);
    snd("sea2", 1);
    sea("lang2", { from: F0, rate: K, to: 5, f0: 1.9, f1: 3.72, feet: [3, 4.4] });
    await t(at(2));
    shake(8);
    await t(at(2.62));
    punch(16);
    shove(T - at(2.62), 34);
    await t(T);
    punch(32);
    await all(e, b, mult, 0, "", 70);
    X.to("horn", 0, 0.5);
    X.to("halo", 1.5, 0.6);
    bright(0, 0.8);
    X.to("vs", 1, 1.2);
    await t(at(3.5));
    dim(0, 1);
    await t(at(4.6));
    return true;
  }
  const burst0 = (e, b, mult) => tailLite(e, b, mult, "倒卷");
  async function abyss0(e, b, mult) {
    const on = window.JSHUI && JSHUI.ok("lei1");
    S.toast = null;
    label("双角裂渊", "#e4ecff", 92);
    if (!window.JIAO_NOSAY) shout("p2_6");
    const T = 2.2, t = clock();
    X.to("horn", 1, 0.7);
    X.to("halo", 1.9, 1.2);
    dim(0.78, 1.5);
    X.to("glow", 0.22, 1.2);
    X.to("vs", 1.9, 1.4);
    snd("rune_on", 0.8);
    snd("seal_open", 0.6, 500);
    gather(T - 0.1, 1.9, 1.28);
    const A0 = T - 1.88;
    setTimeout(() => {
      if (X && L) act("abyss");
      if (on) JSHUI.prime("lei1", 0.76);
    }, Math.max(0, A0 * 1e3));
    setTimeout(() => X && strain(1.2, 1.3), Math.max(0, (T - 1.3) * 1e3));
    cam([0, 1, 470, 230], [T - 0.5, 1.1, 470, 230], [T - 0.06, 1.11, 470, 230], [T + 0.1, 1, 760, 420, "snap"], [T + 2.6, 1, 640, 360]);
    await t(T - 0.62);
    quiet(0.06, 640, 120);
    const at = (n, f, op = 1) => {
      ctx.save();
      ctx.translate(366, -14);
      ctx.scale(1.06, 1.04);
      JQFX.at(ctx, n, f, op);
      ctx.restore();
    }, fr = (x) => x < 0.67 ? 1 + x * 24 : x < 1.25 ? 17 + (x - 0.67) * 8 : 21.6 + (x - 1.25) * 20;
    if (leiOk()) {
      const H2 = heroes(b), F = 0.36, G = 1, U = 0.24;
      await t(T - U);
      snd("rage_roar", 1);
      upLei("v3 v3 v4 v3 v4 v3 v4 v5 v5:.8 v5:.5 v5:.3");
      lit(2.5, (x) => 0.35 * Math.exp(-x / 0.1) + [0.75, 0.95].reduce((s, g, i) => {
        const h = [F + U, G + U][i];
        return s + (x >= h ? g * Math.exp(-(x - h) / [0.09, 0.13][i]) : 0);
      }, 0));
      snd("lei3", 0.8);
      await t(T + F);
      snd("lei4", 1);
      H2.forEach((P, k) => pillar(P, k, k * 45, "v2 v2 v1 v2 v1 v2 v4 v3 v5 v5 v5:.7 v5:.45 v5:.25", [1.06, 0.92, 1.06][k % 3]));
      ground(0.92, 0.62);
      punch(34);
      jolt(b, 12);
      X.hit(560, 600, 2, 1.2);
      await all(e, b, mult * 0.5, -20, "", 40);
      fx24(2.5, (x) => {
        const f = fr(x);
        if (f <= 48) at("jrift", f);
      }, 0);
      for (const [x, y, s, d] of [[830, 640, 1.5, 0], [905, 520, 1.1, 0.08], [1010, 660, 1.7, 0.14], [1130, 560, 1.3, 0.2]]) X.fx.push({ k: "splash", x, y, s, t0: nowS() + 0.3 + d, d: 0.8, fps: 20 });
      await t(T + G);
      X.to("horn", 0, 0.3);
      bai(0.2, 0.09);
      hornLei("h3 h3 r3 h2 h3 r3 h3 r2 h3 r3 h2 r3 r3:.8 e1 e1:.85 e1:.65 e2:.8 e2:.7 e2:.5 e2:.35 e2:.2", 1.3, 1.14);
      H2.forEach((P, k) => pillar(P, k + 1, 60 + k * 40, "v2 v1 v2 v2 v1 v4 v2 v1 v3 v4 v5 v5 v5:.75 v5:.5 v5:.3", [1.16, 1, 1.16][k % 3]));
      ground(1.22, 1.25);
      punch(50);
      jolt(b, 17);
      snd("burst", 0.8);
      snd("lei4", 1, 90);
      await all(e, b, mult * 0.5, 0, "", 40);
      await t(T + G + 1.1);
      X.to("glow", 1, 1);
      X.to("vs", 1, 1.2);
      dim(0, 1.3);
      hornsOff(e);
      await t(T + G + 2.3);
      return true;
    }
    await t(T - 0.02);
    X.to("horn", 0, 0.3);
    snd("rage_roar", 1);
    snd("lei4", 1);
    bolts(0.76, 1.35, [1.1, 1.18, 1.38], [0, 0.42, 0.62]);
    await t(T + 0.04);
    punch(28);
    jolt(b, 9);
    X.hit(560, 600, 2, 1.2);
    await all(e, b, mult * 0.5, -20, "", 40);
    fx24(2.5, (x) => {
      const f = fr(x);
      if (f <= 48) at("jrift", f);
    }, 0);
    for (const [x, y, s, d] of [[830, 640, 1.5, 0], [905, 520, 1.1, 0.08], [1010, 660, 1.7, 0.14], [1130, 560, 1.3, 0.2]]) X.fx.push({ k: "splash", x, y, s, t0: nowS() + 0.3 + d, d: 0.8, fps: 20 });
    await t(T + 0.62);
    punch(36);
    jolt(b, 15);
    snd("burst", 0.8);
    await all(e, b, mult * 0.5, 0, "", 40);
    await t(T + 1.5);
    X.to("glow", 1, 1);
    X.to("vs", 1, 1.2);
    dim(0, 1.3);
    hornsOff(e);
    await t(T + 2.8);
    return true;
  }
  function emerge() {
    X.first();
    L.go("surge");
    snd("burst", 0.9);
    X.hit(250, 560, 2.2, 2.1);
    shake(16);
    setTimeout(() => {
      if (X && L && !L.mv) {
        L.act("roar");
        snd("roar", 0.7);
      }
    }, 1500);
  }
  function fallen() {
    cine(true);
    hornsOff(base);
    L.dx = L.dy = 0;
    L.scale = 1;
    if (X.p2 < 0.5) X.second();
    L.amp = 0.8;
    act("fall");
    body([0, 0, 0, 1], [0.92, -14, 0, 1], [1.26, 168, 4, 1, "snap"], [9, 160, 4, 1]);
    snd("roar_low", 1, 120);
    dim(0.22, 1.2);
    X.to("flare", 0, 0.3);
    X.to("grip", 0, 0.3);
    X.to("vs", 0.16, 3.4);
    X.to("ag", 0.25, 2.6);
    X.to("glow", 0.12, 3.2);
    X.to("halo", 0.35, 2);
    for (let i = 0; i < 4; i++) X.to("star", 1, 0, i), setTimeout(() => X && X.to("star", 0.1, 0.7, i), 1700 + [0, 2, 1, 3][i] * 380);
    setTimeout(() => {
      if (!X) return;
      snd("burst", 0.55);
      snd("chain_pull", 0.7, 60);
      punch(24);
      X.hit(620, 640, 1.8, 1.5);
      fx24(16 / 20, (x) => JCH.splash(ctx, x * 20, 800, 652, 1.2, 0.9), 0);
    }, 1220);
    snd("roar_pant", 0.7, 2700);
  }
  if (typeof endBattle === "function") endBattle = /* @__PURE__ */ ((o) => async function(win) {
    const b = B();
    if (win && b && base && base._jj && !base.alive && (b.enemies || []).includes(base) && !b._jjEnd) {
      b._jjEnd = 1;
      if (!base._jj.dead) {
        base._jj.dead = nowS();
        fallen(base);
      }
      const w = base._jj.dead + 5.4 - nowS();
      if (w > 0) await sleep(w * 1e3);
      cine(false);
    }
    return o.apply(this, arguments);
  })(endBattle);
  H.strike = /* @__PURE__ */ ((o) => async function(e, b, P, name, mult) {
    if (!e || !e._jj) return o.apply(this, arguments);
    await (Math.random() < 0.5 ? slam(e, b, P, mult) : bite(e, b, P, mult, name));
    return 0;
  })(H.strike);
  applyDamage = /* @__PURE__ */ ((o) => function(t, d) {
    const a = [...arguments];
    try {
      if (isJ(t) && t._jj && t.alive) {
        const lim = !t._rage ? Math.round(t.maxhp * C.HALF) : t._jj.ad ? 0 : Math.round(t.maxhp * C.LOW);
        if (lim && t.hp - d < lim) {
          a[1] = Math.max(0, t.hp - lim);
          if (t._rage) t._low = 1;
          else t._half = 1;
          if (!t._jj.horn) t.gauge = 999;
        }
      }
    } catch (e) {
    }
    const r = o.apply(this, a);
    try {
      if (isJ(t) && t._jj && t.alive && !t._rage) {
        if (t.hp <= t.maxhp * C.HALF) t._half = 1;
        if (t.hp <= t.maxhp * 0.64 && !t._jj.w2) {
          t._jj.w2 = 1;
          JQFX.want(P2);
        }
      }
    } catch (e) {
      console.warn("R1305", e);
    }
    return r;
  })(applyDamage);
  const old = R631.jiaoAI;
  R631.jiaoAI = (sealed) => {
    const o = old(sealed), k = sealed ? 0.68 : 1;
    return async (e, b) => {
      if (!e._jj) return o(e, b);
      num(e);
      e.turn = (e.turn || 0) + 1;
      e.pose = null;
      const J = e._jj, kill1 = () => {
        J.hd = 1;
        return horns(e, b, C.HORN * k);
      }, kill2 = () => {
        J.ad = 1;
        return abyss(e, b, C.RIFT * k);
      };
      if (e._half && !e._rage) {
        if (!J.hd) return J.horn ? kill1() : charge(e, b);
        e.turn = 0;
        return rage(e, b, sealed);
      }
      if (!e._rage) {
        const t2 = e.turn % 5;
        if (t2 === 1) return (e.turn % 10 === 6 ? slam : bite)(e, b, pick(b), 1.15 * (sealed ? 0.8 : 1));
        if (t2 === 2) return breath(e, b, 0.7 * k);
        if (t2 === 3) return charge(e, b);
        if (t2 === 4) return kill1();
        return tail(e, b, 0.8 * k);
      }
      if (e._low && !J.ad) return J.horn ? kill2() : charge(e, b, 1);
      const t = e.turn % 6;
      if (t === 1) return triple(e, b, 0.95 * k);
      if (t === 2) return charge(e, b, 1);
      if (t === 3) return kill2();
      if (t === 4) return river(e, b, 0.95 * k);
      if (t === 5) return spike(e, b, 0.85 * k);
      return burst(e, b, 1.1 * k);
    };
  };
  if (typeof startBattle === "function") startBattle = /* @__PURE__ */ ((o) => function(cfg) {
    try {
      for (const u of cfg && cfg.enemies || []) if (/^寒蛟/.test(u.name || "") && u.key !== KEY) {
        u._key0 = u.key;
        u.key = KEY;
      }
    } catch (e) {
    }
    const r = o.apply(this, arguments);
    try {
      if (cfg && (cfg.enemies || []).some(isJ)) {
        back = null;
        load(0);
        setTimeout(() => {
          JQFX.fetch(P2);
          JCH.load(1);
        }, 2500);
      }
    } catch (e) {
    }
    return r;
  })(startBattle);
  if (typeof tileSetMap === "function") tileSetMap = /* @__PURE__ */ ((o) => function(m) {
    if (m === "wyt2_7") setTimeout(() => load(0), 2500);
    return o.apply(this, arguments);
  })(tileSetMap);
  window.R1305 = { C, M, wear, act: (n) => act(n), bite, breath, tail, slam, charge, horns, rage, triple, river, spike, burst, abyss, emerge, load, ready: readyNow, shout, get X() {
    return X;
  }, get L() {
    return L;
  }, live: () => [P1.filter((n) => JQFX.ready([n])).length, P2.filter((n) => JQFX.ready([n])).length] };
})();
