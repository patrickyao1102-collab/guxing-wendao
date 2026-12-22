// ================= R943 · 天剑宗外门第二阶段支线 8–11（剧本：Gemini 12-22，_claude_tmp/外门支线8-11_gemini.md）。只进测试版 =================
// 时机同 4–7：第一次下山历练归宗之后（第九章 c9 ≥ 1）。
// ⑧ 纪霜的睁一只眼闭一只眼（纪霜 → 周砚 → 回纪霜）
// ⑨ 大鹏鸟的伙食危机（许大勺 → 李木采灵菇 → 回许大勺，去后山喂天鹏）
// ⑩ 隐藏·怪人的半张阵图（做完「听泉桥下的无名剑」和「不开花的月见草」后找陆沉舟 → 去藏经阁拓碑 → 回陆沉舟）
// ⑪ 隐藏·演武场的残影（第九章结束后，夜里独自去演武广场）
// 奖励照作者 12-21：宝石 / 淬灵料 / 星辰点 / 悬赏点，不给吃的。
(function () {
  if (window.GX_RELEASE) return;
  const F = () => (S.flags = S.flags || {});
  const sq = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });
  const step = (id, v) => { const L = F().r943 = F().r943 || {}; if (v !== undefined) L[id] = v; return L[id] || 0; };
  const open = () => (F().c9 || 0) >= 1;
  const night = () => { try { return F().qz_shi === '戌' || F().qz_shi === '子' || (window.TOD && TOD() === 'night'); } catch (e) { return false; } };
  const X = '星旋', Y = '叶孤星';
  const lines = L => R943S.lines(L);
  async function pick(title, opts) { const k = await choose(title, opts); return k < 0 ? 0 : k; }
  const cut = (text, shi, scene) => R943S.cut(text, shi, scene);   // 12-22：换场的旁白在新画面上念（见 quests.js 的 R943S）
  const gem = (...ids) => { for (const id of ids) if (typeof ITEM_DB !== 'undefined' && ITEM_DB[id]) return id; return null; };

  const QDEF = [
    { id: 'r943_jishuang', name: '纪霜的睁一只眼闭一只眼', giver: ['tj_life_court', '纪霜'], where: '天剑宗 · 外门弟子院 · 纪霜',
      desc: '大师姐当众罚了周砚和柳青青去拔草，转头却往你手里塞了一只玉瓶。', goals: ['', '把玉瓶交给周砚（外门弟子院）', '回外门弟子院找纪霜'], nav: [null, ['tj_life_court', '周砚'], ['tj_life_court', '纪霜']],
      reward: { exp: 180, points: 25, xs: 25, items: [[['g_jin'], 1], [['q_sha'], 3]] } },
    { id: 'r943_peng', name: '大鹏鸟的伙食危机', giver: ['tj_life_yard', '许大勺'], where: '天剑宗 · 膳堂外院 · 许大勺',
      desc: '银翼天鹏嫌膳堂的肉又腥又柴，踢翻食盆绝食了。', goals: ['', '去药圃找李木采云雾灵菇', '把灵菇送回膳堂外院许大勺'], nav: [null, ['tj_life_garden', '李木'], ['tj_life_yard', '许大勺']],
      reward: { exp: 180, points: 25, xs: 25, items: [[['g_huo'], 1], [['q_jing'], 1]] } },
    { id: 'r943_zhen', name: '怪人的半张阵图', giver: ['tj_life_e1', '陆沉舟'], where: '天剑宗 · 东院甲一 · 陆沉舟', hidden: true,
      desc: '东一房门口的木屑堆里，有半块烧裂的桃木阵牌。', goals: ['', '去藏经阁外的碑廊拓「回阳化霜纹」', '把拓片带回东院甲一给陆沉舟'], nav: [null, ['tj_scripture', ''], ['tj_life_e1', '陆沉舟']],
      reward: { exp: 260, points: 50, xs: 40, items: [[['g_shui'], 1], [['q_jing'], 2]] } },
    { id: 'r943_canying', name: '演武场的残影', giver: ['tj_front', '演武广场'], where: '天剑宗 · 演武广场（夜里）', hidden: true,
      desc: '子夜的演武场，擂台东北角的陈年剑痕里有剑鸣。', goals: ['', '夜里再去演武广场，接完那三招', ''], nav: [null, ['tj_front', '']],
      reward: { exp: 300, points: 50, xs: 40, items: [[['g_jy1', 'g_jy'], 2]] } },
  ];
  const disp = r => Object.defineProperty(Object.assign({}, r), 'items', { enumerable: true, get() { return r.items.map(([ids, n]) => [gem(...ids) || ids[0], n]); } });
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', n: 1, cond: open, accept: [], done: [], reward: disp(q.reward), r943: true, hidden: !!q.hidden };
    Object.defineProperty(d, 'goal', { enumerable: true, get() { return q.goals[step(q.id)] || q.desc; } });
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
  const raw = id => QDEF.find(x => x.id === id).reward;
  function rewardText(r) {
    const out = ['修为 +' + r.exp, '星辰点 +' + r.points, '悬赏点 +' + r.xs]; if (r.gold) out.push('灵石 +' + r.gold);
    for (const [ids, n] of r.items) { const id = gem(...ids); if (id) out.push(ITEM_DB[id].name + ' ×' + n); }
    return out;
  }
  async function accept(id) {
    const d = QS[id];
    const k = await choose('支线 · ' + d.name, ['接下（报酬：' + rewardText(raw(id)).join('、') + '）', '下次再说']);
    if (k !== 0) return false;
    sq(id).s = 1; step(id, 1); try { playSnd('ui_confirm'); } catch (e) {} if (d.goal) toast('接取支线：' + d.name + ' —— ' + d.goal, 2600); return true;
  }
  function found(id) { sq(id).s = 1; step(id, 1); try { playSnd('ui_confirm'); } catch (e) {} toast('发现隐藏支线：' + QS[id].name + (QS[id].goal ? ' —— ' + QS[id].goal : ''), 3000); }
  const next = (id, n) => { step(id, n); toast('支线 · ' + QS[id].name + ' —— ' + QS[id].goal, 2600); };
  async function finish(id) {
    const h = S.hero, r = raw(id), lv0 = h.lv;
    sq(id).s = 3; step(id, 9);
    h.points = (h.points || 0) + r.points; h.xs = (h.xs || 0) + r.xs; if (r.gold) h.gold = (h.gold || 0) + r.gold;
    for (const [ids, n] of r.items) { const it = gem(...ids); if (it) addItem(it, n); }
    const ups = typeof gainExp === 'function' ? gainExp(r.exp) : 0;
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('支线完成 · ' + QS[id].name, rewardText(r));
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    try { window.TJ_SIDE_CHECK && TJ_SIDE_CHECK(); } catch (e) {}
  }
  const done = id => sq(id).s >= 3;

  // ---------------- ⑧ 纪霜的睁一只眼闭一只眼 ----------------
  async function ji() {
    const s = step('r943_jishuang');
    if (s === 0) {
      await cut('清晨，星湖西岸的垂柳下。周砚笨手笨脚地把两个热素菜包递给柳青青——远处青石小径上，纪霜一身深青执事服走来，脸沉了下去。', '卯');
      await lines([
        ['纪霜', '周砚！柳青青！卯时三刻的晨练钟早敲过了，你们两个躲在柳树底下做什么？！'],
        ['周砚', '纪、纪师姐！是我不好，我买包子耽搁了柳师妹的工夫……'],
        ['', '纪霜眼角一扫——远处山道上，两名督查大比的内门执事正往这边张望。她嗓门反倒又扬高了半分。'],
        ['纪霜', '大比还有几天就开了，一个个散漫成这样！你们两个，去东岸把翠竹亭后头那半亩杂草拔干净，午时我来查验！少拔一棵，加抄三十遍外门戒律！'],
        [X, '诶，小子，看清没？那俩内门执事要撞见晨练偷懒谈情说爱，准记一笔大过。这母老虎抢先吼一嗓子，把人罚到最清静的竹亭后头去——合着是替他俩挡了一灾！'],
      ]);
      await cut('竹径清幽，四下无人。纪霜听见身后的脚步声，停下回头。');
      await lines([
        [Y, '纪师姐，你把那俩人罚到翠竹亭后头一块儿拔草——那地方背风又没人，我怎么瞧着不像受罚，倒像给他们腾地方说悄悄话？'],
        ['纪霜', '叶孤星，你如今是引魂境，大比上的头号热门，说话还是这副吊儿郎当的德行？翠竹亭后头草长得齐腰深，不拔了，留着招蛇咬人？'],
      ]);
      const k = await pick('如何接纪霜的话', ['「师姐治军严谨。不过那俩执事要撞见了，可就不是拔草这么轻巧了。」', '「我看师姐走得这么慢，是不是有话等我顺路帮忙？」']);
      if (k === 0) await lines([['纪霜', '（轻哼一声，别过脸）外门的弟子做错了事，自然由外门自己罚，轮不到旁人指手画脚。']]);
      else await lines([['纪霜', '（耳尖微红）你这双眼睛倒是越发毒了……站住，确实有件事劳烦你跑一趟。']]);
      await lines([
        ['纪霜', '（确认四下无人，从袖袋里摸出一只素面青玉瓶塞过来）拿着。一会儿去东岸，交给周砚。'],
        [Y, '六颗上品聚气丹？外门丹房一个月才发一两颗，师姐这是攒了多久？'],
        ['纪霜', '半年。我修为卡在练气九重巅峰，聚气丹对我用处不大。周砚那木头疙瘩，剑练得比谁都扎实，就是没背景没灵石，卡在练气七重快一年了。他要是大比头一轮就被扫下台，那些长舌妇指不定在柳青青背后嚼什么。'],
        [Y, '那师姐干嘛不自己给他？'],
        ['纪霜', '我刚骂完他，转头塞丹药，外门大师姐的威严还要不要了？那小子轴得像头牛，我给他能推辞半个时辰！你就说是你下山剿匪顺手得的余药，引魂境用不上——他保管老老实实收下。别把我的名字漏出去。'],
        [Y, '遵命，纪师姐。这「人情」，我替你背了。'],
      ]);
      if (!(await accept('r943_jishuang'))) return true;
      return true;
    }
    if (s === 2) {
      await cut('傍晚，霞光满天。纪霜巡完最后一遍演武场，回到巡夜岗亭——石桌上多了一壶温热的清心灵茶，压着一张没署名的字条：「草已拔净，绝不懈怠，大比必进前十。」', '酉');
      await lines([
        ['纪霜', '（嘴角极快地牵起一抹笑，又板起脸）叶孤星！不是让你把嘴闭严实了吗？！'],
        [Y, '我可一个字没提你名字啊！是人家眼睛尖、心里亮堂！纪师姐慢慢喝茶，我先撤了！'],
        [X, '嘿，刀子嘴豆腐心，这外门大师姐当得还真不赖。'],
      ]);
      await finish('r943_jishuang');
      return true;
    }
    return false;
  }
  async function zhou() {
    if (step('r943_jishuang') !== 1) return false;
    await cut('翠竹亭后的草坡。周砚挽着袖子卖力拔草，把最好拔的一小块留给柳青青；柳青青坐在石阶边捆草束，时不时递块帕子过去。');
    await lines([
      [Y, '哟，拔草呢？再拔半个时辰都能开荒种萝卜了。这瓶聚气丹拿着，我下山攒的存货，引魂境用不上了。大比前稳稳境界，冲一冲练气八重。'],
      ['周砚', '使不得使不得！叶师兄，六颗上品聚气丹少说值几十块灵石，我哪能白拿你的东西……'],
      ['', '柳青青的目光落在玉瓶底部——那里刻着一个极小的「霜」字，是执事堂发月例丹药的刻痕。她微微一怔，抬头看了叶孤星一眼。'],
      [X, '嘿，那柳丫头眼神真尖，瞧见瓶底刻字了！小子，你怎么圆？'],
    ]);
    const k = await pick('面对周砚的推辞与柳青青的察觉', ['替纪霜保密：「瓶子是我随手拿的，药是我多出来的。」', '留个话口：「这药是外门里最操心你们前程的人攒下的。」']);
    if (k === 0) await lines([
      [Y, '别跟我磨叽，我最怕欠人情。你收下好好练剑，大比上别给外门丢脸，就算还我了。'],
      ['周砚', '叶师兄如此看重，周砚绝不推辞！大比之上，弟子定拼尽全力！'],
      ['', '柳青青站在一旁抿唇一笑，朝叶孤星递去一个心照不宣的眼神，没有拆穿。'],
    ]);
    else await lines([
      [Y, '收着吧。这是有人省吃俭用攒了半年、专门留给肯下死功夫的弟子的。你推来推去，回头在台上输得难看，小心某位大师姐拿戒尺敲你手心。'],
      ['周砚', '（看见瓶底的「霜」字，眼眶一下子红了）这……这是纪师姐的月例丹……她嘴上骂得凶，原来……'],
      ['柳青青', '纪师姐最要面子，既然托了叶师兄，咱们便装作不知道，把恩情记在心里，大比上打出个好成绩，才最合师姐心意。'],
      ['周砚', '嗯！'],
    ]);
    next('r943_jishuang', 2);
    return true;
  }

  // ---------------- ⑨ 大鹏鸟的伙食危机 ----------------
  async function xu() {
    const s = step('r943_peng');
    if (s === 0) {
      await cut('后山老松崖边，银翼天鹏傲立巨石，面前一盆膳堂送来的水煮赤焰狼肉早已凉透，一口未动。叶孤星刚把盆往前推了两寸——它一爪子把木盆踢出一丈远，拿后背对着他。');
      await lines([
        [X, '好你个眼高于顶的扁毛畜生！——小子，它在神识里骂你呢！说这肉又腥又柴，灵气散得一干二净，拿来糊弄高贵的银翼天鹏，简直奇耻大辱！'],
        [X, '灵禽嘴刁，水煮兽肉血腥气没去干净，它自然不吃。找膳堂那个大块头想想办法！'],
      ]);
      await lines([
        ['许大勺', '叶师兄！今儿怎么有空来后厨？俺新卤了一锅灵猪肉，这就给你切一盘！'],
        [Y, '不是我吃，是后山那位银翼天鹏大爷绝食了。膳堂送的肉，它闻都没闻就一爪子踢飞了。'],
        ['许大勺', '啥？！那是杂役图省事，滚水一焯就端上去了，血沫子都没撇干净，连俺都不爱吃！'],
        ['许大勺', '飞禽灵兽最喜清鲜、忌腥膻！挑最嫩的里脊泡去血水，文火慢炖——再配李木药园阴坡石缝里的云雾灵菇，切半根赤阳萝卜垫锅底。俺拿这口大铁勺打赌，锅盖一掀，凤凰大鹏都得乖乖低头！'],
      ]);
      if (!(await accept('r943_peng'))) return true;
      await lines([[Y, '听着我都饿了。我去药圃找李木采灵菇，肉就麻烦许师兄先备着！']]);
      return true;
    }
    if (s === 2) {
      await cut('傍晚，后山老松崖下。许大勺和李木抬着一只滚烫的大砂锅，躲在巨石后探头张望。叶孤星把砂锅放在青石上，掀开了锅盖——醇厚清鲜的肉香顺着晚风直往松枝上飘。', '酉');
      await lines([
        [Y, '晚饭来了。许大勺亲手炖的云雾灵菇灵兽肉，不吃的话，我就端回去分了啊。'],
        ['', '松枝上，银翼天鹏睁开淡金的眼，喉咙极隐蔽地滚了一下，仍端着架子慢悠悠落到青石边，傲娇地轻鸣一声。'],
        [X, '哈哈哈！它嘟囔：「区区凡俗烟火，也想收买本座？本座今日心情尚可，便勉为其难尝一口，免得这人族厨子伤心！」'],
        [Y, '行，大爷您慢用，我们不看您吃。'],
        ['', '三人刚转过身，身后便传来一阵毫无形象的狼吞虎咽。半盏茶后转回来——砂锅亮得能照出人影，天鹏已飞回青石上，拿翅膀尖理着嘴边的油星，眼神飘向晚霞。'],
      ]);
      const k = await pick('如何回应嘴硬的银翼天鹏', ['「哟，锅洗得真干净，许师兄都省得刷锅了。」', '「多谢大鹏前辈赏脸。」']);
      if (k === 0) await lines([['', '天鹏浑身银羽「刷」地炸开，恼羞成怒地「唳」了一声，扇风吹乱了叶孤星的额发。'], [X, '哈哈哈哈！它说下次赶路把你从半空颠下去！不过……嘿，你看地上！']]);
      else await lines([['', '天鹏极受用地点了两下头，冲许大勺和李木柔和地低鸣一声。'], [X, '它说那黑脸厨子手艺不错，勉强配给它做饭，以后天天照这个标准来！']]);
      await lines([
        ['', '天鹏一抖银翼，一根流转着清冷银辉与风雷灵力的灵羽悠悠飘落在叶孤星脚边；又朝许大勺扇出一缕清风，涤去了他满身的油烟疲惫。'],
        ['许大勺', '哎哟！这风真神了，俺站了一天灶台腰都不酸了！往后只要大鹏前辈在宗门，俺天天给它变着花样炖！'],
        ['李木', '灵菇药园管够！'],
        [Y, '得，伙食危机总算解除了。'],
      ]);
      await finish('r943_peng');
      return true;
    }
    if (s === 1) { await say('许大勺', '肉俺泡上了！就等云雾灵菇——叶师兄快去药圃找李木！'); return true; }
    return false;
  }
  async function limu() {
    if (step('r943_peng') !== 1) return false;
    try { if (window.R943Q2 && R943Q2.step('r943_moon') === 1) return false; } catch (e) {}   // 月见草那条先说
    await lines([
      ['李木', '给少宗主的银翼天鹏炖汤？走走走！北边阴坡石缝里刚冒了一茬云雾灵菇，灵气最足！'],
      ['', '赤尾小灵狐屁颠屁颠跟在后面，伸出小爪子就想扒拉最大的一朵。'],
      ['李木', '诶诶诶！小馋鬼，这是给大鹏前辈炖汤的，回头给你留一朵小的烤着吃！'],
      [Y, '（采满一小篮灵菇，又拔了两根赤阳萝卜）谢了。对了，陈小满搬去东二房跟你和张峰住，没闹什么幺蛾子吧？'],
      ['李木', '哪能啊！小满勤快得很，天不亮就帮我挑水劈柴。待会儿炖好了，俺能跟着去后山远远瞅一眼天鹏不？听说它翅膀展开有两丈宽呢！'],
      [Y, '行啊，一起去。看那位大爷待会儿还嘴不嘴硬。'],
    ]);
    next('r943_peng', 2);
    return true;
  }

  // ---------------- ⑩ 隐藏·怪人的半张阵图 ----------------
  const zhenReady = () => done('r943_sword') && done('r943_moon');
  async function lu() {
    const s = step('r943_zhen');
    try { if (window.R943Q2 && R943Q2.step('r943_theft') === 2) return false; } catch (e) {}   // 库房案那一问先说
    if (s === 0 && zhenReady()) {
      await cut('东一房门口的竹帚旁堆着一撮木屑和烧焦的桃木碎块，空气里飘着松木焦香混朱砂味。叶孤星脚尖踢到半块暗红的桃木牌，弯腰拾了起来。');
      await lines([
        [X, '等等！别丢！这刻纹是陆氏阵法的底子——可既不是防身阵，也不是困敌阵，倒像是聚拢至柔的纯阳暖气、往人经脉里慢慢导引的……温脉阵？'],
        [Y, '温脉阵？陆沉舟自己又不畏寒……'],
        ['陆沉舟', '（推门出来，脚步一僵）叶师兄。那是刻坏了的废料，脏手，给我吧。'],
        [Y, '陆师兄，这木牌中央的转折纹是不是太急了？纯阳灵气聚到第三道坎化不开，才把木头撑裂的吧？'],
        ['陆沉舟', '（一怔，轻叹）……叶师兄入了引魂境，神识果然敏锐。进来说吧。'],
      ]);
      await cut('屋里长案上铺满了画废的宣纸，角落堆着七八块烧裂的桃木与暖玉废片。案上摊着半张泛黄残卷，四个古篆：聚阳温脉。桌角还摆着一只洗得干干净净的青瓷空碗。');
      await lines([
        ['陆沉舟', '陆家早年收录的医道辅助残阵，能聚微阳之气，徐徐化开滞涩寒毒，灵气温柔，练气境经脉也受得住。可惜陆家遭难，阵图烧了最后三寸收尾纹。我试了二十多次，每次走到化寒入阳的节点就过刚而折。'],
        ['陆沉舟', '我听前辈提过，藏经阁外竹林碑廊最西侧那块断碑上，刻着前人调理寒气反噬的「回阳化霜纹」，与此阵同源。若能看清走笔，我必能补全。'],
        [Y, '藏经阁外头而已，陆师兄怎么不自己去拓？'],
        ['陆沉舟', '藏经阁重地，我不过是寄居外门的落魄之人，贸然去拓古碑，只怕惹长老起疑……可否劳烦叶师兄跑一趟？'],
        [X, '这闷葫芦，心里惦记着人家小姑娘，嘴上一个字不提！藏经阁那位张长老你熟得很嘛，帮他这一回！'],
        [Y, '小事一桩。你先歇会儿，别把一屋子木头全烧成炭了。'],
      ]);
      found('r943_zhen');
      return true;
    }
    if (s === 2) {
      await cut('东一房油灯初上。陆沉舟展开墨拓，目光钉在那几笔婉转回环的纹路上，眉头骤然舒展。', '戌');
      await lines([
        ['陆沉舟', '原来如此……不该硬引纯阳直冲寒脉，而是借寒化水，再以三转回阳之纹温水润冰……好精妙的手法！'],
        ['', '他以指为刀，在一块暖玉坯上一笔刻成。玉盘「嗡」地轻震，泛起一层淡金微光，不烫不燥，像晒透了冬日阳光的棉絮。'],
        [Y, '成了。这尺寸，正好垫在窗台那盆刚抽花苞的寒玉月见底下，或者垫在粥碗底下，都不显眼。'],
        ['陆沉舟', '（耳根悄悄红了，沉默片刻）……你猜到了。'],
      ]);
      const k = await pick('此时对陆沉舟说的话', ['「一寒一温相济，温师妹的寒脉能好受许多。」', '「你不会又打算悄悄放门口不留名吧？」']);
      if (k === 0) await lines([['陆沉舟', '嗯。白芷说寒玉月见虽能疏通寒脉，终究性寒，久了怕伤元气。有这阵盘垫在盆底，日积月累，她卡了三年的瓶颈便有望松动。']]);
      else await lines([['陆沉舟', '她性子太善，知道了定要想法子还我人情。半年前我最落魄、连门都不愿出的时候，她每天把热粥放在我门槛上，从没敲门讨过一句谢。如今……换我放一回，挺好的。']]);
      await lines([['陆沉舟', '叶师兄，上次替我寻回祖父断剑，这次又帮我拓回古纹，陆沉舟铭记在心。']]);
      await cut('入夜，月色清凉。叶孤星远远站在西院竹巷口，看见一道青衣身影悄无声息地走到西一房门前，蹲下身，把那枚泛着暖光的阵盘压在门口洗净的青瓷空碗底下，望了一眼窗台上月下微颤的淡银花苞，转身离去。', '戌');
      await lines([[X, '啧，两个闷葫芦，一个偷偷送粥，一个偷偷送阵。不过说真的，看着还挺让人心里暖和的。']]);
      await finish('r943_zhen');
      return true;
    }
    if (s === 1) { await say('陆沉舟', '藏经阁外竹林碑廊，最西侧那块断碑。'); return true; }
    return false;
  }
  let busy = false;
  async function stele() {
    if (busy || step('r943_zhen') !== 1) return;
    busy = true;
    try {
      await cut('藏经阁外翠竹环绕。西侧碑廊的石阶前，须发皆白的张长老正负手散步。');
      await lines([
        ['张长老', '哟，这不是少宗主吗？听说你下山破了黑风寨和苍月城的大案，还踏入了引魂境！今日来藏经阁借剑诀？'],
        [Y, '（想起十八岁生辰那夜溜进禁阁，害长老平地摔了一跤，忍着笑）张长老安好。晚辈想在阁外那块旧断碑上拓一段古阵纹。'],
        ['张长老', '那块残碑上刻的是调理寒气入体的杂学阵纹，连内门弟子都不看。少宗主修的是刚猛的星辰剑意，怎么对这种温养的东西感起兴趣来了？'],
        [X, '老头子眼神还挺好使！别把上次滑倒那茬提起来啊。'],
      ]);
      const k = await pick('如何回答张长老', ['「外门陆师兄想借古纹推演一道替同门调理寒脉的阵法，我替他来拓。」', '「晚辈修剑，深觉刚极易折，想借这几笔悟一悟刚柔并济。」']);
      if (k === 0) await lines([['张长老', '陆家那个遗孤？那孩子性子孤僻，没想到心里还装着同门疾苦，难得！去吧，拓完顺手把碑上的青苔扫干净。']]);
      else await lines([['张长老', '好一个「刚极易折、刚柔并济」！少宗主入了引魂境却不骄不躁，比老夫当年强多了！去拓吧！']]);
      await cut('叶孤星拂去断碑上的青苔，铺纸上墨。一道流畅婉转、如春风化雪般圆融的收尾纹——「回阳化霜纹」，清清楚楚印在了宣纸上。');
      next('r943_zhen', 2);
    } finally { busy = false; }
  }

  // ---------------- ⑪ 隐藏·演武场的残影 ----------------
  // 残影 = 叶孤星现成的剑招帧调青、半透明（R943S.shade）。两人隔空对剑意：人基本不动，来去的是剑气、星点和灵光。叶孤星站测灵碑前 900，残影在擂台东北角 1135
  const U = k => 900 + 235 * k, MY = 1352;   // 两人之间的落点
  async function bout(n) {
    const R = R943S, a = R.kit; if (!a || !a._stgDraw) return;
    if (n === 1) {   // 一记直刺：剑意凝在剑尖，化一线青光破风而来
      await R.frames(a, [2, 4], 260); R.burst(a.x, a.y, { s: .2, ms: 900, up: 70 }); await R.nap(520); a.f = 6; R.snd('sfx_sword_ring', .6);
      R.thrust(U(.56), MY, { flip: true, s: .22, ms: 700 }); await R.nap(260); a.f = 7;
    }
    if (n === 2) {   // 半式点星：星点断断续续，连不成一线
      await R.frames(a, [5, 4], 240); R.snd('sfx_sword_ring', .5);
      for (const [f, x, y, s] of [[3, U(.81), 96, .13], [4, U(.65), 60, .11], [3, U(.53), 88, .15], [5, U(.39), 52, .1]]) { a.f = f; R.burst(x, MY, { s, ms: 760, up: y }); await R.nap(230); } a.f = 6;
    }
    if (n === 3) {   // 百年执念压在剑尖：身影淡下去，灵光往剑上聚
      await R.frames(a, [2, 3, 4], 260); const lit = tween(1500, t => { a.alpha = 1 - .4 * t; }); R.snd('sfx_charge', .5);
      for (let i = 0; i < 6; i++) { R.burst(a.x + 6, a.y, { s: .1 + i * .035, ms: 520, up: 116 }); await R.nap(230); } await lit;
    }
  }
  async function clash(n, k) {
    const R = R943S, a = R.kit, p = world.player; if (!a || !a._stgDraw) return;
    if (n === 1) {
      R.pose('cast'); R.snd('slash', .5);
      if (k === 0) { R.thrust(U(.3), MY, { s: .2, ms: 620 }); await R.nap(150); R.burst(U(.49), MY, { s: .34, ms: 720 }); S.shake = 5; await tween(300, t => { p.x = lerp(900, 882, t); }); }
      else { R.slash(U(.22), MY, { s: .3, rot: .5, ms: 700 }); R.thrust(U(.48), MY, { flip: true, s: .18, ms: 620, rot: .2 }); }
      await R.nap(620);
    }
    if (n === 2) {
      R.pose('cast');
      if (k === 0) { R.burst(U(.41), MY, { s: .4, ms: 900 }); S.shake = 4; await tween(600, t => { a.alpha = 1 - .15 * Math.sin(t * Math.PI); }); }
      else {         // 天璇星力托上去，断断续续的星点连成一线
        for (const [x, y] of [[U(.22), 60], [U(.41), 74], [U(.6), 90], [U(.79), 106]]) { R.burst(x, MY, { s: .13, ms: 900, up: y }); await R.nap(130); }
        R.thrust(U(.61), MY, { s: .3, ms: 900, up: 84, rot: -.16 }); a.f = 7;
      }
      R.snd('sfx_sword_ring', .6); await R.nap(760);
    }
    if (n === 3) {   // 青影一剑如流星，星辉迎上去，在半空交融
      a.f = 5; R.snd('sfx_sword_ring', .8); R.thrust(U(.65), MY, { flip: true, s: .34, ms: 760, up: 66 }); await R.nap(120); a.f = 6; R.pose('cast'); R.thrust(U(.26), MY, { s: .28, ms: 760, up: 66 });
      await R.nap(200); R.burst(U(.47), MY, { s: .62, ms: 1100, up: 66 }); R.slash(U(.47), MY, { s: .5, ms: 760, up: 66 }); S.shake = 8; S.flash = .3; S.flashColor = '#dffcf6';
      await R.nap(1000); R.fade(a, .9, 900); await R.frames(a, [2, 1, 0], 380); R.pose(); R.turn(p, 'right'); return;
    }
    R.pose('idle'); a.f = 1; await tween(320, t => { p.x = lerp(p.x, 900, t); }); a.f = 6; await R.nap(150);
  }
  async function canying() {
    if (busy || step('r943_canying') > 1) return;   // 12-23：1 = 接过、中途退出，夜里再来能接着打完
    busy = true;
    try {
      if (step('r943_canying') === 0) found('r943_canying');
      await cut('子夜，白日喧闹的演武广场万籁俱寂。月光洒在青石板上，测灵碑与战力碑拉出长长的影子。叶孤星路过擂台，腰间的星痕剑忽然发出一声极清越的共鸣。', '子', { at: [735, 1392, 'right'], cam: [1000, 1240], play: () => R943S.walk(Y, 900, 1362, { spd: 90, face: 'right' }).then(() => R943S.snd('sfx_sword_ring', .7)) });
      await lines([
        [X, '看擂台东北角那块泛白的青石板！……别紧张，不是鬼。那是一缕极纯粹、百余年都没散掉的残留剑意！你的剑气太锐、神识又干净，正好把它从石头灵脉里勾出来了！'],
        async () => { const R = R943S; await Promise.all([R.sword(), R.load(R.F.YE)]); const a = R.kit = R.shade(1135, 1338, -1); a.alpha = 0; R.burst(1135, 1338, { s: .34, ms: 900, up: 20 }); a._z = -26; await tween(1500, t => { a.alpha = t; a._z = -26 * (1 - t); }); a._z = 0; await R.nap(500); await R.frames(a, [1, 2, 3, 4, 5, 6], 130); },
        ['', '刻着一道深深剑痕的青石上升起一缕淡青微光，凝成一道半透明的消瘦身影：百年前老式样的粗布外门弟子服，袖口磨得发白，手握一柄最普通的制式青铁剑。它郑重地行了一个外门切磋起手礼，横剑胸前。'],
        [Y, '前辈想问剑？好，晚辈叶孤星，接前辈三招。'],
        [X, '这缕残影只有练气九重巅峰的影子，可剑招纯熟到骨子里去了！你要拿引魂境的修为把它震碎，这百年的剑意就白散了。收着点，好好陪它打完三回合！'],
        [Y, '我知道。对一位真正的剑修，最体面的敬意，就是好好接他的剑。'],
        [() => { R943S.pose('idle'); return R943S.nap(300); }],
        () => bout(1),
        ['', '【第一回合】青衣剑影脚下微沉，只是一记入门弟子人人都会的「基础直刺」——却快到撕裂夜风，稳到毫无半分多余颤动。'],
      ]);
      const a = await pick('第一回合', ['压到练气九重，同样一记直刺迎上去', '以破军剑意轻贴剑脊，卸开这一剑']);
      await clash(1, a);
      if (a === 0) await lines([['', '「叮——！」双剑相交，叶孤星手腕一麻，竟被逼退了半步。'], [Y, '好快、好稳的一剑！']]);
      else await lines([[Y, '一招直刺能练到这份上，前辈不知挥了多少万剑……']]);
      await lines([
        () => bout(2),
        ['', '【第二回合】剑影欺近三步，手腕急转——形似《天剑诀》里的「点星」，却因没有内门心法，灵力流转生涩勉强，是日复一日偷看演武、自己拼凑出来的半残剑招。'],
        [X, '……这人没进过内门，压根没学过完整的《天剑诀》，全靠自己硬生生悟出这么半式残缺的点星……'],
      ]);
      const b = await pick('第二回合', ['不揭短，稳稳横剑硬接', '顺着他滞涩的半寸空隙，以星辰剑气轻托，补齐那半段轨迹']);
      await clash(2, b);
      if (b === 0) await lines([['', '青色剑气在月下炸开一圈涟漪。剑影微微一颤，似是感到了对手毫无保留的认真，周身淡青光芒亮了一分。']]);
      else await lines([['', '那缕残缺剑势骤然贯通，化作一道完整的星芒划破夜空。剑影动作一滞——仿佛隔着百年，终于看清了自己苦求半生、只差一线的风景。']]);
      await lines([
        () => bout(3),
        ['', '【第三回合】剑影已淡得几乎随风要散。它把石缝里残留百年的所有执念压在剑尖，倾尽所有，斩出最后一剑——亮得像一颗明知会坠落、仍要划破黑夜的流星。'],
        [Y, '前辈，接住了！'],
        () => clash(3),
        ['', '「锵——！」星辉与青影在半空交融，剑鸣悠长。三息之后，剑风平息，青衣剑影缓缓垂下了手中的铁剑。'],
        ['青衣剑影', '……练气九重……还是差半步，进不了内门……长老说我筋骨太钝，注定走不远……可我在外门这三十年，每天三千剑，一剑也没偷过懒……'],
        ['青衣剑影', '后来的师弟，你说……我刚才那一剑，算不算快？'],
      ]);
      const c = await pick('回答这位百年前的外门师兄', ['「快，而且稳得可怕。你握的，是堂堂正正的真剑修之剑。」', '「三十年每日三千剑……师兄，今天我替天剑宗记住了。」']);
      if (c === 0) await lines([[Y, '快，而且稳得可怕！进不进内门，那是资质和机缘的事；可三十载寒暑不辍，把一招直刺练到这份上——你手里握的，就是堂堂正正的真剑修之剑！']]);
      else await lines([[Y, '（收剑入鞘，深深一礼）三十年每日三千剑，这份心志，比多少仗着天赋沾沾自喜的天才都重！师兄，你的剑不仅快，而且重若千钧——今天，我叶孤星替天剑宗记住了。']]);
      await lines([
        async () => { const R = R943S, a = R.kit; a.f = 1; await R.nap(700); a.f = 0; await R.nap(700); for (let i = 0; i < 5; i++) { R.burst(a.x + (i - 2) * 26, a.y - (i % 2) * 30, { s: .16 + .03 * i, ms: 1300 }); await R.nap(170); } await tween(1500, t => { a.alpha = 1 - t; a._z = 46 * t; }); R.drop(a); },
        ['', '青衣残影像是终于卸下了背负百年的包袱，深深回了一礼，化作漫天温暖的淡青剑光，如星尘般洒满演武场，消散在月色里。'],
        ['', '擂台东北角那块青石「咔哒」一声松动。石下有个油布层层包着的小石匣，里面是一本边角翻得起毛的线装册子——《外门无名剑理手札》。末页一行淡墨小字：「愿后世资质平庸之同门，少走些弯路。」'],
        [X, '……小子，我见过太多飞天遁地的剑仙、惊才绝艳的大能。可今晚头一回觉得——有些走不到山顶的人，光是站在这半山腰挥了一辈子剑，也挺了不起的。'],
        [Y, '嗯。明早我把这本手札抄一份，放到外门练剑台边上。赵鸿轩、周砚，还有往后卡在瓶颈里的师弟，都用得上。'],
      ]);
      await finish('r943_canying');
    } finally { busy = false; }
  }

  // ---------------- 接线 ----------------
  const talk = name => R943T.run(() => talkIn(name));   // 演完把时辰切回来
  async function talkIn(name) {
    if (!open()) return false;
    if (name === '纪霜') return await ji();
    if (name === '周砚') return await zhou();
    if (name === '许大勺') return await xu();
    if (name === '李木') return await limu();
    if (name === '陆沉舟') return await lu();
    return false;
  }
  function mark(name) {
    if (!open()) return false;
    const j = step('r943_jishuang'), p = step('r943_peng'), z = step('r943_zhen');
    if (name === '纪霜') return j === 0 || j === 2;
    if (name === '周砚') return j === 1;
    if (name === '许大勺') return p === 0 || p === 2;
    if (name === '李木') return p === 1;
    if (name === '陆沉舟') return z === 2;   // 隐藏支线不提前亮感叹号
    return false;
  }
  function hook() {
    if (!window.R943Q || R943Q._p3) return !!(window.R943Q && R943Q._p3);
    if (!R943Q._p2) return false;   // 等第二阶段 4–7 先挂好
    const t0 = R943Q.talk, m0 = R943Q.mark;
    R943Q.talk = async n => (await talk(n)) || t0.call(R943Q, n);
    R943Q.mark = n => mark(n) || m0.call(R943Q, n);
    R943Q._p3 = 1; return true;
  }
  if (!hook()) { setTimeout(hook, 0); setTimeout(hook, 1600); setTimeout(hook, 4000); }
  // 12-23：进图后等屏幕上没别的事再开演（原来只看进图后那一下，正好在说话 / 弹提示就错过了，得出去再进来）
  let wait = 0;
  function arrive(map, ms, ok, fn) {
    clearInterval(wait); const t0 = performance.now();
    wait = setInterval(() => { try {
      if (world.mapName !== map || !ok()) return clearInterval(wait);
      if (performance.now() - t0 < ms || dialog || choice || battle || world.locked || S.menu || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)) return;
      clearInterval(wait); fn();
    } catch (e) { clearInterval(wait); } }, 250);
  }
  if (typeof tileSetMap === 'function') {
    const enter = tileSetMap;
    tileSetMap = function () {
      const result = enter.apply(this, arguments);
      try {
        const m = world.mapName;
        if (open() && m === 'tj_scripture' && step('r943_zhen') === 1) arrive('tj_scripture', 1200, () => step('r943_zhen') === 1, () => R943T.run(stele));
        if (m === 'tj_front' && (F().c9 || 0) >= 7 && night() && step('r943_canying') <= 1) arrive('tj_front', 1500, () => night() && step('r943_canying') <= 1, () => R943T.run(canying));
      } catch (e) { console.warn('r943c', e); }
      return result;
    };
  }
  window.R943Q3 = { QS, step, sq, talk, mark };
})();
