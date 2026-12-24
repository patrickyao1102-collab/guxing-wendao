// ================= R1288 · 几间屋子重画接进游戏 =================
// 作者 12-24：「确实这几个不是拼接法，接着去重画，然后拼接」；二楼走廊「干脆把楼梯移掉，你就加个传送阵法，表示可以去一楼或者二楼不就好了」；
// 拍卖场「你要是能完美无缺的接得上也可以」。Codex R1098（玄元拍卖场、云来客栈二楼走廊）、R1097（万宝楼大厅、后院库房）、R1099（旧染坊，白天夜里各一套）。
// 每间一张地面（地毯、墙上挂的、人走不到后面的家具连同灯光都已贴好）+ 一张单件拼图（人能走到后面的：椅子、灯架、柜台……按脚底前后遮挡）。
// 图进门才下，走远了放掉。挡路格照新图重排。原来的地图数据、旧图一张没动。关掉：网址加 ?r1288off
(() => {
  'use strict';
  if (window.R1288 || typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || new URLSearchParams(location.search).has('r1288off')) return;
  const DIR = 'r1288room/', V = '?v=1', P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // w/h 整张大小；p 单件：[拼图里 x, y, 宽, 高, 摆在 x, y, 脚底 y, 贴地]；x 另外几张小图；b 挡路格（8 像素一格，长度编码）；keep 原来地图上留着不动的东西（线索、凝霜剑）
  const ROOMS = {
    "xt_auction": {"w":1600,"h":1072,"keep":["ningshuang-lot"],"set":{"ningshuang-lot":{"sy":414.5,"x":727.5,"y":335}},"x":[],"p":[[901,0,46,79,945,337,414,0],[362,0,75,88,260,567,653,0],[362,0,75,88,335,567,653,0],[362,0,75,88,410,567,653,0],[439,0,75,88,485,567,653,0],[516,0,75,88,1040,567,653,0],[362,0,75,88,1115,567,653,0],[362,0,75,88,1190,567,653,0],[362,0,75,88,1265,567,653,0],[362,0,75,88,260,705,791,0],[362,0,75,88,335,705,791,0],[362,0,75,88,410,705,791,0],[593,0,75,88,485,705,791,0],[670,0,75,88,1040,705,791,0],[362,0,75,88,1115,705,791,0],[362,0,75,88,1190,705,791,0],[362,0,75,88,1265,705,791,0],[362,0,75,88,260,843,929,0],[362,0,75,88,335,843,929,0],[362,0,75,88,410,843,929,0],[747,0,75,88,485,843,929,0],[824,0,75,88,1040,843,929,0],[362,0,75,88,1115,843,929,0],[362,0,75,88,1190,843,929,0],[362,0,75,88,1265,843,929,0],[0,0,38,168,606,521,687,0],[0,0,38,168,956,521,687,0],[0,0,38,168,606,805,971,0],[0,0,38,168,956,805,971,0],[40,0,320,122,1170,921,1041,0]],"b":"0.6in.12.u.12.2l.13.u.13.2k.13.u.13.2j.14.u.14.2h.15.u.15.2g.15.u.2.8.w.2e.16.u.2.8.w.2d.17.u.2.8.x.2c.17.u.2.8.y.2a.18.u.2.8.y.29.3c.27.3e.3a.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.4e.16.2s.b.1b.16.1b.c.15.b.1b.16.1b.c.y.4s.r.4u.p.4w.o.4x.m.4y.l.50.j.52.h.54.g.54.f.56.d.58.b.r.13.1m.13.r.a.r.13.1m.13.s.8.s.13.1m.13.s.7.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.5e.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.t.13.1m.13.t.6.5e.6.5e.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.20.6.20.6.12.6.l.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.6.3z.15.a.gr"},
    "xt_inn_corr": {"w":1792,"h":1024,"keep":["clue_broken_latch","clue_wet_footprints"],"set":{"clue_wet_footprints":{"img":"r1288_xt_inn_corr_wet.webp"}},"x":["wet.webp","blood.webp"],"p":[],"b":"0.70h.8.60.8.60.8.60.8.60.8.60.8.2j.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.6kk"},
    "xt_wanbao": {"w":1792,"h":1152,"keep":[],"set":{},"x":[],"p":[[771,0,115,176,483,292,453,0],[394,326,264,206,782,308,487,0],[0,326,392,210,344,369,552,0],[501,0,268,213,1094,442,628,0],[0,0,306,324,1444,432,729,0],[660,326,139,175,160,695,853,0],[801,326,139,175,433,695,853,0],[308,0,191,223,271,657,859,0],[888,0,86,98,329,812,897,0]],"b":"0.7n0.2y.11.2.8.n.1c.2y.11.2.8.n.1c.2y.11.2.8.n.8.8.w.2y.11.x.8.8.w.2y.11.x.8.8.w.2y.11.x.8.8.w.2y.11.x.8.8.w.2y.11.x.8.8.w.4w.8.8.w.j.a.43.8.8.w.j.a.t.p.2l.8.8.w.j.a.t.p.2l.8.8.w.j.a.t.p.2l.8.8.w.1m.p.2l.8.8.w.1m.p.2l.8.8.w.1m.p.2l.8.8.w.1m.p.2l.8.8.w.4w.8.8.w.3.15.3o.8.8.w.3.15.3o.8.8.w.3.15.3o.8.8.w.3.15.3o.8.17.15.3o.8.17.15.3o.8.17.15.3o.8.17.15.3o.8.60.8.60.8.3t.p.1i.8.3t.p.1i.8.3t.p.1i.8.3t.p.1i.8.3t.p.1i.8.3t.p.1i.8.3t.p.1i.8.60.8.60.8.60.8.60.8.60.8.60.8.50.v.5.8.50.v.5.8.50.v.5.8.50.v.5.8.50.v.5.8.50.v.5.8.50.v.5.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.y.g.4m.8.j.c.3.g.3.c.47.8.j.c.3.g.3.c.47.8.j.c.3.g.3.c.47.8.j.c.3.g.3.c.47.8.j.c.3.g.3.c.47.8.j.c.3.g.3.c.47.8.y.g.4m.8.60.8.13.7.4q.8.13.7.4q.8.13.7.4q.8.13.7.4q.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.8.60.2q.10.58.10.58.10.58.10.58.10.58.10.2m"},
    "xt_wanbao_store": {"w":1536,"h":1024,"keep":["clue_sword_case","clue_fake_sword","r315_ledger","r324_die"],"set":{"clue_sword_case":{"y":533,"sy":750},"clue_fake_sword":{"y":587,"sy":751}},"x":[],"p":[[189,388,117,77,1082,455,517,0],[902,0,107,146,141,419,550,0],[0,388,108,87,354,485,557,0],[854,240,120,88,240,493,565,0],[110,388,77,84,125,495,567,0],[668,240,99,102,726,492,580,0],[550,240,116,119,1337,521,631,0],[429,240,119,122,140,634,747,0],[296,240,51,127,462,631,748,0],[349,240,78,125,397,636,749,0],[0,0,589,238,474,538,749,0],[591,0,159,159,1316,609,749,0],[752,0,148,151,1237,695,828,0],[0,240,139,146,95,725,854,0],[0,240,139,146,204,725,854,0],[769,240,83,102,1283,844,933,0],[141,240,153,131,1072,829,942,0],[308,388,63,74,1221,887,950,0]],"b":"0.7es.9.1v.15.1n.8.8.9.1v.15.1n.8.8.9.1v.15.1n.8.8.9.1v.15.1n.8.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.3p.b.14.8.3p.b.14.8.f.b.2z.b.14.8.f.b.2z.b.14.8.f.b.g.a.3o.8.d.d.2.b.3.a.3o.8.d.d.2.b.3.a.3o.8.d.d.2.b.3.a.11.8.2f.8.d.d.2.b.3.a.11.8.2f.8.d.7.8.b.1e.8.2f.8.2h.8.2f.8.2h.8.2f.8.4k.d.7.8.4k.d.7.8.4k.d.7.8.4k.d.7.8.4k.d.7.8.4k.d.7.8.54.8.54.8.54.8.54.8.54.8.1n.1u.1n.8.1n.1u.1n.8.1n.1u.1n.8.1n.1u.1n.8.f.c.w.1u.12.f.6.8.f.c.k.7.5.1u.12.f.6.8.f.c.k.7.1.1y.12.f.6.8.f.c.k.7.1.1y.12.f.6.8.f.c.k.7.1.1y.12.f.6.8.f.c.k.7.1.1y.12.f.6.8.54.8.54.8.54.8.54.8.49.e.h.8.49.e.h.8.49.e.h.8.a.d.1.d.38.e.h.8.a.d.1.d.38.e.h.8.a.d.1.d.38.e.h.8.a.d.1.d.43.8.a.d.1.d.43.8.a.d.1.d.43.8.54.8.54.8.54.8.54.8.54.8.3p.e.11.8.3p.e.b.7.j.8.3p.e.b.7.j.8.3p.e.b.7.j.8.3p.e.3.5.3.7.j.8.3p.e.3.5.t.8.46.5.t.8.54.8.54.8.54.8.54.8.54.2d.u.4i.u.4i.u.4i.u.29","u":{"10":"xt_wanbao_store-inspection_table"}},
    "xt_dyeyard": {"w":1536,"h":1152,"keep":[],"set":{},"x":["cellar.webp"],"p":[[0,336,547,308,408,220,451,0],[534,0,248,208,244,490,668,0],[0,0,532,334,816,442,699,0],[784,0,183,196,1353,547,713,0],[251,646,245,185,148,581,736,0],[0,646,249,185,337,596,751,0],[549,336,250,191,1286,628,789,0],[801,336,116,170,533,982,1128,0],[498,646,116,170,859,982,1128,0]],"b":"0.6is.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.4b.k.9.8.1e.4.12.4.1n.k.9.8.1e.4.12.4.1n.k.9.8.1e.4.12.4.1n.k.9.8.1e.4.12.4.1n.k.9.8.4b.k.9.8.4b.k.9.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.u.i.3s.8.u.i.3s.8.u.i.3s.8.u.i.3s.8.u.i.3s.8.u.i.3d.n.u.i.3d.n.2t.4.10.5.n.n.h.j.1t.4.10.5.n.n.h.j.1t.4.10.5.n.n.h.j.5.j.15.4.10.5.n.n.h.j.5.j.31.n.h.j.5.j.3g.8.h.j.5.j.3g.8.h.j.5.j.3g.8.15.j.2r.k.5.8.15.j.2r.k.5.8.4f.k.5.8.4f.k.5.8.4f.k.5.8.4f.k.5.8.4f.k.5.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.54.8.1t.6.z.6.20.8.1t.6.z.6.20.27.y.4e.y.4e.y.4e.y.4e.y.4e.y.2b","n":1},
    // 12-24 Codex R1158 长乐坊赌坊、账房，R1159 倚翠楼上下两层，R1161 拍卖场三号雅间、养伤内堂、阵锁宝库：东西都在原位，挡路格沿用原来的（same）；id 沿用原来的编号，搜东西、香炉冒烟都认它
    "qy_changle": {"w":1344,"h":832,"same":1,"keep":[],"set":{},"x":[],"id":["chip_counter","wine_rack","plain_stool","dice_table","plain_stool","plain_stool","plain_stool","plain_stool","paijiu_table","plain_stool","plain_stool","plain_stool","plain_stool","paijiu_table","plain_stool","plain_stool","wall_bench","plain_stool","plain_stool","plain_stool","plain_stool","paijiu_table","wine_table","plain_stool","plain_stool","plain_stool","plain_stool","paijiu_table","plain_stool"],"p":[[316,0,451,195,447,63,231,0],[100,0,214,204,1077,82,263,0],[762,268,58,60,1035,382,431,0],[0,268,358,159,493,315,447,0],[935,0,54,72,971,430,492,0],[935,0,54,72,1103,430,492,0],[640,268,59,61,939,445,495,0],[640,268,59,61,1131,445,495,0],[360,268,138,131,995,381,495,0],[935,0,54,72,267,492,554,0],[935,0,54,72,399,492,554,0],[640,268,59,61,235,507,557,0],[640,268,59,61,427,507,557,0],[500,268,138,131,291,443,557,0],[701,268,59,60,1035,510,559,0],[762,268,58,60,331,590,639,0],[0,0,98,266,23,404,656,0],[935,0,54,72,267,638,700,0],[935,0,54,72,399,638,700,0],[640,268,59,61,235,653,703,0],[640,268,59,61,427,653,703,0],[360,268,138,131,291,589,703,0],[769,0,164,133,1166,638,752,0],[935,0,54,72,971,700,762,0],[935,0,54,72,1103,700,762,0],[640,268,59,61,939,715,765,0],[640,268,59,61,1131,715,765,0],[500,268,138,131,995,651,765,0],[701,268,59,60,331,718,767,0]]},
    "qy_changle_2f": {"w":1152,"h":768,"same":1,"keep":[],"set":{},"x":[],"id":["ledger_bookcase","staff_round_chair","window_tea_console","upright_cash_cabinet","dwarf_pine","account_counter","guest_low_tea_table","guest_hat_chair","guest_hat_chair_mirror","floor_lamp","floor_lamp","room_door_light_front"],"p":[[0,0,610,209,23,80,262,0],[748,211,109,131,594,162,278,0],[0,398,202,116,899,185,279,0],[612,0,202,191,691,118,287,0],[256,398,91,106,28,211,304,0],[0,211,450,185,407,241,399,0],[859,211,164,112,142,467,560,0],[816,0,102,135,53,471,592,0],[920,0,102,135,293,471,592,0],[204,398,50,112,375,602,704,0],[204,398,50,112,727,602,704,0],[452,211,294,156,429,606,760,0]]},
    "qy_yicui": {"w":1344,"h":832,"same":1,"keep":[],"set":{},"x":[],"id":["instrument_rack","plain_cabinet","incense_burner","incense_burner","qin_stage","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","tea_low","tea_low","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","stool_extra","tea_low","tea_low","stool_extra","stool_extra","flower_console","tea_station"],"p":[[170,0,201,210,924,93,280,0],[0,0,168,232,1113,71,281,0],[860,0,91,99,467,281,366,0],[202,234,91,99,787,281,366,0],[373,0,291,190,527,236,403,0],[953,0,58,52,387,385,427,0],[695,234,58,52,899,385,427,0],[755,234,58,52,332,436,478,0],[815,234,58,52,442,436,478,0],[755,234,58,52,844,436,478,0],[815,234,58,52,954,436,478,0],[295,234,98,89,367,404,479,0],[395,234,98,89,879,404,479,0],[755,234,58,52,387,484,526,0],[755,234,58,52,899,484,526,0],[755,234,58,52,355,521,563,0],[755,234,58,52,931,521,563,0],[755,234,58,52,300,572,614,0],[815,234,58,52,410,572,614,0],[755,234,58,52,876,572,614,0],[815,234,58,52,986,572,614,0],[495,234,98,89,335,540,615,0],[595,234,98,89,911,540,615,0],[755,234,58,52,355,620,662,0],[755,234,58,52,931,620,662,0],[0,234,200,154,0,603,736,0],[666,0,192,166,1152,592,736,0]]},
    "qy_yicui_2f": {"w":1152,"h":768,"same":1,"keep":[],"set":{},"x":[],"id":["orchid_stand","orchid_stand","river_couch","qin_cushion","vanity","guqin_desk","incense_burner","music_shelf","folding_screen","tea_round","tea_stool","tea_stool","cloak_rack","floor_lamp","room_door_light_front"],"p":[[204,228,74,143,27,158,288,0],[280,228,74,143,1051,158,288,0],[0,407,939,172,107,154,303,0],[820,228,106,70,523,283,341,0],[0,228,202,177,187,213,367,0],[405,228,242,104,455,311,399,0],[740,228,78,80,393,334,401,0],[303,0,177,213,24,225,415,0],[0,0,301,226,834,326,529,0],[649,228,89,96,884,492,574,0],[928,228,63,57,844,529,575,0],[941,407,63,57,950,529,575,0],[482,0,142,191,41,421,592,0],[356,228,47,119,729,595,704,0],[626,0,394,181,379,587,767,0]]},
    "xt_auction_vip": {"w":1120,"h":840,"same":1,"keep":[],"set":{},"x":[],"id":["bedroom_potted_bamboo_r6","bedroom_standing_lamp_r6","vip-chair","vip-chair","vip-chair","vip-tea","bedroom_standing_lamp_r6"],"p":[[136,0,123,165,114,374,525,0],[0,0,66,183,881,376,545,0],[261,0,111,125,495,444,555,0],[374,0,116,121,372,462,569,0],[492,0,116,121,612,462,569,0],[610,0,207,106,447,492,584,0],[68,0,66,183,167,561,730,0]]},
    "xt_manor_recovery": {"w":960,"h":720,"same":1,"keep":[],"set":{},"x":["bed_empty.webp"],"id":["herbal_jars_and_books","apothecary_cabinet","herbal_stand","mortar_and_lamp_stand","jade-bed","bedside_chair","bedroom_standing_lamp_r6","bedroom_tea_set_r6","tea_chair_west","tea_chair_east"],"p":[[664,0,224,130,43,128,244,0],[0,0,181,205,733,64,255,0],[183,0,79,179,0,151,316,0],[264,0,74,178,886,152,316,0],[406,0,256,139,352,313,438,0],[204,207,87,86,247,413,485,0],[340,0,64,175,733,379,540,0],[94,207,108,90,202,551,627,0],[890,0,92,100,134,542,628,0],[0,207,92,100,286,542,628,0]]},
    "xt_manor_treasury": {"w":1120,"h":840,"same":1,"keep":[],"set":{},"x":[],"id":["porcelain_shelf","robe_cabinet","treasure_shelves_west","soul_pill_shrine","treasure_shelves_east","weapons_rack","sword_rack","soul_pill_r31","purple_armour_r31","cloud_thunder_sword_r31","treasure_ice_lotus_r27","treasure_fire_crystal_r27","treasure_star_scroll_r27"],"p":[[405,298,96,261,0,34,281,0],[818,0,125,261,69,34,281,0],[540,0,276,261,198,34,281,0],[145,0,224,272,448,23,281,0],[0,298,276,261,646,34,281,0],[278,298,125,261,927,34,281,0],[503,298,95,261,1025,34,281,0],[0,561,194,174,463,285,443,0],[371,0,167,270,217,216,470,0],[0,0,143,296,749,190,470,0],[776,298,188,176,206,531,690,0],[600,298,174,198,473,509,690,0],[196,561,202,166,719,541,690,0]]}
  };
  const on = {}, st = {};
  const unrle = (s, n) => { const o = new Array(n); let i = 0, v = 0; for (const t of s.split('.')) { const k = parseInt(t, 36) || 0; o.fill(v ? '1' : '0', i, i + k); i += k; v ^= 1; } return o.join(''); };
  const F = () => S.flags || {};
  // 旧染坊有白天、夜里两套：「三十个名字」最后那一晚一定是夜里，别的时候跟着时辰走。进门时定下，出门前不变（免得戏一演完天突然亮了）
  const nightOf = m => { try { if (m === 'xt_dyeyard' && ((F().sq || {}).xt_thirty || {}).s === 1) return true; return TOD() === 'night'; } catch (e) { return false; } };

  // ---------- 图：进门才下；回忆小戏在别处借这间屋子当背景时也会先下好 ----------
  const pic = (s, file, done) => { const im = new Image(); s.raw.push(im); im.onload = () => { if (s.off) return; done(im); if (!--s.left) s.wait.splice(0).forEach(f => f()); };
    im.src = DIR + file + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} };   // 眼下就要用，不跟开局预载的那几千张排队；下载断了由 img_guard 自己重试
  function want(m) {
    if (st[m]) return st[m]; const R = ROOMS[m], n = R.n && nightOf(m) ? '_n' : '', s = st[m] = { raw: [], pic: {}, n, left: 1 + (R.p.length ? 1 : 0) + (R.x || []).length, wait: [], off: false };
    pic(s, m + '/ground' + n + '.webp', im => { s.pic.g = im; }); for (const f of R.x || []) pic(s, m + '/' + f, im => { s.pic[f] = im; });
    if (R.p.length) pic(s, m + '/props' + n + '.webp', im => { R.p.forEach(([sx, sy, w, h], i) => { s.pic[i] = window.R846Memory && R846Memory.region ? R846Memory.region(im, sx, sy, w, h) : (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, sx, sy, w, h, 0, 0, w, h); return c; })(); }); });
    return s;
  }
  const ready = m => new Promise(r => { if (!on[m]) return r(); const s = want(m); if (!s.left) return r(); s.wait.push(r); setTimeout(r, 6000); });
  function free(m) { const s = st[m]; if (!s) return; s.off = true; delete st[m]; for (const im of s.raw) { try { if (window.R846Memory && R846Memory.drop) R846Memory.drop(im); else im.src = ''; } catch (e) {} } s.pic = {}; }
  const near = m => { try { return world.mapName === m || !!(window.R326_BUSY && R326_BUSY()); } catch (e) { return false; } };
  const key = (m, k) => 'r1288_' + m + '_' + k;
  const lazy = (m, k) => { Object.defineProperty(IMG, key(m, k), { configurable: true, enumerable: false, get() { const s = st[m] || (near(m) ? want(m) : null); return s ? s.pic[k] : undefined; }, set() {} }); return key(m, k); };

  // ---------- 换图 ----------
  for (const m of Object.keys(ROOMS)) {
    const M = TMAPS[m], old = M && M.baked, R = ROOMS[m]; if (!old || !R.same && old.cs !== 8 || old.w !== R.w || old.h !== R.h) { console.warn('R1288 尺寸不符，不换', m); continue; }
    for (const f of R.x || []) lazy(m, f);
    const objs = (old.objs || []).filter(o => R.keep.includes(o.id)).map(o => Object.assign({}, o, R.set && R.set[o.id]));
    R.p.forEach(([, , w, h, x, y, foot, flat], i) => objs.push({ id: R.id ? R.id[i] : 'r1288_' + i, uid: (R.u && R.u[i]) || 'r1288_' + m + '_' + i, img: lazy(m, i), x, y, w, h, sy: flat ? foot - 9000 : foot, ax: x + w / 2, ay: foot, flat: !!flat, flip: false, noBlock: true, noPre: true }));
    M.baked = Object.assign({}, old, { ground: lazy(m, 'g'), objs, blocked: R.b ? unrle(R.b, old.cols * old.rows) : old.blocked });
    if (R.b && window.R283 && R283.done) R283.done[m] = M.baked.blocked;   // 挡路格已按新图排好，不再套旧格子
    on[m] = 1;
  }
  // 赌坊新画里没有火盆了，那个「拨炭灰」的点一并收掉（本来就什么也摸不到）
  if (on.qy_changle) for (const n of TMAPS.qy_changle.npcs || []) if (n.name === '火盆' && n.hidden) n.cond = () => false;
  // 养伤内堂：方浩然醒了以后，床换成空的那张
  if (on.xt_manor_recovery) { const o = TMAPS.xt_manor_recovery.baked.objs.find(o => o.id === 'jade-bed'), k0 = o && o.img; if (o) Object.defineProperty(o, 'img', { configurable: true, enumerable: true, get: () => F().ly_fang ? key('xt_manor_recovery', 'bed_empty.webp') : k0 }); }
  let prev = null;
  tileSetMap = (o => function (m) {
    if (on[m]) { if (st[m] && ROOMS[m].n && st[m].n !== (nightOf(m) ? '_n' : '')) free(m); want(m); } const cur = world.mapName, res = o.apply(this, arguments);
    if (cur !== m) { for (const k of Object.keys(st)) if (k !== m && k !== cur && k !== prev) free(k); prev = cur; }   // 只留眼前这间和刚出来那间
    return res; })(tileSetMap);

  // 图下得快时，进门的旁白会抢在镜头对准人之前弹出来，整段对话都停在左上角 → 补一次对准
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (o => function (T) { try { const p = world.player; if (on[world.mapName] && !world.cam && !world.camFocus && p && T) { const vw = W / VZ(), vh = H / VZ(), c = (v, m) => m <= 0 ? m / 2 : Math.max(0, Math.min(m, v)); world.cam = { x: c(p.x - vw / 2, T.mw - vw), y: c(p.y - vh * .55, T.mh - vh) }; } } catch (e) {} return o.apply(this, arguments); })(tileAmbientLow);

  // 走廊地毯换成藏青以后，原来深色的湿脚印、血点看不出来了 → 换成浅一点、红一点的（位置没动）
  if (on.xt_inn_corr) tileSetMap = (o => function (m) { const res = o.apply(this, arguments); try { if (m === 'xt_inn_corr') for (const q of world.map.T.objs) if (q.id === 'hx_blood') q.img = key(m, 'blood.webp'); } catch (e) {} return res; })(tileSetMap);

  // 回忆小戏（R326）在别的屋里演，背景借库房 / 二楼走廊：开口前先把图下好，第一下不黑
  const BACK = [[/^是老夫订的。钥匙是老夫借的。剑，是老夫初七夜里亲手换的。/, 'xt_wanbao_store'], [/^凶手没进过那间屋子。门闩上的血指印在里面/, 'xt_inn_corr']];
  if (typeof say === 'function') say = (o => async function (w, t) { try { const b = BACK.find(([re, m]) => on[m] && re.test(String(t || ''))); if (b) await ready(b[1]); } catch (e) {} return o.apply(this, arguments); })(say);

  // ---------- 云来客栈：楼上楼下都走传送阵 ----------
  if (on.xt_inn_corr) for (const e of (TMAPS.xt_inn_hall && TMAPS.xt_inn_hall.exits) || []) if (e.to === 'xt_inn_corr') e.label = '上二楼';

  // ---------- 玄元拍卖场 ----------
  if (on.xt_auction) { const m = 'xt_auction', M = TMAPS[m], here = () => world.mapName === m, HD = [-40, -16];   // 女拍卖师：从讲台旁边挪到讲台正后面
    if (typeof CXB2 !== 'undefined' && CXB2[m]) CXB2[m].blocked = M.baked.blocked;   // 剧情里找落脚点用的格子
    for (const e of M.exits || []) if (e.to === 'xt_auction_vip') Object.assign(e, { y: 64, h: 5, label: String(e.label || '').replace('楼梯', '') });   // 上二楼的阵摆在楼梯跟前的地上，不踩画出来的台阶
    for (const n of M.npcs || []) if (n.name === '引路侍女' && !n.hidden) [n.c, n.r] = P(302, 558);   // 站到楼梯口，不再插在椅子中间
    tileSetMap = (o => function (name) { const res = o.apply(this, arguments); try { if (name === m) for (const q of world.map.T.objs) if (q.auc === 'host') { q.sy += HD[1]; q.x += HD[0]; q.y += HD[1]; } } catch (e) {} return res; })(tileSetMap);
    drawBaked = (o => function (q) { if (!q || q.auc !== 'host') return o.apply(this, arguments); ctx.save(); ctx.translate(HD[0], HD[1]); try { return o.apply(this, arguments); } finally { ctx.restore(); } })(drawBaked);
    const load = () => { try { return !!((window.MAP_LOADING && MAP_LOADING()) || (window.LOADING_SHOWN && LOADING_SHOWN())); } catch (e) { return false; } };
    tileAmbientLow = (o => function () { try { const p = world.player, A = window.AUC; if (here() && A) {
        if (A.view && p && p.hidden && p.x === 800 && p.y === 560) { p.y = 500; world.cam = null; }   // 雅间往下看：镜头往上抬一点，拍卖师的脸不再被上面的拍品牌挡住
        if (!A.view && F().auc === 2 && F().auc_night && load()) A.t0 = performance.now() / 1000;       // 宾客入座从载入画面收起那一刻才开始演（原来都在载入画面底下演完了）
      } } catch (e) {} return o.apply(this, arguments); })(tileAmbientLow);
    // 喊价的字框太长时会伸出屏幕两边 → 挪回来
    tileAmbientHigh = (o => function () { try { if (here() && window.AUC && AUC.calls.length) { const c = world.cam || { x: 0, y: 0 }, vw = W / VZ(); ctx.save(); ctx.font = `700 22px ${FONT}`;
        for (const q of AUC.calls) if (!q._r1288) { q._r1288 = 1; const h = ctx.measureText(q.text).width / 2 + 24; q.x = Math.max(c.x + h, Math.min(c.x + vw - h, q.x)); } ctx.restore(); } } catch (e) {} return o.apply(this, arguments); })(tileAmbientHigh);
    // 剧情走位照新图走：侍女从最后一排椅子下面绕过来；飞云宗三人顺红毯进来、走到第一排前面，再去东边的传送阵上楼（原来是从椅子里穿过去、踩着台阶上去）
    moveActor = (o => async function (a, x, y, spd) {
      try { if (here() && a && a.npc && a.npc.scripted) {
        if (a.npc.name === '引路侍女' && !(window.AUC && AUC.view)) { a.x = 330; a.y = 968; }
        else if (window.AUC && AUC.view && y > 850 && x > 1280 && x < 1380) { const dx = x - 1330, dy = dx ? 12 : 0; await o.call(this, a, 800 + dx, 546 + dy, 330); return await o.call(this, a, 1190 + dx, 546 + dy, 260); }
        else if (window.AUC && AUC.view && x === 1392 && y <= 340) return await o.call(this, a, 1388, 536 + (y - 300) * .3, spd);
      } } catch (e) { console.warn('R1288', e); }
      return o.apply(this, arguments); })(moveActor);
    // 夜场的灯光层：旧的那张灯位对不上新图。先等它下好再收载入画面，免得进门是亮的、过几秒才变夜里
    const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) {
      const q = /^cx2\/l_(xt_auction|xt_wanbao)_night\.webp$/.exec(v); if (!q || !on[q[1]]) return d.set.call(this, v); d.set.call(this, DIR + q[1] + '/night.webp' + V); try { IMG_GUARD.bump(this); } catch (e) {} } });
    let t0 = 0; const xr = window.MAP_EXTRA_READY; window.MAP_EXTRA_READY = n => { let a = 1; try { a = xr ? xr(n) : 1; } catch (e) {} if (a == null) a = 1; if (n !== m && !(n === 'xt_wanbao' && on[n])) return a;
      try { if (window.TOD && TOD() === 'night' && window.TOD_OVL && !TOD_OVL()) { t0 = t0 || performance.now(); if (performance.now() - t0 < 6000) return Math.min(a, .8); } else t0 = 0; } catch (e) {} return a; };
  }
  // ---------- 万宝楼大厅（R1097）：上二楼的传送阵摆在楼梯跟前，画出来的台阶不踩 ----------
  if (on.xt_wanbao) { for (const e of TMAPS.xt_wanbao.exits || []) if (e.to === 'xt_wanbao_vip') Object.assign(e, { x: 20, y: 66, w: 16, h: 5 });
    for (const e of (TMAPS.xt_wanbao_vip && TMAPS.xt_wanbao_vip.exits) || []) if (e.to === 'xt_wanbao') Object.assign(e, { at: P(228, 644), face: 'down' }); }
  // ---------- 旧染坊（R1099）：地窖盖板关着 / 掀开，跟着案子走；打起来的背景也用新院子的夜景 ----------
  if (on.xt_dyeyard) { const m = 'xt_dyeyard', k = key(m, 'cellar'), done = () => ((F().sq || {}).xt_thirty || {}).s === 3;
    Object.defineProperty(IMG, k, { configurable: true, enumerable: false, set() {}, get() { const s = st[m] || (near(m) ? want(m) : null), im = s && s.pic['cellar.webp']; if (!im) return undefined;
      if (!s.cc) s.cc = [0, 1, 2, 3].map(i => { const c = document.createElement('canvas'); c.width = 173; c.height = 184; c.getContext('2d').drawImage(im, i * 173, 0, 173, 184, 0, 0, 173, 184); return c; }); return s.cc[(s.n ? 2 : 0) + (done() ? 1 : 0)]; } });
    TMAPS[m].baked.objs.push({ id: 'r1288_cellar', uid: 'r1288_cellar', img: k, x: 1264, y: 299, w: 173, h: 184, sy: 466 - 9000, ax: 1350, ay: 466, flat: true, flip: false, noBlock: true, noPre: true });
    const TAP = { '地窖的木盖板': [1272, 348, 1430, 516], '废弃的作坊门': [135, 95, 300, 398], '晾着的蓝布': [488, 236, 750, 400] };   // 点画面上的门、布、盖板本身就算点到
    for (const n of TMAPS[m].npcs || []) if (TAP[n.name]) n.tapRect = TAP[n.name];
    let bg = null; Object.defineProperty(IMG, 'bg_r219_dye', { configurable: true, enumerable: true, set() {}, get() { if (!bg) { bg = new Image(); bg.src = DIR + m + '/bg.webp' + V; } return bg; } }); }

  window.R1288 = { on, st, want, ready, free, ROOMS };
})();
