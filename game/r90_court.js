// R90 青竹小院（孤星小院）：院里的摆件都能点开看一句系统旁白（不是和物件对话）
// 已有：石桌、小池、两间客舍、晒药竹匾、三尊叶孤星石像、「孤星问道」四字石雕。这里补上剩下的。
(function () {
  const B = typeof CXB2 !== 'undefined' && CXB2.qingzhu_court, M = typeof TMAPS !== 'undefined' && TMAPS.qingzhu_court;
  if (!B || !M) return;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const byUid = uid => B.objs.find(o => o.uid === uid);
  const add = (uid, name, lines, dy = 26) => { const o = byUid(uid); if (!o) return; const [c, r] = P(o.ax, o.ay + dy);
    M.npcs.push({ key: 'none', c, r, name, hidden: true, h: Math.max(100, Math.min(170, o.h)), talk: async () => { for (const l of lines) await narrate(l); } }); };
  add('court-r32-stone_swordsman_r32', '石剑客像', ['一尊持剑而立的石像，剑尖指地，衣摆被山风吹得有些斑驳。', '十八岁以前，叶孤星从未踏出过天剑宗一步。练气六重卡了整整两年，他却每天照旧在院里对着石像站上大半天——剑没练出什么名堂，人倒练得腰背笔直。']); // Gemini 定稿 12-20
  add('court-r32-carving_bench_r32', '雕刻台', ['木台上零散摆着刻刀、砂石，还有半块只凿出个轮廓的青石。', '从小被同门私下叫「天煞孤星」，练普通功法又毫无寸进，憋闷的时候他便在这台前刻石头打发时间。', '宗主叶擎苍路过瞧见了，嘴上念叨他不务正业，隔天却悄悄让人送来了一套最好的刻刀。']); // Gemini 定稿 12-20
  add('court-r32-stone_moon_rabbit_r32', '月兔石雕', ['一只捧着药杵的石兔，模样憨态可掬，唯独左耳缺了一小块。', '那是叶孤星七岁那年，拿着木剑在院里学父亲挥剑，结果灵气没引出来，一剑把石兔的耳朵给削飞了。', '后来宗门里人人都说他天生废材，只有这只缺了耳朵的石兔知道，少宗主小时候力气其实挺大的。']); // Gemini 定稿 12-20
  add('water_jar_8', '水缸', ['缸里的水清得能照见人影，水面漂着一片竹叶。']);
  add('water_jar_9', '水缸', ['缸底沉着几枚铜钱。不知是哪个杂役弟子许的愿，许的什么。']);
  add('court-r32-water_jar', '水缸', ['水缸边长了一圈青苔，摸上去凉凉的。']);
  add('court-r32-herb_trays', '晒药竹匾', ['竹匾里晒着当归和黄芪，有股淡淡的苦味。', '管家说这是给他补身子的。他喝了十几年，修为一点没补上来。']);
  add('lantern_pole_51', '石灯', ['灯里的烛火是管家每晚来点的。管家说，点灯比劝少爷早点睡容易多了。']);
  add('lantern_pole_52', '石灯', ['灯罩上糊的纸换过很多回，最新的一张上画着一只歪歪扭扭的小鹤。']);
  add('lantern_pole_53', '石灯', ['夜里这几盏灯一亮，飞蛾就准时来开会。']);
  add('lantern_pole_54', '石灯', ['灯柱上有几道浅浅的剑痕，是他练剑时砍的，一道比一道歪。']);
  add('bamboo_chair_6', '竹椅', ['竹椅坐久了会吱呀作响，像在抗议：请爱护公物。']);
})();

// ---------- 作者彩蛋：青竹小院「孤星问道」四字 + 三尊叶孤星像；天剑宗广场禹余道人像；藏经阁外长青剑仙像；大殿青龙白虎玉像 ----------
// 作者的创作历程，搞笑不煽情。点开说话人显示「作者 · 彩蛋」，全部找齐送星辰点。
(function () {
  if (typeof TMAPS === 'undefined') return;
  const EGG = {   // 作者 11-07（修改1 第 11 条）：彩蛋里不提任何制作工具；写作者想对玩家说的话——温暖、好玩，青竹小院是累了能回来的家
    '小院石雕 · 孤': ['写第一章时给主角起名叫叶孤星，纯属图个听着帅，结果顺手给他安了个「天煞孤星」的外号，害他在宗门被人念叨了十八年——作者在这儿先道个歉。', '别看书名带个「孤」字，这小院里可一点都不冷清。外面打怪跑图累了就回来歇着，实在无聊，去看看原著小说也行，那里面热闹着呢。'], // Gemini 定稿 12-20
    '小院石雕 · 星': ['书里的星星主要指北斗九曜，当然也包括某个住在玉佩里、自称神仙前辈、其实天天睡懒觉还爱扣星辰点的家伙。', '这颗星星石雕是作者顺手加的。要是你玩着玩着喜欢上了这个故事，顺路去翻翻《孤星问道》原著，作者能高兴得在屏幕后面多加两盘仙灵涮锅。'], // Gemini 定稿 12-20
    '小院石雕 · 问': ['写书那会儿，作者每天都在问自己：这一章够不够爽？叶孤星今天有没有又当大冤种？星旋这张嘴是不是又欠揍了？', '做这个游戏的时候，问题只剩下一个：你玩得还顺手吗？要是哪里逗乐你了，那我熬的那些夜就值回票价了。'], // Gemini 定稿 12-20
    '小院石雕 · 道': ['书里修仙要问道，练气、凝丹、引魂一路往上打；但在青竹小院里，大道很简单——打不动了就回家躺着，没人催你突破。', '仙侠故事总爱讲飞升证道，作者倒觉得，能和云霆、林雪他们一起吃顿涮锅、逛逛夜市，顺手把反派揍一顿，这日子就已经挺像神仙了。'], // Gemini 定稿 12-20
    '叶孤星石像': ['第一章叶孤星在后山山崖托腮看星星，作者写的时候自己照着摆了三分钟，脖子差点抽筋。辛苦主角了，替我望了整整十八年。', '头顶这只石雀是作者硬塞上去的。毕竟叶孤星十八岁前连练气七重都迈不过去，被赵鸿轩那帮人嘲笑就算了，至少小鸟不嫌弃他——大概吧。', '顺便一提，看星星千万别看得太入神，保不齐哪天老天爷真给你砸下来半块玉佩，附赠一个嘴碎器灵。'], // Gemini 定稿 12-20
    '叶孤星石像 · 长身玉立': ['这尊是作者心里叶孤星最帅的样子。当年写他演武场一剑劈裂战力碑的时候，我脑子里想的就是这个站姿。', '底座刻着「孤星问道，道不孤」，写完那会儿作者觉得自己文采飞扬，对着屏幕美滋滋看了一下午——现在再看，嗯，还是挺帅的。'], // Gemini 定稿 12-20
    '叶孤星像 · 西装': ['仙侠游戏里摆一尊西装墨镜，确实有点离谱。但这是作者最早给叶孤星做的时装之一，舍不得删，干脆立在院子里当镇宅之宝。', '每次路过我都在想，要是叶孤星穿这身去玄元拍卖场刷他爹给的黑卡，飞云宗那个少爷大概连抬价的勇气都没有。', '你要是盯着这尊像看了半天，别等了，它真不会突然跳段舞。作者只是想看看，你会不会对着一尊戴墨镜的石像发呆。'], // Gemini 定稿 12-20
    '青龙镇殿玉像': ['青龙玉像。作者本来想放齐四神兽，量完尺寸发现大殿只放得下两只，朱雀和玄武还在后台排队。', '青龙盘云而起，霸气侧漏。作者写它的时候，自己的颈椎也跟着盘了一下午。'],
    '白虎镇殿玉像': ['白虎玉像。最早的时候它在打哈欠，作者觉得太萌，硬是让它昂首挺胸——其实它私底下还是爱打哈欠。', '白虎昂首望着殿心——据说是在数宗主今天又批了几份弟子的检讨书。'],
  };
  const TOTAL = Object.keys(EGG).length, ORDER = ['小院石雕 · 孤', '小院石雕 · 星', '小院石雕 · 问', '小院石雕 · 道'];
  const F = () => (S.flags = S.flags || {});
  let seq = [];
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // 地图里没生成热点的雕像，补上（广场的热点被截成 12 个，祖师像没进去）
  const ensure = (map, name, x, y) => { const M = TMAPS[map]; if (!M) return; M.npcs = M.npcs || []; if (M.npcs.some(n => n.name === name || n.name === '长卿剑仙像' && name === '长青剑仙像')) return; const [c, r] = P(x, y); M.npcs.push({ key: 'none', c, r, name, hidden: true, h: 160, talk: [] }); };
  // ---------- 禹余道人：全书最大的伏笔。庄重、神秘，只给感觉不给答案 ----------
  { const M = TMAPS.tj_front; if (M) { M.npcs = M.npcs || [];
    const yuyu = async () => { const f = (S.flags = S.flags || {});
      await narrate('传说，天剑宗开山之前，这尊像就已立在此处。宗门世代供奉，尊为无上祖师——禹余道人。');
      await narrate('长青剑仙一剑横扫群魔，名动九州。可藏经阁旧卷里记着：剑仙每至此像前，必解剑三拜，不敢仰视。');
      await narrate('四柄古剑悬于像侧，剑身无铭，千年未坠。历代宗主都想取下一柄看个究竟——无一人能让它们挪动分毫。');
      await narrate('像座只刻着一行古篆：「上清禹余」。后面的字，被人生生抹去了。');
      await narrate('宗门祖训，关于祖师只有一句：不可问，不可考，不可妄言。');
      if (window.JIUYAO_OWNED && JIUYAO_OWNED()) {
        if (!f.yuyu_stir) { f.yuyu_stir = 1; try { S.shake = 3; } catch (e) {} await narrate('你走近时，四柄古剑同时一颤。剑鸣极低，却像从很远很远的地方传来。'); await narrate('胸前的黑色玉佩骤然发烫——片刻之后，又凉了下去。'); await say('叶孤星', '……星旋？'); await narrate('玉佩里沉默了很久。'); await say('星旋', '走吧。别在这里久留。'); }
        else await narrate('四柄古剑静静悬着。星旋从不在这里开口。'); } };
    const ex = M.npcs.find(n => n.name === '禹余道人 · 创派祖师像');
    if (ex) { ex.talk = yuyu; ex.name = '禹余道人 · 无上祖师像'; } else { const [c, r] = P(1792, 1445); M.npcs.push({ key: 'none', c, r, name: '禹余道人 · 无上祖师像', hidden: true, h: 160, talk: yuyu }); }
    // 守像老人：守了一辈子像，敬畏，不说笑
    const OLD = ['老朽在这里守了六十年像。六十年，没见它落过一粒灰。', '长青剑仙？他当年在这像前跪了三天三夜。起身的时候，满头青丝全白了。为什么？没人敢问。', '祖师爷是谁？宗主问过，长老问过。老朽只知道一件事：那四柄剑，不是给人看的。', '早年有位长老不信邪，伸手去碰那悬剑。剑没动，他闭关了三十年，出关后再不提剑。', '香火不能断——这是祖训第一条。第二条往后写的什么，没人见过。', '月圆的夜里，那四柄剑会一齐转向东方。东边有什么？老朽不敢去看。'];
    const [oc, or] = P(1655, 1500);
    M.npcs.push({ key: 'none', cx: 'riddle_elder', c: oc, r: or, name: '守像老人', h: 118, wander: false, talk: async () => {
      if (window.JIUYAO_OWNED && JIUYAO_OWNED() && (S.flags || {}).yuyu_stir && !(S.flags || {}).yuyu_old) { S.flags.yuyu_old = 1; await say('守像老人', '少宗主……方才那四柄剑——'); await say('守像老人', '老朽守了六十年，头一回见它们动。'); return; }
      const f = (S.flags = S.flags || {}), i = (f.yuyu_old_i || 0) % OLD.length; f.yuyu_old_i = (f.yuyu_old_i || 0) + 1; await say('守像老人', OLD[i]); } });
  } }
  // 长青剑仙：九曜剑典上一任主人，传说级人物（不做搞笑彩蛋）
  { const M = TMAPS.tj_scripture; if (M) { for (const n of (M.npcs || []).filter(n => /^长[青卿]剑仙(石)?像$/.test(n.name))) { n.name = '长青剑仙像';
    n.talk = async () => { await narrate('长青剑仙，千年前以九曜剑典名震九州。传说他一人一剑横扫群魔，飞升之后，剑典只余残篇，藏于此阁。'); await narrate('剑仙按剑而立，像座刻着古老星纹。宗门弟子出入藏经阁，都会在这里停一停。');
      if (window.JIUYAO_OWNED && JIUYAO_OWNED()) await narrate('如今残篇已成完本。像座上的星纹，好像比从前亮了一点点。'); }; } } }
  for (const map of ['qingzhu_court', 'tj_front', 'tj_scripture', 'tj_hall']) { const M = TMAPS[map]; if (!M || !M.npcs) continue;
    for (const n of M.npcs) { if (n.name === '长卿剑仙像') n.name = '长青剑仙像';   // 原著是「长青剑仙」
      const L = EGG[n.name]; if (!L) continue;
      n.talk = async () => { const f = F(), k = 'egg_' + n.name, i = (f[k] || 0) % L.length; f[k] = (f[k] || 0) + 1;
        await say('作者 · 彩蛋', L[i]);
        const got = f.author_eggs = f.author_eggs || {}; if (!got[n.name]) { got[n.name] = 1; const c = Object.keys(got).filter(x => EGG[x]).length;
          if (c < TOTAL) toast('作者彩蛋 ' + c + ' / ' + TOTAL, 1600);
          else { await say('作者 · 彩蛋', '恭喜把小院里的作者彩蛋全翻出来了！没别的拿得出手，作者自掏腰包送你 10 点星辰点，聊表心意。'); await say('星旋', '等等，什么叫他自掏腰包？这 10 点明明是从我账上划走的！喂，作者你给我站住！'); S.hero.points = (S.hero.points || 0) + 10; toast('星辰点 +10', 1800); } } // Gemini 定稿 12-20
        // 按「孤 → 星 → 问 → 道」顺序连着点
        seq = ORDER.includes(n.name) ? (n.name === ORDER[seq.length] ? seq.concat(n.name) : n.name === ORDER[0] ? [n.name] : []) : [];
        if (seq.length === 4) { seq = []; await say('作者 · 彩蛋', '你居然真的按顺序把「孤星问道」四个字连着点完了！看来咱们挺有默契的——谢谢你逛遍了这座小院，外面江湖路远，打累了随时回来歇脚，原著的大门也一直为你敞着。'); } // Gemini 定稿 12-20
      };
    }
  }
})();
