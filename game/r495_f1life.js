// ================= R495 · 万妖塔一层（彼岸花海 外苑 / 中苑 / 内苑）氛围与彩蛋（只进测试版）=================
// 来由：Gemini 看了三苑的截图挑了 21 条（/tmp/claude-0/n4/r495/gemini_review.md）。作者 06:22：只取「东西放错 / 不贴合、该加什么、怎么让地图更有活力」，
//      2D 画风做不到的别硬做（花丛「整块起伏」就不做，换成偶尔被风吹起的一小片花瓣、光影缓移）；冷调叠色要克制、默认关。
// 这里做的（都只在 wyt_f1a / b / c 生效，测试面板「一层氛围（r495）」开 / 关，记在本机，默认开）：
//   ① 第 16 条：地上的法阵降饱和、中间的暗盘透出石板、外圈软边——读起来像「刻在石板里微微发光」，不再像 UI 按钮；
//      每座阵上一圈很淡的光环慢慢转。地上的灵光点（R379）离法阵、宝箱至少 1.5 格（360 像素）；
//      内苑东边剑纹阵 (19,5) 和它身后死胡同里的宝箱只隔 150，阵往北挪 0.3 格（成对的落点一起挪），隔开 1.8 格。
//   ② 第 15 条视线引导：按格子算出「从入口到出口阵 / 宫门」的正路（外苑、中苑算上成对的传送阵；内苑另算到三盏灯的路），
//      正路上地面散着落花，越往出口越密；离正路越远越少，死胡同深处一瓣没有，地面也压暗一点；原来摆在死胡同里的落英动画撤掉。
//   ③ 第 20 条动态（都慢、不闪；粒子有上限，镜头外不画）：
//      · 飘落的花瓣（正路多、死胡同少），隔几秒风从某处花圃里卷起一小撮花瓣，飘一阵再落下；
//      · 花圃上的光影缓缓移动（像云影走过，只落在花上，不动石板）；
//      · 正路和人（温行舟、入梦百姓）附近几只幽蓝 / 浅金的梦蝶（R492 玉翅魂蝶的帧，染了色）；
//      · 几条长走廊和内苑贴地流动的浅青 / 淡紫薄雾；
//      · 灵光点上下浮动、带一点淡淡的拖尾；
//      · 内苑花树：树洞一下一下像心跳的红光，树冠时不时飘下红叶和光点。
//   ④ 第 18 条彩蛋：三苑六处偏僻角落 / 死胡同尽头摆了残碑、断剑（R424 现成的图），走近微微发光，点开是一两句诗或陨落修士的执念残响（只给字，不给东西）。
//   ⑤ 第 8 条：内苑中右那座封闭花岛（里面有花根缠着的石拱门洞）：南边断栏的碎石缺口是一处彩蛋（缺口和门洞微微发金光，点开说明花根塞死过不去）。
//      （原计划开小径走进去——花岛的花和栏杆是盖在人身上的遮挡层，人进去会整个被花盖住，作罢，迷宫结构不动。）
//      第 9 条：外苑入口门楼正上方那间「看着封死」的石室（花谱遗物）其实从北边走廊能进——在岔口到遗物这一段地上补一串落花脚印指路。
//   ⑥ 第 12 条：内苑右下 1 格宽竖巷里那个入梦百姓（茶衣妇人）挪到东南角那盏照魂灯旁边，像守着灯的人，不再堵巷子。
//   ⑦ 第 19 条：花圃深处混一点黛蓝 / 幽紫冷调（屏幕上轻轻叠）——作者要求克制，默认关，测试面板单独一个开关。
(function () {
  if (!window.R443 || !R443.PADS || !window.TOWER || typeof TMAPS === 'undefined') return;
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let ON = LSG('gx_r495', '1') !== '0';
  let COLD = LSG('gx_r495_cold', '0') === '1';   // 冷调叠色：默认关
  const TSZ = 240, CS = 40;
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };
  const curZ = () => zoneOf(typeof world !== 'undefined' && world && world.mapName);
  const clamp01 = v => Math.max(0, Math.min(1, v)), sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
  const PHONE = typeof GX_TOUCH !== 'undefined' && GX_TOUCH;
  const IMGS = {}; const pic = src => { let o = IMGS[src]; if (!o) { o = IMGS[src] = new Image(); o.src = src; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const innerOn = () => !!(window.R473I && R473I.on());
  // 当前这一苑的格子（内苑换新画后用 R473 的格子）
  const gridOf = z => { try { return R443.Z(z).grid; } catch (e) { return null; } };
  const view = cam => { const k = VZ(); return [cam.x, cam.y, cam.x + W / k, cam.y + H / k]; };

  // ================= ② 正路 / 死胡同（按 240 格子算）=================
  //   外苑：入口 (10,13) → 花纹阵 (13,1)（中途走月纹阵那一对）；中苑：入口 → 花纹阵 (15,1)（走蝶纹阵那一对）；
  //   内苑：入口 → 宫门 → 花树（正路），另把去三盏灯的路算作「次路」。
  const GOAL = { a: [[13, 1]], b: [[15, 1]], c: [[10, 2]] };
  const ROUTE = {};   // 苑 → { prog: {格: 0~1 越往出口越大}, dist: {格: 离正路几格}, main: Set }
  function route(z) { const key = z + (z === 'c' ? (innerOn() ? 'n' : 'o') : ''); if (ROUTE[key]) return ROUTE[key];
    const g = gridOf(z); if (!g) return null; const R = g.length, C = g[0].length, open = (c, r) => r >= 0 && c >= 0 && r < R && c < C && g[r][c] !== '#';
    const pairs = []; for (const p of R443.PADS[z] || []) if (p.to && p.to[0] === z) { const a = (p._r495 || p._r492 || p.c).map(Math.round), b = p.to[1].map(Math.round); pairs.push([a, b]); }
    const nb = (c, r) => { const o = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]; for (const [a, b] of pairs) if (a[0] === c && a[1] === r) o.push(b); return o.filter(([x, y]) => open(x, y)); };
    const bfs = (s, t) => { const k0 = s.join(','), prev = { [k0]: null }, q = [s]; while (q.length) { const [c, r] = q.shift(); if (c === t[0] && r === t[1]) break; for (const [x, y] of nb(c, r)) { const k = x + ',' + y; if (k in prev) continue; prev[k] = c + ',' + r; q.push([x, y]); } }
      const out = []; let k = t.join(','); if (!(k in prev)) return out; while (k) { out.unshift(k); k = prev[k]; } return out; };
    const s = (R443.START[z] || [10, 13]).map(Math.round);
    let main = bfs(s, GOAL[z][0]); const side = [];
    if (z === 'c') { try { const M = R443.Z('c'); for (const o of M.objs) if (/^lamp/.test(o.id)) side.push(...bfs(s, [Math.floor(o.bx / TSZ), Math.floor((o.by - 60) / TSZ)])); } catch (e) {} }
    const prog = {}; main.forEach((k, i) => { prog[k] = main.length > 1 ? i / (main.length - 1) : 1; });
    side.forEach(k => { if (!(k in prog)) prog[k] = -.55; });   // 次路：密度按 0.55 算，不分远近
    // 离正路（含次路）几格
    const dist = {}, q = []; for (const k of Object.keys(prog)) { dist[k] = 0; q.push(k.split(',').map(Number)); }
    while (q.length) { const [c, r] = q.shift(), d = dist[c + ',' + r]; for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) { if (!open(x, y)) continue; const k = x + ',' + y; if (k in dist) continue; dist[k] = d + 1; q.push([x, y]); } }
    return ROUTE[key] = { prog, dist, R, C, open, g }; }
  // 某一格「该有多少花」：正路 0.35 → 1（越往出口越密）；次路 0.55；离正路一格 0.25、两格 0.08，再远 0
  function weight(rt, c, r) { const k = c + ',' + r, p = rt.prog[k]; if (p != null) return p < 0 ? -p : .35 + .65 * p; const d = rt.dist[k]; if (d == null) return 0; return d === 1 ? .25 : d === 2 ? .08 : 0; }

  // ================= ① 法阵：降饱和、透出石板、软边 =================
  const PIMG = {}, PORIG = {};
  function tameStrip(im) { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    let d; try { d = g.getImageData(0, 0, w, h); } catch (e) { return null; } const a = d.data, fw = 260, cx = 130, cy = 182, rx = 100, ry = 56;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!a[i + 3]) continue;
      const R = a[i], G = a[i + 1], B = a[i + 2], L = .3 * R + .59 * G + .11 * B, mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0;
      // 降饱和 55%，往石板灰褐靠一点（石板偏冷灰：L * (0.96,0.95,0.98)）
      const k = .55; a[i] = R * (1 - k) + L * .97 * k; a[i + 1] = G * (1 - k) + L * .95 * k; a[i + 2] = B * (1 - k) + L * .99 * k;
      // 阵中间那块暗灰底盘：半透明，让底下的石板透出来（亮的纹样保留）
      const fx = (x % fw) - cx, fy = y - cy, rn = Math.sqrt((fx / rx) ** 2 + (fy / ry) ** 2);
      let al = 1; if (rn < .86 && sat < .22) al *= .38 + .62 * sm((L - 92) / 80);
      // 外圈软边：最外 18% 渐隐到 35%
      if (rn > .8) al *= 1 - .65 * sm((rn - .8) / .22);
      a[i + 3] = a[i + 3] * al * .9; }
    g.putImageData(d, 0, 0); return c; }
  function padImgs(z, on) { for (const p of R443.PADS[z] || []) for (const n of ['tp_' + p.g + '_idle', 'tp_' + p.g + '_on', 'tp_used']) { const k = 'r443_tp_' + n, cur = IMG[k]; if (!cur) continue;
      if (on) { if (cur === PIMG[k]) continue; if (!(cur instanceof HTMLImageElement) || !cur.naturalWidth) continue; PORIG[k] = cur; const t = tameStrip(cur); if (t) { PIMG[k] = t; IMG[k] = t; } }
      else if (PORIG[k] && cur === PIMG[k]) IMG[k] = PORIG[k]; } }

  // 法阵挪位：内苑 (19,5) 剑纹阵往北 0.3 格（和身后死胡同里的宝箱隔开）
  const PAD_DY = { c: { '19,5': -.3 } };
  function shiftPads(on) { const moved = {};
    for (const z of ['a', 'b', 'c']) { const D = PAD_DY[z] || {}; for (const p of R443.PADS[z] || []) { const base = p._r495 || p.c, k = base[0] + ',' + base[1];
        if (on && D[k] != null && !p._r495) { p._r495 = p.c.slice(); p.c = [p.c[0], p.c[1] + D[k]]; moved[z + k] = p.c; }
        else if (!on && p._r495) { p.c = p._r495; delete p._r495; } } }
    for (const z of ['a', 'b', 'c']) for (const p of R443.PADS[z] || []) { if (!p.to) continue;
      if (on && !p._r495to) { const k = p.to[0] + p.to[1][0] + ',' + p.to[1][1]; if (moved[k]) { p._r495to = p.to[1]; p.to = [p.to[0], moved[k]]; } }
      else if (!on && p._r495to) { p.to = [p.to[0], p._r495to]; delete p._r495to; } } }
  const padCtr = p => [(p.c[0] + .5) * TSZ, (p.c[1] + .5) * TSZ - 8];

  // 灵光点离法阵 / 宝箱至少 1.5 格：R379 只认「离 NPC 150 以内不放」，这里在每座阵、每只箱子周围摆一圈看不见的人（cond 恒假，不会真的生成）
  const CHEST_FT = () => { try { return window.R492 && R492.on() ? R492.CHEST_AT : null; } catch (e) { return null; } };
  function ringNpcs(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def) return; def.npcs = (def.npcs || []).filter(n => !n.r495ring); if (!ON) return;
    const pts = (R443.PADS[z] || []).map(padCtr); const ca = CHEST_FT(); if (ca && ca[z]) for (const [x, y] of ca[z]) pts.push([x, y - 20]); else for (const ch of def.chests || []) pts.push([(ch.c + .5) * 64, (ch.r + .8) * 64]);
    for (const [x, y] of pts) for (let i = -1; i < 12; i++) { const a = i * Math.PI / 6, rr = i < 0 ? 0 : 210, px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      def.npcs.push({ key: 'none', c: px / 64 - .5, r: py / 64 - .8, name: '', hidden: true, r495ring: 1, cond: () => false }); } }

  // ================= ④ 彩蛋：残碑、断剑（R424 现成的图）=================
  //   x, y 是脚底世界坐标；s 缩放；blk 挡脚下一小块。文字给作者看过再定。
  const EGGS = [
    { id: 'a_sword', z: 'a', x: 560, y: 1815, img: 'r424/f1/broken_sword_1.webp', w: 40, h: 90, s: 1.35, name: '断剑', lines: [
      '石缝里斜插着半截断剑，剑格上刻着天剑宗的云纹，剑穗早已褪成了灰白。剑脊上刻着一行小字：「天剑宗弟子林照，先入塔，为师妹探路。」',
      '剑身里还残存着主人的一缕执念，指尖一碰，便听见一声轻叹：「这一层的花香会勾人入梦。师妹，你修为未成，晚几年再来。」'] },
    { id: 'a_stele', z: 'a', x: 330, y: 360, img: 'r424/f1/stele_left.webp', w: 70, h: 90, s: 1.25, name: '残碑', lines: [
      '一块青石警示碑，是当年将花妖镇入塔里的前辈所立，用以告诫后来闯塔的修士。',
      '碑面已被盘虬的花根拱裂，只剩半行字迹尚可辨认：「此间花不谢，入梦者不归。」'] },
    { id: 'b_stele', z: 'b', x: 340, y: 360, img: 'r424/f1/stele_right.webp', w: 62, h: 78, s: 1.3, name: '残碑', lines: [
      '石碑底座的青石上，有人用指甲硬生生刮出了一道又一道刻痕，像是困在此处的人一天刻一道，苦苦数着日子。',
      '刻痕数到第四十九道便戛然而止，最后那一道刻得极深，渗着干涸的血迹。再往后，大概是再也撑不住，沉沉睡过去了。'] },
    { id: 'b_sword', z: 'b', x: 4700, y: 2000, img: 'r424/f1/broken_sword_3.webp', w: 40, h: 90, s: 1.35, name: '断剑', lines: [
      '一柄散修常用的铁剑横在花丛中，剑柄上系着一只褪色的平安符，针脚歪歪扭扭，像是家里人一针一线缝的。剑的主人进塔来寻宝，终究没能走出这一层。',
      '花风拂过，断剑轻轻鸣了一声，里头还残着他临睡前最后一个念头：「娘，等我拿到这一层的宝物，就回家。」'] },
    { id: 'c_arch', z: 'c', inner: 1, x: 3950, y: 1478, img: null, w: 150, h: 120, s: 1, name: '断栏缺口', glow: [[3950, 1420, 70], [4300, 1170, 110]], lines: [
      '断栏的缺口里塞满了盘根错节的花藤，人根本过不去。隔着花枝缝隙，能看见里面一座石拱，花根将它缠了一圈又一圈，门洞那头是一汪看不见底的血红潭水。',
      '水面上时不时浮起一张熟睡的人脸，嘴角带着满足的笑，又缓缓沉下去。花海里那些人做的美梦，仿佛全都沉在这汪深水里。'] },
    { id: 'c_stele', z: 'c', inner: 1, x: 300, y: 2262, img: 'r424/f1/stele_left.webp', w: 70, h: 90, s: 1.2, name: '无字碑', lines: [
      '一块没刻半个字的石碑，碑脚压着一枚同心结，大红丝绳早已被花汁浸褪成了惨白。碑后的花丛里睡着一个女子，苍白的手还朝着同心结的方向伸着。',
      '她干裂的嘴唇微微动了动，呢喃着梦话：「说好了等花谢就来接我……可这里的花，从来不谢。」'] }];
  const eggsOf = z => EGGS.filter(e => e.z === z && (!e.inner || innerOn()));
  const F = () => (S.flags = S.flags || {});
  async function readEgg(e) { const first = !F()['r495_egg_' + e.id]; F()['r495_egg_' + e.id] = 1;
    for (const l of e.lines) await say('', l);
    if (!first) return; }
  function eggNpcs(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def) return; def.npcs = (def.npcs || []).filter(n => !n.r495egg); if (!ON) return;
    for (const e of eggsOf(z)) def.npcs.push({ key: 'none', c: e.x / 64 - .5, r: (e.y + 24) / 64 - .8, name: e.name, hidden: true, h: Math.max(90, e.h * e.s + 20), wander: false, r495egg: e.id, talk: () => readEgg(e) }); }

  // ================= ⑤ 内苑封闭花岛：不开路（原计划开小径，实测花岛的花和栏杆是盖在人上面的遮挡层，人走进去会被花整片盖住，作罢）=================
  //   改成：南边断栏的碎石缺口（x 3880～4010）是一处彩蛋——缺口上一点金光、里面石拱门洞也微微亮，走到缺口前点开，说明「花根塞死了，过不去」。
  // 外苑花谱石室：北边岔口 (11,9) → 遗物 (11,11) 一串脚印
  const TRAILS = { a: [[[2770, 2190], [2770, 2420], [2760, 2700]]] };
  function blockEggs(m) { const z = zoneOf(m); if (!z || !ON) return; try { const T = world.map.T; for (const e of eggsOf(z)) { if (!e.img) continue; const hw = e.w * e.s * .4;
      for (let r = Math.floor((e.y - 16) / CS); r <= Math.floor((e.y + 2) / CS); r++) for (let c = Math.floor((e.x - hw) / CS); c <= Math.floor((e.x + hw) / CS); c++) if (T.block[r]) T.block[r][c] = 1; } } catch (e) {} }

  // ================= ⑥ 内苑：竖巷里的入梦百姓挪到东南灯旁 =================
  const PUP_MOVE = { x_puppet_02_20_11: [4570 - 4721, 3240 - 2550] };
  function movePuppets(on) { try { if (!window.R473I) return; const M = R473I.meta(); for (const o of M.objs) { const d = PUP_MOVE[o.id]; if (!d) continue; const cur = o._r495 || [0, 0], want = on ? d : [0, 0], dx = want[0] - cur[0], dy = want[1] - cur[1]; if (!dx && !dy) continue;
      o.x += dx; o.bx += dx; o.y += dy; o.by += dy; if (o.blocks) o.blocks = [o.blocks[0] + dx, o.blocks[1] + dy, o.blocks[2] + dx, o.blocks[3] + dy]; o._r495 = want; } } catch (e) {} }

  // 死胡同里原有的落英动画撤掉（正路上的留着）
  function thinObjs(m) { const z = zoneOf(m); if (!z || !ON) return; try { const rt = route(z); if (!rt) return; const T = world.map.T;
      T.objs = T.objs.filter(o => { const d = o.r443 && o.r443.o; if (!d || !/^petal_fall/.test(d.id || '')) return true; const c = Math.floor(d.bx / TSZ), r = Math.floor((d.by - 40) / TSZ); return weight(rt, c, r) > .05; }); } catch (e) {} }
  // 彩蛋物件插进物件表（按脚底排序）
  function injectEggs(m) { const z = zoneOf(m); if (!z || !ON) return; try { const T = world.map.T; T.objs = T.objs.filter(o => o.id !== 'r495_obj');
      for (const e of eggsOf(z)) { const w = e.w * e.s, h = e.h * e.s; T.objs.push({ bk: true, id: 'r495_obj', r495: e, img: 'r495_none', x: e.x - w / 2, y: e.y - h, w, h, sy: e.y, flat: false, noBlock: true, noPre: true }); } } catch (e) { console.warn('R495 eggs', e); } }

  // ================= 画：小图（花瓣、雾、蝶）先烤好 =================
  const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const PETAL_COL = [[196, 28, 40], [168, 18, 34], [214, 52, 58], [226, 120, 118], [150, 14, 30], [232, 204, 192]];   // 最后一种是干枯发白的花瓣（脚印用，花丛里也看得见）
  // 花瓣：细长、一头尖，带一点深浅；8 个角度先转好（地上的花瓣用，不再每帧 rotate）
  const PETALS = []; function petals() { if (PETALS.length) return PETALS;
    for (let ci = 0; ci < PETAL_COL.length; ci++) for (let ai = 0; ai < 8; ai++) PETALS.push(mk(18, 18, (g) => { const [r, gg, b] = PETAL_COL[ci]; g.translate(9, 9); g.rotate(ai * Math.PI / 8);
      const gr = g.createLinearGradient(-7, 0, 7, 0); gr.addColorStop(0, `rgba(${r},${gg},${b},.95)`); gr.addColorStop(1, `rgba(${Math.min(255, r + 40)},${Math.min(255, gg + 30)},${Math.min(255, b + 30)},.85)`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-1, -3.4, 7, -.6); g.quadraticCurveTo(0, 2.6, -7, 0); g.fill(); }));
    return PETALS; }
  const BLOB = {}; function blob(kind) { if (BLOB[kind]) return BLOB[kind]; const col = kind === 'c' ? [196, 176, 236] : [178, 226, 236];
    return BLOB[kind] = mk(256, 96, (g, w, h) => { g.translate(w / 2, h / 2); g.scale(1, h / w); const gr = g.createRadialGradient(0, 0, 4, 0, 0, w / 2); gr.addColorStop(0, `rgba(${col},.9)`); gr.addColorStop(.45, `rgba(${col},.45)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w / 2, 0, 7); g.fill(); }); }
  // 梦蝶：R492 用的玉翅魂蝶 6 帧，染成幽蓝 / 浅金
  const BF_SRC = []; for (let i = 0; i < 6; i++) BF_SRC.push('r443/b/a/butterfly_' + (i + 1) + '.webp?v=2');
  const BFT = {}; function bfTint(i, tone) { const k = tone + i; if (BFT[k]) return BFT[k]; const im = pic(BF_SRC[i]); if (!im) return null;
    return BFT[k] = mk(64, 64, g => { g.drawImage(im, 0, 0, 64, 64); g.globalCompositeOperation = 'source-atop'; g.fillStyle = tone === 'b' ? 'rgba(120,190,255,.62)' : 'rgba(255,226,150,.58)'; g.fillRect(0, 0, 64, 64); }); }

  // ================= 地面层：落花、脚印、压暗死胡同、法阵光环 =================
  const GROUND = {};   // 苑 → [{x,y,i,a}]
  function groundPetals(z) { const key = z + (z === 'c' ? (innerOn() ? 'n' : 'o') : ''); if (GROUND[key]) return GROUND[key]; const rt = route(z); if (!rt) return [];
    const out = [], R = rng(0x495 + z.charCodeAt(0) * 977 + (key.length * 31));
    for (let r = 0; r < rt.R; r++) for (let c = 0; c < rt.C; c++) { if (!rt.open(c, r)) continue; const w = weight(rt, c, r); if (w <= 0) continue;
      const n = Math.round(w * w * 9 + (R() < w ? 1 : 0)); for (let i = 0; i < n; i++) { // 靠格子中线多一点、四边少一点；偶尔两三瓣挨在一起
        const x = (c + .18 + .64 * (R() + R()) / 2) * TSZ, y = (r + .22 + .66 * (R() + R()) / 2) * TSZ, cl = R() < .3 ? 2 + Math.floor(R() * 2) : 1;
        for (let j = 0; j < cl; j++) out.push({ x: x + (R() - .5) * 26 * j, y: y + (R() - .5) * 14 * j, i: Math.floor(R() * (PETAL_COL.length - 1)) * 8 + Math.floor(R() * 8), a: .55 + R() * .35 }); } }
    // 脚印（成对的小花瓣印，沿着小径）
    for (const tr of TRAILS[z] || []) { if (z === 'c' && !innerOn()) continue; for (let s = 0; s < tr.length - 1; s++) { const [x0, y0] = tr[s], [x1, y1] = tr[s + 1], L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
        for (let d = 20; d < L; d += 46) { const side = (Math.floor(d / 46) % 2 ? 1 : -1) * 11, x = x0 + ux * d - uy * side, y = y0 + uy * d + ux * side; out.push({ x, y, i: 40 + Math.floor(R() * 8), a: .8, fp: 1 }); out.push({ x: x + ux * 7, y: y + uy * 7, i: 24 + Math.floor(R() * 8), a: .7, fp: 1 }); } } }
    // 彩蛋（残碑、断剑）脚边散几瓣落花、几瓣干花，和地面接上
    for (const e of eggsOf(z)) { if (!e.img) continue; const hw = e.w * e.s * .6; for (let i = 0; i < 7; i++) out.push({ x: e.x + (R() - .5) * hw * 2.4, y: e.y - 4 + (R() - .3) * 22, i: (i < 2 ? 40 : Math.floor(R() * 3) * 8) + Math.floor(R() * 8), a: .6 + R() * .3 }); }
    out.sort((p, q) => p.y - q.y); return GROUND[key] = out; }
  // 死胡同压暗：每格一个透明度，烤成小图，放大时自然柔边
  const DIM = {}; function dimMap(z) { const key = z + (z === 'c' ? (innerOn() ? 'n' : 'o') : ''); if (DIM[key]) return DIM[key]; const rt = route(z); if (!rt) return null;
    return DIM[key] = mk(rt.C * 4, rt.R * 4, g => { for (let r = 0; r < rt.R; r++) for (let c = 0; c < rt.C; c++) { if (!rt.open(c, r)) continue; const d = rt.dist[c + ',' + r]; if (d == null || d < 2) continue;
      g.fillStyle = `rgba(14,6,16,${Math.min(.26, (d - 1) * .075) * (z === 'c' ? .6 : 1)})`; g.fillRect(c * 4, r * 4, 4, 4); } }); }
  function drawLow(z, cam, now) { const [x0, y0, x1, y1] = view(cam);
    // 压暗死胡同（只压地面，人物不受影响）
    const dm = dimMap(z); if (dm) { ctx.save(); ctx.imageSmoothingEnabled = true; const k = TSZ / 4, sx = Math.max(0, x0 / k - 1), sy = Math.max(0, y0 / k - 1), sw = Math.min(dm.width - sx, (x1 - x0) / k + 2), sh = Math.min(dm.height - sy, (y1 - y0) / k + 2);
      if (sw > 0 && sh > 0) ctx.drawImage(dm, sx, sy, sw, sh, sx * k, sy * k, sw * k, sh * k); ctx.restore(); }
    // 地上的落花
    const P = petals(), G = groundPetals(z); ctx.save();
    for (const p of G) { if (p.y < y0 - 20) continue; if (p.y > y1 + 20) break; if (p.x < x0 - 20 || p.x > x1 + 20) continue; ctx.globalAlpha = p.a; ctx.drawImage(P[p.i], p.x - 9, p.y - 9); }
    ctx.restore();
    // 法阵光环：一圈三段淡金弧，慢慢转（0.22 弧度 / 秒）；呼吸 6 秒一回
    const used = (() => { try { const s = TOWER.MAZE.ST(1); return s.tpUsed || {}; } catch (e) { return {}; } })();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const p of R443.PADS[z] || []) { const [x, y] = padCtr(p); if (x < x0 - 140 || x > x1 + 140 || y < y0 - 100 || y > y1 + 100) continue; if (p.decoy && used[z + p.c.join('_')]) continue;
      const br = .5 + .5 * Math.sin(now * 1.05 + p.c[0]), rot = now * .22 + p.c[1];
      ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(255,214,170,${.10 + .08 * br})`;
      for (let i = 0; i < 3; i++) { const a = rot + i * 2.094; ctx.beginPath(); ctx.ellipse(x, y, 108, 60, 0, a, a + 1.1); ctx.stroke(); }
      ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(190,210,255,${.07 + .05 * br})`;
      for (let i = 0; i < 4; i++) { const a = -rot * 1.4 + i * 1.571; ctx.beginPath(); ctx.ellipse(x, y, 118, 66, 0, a, a + .5); ctx.stroke(); } }
    ctx.restore(); }

  // ================= 高层：飘花、风卷花瓣、光影、梦蝶、薄雾、花树、彩蛋光 =================
  const FALL = [], CAP = PHONE ? 22 : 38;
  let gustT = 0, lastT = 0;
  function flowerCellsIn(rt, x0, y0, x1, y1) { const out = []; for (let r = Math.max(1, Math.floor(y0 / TSZ)); r <= Math.min(rt.R - 2, Math.floor(y1 / TSZ)); r++) for (let c = Math.max(1, Math.floor(x0 / TSZ)); c <= Math.min(rt.C - 2, Math.floor(x1 / TSZ)); c++)
    if (!rt.open(c, r) && (rt.open(c + 1, r) || rt.open(c - 1, r) || rt.open(c, r + 1) || rt.open(c, r - 1))) out.push([c, r]); return out; }
  function stepPetals(z, cam, now, dt) { const rt = route(z); if (!rt) return; const [x0, y0, x1, y1] = view(cam);
    // 镜头外的不要了
    for (let i = FALL.length - 1; i >= 0; i--) { const p = FALL[i]; if (p.z !== z || p.x < x0 - 200 || p.x > x1 + 200 || p.y < y0 - 300 || p.y > y1 + 300 || p.dead) FALL.splice(i, 1); }
    // 平常的飘花：在镜头里随机一处，按这一格的花量决定生不生
    const want = CAP * .7; let tries = 3;
    while (FALL.length < want && tries-- > 0 && Math.random() < dt * 6) { const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0 + 120), c = Math.floor(x / TSZ), r = Math.floor(y / TSZ);
      const w = Math.max(rt.open(c, r) ? weight(rt, c, r) : .12, 0); if (Math.random() > w * .9 + .04) continue;
      FALL.push({ z, x, y, h: 150 + Math.random() * 150, vh: -(16 + Math.random() * 12), vx: 8 + Math.random() * 10, ph: Math.random() * 6.3, i: Math.floor(Math.random() * PETAL_COL.length), sp: .8 + Math.random() * 1.4, t: 0, ground: 0 }); }
    // 风卷花瓣：隔 5～9 秒，从镜头里某处花圃边上卷起 6～9 瓣
    if (now > gustT) { gustT = now + 5 + Math.random() * 4; const fc = flowerCellsIn(rt, x0, y0, x1, y1); if (fc.length && FALL.length < CAP - 6) { const [c, r] = fc[Math.floor(Math.random() * fc.length)], bx = (c + .2 + Math.random() * .6) * TSZ, by = (r + .3 + Math.random() * .5) * TSZ, n = 6 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) FALL.push({ z, x: bx + (Math.random() - .5) * 60, y: by + (Math.random() - .5) * 30, h: 4 + Math.random() * 10, vh: 34 + Math.random() * 26, vx: 26 + Math.random() * 22, ph: Math.random() * 6.3, i: Math.floor(Math.random() * 3), sp: 1 + Math.random() * 1.6, t: -i * .08, ground: 0, gust: 1 }); } }
    for (const p of FALL) { p.t += dt; if (p.t < 0) continue;
      if (p.ground) { p.ground += dt; if (p.ground > 2.6) p.dead = 1; continue; }
      if (p.gust) { p.vh -= 22 * dt; p.vx = Math.max(6, p.vx - 6 * dt); if (p.vh < -22) p.vh = -22; } // 卷起来、慢慢减速、再飘落
      p.x += (p.vx + Math.sin(p.t * p.sp + p.ph) * 14) * dt; p.h += p.vh * dt; if (p.h <= 0) { p.h = 0; p.ground = .001; } } }
  function drawPetals(z, now) { ctx.save(); for (const p of FALL) { if (p.z !== z || p.t < 0) continue; const fin = clamp01(p.t / .8), fout = p.ground ? 1 - p.ground / 2.6 : 1, a = fin * fout * (p.gust ? .95 : .85); if (a <= .01) continue;
      const [r, g, b] = PETAL_COL[p.i], ang = p.ground ? p.ph : p.t * p.sp * 1.6 + p.ph, flat = p.ground ? .5 : .35 + .65 * Math.abs(Math.cos(p.t * p.sp * 1.3 + p.ph));
      ctx.globalAlpha = a; ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.setTransform(ctx.getTransform().translate(p.x, p.y - p.h).rotate(ang).scale(1, flat));
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-1, -3.2, 6, -.5); ctx.quadraticCurveTo(0, 2.4, -6, 0); ctx.fill();
      ctx.setTransform(ctx.getTransform().scale(1, 1 / flat).rotate(-ang).translate(-p.x, -(p.y - p.h))); }
    ctx.restore(); }

  // 花圃光影：几团很大的软光 / 软影慢慢走过，只落在花圃上（小画布：花圃遮罩 ∩ 光影，再 soft-light 叠回去）
  const FMASK = {}; function flowerMask(z) { const key = z + (z === 'c' ? (innerOn() ? 'n' : 'o') : ''); if (FMASK[key]) return FMASK[key]; const rt = route(z); if (!rt) return null;
    return FMASK[key] = mk(rt.C * 8, rt.R * 8, g => { g.fillStyle = '#fff'; for (let r = 0; r < rt.R; r++) for (let c = 0; c < rt.C; c++) if (!rt.open(c, r)) g.fillRect(c * 8 + 1, r * 8 + 1, 6, 6); }); }
  let LC = null; const LK = 8;   // 小画布：1 像素 = 世界 8 像素
  function drawLight(z, cam, now, cold) { const fm = flowerMask(z); if (!fm) return; const [x0, y0, x1, y1] = view(cam), w = Math.ceil((x1 - x0) / LK) + 2, h = Math.ceil((y1 - y0) / LK) + 2;
    if (!LC) LC = document.createElement('canvas'); if (LC.width !== w || LC.height !== h) { LC.width = w; LC.height = h; } const g = LC.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true;
    const mx = x0 / (TSZ / 8), my = y0 / (TSZ / 8), mw = (x1 - x0) / (TSZ / 8), mh = (y1 - y0) / (TSZ / 8); g.drawImage(fm, mx, my, mw, mh, 0, 0, (x1 - x0) / LK, (y1 - y0) / LK);
    g.globalCompositeOperation = 'source-in';
    if (cold) { g.fillStyle = 'rgb(118,124,196)'; g.fillRect(0, 0, w, h); }
    else { g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-atop';
      // 世界坐标里固定的几团光，整体缓缓往东南漂（约 14 像素 / 秒），换一个相位就是换一片光
      const sp = 14, ox = now * sp, oy = now * sp * .45, cell = 900;
      for (let gy = Math.floor((y0 - oy) / cell) - 1; gy <= Math.floor((y1 - oy) / cell) + 1; gy++) for (let gx = Math.floor((x0 - ox) / cell) - 1; gx <= Math.floor((x1 - ox) / cell) + 1; gx++) {
        const R = rng(gx * 7349 + gy * 1931 + 17), cx = gx * cell + ox + R() * cell, cy = gy * cell + oy + R() * cell, rr = 260 + R() * 220, lit = R() < .55, a = .55 + .2 * Math.sin(now * .3 + gx);
        const u = (cx - x0) / LK, v = (cy - y0) / LK, ru = rr / LK, gr = g.createRadialGradient(u, v, 0, u, v, ru); const c0 = lit ? 210 : 52; gr.addColorStop(0, `rgba(${c0},${c0},${lit ? c0 + 8 : c0 + 14},${a})`); gr.addColorStop(1, `rgba(${c0},${c0},${c0},0)`); g.fillStyle = gr; g.fillRect(u - ru, v - ru, ru * 2, ru * 2); } }
    ctx.save(); ctx.imageSmoothingEnabled = true;
    if (cold) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .3; ctx.drawImage(LC, 0, 0, w, h, x0, y0, w * LK, h * LK);
      // 全屏再极轻一层黛蓝 soft-light，暗部带一点冷
      ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .16; ctx.fillStyle = '#25305e'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
    else { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .55; ctx.drawImage(LC, 0, 0, w, h, x0, y0, w * LK, h * LK); }
    ctx.restore(); }

  // 梦蝶：正路上隔一段、人旁边各一只；幽蓝 / 浅金
  const BFLY = {}; function bflies(z) { const key = z + (z === 'c' ? (innerOn() ? 'n' : 'o') : ''); if (BFLY[key]) return BFLY[key]; const rt = route(z); if (!rt) return [];
    const main = Object.keys(rt.prog).filter(k => rt.prog[k] >= 0).sort((p, q) => rt.prog[p] - rt.prog[q]), out = [];
    for (let i = 3; i < main.length; i += Math.max(5, Math.floor(main.length / 5))) { const [c, r] = main[i].split(',').map(Number); out.push([(c + .5) * TSZ, (r + .45) * TSZ, out.length % 2 ? 'g' : 'b']); }
    try { const M = R443.Z(z); if (z === 'b') { const s = M.objs.find(o => o.id === 'seat_stone'); if (s) out.push([s.bx + 70, s.by - 40, 'g']); }
      if (z === 'a') { const e = M.objs.find(o => o.id === 'relic_huapu'); if (e) out.push([e.bx, e.by - 60, 'g']); }
      if (z === 'c') { let n = 0; for (const o of M.objs) if (o.kind === 'puppet' && n < 3 && (o.id.charCodeAt(9) + o.bx) % 3 === 0) { out.push([o.bx, o.by - 90, 'b']); n++; } } } catch (e) {}
    return BFLY[key] = out.slice(0, PHONE ? 5 : 7); }
  function drawBflies(z, x0, y0, x1, y1, now) { const L = bflies(z); ctx.save();
    L.forEach(([cx, cy, tone], i) => { const t = now * .27 + i * 1.9, x = cx + Math.sin(t) * 110 + Math.sin(t * 2.1 + i) * 30, y = cy - 40 + Math.sin(t * 1.3 + i) * 40 + Math.sin(t * 4.3) * 4;
      if (x < x0 - 60 || x > x1 + 60 || y < y0 - 60 || y > y1 + 60) return; const fr = Math.floor(now * 1000 / 165 + i * 2.3) % 6, im = bfTint(fr, tone); if (!im) return; const dx = Math.cos(t) * 110 + Math.cos(t * 2.1 + i) * 63, s = 30;
      ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x, y, 1, x, y, 30); gr.addColorStop(0, tone === 'b' ? 'rgba(110,170,255,.22)' : 'rgba(255,214,140,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 30, y - 30, 60, 60);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .9; ctx.save(); ctx.translate(x, y); if (dx < 0) ctx.scale(-1, 1); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); ctx.globalAlpha = 1; });
    ctx.restore(); }

  // 薄雾：几条长走廊上贴地慢慢流（外苑、中苑浅青；内苑淡紫），每处三团
  const MIST = {
    a: [[1440, 2790, 520], [1800, 330, 420], [3720, 1940, 200], [2880, 1260, 420], [4440, 3270, 300]],
    b: [[2640, 1810, 420], [1320, 2290, 360], [2280, 2600, 200], [960, 840, 360], [3960, 3290, 420]],
    c: [[1200, 1830, 520], [2280, 2990, 300], [3960, 2290, 420], [2900, 1330, 460], [1440, 3290, 300], [2520, 1000, 520]] };
  function drawMist(z, x0, y0, x1, y1, now) { const L = MIST[z]; if (!L || (z === 'c' && !innerOn())) return; const im = blob(z === 'c' ? 'c' : 'a'); ctx.save();
    L.forEach(([cx, cy, span], i) => { if (cx + span + 300 < x0 || cx - span - 300 > x1 || cy + 120 < y0 || cy - 120 > y1) return;
      for (let j = 0; j < 3; j++) { const ph = ((now * (9 + j * 3) / (span * 2 + 300)) + j / 3 + i * .17) % 1, x = cx - span - 150 + ph * (span * 2 + 300), y = cy + 30 + Math.sin(now * .4 + j * 2 + i) * 12 - j * 20,
          a = Math.sin(Math.PI * ph) * (z === 'c' ? .2 : .16), w = 300 + j * 60, h = 70 + j * 12; if (a < .01) continue; ctx.globalAlpha = a; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); } });
    ctx.restore(); }

  // 内苑花树：树洞心跳红光（1.9 秒一回：咚——咚……，软起软落）+ 树冠洒红叶、光点
  const LEAF = [];
  function heart(t) { const ph = (t % 1.9) / 1.9, b = (c, w) => Math.exp(-(((ph - c) / w) ** 2)); return b(.08, .07) + .62 * b(.27, .08); }
  function drawTree(x0, y0, x1, y1, now, dt) { if (!innerOn() || !R473I.MT) return; const T = R473I.TREE; if (T.x > x1 || T.x + T.w < x0 || T.y > y1 || T.y + T.h + 200 < y0) { LEAF.length = 0; return; }
    let cleared = false; try { cleared = !!(window.TOWER_STORY && TOWER_STORY.cleared(1)); } catch (e) {}
    if (!cleared) { const [hx, hy] = R473I.HOLE_C, k = heart(now), rr = 80 + 30 * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(hx, hy, 4, hx, hy, rr); gr.addColorStop(0, `rgba(255,70,80,${.28 * k})`); gr.addColorStop(.5, `rgba(200,16,40,${.13 * k})`); gr.addColorStop(1, 'rgba(120,0,20,0)'); ctx.fillStyle = gr; ctx.fillRect(hx - rr, hy - rr, rr * 2, rr * 2); ctx.restore(); }
    // 红叶 / 光点：最多 12 片，从树冠里飘下来，落到台前就淡掉
    if (LEAF.length < (PHONE ? 8 : 12) && Math.random() < dt * 1.3) { const glow = Math.random() < .35; LEAF.push({ x: T.x + 220 + Math.random() * (T.w - 440), y: T.y + 60 + Math.random() * 300, vy: 18 + Math.random() * 14, ph: Math.random() * 6.3, t: 0, glow, y1: 700 + Math.random() * 150, i: Math.floor(Math.random() * 3) }); }
    ctx.save(); for (let i = LEAF.length - 1; i >= 0; i--) { const L = LEAF[i]; L.t += dt; L.y += L.vy * dt; const x = L.x + Math.sin(L.t * .9 + L.ph) * 26; const a = clamp01(L.t / 1.2) * clamp01((L.y1 - L.y) / 90); if (L.y >= L.y1) { LEAF.splice(i, 1); continue; }
      if (L.glow) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * .8; const gr = ctx.createRadialGradient(x, L.y, 0, x, L.y, 7); gr.addColorStop(0, 'rgba(255,170,150,1)'); gr.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 7, L.y - 7, 14, 14); }
      else { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * .9; const [r, g, b] = PETAL_COL[L.i], ang = L.t * 1.4 + L.ph; ctx.save(); ctx.translate(x, L.y); ctx.rotate(ang); ctx.scale(1, .4 + .6 * Math.abs(Math.cos(L.t * 1.2 + L.ph))); ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, 7); ctx.fill(); ctx.restore(); } }
    ctx.restore(); }

  // 彩蛋的图按这一苑的地面压一层色（外苑 / 中苑暖灰、内苑暗红），下半截再压暗一点、像埋在土里，免得发白像贴上去的
  const EGGIMG = {}; function eggImg(e) { if (EGGIMG[e.id]) return EGGIMG[e.id]; const im = pic(e.img); if (!im) return null; const w = im.naturalWidth, h = im.naturalHeight;
    return EGGIMG[e.id] = mk(w, h, g => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = e.z === 'c' ? 'rgba(74,26,30,.42)' : 'rgba(70,52,50,.22)'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, h * .62, 0, h); gr.addColorStop(0, 'rgba(20,10,10,0)'); gr.addColorStop(1, 'rgba(20,10,10,.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
  // 彩蛋：图 + 一点金光（没看过时缓缓呼吸，看过以后很淡）
  drawBaked = (orig => function (o, now) { if (!o || o.id !== 'r495_obj') return orig.apply(this, arguments);
    try { const e = o.r495, read = !!F()['r495_egg_' + e.id], br = .5 + .5 * Math.sin(now * 1.3 + e.x * .01);
      if (e.img) { const im = eggImg(e); ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = 'rgba(12,4,6,.6)'; ctx.beginPath(); ctx.ellipse(e.x, e.y - 2, o.w * .5, 7, 0, 0, 7); ctx.fill(); ctx.restore(); if (im) ctx.drawImage(im, o.x, o.y, o.w, o.h); }
      const a = read ? .07 : .14 + .12 * br, gl = e.glow || [[e.x, e.y - (e.img ? o.h * .45 : 60), e.img ? 56 : 90]]; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [cx, cy, rr] of gl) { const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, rr); gr.addColorStop(0, `rgba(255,226,170,${a})`); gr.addColorStop(1, 'rgba(255,200,140,0)'); ctx.fillStyle = gr; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); } ctx.restore();
    } catch (er) {} })(drawBaked);

  // 灵光点浮起来：R379 画灵光点用的是 r379/pick_*.webp 和 sparkle_*.webp——一层三苑画这一层时，把这两种图往上抬一点、上下慢慢浮，下面拖两道淡影
  const isOrb = im => { if (!im || im._r495orb != null) return im && im._r495orb; let v = false; try { v = typeof im.src === 'string' && /\/r379\/(pick_|sparkle_)/.test(im.src); } catch (e) {} try { im._r495orb = v; } catch (e) {} return v; };
  function withOrbs(fn, now) { const g = ctx, od = g.drawImage; let inside = false;
    g.drawImage = function (im, ...a) { if (inside || !isOrb(im) || a.length !== 4) return od.call(this, im, ...a); inside = true;
      try { const [x, y, w, h] = a, bob = t => -6 - 5 * Math.sin(t * 1.6 + x * .003), dy = bob(now), sa = g.globalAlpha;
        if (/pick_/.test(im.src)) { g.globalAlpha = sa * .16; od.call(this, im, x, y + bob(now - .22) + 3, w, h); g.globalAlpha = sa * .3; od.call(this, im, x, y + bob(now - .11) + 1.5, w, h); g.globalAlpha = sa; }
        od.call(this, im, x, y + dy, w, h); } finally { inside = false; } };
    try { fn(); } finally { g.drawImage = od; } }

  // ================= 挂到画面上 =================
  if (typeof tileAmbientLow === 'function') tileAmbientLow = (orig => function (T, cam, now) { const z = curZ();
    if (z) try { padImgs(z, ON); } catch (e) {}
    orig.apply(this, arguments); if (!ON || !z || !cam) return; try { drawLow(z, cam, now); } catch (e) { if (!drawLow._w) { drawLow._w = 1; console.warn('R495 low', e); } } })(tileAmbientLow);
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) { const z = curZ();
    if (!ON || !z || !cam) return orig.apply(this, arguments);
    let r; withOrbs(() => { r = orig.apply(this, arguments); }, now);
    try { const dt = Math.min(.05, Math.max(0, lastT ? now - lastT : .016)); lastT = now; const [x0, y0, x1, y1] = view(cam);
      if (z !== 'c' || !innerOn()) drawLight(z, cam, now, false);
      if (COLD && z !== 'c') drawLight(z, cam, now, true);
      drawMist(z, x0, y0, x1, y1, now);
      if (z === 'c') drawTree(x0, y0, x1, y1, now, dt);
      stepPetals(z, cam, now, dt); drawPetals(z, now);
      drawBflies(z, x0, y0, x1, y1, now);
    } catch (e) { if (!drawPetals._w) { drawPetals._w = 1; console.warn('R495 high', e); } }
    return r; })(tileAmbientHigh);

  // ================= 挂到进图流程上 =================
  function applyAll() { shiftPads(ON); movePuppets(ON); for (const k in ROUTE) delete ROUTE[k]; for (const k in GROUND) delete GROUND[k]; for (const k in DIM) delete DIM[k]; for (const k in FMASK) delete FMASK[k]; for (const k in BFLY) delete BFLY[k]; R443.buildAll(); }
  applyAll();
  tileSetMap = (orig => function (m) { const z = zoneOf(m); if (z) { ringNpcs(m); eggNpcs(m); FALL.length = 0; LEAF.length = 0; }
    const r = orig.apply(this, arguments);
    if (z && ON) { thinObjs(m); injectEggs(m); blockEggs(m); }
    return r; })(tileSetMap);
  // R473 切内苑新旧画时格子会变：缓存跟着清
  function reload() { const z = curZ(); if (z && world.player) { const p = world.player; tileSetMap(world.mapName, p.x / 64 - .5, p.y / 64 - .8, 'down'); } }
  function set(on) { ON = !!on; LSS('gx_r495', ON ? '1' : '0'); applyAll(); const z = curZ(); if (z) { try { padImgs(z, ON); } catch (e) {} } reload(); toast('一层氛围（r495）：' + (ON ? '开' : '关'), 1600); mark(); }
  function setCold(on) { COLD = !!on; LSS('gx_r495_cold', COLD ? '1' : '0'); toast('一层冷调叠色：' + (COLD ? '开' : '关'), 1600); mark(); }
  // 测试面板
  let row = null, row2 = null; const mark = () => { if (row) for (const b of row.children) b.className = (b.dataset.v === '1') === ON ? 'on' : ''; if (row2) for (const b of row2.children) b.className = (b.dataset.v === '1') === COLD ? 'on' : ''; };
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r495]')) return; const h = document.createElement('h4'); h.textContent = '11-29 新加 · 一层氛围 r495（法阵 / 落花引路 / 飘花梦蝶薄雾 / 彩蛋 / 花岛缺口，记在本机）'; h.setAttribute('data-r495', '1');
      row = document.createElement('div'); row.className = 'row'; for (const [v, t] of [['1', '一层氛围（r495）开'], ['0', '一层氛围（r495）关']]) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => set(v === '1'); row.appendChild(b); }
      row2 = document.createElement('div'); row2.className = 'row'; for (const [v, t] of [['1', '冷调叠色：开（试看）'], ['0', '冷调叠色：关（默认）']]) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => setCold(v === '1'); row2.appendChild(b); }
      p.appendChild(h); p.appendChild(row); p.appendChild(row2); mark(); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r495]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R495 = { on: () => ON, set, setCold, cold: () => COLD, route, weight, EGGS, MIST, PAD_DY, PUP_MOVE, FALL, readEgg };
})();
