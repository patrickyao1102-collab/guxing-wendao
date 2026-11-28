// ================= R496 · 万妖塔一层（彼岸花海）三苑各一个「迷失的人」小支线（只进测试版）=================
// 来由：主会话派的活——外苑 / 中苑 / 内苑各放一个迷在梦里的人，各带一个 2～4 步的小任务；写法学 R427 的温行舟（心魔）那段：有情绪、有转折、有小选择。
//   外苑 · 打更的老人 陈伯（图：library_elder，提灯老者）——入口东边的死胡同。一年来绕着外苑走，每回三百一十三步走回这堵墙，看不见身后的牌楼。
//         找回他丢的竹梆子（东边破纱灯旁，碰上就有两只花魇）→ 还给他、替他敲梆子（敲一声 / 敲五更）→ 他看见了门，却不肯走（要守着城里还睡着的人）。
//   中苑 · 提桶的姑娘 阿芜（图：woman_well，提桶姑娘）——忘川泉北边的小台子。听信「喝一口就忘」的传言，坐了三天，桶还是空的。
//         找回她娘系红绳的木梳（泉西北花丛边）→ 梳子上的头发大半白了（梦里的日子快）、回答她「娘梦里过得好吗」→ 替她打一桶泉水（泉边梦丝没解开不行，要先救温行舟）
//         → 她喝了，没忘，也不想忘了，提着水回家等娘。
//   内苑 · 醒着的书生 宋知远（图：scribe，青衫书生）——西边那片入梦百姓中间。不敢睡，一睡新娘就会在梦里劝他别找了。
//         找回新娘青禾的衔珠银燕簪（南边花丛边，梦傀守着，打一场）→ 发现她裹在人茧里 → 问他「醒着等还是睡下陪她」→ 他醒着等。
//   一层首领打过（tw_clear_1）以后，陈伯、宋知远各有一段收尾的话。
// 任务记录：挂进游戏的支线表（SQ_DEFS，行囊 · 任务页 / 右上任务栏都看得到，进度按步数算）；头顶的「！/？」照支线的规矩画。
// 东西一律走 itemGet；人物图用现成的 npc_map_atlas（不新画）；不放声音；进度存在 S.flags.sq[id]（支线同一套）+ S.flags.r496。
// 测试面板：「迷路人：传到外苑 / 中苑 / 内苑」三个按钮 + 「迷路人：三个任务重置」。
(function () {
  if (typeof TMAPS === 'undefined' || !window.SQ_DEFS || typeof tileSetMap !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const R = () => { const f = F(); return f.r496 || (f.r496 = { v: {} }); };
  const st = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });   // s：0 未接 / 1 去办 / 2 回去找他 / 3 完成；n：做完几步
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };
  const curZ = () => zoneOf(typeof world !== 'undefined' && world && world.mapName);
  const MAPN = z => 'wyt_f1' + z;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const L = async arr => { for (const [w, t] of arr) await say(w, t); };
  const cleared = () => !!(F().tw_clear_1 || (window.TOWER_STORY && TOWER_STORY.cleared && TOWER_STORY.cleared(1)));
  const pick1 = A => A[Math.floor(Math.random() * A.length)];

  // ---------- 站位（世界坐标，脚底）：都在可走、不堵路的地方 ----------
  //   外苑 (11,13)：入口东边那格死胡同（只通入口，不挡任何路）；中苑 (6,3)：忘川泉北边 3×2 的小台子北沿；内苑 (5,8)：西边 3×2 空地（北边一行照样走得过去；让开脚边那把系绳木梳）。
  const POS = { a: [2790, 3240], b: [1560, 850], c: [1250, 2000] };
  // 要去的地方（任务那一步才出现的隐形点 + 地上一点微光）：外苑破纱灯旁 / 中苑系绳木梳 / 中苑泉眼（泉北头、小桥上游）/ 内苑衔珠银燕簪
  const SPOT = { bangzi: ['a', 4570, 1752], comb: ['b', 640, 806], water: ['b', 1290, 1100], zan: ['c', 2561, 2812] };
  { try { const M = window.R473I && R473I.meta && R473I.meta(); const o = M && M.objs.find(o => o.id === 'x_hairpin_2_11_12'); if (o && o.bx) SPOT.zan = ['c', o.bx, o.by + 5]; } catch (e) {} }

  // ---------- 说话的人：名字颜色（没有立绘，只出名字） ----------
  try { for (const [k, c] of [['打更的老人', '#e8d6a8'], ['陈伯', '#e8d6a8'], ['提桶的姑娘', '#f2c4c0'], ['阿芜', '#f2c4c0'], ['醒着的书生', '#cfe0f4'], ['宋知远', '#cfe0f4']]) SPEAKERS[k] = SPEAKERS[k] || { p: '', color: c }; } catch (e) {}

  // ---------- 东西：三件小饰物 ----------
  Object.assign(ITEM_DB, {
    c_r496_gengqian: { name: '铜更签', slot: 'acc', spd: 3, maxhp: 50, def: 2, price: 0, sell: 120, r496: 1, desc: '打更人记时辰的铜签，一面刻着一到五更，边上磨得发亮。陈伯说：带着它，夜再长，也知道自己走到第几更了。' },
    c_r496_hongsheng: { name: '红绳结', slot: 'acc', maxhp: 70, def: 3, price: 0, sell: 120, r496: 1, desc: '阿芜从她娘的木梳背上解下来的一小截红绳，打了个死结。「系上就丢不了。」' },
    c_r496_kulian: { name: '苦莲子串', slot: 'acc', maxmp: 40, def: 3, spd: 2, price: 0, sell: 120, r496: 1, desc: '宋知远熬夜时含在嘴里的莲子，串成一串，苦得人一激灵。挂在身上，梦就近不了身。' } });
  try { if (window.WX5 && WX5.GEAR) { WX5.GEAR.c_r496_gengqian = 'jin'; WX5.GEAR.c_r496_hongsheng = 'huo'; WX5.GEAR.c_r496_kulian = 'mu'; } } catch (e) {}

  // ---------- 给东西：itemGet ----------
  async function gain(title, items, gold, exp) {
    const h = S.hero, lv0 = h.lv, show = [];
    for (const [id, n] of items) { if (!ITEM_DB[id]) continue; addItem(id, n); const it = ITEM_DB[id]; show.push({ icon: 'item:' + id, id, name: it.name, count: '×' + n, desc: it.desc || '' }); }
    if (gold) { h.gold = (h.gold || 0) + gold; show.push({ icon: 'gold', name: '灵石', count: '×' + gold }); }
    if (show.length) { if (window.itemGet) await itemGet(show, title); else await showPanel(title, show.map(s => '!' + s.name + ' ' + s.count)); }
    if (exp) { const ups = typeof gainExp === 'function' ? gainExp(exp) : 0; toast('修为 +' + exp, 1800); if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0); }
  }
  const REWARD = {
    r496_geng: { items: [['c_r496_gengqian', 1], ['h_bahua', 2], ['q_jing', 1]], gold: 150, exp: 260 },
    r496_tong: { items: [['c_r496_hongsheng', 1], ['h_wangyou', 3], ['h_mengtan', 1]], gold: 150, exp: 300 },
    r496_zan: { items: [['c_r496_kulian', 1], ['h_mengtan', 2], ['q_jing', 2]], gold: 200, exp: 400 } };

  // ---------- 任务记录：挂进支线表 ----------
  const Q = (o, goals) => { const q = Object.assign({ type: 'kill', kill: { maps: ['__r496__'], mobs: ['__r496__'] }, reward: REWARD[o.id], r496: 1 }, o);
    Object.defineProperty(q, 'goal', { enumerable: true, get() { const s = st(o.id); return goals[Math.min(goals.length - 1, s.n)] || goals[0]; } }); SQ_DEFS.push(q); return q; };
  const QA = Q({ id: 'r496_geng', name: '【万妖塔】敲更的人', giver: [MAPN('a'), '打更的老人'], where: '万妖塔一层 · 彼岸花海外苑 · 入口东边 · 打更的老人', n: 2, cond: () => !!R().v.a,
    desc: '城里打了三十年更的陈伯，跟着睡梦里出城的百姓进了花海，绕着外苑走了一年，总也看不见出口。' },
    ['去外苑东边、有盏破纱灯的那条走道上，找陈伯丢的竹梆子', '把竹梆子还给入口东边的陈伯']);
  const QB = Q({ id: 'r496_tong', name: '【万妖塔】空桶', giver: [MAPN('b'), '提桶的姑娘'], where: '万妖塔一层 · 彼岸花海中苑 · 忘川泉北边 · 提桶的姑娘', n: 4, cond: () => !!R().v.b,
    desc: '阿芜听说喝一口忘川泉就能忘掉最疼的事，在泉边坐了三天，桶还是空的。' },
    ['去忘川泉西北的花丛边，找阿芜她娘那把系红绳的木梳', '把木梳带回给泉北边的阿芜', '去忘川泉北头的泉眼（小桥上游），替阿芜打一桶水', '把泉水提回给阿芜']);
  const QC = Q({ id: 'r496_zan', name: '【万妖塔】醒着的人', giver: [MAPN('c'), '醒着的书生'], where: '万妖塔一层 · 彼岸花海内苑 · 西边入梦百姓中间 · 醒着的书生', n: 2, cond: () => !!R().v.c,
    desc: '宋知远的新娘青禾成亲那夜睡进了花里。他攥着一根梦丝找到内苑，不敢合眼。' },
    ['去内苑南边的花丛边，找青禾那支衔珠银燕簪', '把银簪带回给西边的宋知远']);

  // ---------- 打一场 ----------
  async function fight(z) {
    await fadeOut(220); let pr;
    if (z === 'c' && window.R474NY && R474NY.fight) pr = R474NY.fight(['meng_pu', 'meng_kui'], { title: '万妖塔 · 第一层 · 内苑', revive: false });
    else pr = TOWER.fightMobs(1, z === 'c' ? ['tw_mengkui', 'tw_mengkui'] : ['tw_huayan', 'tw_huayan']);
    await fadeIn(260); const win = await pr; S.scene = drawMap; await fadeIn(240);
    if (win !== true) { try { partyRevive(.3); } catch (e) {} return false; }
    return true;
  }
  const step = (id, s, n, msg) => { const o = st(id); o.s = s; o.n = n; if (msg) toast(msg, 2600); syncSpots(); };
  async function accept(q, yes) { const k = await choose('支线 · ' + q.name.replace(/^【[^】]*】/, ''), [yes, '先不管']); if (k !== 0) return false;
    step(q.id, 1, 0, '接取支线：' + q.name.replace(/^【[^】]*】/, '')); return true; }

  // =====================================================================================
  // 外苑 · 打更的老人
  // =====================================================================================
  const TA = {
    meet: [['', '（死胡同尽头，一个穿褪色号衣的老人面朝花墙站着，手里提着一盏灯，嘴里念念有词。）'],
      ['打更的老人', '……三百一十一，三百一十二，三百一十三。——又是这堵墙。'],
      ['叶孤星', '老人家？'],
      ['打更的老人', '（猛地回过身，灯晃了一下）活……活人？你们也是来找出口的？'],
      ['陈伯', '小老儿姓陈，在城里打了三十年的更。那年花开进了城，一城的人睡下去，第二天一早，全都闭着眼睛往城外走。'],
      ['陈伯', '我拦不住，就提着灯跟在后头。走着走着，就进了这园子。'],
      ['陈伯', '我数过了，这园子不管怎么绕，三百一十三步，准走回这堵墙跟前。出去的门，我找了一年。'],
      ['叶孤星', '（回头看了一眼）……门就在你身后。我们刚从那儿进来。'],
      ['陈伯', '（转过身，提着灯照了很久）……哪儿？那儿只有花。'],
      ['云霆', '……他看不见。'],
      ['星旋', '梦丝缠进眼睛里了。心里不肯走的人，眼睛就替他把门藏起来。'],
      ['陈伯', '胡说，我怎么会不肯走……'],
      ['陈伯', '（声音低了下去）……灯我一直点着。可梆子丢了。没有梆子，打更的就不知道自己走到了第几更。'],
      ['陈伯', '那晚被花妖追，丢在东边那条道上了，旁边有盏扯破的纱灯。后生，帮我找找？']],
    again: [['陈伯', '……三百一十二，三百一十三。后生，梆子的事，你们要是得空……']],
    yes: [['陈伯', '好，好。那边花妖多，你们当心。']],
    no: [['陈伯', '……也是。你们有你们的路。']],
    wait: [['陈伯', '东边，有盏破纱灯的那条道。……三百一十二，三百一十三。']],
    find: [['', '（一盏被扯破的红纱灯旁边，半埋着一只竹梆子。梆身磨得发亮，系绳上打着一个旧结。）'], ['叶孤星', '是这个。'],
      ['', '（手刚碰到梆子，花丛里一阵窸窣，两团花魇从花根底下钻了出来。）'], ['星旋', '它们守着这东西呢——敲得响的东西，花妖最不喜欢。']],
    findLose: [['星旋', '……先退一步，喘口气再来。梆子跑不了。']],
    findWin: [['', '（花魇散成一地落花。）'], ['叶孤星', '拿回去给陈伯。']],
    back: [['陈伯', '（双手接过梆子，摩挲了好一会儿）……是它。三十年了，握把上都是我的手印。'], ['陈伯', '后生，替我敲一下吧。我手抖，怕敲不响。']],
    knock1: [['', '（笃——。）'], ['', '（梆声在花海里荡开，很远，很远。花墙上的落瓣簌簌地往下掉。）']],
    knock5: [['', '（笃。笃。笃。笃。笃。）'], ['陈伯', '五更……是天亮的更。'], ['', '（梆声在花海里荡开，很远，很远。花墙上的落瓣簌簌地往下掉。）']],
    see: [['陈伯', '（他慢慢转过身，看着那座牌楼，像是头一回看见）……真有门。就在我身后，三步远。'],
      ['陈伯', '一年了。我天天走到这儿，就差回一下头。'],
      ['叶孤星', '那就走吧。外头天亮着。'],
      ['陈伯', '（把梆子别回腰里，摇了摇头）……不走了。'],
      ['陈伯', '打更的，一夜要把全城走遍，敲完五更，才能收了梆子回家。城里的人都还在这塔里睡着，我先回去，算哪门子打更的？']],
    pushGo: [['叶孤星', '你一个人，敲不醒他们的。'], ['陈伯', '敲不醒也得敲。总得有个声儿，让他们在梦里也知道——外头还有人守着夜。']],
    askTill: [['叶孤星', '你打算敲到什么时候？'], ['陈伯', '（笑了，满脸的褶子挤在一处）敲到你们把那花妖打趴下的那天。那天我敲五更，喊一嗓子「天亮喽」，挨家挨户叫他们起床。']],
    gift: [['陈伯', '这几样是我一路上捡的，我留着没用。还有这根铜更签，你拿着——夜再长，也知道自己走到了第几更。']],
    bye: [['云霆', '……保重。'], ['陈伯', '去吧，往里走。听见梆子响，就是我在。']],
    idle: [[['陈伯', '笃——笃笃。小心火烛——']], [['陈伯', '……二更了。里头的路，你们走得还顺？']], [['陈伯', '牌楼还在。我每走一圈，都回头看它一眼。']]],
    dawn: [['', '（梆子敲得又急又响。）'], ['陈伯', '五更——天亮喽——！'], ['陈伯', '后生，花树倒了，是不是？……我听见里头有人醒了，有人哭，有人笑。'], ['陈伯', '我再走一圈，敲完这一遍，就回家。']] };
  async function talkA() { const s = st(QA.id), r = R();
    if (s.s === 3) { if (cleared()) await L(TA.dawn); else await L(pick1(TA.idle)); return true; }
    if (s.s === 0) { if (!r.metA) { r.metA = 1; await L(TA.meet); } else await L(TA.again); if (await accept(QA, '帮他找梆子')) await L(TA.yes); else await L(TA.no); return true; }
    if (s.s === 1) { await L(TA.wait); return true; }
    // 还梆子
    world.locked = true;
    try { await L(TA.back); const k = await choose('竹梆子', ['敲一声', '敲五下（五更，天亮的更）']); r.knock = k; await L(k === 1 ? TA.knock5 : TA.knock1);
      await L(TA.see); const c = await choose('陈伯', ['劝他一起出塔', '问他要敲到什么时候']); r.chenAns = c; await L(c === 0 ? TA.pushGo : TA.askTill);
      await L(TA.gift); step(QA.id, 3, QA.n); const W = REWARD[QA.id]; await gain('陈伯', W.items, W.gold, W.exp); await L(TA.bye); }
    finally { world.locked = false; } return true; }
  async function spotBangzi() { if (st(QA.id).s !== 1) return; world.locked = true;
    try { await L(TA.find); const win = await fight('a'); if (!win) { await L(TA.findLose); return; }
      await L(TA.findWin); step(QA.id, 2, 1, '支线：把梆子还给陈伯'); } finally { world.locked = false; } }

  // =====================================================================================
  // 中苑 · 提桶的姑娘
  // =====================================================================================
  const TB = {
    meet: [['', '（泉北的石阶边站着个十六七岁的姑娘，手里提着一只木桶，桶是空的。她望着底下那道泉水，望了很久。）'],
      ['提桶的姑娘', '你们也是来喝忘川水的？'],
      ['叶孤星', '忘川水？'],
      ['提桶的姑娘', '城里人都这么说——花海里有一眼泉，喝一口，最疼的那件事就忘了。'],
      ['阿芜', '我叫阿芜。我娘那夜睡进了花里，我跟着她的脚印走，走着走着，就到了这儿。一路上捡着的，全是别人掉的东西，没有她。'],
      ['阿芜', '后来我想，找不着就算了。喝一口，把她忘了，就不疼了。'],
      ['阿芜', '（低头看了看桶）……可我在这儿坐了三天，桶还是空的。'],
      ['星旋', '小姑娘，这泉里是塔中灵气凝的活水，喝了只会精神些。叫人忘事？它没那个本事。'],
      ['阿芜', '（愣了一下，低头笑了）……那我这三天，是坐在这儿跟自己赌气呢。'],
      ['阿芜', '公子，能求你件事吗？我娘有把木梳，梳背上系着红绳。她说，系了绳的东西就丢不了。'],
      ['阿芜', '我在泉西北那边的花丛边瞥见过一眼，可那边……我不敢去。']],
    again: [['阿芜', '（抱着膝盖，看着泉水）……公子，那把梳子……']],
    yes: [['阿芜', '……谢谢。就在泉西北，花丛边上。']],
    no: [['阿芜', '嗯。……我再坐一会儿。']],
    wait0: [['阿芜', '泉西北，花丛边上。梳背系着红绳的那把。']],
    comb: [['', '（花根边卡着一把木梳，梳背系着一截红绳，绳结打得极紧。）'], ['', '（梳齿间缠着几根头发。大半是白的。）'], ['叶孤星', '……']],
    back1: [['阿芜', '（接过梳子，手指一根一根捋过梳齿，忽然停住了）……白的。'],
      ['阿芜', '我娘睡下的时候，头发还是黑的。才一年……'],
      ['星旋', '梦里的日子比外头快得多。她在梦里，怕是已经过完大半辈子了。'],
      ['阿芜', '（很久没出声）……公子，你说，她在梦里过得好吗？']],
    ans: [[['叶孤星', '花妖给人的梦，都是心里最想要的那一个。她梦里，你一直在她身边。'], ['阿芜', '……那就好。'], ['阿芜', '梦里那个我，一定比我听话。']],
      [['叶孤星', '我不知道。……可她梳了一辈子头，也没把这根红绳解下来。'], ['阿芜', '（攥紧了红绳）……她还记着，要丢不了。']],
      [['叶孤星', '不好。那是假的。她在梦里过的每一天，耗的都是她自己的命。'], ['阿芜', '（眼圈一下红了）……我知道。我就是想听人说一句好听的。'], ['阿芜', '……谢谢你没骗我。']]],
    ask: [['阿芜', '公子，再帮我一回吧。替我从泉里打一桶水上来。'], ['叶孤星', '你还要喝？'],
      ['阿芜', '（把木桶推过来）喝。就算它不叫人忘事，我也想知道，喝下去是什么滋味。'], ['阿芜', '泉边缠着好多红丝，我一走近就犯困……只好劳烦你。']],
    wait2: [['阿芜', '泉水就在底下。……我等你。']],
    bound: [['', '（泉边的梦丝密密麻麻，桶还没沉下去，红丝就顺着桶梁缠了上来。）'], ['星旋', '这泉叫梦丝封着呢。泉边盘坐的那位剑修，先把他救醒再说。']],
    water: [['', '（泉眼里的水清得见底。木桶按下去，提上来满满一桶，凉意顺着桶梁一直透到手心。）']],
    back2: [['', '（阿芜从桶里捧起一捧水，喝了一口，又喝了一口。）'],
      ['阿芜', '……凉的。有点甜。'],
      ['阿芜', '（她把梳子贴在心口，眼泪掉下来，嘴角却是笑着的）还记得。全都还记得。她给我梳头的时候手重，老扯着我的头发。'],
      ['阿芜', '记得挺好的。'],
      ['阿芜', '我不忘了，公子。我回家去，把屋子收拾干净，等你们把那花妖打了——她要是醒了，回家总得有人给她梳头。'],
      ['阿芜', '这些是我一路上采的，原本想着……用不着了，你们拿着。'],
      ['阿芜', '（她从梳背上解下一小截红绳，打了个结，放进叶孤星手里）系上就丢不了。']],
    leave: [['', '（她提起半桶泉水，朝来路走去。走出几步，又回过头，冲他们笑了一下。）']],
    after: [['星旋', '……人一醒，路就看得见了。']] };
  async function talkB() { const s = st(QB.id), r = R();
    if (s.s === 3) return true;
    if (s.s === 0) { if (!r.metB) { r.metB = 1; await L(TB.meet); } else await L(TB.again); if (await accept(QB, '替她去找木梳')) await L(TB.yes); else await L(TB.no); return true; }
    if (s.s === 1) { await L(s.n >= 2 ? TB.wait2 : TB.wait0); return true; }
    world.locked = true;
    try {
      if (s.n <= 1) { await L(TB.back1); const k = await choose('阿芜', ['「梦里，你一直在她身边。」', '「我不知道。」', '「不好。那是假的。」']); r.awuAns = k; await L(TB.ans[k] || TB.ans[1]);
        await L(TB.ask); step(QB.id, 1, 2, '支线：去泉眼打一桶水'); return true; }
      await L(TB.back2); step(QB.id, 3, QB.n); const W = REWARD[QB.id]; await gain('阿芜', W.items, W.gold, W.exp); await L(TB.leave);
      r.awuGone = 1; fadeAway('提桶的姑娘'); await L(TB.after);
    } finally { world.locked = false; } return true; }
  async function spotComb() { const s = st(QB.id); if (s.s !== 1 || s.n !== 0) return; world.locked = true;
    try { await L(TB.comb); step(QB.id, 2, 1, '支线：把木梳带给阿芜'); } finally { world.locked = false; } }
  async function spotWater() { const s = st(QB.id); if (s.s !== 1 || s.n !== 2) return; world.locked = true;
    try { const bound = window.R427 && R427.T7 && R427.T7().wen !== 2; if (bound) { await L(TB.bound); return; }
      await L(TB.water); step(QB.id, 2, 3, '支线：把泉水提给阿芜'); } finally { world.locked = false; } }

  // =====================================================================================
  // 内苑 · 醒着的书生
  // =====================================================================================
  const TC = {
    meet: [['', '（几个轻轻摇晃的入梦百姓之间，有一个人没在摇。是个青衫书生，眼眶熬得通红，手里攥着一根细细的红丝。）'],
      ['醒着的书生', '别过来——别踩着丝！'],
      ['叶孤星', '（停住脚）……你醒着？'],
      ['醒着的书生', '醒着。不敢睡。'],
      ['醒着的书生', '一合眼，她就到梦里来找我，笑着说：「知远，别找了，我就在这儿呢。」……我要是信了，就再也不会找了。'],
      ['宋知远', '在下宋知远。拙荆青禾，成亲那夜穿着嫁衣睡进了花里。我攥着这根从她身上抽出来的丝，一路找到这儿。'],
      ['宋知远', '丝在这儿断了头。这园子里睡着的人，我一个一个看过了，都不是她。'],
      ['星旋', '梦丝都是往花树那边收的。丝断在哪儿，人就在那附近。'],
      ['宋知远', '她出门时戴着一支银簪，簪头是只衔珠的小燕子。找着簪子，就找着她了。'],
      ['宋知远', '可我不敢走开。我怕一走，就坐下来，睡过去。']],
    again: [['宋知远', '（掐了一下自己的手背）……醒着。叶兄，那支簪子……']],
    yes: [['宋知远', '（深深一揖）多谢。……南边，宫门往下那一片，我总觉得丝是往那边去的。']],
    no: [['宋知远', '……是在下唐突了。']],
    wait: [['宋知远', '（掐了一下自己的手背）……醒着。南边，衔珠的小燕子。']],
    find: [['', '（花丛边落着一支银簪，簪头一只小银燕，燕嘴里衔着一粒珠子。簪身上缠着一缕红丝，一直伸进花丛深处。）'], ['叶孤星', '是这支。'],
      ['', '（丝那头的花丛一阵乱颤，几个梦傀直挺挺地站了起来，挡在丝前。）'], ['星旋', '这些傀儡是看茧的。小子，下手轻些——它们身上，原本也是人。']],
    findLose: [['星旋', '……退一步。它们不追，只守着那根丝。']],
    findWin: [['', '（梦傀倒下去，化成一地灰白的花瓣。顺着红丝拨开花丛：花根缠成一只人茧，茧里隐约是个穿嫁衣的身影，睡得很沉。）'],
      ['叶孤星', '她还在。'], ['星旋', '茧上的根连着花树。花树不倒，谁也剥不开这层茧。……先把簪子带回去吧。']],
    back: [['宋知远', '（接过银簪，手抖得厉害）……小燕子。是她的。'],
      ['叶孤星', '人就在南边的花丛里，裹在茧中，睡着。茧上的根连着花树，要等花树倒了才剥得开。'],
      ['宋知远', '（愣了很久，长长吐出一口气）……还在就好。还在就好。'],
      ['宋知远', '叶兄，你说，我该怎么办？是去她茧边上睡下，跟她在梦里做一对夫妻，还是在这儿熬着等？']],
    wake: [['叶孤星', '醒着等。花树交给我们。'], ['宋知远', '好。我等。'], ['宋知远', '（竟笑了一下）她从前总嫌我读书熬夜。这回，总算熬得有点用处。']],
    sleep: [['叶孤星', '你熬得太久了。睡一会儿吧，梦里，她在。'], ['云霆', '……（看了叶孤星一眼。）'],
      ['宋知远', '（怔怔地看着手里的簪子，摇了摇头）……梦里那个，会对我笑，会说「别找了」。'],
      ['宋知远', '可青禾不会这么说。她会叉着腰骂我：宋知远，你怎么才来。'], ['宋知远', '我要听她骂这一句。我醒着等。']],
    gift: [['宋知远', '我身上没什么值钱的。这串苦莲子，是我熬夜时含着的，苦得人一激灵，梦近不了身。叶兄往花树那边去，用得上。'], ['宋知远', '还有这几样，是一路上从花根底下捡的。']],
    bye: [['宋知远', '（把银簪插进自己的发髻里，挺直了背）去吧。替我……替我们，把那棵树砍了。']],
    idle: [[['宋知远', '（掐了一下手背）……醒着。']], [['宋知远', '刚才差点睡着，梦见她在骂我，骂得真凶——我就醒了。']], [['宋知远', '叶兄，小心那棵树。它最会说好听的话。']]],
    dawn: [['', '（书生眼睛还是红的，头发乱成一团，却笑得像个傻子。）'], ['宋知远', '她醒了。'], ['宋知远', '头一句话，就是骂我：宋知远，你怎么才来。'], ['宋知远', '……叶兄，多谢。']] };
  async function talkC() { const s = st(QC.id), r = R();
    if (s.s === 3) { if (cleared()) await L(TC.dawn); else await L(pick1(TC.idle)); return true; }
    if (s.s === 0) { if (!r.metC) { r.metC = 1; await L(TC.meet); } else await L(TC.again); if (await accept(QC, '替他去找银簪')) await L(TC.yes); else await L(TC.no); return true; }
    if (s.s === 1) { await L(TC.wait); return true; }
    world.locked = true;
    try { await L(TC.back); const k = await choose('宋知远', ['「醒着等，花树交给我们。」', '「熬太久了，睡吧，梦里她在。」']); r.songAns = k; await L(k === 1 ? TC.sleep : TC.wake);
      await L(TC.gift); step(QC.id, 3, QC.n); const W = REWARD[QC.id]; await gain('宋知远', W.items, W.gold, W.exp); await L(TC.bye); }
    finally { world.locked = false; } return true; }
  async function spotZan() { if (st(QC.id).s !== 1) return; world.locked = true;
    try { await L(TC.find); const win = await fight('c'); if (!win) { await L(TC.findLose); return; }
      await L(TC.findWin); step(QC.id, 2, 1, '支线：把银簪带给宋知远'); } finally { world.locked = false; } }

  // =====================================================================================
  // 摆进地图：人（现成的 npc_map_atlas 图）+ 任务那一步才有的隐形点
  // =====================================================================================
  const NPC = {
    a: { cx: 'library_elder', name: '打更的老人', talk: talkA, q: QA, cond: () => true, dir: -1 },
    b: { cx: 'woman_well', name: '提桶的姑娘', talk: talkB, q: QB, cond: () => st(QB.id).s !== 3, dir: -1 },
    c: { cx: 'scribe', name: '醒着的书生', talk: talkC, q: QC, cond: () => true, dir: 1 } };
  function npcs(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def) return; def.npcs = (def.npcs || []).filter(n => !n.r496);
    const o = NPC[z], [c, r] = P(POS[z][0], POS[z][1]);
    def.npcs.push({ key: 'none', cx: o.cx, c, r, name: o.name, h: 118, wander: false, dir: o.dir, r496: z, _sq: [() => false], cond: o.cond, talk: async () => { try { await o.talk(); } catch (e) { console.warn('R496', e); world.locked = false; } return true; } }); }
  const SPOT_FN = { bangzi: spotBangzi, comb: spotComb, water: spotWater, zan: spotZan };
  const active = k => { if (k === 'bangzi') return st(QA.id).s === 1; if (k === 'comb') { const s = st(QB.id); return s.s === 1 && s.n === 0; } if (k === 'water') { const s = st(QB.id); return s.s === 1 && s.n === 2; } if (k === 'zan') return st(QC.id).s === 1; return false; };
  function syncSpots() { try { if (typeof world === 'undefined' || !world.actors) return; const z = curZ();
      world.actors = world.actors.filter(a => !a._r496spot); if (!z) return;
      for (const k in SPOT) { const [zz, x, y] = SPOT[k]; if (zz !== z || !active(k)) continue;
        const n = { key: 'none', name: '', hidden: true, h: 80, r496spot: k, talk: async () => { try { await SPOT_FN[k](); } catch (e) { console.warn('R496', e); world.locked = false; } return true; } };
        const a = addActor('none', x, y, '', '#c9a86a'); a.npc = n; a.hidden = true; a.h = 80; a._r496spot = k; } } catch (e) { console.warn('R496 spots', e); } }
  function fadeAway(name) { try { const a = (world.actors || []).find(a => a.npc && a.npc.r496 && a.npc.name === name); if (!a) return; const t0 = performance.now();
      const tick = () => { const k = (performance.now() - t0) / 1400; a.alpha = Math.max(0, 1 - k); if (k < 1) requestAnimationFrame(tick); else world.actors = world.actors.filter(x => x !== a); }; requestAnimationFrame(tick); } catch (e) {} }
  tileSetMap = (orig => function (m) { const z = zoneOf(m); if (z) { try { R().v[z] = 1; npcs(m); } catch (e) { console.warn('R496', e); } }
    const res = orig.apply(this, arguments); if (z) syncSpots(); return res; })(tileSetMap);

  // ---------- 地上的微光：任务那一步要去的地方（只在这一苑、这一步） ----------
  tileAmbientHigh = (orig => function (T, cam, now) { if (orig) orig.apply(this, arguments);
    try { const z = curZ(); if (!z) return; for (const k in SPOT) { const [zz, x, y] = SPOT[k]; if (zz !== z || !active(k)) continue;
        const f = .5 + .5 * Math.sin(now * 2.6), cy = y - 14; ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, cy, 2, x, cy, 46); g.addColorStop(0, `rgba(255,232,170,${.35 + .3 * f})`); g.addColorStop(.5, `rgba(255,200,120,${.12 + .1 * f})`); g.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, cy, 46, 26, 0, 0, 7); ctx.fill();
        for (let i = 0; i < 4; i++) { const ph = (now * .5 + i / 4) % 1, ang = i * 1.7 + now * .3; ctx.fillStyle = `rgba(255,240,200,${(1 - ph) * .7})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * 22, cy - ph * 46, 2.2, 0, 7); ctx.fill(); }
        ctx.restore(); } } catch (e) {} })(tileAmbientHigh);

  // ---------- 右上任务栏：点「去办」这一步时带路（同一苑里就走到那个点；不在这一苑就说在哪一苑） ----------
  const ZNAME = { a: '外苑', b: '中苑', c: '内苑' };
  const SPOT_OF = { r496_geng: () => 'bangzi', r496_tong: () => (st(QB.id).n === 2 ? 'water' : 'comb'), r496_zan: () => 'zan' };
  function goal(id) { const s = st(id); if (s.s !== 1) return undefined; const q = SQ_DEFS.find(x => x.id === id), k = SPOT_OF[id](), [zz, x, y] = SPOT[k];
    if (curZ() === zz) return { side: false, map: MAPN(zz), pt: [x, y - 30], msg: q.goal };
    return { side: true, msg: '在万妖塔一层彼岸花海' + ZNAME[zz] + '：' + q.goal }; }
  function install() { const Q2 = window.R140Q; if (!Q2 || !Q2.GO) return false;
    for (const id of Object.keys(SPOT_OF)) if (!Object.getOwnPropertyDescriptor(Q2.GO, id)) Object.defineProperty(Q2.GO, id, { configurable: true, enumerable: true, get() { try { return goal(id); } catch (e) { return undefined; } } });
    return true; }
  if (!install()) { const iv = setInterval(() => { if (install()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 60000); }

  // ---------- 测试面板 ----------
  const TP = { a: [2560, 3200, 'right'], b: [1400, 880, 'right'], c: [1080, 2000, 'right'] };
  function tp(z) { const [x, y, f] = TP[z]; try { dialog = null; choice = null; } catch (e) {} S.scene = drawMap; S.started = true; S.fade = 0; world.locked = false;
    if (typeof goMap === 'function') goMap(MAPN(z), ...P(x, y), f); else tileSetMap(MAPN(z), ...P(x, y), f); }
  function reset() { const f = F(); for (const id of ['r496_geng', 'r496_tong', 'r496_zan']) if (f.sq) delete f.sq[id]; f.r496 = { v: {} }; const z = curZ(); if (z && world.player) { const p = world.player; tileSetMap(world.mapName, ...P(p.x, p.y), 'down'); } toast('三个迷路人的任务已重置', 1800); }
  try { const add = () => { const pan = document.getElementById('dbgPanel'); if (!pan || pan.querySelector('[data-r496]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔一层三个迷路人（陈伯 / 阿芜 / 宋知远）'; h.setAttribute('data-r496', '1');
      const row = document.createElement('div'); row.className = 'row';
      const mk = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { pan.hidden = true; try { fn(); } catch (e) { console.warn('R496 test', e); } }; row.appendChild(b); };
      for (const z of ['a', 'b', 'c']) mk('迷路人：传到' + ZNAME[z], () => tp(z));
      mk('迷路人：三个任务重置', reset);
      pan.appendChild(h); pan.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r496]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R496 = { POS, SPOT, TA, TB, TC, QA, QB, QC, st, R, tp, reset, syncSpots, active, talkA, talkB, talkC, spotBangzi, spotComb, spotWater, spotZan };
})();
