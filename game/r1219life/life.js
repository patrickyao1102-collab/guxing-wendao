// ================= 12-19 · 天剑宗外门生活区接入（外门弟子院 / 膳堂外院 / 膳堂内堂 / 药圃与灵泉 / 东院甲一甲三 / 西院乙一乙二）=================
// 作者 12-19 09:46：「你去接入吧……演武广场入口太多了，换个地图接，从集市接吧」。
// 美术：Codex R777 第四十八轮分层源（scenes 净底 D/N、props 桌凳摊位、actors 四帧人物动作）——这是现有最新的「净底 + 分层」源；
//   第四十九～五十四轮只交了带人物的审看 JPG（地面重铺、灵药园新布局、宿舍收紧），不能直接当底图用，已列入待 Codex 导出分层净底清单。
// 比例：公共四图底图按 Codex 说明 ×0.8 一次（2688×1704 等），叶孤星可见身高约 99 像素（walk8 × .44），MAP_ZOOM 不设 = 1，和 Codex 比尺一致。
// 时辰：接入天剑宗同一套五时辰（r162_qz_shi 的 TJZ 已加 tj_life_），戌、子用夜图，酉时日图加暖色。
// 人流：照 Codex life.js 的排班和摆位（每个时辰取一个代表时刻），12 个有名有姓的人按本文件 WHERE 表出勤，能说话。
// 对白：Codex 第五十轮《生活区对白》原文接入（待 Gemini 定稿）；院子三条小故事 12-23 换成 Gemini 新稿。
// 入口：天剑集市西侧弧形石径尽头（不走演武广场）。
// 回退：网址加 ?life1219off 整块不加载（集市入口也不出现）。
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('life1219off')) return;
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function') return;
  /*fb0011*/ const ROOT = 'r1219life/', VER = '?v=15';   // 14：hub 两张换小图   // 12-20 R913d 枢纽去画死路人   // 12-20 R913c 弟子院枢纽（hub）+ R919 膳堂外院地面修缝   // R911 生活区纯地面（膳堂外院 yard、外门弟子院 court 日 / 夜）换新 — 12-20
  const F = () => (S.flags = S.flags || {});
  const CS = 32;
  let cur = null;   // 当前在哪张生活区图 { id, shi }
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];

  // ---------------- 地图表（坐标均为游戏世界像素）----------------
  // s：对应 Codex life.js 的场景号；U：Codex 源坐标 → 游戏坐标的倍率
  const MAPS = {
    // 12-20 作者定 R913c「双翼分流 · 路通出画」：外门弟子院换成 6384×3080 的枢纽大图（hubD/hubN）。
    //   原院（R911 纯地面）原封不动嵌在左上偏移 (1848, 0)，所以原院的行走区、碰撞、道具、人物坐标都只整体右移 OX=1848；
    //   原院以外的路网（藏经阁 / 演武广场 / 后山崖顶三条北上路 + 横街 + 南边三道门）按新图石板路面逐格取的行走格（mask，32 像素一格）。
    //   底图：R913c 日 / 夜整图；两院院内（院墙以上的石板地）换回 R911 纯地面（羽化 6 像素贴在石板与草地交界），避免底图里画死的人、桌子和活人叠在一起。
    tj_life_court: { s: 2, U: .8, img: 'hub', title: '外门弟子院', w: 6384, h: 3080, ox: 1848,
      walk: [
        [[125, 555], [1230, 555], [1230, 750], [1010, 750], [1010, 1020], [860, 1020], [860, 1262], [748, 1262], [748, 1425], [628, 1425], [628, 1262], [455, 1262], [455, 1032], [125, 1032]],
        [[1455, 600], [2545, 600], [2545, 1112], [2150, 1112], [2150, 1290], [2034, 1290], [2034, 1425], [1928, 1425], [1928, 1290], [1760, 1290], [1760, 1000], [1510, 1000], [1455, 960]]],
      mask: '9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.104.9.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.9.104.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.19.10.103.10.39|9.10.18.11.103.11.38|9.11.16.12.103.12.37|9.39.103.24.25|9.39.103.24.25|9.39.103.25.24|9.39.103.25.24|9.39.103.25.24|10.37.105.24.24|11.3.5.27.107.23.24|23.11.131.11.24|23.11.132.10.24|23.10.133.10.24|23.10.41.9.1.1.9.1.1.2.3.3.1.1.5.1.3.10.2.1.38.10.24|23.10.39.56.38.10.24|23.10.37.59.37.10.24|23.10.37.54.1.4.37.10.24|23.10.37.54.1.3.38.10.24|23.10.41.50.1.3.38.10.24|23.10.43.48.1.1.40.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.10.61.11.61.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.10.62.10.61.10.24|23.10.61.11.61.10.24|23.11.60.11.60.11.24|23.12.58.13.58.12.24|23.56.1.96.24|23.56.1.96.24|23.153.24|23.153.24|23.153.24|23.153.24|23.153.24|23.11.60.11.60.11.24|23.11.60.11.61.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.10.62.10.61.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.10.61.11.61.10.24|23.10.61.11.61.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.10.62.10.61.10.24|23.10.61.11.61.10.24|23.10.62.10.61.10.24|23.5.1.4.71.1.61.10.24|165.2.1.5.1.2.24|200|200|200|200|200|200|200|200|200|200|200|200|200|200',
      block: [[150, 545, 85, 90], [372, 552, 66, 92], [728, 535, 76, 84], [886, 545, 62, 60], [188, 640, 180, 195], [352, 800, 86, 62], [448, 700, 64, 118], [846, 696, 62, 58], [852, 770, 56, 108], [946, 866, 78, 78], [1015, 740, 152, 190], [1115, 875, 98, 68], [995, 600, 240, 145],
        [1448, 595, 156, 148], [1598, 575, 106, 80], [1698, 615, 96, 90], [1945, 595, 110, 70], [2190, 635, 112, 98], [2250, 735, 92, 80], [2335, 645, 160, 175], [1756, 786, 58, 118], [2195, 805, 180, 155], [2435, 895, 80, 140], [2150, 965, 60, 114], [2226, 970, 108, 104], [1455, 755, 90, 60],
        [536, 1496, 48, 112], [2116, 1496, 48, 112],
        [1768, 1216, 160, 74], [2024, 1216, 160, 74], [456, 1216, 160, 32], [744, 1216, 128, 32]],   // R986：东院大门、西院月门两边的墙头和门楼不能踩，只能从门洞走
      // 枢纽出口（新图整图坐标，不再加 OX）：北边三处是画在路面上的传送法阵（踩上去先问），路一直通到画外，路尽头那一条也算同一个出口；南边三道门洞
      exits: [
        // 12-23 作者：「尽量把法阵放到道路尽头一点，这样才有感觉」→ 北边三座挪到路头；12-23 13:22 作者：「道路尽头不能围死的」→ 路直接通到画外，整条路宽都算出口，南边三座挪到门楼外面、路的最南头，人从门洞里走过去
        { x: 288, y: 64, w: 320, h: 224, to: 'tj_scripture', label: '藏经阁', abs: true },
        { x: 1216, y: 64, w: 320, h: 224, to: 'tj_front', label: '演武广场', abs: true },
        { x: 4832, y: 64, w: 320, h: 224, to: 'tj_yj_b', label: '星湖', abs: true },   // 12-23 作者：弟子院这条路去星湖，不直接上后山
        { x: 800, y: 2976, w: 192, h: 64, to: 'tj_life_yard', label: '膳堂外院', abs: true },
        { x: 3104, y: 2976, w: 192, h: 64, to: 'tj_market', label: '天剑集市', abs: true },
        { x: 5376, y: 2976, w: 192, h: 64, to: 'tj_life_garden', label: '药圃与灵泉', abs: true }],
      // 门洞和门外那段路放开（整图坐标，不加 OX）；北边路头以外封住
      open: [[800, 2528, 224, 416], [576, 2944, 544, 64], [768, 2944, 288, 136], [3072, 2496, 224, 448], [2880, 2944, 640, 64], [3040, 2944, 320, 136], [5344, 2560, 224, 384], [5312, 2944, 288, 136]],
      shut: [[256, 0, 384, 64], [1184, 0, 384, 64], [4800, 0, 384, 64]],
      // 落点（整图坐标）：从哪张图回来，就站在通往那张图的路口 / 法阵前
      arrive: { tj_market: [3200, 2888, 'up'], tj_front: [1370, 372, 'down'], tj_life_yard: [896, 2888, 'up'], tj_life_garden: [5472, 2888, 'up'], tj_scripture: [448, 372, 'down'], tj_yj_b: [5000, 372, 'down'], east: [1840 + 1848, 668, 'down'], west: [640 + 1848, 612, 'down'] } },
    tj_life_yard: { s: 0, U: .8, img: 'yard', title: '膳堂外院', w: 2400, h: 1568,
      walk: [[[1050, 640], [1340, 640], [1340, 712], [1050, 712]], [[330, 700], [2020, 700], [2020, 770], [2170, 800], [2185, 1350], [2140, 1392], [1370, 1392], [1370, 1568], [1020, 1568], [1020, 1392], [300, 1392], [150, 1300], [150, 830], [190, 780], [330, 780]]],
      block: [[165, 676, 150, 118], [326, 656, 158, 108], [536, 696, 88, 78], [944, 676, 60, 108], [1380, 676, 54, 108], [1810, 706, 74, 68], [2026, 706, 68, 68], [660, 842, 80, 52], [1636, 842, 78, 52], [1992, 876, 62, 58], [2090, 966, 56, 108], [236, 946, 48, 102], [940, 1086, 54, 98], [1395, 1086, 50, 98], [406, 1200, 72, 74], [286, 1246, 44, 112], [816, 1266, 92, 68], [890, 1316, 60, 88], [1440, 1316, 56, 88], [1770, 1236, 74, 52], [2020, 1220, 64, 74]],
      exits: [{ x: 1020, y: 1536, w: 350, h: 32, to: 'tj_life_court', label: '外门弟子院' }],   // 12-20：药圃与灵泉改从弟子院枢纽东南门走，删掉这里西侧的临时口
      doors: [{ x: 1195, y: 668, rw: 110, rh: 26, to: 'tj_life_hall', label: '膳堂内堂' }],
      arrive: { tj_life_court: [1195, 1500, 'up'], tj_life_hall: [1195, 770, 'down'], tj_life_garden: [240, 1080, 'right'] } },
    tj_life_hall: { s: 1, U: .8, img: 'hall', title: '膳堂内堂', w: 2144, h: 1392, indoor: true,
      walk: [[[110, 600], [2035, 600], [2035, 1218], [1270, 1218], [1270, 1300], [880, 1300], [880, 1218], [110, 1218]]],
      block: [[126, 670, 104, 104], [300, 525, 70, 104], [396, 500, 58, 114], [1690, 500, 56, 114], [826, 716, 50, 112], [1270, 716, 50, 112], [1876, 655, 120, 118], [136, 1076, 184, 145], [1826, 1080, 180, 140], [326, 1146, 74, 76], [1746, 1146, 74, 76], [1940, 970, 90, 94], [580, 1090, 54, 124], [1510, 1090, 60, 124], [816, 1116, 58, 150], [1276, 1116, 58, 150]],
      exits: [{ x: 930, y: 1268, w: 290, h: 32, to: 'tj_life_yard', label: '膳堂外院' }],
      arrive: { tj_life_yard: [1075, 1185, 'up'] } },
    tj_life_garden: { s: 3, U: .8, img: 'garden', title: '药圃与灵泉', w: 2400, h: 1640,
      walk: [[[172, 495], [2188, 495], [2188, 1425], [1400, 1425], [1400, 1640], [980, 1640], [980, 1425], [172, 1425]]],
      block: [[756, 230, 890, 400], [606, 390, 54, 145], [1740, 395, 56, 140], [196, 690, 420, 205], [1786, 690, 420, 205], [196, 950, 420, 200], [1786, 950, 420, 200], [196, 1220, 420, 195], [1786, 1220, 420, 195], [664, 712, 192, 212], [1064, 684, 262, 250], [1524, 712, 192, 212], [686, 950, 58, 142], [1656, 950, 58, 142], [906, 1360, 58, 112], [1446, 1360, 58, 112], [730, 1312, 174, 92], [1500, 1312, 174, 92], [172, 400, 470, 100], [1690, 400, 500, 100]],
      exits: [{ x: 980, y: 1608, w: 420, h: 32, to: 'tj_life_court', label: '外门弟子院' }],   // 12-20：回弟子院枢纽（原来回膳堂外院的临时路）
      arrive: { tj_life_yard: [1190, 1560, 'up'], tj_life_court: [1190, 1560, 'up'] } },
    tj_life_e1: { s: 4, U: 1, img: 'r1p', title: '东院甲一 · 竹影间', w: 1280, h: 864, indoor: true, room: 'e',
      walk: [[[40, 330], [1240, 330], [1240, 738], [690, 738], [690, 800], [430, 800], [430, 738], [40, 738]]],
      block: [[150, 350, 104, 66], [76, 430, 132, 160], [452, 436, 52, 124], [718, 430, 424, 140], [1146, 404, 56, 146], [250, 536, 184, 84], [88, 580, 94, 112], [180, 616, 82, 92], [838, 606, 74, 112], [1086, 626, 116, 84], [380, 210, 70, 130], [820, 215, 210, 120], [1060, 140, 160, 170]],
      exits: [{ x: 440, y: 770, w: 240, h: 30, to: 'tj_life_court', label: '外门弟子院', side: 'east' }],
      arrive: { tj_life_court: [560, 700, 'up'] } },
    tj_life_e3: { s: 5, U: 1, img: 'r2p', title: '东院甲三 · 守灯间', w: 1536, h: 928, indoor: true, room: 'e',
      walk: [[[40, 340], [1496, 340], [1496, 795], [934, 795], [934, 860], [609, 860], [609, 795], [40, 795]]],
      block: [[146, 362, 118, 82], [1306, 362, 108, 82], [400, 210, 50, 136], [1096, 210, 46, 130], [662, 270, 196, 76], [730, 350, 46, 64], [730, 410, 320, 128], [70, 476, 134, 138], [326, 486, 140, 118], [470, 446, 46, 118], [1076, 506, 180, 88], [1136, 596, 50, 50], [1236, 586, 140, 150], [110, 646, 76, 98], [254, 636, 72, 118], [496, 676, 60, 70], [996, 616, 48, 138], [1376, 646, 70, 98]],
      exits: [{ x: 620, y: 830, w: 300, h: 30, to: 'tj_life_court', label: '外门弟子院', side: 'east' }],
      arrive: { tj_life_court: [770, 760, 'up'] } },
    tj_life_w1: { s: 6, U: 1, img: 'r3p', title: '西院乙一 · 听泉间', w: 1280, h: 864, indoor: true, room: 'w',
      walk: [[[40, 330], [1240, 330], [1240, 738], [830, 738], [830, 800], [590, 800], [590, 738], [40, 738]]],
      block: [[560, 160, 216, 228], [860, 130, 290, 256], [1146, 286, 60, 98], [96, 396, 40, 170], [226, 446, 280, 140], [316, 566, 90, 60], [796, 250, 56, 90], [1026, 416, 110, 70], [826, 556, 140, 100], [876, 656, 58, 70], [1076, 476, 128, 170], [1006, 616, 50, 148], [1116, 636, 70, 108], [216, 626, 210, 100], [456, 686, 80, 86]],
      exits: [{ x: 600, y: 770, w: 220, h: 30, to: 'tj_life_court', label: '外门弟子院', side: 'west' }],
      arrive: { tj_life_court: [710, 700, 'up'] } },
    tj_life_w2: { s: 7, U: 1, img: 'r4p', title: '西院乙二 · 春芽间', w: 1536, h: 928, indoor: true, room: 'w',
      walk: [[[40, 340], [1496, 340], [1496, 795], [934, 795], [934, 860], [609, 860], [609, 795], [40, 795]]],
      block: [[106, 300, 280, 84], [406, 246, 116, 118], [716, 300, 250, 44], [786, 326, 56, 66], [1096, 300, 290, 84], [1426, 276, 56, 98], [86, 406, 248, 196], [336, 426, 148, 178], [516, 466, 48, 136], [790, 520, 394, 164], [1286, 476, 136, 128], [1216, 556, 50, 146], [76, 616, 78, 108], [186, 686, 70, 88], [296, 626, 168, 136], [1376, 656, 74, 116]],
      exits: [{ x: 620, y: 830, w: 300, h: 30, to: 'tj_life_court', label: '外门弟子院', side: 'west' }],
      arrive: { tj_life_court: [770, 760, 'up'] } },
  };
  // 原院坐标整体右移 OX（行走多边形、碰撞框）；出口和落点已是整图坐标
  const OXOF = id => (MAPS[id] && MAPS[id].ox) || 0;
  for (const id in MAPS) { const M = MAPS[id], o = M.ox || 0; if (!o) continue;
    M.walk = M.walk.map(p => p.map(([x, y]) => [x + o, y])); M.block = (M.block || []).map(([x, y, w, h]) => [x + o, y, w, h]); }
  const IDS = Object.keys(MAPS);
  const ROOMS = { e1: 'tj_life_e1', e3: 'tj_life_e3', w1: 'tj_life_w1', w2: 'tj_life_w2' };
  window.LIFE1219_IDS = IDS;

  // ---------------- 素材 ----------------
  const IM = {}, img = (k, f) => { if (IM[k]) return IM[k].ok ? IM[k].im : null; const o = IM[k] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = ROOT + f + VER + (/^actors\/(water|wash|vendor|cook|serve|clear)\./.test(f) ? '&r1087=1' : ''); return null; };   // 12-24：重画的几张同名换图，单给它们换个版本号，别的不用重下
  const ACT = 'eat drink talk skewer bite gossip cook grillman vendor walkSoup serve clear bowl tray queueF queueM idleM idleF music go wash water hebo hebotalk pour cat dog kitten'.split(' ');
  const PROP = 'counter buns bench stand43 prep tea pickle kettle new_bamboo new_basin new_bloom new_box new_herbs new_orchid new_papers new_tea roast closed winebar steamer washbin festoon stool zither chess cushion bluepad teadesk cups sprouts'.split(' ');
  const TAB = 'longEmpty longMeal longBBQ longUsed roundEmpty roundMeal roundTea roundUsed'.split(' ');
  const pimg = id => TAB.includes(id) ? img('p_' + id, 'props/' + id + '.png') : img('p_' + id, 'props/' + id + '.webp');
  const aimg = id => img('a_' + id, 'actors/' + id + '.webp');
  // 生活区这几位的对话立绘（原来都没有；12-24 Codex R1085 / R1087 重画，身份年纪照旧，只换画风）
  for (const [who, f] of [['何伯', 'hebo'], ['石满', 'shiman'], ['苏婶', 'sushen'], ['余婶', 'yushen'], ['郑师傅', 'zheng'], ['阿杏', 'axing']])
    try { const k = 'p_life_' + f; Object.defineProperty(IMG, k, { configurable: true, get() { return img('p_' + f, 'p/' + f + '.webp') || undefined; } }); SPEAKERS[who] = Object.assign(SPEAKERS[who] || {}, { p: k }); } catch (e) {}
  function preload(id) { const M = MAPS[id]; img(M.img + 'D', M.img + 'D.webp'); img(M.img + 'N', M.img + 'N.webp'); for (const a of ACT) aimg(a); for (const p of PROP.concat(TAB)) pimg(p); }
  // 夜色 / 阴影色调（照 Codex life.js 的 tinted）
  const TC = {};
  function tinted(key, im, n, shade) {
    if (!n || !im) return im;
    const k = key + ':' + shade; if (TC[k]) return TC[k];
    const b = document.createElement('canvas'); b.width = im.width; b.height = im.height; const p = b.getContext('2d');
    p.filter = ['brightness(.8) saturate(.9)', 'brightness(.72) saturate(.86)', 'brightness(.64) saturate(.82)'][shade || 0];
    p.drawImage(im, 0, 0); p.filter = 'none'; p.globalCompositeOperation = 'source-atop'; p.fillStyle = ['#2a46a01e', '#2a46a026', '#1e46a230'][shade || 0]; p.fillRect(0, 0, b.width, b.height);
    return TC[k] = b;
  }

  // ---------------- Codex life.js 的排班与摆位（照原样移植；人物和道具改为输出排序项）----------------
  const schedule = [
    [[0, '打烊', 0], [9, '备料', 1], [10.5, '开炉', 2, 1], [11.25, '午食', 3, 2], [11.75, '午食', 3, 3], [12.25, '午食', 3, 2], [12.75, '午食将散', 3, 1], [13, '收桌', 4], [13.5, '歇炉', 0], [15, '摆摊', 1], [16.5, '开炉', 2, 1], [17, '晚市初开', 5, 2], [17.5, '晚市', 5, 3], [18, '晚市', 5, 4], [18.5, '晚市', 5, 3], [19, '晚市渐散', 5, 2], [19.5, '晚市渐散', 5, 1], [20, '收摊', 4], [20.5, '打烊', 0]],
    [[0, '闭堂', 0], [5.25, '备膳', 1], [6, '早膳', 2, 1], [6.25, '早膳', 2, 2], [6.5, '早膳', 2, 3], [7, '早膳', 2, 2], [7.25, '早膳将散', 2, 1], [7.75, '收碗', 4], [8.25, '歇灶', 0], [10, '备膳', 1], [11, '午膳初开', 3, 1], [11.25, '午膳', 3, 2], [11.5, '午膳', 3, 3], [11.75, '午膳', 3, 4], [12.25, '午膳', 3, 3], [12.5, '午膳', 3, 2], [12.75, '午膳将散', 3, 1], [13, '收碗', 4], [13.75, '歇灶', 0], [16, '备膳', 1], [17, '晚膳初开', 5, 1], [17.25, '晚膳', 5, 2], [17.5, '晚膳', 5, 3], [17.75, '晚膳', 5, 4], [18.25, '晚膳', 5, 3], [18.75, '晚膳', 5, 2], [19.25, '晚膳将散', 5, 1], [19.75, '收碗', 4], [20.5, '闭堂', 0]],
    [[0, '就寝', 0], [5.5, '晨起', 6], [6.25, '出早课', 0], [7, '早课 · 洗晒', 1], [10.5, '早课', 0], [12.5, '午歇', 2], [13.5, '修习', 0], [15, '收衣', 3], [16.5, '晚课', 0], [18.25, '归院', 6], [18.75, '乘凉', 5], [19.75, '乘凉', 2], [20.5, '夜静', 4], [21.5, '就寝', 0]],
    [[0, '夜静', 0], [5.5, '晨露', 1], [7, '理药', 3], [10, '送水', 3], [11, '歇晌', 2], [12.25, '午歇', 0], [14, '浇灌', 3], [16, '理药', 1], [17.25, '暮归', 5], [18.5, '静园', 0], [20.5, '巡夜', 6], [21.5, '夜静', 0], [23, '巡夜', 6], [23.5, '夜静', 0]]
  ];
  const stature = 224 * .44;
  function status(s, h) {
    if (s >= 4) return { p: 0, load: 0 };
    const [, label, p, load = 0] = schedule[s].filter(x => h >= x[0]).pop();
    return { p, label, load };
  }
  // 这些动作位属于有名有姓的人（由 drawActorT 单独画、能说话），人群层跳过
  function named(s, id, x, o) {
    if (s === 0) return id === 'grillman' && o === 1 ? 'zhou' : id === 'vendor' ? 'yu' : null;
    if (s === 1) return id === 'drink' && o === 15 && x < 1000 ? 'jiang' : ({ cook: 'zheng', serve: 'xing', clear: 'xing' }[id] || null);
    if (s === 2) return (id === 'go' && (o === 0 || o === 3)) ? 'tang' : ({ wash: 'su', water: 'shi', music: 'xu' }[id] || null);
    if (s === 3) return id === 'idleM' && o === 14 ? 'lu' : ({ water: 'shi', herb: 'he', hebo: 'he', pour: 'shen' }[id] || null);
    return null;
  }
  function compose(s, h, t, n) {
    const { p, load: level } = status(s, h), U = s < 4 ? .8 : 1, unit = U;
    const items = [], fx = [];
    const prop = (id, x, y, w, hh, tone = 0, sd = true, sy) => { const im = pimg(id); hh = hh || (im ? w * im.height / im.width : w * .8); items.push({ k: 'p', id, x, y, w, h: hh, tone, sd, sy }); };
    const actor = (id, x, y, hh = 122, flip = false, o = 0, tone = 0, drawShadow = true, clock = t) => {
      if (named(s, id, x, o)) return;
      if (!['kitten', 'dog', 'cat'].includes(id)) { const chair = ['bite', 'eat', 'talk', 'skewer', 'gossip', 'drink'].includes(id); hh = (chair ? 84 : (id === 'go' || id === 'music') ? 75 : stature); } else hh = hh * unit;
      items.push({ k: 'a', id, x, y, h: hh, flip, o, tone, sd: drawShadow, clock });
    };
    const walk = (id, x, y, x2, y2, secs, hh = 120, seed = 0, tone = 0) => {
      const u = (t / (secs * 2) + seed) % 1, back = u >= .5, k = back ? 2 - u * 2 : u * 2;
      let sign = ['serve', 'walkSoup'].includes(id); const X = x + (x2 - x) * k, Y = y + (y2 - y) * k; if ((x2 < x) !== back) sign = !sign;
      actor(id, X, Y, hh, sign, 0, tone, true, t * Math.abs(Math.hypot(x2 - x, y2 - y) / secs) / 91); return [X, Y];
    };
    const blur = (c, x, y, a, b, col, src = 'multiply') => { c.save(); c.globalCompositeOperation = src; c.translate(x, y); c.scale(a, b); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(.47, col.slice(0, 7) + '4a'); g.addColorStop(1, col.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
    const halo = (x, y, w, hh, alpha, col = '#ff8a21') => fx.push(c => { c.save(); c.translate(x, y); c.scale(w, hh); c.globalCompositeOperation = 'screen'; c.globalAlpha = alpha; const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(.31, col + '86'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); });
    const steam = (x, y, k = 1, off = 0) => fx.push(c => { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const f = (t * .56 + i * .347 + off) % 1, dx = Math.sin(i * 43 + off) * 16 * k + Math.sin(t * 1.64 + f * 5 + i * .91) * f * 18 * k; c.globalAlpha = Math.sin(f * Math.PI) ** .84 * (n ? .27 : .36); const r = (9 + f * 21) * k, Y = y - (5 + f * 91) * k, X = x + dx; const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fffaedaa'); g.addColorStop(1, '#e2f4ff00'); c.fillStyle = g; c.fillRect(X - r, Y - r, r * 2, r * 2); } c.restore(); });
    const fire = (x, y, w) => { if (!p) return; fx.push(c => { blur(c, x, y, w, 35, '#ff691666', 'screen'); for (let i = 0; i < 7; i++) { const r = (t * .53 + i * .37) % 1; c.fillStyle = 'rgba(255,201,100,' + (1 - r) * .83 + ')'; c.fillRect(x + Math.sin(i * 64) * w * .63 + 8 * Math.cos(t * 4 + i), y - r * r * 81, 2, 2.5); } }); };
    function table(x, y, w, kind, occ, key, round = false) {
      const full = occ > 0, used = p === 4 && key % 2;
      const id = (round ? 'round' : 'long') + (used ? 'Used' : full ? kind : 'Empty');
      const H = round ? 92 : 86, row = round ? 2 : 5, ht = 105;
      const guests = kind === 'BBQ' ? ['bite', 'talk', 'skewer', 'eat', 'gossip'] : kind === 'Tea' ? ['gossip', 'talk'] : ['eat', 'talk', 'drink', 'eat', 'gossip'];
      const shift = key % row, y0 = y - (round ? 43 : 37);
      if (!round) prop('bench', x, y0, w * .87, 40, 1, true, y0 - 8);
      for (let j = 0; j < row; j++) {
        const X = round ? x + (j === 0 ? -1 : 1) * w * .24 : x + (j - 2) * w * .18;
        if (round) prop('stool', X, y0 + 1, 44, 42, 1, true, y0 - 8);
        const pos = round ? j : [3, 1, 0, 2, 4][j]; if (!full || pos >= occ) continue;
        let g = guests[(j + shift) % guests.length];
        if (round) g = kind === 'Tea' ? (j ? 'talk' : 'gossip') : (j === 0 ? (key % 2 ? 'eat' : 'drink') : (key % 2 ? 'gossip' : 'talk'));
        if (!round && kind === 'BBQ') g = (key === 1 ? ['bite', 'talk', 'skewer', 'eat', 'gossip'] : ['gossip', 'skewer', 'talk', 'drink', 'bite'])[j];
        if (!round && kind === 'Meal') g = (key === 3 ? ['talk', 'gossip', 'eat', 'drink', 'talk'] : ['drink', 'eat', 'talk', 'gossip', 'eat'])[j];
        if (round && key === 3) g = j ? 'drink' : 'talk'; if (round && key === 4) g = j ? 'gossip' : 'eat';
        actor(g, X, y0 - 2, ht + ((j + key) % 3) * 2, j >= Math.floor(row / 2) + Number(!round), key * 3 + j * 2, 0, false);
      }
      prop(id, x, y, w, H);
      if (!round) prop('bench', x, y + 31, w * .83, 40); else for (const d of [-1, 1]) prop('stool', x + d * w * .30, y + 26, 44, 42);
      if (full && kind !== 'Tea') steam(x + w * .05, y - H * .74, .68, key * .17);
    }
    const meal = p === 2 || p === 3 || p === 5, rush = level >= 3;
    if (s === 0) {
      const load = [[0, 0, 0], [1, 0, 0], [2, 1, 1], [4, 3, 1], [5, 4, 2]][level], lit = p === 2 || p === 3 || p === 5;
      // 檐下灯索
      fx.push(c => { const data = pimg('festoon'); if (!data) return; const D = tinted('p_festoon', data, n, 0); for (const x of [561, 1691]) { const y = 563, w = 748; c.save(); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + 114, x + w, y); c.lineWidth = 3.2; c.strokeStyle = '#573323'; c.stroke(); c.lineWidth = 1.35; c.strokeStyle = '#ce9855'; c.stroke(); for (let j = 0; j < 7; j++) { const q = (j + 1) / 8, xx = x + q * w, yy = y + 228 * q * (1 - q); const sy = [37, 50, 58, 62, 58, 50, 37][j], sx = [63, 143, 224, 304, 387, 467, 545][j], sc = .54; c.drawImage(D, sx - 34, sy, 68, 156, xx - 34 * sc, yy - 1, 68 * sc, 156 * sc); } c.restore(); } });
      if (n) for (const x of [561, 1691]) for (let j = 0; j < 7; j++) { const q = (j + 1) / 8, xx = x + q * 748, yy = 563 + 228 * q * (1 - q); halo(xx, yy + 33, 66, 74, .48 + .025 * Math.sin(t * 2 + j), '#ff7a23'); halo(xx, yy + 36, 20, 26, .53, '#ffcf85'); }
      function broiler(x, y, right) {
        const active = lit && (!right || rush), hot = active, u = right ? 1.6 : 0;
        if (hot) { halo(x, y - 3, 158, 48, n ? .58 : .26); halo(x, y - 50, 128, 87, n ? .48 : .21); }
        if (p && p !== 4 && (!right || rush)) actor('grillman', x, y - 28, 104, right, right ? 4 : 1);
        prop(hot ? 'roast' : 'closed', x, y, 228, 88, hot ? 0 : 1);
        if (!hot) return;
        for (let j = 0; j < 5; j++) { const v = t * 4.6 + u + j * 2.3; halo(x + (j - 2) * 31, y - 54 + 2 * Math.sin(v), 30, 12, .38 + .16 * Math.cos(v), '#ff5416'); }
        fx.push(c => { c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 11; j++) { const q = (t * (.63 + .067 * (j % 4)) + j * .758 + u) % 1; const xx = x + Math.sin(j * 58 + u) * 76 + Math.sin(t * 2.83 + j) * q * 9, yy = y - 59 - q * (38 + j % 3 * 15); c.globalAlpha = (1 - q) * .87; c.fillStyle = j % 3 ? '#ffa73b' : '#ffe195'; c.beginPath(); c.ellipse(xx, yy, .95, 1.72, -.27, 0, Math.PI * 2); c.fill(); } c.restore(); });
        for (let k = 0; k < 3; k++) steam(x - 55 + 56 * k, y - 66, .83 + .16 * k, u + .28 * k);
      }
      prop('steamer', 523, 1181, 277, 200, p ? 0 : 1); if (lit) { steam(523, 1102, .77, .25); steam(465, 1069, .86, .77); }
      prop('washbin', 302, 1125, 142, 83, 1); prop('winebar', 2398, 1177, 272, 195, p ? 0 : 1);
      if (n) { halo(2362, 1102, 87, 72, .26); halo(479, 1112, 79, 83, .27); }
      prop('prep', 749, 1135, 159, 96, p ? 0 : 1);
      broiler(1056, 1115, false); broiler(1944, 1115, true);
      if (rush) { actor('queueM', 985, 1242, 103, false, 5); actor('queueF', 905, 1285, 100, true, 3); actor('idleF', 2030, 1234, 100, true, 4); actor('queueF', 670, 1263, 99, false, 2); actor('queueM', 2259, 1242, 102, true, 6); }
      if (level >= 2) walk('bowl', 1305, 1072, 1691, 1072, 5.2, 101, .06);
      if (level >= 3) walk('tray', 1310, 1255, 1655, 1255, 4.85, 102, .35);
      if (level === 4) { actor('idleF', 588, 1319, 100, true, 6); actor('idleM', 2319, 1330, 104, false, 9); }
      table(2042, 1411, 437, 'BBQ', load[0], 1); table(944, 1490, 437, 'BBQ', load[1], 2); table(2018, 1620, 188, 'Tea', load[2], 3, true);
      table(490, 1489, 189, 'Tea', rush ? 2 : 0, 5, true); table(1302, 1660, 191, 'Meal', rush ? (level === 4 ? 2 : 1) : 0, 6, true); table(1698, 1660, 187, 'Tea', level === 4 ? 2 : 0, 8, true);
      prop('new_bloom', 420, 1611, 95, 98, 1); prop('new_bamboo', 2607, 1381, 88, 122, 1); prop('new_tea', 2462, 1342, 113, 89, p ? 0 : 1); prop('stool', 2368, 1368, 43, 41); prop('stool', 2533, 1370, 43, 41);
      if (lit) { actor('idleM', 1182, 1307, 99, false, 1); actor('idleF', 1746, 1313, 99, true, 3); }
      prop('stand43', 2412, 1614, 225, 208, p ? 0 : 1);
      if (p) { steam(2377, 1517, .71); actor('dog', 1860, 1506, 63, false, 1); walk('cat', 704, 1632, 1024, 1632, 5.7, 45, .28); if (level >= 2) actor('queueF', 2204, 1685, 101, true, 6); }
      actor('kitten', 637, 1595, 40, true, 5, 1);
      if (n) for (const x of [2327, 2496]) halo(x, 1473, 61, 79, .35);
    }
    if (s === 1) {
      const occ = [[0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 1, 0], [3, 2, 0, 1, 1, 0], [4, 3, 2, 0, 1, 2], p === 5 ? [4, 5, 1, 1, 2, 2] : [5, 4, 2, 1, 2, 2]][level];
      prop('tea', 2373, 511, 254, 137); prop('pickle', 2374, 716, 178);
      prop('counter', 1107, 572, 453, 109, p ? 0 : 1); prop('kettle', 1420, 576, 141, 96, p ? 0 : 1); prop('buns', 1690, 578, 334, 134, p ? 0 : 1);
      if (p) { for (const [x, y, k] of [[1421, 488, 1.25], [836, 393, .8], [595, 433, .87], [1039, 488, .86], [1185, 482, .75], [1597, 488, 1.09], [1766, 480, 1.13], [2463, 870, .99]]) steam(x, y, k, x * .2); fire(1421, 543, 46); }
      if (meal) { const line = [['queueM', 1191, 694, 0], ['queueF', 1555, 692, 1], ['queueF', 1098, 737, 0], ['queueM', 1649, 735, 1], ['queueM', 1009, 769, 0], ['queueF', 1741, 770, 1]]; for (let j = 0; j < [0, 0, 2, 4, 6][level]; j++) { const [a, x, y, f] = line[j]; actor(a, x, y, 118, !!f, j * 3); } if (rush) actor('idleM', 2059, 754, 120, true, 8); }
      table(651, 1012, 443, 'Meal', occ[0], 3); table(1994, 1032, 443, 'Meal', occ[1], 4);
      prop('new_bamboo', 332, 1021, 90, 114, 1); prop('new_basin', 2298, 1018, 78, 89, 1);
      if (meal) { const [x, y] = walk('walkSoup', 1183, 937, 1510, 937, 4.4, 121, .34); steam(x + (((t / 8.8 + .34) % 1) < .5 ? 23 : -23), y - 68, .37); if (rush) walk('tray', 1148, 1170, 1552, 1170, 5.1, 119, .17); if (level >= 2) walk('bowl', 1174, 1390, 1508, 1390, 4.6, 117, .15); if (level === 4) { actor('idleM', 2336, 1136, 121, false, 3); actor('idleF', 2420, 1163, 119, true, 7); } if (level >= 3) { actor('queueM', 340, 1158, 120, false, 9); actor('idleF', 888, 1175, 120, true, 8); } }
      table(503, 1370, 190, 'Meal', occ[2], 1, true); table(936, 1370, 190, 'Meal', occ[3], 2, true); table(1731, 1366, 190, 'Meal', occ[4], 3, true); table(2185, 1363, 190, 'Meal', occ[5], 4, true);
    }
    if (s === 2) {
      prop('new_papers', 803, 1081, 185, 96, 1); prop('stool', 805, 1136, 44, 42); prop('new_orchid', 664, 1088, 81, 89, 1); prop('new_tea', 2151, 972, 144, 105, 1);
      for (const j of [-1, 1]) prop('stool', 2151 + j * 119, 971, 43, 41);
      prop('new_bamboo', 1949, 987, 87, 102, 1); prop('new_bloom', 571, 881, 84, 86, 1); prop('new_box', 2640, 917, 102, 71, 1); prop('cushion', 260, 1250, 85, 42, 0, true, 1240);
      prop('zither', 259, 1273, 179, 75);
      for (const j of [-1, 1]) prop('bluepad', 2061 + j * 82, 1144, 73, 42, 1, true, 1130);
      prop('chess', 2061, 1147, 94, 78);
      prop('teadesk', 462, 1278, 139, 80); if (p) prop('cups', 460, 1226, 69, 36, 0, false, 1279);
      prop('stool', 372, 1290, 42, 42); prop('stool', 547, 1290, 42, 42);
      if (p) actor('kitten', 709, 838, 46, false, 4, 1);
      if (p === 6) { actor('idleM', 2964, 1374, 125, true, 3, 1); actor('idleF', 621, 1208, 118, true, 0, 1); }
      if (p === 5 || p === 4) { actor('idleF', 621, 1208, 118, true, 0, 1); if (p !== 4) actor('idleM', 2964, 1374, 125, true, 3, 1);
        if (p === 5) { actor('idleF', 1082, 1270, 119, true, 5); actor('queueF', 1001, 1243, 115, false, 1, 1); actor('idleM', 2555, 1249, 119, true, 6); actor('idleM', 2445, 1207, 125, false, 2, 1); walk('bowl', 645, 948, 836, 948, 3.1, 115, .26, 1); } }
      if (p === 1 || p === 0 && h >= 6 && h < 12) { actor('idleM', 2555, 1249, 119, true, 6); actor('idleF', 1082, 1270, 119, true, 5); }
    }
    if (s === 3) {
      prop('new_herbs', 994, 1500, 221, 133, 1); prop('stool', 992, 1554, 43, 43, 1); prop('new_orchid', 1158, 1634, 72, 86, 1); prop('new_basin', 2003, 1455, 76, 99, 1); prop('new_box', 2139, 1491, 109, 72, 1);
      prop('new_tea', 2480, 783, 142, 98, 1); for (const d of [-1, 1]) prop('stool', 2480 + 111 * d, 799, 43, 42, 1);
      prop('new_bamboo', 2645, 721, 90, 115, 1); prop('new_box', 462, 754, 110, 66, 1); prop('new_papers', 661, 797, 172, 88, 1); prop('stool', 654, 847, 42, 41, 1);
      if (p === 3) actor('idleF', 1240, 1524, 110, true, 1);
      prop('sprouts', 1210, 1176, 126, 62); if (p === 2) actor('idleF', 1831, 885, 117, false, 4);
      fx.push(c => { for (let j = 0; j < 33; j++) { const u = (t * .18 + j * .341) % 1; c.fillStyle = 'rgba(205,255,255,' + (.73 * Math.sin(u * Math.PI)) + ')'; c.beginPath(); c.arc(1500 + Math.cos(j * 7.1) * 340 + 7 * Math.sin(u * 3), 555 + 62 * Math.sin(j * 41) - 126 * u, 1.2 + j % 3 * .6, 0, 7); c.fill(); } });
      // 沈禾浇水的水线（人在时）
      if (whereOf('shen') === 'garden' && cur && cur.id === 'tj_life_garden') fx.push(c => { if (frame('pour', t, 1) < 2) return; for (let j = 0; j < 12; j++) { const u = (t * 2.75 + j / 12) % 1; c.fillStyle = n ? '#88f9fdde' : '#56afcdbb'; c.fillRect(776 - u * 62 + 2 * Math.cos(j * 2), 1240 + u * 14 + u * u * 58, 2.3, 4); } });
    }
    return { items, fx };
  }

  // ---------------- 时辰 ----------------
  const shi = () => { const q = F().qz_shi; if (q) return q; const t = window.TOD ? TOD() : ''; return t === 'night' ? '戌' : t === 'dawn' ? '卯' : t === 'dusk' ? '酉' : '午'; };
  const isNight = () => { const s = shi(); return s === '戌' || s === '子'; };
  // 每个时辰取 Codex 排班里的一个代表时刻（饭点、早课、乘凉、巡夜都看得到）
  const HOUR = { '卯': 6.6, '午': 11.8, '酉': 17.6, '戌': 18.9, '子': 23.2 };
  const hour = () => HOUR[shi()] || 12;

  // ---------------- 12 个有名有姓的人：在哪、做什么 ----------------
  // 照 Codex 动作位；每个时辰一处。支线进行中的人另由 QUEST 覆盖。
  const SPOT = {
    zhou: { yard: ['tj_life_yard', 'grillman', 1056, 1087, 104], room: ['tj_life_e3', 'idleM', 493, 624, 99, true] },
    yu: { yard: ['tj_life_yard', 'vendor', 2259, 1549, 100] },
    zheng: { hall: ['tj_life_hall', 'cook', 1424, 529, 125] },
    xing: { hall: ['tj_life_hall', 'serve', 719, 695, 127, false, [630, 808, 2.75]] },
    jiang: { hall: ['tj_life_hall', 'drink', 560, 973, 84, false, null, 'seat'], room: ['tj_life_w2', 'idleF', 637, 595, 99] },
    su: { court: ['tj_life_court', 'wash', 996, 935, 119] },
    shi: { court: ['tj_life_court', 'water', 2472, 1020, 122, false, [2351, 2593, 4.4]], garden: ['tj_life_garden', 'water', 1800, 1566, 122, false, [1652, 1948, 4.5]] },
    xu: { court: ['tj_life_court', 'music', 260, 1254, 102], room: ['tj_life_w1', 'idleF', 462, 640, 99, true] },
    tang: { court: ['tj_life_court', 'go', 1988, 1137, 97], room: ['tj_life_e1', 'idleM', 510, 466, 99] },
    he: { garden: ['tj_life_garden', 'hebo', 1175, 1133, 125] },   // 12-24 何伯重画（Codex R1085 第二版）：打理花圃的老花匠，剪花浇水 12 帧，说话 6 帧
    shen: { garden: ['tj_life_garden', 'pour', 816, 1308, 124], room: ['tj_life_w2', 'queueF', 1157, 478, 99, true] },
    lu: { garden: ['tj_life_garden', 'idleM', 1680, 1586, 122, true], room: ['tj_life_e3', 'queueM', 963, 564, 99] },
  };
  const WHERE = {
    zhou: { '卯': 'room', '午': 'yard', '酉': 'yard', '戌': 'yard' },
    yu: { '午': 'yard', '酉': 'yard', '戌': 'yard' },
    zheng: { '卯': 'hall', '午': 'hall', '酉': 'hall', '戌': 'hall' },
    xing: { '卯': 'hall', '午': 'hall', '酉': 'hall', '戌': 'hall' },
    jiang: { '卯': 'hall', '午': 'hall', '酉': 'hall', '戌': 'room' },
    su: { '卯': 'court', '午': 'court', '酉': 'court' },
    shi: { '卯': 'court', '午': 'garden', '酉': 'court' },
    xu: { '卯': 'room', '午': 'room', '酉': 'court', '戌': 'court' },
    tang: { '卯': 'room', '午': 'room', '酉': 'court', '戌': 'court' },
    he: { '卯': 'garden', '午': 'garden', '酉': 'garden' },
    shen: { '卯': 'garden', '午': 'garden', '酉': 'garden', '戌': 'room' },
    lu: { '卯': 'room', '午': 'room', '戌': 'garden', '子': 'garden' },
  };
  // 对白：Codex 第五十轮《生活区对白》原文（待 Gemini 定稿）。[名字, 切换时刻, 前句, 后句, [[问, 答]×3]]
  const CHAT = window.LIFE1219_CHAT = {
    zhou: ['周照', 16.5, '我第一次当值，把玉米烤成了炭。叶师兄，今天你来得巧，看这圈金边！', '叶师兄，这把刚翻过面，别急。等油滴下去，火苗一蹿，我就给你。', [['怎么轮到你烤串？', '上回我夸掌炉的手艺好。他说，既然懂行，下次你来。唉，这嘴！'], ['那只黄狗呢？', '叫阿黄。它守着东边的烤架呢。喊它十声，还不如翻一串肉。'], ['给谁留的玉米？', '给巡夜的闻朔。他总说不饿，回回连玉米粒都啃得干干净净。']]],
    yu: ['余婶', 17, '少宗主，红薯烫手，容我拿两张荷叶给您垫着。', '少宗主，糖衣刚收住。您看，灯影落在山楂上，亮晶晶的。', [['哪一只最甜？', '挑这个裂口的。看着丑，可您顺着缝闻闻，蜜都烤出来啦。'], ['这串怎么短一截？', '有位弟子只带了半份钱。我把一串分成两串，他高高兴兴拿去跟同屋分了。'], ['忙得过来吗？', '过得来！哎，您快把筐放下，叫人看见我使唤少宗主，这可怎么好。']]],
    zheng: ['郑师傅', 17, '少宗主，碗往前递一递。锅底这点焦黄的锅巴，得趁脆吃。', '散了晚课才来？给您留着呢。汤坐在热水里，连葱花都是刚撒的。', [['汤怎么这么鲜？', '松菌撕着下锅，手指粗细就成。火一急，香气全跑到梁上去啦。'], ['馒头好像小了些。', '唉，您也看出来了。我这就给您添一个。'], ['能搭把手吗？', '哎哟，灶前滑，您站着就好。真要帮忙，劳烦您把后面那几位劝成两队。']]],
    xing: ['阿杏', 99, '少宗主，劳烦让半步。这两碗汤烫得很，我手可有点抖。', '嘘，师傅在后面打盹呢。您把碗给我吧，我轻轻放下。', [['怎么认得这么多碗？', '看碗底。刻着一条鱼的是江沅的。她天天喝汤，鱼都快游活了。'], ['今天忙坏了吧？', '那桌说不吃姜，这桌说多放姜……我端到半道，还得停下来闻一闻。'], ['你吃过了吗？', '师傅给我扣了一碗饭。等您几位吃完，我就坐窗边去，能看见山下亮灯的地方。']]],
    jiang: ['江沅', 17, '叶师兄，这边还有空位。您往里坐，我把碗挪一挪。', '这汤太香了。我本想问问明早练什么，一抬头，师姐都吃完走了。', [['碗底怎么有条鱼？', '我爹烧的。他说我头回离家，怕我吃饭时没人作伴，就画了条鲤鱼。'], ['早课还习惯吗？', '以前听见钟响，我头一个念头是再睡一会儿。如今嘛，先想膳堂蒸的什么。'], ['怎么只喝汤？', '刚咬了一口师兄烤的辣椒。他说微辣……您替我尝？']]],
    su: ['苏婶', 15, '少宗主，劳您认认这条发带。今早洗了七件衣裳，倒洗出八条发带来。', '西边日头落得早。我把没干透的都翻过一面了，您摸摸袖口再收。', [['发带上绣了什么？', '一尾小红鲤。咦，您说膳堂里有个姑娘，连碗底都画着鱼？那我可有处问啦。'], ['这篮子我来提吧。', '哎，您别沾这皂角水！手上刚磨了泡吧？我儿头回学木工，也这么攥着手。'], ['猫睡的是谁的衣裳？', '旧袄改的小垫子。它原先只挑晒好的白衣裳睡，我可算把这位祖宗哄住了。']]],
    shi: ['石满', 99, '借过，借过……哎哟，少宗主！没溅着您的袍子吧？', '何伯说嫩根经不得冲。少宗主，您看，我这两桶水得分八趟往壶里舀。', [['肩上疼不疼？', '头几天疼。后来苏婶把旧布缝了个肩垫。您看，里面还絮着棉花。'], ['挑水有什么窍门？', '空桶下井，绳子得先松这么一寸。您听，咕咚一声，这就灌满了。'], ['怎么知道该歇了？', '听桶响。两只桶一起拍我的腿，我就知道步子乱了，该把担子放下了。']]],
    xu: ['许听澜', 18, '叶师兄，您坐近些。这段曲子里有一声落雨，听听我弹得像不像。', '东院的棋子又响了。叶师兄，您听，下一声落子，我正好接上一拍。', [['这曲子有名字吗？', '原来叫《听泉》。自打搬来院里，多了井绳响、竹叶响，我还没想好新名字。'], ['谁在替你打拍子？', '唐砚。他下棋慢得很。我有一回按着弦等了半盏茶，他还在想。'], ['怎么停下来了？', '您听，井台上的水滴到桶里了。这个尾音，比我自己收的好。']]],
    tang: ['唐砚', 18, '叶师兄，先别说，容我再想一手。您一开口，他又要说我请了帮手。', '叶师兄，刚才西院的琴停了？坏了，听澜又在等我落子。', [['这盘谁占上风？', '我占了四个角，他占了中间。我现在有点担心，他是特意让我围着院墙住。'], ['你怎么总在想？', '我师兄说，落子前要看三步。我倒是看了三步，可他偏走了第四条路。'], ['输了有什么彩头？', '替对方叠三天被子。我先前连输四局，东院那排床铺我闭着眼都认得。']]],
    he: ['何伯', 17, '少宗主，当心脚边。那两片嫩芽我盼了四十来天，今早才肯冒头。', '天色暗下来，您往那叶尖上看，露珠底下那一点青，白日里可看不清。', [['怎么知道该浇水了？', '我没那辨灵气的本事。土攥一把，松手能散开，根底下就还透得过气。'], ['这么小也认得出来？', '您数数叶背的细筋。一边三道，一边四道。这一畦里，就它生得这样。'], ['为什么系着红线？', '给我自己记日子的。苗一冒头我就打个结，眼神再差，摸也摸得出来。']]],
    shen: ['沈禾', 14, '叶师兄，脚步轻些。何伯守了四十多天的那盆苗，今早终于顶开土了。', '我刚把这一壶水分完。叶师兄，您看，最里面那株的叶子总算舒展开了。', [['这水从哪儿来？', '石满从东院挑来的。头一回我说半桶就够，他送来两只半满的桶，说这样肩膀才平。'], ['怎么浇得这么慢？', '我上回一壶下去，种子全挤到地头。何伯蹲在那儿，说，这一排倒是站得齐。'], ['你也来歇脚吗？', '再等一小会儿。我得看看水有没有渗到下头去，免得表面湿了，根还在渴。']]],
    lu: ['闻朔', 22, '刚换的灯芯，亮得有点晃眼。叶师兄，您从这边走，石阶上有露水。', '嘘……叶师兄，您听见了吗？方才竹林里咔嚓一声。我还当有人，原来是我自己踩着了枯枝。', [['夜里怕不怕？', '头一晚怕。我从这里一路哼着曲子走到井边，第二天半个院子都知道我走调了。'], ['手里藏着什么？', '周照留的玉米。揣了一路，还带着点炭香。您要尝尝吗？'], ['要我陪你走一段吗？', '好啊。陪我走到下一盏灯就行。慢点走，那盏灯离得近。']]],
  };

  // ---------------- 三条小支线（三日自由期起即可接；计入主线「任意完成 2 个支线」）----------------
  // 存档：S.flags.sq[id].s（0 未接 / 1 进行中 / 3 完成，和 SQ_DEFS 一致）；步骤 S.flags.tj_life[id]
  const open = () => { const f = F(); return !!(f.ch1_free || f.ch1_after || f.ch2_roam || f.ch2_night || f.ch2_hall || f.ch2_liuyun) && (!f.ch3 || (f.c9 || 0) >= 1); };   // 12-23：下山前没做的，第九章回来还能接（作者 12-20）
  const sq = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });
  const step = (id, v) => { const L = F().tj_life = F().tj_life || {}; if (v !== undefined) L[id] = v; return L[id] || 0; };
  const QDEF = [
    { id: 'tj_life_ribbon', name: '第八条发带', giver: ['tj_life_court', '苏婶'], target: ['tj_life_w2', '江沅'], where: '天剑宗 · 外门弟子院 · 西院井边苏婶',
      desc: '苏婶今早洗了七件衣裳，倒洗出八条发带来。发带上绣着一尾小红鲤。',
      goals: ['在洗衣坊与苏婶交谈，接过那条多出来的绣花发带。', '去西院乙二找江沅，问问这条发带是谁的', '返回洗衣坊，向苏婶报个信。'], reward: { exp: 120, gold: 150 } },
    { id: 'tj_life_slow', name: '慢一手', giver: ['tj_life_court', '唐砚'], target: ['tj_life_court', '许听澜'], where: '天剑宗 · 外门弟子院 · 东院桂树下唐砚',
      desc: '唐砚昨晚迟迟没落子，许听澜的曲子停在了最后一句。',
      goals: ['在东院与对着棋盘发愁的唐砚交谈。', '前往隔墙西院找到许听澜，把唐砚的话带给她。', ''], reward: { exp: 120, gold: 150 } },
    { id: 'tj_life_lamp', name: '留一盏灯', giver: ['tj_life_yard', '周照'], where: '天剑宗 · 膳堂外院 · 炭炉旁周照',
      desc: '闻朔巡夜回来总摸黑，周照托你看一眼右边书案上的灯。',
      goals: ['在膳堂外与守着炭炉的周照交谈。', '去东院甲三（周照和闻朔住的那间），看看桌上的油灯和字条', '返回膳堂外，把字条上的话转告周照。'], reward: { exp: 120, gold: 150 } },
  ];
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', target: q.target || q.giver, n: 1, cond: open, accept: [], done: [], reward: q.reward, life1219: true };
    Object.defineProperty(d, 'goal', { enumerable: true, get() { return q.goals[step(q.id)] || q.goals[1]; } });
    QS[q.id] = d;
  }
  function regQuests() {
    if (!window.SQ_DEFS) return false;
    for (const d of Object.values(QS)) if (!SQ_DEFS.some(x => x.id === d.id)) SQ_DEFS.push(d);
    if (window.TJ_SIDE_REG) for (const d of Object.values(QS)) try { TJ_SIDE_REG(d.id, () => sq(d.id).s >= 3); } catch (e) {}
    return true;
  }
  if (!regQuests()) setTimeout(regQuests, 0);
  setTimeout(regQuests, 1500);
  // 任务栏寻路：支线目标在生活区里 → 先领到集市西口
  async function acceptQ(id) {
    const d = QS[id];
    const k = await choose('支线 · ' + d.name, ['接下（报酬：' + (window.SQ_REWARD_TEXT ? SQ_REWARD_TEXT(d) : '修为 +' + d.reward.exp + '、灵石 ' + d.reward.gold) + '）', '下次再说']);
    if (k !== 0) return false;
    sq(id).s = 1; step(id, 1); playSnd && playSnd('ui_confirm'); toast('接取支线：' + d.name + ' —— ' + d.goal, 2600); return true;
  }
  async function finishQ(id) {
    const d = QS[id], h = S.hero, lv0 = h.lv;
    sq(id).s = 3; step(id, 3);
    h.gold += d.reward.gold; const ups = gainExp(d.reward.exp);
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('支线完成 · ' + d.name, ['经验 +' + d.reward.exp, '灵石 +' + d.reward.gold]);
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    try { window.TJ_SIDE_CHECK && TJ_SIDE_CHECK(); } catch (e) {}
  }
  window.LIFE1219_Q = { QS, step, sq };

  // 支线进行中，相关的人守在固定的地方（优先于日常排班）
  function questPin(key) {
    const s = id => sq(id).s, n = step, un = id => s(id) === 1 || (open() && s(id) < 3);   // 12-25：做到一半下山再回来（这时还不能新接），手上这条的人照样守着
    if ((key === 'jiang' || key === 'shen') && s('tj_life_ribbon') === 1 && n('tj_life_ribbon') === 1) return 'room';
    if (key === 'su' && un('tj_life_ribbon')) return 'court';
    if ((key === 'xu' && s('tj_life_slow') === 1) || (key === 'tang' && un('tj_life_slow'))) return 'court';   // 隔墙下棋听琴：两人都在院子里
    if (key === 'zhou' && un('tj_life_lamp')) return 'yard';   // 守着膳堂外的炭炉走不开
    if (key === 'lu' && s('tj_life_lamp') === 1) return 'garden';   // 闻朔今晚巡夜，不在屋里
    return null;
  }
  function whereOf(key) { const q = questPin(key); if (q) return q; return WHERE[key][shi()] || null; }

  // ---------------- 说话 ----------------
  async function chat(key) {
    const C = CHAT[key], h = hour();
    const greet = key === 'xing' ? (h >= 13 && h < 16 || h >= 19.5 ? C[3] : C[2]) : key === 'shi' ? (whereOf('shi') === 'garden' ? C[3] : C[2]) : (h >= C[1] ? C[3] : C[2]);
    if (!(key === 'su' && open() && sq('tj_life_ribbon').s === 0)) await say(C[0], greet);
    for (;;) {
      const k = await choose(C[0], C[4].map(x => x[0]).concat(['告辞']));
      if (k < 0 || k >= C[4].length) return;
      await say('叶孤星', C[4][k][0]); await say(C[0], C[4][k][1]);
    }
  }
  // 支线对白（12-23：Gemini 新稿，一字不改；演出用 r943 那套舞台：换时辰、摆人、走位，演完还原）
  const V = '叶孤星', X = '星旋';
  // 演一段：o 舞台设置（没有就地演），L 台词表
  async function act(o, L) {
    if (!window.R943T || !window.R943S) { for (const l of L) if (typeof l[0] === 'string') await (l[0] ? say(l[0], l[1]) : narrate(l[1])); return; }
    await R943T.run(async () => { await R943S.go(o); await R943S.lines(L.map(f => typeof f === 'function' ? f : f)); });
  }
  // 临时请一位生活区的人上台（原地图上没有他的时候）
  function guest(key, x, y, pose, flip) { const a = addActor('none', x, y, CHAT[key][0], '#c9a86a'); a.npc = { l1219: true, key, name: CHAT[key][0], act: pose, flip: !!flip, hs: 99, noLabel: true, mark: () => false, talk: async () => {} }; a._stg = CHAT[key][0]; a.h = 104; if (window.R943S && R943S.on()) R943S.after(() => { world.actors = world.actors.filter(b => b !== a); }); return a; }
  // 都按这位现在站的地方来（地图换过版、摆设挪过，写死坐标会站歪）：me = 他站哪；beside = 站到他左 / 右边能站的地方
  const me = n => (world.actors || []).find(a => a.npc && a.npc.name === n && !a.hidden) || world.player;
  function beside(n, side, d = 104, dy = 16) { const a = me(n), T = world.map.T, ok = (x, y) => { try { return canStand(T, x, y); } catch (e) { return true; } };
    for (const s of [side, -side]) for (const k of [d, d + 24, d - 18, d + 52]) for (const e of [dy, dy + 26, dy - 26, dy + 54]) if (ok(a.x + s * k, a.y + e)) return [a.x + s * k, a.y + e, s < 0 ? 'right' : 'left'];
    return [a.x + side * d, a.y + dy, side < 0 ? 'right' : 'left']; }
  const by = (n, side, o = {}) => { const a = me(n); return Object.assign({ at: beside(n, side), cam: [a.x + side * 40, a.y + 50], zoom: 1.1, cast: { [n]: [a.x, a.y, side < 0 ? 'left' : 'right'] } }, o); };
  const pose = (n, k, flip) => { const a = R943S.find(n); if (!a || !a.npc) return; a.npc.act = k; if (flip != null) a.npc.flip = flip; };
  async function talk(key) {
    if (open() || ['tj_life_ribbon', 'tj_life_slow', 'tj_life_lamp'].some(id => sq(id).s === 1)) {
      const R = window.R943S;
      // 第八条发带
      if (key === 'su' && sq('tj_life_ribbon').s === 0) {
        let ok = false;
        await act(by('苏婶', -1), [
          ['', '洗衣坊院里晾满青色道袍，苏婶捏着一条青布发带直犯愁。'],
          ['苏婶', '少宗主正好路过！婶子今早洗了七件衣裳，绳上却多出一条发带。'],
          [V, '苏婶别急，这发带有什么记号吗？我帮您送回去。'],
          ['苏婶', '一面绣着胖乎乎的小红鲤，一面绣着几根嫩禾苗，针脚还没收尾呢。'],
          ['苏婶', '西院江沅那丫头的饭碗底就画着条鱼，劳烦少宗主帮我问问是不是她的。'],
          [async () => { ok = await acceptQ('tj_life_ribbon'); }],
        ]);
        if (!ok) return;
        await say(V, '小事一桩，我这就跑一趟西院。'); await say(X, '啧，少宗主兼职送失物，这活儿倒是清闲。');
        rebuildPeople(); return;
      }
      if (key === 'jiang' && step('tj_life_ribbon') === 1 && world.mapName === 'tj_life_w2') {
        await act(by('江沅', 1, { zoom: 1 }), [
          ['', '西院石桌边，外门女弟子江沅刚收好饭碗，碗底隐约露出一条红鱼。'],
          [V, '江师妹，苏婶洗衣服多出一条绣小红鲤的发带，是你的吗？'],
          ['江沅', '叶师兄？哎呀，这红鲤胖乎乎的，跟我碗底那条真像！'],
          ['江沅', '我爹在家烧瓷，怕我离家吃饭冷清，特意在碗底画了条鱼陪我。'],
          ['', '江沅接过发带翻到背面，看见几根翠绿禾苗，忽然明白了什么。'],
          ['江沅', '背面怎么还绣着禾苗？'],
          async () => { const T = world.map.T, st = TMAPS.tj_life_w2.start, x0 = (st[0] + .5) * 64, y0 = (st[1] + .8) * 64, to = beside('江沅', -1, 96, 34), a = guest('shen', x0, y0 + 40, 'bowl', to[0] < x0); a.alpha = 0; R943S.fade(a, 1, 300); await R943S.walk(a, to[0], to[1], { straight: true, spd: 90 }); pose('沈禾', 'queueF', false); },   // 沈禾端着盆从门口进来
          ['', '房门吱呀一响，同屋的沈禾端盆进来，瞥见发带瞬间涨红了脸。'],
          ['沈禾', '叶、叶师兄！江沅，那才不是我绣的！我连针都拿不稳呢！'],
          ['江沅', '沈禾，我还没说是你绣的呢，怎么没绣完就混进脏衣裳里了？'],
          ['沈禾', '我……我怕你看见，急着藏衣裳堆里才顺手卷进去的！'],
          [V, '哈哈，那物归原主了，二位师妹记得改天谢过苏婶。'],
          ['江沅', '多谢叶师兄！沈禾，这发带我收下了，剩下的几针你得帮我绣完。'],
          ['沈禾', '……哼，算你识货！'],
        ]);
        step('tj_life_ribbon', 2); toast('支线 · 第八条发带 —— ' + QS.tj_life_ribbon.goal, 2600); rebuildPeople(); return;
      }
      if (key === 'su' && step('tj_life_ribbon') === 2) {
        await act(by('苏婶', -1), [
          [V, '苏婶，找着主儿了，是江师妹同屋偷偷绣来送她的，没收尾就混进衣裳里了。'],
          ['苏婶', '哎哟，我就说那针脚藏着心思呢！小姑娘家，真好啊。'],
          ['苏婶', '辛苦少宗主跑腿，这包晒干的桂花拿去泡茶喝！'],
          [X, '这差事不亏，还混了包桂花，晚上拿来熏熏我这玉佩！'],
        ]);
        await finishQ('tj_life_ribbon'); return;
      }
      // 慢一手
      if (key === 'tang' && sq('tj_life_slow').s === 0) {
        let ok = false;
        await act(by('唐砚', -1), [
          ['', '东院桂树下摆着一盘残局，外门弟子唐砚捏着黑子，迟迟落不下去。'],
          [V, '唐师弟，这手棋你举了半炷香了，对手都跑没影了吧？'],
          ['唐砚', '见过叶师兄。不是对手跑了……是我对手在隔墙西院。'],
          ['唐砚', '我每晚在这儿摆棋，西院许听澜师妹每晚弹琴。'],
          ['唐砚', '我落一子，她接一句曲子，久而久之便成了习惯。'],
          [V, '哟，隔墙对弈听琴，挺雅致啊！那你今天愁什么呢？'],
          ['唐砚', '昨晚曲子只剩最后一句，我怕落了子，曲子就真完了，硬是没落下去。'],
          ['唐砚', '结果她等不到落子声，也就停了弦。今早碰见，我连头都没敢抬。'],
          [X, '哈哈，傻小子，怕曲终人散倒把人家晾了一宿！'],
          ['唐砚', '叶师兄，我实在拉不下脸过去，您能不能帮我带句话给她？'],
          [async () => { ok = await acceptQ('tj_life_slow'); }],
        ]);
        if (!ok) return;
        await say(V, '行，你说，我原话带到。'); await say('唐砚', '就说……那步棋我昨晚想通了，今夜接着下，请她把曲子接上。');
        rebuildPeople(); return;
      }
      if (key === 'xu' && step('tj_life_slow') === 1) {
        await act(by('许听澜', 1, { cast: { 许听澜: [me('许听澜').x, me('许听澜').y, 'right'], ...(me('唐砚') !== world.player ? { 唐砚: [me('唐砚').x, me('唐砚').y, 'right'] } : {}) }, prep() { R943S.find('许听澜').npc.still = 1; } }), [
          ['', '一墙之隔的西院里，许听澜正轻拭古琴，琴弦安安静静垂着。'],
          [V, '许师妹，东院唐砚师弟托我给你带句话。'],
          ['许听澜', '叶师兄？他……他托您带了什么话？'],
          [V, '他说昨晚怕落了子曲子就完了，才慢了一手，今夜想接着下完。'],
          ['', '许听澜闻言微微一怔，随即掩嘴笑了起来，眉眼弯弯。'],
          ['许听澜', '真是个呆子。弹完这一首，难道就不能再换一首新曲子吗？'],
          [async () => { const a = me('唐砚'); if (a !== world.player) await R943S.pan(a.x + 40, a.y + 50, 1.1, 1700); }],   // 镜头越过院墙，看一眼东院桂树下
          ['', '她话音刚落，隔墙东院清脆地传来「嗒」的一声落子响。'],
          [async () => { const a = me('许听澜'); await R943S.pan(a.x + 40, a.y + 50, 1.1, 1500); }],
          async () => { delete R943S.find('许听澜').npc.still; },   // 拨弦，把曲子接上
          ['', '许听澜眼角带笑，伸指轻轻一拨，将昨晚缺的那最后一句琴音接了上去。'],
          ['', '清亮余音飘过院墙，紧接着，东院又传来一声轻快的落子声。'],
          ['许听澜', '有劳叶师兄跑这一趟，我的话已经回过去了。'],
          [V, '嘿，你们这隔墙传话，可比传音符还灵呢。'],
          [X, '走了走了小子，别杵在这儿当木头桩子了。'],
        ]);
        await finishQ('tj_life_slow'); return;
      }
      // 留一盏灯
      if (key === 'zhou' && sq('tj_life_lamp').s === 0) {
        let ok = false;
        await act(by('周照', 1, { shi: '子' }), [
          ['', '夜深了，膳堂外的炭炉还红着，外门弟子周照正摇着蒲扇看火。'],
          ['周照', '叶师兄这么晚还没歇？正巧，能请师兄帮个忙吗？'],
          [V, '周师弟守着炉子走不开呢？什么事，尽管说。'],
          ['周照', '我同屋的闻朔今晚巡夜，后半夜才回。'],
          ['周照', '前阵子他怕吵我，摸黑进门把膝盖磕破了，笨得像头牛。'],
          ['周照', '嘴上虽嫌他，可往后每晚我都给他留一盏灯，今天顺手烤了根玉米放桌上。'],
          ['周照', '我守着膳堂炭炉实在走不开，劳烦叶师兄帮我回屋看一眼，灯灭了没有。'],
          [async () => { ok = await acceptQ('tj_life_lamp'); }],
        ]);
        if (!ok) return;
        await say(V, '小事，我这就去甲三房帮你看看。'); rebuildPeople(); return;
      }
      if (key === 'zhou' && step('tj_life_lamp') === 2) {
        await act(by('周照', 1, { shi: '子' }), [
          [V, '周师弟，灯还亮着呢。闻师弟回来过，给你留了张字条。'],
          ['周照', '啊？他写了什么？该不会又在哪儿磕着碰着了吧？'],
          [V, '他说玉米吃了，明晚换他烤，叫你赶紧回去睡。'],
          ['', '周照听完愣在炭炉边，半晌憋不住笑出声，低头嘟囔了一句。'],
          ['周照', '这傻小子，平时闷葫芦似的，倒学会抢活干了。'],
          ['', '周照麻利地盖好炉灰，顺手塞给叶孤星一篮还冒着热气的点心。'],
          ['周照', '多谢叶师兄跑腿！热点心拿去尝尝——不过篮子明天得还我！'],
          [V, '哈哈，放心，明天吃干净了准把篮子给你送回去！'],
          [X, '嘿，今天这跑腿费实在，快趁热尝一块！'],
        ]);
        await finishQ('tj_life_lamp'); return;
      }
    }
    return chat(key);
  }
  // 头顶「!」：能接的支线 / 进行中该找的人
  function marked(key) {
    const s0 = id => open() && sq(id).s === 0;
    return (key === 'su' && (s0('tj_life_ribbon') || step('tj_life_ribbon') === 2)) || (key === 'tang' && s0('tj_life_slow')) || (key === 'zhou' && (s0('tj_life_lamp') || step('tj_life_lamp') === 2))
      || (key === 'jiang' && step('tj_life_ribbon') === 1 && world.mapName === 'tj_life_w2') || (key === 'xu' && step('tj_life_slow') === 1);
  }
  async function lampWick() {   // 东院甲三：桌上的灯和字条
    if (step('tj_life_lamp') !== 1) return; const lamp = me('桌上的油灯');
    await act({ shi: '子', at: beside('桌上的油灯', -1, 104, 12), cam: [lamp.x - 90, lamp.y + 40] }, [
      ['', '推开甲三房木门，屋里空着，桌上那盏油灯亮得稳稳当当。'],
      ['', '灯边摆着啃干净的玉米棒，灯座底下压着一张折好的字条。'],
      [V, '哟，闻师弟回来歇过脚，又去巡下半夜了？'],
      ['', '字条上字迹潦草有力：玉米我吃了，明晚换我烤，你去睡。'],
      [X, '一个嘴硬嫌人笨，一个闷声吃玉米，这俩同屋感情倒好得很。'],
      [V, '灯没灭，人也没磕着，回去给周师弟报个信吧。'],
    ]);
    step('tj_life_lamp', 2); toast('支线 · 留一盏灯 —— ' + QS.tj_life_lamp.goal, 2600); rebuildPeople();
  }

  // ---------------- 楼前名册（不做楼道，直接进房）----------------
  const RES = { e1: ['甲一', '竹影间', ['tang']], e3: ['甲三', '守灯间', ['zhou', 'lu']], w1: ['乙一', '听泉间', ['xu']], w2: ['乙二', '春芽间', ['jiang', 'shen']] };
  function state(k) { const w = whereOf(k); return w === 'room' ? '在舍' : !w ? '已歇' : '当值 · ' + ({ yard: '膳堂外院', hall: '膳堂', court: '院中', garden: '药圃' }[w] || '外出'); }
  async function roster(side) {
    const keys = side === 'e' ? ['e1', 'e3'] : ['w1', 'w2'];
    const opts = keys.map(k => { const r = RES[k]; return (side === 'e' ? '东院 · ' : '西院 · ') + r[0] + '　' + r[1] + '　' + r[2].map(p => CHAT[p][0] + '（' + state(p) + '）').join('、'); });
    const i = await choose(side === 'e' ? '东院男舍 · 名册' : '西院女舍 · 名册', opts.concat(['返回']));
    if (i < 0 || i >= keys.length) return;
    const id = ROOMS[keys[i]], L = window.L933 && L933.META && L933.META[id], a = (L && L.arrive.tj_life_court) || MAPS[id].arrive.tj_life_court; /* 12-23 作者：进女弟子房卡死——名册进门还在用旧大图的落点，落到了新图外面 */ const [c, r] = P(a[0], a[1]);
    await goMap(id, c, r, a[2]);
  }

  // ---------------- 西院来访规则：白天结界留门；戌时起闭门 ----------------
  const GATE = [624 + 1848, 1262, 128, 166];   // 12-20：原院整体右移 1848（R913c 枢纽）
  const deepNight = () => shi() === '子';   // 深夜：天剑宗五时辰里的子时（院里排班此时没人在外）
  const inWest = (x, y) => x >= 1848 && x < 1240 + 1848 && y < 1262;
  async function westGateTalk() {
    if (window.R1266) return R1266.talk();
    // 12-20 作者：晚上也能进，只有深夜（院里一个人都没有、大家都睡了）才闭门 → 只在子时闭门（卯 / 午 / 酉 / 戌都开）
    if (deepNight()) await narrate('夜深了，院里的人都睡下了。西院的结界合上了，月门上的剑纹微微发亮——明早卯时再来吧。');
    else await narrate('西院女舍的结界留着门。同门往来不拦，夜深人静（子时）才闭门。');
  }

  // ---------------- 地图注册 ----------------
  const pip = (x, y, poly) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
  function grid(id) {
    const M = MAPS[id], cols = Math.ceil(M.w / CS), rows = Math.ceil(M.h / CS), g = new Uint8Array(cols * rows).fill(1);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c + .5) * CS, y = (r + .5) * CS; if (M.walk.some(p => pip(x, y, p))) g[r * cols + c] = 0; }
    if (M.mask) M.mask.split('|').forEach((row, r) => { let c = 0, on = false; for (const n of row.split('.')) { const k = +n; if (on) for (let i = 0; i < k; i++) if (r < rows && c + i < cols) g[r * cols + c + i] = 0; c += k; on = !on; } });
    const blk = ([x, y, w, h]) => { for (let r = Math.floor(y / CS); r <= Math.floor((y + h - 1) / CS); r++) for (let c = Math.floor(x / CS); c <= Math.floor((x + w - 1) / CS); c++) if (r >= 0 && c >= 0 && r < rows && c < cols) g[r * cols + c] = 1; };
    (M.block || []).forEach(blk);
    for (const [x, y, w, h] of M.open || []) for (let r = Math.floor(y / CS); r <= Math.floor((y + h - 1) / CS); r++) for (let c = Math.floor(x / CS); c <= Math.floor((x + w - 1) / CS); c++) if (r >= 0 && c >= 0 && r < rows && c < cols) g[r * cols + c] = 0;
    (M.shut || []).forEach(blk);
    // 分层道具（桌凳、炭炉、摊子）的脚底占位
    for (const it of compose(M.s, 12, 0, false).items) if (it.k === 'p' && it.solid !== false && !/^(cups|festoon)$/.test(it.id)) { const U = M.U, w = it.w * U, h = it.h * U, x = it.x * U + (M.ox || 0), y = it.y * U, fh = Math.max(18, Math.min(h * .42, 60)); blk([x - w * .44, y - fh, w * .88, fh]); }
    M.cols = cols; M.rows = rows; M.grid = g;
    return Array.from(g).join('');
  }
  // 外部地图的落点：集市＝原来从广场上来的石阶口；广场＝原来从集市回广场的东口落点（[c,r] 64 格）
  const EXT = { tj_market: [2272, 3280, 'up'], tj_front: [47.75, 28, 'left', 'cr'] };
  // 12-20 枢纽北边两处法阵：落点照演武广场去藏经阁外院 / 后山崖顶那两个口子的落点（读不到就用下面的备用值）
  for (const [to, dflt] of [['tj_scripture', [15.75, 29, 'up', 'cr']], ['tj_houshan', [19.359375, 24.871875, 'down', 'cr']]]) {
    let d = null; try { const F0 = TMAPS.tj_front || {}; d = (F0.exits || []).concat(F0.doors || []).find(e => e && e.to === to && Array.isArray(e.at)); } catch (e) {}
    EXT[to] = d ? [d.at[0], d.at[1], d.face || dflt[2], 'cr'] : dflt; }
  for (const id of IDS) {
    const M = MAPS[id];
    const blocked = grid(id);
    const exits = M.exits.map(e => {
      let a = e.side ? MAPS.tj_life_court.arrive[e.side] : MAPS[e.to] ? MAPS[e.to].arrive[id] : null;
      if (EXT[e.to]) a = EXT[e.to];
      const at = a ? (a[3] === 'cr' ? [a[0], a[1]] : P(a[0], a[1])) : null;
      return { x: Math.floor(e.x / CS), y: Math.floor(e.y / CS), w: Math.max(1, Math.ceil(e.w / CS)), h: Math.max(1, Math.ceil(e.h / CS)), to: e.to, label: e.label, at, face: a ? a[2] : 'down', noGlow: true, life1219: true };
    });
    const doors = (M.doors || []).map(d => { const a = MAPS[d.to].arrive[id]; return { x: d.x, y: d.y, rw: d.rw, rh: d.rh, to: d.to, label: d.label, at: P(a[0], a[1]), face: a[2], noGlow: true, life1219: true }; });
    const st = M.arrive[Object.keys(M.arrive)[0]];
    TMAPS[id] = { title: M.title, baked: { ground: 'l1219_' + id, w: M.w, h: M.h, cs: CS, cols: M.cols, rows: M.rows, blocked, objs: [] }, indoor: !!M.indoor, chests: [], npcs: [], exits, doors, start: P(st[0], st[1]), life1219: true };
  }
  // 门（doors）在 bakedTileMap 里按 rect 判定：rect = [中心x, 中心y, 半宽?]；照现有门口写法，用 x/y 中心 + rw/rh
  // （bakedTileMap：rect: [d.x, d.y, d.rw || 30, d.rh || 22]）

  // ---------------- 入口（作者 12-19 10:11）：演武广场东口 → 外门弟子院 → 集市 ----------------
  // 广场「东 · 集市」出口位置不动，只把目标改成弟子院；集市石阶口原来回广场，改成回弟子院（集市 → 弟子院 → 广场）。
  function retarget(T, map) {
    const from = map === 'tj_front' ? 'tj_market' : map === 'tj_market' ? 'tj_front' : null; if (!from) return;
    const a = MAPS.tj_life_court.arrive[map], at = P(a[0], a[1]);
    // 集市的 TMAPS 出口表留给 r779 bazaar（它按 exitTarget='tj_front' 找石阶口），这里只改进图后的实时门表
    const lists = map === 'tj_front' ? [(TMAPS[map] && TMAPS[map].exits) || [], (TMAPS[map] && TMAPS[map].doors) || []] : []; if (T) lists.push(T.doors || []);
    for (const list of lists) for (const d of list) if (d && d.to === from) { d.to = 'tj_life_court'; d.at = at; d.face = a[2]; d.label = '外门弟子院'; d.life1219r = true; }
  }
  retarget(null, 'tj_front');

  // ---------------- 进图 / 每帧 ----------------
  const groundKey = id => 'l1219_' + id;
  function setGround(id) {
    const M = MAPS[id], n = isNight(), im = img(M.img + (n ? 'N' : 'D'), M.img + (n ? 'N' : 'D') + '.webp') || img(M.img + 'D', M.img + 'D.webp');
    if (im && IMG[groundKey(id)] !== im) { IMG[groundKey(id)] = im; if (typeof releaseGroundTiles === 'function') releaseGroundTiles(); }
    return !!im;
  }
  function rebuildPeople() {
    if (!cur) return;
    world.actors = world.actors.filter(a => !(a.npc && a.npc.l1219));
    const id = cur.id, U = MAPS[id].U;
    for (const key of Object.keys(SPOT)) {
      const w = whereOf(key); if (!w) continue; const sp = SPOT[key][w]; if (!sp || sp[0] !== id) continue;
      const [, act, x, y, h, flip, path, seat] = sp;
      const a = addActor('none', x * U + OXOF(id), y * U, CHAT[key][0], '#c9a86a');
      a.npc = { l1219: true, key, name: CHAT[key][0], act, flip: !!flip, path, seat, hs: h, talk: () => talk(key), mark: () => marked(key) };
      a.h = Math.round((seat ? 84 : ['go', 'music'].includes(act) ? 78 : 99) * 1.05); a.dir = flip ? -1 : 1;
      a.x0 = x * U + OXOF(id); a.y0 = y * U;
    }
    // 楼前名册、西院月门、甲三灯芯
    const hot = (x, y, name, fn, h = 70) => { const a = addActor('none', x, y, name, '#ffe9b0'); a.npc = { l1219: true, hot: true, name, talk: fn }; a.h = h; return a; };
    if (id === 'tj_life_court') hubPeople();   // 12-20 枢纽活人
    if (id === 'tj_life_court') { const o = OXOF(id); if (!window.R986) { hot(1840 + o, 640, '东院名册', () => roster('e')); hot(600 + o, 596, '西院名册', () => roster('w')); } if (!(window.R1266 && '戌子'.includes(shi()))) hot(688 + o, 1448, '西院月门', westGateTalk, 60); /* 天黑后有管事守着，点她就行 */ }
    if (id === 'tj_life_e3' && step('tj_life_lamp') === 1) { const w = hot(1196, 600, '桌上的油灯', lampWick, 60); w.npc.mark = () => step('tj_life_lamp') === 1; }
    cur.shi = shi();
  }
  function applyGate() {
    if (!cur || cur.id !== 'tj_life_court') return;
    const T = world.map.T, p = world.player, close = deepNight() && !(p && inWest(p.x, p.y));
    const [x, y, w, h] = GATE;
    for (let r = Math.floor(y / CS); r < Math.ceil((y + h) / CS); r++) for (let c = Math.floor(x / CS); c < Math.ceil((x + w) / CS); c++) if (T.block[r]) {
      const base = MAPS.tj_life_court.grid[r * MAPS.tj_life_court.cols + c]; T.block[r][c] = close ? 1 : base;
    }
  }
  tileSetMap = (orig => function (name, c, r, face) {
    if (MAPS[name]) { preload(name); setGround(name); }
    const out = orig.apply(this, arguments);
    cur = MAPS[name] ? { id: name, shi: null } : null;
    if (cur) { rebuildPeople(); applyGate(); }
    if (name === 'tj_front' || name === 'tj_market') retarget(world.map && world.map.T, name);
    return out;
  })(tileSetMap);
  // 时辰变了：换底图、换人
  setInterval(() => {
    try {
      if (world.mapName === 'tj_front' || world.mapName === 'tj_market') retarget(world.map && world.map.T, world.mapName);
      if (!cur || world.mapName !== cur.id) { if (cur && world.mapName !== cur.id) cur = null; return; }
      setGround(cur.id); applyGate();
      if (cur.shi !== shi() && !world.locked) rebuildPeople();
    } catch (e) { console.warn('life1219', e); }
  }, 800);

  // ---------------- 画：分层道具 + 人群（按脚底 y 和主角一起排序）----------------
  function shadow(c, x, y, w, h) {
    c.save(); c.globalCompositeOperation = 'multiply'; c.translate(x, y); c.scale(Math.max(1, w), Math.max(1, h));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#251914b6'); g.addColorStop(.47, '#2519144a'); g.addColorStop(1, '#25191400');
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  const walks = ['water', 'serve', 'walkSoup', 'bowl', 'tray', 'clear', 'cat'];
  // 12-24 重画的几位都是 8 帧（R1087）：走路的左右脚各四帧；郑师傅搅汤 → 舀起 → 尝 → 点头；余婶递红薯；苏婶理衣裳
  const N8 = { water: 8, serve: 8, clear: 8 }, S8 = { cook: [0, 1, 0, 1, 2, 3, 4, 4, 5, 6, 6, 7], vendor: [0, 0, 1, 2, 3, 4, 4, 3, 5, 6, 7, 0], wash: [0, 1, 2, 3, 4, 4, 5, 6, 7, 0, 0] };
  // 何伯（R1085）：站着看手里的灵草 2.2 秒 → 弯腰蹲下 → 拢一拢小苗 2 秒 → 起身；说话时抚须点头
  // 何伯打理花圃（Codex R1085 第二版：老花匠）：看花 → 伸手 → 拿剪子 → 剪两下 → 蹲下提壶 → 浇水 → 抬手擦汗，剪掉的那朵慢慢又开出来
  const HEBO_T = [[0, 2.2], [1, .45], [2, .4], [3, .45], [4, .25], [3, .25], [4, .35], [5, .35], [6, .45], [7, .3], [8, 1.5], [7, .25], [9, .45], [10, 1.1], [11, 1.4]], HEBO_L = HEBO_T.reduce((a, b) => a + b[1], 0);
  function heboFrame(t) { let u = t % HEBO_L; for (const [f, d] of HEBO_T) { if (u < d) return f; u -= d; } return 0; }
  function frame(id, t, off = 0) {
    if (id === 'hebo') return heboFrame(t); if (id === 'hebotalk') return [0, 1, 2, 3, 4, 5, 4, 3, 2, 1][Math.floor(t * 3.6) % 10];
    const walk = walks.includes(id), length = walk ? (N8[id] ? 1.04 : 0.89) : id === 'music' ? 1.85 : id === 'cook' ? 3.4 : id === 'grillman' ? 2.03 : id === 'go' ? 4.1 : ['kitten', 'dog'].includes(id) ? 5.6 : 2.84 + (id.length % 4) * .34;
    let u = (t / (length * (walk ? 1 : 1 + (off % 7) * .021)) + off * .173) % 1;
    if (walk) return Math.floor(u * (N8[id] || 4));
    if (S8[id]) return S8[id][Math.floor(u * S8[id].length)];
    const seq = id === 'go' ? [0, 0, 0, 0, 1, 2, 3, 3, 2, 1] : id === 'music' ? [0, 1, 2, 3, 2, 1] : id === 'grillman' ? [0, 1, 2, 3, 3, 1, 0, 0] : [0, 0, 1, 2, 3, 3, 2, 1, 0];
    return seq[Math.floor(u * seq.length)];
  }
  function drawActorSprite(c, id, x, y, h, t, f, off, n, tone) {
    const im0 = aimg(id); if (!im0) return; const im = tinted('a_' + id, im0, n, tone);
    const j = frame(id, t, off);
    const sc = ({ herb: [1, .96, .92, .88], dog: [.8, .9, .96, 1], kitten: [.87, .87, .92, 1], music: [.97, .98, .96, .94], go: [1, .98, .94, .91] })[id]?.[j] || 1;
    let a = h * sc / 244; if (id === 'kitten' || id === 'cat') a *= 244 / 166; if (id === 'music' || id === 'go') a *= 1.04;
    c.save(); c.translate(x, y); if (f) c.scale(-1, 1); c.drawImage(im, j * 304, 0, 304, 264, -152 * a, -254 * a, 304 * a, 264 * a); c.restore();
  }
  // 物件（T.objs 里的 bk 物件，带 l1219 字段）：drawBaked 接管
  const _db = drawBaked;
  drawBaked = function (o, now) {
    if (!o || !o.l1219) return _db.apply(this, arguments);
    const it = o.l1219, U = it.U, n = it.n;
    if (it.k === 'L') { if (window.L933) L933.draw(ctx, it, U, it.ox); return; }
    if (it.k === 'p') {
      const im0 = pimg(it.id); if (!im0) return; const im = tinted('p_' + it.id, im0, n, it.tone || 0);
      const w = it.w * U, h = it.h * U, x = it.x * U + (it.ox || 0), y = it.y * U;
      if (it.sd !== false) shadow(ctx, x, y - h * .06, w * .6, Math.max(6, h * .16));
      ctx.drawImage(im, x - w / 2, y - h, w, h);
    } else {
      const x = it.x * U + (it.ox || 0), y = it.y * U, h = it.h;
      if (it.sd !== false) shadow(ctx, x, y - 2, h * .35, h * .088);
      drawActorSprite(ctx, it.id, x, y, h, it.clock, it.flip, it.o, n, it.tone || 0);
    }
  };
  // 有名字的人：drawActorT 接管（画 Codex 动作帧；名牌由引擎照常画）
  const _da = drawActorT;
  drawActorT = function (a, now) {
    const n = a && a.npc; if (!n || !n.l1219) return _da.apply(this, arguments);
    if (n.hot) return;   // 热点不画人
    if (n.hub) return hubDraw(a, now);   // 12-20 枢纽活人
    const night = isNight();
    if (n.path && !a.talking) { const [x0, x1, secs] = n.path, U = MAPS[cur.id].U, u = (now / (secs * 2)) % 1, back = u >= .5, k = back ? 2 - u * 2 : u * 2; a.x = (x0 + (x1 - x0) * k) * U + OXOF(cur.id); n.flip = (x1 < x0) !== back ? !['serve', 'walkSoup'].includes(n.act) : ['serve', 'walkSoup'].includes(n.act); }
    shadow(ctx, a.x, a.y - 2, n.hs * .35 * .8, n.hs * .088 * .8);
    if (n.act === 'hebo' && a.talking && aimg('hebotalk')) return drawActorSprite(ctx, 'hebotalk', a.x, a.y, 98.56, now, a.x > (world.player ? world.player.x : a.x - 1), 1, night, 0);
    drawActorSprite(ctx, n.act, a.x, a.y, n.seat ? 84 : ['go', 'music'].includes(n.act) ? 75 : 98.56, a.talking || n.still ? 0 : now, n.flip, 1, night, 0);
  };

  // 每帧：按当前时辰重排 T.objs（道具 + 不说话的人群），再画特效
  let fxList = [];
  tileDraw = (orig => function () {
    if (cur && world.map && world.map.T && world.mapName === cur.id) {
      const M = MAPS[cur.id], now = performance.now() / 1000, n = isNight();
      let C = compose(M.s, hour(), now, n); if (window.L933 && L933.on(cur.id)) C = L933.mix(cur.id, C, n); else if (window.L933 && L933.grow) C = { items: L933.grow(C.items), fx: C.fx };   // 12-20 R933 新图摆放件
      world.map.T.objs = C.items.map(it => { it.U = M.U; it.n = n; it.ox = M.ox || 0; const sy = (it.sy != null ? it.sy : it.y) * M.U; if (it.k === 'L') return { bk: true, l1219: it, x: it.left * M.U + it.ox - 60, y: it.top * M.U - 40, w: it.w * M.U + 120, h: it.h * M.U + 80, sy };   /* 12-23 大件按真实宽窄判断出没出画面 */ return { bk: true, l1219: it, x: it.x * M.U + it.ox - 200, y: it.y * M.U - 300, w: 400, h: 320, sy }; });
      if (window.R986 && R986.objs) world.map.T.objs.push(...R986.objs(cur.id));   // R986：门楼前层、会摆的树冠
      fxList = C.fx;
    } else fxList = [];
    orig.apply(this, arguments);
    if (!cur || world.mapName !== cur.id) return;
    const cam = world.cam || { x: 0, y: 0 }, M = MAPS[cur.id];
    ctx.save(); { const z = VZ(); if (z !== 1) ctx.scale(z, z); } ctx.translate(-Math.round(cam.x) + (M.ox || 0), -Math.round(cam.y)); ctx.scale(M.U, M.U);
    for (const f of fxList) try { f(ctx); } catch (e) {}
    ctx.restore();
    // 出口地名：走近才浮出来（不画光阵）
    { const p = world.player, T = world.map.T; ctx.save(); { const z = VZ(); if (z !== 1) ctx.scale(z, z); } ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
      for (const d of T.doors || []) { if (!d.life1219 || d.noGlow === false) continue; let x, y; if (d.rect) { x = d.rect[0]; y = d.rect[1] - 30; } else { x = (d.x + d.w / 2) * CS; y = (d.y + d.h / 2) * CS; }
        const dist = Math.hypot(p.x - x, p.y - y), a = Math.max(0, Math.min(1, (320 - dist) / 120)); if (a <= 0) continue;
        const tx = Math.min(Math.max(x, 90), T.mw - 90), ty = Math.min(Math.max(y - 70, 40), T.mh - 40);
        ctx.globalAlpha = a; ctx.font = `600 24px ${FONT}`; ctx.textAlign = 'center'; textOutline(d.label, tx, ty, '#ffe7b0', '#2a1400', 5); }
      ctx.restore(); }
    if (shi() === '酉') { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,90,.38)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  })(tileDraw);


  // ================= 12-20 · 弟子院枢纽活人 + 藏经阁外院 / 后山崖顶回枢纽的出口 =================
  // 作者 12-20：「路上广场画死了十几个不会动的路人，会走动的 NPC 可以……有些人不会动很正常，但他可以对话就可以了，脸上有一点点表情就好了。」
  // 底图换 R913d（Codex 把画死的 27 个路人去掉了，其余像素不变），这里补活人：
  //  · 走动的：只用有行走帧的生活区动作图（送膳杂役 tray、捧碗 bowl、端汤 walkSoup；侧身四帧），只在横街上东西来回走（侧身图不往南北走）。
  //  · 站着闲聊的两对：生活区 idleM / idleF / queueM / queueF 四帧待机（手势、口型、表情会动）。
  //  · 三条北上路边各站一位：天剑宗弟子「中间版」站姿（r782/stand.webp，作者认可、已铺满天剑宗各图的那一版），加很轻的呼吸起伏。
  //  身高全交给 r1219height（成年人 = 叶孤星同高）。都能点开说话。深夜（子时）一个都不在外面；戌时只留少数。
  // 台词待 Gemini 定稿
  const HUB = [
    { k: 'h_tray', name: '送膳的杂役', act: 'tray', path: [1150, 1990, 2350, 1990], spd: 66, seed: .1, shi: '卯午酉',
      lines: ['少宗主借过——这是给东院师兄们送的点心，凉了就不酥了。', '膳堂今日蒸了桂花糕，少宗主得空去尝一块？'] },   // 台词待 Gemini 定稿
    { k: 'h_soup', name: '端汤的外门弟子', act: 'walkSoup', path: [4900, 2060, 3600, 2060], spd: 58, seed: .55, shi: '午酉',
      lines: ['郑师傅让我把这碗汤趁热送去药圃，何伯守了一上午苗，还没顾上吃一口。'] },   // 台词待 Gemini 定稿
    { k: 'h_bowl', name: '捧碗的师妹', act: 'bowl', path: [2500, 2090, 3500, 2090], spd: 52, seed: .3, shi: '卯午酉戌',
      lines: ['我抢到最后一碗杏仁酪啦！叶师兄可别告诉师姐们。', '嘘——走慢些，洒了可就没有第二碗了。'] },   // 台词待 Gemini 定稿
    { k: 'h_p1a', name: '闲谈的外门师兄', act: 'idleM', at: [2880, 1560], flip: false, shi: '卯午酉戌', pair: 'h_p1b',
      lines: ['明日早课练剑诀第三式，我昨晚比划到半夜，胳膊到现在还酸。'] },   // 台词待 Gemini 定稿
    { k: 'h_p1b', name: '闲谈的外门师妹', act: 'queueF', at: [2975, 1560], flip: true, shi: '卯午酉戌', pair: 'h_p1a',
      lines: ['他呀，比划着比划着就睡着了，木剑还压在枕头底下呢。'] },   // 台词待 Gemini 定稿
    { k: 'h_p2a', name: '等人的外门师弟', act: 'queueM', at: [4300, 1960], flip: false, shi: '卯午酉', pair: 'h_p2b',
      lines: ['同屋说去集市只买一包松子糖，这都半个时辰了，人还没回来。'] },   // 台词待 Gemini 定稿
    { k: 'h_p2b', name: '路过的外门师姐', act: 'idleF', at: [4395, 1960], flip: true, shi: '卯午酉', pair: 'h_p2a',
      lines: ['集市新来了个卖灵果的摊子，排队的人都排到牌坊外面去了，你那位怕是还在排呢。'] },   // 台词待 Gemini 定稿
    { k: 'h_s2', name: '抱书的外门弟子', r782: 'E1', at: [380, 1000], shi: '卯午酉',
      lines: ['藏经阁一层的书我快抄完了，守阁长者说抄满三本，就许我上二层看看。'] },   // 台词待 Gemini 定稿
    { k: 'h_s3', name: '赶路的外门师姐', r782: 'B7', at: [1470, 1000], shi: '卯午酉',
      lines: ['演武广场那边又有人比剑，我得赶去占个好位置——叶师兄也去看看？'] },   // 台词待 Gemini 定稿
    { k: 'h_s4', name: '望山的外门弟子', r782: 'D3', at: [5110, 1000], shi: '卯午酉戌',
      lines: ['星湖边上看日落最好。叶师兄要去就走这条路，过了湖往西便是后山崖顶；左边那两条，一条去藏经阁，一条去演武广场。'] },   // 台词待 Gemini 定稿
  ];
  // R986（作者 12-22 23:41 第 8 条）：两院各站一位管事，点他选房间，不再对着空气说话。立绘 Codex R989（没载到时用现成站姿 C1 / B3 顶着）
  if (!new URLSearchParams(location.search).has('r986off')) HUB.push(
    { k: 'h_ge', name: '东院管事', r782: 'C1', im: 'guanshi_dong', at: [3690, 668], shi: '卯午酉戌子', roster: 'e', lines: ['少宗主，要去哪一间？'] },
    { k: 'h_gw', name: '西院管事', r782: 'B3', im: 'guanshi_xi', at: [2476, 652], shi: new URLSearchParams(location.search).has('r1266off') ? '卯午酉戌子' : '卯午酉', roster: 'w', lines: ['少宗主，要去哪一间？'] },
    { k: 'h_gwn', name: '西院管事', r782: 'B3', im: 'guanshi_xi', at: [2424, 1446], shi: new URLSearchParams(location.search).has('r1266off') ? '' : '戌子', moon: 1, lines: [''] });   // 12-23 作者：夜里得有人守着结界放人 → 天黑后管事提灯站到月门边（规矩在 r1266moon/moon.js）
  const HUBK = Object.fromEntries(HUB.map(h => [h.k, h]));
  async function hubTalk(h) {
    if (h.moon) { if (window.R1266) { await R1266.talk(); if (shi() === '子') return; } return roster('w'); }
    const L = h.lines; await say(h.name, L[(h._n = ((h._n ?? -1) + 1)) % L.length]);
    if (h.roster) return roster(h.roster);
    if (h.pair) { const o = HUBK[h.pair]; if (o && o.shi.includes(shi())) await say(o.name, o.lines[0]); }
  }
  function hubPeople() {
    const s = shi();
    for (const h of HUB) {
      if (!h.shi.includes(s)) continue;
      const [x, y] = h.at || [h.path[0], h.path[1]];
      const a = addActor('none', x, y, h.name, '#c9a86a');
      a.npc = { l1219: true, hub: h, key: h.k, name: h.name, act: h.act, flip: !!h.flip, hs: 99, talk: () => hubTalk(h) };
      a.h = 104; a.dir = h.flip ? -1 : 1; a._wt = 0; a._last = 0;
    }
  }
  // 走动：自己累计时间（说话时停下、说完从原地接着走）；端点来回
  function hubMove(a, now) {
    const h = a.npc.hub; if (!h.path) return;
    const dt = a._last ? Math.min(.1, now - a._last) : 0; a._last = now;
    if (a.talking || world.locked) return;
    a._wt += dt;
    const [x0, y0, x1, y1] = h.path, L = Math.hypot(x1 - x0, y1 - y0), T = L / h.spd;
    const u = (a._wt / (2 * T) + h.seed) % 1, back = u >= .5, k = back ? 2 - u * 2 : u * 2;
    a.x = x0 + (x1 - x0) * k; a.y = y0 + (y1 - y0) * k;
    const left = (x1 < x0) !== back, inv = ['serve', 'walkSoup'].includes(h.act);
    a.npc.flip = inv ? !left : left;
  }
  function hubDraw(a, now) {
    const n = a.npc, h = n.hub, night = isNight();
    if (h.im && window.R986 && R986.keeper && R986.keeper(a, h.im, night)) return;   // R989 管事：16 帧待机
    if (h.r782) {   // 中间版站姿：R782.render 把这一笔换成站姿格；外面套一层很轻的呼吸（以脚底为原点）
      if (!window.R782 || !R782.ready) return;
      const b = Math.sin(now * 1.9 + a.x * .013);
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(a.x, a.y); ctx.scale(1 - .004 * b, 1 + .009 * b); ctx.translate(-a.x, -a.y);
      if (night) ctx.filter = 'brightness(.8) saturate(.88)';
      const stub = { width: 160, height: 240 };
      R782.render(() => { ctx.save(); ctx.translate(a.x, a.y); ctx.scale(.52, .52); ctx.drawImage(stub, 0, 0, 160, 240, -80, -232, 160, 240); ctx.restore(); }, null, [], h.r782);
      ctx.filter = 'none'; ctx.restore();
      return;
    }
    hubMove(a, now);
    const walking = !!h.path && !a.talking && !world.locked;
    shadow(ctx, a.x, a.y - 2, 99 * .35 * .8, 99 * .088 * .8);
    const clock = walking ? a._wt * h.spd / 91 : (h.path ? 0 : now);
    drawActorSprite(ctx, h.act, a.x, a.y, 98.56, clock, n.flip, h.k.length + h.k.charCodeAt(h.k.length - 1), night, 0);
  }

  // ---------------- 藏经阁外院 / 后山崖顶 → 弟子院枢纽 ----------------
  // 落点：枢纽对应法阵前（MAPS.tj_life_court.arrive）；问询照旧走 portal_ask「是否进入」+ 目的地圆图（只要门表里有 to / at 就会问）。
  // 枢纽 → 这两张图也改落在新出口旁边（原来落在演武广场那条路口）。剧情锁照抄同图去演武广场 / 云海大亭那个出口的 cond / msg。
  const HUBX = {
    tj_scripture: { mk: S0 => { const ref = (S0.exits || []).find(e => e.to === 'tj_front') || {};
        return { x: 42, y: 56, w: 4, h: 3, to: 'tj_life_court', label: '东南 · 外门弟子院', cond: ref.cond || null, msg: ref.msg || '' }; },
      land: [1540, 1830, 'left'] },
    // 12-23 作者（后山崖顶 1996,917）：后山崖顶那座「外门弟子院」法阵去掉；弟子院这条路改通星湖，星湖湖湾南岸开阔石地上有回来的法阵（阵图在 r1219npc/yjb_gate.js 画）
    tj_yj_b: { mk: () => ({ x: 74, y: 41, w: 6, h: 4, to: 'tj_life_court', label: '外门弟子院', cond: null, msg: '', noGlow: true, spotAt: [1232, 690] }),
      land: [1130, 770, 'left'] },
  };
  function hubExit(name) {
    const X = HUBX[name], M = TMAPS[name]; if (!X || !M) return;
    const a = MAPS.tj_life_court.arrive[name], at = P(a[0], a[1]);
    const want = Object.assign(X.mk(M), { at, face: a[2], hub1220: true });
    M.exits = M.exits || [];
    let e = M.exits.find(d => d && d.hub1220); if (!e) M.exits.push(e = {});
    Object.assign(e, want);
    const T = world.map && world.map.T;
    if (T && world.mapName === name) { T.doors = T.doors || []; let d = T.doors.find(q => q && q.hub1220); if (!d) T.doors.push(d = {}); Object.assign(d, want); }
  }
  for (const n of Object.keys(HUBX)) { EXT[n] = [HUBX[n].land[0] / 64 - .5, HUBX[n].land[1] / 64 - .8, HUBX[n].land[2], 'cr']; }
  // 枢纽北边两处法阵的出口：落点改成上面的新落点（exits 已在注册时算好，这里改实时门表和 TMAPS）
  function hubRelanding() {
    const L = TMAPS.tj_life_court; if (!L) return;
    for (const list of [L.exits || [], (world.mapName === 'tj_life_court' && world.map && world.map.T && world.map.T.doors) || []])
      for (const d of list) if (d && EXT[d.to] && HUBX[d.to]) { d.at = [EXT[d.to][0], EXT[d.to][1]]; d.face = EXT[d.to][2]; }
  }
  hubRelanding();
  // 后山崖顶的新法阵：照后山自己那套法阵画法（r768hs/gates.js，手绘符印 + 光环），复制一份、把第一座改名改位置，只画这一座
  let hsGate = null, hsGateTried = false;
  function hsPortal() {
    if (hsGate || hsGateTried || typeof R768Gates !== 'function') return hsGate;
    hsGateTried = true;
    try {
      const src = String(R768Gates).replace("{x:114.4,y:1053,r:79,title:'下山·藏经阁外院'", "{x:" + HUBX.tj_houshan.spot[0] + ",y:" + HUBX.tj_houshan.spot[1] + ",r:79,title:'外门弟子院'");
      if (src.indexOf("title:'外门弟子院'") < 0) return null;
      const mk = new Function('return (' + src + ')')();
      const im = new Image(); im.onload = () => { try { hsGate = mk(im); } catch (e) { console.warn('hub gate', e); } }; im.src = 'r768hs/spirit.png';
    } catch (e) { console.warn('hub gate', e); }
    return hsGate;
  }
  const hsOpen = () => { const e = (TMAPS.tj_houshan.exits || []).find(d => d && d.hub1220); return !!e && (!e.cond || e.cond()); };
  for (const k of ['tileAmbientLow', 'tileAmbientHigh']) {
    if (typeof window[k] !== 'function') continue;
    const base = window[k], labels = k === 'tileAmbientHigh';
    window[k] = function (T, cam) {
      const r = base.apply(this, arguments);
      try { if (world.mapName === 'tj_houshan' && !window.PORTALS_HIDE && hsOpen()) { const g = hsPortal(); if (g) g(ctx, cam || world.cam, performance.now(), i => i === 0, labels); } } catch (e) {}
      return r;
    };
  }
  tileSetMap = (orig => function (name) {
    if (HUBX[name]) hubExit(name);
    const out = orig.apply(this, arguments);
    if (HUBX[name]) { hubExit(name); if (name === 'tj_houshan') hsPortal(); }
    if (name === 'tj_life_court') hubRelanding();
    return out;
  })(tileSetMap);
  for (const n of Object.keys(HUBX)) hubExit(n);

  window.LIFE1219 = { MAPS, compose, shi, hour, whereOf, rebuildPeople, HUB, HUBX, roster };
})();
