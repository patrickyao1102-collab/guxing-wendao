// ================= R874 · 天剑宗宗门旗「星阙」（深蓝金剑旗面 + 嵌地剑形杆）12-19 =================
// 素材：Codex R874 08_星阙定稿/04_剑形杆定稿（ImageGen 手绘 24 帧，6×4 图集，每格 300×680，脚点 (45,676)，西瀑镜像后 (255,676)）。
// 落位：星阙_素材与八处落位.json —— 后山 2 处、星湖 2 处、四象剑坪 4 处；rect 已算入脚点与朝向，sy 按脚线参与遮挡排序。
// 帧：k = (floor(秒×24) + phase) % 24，各旗相位错开（起风不同步）。
// 星湖 / 四象剑坪：r871/xinghu.js、r871/sixiang.js 拼图时撤下对应的旧 032 剑幡实例，换成本旗物件（src 每帧改取格）。
// 后山：hs1218/npc.js 用去旗补片盖掉底图里画死的旧旗（画在底图之上、水效之下），再摆两面新旗。
// 网址加 ?xq874off 关掉（回旧旗）。
(function () {
  if (/[?&]xq874off\b/.test(location.search)) return;
  const ART = 'r874/', VER = '?v=1';
  const A = { file: 'xingque_6x4.png', cols: 6, count: 24, fw: 300, fh: 680 };
  const POINTS = [
    { map: 'tj_houshan', inst: 'west', sy: 1006.686, flip: true, rect: [117.48413, 816.74094, 84.29515, 191.069], phase: 0, erase: { file: 'patch_west.png', rect: [162, 1211, 214, 388] } },
    { map: 'tj_houshan', inst: 'east', sy: 894.905, flip: false, rect: [1770.38065, 698.49926, 87.16231, 197.5679], phase: 7, erase: { file: 'patch_east.png', rect: [2623, 1017, 271, 369] } },
    { map: 'tj_yj_b', inst: 'i267', sy: 762, flip: false, rect: [278.27206, 615.86471, 64.85294, 147], phase: 1 },
    { map: 'tj_yj_b', inst: 'i268', sy: 949, flip: false, rect: [1010.27206, 802.86471, 64.85294, 147], phase: 10 },
    { map: 'tj_yj_c', inst: 'i249', sy: 426, flip: false, rect: [238.33088, 295.77059, 57.79412, 131], phase: 0 },
    { map: 'tj_yj_c', inst: 'i250', sy: 222, flip: false, rect: [1405.33088, 91.77059, 57.79412, 131], phase: 6 },
    { map: 'tj_yj_c', inst: 'i251', sy: 499, flip: false, rect: [1084.33088, 368.77059, 57.79412, 131], phase: 12 },
    { map: 'tj_yj_c', inst: 'i252', sy: 931, flip: false, rect: [751.33088, 800.77059, 57.79412, 131], phase: 18 }
  ];
  // 12-23 作者（星湖 1061,873）「旗子太小」：旗杆要明显高过人。按各图人物的世界身高（后山约 114、星湖约 148、四象约 142）把旗放大到人的 2 倍上下，脚点不动。
  const GROW = { tj_houshan: 1.15, tj_yj_b: 2.05, tj_yj_c: 2.12 };
  for (const p of POINTS) { const k = GROW[p.map] || 1, [x, y, w, h] = p.rect, fx = x + w * (p.flip ? .85 : .15), fy = y + h * 676 / 680;
    let nx = fx, ny = fy; if (p.inst === 'i250') { nx = 1412; ny = 278; p.sy = 278; }   // 观星台东北那面太靠上沿，放大后旗顶会被画面切掉：沿栏杆往下挪一段
    p.rect = [nx - w * k * (p.flip ? .85 : .15), ny - h * k * 676 / 680, w * k, h * k]; }
  let sheetP = null;
  const load = f => new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => fail(Error('R874 缺图 ' + f)); im.src = ART + f + VER; });
  const sheet = () => sheetP || (sheetP = load(A.file).catch(e => { sheetP = null; throw e; }));
  // 当前帧在图集里的左上角
  const cell = (phase, t) => { const k = (Math.floor(t * 24) + (phase || 0)) % A.count; return [(k % A.cols) * A.fw, Math.floor(k / A.cols) * A.fh]; };
  const at = map => POINTS.filter(p => p.map === map);
  // 给 R871 拼图用：撤下哪些旧 032 实例
  const drops = map => new Set(at(map).map(p => p.inst));
  // 给 R871 拼图用：生成物件（图集登记为 images.xq874；src 数组每帧原地改，r779 merge 后的副本共用同一数组）
  function objects(map, prefix) {
    return at(map).map(p => { const [x, y, w, h] = p.rect, src = ['xq874', 0, 0, A.fw, A.fh]; return { p, src, o: { id: 'r874', uid: prefix + p.inst, x, y, w, h, sy: p.sy, src } }; });
  }
  function tick(list, t) { for (const it of list) { const [sx, sy] = cell(it.p.phase, t); it.src[1] = sx; it.src[2] = sy; } }
  window.R874 = { A, POINTS, sheet, cell, at, drops, objects, tick, ART, VER, load };
})();
