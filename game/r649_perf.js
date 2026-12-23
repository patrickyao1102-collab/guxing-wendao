// ================= R649 · 测试版：开局不再把全部地图的图一口气下完（第八章开局 3500 多张图、内存 4GB 崩溃）=================
// 查 bug 12-09：测试面板跳第八章（?part=ch8 / ch8dawn）开局一分钟内下了 3500 多张图，页面内存涨到 4GB 以上崩溃；手机内存更小。
// 原因：img_guard.js 的开局排队会在后台把「所有章节、所有地图」的图慢慢全下完；各地图模块图一到就切帧 / 抠图存成画布，常驻内存，越下越多。
// 现在：开局时由「只在某几张地图用的模块」（青阳镇各屋、玄天城、万妖塔、各段过场……，见下面 OWN 表）请求的图先不下，
//       进了它的地图才下（载入插画会等它们到齐，最多 20 秒）；
//       画面真的要画某张还没下的图、或者有人按名字要（r150 换图插队 / decode），照旧马上下。通用的界面、战斗、立绘等不受影响。
// 只进测试版（tools/build_release.py TEST_ONLY_JS）。本文件必须紧跟在 img_guard.js 后面加载。
// 另外：洛尘四大绝技特效不在进地图时预热（见下面 fxHook），开打时再预热；万妖塔首领特效（r566）、悬剑台开阵演出（r503）改为用到才下（在那两个文件里各改了一行）。
// 顺带：作者 12-09 查 bug 第 11 条——室内进门配乐缓冲最多等 4 秒（loading.js 读 LOAD_MUSIC_WAIT），超时先进图、曲子后台接着载；
//       第 13 条——测试面板「后山 · 林间」（seal_field，旧锁灵阵图，出口走不到）的传送按钮藏掉。
(function () {
  window.LOAD_MUSIC_WAIT = 4000;

  // ---------- 测试面板：藏掉「后山 · 林间」传送按钮 ----------
  { const hide = pan => { for (const b of pan.querySelectorAll('button[data-map="seal_field"]')) if (b.style.display !== 'none') b.style.display = 'none'; };
    const watch = pan => { hide(pan); new MutationObserver(() => hide(pan)).observe(pan, { childList: true, subtree: true }); };
    const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } });
    const p0 = document.getElementById('dbgPanel'); if (p0) watch(p0); else mo.observe(document.documentElement, { childList: true, subtree: true }); }

  const G = window.IMG_GUARD, desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (!G || !desc || !desc.set || !G.bump) return;
  const OFF = /[?&]r649=off\b/.test(location.search);   // 对比测试用：?r649=off 照旧全量预载
  // 脚本 → 用到它的地图（地图名；末尾带 * 的是前缀）。tools/gen_r649_table.py 生成后人工筛过：只收地图 / 过场专属的模块，界面、战斗通用的不收
  const OWN = /*OWN*/{"lin52_data.js":["lin_court","lin_guest_east","lin_guest_west","lin_guest_xue","lin_manor","lin_service","lin_study","lin_yi_room","qy_town"],"lin_r52.js":["lin_court","lin_guest_east","lin_guest_west","lin_guest_xue","lin_manor","lin_service","lin_study","lin_yi_room","qy_town"],"lin_r54.js":["lin_servants","lin_teahouse","qy_town","lin_guest_east","lin_guest_west","lin_guest_xue","tj_room","xt_wanbao"],"r104_linyi.js":["lin_forest","qy_town"],"r132_xiashan.js":["lin_forest","m_nw_creek","m_yy_tiger","qy_escape","qy_town","tj_front","tj_xiashan"],"r135_a.js":["tj_forbidden"],"r135_j2.js":["lin_court","lin_manor","qy_town"],"r136_lib.js":["tj_forbidden","tj_library","tj_scripture"],"r136_lib_data.js":["tj_library"],"r136_west.js":["qingzhu_*"],"r137_qz.js":["qingzhu_*"],"r143_songfeng.js":["tj_yunjie","tj_shanmen","tj_xiashan","tj_hall"],"r161_konghou.js":["tj_shanmen"],"r175g2_garden.js":["qingzhu_court","qingzhu_garden","qingzhu_garden2"],"r175g2_watch.js":["qingzhu_garden2","qingzhu_garden2_watch_room"],"r175g_garden.js":["qingzhu_*"],"r175h_fish.js":["qingzhu_upper_pavilion"],"r175h_houting.js":["qingzhu_upper_pavilion"],"r189_ch3.js":["m_yy_tiger","m_yy_verge","m_nw_*"],"r189_sq.js":["m_yy_tiger"],"r193_art.js":["qingzhu_upper_pavilion"],"r210_hfcine.js":["hf_camp"],"r212_qingyang.js":["m_cy_guest","m_cy_guiying","qy_changle","qy_inn","qy_smith","qy_tavern","qy_tea","qy_town","qy_treasure","qy_yicui"],"r213/patch.js":["qy_changle","qy_changle_2f","qy_town"],"r213/patch2.js":["qy_changle","qy_changle_2f","qy_town","qy_yicui","qy_yicui_2f"],"r213/rooms.js":["qy_changle","qy_changle_2f","qy_town","qy_yicui","qy_yicui_2f"],"r213_rooms.js":["qy_changle","qy_changle_2f","qy_town","qy_yicui","qy_yicui_2f","xt_inn_room3"],"r213_xuantian.js":["qy_town","xt_city","xt_inn_room1","xt_inn_room2","xt_inn_room3","xt_inn_room4"],"r214_case_inn.js":["m_cy_bedroom","qy_inn","xt_city","xt_inn_hall","xt_inn_room3"],"r215_case_wanbao.js":["qy_grocery","xt_auction_vip","xt_city","xt_wanbao","xt_wanbao_store","xt_wanbao_vip"],"r216_case_thirty.js":["xt_city","xt_dyeyard","xt_inn_hall","xt_manor_hall"],"r217/inn.js":["xt_city","xt_inn_corr","xt_inn_hall","xt_inn_room3","qy_tavern"],"r217_inn.js":["xt_city","xt_inn_corr","xt_inn_hall","xt_inn_room3","qy_tavern"],"r219/scenes.js":["xt_city","xt_dyeyard","xt_wanbao","xt_wanbao_store","xt_wanbao_vip"],"r219/vip.js":["xt_wanbao","xt_wanbao_vip"],"r219_scenes.js":["xt_city","xt_dyeyard","xt_wanbao","xt_wanbao_store","xt_wanbao_vip"],"r221_cine.js":["qy_changle","xt_wanbao_vip"],"r225_apply.js":["qy_changle","qy_changle_2f","qy_yicui"],"r228_ext.js":["qy_town","xt_city","xt_inn_*"],"r232_case_lamp.js":["qy_herb","qy_yicui","xt_city","xt_inn_corr","xt_inn_hall","xt_inn_room1","xt_inn_room3","xt_wanbao"],"r233/room1.js":["xt_inn_corr","xt_inn_room1"],"r236_hub.js":["xt_city"],"r238_teahouse.js":["xt_city","xt_teahouse"],"r239_sect.js":["xt_city","xt_sect_hall","xt_sect_rest"],"r246_teahouse2.js":["xt_teahouse","xt_teahouse_2f"],"r249_market.js":["tj_market"],"r250_room3.js":["xt_inn_room3"],"r252_sun.js":["xt_inn_room1","xt_inn_room3","xt_sect_rest"],"r254_2f.js":["xt_teahouse_2f"],"r256_npc8.js":["tj_market"],"r260/court.js":["xt_sect_hall","xt_sect_rest"],"r260_court.js":["xt_city","xt_sect_court","xt_sect_hall","xt_sect_rest"],"r260_xt_walls.js":["xt_city"],"r262_front.js":["qy_town","xt_city"],"r266_guests.js":["qy_inn"],"r269_inn.js":["qy_inn","qy_town"],"r272_stairs.js":["tj_market"],"r274_rest.js":["xt_sect_rest"],"r275_rooms.js":["qy_inn","qy_inn_room_a","qy_inn_room_b","xt_inn_room1","xt_inn_room2","xt_inn_room3","xt_inn_room4"],"r276_room1.js":["xt_inn_room1"],"r278_chain.js":["qy_home_chen","qy_home_li","qy_home_sun","qy_home_wang","qy_inn","qy_tavern","qy_town"],"r279_seated.js":["qy_inn"],"r280_stalls.js":["m_cy_gate","qy_town","xt_city"],"r282_ext.js":["qy_tavern","qy_town","xt_city"],"r291_inns.js":["qy_inn","qy_inn_s1","qy_inn_s2","qy_inn_s3","xt_inn_corr","xt_inn_room2","xt_inn_room3","xt_inn_room4","qy_inn_room_*"],"r293_yunlai.js":["qy_tavern","xt_city","xt_inn_corr","xt_inn_hall"],"r295_cast.js":["ml_jail","xt_city"],"r297_rooms.js":["ml_archive","ml_cellar","ml_huapo","ml_jail","ml_morgue","ml_secret","ml_yamen","qy_inn_s1","qy_inn_s2","qy_inn_s3","xt_city","xt_inn_room3"],"r300_tyl2f.js":["xt_teahouse","xt_teahouse_2f"],"r303_rooms.js":["ml_cellar","qy_tavern"],"r315_wanbao.js":["xt_wanbao_store"],"r316_libfire.js":["tj_forbidden","tj_library"],"r325_yunlai307.js":["xt_city","xt_inn_corr","xt_inn_hall"],"r326_recall.js":["qy_inn","qy_shelter","xt_city","xt_inn_corr","xt_wanbao_store","xt_wanbao_vip"],"r327_court.js":["ml_archive","ml_jail","ml_morgue","ml_yamen","xt_city"],"r329_dongxiang.js":["dx_east","dx_home","dx_home_old","qy_chehome_old","qy_herb","qy_shelter","qy_town","xt_city","xt_danxia","xt_teahouse"],"r333_yamen.js":["ml_yamen","xt_city"],"r334_dxpeach.js":["dx_east"],"r335_xtroad.js":["qy_town","xt_city","xt_road"],"r336_brothers.js":["qy_herb"],"r341_dx_memory.js":["qy_chehome_old"],"r343_hanfu.js":["dh_fang","dh_fang_in","dh_han","dh_han_in","qy_grocery","qy_town"],"r344_dxhome.js":["xt_city","xt_danxia","xt_inn_room1","xt_inn_room3","dx_*"],"r348_ayan_ext.js":["dx_home","xt_city","xt_home_liu","xt_home_shen"],"r349_chehome.js":["qy_chehome","qy_chehome_old","qy_herb","qy_town","xt_inn_room1","xt_inn_room3"],"r352_chehome_ext.js":["qy_chehome","qy_house","qy_town"],"r354_scaletest.js":["tj_room","scale_test_*"],"r357_memory.js":["qy_chehome_old"],"r364_tidy.js":["ml_morgue","xt_city"],"r365_dinner.js":["dx_home"],"r366_tavern.js":["qy_tavern"],"r367_shops.js":["xt_city"],"r371_shops.js":["xt_caifeng","xt_chengyi","xt_city","xt_danxia","xt_yanzhi"],"r388_wolf.js":["tj_luoxing"],"r392_luoxing.js":["tj_houshan","tj_luoxing"],"r396_hs12fix.js":["tj_houshan"],"r399_minis.js":["lin_forest","tj_xiashan"],"r423_westcourt.js":["qingzhu_court"],"r424_maze.js":["qingzhu_upper_pavilion","wyt*"],"r427_towerside.js":["wyt*"],"r428_towermusic.js":["wyt*"],"r430_towerextra.js":["wyt*"],"r443_f1zones.js":["qingzhu_upper_pavilion","wyt*"],"r458_teaser.js":["wyt*"],"r461_towerfx.js":["wyt*"],"r469_floors.js":["qingzhu_upper_pavilion","wyt*"],"r471_atmos.js":["wyt*"],"r472_wasteland.js":["qingzhu_upper_pavilion","wyt*"],"r473_bossstage.js":["wyt*"],"r473_inner.js":["wyt*"],"r474_neiyuan.js":["wyt*"],"r481_toweraudio.js":["wyt*"],"r492_f1polish.js":["wyt*"],"r494_f1detail.js":["wyt*"],"r495_f1life.js":["wyt*"],"r496_lost.js":["wyt*"],"r497_mapmobs.js":["wyt*"],"r502_towergate.js":["qingzhu_upper_pavilion","tj_front"],"r503_gatecine.js":["tj_front","wyt*"],"r507_elders.js":["tj_front","tj_hall"],"r511_towerlog.js":["tj_front","wyt*"],"r522_jiansui.js":["wyt*"],"r524_towertitle.js":["wyt*"],"r525_f1lamps.js":["wyt*"],"r533_jhpose.js":["wyt_f1"],"r539_corr.js":["xt_inn_corr"],"r544_yunjing.js":["tj_houshan","tj_luoxing","tj_yj_b","tj_yj_c"],"r54_data.js":["lin_guest_east","lin_guest_west","lin_guest_xue","lin_servants","lin_teahouse","qy_town","tj_room","xt_wanbao"],"r554_f1fix.js":["wyt*"],"r555_portal.js":["wyt*"],"r566_fx.js":["wyt*"],"r58b_qz.js":["qingzhu_court"],"r599_towerrun.js":["wyt*"],"r599b_towerart.js":["wyt*"],"r60_data.js":["tj_front"],"r60_market.js":["tj_front","tj_market"],"r622w_coat.js":["wyt*"],"r623_elder.js":["m_xx_b2"],"r626_misc.js":["m_cy_north"],"r627_floor.js":["wyt*"],"r627_mobs.js":["wyt*"],"r631_jiao.js":["wyt*"],"r632_anim.js":["wyt*"],"r634_study.js":["r634_study"],"r635_hall.js":["r634_study","r635_hall"],"r66_npc.js":["qy_town","tj_market","xt_city"],"r90_court.js":["qingzhu_court","tj_front","tj_hall","tj_scripture"],"r90_fish.js":["qingzhu_court"],"r90_pavilion.js":["qingzhu_upper_pavilion"],"r91_market.js":["tj_market"],"r93_pillars.js":["tj_market"]}/*END*/;
  // 12-11 查bug：r320_portraits.js（守林老人、卖花姑娘、王铁匠、货郎等 16 人的对话立绘）原来在上表里只算 qy_herb / xt_danxia 两张图的，
  //   到幽影林、玄天城街上和他们说话时立绘还没下（对话框只按名字取已经下好的图，不会去催），一直不显示 → 从表里拿掉，开局照常下。
  // 12-11 第九章：lin_r54.js 的图集里还有五间屋子的茶席（林府三间客房、叶孤星居室 tj_room、玄天城万宝楼），原来只登记了茶坊三张图 →
  //   直接进叶孤星居室（第九章夜里那场戏）茶席那张图一直不下，载入画面一直不收、对话点不动。补上这五张图。
  // 这些脚本不光开局，平时在别的图上「提前预载」的图也先不下（万妖塔专属的：在塔外顺手预载的；R143：一进演武广场就预载下山三图）
  //   正在打仗时不算（测试面板「首领测试」在塔外直接打塔里的首领，要马上下）
  const inBattle = () => { try { return typeof battle !== 'undefined' && !!battle; } catch (e) { return false; } };
  const ANYTIME = f => !inBattle() && (f === 'r143_songfeng.js' || !!(OWN[f] && OWN[f].every(x => x.startsWith('wyt'))));
  // 开局以后每张新图都要看一眼调用栈：每秒最多看 120 次，超过就放行（防止有逐帧换 src 的动画拖慢）
  let rlT = 0, rlN = 0; const ANYN = () => { const t = performance.now(); if (t - rlT > 1000) { rlT = t; rlN = 0; } return ++rlN <= 120; };
  const STAT = /[?&]r649stat\b/.test(location.search);   // 测试用：记每个脚本开局请求的图解码后多大
  const R = window.R649 = { own: {}, px: {}, held: 0, rel: 0, maps: {}, off: OFF };
  // 「开局」= 页面脚本还在一个个执行（各模块初始化时登记自己的图），到 load 事件后 1 秒为止；也包括 img_guard 的开局排队阶段。
  //   测试面板跳章节（?part=）时 img_guard 的开局阶段两秒就结束了，后面几百个脚本请求的图会全部马上下，所以不能只看 G.boot。
  let loadedAt = 0; window.addEventListener('load', () => { loadedAt = performance.now(); });
  const EARLY = () => G.boot || !loadedAt || performance.now() - loadedAt < 1000;
  const HOLD = [];   // 暂缓下的图（img_guard 认 __q：getter 返回原地址，drawImage 碰到就插队）
  const BY = {};     // 脚本名 → 它暂缓的图
  const match = (f, m) => { const L = OWN[f]; if (!L || !m) return false; for (const x of L) if (x.endsWith('*') ? m.startsWith(x.slice(0, -1)) : x === m) return true; return false; };
  const SKIP = /^(r649_perf|img_guard|part_gate|r147_cxfx_tiles)\.js$/;
  function ownerOf() {
    const L = Error.stackTraceLimit; Error.stackTraceLimit = 30; const s = new Error().stack || ''; Error.stackTraceLimit = L;
    const ls = s.split('\n');
    for (let i = 1; i < ls.length; i++) { const l = ls[i];
      if (/at (?:[\w$]+\.)?set(?: \[as src\])? \(/.test(l)) continue;   // 各模块包的 src 设置器
      const m = /\/([\w.-]+\.(?:js|html))(?:\?[^:)]*)?:\d+:\d+\)?\s*$/.exec(l); if (!m) continue;
      if (SKIP.test(m[1])) continue; if (STAT && m[1] === 'index.html') { const k = /:(\d+):\d+\)?\s*$/.exec(l); let nx = ''; for (let j = i + 1; j < ls.length && !nx; j++) { const q = /\/([\w.-]+\.js)(?:\?[^:)]*)?:\d+:\d+\)?\s*$/.exec(ls[j]); if (q && !SKIP.test(q[1])) nx = q[1]; } return 'index.html:' + (k ? k[1] : '?') + (nx ? '<' + nx : ''); } return m[1]; }
    return '-'; }
  const curMap = () => { try { return typeof world !== 'undefined' && world.mapName || ''; } catch (e) { return ''; } };
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) {
      if (STAT && !EARLY() && !this.__r649s && !/^(data:|blob:)/.test(String(v))) { this.__r649s = 1; const f = '+' + ownerOf(), im = this; R.own[f] = (R.own[f] || 0) + 1; im.addEventListener('load', () => { R.px[f] = (R.px[f] || 0) + im.naturalWidth * im.naturalHeight; }, { once: true }); }
      const early = EARLY();
      if (!OFF && !this.__r649 && (early || ANYN())) {
        const s = String(v);
        if (!/^(data:|blob:)/.test(s)) { const f = ownerOf(); if (early) R.own[f] = (R.own[f] || 0) + 1;
          if (STAT) { const im = this; im.addEventListener('load', () => { R.px[f] = (R.px[f] || 0) + im.naturalWidth * im.naturalHeight; }, { once: true }); }
          // 大亭冷读时铸剑师已在画面内，只放行他本次请求的那张贴图。
          if (s!=='r156/spirit_swordsmith.webp' && OWN[f] && (early || ANYTIME(f)) && !match(f, curMap())) {
            if (this.__q) { const i = this.__q.indexOf(this); if (i >= 0) this.__q.splice(i, 1); }
            this.__r649 = f; this.__q = HOLD; this.__qv = s; HOLD.push(this); (BY[f] = BY[f] || []).push(this); R.held++; return; } }
      }
      return desc.set.call(this, v);
    },
  });
  const BUMP = G.bump;
  const release = im => { if (im.__q !== HOLD) return false; R.rel++; BUMP(im); return true; };
  // 模块自己开局时顺手 bump 的（比如 r430 一设地址就插队）：开局阶段不算数；之后谁要都马上给
  G.bump = im => { if (im && im.__q === HOLD && EARLY()) return; return BUMP(im); };
  // r150 换图按名字插队 / 各模块 bumpMatch：暂缓的图也一起找
  const BM = G.bumpMatch; G.bumpMatch = toks => { let n = BM(toks); if (toks && toks.length) for (let i = HOLD.length - 1; i >= 0; i--) { const im = HOLD[i]; if (toks.some(t => im.__qv.includes(t)) && release(im)) n++; } return n; };
  // 有人 decode() 一张暂缓的图：开局以后就是真要用了 → 马上下
  const DEC = HTMLImageElement.prototype.decode;
  HTMLImageElement.prototype.decode = function () { if (this.__q === HOLD && !EARLY()) release(this); return DEC.call(this); };

  // ---------- 进图：放行这张图的模块的图；载入插画等它们到齐（最多 20 秒）----------
  const W = {};   // 地图名 → { list, t0 }
  function openMap(m) {
    if (!m) return null;
    const w = W[m] || (W[m] = { list: [], t0: performance.now() });
    // 每次都扫一遍：后来才暂缓的（比如在别的图上又预载了一批）进这张图时也要放行
    let n = 0; for (const f in BY) if (match(f, m)) for (const im of BY[f]) if (im.__q === HOLD) { release(im); w.list.push(im); n++; }
    if (n && performance.now() - w.t0 > 20000) w.t0 = performance.now();   // 隔了一阵又放行了新的：重新给 20 秒
    if (n) {
      for (const f in BY) if (match(f,m)) BY[f] = BY[f].filter(im => im.__q === HOLD);
      R.maps[m] = (R.maps[m] || 0) + n;
    }
    if (w.list.length) w.list = w.list.filter(im => !im.complete || im.__q);
    return w; }
  const fracOf = m => { const w = openMap(m); if (!w || !w.list.length) return 1; if (performance.now() - w.t0 > 20000) return 1;
    let ok = 0; for (const im of w.list) if (im.complete && !im.__q) ok++; return ok / w.list.length; };
  const hook = () => { const o = window.MAP_EXTRA_READY; if (o && o.__r649) return;
    window.MAP_EXTRA_READY = m => { let a = 1; try { a = o ? o(m) : 1; } catch (e) {} if (a == null) a = 1; if (OFF) return a; return Math.min(a, fracOf(m)); };
    window.MAP_EXTRA_READY.__r649 = 1; };
  // 洛尘四大绝技（光明 / 黑暗 / 日月 / 时空）的特效预热：fx_prewarm.js 原来一进地图就在载入画面里做完，四个加起来要 1.5GB 以上内存，
  //   第八章开局（队里有洛尘）就是在这一步把页面撑爆的。改成：进地图不预热这四个，开打时照旧先在战斗载入画面里预热（作者 11-08「技能必须加载完才进战斗」不变）。
  const LC_FX = new Set(['gm', 'ha', 'ry', 'sk']);
  const fxHook = () => { const F = window.FXW; if (!F || !F.needed || F.needed.__r649) return; const o = F.needed;
    F.needed = function (members) { const ks = o.apply(this, arguments); if (OFF) return ks; let inBattle = false; try { inBattle = typeof battle !== 'undefined' && !!battle; } catch (e) {} return inBattle ? ks : ks.filter(k => !LC_FX.has(k)); };
    F.needed.__r649 = 1; };
  // 套的时机：r162 是直接赋值 MAP_EXTRA_READY 的（不是包一层），要等它有了再套；以后别的模块都是包在外面，不影响。
  //   不能等 load 事件——测试面板跳章节时，地图可能比 load 事件先载好，fx_prewarm 也会先开始预热。
  { let hooked = false; const iv = setInterval(() => { if (!hooked && window.MAP_EXTRA_READY) { hook(); hooked = true; } if (window.FXW) fxHook();
      if (hooked && window.FXW && window.FXW.needed && window.FXW.needed.__r649) clearInterval(iv); }, 30); }
  // 每 300ms 看一眼当前地图（剧情里直接 tileSetMap 进图、载入画面没问到时也能放行）
  setInterval(() => { if (!OFF) openMap(curMap()); }, 300);
  // 作者 11-08「宁可载入久一点也要准备好」：不再顺手预载相邻地图（那样走几步又把半个镇子的图全下回来），进哪张图下哪张图的
  R.pending = () => HOLD.length;
  R.byOwner = () => Object.fromEntries(Object.entries(BY).map(([f, L]) => [f, L.filter(im => im.__q === HOLD).length + '/' + L.length]));
})();
