// ================= R957 · 炼丹（第一版，只进测试版，等主会话审）=================
// 作者 12-22：「炼丹系统是丹霞堂做完那个支线（阿焰、阿澈）之后开放」「学会炼丹心经还是什么，取个名字」「万妖塔一层就有丹方」
//             之前说过：打造里拿掉的「七星」以后用在炼丹上。
// 开放：支线「东厢朝南」了结（F().dx_end 有值：east 好结局 / cake 了结）→ 再去玄天城丹霞堂跟掌柜（阿焰）说话 → 传《丹霞心经》（剧情占位，台词等 Gemini）
//       → 阿焰家院子里那只「三足铜丹炉」可以用了。
// 玩法（七星丹炉，借 r948/qixing.webp 那张手绘七星盘）：
//   斗勺四星（天枢·君 / 天璇·臣 / 天玑·佐 / 天权·使）放丹方上的四味主药（顺序不论）；
//   斗柄三星（玉衡 / 开阳 / 摇光）放「引药」：五行和丹方要的引子相合，每合一星多出一颗丹；三星全合＝七星连珠，再多一颗、必成。
//   作者 12-22：不炸炉、不看火候。开炉就出丹：斗柄引药合得越多出得越多（随机少一颗），七星连珠出最多；剧情丹方一炉只出一颗。
// 新东西都在这个文件里；不改别人的文件，全是外面包一层。
(function () {
  if (typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || typeof TMAPS === 'undefined' || !window.R386_KIT) return;
  const { D, T, C, BR, KAI, NUM, wrap, kitLoad, kitReady, inR } = R386_KIT;
  const F = () => (S.flags = S.flags || {});
  const A = () => { const f = F(); return f.al957 || (f.al957 = { learned: 0, known: {}, buf: { atk: 0, def: 0, ding: 0 }, made: {} }); };
  const XJ = '丹霞心经';   // 心经名字：候选《丹霞心经》《文火丹诀》《桂火丹经》，作者拍板后只改这里
  const WXN = { jin: '金', mu: '木', shui: '水', huo: '火', tu: '土' };
  const WXC = { jin: '#f0d27a', mu: '#8fd88a', shui: '#8cc8f0', huo: '#f08a6a', tu: '#d8b07a' };
  const cnt = id => { try { return itemCount(id); } catch (e) { return 0; } };
  const take = (id, n) => { const b = S.hero.bag || {}; b[id] = (b[id] || 0) - n; if (b[id] <= 0) delete b[id]; };
  const snd = n => { try { playSnd(n); } catch (e) {} };
  const toastT = (t, d) => { try { toast(t, d || 2600); } catch (e) {} };

  // ---------- 药材 ----------
  const HERB_NEW = {
    h957_qingling: ['青灵叶', 'mu', 30, '山野里最常见的灵草，叶脉里透一点青光。【炼丹的药材 · 木】丹霞堂、百草轩有卖；林子里的树妖身上也常带着。'],
    h957_chiyang: ['赤阳花', 'huo', 30, '向阳坡上开的小红花，晒干了摸着还是暖的。【炼丹的药材 · 火】丹霞堂、百草轩有卖；山里的豹子常叼着。'],
    h957_hanquan: ['寒泉苔', 'shui', 30, '寒泉边石头上刮下来的苔，一捏就出水。【炼丹的药材 · 水】丹霞堂、百草轩有卖；邪修的药囊里也翻得到。'],
    h957_jinxian: ['金线莲', 'jin', 40, '叶面上一道道金线，像是绣上去的。【炼丹的药材 · 金】丹霞堂、百草轩有卖；蛛妖洞里也长。'],
    h957_huangjing: ['黄精', 'tu', 30, '土里挖出来的根块，蒸过九回，甜得发黏。【炼丹的药材 · 土】丹霞堂、百草轩有卖。'],
    h957_lingzhi: ['千年灵芝', 'mu', 0, '伞面一圈圈年轮似的纹，少说长了上千年。【炼丹的药材 · 木 · 珍稀】万妖塔第三、四层的宝箱里才找得到。'],
    h957_xuanshen: ['九叶玄参', 'jin', 0, '九片叶子一片不缺的玄参，根须泛着冷光。【炼丹的药材 · 金 · 珍稀】万妖塔第五、六层的宝箱里才找得到。'] };
  for (const [k, [name, wx, price, desc]] of Object.entries(HERB_NEW)) if (!ITEM_DB[k]) ITEM_DB[k] = { name, cat: '药材', price, sell: price ? Math.round(price / 3) : 80, desc };
  // 一层那四味：给它们定五行
  const HWX = { h_bahua: 'huo', h_wangyou: 'mu', h_mengtan: 'shui', h_huanhun: 'tu' };
  for (const k of Object.keys(HERB_NEW)) HWX[k] = HERB_NEW[k][1];
  const HERBS = Object.keys(HWX);
  const COMMON = ['h957_qingling', 'h957_chiyang', 'h957_hanquan', 'h957_jinxian', 'h957_huangjing'];

  // ---------- 丹药（新的三种是「战前服」：接下来三场战斗有效）----------
  const PILL_NEW = {
    p_dinghun: { name: '定魂安魄丹', cat: '丹药', price: 0, sell: 60, buf: 'ding', desc: '彼岸花蕊作君炼成的安神丹。服下后，接下来三场战斗全队心神安定：不会被「入梦」之类的招式睡过去、定住。（在行囊里点「使用」）' },
    p_chiyang: { name: '赤阳丹', cat: '丹药', price: 0, sell: 50, buf: 'atk', desc: '入口像吞了一团火。服下后，接下来三场战斗全队攻击 +12%。（在行囊里点「使用」）' },
    p_xuangui: { name: '玄龟丹', cat: '丹药', price: 0, sell: 50, buf: 'def', desc: '丹身沉甸甸的，龟甲纹一圈圈。服下后，接下来三场战斗全队防御 +15%。（在行囊里点「使用」）' } };
  for (const [k, v] of Object.entries(PILL_NEW)) if (!ITEM_DB[k]) ITEM_DB[k] = v;
  const BUF = { atk: ['赤阳', .12, '攻击'], def: ['玄龟', .15, '防御'], ding: ['定魂', 0, '安神'] };

  // ---------- 丹方 ----------
  // main：斗勺四星的四味主药；yin：斗柄引药要的五行；fang：丹方物品；src：丹方哪来（没学会时盘上提示）
  const RECIPES = [
    { id: 'huiling', pill: 'p_huihun_ling', fang: 'f957_huiling', main: ['h957_hanquan', 'h957_hanquan', 'h957_qingling', 'h957_jinxian'], yin: 'shui', src: '《' + XJ + '》里自带' },
    { id: 'dinghun', pill: 'p_dinghun', fang: 'f_dinghun', main: ['h_bahua', 'h_bahua', 'h_huanhun', 'h_wangyou'], yin: 'huo', src: '万妖塔第一层 · 内苑的宝箱' },
    { id: 'huihun', pill: 'p_huihun', fang: 'f_huihun', main: ['h_huanhun', 'h_huanhun', 'h_bahua', 'h_mengtan'], yin: 'tu', src: '一层救下丹霞堂学徒，阿焰的谢礼' },
    { id: 'chiyang', pill: 'p_chiyang', fang: 'f957_chiyang', main: ['h957_chiyang', 'h957_chiyang', 'h_bahua', 'h957_jinxian'], yin: 'huo', src: '玄天城丹霞堂 · 伙计那儿买' },
    { id: 'xuangui', pill: 'p_xuangui', fang: 'f957_xuangui', main: ['h957_huangjing', 'h957_huangjing', 'h957_hanquan', 'h_huanhun'], yin: 'tu', src: '青阳镇百草轩 · 掌柜那儿买' },
    { id: 'shengling', pill: 'p_shengling', fang: 'f957_shengling', main: ['h957_lingzhi', 'h957_qingling', 'h957_qingling', 'h957_huangjing'], yin: 'mu', src: '万妖塔第三层的宝箱' },
    { id: 'cuihun', pill: 'p_cuihun', fang: 'f957_cuihun', main: ['h957_xuanshen', 'h_mengtan', 'h_mengtan', 'h957_jinxian'], yin: 'jin', src: '万妖塔第五层的宝箱' },
    { id: 'tongxin', pill: 'p_tongxin', fang: 'f957_tongxin', main: ['h957_qingling', 'h957_chiyang', 'h957_hanquan', 'h957_jinxian'], yin: 'tu', src: '「东厢朝南」好结局：阿焰、阿澈一起传' } ];
  const FANG_NEW = {
    f957_huiling: ['回魂丹', 0, '寒泉苔作君，青灵叶、金线莲为辅，引子用水。炼成的丹回满灵力。'],
    f957_chiyang: ['赤阳丹', 800, '赤阳花两味作君，彼岸花蕊作臣，引子用火。'],
    f957_xuangui: ['玄龟丹', 800, '黄精两味作君，寒泉苔、还魂草为辅，引子用土。'],
    f957_shengling: ['生灵造化丹', 0, '千年灵芝作君，青灵叶、黄精为辅，引子用木。一颗回满气血。'],
    f957_cuihun: ['淬魂丹', 0, '九叶玄参作君，梦昙露两味作臣，引子用金。增长修为。'],
    f957_tongxin: ['同心丹', 0, '四味药五行各一，引子用土。方子最后一行小字：「一人看火，一人下药。」'] };
  for (const [k, [n, price, d]] of Object.entries(FANG_NEW)) if (!ITEM_DB[k]) ITEM_DB[k] = { name: '丹方·' + n, cat: '丹方', price, sell: 0, desc: d + '学会炼丹以后，在行囊里点「使用」参悟。' };
  ITEM_DB.bk957_xinjing = ITEM_DB.bk957_xinjing || { name: '《' + XJ + '》', cat: '秘传', price: 0, sell: 0, desc: '丹霞堂一脉的炼丹心经。学会以后，阿焰家院子里的三足铜丹炉随你用。' };
  const RB = id => RECIPES.find(r => r.id === id), RF = fang => RECIPES.find(r => r.fang === fang);
  const known = r => !!A().known[r.id];

  // ---------- 学 / 参悟丹方 ----------
  function learnFang(r, quiet) { const a = A(); if (a.known[r.id]) return false; a.known[r.id] = 1; if (cnt(r.fang)) take(r.fang, 1); if (!quiet) { snd('jingle_levelup'); toastT('参悟了「' + ITEM_DB[r.fang].name + '」', 3000); } return true; }
  function autoLearn() { const got = []; if (!A().learned) return got; for (const r of RECIPES) if (!known(r) && cnt(r.fang) > 0) { learnFang(r, true); got.push(ITEM_DB[r.pill].name); } return got; }

  // ---------- 剧情：东厢朝南了结后，丹霞堂掌柜传心经（台词占位，等 Gemini）----------
  async function scene() { const a = A(), east = F().dx_end === 'east';
    await say('', '【剧情占位 · 等 Gemini 写】东厢朝南了结之后，阿焰' + (east ? '和阿澈' : '') + '在丹霞堂传你《' + XJ + '》。');
    a.learned = 1; a.known.huiling = 1; if (east) a.known.tongxin = 1;
    const show = [{ icon: 'item:bk957_xinjing', id: 'bk957_xinjing', name: ITEM_DB.bk957_xinjing.name, count: '已学会', desc: ITEM_DB.bk957_xinjing.desc },
      { icon: 'item:f957_huiling', id: 'f957_huiling', name: ITEM_DB.f957_huiling.name, count: '已参悟', desc: ITEM_DB.f957_huiling.desc }];
    if (east) show.push({ icon: 'item:f957_tongxin', id: 'f957_tongxin', name: ITEM_DB.f957_tongxin.name, count: '已参悟', desc: ITEM_DB.f957_tongxin.desc });
    for (const id of COMMON) addItem(id, 3);
    show.push({ icon: 'item:h957_hanquan', id: 'h957_hanquan', name: '五味常用药材', count: '各×3', desc: '青灵叶、赤阳花、寒泉苔、金线莲、黄精。' });
    try { playSnd('jingle_win'); } catch (e) {}
    if (window.itemGet) await itemGet(show, '学会炼丹 · 《' + XJ + '》');
    const got = autoLearn(); if (got.length) toastT('行囊里的丹方也参悟了：' + got.join('、'), 3600);
    toastT('以后去阿焰家院子里的三足铜丹炉炼丹（丹霞堂右边那个院门）', 4200); }
  const hookTalk = (mid, name, fn, hidden) => { const M = TMAPS[mid], n = M && (M.npcs || []).find(n => n.name === name && (hidden ? true : !n.hidden)); if (!n) { console.warn('R957：找不到', mid, name); return; }
    const orig = n.talk; n.talk = async function () { let done = false; try { done = await fn(n); } catch (e) { console.warn('R957', e); } if (done) return true; if (typeof orig === 'function') return orig.apply(this, arguments); }; };
  hookTalk('xt_danxia', '丹霞堂掌柜', async () => { if (!F().dx_end || A().learned) return false; await scene(); return true; });
  if (TMAPS.dx_home) hookTalk('dx_home', '三足铜丹炉与炭火', async () => { if (!A().learned) return false; await open(); return true; }, true);

  // ---------- 商店：学会以后，丹霞堂伙计、百草轩掌柜卖药材和丹方 ----------
  if (typeof openShop === 'function') openShop = (o => function (ids, who) { try { if (A().learned && Array.isArray(ids)) {
      const add = /丹霞堂伙计/.test(who || '') ? [...COMMON, 'f957_chiyang'] : /百草轩掌柜/.test(who || '') ? [...COMMON, 'f957_xuangui'] : [];
      const extra = add.filter(id => !ids.includes(id) && !(ITEM_DB[id].cat === '丹方' && (cnt(id) || known(RF(id)))));
      if (extra.length) ids = ids.concat(extra); } } catch (e) {} return o.call(this, ids, who); })(openShop);

  // ---------- 万妖塔宝箱 / 野怪掉落 ----------
  const addChest = (re, items) => { for (const k of Object.keys(TMAPS).filter(k => re.test(k))) { const ch = (TMAPS[k].chests || [])[0]; if (ch && ch.items && !ch.items.some(i => i[0] === items[0][0])) ch.items.push(...items); } };
  try { addChest(/^(wyt_f3a|wyt3_1)$/, [['f957_shengling', 1], ['h957_lingzhi', 1]]); addChest(/^(wyt_f3b|wyt3_2|wyt_f4[abc]|wyt4_[12])$/, [['h957_lingzhi', 1]]);
    addChest(/^(wyt_f5a|wyt5_1)$/, [['f957_cuihun', 1], ['h957_xuanshen', 1]]); addChest(/^(wyt_f5b|wyt5_2|wyt_f6[abc])$/, [['h957_xuanshen', 1]]); } catch (e) {}
  try { if (typeof DROPS === 'object') { const dr = (m, id, p) => { if (DROPS[m] && !DROPS[m].some(x => x[0] === id)) DROPS[m].push([id, p]); };
    for (const m of ['m_tree', 'e_treant', 'yw_treant', 'yw_songxiao']) dr(m, 'h957_qingling', .15);
    for (const m of ['e_leopard', 'yw_leopard', 'm_wolf']) dr(m, 'h957_chiyang', .12);
    for (const m of ['e_xiexiu', 'e_ywolf', 'yw_wolf']) dr(m, 'h957_hanquan', .12);
    for (const m of ['e_spider', 'e_spiderq', 'yw_spider']) dr(m, 'h957_jinxian', .12);
    for (const m of ['e_boar', 'm_monkey', 'yw_boar']) dr(m, 'h957_huangjing', .12); } } catch (e) {}

  // ---------- 行囊：服丹 / 参悟丹方 ----------
  const mine = id => !!(ITEM_DB[id] && (ITEM_DB[id].buf || RF(id)));
  if (typeof useBtn === 'function') useBtn = (o => function (L) { const id = S.menu && S.menu.sel; if (!mine(id) || !cnt(id)) return o.apply(this, arguments);
    return window.R380_BOOK && R380_BOOK.on ? { x: 959, y: 602, w: 212, h: 57 } : { x: L.body.x + L.body.w - 170, y: L.body.y + L.body.h - 92, w: 150, h: 56 }; })(useBtn);
  if (typeof useItemOn === 'function') useItemOn = (o => function (id) { if (!mine(id)) return o.apply(this, arguments); if (!cnt(id)) return;
    const d = ITEM_DB[id], r = RF(id);
    if (r) { if (!A().learned) { toastT('还看不懂这张丹方——得先学会炼丹（玄天城丹霞堂）', 3000); return; } if (known(r)) { toastT('这张丹方已经参悟过了'); return; } learnFang(r); }
    else { const b = A().buf, k = d.buf, had = b[k] > 0; take(id, 1); b[k] = 3; snd('sfx_heal'); toastT('服下' + d.name + (had ? '（重新算起）' : '') + '：接下来三场战斗' + (k === 'ding' ? '全队不会被睡、被定住' : '全队' + BUF[k][2] + ' +' + Math.round(BUF[k][1] * 100) + '%'), 3200); }
    if (S.menu && !cnt(id)) S.menu.sel = null; })(useItemOn);

  // ---------- 战斗里生效 ----------
  if (typeof updateBattle === 'function') updateBattle = (o => function () { try { const b = battle; if (b && !b._al957 && b.heroes && b.heroes.length) { b._al957 = 1; const buf = A().buf, on = [];
      for (const k of ['atk', 'def']) if (buf[k] > 0) { buf[k]--; on.push(BUF[k][0]); for (const u of b.heroes) u[k] = Math.round(u[k] * (1 + BUF[k][1])); }
      if (buf.ding > 0) { buf.ding--; b._al957ding = 1; on.push('定魂'); }
      if (on.length && b.P) floatText(b.P.x, b.P.y - b.P.h - 40, on.join(' · '), '#ffd86a', 30); } } catch (e) {} return o.apply(this, arguments); })(updateBattle);
  if (typeof enemyAct === 'function') enemyAct = (o => async function () { const b = battle; if (!b || !b._al957ding) return o.apply(this, arguments);
    const g0 = new Map((b.heroes || []).map(u => [u, u.gauge])); const r = await o.apply(this, arguments);
    try { for (const [u, g] of g0) if (u.alive && g > -50 && u.gauge <= -50) { u.gauge = g; floatText(u.x, u.y - u.h - 60, '定魂', '#ffe08a', 34); } } catch (e) {} return r; })(enemyAct);

  // ================= 丹炉界面 =================
  const U = { open: false, taps: [], rid: null, slots: Array(7).fill(null), pick: null, hp: 0, phase: 'board', fire: null, res: null, say: '', t0: 0 };
  const CLOSE = { x: 1126, y: 34, w: 124, h: 46 };
  const BD = 430, BS = BD / 1024, CX = 652, CY = 350;
  const Q7 = [[172, 537], [283, 766], [496, 701], [395, 513], [511, 329], [673, 210], [834, 347]];   // 和剑炉七星盘同一张底图（r948/qixing.webp）的槽位
  const seat = i => [CX + (Q7[i][0] - 512) * BS, CY + (Q7[i][1] - 512) * BS];
  const STAR = ['天枢', '天璇', '天玑', '天权', '玉衡', '开阳', '摇光'], ROLE = ['君', '臣', '佐', '使', '引', '引', '引'];
  const art = new Image(); let artReq = 0; const artLoad = () => { if (artReq) return; artReq = 1; art.src = 'r957i/qixing.webp?v=1'; /* R959 丹炉专用七星盘（星位同 r948） */ try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(art); } catch (e) {} };
  const cardR = i => ({ x: 52, y: 162 + i * 63, w: 336, h: 58 });
  const STRIP = { x: 420, y: 596, w: 464, h: 92 }, stripR = i => ({ x: STRIP.x + 44 + i * 47, y: STRIP.y + 18, w: 44, h: 56 }), PER = 8;
  const SPREV = { x: STRIP.x + 6, y: STRIP.y + 26, w: 34, h: 40 }, SNEXT = { x: STRIP.x + STRIP.w - 40, y: STRIP.y + 26, w: 34, h: 40 };
  const B_FILL = { x: 902, y: 520, w: 150, h: 50 }, B_CLR = { x: 1062, y: 520, w: 150, h: 50 }, B_GO = { x: 902, y: 590, w: 310, h: 64 };
  const B_AGAIN = { x: 902, y: 590, w: 310, h: 64 };
  const btn = (r, label, st, size) => { D(st === 'd' ? 'button_d' : st === 'p' ? 'button_p' : 'button_n', r.x, r.y, r.w, r.h); T(label, r.x + r.w / 2, r.y + r.h / 2 + 1, size || 19, st === 'd' ? C.dim : C.gold2, KAI(), 600, 'center'); };
  const avail = id => cnt(id) - U.slots.filter(s => s === id).length;
  const bagHerbs = () => HERBS.filter(id => cnt(id) > 0);

  function analyze() { const r = RB(U.rid), a = { ok: false, r, yin: 0, lianzhu: false, n: 0, why: '' };
    if (!r) return Object.assign(a, { why: '先在左边选一张丹方' });
    if (!known(r)) return Object.assign(a, { why: '这张丹方还没参悟：' + r.src });
    const main = U.slots.slice(0, 4);
    if (main.some(v => !v)) return Object.assign(a, { why: '斗勺四星（君臣佐使）要放满丹方上的四味药' });
    const need = r.main.slice().sort().join(), have = main.slice().sort().join();
    if (need !== have) return Object.assign(a, { why: '斗勺四星放的不是这张丹方的药' });
    for (const id of new Set(U.slots.filter(Boolean))) if (cnt(id) < U.slots.filter(s => s === id).length) return Object.assign(a, { why: ITEM_DB[id].name + ' 不够' });
    a.yin = U.slots.slice(4).filter(v => v && HWX[v] === r.yin).length; a.lianzhu = a.yin === 3; a.n = 2 + a.yin + (a.lianzhu ? 1 : 0); a.ok = true; return a; }
  function fill() { const r = RB(U.rid); if (!r || !known(r)) return; U.slots = Array(7).fill(null); const lack = [];
    for (let i = 0; i < 4; i++) { const id = r.main[i]; if (avail(id) > 0) U.slots[i] = id; else lack.push(ITEM_DB[id].name); }
    if (lack.length) { U.slots = Array(7).fill(null); U.say = '药不够：缺 ' + [...new Set(lack)].join('、'); snd('ui_cancel'); return; }
    const yins = HERBS.filter(id => HWX[id] === r.yin).sort((x, y) => (COMMON.includes(y) ? 1 : 0) - (COMMON.includes(x) ? 1 : 0));
    for (let i = 4; i < 7; i++) { const id = yins.find(id => avail(id) > 0); if (id) U.slots[i] = id; }
    const n = U.slots.slice(4).filter(Boolean).length; U.say = n === 3 ? '照方摆好了 · 斗柄三星全是' + WXN[r.yin] + '行，七星连珠！' : '照方摆好了 · 斗柄还差 ' + (3 - n) + ' 味' + WXN[r.yin] + '行引药'; snd('ui_confirm'); }

  // ---------- 画 ----------
  function center(s, x, y, size, col, font, wt) { T(s, x, y, size, col, font || KAI(), wt || 600, 'center'); }
  function draw() { if (!U.open) return; kitLoad(); artLoad(); const now = performance.now(), al = Math.min(1, (now - U.t0) / 180);
    ctx.save(); ctx.fillStyle = `rgba(5,13,19,${.9 * al})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = al;
    if (!kitReady()) { center('炉火正旺……', W / 2, H / 2, 22, C.gold2); ctx.restore(); return; }
    D('curtain_9', 0, 0, W, H); ctx.font = `400 62px ${BR()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; textOutline('丹炉', 28, 60, C.gold2, 'rgba(6,16,24,.85)', 6);
    T('七星丹炉 · 《' + XJ + '》', 160, 66, 18, C.sub, KAI(), 600);
    D('close_n', CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h); center('关　闭', CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2 + 1, 19, C.gold2);
    D('panel_main_9', 20, 96, 1240, 604);
    drawList(); drawBoard(now); drawRight(); drawStrip();
    if (U.phase === 'fire') drawFire(now);
    ctx.restore(); }
  function drawList() { D('panel_well_9', 40, 112, 360, 576); T('丹　方', 60, 138, 22, C.gold2, BR(), 400);
    T('已参悟 ' + RECIPES.filter(known).length + ' / ' + RECIPES.length, 384, 138, 15, C.sub, KAI(), 600, 'right');
    RECIPES.forEach((r, i) => { const c = cardR(i), k = known(r), sel = U.rid === r.id; D(sel ? 'card_s_9' : k ? 'card_n_9' : 'card_d_9', c.x, c.y, c.w, c.h);
      if (k) { itemIcon(r.pill, c.x + 32, c.y + c.h / 2, 21); T(ITEM_DB[r.pill].name, c.x + 64, c.y + 20, 19, sel ? C.gold2 : C.text, KAI(), 700);
        const can = r.main.every(id => cnt(id) >= r.main.filter(x => x === id).length);
        T(can ? '药材齐了' : '缺药', c.x + c.w - 14, c.y + 20, 14, can ? C.green : C.red, KAI(), 600, 'right');
        T('引子 · ' + WXN[r.yin] + '　　有 ' + cnt(r.pill) + ' 颗', c.x + 64, c.y + 42, 14, C.sub, KAI(), 500); }
      else { ctx.save(); ctx.globalAlpha *= .5; itemIcon(r.fang, c.x + 32, c.y + c.h / 2, 21); ctx.restore(); T('？？？', c.x + 64, c.y + 20, 19, C.dim, KAI(), 700);
        T(cnt(r.fang) ? '行囊里有这张丹方，点「使用」参悟' : '丹方：' + r.src, c.x + 64, c.y + 42, 13, C.dim, KAI(), 500); } }); }
  function drawBoard(now) { const r = RB(U.rid);
    if (U.phase === 'result' && U.res) { drawResult(now); return; }
    try { if (art.complete && art.naturalWidth) ctx.drawImage(art, CX - BD / 2, CY - BD / 2, BD, BD); } catch (e) {}
    center(U.say || (r ? (known(r) ? '斗勺放主药，斗柄放「' + WXN[r.yin] + '」行引药' : '丹方：' + r.src) : '选一张丹方，点「照方摆药」'), CX, 128, 17, U.say ? C.gold2 : C.sub);
    for (let i = 0; i < 7; i++) { const [x, y] = seat(i), v = U.slots[i];
      const good = v && r && (i < 4 ? r.main.includes(v) : HWX[v] === r.yin);
      const color = good ? '#62f09a' : v ? '#99d7c2' : i < 4 ? '#f1c582' : '#7193ab';
      ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = good ? 18 : 6; ctx.beginPath(); ctx.arc(x, y, 31, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
      if (v) { itemIcon(v, x, y, 23); const w = HWX[v]; if (w && window.WX5 && WX5.emblem) WX5.emblem(w, x + 21, y - 21, 11, 1); }
      else { if (i >= 4 && r && window.WX5 && WX5.emblem) { ctx.save(); ctx.globalAlpha *= .7; WX5.emblem(r.yin, x, y, 13, 1); ctx.restore(); } else center(ROLE[i], x, y + 1, 22, '#f1c58299', BR(), 400); }
      ctx.fillStyle = '#0b1a24ee'; ctx.fillRect(x - 40, y + 30, 80, 23); center(STAR[i] + '·' + ROLE[i], x, y + 42, 15, color); }
    const a = analyze(); if (a.ok) center(ONE.has(a.r.id) ? '此方珍贵 · 一炉只出一颗' : a.lianzhu ? '七星连珠 · 出丹 ' + a.n + ' 颗' : '斗柄合 ' + a.yin + ' / 3 · 约出丹 ' + Math.max(1, a.n - 1) + '～' + a.n + ' 颗', CX, 572, 18, a.lianzhu ? '#ffe08a' : '#7dffb0'); }
  function drawRight() { const x = 1054, r = RB(U.rid); D('panel_well_9', 884, 112, 352, 576);
    if (!r) { center('七星丹炉', x, 170, 26, C.gold2, BR(), 400); ctx.font = `500 16px ${KAI()}`; ctx.fillStyle = C.text; ctx.textAlign = 'left';
      wrap('斗勺四星放丹方上的四味主药，顺序不论。斗柄三星放引药：五行合了丹方要的引子，每合一星多出一颗丹；三星全合，七星连珠，出得最多。珍贵的丹方一炉只出一颗。', 906, 220, 308, 28, 10); return; }
    const k = known(r), P = ITEM_DB[r.pill]; itemIcon(r.pill, 928, 160, 26); T(k ? P.name : '？？？', 966, 152, 24, C.gold2, KAI(), 700); T(k ? '有 ' + cnt(r.pill) + ' 颗' : '尚未参悟', 966, 178, 14, C.sub, KAI(), 500);
    ctx.font = `500 15px ${KAI()}`; ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    wrap(k ? (P.desc || '') : '丹方：' + r.src, 902, 218, 316, 24, 4);
    D('divider_h_3', 900, 318, 320, 6);
    if (k) { T('主药（斗勺四星）', 902, 342, 16, C.gold2, KAI(), 700); const uniq = [...new Set(r.main)];
      uniq.forEach((id, j) => { const need = r.main.filter(v => v === id).length, have = cnt(id), y = 374 + j * 30; itemIcon(id, 914, y, 12);
        T(ITEM_DB[id].name + ' ×' + need, 934, y, 16, C.text, KAI(), 600); T('有 ' + have, 1214, y, 15, have >= need ? C.green : C.red, NUM(), 600, 'right'); });
      T('引药（斗柄三星）：' + WXN[r.yin] + '行药材', 902, 374 + uniq.length * 30 + 6, 15, WXC[r.yin], KAI(), 700); }
    if (U.phase === 'result') { btn(B_AGAIN, k ? '再炼一炉' : '返回', 'n', 22); return; }
    const a = analyze(); btn(B_FILL, '照方摆药', k ? 'n' : 'd'); btn(B_CLR, '清空', U.slots.some(Boolean) ? 'n' : 'd'); btn(B_GO, a.ok ? '开　炉' : '开炉', a.ok ? 'n' : 'd', 24); }
  function drawStrip() { if (U.phase === 'result') return; D('panel_well_9', STRIP.x, STRIP.y, STRIP.w, STRIP.h); const list = bagHerbs(), pages = Math.max(1, Math.ceil(list.length / PER)); U.hp = Math.min(U.hp, pages - 1);
    if (!list.length) { center('行囊里没有药材', STRIP.x + STRIP.w / 2, STRIP.y + STRIP.h / 2, 16, C.sub); return; }
    list.slice(U.hp * PER, U.hp * PER + PER).forEach((id, i) => { const c = stripR(i), on = U.pick === id; D(on ? 'item_slot_s' : 'item_slot_n', c.x, c.y, c.w, c.h); itemIcon(id, c.x + c.w / 2, c.y + 22, 15);
      T(String(avail(id)), c.x + c.w - 4, c.y + c.h - 10, 13, avail(id) > 0 ? C.text : C.red, NUM(), 600, 'right'); T(WXN[HWX[id]], c.x + 6, c.y + 9, 12, WXC[HWX[id]], KAI(), 700); });
    if (pages > 1) { center('‹', SPREV.x + SPREV.w / 2, SPREV.y + SPREV.h / 2, 30, U.hp > 0 ? C.gold2 : C.dim); center('›', SNEXT.x + SNEXT.w / 2, SNEXT.y + SNEXT.h / 2, 30, U.hp < pages - 1 ? C.gold2 : C.dim); }
    if (U.pick) center('已拿起「' + ITEM_DB[U.pick].name + '」，点星位放下', STRIP.x + STRIP.w / 2, STRIP.y - 8, 14, C.gold2); }
  // 火候：三回，指针来回走，点在金区＝好。（UI 条，不是技能特效）
  const FIRE = ['文　火', '武　火', '收　丹'], ZW = [.30, .24, .18];
  const needle = (f, now) => { const t = ((now - f.t0) / 1300) % 2; return t < 1 ? t : 2 - t; };
  function drawFire(now) { const f = U.fire, bx = 452, by = 268, bw = 400, bh = 190; ctx.fillStyle = 'rgba(5,13,19,.55)'; ctx.fillRect(420, 112, 464, 576);
    D('panel_detail_9', bx, by, bw, bh); center('看火候 · ' + FIRE[Math.min(2, f.i)] + '（' + Math.min(3, f.i + 1) + ' / 3）', bx + bw / 2, by + 34, 21, C.gold2);
    const tx = bx + 30, tw = bw - 60, ty = by + 82; D('bar_track_9', tx, ty, tw, 26);
    if (f.i < 3) { const z = f.z[f.i]; ctx.fillStyle = 'rgba(240,200,110,.75)'; ctx.fillRect(tx + tw * z, ty + 3, tw * ZW[f.i], 20);
      const p = f.stop != null ? f.stop : needle(f, now); ctx.fillStyle = '#fff6d8'; ctx.fillRect(tx + tw * p - 2, ty - 8, 4, 42); }
    center(f.marks.map((m, i) => FIRE[i].replace('　', '') + (m ? ' 好' : ' 偏')).join('　　') || '点一下，停在金区', bx + bw / 2, by + 140, 17, C.text);
    center('成丹率 ' + Math.round(rate() * 100) + '%', bx + bw / 2, by + 168, 15, C.sub); }
  const rate = () => { const a = U.fire && U.fire.a; if (a && a.lianzhu) return 1; return Math.min(1, .55 + .15 * (U.fire ? U.fire.marks.filter(Boolean).length : 0)); };
  function drawResult(now) { const R = U.res; if (R.ok) { itemIcon(R.pill, CX, CY - 20, 70); center('成丹 · ' + ITEM_DB[R.pill].name + ' ×' + R.n, CX, CY + 90, 28, C.gold2, KAI(), 700); center(R.one ? '此方珍贵，一炉只得一颗' : R.lianzhu ? '七星连珠' : '引药合得越多，出丹越多', CX, CY + 128, 18, R.lianzhu ? '#ffe08a' : C.sub); }
    else { center('炸炉了……', CX, CY - 20, 40, C.red, BR(), 400); center('一炉药渣，药材都折进去了', CX, CY + 40, 19, C.sub); center('火候 ' + R.hits + ' / 3（成丹率 ' + Math.round(R.p * 100) + '%）', CX, CY + 76, 16, C.dim); } }

  // ---------- 点 ----------
  function tap(tp) {
    if (U.phase === 'fire') { const f = U.fire; if (f.i >= 3 || f.lock) return; const p = needle(f, performance.now()), z = f.z[f.i]; f.stop = p; f.lock = 1;
      const good = p >= z && p <= z + ZW[f.i]; f.marks.push(good); snd(good ? 'ui_confirm' : 'ui_cancel');
      setTimeout(() => { f.i++; f.stop = null; f.lock = 0; f.t0 = performance.now() - Math.random() * 1300; if (f.i >= 3) setTimeout(finish, 450); }, 520); return; }
    for (let i = 0; i < RECIPES.length; i++) if (inR(tp, cardR(i))) { const r = RECIPES[i]; if (U.rid !== r.id) { U.rid = r.id; U.slots = Array(7).fill(null); U.phase = 'board'; U.res = null; } U.say = known(r) ? '' : (cnt(r.fang) ? '行囊里有这张丹方：去行囊点「使用」参悟' : '丹方：' + r.src); snd('ui_click'); return; }
    if (U.phase === 'result') { if (inR(tp, B_AGAIN)) { U.phase = 'board'; U.res = null; fill(); } return; }
    if (inR(tp, B_FILL)) { fill(); return; }
    if (inR(tp, B_CLR)) { U.slots = Array(7).fill(null); U.pick = null; U.say = ''; snd('ui_click'); return; }
    if (inR(tp, B_GO)) { const a = analyze(); if (!a.ok) { U.say = a.why; snd('ui_cancel'); return; } startFire(a); return; }
    const list = bagHerbs(), pages = Math.max(1, Math.ceil(list.length / PER));
    if (inR(tp, SPREV) && U.hp > 0) { U.hp--; snd('ui_click'); return; } if (inR(tp, SNEXT) && U.hp < pages - 1) { U.hp++; snd('ui_click'); return; }
    for (let i = 0; i < PER; i++) { const id = list[U.hp * PER + i]; if (id && inR(tp, stripR(i))) { U.pick = U.pick === id ? null : id; snd('ui_click'); return; } }
    for (let i = 0; i < 7; i++) { const [x, y] = seat(i); if (Math.hypot(tp.x - x, tp.y - y) < 40) {
      if (U.pick && avail(U.pick) > 0) { U.slots[i] = U.pick; if (avail(U.pick) <= 0) U.pick = null; U.say = ''; snd('ui_confirm'); }
      else if (U.slots[i]) { U.slots[i] = null; U.say = ''; snd('ui_click'); }
      else U.say = '先在下面点一味药材，再点星位'; return; } } }
  // 作者 12-22：不炸炉、不看火候——摆得越对出得越多（看斗柄引药合了几星，再随机少一颗），特殊丹方（剧情丹）一炉只出一颗
  const ONE = new Set(['huihun', 'shengling', 'cuihun', 'tongxin']);
  function startFire(a) { const one = ONE.has(a.r.id), n = one ? 1 : Math.max(1, a.lianzhu ? a.n : a.n - (Math.random() < .5 ? 1 : 0));
    for (const id of U.slots) if (id) take(id, 1);
    addItem(a.r.pill, n); const m = A().made; m[a.r.id] = (m[a.r.id] || 0) + n; snd('jingle_win');
    U.res = { ok: true, pill: a.r.pill, n, hits: 0, p: 1, lianzhu: a.lianzhu, one }; U.phase = 'result'; U.slots = Array(7).fill(null); U.pick = null; U.say = ''; U.fire = null; }
  function startFireOld(a) { U.phase = 'fire'; U.fire = { a, i: 0, marks: [], t0: performance.now(), stop: null, z: ZW.map(w => .08 + Math.random() * (.84 - w)) }; snd('ui_open'); }
  function finish() { const f = U.fire, a = f.a, hits = f.marks.filter(Boolean).length, p = rate();
    for (const id of U.slots) if (id) take(id, 1);
    const ok = Math.random() < p; if (ok) { addItem(a.r.pill, a.n); const m = A().made; m[a.r.id] = (m[a.r.id] || 0) + a.n; snd('jingle_win'); } else snd('ui_cancel');
    U.res = { ok, pill: a.r.pill, n: a.n, hits, p, lianzhu: a.lianzhu }; U.phase = 'result'; U.slots = Array(7).fill(null); U.pick = null; U.say = ''; U.fire = null; }

  try { S.overlay.push({ draw() { try { draw(); } catch (e) { console.warn('R957', e); try { ctx.restore(); } catch (e2) {} } } }); } catch (e) {}
  try { cv.addEventListener('pointerdown', e => { if (!U.open) return; e.stopImmediatePropagation(); e.preventDefault(); U.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}
  async function open() { if (U.open || (typeof battle !== 'undefined' && battle)) return; kitLoad(); artLoad();
    const got = autoLearn(); const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    Object.assign(U, { open: true, taps: [], phase: 'board', fire: null, res: null, pick: null, say: got.length ? '参悟了行囊里的丹方：' + got.join('、') : '', t0: performance.now(), slots: Array(7).fill(null) });
    if (!U.rid) U.rid = (RECIPES.find(known) || RECIPES[0]).id; snd('ui_open');
    try { for (;;) { await nextFrame(); const tp = U.taps.shift(); if (!tp || !kitReady()) continue; if (inR(tp, CLOSE) && U.phase !== 'fire') break; tap(tp); } }
    finally { U.open = false; world.locked = lock0; S.hud = hud0; try { input.tapped = null; } catch (e) {} snd('ui_click'); } }

  // ---------- 测试面板「支线 · 玄天城」多两个按钮 ----------
  if (window.SQ_TEST_LIST && window.SQ_GO) { const L0 = SQ_TEST_LIST, G0 = SQ_GO, F1 = { id: 'al957_scene', name: '炼丹·传心经那一段' }, F2 = { id: 'al957_open', name: '炼丹·直接开丹炉' };
    window.SQ_TEST_LIST = () => { const out = L0(); const g = out.find(([n]) => n === '玄天城'); if (g) g[1] = g[1].concat([F1, F2]); else out.push(['玄天城', [F1, F2]]); return out; };
    window.SQ_GO = id => { if (id === F1.id) { G0('dx_east'); try { const f = F(); f.sq.dx_east = { s: 3, n: 6 }; f.dx_end = 'east'; delete f.al957; } catch (e) {} setTimeout(() => toastT('东厢朝南已了结（好结局）—— 跟丹霞堂掌柜说话，看传心经', 4000), 300); return; }
      if (id === F2.id) { test(); return; } return G0(id); }; }
  function test(all) { const a = A(); a.learned = 1; for (const r of RECIPES) a.known[r.id] = 1; for (const id of HERBS) addItem(id, 10); setTimeout(() => open(), 200); }
  window.R957 = { open, U, RECIPES, HERBS, HWX, analyze, fill, tap, scene, test, A, seat, B_GO, B_FILL, B_AGAIN, cardR, stripR };
})();

// ---------- R959 图标：r957i/<id>.webp（Codex 画）；新丹方共用一张纸页；图没到退回原画法 ----------
(function () {
  const IM = {}, OWN = /^(p_dinghun|p_chiyang|p_xuangui|h957_[a-z]+|bk957_[a-z]+|f957_[a-z]+)$/;
  const file = id => id.startsWith('f957_') ? 'f957_huiling' : id;
  const get = id => { const f = file(id); let o = IM[f]; if (!o) { o = IM[f] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r957i/' + f + '.webp?v=1'; try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) {
    const im = OWN.test(id) && get(id); if (!im) return orig.apply(this, arguments);
    try { ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = 'rgba(200,170,110,.55)'; ctx.stroke();
      const s2 = r * 2.05; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s2 / 2, y - s2 / 2, s2, s2); ctx.restore(); } catch (e) { try { ctx.restore(); } catch (e2) {} }
  })(itemIcon);
})();
