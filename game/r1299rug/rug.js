// ================= R1299 · 屋子门口的石台阶换成传送阵地毯（作者 12-24 17:08）=================
// 「有些房间里那个石头台阶去掉，看得很违和。搞一个地毯，地毯上面画个传送法阵，就可以代表了。每个地图地毯可以相同，又可以突出自己的特色。」
// 每间屋子朝外的那个门：先把画死在地面里的台阶盖掉（从同一张地面图上方取一条一样宽的地板补上），再铺一块织着传送法阵的地毯（Codex R1162，十二款），
// 往上飘的光点、地名照旧。只换样子，出口位置、碰撞一格没动。关掉：网址加 ?r1299off
// 18:06 作者看了 1601–1606：「林府的地毯很违和，然后那个传送阵你就用之前那个蓝光就好了呀」→ 毯子上织的法阵去掉（素地），原来那圈蓝光照旧画在毯子正中；紫牡丹那款不用了，林府、大户按屋里那张大毯子的颜色配
(function () {
  'use strict';
  if (window.R1299 || typeof window.R277_EDGE !== 'function' || typeof TMAPS === 'undefined' || new URLSearchParams(location.search).has('r1299off')) return;
  // 哪间屋子用哪款
  const KIND = [
    ['gamble', /^qy_changle/], ['lotus', /^(qy_yicui|xt_teahouse)/], ['treasure', /^(xt_wanbao|qy_treasure|xt_auction|xt_manor_treasury)/],
    ['inn', /^(qy_inn|qy_tavern|qy_tea|qy_grocery|xt_inn)/], ['herb', /^(qy_herb|xt_danxia)/], ['forge', /^(qy_smith|xt_bing)/],
['silk', /^(xt_chengyi|xt_caifeng|xt_yanzhi|qingzhu_room_(xiaotao|qinghe)|lin_guest_xue)$/], ['sect', /^(tj_|xt_sect|r634_study|qingzhu_)/],
    ['office', /^ml_(?!huapo)/], ['common', /^(lin_study|dh_xie|dh_fang)/], ['lotus', /^(lin_guest_east|lin_teahouse|dh_song|xt_manor_recovery)/], ['home', /^(qy_home|qy_house|xt_home|ml_huapo|qy_chehome|lin_servants|lin_service|lin_yi_room)/], ['treasure', /^(lin_|dh_|xt_manor)/] ];
  // 台阶在哪（像素）：[左, 右, 台阶最上沿, 从同一张地面的哪里取地板 x, y]；没列的屋子没有画死的台阶
  const STEP = {"dh_song":[465,816,921,465,871],"dh_song_in":[457,823,922,457,826],"dh_tang":[466,813,922,466,828],"dh_tang_in":[464,816,919,464,867],"lin_guest_east":[372,650,778,372,698],"lin_guest_west":[382,643,788,382,739],"lin_guest_xue":[399,625,767,399,664],"lin_manor":[538,806,795,538,740],"lin_servants":[411,614,775,411,657],"lin_service":[400,617,791,400,669],"lin_study":[379,645,796,379,733],"lin_teahouse":[397,623,795,397,726],"lin_yi_room":[354,671,787,354,737],"qingzhu_garden2_watch_room":[295,510,735,295,670],"qingzhu_steward_room":[322,511,743,322,712],"qy_grocery":[386,575,663,386,584],"qy_herb":[448,641,731,448,682],"qy_home_chen":[440,713,710,440,634],"qy_home_li":[440,713,710,440,639],"qy_home_sun":[440,713,710,440,638],"qy_home_wang":[426,723,709,426,614],"qy_house":[323,509,597,323,552],"qy_smith":[428,660,713,428,641],"qy_tavern":[760,1035,975,760,853],"qy_tea":[475,674,727,475,676],"xt_home_feng":[446,704,711,446,632],"xt_home_he":[416,730,710,416,637],"xt_home_liang":[438,716,711,438,640],"xt_home_liu":[440,713,711,440,648],"xt_home_luo":[413,712,710,413,649],"xt_home_qian":[440,713,711,440,634],"xt_home_shen":[440,713,711,440,638],"xt_home_xu":[420,713,711,420,640],"xt_home_zhou":[440,713,711,440,640],"xt_wanbao":[734,1060,1053,276,1053],"xt_wanbao_store":[627,909,942,351,942],"qy_changle":[577,766,786,377,786],"qy_changle_2f":[458,694,734,458,698],"qy_yicui":[577,768,785,377,785],"qy_treasure":[414,671,706,157,706],"xt_caifeng":[464,623,728,642,728],"xt_yanzhi":[464,623,728,642,728],"qingzhu_room_qinghe":[356,476,747,226,747],"qingzhu_room_xiaotao":[356,476,747,226,747],"qingzhu_kitchen":[357,475,748,232,748],"qingzhu_room_afu":[353,479,755,220,755]};
  // 毯子宽（默认 236）；0＝这间不铺
  const WIDE = {"dh_fang_in":225,"dh_han":196,"dh_xie_in":198,"dh_zheng":206,"dh_zheng_in":225,"lin_guest_xue":212,"lin_servants":191,"lin_service":204,"lin_teahouse":212,"qingzhu_garden2_watch_room":202,"qingzhu_steward_room":178,"qy_grocery":178,"qy_herb":181,"qy_house":175,"qy_smith":218,"qy_tea":187,"xt_wanbao":310,"xt_wanbao_store":270,"qy_changle_2f":200,"qy_yicui_2f":184,"xt_auction":0,"xt_auction_vip":0,"xt_manor_hall":0,"tj_hall":0,"ml_yamen":0,"xt_sect_hall":0,"xt_chengyi":0,"ml_cellar":0,"tj_library":0,"tj_forbidden":0,"qy_inn":180,"xt_inn_hall":190,"xt_inn_room1":204,"xt_inn_room2":204,"xt_inn_room4":204,"xt_inn_room3":190,"qy_inn_s1":190,"qy_inn_s2":190,"qy_inn_s3":190,"qy_inn_room_a":204,"qy_inn_room_b":204,"tj_life_e1":196,"tj_life_e3":196,"tj_life_w1":196,"tj_life_w2":196,"tj_life_hall":172,"qingzhu_kitchen":210,"xt_wanbao_vip":190,"ml_huapo":190,"qy_chehome":0,"qy_chehome_old":0,"xt_inn_corr":0,"xt_teahouse_2f":0};
  // 门口正中（像素）：有些屋子出口那几格和画上的门口差十几二十像素，毯子、光点、地名都对着画上的门口
  const MID = {"dh_fang":640,"dh_fang_in":640,"dh_han":640,"dh_han_in":640,"dh_song":640,"dh_song_in":640,"dh_tang":640,"dh_tang_in":640,"dh_xie":640,"dh_xie_in":640,"dh_zheng":640,"dh_zheng_in":640,"lin_guest_east":511,"lin_guest_west":512,"lin_guest_xue":512,"lin_manor":672,"lin_servants":512,"lin_service":508,"lin_study":512,"lin_teahouse":510,"lin_yi_room":512,"qingzhu_garden2_watch_room":402,"qingzhu_steward_room":416,"qy_grocery":480,"qy_herb":544,"qy_home_chen":576,"qy_home_li":576,"qy_home_sun":576,"qy_home_wang":574,"qy_house":416,"qy_smith":544,"qy_tavern":898,"qy_tea":574,"qy_treasure":542,"xt_home_feng":575,"xt_home_he":573,"xt_home_liang":577,"xt_home_liu":576,"xt_home_luo":562,"xt_home_qian":576,"xt_home_shen":576,"xt_home_xu":566,"xt_home_zhou":576,"xt_wanbao":897,"xt_wanbao_store":768,"qy_changle":671,"qy_changle_2f":576,"qy_yicui":672,"qy_yicui_2f":576,"xt_inn_room1":860,"xt_inn_room2":860,"xt_inn_room4":860,"qy_inn_room_a":860,"qy_inn_room_b":860,"tj_life_e1":424,"tj_life_e3":594,"tj_life_w1":496,"tj_life_w2":536,"tj_life_hall":1072,"xt_teahouse":672,"xt_inn_hall":864,"ml_huapo":470};
  // 台阶形状不齐的几间，用做好的小贴片盖（同一张地面取的地板）：[文件, x, y, 宽, 高]；弟子院五间分昼夜两张
  const PATCH = {"xt_teahouse":["p_teahouse",531,729,283,101],"tj_life_e1":["p_r1",360.5,626.0,127.0,58.5],"tj_life_e3":["p_r2",530.5,674.0,127.0,58.5],"tj_life_w1":["p_r3",432.5,626.0,127.0,58.5],"tj_life_w2":["p_r4",472.5,674.0,127.0,58.5],"tj_life_hall":["p_hall",841.3,1274.7,462.7,117.3]};
  // 客栈大门口：草垫和台阶跟门扇画在一张图上 → 换成只有门扇的
  const DOOR = { qy_inn: ['r269_entrance_280x135', 'door_qyinn'], xt_inn_hall: ['r325_s_entrance_170', 'door_xtinn'] };
  // 门口原来那块草垫、白石台阶是单独的摆件 → 不画
  const HIDE = { xt_danxia: 'r312dx_dx_34', qy_grocery: 'r646_qy_grocery_0' };
  // 毯子下沿（像素，默认贴着图底）：门扇、矮栏在图底以上的屋子，毯子铺在门里；触发格跟着往上挪到毯子上 [毯子下沿, 触发格顶行, 行数]（落点都在触发格外面，不会一进门又出去）
  const LOW = { xt_inn_room1: [922, 27, 3], xt_inn_room2: [922, 27, 3], xt_inn_room4: [922, 27, 3], qy_inn_room_a: [922, 27, 3], qy_inn_room_b: [922, 27, 3], xt_danxia: [930], tj_life_e1: [598, 17, 3], tj_life_w1: [598, 17, 3], tj_life_e3: [646, 18, 3], tj_life_w2: [646, 18, 3], tj_life_hall: [1288] };
  const V = '?v=1', RV = '?v=2', RATIO = 304 / 720, IM = {};
  const kindOf = m => { for (const [k, re] of KIND) if (re.test(m)) return k; return null; };
  const get = k => { let o = IM[k]; if (!o) { o = IM[k] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1299rug/' + k + '.webp' + (/^p_/.test(k) ? V : RV); try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  const at = (m, T, x) => { const w = WIDE[m] === undefined ? 236 : WIDE[m], h = w * RATIO; return { x, y: (LOW[m] ? LOW[m][0] : T.mh) - h / 2 - 2, w, h }; };
  const isN = () => { try { return !!(window.IS_NIGHT ? IS_NIGHT() : S.tod === 'night'); } catch (e) { return false; } };
  // 那圈光是叠亮画的：浅色毯子上看不清，红、绿、褐的毯子上会偏粉偏绿 → 光圈底下先垫一层蓝，哪块毯子上都是蓝光 [浓淡, 颜色]
  const PALE = { sect: [.5, '38,118,196'], home: [.5, '38,118,196'], lotus: [.34, '38,118,196'], silk: [.5, '38,118,196'], treasure: [.8, '14,66,140'], gamble: [.8, '14,66,140'], inn: [.74, '14,66,140'], herb: [.74, '14,66,140'], forge: [.45, '14,66,140'], office: [.3, '14,66,140'] };
  function under(k, x, y, r) { const q = PALE[k]; if (!q || !r) return; const [a, c] = q; const R = Math.min(66, r.w * .3); ctx.save(); ctx.translate(x, y); ctx.scale(1, .5); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.66, `rgba(${c},${a * .8})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.restore(); }
  function rug(m, k, T, x, now) {
    const st = STEP[m], g = world.map && world.map.def && world.map.def.baked && IMG[world.map.def.baked.ground];
    if (st && g && g.width) { const [a, b, t, sx, sy] = st, s = g.width / T.mw, h = T.mh - t; ctx.drawImage(g, sx * s, sy * s, (b - a) * s, h * s, a, t, b - a, h); }
    const q0 = PATCH[m]; if (q0) { const p = get(q0[0] + (/^p_(r\d|hall)$/.test(q0[0]) ? /N\.webp/.test((g && (g.src || g.__src)) || '') || !(g && g.src) && T && isN() ? 'n' : 'd' : '')); if (p) ctx.drawImage(p, q0[1], q0[2], q0[3], q0[4]); }
    const r = at(m, T, x), im = get(k); if (!im) return r; ctx.drawImage(im, r.x - r.w / 2, r.y - r.h / 2, r.w, r.h);
    return r;
  }
  window.R277_EDGE = (o => function (circle, T, d, x, y, now, f) {
    const m = world.mapName, k = d && d.edge && T && (y > T.mh - 140 || LOW[m] && d.__r1299) && world.map && world.map.def && world.map.def.indoor && WIDE[m] !== 0 ? kindOf(m) : null;
    if (!k) return o.apply(this, arguments);
    if (HIDE[m] && !T.__r1299h) { T.__r1299h = 1; for (const L of [T.objs, world.map.def.baked.objs]) if (L) for (let i = L.length - 1; i >= 0; i--) if (L[i].img === HIDE[m]) L.splice(i, 1); }
    if (LOW[m] && !d.__r1299 && Math.abs(x - (MID[m] || T.mw / 2)) < 130) { d.__r1299 = 1; const r = at(m, T, 0); x = MID[m] || x; y = Math.round(r.y); d.spotAt = [x, y]; }
    else if (MID[m] !== undefined && !d.spotAt && Math.abs(MID[m] - x) < 120) { d.spotAt = [MID[m], y]; x = MID[m]; }
    return o.call(this, (cx, cy, nw, ss, sm) => { const r = rug(m, k, T, cx, nw), y1 = r && get(k) && Math.abs(r.y - cy) < 60 ? r.y - 3 : cy; under(k, cx, y1, r); circle(cx, y1, nw, ss, sm); }, T, d, x, y, now, f);
  })(window.R277_EDGE);
  const DN = {};
  function ready(m) {
    const d = TMAPS[m]; if (!d || !d.indoor || WIDE[m] === 0) return; const k = kindOf(m); if (k) get(k);
    const q = PATCH[m]; if (q) for (const z of /^p_(r\d|hall)$/.test(q[0]) ? ['d', 'n'] : ['']) get(q[0] + z);
    const B = d.baked, L = LOW[m]; if (!B) return;
    if (L && L[1] !== undefined) for (const e of d.exits || []) if (!e.__r1299z && e.y >= L[1] && e.y + (e.h || 1) >= L[1] + L[2] - 1) { e.__r1299z = 1; const x = MID[m] / B.cs; e.y = L[1]; e.h = L[2]; e.x = Math.floor(x - 2); e.w = 4; }
    const H = HIDE[m]; if (H && B.objs) B.objs = B.objs.filter(o => o.img !== H);
    const D = DOOR[m]; if (D && B.objs && !DN[m]) { const im = DN[m] = new Image(), nk = 'r1299_' + D[1]; im.onload = () => { IMG[nk] = im; for (const L2 of [B.objs, world.mapName === m && world.map && world.map.T && world.map.T.objs]) for (const o of L2 || []) if (o.img === D[0]) o.img = nk; }; im.src = 'r1299rug/' + D[1] + '.webp' + V; }
    else if (D && DN[m] && DN[m].complete && DN[m].width) { const nk = 'r1299_' + D[1]; IMG[nk] = DN[m]; for (const o of B.objs || []) if (o.img === D[0]) o.img = nk; }
  }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { try { ready(m); } catch (e) { console.warn('R1299', e); } return o.apply(this, arguments); })(tileSetMap);
  window.R1299 = { KIND, STEP, WIDE, MID, LOW, PATCH, kindOf };
})();
