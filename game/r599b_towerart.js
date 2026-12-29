// ================= R599b · 万妖塔通跑接的 Codex 素材（12-04，后台助手 maze；只进测试版）=================
// ① R603 陆不归的塔下地摊：二层烽火台救过陆不归（R427 的 T7().lu）以后，塔下荒原法坛东侧多一个地摊。
//    陆不归盘腿坐在摊后（16 帧循环），地摊静物 + 竹竿木牌（8 帧轻晃）。点他：买丹药（比外头贵两成）、卖塔里的药材材料、打听上一层的传闻。
//    塔下荒原人物整体缩到 0.7（r472 的 CHAR_SCALE），摊子和人一起按 0.7 画。
(function () {
  if (typeof TMAPS === 'undefined' || typeof drawBaked !== 'function' || typeof tileSetMap !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const IM = {}; const pic = (src) => { let o = IM[src]; if (!o) { o = IM[src] = new Image(); o.src = src; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };

  // ---------------- ① 陆不归地摊（R603） ----------------
  const LU = {
    map: 'wyt_base',
    at: [1650, 2930],          // 木箱底边中点（世界坐标）＝锚点；法坛在 1316,2876 一带，摆在法坛东侧（不在左下角）
    k: .7,                     // 跟荒原人物一样缩（r472 CHAR_SCALE）
    // R603 说明.md：交付是两倍画，游戏一倍尺寸；以木箱底边中点为锚，三层左上偏移 人物 (−80,−152)、地摊 (−120,−61.5)、木牌 (65,−53.5)
    idle: { src: 'r599/lu/lu_stall_idle_16f.webp?v=1', n: 16, fw: 320, fh: 320, w: 160, h: 160, ms: 135, ox: -80, oy: -152 },
    stall: { src: 'r599/lu/stall.webp?v=1', w: 240, h: 150, ox: -120, oy: -61.5 },
    sign: { src: 'r599/lu/stall_sign_8f.webp?v=1', n: 8, fw: 96, fh: 160, w: 48, h: 80, ms: 220, ox: 65, oy: -53.5 }
  };
  const met = () => { try { return !!(window.R427 && R427.T7 && R427.T7().lu); } catch (e) { return false; } };
  const cleared = n => { try { return !!(window.TOWER_STORY && TOWER_STORY.cleared(n)) || !!F()['tw_clear_' + n]; } catch (e) { return false; } };
  const L = async arr => { for (const [w, t] of arr) await say(w, t); };
  const TX = {
    first: [['陆不归', '哟，兄台！又见面了。'], ['叶孤星', '陆前辈怎么在这儿摆起摊来了？'],
      ['陆不归', '塔里摸出来的东西，在塔下最好卖——进塔的人，谁不缺几颗丹药？童叟无欺，就是比外面贵那么一点点。'],
      ['星旋', '一点点？两成。']],
    hi: [['陆不归', '兄台，又来照顾生意了？']],
    bye: [['陆不归', '慢走！缺什么再来，塔下就我这一家。']],
    // 打听：按镇到第几层挑一句（人间口吻的小道消息，星旋的正式介绍照旧）
    rumor: () => cleared(4) ? [['陆不归', '再往上我也没去过。听人说五层那座城是活的——走路轻点，别把它吵醒了。']]
      : cleared(3) ? [['陆不归', '四层那些炉子烧了几百年，都是一个宗门留下的。听说那宗门后来一夜之间连灰都没剩……兄台进去，炉里的东西可别乱碰。']]
      : cleared(2) ? [['陆不归', '三层底下全是水。我在门口探了个头，水里的夜明珠一颗颗排着，像在给谁照路——可那条路上，一个人也没有。']]
      : [['陆不归', '城楼上那位将军，我远远看过一眼：戟都断了，人还站得笔直。' + (window.R1020_SHORT ? '' : '兄台要上去，先把三道铁闸的绞盘都转开——') + '他一个人在上头守了八百年，不肯下来。']] };
  const GOODS = [['p_small', 1.2], ['p_big', 1.2], ['p_mp', 1.2]];
  const SELLCAT = new Set(['材料', '药材']);
  async function buy() { for (;;) { const h = S.hero, list = GOODS.filter(([id]) => ITEM_DB[id]).map(([id, k]) => [id, Math.round(ITEM_DB[id].price * k)]);
      const opts = list.map(([id, p]) => ITEM_DB[id].name + '　' + p + ' 灵石'); opts.push('不买了');
      try { toast('身上灵石：' + h.gold, 1600); } catch (e) {}
      const i = await choose('陆不归的地摊（灵石 ' + h.gold + '）', opts); if (i < 0 || i >= list.length) return;
      const [id, p] = list[i]; if (h.gold < p) { await say('陆不归', '哎，兄台，钱不够可不赊账。'); continue; }
      h.gold -= p; addItem(id, 1); try { playSnd('ui_confirm'); } catch (e) {} try { toast('买下了 ' + ITEM_DB[id].name + '（剩 ' + h.gold + ' 灵石）', 1600); } catch (e) {} } }
  async function sell() { for (;;) { const h = S.hero, ids = Object.keys(h.bag || {}).filter(id => h.bag[id] > 0 && ITEM_DB[id] && ITEM_DB[id].sell > 0 && SELLCAT.has(ITEM_DB[id].cat)).slice(0, 7);
      if (!ids.length) { await say('陆不归', '兄台身上没什么我收的了。药材、炼器的料子，有了再拿来。'); return; }
      const opts = ids.map(id => ITEM_DB[id].name + ' ×' + h.bag[id] + '　每件 ' + ITEM_DB[id].sell + ' 灵石'); opts.push('不卖了');
      const i = await choose('卖给陆不归（整样卖）', opts); if (i < 0 || i >= ids.length) return;
      const id = ids[i], n = h.bag[id], g = n * ITEM_DB[id].sell; delete h.bag[id]; h.gold += g; try { playSnd('ui_confirm'); } catch (e) {} try { toast('卖了 ' + ITEM_DB[id].name + ' ×' + n + '，得灵石 ' + g, 1800); } catch (e) {} } }
  let BUSY = false;
  async function talk() { if (BUSY) return true; BUSY = true; world.locked = true;
    try { const f = F(); if (!f.r599_lu_met) { f.r599_lu_met = 1; await L(TX.first); } else await L(TX.hi);
      for (;;) { const i = await choose('陆不归', ['买丹药', '卖药材、料子', '打听消息', '走了']);
        if (i === 0) await buy(); else if (i === 1) await sell(); else if (i === 2) await L(TX.rumor()); else { await L(TX.bye); break; } }
    } catch (e) { console.warn('R599b lu', e); } finally { BUSY = false; world.locked = false; } return true; }
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  function build() { const def = TMAPS[LU.map]; if (!def || !def.baked) return; const B = def.baked;
    B.objs = (B.objs || []).filter(o => o.id !== 'r599_lu'); def.npcs = (def.npcs || []).filter(n => !n.r599lu);
    if (!met()) return;
    const k = LU.k, [x, y] = LU.at;
    B.objs.push({ id: 'r599_lu', uid: 'r599_lu', img: B.ground, x: x - 125 * k, y: y - 160 * k, w: 250 * k, h: 175 * k, sy: y, flat: false, flip: false, noBlock: true, noPre: true });
    const [c, r] = P(x, y + 24); def.npcs.push({ key: 'none', c, r, name: '陆不归', hidden: true, h: 110, wander: false, r599lu: 1, talk }); }
  // 挡脚：摊子那一小块不能穿过去（进图后在碰撞格上补）
  function block() { try { if (world.mapName !== LU.map || !met()) return; const T = world.map.T, CSZ = 40, k = LU.k, [x, y] = LU.at, hw = 110 * k;
      for (let rr = Math.floor((y - 60 * k) / CSZ); rr <= Math.floor((y - 6) / CSZ); rr++) for (let cc = Math.floor((x - hw) / CSZ); cc <= Math.floor((x + hw) / CSZ); cc++) if (T.block[rr]) T.block[rr][cc] = 1; } catch (e) {} }
  tileSetMap = (orig => function (m) { if (m === LU.map) { try { build(); } catch (e) { console.warn('R599b lu build', e); } } const r = orig.apply(this, arguments); if (m === LU.map) block(); return r; })(tileSetMap);
  const frameAt = (A, t) => { const f = t * 1000 / A.ms; return [Math.floor(f) % A.n, f - Math.floor(f)]; };
  function strip(A, im, i, u, x, y, k) { const w = A.w * k, h = A.h * k, j = (i + 1) % A.n; ctx.drawImage(im, i * A.fw, 0, A.fw, A.fh, x, y, w, h); if (u > .55) { ctx.save(); ctx.globalAlpha *= (u - .55) / .45; ctx.drawImage(im, j * A.fw, 0, A.fw, A.fh, x, y, w, h); ctx.restore(); } }   // 后半拍淡入下一帧：平滑、不糊
  drawBaked = (orig => function (o, now) { if (!o || o.id !== 'r599_lu') return orig.apply(this, arguments);
    try { const t = performance.now() / 1000, k = LU.k, [x, y] = LU.at;
      const pi = pic(LU.idle.src), st = pic(LU.stall.src), sg = pic(LU.sign.src);
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x, y - 2, 92 * k, 16 * k, 0, 0, 7); ctx.fill(); ctx.restore();
      if (pi) { const [i, u] = frameAt(LU.idle, t); strip(LU.idle, pi, i, u, x + LU.idle.ox * k, y + LU.idle.oy * k, k); }
      if (st) ctx.drawImage(st, x + LU.stall.ox * k, y + LU.stall.oy * k, LU.stall.w * k, LU.stall.h * k);
      if (sg) { const [i, u] = frameAt(LU.sign, t); strip(LU.sign, sg, i, u, x + LU.sign.ox * k, y + LU.sign.oy * k, k); }
    } catch (e) {} })(drawBaked);

  // ---------------- ② R601 内苑去石像补片：作者 07:55 说石像留着（「不要菩萨」只管怪 / 敌人），不接。素材留在 r599/f1/r601_patch.webp，代码撤了 ----------------
  // ---------------- ③ R602 二层北关雪城三苑细化 ----------------
  //   · 底图：三苑换 Codex 新画（r469_floors 的 ld 认 R599_F2BASE）；旧的 WebGL 冰面 / 火烟扰动（r469_dyn）按旧图做的，新图上关掉免得双影。
  //   · 行前景：有旧静止小红旗的那几行，换成去掉旗的整行（over_rN，N 从 1 数；y = (N−1)×240−98，排序 y = N×240）。
  //   · 摆件：照 R602 摆放.json 摆 139 件（垛口缺口、墙根积雪、冰凌、断戟断枪、虎纹残旗 12 帧、烽火残火 12 帧、铁闸前雪尘 10 帧、落闸、十九碗）。
  //   · 瓮城东边烽火台换无火台身 + 残火；外关角落那件「十九只倒扣酒碗」挪到瓮城演武场香案前（遗物标记沿用原来那件的）。
  //   · 外关入口北边那道倒伏的铁闸能点（旁白 + 叶孤星 + 星旋三句，台词新加，见 maze_report 改词清单）。
  //   测试面板「二层新画 R602：开 / 关」（记在本机 gx_r599_f2，默认开；切换后重进二层生效）。
  const F2S = {"collapse":[240,180,120,163,1,0,0],"half":[240,180,120,163,1,0,0],"rubble":[240,180,120,163,1,0,0],"snow_long":[320,140,160,123,1,0,0],"snow_lump":[320,140,160,123,1,0,0],"snow_slope":[320,140,160,123,1,0,0],"ice_long":[280,120,140,103,1,0,0],"ice_short":[280,120,140,103,1,0,0],"halberd":[120,260,42,243,1,0,0],"gate_halberd":[120,260,42,243,1,0,0],"spear":[120,260,42,243,1,0,0],"pole":[120,260,42,243,1,0,0],"banner":[240,400,47,367,12,140,0],"flame":[180,220,44,186,12,90,0],"dust":[400,160,200,117,10,115,0],"beacon_off":[258,349,129,349,1,0,1],"gate_fallen":[800,300,400,150,1,0,0],"bowls19":[600,300,300,254,1,0,0]};   // 件名 → [单帧宽, 高, 图内锚点 x, y, 帧数, 每帧毫秒, 1=按原尺寸画（其余按一半）]（R602 尺寸.json）
  const F2P = [["a","banner",2012,3031,3031],["a","banner",3452,3031,3031],["a","banner",4412,1591,1591],["a","banner",2732,2071,2071],["a","banner",2012,151,151],["a","collapse",1140,969,963],["a","snow_lump",1215,983,964],["a","snow_long",780,2169,2163],["a","ice_long",2460,247,242],["a","half",1020,2649,2643],["a","snow_lump",2460,729,723],["a","snow_slope",2535,743,724],["a","spear",3660,1689,1683],["a","rubble",3780,2169,2163],["a","ice_short",3780,247,242],["a","snow_slope",1140,2169,2163],["a","snow_lump",1215,2183,2164],["a","pole",2820,2169,2163],["a","halberd",2580,1689,1683],["a","collapse",4260,729,723],["a","snow_long",540,729,723],["a","snow_long",615,743,724],["a","ice_long",1620,1687,1682],["a","half",4380,2649,2643],["a","snow_lump",4380,3129,3123],["a","spear",420,3129,3123],["a","snow_long",495,3143,3124],["a","rubble",660,1689,1683],["a","ice_short",2460,3127,3122],["a","snow_slope",300,249,243],["a","pole",3900,1209,1203],["a","snow_long",3975,1223,1204],["a","halberd",4500,1689,1683],["a","collapse",2580,1209,1203],["a","snow_long",2220,2169,2163],["a","ice_long",4620,247,242],["a","snow_slope",4695,263,244],["a","half",2940,969,963],["a","snow_lump",3180,249,243],["a","spear",1860,249,243],["a","rubble",780,249,243],["a","snow_slope",855,263,244],["a","ice_short",1500,727,722],["a","snow_slope",2940,2649,2643],["a","pole",2820,249,243],["a","halberd",4260,249,243],["a","snow_lump",4335,263,244],["a","collapse",4500,2169,2163],["a","snow_long",1020,3129,3123],["a","ice_long",300,1687,1682],["a","half",3900,729,723],["a","snow_lump",3975,743,724],["a","snow_lump",1740,2169,2163],["a","spear",420,1209,1203],["a","gate_fallen",3120,3237,-1],["a","gate_halberd",3074,3138,3140],["b","banner",1532,1591,1591],["b","banner",3452,1111,1111],["b","banner",572,2071,2071],["b","banner",2492,151,151],["b","banner",3932,3031,3031],["b","beacon_off",4680,1353,1353],["b","flame",4677,1065,1354],["b","collapse",4380,2169,2163],["b","snow_lump",4455,2183,2164],["b","snow_long",1260,2169,2163],["b","ice_long",2340,247,242],["b","half",1860,249,243],["b","snow_lump",3780,2649,2643],["b","snow_lump",3855,2663,2644],["b","spear",900,249,243],["b","rubble",3420,2889,2883],["b","ice_short",4020,967,962],["b","snow_slope",3900,3129,3123],["b","snow_slope",3975,3143,3124],["b","pole",3540,1209,1203],["b","halberd",780,3129,3123],["b","collapse",4500,729,723],["b","snow_long",1980,729,723],["b","snow_slope",2055,743,724],["b","ice_long",2580,967,962],["b","half",3300,2649,2643],["b","snow_lump",2820,3129,3123],["b","spear",4500,1689,1683],["b","snow_slope",4575,1703,1684],["b","rubble",3300,729,723],["b","ice_short",2100,3127,3122],["b","snow_slope",300,249,243],["b","pole",4500,3129,3123],["b","snow_lump",4575,3143,3124],["b","halberd",1140,3129,3123],["b","collapse",3540,2169,2163],["b","snow_long",2340,2649,2643],["b","ice_long",4140,727,722],["b","snow_slope",4215,743,724],["b","half",420,729,723],["b","snow_lump",1020,2649,2643],["b","spear",2460,3129,3123],["b","bowls19",2520,1842,1842],["c","banner",2012,1111,1111],["c","banner",2972,1111,1111],["c","banner",3932,2071,2071],["c","banner",1532,631,631],["c","banner",1052,2551,2551],["c","collapse",3780,2649,2643],["c","snow_slope",3855,2663,2644],["c","snow_long",1020,3129,3123],["c","ice_long",3180,3127,3122],["c","half",1140,249,243],["c","snow_lump",4740,3129,3123],["c","snow_long",4815,3143,3124],["c","spear",2820,2649,2643],["c","rubble",4500,1209,1203],["c","ice_short",2580,3127,3122],["c","snow_slope",1020,2649,2643],["c","snow_long",1095,2663,2644],["c","pole",780,1209,1203],["c","halberd",2820,249,243],["c","collapse",2340,2169,2163],["c","snow_long",3420,2889,2883],["c","snow_lump",3495,2903,2884],["c","ice_long",1740,2167,2162],["c","half",4740,249,243],["c","snow_lump",4140,729,723],["c","spear",660,3129,3123],["c","snow_slope",735,3143,3124],["c","rubble",4020,2169,2163],["c","ice_short",1020,967,962],["c","snow_slope",3900,3129,3123],["c","pole",1380,3129,3123],["c","snow_slope",1455,3143,3124],["c","halberd",3180,2169,2163],["c","collapse",2220,2649,2643],["c","snow_long",4500,729,723],["c","ice_long",900,2167,2162],["c","snow_lump",975,2183,2164],["c","dust",2520,1123,1125],["c","dust",2520,1603,1605],["c","dust",2520,2083,2085]];   // [苑, 件名, 世界锚点 x, y, 排序 y]（R602 摆放.json，139 件）

  const F2ON = () => { try { return localStorage.getItem('gx_r599_f2') !== '0'; } catch (e) { return true; } };
  window.R599_F2BASE = F2ON;
  const F2OV = { a: [1, 7, 9, 13], b: [1, 5, 7, 9, 13], c: [3, 5, 9, 11] };
  const FLAT = new Set(['gate_fallen', 'dust']);
  if (window.R469_DYN && typeof R469_DYN.draw === 'function') { const d0 = R469_DYN.draw; R469_DYN.draw = function (c, base, key) { try { if (String(key || '')[0] === '2' && F2ON()) return; } catch (e) {} return d0.apply(this, arguments); }; }
  async function gateTalk() { const f = F(); world.locked = true; try {
      if (!f.r599_f2gate) { f.r599_f2gate = 1; await narrate('（一道巨大的铁闸倒在雪里，闸栏上五道爪痕，深得能塞进一只手。）'); await say('叶孤星', '这爪痕……是从关外那一面抓的。'); await say('星旋', '闸是从里头落的。落了闸以后，关外有东西想回来。'); }
      else await narrate('（倒在雪里的铁闸，五道爪痕结满了冰。）'); } finally { world.locked = false; } return true; }
  async function bowlsTalk() { world.locked = true; try { const st = window.R469 && R469.ST(2); if (st && st.relic && st.relic.a) { await narrate('（十九只碗倒扣在冰上，碗沿的冰又厚了一层。）'); return true; } if (st) { st.relic = st.relic || {}; st.relic.a = 1; }
      await narrate('（香案前的冰面上，放着一只拍开封泥的旧酒坛，坛里的酒早已冻成坚冰。坛前十九只粗瓷碗排成两道弧，全倒扣在冰上。）');
      await say('叶孤星', '酒碗倒扣……这是沙场上祭奠亡者的规矩。'); await say('云霆', '……十九个人，一人一碗。'); } finally { world.locked = false; } return true; }
  function f2patch(m) { const q = /^wyt_f2([abc])$/.exec(m || ''); if (!q) return; try { if (window.R619_F2 && localStorage.getItem('gx_r619_off') !== '1') return; } catch (e) { if (window.R619_F2) return; }   // R621/R622 新二层：旧 R602 的叠层（冰柱、横带、酒碗等）不再往新地图上叠 const z = q[1], def = TMAPS[m]; if (!def || !def.baked) return; const B = def.baked;
    B.objs = (B.objs || []).filter(o => o.id !== 'r599_f2'); def.npcs = (def.npcs || []).filter(n => !n.r599f2);
    if (B._r599rm) { B.objs = B.objs.concat(B._r599rm); B._r599rm = null; }
    if (!F2ON()) return;
    const rows = new Set(F2OV[z].map(N => N - 1)), rm = [];
    B.objs = B.objs.filter(o => { if (o.id === 'r469_ov' && rows.has(Math.round(o.sy / 240) - 1)) { rm.push(o); return false; } return true; }); B._r599rm = rm;
    for (const N of F2OV[z]) B.objs.push({ id: 'r599_f2', uid: 'r599_f2' + z + '_ov' + N, img: B.ground, f2: { ov: 'r599/f2/' + z + '/over_r' + N + '.webp?v=1' }, x: 0, y: Math.max(0, (N - 1) * 240 - 98), w: 5040, h: N === 1 ? 304 : 402, sy: N * 240, flat: false, flip: false, noBlock: true, noPre: true });
    F2P.forEach(([cz, k, ax, ay, sy], i) => { if (cz !== z) return; const S = F2S[k]; if (!S) return; const sc = S[6] ? 1 : .5, w = S[0] * sc, h = S[1] * sc;
      B.objs.push({ id: 'r599_f2', uid: 'r599_f2' + z + '_' + i, img: B.ground, f2: { k, ph: (ax * 7 + ay * 3) % 1000 }, x: ax - S[2] * sc, y: ay - S[3] * sc, w, h, sy: FLAT.has(k) ? -1e5 + ay : sy, flat: FLAT.has(k), flip: false, noBlock: true, noPre: true }); });
    const P2 = (x, y) => [x / 64 - .5, y / 64 - .8];
    if (z === 'a') { try { const C = R469_META[2].courts.a; C.objs = C.objs.filter(o => o.id !== 'relic'); } catch (e) {}   /* 外关那件遗物（连同它的光点）挪去瓮城 */
      def.npcs = def.npcs.filter(n => !(n.r469 && n.name === '遗物')); const [c, r] = P2(3120, 3237 + 30); def.npcs.push({ key: 'none', c, r, name: '落闸', hidden: true, h: 80, wander: false, r599f2: 1, talk: gateTalk }); }
    if (z === 'b') { const [c, r] = P2(2520, 1814 + 24); def.npcs.push({ key: 'none', c, r, name: '十九只酒碗', hidden: true, h: 70, wander: false, r599f2: 1, talk: bowlsTalk }); } }
  tileSetMap = (orig => function (m) { try { f2patch(m); } catch (e) { console.warn('R599b f2', e); } return orig.apply(this, arguments); })(tileSetMap);
  drawBaked = (orig => function (o, now) {
    try { if (o && o.id === 'r469_obj' && o.r469 && o.r469.n === 2 && F2ON()) { const d = o.r469.o; if ((d.id === 'relic' && o.r469.z === 'a') || d.id === 'beacon') return; }
      if (o && o.id === 'r599_f2') { const f = o.f2; if (f.ov) { const im = pic(f.ov); if (im) ctx.drawImage(im, o.x, o.y, o.w, o.h); return; }
        const S = F2S[f.k], im = pic('r599/f2/' + f.k + '.webp?v=2'); if (!im || !S) return;
        if (S[4] > 1) { const i = Math.floor((performance.now() + f.ph * 7) / S[5]) % S[4]; ctx.drawImage(im, i * S[0], 0, S[0], S[1], o.x, o.y, o.w, o.h); }
        else ctx.drawImage(im, o.x, o.y, o.w, o.h); return; } } catch (e) {}
    return orig.apply(this, arguments); })(drawBaked);
  // 瓮城演武场那句「和城门口那十九只倒扣的酒碗」：碗挪到香案前了
  if (typeof drawDialog === 'function') drawDialog = (orig => function () { try { const d = dialog; if (d && F2ON() && d.text && d.text.indexOf('城门口那十九只倒扣的酒碗') >= 0) d.text = d.text.replace('城门口那十九只倒扣的酒碗', '香案前那十九只倒扣的酒碗'); } catch (e) {} return orig.apply(this, arguments); })(drawDialog);
  // 测试面板开关
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r599b]')) return;
      const h = document.createElement('h4'); h.textContent = '12-04 新加 · 万妖塔通跑接的素材（r599b：二层北关雪城新画、塔下荒原陆不归地摊、五六层新小怪、一层故事画 3/4 与玉符）'; h.setAttribute('data-r599b', '1');
      const row = document.createElement('div'); row.className = 'row';
      const b = document.createElement('button'); const lab = () => { b.textContent = '二层新画 R602：' + (F2ON() ? '开' : '关'); }; lab();
      b.onclick = () => { try { localStorage.setItem('gx_r599_f2', F2ON() ? '0' : '1'); } catch (e) {} lab(); toast('切换后重新进二层生效（底图要刷新页面）', 2400); }; row.appendChild(b);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r599b]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  // ---------------- ④ R604 / R605 五、六层自己的小怪 ----------------
  //   五层（山神古城，土）：瓦甲鳖 tw_wajia、穿岩甲 tw_chuanyan；六层（阴兵宫城）：执戈阴兵 tw_yinbing（水）、铜灯俑 tw_dengyong（火）。
  //   照 r415 小怪规格：主帧 3 列网格每格 840×570、脚底 (420,560)，0–3 待机、4 蓄力、5 出手、6 收势（时间轴和 r415 小怪同一张 map 表）。
  //   画在格子里的大小两家不一样：R604 身子约占格高七成（按 0.5 画，瓦甲鳖约 200、穿岩甲约 240 高），
  //   R605 只占格高一半（按 0.98 画，阴兵约 270、铜灯俑约 215 高）——R605 原画偏小，手机上会比别的怪略软，报告里写了返修。
  { const MAPT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 6];
    const NEW = {
      tw_wajia: { name: '瓦甲鳖', hp: 980, atk: 58, def: 26, spd: 9, wx: 'tu', h: 260, bodyH: 185 },
      tw_chuanyan: { name: '穿岩甲', hp: 860, atk: 66, def: 20, spd: 13, wx: 'tu', h: 250, bodyH: 210 },
      tw_yinbing: { name: '执戈阴兵', hp: 900, atk: 70, def: 22, spd: 13, wx: 'shui', h: 559, bodyH: 270 },
      tw_dengyong: { name: '铜灯俑', hp: 760, atk: 74, def: 16, spd: 11, wx: 'huo', h: 559, bodyH: 215 } };
    const VSS = window.VS_SCALE = window.VS_SCALE || {};
    if (typeof VSPRITE_ADD === 'function' && typeof MOB_DB === 'object') for (const [t, m] of Object.entries(NEW)) { const key = 'e_' + t;
      const main = { idleEnd: 7, impact: 15, n: 20, cols: 3, fw: 840, fh: 570, footX: 420, footY: 560, fps: 12, map: MAPT };
      try { if (window.R415_META && !R415_META[t.slice(3)]) R415_META[t.slice(3)] = { main, h: m.h, bodyH: m.bodyH, atk: true, file: '../r599/m/' + t + '_hi' }; } catch (e) {}   // r497 地图明雷小模型认这张表
      VSPRITE_ADD(key, '../r599/m/' + t + '_hi', main, m.h, false, false); VSS[key] = 1;
      MOB_DB[t] = { key, name: m.name, hp: m.hp, atk: m.atk, def: m.def, spd: m.spd, h: Math.round(m.bodyH * .92), atkType: 'claw', mh: 104 };
      try { if (window.WX5) WX5.ENEMY[key] = m.wx; } catch (e) {}
      try { let v = null, p0 = null; Object.defineProperty(IMG, key, { configurable: true, enumerable: true, set(x) { v = x; }, get() { if (v) return v; if (!p0) { p0 = new Image(); p0.src = 'r599/m/' + t + '_pic.webp?v=1'; } return p0.complete && p0.naturalWidth ? p0 : undefined; } }); } catch (e) {}
      try { if (window.TOWER && TOWER.MOBS) TOWER.MOBS[t] = Object.assign({ atkType: 'claw', fl: t === 'tw_wajia' || t === 'tw_chuanyan' ? 5 : 6 }, m); } catch (e) {} }
    const SET = { 5: ['tw_wajia', 'tw_chuanyan'], 6: ['tw_yinbing', 'tw_dengyong'] };
    const apply = () => { for (const n of [5, 6]) { try { if (window.R469 && R469.CFG && R469.CFG[n]) R469.CFG[n].mobs = SET[n].slice(); } catch (e) {}
        for (const z of 'abc') { const d = TMAPS['wyt_f' + n + z]; if (!d || !d.mobs) continue; try { Object.defineProperty(d.mobs, 'types', { configurable: true, enumerable: true, get: () => SET[n].filter(t => MOB_DB[t]), set() {} }); } catch (e) { d.mobs.types = SET[n].slice(); } } } };
    apply(); tileSetMap = (orig => function (m) { if (/^wyt_f[56][abc]$/.test(m || '')) apply(); return orig.apply(this, arguments); })(tileSetMap); }

  // ---------------- ⑥ R608 五、六层战斗背景（原来借二层雪城 / 三层龙宫）----------------
  { for (const [k, f] of [['bg_tw5', 'bg_shanshen'], ['bg_tw6', 'bg_yinbing']]) { const im = new Image(); im.onload = () => { IMG[k] = im; }; im.src = 'r599/bg/' + f + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} }
    const setBg = () => { for (const n of [5, 6]) { try { if (window.R469 && R469.CFG && R469.CFG[n]) R469.CFG[n].bg = 'bg_tw' + n; } catch (e) {} for (const z of 'abc') { const d = TMAPS['wyt_f' + n + z]; if (d && d.mobs) d.mobs.bg = 'bg_tw' + n; } } };
    setBg(); tileSetMap = (orig => function (m) { if (/^wyt_f[56][abc]$/.test(m || '')) setBg(); return orig.apply(this, arguments); })(tileSetMap); }

  // ---------------- ⑤ R606 一层故事画 3、4（女修断剑）+ 中苑遗物玉符 ----------------
  { const PIC0 = window.R517_PIC; window.R517_PIC = (n, k) => (n === 1 && (k === 3 || k === 4)) ? 'r599/f1/f1_story_' + k + '.webp?v=1' : (PIC0 ? PIC0(n, k) : null);
    window.R599_NOVID = k => k === 3 || k === 4;   // r493：这两句的小云雀短片还是绣鞋，先不放
    const jade = new Image(); jade.src = 'r599/f1/relic_jade_token.webp?v=1';
    for (const V of ['b', 'c', 'd']) { const key = 'r443_' + V + '_b_relic_comb';
      try { let v = IMG[key]; Object.defineProperty(IMG, key, { configurable: true, enumerable: true, set(x) { v = x; }, get() { return jade.complete && jade.naturalWidth ? jade : v; } }); } catch (e) {} } }
  window.R599B = { LU, talk, F2ON, F2P, F2S };
})();
