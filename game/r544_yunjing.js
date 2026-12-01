// ================= R544 · 后山云径：星湖断碑（中峰）+ 四象剑坪（上峰）（Codex R542，只进测试版）=================
// 作者 12-01：后山崖顶往东去落星坡，路上多两张图——景多、能走的地方少是对的（作者认可），路要宽、少拐。
// 走法：后山崖顶东边小路 → 中峰「星湖断碑」→ 双灯石阶 → 上峰「四象剑坪」→ 东云桥 → 落星坡；落星坡西口回上峰。
// 数据 r544_data.js（tools/r544_build.py 从 Codex 交付生成，比例 0.74 和崖顶、落星坡一致）。
// 会动的：星湖水面（12 帧交叉淡化）、泉瀑、宫灯火苗、宗门旗、九道剑环浑天仪、四象剑魂（静 / 亮：落星坡试剑过了之后常亮）。
// 代码美化：湖面游走的高光、崖边薄雾、偶尔飘起的光点、剑坪上慢慢掠过的云影。
(function () {
  const D = window.R544_DATA;
  if (!D || typeof TMAPS === 'undefined' || !TMAPS.tj_houshan || typeof IMG === 'undefined') return;
  const F = () => (S.flags = S.flags || {});
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const V = '?v=3', IDS = { B: 'tj_yj_b', C: 'tj_yj_c' }, LX = 'tj_luoxing';
  const IMS = [];
  const load = (k, s) => { if (IMG[k]) return; const im = new Image(); im.onload = () => { try { IMG[k] = im; } catch (e) {} }; im.src = s; IMS.push(im); };
  const lazy = key => { const d = D[key]; load('r544g_' + key, 'r544/' + key + '/g.webp' + V); load('r544a_' + key, 'r544/' + key + '/a.webp' + V); if (d.anims.some(a => a.over)) load('r544o_' + key, 'r544/' + key + '/over.webp' + V);
    for (const n in d.sheets) load('r544s_' + key + '_' + n, 'r544/' + key + '/' + d.sheets[n].file + V); };
  const near = (d, x, y) => { const ok = (px, py) => { const c = Math.floor(px / d.cs), r = Math.floor(py / d.cs); return c >= 0 && r >= 0 && c < d.cols && r < d.rows && d.blocked[r * d.cols + c] === '0'; };
    if (ok(x, y)) return [x, y]; for (let r = 8; r < 200; r += 8) for (let a = 0; a < 6.28; a += .35) { const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; if (ok(nx, ny)) return [Math.round(nx), Math.round(ny)]; } return [x, y]; };
  const lit = () => { const f = F(); return !!(f.yw_xingwolf || f.r544_lit); };   // 落星坡深处的试剑过了，剑魂常亮

  function build(key) {
    const d = D[key], objs = [];
    d.atlas.forEach((a, i) => objs.push({ bk: true, id: 'r544', uid: 'r544_' + key + '_' + i, img: 'r544a_' + key, x: a.x, y: a.y, w: a.s[2], h: a.s[3], sy: a.sy + (a.tie || 0) * .01, ax: a.x + a.s[2] / 2, ay: a.sy, flat: false, noBlock: true, noPre: true, _k: key, _s: a.s }));
    d.anims.forEach((a, i) => objs.push({ bk: true, id: 'r544an', uid: 'r544an_' + key + '_' + i, img: 'r544a_' + key, x: a.x, y: a.y, w: a.w, h: a.h, sy: a.flat ? a.sy : a.sy + (a.tie || 0) * .01, ax: a.x + a.w / 2, ay: a.sy, flat: !!a.flat, noBlock: true, noPre: true, _k: key, _a: a }));
    objs.push({ bk: true, id: 'r544fx', uid: 'r544fx_' + key, img: 'r544a_' + key, x: 0, y: 0, w: d.w, h: d.h, sy: 1, flat: true, noBlock: true, noPre: true, _k: key });        // 湖光、云影（在人脚下）
    objs.push({ bk: true, id: 'r544top', uid: 'r544top_' + key, img: 'r544a_' + key, x: 0, y: 0, w: d.w, h: d.h, sy: 1e7, flat: false, noBlock: true, noPre: true, _k: key }); // 薄雾、光点（在最上面）
    return objs;
  }
  const sp = (key, n) => { const d = D[key]; const s = d.spawns[n] || d.spawns.default; return P(...near(d, s[0], s[1])); };
  const ex = (key, pid, to, at, label, face) => { const d = D[key], p = d.points[pid].pos, c = Math.floor(p[0] / d.cs), r = Math.floor(p[1] / d.cs);
    return { x: Math.max(0, c - 2), y: Math.max(0, r - 2), w: 5, h: 5, to, at, face: face || 'down', label, spotAt: p }; };
  const HS = TMAPS.tj_houshan, LXM = TMAPS[LX];
  const BACK_HS = P(1500, 990);   // 回崖顶：东边小路传送阵西侧（和落星坡回来的同一处）
  for (const key of ['B', 'C']) { const d = D[key];
    TMAPS[IDS[key]] = { title: key === 'B' ? '天剑宗 · 后山云径 · 星湖' : '天剑宗 · 后山云径 · 四象剑坪', leaves: true,
      baked: { ground: 'r544g_' + key, w: d.w, h: d.h, cs: d.cs, cols: d.cols, rows: d.rows, blocked: d.blocked, objs: build(key), npcs: [], exits: [], inter: [], zones: [] },
      start: sp(key, 'default'), exits: [], chests: [], npcs: [] };
    try { if (typeof MAP_ZOOM === 'object' && MAP_ZOOM.tj_houshan) MAP_ZOOM[IDS[key]] = MAP_ZOOM.tj_houshan; } catch (e) {}
  }
  const TB = TMAPS[IDS.B], TC = TMAPS[IDS.C];
  TB.exits.push(ex('B', 'down_A', 'tj_houshan', BACK_HS, '西 · 后山崖顶', 'left'), ex('B', 'up_C', IDS.C, sp('C', 'from_B'), '上 · 四象剑坪', 'up'));
  TC.exits.push(ex('C', 'down_B', IDS.B, sp('B', 'from_C'), '下 · 星湖', 'down'));
  if (LXM) TC.exits.push(ex('C', 'east', LX, LXM.start, '东 · 落星坡', 'right'));
  // 断碑：只交代看得见的，碑文的来历留给以后
  const stele = D.B.points.read_stele.pos; TB.npcs.push({ key: 'none', name: '湖心断碑', hidden: true, h: 110, c: P(stele[0], stele[1])[0], r: P(stele[0], stele[1])[1],
    talk: async () => { await say('', '湖心小岛上立着半截古碑，上半截齐齐断去，像是被一剑斩开的。'); await say('', '剩下的碑文被湖水的潮气浸得发黑，隔着水看不清写的是什么。'); } });
  // 崖顶东口原来直通落星坡 → 改通星湖；落星坡西口原来回崖顶 → 改回四象剑坪
  for (const e of HS.exits || []) if (e.to === LX) { e.to = IDS.B; e.at = sp('B', 'from_A'); e.label = '东 · 后山云径'; }
  if (LXM) for (const e of LXM.exits || []) if (e.to === 'tj_houshan') { e.to = IDS.C; e.at = sp('C', 'from_slope'); e.label = '西 · 四象剑坪'; }

  // ---------- 画 ----------
  const frameOf = (s, ph, now) => (Math.floor(now * s.fps) + ph) % s.n;
  const blit = (k, n, s, fi, x, y, w, h, a) => { const im = IMG['r544s_' + k + '_' + n]; if (!im) return false; const sx = (fi % s.cols) * s.fw, sy = Math.floor(fi / s.cols) * s.fh;
    if (a != null) { ctx.save(); ctx.globalAlpha *= a; } ctx.drawImage(im, sx, sy, s.fw, s.fh, x, y, w, h); if (a != null) ctx.restore(); return true; };
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  drawBaked = (orig => function (o, now) {
    if (!o || !o._k) return orig.apply(this, arguments);
    const k = o._k, d = D[k];
    if (o.id === 'r544') { const im = IMG[o.img]; if (!im) return; const s = o._s; ctx.drawImage(im, s[0], s[1], s[2], s[3], o.x, o.y, o.w, o.h); return; }
    if (o.id === 'r544an' && o._a.over) { const im = IMG['r544o_' + k]; if (im) ctx.drawImage(im, 0, 0, d.w, d.h); return; }
    if (o.id === 'r544an') { const a = o._a; const st = a.states.bright && lit() ? 'bright' : 'idle'; const n = a.states[st] || a.states.idle; const s = d.sheets[n]; if (!s) return;
      if (a.xfade) { const t = now * s.fps + a.ph, f0 = Math.floor(t) % s.n, f1 = (f0 + 1) % s.n, m = t - Math.floor(t);
        if (blit(k, n, s, f0, o.x, o.y, o.w, o.h)) blit(k, n, s, f1, o.x, o.y, o.w, o.h, m); return; }
      blit(k, n, s, frameOf(s, a.ph, now), o.x, o.y, o.w, o.h); return; }
    if (o.id === 'r544fx') {   // 湖面高光 + 云影
      const lake = d.anims.find(a => a.xfade);
      if (lake) { ctx.save(); ctx.beginPath(); ctx.ellipse(lake.x + lake.w / 2, lake.y + lake.h * .52, lake.w * .43, lake.h * .4, 0, 0, 7); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) { const t = now * (.035 + rnd(i) * .03) + rnd(i + 9), x = lake.x + ((t % 1) * 1.3 - .15) * lake.w, y = lake.y + lake.h * (.25 + rnd(i + 3) * .55) + Math.sin(now * .7 + i) * 8;
          const g = ctx.createRadialGradient(x, y, 2, x, y, 90 + rnd(i + 5) * 70); g.addColorStop(0, 'rgba(255,255,240,.16)'); g.addColorStop(1, 'rgba(255,255,240,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1.8, .55); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, 160, 0, 7); ctx.fill(); ctx.restore(); }
        ctx.restore(); }
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      for (let i = 0; i < 3; i++) { const t = (now * .012 + rnd(i + 20)) % 1, x = -400 + t * (d.w + 800), y = d.h * (.2 + rnd(i + 30) * .6) + Math.sin(now * .05 + i) * 30, r = 260 + rnd(i + 40) * 160;
        const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, 'rgba(150,160,185,.22)'); g.addColorStop(1, 'rgba(150,160,185,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1.7, .8); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.restore(); return; }
    if (o.id === 'r544top') {   // 崖边薄雾 + 光点
      ctx.save();
      for (let i = 0; i < 5; i++) { const t = (now * (.008 + rnd(i) * .006) + rnd(i + 50)) % 1, x = -300 + t * (d.w + 600), edge = i % 2 ? d.h - 60 - rnd(i + 60) * 160 : 40 + rnd(i + 70) * 180, r = 220 + rnd(i + 80) * 140;
        const g = ctx.createRadialGradient(x, edge, 10, x, edge, r); g.addColorStop(0, 'rgba(255,255,255,.20)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.save(); ctx.translate(x, edge); ctx.scale(2.2, .7); ctx.translate(-x, -edge); ctx.beginPath(); ctx.arc(x, edge, r, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const life = 5 + rnd(i) * 5, t = ((now + rnd(i + 1) * life) % life) / life, x = rnd(i + 2) * d.w + Math.sin(now * .4 + i) * 20, y = d.h * (.15 + rnd(i + 3) * .8) - t * 90, a = Math.sin(t * Math.PI) * .55;
        ctx.fillStyle = `rgba(255,246,210,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.6 + rnd(i + 4) * 1.6, 0, 7); ctx.fill(); }
      ctx.restore(); return; }
    return orig.apply(this, arguments);
  })(drawBaked);

  // 进图时才载图（开局不占内存）
  tileSetMap = (orig => function (name) { if (name === IDS.B) lazy('B'); if (name === IDS.C) lazy('C'); return orig.apply(this, arguments); })(tileSetMap);
  window.R544 = { D, IDS, lazy };
})();
