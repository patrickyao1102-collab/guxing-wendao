// ================= R718 · 伏牛镇新地图（Codex R700 v8 接入包）只接地图，剧情以后由别的同事接（只进测试版）=================
// 十一个场景：主镇 / 镇外（外围）/ 镇西租院 / 镇外树林 / 刘府前院 / 正厅 / 内廊 / 员外卧房 / 刘恒房 / 后院 / 密室
// 数据：r718_funiu/maps.js（tools/r718_convert.py 从 Codex 包转出来：id 统一 r718_*，阻挡表 8px 一格、行程编码）
// 做法和玄天城、青阳镇一样走 bakedTileMap（整图地面 + 分层精灵按脚底 y 排序 + 8px 阻挡 + 矩形门），另加：
//   · 地面按 1024 切块，只解码屏幕附近几块（离开就丢），没到的块先用小预览顶着 —— 手机内存不比玄天城高
//   · 精灵进图前按图预载，换图把别的伏牛镇图的精灵放掉
//   · 汤摊 / 茶摊 16 帧动画、溪水流动、床下暗格 / 酒桌 / 木柜的状态帧、树林里银翼天鹏（在时挡路）
//   · 宝箱用引擎原生箱子，奖励先放占位；调查点只弹一句「剧情待接」，剧情同事接手时用 R718.hooks 接管
(function () {
  'use strict';
  const D = window.R718_DATA; if (!D || typeof TMAPS === 'undefined') return;
  const DIR = 'r718_funiu/', TILE = 1024;
  const LIT = { r718_edge: '?v=2', r718_west: '?v=2', r718_forest: '?v=2' };   // 12-25 镇外、镇西租院、镇外树林：地面亮一档，换了同名新图
  // 12-24 Codex R1160：八种房子（二层楼、窄楼、木匠铺、菜铺、布铺、陶瓷铺、月洞门院子、门楼）按民居、刘记药铺那套重画——原来黑粗描边、发橘、放大了发糊，还被拉扁拉长。
  // 新图按自己的宽高比摆，底边中点不动，宽窄和原来差不多；挡路格没动
  const NEWH = { r718_town_tower: .85, r718_town_narrow: .8, r718_town_carpenter: 1.08, r718_town_veg: 1.2, r718_town_cloth: 1.2, r718_town_pots: 1.02, r718_town_compound: 1.6, r718_town_gatehouse: 1.5 };
  for (const m of Object.values(D.maps)) for (const o of (m.baked && m.baked.objs) || []) { const A = NEWH[o.img]; if (!A) continue;
    const w = Math.max(o.w * .93, Math.min(o.w * 1.08, Math.sqrt(o.w * o.h * A))), h = w / A, cx = o.x + o.w / 2, b = o.y + o.h; o.x = cx - w / 2; o.y = b - h; o.w = w; o.h = h; }
  // 12-24 作者：「那个茶馆的人物太大了，不协调」→ Codex R1165：棚子和人分开画，人和叶孤星一般高，坐着的矮一截。
  // 一层一层叠：棚子 → 老板娘／师傅 → 桌面、锅台 → 茶客、汤勺；每样十二帧，各走各的快慢。[图, 左, 上, 宽, 高, 帧数, 每秒几帧]，相对摊子左上角
  const STACK = { r718_town_tea: [['r1165_tea_back', 0, 0, 340, 258, 1, 0], ['r1165_tea_pour', 134, 140, 72, 112, 12, 7], ['r1165_tea_front', 0, 0, 340, 258, 1, 0], ['r1165_tea_drink', 47, 144, 72, 112, 12, 6], ['r1165_tea_talk', 221, 144, 72, 112, 12, 8]],
    r718_town_soup: [['r1165_soup_back', 0, 0, 324, 260, 1, 0], ['r1165_soup_stir', 126, 143, 72, 112, 12, 9], ['r1165_soup_front', 0, 0, 324, 260, 1, 0], ['r1165_soup_ladle', 138, 187, 48, 20, 12, 9]] };
  for (const m of Object.values(D.maps)) for (const o of (m.baked && m.baked.objs) || []) { const L = STACK[o.img]; if (L) { o.stack = L; o.img = L[0][0]; delete o.frames; delete o.fps; } }
  // 12-24 作者：「还有没有别的地图画得过于大了，都可以改」→ 刘府的床、椅、柜、酒桌比人大将近一倍：镜头拉远（人在屏幕上大小不变，屋子和家具整体缩小）
  if (typeof MAP_ZOOM === 'object') for (const [k, z] of Object.entries({ r718_hall: .62, r718_master: .62, r718_heng: .62, r718_secret: .62, r718_front: .75, r718_rear: .75, r718_west: .75 })) { MAP_ZOOM[k] = z; if (z < .7) WIDE_OK[k] = 1; }
  for (const o of (D.maps.r718_heng ? D.maps.r718_heng.baked.objs : [])) if (o.id === 'wine1') { const q = .84, cx = o.x + o.w / 2, b = o.y + o.h; o.w *= q; o.h *= q; o.x = cx - o.w / 2; o.y = b - o.h; }
  // 12-25：刘府正厅、员外卧房、刘恒房的墙原来是四段贴的、接缝看得见，也太矮 → 换成一整幅（方府内室那套墙改成深红木、青绿梁、金麦穗），墙根落到 381，分昼夜；
  // 当中那块空墙：正厅的匾和屏风之间是描金雕花板，员外卧房挂仙鹤图，刘恒房挂山水。贴在墙上的都没有挡格。[名, 图, x, y, 宽, 高, 前后, 夜里那张]
  const LIUWALL = { r718_hall: ['liuban', 'r718_liu_ban', 656.25, 73.75, 288.75, 225, -9, 'r718_liu_ban_n'], r718_master: ['liucrane', 'r718_liu_crane', 672, 86, 256, 159, -9], r718_heng: ['liuscroll', 'r718_liu_scroll', 670, 92, 260, 167, -9] };
  for (const id in LIUWALL) { const B = D.maps[id] && D.maps[id].baked; if (!B) continue;
    const add = ([n, img, x, y, w, h, sy, nt]) => Object.assign({ id: n, uid: id + '_' + n, img, x, y, w, h, ax: x + w / 2, ay: y + h, sy, flat: true, flip: false }, nt ? { frames: [img, nt], tod: 1 } : {});
    B.objs = [add(['liuwall', 'r718_liu_wall', 0, 0, 1600, 421.25, -10, 'r718_liu_wall_n']), add(LIUWALL[id])].concat(B.objs.filter(o => o.id !== 'panel')); }
  const F = () => (S.flags = S.flags || {});
  const st = (k, d = 0) => (F()['r718_' + k] ?? d);
  const TITLE = { r718_town: '伏牛镇', r718_edge: '伏牛镇 · 镇外', r718_west: '伏牛镇 · 镇西租院', r718_forest: '伏牛镇 · 镇外树林', r718_front: '刘府 · 前院', r718_hall: '刘府 · 正厅',
    r718_passage: '刘府 · 内廊', r718_master: '刘府 · 员外卧房', r718_heng: '刘府 · 刘恒房', r718_rear: '刘府 · 后院', r718_secret: '刘府 · 密室' };
  // 宝箱占位奖励（Codex 定的「解毒散」「伏牛石坠」游戏里还没有，先用回春丹 / 大还丹顶着；正式物品出来后改这里）
  const CHEST_ITEMS = [[['gold', 300], ['p_small', 3]], [['p_big', 1]]];
  const spotName = p => ({
    '米缸 · 案后可得账角':'米缸', '床下暗格 · 开／关':'床下暗格', '酒桌 · 带人／无人':'酒桌',
    '开关木柜 · 查半片虎蛟鳞':'木柜', '兽火怪一':'一团兽火', '兽火怪二':'一团兽火'
  })[p.label] || p.label;
  const hooks = {};   // 剧情接手：R718.hooks.spot = async (地图, 点) => true 表示处理过；R718.hooks.enter = (地图) => {}
  const rleDec = b => { let s = '', ch = b.first; for (const n of b.runs) { s += ch.repeat(n); ch = ch === '1' ? '0' : '1'; } return s; };

  // ---------- 素材：按图预载 / 放掉 ----------
  const LIVE = new Map();   // 键 → Promise（已发起）
  const used = {};          // 图 → 精灵键集合
  for (const [id, m] of Object.entries(D.maps)) { const s = new Set(); for (const o of m.baked.objs) { if (o.img) s.add(o.img); for (const k of o.frames || []) s.add(k); for (const l of o.stack || []) s.add(l[0]); if (o.flow) s.add(o.flow.tile); } used[id] = s; }
  function loadImg(key, src) {
    if (IMG[key]) return Promise.resolve(IMG[key]);
    if (LIVE.has(key)) return LIVE.get(key);
    const p = new Promise(res => { const im = new Image(); im.onload = () => { const done = () => { if (LIVE.get(key) === p) IMG[key] = im; res(im); }; im.decode ? im.decode().then(done, done) : done(); }; im.onerror = () => { LIVE.delete(key); res(null); }; im.src = src; });
    LIVE.set(key, p); return p;
  }
  const pvKey = id => 'r718g_' + id;
  function loadPreview(id) { return loadImg(pvKey(id), DIR + D.maps[id].ground.pv + (LIT[id] || '')).then(im => { if (im) { im.__r718 = id; } return im; }); }
  function prep(id, x, y) {
    const ps = [loadPreview(id)]; for (const k of used[id]) ps.push(loadImg(k, DIR + 's/' + k + '.webp' + (NEWH[k] ? '?v=2' : '')));
    if (x != null) for (const t of D.maps[id].ground.tiles) if (Math.abs(t[1] + t[3] / 2 - x) < 1100 && Math.abs(t[2] + t[4] / 2 - y) < 800) ps.push(tileImg(id, t));
    return Promise.all(ps);
  }
  function release(keep) {   // 换图：只留当前伏牛镇图要用的
    const want = keep ? used[keep] : new Set();
    for (const k of [...LIVE.keys()]) { if (want.has(k) || (keep && k === pvKey(keep)) || /^r718t_/.test(k)) continue; LIVE.delete(k); delete IMG[k]; }
    for (const k of [...LIVE.keys()]) if (/^r718t_/.test(k) && (!keep || !k.startsWith('r718t_' + keep + '|'))) { LIVE.delete(k); delete IMG[k]; }
  }
  // ---------- 地面切块 ----------
  const tKey = (id, t) => 'r718t_' + id + '|' + t[0];
  const tileImg = (id, t) => loadImg(tKey(id, t), DIR + 'g/' + t[0] + '.webp' + (LIT[id] || ''));
  const KEEP_PAD = 384;   // 屏幕外这么远以内的块留着，再远就丢（手机内存）
  drawGroundVis = (o => function (g, cam) {
    if (!g || !g.__r718) return o.apply(this, arguments);
    const id = g.__r718, m = D.maps[id]; if (!m) return o.apply(this, arguments);
    const vw = W / VZ(), vh = H / VZ(), x0 = cam.x, y0 = cam.y, x1 = x0 + vw, y1 = y0 + vh;
    let miss = false;
    // fix1222d：镜头缩放后块边落在半像素上，两块之间会透出底下的黑，看着是一条细线 → 先垫一层同图的小预览，再画高清块
    { const k = g.width / m.baked.w, l = Math.max(0, x0 - 2), t = Math.max(0, y0 - 2), r = Math.min(m.baked.w, x1 + 2), b = Math.min(m.baked.h, y1 + 2);
      if (r > l && b > t) ctx.drawImage(g, l * k, t * k, (r - l) * k, (b - t) * k, l, t, r - l, b - t); }
    for (const t of m.ground.tiles) {
      const [, tx, ty, tw, th] = t, k = tKey(id, t);
      const inView = tx < x1 + 2 && tx + tw > x0 - 2 && ty < y1 + 2 && ty + th > y0 - 2;
      const near = tx < x1 + KEEP_PAD && tx + tw > x0 - KEEP_PAD && ty < y1 + KEEP_PAD && ty + th > y0 - KEEP_PAD;
      if (near) tileImg(id, t); else if (LIVE.has(k)) { LIVE.delete(k); delete IMG[k]; }
      if (!inView) continue;
      const im = IMG[k];
      if (im) ctx.drawImage(im, tx, ty, tw, th);
      else miss = true;
    }
    if (miss) window.__R718_MISS = (window.__R718_MISS || 0) + 1;
  })(drawGroundVis);

  // ---------- 地图定义 ----------
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // 开在北墙上的门：要朝门里（往上）走才进 —— 内廊里贴着墙走会误进员外卧房 / 刘恒房（门框判定 ±20px 正好盖住走廊上沿）
  const UP_ONLY = new Set(['r718_town:刘府前院', 'r718_front:入正厅', 'r718_passage:刘员外卧房', 'r718_passage:刘恒房', 'r718_rear:假山后的暗口']);
  for (const [id, m] of Object.entries(D.maps)) {
    const B = m.baked;
    const objs = B.objs.map(o => Object.assign({}, o, { r718: 1 }));
    const chests = m.chests.map((c, i) => ({ c: c.c, r: c.r, items: CHEST_ITEMS[i] || [['p_small', 1]], r718Label: c.label }));
    const spots = m.spots.map(p => ({ key: 'none', c: p.c, r: p.r, name: spotName(p), hidden: true, noLabel: true, h: 90, wander: false, talk: () => spotTalk(id, p) }));
    TMAPS[id] = {
      title: TITLE[id] || m.title, indoor: m.indoor, start: m.start, chests, npcs: spots, petals: !m.indoor && id !== 'r718_forest', leaves: id === 'r718_forest',
      baked: { ground: pvKey(id), w: B.w, h: B.h, cs: B.cs, cols: B.cols, rows: B.rows, blocked: rleDec(B.blocked), objs },
      doors: m.doors.map(d => Object.assign({}, d, UP_ONLY.has(id + ':' + d.label) ? { upOnly: true } : {})), exits: [],
      r718: { story: m.story, spots: m.spots, codexChests: m.chests, group: m.group },
      onEnter: async function () { if (hooks.enter) try { await hooks.enter(id); } catch (e) { console.warn('R718 enter', e); } },
    };
  }

  const WALL_BACK = { r718_hall: ['gold', 'bonsai'], r718_master: ['bed', 'wardrobe'], r718_heng: ['divan', 'bird'], r718_secret: ['cabinet0'], r718_rear: ['hut', 'millpond'] };
  // 阻挡补丁：站着的镇民 / 家丁脚下、宝箱、树林里的银翼天鹏（还在时）
  function patchBlock(def, T) {
    const id = def && def.name; if (!id || !D.maps[id]) return;
    const m = D.maps[id], cs = T.cs, set = (l, t, r, b, v) => { for (let y = Math.max(0, Math.floor(t / cs)); y <= Math.min(T.rows - 1, Math.floor(b / cs)); y++) for (let x = Math.max(0, Math.floor(l / cs)); x <= Math.min(T.cols - 1, Math.floor(r / cs)); x++) T.block[y][x] = v; };
    for (const [fx, fy] of m.folk) set(fx - 18, fy - 10, fx + 18, fy + 2, 1);
    for (const c of m.chests) { const x = (c.c + .5) * 64, y = (c.r + 1) * 64; set(x - 30, y - 22, x + 30, y - 2, 1); }
    if (m.rocBlock && !st('rocHidden')) { const [l, t, r, b] = m.rocBlock; set(l, t, r, b, 1); }
    // 靠墙的家具 / 棚子：Codex 只挡了底座，底座和墙之间那条缝能走进去，人就钻到床帐、柜子、屏风、棚顶后面去了（穿模）→ 把缝补上
    if (LIUWALL[id]) set(0, 0, T.mw - 1, 383, 1);   // 新墙的墙根
    const WB = WALL_BACK[id]; if (WB) for (const o of m.baked.objs) if (o.footprint && WB.includes(o.id)) { const [l, t, r] = o.footprint; set(l, o.y, r, t - 1, 1); }
  }
  bakedTileMap = (o => function (def) { const T = o.apply(this, arguments); try { if (def && def.r718) patchBlock(def, T); } catch (e) {} return T; })(bakedTileMap);

  // ---------- 画：动画帧 / 状态帧 / 流水 / 天鹏 ----------
  drawBaked = (o => function (ob, now) {
    if (!ob || !ob.r718) return o.apply(this, arguments);
    if (ob.flow) { const tile = IMG[ob.flow.tile]; if (!tile) return; const off = (now * ob.flow.speed) % tile.height;
      ctx.save(); ctx.beginPath(); ctx.rect(ob.x, ob.y, ob.w, ob.h); ctx.clip(); const pat = ctx.createPattern(tile, 'repeat'); ctx.translate(0, off); ctx.fillStyle = pat; ctx.fillRect(ob.x, ob.y - off, ob.w, ob.h + tile.height); ctx.restore(); return; }
    if (ob.id === 'roc' && st('rocHidden')) return;
    if (ob.stack) { for (const [k, x, y, w, h, n, fps] of ob.stack) { const im = IMG[k]; if (!im) { loadImg(k, DIR + 's/' + k + '.webp'); continue; } if (n === 1) o.call(this, Object.assign({}, ob, { img: k }), now); else { const fw = im.width / n, i = Math.floor(now * fps) % n; ctx.drawImage(im, i * fw, 0, fw, im.height, ob.x + x, ob.y + y, w, h); } } return; }
    let img = ob.img;
    if (ob.fps && ob.frames) img = ob.frames[Math.floor(now * ob.fps) % ob.frames.length];
    else if (ob.state && ob.frames) { const s = ob.state; const f = s === 'cupboard' ? (st('cupboard') ? (st('halfScale') ? 2 : 1) : 0) : st(s, s === 'drinking' ? 1 : 0); img = ob.frames[f] || ob.img; }
    else if (ob.tod) img = ob.frames[window.TOD && TOD() === 'night' ? 1 : 0];
    if (!IMG[img]) img = ob.img;
    return o.call(this, img === ob.img ? ob : Object.assign({}, ob, { img }), now);
  })(drawBaked);

  // ---------- 调查点（剧情待接；状态类的先能切换，方便看图）----------
  async function spotTalk(id, p) {
    if (hooks.spot) { try { if (await hooks.spot(id, p)) return true; } catch (e) { console.warn('R718 spot', e); } }
    const set = (k, v) => { F()['r718_' + k] = v; };
    if (p.state === 'drawer') { set('drawer', 1 - st('drawer')); toast(st('drawer') ? '床下暗格拉开了' : '暗格推了回去', 1400); }
    else if (p.state === 'drinking') { set('drinking', (st('drinking', 1) + 1) % 3); toast('桌上酒香未散。', 1400); }
    else if (p.state === 'cupboard') { if (!st('cupboard')) set('cupboard', 1); else if (!st('halfScale')) set('halfScale', 1); else { set('cupboard', 0); set('halfScale', 0); } toast(!st('cupboard') ? '木柜关上了' : st('halfScale') ? '柜里留着半片鳞印。' : '木柜打开了', 1400); }
    else if (/天鹏/.test(p.label)) { set('rocHidden', 1 - st('rocHidden')); const T = world.map && world.map.T; if (T) { const B = TMAPS[id].baked, cs = T.cs; for (let y = 0; y < T.rows; y++) for (let x = 0; x < T.cols; x++) T.block[y][x] = B.blocked.charCodeAt(y * T.cols + x) === 49 ? 1 : 0; patchBlock(TMAPS[id], T); } toast(st('rocHidden') ? '银翼天鹏飞走了' : '银翼天鹏落回来了', 1400); }
    else toast(spotName(p), 1600);
    return true;
  }

  // ---------- 进图：先把素材备好再换图；换完放掉别的伏牛镇图 ----------
  const isR = n => typeof n === 'string' && /^r718_/.test(n) && !!D.maps[n];
  const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  goMap = (o => async function (name, c, r) {
    if (isR(name)) { const was = world.locked; world.locked = true; try { await withTimeout(prep(name, (c + .5) * 64, (r + .8) * 64), 4000); } catch (e) {} world.locked = was; }
    return o.apply(this, arguments);
  })(goMap);
  tileSetMap = (o => function (name) {
    const r = o.apply(this, arguments);
    try { if (isR(name)) { release(name); prep(name, world.player.x, world.player.y); } else if (LIVE.size) release(null); } catch (e) {}
    return r;
  })(tileSetMap);

  // ---------- 配乐：镇上云间集，树林野外曲，刘府林府那首雅致曲，密室悬疑曲（别掉到「枫林」）----------
  if (typeof playBgm === 'function') playBgm = (o => function (n, force) {
    try {
      const m = (typeof world !== 'undefined' && world.mapName) || '';
      const inFight = typeof battle !== 'undefined' && battle;
      if (isR(m) && !inFight && (n === 'bgm_shanmen' || n === 'bgm_sect_fenglin' || (window.BGM29 && n === BGM29.T.sect))) {
        const T = (window.BGM29 && BGM29.T) || {};
        const k = m === 'r718_forest' ? T.wild : m === 'r718_secret' ? T.xtcase : /^r718_(town|edge|west)$/.test(m) ? T.qytown : T.linfu;
        if (k) n = k;
      }
    } catch (e) {}
    return o.call(this, n, force);
  })(playBgm);

  // ---------- 对外 ----------
  window.R718 = { hooks, prep, release, maps: Object.keys(D.maps), TITLE,
    go: async (id, x, y, face) => { id = id || 'r718_town'; const m = D.maps[id]; const [c, r] = x != null ? P(x, y) : m.start; await withTimeout(prep(id, (c + .5) * 64, (r + .8) * 64), 6000); tileSetMap(id, c, r, face || 'up'); },
    mem() { let n = 0, px = 0; for (const k of LIVE.keys()) { const im = IMG[k]; if (im) { n++; px += im.width * im.height; } } return { images: n, mb: +(px * 4 / 1048576).toFixed(1) }; } };

  // ---------- 测试面板 ----------
  try {
    const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r718]')) return;
      const h = document.createElement('h4'); h.textContent = '12-11 新加 · 伏牛镇新地图（R718，只接了地图，剧情以后接）'; h.setAttribute('data-r718', '1'); p.appendChild(h);
      const row = document.createElement('div'); row.className = 'row'; p.appendChild(row);
      const ready = () => { try { dialog = null; choice = null; sysPanel = null; } catch (e) {} S.scene = drawMap; S.started = true; S.hud = true; S.fade = 0; world.locked = false; };
      const mk = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = async () => { p.hidden = true; try { await fn(); ready(); } catch (e) { console.warn('R718 test', e); } }; row.appendChild(b); };
      mk('伏牛镇（地图试走）', () => R718.go('r718_town'));
      for (const id of Object.keys(D.maps)) if (id !== 'r718_town') mk('· ' + TITLE[id].replace(/^伏牛镇 · |^刘府 · /, ''), () => R718.go(id));
    };
    const watch = p => { add(); new MutationObserver(add).observe(p, { childList: true }); };
    const p0 = document.getElementById('dbgPanel');
    if (p0) watch(p0); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
  } catch (e) {}
})();
