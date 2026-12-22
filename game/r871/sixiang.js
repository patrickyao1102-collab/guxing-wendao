// ================= R871 · 四象剑坪 tj_yj_c 新版（Codex R871「云上试锋」交付，按 301 布局现场拼装）=================
// 拼法同星湖 r871/xinghu.js：sy 为空的层按表序烘成地面（004 云海单独画，夜里淡入 008 月下远岫），
// sy 物件逐件小画布、与人物按脚底 y 排序；四剑流光 101–104 为 48 格 24fps 循环，k=(floor(秒×24)+phase)%48，
// 每帧只改物件 src 的取格位置（同一数组，merge 后的副本也跟着动），排在本体之后。
// 夜里：207 亮夜色层正片叠底盖全图（含人物），灯、四剑、剑光、浑天仪处预先挖空——按交付说明「灯、四剑与浑天仪在 207 之后」不被压暗；
// 浑天仪 044→045 夜态。通行、出入口、问心/流星/群妖第一战落点全部沿用 r544_data.js C 段，不改。
// 网址加 ?sx871off 回 R777 旧版。
(function () {
  const ID = 'tj_yj_c';
  if (new URLSearchParams(location.search).has('sx871off')) return;
  if (typeof TMAPS === 'undefined' || !TMAPS[ID]) return;
  const ROOT = 'r871/tj_yj_c/定稿/';   // 12-19 换 Codex 定稿「月白云桥」（月白石板、云桥，032 旗位空出给 R874 星阙旗）；旧素材仍在 r871/tj_yj_c/ 各子目录，验收后再删
  const LAYOUT = '08_拼接与核对/301_四象剑坪布局.json';
  const VER = '?v=871s3';   // R912：去星台前沿石阶（033 全透明、206 去阶影）+ 浑天仪 96 帧
  const NIGHT_GAIN = .72;   // 207 原表透明度再乘此系数：作者要「夜里亮」
  const url = f => encodeURI(ROOT + f) + VER;
  const isFx = id => id >= 101 && id <= 104;

  // ---- 12-19 人物与建筑比例：作者「人和建筑比例不协调，星亭/栏杆/灯/巨剑太大、人太小」。以后山崖顶为准实测（报告：_claude_tmp/智能体_1219/星湖剑坪比例/报告.md）：
  //      同一个叶孤星，本图的栏杆/宫灯/台阶/地砖相对人物比后山大约 VIEW 倍 → 人物相对地图放大 VIEW 倍。
  // 做法：人物屏幕大小不变（和全游戏统一的约 112 像素），本图镜头拉远 VIEW 倍（MAP_ZOOM = 后山倍率 ÷ VIEW）→ AZ（人物相对地图倍数）×VIEW，走速按 AZ 自动换算、屏幕上一样快。
  //      地图缩小后仍比屏幕大（1894×1066 × 约 0.8 > 1280×720），镜头照常跟人滚动，不露黑边；底图 2 倍素材在屏幕上约 2.5 倍像素，更清楚。
  //      世界坐标一律不动：拼接、通行格、遮挡 sy、出入口、触发、落点、水效/剑光位置、小地图都照旧，所以功能不受影响。
  const VIEW = 1.25;
  const setView = () => { try { MAP_ZOOM[ID] = +((MAP_ZOOM.tj_houshan || .9) / VIEW).toFixed(4); } catch (e) {} };
  setView(); setTimeout(setView, 0); setTimeout(setView, 2000);
  const LIT = new Set([35, 40, 41, 42, 43, 44, 101, 102, 103, 104]);
  const loadImg = f => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(Error('R871 四象缺图 ' + f)); im.src = url(f); });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // 外框：shear 加竖向余量，lean 加横向余量
  const box = l => {
    const s = l.shear || 0, n = l.lean || 0;
    const dy0 = Math.min(0, s * l.w), dy1 = Math.max(0, s * l.w), dx = Math.abs(n) * l.h / 2;
    return { x: l.x - dx, y: l.y + dy0, w: l.w + 2 * dx, h: l.h + dy1 - dy0 };
  };
  // 变换：移到 (x,y)；flip 局部镜像；shear y′=y+shear×x；lean x′=x+lean×(y−h/2)
  function place(c, l, im, K, ox, oy, src) {
    c.save(); c.setTransform(K, 0, 0, K, -ox * K, -oy * K);
    c.translate(l.x, l.y); if (l.flip) { c.translate(l.w, 0); c.scale(-1, 1); }
    if (l.shear) c.transform(1, l.shear, 0, 1, 0, 0);
    if (l.lean) c.transform(1, 0, l.lean, 1, -l.lean * l.h / 2, 0);
    c.globalAlpha = l.alpha == null ? 1 : l.alpha; c.globalCompositeOperation = l.blend || 'source-over';
    if (src) c.drawImage(im, src[0], src[1], src[2], src[3], 0, 0, l.w, l.h); else c.drawImage(im, 0, 0, l.w, l.h);
    c.restore();
  }
  let live = null;
  function release() { if (!live) return; for (const k in live.images) { const c = live.images[k]; if (c instanceof HTMLCanvasElement) c.width = c.height = 0; } live = null; }

  async function pack(id) {
    if (id !== ID) throw Error('R871 四象只管四象剑坪');
    if (live) return live.b;
    const L = await (await fetch(url(LAYOUT))).json();
    // 12-23 作者「旗子太小」同查：望月宫灯原来只有人的 一半高，按脚点放大到比人高一头（和后山崖顶、演武广场的灯一致）
    for (const l of L.layers) if (l.id === 35) { const k = 2.2, w = l.w * k, h = l.h * k; l.x -= (w - l.w) / 2; l.y -= h - l.h; l.w = w; l.h = h; }
    const D = TMAPS[ID], W = L.width, H = L.height;
    if ((W !== D.baked.w && !(D.baked.r891 && W === 1894)) || H !== D.baked.h) throw Error('R871 四象尺寸不符');
    const mobile = window.R846Memory && R846Memory.mobile;
    const K = mobile ? 1.5 : 2;
    const A = L.assets, layers = L.layers;
    const asset = i => A[i] || A[String(i)] || {};
    const need = new Set();
    for (const l of layers) { need.add(l.id); if (l.mask) need.add(l.mask); if (l.nightId) need.add(l.nightId); }
    const imgs = {};
    const getImg = async i => { if (!imgs[i]) { const f = asset(i).file; if (!f) throw Error('R871 四象布局缺素材 ' + i); imgs[i] = await loadImg(f); } return imgs[i]; };
    const masks = new Set(layers.filter(l => l.mask).map(l => l.mask));
    await Promise.all([...need].filter(i => !masks.has(i)).map(getImg));

    const images = {};
    let sky = null, nightL = null;
    const groundLs = [], objLs = [];
    // R874 星阙旗：撤下旧 032 占位实例（定稿里已是全透明），换成 24fps 新旗
    const XQ = window.R874 ? R874.drops(ID) : new Set();
    layers.forEach((l, i) => {
      if (l.id === 32 && XQ.has(l.inst)) return;
      if (l.night) { nightL = l; return; }
      if (l.sy == null) { if (i === 0 && l.nightId) sky = l; else groundLs.push(l); return; }
      objLs.push({ l, i });
    });
    // ---- 地面：一张全图画布（云海处透明）----
    const gc = canvas(W * K, H * K), g = gc.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    let n = 0;
    for (const l of groundLs) {
      if (l.repeat) {
        const im = imgs[l.id], tmp = canvas(W * K, H * K), t = tmp.getContext('2d'), tw = l.w * K, th = l.h * K;
        for (let y = 0; y < H * K; y += th) for (let x = 0; x < W * K; x += tw) t.drawImage(im, x, y, tw, th);
        if (l.mask) { const m = await getImg(l.mask); t.globalCompositeOperation = 'destination-in'; t.drawImage(m, 0, 0, W * K, H * K); delete imgs[l.mask]; }
        g.save(); g.globalAlpha = l.alpha == null ? 1 : l.alpha; g.globalCompositeOperation = l.blend || 'source-over'; g.drawImage(tmp, 0, 0); g.restore();
        tmp.width = tmp.height = 0;
      } else place(g, l, imgs[l.id], K, 0, 0);
      if (++n % 40 === 0) await new Promise(r => setTimeout(r, 0));
    }
    images.g0 = gc;
    if (sky) { images.skyD = imgs[sky.id]; images.skyN = imgs[sky.nightId]; }
    { const mc = canvas(W, H), m = mc.getContext('2d'); if (sky) m.drawImage(images.skyD, 0, 0, W, H); m.drawImage(gc, 0, 0, W, H); images.mini = mc; }

    // ---- 物件 ----
    const fxObjs = [], swaps = [], sleepers = [];
    // R912（作者 12-20 通过）：浑天仪日 / 夜各 96 帧、24fps、4 秒一轮（图集 12 列 × 8 行，每格 204×196 = 布局 i287 原大），昼夜切换保持帧号。
    //   夜色层 207 不再按静图挖洞（转动的环和静图轮廓对不上会留亮痕）——夜里在 high() 里把当前帧补画在夜层之上（同四剑剑光）。
    const ARM = { day: '04_四剑与浑天仪/044_浑天仪日_12x8.webp', night: '04_四剑与浑天仪/045_浑天仪夜_12x8.webp', fw: 204, fh: 196, cols: 12, n: 96 };
    let arm = null;
    try { const [ad, an] = await Promise.all([loadImg(ARM.day), loadImg(ARM.night)]); images.armD = ad; images.armN = an; } catch (e) { console.warn(String(e)); }
    // 四剑本体原画自带一圈剑光（半透明光晕 + 发光剑身）。剧情前：光晕淡到四成多、剑身褪色压暗，看着是「没醒」的剑；逐像素处理一次，手机同样适用
    function dormant(src) {
      const cv = canvas(src.width, src.height), c = cv.getContext('2d'); c.drawImage(src, 0, 0);
      try {
        const d = c.getImageData(0, 0, cv.width, cv.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const a = p[i + 3]; if (!a) continue;
          const y = .3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2];
          p[i] = (p[i] * .6 + y * .4) * .88; p[i + 1] = (p[i + 1] * .6 + y * .4) * .88; p[i + 2] = (p[i + 2] * .6 + y * .4) * .9;
          if (a < 235) p[i + 3] = a * .42;
        }
        c.putImageData(d, 0, 0);
      } catch (e) { return src; }
      return cv;
    }
    const objects = objLs.map(({ l, i }, j) => {
      const key = 'o' + j;
      if (isFx(l.id)) {   // 剑光：图集整张作贴图，src 每帧改取格
        const a = asset(l.id); images[key] = imgs[l.id];
        const src = [key, 0, 0, a.fw, a.fh];
        // 剧情前偏暗用：每把剑一张单帧小画布（当前帧 × 低透明度），未 lit 时 src 指到它
        const dk = key + 'dim', dc = canvas(a.fw, a.fh); images[dk] = dc;
        fxObjs.push({ l, a, src, key, dk, dc });
        return { id: 'r871', uid: 'r871sx_' + l.inst, x: l.x, y: l.y, w: l.w, h: l.h, sy: l.sy + 1e-3, src };
      }
      if (l.id === 44 && images.armD && images.armN) {
        const src = ['armD', 0, 0, ARM.fw, ARM.fh];
        arm = { l, src };
        return { id: 'r871', uid: 'r871sx_' + l.inst, x: l.x, y: l.y, w: l.w, h: l.h, sy: l.sy + 1e-5 * i, src };
      }
      const b = box(l), mk = im => { const cv = canvas(b.w * K, b.h * K); place(cv.getContext('2d'), Object.assign({}, l, { blend: 'source-over' }), im, K, b.x, b.y); return cv; };
      images[key] = mk(imgs[l.id]);
      const src = [key, 0, 0, images[key].width, images[key].height];
      if (l.nightId) { images[key + 'n'] = mk(imgs[l.nightId]); swaps.push({ src, day: key, night: key + 'n' }); }
      if (l.id >= 40 && l.id <= 43) { images[key + 'z'] = dormant(images[key]); sleepers.push({ src, key, z: key + 'z' }); }   // 四剑本体：剧情前的「沉睡」版
      return { id: 'r871', uid: 'r871sx_' + l.inst, x: b.x, y: b.y, w: b.w, h: b.h, sy: l.sy + 1e-5 * i, src };
    });

    // ---- 夜层：207 全图，灯/剑/剑光/浑天仪处挖空 ----
    let night = null;
    if (nightL) {
      const cv = canvas(W, H), c = cv.getContext('2d');
      place(c, Object.assign({}, nightL, { alpha: 1, blend: 'source-over' }), imgs[nightL.id], 1, 0, 0);
      c.globalCompositeOperation = 'destination-out';
      for (const { l } of objLs) {
        if (!LIT.has(l.id)) continue;
        if (isFx(l.id)) continue;   // 剑光不挖洞
        if (l.id === 44 && arm) continue;   // R912 浑天仪转起来了：不按静图挖洞，夜里补画当前帧（48 帧并集会在剑周围挖出一圈亮雾），夜里在 high() 里补画
        { place(c, Object.assign({}, l, { blend: 'destination-out' }), imgs[l.id], 1, 0, 0); if (l.nightId) place(c, Object.assign({}, l, { blend: 'destination-out' }), imgs[l.nightId], 1, 0, 0); }
      }
      images.n207 = cv; night = { key: 'n207', blend: nightL.blend || 'multiply', alpha: (nightL.alpha == null ? 1 : nightL.alpha) * NIGHT_GAIN };
    }

    // R874 新旗
    let xq = [];
    if (window.R874 && XQ.size) { try { images.xq874 = await R874.sheet(); xq = R874.objects(ID, 'r874sx_'); for (const it of xq) objects.push(it.o); } catch (e) { console.warn(String(e)); } }
    // 12-19 四剑剧情前偏暗：落星坡试剑打败星狼前（r544_yunjing.js 同一判断 yw_xingwolf / r544_lit），剑光只剩淡淡微光、缓慢明暗起伏；之后全亮
    const litNow = () => { try { const f = (typeof S !== 'undefined' && S && S.flags) || {}; return !!(f.yw_xingwolf || f.r544_lit); } catch (e) { return true; } };
    const DIM = (t, ph) => .13 + .07 * Math.sin(t * 2 * Math.PI / 4.5 + ph * .4);   // 约 0.06–0.20，4.5 秒一呼吸
    let lit = true;
    const kNight = () => { const d = window.TOD && TOD(); return d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0; };
    const r871 = {
      K, night,
      mini(c) { if (sky) c.drawImage(images.skyD, 0, 0, W, H); c.drawImage(images.g0, 0, 0, W, H); },   // 12-23 大地图用的高清底图
      ground(t) {
        const kn = kNight(), sm = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'high';
        // 剑光取格（24fps，各剑相位差 4 帧）
        const f24 = Math.floor(t * 24);
        lit = litNow();
        for (const z of sleepers) z.src[0] = lit ? z.key : z.z;
        for (const o of fxObjs) {
          const k = (f24 + (o.l.phase || 0)) % o.a.count, sx = (k % o.a.cols) * o.a.fw, sy = Math.floor(k / o.a.cols) * o.a.fh;
          if (lit) { o.src[0] = o.key; o.src[1] = sx; o.src[2] = sy; continue; }
          const c = o.dc.getContext('2d'); c.clearRect(0, 0, o.a.fw, o.a.fh); c.globalAlpha = DIM(t, o.l.phase || 0);
          c.drawImage(images[o.key], sx, sy, o.a.fw, o.a.fh, 0, 0, o.a.fw, o.a.fh);
          o.src[0] = o.dk; o.src[1] = 0; o.src[2] = 0;
        }
        if (xq.length) R874.tick(xq, t);
        if (arm) { const k = f24 % ARM.n; arm.src[0] = kn >= .5 ? 'armN' : 'armD'; arm.src[1] = (k % ARM.cols) * ARM.fw; arm.src[2] = Math.floor(k / ARM.cols) * ARM.fh; }
        for (const s of swaps) s.src[0] = kn >= .5 ? s.night : s.day;
        if (sky) {
          ctx.drawImage(images.skyD, 0, 0, W, H);
          if (kn) { ctx.save(); ctx.globalAlpha = kn; ctx.drawImage(images.skyN, 0, 0, W, H); ctx.restore(); }
        }
        ctx.drawImage(images.g0, 0, 0, W, H);
        ctx.imageSmoothingQuality = sm;
      },
      high(t) {
        const kn = kNight(); if (!kn || !night) return;
        ctx.save(); ctx.globalAlpha = kn * night.alpha; ctx.globalCompositeOperation = night.blend;
        ctx.drawImage(images[night.key], 0, 0, W, H); ctx.restore();
        // 剑光在夜层之后补画（交付说明：四剑在 207 之后）；有人站在剑前挡住剑光时不补，免得光盖到人身上
        const actors = window.world ? [world.player, ...(world.followers || []), ...(world.actors || [])] : [];
        if (arm) { const l = arm.l, blocked = actors.some(a => a && a.y > l.sy && a.x > l.x - 30 && a.x < l.x + l.w + 30 && a.y - 150 * VIEW < l.y + l.h);
          if (!blocked) { ctx.save(); ctx.globalAlpha = kn; ctx.drawImage(images[arm.src[0]], arm.src[1], arm.src[2], ARM.fw, ARM.fh, l.x, l.y, l.w, l.h); ctx.restore(); } }
        for (const o of fxObjs) {
          const l = o.l, blocked = actors.some(a => a && a.y > l.sy && a.x > l.x - 30 && a.x < l.x + l.w + 30 && a.y - 150 * VIEW < l.y + l.h);
          if (blocked) continue;
          ctx.save(); ctx.globalAlpha = kn; ctx.drawImage(images[o.src[0]], o.src[1], o.src[2], o.src[3], o.src[4], l.x, l.y, l.w, l.h); ctx.restore();
        }
      }
    };
    for (const k in imgs) delete imgs[k];
    const b = { version: 2, mapId: ID, name: '四象剑坪', w: W, h: H, x0: 0, y0: 0, ground: 'mini', night: null, glow: null, objects, remove: [], fx: [{ plane: 'r871' }], mode: 'replace', images, r871 };
    live = { b, images };
    return b;
  }
  try { window.R846Memory && R846Memory.onLeave(name => { if (name !== ID) release(); }); } catch (e) {}
  // 与星湖共用 window.R871 接口（r779_maps.js 只认 R871/R872）：认领 tj_yj_c，其余转给星湖
  const prev = window.R871;
  window.R871SX = { claims: id => id === ID, pack, ROOT, release };
  window.R871 = {
    claims: id => id === ID || !!(prev && prev.claims && prev.claims(id)),
    pack: id => id === ID ? pack(id) : prev.pack(id),
    ROOT: prev && prev.ROOT, release: () => { release(); prev && prev.release && prev.release(); },
    applyPass: prev && prev.applyPass, xinghu: prev, sixiang: window.R871SX
  };
})();
