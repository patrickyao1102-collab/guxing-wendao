(function() {
  if (window.R1805B || !window.R1805 || !window.R654 || !window.R1805BM || typeof drawUnit !== "function") return;
  const M = window.R1805BM, D = "r1805/", V = "?v=2", FPS = 24, nowS = () => performance.now() / 1e3, clamp = (a, l = 0, h = 1) => Math.max(l, Math.min(h, a)), smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const YI = () => {
    try {
      return localStorage.getItem("gx_r1805_mz") === "yi";
    } catch (e) {
      return false;
    }
  };
  const snd = (k, v = 1) => {
    try {
      playSnd(k, v);
    } catch (e) {
    }
  };
  const IM = {};
  function img(src) {
    let q = IM[src];
    if (!q) {
      const im = new Image();
      im.decoding = "async";
      q = IM[src] = { im, n: 0 };
      im.onerror = () => {
        if (q.n++ < 4) setTimeout(() => {
          im.src = src + V + "&r=" + q.n;
        }, 700 * q.n);
        else q.bad = 1;
      };
      im.src = src + V;
    }
    return q.im.complete && q.im.naturalWidth ? q.im : null;
  }
  let PB = null;
  const PQ = {}, picWant = /* @__PURE__ */ new Set();
  function pic(k) {
    const q = PQ[k];
    if (q) return q.complete && q.naturalWidth ? q : null;
    if (!PB) {
      PB = { b: null };
      const me = PB, get = (n) => fetch(D + "boss/pic.bin" + V + (n ? "&r=" + n : "")).then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.arrayBuffer();
      }).then((b) => {
        me.b = b;
      }).catch(() => {
        if (n < 5 && PB === me) setTimeout(() => get(n + 1), 800 * (n + 1));
      });
      get(0);
    }
    if (PB.b && M.pic[k]) {
      const im = PQ[k] = new Image(), u = URL.createObjectURL(new Blob([new Uint8Array(PB.b, M.pic[k][0], M.pic[k][1])], { type: "image/webp" }));
      im.onload = im.onerror = () => URL.revokeObjectURL(u);
      im.src = u;
    }
    return null;
  }
  const freePic = (re) => {
    for (const k in PQ) if (!re || re.test(k)) {
      try {
        PQ[k].removeAttribute("src");
      } catch (e) {
      }
      delete PQ[k];
    }
    if (!re) PB = null;
  };
  const freeIm = (re) => {
    for (const k in IM) if (!re || re.test(k)) {
      try {
        IM[k].im.onerror = null;
        IM[k].im.removeAttribute("src");
      } catch (e) {
      }
      delete IM[k];
    }
  };
  const FM = {};
  class Film {
    constructor(src, m) {
      this.m = m;
      this.off = [];
      let o = 0;
      for (const n of m.len) {
        this.off.push(o);
        o += n;
      }
      this.fr = /* @__PURE__ */ new Map();
      this.buf = null;
      this.last = null;
      const get = (n) => fetch(src + V + (n ? "&r=" + n : "")).then((r) => {
        if (!r.ok) throw Error(r.status);
        return r.arrayBuffer();
      }).then((b) => {
        this.buf = b;
      }).catch((e) => {
        if (n < 5) setTimeout(() => get(n + 1), 800 * (n + 1));
        else this.bad = 1;
      });
      get(0);
    }
    ready() {
      return !!(this.buf || this.bad);
    }
    prime(f, k = 10, loop) {
      if (!this.buf) return;
      const n = this.m.n;
      for (let i = 0; i < k; i++) {
        let j = f + i;
        if (j >= n) {
          if (!loop) break;
          j %= n;
        }
        if (this.fr.has(j) || !this.m.len[j]) continue;
        const q = { bm: null };
        this.fr.set(j, q);
        createImageBitmap(new Blob([new Uint8Array(this.buf, this.off[j], this.m.len[j])], { type: "image/webp" })).then((b) => {
          if (this.fr.get(j) === q) q.bm = b;
          else b.close();
        }).catch(() => {
          this.fr.delete(j);
        });
      }
      for (const [j, q] of this.fr) {
        const ah = (j - f + n) % n;
        if (loop ? ah > k + 2 && ah < n - 3 : j < f - 3 || j > f + k + 4) {
          if (q.bm && q.bm !== this.last) q.bm.close && q.bm.close();
          this.fr.delete(j);
        }
      }
    }
    at(f, loop) {
      this.prime(f, 10, loop);
      const q = this.fr.get(f);
      if (q && q.bm) {
        if (this.last && this.last !== q.bm && ![...this.fr.values()].some((x) => x.bm === this.last)) try {
          this.last.close();
        } catch (e) {
        }
        this.last = q.bm;
        return q.bm;
      }
      return this.m.len[f] ? this.last : null;
    }
    clear() {
      for (const q of this.fr.values()) if (q.bm) try {
        q.bm.close();
      } catch (e) {
      }
      this.fr.clear();
      if (this.last) try {
        this.last.close();
      } catch (e) {
      }
      this.last = null;
    }
  }
  const fxf = (k) => FM["fx/" + k] || (FM["fx/" + k] = new Film(D + "fx/" + k + ".bin", M.fx[k]));
  const guf = (k) => FM["g/" + k] || (FM["g/" + k] = new Film(D + "boss/gui_" + k + ".bin", M.gui.clips[k]));
  const dmf = (k) => FM["dm/" + k] || (FM["dm/" + k] = new Film(D + "boss/dm_" + k + ".bin", M.dm.L[k]));
  const freeFilm = (re) => {
    for (const k in FM) if (!re || re.test(k)) {
      FM[k].clear();
      delete FM[k];
    }
  };
  const pad = (n) => String(n).padStart(3, "0"), O = R654.FM;
  const FORM = [
    { name: "负城庙祝", kind: "seq", o: O[0], h: 360, ref: O[0].ref, sk: { attack: ["yinxiang", 22], skill: ["beixing", 31], skill2: ["wanhu", 23], skill3: ["fengcheng", 23] } },
    { name: "负城山神", kind: "seq", o: O[1], h: 414, ref: O[1].ref, z: 0.94, at: [12, 22], sk: { attack: ["koushan", 15], skill: 0, skill2: ["qiandeng", 21], skill3: ["gucheng", 21] } },
    {
      name: "巨龟山神",
      kind: "gui",
      h: 390,
      ref: [460, 513],
      z: 0.9,
      at: [0, 24],
      clips: {
        idle: { n: 72, loop: 1, f: "idle" },
        hit: { n: 12, f: "hit" },
        roar: { n: 34, f: "roar" },
        death: { n: 60, hold: 1, f: "down" },
        attack: { n: 36, hit: 19, f: "atk", tg: "单体", m: 1.1, name: "" },
        skill: { n: 60, hit: 34, f: "lg", tg: "群体", m: 0.8, name: "灵龟叩地", vo: "g3" },
        skill2: { n: 72, hit: 44, f: "yc", tg: "群体", m: 0.8, name: "孤灯守城", vo: "g4" },
        skill3: { n: 72, hit: 44, f: "yc", tg: "群体", m: 1, name: "一城压印" }
      },
      sk: { attack: ["koushan", 15], skill: ["linggui", 62], skill2: ["gudeng", 62], skill3: ["yicheng", 62] }
    }
  ];
  const YIC = { idle: { n: 84, loop: 1, s: "idle" }, attack: { n: 24, hit: 13, s: "offer" }, skill: { n: 24, hit: 13, s: "slam" }, skill2: { n: 24, hit: 14, s: "phase" }, skill3: { n: 51, hit: 23, s: "seal", from: 21 }, hit: { n: 24, s: "hit" } };
  const DMC = { n: M.dm.n, hit: M.dm.hit, name: "地脉翻身", tg: O[1].clips.skill.tg, m: O[1].clips.skill.m, dm: 1 };
  const clipOf = (fi, k) => fi === 1 && k === "skill" ? DMC : fi === 0 && YI() ? Object.assign({}, O[0].clips[k], YIC[k]) : FORM[fi].kind === "gui" ? FORM[fi].clips[k] : O[fi].clips[k];
  const seqP = (fi, k, f) => "r654/" + O[fi].dir + k + "/" + pad(f + 1) + ".webp";
  const FEET = [[975, 615], [1115, 490], [1180, 640]], TWO = [[878, 495], [1092, 558]];
  const VOX = { g1: ["5021", "山都让你们打裂了……可城里的灯还亮着，我不能倒。站不住，我就趴着背！", 9.2], g2: ["5022", "他们走的时候，把这座城托给了我。他们一天不回来，我就背一天。", 8.8], g3: ["5023", "你们脚下踩的，是我的背。都给我趴下！", 5.95], g4: ["5024", "满城的灯都灭了，就剩这一盏。谁想吹灭它，先从我身上踏过去！", 10.1] };
  let VA = null;
  const said = {};
  function vox(k, keep) {
    const v = VOX[k];
    if (!v) return;
    try {
      const R = window.R657;
      if (R && R.SUB) Object.assign(R.SUB, { who: "巨龟", text: v[1], t0: nowS(), dur: v[2] + 0.5 });
      if (AUD && (AUD.muted || !AUD.mode)) return;
      if (localStorage.getItem("r227_vo_off") === "1") return;
      if (VA) VA.pause();
      VA = new Audio(D + "vo/" + v[0] + ".mp3" + V);
      VA.volume = 0.98;
      VA.play().catch(() => {
      });
    } catch (e) {
    }
  }
  function preload(fi) {
    let ok = true;
    const want = (L) => {
      for (const p of L) if (!img(p)) ok = false;
    };
    if (FORM[fi].kind === "gui") {
      for (const k of ["idle", "atk", "lg", "yc", "hit", "roar", "down"]) if (!guf(k).ready()) ok = false;
      if (guf("idle").ready()) guf("idle").prime(0, 10, 1);
    } else if (fi === 0 && YI()) want(Object.values(M.mz).flatMap((m) => m.sh).map((s) => D + "boss/" + s));
    else for (const k in O[fi].clips) {
      if (fi === 1 && k === "skill") {
        for (const j in M.dm.L) if (!dmf(j).ready()) ok = false;
        continue;
      }
      const L = [];
      for (let f = 0; f < O[fi].clips[k].n; f++) L.push(seqP(fi, k, f));
      want(L);
    }
    for (const k in FORM[fi].sk) if (FORM[fi].sk[k]) {
      for (const s of ["_b", "_f"]) if (!fxf(FORM[fi].sk[k][0] + s).ready()) ok = false;
    }
    return ok;
  }
  const TR = [
    { p: "a", n: 120, k: [["01_012", 0], ["01b_021", 14], ["02_031", 25], ["03_042", 36], ["04_059", 50], ["04b_066", 62], ["05_079", 72], ["06_094", 86], ["07_105", 99], ["08_120", 111]] },
    { p: "b", n: 144, k: [["01_014", 0], ["02_025", 18], ["02b_036", 31], ["03_052", 44], ["04_075", 62], ["05_092", 82], ["05b", 98], ["05c", 102], ["06_109", 106], ["07_118", 114], ["07b_129", 122], ["08_144", 134]] }
  ];
  const trP = (i, q) => "bian/" + TR[i].p + "_" + q[0], trReady = (i) => TR[i].k.map((q) => pic(trP(i, q))).concat(STG(i + 1).map(pic)).every(Boolean);
  const mine = (u) => !!(u && u._f5b), bossU = () => {
    try {
      return battle && battle.enemies && battle.enemies.find(mine);
    } catch (e) {
      return null;
    }
  };
  if (window.R846Memory) R846Memory.onBattleEnd(() => {
    FXQ.length = 0;
    DM.q = null;
    for (const k in said) delete said[k];
    setTimeout(() => {
      if (typeof battle !== "undefined" && battle) return;
      freeIm();
      freeFilm();
      freePic();
      for (const k in IMG) if (/^__f5(t|bg)\d/.test(k)) delete IMG[k];
    }, 400);
  });
  const ST = (u) => u._f5s || (u._f5s = { form: 0, clip: "idle", t0: nowS(), last: null, trans: null, pend: 0 });
  const segOf = (u) => u.hp <= 0 ? 2 : Math.min(2, Math.floor((1 - u.hp / u.maxhp) * 3 + 1e-9));
  function mirror(u) {
    const s = ST(u), r = R654.st(u);
    r.form = Math.min(1, s.form);
    r.last = { fi: r.form, im: null };
    r.pend = r.form;
    if (s.form < 2) {
      r.clip = s.clip;
      r.t0 = s.t0;
    } else {
      r.clip = "idle";
    }
  }
  function play(u, k) {
    const s = ST(u);
    s.clip = k;
    s.t0 = nowS() + 0.5 / FPS;
    mirror(u);
  }
  function frameOf(u) {
    const s = ST(u);
    let c = clipOf(s.form, s.clip), f = Math.max(0, Math.floor((nowS() - s.t0) * FPS + 1e-6));
    if (f >= c.n) {
      if (c.loop) f %= c.n;
      else if (c.hold) f = c.n - 1;
      else {
        s.clip = "idle";
        s.t0 = nowS() - 1 / FPS;
        mirror(u);
        c = clipOf(s.form, "idle");
        f = 1;
      }
    }
    return [s.clip, f, c];
  }
  const OLDBG = () => {
    try {
      return localStorage.getItem("gx_r1805_bg") === "old";
    } catch (e) {
      return false;
    }
  };
  const bgK = (fi) => OLDBG() ? [null, "bg2", "bg3"][fi] : ["t0", "t1", M.pic.t2 ? "t2" : "t1"][fi], LAY = [["paper", "maple", "ginkgo", "flame"], ["paper", "maple", "ginkgo", "flame", "stones"], ["paper", "maple", "ginkgo", "flame", "stones", "lamp"]], STG = (i) => [bgK(i), ...LAY[i]].filter((k) => k && M.pic[k]);
  const setBg = (fi) => {
    const k = bgK(fi), bg = k && pic(k), n = "__f5" + k;
    if (bg && battle && battle.cfg.bg !== n) {
      IMG[n] = bg;
      battle.cfg.bg = n;
    }
  };
  const RN = /* @__PURE__ */ (() => {
    let s = 77;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
  })(), STONE = Array.from({ length: 22 }, (_, i) => ({ i: i % 16, x: RN(), p: RN(), sp: 0.5 + RN(), w: 14 + 34 * RN() ** 2, r: RN() * 6.28, vr: (RN() - 0.5) * 0.5, near: i > 17 })), LAMP = Array.from({ length: 11 }, () => ({ x: RN(), y: RN(), p: RN(), sp: 0.4 + 0.6 * RN(), w: 20 + 40 * RN() ** 2, f: Math.floor(RN() * 12) })), PAPER = Array.from({ length: 12 }, () => ({ x: RN(), p: RN(), sp: 0.5 + 0.7 * RN(), w: 60 + 80 * RN(), f: 4 + Math.floor(RN() * 8), flip: RN() < 0.5 }));
  const LEAF = Array.from({ length: 30 }, (_, i) => ({ k: i % 3 ? "maple" : "ginkgo", x: i % 3 ? 0.55 + 0.62 * RN() : -0.05 + 0.45 * RN(), y: RN(), p: RN(), sp: 0.6 + 0.7 * RN(), w: i > 25 ? 30 + 14 * RN() : 12 + 12 * RN(), r: RN() * 6.28, f: Math.floor(RN() * 24), near: i > 25 })), CELL = { maple: [221, 223], ginkgo: [227, 209], flame: [173, 305] }, FIRE = [[470, 249, 34, 0], [815, 249, 34, 9], [1038, 391, 36, 17]];
  const cell = (k, f) => [f % 6 * CELL[k][0], Math.floor(f / 6) * CELL[k][1], CELL[k][0], CELL[k][1]];
  function stage(fi, near) {
    const t = nowS();
    if (!near) setBg(fi);
    if (!OLDBG()) {
      const fl = !near && pic("flame");
      if (fl) for (const [x, y, w, o] of FIRE) {
        const h = w * 305 / 173;
        ctx.drawImage(fl, ...cell("flame", Math.floor(t * 14 + o) % 24), x - w / 2, y - h, w, h);
      }
      for (const q of LEAF) {
        if (q.near !== near) continue;
        const im = pic(q.k);
        if (!im) continue;
        const u = (q.p + t * 0.045 * q.sp) % 1, up = fi === 2 ? 1 : 0, wd = (fi ? 1.5 : 1) * (Math.sin(t * 0.9 * q.sp + q.p * 20) * 26 - u * 130), x = q.x * W + wd, y = up && q.f % 2 ? H * (1.02 - u * 0.95) : H * (-0.04 + u * 1.06), a = clamp(Math.min(u * 9, (1 - u) * 7)), C = CELL[q.k], w = q.w;
        ctx.save();
        ctx.globalAlpha *= a;
        ctx.translate(x, y);
        ctx.rotate(q.r + Math.sin(t * 1.3 * q.sp + q.p * 9) * 0.9);
        ctx.drawImage(im, ...cell(q.k, Math.floor(t * 13 * q.sp + q.f) % 24), -w / 2, -w / 2, w, w * C[1] / C[0]);
        ctx.restore();
      }
    }
    const st = fi && pic("stones");
    if (st) for (const q of STONE) {
      if (q.near !== near) continue;
      const u = (q.p + t * 0.035 * q.sp) % 1, x = (near ? q.x < 0.5 ? q.x * 0.3 : 0.72 + q.x * 0.3 : 0.06 + q.x * 0.66) * W + Math.sin(t * 0.5 + q.r) * 9, y = H * (near ? 1.06 : 0.9) - u * H * (near ? 0.5 : 0.62) + Math.sin(t * 1.1 + q.r * 3) * 5, w = q.w * (near ? 2 : 1) * (0.8 + 0.2 * fi), a = clamp(Math.min(u * 7, (1 - u) * 5));
      ctx.save();
      ctx.globalAlpha *= a * (near ? 0.95 : 0.9);
      ctx.translate(x, y);
      ctx.rotate(q.r + t * q.vr);
      if (fi === 2 && OLDBG()) ctx.filter = "brightness(.72)";
      ctx.drawImage(st, q.i % 4 * 180, Math.floor(q.i / 4) * 180, 180, 180, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
    const lp = fi === 2 && !near && pic("lamp");
    if (lp) for (const q of LAMP) {
      const u = (q.p + t * 0.012 * q.sp) % 1, x = (1.08 - u * 1.2) * W, y = (0.08 + 0.36 * q.y) * H + Math.sin(t * 0.6 + q.f) * 10 - u * 40, f = Math.floor(t * 9 * q.sp + q.f) % 12, w = q.w * (1.1 - 0.3 * u), a = clamp(Math.min(u * 8, (1 - u) * 6));
      ctx.save();
      ctx.globalAlpha *= a * 0.95;
      ctx.drawImage(lp, f % 4 * 246, Math.floor(f / 4) * 300, 246, 300, x - w / 2, y - w * 0.6, w, w * 1.22);
      ctx.restore();
    }
    const pp = near === (fi === 0) ? null : pic("paper");
    if (pp) for (const q of PAPER.slice(0, fi ? 12 : 6)) {
      const u = (q.p + t * 0.05 * q.sp) % 1, x = (fi ? q.x : 1.05 - u * 1.1 + q.x * 0.3) * W + Math.sin(t * 0.8 * q.sp + q.p * 9) * 40, y = (fi ? 0.98 - u * 0.95 : 0.05 + u * 0.85) * H, a = clamp(Math.min(u * 6, (1 - u) * 5)) * 0.8, f = q.f;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 0.9 + q.p * 7) * 0.6);
      if (q.flip) ctx.scale(-1, 1);
      ctx.drawImage(pp, f % 4 * 345, Math.floor(f / 4) * 360, 345, 360, -q.w / 2, -q.w / 2, q.w, q.w * 1.04);
      ctx.restore();
    }
  }
  const DM = { q: null, f3: 0 }, dmF = () => DM.q ? Math.floor((nowS() - DM.q.t0) * FPS + 1e-6) : -1;
  function dmDraw(k) {
    const f = dmF();
    if (f < 0) return false;
    const n = M.dm.n, i = Math.min(f, n - 1), fade = f < n ? 1 : k === "b" || k === "y" ? 0 : 1 - (f - n + 1) / 24;
    if (fade <= 0) return false;
    const F = dmf(k), p = M.dm.L[k].pos[i];
    if (!p) {
      F.prime(i);
      return false;
    }
    const bm = F.at(i);
    if (!bm) return false;
    const z = W / 1920;
    ctx.save();
    ctx.globalAlpha *= fade;
    ctx.drawImage(bm, p[0] * z, p[1] * z, p[2] * z, p[3] * z);
    ctx.restore();
    return true;
  }
  function dmStart(P) {
    DM.q = { t0: nowS(), P: battle.P === P ? P : null, sh: 0 };
    for (const k in M.dm.L) dmf(k).prime(0, 12);
    return DM.q;
  }
  function dmTick() {
    const f = dmF(), q = DM.q;
    if (!q) return;
    while (q.sh < M.dm.shake.length && f + 1 >= M.dm.shake[q.sh][0]) {
      S.shake = Math.max(S.shake || 0, M.dm.shake[q.sh][1]);
      if (q.sh === 0) snd("sfx_boom", 0.9);
      q.sh++;
    }
    if (f >= M.dm.n + 24) DM.q = null;
  }
  const FXQ = [];
  function startFx(fi, k, tgt) {
    const [n, hit] = FORM[fi].sk[k], c = clipOf(fi, k), hs = battle.heroes.filter((h) => h && h.alive);
    let dx = 0, dy = 0;
    if (fi === 2 && k !== "attack") {
      const all = battle.heroes;
      dx = (all[0].x + (all[1] || all[0]).x - (TWO[0][0] + TWO[1][0])) / 2;
      dy = (all[0].y + (all[1] || all[0]).y - (TWO[0][1] + TWO[1][1])) / 2 + 14;
    } else if (c.tg !== "群体" && tgt) {
      dx = tgt.x - FEET[0][0];
      dy = tgt.y - FEET[0][1];
    } else if (hs.length === 3) {
      const H2 = hs.map((h) => [h.x, h.y]).sort((a, b) => a[0] - b[0]);
      for (let i = 0; i < 3; i++) {
        dx += (H2[i][0] - FEET[i][0]) / 3;
        dy += (H2[i][1] - FEET[i][1]) / 3;
      }
    }
    const lead = c.hit - hit;
    const q = { n, m: M.fx[n + "_b"].n, hit, dx, dy, t0: nowS() + lead / FPS, dim: fi === 2 && k !== "attack" ? 0.3 : k === "attack" ? 0.12 : 0.24 };
    for (const s of ["_b", "_f"]) fxf(n + s).prime(0, 12);
    FXQ.push(q);
    return q;
  }
  function fxFrame(q, side) {
    const f = Math.floor((nowS() - q.t0) * FPS + 1e-6);
    if (f < 0) return;
    if (f >= q.m) return true;
    const F = fxf(q.n + side), bm = F.at(f);
    if (!bm) return;
    const b = F.m.box;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(bm, b[0] + q.dx, b[1] + q.dy, b[2] - b[0], b[3] - b[1]);
    ctx.restore();
  }
  drawFx = /* @__PURE__ */ ((o) => function(layer) {
    const L = layer || 0, BU = bossU();
    if (BU && L === 0) try {
      stage(ST(BU).form, false);
      if (DM.q) {
        DM.f3 = 0;
        dmTick();
        dmDraw("g");
      }
    } catch (e) {
    }
    if (L === 0 && FXQ.length && BU) for (const q of FXQ) {
      const f = (nowS() - q.t0) * FPS, a = smooth(f / Math.max(8, q.hit * 0.6)) * (1 - smooth((f - q.hit - 14) / 22));
      if (a > 0) {
        ctx.save();
        ctx.globalAlpha *= q.dim * a;
        ctx.fillStyle = "#120d1c";
        ctx.fillRect(-W, -H, 3 * W, 3 * H);
        ctx.restore();
      }
      fxFrame(q, "_b");
    }
    if (L === 1 && DM.q && BU) {
      if (!DM.f3) dmDraw("f");
      dmDraw("d");
    }
    const r = o.apply(this, arguments);
    if (L === 1 && FXQ.length) {
      for (let i = FXQ.length - 1; i >= 0; i--) if (fxFrame(FXQ[i], "_f")) FXQ.splice(i, 1);
    }
    if (BU && L === 1) try {
      stage(ST(BU).form, true);
    } catch (e) {
    }
    return r;
  })(drawFx);
  applyDamage = /* @__PURE__ */ ((o) => function(t, d) {
    try {
      if (mine(t) && t.alive) {
        const s = ST(t);
        mirror(t);
        if (s.trans) d = 0;
        else if (s.form < 2) {
          const floor = s.form === 0 ? Math.ceil(t.maxhp / 3) + 1 : 1;
          if (t.hp - d < floor) d = Math.max(0, t.hp - floor);
        }
      }
    } catch (e) {
    }
    arguments[1] = d;
    return o.apply(this, arguments);
  })(applyDamage);
  try {
    Object.defineProperty(IMG, "__f5b_none", { get() {
      return void 0;
    }, configurable: true });
  } catch (e) {
  }
  function setForm(u, fi) {
    const s = ST(u), F = FORM[fi];
    s.form = fi;
    s.clip = "idle";
    s.t0 = nowS() - 0.5 / FPS;
    s.last = null;
    s.pend = fi;
    const at = F.at || [0, 0];
    u.x = F.ref[0] + at[0];
    u.y = F.ref[1] + at[1];
    u.h = F.h;
    u.name = F.name;
    u._noR377 = fi === 2;
    u.ox = u.oy = 0;
    mirror(u);
  }
  function bodyAt(u, k, f, c) {
    const s = ST(u), F = FORM[s.form];
    let im = null, r = null;
    if (c.dm) {
      c = O[1].clips.idle;
      k = "idle";
      f = 0;
    }
    if (F.kind === "gui") {
      const G = M.gui, cl = G.clips[c.f], bm = guf(c.f).at(f, c.loop), z = 0.465 / G.k;
      if (bm) {
        im = bm;
        r = [F.ref[0] + ((cl.box[0] - G.ox) / G.k - 893) * 0.465, F.ref[1] + ((cl.box[1] - G.oy) / G.k - 972) * 0.465, (cl.box[2] - cl.box[0]) * z, (cl.box[3] - cl.box[1]) * z];
      }
    } else if (s.form === 0 && YI()) {
      const m = M.mz[c.s], i = f + (c.from || 0), sh = img(D + "boss/" + m.sh[Math.floor(i / m.per)]), j = i % m.per, z = 400 / m.body;
      if (sh) {
        im = sh;
        r = [F.ref[0] - m.ax * z, F.ref[1] + 40 - m.ay * z, m.w * z, m.h * z, j % m.cols * m.w, Math.floor(j / m.cols) * m.h, m.w, m.h];
      }
    } else {
      const o = F.o, a = img(seqP(s.form, k, f));
      if (a) {
        im = a;
        r = [o.ref[0] - 900 * o.sc + c.crop[0] * o.sc, o.ref[1] - 1180 * o.sc + c.crop[1] * o.sc, c.crop[2] * o.sc, c.crop[3] * o.sc];
      }
    }
    return im ? { im, r } : null;
  }
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    if (DM.q && u && u.side === "hero" && bossU()) {
      if (!DM.f3 && u.y > 560) {
        DM.f3 = 1;
        dmDraw("f");
      }
      if (u === DM.q.P && u.alive && dmF() < M.dm.n && dmDraw("y")) {
        const kk = u.key, vk = u._vk;
        u._f5k = null;
        u.key = "__f5b_none";
        u._vk = void 0;
        try {
          return o.apply(this, arguments);
        } finally {
          u.key = kk;
          u._vk = vk;
        }
      }
    }
    if (u && u._f5k && u.side === "hero") {
      const q = u._f5k, a = (nowS() - q.t) / q.d;
      if (a >= 1 || !u.alive) u._f5k = null;
      else {
        const p = a < 0.1 ? a / 0.1 : (1 - (a - 0.1) / 0.9) ** 2, Y = u.y + (u.oy || 0);
        ctx.save();
        ctx.translate(q.w * p, -q.h * Math.sin(clamp(a / 0.4) * Math.PI));
        ctx.transform(1, 0, -q.l * p, 1, q.l * p * Y, 0);
        try {
          return o.apply(this, arguments);
        } finally {
          ctx.restore();
        }
      }
    }
    if (!mine(u) || u.side !== "enemy") return o.apply(this, arguments);
    const s = ST(u), t = nowS();
    if (s.b !== battle) {
      s.b = battle;
      s.dead = 0;
      s.trans = null;
      battle._r627lay = 1;
      battle._r654lay = battle;
      setForm(u, 0);
    }
    preload(s.form);
    mirror(u);
    if (u.alive) {
      const g = segOf(u);
      if (g > s.form && !s.trans) s.pend = s.form + 1;
      if (u.hurt > 0.6 && s.clip === "idle" && !s.hl) {
        play(u, "hit");
        s.t0 = t;
        s.hl = 1;
      }
      if (u.hurt < 0.2) s.hl = 0;
    } else if (!s.dead) {
      s.dead = t;
      if (s.form === 2) {
        s.clip = "death";
        s.t0 = t;
      }
      s.deadEnd = t + 60 / FPS + 1;
    }
    const [k, f, c] = frameOf(u), B = bodyAt(u, k, f, c) || s.last;
    if (!B && !u.alive) return;
    if (B) s.last = B;
    {
      const kk = u.key, mk = u._mk, kp = u._mkP;
      if (B) u.key = "__f5b_none";
      u._mk = null;
      u._mkP = null;
      try {
        if (u.alive) o.apply(this, arguments);
      } finally {
        u.key = kk;
        u._mk = mk;
        u._mkP = kp;
      }
    }
    if (!B) return;
    let ba = 1;
    if (s.form === 1 && DM.q && u.alive) {
      const f2 = dmF();
      if (f2 < M.dm.n && dmDraw("b")) {
        ba = f2 < 3 ? 1 - (f2 + 1) / 4 : f2 > M.dm.n - 4 ? 1 - (M.dm.n - f2) / 4 : 0;
        if (ba <= 0) return;
      }
    }
    let [x, y, w, h, sx, sy, sw, sh] = B.r;
    const z0 = FORM[s.form].z, rf = FORM[s.form].ref;
    if (z0) {
      x = rf[0] + (x - rf[0]) * z0;
      y = rf[1] + (y - rf[1]) * z0;
      w *= z0;
      h *= z0;
    }
    const dx = u.x + (u.ox || 0) - FORM[s.form].ref[0], dy = u.y + (u.oy || 0) - FORM[s.form].ref[1];
    if (s.form === 2) {
      const a = ctx.createRadialGradient(0, 0, 0, 0, 0, 330);
      a.addColorStop(0, "rgba(10,8,14,.55)");
      a.addColorStop(0.7, "rgba(10,8,14,.38)");
      a.addColorStop(1, "rgba(10,8,14,0)");
      ctx.save();
      ctx.translate(u.x + dx + 4 - 20, u.y - 6);
      ctx.scale(1.12, 0.1);
      ctx.fillStyle = a;
      ctx.fillRect(-340, -340, 680, 680);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= ba;
    if (u.alive && u.hurt > 0.5) ctx.filter = "brightness(1.45)";
    if (sw) ctx.drawImage(B.im, sx, sy, sw, sh, x + dx, y + dy, w, h);
    else ctx.drawImage(B.im, x + dx, y + dy, w, h);
    ctx.restore();
  })(drawUnit);
  function drawTrans(s) {
    const T = s.trans;
    if (!T) return;
    const Q = TR[T.i], f = clamp(Math.floor((nowS() - T.t0) * FPS + 1e-6), 0, Q.n - 1);
    let j = 0;
    while (j < Q.k.length - 1 && Q.k[j + 1][1] <= f) j++;
    const a = Q.k[j][1], e = j < Q.k.length - 1 ? Q.k[j + 1][1] : Q.n, im = pic(trP(T.i, Q.k[j])) || T.lim;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    if (!im) {
      ctx.fillStyle = "#0b0a12";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      return;
    }
    const p = j ? pic(trP(T.i, Q.k[j - 1])) : null, z = (q) => 1 + 0.035 * q, put = (m, q, al) => {
      ctx.globalAlpha = al;
      ctx.drawImage(m, W / 2 - W * z(q) / 2, H / 2 - H * z(q) / 2, W * z(q), H * z(q));
    };
    const k = (f - a) / Math.max(1, e - a);
    if (p && f - a < 3) put(p, 1, 1);
    put(im, k, p && f - a < 3 ? (f - a + 1) / 4 : 1);
    T.lim = im;
    const fl = f - a < 4 && j ? 0.28 * (1 - (f - a) / 4) : 0, out = Math.max(0, 1 - (Q.n - 1 - f) / 7), inn = Math.max(0, 1 - f / 6);
    if (fl + out + inn > 0) {
      ctx.globalAlpha = Math.min(1, fl + out * 0.9 + inn * 0.8);
      ctx.fillStyle = "#ffe6b0";
      ctx.fillRect(0, 0, W, H);
    }
    try {
      const U = window.R657 && R657.SUB, el = nowS() - (U ? U.t0 : 0);
      if (U && U.text && el < U.dur) {
        ctx.globalAlpha = clamp(Math.min(el * 4, (U.dur - el) * 3));
        ctx.font = `600 30px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        textOutline((U.who ? U.who + "：" : "") + U.text, W / 2, H * 676 / 720, "#f3e2ff", "#140620", 6);
      }
    } catch (e2) {
    }
    ctx.restore();
  }
  async function runTrans(u) {
    const s = ST(u), b = battle, i = s.form;
    b.state = "r1805";
    FXQ.length = 0;
    DM.q = null;
    for (let n = 0; n < 240 && !(trReady(i) && preload(i + 1)); n++) await sleep(50);
    if (battle !== b) return;
    s.trans = { i, t0: nowS() };
    if (i === 0) {
      const r = R654.st(u);
      r.trans = { t0: nowS() };
    } else vox("g1");
    snd("sfx_ult", 0.7);
    const ov = { draw: () => drawTrans(s) };
    if (S.overlay) S.overlay.push(ov);
    while (battle === b && nowS() - s.trans.t0 < TR[i].n / FPS) await nextFrame();
    if (S.overlay && S.overlay.includes(ov)) S.overlay.splice(S.overlay.indexOf(ov), 1);
    if (battle !== b) return;
    setForm(u, i + 1);
    s.trans = null;
    s.hl = 1;
    R654.st(u).trans = null;
    S.shake = 14;
    snd("sfx_boom", 0.8);
    freeIm(i === 0 ? /r654\/(?!sh)|boss\/mz/ : /r654/);
    freePic(i === 0 ? /bian\/a_|t0/ : /bian|bg2/);
    freeFilm(i === 0 ? /yinxiang|beixing|wanhu|fengcheng/ : /dm\/|qiandeng|gucheng/);
    floatText(u.x + 60, u.y - FORM[i + 1].h - 10, FORM[i + 1].name, "#ffd59a", 56, 1.4, BRUSH);
    if (i === 1) {
      play(u, "roar");
      s.t0 = nowS();
      await sleep(1300);
    }
    if (battle === b && b.state === "r1805") b.state = "run";
  }
  drawBattle = /* @__PURE__ */ ((o) => function() {
    const r = o.apply(this, arguments), b = typeof battle !== "undefined" && battle;
    if (!b || !b.enemies) return r;
    const u = b.enemies.find(mine);
    if (!u) return r;
    const s = ST(u);
    if (s.pend > s.form && !s.trans && u.alive && b.state === "run" && !dialog && !sysPanel) runTrans(u);
    return r;
  })(drawBattle);
  endBattle = /* @__PURE__ */ ((o) => async function(win) {
    const b = battle, u = b && b.enemies && b.enemies.find(mine);
    if (win && u) {
      const s = ST(u);
      for (let i = 0; i < 400 && (!s.dead || nowS() < s.deadEnd); i++) await nextFrame();
    }
    return o.apply(this, arguments);
  })(endBattle);
  const waitF = async (u, k, f) => {
    const s = ST(u);
    for (let i = 0; i < 700; i++) {
      if (s.clip !== k || (nowS() - s.t0) * FPS + 1e-6 >= f) return;
      await nextFrame();
    }
  };
  function hurt(e, P, m) {
    if (!P || !P.alive) return;
    let { d, crit } = dmgCalc(e, P, m, 0.06);
    if (P.buffs && P.buffs.def) {
      d = Math.round(d * 0.4);
      delete P.buffs.def;
      floatText(P.x, P.y - P.h - 10, "格挡", "#9fd3ff", 36);
    } else if (P.buffs && P.buffs.shield) d = Math.round(d * 0.5);
    applyDamage(P, d, crit);
  }
  const reel = (P, w, h = 6, l = 0.1) => {
    if (DM.q && DM.q.P === P) return;
    P._f5k = { t: nowS(), d: 0.7, w, h, l };
  };
  async function AI(e, b) {
    const s = ST(e);
    if (!preload(s.form) || s.trans) return false;
    const F = FORM[s.form];
    e.turn = (e.turn || 0) + 1;
    const Q = R654.force;
    let k = Q.length ? Q.shift() : e.turn % 2 ? "attack" : ["skill", "skill2", "skill3"][(e.turn / 2 - 1) % 3];
    if (!(k in F.sk)) k = "attack";
    const c = clipOf(s.form, k), hs = b.heroes.filter((h) => h && h.alive);
    if (!hs.length) return true;
    const tgt = hs.slice().sort((a, z) => Math.hypot(a.x - FEET[0][0], a.y - FEET[0][1]) - Math.hypot(z.x - FEET[0][0], z.y - FEET[0][1]))[0], lead = c.dm ? 0 : F.sk[k][1] - c.hit;
    for (let i = 0; i < 40 && s.clip === "hit"; i++) await nextFrame();
    if (F.kind === "seq" && !(s.form === 0 && YI())) for (let i = 0; i < 60; i++) {
      const n = c.loop ? 1 : O[s.form].clips.idle.n, f = Math.floor((nowS() - s.t0) * FPS) % n;
      if (f < 3 || f > n - 3 || i > 30) break;
      await nextFrame();
    }
    const q = c.dm ? Object.assign(dmStart(tgt), { hit: c.hit }) : startFx(s.form, k, tgt);
    q.t0 = nowS();
    if (c.name && k !== "attack") floatText(e.x + 60, e.y - F.h - 20, c.name, "#ffd59a", 56, 1.2, BRUSH);
    if (c.vo && !said[c.vo]) {
      said[c.vo] = 1;
      vox(c.vo);
    }
    snd(k === "attack" ? "sfx_charge" : "sfx_ult", 0.6);
    if (lead > 0) for (let i = 0; i < 400 && battle === b && (nowS() - q.t0) * FPS < lead; i++) await nextFrame();
    play(e, k);
    q.t0 = s.t0 - lead / FPS;
    e.pose = "cast";
    await waitF(e, k, c.hit - 1);
    const big = s.form === 2;
    if (c.tg === "群体") {
      for (const P of hs) {
        hurt(e, P, c.m);
        reel(P, big ? 46 : 32, big ? 20 : 8, big ? 0.17 : 0.12);
      }
      S.shake = big ? 26 : 14;
    } else if (c.tg === "范围") {
      hurt(e, tgt, c.m);
      reel(tgt, big ? 48 : 34, big ? 12 : 6, big ? 0.17 : 0.13);
      for (const P of hs) if (P !== tgt && Math.hypot(P.x - tgt.x, P.y - tgt.y) < 240) {
        hurt(e, P, c.m * 0.5);
        reel(P, 18, 4, 0.07);
      }
      S.shake = 12;
    } else {
      hurt(e, tgt, c.m);
      reel(tgt, big ? 48 : 34, big ? 12 : 6, big ? 0.17 : 0.13);
      S.shake = big ? 18 : k === "attack" ? 9 : 12;
    }
    snd("sfx_boom", s.form === 2 ? 0.8 : 0.6);
    await waitF(e, k, c.n);
    e.pose = null;
    const end = Math.min(q.t0 + (q.hit + 26) / FPS, nowS() + 0.9);
    while (battle === b && nowS() < end) await nextFrame();
    return true;
  }
  startBattle = /* @__PURE__ */ ((o) => function(cfg) {
    try {
      if (cfg && Array.isArray(cfg.enemies) && !R1805.off()) {
        for (const e of cfg.enemies) if (e && e._mk === "tw_miaozhu" && (e.boss || e.name === "负城庙祝") && !e._r654) {
          e._f5b = 1;
          e.ai = AI;
          e._r377 = "shanshen";
          e._f5s = null;
          const k0 = bgK(0), b0 = k0 && pic(k0);
          if (b0) {
            IMG["__f5" + k0] = b0;
            cfg.bg = "__f5" + k0;
          }
          for (const k in said) delete said[k];
        }
      }
    } catch (er) {
    }
    return o.apply(this, arguments);
  })(startBattle);
  setInterval(() => {
    try {
      const u = bossU();
      if (u && u.alive) {
        const s = ST(u);
        if (s.form < 2 && u.hp < u.maxhp * (s.form === 0 ? 0.82 : 0.5)) {
          trReady(s.form);
          preload(s.form + 1);
        } else if (s.form === 0) STG(0).map(pic);
        if (s.form === 2 && !said.g2 && !s.trans && battle.state === "menu" && nowS() - s.t0 > 0 && said.g1) {
          said.g2 = 1;
          vox("g2");
        }
        if (s.trans && s.trans.i === 1) said.g1 = 1;
      }
    } catch (e) {
    }
  }, 700);
  const PX = 104 + Math.round(H * 0.56) * 512 / 768 + 20;
  function subAt(orig) {
    return function(t, x, y, fill, stroke, lw) {
      const U = window.R657 && R657.SUB;
      if (!U || !U.text || t !== U.who + "：" + U.text || x !== W / 2) return orig.apply(this, arguments);
      const face = window.R669 && R669.on && /庙祝|山神/.test(U.who) && !(typeof dialog !== "undefined" && dialog), x0 = face ? PX : 60, mw = W - 36 - x0;
      let L = [t];
      if (ctx.measureText(t).width > mw) {
        let k = Math.ceil(t.length / 2), b = 0;
        for (let i = 0; i < t.length - 2; i++) if (/[，。！？…—；、]/.test(t[i]) && !/[，。！？…—；、]/.test(t[i + 1]) && (!b || Math.abs(i + 1 - k) < Math.abs(b - k))) b = i + 1;
        b = b || k;
        L = [t.slice(0, b), t.slice(b)];
      }
      ctx.save();
      if (face) ctx.textAlign = "left";
      const ind = face && L.length > 1 ? ctx.measureText(U.who + "：").width : 0;
      L.forEach((q, i) => orig.call(this, q, face ? x0 + (i ? ind : 0) : W / 2, y - (L.length - 1 - i) * 40, fill, stroke, lw));
      ctx.restore();
    };
  }
  drawBattle = /* @__PURE__ */ ((o) => function() {
    const u = bossU();
    if (!u) return o.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(ctx, "fillRect"), f = ctx.fillRect, to = textOutline;
    ctx.fillRect = function(x, y, w, h) {
      if (x === 98 && w > 270 && w < 320 && h > 285 && h < 320) return;
      return f.call(this, x, y, w, h);
    };
    textOutline = subAt(to);
    try {
      return o.apply(this, arguments);
    } finally {
      textOutline = to;
      if (own) ctx.fillRect = f;
      else delete ctx.fillRect;
    }
  })(drawBattle);
  try {
    const U = window.R657 && R657.SUB;
    if (U) {
      let v = U.who;
      Object.defineProperty(U, "who", { get() {
        if (/庙祝|山神/.test(v || "")) {
          const u = bossU();
          if (u && ST(u).form === 2) return "巨龟";
        }
        return v;
      }, set(x) {
        v = x;
      }, configurable: true, enumerable: true });
    }
  } catch (e) {
  }
  drawDialog = /* @__PURE__ */ ((o) => function() {
    try {
      const d = typeof dialog !== "undefined" && dialog;
      if (d && /^巨龟/.test(d.who || "") && !d._f5n) {
        Object.defineProperty(d, "p", { get: () => void 0, set() {
        }, configurable: true });
        d._f5n = 1;
      }
    } catch (e) {
    }
    return o.apply(this, arguments);
  })(drawDialog);
  window.R377_SEALK = /* @__PURE__ */ ((o) => function(u) {
    if (mine(u) && ST(u).form === 2) return { a: 0, s: 0.82 };
    return o ? o.apply(this, arguments) : null;
  })(window.R377_SEALK);
  R1805.preBoss = () => [preload(0), STG(0).map(pic).every(Boolean)].every(Boolean);
  window.R1805B = { drop() {
    if (Object.keys(IM).length + Object.keys(FM).length + Object.keys(PQ).length) {
      freeIm();
      freeFilm();
      freePic();
      for (const k in IMG) if (/^__f5(t|bg)\d/.test(k)) delete IMG[k];
    }
  }, stage, setBg, bgK, STG, ST, FORM, TR, preload, trReady, setForm, play, runTrans, FXQ, bossU, clipOf, VOX, AI, pic, freePic };
})();
