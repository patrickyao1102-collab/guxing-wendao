// ================= R386 · 玉佩：星旋的任务与星辰宝库（只进测试版）=================
// 作者 11-27 晨：「你进了游戏之后，玩家最想玩什么是能留得住人的？你为什么想把时间花在这个游戏上？你想得到什么？
//                 一定要在这个游戏里练级、升级或者往剧情去推进。为什么不想玩两下就走？」
// 小说本身是「系统流」：玉佩里的器灵星旋发任务、给星辰点，星辰宝库里能换好东西。游戏里原来只在剧情里按剧本加减星辰点，
// 宝库没有真的开给玩家逛（星旋只在一处卖过星辰砂，还说了句「宝库里还有好东西」）。这里把它做成真的：
//   · 地图右下角多一枚「玉佩」钮（开场借力那一仗打完就有；有事可做时亮红点）。
//   · 任务：星旋发的事迹（斩妖 / 探索 / 修行），都是一次性的——做成了来领星辰点，星旋损你一句。
//   · 宝库：按境界分层。买得起的、买不起的都摆着——让人知道攒点数是为了什么、练到凝丹能换到什么。
//   · 试炼：星旋在玉佩里开的九曜试炼（r411_trial.js 接进来；没接之前这一页不显示）。
// 界面用作者选定的行囊「玄青星图」那套件（Codex R206 A 拆件，r209/），字由代码写，和行囊是一家。
// 星辰点就是原来的 S.hero.points：剧情里的加减照旧（它们本来就带兜底，不会因为玩家把点数花了而卡住）。
(function () {
  if (!window.WX5 || typeof S === 'undefined' || typeof cv === 'undefined' || typeof TMAPS === 'undefined') return;
  const F = () => (S.flags = S.flags || {});
  const J = () => { const f = F(); return f.jade || (f.jade = { claimed: {}, bought: {}, tab: 0 }); };
  const ST = () => WX5.stat();
  const hasXH = () => { try { const h = S.hero; return WX5.isXH(h.equip && h.equip.weapon) || !!(h.bag && (h.bag.w_xinghen || h.bag.w_xinghen2)); } catch (e) { return false; } };
  const xhN = () => Object.keys(WX5.XH().own).length;
  const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  const C = { ink: '#0B1921', gold: '#C2AD78', gold2: '#E9D9A8', text: '#E4DDC9', sub: '#A6AEA6', dim: '#667375', seal: '#B0483A', green: '#9FC98F', red: '#D98A78', blue: '#9CC3E8' };
  const BR = () => '"R201MS","GuxingWKB",' + BRUSH, KAI = () => '"R201WK",' + FONT, NUM = () => '"R201NS",' + FONT;
  const T = (s, x, y, size, col, font, wt, align) => { ctx.font = `${wt || 500} ${size}px ${font || KAI()}`; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col || C.text; ctx.fillText(s, x, y); };
  const fit = (s, maxW) => { let t = s; while (t.length > 2 && ctx.measureText(t).width > maxW) t = t.slice(0, -1); return t === s ? s : t.slice(0, -1) + '…'; };
  function wrap(s, x, y, w, lh, maxL) { let ln = '', n = 0; for (const ch of String(s || '')) { if (ctx.measureText(ln + ch).width > w && ln && !/[，。、；：！？」）…—]/.test(ch)) { ctx.fillText(ln, x, y + n * lh); ln = ch; if (++n >= maxL) return n; } else ln += ch; } if (ln) { ctx.fillText(ln, x, y + n * lh); n++; } return n; }

  // ---------- 行囊「玄青星图」的件 ----------
  const KIT = {}, NEED = ['curtain_9', 'panel_main_9', 'panel_detail_9', 'panel_well_9', 'card_n_9', 'card_s_9', 'card_d_9', 'button_n', 'button_p', 'button_d', 'category_n', 'category_s', 'tab_n', 'tab_s', 'relic_disc', 'skill_ring_n', 'skill_ring_s', 'skill_ring_unlearned', 'stat_medallion',
    'currency_bar_9', 'close_n', 'close_p', 'item_slot_n', 'item_slot_s', 'item_disc_n', 'icon_lock', 'bar_track_9', 'bar_exp_9', 'divider_h_3', 'skill_star_base', 'chart_arcs', 'label_blank_9', 'rank_lit', 'rank_dim', 'relic_socket_locked', 'star_corner'];
  const NINE = { curtain_9: [32, 32, 32, 32], panel_main_9: [18, 18, 18, 18], panel_detail_9: [18, 18, 18, 18], panel_well_9: [14, 14, 14, 14], card_n_9: [18, 18, 18, 18], card_s_9: [18, 18, 18, 18], card_d_9: [18, 18, 18, 18], button_n: [24, 14, 24, 14], button_p: [24, 14, 24, 14], button_d: [24, 14, 24, 14],
    category_n: [14, 10, 14, 10], category_s: [14, 10, 14, 10], currency_bar_9: [24, 14, 24, 14], close_n: [20, 12, 20, 12], close_p: [20, 12, 20, 12], item_slot_n: [14, 14, 14, 14], item_slot_s: [14, 14, 14, 14], bar_track_9: [10, 6, 10, 6], bar_exp_9: [10, 6, 10, 6], divider_h_3: [8, 0, 8, 0], label_blank_9: [16, 9, 16, 9] };
  let kitStarted = 0, kitOk = 0;
  function kitLoad() { const now = performance.now(); if (kitStarted && now - kitStarted < 12000) return; kitStarted = now; for (const n of NEED) { if (KIT[n]) continue; const im = new Image(); im.onload = () => { if (!KIT[n]) { KIT[n] = im; kitOk++; } }; im.src = 'r209/' + n + '.webp'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } }
  const kitReady = () => kitOk >= NEED.length;
  // ---------- fix1222f：小按钮的可点范围放大到手机上约 40 像素见方，画面不变 ----------
  // 每一帧画按钮时登记位置；手指点在空处、离某个小按钮很近时，算点中最近的那个。直接点在别的按钮 / 卡片上的照旧。
  const HIT = { L: [], clear() { HIT.L.length = 0; },
    reg(r, solid) { const M = ctx.getTransform(), k = cv.width / W; HIT.L.push({ x: (M.a * r.x + M.e) / k, y: (M.d * r.y + M.f) / k, w: r.w * M.a / k, h: r.h * M.d / k, solid }); },
    snap(p) { try { if (!GX_TOUCH || !HIT.L.length) return p; const Z = Math.min(90, 40 / SCALE); if (HIT.L.some(b => inR(p, b))) return p;
        let best = null, bd = 1e9; for (const b of HIT.L) { if (b.solid) continue; const dx = Math.max(b.x - p.x, 0, p.x - b.x - b.w), dy = Math.max(b.y - p.y, 0, p.y - b.y - b.h); if (dx > Math.max(0, (Z - b.w) / 2) || dy > Math.max(0, (Z - b.h) / 2)) continue; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = b; } }
        return best ? Object.assign({}, p, { x: Math.max(best.x + 2, Math.min(best.x + best.w - 2, p.x)), y: Math.max(best.y + 2, Math.min(best.y + best.h - 2, p.y)) }) : p; } catch (e) { return p; } } };
  if (typeof frameInner === 'function') frameInner = (o => function () { HIT.clear(); return o.apply(this, arguments); })(frameInner);
  function D(n, x, y, w, h) { if (/^(button_|category_|close_|tab_)/.test(n)) HIT.reg({ x, y, w, h }); else if (/^(card_|item_slot_)/.test(n)) HIT.reg({ x, y, w, h }, 1);
    const im = KIT[n]; if (!im) return; const e = NINE[n]; if (!e) { ctx.drawImage(im, x, y, w, h); return; }
    let [l, t, r, b] = e; const sw = im.width, sh = im.height, sl = l * 2, st2 = t * 2, sr = r * 2, sb = b * 2; if (l + r > w) { const k = w / (l + r); l *= k; r *= k; } if (t + b > h) { const k = h / (t + b); t *= k; b *= k; }
    const SX = [0, sl, sw - sr, sw], SY = [0, st2, sh - sb, sh], DX = [x, x + l, x + w - r, x + w], DY = [y, y + t, y + h - b, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = SX[i + 1] - SX[i], bb = SY[j + 1] - SY[j], c = DX[i + 1] - DX[i], d = DY[j + 1] - DY[j]; if (a > 0 && bb > 0 && c > 0 && d > 0) ctx.drawImage(im, SX[i], SY[j], a, bb, DX[i], DY[j], c, d); } }
  window.R386_KIT = { hit: HIT, KIT, D, T, C, BR, KAI, NUM, fit, wrap, kitLoad, kitReady, inR };   // 今天别的面板（装备、剑炉）也用这一套件
  // Codex R383 的图标（到了就用）
  // 12-23 R1059：宝库里的货换成重画的厚重图标
  const BKART = { x_cuiti: 'cuiti', x_juling: 'juling', x_jianqi: 'jianqi', x_jiefa: 'yinxing', x_zhenpan: 'zhenpan', x_qiankun: 'qiankun', x_duopo: 'huzhu', a_xingyun: 'xingyun', x_baoku_lock: 'zhenku', bk_xingwen: 'xingwen', bk_xcsha: 'xcsha', bk_pt: 'pt', bk_du: 'du' };
  const BKID = { xw: 'bk_xingwen', m_xcsha: 'bk_xcsha', ct: 'x_cuiti', jl: 'x_juling', jq: 'x_jianqi', yx: 'x_jiefa', zp: 'x_zhenpan', qk: 'x_qiankun', hz: 'x_duopo', xy: 'a_xingyun', zk: 'x_baoku_lock' };   // 按货号认图（别的模块会改 art）
  const ART = {}; function art(n) { let a = ART[n]; if (!a) { a = ART[n] = { im: new Image(), ok: false }; a.im.onload = () => { a.ok = true; }; a.im.src = BKART[n] ? 'r1255bk/' + BKART[n] + '.webp?v=1' : 'r383/' + n + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(a.im); } catch (e) {} } return a.ok ? a.im : null; }
  function icon(it, cx, cy, size) {
    { const own = BKID[it.id] || ''; const im = own && art(own); if (im) { ctx.drawImage(im, cx - size / 2, cy - size / 2, size, size); return; } }
    try { const raw = !it.art && !it.wx && window.R370_ICON && R370_ICON(it.item || it.id); if (raw && (raw.naturalWidth || raw.width)) { const w0 = raw.naturalWidth || raw.width, h0 = raw.naturalHeight || raw.height, k = size / Math.max(w0, h0); ctx.drawImage(raw, cx - w0 * k / 2, cy - h0 * k / 2, w0 * k, h0 * k); return; } } catch (e) {}
    if (it.id === 'm_xcsha' || (!it.art && !it.wx && typeof ITEM_DB !== 'undefined' && ITEM_DB[it.item || it.id])) { itemIcon(it.item || it.id, cx, cy, size * .45); return; }   // 12-20：有物品表的货一律用游戏里的物品图标
    if (it.wx) { const d = KIT.item_disc_n; if (d) ctx.drawImage(d, cx - size / 2, cy - size / 2, size, size); const r = size * .2; [['mu', -1, -1], ['shui', 1, -1], ['huo', -1, 1], ['tu', 1, 1]].forEach(([el, dx, dy]) => WX5.emblem(el, cx + dx * r * .98, cy + dy * r * .98, r * .9, WX5.XH().own[el] ? 1 : .38)); return; }
    const im = it.art && art(it.art); if (im) { ctx.drawImage(im, cx - size / 2, cy - size / 2, size, size); return; }
    try { const ic = it.item && window.R370_ICON && R370_ICON(it.item); if (ic) { ctx.drawImage(ic, cx - size / 2, cy - size / 2, size, size); return; } } catch (e) {}
    const d = KIT.item_disc_n; if (d) ctx.drawImage(d, cx - size / 2, cy - size / 2, size, size); T(it.ch || it.name[0], cx, cy + 2, size * .42, C.gold2, BR(), 400, 'center'); }

  // ---------- 数得出来的事 ----------
  const countFlags = re => { let n = 0; for (const k in F()) if (re.test(k) && F()[k]) n++; return n; };
  const chests = () => countFlags(/^chest_/), picks = () => countFlags(/^pk_/);
  const sideDone = () => { try { return SQ_STATE().filter(q => q.s >= 3).length; } catch (e) { return 0; } };
  const ywDone = id => !!F()['yw_' + id], ywCount = () => (window.R370_YW || []).filter(y => ywDone(y.id)).length;
  const bookN = () => { try { return Object.keys(F().bestiary || {}).length; } catch (e) { return 0; } };
  const fbN = () => { try { return Object.keys(R370_FB.state().own || {}).length; } catch (e) { return 0; } };
  const fbRankMax = () => { try { return Math.max(0, ...R370_FB.list().filter(id => R370_FB.state().own[id]).map(id => R370_FB_RANK(id).r)); } catch (e) { return 0; } };
  const lv = () => (S.hero && S.hero.lv) || 1;
  const mapSwept = () => { try { let n = 0; for (const m in TMAPS) { const c = window.R379_COUNT && TMAPS[m] && TMAPS[m].mobs ? R379_COUNT(m) : null; if (c && c[1] > 0 && c[0] >= c[1]) n++; } return n; } catch (e) { return 0; } };

  // ---------- 星旋的任务（口气照 Gemini 的稿子，星旋是少年器灵，自称本神仙）----------
  const TASKS = [
    // 斩妖
    { id: 'z1', cat: '斩妖', name: '初试剑锋', desc: '打赢 3 场战斗', n: () => [ST().wins || 0, 3], pts: 20, quip: '总算没拿那根烧火棍丢本神仙的脸。这点星辰点，拿去换点防身的玩意儿。' },
    { id: 'z2', cat: '斩妖', name: '一物降一物', desc: '头一回打出「相克」', n: () => [Math.min(1, ST().ke || 0), 1], pts: 20, quip: '看见没有？是妖就有克它的东西。往后先看它名字旁边是什么性，再动手。' },
    { id: 'z3', cat: '斩妖', name: '专挑软肋', desc: '累计打出相克 15 次', n: () => [ST().ke || 0, 15], pts: 30, show: () => (ST().ke || 0) >= 1, quip: '眼睛总算不瞎了，知道挑软肋捅，比你前十八年闭着眼瞎挥剑强多了。' },
    { id: 'z4', cat: '斩妖', name: '以克制胜', desc: '用相克的属性打倒 10 只妖兽', n: () => [ST().keKill || 0, 10], pts: 30, show: () => (ST().ke || 0) >= 1, quip: '十只都是克死的？行，脑子总算比剑快了。' },
    { id: 'z5', cat: '斩妖', name: '百战之身', desc: '累计打赢 40 场战斗', n: () => [ST().wins || 0, 40], pts: 50, show: () => (ST().wins || 0) >= 3, quip: '四十场了？行，起码不是纸糊的了。' },
    { id: 'z6', cat: '斩妖', name: '以弱胜强', desc: '打倒一只比自己高两级以上的妖兽', n: () => [Math.min(1, ST().hi || 0), 1], pts: 30, show: () => (ST().wins || 0) >= 3, quip: '越级杀妖？胆子不小。下回腿别抖得那么明显。' },
    { id: 'z7', cat: '斩妖', name: '星纹三道', desc: '星痕剑点亮三道星纹', n: () => [Math.min(3, xhN()), 3], pts: 60, show: () => false, quip: '三道了。再攒两道，天底下就没有你克不了的东西。' },
    { id: 'y1', cat: '斩妖', name: '撼山伏猪', desc: '讨伐妖王「撼山 · 铁背獠牙猪王」', n: () => [ywDone('boar') ? 1 : 0, 1], pts: 80, show: () => !!F().r370_fb0, quip: '皮糙肉厚的畜生全靠你硬扛。下回再不会看蓄力防御，本神仙可不替你收尸。' },
    { id: 'y2', cat: '斩妖', name: '幽林擒狼', desc: '讨伐妖王「啸月 · 苍狼妖将」', n: () => [ywDone('wolf') ? 1 : 0, 1], pts: 80, show: () => !!F().r370_fb0, quip: '总算学会趁它力竭喘气时下死手了。孺子可教，勉强够格当本神仙的宿主。' },
    { id: 'y3', cat: '斩妖', name: '榜上除名', desc: '讨伐榜上五只妖王全数伏诛', n: () => [(window.R370_YW || []).filter(y => !y.hidden && ywDone(y.id)).length, 5], pts: 200, show: () => ywCount() >= 1, quip: '五只都清了？……行吧，这回本神仙没什么可挑的。' },
    // 探索
    { id: 't1', cat: '探索', name: '顺手牵羊', desc: '打开 2 只宝箱', n: () => [chests(), 2], pts: 20, quip: '看见箱子就走不动道？……也好，起码知道往犄角旮旯里钻。' },
    { id: 't2', cat: '探索', name: '掘地三尺', desc: '累计打开 12 只宝箱', n: () => [chests(), 12], pts: 50, show: () => chests() >= 2, quip: '十二只。九州的箱子见了你都得绕道走。' },
    { id: 't3', cat: '探索', name: '拾遗', desc: '拾起 6 处灵光', n: () => [picks(), 6], pts: 25, quip: '地上亮一下你就捡，本神仙的宿主是属喜鹊的？' },
    { id: 't4', cat: '探索', name: '寸草不留', desc: '把一张野外地图的灵光拾尽', n: () => [Math.min(1, mapSwept()), 1], pts: 40, show: () => picks() >= 3, quip: '一张图刮得干干净净。山里的妖兽都没你勤快。' },
    { id: 't5', cat: '探索', name: '人间烟火', desc: '办完 3 桩街坊支线', n: () => [sideDone(), 3], pts: 40, quip: '整天替凡人找狗、查假账。小子，你这哪是修仙，分明是巡城司的编外捕快。' },
    { id: 't6', cat: '探索', name: '见多识广', desc: '图鉴收录 12 种', n: () => [bookN(), 12], pts: 40, show: () => bookN() >= 3, quip: '十二种了。记性比剑法强，也算一门本事。' },
    // 修行
    { id: 'x1', cat: '修行', name: '初破桎梏', desc: '修为突破到练气七重', n: () => [Math.min(lv(), 7), 7], pts: 20, quip: '卡了整整两年总算挪了一步。本神仙等得花都谢了，往后敢偷懒你就死定了。' },
    { id: 'x2', cat: '修行', name: '九重登临', desc: '修为到练气九重', n: () => [Math.min(lv(), 9), 9], pts: 40, show: () => lv() >= 7, quip: '九重了。离凝丹就差一口气——别在这口气上给本神仙岔了。' },
    { id: 'x3', cat: '修行', name: '星力凝丹', desc: '踏入凝丹境', n: () => { const need = GXLV(10); return [Math.min(lv(), need), need]; }, pts: 100, show: () => lv() >= 8, quip: '还算没白费本神仙的心血。不过凝丹在九州也就是个起步，少在那儿得意忘形。' },
    { id: 'x4', cat: '修行', name: '法宝在手', desc: '得到第一件法宝', n: () => [Math.min(1, fbN()), 1], pts: 20, quip: '有件法宝压箱底，起码挨揍的时候能多喘一口气。' },
    { id: 'x5', cat: '修行', name: '千锤百炼', desc: '把一件法宝祭炼到小成', n: () => [Math.min(1, fbRankMax()), 1], pts: 40, show: () => fbN() >= 1, quip: '人靠衣装剑靠炼，总算舍得往自己身上下功夫了。' },
    { id: 'x6', cat: '修行', name: '初入宝库', desc: '在星辰宝库里兑换一件东西', n: () => [Math.min(1, Object.keys(J().bought).length), 1], pts: 10, quip: '点数是拿来花的，攒着又不下崽。' },
  ];
  const tShown = t => !t.show || J().claimed[t.id] || (() => { try { return t.show(); } catch (e) { return false; } })();
  const tProg = t => { try { const [a, b] = t.n(); return [Math.min(a, b), b]; } catch (e) { return [0, 1]; } };
  const tDone = t => { const [a, b] = tProg(t); return a >= b; };
  const tClaimable = t => !J().claimed[t.id] && tShown(t) && tDone(t);

  // ---------- 星辰宝库 ----------
  const TIERS = [{ k: 1, name: '练气层', open: () => true, why: '' }, { k: 2, name: '凝丹层', open: () => lv() >= GXLV(10) || !!window.XH843?.unlocked(), why: '踏入凝丹境后开放' }, { k: 3, name: '引魂层', open: () => false, why: '修为还差得远——星旋说，到时候自然给你看' }];
  const bought = id => J().bought[id] || 0;
  const XW = [['mu', '木纹 · 克土'], ['shui', '水纹 · 克火'], ['huo', '火纹 · 克金'], ['tu', '土纹 · 克水']];
  const SHOP = [
    { id: 'xw', hide: () => true, tier: 1, name: '星痕剑星纹', wx: 1, ch: '纹', price: 60, max: 4, tag: '五行', desc: '给星痕剑再点亮一道星纹（木 / 水 / 火 / 土里挑一道还没亮的）。亮了几道，叶孤星就能在几种属性之间换——战斗里轮到他时，点剑旁那枚星纹，一手换一回。', left: () => XW.filter(x => !WX5.XH().own[x[0]]).length, need: () => hasXH() ? '' : '要先有星痕剑',
      buy() {} },
    { id: 'ct', tier: 1, name: '淬体丹', art: 'x_cuiti', ch: '丹', price: 25, max: 3, tag: '丹药', desc: '叶孤星的气血上限永久 +30。宝库里一共三颗，吃完就没了。', buy() { const h = S.hero; h.maxhp += 30; h.hp = Math.min(h.maxhp, h.hp + 30); } },
    { id: 'jl', tier: 1, name: '聚灵丹', art: 'x_juling', ch: '丹', price: 25, max: 3, tag: '丹药', desc: '叶孤星的灵力上限永久 +12。宝库里一共三颗，吃完就没了。', buy() { const h = S.hero; h.maxmp += 12; h.mp = Math.min(h.maxmp, h.mp + 12); } },
    { id: 'jq', tier: 1, name: '剑气开路', art: 'x_jianqi', ch: '剑', price: 50, tag: '赶路', desc: '比你低三级以上的兽火，撞上直接一剑斩散，不必进战斗——修为和灵石照拿一半。回老地方找箱子时省事。', buy() {} },
    { id: 'yx', tier: 1, name: '引星符', art: 'x_jiefa', ch: '符', price: 80, tag: '星坠', desc: '战斗里每打出一次相克，符里攒一格星辉。攒满四格，它自己引下一道星光，砸向全体敌人。', buy() {} },
    { id: 'm_xcsha', tier: 2, name: '星辰砂', ch: '砂', price: 350, tag: '炼器',
      desc: '用于剑炉「进阶」。星痕剑首次进阶需要一份。', left: () => itemCount('m_xcsha') ? 0 : 1,
      buy() { addItem('m_xcsha', 1); } },
    // 作者 12-21：强化 +5 以后要的淬灵料难得——星辰宝库里能用星辰点换（不限量）
    { id: 'q_sha', tier: 1, name: '淬灵砂', ch: '砂', price: 8, max: 999, tag: '强化', desc: '剑炉强化用的料（练气档装备）。强化到第几级就用几份，仙器 +5 以后照样要。', buy() { addItem('q_sha', 1); } },
    { id: 'q_jing', tier: 2, name: '淬灵晶', ch: '晶', price: 20, max: 999, tag: '强化', desc: '剑炉强化用的料（凝丹档装备）。强化到第几级就用几份，仙器 +5 以后照样要。', buy() { addItem('q_jing', 1); } },
    { id: 'q_yu', tier: 3, name: '淬灵玉', ch: '玉', price: 45, max: 999, tag: '强化', desc: '剑炉强化用的料（引魂档装备）。强化到第几级就用几份，仙器 +5 以后照样要。', buy() { addItem('q_yu', 1); } },
    // 12-23 作者：「没有纳月诀这个东西，取消的」→ 撤货；换过的人把 150 星辰点退回去（见 refundNy）
    { id: 'zp', tier: 2, name: '回锋阵盘', art: 'x_zhenpan', ch: '阵', price: 180, tag: '反击', desc: '我方挨打时，阵盘自动回敬一剑（挨打那人攻击的一半）。把挨打变成还手。', buy() {} },
    { id: 'qk', tier: 2, name: '乾坤囊', art: 'x_qiankun', ch: '囊', price: 200, tag: '法宝', desc: '带着它，法宝一场战斗能祭两回。（法宝要先去玄天城的讨伐榜上挣。）', buy() {} },
    { id: 'hz', tier: 2, name: '护主星符', art: 'x_duopo', ch: '护', price: 250, tag: '保命', desc: '每场战斗一次：我方有人被打倒时，星旋出手把他拉回来，留三成气血。', buy() {} },
    { id: 'xy', tier: 3, name: '星陨战甲', art: 'a_xingyun', ch: '甲', price: 1200, tag: '玄器', desc: '', buy() {} },
    { id: 'zk', tier: 3, name: '镇库之宝', art: 'x_baoku_lock', ch: '？', price: 0, tag: '？？？', desc: '', buy() {} },
  ];
  const sShown = it => !(it.hide && it.hide());
  const sLeft = it => it.left ? it.left() : (it.max || 1) - bought(it.id);
  const has = id => bought(id) > 0;
  window.R386_HAS = has;
  const refundNy = () => { try { const b = J().bought; if (b.xw && S.hero) { S.hero.points = (S.hero.points || 0) + 60 * (+b.xw || 1); delete b.xw; try { toast('五行星纹已全部点亮，花过的星辰点退回来了', 2600); } catch (e) {} } if (b.ny && S.hero) { S.hero.points = (S.hero.points || 0) + 150 * (b.ny === true ? 1 : +b.ny || 1); delete b.ny; } } catch (e) {} };
  setInterval(() => { if (typeof S !== 'undefined' && S.started && S.hero) refundNy(); }, 1500);

  // ---------- 弹出界面 ----------
  // 12-20 作者定：整体换成 Codex R878c 乌木版 A「侧栏卷轴」（01～04_A 四张效果图）。框、页签、行、卷轴、按钮、兑换确认框都是从那四张图里裁切 / 重组的
  //   （r1220yp/，去掉图上写死的字，字由代码写）；功能照旧：星辰点、各层开放条件、限量、已兑、经验宝石、翻页。商品图标沿用游戏里原有的。
  const UI = { open: false, t0: 0, taps: [], say: '', sayT: 0 };
  try { cv.addEventListener('pointerdown', e => { if (!UI.open) return; UI.taps.push(HIT.snap(toLogical(e))); e.stopImmediatePropagation(); e.preventDefault(); }, true); } catch (e) {}
  const QUIPS = ['有事说事。本神仙很忙的。', '盯着本神仙看什么？任务做了吗。', '点数是拿来花的，攒着又不下崽。', '想变强？榜上的事迹挨个做，别挑三拣四。', '宝库里的东西都是好东西——就看你够不够格。'];
  const speak = s => { UI.say = s; UI.sayT = performance.now(); };
  const E = { title: '#F3D99B', text: '#EADCC0', sub: '#B9A47E', dim: '#7C6E5A', price: '#F2D69C', green: '#AEDB92', red: '#E58C72', dark: '#3A2412' };
  // —— 乌木件 ——
  const YP = {}, YPN = ['bg_task', 'bg_shop', 'bg_trial', 'row_n', 'row_s', 'slot', 'slot_s', 'badge', 'bar_f', 'bar_e', 'btn_g', 'btn_big', 'btn_d', 'btn_c', 'tab_n', 'tab_s', 'tabline', 'pt', 'seal', 'bline', 'scroll', 'modal', 'box_n', 'box_s', 'lock'];
  let ypT = 0;
  function ypLoad() { const now = performance.now(); if (ypT && now - ypT < 12000) return; ypT = now; for (const n of YPN) { if (YP[n]) continue; const im = new Image(); im.onload = () => { YP[n] = im; }; im.src = 'r1220yp/' + n + '.webp?v=' + (/^bg_/.test(n) ? 3 : 2); try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } }
  const ypReady = () => YPN.every(n => YP[n]);
  const K15 = 1 / 1.5;   // 件是按效果图 1920×1080 切的，游戏画面 1280×720
  function P(n, x, y, w, h) { const im = YP[n]; if (im) ctx.drawImage(im, x, y, w == null ? im.width * K15 : w, h == null ? im.height * K15 : h); }
  const NN = { row_n: [40, 0, 40, 0], row_s: [40, 0, 40, 0], badge: [24, 0, 24, 0], bar_f: [26, 0, 26, 0], bar_e: [26, 0, 26, 0], btn_g: [42, 0, 42, 0], btn_big: [52, 0, 52, 0], btn_d: [46, 0, 46, 0], btn_c: [46, 0, 46, 0], tab_n: [38, 0, 38, 0], tab_s: [38, 0, 38, 0], box_n: [30, 30, 30, 30], box_s: [30, 30, 30, 30], tabline: [12, 0, 12, 0] };
  function N(n, x, y, w, h) { if (/^(btn_|tab_[ns])/.test(n)) HIT.reg({ x, y, w, h }); else if (/^(row_|box_)/.test(n)) HIT.reg({ x, y, w, h }, 1); const im = YP[n]; if (!im) return; const e = NN[n]; if (!e) { ctx.drawImage(im, x, y, w, h); return; }
    const [l, t, r, b] = e; let dl = l * K15, dt = t * K15, dr = r * K15, db = b * K15; if (dl + dr > w) { const k = w / (dl + dr); dl *= k; dr *= k; } if (dt + db > h) { const k = h / (dt + db); dt *= k; db *= k; }
    const sw = im.width, sh = im.height, SX = [0, l, sw - r, sw], SY = [0, t, sh - b, sh], DX = [x, x + dl, x + w - dr, x + w], DY = [y, y + dt, y + h - db, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = SX[i + 1] - SX[i], bb = SY[j + 1] - SY[j], c = DX[i + 1] - DX[i], d = DY[j + 1] - DY[j]; if (a > 0 && bb > 0 && c > 0 && d > 0) ctx.drawImage(im, SX[i], SY[j], a, bb, DX[i], DY[j], c, d); } }
  // 旧版式的件名 → 乌木件（九曜试炼页 r411 还按旧件名画）
  const MAPK = { card_n_9: 'box_n', card_s_9: 'box_s', card_d_9: 'box_n', category_n: 'tab_n', category_s: 'tab_s', button_n: 'btn_g', button_p: 'btn_g', button_d: 'btn_d' };
  const DX_ = (n, x, y, w, h) => { if (MAPK[n] && YP[MAPK[n]]) N(MAPK[n], x, y, w, h); else D(n, x, y, w, h); };
  function btn(r, label, state, size) {   // state：n 可点（金）/ p 再点一下（金发光）/ d 不可点（乌木暗）
    const gold = state !== 'd'; ctx.save(); if (state === 'p') { ctx.shadowColor = 'rgba(255,214,130,.75)'; ctx.shadowBlur = 16; }
    N(gold ? (r.w > 170 ? 'btn_big' : 'btn_g') : 'btn_d', r.x, r.y, r.w, r.h); ctx.restore();
    T(label, r.x + r.w / 2, r.y + r.h / 2 + 1, size || 19, gold ? E.dark : E.dim, KAI(), 700, 'center'); }
  function tab(r, label, on, dim, lock) { if (on) N('tab_s', r.x - 1, r.y - 3, r.w + 2, r.h + 3); else N('tab_n', r.x, r.y, r.w, r.h);
    ctx.font = `600 18px ${KAI()}`; const tw = ctx.measureText(label).width, lw = lock ? 20 : 0, x0 = r.x + r.w / 2 - (tw + lw) / 2;
    if (lock) P('lock', x0, r.y + r.h / 2 - 9, 15, 17); T(label, x0 + lw, r.y + r.h / 2 + 1, 18, on ? '#FFEBC0' : dim ? E.dim : E.text, KAI(), 600, 'left'); }
  function badge(x, y, label, h) { ctx.font = `500 14px ${KAI()}`; const w = Math.max(54, ctx.measureText(label).width + 26); N('badge', x, y, w, h || 37); T(label, x + w / 2, y + (h || 37) / 2 + 1, 14, E.sub, KAI(), 500, 'center'); return w; }
  function ptNum(x, y, v, size, col, align) { ctx.font = `600 ${size}px ${NUM()}`; const tw = ctx.measureText(String(v)).width, s = size * 1.05, w = s + 6 + tw; let x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    { const q = art('bk_pt'); if (q) ctx.drawImage(q, x0 - 1, y - s / 2 - 1, s + 2, s + 2); else P('pt', x0, y - s / 2, s, s); } T(String(v), x0 + s + 6, y + 1, size, col, NUM(), 600, 'left'); }
  function wrapT(s, x, y, w, size, lh, maxL, col) { ctx.font = `500 ${size}px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col || E.text; const L = []; let ln = '';
    for (const ch of String(s || '')) { if (ctx.measureText(ln + ch).width > w && ln && !/[，。、；：！？」）…—%]/.test(ch)) { L.push(ln); ln = ch; } else ln += ch; } if (ln) L.push(ln);
    if (L.length > maxL) { L.length = maxL; L[maxL - 1] = L[maxL - 1].slice(0, -1) + '…'; } L.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return L.length; }
  const fitWrap = (s, w, maxL, zs) => { for (const z of zs || [16, 15, 14, 13]) { ctx.font = `500 ${z}px ${KAI()}`; let n = 1, ln = ''; for (const ch of String(s || '')) { if (ctx.measureText(ln + ch).width > w && ln) { n++; ln = ch; } else ln += ch; } if (n <= maxL) return z; } return 13; };

  // —— 版面（效果图坐标 ÷1.5）——
  const CLOSE = { x: 1177, y: 30, w: 83, h: 39 };
  const SIDE = [{ x: 20, y: 143, w: 170, h: 57 }, { x: 20, y: 235, w: 170, h: 57 }, { x: 20, y: 327, w: 170, h: 57 }];
  const BODY = { x: 237, y: 128, w: 996, h: 494 };   // 九曜试炼页交给 r411 画的区域
  const TABS_ = () => window.R384_OPEN ? ['任务', '宝库', window.R384_TAB_NAME || '试炼'] : ['任务', '宝库'];
  const tabOn = i => i < 2 || !!window.R384_OPEN;
  const tabR = (i, w, pitch) => ({ x: 237 + i * pitch, y: 134, w, h: 39 });
  let page = 0, cat = '全部', tier = 1, sel = null, arm = null, flash = null, spage = 0, cfm = null;   // spage：宝库一层多于五件时翻页；cfm：兑换确认框

  // —— 任务页 ——
  const CATS = ['全部', '斩妖', '探索', '修行'], PER = 5;
  const taskList = () => { const l = TASKS.filter(t => tShown(t) && (cat === '全部' || t.cat === cat)); const rank = t => J().claimed[t.id] ? 2 : tDone(t) ? 0 : 1; return l.map((t, i) => [t, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || (rank(a[0]) === 1 ? (tProg(b[0])[0] / tProg(b[0])[1]) - (tProg(a[0])[0] / tProg(a[0])[1]) : 0) || a[1] - b[1]).map(a => a[0]); };
  const rowR = i => ({ x: 237, y: 186 + i * 87, w: 993, h: 78 }), claimR = r => ({ x: r.x + 833, y: r.y + 16, w: 133, h: 47 });
  const PG = { prev: { x: 1112, y: 139, w: 36, h: 30 }, next: { x: 1194, y: 139, w: 36, h: 30 } };
  function pager(G, p, np) { btn(G.prev, '‹', p > 0 ? 'n' : 'd', 20); btn(G.next, '›', p < np - 1 ? 'n' : 'd', 20); T((p + 1) + ' / ' + np, (G.prev.x + G.prev.w + G.next.x) / 2, G.prev.y + G.prev.h / 2 + 1, 15, E.sub, NUM(), 600, 'center'); }
  function drawTasks(now) { const list = taskList(), np = Math.max(1, Math.ceil(list.length / PER)); page = Math.min(page, np - 1);
    N('tabline', 237, 171, 993, 5);
    CATS.forEach((c, i) => { const n = TASKS.filter(t => tClaimable(t) && (c === '全部' || t.cat === c)).length; tab(tabR(i, 96, 100), c + (n ? ' · ' + n : ''), cat === c); });
    T('任务进度', 752, 153, 16, E.sub, KAI(), 500, 'center'); T('星辰点', 958, 153, 16, E.sub, KAI(), 500, 'center');
    const done = TASKS.filter(t => J().claimed[t.id]).length; T('已领 ' + done + ' 桩', np > 1 ? 1100 : 1226, 153, 14, E.sub, KAI(), 500, 'right');
    list.slice(page * PER, page * PER + PER).forEach((t, i) => { const r = rowR(i), cl = !!J().claimed[t.id], ok = tDone(t), [a, b] = tProg(t);
      ctx.save(); if (cl) ctx.globalAlpha *= .55; N(ok && !cl ? 'row_s' : 'row_n', r.x, r.y, r.w, r.h);
      N('badge', r.x + 23, r.y + 20, 56, 38); T(t.cat, r.x + 51, r.y + 40, 16, E.title, KAI(), 600, 'center');
      T(t.name, r.x + 103, r.y + 27, 22, E.title, BR(), 400); ctx.font = `500 15px ${KAI()}`; T(fit(t.desc, 300), r.x + 104, r.y + 56, 15, E.sub, KAI(), 500);
      T(a + ' / ' + b, r.x + 515, r.y + 25, 17, a >= b ? E.green : E.text, NUM(), 600, 'center');
      N('bar_e', r.x + 416, r.y + 41, 199, 22); const k = Math.max(0, Math.min(1, a / b)); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(r.x + 416, r.y + 38, 8 + 183 * k, 28); ctx.clip(); N('bar_f', r.x + 416, r.y + 41, 199, 22); ctx.restore(); }
      ptNum(r.x + 721, r.y + 40, '+' + t.pts, 22, E.price, 'center');
      ctx.restore();
      const cr = claimR(r); if (cl) T('已领取', cr.x + cr.w / 2, cr.y + cr.h / 2 + 1, 18, E.dim, KAI(), 600, 'center');
      else if (ok) { const pu = .5 + .5 * Math.sin(now / 240); ctx.save(); ctx.shadowColor = `rgba(255,214,130,${.3 + pu * .45})`; ctx.shadowBlur = 14; N('btn_g', cr.x, cr.y, cr.w, cr.h); ctx.restore(); T('领　取', cr.x + cr.w / 2, cr.y + cr.h / 2 + 1, 19, E.dark, KAI(), 700, 'center'); }
      else T('进行中', cr.x + cr.w / 2, cr.y + cr.h / 2 + 1, 18, E.sub, KAI(), 600, 'center'); });
    if (!list.length) T('这一类眼下没有事迹。', 733, 380, 19, E.sub, KAI(), 500, 'center');
    if (np > 1) pager(PG, page, np); }
  function tapTasks(tp) { const list = taskList(), np = Math.max(1, Math.ceil(list.length / PER));
    for (let i = 0; i < CATS.length; i++) if (inR(tp, tabR(i, 96, 100))) { cat = CATS[i]; page = 0; snd('ui_click'); return; }
    if (np > 1) { if (inR(tp, PG.prev)) { if (page > 0) { page--; snd('ui_click'); } return; } if (inR(tp, PG.next)) { if (page < np - 1) { page++; snd('ui_click'); } return; } }
    const vis = list.slice(page * PER, page * PER + PER); for (let i = 0; i < vis.length; i++) { const t = vis[i], r = rowR(i); if (!inR(tp, r)) continue;
      if (tClaimable(t)) { J().claimed[t.id] = 1; S.hero.points = (S.hero.points || 0) + t.pts; speak(t.quip); flash = { t0: performance.now(), n: t.pts }; snd('jingle_levelup', .6); }
      else if (J().claimed[t.id]) speak(t.quip); else { const [a, b] = tProg(t); speak('「' + t.name + '」还差得远——' + a + ' / ' + b + '。做成了再来。'); snd('ui_click'); }
      return; } }

  // —— 宝库页：分层页签 + 商品列表行 + 右侧卷轴详情 + 兑换（确认框 04_A）——
  const SPER = 4, SROW = i => ({ x: 236, y: 186 + i * 108.5, w: 578, h: 100 });   // 12-23 作者：图标放大、看着别眼花 → 一页四件
  const USE = { xw: '给星痕剑多开一种属性', ct: '气血上限永久 +30', jl: '灵力上限永久 +12', jq: '低你三级的兽火，撞上就斩散', yx: '打出四次相克，引星光砸全体', m_xcsha: '星痕剑进阶要用', q_sha: '强化练气档装备用', q_jing: '强化凝丹档装备用', q_yu: '强化引魂档装备用', zp: '挨打时自动回敬一剑', qk: '法宝一场能祭两回', hz: '有人倒下，拉回来一次', xy: '引魂层开了才换得到', zk: '封条还没揭', jyg1: '镶进兵器，打赢后修为 +4%', jyg2: '镶进兵器，打赢后修为 +8%' };
  const useOf = it => USE[it.id] || String(it.desc || '').split(/[。！；]/)[0] || it.tag;
  const ONLY = new Set(['jq', 'yx', 'zp', 'qk', 'hz']);   // 别处换不到的
  const SPG = { prev: { x: 700, y: 139, w: 36, h: 30 }, next: { x: 778, y: 139, w: 36, h: 30 } };
  const SCR = { x: 831, y: 123, w: 409, h: 499 }, BUY = { x: 935, y: 522, w: 200, h: 53 };
  const xwR = i => ({ x: 870 + (i % 2) * 168, y: 476 + Math.floor(i / 2) * 52, w: 160, h: 44 });   // 星纹：一道一个钮
  const MOD = { x: 341, y: 117, w: 598, h: 472 }, M_NO = { x: 421, y: 510, w: 189, h: 51 }, M_OK = { x: 673, y: 510, w: 189, h: 51 };
  const shopList = () => SHOP.filter(it => it.tier === tier && sShown(it));
  const selFirst = () => { const l = shopList(); sel = (l[spage * SPER] || l[0] || {}).id || null; };
  const QUIP = { yx: '符收好。专挑克它的打，攒满四格它自己会响——到时候站稳了看。', jq: '往后低你三级的小东西，撞上直接斩了，别耽误工夫。', ct: '吃了。气血厚一分，挨揍多撑一下。', jl: '吃了。灵力多一分，招就多放一次。', zp: '阵盘摆上。谁打你，它替你还一剑。', qk: '法宝能祭两回了。头一回救急，第二回要命——自己掂量。', hz: '……本神仙不是每回都有空。一场只拉一回，别真当自己死不了。' };
  const T3DESC = { xy: '陨铁打的胸甲，甲面像一片夜空。引魂层开了才换得到——眼下只能看看。', zk: '封条还没揭。' };
  function drawShop(now) { const tr = TIERS.find(t => t.k === tier), open = tr.open(), list = shopList(), pts = S.hero.points || 0, np = Math.max(1, Math.ceil(list.length / SPER)); spage = Math.min(spage, np - 1);
    N('tabline', 237, 171, 577, 5);
    TIERS.forEach((t, i) => tab(tabR(i, 125, 129), t.name, tier === t.k, !t.open(), !t.open()));
    T('本层 ' + list.length + ' 件', np > 1 ? 692 : 812, 153, 15, E.sub, KAI(), 500, 'right'); if (np > 1) pager(SPG, spage, np);
    list.slice(spage * SPER, spage * SPER + SPER).forEach((it, i) => { const r = SROW(i), left = sLeft(it), sold = left <= 0, on = sel === it.id, locked = !open || it.tier === 3;
      N(on ? 'row_s' : 'row_n', r.x, r.y, r.w, r.h); P(on ? 'slot_s' : 'slot', r.x + 16, r.y + 7, 84, 86);
      ctx.save(); if (sold) ctx.globalAlpha *= .55; icon(it, r.x + 58, r.y + 50, 72); const nx = r.x + 120;
      const nm = it.id === 'zk' ? '？？？' : fit(it.name, 170); ctx.font = `400 26px ${BR()}`; const nw = ctx.measureText(nm).width; T(nm, nx, r.y + 35, 26, it.id === 'zk' ? E.dim : on ? '#FFEBC0' : E.title, BR(), 400);
      if (ONLY.has(it.id)) { const q = art('bk_du'); if (q) ctx.drawImage(q, nx + nw + 12, r.y + 20, 28, 28); T('独此一份', nx + nw + 45, r.y + 36, 15, E.price, KAI(), 600); }
      ctx.font = `500 17px ${KAI()}`; T(fit(useOf(it), 330), nx, r.y + 70, 17, on ? E.text : E.sub, KAI(), 500);
      if (it.id !== 'zk') { ptNum(r.x + 520, r.y + 35, it.price, 25, locked ? E.dim : pts >= it.price ? E.price : E.red, 'right'); if (it.max && !sold && it.max < 99) T('余 ' + Math.max(0, left), r.x + 520, r.y + 70, 16, E.sub, KAI(), 500, 'right'); }
      ctx.restore();
      if (sold) T('已兑', r.x + 520, r.y + 70, 17, E.sub, KAI(), 600, 'right'); else if (locked) P('lock', r.x + 541, r.y + 41, 16, 18); else T('›', r.x + 549, r.y + 49, 32, on ? E.title : E.sub, KAI(), 600, 'center'); });
    // 右：卷轴详情
    P('scroll', SCR.x, SCR.y, SCR.w, SCR.h);
    const it = SHOP.find(s => s.id === sel && s.tier === tier), cx = 1035;
    if (!it) { T('点一件货看看', cx, 312, 20, E.sub, KAI(), 500, 'center'); return; }
    P('slot_s', cx - 66, 156, 132, 135); icon(it, cx, 223.5, 114);
    ctx.font = `400 28px ${BR()}`; T(it.id === 'zk' ? '？？？' : fit(it.name, 330), cx, 318, 29, E.title, BR(), 400, 'center');
    const t3 = it.tier === 3, desc = t3 ? T3DESC[it.id] || it.desc || '' : it.desc, lines = it.wx ? 3 : 4, z = fitWrap(desc, 336, lines, [19, 18, 17, 16, 15, 14, 13]);
    wrapT(desc, 867, 372, 336, z, z + 6, lines, E.text);
    if (t3) { btn(BUY, '尚未开放', 'd'); return; }
    const left = sLeft(it), need = it.need ? it.need() : '';
    if (it.wx) { XW.forEach(([el, nm], i) => { const r = xwR(i), own = !!WX5.XH().own[el], st = own || need || !open || pts < it.price ? 'd' : 'n';
        N(st === 'd' ? 'btn_d' : 'btn_g', r.x, r.y, r.w, r.h); WX5.emblem(el, r.x + 26, r.y + r.h / 2, 14, own ? .5 : 1);
        if (own) T('已点亮', r.x + 46, r.y + r.h / 2 + 1, 16, E.dim, KAI(), 600); else { T(nm.slice(0, 2), r.x + 44, r.y + r.h / 2 + 1, 16, st === 'd' ? E.dim : E.dark, KAI(), 700); ptNum(r.x + 84, r.y + r.h / 2, it.price, 16, st === 'd' ? E.dim : E.dark, 'left'); } });
      if (need || pts < it.price) T(need || '还差 ' + (it.price - pts) + ' 点', cx, 462, 15, E.red, KAI(), 500, 'center'); return; }
    T(it.max >= 99 ? '不限数量' : it.max ? '限兑 ' + it.max + ' 份 · 余 ' + Math.max(0, left) : '限兑一份', 868, 487, 16, E.sub, KAI(), 500);
    ptNum(1202, 487, it.price, 22, !open ? E.dim : pts >= it.price ? E.price : E.red, 'right');
    if (left <= 0) btn(BUY, '已兑换', 'd'); else if (!open) btn(BUY, '尚未开放', 'd'); else if (need) btn(BUY, need, 'd', 16); else if (pts < it.price) btn(BUY, '还差 ' + (it.price - pts) + ' 点', 'd'); else btn(BUY, '兑　换', 'n', 22); }
  function drawConfirm() { if (!cfm) return; const it = cfm.it, pts = S.hero.points || 0;
    ctx.fillStyle = 'rgba(6,3,2,.62)'; ctx.fillRect(0, 0, W, H); P('modal', MOD.x, MOD.y, MOD.w, MOD.h);
    icon(it, 453, 279, 96);
    HIT.clear(); HIT.reg(M_NO); HIT.reg(M_OK); const nm = cfm.el ? WX5.WX[cfm.el].n + '纹' : it.name; ctx.font = `400 28px ${BR()}`; const nw = Math.min(200, ctx.measureText(nm).width); T(fit(nm, 200), 543, 231, 28, E.title, BR(), 400);
    badge(543 + nw + 14, 214, cfm.el ? '星痕剑' : it.tag, 34); T('× 1', 885, 232, 20, E.text, NUM(), 600, 'right');
    const d = cfm.el ? '给星痕剑点亮一道「' + XW.find(x => x[0] === cfm.el)[1] + '」。亮了以后，战斗里轮到叶孤星时，点剑旁那枚星纹就能换成这一性。' : it.desc, z = fitWrap(d, 342, 3);
    wrapT(d, 543, 265, 342, z, z + 9, 3, E.text);
    [['现有星辰点', pts, E.price], ['本次消耗', it.price, E.price], ['兑换后剩余', pts - it.price, pts >= it.price ? E.price : E.red]].forEach(([lb, v, col], i) => { const x = 462 + i * 178; T(lb, x, 401, 17, E.sub, KAI(), 500, 'center'); ptNum(x, 448, v, 26, col, 'center'); });
    N('btn_d', M_NO.x, M_NO.y, M_NO.w, M_NO.h); T('取　消', M_NO.x + M_NO.w / 2, M_NO.y + M_NO.h / 2 + 1, 20, E.title, KAI(), 700, 'center');
    N('btn_c', M_OK.x, M_OK.y, M_OK.w, M_OK.h); T('确认兑换', M_OK.x + M_OK.w / 2, M_OK.y + M_OK.h / 2 + 1, 20, E.dark, KAI(), 700, 'center'); }
  function pay(it, quip) { const now = performance.now(); S.hero.points = (S.hero.points || 0) - it.price; J().bought[it.id] = bought(it.id) + 1; flash = { t0: now, n: -it.price }; snd('ui_confirm'); speak(quip || QUIP[it.id] || '归你了。'); }
  function doBuy(c) { const it = c.it, pts = S.hero.points || 0; if (pts < it.price) { speak('还差 ' + (it.price - pts) + ' 点。'); snd('ui_click'); return; }
    if (c.el) { const o = WX5.XH(); if (o.own[c.el]) return; o.own[c.el] = 1; o.cur = c.el; pay(it, WX5.WX[c.el].n + '纹亮了。打架轮到你时，点剑旁那枚星纹就能换——一手换一回。'); return; }
    if (sLeft(it) <= 0) return; try { it.buy(); } catch (e) { console.warn('R386 buy', e); } pay(it); }
  function tapShop(tp) { for (let i = 0; i < TIERS.length; i++) if (inR(tp, tabR(i, 125, 129))) { tier = TIERS[i].k; spage = 0; selFirst(); snd('ui_click'); if (!TIERS[i].open()) speak(i === 1 ? '凝丹层？先凝了丹再说。看看也行，省得你不知道该攒多少。' : '引魂层的东西，本神仙现在给你看了也是白看。'); return; }
    { const np = Math.ceil(shopList().length / SPER); if (np > 1) { if (inR(tp, SPG.prev)) { if (spage > 0) { spage--; selFirst(); snd('ui_click'); } return; } if (inR(tp, SPG.next)) { if (spage < np - 1) { spage++; selFirst(); snd('ui_click'); } return; } } }
    const list = shopList().slice(spage * SPER, spage * SPER + SPER); for (let i = 0; i < list.length; i++) if (inR(tp, SROW(i))) { sel = list[i].id; snd('ui_click'); return; }
    const it = SHOP.find(s => s.id === sel && s.tier === tier), open = TIERS.find(t => t.k === tier).open(); if (!it || it.tier === 3) return;
    const pts = S.hero.points || 0, need = it.need ? it.need() : '';
    if (it.wx) { for (let i = 0; i < XW.length; i++) { const [el] = XW[i]; if (!inR(tp, xwR(i))) continue; if (WX5.XH().own[el]) { speak('这一道早就亮着了。'); snd('ui_click'); return; } if (need) { speak('星痕剑还没到手呢。先把剧情往下走——那把剑，本神仙给你留着。'); snd('ui_click'); return; }
        if (!open) return; if (pts < it.price) { speak('还差 ' + (it.price - pts) + ' 点。任务榜上的事迹做了吗？'); snd('ui_click'); return; } cfm = { it, el }; snd('ui_open'); return; } return; }
    if (!inR(tp, BUY) || sLeft(it) <= 0 || !open) return; if (need) { speak(need + '。'); snd('ui_click'); return; }
    if (pts < it.price) { speak('还差 ' + (it.price - pts) + ' 点。任务榜上的事迹做了吗？'); snd('ui_click'); return; }
    cfm = { it }; snd('ui_open'); }

  function snd(n, v) { try { playSnd(n, v || .7); } catch (e) {} }
  // —— 第三页：九曜试炼（r411）；镇妖图卷（r422，原来占着第三页）做成页里右上角的切换 ——
  let trialView = 0;
  const TB = { x: 329, y: 120, w: 812, h: 514 }, SWAPB = { x: 896, y: 31, w: 104, h: 36 }, GS = .92, GO_ = { x: 237, y: 122 }, GB = { x: 0, y: 0, w: 996 / GS, h: 548 };
  const hasTr = () => !!window.R411_DRAW, hasSc = () => !!window.R384_DRAW && window.R384_DRAW !== window.R411_DRAW;
  const view = () => hasTr() && (trialView === 0 || !hasSc()) ? 0 : 1;
  function drawTrial(K) { if (view() === 0) R411_DRAW(TB, K); else if (window.R384_DRAW) { ctx.save(); ctx.translate(GO_.x, GO_.y); ctx.scale(GS, GS); R384_DRAW(GB, K); ctx.restore(); }
    if (hasTr() && hasSc()) btn(SWAPB, view() === 0 ? '镇妖图卷' : '万妖塔冲层', 'n', 15); }
  function tapTrial(tp) { if (hasTr() && hasSc() && inR(tp, SWAPB)) { trialView = view() ? 0 : 1; snd('ui_click'); return null; }
    if (view() === 0) return R411_TAP(tp, TB, { speak, snd }); if (window.R384_TAP) return R384_TAP({ x: (tp.x - GO_.x) / GS, y: (tp.y - GO_.y) / GS }, GB, { speak, snd }); return null; }
  function drawSay(now) { if (!UI.say) return; const k = Math.min(1, (now - UI.sayT) / 28 / Math.max(1, UI.say.length)), s = [...UI.say].slice(0, Math.ceil(UI.say.length * k)).join('');
    ctx.font = `500 18px ${KAI()}`; let full = ctx.measureText(UI.say).width, z = 18; if (full > 1000) { z = 15; ctx.font = `500 15px ${KAI()}`; full = ctx.measureText(UI.say).width; } full = Math.min(full, 1080);
    const x0 = 640 - (43 + 14 + full) / 2; P('seal', x0, 661, 43, 41); ctx.font = `500 ${z}px ${KAI()}`; T(fit(s, 1080), x0 + 57, 682, z, E.text, KAI(), 500);
    if (x0 - 60 > 40) { ctx.save(); ctx.globalAlpha *= .8; P('bline', 40, 678, x0 - 60 - 40, 6); P('bline', x0 + 57 + full + 20, 678, 1240 - (x0 + 57 + full + 20), 6); ctx.restore(); } }
  function draw() { if (!UI.open) return; kitLoad(); ypLoad(); const now = performance.now(), a = Math.min(1, (now - UI.t0) / 180); if (S.toast) { UI.heldToast = S.toast; S.toast = null; }
    ctx.save(); ctx.fillStyle = `rgba(8,4,3,${.92 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
    if (!ypReady() || !kitReady()) { T('玉佩微微发烫……', W / 2, H / 2, 22, E.title, KAI(), 500, 'center'); ctx.restore(); return; }
    const tab = J().tab; P(['bg_task', 'bg_shop', 'bg_trial'][tab] || 'bg_task', 0, 0, W, H);
    // 顶栏：境界 · 星辰点
    const h = S.hero; T('境界', 63, 49, 17, E.sub, KAI(), 500); T((h.realm || '') + '　' + (h.lv || 1) + ' 级', 108, 49, 20, E.title, KAI(), 700);
    { const q = art('bk_pt'); if (q) ctx.drawImage(q, 1005, 32, 34, 34); }
    T(String(h.points || 0), 1108, 49, 25, E.price, NUM(), 600);
    // 侧栏：可交事迹红点；试炼没开就压暗
    if (TASKS.some(tClaimable)) { ctx.beginPath(); ctx.arc(184, 150, 7, 0, 7); ctx.fillStyle = '#d9483a'; ctx.fill(); ctx.strokeStyle = '#fff2d0'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (!tabOn(2)) { ctx.fillStyle = 'rgba(10,6,4,.6)'; ctx.fillRect(SIDE[2].x, SIDE[2].y, SIDE[2].w, SIDE[2].h); }
    if (tab === 0) drawTasks(now); else if (tab === 1) drawShop(now); else if (tab === 2) { try { drawTrial({ D: DX_, T, KIT, C, BR, KAI, NUM, wrap, btn, art, speak }); } catch (e) { console.warn('R384 draw', e); } }
    HIT.reg(CLOSE); SIDE.forEach(r => HIT.reg(r)); drawSay(now);
    if (flash) { const k = (now - flash.t0) / 1100; if (k >= 1) flash = null; else { ctx.save(); ctx.globalAlpha = a * (k < .7 ? 1 : (1 - k) / .3); T((flash.n > 0 ? '+' : '') + flash.n, 1130, 84 - k * 26, 26, flash.n > 0 ? E.green : E.red, NUM(), 700, 'center'); ctx.restore(); } }
    drawConfirm();
    ctx.restore(); }
  try { S.overlay.push({ draw() { try { draw(); hud(); } catch (e) { console.warn('R386', e); try { ctx.restore(); } catch (e2) {} } } }); } catch (e) {}

  let closing = null;
  async function open(tab) { if (UI.open || (typeof battle !== 'undefined' && battle)) return; kitLoad(); ypLoad(); const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    UI.open = true; UI.t0 = performance.now(); UI.taps.length = 0; if (tab != null) J().tab = tab; if (!tabOn(J().tab)) J().tab = 0; cfm = null; page = 0; spage = 0; selFirst(); snd('ui_open');
    const nc = TASKS.filter(tClaimable).length; speak(!F().r386_intro ? '任务榜和宝库，本神仙都给你开了。事迹做成了来领，点数拿去宝库换东西——别攒着。' : nc ? '有 ' + nc + ' 桩事迹做成了，还不快领？' : QUIPS[Math.floor(Math.random() * QUIPS.length)]); F().r386_intro = 1;
    // 开场那段戏的前提是「正版剑典要一百点，叶孤星只有十点，所以去藏经阁拿残本抵九成」。现在拿剑典之前也攒得到点数了，星旋把这笔账说一句，免得对不上
    try { if (!F().jiuyao_full && !F().res_fixed && !F().ch1_free && !F().ch2_roam && (S.hero.points || 0) >= 70 && !F().r386_jy) { F().r386_jy = 1; speak('点数攒起来了？别打歪主意——正版剑典一百点，拿残本来抵只收十点。省下的九十点够你在宝库换好几样。老老实实去藏经阁。'); } } catch (e) {}
    let res; try { for (;;) { await nextFrame(); const tp = UI.taps.shift(); if (!tp) { if (closing) { res = closing; break; } continue; } if (!ypReady() || !kitReady()) continue;
        if (cfm) { if (inR(tp, M_OK)) { const c = cfm; cfm = null; doBuy(c); } else if (inR(tp, M_NO) || !inR(tp, MOD)) { cfm = null; snd('ui_click'); } continue; }
        if (inR(tp, CLOSE)) break; let hitTab = false; for (let i = 0; i < 3; i++) if (inR(tp, SIDE[i])) { hitTab = true; if (!tabOn(i)) { speak('冲层还没开。等本神仙收拾好了叫你。'); snd('ui_click'); } else if (J().tab !== i) { J().tab = i; page = 0; spage = 0; selFirst(); snd('ui_click'); } } if (hitTab) continue;
        const tab2 = J().tab; if (tab2 === 0) tapTasks(tp); else if (tab2 === 1) tapShop(tp); else if (tab2 === 2) { const r = tapTrial(tp); if (r) { res = r; break; } } } }
    finally { UI.open = false; closing = null; cfm = null; world.locked = lock0; S.hud = hud0; try { input.tapped = null; } catch (e) {} snd('ui_click'); if (UI.heldToast) { const t = UI.heldToast; UI.heldToast = null; try { if (!/^(晌午|清晨|黄昏|入夜|午时|子时|天亮|夜深)/.test(t.text || '')) toast(t.text, t.ms); } catch (e) {} } }
    return res; }
  // 星辰宝库第一次引导（r858/gift.js）按这里给的位置画金框
  const GUIDE = { tab: () => SIDE[1], chip: i => tabR(i, 125, 129), row: id => { const l = shopList(), i = l.findIndex(x => x.id === id); if (i < 0) return null; return Math.floor(i / SPER) === spage ? SROW(i % SPER) : (Math.floor(i / SPER) > spage ? SPG.next : SPG.prev); }, buy: () => BUY, ok: () => cfm ? M_OK : null, sel: () => sel };
  window.R386 = { open, has, TASKS, SHOP, J, claimable: () => TASKS.filter(tClaimable).length, close(r) { closing = r || 'close'; }, isOpen: () => !!UI.open, GUIDE };

  // ---------- 地图上的玉佩钮 ----------
  const HB = { x: 1066, y: 614, w: 88, h: 88 };
  const unlocked = () => !!(F().xlw_seen || F().r386_intro || F().hs_explored);
  const hudOn = () => world.map && S.scene === drawMap && S.hud && !world.locked && !dialog && !choice && !sysPanel && !S.menu && !(typeof battle !== 'undefined' && battle) && !UI.open && unlocked();
  try { cv.addEventListener('pointerdown', e => { if (UI.open || !hudOn()) return; const p = toLogical(e); if (!inR(p, (window.HUD892 && HUD892.ok() && HUD892.rect('jade')) || HB)) return; e.stopImmediatePropagation(); e.preventDefault(); try { input.tapped = null; } catch (e2) {} open(); }, true); } catch (e) {}
  const JB = {}; const jbtn = n => { let o = JB[n]; if (!o) { o = JB[n] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r389i/' + n + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  let lastN = -1, nudgeT = 0;
  try { window.R386.hudOn = hudOn; } catch (e) {}
  function hud() { if (!hudOn()) return; if (window.HUD892 && HUD892.ok()) return;   // 12-20 R892：钮由 r1227hud 统一画
    kitLoad(); const now = performance.now(), cx = HB.x + 44, cy = HB.y + 40, nc = TASKS.filter(tClaimable).length, pu = .5 + .5 * Math.sin(now / 300);
    ctx.save();
    // 11-27：钮子换成 Codex R389 画的玉佩钮（和右边行囊钮成对，「玉佩」两个字画在钮里）；有事迹可交时用发光的那一张
    const bim = jbtn(nc ? 'jade_btn_glow' : 'jade_btn') || jbtn('jade_btn');
    if (bim) { const s = 96 + (nc ? pu * 3 : 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bim, cx - s / 2, cy + 4 - s / 2, s, s); }
    else { ctx.beginPath(); ctx.arc(cx, cy + 2, 40, 0, 7); ctx.fillStyle = 'rgba(8,10,12,.5)'; ctx.fill(); ctx.font = `700 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('玉佩', cx, HB.y + 90, '#ffe9a0', '#2a1000', 4); }
    if (nc) { ctx.beginPath(); ctx.arc(HB.x + 74, HB.y + 12, 11, 0, 7); ctx.fillStyle = '#d9483a'; ctx.fill(); ctx.strokeStyle = '#fff2d0'; ctx.lineWidth = 2; ctx.stroke(); T(String(nc), HB.x + 74, HB.y + 13, 14, '#fff', NUM(), 700, 'center'); }
    ctx.restore();
    // 有事迹刚做成：提醒一句（短，不变成星旋对话）
    if (lastN >= 0 && nc > lastN && now - nudgeT > 4000) { nudgeT = now; const t = TASKS.find(tClaimable); try { toast('事迹达成 · ' + (t ? t.name : ''), 2200); } catch (e) {} } lastN = nc; }
  setTimeout(kitLoad, 7000);
})();
