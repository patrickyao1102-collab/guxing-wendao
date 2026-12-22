// ================= R871 · 星湖 tj_yj_b 新版（Codex R871 交付，按 301 布局现场拼装）=================
// 拼法：地块按 repeat 平铺 + 遮罩（201–204），独立物件逐件摆放；没有用整张概念图剪切。
// 水效 101–109：同一时钟 24fps，k = (floor(秒×24) + phase) % 帧数，各实例保留相位差；白天湖面也动。
// 夜里：加 107 月影、108 星点（夜层），最后 207 正片叠底、208 滤色收光；不再叠旧夜幕/旧水光/旧前景。
// 遮挡：有 sy 的物件与人物按脚底 y 排序；sy 为空、但压在前面某个 sy 物件上的花草，跟着那件物件一起排。
// 通行：r544_data.js 的 B 段 + 304 建议（亭心放开 7 格、柱脚封 23 格），出入口和触发照旧。
// 网址加 ?xh871off 回 R777 旧版。素材根目录 ROOT 是变量：Codex 出 制作_v2/ 后，把 v2 拷进来并改 ROOT 即可。
(function () {
  const ID = 'tj_yj_b';
  if (new URLSearchParams(location.search).has('xh871off')) return;
  if (typeof TMAPS === 'undefined' || !TMAPS[ID]) return;
  const ROOT = 'r871/tj_yj_b/定稿2/';   // 12-19 晚 换 Codex「拼接修正」：湖面=水地块 002/003 平铺+遮罩 202/203，护岸=400–424 重复短段件，211 改为小张水影、新增 217 浅滩柔光；整张旧 211 水岸投影不再用。上一版 定稿/ 留到验收后再删
  const LAYOUT = '08_拼接与核对/301_星湖布局.json', PASS = '08_拼接与核对/304_亭区通行建议与验路.json';
  const VER = '?v=871c';
  const url = f => encodeURI(ROOT + f) + VER;
  const isFx = id => id >= 101 && id <= 199;
  const NIGHT_IDS = new Set([207, 208]);
  const SKY_NIGHT = 'rgb(84,106,196)';   // 12-19 夜里云海压色（Codex 补出星湖夜云海地块后改成换图）

  // ---- 12-19 人物与建筑比例：作者「人和建筑比例不协调，星亭/栏杆/灯/巨剑太大、人太小」。以后山崖顶为准实测（报告：_claude_tmp/智能体_1219/星湖剑坪比例/报告.md）：
  //      同一个叶孤星，本图的栏杆/宫灯/台阶/地砖相对人物比后山大约 VIEW 倍 → 人物相对地图放大 VIEW 倍。
  // 做法：人物屏幕大小不变（和全游戏统一的约 112 像素），本图镜头拉远 VIEW 倍（MAP_ZOOM = 后山倍率 ÷ VIEW）→ AZ（人物相对地图倍数）×VIEW，走速按 AZ 自动换算、屏幕上一样快。
  //      地图缩小后仍比屏幕大（1894×1066 × 约 0.8 > 1280×720），镜头照常跟人滚动，不露黑边；底图 2 倍素材在屏幕上约 2.5 倍像素，更清楚。
  //      世界坐标一律不动：拼接、通行格、遮挡 sy、出入口、触发、落点、水效/剑光位置、小地图都照旧，所以功能不受影响。
  const VIEW = 1.3;
  const setView = () => { try { MAP_ZOOM[ID] = +((MAP_ZOOM.tj_houshan || .9) / VIEW).toFixed(4); } catch (e) {} };
  setView(); setTimeout(setView, 0); setTimeout(setView, 2000);

  // ---- 通行：304 建议格 ----
  let pass = null;
  const applyPass = () => {
    if (!pass) return; const def = TMAPS[ID];
    if (!def.baked || def.baked.cols !== pass.cols || def.baked.rows !== pass.rows || pass.proposed.length !== def.baked.blocked.length) return;
    def.baked.blocked = pass.proposed;
    const T = world && world.mapName === ID && world.map && world.map.T;
    if (T && T.block) for (let r = 0; r < pass.rows; r++) for (let c = 0; c < pass.cols; c++) T.block[r][c] = pass.proposed.charCodeAt(r * pass.cols + c) === 49 ? 1 : 0;
  };
  const passReady = fetch(url(PASS)).then(r => r.ok ? r.json() : null).then(j => { pass = j; applyPass(); }).catch(() => {});

  const loadImg = f => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(Error('R871 缺图 ' + f)); im.src = url(f); });

  // 一层在局部坐标下的外框（含 shear）
  const box = l => { const s = l.shear || 0, dy0 = Math.min(0, s * l.w), dy1 = Math.max(0, s * l.w); return { x: l.x, y: l.y + dy0, w: l.w, h: l.h + dy1 - dy0 }; };
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  // 按说明的变换画一件：移到 (x,y)；flip 先右移 w 再镜像；shear：y′ = y + shear×x
  function place(c, l, im, K, ox, oy) {
    c.save(); c.setTransform(K, 0, 0, K, -ox * K, -oy * K);
    c.translate(l.x, l.y); if (l.flip) { c.translate(l.w, 0); c.scale(-1, 1); }
    if (l.shear) c.transform(1, l.shear, 0, 1, 0, 0);
    c.globalAlpha = l.alpha == null ? 1 : l.alpha; c.globalCompositeOperation = l.blend || 'source-over';
    c.drawImage(im, 0, 0, l.w, l.h); c.restore();
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  let live = null;   // 当前拼好的包（离图即释放）
  function release() { if (!live) return; for (const k in live.images) { const c = live.images[k]; if (c instanceof HTMLCanvasElement) c.width = c.height = 0; } live = null; }

  async function pack(id) {
    if (id !== ID) throw Error('R871 只管星湖');
    if (live) return live.b;
    await passReady; applyPass();
    const L = await (await fetch(url(LAYOUT))).json();
    // 12-23 作者「旗子太小」同查：望月宫灯原来只有人的 八成高，按脚点放大到比人高一头（和后山崖顶、演武广场的灯一致）
    for (const l of L.layers) if (l.id === 35) { const k = 1.5, w = l.w * k, h = l.h * k; l.x -= (w - l.w) / 2; l.y -= h - l.h; l.w = w; l.h = h; }
    const D = TMAPS[ID], W = L.width, H = L.height;
    if (W !== D.baked.w || H !== D.baked.h) throw Error('R871 尺寸不符');
    const mobile = window.R846Memory && R846Memory.mobile;
    const K = mobile ? 1.5 : 2;   // 离屏倍率：电脑 2 倍（=预览画布），手机 1.5 倍省内存
    const A = L.assets, layers = L.layers;
    const fileOf = id => (A[id] || A[String(id)] || {}).file;
    // 需要的图（静态件、遮罩、水效图集；207/208 夜层；不载 209 核对图、024 备用件、212–216 可选亭）
    const need = new Set();
    for (const l of layers) { need.add(l.id); if (l.mask) need.add(l.mask); }
    const imgs = {};
    const getImg = async id => { if (!imgs[id]) { const f = fileOf(id); if (!f) throw Error('R871 布局缺素材 ' + id); imgs[id] = await loadImg(f); } return imgs[id]; };
    // 遮罩一张 3788×2132，用完即丢；其余先并行载
    const masks = new Set(layers.filter(l => l.mask).map(l => l.mask));
    await Promise.all([...need].filter(i => !masks.has(i)).map(getImg));

    // ---- 分段：地面静态段 / 水效段 交替；第一个 sy 物件之后进入物件段 ----
    const firstSy = layers.findIndex(l => l.sy != null);
    const segs = [];   // {kind:'still'|'fx', ls:[]}
    const objs = [], late = [];
    const sobs = [];   // 已出现的 sy 物件（判断后面无 sy 的花草压在谁身上）
    let nightLayers = [], sky = null;
    // R874 星阙旗：撤下旧 032 剑幡这两处实例，换成 24fps 新旗（r874/xingque.js）
    const XQ = window.R874 ? R874.drops(ID) : new Set();
    layers.forEach((l, i) => {
      if (window.R871_DROP && R871_DROP.has(l.inst)) return;   // R910（12-19 作者「这个阶梯取消」）：拼接件按 inst 撤下，表在 r1219npc/yjb_gate.js
      if (l.id === 32 && XQ.has(l.inst)) return;
      if (NIGHT_IDS.has(l.id)) { nightLayers.push(l); return; }
      if (i === 0 && l.id === 4 && l.repeat && !l.mask) { sky = l; return; }   // 云海底层不烘进地面：运行时平铺，夜里单独压成月下蓝（见 ground）
      if (firstSy < 0 || i < firstSy) {
        const kind = isFx(l.id) ? 'fx' : 'still', last = segs[segs.length - 1];
        if (last && last.kind === kind) last.ls.push(l); else segs.push({ kind, ls: [l] });
        return;
      }
      if (l.sy != null) { const o = { l, sy: l.sy, i }; objs.push(o); sobs.push(o); return; }
      // sy 为空：盖在前面哪件 sy 物件上，就跟那件一起排（表中次序靠 i 微调）；否则平铺进地面最上层
      const bb = box(l); let host = null;
      for (const o of sobs) if (hit(bb, box(o.l)) && (!host || o.sy > host.sy)) host = o;
      if (host) objs.push({ l, sy: host.sy + 1e-4 * (i - host.i), i }); else if (isFx(l.id)) objs.push({ l, sy: -1e9 + i, i, flat: true }); else late.push(l);
    });
    if (late.length) segs.push({ kind: 'still', ls: late, late: true });

    const images = {}; const plan = [];
    let n = 0;
    for (const s of segs) {
      if (s.kind === 'fx') { plan.push({ fx: s.ls }); continue; }
      // 静态段外框：第一段铺满全图，其余按内容外框裁
      let bx;
      if (s === segs[0] || s.ls.some(l => l.repeat || l.w >= W)) bx = { x: 0, y: 0, w: W, h: H };
      else { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const l of s.ls) { const b = box(l); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
        x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1)); bx = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
      const cv = canvas(bx.w * K, bx.h * K), c = cv.getContext('2d');
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      for (const l of s.ls) {
        if (l.repeat) {   // 以 (0,0) 为锚按 w×h 循环铺满；有遮罩则用遮罩 Alpha 做 destination-in
          const im = await getImg(l.id), tmp = canvas(W * K, H * K), t = tmp.getContext('2d');
          const tw = l.w * K, th = l.h * K;
          for (let y = 0; y < H * K; y += th) for (let x = 0; x < W * K; x += tw) t.drawImage(im, x, y, tw, th);
          if (l.mask) { const m = await getImg(l.mask); t.globalCompositeOperation = 'destination-in'; t.drawImage(m, 0, 0, W * K, H * K); delete imgs[l.mask]; }
          c.save(); c.globalAlpha = l.alpha == null ? 1 : l.alpha; c.globalCompositeOperation = l.blend || 'source-over';
          c.drawImage(tmp, -bx.x * K, -bx.y * K); c.restore(); tmp.width = tmp.height = 0;
        } else place(c, l, await getImg(l.id), K, bx.x, bx.y);
      }
      const key = 'g' + (n++); images[key] = cv; plan.push({ still: key, ...bx });
      await new Promise(r => setTimeout(r, 0));   // 让出主线程，进图动画不卡死
    }
    // 1 倍合成底图（小地图、人物取地面亮度等旧代码按地图原尺寸读它，必须与地图同尺寸）
    const drawSky = c => { if (!sky) return; const im = images.sky; if (!im) return; for (let y = 0; y < H; y += sky.h) for (let x = 0; x < W; x += sky.w) c.drawImage(im, x, y, sky.w, sky.h); };
    if (sky) images.sky = imgs[sky.id];
    { const mc = canvas(W, H), m = mc.getContext('2d'); drawSky(m); for (const p of plan) if (p.still) m.drawImage(images[p.still], p.x, p.y, p.w, p.h); images.mini = mc; }
    // 物件：每件单独一张小画布（含 shear/flip），2 倍清晰度
    const objects = objs.map((o, j) => {
      const l = o.l, b = box(l), cv = canvas(b.w * K, b.h * K);
      place(cv.getContext('2d'), Object.assign({}, l, { blend: 'source-over' }), imgs[l.id], K, b.x, b.y);
      const key = 'o' + j; images[key] = cv;
      return { id: 'r871', uid: 'r871_' + l.inst, x: b.x, y: b.y, w: b.w, h: b.h, sy: o.sy, flat: !!o.flat, src: [key, 0, 0, cv.width, cv.height] };
    });
    // 夜层 207/208 按全图尺寸存（1 倍即可，平滑色层）
    const night = [];
    for (const l of nightLayers) { const cv = canvas(W, H), c = cv.getContext('2d'); place(c, Object.assign({}, l, { alpha: 1, blend: 'source-over' }), imgs[l.id], 1, 0, 0); const key = 'n' + l.id; images[key] = cv; night.push({ key, blend: l.blend, alpha: l.alpha == null ? 1 : l.alpha }); }
    // 水效图集
    const sheet = {};
    for (const s of segs) if (s.kind === 'fx') for (const l of s.ls) { const a = A[l.id] || A[String(l.id)]; images['fx' + l.id] = imgs[l.id]; sheet[l.id] = a; }

    // R874 新旗：图集整张作贴图，按脚线 sy 与人物一起排序；每帧改取格
    let xq = [];
    if (window.R874 && XQ.size) { try { images.xq874 = await R874.sheet(); xq = R874.objects(ID, 'r874xh_'); for (const it of xq) objects.push(it.o); } catch (e) { console.warn(String(e)); } }
    const k24 = (l, t) => { const a = sheet[l.id]; return (Math.floor(t * 24) + (l.phase || 0)) % a.count; };
    const kNight = () => { const d = window.TOD && TOD(); return d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0; };
    function drawFx(l, t, kn) {
      if (l.night && !kn) return;
      const a = sheet[l.id], im = images['fx' + l.id]; if (!a || !im) return;
      const f = k24(l, t), sx = (f % a.cols) * a.fw, sy = Math.floor(f / a.cols) * a.fh;
      ctx.save(); ctx.globalAlpha *= (l.alpha == null ? 1 : l.alpha) * (l.night ? kn : 1); ctx.globalCompositeOperation = l.blend || a.blend || 'source-over';
      ctx.translate(l.x, l.y); if (l.flip) { ctx.translate(l.w, 0); ctx.scale(-1, 1); }
      ctx.drawImage(im, sx, sy, a.fw, a.fh, 0, 0, l.w, l.h); ctx.restore();
    }
    const r871 = {
      K, plan, night,
      mini(c) { drawSky(c); for (const p of plan) if (p.still) c.drawImage(images[p.still], p.x, p.y, p.w, p.h); },   // 12-23 大地图用的高清底图（画在传进来的画布上，世界坐标）
      ground(t) {
        const kn = kNight(), sm = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'high';
        // 12-19 开局夜景：云海只有白昼原画（白云蓝天），夜里整片压成和四象剑坪 008「月下远岫」接近的月下深蓝；只压云海这一层，地面/灯/水另有 207/208/107/108 夜层
        if (sky) { drawSky(ctx); if (kn) { ctx.save(); ctx.globalAlpha = kn; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = SKY_NIGHT; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
        if (xq.length) R874.tick(xq, t);
        for (const p of plan) {
          if (p.still) ctx.drawImage(images[p.still], p.x, p.y, p.w, p.h);
          else for (const l of p.fx) drawFx(l, t, kn);
        }
        ctx.imageSmoothingQuality = sm;
      },
      high(t) {
        const kn = kNight(); if (!kn) return;
        ctx.save();
        for (const n of night) { ctx.globalAlpha = kn * n.alpha; ctx.globalCompositeOperation = n.blend || 'source-over'; ctx.drawImage(images[n.key], 0, 0, W, H); }
        ctx.restore();
      }
    };
    for (const k in imgs) if (!images['fx' + k]) delete imgs[k];
    const b = { version: 2, mapId: ID, name: '星湖', w: W, h: H, x0: 0, y0: 0, ground: 'mini', night: null, glow: null, objects, remove: [], fx: [{ plane: 'r871' }], mode: 'replace', images, r871 };
    live = { b, images };
    return b;
  }
  // 离开星湖就释放拼好的大画布（手机内存）
  try { window.R846Memory && R846Memory.onLeave(name => { if (name !== ID) release(); }); } catch (e) {}
  window.R871 = { claims: id => id === ID, pack, ROOT, release, applyPass };
})();
