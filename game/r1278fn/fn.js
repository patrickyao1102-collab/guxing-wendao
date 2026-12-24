// ================= R1278 · 伏牛镇街上的镇民走起来（12-24：原来 27 位是九张不会动的小图；Codex 重画了九位，带走路图）=================
// 画法照 R1277，走法照 R1285：一段一段地走，停下来看看，再走；各人快慢、走多远、停多久都不一样。
// 一共 18 位：12 位在街上走，6 位站在摊位边和墙角（不走，轻轻呼吸，偶尔转头）。同一张图的两位分在镇子两头，不会同屏挨着。
//   不进墙、不停在门口和调查点、不停在别人跟前、不停在屋顶后面；对面有人就侧身绕过去，挨得太近就等一等。
// 走路图 7 列 × 3 行（下 / 上 / 左，右 = 左镜像），每格 160×240，脚底 y=232；第 0 列站立，1～6 列走路。按走过的距离换帧，脚不打滑。
// 他们没有台词，所以点不了；演剧情时和原来一样由剧情统一藏起来。关掉：网址加 ?r1278off（旧的 27 位照旧）
(() => {
  'use strict';
  const MAP = 'r718_town', TM = typeof TMAPS !== 'undefined' && TMAPS[MAP], RD = window.R718_DATA && R718_DATA.maps && R718_DATA.maps[MAP];
  if (window.R1278 || !TM || !TM.baked || !RD || typeof drawActorT !== 'function' || typeof tileUpdate !== 'function' || typeof tileSetMap !== 'function' || new URLSearchParams(location.search).has('r1278off')) return;
  const V = '?v=1', SZ = .47;   // SZ 起始大小，外层 r1219height 会按身高再校准
  // sp 每秒走多少，cy 六帧走一轮走多远，len 一段走多长，go 连着走几段才歇，rest 歇几秒
  const WHO = [
    { n: '提篮妇人',       sp: 62,  cy: 82, len: [130, 320], go: [1, 3], rest: [2, 6] },
    { n: '拄杖老人',       sp: 36,  cy: 60, len: [80, 190],  go: [1, 2], rest: [4, 9] },
    { n: '挑菜担汉子',     sp: 74,  cy: 92, len: [280, 620], go: [2, 4], rest: [1.4, 3.4] },
    { n: '教书先生',       sp: 50,  cy: 78, len: [110, 260], go: [1, 3], rest: [3, 7] },
    { n: '小男孩',         sp: 128, cy: 96, len: [150, 420], go: [2, 5], rest: [.5, 1.6] },
    { n: '打伞姑娘',       sp: 52,  cy: 80, len: [120, 300], go: [1, 3], rest: [2.5, 6] },
    { n: '背包袱的老婆婆', sp: 35,  cy: 58, len: [80, 190],  go: [1, 2], rest: [4, 9] },
    { n: '扛锄头的农夫',   sp: 64,  cy: 88, len: [150, 360], go: [1, 3], rest: [2, 5] },
    { n: '摇扇书生',       sp: 46,  cy: 80, len: [110, 260], go: [1, 3], rest: [3, 7] },
  ];
  // 走着的：[谁, 活动范围 x0, y0, x1, y1]
  const WALK = [
    [0, 80, 1262, 900, 1530], [2, 80, 1262, 1750, 1530], [5, 950, 1262, 1800, 1530], [4, 1500, 1262, 2380, 1530], [1, 2380, 1262, 3100, 1530], [8, 3060, 1262, 3600, 1530],   // 主街，从西到东
    [3, 880, 700, 1400, 850], [6, 640, 700, 860, 1240], [5, 2980, 700, 3720, 850],                     // 北边两条街
    [4, 728, 2160, 856, 2820], [7, 1780, 1890, 2070, 2810], [2, 2100, 2318, 3760, 2378],              // 西路、中路南段、茶摊前那条街
  ];
  // 站着的：[谁, x, y, 平时朝哪, 偶尔朝哪]
  const STAND = [
    [0, 2230, 1912, 'up', ['right', 'left']],      // 菜摊前挑菜
    [1, 2372, 2322, 'right', ['down', 'left']],    // 茶摊边上
    [3, 1440, 2348, 'right', []], [8, 1518, 2348, 'left', []],   // 客栈外面说话的两位
    [6, 3540, 1290, 'down', ['left', 'right']],    // 药铺旁边歇脚
    [7, 2200, 1262, 'up', ['down', 'left']],       // 看木匠干活
  ];
  const STALL = [[1625, 1262], [2200, 1262], [980, 1262]];   // 停在铺子跟前时，转过去看看
  const KEEP = (RD.doors || []).concat(RD.spots || []).map(d => [d.x, d.y]);   // 门和调查点
  // 旧的 27 张小图拿掉；脚下那一小块阻挡换成现在站着的 6 位（r718_funiu.js 每次进图按这张表铺）
  TM.baked.objs = TM.baked.objs.filter(o => o.id !== 'folk');
  RD.folk = STAND.map(s => [s[1], s[2]]);
  // 身高：站直的人占一格的几成（打伞的不算伞，跑步弯腰的不拉高）。r1219height 是后写的算数，先写通用的、再写个别的
  (window.HEIGHT_CELL = window.HEIGHT_CELL || []).push([/r1278fn\/walk_fn/, 210 / 240], [/r1278fn\/walk_fn4/, 146 / 240], [/r1278fn\/walk_fn5/, 199 / 240]);

  let IM = {};
  const get = k => { let o = IM[k]; if (!o) { o = IM[k] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1278fn/walk_fn' + k + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  const rnd = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.floor(Math.random() * L.length)];
  const face4 = (dx, dy, f) => Math.abs(dx) > Math.abs(dy) * (f === 'left' || f === 'right' ? .75 : 1.25) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';   // 带一点回差，斜着走不会来回翻
  const isMan = b => !b.hidden && (b === world.player || b.follower != null || b._fn || b.npc && !b.npc.hidden);
  // 停脚的地方：不挡门、不挤人、不在屋顶后面
  function goodStop(T, a, x, y) {
    if (!canStand(T, x, y)) return false;
    for (const [kx, ky] of KEEP) if (Math.abs(x - kx) < 110 && y > ky - 90 && y < ky + 110) return false;
    for (const b of world.actors) if (b !== a && isMan(b) && Math.hypot(b.x - x, b.y - y) < 92) return false;
    for (const b of world.actors) if (b !== a && b._fn && b._fn.to && Math.hypot(b._fn.to[0] - x, b._fn.to[1] - y) < 92) return false;   // 别人正要去的地方也让开
    for (const o of T.objs || []) if (!o.flat && o.w >= 90 && o.h >= 110 && (o.sy || 0) > y + 6 && x > o.x - 10 && x < o.x + o.w + 10 && y > o.y + 6 && y < o.sy) return false;
    return true;
  }
  // 路上不从站着的人身上踩过去
  function clearWay(a, x, y) {
    const dx = x - a.x, dy = y - a.y, l2 = dx * dx + dy * dy || 1;
    for (const b of world.actors) { if (b === a || !b._fn && !b.npc || !isMan(b) || b.moving) continue;
      const k = Math.max(0, Math.min(1, ((b.x - a.x) * dx + (b.y - a.y) * dy) / l2)); if (Math.hypot(a.x + dx * k - b.x, (a.y + dy * k - b.y) * 1.5) < 44) return false; }
    return true;
  }
  function choose(T, a, st, c) {   // 多半往前，偶尔拐弯；街是横的就多横着走，路是竖的就多竖着走
    const [x0, y0, x1, y1] = st.box, w = x1 - x0, h = y1 - y0, m = c.len[0] + c.len[1], fx = h > w * 2 ? Math.min(.3, w * 1.8 / m) : 1, fy = w > h * 2 ? Math.min(.3, h * 1.8 / m) : 1; let best = null, bs = -1e9;
    for (let i = 0; i < 20; i++) {
      const g = st.ang == null || i > 13 ? rnd(0, 6.283) : st.ang + rnd(-1, 1) * (i < 8 ? .5 : 1.6), len = rnd(c.len[0], c.len[1]);
      const x = a.x + Math.cos(g) * len * fx, y = a.y + Math.sin(g) * len * fy, l = Math.hypot(x - a.x, y - a.y);
      if (x < x0 || x > x1 || y < y0 || y > y1 || l < c.len[0] * .55 || !lineFree(T, a.x, a.y, x, y) || !goodStop(T, a, x, y) || !clearWay(a, x, y)) continue;
      const ang = Math.atan2(y - a.y, x - a.x); let turn = 0; if (st.ang != null) { turn = Math.abs(ang - st.ang) % 6.283; if (turn > Math.PI) turn = 6.283 - turn; }
      const s = l * .4 - turn * 60 + rnd(0, 60); if (s > bs) { bs = s; best = [x, y, ang, turn]; }
    }
    return best;
  }
  const rest = (a, st, c) => { a.moving = false; st.to = null; st.left = 0; st.rest = rnd(c.rest[0], c.rest[1]); st.look = rnd(1, 2.4); if (STALL.some(s => Math.abs(s[0] - a.x) < 90 && a.y > s[1] - 20 && a.y < s[1] + 70)) { a.face = 'up'; st.look = rnd(2.4, 4); } };
  function step(dt) {
    if (world.mapName !== MAP || !world.map || !world.map.T || !(dt > 0)) return; dt = Math.min(dt, .1);
    const T = world.map.T, z = typeof AZ === 'function' ? AZ() : 1, still = S.menu || world.scripted || typeof dialog !== 'undefined' && dialog;
    for (const a of world.actors) { const st = a._fn; if (!st || a.hidden) continue; const c = WHO[st.k];
      if (still) { a.moving = false; continue; }
      if (!st.box) {   // 站着的：偶尔转头看一眼，再转回来
        if (st.alt.length && (st.look -= dt) <= 0) { const back = a.face !== st.face; a.face = back ? st.face : pick(st.alt); st.look = back ? rnd(5, 13) : rnd(1.6, 3.4); } continue; }
      if (!st.to) {
        a.moving = false; st.rest -= dt;
        if ((st.look -= dt) <= 0) { st.look = rnd(1.6, 3.8); a.face = pick(['down', 'down', 'left', 'right']); }
        if (st.rest > 0) continue;
        const b = choose(T, a, st, c); if (!b) { st.rest = rnd(.6, 1.4); st.ang = null; continue; }
        st.to = b; st.ang = b[2]; st.left = Math.round(rnd(c.go[0], c.go[1])); st.m = rnd(.9, 1.1); st.ph = .36; st.near = 0;   // 从收脚那一帧起步
      }
      const dx = st.to[0] - a.x, dy = st.to[1] - a.y, l = Math.hypot(dx, dy), v = c.sp * st.m * z * dt;
      if (l < Math.max(3, v)) {
        if (--st.left > 0) { const b = choose(T, a, st, c); if (b && (b[3] < 1.9 || st.k === 4)) { st.to = b; st.ang = b[2]; continue; } }   // 接着走，中间不停顿；要掉头的先歇一歇（小孩不用）
        rest(a, st, c); continue;
      }
      const ux = dx / l, uy = dy / l; let ex = 0, ey = 0, block = false;
      for (const b of world.actors) { if (b === a || !isMan(b)) continue; const rx = b.x - a.x, ry = b.y - a.y; if (Math.abs(rx) > 110 || Math.abs(ry) > 110) continue;
        const f = rx * ux + ry * uy, s = ux * ry - uy * rx, w = Math.abs(s); if (f <= 0 || f > 104 || w > 40) continue;   // f 在前方多远，s 偏哪边多少
        if (f < 34 && w < 18) block = true;
        const side = w < 4 ? st.side : s > 0 ? -1 : 1, q = (1 - w / 40) * (1 - f / 150) * 1.4; ex -= uy * side * q; ey += ux * side * q; }
      if (block) { a.moving = false; if ((st.near += dt) > 1.6) { st.near = 0; st.to = null; st.ang = (st.ang || 0) + Math.PI * rnd(.6, 1.4); st.rest = .1; } continue; }
      let mx = ux + ex, my = uy + ey; { const m = Math.hypot(mx, my) || 1; mx /= m; my /= m; }
      if (!canStand(T, a.x + mx * v, a.y + my * v)) { mx = ux; my = uy; }
      if (!canStand(T, a.x + mx * v, a.y + my * v)) { rest(a, st, c); st.ang = null; st.rest = .5; continue; }
      a.x += mx * v; a.y += my * v; a.moving = true; st.ph += v / (c.cy * z); a.face = face4(mx, my, a.face); if (Math.abs(mx) > .1) a.dir = mx > 0 ? 1 : -1;
    }
  }
  tileUpdate = (o => function (dt) { const r = o.apply(this, arguments); try { step(dt); } catch (e) {} return r; })(tileUpdate);

  const off = a => { const k = world.cam, z = VZ(); return !k || a.x < k.x - 90 || a.x > k.x + W / z + 90 || a.y < k.y - 20 || a.y > k.y + H / z + 150; };
  drawActorT = (o => function (a, now) {
    const st = a && a._fn; if (!st) return o.apply(this, arguments);
    const im = !a.hidden && get(st.k); if (!im || ctx.globalAlpha > 0 && off(a)) return;   // 屏幕外不画；外层量身高时是透明着画的，照样给它量
    const row = a.face === 'up' ? 1 : a.face === 'left' || a.face === 'right' ? 2 : 0, col = a.moving ? 1 + Math.floor(st.ph * 6) % 6 : 0, br = a.moving ? 0 : Math.sin(now * 1.7 + st.s);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, st.k === 4 ? 15 : 22, st.k === 4 ? 5 : 7, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); ctx.scale(SZ * (1 - .003 * br) * (a.face === 'right' ? -1 : 1), SZ * (1 + .006 * br));
    ctx.drawImage(im, col * 160, row * 240, 160, 240, -80, -232, 160, 240); ctx.restore();
  })(drawActorT);

  function place() {
    const T = world.map.T, add = (k, x, y, face, o) => { const a = { key: 'none', name: WHO[k].n, x, y, h: k === 4 ? 78 : 108, dir: 1, face, alpha: 1, moving: false }; a._fn = Object.assign({ k, s: rnd(0, 6), to: null, ang: null, rest: rnd(0, 2.5), look: rnd(1, 4), left: 0, near: 0, ph: 0, m: 1, side: Math.random() < .5 ? -1 : 1 }, o); world.actors.push(a); return a; };
    for (const [k, x, y, face, alt] of STAND) add(k, x, y, face, { face, alt, look: rnd(4, 11) });
    for (const [k, ...box] of WALK) for (let i = 0; i < 60; i++) { const x = rnd(box[0], box[2]), y = rnd(box[1], box[3]); if (goodStop(T, null, x, y)) { add(k, x, y, pick(['down', 'left', 'right']), { box }); break; } }
  }
  tileSetMap = (o => function (name) { const r = o.apply(this, arguments);
    try { if (/^r718_/.test(name)) { for (let k = 0; k < WHO.length; k++) get(k); if (name === MAP) place(); } else IM = {}; } catch (e) { console.warn('R1278', e); }   // 进伏牛镇任何一张图就先下图；离开就放掉
    return r; })(tileSetMap);
  window.R1278 = { WHO, WALK, STAND, step, get };
})();
