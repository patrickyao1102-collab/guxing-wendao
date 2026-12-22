// ================= R943 · 天剑宗外门第二阶段支线 4–7（剧本：Gemini 12-22，_claude_tmp/外门支线4-7_gemini.md）。只进测试版 =================
// 时机：第一次下山历练归宗之后（第九章 c9 ≥ 1，回宗进大殿起）。
// ④ 外门库房失窃案（沈算盘 → 刘风/秦烈 → 陆沉舟 → 陈小满 → 回沈算盘）
// ⑤ 赵师弟的体面（赵鸿轩，竹林过三招）
// ⑥ 西院夜半哭声（宋铃宋铛 → 后山云海台江映月 → 回西院）
// ⑦ 不开花的月见草（温念 → 李木 → 白芷 → 子夜采露回温念）
// 新人物（沈算盘、刘风、秦烈、陈小满、宋铃、宋铛、江映月、白芷）用 Codex R950 的八向行走、待机和对话立绘；赵鸿轩用第九章已有的 w_zhao，等 Codex 画好八向行走再换。
// 作者 12-21 定：奖励给宝石 / 淬灵料 / 星辰点 / 悬赏点，不给吃的。存档 S.flags.sq[id].s，步骤 S.flags.r943[id]。
(function () {
  if (window.GX_RELEASE) return;
  const F = () => (S.flags = S.flags || {});
  const sq = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });
  const step = (id, v) => { const L = F().r943 = F().r943 || {}; if (v !== undefined) L[id] = v; return L[id] || 0; };
  const open = () => (F().c9 || 0) >= 1;
  const X = '星旋', Y = '叶孤星';
  const lines = L => R943S.lines(L);
  async function pick(title, opts) { const k = await choose(title, opts); return k < 0 ? 0 : k; }
  const cut = (text, shi, scene) => R943S.cut(text, shi, scene);   // 12-22：换场的旁白在新画面上念（见 quests.js 的 R943S）
  const gem = (...ids) => { for (const id of ids) if (typeof ITEM_DB !== 'undefined' && ITEM_DB[id]) return id; return null; };

  const QDEF = [
    { id: 'r943_theft', name: '外门库房失窃案', giver: ['tj_life_yard', '沈算盘'], where: '天剑宗 · 膳堂外院 · 库房管事沈算盘',
      desc: '库房锁没撬、封条没裂，丙字架却凭空少了五瓶凝气散。', goals: ['', '去外门弟子院问问刘风、秦烈', '去东院甲一问陆沉舟', '去外门弟子院找陈小满', '带着结果回膳堂外院找沈算盘'],
      nav: [null, ['tj_life_court', '刘风'], ['tj_life_e1', '陆沉舟'], ['tj_life_court', '陈小满'], ['tj_life_yard', '沈算盘']],
      reward: { exp: 180, points: 30, xs: 30, gold: 800, items: [[['q_sha'], 6]] } },
    { id: 'r943_zhao', name: '赵师弟的体面', giver: ['tj_life_garden', '赵鸿轩'], where: '天剑宗 · 药圃与灵泉旁竹林 · 赵鸿轩',
      desc: '竹林里有人练一套花哨剑谱，把自己转晕了。', goals: ['', '和赵鸿轩把三招过完', ''],
      reward: { exp: 160, points: 20, xs: 20, gold: 1000, items: [[['g_jy1', 'g_jy'], 1]] } },
    { id: 'r943_ghost', name: '西院夜半哭声', giver: ['tj_life_court', '宋铃'], where: '天剑宗 · 外门弟子院 · 宋铃宋铛',
      desc: '一连三夜，西院墙外有「女鬼」呜呜咽咽地哭。', goals: ['', '去后山循着哭声找过去', '回外门弟子院告诉宋铃宋铛'], nav: [null, ['tj_houshan', '', 1250, 910], ['tj_life_court', '宋铃']],
      reward: { exp: 180, points: 30, xs: 30, items: [[['g_shui'], 2]] } },
    { id: 'r943_moon', name: '不开花的月见草', giver: ['tj_life_w1', '温念'], where: '天剑宗 · 西院乙一 · 温念',
      desc: '温念窗台的月见草养了三年，只长叶不开花。', goals: ['', '拿叶子去药圃问李木', '去药圃找丹房学徒白芷', '回西院乙一找温念，替月见草点上寒露'],
      nav: [null, ['tj_life_garden', '李木'], ['tj_life_garden', '白芷'], ['tj_life_w1', '温念']],
      reward: { exp: 200, points: 30, xs: 25, items: [[['g_jy1', 'g_jy'], 1], [['g_mu'], 1]] } },
  ];
  // 任务栏 / 江湖传闻横幅按 [id, n] 读奖励；这里的物品写成 [[候选 id…], n]，给它们一份解析好的
  const disp = r => Object.defineProperty(Object.assign({}, r), 'items', { enumerable: true, get() { return r.items.map(([ids, n]) => [gem(...ids) || ids[0], n]); } });
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', n: 1, cond: open, accept: [], done: [], reward: disp(q.reward), r943: true };
    Object.defineProperty(d, 'goal', { enumerable: true, get() { return q.goals[step(q.id)] || q.goals[1] || q.desc; } });
    R943NAV.bind(d, q, () => step(q.id));
    QS[q.id] = d;
  }
  function reg() {
    if (!window.SQ_DEFS) return false;
    for (const d of Object.values(QS)) if (!SQ_DEFS.some(x => x.id === d.id)) SQ_DEFS.push(d);
    if (window.TJ_SIDE_REG) for (const d of Object.values(QS)) try { TJ_SIDE_REG(d.id, () => sq(d.id).s >= 3); } catch (e) {}
    return true;
  }
  if (!reg()) setTimeout(reg, 0); setTimeout(reg, 1500);
  function rewardText(r) {
    const out = ['修为 +' + r.exp, '星辰点 +' + r.points, '悬赏点 +' + r.xs]; if (r.gold) out.push('灵石 +' + r.gold);
    for (const [ids, n] of r.items) { const id = gem(...ids); if (id) out.push(ITEM_DB[id].name + ' ×' + n); }
    return out;
  }
  async function accept(id) {
    const d = QS[id];
    const k = await choose('支线 · ' + d.name, ['接下（报酬：' + rewardText(QDEF.find(x => x.id === id).reward).join('、') + '）', '下次再说']);
    if (k !== 0) return false;
    sq(id).s = 1; step(id, 1); try { playSnd('ui_confirm'); } catch (e) {} if (d.goal) toast('接取支线：' + d.name + ' —— ' + d.goal, 2600); return true;
  }
  const next = (id, n) => { step(id, n); toast('支线 · ' + QS[id].name + ' —— ' + QS[id].goal, 2600); };
  async function finish(id) {
    const d = QS[id], h = S.hero, r = QDEF.find(x => x.id === id).reward, lv0 = h.lv;
    sq(id).s = 3; step(id, 9);
    h.points = (h.points || 0) + r.points; h.xs = (h.xs || 0) + r.xs; if (r.gold) h.gold = (h.gold || 0) + r.gold;
    for (const [ids, n] of r.items) { const it = gem(...ids); if (it) addItem(it, n); }
    const ups = typeof gainExp === 'function' ? gainExp(r.exp) : 0;
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('支线完成 · ' + d.name, rewardText(r));
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    try { window.TJ_SIDE_CHECK && TJ_SIDE_CHECK(); } catch (e) {}
  }

  // ---------------- ④ 外门库房失窃案 ----------------
  async function shen() {
    const s = step('r943_theft');
    if (s === 0) {
      await lines([
        ['沈算盘', '三百二十二、三百二十三……不对！怎么算都少了五瓶！五瓶凝气散啊，折算下来足足五十块下品灵石，这要扣我半年月例呢！'],
        [Y, '沈师叔，这算盘珠子都快让你拨出火星子了，出什么事了？'],
        ['沈算盘', '哎哟，叶少宗主！您如今是引魂境的高手，连黑风寨和苍月城的大案都破了——快帮我瞧瞧吧，库房遭贼了！'],
        [X, '哟呵，大宗门库房遭贼？才丢五瓶凝气散？这贼胃口也太小了点。'],
        ['沈算盘', '邪门就邪门在这儿！昨儿傍晚我亲手锁的门、贴的封条，今早锁没撬、封条没裂，门槛上的报警铜铃都没响，可丙字架最下层偏偏少了五瓶！'],
      ]);
      await cut('库房后墙的小气窗下，叶孤星从窗台木缝里拈起一截稻草屑，又敲了敲插销。', null, { at: [642, 742, 'up'], only: false, cast: { 沈算盘: [742, 752, 'left'] }, cam: [760, 780] });
      await lines([
        [Y, '气窗太窄，寻常成年弟子钻不进来。可这木插销上有道极细的竹片刮痕——是从外头拿薄竹片一点点拨开的。'],
        [X, '没破禁制、没撬锁，专挑最便宜的下品凝气散拿，拿完还顺手把窗合上。问问这老抠门，库房外头平时谁来得最勤？'],
        ['沈算盘', '我本不该背后嚼舌根……可前两日刘风和秦烈来领月例，盯着凝气散直咽口水，嘟囔着「大比了，一块灵石都抠不出来」。'],
      ]);
      if (!(await accept('r943_theft'))) return true;
      await lines([[Y, '沈师叔你先别声张，我去弟子院找他俩问问话。']]);
      return true;
    }
    if (s === 4) {
      const b = F().r943_theft_b || 0;
      if (b === 0) {
        await cut('叶孤星把五十块下品灵石码在长案上，又把黄皮账本翻到最后一页——底下压着一张歪歪扭扭、按着红指印的借条。', null, { map: 'xt_wanbao_store', prep() { const R = R943S; R.prop(R.F.NOTE, 584, 752, 18, { up: 108, sh: 0 }); [[700, 109], [734, 109], [768, 109], [802, 109], [836, 109], [717, 91], [751, 91], [785, 91], [819, 91], [853, 91]].forEach(([x, u]) => R.prop(R.F.STONE, x, 753 - u / 100, 24, { up: u, sh: 0 })); const T = world.map.T; T.objs = T.objs.filter(o => !/sword_case|fake_sword|bone_die/.test([o.uid, o.id, o.img].join())); }, at: [938, 806, 'left'], cast: { 沈算盘: [772, 802, 'right'] } });
        await lines([
          ['沈算盘', '哎哟喂，原来是陈小满那皮猴儿！少宗主，您这是替他把账平了？……行，灵石齐了，我也就不上报执事堂了。'],
          ['沈算盘', '您替我捎句话给那小子：下回真缺药，过来帮我抄三天账本，我按半价赊给他，省得他糟蹋我库房的窗栓！'],
          [X, '嘿，这老抠门算盘打得精，心肠倒还算热乎。'],
        ]);
      } else {
        await cut('库房里，陈小满捧着五瓶没拆封的凝气散站得笔直。沈算盘翻出最后一页的红指印借条，举起算盘作势要敲，终究没落下去。', null, { map: 'xt_wanbao_store', prep() { const R = R943S; for (let i = 0; i < 5; i++) R.bottle(780 + i * 28, 752, 20, { up: 112, sh: 0 }); const T = world.map.T; T.objs = T.objs.filter(o => !/sword_case|fake_sword|bone_die/.test([o.uid, o.id, o.img].join())); }, at: [952, 814, 'left'], cast: { 沈算盘: [736, 802, 'right'], 陈小满: [848, 806, 'left'] } });
        await lines([
          ['沈算盘', '好你个陈小满！留张破纸就敢撬我的窗户，你当外门库房是你家后院米缸呢？！要不是看你知恩图报、又敢自己站出来认错，今天非送你去执事堂领板子不可！'],
          ['陈小满', '弟子知错！任凭沈师叔责罚！'],
          ['沈算盘', '哼！从明儿起，每日卯时来库房扫地、晒药、搬箱子，连干一个月！这两瓶凝气散——算你预支的工钱，拿去给你温师姐，就说是库房清点出来的余药。翻窗户这茬，别提，丢人现眼！'],
          ['陈小满', '谢谢沈师叔！谢谢叶师兄！'],
          [X, '嘿，这老抠门算盘打得精，心肠倒还算热乎。'],
        ]);
      }
      await finish('r943_theft');
      return true;
    }
    if (s >= 1 && s < 4) { await say('沈算盘', '少宗主，查得怎么样了？大比前执事长老就要盘库了……'); return true; }
    return false;
  }
  async function liufeng() {
    if (step('r943_theft') !== 1) return false;
    await lines([
      ['刘风', '都怪你！帮石牛镇运粮赚的那点贡献点，非要拿去买什么「千年雷击木」，结果劈柴都不好烧！现在连瓶凝气散都买不起！'],
      ['秦烈', '那摊主吹得天花乱坠，你当时不也喊「买了肯定发财」吗？'],
      [Y, '两位师弟，胃口挺好啊。听人说，你们昨晚寻着发财门路，弄了五瓶凝气散回来？'],
      ['刘风', '叶、叶师兄！这话可不能乱说！咱俩穷得叮当响，连凝气散的瓶子长啥样都快忘了！'],
      ['秦烈', '（把干瘪的钱袋翻个底朝天，滚出两枚碎铜钱和一颗花生米）偷鸡摸狗的事儿，借咱十个胆子也不敢干啊！'],
      [Y, '昨夜子时前后，你们在哪儿？'],
      ['刘风', '在房里数天花板呢！——哦对了！子时三刻我出去起夜，好像真瞧见一个黑影猫着腰从库房那条暗巷钻出来，一溜烟往甲一那边去了！'],
      ['秦烈', '甲一住的可是陆沉舟陆师兄，他整天闭门研究古怪阵法，会不会是……'],
      [X, '胡扯！陆沉舟要真想进库房，随手画个小迷阵就能走正门了，用得着拿竹片拨气窗？不过他眼尖，去问问他准没错。'],
      [Y, '行了，你俩这身板也钻不过那扇气窗。大比前好好练剑，少买些糊弄人的破木头。'],
    ]);
    next('r943_theft', 2);
    return true;
  }
  async function lu() {
    if (step('r943_theft') !== 2) return false;
    await lines([
      ['陆沉舟', '叶师兄。前日听闻你带回一头银翼天鹏，在山门外闹出不小动静。'],
      [Y, '那祖宗难伺候得很，回头再跟你诉苦。昨晚库房少了五瓶凝气散，有人说子时前后见一道黑影往你这边跑了。我信得过陆师弟，只想问问，昨晚可听见动静？'],
      ['陆沉舟', '甲一靠着后廊，从库房绕回西院，走我门前这条夹道最省路。'],
      ['陆沉舟', '（从墙根拈起一缕淡青丝线）子时三刻，确有人贴着墙根跑过。脚步极轻，步幅却短，最多练气三四重，年纪不大，衣摆挂在枯枝上扯下这一缕。'],
      [Y, '新入门小弟子的青布练功服……上头还沾着一股赤阳萝卜缨煮水的味儿？'],
      [X, '赤阳萝卜缨！西院温念那小姑娘天天煮水暖身子的味儿！'],
      ['陆沉舟', '常帮温师妹拎水、去药园讨草药的，只有刚入外门半年、住在甲二的小师弟陈小满。'],
      [Y, '陆师弟这双眼睛，比巡夜弟子还管用。回头请你喝茶。'],
      ['陆沉舟', '若是误会，莫要吓着孩子。'],
    ]);
    next('r943_theft', 3);
    return true;
  }
  async function xiaoman() {
    if (step('r943_theft') !== 3) return false;
    await R943S.go({ shi: '酉', at: [1360, 1212, 'left'], zoom: 1.15, cam: [1200, 1120], cast: { 陈小满: [1196, 1200, 'left'] }, prep() { const R = R943S; R.prop(R.F.TRAY, 1086, 1190, 62); R.bottle(1126, 1202, 15); R.bottle(1148, 1208, 15); } });   // 温念晒草药的竹匾，底下塞着两只小白玉瓶
    await lines([
      ['陈小满', '（往温念晒草药的竹匾底下塞小白玉瓶）先放两瓶……放多了温师姐肯定起疑心。剩下三瓶藏我床板底下……'],
      [Y, '小师弟，这大傍晚的，往温师妹的竹匾底下藏凝气散呢？'],
      ['陈小满', '叶、叶师兄！我……我不是贼！我留了借条的！咬破手指按了红手印，压在沈师叔那本黄皮账本最后一页底下！等我下个月去后山砍够三百担灵柴，双倍还给库房……'],
      [Y, '压在最后一页？沈师叔光顾着算前面的账，哪翻得到最后一页去。你要五瓶凝气散做什么？'],
      ['陈小满', '前两天夜里下冷雨，温师姐寒脉犯了，咳了半宿，手脚冰得跟井水似的。李木师兄说有凝气散补补气血能好受不少，可师姐从来不肯白拿旁人的东西……'],
      ['陈小满', '我刚上山那年冬天冻病了，躺在柴房里发高烧，是温师姐偷偷端了姜汤守了我两夜。叶师兄，药还没拆封，你别告诉温师姐，她知道了肯定要难过死的……'],
      [X, '傻小子，留个借条就不叫偷了？……不过这小家伙心眼倒实诚。小子，你打算怎么处置？'],
    ]);
    const k = await pick('如何处理陈小满「借药」一事', ['暗中替他补上灵石', '带他去库房当面认错']);
    F().r943_theft_b = k;
    if (k === 0) await lines([
      [Y, '翻窗取药，哪怕留了借条也坏了规矩。好在药没动，心意也不坏。这五瓶的灵石我替你补给沈师叔，药算我送温师妹的——不过下月你砍的柴，分我三十担，自己还。'],
      ['陈小满', '我答应！别说三十担，六十担我也砍！叶师兄，我以后再也不钻窗户了！'],
    ]);
    else await lines([
      [Y, '小满，你想报你温师姐的恩，这份心意难得。可天剑宗弟子立身，靠的是堂堂正正。把药带上，我陪你去见沈师叔，认个错，该怎么罚咱们认下来。'],
      ['陈小满', '……好！是我做错了事，挨罚我都认，只求沈师叔别告诉温师姐！'],
    ]);
    next('r943_theft', 4);
    return true;
  }

  // ---------------- ⑤ 赵师弟的体面 ----------------
  async function zhao() {
    const s0 = step('r943_zhao'); if (s0 !== 0 && s0 !== 1) return false;   // 12-23：1 = 接下后中途退出过，回来直接接着过招（原来就此再也没法完成）
    if (s0 === 0) await lines([
      ['赵鸿轩', '「旋风破云手……接一招白鹤亮翅转三圈……」呸！书摊老板不是说练成这套《惊鸿七十二叠浪剑》就能越阶克敌吗？怎么转到第三圈我自己先晕了……'],
      [Y, '赵师弟，这招式名字听着挺唬人，就是落地的姿势……稍微接地气了点。'],
      ['赵鸿轩', '叶孤星？！你是专程来看我笑话的吧！'],
      [X, '哈哈哈哈！这不是上次被云霆一道剑气吓得一屁股坐地上的赵胖子吗？'],
      ['赵鸿轩', '不就是上次没站稳吗？全外门都在背后笑我赵鸿轩是草包！我爹花大价钱送我上山，我总不能真让人当一辈子笑话看！'],
      ['赵鸿轩', '你敢不敢把修为压到练气七重，跟我过三招？要是能让我碰着你的衣角，我就认你比我懂剑！'],
    ]);
    if (s0 === 0 && !(await accept('r943_zhao'))) return true;
    const a = await pick('如何回应赵鸿轩的挑战', ['「行啊，我只用练气七重的力道，拿根木剑陪你。」', '「你要还使那套转三圈的花架子，可撑不到第二招。」']);
    if (a === 0) await lines([['赵鸿轩', '不用你让着我！看剑！']]);
    else await lines([['赵鸿轩', '那是刚才脚下踩着青苔了！少废话，看剑！']]);
    await cut('赵鸿轩抖出七八朵剑花刺来，声势浩大，脚底下却飘得像踩在棉花上。第二招「叠浪回身」凌空劈下——落地时左脚踝一软，整个人往前扑去。');
    await lines([[X, '哎哟喂，这下盘跟纸糊的一样，你吹口气他就能啃一嘴泥！']]);
    const b = await pick('第二、三招的应对', ['慢半拍收剑，让他剑尖扫过袖角，顺手用剑柄扶稳他', '木剑轻挑他脚下虚步，拎住后领稳稳放正']);
    if (b === 0) await lines([
      ['赵鸿轩', '……你放水了。刚才要不是你拿剑柄托那一下，我脸就先着地了。'],
      [Y, '可你的剑尖确实碰着我袖子了。三招已过，不算输得难看。'],
    ]);
    else await lines([['赵鸿轩', '行了……我认栽。我就是个绣花枕头，练再多剑谱也没用。']]);
    await lines([
      [Y, '你出剑时上半身花样百出，灵力全堆在剑尖上充门面，脚底下却虚浮无根。下盘不稳，别说云霆的剑气，山风大点都能把你吹个跟头。那本骗钱的剑谱扔了吧，入门的桩功和直刺比它实用十倍。'],
      ['赵鸿轩', '我都练气七重了，跟新弟子一块练基础剑招，还不让人笑死？'],
      [Y, '我当年卡在练气六重两年，最笨的桩天天扎，被人叫了十几年废柴，现在还有谁敢笑我？体面不是花架子撑出来的，是脚底板踩实了，风吹不动，别人自然就不笑了。'],
      ['赵鸿轩', '……知道了。叶师兄，谢了。'],
    ]);
    await cut('次日清晨，赵鸿轩独自在演武场老松下，老老实实练起基本功。', '卯');
    await lines([
      ['路过弟子', '哟，赵师兄，今儿怎么改练入门桩功了？不舞你那套「叠浪剑」啦？'],
      ['赵鸿轩', '根基不稳，从头练起，丢什么人！'],
      ['赵鸿轩', '叶师兄！往后大比要是真撞上你，你可不许再放水了，我好歹要接你三招实打实的！'],
      [Y, '先把根基打牢，宗门大比上，我可等着看你凭真本事出剑。'],
    ]);
    await finish('r943_zhao');
    return true;
  }

  // ---------------- ⑥ 西院夜半哭声 ----------------
  async function song(who) {
    const s = step('r943_ghost');
    if (s === 0) {
      await lines([
        ['宋铃', '叶师兄！救命啊！西院闹鬼了！'],
        ['宋铛', '一连三个晚上，只要过了亥时，西边墙外头就有个女鬼「呜呜咽咽」地哭！'],
        ['宋铃', '声音细细长长的，一阵高一阵低，听得人后脖颈直冒凉气！'],
        ['宋铛', '还带着破音，好像喉咙被人掐着一样！我俩昨晚拿被子蒙着头，差点没憋过去！'],
        [Y, '咱们天剑宗护山大阵镇着整条灵脉，真有厉鬼敢翻墙进来，还没哭出声就叫大阵烤成青烟了。'],
        ['温念', '叶师兄，这几夜确实有声音从西边山道飘过来。只是我听久了，倒不觉得像邪祟……反倒让人心里堵得慌，像是谁在憋着劲儿难过。'],
        [X, '还是那小姑娘脑子清醒。八成是哪个半吊子弟子半夜练乐器走音了！小子，今晚去瞧瞧，别让这两个小丫头吓出毛病来。'],
      ]);
      if (!(await accept('r943_ghost'))) return true;
      await lines([[Y, '把门上那两张破纸揭了吧，让你们纪师姐瞧见又要罚你们抄门规。今晚我去把这「哭声」的来头查清楚。'], ['宋铃', '太好了！还是叶师兄胆子大！']]);
      return true;
    }
    if (s === 1) { await say(who, '叶师兄，那哭声好像是从后山那边飘过来的……'); return true; }
    if (s === 2) {
      await cut('次日傍晚。江映月拿着修好的竹笛来到西院，亲口说明原委，向宋铃宋铛赔礼。', '酉');
      await lines([
        ['宋铃', '哎呀！江师姐你干嘛跟我们道歉呀，是我们俩胆子太小、胡思乱想！'],
        ['宋铛', '师姐你哥哥魂灯还亮着，肯定吉人天相！以后想吹笛子就在院里吹，或者喊我们陪你去云海台，我们给你打灯笼！'],
        ['', '江映月举起竹笛，试吹了一小段《望归调》。笛声清越温润，再无半点破音。'],
        [X, '啧，这调子吹顺了，听着还真不赖。那「江怀安」的名字我也替你记着了，以后下山走远了，真碰上了可别认不出来。'],
      ]);
      await finish('r943_ghost');
      return true;
    }
    return false;
  }
  let busy = false;
  async function cliff() {
    if (busy || step('r943_ghost') !== 1) return;
    busy = true;
    try {
      await cut('亥时，山风从后山吹下来。风里飘着一阵尖细拉长的呜咽，尾音劈开一道沙哑的破风声——乍一听，活像孤女在荒野里掩面痛哭。', '戌');
      await lines([[X, '半点阴煞鬼气都没有！倒有一缕清冽的木灵气顺着风往崖边飘——听这漏风的调子，八成是件破了口的乐器！']]);
      await cut('崖边青石上坐着一名素白弟子服的女子，唇边一支泛黄的旧竹笛，尾端裂了一道寸许长的缝，用青丝线密密缠着。吹到高处，气息便从裂缝里漏出去。');
      await lines([
        [Y, '江师妹，夜深露重，崖边风大。'],
        ['江映月', '叶、叶师兄！对不住，我……我是不是吵着你修炼了？'],
        [Y, '没吵着我。只是今晚山风往西院吹，你这竹笛漏风，把宋铃宋铛两个小丫头吓得以为闹女鬼了。'],
        ['江映月', '真是对不住……我怕扰了同门清修，才专程躲到这儿来吹的。明早我一定去给两位师妹赔礼。'],
        [Y, '这笛子裂得挺深，杂货铺几块碎银子就能买支新的。师妹宁可拿丝线一圈圈绑着吹，它对你很重要吧？'],
        ['江映月', '……是我哥哥留下的。三年前他满十八岁下山历练，临走前亲手给我削了这支笛子。他说等我把《望归调》吹顺了，他也就回来了。'],
        ['江映月', '前一年还有两封家书，说在南边帮商队护镖。后来就再没了消息。执事堂说他的本命魂灯没灭……上个月笛子受潮裂了，我不敢换新的。我总觉得，要是连它都丢了，就好像我也放弃等他了一样。'],
        [X, '魂灯没灭就还有盼头。小子，别愣着，帮这姑娘想想办法。'],
      ]);
      const k = await pick('如何帮江映月', ['「裂了缝就修。药园有灵松脂，我帮你封缝。」', '「令兄叫什么？往后我下山，替你留意打听。」', '「笛子我帮你修好，令兄的名字也写给我。」']);
      if (k === 0) await lines([['江映月', '灵松脂能封住竹裂还不伤音色？那……实在太麻烦叶师兄了！'], [Y, '顺手的事儿。保准还你一支不招「女鬼」的好笛子。']]);
      else if (k === 1) await lines([['江映月', '哥哥叫江怀安，最后寄信时说正往南蛮边境的青岚镇去。若真能打听到他的下落，映月做牛做马也报答不尽！'], [Y, '「江怀安」，我记下了。这支笛子也得修修，免得宋铃宋铛又来抓我除鬼。']]);
      else await lines([['江映月', '……嗯！谢谢叶师兄。哥哥叫江怀安，最后去过青岚镇。笛子修好了，我一定把《望归调》练得清清楚楚的。']]);
      await lines([[Y, '走吧江师妹，一起下山。等哥哥回来见你病恹恹的，他该心疼了。']]);
      F().r943_jiang = 1;
      next('r943_ghost', 2);
    } finally { busy = false; }
  }

  // ---------------- ⑦ 不开花的月见草 ----------------
  async function wen() {
    const s = step('r943_moon');
    if (s === 0) {
      await R943S.go({ only: false, at: [384, 334, 'left'], cast: { 温念: [306, 328, 'up'] } });   // 走到窗台那盆月见草跟前说
      await lines([
        [Y, '温师妹，这盆草养得油光水滑的，怎么只长个儿不开花？'],
        [() => R943S.turn('温念', 'right')],
        ['温念', '这是一株月见草，我三年前刚上山时从山脚移栽的。都说月见草最好养，可我这盆养了整整三年，叶子越长越厚，就是不肯抽花苞。'],
        ['温念', '丹房的师姐说，灵植最认主人的灵气。我天生寒脉，屋里总飘着散不尽的寒霜气，练气五重卡了三年……许是连这株小草也跟着我受了冻吧。'],
        [X, '胡说八道！哪有冻坏了的草叶子长这么精神的？你瞧那叶边一层极淡的玉霜光——它是在憋着劲儿要蜕变！去药园和丹房打听打听！'],
        [Y, '可别急着给它判死刑。我以前卡在练气六重两年，人人都说枯木难发芽，结果还不是一朝开了窍？借我一片叶子，我去找行家问问。'],
      ]);
      if (!(await accept('r943_moon'))) return true;
      await lines([['温念', '叶师兄总爱宽慰人……那这片刚落下来的叶子给你，劳师兄费心了。']]);
      return true;
    }
    if (s === 3) {
      await cut('子夜，星湖西岸的芦苇丛。叶孤星拂过沾满夜气的芦苇叶尖，接了三滴晶莹冰凉的寒露，回到西院叩窗。', '子', { map: 'tj_yj_b', zoom: 1.15, cam: [780, 640], at: [880, 716, 'left'], prep() { const R = R943S; R.glint(652, 700, { up: 50, s: .08 }); R.glint(686, 694, { up: 72, s: .07, ms: 1900 }); R.glint(716, 690, { up: 56, s: .08, ms: 2300 }); }, play: () => R943S.walk(Y, 742, 718, { spd: 70, face: 'left' }) });
      await R943S.go({ map: 'tj_life_w1', at: [384, 334, 'left'], cast: { 温念: [306, 328, 'right'] }, need: ['moon_a', 'moon_b', 'moon_c'] });
      await lines([
        ['温念', '叶师兄？这么晚了，怎么还过来？'],
        [Y, '刚从星湖采来的子夜寒露。白芷师妹查了古籍——你这盆不是冻坏的凡草，是被你寒脉养了三年的稀罕货，「寒玉月见」。'],
        async () => { const R = R943S; R.turn(Y, 'up'); R.turn('温念', 'up'); for (let i = 0; i < 3; i++) { const d = R.glint(301, 264, { up: 178, s: .07, f: 0 }); await tween(420, t => { d.y = 264 + 60 * t; }); R.drop(d); await R.nap(120); } R.snd('sfx_ice', .35); R.moon('b'); await R.nap(2300); },
        ['', '三滴寒露落进根部。叶孤星指尖引出一缕泛着淡银微光的天璇星力，如春水一般裹住花茎。叶片上的霜纹亮起一层流光，一缕清冷暗香悄然散开。'],
        [() => { R943S.turn(Y, 'left'); }],
        ['温念', '它……它在喝灵气！叶片不冰硬了，好暖、好柔……'],
      ]);
      const k = await pick('此时对温念说的话', ['「它攒了三年的根底，寻常光叫不醒它。你的寒脉也一样。」', '「明早要真开花了，可得看好窗户，别叫唐小桃传出去。」']);
      if (k === 0) await lines([['温念', '……嗯。叶师兄说得对。只要根基还在，总有破壳的那一天。']]);
      else await lines([['温念', '（噗嗤一笑）唐小桃要是听说了，明天一早就捧着瓜子蹲在西院门口了。谢谢你，叶师兄，我心里敞亮多了。']]);
      await cut('次日清晨。窗台白陶盆的枝头，抽出了一枚拇指大小的淡银色花苞，边缘笼着一层细碎星辉。', '卯', { at: [384, 334, 'left'], cast: { 温念: [306, 328, 'up'] }, prep() { const R = R943S; R.moon('c'); } });
      await lines([
        [() => R943S.turn('温念', 'right')],
        ['温念', '叶师兄，快看！它真的抽出花苞了！今早我对着它打坐了一会儿，经脉里滞涩了三年的寒气……竟然轻轻流动了一圈！'],
        [X, '那是自然，寒玉月见受了天璇星力点化，反哺的清辉最擅疏通寒脉。这小姑娘好好修，未必迈不过练气五重那道坎儿。'],
        [Y, '花苞刚长出来，好好养着。等它彻底绽开，我再来讨杯花茶喝。'],
      ]);
      await finish('r943_moon');
      return true;
    }
    return false;
  }
  async function limu() {
    if (step('r943_moon') !== 1) return false;
    await lines([
      ['李木', ((F().sq || {}).r943_crop || {}).s >= 3 ? '叶师兄！这小家伙天天记着你给它涂药的恩呢！今天怎么有空来药园？' : '叶师兄！今天怎么有空来药园？'],
      [Y, '帮我瞧瞧这片月见草叶子。温师妹养了三年不开花。'],
      ['李木', '怪了！这叶子根基壮实得很，脉络里还透着股冰凉气，比我药园里的品相高出好几倍，按理早该开花了呀……'],
      ['李木', '嘿，灵植异变这种深奥药理我可摸不透。丹房那个学徒白芷最爱钻研冷门药书，你拿去给她瞧瞧，她准保认得！她这会儿在药圃那头晒药。'],
    ]);
    next('r943_moon', 2);
    return true;
  }
  async function baizhi() {
    if (step('r943_moon') !== 2) { await say('白芷', '叶师兄！是来领大比备用丹药的吗？'); return true; }
    await lines([
      ['白芷', '叶师兄！是来领大比备用丹药的吗？'],
      [Y, '是专程来找你的。李木说全外门数你认灵植最准，帮我看看这片月见草。'],
      ['白芷', '呀！这株月见草……一直养在冰寒灵气极重的地方吧？'],
      [Y, '嗯，温念师妹的窗台上。她是天生寒脉。'],
      ['白芷', '（翻开《九州灵植异闻录》）找着了！「寻常月见草喜温润月华，然若遇极寒灵脉日夜浸润而不枯，三载之后，其根骨褪凡化寒，谓之寒玉月见。」'],
      ['白芷', '凡俗的月光太弱，推不开它攒了三年的花壳！要两样东西：一是子夜星湖芦苇叶上的寒露，以寒引寒；二是往花心点入一丝精纯的星辰之力，以星辉破寒！'],
      ['白芷', '寒露倒不难采……可咱们修的是《天剑诀》，精纯的星辰之力稀罕得很，得去宝库换昂贵的星辰砂才行……'],
      [X, '哈哈哈！星辰之力？咱们九曜剑典里要多少有多少！天璇星力最柔和细腻，拿来点醒一株灵花，正合适！'],
      [Y, '星辰之力包在我身上。多谢白芷师妹！'],
      ['白芷', '叶师兄连星辰之力都弄得到？若是那花真开了，一定记得跟我说一声，我想记在笔记里！'],
    ]);
    next('r943_moon', 3);
    return true;
  }

  // ---------------- 新人物（R950 模型；赵鸿轩用第九章的 w_zhao） ----------------
  // [名字, 图集 id, 地图, x, y, 什么时候出现, 闲聊]
  const PEOPLE = [
    ['沈算盘', 'shensuanpan', 'tj_life_yard', 1760, 1250, () => true, '库房的账，一笔一笔都得对得上。'],
    ['刘风', 'liufeng', 'tj_life_court', 1560, 1060, () => true, '叶师兄！大比前能不能指点两招？'],
    ['秦烈', 'qinlie', 'tj_life_court', 1640, 1080, () => true, '那块雷击木……我刻成剑穗了，好看吧？'],
    ['陈小满', 'chenxiaoman', 'tj_life_court', 980, 1180, () => step('r943_theft') >= 3, '叶师兄早！我去后山砍柴了！'],
    ['赵鸿轩', 'w_zhao', 'tj_life_garden', 1490, 1190, () => true, '怪了，老老实实引气出剑，灵气反倒比那些花架子顺畅多了。'],
    ['宋铃', 'songling', 'tj_life_court', 1100, 1320, () => true, '叶师兄叶师兄！'],
    ['宋铛', 'songdang', 'tj_life_court', 1180, 1330, () => true, '我们俩可不是胆小鬼！'],
    ['白芷', 'baizhi', 'tj_life_garden', 2060, 1212, () => true, '这一筛药材得赶在日落前收。'],
    ['江映月', 'jiangyingyue', 'tj_life_court', 1260, 1250, () => !!F().r943_jiang, '笛子修好了，谢谢叶师兄。'],
  ];
  const BY = {}; for (const p of PEOPLE) BY[p[0]] = p;
  // R950（Codex 12-22）：八向行走 2016×1200（格 224×240，脚点 112,232，五行 下/左下/左/左上/上，右侧镜像）+ 正面呼吸待机 1280×480（16 帧，格 160×240）+ 对话立绘 781×900，接法同 r943/npc.js
  const IM = {}, OK = {}, V = '?v=1';
  const img = k => { if (!IM[k]) { const im = IM[k] = new Image(); im.onload = () => { OK[k] = 1; }; im.src = 'r950/' + k + '.webp' + V; } return OK[k] ? IM[k] : null; };
  const ROW = { down: [0, 0], downleft: [1, 0], left: [2, 0], upleft: [3, 0], up: [4, 0], downright: [1, 1], right: [2, 1], upright: [3, 1] };
  const DIRS = ['right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright'];
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    const p = a && !a.hidden && a._r943b && BY[a._r943b];
    if (!p) return orig.apply(this, arguments);
    const s = a._r950s || (a._r950s = { dir: a.face || 'down', px: a.x, py: a.y, t0: 0, mv: false, mt: 0, face: a.face });
    const dx = a.x - s.px, dy = a.y - s.py, ms = performance.now(); s.px = a.x; s.py = a.y;
    if (Math.hypot(dx, dy) > .05) { s.dir = DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; s.mt = ms; }
    else if (a.face && a.face !== s.face) s.dir = a.face;
    s.face = a.face;
    const mv = ms - s.mt < 140; if (mv && !s.mv) s.t0 = ms; s.mv = mv;
    const sc = 95 / 224 * ((a.h || 112) / 112);
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 7, 0, 0, 7); ctx.fill();
    ctx.translate(a.x, a.y); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const idle = img(p[1] + '_idle'), walk = img(p[1] + '_walk');
    if (!mv && s.dir === 'down' && idle) {
      const f = Math.floor(ms / 125) % 16;
      ctx.drawImage(idle, (f % 8) * 160, Math.floor(f / 8) * 240, 160, 240, -80 * sc, -232 * sc, 160 * sc, 240 * sc);
    } else if (walk) {
      const f = mv ? 1 + Math.floor((ms - s.t0) / 160) % 8 : 0, r = ROW[s.dir] || ROW.down;
      if (r[1]) ctx.scale(-1, 1);
      ctx.drawImage(walk, f * 224, r[0] * 240, 224, 240, -112 * sc, -232 * sc, 224 * sc, 240 * sc);
    }
    ctx.restore();
  })(drawActorT);
  try { for (const p of PEOPLE) { if (/^w_/.test(p[1])) continue; const key = 'p_r950_' + p[1], id = p[1]; Object.defineProperty(IMG, key, { configurable: true, get() { return img('p/' + id) || undefined; } }); SPEAKERS[p[0]] = Object.assign({}, SPEAKERS[p[0]] || {}, { p: key, name: p[0] }); } } catch (e) { console.warn('r950 portraits', e); }
  try { R846Memory.onLeave(() => { R846Memory.purge(IM); for (const k in OK) delete OK[k]; }); } catch (e) {}
  const talk = name => R943T.run(() => talkIn(name));   // 演完把时辰切回来
  async function talkIn(name) {
    if (!open()) return false;
    if (name === '沈算盘') return await shen();
    if (name === '刘风' || name === '秦烈') return await liufeng();
    if (name === '陆沉舟') return await lu();
    if (name === '陈小满') return await xiaoman();
    if (name === '赵鸿轩') return await zhao();
    if (name === '宋铃' || name === '宋铛') return await song(name);
    if (name === '温念') return await wen();
    if (name === '李木') return await limu();
    if (name === '白芷') return await baizhi();
    return false;
  }
  function mark(name) {
    if (!open()) return false;
    const t = step('r943_theft'), g = step('r943_ghost'), m = step('r943_moon');
    if (name === '沈算盘') return t === 0 || t === 4;
    if (name === '刘风' || name === '秦烈') return t === 1;
    if (name === '陆沉舟') return t === 2;
    if (name === '陈小满') return t === 3;
    if (name === '赵鸿轩') return step('r943_zhao') < 2;
    if (name === '宋铃' || name === '宋铛') return g === 0 || g === 2;
    if (name === '温念') return m === 0 || m === 3;
    if (name === '李木') return m === 1;
    if (name === '白芷') return m === 2;
    return false;
  }
  // 第一阶段的 8 人（r943/npc.js）也要先问第二阶段
  function hook() {
    if (!window.R943Q || R943Q._p2) return !!(window.R943Q);
    const t0 = R943Q.talk, m0 = R943Q.mark;
    R943Q.talk = async n => (await talk(n)) || t0.call(R943Q, n);
    R943Q.mark = n => mark(n) || m0.call(R943Q, n);
    R943Q._p2 = 1; return true;
  }
  if (!hook()) setTimeout(hook, 0); setTimeout(hook, 1500);
  if (typeof tileSetMap === 'function') {
    const enter = tileSetMap;
    tileSetMap = function () {
      const result = enter.apply(this, arguments);
      try {
        const m = world.mapName;
        // 温念窗台上的月见草一直摆在那里；开出花苞以后，顶上多一点微光
        if (m === 'tj_life_w1' && open()) { R943S.keep('moonstand', () => R943S.stand(300, 262, 92)); R943S.keep('moonpot', () => { const a = R943S.moonpot(300, 263, 90); if (sq('r943_moon').s >= 3) a.m = 'c'; return a; }); }
        if (open()) for (const p of PEOPLE) {
          if (p[2] !== m || !p[5]() || (world.actors || []).some(a => a._r943n === p[0])) continue;
          const own = /^w_/.test(p[1]);   // 已有地图模型的（赵鸿轩 = 第九章的 w_zhao）直接用
          if (!own) { img(p[1] + '_idle'); img(p[1] + '_walk'); }
          const a = addActor(own ? p[1] : 'n_r943b_' + p[0], p[3], p[4], own ? '' : p[0], own ? '#ddd' : '#cfd8ff');
          if (own) { a.h = 108; a.name = p[0]; } else a._r943b = p[0];
          a._r943n = p[0]; a.face = 'down'; const P = p;
          a.npc = { name: p[0], mark: () => mark(P[0]), talk: async () => { if (await talk(P[0])) return true; await say(P[0], P[6]); } };
        }
        if (m === 'tj_houshan' && open() && step('r943_ghost') === 1 && typeof addTrigger === 'function') addTrigger(1250, 960, 140, () => R943T.run(cliff), true, true);   // 12-22：原来写在 (950,750)，那是潭水里，走不到
      } catch (e) { console.warn('r943b', e); }
      return result;
    };
  }
  window.R943Q2 = { QS, step, sq, talk, mark, PEOPLE };
})();
