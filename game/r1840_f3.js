(function() {
  if (typeof TMAPS !== "object" || !window.R627 || !window.TOWER || window.R1840) return;
  const V = "?v=1", DIR = "r1840/";
  const ID = { c: "wyt3_fyc", sh: "wyt3_fysh", sz: "wyt3_fysz", lf: "wyt3_fylf", qk: "wyt3_fyqk" }, ZN = {};
  for (const z in ID) ZN[ID[z]] = z;
  const NM = { c: "焚羽台", sh: "水火阵", sz: "山泽阵", lf: "雷风阵", qk: "乾坤阵" }, BIT = { sh: 1, lf: 2, sz: 4, qk: 8 }, SZ = { c: [4800, 4800], sh: [4800, 5120], sz: [4800, 4800], lf: [4800, 4800], qk: [4800, 4800] };
  const P = (x, y) => [x / 64 - 0.5, y / 64 - 0.8], NOW = () => performance.now() / 1e3, HY = (a, b, c, d) => Math.hypot(a - c, b - d), sm = (v) => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  };
  const cur = () => ZN[world && world.mapName];
  const F = () => {
    const f = (S.flags = S.flags || {}).r1840 = S.flags.r1840 || {};
    f.sv = f.sv || {};
    f.pearl = f.pearl || {};
    f.off = f.off || 0;
    return f;
  };
  const pop = (m) => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
  const E = () => window.R1840E;
  const idle = () => S.started && S.scene === drawMap && !world.locked && !world.hold && !S.menu && !(typeof dialog !== "undefined" && dialog) && !(typeof choice !== "undefined" && choice) && !(typeof sysPanel !== "undefined" && sysPanel) && !(typeof battle !== "undefined" && battle) && !((S.fade || 0) > 0.05) && !(window.MAP_LOADING && MAP_LOADING()) && !(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE());
  const mute = () => {
    try {
      return typeof AUD !== "undefined" && (AUD.muted || !AUD.mode);
    } catch (e) {
      return false;
    }
  }, voOff = () => {
    try {
      return localStorage.getItem("r227_vo_off") === "1";
    } catch (e) {
      return false;
    }
  };
  const BUF = {}, buf = (u) => BUF[u] || (BUF[u] = fetch(/\?/.test(u) ? u : u + V).then((r) => {
    if (!r.ok) throw Error(u);
    return r.arrayBuffer();
  }).then((a) => new Promise((ok, no) => AC.decodeAudioData(a, ok, no))).catch((e) => {
    delete BUF[u];
    return null;
  }));
  let VO = null;
  function sfx(u, vol, isVo) {
    try {
      if (mute() || !AC || isVo && voOff()) return;
      buf(u).then((b) => {
        if (!b || mute()) return;
        const s = AC.createBufferSource(), g = AC.createGain();
        s.buffer = b;
        g.gain.value = vol == null ? 0.8 : vol;
        s.connect(g);
        g.connect(typeof AUD !== "undefined" && AUD.sfxGain || AC.destination);
        if (isVo) {
          if (VO) try {
            VO.stop();
          } catch (e) {
          }
          VO = s;
        }
        s.start();
      });
    } catch (e) {
    }
  }
  const VLEN = { l1: 4.45, l2: 5.1, l3: 3.9, k1: 3.9, k2: 4.85, k3: 4, b1: 2.9, b2: 2.2, b5: 4.6, b3: 6.2, b4: 3.6, d2: 2.4, d4: 1.65, d3: 4.45, c1: 2.85, c2: 5.2, c3: 2.45, r1: 4.55, r2: 6, e1: 4.9, e2: 4.65 };
  const VT = {
    l1: "哟，来人了。别站那么远，我又攻击不了你们。",
    l2: "我乃南蛮六大皇族，九劫冥凰一族，焚羽。",
    r1: "他当然得这么说。总不能说，是我不肯跟他吧？",
    l3: "坐骑？小兄弟，他要的可不是坐骑。",
    r2: "信不信由你们。上楼的路在我身后，火不灭，谁也过不去。",
    k1: "看够了没有？看够了，就帮我把它灭了。",
    k2: "别脸红啊，小兄弟。被锁的是我，我都没脸红。",
    k3: "你老往这儿看，是心疼我，还是好奇？",
    b1: "啧，就这点火？再来。",
    b2: "嘶……轻、轻点儿。",
    b5: "啊！好痛！我的……我的……",
    b3: "小兄弟，求你了，快把它灭了，我真的要受不住了！",
    b4: "你刚才，什么都没听见，知道吗？",
    d2: "松开两根了，舒坦。",
    d4: "手法不错啊，小兄弟。",
    d3: "就剩最要命的这两根了。小兄弟，手别抖。",
    c1: "小兄弟，退后。快退后！",
    c2: "他烧了我五百年，全憋在我身上，我压不住了！",
    c3: "别心软，往我身上打！",
    e1: "下手真重啊你。谢了。",
    e2: "我去找那老东西算账。想我了，就朝南边喊一声。"
  };
  let CAP = null;
  const cap = (who, text, dur) => {
    CAP = { who, text, t0: NOW(), dur };
  };
  async function line(who, text, vo) {
    const d = vo ? VLEN[vo] || 3 : Math.max(1.5, 0.17 * text.length + 0.7);
    cap(who, text, d + 0.3);
    if (vo) sfx(DIR + "vo/fy_" + vo + ".mp3", 1, 1);
    const c = CAP;
    input.tapped = null;
    const t0 = NOW();
    while (NOW() - t0 < d + 0.3) {
      await nextFrame();
      if (NOW() - t0 > 0.35 && input.tapped) {
        input.tapped = null;
        break;
      }
    }
    if (CAP === c) CAP = null;
    if (vo && VO && NOW() - t0 < d) try {
      VO.stop();
    } catch (e) {
    }
    await sleep(90);
  }
  const fy = (k) => line("焚羽", VT[k], k);
  function bark(k) {
    cap("焚羽", VT[k], VLEN[k] + 0.4);
    sfx(DIR + "vo/fy_" + k + ".mp3", 1, 1);
  }
  S.overlay = S.overlay || [];
  S.overlay.push({ draw() {
    drawCut();
    if (!CAP || typeof battle !== "undefined" && battle) return;
    const t = NOW() - CAP.t0;
    if (t > CAP.dur) {
      CAP = null;
      return;
    }
    const a = Math.min(1, t / 0.18, (CAP.dur - t) / 0.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    const g = ctx.createLinearGradient(0, 560, 0, H);
    g.addColorStop(0, "rgba(10,3,2,0)");
    g.addColorStop(1, "rgba(10,3,2,.72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 560, W, H - 560);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const y = 652;
    if (CAP.who) {
      ctx.font = `700 22px ${FONT}`;
      textOutline(CAP.who, W / 2, y - 38, "#ffcf7a", "#2a0d04", 5);
    }
    ctx.font = `700 30px ${FONT}`;
    textOutline(CAP.text, W / 2, y, "#fff2dc", "#1c0805", 6);
    ctx.restore();
  } });
  const STG = { size: 2400, clips: {}, now: null, q: [], still: {} };
  const mkV = (src) => {
    const v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.src = src;
    try {
      v.load();
    } catch (e) {
    }
    return v;
  };
  const need = (k) => STG.clips[k] || (STG.clips[k] = (() => {
    const c = { k, v: [], ok: null };
    c.ok = fetch(DIR + "c/" + k + ".mp4" + V).then((r) => {
      if (!r.ok) throw Error(k);
      return r.blob();
    }).then((b) => {
      c.url = URL.createObjectURL(b);
      c.v = [mkV(c.url)];
      if (/^([soe]|y[24])/.test(k)) c.v.push(mkV(c.url));
      return new Promise((ok) => {
        const v = c.v[0];
        if (v.readyState >= 2) return ok();
        v.onloadeddata = () => ok();
        v.onerror = () => ok();
        setTimeout(ok, 4e3);
      });
    }).catch((e) => {
      console.warn("R1840 短片", k, e);
      delete STG.clips[k];
    });
    return c;
  })());
  const drop = (keep) => {
    for (const k in STG.clips) if (!keep.includes(k)) {
      const c = STG.clips[k];
      for (const v of c.v) {
        try {
          v.pause();
          v.removeAttribute("src");
          v.load();
        } catch (e) {
        }
      }
      if (c.url) URL.revokeObjectURL(c.url);
      delete STG.clips[k];
    }
  };
  const still = (k) => STG.still[k] || (STG.still[k] = (() => {
    const im = new Image();
    im.src = DIR + "c/" + k + ".webp" + V;
    return im;
  })());
  const loopOf = () => {
    const f = F();
    return f.won ? f.yu ? "e" : "y4" : f.off === 15 ? "o" : "s" + (f.off & 7);
  };
  function start(k, loop, then) {
    const c = need(k), n = { k, c, i: 0, loop, then, t0: NOW(), sw: null };
    STG.next = n;
    c.ok.then(() => {
      if (STG.next !== n || !c.v[0]) return;
      const v = c.v[0];
      try {
        v.currentTime = 0;
      } catch (e) {
      }
      const go = () => {
        if (STG.next !== n) return;
        const o = STG.now;
        STG.now = n;
        STG.next = null;
        n.t0 = NOW();
        if (o && o !== n) STG.old = { v: o.c.v[o.i], t: NOW() };
        if (o && o !== n) for (const x of o.c.v) try {
          x.pause();
        } catch (e) {
        }
      };
      const p = v.play();
      if (p && p.then) p.then(go, () => {
        go();
      });
      else go();
    });
    return n;
  }
  function pump() {
    const n = STG.now;
    if (!n) return;
    const v = n.c.v[n.i];
    if (!v) return;
    const D = v.duration || 2, left = D - v.currentTime;
    if (v.paused && !v.ended && !n.sw && left > 0.05) {
      try {
        v.play().catch(() => {
        });
      } catch (e) {
      }
    }
    if (n.loop) {
      if (!n.sw && (v.ended || left < 0.07)) {
        const w = n.c.v[1 - n.i] || v;
        n.sw = w;
        const go = () => {
          if (STG.now !== n) return;
          n.i = n.c.v.indexOf(w);
          n.sw = null;
          if (w !== v) {
            try {
              v.pause();
              v.currentTime = 0;
            } catch (e) {
            }
          }
        };
        try {
          if (w === v || w.currentTime > 0.02) w.currentTime = 0;
          const p = w.play();
          if (p && p.then) p.then(go, go);
          else go();
        } catch (e) {
          go();
        }
      }
    } else if (!n.done && (v.ended || left < 0.05 || NOW() - n.t0 > D + 1.5)) {
      n.done = 1;
      const t = n.then;
      n.then = null;
      if (t) t();
    }
  }
  const frameV = () => {
    const n = STG.now;
    if (!n) return null;
    const v = n.c.v[n.i];
    return v && v.readyState >= 2 ? v : null;
  };
  function blit(g, X, Y, w, h, only) {
    const v = frameV(), im = v || still(STG.now ? STG.now.k.replace(/^t(\d).*/, "s$1").replace(/^k$/, "s7") : loopOf());
    if (!v && !(im.complete && im.naturalWidth)) return;
    const q = (v ? v.videoWidth : im.naturalWidth) / 4800;
    const x0 = Math.max(0, X), y0 = Math.max(0, Y), x1 = Math.min(4800, X + w), y1 = Math.min(4800, Y + h);
    if (x1 <= x0 || y1 <= y0) return;
    g.drawImage(im, x0 * q, y0 * q, (x1 - x0) * q, (y1 - y0) * q, x0, y0, x1 - x0, y1 - y0);
    const O = STG.old;
    if (O && !only) {
      const a = 1 - (NOW() - O.t) / 0.22;
      if (a <= 0 || !O.v || O.v.readyState < 2) STG.old = null;
      else {
        const p = O.v.videoWidth / 4800;
        g.save();
        g.globalAlpha *= a;
        try {
          g.drawImage(O.v, x0 * p, y0 * p, (x1 - x0) * p, (y1 - y0) * p, x0, y0, x1 - x0, y1 - y0);
        } catch (e) {
        }
        g.restore();
      }
    }
  }
  const PIL = [["坎", 3870, 2548, 1168, 1], ["艮", 3440, 3208, 1444, 4], ["震", 1360, 3208, 1444, 2], ["巽", 3440, 1888, 892, 2], ["离", 930, 2548, 1168, 1], ["坤", 2400, 3482, 1558, 8], ["兑", 1360, 1888, 892, 4], ["乾", 2400, 1614, 778, 8]];
  const PAD = [["sh", 3868, 2720], ["sh", 708, 2656], ["sz", 3688, 3210], ["sz", 1080, 1794], ["lf", 1120, 3256], ["lf", 3166, 1790], ["qk", 2624, 3610], ["qk", 2694, 1724]];
  const FIREPOT = [[381, 2080], [4425, 2080], [981, 3330], [3816, 3330], [1875, 3625], [2925, 3625]];
  const el = (x, y, a, b, r, s) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2;
  const START = [2400, 4420];
  function freeC(x, y) {
    if (y > 3560 && y < 4700 && Math.abs(x - 2400) < 300 + Math.max(0, y - 3780) * 0.12) return true;
    if (el(x, y, 2400, 2520, 2130, 1165) > 1 || y < 1560) return false;
    if (!F().won && el(x, y, 2400, 2548, 1330, 850) < 1) return false;
    for (const p of PIL) if (el(x, y, p[1], p[2], 200, 104) < 1) return false;
    for (const p of FIREPOT) if (el(x, y, p[0], p[1], 92, 52) < 1) return false;
    return true;
  }
  const wideC = (x, y) => freeC(x, y) && freeC(x - 22, y) && freeC(x + 22, y) && freeC(x, y - 12) && freeC(x, y + 12);
  const clearC = (a, b) => {
    const n = Math.ceil(HY(a[0], a[1], b[0], b[1]) / 18) || 1;
    for (let i = 1; i <= n; i++) {
      const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
      if (!(HY(x, y, a[0], a[1]) < 40 || HY(x, y, b[0], b[1]) < 40 ? freeC : wideC)(x, y)) return false;
    }
    return true;
  };
  function routeC(a, b) {
    if (clearC(a, b)) return [b];
    const C = 40, N = 120, id = (x, y) => (y / C | 0) * N + (x / C | 0), ps = (i) => [(i % N + 0.5) * C, ((i / N | 0) + 0.5) * C], s = id(a[0], a[1]), prev = new Int32Array(N * N).fill(-1);
    prev[s] = s;
    let q = [s], best = 1e9, win = s;
    const e = id(Math.max(0, Math.min(4799, b[0])), Math.max(0, Math.min(4799, b[1])));
    for (let h = 0; h < q.length; h++) {
      const i = q[h], p = ps(i), d = HY(p[0], p[1], b[0], b[1]);
      if (d < best) {
        best = d;
        win = i;
      }
      if (i === e) break;
      const x = i % N;
      for (const j of [i + 1, i - 1, i + N, i - N, i + N + 1, i + N - 1, i - N + 1, i - N - 1]) {
        if (j < 0 || j >= N * N || prev[j] !== -1 || Math.abs(j % N - x) > 1) continue;
        const t = ps(j);
        if (!wideC(t[0], t[1])) continue;
        prev[j] = i;
        q.push(j);
      }
    }
    if (win === s) return [];
    const R = [];
    for (let j = win; j !== s; j = prev[j]) R.push(ps(j));
    R.reverse();
    if (freeC(b[0], b[1])) R.push(b);
    const out = [];
    let c = a;
    for (let i = 0; i < R.length; ) {
      let j = R.length - 1;
      while (j > i && !clearC(c, R[j])) j--;
      out.push(R[j]);
      c = R[j];
      i = j + 1;
    }
    return out;
  }
  const SMALL = {};
  for (const z in ID) {
    const g = "r1840g_" + z, nm = ID[z], [w, h] = SZ[z], cols = w / 40, rows2 = h / 40;
    try {
      Object.defineProperty(IMG, g, { configurable: true, get() {
        let im = SMALL[z];
        if (!im) {
          im = SMALL[z] = new Image();
          im.src = DIR + "th/" + z + ".webp" + V;
        }
        return im.complete && im.naturalWidth ? im : void 0;
      } });
    } catch (e) {
    }
    TMAPS[nm] = { title: "万妖塔 · 第三层 · 焚羽丹炉 · " + NM[z], name: nm, r1840: z, indoor: false, leaves: false, chests: [], npcs: [], exits: [], start: P(...z === "c" ? START : [2400, 4400]), baked: { ground: g, w, h, cs: 40, cols, rows: rows2, blocked: "0".repeat(cols * rows2), objs: [] } };
    if (typeof MAP_ZOOM === "object") MAP_ZOOM[nm] = z === "c" ? 0.5 : 0.6;
    try {
      (window.MAP_SPEED = window.MAP_SPEED || {})[nm] = z === "c" ? 2 : 1;
    } catch (e) {
    }
  }
  const JOB = {}, OK = {};
  let ye = null, glide = null;
  const img = (u) => new Promise((ok, no) => {
    const im = new Image();
    let n = 0;
    im.onload = () => ok(im);
    im.onerror = () => {
      if (++n < 4) setTimeout(() => im.src = u + "&r=" + n, 500 * n);
      else no(Error(u));
    };
    im.src = u;
  });
  const js = (f) => new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = DIR + f + V;
    s.onload = ok;
    s.onerror = () => no(Error(f));
    document.head.appendChild(s);
  });
  let core = null;
  const boot = () => core || (core = Promise.resolve().then(async () => {
    [ye, glide] = await Promise.all([img("r1804/a/ye.webp?v=1"), img("r1804/fx/glide.webp?v=1")]);
  }).catch((e) => {
    core = null;
    throw e;
  }));
  let EJ = null;
  const bootE = () => EJ || (EJ = (window.R1840E ? Promise.resolve() : js("eng.js")).then(wire).catch((e) => {
    EJ = null;
    throw e;
  }));
  const load = (z) => JOB[z] || (JOB[z] = Promise.resolve().then(boot).then(async () => {
    if (z === "c") {
      const k = loopOf();
      still(k);
      await need(k).ok;
      for (const v of ["l1", "b1", "b2", "b5", "b3", "b4", "k1", "k2", "k3"]) if (AC) buf(DIR + "vo/fy_" + v + ".mp3");
    } else {
      await bootE();
      await E().load(z);
      const m = F().off, b = BIT[z];
      if (!(m & b)) need("t" + m + "_" + b);
      if (b === 8 && window.R1840B) R1840B.warm("tz");
      if (b === 1 && window.R1840B) R1840B.warm("sl");
    }
    OK[z] = 1;
  }).catch((e) => {
    console.warn("R1840", z, e);
    delete JOB[z];
  }));
  {
    const o = window.MAP_EXTRA_READY;
    window.MAP_EXTRA_READY = (m) => {
      let a = 1;
      try {
        a = o ? o(m) : 1;
      } catch (e) {
      }
      if (a == null) a = 1;
      const z = ZN[m];
      if (!z) return a;
      load(z);
      return OK[z] ? a : Math.min(a, 0.02 + 0.96 * (z !== "c" && E() && E().progress ? E().progress(z) || 0 : 0));
    };
  }
  const ALIAS = {};
  for (const z in ID) ALIAS[ID[z]] = z === "c" ? "wyt_f4c" : z === "sh" || z === "sz" ? "wyt_f4a" : "wyt_f4b";
  const LD = {}, ldOf = (k) => {
    let q = LD[k];
    if (!q) {
      q = LD[k] = { im: new Image(), ok: false, bad: false };
      q.im.onload = () => {
        q.ok = true;
      };
      q.im.onerror = () => {
        q.bad = true;
      };
      q.im.src = DIR + "ld/" + k + ".webp" + V;
    }
    return q;
  };
  const AR = {}, artOf = (z) => {
    if (AR[z]) return AR[z];
    const pickK = () => {
      let inB = false;
      try {
        inB = typeof battle !== "undefined" && !!battle;
      } catch (e) {
      }
      const f = F(), k = inB ? z === "c" ? "d" : "b" : z === "c" ? f.won ? "d" : "a" : z === "sh" || z === "sz" ? "b" : "c";
      const q = ldOf(k);
      if (q.ok) return q;
      const w = ldOf(z === "c" ? "a" : "b");
      return w.ok ? w : q;
    };
    ldOf(z === "c" ? "d" : "b");
    return AR[z] = { swap: 1, need: 1, min: 0, key: "r1840_" + z, col: "#FFE9C4", use() {
    }, get im() {
      return pickK().im;
    }, get ok() {
      return pickK().ok;
    }, get bad() {
      return pickK().bad;
    } };
  };
  if (window.LOADING_MAP_ART) {
    const o = window.LOADING_MAP_ART;
    let last = null;
    const f = function(to, from) {
      const z = ZN[to];
      if (z) {
        const a = artOf(z);
        last = [to, a];
        if (!a.bad) return a;
      }
      return o.apply(this, arguments);
    };
    try {
      Object.assign(f, o);
    } catch (e) {
    }
    window.LOADING_MAP_ART = f;
  }
  if (window.LOADING_TITLE_SRC) window.LOADING_TITLE_SRC = /* @__PURE__ */ ((o) => function(m, v) {
    return ALIAS[m] ? null : o.call(this, m, v);
  })(window.LOADING_TITLE_SRC);
  try {
    R846Memory.onLeave((to) => {
      const t = ZN[to];
      for (const z of ["sh", "sz", "lf", "qk"]) if (OK[z] && z !== t) {
        try {
          E().drop(z);
        } catch (e) {
        }
        OK[z] = 0;
        delete JOB[z];
      }
      if (!t) {
        drop([]);
        STG.now = STG.next = null;
        OK.c = 0;
        delete JOB.c;
        for (const z in SMALL) delete SMALL[z];
        for (const k in STG.still) delete STG.still[k];
      } else if (t !== "c") {
        STG.now = null;
        drop([]);
        OK.c = 0;
        delete JOB.c;
      }
    });
  } catch (e) {
  }
  const OLD = { wyt4_n1: 1, wyt4_n2: 1, wyt4_n3: 1, wyt4_nA: 1, wyt4_nB: 1 };
  goMap = ((o) => {
    const f = async function(name, c, r, face) {
      const n = name || "";
      if (/^wyt_f3a?$|^wyt3_[1-5]$|^wyt3_[AB]$/.test(n) || OLD[n]) return o.call(this, ID.c, ...P(...START), "up");
      const z = ZN[n];
      if (z && c == null) return o.call(this, n, ...P(...z === "c" ? START : [2400, 4400]), "up");
      return o.apply(this, arguments);
    };
    for (const k of Object.keys(o)) {
      try {
        f[k] = o[k];
      } catch (e) {
      }
    }
    return f;
  })(goMap);
  for (const n in OLD) if (!TMAPS[n]) TMAPS[n] = TMAPS[ID.c];
  for (const k of "abcuv") {
    const a = "wyt3_" + k, b = "wyt4_" + k;
    if (!TMAPS[a] && TMAPS[b]) try {
      Object.defineProperty(TMAPS, a, { configurable: true, enumerable: false, get: () => TMAPS[b] });
    } catch (e) {
    }
  }
  let AT = null, FORCE = null;
  tileSetMap = /* @__PURE__ */ ((o) => function(name, c, r) {
    const a = [...arguments];
    FORCE = null;
    if (OLD[name] || /^wyt3_[1-5AB]$|^wyt_f3a?$/.test(name || "")) {
      a[0] = ID.c;
      [a[1], a[2]] = P(...START);
      FORCE = [ID.c, START];
    } else if (/^wyt4_[1-5AB]$|^wyt_f4a?$/.test(name || "") && TMAPS.wyt4_a) {
      a[0] = "wyt4_a";
      [a[1], a[2]] = P(2760, 3700);
      FORCE = ["wyt4_a", [2760, 3700]];
    } else if (/^wyt3_[abcuv]$/.test(name || "")) a[0] = "wyt4_" + name.slice(-1);
    const res = o.apply(this, a), z = ZN[a[0]];
    if (z) {
      HERO.dir = -Math.PI / 2;
      HERO.lx = null;
      ARM = {};
      CAP = null;
      ZC.t = ZC.z = null;
      FLT = 0;
      const p = world.player;
      if (z === "c") {
        if (!freeC(p.x, p.y)) {
          p.x = START[0];
          p.y = START[1];
        }
        load("c").then(() => {
          if (cur() === "c") {
            const k = loopOf();
            if (!STG.now || STG.now.k !== k) start(k, true);
          }
        });
      } else {
        INZ = null;
      }
    }
    return res;
  })(tileSetMap);
  const HERO = { dir: -Math.PI / 2, travel: 0, lx: null, ly: null, moving: false, alpha: 1 }, FACE = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
  const rows = [2, 1, 0, 1, 2, 3, 4, 3];
  function drawYe(g, h) {
    if (!ye) return;
    const U = 0.75, o = (Math.round((h.dir ?? Math.PI / 2) * 4 / Math.PI) % 8 + 8) % 8, f = h.moving ? Math.floor(Math.abs((h.travel || 0) / (135 / 8 * (h.stride || 1.35)))) % 8 : 8;
    g.save();
    g.globalAlpha *= h.alpha ?? 1;
    g.translate(h.x, h.y);
    if (!h.noShade) {
      g.save();
      g.scale(1, 0.32);
      const q = g.createRadialGradient(0, 0, 4, 0, 0, 52);
      q.addColorStop(0, "rgba(8,3,4,.62)");
      q.addColorStop(1, "rgba(8,3,4,0)");
      g.fillStyle = q;
      g.fillRect(-54, -54, 108, 108);
      g.restore();
    }
    g.imageSmoothingQuality = "high";
    if (o === 0 || o === 1 || o === 7) g.scale(-1, 1);
    g.drawImage(ye, 224 * f, 240 * rows[o], 224, 240, -112 * U, -232 * U, 224 * U, 240 * U);
    g.restore();
  }
  const ZC = { z: null, t: null, x: 0, y: 0 };
  const WIDE = [2400, 2025, 0.2667];
  VZ = /* @__PURE__ */ ((o) => function() {
    const z = cur();
    if (!z) return o.apply(this, arguments);
    if (z !== "c") return E() && E().zoomNow || 0.6;
    return ZC.z || 0.5 * (window.MOBILE_ZOOM || 1);
  })(VZ);
  let HUD0 = null;
  async function wide(on, ms = 900) {
    if (on && HUD0 == null) {
      HUD0 = S.hud;
      S.hud = false;
    } else if (!on && HUD0 != null) {
      S.hud = HUD0;
      HUD0 = null;
    }
    const p = world.player, z0 = VZ(), n = 0.5 * (window.MOBILE_ZOOM || 1), c0 = camAt(), c1 = on ? WIDE : null, t0 = NOW();
    ZC.t = on ? 1 : 0;
    const T = ms / 1e3;
    while (true) {
      const k = sm((NOW() - t0) / T), tgt = c1 || [...normC(p, n), n];
      ZC.z = 1 / (1 / z0 + (1 / tgt[2] - 1 / z0) * k);
      ZC.x = c0[0] + (tgt[0] - c0[0]) * k;
      ZC.y = c0[1] + (tgt[1] - c0[1]) * k;
      ZC.on = 1;
      if (k >= 1) break;
      await nextFrame();
    }
    if (!on) {
      ZC.on = 0;
      ZC.z = null;
    }
  }
  const normC = (p, z) => {
    const w = W / z / 2, h = H / z / 2;
    return [Math.max(w, Math.min(4800 - w, p.x)), Math.max(h, Math.min(4800 - h, p.y - h * 0.34))];
  };
  const camAt = () => {
    if (ZC.on) return [ZC.x, ZC.y];
    const z = VZ(), c = world.cam || { x: 0, y: 0 };
    return [c.x + W / z / 2, c.y + H / z / 2];
  };
  function setCam() {
    const z = VZ(), p = world.player;
    if (ZC.on) {
      world.cam = { x: ZC.x - W / z / 2, y: ZC.y - H / z / 2 };
      return;
    }
    const [x, y] = normC(p, z), c = world.cam, nx = x - W / z / 2, ny = y - H / z / 2;
    if (!c || HY(c.x, c.y, nx, ny) > 2500) world.cam = { x: nx, y: ny };
    else {
      const k = 0.16;
      world.cam = { x: c.x + (nx - c.x) * k, y: c.y + (ny - c.y) * k };
    }
  }
  let ARM = {}, BUSY = false, INZ = null, FLT = 0, FLN = 0, FL = null, ROUTE = null, FX = null;
  canStand = /* @__PURE__ */ ((o) => function(T, x, y) {
    const z = cur();
    if (!z || !world.map || T !== world.map.T) return o.apply(this, arguments);
    return z === "c" ? freeC(x, y) : false;
  })(canStand);
  findPath = /* @__PURE__ */ ((o) => function(T, sc, sr, tc, tr) {
    ROUTE = null;
    const z = cur();
    if (!z || !world.map || T !== world.map.T) return o.apply(this, arguments);
    if (z !== "c") return null;
    const p = world.player;
    let to = [(tc + 0.5) * 40, (tr + 0.5) * 40];
    const h = PAD.find((q) => HY(q[1], q[2], to[0], to[1]) < 105);
    if (h) to = [h[1], h[2]];
    if (F().won && HY(to[0], to[1], ...EXIT) < 150) to = EXIT.slice();
    const w = routeC([p.x, p.y], to);
    if (!w.length) return null;
    ROUTE = w;
    return [[sc, sr], [tc, tr]];
  })(findPath);
  smoothPath = /* @__PURE__ */ ((o) => function() {
    const w = ROUTE;
    ROUTE = null;
    return w || o.apply(this, arguments);
  })(smoothPath);
  const EXIT = [2400, 2380], GAP = 1.75;
  const vec = () => {
    const K = input.keys || {};
    let x = 0, y = 0;
    if (K.ArrowLeft || K.a) x--;
    if (K.ArrowRight || K.d) x++;
    if (K.ArrowUp || K.w) y--;
    if (K.ArrowDown || K.s) y++;
    if (input.joy) {
      x = input.joy.x;
      y = input.joy.y;
    }
    const l = Math.hypot(x, y);
    return l > 0.12 ? [x / l, y / l] : null;
  };
  let downT = 0, lastT = 0;
  updateMap = /* @__PURE__ */ ((o) => function(dt) {
    const z = cur(), p = world.player;
    if (FORCE && p) {
      if (world.mapName === FORCE[0]) {
        p.x = FORCE[1][0];
        p.y = FORCE[1][1];
        world.path = null;
        world.walkTarget = null;
      }
      FORCE = null;
    }
    if (!z || !p) return o.apply(this, arguments);
    if (z !== "c") {
      const tap = input.tapped, free = OK[z] && !BUSY && idle();
      const r2 = o.apply(this, arguments);
      if (cur() !== z || !OK[z] || !E()) return r2;
      if (INZ !== z) {
        INZ = z;
        const f = F();
        f.sv[z] = f.sv[z] || {};
        try {
          E().enter(z, f.sv[z], AT);
        } catch (e) {
          console.error("R1840 进图", z, e);
        }
        AT = null;
        ZC.on = 0;
      }
      downT = input.down ? downT + dt : 0;
      const ok = free && !S.menu && !dialog && !choice;
      try {
        E().update(Math.min(0.05, dt), { tap: ok && tap && !tap.key ? [tap.x, tap.y] : null, vec: ok ? vec() : null, hold: ok && downT > 0.28 ? [input.x, input.y] : null, free: ok });
      } catch (e) {
        if (!updateMap.e) {
          updateMap.e = 1;
          console.error("R1840 小图", e);
        }
      }
      const h = E().h;
      if (h) {
        p.x = h.x;
        p.y = h.y;
        p.moving = !!h.moving;
        const q = E().view;
        if (q) world.cam = { x: q.x, y: q.y };
      }
      return r2;
    }
    const FS = (world.followers || []).filter((f) => f.follower);
    for (const f of FS) f.follower *= GAP;
    let r;
    try {
      r = o.apply(this, arguments);
    } finally {
      for (const f of FS) f.follower = Math.round(f.follower / GAP);
    }
    if (cur() !== "c") return r;
    pump();
    setCam();
    const dx = p.x - (HERO.lx ?? p.x), dy = p.y - (HERO.ly ?? p.y), d = Math.hypot(dx, dy);
    if (d > 0.05 && d < 90) {
      HERO.travel += d;
      HERO.dir = Math.atan2(dy, dx);
    }
    HERO.lx = p.x;
    HERO.ly = p.y;
    HERO.moving = p.moving && d > 0.05;
    HERO.x = p.x;
    HERO.y = p.y;
    stepC(dt);
    return r;
  })(updateMap);
  function stepC(dt) {
    const f = F(), p = world.player;
    if (BUSY || !OK.c || !idle()) return;
    if (!f.met) return void meet();
    if (f.off === 15 && !f.won) {
      if (!f.rage) return void rage();
      if (HY(p.x, p.y, 2400, 3480) < 420 || p.y < 3300) {
        if (ARM.boss) return void boss();
      } else ARM.boss = 1;
    }
    if (!f.won && f.off !== 15) {
      FLT += dt;
      const gap = FLN % 4 === 0 ? 9 : 17;
      if (FLT > gap) {
        FLT = 0;
        const k = FLN++ % 4;
        flare(k);
      }
    }
    for (const q of PAD) {
      const d = HY(p.x, p.y, q[1], q[2]);
      const k = q[0] + q[1];
      if (d > 150) ARM[k] = 1;
      else if (d < 76 && ARM[k] && !world.path) {
        ARM[k] = 0;
        return void pad(q);
      }
    }
    if (f.won && !f.yu && HY(p.x, p.y, FEA[0], FEA[1] + 30) < 120) return void pick();
    if (f.won && f.yu) {
      const d = HY(p.x, p.y, ...EXIT);
      if (d > 170) ARM.up = 1;
      else if (d < 66 && ARM.up) {
        ARM.up = 0;
        return void upstairs();
      }
    }
    if (p.y < 4480) ARM.exit = 1;
    else if (ARM.exit && p.y > 4590) {
      ARM.exit = 0;
      leave();
    }
  }
  async function flare(k) {
    const t = NOW();
    if (k === 0) {
      FL = { t0: t, a: 0.55, d: 3 };
      bark("b1");
    } else if (k === 1) {
      FL = { t0: t, a: 0.8, d: 3.2 };
      setTimeout(() => cur() === "c" && !BUSY && bark("b2"), 500);
    } else if (k === 2) {
      FL = { t0: t, a: 1, d: 12.5 };
      bark("b5");
      setTimeout(() => cur() === "c" && !BUSY && FL && bark("b3"), 5200);
      setTimeout(() => cur() === "c" && !BUSY && !F().won && F().off !== 15 && bark("b4"), 13600);
    } else bark(["k1", "k2", "k3"][Math.floor(FLN / 4) % 3]);
  }
  const halt = () => {
    const p = world.player;
    p.moving = false;
    world.path = null;
    world.walkTarget = null;
    world.pending = null;
    HERO.moving = false;
  };
  async function scene(fn) {
    if (BUSY) return;
    BUSY = true;
    world.locked = true;
    halt();
    CAP = null;
    FL = null;
    try {
      return await fn();
    } catch (e) {
      console.error("R1840 剧情", e);
    } finally {
      world.locked = false;
      BUSY = false;
      FLT = 0;
      if (HUD0 != null) {
        S.hud = HUD0;
        HUD0 = null;
      }
    }
  }
  const save = () => {
    try {
      typeof autoSave === "function" && autoSave();
    } catch (e) {
    }
  };
  const meet = () => scene(async () => {
    F().met = 1;
    await sleep(500);
    await wide(1, 1300);
    await fy("l1");
    await line("叶孤星", "你是谁？怎么被锁在这儿？");
    await fy("l2");
    await line("叶孤星", "冥凰？长老说你作恶多端。");
    await fy("r1");
    await line("叶孤星", "他不是要收你当坐骑吗？");
    await fy("l3");
    await line("星旋", "这妖的话，一句都别信。");
    await fy("r2");
    await wide(0, 900);
    toast("八根火柱，一根一座石盘。踩上去，就进得了它那一阵。", 3600);
  });
  const TX = { sh: "坎离 · 水火阵", lf: "震巽 · 雷风阵", sz: "艮兑 · 山泽阵", qk: "乾坤 · 天地阵" };
  const pad = (q) => scene(async () => {
    const f = F(), z = q[0], b = BIT[z];
    if (z === "qk" && (f.off & 7) !== 7) {
      await line("焚羽", "这两根最要命，先把旁边六根灭了。");
      return;
    }
    const c = await choose(TX[z], f.off & b ? ["再进去看看", "不去了"] : ["进去", "先不去"]);
    if (c !== 0) return;
    AT = null;
    f.from = [q[1], q[2]];
    try {
      playSnd("sfx_ult", 0.35);
    } catch (e) {
    }
    await tele(q[1], q[2]);
    world.locked = false;
    await goMap(ID[z], ...P(2400, 4400), "up");
  });
  async function tele(x, y) {
    const t0 = NOW();
    while (true) {
      const f = Math.floor((NOW() - t0) * 24);
      if (f >= 20) break;
      FX = { x, y, f };
      HERO.alpha = Math.max(0, 1 - f / 16);
      await nextFrame();
    }
    setTimeout(() => {
      FX = null;
      HERO.alpha = 1;
    }, 500);
  }
  const back = async () => {
    const q = F().from || START;
    await goMap(ID.c, ...P(q[0], q[1]), "down");
  };
  let CUT = null;
  function drawCut() {
    if (!CUT) return;
    pump();
    ctx.save();
    ctx.globalAlpha = CUT.a;
    ctx.fillStyle = "#080204";
    ctx.fillRect(0, 0, W, H);
    const z = WIDE[2], sh = CUT.sh > 0 ? CUT.sh : 0;
    ctx.scale(z, z);
    const X = WIDE[0] - W / z / 2 + (Math.random() - 0.5) * sh / z, Y = WIDE[1] - H / z / 2 + (Math.random() - 0.5) * sh / z;
    ctx.translate(-X, -Y);
    blit(ctx, X, Y, W / z, H / z);
    ctx.restore();
    if (CUT.sh > 0) CUT.sh -= 0.35;
  }
  async function fadeCut(a, ms) {
    const a0 = CUT.a, t0 = NOW();
    while (true) {
      const k = sm((NOW() - t0) / ms * 1e3);
      CUT.a = a0 + (a - a0) * k;
      if (k >= 1) break;
      await nextFrame();
    }
  }
  async function solve(b) {
    const f = F(), m = f.off;
    if (m & b) return;
    const wasB = BUSY;
    BUSY = true;
    world.locked = true;
    CAP = null;
    const k = "t" + m + "_" + b;
    try {
      S.shake = 16;
      try {
        playSnd("sfx_boom", 0.55);
      } catch (e) {
      }
      await Promise.race([Promise.all([need("s" + (m & 7)).ok, need(k).ok, b === 8 ? need("k").ok : 0]), sleep(6e3)]);
      f.off = m | b;
      save();
      if (HUD0 == null) {
        HUD0 = S.hud;
        S.hud = false;
      }
      CUT = { a: 0, sh: 0 };
      start("s" + (m & 7), true);
      await sleep(120);
      await fadeCut(1, 420);
      await sleep(700);
      let fin;
      const p = new Promise((r) => fin = r);
      setTimeout(() => sfx("r1305jiao/snd/chain_snap.mp3", 0.7), 540);
      setTimeout(() => CUT && (CUT.sh = 9), 560);
      const nx = b === 8 ? "k" : loopOf();
      need(nx);
      start(k, false, fin);
      await Promise.race([p, sleep(4200)]);
      if (b === 8) {
        let g;
        const q = new Promise((r) => g = r);
        need("o");
        start("k", false, g);
        await Promise.race([q, sleep(6e3)]);
        start("o", true);
        f.rage = 1;
        f.rageSaid = 1;
        await fy("c1");
        CUT.sh = 6;
        await fy("c2");
      } else {
        start(loopOf(), true);
        await sleep(250);
        await fy(["d2", "d4", "d3"][pop(f.off) - 1] || "d2");
      }
      if (b === 8) {
        BUSY = false;
        world.locked = false;
        await goMap(ID.c, ...P(2400, 3900), "up");
        CUT && (CUT.a = 1);
        await fadeCut(0, 500);
        CUT = null;
        if (HUD0 != null) {
          S.hud = HUD0;
          HUD0 = null;
        }
        setTimeout(() => {
          if (cur() === "c" && !BUSY) boss();
        }, 500);
        return;
      }
      await fadeCut(0, 420);
      CUT = null;
      const z = cur();
      if (z !== "c") {
        STG.now = STG.next = null;
        drop([]);
      }
      if (HUD0 != null) {
        S.hud = HUD0;
        HUD0 = null;
      }
      if (z && z !== "c") {
        const c = await choose("这一处解开了", ["回焚羽台", "再转转"]);
        if (c === 0) {
          BUSY = false;
          world.locked = false;
          await back();
        }
      }
    } catch (e) {
      console.error("R1840 灭火", e);
      CUT = null;
    } finally {
      if (CUT && b !== 8) CUT = null;
      world.locked = false;
      BUSY = wasB && b !== 8 ? wasB : false;
    }
  }
  const rage = () => scene(async () => {
    F().rage = 1;
    await wide(1, 1e3);
    await fy("c1");
    await fy("c2");
    await wide(0, 700);
    ARM.boss = 1;
  });
  const boss = () => scene(async () => {
    const f = F();
    await wide(1, 700);
    await fy("c3");
    await fadeOut(260);
    try {
      if (window.R1804B) await R1804B.ready();
    } catch (e) {
    }
    NOST = true;
    let win = false;
    try {
      win = await TOWER.fightBoss(4);
    } finally {
      NOST = false;
    }
    world.locked = true;
    S.scene = drawMap;
    if (!win) {
      partyRevive(0.3);
      const p = world.player;
      p.x = 2400;
      p.y = 4100;
      ARM.boss = 0;
      ZC.on = 0;
      ZC.z = null;
      await fadeIn(260);
      toast("败下阵来……养好伤、备足丹药再来", 3e3);
      return;
    }
    await after();
  });
  let NOST = false;
  if (window.TOWER_STORY && TOWER_STORY.play) TOWER_STORY.play = /* @__PURE__ */ ((o) => function(n) {
    if (NOST) return Promise.resolve();
    return o.apply(this, arguments);
  })(TOWER_STORY.play);
  async function after() {
    const f = F();
    f.won = 1;
    norm(true);
    save();
    const p = world.player;
    p.x = 2400;
    p.y = 3860;
    HERO.lx = null;
    HERO.dir = -Math.PI / 2;
    ZC.on = 1;
    ZC.z = WIDE[2];
    ZC.x = WIDE[0];
    ZC.y = WIDE[1];
    if (HUD0 == null) {
      HUD0 = S.hud;
      S.hud = false;
    }
    await Promise.race([Promise.all(["y1", "y2", "y3"].map((k) => need(k).ok)), sleep(9e3)]);
    const snd = (n, t) => setTimeout(() => sfx(DIR + "snd/y_0" + n + ".mp3", 0.9), t);
    let g;
    const q = new Promise((r) => g = r);
    start("y1", false, () => {
      start("y2", true);
      g();
    });
    snd(1, 60);
    await sleep(120);
    await fadeIn(420);
    await Promise.race([q, sleep(3500)]);
    await sleep(250);
    await fy("e1");
    await fy("e2");
    need("y4");
    let h;
    const u = new Promise((r) => h = r);
    start("y3", false, () => {
      start("y4", true);
      h();
    });
    snd(2, 300);
    snd(3, 1130);
    snd(4, 1420);
    snd(5, 2650);
    await Promise.race([u, sleep(8e3)]);
    await sleep(500);
    await wide(0, 900);
    (async () => {
      await sleep(1100);
      for (let i = 0; i < 900 && (window.IG_OPEN && IG_OPEN() || sysPanel); i++) await sleep(200);
      if (!F().yu && cur() === "c") toast("他留了一根翎羽，插在台阶前的砖缝里", 3600);
    })();
  }
  const FEA = [2400, 3560];
  const pick = () => scene(async () => {
    const f = F();
    f.yu = 1;
    await need("e").ok;
    start("e", true);
    try {
      if (ITEM_DB.r1840_yu) addItem("r1840_yu", 1);
    } catch (e) {
    }
    await showPanel("焚羽留下的", ["!获得：冥凰翎羽 ×1", "红里透金，握在手里还是温的。"]);
    await frag([3, 4]);
    await prize();
    save();
    toast("台子中间亮起一座阵，踩上去就上第四层", 3600);
  });
  async function prize() {
    const f = S.flags;
    if (f.tw_prize_4) return;
    let L = null;
    try {
      L = R469.CFG[4].prize;
    } catch (e) {
    }
    if (!L || !L.length) return;
    f.tw_prize_4 = 1;
    const got = [];
    for (const [id, c] of L) if (ITEM_DB[id]) {
      addItem(id, c);
      got.push(ITEM_DB[id].name + (c > 1 ? " ×" + c : ""));
    }
    if (got.length) await showPanel("万妖塔 · 第三层", ["镇妖图卷又展开了一幅。", "!获得：" + got.join("、")]);
  }
  try {
    if (typeof ITEM_DB === "object" && !ITEM_DB.r1840_yu) ITEM_DB.r1840_yu = Object.assign({}, ITEM_DB.zz_none || {}, { name: "冥凰翎羽", price: 0, sell: 0, max: 1, desc: "焚羽临走从自己翅膀上拔下来的一根翎羽，红里透金，握久了会发烫。他说，想他了，就朝南边喊一声。", kind: "key", tag: "信物" });
  } catch (e) {
  }
  try {
    for (const k in R657.D.vo) if (/^fenyu_/.test(k)) delete R657.D.vo[k];
  } catch (e) {
  }
  try {
    const B = TOWER.BOSS[4];
    B.cry = "";
    B.turn = ["", ""];
    B.ep = "九劫冥凰";
    B.title = "九劫冥凰";
    B.hp = 11500;
    B.lv = 21;
    const L = TOWER.BOSS[3];
    L.hp = 22e3;
    L.atk = 245;
  } catch (e) {
  }
  if (typeof itemIcon === "function") itemIcon = /* @__PURE__ */ ((o) => {
    let im = null;
    return function(id, x, y, r) {
      if (id !== "r1840_yu") return o.apply(this, arguments);
      if (!im) {
        im = new Image();
        im.src = DIR + "yu.webp" + V;
      }
      if (im.complete && im.naturalWidth) ctx.drawImage(im, x - r * 1.05, y - r * 1.05, r * 2.1, r * 2.1);
    };
  })(itemIcon);
  try {
    const C = R469.CFG;
    C[4].intro = C[3].intro;
    C[3].intro = [];
  } catch (e) {
  }
  function norm(w) {
    try {
      const f = S.flags, me = F();
      if (w || me.won) {
        f.tw_clear_3 = 1;
        const ln = !!(f.r1803 && f.r1803.flags && f.r1803.flags.won3 || me.lnWon);
        if (!ln) delete f.tw_clear_4;
        else f.tw_clear_4 = 1;
      }
    } catch (e) {
    }
  }
  const CNN = "零一二三四五六七八九", frag = async (ks) => {
    const f = S.flags;
    for (const k of ks) {
      const id = "f_suguang_" + k;
      if (f["tw_frag_" + k] || !ITEM_DB[id]) continue;
      f["tw_frag_" + k] = 1;
      addItem(id, 1);
      let c = 0;
      for (let i = 1; i <= 9; i++) if (f["tw_frag_" + i]) c++;
      await showPanel("溯光镜碎片", ["他消散的地方，落下一片古镜的碎片。".replace("他消散", ks[0] === 3 ? "火散尽" : "首领消散"), "!获得：溯光镜碎片·" + CNN[k] + "（" + c + " / 9）"]);
      return;
    }
  };
  if (TOWER.fightBoss) TOWER.fightBoss = /* @__PURE__ */ ((o) => async function(n) {
    if (n !== 3 && n !== 4) return o.apply(this, arguments);
    const k = "tw_frag_" + n, had = S.flags[k];
    S.flags[k] = 1;
    let r = false;
    try {
      r = await o.apply(this, arguments);
    } finally {
      if (!had) delete S.flags[k];
    }
    try {
      if (n === 3 && r) {
        F().lnWon = 1;
        S.flags.tw_clear_4 = 1;
        await frag([4, 3]);
      }
    } catch (e) {
    }
    return r;
  })(TOWER.fightBoss);
  const upstairs = () => scene(async () => {
    const c = await choose("是否传送？", ["上第四层", "再战焚羽", "留步"]);
    if (c === 0) {
      await tele(...EXIT);
      world.locked = false;
      await goMap("wyt_f4");
    } else if (c === 1) {
      await fadeOut(240);
      NOST = true;
      try {
        if (window.R1804B) await R1804B.ready();
        await TOWER.fightBoss(4);
      } finally {
        NOST = false;
      }
      norm(true);
      S.scene = drawMap;
      await fadeIn(240);
    }
  });
  const leave = () => scene(async () => {
    const c = await choose("万妖塔 · 第三层", ["回塔下荒原", "下到第二层", "留在这层"]);
    if (c === 0) {
      world.locked = false;
      await (window.R472 && R472.goWasteland ? R472.goWasteland() : goMap("wyt_base"));
    } else if (c === 1) {
      world.locked = false;
      await goMap(TMAPS.wyt2_5 ? "wyt2_5" : "wyt_f2", ...TMAPS.wyt2_5 ? P(2500, 2600) : []);
    }
  });
  const PN = { shui: ["寒水珠", "一颗沁凉的珠子。监炉使的火、焚羽身上的火，都压得住几分。"], mu: ["青木珠", "一颗翠绿通透的珠子。镇地使的沙土，扎不住它的根。"], lei: ["雷火珠", "珠子外头裹着紫电，里头一点火芯。司天使的天光，它劈得开。"] };
  const LOOT = { sl: [["m_jianluling", 2], ["m_danlutong", 1], ["h957_dansha", 2]], tz: [["m_huohuanbu", 1], ["m_jinyufeng", 2], ["h957_dansha", 1]] };
  async function loot(k) {
    const f = F();
    if (f["lt_" + k] || !LOOT[k]) return;
    f["lt_" + k] = 1;
    const got = [];
    for (const [id, c] of LOOT[k]) if (ITEM_DB[id]) {
      addItem(id, c);
      got.push(ITEM_DB[id].name + (c > 1 ? " ×" + c : ""));
    }
    save();
    if (got.length) await showPanel("守阵神使身上掉下来的", ["!获得：" + got.join("、")]);
  }
  function wire() {
    const e = E();
    if (!e) return;
    e.host = Object.assign(e.host || {}, { sfx: (u, v) => sfx(/^(https?:|r1840\/)/.test(u) ? u : DIR + u, v), pearl: async (id) => {
      const f = F();
      if (f.pearl[id]) return;
      f.pearl[id] = 1;
      save();
      const q = PN[id];
      world.locked = true;
      try {
        await showPanel("捡到宝贝", ["!获得：" + q[0], q[1]]);
      } finally {
        if (!BUSY) world.locked = false;
      }
    }, toast: (s) => toast(s, 2600), say: (w, t) => line(w, t), solve, fight: async (k) => {
      BUSY = true;
      world.locked = true;
      let w = false;
      try {
        await fadeOut(240);
        if (window.R1840B) w = await R1840B.fight(k);
        else w = true;
        S.scene = drawMap;
        world.locked = true;
        if (!w) {
          partyRevive(0.3);
          toast("败下阵来……养好伤、备足丹药再来", 3e3);
        }
        await fadeIn(260);
        if (w) await loot(k);
      } catch (er) {
        console.error("R1840 打", er);
        S.scene = drawMap;
        S.fade = 0;
      } finally {
        BUSY = false;
        world.locked = false;
      }
      return !!w;
    }, leave: () => {
      if (!BUSY) scene(async () => {
        world.locked = false;
        await back();
      });
    }, shake: (a, ms) => {
      S.shake = Math.max(S.shake || 0, a);
    }, hero: drawYe });
  }
  renderGround = /* @__PURE__ */ ((o) => function(T, def) {
    if (def && def.r1840) return IMG[def.baked.ground] || SMALL[def.r1840];
    return o.apply(this, arguments);
  })(renderGround);
  let INS = false, DRAW = null;
  drawActorT = ((o) => {
    DRAW = o;
    return function(a) {
      const z = cur();
      if (z && !INS && a && (a === world.player || a.follower || a._lc)) return;
      return o.apply(this, arguments);
    };
  })(drawActorT);
  const mates = () => {
    const z = VZ(), cz = typeof CZ === "function" ? CZ() : 1, K = z / cz / 0.44;
    return (world.followers || []).filter((f) => !f.hidden).map((f) => ({ x: f.x, y: f.y - 2, draw() {
      INS = true;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(K, K);
      ctx.translate(-f.x, -f.y);
      try {
        DRAW(f, NOW());
      } finally {
        ctx.restore();
        INS = false;
      }
    } }));
  };
  let OC = null;
  const occ = (x, y, w, h) => {
    if (!OC) {
      OC = document.createElement("canvas");
      OC.width = 220;
      OC.height = 700;
    }
    const g = OC.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "copy";
    g.fillStyle = "rgba(0,0,0,0)";
    g.fillRect(0, 0, 220, 700);
    g.globalCompositeOperation = "source-over";
    const k = 0.5, cw = w * k, ch = Math.min(700, h * k);
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, ch);
    g.clip();
    g.scale(k, k);
    g.translate(-x, -y);
    blit(g, x, y, w, ch / k);
    g.restore();
    g.globalCompositeOperation = "destination-in";
    const q = g.createLinearGradient(0, 0, cw, 0);
    q.addColorStop(0, "rgba(0,0,0,0)");
    q.addColorStop(0.28, "#000");
    q.addColorStop(0.72, "#000");
    q.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = q;
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = "source-over";
    ctx.drawImage(OC, 0, 0, cw, ch, x, y, w, ch / k);
  };
  function glid(x, y, f, w, h, a) {
    if (!glide) return;
    const j = (Math.floor(f) % 16 + 16) % 16;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(glide, j % 4 * 314 + 1, (j >> 2) * 314 + 1, 312, 312, x - w / 2, y - h * 0.88, w, h);
    ctx.restore();
  }
  function paintC(cam) {
    const z = VZ(), X = cam.x, Y = cam.y, f = F(), w = W / z, h = H / z;
    ctx.save();
    ctx.translate(Math.round(X) - X, Math.round(Y) - Y);
    try {
      ctx.save();
      ctx.translate(0, 0);
      ctx.imageSmoothingQuality = "medium";
      blit(ctx, X, Y, w, h);
      ctx.restore();
      if (FL) {
        const t2 = NOW() - FL.t0;
        if (t2 > FL.d) FL = null;
        else {
          const a = FL.a * Math.min(1, t2 / 0.8, (FL.d - t2) / 1.2) * (0.85 + 0.15 * Math.sin(t2 * 9));
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = Math.max(0, a) * 0.8;
          ctx.translate(2400, 2900);
          ctx.scale(1, 2.1);
          const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 430);
          g.addColorStop(0, "rgba(70,150,255,.75)");
          g.addColorStop(0.35, "rgba(20,90,230,.36)");
          g.addColorStop(1, "rgba(0,30,120,0)");
          ctx.fillStyle = g;
          ctx.fillRect(-430, -430, 860, 860);
          ctx.restore();
        }
      }
      const t = NOW() * 24;
      if (!f.won) {
        for (const q of PAD) if (!(f.off & BIT[q[0]]) && (q[0] !== "qk" || (f.off & 7) === 7)) glid(q[1], q[2] + 6, [0, 1, 2, 1][Math.floor(t / 3) % 4], 300, 190, 0.75);
      }
      if (f.won && f.yu) glid(EXIT[0], EXIT[1] + 10, [0, 1, 2, 1][Math.floor(t / 3) % 4], 420, 260, 1);
      const p = world.player, L = mates();
      if (p && !p.hidden) L.push({ x: p.x, y: p.y, draw() {
        drawYe(ctx, HERO);
      } });
      const lit = (m) => !(f.off & m) && !f.won;
      for (const q of PIL) L.push({ y: q[2] - 20, pil: q });
      L.sort((a, b) => a.y - b.y);
      const done = [];
      for (const a of L) {
        if (a.pil) {
          const q = a.pil;
          if (done.some((d) => Math.abs(d.x - q[1]) < 210 && d.y > q[2] - 330 && d.y < q[2])) {
            occ(q[1] - 190, q[2] - 215, 380, 300);
            if (lit(q[4])) occ(q[1] - 95, q[3], 190, q[2] - 180 - q[3]);
          }
        } else {
          a.draw();
          done.push(a);
        }
      }
      if (FX) glid(FX.x, FX.y + 16, FX.f * 15 / 20, 420, 440, 1);
    } catch (e) {
      if (!paintC.e) {
        paintC.e = 1;
        console.error("R1840 画", e);
      }
    }
    ctx.restore();
  }
  drawGroundVis = /* @__PURE__ */ ((o) => function(g, cam) {
    const z = cur();
    if (z === "c") return paintC(cam);
    if (z) return;
    return o.apply(this, arguments);
  })(drawGroundVis);
  tileDraw = /* @__PURE__ */ ((o) => function() {
    const z = cur();
    if (!z || z === "c") return o.apply(this, arguments);
    ctx.save();
    ctx.fillStyle = "#080204";
    ctx.fillRect(0, 0, W, H);
    try {
      if (OK[z] && INZ === z && E()) E().render(ctx);
    } catch (e) {
      if (!tileDraw.e) {
        tileDraw.e = 1;
        console.error("R1840 小图画", e);
      }
    }
    ctx.restore();
  })(tileDraw);
  function reset() {
    delete S.flags.r1840;
    try {
      delete S.flags.tw_prize_4;
    } catch (e) {
    }
    INZ = null;
    ARM = {};
    STG.now = null;
    toast("第三层从头来", 1800);
    goMap(ID.c);
  }
  try {
    const add = () => {
      const p = document.getElementById("dbgPanel");
      if (!p || p.querySelector("[data-r1840]")) return;
      const h = document.createElement("h4");
      h.textContent = "12-30 新加 · 万妖塔第三层「焚羽丹炉」";
      h.setAttribute("data-r1840", "1");
      p.appendChild(h);
      const row = document.createElement("div");
      row.className = "row";
      const b = (t, f) => {
        const x = document.createElement("button");
        x.textContent = t;
        x.onclick = () => {
          try {
            p.hidden = true;
          } catch (e) {
          }
          f();
        };
        row.appendChild(x);
      };
      b("第三层从头走", reset);
      for (const z in ID) b("去" + NM[z], () => {
        if (z === "qk" && (F().off & 7) !== 7) F().off |= 7;
        F().met = 1;
        goMap(ID[z], ...P(...z === "c" ? START : [2400, 4400]), "up");
      });
      b("打司露使＋监炉使", () => window.R1840B && R1840B.fight("sl"));
      b("打司天使＋镇地使", () => window.R1840B && R1840B.fight("tz"));
      b("直接打焚羽", async () => {
        NOST = true;
        try {
          await TOWER.fightBoss(4);
        } finally {
          NOST = false;
        }
      });
      p.appendChild(row);
    };
    const watch = (p) => {
      add();
      new MutationObserver(() => {
        if (!p.querySelector("[data-r1840]")) add();
      }).observe(p, { childList: true });
    };
    const p0 = document.getElementById("dbgPanel");
    if (p0) watch(p0);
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
  window.R1840 = { ID, PAD, F, load, OK, STG, HERO, freeC, routeC, solve, boss, meet, rage, after, reset, wide, line, fy, sfx, start, need, get busy() {
    return BUSY;
  }, get cut() {
    return CUT;
  } };
})();
