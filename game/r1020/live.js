(function() {
  "use strict";
  if (typeof drawBaked !== "function" || !window.R1020 || window.R1020V || /[?&]r1020liveoff/.test(location.search)) return;
  const now = () => performance.now() / 1e3;
  let FL = null;
  const flame = () => {
    if (!FL) {
      FL = new Image();
      FL.src = "r970/flame.webp?v=2";
    }
    return FL.complete && FL.naturalWidth ? FL : null;
  };
  const gust = (t, p) => 0.72 + 0.28 * Math.sin(t * 0.41 + p) * Math.sin(t * 0.13 + p * 2);
  function flag(im, o, q) {
    const t = now(), W1 = im.width, H1 = im.height, k = o.w / W1, x0 = Math.round(q[0] * W1), y0 = Math.round(q[1] * H1), y1 = Math.round(q[2] * H1), g = gust(t, o.x), st = 6;
    ctx.drawImage(im, 0, 0, x0, H1, o.x, o.y, x0 * k, o.h);
    ctx.drawImage(im, x0, 0, W1 - x0, y0, o.x + x0 * k, o.y, (W1 - x0) * k, y0 * k);
    ctx.drawImage(im, x0, y1, W1 - x0, H1 - y1, o.x + x0 * k, o.y + y1 * k, (W1 - x0) * k, (H1 - y1) * k);
    for (let x = x0; x < W1; x += st) {
      const u = (x - x0) / (W1 - x0), w = Math.min(st, W1 - x), dy = (Math.sin(t * 5.4 * g - u * 7.2) * 11 * Math.pow(u, 0.8) + Math.sin(t * 9.1 - u * 13) * 2.4 * u + u * u * 12 * (1.1 - g)) * k;
      ctx.drawImage(im, x, y0, w, y1 - y0, o.x + x * k, o.y + y0 * k + dy, w * k + 0.6, (y1 - y0) * k);
    }
  }
  function hang(im, o, q) {
    const t = now(), W1 = im.width, H1 = im.height, k = o.w / W1, xa = Math.round(q[0] * W1), xb = Math.round(q[1] * W1), ya = Math.round(q[2] * H1), yb = Math.round(q[3] * H1), g = gust(t, o.x), st = 4;
    ctx.drawImage(im, 0, 0, W1, ya, o.x, o.y, o.w, ya * k);
    if (xa) ctx.drawImage(im, 0, ya, xa, H1 - ya, o.x, o.y + ya * k, xa * k, (H1 - ya) * k);
    ctx.drawImage(im, xb, ya, W1 - xb, H1 - ya, o.x + xb * k, o.y + ya * k, (W1 - xb) * k, (H1 - ya) * k);
    ctx.drawImage(im, xa, yb, xb - xa, H1 - yb, o.x + xa * k, o.y + yb * k, (xb - xa) * k, (H1 - yb) * k);
    for (let y = ya; y < yb; y += st) {
      const v = (y - ya) / (yb - ya), h = Math.min(st, yb - y), dx = (Math.sin(t * 1.9 * g - v * 1.7) * 9 + Math.sin(t * 4.3 - v * 4) * 2.2) * Math.pow(v, 1.3) * k;
      ctx.drawImage(im, xa, y, xb - xa, h, o.x + xa * k + dx, o.y + y * k, (xb - xa) * k, h * k + 0.6);
    }
  }
  const flick = (t, p) => 0.5 + 0.5 * (0.6 * Math.sin(t * 6.1 + p) + 0.4 * Math.sin(t * 11.3 + p * 2.3));
  function lamp(im, o, a, q) {
    const W1 = im.width, H1 = im.height, r = q || [0, 0, 1, 1];
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= a * flick(now(), o.x * 0.7 + o.y * 0.3);
    ctx.drawImage(im, r[0] * W1, r[1] * H1, (r[2] - r[0]) * W1, (r[3] - r[1]) * H1, o.x + r[0] * o.w, o.y + r[1] * o.h, (r[2] - r[0]) * o.w, (r[3] - r[1]) * o.h);
    ctx.restore();
  }
  function stove(im, o) {
    const f = flame(), x = o.x + 0.645 * o.w, y = o.y + 0.872 * o.h, w = 0.3 * o.w;
    if (f) {
      const i = Math.floor(now() * 12) % 12;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(o.x + 0.5 * o.w, o.y + 0.885 * o.h);
      ctx.lineTo(o.x + 0.5 * o.w, o.y + 0.76 * o.h);
      ctx.quadraticCurveTo(x, o.y + 0.62 * o.h, o.x + 0.79 * o.w, o.y + 0.76 * o.h);
      ctx.lineTo(o.x + 0.79 * o.w, o.y + 0.885 * o.h);
      ctx.closePath();
      ctx.clip();
      ctx.globalAlpha *= 0.85;
      ctx.drawImage(f, i * 160, 0, 160, 210, x - w / 2, y - w * 210 / 160, w, w * 210 / 160);
      ctx.restore();
    }
    const W1 = im.width, H1 = im.height, sx = 0.7 * W1, sw = W1 - sx, sh = 0.17 * H1;
    ctx.save();
    for (let i = 0; i < 2; i++) {
      const u = (now() * 0.28 + i / 2) % 1;
      ctx.globalAlpha = 0.55 * Math.sin(u * Math.PI);
      ctx.drawImage(im, sx, 0, sw, sh, o.x + 0.7 * o.w + u * 10, o.y - u * 46, sw * o.w / W1 * (1 + u * 0.25), sh * o.h / H1 * (1 + u * 0.25));
    }
    ctx.restore();
  }
  const MOVE = { r627_25_o00: (im, o) => flag(im, o, [0.25, 0.09, 0.5]), r627_211_o11: (im, o) => hang(im, o, [0.1, 0.735, 0.172, 0.612]), r627_211_o20: (im, o) => hang(im, o, [0.262, 0.9, 0.169, 0.615]) };
  const OVER = { r627_29_o022: stove, r627_29_o026: (im, o) => lamp(im, o, 0.3, [0.68, 0.01, 0.91, 0.44]), r627_29_o028: (im, o) => lamp(im, o, 0.35) };
  drawBaked = /* @__PURE__ */ ((orig) => function(o) {
    const m = o && o.img && typeof o.uid === "string" && MOVE[o.img], im = m && IMG[o.img];
    if (m && im && !o.flip) {
      ctx.save();
      try {
        m(im, o);
      } finally {
        ctx.restore();
      }
      return;
    }
    const r = orig.apply(this, arguments);
    try {
      if (!o || typeof o.uid !== "string" || !/^r627_2[679]_/.test(o.uid)) return r;
      const i2 = IMG[o.img];
      if (!i2 || o.r627w && o.r627w !== "always") return r;
      if (OVER[o.img]) OVER[o.img](i2, o);
      else if (/(廊灯\d|岸灯|门[左右]灯|灯座)$/.test(o.uid)) lamp(i2, o, 0.28);
      else if (/灯光$/.test(o.uid)) lamp(i2, o, 0.5);
    } catch (e) {
    }
    return r;
  })(drawBaked);
  window.R1020V = { MOVE, OVER };
})();
