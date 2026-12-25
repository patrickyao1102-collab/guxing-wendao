// ================= R1220 · 丹药 / 星辰宝库 / 任务物品 新图标 + 任务物品「旗标 → 物品」同步（作者 12-20）=================
// 1) 丹药（回春丹、大还丹、回灵丹、星华丹、同心丹、妖王内丹、回魂续命丹、回魂丹、淬魂丹、生灵造化丹）和星辰砂换 Codex R925 新图；
//    凝元丹保留定稿不动。画法照旧（丹药不加圆底，和 r178 一样大小）。
// 2) 星辰宝库（淬体丹、聚灵丹、剑气开路、引星符、回锋阵盘、乾坤囊、护主星符）换 R925 新图；纳月诀不动（作者还没定名）。
// 3) 任务物品：R926 / R927 新图（深色圆底 + 品质圈由代码画，和 r290 一样）；登记 15 件原来只是剧情旗标的任务物品，
//    每 0.5 秒按现成旗标对一遍：该在身上没在 → 收进行囊 + 空闲时弹获得框；该交出去了 → 从行囊收走。老存档自动补 / 收。
//    各支线原文件一行不改。悬赏点 k_xs 是货币，不再出现在乾坤袋「任务」栏。
(function () {
  'use strict';
  if (typeof ITEM_DB === 'undefined' || typeof itemIcon !== 'function') return;
  const DIR = 'r1220ic/', V = '?v=1';
  const IM = {};
  const pic = n => { let o = IM[n]; if (!o) { o = IM[n] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = DIR + n + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  const F = () => (S.flags = S.flags || {});
  const sq = id => ((F().sq || {})[id] || { s: 0, n: 0 });

  // ---------------- 丹药：按物品 id ----------------
  const PILL = new Set(['p_small', 'p_big', 'p_mp', 'p_revive', 'p_tongxin', 'm_neidan', 'p_huihun', 'p_huihun_ling', 'p_cuihun', 'p_shengling', 'm_xcsha']);

  // ---------------- 任务物品 ----------------
  // id: [名字, 说明, 谁给的（获得框标题）, 该不该在身上]
  const QI = {
    k_jiudian_canjuan: ['《九曜剑典》残本', '藏经阁二层转轮经藏里取出的残卷。封皮残破缺角，书页焦黄卷边，隐约能看见九颗星的暗纹。爹说：今天是你生辰，这残本便先给你了。', '藏经阁 · 二层典藏',
      () => !!F().lib_taken && !F().jiuyao_full, 'nopop'],
    k_tj_yufeng: ['《御风剑注》', '书生弟子借去三月有余的御剑书。第七页被茶水洇成了浅黄。替他还给藏经阁一层借书的女弟子。', '书生弟子所托',
      () => sq('tj_book').s === 2],
    k_life_ribbon: ['绣红鲤的发带', '一条浅米白的发带，一端绣着一尾胖乎乎的小红鲤；翻过来，背面绣着一株禾苗。苏婶托你送去西院乙二。', '苏婶所托',
      () => ((F().tj_life || {}).tj_life_ribbon === 1) && sq('tj_life_ribbon').s !== 3],
    k_life_note: ['灯下字条', '东院甲三书案的灯下压着的字条：「玉米我吃了。明晚换我烤，你去睡」。把这事告诉周照。', '东院甲三 · 书案灯下',
      () => (F().tj_life || {}).tj_life_lamp === 2 && sq('tj_life_lamp').s !== 3],
    k_mk_bookmark: ['旧银杏书签', '一片发黄发脆的银杏叶，叶脉清晰，系着一小段褪色的丝线。是集市那位老修士夹在书里几十年的书签。', '南湖观景台 · 石栏边',
      () => F().mk_bookmark === 1 && !!F().mk_bm_got],
    k_mk_yuzan: ['秦小婉的玉簪', '素雅的青白玉簪，簪头一朵小玉兰，簪身有一道细细的鹤喙咬痕。是秦小婉的娘留给她的。', '灵兽苑 · 仙鹤',
      () => F().mk_pin === 1 && !!F().mk_pin_got],
    k_ch3_candy: ['冷脸糖人', '竹签上的琥珀色糖画小人，板着脸、抱着剑——星旋挑的，说像极了某人。可以送人。', '捏糖人的老汉',
      () => !!F().ch3_candy && !F().ch3_bridge],
    k_qy_wanglock: ['刻「王」字的长命锁', '普通人家的小银锁，有些发黑，正面刻着一个「王」字。是王婆婆家大牛的，被山贼抢去押在了聚宝斋。物归原主。', '聚宝斋掌柜',
      () => F().qa_lock === 2],
    k_qy_miletter: ['炼魂谷密信', '从炼魂谷暗桩怀里滑出的密信，火漆封口，上面写着：「凝丹修士三十，月底前送抵苍月城北」。先交给林府管事。', '悦来石滩 · 行商怀里',
      () => sq('qy_ledger').s === 1 && sq('qy_ledger').n === 4],
    k_qy_liushui: ['长乐坊流水账', '长乐坊二楼账房里那本油腻发黑的流水账，夹着几张欠条。每月初三的「山上茶水钱」都记在上面。先收着，也许有人用得上。', '长乐坊 · 二楼账房',
      () => !!F().qd_ledger && sq('xt_fake').s !== 3],
    k_xt_tiezi: ['烫金请帖', '大红洒金的请帖，没有抬头也没有落款：「月晦之夜 · 城南 · 鉴宝小会」，下面压着一个数——三十。背面一角有个指甲盖大的暗记。', '万宝楼 · 贵客身上掉出',
      () => !!F().xw_hint3 && sq('xt_thirty').s === 0],
    k_xt_yaopai: ['玄天城城卫腰牌', '街上那位城卫借你的黑铁腰牌，正面「玄天城卫」。跟云来客栈楼梯口的城卫说是他许的。看归看，尸首不许挪。', '玄天城城卫',
      () => !!F().hx_pass && sq('xt_lamp').s === 1 && (!!(F().qi1220 || {}).k_xt_yaopai || sq('xt_room3').s !== 3)],
    k_xt_jitiao: ['寄匣条子', '死者包袱底下压着的一张当票似的小纸条：「青阳镇 · 百草轩 · 寄匣一只」。拿着它去百草轩取匣。', '天字一号房 · 包袱底下',
      () => sq('xt_lamp').s === 1 && !!(F().hx_seen || {}).bao && !F().hx_box],
    k_xt_zhangye: ['撕下的旧账页', '百草轩寄匣里的一页发黄账纸，边上是撕下来的毛茬：「九月初五 · 粮车十二 · 走柳溪渡 · 讯银四十两 · 贺」，底下另起一行「雷老七，今名大勇……封口」。', '百草轩 · 寄匣',
      () => !!F().hx_page && sq('xt_lamp').s === 1],
    k_dx_gui: ['一枝金桂', '卖花小荷那儿买的一枝金桂，开了七八分，红绳扎着枝根。', '街口 · 卖花的小荷',
      () => sq('dx_east').s === 1 && F().dx_gui === 2 && (sq('dx_east').n === 1 || sq('dx_east').n === 2)],
  };
  for (const id in QI) { const [name, desc] = QI[id]; ITEM_DB[id] = Object.assign(ITEM_DB[id] || {}, { name, desc, key: true, cat: '任务', price: 0, sell: 0 }); }
  // 只换图标的（原来借图 / 画错 / 没图）
  const ICON_ONLY = ['k_shenxin', 'k_ml_letter', 'k_ml_ling', 'k_xuanhun'].concat(Array.from({ length: 12 }, (_, i) => 'k_r850_' + i));
  const QIDS = new Set(Object.keys(QI).concat(ICON_ONLY));
  const QC = { k_xuanhun: '#5f9cf0', k_r850_4: '#5f9cf0', k_r850_2: '#5f9cf0', k_r850_7: '#5f9cf0' };

  // ---------------- 画 ----------------
  function drawQuest(im, id, x, y, r) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = QC[id] || '#5fbf73'; ctx.stroke();
    const s = r * 2.0; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.restore();
  }
  function wrapItemIcon() {
    if (itemIcon.__ic1220) return;
    const o = itemIcon;
    const f = function (id, x, y, r) {
      if (PILL.has(id)) { const im = pic(id); if (im) { const s = r * 2.4; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.restore(); return; } }
      else if (QIDS.has(id)) { const im = pic(id); if (im) { drawQuest(im, id, x, y, r); return; } }
      return o.apply(this, arguments);
    };
    f.__ic1220 = true; itemIcon = f;
  }
  function wrapUI2() {
    const U = window.UI_ICON2; if (!U || U.__ic1220) return;
    const has0 = U.has, draw0 = U.draw;
    U.has = k => PILL.has(k) || has0.call(U, k);
    U.draw = function (k, x, y, size) { if (PILL.has(k)) { const im = pic(k); if (im) { const s = size * 1.15; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); return true; } } return draw0.apply(this, arguments); };
    U.__ic1220 = true;
  }
  function wrapPillFn() {
    const p0 = window.R178_PILL; if (!p0 || p0.__ic1220) return;
    const f = id => (PILL.has(id) && pic(id)) || p0(id); f.__ic1220 = true; window.R178_PILL = f;
  }
  // 星辰宝库：改商品的 art（宝库按 'r383/' + art 取图）
  const VAULT = { ct: 'v_cuiti', jl: 'v_juling', jq: 'v_jianqi', yx: 'v_yinxing', zp: 'v_zhenpan', qk: 'v_qiankun', hz: 'v_huzhu' };
  function patchVault() {
    const R = window.R386; if (!R || !R.SHOP || R.SHOP.__ic1220) return;
    for (const it of R.SHOP) if (VAULT[it.id]) it.art = '../' + DIR + VAULT[it.id];
    R.SHOP.__ic1220 = true;
  }
  // 悬赏点是货币：乾坤袋里不显示
  function patchBag() {
    if (typeof bagIds !== 'function' || bagIds.__ic1220) return;
    const o = bagIds; const f = function () { return o.apply(this, arguments).filter(id => !(ITEM_DB[id] && ITEM_DB[id].cat === '货币')); };
    f.__ic1220 = true; bagIds = f;
  }
  const patchAll = () => { try { wrapItemIcon(); wrapUI2(); wrapPillFn(); patchVault(); patchBag(); } catch (e) { console.warn('ic1220', e); } };
  patchAll(); setTimeout(patchAll, 0); setTimeout(patchAll, 1500);
  // 预取（不阻塞）
  setTimeout(() => { for (const id of PILL) pic(id); for (const id of QIDS) pic(id); }, 3000);

  // ---------------- 旗标 → 物品 同步 ----------------
  const idle = () => { try { return S.scene === drawMap && !world.locked && !dialog && !choice && !S.menu && !(typeof sysPanel !== 'undefined' && sysPanel) && !(typeof battle !== 'undefined' && battle) && !(typeof MAP_LOADING === 'function' && MAP_LOADING()) && !(window.LOADING_SHOWN && LOADING_SHOWN() > 0) && !(window.IG_OPEN && IG_OPEN()) && !S.fade; } catch (e) { return false; } };
  const pend = []; let showing = false;
  function sync() {
    if (typeof S === 'undefined' || !S.hero || !S.hero.bag || !S.flags) return;
    const bag = S.hero.bag, mark = (F().qi1220 = F().qi1220 || {});
    for (const id in QI) {
      let want = false; try { want = !!QI[id][3](); } catch (e) {}
      const have = (bag[id] || 0) > 0;
      if (want && !have) { bag[id] = 1; mark[id] = 1; if (QI[id][4] !== 'nopop' && !pend.includes(id)) pend.push(id); }
      else if (!want && have) { delete bag[id]; const i = pend.indexOf(id); if (i >= 0) pend.splice(i, 1); else { try { if (idle()) toast('交出：' + QI[id][0], 1600); } catch (e) {} } }
    }
    if (pend.length && !showing && idle() && typeof window.itemGet === 'function') {
      const ids = pend.splice(0).filter(id => (bag[id] || 0) > 0); if (!ids.length) return;
      showing = true;
      const title = ids.length === 1 ? QI[ids[0]][2] : '收进行囊';
      Promise.resolve().then(() => window.itemGet(ids.map(id => ({ icon: 'item:' + id, id, name: QI[id][0], count: '×1', desc: QI[id][1] })), title))
        .catch(e => console.warn('ic1220 itemGet', e)).then(() => { showing = false; });
    }
  }
  setInterval(() => { patchAll(); try { sync(); } catch (e) { console.warn('ic1220 sync', e); } }, 500);
  window.QI1220 = { QI, sync, PILL, QIDS };
})();
