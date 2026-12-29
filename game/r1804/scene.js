(function(root, D, base) {
  "use strict";
  const { maps, art, fx, mapid } = D, { dist, at } = F4Path;
  const pic = {}, jobs = {}, fps = 24;
  const V = "?v=1";
  function read(k, rel) {
    return jobs[k] ??= new Promise((ok, no) => {
      let n = 0;
      const go = () => {
        const im = new Image();
        im.onload = () => {
          pic[k] = im;
          ok(im);
        };
        im.onerror = () => {
          if (++n < 4) setTimeout(go, 600 * n);
          else {
            delete jobs[k];
            no(Error("四层素材没下来 " + rel));
          }
        };
        im.src = new URL(rel, base).href + V + (n ? "&r=" + n : "");
        try {
          window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im);
        } catch (e) {
        }
      };
      go();
    });
  }
  const ash = (z) => {
    try {
      return z !== "c" && !!D.files2 && localStorage.getItem("gx_r1804_floor") === "2";
    } catch (e) {
      return false;
    }
  };
  const zoneFiles = {};
  function wants(z) {
    const A = ash(z), zk = z + (A ? 2 : "");
    if (zoneFiles[zk]) return zoneFiles[zk];
    const m = maps[z], L = Object.entries(fx).map(([k, a]) => [k, a.file]);
    L.push(["jets", "fx/jets.webp"], ["fires", "fx/fires.webp"], ["hero", "a/ye.webp"]);
    const names = /* @__PURE__ */ new Set(["火翎", "玉望柱", "焚羽阵", ...m.items.map((q) => q[0]), ...m.pads.map((p) => p.g + "阵"), ...m.boxes.map((p) => p.tag)]);
    if (z !== "a") {
      names.add("熔流底");
      names.add("岩海");
    }
    if (z === "c") {
      names.add("外沿曲面");
      names.add("台下熔潮");
      L.push(["fenyu", m.boss.sheet.file], ["fenyuFire", m.boss.sheet.glow]);
    }
    for (const n of names) L.push([n, D.files[n]]);
    if (A) {
      for (const n of names) if (D.files2[n]) L.push(["tone:" + n, D.files2[n]]);
    }
    if (A) L.push(["mist1", "fx/mist1.webp"], ["mist2", "fx/mist2.webp"], ["rim", "fx/rim.webp"]);
    for (const id of new Set(m.mobs.map((q) => q.id))) {
      const f = D.nine[id].file;
      L.push(["mw_" + id, "a/" + f + "_w.webp"], ["mi_" + id, "a/" + f + "_i.webp"]);
    }
    const [nx, ny] = D.tiles[z];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) L.push(["g" + zk + j + i, (A ? "g2/" : "g/") + z + j + i + ".webp"]);
    return zoneFiles[zk] = L;
  }
  const progress = (z) => {
    const L = wants(z);
    return L.filter(([k]) => pic[k]).length / L.length;
  };
  function load(z) {
    return Promise.all(wants(z).map(([k, f]) => read(k, f)));
  }
  function drop(z, keep) {
    const hold = new Set(keep ? wants(keep).map((q) => q[0]) : []);
    for (const [k] of wants(z)) if (!hold.has(k) && jobs[k]) {
      if (pic[k]) pic[k].src = "";
      delete pic[k];
      delete jobs[k];
    }
    for (const c of stamps.values()) c.cv.width = c.cv.height = 0;
    stamps.clear();
    stampPx = 0;
  }
  function floor(g, z, X, Y, W, H) {
    const m = maps[z], [nx, ny] = D.tiles[z], w = m.W / nx, h = m.H / ny, zk = z + (ash(z) ? 2 : "");
    for (let j = Math.max(0, Y / h | 0); j < ny && j * h < Y + H; j++) for (let i = Math.max(0, X / w | 0); i < nx && i * w < X + W; i++) {
      const im = pic["g" + zk + j + i];
      if (im) g.drawImage(im, i * w, j * h, w + 0.6, h + 0.6);
    }
  }
  const stamps = /* @__PURE__ */ new Map();
  let stampPx = 0;
  function stamp(name, w, h, sb, sx, sy, col) {
    const src = TONE && pic["tone:" + name] || pic[name], key = (TONE ? "t" : "") + name + "|" + w + "|" + h + "|" + sb;
    let c = stamps.get(key);
    if (c) return c;
    const K = 0.8, p = Math.ceil(sb + Math.max(sx, sy) + 2), cv = document.createElement("canvas");
    cv.width = Math.ceil((w + 2 * p) * K);
    cv.height = Math.ceil((h + 2 * p) * K);
    const g = cv.getContext("2d");
    g.scale(K, K);
    g.shadowColor = col;
    g.shadowBlur = sb * K;
    g.shadowOffsetX = sx * K;
    g.shadowOffsetY = sy * K;
    g.drawImage(src, p, p, w, h);
    c = { cv, p, w: w + 2 * p, h: h + 2 * p };
    stamps.set(key, c);
    stampPx += cv.width * cv.height;
    if (stampPx > 14e6) for (const [k, o] of stamps) {
      if (k === key || stampPx < 9e6) break;
      stamps.delete(k);
      stampPx -= o.cv.width * o.cv.height;
      o.cv.width = o.cv.height = 0;
    }
    return c;
  }
  let TONE = false;
  function mist(g, img, x, y, w, h, dx, dy) {
    if (!img) return;
    const u = Math.floor((x - dx) / 1600) * 1600 + dx, v = Math.floor((y - dy) / 900) * 900 + dy;
    for (let j = v; j < y + h; j += 900) for (let i = u; i < x + w; i += 1600) g.drawImage(img, i, j, 1600, 900);
  }
  function cel(g, k, f, x, y, w, h = w, a = 1, ax = 0.5, ay = 0.5, flip = false, rad = 0) {
    let q = fx[k], im = pic[k];
    if (!im || a <= 0) return;
    let j = (Math.floor(f) % q.n + q.n) % q.n;
    g.save();
    g.translate(x, y);
    g.globalAlpha *= a;
    if (rad) g.rotate(rad);
    if (flip) g.scale(-1, 1);
    g.drawImage(im, j % q.cols * q.w + 1, (j / q.cols | 0) * q.h + 1, q.w - 2, q.h - 2, -ax * w, -ay * h, w, h);
    g.restore();
  }
  function mix(g, k, f, x, y, w, h, a = 1, ax = 0.5, ay = 0.5, flip = false, r = 0) {
    let b = f % 1, d = a * b;
    cel(g, k, f, x, y, w, h, a * (1 - b) / (1 - d || 1), ax, ay, flip, r);
    if (d > 1e-4) cel(g, k, f + 1, x, y, w, h, d, ax, ay, flip, r);
  }
  function patrol(a, t) {
    let j = Number(a.uid.at(-1)), s = (t * 0.17 + j * 0.324) % 2, b = s > 1;
    let v = Math.max(0, Math.min(1, ((b ? 2 - s : s) - 0.1) / 0.8));
    let [[x, y], [u, w]] = a.way;
    return { ...a, x: x + v * (u - x), y: y + v * (w - y), mov: v > 0 && v < 1, flip: b, face: (x === u ? 0 : 2) + (b ? 4 : 0) };
  }
  function pad(g, k, x, y, f, phase = "idle", p = 0) {
    const cracked = phase === "used" || phase === "crack", im = pic[k + "阵"];
    g.save();
    if (cracked) g.globalAlpha = phase === "used" ? 0.33 : 1 - p / 24;
    g.shadowColor = "rgba(38,17,4,.97)";
    g.shadowBlur = 3;
    g.shadowOffsetY = 2;
    g.drawImage(im, x - 110, y - 79, 220, 158);
    g.restore();
    if (phase === "used" || phase === "crack") cel(g, "fracture", phase === "used" ? 15 : p, x, y, 214, 145, 1);
    else if (phase === "idle") mix(g, "glide", [0, 1, 2, 1][Math.floor(f / 3) % 4], x, y + 5, 171, 104, 0.33, 0.5, 0.89);
    else if (phase === "on") mix(g, "glide", p * 5 / 16, x, y + 14, 228, 171, 0.98, 0.5, 0.87);
  }
  function trans(g, x, y, kind, f) {
    let j = kind === "go" ? f * 15 / 23 : 15 - f * 14 / 11;
    mix(g, "glide", Math.max(0, j), x, y + 17, 309, 330, 1, 0.5, 0.94);
  }
  function flame(g, x, y, h, f) {
    const [w, q] = D.fire, i = (Math.floor(f) % 12 + 12) % 12;
    g.drawImage(pic.fires, i % 6 * w, (i / 6 | 0) * q, w, q, x - h * 0.33, y - h * 0.92, 0.66 * h, h);
  }
  function poolLight(g, x, y, w, f) {
    const [ax, ay] = fx.warm.anchors[(Math.floor(f) % 16 + 16) % 16];
    g.save();
    g.globalCompositeOperation = "soft-light";
    cel(g, "warm", f % 16, x, y, w, w * 0.74, 0.68, ax, ay);
    g.globalCompositeOperation = "screen";
    cel(g, "warm", f % 16, x, y, w, w * 0.74, 0.71, ax, ay);
    g.restore();
  }
  function jet(g, x, y, f, size = 1) {
    if (f < 0 || f >= 40) return;
    const [w, q] = D.jet;
    g.drawImage(pic.jets, f % 8 * w, (f / 8 | 0) * q, w, q, x - 128 * size, y - 441 * size, 256 * size, 480 * size);
    if (f >= 6 && f < 38) mix(g, "embers", (f - 6) / 2, x, y, size * 217, size * 169, 0.94, 0.5, 0.93);
  }
  function river(g, m, X, Y, W, H, f) {
    const img = pic.熔流底, stage = m.zone === "c", size = stage ? 1520 : 1050, unit = stage ? 480 : 240;
    const visible = (x, y, w) => x + w > X && x - w < X + W && y + w > Y && y - w < Y + H;
    g.save();
    g.beginPath();
    if (stage) g.rect(0, 960, 4800, 3840);
    else for (let [x, y] of m.hot) if (visible(x * 240 + 120, y * 240 + 120, 145)) g.rect(x * 240, y * 240, 240, 240);
    g.clip();
    for (let j = 0; j < 2; j++) {
      let k = (f / 120 + j * 0.5) % 1;
      let u = j * 492 + k * (stage ? 107 : 84), v = j * 357 + k * (stage ? 151 : 106);
      g.globalAlpha = j ? Math.pow(Math.cos(Math.PI * f / 120), 2) : 1;
      for (let y = v - size; y < Y + H; y += size) for (let x = u - size; x < X + W; x += size) {
        if (x + size < X || y + size < Y || stage && y + size < 960) continue;
        g.drawImage(img, x, y, size + 1, size + 1);
      }
    }
    const drift = f / 480 * Math.PI * 2;
    g.globalAlpha = stage ? 0.95 : 0.44;
    g.drawImage(stage ? pic.台下熔潮 : pic.岩海, stage ? -136 + 86 * Math.cos(drift) : -155 + 104 * Math.cos(drift), stage ? 837 + 66 * Math.sin(drift) : -143 + 98 * Math.sin(drift), m.W + 316, stage ? 4110 : m.H + 290);
    g.globalAlpha = 1;
    const fill = (x, y) => {
      if (!visible(x + unit / 2, y + unit / 2, unit * 1.45)) return;
      let p = x / unit | 0, q = y / unit | 0, seed = (p * 183 + q * 79) % 480;
      for (let j = 0; j < 3; j++) {
        let h = (f + seed + j * 47) % 120, phase = h / 120, sz = unit * (0.6 + j * 0.11), a = Math.min(1, h / 16, (120 - h) / 17);
        let cx = x + unit * (0.18 + j * 0.268 + 0.35 * (phase - 0.46) + 0.13 * Math.sin(p * 17 + q + j)), cy = y + unit * (0.18 + (j + p + q) % 3 * 0.283 + 0.23 * (phase - 0.5) + 0.15 * Math.sin(p * 35 + q + j));
        mix(g, "skin", phase * 16, cx, cy, sz, sz * 0.76, (stage ? 0.36 : 0.72) * a, 0.5, 0.5, !!(p % 2), seed + j);
      }
      let t0 = (f + seed) % 80;
      if (t0 < 48) mix(g, "boil", t0 / 3, x + unit * (0.52 + 0.22 * Math.sin(p * 3 + q * 7)), y + unit * (0.5 + 0.23 * Math.sin(p * 3 - q * 11)), unit * 0.53, unit * 0.53, 0.94 * Math.min(1, t0 / 5, (48 - t0) / 7));
    };
    if (stage) {
      for (let y = 960; y < 4800; y += unit) for (let x = 0; x < 4800; x += unit) fill(x, y);
    } else for (let [x, y] of m.hot) fill(x * 240, y * 240);
    g.restore();
  }
  function draw(g, z, t, cam, hero = null, opt = {}) {
    const m = maps[z], i = m.zone === "a" ? 0 : m.zone === "b" ? 1 : 2, A = TONE = ash(z);
    const { x: X, y: Y, w: W, h: H } = cam, stage = i === 2, frame = Math.floor(24 * t + 1e-5), f = frame % 480;
    const visible = (x, y, w, h = w) => x + w > X && x - w < X + W && y + h > Y && y - h < Y + H;
    function layer(v, fade = 1) {
      const [name, x, y, width, h, d, a, r] = v, w = Math.abs(width);
      if (A && name === "烤红") return;
      if (!visible(x, y, r ? w + h : w * 0.51, r ? w + h : h * 0.51)) return;
      g.save();
      g.globalAlpha *= a * fade;
      g.translate(x, y);
      if (r) g.rotate(r);
      if (width < 0) g.scale(-1, 1);
      let c = null;
      if (A && /栏芯|望柱|殿壁/.test(name)) ;
      else if (name === "承炉座") c = stamp(name, w, h, 23, 14, 21, "rgba(45,16,4,.83)");
      else if ((d >= 0 || d < -73e3 && d > -85060) && !["沉泉", "火脉眼"].includes(name)) c = stamp(name, w, h, d >= 0 ? 9 : 4, 8, 8, d >= 0 ? "rgba(27,13,7,.64)" : "rgba(18,19,8,.66)");
      if (c) g.drawImage(c.cv, -w / 2 - c.p, -h / 2 - c.p, c.w, c.h);
      else g.drawImage(A && pic["tone:" + name] || pic[name], -w / 2, -h / 2, w, h);
      g.restore();
    }
    g.save();
    g.translate(-X, -Y);
    if (stage) {
      river(g, m, X, Y, W, H, f);
      for (let v of m.items) if (v[5] > -99001 && v[5] <= -96e3) layer(v);
      for (let [x, y] of [[2400, 552], [818, 890], [4081, 884]]) {
        let v = (f + x % 192) % 240;
        if (v < 64) mix(g, "embers", v / 4, x, y, 556, 457, 0.93, 0.5, 0.95);
        mix(g, "smoke", f / 6, x, y, 343, 338, 0.61, 0.5, 0.89);
      }
      for (let [x, y, w, h] of [[644, 1115, 263, 507], [1078, 1212, 169, 408], [375, 1193, 162, 454], [4270, 1093, 292, 518], [3807, 1183, 137, 407], [4502, 1171, 182, 359]]) {
        mix(g, "fall", (f + x) * 2 / 3, x, y, w, h, 0.85, 0.5, 0.1);
        mix(g, "boil", (f + x) / 3, x, y + h * 0.78, w, w * 0.8, 0.8);
      }
      g.drawImage(pic.外沿曲面, 140, 2530, 4520, 1628);
    }
    floor(g, z, X, Y, W, H);
    if (i === 1) river(g, m, X, Y, W, H, f);
    for (let v of m.items) if (v[5] >= -7e3 && v[5] < 0) layer(v);
    if (A) {
      mist(g, pic.mist1, X, Y, W, H, t * 6 % 1600, 0);
      mist(g, pic.mist2, X, Y, W, H, -t * 2.83 % 1600, -t * 2.83 % 900);
    }
    const state = opt.state || {};
    if (!i && visible(2400, 2160, 276)) {
      mix(g, "spring", f * 2 / 3, 2400, 2137, 36, 57, 0.93);
      for (let [x, y, w] of [[2401, 2160, 137], [2480, 2201, 111], [2364, 2193, 99]]) mix(g, "pool", (f + x) / 3, x, y, w, w * 0.38, 0.82);
    }
    if (!A) {
      for (let [x, y, w, foot] of m.lights) if (visible(x, foot, 344)) poolLight(g, x, foot, w < 44 ? 380 : w > 110 ? 520 : 373, f + x);
    }
    if (!A) {
      for (let [x, y, w, b] of m.ceiling) if (visible(x, b, 206)) poolLight(g, x, b, Math.max(174, 8 * w), f + x);
    }
    if (!A) {
      for (let [x, y, w] of m.hearth) if (visible(x, y, w)) poolLight(g, x, y, w, f + 3);
    }
    for (let p of m.pads) {
      let tr = opt.fx?.id === p.id ? opt.fx : null;
      let crack = opt.crack?.id === p.id ? opt.crack : null;
      pad(g, p.g, ...p.xy, f, crack ? "crack" : tr?.kind || (state.cracked?.[p.id] ? "used" : "idle"), crack?.frame ?? tr?.frame ?? 0);
    }
    if (!i) {
      for (let [x, y] of [[920, 3020], [4770, 970], [2812, 2090], [2943, 1687], [1798, 610], [4436, 2879], [613, 2246], [1344, 3516], [3750, 710], [5212, 3290], [1780, 3458], [2153, 2659], [4771, 2583]]) {
        let p = (f + x) * Math.PI / 120;
        cel(g, "gardenfx", 8 + [0, 1, 2, 3, 2, 1][(x + f) % 6], x + 69 * Math.cos(p), y + 31 * Math.sin(p * 2), 34, 34, 0.97, 0.5, 0.5, false, 1.1 + p);
      }
    }
    if (i === 1 && visible(5490, 3374, 322)) {
      mix(g, "boil", f / 3, 5490, 3374, 226, 151, 0.91);
      mix(g, "smoke", f / 6, 5490, 3384, 227, 236, 0.6, 0.5, 0.92);
    }
    const fires = /* @__PURE__ */ new Map();
    for (let q of m.lights) if (q[2] > 60) {
      const pot = m.items.find((t2) => t2[0] === "凤火盆" && t2[1] === q[0] && Math.abs(t2[2] - q[1]) < 60);
      if (pot) fires.set(pot, q);
    }
    function drawFire([x, y, w]) {
      flame(g, x, y, w, f + x);
      if (w > 60) mix(g, "embers", (f + x) / 3, x, y, w * 1.22, w * 1.56, 0.82, 0.5, 0.99);
    }
    let order = [];
    const queue = (y, show) => order.push([y, show]);
    for (let v of m.items) {
      let [name, x, y, w, h, d] = v;
      if (d < 0 || !visible(x, y, Math.abs(w) * 0.59, fires.has(v) ? h * 1.65 : h * 0.62)) continue;
      queue(d, () => {
        let cover = hero && hero.y < d && hero.y > y - h * 0.51 && Math.abs(x - hero.x) < Math.abs(w) * 0.47;
        const alpha = cover && h > 204 ? 0.59 : 1;
        layer(v, alpha);
        if (fires.has(v)) drawFire(fires.get(v));
        if (name === "主丹炉" || name === "鎏金丹炉") {
          const big = name === "主丹炉";
          mix(g, "smoke", f / 6, x, y - h * 0.46, big ? 203 : 95, big ? 305 : 137, 0.78, 0.5, 0.92);
          if (big) {
            mix(g, "coal", f / 6, x, 2181, 194, 113, alpha * 0.91);
            flame(g, x, 2222, 102, f);
          } else flame(g, x, y + h * 0.18, 34, f);
        }
        if (name === "晒药架") for (let j = 0; j < 3; j++) cel(g, "bundle", f + j * 6, x - 62 + j * 52, y - 68, 31, 37, 1, 0.5, 0.12);
      });
    }
    for (let [x, y, w, b] of m.ceiling) if (visible(x, y, 134)) queue(b + 8, () => flame(g, x, y, w, f + x));
    for (let lamp of m.lights) if (![...fires.values()].includes(lamp) && visible(lamp[0], lamp[1], lamp[2] * 2)) queue(lamp[1] + lamp[2], () => drawFire(lamp));
    for (let [j, [x, y]] of m.vents.entries()) if (visible(x, y, 243, 466)) queue(y, () => jet(g, x, y, stage ? (f + 47 * j + 19) % 120 : (frame + 53 * j + 21) % 136, stage ? 0.85 : 0.73));
    if (m.valve) {
      let [x, y] = m.valve.xy, k = (frame + 30) % 136;
      g.drawImage(pic.火脉眼, x - 74, y - 42, 148, 84);
      queue(y, () => jet(g, x, y, k, 0.91));
    }
    if (stage) {
      for (let [j, [x, y, w, flip]] of m.flags.entries()) if (visible(x, y, w)) queue(y + 99, () => cel(g, "cloth", f + j * 11, x, y, w, w, 1, 0.92, 0.28, flip));
    }
    for (let q of m.boxes) {
      let [x, y] = q.xy;
      if (!state.open?.[q.key] && !q.flags.some((k) => state[k])) queue(y + 33, () => layer([q.tag, x, y, 90, 64, y + 30, 1, 0]));
    }
    for (let a of m.finds) if (!a.box && !state.found?.[a.key]) {
      let [x, y] = a.xy;
      g.drawImage(pic.火翎, x - 16, y - 42 + 4 * Math.sin((f + x) * Math.PI / 48), 32, 38);
    }
    if (!opt.clean) {
      if (i < 2 && opt.guides !== false) {
        let a = root.R1582Side?.guide(i);
        if (a) queue(a.y, () => a.show(g));
      }
      for (let source of m.mobs) {
        if (opt.won?.(source.uid)) continue;
        let a = patrol(source, t);
        if (visible(a.x, a.y, 232)) queue(a.y, () => {
          cel(g, "shade", 0, a.x, a.y, a.h * 0.74, a.h * 0.18, 0.72);
          beast(g, a.id, a.mov ? "walk" : "idle", frame, a.x, a.y, a.h, a.face, a.flip);
        });
      }
      if (m.boss && !opt.won?.(m.boss.flag)) queue(m.boss.y, () => fenyu(g, m.boss, t));
    }
    for (const e of opt.extras || []) queue(e.y, () => e.draw(g));
    if (hero) queue(hero.y, () => {
      if (opt.player) opt.player(g, hero, t);
      else ye(g, hero);
    });
    order.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    if (stage || i === 1) {
      for (let j = 0; j < (stage ? 67 : 39); j++) {
        let p = (f + j * 101) % 240 / 240, t2 = p * Math.PI * 2, x = j * 613 % m.W + 95 * Math.cos(t2), y = j * 2539 % (m.H + 470) - 500 + 680 * p;
        let w = 28 + j % 5 * 9;
        if (visible(x, y, 90)) {
          g.save();
          g.translate(x, y);
          g.globalAlpha = Math.min(1, 4 * Math.sin(t2 * 0.5)) * 0.88;
          g.rotate(t2 + j);
          g.drawImage(pic.火翎, -w * 0.5, -w * 0.5, w, w * 0.83);
          g.restore();
        }
      }
    }
    if (A) {
      g.save();
      g.globalAlpha = 0.47;
      mist(g, pic.mist1, X, Y, W, H, t * 6 % 1600, 0);
      g.globalAlpha = 1;
      if (pic.rim) {
        g.globalCompositeOperation = "multiply";
        g.drawImage(pic.rim, X, Y, W, H);
      }
      g.restore();
    }
    if (opt.fx?.kind === "go" || opt.fx?.kind === "arrive") trans(g, ...opt.fx.xy, opt.fx.kind, opt.fx.frame);
    g.restore();
  }
  function beast(g, id, key, tick, x, y, h, dir, flip) {
    const o = D.nine[id], w = key === "walk", im = pic[(w ? "mw_" : "mi_") + id];
    if (!im) return;
    const st = o.step[key], n = st.reduce((a, b) => a + b, 0);
    let t = (Math.floor(tick) % n + n) % n, f = 0;
    while (t >= st[f]) t -= st[f++];
    const row = w ? dir > 4 ? 8 - dir : dir : 0, k = h / (w ? o.wH : o.bH) * 448 / o.cw, u = o.cw / 448;
    g.save();
    g.translate(x, y);
    if (w ? dir > 4 : flip) g.scale(-1, 1);
    g.drawImage(im, f * o.cw, row * o.ch, o.cw, o.ch, -224 * u * k, -354 * u * k, o.cw * k, o.ch * k);
    g.restore();
  }
  function fenyu(g, b, t) {
    const { cols, n, w, h, ax, ay, mapHeight, bodyHeight } = b.sheet, f = Math.floor(Math.max(0, t) * 24) % n, k = mapHeight / bodyHeight;
    if (!pic.fenyu || !pic.fenyuFire) return;
    g.save();
    g.translate(b.x, b.y);
    g.scale(k, k);
    cel(g, "shade", 0, 0, -2, 433, 48, 0.76);
    for (const dx of [-105, 81]) cel(g, "shade", 0, dx, -2, 96, 16, 0.89);
    g.imageSmoothingQuality = "high";
    g.drawImage(pic.fenyu, f % cols * w, Math.floor(f / cols) * h, w, h, -ax, -ay, w, h);
    g.globalCompositeOperation = "lighter";
    g.drawImage(pic.fenyuFire, f % 8 * 368, (f >> 3) * 288, 368, 288, -405, -635, 810, 635);
    g.restore();
  }
  const rows = [2, 1, 0, 1, 2, 3, 4, 3], U = 0.75, STRIDE = 135 / 8;
  function ye(g, h) {
    if (!pic.hero) return;
    const o = (Math.round((h.dir ?? Math.PI / 2) * 4 / Math.PI) % 8 + 8) % 8, f = h.moving ? Math.floor(Math.abs((h.travel || 0) / STRIDE)) % 8 : 8;
    g.save();
    g.globalAlpha *= h.alpha ?? 1;
    g.translate(h.x, h.y);
    cel(g, "shade", 0, 0, -2, 111, 36, 0.76);
    g.imageSmoothingQuality = "high";
    if (o === 0 || o === 1 || o === 7) g.scale(-1, 1);
    g.drawImage(pic.hero, 224 * f, 240 * rows[o], 224, 240, -112 * U, -232 * U, 224 * U, 240 * U);
    g.restore();
  }
  root.R1596 = {
    maps,
    load,
    wants,
    progress,
    drop,
    draw,
    floor,
    ye,
    fenyu,
    beast,
    cel,
    mix,
    pad,
    trans,
    poolLight,
    flame,
    patrol,
    art: pic,
    read,
    drawRole(g, id, x, y, dir, moving, _t, scale, travel) {
      ye(g, { x, y, dir, moving, travel });
    }
  };
})(window, R1596_DATA, new URL(".", document.currentScript.src));
