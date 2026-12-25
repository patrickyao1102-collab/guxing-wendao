// ================= R657 · 万妖塔四～六层首领的声音：焚羽 / 负城庙祝（山神）/ 殷无赦（只进测试版）=================
// 作者要发朋友圈宣传殷无赦：照一～三层（r481 + r473）那一套，给四、五、六层首领补齐「首领战声音」：
//   · 首领喊话配音（开战、每招出手、转阶段、倒下；殷无赦另有受重击、P5 现身）+ 屏幕下方字幕；
//   · 技能音效：每招 cast（起手那一帧）/ hit（命中那一帧）各一条；
//   · 专属首领战配乐（每位多首，按形态换曲：殷无赦 P1-P2 / P3-P4 / P5 各一首，P5 最燃）+ 出场短曲（爆发点对准首领开口）。
// 声音都是小云雀 Seed Audio 1.5 生成（12-10）：同一角色一口气连念整段 → 按停顿 + 离线识别对齐切成一句一个文件；
//   殷无赦先无参考定音色（低沉帝王男声），P3-P5 的狂暴 / 真身两段拿第一段当音色参考再念，P4/P5 和山神加了一点混响。
//   技能音效每次生成 4 段（中间留静音）再切开。台词表草稿：Codex交付/R639_殷无赦六形态重做_需求/台词表_草稿.md。
// 挂法（不改 r651 / r654 / r429 的代码，只在外面看）：
//   · 殷无赦（r651）、庙祝（r654）：每帧看 R651.st(u) / R654.st(u) 的 clip / t0 / form / trans：
//       clip 从待机变成招式 → 喊话 + cast 音效；播到命中帧（clip.hit - 1）→ hit 音效；trans 出现 → 转阶段台词 + 音效；倒下 → 倒下台词。
//       殷无赦还没到货逐帧的形态（静图顶着）出的是 enemyAoE「幽冥朝令」/ 单体 fx3_burst_violet：按该形态的招轮着喊。
//   · 焚羽（r429 的 AI，走 R370_H）：包 H.strike / H.aoe / H.charge，换形态看 e._ph2，「涅槃 +」看 floatText。
// 文件：r657/vo/<键>.mp3、r657/sfx/<键>.mp3、r657/bgm/<键>.mp3；只请求 DATA 里登记了的（免得 404）。
// 静音 / 关了配音（r227_vo_off）都不放。测试看 R657.LOG（每次触发记 [类别, 键, 秒]）。
(function () {
  if (window.R657) return;
  // <<DATA（ba657/gen.py 按 r657/ 里实际的文件重写这一段）
  const D = {"vo":{"fenyu_charge_heiyan":["焚羽","火……要变黑了。",3.4],"fenyu_charge_niepan":["焚羽","五百年了……这把火，从没灭过。",4.78],"fenyu_cry":["焚羽","……又是来拔羽毛的？",1.8],"fenyu_defeat":["焚羽","我烧了他们，一个不剩。可我的羽毛……一根也没回来。",8.15],"fenyu_heihuoyuren":["焚羽","羽刃。",0.89],"fenyu_heiyan":["焚羽","黑焰！",1.07],"fenyu_niepan":["焚羽","涅槃之火！",1.72],"fenyu_puji":["焚羽","滚开！",0.73],"fenyu_reborn":["焚羽","……还没完。",2.98],"fenyu_turn":["焚羽","你们……和他们一样。烧吧——烧到连灰都不剩！",9.35],"mz_attack":["负城庙祝","上香。",1.2],"mz_cry":["负城庙祝","香火不能断……这座城，还压在我背上。",6.03],"mz_skill":["负城庙祝","碑——起！",2.38],"mz_skill2":["负城庙祝","万家烟火……都回来吧。",4.28],"mz_skill3":["负城庙祝","封城！",1.2],"mz_turn":["负城庙祝","背不动了……那便——化作这座山！",6.56],"sh_attack":["负城山神","叩！",1.36],"sh_cry":["负城山神","山在，城在。",3.74],"sh_death":["负城山神","城……终于可以放下了……",5.3],"sh_skill":["负城山神","地脉——翻身！",3.37],"sh_skill2":["负城山神","千灯引路，送你们走。",4.81],"sh_skill3":["负城山神","整座城，都给我压下来！",4.57],"yws_cry":["殷无赦","朕坐了八百年的朝，你是第一个站着进殿的人。",4.57],"yws_death":["殷无赦","散了吧……都散了吧。……原来站着的人，是这个样子。",10.34],"yws_hurt1":["殷无赦","剑意……不错。",2.35],"yws_hurt2":["殷无赦","你们……竟能伤朕到这个地步！",5.56],"yws_kneel":["殷无赦","跪下。",0.78],"yws_p1_attack":["殷无赦","放肆。",0.94],"yws_p1_skill":["殷无赦","朕说的话，便是此间的天理。",3.29],"yws_p1_skill2":["殷无赦","这册上的名字，没有一个活着走出去。",3.92],"yws_p1_skill3":["殷无赦","退下。",0.78],"yws_p2_attack":["殷无赦","去。",0.68],"yws_p2_skill":["殷无赦","抬头看。",1.23],"yws_p2_skill2":["殷无赦","此地，便是你们的坟。",2.90],"yws_p2_skill3":["殷无赦","朕的剑落下来之前，你们还有一口气的时间。",5.15],"yws_p3_skill":["殷无赦","烧。",1.36],"yws_p3_skill2":["殷无赦","别挣扎了，越挣扎越紧。",4.39],"yws_p3_skill3":["殷无赦","一层皮而已。",2.32],"yws_p4_skill":["殷无赦","跪不下，那就趴下！",4.15],"yws_p4_skill2":["殷无赦","八百年的兵戈，都还给你们！",4.96],"yws_p5_attack":["殷无赦","跪。",1.15],"yws_p5_enter":["殷无赦","众卿，平身。",2.72],"yws_p5_skill":["殷无赦","叩首！",1.57],"yws_p5_skill2":["殷无赦","从此刻起，这里再没有天亮。",4.65],"yws_p5_skill3":["殷无赦","这满殿的魂火，都是朕的！",6.61],"yws_t1":["殷无赦","好。那便不必再讲规矩了。",2.9],"yws_t2":["殷无赦","人间帝位，困了朕八百年——这身龙袍，朕穿腻了。",7.31],"yws_t3":["殷无赦","看清楚了，这才是朕！",4.39],"yws_t4":["殷无赦","退朝？不——朕的朝，永远不散！",10.58],"ywsm_back_1":["殷无赦","收剑。玉玺——起。",4.34],"ywsm_back_2":["殷无赦","朕重新坐回去，你们再跪一次。",4.21],"ywsm_break_1":["殷无赦","……玺裂了？好大的胆子。",4.02],"ywsm_break_2":["殷无赦","谁准你们——碰朕的玉玺！",3.94],"ywsm_early_1":["殷无赦","急什么？灵潮未满，便敢伸手？",5.22],"ywsm_early_2":["殷无赦","不到时辰便动手——这就是代价。",4.68],"ywsm_fall_1":["殷无赦","答不上来？那便拿命来抵。",3.53],"ywsm_fall_2":["殷无赦","朕的口谕，没人敢不听。",3.32],"ywsm_full_1":["殷无赦","灵潮已满。方才种种，一笔勾销。",5.67],"ywsm_full_2":["殷无赦","看见了么？朕的朝，伤不得。",4.96],"ywsm_lock_1":["殷无赦","……答对了。这一剑，暂且悬着。",4.18],"ywsm_lock_2":["殷无赦","算你们识得朕意。剑，留在天上。",4.83],"ywsm_mfail_1":["殷无赦","剑……散了。也罢，朕换个法子审你们。",6.9],"ywsm_mfail_2":["殷无赦","剑不成阵，那便回朝堂上来。",4.49],"ywsm_mok_1":["殷无赦","七剑归一——此剑，便是朕八百年的冥光！",6.71],"ywsm_mok_2":["殷无赦","剑都还在？好——连同这具人身，一并还给九幽。",8.54],"ywsm_mwipe_1":["殷无赦","满天之剑，尽归朕手。你们，连灰都不必留。",6.56],"ywsm_mwipe_2":["殷无赦","七剑归一，无一人可站——退朝。",5.33],"ywsm_q_dan_1":["殷无赦","朕只问一人。谁敢独自上前，与朕对这一剑？",6.06],"ywsm_q_dan_2":["殷无赦","千军不必，一剑足矣——朕倒要看看，谁的剑最准。",7.81],"ywsm_q_dan_3":["殷无赦","众口嘈嘈，朕不爱听。站出来一个，单对朕说。",6.61],"ywsm_q_dan_4":["殷无赦","这把剑只认一柄敢直指一人的剑。",4.18],"ywsm_q_dan_5":["殷无赦","一人一剑，一问一答。朕的规矩，向来如此。",6.84],"ywsm_q_kong_1":["殷无赦","朕坐了八百年，从无人敢叫朕停下。你们，敢么？",7.26],"ywsm_q_kong_2":["殷无赦","定住朕。哪怕一息，这把剑便认你。",4.6],"ywsm_q_kong_3":["殷无赦","封朕的手，锁朕的脚——做得到，剑便不落。",5.62],"ywsm_q_kong_4":["殷无赦","朕的时辰，你们也想拿去？那便试试，让它停一停。",6.64],"ywsm_q_kong_5":["殷无赦","锁龙者方可免死。锁得住朕么？",4.13],"ywsm_q_qun_1":["殷无赦","满殿皆是罪臣——你们打算一个一个审么？",5.49],"ywsm_q_qun_2":["殷无赦","朕要看的是满堂齐动，不是谁一人逞能。",5.36],"ywsm_q_qun_3":["殷无赦","让朕听听，整座殿一齐响起来是什么声音。",6.3],"ywsm_q_qun_4":["殷无赦","一叶障目者，见不得满林。把整片林子都给朕劈开。",6.9],"ywsm_q_qun_5":["殷无赦","朕面前从无孤臣。要答，便连满殿一起答。",6.79],"ywsm_q_wx_1":["殷无赦","点卯——来人！这一个，你们认得出它是什么做的么？",7.08],"ywsm_q_wx_2":["殷无赦","阴兵听宣。天地之间，一物降一物——找出来。",7.26],"ywsm_q_wx_3":["殷无赦","朕赐你们一个对手。认错了它的根，剑便落下。",6.35],"ywsm_q_wx_4":["殷无赦","此兵生于何处，便死于何处之敌。去吧。",6.06],"ywsm_q_wx_5":["殷无赦","点卯不到者斩——它到了。你们，可答得上来？",7.39],"ywsm_q_zeng_1":["殷无赦","打朕之前，先顾好你们自己的命。",3.97],"ywsm_q_zeng_2":["殷无赦","孤军必死。朕倒想看看，你们肯不肯互相扶一把。",6.16],"ywsm_q_zeng_3":["殷无赦","朕不看你们出剑，朕看你们护着谁。",4.08],"ywsm_q_zeng_4":["殷无赦","刀剑朕看腻了。给朕看看你们的同袍之义。",4.88],"ywsm_q_zeng_5":["殷无赦","强己者，剑不能加身。添一分力，再来见朕。",6.66],"ywsm_rage_1":["殷无赦","朕的玺……你们也配碰？",3.21],"ywsm_rage_2":["殷无赦","三次……三次！今日便叫你们知道，何为天子一怒！",7.31],"ywsm_sw1_1":["殷无赦","先斩一人，以儆效尤。",3.92],"ywsm_sw1_2":["殷无赦","抬头看——这一剑，是谁的？",4.55],"ywsm_tide_1":["殷无赦","灵潮，起！",2.19],"ywsm_tide_2":["殷无赦","玺在朕手，朕便不死。",4.08],"ywsm_ws_1":["殷无赦","最后一剑，名曰无赦。",4.41],"ywsm_ws_2":["殷无赦","朕从不赦人。今日也不。",4.34],"ywsm_wsblk_1":["殷无赦","挡住了？……好，这一剑朕记下了。",5.2],"ywsm_wsblk_2":["殷无赦","无赦之剑，竟也落不下来。",3.97],"ywsm_enrage":["殷无赦","帝君有旨——万魂归朝。",4.70],"ywsm_enrage_warn":["殷无赦","时辰将尽。朕的朝，不等迟到的人。",6.43],"ywsm_p4_regrow_1":["殷无赦","斩一颗，生两颗——你们斩得完么？",6.4],"ywsm_p4_regrow_2":["殷无赦","朕的头，比你们的命多。",4.41],"ywsm_p4_seal_1":["殷无赦","……烧住了？好狠的手。",3.81],"ywsm_p4_seal_2":["殷无赦","这一颈，竟长不回来了。",4.02],"ywsm_p4_soul_1":["殷无赦","魂火未熄，朕便不伤。",4.57],"ywsm_p4_soul_2":["殷无赦","魂首在，朕的血就流不干。",4.65],"ywsm_p5_bind_1":["殷无赦","君臣同命——他死，你也活不成。",6.32],"ywsm_p5_bind_2":["殷无赦","朕给你赐一个同命的臣子。",3.76],"ywsm_p5_bindfree_1":["殷无赦","印……解了？",3.03],"ywsm_p5_bindfree_2":["殷无赦","哼，朕的金印，竟也锁不住你。",5.8],"ywsm_p5_bindkill_1":["殷无赦","同命之人，同日而亡。",4.44],"ywsm_p5_bindkill_2":["殷无赦","你们亲手斩了他的命。",4.1],"ywsm_p5_bow_1":["殷无赦","跪着的，朕记下了。下一道旨，便是斩。",7.11],"ywsm_p5_bow_2":["殷无赦","既已跪下，就别再站起来了。",4.31],"ywsm_p5_court_1":["殷无赦","百官到齐——早朝！",4.36],"ywsm_p5_court_2":["殷无赦","满朝文武在此，你们，该退下了。",6.03],"ywsm_p5_mao_1":["殷无赦","点卯——叫到的人，应声。",4.49],"ywsm_p5_mao_2":["殷无赦","朕点到你了。站好，别动。",4.78],"ywsm_p5_maokill_1":["殷无赦","点卯不应，斩。",3.4],"ywsm_p5_maokill_2":["殷无赦","朕叫你，你却不应。",3.45],"ywsm_p5_maook_1":["殷无赦","……应了。算你懂规矩。",3.47],"ywsm_p5_maook_2":["殷无赦","好，跪不下，至少站得稳。",5.04],"ywsm_p5_moon_1":["殷无赦","血月，坠。",3.08],"ywsm_p5_moon_2":["殷无赦","朕的灵力有多满，这月便有多重。",6.37],"ywsm_p5_moonwarn_1":["殷无赦","月将圆了。你们的灵力，朕收下了。",6.16],"ywsm_p5_moonwarn_2":["殷无赦","看天——血月快满了。",4.47],"ywsm_p5_night_1":["殷无赦","跪者，斩。",3.19],"ywsm_p5_night_2":["殷无赦","永夜之下，跪着的都留下。",4.52],"ywsm_p5_summon_1":["殷无赦","上朝——百官就位。",4.26],"ywsm_p5_summon_2":["殷无赦","点卯，列班。",3.19],"ywsm_hint7":["殷无赦","七剑，皆是朕所赐。你们镇得住几把，到头来，便要还朕几分。",9.35],"ywsm_precap":["殷无赦","朕没工夫陪你们耗——都给朕跪下！",3.5]},"sfx":["fy_heihuoyuren_cast","fy_heihuoyuren_hit","fy_heiyan_cast","fy_heiyan_hit","fy_niepan_cast","fy_niepan_hit","fy_puji_cast","fy_puji_hit","fy_turn","mz_attack_cast","mz_attack_hit","mz_skill2_cast","mz_skill2_hit","mz_skill3_cast","mz_skill3_hit","mz_skill_cast","mz_skill_hit","mz_trans","sh_attack_cast","sh_attack_hit","sh_skill2_cast","sh_skill2_hit","sh_skill3_cast","sh_skill3_hit","sh_skill_cast","sh_skill_hit","yws_p1_attack_cast","yws_p1_attack_hit","yws_p1_skill2_cast","yws_p1_skill2_hit","yws_p1_skill3_cast","yws_p1_skill3_hit","yws_p1_skill_cast","yws_p1_skill_hit","yws_p2_attack_cast","yws_p2_attack_hit","yws_p2_skill2_cast","yws_p2_skill2_hit","yws_p2_skill3_cast","yws_p2_skill3_hit","yws_p2_skill_cast","yws_p2_skill_hit","yws_p3_attack_cast","yws_p3_attack_hit","yws_p3_skill2_cast","yws_p3_skill2_hit","yws_p3_skill3_cast","yws_p3_skill3_hit","yws_p3_skill_cast","yws_p3_skill_hit","yws_p4_attack_cast","yws_p4_attack_hit","yws_p4_skill2_cast","yws_p4_skill2_hit","yws_p4_skill3_cast","yws_p4_skill3_hit","yws_p4_skill_cast","yws_p4_skill_hit","yws_p5_attack_cast","yws_p5_attack_hit","yws_p5_skill2_cast","yws_p5_skill2_hit","yws_p5_skill3_cast","yws_p5_skill3_hit","yws_p5_skill_cast","yws_p5_skill_hit","yws_trans"],"sdesc":{"fy_heihuoyuren_cast":"火羽如刀飞出，嗖的破空声夹着火焰呼啸","fy_heihuoyuren_hit":"火羽命中炸开，火焰噗地燃起","fy_heiyan_cast":"周身火焰由红转黑，低沉的燃烧轰鸣不断增强","fy_heiyan_hit":"黑色火焰轰然爆开席卷全场，烈焰咆哮","fy_niepan_cast":"凤凰长鸣，火环卷起，烈焰旋风呼啸","fy_niepan_hit":"涅槃火环冲天爆开，巨大的火焰爆炸","fy_puji_cast":"火凰振翅猛扑，翅膀扇动的呼呼风声","fy_puji_hit":"利爪撕裂，带着火星的抓击","fy_turn":"凤凰悲鸣，黑火从灰烬中轰然腾起","mz_attack_cast":"点燃一炷香，火柴擦燃和香火呼地窜起","mz_attack_hit":"香火化作一道火线命中，噗的一声炸开","mz_skill2_cast":"万户炊烟袅袅升起汇聚，烟雾呼啸和远处的铜铃","mz_skill2_hit":"烟雾化作冲击轰然扑下，闷响","mz_skill3_cast":"古老的铜印盖下前的嗡鸣，符文亮起","mz_skill3_hit":"封城大印重重盖落，石板震裂的巨响","mz_skill_cast":"石碑破土而出，岩石摩擦崩裂的轰隆声","mz_skill_hit":"巨大的石碑砸落，沉重的岩石撞击","mz_trans":"古城崩塌、山石隆起，岩石轰鸣层层推高，最后巨神站起的一声重击","sh_attack_cast":"石甲巨神握拳抬起，岩石摩擦的沉响","sh_attack_hit":"巨拳叩地，沉重的岩石撞击和碎石飞溅","sh_skill2_cast":"千盏魂灯一盏盏亮起，清脆的叮叮声和灯火呼呼燃起","sh_skill2_hit":"千灯齐飞撞落，连续的灯火爆裂声","sh_skill3_cast":"整座古城被抬起，城墙砖石哗啦掉落的轰鸣","sh_skill3_hit":"古城从天压下，毁天灭地的巨型撞击和崩塌","sh_skill_cast":"地脉深处的低频轰鸣，大地开始颤动","sh_skill_hit":"地面翻起，岩层崩裂的巨大轰鸣","yws_p1_attack_cast":"帝王托起玉玺，金色冥印在掌上嗡地亮起，低频能量蓄积","yws_p1_attack_hit":"巨大的金色法印从天砸落，沉重的轰击和震荡","yws_p1_skill2_cast":"翻开厚重的名册，纸页哗啦翻动，朱笔一勾的冥火嘶响","yws_p1_skill2_hit":"名字被勾去的一瞬，冥火噗地燃起并炸开","yws_p1_skill3_cast":"长袖一挥，冥风骤起，呼啸的强风","yws_p1_skill3_hit":"冥风横扫全场，衣袍猎猎，沉闷的冲击波","yws_p1_skill_cast":"帝王一声令下，四周法阵层层展开，铜钟长鸣、金光嗡响","yws_p1_skill_hit":"金色律令化作锁链轰然落下全场，铁链哗啦锁紧，重击爆裂","yws_p2_attack_cast":"一柄飞剑出鞘，清亮的锵一声剑鸣","yws_p2_attack_hit":"飞剑直刺命中，锋利的穿刺声和金属颤鸣","yws_p2_skill2_cast":"无数剑影从地面破土而出，金属摩擦的铮铮声","yws_p2_skill2_hit":"剑冢万剑齐鸣，剑林爆发，密集的金属撞击","yws_p2_skill3_cast":"剑意蓄满，尖锐的剑鸣越来越高，空气震颤","yws_p2_skill3_hit":"一道巨大的剑气斩落，天地一断的爆裂巨响","yws_p2_skill_cast":"七柄寒剑环身飞旋，七声剑鸣接连响起，越转越快的破风声","yws_p2_skill_hit":"七剑从天齐落，七下连续的剑刃斩击和冰寒碎裂声","yws_p3_attack_cast":"巨蛇嘶嘶吐信，蛇首猛然探出的破风声","yws_p3_attack_hit":"蛇首咬合，獠牙撕咬的咔嚓声","yws_p3_skill2_cast":"蛇身盘绕滑动，鳞片沙沙摩擦","yws_p3_skill2_hit":"巨蛇缠身勒紧，骨节咯吱作响的压迫声","yws_p3_skill3_cast":"蛇鳞层层剥落，干裂的撕裂声","yws_p3_skill3_hit":"旧鳞炸散四溅，新鳞闪着寒光，清脆的碎裂与嗡鸣","yws_p3_skill_cast":"九个蛇首同时深吸一口气，喉中冥火呼呼聚集","yws_p3_skill_hit":"九道冥焰吐息喷涌而出，烈焰轰鸣燃烧","yws_p4_attack_cast":"巨龙狂暴怒吼，九首齐声咆哮，震耳欲聋","yws_p4_attack_hit":"龙爪撕裂，巨爪划破空气和撕扯的重击","yws_p4_skill2_cast":"无数兵戈刀枪在空中浮现，金属哗啦作响","yws_p4_skill2_hit":"万千兵器暴雨般落下，密集的金属插地和爆裂声","yws_p4_skill3_cast":"九个龙首仰天齐声长啸，啸声叠成巨浪","yws_p4_skill3_hit":"龙啸化作冲击波横扫，狂风呼啸、地面震荡","yws_p4_skill_cast":"巨龙半立而起，前爪高扬，沉重的低吼","yws_p4_skill_hit":"龙爪猛踏地面，大地震裂，巨石崩塌的轰鸣","yws_p5_attack_cast":"巨大的法相手掌凝聚，低沉的能量嗡鸣","yws_p5_attack_hit":"法相巨掌覆压而下，沉重的轰击","yws_p5_skill2_cast":"血月升起，天地骤暗，低沉的轰鸣越来越响","yws_p5_skill2_hit":"血月坠落，巨大的爆炸和漫天血光的轰鸣","yws_p5_skill3_cast":"满殿魂火呼啸着向中心汇聚，旋风般的呼啸","yws_p5_skill3_hit":"万千魂火同时炸开，连续的爆燃声","yws_p5_skill_cast":"百官魂影齐齐叩首，层层叠叠的跪拜声和铜钟回响","yws_p5_skill_hit":"威压如山落下，沉闷的巨响和震荡","yws_trans":"巨大的力量崩裂重组，玉石碎裂、冥风狂啸、低频轰鸣层层推高后轰然爆发"},"bgm":{"fy_01":119.51,"fy_02":119.17,"fy_03":119.75,"mz_01":120.03,"mz_02":120.03,"mz_03":114.31,"yws_01":119.82,"yws_02":120.03,"yws_03":120.03,"yws_04":118.96},"bgmname":{"yws_01":"帝王临朝","yws_02":"七剑出鞘","yws_03":"九首冥龙","yws_04":"不散朝（最燃）","mz_01":"负城而行","mz_02":"负城化山","mz_03":"古城压顶","fy_01":"黑焰焚天","fy_02":"涅槃之火","fy_03":"丹房烈焰"},"bgmin":{"fy_in_01":6.0,"mz_in_01":6.4,"yws_in_01":1.0,"yws_in_02":6.6},"indef":{"fy":"fy_in_01","mz":"mz_in_01","yws":"yws_in_02"},"form":{"yws":["yws_01","yws_02","yws_03","yws_03","yws_04"],"mz":["mz_01","mz_02"],"fy":["fy_01","fy_02"]}};
  // DATA>>
  const VO = D.vo || {}, SFX = new Set(D.sfx || []), BGM = D.bgm || {}, BGMIN = D.bgmin || {};
  const V = '?v=6';   // 12-12 灵潮起换成 c7 主档：mp3 缓存号加一
  // ---------- 兽声（作者 12-12）：殷无赦第三、四形态不说人话 ----------
  //   P3 九首冥蛇放技能 = 蛇嘶，P4 三首冥龙 = 龙吼龙鸣；转 P3 只说「……够了。」就裂成蛇嘶（字幕只出这两个字），转 P4 蛇嘶拔高成龙吼（不出字幕）；P5 照旧说人话。
  //   文件：r657/beast/<键>.mp3（小云雀 12-12，按 /mnt/user-data/outputs/殷无赦兽声_1212/清单.txt 标【合集用】的那条），表 BV = { 键: 秒数 }。
  //   P3 / P4 里会念到的通用喊话（受重击「你们……竟能伤朕到这个地步！」等）改放该形态的受击兽声；狂暴预警 / 狂暴技改放该形态最响的一声（P3 九幽吐息、P4 龙啸）。
  //   原人声文件（r657/vo/）一个没删。回退开关：localStorage.r657_beast_off = '1'、网址带 ?humanvo、或 R657.beast(false) —— 全部回到原来的人声 + 字幕。
  const BV = { yws_t2: 4.00, yws_p3_attack: 1.04, yws_p3_skill: 2.74, yws_p3_skill2: 3.00, yws_p3_skill3: 1.83, yws_p3_hurt: 1.15, yws_t3: 4.41, yws_p4_attack: 1.41, yws_p4_skill: 2.85, yws_p4_skill2: 3.42, yws_p4_skill3: 3.81, ywsm_p4_regrow: 2.80, ywsm_p4_seal: 2.32, ywsm_p4_soul: 2.95, yws_p4_hurt: 1.44 };
  const BTEXT = { yws_t2: '……够了。', yws_t3: '' };   // 转阶段字幕（r651 画）：转 P3 只出「……够了。」，转 P4 不出
  let BON = true; try { if (localStorage.getItem('r657_beast_off') === '1' || /[?&]humanvo\b/.test(location.search)) BON = false; } catch (e) {}
  const ywsForm = () => { try { const u = battle.enemies.find(isYws); return u && window.R651 ? R651.st(u).form : -1; } catch (e) { return -1; } };
  // 人声键 → 兽声键（不换就返回 null）
  function beastKey(key) { if (!BON) return null; if (BV[key]) return key;
    const k0 = key.replace(/_\d+$/, ''); if (BV[k0] && /^ywsm_p4_/.test(k0)) return k0;   // r666 的「断首再生 / 断颈烧住 / 魂首护体」两句随机 → 同一声兽声
    if (/^(yws_hurt\d|ywsm_enrage|ywsm_enrage_warn)$/.test(key)) { const f = ywsForm(); if (f !== 2 && f !== 3) return null; const p = f === 2 ? 'yws_p3_' : 'yws_p4_';
      return /enrage/.test(key) ? (f === 2 ? 'yws_p3_skill' : 'yws_p4_skill3') : p + 'hurt'; }
    return null; }
  // 转阶段台词（r651 的 IX.lines / IX.trans[tk].line）：兽声开着就换成 BTEXT，关了还原
  let BIX = null;
  function beastLines() { try { const IX = window.R651 && R651.ix && R651.ix(); if (!IX || !IX.lines) return;
      if (!BIX) { BIX = {}; for (const k in BTEXT) { const tk = k.slice(4), T = IX.trans && IX.trans[tk]; BIX[tk] = [IX.lines[tk], T ? T.line : undefined]; } }
      for (const k in BTEXT) { const tk = k.slice(4), T = IX.trans && IX.trans[tk], [l0, t0] = BIX[tk];
        IX.lines[tk] = BON ? BTEXT[k] : l0; if (T && t0 !== undefined) T.line = BON ? BTEXT[k] : t0; } } catch (e) {} }
  setInterval(beastLines, 1000);
  const LOG = [];
  const t = () => +(performance.now() / 1000).toFixed(2);
  const log = (k, key) => { LOG.push([k, key, t()]); if (LOG.length > 120) LOG.shift(); };
  const off = () => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; } catch (e) {} return false; };
  const voOff = () => { try { return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return false; } };
  const inB = () => typeof battle !== 'undefined' && battle && battle.enemies;

  // ---------- 字幕：屏幕下方一行，和 r651 转阶段字幕同一个样式；r651 自己在出字幕时不画 ----------
  const SUB = { text: '', who: '', t0: 0, dur: 0 };
  function sub(who, text, dur) { if (!text) return; SUB.who = who; SUB.text = text; SUB.t0 = performance.now() / 1000; SUB.dur = Math.max(1.8, dur || text.length * .26 + 1); }
  // ---------- 首领喊话：一个声道，排队——上一句没念完不截断，念完（按登记的时长，录屏的虚拟时钟也认）再接下一句 ----------
  // 重要台词（开场、转阶段、P5 现身、倒下等）一定念；招式喊话排队超过 1.2 秒就作废（招都打完了再喊不对味），队里同类只留最新一句。
  const KEEP = /^(ywsm_\w+|yws_(cry|kneel|death|t\d|p5_enter)|mz_(cry|turn)|sh_(cry|death)|fenyu_(cry|turn|defeat|reborn|charge_\w+))$/;
  let VA = null, busyTo = 0; const VQ = [];
  const nowS = () => performance.now() / 1000;
  function vo(key, opt) { log('vo', key); const bk = beastKey(key); const v = bk ? 1 : VO[key]; if (!v) return; const it = { key: bk || key, beast: !!bk, opt: opt || {}, t: nowS(), keep: KEEP.test(key) };
    // 12-12 主会话：殷无赦转阶段的声音（转 P3「……够了。」+ 蛇嘶、转 P4 龙吼、转 P2 / P5 台词）插队——正在念的台词 0.2 秒淡出、字幕收掉，
    //   队里排着的也作废（被打断的不再补念），马上放变身声
    if (/^yws_t\d$/.test(key)) { VQ.length = 0; fadeStop(VA, .2); VA = null; busyTo = 0; SUB.text = ''; }
    if (key === 'yws_death') { VQ.length = 0; try { if (VA) VA.pause(); } catch (e) {} busyTo = 0; }   // 12-11：倒下台词插队——人都倒了，上一句招式喊话不必念完，队里的也作废；倒下演出（r651）按这一句的开口时刻对时序
    if (nowS() < busyTo || VQ.length) { if (!it.keep) { for (let i = VQ.length - 1; i >= 0; i--) if (!VQ[i].keep) VQ.splice(i, 1); } VQ.push(it); VQ.sort((a, b) => (b.keep - a.keep) || (a.t - b.t)); return; }
    say0(it); }
  function fadeStop(a, sec) { if (!a) return; try { const v0 = a.volume, t0 = performance.now(), id = setInterval(() => { try { const k = (performance.now() - t0) / 1000 / sec;
        if (k >= 1) { clearInterval(id); a.pause(); a.volume = v0; } else a.volume = Math.max(0, v0 * (1 - k)); } catch (e) { clearInterval(id); } }, 20); } catch (e) {} }
  let curKeep = false;
  const holding = () => VQ.some(x => x.keep) || (curKeep && nowS() < busyTo - .6);   // r651 出招前问一下：重要台词没念完（留最后 0.6 秒给出招起手）就再等等
  function say0(it) { curKeep = it.keep; const v = it.beast ? ['殷无赦', '', BV[it.key]] : VO[it.key]; busyTo = nowS() + (v[2] || 2) + .1; log('vo+', it.key); if (!it.opt.nosub) sub(v[0], v[1], v[2] && v[2] + .6);   // 兽声 v[1] 为空 → 不出字幕
    if (off() || voOff()) return; try { const a = new Audio((it.beast ? 'r657/beast/' : 'r657/vo/') + it.key + '.mp3' + V); a.volume = .98; VA = a; a.play().catch(() => {}); } catch (e) {} duck(v[2] || 2); }
  // 作者 12-10：配乐要听得清 → 殷无赦配乐整体抬到约 -20 LUFS（见下面 YP），首领开口时配乐让 5 dB，念完 0.5 秒回来
  function duck(sec) { try { if (!inB() || typeof AC === 'undefined' || !AC || !AUD.musicGain) return; const g = AUD.musicGain.gain, t0 = AC.currentTime, base = .45;
      g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(base * .56, t0 + .12); g.setValueAtTime(base * .56, t0 + .12 + sec); g.linearRampToValueAtTime(base, t0 + .62 + sec); } catch (e) {} }
  function pumpVo() { if (!VQ.length || nowS() < busyTo) return; while (VQ.length) { const it = VQ.shift(); if (!it.keep && nowS() - it.t > 1.2) continue; say0(it); break; } }
  setInterval(pumpVo, 50);
  // 出战斗 / 换战斗：队清掉，不把上一场的话带过去
  let lastB = null; setInterval(() => { const b = typeof battle !== 'undefined' ? battle : null; if (b !== lastB) { if (lastB && !b) { VQ.length = 0; } lastB = b; } }, 200);
  function sfx(key, delay = 0, vol = .85) { log('sfx', key); if (!SFX.has(key) || off()) return; const go = () => { try { const a = new Audio('r657/sfx/' + key + '.mp3' + V); a.volume = vol; a.play().catch(() => {}); } catch (e) {} }; if (delay > 0) setTimeout(go, delay); else go(); }
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []);
    for (const k in VO) L.push({ group: '万妖塔四～六层首领配音（小云雀 12-10）', name: VO[k][0] + ' ' + VO[k][1].slice(0, 12), desc: VO[k][0] + '：' + VO[k][1], src: 'r657/vo/' + k + '.mp3' });
    for (const k of SFX) L.push({ group: '万妖塔四～六层首领技能音效（小云雀 12-10）', name: k, desc: (D.sdesc || {})[k] || k, src: 'r657/sfx/' + k + '.mp3' });
    for (const k in BV) L.push({ group: '殷无赦 P3 / P4 兽声（小云雀 12-12）', name: k, desc: '殷无赦兽声 ' + k, src: 'r657/beast/' + k + '.mp3' }); } catch (e) {}

  // ---------- 认首领 ----------
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const isMz = u => u && u.side === 'enemy' && (u._r654 || ((u._mk === 'tw_miaozhu' || (u._mkP && u._mkP[0] === 'tw_miaozhu')) && (u.boss || u.name === '负城庙祝')));
  const isFy = u => u && u.side === 'enemy' && u._tw && u._tw.name === '焚羽';
  const whoOf = u => isYws(u) ? 'yws' : isMz(u) ? 'mz' : isFy(u) ? 'fy' : null;
  const whoCfg = u => u && u.side !== 'hero' ? whoOf(Object.assign(Object.create(u), { side: 'enemy' })) : null;   // 开战参数里的敌人还没标 side
  const bossOf = () => { try { return battle.enemies.find(u => whoOf(u)); } catch (e) { return null; } };

  // ---------- 殷无赦 / 庙祝：每帧看逐帧状态 ----------
  const FPS = 24;
  // 殷无赦的招按招名认（Codex 每个形态的动作键不一样：skill / skill1 / breath / stomp…），认不出就按出现顺序排成 skill / skill2 / skill3
  const YNAME = { 冥印镇压: 'attack', 朕言即律: 'skill', 点卯: 'skill2', 退朝: 'skill3', 飞剑直刺: 'attack', 寒月七剑: 'skill', 剑冢: 'skill2', 无赦: 'skill3',
    探首噬咬: 'attack', 九幽吐息: 'skill', 缠魂: 'skill2', 蜕鳞: 'skill3', 俯冲扑咬: 'attack', 裂爪: 'attack', 铁蹄踏朝: 'skill', 万戈齐发: 'skill2', 冥焰齐喷: 'skill3', 九首齐啸: 'skill3',
    法相覆掌: 'attack', 百官叩首: 'skill', 冥朝永夜: 'skill2', 万魂归位: 'skill3' };
  function clipInfo(w, s, clip) { clip = clip || s.clip; try {
      if (w === 'yws') { const F = R651.ix().forms[s.form], cs = F && F.anim && F.anim.clips, c = cs && cs[clip]; if (!c || !c.hit) return null;
        let k = YNAME[c.name]; if (!k) { if (clip === 'attack') k = 'attack'; else { const L = Object.keys(cs).filter(x => cs[x].hit && x !== 'attack'); k = ['skill', 'skill2', 'skill3'][Math.min(2, L.indexOf(clip))]; } }
        return { hit: c.hit, n: c.n, k }; }
      const c = R654.FM[s.form].clips[clip]; return c && c.hit ? { hit: c.hit, n: c.n, k: clip } : null; } catch (e) { return null; } }
  // 普攻不是每次都喊：第一次喊，之后隔两次喊一次
  const atkSay = u => { u._r657a = (u._r657a || 0) + 1; return u._r657a % 3 === 1; };
  const vkey = (w, form, k) => w === 'yws' ? 'yws_p' + (form + 1) + '_' + k : (form ? 'sh_' : 'mz_') + k;
  function watch(u, w) {
    const s = w === 'yws' ? (window.R651 && R651.st(u)) : (window.R654 && R654.st(u)); if (!s) return;
    const m = u._r657 || (u._r657 = { clip: 'idle', t0: 0, hit: false, form: s.form, trans: false, dead: false, cry: false });
    // 转阶段
    if (s.trans && !m.trans) { m.trans = true; const fi = w === 'yws' ? s.trans.fi : 0; if (w === 'yws') { vo('yws_t' + (fi + 1), { nosub: true }); sfx('yws_trans', 0, .95); music(w, fi + 1); }   /* 变身一开始（蓄势）就换下一形态的曲子 */ else { vo('mz_turn'); sfx('mz_trans', 0, .95); } }
    if (!s.trans && m.trans) { m.trans = false; if (w === 'yws' && s.form === 4) setTimeout(() => vo('yws_p5_enter'), 500); else if (w === 'mz' && s.form === 1) setTimeout(() => vo('sh_cry'), 500); }
    if (s.form !== m.form) { m.form = s.form; music(w, s.form); }
    // 出招 / 命中帧
    const ci = s.clip !== 'idle' && s.clip !== 'hit' && s.clip !== 'death' ? clipInfo(w, s) : null;
    if (ci && (s.clip !== m.clip || s.t0 !== m.t0)) { m.clip = s.clip; m.t0 = s.t0; m.hit = false; m.k = ci.k;
      const k = vkey(w, s.form, ci.k); if (ci.k !== 'attack' || atkSay(u)) vo(k); sfx(k + '_cast'); }
    if (!m.hit && m.k && s.clip === m.clip && s.t0 === m.t0 && ci) {
      if (Math.floor((performance.now() / 1000 - s.t0) * FPS + 1e-6) >= ci.hit - 1) { m.hit = true; sfx(vkey(w, s.form, m.k) + '_hit', 0, .95); } }
    // 倒下
    if (!u.alive && !m.dead) { m.dead = true; vo(w === 'yws' ? 'yws_death' : 'sh_death', { nosub: w === 'yws' && s.form === 4 }); }
  }
  // 殷无赦还没逐帧的形态：AI 走 enemyAoE「幽冥朝令」/ 单体 fx3_burst_violet——按这一形态的三招轮着喊
  const ywsStatic = u => { try { const s = R651.st(u), F = R651.ix().forms[s.form]; return !(F && F.anim) ? s.form : -1; } catch (e) { return -1; } };
  if (typeof enemyAoE === 'function') enemyAoE = (o => function (e) { try { if (isYws(e)) { const f = ywsStatic(e); if (f >= 0) { e._r657s = (e._r657s || 0) + 1; const k = 'yws_p' + (f + 1) + '_' + ['skill', 'skill2', 'skill3'][(e._r657s - 1) % 3]; vo(k); sfx(k + '_cast'); sfx(k + '_hit', 650, .95); } } } catch (er) {} return o.apply(this, arguments); })(enemyAoE);
  if (typeof fx === 'function') fx = (o => function (name) { try { if (name === 'fx3_burst_violet' && inB() && battle.state !== 'yws') { const u = battle.enemies.find(isYws); if (u && u.alive) { const f = ywsStatic(u); if (f >= 0 && !(u._r657f && performance.now() - u._r657f < 900)) { u._r657f = performance.now(); const k = 'yws_p' + (f + 1) + '_attack'; if (atkSay(u)) vo(k); sfx(k + '_hit', 0, .95); } } } } catch (er) {} return o.apply(this, arguments); })(fx);

  // ---------- 殷无赦受重击（一下掉 6% 血以上，20 秒内只说一次，每句只说一次）----------
  if (typeof applyDamage === 'function') applyDamage = (o => function (tg, d) { let r; const kk = (isYws(tg) || isMz(tg)) && tg.alive && d >= tg.hp ? tg.key : null;   // 殷无赦、庙祝借的是兵甲的 key：致命一击时先换掉，免得 r481 把「兵甲倒下」的叫声也放出来，盖住他的倒下台词
    if (kk) { tg.key = '__yws_die'; try { r = o.apply(this, arguments); } finally { tg.key = kk; } } else r = o.apply(this, arguments);
    try { if (isYws(tg) && tg.alive && d >= tg.maxhp * .06) { const s = R651.st(tg), n = performance.now();
        // 兽声开着：P3 / P4 受重击放该形态的受击兽声（不是人话，可以重复，仍是 20 秒内最多一次）
        const bh = BON && (s.form === 2 || s.form === 3) ? (s.form === 2 ? 'yws_p3_hurt' : 'yws_p4_hurt') : null;
        const k = bh || (s.form <= 1 ? 'yws_hurt1' : s.form <= 3 ? 'yws_hurt2' : null);
        if (k && !s.trans && (bh || !(tg._r657h || {})[k]) && !(tg._r657ht && n - tg._r657ht < 20000)) { (tg._r657h || (tg._r657h = {}))[k] = 1; tg._r657ht = n; setTimeout(() => vo(k), 250); } } } catch (e) {} return r; })(applyDamage);

  // ---------- 焚羽（r429 AI，走 R370_H）----------
  const RH = window.R370_H;
  const FYMV = { 黑火羽刃: 'heihuoyuren', 黑焰: 'heiyan', 涅槃之火: 'niepan', 扑击: 'puji' };
  if (RH) {
    if (RH.strike) RH.strike = (o => function (e, b, P, name) { try { if (isFy(e)) { const mv = FYMV[name]; if (mv) { if (mv !== 'heihuoyuren' || atkSay(e)) vo('fenyu_' + mv); sfx('fy_' + mv + '_cast'); sfx('fy_' + mv + '_hit', 360, .95); } else sfx('fy_puji_hit', 360, .8); } } catch (er) {} return o.apply(this, arguments); })(RH.strike);
    if (RH.aoe) RH.aoe = (o => function (e, b, name) { try { if (isFy(e) && FYMV[name]) { const mv = FYMV[name]; vo('fenyu_' + mv); sfx('fy_' + mv + '_cast'); sfx('fy_' + mv + '_hit', 750, 1); } } catch (er) {} return o.apply(this, arguments); })(RH.aoe);
    if (RH.charge) RH.charge = (o => function (e, text) { try { if (isFy(e)) { const m = /「(.+?)」/.exec(text || ''); if (m && m[1] === '黑焰') vo('fenyu_charge_heiyan'); else if (m && m[1] === '涅槃之火') vo('fenyu_charge_niepan'); } } catch (er) {} return o.apply(this, arguments); })(RH.charge);
  }
  if (typeof floatText === 'function') floatText = (o => function (x, y, text) { try { if (inB() && /^涅槃 \+/.test(text || '') && battle.enemies.some(isFy)) setTimeout(() => vo('fenyu_reborn'), 300); } catch (e) {} return o.apply(this, arguments); })(floatText);
  function watchFy(u) { const m = u._r657 || (u._r657 = { ph2: !!u._ph2, dead: false });
    if (u._ph2 && !m.ph2) { m.ph2 = true; vo('fenyu_turn', { nosub: true }); sfx('fy_turn', 0, .95); music('fy', 1); }   // 换形态那两句 r429 自己飘在头顶
    if (!u.alive && !m.dead) { m.dead = true; vo('fenyu_defeat'); } }

  // ---------- 字幕高度：游戏自带的五行提示条（r382，屏幕下方 y 598–640，亮 6.5 秒）亮着时，字幕整行抬到提示条上面，提示一消再慢慢落回 ----------
  const SY = { y: 0, t: 0 };
  function subY() { const base = H - 112, n = performance.now() / 1000; let tip = false;
    try { const w = battle && battle._wxTip; tip = !!(w && (performance.now() - w.t0) / 1000 < 6.6); } catch (e) {}
    const want = tip ? 598 - 34 : base; if (!SY.y || n - SY.t > .5) SY.y = want; else SY.y += (want - SY.y) * Math.min(1, (n - SY.t) * 10); SY.t = n; return SY.y; }
  window.R657_SUBY = subY;   // r651 转阶段 / 倒下字幕也用这个高度
  // ---------- 每帧：看状态 + 画字幕 ----------
  if (typeof drawBattle === 'function') drawBattle = (orig => function () { const r = orig.apply(this, arguments);
    try { if (!inB()) return r; for (const u of battle.enemies) { const w = whoOf(u); if (w === 'fy') watchFy(u); else if (w) watch(u, w); }
      const n = performance.now() / 1000, el = n - SUB.t0;
      if (SUB.text && el < SUB.dur) { const u = battle.enemies.find(isYws), s = u && window.R651 && R651.st(u);
        const r651sub = s && (s.trans || (!u.alive && s.form === 4));   // r651 自己在画转阶段 / 真身倒下的字幕
        if (!r651sub) { const a = Math.max(0, Math.min(1, el * 4, (SUB.dur - el) * 3)); ctx.save(); ctx.globalAlpha = a; ctx.font = `600 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          textOutline(SUB.who + '：' + SUB.text, W / 2, subY(), '#f3e2ff', '#140620', 6); ctx.restore(); } } } catch (e) {}
    return r; })(drawBattle);

  // ---------- 配乐：注册进配乐库，开打换成首领战曲，换形态换曲 ----------
  const G = '万妖塔四～六层首领战（小云雀 12-10）';
  const WHO = { yws: '殷无赦', mz: '负城庙祝', fy: '焚羽' };
  const lib = window.BGM_LIB && BGM_LIB.tracks;
  if (lib) { if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.splice(Math.max(0, BGM_LIB.groups.indexOf('戊 · 战斗')), 0, G);
    let i = 0; for (const k in BGM) { const w = k.split('_')[0]; lib['lib_r657_' + k] = { no: '首' + String(++i).padStart(2, '0'), name: WHO[w] + ' · ' + ((D.bgmname || {})[k] || k), group: G, kind: 'bgm', file: 'r657/bgm/' + k + '.mp3', vol: .75, desc: '小云雀 Seed Audio 1.5 · ' + WHO[w] + '首领战 · ' + ((D.bgmname || {})[k] || k), dur: BGM[k] }; }
    for (const k in BGMIN) { const w = k.split('_')[0]; lib['lib_r657_' + k] = { no: '登' + k.split('_')[2], name: WHO[w] + ' · 出场 第' + k.split('_')[2] + '版', group: G, kind: 'bgm', file: 'r657/bgm/' + k + '.mp3', vol: .8, desc: '小云雀 Seed Audio 1.5 · ' + WHO[w] + '出场曲（爆发点 ' + BGMIN[k] + ' 秒）', dur: 40 }; } }
  // 作者 12-10 重排殷无赦配乐（原来的 yws_01–04 留在库里作备选）：P1 平时的普通战斗曲；P5 游戏的首领战曲（剑风疾·对决）；
  //   P2–P4 从配乐库挑三首递进：P2 冷冽剑意「雪阵」、P3 诡谲压迫「诡夜沉鼓」、P4 狂暴激烈「破阵·史诗」（一到五层首领都没用过）。
  //   音量按响度测过（ebur128）统一到游戏里约 -20 LUFS（原来同一套音量下只有约 -25，比喊话低 8 dB，听不清）。
  const YP = { yp1: [() => (window.BGM29 && BGM29.T && BGM29.T.battle) || 'bgm_battle_kuaida', 1.3, 'P1 · 普通战斗曲'], yp2: ['lib_m23', .9, 'P2 · 雪阵（冷冽剑意）'], yp3: ['lib_m24', .8, 'P3 · 诡夜沉鼓（诡谲压迫）'], yp4: ['lib_m18', .76, 'P4 · 破阵·史诗（狂暴）'], yp5: ['lib_nk2', .96, 'P5 · 首领战曲（剑风疾·对决）'] };
  const LUFS = { bgm_battle_kuaida: -16.4, lib_nk2: -12.7, lib_m23: -12.2, lib_m24: -11.1, lib_m18: -10.7 };
  function ypReg() { try { const L = window.BGM_LIB && BGM_LIB.tracks; if (!L) return; for (const k in YP) { let [src, vol, nm] = YP[k]; src = typeof src === 'function' ? src() : src; const o = L[src]; if (!o || !o.file) continue;
        if (LUFS[src] == null) vol = Math.min(1.4, Math.pow(10, (-20 + 12) / 20) / .45);   // 作者在曲库里另换了战斗 / 首领战曲：没测过响度，按库里音量的平均水平抬
        L['lib_r657_' + k] = Object.assign({}, o, { no: '首' + k.toUpperCase(), name: '殷无赦 · ' + nm, group: G, vol, desc: '殷无赦 ' + nm + ' ← ' + (o.name || src) + '（同一文件，音量抬到约 -20 LUFS）' }); BGM[k] = o.dur || 120; } } catch (e) {} }
  // 作者 12-12 改回：P5 用不散朝（最燃）——12-10 重排时换成了通用首领曲 lib_nk2（yp5，留着作备选），作者说「声音远不如从前那版」。
  //   yws_04 响度 -14.1 LUFS，曲库默认音量 .75 只有约 -21；抬到 1.13 → 游戏里约 -20 LUFS，和其他形态一样响。
  const Y4VOL = 1.13;
  function y4Vol() { try { const o = window.BGM_LIB && BGM_LIB.tracks && BGM_LIB.tracks.lib_r657_yws_04; if (o) { o.vol = Y4VOL; o.name = '殷无赦 · P5 · 不散朝（最燃）'; } } catch (e) {} }
  ypReg(); y4Vol(); setTimeout(() => { ypReg(); y4Vol(); }, 3000);
  // R739（12-13 作者看紫装全程：「P5 应该放首领战斗音乐，放的不对」）：P5 改回游戏的通用首领战曲《剑风疾·对决》（yp5 = lib_nk2，作者 12-13 指定，不跟配乐设置里换过的首领战曲走），
  //   不散朝 yws_04 留在库里作备选（要换回：D.form.yws[4] = 'yws_04'，或页面里 window.R739_P5BGM = 'yws_04'）。
  D.form.yws = ['yp1', 'yp2', 'yp3', 'yp4', window.R739_P5BGM || 'yp5'];
  // 形态 → 曲：D.form[w] = [形态0 的曲, 形态1 的曲, …]
  const curTrack = {};
  function music(w, form) { try { if (w === 'yws') ypReg(); const L = (D.form || {})[w]; if (!L || !window.BGM29 || !inB()) return; const k = L[Math.min(form, L.length - 1)]; if (k === 'yp5' && !BGM[k] && curTrack.k !== k && typeof playBgm === 'function') { curTrack.k = k; log('bgm', 'bgm_boss'); playBgm('bgm_boss', true); return; }   /* R739：首领战曲不在曲库（BGM29 自带曲）→ 走游戏自己的首领战曲 */
      if (!k || !BGM[k] || curTrack.k === k) return; curTrack.k = k; log('bgm', k); BGM29.audition('lib_r657_' + k); } catch (e) {} }
  // 出场曲：爆发点前 1 秒起放，首领开口那一刻正好炸
  const INN = { on: false };
  { const prev = window.R428_HOLD; window.R428_HOLD = () => (prev ? prev() : false) || (INN.on && !inB()); }
  function entrance(w) { try { const k = (D.indef || {})[w]; if (!k || BGMIN[k] == null || !window.BGM29 || off()) return; INN.on = true; log('bgm', k); const at = Math.max(0, BGMIN[k] - 1); BGM29.play('lib_r657_' + k, { at, fin: .2, fout: .8 });
      let n = 0; const id = setInterval(() => { try { const a = AUD.bgm && AUD.bgm.a; if (++n > 60 || AUD.bgmName !== 'lib_r657_' + k) return clearInterval(id); if (a && a.readyState >= 1) { if (a.currentTime < at - .6) a.currentTime = at; clearInterval(id); } } catch (e) { clearInterval(id); } }, 100); } catch (e) {} }
  setInterval(() => { if (INN.on && inB()) INN.on = false; }, 500);
  // 开战前的对白：殷无赦「跪下。」、焚羽「……又是来拔羽毛的？」——配音 + 出场曲
  let cryAt = 0;
  if (typeof say === 'function') say = (o => function (who, text) { try { const n = String(text || '').replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, '');
      if (who === '殷无赦' && n === '跪下') { vo('yws_kneel', { nosub: true }); entrance('yws'); cryAt = performance.now(); }
      else if (who === '焚羽' && n.startsWith('又是来拔羽毛的')) vo('fenyu_cry', { nosub: true }); }   /* 四层这句在打赢后的故事开头（开战时首领战曲那边会喊），只配音不放出场曲 */ catch (e) {} return o.apply(this, arguments); })(say);
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) { const r = orig.apply(this, arguments);
    try { const e = (cfg && cfg.enemies || []).find(u => whoCfg(u)); const w = whoCfg(e);
      if (w) { curTrack.k = null; const pre = performance.now() - cryAt < 15000; setTimeout(() => { try { if (!inB()) return;
          // 开战前已经放过出场曲（对白那一下）：直接换首领战曲；没有（五层、首领测试）：开战先放出场曲的爆发段，十来秒后接首领战曲
          const ik = (D.indef || {})[w]; if (pre || w === 'yws' || !ik || BGMIN[ik] == null || !window.BGM29) music(w, 0);
          else { curTrack.k = ik; log('bgm', ik); const at = Math.max(0, BGMIN[ik] - 1); BGM29.play('lib_r657_' + ik, { at, fin: .2, fout: 1 }); const b0 = battle;
            setTimeout(() => { try { if (inB() && battle === b0 && curTrack.k === ik) { const u = bossOf(); const f = u ? (isFy(u) ? (u._ph2 ? 1 : 0) : (u._r657 ? u._r657.form : 0)) : 0; music(w, f); } } catch (er) {} }, Math.max(6, Math.min(16, (40 - at) - 2)) * 1000); }
          const k = { yws: 'yws_cry', mz: 'mz_cry', fy: 'fenyu_cry' }[w]; setTimeout(() => vo(k), 700); } catch (er) {} }, 40); } } catch (e) {}
    return r; })(startBattle);

  window.R657 = { D, LOG, vo, sfx, music, entrance, SUB, VQ, holding, busy: () => nowS() < busyTo || VQ.length > 0, BV, beastKey,
    beast: on => { if (on != null) { BON = !!on; beastLines(); } return BON; } };   // R657.beast(false) 回到人声
})();
