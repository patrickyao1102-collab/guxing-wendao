// R646 测试版专用：拼接法新室内（Codex R644 / R645 / R647 拼接版）接入
// 作者 12-09：游戏室内必须是拼接法（地面一层 + 每件家具单独立件、按脚底线前后遮挡），不能用整张概念图。
// 每张图的素材在 r646/<地图名>/：ground.webp（地面+墙+窗+地上光斑）、p/*.webp 立件 + props.json（{w,h,night,props:[x,y,w,h,foot_y,flat,wall,spot,file,nfile]}）、
// light.webp（窗格光束 / 灯笼光晕，overlay 叠在最上层）、mask.png（白可走黑挡）；有夜景的另有 ground_n / light_n / p/*_n。
// 接法：替换该图 baked 的地面、物件、碰撞格；NPC / 调查点若落进家具里，挪到最近的空地；props 带 spot 的，把同名调查点挪到该件前方。
// 出口：底边出口对不上新图门口时挪到门口；别的图进来的落点不能站就挪到对应出口里侧。
// R652 补件（数据都在 r646/<图>/props.json 和 mask.png 里，代码不用分图处理）：醉仙楼 / 茶馆坐客（人 + 盖桌沿的手袖层 + 椅背层，按 foot_y 排）、六府正厅左墙侧门（门扇那截墙板挡住，门槛留着走）、
// 唐宋方韩内室补家具（遮罩合并 mask_add）、谢府柜台让位、林府三间客房小件、R645 民宅 13 间夜景（ground_n / light_n，立件日夜共用）。
// 图片按需加载：进图才下当前时辰那一套（载入画面会等它们），换图时把别的 R646 图放掉省内存；入夜（TOD()==='night'）换夜景套。
(function () {
  if (typeof TMAPS === 'undefined' || /[?&]r646off\b/.test(location.search)) return;   // 测试用：?r646off 看老图
  const MAPS = ['lin_study', 'qy_house', 'qy_herb', 'qy_smith', 'qy_tea', 'qy_grocery', 'qy_treasure', 'qy_tavern', 'lin_manor', 'lin_guest_west', 'lin_guest_east', 'lin_guest_xue', 'lin_yi_room', 'lin_service', 'lin_teahouse', 'lin_servants', 'tj_library', 'qingzhu_steward_room', 'qingzhu_garden2_watch_room', 'ml_huapo',
    'xt_home_zhou', 'xt_home_feng', 'xt_home_shen', 'xt_home_xu', 'xt_home_luo', 'xt_home_liang', 'xt_home_liu', 'xt_home_qian', 'xt_home_he', 'qy_home_li', 'qy_home_wang', 'qy_home_chen', 'qy_home_sun',
    'dh_zheng', 'dh_zheng_in', 'dh_tang', 'dh_tang_in', 'dh_song', 'dh_song_in', 'dh_fang', 'dh_fang_in', 'dh_han', 'dh_han_in', 'dh_xie', 'dh_xie_in'];
  // 后山NPC与仙鹤（插队）12-18：作者要藏经阁一层用回最早原版（CXB2 底图 + 原书架），拼接版不再覆盖一层；r646/tj_library 文件都留着，?lib646 可看拼接版。
  if (!/[?&]lib646\b/.test(location.search) && MAPS.includes('tj_library')) MAPS.splice(MAPS.indexOf('tj_library'), 1);
  // 12-23 走查：高家具后面的挡格补在 mask.png 里，只给遮罩换版本号（&m=1223），别的图片不用重下
  const V = '?v=4';   // 12-10：陈宅躺椅、醉仙楼坐客、唐府虎旗遮罩补过；R652：props.json / mask.png / 新立件更新过（坐客、正厅侧门、内室家具、民宅夜景），换版号让手机重新下
  const night = () => { try { return window.TOD ? TOD() === 'night' : false; } catch (e) { return false; } };
  const load = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  // 调查物件名（spot）→ 游戏里调查点可能的叫法
  const ALIAS = { '灶台': ['灶台', '土灶'], '供案': ['供案与中堂', '供案'], '床': ['架子床', '床', '床榻'], '针线桌': ['针线桌'], '博古架': ['博古架'], '条案': ['条案'], '八仙桌': ['八仙桌'], '书案': ['书案'], '绣架': ['绣架'], '琴桌': ['琴桌'] };
  // 大户正厅 → 内室的门：新正厅只在下边正中开门，内室门挪到侧墙边（x,y 像素，见 DOOR_IN）；内室的回门挪到下边正中
  const DOOR_IN = { dh_zheng: { to: 'dh_zheng_in', x: 22, y: 520 }, dh_tang: { to: 'dh_tang_in', x: 22, y: 460 }, dh_song: { to: 'dh_song_in', x: 22, y: 640 }, dh_fang: { to: 'dh_fang_in', x: 22, y: 560 }, dh_han: { to: 'dh_han_in', x: 22, y: 560 }, dh_xie: { to: 'dh_xie_in', x: 22, y: 470 } };
  // 老图里画死在 baked 里的人物（林雪站在静养房、大户内室夫人坐着做针线/抚琴），换图后补回：
  // 林雪站回茶几边；夫人坐到绣架 / 琴桌后面（人在桌后，桌子挡住下半身），她的说话点挪到该件前方
  const EXTRA = { lin_yi_room: [{ f: 'lin_yi_room/p/wood_sword.webp', x: 338, y: 194, w: 37.2, h: 78.4, sy: 270, nf: 'lin_yi_room/p/wood_sword_n.webp' }],   // 林溪练剑的木剑，靠在书架边的墙上（文字里一直有，画面上原来没有）
    // 12-25：花婆家床边的石板（名录案第 9 步要找的就是它），这间屋重画时漏带了 → 原来那两张图放回原处：盖着 / 掀开
    ml_huapo: [{ f: '../r297/s/house_hatch_closed_160x190.webp', x: 720, y: 420, w: 160, h: 190, sy: 424, nf: 'ml_huapo/p/hatch_closed_n.webp', show: () => !(S.flags || {}).ml_hatch }, { f: '../r297/s/house_hatch_open_160x190.webp', x: 720, y: 420, w: 160, h: 190, sy: 424, nf: 'ml_huapo/p/hatch_open_n.webp', show: () => !!(S.flags || {}).ml_hatch }],
    lin_guest_xue: [{ f: '_chars/linxue.webp', x: 720, y: 445, w: 80, h: 120, sy: 565 }] };
  const REDO = { lin_study: { unrolled_landscape: { file: 'p/ledger_open.webp', nfile: 'p/ledger_open_n.webp', x: 453, y: 229, w: 122, h: 54.5 } } };   // 12-25 书房案上摊着的是林家账册（原来画成了一幅山水画卷）：原地换一件，编号不动
  const WIFE = /夫人$|小姐$/;
  // 12-25：这几间屋的调查点原来还停在老图的位置（离东西一两百像素，点的是空地）→ 挪到新图里那件家具跟前；点家具本身也算点到。[站哪里 x, y, 哪件家具]
  const SPOT_AT = {
    lin_study: { 林家账册与黑风寨线索: [512, 390, 'carved_writing_desk'], 林家藏书: [113, 300, 'bookcase_left'] },
    lin_yi_room: { '林溪 · 外出与送药的安排': [842, 392, 'writing_desk'], 林家小姐的闺房: [232, 392, 'curtained_bed'] },
    lin_service: { '分药台 · 照料府上客人': [231, 566, 'dispensing_counter'], 药灶: [800, 330, 'herbal_stove'] },
    lin_teahouse: { 博古茶柜: [193, 318, 'tea_display'], 待客茶席: [239, 530, 'west_tea_table'], 小风炉: [780, 752, 'charcoal_brazier'] },
    lin_servants: { 轮值通铺: [300, 262, 'west_double_cot'], 工具与木桶: [190, 535, 'cleaning_rack'], 晾衣杆: [822, 535, 'laundry_frame'], 灶台与柴薪: [236, 740, 'hearth'] },
    qingzhu_steward_room: { 管家木床: [112, 344, 'wooden_bed'], 衣柜与日用收纳: [740, 262, 'wardrobe'], 日用小案: [690, 536, 'writing_desk'], 一盏清茶: [150, 506, 'tea_table'], '松伯（睡着了）': [222, 292, 'wooden_bed'] },
    ml_huapo: { 床边的石板: [792, 634, null, [722, 516, 878, 612]] },
    qy_herb: { 素柜里的匣子: [144, 250, 'cupboard'] },
    qingzhu_garden2_watch_room: { 值夜簿: [374, 298, 'writing_desk'], 床榻: [176, 300, 'bamboo_bed'] },
  };
  // 12-25：夫人原来坐在桌子一头、只有三十来像素宽，放大就糊 → 换成清楚的现成图，六家衣服各一色，坐在桌子正后面，桌子挡住下半身
  // [图, 桌子在 r1312size 里的倍数, 头顶高出桌面多少]；脚点按坐着的人（站着的四分之三高）算，身下到桌子那几格不让走
  const LADY = { dh_zheng_in: ['zheng', .8, 48], dh_xie_in: ['xie', .8, 48], dh_song_in: ['song', .85, 54], dh_fang_in: ['fang', .8, 62], dh_tang_in: ['tang', .82, 62], dh_han_in: ['han', .8, 62] };
  const INFO = {};
  async function prep(m) {
    const d = TMAPS[m]; if (!d || !d.baked) return;
    const base = 'r646/' + m + '/';
    let J; try { J = await (await fetch(base + 'props.json' + V)).json(); } catch (e) { return; }
    if (Array.isArray(J)) J = { props: J };
    const mk = await load(base + 'mask.png' + V + '&m=1223'); if (!mk) return;
    const W = J.w || mk.width, H = J.h || mk.height, P = J.props; for (const p of P) if (REDO[m] && REDO[m][p.name]) Object.assign(p, REDO[m][p.name]);
    const objs = [];
    P.forEach((p, i) => { const k = 'r646_' + m + '_' + i;
      objs.push({ id: k, uid: k, bk: true, img: k, nm: p.name, x: p.x, y: p.y, w: p.w, h: p.h, sy: p.wall ? -5e8 + p.foot_y : p.foot_y, flat: !!(p.flat || p.wall), flip: false, r646: 1 }); });
    const EX = (EXTRA[m] || []).slice();
    let seat = null;
    if (LADY[m]) { const q = P.find(p => p.spot === '绣架' || p.spot === '琴桌'), [who, k, up] = LADY[m], g = /song|xie/.test(who), w = g ? 84.8 : 88.75, h = g ? 86 : 88.75;
      if (q) { const cx = q.x + q.w / 2, top = q.foot_y - q.h * k - up; seat = [cx - 26, top + 92, cx + 26, q.foot_y - 8]; EX.push({ f: '_chars/wife_' + who + '.webp', x: cx - w / 2, y: top - 4, w, h, sy: top + 102, wife: q }); } }
    EX.forEach((e, j) => { const k = 'r646x_' + m + '_' + j; objs.push({ id: k, uid: k, bk: true, img: k, x: e.x, y: e.y, w: e.w, h: e.h, sy: e.sy, flat: false, flip: false, noBlock: true, noPre: true }); });
    objs.push({ id: 'r646l_' + m, uid: 'r646l_' + m, bk: true, img: 'r646l_' + m, x: 0, y: 0, w: W, h: H, sy: 1e9, flat: false, flip: false, r646light: 1 });
    // 碰撞：mask 按格取样，一格里黑的多就挡
    const B = d.baked, cs = B.cs || 8, cols = Math.ceil(W / cs), rows = Math.ceil(H / cs);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'); cx.drawImage(mk, 0, 0, W, H);
    const px = cx.getImageData(0, 0, W, H).data; cv.width = cv.height = 0; const white = (x, y) => px[(y * W + x) * 4] >= 128; let bl = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { let dark = 0, n = 0;
      for (let y = r * cs + 1; y < Math.min(H, (r + 1) * cs); y += 3) for (let x = c * cs + 1; x < Math.min(W, (c + 1) * cs); x += 3) { n++; if (!white(x, y)) dark++; }
      bl += dark * 2 > n ? '1' : '0'; }
    const arr = bl.split('');
    if (seat) for (let r = Math.floor(seat[1] / cs); r < Math.floor(seat[3] / cs); r++) for (let c = Math.floor(seat[0] / cs); c <= Math.floor(seat[2] / cs); c++) if (r >= 0 && r < rows && c >= 0 && c < cols) arr[r * cols + c] = '1';
    // 底边出口：新图门口（mask 最底下一行的白段）对不上旧出口就挪过去
    const runs = []; { let s = -1; for (let x = 0; x <= W; x++) { const w = x < W && white(x, H - 2); if (w && s < 0) s = x; if (!w && s >= 0) { if (x - s >= 48) runs.push([s, x]); s = -1; } } }
    for (const e of d.exits || []) { if (e.rw != null || e.w == null) continue;
      if ((e.y + (e.h || 1)) * cs < H - cs * 2 || !runs.length) continue;   // 只管底边出口
      const ex0 = e.x * cs, ex1 = (e.x + e.w) * cs, ov = runs.some(([a, b]) => Math.min(b, ex1) - Math.max(a, ex0) > (ex1 - ex0) * .6);
      if (ov) continue;
      const mid = (ex0 + ex1) / 2; let best = runs[0]; for (const r of runs) if (Math.abs((r[0] + r[1]) / 2 - mid) < Math.abs((best[0] + best[1]) / 2 - mid)) best = r;
      e.x = Math.ceil(best[0] / cs); e.w = Math.max(2, Math.floor(best[1] / cs) - e.x); e._r646moved = 1; }
    // 出口格保持能走
    for (const e of d.exits || []) for (let r = e.y; r < e.y + (e.h || 1); r++) for (let c = e.x; c < e.x + (e.w || 1); c++) if (r >= 0 && r < rows && c >= 0 && c < cols) arr[r * cols + c] = '0';
    bl = arr.join('');
    delete d.open; delete d.block;
    d.baked = Object.assign({}, B, { ground: 'r646g_' + m, w: W, h: H, cs, cols, rows, blocked: bl, objs });
    d._r646 = 1;
    const free = (X, Y) => { for (const [ox, oy] of [[0, 0], [-14, -3], [14, -3], [-14, 5], [14, 5]]) { const c = Math.floor((X + ox) / cs), r = Math.floor((Y + oy) / cs); if (!(c >= 0 && r >= 0 && c < cols && r < rows && bl[r * cols + c] === '0')) return false; } return true; };
    const near = (X, Y) => { if (free(X, Y)) return [X, Y]; for (let rad = cs; rad < 500; rad += cs) for (let a = 0; a < 24; a++) { const x = X + Math.cos(a / 24 * Math.PI * 2) * rad, y = Y + Math.sin(a / 24 * Math.PI * 2) * rad; if (free(x, y)) return [x, y]; } return [X, Y]; };
    const toCR = (x, y) => [x / 64 - .5, y / 64 - .8], toXY = (c, r) => [(c + .5) * 64, (r + .8) * 64];
    // 大户：内室门 / 回门
    const dIn = DOOR_IN[m];
    for (const dr of d.doors || []) {
      if (dIn && dr.to === dIn.to) { dr.x = dIn.x; dr.y = dIn.y; dr.rw = dIn.rw || 34; dr.rh = dIn.rh || 46; dr.at = dIn.back || dr.at; dr._r646moved = 1; }
      if (/_in$/.test(m) && dr.to === m.replace(/_in$/, '') && runs.length) { const r0 = runs.reduce((a, r) => (r[1] - r[0] > a[1] - a[0] ? r : a)); dr.x = (r0[0] + r0[1]) / 2; dr.y = H - 24; dr.rw = Math.min(70, (r0[1] - r0[0]) / 2); dr.rh = 24; dr._r646moved = 1; d.start = [dr.x / 64 - .5, (H - 110) / 64 - .8]; }
    }
    // spot：调查点挪到对应家具前方
    const used = new Set();
    for (const p of P) { if (!p.spot) continue; const names = ALIAS[p.spot] || [p.spot];
      const n = ((p.spot === '绣架' || p.spot === '琴桌') && (d.npcs || []).find(n => n.hidden && !used.has(n) && WIFE.test(n.name || ''))) || (d.npcs || []).find(n => n.hidden && !used.has(n) && names.some(s => n.name === s)) || (d.npcs || []).find(n => n.hidden && !used.has(n) && names.some(s => (n.name || '').indexOf(s) >= 0));
      if (!n) continue; used.add(n); const [x, y] = near(p.x + p.w / 2, p.foot_y + 14); [n.c, n.r] = toCR(x, y); n._r646spot = p.spot; }
    // 读档直接落在这屋里时，翻东西的点是按老图挑的 → 丢掉，下次进门按新家具重挑
    try { if (window.R426 && d._r426) { d.npcs = (d.npcs || []).filter(n => !n.r426); delete R426.SP[m]; d._r426 = 0; } } catch (e) {}
    for (const n of d.npcs || []) { const q = (SPOT_AT[m] || {})[n.name]; if (!q || used.has(n)) continue; const [x, y] = near(q[0], q[1]), p = P.find(p => p.name === q[2]); [n.c, n.r] = toCR(x, y); if (p) n.tapRect = [p.x, p.y, p.x + p.w, p.foot_y + 12]; else if (q[3]) n.tapRect = q[3]; used.add(n); }
    // NPC / 调查点 / 宝箱落进家具：挪到最近的空地
    // 大户内室新图里没有梳妆台：那个调查点关掉（不然和夫人的说话点叠在一起）
    if (/^dh_.*_in$/.test(m)) for (const n of d.npcs || []) if (n.hidden && n.name === '梳妆台' && !used.has(n)) { const v = P.find(p => /vanity|dress|mirror/.test(p.name || ''));
      if (v) { const [x, y] = near(v.x + v.w / 2, v.foot_y + 14); [n.c, n.r] = toCR(x, y); } else n.cond = () => false; used.add(n); }
    // 贴着地图边角（x<64 / y<64）的是故意停在台下的人（比如松伯不在屋时），不挪
    for (const n of d.npcs || []) { if (typeof n.c !== 'number' || used.has(n)) continue; const [X0, Y0] = toXY(n.c, n.r); if (X0 < 64 || Y0 < 64) continue; const [x, y] = near(X0, Y0); [n.c, n.r] = toCR(x, y); }
    for (const n of d.chests || []) { if (typeof n.c !== 'number') continue; const [x, y] = near(...toXY(n.c, n.r)); [n.c, n.r] = toCR(x, y); }
    if (Array.isArray(d.start)) { const mv = (d.exits || []).find(e => e._r646moved); const [x, y] = mv ? near((mv.x + mv.w / 2) * cs, mv.y * cs - 70) : near(...toXY(d.start[0], d.start[1])); d.start = toCR(x, y); }
    INFO[m] = { n: P.length, EX, night: !!J.night, P, sets: {}, near, free, W, H, cs };
  }
  // 别的图进来的落点：要能站，且靠着本图通回去的那个出口
  // 12-10：改成按需准备后，只修「通往 only 这张图」的落点（only 不给就修全部已准备的图）
  function fixArrivals(only) {
    for (const src of Object.keys(TMAPS)) { const s = TMAPS[src]; if (!s) continue;
      for (const e of [].concat(s.exits || [], s.doors || [])) { const m = e.to, I = INFO[m]; if (!I || !Array.isArray(e.at) || (only && m !== only)) continue;
        const d = TMAPS[m]; const back = [].concat(d.exits || [], d.doors || []).find(x => x.to === src);
        let ax = (e.at[0] + .5) * 64, ay = (e.at[1] + .8) * 64;
        if (back) { let bx, by; if (back.rw != null) { bx = back.x; by = back.y; } else { bx = (back.x + back.w / 2) * I.cs; by = (back.y + (back.h || 1) / 2) * I.cs; }
          if (back._r646moved || Math.hypot(ax - bx, ay - by) > 260 || !I.free(ax, ay)) {
            // 往图里退一段：靠哪条边就往反方向退
            const dx = bx < 60 ? 1 : bx > I.W - 60 ? -1 : 0, dy = by > I.H - 90 ? -1 : by < 60 ? 1 : 0;
            ax = bx + dx * 80; ay = by + dy * 80 + (dx || dy ? 0 : 70); } }
        const [x, y] = I.near(ax, ay); e.at = [x / 64 - .5, y / 64 - .8]; } }
  }
  // 按需加载当前时辰那一套，加载好再一次性换上（换昼夜时不闪空）
  const want = m => (INFO[m].night && night()) ? 'n' : 'd';
  // 12-24：地板一块一块拼的那几间（作者 19:46「地板用拼接法呀……不是的记得换」）；墙、窗光、灯光照旧。新底图是两倍清晰的，画的时候按地图大小缩（__gs）
  const PIN = new Set(['qy_herb', 'qy_tea', 'qy_grocery', 'qy_house', 'qy_home_chen', 'qy_home_li', 'qy_home_sun', 'lin_manor', 'lin_guest_west', 'lin_guest_east', 'lin_guest_xue', 'lin_study', 'lin_yi_room', 'lin_service', 'lin_teahouse', 'lin_servants', 'qingzhu_steward_room', 'qingzhu_garden2_watch_room', 'xt_home_feng', 'xt_home_he', 'xt_home_liang', 'xt_home_liu', 'xt_home_luo', 'xt_home_qian', 'xt_home_shen', 'xt_home_xu', 'xt_home_zhou', 'dh_fang_in', 'dh_han', 'dh_song_in', 'dh_tang', 'dh_tang_in', 'dh_xie_in', 'dh_zheng_in', 'dh_fang', 'dh_han_in', 'dh_song', 'dh_xie', 'dh_zheng', 'ml_huapo', 'qy_home_wang', 'qy_smith', 'qy_treasure']);
  function ensure(m, s) { const I = INFO[m]; if (I.sets[s]) return I.sets[s].p; const base = 'r646/' + m + '/', sfx = s === 'n' ? '_n' : '';
    const st = I.sets[s] = { ok: false }; st.p = Promise.all([load(base + (PIN.has(m) ? 'ground2' : 'ground') + sfx + '.webp' + V), load(base + 'light' + sfx + '.webp' + V), ...I.P.map(p => load(base + (s === 'n' && p.nfile ? p.nfile : p.file) + V)), ...I.EX.map(e => load('r646/' + (s === 'n' && e.nf || e.f) + V))])
      .then(a => { st.g = a[0]; st.l = a[1]; st.ims = a.slice(2, 2 + I.n); st.ex = a.slice(2 + I.n); st.ok = true; }); return st.p; }
  const BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 1;
  function apply(m, s) { const I = INFO[m], st = I.sets[s]; if (!st || !st.ok) return; if (I.cur === s) return; I.cur = s;
    if (st.g && PIN.has(m) && st.g.naturalWidth) { st.g.__gs = st.g.naturalWidth / I.W; st.g.__pw = I.W; st.g.__ph = I.H; } if (st.g) IMG['r646g_' + m] = st.g; IMG['r646l_' + m] = st.l || BLANK; st.ims.forEach((im, i) => { IMG['r646_' + m + '_' + i] = im || BLANK; }); st.ex.forEach((im, j) => { const e = I.EX[j], k = 'r646x_' + m + '_' + j; if (e.show) Object.defineProperty(IMG, k, { configurable: true, enumerable: true, get: () => e.show() && im || BLANK, set() {} }); else IMG[k] = im || BLANK; }); }
  function release(m) { const I = INFO[m]; if (!I || !I.cur) return; I.cur = null; I.sets = {}; delete IMG['r646g_' + m]; delete IMG['r646l_' + m]; for (let i = 0; i < I.n; i++) delete IMG['r646_' + m + '_' + i]; for (let j = 0; j < I.EX.length; j++) delete IMG['r646x_' + m + '_' + j]; }
  let last = null;
  function tick() { try { const m = world.mapName; if (m !== last) { for (const k in INFO) if (k !== m) release(k); last = m; }
    if (!INFO[m]) return; const s = want(m); ensure(m, s).then(() => { if (world.mapName === m && want(m) === s) apply(m, s); }); } catch (e) {} }
  setInterval(tick, 250);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function () { const r = o.apply(this, arguments); tick(); return r; })(tileSetMap);
  // 光层用 overlay 叠加
  if (typeof drawBaked === 'function') drawBaked = (o => function (ob, now) {
    if (ob && ob.r646light) {
      // 没有夜景素材的图（R645 民宅）入夜：日光层不画，整屋压一层夜色
      const I = INFO[world.mapName]; if (I && !I.night && night()) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(78,88,140)'; ctx.fillRect(ob.x, ob.y, ob.w, ob.h); ctx.restore(); return; }
      const im = IMG[ob.img]; if (!im || im === BLANK) return; ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(im, ob.x, ob.y, ob.w, ob.h); ctx.restore(); return; }
    return o.apply(this, arguments);
  })(drawBaked);
  // R652：醉仙楼 / 茶馆 / 林府几间屋在老的「昼夜光照表」里也有夜景层（cx2/l_<图>_night.webp），入夜会再整屋压暗 + 叠一层老灯光，
  // 和这里自带的整套夜景（ground_n / light_n）叠成两遍，屋里黑得看不清坐客和家具。有 R646 夜景套的图，老夜景层不再下载（下不到就不画，也不压暗）。
  { const d0 = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), RE = /(?:^|\/)cx2\/l_([a-z0-9_]+)_night\.webp(?:\?|$)/;
    if (d0 && d0.set && d0.configurable) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d0.enumerable, get: d0.get,
      set(v) { const mm = RE.exec(String(v)); if (mm && MAPS.includes(mm[1]) && (!INFO[mm[1]] || INFO[mm[1]].night)) v = 'data:,r646'; return d0.set.call(this, v); } }); }
  // 一张一张来（每张要读整张遮罩像素，一起读手机内存吃不消）
  // 12-10 查bug：原来开局挨个准备 45 张（读遮罩像素），要 1～2 分钟，这期间进屋看到的是老整图，还会「新出口 + 老地图」卡在门口。
  // 改成按需：进哪间屋只准备哪一间（一次一张，排队），过图（goMap）先盖上载入插画、等这间准备好再换图，老图绝不露出来；
  // 读档 / 剧情直接 tileSetMap 进来的：载入画面一直盖着（MAP_EXTRA_READY），准备好后原地换成新图（人、NPC 挪到能站的地方），再放行。
  const PR = {}; let Q = Promise.resolve();
  function prepOne(m) { if (!MAPS.includes(m) || !TMAPS[m]) return Promise.resolve();
    if (!PR[m]) { const p = Q = Q.then(() => prep(m)).catch(e => console.warn('R646', m, e)).then(() => { try { if (INFO[m]) fixArrivals(m); } catch (e) {} p.done = 1; }); PR[m] = p; }
    return PR[m]; }
  const pending = m => MAPS.includes(m) && !!TMAPS[m] && !INFO[m] && !(PR[m] && PR[m].done);
  // 落点：进图前按老坐标找到是哪个出口，准备好后改用这个出口修过的新落点；找不到就就近挪到能站的地方
  function arrivalAfter(m, c, r, cands) { const I = INFO[m]; if (!I) return [c, r];
    for (const e of cands) if (Array.isArray(e.at)) return [e.at[0], e.at[1]];
    const [x, y] = I.near((c + .5) * 64, (r + .8) * 64); return [x / 64 - .5, y / 64 - .8]; }
  function candsInto(m, c, r) { const out = []; for (const src of Object.keys(TMAPS)) { const s = TMAPS[src]; if (!s) continue;
    for (const e of [].concat(s.exits || [], s.doors || [])) if (e && e.to === m && Array.isArray(e.at) && Math.abs(e.at[0] - c) < 1e-6 && Math.abs(e.at[1] - r) < 1e-6) out.push(e); } return out; }
  if (typeof goMap === 'function') goMap = (o => async function (name, c, r, face) {
    if (!pending(name)) return o.apply(this, arguments);
    world.locked = true; world.walkTarget = null; world.path = null; if (world.player) world.player.moving = false;
    const cands = candsInto(name, c, r);
    try { await fadeOut(220); } catch (e) {}   // 载入画面的 fadeOut 会在旧图上盖插画（不是黑屏）
    await prepOne(name);
    [c, r] = arrivalAfter(name, c, r, cands);
    return o.call(this, name, c, r, face);
  })(goMap);
  // 直接 tileSetMap 进来（读档、剧情、测试面板）：先盖着载入画面，准备好后原地换图
  const SWAP = {};
  // 注意：本文件里 MAPS 是上面那张 45 间屋的名单（遮住了游戏的地图表 MAPS），当前地图对象一律用 world.map
  function swapNow(m, to) { if (world.mapName !== m || !INFO[m] || !TMAPS[m]._r646) return;
    const M = world.map, def = TMAPS[m]; if (!M || M.def !== def || (M.T && M.T._r646)) return;
    const I = INFO[m], T = buildTileMap(def); T._r646 = 1; CS = T.cs || TS; M.T = T; M.walk = [[0, 0], [T.mw, 0], [T.mw, T.mh], [0, T.mh]];
    const put = a => { if (!a) return; const [x, y] = I.near(a.x, a.y); a.x = x; a.y = y; };
    // 主角：是从出口进来的就用这个出口修过的落点，用的是这张图的出生点就换新出生点，其余就近挪到能站的地方
    if (to && world.player) { world.player.x = (to[0] + .5) * 64; world.player.y = (to[1] + .8) * 64; }
    for (const a of world.actors || []) { if (a.npc && typeof a.npc.c === 'number') { a.x = (a.npc.c + .5) * 64; a.y = (a.npc.r + .8) * 64; if (a.home) a.home = [a.x, a.y]; } else put(a); }
    try { world.chests = (def.chests || []).map(ch => ({ ...ch, opened: !!(S.flags && S.flags['chest_' + m + '_' + ch.c + '_' + ch.r]) })); } catch (e) {}
    try { const p = world.player; world.trail = []; for (let k = 0; k < 61; k++) world.trail.push([p.x, p.y, p.face]); } catch (e) {}
    world.path = null; world.walkTarget = null; }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) {
    const r = o.apply(this, arguments);
    try { if (MAPS.includes(name) && world.mapName === name) { if (INFO[name]) { const T = world.map && world.map.T; if (T) T._r646 = 1; }
      else if (pending(name)) { SWAP[name] = 1; const c = arguments[1], r = arguments[2], st0 = Array.isArray(TMAPS[name].start) ? TMAPS[name].start.slice() : null, cands = candsInto(name, c, r);
        prepOne(name).then(() => { SWAP[name] = 0; let to = null;
          try { if (cands.length && Array.isArray(cands[0].at)) to = cands[0].at; else if (st0 && Math.abs(st0[0] - c) < 1e-6 && Math.abs(st0[1] - r) < 1e-6 && Array.isArray(TMAPS[name].start)) to = TMAPS[name].start; } catch (e) {}
          swapNow(name, to); }); } } } catch (e) {}
    return r; })(tileSetMap);
  { const o = window.MAP_EXTRA_READY; window.MAP_EXTRA_READY = m => { let a = 1; try { a = o ? o(m) : 1; } catch (e) {} if (a == null) a = 1;
    if (SWAP[m] || (MAPS.includes(m) && TMAPS[m] && !INFO[m] && PR[m] && !PR[m].done)) return Math.min(a, .1);
    if (INFO[m] && world.mapName === m && world.map && world.map.T && !world.map.T._r646) { swapNow(m); if (!world.map.T._r646) return a; return Math.min(a, .2); }   // 准备好了但当前还是老格子：马上换
    return a; }; }
  // 12-10 查bug：27 间新室内（民宅、大户、花婆屋、菜园守夜房）没有书法题名图，每次进门 r163/<图>_light/_dark.webp 404 十二次（连重试）。
  // 题名地址只给真有的图：R479 新题字照旧；落到 R163 的，只有 r163/ 里真有这张图才去要，没有就当没题名（载入画面照旧用电脑字兜底）
  const R163 = new Set('hf_camp hf_valley lin_court lin_forest lin_guest_east lin_guest_west lin_guest_xue lin_manor lin_servants lin_service lin_study lin_teahouse lin_yi_room lingquan ly_cave ly_midnorth ly_ridge ly_valley m_cy_bedroom m_cy_council m_cy_gate m_cy_guest m_cy_guiying m_cy_kitchen m_cy_manor m_cy_north m_cy_study m_nw_creek m_nw_falls m_nw_glade m_nw_passage m_nw_spring m_nw_stones m_nw_temple m_xx_b1 m_xx_b2 m_yy_tiger m_yy_verge mijing qingzhu_bamboo qingzhu_court qingzhu_garden qingzhu_garden2 qingzhu_kitchen qingzhu_room_afu qingzhu_room_qinghe qingzhu_room_xiaotao qingzhu_servant_room qingzhu_stairs qingzhu_steward_room qingzhu_upper_pavilion qy_defense qy_escape qy_grocery qy_herb qy_house qy_inn qy_rescue qy_shelter qy_smith qy_tavern qy_tea qy_town qy_treasure r634_study r635_hall road seal_field tj_forbidden tj_front tj_hall tj_houshan tj_library tj_luoxing tj_market tj_room tj_scripture tj_shanmen tj_xiashan tj_yj_b tj_yj_c tj_yunjie wyt3_1 wyt3_2 wyt3_3 wyt3_4 wyt3_5 wyt3_A wyt3_B wyt4_1 wyt4_2 wyt4_3 wyt4_4 wyt4_5 wyt4_A wyt4_B wyt5_1 wyt5_2 wyt5_3 wyt5_4 wyt5_5 wyt5_A wyt5_B wyt6_1 wyt6_2 wyt6_3 wyt6_4 wyt6_5 wyt6_A wyt6_B xt_auction xt_auction_vip xt_city xt_manor xt_manor_hall xt_manor_recovery xt_manor_treasury xt_wanbao'.split(' '));
  const titleWrap = () => { const o = window.LOADING_TITLE_SRC; if (o && o.__r646) return;
    const f = (m, v) => { let s = null; try { s = o ? o(m, v) : 'r163/' + m + '_' + v + '.webp'; } catch (e) { s = null; }
      if (s && /^r163\//.test(s) && !R163.has(m)) return null; return s; };
    f.__r646 = 1; window.LOADING_TITLE_SRC = f; };
  if (document.readyState !== 'loading') setTimeout(titleWrap, 0); else document.addEventListener('DOMContentLoaded', titleWrap);
  setTimeout(titleWrap, 0);
  const ready = Promise.resolve();
  window.R646 = { MAPS, INFO, ready, ensure, apply, prep: prepOne, pending };
})();
