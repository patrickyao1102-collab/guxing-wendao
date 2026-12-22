// ================= R964 · 摇树找东西（第一版，七张野外图（青玄近道的树烤在整张底图里，单独摇不了，先不放），只进测试版）=================
// 作者 12-22：参考《复活：秦殇前传》（整棵树都能点，点了随机掉东西）和《上古神器》（枯枝、石缝里藏东西，自己试）。手游没有鼠标移上去这一步，
//   所以用「走近」代替：走到树旁树叶轻轻抖、冒小手；点小手或者点整棵树都行，树一摇，东西掉下来。摇过的树隔一阵再长。
//   另有一两处「藏宝」：不冒小手，只有一点一闪的光，点中了得固定的好东西，只有一次。作者 12-22 17:03 点头：「二可以」。
// 树用地图上原来的树（不加新图），摇法用引擎现成的 o.shakeK（剧情里摇树那个）。
(function () {
  if (window.GX_RELEASE || typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || typeof drawActorT !== 'function') return;
  const F = () => (S.flags = S.flags || {}), ST = () => { const f = F(); return f.r964 || (f.r964 = { t: {}, w: {}, wins: 0, hid: {} }); };
  const NM = id => (ITEM_DB[id] || {}).name || id;
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  const REGROW_WINS = 4, REGROW_MS = 20 * 60 * 1000, NEAR = 175, TAP = 340;
  // 树种：掉什么。drop：[物品, 最少, 最多, 权重]；leaf：落叶颜色
  const LG = ['#8fbf62', '#b5cf74', '#c99a52'];
  const KIND = {
    pine: { re: /pine|松|柏|杉|_fir|twin_fir|cypress/, leaf: LG, drop: [['h957_songsui', 1, 2, 5], ['h957_yingcao', 1, 1, 2], ['p_small', 1, 1, 2]] },
    maple: { re: /maple|tallow/, leaf: ['#e8894a', '#f0b04e', '#d2603a'], drop: [['h957_chiyang', 1, 2, 5], ['h957_zhuguo', 1, 1, 3], ['p_small', 1, 1, 2]] },
    willow: { re: /willow|柳/, leaf: ['#bfe08a', '#a4d070', '#dcefa4'], drop: [['h957_hanquan', 1, 2, 5], ['h957_qingling', 1, 1, 3], ['p_mp', 1, 1, 2]] },
    flower: { re: /peach|osmanthus|wisteria/, leaf: ['#f6bcc8', '#fbdbe0', '#e893a8'], drop: [['h957_zhuguo', 1, 2, 5], ['h957_chiyang', 1, 1, 2], ['p_mp', 1, 1, 2]] },
    bamboo: { re: /bamboo/, leaf: ['#a8d87a', '#cfe99a', '#84bf5e'], drop: [['h957_jinxian', 1, 1, 4], ['h957_qingling', 1, 2, 4], ['p_small', 1, 1, 2]] },
    birch: { re: /birch|折影木|弦月银树|ginkgo/, leaf: ['#c4e86a', '#e6f58c', '#9fd458'], drop: [['h957_qingling', 1, 2, 5], ['h957_yingcao', 1, 2, 3], ['p_small', 1, 1, 2]] },
    scholar: { re: /scholar|sophora|槐|樟|camphor/, leaf: ['#93c97a', '#bfe08a', '#e2eaa0'], drop: [['h957_zhuguo', 1, 2, 5], ['h957_qingling', 1, 1, 3], ['h957_huangjing', 1, 1, 2]] } };
  KIND.dead = { re: /dead_tree/, leaf: ['#a08a66', '#c2ab82', '#7d6a4c'], drop: [['h957_huangjing', 1, 1, 4], ['h957_xuejie', 1, 1, 1], ['p_small', 1, 1, 3]] };
  const P_NONE = .16, P_MOB = .09;
  // 每张图：能摇几棵；藏宝：找哪种摆设、给什么（只给一次）
  const H = (re, word, ...item) => ({ re, word, item });
  const MAPS = {
    ly_ridge: { n: 8, hide: [H(/cliff_outcrop/, '石缝深处摸到一株老灵芝', ['h957_lingzhi', 1]), H(/firewood/, '柴堆底下压着个小布包', ['gold', 180], ['p_big', 1])] },
    ly_midnorth: { n: 8, hide: [H(/dead_tree/, '枯树洞里长着一丛金线莲', ['h957_jinxian', 3], ['p_big', 1]), H(/bones_weapons/, '断兵底下埋着一袋灵石', ['gold', 260])] },
    ly_valley: { n: 8, hide: [H(/cold_spring_boulder/, '寒泉石的背阴处，开着一朵雪莲', ['h957_xuelian', 1]), H(/cliff_high/, '崖脚的石缝里卡着个旧钱袋', ['gold', 300])] },
    hf_valley: { n: 6, hide: [H(/bones_weapons/, '断兵底下压着山匪的私房钱', ['gold', 220]), H(/crow_ground/, '乌鸦护着的草窝里，有两瓶丹药', ['p_big', 2])] },
    lin_forest: { n: 8, hide: [H(/dead_tree/, '枯树洞里有个油纸包', ['gold', 120], ['p_big', 1]), H(/forest_stump/, '树桩底下挖出几块黄精', ['h957_huangjing', 3])] },
    m_yy_tiger: { n: 8, hide: [H(/根盘倒木/, '倒木的根盘里，长着一株老灵芝', ['h957_lingzhi', 1]), H(/苔岩主脊/, '苔石底下压着一袋灵石', ['gold', 240])] },
    m_yy_verge: { n: 8, hide: [H(/听声古樟/, '古樟的树洞里，萤火草亮成一片', ['h957_yingcao', 4], ['p_mp', 2]), H(/苔岩主脊/, '苔石底下压着一袋灵石', ['gold', 240])] } };
  const key = (m, i) => m + '#' + i;
  const ready = k => { const s = ST(); return s.t[k] == null || s.wins - (s.w[k] || 0) >= REGROW_WINS || Date.now() - s.t[k] >= REGROW_MS; };

  // ---------- 挑树：站得到、别挤在一起、别挨着出口和人；按地图固定，每次进图都是同一批 ----------
  let L = [], CUR = null;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function reach(T) { const p = world.player, seen = new Set(), [c, r] = cellOf(p.x, p.y), q = [[c, r]]; if (!walkable(T, c, r)) return null; seen.add(c + ',' + r);
    for (let i = 0; i < q.length && i < 60000; i++) { const [a, b] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (a + dx) + ',' + (b + dy); if (!seen.has(k) && walkable(T, a + dx, b + dy)) { seen.add(k); q.push([a + dx, b + dy]); } } } return seen; }
  function foot(o) { return [o.ax != null ? o.ax : o.x + o.w / 2, o.sy]; }
  function standBy(T, seen, x, y) { for (const [dx, dy] of [[0, 34], [46, 14], [-46, 14], [0, 56], [70, 0], [-70, 0], [60, 40], [-60, 40]]) { const [c, r] = cellOf(x + dx, y + dy); if (seen.has(c + ',' + r) && canStand(T, x + dx, y + dy)) return [x + dx, y + dy]; } return null; }
  // 看得见：树下站人的地方不能被前面的树挡住，树干树冠也不能被挡掉太多；树前面越开阔分越高（-1 = 不要）
  function view(os, o, x, y, st, seen) { const big = os.filter(q => q !== o && q.w > 90 && q.h > 110 && q.sy > y + 2 && q.x < o.x + o.w + 60 && q.x + q.w > o.x - 60);
    const hit = (px, py) => big.some(q => px > q.x + q.w * .1 && px < q.x + q.w * .9 && py > q.y + q.h * .06 && py < q.y + q.h);
    for (const [dx, dy] of [[0, -4], [0, -45], [0, -85], [-30, 10], [30, 10]]) if (hit(st[0] + dx, st[1] + dy)) return -1;
    let cov = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (hit(o.x + o.w * (.15 + i * .175), o.y + o.h * (.1 + j * .2))) cov++; if (cov > 5) return -1;
    let n = 0, all = 0; for (let dx = -200; dx <= 200; dx += 40) for (let dy = 20; dy <= 220; dy += 40) { all++; const [c, r] = cellOf(x + dx, y + dy); if (seen.has(c + ',' + r) && !hit(x + dx, y + dy - 30)) n++; } return n / all < .33 ? -1 : n / all - cov * .02; }
  function setup(m) { L = []; CUR = m; const C = MAPS[m]; if (!C || !world.map || !world.map.T) return; const T = world.map.T, seen = reach(T); if (!seen) { CUR = null; return; }
    const os = (T.objs || []).filter(o => o.img && !o.flat), av = []; for (const e of TMAPS[m].exits || []) if (e.x != null) av.push([(e.x + (e.w || 1) / 2) * CS, (e.y + (e.h || 1) / 2) * CS, 260]);
    for (const a of world.actors || []) if (a.npc && !a.r964) av.push([a.x, a.y, 150]);
    for (const o of T.objs || []) if (/_lion|_roc_|_lizard|_toad|_rhino|_king_/.test(o.img || '')) av.push([o.x + o.w / 2, o.sy, 330]);   // 妖王身边不放
    const HID = new Set(); (C.hide || []).forEach(h => { for (const o of os) if (h.re.test(o.img)) HID.add(o); });
    const cand = []; for (const o of os) { const k = Object.keys(KIND).find(k => KIND[k].re.test(o.img)); if (!k || o.w < 120 || HID.has(o)) continue; const [x, y] = foot(o), st = standBy(T, seen, x, y); if (!st || av.some(([a, b, d]) => Math.hypot(a - x, b - y) < d)) continue; const sc = view(os, o, x, y, st, seen); if (sc < 0) continue; cand.push({ o, k, x, y, st, sc, h: hash(m + (o.uid || o.x + ',' + o.y)) }); }
    // 前面开阔的先挑；三种树轮着来
    cand.sort((a, b) => b.sc - a.sc || a.h - b.h); { const by = Object.keys(KIND).map(k => cand.filter(c => c.k === k)), mix = []; for (let i = 0; by.some(l => i < l.length); i++) for (const l of by) if (l[i]) mix.push(l[i]); cand.splice(0, cand.length, ...mix); }
    const pick = gap => { for (const c of cand) { if (L.length >= C.n) break; if (L.includes(c) || L.some(q => Math.hypot(q.x - c.x, q.y - c.y) < gap)) continue; L.push(c); } }; pick(420); pick(260);
    L.forEach(c => { c.id = key(m, c.o.uid || c.h); });
    // 图标先叫出来，免得第一次掉东西时还是「材」字占位
    try { ctx.save(); for (const c of L) if (c.k) for (const [id] of KIND[c.k].drop) itemIcon(id, -900, -900, 8); ctx.restore(); } catch (e) {}
    (C.hide || []).forEach((h, i) => { const c = os.filter(o => h.re.test(o.img)).map(o => { const [x, y] = foot(o); return { o, x, y, st: standBy(T, seen, x, y), h: hash('x' + (o.uid || o.x)) }; }).filter(c => c.st).sort((a, b) => a.h - b.h)[0]; if (c) L.push(Object.assign(c, { hide: h, id: key(m, 'hide' + i) })); else console.warn('R964 藏宝没地方放', m, i); });
    for (const c of L) { const a = addActor('none', c.x, c.y, '', '#c9a86a'); a.r964 = c; c.a = a; a.h = 60; a.dir = 1; const o = c.o;
      a.npc = { key: 'none', name: c.hide ? '' : '树', noLabel: true, h: 60, wander: false, talk: async () => { await (c.hide ? dig(c) : shake(c)); return true; } };
      // 整棵树都能点：离得近才接管点击，远了照常走路
      Object.defineProperty(a.npc, 'tapRect', { get() { const p = world.player; if (!p || Math.hypot(p.x - c.x, p.y - c.y) > TAP || (c.hide ? ST().hid[c.id] : !ready(c.id))) return null; return c.hide ? [c.x - 60, c.y - 90, c.x + 60, c.y + 24] : [o.x + o.w * .08, o.y + o.h * .04, o.x + o.w * .92, o.y + o.h + 10]; } }); }
  }
  tileSetMap = (orig => function (m) { for (const c of L) if (c.o) c.o.shakeK = 0; L = []; CUR = null; const r = orig.apply(this, arguments); try { setup(m); } catch (e) { console.warn('R964', e); } return r; })(tileSetMap);

  // ---------- 摇 ----------
  const LEAF = [], FALL = []; const now = () => performance.now() / 1000, wait = ms => new Promise(r => setTimeout(r, ms));
  function leaves(c, n) { const o = c.o, col = KIND[c.k].leaf; for (let i = 0; i < n; i++) LEAF.push({ x: o.x + o.w * (.15 + Math.random() * .7), y: o.y + o.h * (.15 + Math.random() * .45), fy: c.y + 10 + Math.random() * 40, vy: 55 + Math.random() * 50, a: Math.random() * 6.3, s: 5 + Math.random() * 5, col: col[i % col.length], t0: now() + Math.random() * .5 }); }
  function roll(c) { const d = KIND[c.k].drop.filter(x => ITEM_DB[x[0]]), sum = d.reduce((s, x) => s + x[3], 0); let v = Math.random() * sum; for (const x of d) if ((v -= x[3]) <= 0) return [x[0], x[1] + Math.floor(Math.random() * (x[2] - x[1] + 1))]; return [d[0][0], 1]; }
  // 树上窜下山魈：这张图本来没有遇敌表，临时借一份给 mobFight 用，打完还回去
  async function ambush(mt) { const D = world.map && world.map.def; if (!D) return; const had = 'mobs' in D, old = D.mobs;
    const base = old || (TMAPS.xt_road && TMAPS.xt_road.mobs) || { bg: 'bg_mountain' };
    try { D.mobs = Object.assign({}, base, { n: 0, types: [mt] }); const R = Array.isArray(base.lvR) ? base.lvR : [S.hero.lv - 1, S.hero.lv], lv = Math.max(R[0], Math.min(R[1], S.hero.lv));
      await mobFight({ mob: mt, x: 0, y: 0, home: [0, 0], fire: { tier: 'green', lv, kind: 'beast', ph: 0 } }); }
    catch (e) { console.warn('R964 mob', e); world.locked = false; } finally { if (had) D.mobs = old; else delete D.mobs; } }
  async function shake(c, force) { if (!ready(c.id)) { try { toast('刚摇过，枝上空了', 1600); } catch (e) {} return; }
    const s = ST(); s.t[c.id] = Date.now(); s.w[c.id] = s.wins; c.sh = now(); leaves(c, 40); snd('sfx_swing', .35); await wait(620);
    const v = force == null ? Math.random() : force;
    if (v < P_MOB) { const D = (world.map || {}).def || {}, mt = D.mobs && (D.mobs.types || []).includes('spider') ? 'spider' : 'monkey'; try { toast('枝叶里窜下来一只' + (mt === 'monkey' ? '山魈' : '妖蛛') + '！', 1600); } catch (e) {} await wait(800); setTimeout(() => ambush(mt), 60); return; }
    if (v < P_MOB + P_NONE) { await wait(500); try { toast('落了一身叶子，什么也没有', 1800); } catch (e) {} return; }
    const [id, n] = roll(c), dx = (Math.random() < .5 ? -1 : 1) * (26 + Math.random() * 30); FALL.push({ id, x: c.x + dx, y0: c.o.y + c.o.h * .4, y1: c.y + 26, t0: now() }); await wait(760); snd('ui_confirm', .5); await wait(420);
    addItem(id, n); if (window.itemGet) await itemGet([{ icon: 'item:' + id, id, name: NM(id), count: '×' + n, desc: (ITEM_DB[id] || {}).desc || '' }], '树上摇下来的'); else try { toast('摇下来 ' + NM(id) + ' ×' + n, 2200); } catch (e) {} }   // 作者 12-23：摸到东西一律弹「获得物品」
  async function dig(c) { const s = ST(); if (s.hid[c.id]) return; s.hid[c.id] = 1; const show = []; for (const [id, n] of c.hide.item) { if (id === 'gold') { S.hero.gold += n; show.push({ icon: 'gold', id: 'gold', name: '灵石', count: '×' + n, desc: '' }); } else { addItem(id, n); show.push({ icon: 'item:' + id, id, name: NM(id), count: '×' + n, desc: (ITEM_DB[id] || {}).desc || '' }); } }
    snd('jingle_levelup', .5); if (window.itemGet) await itemGet(show, c.hide.word); else toast(c.hide.word, 2400); }

  // ---------- 画：抖、落叶、掉东西、小手 ----------
  drawActorT = (orig => function (a) { const c = a && a.r964; if (!c) return orig.apply(this, arguments); try { const p = world.player, t = now(), d = Math.hypot(p.x - c.x, p.y - c.y);
      if (c.hide) { if (ST().hid[c.id] || d > 420) return; const k = Math.pow(Math.max(0, Math.sin(t * 1.3 + c.h % 7)), 18); if (k > .02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const x = c.x + 14, y = c.y - 34, r = 5 + 9 * k; ctx.strokeStyle = `rgba(255,240,190,${k * .9})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); ctx.restore(); } return; }
      const rd = ready(c.id), free = !world.locked && !dialog, dt = c.sh ? t - c.sh : 9;
      c.o.shakeK = dt < 1 ? .05 * (1 - dt) : rd && d < NEAR && free ? .006 * Math.max(0, Math.sin(t * 2.2)) : 0;
      if (rd && d < NEAR && free && window.SEARCH_HAND) SEARCH_HAND(c.x, c.y - 96 + Math.sin(t * 3) * 3, t, '点一下 · 摇树'); } catch (e) {} })(drawActorT);
  // 落叶和掉落物画在人物上面：借玩家这一笔之后画
  drawActorT = (orig => function (a) { const r = orig.apply(this, arguments); if (!a || a !== world.player || !(LEAF.length || FALL.length)) return r; const t = now(); ctx.save();
    for (let i = LEAF.length - 1; i >= 0; i--) { const q = LEAF[i], dt = t - q.t0; if (dt < 0) continue; const y = Math.min(q.fy, q.y + q.vy * dt * (1 + dt * .6)), on = y >= q.fy; if (on && !q.g) q.g = t; const al = q.g ? 1 - (t - q.g) / 1.2 : 1; if (al <= 0) { LEAF.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha *= al; ctx.translate(q.x + (on ? 0 : Math.sin(dt * 4 + q.a) * 12), y); ctx.rotate(q.a + (q.g ? 0 : Math.sin(dt * 5) * .9)); ctx.fillStyle = q.col; ctx.beginPath(); ctx.ellipse(0, 0, q.s, q.s * .42, 0, 0, 7); ctx.fill(); ctx.restore(); }
    for (let i = FALL.length - 1; i >= 0; i--) { const q = FALL[i], dt = t - q.t0; if (dt > 1.5) { FALL.splice(i, 1); continue; } const u = dt / .5, y = u < 1 ? q.y0 + (q.y1 - q.y0) * u * u : q.y1 - Math.abs(Math.sin((dt - .5) * 7)) * 22 * Math.max(0, 1 - (dt - .5) * 1.6); ctx.save(); ctx.globalAlpha *= dt > 1.2 ? (1.5 - dt) / .3 : 1; try { itemIcon(q.id, q.x, y - 18, 19); } catch (e) {} ctx.restore(); }
    ctx.restore(); return r; })(drawActorT);
  if (typeof endBattle === 'function') endBattle = (o => async function (win) { const r = await o.apply(this, arguments); try { if (win) ST().wins++; } catch (e) {} return r; })(endBattle);

  // ---------- 测试面板 ----------
  if (window.SQ_TEST_LIST && window.SQ_GO) { const L0 = SQ_TEST_LIST, G0 = SQ_GO, B = Object.keys(MAPS).filter(m => TMAPS[m]).map(m => ({ id: 'r964_' + m, name: '摇树找东西（' + (TMAPS[m].name || TMAPS[m].title || m).replace(/^.*· /, '') + '）' }));
    window.SQ_TEST_LIST = () => { const out = L0(), g = out.find(([n]) => n === '野外'); if (g) g[1] = g[1].concat(B); else out.push(['野外', B]); return out; };
    window.SQ_GO = id => { const mm = /^r964_(.+)$/.exec(id || ''); if (!mm) return G0(id); const m = mm[1]; F().r964 = null; const M = TMAPS[m], s = M.start || Object.values(M.arrive || {})[0] || [10, 10]; goMap(m, s[0], s[1], 'down').then(() => { const p = world.player, T = world.map.T; if (!canStand(T, p.x, p.y)) { let b = null; for (let d = 40; d < 3000 && !b; d += 40) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * Math.PI / 8) * d, y = p.y + Math.sin(a * Math.PI / 8) * d; if (x > 60 && y > 60 && x < T.mw - 60 && y < T.mh - 60 && canStand(T, x, y)) { b = [x, y]; break; } } if (b) { p.x = b[0]; p.y = b[1]; world.cam = null; } } if (!L.length) setup(m); setTimeout(() => toast('走近会抖的树，点一下摇一摇', 2600), 900); }); }; }
  window.R964 = { MAPS, KIND, get list() { return L; }, setup, shake, dig, ready };
})();
