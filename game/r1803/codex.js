window.R1803X = (function() {
  "use strict";
  let GROUND = null;
  function navigatorFor(m) {
    const c = m.cell, mid = ([i, j]) => [c * (i + 0.5), c * (j + 0.5)], ij = (x, y) => [Math.floor(x / c), Math.floor(y / c)], free = (i, j) => m.grid[j]?.[i] == ".", hit = (x, y) => free(...ij(x, y));
    function clear(x, y) {
      let r = c <= 24 ? 0 : 56, h = r ? 16 : 0;
      return hit(x - r, y - h) && hit(x + r, y + h) && hit(x - r, y + h) && hit(x + r, y - h);
    }
    function direct(x, y, X, Y) {
      let n = Math.ceil(Math.hypot(X - x, Y - y) / 6);
      for (let i = 1; i <= n; i++) if (!clear(x + (X - x) * i / n, y + (Y - y) * i / n)) return false;
      return true;
    }
    function route(x, y, X, Y, warp = true) {
      if (!clear(X, Y)) return null;
      if (direct(x, y, X, Y)) return [[X, Y]];
      let [i, j] = ij(x, y), [a, b] = ij(X, Y), w = m.w, id = i + j * w, end = a + b * w, q = [id], back = new Int32Array(w * m.h).fill(-1);
      back[id] = id;
      for (let z = 0; z < q.length && back[end] < 0; z++) {
        let I = q[z], u = I % w, v = Math.floor(I / w), list = [[u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]];
        if (warp) for (let [l, r] of m.pairs) {
          if (u == l[0] && v == l[1]) list.push(r);
          if (u == r[0] && v == r[1]) list.push(l);
        }
        for (let [nx, ny] of list) {
          let to = nx + ny * w;
          if (free(nx, ny) && back[to] < 0) {
            q.push(to);
            back[to] = I;
          }
        }
      }
      if (back[end] < 0) return null;
      let pts = [[X, Y]];
      for (let n = end; ; n = back[n]) {
        pts.unshift(mid([n % w, Math.floor(n / w)]));
        if (n == id) break;
      }
      let res = [], pt = [x, y];
      for (let n = 0; n < pts.length; ) {
        let t = n;
        while (t + 1 < pts.length && Math.hypot(pts[t][0] - pts[t + 1][0], pts[t][1] - pts[t + 1][1]) <= c * 1.44 && direct(...pt, ...pts[t + 1])) t++;
        pt = pts[t];
        res.push(pt);
        n = t + 1;
      }
      return res;
    }
    return { route, hit, clear, direct, mid, ij };
  }
  function viewport(m, x, y, w = 1707, h = 960) {
    return { x: Math.min(m.W - w, Math.max(0, Math.round(x - w / 2))), y: Math.min(m.H - h, Math.max(0, Math.round(y - h * 0.58))), w, h };
  }
  function direction(x, y) {
    return (Math.round(Math.atan2(y, x) * 4 / Math.PI) + 8) % 8;
  }
  function warpPose(f, p, X, Y) {
    let b = f >= 20;
    return { x: b ? X : p.x, y: b ? Y : p.y, f, p, alpha: Math.max(0, Math.min(1, (Math.abs(f - 19) - 3) / 8)) };
  }
  const stride = 180 * 0.75, speed = stride / 1.28;
  function gait(distance, dir) {
    let u = distance * 8 / stride, F = Math.round(u), angle = dir * Math.PI / 4;
    let residual = (F - u) * stride / 8;
    let heel = [0, 2.17, -0.89, 2.68][F % 4];
    return { f: F % 8, ox: (residual + heel) * Math.cos(angle), oy: (residual + heel) * Math.sin(angle) };
  }
  const life = /* @__PURE__ */ (function() {
    function life2(A, T, idx) {
      function pos(o, t) {
        if (o.kind != "mob") return o;
        const [[x, y], [X, Y]] = o.way, d = Math.hypot(X - x, Y - y), len = d / o.speed, u = (t + o.phase) % (2 * (len + o.rest)), v = u % (len + o.rest), k = Math.min(1, v / len), back = u >= len + o.rest, f = back ? 1 - k : k;
        return { x: x + (X - x) * f, y: y + (Y - y) * f, dir: v >= len ? "S" : X == x ? Y > y != back ? "S" : "N" : X > x != back ? "E" : "W", step: v < len ? Math.floor(v * 24) % 12 : 0 };
      }
      function layer(m, t, S = {}) {
        const flags = S.flags || {}, state = { ...S, add({ q, draw, shadow, ctx, on, fr, seal }) {
          for (let o of m.events) {
            if (o.kind == "zone" || flags[o.flag] && ["fight", "pearl"].includes(o.kind)) continue;
            let { x, y, dir, step } = pos(o, t), s = Math.sin(fr * 0.132 + x), id = o.icon;
            if (!on(x, y + 155, 510, 520)) continue;
            let glint = (x2, y2, d = 61) => draw("标3", x2, y2 + 4 * s, d, d, 0.87 + 0.12 * s);
            switch (o.kind) {
              case "talk":
                shadow(x, y, 124, 73, 0.8);
                q.push([y, () => {
                  let u = 168 / 110;
                  ctx.drawImage(T[id], 0, 0, 192, 192, x - 96 * u, y - 162 * u, 192 * u, 192 * u);
                  glint(x, y - 176, 54);
                }]);
                break;
              case "room":
                q.push([y + 4, () => {
                  draw("标5", x, y - 21 + s * 3, 86, 86);
                  glint(x + 13, y - 70, 54);
                }]);
                break;
              case "find":
                q.push([y + 1, () => {
                  if (id) draw(id, x, y + 12, 55, 48);
                  if (!flags[m.k + "find" + o.name]) glint(x, y - 1);
                }]);
                break;
              case "gear": {
                let act = S.gear?.o === o ? S.gear.f : -1;
                shadow(x, y, 161, 99, 0.86);
                q.push([y, () => {
                  if (act >= 0) draw("枢" + o.action, x, y + 10, 144, 140, 1, false, Math.min(15, act));
                  else draw(flags[o.flag] ? "定枢" : o.action == "drop" ? "空枢" : "枢turn", x, y + 9, 134, 126);
                  if (!flags[o.flag]) glint(x, y - 89, 58);
                }]);
                break;
              }
              case "pearl":
                q.push([y, () => draw("标8", x, y + 6 + s * 5, 111, 111)]);
                break;
              case "box": {
                let open = flags[o.flag] || flags[o.legacyFlag], wet = o.gate && !flags[o.gate], active = S.gear && S.gear.o.flag === o.gate ? S.gear.f : -1;
                shadow(x, y + 3, 102, 54, 0.81);
                q.push([y, () => {
                  draw(open ? "拾物1" : "拾物0", x, y + 6, 71, open ? 82 : 62);
                  if (wet) {
                    const a = active > 15 ? Math.max(0, 1 - (active - 15) / 16) : 1;
                    draw("阵1", x, y + 60, 178, 119, 0.66 * a);
                    draw("wave", x, y + 82, 187, 181, 0.76 * a, false, active < 16 ? Math.floor(fr / 3) % 5 : Math.min(15, active - 16));
                    draw("wake", x, y + 94, 187, 188, 0.76 * a, false, fr);
                  } else if (!open) glint(x + 4, y - 21, 41);
                }]);
                break;
              }
              case "back":
                seal(0, x, y, 141, 91);
                break;
              case "fight":
                shadow(x, y, 292, 145, 0.9);
                q.push([y, () => draw("蛟", x, y, 301, 304)]);
                break;
              case "boss":
                shadow(x, y, 221, 115, 0.85);
                q.push([y, () => draw("霁月", x, y + 20, 223.5, 298, 1, false, fr % 72)]);
                break;
              case "mob": {
                let a = idx[o.model], h = o.h, r = h / a.walk.bodyH;
                shadow(x, y, Math.min(229, 0.99 * h), 0.5 * h, 0.85);
                q.push([y, () => {
                  ctx.save();
                  ctx.translate(x, y);
                  let [row, flip] = a.walk.directions[dir];
                  if (flip) ctx.scale(-1, 1);
                  ctx.drawImage(T[o.model], a.walk.map[step] * a.fw, row * a.fh, a.fw, a.fh, -a.footX * r, -a.footY * r, a.fw * r, a.fh * r);
                  ctx.restore();
                  if (o.elite) draw("标7", x, y - h + 11 + s * 2, 64, 64);
                }]);
                break;
              }
            }
          }
          let j = S.warp;
          if (j) {
            let { f, p, x, y } = j, n = f < 20 ? Math.min(15, f) : Math.max(0, 15 - (f - 20));
            q.push([9121, () => {
              if (f < 20) {
                draw("wave", x, y + 91, 311, 358, 1, false, n);
                if (p.type == "fake" && f >= 4) draw("crack", x, y + 71, 218, 159, 1, false, f - 4);
              } else {
                draw("wave", x, y + 87, 304, 317, 1, false, n);
                draw("pearls", x, y + 86, 280, 334, 1, false, f - 20);
              }
            }]);
          }
        } };
        return state;
      }
      return { pos, layer };
    }
    return life2;
  })();
  const paint1 = /* @__PURE__ */ (function() {
    function renderer(A, T) {
      const material = /* @__PURE__ */ new Map();
      function relief(id) {
        if (material.has(id)) return material.get(id);
        const [W, H] = A[id], w = W + 24, h = H + 24;
        const make = () => {
          const c = typeof document !== "undefined" ? document.createElement("canvas") : require("@napi-rs/canvas").createCanvas(w, h);
          c.width = w;
          c.height = h;
          return c;
        };
        const mask = make(), m = mask.getContext("2d"), base = make(), b = base.getContext("2d");
        m.drawImage(T[id], 12, 12);
        function pigment(tone) {
          m.globalCompositeOperation = "source-in";
          m.fillStyle = tone;
          m.fillRect(0, 0, w, h);
        }
        pigment("#e0fbff");
        b.globalAlpha = 0.8;
        b.drawImage(mask, 1, 5);
        pigment("#08273e");
        b.globalAlpha = 0.62;
        b.drawImage(mask, -3, -2);
        b.drawImage(mask, 3, -2);
        b.globalAlpha = 0.78;
        b.drawImage(mask, 0, -3);
        b.drawImage(mask, 0, 0);
        b.globalAlpha = 1;
        b.filter = "saturate(1.39) contrast(1.18) brightness(.96)";
        b.drawImage(T[id], 12, 12);
        b.filter = "none";
        material.set(id, base);
        return base;
      }
      function paint(ctx, m, cam, t, hero, st = {}) {
        const { x, y, w, h } = cam, fr = Math.floor(t * 24), on = (X, Y, W, H) => X + W / 2 >= x && X - W / 2 < x + w && Y >= y && Y - H < y + h;
        ctx.save();
        if (w == 1707 && h == 960) ctx.scale(1920 / 1707, 1080 / 960);
        ctx.translate(-x, -y);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
        const draw = (id, X, Y, W, H, a = 1, flip = false, f = 0) => {
          const im = T[id];
          if (!im) return;
          if (a !== 1) ctx.globalAlpha = a;
          if (flip) {
            ctx.save();
            ctx.translate(X, 0);
            ctx.scale(-1, 1);
            X = 0;
          }
          let [sw, sh, , c, r] = A[id];
          if (c) {
            sw /= c;
            sh /= r;
            f = f % (r * c);
            ctx.drawImage(im, f % c * sw, Math.floor(f / c) * sh, sw, sh, X - W / 2, Y - H, W, H);
          } else if (id === "石墙2") {
            const cut = 151, topH = 234;
            ctx.drawImage(im, 0, 0, sw, cut, X - W / 2, Y - H, W, topH);
            ctx.drawImage(im, 0, cut, sw, sh - cut, X - W / 2, Y - H + topH, W, H - topH);
          } else ctx.drawImage(im, X - W / 2, Y - H, W, H);
          if (flip) ctx.restore();
          if (a !== 1) ctx.globalAlpha = 1;
        };
        GROUND(ctx, m, x, y, w, h);
        let q = [], shadow = (X, Y, W, H, a) => draw("标6", X, Y + H / 2, W, H, a);
        const pools = (m.pools || []).filter(([X, Y, D]) => on(X, Y + D / 3, D, D * 2 / 3));
        function lit(op, gain) {
          if (!pools.length) return;
          ctx.save();
          ctx.globalCompositeOperation = op;
          for (let [X, Y, D, a, p] of pools) draw("石面受光", X, Y + D / 3, D, D * 2 / 3, a * gain, false, (fr + p) % 16);
          ctx.restore();
        }
        function seal(n, X, Y, W, H, cr = false, u = -1) {
          const id = "阵" + n, [sw, sh] = A[id], sx = W / sw, sy = H / sh, active = u >= 0;
          const nearby = hero ? Math.min(1, Math.max(0, (415 - Math.hypot(X - hero.x, Y - hero.y)) / 260)) : 0;
          const art = relief(id);
          ctx.save();
          ctx.globalAlpha = cr ? 0.35 : 0.97;
          ctx.drawImage(art, X - W * 0.5 - sx * 12, Y - H * 0.5 - sy * 12, art.width * sx, art.height * sy);
          ctx.restore();
          if (cr) {
            draw("crack", X, Y + H * 0.52, W * 1.07, H * 1.09, 1, false, 15);
            return;
          }
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          draw("wake", X, Y + H * 0.59, W * 1.08, H * 1.43, 0.23 + nearby * 0.17, false, fr);
          let idle = [0, 0, 1, 1, 2, 1, 1, 0];
          draw("wave", X, Y + H * 0.77, W * 1.37, H * 1.67, 0.48 + nearby * 0.32, false, idle[Math.floor(fr / 5) % 8]);
          ctx.restore();
          if (active) draw("wave", X, Y + H * 0.76, W, H * 1.52, 0.92, false, Math.min(15, u));
        }
        for (let p of m.portals) {
          if (!on(p.x, p.y + 135, 282, 270)) continue;
          let j = st.warp, cr = st.broken?.[m.k + p.n] && p.type === "fake";
          seal(p.id, p.x, p.y, 201, 146, cr, j?.p === p ? j.f : -1);
        }
        for (let o of m.objs) {
          let [id, X, Y, W, H, z, F] = o;
          if (!on(X, Y + 33, W * 1.45, H + 60)) continue;
          if (!(m.k === "c" && id === "海6") && !/船沙|海4$|海生|花带|礁岸|珊瑚丛|礁台|侧|柱|石墙[45]|玉栏|拾物[4567]/.test(id)) shadow(X + W * 0.028, Y - H * 0.058, W * 1.32, Math.min(H * 0.78, 177), 0.78);
          q.push([z, () => {
            let fade = hero && z > hero.y && Math.abs(X - hero.x) < W * 0.46 + 14 && hero.y > Y - H + 23 && H > 115 && hero.y < Y + 10;
            let drift = /^拾物[4567]$/.test(id) || id == "海1" ? 2.5 * Math.sin(fr * 0.096 + X) : 0;
            draw(id, X, Y + drift, W, H, fade ? 0.53 : 1, F);
          }]);
        }
        for (let i = Math.floor(x / 512) * 512; i < x + w; i += 512) for (let j = Math.floor(y / 512) * 512; j < y + h; j += 512) draw("light", i + 256, j + 512, 512, 512, m.k == "c" ? 0.63 : 0.085, false, fr);
        if (m.water) {
          for (let j = Math.floor(y / 240); j < (y + h) / 240; j++) for (let i = Math.floor(x / 240); i < (x + w) / 240; i++) if (m.water[j]?.[i] == "1") {
            let f = fr % 24;
            ctx.globalAlpha = 0.81;
            ctx.drawImage(T.light, f % 6 * 256 + i % 2 * 128, Math.floor(f / 6) * 256 + j % 2 * 128, 128, 128, i * 240, j * 240, 240, 240);
            ctx.globalAlpha = 1;
          }
        }
        for (let [id, X, Y, W, H, z, p, a, dx, dy] of m.fx) {
          if (!on(X, Y + H * 0.5 + dy, W + dx * 2, H + dy * 2)) continue;
          let phase = (fr + p * 31) * 0.022, D = dx * Math.sin(phase), B = dy * Math.cos(phase * 1.43);
          q.push([z, () => draw(id, X + D, Y + H * 0.5 + B, W, H, a, dx > 0 && Math.cos(phase) < 0, id == "lamp" ? (fr + p) % 16 : (fr + p) % 24)]);
        }
        for (let [X, Y, W, z, p] of m.flames || []) if (on(X, Y + W, W * 3, W * 3)) q.push([z, () => {
          let f = (fr + p) % 16;
          draw("暖光", X, Y + W * 0.84, W * 2.8, W * 1.68, 0.6, false, f);
          draw("烛焰", X, Y + W * 0.52, W, W, 1, false, f);
        }]);
        lit("overlay", 0.73);
        lit("screen", 0.105);
        if (st.add) st.add({ q, draw, shadow, ctx, on, fr, seal });
        q.sort((a, b) => a[0] - b[0]);
        for (let [, fn] of q) fn();
        lit("overlay", 0.31);
        ctx.restore();
      }
      return paint;
    }
    return renderer;
  })();
  const paint2 = /* @__PURE__ */ (function() {
    function renderer(A, T) {
      const material = /* @__PURE__ */ new Map();
      function relief(id) {
        if (material.has(id)) return material.get(id);
        const [W, H] = A[id], w = W + 24, h = H + 24;
        const make = () => {
          const c = typeof document !== "undefined" ? document.createElement("canvas") : require("@napi-rs/canvas").createCanvas(w, h);
          c.width = w;
          c.height = h;
          return c;
        };
        const mask = make(), m = mask.getContext("2d"), base = make(), b = base.getContext("2d");
        m.drawImage(T[id], 12, 12);
        function pigment(tone) {
          m.globalCompositeOperation = "source-in";
          m.fillStyle = tone;
          m.fillRect(0, 0, w, h);
        }
        pigment("#e0fbff");
        b.globalAlpha = 0.8;
        b.drawImage(mask, 1, 5);
        pigment("#08273e");
        b.globalAlpha = 0.62;
        b.drawImage(mask, -3, -2);
        b.drawImage(mask, 3, -2);
        b.globalAlpha = 0.78;
        b.drawImage(mask, 0, -3);
        b.drawImage(mask, 0, 0);
        b.globalAlpha = 1;
        b.filter = "saturate(1.39) contrast(1.18) brightness(.96)";
        b.drawImage(T[id], 12, 12);
        b.filter = "none";
        material.set(id, base);
        return base;
      }
      function paint(ctx, m, cam, t, hero, st = {}) {
        const { x, y, w, h } = cam, fr = Math.floor(t * 24), on = (X, Y, W, H) => X + W / 2 >= x && X - W / 2 < x + w && Y >= y && Y - H < y + h;
        ctx.save();
        if (w == 1707 && h == 960) ctx.scale(1920 / 1707, 1080 / 960);
        ctx.translate(-x, -y);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "medium";
        const draw = (id, X, Y, W, H, a = 1, flip = false, f = 0) => {
          const im = T[id];
          if (!im) return;
          if (a !== 1) ctx.globalAlpha = a;
          if (flip) {
            ctx.save();
            ctx.translate(X, 0);
            ctx.scale(-1, 1);
            X = 0;
          }
          let [sw, sh, , c, r] = A[id];
          if (c) {
            sw /= c;
            sh /= r;
            f = f % (r * c);
            ctx.drawImage(im, f % c * sw, Math.floor(f / c) * sh, sw, sh, X - W / 2, Y - H, W, H);
          } else if (id === "石墙2") {
            const cut = 151, topH = 234;
            ctx.drawImage(im, 0, 0, sw, cut, X - W / 2, Y - H, W, topH);
            ctx.drawImage(im, 0, cut, sw, sh - cut, X - W / 2, Y - H + topH, W, H - topH);
          } else ctx.drawImage(im, X - W / 2, Y - H, W, H);
          if (flip) ctx.restore();
          if (a !== 1) ctx.globalAlpha = 1;
        };
        GROUND(ctx, m, x, y, w, h);
        function mist(id, dx, dy, a) {
          ctx.save();
          ctx.globalAlpha = a;
          let X = dx + Math.floor((x - dx) / 1600) * 1600, Y = dy + Math.floor((y - dy) / 900) * 900;
          for (let i = X; i < x + w; i += 1600) for (let j = Y; j < y + h; j += 900) ctx.drawImage(T[id], i, j);
          ctx.restore();
        }
        const drift = -4 * t / Math.SQRT2;
        mist("雾_1", 6 * t, 0, 1);
        mist("雾_2", drift, drift, 1);
        if (!st.groundOnly) {
          let seal = function(n, X, Y, W, H, cr = false, u = -1) {
            const id = "阵" + n, [sw, sh] = A[id], sx = W / sw, sy = H / sh, active = u >= 0;
            const nearby = hero ? Math.min(1, Math.max(0, (415 - Math.hypot(X - hero.x, Y - hero.y)) / 260)) : 0;
            const art = relief(id);
            ctx.save();
            ctx.globalAlpha = cr ? 0.35 : 0.97;
            ctx.drawImage(art, X - W * 0.5 - sx * 12, Y - H * 0.5 - sy * 12, art.width * sx, art.height * sy);
            ctx.restore();
            if (cr) {
              draw("crack", X, Y + H * 0.52, W * 1.07, H * 1.09, 1, false, 15);
              return;
            }
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            draw("wake", X, Y + H * 0.59, W * 1.08, H * 1.43, 0.23 + nearby * 0.17, false, fr);
            let idle = [0, 0, 1, 1, 2, 1, 1, 0];
            draw("wave", X, Y + H * 0.77, W * 1.37, H * 1.67, 0.48 + nearby * 0.32, false, idle[Math.floor(fr / 5) % 8]);
            ctx.restore();
            if (active) draw("wave", X, Y + H * 0.76, W, H * 1.52, 0.92, false, Math.min(15, u));
          };
          let q = [], shadow = (X, Y, W, H, a) => draw("标6", X, Y + H / 2, W, H, a);
          for (let p of m.portals) {
            if (!on(p.x, p.y + 135, 282, 270)) continue;
            let j = st.warp, cr = st.broken?.[m.k + p.n] && p.type === "fake";
            seal(p.id, p.x, p.y, 201, 146, cr, j?.p === p ? j.f : -1);
          }
          for (let o of m.objs) {
            let [id, X, Y, W, H, z, F] = o;
            if (!on(X, Y + 33, W * 1.45, H + 60)) continue;
            if (!/^(旧城2|石墙[0123])$/.test(id) && !(m.k === "c" && (id === "海6" || id === "海5")) && !/船沙|海4$|海生|花带|礁岸|珊瑚丛|礁台|侧|柱|石墙[45]|玉栏|拾物[4567]/.test(id)) shadow(X + W * 0.028, Y - H * 0.058, W * 1.32, Math.min(H * 0.78, 177), 0.78);
            q.push([z, () => {
              let fade = hero && z > hero.y && Math.abs(X - hero.x) < W * 0.46 + 14 && hero.y > Y - H + 23 && H > 115 && hero.y < Y + 10;
              let drift2 = /^拾物[4567]$/.test(id) || id == "海1" ? 2.5 * Math.sin(fr * 0.096 + X) : 0;
              draw(id, X, Y + drift2, W, H, fade ? 0.53 : 1, F);
            }]);
          }
          if (m.water) {
            for (let j = Math.floor(y / 240); j < (y + h) / 240; j++) for (let i = Math.floor(x / 240); i < (x + w) / 240; i++) if (m.water[j]?.[i] == "1") {
              let f = fr % 24;
              ctx.globalAlpha = 0.81;
              ctx.drawImage(T.light, f % 6 * 256 + i % 2 * 128, Math.floor(f / 6) * 256 + j % 2 * 128, 128, 128, i * 240, j * 240, 240, 240);
              ctx.globalAlpha = 1;
            }
          }
          for (let [id, X, Y, W, H, z, p, a, dx, dy] of m.fx) {
            if (id === "sun") continue;
            if (!on(X, Y + H * 0.5 + dy, W + dx * 2, H + dy * 2)) continue;
            let phase = (fr + p * 31) * 0.022, D = dx * Math.sin(phase), B = dy * Math.cos(phase * 1.43);
            q.push([z, () => draw(id, X + D, Y + H * 0.5 + B, W, H, a, dx > 0 && Math.cos(phase) < 0, id == "lamp" ? (fr + p) % 16 : (fr + p) % 24)]);
          }
          for (let [X, Y, W, z, p] of m.flames || []) if (on(X, Y + W, W * 3, W * 3)) q.push([z, () => {
            let f = (fr + p) % 16;
            draw("暖光", X, Y + W * 0.84, W * 2.8, W * 1.68, 0.6, false, f);
            draw("烛焰", X, Y + W * 0.52, W, W, 1, false, f);
          }]);
          if (st.add) st.add({ q, draw, shadow, ctx, on, fr, seal });
          q.sort((a, b) => a[0] - b[0]);
          for (let [, fn] of q) fn();
        }
        mist("前景雾", 6 * t, 0, 0.05);
        ctx.restore();
      }
      return paint;
    }
    return renderer;
  })();
  return { navigatorFor, direction, warpPose, life, paint1, paint2, setGround(f) {
    GROUND = f;
  } };
})();
