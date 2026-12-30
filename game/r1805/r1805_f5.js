(function() {
  if (window.R1805 || typeof TMAPS !== "object" || !window.R1805D || !window.R627) return;
  const D = "r1805/", V = "?v=1", CS = 24, { MAPS, BOOK, GAT } = window.R1805D;
  const NM = ["wyt5_n1", "wyt5_n2", "wyt5_n3", "wyt5_nA", "wyt5_nB"], IDX = {};
  NM.forEach((n, i) => {
    IDX[n] = i;
  });
  const OFF = () => {
    try {
      return localStorage.getItem("gx_r1805_off") === "1";
    } catch (e) {
      return false;
    }
  };
  const P = (x, y) => [x / 64 - 0.5, y / 64 - 0.8];
  const F0 = () => S.flags = S.flags || {};
  const FL = () => {
    const f = F0();
    return f.r1805 || (f.r1805 = {});
  };
  const F5 = () => R627.FS("f5");
  const here = () => {
    const i = IDX[world && world.mapName];
    return i == null ? null : MAPS[i];
  };
  const tick = () => Math.floor(performance.now() * 0.024);
  const snd = (k, v = 1) => {
    try {
      playSnd(k, v);
    } catch (e) {
    }
  };
  const party = (k) => (S.party || []).includes(k);
  function free(m, x, y, door) {
    const w = m.W, h = m.H;
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    if (m.room) {
      for (const u of [x - 8, x + 8]) for (const v of [y - 6, y + 6]) if ((m.room.grid[Math.floor(v / 40)] || "")[Math.floor(u / 40)] !== ".") return false;
      return true;
    }
    if (m.q) {
      for (const u of [x - 52, x + 52]) for (const v of [y - 38, y + 38]) if ((m.q.grid[Math.floor(v / 240)] || "")[Math.floor(u / 240)] !== ".") return false;
    } else if (!(((x - w * 0.5) / 1614) ** 2 + ((y - 1350) / 1230) ** 2 <= 1 || Math.abs(x - w * 0.5) < 713 && y > 80 && y < 2700)) return false;
    const hit = ([l, t, b, d]) => x > l - 34 && x < l + b + 34 && y > t - 17 && y < t + d + 17;
    return !m.blocks.some(hit) && (!m.door || door || !hit(m.door.rect));
  }
  function mask(m, door) {
    const c = Math.ceil(m.W / CS), r = Math.ceil(m.H / CS);
    let s = "";
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) s += free(m, (i + 0.5) * CS, (j + 0.5) * CS, door) ? "0" : "1";
    return s;
  }
  const IM = {};
  let want = null;
  const BINS = {};
  function bin(b) {
    let o = BINS[b];
    if (o) return o.p;
    o = BINS[b] = { t: performance.now() };
    const get = (n) => fetch(D + "map/" + b + ".bin" + V + (n ? "&r=" + n : "")).then((r) => {
      if (!r.ok) throw Error(r.status);
      return r.arrayBuffer();
    }).catch((e) => n < 5 ? sleep(700 * (n + 1)).then(() => get(n + 1)) : Promise.reject(e));
    o.p = get(0);
    o.p.catch(() => {
      delete BINS[b];
    });
    return o.p;
  }
  const cut = (buf, at2, n) => URL.createObjectURL(new Blob([new Uint8Array(buf, at2, n)], { type: "image/webp" }));
  function image(k) {
    if (IM[k] || !BOOK[k] || BOOK[k].g) return;
    const b = BOOK[k], q = IM[k] = { im: new Image(), ok: false }, im = q.im;
    im.decoding = "async";
    let n = 0, url = null;
    im.onload = () => {
      q.ok = true;
      if (url) URL.revokeObjectURL(url);
    };
    im.onerror = () => {
      if (IM[k] !== q) return;
      if (url || n >= 5) {
        q.bad = true;
        return;
      }
      n++;
      setTimeout(() => {
        if (IM[k] === q) im.src = D + b.file + V + "&r=" + n;
      }, 700 * n);
    };
    if (b.at) bin(b.at[0]).then((buf) => {
      if (IM[k] !== q) return;
      url = cut(buf, b.at[1], b.at[2]);
      im.src = url;
    }).catch(() => {
      q.bad = true;
    });
    else im.src = D + b.file + V;
  }
  const GT = {};
  function chunk(g, r, c) {
    const k = g + "_" + r + "_" + c;
    let o = GT[k];
    if (!o) {
      const at2 = (GAT[g] || {})[k];
      if (!at2) return null;
      o = GT[k] = { im: new Image() };
      o.im.decoding = "async";
      bin(g).then((buf) => {
        if (GT[k] !== o) return;
        const u = cut(buf, at2[0], at2[1]);
        o.im.onload = o.im.onerror = () => URL.revokeObjectURL(u);
        o.im.src = u;
      }).catch(() => {
        delete GT[k];
      });
    }
    o.t = performance.now();
    return o.im.complete && o.im.naturalWidth ? o.im : null;
  }
  function ground(m, g, X, Y, W0, H0) {
    const cw = 1080, ch = 1140;
    let all = true;
    for (let r = Math.max(0, Math.floor((Y - 60) / ch)); r * ch < Math.min(m.H, Y + H0 + 60); r++) for (let c = Math.max(0, Math.floor((X - 60) / cw)); c * cw < Math.min(m.W, X + W0 + 60); c++) {
      const im = chunk(g, r, c);
      if (!im) {
        all = false;
        continue;
      }
      const w = Math.min(cw, m.W - c * cw), h = Math.min(ch, m.H - r * ch);
      ctx.drawImage(im, c * cw - 0.4, r * ch - 0.4, w + 0.8, h + 0.8);
    }
    const t = performance.now();
    for (const k in GT) if (t - GT[k].t > 9e3) {
      drop(GT[k].im);
      delete GT[k];
    }
    return all;
  }
  const drop = (im) => {
    try {
      im.onload = im.onerror = null;
      im.removeAttribute("src");
    } catch (e) {
    }
  };
  function ensure(i) {
    const m = MAPS[i];
    want = m.need;
    for (const k in IM) if (!m.need.includes(k)) {
      drop(IM[k].im);
      delete IM[k];
    }
    m.need.forEach(image);
    const bs = new Set(m.need.map((k) => BOOK[k].at && BOOK[k].at[0]).filter(Boolean)), g = m.objects.find((o) => (BOOK[o.k] || {}).g);
    if (g) bs.add(BOOK[g.k].g);
    for (const b in BINS) if (!bs.has(b)) delete BINS[b];
    if (g) {
      const p = world.player && here() === m ? [world.player.x, world.player.y] : m.start;
      chunk(BOOK[g.k].g, Math.floor(p[1] / 1140), Math.floor(p[0] / 1080));
      setTimeout(() => {
        for (const b in BINS) if (!/^g/.test(b)) delete BINS[b];
      }, 6e4);
    }
  }
  function ready() {
    const m = here();
    if (!m) return 1;
    if (want !== m.need) ensure(m.id);
    let ok = 0;
    for (const k of m.need) {
      const b = BOOK[k], q = IM[k];
      if (!b || (b.g ? groundIn(m, b.g) : q && (q.ok || q.bad))) ok++;
    }
    return ok / m.need.length;
  }
  function groundIn(m, g) {
    const p = world.player;
    if (!p) return true;
    const im = chunk(g, Math.max(0, Math.min(Math.ceil(m.H / 1140) - 1, Math.floor(p.y / 1140))), Math.max(0, Math.min(Math.ceil(m.W / 1080) - 1, Math.floor(p.x / 1080))));
    return !!im;
  }
  const A = (k) => {
    const q = IM[k];
    return q && q.ok ? q.im : null;
  };
  if (window.R846Memory) R846Memory.onLeave((name) => {
    if (IDX[name] == null) {
      for (const k in IM) {
        drop(IM[k].im);
        delete IM[k];
      }
      for (const k in GT) {
        drop(GT[k].im);
        delete GT[k];
      }
      for (const b in BINS) delete BINS[b];
      want = null;
    }
  });
  window.MAP_EXTRA_READY = /* @__PURE__ */ ((o) => function(n) {
    const r = o ? o.apply(this, arguments) : 1;
    return IDX[n] == null ? r : Math.min(r == null ? 1 : r, ready());
  })(window.MAP_EXTRA_READY);
  window.LOADING_MAP_ART = /* @__PURE__ */ ((o) => function(to, from) {
    return o ? o.call(this, to === "wyt5_n3" ? "wyt5_5" : IDX[to] != null ? "wyt5_1" : to, from) : null;
  })(window.LOADING_MAP_ART);
  const ST = { door: false, broken: {}, loot: {}, off: {}, side: [false, false], event: -999, jump: null, fissure: null, near: -1 };
  function syncState() {
    const f = FL();
    ST.door = !!f.door;
    ST.broken = f.broken || (f.broken = {});
    ST.side = [!!F5().r629BellHeard, !!F5().r629LampLit];
    ST.won = !!F5().f5_5_won1;
    for (const m of MAPS) (m.loot || []).forEach((o, j) => {
      ST.loot[m.id + "-" + j] = opened(m, o);
    });
  }
  const opened = (m, o) => {
    const f = F0();
    return !!(f[o.flag] || o.legacyFlag && f[o.legacyFlag]);
  };
  const FAC = "serif";
  function frame(c, k, x, y, w, h, f, alpha = 1) {
    const b = BOOK[k], a = A(k);
    if (!a || alpha <= 0) return;
    const i = (Math.floor(f) % b.n + b.n) % b.n;
    c.save();
    c.globalAlpha *= alpha;
    c.drawImage(a, i % b.cols * b.w, Math.floor(i / b.cols) * b.h, b.w, b.h, x - w / 2, y - h, w, h);
    c.restore();
  }
  function paint(c, m, o, X, Y, W2, H2, f) {
    let { k, x, y, w, h, flat } = o;
    if (!ST.door && o.openOnly) return;
    if (o.drift) x += Math.sin((f + (o.drift === 1 ? 0 : 173)) * Math.PI / 481) * (o.drift === 1 ? 256 : 152);
    if (x + w / 2 < X || x - w / 2 > X + W2 || y < Y - (o.skirt ? 240 : 36)) return;
    if (o.when === "lit" && !ST.side[1] || o.when === "unlit" && ST.side[1]) return;
    if (o.power && ST.off[o.power]) return;
    if (o.lock && ST.door) return;
    if (o.event && (!(ST.event >= 0) || f - ST.event >= 24)) return;
    if (o.sign && PLAQ.hide(o.sign)) return;
    if (o.lamp && ST.off[o.lamp]) {
      k = "23";
      w = h * 0.386;
    }
    if (o.pad != null && ST.broken[m.id + "-" + o.pad]) k = "断峰";
    if (o.chest != null && ST.loot[m.id + "-" + o.chest]) {
      k = String(+k + 1);
      h = 82;
    }
    if (o.off && ST.off[o.off]) k = "23";
    if (o.door && ST.door) k = o.door;
    const b = BOOK[k];
    if (!b) return;
    if (b.g) {
      ground(m, b.g, X, Y, W2, H2);
      return;
    }
    const a = A(k);
    if (!a) return;
    if (!h) h = Math.round(w * a.height / a.width);
    if (y - h > Y + H2 + 10 && !o.skirt) return;
    c.save();
    if (o.a != null) c.globalAlpha *= o.a;
    if (o.flip) {
      c.translate(2 * x, 0);
      c.scale(-1, 1);
    }
    if (b.n) {
      if (b.blend) c.globalCompositeOperation = b.blend;
      let i = o.event ? f - ST.event : f + (o.phase || 0);
      if (k === "eye") {
        i = f % 153 - 91;
        if (i < 0 || i >= 24) {
          c.restore();
          return;
        }
      }
      if (o.pulse) {
        i = (f + o.pulse) % 111;
        if (i >= 24) {
          c.restore();
          return;
        }
      }
      if (b.map) i = b.map[i % b.map.length];
      frame(c, k, x, y, w, h, i);
    } else {
      if (o.pot) {
        const s = A("shade");
        if (s) {
          c.save();
          c.globalAlpha *= 0.93;
          c.drawImage(s, x - w * 0.69, y - h * 0.38, w * 1.49, h * 0.78);
          c.restore();
        }
      } else if (!flat && !A("影" + k)) {
        const s = A("shade");
        if (s) {
          c.save();
          c.globalAlpha *= 0.66;
          c.drawImage(s, x - w * 0.79 + 7, y - Math.min(125, h * 0.6) - 10, w * 1.62, Math.min(250, h * 1.2));
          c.restore();
        }
      }
      if (o.skirt) {
        const t = o.slope, dx = Math.abs(Math.cos(t)), dy = Math.sign(Math.cos(t)) * Math.sin(t);
        c.translate(x, y - 66);
        if (dx > 0.29) {
          c.transform(dx, dy, 0, 1, 0, 0);
          c.drawImage(a, -w / 2, -56, w, 78);
        } else {
          c.rotate(Math.atan2(dy, dx));
          c.drawImage(a, -w / 2, -15, w, 36);
        }
      } else if (o.bedtile) c.drawImage(a, x - w / 2 - 0.46, y - h - 0.46, w + 0.92, h + 0.92);
      else if (o.src) c.drawImage(a, ...o.src, x - w / 2, y - h, w, h);
      else c.drawImage(a, x - w / 2, y - h, w, h);
      if (o.pad != null) {
        const J = ST.jump && ST.jump.m === m.id && ST.jump.pad === o.pad ? ST.jump : null, open = k !== "断峰", z = k === "青甲" ? "jade" : "amber", jf = J ? f - J.t : 0;
        if (open && k !== "归星") frame(c, z, x, y + 5, w * 1.08, h * 1.1, f % 24, J ? 0.93 : k === "赤峰" ? 0.31 : k === "青甲" ? 0.79 : 0.55);
        if (J && jf < 48) frame(c, "cast", x, y + 23, 248, 316, Math.min(23, jf), 0.94 * Math.min(1, (48 - jf) / 8));
        if (k === "断峰" && ST.fissure && ST.fissure.id === o.pad && f - ST.fissure.at < 24) frame(c, "crack", x, y + 20, 245, 192, f - ST.fissure.at);
      }
      if (o.sign) {
        c.fillStyle = "#ffe2ab";
        c.font = "bold 14px " + (typeof FONT === "string" ? FONT : FAC);
        c.textAlign = "center";
        [...o.sign].forEach((s, j) => c.fillText(s, x, y - 43 + (j - (o.sign.length - 1) / 2) * 16));
      }
    }
    c.restore();
  }
  function shadows(c, m, X, Y, W2, H2) {
    for (const d of m._sh) {
      const img = A("影" + d.k);
      if (!img) continue;
      const a = A(d.k);
      if (!a) continue;
      const [w, h] = BOOK["影" + d.k].body, sw = d.w / w, hh = d.h || Math.round(d.w * a.height / a.width), sh = hh / h;
      if (d.x + d.w / 2 + 350 < X || d.x - d.w / 2 - 72 > X + W2 || d.y + 265 < Y || d.y - hh - 55 > Y + H2) continue;
      c.drawImage(img, d.x - d.w / 2 - sw * 54, d.y - hh - sh * 55, img.width * sw, img.height * sh);
    }
  }
  function under(m, cam) {
    const z = VZ(), X = cam.x, Y = cam.y, W0 = W / z, H0 = H / z, f = tick();
    ctx.fillStyle = "#12191b";
    ctx.fillRect(X - 4, Y - 4, W0 + 8, H0 + 8);
    let sh = false;
    for (const o of m._lo) {
      if (!sh && o.z >= -14500) {
        sh = true;
        shadows(ctx, m, X, Y, W0, H0);
      }
      paint(ctx, m, o, X, Y, W0, H0, f);
    }
    if (!sh) shadows(ctx, m, X, Y, W0, H0);
  }
  function shadeAt(x, y, sw, a = 1) {
    const s = A("stepShade");
    if (!s) return;
    ctx.save();
    ctx.globalAlpha *= 0.77 * a;
    ctx.drawImage(s, x - sw * 0.5, y - sw * 0.102 - 2, sw, sw * 0.204);
    ctx.restore();
  }
  function drawMob(a) {
    const q = a.f5, idx = q.n, f = tick(), v = BOOK["mob" + idx + "_" + q.pose], im = A("mob" + idx + "_" + q.pose);
    shadeAt(a.x, a.y, idx === 610 ? 250 : idx === 603 ? 228 : q.size > 195 ? 231 : 161, a.alpha ?? 1);
    if (!im || !v) return;
    const [x, y, w, h, ax, ay] = v.frames[Math.floor(q.pose === "idle" ? f + idx * 7 : q.wf || 0) % v.frames.length], sc = q.size / v.height;
    ctx.save();
    ctx.globalAlpha *= a.alpha ?? 1;
    ctx.translate(a.x, a.y);
    if (q.flip) ctx.scale(-1, 1);
    ctx.drawImage(im, x, y, w, h, -ax * sc, -ay * sc, w * sc, h * sc);
    ctx.restore();
  }
  const HD = { right: 0, down_right: 1, down: 2, down_left: 3, left: 4, up_left: 5, up: 6, up_right: 7 }, HE = { x: 0, y: 0, step: 0, dir: 2 };
  function drawHero(p) {
    const im = A("80"), m = here();
    if (!im) return false;
    const d = Math.hypot(p.x - HE.x, p.y - HE.y);
    if (d < 90) HE.step += d;
    HE.x = p.x;
    HE.y = p.y;
    let dir = p.moving && p.face8 && HD[p.face8] != null ? HD[p.face8] : HD[p.face] ?? HE.dir;
    if (!p.moving && p.face8 && HD[p.face8] != null && String(p.face8).includes(p.face)) dir = HD[p.face8];
    HE.dir = dir;
    let px = p.x, py = p.y, sc = 1, al = (p.alpha ?? 1) * (ST.jump ? jumpAlpha() : 1);
    const D0 = m.door;
    if (ST.door && D0 && Math.abs(px - D0.x) < D0.rect[2] / 2) {
      const near = D0.rect[1] + D0.rect[3] + 11, far = D0.rect[1] - 11;
      if (py > far && py < near) {
        const dp = (near - py) / (near - far);
        sc = 1 - dp * 0.39;
        px = D0.x + (px - D0.x) * sc;
        py = near - dp * 59;
        al *= Math.min(1, (1 - dp) * 5) * (1 - 0.23 * dp);
      }
    }
    shadeAt(px, py, 161 * sc, al);
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);
    if (dir === 0 || dir === 1 || dir === 7) ctx.scale(-1, 1);
    ctx.globalAlpha *= al;
    ctx.drawImage(im, (p.moving ? Math.floor(HE.step / 16.875) % 8 : 8) * 224, [2, 1, 0, 1, 2, 3, 4, 3][dir] * 240, 224, 240, -84, -174, 168, 180);
    ctx.restore();
    return true;
  }
  const dyn = {};
  const spots = [];
  MAPS.forEach((m, i) => {
    const name = NM[i];
    m._lo = m.objects.filter((o) => o.z < 0).sort((a, b) => a.z - b.z);
    const hi = m.objects.filter((o) => o.z >= 0);
    m._sh = m.objects.filter((d) => BOOK["影" + d.k] && !d.flat && !d.skirt && !d.pot && d.z >= -200 && d.z <= m.H);
    const objs = hi.map((o, j) => ({ id: "f5", uid: "r1805_" + i + "_" + j, img: "", x: o.x - o.w / 2 - 40, y: o.y - (o.h || o.w * 1.6) - 40, w: o.w + 80, h: (o.h || o.w * 1.6) + 120, sy: o.z, noBlock: true, noPre: true, f5: o }));
    dyn[name] = [mask(m, false), m.door ? mask(m, true) : null];
    try {
      const im = new Image();
      im.onload = () => {
        IMG["r1805_mm" + i] = im;
      };
      im.src = D + "mm/" + i + ".webp" + V;
    } catch (e) {
    }
    TMAPS[name] = {
      title: "万妖塔 · 第五层 · " + (i < 3 ? "山神古城 · " : "") + m.name,
      name,
      indoor: false,
      leaves: false,
      chests: [],
      npcs: [],
      start: P(m.start[0], m.start[1]),
      baked: { ground: "r1805_mm" + i, w: m.W, h: m.H, cs: CS, cols: Math.ceil(m.W / CS), rows: Math.ceil(m.H / CS), blocked: dyn[name][0], objs },
      exits: []
    };
    if (typeof MAP_ZOOM === "object") MAP_ZOOM[name] = i < 3 ? 0.75 : 2 / 3;
    if (i > 2 && typeof WIDE_OK === "object") WIDE_OK[name] = 1;
    R627.SEG[name] = { n: 5, ns: "f5", D: { segs: [], dir: D }, g: { k: name.slice(5), id: name, name: m.name, w: m.W, h: m.H, rs: m.start.slice(), ent: {}, ev: i === 2 ? [BOSS_EV()] : [], ov: [], dyn: [], init: {} } };
  });
  function BOSS_EV() {
    return { k: "boss", id: "s5_fight1", x: -9999, y: -9999, r: 1, when: "f5_5_won1==false", enemy: "tw_miaozhu", members: null, set: { f5_5_won1: true }, wintext: null };
  }
  function applyDoor() {
    const m = here(), T = world.map && world.map.T;
    if (!m || !m.door || !T || T.cs !== CS) return;
    const s = dyn[world.mapName][ST.door ? 1 : 0];
    for (let r = 0; r < T.rows; r++) for (let c = 0; c < T.cols; c++) T.block[r][c] = s.charCodeAt(r * T.cols + c) === 49 ? 1 : 0;
    T._stand = null;
  }
  const PLAQ = { at: { 铁匠铺: 0, 米行: 1 }, hide: (s) => PLAQ.at[s] != null && !(FL().plaq || {})[PLAQ.at[s]], n: () => {
    const p = FL().plaq || {};
    return (p[0] ? 1 : 0) + (p[1] ? 1 : 0) + (p[2] ? 1 : 0);
  }, all: () => PLAQ.n() >= 3 || ST.won };
  const PLQ_POS = [[0, 2596, 3196, -1.32], [1, 1916, 4150, 1.36], [2, 5412, 1742, 0.2]];
  const TX = {
    intro: [["星旋", "这是山神布下的地脉禁制，硬劈不开。"], ["星旋", "城里家家户户的门匾掉了一地，断了城气。挂回去，禁制自解。"], ["叶孤星", "敢情爬个塔还得顺手挂招牌。走吧，把匾找齐。"]],
    p0: [["叶孤星", "咦，这匾背后怎么一道道刻着横杠？旁边还写着岁数。"], ["林雪", "三岁、六岁、十岁……是各家大人给孩子刻的身高。", "linxue"]],
    p1: [["云霆", "没有血迹，没有打斗痕迹。城里人是自己走的。", "yunting"], ["林雪", "走得不慌不忙，连灶台都收拾齐整了。", "linxue"]],
    p2: [["叶孤星", "今日下山，孩子已经比我高了。"], ["林雪", "……字写得很轻快，山下早就太平了。", "linxue"]],
    pre: [["负城庙祝", "站住！谁让你们碰门上的匾、闯进内城的？"], ["叶孤星", "前辈别误会，我们要往塔上走，只能挂回门匾开禁制。"], ["负城庙祝", "胡说！外头来的修士，准是看城里没人，想拆了房子占灵脉！"], ["星旋", "小子小心！这老头不是人族，脚下整座城都长在他背上——他是只巨龟山神！"], ["林雪", "前辈，我们不拆城。城里香火早断了，已经没人住了。", "linxue"], ["负城庙祝", "闭嘴！他们只是出门了，早晚要回来的！"], ["负城庙祝", "城若放下来，或者被你们拆了，他们哪天回来找不到家怎么办？"], ["云霆", "先让他静下来。", "yunting"]],
    go: [["叶孤星", "稳住身形，别毁了城里屋舍，先制住它！"]],
    postA: [["巨龟山神", "不准拆……这城是我背起来的……他们回来，还要住……"], ["叶孤星", "今日下山，孩子已经比我高了。"], ["林雪", "每块门匾背后，都是各家给孩子刻的身高。", "linxue"], ["林雪", "山下早太平了，他们带着长大的孩子搬下山去过好日子了。", "linxue"], ["云霆", "全都好好的。", "yunting"]],
    postB: [["巨龟山神", "原来……山下太平了啊。孩子都长这么高了……"], ["巨龟山神", "怪不得走时不告诉我，怕我舍不得……"]],
    postC: [["星旋", "背了上千年，总算能踏踏实实歇口气咯。"]]
  };
  async function talk(L) {
    for (const [w, t, need] of L) {
      if (need && !party(need)) continue;
      await say(w, t);
    }
  }
  async function scene(fn) {
    if (world.locked) return;
    world.locked = true;
    world.path = null;
    world.walkTarget = null;
    if (world.player) world.player.moving = false;
    try {
      await fn();
    } catch (e) {
      console.error("R1805", e);
    } finally {
      world.locked = false;
    }
  }
  const goto = (name, x, y, face = "up") => goMap(name, ...P(x, y), face);
  function spot(nm, x, y, talk0, h = 110) {
    const a = addActor("none", x, y, nm, "#c9a86a");
    a.npc = { key: "none", name: nm, hidden: true, h, wander: false, r1805: 1, talk: talk0 };
    a.h = h;
    a.hidden = true;
    return a;
  }
  async function openChest(m, j) {
    const o = m.loot[j], f = F0();
    if (opened(m, o)) {
      toast("空的箱子", 1400);
      return;
    }
    f[o.flag] = 1;
    ST.loot[m.id + "-" + j] = true;
    snd("ui_confirm");
    const items = (o.items && o.items.length ? o.items : NEWLOOT).slice();
    try {
      const id = window.GEARFUSE && GEARFUSE.towerGem && GEARFUSE.towerGem(5, "chest");
      if (id && ITEM_DB[id]) items.push([id, 1]);
    } catch (e) {
    }
    const L = [];
    for (const [id, n] of items) {
      if (id === "gold") {
        S.hero.gold += n;
        L.push("灵石 ×" + n);
      } else if (ITEM_DB[id]) {
        addItem(id, n);
        L.push(ITEM_DB[id].name + " ×" + n);
      }
    }
    S.flash = 0.3;
    S.flashColor = "#ffe9a0";
    if (L.length) await showPanel(o.name, L.map((l) => "!" + l));
  }
  const NEWLOOT = [["gold", 200]];
  function placeSpots(m) {
    (m.loot || []).forEach((o, j) => spot(o.name, o.x, o.y + 4, () => openChest(m, j), 90));
    if (m.door && !ST.door) spot(m.door.name, m.door.stand[0], m.door.stand[1] - 20, async () => {
      if (ST.door) return;
      ST.door = true;
      FL().door = 1;
      snd("sfx_charge", 0.5);
      S.shake = 6;
      applyDoor();
      toast("钟楼的夹道开了", 1800);
    });
    for (const o of m.lamps || []) spot("桂灯", o.stand[0], o.stand[1] - 40, () => {
      ST.off[o.id] = !ST.off[o.id];
      snd("ui_click", 0.4);
    }, 60);
    for (const o of m.sideDoors || []) spot(o.name, o.xy[0], o.xy[1], () => goto(o.id === "A" ? "wyt5_nA" : "wyt5_nB", 720, 900));
    for (const o of m.homes || []) {
      spot(o.name, o.stand[0], o.stand[1] - 40, () => PLAQ.hide(o.name) ? toast("门梁上空着", 1400) : toast(o.name + " · " + o.kid + "　" + o.age.join("、") + " 岁　" + o.words, 3600));
    }
    if (m.id === 0) {
      for (const [i, x, y] of PLQ_POS) if (!(FL().plaq || {})[i]) spot("门匾" + i, x, y + 8, () => plaque(i), 80);
    }
    for (const o of m.marks || []) {
      const k = o.kind;
      if (k === "leave" || k === "forward" || (m.sideDoors || []).some((s) => Math.hypot(s.xy[0] - o.x, s.xy[1] - o.y) < 30)) continue;
      if (k === "story") {
        spot(o.name, o.x, o.y, () => sideStory(m, o));
        continue;
      }
      spot(o.name, o.x, o.y, () => toast(o.name + "　" + o.txt, 3200));
    }
    (m.mobs || []).forEach((o) => {
      if (o.n === 610) return;
      if ((FL().dead || {})[o.uid]) return;
      const a = addActor("r1805mob", o.x, o.y, o.name, "#c9a86a");
      a.h = o.size * 0.62;
      a.f5 = { n: o.n, size: o.size, pose: "idle", way: o.way, o, t: performance.now() + o.n * 400, home: [o.x, o.y] };
      a.npc = { key: "r1805mob", name: (o.elite ? "精英 · " : "") + o.name, h: a.h, wander: false, r1805: 1, talk: () => fightMob(m, a) };
    });
    if (m.id === 2) {
      const o = m.mobs[0], a = addActor("r1805mob", o.x, o.y, "负城庙祝", "#c9a86a");
      a.h = o.size * 0.62;
      a.f5 = { n: 610, size: o.size, pose: "idle", boss: 1, o };
      a.npc = { key: "r1805mob", name: "负城庙祝", h: a.h, wander: false, r1805: 1, noLabel: true, talk: () => bossTalk() };
      ST.boss = a;
      syncBoss();
      if (F5().f5_5_won1) backSign();
    }
  }
  function backSign() {
    if (!window.R968 || !R968.leftText || world.actors.some((a2) => a2.r968 === 5)) return;
    const a = addActor("none", 1840, 1300, "", "#c9a86a");
    a.r968 = 5;
    a.h = 120;
    a.hidden = false;
    a.npc = { key: "none", name: "负城庙祝", noLabel: true, h: 120, wander: false, r1805: 1, talk: async () => {
      if (R968.back(5)) await R968.ask(5);
      else toast("负城庙祝 · " + R968.leftText(5), 2200);
      return true;
    } };
  }
  async function sideStory(m, o) {
    if (!o.play || !o.play.length) {
      toast(o.txt, 3600);
      return;
    }
    for (const id of o.play) {
      const d = m.dialog[id];
      if (!d) continue;
      if (d.speaker === "旁白") {
        toast(d.text, 2600);
        await sleep(1500);
        continue;
      }
      await say(d.speaker, d.text);
    }
    for (const k in o.commit || {}) F5()[k] = o.commit[k];
    syncState();
    snd("sfx_star", 0.5);
  }
  async function plaque(i) {
    const f = FL();
    f.plaq = f.plaq || {};
    if (f.plaq[i]) return;
    await talk(TX["p" + i]);
    f.plaq[i] = 1;
    snd("sfx_charge", 0.5);
    S.flash = 0.4;
    S.flashColor = "#ffe2a0";
    await sleep(250);
    world.actors = world.actors.filter((a) => !(a.npc && a.npc.name === "门匾" + i));
    GLOW.t = performance.now();
    GLOW.i = i;
    if (PLAQ.all()) {
      S.shake = 8;
      snd("sfx_ult", 0.4);
      toast("山神禁制散了，内城的门开了", 2600);
    } else toast("门匾 " + PLAQ.n() + " / 3", 1800);
  }
  const GLOW = { t: 0, i: 0 };
  function drawPlaques(c, m) {
    if (m.id !== 0) return;
    const im = A("19");
    if (!im) return;
    const p = FL().plaq || {};
    for (const [i, x, y, rot] of PLQ_POS) if (!p[i]) {
      c.save();
      c.translate(x, y);
      shadeAtRaw(c, 0, 2, 118);
      c.rotate(rot);
      c.drawImage(im, -20, -54, 40, 106);
      c.restore();
    }
  }
  const shadeAtRaw = (c, x, y, w) => {
    const s = A("stepShade");
    if (s) {
      c.save();
      c.globalAlpha *= 0.7;
      c.drawImage(s, x - w / 2, y - w * 0.14, w, w * 0.3);
      c.restore();
    }
  };
  const PNAME = (m, p) => ({ 青甲: "青甲阵", 金杏: "金杏阵", 赤峰: "赤峰阵", 鹤门: m.id ? "山神庙" : "内城", 归星: m.id === 0 ? "塔下荒原" : m.id === 2 ? "返回内城" : "返回外城" })[p.type];
  const at = (p) => p.map((n) => (n + 0.5) * 240);
  const jumpAlpha = () => {
    const fr = tick() - ST.jump.t;
    return Math.min(1, Math.abs(fr - 24) / 10);
  };
  const until = (fn) => new Promise((r) => {
    const k = () => fn() ? r() : setTimeout(k, 16);
    k();
  });
  function putHero(x, y, face) {
    const p = world.player;
    p.x = x;
    p.y = y;
    p.moving = false;
    if (face) {
      p.face = face;
      p.face8 = face;
    }
    world.cam = null;
    for (const f of world.followers || []) {
      f.x = x;
      f.y = y;
    }
    world.trail = (world.trail || []).map(() => [x, y, p.face]);
  }
  async function pad(m, j) {
    const p = m.pads[j];
    ST.near = j;
    if (m.id === 0 && p.type === "归星") {
      const c2 = await choose("万妖塔 · 第五层", ["回塔下荒原", "下到第四层 · 沉渊龙宫", "留在这层"]);
      if (c2 === 0) {
        world.locked = false;
        return window.R472 && R472.goWasteland ? R472.goWasteland() : goMap("wyt_base");
      }
      if (c2 === 1) {
        world.locked = false;
        return goMap("wyt_f4");
      }
      return;
    }
    if (m.id === 0 && p.type === "鹤门" && !PLAQ.all()) {
      await talk(FL().intro ? TX.intro.slice(0, 2) : TX.intro);
      FL().intro = 1;
      toast("门匾 " + PLAQ.n() + " / 3", 1800);
      return;
    }
    if (m.id === 1 && j === 3 && !FL().lotus) {
      toast("先从另一端踩过金杏阵", 1800);
      return;
    }
    const c = await choose("是否传送？　" + PNAME(m, p), ["传送", "暂留"]);
    if (c !== 0) return;
    ST.jump = { m: m.id, pad: j, t: tick() };
    snd("sfx_star", 0.7);
    await until(() => tick() - ST.jump.t >= 24);
    if (p.to) {
      if (m.id === 1 && j === 2) FL().lotus = 1;
      const [x, y] = at(p.to);
      putHero(x, y, "down");
      ST.near = m.pads.findIndex((o) => Math.hypot(o.x - x, o.y - y) < 40);
      if (p.type === "赤峰") {
        FL().broken[m.id + "-" + j] = 1;
        ST.broken = FL().broken;
        ST.fissure = { id: j, at: tick() };
        snd("sfx_boom", 0.5);
        S.shake = 8;
        toast("阵纹已裂，回到了入口", 1800);
      }
      await until(() => tick() - ST.jump.t >= 48);
      ST.jump = null;
      return;
    }
    const z = m.id + (p.type === "鹤门" ? 1 : -1), to = p.type === "鹤门" ? MAPS[z].start : MAPS[z].exit;
    world.locked = false;
    await goto(NM[z], to[0], to[1], p.type === "鹤门" ? "up" : "down");
    ST.jump = null;
  }
  const busy = () => world.locked || typeof battle !== "undefined" && battle || dialog || choice || sysPanel || S.menu || S.scene !== drawMap || (S.fade || 0) > 0.3 || typeof MAP_LOADING === "function" && MAP_LOADING();
  function mobStep(a, dt) {
    const q = a.f5;
    if (q.boss || !q.way) return;
    const t = tick() + q.n * 13, n = t % 288, half = n % 144;
    const w = q.way, dx = w[1][0] - w[0][0];
    const s = half < 72 ? half / 72 : 1, v = n < 144 ? s : 1 - s;
    a.x = w[0][0] + dx * v;
    a.y = w[0][1] + (w[1][1] - w[0][1]) * v;
    q.pose = half < 72 && !a.talking ? "w" : "idle";
    q.flip = n < 144;
    q.wf = tick();
    if (q.pose === "idle") q.flip = false;
  }
  let mt = 0;
  tileUpdate = /* @__PURE__ */ ((o) => function(dt) {
    const m = here();
    if (!m) return o.apply(this, arguments);
    const p = world.player;
    const r = o.apply(this, arguments);
    if (here() !== m || !p) return r;
    if (ST.hold) holdStep();
    if (!(typeof dialog !== "undefined" && dialog)) {
      for (const a of world.actors) if (a.f5) mobStep(a, dt);
    }
    if (!world.camFocus) {
      const z = VZ(), w = W / z, h = H / z, b = m.bounds;
      if (m.room) world.cam = { x: b[0] + (b[2] - w) / 2, y: b[1] + (b[3] - h) / 2 };
      else {
        const tx = clamp(p.x - w / 2, b[0], b[0] + b[2] - w), ty = clamp(p.y - h * 0.56, b[1], b[1] + b[3] - h), c = ST.cam;
        if (!c || c.m !== m.id || Math.hypot(c.x - tx, c.y - ty) > 900 || !world.cam) ST.cam = { m: m.id, x: tx, y: ty };
        else {
          const k = Math.min(1, dt * 8);
          c.x += (tx - c.x) * k;
          c.y += (ty - c.y) * k;
        }
        world.cam = { x: ST.cam.x, y: ST.cam.y };
      }
    }
    if (m.trigger && Math.hypot(p.x - m.trigger.x, p.y - m.trigger.y) < m.trigger.radius && tick() - ST.event > 140) ST.event = tick();
    if (busy() || ST.jump) return r;
    if (m.id === 0 && !FL().intro && world.banner && world.banner.t > 1.2) {
      scene(intro);
      return r;
    }
    if (ST.near >= 0 && m.pads[ST.near] && Math.hypot(p.x - m.pads[ST.near].x, p.y - m.pads[ST.near].y) > 118) ST.near = -1;
    if (ST.near < 0) {
      for (let j = 0; j < m.pads.length; j++) if (Math.hypot(p.x - m.pads[j].x, p.y - m.pads[j].y) < 52) {
        ST.near = j;
        scene(() => pad(m, j));
        return r;
      }
    }
    if (m.room && p.y > 975 && Math.abs(p.x - 720) < 130) {
      const b = MAPS[m.id - 3].sideDoors[0].return;
      goto(NM[m.id - 3], b[0], b[1], "down");
      return r;
    }
    if (R1805.preMob && tick() % 12 === 0) {
      for (const a of world.actors) if (a.f5 && a.f5.o && !a.f5.boss && Math.hypot(a.x - p.x, a.y - p.y) < 1e3) {
        R1805.preMob([a.f5.o.model, PAIR[a.f5.o.model]]);
        break;
      }
    }
    for (const a of world.actors) if (a.f5 && !a.f5.boss && !a.f5.cool && Math.hypot(a.x - p.x, (a.y - p.y) * 1.3) < (a.f5.o.elite ? 130 : 96)) {
      scene(() => fightMob(m, a));
      return r;
    }
    if (m.id === 2 && tick() % 30 === 0 && R1805.preBoss && (!ST.won || window.R968 && R968.back(5) && p.y < 1900)) R1805.preBoss();
    if (m.id === 2) {
      if (!ST.won && !ST.bossHold && p.y < 1560 && p.y > 1e3) {
        scene(bossStage);
        return r;
      }
      if (ST.bossHold && p.y > 1760) ST.bossHold = false;
      if (ST.won && window.R968 && R968.back(5)) {
        const d = Math.hypot(p.x - 1840, p.y - 1290);
        if (d > 330) ST.arm = true;
        else if (ST.arm && d < 230) {
          ST.arm = false;
          R968.ask(5);
          return r;
        }
      }
      if (ST.won && p.y < 262 && Math.abs(p.x - 1840) < 180) {
        if (!ST.fw) {
          ST.fw = true;
          scene(forward);
        }
      } else if (p.y > 340) ST.fw = false;
    }
    return r;
  })(tileUpdate);
  tileSetMap = /* @__PURE__ */ ((o) => function(name) {
    const i = IDX[name];
    if (i != null) {
      syncState();
    }
    const r = o.apply(this, arguments);
    if (i !== 2 && window.R1805B && !(typeof battle !== "undefined" && battle)) try {
      R1805B.drop();
    } catch (e) {
    }
    if (i == null) return r;
    const m = MAPS[i], p = world.player;
    ST.cam = null;
    ST.near = m.pads.findIndex((q) => Math.hypot(q.x - p.x, q.y - p.y) < 110);
    if (!ST.jump || ST.jump.m !== i) ST.event = -999;
    TURT.a = 0;
    if (ST.jump && ST.jump.m !== i) ST.jump = null;
    ST.bossHold = false;
    ST.fw = false;
    ST.arm = true;
    ST.boss = null;
    ensure(i);
    applyDoor();
    placeSpots(m);
    p.face8 = p.face;
    HE.x = p.x;
    HE.y = p.y;
    world.banner && (world.banner.text = m.name);
    return r;
  })(tileSetMap);
  goMap = /* @__PURE__ */ ((o) => async function(name, c, r, face) {
    if (!OFF()) {
      const q = /^wyt_f5a?$/.test(name || "") || name === "wyt5_1" ? 0 : name === "wyt5_2" ? 0 : name === "wyt5_3" || name === "wyt5_4" ? 1 : name === "wyt5_5" ? 2 : -1;
      if (q >= 0) {
        const m = MAPS[q], back = name === "wyt5_5" && F5().f5_5_won1 ? [1840, 420] : m.start;
        const rr = await o.call(this, NM[q], ...P(back[0], back[1]), "up");
        return rr;
      }
    }
    return o.apply(this, arguments);
  })(goMap);
  drawGroundVis = /* @__PURE__ */ ((o) => function(g, cam) {
    const m = here();
    if (!m) return o.apply(this, arguments);
    under(m, cam);
    drawPlaques(ctx, m);
    if (m.id === 2 && TURT.a > 0) drawTurtle();
  })(drawGroundVis);
  drawBaked = /* @__PURE__ */ ((o) => function(b) {
    if (!b || !b.f5) return o.apply(this, arguments);
    const m = here(), cam = world.cam || { x: 0, y: 0 }, z = VZ();
    if (m) paint(ctx, m, b.f5, cam.x, cam.y, W / z, H / z, tick());
  })(drawBaked);
  drawActorT = /* @__PURE__ */ ((o) => function(a) {
    const m = here();
    if (!m || !a) return o.apply(this, arguments);
    if (a === world.player || a.f5) {
      const k = AZ();
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.scale(1 / k, 1 / k);
      ctx.translate(-a.x, -a.y);
      let ok = true;
      try {
        if (a.f5) drawMob(a);
        else if (!a.hidden) ok = drawHero(a);
      } finally {
        ctx.restore();
      }
      if (ok) return;
    }
    if (ST.jump && a.follower) {
      ctx.save();
      ctx.globalAlpha *= jumpAlpha();
      try {
        return o.apply(this, arguments);
      } finally {
        ctx.restore();
      }
    }
    return o.apply(this, arguments);
  })(drawActorT);
  async function intro() {
    const f = FL();
    if (f.intro) return;
    f.intro = 1;
    const g = MAPS[0].pads.find((p2) => p2.type === "鹤门"), p = world.player;
    await camTo(g.x, g.y, 1500);
    await talk(TX.intro);
    await camTo(p.x, p.y, 900);
    camBack();
  }
  const BASE = { tw_lutang: "tw_wajia", tw_guiniang: "tw_wajia", tw_gengyuan: "tw_wajia", xuanque: "tw_wajia", tw_jingxiao: "tw_chuanyan", tw_yandiao: "tw_chuanyan", tw_zhiyuan: "tw_chuanyan", tw_moxiao: "tw_chuanyan", yunxiu: "tw_chuanyan" };
  const NAME = {};
  MAPS.forEach((m) => (m.mobs || []).forEach((o) => {
    NAME[o.model] = o.name;
  }));
  const PAIR = { tw_lutang: "tw_yandiao", tw_jingxiao: "tw_zhiyuan", tw_yandiao: "tw_jingxiao", tw_guiniang: "tw_lutang", tw_zhiyuan: "tw_guiniang", xuanque: "tw_lutang", tw_gengyuan: "tw_moxiao", tw_moxiao: "tw_gengyuan", yunxiu: "tw_moxiao" };
  const mk = (k, elite) => {
    const t = typeof MOB_DB !== "undefined" && MOB_DB[BASE[k]] ? BASE[k] : ((R469.CFG[5] || {}).mobs || ["tw_bingjia"]).find((q) => MOB_DB[q]) || "tw_bingjia", u = makeEnemy(t, 11);
    u._mk = k;
    u._f5 = 1;
    u.name = (elite ? "精英 · " : "") + NAME[k];
    if (window.R1805.mobAI) u.ai = R1805.mobAI;
    return u;
  };
  async function fightMob(m, a) {
    const o = a.f5.o, k = o.model;
    world.locked = true;
    world.path = null;
    snd("sfx_claw", 0.6);
    S.flash = 0.5;
    S.flashColor = "#fff";
    if (R1805.preMob) for (let i = 0; i < 40 && !R1805.preMob([k, PAIR[k]]); i++) await sleep(100);
    await fadeOut(200);
    const pr = startBattle({ title: "万妖塔 · " + m.name, bg: "bg_tw5", enemies: [mk(k, o.elite), mk(PAIR[k])], exp: o.elite ? 435 : 290, gold: o.elite ? 300 : 200 });
    await fadeIn(200);
    const win = await pr;
    S.scene = drawMap;
    ensure(m.id);
    if (win !== false) {
      (FL().dead = FL().dead || {})[o.uid] = 1;
      world.actors = world.actors.filter((q) => q !== a);
    } else {
      partyRevive(0.3);
      a.f5.cool = 1;
      const s = m.start;
      putHero(s[0], s[1], "up");
      ST.near = m.pads.findIndex((q) => Math.hypot(q.x - s[0], q.y - s[1]) < 110);
      toast("败下阵来……养好伤、备足丹药再来", 2600);
      setTimeout(() => {
        a.f5.cool = 0;
      }, 3e3);
    }
    world.locked = false;
  }
  function syncBoss() {
    if (!ST.boss) return;
    ST.boss.hidden = ST.won && !(window.R968 && R968.back(5));
  }
  setInterval(() => {
    try {
      if (here() && here().id === 2) {
        const w = !!F5().f5_5_won1;
        if (w !== ST.won) ST.won = w;
        syncBoss();
      }
    } catch (e) {
    }
  }, 500);
  const camTo = async (x, y, ms) => {
    const z = VZ(), c0 = world.cam || { x: 0, y: 0 }, t1 = [x - W / z / 2, y - H / z * 0.5];
    world.camFocus = [x, y];
    const x0 = c0.x, y0 = c0.y, t0 = performance.now();
    while (performance.now() - t0 < ms) {
      const k = (performance.now() - t0) / ms, e = k * k * (3 - 2 * k);
      world.cam = { x: x0 + (t1[0] - x0) * e, y: y0 + (t1[1] - y0) * e };
      ST.cam = { m: (here() || {}).id, x: world.cam.x, y: world.cam.y };
      await nextFrame();
    }
  };
  const TURT = { a: 0, dy: 0, t: 0 };
  function drawTurtle() {
    const im = window.R1805B && R1805B.pic("guimap");
    if (!im || TURT.a <= 0) return;
    const w = 640, h = w * im.height / im.width;
    ctx.save();
    ctx.globalAlpha *= 0.8 * TURT.a;
    const s = A("stepShade");
    if (s) ctx.drawImage(s, 1840 - 400, 1330 - 60, 800, 120);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= TURT.a;
    ctx.beginPath();
    ctx.rect(1300, 700, 1100, 640);
    ctx.clip();
    ctx.drawImage(im, 1840 - w / 2, 1336 - h + TURT.dy + Math.sin(performance.now() / 900) * 2.2, w, h);
    ctx.restore();
    if (TURT.t) {
      const f = (performance.now() - TURT.t) * 0.024;
      for (const [dx, d, k] of [[-190, 0, 1], [60, 8, 1.25], [230, 16, 0.9], [-60, 26, 1.4]]) if (f > d && f < d + 40) frame(ctx, "cast", 1840 + dx, 1380, 330 * k, 410 * k, Math.min(23, (f - d) * 0.6), 0.9);
    }
  }
  ST.after = {
    async show() {
      for (let i = 0; i < 80 && !(window.R1805B && R1805B.pic("guimap")); i++) await sleep(60);
      TURT.dy = 0;
      TURT.t = 0;
      const t = performance.now();
      while (performance.now() - t < 700) {
        TURT.a = (performance.now() - t) / 700;
        await nextFrame();
      }
      TURT.a = 1;
    },
    async sink() {
      const t = performance.now();
      snd("sfx_star", 0.8);
      TURT.t = t;
      while (performance.now() - t < 2800) {
        const k = (performance.now() - t) / 2800;
        TURT.dy = 90 * k * k;
        TURT.a = Math.max(0, 1 - Math.max(0, k - 0.35) / 0.6);
        await nextFrame();
      }
      TURT.a = 0;
    },
    done() {
      TURT.a = 0;
      TURT.t = 0;
      try {
        R1805B.freePic();
      } catch (e) {
      }
    }
  };
  const camBack = () => {
    world.camFocus = null;
  };
  async function lineUp() {
    const p = world.player, T = [[1690, 1560], [1990, 1560]], fs = world.followers || [];
    ST.hold = fs.map((f, i) => T[i] ? { from: [f.x, f.y], to: T[i], t0: performance.now(), ms: Math.max(350, Math.hypot(f.x - T[i][0], f.y - T[i][1]) / 230 * 1e3) } : null);
    if (Math.hypot(p.x - 1840, p.y - 1500) > 8) await moveActor(p, 1840, 1500, 230);
    p.face = "up";
    p.face8 = "up";
    p.moving = false;
  }
  function holdStep() {
    const H2 = ST.hold;
    if (!H2) return;
    if (!here() || here().id !== 2 || !world.locked) {
      ST.hold = null;
      const p = world.player, F = [p, ...world.followers || []];
      if (F.length > 1) world.trail = Array.from({ length: 61 }, (_, k) => {
        const i = Math.min(F.length - 2, Math.floor(k / 11)), t = Math.min(1, k / 11 - i), A0 = F[i], B0 = F[i + 1];
        return [A0.x + (B0.x - A0.x) * t, A0.y + (B0.y - A0.y) * t, "up"];
      });
      return;
    }
    (world.followers || []).forEach((f, i) => {
      const h = H2[i];
      if (!h) return;
      const k = Math.min(1, (performance.now() - h.t0) / h.ms), dx = h.to[0] - h.from[0];
      f.x = h.from[0] + dx * k;
      f.y = h.from[1] + (h.to[1] - h.from[1]) * k;
      f.moving = k < 1;
      f.face = f.face8 = k < 1 && Math.abs(dx) > 40 ? dx > 0 ? "right" : "left" : "up";
    });
  }
  async function bossTalk() {
    if (ST.won) return;
    await bossStage();
  }
  async function bossStage() {
    const f = FL();
    await Promise.all([lineUp(), camTo(1840, 1330, 900)]);
    if (!f.preSeen) {
      await talk(TX.pre);
      f.preSeen = 1;
    } else await talk([TX.pre[6]]);
    await fightBoss();
  }
  async function fightBoss() {
    const ev = R627.SEG.wyt5_n3.g.ev[0], t0 = Date.now();
    camBack();
    await R627.fight("wyt5_n3", ev, true);
    world.locked = true;
    S.scene = drawMap;
    ensure(2);
    ST.won = !!F5().f5_5_won1;
    syncBoss();
    if (!ST.won) {
      putHero(1840, 1960, "up");
      ST.bossHold = false;
      world.locked = false;
      return;
    }
    try {
      if (!FL().postSeen) {
        FL().postSeen = 1;
        await after();
      }
    } finally {
      world.locked = false;
    }
  }
  async function after() {
    putHero(1840, 1500, "up");
    await lineUp();
    await camTo(1840, 1330, 500);
    if (ST.after) {
      await ST.after.show();
    }
    await talk(TX.postA);
    await talk(TX.postB);
    if (ST.after) await ST.after.sink();
    await talk(TX.postC);
    if (ST.after) ST.after.done();
    backSign();
    camBack();
    toast("殿前的石阶通往第六层", 2600);
  }
  async function forward() {
    const c = await choose("万妖塔 · 第五层", ["上第六层", "回塔下荒原", "留在这层"]);
    world.locked = false;
    if (c === 0) {
      F5().f5_seen_city = true;
      return goMap("wyt_f6");
    }
    if (c === 1) return window.R472 && R472.goWasteland ? R472.goWasteland() : goMap("wyt_base");
  }
  try {
    if (window.R968 && R968.B[5]) {
      R968.B[5].map = "wyt5_n3";
      R968.B[5].at = [1840, 1290];
    }
  } catch (e) {
  }
  function reset() {
    delete F0().r1805;
    const f = F5();
    for (const k of ["f5_5_won1", "f5_seen_city", "r629BellHeard", "r629LampLit"]) delete f[k];
    for (const m of MAPS) for (const o of m.loot || []) {
      delete F0()[o.flag];
      if (o.legacyFlag) delete F0()[o.legacyFlag];
    }
    ST.off = {};
    syncState();
    toast("第五层新图的匾、箱子、妖怪、首领都还原了", 2200);
  }
  try {
    const add = () => {
      const p = document.getElementById("dbgPanel");
      if (!p || p.querySelector("[data-r1805]")) return;
      const h = document.createElement("h4");
      h.textContent = "12-29 新加 · 万妖塔第五层（新图）";
      h.setAttribute("data-r1805", "1");
      p.appendChild(h);
      const row = document.createElement("div");
      row.className = "row";
      const B = (t, fn) => {
        const b = document.createElement("button");
        b.textContent = t;
        b.onclick = () => {
          fn(b);
        };
        row.appendChild(b);
        return b;
      };
      [["外城街巷", 0], ["内城", 1], ["山神庙（首领）", 2], ["吞声阁", 3], ["拓碑房", 4]].forEach(([t, i]) => B(t, () => {
        try {
          p.hidden = true;
        } catch (e) {
        }
        const s = MAPS[i].start;
        goto(NM[i], s[0], s[1]);
      }));
      B("全部还原", reset);
      B(OFF() ? "现在是老图，点这里换回新图" : "现在是新图，点这里换回老图", (b) => {
        try {
          localStorage.setItem("gx_r1805_off", OFF() ? "0" : "1");
        } catch (e) {
        }
        b.textContent = OFF() ? "现在是老图，点这里换回新图" : "现在是新图，点这里换回老图";
      });
      p.appendChild(row);
    };
    const watch = (p) => {
      add();
      new MutationObserver(() => {
        if (!p.querySelector("[data-r1805]")) add();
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
  window.R1805 = { MAPS, BOOK, NM, IDX, ST, FL, F5, free, here, ready, ensure, reset, goto, putHero, fightMob, bossStage, fightBoss, mk, TX, PLAQ, talk, A, off: OFF, V, D };
})();
