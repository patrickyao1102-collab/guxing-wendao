(function() {
  if (typeof drawUnit !== "function" || !window.R370_H || !window.R370_AI || !window.TOWER || window.R1804B) return;
  const V = "?v=1", B = "r1804/b/", H0 = window.R370_H, AI = window.R370_AI, NOW = () => performance.now() / 1e3, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (v) => {
    v = cl(v, 0, 1);
    return v * v * (3 - 2 * v);
  };
  const OFF = () => {
    try {
      return localStorage.getItem("gx_r1804_off") === "1";
    } catch (e) {
      return false;
    }
  };
  const M = { "tongling": { "name": "铜翎监炉使", "H": 336, "s_he": { "f": "tongling_s_he.webp", "n": 42, "cols": 10, "w": 392, "h": 358, "ax": 205.1, "ay": 351.1, "title": "水火同炉" }, "s_kailu": { "f": "tongling_s_kailu.webp", "n": 42, "cols": 10, "w": 402, "h": 363, "ax": 203, "ay": 356.8, "title": "开炉铸日" }, "idle": { "f": "tongling_idle.webp", "n": 84, "cols": 12, "w": 311, "h": 355, "ax": 148.8, "ay": 348.2, "title": "待机" }, "atk": { "f": "tongling_atk.webp", "n": 42, "cols": 9, "w": 433, "h": 373, "ax": 195, "ay": 366.9, "title": "普攻" }, "s_fuzhen": { "f": "tongling_s_fuzhen.webp", "n": 42, "cols": 9, "w": 418, "h": 368, "ax": 215.3, "ay": 361.9, "title": "铜翎覆阵" }, "s_hehui": { "f": "tongling_s_hehui.webp", "n": 42, "cols": 9, "w": 418, "h": 371, "ax": 207.3, "ay": 364.8, "title": "鹤喙点砂" } }, "tw_dantong": { "name": "丹童傀儡", "H": 240, "idle": { "f": "tw_dantong_idle.webp", "n": 84, "cols": 12, "w": 165, "h": 261, "ax": 85.3, "ay": 255.2, "title": "待机" }, "atk": { "f": "tw_dantong_atk.webp", "n": 42, "cols": 12, "w": 248, "h": 270, "ax": 124.1, "ay": 263.9, "title": "普攻" }, "s": { "f": "tw_dantong_s.webp", "n": 84, "cols": 12, "w": 271, "h": 287, "ax": 136.1, "ay": 281.5, "title": "药杵叩地" } }, "tw_huiyu": { "name": "灰羽（烬羽）", "H": 204, "idle": { "f": "tw_huiyu_idle.webp", "n": 84, "cols": 10, "w": 390, "h": 232, "ax": 193.6, "ay": 226.5, "title": "待机" }, "atk": { "f": "tw_huiyu_atk.webp", "n": 42, "cols": 10, "w": 394, "h": 277, "ax": 197.2, "ay": 271.1, "title": "普攻" }, "s": { "f": "tw_huiyu_s.webp", "n": 84, "cols": 9, "w": 418, "h": 270, "ax": 209.4, "ay": 264.4, "title": "烬羽掠火", "world": [{ "x": 304, "y": 420, "scale": 0.508, "rotation": 0, "anchor": [372, 310] }, { "x": 294.03, "y": 410.737, "scale": 0.528, "rotation": -0.036, "anchor": [371.5, 319] }, { "x": 282.319, "y": 401.634, "scale": 0.547, "rotation": -0.077, "anchor": [371.5, 327] }, { "x": 269.91, "y": 392.596, "scale": 0.589, "rotation": -0.119, "anchor": [371.5, 341.5] }, { "x": 257.85, "y": 383.525, "scale": 0.578, "rotation": -0.161, "anchor": [371.5, 349] }, { "x": 247.184, "y": 374.326, "scale": 0.577, "rotation": -0.199, "anchor": [371.5, 356] }, { "x": 238.956, "y": 364.903, "scale": 0.564, "rotation": -0.23, "anchor": [371, 361.5] }, { "x": 234.213, "y": 355.16, "scale": 0.554, "rotation": -0.251, "anchor": [372, 363.5] }, { "x": 234, "y": 345, "scale": 0.531, "rotation": -0.26, "anchor": [371.5, 368] }, { "x": 238.687, "y": 333.183, "scale": 0.582, "rotation": -0.253, "anchor": [371.5, 375.5] }, { "x": 247.636, "y": 319.366, "scale": 0.583, "rotation": -0.232, "anchor": [371, 379] }, { "x": 260.382, "y": 304.797, "scale": 0.663, "rotation": -0.199, "anchor": [371, 373] }, { "x": 276.458, "y": 290.726, "scale": 0.661, "rotation": -0.158, "anchor": [371.5, 367] }, { "x": 295.397, "y": 278.404, "scale": 0.624, "rotation": -0.113, "anchor": [372, 358] }, { "x": 316.733, "y": 269.078, "scale": 0.578, "rotation": -0.066, "anchor": [371.5, 345] }, { "x": 340, "y": 264, "scale": 0.561, "rotation": -0.02, "anchor": [371.5, 339] }, { "x": 366.808, "y": 263.923, "scale": 0.561, "rotation": 0.033, "anchor": [371.5, 337.5] }, { "x": 398.282, "y": 268.205, "scale": 0.563, "rotation": 0.098, "anchor": [371, 336] }, { "x": 433.231, "y": 276, "scale": 0.595, "rotation": 0.167, "anchor": [371.5, 343] }, { "x": 470.462, "y": 286.462, "scale": 0.611, "rotation": 0.231, "anchor": [372, 345] }, { "x": 508.782, "y": 298.744, "scale": 0.662, "rotation": 0.281, "anchor": [372, 356.5] }, { "x": 547, "y": 312, "scale": 0.671, "rotation": 0.31, "anchor": [372, 364] }, { "x": 585.327, "y": 327.333, "scale": 0.654, "rotation": 0.317, "anchor": [372, 374] }, { "x": 624.663, "y": 345.608, "scale": 0.659, "rotation": 0.312, "anchor": [371.5, 383.5] }, { "x": 664.853, "y": 365.621, "scale": 0.662, "rotation": 0.295, "anchor": [371.5, 385.5] }, { "x": 705.738, "y": 386.17, "scale": 0.699, "rotation": 0.271, "anchor": [371.5, 380.5] }, { "x": 747.163, "y": 406.051, "scale": 0.721, "rotation": 0.24, "anchor": [372, 370.5] }, { "x": 788.969, "y": 424.062, "scale": 0.672, "rotation": 0.206, "anchor": [372, 360.5] }, { "x": 831, "y": 439, "scale": 0.64, "rotation": 0.17, "anchor": [371.5, 353] }, { "x": 876.715, "y": 449.75, "scale": 0.704, "rotation": 0.125, "anchor": [372, 420.5] }, { "x": 925.733, "y": 456, "scale": 0.766, "rotation": 0.064, "anchor": [371.5, 401.5] }, { "x": 972.134, "y": 457.75, "scale": 0.77, "rotation": -6e-3, "anchor": [372, 394] }, { "x": 1010, "y": 455, "scale": 0.674, "rotation": -0.08, "anchor": [371.5, 363] }, { "x": 1038.452, "y": 446.812, "scale": 0.54, "rotation": -0.173, "anchor": [371, 329] }, { "x": 1060.412, "y": 433.5, "scale": 0.485, "rotation": -0.282, "anchor": [371.5, 314.5] }, { "x": 1075.667, "y": 416.938, "scale": 0.466, "rotation": -0.376, "anchor": [371.5, 314] }, { "x": 1084, "y": 399, "scale": 0.484, "rotation": -0.42, "anchor": [371.5, 328] }, { "x": 1087.155, "y": 379.549, "scale": 0.49, "rotation": -0.412, "anchor": [371.5, 335.5] }, { "x": 1087.119, "y": 358, "scale": 0.53, "rotation": -0.377, "anchor": [371.5, 354] }, { "x": 1084.037, "y": 335.562, "scale": 0.544, "rotation": -0.324, "anchor": [371.5, 362.5] }, { "x": 1078.059, "y": 313.444, "scale": 0.489, "rotation": -0.265, "anchor": [371.5, 349] }, { "x": 1069.331, "y": 292.854, "scale": 0.482, "rotation": -0.211, "anchor": [371.5, 350.5] }, { "x": 1058, "y": 275, "scale": 0.478, "rotation": -0.17, "anchor": [371.5, 352.5] }, { "x": 1043.732, "y": 259.573, "scale": 0.476, "rotation": -0.143, "anchor": [371.5, 354.5] }, { "x": 1026.344, "y": 245.545, "scale": 0.452, "rotation": -0.122, "anchor": [371.5, 348] }, { "x": 1006.205, "y": 233.045, "scale": 0.465, "rotation": -0.104, "anchor": [372, 354.5] }, { "x": 983.688, "y": 222.201, "scale": 0.458, "rotation": -0.089, "anchor": [371.5, 353] }, { "x": 959.162, "y": 213.143, "scale": 0.436, "rotation": -0.075, "anchor": [371, 345.5] }, { "x": 933, "y": 206, "scale": 0.436, "rotation": -0.06, "anchor": [372, 346] }, { "x": 905.337, "y": 200.286, "scale": 0.433, "rotation": -0.042, "anchor": [371.5, 345] }, { "x": 876.2, "y": 195.472, "scale": 0.443, "rotation": -0.021, "anchor": [372, 349] }, { "x": 845.795, "y": 191.621, "scale": 0.526, "rotation": 0, "anchor": [372, 375.5] }, { "x": 814.33, "y": 188.795, "scale": 0.536, "rotation": 0.021, "anchor": [371, 378.5] }, { "x": 782.012, "y": 187.057, "scale": 0.523, "rotation": 0.038, "anchor": [372, 390.5] }, { "x": 749.046, "y": 186.47, "scale": 0.544, "rotation": 0.05, "anchor": [371.5, 378.5] }, { "x": 715.64, "y": 187.097, "scale": 0.54, "rotation": 0.055, "anchor": [371.5, 376.5] }, { "x": 682, "y": 189, "scale": 0.546, "rotation": 0.05, "anchor": [372, 377] }, { "x": 647.263, "y": 192.532, "scale": 0.544, "rotation": 0.033, "anchor": [371.5, 375.5] }, { "x": 610.86, "y": 197.785, "scale": 0.534, "rotation": 5e-3, "anchor": [371, 371.5] }, { "x": 573.445, "y": 204.428, "scale": 0.494, "rotation": -0.031, "anchor": [371, 358] }, { "x": 535.67, "y": 212.134, "scale": 0.482, "rotation": -0.071, "anchor": [371, 352.5] }, { "x": 498.185, "y": 220.573, "scale": 0.496, "rotation": -0.114, "anchor": [371.5, 355.5] }, { "x": 461.644, "y": 229.416, "scale": 0.487, "rotation": -0.155, "anchor": [371.5, 350.5] }, { "x": 426.698, "y": 238.335, "scale": 0.53, "rotation": -0.191, "anchor": [371.5, 362.5] }, { "x": 394, "y": 247, "scale": 0.444, "rotation": -0.22, "anchor": [371, 330] }, { "x": 363.041, "y": 255.712, "scale": 0.499, "rotation": -0.244, "anchor": [371, 349] }, { "x": 333.386, "y": 264.974, "scale": 0.501, "rotation": -0.266, "anchor": [371, 348] }, { "x": 305.795, "y": 274.759, "scale": 0.568, "rotation": -0.284, "anchor": [371.5, 366.5] }, { "x": 281.026, "y": 285.042, "scale": 0.607, "rotation": -0.294, "anchor": [371.5, 374.5] }, { "x": 259.842, "y": 295.798, "scale": 0.639, "rotation": -0.294, "anchor": [371.5, 380] }, { "x": 243, "y": 307, "scale": 0.65, "rotation": -0.28, "anchor": [371.5, 388] }, { "x": 230.707, "y": 319.425, "scale": 0.542, "rotation": -0.244, "anchor": [371.5, 349.5] }, { "x": 222.396, "y": 333.248, "scale": 0.547, "rotation": -0.187, "anchor": [371.5, 347.5] }, { "x": 217.668, "y": 347.543, "scale": 0.561, "rotation": -0.12, "anchor": [371.5, 348.5] }, { "x": 216.125, "y": 361.385, "scale": 0.59, "rotation": -0.052, "anchor": [371, 353.5] }, { "x": 217.369, "y": 373.846, "scale": 0.612, "rotation": 4e-3, "anchor": [372, 356.5] }, { "x": 221, "y": 384, "scale": 0.642, "rotation": 0.04, "anchor": [371, 362] }, { "x": 227.593, "y": 391.751, "scale": 0.641, "rotation": 0.054, "anchor": [372, 371] }, { "x": 237.403, "y": 397.908, "scale": 0.663, "rotation": 0.056, "anchor": [371.5, 364] }, { "x": 249.553, "y": 402.906, "scale": 0.576, "rotation": 0.05, "anchor": [371.5, 339] }, { "x": 263.165, "y": 407.179, "scale": 0.558, "rotation": 0.037, "anchor": [371.5, 332] }, { "x": 277.361, "y": 411.163, "scale": 0.606, "rotation": 0.023, "anchor": [371.5, 346] }, { "x": 291.266, "y": 415.292, "scale": 0.613, "rotation": 9e-3, "anchor": [371.5, 347] }, { "x": 304, "y": 420, "scale": 0.612, "rotation": 0, "anchor": [372, 345.5] }] } }, "tw_jiangzhi": { "name": "绛芝藤妖", "H": 240, "idle": { "f": "tw_jiangzhi_idle.webp", "n": 84, "cols": 12, "w": 175, "h": 258, "ax": 85.3, "ay": 252.9, "title": "待机" }, "atk": { "f": "tw_jiangzhi_atk.webp", "n": 42, "cols": 12, "w": 278, "h": 281, "ax": 139.4, "ay": 275, "title": "普攻" }, "s": { "f": "tw_jiangzhi_s.webp", "n": 42, "cols": 12, "w": 186, "h": 257, "ax": 93.3, "ay": 251.1, "title": "绛藤锁脉" } }, "tw_jian": { "name": "金剪螳姝", "H": 240, "s": { "f": "tw_jian_s.webp", "n": 42, "cols": 12, "w": 272, "h": 282, "ax": 136.5, "ay": 276.7, "title": "双刃裁香" }, "idle": { "f": "tw_jian_idle.webp", "n": 84, "cols": 12, "w": 236, "h": 260, "ax": 120, "ay": 254, "title": "待机" }, "atk": { "f": "tw_jian_atk.webp", "n": 42, "cols": 12, "w": 337, "h": 271, "ax": 168.3, "ay": 265.7, "title": "普攻" } }, "tw_shenweng": { "name": "负匣参翁", "H": 240, "s": { "f": "tw_shenweng_s.webp", "n": 42, "cols": 12, "w": 254, "h": 263, "ax": 127.5, "ay": 256.5, "title": "一秤千钧" }, "idle": { "f": "tw_shenweng_idle.webp", "n": 84, "cols": 12, "w": 259, "h": 262, "ax": 130.4, "ay": 255.8, "title": "待机" }, "atk": { "f": "tw_shenweng_atk.webp", "n": 42, "cols": 12, "w": 310, "h": 277, "ax": 155.2, "ay": 270.7, "title": "普攻" } }, "tw_yaochan": { "name": "露盏药蟾", "H": 200, "idle": { "f": "tw_yaochan_idle.webp", "n": 84, "cols": 12, "w": 273, "h": 223, "ax": 137.5, "ay": 216.6, "title": "待机" }, "atk": { "f": "tw_yaochan_atk.webp", "n": 42, "cols": 12, "w": 301, "h": 234, "ax": 151, "ay": 227.3, "title": "普攻" }, "s": { "f": "tw_yaochan_s.webp", "n": 42, "cols": 12, "w": 290, "h": 222, "ax": 145.3, "ay": 215.9, "title": "露华破盏" } }, "tw_luni": { "name": "吞炭炉猊", "H": 216, "idle": { "f": "tw_luni_idle.webp", "n": 84, "cols": 11, "w": 344, "h": 239, "ax": 171.9, "ay": 232.8, "title": "待机" }, "atk": { "f": "tw_luni_atk.webp", "n": 42, "cols": 12, "w": 316, "h": 239, "ax": 158.3, "ay": 232.8, "title": "普攻" }, "s": { "f": "tw_luni_s.webp", "n": 42, "cols": 12, "w": 300, "h": 253, "ax": 150.4, "ay": 246.4, "title": "炽牙合炉" } }, "yinling": { "name": "银翎司露使", "H": 336, "s_he": { "f": "yinling_s_he.webp", "n": 42, "cols": 12, "w": 340, "h": 358, "ax": 167.7, "ay": 351.4, "title": "水火同炉" }, "idle": { "f": "yinling_idle.webp", "n": 84, "cols": 11, "w": 367, "h": 356, "ax": 187.3, "ay": 349.2, "title": "待机" }, "atk": { "f": "yinling_atk.webp", "n": 42, "cols": 11, "w": 347, "h": 359, "ax": 170.6, "ay": 352.8, "title": "普攻" }, "s_yuhu": { "f": "yinling_s_yuhu.webp", "n": 42, "cols": 11, "w": 364, "h": 370, "ax": 179.3, "ay": 363.7, "title": "玉壶坠月" }, "s_yinquan": { "f": "yinling_s_yinquan.webp", "n": 42, "cols": 11, "w": 367, "h": 355, "ax": 180, "ay": 348.5, "title": "银翎引泉" } } }, KF = { "yr": { "n": 63, "hit": [41], "f": "m_yr.mp4" }, "hy": { "n": 98, "hit": [66], "f": "m_hy.mp4" }, "bs1": { "n": 128, "f": "m_bs1.mp4" }, "cs": { "n": 162, "f": "m_cs.mp4" }, "pj": { "n": 84, "hit": [46], "f": "m_pj.mp4" }, "bs2": { "n": 172, "cry": 132, "f": "m_bs2.mp4" } };
  const IM = {}, JOB = {}, VER = {};
  const need = (f) => JOB[f] || (JOB[f] = new Promise((ok) => {
    let n = 0;
    const go = () => {
      const im = new Image();
      im.onload = () => {
        IM[f] = im;
        ok(im);
      };
      im.onerror = () => {
        if (++n < 3) setTimeout(go, 500 * n);
        else {
          delete JOB[f];
          ok(null);
        }
      };
      im.src = (/\//.test(f) ? "r1804/" + f : B + f) + (VER[f] || V) + (n ? "&r=" + n : "");
      try {
        window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im);
      } catch (e) {
      }
    };
    go();
  }));
  const drop = (f) => {
    if (IM[f]) {
      try {
        IM[f].src = "";
      } catch (e) {
      }
      delete IM[f];
    }
    delete JOB[f];
    for (const k of [...DK.keys()]) if (f.includes("/" + k.replace(/[\d.~]+$/, "") + ".")) DK.delete(k);
  };
  const img = (f) => {
    if (!IM[f]) need(f);
    return IM[f] || null;
  };
  const dropAll = () => {
    for (const f in IM) {
      try {
        IM[f].src = "";
      } catch (e) {
      }
      delete IM[f];
      delete JOB[f];
    }
    DK.clear();
    OD = null;
    for (const c in MK) MK[c].width = MK[c].height = 1;
    for (const k in FL) {
      FL[k].stop();
      delete FL[k];
    }
    for (const k in BIN) {
      BIN[k].free();
      delete BIN[k];
    }
  };
  try {
    R846Memory.onBattleEnd(() => setTimeout(() => {
      if (!(typeof battle !== "undefined" && battle)) dropAll();
    }, 400));
  } catch (e) {
  }
  const within = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  const BIN = {};
  function bin(k) {
    if (BIN[k]) return BIN[k];
    const o = BIN[k] = { idx: null, buf: null, map: /* @__PURE__ */ new Map(), ok: null, dead: 0 };
    o.ok = Promise.all([fetch(B + k + ".json" + V).then((r) => r.json()), fetch(B + k + ".bin" + V).then((r) => r.arrayBuffer())]).then(([j, b]) => {
      o.idx = {};
      for (const l in j) {
        o.idx[l] = {};
        for (const [i, a, n] of j[l]) o.idx[l][i] = [a, n];
      }
      o.buf = b;
    }).catch((e) => {
      console.warn("R1804", k, e);
    });
    o.get = (l, i) => {
      if (!o.buf || !o.idx[l] || !o.idx[l][i]) return null;
      for (let j = i; j < i + 8; j++) {
        const q = o.idx[l][j], key = l + j;
        if (!q || o.map.has(key)) continue;
        o.map.set(key, null);
        createImageBitmap(new Blob([new Uint8Array(o.buf, q[0], q[1])], { type: "image/webp" })).then((m) => {
          if (o.dead) m.close();
          else o.map.set(key, m);
        }).catch(() => {
        });
      }
      for (const [key, m] of o.map) if (key[0] === l && +key.slice(1) < i - 3 && m) {
        m.close();
        o.map.delete(key);
      }
      return o.map.get(l + i) || o.map.get(l + (i - 1)) || null;
    };
    o.free = () => {
      o.dead = 1;
      for (const m of o.map.values()) if (m) m.close();
      o.map.clear();
      o.buf = null;
    };
    return o;
  }
  const FL = {};
  function film(k) {
    if (NEW()) return { v: {}, ok: false, ready: Promise.resolve(), stop() {
    } };
    if (FL[k]) return FL[k];
    const v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    const o = FL[k] = { v, ok: false, url: null };
    o.ready = fetch(B + KF[k].f + V).then((r) => {
      if (!r.ok) throw Error(r.status);
      return r.blob();
    }).then((b) => new Promise((ok, no) => {
      o.url = URL.createObjectURL(b);
      v.oncanplay = () => {
        o.ok = true;
        ok();
      };
      v.onerror = () => no(Error("放不了"));
      v.src = o.url;
      v.load();
    })).catch((e) => {
      console.warn("R1804 片", k, e);
    });
    o.stop = () => {
      try {
        v.pause();
        v.removeAttribute("src");
        v.load();
        if (o.url) URL.revokeObjectURL(o.url);
      } catch (e) {
      }
    };
    return o;
  }
  let PLAY = null;
  const WN = 7;
  let WP = null;
  const wipe = () => {
    WP = { t0: NOW(), out: 0 };
  }, wipeOff = () => {
    if (WP) WP.out = Math.max(NOW(), WP.t0 + WN / 24);
  };
  function wipeDraw() {
    if (!WP) return;
    const t = NOW(), a = cl((t - WP.t0) * 24 / WN, 0, 1), z = WP.out ? cl((t - WP.out) * 24 / WN, 0, 1) : 0;
    if (z >= 1 || t - WP.t0 > 6) {
      WP = null;
      return;
    }
    const top = 1e3 - 1330 * a, bot = 1010 - 1360 * z, c = cvs("w", 960, 540), g = c.getContext("2d"), i = tick();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, 960, 540);
    g.setTransform(0.75, 0, 0, 0.75, 0, 0);
    const q = g.createLinearGradient(0, top + 90, 0, top + 760);
    q.addColorStop(0, "rgba(255,150,40,0)");
    q.addColorStop(0.12, "#f07a1c");
    q.addColorStop(0.45, "#b8380c");
    q.addColorStop(1, "#5a1206");
    g.fillStyle = q;
    g.fillRect(0, Math.max(0, top + 90), W, H * 2);
    const F = PO && IM[BN + "hq.webp"];
    if (F) for (let r = 0; r < 11; r++) for (let x = 0; x < 5; x++) {
      const y = top + 230 + r * 92;
      if (y > 40 && y < 960) put(g, "hq~", x * 300 + r * 113 % 300 - 90, y + (x * 37 + r * 53) % 50, 0.46 + 0.12 * ((x + r) % 3), 0, (x + r) % 2, i + x * 5 + r * 7, 1, 1);
    }
    if (z > 0) {
      g.globalCompositeOperation = "destination-out";
      if (F) for (let k = 0; k < 2; k++) for (let x = 0; x < 6; x++) put(g, "hq", x * 250 + k * 120 - 20, bot + 60 + 30 * ((x + k) % 3), 0.5 + 0.14 * ((x + k) % 2), 0, (x + k) % 2, i + x * 7 + k * 5, 1, 1);
      const e = g.createLinearGradient(0, bot - 60, 0, bot + 50);
      e.addColorStop(0, "rgba(0,0,0,0)");
      e.addColorStop(1, "#000");
      g.fillStyle = e;
      g.fillRect(0, bot - 60, W, H * 3);
      g.globalCompositeOperation = "source-over";
    }
    ctx.drawImage(c, 0, 0, W, H);
  }
  async function play(k, on = {}) {
    const o = film(k);
    await within(o.ready, 6e3);
    if (!o.ok || !battle) return false;
    const b = battle, v = o.v, J = KF[k], T = J.n / 24, hide0 = b._cineHide;
    try {
      v.currentTime = 0;
      const pr = v.play();
      if (pr) await pr;
      v.pause();
      v.currentTime = 0;
    } catch (e) {
      return false;
    }
    wipe();
    await sleep(WN / 24 * 1e3 + 40);
    if (battle !== b) {
      WP = null;
      return false;
    }
    try {
      const pr = v.play();
      if (pr) await pr;
    } catch (e) {
      wipeOff();
      return false;
    }
    PLAY = { k, v, t0: NOW(), T, a: 1 };
    b._cineHide = true;
    const done = /* @__PURE__ */ new Set(), t0 = NOW();
    let over = false;
    await nextFrame();
    wipeOff();
    while (battle === b && !v.ended && v.currentTime < T - 0.06 && NOW() - t0 < T * 3 + 4) {
      const f = Math.floor(v.currentTime * 24);
      PLAY.f = f;
      if (!over && T - v.currentTime < (WN + 1.5) / 24) {
        over = true;
        wipe();
      }
      for (const x in on) if (!done.has(x) && f >= +x) {
        done.add(x);
        try {
          on[x]();
        } catch (e) {
          console.warn(e);
        }
      }
      if (v.paused && !v.ended) {
        try {
          v.play().catch(() => {
          });
        } catch (e) {
        }
      }
      await nextFrame();
    }
    for (const x in on) if (!done.has(x)) {
      try {
        on[x]();
      } catch (e) {
      }
    }
    if (!over) {
      wipe();
      await sleep(WN / 24 * 1e3);
    }
    b._cineHide = hide0;
    v.pause();
    PLAY = null;
    wipeOff();
    return true;
  }
  const SAY = { 1: ["躲开！这火不认人！", 2.43], 10: ["就差一口气了……把这火，全给我打散！", 4.86] }, SAYF = { 1: "r1840/vo/fy_c4.mp3", 10: "r1840/vo/fy_c5.mp3" };
  const SPL = {};
  let AU = null, sayTo = 0;
  const mute = () => {
    try {
      return typeof AUD !== "undefined" && (AUD.muted || !AUD.mode) || localStorage.getItem("r227_vo_off") === "1";
    } catch (e) {
      return false;
    }
  };
  function say5(i, force) {
    const L = SAY[i];
    if (!L || !force && NOW() < sayTo) return 0;
    const u = battle && battle.enemies.find(isFy);
    if (u) {
      u._said = u._said || {};
      if (u._said[i] && !force) return 0;
      u._said[i] = 1;
    }
    sayTo = NOW() + L[1] + 0.2;
    try {
      const s = R657.SUB;
      s.who = "焚羽";
      const c = SPL[i], k = c ? L[0].search(/[。？！]/) + 1 : 0, A1 = k ? L[0].slice(0, k) : L[0];
      s.text = A1;
      s.t0 = NOW();
      s.dur = k ? c + 0.3 : L[1] + 0.5;
      if (k) setTimeout(() => {
        if (s.text !== A1 || !battle) return;
        s.text = L[0].slice(k);
        s.t0 = NOW();
        s.dur = L[1] - c + 0.5;
      }, c * 1e3);
    } catch (e) {
    }
    if (!mute()) try {
      if (AU) AU.pause();
      AU = new Audio(SAYF[i] + V);
      AU.volume = 0.98;
      AU.play().catch(() => {
      });
    } catch (e) {
    }
    return L[1];
  }
  const CUT = 4.2;
  function turnSay(part) {
    return;
    sayTo = NOW() + (part === 1 ? CUT : 4.3);
    const T = part === 1 ? "你们……和他们一样。" : "烧吧——烧到连灰都不剩！";
    try {
      const s = R657.SUB;
      s.who = "焚羽";
      s.text = T;
      s.t0 = NOW();
      s.dur = part === 1 ? CUT : 4.3;
    } catch (e) {
    }
    if (mute()) return;
    try {
      if (AU) AU.pause();
      const a = AU = new Audio("r657/vo/fenyu_turn.mp3?v=1");
      a.volume = 0.98;
      if (part === 2) a.currentTime = 5.3;
      a.play().catch(() => {
      });
      if (part === 1) setTimeout(() => {
        if (AU === a) a.pause();
      }, CUT * 1e3);
    } catch (e) {
    }
  }
  const old = (k) => {
    if (NOW() < sayTo) return;
    try {
      R657.vo("fenyu_" + k);
    } catch (e) {
    }
  };
  const snd = (k, d, v) => {
    try {
      R657.sfx(k, d || 0, v || 0.9);
    } catch (e) {
    }
  };
  const BASE = { tw_huiyu: 0, tw_jian: 0, tw_jiangzhi: 0, tw_yaochan: 0, yinling: 0, tw_dantong: 1, tw_shenweng: 1, tw_luni: 1, tongling: 1 }, SKM = [[1.35, "burn"], [1.6, null]];
  const SK = { tw_dantong: { c: "s", hit: 40, split: 1 }, tw_huiyu: { c: "s", hit: 31 }, tw_jiangzhi: { c: "s", hit: 23 }, tw_jian: { c: "s", hit: 23 }, tw_shenweng: { c: "s", hit: 24, drop: 1 }, tw_yaochan: { c: "s", hit: 22 }, tw_luni: { c: "s", hit: 22 }, tongling: { c: "s_hehui", hit: 22, c2: "s_fuzhen" }, yinling: { c: "s_yinquan", hit: 24 } };
  const AT = { x: 304, y: 577 }, TT = { x: 980, y: 577 };
  const D4 = 1;
  const mobReady = (t) => !!(M[t] && IM[M[t].idle.f]);
  function warm(list) {
    const L = [];
    for (const t of new Set(list)) {
      const m = M[t];
      if (!m) continue;
      L.push(need(m.idle.f));
      setTimeout(() => {
        for (const c in m) if (m[c] && m[c].f) {
          need(m[c].f);
          for (const x of fxOf(t, c)) need(x);
        }
        if (t === "tongling") bin("f_kailu");
        if (t === "yinling") bin("f_yuhu");
      }, 60);
    }
    return within(Promise.all(L), 9e3);
  }
  const fxOf = (t, c) => {
    const L = ["fx_" + t + "_" + c + "_01.webp"];
    if (t === "tw_dantong" && c === "s") L.push("fx_tw_dantong_s_02.webp", "fx_tw_dantong_s_st01.webp", "fx_tw_dantong_s_st02.webp");
    if (t === "tw_huiyu" && c === "s") L.push("fx_tw_huiyu_s_02.webp");
    if (c === "s_he") return ["fx_he_s_he_01.webp", "fx_he_s_he_02.webp"];
    if (c === "s_kailu" || c === "s_yuhu") return [];
    return L;
  };
  function dress(u, t) {
    u.h = M[t] ? M[t].H : 240;
    u._f4h = u.h;
    u.ai = mobAI;
  }
  function open(list) {
    try {
      const S0 = list.length > 1 ? [[300, 640], [400, 480]] : [[330, 590]];
      battle.enemies.forEach((u, i) => {
        if (!u._f4) return;
        const s = S0[i] || S0[0];
        u.x = s[0];
        u.y = s[1];
        u.h = u._f4h || u.h;
      });
    } catch (e) {
    }
  }
  const wait = async (e, f) => {
    const b = battle, t = e._a.t0 + f / 24;
    while (battle === b && NOW() < t) await nextFrame();
  };
  const hitOne = (e, P, m, eff2) => {
    if (!P || !P.alive) return;
    let { d, crit } = dmgCalc(e, P, m, 0.08);
    d = Math.round(d * H0.guard(P));
    applyDamage(P, d, crit);
    try {
      playSnd("sfx_claw", 0.7);
    } catch (er) {
    }
    S.shake = Math.max(S.shake || 0, 9);
    P._f4hit = NOW();
    if (eff2 === "burn" && P.alive) {
      P._burn = Math.max(P._burn || 0, 2);
      floatText(P.x, P.y - P.h - 30, "灼烧", "#ff8a3a", 34);
    }
  };
  async function mobAI(e, b) {
    const t = e._f4, m = M[t];
    if (!m || !mobReady(t)) return false;
    const hs = H0.heroes(b);
    if (!hs.length) return false;
    const P = hs[Math.floor(Math.random() * hs.length)], [sm, eff2] = SKM[BASE[t]];
    e._skn = (e._skn || 0) + 1;
    const pal = b.enemies.find((u) => u !== e && u.alive && (u._f4 === "yinling" || u._f4 === "tongling"));
    if ((t === "tongling" || t === "yinling") && pal && !b._he && e._skn >= 2) {
      b._he = 1;
      return he(e, pal, b);
    }
    if ((t === "tongling" || t === "yinling") && e._skn % 4 === 3) return grand(e, b, t === "tongling" ? ["s_kailu", "f_kailu", "开炉铸日", 66, 4] : ["s_yuhu", "f_yuhu", "玉壶坠月", 62, 4]);
    if (e._skn % 3 === 0) {
      const s = SK[t], c = s.c2 && Math.random() < 0.5 ? s.c2 : s.c;
      return cast(e, P, c, s, sm, eff2);
    }
    return cast(e, P, "atk", { hit: 20, dash: 1 }, 1, null);
  }
  async function cast(e, P, c, s, mul, eff2) {
    const m = M[e._f4][c];
    if (!m || !img(m.f)) {
      await within(need(m ? m.f : M[e._f4].atk.f), 1500);
    }
    const n = m.n;
    e._a = { c, t0: NOW(), n, P, s, hit: s.hit };
    if (c !== "atk") H0.big(m.title, BASE[e._f4] ? "#ffcf8a" : "#ffb04a", 62);
    try {
      await wait(e, s.hit);
      hitOne(e, P, mul, eff2);
      await wait(e, n - 2);
    } finally {
      e._a = null;
    }
    return true;
  }
  async function grand(e, b, [c, k, name, hit, dim]) {
    const o = bin(k);
    await within(o.ok, 2500);
    if (!o.buf) return cast(e, H0.heroes(b)[0], "atk", { hit: 20, dash: 1 }, 1, null);
    const m = M[e._f4][c];
    await within(need(m.f), 2e3);
    H0.big(name, "#ffcf8a", 70);
    const n = 100, hs = H0.heroes(b), sm = SKM[BASE[e._f4]][0];
    e._a = { c, t0: NOW(), n, big: k, bn: m.n, hit, P: hs[0] };
    BIGFX = { e, k, t0: e._a.t0, n };
    try {
      await wait(e, hit);
      b._aoe = 1;
      try {
        for (const P of H0.heroes(b)) hitOne(e, P, sm / 2, null);
      } finally {
        b._aoe = 0;
      }
      S.shake = 16;
      try {
        playSnd("sfx_boom", 0.7);
      } catch (er) {
      }
      await wait(e, n - 4);
    } finally {
      e._a = null;
      BIGFX = null;
    }
    return true;
  }
  async function he(e, p, b) {
    const tl = e._f4 === "tongling" ? e : p, yl = tl === e ? p : e;
    await within(Promise.all([need(M.tongling.s_he.f), need(M.yinling.s_he.f), need("fx_he_s_he_01.webp"), need("fx_he_s_he_02.webp"), need(M.tongling.s_kailu.f), need(M.yinling.s_yinquan.f)]), 3e3);
    H0.big("水火同炉", "#ffd9a0", 72);
    const t0 = NOW(), n = 84, sm = (SKM[1][0] + SKM[0][0]) / 3;
    tl._a = { c: "s_kailu", c2: "s_he", t0, n, P: H0.heroes(b)[0] };
    yl._a = { c: "s_yinquan", c2: "s_he", t0, n, P: H0.heroes(b)[0] };
    HEFX = { t0, n };
    try {
      await wait(tl, 58);
      b._aoe = 1;
      try {
        for (const P of H0.heroes(b)) hitOne(e, P, sm, null);
      } finally {
        b._aoe = 0;
      }
      S.shake = 16;
      await wait(tl, n - 2);
    } finally {
      tl._a = yl._a = null;
      HEFX = null;
    }
    return true;
  }
  let BIGFX = null, HEFX = null;
  const mid = () => {
    const hs = (battle.heroes || [battle.P]).filter((u) => u.alive);
    return hs.length ? [hs.reduce((a, u) => a + u.x, 0) / hs.length, hs.reduce((a, u) => a + u.y, 0) / hs.length] : [1090, 560];
  };
  function frameAt(m, i, x, y, flipK = 1, rot = 0, sc = 1) {
    const im = img(m.f);
    if (!im) return false;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(sc * flipK, sc);
    ctx.drawImage(im, i % m.cols * m.w, Math.floor(i / m.cols) * m.h, m.w, m.h, -m.ax, -m.ay, m.w, m.h);
    ctx.restore();
    return true;
  }
  function mobDraw(u, orig) {
    const m = M[u._f4], now = NOW(), A = u._a, s = u._f4s || (u._f4s = { t0: now - Math.random() * 3 });
    if (u.alive) {
      const keep = u.key;
      u.key = "__r627m_none";
      const hu = u.hurt;
      try {
        orig.call(this, u);
      } finally {
        u.key = keep;
      }
      s.dead = 0;
    } else if (!s.dead) {
      s.dead = now;
    }
    let x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), al = 1, rot = 0, c = m.idle, i = Math.floor((now - s.t0) * 24) % m.idle.n;
    if (A) {
      let f = Math.floor((now - A.t0) * 24);
      c = m[A.c] || m.atk;
      if (A.c2 && f >= 42) {
        c = m[A.c2];
        f -= 42;
      }
      if (A.big) f = Math.floor(f * c.n / A.n);
      i = cl(f, 0, c.n - 1);
      if (A.s && A.s.dash) {
        const k = ez((f - 5) / 13) * (1 - ez((f - 25) / 12));
        x += (A.P.x - 175 - u.x) * k;
        y += (A.P.y - u.y) * k;
      }
      const w = c.world && c.world[i];
      if (w && w.anchor) {
        const k = cl((w.x - AT.x) / (TT.x - AT.x), -0.2, 1.2), gx = u.x + (A.P.x - u.x) * k, base = u.y + (A.P.y - u.y) * k, im = img(c.f);
        if (im) {
          const q = c.sc0 || (c.sc0 = c.ay / 520), ss = w.scale / (c.sk || 0.6106);
          shadow(gx, base, 60, 0.3);
          ctx.save();
          ctx.translate(gx, base - (577 - w.y));
          ctx.rotate(w.rotation || 0);
          ctx.scale(ss, ss);
          const ax = c.ax + (w.anchor[0] - 372) * (c.sk || 0.6106), ay = c.ay + (w.anchor[1] - 520) * (c.sk || 0.6106);
          ctx.drawImage(im, i % c.cols * c.w, Math.floor(i / c.cols) * c.h, c.w, c.h, -ax, -ay, c.w, c.h);
          ctx.restore();
          return;
        }
      }
    }
    if (!u.alive) {
      const k = cl((now - s.dead) / 0.9, 0, 1);
      al = 1 - ez(k);
      rot = -0.18 * ez(k);
      y += 14 * k;
      if (al <= 0.01) return;
    } else if (u.hurt > 0.02 && !A) {
      const k = cl(u.hurt, 0, 1);
      x -= 22 * Math.sin(k * Math.PI);
      rot = -0.05 * Math.sin(k * Math.PI);
    }
    if (!img(c.f)) {
      c = m.idle;
      i = 0;
    }
    shadow(x, y, c === m.idle ? 74 : 80, 0.34 * al);
    ctx.save();
    ctx.globalAlpha *= al;
    if (u.hurt > 0.55 && u.alive) ctx.filter = "brightness(1.7)";
    if (!frameAt(c, i, x, y, 1, rot) && u.alive) {
      ctx.filter = "none";
    }
    ctx.restore();
  }
  function shadow(x, y, r, a) {
    ctx.save();
    ctx.fillStyle = "rgba(12,4,4," + a + ")";
    ctx.beginPath();
    ctx.ellipse(x, y - 2, r, r * 0.2, 0, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  function fxPage(f, i, dx, dy, op, clip) {
    const im = img(f);
    if (!im || i < 0 || i >= 42) return;
    ctx.save();
    ctx.globalCompositeOperation = op || "lighter";
    if (clip) {
      ctx.beginPath();
      ctx.rect(clip[0] + dx, -200, clip[1], 1200);
      ctx.clip();
    }
    ctx.drawImage(im, i % 6 * 640, Math.floor(i / 6) * 360, 640, 360, dx, dy, 1280, 720);
    ctx.restore();
  }
  function mobFx(front) {
    const b = battle;
    for (const u of b.enemies) {
      const A = u._a;
      if (!A || !u._f4 || A.big || A.c2) continue;
      const f = Math.floor((NOW() - A.t0) * 24), L = fxOf(u._f4, A.c), a = [u.x - AT.x, u.y - AT.y], p = [A.P.x - TT.x, A.P.y - TT.y];
      if (A.s && A.s.split) {
        for (const [o, cx, cw] of [[a, -200, 840], [p, 640, 900]]) {
          if (!front) fxPage(f < 42 ? L[2] : L[3], f % 42, o[0], o[1], "source-over", [cx, cw]);
          else fxPage(f < 42 ? L[0] : L[1], f % 42, o[0], o[1], "lighter", [cx, cw]);
        }
        continue;
      }
      if (!front) continue;
      const k = A.s.drop ? 1 : ez((f - 4) / Math.max(1, A.hit - 6)), dx = a[0] + (p[0] - a[0]) * k, dy = a[1] + (p[1] - a[1]) * k;
      fxPage(f < 42 ? L[0] : L[1], f % 42, dx, dy, "lighter");
    }
    if (HEFX && front) {
      const f = Math.floor((NOW() - HEFX.t0) * 24), [mx, my] = mid();
      fxPage(f < 42 ? "fx_he_s_he_01.webp" : "fx_he_s_he_02.webp", f % 42, (mx - TT.x) * 0.7, (my - TT.y) * 0.7, "lighter");
    }
    if (BIGFX) {
      const o = BIN[BIGFX.k], f = Math.floor((NOW() - BIGFX.t0) * 24) + 1;
      if (!o) return;
      const e = BIGFX.e, [mx, my] = mid(), k = ez((f - 34) / 26), dx = (e.x - 330) * (1 - k) + (mx - 930) * k, dy = (e.y - 575) * (1 - k) * 0.6 + (my - 560) * k;
      if (!front) {
        const d = o.get("d", f);
        const a = cl((f - 6) / 26, 0, 1) * cl((92 - f) / 18, 0, 1) * 0.42;
        ctx.save();
        ctx.fillStyle = "rgba(8,2,6," + a + ")";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        if (d) {
          ctx.save();
          ctx.globalCompositeOperation = "multiply";
          ctx.globalAlpha = 1;
          darkMul(d, dx, dy);
          ctx.restore();
        }
      }
      const m = o.get(front ? "f" : "b", f);
      if (m) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(m, dx, dy, 1280, 720);
        ctx.restore();
      }
    }
  }
  let INV = null;
  function darkMul(m, dx, dy) {
    if (!INV) {
      INV = document.createElement("canvas");
      INV.width = 320;
      INV.height = 180;
    }
    const g = INV.getContext("2d");
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 320, 180);
    g.globalCompositeOperation = "difference";
    g.drawImage(m, 0, 0, 320, 180);
    ctx.drawImage(INV, dx, dy, 1280, 720);
  }
  const NEW = () => !!(window.R1868F && R1868F.on());   // 四个阶段的新画（r1868_fy.js）
  const isFy = (u) => !!(u && u.side === "enemy" && u._tw && u._tw.id === "tw_fenyu");
  const STN = { 1: "焚羽", 2: "半人半凰", 3: "冥凰真身", 4: "涅槃火凤" };
  try {
    const B4 = TOWER.BOSS[4], n0 = B4.f2name;
    Object.defineProperty(B4, "f2name", { configurable: true, enumerable: true, get() {
      try {
        const e = !OFF() && battle && battle.enemies.find(isFy);
        if (e && st(e) === 4) return STN[4];
        if (e && NEW()) return STN[3];
      } catch (er) {
      }
      return n0;
    } });
  } catch (e) {
  }
  let BT = null, BTJ = null;
  const LAY = ["body", "glow", "shade", "floor"];
  const btab = () => BTJ || (BTJ = fetch(B + "boss.json", { cache: "no-cache" }).then((r) => {
    if (r.ok === false) throw Error(r.status);
    return r.json();
  }).then((j) => {
    for (const s in j.st) for (const l of LAY) for (const f of j.st[s][l] && j.st[s][l].f || []) VER[f] = "?v=" + (j.st[s].v || 1);
    if (j.film) for (const k in j.film) KF[k] = j.film[k];
    BT = j;
  }).catch((e) => {
    console.warn("R1804 首领表", e);
    setTimeout(() => {
      BTJ = null;
    }, 1500);
  }));
  const st = (e) => e._f4st || (e._f4st = 1);
  const bossFiles = (s) => {
    const p = BT && BT.st[s], L = [];
    if (p) {
      for (const l of LAY) if (p[l] && p[l].f) L.push(...p[l].f);
    }
    return L;
  };
  const bossNeed = (s) => NEW() ? btab().then(() => R1868F.need(s)) : btab().then(() => Promise.all(bossFiles(s).map(need)));
  const bossOk = (s) => {
    if (NEW()) return R1868F.ok(s);
    if (!BT) {
      btab();
      return false;
    }
    let ok = true;
    for (const f of BT.st[s].body.f) if (!img(f)) ok = false;
    return ok;
  };
  const off = (s, q) => [(q[0] - BT.home[0]) / 1.5, (q[1] - BT.home[1]) / 1.5], core = (s) => off(s, BT.st[s].core);
  const forget = (s, now) => {
    const keep = /* @__PURE__ */ new Set([...bossFiles(1), ...bossFiles(now)]);
    for (const f of bossFiles(s)) if (!keep.has(f)) drop(f);
    if (NEW()) R1868F.forget(s);
  };
  const FXF = ["cut", "dual", "fan", "flare", "clawfx", "nova", "pyre", "halo", "phoenix", "mist", "spark", "flame", "beam"];
  async function ready() {
    await within(Promise.all([bgNeed(1), bossNeed(1)]), 9e3);
    setTimeout(() => {
      for (const f of bgFiles(1)) need(f);
      if (!NEW()) for (const f of FXF) need("h/" + f + ".webp");
      film("yr");
      film("bs1");
      film("hy");
    }, 300);
    setTimeout(() => {
      if (typeof battle !== "undefined" && battle && battle.enemies && battle.enemies.some(isFy)) {
        bossNeed(2);
        for (const f of bgFiles(2)) need(f);
      }
    }, 6e3);
  }
  const later = (s) => {
    bossNeed(s);
    for (const f of bgFiles(s)) need(f);
    if (s === 2) film("bs2");
    if (s === 3) {
      film("pj");
      film("cs");
    }
    if (s === 1) film("hy");
  };
  {
    const f0 = TOWER.fightBoss;
    TOWER.fightBoss = async function(n) {
      if (n === 4 && !OFF()) {
        try {
          await ready();
        } catch (e) {
        }
      }
      return f0.apply(this, arguments);
    };
  }
  const BN = "bgn/", RED = { hq: 1, hs: 1 };
  let PO = null, POJ = null;
  const pos = () => POJ || (POJ = fetch("r1804/bgn/pos.json" + V).then((r) => r.json()).then((j) => {
    PO = j;
  }).catch((e) => {
    POJ = null;
    console.warn("R1804 背景", e);
  }));
  const bgFiles = (s) => {
    const L = ["b" + s, "f" + s, "lv" + s, "hs", "hq", "xing"];
    if (s === 3 || s === 2) L.push("hqz", "hsz");
    if (s === 4) {
      L.push("yu");
      for (let b = 1; b < 9; b++) L.push("fd" + b);
    }
    if (s > 1) L.push("ord:");
    return L.map((f) => BN + (f === "ord:" ? "ord.png" : f + ".webp"));
  };
  const bgOk = (s) => !!(PO && IM[BN + "b" + s + ".webp"] && IM[BN + "f" + s + ".webp"]);
  const bgNeed = (s) => Promise.all([pos(), ...bgFiles(s).slice(0, 3).map(need)]);
  const bn = (f) => img(BN + f + ".webp");
  const DK = /* @__PURE__ */ new Map();
  function soft(f) {
    let c = DK.get(f);
    if (c) return [c, 0.75];
    const n = f.slice(0, -1), im = bn(n), S2 = PO.st[n];
    if (!im) return null;
    c = document.createElement("canvas");
    c.width = im.width * 0.75;
    c.height = im.height * 0.75;
    const g = c.getContext("2d"), h = S2[3] * 0.75;
    g.drawImage(im, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-out";
    for (let r = 0; r * h < c.height - 1; r++) {
      const q = g.createLinearGradient(0, (r + 0.6) * h, 0, (r + 0.93) * h);
      q.addColorStop(0, "rgba(0,0,0,0)");
      q.addColorStop(0.5, "rgba(0,0,0,.35)");
      q.addColorStop(1, "#000");
      g.fillStyle = q;
      g.fillRect(0, (r + 0.6) * h, c.width, h * 0.4);
    }
    DK.set(f, c);
    return [c, 0.75];
  }
  function dark(f, d) {
    if (f.endsWith("~")) return soft(f);
    const im = bn(f);
    if (!im) return null;
    const L = d >= 0.96 ? 1 : d >= 0.86 ? 0.92 : d >= 0.65 ? 0.75 : 0.5;
    if (L === 1) return [im, 1];
    const k = f + L;
    let c = DK.get(k);
    if (!c) {
      const q = 0.7;
      c = document.createElement("canvas");
      c.width = im.width * q;
      c.height = im.height * q;
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0, c.width, c.height);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = `rgb(${Math.round(255 * L ** 0.6)},${Math.round(255 * L ** 1.75)},${Math.round(255 * L ** 1.3)})`;
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(im, 0, 0, c.width, c.height);
      DK.set(k, c);
    }
    return [c, c.width / im.width];
  }
  function put(g, f, x, y, sc, rot, mir, i, dk, al) {
    const S2 = PO.st[f.replace("~", "")], q = dark(f, dk ?? 1);
    if (!q || al <= 0) return;
    const [im, r] = q, cw = S2[2] * r, ch = S2[3] * r, k = sc / S2[4], w = S2[2] * k, h = S2[3] * k;
    i = (i % S2[1] + S2[1]) % S2[1];
    g.save();
    if (al < 1) g.globalAlpha *= al;
    g.translate(x, y);
    if (rot) g.rotate(rot);
    if (mir) g.scale(-1, 1);
    g.drawImage(im, i % S2[0] * cw, Math.floor(i / S2[0]) * ch, cw, ch, -w / 2, -h * S2[5], w, h);
    g.restore();
  }
  const rows = (g, L, t) => {
    for (const q of L) put(g, q[0], q[1], q[2], q[3], q[4] * Math.PI / 180, q[5], t + q[6], q[7], 1);
  };
  const HEAD = [-8, 95, 170, -50, 50, 35].map((v) => v * Math.PI / 180), CRK = [[40, 875], [118, 853], [205, 839], [292, 803], [205, 971], [330, 955], [452, 921], [150, 1029], [420, 1039], [560, 983], [650, 1051], [720, 1009]], rnd = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const STAR = Array.from({ length: 64 }, (_, i) => {
    const r = (k) => rnd(i + 1, k), a = Math.PI * (1.04 + 0.92 * r(1)), c = CRK[Math.floor(r(2) * CRK.length)], rim = i % 5 < 3;
    const x = rim ? 960 + 960 * Math.cos(a) : c[0] + 40 * (r(3) - 0.5), y = rim ? 700 + 312 * Math.sin(a) : c[1];
    return { x, y, T: r(4) < 0.5 ? 48 : 96, o: Math.floor(r(5) * 96), dx: -60 + 150 * r(6), up: 260 + 300 * r(7), wob: 10 + 24 * r(8), n: r(9) < 0.5 ? 1 : 2, q: r(10) * 6.28, s: (0.28 + 0.34 * r(11)) * (x > 1300 ? 0.75 : 1), k: r(12) < 0.72 ? Math.floor(r(13) * 6) : r(12) < 0.9 ? 6 + Math.floor(r(13) * 5) : 11 + Math.floor(r(13) * 3), f: i % 5 === 0 && x < 1280 };
  });
  function stars(g, n, t, front) {
    for (let i = 0; i < n; i++) {
      const p = STAR[i];
      if (p.f !== front) continue;
      const u = (t + p.o) % p.T / p.T, at = (v) => [p.x + p.dx * v + p.wob * Math.sin(6.2832 * p.n * v + p.q), p.y - p.up * (1 - Math.pow(1 - v, 1.35))], [x, y] = at(u), [x2, y2] = at(Math.min(1, u + 0.02));
      const d = Math.atan2(y2 - y, x2 - x);
      put(g, "xing", x, y, p.s * (1 - 0.35 * u), p.k < 6 ? d - HEAD[p.k] : d * 0.3 + u * 3 * (i % 2 ? 1 : -1), 0, p.k, 1, Math.min(1, 7 * u) * Math.min(1, 2.6 * (1 - u)));
    }
  }
  const YU = Array.from({ length: 11 }, (_, i) => {
    const r = (k) => rnd(i + 71, k), big = i < 3;
    return { x: big ? [140, 560, 1010][i] : 90 + 1740 * ((i - 3 + 0.2 + 0.6 * r(1)) / 8), s: big ? 0.46 + 0.14 * r(2) : 0.2 + 0.16 * r(2), A: 26 + 38 * r(3), o: Math.floor(r(4) * 96), c: Math.floor(r(5) * 16), big };
  });
  function plumes(g, t, front) {
    for (const p of YU) if (p.big === front) for (const h of [0, 96]) {
      const u = (t + p.o * 2 + h) % 192 / 192, y = -190 + 1460 * u;
      put(g, "yu", p.x + p.A * Math.sin(12.566 * u), y, p.s, 22 * Math.PI / 180 * Math.cos(12.566 * u), 0, p.c + Math.floor(t / 2.4), 1, p.big ? 1 : cl((715 - y) / 90, 0, 1));
    }
  }
  const sst = (v) => v * v * (3 - 2 * v);
  function scene(g, s, t) {
    const P = PO.p[s];
    g.save();
    g.scale(W / 1920, H / 1080);
    g.drawImage(bn("b" + s), 0, 0, 1920, 1080);
    const lv = bn("lv" + s), i = t % 24;
    if (lv) g.drawImage(lv, i % 4 * 960, Math.floor(i / 4) * 295, 960, 295, 0, 0, 1920, 590);
    rows(g, P.u, t);
    g.drawImage(bn("f" + s), 0, 0, 1920, 1080);
    if (s === 4) for (let b = 0; b < 8; b++) {
      const im = bn("fd" + (b + 1)), B4 = PO.fd[b];
      if (!im) continue;
      let p = t / 144 - b / 7 * 0.42;
      p -= Math.floor(p);
      const k = p < 0.36 ? sst(p / 0.36) : 1 - sst((p - 0.36) / 0.64);
      g.globalAlpha = (0.12 + 0.88 * k) * 0.47;
      g.drawImage(im, B4[0], B4[1], B4[2] - B4[0], B4[3] - B4[1]);
      g.globalAlpha = 1;
    }
    rows(g, P.o, t);
    stars(g, P.n, t, false);
    if (P.yu) plumes(g, t, false);
    g.restore();
  }
  function sceneFront() {
    const s = BG.to && NOW() - BG.t0 > BG.T * 0.6 ? BG.to : BG.s, t = tick();
    if (!bgOk(s)) return;
    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    stars(ctx, PO.p[s].n, t, true);
    if (PO.p[s].yu) plumes(ctx, t, true);
    ctx.restore();
  }
  const BG = { s: 1, to: 0, t0: 0, T: 1.5 }, tick = () => Math.floor(NOW() * 24);
  let OD = null;
  const MK = {};
  const cvs = (k, w, h) => {
    const c = MK[k] || (MK[k] = document.createElement("canvas"));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    return c;
  };
  function order(s) {
    if (OD) return OD;
    const im = IM[BN + "ord.png"], f = IM[BN + "f" + s + ".webp"];
    if (!im || !f) return null;
    try {
      const c = cvs("o", 480, 270), g = c.getContext("2d", { willReadFrequently: true }), rd = (m) => {
        g.clearRect(0, 0, 480, 270);
        g.drawImage(m, 0, 0, 480, 270);
        return g.getImageData(0, 0, 480, 270).data;
      }, a = rd(im), b = rd(f), v = new Float32Array(480 * 270), on = new Uint8Array(480 * 270);
      for (let i = 0; i < v.length; i++) {
        v[i] = a[i * 4] / 255;
        on[i] = b[i * 4 + 3] > 128 ? 1 : 0;
      }
      OD = { v, on, k: -1 };
    } catch (e) {
      console.warn("R1804 换段", e);
    }
    return OD;
  }
  function burn(k, s, t) {
    const O = order(s), kw = cv0(), w = Math.round(W * Math.min(1.5, kw)), h = Math.round(H * Math.min(1.5, kw)), n = cvs("n", w, h), g = n.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.setTransform(w / W, 0, 0, h / H, 0, 0);
    scene(g, s, t);
    if (!O) {
      ctx.save();
      ctx.globalAlpha *= k / 35;
      ctx.drawImage(n, 0, 0, W, H);
      ctx.restore();
      return;
    }
    const m = cvs("m", 480, 270), d = cvs("d", 480, 270);
    if (O.k !== k) {
      O.k = k;
      const R = PO.g.R[k], gm = m.getContext("2d"), gd = d.getContext("2d"), A = gm.createImageData(480, 270), D = gd.createImageData(480, 270);
      for (let i = 0; i < O.v.length; i++) {
        const e = O.v[i] - R;
        A.data[i * 4 + 3] = k > 34 || e <= -6e-3 ? 255 : e >= 0 ? 0 : Math.round(-e / 6e-3 * 255);
        D.data[i * 4 + 3] = O.on[i] && e > -6e-3 && e < 0.026 ? Math.round(153 * (1 - Math.max(0, e) / 0.026 * 0.6)) : 0;
      }
      gm.putImageData(A, 0, 0);
      gd.putImageData(D, 0, 0);
    }
    g.globalCompositeOperation = "destination-in";
    g.drawImage(m, 0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    ctx.drawImage(d, 0, 0, W, H);
    ctx.drawImage(n, 0, 0, W, H);
    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    ctx.globalAlpha *= Math.min(1, (k + 1) / 3);
    for (const q of PO.g.F[k]) put(ctx, q[5] && s === 3 && IM[BN + "hqz.webp"] ? "hqz~" : "hq~", q[0], q[1] + 14, q[2] * 1.08, 0, q[3], t + q[4], 1, 1);
    ctx.restore();
  }
  function bgDraw() {
    const b = battle, t = tick();
    if (!bgOk(BG.s)) {
      bgNeed(BG.s);
      if (!BG.to) return;
    } else scene(ctx, BG.s, t);
    if (BG.to) {
      if (!bgOk(BG.to)) {
        bgNeed(BG.to);
        BG.t0 = NOW();
      } else {
        const k = Math.floor((NOW() - BG.t0) / BG.T * 36);
        if (k < 36) burn(Math.max(0, k), BG.to, t);
        else {
          const old2 = BG.s;
          BG.s = BG.to;
          BG.to = 0;
          scene(ctx, BG.s, t);
          for (const f of ["b", "f", "lv"]) drop(BN + f + old2 + ".webp");
          if (BG.s === 4) {
            drop(BN + "hqz.webp");
            drop(BN + "hsz.webp");
          }
          for (const c in MK) MK[c].width = MK[c].height = 1;
          OD = null;
        }
      }
    }
    ctx.save();
    ctx.save();
    ctx.scale(1, 0.3);
    const g = ctx.createRadialGradient(240, 200, 60, 240, 200, 420);
    g.addColorStop(0, "rgba(8,2,4,.42)");
    g.addColorStop(0.55, "rgba(8,2,4,.26)");
    g.addColorStop(1, "rgba(8,2,4,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 680, 640);
    ctx.restore();
    if (b.dim) {
      ctx.fillStyle = "rgba(0,0,20," + b.dim + ")";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }
  const bgTo = (s) => {
    if (BG.s === s && !BG.to) return;
    if (BG.to && BG.to !== s) BG.s = BG.to;
    BG.to = s;
    BG.t0 = NOW();
  };
  function wave(im, cx, cy, s, amp, sp, t, tilt) {
    const n = 46, w = im.width / n, R = im.width;
    for (let i = 0; i < n; i++) {
      const x = i * w, d = (x + w / 2 - cx) / R, k = Math.min(1.6, Math.pow(Math.abs(d) * 1.9, 1.7)), dy = amp * k * Math.sin(t * sp * 2 - Math.abs(d) * 5.2) + tilt * d * 30, sy = 1 + 0.02 * k * Math.sin(t * sp * 2 - Math.abs(d) * 5.2 + 1.2);
      ctx.drawImage(im, x, 0, Math.min(w + 1, im.width - x), im.height, (x - cx) * s, -cy * sy * s + dy * s, (w + 1.4) * s, im.height * s * sy);
    }
  }
  function layer(L, t, al, op) {
    const n = L.n || 1, per = L.per || n;
    let i = Math.floor(t * (L.fps || 24));
    if (L.play === "pp" && n > 1) {
      i %= 2 * n - 2;
      if (i >= n) i = 2 * n - 2 - i;
    } else i %= n;
    const im = img(L.f[Math.floor(i / per)]);
    if (!im) return;
    i %= per;
    const [w, h] = L.cell, q = L.gap || 0, b = L.box, H02 = BT.home;
    ctx.globalAlpha = al * (L.a ?? 1);
    ctx.globalCompositeOperation = op;
    ctx.drawImage(im, i % L.cols * (w + q), Math.floor(i / L.cols) * (h + q), w, h, (b[0] - H02[0]) / 1.5, (b[1] - H02[1]) / 1.5, (b[2] - b[0]) / 1.5, (b[3] - b[1]) / 1.5);
  }
  function bodyAt(e, s, x, y, o = {}) {
    const p = BT && BT.st[s], t = NOW(), a = o.a ?? 1;
    if (!p || a <= 0.01) return;
    const [cx, cy] = core(s), bob = (p.bob || 0) * Math.sin(t * 1.55), sh = p.shade || {};
    ctx.save();
    ctx.globalAlpha *= a;
    if (o.f) ctx.filter = o.f;
    ctx.imageSmoothingQuality = "high";
    const A = ctx.globalAlpha;
    if (sh.f) {
      ctx.save();
      ctx.translate(x, y);
      layer(sh, t, A, "source-over");
      ctx.restore();
    } else if (sh.auto === "fly") {
      const hx = x + cx, hy = y + cy + bob, up = cl((y - (hy + 60)) / 267, 0, 1), sw = 173 - 60 * up;
      ctx.save();
      ctx.fillStyle = "rgba(12,4,6," + (0.5 - 0.24 * up) + ")";
      ctx.beginPath();
      ctx.ellipse(hx + 20, y - 97 * Math.min(1, up * 3), sw, sw / 2.6, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    } else if (sh.auto) shadow(x, y, 120, 0.42);
    if (p.floor) {
      ctx.save();
      ctx.translate(x, y);
      layer(p.floor, t, A, "lighter");
      ctx.restore();
    }
    const [px, py] = p.fly ? [cx, cy] : [0, 0];
    ctx.translate(x + px, y + py + bob);
    if (o.r) ctx.rotate(o.r);
    if (o.k) ctx.scale(o.k, o.k);
    const L = p.body;
    if (L.wave) {
      const im = img(L.f[0]), k = (L.box[2] - L.box[0]) / L.cell[0];
      if (im) wave(im, (p.core[0] - L.box[0]) / k, (p.core[1] - L.box[1]) / k, k / 1.5, L.wave[0], L.wave[1], t, 0);
      ctx.translate(-px, -py);
    } else {
      ctx.translate(-px, -py);
      layer(L, t, A, "source-over");
    }
    if (p.glow) layer(p.glow, t, A * (p.glow.beat ? 1 - p.glow.beat + p.glow.beat * Math.sin(t * 9) : 1), "lighter");
    ctx.restore();
  }
  function bossDraw(u, orig) {
    const s = st(u), keep = u.key, A = u._a, now = NOW();
    u.h = 360;
    if (u.alive) {
      u.key = "__r627m_none";
      if (BT.st[s].fly) ctx.ellipse = function(x2, y2, rx, ry, ...r) {
        if (Math.abs(rx - u.h * 0.26) < 0.5 && Math.abs(ry - u.h * 0.06) < 0.5) return;
        return CanvasRenderingContext2D.prototype.ellipse.call(this, x2, y2, rx, ry, ...r);
      };
      try {
        orig.call(this, u);
      } finally {
        u.key = keep;
        delete ctx.ellipse;
      }
      u._dead = 0;
    } else if (!u._dead) u._dead = now;
    let x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), o = {};
    if (A && A.path) {
      const q = A.path((now - A.t0) * 24, u);
      x += q[0];
      y += q[1];
      o.r = q[2] || 0;
    }
    if (!u.alive) {
      const k = cl((now - u._dead) / 5.5, 0, 1);
      fall(u, k, x, y);
      return;
    }
    if (u.hurt > 0.02 && !A) {
      const k = Math.sin(cl(u.hurt, 0, 1) * Math.PI);
      x -= 26 * k;
      o.r = -0.045 * k;
    }
    if (u.hurt > 0.6) o.f = "brightness(1.5)";
    if (A && A.back) fxDraw(u, A, "back", x, y);
    if (u._charge) aura(u, x, y, "back");
    bodyAt(u, s, x, y, o);
    if (u._charge) aura(u, x, y, "front");
  }
  function fall(u, k, x, y) {
    const s = st(u);
    if (k < 0.55) bodyAt(u, s, x, y + 90 * ez(k / 0.55), { a: 1 - ez((k - 0.2) / 0.35), k: 1 - 0.2 * ez(k / 0.55), f: "saturate(" + (1 - 0.6 * k) + ") brightness(" + (1 - 0.35 * k) + ")" });
    if (k > 0.3) bodyAt(u, 1, x, y, { a: ez((k - 0.3) / 0.3), f: "saturate(" + (0.55 + 0.2 * Math.sin(k * 9)) + ") brightness(.86)" });
    const im = img("h/spark.webp");
    if (im) for (let i = 0; i < 3; i++) eff("spark", (NOW() * 7 + i * 5) % 16, x + 40 + 60 * i, y - 300 + 260 * k + 30 * i, 520, 380, 0.8 * (1 - k));
  }
  function eff(id, i, x, y, w, h = w * 0.7115, a = 1, r = 0, flip = false) {
    const im = img("h/" + id + ".webp");
    if (!im || i < 0 || i >= 16 || a <= 0.01) return;
    i = Math.floor(i);
    ctx.save();
    ctx.translate(x, y);
    if (r) ctx.rotate(r);
    if (flip) ctx.scale(-1, 1);
    ctx.globalCompositeOperation = id === "mist" ? "source-over" : "lighter";
    ctx.globalAlpha *= cl(a, 0, 1);
    ctx.drawImage(im, i % 4 * 416, (i >> 2) * 296, 416, 296, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function aura(u, x, y, l) {
    const t = NOW() - (u._chT || (u._chT = NOW())), i = t * 12 % 16, s = st(u), cy = y + core(s)[1] + 10;
    if (l === "back") {
      eff("pyre", i, x + 20, y - 8, 620, 270, 0.85);
      eff("halo", (i + 5) % 16, x + 30, cy, 640, 560, 0.8);
      if (s === 4) eff("phoenix", i * 0.7 % 16, x + 60, cy - 40, 760, 520, 0.7);
      else eff("mist", i, x + 20, cy, 620, 470, 0.75);
    } else {
      eff("spark", (i + 3) % 16, x + 30, cy, 700, 560, 0.7);
      eff(s === 4 ? "flame" : "mist", i, x, y - 50, 520, 230, 0.7);
    }
  }
  const sweep = (t, a, b, c, d) => ez((t - a) / (b - a)) * (1 - ez((t - c) / (d - c)));
  const ACT = {
    flurry: { n: 50, hit: [17, 31], path: (t) => [60 * sweep(t, 3, 14, 34, 48), 0, 0.05 * sweep(t, 4, 12, 16, 24) + 0.07 * sweep(t, 20, 28, 32, 42)] },
    wing: { n: 46, hit: [22], path: (t) => [70 * sweep(t, 8, 20, 26, 42) - 40 * sweep(t, 0, 8, 10, 18), 0, -0.09 * sweep(t, 0, 9, 12, 18) + 0.12 * sweep(t, 14, 21, 26, 40)] },
    blade: { n: 44, hit: [20], path: (t) => [40 * sweep(t, 4, 14, 24, 40), 0, 0.05 * sweep(t, 6, 14, 20, 34)] },
    claw: { n: 52, hit: [20], dive: 1 },
    rake: { n: 82, hit: [20, 58], mid: 38, dive: 1 },
    black: { n: 66, hit: [30], path: (t) => [0, -16 * sweep(t, 0, 14, 40, 60), 0] },
    rise: { n: 84, hit: [44], path: (t) => [0, -90 * sweep(t, 0, 26, 50, 78), 0] }
  };
  function divePath(k, a, P1, P2) {
    return (t, u) => {
      const D = (P) => [P.x - 210 - u.x, P.y - u.y - 6];
      let q = [0, 0, 0];
      const seg = (A, t0, t1, t2, t3) => {
        const k2 = sweep(t, t0, t1, t2, t3), [dx, dy] = D(A);
        return [dx * k2, dy * k2 - 90 * Math.sin(Math.PI * ez((t - t0) / (t1 - t0))) * (t < t1 ? 1 : 0), 0.3 * sweep(t, t0, t1 - 3, t1, t1 + 5) - 0.12 * sweep(t, t2, t2 + 5, t2 + 8, t3)];
      };
      if (k === "claw") return seg(P1, 8, 20, 25, 48);
      q = seg(P1, 8, 20, 46, 78);
      if (t > 22 && t < 58) {
        const kk = ez((t - 24) / 32), [ax, ay] = D(P1), [bx, by] = D(P2);
        q = [ax + (bx - ax) * kk, ay + (by - ay) * kk - 130 * Math.sin(Math.PI * ez((t - 24) / 34)), -0.1 * Math.sin(Math.PI * ez((t - 24) / 30)) + 0.28 * ez((t - 48) / 9)];
      } else if (t >= 58) {
        const kk = 1 - ez((t - 63) / 17), [bx, by] = D(P2);
        q = [bx * kk, by * kk - 60 * Math.sin(Math.PI * (1 - kk)), 0.28 * (1 - ez((t - 58) / 8))];
      }
      return q;
    };
  }
  function fxDraw(u, A, l, x, y) {
    const f = (NOW() - A.t0) * 24, k = A.k, [dx, dy] = core(st(u)), cx = x + dx, cy = y + dy, Ps = A.Ps, H1 = (P) => [P.x, P.y - P.h * 0.47];
    if (l === "back") {
      if (k === "black" || k === "rise") {
        const [mx, my] = mid();
        eff("pyre", (f - 8) / 2.6, mx, my - 30, 980, 430, 0.95);
        eff("mist", (f - 14) / 2.4, mx, my - 170, 960, 560, 0.9);
        if (k === "rise") {
          const q = ez((f - 10) / 30);
          eff("halo", f / 3, cx, cy, 880, 660, 0.9);
          eff("phoenix", (f - 4) / 4.4, cx + (mx - cx) * q, cy + (my - 200 - cy) * q, 560 + 560 * q, 480 + 180 * q, 0.85);
        } else eff("flare", (f - 12) / 2.2, mx, my - 190, 900, 620, 0.8);
      } else if (k === "wing" || k === "flurry") eff("fan", f * 0.6, cx + 120, cy + 20, 720, 560, 0.9);
      else eff("spark", f / 1.6, cx, cy, 720, 540, 0.75);
      return;
    }
    A.hit.forEach((h, i) => {
      const P = Ps[i % Ps.length] || Ps[0], [tx, ty] = H1(P), q = cl((f - h + 9) / 9, 0, 1), an = Math.atan2(ty - cy, tx - cx);
      if ((k === "wing" || k === "flurry" || k === "blade") && f >= h - 9 && f <= h + 3) {
        const ox = cx + (tx - cx) * q, oy = cy + (ty - cy) * q - (i ? -1 : 1) * 40 * Math.sin(Math.PI * q);
        eff("beam", f - h + 10, ox, oy, 660, 330, 0.9, an);
        eff(k === "wing" ? "fan" : "cut", 5 + q * 3, ox, oy, 480, 360, 0.8, an);
      }
      if (k === "black" || k === "rise") return;
      const g = k === "wing" ? "fan" : k === "flurry" ? "dual" : k === "blade" ? "cut" : "clawfx";
      eff(g, (f - h) / 1.3 + 7, tx, ty, 620, 450, 1, k === "flurry" ? i ? -0.3 : 0.22 : 0, i % 2 === 1);
      eff("spark", (f - h) / 1.6 + 4, tx, ty - 10, 560, 430, 0.8);
      eff("flame", (f - h) / 2 + 2, tx, P.y - 40, 420, 230, 0.85);
    });
    if (A.mid && f > A.mid - 6) {
      const P = Ps[0], [tx, ty] = H1(P);
      eff("clawfx", (f - A.mid) / 1.3 + 7, tx, ty, 560, 410, 0.9, -0.4, true);
    }
    if (k === "black" || k === "rise") {
      const h = A.hit[0], [mx, my] = mid();
      eff(k === "black" ? "flare" : "nova", (f - h) / 2 + 7, mx, my - 120, 1e3, 720, 0.9);
      eff("spark", (f - h) / 2.2 + 3, mx, my - 140, 1120, 820, 0.8);
      for (const P of Ps) {
        eff("flame", (f - h) / 2.2 + 3, P.x, P.y - 60, 430, 320, 0.95);
        eff("mist", (f - h) / 2 + 5, P.x, P.y - 70, 420, 280, 0.7);
      }
    }
  }
  async function act(e, k, Ps, dmg, on = {}) {
    const a = ACT[k], b = battle;
    e._a = { k, t0: NOW(), n: a.n, hit: a.hit, mid: a.mid, Ps, back: 1, path: a.dive ? divePath(k, a, Ps[0], Ps[1] || Ps[0]) : a.path };
    try {
      for (let i = 0; i < a.hit.length; i++) {
        if (a.mid && i === 1) {
          await wait(e, a.mid);
          if (on.mid) on.mid();
          S.shake = 7;
          const P = Ps[0];
          if (P) P._f4hit = NOW();
        }
        await wait(e, a.hit[i]);
        if (battle !== b) return;
        dmg(i);
        S.shake = k === "black" || k === "rise" ? 20 : 13;
      }
      await wait(e, a.n - 3);
    } finally {
      e._a = null;
    }
  }
  const one = (e, P, m) => {
    if (!P || !P.alive) {
      P = H0.heroes(battle)[0];
      if (!P) return 0;
    }
    let { d, crit } = dmgCalc(e, P, m, 0.08);
    d = Math.round(d * H0.guard(P));
    applyDamage(P, d, crit);
    P._f4hit = NOW();
    return d;
  };
  const KEY = { 黑火羽刃: "blade", 羽刃连斩: "flurry", 焚翼: "wing", 扑击: "claw", 焰爪连扑: "rake" }, CAN = (e) => isFy(e) && !OFF() && bossOk(st(e));
  let PAIR = null;
  H0.strike = /* @__PURE__ */ ((o) => async function(e, b, P, name, mult) {
    if (!CAN(e)) return o.apply(this, arguments);
    const k = KEY[name];
    if (!name) {
      if (PAIR && NOW() - PAIR.t < 4 && PAIR.left > 0) {
        PAIR.left--;
        const d2 = PAIR.d;
        return d2;
      }
      const d = one(e, P, mult);
      snd("fy_puji_hit", 0, 0.8);
      S.shake = 10;
      await sleep(320);
      return d;
    }
    H0.big(name, "#ffb04a", 64);
    const s = st(e);
    e._chT = 0;
    let r = 0;
    const ye = b.P;
    if (k === "blade") {
      if (Math.random() < 0.4) old("heihuoyuren");
      snd("fy_heihuoyuren_cast");
      snd("fy_heihuoyuren_hit", 800);
    }
    if (k === "blade" && s === 1 && P === ye && film("yr").ok) {
      if (await play("yr", { [KF.yr.hit[0]]: () => {
        r = one(e, P, mult);
        S.shake = 13;
      } })) return r;
    }
    if (k === "claw" && s === 3) {
      if ((e._said || {})[5]) old("puji");
      else say5(5);
      snd("fy_puji_cast");
    }
    if (k === "claw" && s === 3 && P === ye && film("pj").ok) {
      if (await play("pj", { [KF.pj.hit[0]]: () => {
        r = one(e, P, mult);
        S.shake = 16;
      } })) return r;
    }
    const two = k === "flurry" || k === "rake", hs = H0.heroes(b), P2 = two ? hs.length > 1 && Math.random() < 0.55 ? hs[Math.floor(Math.random() * hs.length)] : P : P;
    PAIR = null;
    if (k === "flurry" && s === 2) say5(3);
    else if (k === "wing" && s === 2) say5(2);
    if (k === "wing" || k === "flurry") snd("fy_heihuoyuren_cast");
    if (k === "rake") {
      say5(6, 1);
      snd("fy_puji_cast");
    }
    await act(e, k || "blade", two ? [P, P2] : [P], (i) => {
      const d = one(e, i ? P2 : P, mult);
      if (!i) r = d;
      else PAIR = { t: NOW(), left: 1, d };
      if (k === "rake" || k === "claw") snd("fy_puji_hit");
      if (k === "flurry" && s === 2 && !i) setTimeout(() => say5(4, 1), 80);
      if (k === "rake" && !i) setTimeout(() => say5(7, 1), 500);
    }, { mid: () => {
      setTimeout(() => say5(8, 1), 160);
    } });
    return r;
  })(H0.strike);
  H0.aoe = /* @__PURE__ */ ((o) => async function(e, b, name, fxn, mult, color, each) {
    if (!CAN(e)) return o.apply(this, arguments);
    e._charge = null;
    e._va = null;
    e._chT = 0;
    H0.big(name, color, 70);
    const Ps = H0.heroes(b);
    const dmg = () => {
      b._aoe = 1;
      try {
        for (const P of H0.heroes(b)) {
          let { d, crit } = dmgCalc(e, P, mult, 0.05);
          const g = H0.guard(P);
          d = Math.round(d * g);
          applyDamage(P, d, crit);
          P._f4hit = NOW();
          if (each && P.alive) each(P, g < 1, d);
        }
      } finally {
        b._aoe = 0;
      }
      try {
        playSnd("sfx_boom", 0.8);
      } catch (er) {
      }
      S.shake = 20;
    };
    if (name === "黑焰" && st(e) === 1 && Ps.length > 1 && film("hy").ok && await play("hy", { [KF.hy.hit[0]]: dmg })) {
      await H0.tired(e);
      return true;
    }
    if (name === "黑焰") {
      old("heiyan");
      snd("fy_heiyan_cast");
      snd("fy_heiyan_hit", st(e) === 1 ? 2600 : 1200, 1);
    } else {
      snd("fy_niepan_cast");
      snd("fy_niepan_hit", 1800, 1);
    }
    if (name === "涅槃之火") {
      if (e._said && e._said[12]) old("niepan");
      else say5(12, 1);
    }
    await act(e, name === "黑焰" ? "black" : "rise", Ps, dmg);
    await H0.tired(e);
    return true;
  })(H0.aoe);
  H0.charge = /* @__PURE__ */ ((o) => async function(e) {
    if (isFy(e)) {
      e._chT = 0;
      if (!OFF() && st(e) === 4) setTimeout(() => say5(11), 200);
    }
    return o.apply(this, arguments);
  })(H0.charge);
  applyDamage = /* @__PURE__ */ ((o) => function(t, d, crit, opts) {
    try {
      if (isFy(t) && t.alive && !OFF()) {
        const s = st(t), lim = s === 1 ? 0.75 : s === 3 ? 0.25 : 0;
        if (lim) {
          const L = Math.round(t.maxhp * lim);
          if (t.hp - d < L) {
            d = t.hp <= L ? 0 : t.hp - L;
            t._f4turn = s + 1;
            t.gauge = 999;
          }
        }
      }
    } catch (e) {
    }
    return o.call(this, t, d, crit, opts);
  })(applyDamage);
  async function morph(e, b, to) {
    e._f4turn = 0;
    e._charge = null;
    e._chT = 0;
    e._break = 0;
    e.pose = null;
    e._va = null;
    later(to);
    const old2 = st(e);
    const k = to === 2 ? "bs1" : to === 3 ? "bs2" : "cs";
    await within(Promise.all([film(k).ready, bossNeed(to), bgNeed(to)]), 7e3);
    if (to === 2) {
      snd("fy_turn", 0, 0.9);
      turnSay(1);
    }
    if (to === 3) {
      e._r657 = Object.assign(e._r657 || { dead: false }, { ph2: true });
      snd("fy_turn", 0, 0.95);
      try {
        R657.music("fy", 1);
      } catch (er) {
      }
    }
    if (to === 4) setTimeout(() => {
      try {
        
      } catch (er) {
      }
    }, 4600);
    const swap = () => {
      e._f4st = to;
      bgTo(to);
    }, ok = NEW() ? await R1868F.trans(e, to, swap) : await play(k, Object.assign({ [Math.max(1, KF[k].n - 6)]: swap }, to === 3 ? { [KF.bs2.cry]: () => turnSay(2) } : {}));
    if (!ok) swap();
    if (st(e) !== to) swap();
    S.flash = to === 4 ? 0.5 : 0.25;
    S.flashColor = to === 4 ? "#ffb45a" : "#ff7a3a";
    S.shake = 14;
    try {
      playSnd("sfx_boom", 0.7);
    } catch (er) {
    }
    e.name = "九劫冥凰 · 焚羽「" + STN[to] + "」 Lv" + e.lv;
    H0.big(STN[to], "#ff9a4a", 76);
    if (to === 2) {
      const w = say5(1, 1);
      await sleep(Math.min(9.2, w || 1.2) * 1e3);
    } else if (to === 3) await sleep(700);
    else {
      heal(e);
      const w = say5(10, 1);
      await sleep((w || 1.2) * 1e3);
    }
    if (to < 4) later(to + 1);
    if (old2 > 1 && old2 !== to) forget(old2, to);
    for (const q of { 2: ["bs1", "yr", "hy"], 3: ["bs2"], 4: ["cs", "pj"] }[to]) if (FL[q]) {
      FL[q].stop();
      delete FL[q];
    }
    return old2;
  }
  function heal(e) {
    if (e._reborn || !e.alive) return;
    e._reborn = 1;
    const h = Math.round(e.maxhp * 0.12);
    e.hp = Math.min(e.maxhp * 0.5, e.hp + h);
    floatText(e.x + 60, e.y - 420, "涅槃+" + h, "#ffcf6a", 44);
  }
  AI.tw_fenyu = /* @__PURE__ */ ((o) => async function(e, b) {
    if (OFF() || !bossOk(st(e))) return o.apply(this, arguments);
    st(e);
    if (e._f4turn === 2 && e._f4st === 1) {
      await morph(e, b, 2);
      return true;
    }
    if (e._turnNow && !e._ph2) {
      e._turnNow = 0;
      if (e._f4st === 1) await morph(e, b, 2);
      e._ph2 = 1;
      e._charge = null;
      e.turn = 0;
      e.atk = Math.round(e._atk0 * 1.18);
      await morph(e, b, 3);
      return true;
    }
    if (e._f4turn === 4 && e._f4st === 3) {
      await morph(e, b, 4);
      e.turn = 0;
      return true;
    }
    if (NEW()) return await R1868F.act(e, b);
    if (e._f4st === 3) {
      const hs = H0.heroes(b), t = e.turn % 4, P = hs[Math.floor(Math.random() * hs.length)];
      e._charge = null;
      if (t === 3) {
        await H0.strike(e, b, P, "焚翼", 1.3);
        return true;
      }
      if (t === 1 && !(e._said || {})[9] && e.hp < e.maxhp * 0.4) say5(9);
      await H0.strike(e, b, P, "扑击", 1);
      const h2 = H0.heroes(b);
      if (h2.length && Math.random() < 0.5) await H0.strike(e, b, h2[Math.floor(Math.random() * h2.length)], null, 0.6);
      return true;
    }
    const r0 = e._reborn;
    e._reborn = 1;
    try {
      return await o.apply(this, arguments);
    } finally {
      e._reborn = r0;
    }
  })(AI.tw_fenyu);
  const RIM = { 1: ["#FF7A3C", 0.18], 2: ["#FF7A3C", 0.22], 3: ["#FF6A30", 0.26, "#9A4AE0", 0.12], 4: ["#FFB04A", 0.32] }, SHD = { c: "#0C0406", a: 0.55, len: 0.28, dx: 0.25, touch: [100, 15, 0.45] }, CUTC = /* @__PURE__ */ new Map();
  function cutout(im, kind, col) {
    const key = (im.src || im.width) + kind + (col || "");
    let c = CUTC.get(key);
    if (c) return c;
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 420 / h), W0 = Math.max(1, Math.round(w * k)), H1 = Math.max(1, Math.round(h * k));
    c = document.createElement("canvas");
    c.width = W0;
    c.height = H1;
    const g = c.getContext("2d");
    if (kind === "sh") {
      g.drawImage(im, 0, 0, W0, H1);
      g.globalCompositeOperation = "source-in";
      const q = g.createLinearGradient(0, 0, 0, H1);
      q.addColorStop(0, "rgba(12,4,6,0)");
      q.addColorStop(0.55, "rgba(12,4,6,.5)");
      q.addColorStop(1, "rgba(12,4,6,1)");
      g.fillStyle = q;
      g.fillRect(0, 0, W0, H1);
    } else {
      const n = 4.6 * H1 / 240, s = kind === "l" ? 1 : -1;
      g.fillStyle = col;
      g.fillRect(0, 0, W0, H1);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(im, 0, 0, W0, H1);
      g.globalCompositeOperation = "destination-out";
      g.filter = "blur(1.2px)";
      g.drawImage(im, s * n, n * 0.8, W0, H1);
      g.filter = "none";
    }
    CUTC.set(key, c);
    if (CUTC.size > 40) CUTC.delete(CUTC.keys().next().value);
    return c;
  }
  function heroLit(u, orig, args) {
    const e = battle.enemies.find(isFy), R = RIM[e ? st(e) : 1], x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), D = CanvasRenderingContext2D.prototype.drawImage;
    let did = 0;
    ctx.drawImage = function(im, ...a) {
      const h = a[3], body = !did && a.length === 4 && h > u.h * 0.72 && h < u.h * 1.5 && ctx.globalCompositeOperation === "source-over" && u.alive;
      if (!body) return D.call(ctx, im, ...a);
      did = 1;
      try {
        const s = cutout(im, "sh");
        ctx.save();
        ctx.fillStyle = "rgba(12,4,6," + SHD.touch[2] + ")";
        ctx.restore();
        const T = ctx.getTransform(), K = cv0();
        ctx.save();
        ctx.setTransform(K, 0, 0, K, 0, 0);
        ctx.globalAlpha = SHD.touch[2];
        ctx.fillStyle = SHD.c;
        ctx.beginPath();
        ctx.ellipse(x, y, SHD.touch[0] / 2, SHD.touch[1] / 2, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = SHD.a;
        ctx.translate(x, y - 3);
        ctx.transform(1, 0, -SHD.dx * SHD.len, -SHD.len, 0, 0);
        D.call(ctx, s, T.a / K * a[0], -h, a[2], h);
        ctx.restore();
      } catch (er) {
      }
      D.call(ctx, im, ...a);
      try {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha *= R[1];
        D.call(ctx, cutout(im, "l", R[0]), ...a);
        if (R[2]) {
          ctx.globalAlpha *= R[3] / R[1];
          D.call(ctx, cutout(im, "r", R[2]), ...a);
        }
        ctx.restore();
      } catch (er) {
      }
    };
    try {
      return blue(u, () => orig.apply(this, args));
    } finally {
      delete ctx.drawImage;
    }
  }
  const cv0 = () => ctx.canvas.width / W;
  const BLUE = {};
  function blue(u, go) {
    let o = "baipao";
    try {
      o = localStorage.getItem("yegx_outfit") || "changfu";
    } catch (e) {
    }
    if (o !== "changfu" || !u.key || !/^b_yegx/.test(u.key)) return go();
    const K = ["b_yegx", "b_yegx_atk", "b_yegx_cast"], F = ["b_yegx_baipao", "b_yegx_baipao_atk", "b_yegx_baipao_cast"], keep = K.map((k) => IMG[k]);
    K.forEach((k, i) => {
      const im = BLUE[k] || (BLUE[k] = Object.assign(new Image(), { src: "r88/" + F[i] + ".webp" }));
      if (im.complete && im.naturalWidth) IMG[k] = im;
    });
    try {
      return go();
    } finally {
      K.forEach((k, i) => {
        if (keep[i]) IMG[k] = keep[i];
      });
    }
  }
  drawUnit = /* @__PURE__ */ ((o) => function(u) {
    if (u && u._f4 && M[u._f4] && mobReady(u._f4)) return mobDraw.call(this, u, o);
    if (typeof battle !== "undefined" && battle && !OFF()) {
      if (isFy(u) && (NEW() ? R1868F.idx() && window.R1868F.ok(st(u)) : bossOk(st(u)))) {
        const r = (NEW() ? R1868F.draw : bossDraw).call(this, u, o);
        return r;
      }
      if (u && u.side === "hero" && battle.enemies.some(isFy)) return heroLit.call(this, u, o, arguments);
      if (u && u.side === "hero" && battle.enemies.some((e) => e._f4)) return blue(u, () => o.apply(this, arguments));
    }
    return o.apply(this, arguments);
  })(drawUnit);
  drawFx = /* @__PURE__ */ ((o) => function(l) {
    const b = typeof battle !== "undefined" && battle, on = b && b.enemies;
    const l0 = l || 0;
    if (on && l0 === 0 && !OFF() && b.enemies.some(isFy)) {
      bgDraw();
      if (NEW()) R1868F.layers(0);
    }
    if (on && l0 === 0) mobFx(false);
    const r = o.apply(this, arguments);
    if (on && l0 === 1) {
      mobFx(true);
      for (const u of b.enemies) if (isFy(u) && u._a && u._a.back) fxDraw(u, u._a, "front", u.x + (u.ox || 0) + (u._a.path ? u._a.path((NOW() - u._a.t0) * 24, u)[0] : 0), u.y + (u.oy || 0));
    }
    if (on && l0 === 1 && !OFF() && b.enemies.some(isFy)) {
      sceneFront();
      if (NEW()) R1868F.layers(1);
    }
    if (on && l0 === 2 && PLAY && PLAY.v.readyState >= 2) {
      ctx.save();
      ctx.globalAlpha = PLAY.a;
      ctx.drawImage(PLAY.v, 0, 0, W, H);
      ctx.restore();
    }
    if (on && l0 === 2 && WP) wipeDraw();
    return r;
  })(drawFx);
  {
    let last = null;
    setInterval(() => {
      const b = typeof battle !== "undefined" ? battle : null;
      if (b !== last) {
        last = b;
        PLAY = null;
        WP = null;
        BIGFX = HEFX = null;
        BG.s = 1;
        BG.to = 0;
        PAIR = null;
        if (AU && !b) {
          try {
            AU.pause();
          } catch (e) {
          }
        }
      }
    }, 150);
  }
  try {
    const f = R712R.setOf;
    if (R712R.SETS && window.R712_SKIP && !OFF()) window.R712_SKIP.add("fenyu");
  } catch (e) {
  }
  window.R1804B = { warm, dress, open, ready, bg: () => "bg_tw4", BG, bgTo, bgOk, bossOk, bossNeed, bodyAt, get TAB() {
    return BT;
  }, FILM: KF, RIM, M, say5, play, film, act, morph, isFy, st, need, img, get playing() {
    return PLAY;
  }, get WP() {
    return WP;
  }, set WP(v) {
    WP = v;
  } };
})();
