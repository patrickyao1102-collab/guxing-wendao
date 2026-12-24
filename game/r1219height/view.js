// R1219 · 全局「人物放大 × 镜头远近」两个总开关（作者 12-19：人物太小、建筑太大，可适当把人物放大、镜头拉远一点）
// 集中在这一处：
//   CHAR：所有地图上的人物（叶孤星、队友、NPC、路人、地图怪）统一放大倍数——只缩放显示，不换行走帧；影子、名字、头顶图标跟着走。
//   PER ：个别地图再额外乘的人物倍数（例：天剑集市新美术件比 11 月老集市大一圈，只在集市把人物再放大）。
//   CAM ：地图镜头缩放（<1 拉远，看到更大范围）。地图比屏幕小时自动限制，不露黑边（藏经阁二层这类本来就留暗边的图除外）。
// 碰撞、站位、寻路、出口判定都用世界坐标，不受影响。
// 网址覆盖（对比用）：?hchar=1.15&hcam=0.9&hper=tj_market:1.2 ；默认值改下面 DEFAULT / PER。
(() => {
  'use strict';
  if (window.HGT_VIEW || typeof VZ !== 'function' || typeof CZ !== 'function') return;
  const DEFAULT = { char: 1.12, cam: 1, nov: false };   // 作者 12-22 夜：「叶孤星的建模太小了，可以放大点」→ 所有图、所有人一起 ×1.12（叶孤星 109 → 122 像素，1280×720 下）
  // R1219 青竹比例基准（作者 12-19 17:08：「叶孤星的青竹小院，人物和建筑的比例是最完美的，拿这个为参照」）
  //   以青竹小院（qingzhu_court，倍数 1.0）里「叶孤星屏幕高 ÷ 居室门洞高 ≈ 0.86」为基准，逐图量门洞（门框优先）/ 屋檐 / 石灯 / 桌椅，
  //   算出让人物和建筑比例与青竹小院一致所需的人物倍数。实测见 _claude_tmp/智能体_1219/青竹比例基准/比例表.md。没列的图 = 1.0（已和青竹一致，差 ≤6% 不动）。
  //   对比原样：网址加 ?hper0=1（关掉这张表）。单图试别的值：?hper=tj_market:1.3
  const PER = {
    tj_market: 1.43,  // 12-23：全局放大 1.12 以后按 1.6 ÷ 1.12 算，人和摊子的比例和原来一样
                                                               // 集市：摊棚檐口 / 柜台 / 兵器架 / 新美术件比老集市大一圈（1.5 与 1.6 对比后取 1.6）
    tj_front: 1.2, tj_scripture: 1.2,                         // 演武广场（大殿门、石灯折中）、藏经阁外院（阁门）
    tj_library: 1.3, tj_forbidden: 1.1,                       // 藏经阁一层 / 二层
    tj_life_yard: 1.4, tj_life_hall: 1.3,                     // 膳堂外院（膳堂大门）、膳堂内堂
    tj_life_e1: 1.3, tj_life_e3: 1.3, tj_life_w1: 1.3, tj_life_w2: 1.3,   // 外门弟子院四间屋
    tj_room: 1.3,                                             // 叶孤星居室
    qingzhu_room_qinghe: 1.3, qingzhu_room_xiaotao: 1.3, qingzhu_room_afu: 1.3, qingzhu_kitchen: 1.3, qingzhu_steward_room: 1.3, qingzhu_garden2_watch_room: 1.3,   // 青竹各屋
    qy_herb: 1.2, qy_tea: 1.2, qy_smith: 1.2,                 // 青阳镇百草轩 / 茶馆 / 铁匠铺（= 11 月作者认可的屋内倍数）
  };
  // 「11 月比例」：R355（作者 11-17 定、11-18 逐张查过）的屋内人物倍数——12-02 R550 把所有地图统一成 .986，屋里的 1.1~1.3 被冲掉了。
  //   天剑大殿除外（作者 12-02：叶孤星在大殿里太大）。开：?hnov=1 或把 DEFAULT.nov 设 true。
  const NOV11 = {"qy_inn": 1.1, "qy_herb": 1.2, "qy_smith": 1.2, "qy_tea": 1.2, "qy_house": 1.2, "lin_manor": 1.2, "qy_tavern": 1.1, "qy_grocery": 1.2, "qy_treasure": 1.2, "tj_library": 1.2, "tj_forbidden": 1.2, "tj_room": 1.2, "qingzhu_steward_room": 1.2, "xt_manor_hall": 1.2, "xt_manor_recovery": 1.2, "xt_manor_treasury": 1.2, "xt_auction": 1.2, "xt_auction_vip": 1.2, "xt_wanbao": 1.2, "lin_guest_west": 1.2, "lin_guest_east": 1.2, "lin_guest_xue": 1.2, "lin_study": 1.2, "lin_yi_room": 1.2, "lin_service": 1.2, "lin_teahouse": 1.2, "lin_servants": 1.2, "m_cy_council": 1.2, "m_cy_study": 1.2, "m_cy_bedroom": 1.2, "m_cy_kitchen": 1.2, "m_cy_guest": 1.2, "m_cy_guiying": 1.2, "qingzhu_servant_room": 1.2, "qingzhu_garden2_watch_room": 1.2, "qy_yicui": 1.2, "qy_changle": 1.2, "qy_yicui_2f": 1.2, "qy_changle_2f": 1.2, "xt_inn_hall": 1.1, "xt_inn_room3": 1.2, "xt_wanbao_vip": 1.2, "xt_wanbao_store": 1.2, "xt_inn_corr": 1.2, "xt_teahouse": 1.1, "xt_inn_room1": 1.2, "xt_sect_hall": 1.2, "xt_sect_rest": 1.2, "xt_teahouse_2f": 1.1, "xt_home_zhou": 1.2, "xt_home_shen": 1.2, "xt_home_xu": 1.2, "xt_home_luo": 1.2, "xt_home_liang": 1.2, "qy_home_li": 1.2, "xt_home_liu": 1.2, "xt_home_feng": 1.2, "xt_home_qian": 1.2, "xt_home_he": 1.2, "qy_home_wang": 1.2, "xt_home_zheng": 1.2, "xt_home_song": 1.2, "qy_inn_room_a": 1.2, "qy_inn_room_b": 1.2, "qy_home_chen": 1.2, "qy_home_sun": 1.2, "qy_inn_s1": 1.2, "qy_inn_s2": 1.2, "qy_inn_s3": 1.2, "xt_inn_room2": 1.2, "xt_inn_room4": 1.2, "ml_yamen": 1.2, "ml_morgue": 1.2, "ml_jail": 1.2, "ml_archive": 1.2, "ml_secret": 1.2, "ml_cellar": 1.2, "ml_huapo": 1.2, "xt_danxia": 1.2, "dh_zheng": 1.3, "dh_zheng_in": 1.3, "dh_song": 1.3, "dh_song_in": 1.3, "dh_fang": 1.3, "dh_fang_in": 1.3, "dh_xie": 1.3, "dh_xie_in": 1.3, "dh_tang": 1.3, "dh_tang_in": 1.3, "dh_han": 1.3, "dh_han_in": 1.3, "qingzhu_room_qinghe": 1.2, "qingzhu_room_xiaotao": 1.2, "qingzhu_room_afu": 1.2, "qingzhu_kitchen": 1.2, "dx_mainroom": 1.15, "dx_kitchen": 1.15, "dx_east": 1.15};
  const q = new URLSearchParams(location.search);
  const num = (k, d) => { const v = parseFloat(q.get(k)); return v > 0.3 && v < 3 ? v : d; };
  const V = window.HGT_VIEW = { char: num('hchar', DEFAULT.char), cam: num('hcam', DEFAULT.cam), per: q.get('hper0') === '1' ? {} : Object.assign({}, PER) };
  if (q.get('hnov') === '1' || (DEFAULT.nov && q.get('hnov') !== '0')) for (const k in NOV11) V.per[k] = V.per[k] || NOV11[k];
  for (const kv of (q.get('hper') || '').split(',')) { const [k, v] = kv.split(':'); if (k && +v > 0.3 && +v < 3) V.per[k] = +v; }
  if (V.char === 1 && V.cam === 1 && !Object.keys(V.per).length) return;
  // 作者 12-19 23:54：屋里叶孤星（人物 ×1.3）比外面大太多、难看——屋内改成「镜头拉远（广角）」：人和屋子一起缩回，
  //   叶孤星屏幕上的大小和外面一样，人与家具的比例仍按青竹基准；四周空出来的地方留黑。关掉：?hroomcam=0
  const PCAM = {};
  if (q.get('hroomcam') !== '0') for (const k of ['tj_room', 'qingzhu_room_qinghe', 'qingzhu_room_xiaotao', 'qingzhu_room_afu', 'qingzhu_kitchen', 'qingzhu_steward_room', 'qingzhu_garden2_watch_room',
    'tj_life_e1', 'tj_life_e3', 'tj_life_w1', 'tj_life_w2', 'tj_life_hall', 'tj_library', 'qy_herb', 'qy_tea', 'qy_smith', 'tj_life_yard', 'tj_forbidden'])   // 12-23 补：膳堂外院、藏经阁二层漏在这张表外，叶孤星一进去就大 4 成 / 1 成
    if (V.per[k] > 1) { PCAM[k] = 1 / V.per[k]; try { if (typeof WIDE_OK === 'object') WIDE_OK[k] = 1; } catch (e) {} }
  // 作者 12-21：室外一律按后山（人物 ×1.0）的大小：原来靠「人物放大」对齐建筑比例的演武广场 / 藏经阁外院 / 集市，改成镜头拉远（同屋内广角的做法）——
  //   叶孤星屏幕上和后山一样大，建筑跟着缩回到同样的比例。关掉：?hout=0
  if (q.get('hout') !== '0') for (const k of ['tj_front', 'tj_scripture', 'tj_market']) if (V.per[k] > 1) { PCAM[k] = k === 'tj_market' ? 0.845 : 1 / V.per[k]; try { if (typeof WIDE_OK === 'object') WIDE_OK[k] = 1; } catch (e) {} }   // 集市自己的基础镜头更远（人物基础倍数 0.78），再加上 r91_market.js 里集市人物另有 ×1.2（12-21 漏算，叶孤星在集市比别处大两成），12-23 按 1.134 ÷ (0.782 × 1.43 × 1.2) 反推
  // 12-23：苍月城府里几间屋走的是老表（屋内 ×1.2），叶孤星进门就大一圈 → 同样改成镜头拉远，屏幕上和别处一样大
  if (q.get('hroomcam') !== '0') for (const k of ['m_cy_council', 'm_cy_study', 'm_cy_bedroom', 'm_cy_kitchen', 'm_cy_guest', 'm_cy_guiying']) { PCAM[k] = .986 / 1.2; try { if (typeof WIDE_OK === 'object') WIDE_OK[k] = 1; } catch (e) {} }
  // 作者 12-21：叶孤星卧室在手机上不要黑边——镜头至少铺满屏幕高度（人和屋子一起放大一点，比例不变），左右露出的地方用屋子本身的虚化底图垫上
  //   12-23 作者（女弟子房）：「缩的太小，两边都是黑的，适当扩大一点」；同天又问「厨房放大的话人也会变大，是不是不太好」→ 小屋最多放到铺满屏幕高度，
  //   而且人不许比外面大过两成（值 2 = 带这个上限）；还露出来的地方一律用屋子自己的虚化底图垫，不留死黑
  const FILLH = q.get('hroomfill') === '0' ? {} : { tj_room: 1 };
  if (q.get('hroomfill') !== '0') for (const k of ['tj_life_e1', 'tj_life_e3', 'tj_life_w1', 'tj_life_w2', 'qingzhu_room_qinghe', 'qingzhu_room_xiaotao', 'qingzhu_room_afu', 'qingzhu_kitchen', 'qingzhu_steward_room', 'qingzhu_garden2_watch_room', 'qy_herb', 'qy_tea', 'qy_smith', 'tj_library',
    'm_cy_council', 'm_cy_study', 'm_cy_bedroom', 'm_cy_kitchen', 'm_cy_guest', 'm_cy_guiying']) if (PCAM[k]) FILLH[k] = 2;
  V.pcam = PCAM; V.fillh = FILLH;
  const vz0 = VZ, cz0 = CZ;
  const camOf = () => { let m = null; try { m = world && world.mapName; } catch (e) {} let f = V.cam * (PCAM[m] || 1);
    if (FILLH[m]) { try { const T = world.map && world.map.T, b = vz0(); if (T && T.mh && b > 0) f = Math.max(f, Math.min((H / T.mh) / b, FILLH[m] === 2 ? 1.2 * PCAM[m] : 9)); } catch (e) {} }
    return f; };
  VZ = function () {
    const z = vz0.apply(this, arguments), f = camOf(); if (f === 1) return z;
    try {
      const m = world && world.map && world.mapName, T = world.map && world.map.T;
      let n = z * f;
      if (T && T.mw && !PCAM[m] && !(typeof WIDE_OK !== 'undefined' && WIDE_OK[m])) n = Math.max(n, W / T.mw, H / T.mh);   // 不露黑边（屋内广角例外，四周留黑）
      return n;
    } catch (e) { return z; }
  };
  CZ = function () {
    let m = null; try { m = world && world.mapName; } catch (e) {}
    return cz0.apply(this, arguments) * V.char * (V.per[m] || 1) * (camOf() === 1 ? 1 : VZ() / vz0());
  };
  // 放大的图里身体变宽：站位判定（脚底左右 ±16）按图倍数往外加宽一点（最多 +8），贴墙时身子不再压进墙柱 / 屋角。
  //   只在 PER > 1 的图生效；进图时先自检：加宽后要是把哪块原本连通的地方隔断了（窄过道），这张图就不加宽，绝不卡路。
  //   人已经站在墙边（进门 / 剧情摆位）时照旧判定，能自己走开。关掉：?hwall=0
  if (typeof canStand === 'function' && q.get('hwall') !== '0') {
    const cs0 = canStand;
    const dOf = () => { let m = null; try { m = world && world.mapName; } catch (e) {} const k = (V.per[m] || 1) - 1; return k > 0.05 ? Math.min(8, 16 * k) : 0; };
    function safe(T, d) {   // 加宽后连通性不变才用
      const C = T._hwC || (T._hwC = {}); if (d in C) return C[d];
      let ok = true;
      try {
        const st = T.mw > 2500 ? 8 : 4, nx = Math.floor(T.mw / st), ny = Math.floor(T.mh / st), N = nx * ny;
        const A = new Uint8Array(N), B = new Uint8Array(N);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * st, y = j * st; if (cs0(T, x, y)) { A[j * nx + i] = 1; if (cs0(T, x - d, y) && cs0(T, x + d, y)) B[j * nx + i] = 1; } }
        const lab = G => { const L = new Int32Array(N).fill(-1), sz = []; let c = 0; const q = []; for (let s = 0; s < N; s++) { if (!G[s] || L[s] >= 0) continue; L[s] = c; q.push(s); let n = 0; while (q.length) { const v = q.pop(); n++; const i = v % nx; for (const w of [i > 0 ? v - 1 : -1, i < nx - 1 ? v + 1 : -1, v - nx, v + nx]) if (w >= 0 && w < N && G[w] && L[w] < 0) { L[w] = c; q.push(w); } } sz.push(n); c++; } return [L, sz]; };
        const [LA, sa] = lab(A), [LB, sb] = lab(B), mp = {};
        for (let s = 0; s < N; s++) if (B[s] && sa[LA[s]] >= 30 && sb[LB[s]] >= 10) (mp[LA[s]] = mp[LA[s]] || new Set()).add(LB[s]);
        for (let a = 0; a < sa.length && ok; a++) if (sa[a] >= 30 && (!mp[a] || mp[a].size > 1)) ok = false;
      } catch (e) { ok = false; }
      C[d] = ok; return ok;
    }
    canStand = function (T, x, y) {
      if (!cs0(T, x, y)) return false;
      let d = dOf(); if (!d || !T) return true;
      if (!safe(T, d)) { d = d / 2; if (d < 2 || !safe(T, d)) return true; }   // 隔断了就减半再试，还不行就不加宽
      const wide = (px, py) => cs0(T, px - d, py) && cs0(T, px + d, py);
      if (wide(x, y)) return true;
      try { const p = world.player; if (p && T === world.map.T && !wide(p.x, p.y)) return true; } catch (e) {}
      return false;
    };
    if (typeof tileSetMap === 'function') { const ts0 = tileSetMap; tileSetMap = function () { const r = ts0.apply(this, arguments); try { const T = world.map && world.map.T; if (T) T._hwC = null; } catch (e) {} return r; }; }
    V.cs0 = cs0; V.wallSafe = safe; V.wallD = dOf;
  }
  // 头顶名字 / 任务「!」：人物按 CHAR × PER 放大时，名字字号保持原样（只跟着落到头顶）。
  //   名字循环里画布按 AZ() 放大，此时变换的横向倍数 = CZ()；只在这种情况下、只对名字（600 18px）和「!」（900 56px）反向缩回。
  V.extra = () => { let m = null; try { m = world && world.mapName; } catch (e) {} return V.char * (V.per[m] || 1); };
  if (typeof textOutline === 'function') {
    const to0 = textOutline;
    textOutline = function (t, x, y) {
      try {
        const k = V.extra(), f = ctx.font || '';
        if (k !== 1 && /^(600 18px|900 56px)/.test(f) && Math.abs(ctx.getTransform().a / ((typeof cv !== 'undefined' && cv.width) ? cv.width / W : 1) - CZ()) < 0.02) {
          ctx.save(); ctx.translate(x, y); ctx.scale(1 / k, 1 / k); ctx.translate(-x, -y);
          try { return to0.apply(this, arguments); } finally { ctx.restore(); }
        }
      } catch (e) {}
      return to0.apply(this, arguments);
    };
  }
})();
// 预览（只看效果，不改数据）：?hmkobj=0.7 把天剑集市的建筑 / 摊位 / 物件按各自脚底缩小，地面底图不动；碰撞不变。
(() => {
  const k = parseFloat(new URLSearchParams(location.search).get('hmkobj'));
  if (!(k > 0.3 && k < 1.5) || !window.R779Maps) return;
  const p0 = R779Maps.paint;
  R779Maps.paint = function (c, o, x = o.x, y = o.y, w = o.w, h = o.h) {
    if (world.mapName !== 'tj_market' || !o || o.flat || w > 1600) return p0.call(this, c, o, x, y, w, h);
    const foot = o.sy != null ? o.sy : y + h, cx = x + w / 2, nw = w * k, nh = h * k;
    return p0.call(this, c, o, cx - nw / 2, y + (foot - y) - (foot - y) * k, nw, nh);
  };
})();
// R910 验证补丁（12-20）：屋内广角后整间屋几乎一屏装下，镜头不再跟着人往下滚——叶孤星站在门口（屋子下沿）时，
//   一开对话，他正好被底部对话框盖住（tj_room 开场「一觉睡到日上三竿」那几句就是）。对话框开着时，若叶孤星脚底落进对话框区，
//   把镜头往下挪到他站在框上方（下面露出的是屋外留黑）；对话关了，地图更新照常把镜头拉回。剧情自己定镜头（world.camFocus）时不管。
//   对话期间地图更新（tileUpdate）不跑，所以挂在每帧都画的 S.overlay 上。
(() => {
  const V = window.HGT_VIEW; if (!V || !V.pcam || !Object.keys(V.pcam).length || typeof S === 'undefined' || !S.overlay) return;
  const mate = a => { for (const k in PARTY_DB) if (PARTY_DB[k].walk === a.key) return PARTY_DB[k].name; return ''; };
  let last = null, who = null;   // 一句话只认一次人
  const talker = p => { if (dialog === last) return who; last = dialog; const n = String(dialog.who || '').trim(), b = n.split('·')[0]; who = null; if (!n || b === '叶孤星') return null;
    for (const a of world.actors || []) { if (a === p || a.hidden || (a.alpha ?? 1) < .3) continue; const m = a.follower ? mate(a) : String((a.npc && a.npc.name) || a.label || ''); if (m && (m === n || m === b || m.split('·')[0] === b)) { who = a; break; } } return who; };
  S.overlay.push({ draw() {
    try {
      const p = world.player, c = world.cam;
      const T = world.map && world.map.T, z = VZ();
      if (!(p && c && !p.hidden && !world.camFocus && S.scene === drawMap && typeof dialog !== 'undefined' && dialog)) return;
      const room = V.pcam[world.mapName] || (T && world.map.def && world.map.def.indoor && T.mh * z < H * 1.5);   // 12-24：没登记的屋子（林府大厅、客栈、据点……）也一样挪
      let foot = room ? p.y : -1e9;
      // 12-25：开口的是身后跟着的同伴、或者站在他下边的人，正好整个在对话框底下 → 镜头也往下带一点，让说话的人露出来（室外不带出地图下沿）
      const sp = talker(p); if (sp && sp.y > p.y && (sp.y - p.y) * z < 230 && Math.abs(sp.x - p.x) * z < 560) foot = Math.max(foot, sp.y);
      let want = foot - (H - 236) / z;   // 脚底留在对话框（约 H-190 起）上方
      if (!room && T && T.mh) want = Math.min(want, T.mh - H / z);
      if (c.y < want - .5) c.y += Math.max(.5, (want - c.y) * .25);
    } catch (e) {}
  } });
})();

// 作者 12-21：卧室（FILLH）左右露出的黑边换成屋子底图的虚化版（先缩成小图再放大，等于模糊；一张图只做一次）
(() => {
  const V = window.HGT_VIEW; if (!V || !V.fillh || typeof tileDraw !== 'function') return;
  const C = {};
  function cover(m) {
    if (C[m]) return C[m];
    try {
      const r = window.R779Maps && R779Maps.get(), T = world.map && world.map.T;
      const src = r ? r.images[r.ground] : (typeof renderGround === 'function' && T ? renderGround(T, world.map.def) : null);
      if (!src || !((src.naturalWidth || src.width) > 8)) return null;   // 1 像素的绿色占位图不算（12-23：先糊了占位图，两边一直是绿的）
      const s = document.createElement('canvas'); s.width = 48; s.height = 27; const g = s.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(src, 0, 0, 48, 27);
      const o = document.createElement('canvas'); o.width = 480; o.height = 270; const h = o.getContext('2d'); h.imageSmoothingEnabled = true; h.imageSmoothingQuality = 'high'; h.drawImage(s, 0, 0, 480, 270);
      h.fillStyle = 'rgba(8,6,4,.5)'; h.fillRect(0, 0, 480, 270);
      if (src.__pv) return o;   // 小预览顶着时先用、不存，等真图到了再糊
      return (C[m] = o);
    } catch (e) { return null; }
  }
  const td0 = tileDraw;
  tileDraw = function () {
    let m = null; try { m = world.mapName; } catch (e) {}
    // 12-23 作者：「其余那种黑框多的都用这种做法」→ 凡是地图铺不满屏幕的图，都垫虚化底图
    let gap = !!V.fillh[m]; if (!gap) { try { const T = world.map && world.map.T, z = VZ(); gap = !!(T && T.mw && (T.mw * z < W - 2 || T.mh * z < H - 2)); } catch (e) {} }
    if (!gap) return td0.apply(this, arguments);
    const fr = ctx.fillRect; let once = true;
    ctx.fillRect = function (x, y, w, h) { if (once && x === 0 && y === 0 && w === W && h === H) { once = false; const c = cover(m); if (c) { ctx.drawImage(c, 0, 0, W, H); return; } } return fr.apply(this, arguments); };
    try { return td0.apply(this, arguments); } finally { ctx.fillRect = fr; }
  };
})();
