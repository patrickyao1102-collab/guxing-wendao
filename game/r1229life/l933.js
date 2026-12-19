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
  const ROOT = 'r1229life/', V = '?v=2', CS = 32, P = (x, y) => [x / 64 - .5, y / 64 - .8];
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
  const ZOOM = { tj_life_court: .6, tj_life_yard: .62, tj_life_garden: .62 };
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
  function fixActors() {
    const id = world.mapName; if (!META[id]) return;
    for (const a of world.actors || []) { if (!a.npc || !a.npc.l1219 || a.__r933) continue; a.__r933 = 1;
      let x = a.x * sx(id), y = a.y * sy(id); [x, y] = nearest(id, x, y); a.x = x; a.y = y; if (a.x0 != null) { a.x0 = x; a.y0 = y; } }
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
    const t = night ? 'N' : 'D';
    for (const L of m.layers[t]) { const [f, type, left, top, w, h, bx, by] = L;
      const yb = type === 'light' || type === 'rug' ? -1e5 : (by || top + h);
      items.push({ k: 'L', f: m.key + '/' + t + '/' + f, left, top, w, h, x: bx || left + w / 2, y: yb < 0 ? top + h : yb, sy: yb }); }
    return { items, fx: KEEP_COMPOSE_PROPS[id] ? C.fx : [] };
  }
  function draw(c, it, U, ox) { const im = img(it.f); if (!im) return; c.drawImage(im, it.left * U + (ox || 0), it.top * U, it.w * U, it.h * U); }
  window.L933 = { META, mix, draw, on: id => !!META[id], walk, nearest };
})();
