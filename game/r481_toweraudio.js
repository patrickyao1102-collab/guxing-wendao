// ================= R481 · 万妖塔一～三层的声音：首领配音、小怪喊话、技能音效、首领战配乐（只进测试版）=================
// 作者 11-29 03:06：「先把一二三层的给完善……配音、配乐、技能，还有妖怪的喊话，还有妖怪的技能喊话……统一去找小云雀全部弄出来」。
// 清单（台词、键名、语气）见作者电脑 配音_小云雀/万妖塔/清单.md；声音都是小云雀 Seed Audio 1.0 生成，同一个角色先定音色、再一口气连说整段、按停顿切成一句一个文件。
// 这里只负责「什么时候放哪一条」，文件到了把键名写进下面的 HAVE 名单就会放；不在名单里的不去请求（免得一串 404）。
//   · 首领台词（绛蘅 / 玄锋 / 霁月）：文件在 r473/vo/<键>.mp3，走 r473_bossstage.js 的 R473.vo（同一个声道，下一句会截断上一句）。
//       那边已经挂好：蓄力「…「招名」…」→ <首领>_charge_<招>，大招 / 单体招 → <首领>_<招>，换形态（表情变 angry）→ <首领>_turn，召唤 → <首领>_huakai。
//       这里补：霁月的招名、霁月召泪水灵用 jiyue_luolei、开战喊话 <首领>_cry、二三层见面对白和倒下的台词、霁月倒下的那句话（原来没有）。
//   · 我方在塔里的几句（叶孤星 / 星旋）也走 R473.vo，文件同样放 r473/vo/。
//   · 小怪：出招喊话 mob_<怪>_cast + 招牌技音效，倒下 mob_<怪>_die（文件在 r481/vo、r481/sfx）；内苑新画的梦傀三种走 r474_neiyuan.js 的 R474SND 挂钩。
//   · 技能音效：绛蘅六招、梦傀三招的键（jh_* / ny_*）早就在 R474SND 里留好了，这里登记文件；玄锋、霁月按招名在出招时放 xf_* / jy_*。
//   · 首领战配乐：三位首领各 5 版、塔里小怪战斗曲 5 版，进配乐库「万妖塔首领战（小云雀 11-29）」；开打时换成选定的那首（测试面板可换版本，记在本机）。
// 静音 / 关了配音（r227_vo_off）都不放。
(function () {
  // ---- 到货清单（tools/r481_sync.py 按小云雀代理的 files.json 重写这一段，别手改）----
  // <<DATA
  const D = {"bossvo": {"jh_appear": ["绛蘅", "呵呵……"], "jh_meet_1": ["绛蘅", "嘘——轻些。他正梦见老伴呢，在给她梳头，别吵醒他。"], "jh_meet_2": ["绛蘅", "可他们外头已经没有家了呀。在我的梦里，妻儿团圆，衣食无忧，过完快活的一生，不好吗？"], "jh_meet_3": ["绛蘅", "你心里也藏着个想见的人吧？我送你去见一面，可好？"], "jh_meet_4": ["绛蘅", "真是位不解风情的剑客。既然不肯乖乖入梦，那就——两个一起留下来做花肥吧。"], "jh_retry": ["绛蘅", "既然不肯乖乖入梦，那就——两个一起留下来做花肥吧。"], "jiangheng_burnt": ["绛蘅", "不……我的花！"], "jiangheng_charge_huazang": ["绛蘅", "花落成冢……这一次，谁也别想醒。"], "jiangheng_charge_rumeng": ["绛蘅", "乖，闭上眼……梦里什么都有。"], "jiangheng_daoban": ["绛蘅", "碎吧！"], "jiangheng_defeat": ["绛蘅", "……花根已断，梦境要散了。……原来，真的没有人在等我……"], "jiangheng_huakai": ["绛蘅", "开吧……我的孩子们。"], "jiangheng_huaren": ["绛蘅", "花刃。"], "jiangheng_huazang": ["绛蘅", "花葬！"], "jiangheng_rumeng": ["绛蘅", "入梦吧。"], "jiangheng_turn": ["绛蘅", "……竟还不肯睡？也罢，既然不愿做梦，那便化作花肥，留在这儿吧。"], "jiangheng_ximeng": ["绛蘅", "你们的梦……真甜。"], "jiyue_chaoxi": ["霁月", "潮汐。"], "jiyue_charge_chaoxi": ["霁月", "潮……要涨了。"], "jiyue_charge_chenyuan": ["霁月", "沉下去吧……沉到没有人的地方。"], "jiyue_chenyuan": ["霁月", "沉渊！"], "jiyue_cry": ["霁月", "你们……是从城里来的吗？"], "jiyue_defeat": ["霁月", "这些信……我一封都没舍得丢……可他，终究没来接我……"], "jiyue_jiliu": ["霁月", "散。"], "jiyue_luolei": ["霁月", "他说过……会回来的。"], "jiyue_turn": ["霁月", "……原来，不是来接我的。那便……一起沉下去吧。"], "jiyue_yueren": ["霁月", "月刃。"], "jy_meet_1": ["霁月", "……你们，是从城里来的吗？"], "jy_meet_2": ["霁月", "原来……不是来接我的。"], "xf_meet_1": ["玄锋", "回去。前方是北关防线，闲杂人等不得靠近。"], "xf_meet_2": ["玄锋", "关外的妖潮凶险，有本将在此，一个妖物也不许踏进关内！"], "xf_meet_3": ["玄锋", "胡言乱语！陛下还等着本将报捷——敢动摇军心者，一律按关外妖物处斩！"], "xuanfeng_baihushi": ["玄锋", ""], "xuanfeng_charge_baihushi": ["玄锋", "白虎在此——谁敢犯关！"], "xuanfeng_charge_huxiao": ["玄锋", "风雪——听令！"], "xuanfeng_cry": ["玄锋", "关外的东西，一个也不许进来。"], "xuanfeng_defeat": ["玄锋", "虎卫听令……随本将……再守最后一阵……北关……不破……"], "xuanfeng_duanji": ["玄锋", "挡我者，斩！"], "xuanfeng_huxiao": ["玄锋", "虎啸！"], "xuanfeng_puji": ["玄锋", ""], "xuanfeng_turn": ["玄锋", "……北关，不破。"]}, "have": ["jh_daoban_cast", "jh_daoban_hit", "jh_huakai_cast", "jh_huakai_hit", "jh_huaren_cast", "jh_huaren_hit", "jh_huazang_cast", "jh_huazang_hit", "jh_rumeng_cast", "jh_rumeng_hit", "jh_ximeng_cast", "jh_ximeng_hit", "jy_chaoxi", "jy_chenyuan", "jy_jiliu", "jy_luolei", "jy_yueren", "mech_bossgate", "mech_jiaopan", "mech_pearl", "mech_zha", "mob_bingjia_cast", "mob_bingjia_die", "mob_huayan_cast", "mob_huayan_die", "mob_jiaowei_cast", "mob_jiaowei_die", "mob_menggui_cast", "mob_menggui_die", "mob_mengguishou_cast", "mob_mengguishou_die", "mob_mengpu_cast", "mob_mengpu_die", "mob_nukui_cast", "mob_nukui_die", "mob_shuanglang_cast", "mob_shuanglang_die", "mob_shuiling_cast", "mob_shuiling_die", "mob_xuewei_cast", "mob_xuewei_die", "ny_qiansi_cast", "ny_qiansi_hit", "ny_qiansizhui_cast", "ny_qiansizhui_hit", "ny_rumengxiang_cast", "ny_rumengxiang_hit", "tw1_ye_1", "tw2_ye_1", "tw2_ye_2", "tw3_xx_1", "tw3_xx_2", "tw3_xx_3", "tw3_ye_1", "tw_hanjihengsao", "tw_jiaoweichao", "tw_leizhufu", "tw_liannu", "tw_qianmengsi", "tw_shuangxiaopu", "tw_shuangzhualie", "tw_yanhuachan", "xf_baihushi", "xf_duanji", "xf_huxiao", "xf_puji"], "txt": {"jh_daoban_cast": "绛蘅：游戏技能音效，刀一样锋利的花瓣连斩两下，两声清脆利落的斩击破风声，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、", "jh_daoban_hit": "绛蘅：游戏技能音效，花瓣刃连斩两下命中，两声清脆的切割声，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "jh_huakai_cast": "绛蘅：游戏技能音效，花苞破土而出，泥土翻动、根须蠕动的窸窣声，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "jh_huakai_hit": "绛蘅：游戏技能音效，一朵朵妖花猛然绽开，柔软的噗噗绽放声，带一点妖异的回响，质感真实、干净有力，时长约1.5秒，干净、无背景音", "jh_huaren_cast": "绛蘅：游戏技能音效，无数锋利的彼岸花瓣像飞刀一样呼啸飞出，轻快的嗖嗖破空声，夹着花瓣的沙沙声，质感真实、干净有力，时长约1.5", "jh_huaren_hit": "绛蘅：游戏技能音效，花瓣在胸口炸开，短促的噗的一声爆散，花瓣四散的沙沙声，质感真实、干净有力，时长约1.2秒，干净、无背景音乐", "jh_huazang_cast": "绛蘅：游戏技能音效，万千花瓣向中心收拢蓄势，旋风般越卷越急的呼啸，能量不断积聚，质感真实、干净有力，时长约3.5秒，干净、无背", "jh_huazang_hit": "绛蘅：游戏技能音效，花瓣海啸铺满全场轰然爆开，巨大的爆裂冲击和漫天花瓣的呼啸，质感真实、干净有力，时长约3秒，干净、无背景音乐", "jh_rumeng_cast": "绛蘅：游戏技能音效，光丝在空中结成一张网，梦幻空灵的风铃般铃音，闪闪烁烁，质感真实、干净有力，时长约2秒，干净、无背景音乐、无", "jh_rumeng_hit": "绛蘅：游戏技能音效，光网罩下来，低低的催眠嗡鸣，梦幻摇曳，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "jh_ximeng_cast": "绛蘅：游戏技能音效，精气化作雾气被吸走，低沉绵长的吸气呼啸声，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "jh_ximeng_hit": "绛蘅：游戏技能音效，精气回到掌心，柔和温暖的光芒嗡鸣，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "jy_chaoxi": "霁月：游戏技能音效，潮水倒卷成漩涡，哗哗的水声越转越急，质感真实、干净有力，时长约2.5秒，干净、无背景音乐、无人声。", "jy_chenyuan": "霁月：游戏技能音效，深海巨大的漩涡吞没一切，低频的轰鸣和翻涌的海水，质感真实、干净有力，时长约4秒，干净、无背景音乐、无人声。", "jy_jiliu": "霁月：游戏技能音效，一股激流猛烈冲击，哗的一声水流撞击，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "jy_luolei": "霁月：游戏技能音效，泪珠一颗颗落入水中，叮咚的滴水声，然后水灵凝聚成形的柔和水声，质感真实、干净有力，时长约2秒，干净、无背景", "jy_yueren": "霁月：游戏技能音效，一道月光般的冷刃划过水面，清亮锋利的唰声，带水花，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无", "mech_bossgate": "机关：游戏音效，巨大的石门轰隆隆打开，沉重的石块摩擦，尘土落下，质感真实、干净有力，时长约3秒，干净、无背景音乐、无人声。", "mech_jiaopan": "机关：游戏音效，古旧的木石绞盘被转动，齿轮咔咔作响，锁链绞紧，然后闸门开启的沉闷声，质感真实、干净有力，时长约3秒，干净、无背", "mech_pearl": "机关：游戏音效，明珠落回珠座，清脆的叮的一声，四周的水声随之一静，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "mech_zha": "机关：游戏音效，沉重的铁闸缓缓升起，铁链拉动，金属摩擦的嘎吱声，质感真实、干净有力，时长约3秒，干净、无背景音乐、无人声。", "ny_qiansi_cast": "梦傀：游戏技能音效，丝线骤然绷紧、拉扯，细韧的丝线嗡嗡颤动，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "ny_qiansi_hit": "梦傀：游戏技能音效，丝线缠住目标猛地勒紧，紧绷的吱吱拉扯声，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "ny_qiansizhui_cast": "梦傀：游戏技能音效，千万根丝线从天而坠，密集的嗖嗖下坠声，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "ny_qiansizhui_hit": "梦傀：游戏技能音效，丝线成束刺下命中，一连串尖锐的穿刺声，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "ny_rumengxiang_cast": "梦傀：游戏技能音效，香雾袅袅弥散开来，轻柔的雾气飘散声，迷离的铃音，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "ny_rumengxiang_hit": "梦傀：游戏技能音效，香雾笼罩目标，迷离恍惚的铃音和低鸣，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_hanjihengsao": "小怪：游戏技能音效，冰寒长戟横扫，沉重的破风声夹着冰霜碎裂，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_jiaoweichao": "小怪：游戏技能音效，巨大的蛟尾拍打水面，掀起一道巨浪，哗啦的水浪冲击，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声", "tw_leizhufu": "小怪：游戏技能音效，水珠串成链条缠绕，叮叮的水珠声和水流缠绕声，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_liannu": "小怪：游戏技能音效，机括连发，三支弩箭接连破空，嗖嗖嗖三连，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_qianmengsi": "小怪：游戏技能音效，细细的丝线绷紧拉扯，带一点梦呓般的轻鸣，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_shuangxiaopu": "小怪：游戏技能音效，寒风呼啸，野兽猛扑咬合的一下，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "tw_shuangzhualie": "小怪：游戏技能音效，冰爪撕裂，咔嚓的冰裂声，冰碴四溅，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "tw_yanhuachan": "小怪：游戏技能音效，藤蔓花枝缠绕勒紧，枝条摩擦的吱嘎声和叶片沙沙，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声", "xf_baihushi": "玄锋：游戏技能音效，白虎扑噬，巨爪撕裂空气，紧接着金光爆裂的轰响，质感真实、干净有力，时长约2.5秒，干净、无背景音乐、无人声", "xf_duanji": "玄锋：游戏技能音效，断戟横扫，沉重的金属破风声，铿然一响，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "xf_huxiao": "玄锋：游戏技能音效，风雪倒卷，狂风呼啸夹着冰雪，一记沉重的震荡冲击波，质感真实、干净有力，时长约2.5秒，干净、无背景音乐、无", "xf_puji": "玄锋：游戏技能音效，猛兽扑击，沉重的扑落撞击声和利爪抓挠，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "mob_bingjia_cast": "冰甲残兵：守……关……", "mob_bingjia_die": "冰甲残兵：呃……", "mob_huayan_cast": "花魇：缠住你……嘻嘻嘻……", "mob_huayan_die": "花魇：呜……呜呜……", "mob_jiaowei_cast": "守殿蛟卫：擅闯龙宫者——死！", "mob_jiaowei_die": "守殿蛟卫：呃啊……", "mob_menggui_cast": "梦傀：娘娘说了……不许醒。", "mob_menggui_die": "梦傀：唉……", "mob_mengguishou_cast": "梦傀首：入梦者——不得归！", "mob_mengguishou_die": "梦傀首：啊……", "mob_mengpu_cast": "梦仆：留下来……做个好梦……", "mob_mengpu_die": "梦仆：唉——……", "mob_nukui_cast": "弩傀：游戏音效，木甲机关弩上弦，机括咔哒咔哒的上弦声，质感真实、干净有力，时长约1.2秒，干净、无背景音乐、无人声。", "mob_nukui_die": "弩傀：游戏音效，木头机关架子散架，木块噼里啪啦散落一地，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "mob_shuanglang_cast": "霜狼：游戏音效，一头霜狼仰头狼嚎，紧接着猛扑咬合，质感真实、干净有力，时长约2秒，干净、无背景音乐、无人声。", "mob_shuanglang_die": "霜狼：游戏音效，受伤的狼发出呜咽哀鸣，渐渐变弱，质感真实、干净有力，时长约1.5秒，干净、无背景音乐、无人声。", "mob_shuiling_cast": "泪水灵：别走……", "mob_shuiling_die": "泪水灵：呜……", "mob_xuewei_cast": "雪魄虎卫：北关不破！吼——！", "mob_xuewei_die": "雪魄虎卫：吼……呃……", "tw1_ye_1": "叶孤星：你用花毒迷人心智，吸食他们的精气养花，这分明是害人性命，你却当自己在行善？", "tw2_ye_1": "叶孤星：前辈便是三百年前替人族镇守北关的白虎妖王？", "tw2_ye_2": "叶孤星：妖潮早在三百年前就退了！朝廷背信弃义，你的虎卫也都战死了，你被镇在这万妖塔里，已经整整三百年了！", "tw3_xx_1": "星旋：龙宫……沉在塔里的龙宫。小子，看见那些空着的珠座没？", "tw3_xx_2": "星旋：每一苑都丢了一颗镇水明珠。找回来、送回本苑的珠座，往里走的法阵才肯动。", "tw3_xx_3": "星旋：小子，当心——潮要涨了。", "tw3_ye_1": "叶孤星：我们是来闯塔的。"}, "bgm": {"jiangheng_01": 53.6, "jiangheng_02": 69.8, "jiangheng_03": 69.6, "jiangheng_04": 69.0, "jiangheng_05": 63.9, "jiangheng_06": 63.2, "jiangheng_07": 69.6, "jiyue_01": 65.3, "jiyue_02": 68.8, "jiyue_03": 63.0, "jiyue_04": 69.8, "jiyue_05": 69.9, "jiyue_06": 68.2, "jiyue_07": 52.1, "towermob_01": 69.8, "towermob_02": 69.7, "towermob_03": 47.8, "towermob_04": 69.7, "towermob_05": 45.3, "xuanfeng_01": 68.8, "xuanfeng_02": 57.8, "xuanfeng_03": 50.3, "xuanfeng_04": 69.6, "xuanfeng_05": 69.0, "xuanfeng_06": 69.6, "xuanfeng_07": 69.7}, "bgmin": {"jiangheng_in_01": 10.52, "jiangheng_in_02": 10.91, "jiangheng_in_03": 13.07, "jiangheng_in_04": 7.27, "jiangheng_in_05": 3.99, "jiangheng_in_06": 8.31, "jiyue_in_01": 12.17, "jiyue_in_02": 5.74, "jiyue_in_03": 4.16, "jiyue_in_04": 9.66, "jiyue_in_05": 5.97, "jiyue_in_06": 4.46, "xuanfeng_in_01": 7.11, "xuanfeng_in_02": 5.99, "xuanfeng_in_03": 11.1, "xuanfeng_in_04": 12.47, "xuanfeng_in_05": 13.51, "xuanfeng_in_06": 12.75}, "indef": {"jiangheng": "jiangheng_in_06", "jiyue": "jiyue_in_03", "xuanfeng": "xuanfeng_in_01"}};
  // DATA>>
  const HAVE = new Set([...(D.have || []), 'mob_shini_cast', 'mob_shini_die', 'mob_xuedie_cast', 'mob_xuedie_die' /* 12-23 补：一层花缚石狻猊、血蝶魂原来一点声音都没有 */, ...(window.R481_HAVE || [])]);          // r481/vo、r481/sfx 里已经有的文件（键名，不带 .mp3）
  const BOSS_VO = new Set([...Object.keys(D.bossvo || {}), ...(window.R481_BOSS_VO || [])]);   // r473/vo 里到了的首领 / 我方台词键名（都有 _b 候选）
  const BGM_HAVE = Object.assign({}, D.bgm || {}, window.R481_BGM || {});          // { 'jiangheng_01': 秒数, … } r481/bgm/ 里的首领战曲
  // 配乐库「声音测试」里列出每一句的两个候选（默认 / _b），作者听了想换哪句告诉 Claude
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []); const BV = D.bossvo || {};
    for (const k in BV) { const [who, t] = BV[k]; for (const alt of ['', '_b']) L.push({ group: '万妖塔配音 · ' + who + '（小云雀 11-29，默认 / 候选 b）', name: (alt ? 'b ' : '默认 ') + t.slice(0, 14) + (t.length > 14 ? '…' : ''), desc: who + '：' + t, src: 'r473/vo/' + k + alt + '.mp3' }); }
    for (const k of (D.have || [])) { const t = (D.txt || {})[k]; if (t) L.push({ group: '万妖塔' + (/^mob_/.test(k) ? '小怪喊话' : '技能音效') + '（小云雀 11-29）', name: k, desc: t, src: 'r481/' + (/^mob_|^tw\d_/.test(k) ? 'vo/' : 'sfx/') + k + '.mp3' }); } } catch (e) {}
  const V = '?v=1';
  const R473 = window.R473, SND = window.R474SND, H = window.R370_H;
  const off = () => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; } catch (e) {} return false; };
  const voOff = () => { try { return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return false; } };
  // ---------- 小怪喊话的播放器：和首领台词分开一个声道；同一时间只放一条，0.6 秒内不重复 ----------
  let mobA = null, mobT = 0;
  function mob(key, vol = .8) { try { if (!HAVE.has(key) || off() || voOff()) return; const n = performance.now(); if (n - mobT < 600) return; mobT = n;
      if (mobA) { try { mobA.pause(); } catch (e) {} } const a = new Audio('r481/vo/' + key + '.mp3' + V); a.volume = vol; mobA = a; a.play().catch(() => {}); } catch (e) {} }
  function sfx(key, delay = 0, vol = .85) { if (!HAVE.has(key) || off()) return; const go = () => { try { const a = new Audio('r481/sfx/' + key + '.mp3' + V); a.volume = vol; a.play().catch(() => {}); } catch (e) {} }; if (delay > 0) setTimeout(go, delay); else go(); }
  // 我方在塔里那几句（r481/vo/tw*_）：和首领台词一样，下一句弹出时停掉上一句
  let lineA = null;
  function line(key) { try { if (off() || voOff()) return; if (lineA) { try { lineA.pause(); } catch (e) {} } const a = new Audio('r481/vo/' + key + '.mp3' + V); a.volume = .95; lineA = a; a.play().catch(() => {}); } catch (e) {} }
  const bvo = k => { try { if (R473 && R473.vo) R473.vo(k); } catch (e) {} };

  // ---------- 首领台词 ----------
  if (R473) {
    for (const k of BOSS_VO) R473.VO_HAVE.add(k);
    Object.assign(R473.MOVE, { 潮汐: 'chaoxi', 月刃: 'yueren', 沉渊: 'chenyuan', 激流: 'jiliu' });
    // 霁月倒下时原来没有话（DEFEAT 只有一、二层）；她怀里抱着一摞泡皱了的信——等的人没有来
    if (R473.DEFEAT && !R473.DEFEAT[3]) R473.DEFEAT[3] = [['霁月', '这些信……我一封都没舍得丢……可他，终究没来接我……']];
  }
  // 见面 / 倒下对白：「说话人 + 台词开头几个字」（去掉括号里的动作和标点）→ 键
  const LINES = [
    ['玄锋', '回去前方是北关防线', 'xf_meet_1'], ['玄锋', '关外的妖潮凶险', 'xf_meet_2'], ['玄锋', '胡言乱语', 'xf_meet_3'], ['玄锋', '虎卫听令', 'xuanfeng_defeat'],
    ['霁月', '你们是从城里来的吗', 'jy_meet_1'], ['霁月', '原来不是来接我的', 'jy_meet_2'], ['霁月', '这些信我一封都没舍得丢', 'jiyue_defeat'],
    ['叶孤星', '你用花毒迷人心智', 'tw1_ye_1'], ['叶孤星', '前辈便是三百年前', 'tw2_ye_1'], ['叶孤星', '妖潮早在三百年前', 'tw2_ye_2'], ['叶孤星', '我们是来闯塔的', 'tw3_ye_1'],
    ['星旋', '龙宫沉在塔里的龙宫', 'tw3_xx_1'], ['星旋', '每一苑都丢了一颗镇水明珠', 'tw3_xx_2'], ['星旋', '小子当心潮要涨了', 'tw3_xx_3']];
  const inTower = () => { try { return /^wyt(_|\d_)/.test((world && world.mapName) || '') /* R712：新图叫 wytN_段 */ || !!(typeof battle !== 'undefined' && battle && battle.cfg && battle.cfg.tower); } catch (e) { return false; } };
  if (typeof say === 'function') say = (o => function (who, text) { try { if (lineA) { try { lineA.pause(); } catch (e) {} lineA = null; } if ((BOSS_VO.size || HAVE.size) && inTower()) { const n = String(text || '').replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, '');
        for (const [w, k, id] of LINES) if (w === who && n.startsWith(k)) { if (BOSS_VO.has(id)) bvo(id); else if (HAVE.has(id)) line(id); break; } } } catch (e) {} return o.apply(this, arguments); })(say);

  // ---------- 招式：玄锋、霁月的音效，霁月召泪水灵的台词；小怪招牌技的喊话 + 音效 ----------
  const BOSSID = { 绛蘅: 'jiangheng', 玄锋: 'xuanfeng', 霁月: 'jiyue' };
  const SFXP = { xuanfeng: 'xf_', jiyue: 'jy_' };
  const idOf = e => e && e._tw && BOSSID[e._tw.name];
  // 小怪：r461 的招牌技名 → [喊话怪名, 音效键]
  const MOBSK = { 石吼震: ['shini', ''], 噬魂粉: ['xuedie', ''], 魇花缠: ['huayan', 'tw_yanhuachan'], 牵梦丝: ['menggui', 'tw_qianmengsi'], 霜爪裂: ['xuewei', 'tw_shuangzhualie'], 寒戟横扫: ['bingjia', 'tw_hanjihengsao'],
    霜啸扑: ['shuanglang', 'tw_shuangxiaopu'], 连弩: ['nukui', 'tw_liannu'], 蛟尾潮: ['jiaowei', 'tw_jiaoweichao'], 泪珠缚: ['shuiling', 'tw_leizhufu'] };
  const MOBDIE = { e_tw_shini: 'shini', e_tw_xuedie: 'xuedie', e_tw_huayan: 'huayan', e_tw_mengkui: 'menggui', e_tw_xuewei: 'xuewei', e_tw_bingjia: 'bingjia', e_tw_shuanglang: 'shuanglang', e_tw_nukui: 'nukui', e_tw_jiaowei: 'jiaowei', e_tw_shuiling: 'shuiling' };
  if (H) {
    if (H.strike) H.strike = (o => function (e, b, P, name) { try { const id = idOf(e), mv = R473 && R473.MOVE[name];
        if (id && SFXP[id] && mv) sfx(SFXP[id] + mv, 180);
        else if (!id && MOBSK[name]) { mob('mob_' + MOBSK[name][0] + '_cast'); sfx(MOBSK[name][1], 230); } } catch (er) {} return o.apply(this, arguments); })(H.strike);
    if (H.aoe) H.aoe = (o => function (e, b, name) { try { const id = idOf(e), mv = R473 && R473.MOVE[name]; if (id && SFXP[id] && mv) sfx(SFXP[id] + mv, 150, .95); } catch (er) {} return o.apply(this, arguments); })(H.aoe);
    if (H.summon) H.summon = (o => function (b, e) { try { if (idOf(e) === 'jiyue') { bvo('jiyue_luolei'); sfx('jy_luolei', 300); } } catch (er) {} return o.apply(this, arguments); })(H.summon);
  }
  // 小怪倒下
  if (typeof applyDamage === 'function') applyDamage = (orig => function (t) { const was = t && t.alive; const r = orig.apply(this, arguments);
    try { if (was && t && !t.alive && t.side === 'enemy' && !t._ny && MOBDIE[t.key]) setTimeout(() => mob('mob_' + MOBDIE[t.key] + '_die', .7), 120); } catch (e) {} return r; })(applyDamage);
  // 内苑新画的梦傀三种（r474_neiyuan.js）：起手 / 倒下的挂钩键 → 喊话；绛蘅、梦傀技能音效的键 → 文件
  const NYVO = { ny_qiansi_cast: 'mob_mengpu_cast', ny_rumengxiang_cast: 'mob_menggui_cast',   /* 12-02：梦傀首的「入梦者——不得归！」改在放千丝坠那一下喊（r474_neiyuan.js），蓄力时不喊 */
    ny_meng_pu_defeat: 'mob_mengpu_die', ny_meng_kui_defeat: 'mob_menggui_die', ny_meng_kui_shou_defeat: 'mob_mengguishou_die' };
  if (SND) {
    for (const k of HAVE) if (/^(jh|ny)_/.test(k)) SND.map[k] = 'r481/sfx/' + k + '.mp3';   // 不带 ?v：R474SND 按 .mp3 结尾认文件
    SND.play = (o => function (key) { try { if (NYVO[key]) mob(NYVO[key]); } catch (e) {} return o.apply(this, arguments); })(SND.play);
  }

  // ---------- 首领战配乐 ----------
  const G = '万妖塔首领战（小云雀 11-29）';
  const WHO = { jiangheng: '绛蘅', xuanfeng: '玄锋', jiyue: '霁月', towermob: '塔内小怪' };
  const LSK = 'gx_r481_bgm';
  let PICK = {}; try { PICK = JSON.parse(localStorage.getItem(LSK) || '{}') || {}; } catch (e) { PICK = {}; }
  const savePick = () => { try { localStorage.setItem(LSK, JSON.stringify(PICK)); } catch (e) {} };
  const lib = window.BGM_LIB && BGM_LIB.tracks;
  if (lib) { if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.splice(Math.max(0, BGM_LIB.groups.indexOf('戊 · 战斗')), 0, G);
    let i = 0; for (const k in BGM_HAVE) { const [w, n] = k.split('_'); lib['lib_r481_' + k] = { no: '战' + String(++i).padStart(2, '0'), name: (WHO[w] || w) + ' · 第' + n + '版', group: G, kind: 'bgm', file: 'r481/bgm/' + k + '.mp3', vol: .75, desc: '小云雀 Seed Audio 1.0 · ' + (WHO[w] || w) + (w === 'towermob' ? '（万妖塔里打小怪）' : '的首领战') + '第 ' + n + ' 版', dur: BGM_HAVE[k] }; } }
  const versions = (w, inn) => Object.keys(BGM_HAVE).filter(k => { const a = k.split('_'); return a[0] === w && (inn ? a[1] === 'in' : a[1] !== 'in'); }).sort();
  // ---------- 首领出场曲（作者 03:25：「出场动画的时候是不是有那种高潮……BOSS 战有高潮，出场也有高潮，他们的 BGM 都是不一样的」）----------
  // 出场曲前几秒蓄势、然后爆发；BGM_IN[键] = 爆发点秒数。爆发那一下对准首领「现身」的那一刻：
  //   绛蘅：现身演出开始就放（从爆发点前 6 秒起），掩唇笑那一下（配音挂点 jh_appear）还没到爆发就交叉淡化跳到爆发点；
  //   玄锋：他转过身来喝「胡言乱语」那一句；霁月：星旋那句「潮要涨了」。这两位没有现身演出，所以直接从爆发点前 1 秒放，一开口就炸。
  // 出场曲放着的时候，塔里每秒把地图曲换回来的那段（r428）先停手（R428_HOLD），开打以后换成首领战曲。
  const BGM_IN = Object.assign({}, D.bgmin || {}, window.R481_BGM_IN || {});   // { 'jiangheng_in_01': 爆发点秒数, … }
  const INN = { on: false, w: null, k: null, at: 0 };
  window.R428_HOLD = () => INN.on && !(typeof battle !== 'undefined' && battle);
  const inFor = w => { const vs = Object.keys(BGM_IN).filter(k => k.startsWith(w + '_in_')).sort(); if (!vs.length) return null; const k = vs.includes(PICK[w + '_in']) ? PICK[w + '_in'] : (D.indef && vs.includes(D.indef[w]) ? D.indef[w] : vs[0]); return k; };
  function entrance(w, lead) { try { const k = inFor(w); if (!k || !window.BGM29 || off()) return; const c = BGM_IN[k]; INN.on = true; INN.w = w; INN.k = k; INN.at = performance.now() / 1000;
      const at = Math.max(0, c - lead); BGM29.play('lib_r481_' + k, { at, fin: lead > 2 ? 1.5 : .2, fout: .8 }); seekWhenReady('lib_r481_' + k, at); } catch (e) {} }
  // 曲子还没读到头信息时设起点会被浏览器丢掉（从 0 秒开始放）——读到了再补一次
  function seekWhenReady(name, at) { let n = 0; const id = setInterval(() => { try { const a = AUD.bgm && AUD.bgm.a; if (++n > 60 || AUD.bgmName !== name) return clearInterval(id); if (a && a.readyState >= 1) { if (a.currentTime < at - .6) a.currentTime = at; clearInterval(id); } } catch (e) { clearInterval(id); } }, 100); }
  function burst() { try { if (!INN.on || !INN.k) return; const a = AUD.bgm && AUD.bgm.a, c = BGM_IN[INN.k]; if (a && a.currentTime < c - .4) { BGM29.play('lib_r481_' + INN.k, { at: c - .15, fin: .25 }); seekWhenReady('lib_r481_' + INN.k, c - .15); } } catch (e) {} }
  // 开打或离开塔就收
  setInterval(() => { if (INN.on && ((typeof battle !== 'undefined' && battle) || !inTower())) INN.on = false; }, 500);
  // 绛蘅现身：R463 演出 / 代码版演出一开始就放；看配音挂点记录（R473.VO_LOG）等掩唇笑那一下
  { let was = false, n0 = 0; setInterval(() => { try { const on = !!((window.R463 && R463.C && R463.C.on) || (R473 && R473.APPEAR && R473.APPEAR.on));
      if (on && !was) { n0 = R473 ? R473.VO_LOG.length : 0; entrance('jiangheng', 6); }
      if (on && R473 && R473.VO_LOG.length > n0) { const L = R473.VO_LOG.slice(n0); n0 = R473.VO_LOG.length; if (L.some(x => x[0] === 'jh_appear')) burst(); }
      was = on; } catch (e) {} }, 100); }
  if (typeof say === 'function') say = (o => function (who, text) { try { const n = String(text || '').replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, '');
      if (who === '玄锋' && (n.startsWith('胡言乱语') || n.startsWith('放肆哪里来的敌军细作'))) entrance('xuanfeng', 1);
      else if (who === '星旋' && n.startsWith('小子当心潮要涨了') && /^wyt_f3|^wyt3_/.test((world && world.mapName) || '')) entrance('jiyue', 1); } catch (e) {} return o.apply(this, arguments); })(say);
  for (const k in BGM_IN) { if (!lib) break; const w = k.split('_')[0]; lib['lib_r481_' + k] = { no: '登' + k.split('_')[2], name: (WHO[w] || w) + ' · 出场 第' + k.split('_')[2] + '版', group: G, kind: 'bgm', file: 'r481/bgm/' + k + '.mp3', vol: .8, desc: '小云雀 Seed Audio 1.0 · ' + (WHO[w] || w) + '出场曲（爆发点 ' + BGM_IN[k] + ' 秒）', dur: 40 }; }
  const trackFor = w => { const vs = versions(w); if (!vs.length) return null; const k = vs.includes(PICK[w]) ? PICK[w] : vs[0]; return 'lib_r481_' + k; };
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) { const r = orig.apply(this, arguments);
    try { let w = null; if (cfg && cfg.tower && cfg.boss) { const e = (cfg.enemies || []).find(u => u && u._tw) || (typeof battle !== 'undefined' && battle && battle.enemies.find(u => u._tw)); w = idOf(e); if (w === 'xuanfeng') setTimeout(() => bvo(w + '_cry'), 700);   /* 绛蘅、霁月开战那句和见面最后一句重了，不再喊 */ }
      else if (/^wyt_f[1-3]/.test((world && world.mapName) || '')) w = 'towermob';
      if (w === 'jiangheng' || /^wyt_f1/.test((world && world.mapName) || '')) w = null;   // 11-30 作者：彼岸花海（一层）的战斗照平时的战斗曲，绛蘅也用平时的首领战曲
      const k = w && trackFor(w); if (k && window.BGM29) setTimeout(() => { try { if (typeof battle !== 'undefined' && battle) BGM29.audition(k); } catch (e) {} }, 0); } catch (e) {}
    return r; })(startBattle);

  // ---------- 测试面板：首领战配乐换版本 ----------
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r481]')) return; if (!Object.keys(BGM_HAVE).length) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔首领战 / 出场配乐（点一下换下一版并试听：出场曲从爆发前 4 秒放；记在本机）'; h.setAttribute('data-r481', '1');
      const row = document.createElement('div'); row.className = 'row';
      for (const w in WHO) { const vs = versions(w); if (!vs.length) continue; const b = document.createElement('button');
        const lab = () => { const k = vs.includes(PICK[w]) ? PICK[w] : vs[0]; b.textContent = WHO[w] + '：第' + k.split('_')[1] + '版'; };
        lab(); b.onclick = () => { const cur = vs.includes(PICK[w]) ? PICK[w] : vs[0]; PICK[w] = vs[(vs.indexOf(cur) + 1) % vs.length]; savePick(); lab(); try { BGM29.audition('lib_r481_' + PICK[w]); } catch (e) {} }; row.appendChild(b); }
      for (const w of ['jiangheng', 'xuanfeng', 'jiyue']) { const vs = Object.keys(BGM_IN).filter(k => k.startsWith(w + '_in_')).sort(); if (!vs.length) continue; const b = document.createElement('button');
        const lab = () => { b.textContent = WHO[w] + '出场：第' + inFor(w).split('_')[2] + '版'; };
        lab(); b.onclick = () => { const cur = inFor(w); PICK[w + '_in'] = vs[(vs.indexOf(cur) + 1) % vs.length]; savePick(); lab(); try { const k = inFor(w); BGM29.play('lib_r481_' + k, { at: Math.max(0, BGM_IN[k] - 4) }); seekWhenReady('lib_r481_' + k, Math.max(0, BGM_IN[k] - 4)); } catch (e) {} }; row.appendChild(b); }
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r481]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R481 = { HAVE, BOSS_VO, BGM_HAVE, PICK, mob, sfx, trackFor, LINES, MOBSK };
})();
