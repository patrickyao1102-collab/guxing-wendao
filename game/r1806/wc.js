(function() {
  if (window.R1806 || typeof startBattle !== "function" || !window.R627 || !window.R473 || typeof drawUnit !== "function") return;
  const OFF = () => {
    try {
      return /[?&]wc=0\b/.test(location.search) || localStorage.getItem("gx_r1806_off") === "1";
    } catch (e) {
      return false;
    }
  };
  const META = { "a": { "cw": 300, "ch": 256, "at": { "WA": [0, 0], "Wcurl": [300, 0], "Wd1": [600, 0], "Wd12": [900, 0], "Wd2": [1200, 0], "Wd3": [1500, 0], "Wd4": [1800, 0], "Wdim": [2100, 0], "Wdrift": [2400, 0], "Wflame": [2700, 0], "Wlamp2": [3e3, 0], "Wlamp3": [3300, 0], "Wlamp4": [0, 256], "Wlotus": [300, 256], "Wlower": [600, 256], "Wpen2": [900, 256], "Wpen3": [1200, 256], "Wpen4": [1500, 256], "Wquill": [1800, 256], "Wrest": [2100, 256], "Wseal1": [2400, 256], "Wseal2": [2700, 256], "Wseal3": [3e3, 256], "Wseal4": [3300, 256], "Wstroke": [0, 512], "Wt1": [300, 512], "Wt2": [600, 512], "XA": [900, 512], "Xbell1": [1200, 512], "Xbell2": [1500, 512], "Xbell3": [1800, 512], "Xbell4": [2100, 512], "Xchime": [2400, 512], "Xclose": [2700, 512], "Xcoil0": [3e3, 512], "Xd1": [3300, 512], "Xd12": [0, 768], "Xd2": [300, 768], "Xd3": [600, 768], "Xd4": [900, 768], "Xdrift": [1200, 768], "Xhook1": [1500, 768], "Xhook2": [1800, 768], "Xhook3": [2100, 768], "Xhook4": [2400, 768], "Xpull": [2700, 768], "Xring": [3e3, 768], "Xseal1": [3300, 768], "Xseal2": [0, 1024], "Xseal3": [300, 1024], "Xseal4": [600, 1024], "Xt1": [900, 1024], "Xt2": [1200, 1024], "wa0": [1500, 1024], "wa1": [1800, 1024], "wa2": [2100, 1024], "wa3": [2400, 1024], "wa4": [2700, 1024], "wd0": [3e3, 1024], "wd1": [3300, 1024], "wd2": [0, 1280], "wd3": [300, 1280], "wd4": [600, 1280], "wh0": [900, 1280], "wh1": [1200, 1280], "wh2": [1500, 1280], "wh3": [1800, 1280], "wh4": [2100, 1280], "wi0": [2400, 1280], "wi1": [2700, 1280], "wi2": [3e3, 1280], "wi3": [3300, 1280], "wi4": [0, 1536], "ws0": [300, 1536], "ws1": [600, 1536], "ws2": [900, 1536], "ws3": [1200, 1536], "ws4": [1500, 1536], "xa0": [1800, 1536], "xa1": [2100, 1536], "xa2": [2400, 1536], "xa3": [2700, 1536], "xa4": [3e3, 1536], "xd0": [3300, 1536], "xd1": [0, 1792], "xd2": [300, 1792], "xd3": [600, 1792], "xd4": [900, 1792], "xh0": [1200, 1792], "xh1": [1500, 1792], "xh2": [1800, 1792], "xh3": [2100, 1792], "xh4": [2400, 1792], "xi0": [2700, 1792], "xi1": [3e3, 1792], "xi2": [3300, 1792], "xi3": [0, 2048], "xi4": [300, 2048], "xs0": [600, 2048], "xs1": [900, 2048], "xs2": [1200, 2048], "xs3": [1500, 2048], "xs4": [1800, 2048] } }, "b": { "cw": 352, "ch": 528, "at": { "Wcup": [0, 0], "Wheart": [352, 0], "Wlift": [704, 0], "Wlow": [1056, 0], "Wpen": [1408, 0], "Wwave": [0, 528], "Xcast": [352, 528], "Xheart": [704, 528], "Xlash": [1056, 528], "Xseal": [1408, 528] } } }, V = "?v=1", DIR = "r1806/", nowS = () => performance.now() / 1e3, cl = (v) => Math.max(0, Math.min(1, v)), sm = (v) => {
    v = cl(v);
    return v * v * (3 - 2 * v);
  }, seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const IM = {};
  const img = (n) => {
    let im = IM[n];
    if (!im) {
      im = IM[n] = new Image();
      im.decoding = "async";
      im.src = DIR + n + ".webp" + V;
      try {
        if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im);
      } catch (e) {
      }
    }
    return im.complete && im.naturalWidth ? im : null;
  };
  const preload = (L) => Promise.all(L.map((n) => new Promise((r) => {
    const t0 = performance.now(), k = () => img(n) || performance.now() - t0 > 2e4 ? r() : setTimeout(k, 60);
    k();
  })));
  const ART = ["a", "b_", "gate", "sf", "lian", "ling", "p_x", "p_w", "chen"];
  const defI = (k, f) => {
    try {
      Object.defineProperty(IMG, k, { configurable: true, enumerable: true, get: f, set() {
      } });
    } catch (e) {
    }
  };
  defI("r1806_p_x", () => img("p_x") || void 0);
  defI("r1806_p_w", () => img("p_w") || void 0);
  defI("r1806_gate", () => img("gate") || void 0);
  defI("__r1806_none", () => void 0);
  const NM = { x: "玄冥无常", w: "素魄无常" };
  if (typeof SPEAKERS === "object") {
    SPEAKERS["玄冥无常"] = { p: "r1806_p_x", color: "#a9c2ff" };
    SPEAKERS["素魄无常"] = { p: "r1806_p_w", color: "#ffe9b8" };
  }
  const muted = () => {
    try {
      return typeof AUD !== "undefined" && (AUD.muted || !AUD.mode) || localStorage.getItem("r227_vo_off") === "1";
    } catch (e) {
      return true;
    }
  };
  let VA = null;
  const voStop = () => {
    if (VA) {
      try {
        VA.pause();
      } catch (e) {
      }
      VA = null;
    }
  };
  function vo(k, own) {
    if (!own) voStop();
    if (!k || muted()) return null;
    try {
      const a = new Audio(DIR + "vo/" + k + ".mp3" + V);
      a.volume = 0.95;
      if (!own) VA = a;
      a.play().catch(() => {
      });
      return a;
    } catch (e) {
      return null;
    }
  }
  const snd = (k, v = 1) => {
    try {
      playSnd(k, v);
    } catch (e) {
    }
  };
  const at = (n, big2) => {
    const M = META[big2 ? "b" : "a"];
    return M && M.at[n] ? [img(big2 ? "b_" : "a"), M.at[n][0], M.at[n][1], M.cw, M.ch] : null;
  };
  function cel(n, x, y, h, o = {}) {
    const big2 = !!META.b.at[n], q = at(n, big2);
    if (!q || !q[0]) return false;
    const [im, sx, sy, cw, ch] = q, s = big2 ? h / 500 : h / 241, fy = big2 ? 512 : 249, fx = big2 ? 176 : 136;
    ctx.save();
    ctx.globalAlpha *= o.a == null ? 1 : o.a;
    ctx.translate(x, y);
    if (o.flip) ctx.scale(-1, 1);
    if (o.sk) ctx.transform(1, 0, o.sk, 1, 0, 0);
    if (o.sy) ctx.scale(1, o.sy);
    if (o.lit) ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(im, sx, sy, cw, ch, -fx * s, -fy * s, cw * s, ch * s);
    ctx.restore();
    return true;
  }
  const T = (step2, ...L) => L.map((n, i) => [n, +(step2 * (i + 1)).toFixed(3)]);
  const P100 = (d, s) => {
    const L = s.split(" ").map((v) => v.split(":"));
    return L.map((v, i) => [v[1], d * (i + 1 < L.length ? +L[i + 1][0] : 100) / 100]);
  };
  const CL = {
    x: {
      atk: [["xa0", 0.1], ["xa1", 0.3], ["xa2", 0.46], ["xa3", 0.82], ["xa2", 0.95], ["xa4", 1.15]],
      hit: T(0.09, "xh1", "xh2", "xh3", "xh4"),
      down: T(0.22, "xd0", "xd1", "xd2", "xd3", "xd4"),
      downB: T(0.2, "Xd1", "Xd12", "Xd2", "Xdrift", "Xd3", "Xd4"),
      turn: [["XA", 0.3], ["Xt1", 0.75], ["Xt2", 1.15], ["Xcoil0", 1.75]],
      hook: P100(2.6, "0:XA 6:Xhook1 13:Xhook2 22:Xhook3 32:Xhook4 53:Xpull 68:Xhook3 75:Xclose 81:Xhook2 88:Xhook1 94:XA"),
      bell: P100(3.1, "0:XA 5:Xbell1 11:Xbell2 17:Xbell3 27:Xbell4 35:Xbell3 45:Xbell4 54:Xchime 66:Xring 75:Xchime 83:Xbell3 87:Xbell2 91:Xbell1 95:XA"),
      seal: P100(7.2, "0:XA 6:Xseal1 12:Xseal2 22:Xseal3 62:Xseal4 82:Xseal3 88:Xseal2 93:Xseal1 97:XA"),
      lash: [["Xcast", 0.35], ["Xlash", 1.5], ["Xcast", 1.9]],
      sealB: [["Xcast", 0.4], ["Xseal", 2.1], ["Xcast", 2.6]],
      heart: [["Xheart", 3.2], ["Xcast", 3.6]],
      hq: [["Xcast", 0.8], ["Xseal", 5.6], ["Xlash", 7.6], ["Xcast", 8]]
    },
    w: {
      atk: [["wa0", 0.1], ["wa1", 0.3], ["wa2", 0.46], ["wa3", 0.82], ["wa2", 0.95], ["wa4", 1.15]],
      hit: T(0.09, "wh1", "wh2", "wh3", "wh4"),
      down: T(0.22, "wd0", "wd1", "wd2", "wd3", "wd4"),
      downB: T(0.2, "Wd1", "Wd12", "Wd2", "Wdrift", "Wd3", "Wd4"),
      turn: [["WA", 0.3], ["Wt1", 0.75], ["Wt2", 1.15], ["Wlotus", 1.75]],
      pen: P100(2.65, "0:WA 7:Wquill 15:Wpen2 24:Wpen3 36:Wpen4 55:Wstroke 71:Wrest 81:Wlower 88:Wcurl 94:WA"),
      lamp: P100(3.7, "0:WA 7:Wcurl 15:Wlamp2 23:Wlamp3 31:Wlamp4 43:Wflame 71:Wdim 81:Wlamp2 88:Wcurl 94:WA"),
      seal: P100(7.2, "0:WA 5:Wcurl 9:Wseal1 14:Wseal2 22:Wseal3 62:Wseal4 82:Wseal3 87:Wseal2 91:Wseal1 94:Wcurl 97:WA"),
      lotus: [["Wlift", 0.7], ["Wcup", 1.9], ["Wwave", 3.2], ["Wlift", 3.7]],
      pen2: [["Wlow", 0.6], ["Wpen", 1.9], ["Wlow", 2.4]],
      heart: [["Wheart", 3.4], ["Wlift", 3.8]],
      hq: [["Wlow", 0.8], ["Wcup", 5.6], ["Wwave", 7.6], ["Wlift", 8]]
    }
  };
  const IDLEB = { x: "Xcast", w: "Wlift" }, HA = 246, HB = { x: 292, w: 288 }, PP = [0, 1, 2, 3, 4, 3, 2, 1];
  const isWc = (u) => !!(u && u._wc), W0 = () => typeof battle !== "undefined" && battle && battle._wcS || null;
  const playC = (u, c, hold) => {
    u._wc.c = c;
    u._wc.t0 = nowS();
    u._wc.hold = !!hold;
  };
  const alive = (b) => (b.heroes || []).filter((h) => h.alive), pick = (L) => L[Math.floor(Math.random() * L.length)];
  const wait = (ms) => new Promise((r) => {
    const e = performance.now() + ms;
    const k = () => performance.now() >= e ? r() : setTimeout(k, 16);
    k();
  });
  const SEAL = {};
  function seal(k, x, y, w, a) {
    const f = Math.floor(nowS() * 24) % 96, Q = SEAL[k] || (SEAL[k] = { im: [], last: null });
    let im = Q.im[f];
    if (!im) {
      im = Q.im[f] = new Image();
      im.decoding = "async";
      im.src = "r712/" + k + "/seal/" + String(f + 1).padStart(3, "0") + ".webp?v=1";
    }
    if (im.complete && im.naturalWidth) Q.last = im;
    if (!Q.last) return;
    const h = w * 0.42;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= a;
    ctx.drawImage(Q.last, x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }
  function drawWc(u) {
    const M5 = typeof battle !== "undefined" && battle && battle._r666 && battle._r666.p5;
    if (M5 && M5.court || u._wc.t1 && nowS() < u._wc.t1) return;
    const w = u._wc, id = w.id, t = nowS(), B = w.form === "B", x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), hurt = u.hurt > 0.55 && !w.c && u.alive;
    if (hurt && !B) playC(u, "hit");
    let n = null;
    if (w.c) {
      const L = CL[id][w.c], q = t - w.t0, e = L.find((v) => q < v[1]);
      if (e) n = e[0];
      else if (w.hold) n = L[L.length - 1][0];
      else w.c = null;
    }
    const big2 = n ? !!META.b.at[n] : B, h = big2 || w.c === "downB" ? HB[id] : HA;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.beginPath();
    ctx.ellipse(x, y, h * 0.3, h * 0.062, 0, 0, 7);
    ctx.fill();
    ctx.restore();
    if (u.alive && !(w.t1 && t < w.t1 + 0.3)) seal(B ? "jianghen" : id === "x" ? "hanjiao" : "jiyue", x, y + 2, B ? 300 : 250, B ? 0.8 : 0.5);
    ctx.save();
    if (hurt && B) ctx.filter = "brightness(1.7)";
    const p = t * 1.55 + (id === "x" ? 0 : 1.7);
    if (w.t1) ctx.globalAlpha *= sm((t - w.t1) / 0.7);
    if (n) cel(n, x, y + (big2 ? Math.sin(p) * 6 - 5 : 0), h, { a: u.alive ? 1 : 0.85 });
    else if (B) {
      const fl = Math.sin(p) * 6 - 5, o = { sk: Math.sin(p * 0.73) * 0.012, sy: 1 + Math.sin(p) * 8e-3 };
      cel(IDLEB[id], x, y + fl, h, o);
      cel(IDLEB[id], x, y + fl, h, Object.assign({ lit: 1, a: 0.1 + 0.1 * (Math.sin(t * 3.1) * 0.5 + 0.5) }, o));
    } else {
      const q = t / 0.52 + (id === "x" ? 0 : 3.4), i = Math.floor(q) % 8, f = q % 1, o = { sy: 1 + Math.sin(t * 1.9 + (id === "x" ? 0 : 1)) * 6e-3 };
      cel(id + "i" + PP[i], x, y, h, o);
      if (f > 0.72) cel(id + "i" + PP[(i + 1) % 8], x, y, h, Object.assign({ a: sm((f - 0.72) / 0.28) }, o));
    }
    ctx.restore();
  }
  drawUnit = /* @__PURE__ */ ((orig) => function(u) {
    if (!isWc(u) || !img("a") || !img("b_")) return orig.apply(this, arguments);
    drawWc(u);
    if (u.alive) {
      const k = u.key, a = u.pose;
      u.key = "__r1806_none";
      u.pose = null;
      u._r1806bar = 1;
      try {
        orig.apply(this, arguments);
      } finally {
        u.key = k;
        u.pose = a;
        u._r1806bar = 0;
      }
    }
  })(drawUnit);
  drawSprite = /* @__PURE__ */ ((orig) => function(k) {
    if (k === "__r1806_none") return;
    return orig.apply(this, arguments);
  })(drawSprite);
  function sheet(n, frames, x, y, w, life, o = {}) {
    return addFx({ life, layer: 1, draw(f) {
      let im = img(n);
      if (!im) return;
      const k = cl(f.t / life), cw = im.width / 4;
      if (o.hue) {
        const i0 = im;
        im = preCv(n + o.hue, im.width, im.height, (g) => {
          g.filter = o.hue;
          g.drawImage(i0, 0, 0);
        });
      }
      const q = k * frames.length, i = Math.min(frames.length - 1, Math.floor(q)), fr = q - i, a0 = Math.min(1, f.t / 0.12) * Math.min(1, (life - f.t) / 0.22) * (o.a || 1), z = w * (o.grow ? mix(o.grow, 1, sm(k * 2)) : 1);
      const one = (j, a) => {
        const c = frames[j];
        ctx.globalAlpha = cl(a);
        ctx.drawImage(im, c % 4 * cw + 2, Math.floor(c / 4) * cw + 2, cw - 4, cw - 4, x - z / 2, y - z / 2, z, z);
      };
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      one(i, a0);
      if (fr > 0.6 && i + 1 < frames.length) one(i + 1, a0 * sm((fr - 0.6) / 0.4));
      ctx.restore();
    } });
  }
  function chain(u, h, life) {
    return addFx({ life, layer: 1, draw(f) {
      const im = img("lian");
      if (!im) return;
      const x0 = u.x + 46, y0 = u.y - 178, x1 = h.x + (h.ox || 0), y1 = h.y - h.h * 0.55, k = sm(f.t / 0.28), out = cl((life - f.t) / 0.25), L = Math.hypot(x1 - x0, y1 - y0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = out;
      ctx.translate(x0, y0);
      ctx.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.sin(f.t * 9) * 0.012);
      ctx.drawImage(im, -L * 0.06, -46, L * k * 1.12, 92);
      ctx.restore();
    } });
  }
  const RED = "hue-rotate(-48deg) saturate(1.7)", spell = (row, h, w = 250, life = 1.5, o = {}) => sheet("sf", [row * 4, row * 4 + 1, row * 4 + 2, row * 4 + 3], h.x + (h.ox || 0), h.y - h.h * 0.46, w, life, o);
  const SUB = { on: 0 };
  const shout = (id, text, key, d) => {
    vo(key, 1);
    Object.assign(SUB, { on: 1, id, text, t0: nowS(), dur: d || 2.4 });
  };
  function drawSub() {
    if (!SUB.on) return;
    const q = nowS() - SUB.t0;
    if (q > SUB.dur) {
      SUB.on = 0;
      return;
    }
    const a = sm(q / 0.22) * sm((SUB.dur - q) / 0.3), who = SUB.id === "2" ? "" : NM[SUB.id];
    ctx.save();
    ctx.globalAlpha = a;
    const R7 = window.R657 && R657.SUB, bossOn = !!(R7 && R7.text && nowS() - R7.t0 < (R7.dur || 0) + 0.3);
    const im = SUB.id === "2" || bossOn ? null : img("p_" + SUB.id);
    if (im) {
      const h = 300;
      ctx.drawImage(im, mix(-60, -14, a), H - h, h * im.width / im.height, h);
    }
    ctx.font = `600 30px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    textOutline((who ? who + "：" : "") + SUB.text, W / 2, H - 184, SUB.id === "x" ? "#c9d6ff" : SUB.id === "w" ? "#ffeccb" : "#ffdca0", "#120816", 6);
    ctx.restore();
  }
  const ft = (u, s, c, z = 32) => {
    try {
      floatText(u.x, u.y - (u.h || 220) - 34, s, c, z);
    } catch (e) {
    }
  }, big = (s, c) => {
    try {
      floatText(W / 2, 220, s, c, 66, 1.25, BRUSH);
    } catch (e) {
    }
  }, imm = (h) => !!(h.bx && h.bx.ctrlImm && h.bx.ctrlImm.n > 0), dimK = (v) => {
    try {
      return dimTo(v, 240);
    } catch (e) {
    }
  };
  const clock = (b, n) => ({ n, left: new Set(alive(b)) });
  function step(b, c, u) {
    c.left.delete(u);
    for (const h of [...c.left]) if (!h.alive) c.left.delete(h);
    if (c.left.size) return false;
    c.left = new Set(alive(b));
    return --c.n <= 0;
  }
  const wound = (h, pct) => {
    const d = Math.round(h.maxhp * pct);
    try {
      R666._.hitHero(h, d, { def: 1, shield: 1, hm: 1 });
    } catch (e) {
      applyDamage(h, d, false);
    }
    S.shake = Math.max(S.shake || 0, 8);
  };
  const freeSoul = (s, why) => {
    if (!s.soul) return;
    const h = s.soul.h;
    s.soul = null;
    if (h.alive) ft(h, why + " · 归魂", "#9cfbf2");
  };
  const G = { x: (b) => b.enemies.find((u) => u._wc && u._wc.id === "x"), w: (b) => b.enemies.find((u) => u._wc && u._wc.id === "w") };
  applyDamage = /* @__PURE__ */ ((orig) => function(t, d) {
    const r = orig.apply(this, arguments);
    try {
      const s = W0();
      if (s && isWc(t) && t._wc.id === "x" && d > 0 && s.soul) freeSoul(s, "断锁");
    } catch (e) {
    }
    return r;
  })(applyDamage);
  const toB = (u) => {
    const id = u._wc.id;
    u._wc.form = "B";
    u._wc.c = null;
    u.h = HB[id] - 8;
    u.spd = u._spd0 = W0() && W0().p5 ? 29.9 : 28.6;
  };
  const halo = (u) => sheet("sf", u._wc.id === "x" ? [8, 9, 10, 11] : [12, 13, 14, 15], u.x, u.y - 150, 430, 1.7, { grow: 0.4 });
  async function become(u) {
    if (u._wc.form === "B") return;
    playC(u, "turn", 1);
    snd("sfx_charge", 0.8);
    if (u._wc.id === "x") shout("x", "素魄……好，今日你们一个都别想走！", "k_xb", 5);
    else shout("w", "玄冥？……好，我不笑了。", "k_sb", 3.3);
    await wait(1500);
    halo(u);
    await wait(260);
    S.flash = 0.85;
    S.flashColor = "#fff3d6";
    S.shake = 14;
    snd("sfx_boom", 0.8);
    toB(u);
    await wait(1300);
  }
  async function revive(b, s) {
    const { u, o } = s.soul2;
    s.soul2 = null;
    if (!o.alive) return;
    u.alive = true;
    u._wc.fell = 0;
    toB(u);
    u.hp = Math.round(u.maxhp * 0.5);
    u.gauge = 0;
    u.buffs = {};
    u.bx = {};
    halo(u);
    S.flash = 0.7;
    S.flashColor = "#fff3d6";
    snd("sfx_ult", 0.7);
    if (u._wc.id === "x") shout("x", "铃声未绝，谁敢收我的魂？", null, 2.6);
    else shout("w", "莲灯还亮着，我怎舍得先走？", "k_sf", 3.4);
    ft(u, "复活", "#ffe9ac", 44);
    if (o.hp < o.maxhp * 0.5) {
      const d = Math.round(o.maxhp * 0.5) - o.hp;
      o.hp += d;
      ft(o, "+" + d, "#8dffb0", 44);
    }
    await wait(1700);
  }
  const SK = {
    async bell(u, b, s) {
      big("鬼铃摄魄", "#9fc4ff");
      shout("x", "铃响三声——魂断九幽！", null, 2.8);
      playC(u, "bell");
      await dimK(0.34);
      for (const q of [550, 870, 930]) {
        await wait(q);
        snd("sfx_sword_ring", 0.35);
        for (const h of alive(b)) sheet("ling", [2, 3, 7], h.x, h.y - 30, 170, 0.7, { a: 0.8 });
      }
      const L = alive(b).filter((h) => {
        if (imm(h)) {
          ft(h, "免控", "#bff0ff");
          return false;
        }
        return true;
      }), g = L.map((h) => h.gauge), k = L.length > 1 ? 1 + Math.floor(Math.random() * (L.length - 1)) : 0;
      L.forEach((h, i) => {
        h.gauge = g[(i + k) % L.length];
        if (!s.slow.has(h)) {
          h._wcSpd = h.spd;
          h.spd = h.spd * 0.8;
        }
        s.slow.set(h, clock(b, 2));
        ft(h, "乱序 · 速度 -20%", "#92e8ff", 28);
      });
      S.shake = 8;
      await dimK(0);
      await wait(420);
    },
    async hook(u, b, s, h) {
      big("勾魂索", "#ff9a8a");
      shout("x", "勾魂索下，无人可逃。", null, 2.6);
      playC(u, "hook");
      await dimK(0.3);
      await wait(560);
      chain(u, h, 1.7);
      snd("sfx_charge", 0.6);
      await wait(280);
      spell(0, h, 250, 1.7);
      await wait(460);
      if (imm(h)) ft(h, "免控", "#bff0ff");
      else {
        s.soul = Object.assign(clock(b, 2), { h });
        ft(h, "离魂 2 轮", "#97fcff", 36);
        toast("打中玄冥，或给他解控，两轮内把魂救回来", 2800);
      }
      S.shake = 9;
      await dimK(0);
      await wait(560);
    },
    async lamp(u, b, s) {
      big("引魂灯", "#ffe6a2");
      shout("w", "幡动魂摇，乖乖回来吧～", "k_dengup", 3.6);
      playC(u, "lamp");
      await dimK(0.3);
      await wait(1900);
      for (const h of alive(b)) sheet("sf", [4, 5], h.x, h.y - 70, 170, 0.9, { a: 0.7 });
      s.lamp = clock(b, 1);
      toast("引魂灯亮了：一轮后鬼火散开，先打倒素魄可以灭灯", 2800);
      await wait(900);
      await dimK(0);
    },
    async book(u, b, s, h) {
      big("生死簿 · 勾名", "#ffd979");
      shout("w", "笔落，魄来！", "k_gou", 2.1);
      playC(u, "pen");
      await dimK(0.32);
      await wait(900);
      spell(1, h, 270, 1.6);
      snd("sfx_charge", 0.5);
      await wait(700);
      if (imm(h)) ft(h, "免控", "#bff0ff");
      else {
        s.book.set(h, clock(b, 3));
        ft(h, "入簿 · 3 轮", "#ffdf92", 36);
        toast("名字上了生死簿：三轮之内解开控制，才能勾掉", 2600);
      }
      await wait(700);
      await dimK(0);
    },
    async lotus(u, b, s) {
      big("彼岸莲开", "#ff8a96");
      shout("w", "莲开一朵——魄散满堂！", "k_lian", 3.5);
      playC(u, "lotus");
      await dimK(0.42);
      await wait(1500);
      for (const h of alive(b)) spell(3, h, 250, 1.7, { hue: RED });
      snd("sfx_ult", 0.6);
      s.lotus = clock(b, 1);
      s.lotus.k = 3;
      await wait(1500);
      await dimK(0);
    },
    async book2(u, b, s) {
      big("生死簿 · 双勾名", "#ff9d8a");
      shout("w", "笔落，魄来！", "k_gou2", 2.2);
      playC(u, "pen2");
      await dimK(0.36);
      await wait(800);
      for (const h of alive(b).filter((h2) => !s.book.has(h2)).sort(() => Math.random() - 0.5).slice(0, 2)) {
        spell(1, h, 270, 1.5, { hue: "hue-rotate(150deg) saturate(1.5)" });
        await wait(260);
        if (imm(h)) ft(h, "免控", "#bff0ff");
        else {
          s.book.set(h, clock(b, 3));
          ft(h, "入簿 · 3 轮", "#ffb09a", 36);
        }
      }
      await wait(900);
      await dimK(0);
    },
    async lock(u, b, s) {
      big("九幽锁魂", "#8fc0ff");
      shout("x", "玄锁——拘魂！", null, 2.2);
      playC(u, "sealB");
      await dimK(0.42);
      await wait(700);
      snd("sfx_thunder", 0.7);
      for (const h of alive(b)) {
        chain(u, h, 1.5);
        sheet("ling", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], h.x, h.y - h.h * 0.42, 210, 1.9);
      }
      S.shake = 12;
      await wait(900);
      for (const h of alive(b)) if (imm(h)) ft(h, "免控", "#bff0ff");
      else {
        s.skip.add(h);
        ft(h, "锁住下次行动", "#9fd3ff", 30);
      }
      await wait(800);
      await dimK(0);
    },
    async kill(u, b, s, h) {
      big("勾魂索 · 雷殛", "#9fb4ff");
      shout("x", "勾魂索下，无人可逃。", null, 2.4);
      playC(u, "lash");
      await dimK(0.46);
      await wait(420);
      chain(u, h, 1.3);
      await wait(500);
      spell(2, h, 330, 1.5);
      snd("sfx_thunder", 0.95);
      S.flash = 0.5;
      S.flashColor = "#a9c8ff";
      S.shake = 18;
      s.mark = null;
      if (h.hp < h.maxhp * 0.4) {
        ft(h, "雷殛", "#b9d0ff", 46);
        wound(h, 3);
      } else ft(h, "脱险", "#8dffb0", 40);
      await wait(900);
      await dimK(0);
    },
    async xun(u, b, s) {
      const x = u._wc.id === "x";
      big("殉", x ? "#9fc0ff" : "#ff8a96");
      if (!x) shout("w", "幡动魂摇，乖乖回来吧！", "k_xun", 3.6);
      playC(u, "heart");
      await dimK(0.55);
      await wait(1900);
      sheet("sf", x ? [8, 9, 10, 11] : [12, 13, 14, 15], 1050, 480, 620, 1.9, { grow: 0.5, hue: x ? null : RED });
      snd(x ? "sfx_thunder" : "sfx_ult", 0.95);
      await wait(560);
      S.flash = 0.7;
      S.flashColor = x ? "#a9c8ff" : "#ff9aa4";
      S.shake = 22;
      for (const h of alive(b)) wound(h, 0.78);
      await wait(1100);
      await dimK(0);
    },
    async basic(u, b) {
      const L = alive(b);
      if (!L.length) return;
      const h = Math.random() < 0.4 ? L[0] : pick(L), x = u._wc.id === "x", B = u._wc.form === "B";
      playC(u, B ? x ? "lash" : "pen2" : "atk");
      await wait(B ? 380 : 330);
      snd("sfx_swing", 0.7);
      if (x) chain(u, h, 0.75);
      await wait(230);
      sheet("sf", x ? [B ? 11 : 3] : [B ? 15 : 7], h.x, h.y - h.h * 0.5, 210, 0.5);
      snd("sfx_hurt");
      let { d, crit } = dmgCalc(u, h, 1, 0.08);
      if (h.buffs && h.buffs.def) {
        delete h.buffs.def;
        d = Math.round(d * 0.4);
        ft(h, "格挡", "#9fd3ff", 34);
      }
      applyDamage(h, d, crit);
      await wait(620);
    },
    async pair(u, b, s, h) {
      const x = G.x(b), w = G.w(b), B = u._wc.form === "B";
      h = h || alive(b).slice().sort((p, q) => q.hp - p.hp)[0];
      big(B ? "血契 · 黄泉同归" : "阴阳同契", B ? "#ff7a86" : "#ffe7a8");
      playC(x, B ? "hq" : "seal");
      playC(w, B ? "hq" : "seal");
      await dimK(0.5);
      if (B) {
        shout("x", "血已流尽——", "k_xq1", 1.8);
        await wait(1800);
        shout("w", "魂便同归。", "k_xq2", 2);
        await wait(2050);
        shout("2", "黄泉路上，一个都别想走！", "k_xq", 3.2);
        await wait(1200);
      } else if (Math.random() < 0.5) {
        shout("w", "阴阳一线——", "k_yys", 1.9);
        await wait(1900);
        shout("x", "生死同契。", "k_yyx", 1.8);
        await wait(1800);
        shout("2", "同赴黄泉！", "k_hq", 1.9);
        await wait(200);
      } else {
        await wait(500);
        shout("2", "阴阳同契，魂不归身！", "k_yy", 3.3);
        await wait(2500);
      }
      chain(x, h, 1.9);
      chain(w, h, 1.9);
      await wait(600);
      spell(0, h, 300, 1.6, B ? {} : { hue: "saturate(.35) brightness(1.3)" });
      await wait(420);
      spell(2, h, 360, 1.5, B ? { hue: "hue-rotate(130deg) saturate(1.6)" } : {});
      S.flash = 0.75;
      S.flashColor = B ? "#ff5a68" : "#fff6da";
      S.shake = 22;
      snd("sfx_boom", 0.95);
      wound(h, B ? 0.86 : s.p5 ? 0.64 : 0.48);
      await wait(1100);
      s.pcd = clock(b, 2);
      x.gauge = w.gauge = 0;
      await dimK(0);
    }
  };
  async function wcAI(u, b) {
    const s = b._wcS;
    if (!s || !alive(b).length) return true;
    const w = u._wc, x = w.id === "x", B = w.form === "B", o = b.enemies.find((v) => v._wc && v !== u);
    w.turn = (w.turn || 0) + 1;
    w.c = null;
    try {
      if (w.xun === 1) {
        w.xun = 2;
        await SK.xun(u, b, s);
        return true;
      }
      if (B && !w.xun && u.hp < u.maxhp * 0.5) {
        w.xun = 1;
        playC(u, "heart");
        ft(u, "殉 · 下一次出手", "#ffb0a0", 40);
        toast(NM[w.id] + "要以身相殉：先打倒他，或者全员防御", 3e3);
        await wait(1500);
        return true;
      }
      if (o && o.alive && o._wc.form === w.form && o._wc.xun !== 1 && !s.pcd && !(o.buffs && (o.buffs.frozen > 0 || o.buffs.stun > 0)) && w.turn > 1 && Math.random() < 0.3) {
        await SK.pair(u, b, s);
        return true;
      }
      const cd = (k) => (w.cd[k] || 0) <= w.turn, use = (k, n) => {
        w.cd[k] = w.turn + n;
      }, L = alive(b);
      if (!B) {
        if (x) {
          if (cd("bell")) {
            use("bell", 4);
            await SK.bell(u, b, s);
            return true;
          }
          if (cd("hook") && !s.soul && L.length > 1) {
            use("hook", 4);
            await SK.hook(u, b, s, L.slice().sort((p, q) => q.gauge - p.gauge)[0]);
            return true;
          }
        } else {
          if (cd("lamp") && !s.lamp) {
            use("lamp", 4);
            await SK.lamp(u, b, s);
            return true;
          }
          if (cd("book")) {
            const h = L.filter((q) => !s.book.has(q)).sort((p, q) => q.mp - p.mp)[0];
            if (h) {
              use("book", 4);
              await SK.book(u, b, s, h);
              return true;
            }
          }
        }
      } else if (x) {
        if (s.mark && s.mark.ok) {
          const h2 = s.mark.h;
          if (h2.alive) {
            await SK.kill(u, b, s, h2);
            return true;
          }
          s.mark = null;
        }
        if (cd("lock")) {
          use("lock", 5);
          await SK.lock(u, b, s);
          return true;
        }
        const h = L.find((q) => q.hp < q.maxhp * 0.4);
        if (h && cd("kill") && !s.mark && !s.skip.size) {
          use("kill", 3);
          s.mark = Object.assign(clock(b, 1), { h });
          ft(h, "雷殛将至：把血抬过四成", "#a9c8ff", 30);
          snd("sfx_charge", 0.5);
          playC(u, "sealB");
          await wait(1300);
          return true;
        }
      } else {
        if (cd("lotus") && !s.lotus) {
          use("lotus", 5);
          await SK.lotus(u, b, s);
          return true;
        }
        if (cd("book2")) {
          use("book2", 5);
          await SK.book2(u, b, s);
          return true;
        }
      }
      await SK.basic(u, b, s);
    } catch (e) {
      console.warn("R1806 出招", e);
    }
    return true;
  }
  const unslow = (s, h) => {
    if (s.slow.delete(h)) h.spd = h._wcSpd || h.spd;
  };
  async function settle(b) {
    const s = b._wcS, u = b.active;
    if (!s || b !== battle) return;
    const X = G.x(b), Y = G.w(b);
    if (!X || !Y) return;
    for (const v of [X, Y]) if (!v.alive && !v._wc.fell) {
      v._wc.fell = 1;
      playC(v, v._wc.form === "B" ? "downB" : "down", 1);
      if (v._wc.xun === 1) v._wc.xun = 2;
      if (v === X) {
        freeSoul(s, "断锁");
        for (const h of [...s.slow.keys()]) unslow(s, h);
        s.skip.clear();
        s.mark = null;
      } else {
        s.book.clear();
        s.lotus = null;
      }
    }
    if (!X.alive && !Y.alive) {
      s.soul2 = null;
      for (const h of [...s.slow.keys()]) unslow(s, h);
      SUB.on = 0;
      await wait(900);
      if (b._wcG) guardOut(b);
      return;
    }
    const d = !X.alive ? X : !Y.alive ? Y : null;
    if (d && !s.soul2) {
      const o = d === X ? Y : X;
      s.soul2 = Object.assign(clock(b, 2), { u: d, o });
      if (s.lamp && d === X) {
        s.soul2.n = 1;
        s.lamp = null;
        ft(d, "引魂灯 · 早一轮", "#ffe9ac");
      } else if (d === Y) s.lamp = null;
      await wait(700);
      toast("同生共死：" + s.soul2.n + " 轮内打倒" + NM[o._wc.id] + "，不然" + NM[d._wc.id] + "会活过来", 3400);
      await become(o);
      return;
    }
    if (!u || u.side !== "hero") return;
    for (const h of alive(b)) if (imm(h)) {
      if (s.soul && s.soul.h === h) freeSoul(s, "解控");
      if (s.book.delete(h)) ft(h, "勾名已消", "#ffe6a8");
      s.skip.delete(h);
      unslow(s, h);
    }
    for (const [h, c] of [...s.slow]) if (!h.alive || step(b, c, u)) unslow(s, h);
    if (s.pcd && step(b, s.pcd, u)) s.pcd = null;
    if (s.mark && !s.mark.ok && step(b, s.mark, u)) s.mark.ok = 1;
    if (s.soul) {
      if (!s.soul.h.alive) s.soul = null;
      else if (step(b, s.soul, u)) {
        const h = s.soul.h;
        s.soul = null;
        ft(h, "魂灭", "#b9a2ff", 46);
        try {
          R666._.hitHero(h, h.hp, { hm: 1 });
        } catch (e) {
        }
        await wait(700);
      }
    }
    for (const [h, c] of [...s.book]) {
      if (!h.alive) {
        s.book.delete(h);
        continue;
      }
      if (step(b, c, u)) {
        s.book.delete(h);
        h.hp = 1;
        h.hurt = 1;
        ft(h, "勾名落定 · 只剩 1 血", "#ff9985", 36);
        snd("sfx_crit", 0.7);
        await wait(700);
      }
    }
    if (s.lamp && step(b, s.lamp, u)) {
      s.lamp = null;
      if (Y.alive) {
        big("鬼火散射", "#9ffff0");
        for (const h of alive(b)) sheet("sf", [6, 7], h.x, h.y - 90, 210, 1);
        snd("sfx_boom", 0.6);
        await wait(420);
        for (const h of alive(b)) wound(h, s.p5 ? 0.12 : 0.08);
        await wait(500);
      }
    }
    if (s.lotus && step(b, s.lotus, u)) {
      let sum = 0;
      for (const h of alive(b)) {
        const h0 = h.hp;
        sheet("sf", [13], h.x, h.y - 70, 170, 0.7, { hue: RED });
        wound(h, 0.06);
        sum += Math.max(0, h0 - h.hp);
      }
      Y.hp = Math.min(Y.maxhp, Y.hp + sum);
      if (sum) ft(Y, "+" + sum, "#ff9aa4", 40);
      const k = s.lotus.k - 1;
      s.lotus = k > 0 ? Object.assign(clock(b, 1), { k }) : null;
      await wait(450);
    }
    if (s.soul2) {
      if (step(b, s.soul2, u)) await revive(b, s);
      else if (s.soul2.n === 1 && !s.soul2.cue) {
        s.soul2.cue = 1;
        if (s.soul2.o._wc.id === "w") shout("w", "喂，黑脸的，再不起来我可走了啊！", "k_sc", 3.4);
        else shout("x", "素魄，别睡了，起来。", null, 2.2);
      }
    }
  }
  afterAct = /* @__PURE__ */ ((orig) => async function() {
    const b = typeof battle !== "undefined" ? battle : null;
    const q = b && b._wcS;
    if (q && !q.busy) {
      q.busy = 1;
      try {
        await settle(b);
      } catch (e) {
        console.warn("R1806 结算", e);
      }
      q.busy = 0;
      if (battle !== b) return;
    }
    return orig.apply(this, arguments);
  })(afterAct);
  updateBattle = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      const b = battle, s = b && b._wcS, u = b && b.active;
      if (s && b.state === "menu" && u && u.side === "hero" && !dialog && (s.soul && s.soul.h === u || s.skip.has(u))) {
        if (imm(u)) {
          if (s.soul && s.soul.h === u) freeSoul(s, "解控");
          s.skip.delete(u);
        } else {
          const lk = s.skip.delete(u);
          b.state = "act";
          b.menu = null;
          ft(u, lk ? "锁魂 · 不能动" : "离魂 · 不能动", "#b1efff", 36);
          wait(620).then(() => {
            if (battle === b && b.state === "act" && b.active === u) afterAct();
          });
        }
      }
    } catch (e) {
    }
    return r;
  })(updateBattle);
  const word = (m, x, y, c, z) => {
    ctx.save();
    ctx.font = `600 ${z}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    textOutline(m, x, y, c, "#120816", 5);
    ctx.restore();
  };
  function overlay() {
    const b = battle, s = W0();
    if (!s || b._cineHide) return;
    for (const h of alive(b)) {
      const L = [];
      if (s.soul && s.soul.h === h) L.push(["离魂 " + s.soul.n, "#9ff4ff"]);
      if (s.skip.has(h)) L.push(["锁", "#a9c8ff"]);
      if (s.book.has(h)) L.push(["勾名 " + s.book.get(h).n, "#ffd979"]);
      if (s.slow.has(h)) L.push(["缓 " + s.slow.get(h).n, "#92e8ff"]);
      if (s.mark && s.mark.h === h) L.push(["雷殛", "#c0ccff"]);
      L.forEach(([m, c], i) => word(m, h.x, h.y + 20 + i * 24, c, 21));
    }
    if (s.soul2) word("复活还有 " + s.soul2.n + " 轮", s.soul2.u.x, s.soul2.u.y - 118, "#ffe9ac", 26);
    if (s.lamp && G.w(b).alive && !SUB.on) word("引魂灯 " + s.lamp.n, G.w(b).x, G.w(b).y + 24, "#ffe6a2", 21);
  }
  drawBattle = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      if (W0()) {
        const c = window.R711 && R711.push && R711.push();
        overlay();
        if (c) R711.pop();
        drawSub();
      }
    } catch (e) {
    }
    return r;
  })(drawBattle);
  const mkWc = (id, o) => ({ name: NM[id], key: "r1806_p_" + id, hp: o.hp, maxhp: o.hp, atk: o.atk, def: o.def, spd: o.spd, h: HA, atkType: "claw", color: "#445", ai: wcAI, _wc: { id, form: "A", cd: {}, c: null, t0: 0 }, _elite: 1, _r968n: 1 });
  const newS = (p5) => ({ p5: !!p5, slow: /* @__PURE__ */ new Map(), book: /* @__PURE__ */ new Map(), skip: /* @__PURE__ */ new Set(), soul: null, soul2: null, lamp: null, lotus: null, mark: null, pcd: null });
  async function gateFight() {
    await preload(["a", "b_", "gate", "sf", "lian", "ling", "p_x", "p_w"]);
    const D = { hp: 13482, atk: 320, def: 108, spd: 22 };
    const pr = startBattle({ title: "归籍庭 · 黑白无常", bg: "r1806_gate", enemies: [mkWc("x", D), mkWc("w", D)], exp: 760, gold: 480, boss: true, flee: false }), b = battle;
    b._wcS = newS(false);
    const X = G.x(b), Y = G.w(b);
    X.x = 354;
    X.y = 604;
    Y.x = 539;
    Y.y = 456;
    X.gauge = 30;
    Y.gauge = 12;
    for (const u of [X, Y]) {
      u.h = HA;
      u._spd0 = u.spd;
    }
    return pr;
  }
  const CTRL0 = window.CTRL_RESIST;
  window.CTRL_RESIST = function(t) {
    if (isWc(t)) return !(battle && battle.__picked === t && Math.random() < 0.65);
    return CTRL0 ? CTRL0.apply(this, arguments) : false;
  };
  const HEADC = {};
  const headOf = (id) => {
    if (HEADC[id]) return HEADC[id];
    const im = img("p_" + id);
    if (!im) return null;
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = 400;
    const z = 0.56, [fx, fy] = id === "x" ? [392, 292] : [412, 300];
    c.getContext("2d").drawImage(im, 100 - fx * z, 62 - fy * z, im.width * z, im.height * z);
    return HEADC[id] = c;
  };
  defI("r1806_i_x", () => headOf("x") || void 0);
  defI("r1806_i_w", () => headOf("w") || void 0);
  if (typeof drawBattleHud === "function") drawBattleHud = /* @__PURE__ */ ((orig) => function() {
    const sw = [];
    try {
      if (battle && battle._wcS) {
        for (const u of battle.units || []) if (isWc(u) && headOf(u._wc.id)) {
          sw.push([u, u.key]);
          u.key = "r1806_i_" + u._wc.id;
        }
      }
    } catch (e) {
    }
    try {
      return orig.apply(this, arguments);
    } finally {
      for (const [u, k] of sw) u.key = k;
    }
  })(drawBattleHud);
  const sleep_ = (ms) => new Promise((r) => setTimeout(r, ms));
  const GD = { hp: 13536, atk: 160, def: 27, spd: 23 }, GP = { x: [545, 628], w: [742, 500] };
  const SEAT = [[150, 668], [452, 424], [598, 404], [86, 500], [276, 690]];
  const solSeat = (b) => {
    for (const u of b._r666.p5 && b._r666.p5.sol || []) if (u._r666s && !u._r1806seat) {
      const q = SEAT[u._r666s.slot];
      if (q) {
        u.x = q[0];
        u.y = q[1];
        u._r1806seat = 1;
      }
    }
  };
  const guards = (b) => b && b._wcG ? [G.x(b), G.w(b)].filter((v) => v && v.alive) : [];
  const cutOf = (b) => 0.35 * guards(b).length;
  function guardIn(b) {
    if (b._wcG) return;
    b._wcG = 1;
    b._wcS = newS(true);
    const t = nowS();
    for (const [id, dt, g] of [["w", 0.1, 34], ["x", 0.7, 20]]) {
      const u = unit(Object.assign({ side: "enemy" }, mkWc(id, GD), { gauge: g }));
      u.x = GP[id][0];
      u.y = GP[id][1];
      u.h = HA;
      u._spd0 = u.spd;
      u._wc.t1 = t + dt;
      b.enemies.push(u);
      b.units.push(u);
      setTimeout(() => {
        if (battle === b) {
          snd("sfx_wind", 0.5);
          sheet("sf", id === "x" ? [8, 9, 10] : [12, 13, 14], u.x, u.y - 130, 330, 1.1, { grow: 0.5, a: 0.8 });
        }
      }, dt * 1e3);
    }
    const quiet = async () => {
      for (let i = 0; i < 120; i++) {
        let bz = false;
        try {
          const R = window.R657, q = R && R.SUB;
          bz = !!(R && R.busy && R.busy()) || !!(q && q.text && nowS() - q.t0 < (q.dur || 0) + 0.2);
        } catch (e) {
        }
        if (!bz && !SUB.on) return;
        await sleep_(100);
      }
    };
    (async () => {
      await sleep_(900);
      await quiet();
      if (battle !== b || !b._wcS) return;
      shout("w", "哎呀，客人来了——素魄给诸位引路。", "k_enter", 3.6);
      await sleep_(3700);
      await quiet();
      if (battle === b && b._wcS) shout("x", "玄冥在此。帝君面前，谁敢放肆。", null, 2.6);
    })();
  }
  function guardOut(b) {
    const s = b._wcS;
    if (!s || !b._wcG) return;
    for (const h of [...s.slow.keys()]) unslow(s, h);
    b._wcS = null;
    SUB.on = 0;
    for (const u of b.enemies.filter(isWc)) {
      const live = u.alive;
      u.alive = false;
      for (const L of [b.enemies, b.units]) {
        const i = L.indexOf(u);
        if (i >= 0) L.splice(i, 1);
      }
      addFx({ life: 1.3, layer: 0, draw(f) {
        ctx.save();
        ctx.globalAlpha *= cl((1.3 - f.t) / 1.1) * (live ? 1 : 0.85);
        if (live) cel(u._wc.form === "B" ? IDLEB[u._wc.id] : u._wc.id + "i0", u.x, u.y, u._wc.form === "B" ? HB[u._wc.id] : HA);
        else {
          const L = CL[u._wc.id][u._wc.form === "B" ? "downB" : "down"], n = L[L.length - 1][0];
          cel(n, u.x, u.y, META.b.at[n] ? HB[u._wc.id] : HA);
        }
        ctx.restore();
      } });
    }
  }
  applyDamage = /* @__PURE__ */ ((orig) => function(t, d) {
    const b = typeof battle !== "undefined" ? battle : null, M = b && b._r666;
    if (!b || !b._wcG || !M || t !== M.e) return orig.apply(this, arguments);
    const k = cutOf(b);
    let r;
    if (k > 0 && typeof d === "number" && d > 0) {
      if (!b._wcGT || nowS() - b._wcGT > 5) {
        b._wcGT = nowS();
        ft(t, "护驾 -" + Math.round(k * 100) + "%", "#cfe0ff", 34);
      }
      const A = [...arguments];
      A[1] = Math.max(1, Math.round(d * (1 - k)));
      r = orig.apply(this, A);
    } else r = orig.apply(this, arguments);
    try {
      if (!t.alive) guardOut(b);
    } catch (e) {
      console.warn("R1806 退下", e);
    }
    return r;
  })(applyDamage);
  updateBattle = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      const b = battle, M = b && b._r666;
      if (M && M.p5 && M.e && M.e.alive && !OFF()) {
        if (!b._wcG) guardIn(b);
        if (b._wcS) solSeat(b);
      } else if (M && !b._wcP && !OFF()) {
        b._wcP = 1;
        ["a", "b_", "sf", "lian", "ling", "p_x", "p_w"].forEach(img);
      }
    } catch (e) {
      console.warn("R1806 护驾", e);
    }
    return r;
  })(updateBattle);
  setInterval(() => {
    try {
      const b = battle, M = b && b._r666, R = window.R1806;
      if (!R || !R.jump5 || !M || !M.e || !window.R651 || b.state !== "run") return;
      const s = R651.st(M.e);
      if (!s || s.trans) return;
      R.jump5 = 0;
      M.lock = false;
      M.mode = null;
      M.body = null;
      s.form = 4;
      s.clip = "idle";
      s.t0 = nowS();
      s.pend = 0;
      s.last = null;
      M.e.hp = Math.min(M.e.hp, Math.round(M.e.maxhp * 0.199));
    } catch (e) {
    }
  }, 100);
  drawUnit = /* @__PURE__ */ ((orig) => function(u) {
    const X = window.R698 && R698.st && R698.st();
    if (!X || X.e !== u || X.lastB) return orig.apply(this, arguments);
    orig.apply(this, arguments);
    if (X.lastB) return;
    X.e = null;
    try {
      orig.apply(this, arguments);
    } finally {
      X.e = u;
    }
  })(drawUnit);
  const CAM = R473.CAM, cam = (x, y, z, d, o) => R473.camTo(x, y, z, d, o), FS = () => R627.FS("f6");
  const SC = { on: false, t: 0, last: 0, sp: 1, cine: false, wc: {}, chen: null, emp: 1, chains: 0, mote: [], smoke: [], glow: 0, r720: null };
  const wt = (s) => new Promise((r) => {
    const e = SC.t + s, k = () => !SC.on || SC.t >= e ? r() : setTimeout(k, 16);
    k();
  });
  const lock = () => {
    const p = world.player;
    world.locked = true;
    world.path = null;
    world.walkTarget = null;
    if (p) p.moving = false;
  };
  const rad = (x, y, r, L, op) => {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    for (const [k, c] of L) g.addColorStop(k, c);
    ctx.save();
    ctx.globalCompositeOperation = op || "lighter";
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  };
  function mapWc(id, q) {
    if (!q || q.a <= 0.01) return;
    const t = nowS(), ph = t * (q.mv ? 5.2 : 1.9) + (id === "x" ? 0 : 1.4), n = q.lamp && id === "w" ? "Wlamp3" : id + "i" + PP[Math.floor(t / 0.5 + (id === "x" ? 0 : 3)) % 8], c = id === "x" ? "110,150,255" : "255,232,190";
    ctx.save();
    ctx.globalAlpha *= q.a;
    ctx.fillStyle = "rgba(0,0,0,.34)";
    ctx.beginPath();
    ctx.ellipse(q.x, q.y, 46, 13, 0, 0, 7);
    ctx.fill();
    rad(q.x, q.y - 100, 150, [[0, "rgba(10,10,30,.5)"], [0.55, "rgba(10,10,30,.26)"], [1, "rgba(10,10,30,0)"]], "source-over");
    rad(q.x, q.y - 100, 150, [[0, `rgba(${c},${(0.1 + 0.03 * Math.sin(t * 2)).toFixed(3)})`], [1, `rgba(${c},0)`]]);
    (id === "w" ? celW : cel)(n, q.x, q.y + (q.mv ? Math.abs(Math.sin(ph)) * -4 : 0), 212, { flip: q.flip, sk: (q.mv ? 0.05 : 0) + Math.sin(ph) * 8e-3, sy: 1 + Math.sin(ph) * 5e-3 });
    if (q.lamp) rad(q.x + (id === "w" ? 14 : -36) * (q.flip ? -1 : 1), q.y - 112, 74, [[0, "rgba(150,255,220,.34)"], [0.4, "rgba(110,245,205,.14)"], [1, "rgba(90,240,200,0)"]]);
    ctx.restore();
  }
  const smoke = (x, y, id) => {
    for (let i = 0; i < 26; i++) SC.smoke.push({ x: x + (Math.random() - 0.5) * 60, y: y - Math.random() * 200, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 50, r: 18 + Math.random() * 30, t: SC.t + Math.random() * 0.3, c: id === "x" ? "18,20,40" : "232,236,246" });
  };
  const PRE = {};
  const preCv = (k, w, h, f) => {
    if (PRE[k]) return PRE[k];
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    if (f(c.getContext("2d")) === false) return null;
    return PRE[k] = c;
  };
  const chenB = (im) => preCv("chen", im.width, im.height, (g) => {
    g.filter = "brightness(1.28) contrast(1.1)";
    g.drawImage(im, 0, 0);
  });
  const blob = () => preCv("blob", 184, 184, (g) => {
    const q = g.createRadialGradient(92, 92, 1, 92, 92, 92);
    q.addColorStop(0, "rgba(4,8,20,.62)");
    q.addColorStop(0.6, "rgba(4,8,20,.34)");
    q.addColorStop(1, "rgba(4,8,20,0)");
    g.fillStyle = q;
    g.fillRect(0, 0, 184, 184);
  });
  const celW = (n, x, y, h, o) => {
    const q = at(n, false);
    if (!q || !q[0]) return;
    const c = preCv("w_" + n, 300, 256, (g) => {
      g.filter = "drop-shadow(0 0 3px rgba(16,16,44,.85)) contrast(1.16) brightness(.95)";
      g.drawImage(q[0], q[1], q[2], 300, 256, 0, 0, 300, 256);
    }), s = h / 241;
    ctx.save();
    ctx.translate(x, y);
    if (o.flip) ctx.scale(-1, 1);
    ctx.transform(1, 0, o.sk || 0, 1, 0, 0);
    ctx.scale(1, o.sy || 1);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(c, -136 * s, -249 * s, 300 * s, 256 * s);
    ctx.restore();
  };
  const ROWS = [];
  for (let r = 0; r < 6; r++) for (const sd of [-1, 1]) for (let c = 0; c < 2; c++) ROWS.push({ r, sd, c, k: (r * 2 + c + (sd > 0 ? 1 : 0)) % 4, x: 2500 + sd * (272 + c * 138 + r % 2 * 18), y: 1130 + r * 150 + c * 10, ph: (r * 3 + c * 5 + (sd > 0 ? 2 : 0)) * 0.7 });
  function drawChen(t) {
    const C = SC.chen, im = img("chen");
    if (!C || !im) return;
    const LI = img("lian");
    for (const q of ROWS) {
      let a = sm(seg(t, C.t0 + q.r * 0.14, C.t0 + q.r * 0.14 + 0.7));
      if (a <= 0.01) continue;
      let x = q.x, y = q.y, up = 0, fl = 0;
      if (C.up != null) up = sm(seg(t, C.up + q.r * 0.1, C.up + q.r * 0.1 + 1));
      if (C.go != null) {
        const d = C.go + (5 - q.r) * 0.22, g = seg(t, d, d + 3.4);
        fl = sm(g / 0.45);
        x += (2500 + q.sd * 120 - x) * sm(g);
        y += 900 * g * g;
        a *= 1 - sm((g - 0.55) / 0.45);
        if (a <= 0.01) continue;
      }
      const h = 126, w = 128, bow = C.bow != null ? Math.sin(Math.PI * seg(t, C.bow, C.bow + 1.4)) : 0;
      if (fl > 0.02) rad(x, y - 50, 64, [[0, `rgba(150,255,226,${(0.75 * a * fl).toFixed(3)})`], [0.4, `rgba(70,220,190,${(0.35 * a * fl).toFixed(3)})`], [1, "rgba(40,200,170,0)"]]);
      if (fl < 0.9) {
        ctx.save();
        ctx.globalAlpha *= a * (1 - fl);
        ctx.fillStyle = "rgba(4,6,16,.55)";
        ctx.beginPath();
        ctx.ellipse(x, y - 2, 60, 17, 0, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= a * (1 - fl);
        ctx.drawImage(blob(), x - 92, y - 146);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha *= a * (1 - fl * 0.85);
      ctx.translate(x, y - up * 26);
      if (q.sd > 0) ctx.scale(-1, 1);
      ctx.rotate(bow * 0.16);
      ctx.scale(1, 1 - bow * 0.16 + up * 0.1);
      ctx.drawImage(chenB(im), q.k * 220, 0, 220, 218, -w / 2, -h + Math.sin(t * 1.3 + q.ph) * 1.6, w, h);
      ctx.restore();
      if (SC.chains > 0.01 && q.c === 0 && LI) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha *= a * SC.chains * (0.62 + 0.22 * Math.sin(t * 2 + q.ph));
        ctx.translate(x, y - 56);
        ctx.rotate(Math.atan2(760 - y, 2500 - x));
        ctx.drawImage(LI, 0, -20, 300, 40);
        ctx.restore();
      }
    }
  }
  const MOTE = [];
  for (let i = 0; i < 110; i++) MOTE.push({ d: Math.random(), ox: (Math.random() - 0.5) * 130, oy: -Math.random() * 300, vx: (Math.random() - 0.5) * 60, s: 1 + Math.random() * 2.8, w: Math.random() * 6.28, g: Math.random() < 0.5 });
  const layer = { draw() {
    if (!SC.on || !world.cam) return;
    const n = nowS(), dt = Math.min(0.05, Math.max(0, n - (SC.last || n)));
    SC.last = n;
    SC.t += dt * SC.sp;
    const t = SC.t, z = VZ(), c = world.cam;
    ctx.save();
    try {
      ctx.scale(z, z);
      ctx.translate(-c.x, -c.y);
      drawChen(t);
      for (const id of Object.keys(SC.wc).sort((a, b) => SC.wc[a].y - SC.wc[b].y)) mapWc(id, SC.wc[id]);
      for (let i = SC.smoke.length - 1; i >= 0; i--) {
        const p = SC.smoke[i], q = (t - p.t) / 1.3;
        if (q >= 1) {
          SC.smoke.splice(i, 1);
          continue;
        }
        if (q > 0) rad(p.x + p.vx * q, p.y + p.vy * q, p.r * (1 + q), [[0, `rgba(${p.c},${(0.5 * Math.sin(Math.PI * q)).toFixed(3)})`], [1, `rgba(${p.c},0)`]], "source-over");
      }
      for (const M of SC.mote) for (const m of MOTE) {
        const q = (t - M.t0 - m.d * 1.3) / 2.6;
        if (q <= 0 || q >= 1) continue;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.sin(Math.PI * q) * 0.9;
        ctx.fillStyle = m.g ? "#ffe2a0" : M.c;
        ctx.beginPath();
        ctx.arc(M.x + m.ox * M.k + m.vx * q + Math.sin(t * 2 + m.w) * 12, M.y + m.oy * M.k - 150 * q * q, m.s, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      if (SC.r720 && window.R720) {
        const K = R720.STG, k0 = [K.sealT, K.hex, K.kn0, K.lampK, K.yvan, K.beam];
        try {
          K.sealT = SC.r720.seal;
          K.hex = SC.r720.hex;
          K.kn0 = K.lampK = K.yvan = null;
          R720.drawYws(R720.CFG[6], t);
        } catch (e) {
        } finally {
          [K.sealT, K.hex, K.kn0, K.lampK, K.yvan, K.beam] = k0;
        }
      }
      if (SC.glow > 0.01) rad(2500, 480, 260, [[0, `rgba(190,150,255,${(0.45 * SC.glow).toFixed(3)})`], [1, "rgba(120,70,220,0)"]]);
    } catch (e) {
      SC.err = String(e);
    }
    ctx.restore();
    if (SC.cine && !dialog) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.font = `18px ${FONT}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "#e6eef8";
      ctx.fillText(SC.sp > 1 ? "加快中……" : "轻点屏幕可加快", W - 28, H - 22);
      ctx.restore();
    }
  } };
  updateMap = /* @__PURE__ */ ((orig) => function() {
    const r = orig.apply(this, arguments);
    try {
      if (SC.on && SC.cine && input.tapped) {
        input.tapped = null;
        SC.sp = 3;
        CAM.sp = 3;
      }
    } catch (e) {
    }
    return r;
  })(updateMap);
  const cineOn = (v) => {
    SC.cine = v;
    if (!v) {
      SC.sp = 1;
      CAM.sp = 1;
    }
  };
  drawBaked = /* @__PURE__ */ ((orig) => function(o) {
    if (SC.on && SC.emp < 1 && o && typeof o.uid === "string" && /_emperor$/.test(o.uid)) {
      if (SC.emp <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= SC.emp;
      try {
        return orig.apply(this, arguments);
      } finally {
        ctx.restore();
      }
    }
    return orig.apply(this, arguments);
  })(drawBaked);
  const WALK = [["林雪", "w_linxue"], ["云霆", "w_yunting"], ["神乐", "w_shenle"], ["洛尘", "w_luochen"]];
  let UN = null;
  function gather() {
    const p = world.player, L = [p], fs = (world.followers || []).filter((f) => !f.hidden), saved = fs.map((f) => f.follower);
    fs.forEach((f) => {
      f.follower = null;
      f._lc = 1;
    });
    for (const [n, k] of WALK) {
      let a = fs.find((f) => f.key === k || f.label === n);
      if (!a) {
        a = addActor(k, p.x, p.y + 60, n, "#9fd3ff");
        a.h = 108;
        a.labelOff = true;
        a.r1806 = 1;
      }
      L.push(a);
    }
    UN = () => {
      fs.forEach((f, i) => {
        f.follower = saved[i];
      });
      world.actors = world.actors.filter((a) => !a.r1806);
      world.trail = [[p.x, p.y, p.face]];
      UN = null;
    };
    return L;
  }
  const put = (L, Q) => L.forEach((a, i) => {
    a.x = Q[i][0];
    a.y = Q[i][1];
    a.face = "up";
    a.moving = false;
  });
  const walkTo = (L, Q, spd = 260) => Promise.all(L.map((a, i) => (async () => {
    await wt(i * 0.14);
    await moveActor(a, Q[i][0], Q[i][1], spd * SC.sp);
    a.face = "up";
    a.moving = false;
  })()));
  const ramp = (f, a, b, d) => new Promise((r) => {
    const t0 = SC.t, k = () => {
      const u = seg(SC.t, t0, t0 + d);
      f(mix(a, b, sm(u)));
      if (u >= 1 || !SC.on) r();
      else setTimeout(k, 16);
    };
    k();
  });
  const glide = async (id, x, y, d) => {
    const q = SC.wc[id], x0 = q.x, y0 = q.y;
    q.mv = true;
    await ramp((k) => {
      q.x = mix(x0, x, k);
      q.y = mix(y0, y, k);
    }, 0, 1, d);
    q.mv = false;
  };
  const fade = (id, a, d) => {
    const q = SC.wc[id];
    return ramp((v) => {
      q.a = v;
    }, q.a, a, d);
  };
  const both = (f, ...a) => Promise.all([f("x", ...a), f("w", ...a)]), all = (...L) => Promise.all(L);
  const LN = async (who, text, key) => {
    vo(key);
    await say(who, text);
  };
  const talk = async (L) => {
    cineOn(false);
    for (const x of L) await LN(...x);
  };
  function begin() {
    Object.assign(SC, { on: true, t: 0, last: nowS(), sp: 1, cine: false, wc: {}, chen: null, emp: 1, chains: 0, mote: [], smoke: [], r720: null, glow: 0 });
    lock();
    S.hud = false;
    if (!CAM.on) R473.camStart();
    if (!S.overlay.includes(layer)) S.overlay.unshift(layer);
  }
  function end() {
    voStop();
    SC.on = false;
    SC.cine = false;
    const i = S.overlay.indexOf(layer);
    if (i >= 0) S.overlay.splice(i, 1);
    CAM.sp = 1;
    R473.camStop();
    if (UN) UN();
    S.hud = true;
  }
  const camSet = (x, y, z) => {
    if (!CAM.on) R473.camStart();
    CAM.mv = null;
    CAM.fx = x;
    CAM.fy = y;
    CAM.z = z || 1;
  };
  const back = (rs) => {
    const p = world.player;
    p.x = rs[0];
    p.y = rs[1];
    for (const f of world.followers || []) {
      f.x = rs[0];
      f.y = rs[1];
    }
    world.trail = [];
    world.cam = null;
  };
  const GX = 2500, GY = 590, GS = [[GX, 800], [GX - 92, 826], [GX + 92, 826], [GX - 180, 812], [GX + 180, 812]];
  let BUSY = false;
  async function gate() {
    if (BUSY) return;
    BUSY = true;
    const F = FS(), again = !!F.wcMet;
    let win = false;
    try {
      begin();
      const L = gather();
      preload(ART);
      cineOn(true);
      const w1 = walkTo(L, GS);
      await cam(GX, GY + 40, 1, 1.5);
      await w1;
      await preload(["a"]);
      SC.wc = { x: { x: GX - 105, y: GY, a: 0 }, w: { x: GX + 105, y: GY, a: 0 } };
      smoke(GX - 105, GY, "x");
      smoke(GX + 105, GY, "w");
      snd("sfx_wind", 0.5);
      await both(fade, 1, 0.8);
      await wt(0.3);
      await talk([...again ? [] : [["玄冥无常", "殿前止步。", null]], ["素魄无常", "想见帝君？先过我们这一关。", "a02"], ...again ? [] : [["叶孤星", "我们只为破塔而来，无意与二位为难，请让路。", "a03"], ["云霆", "少装神弄鬼，让开！", "a04"]]]);
      F.wcMet = 1;
      voStop();
      await fadeOut(240);
      SC.on = false;
      const pr = gateFight();
      await sleep(60);
      await fadeIn(240);
      win = await pr;
      S.scene = drawMap;
      lock();
      if (win === false) {
        await fadeOut(160);
        end();
        partyRevive(0.3);
        back(R627.SEG.wyt6_4.g.rs);
        await fadeIn(260);
        toast("败下阵来……养好伤、备足丹药再来", 3e3);
        return;
      }
      F.wcGateWon = true;
      await fadeOut(180);
      SC.on = true;
      SC.last = nowS();
      if (!S.overlay.includes(layer)) S.overlay.unshift(layer);
      S.hud = false;
      camSet(GX, GY + 40);
      put(L, GS);
      SC.wc = { x: { x: GX - 105, y: GY, a: 1 }, w: { x: GX + 105, y: GY, a: 1 } };
      await fadeIn(700);
      cineOn(true);
      snd("sfx_rock", 0.5);
      S.shake = 5;
      await all(glide("x", GX - 190, GY - 10, 1.1), glide("w", GX + 190, GY - 10, 1.1));
      SC.wc.w.flip = true;
      await talk([["玄冥无常", "进。", "a05"], ["素魄无常", "好本事。请吧，可别死在帝君那儿，那就不热闹了。", "a06"]]);
      cineOn(true);
      SC.wc.w.flip = false;
      const g = all(glide("x", GX - 60, 330, 2.6), glide("w", GX + 60, 330, 2.6));
      await wt(0.7);
      await all(g, walkTo(L, GS.map((q) => [(q[0] + GX) / 2, q[1] - 330]), 210));
      await both(fade, 0, 0.4);
      end();
      await goMap("wyt6_5", 2500 / 64 - 0.5, 2980 / 64 - 0.8, "up");
      for (let i = 0; i < 80 && world.mapName !== "wyt6_5"; i++) await sleep(50);
      begin();
      camSet(2500, 2760);
      SC.wc = { x: { x: 2415, y: 2700, a: 1, lamp: 1 }, w: { x: 2585, y: 2700, a: 1, lamp: 1 } };
      cineOn(true);
      await wt(0.6);
      await all(glide("x", 2415, 2080, 4), glide("w", 2585, 2080, 4), cam(2500, 2480, 1, 3.4), wt(2.7).then(() => both(fade, 0, 1.2)));
      await cam(world.player.x, world.player.y, 1, 1);
    } catch (e) {
      console.warn("R1806 拦路", e);
    } finally {
      if (SC.on || CAM.on) end();
      world.locked = false;
      BUSY = false;
    }
  }
  const PS = [[2500, 1090], [2404, 1112], [2596, 1112], [2312, 1098], [2688, 1098]], WX = [2300, 880], WW = [2700, 880], stand = (a) => ({ x: { x: WX[0], y: WX[1], a }, w: { x: WW[0], y: WW[1], a, flip: true } });
  let CRY = 0;
  async function court() {
    const F = FS();
    begin();
    const L = gather(), Y = "殷无赦";
    try {
      preload(ART);
      const LAST = [[Y, "既不肯跪，便把命留下，替朕添几个新臣！", "a25"], ["叶孤星", "来吧！", "a26"]];
      if (F.wcSeen) {
        await fadeOut(200);
        put(L, PS);
        await preload(["a", "chen", "lian"]);
        SC.chen = { t0: -9 };
        SC.chains = 1;
        SC.wc = stand(1);
        camSet(2500, 900, 0.92);
        await fadeIn(260);
        await talk(LAST);
        return;
      }
      const p = world.player;
      await preload(["a", "chen", "lian"]);
      SC.wc = { x: { x: 2415, y: p.y - 330, a: 0, lamp: 1 }, w: { x: 2585, y: p.y - 330, a: 0, lamp: 1 } };
      cineOn(true);
      SC.chen = { t0: SC.t + 0.2 };
      ramp((v) => {
        SC.chains = v;
      }, 0, 1, 2.4);
      both(fade, 1, 0.6);
      await wt(0.7);
      const g = all(glide("x", 2415, 905, 4.4), glide("w", 2585, 905, 4.4)), w1 = wt(0.9).then(() => walkTo(L, PS, 190));
      await cam(2500, 1180, 0.96, 4.2);
      await all(g, w1);
      await all(glide("x", ...WX, 1.5), glide("w", ...WW, 1.5));
      SC.wc.x.lamp = SC.wc.w.lamp = 0;
      SC.wc.w.flip = true;
      await talk([["晏迟", "卯时上朝——！", "a07"], ["星旋", "小子，龙椅上那位……我竟看不透他是什么底细，绝不是寻常鬼物，小心点。", "a08"]]);
      cineOn(true);
      snd("sfx_wind", 0.4);
      await cam(2500, 600, 1.1, 2);
      ramp((v) => {
        SC.glow = v;
      }, 0, 1, 0.8);
      await wt(0.8);
      ramp((v) => {
        SC.glow = v;
      }, 1, 0.3, 1.4);
      await talk([[Y, "见了朕，为何不跪？", "a09"]]);
      cineOn(true);
      await cam(2500, 880, 0.92, 1.3);
      await talk([
        ["叶孤星", "前朝已亡，我们是天剑宗弟子，并非你的臣属，不会下跪。", "a10"],
        [Y, "亡国？世人眼拙罢了。在这永夜殿里，朕的话，便是规矩。", "a11"],
        ["云霆", "什么狗屁规矩！靠锁魂困鬼撑起来的破殿，我今日偏要劈开它！", "a12"],
        [Y, "放肆。凭你手里那把剑，也敢指着朕？", "a13"],
        ["林雪", "帝君，您看不见吗？他们被锁了八百年，魂魄都在发抖。您留住的不是忠臣，是一殿受苦的冤魂。", "a14"],
        [Y, "生是朕的臣，死也是朕的鬼。朕一日未散，他们便一日不许离席。", "a15"],
        ["神乐", "满殿都是动弹不得的鬼魂，半点活气也没有。您坐在这里，当真觉得自己还是君王吗？", "a16"],
        [Y, "活人多变，人心易散。只有死物，才永远不会背叛朕。", "a17"],
        ["洛尘", "他们身上的锁链，都连在你身下的龙椅里。打倒你，锁链就断了。", "a18"],
        [Y, "眼力倒不错。可惜，看出来了，你们也动不了朕。", "a19"],
        ["叶孤星", "殷无赦，放了阶下这些亡魂，也放过你自己。你这一朝，该散了。", "a20"],
        [Y, "散？八百年了，你们还是头一批敢替朕做主的活人。", "a21"],
        ["云霆", "废话真多，下来过招！", "a22"]
      ]);
      voStop();
      cineOn(true);
      await cam(2500, 640, 1.06, 1.1);
      snd("sfx_ult", 0.6);
      snd("sfx_rock", 0.7);
      S.shake = 14;
      SC.r720 = { hex: SC.t, seal: null };
      ramp((v) => {
        SC.glow = v;
      }, 0.3, 1, 0.5);
      await all(glide("x", WX[0] - 26, WX[1] + 14, 0.7), glide("w", WW[0] + 26, WW[1] + 14, 0.7));
      await wt(1);
      await cam(2500, 860, 0.92, 1);
      await talk([["玄冥无常", "自寻死路。", "a23"], ["素魄无常", "哎呀，好久没见帝君亲自起身了，几位可别死太快呀。", "a24"], ...LAST]);
      F.wcSeen = 1;
      F._stageSeen = 1;
      F._bossMet = true;
    } finally {
      end();
      world.locked = true;
      CRY = performance.now();
    }
  }
  const here5 = () => typeof world !== "undefined" && world && world.mapName === "wyt6_5";
  say = /* @__PURE__ */ ((orig) => function(who, text) {
    if (who === "殷无赦" && text === "跪下。" && here5() && !OFF() && !SC.on && !battle && !(window.R720 && R720.STG.on)) return court().catch((e) => {
      console.warn("R1806 面圣", e);
    });
    return orig.apply(this, arguments);
  })(say);
  async function post() {
    const F = FS(), Y = "殷无赦";
    lock();
    try {
      S.scene = drawMap;
    } catch (e) {
    }
    await fadeOut(200);
    begin();
    const L = gather();
    put(L, PS);
    SC.chen = { t0: -9 };
    SC.chains = 1;
    SC.wc = stand(1);
    camSet(2500, 860, 0.92);
    try {
      await preload(["a", "chen", "lian"]);
      await fadeIn(800);
      await talk([[Y, "罢了，朕不想再打了。", "p01"]]);
      cineOn(true);
      await cam(2500, 1080, 0.9, 1.4);
      snd("sfx_sword_ring", 0.6);
      S.shake = 6;
      await ramp((v) => {
        SC.chains = v;
      }, 1, 0, 0.9);
      await wt(0.9);
      await talk([["林雪", "锁链明明已经断了，他们怎么还不起来？", "p02"], ["神乐", "跪了八百年，怕是还在等帝君一句话。", "p03"], ["叶孤星", "帝君，既然您已经放手了，请让他们走吧。", "p04"]]);
      cineOn(true);
      await cam(2500, 700, 1.02, 1.4);
      await wt(0.5);
      await talk([[Y, "……都起来吧。散朝。玄冥，素魄，替朕送众卿出宫。", "p05"]]);
      cineOn(true);
      await cam(2500, 1280, 0.88, 1.6);
      SC.chen.bow = SC.t;
      await wt(1.5);
      SC.chen.up = SC.t;
      await wt(1.5);
      await talk([["玄冥无常", "领旨。", "p06"]]);
      cineOn(true);
      SC.wc.x.lamp = SC.wc.w.lamp = 1;
      SC.wc.w.flip = false;
      await all(glide("x", 2210, 1090, 1.1), glide("w", 2790, 1090, 1.1));
      await all(glide("x", 2420, 1270, 1.2), glide("w", 2580, 1270, 1.2));
      SC.chen.go = SC.t + 0.4;
      snd("sfx_heal", 0.4);
      await all(glide("x", 2420, 2160, 5), glide("w", 2580, 2160, 5), cam(2500, 1840, 0.88, 4.6));
      await both(fade, 0, 0.8);
      await wt(1);
      SC.chen = null;
      await cam(2500, 860, 0.96, 1.8);
      SC.wc = stand(0);
      SC.wc.x.x += 40;
      SC.wc.w.x -= 40;
      SC.wc.x.y += 30;
      SC.wc.w.y += 30;
      await both(fade, 1, 0.8);
      await talk([["玄冥无常", "帝君，众卿已尽数送出。", "p07"], [Y, "好。八百年了，朕也该歇歇了。", "p08"]]);
      const dim = (a, b, d) => ramp((v) => {
        SC.wc.x.a = SC.wc.w.a = v;
      }, a, b, d);
      cineOn(true);
      await cam(2500, 640, 1.06, 1.2);
      SC.mote.push({ t0: SC.t, x: 2500, y: 660, k: 1, c: "#c9a0ff" });
      dim(1, 0.6, 2);
      await ramp((v) => {
        SC.emp = v;
      }, 1, 0.28, 1.8);
      await talk([["素魄无常", "帝君要歇了，咱们做属下的自然也得跟着告退。几位小友好本事，难得陪我们热闹这一回呀。", "p09"]]);
      cineOn(true);
      voStop();
      for (const [k, c] of [["x", "#8fb0ff"], ["w", "#fff2d0"]]) SC.mote.push({ t0: SC.t, x: SC.wc[k].x, y: SC.wc[k].y, k: 0.5, c });
      SC.mote.push({ t0: SC.t, x: 2500, y: 660, k: 1, c: "#c9a0ff" });
      snd("sfx_heal", 0.5);
      dim(0.6, 0, 1.6);
      await ramp((v) => {
        SC.emp = v;
      }, 0.28, 0, 1.6);
      await wt(1.8);
      await cam(2500, 900, 0.94, 1.4);
      await talk([["林雪", "总算……都送走了。", "p10"]]);
      cineOn(true);
      await cam(2500, 560, 1, 1.4);
      snd("sfx_beam", 0.55);
      SC.r720 = { seal: SC.t, hex: null };
      await wt(2.6);
      await cam(2500, 880, 0.94, 1.3);
      await talk([["叶孤星", "六层塔灯亮了……上面这道，是长青剑仙留下的剑意封印。", "p11"], ["洛尘", "这道封印，凭我们现在的修为，破不开。", "p12"], ["神乐", "这道剑意太浑厚了，硬闯肯定不行。", "p13"], ["林雪", "大家也都累了，先出去歇歇吧。", "p14"], ["云霆", "走吧。", null], ["叶孤星", "嗯，今日便到此为止。回去把修为提上去，再来闯七层。", "p16"], ["星旋", "行了小子，能在那位手底下撑到他自己收手，算你们长进了。长青那道封印急不得，回去好好练剑吧。", "p17"]]);
    } finally {
      F._postSeen = 1;
      end();
      world.locked = true;
    }
  }
  startBattle = /* @__PURE__ */ ((orig) => function(cfg) {
    const isY = !OFF() && here5() && window.R720 && cfg && (cfg.enemies || []).some((u) => u && u._mkP && /^yinwushe_f/.test(u._mkP[0] || ""));
    if (!isY) return orig.apply(this, arguments);
    const C = R720.CFG[6], p6 = C.post6;
    let pr;
    C.post6 = null;
    try {
      const A = window.R657;
      if (A && A.D && A.D.vo && A.D.vo.yws_cry && performance.now() - CRY < 2e4) {
        const h = A.D.vo.yws_cry;
        delete A.D.vo.yws_cry;
        setTimeout(() => {
          A.D.vo.yws_cry = h;
        }, 2600);
      }
    } catch (e) {
    }
    try {
      pr = orig.apply(this, arguments);
    } finally {
      C.post6 = p6;
    }
    return pr && pr.then ? pr.then(async (win) => {
      if (win === true && !FS()._postSeen) {
        try {
          await post();
        } catch (e) {
          console.warn("R1806 战后", e);
        }
      }
      return win;
    }) : pr;
  })(startBattle);
  setInterval(() => {
    try {
      if (OFF() || BUSY || SC.on || world.mapName !== "wyt6_4" || world.locked || battle || dialog || choice || sysPanel) return;
      const p = world.player, F = FS();
      if (!p || F.wcGateWon || F.floor6Clear) return;
      if (p.y < 800 && Math.abs(p.x - GX) < 620) gate();
    } catch (e) {
    }
  }, 200);
  goMap = /* @__PURE__ */ ((orig) => async function(name) {
    try {
      if (name === "wyt6_5" && world.mapName === "wyt6_4" && !OFF() && !BUSY && !FS().wcGateWon && !FS().floor6Clear) return gate();
    } catch (e) {
    }
    return orig.apply(this, arguments);
  })(goMap);
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    const r = orig.apply(this, arguments);
    try {
      if (!OFF() && (m === "wyt6_4" || m === "wyt6_3")) setTimeout(() => ART.forEach(img), 1500);
      if (m === "wyt6_5" && !OFF()) setTimeout(() => ["a", "chen", "lian", "p_x", "p_w"].forEach(img), 600);
    } catch (e) {
    }
    return r;
  })(tileSetMap);
  const F2 = (m) => /^wyt2_|^wyt_f2/.test(m || ""), oldXf = () => {
    try {
      const f = S.flags;
      if (!f || !f.tw_clear_2 || !window.R1020) return;
      const q = f.r1020 = f.r1020 || {}, o = R627.FS("f2x");
      if (q.xfSeen === 1) {
        delete f.r1806_xf2;
        return;
      }
      if (o.bossWon && !(q.lt > 0)) {
        o.bossWon = false;
        f.r1806_xf2 = 1;
      }
    } catch (e) {
      console.warn("R1806 旧档", e);
    }
  };
  tileSetMap = /* @__PURE__ */ ((orig) => function(m) {
    if (F2(m)) oldXf();
    return orig.apply(this, arguments);
  })(tileSetMap);
  setInterval(() => {
    try {
      const f = S.flags;
      if (!f || f.r1806_xf2 !== 1 || world.mapName !== "wyt2_5" || !S.started || S.scene !== drawMap || world.locked || battle || dialog || choice || sysPanel || S.fade > 0.05 || window.MAP_LOADING && MAP_LOADING() || window.LOADING_SHOWN && LOADING_SHOWN() > 0) return;
      f.r1806_xf2 = 2;
      (async () => {
        world.locked = true;
        world.path = null;
        world.walkTarget = null;
        if (world.player) world.player.moving = false;
        try {
          snd("sfx_wind", 0.6);
          await say("", "（城楼上的风雪，好像又起了。）");
        } finally {
          world.locked = false;
        }
      })();
    } catch (e) {
    }
  }, 250);
  window.R1806 = { OFF, oldXf, gate, court, post, gateFight, SK, SC, G, META, img, CL, playC, wcAI, mkWc, newS, settle, drawWc, preload, shout, W0, guardIn, guardOut, guards };
  try {
    const add = () => {
      const pan = document.getElementById("r640p");
      if (!pan || pan.querySelector("[data-r1806]")) return;
      const mk = (t, f) => {
        const b = document.createElement("button");
        b.textContent = t;
        b.setAttribute("data-r1806", "1");
        b.onclick = () => {
          pan.hidden = true;
          f();
        };
        pan.appendChild(b);
      }, P = (x, y) => [x / 64 - 0.5, y / 64 - 0.8];
      mk("塔六层·黑白无常拦路", async () => {
        const F = FS();
        for (const k of ["wcMet", "wcGateWon", "floor6Clear"]) delete F[k];
        await goMap("wyt6_4", ...P(2500, 1e3), "up");
      });
      mk("塔六层·面圣到打殷无赦", async () => {
        const F = FS();
        for (const k of ["wcSeen", "_stageSeen", "_postSeen", "_bossMet", "floor6Clear", "done_emperor", "bossWon"]) delete F[k];
        F.wcGateWon = true;
        await goMap("wyt6_5", ...P(2500, 1700), "up");
      });
      mk("塔六层·殷无赦五阶段护驾", async () => {
        const F = FS();
        for (const k of ["_postSeen", "floor6Clear", "done_emperor", "bossWon"]) delete F[k];
        Object.assign(F, { wcGateWon: true, wcSeen: 1, _stageSeen: 1, _bossMet: true });
        window.R1806.jump5 = 1;
        await goMap("wyt6_5", ...P(2500, 1440), "up");
      });
      mk("塔六层·战后送百官出宫", async () => {
        const F = FS(), k0 = {};
        for (const k of ["floor6Clear", "bossWon", "done_emperor"]) {
          k0[k] = F[k];
          delete F[k];
        }
        delete F._postSeen;
        await goMap("wyt6_5", ...P(2500, 1300), "up");
        await sleep(1500);
        await post();
        Object.assign(F, k0, { floor6Clear: true });
        world.locked = false;
      });
      mk(OFF() ? "黑白无常：开" : "黑白无常：关（回旧版）", () => {
        localStorage.setItem("gx_r1806_off", OFF() ? "0" : "1");
        toast("换好了，重进第六层生效", 2e3);
      });
    };
    const mo = new MutationObserver(add);
    mo.observe(document.documentElement, { childList: true, subtree: true });
    add();
    setTimeout(() => mo.disconnect(), 6e4);
  } catch (e) {
  }
})();
