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
    { id: 'r943_jishuang', name: '纪霜的睁一只眼闭一只眼', giver: ['tj_yj_b', '周砚'], where: '天剑宗 · 星湖 · 湖边树下',
      desc: '大师姐当众罚了周砚和柳青青去拔草，转头却往你手里塞了一只药瓶。', goals: ['', '把药瓶交给周砚（弟子院翠竹亭后面）', '回外门弟子院找纪霜'], nav: [null, ['tj_life_court', '周砚'], ['tj_life_court', '纪霜']],
      reward: { exp: 180, points: 25, xs: 25, items: [[['g_jin'], 1], [['q_sha'], 3]] } },
    { id: 'r943_peng', name: '大鹏鸟的伙食危机', giver: ['tj_life_yard', '许大勺'], where: '天剑宗 · 膳堂外院 · 许大勺',
      desc: '银翼天鹏嫌膳堂的肉又腥又柴，踢翻食盆绝食了。', goals: ['', '去药圃找李木采云雾灵菇', '把灵菇送回膳堂外院许大勺'], nav: [null, ['tj_life_garden', '李木'], ['tj_life_yard', '许大勺']],
      reward: { exp: 180, points: 25, xs: 25, items: [[['g_huo'], 1], [['q_jing'], 1]] } },
    { id: 'r943_zhen', name: '怪人的半张阵图', giver: ['tj_life_e1', '陆沉舟'], where: '天剑宗 · 东院甲一 · 陆沉舟', hidden: true,
      desc: '甲一门口的木屑堆里，有半块烧裂的桃木阵牌。', goals: ['', '去藏经阁外的碑廊拓「回阳化霜纹」', '把拓片带回东院甲一给陆沉舟'], nav: [null, ['tj_scripture', ''], ['tj_life_e1', '陆沉舟']],
      reward: { exp: 260, points: 50, xs: 40, items: [[['g_shui'], 1], [['q_jing'], 2]] } },
    { id: 'r943_canying', name: '演武场的残影', giver: ['tj_front', '演武广场'], where: '天剑宗 · 演武广场（夜里）', hidden: true,
      desc: '子夜的演武场，擂台东北角的陈年剑痕里有剑鸣。', goals: ['', '夜里再去演武广场，接完那三招', ''], nav: [null, ['tj_front', '']],
      reward: { exp: 300, points: 50, xs: 40, items: [[['g_jy1', 'g_jy'], 2]] } },
  ];
  const disp = r => Object.defineProperty(Object.assign({}, r), 'items', { enumerable: true, get() { return r.items.map(([ids, n]) => [gem(...ids) || ids[0], n]); } });
  const QS = {};
  for (const q of QDEF) {
    const d = { id: q.id, name: q.name, giver: q.giver, where: q.where, desc: q.desc, type: 'talk', n: 1, cond: q.id === 'r943_jishuang' ? () => jiOpen() : open, accept: [], done: [], reward: disp(q.reward), r943: true, hidden: !!q.hidden };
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

  // ---------------- ⑧ 纪霜的睁一只眼闭一只眼（12-23：台词 Gemini 重写，一字不改）----------------
  // 星湖边树下（点周砚）→ 翠竹亭后头把药交给周砚 → 傍晚回弟子院找纪霜
  const jiOpen = () => open() && (step('r943_jishuang') > 0 || sq('r943_crane').s !== 1);
  async function ji() {
    const s = step('r943_jishuang'), R = R943S, J = '纪霜', Z = '周砚', L = '柳青青', E1 = '内门执事', E2 = '内门执事乙';
    if (s === 0) {
      await R.go({ shi: '卯', map: 'tj_yj_b', zoom: 1.15, cam: [1120, 610], at: [650, 800, 'right'], cast: { 周砚: [1196, 640, 'right'], 柳青青: [1284, 628, 'left'], 内门执事: [1716, 400, 'left'], 内门执事乙: [1780, 424, 'left'] } });
      await lines([
        () => R.walk(Y, 880, 748, { spd: 85, face: 'right' }),
        ['', '宗门大比前几日，刚入引魂境的叶孤星清晨散步至星湖边。'],
        ['', '湖畔树下，外门弟子周砚和药圃的柳青青正小声说话，早已误了晨练。'],
        async () => { R.walk(E1, 1424, 498, { straight: true, spd: 62, face: 'left' }); R.walk(E2, 1482, 470, { straight: true, spd: 62, face: 'left' }); await R.nap(500); R.make(J, 1000, 960, 'right'); await R.walk(J, 1106, 668, { straight: true, spd: 230, face: 'right' }); R.turn(Z, 'left'); },   // 抢在执事前头冲到树下
        ['', '远处两名内门执事正朝这边走来，外门大师姐纪霜抢先一步冲到了树下。'],
        ['纪霜', '周砚！柳青青！卯时都过了还敢偷懒，外门规矩都忘干净了？'],
        ['周砚', '纪、纪大师姐！对不起，我一时忘了时辰……'],
        ['纪霜', '少废话！罚你们去翠竹亭后头拔草，拔不完不许吃早饭，快去！'],
        async () => { const run = async (n, d) => { await R.bow(n); await R.nap(d); await R.walk(n, 1180, 752, { straight: true, spd: 200 }); await R.fade(n, 0, 350); }; await Promise.all([run(Z, 0), run(L, 260), R.nap(1500).then(() => Promise.all([R.walk(E1, 1730, 392, { straight: true, spd: 70 }), R.walk(E2, 1794, 416, { straight: true, spd: 70 })]))]); },   // 两人踩上法阵回弟子院，执事转身走了
        ['', '两人吓得连连点头，赶紧往翠竹亭跑去，那两名内门执事见状转身走了。'],
        [() => R.walk(Y, 976, 706, { spd: 130, face: 'right' })],
        ['叶孤星', '纪师妹好大的威风啊，可我怎么觉得，你是在替他们挡大过呢？'],
        async () => { R.turn(J, 'left'); await R.nap(150); await R.bow(J); },
        ['', '纪霜吓了一跳，连忙转身拱手，耳根却微微泛红。'],
        ['纪霜', '见过叶师兄！我……我只是在依规惩处误了晨练的外门弟子！'],
        [X, '哈哈哈！真撞上内门执事是要记大过的，拔草算哪门子罚？'],
        () => { const a = R.find(J), d = 13 * R.az(); R.kit = R.bottle(a.x - d, a.y + 1, 14, { up: 36, sh: 0 }); },   // 袖口露出半截的药瓶
        ['叶孤星', '行，你说惩处就是惩处。不过你袖口露出半截的药瓶，是给谁的？'],
        () => { const b = R.kit, x = b.x; return tween(420, t => { b.x = x + 9 * R.az() * t; b.alpha = 1 - .75 * t; }); },
        ['', '纪霜神色一僵，下意识把白瓷瓶往袖里缩了缩，半晌轻叹一口气。'],
        () => { const b = R.kit, x = b.x; return tween(420, t => { b.x = x - 11 * R.az() * t; b.alpha = .25 + .75 * t; }); },
        ['纪霜', '瞒不过叶师兄。这里有六颗聚气丹，是我攒了半年的份例。'],
        ['纪霜', '周砚练剑最拼命，却卡在练气七重快一年了，再不破境，外门考核悬了。'],
        ['叶孤星', '那你直接给他不就得了？'],
        ['纪霜', '我是外门大师姐，若私下偏帮谁，往后还怎么管外门、怎么服众？'],
        async () => { const b = R.kit, p = world.player, x = b.x, y = b.y; await R.nap(700); await tween(650, t => { b.x = lerp(x, p.x + 22 * R.az(), t); b.y = lerp(y, p.y + 2, t); }); },   // 瓶子递到叶孤星手里
        ['纪霜', '叶师兄如今已是引魂境，烦请帮个忙，把药转交给周砚。'],
        ['纪霜', '就说是您用不上的多余丹药，千万别提我的名字。'],
        () => R.drop(R.kit),
        ['叶孤星', '没问题，纪师妹一番好心，我一定替你办得妥妥当当。'],
        [X, '嘴硬心软的丫头，小子，这回可别把人卖了。'],
      ]);
      if (!(await accept('r943_jishuang'))) return true;
      R.after(lakePair);
      return true;
    }
    if (s === 2) {
      // 巡夜岗亭：东院门楼旁，灯下一张木桌
      await R.go({ shi: '酉', map: 'tj_life_court', zoom: 1.15, cam: [3760, 1400], at: [4180, 1546, 'left'], cast: { 纪霜: [3330, 1512, 'right'] }, need: ['baozi'], prep() { R.prop(R.F.TABLE, 3560, 1512, 60); R.prop(R.F.TEA, 3552, 1513, 17, { up: 39, sh: 0 }); R.prop(R.F.NOTE, 3592, 1514, 12, { up: 38, sh: 0 }); R.steam(3556, 1515, 55, .3); } });
      await lines([
        () => R.walk(J, 3452, 1510, { straight: true, spd: 80, face: 'right' }),
        ['', '傍晚时分，纪霜巡查归来，脚步忽然停在巡夜岗亭的木桌前。'],
        ['', '桌上摆着一壶冒着热气的清茶，壶底压着一张没署名的字条。'],
        ['', '字条字迹秀气：大师姐辛苦了，草已拔完，丹药已收，明早绝不迟到。'],
        ['', '右下角还用极笨拙的笔法，歪歪扭扭补了两个字：多谢。'],
        ['纪霜', '这两个不省心的……八成是露了馅，叶师兄肯定也没帮我拦着！'],
        ['', '纪霜嘴上嗔怪着，眼角却忍不住弯了起来，伸手倒了杯热茶。'],
        () => R.nap(1100).then(() => R.walk(Y, 4400, 1530, { straight: true, spd: 85 })).then(() => R.fade(Y, 0, 700)),   // 转身走进暮色里
        ['', '不远处的树下，叶孤星抱臂吹了声口哨，转身走进暮色里。'],
        [X, '行啊小子，这回没白跑，连人家外门大师姐都给逗笑了。'],
      ]);
      await finish('r943_jishuang');
      return true;
    }
    return false;
  }
  async function zhou() {
    if (step('r943_jishuang') !== 1) return false;
    const R = R943S, Z = '周砚', L = '柳青青';
    await R.go({ shi: '午', map: 'tj_life_court', zoom: 1.15, cam: [1400, 1640], at: [1010, 1802, 'right'], cast: { 周砚: [1284, 1790, 'right'], 柳青青: [1492, 1712, 'left'] }, need: ['zhou_pull', 'liu_bundle'], prep() { R.act(Z, 'zhou_pull', { fps: 8 }); R.act(L, 'liu_bundle', { fps: 7 }); R.prop(R.F.BASKET, 1566, 1728, 26); } });
    await lines([
      () => R.walk(Y, 1130, 1794, { straight: true, spd: 80, face: 'right' }),
      ['', '翠竹亭后面的草地里，周砚和柳青青正蹲在地上老老实实拔草。'],
      async () => { const p = world.player, d = 22 * R.az(); await R.nap(900); R.kit = R.bottle(p.x + d, p.y + 2, 16, { up: 40, sh: 0 }); },
      ['叶孤星', '周师弟，柳师妹，歇会儿吧。我这儿有瓶聚气丹，拿去用。'],
      [() => { R.unact(Z); R.turn(Z, 'left'); }],
      ['周砚', '叶师兄！足足六颗聚气丹，这太贵重了，我怎么敢收？'],
      ['叶孤星', '我刚入引魂境，留着练气境的丹药也没用，快拿着，破境要紧。'],
      async () => { const b = R.kit, a = R.find(Z), z = R.az(); R.unact(L); await R.walk(L, 1392, 1776, { straight: true, spd: 130, face: 'left' }); const x = b.x, y = b.y; await tween(700, t => { b.x = lerp(x, 1392 - 22 * z, t); b.y = lerp(y, 1778, t); b._z = 40 + Math.sin(t * Math.PI) * 16; }); },   // 瓶子从叶孤星手里过来，柳青青替周砚接住
      ['', '柳青青替周砚接过药瓶，指尖摸到瓶底，忽然轻轻「咦」了一声。'],
      ['柳青青', '叶师兄，这白瓷瓶底下，怎么刻着一个小小的「霜」字？'],
      [X, '哎哟！这丫头眼真尖，纪霜那笨丫头连自己刻的记号都忘了抹！'],
    ]);
    const k = await pick('面对周砚的推辞与柳青青的察觉', ['替纪霜保密', '留个话口']);
    if (k === 0) await lines([
      ['叶孤星', '咳，那是丹房烧瓶子留的印记，大概叫「霜窑」吧，巧合！'],
      () => Promise.all([R.bow(Z), R.nap(200).then(() => R.bow(L))]),
      ['', '柳青青抿嘴一笑，没再追问，拉着还在发愣的周砚行了个礼。'],
      ['柳青青', '那便多谢叶师兄，也请替我们谢过那位「霜窑」的好心人。'],
    ]);
    else await lines([
      ['叶孤星', '我可什么都没说啊，人家交代过，怕传出去往后不好服众。'],
      ['周砚', '不好服众……是纪大师姐！怪不得她今早只罚我们拔草，没记过！'],
      ['柳青青', '大师姐嘴上总是凶巴巴的，其实最护着我们这些外门弟子了。'],
    ]);
    next('r943_jishuang', 2); R.after(lakePair);
    return true;
  }
  // 两人平时在哪：没接之前在星湖树下说话，领了罚在翠竹亭后头拔草；这时弟子院、药圃里原来那两位先收起来。折纸鹤做到一半时不出现，免得两条抢周砚
  let stash = [];
  function lakePair() {
    const m = world.mapName, s = step('r943_jishuang'), R = R943S, on = jiOpen() && s < 2;
    const want = !on ? {} : s === 0 && m === 'tj_yj_b' ? { 周砚: [1196, 640, 'right'], 柳青青: [1284, 628, 'left'] } : s === 1 && m === 'tj_life_court' ? { 周砚: [1284, 1790, 'right', 'zhou_pull'], 柳青青: [1492, 1712, 'left', 'liu_bundle'] } : {};
    world.actors = world.actors.filter(a => !a._ji || want[a._ji]); stash = stash.filter(q => q[0] === m);
    for (const [n, home] of [['周砚', 'tj_life_court'], ['柳青青', 'tj_life_garden']]) {
      const o = world.actors.find(a => a._r943 === n && !a._ji), q = stash.find(q => q[1]._r943 === n);
      if (on && m === home) { if (o) { if (!q) stash.push([m, o]); world.actors = world.actors.filter(a => a !== o); } }
      else if (q && !o) { world.actors.push(q[1]); stash = stash.filter(z => z !== q); }
      if (!want[n] || world.actors.some(a => a._ji === n)) continue;
      const [x, y, d, k] = want[n], a = R.make(n, x, y, d); if (!a) continue;
      a._ji = n; a._stg = 'ji'; a.npc = { name: n, mark: () => n === '周砚' && step('r943_jishuang') < 2, talk: async () => { await R943T.run(() => step('r943_jishuang') === 0 ? ji() : zhou()); } };
      if (k) R.act(a, k, { fps: k === 'zhou_pull' ? 8 : 7 });
    }
  }

  // ---------------- ⑨ 大鹏鸟的伙食危机 ----------------
  async function pengKick() {   // 往前推两寸 → 一爪子踢飞 → 拿后背对着他
    const R = R943S, a = R.kit.roc, b = R.kit.pot; a.dir = -1; await R.nap(700);
    await R.walk(Y, 532, 424, { straight: true, spd: 70, face: 'right' }); await tween(260, t => { b.x = 580 + 14 * t; }); await R.nap(420);
    a.open = 1; R.snd('sfx_claw', .5); await tween(620, t => { b.x = lerp(594, 392, t); b.y = lerp(408, 440, t); b._z = Math.sin(t * Math.PI) * 130; b._tilt = -t * 6; }); b._tilt = -.5; b._z = 0; R.turn(Y, 'left'); await R.nap(500); a.open = 0; a.m = 'back'; R.turn(Y, 'right');
  }
  async function xu() {
    const s = step('r943_peng');
    if (s === 0) {
      await cut('后山老松崖边，银翼天鹏傲立巨石，面前一盆膳堂送来的水煮赤焰狼肉早已凉透，一口未动。叶孤星刚把盆往前推了两寸——它一爪子把木盆踢出一丈远，拿后背对着他。', null, { map: 'tj_houshan', at: [496, 428, 'right'], cam: [560, 360], need: ['roc_fly', 'roc_back'], prep() { const R = R943S; R.kit = { roc: R.roc(655, 344), pot: R.dish(580, 408) }; }, play: pengKick });
      await lines([
        [X, '好你个眼高于顶的扁毛畜生！——小子，它在神识里骂你呢！说这肉又腥又柴，灵气散得一干二净，拿来糊弄高贵的银翼天鹏，简直奇耻大辱！'],
        [X, '灵禽嘴刁，水煮兽肉血腥气没去干净，它自然不吃。找膳堂那个大块头想想办法！'],
      ]);
      await R943S.close();   // 从后山回到膳堂外院
      await lines([
        ['许大勺', '叶师兄！今天怎么有空来后厨？我新卤了一锅灵猪肉，这就给你切一盘！'],
        [Y, '不是我吃，是后山那位银翼天鹏大爷绝食了。膳堂送的肉，它闻都没闻就一爪子踢飞了。'],
        ['许大勺', '什么？！那是杂役图省事，滚水一焯就端上去了，血沫子都没撇干净，连我都不爱吃！'],
        ['许大勺', '飞禽灵兽最喜清鲜、忌腥膻！挑最嫩的里脊泡去血水，文火慢炖——再配李木药园阴坡石缝里的云雾灵菇，切半根赤阳萝卜垫锅底。我拿这口大铁勺打赌，锅盖一掀，凤凰大鹏都得乖乖低头！'],
      ]);
      if (!(await accept('r943_peng'))) return true;
      await lines([[Y, '听着我都饿了。我去药圃找李木采灵菇，肉就麻烦你先备着！']]);
      return true;
    }
    if (s === 2) {
      await cut('傍晚，后山老松崖下。许大勺和李木抬着一只滚烫的大砂锅，躲在巨石后探头张望。叶孤星把砂锅放在青石上，掀开了锅盖——醇厚清鲜的肉香顺着晚风直往松枝上飘。', '酉', { map: 'tj_houshan', at: [690, 440, 'left'], cast: { 许大勺: [800, 470, 'left'], 李木: [866, 448, 'left'] }, cam: [520, 360], need: ['roc_fly', 'roc_back', 'roc_eat', 'roc_preen'], prep() { const R = R943S; R.kit = { roc: R.roc(425, 268, 30), pot: R.casserole(606, 416, 42) }; } });
      await lines([
        [Y, '晚饭来了。许大勺亲手炖的云雾灵菇灵兽肉，不吃的话，我就端回去分了啊。'],
        () => R943S.fly(R943S.kit.roc, 498, 388, 0, 1500),
        ['', '松枝上，银翼天鹏睁开淡金的眼，喉咙极隐蔽地滚了一下，仍端着架子慢悠悠落到青石边，傲娇地轻鸣一声。'],
        [X, '哈哈哈！它嘟囔：「区区凡俗烟火，也想收买本座？本座今日心情尚可，便勉为其难尝一口，免得这人族厨子伤心！」'],
        [Y, '行，大爷您慢用，我们不看您吃。'],
        [async () => { for (const n of [Y, '许大勺', '李木']) R943S.turn(n, 'right'); const a = R943S.kit.roc; await R943S.nap(300); a.dir = 1; a.eat = 1; }],
        () => R943S.nap(2600).then(async () => { const a = R943S.kit.roc; a.eat = 0; R943S.kit.pot.empty = 1; await R943S.fly(a, 470, 344, 0, 800); a.dir = 1; a.m = 'preen'; for (const n of [Y, '许大勺', '李木']) R943S.turn(n, 'left'); }),
        ['', '三人刚转过身，身后便传来一阵毫无形象的狼吞虎咽。半盏茶后转回来——砂锅亮得能照出人影，天鹏已飞回青石上，拿翅膀尖理着嘴边的油星，眼神飘向晚霞。'],
      ]);
      const k = await pick('如何回应嘴硬的银翼天鹏', ['「哟，锅洗得真干净，许大勺都省得刷锅了。」', '「多谢大鹏前辈赏脸。」']);
      if (k === 0) await lines([async () => { const a = R943S.kit.roc; a.open = 1; R943S.snd('sfx_claw', .5); for (let i = 0; i < 4; i++) { a._z = 12; await R943S.nap(110); a._z = 0; await R943S.nap(110); } await R943S.nap(1200); a.open = 0; a.m = 'idle'; }, ['', '天鹏浑身银羽「刷」地炸开，恼羞成怒地「唳」了一声，扇风吹乱了叶孤星的额发。'], [X, '哈哈哈哈！它说下次赶路把你从半空颠下去！不过……嘿，你看地上！']]);
      else await lines([async () => { const a = R943S.kit.roc; a.m = 'nod'; await R943S.nap(1500); a.m = 'idle'; }, ['', '天鹏极受用地点了两下头，冲许大勺和李木柔和地低鸣一声。'], [X, '它说那黑脸厨子手艺不错，勉强配给它做饭，以后天天照这个标准来！']]);
      await lines([
        async () => { const R = R943S, a = R.kit.roc; a.open = 1; await R.nap(500); const f = R.prop(R.F.FEATHER, 640, 440, 46), x0 = 700; await tween(2200, t => { f._z = 150 * (1 - t); f.x = x0 - 100 * t + Math.sin(t * 9) * 22; f._tilt = Math.sin(t * 9) * .5; }); a.open = 0; },
        ['', '天鹏一抖银翼，一根流转着清冷银辉与风雷灵力的灵羽悠悠飘落在叶孤星脚边；又朝许大勺扇出一缕清风，涤去了他满身的油烟疲惫。'],
        ['许大勺', '哎哟！这风真神了，我站了一天灶台腰都不酸了！往后只要大鹏前辈在宗门，我天天给它变着花样炖！'],
        ['李木', '灵菇药园管够！'],
        [Y, '得，伙食危机总算解除了。'],
      ]);
      await finish('r943_peng');
      return true;
    }
    if (s === 1) { await say('许大勺', '肉我泡上了！就等云雾灵菇——叶师兄快去药圃找李木！'); return true; }
    return false;
  }
  async function limu() {
    if (step('r943_peng') !== 1) return false;
    try { if (window.R943Q2 && R943Q2.step('r943_moon') === 1) return false; } catch (e) {}   // 月见草那条先说
    await R943S.go({ shi: '午', map: 'tj_life_garden', at: [2076, 636, 'right'], zoom: 1.15, cam: [2280, 620], cast: { 李木: [2160, 604, 'right'] }, prep() { const R = R943S; R.hideKeep('fox'); R.kit = { fox: ((F().sq || {}).r943_crop || {}).s >= 3 ? R.fox(1960, 632, 1) : null, mush: [[2222, 592, 19], [2236, 616, 26], [2214, 630, 17], [2244, 640, 21]].map(q => R.prop(R.F.MUSH, q[0], q[1], q[2], { sh: 0 })), bas: R.prop(R.F.BASKET, 2192, 600, 26) }; } });   // 药圃北边石头缝里那一茬灵菇
    await lines([
      ['李木', '给叶师兄的银翼天鹏炖汤？走走走！北边阴坡石缝里刚冒了一茬云雾灵菇，灵气最足！'],
      ...(R943S.kit.fox ? [() => R943S.hop(R943S.kit.fox, 2196, 634, 110),
      ['', '赤尾小灵狐屁颠屁颠跟在后面，伸出小爪子就想扒拉最大的一朵。'],
      ['李木', '诶诶诶！小馋鬼，这是给大鹏前辈炖汤的，回头给你留一朵小的烤着吃！']] : []),
      [async () => { const R = R943S, k = R.kit; if (k.fox) { await R.hop(k.fox, 2030, 634, 150); k.fox.dir = 1; } await R.walk(Y, 2196, 636, { straight: true, spd: 130, face: 'right' }); for (const m of k.mush.slice(0, 3)) { await tween(320, t => { m.alpha = 1 - t; m._z = 20 * t; }); R.drop(m); } R.turn(Y, 'left'); }],
      [Y, '（采满一小篮灵菇，又拔了两根赤阳萝卜）谢了。对了，陈小满搬去甲二跟你和张峰住，没闹什么幺蛾子吧？'],
      ['李木', '哪能啊！小满勤快得很，天不亮就帮我挑水劈柴。待会儿炖好了，我能跟着去后山远远看一眼天鹏吗？听说它翅膀展开有两丈宽呢！'],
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
      await cut('甲一门口的竹帚旁堆着一撮木屑和烧焦的桃木碎块，空气里飘着松木焦香混朱砂味。叶孤星脚尖踢到半块暗红的桃木牌，弯腰拾了起来。');
      await lines([
        [X, '等等！别丢！这刻纹是陆氏阵法的底子——可既不是防身阵，也不是困敌阵，倒像是聚拢至柔的纯阳暖气、往人经脉里慢慢导引的……温脉阵？'],
        [Y, '温脉阵？陆沉舟自己又不畏寒……'],
        ['陆沉舟', '（推门出来，脚步一僵）叶师兄。那是刻坏了的废料，脏手，给我吧。'],
        [Y, '陆师弟，这木牌中央的转折纹是不是太急了？纯阳灵气聚到第三道坎化不开，才把木头撑裂的吧？'],
        ['陆沉舟', '（一怔，轻叹）……叶师兄入了引魂境，神识果然敏锐。进来说吧。'],
      ]);
      await cut('屋里长案上铺满了画废的宣纸，角落堆着七八块烧裂的桃木与暖玉废片。案上摊着半张泛黄残卷，四个古篆：聚阳温脉。桌角还摆着一只洗得干干净净的青瓷空碗。');
      await lines([
        ['陆沉舟', '陆家早年收录的医道辅助残阵，能聚微阳之气，徐徐化开滞涩寒毒，灵气温柔，练气境经脉也受得住。可惜陆家遭难，阵图烧了最后三寸收尾纹。我试了二十多次，每次走到化寒入阳的节点就过刚而折。'],
        ['陆沉舟', '我听前辈提过，藏经阁外竹林碑廊最西侧那块断碑上，刻着前人调理寒气反噬的「回阳化霜纹」，与此阵同源。若能看清走笔，我必能补全。'],
        [Y, '藏经阁外头而已，陆师弟怎么不自己去拓？'],
        ['陆沉舟', '藏经阁重地，我不过是寄居外门的落魄之人，贸然去拓古碑，只怕惹长老起疑……可否劳烦叶师兄跑一趟？'],
        [X, '这闷葫芦，心里惦记着人家小姑娘，嘴上一个字不提！藏经阁那位张长老你熟得很嘛，帮他这一回！'],
        [Y, '小事一桩。你先歇会儿，别把一屋子木头全烧成炭了。'],
      ]);
      found('r943_zhen');
      return true;
    }
    if (s === 2) {
      await cut('甲一油灯初上。陆沉舟展开墨拓，目光钉在那几笔婉转回环的纹路上，眉头骤然舒展。', '戌');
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
      await cut('入夜，月色清凉。叶孤星远远站在西院竹巷口，看见一道青衣身影悄无声息地走到乙一门前，蹲下身，把那枚泛着暖光的阵盘压在门口洗净的青瓷空碗底下，望了一眼窗台上月下微颤的淡银花苞，转身离去。', '戌');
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
      const k = await pick('如何回答张长老', ['「外门陆师弟想借古纹推演一道替同门调理寒脉的阵法，我替他来拓。」', '「晚辈修剑，深觉刚极易折，想借这几笔悟一悟刚柔并济。」']);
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
        [X, '这缕残影只有练气九重巅峰的影子，可剑招纯熟到骨子里去了！你要拿引魂境的修为把它打散，这百年的剑意就白散了。收着点，好好陪它打完三回合！'],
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
    if (name === '纪霜') return step('r943_jishuang') === 2 && await ji();
    if (name === '许大勺') return await xu();
    if (name === '李木') return await limu();
    if (name === '陆沉舟') return await lu();
    return false;
  }
  function mark(name) {
    if (!open()) return false;
    const j = step('r943_jishuang'), p = step('r943_peng'), z = step('r943_zhen');
    if (name === '纪霜') return j === 2;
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
        try { lakePair(); } catch (e) { console.warn('r943c', e); }
        if (open() && m === 'tj_scripture' && step('r943_zhen') === 1) arrive('tj_scripture', 1200, () => step('r943_zhen') === 1, () => R943T.run(stele));
        if (m === 'tj_front' && (F().c9 || 0) >= 7 && night() && step('r943_canying') <= 1) arrive('tj_front', 1500, () => night() && step('r943_canying') <= 1, () => R943T.run(canying));
      } catch (e) { console.warn('r943c', e); }
      return result;
    };
  }
  window.R943Q3 = { QS, step, sq, talk, mark };
})();
