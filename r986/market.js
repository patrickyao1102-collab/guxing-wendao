// R986 · 天剑集市：路人重新走起来、大帐篷里的掌柜回来（作者 12-22 23:41 反馈 11、13）
// 病根 ①：R777 换新图时把集市里所有人钉在固定点上（r779_maps.js bazaar() 把 R60_MARKET.actors 换成了一份不动的名单），老集市的闲逛路线就断了。
//   这里挑 8 位路人沿街闲逛，用各自现成的四向走路图（cx2/r60_life_visitor_*），步子按走过的距离换帧，不滑步；走累了停几秒。
//   摊主、任务里要站着等人的几位（阿石、赵婆婆、秦小婉、柳娘……）照旧站定。
// 病根 ②：西北那座蓝白大帐篷就是老集市的「丹药铺」，掌柜是老丹师；换新图时他被挪去了街口的丹药小摊，帐篷就空了。
//   现在老丹师回帐篷（丹药铺照开），街口小摊留一位药铺伙计，卖一样的药。
// 12-23 R1254：大帐篷改作寻宝阁，丹药只在街口那间小摊——老丹师站回摊前，伙计挪到摊子右边帮手。
// 关掉：网址加 ?r986off
(() => {
  'use strict';
  if (window.R986M || new URLSearchParams(location.search).has('r986off') || !window.R60_MARKET || !window.R779Maps || !TMAPS.tj_market) return;
  const ID = 'tj_market', P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // 路线：折线来回走。y 避开摊位、灯串柱子和固定站着的人
  const WALK = {
    'visitor-2': { sp: 88, pts: [[2060, 1700], [2060, 1910], [2620, 1910], [3300, 1890]] },               // 许言
    'visitor-4': { sp: 74, pts: [[1660, 1290], [2080, 1290], [2080, 1420], [2520, 1420]] },               // 散修老周
    'visitor-5': { sp: 92, pts: [[2440, 1870], [2440, 1360], [2900, 1330], [3700, 1330]] },               // 苏铃
    'visitor-6': { sp: 80, pts: [[1420, 2330], [2000, 2330], [2700, 2310], [3600, 2290]] },               // 挑夫大牛
    'visitor-7': { sp: 84, pts: [[3900, 1420], [3900, 1800], [3500, 1880], [2760, 1880]] },               // 绣娘阿芙
    'visitor-8': { sp: 98, pts: [[2440, 2640], [2440, 3150], [2200, 3190], [2160, 2420]] },               // 清风
    'visitor-10': { sp: 70, pts: [[2540, 3440], [2540, 2900], [2520, 2260], [2520, 1960]] },              // 老樵夫
    'visitor-11': { sp: 82, pts: [[3260, 3170], [3860, 3170], [3860, 3120], [3420, 3200]] },              // 小荷
  };
  const STALL = [1600, 3102], HELP = [1772, 3052];
  const STRIDE = 128;   // 走一整圈（六格两步）脚下大约迈过的距离
  let L = null, walkers = [];
  function place() {
    const life = R60_MARKET.actors(); if (!life || !life.length) return; L = life; walkers = [];
    const byId = {}; for (const p of life) byId[p.uid] = p;
    const boss = byId.npc_alchemist; if (boss && !boss.r986) { boss.r986 = 1; boss.anchor = [STALL[0], STALL[1] - 45]; }
    const T = world.map && world.map.T, B = R779Maps.get(ID), ok = p => { try { return B && B.valid ? B.valid(p) : true; } catch (e) { return true; } };
    for (const id in WALK) { const w = WALK[id], p = byId[id]; if (!w || !p) continue;
      // 折线拆成短步检查：走不过去的段就掐掉
      const pts = [w.pts[0]]; for (let i = 1; i < w.pts.length; i++) { const a = pts[pts.length - 1], b = w.pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12); let good = true; for (let k = 0; k <= n; k++) if (!ok([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])) { good = false; break; } if (good) pts.push(b); else { console.warn('R986 集市路线掐断', id, i); break; } }
      if (pts.length < 2) continue;
      const st = p.r986w || (p.r986w = { i: 0, dir: 1, rest: 1 + Math.random() * 4, d: 0 }); if (st.i >= pts.length) st.i = 0; if (!st.on) { st.on = 1; const k = Math.floor(Math.random() * pts.length); st.i = k; p.anchor = pts[k].slice(); }
      walkers.push({ p, pts, sp: w.sp, st }); }
    sync(T);
  }
  function sync(T) { if (!T || !L) return; for (const o of T.objs || []) if (o.r60 && o.pose) { const a = o.pose.anchor; if (o.pose.r986w || o.pose.r986) { o.sy = a[1]; o.x = a[0] - 68; o.y = a[1] - 160; o.ax = a[0]; } } }
  function step(dt) {
    const T = world.map && world.map.T, pl = world.player; if (!T) return; const hold = R60_MARKET.M.hold;
    for (const w of walkers) { const { p, pts, st } = w, a = p.anchor;
      const stop = () => { p.action = 'idle'; p.frame = 0; if (p.row === 1) { } };
      if (hold.has(p.uid) || dialog || world.locked && hold.size) { stop(); if (hold.has(p.uid)) { p.row = 0; p.flip = false; } continue; }
      if (st.rest > 0) { st.rest -= dt; stop(); p.row = 0; p.flip = false; continue; }
      let n = st.i + st.dir; if (n < 0 || n >= pts.length) { st.dir = -st.dir; n = st.i + st.dir; }
      const b = pts[n], dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy);
      if (D < 2) { st.i = n; if (Math.random() < .6) st.rest = 2 + Math.random() * 5; continue; }
      const s = Math.min(D, w.sp * dt), nx = a[0] + dx / D * s, ny = a[1] + dy / D * s;
      // 前面有人（主角或别的路人）就等一等；等久了从旁边错过去
      const near = (x, y) => Math.hypot(x - nx, (y - ny) * 1.6) < 62 && ((x - a[0]) * dx + (y - a[1]) * dy) > 0;
      let block = pl && near(pl.x, pl.y); if (!block) for (const q of walkers) if (q !== w && near(q.p.anchor[0], q.p.anchor[1])) { block = true; break; }
      if (block && (st.wait = (st.wait || 0) + dt) < 2.2) { stop(); continue; } if (!block) st.wait = 0;
      p.anchor[0] = nx; p.anchor[1] = ny; st.d += s; p.action = 'walk'; p.frame = 1 + Math.floor(st.d / STRIDE * 6) % 6;
      const row = Math.abs(dx) > Math.abs(dy) ? 2 : dy < 0 ? 1 : 0; p.row = row; p.flip = row === 2 && dx > 0;
    }
    sync(T);
  }
  // ---- 掌柜 / 伙计 ----
  function shops() {
    const D = TMAPS[ID]; if (!D || !R779Maps.ready.has(ID)) return; const ns = D.npcs || [];
    for (const n of ns) { if (n.name === '丹药铺' && !n.r986) { n.r986 = 1; const [c, r] = P(STALL[0], STALL[1]); n.c = c; n.r = r; } if (n.r60 === 'npc_alchemist' && !n.r986) { n.r986 = 1; const [c, r] = P(STALL[0], STALL[1] - 45); n.c = c; n.r = r; } }
    if (!ns.some(n => n.name === '药铺伙计')) { const [c, r] = P(HELP[0], HELP[1]); ns.push({ key: 'none', cx: 'scribe', c, r, h: 118, name: '药铺伙计', face: 'down', wander: false, r986: 1, talk: async () => { await R60_MARKET.shop('medicine'); } }); }
  }
  tileSetMap = (o => function (name) { if (name === ID) try { shops(); } catch (e) { console.warn('R986 shops', e); }
    const r = o.apply(this, arguments);
    if (name === ID) try { place(); } catch (e) { console.warn('R986 market', e); } else { walkers = []; }
    return r; })(tileSetMap);
  updateMap = (o => function (dt) { const r = o.apply(this, arguments); try { if (world.mapName === ID && walkers.length) step(Math.min(.05, dt || 0)); } catch (e) {} return r; })(updateMap);
  // 药铺伙计：用现成的「小弟子」站姿（r782 B4）
  if (window.R782 && typeof R782.render === 'function') drawActorT = (o => function (a) { if (a && a.npc && a.npc.name === '药铺伙计' && world.mapName === ID && R782.ready) return R782.render(o, this, arguments, 'B4'); return o.apply(this, arguments); })(drawActorT);
  window.R986M = { WALK, get walkers() { return walkers; }, place };
})();
