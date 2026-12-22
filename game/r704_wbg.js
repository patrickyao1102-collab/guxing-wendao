// ================= R704 · 万宝谷（谷口 / 宝库）拼接地图接入（只进测试版）=================
// 第九章「万宝谷」（原著 64–67）用的两张新图：Codex R704 v1 摆位 + v2 人物待机 / 石门开门帧 / 罩光呼吸 / 碑上剑光。
// 拼法同 R646：地面一整张（已含接触影）+ 每件物件单独立件，按 z（≈脚底线）和人物一起前后排序；挡路按 Codex 给的脚底闭区间（已留人物余量）。
//   · 有 clip 的物件（守谷弟子、守门长老、叔祖叶擎宇、石门、罩光、碑光）按 24fps 逐帧画图集；光层（screen）照接入说明慢呼吸：light × (0.83 + 0.16·sin(t·2.4 + x))。
//   · fade 的物件（松、石碑、石架）：人走到它后面时淡到 0.39。
//   · 守门长老说完话睁眼（换 awake 那组，同相位）；石门开一次后停在第 7 帧；松后宝箱开过换空箱。
// 进出：演武广场西侧（碑台西头）一座小传送法阵 ⇄ 谷口南圈；谷口石门前的圈（开门后才通）⇄ 宝库下中圈。宝库深门永不开。
// 图按需加载：进这两张图才下图，离开就放掉。剧情（第九章）在 r705_ch9.js。
// 12-12：宝库整张换成 Codex R704 v7（含 v7.1 补丁：镇库狮成对、中路灯炉三组、阵心石沿抗锯齿）——地面、东西两壁、北壁挂件、陈设、织毯、阵心整石全照 v7.1 map.json，
//   碰撞照新 blocks（163 段），前景淡化照 occlusion.json；人物 65px 高的比例（叶擎宇 90×62、甲架 85 高）。新图在 r704/v7/。
//   演武广场去万宝谷那座小法阵换成 Codex 广场小法阵（48 帧 2 秒循环，场景 322×142）；云雷剑出鞘换成 Codex 云雷剑光（36 帧，末帧悬停，r705 里画）。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_front || window.R704) return;
  const V = '?v=1', B = 'r704/';
  const F = () => (S.flags || (S.flags = {}));
  const DATA = {"wbg_gate":{"w":2400,"h":1800,"g":"floor1","it":[["crag",180,490,1020,870,-950,0,0,"",0,0],["crag",780,490,1020,870,-950,0,0,"",0,0],["rock",1410,490,1020,870,-950,0,0,"",0,0],["rock",2080,490,1020,870,-950,0,0,"",0,0],["rock",375,560,850,700,-800,0,0,"",0,0],["crag",225,920,550,640,-799,0,0,"",0,0],["rock",145,1290,390,580,-798,0,0,"",0,0],["crag",205,1830,510,730,-797,0,0,"",0,0],["rock",240,2070,580,510,-796,0,0,"",0,0],["crag",2025,560,850,700,-800,0,0,"",0,0],["rock",2330,920,240,640,-799,0,0,"",0,0],["crag",2330,1290,240,580,-798,0,0,"",0,0],["rock",2195,1830,510,730,-797,0,0,"",0,0],["crag",2160,2070,580,510,-796,0,0,"",0,0],["pine",425,775,670,510,775,1,0,"",0,0],["grove",1960,625,660,520,625,1,0,"",0,0],["pine",1930,1060,530,435,1060,1,0,"",0,0],["grove",210,1310,570,440,1310,1,0,"",0,0],["grove",2220,1660,620,510,1660,1,0,"",0,0],["pine",2250,1920,630,520,1920,1,0,"",0,0],["gate",1200,638,1240,634,-500,0,0,"gate",0,0],["mat",1200,731,145,52,1,0,0,"",0,0],["elder",1200,722,137,89,722,0,0,"elder",22,0],["guard0",977,839,68,108,839,0,0,"guard0",23,0],["guard1",1423,839,68,108,839,0,0,"guard1",24,0],["lamp",650,735,88,161,735,0,0,"",0,0],["lamp",1730,737,88,161,737,0,0,"",0,0],["lamp",856,1560,88,161,1560,0,0,"",0,0],["lamp",1544,1560,88,161,1560,0,0,"",0,0],["stone",395,1605,267,395,1605,1,0,"",0,0],["letters",395,1605,267,395,1606,0,0.54,"letters",6,1],["box",2055,790,102,81,790,0,0,"",0,0]],"bl":[[0,0,2400,635],[0,0,790,740],[1610,0,2400,620],[0,210,755,530],[0,570,455,890],[0,940,295,1260],[0,1480,415,1800],[0,1720,485,2040],[1645,210,2400,530],[2255,570,2400,890],[2255,940,2400,1260],[1985,1480,2400,1800],[1915,1720,2400,2040],[330,670,520,775],[1865,520,2055,625],[1835,955,2025,1060],[115,1205,305,1310],[2125,1555,2315,1660],[2155,1815,2345,1920],[1120,680,1280,745],[935,798,1019,850],[1381,798,1465,850],[602,688,698,742],[1682,690,1778,744],[808,1513,904,1567],[1496,1513,1592,1567],[250,1520,536,1610],[1997,746,2113,796]]},"wbg_vault":{"w":2000,"h":1500,"g":"v7/floor2","it":[["wall",1000,258,2000,258,-4,0,0,"",0,0],["dark",1000,258,302,253,-3,0,0,"",0,0],["v7/兵器席",322,826,420,316,-2.6,0,0,"",0,0],["v7/药房花毯",282,1242,467,238,-2.6,0,0,"",0,0],["v7/书案鱼纹毯",1236,407,703,126,-2.6,0,0,"",0,0],["v7/方织毯",1722,1447,355,125,-2.57,0,0,"",0,0],["v7/藏青长毯",280,1453,452,184,-2.55,0,0,"",0,0],["v7/西壁",84,1500,168,1252,-2.2,0,0,"",0,0],["v7/东壁",1916,1500,168,1252,-2.2,0,0,"",0,0],["v7/宗门挂幅",379,201,148,142,-2,0,0,"",0,0],["v7/山云铜额",1205,151,184,82,-2,0,0,"",0,0],["v7/雪峰挂轴",710,220,70,155,-2,0,0,"",0,0],["v7/双鹤玉屏",1732,195,174,97,-2,0,0,"",0,0],["v7/阵心整石",1000,910,250,136,-1.5,0,0,"",0,0],["v7/阵心金线",1000,885,197,94,-1,0,0,"",0,0],["v7/方织毯",1669,1201,454,156,-1,0,0,"",0,0],["v7/莲纹马赛克",1646,1185,135,77,-1,0,0,"",0,0],["uncle",1036,340,90,62,335,0,0,"uncle",2,0],["desk",1036,365,130,42,365,0,0,"",0,0],["swords",214,591,173,103,591,1,0,"",0,0],["armor",177,805,144,85,805,1,0,"",0,0],["pills",181,1168,143,98,1168,1,0,"",0,0],["ore",1768,820,210,80,820,1,0,"",0,0],["books",1325,375,174,70,375,1,0,"",0,0],["relic",1821,1182,130,107,1182,1,0,"",0,0],["star",1766,433,167,156,433,1,0,"",0,0],["tall",170,568,48,90,592,0,0.64,"tall",11,1],["tall",214,568,49,100,592,0,0.72,"tall",12,1],["tall",258,568,51,93,592,0,0.65,"tall",13,1],["tall",150,785,57,71,806,0,0.48,"tall",14,1],["tall",204,785,61,74,806,0,0.54,"tall",15,1],["tall",1821,1168,87,97,1183,0,0.71,"tall",0,1],["stars",1766,398,139,126,434,0,0.95,"stars",1,1],["tall",150,1103,28,35,1169,0,0.55,"tall",2,1],["tall",181,1103,28,35,1169,0,0.55,"tall",3,1],["tall",212,1103,28,35,1169,0,0.55,"tall",4,1],["tall",143,1127,24,28,1169,0,0.55,"tall",5,1],["tall",169,1127,24,28,1169,0,0.55,"tall",6,1],["tall",194,1127,24,28,1169,0,0.55,"tall",7,1],["tall",219,1127,24,28,1169,0,0.55,"tall",8,1],["tall",139,1148,17,21,1169,0,0.55,"tall",9,1],["tall",156,1148,17,21,1169,0,0.55,"tall",10,1],["tall",174,1148,17,21,1169,0,0.55,"tall",11,1],["tall",191,1148,17,21,1169,0,0.55,"tall",12,1],["tall",209,1148,17,21,1169,0,0.55,"tall",13,1],["tall",226,1148,17,21,1169,0,0.55,"tall",14,1],["low",1682,791,33,30,821,0,0.8,"low",15,1],["low",1717,791,38,41,821,0,0.8,"low",0,1],["low",1762,791,53,59,821,0,0.8,"low",1,1],["low",1794,791,28,32,821,0,0.8,"low",2,1],["low",1820,791,36,37,821,0,0.8,"low",3,1],["low",1850,791,31,28,821,0,0.8,"low",4,1],["low",1277,347,44,41,376,0,0.64,"low",5,1],["low",1325,347,63,24,376,0,0.64,"low",6,1],["low",1382,347,39,34,376,0,0.64,"low",7,1],["v7/封缄箱堆",158,691,105,71,691,1,0,"",0,0],["v7/卷轴堆",1432,363,59,33,363,1,0,"",0,0],["v7/灵石箱",1830,831,90,61,831,1,0,"",0,0],["v7/礼器置物架",1830,483,143,84,483,1,0,"",0,0],["v7/香炉几",884,615,30,32,615,1,0,"",0,0],["v7/铜符匣",270,795,39,29,795,1,0,"",0,0],["v7/竹简盘",1214,352,38,25,352,1,0,"",0,0],["v7/玉环匣",1735,1153,42,27,1153,1,0,"",0,0],["v7/蓝釉罐",282,1168,41,40,1168,1,0,"",0,0],["v7/绶带盒",226,683,32,24,683,1,0,"",0,0],["v7/晶鉴",1660,780,39,31,780,1,0,"",0,0],["v7/账册",1180,354,41,25,354,1,0,"",0,0],["v7/玉册",899,324,30,24,324,1,0,"",0,0],["v7/鹤灯",843,610,55,75,610,1,0,"",0,0],["v7/剑匣",278,595,97,43,595,1,0,"",0,0],["v7/玛瑙盘",158,1173,38,20,1173,1,0,"",0,0],["v7/笔墨篮",1081,337,29,19,337,1,0,"",0,0],["v7/星图案",1518,382,80,55,382,1,0,"",0,0],["v7/东廊灯",849,1167,52,75,1167,1,0,"",0,0],["v7/017_front_v7_bronze_lantern",1152,929,44,75,929,1,0,"",0,0],["v7/038_n2_incense_burner_60x79",885,1174,25,32,1174,1,0,"",0,0],["v7/021_incense_burner",1185,936,28,32,936,1,0,"",0,0],["v7/022_incense_burner",1659,1380,34,32,1380,1,0,"",0,0],["v7/多宝格",657,719,253,225,719,1,0,"",0,0],["v7/中庭玉台",1292,933,214,143,933,1,0,"",0,0],["v7/锦毯卷",246,1420,96,57,1420,1,0,"",0,0],["v7/麒麟宝印",697,791,68,78,791,1,0,"",0,0],["v7/青矿标本",1381,984,65,81,984,1,0,"",0,0],["v7/朱漆山屏",1409,684,179,139,684,1,0,"",0,0],["v7/古籍箱",569,735,83,63,735,1,0,"",0,0],["v7/库吏秤案",236,1362,141,104,1362,1,0,"",0,0],["v7/元宝匣",349,1389,86,62,1389,1,0,"",0,0],["v7/缎包",155,1407,96,66,1407,1,0,"",0,0],["v7/西墙武库",233,480,210,79,480,1,0,"",0,0],["v7/西墙修甲台",229,944,174,64,944,1,0,"",0,0],["v7/磨药案",360,1096,156,60,1096,1,0,"",0,0],["v7/药柜",220,1031,182,89,1031,1,0,"",0,0],["v7/藏书侧柜",702,354,191,73,354,1,0,"",0,0],["v7/东墙鉴矿案",1756,686,194,76,686,1,0,"",0,0],["v7/石样台",1563,794,150,65,794,1,0,"",0,0],["v7/法器柜",1798,1050,168,79,1050,1,0,"",0,0],["v7/磨剑长凳",421,687,153,61,687,1,0,"",0,0],["v7/前庭镇库狮",735,1394,118,151,1394,1,0,"",0,0],["v7/前庭梅瓶供案",1780,1398,190,162,1398,1,0,"",0,0],["v7/登记唤客铃",644,1397,44,71,1397,1,0,"",0,0],["v7/迎宾幡",1264,1397,58,145,1397,1,0,"",0,0],["v7/镇库母狮",1353,1394,114,150,1394,1,0,"",0,0]],"bl":[[0,0,2000,265],[0,248,167,272],[0,272,167,296],[0,296,163,320],[0,320,162,344],[0,344,163,368],[0,368,165,392],[0,392,164,416],[0,416,154,440],[0,440,148,464],[0,464,144,488],[0,488,146,512],[0,512,147,536],[0,536,145,560],[0,560,137,584],[0,584,135,608],[0,608,133,632],[0,632,132,656],[0,656,127,680],[0,680,121,704],[0,704,121,728],[0,728,120,752],[0,752,118,776],[0,776,118,800],[0,800,120,824],[0,824,120,848],[0,848,118,872],[0,872,115,896],[0,896,115,920],[0,920,109,944],[0,944,104,968],[0,968,99,992],[0,992,95,1016],[0,1016,92,1040],[0,1040,92,1064],[0,1064,92,1088],[0,1088,92,1112],[0,1112,89,1136],[0,1136,89,1160],[0,1160,88,1184],[0,1184,84,1208],[0,1208,80,1232],[0,1232,76,1256],[0,1256,72,1280],[0,1280,68,1304],[0,1304,63,1328],[0,1328,59,1352],[0,1352,55,1376],[0,1376,52,1400],[0,1400,51,1424],[0,1424,50,1448],[0,1448,46,1472],[0,1472,44,1496],[0,1496,39,1500],[1837,248,2000,272],[1837,272,2000,296],[1832,296,2000,320],[1832,320,2000,344],[1835,344,2000,368],[1836,368,2000,392],[1838,392,2000,416],[1838,416,2000,440],[1846,440,2000,464],[1850,464,2000,488],[1851,488,2000,512],[1856,512,2000,536],[1859,536,2000,560],[1863,560,2000,584],[1865,584,2000,608],[1863,608,2000,632],[1863,632,2000,656],[1863,656,2000,680],[1873,680,2000,704],[1877,704,2000,728],[1881,728,2000,752],[1880,752,2000,776],[1881,776,2000,800],[1889,800,2000,824],[1894,824,2000,848],[1897,848,2000,872],[1897,872,2000,896],[1900,896,2000,920],[1908,920,2000,944],[1912,944,2000,968],[1912,968,2000,992],[1913,992,2000,1016],[1913,1016,2000,1040],[1913,1040,2000,1064],[1911,1064,2000,1088],[1910,1088,2000,1112],[1910,1112,2000,1136],[1912,1136,2000,1160],[1919,1160,2000,1184],[1920,1184,2000,1208],[1923,1208,2000,1232],[1924,1232,2000,1256],[1926,1256,2000,1280],[1927,1280,2000,1304],[1932,1304,2000,1328],[1936,1328,2000,1352],[1941,1352,2000,1376],[1945,1376,2000,1400],[1950,1400,2000,1424],[1955,1424,2000,1448],[1960,1448,2000,1472],[1964,1472,2000,1496],[1968,1496,2000,1500],[989,328,1083,345],[970,353,1102,370],[128,572,300,596],[104,790,250,810],[109,1150,253,1173],[1664,806,1872,825],[1238,362,1412,380],[1755,1163,1887,1187],[1683,405,1849,438],[104,678,212,696],[1399,351,1465,368],[1783,819,1877,836],[1758,468,1902,488],[865,603,903,620],[247,783,293,800],[1191,340,1237,357],[1710,1141,1760,1158],[258,1156,306,1173],[206,671,246,688],[1637,768,1683,785],[1156,342,1204,359],[880,312,918,329],[812,596,874,615],[227,583,329,600],[135,1161,181,1178],[1062,325,1100,342],[1475,370,1561,387],[820,1153,878,1172],[1126,915,1178,934],[868,1162,902,1179],[1167,924,1203,941],[1638,1368,1680,1385],[533,679,781,724],[1186,907,1398,938],[196,1408,296,1425],[660,777,734,796],[1345,969,1417,989],[1320,659,1498,689],[525,723,613,740],[165,1343,307,1367],[304,1377,394,1394],[105,1395,205,1412],[129,466,337,485],[142,932,316,949],[282,1084,438,1101],[129,1015,311,1036],[607,341,797,359],[1660,672,1852,691],[1487,782,1639,799],[1714,1036,1882,1055],[344,675,498,692],[675,1367,795,1399],[1686,1369,1874,1403],[618,1384,670,1402],[1232,1371,1296,1402],[1294,1367,1412,1399]]}};
  const CLIP = { awake: [137, 89, 8, 48], elder: [137, 89, 8, 48], gate: [1240, 634, 3, 8], guard0: [68, 108, 8, 42], guard1: [68, 108, 8, 42], letters: [364, 447, 8, 12], low: [420, 183, 8, 16], stars: [420, 301, 8, 16], tall: [420, 361, 8, 16], uncle: [159, 112, 8, 48] };
  const LABEL = { guard0: () => '守谷弟子', guard1: () => '守谷弟子', elder: () => '守门长老', uncle: () => (F().wbg_met ? '叶擎宇' : '黑袍长老') };
  const MARK = {};   // id → () => bool：头顶红色感叹号（剧情 r705 填）
  const CS = 16;
  const at64 = (x, y) => [x / 64 - .5, y / 64 - .8];
  const load = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });

  // ---------- 碰撞格 ----------
  function grid(D) { const cols = Math.ceil(D.w / CS), rows = Math.ceil(D.h / CS); let s = '';
    const ins = [25, 20, 25, 12];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c + .5) * CS, y = (r + .5) * CS;
      let b = x < ins[0] || y < ins[1] || x > D.w - ins[2] || y > D.h - ins[3];
      if (!b) for (const [l, t, rr, bb] of D.bl) if (x >= l && x <= rr && y >= t && y <= bb) { b = true; break; }
      s += b ? '1' : '0'; }
    return { cols, rows, blocked: s }; }
  // ---------- 物件 ----------
  function objs(m, D) { return D.it.map((a, i) => { const [id, x, y, w, h, z, fade, light, clip, phase, scr] = a; const k = 'r704_' + m + '_' + i;
    return { id: k, uid: k, bk: true, r704: 1, img: clip ? 'r704a_' + clip : 'r704_' + id, kind: id, x: x - w / 2, y: y - h, w, h, ax: x, ay: y, sy: z, flat: z < 0 || id === 'mat', fade: !!fade, light, clip, phase, scr: !!scr }; }); }
  const NEED = m => { const s = new Set(['r704g_' + m]); for (const a of DATA[m].it) { s.add(a[8] ? 'r704a_' + a[8] : 'r704_' + a[0]); if (a[0] === 'elder') s.add('r704a_awake'); if (a[0] === 'box') s.add('r704_empty'); } return [...s]; };
  const SRC = k => k.startsWith('r704g_') ? B + DATA[k.slice(6)].g + '.webp' + V : k.startsWith('r704a_') ? B + 'a_' + k.slice(6) + '.webp' + V : B + k.slice(5) + '.webp' + V;
  const LOADING = {};
  function ensure(m) { if (!DATA[m]) return Promise.resolve(); return Promise.all(NEED(m).map(k => {
      if (IMG[k] || LOADING[k]) return LOADING[k];
      const task = LOADING[k] = load(SRC(k)).then(im => {
        if (LOADING[k] !== task) return;
        delete LOADING[k]; if (im) IMG[k] = im;
      });
      return task;
    })); }
  function release(keep) { const want = new Set(); for (const m of keep) for (const k of NEED(m)) want.add(k); for (const m in DATA) for (const k of NEED(m)) if (!want.has(k)) { delete IMG[k]; delete LOADING[k]; } }
  window.R704_PRELOAD = () => ensure('wbg_gate');

  // ---------- 地图 ----------
  const GATE = DATA.wbg_gate, VAULT = DATA.wbg_vault;
  // 演武广场：碑台西头加一座小传送法阵（广场西侧山道 → 万宝谷）
  const PZ = [592, 1376], PLAZA = [800, 1338];   // 碑台西南角（后山崖顶那座小阵在它右上方，隔开一个身位）
  // 12-23 作者（演武广场 948,1389）「这两个传送阵法取消」：演武广场这座撤掉，改到四象剑坪东边「万宝谷口」峡口前（同一座 Codex 小法阵；开放条件不变）。
  const VG = [2330, 421], VG_BACK = [2372, 524];
  const tf = TMAPS.tj_yj_c || TMAPS.tj_front; tf.exits = tf.exits || [];
  // 12-12：换 Codex 广场小法阵（画 200 宽；Codex 建议的 322 宽在这里放不下）——原来的圈心 (628,1378) 在栏杆头上，新图的细光纹被栏杆柱挡掉大半 →
  //   挪到台阶顶、碑台西南角前那片白石地 (800,1338)；触发格跟着挪（x 736–832、y 1312–1376，避开西北边后山崖顶那座阵的触发框和东边台阶）
  if (!tf.exits.some(e => e.to === 'wbg_gate')) tf.exits.push({ x: 142, y: 25, w: 7, h: 2, spotAt: VG, to: 'wbg_gate', label: '北 · 万宝谷', at: at64(1200, 1660), face: 'up', r704: 1,
    cond: () => (F().c9 || 0) >= 2 || !!F().wbg_gate, msg: '' });
  const npcSpot = (name, x, y, h, talk, o = {}) => { const [c, r] = at64(x, y); return Object.assign({ key: 'none', c, r, name, hidden: true, h, talk }, o); };
  const g1 = grid(GATE), g2 = grid(VAULT);
  TMAPS.wbg_gate = { title: '万宝谷 · 谷口', loadTitle: '万宝谷', baked: { ground: 'r704g_wbg_gate', w: GATE.w, h: GATE.h, cs: CS, cols: g1.cols, rows: g1.rows, blocked: g1.blocked, objs: objs('wbg_gate', GATE) }, chests: [], leaves: true, start: at64(1200, 1550),
    exits: [
      { x: 67, y: 106, w: 15, h: 7, to: 'tj_yj_c', label: '南 · 四象剑坪', at: at64(VG_BACK[0], VG_BACK[1]), face: 'down' },   // 落在四象剑坪万宝谷口法阵南边、触发格外
      { x: 69, y: 39, w: 14, h: 3, to: 'wbg_vault', label: '宝库', at: at64(1000, 1250), face: 'up', cond: () => !!F().wbg_gate, spotAt: [1304, 664] },   // 12-11：触发格往右放宽两格（到 x=1328），不然走到光圈正中（1304）还差 8 像素、进不去。光圈画在门槛右侧：守门长老正坐在门正中，大法阵会盖在他身上；挨着他放，自动缩成小光圈
    ],
    npcs: [
      npcSpot('守谷弟子', 977, 862, 150, async () => { await talkGuard(0); return true; }),
      npcSpot('守谷弟子', 1423, 862, 150, async () => { await talkGuard(1); return true; }),
      npcSpot('守门长老', 1200, 762, 150, async () => { await talkElder(); return true; }),
      npcSpot('松后宝箱', 2055, 812, 110, async () => { await openChest(); return true; }),
      npcSpot('万宝谷石碑', 395, 1630, 300, async () => { await talkStele(); return true; }),
    ] };
  TMAPS.wbg_vault = { title: '万宝谷 · 宝库', loadTitle: '万宝谷', indoor: true, baked: { ground: 'r704g_wbg_vault', w: VAULT.w, h: VAULT.h, cs: CS, cols: g2.cols, rows: g2.rows, blocked: g2.blocked, objs: objs('wbg_vault', VAULT) }, chests: [], leaves: false, start: at64(1000, 1250),
    exits: [{ x: 50, y: 85, w: 25, h: 4, to: 'wbg_gate', label: '谷口', at: at64(1340, 785), face: 'down' }],
    npcs: [   // v7 摆位：叶擎宇书案 (1036,365)；七处展台按 Codex interactions 的脚点，交互点放在架子正前方
      npcSpot('叶擎宇', 1036, 400, 110, async () => { await talkUncle(); return true; }),
      ...[['剑架', 214, 612], ['甲架', 177, 826], ['丹架', 181, 1190], ['矿架', 1768, 842], ['简书架', 1325, 396], ['法器架', 1821, 1204], ['苍穹裂星剑', 1766, 456]].map(([n, x, y]) => npcSpot(n, x, y, 100, async () => { await shelf(n); return true; })),
    ] };
  try { if (typeof MAP_ZOOM === 'object') { MAP_ZOOM.wbg_gate = MAP_ZOOM.wbg_gate || 1; MAP_ZOOM.wbg_vault = MAP_ZOOM.wbg_vault || 1; } } catch (e) {}
  try { if (typeof CHAR_SCALE === 'object') { const z = CHAR_SCALE.tj_hall || .986; CHAR_SCALE.wbg_gate = z; CHAR_SCALE.wbg_vault = z; } } catch (e) {}   // 人物在屏幕上和别的图一样高（r550 统一的那个数；它跑得早，轮不到这两张新图）

  // ---------- 画 ----------
  const gateAnim = { t0: 0, play: false };
  function gateFrame(now) { if (gateAnim.play) { const n = Math.floor((now - gateAnim.t0) * 24); if (n >= 7) { gateAnim.play = false; return 7; } return Math.max(0, n); } return F().wbg_gate ? 7 : 0; }
  const ST = { elderAwake: false, glow: 0 };   // 剧情里长老睁眼 / 门缝灵光
  const elderAwake = () => ST.elderAwake || !!F().wbg_gate;
  drawBaked = (orig => function (o, now) {
    if (!o || !o.r704) return orig.apply(this, arguments);
    let key = o.img, clip = o.clip;
    if (o.kind === 'elder' && elderAwake()) { clip = 'awake'; key = 'r704a_awake'; }
    if (o.kind === 'box' && F().wbg_chest) key = 'r704_empty';
    const im = IMG[key]; if (!im) return;
    ctx.save();
    let a = 1;
    if (o.fade && world.player) { const p = world.player; if (p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.sy) a = .39; }
    if (o.scr) { a *= Math.max(0, o.light * (.83 + .16 * Math.sin(now * 2.4 + o.ax))); ctx.globalCompositeOperation = 'screen'; }
    ctx.globalAlpha *= a;
    if (clip) { const c = CLIP[clip]; const n = clip === 'gate' ? gateFrame(now) : ((Math.floor(now * 24) + (o.phase || 0)) % c[3] + c[3]) % c[3];
      ctx.drawImage(im, (n % c[2]) * c[0], Math.floor(n / c[2]) * c[1], c[0], c[1], o.x, o.y, o.w, o.h); }
    else if (key === 'r704_empty') { const hh = o.w * (im.naturalHeight || im.height) / (im.naturalWidth || im.width); ctx.drawImage(im, o.x, o.y + o.h - hh, o.w, hh); }   // 开了的箱子连箱盖比关着的高：底边对齐、宽度不变（Codex 试走里把它压扁了）
    else ctx.drawImage(im, o.x, o.y, o.w, o.h);
    ctx.restore();
    // 12-11：石门开了以后门洞是 Codex 图里的一块纯黑——录屏里像缺了一块图。门洞里补一层宝库的幽光（滤色叠在黑上：深青往下渐亮、正中一道光、几点浮游灵光），门开到哪亮到哪
    if (o.kind === 'gate') { const fr = gateFrame(now); if (fr > 0) { const k = fr / 7, cx = 1200, hw = 97 * k, y0 = 233, y1 = 588; ctx.save(); ctx.beginPath(); ctx.rect(cx - hw, y0, hw * 2, y1 - y0); ctx.clip(); ctx.globalCompositeOperation = 'screen';
      const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(4,9,14,1)'); g.addColorStop(.6, 'rgba(12,28,36,1)'); g.addColorStop(1, 'rgba(34,62,70,1)'); ctx.fillStyle = g; ctx.fillRect(cx - hw, y0, hw * 2, y1 - y0);
      const br = .26 + .06 * Math.sin(now * 1.7), r = ctx.createRadialGradient(cx, y1 - 40, 6, cx, y1 - 40, 150); r.addColorStop(0, `rgba(150,215,240,${br})`); r.addColorStop(1, 'rgba(170,230,255,0)'); ctx.fillStyle = r; ctx.fillRect(cx - hw, y0, hw * 2, y1 - y0);
      for (let i = 0; i < 3; i++) { const sx = cx + (i - 1) * 46 + Math.sin(now * .6 + i) * 6, sg = ctx.createLinearGradient(sx - 14, 0, sx + 14, 0); sg.addColorStop(0, 'rgba(120,200,230,0)'); sg.addColorStop(.5, `rgba(110,190,220,${.08 + .04 * Math.sin(now * 1.3 + i * 2)})`); sg.addColorStop(1, 'rgba(120,200,230,0)'); ctx.fillStyle = sg; ctx.fillRect(sx - 14, y0, 28, y1 - y0); }
      for (let i = 0; i < 9; i++) { const t = (now * .12 + i * .37) % 1, mx = cx + Math.sin(i * 2.3 + now * .5) * hw * .8, my = y1 - t * (y1 - y0), a = Math.sin(t * Math.PI) * .6; ctx.fillStyle = `rgba(210,245,255,${a})`; ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, 7); ctx.fill(); }
      ctx.restore(); } }
    // 石门开启：门缝灵光（代码光效）
    if (o.kind === 'gate' && ST.glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gx = o.ax, gy = o.ay - 200, k = ST.glow, h = 380 * k;
      const g = ctx.createLinearGradient(gx - 60, 0, gx + 60, 0); g.addColorStop(0, 'rgba(160,230,255,0)'); g.addColorStop(.5, `rgba(235,250,255,${.85 * k})`); g.addColorStop(1, 'rgba(160,230,255,0)');
      ctx.fillStyle = g; ctx.fillRect(gx - 60, gy - h / 2, 120, h);
      const r = ctx.createRadialGradient(gx, gy, 0, gx, gy, 420 * k); r.addColorStop(0, `rgba(200,240,255,${.45 * k})`); r.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = r; ctx.fillRect(gx - 440, gy - 440, 880, 880); ctx.restore(); }
    // 名字 / 感叹号
    const lab = LABEL[o.kind]; if (lab) { const name = lab(), top = o.y + (o.kind === 'uncle' ? 0 : 4); ctx.save(); ctx.font = `600 18px ${FONT}`; ctx.textAlign = 'center'; textOutline(name, o.ax, top - 8, '#fff4d8', '#1a0c04', 4);
      const mk = MARK[o.kind]; if (mk && mk()) { const b = Math.sin(now * 4) * 6; ctx.fillStyle = '#ff4a3a'; ctx.strokeStyle = '#fff4e0'; ctx.lineWidth = 5; ctx.font = `900 46px ${FONT}`; ctx.strokeText('!', o.ax, top - 34 + b); ctx.fillText('!', o.ax, top - 34 + b); } ctx.restore(); }
  })(drawBaked);

  // ---------- 进图：按需下图 ----------
  // 老存档里的旧任务文字（写着从演武广场走）换成现在的走法
  const fixQuest = () => { try { if (/^万宝谷：从演武广场西侧/.test(S.quest || '')) S.quest = '万宝谷：从后山四象剑坪东边的谷口进万宝谷'; else if (S.quest === '上天剑后山（演武广场西侧平台有法阵直通）') S.quest = '上天剑后山（外门弟子院去星湖，往西就是）'; } catch (e) {} };
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments); fixQuest();
    try { if (DATA[name]) { release([name]); ensure(name); }
      else if (name === 'tj_yj_c' && ((F().c9 || 0) >= 2 || F().wbg_gate)) { release(['wbg_gate']); ensure('wbg_gate'); }
      else release([]); } catch (e) {}
    return r; })(tileSetMap);

  // ---------- 配乐：两张图共用一首（静、古）----------
  const BGM_KEY = () => window.R704_BGM || 'lib_xyq_nwg05';
  if (typeof playBgm === 'function') playBgm = (o => function (n, force) { try { const m = (typeof world !== 'undefined' && world.mapName) || '';
      if (DATA[m] && !(typeof battle !== 'undefined' && battle) && window.BGM29 && window.BGM_LIB && BGM_LIB.tracks[BGM_KEY()] && !/battle|boss/.test(String(n))) { const k = BGM_KEY(); if (AUD.bgmName === k && AUD.bgm && !force) return; BGM29.play(k); return; } } catch (e) {}
    return o.apply(this, arguments); })(playBgm);

  // ---------- 交互（剧情可以接管：R704.hook.xxx 返回 true 表示已处理）----------
  const H = {};
  const L = async lines => { for (const l of lines) { const i = l.indexOf('：'); if (i > 0 && i < 7) await say(l.slice(0, i), l.slice(i + 1)); else await narrate(l); } };
  async function talkGuard(i) { if (H.guard && await H.guard(i)) return;
    await L(i ? ['守谷弟子：万宝谷是宗门宝库重地。少宗主要兑换宝物，进了石门往里走，长案后面便是叶长老。'] : ['守谷弟子：（持剑而立，目不斜视）宝库重地，闲人止步。', '守谷弟子：……少宗主，请。']); }
  async function talkElder() { if (H.elder && await H.elder()) return;
    if (F().wbg_gate) await L(['守门长老：（双目微阖）进去吧。里头那位，脾气好，话也多。']);
    else await L(['白袍老者闭目盘坐在石门前，周身气息与这座山谷融成一片。']); }
  async function talkStele() { if (H.stele && await H.stele()) return;
    await L(['一块丈余高的青石碑，「万宝谷」三个大字铁画银钩。盯得久了，字里像有剑意直刺眉心。']); }
  async function openChest() { if (F().wbg_chest) { toast('空的箱子', 1400); return; }
    F().wbg_chest = 1; try { playSnd('ui_confirm'); } catch (e) {} S.flash = .3; S.flashColor = '#ffe9a0';
    try { addItem('p_mp', 3); } catch (e) {} S.hero.gold = (S.hero.gold || 0) + 300;
    try { if (typeof saveGame === 'function') saveGame(); } catch (e) {}
    await itemGet([{ icon: 'item:p_mp', name: '回灵丹', count: '×3', desc: ITEM_DB.p_mp ? ITEM_DB.p_mp.desc : '' }, { icon: 'gold', name: '灵石', count: '×300', desc: '修士之间通行的货币。' }], '打开宝箱'); }
  async function talkUncle() { if (H.uncle && await H.uncle()) return; await L(['黑袍老者坐在长案后，正低头翻一卷旧账。']); }
  async function shelf(n) { if (H.shelf && await H.shelf(n)) return; await L(['青玉石架上的宝物外头罩着一层若隐若现的灵光。']); }
  // 剧情演出用
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function openGate() {
    try { playSnd('sfx_charge', .8); } catch (e) {}
    for (let i = 0; i <= 30; i++) { ST.glow = i / 30 * .8; await wait(40); }
    try { playSnd('sfx_boom', .7); } catch (e) {} S.shake = 10; gateAnim.t0 = performance.now() / 1000; gateAnim.play = true; F().wbg_gate = 1;
    for (let i = 0; i < 12; i++) { ST.glow = .8 + .2 * Math.sin(i / 12 * Math.PI); await wait(40); }
    try { playSnd('sfx_sword_ring', .8); } catch (e) {}
    for (let i = 30; i >= 0; i--) { ST.glow = i / 30 * .8; await wait(45); } ST.glow = 0;
  }
  // ---------- Codex 正式特效（v7 广场小法阵 / v6 云雷剑光）：图集按需下 ----------
  // 广场小法阵：48 帧、24fps、2 秒循环；原格 544×240 六列八行，入库时缩成 326×144 一格（场景里画 322×142）。主体正常透明合成，亮芯同格滤色叠一层。
  // 云雷剑光：36 帧、24fps、不循环（末帧悬停）；原格 320×492 六列六行，入库缩半成 160×246；鞘口在原格 (160,306)。
  const FX = { plaza: { f: 'fx_plaza', c: 'fx_plaza_core', cw: 326, ch: 144, col: 6, n: 48 }, sword: { f: 'fx_sword', c: 'fx_sword_core', cw: 160, ch: 246, col: 6, n: 36 } };
  const FXL = {};
  function fxLoad(k) { const d = FX[k]; if (!d) return Promise.resolve(); if (FXL[k]) return FXL[k];
    return FXL[k] = Promise.all([d.f, d.c].map(n => IMG['r704x_' + n] ? null : load(B + 'v7/' + n + '.webp' + V).then(im => { if (im) IMG['r704x_' + n] = im; }))); }
  // 画第 n 帧：以 (x,y) 为锚点，ox/oy 是锚点在原格里的位置（0–1），dw 为画出来的宽度
  function fxDraw(k, n, x, y, dw, ox = .5, oy = .5, alpha = 1, core = 1) { const d = FX[k], im = IMG['r704x_' + d.f]; if (!im) return false;
    n = ((n % d.n) + d.n) % d.n; const sx = (n % d.col) * d.cw, sy = Math.floor(n / d.col) * d.ch, dh = dw * d.ch / d.cw, X = x - dw * ox, Y = y - dh * oy;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(im, sx, sy, d.cw, d.ch, X, Y, dw, dh);
    const ci = IMG['r704x_' + d.c]; if (ci && core > 0) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = alpha * core; ctx.drawImage(ci, sx, sy, d.cw, d.ch, X, Y, dw, dh); }
    ctx.restore(); return true; }
  // 演武广场去万宝谷的那座出口：通用法阵换成 Codex 广场小法阵（光柱、地名照旧由通用传送阵画）
  const isPlaza = d => d && d.to === 'wbg_gate' && world.mapName === 'tj_yj_c';
  const plazaCircle = (x, y, now) => { if (!fxDraw('plaza', Math.floor(now * 24), x, y, window.R704_PZW || 160, .5, .5, 1, .9)) return false; return true; };
  if (typeof window.R277_EDGE === 'function') { const oe = window.R277_EDGE;
    window.R277_EDGE = function (circle, T, d, x, y, now, f) { if (isPlaza(d)) return oe.call(this, (cx, cy, nw, ss, sm) => { if (!plazaCircle(cx, cy, nw)) circle(cx, cy, nw, ss, sm); }, T, d, x, y, now, f); return oe.apply(this, arguments); }; }
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments); try { if (name === 'tj_yj_c') fxLoad('plaza'); } catch (e) {} return r; })(tileSetMap);
  window.R704 = { DATA, CLIP, hook: H, MARK, ST, openGate, ensure, PZ, at64, GATE_IN: [1200, 690], VAULT_DOOR: [1000, 145], fxLoad, fxDraw, FX };
})();
