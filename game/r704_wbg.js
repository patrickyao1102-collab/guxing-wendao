// ================= R704 · 万宝谷（谷口 / 宝库）拼接地图接入（只进测试版）=================
// 第九章「万宝谷」（原著 64–67）用的两张新图：Codex R704 v1 摆位 + v2 人物待机 / 石门开门帧 / 罩光呼吸 / 碑上剑光。
// 拼法同 R646：地面一整张（已含接触影）+ 每件物件单独立件，按 z（≈脚底线）和人物一起前后排序；挡路按 Codex 给的脚底闭区间（已留人物余量）。
//   · 有 clip 的物件（守谷弟子、守门长老、叔祖叶擎宇、石门、罩光、碑光）按 24fps 逐帧画图集；光层（screen）照接入说明慢呼吸：light × (0.83 + 0.16·sin(t·2.4 + x))。
//   · fade 的物件（松、石碑、石架）：人走到它后面时淡到 0.39。
//   · 守门长老说完话睁眼（换 awake 那组，同相位）；石门开一次后停在第 7 帧；松后宝箱开过换空箱。
// 进出：演武广场西侧（碑台西头）一座小传送法阵 ⇄ 谷口南圈；谷口石门前的圈（开门后才通）⇄ 宝库下中圈。宝库深门永不开。
// 图按需加载：进这两张图才下图，离开就放掉。剧情（第九章）在 r705_ch9.js。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_front || window.R704) return;
  const V = '?v=1', B = 'r704/';
  const F = () => (S.flags || (S.flags = {}));
  const DATA = {"wbg_gate":{"w":2400,"h":1800,"g":"floor1","it":[["crag",180,490,1020,870,-950,0,0,"",0,0],["crag",780,490,1020,870,-950,0,0,"",0,0],["rock",1410,490,1020,870,-950,0,0,"",0,0],["rock",2080,490,1020,870,-950,0,0,"",0,0],["rock",375,560,850,700,-800,0,0,"",0,0],["crag",225,920,550,640,-799,0,0,"",0,0],["rock",145,1290,390,580,-798,0,0,"",0,0],["crag",205,1830,510,730,-797,0,0,"",0,0],["rock",240,2070,580,510,-796,0,0,"",0,0],["crag",2025,560,850,700,-800,0,0,"",0,0],["rock",2330,920,240,640,-799,0,0,"",0,0],["crag",2330,1290,240,580,-798,0,0,"",0,0],["rock",2195,1830,510,730,-797,0,0,"",0,0],["crag",2160,2070,580,510,-796,0,0,"",0,0],["pine",425,775,670,510,775,1,0,"",0,0],["grove",1960,625,660,520,625,1,0,"",0,0],["pine",1930,1060,530,435,1060,1,0,"",0,0],["grove",210,1310,570,440,1310,1,0,"",0,0],["grove",2220,1660,620,510,1660,1,0,"",0,0],["pine",2250,1920,630,520,1920,1,0,"",0,0],["gate",1200,638,1240,634,-500,0,0,"gate",0,0],["mat",1200,731,145,52,1,0,0,"",0,0],["elder",1200,722,137,89,722,0,0,"elder",22,0],["guard0",977,839,68,108,839,0,0,"guard0",23,0],["guard1",1423,839,68,108,839,0,0,"guard1",24,0],["lamp",650,735,88,161,735,0,0,"",0,0],["lamp",1730,737,88,161,737,0,0,"",0,0],["lamp",856,1560,88,161,1560,0,0,"",0,0],["lamp",1544,1560,88,161,1560,0,0,"",0,0],["stone",395,1605,267,395,1605,1,0,"",0,0],["letters",395,1605,267,395,1606,0,0.54,"letters",6,1],["box",2055,790,102,81,790,0,0,"",0,0]],"bl":[[0,0,2400,635],[0,0,790,740],[1610,0,2400,620],[0,210,755,530],[0,570,455,890],[0,940,295,1260],[0,1480,415,1800],[0,1720,485,2040],[1645,210,2400,530],[2255,570,2400,890],[2255,940,2400,1260],[1985,1480,2400,1800],[1915,1720,2400,2040],[330,670,520,775],[1865,520,2055,625],[1835,955,2025,1060],[115,1205,305,1310],[2125,1555,2315,1660],[2155,1815,2345,1920],[1120,680,1280,745],[935,798,1019,850],[1381,798,1465,850],[602,688,698,742],[1682,690,1778,744],[808,1513,904,1567],[1496,1513,1592,1567],[250,1520,536,1610],[1997,746,2113,796]]},"wbg_vault":{"w":2000,"h":1500,"g":"floor2","it":[["wall",1000,258,2000,258,-4,0,0,"",0,0],["dark",1000,258,302,253,-3,0,0,"",0,0],["uncle",1000,477,159,112,400,0,0,"uncle",2,0],["desk",1000,552,574,139,551,0,0,"",0,0],["swords",260,548,390,234,548,1,0,"",0,0],["armor",370,879,500,295,879,1,0,"",0,0],["pills",270,1240,402,283,1240,1,0,"",0,0],["ore",1590,811,567,196,811,1,0,"",0,0],["books",1460,1058,490,192,1058,1,0,"",0,0],["relic",1710,1370,332,276,1370,1,0,"",0,0],["star",1720,530,412,395,530,1,0,"",0,0],["tall",160,496,108,205,621,0,0.64,"tall",11,1],["tall",260,496,111,228,621,0,0.72,"tall",12,1],["tall",360,496,115,211,621,0,0.65,"tall",13,1],["tall",275,809,198,247,934,0,0.48,"tall",14,1],["tall",465,809,213,257,934,0,0.54,"tall",15,1],["tall",1710,1334,223,251,1459,0,0.71,"tall",0,1],["stars",1720,441,342,319,566,0,0.95,"stars",1,1],["tall",183,1053,79,100,1241,0,0.55,"tall",2,1],["tall",270,1053,79,100,1241,0,0.55,"tall",3,1],["tall",357,1053,79,100,1241,0,0.55,"tall",4,1],["tall",164,1121,67,80,1241,0,0.55,"tall",5,1],["tall",236,1121,67,80,1241,0,0.55,"tall",6,1],["tall",307,1121,67,80,1241,0,0.55,"tall",7,1],["tall",378,1121,67,80,1241,0,0.55,"tall",8,1],["tall",151,1181,48,62,1241,0,0.55,"tall",9,1],["tall",200,1181,48,62,1241,0,0.55,"tall",10,1],["tall",249,1181,48,62,1241,0,0.55,"tall",11,1],["tall",299,1181,48,62,1241,0,0.55,"tall",12,1],["tall",348,1181,48,62,1241,0,0.55,"tall",13,1],["tall",397,1181,48,62,1241,0,0.55,"tall",14,1],["low",1357,741,88,73,812,0,0.8,"low",15,1],["low",1452,741,102,101,812,0,0.8,"low",0,1],["low",1574,741,143,145,812,0,0.8,"low",1,1],["low",1660,741,76,78,812,0,0.8,"low",2,1],["low",1730,741,96,91,812,0,0.8,"low",3,1],["low",1811,741,84,68,812,0,0.8,"low",4,1],["low",1325,981,125,113,1059,0,0.64,"low",5,1],["low",1460,981,177,67,1059,0,0.64,"low",6,1],["low",1620,981,110,93,1059,0,0.64,"low",7,1]],"bl":[[0,0,2000,270],[686,399,1314,563],[49,482,471,556],[104,813,636,887],[53,1174,487,1248],[1291,745,1889,819],[1199,992,1721,1066],[1528,1304,1892,1378],[1498,418,1942,538]]}};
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
  function ensure(m) { if (!DATA[m]) return Promise.resolve(); return Promise.all(NEED(m).map(k => IMG[k] ? null : (LOADING[k] || (LOADING[k] = load(SRC(k)).then(im => { delete LOADING[k]; if (im) IMG[k] = im; }))))); }
  function release(keep) { const want = new Set(); for (const m of keep) for (const k of NEED(m)) want.add(k); for (const m in DATA) for (const k of NEED(m)) if (!want.has(k)) delete IMG[k]; }
  window.R704_PRELOAD = () => ensure('wbg_gate');

  // ---------- 地图 ----------
  const GATE = DATA.wbg_gate, VAULT = DATA.wbg_vault;
  // 演武广场：碑台西头加一座小传送法阵（广场西侧山道 → 万宝谷）
  const PZ = [592, 1376];   // 碑台西南角（后山崖顶那座小阵在它右上方，隔开一个身位）
  const tf = TMAPS.tj_front; tf.exits = tf.exits || [];
  if (!tf.exits.some(e => e.to === 'wbg_gate')) tf.exits.push({ x: 17, y: 42, w: 3, h: 2, to: 'wbg_gate', label: '西 · 万宝谷', at: at64(1200, 1660), face: 'up', r704: 1,
    cond: () => (F().c9 || 0) >= 2 || !!F().wbg_gate, msg: '西边山道通往万宝谷——宗门宝库重地，没有长老的令牌进不去。' });
  const npcSpot = (name, x, y, h, talk, o = {}) => { const [c, r] = at64(x, y); return Object.assign({ key: 'none', c, r, name, hidden: true, h, talk }, o); };
  const g1 = grid(GATE), g2 = grid(VAULT);
  TMAPS.wbg_gate = { title: '万宝谷 · 谷口', loadTitle: '万宝谷', baked: { ground: 'r704g_wbg_gate', w: GATE.w, h: GATE.h, cs: CS, cols: g1.cols, rows: g1.rows, blocked: g1.blocked, objs: objs('wbg_gate', GATE) }, chests: [], leaves: true, start: at64(1200, 1550),
    exits: [
      { x: 67, y: 106, w: 15, h: 7, to: 'tj_front', label: '南 · 演武广场', at: at64(PZ[0] + 112, PZ[1] - 4), face: 'right' },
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
    npcs: [
      npcSpot('叶擎宇', 1000, 588, 240, async () => { await talkUncle(); return true; }),
      ...[['剑架', 260, 578], ['甲架', 370, 908], ['丹架', 270, 1270], ['矿架', 1590, 842], ['简书架', 1460, 1088], ['法器架', 1710, 1400], ['苍穹裂星剑', 1720, 562]].map(([n, x, y]) => npcSpot(n, x, y, 200, async () => { await shelf(n); return true; })),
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
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments);
    try { if (DATA[name]) { ensure(name); if (name === 'wbg_gate') ensure('wbg_vault'); } else if (name !== 'tj_front') release([]); if (name === 'tj_front' && (F().c9 || 0) >= 2) ensure('wbg_gate'); } catch (e) {}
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
  window.R704 = { DATA, hook: H, MARK, ST, openGate, ensure, PZ, at64, GATE_IN: [1200, 690], VAULT_DOOR: [1000, 145] };
})();
