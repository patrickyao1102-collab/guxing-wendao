(function() {
  "use strict";
  if (window.JSHUI) return;
  const M = window.JIAO_M || {}, DIR = "r1305jiao/shui/", V = M.v || "?v=1", LIST = M.shui || {}, CNT = (n) => LIST[n].n || LIST[n], Q = {}, FPS = 24, now = () => performance.now() / 1e3, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  function load(n) {
    let q = Q[n];
    if (q || !LIST[n] || window.__SHUI_ONLY && !__SHUI_ONLY.includes(n)) return q;
    q = Q[n] = { n, len: CNT(n) / FPS, ok: 0, from: 0, rate: 1, t0: -99 };
    if (window.__SHUI_LAB) {
      q.seq = [];
      let k = 0;
      for (let i = 0; i < CNT(n); i++) {
        const im = new Image();
        im.onload = im.onerror = () => {
          if (++k >= CNT(n)) q.ok = 1;
        };
        im.src = DIR + n + "/" + String(i).padStart(3, "0") + ".jpg" + V;
        q.seq.push(im);
      }
      return q;
    }
    fetch(DIR + n + ".mp4" + V).then((r) => r.ok ? r.blob() : Promise.reject(r.status)).then((b) => {
      if (Q[n] !== q) return;
      const v = q.v = document.createElement("video");
      v.muted = v.defaultMuted = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.setAttribute("muted", "");
      v.preload = "auto";
      q.url = URL.createObjectURL(b);
      v.onerror = () => {
        q.bad = 1;
        q.ok = 0;
      };
      v.onloadeddata = () => {
        if (q.ok) return;
        const p = v.play(), done = () => {
          if (q.t0 > -9) return;
          try {
            v.pause();
            v.currentTime = 0;
          } catch (e) {
          }
          q.ok = 1;
        };
        p && p.then ? p.then(done, () => {
          q.ok = 1;
        }) : done();
      };
      v.src = q.url;
      v.load();
    }).catch(() => {
      q.bad = 1;
    });
    return q;
  }
  const ok = (n) => !!(Q[n] && Q[n].ok && !Q[n].bad), time = (q) => q.from + (now() - q.t0) * q.rate;
  function start(n, from = 0, rate = 1) {
    const q = load(n);
    q.from = from;
    q.rate = rate;
    q.t0 = now();
    q.pg = (q.pg || 0) + 1;
    if (q.v) try {
      if (Math.abs(q.v.currentTime - from) > 0.04) q.v.currentTime = from;
      q.v.playbackRate = rate;
      q.man = q.busy = q.has = 0;
      const p = q.v.play();
      p && p.catch && p.catch(() => {
        q.man = 1;
      });
    } catch (e) {
      q.man = 1;
    }
    q.t = () => time(q);
    q.stop = () => {
      q.t0 = -99;
      if (q.v) try {
        q.v.pause();
        q.v.currentTime = 0;
      } catch (e) {
      }
    };
    return q;
  }
  function prime(n, from = 0) {
    const q = load(n), v = q && q.v;
    if (!v || !q.ok) return;
    try {
      v.currentTime = from;
      v.playbackRate = 1;
      const g = q.pg = (q.pg || 0) + 1, p = v.play(), halt = () => {
        if (q.pg === g && q.t0 < 0) {
          v.pause();
          v.currentTime = from;
        }
      };
      p && p.then ? p.then(halt, () => {
      }) : halt();
    } catch (e) {
    }
  }
  function step(q, v, d) {
    if (!q.cv) {
      q.cv = document.createElement("canvas");
      q.cv.width = v.videoWidth;
      q.cv.height = v.videoHeight;
    }
    const keep = () => {
      try {
        q.cv.getContext("2d").drawImage(v, 0, 0);
        q.has = 1;
      } catch (e) {
      }
    };
    if (!v.onseeked) {
      v.onseeked = () => {
        if (q.man && q.t0 > 0) {
          keep();
          q.busy = 0;
        }
      };
      if (v.readyState >= 2 && !v.seeking) keep();
    }
    if (!q.busy && Math.abs(d) > 0.03) {
      q.busy = 1;
      v.currentTime = Math.min(time(q), q.len - 0.02);
    }
    return q.has ? q.cv : null;
  }
  function pic(q) {
    if (q.seq) return q.seq[clamp(Math.floor(time(q) * FPS + 1e-3), 0, q.seq.length - 1)];
    const v = q.v;
    if (!v) return null;
    const d = time(q) - v.currentTime;
    if (q.t0 > 0 && !q.man && now() - q.t0 > 0.5 && Math.abs(v.currentTime - q.from) < 0.02 && !v.seeking) q.man = 1;
    if (q.man && q.t0 > 0) return step(q, v, d);
    const w = Math.min(2.6, q.rate * (d > 0.5 ? 1.8 : d > 0.12 ? 1.35 : d < -0.12 ? 0.8 : 1));
    if (q.t0 > 0 && !v.seeking && Math.abs(v.playbackRate - w) > 0.02) v.playbackRate = w;
    return v.readyState >= 2 ? v : null;
  }
  function back(c, q, a) {
    const im = pic(q);
    if (!im || a <= 0.01) return;
    const a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(im, 0, 0, 1280, 720, 0, 0, 1280, 720);
    c.globalAlpha = a0;
  }
  function front(c, q, a) {
    const im = pic(q);
    if (!im || a <= 0.01) return;
    c.save();
    c.globalAlpha *= a;
    c.globalCompositeOperation = "multiply";
    c.drawImage(im, 643, 722, 635, 572, 483.75, 2.5, 793.75, 715);
    c.globalCompositeOperation = "lighter";
    c.drawImage(im, 3, 722, 635, 572, 483.75, 2.5, 793.75, 715);
    c.restore();
  }
  let T1 = null, T2 = null;
  const box = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function dip(c, q, a, x0, y0, w, h, y1) {
    const im = pic(q);
    if (!im || a <= 0.01) return;
    T1 = T1 || box(512, 200);
    const g = T1.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "copy";
    g.drawImage(im, x0, y0, w, h, 0, 0, 512, 200);
    g.globalCompositeOperation = "destination-in";
    const r = g.createLinearGradient(0, 0, 0, 200);
    r.addColorStop(0, "rgba(0,0,0,0)");
    r.addColorStop(clamp((y1 - y0) / h, 0.05, 0.95), "rgba(0,0,0,.92)");
    r.addColorStop(1, "#000");
    g.fillStyle = r;
    g.fillRect(0, 0, 512, 200);
    const s = g.createLinearGradient(300, 0, 512, 0);
    s.addColorStop(0, "#000");
    s.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = s;
    g.fillRect(0, 0, 512, 200);
    g.globalCompositeOperation = "source-over";
    c.save();
    c.globalAlpha *= a;
    c.drawImage(T1, x0, y0, w, h);
    c.restore();
  }
  function feet(c, q, a, x, y, w = 230, h = 84) {
    const im = pic(q);
    if (!im || a <= 0.01) return;
    T2 = T2 || box(160, 60);
    const g = T2.getContext("2d"), x0 = x - w / 2, y0 = Math.min(720 - h, y - h * 0.42);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "copy";
    g.drawImage(im, x0, y0, Math.min(w, 1280 - x0), h, 0, 0, 160 * Math.min(1, (1280 - x0) / w), 60);
    g.globalCompositeOperation = "destination-in";
    g.setTransform(80, 0, 0, 30, 80, 30);
    const r = g.createRadialGradient(0, 0.12, 0, 0, 0.12, 0.92);
    r.addColorStop(0, "#000");
    r.addColorStop(0.45, "rgba(0,0,0,.92)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(-1, -1, 2, 2);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    c.save();
    c.globalAlpha *= a;
    c.drawImage(T2, x0, y0, w, h);
    c.restore();
  }
  function light(c, q, x, y, r, sx, sy, a, k = 0.5) {
    if (time(q) > q.len + 0.02) return;
    const im = pic(q), d = LIST[q.n];
    if (!im || a <= 0.01) return;
    for (const g of [c, window.GUANG && GUANG.of(c)]) {
      if (!g) continue;
      g.save();
      g.globalAlpha *= g === c ? a : a * k;
      g.globalCompositeOperation = "lighter";
      g.translate(x, y);
      if (r) g.rotate(r);
      g.scale(sx, sy);
      g.drawImage(im, 0, 0, d.w, d.h, -d.ax, -d.ay, d.w, d.h);
      g.restore();
    }
  }
  function ray(c, q, A, B, o = {}) {
    const d = LIST[q.n], dx = B[0] - A[0], dy = B[1] - A[1], s = o.s || Math.hypot(dx, dy) / (d.bx - d.ax);
    light(c, q, A[0], A[1], Math.atan2(dy, dx), s, s * (o.w || 1) * (o.flip ? -1 : 1), o.a == null ? 1 : o.a, o.g);
  }
  function drop(l) {
    for (const n of l) {
      const q = Q[n];
      if (!q) continue;
      delete Q[n];
      if (q.v) try {
        q.v.pause();
        q.v.removeAttribute("src");
        q.v.load();
        URL.revokeObjectURL(q.url);
      } catch (e) {
      }
      q.seq = q.v = q.cv = null;
    }
  }
  function free() {
    drop(Object.keys(Q));
    T1 = T2 = null;
  }
  window.JSHUI = { load, want: (l) => l.forEach(load), ok, start, prime, drop, back, front, dip, feet, light, ray, free, sm, has: (n) => !!LIST[n] };
})();
