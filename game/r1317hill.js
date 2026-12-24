// ================= R1317 · 青阳后山（第七章以前）=================
// 12-25 查出来的：支线「东厢朝南」没办成，小荷请你「再帮一回」，要上青阳后山找百草轩掌柜；「迟了一刻的灯」遇上百草轩关了门，也得上后山找他拿钥匙。
//   可青阳镇去后山的口子要到第七章搭起避难营才开（正式版到不了第七章，就一直不开），这两条支线走到这一步都断在那里。
// 现在：掌柜人在山上的时候（铺子关着，或者正要去找他），青阳镇西北那个口子就开着；他回了铺子，口子收起来。
//   第七章以前那里还没有避难营：出口和地名只写「青阳后山」，「临时药棚」「确认百姓已撤离」两处先不出现，过图的题字没有「避难营」三个小字，插画用镇外那张岔路，原著摘句也不提第六、七章的事。
//   第七章去避难营起（fz ≥ 4）一切照旧。铺子关着的时候，屋里抓药、看病的两位也不在。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.qy_shelter || !TMAPS.qy_town || typeof tileSetMap !== 'function') return;
  const F = () => (S.flags = S.flags || {}), camp = () => (F().fz || 0) >= 4;
  const onHill = () => { const f = F(), q = (f.sq || {}).dx_east || {}; return !!f.dx_shut || (q.s === 1 && q.n === 6); };
  const M = TMAPS.qy_shelter, NAME = '青阳后山';
  const early = (o, k, s) => { let v = o[k]; Object.defineProperty(o, k, { configurable: true, enumerable: true, get: () => camp() ? v : s, set(x) { v = x; } }); };
  early(M, 'title', NAME);
  for (const e of TMAPS.qy_town.exits || []) if (e.to === 'qy_shelter') { const c0 = e.cond; e.cond = () => onHill() || !c0 || !!c0(); early(e, 'label', NAME); }
  for (const n of M.npcs || []) if (n.name === '确认百姓已撤离' || n.name === '临时药棚') { const c0 = n.cond; n.cond = () => camp() && (typeof c0 !== 'function' || !!c0()); }
  try { const G = GX_TIPS.novel, v = G.qy_shelter; Object.defineProperty(G, 'qy_shelter', { configurable: true, enumerable: true, get: () => camp() ? v : G.qy_town || [] }); } catch (e) {}

  // ---------- 过图：题字、插画 ----------
  const t0 = window.LOADING_TITLE_SRC; if (typeof t0 === 'function') window.LOADING_TITLE_SRC = Object.assign(function (m) { const r = t0.apply(this, arguments); return m === 'qy_shelter' && !camp() && /^r479\//.test(r || '') ? r.replace('qy_shelter.webp', 'qy_shelter0.webp') : r; }, t0);
  const a0 = window.LOADING_MAP_ART; if (typeof a0 === 'function') window.LOADING_MAP_ART = Object.assign(function (to, from) { return a0.call(this, to === 'qy_shelter' && !camp() ? 'qy_escape' : to, from); }, a0);
  let was = null; const gone = /^(来看病的老先生|抓药的娘子)$/;
  tileSetMap = (o => function (m) { const c = camp(); if (was !== null && was !== c) try { LOADING_TITLE_RESET(); } catch (e) {} was = c; const r = o.apply(this, arguments);
    try { if (m === 'qy_herb' && F().dx_shut) world.actors = world.actors.filter(a => !(a.npc && gone.test(a.npc.name || ''))); } catch (e) {}
    try { if (m === 'qy_town' && onHill() && !camp()) { if (window.LOADING_MAP_ART) LOADING_MAP_ART('qy_shelter'); if (window.LOADING_TITLE_SRC) new Image().src = LOADING_TITLE_SRC('qy_shelter', 'light'); } } catch (e) {}
    return r; })(tileSetMap);
  // 来历那段里说帐篷、灶火的半句，第七章以前也先不念（字是原来的，只是少念半句）
  const lore = () => { try { const D = R478.data, v = D && D.qy_shelter; if (!v || D.__r1317) return; const e = Object.assign({}, v, { k: 'qy_shelter0', text: String(v.text || '').replace('木屋帐篷挨在一处，水井灶火俱全，', '') });
    Object.defineProperty(D, '__r1317', { value: 1 }); Object.defineProperty(D, 'qy_shelter', { configurable: true, enumerable: true, get: () => camp() ? v : e }); } catch (e) {} };
  tileSetMap = (o => function () { lore(); return o.apply(this, arguments); })(tileSetMap);
  // ---------- 图上：两顶帐篷是第七章「搭起了一片临时营帐」那时候才有的 ----------
  // 新底图上帐篷底下那两块没画地面，用旁边的草地、泥地补了两张小贴片（nt1、nt2），先贴在地上，再不画帐篷
  const PT = [['nt1', 1282, 346, 332, 214], ['nt2', 1570, 636, 330, 232]], PI = {}, TENT = /^r28_qy_shelter_[12]$/;
  const need = () => { for (const [k] of PT) { if (!PI[k]) { PI[k] = new Image(); PI[k].src = 'r777/qy_shelter/' + k + '.webp?v=1'; } if (!PI[k].naturalWidth) try { IMG_GUARD.bump(PI[k]); } catch (e) {} } };
  const bare = () => !camp() && world.mapName === 'qy_shelter' && PT.every(([k]) => PI[k] && PI[k].complete && PI[k].naturalWidth);
  // 夜里那层光：两顶帐篷是亮着灯的。帐篷不在，那两团也压回夜色；第七章起换回原来那张
  const dim = () => { try { const b = R779Maps.get('qy_shelter'); if (!b || !b.images || !b.night) return;
    if (!camp() && !b.__r1317) { const old = {};
      for (const [f, rgb] of [[b.night, '34,72,165'], [b.glow, '0,0,0']]) { const g = f && b.images[f], w = g && (g.naturalWidth || g.width), h = g && (g.naturalHeight || g.height); if (!w) return;
        const c = document.createElement('canvas'), x = c.getContext('2d'), k = w / 2048; c.width = w; c.height = h; x.drawImage(g, 0, 0); old[f] = [g, c];
        for (const [cx, cy, rx, ry] of [[1490, 470, 210, 160], [1760, 765, 180, 150]]) { x.save(); x.scale(k * rx, k * ry); x.translate(cx / rx, cy / ry); const q = x.createRadialGradient(0, 0, .55, 0, 0, 1); q.addColorStop(0, 'rgba(' + rgb + ',1)'); q.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore(); } }
      for (const f in old) b.images[f] = old[f][1]; b.__r1317 = old; }
    else if (camp() && b.__r1317) { for (const f in b.__r1317) b.images[f] = b.__r1317[f][0]; b.__r1317 = null; } } catch (e) {} };
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (o => function () { if (world.mapName === 'qy_shelter') dim(); if (bare()) { const T = world.map && world.map.T, tent = b => !!(b && TENT.test(b.uid || ''));
      if (T && T.objs && T.objs.some(tent)) T.objs = T.objs.filter(b => !tent(b));   // 新图的物件由 r779 自己画，拦不住，直接从这一趟的物件里拿掉；下次进图会重新摆
      for (const [k, x, y, w, h] of PT) ctx.drawImage(PI[k], x, y, w, h); } return o.apply(this, arguments); })(tileAmbientLow);
  tileSetMap = (o => function (m) { if (!camp() && (m === 'qy_shelter' || (m === 'qy_town' && onHill()))) need(); return o.apply(this, arguments); })(tileSetMap);
  window.R1317 = { onHill, camp };
})();
