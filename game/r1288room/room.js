// ================= R1288 · 几间屋子重画接进游戏 =================
// 作者 12-24：「确实这几个不是拼接法，接着去重画，然后拼接」；二楼走廊「干脆把楼梯移掉，你就加个传送阵法，表示可以去一楼或者二楼不就好了」；
// 拍卖场「你要是能完美无缺的接得上也可以」。Codex R1098（玄元拍卖场、云来客栈二楼走廊）。
// 每间一张地面（地毯、墙上挂的、人走不到后面的家具连同灯光都已贴好）+ 一张单件拼图（人能走到后面的：椅子、灯架、柜台……按脚底前后遮挡）。
// 图进门才下，走远了放掉。挡路格照新图重排。原来的地图数据、旧图一张没动。关掉：网址加 ?r1288off
(() => {
  'use strict';
  if (window.R1288 || typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || new URLSearchParams(location.search).has('r1288off')) return;
  const DIR = 'r1288room/', V = '?v=1', P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // w/h 整张大小；p 单件：[拼图里 x, y, 宽, 高, 摆在 x, y, 脚底 y, 贴地]；x 另外几张小图；b 挡路格（8 像素一格，长度编码）；keep 原来地图上留着不动的东西（线索、凝霜剑）
  const ROOMS = {
    "xt_auction": {"w":1600,"h":1072,"keep":["ningshuang-lot"],"set":{"ningshuang-lot":{"sy":414.5,"x":727.5,"y":335}},"x":[],"p":[[901,0,46,79,945,337,414,0],[362,0,75,88,260,567,653,0],[362,0,75,88,335,567,653,0],[362,0,75,88,410,567,653,0],[439,0,75,88,485,567,653,0],[516,0,75,88,1040,567,653,0],[362,0,75,88,1115,567,653,0],[362,0,75,88,1190,567,653,0],[362,0,75,88,1265,567,653,0],[362,0,75,88,260,705,791,0],[362,0,75,88,335,705,791,0],[362,0,75,88,410,705,791,0],[593,0,75,88,485,705,791,0],[670,0,75,88,1040,705,791,0],[362,0,75,88,1115,705,791,0],[362,0,75,88,1190,705,791,0],[362,0,75,88,1265,705,791,0],[362,0,75,88,260,843,929,0],[362,0,75,88,335,843,929,0],[362,0,75,88,410,843,929,0],[747,0,75,88,485,843,929,0],[824,0,75,88,1040,843,929,0],[362,0,75,88,1115,843,929,0],[362,0,75,88,1190,843,929,0],[362,0,75,88,1265,843,929,0],[0,0,38,168,606,521,687,0],[0,0,38,168,956,521,687,0],[0,0,38,168,606,805,971,0],[0,0,38,168,956,805,971,0],[40,0,320,122,1170,921,1041,0]],"b":"0.6in.12.u.12.2l.13.u.13.2k.13.u.13.2j.14.u.14.2h.15.u.15.2g.15.u.2.8.w.2e.16.u.2.8.w.2d.17.u.2.8.x.2c.17.u.2.8.y.2a.18.u.2.8.y.29.3c.27.3e.3a.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.2s.b.1b.16.1b.c.15.b.1b.16.1b.c.y.4s.r.4u.p.4w.o.4x.m.4y.l.50.j.52.h.54.g.54.f.56.d.58.b.r.13.1m.13.r.a.r.13.1m.13.s.8.s.13.1m.13.s.7.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.5e.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.l.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.gr"},
    "xt_inn_corr": {"w":1792,"h":1024,"keep":["clue_broken_latch","clue_wet_footprints"],"set":{"clue_wet_footprints":{"img":"r1288_xt_inn_corr_wet.webp"}},"x":["wet.webp","blood.webp"],"p":[],"b":"0.70h.8.60.8.60.8.60.8.60.8.60.8.2j.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.6kk"}
  };
  const on = {}, st = {};
  const unrle = (s, n) => { const o = new Array(n); let i = 0, v = 0; for (const t of s.split('.')) { const k = parseInt(t, 36) || 0; o.fill(v ? '1' : '0', i, i + k); i += k; v ^= 1; } return o.join(''); };
  const F = () => S.flags || {};

  // ---------- 图：进门才下；回忆小戏在别处借这间屋子当背景时也会先下好 ----------
  const pic = (s, file, done) => { const im = new Image(); s.raw.push(im); im.onload = () => { if (s.off) return; done(im); if (!--s.left) s.wait.splice(0).forEach(f => f()); };
    im.src = DIR + file + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} };   // 眼下就要用，不跟开局预载的那几千张排队；下载断了由 img_guard 自己重试
  function want(m) {
    if (st[m]) return st[m]; const R = ROOMS[m], s = st[m] = { raw: [], pic: {}, left: 1 + (R.p.length ? 1 : 0) + (R.x || []).length, wait: [], off: false };
    pic(s, m + '/ground.webp', im => { s.pic.g = im; }); for (const f of R.x || []) pic(s, m + '/' + f, im => { s.pic[f] = im; });
    if (R.p.length) pic(s, m + '/props.webp', im => { R.p.forEach(([sx, sy, w, h], i) => { s.pic[i] = window.R846Memory && R846Memory.region ? R846Memory.region(im, sx, sy, w, h) : (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, sx, sy, w, h, 0, 0, w, h); return c; })(); }); });
    return s;
  }
  const ready = m => new Promise(r => { if (!on[m]) return r(); const s = want(m); if (!s.left) return r(); s.wait.push(r); setTimeout(r, 6000); });
  function free(m) { const s = st[m]; if (!s) return; s.off = true; delete st[m]; for (const im of s.raw) { try { if (window.R846Memory && R846Memory.drop) R846Memory.drop(im); else im.src = ''; } catch (e) {} } s.pic = {}; }
  const near = m => { try { return world.mapName === m || !!(window.R326_BUSY && R326_BUSY()); } catch (e) { return false; } };
  const key = (m, k) => 'r1288_' + m + '_' + k;
  const lazy = (m, k) => { Object.defineProperty(IMG, key(m, k), { configurable: true, enumerable: false, get() { const s = st[m] || (near(m) ? want(m) : null); return s ? s.pic[k] : undefined; }, set() {} }); return key(m, k); };

  // ---------- 换图 ----------
  for (const m of Object.keys(ROOMS)) {
    const M = TMAPS[m], old = M && M.baked, R = ROOMS[m]; if (!old || old.cs !== 8 || old.w !== R.w || old.h !== R.h) { console.warn('R1288 尺寸不符，不换', m); continue; }
    for (const f of R.x || []) lazy(m, f);
    const objs = (old.objs || []).filter(o => R.keep.includes(o.id)).map(o => Object.assign({}, o, R.set && R.set[o.id]));
    R.p.forEach(([, , w, h, x, y, foot, flat], i) => objs.push({ id: 'r1288_' + i, uid: 'r1288_' + m + '_' + i, img: lazy(m, i), x, y, w, h, sy: flat ? foot - 9000 : foot, ax: x + w / 2, ay: foot, flat: !!flat, flip: false, noBlock: true, noPre: true }));
    M.baked = Object.assign({}, old, { ground: lazy(m, 'g'), objs, blocked: unrle(R.b, old.cols * old.rows) });
    if (window.R283 && R283.done) R283.done[m] = M.baked.blocked;   // 挡路格已按新图排好，不再套旧格子
    on[m] = 1;
  }
  let prev = null;
  tileSetMap = (o => function (m) {
    if (on[m]) want(m); const cur = world.mapName, res = o.apply(this, arguments);
    if (cur !== m) { for (const k of Object.keys(st)) if (k !== m && k !== cur && k !== prev) free(k); prev = cur; }   // 只留眼前这间和刚出来那间
    return res; })(tileSetMap);

  // 图下得快时，进门的旁白会抢在镜头对准人之前弹出来，整段对话都停在左上角 → 补一次对准
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (o => function (T) { try { const p = world.player; if (on[world.mapName] && !world.cam && !world.camFocus && p && T) { const vw = W / VZ(), vh = H / VZ(), c = (v, m) => m <= 0 ? m / 2 : Math.max(0, Math.min(m, v)); world.cam = { x: c(p.x - vw / 2, T.mw - vw), y: c(p.y - vh * .55, T.mh - vh) }; } } catch (e) {} return o.apply(this, arguments); })(tileAmbientLow);

  // 走廊地毯换成藏青以后，原来深色的湿脚印、血点看不出来了 → 换成浅一点、红一点的（位置没动）
  if (on.xt_inn_corr) tileSetMap = (o => function (m) { const res = o.apply(this, arguments); try { if (m === 'xt_inn_corr') for (const q of world.map.T.objs) if (q.id === 'hx_blood') q.img = key(m, 'blood.webp'); } catch (e) {} return res; })(tileSetMap);

  // 回忆小戏（R326）在别的屋里演，背景借库房 / 二楼走廊：开口前先把图下好，第一下不黑
  const BACK = [[/^是老夫订的。钥匙是老夫借的。剑，是老夫初七夜里亲手换的。/, 'xt_wanbao_store'], [/^凶手没进过那间屋子。门闩上的血指印在里面/, 'xt_inn_corr']];
  if (typeof say === 'function') say = (o => async function (w, t) { try { const b = BACK.find(([re, m]) => on[m] && re.test(String(t || ''))); if (b) await ready(b[1]); } catch (e) {} return o.apply(this, arguments); })(say);

  // ---------- 云来客栈：楼上楼下都走传送阵 ----------
  if (on.xt_inn_corr) for (const e of (TMAPS.xt_inn_hall && TMAPS.xt_inn_hall.exits) || []) if (e.to === 'xt_inn_corr') e.label = '上二楼';

  // ---------- 玄元拍卖场 ----------
  if (on.xt_auction) { const m = 'xt_auction', M = TMAPS[m], here = () => world.mapName === m, HD = [-40, -16];   // 女拍卖师：从讲台旁边挪到讲台正后面
    if (typeof CXB2 !== 'undefined' && CXB2[m]) CXB2[m].blocked = M.baked.blocked;   // 剧情里找落脚点用的格子
    for (const e of M.exits || []) if (e.to === 'xt_auction_vip') Object.assign(e, { y: 64, h: 5, label: String(e.label || '').replace('楼梯', '') });   // 上二楼的阵摆在楼梯跟前的地上，不踩画出来的台阶
    for (const n of M.npcs || []) if (n.name === '引路侍女' && !n.hidden) [n.c, n.r] = P(302, 558);   // 站到楼梯口，不再插在椅子中间
    tileSetMap = (o => function (name) { const res = o.apply(this, arguments); try { if (name === m) for (const q of world.map.T.objs) if (q.auc === 'host') { q.sy += HD[1]; q.x += HD[0]; q.y += HD[1]; } } catch (e) {} return res; })(tileSetMap);
    drawBaked = (o => function (q) { if (!q || q.auc !== 'host') return o.apply(this, arguments); ctx.save(); ctx.translate(HD[0], HD[1]); try { return o.apply(this, arguments); } finally { ctx.restore(); } })(drawBaked);
    const load = () => { try { return !!((window.MAP_LOADING && MAP_LOADING()) || (window.LOADING_SHOWN && LOADING_SHOWN())); } catch (e) { return false; } };
    tileAmbientLow = (o => function () { try { const p = world.player, A = window.AUC; if (here() && A) {
        if (A.view && p && p.hidden && p.x === 800 && p.y === 560) { p.y = 500; world.cam = null; }   // 雅间往下看：镜头往上抬一点，拍卖师的脸不再被上面的拍品牌挡住
        if (!A.view && F().auc === 2 && F().auc_night && load()) A.t0 = performance.now() / 1000;       // 宾客入座从载入画面收起那一刻才开始演（原来都在载入画面底下演完了）
      } } catch (e) {} return o.apply(this, arguments); })(tileAmbientLow);
    // 喊价的字框太长时会伸出屏幕两边 → 挪回来
    tileAmbientHigh = (o => function () { try { if (here() && window.AUC && AUC.calls.length) { const c = world.cam || { x: 0, y: 0 }, vw = W / VZ(); ctx.save(); ctx.font = `700 22px ${FONT}`;
        for (const q of AUC.calls) if (!q._r1288) { q._r1288 = 1; const h = ctx.measureText(q.text).width / 2 + 24; q.x = Math.max(c.x + h, Math.min(c.x + vw - h, q.x)); } ctx.restore(); } } catch (e) {} return o.apply(this, arguments); })(tileAmbientHigh);
    // 剧情走位照新图走：侍女从最后一排椅子下面绕过来；飞云宗三人顺红毯进来、走到第一排前面，再去东边的传送阵上楼（原来是从椅子里穿过去、踩着台阶上去）
    moveActor = (o => async function (a, x, y, spd) {
      try { if (here() && a && a.npc && a.npc.scripted) {
        if (a.npc.name === '引路侍女' && !(window.AUC && AUC.view)) { a.x = 330; a.y = 968; }
        else if (window.AUC && AUC.view && y > 850 && x > 1280 && x < 1380) { const dx = x - 1330, dy = dx ? 12 : 0; await o.call(this, a, 800 + dx, 546 + dy, 330); return await o.call(this, a, 1190 + dx, 546 + dy, 260); }
        else if (window.AUC && AUC.view && x === 1392 && y <= 340) return await o.call(this, a, 1388, 536 + (y - 300) * .3, spd);
      } } catch (e) { console.warn('R1288', e); }
      return o.apply(this, arguments); })(moveActor);
    // 夜场的灯光层：旧的那张灯位对不上新图。先等它下好再收载入画面，免得进门是亮的、过几秒才变夜里
    const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) {
      if (v !== 'cx2/l_xt_auction_night.webp') return d.set.call(this, v); d.set.call(this, DIR + m + '/night.webp' + V); try { IMG_GUARD.bump(this); } catch (e) {} } });
    let t0 = 0; const xr = window.MAP_EXTRA_READY; window.MAP_EXTRA_READY = n => { let a = 1; try { a = xr ? xr(n) : 1; } catch (e) {} if (a == null) a = 1; if (n !== m) return a;
      try { if (window.TOD && TOD() === 'night' && window.TOD_OVL && !TOD_OVL()) { t0 = t0 || performance.now(); if (performance.now() - t0 < 6000) return Math.min(a, .8); } else t0 = 0; } catch (e) {} return a; };
  }
  window.R1288 = { on, st, want, ready, free, ROOMS };
})();
