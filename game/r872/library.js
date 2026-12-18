// ================= R872 · 藏经阁一层「听瀑玉阁」（Codex R872 交付，按 211 拼接数据现场拼装）=================
// 只有网址带 ?lib872 才启用；默认仍是最早原版一层（CXB2）——作者还没批准替换。
// 拼法：地面（001 白玉方砖 + 002 浅青砖道）单独一层，读 FLOOR 里的地块文件，之后 Codex 换新地砖只要换文件/改 FLOOR；
//       护墙、窗景、窗框、壁柱、楣梁、楼梯、靠墙柜按图号顺序画在人后；宫灯、案台、长凳、八座书架按 foot_y 和人物一起排；南栏最后画。
// 动画：043 飞瀑（两扇圆窗）、050 千篇阵，24fps，序号 = (floor(秒×24)+phase) % 24。
// 清晰：离屏按 2 倍画（素材都是显示尺寸的 2～3 倍），地图倍率仍是 tj_fix 的 1:1，不放大。
// 通行：213 的 32 像素格（与原版同为 48×40），出入口与上楼触发区沿用原版。
(function () {
  const ID = 'tj_library';
  if (!/[?&]lib872\b/.test(location.search)) return;
  if (typeof TMAPS === 'undefined' || !TMAPS[ID] || !window.R779Maps) return;
  const ROOT = 'r872/tj_library/制作/';   // 素材根目录（换版本改这里）
  const DATA = '06_拼接与通行/211_拼接数据.json', PASS = '06_拼接与通行/213_通行数据.json';
  // 地面地块：默认读 211 里的 001/002；Codex 重画地面后，把新文件放进 01_地块/ 并在这里写上，例如 { '001': '01_地块/001_新地面.png' }
  const FLOOR = {};
  const VER = '?v=872a';
  const url = f => encodeURI(ROOT + f) + VER;
  const K = 2;
  if (!R779Maps.ids.includes(ID)) R779Maps.ids.push(ID);   // r779 把一层从新美术名单里拿掉了，开关打开时放回来（只走下面的 pack）

  const P = ([x, y]) => [x / 64 - .5, y / 64 - .8];
  let pass = null;
  const D = TMAPS[ID];
  function applyPass() {
    if (!pass) return; const B = D.baked;
    if (B.cols !== pass.cols || B.rows !== pass.rows || B.cs !== pass.cs) { console.warn('R872 通行格尺寸不符'); return; }
    B.blocked = pass.blocked;
    const T = world && world.mapName === ID && world.map && world.map.T;
    if (T && T.block) for (let r = 0; r < pass.rows; r++) for (let c = 0; c < pass.cols; c++) T.block[r][c] = pass.blocked.charCodeAt(r * pass.cols + c) === 49 ? 1 : 0;
    // 两处调查点跟着新家具走：抄经长案 → 西窗抄经案前，守阁桌 → 东窗香案前（新图里没有守阁弟子趴睡的桌子）
    const pt = pass.points || {};
    for (const n of D.npcs || []) {
      if (n.name === '抄经长案' && pt.desk) [n.c, n.r] = P(pt.desk);
      if (n.name === '守阁桌' && pt.incense) [n.c, n.r] = P(pt.incense);
    }
    // R426 摸索点原来挂在旧书架上：挪到新书架前（梅枝与朱匣 / 翠竹与黄卷），一亮一暗照旧
    const sp = window.R426 && R426.SP && R426.SP[ID];
    if (sp) { const at = [[350, 752], [1190, 951]]; sp.forEach((q, i) => { if (!at[i]) return; [q.x, q.y] = at[i]; q.w = 460; q.h = 160; });
      for (const n of D.npcs || []) if (n.r426) [n.c, n.r] = P([n.r426.x, n.r426.y]); }
    // 已经在图里的话，人物/调查点跟着挪
    if (world && world.mapName === ID) for (const a of world.actors || []) if (a.npc && (a.npc.r426 || a.npc.name === '抄经长案' || a.npc.name === '守阁桌')) { a.x = (a.npc.c + .5) * 64; a.y = (a.npc.r + .8) * 64; if (a.home) a.home = [a.x, a.y]; }
    sideFix();
  }
  // 竹林侧廊进一层：tj_fix 的 (1376,1120) 在新图里是书架，改用 213 的侧廊落点 (1312,1164)
  function sideFix() { try { const at = pass && pass.points && pass.points.side; if (!at) return; for (const e of [].concat(TMAPS.tj_scripture.exits || [], TMAPS.tj_scripture.doors || [])) if (e && e.to === ID && /侧廊/.test(e.label || '')) e.at = P(at); } catch (e) {} }
  { const o = tileSetMap; tileSetMap = function (name) { if (name === 'tj_scripture') sideFix(); if (name === ID) { const r = o.apply(this, arguments); applyPass(); return r; } return o.apply(this, arguments); }; for (const k of Object.keys(o)) try { tileSetMap[k] = o[k]; } catch (e) {} }
  const passReady = fetch(url(PASS)).then(r => r.ok ? r.json() : null).then(j => { pass = j; applyPass(); }).catch(() => {});

  const loadImg = f => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(Error('R872 缺图 ' + f)); im.src = url(f); });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  function put(c, p, im, ox, oy) {   // 画一件（含横铺 repeat、flipX），c 已按 K 缩放、原点在 (ox,oy)
    const rep = p.repeat || { cols: 1, rows: 1, dx: 0, dy: 0 };
    for (let j = 0; j < rep.rows; j++) for (let i = 0; i < rep.cols; i++) {
      const x = p.x + i * rep.dx - ox, y = p.y + j * rep.dy - oy;
      c.save(); c.setTransform(K, 0, 0, K, 0, 0); c.translate(x, y); if (p.flipX) { c.translate(p.w, 0); c.scale(-1, 1); }
      c.drawImage(im, 0, 0, p.w, p.h); c.restore();
    }
  }

  let live = null;
  function release() { if (!live) return; for (const k in live.images) { const c = live.images[k]; if (c instanceof HTMLCanvasElement) c.width = c.height = 0; } live = null; }

  async function pack(id) {
    if (live) return live.b;
    await passReady; applyPass();
    const J = await (await fetch(url(DATA))).json();
    const W = J.w, H = J.h;
    if (W !== D.baked.w || H !== D.baked.h) throw Error('R872 尺寸不符');
    const fileOf = {}; for (const a of J.assets) fileOf[a.id] = Object.assign({}, a, FLOOR[a.id] ? { file: FLOOR[a.id] } : {});
    const imgs = {}, frames = {};
    const need = new Set(J.placements.map(p => p.id));
    await Promise.all([...need].map(async i => {
      const a = fileOf[i];
      if (a.frames) { frames[i] = await Promise.all(Array.from({ length: a.frames }, (_, k) => loadImg(a.file.replace('{frame}', String(a.first + k).padStart(a.frameDigits || 3, '0'))))); }
      else imgs[i] = await loadImg(a.file);
    }));
    const images = {}, plan = [], objects = [], fronts = [];
    // 先分段：地面一段（单独一层）→ 墙/窗段与动画段交替 → 物件、前景
    const segs = [];
    for (const p of J.placements) {
      if (p.layer === 'base') { const L = segs[segs.length - 1]; if (L && L.floor) L.ls.push(p); else segs.push({ floor: true, ls: [p] }); continue; }
      if (p.layer === 'wallFx' || p.layer === 'floorFx') { segs.push({ fx: p }); continue; }
      if (p.layer === 'wall' || p.layer === 'flat') { const L = segs[segs.length - 1]; if (L && L.ls && !L.floor) L.ls.push(p); else segs.push({ ls: [p] }); continue; }
      const cv = canvas(p.w * K, p.h * K); put(cv.getContext('2d'), p, imgs[p.id], p.x, p.y);
      const key = 'o' + p.n; images[key] = cv;
      const o = { id: 'r872', uid: 'r872_' + p.n, x: p.x, y: p.y, w: p.w, h: p.h, sy: p.layer === 'front' ? 1e7 + +p.n : p.foot_y - .01, flat: false, src: [key, 0, 0, cv.width, cv.height] };
      (p.layer === 'front' ? fronts : objects).push(o);
    }
    let n = 0;
    for (const s of segs) {
      if (s.fx) { plan.push({ fx: s.fx }); continue; }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of s.ls) { const r = p.repeat || { cols: 1, rows: 1, dx: 0, dy: 0 }; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + (r.cols - 1) * r.dx + p.w); y1 = Math.max(y1, p.y + (r.rows - 1) * r.dy + p.h); }
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
      const cv = canvas((x1 - x0) * K, (y1 - y0) * K), c = cv.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      for (const p of s.ls) put(c, p, imgs[p.id], x0, y0);
      const key = s.floor ? 'floor' : 's' + (n++); images[key] = cv; plan.push({ still: key, x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    objects.push(...fronts);
    { const mc = canvas(W, H), m = mc.getContext('2d'); for (const p of plan) if (p.still) m.drawImage(images[p.still], p.x, p.y, p.w, p.h); images.mini = mc; }   // 1 倍底图：旧代码按地图原尺寸读
    const night = () => { const d = window.TOD && TOD(); return (S.flags && S.flags.lib_ch1) || d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0; };
    const LAMPS = J.placements.filter(p => p.id === '015').map(p => [p.x + p.w / 2, p.y + p.h * .3]);
    const r871 = {   // r779_maps.js 认 b.r871 这个接口（ground/high）
      K, plan,
      ground(t) {
        const sm = ctx.imageSmoothingQuality; ctx.imageSmoothingQuality = 'high';
        for (const p of plan) {
          if (p.still) { ctx.drawImage(images[p.still], p.x, p.y, p.w, p.h); continue; }
          const f = p.fx, fr = frames[f.id]; if (!fr) continue;
          const k = (Math.floor(t * (f.fps || 24)) + (f.phase || 0)) % fr.length;
          ctx.drawImage(fr[k], f.x, f.y, f.w, f.h);
        }
        ctx.imageSmoothingQuality = sm;
      },
      high(t) {   // 夜里：浅月色（宁亮勿暗）+ 两盏宫灯暖光
        const k = night(); if (!k) return;
        ctx.save(); ctx.globalAlpha = k; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c3c9e6'; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'screen';
        for (const [x, y] of LAMPS) { const g = ctx.createRadialGradient(x, y, 6, x, y, 230); g.addColorStop(0, 'rgba(255,214,150,.42)'); g.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 230, y - 230, 460, 460); }
        ctx.restore();
      }
    };
    const b = { version: 2, mapId: ID, name: '听瀑玉阁', w: W, h: H, x0: 0, y0: 0, ground: 'mini', night: null, glow: null, objects, remove: [], fx: [{ plane: 'r872' }], mode: 'replace', images, r871 };
    live = { b, images };
    return b;
  }
  try { window.R846Memory && R846Memory.onLeave(name => { if (name !== ID) release(); }); } catch (e) {}
  window.R872 = { claims: id => id === ID, pack, ROOT, FLOOR, release };
})();
