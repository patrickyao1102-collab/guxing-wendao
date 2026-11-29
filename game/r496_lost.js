// ================= R496 · 万妖塔一层（彼岸花海）两个「迷路人」普通支线（只进测试版）=================
// 作者 11-29：昨晚那版三个人、每人一条带选择 / 转折 / 特殊战斗 / 收尾台词的支线太重了（做多了，心魔那条就不稀罕了）。改成：
//   · 只留两个人，都是普通接任务：找他接 → 去办 → 回来交 → 给奖励。不放演出、不打特殊战斗、不分支、不淡出。
//   外苑 · 打更的老人 陈伯（图：library_elder）——入口东边的死胡同。灯一亮花魇就来扑，托你打掉 4 只花魇。
//         计数挂在普通战斗（地图上的明雷）打赢上：游戏支线表自带的 kill 计数（SQ_ON_WIN，perEnemy），一层外苑 / 中苑 / 内苑打到的花魇都算。
//         奖励：《剑诀·卷三》+ 灵石 200 + 修为 300（本想给《凝神》，但叶孤星在天剑后山打猎时已经白得了凝神，换成卷三）。
//   内苑 · 醒着的书生 宋知远（图：scribe）——西边入梦百姓中间。新娘婉娘的衔珠银燕簪插在绛蘅鬓边，托你拿回来。
//         打赢绛蘅（一层首领，tw_clear_1）后，等战后剧情、菜单都收完，自动走 itemGet 得到「衔珠银燕簪」；接任务前就打过绛蘅的，接下当场得到。
//         奖励：《疾风》辅助（云霆，15 级参悟）+ 灵石 300 + 修为 500。
//   丹方：游戏里只有一张「丹方·定魂安魄丹」，已经放在一层内苑宝箱里（作者定的规矩：丹方一层最多一张），这里不再给，给技能书 + 灵石 / 修为。
//   （昨晚的提桶姑娘阿芜整条删掉：她那条要先救温行舟才能打水，和心魔线缠在一起。）
// 任务记录：挂进游戏的支线表（SQ_DEFS：行囊 · 任务页 / 右上任务栏 / 头顶 ！？ 都走支线那一套）。东西一律走 itemGet；不放声音。
// 老存档：昨晚的 r496_geng / r496_tong / r496_zan 三条任务记录和 S.flags.r496 旧字段一律清掉；昨晚发的三件饰物（铜更签 / 红绳结 / 苦莲子串）
//         从行囊和身上（叶孤星的属性一并扣回）、同伴身上收走，按原售价折成灵石。
// 测试面板：「迷路人：传到外苑（陈伯）」「迷路人：传到内苑（宋知远）」「迷路人：两个任务重置」。
(function () {
  if (typeof TMAPS === 'undefined' || !window.SQ_DEFS || typeof tileSetMap !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const R = () => { const f = F(); if (!f.r496 || !f.r496.v2) f.r496 = { v2: 1 }; return f.r496; };
  const st = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });   // s：0 未接 / 1 去办 / 3 完成；n：陈伯那条是打了几只
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };
  const curZ = () => zoneOf(typeof world !== 'undefined' && world && world.mapName);
  const MAPN = z => 'wyt_f1' + z;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const L = async arr => { for (const [w, t] of arr) await say(w, t); };
  const cleared = () => !!(F().tw_clear_1 || (window.TOWER_STORY && TOWER_STORY.cleared && TOWER_STORY.cleared(1)));
  const ZAN = 'k_r496_zan', NEED = 4;

  // ---------- 老存档兼容：昨晚三条任务的记录 + 三件饰物 ----------
  const OLD_Q = ['r496_geng', 'r496_tong', 'r496_zan'];
  const OLD_ACC = { c_r496_gengqian: { spd: 3, maxhp: 50, def: 2 }, c_r496_hongsheng: { maxhp: 70, def: 3 }, c_r496_kulian: { maxmp: 40, def: 3, spd: 2 } };
  function migrate() { try { if (typeof S === 'undefined' || !S.flags) return; const f = S.flags;
      if (f.sq) for (const id of OLD_Q) if (f.sq[id]) delete f.sq[id];
      if (f.r496 && !f.r496.v2) f.r496 = { v2: 1 };
      const h = S.hero; if (!h) return; let gold = 0;
      if (h.bag) for (const id in OLD_ACC) if (h.bag[id]) { gold += 120 * h.bag[id]; delete h.bag[id]; }
      if (h.equip) for (const s in h.equip) { const id = h.equip[s]; if (!OLD_ACC[id]) continue; for (const [k, v] of Object.entries(OLD_ACC[id])) if (typeof h[k] === 'number') h[k] -= v;
        h.equip[s] = null; gold += 120; h.hp = Math.min(h.hp, h.maxhp); h.mp = Math.min(h.mp, h.maxmp); }
      for (const e of Object.values(S.allyEq || {})) if (e) for (const s in e) if (OLD_ACC[e[s]]) { e[s] = null; gold += 120; }
      if (gold) h.gold = (h.gold || 0) + gold;
    } catch (e) { console.warn('R496 migrate', e); } }

  // ---------- 说话的人：名字颜色（没有立绘，只出名字） ----------
  try { for (const [k, c] of [['打更的老人', '#e8d6a8'], ['陈伯', '#e8d6a8'], ['醒着的书生', '#cfe0f4'], ['宋知远', '#cfe0f4']]) SPEAKERS[k] = SPEAKERS[k] || { p: '', color: c }; } catch (e) {}

  // ---------- 任务物品：衔珠银燕簪（交给宋知远就收走） ----------
  ITEM_DB[ZAN] = { name: '衔珠银燕簪', price: 0, sell: 0, desc: '绛蘅倒下时从鬓边滑落的一支银簪，簪头一只小银燕，嘴里衔着一粒珠子。是宋知远下聘时送给新娘婉娘的。' };

  // ---------- 给东西：itemGet ----------
  async function gain(title, items, gold, exp) {
    const h = S.hero, lv0 = h.lv, show = [];
    for (const [id, n] of items) { if (!ITEM_DB[id]) continue; addItem(id, n); const it = ITEM_DB[id]; show.push({ icon: 'item:' + id, id, name: it.name, count: '×' + n, desc: it.desc || '' }); }
    if (gold) { h.gold = (h.gold || 0) + gold; show.push({ icon: 'gold', name: '灵石', count: '×' + gold }); }
    if (show.length) { if (window.itemGet) await itemGet(show, title); else await showPanel(title, show.map(s => '!' + s.name + ' ' + s.count)); }
    if (exp) { const ups = typeof gainExp === 'function' ? gainExp(exp) : 0; toast('修为 +' + exp, 1800); if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0); }
  }

  // ---------- 任务记录：挂进支线表 ----------
  const QA = { id: 'r496_chen', name: '【万妖塔】灯下的花魇', giver: [MAPN('a'), '打更的老人'], where: '万妖塔一层 · 彼岸花海外苑 · 入口东边 · 打更的老人',
    type: 'kill', kill: { maps: [MAPN('a'), MAPN('b'), MAPN('c')], mobs: ['tw_huayan'] }, perEnemy: true, n: NEED, r496: 1,
    reward: { items: [['juan3', 1]], gold: 200, exp: 300 },
    desc: '城里打了三十年更的陈伯，三更天靠着城墙打了个盹，被梦丝牵进了花海。他的灯一亮，花魇就来扑。' };
  Object.defineProperty(QA, 'goal', { enumerable: true, get() { const s = st(QA.id); return s.n >= NEED ? '回入口东边，告诉陈伯花魇打完了' : '在彼岸花海打掉 ' + NEED + ' 只花魇'; } });
  const QC = { id: 'r496_song', name: '【万妖塔】衔珠的小燕子', giver: [MAPN('c'), '醒着的书生'], where: '万妖塔一层 · 彼岸花海内苑 · 西边入梦百姓中间 · 醒着的书生',
    type: 'item', item: ZAN, n: 1, r496: 1,
    reward: { items: [['bk_yunting_jifeng', 1]], gold: 300, exp: 500 },
    desc: '成亲那夜，宋知远的新娘婉娘被梦丝牵进花海，他攥着梦丝跟了进来。婉娘那支衔珠银燕簪，如今插在绛蘅的鬓边。' };
  Object.defineProperty(QC, 'goal', { enumerable: true, get() { return itemCount(ZAN) >= 1 ? '把银簪带回内苑西边，交给宋知远' : '打赢花树下的绛蘅，拿回她鬓边的银簪'; } });
  SQ_DEFS.push(QA, QC);
  const ready = q => q.type === 'kill' ? st(q.id).n >= q.n : itemCount(q.item) >= q.n;

  async function accept(q) { const k = await choose('支线 · ' + q.name.replace(/^【[^】]*】/, ''), ['接下', '先不管']); if (k !== 0) return false;
    const s = st(q.id); s.s = 1; s.n = 0; toast('接取支线：' + q.name.replace(/^【[^】]*】/, '') + ' —— ' + q.goal, 2600); return true; }
  async function turnIn(q, title) { const s = st(q.id); s.s = 3; s.n = q.n;
    if (q.type === 'item') { const h = S.hero; h.bag[q.item] = (h.bag[q.item] || 0) - q.n; if (h.bag[q.item] <= 0) delete h.bag[q.item]; }
    const W = q.reward; await gain(title, W.items, W.gold, W.exp); }

  // =====================================================================================
  // 外苑 · 陈伯：打 4 只花魇
  // =====================================================================================
  // 11-29 作者：台词要完整、交代前因后果——先照面、问来历，陈伯说清楚怎么进的塔，再提请求，叶孤星应下。
  const TA = {
    meet: [['打更的老人', '（提着灯，对着花墙念数）……三百一十二，三百一十三。又是这堵墙。'],
      ['叶孤星', '老人家？这里是万妖塔，寻常人进不来的，你怎么会在这儿？'],
      ['陈伯', '（吓了一跳，举灯照过来）……是活人。小老儿姓陈，在城里打了三十年更。那夜三更天，靠着城墙打了个盹，梦里还在走街打更，一睁眼，就走进这片花里了。'],
      ['云霆', '……梦丝。'],
      ['陈伯', '许是梦里也只是打更，没什么舍不得的，倒没睡沉。出不去也就罢了，就怕那些花魇——我这灯一亮，它们就扑过来。两位要往里走的话，能顺手替我打掉几只么？四只就够。']],
    again: [['陈伯', '……三百一十三。哦，是两位。花魇那事，得空的话……']],
    yes: [['叶孤星', '好。老人家就在这儿等着，别乱走。'],
      ['陈伯', '粉扑扑、飘着走的那种就是。当心些。']],
    no: [['叶孤星', '老人家，我们得先赶路。'],
      ['陈伯', '……也是，你们有你们的事。']],
    wait: () => [['陈伯', '花丛里还有动静，它们还在。（' + Math.min(NEED, st(QA.id).n) + ' / ' + NEED + '）']],
    done: [['叶孤星', '老人家，附近的花魇打干净了。'],
      ['陈伯', '（侧耳听了听花丛）……是静了。进来这么久，头一回灯底下没东西扑。这本册子是在花根底下捡的，像是讲剑的，你们用得上。'],
      ['叶孤星', '多谢。等我们破了这一层，梦丝一散，您就能回城了。'],
      ['陈伯', '那我接着打更，等着。听见梆子响，就是我还在。']],
    idle: [['陈伯', '笃——笃笃。小心火烛——']] };
  async function talkA() { const s = st(QA.id), r = R();
    if (s.s === 3) { await L(TA.idle); return true; }
    if (s.s === 0) { if (!r.metA) { r.metA = 1; await L(TA.meet); } else await L(TA.again); await L((await accept(QA)) ? TA.yes : TA.no); return true; }
    if (!ready(QA)) { await L(TA.wait()); return true; }
    world.locked = true; try { await L(TA.done); await turnIn(QA, '陈伯的谢礼'); } finally { world.locked = false; } return true; }

  // =====================================================================================
  // 内苑 · 宋知远：从绛蘅身上拿回银簪
  // =====================================================================================
  // 11-29 作者：同上。宋知远先说清楚是谁、怎么进的塔、为什么醒着，再说簪子的事。
  const TC = {
    meet: [['醒着的书生', '别过来——（看清了来人）……是活人？'],
      ['叶孤星', '在下叶孤星，天剑宗弟子，来闯这一层的。这里是万妖塔，你怎么进来的，又怎么还醒着？'],
      ['宋知远', '在下宋知远。成亲那夜，拙荆婉娘睡下没多久，枕边就冒出一缕红丝，牵着她往外走。我攥着那根丝不放，一路被拖着，再回过神，就和她一起在这花海里了。'],
      ['宋知远', '她就睡在这些人中间，怎么也叫不醒。我不敢睡，怕一睡就跟他们一样。'],
      ['宋知远', '前几日我远远看见花树下那个花妖，鬓边插着婉娘的银簪——簪头一只衔珠的小燕子，是我下聘时送的。叶兄若要去会那花妖，能替我把簪子拿回来么？']],
    again: [['宋知远', '（掐了一下手背）……醒着。叶兄，那支簪子……']],
    yes: [['叶孤星', '好，簪子我替你拿回来。你守着她，别睡。'],
      ['宋知远', '（深深一揖）多谢叶兄。']],
    no: [['叶孤星', '宋兄，我们眼下还顾不上。'],
      ['宋知远', '……是在下唐突了。']],
    had: [['叶孤星', '衔珠的小燕子……打完花妖那会儿，花树根下滑落过一支银簪，我顺手收着了。（翻出行囊）是这支么？']],
    wait: [['宋知远', '花妖在内苑尽头的花树下。衔珠的小燕子，叶兄别认错了。']],
    done: [['叶孤星', '宋兄，你看是不是这支。'],
      ['宋知远', '（接过银簪，手抖得厉害）……是她的。燕子嘴里那颗珠子，还是我亲手穿上去的。'],
      ['宋知远', '花妖倒了，梦丝该散了。我拿着簪子在这儿等她醒。'],
      ['云霆', '……会醒的。'],
      ['宋知远', '（从怀里取出一本薄册）这是我从前抄的一卷身法，我一个读书人用不上，送给这位兄台吧。']],
    idle: [['宋知远', '（银簪攥在手里，坐得笔直）……醒着呢。']] };
  async function giveZan(title) { const r = R(); if (r.zanGot) return; r.zanGot = 1; await gain(title, [[ZAN, 1]], 0, 0); toast('支线 · ' + QC.name.replace(/^【[^】]*】/, '') + '：回去找宋知远', 2600); }
  async function talkC() { const s = st(QC.id), r = R();
    if (s.s === 3) { await L(TC.idle); return true; }
    if (s.s === 0) { if (!r.metC) { r.metC = 1; await L(TC.meet); } else await L(TC.again);
      if (!(await accept(QC))) { await L(TC.no); return true; } await L(TC.yes);
      if (cleared() && !r.zanGot && itemCount(ZAN) < 1) { await L(TC.had); await giveZan('花树根下'); } return true; }
    if (!ready(QC)) { await L(TC.wait); return true; }
    world.locked = true; try { await L(TC.done); await turnIn(QC, '宋知远的谢礼'); } finally { world.locked = false; } return true; }

  // 打赢绛蘅后：等战后剧情、菜单、对话都收完，再给银簪（itemGet）
  const calm = () => S.hero && world.map && !battle && !dialog && !choice && !world.locked && !S.menu && S.hud !== false && (typeof sysPanel === 'undefined' || !sysPanel) && S.fade === 0 && (!window.LOADING_SHOWN || LOADING_SHOWN() === 0);
  let giving = false;
  setInterval(async () => { migrate();
    if (giving) return; try { const s = (F().sq || {})[QC.id]; if (!s || s.s !== 1 || !cleared() || R().zanGot || !calm()) return;
      giving = true; await giveZan('绛蘅鬓边'); } catch (e) { console.warn('R496 zan', e); } giving = false; }, 900);

  // =====================================================================================
  // 摆进地图：人（现成的 npc_map_atlas 图）
  // =====================================================================================
  //   外苑 (11,13)：入口东边那格死胡同（只通入口，不挡路）；内苑 (5,8)：西边 3×2 空地（北边一行照样走得过去）
  const POS = { a: [2790, 3240], c: [1250, 2000] };
  const NPC = { a: { cx: 'library_elder', name: '打更的老人', talk: talkA, dir: -1 }, c: { cx: 'scribe', name: '醒着的书生', talk: talkC, dir: 1 } };
  function npcs(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def) return; def.npcs = (def.npcs || []).filter(n => !n.r496);
    const o = NPC[z]; if (!o) return; const [c, r] = P(POS[z][0], POS[z][1]);
    def.npcs.push({ key: 'none', cx: o.cx, c, r, name: o.name, h: 118, wander: false, dir: o.dir, r496: z, _sq: [() => false], talk: async () => { try { await o.talk(); } catch (e) { console.warn('R496', e); world.locked = false; } return true; } }); }
  tileSetMap = (orig => function (m) { if (zoneOf(m)) { try { migrate(); npcs(m); } catch (e) { console.warn('R496', e); } } return orig.apply(this, arguments); })(tileSetMap);

  // ---------- 右上任务栏：「去办」这一步的带路 ----------
  function goal(id) { const s = st(id); if (s.s !== 1) return undefined; const z = curZ();
    if (id === QA.id) { if (ready(QA)) return undefined; if (z) return { side: true, map: world.mapName, msg: '碰上地上飘着的花魇就打（' + s.n + ' / ' + NEED + '）' }; return undefined; }
    if (id === QC.id) { if (ready(QC)) return undefined; if (z) return { side: true, map: world.mapName, msg: '绛蘅在内苑尽头的花树下，打赢她就能拿回银簪' }; return undefined; } }
  function install() { const Q2 = window.R140Q; if (!Q2 || !Q2.GO) return false;
    for (const id of [QA.id, QC.id]) if (!Object.getOwnPropertyDescriptor(Q2.GO, id)) Object.defineProperty(Q2.GO, id, { configurable: true, enumerable: true, get() { try { return goal(id); } catch (e) { return undefined; } } });
    return true; }
  if (!install()) { const iv = setInterval(() => { if (install()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 60000); }

  // ---------- 测试面板 ----------
  const TP = { a: [2560, 3200, 'right'], c: [1080, 2000, 'right'] };
  function tp(z) { const [x, y, f] = TP[z]; try { dialog = null; choice = null; } catch (e) {} S.started = true; S.fade = 0; world.locked = false;
    if (world.map) S.scene = drawMap; else { const t0 = Date.now(), iv = setInterval(() => { if (world.map) { S.scene = drawMap; clearInterval(iv); } else if (Date.now() - t0 > 30000) clearInterval(iv); }, 100); }   // 从标题画面直接点：地图还没载好时先别切到画地图
    if (typeof goMap === 'function') goMap(MAPN(z), ...P(x, y), f); else tileSetMap(MAPN(z), ...P(x, y), f); }
  function reset() { const f = F(); if (f.sq) for (const id of [QA.id, QC.id].concat(OLD_Q)) delete f.sq[id]; f.r496 = { v2: 1 };
    try { delete S.hero.bag[ZAN]; } catch (e) {}
    if (curZ() && world.player) { const p = world.player; tileSetMap(world.mapName, ...P(p.x, p.y), 'down'); } toast('两个迷路人的任务已重置', 1800); }
  try { const add = () => { const pan = document.getElementById('dbgPanel'); if (!pan || pan.querySelector('[data-r496]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔一层两个迷路人（陈伯 / 宋知远）'; h.setAttribute('data-r496', '1');
      const row = document.createElement('div'); row.className = 'row';
      const mk = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { pan.hidden = true; try { fn(); } catch (e) { console.warn('R496 test', e); } }; row.appendChild(b); };
      mk('迷路人：传到外苑（陈伯）', () => tp('a')); mk('迷路人：传到内苑（宋知远）', () => tp('c')); mk('迷路人：两个任务重置', reset);
      pan.appendChild(h); pan.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r496]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R496 = { POS, TA, TC, QA, QC, st, R, tp, reset, migrate, talkA, talkC, ready, ZAN };
})();
