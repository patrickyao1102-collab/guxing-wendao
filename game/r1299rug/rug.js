// ================= R1299 · 屋子门口的石台阶换成传送阵地毯（作者 12-24 17:08）=================
// 「有些房间里那个石头台阶去掉，看得很违和。搞一个地毯，地毯上面画个传送法阵，就可以代表了。每个地图地毯可以相同，又可以突出自己的特色。」
// 每间屋子朝外的那个门：先把画死在地面里的台阶盖掉（从同一张地面图上方取一条一样宽的地板补上），再铺一块织着传送法阵的地毯（Codex R1162，十二款），
// 往上飘的光点、地名照旧。只换样子，出口位置、碰撞一格没动。关掉：网址加 ?r1299off
// 18:06 作者看了 1601–1606：「林府的地毯很违和，然后那个传送阵你就用之前那个蓝光就好了呀」→ 毯子上织的法阵去掉（素地），原来那圈蓝光照旧画在毯子正中；紫牡丹那款不用了，林府、大户按屋里那张大毯子的颜色配
// 18:20 作者：「有了地毯，两个门框子就可以取消掉了，不然看着好奇怪；弟子院门口那个门框还有那个围栏也取消，谁家房子里面围个围栏啊；阵法为什么没有换过去」
// → 屋里朝外那个门：门扇、门框、门柱、矮栏全拿掉，地板铺到图底（f/ 里每间一条，板缝和明暗接好了的，分昼夜）；毯子上的传送阵换成外面用的那个蓝光法阵；空出来的地板能走
(function () {
  'use strict';
  if (window.R1299 || typeof window.R277_EDGE !== 'function' || typeof TMAPS === 'undefined' || new URLSearchParams(location.search).has('r1299off')) return;
  // 哪间屋子用哪款
  const KIND = [
    ['gamble', /^qy_changle/], ['lotus', /^(qy_yicui|xt_teahouse)/], ['treasure', /^(xt_wanbao|qy_treasure|xt_auction|xt_manor_treasury)/],
    ['inn', /^(qy_inn|qy_tavern|qy_tea|qy_grocery|xt_inn)/], ['herb', /^(qy_herb|xt_danxia)/], ['forge', /^(qy_smith|xt_bing)/],
['silk', /^(xt_chengyi|xt_caifeng|xt_yanzhi|qingzhu_room_(xiaotao|qinghe)|lin_guest_xue)$/], ['sect', /^(tj_|xt_sect|r634_study|qingzhu_)/],
    ['office', /^(ml_(?!huapo)|m_cy_(council|study)$)/], ['home', /^m_cy_(bedroom|kitchen|guest|guiying)$/], ['home', /^dx_(east|kitchen|mainroom)$/], ['treasure', /^r718_(hall|master)$/], ['common', /^r718_(heng|secret)$/], ['common', /^(lin_study|dh_xie|dh_fang)/], ['lotus', /^(lin_guest_east|lin_teahouse|dh_song|xt_manor_recovery)/], ['home', /^(qy_home|qy_house|xt_home|ml_huapo|qy_chehome|lin_servants|lin_service|lin_yi_room)/], ['treasure', /^(lin_|dh_|xt_manor)/] ];
  // 台阶在哪（像素）：[左, 右, 台阶最上沿, 从同一张地面的哪里取地板 x, y]；没列的屋子没有画死的台阶
  const STEP = {"qingzhu_room_qinghe":[356,476,747,226,747],"qingzhu_room_xiaotao":[356,476,747,226,747],"qingzhu_kitchen":[357,475,748,232,748],"qingzhu_room_afu":[353,479,755,220,755]};
  // 毯子宽（默认 236）；0＝这间不铺
  const WIDE = {"xt_wanbao":310,"xt_wanbao_store":270,"qy_yicui_2f":220,"xt_auction":0,"m_cy_council":0,"xt_auction_vip":0,"xt_manor_hall":0,"tj_hall":0,"ml_yamen":0,"xt_sect_hall":0,"xt_chengyi":240,"xt_caifeng":240,"xt_yanzhi":240,"ml_cellar":0,"tj_library":0,"tj_forbidden":0,"xt_inn_room1":220,"xt_inn_room2":220,"xt_inn_room4":220,"xt_inn_room3":220,"qy_inn_s1":220,"qy_inn_s2":220,"qy_inn_s3":220,"qy_inn_room_a":220,"qy_inn_room_b":220,"qingzhu_kitchen":210,"xt_wanbao_vip":220,"qy_chehome":0,"qy_chehome_old":0,"xt_inn_corr":0,"xt_teahouse_2f":0};
  // 门口正中（像素）：有些屋子出口那几格和画上的门口差十几二十像素，毯子、光点、地名都对着画上的门口
  const MID = {"xt_wanbao_vip":860,"dh_fang":640,"dh_fang_in":640,"dh_han":640,"dh_han_in":640,"dh_song":640,"dh_song_in":640,"dh_tang":640,"dh_tang_in":640,"dh_xie":640,"dh_xie_in":640,"dh_zheng":640,"dh_zheng_in":640,"lin_guest_east":511,"lin_guest_west":512,"lin_guest_xue":512,"lin_manor":672,"lin_servants":512,"lin_service":508,"lin_study":512,"lin_teahouse":510,"lin_yi_room":512,"qingzhu_garden2_watch_room":402,"qingzhu_steward_room":416,"qy_grocery":480,"qy_herb":544,"qy_home_chen":576,"qy_home_li":576,"qy_home_sun":576,"qy_home_wang":574,"qy_house":416,"qy_smith":544,"qy_tavern":898,"qy_tea":574,"qy_treasure":542,"xt_home_feng":575,"xt_home_he":573,"xt_home_liang":577,"xt_home_liu":576,"xt_home_luo":562,"xt_home_qian":576,"xt_home_shen":576,"xt_home_xu":566,"xt_home_zhou":576,"xt_wanbao":897,"xt_wanbao_store":768,"qy_changle":671,"qy_changle_2f":576,"qy_yicui":672,"qy_yicui_2f":576,"xt_inn_room1":860,"xt_inn_room2":860,"xt_inn_room4":860,"xt_chengyi":688,"xt_caifeng":688,"xt_yanzhi":688,"qy_inn_room_a":860,"qy_inn_room_b":860,"tj_life_e1":672,"tj_life_e3":594,"tj_life_w1":672,"tj_life_w2":536,"tj_life_hall":1072,"xt_teahouse":672,"xt_inn_hall":864,"ml_huapo":470};
  // 铺到图底的地板：[从哪一行开始, 图宽]；NT＝有夜里那张
  const STRIP = {}, NT = /^(tj_life_|dh_|lin_|ml_huapo|qingzhu_|qy_(?!changle)|xt_home_)/;
  // 单独摆着的门扇、门框、门柱、矮栏、门槛、旧草垫：不画
  const HIDE_ID = /^(r347_entry_mat$|room_door_(light_)?front|entrance_280|s_entrance_170|front_wall_240|end_post_30|threshold_240|entry_post_|house_threshold_|cy_(study|bedroom|kitchen|guest|guiying)_front$|dx_(22|23|24|25|26|27|30|31|34|35|36)$)/, HIDE_IMG = { qy_grocery: ['r646_qy_grocery_0'], qy_tavern: ['r646_qy_tavern_13', 'r646_qy_tavern_14'] };
  const hid = (m, o) => HIDE_ID.test(o.id || '') || (HIDE_IMG[m] || []).includes(o.img);
  // 拿掉以后空出来的地板从哪一行起能走（没列的按 STRIP）
  const OPEN = { qy_changle_2f: 592, qy_tavern: 880, tj_life_hall: 1094, xt_manor_recovery: 570, xt_manor_treasury: 708, xt_home_zheng: 776, xt_home_song: 776, m_cy_study: 700, m_cy_bedroom: 700, m_cy_kitchen: 700, m_cy_guest: 700, m_cy_guiying: 700, qy_herb: 714, qy_tea: 712, qy_grocery: 648, qy_house: 568, qy_home_chen: 680, qy_home_li: 680, qy_home_sun: 680, lin_manor: 732, lin_guest_west: 702, lin_guest_east: 712, lin_guest_xue: 699, lin_study: 738, lin_yi_room: 692, lin_service: 759, lin_teahouse: 750, lin_servants: 730, qingzhu_steward_room: 728, qingzhu_garden2_watch_room: 706, xt_home_feng: 680, xt_home_he: 680, xt_home_liang: 680, xt_home_liu: 680, xt_home_luo: 680, xt_home_qian: 680, xt_home_shen: 680, xt_home_xu: 680, xt_home_zhou: 680, dh_fang_in: 882, dh_han: 882, dh_song_in: 870, dh_tang: 861, dh_tang_in: 851, dh_xie_in: 890, dh_zheng_in: 893, dh_fang: 846, dh_han_in: 879, dh_song: 857, dh_xie: 885, dh_zheng: 898, ml_huapo: 612, qy_home_wang: 680, qy_smith: 690, tj_life_e3: 566, tj_life_w2: 566, qy_inn: 1090, xt_inn_hall: 1090, xt_inn_room1: 860, xt_inn_room2: 860, xt_inn_room4: 860, xt_chengyi: 690, xt_caifeng: 690, xt_yanzhi: 690, qy_inn_room_a: 860, qy_inn_room_b: 860, xt_inn_room3: 800, qy_inn_s1: 800, qy_inn_s2: 800, qy_inn_s3: 800, xt_wanbao_vip: 900, qy_yicui_2f: 590, xt_danxia: 800 };
  // 毯子下沿（默认贴着图底）；触发格 [顶行, 行数]（落点都在触发格外面，不会一进门又出去）
  const LOW = { xt_inn_room1: 942, xt_inn_room2: 942, xt_inn_room4: 942, qy_inn_room_a: 942, qy_inn_room_b: 942, xt_danxia: 928, xt_teahouse: 754 };
  const ZONE = { xt_inn_room1: [27, 3], xt_inn_room2: [27, 3], xt_inn_room4: [27, 3], qy_inn_room_a: [27, 3], qy_inn_room_b: [27, 3], tj_life_e1: [19, 2], tj_life_w1: [19, 2], tj_life_e3: [20, 2], tj_life_w2: [20, 2], tj_life_hall: [40, 3], xt_teahouse: [87, 16] };
  const RV = '?v=2', RATIO = 304 / 720, IM = {};
  const kindOf = m => { for (const [k, re] of KIND) if (re.test(m)) return k; return null; };
  const get = k => { let o = IM[k]; if (!o) { o = IM[k] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1299rug/' + k + '.webp' + RV; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  const at = (m, T, x) => { const w = WIDE[m] === undefined ? 236 : WIDE[m], h = w * RATIO; return { x, y: (LOW[m] || T.mh) - h / 2 - 2, w, h }; };
  function rug(m, k, T, x, now) {
    const st = STEP[m], g = world.map && world.map.def && world.map.def.baked && IMG[world.map.def.baked.ground];
    if (st && g && g.width) { const [a, b, t, sx, sy] = st, s = g.width / T.mw, h = T.mh - t; ctx.drawImage(g, sx * s, sy * s, (b - a) * s, h * s, a, t, b - a, h); }
    const r = at(m, T, x), im = get(k); if (!im) return r; ctx.drawImage(im, r.x - r.w / 2, r.y - r.h / 2, r.w, r.h);
    return r;
  }
  window.R277_EDGE = (o => function (circle, T, d, x, y, now, f) {
    const m = world.mapName, k = d && d.edge && T && (y > T.mh - 190 || d.__r1299) && world.map && world.map.def && world.map.def.indoor && WIDE[m] !== 0 ? kindOf(m) : null;
    if (!k) return o.apply(this, arguments);
    if (!d.__r1299 && Math.abs(x - (MID[m] || x)) < 130) { d.__r1299 = 1; const r = at(m, T, 0); if (MID[m] !== undefined || LOW[m] || ZONE[m]) { x = MID[m] || x; y = LOW[m] || ZONE[m] ? Math.round(r.y) : y; d.spotAt = [x, y]; } }
    return o.call(this, (cx, cy, nw, ss, sm) => { const r = rug(m, k, T, cx, nw), y1 = r && get(k) && Math.abs(r.y - cy) < 60 ? r.y - 3 : cy; circle(cx, y1, nw, r ? r.w / 236 * .8 : ss, false); }, T, d, x, y, now, f);
  })(window.R277_EDGE);
  if (typeof lfxDoor === 'function') lfxDoor = (o => function (x, y, now, d) { if (d && d.__rug) { x = d.__rug[0]; y = d.__rug[1]; } return o.call(this, x, y, now, d); })(lfxDoor);
  const FL = {}, floor = f => { let o = FL[f]; if (!o) { o = FL[f] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1299rug/f/' + f + '.webp?v=1'; } return o.ok ? o.im : null; };
  const isN = m => { try { const g = IMG[TMAPS[m].baked.ground]; return !!(g && /(_n|N)\.webp/.test(g.src || '')); } catch (e) { return false; } };
  function ready(m) {
    const d = TMAPS[m]; if (!d || !d.indoor || WIDE[m] === 0) return; const k = kindOf(m); if (!k) return; get(k); const B = d.baked, Z = ZONE[m]; if (!B) return;
    if (STRIP[m]) { floor(m); if (NT.test(m)) floor(m + '_n'); }
    if (Z) for (const e of d.exits || []) if (!e.__r1299z && (e.y + (e.h || 1)) * B.cs > B.h - 190) { e.__r1299z = 1; e.y = Z[0]; e.h = Z[1]; if (MID[m] && e.w * B.cs > 230) { e.x = Math.floor(MID[m] / B.cs - 100 / B.cs); e.w = Math.ceil(200 / B.cs); } }
    if (m === 'xt_teahouse' && !d.__r1299s) { d.__r1299s = 1; if (d.start && (d.start[1] + .8) * 64 > 690) d.start = [d.start[0], 666 / 64 - .8]; }
    if (B.objs) B.objs = B.objs.filter(o => !hid(m, o));
  }
  // 图建好以后：藏起来的摆件从场景里拿掉；空出来的地板放开能走，还摆着的东西脚下照样挡
  function clear(m, T) {
    if (!T || T.__r1299h) return; T.__r1299h = 1; const d = TMAPS[m]; if (!d || !d.indoor || WIDE[m] === 0 || !kindOf(m)) return;
    if (T.objs) for (let i = T.objs.length - 1; i >= 0; i--) if (hid(m, T.objs[i])) T.objs.splice(i, 1);
    const y0 = OPEN[m] || (STRIP[m] && m !== 'xt_teahouse' ? STRIP[m][0] : 0); if (!y0 || !T.block) return; const cs = T.cs || d.baked.cs, r0 = Math.max(1, Math.floor(y0 / cs)), r1 = Math.floor(((LOW[m] || T.mh) - 16) / cs);
    for (let c = 0; c < T.block[0].length; c++) { let f = r0 - 1; while (f > r0 - 1 - 48 / cs && T.block[f] && T.block[f][c]) f--; if (!T.block[f] || T.block[f][c]) continue; for (let r = f; r <= r1 && T.block[r]; r++) T.block[r][c] = 0; }
    for (const o of T.objs || []) { if (o.flat || o.wall || !o.w || o.sy == null || o.sy < y0 - 40 || o.sy > 1e4 || o.sy < 0) continue; const a = Math.floor((o.x + o.w * .1) / cs), b = Math.floor((o.x + o.w * .9) / cs), t = Math.floor((o.sy - Math.min(34, o.h * .4)) / cs), e = Math.floor((o.sy - 2) / cs); for (let r = t; r <= e && r <= r1; r++) for (let c = a; c <= b; c++) if (T.block[r] && c >= 0 && c < T.block[r].length) T.block[r][c] = 1; }
  }
  if (typeof drawGroundVis === 'function') drawGroundVis = (o => function () { const r = o.apply(this, arguments);
    try { const m = world.mapName, q = STRIP[m], T = world.map && world.map.T; if (T && !T.__r1299h) clear(m, T); if (q) { const im = (NT.test(m) && isN(m) && floor(m + '_n')) || floor(m); if (im) ctx.drawImage(im, 0, q[0], q[1], T.mh - q[0]); }
      const dd = T && WIDE[m] !== 0 && world.map.def.indoor && (T.doors || []).find(d => !d.edge && d.rw != null && d.y > T.mh - 70);   // 大户内室、刘府：回外间的门是一个点，不是底边那几格，毯子也给铺上
      if (dd && kindOf(m)) { const r = rug(m, kindOf(m), T, MID[m] || dd.x, 0); dd.spotAt = [r.x, Math.round(r.y) - 3]; dd.__rug = dd.spotAt; } } catch (e) {}
    return r; })(drawGroundVis);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { try { ready(m); } catch (e) { console.warn('R1299', e); } const rr = o.apply(this, arguments); try { if (world.mapName === m) clear(m, world.map && world.map.T); } catch (e) { console.warn('R1299', e); } return rr; })(tileSetMap);
  window.R1299 = { KIND, STEP, WIDE, MID, LOW, ZONE, STRIP, kindOf, clear };
})();
