// ================= R1310 · 地板一块一块拼 =================
// 作者 12-24：「地板用拼接法呀，然后你彻查一下所有地板是不是都用的拼接法，不是的记得换」「这种明暗程度的木地板才是真实的木地板，很多房间都可以用」
// 下面这些屋子原来的地面是一整张画，现在换成一块一块木板 / 石板拼出来的（墙、窗光、灯光、地毯照旧）。图比地图大一点几倍，画的时候按地图大小缩（引擎认 __gs / __pw / __ph）。
// 按 baked.ground 的键换图：原来那张先顶着，新的到了就换上；离开这张图就放掉。关掉：网址加 ?r1310flooroff
(() => {
  'use strict';
  if (window.R1310FLOOR || typeof bakedGround !== 'function' || new URLSearchParams(location.search).has('r1310flooroff')) return;
  const DIR = 'r1310floor/', V = '?v=1';
  // 地面键: [文件名, 地图宽, 高, 有没有夜里那张]
  const M = {"r347g_east":["dx_east",1000,750,0],"r344g_kitchen":["dx_kitchen",1000,750,0],"r344g_mainroom":["dx_mainroom",1000,750,0],"r107g_cy_bedroom":["m_cy_bedroom",1052,1000,0],"r107g_cy_council":["m_cy_council",1920,1280,0],"r107g_cy_guest":["m_cy_guest",1030,1000,0],"r107g_cy_guiying":["m_cy_guiying",1052,1000,0],"r107g_cy_kitchen":["m_cy_kitchen",949,1000,0],"r107g_cy_study":["m_cy_study",1236,1000,0],"r1288_ml_archive_g":["ml_archive",1100,800,0],"r303g_cellar":["ml_cellar",960,720,0],"r1288_ml_jail_g":["ml_jail",1200,860,0],"r1288_ml_morgue_g":["ml_morgue",1000,760,0],"r1288_ml_secret_g":["ml_secret",900,700,0],"r327g":["ml_yamen",1000,750,0],"r1288_qy_changle_g":["qy_changle",1344,832,0],"r1288_qy_changle_2f_g":["qy_changle_2f",1152,768,0],"r312_qyinn_g":["qy_inn",1728,1152,0],"r646g_qy_tavern":["qy_tavern",1792,1040,1],"r1288_qy_yicui_g":["qy_yicui",1344,832,0],"r1288_qy_yicui_2f_g":["qy_yicui_2f",1152,768,0],"r718g_r718_hall":["r718_hall",1600,1200,0],"r718g_r718_heng":["r718_heng",1600,1200,0],"r718g_r718_master":["r718_master",1600,1200,0],"r718g_r718_secret":["r718_secret",1440,1080,0],"l1219_tj_life_hall":["tj_life_hall",2144,1392,1],"r1288_xt_auction_g":["xt_auction",1600,1072,0],"r1288_xt_auction_vip_g":["xt_auction_vip",1120,840,0],"r312dx_g":["xt_danxia",1280,960,0],"r255_bing1_g":["xt_home_zheng",1536,832,0],"r1288_xt_inn_corr_g":["xt_inn_corr",1792,1024,0],"r325g":["xt_inn_hall",1728,1152,0],"r1288_xt_inn_room1_g":["xt_inn_room1",1720,960,0],"r1288_xt_inn_room2_g":["xt_inn_room2",1720,960,0],"r217g_xt_inn_room3":["xt_inn_room3",1280,960,0],"r1288_xt_inn_room4_g":["xt_inn_room4",1720,960,0],"cx2g_xt_manor_hall":["xt_manor_hall",1152,1382,0],"r1288_xt_manor_recovery_g":["xt_manor_recovery",960,720,0],"r1288_xt_manor_treasury_g":["xt_manor_treasury",1120,840,0],"r239g_hall":["xt_sect_hall",1792,1408,0],"r274_g":["xt_sect_rest",1600,960,0],"r238g_tea":["xt_teahouse",1344,832,0],"r300g_2f":["xt_teahouse_2f",1600,1216,0],"r1288_xt_wanbao_g":["xt_wanbao",1792,1152,0],"r1288_xt_wanbao_store_g":["xt_wanbao_store",1536,1024,0]};
  const IM = {};
  const pic = (f, w, h) => { let e = IM[f]; if (!e) { const im = new Image(); e = IM[f] = { im, ok: 0, t: performance.now() }; im.onload = () => { im.__gs = im.naturalWidth / w; im.__pw = w; im.__ph = h; const done = () => { e.ok = 1; }; im.decode ? im.decode().then(done, done) : done(); }; im.onerror = () => { e.ok = -1; }; im.src = DIR + f + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (x) {} } return e; };
  const keyOf = m => { try { return TMAPS[m].baked.ground; } catch (e) { return ''; } };
  const nightImg = g => !!(g && /(_n|N)\.webp/.test(g.src || ''));
  bakedGround = (o => function (T, def) {
    const g = o.apply(this, arguments); let r; try { r = def && def.baked && M[def.baked.ground]; } catch (e) {} if (!r) return g;
    const e = pic(r[0] + (r[3] && nightImg(g) ? '_n' : ''), r[1], r[2]);
    if (e.ok > 0) return e.im;
    if (!e.ok && performance.now() - e.t < 6000) window.__GPH = performance.now();   // 还没到：载入画面先别撤，免得地板闪一下
    return g;
  })(bakedGround);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) {
    try { const r = M[keyOf(m)] || M['r646g_' + m]; for (const f in IM) if (!r || !f.startsWith(r[0])) { IM[f].im.src = ''; delete IM[f]; } if (r) pic(r[0] + (r[3] && window.TOD && TOD() === 'night' ? '_n' : ''), r[1], r[2]); } catch (e) {}
    return o.apply(this, arguments); })(tileSetMap);
  window.R1310FLOOR = { M, IM };
})();
