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
  const V = '?v=3';   // R652：props.json / mask.png / 新立件更新过（坐客、正厅侧门、内室家具、民宅夜景），换版号让手机重新下
  const night = () => { try { return window.TOD ? TOD() === 'night' : false; } catch (e) { return false; } };
  const load = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  // 调查物件名（spot）→ 游戏里调查点可能的叫法
  const ALIAS = { '灶台': ['灶台', '土灶'], '供案': ['供案与中堂', '供案'], '床': ['架子床', '床', '床榻'], '针线桌': ['针线桌'], '博古架': ['博古架'], '条案': ['条案'], '八仙桌': ['八仙桌'], '书案': ['书案'], '绣架': ['绣架'], '琴桌': ['琴桌'] };
  // 大户正厅 → 内室的门：新正厅只在下边正中开门，内室门挪到侧墙边（x,y 像素，见 DOOR_IN）；内室的回门挪到下边正中
  const DOOR_IN = { dh_zheng: { to: 'dh_zheng_in', x: 22, y: 520 }, dh_tang: { to: 'dh_tang_in', x: 22, y: 460 }, dh_song: { to: 'dh_song_in', x: 22, y: 640 }, dh_fang: { to: 'dh_fang_in', x: 22, y: 560 }, dh_han: { to: 'dh_han_in', x: 22, y: 560 }, dh_xie: { to: 'dh_xie_in', x: 22, y: 470 } };
  // 老图里画死在 baked 里的人物（林雪站在静养房、大户内室夫人坐着做针线/抚琴），换图后补回：
  // 林雪站回茶几边；夫人坐到绣架 / 琴桌后面（人在桌后，桌子挡住下半身），她的说话点挪到该件前方
  const EXTRA = { lin_guest_xue: [{ f: '_chars/linxue.webp', x: 720, y: 445, w: 80, h: 120, sy: 565 }] };
  const WIFE = /夫人$|小姐$/;
  const INFO = {};
  async function prep(m) {
    const d = TMAPS[m]; if (!d || !d.baked) return;
    const base = 'r646/' + m + '/';
    let J; try { J = await (await fetch(base + 'props.json' + V)).json(); } catch (e) { return; }
    if (Array.isArray(J)) J = { props: J };
    const mk = await load(base + 'mask.png' + V); if (!mk) return;
    const W = J.w || mk.width, H = J.h || mk.height, P = J.props;
    const objs = [];
    P.forEach((p, i) => { const k = 'r646_' + m + '_' + i;
      objs.push({ id: k, uid: k, bk: true, img: k, x: p.x, y: p.y, w: p.w, h: p.h, sy: p.wall ? -5e8 + p.foot_y : p.foot_y, flat: !!(p.flat || p.wall), flip: false, r646: 1 }); });
    const EX = (EXTRA[m] || []).slice();
    if (/^dh_.*_in$/.test(m)) { const q = P.find(p => p.spot === '绣架' || p.spot === '琴桌');
      const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hx = hc.getContext('2d'); hx.drawImage(mk, 0, 0, W, H);
      const hit = (x, y) => { try { const d0 = hx.getImageData(Math.round(x) - 14, Math.round(y) - 4, 28, 10).data; for (let i = 0; i < d0.length; i += 4) if (d0[i] < 128) return true; return false; } catch (e) { return true; } };
      if (q) {
      // 坐在桌子一头（看得见人）；右头靠墙就坐左头
      const fy = q.foot_y - 6, cx0 = q.x + q.w + 20 < W - 40 && !hit(q.x + q.w + 20, fy) ? q.x + q.w + 20 : q.x - 20;
      EX.push({ f: '_chars/wife_stool.webp', x: cx0 - 15, y: fy - 22, w: 30, h: 30, sy: fy - 1 }, { f: '_chars/wife.webp', x: cx0 - 19, y: fy - 84, w: 38, h: 90, sy: fy, wife: q }); } hc.width = hc.height = 0; }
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
    // NPC / 调查点 / 宝箱落进家具：挪到最近的空地
    // 大户内室新图里没有梳妆台：那个调查点关掉（不然和夫人的说话点叠在一起）
    if (/^dh_.*_in$/.test(m)) for (const n of d.npcs || []) if (n.hidden && n.name === '梳妆台' && !used.has(n)) { const v = P.find(p => /vanity|dress/.test(p.name || ''));
      if (v) { const [x, y] = near(v.x + v.w / 2, v.foot_y + 14); [n.c, n.r] = toCR(x, y); } else n.cond = () => false; used.add(n); }
    // 贴着地图边角（x<64 / y<64）的是故意停在台下的人（比如松伯不在屋时），不挪
    for (const n of d.npcs || []) { if (typeof n.c !== 'number' || used.has(n)) continue; const [X0, Y0] = toXY(n.c, n.r); if (X0 < 64 || Y0 < 64) continue; const [x, y] = near(X0, Y0); [n.c, n.r] = toCR(x, y); }
    for (const n of d.chests || []) { if (typeof n.c !== 'number') continue; const [x, y] = near(...toXY(n.c, n.r)); [n.c, n.r] = toCR(x, y); }
    if (Array.isArray(d.start)) { const mv = (d.exits || []).find(e => e._r646moved); const [x, y] = mv ? near((mv.x + mv.w / 2) * cs, mv.y * cs - 70) : near(...toXY(d.start[0], d.start[1])); d.start = toCR(x, y); }
    INFO[m] = { n: P.length, EX, night: !!J.night, P, sets: {}, near, free, W, H, cs };
  }
  // 别的图进来的落点：要能站，且靠着本图通回去的那个出口
  function fixArrivals() {
    for (const src of Object.keys(TMAPS)) { const s = TMAPS[src]; if (!s) continue;
      for (const e of [].concat(s.exits || [], s.doors || [])) { const m = e.to, I = INFO[m]; if (!I || !Array.isArray(e.at)) continue;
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
  function ensure(m, s) { const I = INFO[m]; if (I.sets[s]) return I.sets[s].p; const base = 'r646/' + m + '/', sfx = s === 'n' ? '_n' : '';
    const st = I.sets[s] = { ok: false }; st.p = Promise.all([load(base + 'ground' + sfx + '.webp' + V), load(base + 'light' + sfx + '.webp' + V), ...I.P.map(p => load(base + (s === 'n' && p.nfile ? p.nfile : p.file) + V)), ...I.EX.map(e => load('r646/' + e.f + V))])
      .then(a => { st.g = a[0]; st.l = a[1]; st.ims = a.slice(2, 2 + I.n); st.ex = a.slice(2 + I.n); st.ok = true; }); return st.p; }
  const BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 1;
  function apply(m, s) { const I = INFO[m], st = I.sets[s]; if (!st || !st.ok) return; if (I.cur === s) return; I.cur = s;
    if (st.g) IMG['r646g_' + m] = st.g; IMG['r646l_' + m] = st.l || BLANK; st.ims.forEach((im, i) => { IMG['r646_' + m + '_' + i] = im || BLANK; }); st.ex.forEach((im, j) => { IMG['r646x_' + m + '_' + j] = im || BLANK; }); }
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
  const ready = MAPS.reduce((pr, m) => pr.then(() => prep(m).catch(e => console.warn('R646', m, e))), Promise.resolve()).then(fixArrivals);
  window.R646 = { MAPS, INFO, ready, ensure, apply };
})();
