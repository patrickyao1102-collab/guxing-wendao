// ================= R284 · 大地图（M 键）点哪儿，人就自己走过去 =================
// 作者 11-15：「我希望在我们的 M 键，就是那个大地图上面，我们设置一个点击就可以自动走到那个位置的功能」。
//   · 大地图开着时，点圆盘里面 → 关掉大地图，人沿着能走的路自己走过去（点到房子、树、水上，就走到离那儿最近、走得到的地方）；
//   · 点圆盘外面 → 跟以前一样，关掉大地图；
//   · 迷宫类地图开着迷雾时，还没去过的黑处点了不走（提示一句）；
//   · 剧情锁住、对话中、战斗中都不动。走的途中自己推摇杆 / 点地面就照常改道。
(function () {
  if (typeof updateMap !== 'function' || !window.MM_API) return;
  const A = window.MM_API, MM = A.MM;
  // fix1222f：大地图改成方框，按地图长宽铺满（画的那份在 index.html drawMinimap，两边都读这里）
  const inTower = () => { try { return !!((window.R443 && R443.curZ()) || (window.R469 && R469.cur())); } catch (e) { return false; } };
  // 万妖塔没打过首领的层，大地图故意全黑、不给看路（r443 / r469 自己画黑圆盘）：那时照原来的圆盘走
  const darkTower = () => { try { const f = S.flags || {}, q = window.R469 && R469.cur(); return !!((window.R443 && R443.curZ() && !f.tw_clear_1) || (q && !f['tw_clear_' + q[0]])); } catch (e) { return false; } };
  window.MM_BIG_GEO = th => { if (darkTower()) return { cx: W / 2, cy: H / 2 + 10, k: 250 / (Math.max(th.mw, th.mh) * .56), hw: 250, hh: 250, circ: 1 }; const k = Math.min(1120 / th.mw, 550 / th.mh); return { cx: W / 2, cy: 345, k, hw: th.mw * k / 2, hh: th.mh * k / 2 }; };
  let SHOWN = false;
  if (typeof frameInner === 'function') frameInner = (o => function () { window.MM_WANT = 0; const r = o.apply(this, arguments);
    SHOWN = false; if (window.MM_WANT && MM.big && !(S.fade > .5) && window.R34_MINIMAP) { SHOWN = true; window.MM_TOP = 1; try { R34_MINIMAP(); } finally { window.MM_TOP = 0; window.MM_WANT = 0; } } return r; })(frameInner);
  // 大地图开着：点按只归大地图，不会点到底下藏着的任务栏、按钮
  window.addEventListener('pointerdown', e => { if (!MM.big || !SHOWN || e.target !== cv || S.menu || dialog || choice || world.locked) return; e.stopImmediatePropagation(); e.preventDefault(); input.tapped = null;
    if (inTower() || !bigTap(toLogical(e))) { MM.big = false; playSnd('ui_click'); } }, true);
  const geo = () => { const T = world.map.T, th = A.thumb(world.mapName, T), B = MM_BIG_GEO(th), { cx, cy, k } = B;
    return { T, hw: B.hw, hh: B.hh, cx, cy, k, ox: (th.x0 || 0) + th.mw / 2, oy: th.mh / 2 }; };
  let mark = null, talk = null;   // 点下去的位置，地面上闪一下金圈
  function bigTap(t) { const g = geo(); if (Math.abs(t.x - g.cx) >= g.hw || Math.abs(t.y - g.cy) >= g.hh) return false;
        input.tapped = null; MM.big = false;
        let wx = g.ox + (t.x - g.cx) / g.k, wy = g.oy + (t.y - g.cy) / g.k; talk = null;
        // 点在某个人的小点 / 名字上 → 走到他跟前，到了直接开口
        const toM = (x, y) => [g.cx + (x - g.ox) * g.k, g.cy + (y - g.oy) * g.k];
        const who = (world.actors || []).filter(a => a.npc && !a.hidden && !a.mob && !a.follower && a !== world.player).map(a => { const [u, v] = toM(a.x, a.y); return [a, Math.min(Math.hypot(u - t.x, v - t.y), Math.hypot(u - t.x, v - 22 - t.y))]; }).filter(z => z[1] < 13).sort((a, b) => a[1] - b[1])[0];
        if (who) { talk = who[0]; wx = talk.x; wy = talk.y + 40; }
        if (!A.seen(world.mapName, wx, wy)) { playSnd('ui_click'); toast('那儿还没去过，看不清路', 1600); return true; }
        try { if (window.QUEST_NAV) QUEST_NAV.on = false; } catch (e) {}
        const ok = window.QUEST_NAV && QUEST_NAV.walkTo ? QUEST_NAV.walkTo(wx, wy, talk ? 2 : 1) : false; if (!ok) talk = null;
        if (QUEST_NAV) QUEST_NAV.arrive = null;
        if (ok) { playSnd('ui_click'); mark = { x: wx, y: wy, t: performance.now(), m: world.mapName }; toast(talk ? '自动寻路：去找' + String(talk.npc.name || '').split('·').pop().trim() : '自动寻路中……', 1000); }
        return true; }
  updateMap = (orig => function (dt) {
    const t = input.tapped;
    if (t && MM.big && world.map && world.map.tile && world.player && !S.menu && !dialog && !choice && !world.locked && bigTap(t)) return;
    { const K = input.keys || {}; if (talk && (input.tapped || MM.big || K.ArrowLeft || K.ArrowRight || K.ArrowUp || K.ArrowDown || K.w || K.a || K.s || K.d)) talk = null; }   // 半路自己点了别处：不再去找那个人
    const r = orig(dt);
    if (talk && world.player && !world.path && !world.locked && !dialog && !choice) { const a = talk; talk = null;
      if ((world.actors || []).includes(a) && Math.hypot(a.x - world.player.x, a.y - world.player.y) < 130) try { doInteract({ type: 'npc', a }); } catch (e) {} }
    return r;
  })(updateMap);
  window.MM_BIG_HINT = () => (inTower() ? '点任意处关闭' : GX_TOUCH ? '点地图走过去，点外面关闭' : '点地图走过去，点外面或按 M 键关闭') + '　·　红叹号主线，蓝叹号支线，菱形出口';
  // 目的地金圈（画在地面上，1.6 秒淡掉；人走到前就一直在）
  if (typeof drawMapHud === 'function') drawMapHud = (o => function () { o.apply(this, arguments);
    if (!mark || !world.map || world.mapName !== mark.m) { mark = null; return; } const age = (performance.now() - mark.t) / 1000; if (!world.path && age > .6 || age > 30) { mark = null; return; }
    try { const z = VZ(), C = world.cam || { x: 0, y: 0 }, sx = (mark.x - C.x) * z, sy = (mark.y - C.y) * z, a = Math.max(.35, 1 - age / 1.6), r = 16 + Math.sin(age * 6) * 3;
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,200,80,.9)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(sx, sy, r * z, r * .5 * z, 0, 0, 7); ctx.stroke(); ctx.restore(); } catch (e) {} })(drawMapHud);
})();
