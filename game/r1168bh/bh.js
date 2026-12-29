(function() {
  "use strict";
  const T = window.TOWER, H = window.R370_H, AI = window.R370_AI, M = window.BHM;
  if (!T || !H || !AI || !M || window.R1174 || typeof drawUnit !== "function" || typeof createImageBitmap !== "function" || new URLSearchParams(location.search).has("oldhu")) return;
  const DIR = "r1168bh/", V = M.v || "?v=1", nowS = () => performance.now() / 1e3, MEM = window.R846Memory || {};
  const C = {
    P2: 0.82,
    P3: 0.64,
    ATK1: 0.65,
    ATK2: 0.95,
    ATK3: 0.5,
    HPK: 0.65,
    SPD1: 22,
    SPD2: 26,
    SPD3: 28,
    RATE: 1.5,
    K2: M.k2 || 0.4,
    K3: 0.38,
    POS: [276, 642],
    POS3: [530, 606],
    SALVO: 0.2,
    GUARD: 0.54,
    ALLK: 0.72,
    CAV: 1.6,
    KEEP: 3,
    LAST: 0.05,
    WZ: { 2: [0.5, 1.4], 3: [0.95, 1.65] },
    COLD: 8,
    LOW: 0.36,
    STOP: 0.065,
    AGAIN: 8,
    HP: 0.068
  };
  const TM = M.tm || { 2: { slam: { go: 0.18, hit: 0.7, end: 1, fps: 22, r: 300 }, combo: { a: 0.3, b: 0.72, fps: 20, r: 276 }, howl: { fps: 16, at: 0.3 } }, 3: { slam: { go: 0.18, hit: 0.64, end: 1, fps: 22, r: 372 }, combo: { a: 0.28, b: 0.62, fps: 20, r: 372 }, howl: { fps: 16, at: 0.3 } } };
  const isXF = (u) => !!(u && u._tw && u._tw.n === 2 && u._tw.id === "tw_baihu");
  const heroes = (b) => H.heroes(b), pick = (b) => {
    const L = heroes(b);
    return L[Math.floor(Math.random() * L.length)];
  };
  const c01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const BIN = {}, LIVE = /* @__PURE__ */ new Map(), CAP = (MEM.mobile ? 100 : 170) * 1048576;
  let LB = 0;
  function want(r) {
    const R = BIN[r] || (BIN[r] = {});
    if (!R.p) R.p = fetch(DIR + r + ".bin" + V).then((q) => q.ok ? q.arrayBuffer() : Promise.reject(q.status)).then((b) => {
      R.b = b;
    }).catch((e) => {
      R.p = null;
      console.warn("R1174", r, e);
    });
    return R.p;
  }
  function trim() {
    if (LB <= CAP) return;
    const t = nowS();
    for (const [k, v] of LIVE) {
      if (LB <= CAP) break;
      if (!v.im || t - v.t < 0.3) continue;
      LB -= v.size;
      v.im.close();
      LIVE.delete(k);
    }
  }
  function bmp(r, i) {
    const key = r + i, t = nowS();
    let v = LIVE.get(key);
    if (v) {
      v.t = t;
      LIVE.delete(key);
      LIVE.set(key, v);
      return v.im;
    }
    const R = BIN[r];
    if (!R || !R.b) {
      want(r);
      return null;
    }
    const q = M.T[r][i];
    if (!q) return null;
    v = { im: null, size: 0, t };
    LIVE.set(key, v);
    createImageBitmap(new Blob([new Uint8Array(R.b, q[0], q[1])], { type: "image/webp" })).then((b) => {
      if (LIVE.get(key) !== v) return b.close();
      v.im = b;
      v.size = b.width * b.height * 4;
      LB += v.size;
      trim();
    }).catch(() => LIVE.delete(key));
    return null;
  }
  const has = (s, i) => !!(M.T[s.r][s.at + i] === 0 || bmp(s.r, s.at + i));
  function cue(s, i, n = 7) {
    for (let j = 0; j <= n; j++) {
      const k = i + j;
      if (k < s.n) bmp(s.r, s.at + k);
      else if (s.loop) bmp(s.r, s.at + k % s.n);
    }
  }
  let EM = 0;
  const em = (v, f) => {
    const o = EM;
    EM = v;
    try {
      return f();
    } finally {
      EM = o;
    }
  };
  function cell(s, i, k) {
    const q = M.T[s.r][s.at + i];
    if (q === 0) return true;
    const b = q && bmp(s.r, s.at + i);
    if (!b) return false;
    ctx.drawImage(b, q[2] * k, q[3] * k, q[4] * k, q[5] * k);
    if (EM > 0.02 && window.GUANG) {
      const G = GUANG.of(ctx);
      if (G) {
        G.save();
        for (let v = EM * ctx.globalAlpha; v > 0.02; v -= 1) {
          G.globalAlpha = Math.min(1, v);
          G.drawImage(b, q[2] * k, q[3] * k, q[4] * k, q[5] * k);
        }
        G.restore();
      }
    }
    return true;
  }
  let LA = null, LZ = null;
  function lit(b) {
    if (!b || !window.GUANG || LA && LA.b === b) return;
    LA = addFx({ life: 1e9, layer: 0, draw(f) {
      if (battle !== b) {
        f.life = 0;
        LA = null;
        return;
      }
      GUANG.begin(ctx);
      const i = LZ ? FX.indexOf(LZ) : -1;
      if (i >= 0 && i < FX.length - 1) {
        FX.splice(i, 1);
        FX.push(LZ);
      }
    } });
    LA.b = b;
    {
      const i = FX.indexOf(LA);
      if (i > 0) {
        FX.splice(i, 1);
        FX.unshift(LA);
      }
    }
    LZ = addFx({ life: 1e9, layer: 1, draw(f) {
      if (battle !== b) {
        f.life = 0;
        LZ = null;
        return;
      }
      GUANG.end(ctx, { k: window.BH_LK == null ? 1.3 : BH_LK, keep: window.BH_KP == null ? 0.85 : BH_KP });
    } });
  }
  const IM = {}, img = (f) => {
    let im = IM[f];
    if (!im) {
      im = IM[f] = new Image();
      im.decoding = "async";
      im.src = DIR + f + V;
      try {
        if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im);
      } catch (e) {
      }
    }
    return im;
  }, ok = (im) => !!(im && im.complete && im.naturalWidth);
  const HAS3 = !!M.body[3], REELS = M.reels || { 2: ["b2", "au", "fx"], 3: ["b3", "au", "f3", "qi", "go"].concat(M.T.f5 ? ["f5"] : [], M.T.f6 ? ["f6"] : []) };
  if (M.T.cl) REELS[2] = REELS[2].concat("cl");
  if (M.T.f6) REELS[2] = REELS[2].concat("f6");
  if (M.T.wz) for (const f of [2, 3]) REELS[f] = REELS[f].concat("wz");
  const load = (form) => {
    for (const r of REELS[form]) want(r);
    if (form === 3) {
      for (const f of ["field.webp", "tower.webp"]) img(f);
    }
  };
  async function ready(form, ms, ...clips) {
    load(form);
    const t = Date.now(), S0 = clips.map((c) => M.body[form][c]).filter(Boolean);
    while (Date.now() - t < ms) {
      if (REELS[form].every((r) => BIN[r] && BIN[r].b)) {
        for (const s of S0) cue(s, 0, 5);
        if (S0.every((s) => has(s, 0) && has(s, 1)) && (form < 3 || ok(img("field.webp")))) return;
      }
      await sleep(50);
    }
  }
  function drop() {
    for (const [, v] of LIVE) if (v.im) v.im.close();
    LIVE.clear();
    LB = 0;
    for (const r in BIN) delete BIN[r];
    for (const f in IM) {
      try {
        MEM.drop ? MEM.drop(IM[f]) : IM[f].src = "";
      } catch (e) {
      }
      delete IM[f];
    }
    try {
      delete IMG.bh_wall;
    } catch (e) {
    }
  }
  if (MEM.onBattleEnd) MEM.onBattleEnd(drop);
  const mute = () => {
    try {
      return typeof AUD !== "undefined" && (AUD.muted || !AUD.mode);
    } catch (e) {
      return false;
    }
  };
  const VO = { order: [2.1, 1, 0.3], hold: [4.9, 1, 0.4], turn: [4, 1, 0.42], cry: [2.9, 1, 0.16], duanji: [2, 1, 0.5, 0.26], charge_huxiao: [1.6, 1, 0.5, 0.22], charge_baihushi: [2.55, 1], huxiao: [3, 1, 0.22], puji: [1.3, 0], baihushi: [3.8, 0] };
  const LOUD = /* @__PURE__ */ new Set();
  let vA = null, talkEnd = 0, lowK = 0.5;
  const talking = () => !!(vA && !vA.paused && !vA.ended && nowS() < talkEnd);
  const raw = (src, vol = 0.9, ms = 0, off = 0) => {
    const go = () => {
      if (mute()) return;
      try {
        const a = new Audio(src);
        a.volume = Math.min(1, vol) * (talking() ? lowK : 1);
        if (off) a.currentTime = off;
        LOUD.add(a);
        a.onended = () => LOUD.delete(a);
        a.play().catch(() => LOUD.delete(a));
      } catch (e) {
      }
    };
    if (ms > 0) setTimeout(go, ms);
    else go();
  };
  const SG = { until: 0, base: 0 };
  function hushFx(d, k = 0.45) {
    try {
      const g = AUD.sfxGain && AUD.sfxGain.gain;
      if (!g) return;
      const t = AC.currentTime;
      if (t >= SG.until || !SG.base) SG.base = g.value;
      const v = SG.base;
      SG.until = Math.max(SG.until, t + d + 0.4);
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(v * k, t + 0.06);
      g.setValueAtTime(v * k, t + d);
      g.linearRampToValueAtTime(v, t + d + 0.3);
    } catch (e) {
    }
  }
  function talk(k) {
    const q = VO[k];
    if (!q || mute()) return 0;
    if (!q[1] && talking()) return 0;
    try {
      if (localStorage.getItem("r227_vo_off") === "1") return 0;
    } catch (e) {
    }
    try {
      if (vA) vA.pause();
    } catch (e) {
    }
    try {
      const a = vA = new Audio(DIR + "vo/" + k + ".mp3" + V);
      a.volume = 1;
      talkEnd = q[1] ? nowS() + q[0] : 0;
      const dp = (q[3] && battle && (battle.enemies || []).some((u) => u._bh && u._bh.form === 3) ? q[3] : q[2]) || 0.5;
      lowK = dp;
      if (q[1]) {
        for (const z of LOUD) if (!z.ended && !z.paused) z.volume *= Math.min(0.4, dp);
        hushFx(q[0], Math.min(0.45, dp));
      }
      DK.talk = 0;
      duck(q[0], q[1] ? -0.3 : -0.55);
      a.play().catch(() => {
      });
    } catch (e) {
    }
    return q[0];
  }
  const snd = (k, vol = 0.9, ms = 0, off = 0) => raw(DIR + "snd/" + k + ".mp3" + V, vol, ms, off);
  const KEY = "yw_tw_bh_new";
  if (typeof VSPRITE_ADD === "function") {
    VSPRITE_ADD(KEY, "../r1168bh/dot", { idleEnd: 0, impact: 1, n: 1, cols: 1, fw: 1500, fh: 1100, footX: 750, footY: 1040, fps: 8 }, 1100 * C.K2, false, false);
    (window.VS_SCALE = window.VS_SCALE || {})[KEY] = 1;
  }
  {
    let v = null, pic = null;
    try {
      Object.defineProperty(IMG, KEY, { configurable: true, enumerable: true, set(x) {
        v = x;
      }, get() {
        if (pic && pic.complete && pic.naturalWidth) return pic;
        if (!pic) {
          pic = new Image();
          pic.src = DIR + "pic.webp" + V;
        }
        return void 0;
      } });
    } catch (e) {
    }
  }
  const base = (u) => u._break > 0 ? "tired" : u._charge ? "charge" : "idle", LOOPS = { idle: 1, charge: 1, tired: 1 };
  function play(u, clip, o) {
    const B = u._bh;
    if (!B || !M.body[B.form][clip]) return;
    B.clip = clip;
    B.t0 = nowS();
    B.fps = o && o.fps || (o && o.sp ? M.body[B.form][clip].fps * o.sp : 0);
    B.hold = !!(o && o.hold);
    B.tl = o && o.tl || null;
    cue(M.body[B.form][clip], 0, 9);
  }
  const SKIP = { 2: { transform: { 19: [18, 20] }, howl: { 1: [0, 2], 3: [2, 4], 5: [4, 6], 13: [12, 14], 15: [14, 16], 17: [16, 18] }, slam: { 1: 2, 5: 4, 9: 10, 11: 10, 15: 16, 19: [18, 20] }, combo: { 5: 6, 9: 10, 11: 12, 15: 14, 17: [16, 18] } }, 3: { sweep: { 9: 8, 11: 10, 13: 12, 15: 14, 17: 16, 19: 20, 25: 26, 29: 30 }, leap: { 1: [0, 2], 3: 2, 5: 4, 7: 6, 9: 8, 11: 10, 13: 14, 19: [18, 20] }, howl: { 1: [0, 2], 5: 4, 7: 8, 13: [12, 14], 17: 18, 19: [18, 20] }, fall: { 9: 10, 11: 12, 13: 14 } } };
  const CALM = { 2: { idle: { q: [12, 13, 14, 15, 16, 17, 18, 17, 16, 15, 14, 13], s: 2.1 }, charge: { in: [0, 3, 4, 5, 6, 7], q: [8, 8, 7, 6, 6, 7], s: 1.9 }, tired: { s: 1.8, g: 0.4 } }, 3: { idle: { s: 1.9 }, charge: { s: 1.5 }, tired: { s: 1.5, g: 0.4 } } };
  function calm(form, clip) {
    const K = CALM[form] && CALM[form][clip], S2 = M.body[form][clip], hd = M.hd && M.hd[form];
    if (!K || !S2 || !hd) return null;
    if (K.f) return K;
    const q = K.q || Array.from({ length: S2.n }, (_, i) => i), n = q.length, P = q.map((i) => hd[S2.at + i]);
    if (P.some((h) => !h || !(h[1] < -40))) {
      CALM[form][clip] = null;
      return null;
    }
    const fit = (c) => {
      const o = [P.reduce((s, h) => s + h[c], 0) / n];
      for (const m of [1, 2]) for (const f of [Math.cos, Math.sin]) o.push(P.reduce((s, h, j) => s + h[c] * f(2 * Math.PI * m * (j + 0.5) / n), 0) * 2 / n);
      return (p) => {
        const a = 2 * Math.PI * p;
        return o[0] + o[1] * Math.cos(a) + o[2] * Math.sin(a) + o[3] * Math.cos(2 * a) + o[4] * Math.sin(2 * a);
      };
    };
    K.q = q;
    K.P = P;
    K.x = fit(0);
    K.y = fit(1);
    K.f = 1;
    return K;
  }
  const eyeAt = (form, i) => {
    const h = M.hd && M.hd[form] && M.hd[form][i];
    if (!h) return null;
    const a = h[2] * Math.PI / 180, c = Math.cos(a) * h[3], s = Math.sin(a) * h[3];
    return [h[0] - 2 * c - 98 * s, h[1] - 2 * s + 98 * c];
  };
  function cur(u) {
    const B = u._bh, F = M.body[B.form], w = base(u);
    B.ln = null;
    B.rt = 0;
    if (LOOPS[B.clip] && B.clip !== w) {
      B.clip = w;
      B.t0 = nowS();
      B.fps = 0;
    }
    if (u.hurt > 0.6 && LOOPS[B.clip] && F.hit && nowS() - (B.hit0 || 0) > 0.6) {
      B.hit0 = nowS();
      B.clip = "hit";
      B.t0 = nowS();
      B.fps = 0;
    }
    let s = F[B.clip] || F.idle, i = Math.floor((nowS() - B.t0) * (B.fps || s.fps));
    if (LOOPS[B.clip] || B.clip === "hit") B.tl = null;
    if (B.tl) {
      const L = B.tl, t = nowS() - B.t0, n = L.length;
      if (t >= L[n - 1][0]) {
        B.tl = null;
        i = s.n;
      } else {
        let j = 0;
        while (j < n - 2 && t >= L[j + 1][0]) j++;
        const a = L[j], b = L[j + 1];
        const q = a[1] + (b[1] - a[1]) * c01((t - a[0]) / (b[0] - a[0])) + 1e-3;
        i = Math.min(s.n - 1, Math.floor(q));
        B.fr = q - Math.floor(q);
      }
    } else B.fr = (nowS() - B.t0) * (B.fps || s.fps) % 1;
    if (i >= s.n) {
      if (s.loop) i %= s.n;
      else if (B.hold) i = s.n - 1;
      else {
        B.clip = w;
        B.t0 = nowS();
        B.fps = 0;
        s = F[w] || F.idle;
        i = 0;
      }
    }
    if (LOOPS[B.clip]) {
      const K2 = calm(B.form, B.clip);
      if (K2) {
        let t = nowS() - B.t0;
        if (K2.in && t < 0.5) i = K2.in[Math.floor(t / 0.5 * K2.in.length)];
        else {
          if (K2.in) t -= 0.5;
          const p = t / K2.s % 1, j = Math.min(K2.q.length - 1, Math.floor(p * K2.q.length)), h = K2.P[j], g = Math.min(1, t / 0.35) * (K2.g || 1);
          i = K2.q[j];
          for (let z = 1; z < 4; z++) bmp(s.r, s.at + K2.q[(j + z) % K2.q.length]);
          B.ln = [(K2.x(p) - h[0]) * g / h[1], 1 + (K2.y(p) / h[1] - 1) * g];
        }
      }
    }
    const K = SKIP[B.form] && SKIP[B.form][B.clip];
    if (K && K[i] != null) {
      const q = K[i];
      if (q.length) {
        const p = c01(B.fr), A = eyeAt(B.form, s.at + q[0]), Z = eyeAt(B.form, s.at + q[1]), h = p < 0.5 ? A : Z;
        bmp(s.r, s.at + q[1]);
        i = q[p < 0.5 ? 0 : 1];
        if (A && Z) {
          const f = (v) => Math.atan2(v[1], v[0] + 560), a = f(A), z = f(Z);
          B.rt = Math.max(-0.038, Math.min(0.038, a + (z - a) * p - f(h)));
        }
      } else i = q;
    }
    return [s, Math.max(0, i)];
  }
  function arc(u, id, k) {
    const B = u._bh, A = M.body[3] && M.body[3][id];
    if (!A || B.form !== 3 || B.clip !== "sweep" || q0 == null) return;
    const i = Math.min(A.n - 1, q0 >> 1);
    cue(A, i, 3);
    cell(A, i, k);
  }
  let q0 = null;
  function body(u, k) {
    const B = u._bh, q = cur(u);
    q0 = B.clip === "sweep" ? q[1] : null;
    arc(u, "arc_back", k);
    const ln = B.ln || B.rt;
    if (ln) {
      ctx.save();
      if (B.ln) ctx.transform(1, 0, ln[0], ln[1], 0, 0);
      else {
        ctx.translate(-560 * k, 0);
        ctx.rotate(B.rt);
        ctx.translate(560 * k, 0);
      }
    }
    if (!B.ln) cue(q[0], q[1]);
    let i = q[1];
    while (i > 0 && i > q[1] - 4 && !has(q[0], i)) i--;
    if (cell(q[0], i, k)) B.last = [q[0], i];
    else if (B.last) cell(B.last[0], B.last[1], k);
    if (M.glow && B.last && M.glow[B.form]) shine(u, B.last, k);
    if (B.last && M.wz) try {
      brow(u, B.last, k);
    } catch (e) {
    }
    if (ln) ctx.restore();
    arc(u, "arc_front", k);
  }
  function flare(e, d = 0) {
    if (e && e._bh) e._bh.wb = nowS() + d;
  }
  function brow(u, L, k) {
    const B = u._bh, Z = M.wz, H0 = M.hd && M.hd[B.form], h = H0 && H0[L[0].at + L[1]];
    if (!h) return;
    const t = nowS(), [a0, z0] = C.WZ[B.form], hot = !!u._charge || B.clip === "howl", want2 = u._break > 0 ? 0.12 : hot ? 1 : a0;
    B.wa = B.wa == null ? want2 : B.wa + (want2 - B.wa) * 0.1;
    B.we = (B.we || 0) + ((B.clip === "howl" ? 1 : 0) - (B.we || 0)) * 0.14;
    const std = (q) => {
      const c = Math.cos(q[2] * Math.PI / 180) * q[3], s = Math.sin(q[2] * Math.PI / 180) * q[3];
      return [q[0], q[1], c, s, -s, c];
    }, bent = h.length > 6, W2 = bent ? h.slice(10, 16) : std(h), vw = bent ? h[16] : h[4] == null ? 1 : h[4];
    const lay = (s, i2, a, z2, m, add, side) => {
      if (a <= 0.03 || i2 < 0 || i2 >= s.n) return;
      cue(s, i2, 5);
      let j = i2;
      while (j > 0 && j > i2 - 4 && !has(s, j)) j--;
      ctx.save();
      if (add) ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha *= Math.min(1, a);
      ctx.transform(m[2], m[3], m[4], m[5], m[0] * k, m[1] * k);
      if (side) {
        ctx.beginPath();
        ctx.rect(side < 0 ? -900 * k : 48 * k, -900 * k, side < 0 ? 948 * k : 900 * k, 1800 * k);
        ctx.clip();
      }
      ctx.translate(Z.c[0] * k, Z.c[1] * k);
      ctx.scale(z2, z2);
      ctx.translate(-Z.c[0] * k, -Z.c[1] * k);
      em(add ? 0 : 1.7, () => cell(s, j, k));
      ctx.restore();
    };
    if (B.we > 0.03) {
      const j = Math.floor(t * Z.eye.fps) % Z.eye.n;
      if (bent) {
        lay(Z.eye, j, B.we * h[4], 1, std(h), 0, -1);
        lay(Z.eye, j, B.we * h[9], 1, std(h.slice(5, 9)), 0, 1);
      } else lay(Z.eye, j, B.we, 1, W2);
    }
    const i = Math.floor(t * Z.loop.fps) % Z.loop.n, z = z0 * (1 + 0.12 * Math.max(0, B.wa - a0));
    lay(Z.loop, i, B.wa * vw, z, W2);
    lay(Z.loop, i, B.wa * vw * 0.55, z, W2, 1);
    if (B.wb != null) {
      const j = Math.floor((t - B.wb) * Z.burst.fps);
      if (j >= Z.burst.n) B.wb = null;
      else lay(Z.burst, j, vw, z0 * 0.95, W2);
    }
  }
  function shine(u, L, k) {
    const B = u._bh, g = { r: M.glow[B.form], at: L[0].at, n: L[0].n, loop: L[0].loop }, t = nowS();
    cue(g, L[1], 4);
    const p = u._break > 0 ? 0.12 : u._charge ? 0.8 + 0.2 * Math.sin(t * 9) : (B.form === 3 ? 0.62 : 0.5) + 0.22 * Math.sin(t * 2.6);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= p;
    em(0.9, () => cell(g, L[1], k));
    ctx.restore();
  }
  window.R377_BODY = /* @__PURE__ */ ((o) => function(u) {
    if (!u || !u._bh) return o ? o.apply(this, arguments) : false;
    ctx.save();
    ctx.scale(-1, 1);
    if (u._bh.dn) ctx.translate(0, sunk(u._bh));
    if (u._bh.sq) {
      const p = (nowS() - u._bh.sq) / 0.22;
      if (p < 1) ctx.scale(1 + 0.1 * (1 - p), 1 - 0.13 * (1 - p));
      else u._bh.sq = 0;
    }
    try {
      body(u, u._bh.k);
    } finally {
      ctx.restore();
    }
    return true;
  })(window.R377_BODY);
  function aura(id, u, a, back) {
    const L = M.au[id];
    if (!L || a <= 0.01) return;
    const B = u._bh, i = Math.floor(nowS() * 24) % L.n;
    cue(L, i, 4);
    let dx = 0, dy = 0;
    if (back && B.last) {
      const o = M.off[B.form][B.last[0].at + B.last[1]] || [0, 0, 1], p = B.of || (B.of = [o[0], o[1], o[2]]), k = Math.min(1, (nowS() - (B.oft || 0)) * 14);
      p[0] += (o[0] - p[0]) * k;
      p[1] += (o[1] - p[1]) * k;
      p[2] += (o[2] - p[2]) * k;
      B.oft = nowS();
      dx = p[0];
      dy = p[1];
      a *= p[2];
    }
    ctx.save();
    ctx.translate(u.x + (u.ox || 0) + dx * B.k, u.y + (u.oy || 0) + dy * B.k);
    ctx.globalAlpha *= a;
    let j = i;
    while (j > 0 && j > i - 5 && !has(L, j)) j--;
    em(0.4, () => cell(L, j, B.k));
    ctx.restore();
  }
  const BASE_DRAW = drawUnit;
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    if (ST && u && ST.b === battle) try {
      pass(u.y);
    } catch (e) {
    }
    if (u && u._hw) {
      if (ST && ST.b === battle) bars(u, u.y + 30);
      return;
    }
    if (DM && u && isXF(u) && !u._bh) dimming();
    if (u && isXF(u) && !u._bh && u.alive && u.side === "enemy") {
      const k = u._break, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0);
      u._break = u._snap ? 1 : 0;
      ctx.save();
      if (u._snap) {
        ctx.beginPath();
        ctx.rect(-600, -600, W + 1200, 1920);
        ctx.rect(x + 82, y - 262, 42, 38);
        ctx.rect(x + 106, y - 224, 18, 15);
        ctx.clip("evenodd");
      }
      try {
        return o.apply(this, arguments);
      } finally {
        ctx.restore();
        u._break = k;
      }
    }
    if (!u || !u._bh || u.side !== "enemy" || typeof battle === "undefined" || !battle) return o.apply(this, arguments);
    if (!u.alive) return fallen(u);
    const B = u._bh;
    dimming();
    if (B.zz) {
      const q = B.zz, p = c01((nowS() - q[2]) / q[3]);
      B.z = q[0] + (q[1] - q[0]) * p * p * (3 - 2 * p);
      if (p >= 1) B.zz = null;
    }
    B.k = (B.form === 3 ? C.K3 : C.K2) * (B.z || 1);
    const ramp = Math.min(1, (nowS() - B.born) / 0.9), lit2 = u._break > 0 ? 0.25 : u._charge ? 1 : 0.92;
    const r = o.apply(this, arguments);
    try {
      aura("wind", u, ramp * lit2 * (B.clip === "slam" ? 0.4 : 0.85));
    } catch (e) {
    }
    return r;
  })(drawUnit);
  let KN = null;
  function fallen(u) {
    const B = u._bh;
    if (B.form === 3 && M.fall3) return fallen3(u);
    if (!B.dead) {
      B.dead = nowS();
      const F = M.body[B.form];
      if (F.fall) {
        B.clip = "fall";
        B.fps = 0;
        snd("growl", 0.8);
      }
      KN = KN || Object.assign(new Image(), { src: "r415/baihu_f1_hi_break.webp" });
    }
    const t = nowS() - B.dead, s = M.body[B.form][B.clip] || M.body[B.form].idle, i = Math.min(s.n - 1, Math.floor(t * s.fps)), x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), g = Math.max(0, Math.min(1, (t - 1.5) / 1.1)), R = window.R415_META && R415_META.baihu_f1, m = R && R.break;
    cue(s, i);
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.4)";
    ctx.beginPath();
    ctx.ellipse(x, y, 250 - 160 * g, 26 - 12 * g, 0, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= 1 - g;
    if (cell(s, i, B.k)) B.last = [s, i];
    else if (B.last) cell(B.last[0], B.last[1], B.k);
    ctx.restore();
    if (g > 0 && m && ok(KN)) {
      const z = R.h * 0.8 / m.fh, f = m.map ? m.map[0] : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(-1, 1);
      ctx.globalAlpha *= g;
      ctx.drawImage(KN, f % m.cols * m.fw, Math.floor(f / m.cols) * m.fh, m.fw, m.fh, -m.footX * z, -m.footY * z, m.fw * z, m.fh * z);
      ctx.restore();
    }
  }
  const SK = { claw: ["sleet", "rend"], roar: ["roar", "wave"], bite: ["storm", "spirit"], morph: ["pyre", "unseal"], merge: ["howl_back", "howl_front"], sweep: ["sweep_back", "sweep_front"], cleave: ["cleave_back", "cleave_front"], horse: ["snowWake", "hoofSpray"], arrow: ["farVolley", "nearVolley"], fall: ["fall_back", "fall_front"], shock: ["shockSnow", "shockIce"], rise: ["rise"], riders: ["charge_back", "charge_front"] };
  function fxp(name, o = {}) {
    const fps = o.fps || 24;
    for (const id of SK[name]) {
      if (o.only && !o.only.includes(id)) continue;
      const L = M.fx[id];
      if (!L) continue;
      cue(L, 0, 6);
      let last = -1;
      addFx({ life: (L.n - (o.from || 0)) / fps + 0.02, layer: L.plane === "back" ? 0 : 1, draw(f) {
        let i = (o.from || 0) + Math.floor(f.t * fps);
        if (i < 0 || i >= L.n) return;
        if (o.mid && L.plane !== "back" && ST) {
          ST.mid = { L, i, dx: o.dx || 0, dy: o.dy || 0, y: o.mid, xf: o.xf, t: nowS() };
          cue(L, i, 6);
          return;
        }
        cue(L, i, 6);
        while (i > last && !has(L, i)) i--;
        if (i < 0) return;
        last = i;
        ctx.save();
        if (o.a != null) ctx.globalAlpha *= o.a;
        ctx.globalCompositeOperation = L.blend === "screen" ? "screen" : "source-over";
        if (o.xf) o.xf();
        ctx.translate(o.dx || 0, o.dy || 0);
        if (o.k) {
          ctx.translate(o.px, o.py);
          ctx.scale(o.k, o.k);
          ctx.translate(-o.px, -o.py);
        }
        if (o.flip) {
          ctx.translate(o.flip, 0);
          ctx.scale(-1, 1);
          ctx.translate(-o.flip, 0);
        }
        em(o.em != null ? o.em : name === "riders" ? 0.5 : 0.85, () => cell(L, i, 1));
        ctx.restore();
      } });
    }
  }
  const CLAWS = M.claws || [], claw = (P, flip) => {
    const c = CLAWS[(window.BH_CLAW || 0) % Math.max(1, CLAWS.length)];
    if (!c) return fxp("claw", { dx: P.x - 1020, dy: P.y - P.h * 0.5 - 445, flip: flip ? 1020 : 0 });
    SK.claw2 = c.l;
    fxp("claw2", { dx: P.x - 985, dy: P.y - 596, flip: flip ? 985 : 0 });
  }, clawLead = () => {
    const c = CLAWS[(window.BH_CLAW || 0) % Math.max(1, CLAWS.length)];
    return c ? c.hit : 0.33;
  };
  function hurt(e, P, mult, crit = 0.08) {
    if (!P || !P.alive) return 0;
    const held = !!(e._charge && P.buffs && P.buffs.def), s0 = S.shake || 0, r = dmgCalc(e, P, mult, crit), d = Math.round(r.d * H.guard(P));
    if (held && P.alive) P.buffs.def = 1;
    applyDamage(P, d, r.crit);
    S.flash = 0;
    S.shake = s0;
    return d;
  }
  const still = (f) => {
    const z = window.__R83ZOOM && window.__R83ZOOM();
    ctx.save();
    if (z) {
      ctx.translate(z.px, z.py);
      ctx.scale(1 / z.s, 1 / z.s);
      ctx.translate(-z.px, -z.py);
      if (z.dx || z.dy) ctx.translate(-(z.dx || 0), -(z.dy || 0));
    }
    try {
      f();
    } finally {
      ctx.restore();
    }
  };
  let LB0 = null;
  const f3 = () => {
    const e = battle && battle.enemies.find((u) => u._bh);
    return !!(e && e._bh.form === 3);
  };
  const label = (t, c = "#e8f4ff", s = 66) => {
    if (!t) return;
    if (LB0) LB0.life = 0;
    const X = f3() ? 925 : 840, Y = f3() ? 200 : 204;
    if (f3()) s = Math.min(78, Math.round(s * 0.86));
    const me = LB0 = addFx({ life: 1.3, layer: 2, draw(f) {
      if (LB0 !== me) return;
      const k = f.t / 1.3, q = k < 0.1 ? 1.7 - 7 * k : 1, z = X > 900 && window.__R83ZOOM && window.__R83ZOOM(), sh = !z ? 0 : /攒射|齐发/.test(t) ? 130 * c01((z.s - 1.02) / 0.13) : 105 * c01((z.s - 1.06) / 0.18);
      still(() => {
        ctx.globalAlpha *= k > 0.72 ? c01((1 - k) / 0.28) : 1;
        ctx.translate(X + sh, Y - (X > 900 ? 6 : 26) * k);
        ctx.scale(q, q);
        ctx.font = `900 ${s}px ${BRUSH}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        textOutline(t, 0, 0, c, "#0a1a38", 8);
      });
    } });
  };
  const clock = (q) => {
    const t0 = performance.now();
    return (s) => sleep(Math.max(0, s * 1e3 / q - (performance.now() - t0)));
  };
  const shake = (n) => {
    S.shake = Math.max(S.shake || 0, Math.min(9, n));
  };
  const DK = { until: 0, base: 0, talk: 0 };
  function duck(d = 0.7, k = 0.4) {
    try {
      if (k >= 0 && AC.currentTime < DK.talk) return;
    } catch (e) {
    }
    const word = k < 0;
    k = word ? -k : 0.45 + k * 0.5;
    try {
      if (mute() || !AUD.musicGain) return;
      const g = AUD.musicGain.gain, t = AC.currentTime;
      if (t >= DK.until || !DK.base) DK.base = g.value;
      const v = DK.base;
      DK.until = Math.max(DK.until, t + d + 0.6);
      if (word) DK.talk = t + d;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(v * k, t + 0.05);
      g.setValueAtTime(v * k, t + d);
      g.linearRampToValueAtTime(v, t + d + 0.5);
    } catch (e) {
    }
  }
  const big = (n, v = 1) => {
    try {
      playSnd(n, v);
    } catch (e) {
    }
  }, ice = (v = 1) => big("sfx_ice", v), boom = (v = 1) => {
    snd("crash", v);
    big("sfx_boom", v);
  };
  const grow = (e, z, ms = 240) => {
    const B = e._bh;
    if (B) B.zz = [B.z || 1, z, nowS(), Math.max(0.01, ms / 1e3)];
  }, press = (e) => {
    if (e._bh) {
      e._bh.sq = nowS();
      e._bh.dn = null;
    }
  }, sink = (e, L, k = 1) => {
    if (e._bh) e._bh.dn = { t: nowS(), L, k };
  }, sunk = (B) => {
    const D = B.dn;
    if (!D) return 0;
    const t = nowS() - D.t, L = D.L, n = L.length;
    if (t >= L[n - 1][0]) {
      B.dn = null;
      return L[n - 1][1] * D.k;
    }
    let j = 0;
    while (j < n - 2 && t >= L[j + 1][0]) j++;
    return (L[j][1] + (L[j + 1][1] - L[j][1]) * c01((t - L[j][0]) / (L[j + 1][0] - L[j][0]))) * D.k;
  };
  const knock = (P, d = 34) => {
    if (!P || !P.alive || P._kn) return;
    P._kn = 1;
    const x0 = P.ox || 0;
    (async () => {
      try {
        await tween(60, (t) => {
          P.ox = x0 + d * t;
        });
        await tween(280, (t) => {
          P.ox = x0 + d * (1 - t) * (1 - t);
        });
      } finally {
        P.ox = x0;
        P._kn = 0;
      }
    })();
  };
  const stop = async (ms) => {
    try {
      await hitStop(ms);
    } catch (e) {
      await sleep(ms);
    }
  };
  const prep = (id, a, z) => {
    const L = M.fx[id];
    if (L) for (let i = a; i <= Math.min(z, L.n - 1); i++) bmp(L.r, L.at + i);
  };
  let HALO = null, HAZE = null;
  const halo = (L, i) => {
    const q = M.T[L.r][L.at + i], b = q && bmp(L.r, L.at + i);
    if (!b) return null;
    if (!HALO) {
      HALO = document.createElement("canvas");
      HALO.width = HALO.height = 96;
      HAZE = document.createElement("canvas");
      HAZE.width = HAZE.height = 24;
    }
    const g = HALO.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.globalCompositeOperation = "copy";
    g.drawImage(b, 18, 18, 60, 60);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = "#5f9dff";
    g.fillRect(0, 0, 96, 96);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(b, 18, 18, 60, 60);
    const z = HAZE.getContext("2d");
    z.imageSmoothingQuality = "high";
    z.globalCompositeOperation = "copy";
    z.drawImage(HALO, 0, 0, 24, 24);
    return [q[2] - q[4] * 0.3, q[3] - q[5] * 0.3, q[4] * 1.6, q[5] * 1.6];
  };
  function glow(L, i, x, y, k, o, al) {
    const ax = o.ax || 0, ay = o.ay || 0, h0 = o.halo == null ? 0.8 : o.halo, c0 = o.core == null ? 0.35 : o.core, h = h0 > 0 && halo(L, i), sx = o.flip ? -1 : 1;
    ctx.save();
    const A = ctx.globalAlpha * al;
    ctx.imageSmoothingQuality = "high";
    if (h) {
      const e = 0.12;
      ctx.globalCompositeOperation = "screen";
      if (o.gy) {
        ctx.save();
        ctx.translate(x, o.gy);
        ctx.scale(sx * k * 1.25, k * 0.34);
        ctx.translate(-ax, -ay);
        ctx.globalAlpha = A * 0.55;
        ctx.drawImage(HAZE, h[0], h[1], h[2], h[3]);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sx * k, k);
      ctx.translate(-ax, -ay);
      ctx.globalAlpha = A * h0 * 0.7;
      ctx.drawImage(HAZE, h[0] - h[2] * e, h[1] - h[3] * e, h[2] * (1 + 2 * e), h[3] * (1 + 2 * e));
      ctx.globalAlpha = A * h0;
      ctx.drawImage(HALO, h[0], h[1], h[2], h[3]);
      ctx.restore();
    }
    ctx.translate(x, y);
    ctx.scale(sx * k, k);
    ctx.translate(-ax, -ay);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = A;
    em(o.em == null ? 1.05 : o.em, () => cell(L, i, 1));
    if (c0 > 0) {
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = A * c0;
      cell(L, i, 1);
    }
    ctx.restore();
  }
  const MTH = { 2: [[2, 640, -300], [4, 618, -372], [6, 606, -620], [8, 619, -672], [10, 621, -745], [12, 635, -745], [14, 618, -663], [16, 647, -392], [18, 640, -300]], 3: [[2, 676, -536], [4, 631, -650], [6, 492, -932], [8, 516, -1132], [10, 482, -1244], [12, 497, -1244], [14, 513, -1129], [16, 573, -897], [18, 677, -579], [20, 650, -420]] };
  const mouth = (e) => {
    let q = null;
    return () => {
      const B = e._bh, L = B && MTH[B.form];
      if (L && B.clip === "howl" && B.last && B.last[0] === M.body[B.form].howl) {
        const i = Math.max(L[0][0], Math.min(L[L.length - 1][0], B.last[1]));
        let j = 0;
        while (j < L.length - 2 && i > L[j + 1][0]) j++;
        const a = L[j], b = L[j + 1], p = c01((i - a[0]) / (b[0] - a[0])), x = e.x + (e.ox || 0) + (a[1] + (b[1] - a[1]) * p) * B.k, y = e.y + (e.oy || 0) + sunk(B) + (a[2] + (b[2] - a[2]) * p) * B.k;
        q = q ? [q[0] + (x - q[0]) * 0.6, q[1] + (y - q[1]) * 0.6] : [x, y];
      }
      return q || [e.x + 220, e.y - 260];
    };
  };
  function light(id, o) {
    const L = M.fx[id];
    if (!L) return;
    const fps = o.fps || 24, a = o.from || 0, z = Math.min(L.n - 1, o.to == null ? L.n - 1 : o.to), n = z - a + 1;
    prep(id, a, Math.min(z, a + 7));
    const go = () => {
      let last = -1;
      addFx({ life: n / fps + 0.02, layer: o.layer == null ? 1 : o.layer, draw(f) {
        let i = a + Math.floor(f.t * fps);
        if (i > z) return;
        prep(id, i + 1, Math.min(z, i + 5));
        while (i > last && !has(L, i)) i--;
        if (i < a) return;
        last = i;
        const p = f.t * fps / n, q02 = o.fade == null ? 0.6 : o.fade, al = (o.a == null ? 1 : o.a) * (p > q02 ? c01((1 - p) / (1 - q02)) : 1);
        if (al <= 0.01) return;
        const q = o.pos ? o.pos() : [o.x, o.y];
        glow(L, i, q[0] + (o.vx || 0) * f.t, q[1] + (o.vy || 0) * f.t, o.k, o, al);
      } });
    };
    if (o.at > 0) setTimeout(go, o.at * 1e3);
    else go();
  }
  let DM = null;
  const dark = (v, ms = 200) => {
    if (battle) DM = { b: battle, f: battle.dim || 0, v, t: nowS(), d: Math.max(0.01, ms / 1e3) };
  }, dimming = () => {
    if (!DM) return;
    if (DM.b !== battle) {
      DM = null;
      return;
    }
    const p = c01((nowS() - DM.t) / DM.d);
    battle.dim = DM.f + (DM.v - DM.f) * p;
    if (p >= 1) DM = null;
  };
  const burst = (x, y, k) => {
    light("hit_back", { from: 3, to: 10, x, y, k, core: 0.28, gy: Math.min(690, y + 110) });
    light("hit_front", { from: 3, to: 13, x, y, k: k * 0.85, halo: 0.3, core: 0.2 });
  };
  let SUB = null;
  const vo = (k) => talk(k), sub = (text, d = 2, at2 = 0, up = 0) => {
    const go = () => {
      if (SUB) SUB.life = 0;
      let Y = null;
      const q = up ? [f3() ? 780 : 716, 546, 41] : [640, 622, 46], bar = () => {
        const e = battle && battle.enemies.find((u) => u._bh || isXF(u));
        return !!(e && e.alive && e._charge);
      }, me = SUB = addFx({ life: d + 0.3, layer: 2, draw(f) {
        if (SUB !== me) return;
        const a = Math.min(1, f.t * 7) * c01((d + 0.3 - f.t) * 4);
        still(() => {
          ctx.globalAlpha *= a;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `${q[2]}px ${BRUSH}`;
          const y1 = bar() ? Math.min(q[1], 552) : q[1];
          Y = Y == null ? y1 : Y + (y1 - Y) * 0.25;
          textOutline(text, q[0], Y, "#e2f1ff", "#06142c", 10);
        });
      } });
    };
    if (at2 > 0) setTimeout(go, at2 * 1e3);
    else go();
  };
  const vox = (k) => talk(k);
  const say = (e, k, text, d = 2) => {
    vo(k);
    if (text) sub(text, d, 0, /^charge/.test(k));
  };
  const paw = (P, k, hand) => {
    const c = CLAWS[(window.BH_CLAW || 0) % Math.max(1, CLAWS.length)], [x, y] = chest(P);
    if (!c) return;
    const at2 = Math.round(c.hit * 24);
    for (const id of c.l) if (hand || /front/.test(id)) light(id, { from: Math.max(0, at2 - 3), to: at2 + 8, x, y, ax: 955, ay: 400, k });
  };
  async function slam(e, b, P, name, mult) {
    const till = clock(1), hit = 0.74, z = 1.5, [cx, cy] = chest(P);
    prep("hit_back", 3, 9);
    prep("hit_front", 3, 8);
    label(name);
    vo("puji");
    snd("growl", 0.9);
    play(e, "slam", { tl: [[0, 0], [0.16, 3], [0.4, 4.9], [0.46, 6], [0.66, 13], [hit, 15], [hit + 0.22, 16.9], [hit + 0.7, 22.9]] });
    grow(e, 0.92, 240);
    dashTo(e, e.x - 58, e.y + 4, 260);
    await till(0.4);
    dark(0.4, 240);
    snd("pounce", 1);
    grow(e, z, 300);
    dashTo(e, P.x - 250 * z, Math.min(662, P.y + 34), 320);
    await till(hit - 0.12);
    paw(P, 1.45);
    await till(hit);
    press(e);
    burst(cx, cy + 30, 1.7);
    boom(1);
    snd("claw", 1);
    ice(0.7);
    shake(9);
    duck(0.5, 0.35);
    const d = hurt(e, P, mult);
    knock(P, 46);
    await stop(100);
    await till(hit + 0.3);
    dark(0, 360);
    grow(e, 1, 320);
    await dashBack(e, 320);
    return d;
  }
  async function combo(e, b, P, name, mult) {
    const till = clock(1), z = 1.4, a = 0.52, c = 0.98;
    prep("hit_back", 3, 9);
    prep("hit_front", 3, 8);
    label(name);
    vo("puji");
    snd("growl", 0.8);
    play(e, "combo", { tl: [[0, 0], [0.2, 1.5], [0.4, 4], [a, 5.6], [a + 0.14, 6.9], [0.8, 10], [c - 0.1, 12], [c, 13.6], [c + 0.2, 15.5], [c + 0.6, 18.9]] });
    grow(e, 0.94, 180);
    dashTo(e, e.x - 44, e.y, 190);
    await till(0.24);
    dark(0.38, 220);
    snd("pounce", 0.8);
    grow(e, z, 240);
    dashTo(e, P.x - 262 * z, Math.min(660, P.y + 30), 260);
    await till(a - 0.12);
    paw(P, 1.25);
    await till(a);
    {
      const [x, y] = chest(P);
      burst(x, y + 20, 1.2);
      snd("claw", 1);
      big("sfx_boom", 0.7);
      shake(7);
      hurt(e, P, mult);
      knock(P, 26);
      await stop(60);
    }
    const L = heroes(b), P2 = P.alive && Math.random() < 0.5 ? P : L.length ? L[Math.floor(Math.random() * L.length)] : null;
    if (P2) {
      await till(c - 0.24);
      if (P2 !== P) dashTo(e, P2.x - 262 * z, Math.min(660, P2.y + 30), 180);
      await till(c - 0.12);
      paw(P2, 1.4, 1);
      await till(c);
      const [x, y] = chest(P2);
      press(e);
      burst(x, y + 30, 1.6);
      snd("claw", 1);
      boom(1);
      ice(0.7);
      shake(9);
      duck(0.5, 0.35);
      hurt(e, P2, mult);
      knock(P2, 44);
      await stop(90);
    }
    await till(c + 0.32);
    dark(0, 340);
    grow(e, 1, 300);
    await dashBack(e, 300);
    return 0;
  }
  async function roar(e, b, name, mult, gauge) {
    flare(e);
    const till = clock(1), hit = 0.78;
    prep("roar", 0, 10);
    label(name, "#e8f4ff", 74);
    play(e, "howl", { tl: [[0, 0], [0.3, 2.9], [0.42, 5], [0.56, 8], [1.15, 13], [1.6, 18.9]] });
    grow(e, 0.94, 200);
    dashTo(e, e.x - 40, e.y, 220);
    await till(0.3);
    dark(0.42, 260);
    snd("roar", 1);
    duck(1, 0.3);
    grow(e, 1.28, 300);
    dashTo(e, e.x + 80, e.y + 6, 300);
    light("roar", { from: 0, to: 11, pos: mouth(e), ax: 600, ay: 482, k: 1.65, at: 0.1, halo: 0.6, core: 0.1, gy: 610, fade: 0.75 });
    await till(hit);
    b._aoe = 1;
    shake(9);
    boom(0.9);
    ice(0.8);
    try {
      for (const P of heroes(b).sort((x, y) => x.x - y.x)) {
        const g = P.buffs && (P.buffs.def || P.buffs.shield);
        hurt(e, P, mult, 0.05);
        knock(P, 40);
        const [cx, cy] = chest(P);
        burst(cx, cy, 0.95);
        if (!g && P.alive && gauge) {
          P.gauge = Math.min(P.gauge, gauge);
          floatText(P.x, P.y - P.h - 30, "震慑", "#cfe8ff", 36);
        }
        await sleep(45);
      }
    } finally {
      b._aoe = 0;
    }
    await stop(80);
    await till(1.3);
    dark(0, 360);
    grow(e, 1, 320);
    await dashBack(e, 320);
    return true;
  }
  async function bite(e, b, P, mult, splash) {
    e._charge = null;
    flare(e);
    const till = clock(1), hit = 0.95, S0 = M.fx.spirit, [cx, cy] = chest(P);
    prep("spirit", 3, 12);
    prep("hit_back", 3, 9);
    label("白虎噬", "#e8f4ff", 80);
    dark(0.45, 240);
    vo("baihushi");
    snd("bite", 1, 60);
    duck(1.1, 0.3);
    play(e, "slam", { tl: [[0, 0], [0.16, 3], [0.42, 4.9], [0.5, 6], [0.86, 13], [hit, 15], [hit + 0.26, 16.9], [hit + 0.75, 22.9]] });
    grow(e, 0.92, 240);
    dashTo(e, e.x - 60, e.y + 4, 280);
    if (S0) {
      const x0 = e.x + 230, y0 = e.y - 250, x1 = Math.min(850, cx - 150), y1 = cy - 60, t0 = nowS();
      let last = -1;
      addFx({ life: 1.06, layer: 1, draw(f) {
        const t = nowS() - t0, p = c01((t - 0.1) / (hit - 0.1)), q = p * p * (3 - 2 * p), i0 = Math.min(23, 2 + Math.floor(p * 20) + (t > hit ? Math.floor((t - hit) * 24) : 0));
        let i = i0;
        prep("spirit", i + 1, Math.min(24, i + 5));
        while (i > last && !has(S0, i)) i--;
        if (i < 0) return;
        last = i;
        glow(S0, i, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 0.7 + 0.5 * q, { ax: 675 + 170 * p, ay: 310, halo: 0.65, core: 0.12, gy: 610 }, 1);
      } });
    }
    await till(0.42);
    snd("pounce", 1);
    grow(e, 1.45, 420);
    dashTo(e, P.x - 262 * 1.45, Math.min(662, P.y + 34), 440);
    await till(hit);
    press(e);
    burst(cx, cy + 20, 1.55);
    light("spirit", { from: 23, to: 26, x: cx, y: cy, ax: 1130, ay: 473, k: 1.15, halo: 0.5, core: 0 });
    boom(1);
    ice(1);
    shake(9);
    hurt(e, P, mult, 0);
    knock(P, 60);
    if (splash) {
      b._aoe = 1;
      try {
        for (const q of heroes(b)) if (q !== P) hurt(e, q, splash, 0);
      } finally {
        b._aoe = 0;
      }
    }
    await stop(130);
    await till(hit + 0.4);
    dark(0, 380);
    grow(e, 1, 340);
    await dashBack(e, 340);
    await H.tired(e);
    return true;
  }
  let G1 = null;
  H.strike = /* @__PURE__ */ ((o) => async function(e, b, P, name, mult) {
    if (e && isXF(e) && !e._bh) {
      lit(b);
      prep("hit_back", 3, 9);
      prep("hit_front", 3, 8);
      const V2 = window.R473 && R473.VO_HAVE, MV = window.R473 && R473.MOVE, first = name === "长戟横扫" && !e._said;
      let had = false;
      if (first) {
        e._said = 1;
        say(e, "duanji", "挡我者，斩！", 2.1);
        await sleep(1180);
      } else if (name === "长戟横扫" && Math.random() < 0.34) say(e, "duanji", "挡我者，斩！", 2.1);
      if (name === "长戟横扫") raw("r481/sfx/xf_duanji.mp3", 0.85, 180);
      G1 = { k: 1.5, d: 44, n: 9 };
      dark(0.36, 260);
      if (name === "长戟横扫" && P && M.fx.sweep_front) {
        want(M.fx.sweep_front.r);
        prep("sweep_front", 4, 11);
        light("sweep_front", { from: 4, to: 13, x: 1058, y: 470 + (chest(P)[1] - 459) * 0.7, ax: 1109, ay: 460, k: 1.3, halo: 0.6, core: 0.1, gy: Math.min(690, P.y + 10), at: 0.16 });
      }
      setTimeout(() => {
        if (!(battle && battle.enemies.some((u) => u._bh))) dark(0, 380);
      }, 900);
      try {
        return await o.apply(this, arguments);
      } finally {
        G1 = null;
        if (had) V2.add("xuanfeng_duanji");
      }
    }
    if (!e || !e._bh) return o.apply(this, arguments);
    const n = name || "";
    if (e._bh.form === 3) return /跃劈/.test(n) ? leap(e, b, P, n, mult) : sweep(e, b, P, n, mult);
    if (/连爪|连扑/.test(n)) return combo(e, b, P, n, mult);
    if (/长啸|虎啸|震慑/.test(n)) {
      await roar(e, b, "白虎长啸", mult, 0);
      return 0;
    }
    if (/白虎噬/.test(n)) return bite(e, b, P, mult, 0);
    return slam(e, b, P, name, mult);
  })(H.strike);
  H.aoe = /* @__PURE__ */ ((o) => async function(e, b, name, fx0, mult) {
    if (e && isXF(e) && !e._bh) {
      lit(b);
      G1 = { k: 0.9, d: 40, n: 8 };
      prep("roar", 0, 10);
      prep("hit_back", 3, 9);
      snd("roar", 0.9, 250);
      duck(1.4, 0.35);
      const MV = window.R473 && R473.MOVE, mv = MV && MV[name];
      if (mv) {
        setTimeout(() => talk(mv), 120);
        raw("r481/sfx/xf_" + mv + ".mp3", 0.95, 150);
      }
      light("roar", { from: 0, to: 11, x: e.x + 130, y: e.y - 230, ax: 600, ay: 482, k: 1.6, at: 0.36, halo: 0.6, core: 0.1, gy: 610, fade: 0.75 });
      try {
        let r;
        if (mv) delete MV[name];
        try {
          r = o.apply(this, arguments);
        } finally {
          if (mv) MV[name] = mv;
        }
        return await r;
      } finally {
        G1 = null;
      }
    }
    if (!e || !e._bh) return o.apply(this, arguments);
    if (e._bh.form === 3) return cavalry(e, b, mult);
    return roar(e, b, "白虎长啸", mult, -50);
  })(H.aoe);
  H.charge = /* @__PURE__ */ ((o) => async function(e, text, tip) {
    if (e && isXF(e) && !e._bh) {
      lit(battle);
      e._charge = text;
      e._chargeTip = typeof tip === "string" ? tip : null;
      e.pose = null;
      e._va = null;
      if (/虎啸/.test(text || "")) say(e, "charge_huxiao", "风雪——听令！", 1.9);
      big("sfx_charge");
      for (const at2 of [0, 0.42]) light("bow_charge", { x: e.x + 70, y: e.y - 190, k: 1.5, at: at2 });
      await sleep(1e3);
      return true;
    }
    if (!e || !e._bh) return o.apply(this, arguments);
    e._charge = text;
    e._chargeTip = typeof tip === "string" ? tip : null;
    e.pose = null;
    e._va = null;
    if (/白虎噬/.test(text || "")) say(e, "charge_baihushi", "白虎在此——谁敢犯关！", 2.5);
    try {
      playSnd("sfx_charge");
    } catch (er) {
    }
    await sleep(1e3);
    return true;
  })(H.charge);
  applyDamage = /* @__PURE__ */ ((o) => function(t) {
    const g = G1, r = o.apply(this, arguments);
    if (g && t && t.side === "hero") try {
      const [x, y] = chest(t);
      burst(x, y + 20, g.k);
      ice(0.8);
      if (!g.s) {
        g.s = 1;
        boom(0.9);
        duck(0.5, 0.35);
        Promise.resolve().then(() => {
          S.flash = 0;
          S.shake = g.n;
        });
      }
      knock(t, g.d);
    } catch (e) {
    }
    return r;
  })(applyDamage);
  applyDamage = /* @__PURE__ */ ((o) => function(t, d) {
    try {
      if (isXF(t) && t.alive && !t._p3) {
        const lim = t._ph2 ? HAS3 ? Math.round(t.maxhp * C.P3) : -1 : Math.round(t.maxhp * C.P2);
        if (lim > 0 && t.hp - d < lim) {
          const a = [...arguments];
          a[1] = t.hp <= lim ? 0 : Math.max(0, t.hp - lim);
          t._turnNow = 1;
          t.gauge = 999;
          if (!t._ph2) snap(t);
          return o.apply(this, a);
        }
      } else if (isXF(t) && t.alive && t._p3 && !t._fired) {
        const lim = Math.round(t.maxhp * C.LAST);
        if (t.hp - d < lim) {
          const a = [...arguments];
          a[1] = Math.max(0, t.hp - lim);
          t._last = 1;
          if (!t._charge) t.gauge = 999;
          return o.apply(this, a);
        }
      }
    } catch (e) {
    }
    return o.apply(this, arguments);
  })(applyDamage);
  let BL = null;
  const blade = () => BL || (BL = Object.assign(new Image(), { decoding: "async", src: DIR + "blade.webp" + V }));
  function snap(e) {
    if (!isXF(e) || e._bh || e._snap || !e.alive) return;
    e._snap = nowS();
    e._va = null;
    e.pose = null;
    const b = battle, im = blade(), T2 = 0.78, x0 = e.x + (e.ox || 0) + 116, y0 = e.y - 262, x1 = e.x + 168, y1 = e.y + 22;
    let down = 0, out = 0;
    big("sfx_sword_ring", 1);
    big("sfx_crit", 0.9);
    ice(1);
    snd("crash", 0.8, 30);
    raw("r481/sfx/xf_duanji.mp3", 1, 0, 0.8);
    duck(1.1, 0.25);
    dark(0.42, 160);
    light("hit_front", { from: 3, to: 13, x: x0, y: y0, k: 0.72, halo: 0.8, core: 0.5 });
    light("hit_back", { from: 3, to: 10, x: x0, y: y0, k: 0.5, core: 0.4 });
    Promise.resolve().then(() => {
      S.flash = 0;
      S.shake = 9;
    });
    stop(130);
    addFx({ life: 12, layer: 1, draw(f) {
      if (battle !== b) {
        f.life = 0;
        return;
      }
      if (!ok(im)) return;
      const t = nowS() - e._snap, p = c01(t / T2);
      let a = 1;
      if (e._bh || !e.alive) {
        if (!out) out = nowS();
        a = 1 - (nowS() - out) / 0.16;
        if (a <= 0) {
          f.life = 0;
          return;
        }
      }
      if (p >= 1 && !down) {
        down = 1;
        big("sfx_sword_ring", 0.8);
        light("hit_front", { from: 5, to: 13, x: x1 + 4, y: y1 - 34, k: 0.34, halo: 0.4, core: 0.2 });
      }
      const x = x0 + (x1 - x0) * p, y = p < 1 ? y0 + (y1 - 58 - y0) * p - 760 * p * (1 - p) : y1 - 58, r = -0.55 + (Math.PI * 4 + 3.45 + 0.55) * p + (p >= 1 ? 0.07 * Math.exp(-(t - T2) * 9) * Math.sin((t - T2) * 60) : 0), k = 0.5;
      ctx.save();
      ctx.globalAlpha *= a;
      if (p >= 1) {
        ctx.save();
        ctx.fillStyle = "rgba(4,8,20,.45)";
        ctx.beginPath();
        ctx.ellipse(x1 + 6, y1, 34, 7, 0, 0, 7);
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        ctx.rect(x1 - 200, y1 - 300, 400, 300);
        ctx.clip();
      }
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.scale(-k, k);
      ctx.drawImage(im, -74, -134);
      ctx.restore();
    } });
  }
  const wear = (e, form) => {
    lit(battle);
    e._bh = { form, k: form === 3 ? C.K3 : C.K2, clip: "idle", t0: nowS(), born: nowS() };
    e.key = KEY;
    e._vk = void 0;
    e._va = null;
    e._noR377 = true;
    e._r712on = 0;
    e.h = Math.round(620 * e._bh.k);
    const at2 = form === 3 ? C.POS3 : C.POS;
    e.x = at2[0];
    e.y = at2[1];
    e.ox = e.oy = 0;
  };
  if (typeof dashTo === "function") dashTo = /* @__PURE__ */ ((o) => function(u, x, y, ms) {
    try {
      const e = u && u.side === "hero" && battle && battle.enemies.find((q) => q._bh && q.alive);
      if (e) {
        const X = e.x + (e.ox || 0), R = 318;
        if (x > X - 80 && x < X + R && Math.abs(y - e.y) < 90) {
          x = X + R;
          y = e.y + 8;
        }
      }
    } catch (er) {
    }
    return o.call(this, u, x, y, ms);
  })(dashTo);
  const cam = (x, y, s, dur, back) => {
    const t0 = performance.now(), zf = () => {
      const t = (performance.now() - t0) / 1e3;
      if (t > dur + back || !battle) {
        if (window.__R83ZOOM === zf) window.__R83ZOOM = null;
        return null;
      }
      const k = t < 0.5 ? t / 0.5 : t < dur ? 1 : 1 - (t - dur) / back, z = k * k * (3 - 2 * k);
      return { s: 1 + (s - 1) * z, px: x, py: y };
    };
    window.__R83ZOOM = zf;
  };
  function free1() {
    try {
      if (window.R712R && R712R.free) R712R.free("xuanfeng");
      const K = ["yw_tw_baihu_f1", "yw_tw_baihu_f1_c", "yw_tw_baihu_f1_b"], ids = K.map((k) => window.VSPRITES && VSPRITES[k] && VSPRITES[k].id).filter(Boolean);
      if (window.VS_DROP) VS_DROP(K);
      if (window.R377_FREE) R377_FREE(ids);
    } catch (er) {
    }
  }
  async function morph(e, b) {
    lit(b);
    e._ph2 = 1;
    e._charge = null;
    e._break = 0;
    e._va = null;
    e.pose = null;
    e.turn = 0;
    for (const P of heroes(b)) delete P.buffs.def;
    const rd = ready(2, 6e3, "howl", "idle");
    snap(e);
    for (const line of e._tw.turn) {
      sub(line, 2.1);
      await sleep(1150);
    }
    await rd;
    cam(330, 470, 1.1, 2.4, 0.9);
    await dimTo(0.5, 260);
    snd("rise", 0.95);
    fxp("morph", { fps: 17 });
    await sleep(13 / 17 * 1e3 - 60);
    wear(e, 2);
    play(e, "transform", { fps: 20 });
    await sleep(3 / 17 * 1e3);
    shake(9);
    boom(1);
    ice(0.9);
    duck(1.2, 0.35);
    light("pyre", { from: 15, to: 16, fps: 14, x: e.x + 30, y: e.y - 240, ax: 330, ay: 470, k: 1.45, halo: 0.6, core: 0, gy: 620 });
    light("unseal", { from: 15, to: 16, fps: 14, x: e.x + 30, y: e.y - 240, ax: 330, ay: 470, k: 1.35, halo: 0.4, core: 0 });
    burst(e.x + 30, e.y - 230, 1.6);
    e.name = "白虎 · 玄锋「白虎真身」 Lv" + e.lv;
    e.atk = e._atk0b = Math.round(e._atk0 * C.ATK2);
    e.spd = C.SPD2;
    e._spd2 = e.spd;
    await sleep(880);
    free1();
    play(e, "howl", { fps: 14 });
    flare(e, 0.15);
    grow(e, 1.22, 420);
    snd("roar", 1);
    duck(1.2, 0.3);
    label("白虎真身", "#e8f4ff", 84);
    light("roar", { from: 0, to: 11, pos: mouth(e), ax: 600, ay: 482, k: 1.55, at: 0.34, halo: 0.6, core: 0.1, gy: 610, fade: 0.75 });
    await sleep(620);
    shake(9);
    await dimTo(0, 260);
    await sleep(260);
    grow(e, 1, 340);
    await sleep(300);
    if (HAS3) load(3);
    return true;
  }
  const BGK = "bh_wall";
  const AT = [[176, 436, 206], [138, 730, 206]], TWP = { box: [88, 95, 1025, 1297], feet: [640, 735], rim: [668, 743], bowl: [330, 566], base: 1392, mid: 600, w: 1025 };
  const TW = AT.map(([cx, base2, w]) => {
    const z = w / TWP.w, x0 = cx - TWP.mid * z, y0 = base2 - TWP.base * z;
    return { cx, base: base2, z, x0, y0, x: x0 + TWP.box[0] * z, y: y0 + TWP.box[1] * z, w: TWP.box[2] * z, h: TWP.box[3] * z, feet: [x0 + TWP.feet[0] * z, y0 + TWP.feet[1] * z], fire: [x0 + TWP.bowl[0] * z, y0 + TWP.bowl[1] * z] };
  });
  const HW = { all: 9, h: 122, k: 0.122, at: TW.map((T2) => ["gong_b", T2.feet[0], T2.feet[1]]), tip: [66, -79] };
  var ST = null;
  const guarded = (P) => !!(P.buffs && (P.buffs.def || P.buffs.shield));
  const RISE = 1.15, lift = (i) => {
    const me = ST;
    if (!me || !me.up) return 0;
    const p = Math.max(0, Math.min(1, (nowS() - me.up - i * 0.16) / RISE));
    return p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 2.4) * Math.cos(p * 2.2);
  };
  function tower(i, front2) {
    const T2 = TW[i], p = lift(i);
    if (p <= 0) return;
    const im = img("tower.webp");
    if (!ok(im)) return;
    const H2 = T2.base - T2.y, dy = (1 - p) * H2;
    ctx.save();
    if (p < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, W, T2.base + 6);
      ctx.clip();
    }
    if (!front2) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "rgba(6,14,38," + 0.5 * p + ")");
      g.addColorStop(1, "rgba(6,14,38,0)");
      ctx.save();
      ctx.translate(T2.cx + 8, T2.base - 6);
      ctx.scale(T2.w * 0.62, 20);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, 7);
      ctx.fill();
      ctx.restore();
      ctx.drawImage(im, T2.x, T2.y + dy, T2.w, T2.h);
    } else {
      const q = im.naturalHeight / TWP.box[3], a = (TWP.rim[0] - TWP.box[1]) * q, h = (TWP.rim[1] - TWP.rim[0]) * q;
      ctx.drawImage(im, 0, a, im.naturalWidth, h, T2.x, T2.y0 + TWP.rim[0] * T2.z + dy, T2.w, h / q * T2.z);
    }
    ctx.restore();
  }
  function fire(i) {
    const L = M.fx.flame, p = lift(i);
    if (!L || p < 0.98) return;
    const T2 = TW[i], j = Math.floor(nowS() * 14 + i * 5) % L.n;
    cue(L, j, 4);
    ctx.save();
    ctx.translate(T2.fire[0], T2.fire[1]);
    ctx.scale(i ? 1 : -1, 1);
    const k = (L.k || 0.3) * 1.5;
    if (cell(L, j, k)) T2.last = j;
    else if (T2.last != null) cell(L, T2.last, k);
    ctx.restore();
  }
  function stage(b) {
    if (ST && ST.b === b) return ST;
    const t = nowS();
    IMG[BGK] = img("field.webp");
    b.cfg = Object.assign({}, b.cfg, { bg: BGK });
    const me = ST = { b, t0: t, up: 0, horse: [], mid: null, gong: [], left: HW.all, qi: HW.all, gone: [] };
    addFx({ life: 1e9, layer: 0, draw(f) {
      if (battle !== b || ST !== me) {
        f.life = 0;
        if (ST === me) ST = null;
        return;
      }
      for (const h of me.horse) h.done = 0;
      if (me.mid) me.mid.done = 0;
      for (let i = 0; i < 2; i++) {
        tower(i);
        fire(i);
      }
      for (const u of me.gong.concat(me.gone)) if (u && !u._hw.over) bow(u._hw, u);
      tower(0, 1);
      tower(1, 1);
    } });
    addFx({ life: 1e9, layer: 1, draw(f) {
      if (ST !== me) {
        f.life = 0;
        return;
      }
      pass(1e9);
      me.horse = me.horse.filter((h) => !h.over);
    } });
    return me;
  }
  let SF = null;
  function soft(id, x, y) {
    const L = M.fx[id];
    if (!L) return;
    cue(L, 0, 6);
    let last = -1;
    addFx({ life: L.n / 24 + 0.02, layer: 1, draw(f) {
      let i = Math.min(L.n - 1, Math.floor(f.t * 24));
      cue(L, i, 6);
      while (i > last && !has(L, i)) i--;
      if (i < 0) return;
      last = i;
      const q = M.T[L.r][L.at + i], b = q && bmp(L.r, L.at + i);
      if (!b) return;
      const w = Math.ceil(q[4]), h = Math.ceil(q[5]), m = Math.min(20, h * 0.5);
      SF = SF || document.createElement("canvas");
      if (SF.width < w) SF.width = w;
      if (SF.height < h) SF.height = h;
      const g = SF.getContext("2d");
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, SF.width, SF.height);
      g.drawImage(b, 0, 0, w, h);
      g.globalCompositeOperation = "destination-out";
      const l = g.createLinearGradient(0, h - m, 0, h);
      l.addColorStop(0, "rgba(0,0,0,0)");
      l.addColorStop(1, "#000");
      g.fillStyle = l;
      g.fillRect(0, h - m, w, m);
      ctx.drawImage(SF, 0, 0, w, h, x + q[2], y + q[3], w, h);
    } });
  }
  async function raise(b, e) {
    const Q = stage(b);
    if (Q.up) return;
    Q.up = nowS();
    recruit(b, e);
    for (const u of on()) u._hw.up = nowS() - 9;
    snd("rise", 1);
    snd("crash", 0.9, 90);
    snd("crash", 0.8, 260);
    for (let i = 0; i < 2; i++) setTimeout(() => {
      if (ST === Q && M.fx.rise) soft("rise", TW[i].cx, TW[i].base + 6);
    }, i * 160);
    await sleep(RISE * 1e3 - 420);
    shake(9);
    big("sfx_boom", 0.8);
    await sleep(420);
  }
  const on = () => ST ? ST.gong.filter((u) => u && u.alive) : [];
  function recruit(b, e) {
    const Q = stage(b);
    let n = 0;
    for (let i = 0; i < 2; i++) {
      if (Q.gong[i] && Q.gong[i].alive || Q.left <= 0) continue;
      Q.left--;
      n++;
      const [d, x, y] = HW.at[i], hp = Math.round(e.maxhp * C.HP);
      const u = unit({ side: "enemy", name: "弓卫", key: "bh_hw", hp, maxhp: hp, atk: e.atk, def: Math.round((e.def || 0) * 0.6), spd: 0, h: HW.h, x, y, lv: e.lv, _add: e._id || "tw_baihu", _r711skip: 1 });
      u.x = x;
      u.y = y;
      u.gauge = -1e9;
      u.spd = 0;
      u._hw = { i, d, x, y, k: HW.k, clip: "ready", was: "ready", t0: nowS() - i * 0.37, fps: 0, up: nowS() + i * 0.14 };
      Q.gong[i] = u;
      b.enemies.push(u);
      b.units.push(u);
    }
    return n;
  }
  async function refill(b, e, all) {
    if (!ST || ST.left <= 0 || (all ? on().length > 1 : on().length)) return;
    if (recruit(b, e)) {
      floatText(300, 250, "弓卫补位", "#cfe6ff", 32);
      await sleep(420);
    }
  }
  function bury(u) {
    const b = ST && ST.b;
    u._hw.dead = nowS();
    if (!b) return;
    ST.gone.push(u);
    const i = ST.gong.indexOf(u);
    if (i >= 0) ST.gong[i] = null;
    setTimeout(() => {
      try {
        for (const L of [b.enemies, b.units]) {
          const j = L.indexOf(u);
          if (j >= 0) L.splice(j, 1);
        }
        if (ST && ST.b === b) ST.gone = ST.gone.filter((q) => q !== u);
      } catch (er) {
      }
    }, 1300);
  }
  const disband = () => {
    for (const u of on()) {
      u.alive = false;
      u.hp = 0;
      bury(u);
    }
  };
  function tally(me) {
    const e = me.b.enemies.find((u) => u._bh);
    if (!e || !e.alive || me.b._cineHide) return;
    ctx.save();
    ctx.font = `600 15px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    textOutline("弓卫 余 " + (me.left + on().length), 362, 80, "#cfe6ff", "#0a1630", 4);
    textOutline("骑卫 余 " + me.qi, 362, 101, "#cfe6ff", "#0a1630", 4);
    ctx.restore();
  }
  function bars(u, y) {
    const b = battle;
    if (!u.alive) return;
    try {
      if (window.R169_HPBAR) R169_HPBAR(u, u.x, y);
    } catch (er) {
    }
    if (b.state === "pick" || b.pickSel === u || b.__picked === u) {
      ctx.save();
      ctx.font = `600 17px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      textOutline(u.name, u.x, u.y + 58, "#e6f2ff", "#0a1630", 4);
      ctx.restore();
    }
  }
  function bow(g, u) {
    const t = nowS(), A = M.go[g.d], S0 = (c2) => c2 === "ready" ? A.aim : A[c2] || A.aim;
    let c = g.clip, s = S0(c), i;
    if (g.dead) {
      s = M.go.gong_a.fade;
      i = Math.floor((t - g.dead) * 11);
      if (i >= s.n) {
        g.over = 1;
        return;
      }
    } else {
      i = Math.floor((t - g.t0) * (g.fps || s.fps));
      if (i < 0) {
        c = g.was;
        s = S0(c);
        i = Math.floor((t + g.i * 0.3) * s.fps);
      } else if (i >= s.n && !s.loop) {
        g.was = g.clip;
        g.clip = g.next || (g.clip === "release" ? "draw" : "ready");
        g.next = null;
        g.t0 = t;
        g.fps = 0;
        c = g.clip;
        s = S0(c);
        i = 0;
      }
      if (c === "ready") i = Math.floor((t + g.i * 0.8) * 2.2) % 2 ? 3 : 0;
      else i = Math.min(s.n - 1, s.loop ? i % s.n : i);
    }
    const up = Math.max(0, Math.min(1, (t - g.up) / 0.5)), z = 1 - Math.pow(1 - up, 3);
    cue(s, i, 3);
    if (up <= 0) return;
    ctx.save();
    if (up < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, W, g.y + 4);
      ctx.clip();
    }
    if (u.hurt > 0.5) ctx.filter = "brightness(2)";
    const T2 = TW[g.i], lf = lift(g.i);
    if (lf <= 0) {
      ctx.restore();
      return;
    }
    if (lf < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, W, T2.base + 4);
      ctx.clip();
    }
    ctx.translate(g.x + (u.hurt > 0 ? Math.sin(t * 80) * 6 * u.hurt : 0), g.y + (1 - z) * 120 + (1 - lf) * (T2.base - T2.y));
    if (cell(s, i, g.k)) g.last = [s, i];
    else if (g.last && !g.dead) cell(g.last[0], g.last[1], g.k);
    ctx.restore();
  }
  const bows = (clip, gap = 0.07, fps = 0, next = null) => {
    for (const u of on()) {
      const g = u._hw;
      g.was = g.clip;
      g.clip = clip;
      g.next = next;
      g.t0 = nowS() + g.i * gap;
      g.fps = fps;
    }
  };
  const RUN = 78, X0 = -190;
  function ride(h) {
    const s = M.qi[h.d].charge, f = (nowS() - h.t0) * h.q;
    if (f < 0) return;
    const x = X0 + f * RUN, p = Math.min(1.15, (x - X0) / 1300), y = h.y - 96 + 96 * Math.pow(p, 0.8), k = ks(y);
    if (x > W + 260) {
      h.over = 1;
      return;
    }
    const i = Math.floor((nowS() - h.t0) * 17) % s.n;
    cue(s, i, 5);
    ctx.save();
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "rgba(4,10,28,.5)");
    g.addColorStop(1, "rgba(4,10,28,0)");
    ctx.translate(x, y - 2);
    ctx.scale(480 * k, 58 * k);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    if (cell(s, i, k)) h.last = [s, i];
    else if (h.last) cell(h.last[0], h.last[1], k);
    ctx.restore();
  }
  function pass(y) {
    for (const h of ST.horse) if (!h.done && h.y <= y) {
      h.done = 1;
      ride(h);
    }
    const m = ST.mid;
    if (m && !m.done && m.y <= y) {
      m.done = 1;
      if (nowS() - m.t < 0.2) {
        let i = m.i;
        while (i > 0 && i > m.i - 4 && !has(m.L, i)) i--;
        ctx.save();
        if (m.xf) m.xf();
        ctx.translate(m.dx, m.dy);
        em(0.5, () => cell(m.L, i, 1));
        ctx.restore();
      }
    }
  }
  const ARC = () => ctx.transform(1, 0, 0.07, 0.763, -7, 111.3);
  let tips = null;
  function glint(e, b) {
    if (1) return;
    const t0 = nowS();
    for (const id of SK.arrow) {
      const L = M.fx[id];
      cue(L, 0, 9);
      const me = addFx({ life: 1e9, layer: L.plane === "back" ? 0 : 1, draw(f) {
        if (battle !== b || !e.alive || !(e._salvo || e._all === 1) || !e._charge) {
          f.life = 0;
          tips = null;
          return;
        }
        const t = nowS() - t0 - 0.8;
        if (t < 0) return;
        let i = Math.floor(t * 14);
        if (i > 7) i = 7 - Math.abs(3 - Math.floor((i - 8) * 0.7) % 6);
        ctx.save();
        ARC();
        if (cell(L, Math.max(0, i), 1)) f.last = i;
        else if (f.last != null) cell(L, f.last, 1);
        ctx.restore();
      } });
      tips = me;
    }
  }
  function cold(P, b) {
    if (!P.alive) return;
    const on2 = P._cold > 0;
    P._cold = C.COLD;
    P._coldHp = P.hp;
    if (on2) return;
    floatText(P.x, P.y - P.h - 34, "寒创", "#bfe6ff", 38);
    const t0 = nowS();
    let out = 0;
    for (const id of ["frostChips", "frostCuts"]) {
      const L = M.fx[id];
      if (!L) continue;
      cue(L, 0, 8);
      addFx({ life: 1e9, layer: L.plane === "back" ? 0 : 1, draw(f) {
        if (battle !== b || !P.alive) {
          f.life = 0;
          return;
        }
        const t = nowS();
        if (!(P._cold > 0) && !out) out = t;
        let i;
        if (out) {
          i = 14 + Math.floor((t - out) * 16);
          if (i > 19) {
            f.life = 0;
            return;
          }
        } else {
          i = Math.floor((t - t0) * 18);
          if (i > 7) i = 8 + Math.floor((t - t0) * 10) % 6;
        }
        cue(L, i, 3);
        ctx.save();
        ctx.translate(P.x + (P.ox || 0), P.y + (P.oy || 0) - P.h * 0.5);
        if (cell(L, i, 0.82)) f.last = i;
        else if (f.last != null) cell(L, f.last, 0.82);
        ctx.restore();
      } });
    }
  }
  if (typeof updateBattle === "function") updateBattle = /* @__PURE__ */ ((o) => function(dt) {
    const r = o.apply(this, arguments);
    try {
      const b = battle;
      if (b && ST && ST.b === b) {
        for (const P of b.heroes || []) if (P._cold > 0) {
          if (!P.alive) {
            P._cold = 0;
            continue;
          }
          if (b.state === "run" || b.state === "act") P._cold -= dt;
          const up = P.hp - P._coldHp;
          if (up > 1) {
            P.hp = Math.max(1, Math.round(P.hp - up / 2));
            if (!(nowS() - P._coldTx < 1.2)) {
              P._coldTx = nowS();
              floatText(P.x + 40, P.y - P.h - 60, "寒创 · 疗伤减半", "#bfe6ff", 30);
            }
          }
          P._coldHp = P.hp;
        }
      }
    } catch (e) {
    }
    return r;
  })(updateBattle);
  const front = (P) => P.x - 300, reach = (P) => Math.min(652, P.y + 14);
  const rear = (e, d = 1.9) => {
    grow(e, 0.94, 380);
    sink(e, [[0, 0], [0.4, 36], [d - 0.4, 36], [d, 0]]);
    setTimeout(() => {
      if (e._bh && e._bh.form === 3 && e._bh.clip === "howl") grow(e, 1, 420);
    }, (d - 0.3) * 1e3);
  };
  async function sweep(e, b, P, name, mult, o = {}) {
    const lead = o.lead || 0, hit = lead + 0.86, till = clock(1), z = 1.24;
    prep("sweep_front", 2, 9);
    prep("sweep_back", 6, 12);
    prep("hit_back", 3, 9);
    snd("growl", 0.9);
    play(e, "sweep", { tl: [[0, 0], [0.12 + lead * 0.3, 2], [0.26 + lead * 0.6, 5], [0.44 + lead * 0.9, 7], [hit - 0.26, 8.5], [hit - 0.18, 10], [hit - 0.12, 12], [hit - 0.06, 14], [hit, 16], [hit + 0.24, 16.9], [hit + 0.32, 18], [hit + 0.46, 22], [hit + 0.84, 30.9]] });
    grow(e, 0.94, 260 + lead * 500);
    dashTo(e, e.x - 50, e.y + 2, 280 + lead * 500);
    await till(Math.max(0, hit - 0.74));
    label(name || "长戟横扫", "#e8f4ff", 72);
    await till(hit - 0.46);
    dark(0.42, 300);
    snd("sweep", 1, 60);
    snd("pounce", 0.8);
    grow(e, z, 340);
    dashTo(e, 640, 640, 360);
    await till(hit - 5 / 24);
    light("sweep_front", { from: 2, to: 13, x: 1050, y: 470, ax: 1109, ay: 460, k: 1.35, halo: 0.6, core: 0.1, gy: 610 });
    await till(hit);
    press(e);
    light("sweep_front", { from: 7, to: 11, x: 1060, y: 450, ax: 1109, ay: 460, k: 1.4, halo: 0.6, core: 0 });
    light("sweep_back", { from: 7, to: 13, x: 1040, y: 460, ax: 1024, ay: 480, k: 1.35, halo: 0.5, core: 0 });
    boom(1);
    ice(0.9);
    shake(9);
    duck(0.6, 0.35);
    let d = 0;
    b._aoe = 1;
    try {
      for (const q of heroes(b).sort((x, y) => x.x - y.x)) {
        d += hurt(e, q, mult * 0.82, 0.06);
        knock(q, 48);
      }
    } finally {
      b._aoe = 0;
    }
    await stop(110);
    await till(hit + 0.34);
    if (o.stay) return d;
    dark(0, 380);
    grow(e, 1, 340);
    await dashBack(e, 340);
    return d;
  }
  async function leap(e, b, P, name, mult, o = {}) {
    const till = clock(1), hit = 0.86, z = o.z || 1.24, px = P.x, py = P.y;
    prep("cleave_front", 3, 12);
    prep("cleave_back", 8, 14);
    prep("hit_back", 3, 9);
    label(name || "踏月跃劈", "#e8f4ff", 74);
    flare(e);
    snd("growl", 0.9);
    play(e, "leap", { tl: [[0, 0], [0.12, 1], [0.22, 2], [0.42, 2.9], [0.47, 4], [0.56, 6], [0.72, 10], [0.8, 12], [hit, 14], [hit + 0.28, 15.9], [hit + 0.8, 22.9]] });
    grow(e, 0.92, 240);
    dashTo(e, e.x - 58, e.y + 6, 260);
    await till(0.42);
    dark(0.42, 300);
    snd("pounce", 1);
    snd("howl3", 0.55, 0, 0.3);
    grow(e, z, 380);
    sink(e, [[0, 0], [0.14, 85], [0.22, 175], [0.3, 265], [0.38, 85], [0.44, 0]], z / 1.425);
    dashTo(e, px - 273 * z, Math.min(664, py + 40), 420);
    await till(hit - 4 / 24);
    light("cleave_front", { from: 3, to: 18, x: px, y: py + 6, ax: 1040, ay: 600, k: 1.75, core: 0.2, gy: py + 14 });
    await till(hit);
    press(e);
    light("cleave_front", { from: 7, to: 11, x: px, y: py + 6, ax: 1040, ay: 600, k: o.big ? 2.1 : 1.9, core: 0.2 });
    light("cleave_back", { from: 8, to: 17, x: px, y: py + 6, ax: 1040, ay: 600, k: 1.7, layer: 0, core: 0.2, gy: py + 14 });
    burst(px, py - 120, o.big ? 1.6 : 1.3);
    boom(1);
    ice(1);
    shake(9);
    duck(0.7, 0.3);
    const d = hurt(e, P, mult, 0.1);
    knock(P, 56);
    b._aoe = 1;
    try {
      for (const q of heroes(b)) if (q !== P) {
        hurt(e, q, mult * 0.45, 0);
        knock(q, 34);
      }
    } finally {
      b._aoe = 0;
    }
    await stop(o.big ? 150 : 120);
    await till(hit + 0.38);
    if (!o.big) dark(0, 380);
    grow(e, 1, 340);
    await dashBack(e, 340);
    return d;
  }
  async function cavalry(e, b, mult, quick) {
    e._charge = null;
    const Q = stage(b), n = Math.min(3, Q.qi);
    if (!quick) {
      say(e, "duanji", "挡我者，斩！", 2.1);
      if (n) snd("horse", 1, 420);
      await sweep(e, b, null, "长戟横扫", mult * 0.62, { lead: 0.7, stay: 1 });
    }
    if (!heroes(b).length) {
      dark(0, 380);
      grow(e, 1, 340);
      await dashBack(e, 340);
      return true;
    }
    Q.qi -= n;
    const till = clock(1), t1 = quick ? 0.05 : 0.1, hit = [19, 22];
    for (const [id, a, z] of [["charge_front", 0, 8], ["charge_back", 0, 8], ["snowWake", 12, 18], ["hoofSpray", 14, 20]]) prep(id, a, z);
    label("骑兵冲锋", "#e8f4ff", 80);
    if (n < 3) mult *= 0.7;
    if (!quick) {
      play(e, "howl", { tl: [[0, 1], [0.2, 4], [0.34, 8], [0.9, 14], [1.3, 22.9]] });
      flare(e);
      snd("howl3", 1);
      rear(e, 1.35);
      dashBack(e, 420);
    } else if (n) snd("horse", 1, 0, 1.1);
    await till(t1);
    if (n) {
      fxp("riders");
      light("snowWake", { from: 12, to: 23, x: 1040, y: 520, ax: 850, ay: 560, k: 1.4, at: 17.5 / 24, core: 0.1, gy: 610 });
      light("hoofSpray", { from: 14, to: 25, x: 1040, y: 600, ax: 880, ay: 600, k: 1.35, at: 18.2 / 24, core: 0 });
    }
    b._aoe = 1;
    try {
      let j = 0;
      for (const P of heroes(b).sort((x, y) => x.x - y.x)) {
        await till(t1 + (hit[0] + j++ * 1.1) / 24);
        if (!P.alive) continue;
        const g = guarded(P), [cx, cy] = chest(P);
        hurt(e, P, mult, 0.05);
        knock(P, 64);
        burst(cx, cy + 20, 0.95);
        if (j === 1) {
          shake(9);
          boom(1);
          ice(0.9);
          duck(0.9, 0.3);
        }
        if (!P.alive || !n) continue;
        if (!g) {
          P.gauge = Math.min(P.gauge, 0);
          floatText(P.x, P.y - P.h - 34, "冲散", "#cfe8ff", 38);
        } else P.gauge *= 0.5;
      }
    } finally {
      b._aoe = 0;
    }
    await stop(90);
    grow(e, 1, 300);
    if (!quick) dark(0, 420);
    await till(t1 + 1.3);
    return true;
  }
  const VIEW = [0, 330, 1.24], chest = (P) => [P.x + (P.ox || 0), P.y + (P.oy || 0) - P.h * 0.52];
  const at = (id, x, y, o = {}) => {
    const L = M.fx[id];
    if (!L) return;
    const fps = o.fps || 24, k = o.k || 1;
    cue(L, 0, 8);
    let last = -1;
    addFx({ life: (L.n - (o.from || 0)) / fps + 0.02, layer: o.layer != null ? o.layer : L.plane === "back" ? 0 : 1, draw(f) {
      let i = (o.from || 0) + Math.floor(f.t * fps);
      if (i < 0 || i >= L.n) return;
      cue(L, i, 5);
      while (i > last && !has(L, i)) i--;
      if (i < 0) return;
      last = i;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(k, k);
      em(o.em == null ? 1 : o.em, () => cell(L, i, 1));
      ctx.restore();
    } });
  };
  function shoot(x0, y0, x1, y1, sec, k) {
    const L = M.fx.arrow1;
    if (!L) return;
    const a = Math.atan2(y1 - y0, x1 - x0);
    cue(L, 0, 7);
    addFx({ life: sec, layer: 1, draw(f) {
      const p = Math.min(1, f.t / sec), q = p * (0.7 + 0.3 * p), i = Math.floor(f.t * 24) % L.n;
      ctx.save();
      ctx.translate(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q);
      ctx.rotate(a);
      ctx.scale(k * Math.min(1, 0.45 + p * 1.6), k);
      if (!em(1.4, () => cell(L, i, 1)) && f.last != null) cell(L, f.last, 1);
      else f.last = i;
      ctx.restore();
    } });
  }
  const tipOf = (u) => [u._hw.x + HW.tip[0], u._hw.y + HW.tip[1]];
  async function volley(e, b, quick) {
    e._charge = null;
    e._salvo = 0;
    const who = on(), N = who.length;
    if (!N) return true;
    const half = N < 2 ? 0.55 : 1, L = heroes(b).map((P) => [P, H.guard(P)]), till = clock(1), T0 = quick ? 0.05 : 0.25, REL = T0 + (quick ? 0.5 : 0.85), part = [0.8, 0.95, 1.25], gap = [0, 0.34, 0.8];
    for (const [id, a, z] of [["hit_back", 3, 10], ["hit_front", 3, 12], ["arrow1", 0, 7]]) prep(id, a, z);
    dark(0.42, 320);
    if (!quick) {
      label("弓手攒射", "#e8f4ff", 78);
      play(e, "howl", { sp: 1.35 });
      rear(e, 1.05);
      snd("growl", 0.9);
    }
    await till(T0);
    cam(VIEW[0], VIEW[1], VIEW[2], REL - T0 + 0.1, 0.34);
    bows("draw", 0.04, 9);
    snd("draw", 0.95);
    await till(REL - 0.5);
    for (const u of who) if (u.alive) {
      const [x, y] = tipOf(u);
      light("bow_charge", { x, y, k: 0.8, core: 0.2 });
    }
    await till(REL);
    const live = who.filter((u) => u.alive);
    if (!live.length) return true;
    const fly = 0.3, aims = [];
    for (let n = 0; n < 3; n++) {
      await till(REL + gap[n]);
      if (n) bows("release", 0.03, 22, "draw");
      else bows("release", 0.03, 20, "draw");
      snd("arrow", 1);
      if (n === 2) snd("volley", 1);
      duck(0.7, 0.35);
      for (const u of live) {
        const [x, y] = tipOf(u);
        light("bow_release", { x, y, k: 0.7, halo: 0.6, core: 0 });
      }
      const T2 = L.filter(([P]) => P.alive);
      T2.forEach(([P], j) => {
        const u = live[(j + n) % live.length], [x, y] = tipOf(u), [cx, cy] = chest(P);
        shoot(x, y, cx - 12, cy - 6, fly, n === 2 ? 0.66 : 0.5);
        for (const u2 of live) {
          if (u2 === u && n < 2) continue;
          const [x2, y2] = tipOf(u2), q = j - 1;
          shoot(x2, y2, cx + 10 - q * 16, cy + (n === 2 ? 58 : 36) * (u2 === u ? 1 : -1), fly + 0.03, n === 2 ? 0.56 : 0.42);
          if (n === 2) shoot(x2, y2, cx + 30, cy + (u2 === u ? -96 : 88), fly + 0.05, 0.46);
        }
      });
      aims.push(T2);
      const m = n;
      (async () => {
        await till(REL + gap[m] + fly - 0.02);
        shake([6, 7, 9][m]);
        ice([0.7, 0.8, 1][m]);
        big("sfx_boom", [0.4, 0.5, 1][m]);
        if (m === 2) {
          snd("crash", 1);
          setTimeout(() => stop(120), 40);
        }
        const s0 = S.shake;
        b._aoe = 1;
        try {
          for (const [P, g] of aims[m]) {
            if (!P.alive) continue;
            const [cx, cy] = chest(P);
            burst(cx, cy, [0.9, 0.95, 1.3][m]);
            knock(P, [20, 24, 58][m]);
            applyDamage(P, Math.max(1, Math.round(P.maxhp * C.SALVO * (quick ? C.ALLK : 1) * half * part[m] * (g < 1 ? g * C.GUARD : 1) * (0.95 + Math.random() * 0.1))), false);
            S.flash = 0;
            S.shake = s0;
          }
        } finally {
          b._aoe = 0;
        }
      })();
    }
    await till(REL + gap[2] + fly + 0.4);
    for (const [P, g] of L) if (g === 1) cold(P, b);
    if (!quick) dark(0, 400);
    await till(REL + gap[2] + fly + (quick ? 0.45 : 0.75));
    return true;
  }
  async function call(e, b) {
    await refill(b, e, true);
    e._all = 1;
    e._allHp = e.hp;
    e._allAt = e.turn + C.AGAIN;
    play(e, "howl", { tl: [[0, 0], [0.22, 2], [0.36, 4], [0.5, 8], [1.7, 14], [2, 18], [2.3, 22.9]] });
    flare(e, 0.25);
    snd("horn", 1);
    snd("howl3", 1, 320);
    bows("aim", 0.3);
    label("三军听令", "#e8f4ff", 84);
    say(e, "charge_huxiao", "风雪——听令！", 1.9);
    rear(e, 2.2);
    {
      const o = { x: e.x + 10, y: e.y + 16, ax: 358, ay: 640 };
      dark(0.45, 300);
      setTimeout(() => {
        if (e._all === 1) dark(0, 500);
      }, 1700);
      light("howl_back", { ...o, from: 3, to: 14, k: 1.52, layer: 0, at: 0.2, halo: 0.6, core: 0, gy: 622 });
      light("howl_front", { ...o, from: 2, to: 11, k: 1.52, at: 0.2, a: 0.8, halo: 0.35, core: 0 });
      light("roar", { from: 0, to: 11, pos: mouth(e), ax: 600, ay: 482, k: 1.5, at: 0.55, halo: 0.6, core: 0.1, gy: 610, fade: 0.75 });
    }
    const r = await (e._stopN ? H.charge(e, "他撑着长戟又是一声长啸，烽火台上弓弦拉满——这一回打不断了，防御！", "这一回打不断，防御！") : H.charge(e, "他举戟长啸，台上弓弦拉满、风雪里马蹄声近——趁现在打断他！", "趁他长啸，打断他！"));
    if (e._charge) glint(e, b);
    return r;
  }
  async function allout(e, b) {
    e._all = 2;
    e._fired = 1;
    e._salvo = 0;
    e._charge = null;
    label("三军齐发", "#e8f4ff", 100);
    say(e, "cry", "关外的东西，一个也不许进来！", 3.2);
    snd("horn", 0.9);
    dark(0.42, 220);
    play(e, "howl", { sp: 1.2 });
    rear(e, 1.15);
    await sleep(260);
    await volley(e, b, true);
    await cavalry(e, b, 0.75 * C.CAV, true);
    const top = heroes(b).sort((a, c) => c.hp - a.hp)[0];
    if (top) await leap(e, b, top, "踏月跃劈", 1.35, { z: 1.31, big: 1 });
    for (const P of heroes(b)) {
      P.gauge = Math.min(P.gauge, -45);
      floatText(P.x, P.y - P.h - 34, "震慑", "#cfe8ff", 38);
    }
    dark(0, 420);
    play(e, "tired");
    await H.tired(e);
    return true;
  }
  applyDamage = /* @__PURE__ */ ((o) => function(t, d) {
    const live = !!(t && t.alive), r = o.apply(this, arguments);
    try {
      if (live && t._hw && !t.alive) {
        bury(t);
        ice(0.9);
        const e = ST && ST.b.enemies.find((u) => u._bh);
        if (e && e._salvo && e._charge && !on().length) {
          e._salvo = 0;
          e._charge = null;
          floatText(640, 300, "弓卫已倒，攒射落空！", "#ffe27a", 46, 1.6, BRUSH);
        }
      }
      if (live && t._bh && !t.alive) disband();
      if (t && t._all === 1 && t._charge && t.alive && !t._stopN && t._allHp - t.hp >= t.maxhp * C.STOP) {
        t._charge = null;
        t._break = 1;
        t._all = 2;
        t._stopN = 1;
        t._allAt = t.turn + 1;
        t._salvo = 0;
        bows("ready", 0.2);
        play(t, "tired");
        grow(t, 1, 200);
        floatText(t.x + 90, t.y - t.h - 90, "打断！", "#ffe27a", 60, 1.6, BRUSH);
        shake(9);
      }
    } catch (e) {
    }
    return r;
  })(applyDamage);
  async function rage(e, b) {
    e._p3 = 1;
    e._tw = Object.assign({}, e._tw, { f2name: "人虎合一" });
    e._charge = null;
    e._break = 0;
    e.turn = 0;
    for (const P of heroes(b)) delete P.buffs.def;
    await dashBack(e, 160);
    const rd = ready(3, 8e3, "mount", "howl", "idle");
    const till = clock(1);
    e._break = 1;
    play(e, "tired");
    snd("growl", 1);
    dark(0.6, 400);
    await till(0.45);
    vox("order");
    duck(2.4, 0.3);
    sub("虎卫……听令……", 2.3);
    snd("horn", 0.8, 1500);
    await till(2);
    for (const id of ["howl_back", "howl_front"]) prep(id, 0, 8);
    await rd;
    const go = clock(1), at2 = { x: C.POS3[0], y: C.POS3[1] + 34, ax: 358, ay: 640 };
    snd("rise", 1);
    light("howl_front", { ...at2, x: e.x + 40, from: 0, to: 9, k: 1.4, halo: 0.6, core: 0.1 });
    light("howl_back", { ...at2, x: e.x + 40, from: 0, to: 9, k: 1.4, halo: 0.6, core: 0, gy: 624 });
    await go(8 / 24);
    e._break = 0;
    {
      const old = IMG[b.cfg.bg];
      stage(b);
      if (old && old.width) addFx({ life: 0.75, layer: 0, draw(f) {
        ctx.save();
        ctx.globalAlpha *= c01(1 - f.t / 0.7);
        drawImageFit(old, 0, 0, W, 720);
        ctx.fillStyle = `rgba(0,0,20,${0.15 + (b.dim || 0)})`;
        ctx.fillRect(0, 0, W, 720);
        ctx.restore();
      } });
    }
    wear(e, 3);
    play(e, "mount");
    shake(9);
    boom(1);
    ice(1);
    dark(0.45, 500);
    burst(C.POS3[0] + 30, 430, 1.2);
    light("howl_back", { ...at2, from: 7, to: 24, fps: 18, k: 1.52, layer: 0, fade: 0.6, halo: 0.45, core: 0, gy: 624 });
    light("howl_front", { ...at2, from: 7, to: 22, fps: 18, k: 1.52, a: 0.8, fade: 0.45, halo: 0.3, core: 0 });
    await go(1.3);
    e.name = "白虎 · 玄锋「人虎合一」 Lv" + e.lv;
    e.atk = e._atk0b = Math.round(e._atk0 * C.ATK3);
    e.spd = C.SPD3;
    play(e, "howl", { tl: [[0, 0], [0.22, 2], [0.36, 4], [0.5, 8], [1.5, 14], [1.9, 18], [2.2, 22.9]] });
    flare(e, 0.15);
    snd("howl3", 1, 120);
    label("人虎合一", "#e8f4ff", 92);
    rear(e, 2.2);
    light("roar", { from: 0, to: 11, pos: mouth(e), ax: 600, ay: 482, k: 1.5, at: 0.5, halo: 0.6, core: 0.1, gy: 610, fade: 0.75 });
    try {
      if (window.R1276) R1276.play();
    } catch (er) {
    }
    await go(2.35);
    vox("hold");
    duck(5.1, 0.35);
    sub("随本将，再守最后一阵——北关不破！", 5);
    await go(2.8);
    shake(9);
    dark(0, 600);
    const T1 = nowS();
    await raise(b, e);
    await sleep(Math.max(0, 2.75 - (nowS() - T1)) * 1e3);
    play(e, "howl", { tl: [[0, 0], [0.2, 2], [0.34, 4], [0.48, 8], [1, 14], [1.4, 18], [1.7, 22.9]] });
    flare(e);
    snd("howl3", 0.5, 60);
    rear(e, 1.6);
    light("howl_front", { ...at2, from: 2, to: 11, k: 1.52, at: 0.1, a: 0.85, halo: 0.4, core: 0 });
    await sleep(1720);
    return true;
  }
  function fallen3(u) {
    const B = u._bh, s = M.body[3].fall;
    if (!B.dead) {
      B.dead = nowS();
      snd("growl", 0.8);
      disband();
    }
    let i = Math.min(s.n - 1, Math.floor((nowS() - B.dead) * s.fps));
    cue(s, i);
    if (SKIP[3].fall[i] != null) i = SKIP[3].fall[i];
    ctx.save();
    ctx.translate(u.x + (u.ox || 0), u.y + (u.oy || 0));
    if (cell(s, i, B.k)) B.last = [s, i];
    else if (B.last) cell(B.last[0], B.last[1], B.k);
    ctx.restore();
  }
  AI.tw_baihu = async (e, b) => {
    if (e._turnNow && !e._p3) {
      e._turnNow = 0;
      if (e._ph2 ? HAS3 : true) return e._ph2 ? rage(e, b) : morph(e, b);
    }
    if (!e._ph2) {
      const t = (e.turn + 2) % 4;
      if (t === 3) return H.charge(e, "长戟拄地，风雪倒卷——「虎啸」，防御！");
      if (t === 0 && e._charge) return H.aoe(e, b, "虎啸", "fx3_slash_blue", 1.3, "#e8f4ff", (P, g) => {
        if (!g && P.alive) {
          P.gauge = -60;
          floatText(P.x, P.y - P.h - 30, "震慑", "#cfe8ff", 36);
        }
      });
      await H.strike(e, b, pick(b), "长戟横扫", 1.05, "fx3_slash_blue");
      return true;
    }
    const top = () => heroes(b).sort((a, c) => c.hp - a.hp)[0];
    if (!e._p3) {
      const t = (e.turn + 2) % 4;
      if (t === 3) {
        snd("growl", 0.8);
        return H.charge(e, "它伏低身子，寒光往口中聚——「白虎噬」，防御！");
      }
      if (t === 0 && e._charge) return bite(e, b, top(), 5, 0);
      if (t === 2) return combo(e, b, pick(b), "连爪", 0.62);
      return slam(e, b, pick(b), "扑击", 1);
    }
    const act3 = async () => {
      if (!stage(b).up) await raise(b, e);
      if (e._all === 1) {
        if (e._charge) {
          e.turn--;
          return allout(e, b);
        }
        e._all = 2;
        bows("ready", 0.2);
      }
      if (e._last && !e._fired) {
        if (e._charge) return allout(e, b);
        e._stopN = 1;
        return call(e, b);
      }
      if (e._salvo) {
        const sh = e._charge && on().length;
        e._salvo = 0;
        if (sh) return volley(e, b);
        e._charge = null;
        bows("ready", 0.2);
      }
      if (e.hp <= e.maxhp * C.LOW && (e._allAt == null || e.turn >= e._allAt)) return call(e, b);
      const m = e._mv = (e._mv || 0) + 1;
      if (m % 2 && stage(b).qi > C.KEEP) await cavalry(e, b, C.CAV);
      else if (m % 2) await sweep(e, b, pick(b), "长戟横扫", 1.05);
      else await leap(e, b, top(), "踏月跃劈", 1.35);
      if (e.alive && !on().length) await refill(b, e);
      if (e.alive && on().length && heroes(b).length) {
        e._salvo = 1;
        bows("aim", 0.3);
        snd("draw", 0.8);
        await H.charge(e, "烽火台上弓手上弦——「攒射」，防御！");
      }
      return true;
    };
    const done = await act3();
    if (e.alive && !e._charge) await refill(b, e);
    return done;
  };
  if (typeof startBattle === "function") startBattle = /* @__PURE__ */ ((o) => function(cfg) {
    try {
      for (const e of cfg && cfg.enemies || []) if (isXF(e) && !e._hpk) {
        e._hpk = 1;
        e.maxhp = Math.round(e.maxhp * (C.HPK || 1));
        e.hp = Math.round(e.hp * (C.HPK || 1));
        e.spd = C.SPD1;
        e.atk = Math.round(e._atk0 * C.ATK1);
      }
    } catch (x) {
    }
    const r = o.apply(this, arguments);
    try {
      if (cfg && (cfg.enemies || []).some(isXF)) {
        ST = null;
        tips = null;
        blade();
        setTimeout(() => load(2), 1500);
        setTimeout(() => sub("关外的东西，一个也不许进来。", 3.1), 720);
      }
    } catch (e) {
    }
    return r;
  })(startBattle);
  try {
    const V0 = window.R473 && R473.VO_HAVE, has0 = Set.prototype.has;
    if (V0) V0.has = function(k) {
      const r = has0.call(this, k);
      if (r && /^xuanfeng_/.test(k) && VO[k.slice(9)] && typeof battle !== "undefined" && battle && (battle.enemies || []).some(isXF)) {
        talk(k.slice(9));
        return false;
      }
      return r;
    };
  } catch (e) {
  }
  window.R1174 = { C, M, sub, talk, talking, say, light, snap, play, slam, combo, roar, bite, fxp, morph, rage, wear, load, ready, img, has3: () => REELS[3].every((r) => BIN[r] && BIN[r].b) && ok(img("field.webp")) && ok(img("tower.webp")), stage, bows, TW, HW, VIEW, sweep, leap, cavalry, volley, raise, call, allout, cold, recruit, refill, on, st: () => ST, live: () => [LIVE.size, Math.round(LB / 1048576)] };
})();
