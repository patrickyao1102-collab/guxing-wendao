// ================= R933 · 外门生活区七张新图接入（作者 12-20 07:44「食堂 药圃 弟子卧室 新做的 接入啊」）=================
// Codex R933 从 R777 第 49–54 轮定稿导出的净底分层：膳堂外院 / 膳堂内堂（第 51 轮）、灵药园与灵泉（日 54 / 夜 53，十畦 + 水渠石桥）、
// 东西院四间卧室（第 49 轮收紧，944×688 / 1184×736，第 51 轮木地面）。
// · 底图：r1219life/<key>D/N.webp 已换成 R933「游戏尺寸」版（原图备份在 _backup_生活区R933前/）。
// · 通行：直接用 R933 layout.json 的 world.grid（32 格，0 可走 1 封）；出口、落点照 R933 坐标说明。
// · 摆设：R933 定稿摆放件（已带阴影和日夜色调）按底边和人物一起排前后。
//     膳堂外院 / 内堂：桌凳、餐食这些「life」类仍由 r1219life 的活动桌凳逻辑画（会随时辰坐人），只补画 R933 另拆出的物件、灯串、地垫。
//     灵药园 / 四间卧室：布局变了，旧版道具全部不画，改画 R933 摆放件；路过的人只留站在可走格上的。
// · 有名字的人（排班表）：卧室按新旧尺寸等比挪，落在不可走的格子上就挪到最近的可走格。
// 回退：网址加 ?r933off。
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('r933off')) return;
  const META = window.L933_META; if (!META || typeof TMAPS === 'undefined') return;
  const ROOT = 'r1229life/', V = '?v=6', CS = 32, P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const KEEP_COMPOSE_PROPS = { tj_life_yard: 1, tj_life_hall: 1 };
  const IM = {};
  const img = f => { let o = IM[f]; if (!o) { o = IM[f] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = ROOT + f + V; } return o.ok ? o.im : null; };
  // ---- 地图表改成新图 ----
  function patch(id) {
    const T = TMAPS[id], m = META[id]; if (!T || !m || !T.baked) return;
    const b = T.baked; b.w = m.w; b.h = m.h; b.cols = m.cols; b.rows = m.rows; b.blocked = m.blocked;
    // 出口（格子）+ 落点：落点沿用原表里同一去向的 at（去弟子院的落点在弟子院那边，不变）
    const old = T.exits || [];
    T.exits = m.exits.map(e => { const o = old.find(x => x.to === e.to) || {}; return Object.assign({}, o, { x: Math.floor(e.x / CS), y: Math.floor(e.y / CS), w: Math.max(1, Math.ceil(e.w / CS)), h: Math.max(1, Math.ceil(e.h / CS)), to: e.to, label: e.label || o.label }); });
    const od = T.doors || [];
    T.doors = m.doors.map(d => { const o = od.find(x => x.to === d.to) || {}; return Object.assign({}, o, { x: d.x, y: d.y, rw: d.rw, rh: d.rh, to: d.to, label: d.label || o.label }); });
    const a0 = m.arrive[Object.keys(m.arrive)[0]]; if (a0) T.start = P(a0[0], a0[1]);
    T.r933 = true;
  }
  // 别的图进这七张图时的落点（门 / 出口的 at）
  function retargetIn() {
    for (const from in TMAPS) { const T = TMAPS[from]; if (!T) continue;
      for (const list of [T.exits || [], T.doors || []]) for (const d of list) { const m = d && META[d.to]; if (!m) continue; const a = m.arrive[from]; if (a) { d.at = P(a[0], a[1]); d.face = a[2]; } } }
  }
  // 作者 12-20 08:11：弟子院「广角太小、看得头晕，地面和建筑跟人物不成比例」→ 公共区镜头拉远（人物屏幕大小不变，地图缩小；同四象剑坪的做法，集市也是 0.6）
  const ZOOM = { tj_life_court: .66, tj_life_yard: .68, tj_life_garden: .68, tj_life_hall: 1.1, tj_life_e1: 1.1, tj_life_e3: 1.215, tj_life_w1: 1.1, tj_life_w2: 1.215 };   // 12-24 作者：弟子房拉大、两边的黑边不要那么多 → 甲一、乙一底图左右拉长一间，甲三、乙二镜头推近到占满屏幕
  //   // 12-23 作者：药圃这类图「适当拉进广角，只拉近一点点」→ 七张图都近一成
  const setZoom = () => { try { for (const k in ZOOM) MAP_ZOOM[k] = ZOOM[k]; } catch (e) {} };
  setZoom(); setTimeout(setZoom, 0); setTimeout(setZoom, 2000);
  for (const id in META) patch(id);
  retargetIn();
  // ---- 可走格 ----
  const walk = (id, x, y) => { const m = META[id]; const c = Math.floor(x / CS), r = Math.floor(y / CS); return c >= 0 && r >= 0 && c < m.cols && r < m.rows && m.blocked.charCodeAt(r * m.cols + c) === 48; };
  function nearest(id, x, y) {
    if (walk(id, x, y)) return [x, y];
    for (let d = CS; d < 700; d += CS / 2) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d;
      if (walk(id, X, Y) && walk(id, X, Y - 20)) return [X, Y]; }
    return [x, y];
  }
  // 卧室：旧版 1280×864 / 1536×928 → 新尺寸；旧坐标等比换算
  const sx = id => { const m = META[id]; return /_(e|w)\d$/.test(id) ? m.w / m.old[0] : 1; }, sy = id => { const m = META[id]; return /_(e|w)\d$/.test(id) ? m.h / m.old[1] : 1; };
  // ---- 12-23 作者（药圃、膳堂）：物件太小没有探索欲望 → 桌凳、摊子、炭炉按脚底放大重摆 ----
  // META.zones：原图坐标 [命中框 x0,y0,x1,y1, 旧脚底 x,y, 新脚底 x,y, 倍数]。物件、坐在桌边的人、炉火热气、站在摊边的人一起挪；通行格已在 META.blocked 里换好
  const zoneOf = (id, x, y) => { const Z = META[id] && META[id].zones; if (Z) for (const z of Z) if (x >= z[0] && x <= z[2] && y >= z[1] && y <= z[3]) return z; return null; };
  const zp = (z, x, y) => [z[6] + (x - z[4]) * z[8], z[7] + (y - z[5]) * z[8]];
  // 没名字的路人、食客按叶孤星的身高画（他们画在物件层，全局身高表管不到，原来在膳堂外院只有叶孤星一半高）
  const SIT = ['bite', 'eat', 'talk', 'skewer', 'gossip', 'drink'], PET = ['kitten', 'dog', 'cat'];
  const crowd = () => { try { return window.HGT && HGT.sc ? HGT.sc(98.6) : 124 / VZ() / 98.56; } catch (e) { return 1; } };
  // 热气、火光是写死坐标的画法：先空跑一次取出它画在哪，再连同那一处一起放大
  let px = null; const G0 = { addColorStop() {} }, hitP = (x, y) => { if (!px) px = [x, y]; };
  const PROBE = new Proxy({}, { get: (o, k) => k === 'translate' || k === 'arc' || k === 'ellipse' || k === 'moveTo' || k === 'fillRect' ? (x, y) => { if (!(k === 'fillRect' && x === -1)) hitP(x, y); } : k === 'createRadialGradient' ? (x, y) => { if (x || y) hitP(x, y); return G0; } : /Gradient$/.test(String(k)) ? () => G0 : k === 'drawImage' ? (i, x, y) => hitP(x, y) : () => {}, set: () => true });
  const zfx = (id, fx) => !META[id].zones ? fx : fx.map(f => c => { px = null; try { f(PROBE); } catch (e) {} const z = px && zoneOf(id, px[0], Math.min(px[1] + 10, 1e5)) || px && zoneOf(id, px[0], px[1] + 75); if (!z) return f(c); c.save(); c.translate(z[6], z[7]); c.scale(z[8], z[8]); c.translate(-z[4], -z[5]); try { f(c); } finally { c.restore(); } });
  const NUDGE = { tj_life_garden: { he: [1290, 1150], shi: [1800, 1500], lu: [1700, 1505] } };   // 花圃加深、灵草罩变大后，站在花里的几位往外挪
  function fixActors() {
    const id = world.mapName; if (!META[id]) return;
    for (const a of world.actors || []) { if (!a.npc || !a.npc.l1219 || a.__r933) continue; a.__r933 = 1;
      let x = a.x * sx(id), y = a.y * sy(id); { const U = META[id].U, n = (NUDGE[id] || {})[a.npc.key], z = zoneOf(id, x / U, y / U); if (n) [x, y] = [n[0] * U, n[1] * U]; else if (z) { [x, y] = zp(z, x / U, y / U); x *= U; y *= U; } }
      if (!(a.npc.seat || a.npc.act === 'grillman')) [x, y] = nearest(id, x, y); a.x = x; a.y = y; if (a.x0 != null) { a.x0 = x; a.y0 = y; } }
  }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); try { if (META[name]) { fixActors(); preload(name); } } catch (e) {} return r; })(tileSetMap);
  setInterval(() => { try { fixActors(); } catch (e) {} }, 500);   // 换时辰重排人之后再挪一次
  function preload(id) { const m = META[id]; for (const t of ['D', 'N']) for (const L of m.layers[t]) img(m.key + '/' + t + '/' + L[0]); }
  // ---- 给 r1219life 用：换道具清单 ----
  // C = compose() 的结果；返回改过的。新摆放件 k:'L'，x/y 用原图底边中点（r1219life 再乘 U 排前后）
  function mix(id, C, night) {
    const m = META[id]; if (!m) return C;
    let items = C.items;
    // 12-20 R936：膳堂内外的桌凳餐食也换了新素材 → 旧道具一律不画，改画 R936 摆放件；膳堂里坐着吃饭的人照旧（位置和旧桌一致）
    if (KEEP_COMPOSE_PROPS[id]) items = items.filter(it => it.k !== 'p');
    else items = items.filter(it => it.k !== 'p' && !(it.k === 'a' && !walk(id, it.x * m.U * sx(id), it.y * m.U * sy(id))))
      .map(it => it.k === 'a' && sx(id) !== 1 ? Object.assign({}, it, { x: it.x * sx(id), y: it.y * sy(id) }) : it);
    { const s = crowd(); items = items.map(it => { if (it.k !== 'a') return it; const z = zoneOf(id, it.x, it.y), p = z ? zp(z, it.x, it.y) : [it.x, it.y]; return Object.assign({}, it, { x: p[0], y: p[1], h: it.h * (PET.includes(it.id) ? Math.min(s, 1.4) : SIT.includes(it.id) ? s * .9 : s) }); }); }
    const t = night ? 'N' : 'D';
    for (const L of m.layers[t]) { const [f, type, left, top, w, h, bx, by] = L;
      const yb = type === 'light' || type === 'rug' ? -1e5 : (by || top + h);
      const z = type === 'object' || type === 'life' ? zoneOf(id, bx || left + w / 2, by || top + h) : null;
      if (z) { const [l2, t2] = zp(z, left, top), [x2, y2] = zp(z, bx || left + w / 2, by || top + h); items.push({ k: 'L', f: m.key + '/' + t + '/' + f, left: l2, top: t2, w: w * z[8], h: h * z[8], x: x2, y: y2, sy: y2 }); continue; }
      items.push({ k: 'L', f: m.key + '/' + t + '/' + f, left, top, w, h, x: bx || left + w / 2, y: yb < 0 ? top + h : yb, sy: yb }); }
    return { items, fx: KEEP_COMPOSE_PROPS[id] ? zfx(id, C.fx) : [] };
  }
  function draw(c, it, U, ox) { const im = img(it.f); if (!im) return; c.drawImage(im, it.left * U + (ox || 0), it.top * U, it.w * U, it.h * U); }
  // 12-23 底图换成 1.5–2 倍清晰版：画的时候按地图大小缩（引擎认 __gs / __pw / __ph）
  if (typeof bakedGround === 'function') bakedGround = (o => function (T, def) { const g = o.apply(this, arguments); try { const m = g && !g.__gs && !g.__pv && META[world.mapName]; if (m && def.baked.ground === 'l1219_' + world.mapName && g.naturalWidth && g.naturalWidth !== m.w) { g.__gs = g.naturalWidth / m.w; g.__pw = m.w; g.__ph = m.h; } } catch (e) {} return g; })(bakedGround);
  // 1223：外门弟子院（枢纽大图）不走 mix，院里没名字的弟子一直只有叶孤星六成高 → 用同一把尺
  const grow = items => { const s = crowd(); return items.map(it => it.k !== 'a' ? it : Object.assign({}, it, { h: it.h * (PET.includes(it.id) ? Math.min(s, 1.4) : SIT.includes(it.id) ? s * .9 : s) })); };
  window.L933 = { META, mix, grow, draw, on: id => !!META[id], walk, nearest };
})();
