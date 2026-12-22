// ================= R960 · 采药（灵树 / 药草丛 / 石缝 / 水边）+ 小怪、首领掉药材和丹方（只进测试版，等主会话审）=================
// 作者 12-22：「药材起码有药材是可以在树上捡得到的，还有那个地上的宝箱也可以捡得到，或者可以采集的，或者小怪掉的、BOSS 掉的」
// 主会话 12-22 补充：地图上的树大多画在背景图里，没法单独点 → 在地图上另摆一棵「灵树」（独立物件，带一点灵光），点了得药、进冷却。
// 作者 12-22 下午：树上摸东西不实际，取消灵树——采集点只留贴地的药草丛 / 石缝 / 水边（下面 SPOTS 里原来的树都换成了草丛、石缝）。
//   每张相关地图 1–2 棵；另有贴地的小采集点（药草丛 / 石缝 / 水边灵莲）。
// 学会炼丹（《丹霞心经》）以后才长出来。冷却：采过以后打赢 4 场仗，或者过 30 分钟（真实时间），就又长好了。
// 美术：Codex 画好前用现成的树图占位（cx2/*.webp）；小采集点用药材图标占位。到了就换 r957i/g_<种类>.webp / g_<种类>_x.webp（采过的样子）。
(function () {
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || !window.R957) return;
  const F = () => (S.flags = S.flags || {});
  const A = R957.A;
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  const toastT = (t, d) => { try { toast(t, d || 2600); } catch (e) {} };
  const NM = id => (ITEM_DB[id] || {}).name || id;

  // ---------- 采集点种类 ----------
  // tree：高的灵树（要占位、挡路一格）；low：贴地的小点
  const KIND = {
    guo: { name: '灵果树', tree: 1, ph: 'cx2/scholar_tree.webp', hh: 300, word: '踮脚摘了几颗' },
    song: { name: '古松', tree: 1, ph: 'cx2/pine_tree.webp', hh: 310, word: '从老松皮下刮了些' },
    hua: { name: '药花树', tree: 1, ph: 'cx2/peach_tree.webp', hh: 270, word: '轻轻摇下一捧' },
    zhu: { name: '灵竹', tree: 1, ph: 'r718_funiu/s/r718_edge_tree4.webp', hh: 300, word: '从竹节缝里取了' },
    cao: { name: '药草丛', tree: 0, icon: 'h957_qingling', word: '拨开草丛采了' },
    shi: { name: '石缝', tree: 0, icon: 'h957_jinxian', word: '从石缝里抠出' },
    lian: { name: '水边灵莲', tree: 0, icon: 'h957_hanquan', word: '俯身在水边采了' } };
  // 每张地图摆哪几样；g：[药材, 最少, 最多, 几率]；first：头一回采到的丹方
  const G = (k, g, first, at) => ({ k, g, first, at });   // at：[x, y] 固定位置（水边的莲要长在水里，不能随便挑空地）
  const FIELD_CAO = [['h957_yingcao', 1, 2, 1], ['h957_qingling', 1, 1, .5]];
  const SPOTS = {
    // —— 凝丹 · 野外 ——
    hf_valley: [G('cao', [['h957_zhuguo', 1, 2, 1], ['h957_chiyang', 1, 1, .4]]), G('shi', [['h957_songsui', 1, 2, 1], ['h957_huangjing', 1, 1, .4]])],
    m_yy_tiger: [G('cao', [['h957_zhuguo', 1, 2, 1], ['h957_qingling', 1, 1, .4]]), G('cao', FIELD_CAO)],
    m_yy_verge: [G('cao', [['h957_qingling', 1, 2, 1], ['h957_yingcao', 1, 1, .5]]), G('cao', FIELD_CAO)],
    xt_road: [G('lian', [['h957_bilian', 1, 2, 1], ['h957_hanquan', 1, 1, .4]], 'f957_juling', [2200, 690]), G('shi', [['h957_songsui', 1, 2, 1], ['h957_huangjing', 1, 1, .4]])],
    ly_ridge: [G('cao', [['h957_zhuguo', 1, 2, 1], ['h957_qingling', 1, 1, .4]], 'f957_xunzhen'), G('cao', FIELD_CAO)],
    ly_midnorth: [G('shi', [['h957_songsui', 1, 2, 1], ['h957_huangjing', 1, 1, .4]]), G('shi', [['h957_yinshuang', 1, 1, 1], ['h957_jinxian', 1, 1, .4]])],
    ly_valley: [G('lian', [['h957_bilian', 1, 2, 1], ['h957_hanquan', 1, 1, .4]], null, [1425, 885]), G('cao', [['h957_chiyang', 1, 2, 1], ['h957_jinxian', 1, 1, .35]])],
    // —— 凝丹 · 邪修地下 ——
    m_xx_b1: [G('shi', [['h957_yinshuang', 1, 2, 1], ['h957_xuejie', 1, 1, .3]]), G('shi', [['h957_yinshuang', 1, 1, 1], ['h957_hanquan', 1, 1, .5]])],
    m_xx_b2: [G('shi', [['h957_yinshuang', 1, 2, 1], ['h957_xuejie', 1, 1, .35]])],
    // —— 万妖塔一、二层（凝丹）——
    wyt_f1a: [G('cao', [['h_wangyou', 1, 1, 1], ['h_bahua', 1, 1, .4]])], wyt_f1b: [G('cao', [['h_bahua', 1, 1, 1], ['h_mengtan', 1, 1, .4]])],
    wyt_f1c: [G('cao', [['h_huanhun', 1, 1, 1], ['h_wangyou', 1, 1, .4]])],
    wyt_f2a: [G('cao', [['h957_yinshuang', 1, 2, 1], ['h957_xuelian', 1, 1, .08]])], wyt_f2b: [G('shi', [['h957_yinshuang', 1, 2, 1], ['h957_xuelian', 1, 1, .08]])],
    wyt_f2c: [G('cao', [['h957_yinshuang', 1, 2, 1], ['h957_xuelian', 1, 1, .08]])],
    // —— 万妖塔三层起（引魂）——
    wyt3_1: [G('lian', [['h957_bilian', 1, 2, 1], ['h957_longxian', 1, 1, .1]])], wyt3_2: [G('lian', [['h957_bilian', 1, 2, 1], ['h957_longxian', 1, 1, .1]])],
    wyt4_1: [G('cao', [['h957_dansha', 1, 1, 1], ['h957_chiyang', 1, 1, .5]])],
    wyt4_A: [G('cao', [['h957_qingling', 1, 2, 1], ['h957_lingzhi', 1, 1, .2]]), G('cao', [['h957_dansha', 1, 2, 1], ['h957_huangjing', 1, 1, .5]])],
    wyt4_2: [G('cao', [['h957_dansha', 1, 1, 1], ['h957_huangjing', 1, 1, .5]]), G('cao', [['h957_qingling', 1, 2, 1], ['h957_lingzhi', 1, 1, .15]])],   // 12-22：wyt_f3b / f4b / f5b / f6b 是旧图，玩家走不到，挪到对应的新图
    wyt5_2: [G('shi', [['h957_shiru', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])],
    wyt5_1: [G('shi', [['h957_shiru', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])], wyt5_3: [G('shi', [['h957_shiru', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])],
    wyt6_1: [G('cao', [['h957_youlan', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])], wyt6_3: [G('cao', [['h957_youlan', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])],
    wyt6_2: [G('cao', [['h957_youlan', 1, 1, 1], ['h957_xuanshen', 1, 1, .1]])] };
  const REGROW_WINS = 4, REGROW_MS = 30 * 60 * 1000;
  const H = () => { const a = A(); return a.herb960 || (a.herb960 = { wins: 0, t: {}, w: {}, first: {} }); };
  const key = (m, i) => m + '#' + i;
  const ready = (m, i) => { const h = H(), k = key(m, i); if (h.t[k] == null) return true; return h.wins - (h.w[k] || 0) >= REGROW_WINS || Date.now() - h.t[k] >= REGROW_MS; };
  const left = (m, i) => { const h = H(), k = key(m, i); return Math.max(0, REGROW_WINS - (h.wins - (h.w[k] || 0))); };

  // ---------- 图（Codex 的到了用 Codex 的，没到用占位）----------
  const IMS = {};
  const img = src => { let o = IMS[src]; if (!o) { o = IMS[src] = { im: new Image(), ok: false, bad: false }; o.im.onload = () => { o.ok = true; }; o.im.onerror = () => { o.bad = true; }; o.im.src = src + '?v=1'; } return o; };
  function art(kind, picked) { const own = img('r957i/g_' + kind + (picked ? '_x' : '') + '.webp'); if (own.ok) return { im: own.im, own: 1 };
    if (picked) { const o2 = img('r957i/g_' + kind + '.webp'); if (o2.ok) return { im: o2.im, own: 1, dim: 1 }; }
    const K = KIND[kind]; if (K.ph) { const p = img(K.ph); if (p.ok) return { im: p.im, own: 0, dim: picked }; } return null; }

  // ---------- 摆在哪：从玩家进图的位置往外走得到的空地上挑（按地图名算死，以后不变）----------
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = seed || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const POS = {};
  function place(m, T, list) { if (POS[m]) return POS[m]; const out = POS[m] = [];
    try { const p = world.player, cs = CS, W0 = (T.c0 || 0), cols = T.cols, rows = T.rows, ok = (c, r) => walkable(T, c, r);
      let [sc, sr] = cellOf(p.x, p.y);
      if (!ok(sc, sr)) { let best = null; for (let d = 1; d < 80 && !best; d++) for (let dy = -d; dy <= d && !best; dy++) for (let dx = -d; dx <= d; dx++) if (ok(sc + dx, sr + dy)) { best = [sc + dx, sr + dy]; break; } if (!best) return out; [sc, sr] = best; }
      const seen = new Map(), q = [[sc, sr]]; seen.set(sc + ',' + sr, 0);
      for (let i = 0; i < q.length && i < 60000; i++) { const [c, r] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy, k = nc + ',' + nr; if (!seen.has(k) && ok(nc, nr)) { seen.set(k, 1); q.push([nc, nr]); } } }
      const avoid = [[p.x, p.y, 320]];
      for (const a of world.actors || []) if (a !== p && !a.r957g) avoid.push([a.x, a.y, a.npc && a.npc.r426 ? 150 : 200]);
      for (const ch of world.chests || []) avoid.push([(ch.c + .5) * TS, (ch.r + 1) * TS, 180]);
      for (const tr of world.triggers || []) if (tr.x != null) avoid.push([tr.x, tr.y, 260]);
      for (const e of (TMAPS[m].exits || [])) if (e.x != null) avoid.push([(e.x + (e.w || 1) / 2) * cs, (e.y + (e.h || 1) / 2) * cs, 260]);
      const open = (c, r, w, hgt) => { for (let dy = -hgt; dy <= 1; dy++) for (let dx = -w; dx <= w; dx++) if (!seen.has((c + dx) + ',' + (r + dy))) return false; return true; };
      const cand = []; for (const [c, r] of q) { const x = (c + .5) * cs, y = (r + .8) * cs; if (x < 160 || y < 260 || x > T.mw - 160 || y > T.mh - 80) continue; cand.push([c, r, x, y]); }
      const R = rng(hash('r960' + m)); for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
      list.forEach((sp, i) => { if (sp.at) { out.push({ i, sp, c: Math.floor(sp.at[0] / cs), r: Math.floor(sp.at[1] / cs), x: sp.at[0], y: sp.at[1] }); return; } const K = KIND[sp.k], w = Math.ceil((K.tree ? 56 : 28) / cs), hgt = Math.ceil((K.tree ? 64 : 24) / cs);
        for (const [c, r, x, y] of cand) { if (!open(c, r, w, hgt)) continue; if (avoid.some(([ax, ay, d]) => Math.hypot(ax - x, ay - y) < d)) continue; if (out.some(o => Math.hypot(o.x - x, o.y - y) < 420)) continue;
          out.push({ i, sp, c, r, x, y }); return; }
        console.warn('R960 没地方放', m, sp.k); });
    } catch (e) { console.warn('R960 place', m, e); }
    return out; }

  // ---------- 进图：学会炼丹以后摆上 ----------
  tileSetMap = (orig => function (m) { const r = orig.apply(this, arguments);
    try { const list = SPOTS[m]; if (list && A().learned && world.map && world.map.T) { const T = world.map.T;
        for (const o of place(m, T, list)) { const K = KIND[o.sp.k], a = addActor('none', o.x, o.y, '', '#c9a86a'); a.r957g = o; a.h = K.tree ? 200 : 90; a.dir = 1;
          a.npc = { key: 'none', name: K.name, noLabel: true, h: a.h, wander: false, r957g: o, talk: async () => { await pick(m, o); return true; } };
          if (K.tree) { try { const n = Math.ceil(22 / CS); for (let dx = -n; dx <= n; dx++) for (const rr of [o.r, o.r - 1]) { const c = o.c + dx - (T.c0 || 0); if (T.block[rr] && c >= 0 && c < T.block[rr].length) T.block[rr][c] = 1; } } catch (e) {} } } } } catch (e) { console.warn('R960 spots', e); }
    return r; })(tileSetMap);

  // ---------- 采 ----------
  async function pick(m, o) { const K = KIND[o.sp.k];
    if (!ready(m, o.i)) { const n = left(m, o.i); toastT(K.name + '刚采过，还没长好' + (n ? '（再打赢 ' + n + ' 场仗，或者过一阵再来）' : ''), 2400); return; }
    const h = H(), k = key(m, o.i); h.t[k] = Date.now(); h.w[k] = h.wins;
    const got = []; for (const [id, a, b, p] of o.sp.g) { if (!ITEM_DB[id] || Math.random() >= p) continue; const n = a + Math.floor(Math.random() * (b - a + 1)); addItem(id, n); got.push([id, n]); }
    if (o.sp.first && !h.first[k] && ITEM_DB[o.sp.first]) { h.first[k] = 1; const r = R957.RECIPES.find(r => r.fang === o.sp.first); if (!(r && R957.known(r)) && !itemCount(o.sp.first)) { addItem(o.sp.first, 1); got.push([o.sp.first, 1]); } }
    BURST.push({ x: o.x, y: o.y - (K.tree ? 150 : 20), t0: performance.now() / 1000 }); snd('ui_confirm', .7);
    const show = got.map(([id, n]) => ({ icon: 'item:' + id, id, name: NM(id), count: '×' + n, desc: (ITEM_DB[id] || {}).desc || '' }));
    if (window.itemGet && show.length) await itemGet(show, K.word + ' · ' + K.name); else toastT(K.word + '：' + got.map(([id, n]) => NM(id) + '×' + n).join('、'));
    try { if (got.some(([id]) => /^f957_/.test(id)) && A().learned) { const g = R957.autoLearn(); if (g.length) toastT('参悟了丹方：' + g.join('、'), 3200); } } catch (e) {} }

  // ---------- 画：y 排序里和人物一起画；附近时头顶冒「采药」小手（R230 那只）----------
  const BURST = [];
  if (typeof drawActorT === 'function') drawActorT = (o => function (a, now) { const g = a && a.r957g; if (!g) return o.apply(this, arguments);
    try { const m = world.mapName, K = KIND[g.sp.k], rd = ready(m, g.i), t = performance.now() / 1000, ar = art(g.sp.k, !rd);
      ctx.save();
      if (K.tree) { const hh = K.hh;
        if (rd) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const k = .5 + .5 * Math.sin(t * 1.8 + g.i), gr = ctx.createRadialGradient(g.x, g.y - hh * .55, 10, g.x, g.y - hh * .55, hh * .5); gr.addColorStop(0, `rgba(190,255,200,${.16 + .12 * k})`); gr.addColorStop(1, 'rgba(190,255,200,0)'); ctx.fillStyle = gr; ctx.fillRect(g.x - hh * .5, g.y - hh * 1.05, hh, hh); ctx.restore(); }
        ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(g.x, g.y, 60, 16, 0, 0, 7); ctx.fill();
        if (ar) { const w = ar.im.naturalWidth * hh / ar.im.naturalHeight; if (ar.dim) ctx.filter = 'saturate(.45) brightness(.8)'; ctx.drawImage(ar.im, g.x - w / 2, g.y - hh + 8, w, hh); ctx.filter = 'none'; }
        if (rd) for (let j = 0; j < 5; j++) { const life = 3, ph = ((t + j * .7 + g.i) % life) / life, x = g.x + Math.sin(j * 2.3 + t * .7) * 70, y = g.y - hh * .35 - ph * hh * .5, al = Math.sin(ph * Math.PI) * .8; ctx.fillStyle = `rgba(210,255,210,${al})`; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
      } else {
        const k = .5 + .5 * Math.sin(t * 2.2 + g.i);
        if (ar && ar.own) { const s = 120; if (ar.dim) ctx.filter = 'saturate(.45) brightness(.8)'; ctx.drawImage(ar.im, g.x - s / 2, g.y - s * .8, s, s); ctx.filter = 'none'; }
        else { ctx.fillStyle = 'rgba(30,50,30,.35)'; ctx.beginPath(); ctx.ellipse(g.x, g.y - 4, 46, 14, 0, 0, 7); ctx.fill();
          if (rd && typeof itemIcon === 'function') { ctx.save(); ctx.globalAlpha *= .95; itemIcon(K.icon, g.x, g.y - 30, 22); ctx.restore(); } }
        if (rd) { ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(g.x, g.y - 24, 2, g.x, g.y - 24, 60); gr.addColorStop(0, `rgba(200,255,200,${.25 + .25 * k})`); gr.addColorStop(1, 'rgba(200,255,200,0)'); ctx.fillStyle = gr; ctx.fillRect(g.x - 60, g.y - 84, 120, 120); ctx.globalCompositeOperation = 'source-over'; }
      }
      for (let i = BURST.length - 1; i >= 0; i--) { const b = BURST[i], dt = t - b.t0; if (dt > 1) { BURST.splice(i, 1); continue; } if (Math.abs(b.x - g.x) > 2) continue; ctx.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 14; j++) { const an = j / 14 * 6.28, v = 70 + (j % 3) * 25; ctx.fillStyle = `rgba(220,255,200,${1 - dt})`; ctx.beginPath(); ctx.arc(b.x + Math.cos(an) * v * dt, b.y + Math.sin(an) * v * dt * .6 - dt * 40, 2.5, 0, 7); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
      ctx.restore();
      const p = world.player; if (rd && p && Math.hypot(p.x - g.x, p.y - g.y) < 190 && window.SEARCH_HAND) SEARCH_HAND(g.x, g.y - (K.tree ? K.hh * .55 : 100) + Math.sin(t * 3) * 3, t, '点一下 · 采药');
    } catch (e) { try { ctx.restore(); } catch (e2) {} } })(drawActorT);

  // ---------- 小怪掉药材（DROPS 按怪的 key；万妖塔的怪原来没有掉落表，这里新建）----------
  const DR = { m_monkey: [['h957_zhuguo', .1]], e_treant: [['h957_yingcao', .12]], yw_treant: [['h957_yingcao', .12]], e_spider: [['h957_yingcao', .08]],
    e_xspider: [['h957_yinshuang', .12]], e_xbat: [['h957_xuejie', .15]], e_xiexiu: [['h957_xuejie', .1]], e_xwraith: [['h957_xuejie', .08]], e_xguard1: [['h957_xuejie', .1]],
    e_tw_huayan: [['h_bahua', .12], ['h957_bianhuaxin', .03]], e_tw_mengkui: [['h_mengtan', .12], ['h957_bianhuaxin', .03]], e_tw_xuedie: [['h_wangyou', .12]], e_tw_shini: [['h_huanhun', .12]],
    e_tw_xuewei: [['h957_xuelian', .05], ['h957_yinshuang', .1]], e_tw_bingjia: [['h957_yinshuang', .12]], e_tw_shuanglang: [['h957_yinshuang', .12]], e_tw_nukui: [['h957_jinxian', .12]],
    e_tw_jiaowei: [['h957_longxian', .1]], e_tw_shuiling: [['h957_longxian', .06], ['h957_bilian', .15]],
    e_tw_huiyu: [['h957_dansha', .08], ['h957_chiyang', .15]], e_tw_dantong: [['h957_dansha', .12]],
    e_tw_wajia: [['h957_shiru', .12]], e_tw_chuanyan: [['h957_shiru', .12]], e_tw_yinbing: [['h957_youlan', .1]], e_tw_dengyong: [['h957_youlan', .1]] };
  try { if (typeof DROPS === 'object') for (const [k, list] of Object.entries(DR)) { if (!list) continue; for (const kk of [k, k + '_1', k + '_2', k + '_3']) { if (kk !== k && !DROPS[kk]) continue; const a = DROPS[kk] = DROPS[kk] || []; for (const [id, p] of list) if (ITEM_DB[id] && !a.some(x => x[0] === id)) a.push([id, p]); } } } catch (e) { console.warn('R960 drops', e); }

  // ---------- 首领：打赢必得（丹方只给一次；药材每回都给）----------
  const BOSS = { e_spiderq: { fang: 'f957_jifeng', g: [['h957_jinxian', 3], ['h957_yingcao', 2]] }, e_wolfking: { fang: 'f957_peiyuan', g: [['h957_hanquan', 3], ['h957_xuejie', 1]] },
    e_xxboss: { fang: 'f957_qingxin', g: [['h957_xuejie', 2], ['h957_yinshuang', 2]] }, e_ly_roc: { fang: 'f957_jingang', g: [['h957_yinshuang', 2], ['h957_songsui', 2]] },
    e_ly_lion: { g: [['h957_zhuguo', 3], ['h957_songsui', 2]] }, e_tiger: { g: [['h957_chiyang', 3], ['h957_songsui', 1]] },
    tw1: { g0: [['h957_bianhuaxin', 2]], g: [['h957_bianhuaxin', 1]] }, tw2: { fang: 'f957_bingxin', g: [['h957_xuelian', 2]] }, tw3: { g: [['h957_longxian', 2]] },
    tw4: { fang: 'f957_jiuzhuan', g: [['h957_dansha', 2], ['h957_lingzhi', 1]] }, tw5: { g: [['h957_shiru', 2], ['h957_xuanshen', 1]] }, tw6: { g: [['h957_youlan', 2], ['h957_xuanshen', 1]] } };
  function bossOf(b) { const out = []; try { for (const e of b.enemies || []) { if (e._tw && e._tw.n) out.push('tw' + e._tw.n); else if (BOSS[e.key]) out.push(e.key); }
      const mm = /^wyt(\d)_5$/.exec(world.mapName || ''); if (mm && (b.enemies || []).some(e => (e.maxhp || 0) >= 3000)) out.push('tw' + mm[1]); } catch (e) {} return [...new Set(out)]; }
  // 首领身上搜出的东西：等战斗收完、没有对话的空当再弹「获得物品」（作者 12-23）；一分钟都没空就只在底下提示一行
  function bossLoot(got) { const t0 = Date.now(), id = setInterval(() => { try { if (world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice) || (typeof sysPanel !== 'undefined' && sysPanel)) { if (Date.now() - t0 > 60000) { clearInterval(id); toastT('首领身上搜出：' + got.map(([i, n]) => NM(i) + '×' + n).join('、'), 4200); } return; }
      clearInterval(id); snd('jingle_levelup', .6); if (window.itemGet) itemGet(got.map(([i, n]) => ({ icon: 'item:' + i, id: i, name: NM(i), count: '×' + n, desc: (ITEM_DB[i] || {}).desc || '' })), '首领身上搜出'); } catch (e) { clearInterval(id); } }, 300); }
  if (typeof endBattle === 'function') endBattle = (o => async function (win) { const b = typeof battle !== 'undefined' ? battle : null, bosses = win && b ? bossOf(b) : [];
    const r = await o.apply(this, arguments);
    try { if (win) { H().wins++; const f = F(), got = [];
        for (const k of bosses) { const d = BOSS[k]; if (!d) continue; const first = !(f.r960boss = f.r960boss || {})[k]; f.r960boss[k] = 1;
          if (d.fang && first) { const rc = R957.RECIPES.find(r => r.fang === d.fang); if (!(rc && R957.known(rc))) { addItem(d.fang, 1); got.push([d.fang, 1]); } }
          for (const [id, n] of (first && d.g0) || d.g) { addItem(id, n); got.push([id, n]); } }
        if (got.length) { if (A().learned) R957.autoLearn(); bossLoot(got); } } } catch (e) { console.warn('R960 boss', e); }
    return r; })(endBattle);

  // ---------- 测试面板：玄天城一组里加「炼丹·采药点」----------
  const TESTMAPS = ['ly_ridge', 'xt_road', 'm_yy_tiger', 'm_xx_b1', 'wyt4_A'];
  function go(m) { const a = A(); a.learned = 1; a.known.huiling = 1; const M = TMAPS[m]; if (!M) return toastT('没有这张图：' + m);
    const st = M.start || M.spawn || [10, 10]; try { goMap(m, st[0], st[1], 'down').then(() => { try { const s0 = world.actors.find(a => a.r957g); const p = world.player; if (s0 && !canStand(world.map.T, p.x, p.y)) { p.x = s0.x; p.y = s0.y + 60; world.cam = null; } } catch (e) {} }); } catch (e) { console.warn(e); } setTimeout(() => toastT('学会炼丹了 · 点药草丛采药', 3600), 900); }
  if (window.SQ_TEST_LIST && window.SQ_GO) { const L0 = SQ_TEST_LIST, G0 = SQ_GO, BTN = TESTMAPS.map(m => ({ id: 'r960_' + m, name: '炼丹·采药点（' + ((TMAPS[m] || {}).title || m).replace(/^.*· /, '') + '）' }));
    window.SQ_TEST_LIST = () => { const out = L0(); const g = out.find(([n]) => n === '玄天城'); if (g) g[1] = g[1].concat(BTN); else out.push(['玄天城', BTN]); return out; };
    window.SQ_GO = id => { const m = /^r960_(.+)$/.exec(id || ''); if (m) { go(m[1]); return; } return G0(id); }; }
  window.R960 = { SPOTS, KIND, POS, place, pick, ready, H, go, BOSS, bossOf };
})();
