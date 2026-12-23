// ================= R1285 · 玄天城街上的行人走起来（作者 12-24：「街上闲逛的行人是应该走的，你看一下他走没走」）=================
// 病根：R295 那批路人（走路图早就画好了）和南边的挑夫，登记时都写成站着不动。
// 走法：一小段一小段地走——挑一个走得通的方向，多半往前、偶尔拐弯，走一段停下来看看两边，再走；各人快慢、停多久、走多远都不一样。
//   不进墙、不停在门口和出口、不停在别人跟前、不走到楼背后停着；离主角太近、有人找他说话、或者玩家点了他正走过来时，他就停下。
// 关掉：网址加 ?r1285off
(() => {
  'use strict';
  if (window.R1285 || new URLSearchParams(location.search).has('r1285off') || typeof tileUpdate !== 'function' || !TMAPS.xt_city) return;
  // sp 每秒走多少，far 离开原处最远多少，rest 停多久 [少, 多]，go 连着走几段才歇
  const WHO = {
    '跑腿报事的小孩': { sp: 78, far: 560, rest: [.8, 2.6], go: [2, 5] },
    '江湖郎中':       { sp: 38, far: 420, rest: [3, 7], go: [1, 3] },
    '卖炊饼的汉子':   { sp: 36, far: 420, rest: [3, 8], go: [1, 3] },
    '卖糖葫芦的老汉': { sp: 31, far: 340, rest: [4, 9], go: [1, 2] },
    '外乡散修女子':   { sp: 46, far: 480, rest: [2, 6], go: [2, 4] },
    '镖师':           { sp: 48, far: 380, rest: [3, 7], go: [1, 3] },
    '富家公子':       { sp: 34, far: 360, rest: [3, 8], go: [1, 3] },
    '落第老秀才':     { sp: 29, far: 300, rest: [4, 10], go: [1, 2] },
    '挑夫':           { sp: 40, far: 260, rest: [2, 6], go: [1, 3] },   // 「九灯拱一枢」要找他，走得近一些
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const D8 = ['right', 'down_right', 'down', 'down_left', 'left', 'up_left', 'up', 'up_right'];
  const dir8 = (dx, dy) => D8[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  // 停脚的地方：不挡门、不挤人、不被楼挡住
  function goodStop(T, a, x, y) {
    if (!canStand(T, x, y)) return false;
    for (const d of T.doors || []) {
      if (d.edge) { const cs = T.cs || 64; if (x > d.x * cs - 90 && x < (d.x + d.w) * cs + 90 && y > d.y * cs - 90 && y < (d.y + d.h) * cs + 90) return false; }
      else if (Math.abs(x - d.x - (d.rw || 30) / 2) < 100 && y > d.y - 40 && y < d.y + 150) return false;
    }
    for (const b of world.actors) if (b !== a && b !== world.player && b.follower == null && !(b.hidden && !b.npc) && Math.hypot(b.x - x, b.y - y) < 78) return false;
    for (const o of T.objs || []) if (!o.flat && o.w >= 90 && o.h >= 110 && (o.sy || 0) > y + 6 && x > o.x - 10 && x < o.x + o.w + 10 && y > o.y + 10 && y < o.sy) return false;
    return true;
  }
  // 路上不从站着的人身上踩过去
  function clearWay(a, x, y) {
    const dx = x - a.x, dy = y - a.y, l2 = dx * dx + dy * dy || 1;
    for (const b of world.actors) { if (b === a || b.hidden || b === world.player || b.follower != null || !b.npc) continue;
      const k = Math.max(0, Math.min(1, ((b.x - a.x) * dx + (b.y - a.y) * dy) / l2)); if (Math.hypot(a.x + dx * k - b.x, (a.y + dy * k - b.y) * 1.5) < 40) return false; }
    return true;
  }
  function choose(T, a, st, c) {
    const hx = st.home[0] - a.x, hy = st.home[1] - a.y, off = Math.hypot(hx, hy); let best = null, bs = -1e9;
    for (let i = 0; i < 14; i++) {
      const ang = st.ang == null || i > 9 ? rnd(0, Math.PI * 2) : st.ang + rnd(-1, 1) * (i < 5 ? .5 : 1.5), len = rnd(90, 260);
      const x = a.x + Math.cos(ang) * len, y = a.y + Math.sin(ang) * len, d = Math.hypot(x - st.home[0], y - st.home[1]);
      if (d > c.far && d > off || !lineFree(T, a.x, a.y, x, y) || !goodStop(T, a, x, y) || !clearWay(a, x, y)) continue;
      let turn = 0; if (st.ang != null) { turn = Math.abs(ang - st.ang) % (Math.PI * 2); if (turn > Math.PI) turn = Math.PI * 2 - turn; }
      const s = len * .5 - turn * 45 - Math.max(0, d - c.far * .6) * .8 + rnd(0, 70); if (s > bs) { bs = s; best = [x, y, ang]; }
    }
    return best;
  }
  function step(dt) {
    if (world.mapName !== 'xt_city' || !world.map || !world.map.T || !(dt > 0)) return; dt = Math.min(dt, .1);
    const T = world.map.T, p = world.player, talk = typeof dialog !== 'undefined' && dialog;
    for (const a of world.actors || []) { const n = a.npc, c = n && WHO[n.name]; if (!c || a.hidden || n._walkin || n._r504s) continue;
      let st = a._r1285;
      if (!st) { st = a._r1285 = { home: [a.x, a.y], rest: rnd(0, 3), left: 1, ang: null, look: rnd(1, 3), near: 0 }; n._r504w = n._r504w || {}; a.home = null; }   // _r504w 空表：只是告诉 R840 用走路图画他，不走 R504 的固定路线
      const face = () => { a.face = dir8(p.x - a.x, p.y - a.y); };
      if (a.talking || talk && talk.who === n.name) { a.moving = false; st.to = null; st.rest = Math.max(st.rest, 2); face(); continue; }
      if (S.menu || world.scripted || talk || (window.R840Walk && !R840Walk.ready(a))) { a.moving = false; continue; }
      if (world.pending && world.pending.a === a) { a.moving = false; face(); continue; }   // 玩家正朝他走过来
      if (!st.to) {
        a.moving = false; st.rest -= dt; st.look -= dt;
        if (st.look <= 0) { st.look = rnd(1.4, 3.6); const s = st.ang ?? Math.PI / 2, t = s + rnd(-1.3, 1.3); a.face = Math.random() < .3 ? 'down' : dir8(Math.cos(t), Math.sin(t)); }
        if (st.rest > 0) continue;
        const b = choose(T, a, st, c); if (!b) { st.rest = rnd(.8, 1.8); st.ang = null; continue; }
        st.to = [b[0], b[1]]; st.ang = b[2]; st.k = rnd(.88, 1.12); if (--st.left <= 0) st.left = Math.round(rnd(c.go[0], c.go[1]));
      }
      const dx = st.to[0] - a.x, dy = st.to[1] - a.y, l = Math.hypot(dx, dy);
      if (l < 2) { st.to = null; a.moving = false; st.rest = st.left <= 1 ? rnd(c.rest[0], c.rest[1]) : rnd(0, .12); st.look = rnd(.6, 1.8); continue; }
      const ahead = (x, y) => Math.hypot(x - a.x, (y - a.y) * 1.4) < 58 && (x - a.x) * dx + (y - a.y) * dy > 0;
      let block = ahead(p.x, p.y); if (!block) for (const b of world.actors) if (b !== a && b !== p && b.npc && !b.hidden && b.moving && ahead(b.x, b.y)) { block = true; break; }
      if (block) { a.moving = false; if ((st.near += dt) > 2.4) { st.near = 0; st.to = null; st.ang = st.ang + Math.PI * rnd(.6, 1.4); st.rest = rnd(.2, .8); } continue; } st.near = 0;
      const s = Math.min(l, c.sp * st.k * dt), nx = a.x + dx / l * s, ny = a.y + dy / l * s;
      if (!canStand(T, nx, ny)) { st.to = null; st.ang = null; a.moving = false; st.rest = .5; continue; }
      a.x = nx; a.y = ny; a.moving = true; a.face = dir8(dx, dy); if (Math.abs(dx) > 1) a.dir = dx > 0 ? 1 : -1;
    }
  }
  tileUpdate = (o => function (dt) { const r = o.apply(this, arguments); try { step(dt); } catch (e) {} return r; })(tileUpdate);
  // 青阳镇书生：说话时转向玩家（四向走路图，站定默认正脸）
  tileUpdate = (o => function () { const r = o.apply(this, arguments);
    try { if (world.mapName === 'qy_town') for (const a of world.actors) if (a.npc && a.npc.name === '书生') { const p = world.player; a.npc.face = a.talking && Math.abs(p.x - a.x) > Math.abs(p.y - a.y) * .7 ? (p.x < a.x ? 'left' : 'right') : 'down'; } } catch (e) {}
    return r; })(tileUpdate);
  // 书生原来没有登记走路图，走起来是一张静图平移；用现成的书生走路图（walk/scribe）
  for (const n of (TMAPS.qy_town && TMAPS.qy_town.npcs) || []) if (n.name === '书生' && !n.cx) n.cx = 'scribe';
  window.R1285 = { WHO };
})();
