// ================= R1029 · 天剑宗后山：妖兽不再缠人（作者 12-23 03:48：「有时候我走路老碰到妖兽，前面还行，后面就很烦了」）=================
// · 主路上不刷妖兽、它们闲逛也不走上来（第一章历练那段也算）。
// · 过了第一章的历练以后（early_pace.js 的 C 段）：不追人，走近了自己让开，碰到也不开打。想打，点它一下，人走过去才打。
//   身上有「大师兄的考校」时照旧碰到就打（那条要在后山打三团）。
// 关掉：网址加 ?calm1029off
(function () {
  'use strict';
  if (/[?&]calm1029off\b/.test(location.search) || typeof tileMobs !== 'function' || typeof TMAPS === 'undefined' || !TMAPS.tj_houshan || window.R1029) return;
  const MAP = 'tj_houshan', HS = TMAPS[MAP];
  // 主路（世界坐标，图宽 2462）：横贯中间的石路和听泉桥、往东上圆台的一段
  const ROAD = [[0, 985, 440, 1120], [430, 850, 1930, 1110], [1925, 760, 2190, 990]];
  const onRoad = (x, y) => ROAD.some(q => x > q[0] && x < q[2] && y > q[1] && y < q[3]);
  const cs = () => (typeof CS === 'number' ? CS : 64);
  const patch = () => { const M = HS.mobs; if (M && M.early && !M._r1029) { M._r1029 = 1; const z = M.zone; M.zone = (c, r) => (!z || z(c, r)) && !onRoad((c + .5) * cs(), (r + .8) * cs()); } return M; };
  const hunting = () => { const q = ((S.flags || {}).sq || {}).tj_beast; return !!(q && q.s === 1); };
  const calm = M => !!(M && M.early === 'C' && !hunting());
  let PICK = null, seen = null;
  // 点到妖兽身上（脚下往上一个身位都算）
  const hit = t => { let best = null, bd = 1e9; for (const a of world.mobs || []) { if (a.hidden) continue; const dx = Math.abs(t.x - a.x), dy = t.y - a.y; if (dx < 62 && dy < 34 && dy > -118) { const d = dx + Math.abs(dy + 40); if (d < bd) { bd = d; best = a; } } } return best; };
  tileMobs = (orig => function (dt, T, free) {
    if (!world || world.mapName !== MAP) return orig.apply(this, arguments);
    let M = null; try { M = patch(); for (const a of world.mobs || []) if (a.tx != null && onRoad(a.tx, a.ty) && !onRoad(a.x, a.y)) { a.tx = null; a.ty = null; a.moving = false; a.wait = .4; } } catch (e) {}
    if (!calm(M)) { PICK = null; return orig.apply(this, arguments); }
    const r = orig.call(this, dt, T, false); if (!free || world.locked || (typeof battle !== 'undefined' && battle)) return r;
    try {
      const p = world.player, w = world.walkTarget;
      if (w !== seen) { seen = w; PICK = w ? hit(w) : PICK; }                      // 新点了一下：点在妖兽身上就记住它，点在别处就算了
      if (!w && !(world.path && world.path.length) && p.moving) PICK = null;        // 推摇杆走开：不打了
      if (PICK && (PICK.hidden || !world.mobs.includes(PICK))) PICK = null;
      for (const a of world.mobs.slice()) { if (a.hidden) continue; const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy) || 1;
        if (a === PICK) { a.tx = null; a.ty = null; a.wait = .6; a.moving = false; a.dir = dx > 0 ? -1 : 1; if (d < 62) { PICK = null; world.path = null; world.walkTarget = null; mobFight(a); return r; }
          if (!(world.path && world.path.length) && d < 420) { const [sc, sr] = cellOf(p.x, p.y), [tc, tr] = cellOf(a.x, a.y), q = findPath(T, sc, sr, tc, tr); if (q && q.length > 1) world.path = smoothPath(T, p.x, p.y, q.slice(1)); else PICK = null; }
          continue; }
        if (d < 165) { a.tx = null; a.ty = null; a.wait = .5; const v = 128 * dt; let ok = false; const b = Math.atan2(dy, dx);
          for (const k of [0, .6, -.6, 1.2, -1.2]) { const x = a.x + Math.cos(b + k) * v, y = a.y + Math.sin(b + k) * v; if (canStand(T, x, y) && (!onRoad(x, y) || onRoad(a.x, a.y))) { a.x = x; a.y = y; a.dir = Math.cos(b + k) > 0 ? 1 : -1; ok = true; break; } }
          a.moving = ok; }
      }
    } catch (e) { console.warn('r1029', e); }
    return r; })(tileMobs);
  window.R1029 = { onRoad, calm: () => calm(HS.mobs), pick: () => PICK };
})();
