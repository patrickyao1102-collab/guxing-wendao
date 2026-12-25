// ================= R666 · 殷无赦（六层首领）P1「托玺」/ P2「持剑」新玩法（作者 12-10 定，只进测试版）=================
// 不改 r651_yws.js 本体：通过 window.R651.st(u)（形态 / 动作状态）和外层包装 enemyAct / doHeroAction / applyDamage / updateBattle / drawUnit / drawFx 实现。
// 总则：托玺 / 持剑是同级两种架势，开战随机进其一；期间首领血量锁在 60%（不往下掉）。P3 九首冥蛇才是真转阶段（解除锁血，走 r651 原有 t2 变身）。
//   全是隐藏机制，不做任何教学提示（头顶灵潮条、头上悬剑、受击飘字之外不出说明）。
// 托玺：灵潮条挂在首领头顶，按首领 ATB 推进（约 3 次行动涨满），满了回满血；85%–95% 金色窗口里用「控制 / 单体重击」打它 = 打断（玺碎、清零、硬直一回合）；
//   窗口外打 = 灵潮反冲（全队各扣最大血 35%）；连续 3 次打断 → 暴怒，全队血设为 20 → 走 r651 t1 变身进持剑。
//   12-12 作者定灵潮最终机制（见常量 CRASH 上方说明）：有效窗口 80%–99%；越早打断越接近团灭（≤20% 100% → 95% 后 10%）、80% 前不算数且可能招来全团禁仙术；窗口内计次数 + 玺碎；涨满 = 回满血 + 90% 全屏大浪；画面走 r722_tide.js。
// 持剑（12-10 作者改过两次，按最新版）：进入第一回合全队禁疗（复活也无效，禁疗期间倒下本场不能再起）。七把剑悬在我方头顶：
//   第 1 把：先亮、对准一人（偏向血少的），首领第一次行动剑落（最大血 60%：20 血必死，防御 / 护命 / 护盾能挡），落下就没了（不计数）。
//   第 2–6 把：首领每 2 次行动下一道口谕（谜面台词 + 点亮一把剑），类型从 单体 / 群攻 / 控制 / 增益 / 五行相克 随机不重复；
//     到首领下一次行动之前我方任意一人用对类型 → 剑被「镇住」，留在空中变暗金；没用对 → 剑落砸一人（最大血 35%）+ 首领回 5%，剑没了。
//     五行相克：点卯召出一个带五行的阴兵（暂借冰甲残兵），用克它的五行打它才算对。
//   第 7 把「无赦」：点亮后对准当前血最少的人，首领下一次行动必落、致命；只有防御 / 护命能挡 → 挡住就镇住留空，没挡住剑没了。
//   2–7 处理完，首领放「七剑归一」，吸收场上镇住的剑数 N（MERGE 表）：N≤2 失败 → 收剑回托玺、灵潮重来（退回 P1）；
//     N=3/4/5 → 进 P3，全队扣最大血 30% / 50% / 80%，P2→P3 变身再固定扣 10%；N≥6 → 全队团灭（都必中：无视防御、护命挡不住）。
// 秘传「护命」：叶孤星 / 云霆 / 林雪都能用（测试版直接给；正式获得途径以后做传功长老传授）：给一名队友挂 3 回合（他自己的回合），受致命伤留 1 血，触发一次消失；不算治疗，禁疗挡不住。
// 台词：表 LINES（id = ywsm_xxx），走 r657 字幕；r657 的 DATA 里有这个 id（配音生成后 gen.py 会登记）就用 R657.vo 播 mp3，没有就只出字幕（不发请求，没有 404）。
// 占位（等 Codex R665）：灵潮条 / 玉玺（金色方块）/ 悬剑（drawSword 代码画）/ 剑落光 / 阴兵（借冰甲残兵）/ 护命金环 —— 见文末 ART 注释。
// 开关（录屏助手要按血量分段录 r651 原版）：网址带 ?r666off 或页面里 window.R666_OFF = true → 完全不干预（载入时关就整份不挂；战斗中途关，下一帧起这场也撒手）。
(function () {
  const OFF = () => { try { return !!window.R666_OFF || /[?&]r666off\b/.test(location.search); } catch (e) { return false; } };
  if (OFF() || window.R666 || typeof enemyAct !== 'function' || typeof doHeroAction !== 'function') return;

  // ---------- 常量（作者以后可能要调）----------
  const LOCK = .6;                 // P1/P2 锁血线
  const TIDE_ACTS = 3;             // （旧）灵潮涨满 ≈ 首领几次行动——R738 起不用，改按战斗秒数（TIDE_SEC）
  // R738（作者 12-13 准）：灵潮按「真实战斗时间」涨，不再按首领行动——原来身法越快的队伍（好装备）P1 / P2 反而越长。
  //   战斗时间 = 战斗在跑（行动条在走 / 有人在出手）的秒数；对话、系统面板、暂停、我方选招菜单都不算（M.clk）。
  //   两段涨法：窗口前（< WIN[0] = 80%）慢涨，TIDE_PRE 秒涨满一整条（单靠时间约 0.8 × TIDE_PRE 秒进窗口）；进窗口后按 TIDE_SEC 秒一整条的速度涨（80%→100% 约 0.2 × TIDE_SEC 秒，打断反应时间固定）。
  //   我方在 P1 打敌人（首领 + 他的阴兵）的伤害把灵潮往上推：累计打出首领最大血 TIDE_DMG 倍 = 灵潮 +100%，但伤害只推到 TIDE_DMG_CAP（= 窗口起点）为止，
  //   窗口里只按时间走，不会被一下推过去打满成大浪——输出越强，窗口来得越快，P1 越短；窗口长短对谁都一样。
  const TIDE_PRE = 200, TIDE_SEC = 90, TIDE_DMG = .08, TIDE_DMG_CAP = .8;
  const BREATH = 3;                // R738：P2 开场（暴怒全队 20 血 + 禁疗）之后首领主轨 / 副轨都停 BREATH 秒战斗时间，给我方喘口气
  const WIN = [.8, .99];           // 有效打断窗口（作者 12-12 最终：80%–99%；原 85%–95%）
  const BACKLASH = .35;            // （旧）灵潮反冲：R722 灵潮崩散美术没加载时的后备伤害
  // 作者 12-12 灵潮机制（最终版，R722 接「灵潮崩散」A 段）：灵潮条一直涨；用控制 / 单体重击打断 → 潮水从天而降砸全队，越早打断越接近团灭（伤害按灵潮值阶梯下降，中间线性）：
  //   ≤20% 100% 最大血 → 50% 时 85% → 70% 时 60% → 80%–90% 30% → 95% 以后 10%（CRASH.curve）；
  //   80% 以前打断：不算数，且越早越可能让殷无赦下一手放全团「圣旨·禁仙术」（r689 大圣旨；0% 时 100% → 80% 时 30%）；
  //   80%–99% 打断（WIN）：记一次有效打断（同时玉玺碎 = R722 B 段 + 硬直），连续 3 次 → 暴怒转 P2；窗口内不放禁仙术；
  //   不打断、涨满 100%：殷无赦回满血 + 一次扣 90% 最大血的全屏大浪（最大的 A 段）。打断 / 涨满后灵潮清零重涨。
  //   潮水规模 / 亮度跟伤害走（pow = 伤害，涨满另加 boost）。开场第一手固定一次全团禁仙术（r689）。
  //   测试 / 录制开关：R666.KEEP1（或 window.R666_KEEP1 = true）→ 潮水最多打到 1 血；R666.TIDE_MUL → 灵潮涨速倍数（默认 1）。
  const CRASH = { curve: [[0, 1], [.2, 1], [.5, .85], [.7, .6], [.8, .3], [.9, .3], [.95, .1], [1, .1]], full: .9, fullBoost: .35, dz: [1, .3] };
  function crashDmg(tv) { tv = Math.max(0, Math.min(1, tv)); const E = CRASH.curve;
    for (let i = 1; i < E.length; i++) if (tv <= E[i][0]) { const k = (tv - E[i - 1][0]) / Math.max(1e-6, E[i][0] - E[i - 1][0]); return E[i - 1][1] + (E[i][1] - E[i - 1][1]) * k; }
    return E[E.length - 1][1]; }
  const keep1 = () => !!((typeof R666 !== 'undefined' && R666.KEEP1) || window.R666_KEEP1);
  // 潮水砸全队：有 R722 素材走 R722T.crash（每人被砸中那一刻扣血），没有就照旧粒子 + 抖屏立刻扣
  function tideCrash(b, M, d, o = {}) { const T = window.R722T, go = o.go || (P => { if (B() !== b || !P.alive) return; let x = P.maxhp * d; if (keep1()) x = Math.min(x, P.hp - 1); if (x > 0) hitHero(P, x, { hm: true }); });
    LOG.push(['crash', o.why || '', +d.toFixed(3)]);
    if (T && !T.OFF() && T.crash({ pow: o.pow != null ? o.pow : d, boost: o.boost || 0, body: !!o.body, onHit: P => go(P) })) return;
    S.shake = 14; try { S.flash = .4; S.flashColor = '#ffd080'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#ffe08a', '#ff9a5a'], 36); go(P); } }
  const INT_RAGE = 3;              // 连续打断几次暴怒
  const RAGE_HP = 20;              // 暴怒后全队血量
  const SW1_DMG = .6;              // 第一剑：最大血比例（20 血必死，满血扛得住）
  const FALL_DMG = .35;            // 口谕剑落：最大血比例
  const FALL_HEAL = .05;           // 口谕剑落：首领回血
  const ORACLE_EVERY = 2;          // 每几次行动一道口谕
  // 七剑归一：镇住剑数 N → 结果。fail = 收剑回托玺；pct = 全队扣最大血比例（必中）。TRANS_EXTRA = 变身本身固定额外扣
  const MERGE = [{ max: 2, fail: true }, { max: 3, pct: .3 }, { max: 4, pct: .5 }, { max: 5, pct: .8 }, { max: 99, pct: 1, wipe: true }];   // 作者 12-10 新定（覆盖「≥5 把 1 血」）：0–2 把回 P1、3 把 30%、4 把 50%、5 把 80%（再加变身 10%）、6–7 把团灭；必中、护命挡不住
  const TRANS_EXTRA = .1;
  const HM_TURNS = 3, HM_COST = 20;
  // 狂暴（作者 12-10，照霁月）：P3–P5 最多 ENRAGE 秒，从进入 P3（七剑归一结算、解锁血）那一刻起按真实时间计（12-10 实测后改：原为整场从首领第一次行动起，P2 一段就吃掉约 405 秒）；
  //   最后 ENRAGE_WARN 秒画面边缘泛暗红 + 预警台词 + 软狂暴；到时「帝君敕·万魂归朝」我方全灭
  // P1+P2 防拖延（12-10）：从首领第一次行动起满 PRE_CAP 秒还没进 P3 → 首领下一次行动直接收剑进 P3，进之前全队扣 PRE_PEN 最大血（必中）。
  //   理由：P1 灵潮反冲有误判（实测 39 次反冲 37 次是误判），可能永远打不进 P2；P1/P2 锁血 + 不计狂暴后若没有上限，战斗会无限拖下去
  const ENRAGE = 600, ENRAGE_WARN = 60, PRE_CAP = 720, PRE_PEN = .3;
  // 作者 12-12：防拖延只在测试时开——首领测试面板进的战斗（battle._r640）、宣传录制（R721）、网址带 ?ywstest / ?bosstest、或 window.R666_PRECAP = true；
  //   正常玩家进六层打殷无赦时关掉（机制走不对就永远进不了 P3）。P3–P5 的狂暴时限（ENRAGE）不受影响。验证时可设 R666.PRE_CAP_T = 秒数 临时调短（不设 = PRE_CAP）。
  const preCapOn = b => { try { if (window.R666_PRECAP != null) return !!window.R666_PRECAP; if (b && (b._r640 || b._r721)) return true; if (window.R721 && R721.on) return true;
      return /[?&](ywstest|bosstest)\b/.test(location.search); } catch (e) { return false; } };
  const SOFT_SPD = 3, SOFT_ATK = 3;   // 软狂暴（最后 ENRAGE_WARN 秒）：首领速度、攻击 ×3（= +200%）
  const P2_NAME = '御驾·亲征';        // 作者 12-10：P2 显示名（内部 id 仍是 p2；r651/index.json 里原名「拔剑·御剑」，运行时改）
  const TYPES = ['dan', 'qun', 'kong', 'zeng', 'wx'];
  const TYPE_N = { dan: '单体', qun: '群攻', kong: '控制', zeng: '增益', wx: '五行相克' };

  // ---------- 台词表（帝王口吻；谜面不直说类型）----------
  const LINES = {
    // 口谕谜面：单体
    ywsm_q_dan_1: '朕只问一人。谁敢独自上前，与朕对这一剑？',
    ywsm_q_dan_2: '千军不必，一剑足矣——朕倒要看看，谁的剑最准。',
    ywsm_q_dan_3: '众口嘈嘈，朕不爱听。站出来一个，单对朕说。',
    ywsm_q_dan_4: '这把剑只认一柄敢直指一人的剑。',
    ywsm_q_dan_5: '一人一剑，一问一答。朕的规矩，向来如此。',
    // 群攻
    ywsm_q_qun_1: '满殿皆是罪臣——你们打算一个一个审么？',
    ywsm_q_qun_2: '朕要看的是满堂齐动，不是谁一人逞能。',
    ywsm_q_qun_3: '让朕听听，整座殿一齐响起来是什么声音。',
    ywsm_q_qun_4: '一叶障目者，见不得满林。把整片林子都给朕劈开。',
    ywsm_q_qun_5: '朕面前从无孤臣。要答，便连满殿一起答。',
    // 控制
    ywsm_q_kong_1: '朕坐了八百年，从无人敢叫朕停下。你们，敢么？',
    ywsm_q_kong_2: '定住朕。哪怕一息，这把剑便认你。',
    ywsm_q_kong_3: '封朕的手，锁朕的脚——做得到，剑便不落。',
    ywsm_q_kong_4: '朕的时辰，你们也想拿去？那便试试，让它停一停。',
    ywsm_q_kong_5: '锁龙者方可免死。锁得住朕么？',
    // 增益
    ywsm_q_zeng_1: '打朕之前，先顾好你们自己的命。',
    ywsm_q_zeng_2: '孤军必死。朕倒想看看，你们肯不肯互相扶一把。',
    ywsm_q_zeng_3: '朕不看你们出剑，朕看你们护着谁。',
    ywsm_q_zeng_4: '刀剑朕看腻了。给朕看看你们的同袍之义。',
    ywsm_q_zeng_5: '强己者，剑不能加身。添一分力，再来见朕。',
    // 五行相克（同时点卯召阴兵）
    ywsm_q_wx_1: '点卯——来人！这一个，你们认得出它是什么做的么？',
    ywsm_q_wx_2: '阴兵听宣。天地之间，一物降一物——找出来。',
    ywsm_q_wx_3: '朕赐你们一个对手。认错了它的根，剑便落下。',
    ywsm_q_wx_4: '此兵生于何处，便死于何处之敌。去吧。',
    ywsm_q_wx_5: '点卯不到者斩——它到了。你们，可答得上来？',
    // 托玺
    ywsm_tide_1: '灵潮，起。', ywsm_tide_2: '玺在朕手，朕便不死。',
    ywsm_break_1: '……玺裂了？好大的胆子。', ywsm_break_2: '谁准你们——碰朕的玉玺！',
    ywsm_early_1: '急什么？灵潮未满，便敢伸手？', ywsm_early_2: '不到时辰便动手——这就是代价。',
    // 作者 12-12：极早打断（<40%）专用（配音待录：小云雀，键 ywsm_vearly_1/2；没登记前只出字幕）
    ywsm_vearly_1: '灵潮方起，便敢犯驾？那就一起沉下去。', ywsm_vearly_2: '朕的潮还没起，你们的命倒先到头了。',
    ywsm_full_1: '灵潮已满。方才种种，一笔勾销。', ywsm_full_2: '看见了么？朕的朝，伤不得。',
    ywsm_rage_1: '朕的玺……你们也配碰？', ywsm_rage_2: '三次……三次！今日便叫你们知道，何为天子一怒！',
    // 持剑
    ywsm_sw1_1: '先斩一人，以儆效尤。', ywsm_sw1_2: '抬头看——这一剑，是谁的？',
    ywsm_lock_1: '……答对了。这一剑，暂且悬着。', ywsm_lock_2: '算你们识得朕意。剑，留在天上。',
    ywsm_fall_1: '答不上来？那便拿命来抵。', ywsm_fall_2: '朕的口谕，没人敢不听。',
    ywsm_ws_1: '最后一剑，名曰无赦。', ywsm_ws_2: '朕从不赦人。今日也不。',
    ywsm_wsblk_1: '挡住了？……好，这一剑朕记下了。', ywsm_wsblk_2: '无赦之剑，竟也落不下来。',
    // 七剑归一
    ywsm_mfail_1: '剑……散了。也罢，朕换个法子审你们。', ywsm_mfail_2: '剑不成阵，那便回朝堂上来。',
    ywsm_mok_1: '七剑归一——此剑，便是朕八百年的冥光！', ywsm_mok_2: '剑都还在？好——连同这具人身，一并还给九幽。',
    ywsm_mwipe_1: '满天之剑，尽归朕手。你们，连灰都不必留。', ywsm_mwipe_2: '七剑归一，无一人可站——退朝。',
    // 御驾亲征暗示（第 3 道口谕后说一次；12-10 已配音，r657 登记，候选见 r678 声音测试）
    ywsm_hint7: '七剑，皆是朕所赐。你们镇得住几把，到头来，便要还朕几分。',
    // P1+P2 超时强进 P3（12-10 作者改短；配音由原录音剪掉中段，「跪」约在 2.95 秒，preCap 按它对齐扣血）
    ywsm_precap: '朕没工夫陪你们耗——都给朕跪下！',
    ywsm_back_1: '收剑。玉玺——起。', ywsm_back_2: '朕重新坐回去，你们再跪一次。',
    // 狂暴
    ywsm_enrage_warn: '时辰将尽。朕的朝，不等迟到的人。',
    ywsm_enrage: '帝君有旨——万魂归朝。',
    // P4 九首冥龙（r666b）
    ywsm_p4_regrow_1: '斩一颗，生两颗——你们斩得完么？', ywsm_p4_regrow_2: '朕的头，比你们的命多。',
    ywsm_p4_seal_1: '……烧住了？好狠的手。', ywsm_p4_seal_2: '这一颈，竟长不回来了。',
    ywsm_p4_soul_1: '魂火未熄，朕便不伤。', ywsm_p4_soul_2: '魂首在，朕的血就流不干。',
    // P5 不散朝（r666b）
    ywsm_p5_bow_1: '跪着的，朕记下了。下一道旨，便是斩。', ywsm_p5_bow_2: '既已跪下，就别再站起来了。',
    ywsm_p5_night_1: '跪者，斩。', ywsm_p5_night_2: '永夜之下，跪着的都留下。',
    ywsm_p5_summon_1: '上朝——百官就位。', ywsm_p5_summon_2: '点卯，列班。',
    ywsm_p5_court_1: '百官到齐——早朝！', ywsm_p5_court_2: '满朝文武在此，你们，该退下了。',
    ywsm_p5_moonwarn_1: '月将圆了。你们的灵力，朕收下了。', ywsm_p5_moonwarn_2: '看天——血月快满了。',
    ywsm_p5_moon_1: '血月，坠。', ywsm_p5_moon_2: '朕的灵力有多满，这月便有多重。',
    ywsm_p5_bind_1: '君臣同命——他死，你也活不成。', ywsm_p5_bind_2: '朕给你赐一个同命的臣子。',
    ywsm_p5_bindfree_1: '印……解了？', ywsm_p5_bindfree_2: '哼，朕的金印，竟也锁不住你。',
    ywsm_p5_bindkill_1: '同命之人，同日而亡。', ywsm_p5_bindkill_2: '你们亲手斩了他的命。',
    ywsm_p5_mao_1: '点卯——叫到的人，应声。', ywsm_p5_mao_2: '朕点到你了。站好，别动。',
    ywsm_p5_maokill_1: '点卯不应，斩。', ywsm_p5_maokill_2: '朕叫你，你却不应。',
    ywsm_p5_maook_1: '……应了。算你懂规矩。', ywsm_p5_maook_2: '好，跪不下，至少站得稳。',
  };
  const R = a => a[Math.floor(Math.random() * a.length)];
  const pickLine = pre => { const ks = Object.keys(LINES).filter(k => k.startsWith(pre + '_') && /_\d+$/.test(k.slice(pre.length))); return ks.length ? R(ks) : null; };
  // 字幕 + 配音：r657 DATA 里登记了这个 id（mp3 在 r657/vo/）就交给 R657.vo；没有就只写字幕（r657 画）
  // 配好音的 id 填进 HAVE（mp3 放 r657/vo/<id>.mp3）——或者让 r657 的 gen.py 登记进它的 DATA，两条路都行；没登记的只出字幕、不发请求
  const HAVE = new Set([]);
  const muted = () => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return false; } };
  function line(pre, dur) { const k = LINES[pre] ? pre : pickLine(pre); if (!k) return; LOG.push(['line', k, +(performance.now() / 1000).toFixed(2)]); const text = LINES[k];
    try { const A = window.R657; if (A && A.D && A.D.vo && A.D.vo[k]) { A.vo(k); return k; }
      if (HAVE.has(k) && !muted()) { try { const au = new Audio('r657/vo/' + k + '.mp3?v=1'); au.volume = .98; au.play().catch(() => {}); } catch (e) {} }
      if (A && A.SUB) { Object.assign(A.SUB, { who: '殷无赦', text, t0: performance.now() / 1000, dur: dur || Math.max(2.4, text.length * .28 + 1) }); return k; } } catch (e) {}
    try { toast('殷无赦：' + text, 2600); } catch (e) {} return k; }
  const LOG = [];
  const wxOn = () => { try { return window.R666 && R666.WX5 !== false && !!window.R731W; } catch (e) { return false; } };   // R731 五行剑开关

  // ---------- Codex R665 正式素材（r666/：七剑分层 sw/、护命 hm/、灵潮条 / 状态图标 / 最后 60 秒暗角 ui/、九首坐标 heads.json；帧按 0.5 存，画回原尺寸）----------
  const AV = '?v=3', AIM = {}, pad3 = n => String(n).padStart(3, '0');
  R846Memory.onBattleEnd(() => R846Memory.purge(AIM));
  const aimg = p => { let im = AIM[p]; if (!im) { im = AIM[p] = new Image(); im.decoding = 'async'; im.src = 'r666/' + p + AV; } return im.complete && im.naturalWidth ? im : null; };
  let SWJ = null, HMJ = null, BJ = null;
  fetch('r666/b.json' + AV).then(r => r.json()).then(j => { BJ = j; }).catch(() => {});
  fetch('r666/sw.json' + AV).then(r => r.json()).then(j => { SWJ = j; }).catch(() => {});
  fetch('r666/hm.json' + AV).then(r => r.json()).then(j => { HMJ = j; }).catch(() => {});
  const PFEET = [[975, 615], [1114, 490], [1178, 640]], SW_DY = 58;
  const tIdx = P => { if (!P) return 1; let bi = 0, bd = 1e9; PFEET.forEach((f, i) => { const d = Math.hypot(f[0] - P.x, f[1] - P.y); if (d < bd) { bd = d; bi = i; } }); return bi + 1; };
  const setTgt = (s, P) => { s.tgt = P; s.T = tIdx(P); };
  // 播一段：返回 { k, f, c } 或 null（非循环播完）
  function clipAt(J, k, t0) { const c = J && J.clips[k]; if (!c) return null; let f = Math.floor((nowS() - t0) * 24 + 1e-6); if (f < 0) f = 0; if (f >= c.n) { if (c.loop) f %= c.n; else return null; } return { k, f, c }; }
  function drawAt(dir, q, last, dy) { if (!q) return null; const im = aimg(dir + '/' + q.k + '/' + pad3(q.f + 1) + '.webp') || (last && last.k === q.k ? last.im : null); if (!im) return null; ctx.drawImage(im, q.c.x, q.c.y + (dy || 0), q.c.w, q.c.h); return { k: q.k, im }; }
  function preClip(dir, J, k) { const c = J && J.clips[k]; if (c) for (let f = 0; f < c.n; f++) aimg(dir + '/' + k + '/' + pad3(f + 1) + '.webp'); }

  // ---------- 小工具 ----------
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const bossOf = b => b && b.enemies && b.enemies.find(isYws);
  const heroes = b => ((b && (b.heroes || [b.P])) || []).filter(u => u);
  const alive = b => heroes(b).filter(u => u.alive);
  const who = P => P ? (P.ally || 'hero') : '';
  const lockHp = e => Math.floor(e.maxhp * LOCK) + 1;
  const ft = (u, t, c, s) => { try { floatText(u.x + (u.ox || 0), u.y - (u.h || 220) - 40, t, c, s || 40); } catch (e) {} };
  const burst = (x, y, cols, n) => { try { particleBurst(x, y, n || 40, cols, 420, .8, 7); } catch (e) {} };
  const nowS = () => performance.now() / 1000;
  async function wait(ms) { if (typeof sleep === 'function') return sleep(ms); return new Promise(r => setTimeout(r, ms)); }

  // 首领血量（锁血模式下首领只能被这里加血：灵潮回满、剑落回 5%）
  function setBossHp(M, e, hp) { e.hp = Math.max(1, Math.min(e.maxhp, Math.round(hp))); M.bhp = e.hp; }

  // 我方受机制伤害（直接改血，不走 applyDamage：不吃 r640 不掉血 / 五行加成，结果可控）
  //   o.def：防御格挡（block = 整剑挡掉；否则 ×0.4）；o.shield：护盾 / 金铃罩整剑挡掉；o.hm：护命可保 1 血；
  function hitHero(P, d, o = {}) { if (!P || !P.alive) return 'none'; d = Math.round(d);
    if (o.def && P.buffs && P.buffs.def) { delete P.buffs.def; ft(P, '格挡', '#9fd3ff', 40); if (o.block) { burst(P.x, P.y - P.h * .6, ['#9fd3ff', '#fff'], 30); return 'blocked'; } d = Math.round(d * .4); }
    if (o.shield && window.R762 && d > 0) { d = R762.block(P, d); if (!d) return 'blocked'; }
    if (o.shield) { const hs = P.bx && P.bx.hs && P.bx.hs.n > 0; if (P.shield > 0 || hs) { P.shield = 0; if (hs) delete P.bx.hs; ft(P, '护盾挡剑', '#bff0ff', 40); burst(P.x, P.y - P.h * .6, ['#bff0ff', '#fff'], 30); return 'blocked'; } }
    P.hurt = 1;
    if (d >= P.hp) { if (o.hm && P._r666hm > 0) { P._r666hm = 0; P.hp = 1; P._r666hmFx = { k: 'trigger', t0: nowS() }; ft(P, '护命', '#ffd86a', 50); burst(P.x, P.y - P.h * .5, ['#ffd86a', '#fff7c0'], 50); return 'saved'; }
      P.hp = 0; P.alive = false; try { floatText(P.x, P.y - P.h * .7, String(d), '#ff6a5a', 56); particleBurst(P.x, P.y - P.h / 2, 50, ['#fff'], 380, 1.2, 7, -60); } catch (e) {} return 'dead'; }
    P.hp -= d; try { floatText(P.x + (Math.random() * 60 - 30), P.y - P.h * .7, String(d), '#ff9a7a', 50); } catch (e) {} return 'hit'; }

  // ---------- 状态 ----------
  // M = battle._r666 = { mode: 'tide' | 'sword' | 'free', lock, form, viaTrans, tide, ints, stagger, rage, bhp, noheal, caps, sw }
  function init(b) { const e = bossOf(b); if (!e) return null;
    const M = b._r666 = { e, mode: 'free', lock: true, form: 0, viaTrans: false, tide: 0, ints: 0, stagger: 0, rage: false, bhp: e.hp, noheal: false, caps: new Map(), sw: null, t0: nowS(), acts: 0 };
    // 作者 12-12：开局固定进 P1 托玺（原来随机进托玺或持剑）；测试可先设 R666.next = 'sword' 直接从持剑开
    const pick = R666.next || 'tide'; R666.next = null;
    if (pick === 'sword') enterSword(b, M, false); else enterTide(b, M, false);
    LOG.push(['init', pick, +nowS().toFixed(2)]); return M; }

  // 首领本体换成 R665 整段（01 灵潮 / 03 碎玺 / 04 反卷 / 05 暴怒 / 06 换架势）：M.body = { k, t0, front, next }
  // 作者 12-10：要光效风格 → 有 R665 光效版的（03 碎玺 / 硬直、04 反卷、05 暴怒）换成「普通本体 + 同帧滤色光效层（<键>_fx，画在最前）」
  const LIGHT = { brk: 'brkL', stag: 'stagL', back: 'backL', rage: 'rageL' };
  function playBody(M, k, front, next) { if (BJ && LIGHT[k] && BJ.clips[LIGHT[k]]) { k = LIGHT[k]; front = false; if (next && LIGHT[next] && BJ.clips[LIGHT[next]]) next = LIGHT[next]; preClip('b', BJ, k + '_fx'); if (next) preClip('b', BJ, next + '_fx'); }
    if (!BJ || !BJ.clips[k]) return 0; preClip('b', BJ, k); M.body = { k, t0: nowS() + .04, front: !!front, next: next || null }; return BJ.clips[k].n / 24; }
  function enterTide(b, M, back, via) { M.mode = 'tide'; M.form = 0; M.viaTrans = false; M.tide = 0; M.ints = 0; M.stagger = 0; M.rage = false; M.sw = null; M.noheal = false; M.caps.clear(); clearMinion(b, M);
    M.seal = { t0: nowS() }; const e = M.e;
    if (BJ) { const pre = via ? playBody(M, via, false, 'tide_start') : playBody(M, 'tide_start'); M.loopT0 = nowS() + pre + (via ? BJ.clips.tide_start.n / 24 : 0); preClip('b', BJ, 'tide_lo'); }
    setTimeout(() => { try { if (B() !== b || b._r666 !== M || M.mode !== 'tide') return; floatText(e.x + 40, e.y - 360, '灵潮', '#ffe08a', 56, 1.3, BRUSH); burst(e.x, e.y - 320, ['#ffe08a', '#fff2c0', '#c9a35a'], 50); line(back ? 'ywsm_back' : 'ywsm_tide'); } catch (er) {} }, back ? 200 : 1600); }

  function swordPos(i) { return { x: 866 + i * 60, y: 168 + (i % 2) * 16 }; }
  // 占位悬剑（等 R665）：剑身 + 剑格 + 剑柄，ang = 剑尖朝向；glow 光晕
  function sword(x, y, ang, len, col, glow, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.globalAlpha *= a;
    if (glow > 0) { ctx.shadowColor = col; ctx.shadowBlur = 18 * glow; }
    const L = len, bw = L * .085; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, L * .62); ctx.lineTo(-bw, L * .48); ctx.lineTo(-bw, -L * .1); ctx.lineTo(bw, -L * .1); ctx.lineTo(bw, L * .48); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-bw * .25, -L * .08, bw * .5, L * .6);
    ctx.fillStyle = '#5a4020'; ctx.fillRect(-L * .2, -L * .14, L * .4, L * .05); ctx.fillStyle = '#2a1a10'; ctx.fillRect(-bw * .8, -L * .36, bw * 1.6, L * .22); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -L * .38, bw, 0, 7); ctx.fill(); ctx.restore(); }
  function lowBias(b) { const hs = alive(b); if (!hs.length) return null; const w = hs.map(u => 1.25 - u.hp / u.maxhp); let r = Math.random() * w.reduce((a, c) => a + c, 0); for (let i = 0; i < hs.length; i++) { r -= w[i]; if (r <= 0) return hs[i]; } return hs[hs.length - 1]; }
  const lowest = b => alive(b).sort((a, c) => a.hp - c.hp)[0] || null;
  function enterSword(b, M, viaTrans) { M.mode = 'sword'; M.form = 1; M.viaTrans = !!viaTrans; M.rage = false; M.stagger = 0;
    const order = TYPES.filter(t => t !== 'wx' || wxOk(b)); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    while (order.length < 5) order.push(R(['dan', 'qun', 'kong', 'zeng']));
    const arr = []; for (let i = 0; i < 7; i++) arr.push({ i, st: 'idle', tgt: null, type: i >= 1 && i <= 5 ? order[i - 1] : null, t: nowS() });
    M.sw = { arr, n: 0, next: 1, pend: null, born: nowS() };
    arr[0].st = 'lit'; setTgt(arr[0], lowBias(b)); arr[0].t = nowS();
    M.noheal = true; M.caps.clear(); for (const u of heroes(b)) M.caps.set(u, u.alive ? u.hp : 0);
    M.breath = R666.BREATH != null ? R666.BREATH : BREATH; LOG.push(['breath', M.breath, +(M.clk || 0).toFixed(1)]);   // R738：P2 开场喘息（暴怒 / r698 五拍过场之后都经这里）
    setTimeout(() => { try { if (B() !== b || b._r666 !== M || M.mode !== 'sword') return; for (const u of alive(b)) ft(u, '禁疗', '#ff7a7a', 36); if (!wxOn()) line('ywsm_sw1'); } catch (er) {} }, viaTrans ? 2600 : 1600); }

  // ---------- 五行：阴兵 ----------
  const WXN = () => window.WX5;
  function wxOk(b) { const X = WXN(); if (!X || typeof makeEnemy !== 'function') return false; return alive(b).some(u => X.unitWx(u)); }
  function spawnMinion(b, M) { const X = WXN(); if (!X) return null; const els = [...new Set(alive(b).map(u => X.unitWx(u)).filter(Boolean))]; if (!els.length) return null;
    const a = R(els), el = X.KE[a]; let m;
    try { m = makeEnemy('tw_bingjia', 8); } catch (e) { return null; }
    const u = unit(Object.assign({ side: 'enemy' }, m)); Object.assign(u, { name: '阴兵·' + X.WX[el].n, _wx: el, _r666m: 1, hp: Math.round(u.maxhp * 2.5), maxhp: Math.round(u.maxhp * 2.5), x: 590, y: 655, gauge: -1e9, spd: 0 });
    b.enemies.push(u); b.units.push(u); M.minion = u; burst(u.x, u.y - 120, ['#9a7acc', '#fff', '#5a3a8a'], 50); try { floatText(u.x, u.y - 300, '点卯', '#d9b8ff', 52, 1.2, BRUSH); } catch (e) {}
    return u; }
  function clearMinion(b, M) { const u = M && M.minion; if (!u) return; M.minion = null; u.alive = false; u.hp = 0; burst(u.x, u.y - 120, ['#9a7acc', '#fff'], 30);
    setTimeout(() => { try { for (const L of [b.enemies, b.units]) { const i = L.indexOf(u); if (i >= 0) L.splice(i, 1); } } catch (e) {} }, 700); }

  // ---------- 口谕 ----------
  function issueOracle(b, M) { const S2 = M.sw, i = S2.next; if (i > 5) return; S2.next++; const s = S2.arr[i]; s.st = 'lit'; s.t = nowS(); S2.pend = i; setTgt(s, lowBias(b)); if (SWJ) { preClip('sw', SWJ, 'S' + (i + 1) + '_T' + s.T + '_aim'); preClip('sw', SWJ, 'S' + (i + 1) + '_T' + s.T + '_red'); }
    if (s.type === 'wx' && !spawnMinion(b, M)) s.type = R(['dan', 'qun', 'kong', 'zeng']);
    const qk = line('ywsm_q_' + s.type); LOG.push(['oracle', i + 1, s.type]);
    if (i === 3 && !M.hint7) { M.hint7 = 1; const qt = LINES[qk] || ''; let n = 0;   // 第 3 道口谕念完后补一句暗示（别盖住正在显示的其他台词，最多再等 8 秒）
      const go = () => { try { if (B() !== b || b._r666 !== M || M.mode !== 'sword') return; const A = window.R657, SB = A && A.SUB, busy = SB && SB.text && SB.text !== qt && performance.now() / 1000 < SB.t0 + SB.dur;
        if (busy && n++ < 8) { setTimeout(go, 1000); return; } line('ywsm_hint7', 5.2); } catch (er) {} };
      setTimeout(go, (Math.max(2.4, qt.length * .28 + 1) + .4) * 1000); } }
  function lockSword(b, M, i, quiet) { const s = M.sw.arr[i]; s.st = 'lock'; s.t = nowS(); if (!s.T) setTgt(s, s.tgt || lowest(b)); if (M.sw.pend === i) M.sw.pend = null; const p = swordPos(i); burst(p.x, p.y, ['#c9a35a', '#fff2c0'], 30);
    if (s.type === 'wx') clearMinion(b, M); if (!quiet) line('ywsm_lock'); LOG.push(['lock', i + 1]); }
  // 剑落动画：从悬停处落到目标头顶
  async function dropSword(s, P) { if (SWJ) { setTgt(s, P); const k = 'S' + (s.i + 1) + '_T' + s.T + '_fall', c = SWJ.clips[k]; preClip('sw', SWJ, k); s.st = 'fall'; s.t = nowS() + .05;
      await wait(((c && c.hit) || 14) / 24 * 1000); setTimeout(() => { if (s.st === 'fall') s.st = 'gone'; }, (((c && c.n) || 20) - ((c && c.hit) || 14) + 2) / 24 * 1000);
      try { if (typeof playSnd === 'function') playSnd('sfx_boom', .7); } catch (e) {} S.shake = 14; if (P) burst(P.x, P.y - P.h * .55, ['#ffefc0', '#ff9a7a', '#fff'], 30); return; }
    const p = swordPos(s.i); s.fall = { t0: nowS(), x0: p.x, y0: p.y, x1: P ? P.x : p.x, y1: P ? P.y - P.h * .55 : p.y + 300 }; await wait(360);
    s.st = 'gone'; s.fall = null; try { if (typeof playSnd === 'function') playSnd('sfx_boom', .7); } catch (e) {} S.shake = 14; if (P) burst(P.x, P.y - P.h * .55, ['#ffefc0', '#ff9a7a', '#fff'], 46); }

  // ---------- 首领行动（外层包装）----------
  enemyAct = (orig => async function (e) {
    const b = B(), M = b && b._r666;
    if (M && M.e === e && !M.preT0) M.preT0 = nowS();   // P1+P2 防拖延计时：首领第一次行动起
    if (M && M.e === e && !M.lock && !M.enT0) startEnrage(M);   // 狂暴计时兜底（测试栏跳 P4/P5 等不走七剑归一的路）
    if (M && M.enraged) return;
    if (M && !alive(b).length) return;   // 我方已全灭：不出手，交给随后的 afterAct 判团灭
    if (M && M.e === e && M.lock && isYws(e) && nowS() - M.preT0 >= (R666.PRE_CAP_T || PRE_CAP) && !M.preCapped && preCapOn(b)) return preCap(e, b, M);
    if (!M || !isYws(e) || !M.lock || M.e !== e) return orig.apply(this, arguments);
    M.acts++;
    if (M.mode === 'tide' && M.rage) { M.stagger = 0; return doRage(e, b, M); }
    if (M.stagger) { ft(e, '硬直', '#ffe08a', 54); try { e.hurt = 1; } catch (er) {} await wait(900); M.stagger = 0; if (M.body && /^stag/.test(M.body.k)) M.body = null;
      try { const T = window.R722T; if (T && !T.OFF() && T.body() === 'b4') await T.regain(); } catch (er) {} M.loopT0 = nowS(); return; }   // R722：硬直完放 B5 回玺
    if (M.mode === 'tide') { if (M.rage) return doRage(e, b, M); return orig.apply(this, arguments); }
    if (M.mode !== 'sword' || !M.sw) return orig.apply(this, arguments);
    if (wxOn()) return R731W.act(e, b, M);   // R731（作者 12-12）：P2 改五行剑玩法，口谕猜谜 / 镇剑 / 剑落这套停用（代码留着，R666.WX5 = false 回旧版）
    const S2 = M.sw; S2.n++;
    // 第 1 把：剑落（这一手就是剑落）
    if (S2.n === 1) { const s = S2.arr[0]; let P = s.tgt && s.tgt.alive ? s.tgt : lowBias(b); await wait(250); await dropSword(s, P);
      const r = hitHero(P, P ? P.maxhp * SW1_DMG : 0, { def: true, block: true, shield: true, hm: true }); LOG.push(['sw1', P && P.name, r]);
      await wait(500); M.noheal = false; return; }
    // 上一道口谕没答上：剑落砸一人 + 首领回 5%
    if (S2.pend != null) { const i = S2.pend, s = S2.arr[i]; S2.pend = null;
      if (s.st === 'lit') { const P = s.tgt && s.tgt.alive ? s.tgt : lowBias(b); line('ywsm_fall'); await wait(300); await dropSword(s, P); const r = hitHero(P, P ? P.maxhp * FALL_DMG : 0, { def: true, shield: true, hm: true });
        setBossHp(M, e, e.hp + e.maxhp * FALL_HEAL); try { floatText(e.x, e.y - 300, '+' + Math.round(e.maxhp * FALL_HEAL), '#9dffb0', 40); } catch (er) {} if (s.type === 'wx') clearMinion(b, M); LOG.push(['fall', i + 1, P && P.name, r]); await wait(500); } }
    // 第 7 把：无赦落下，然后七剑归一
    const s7 = S2.arr[6];
    if (s7.st === 'lit') { let P = s7.tgt && s7.tgt.alive ? s7.tgt : lowest(b); await wait(200);
      const willBlock = P && ((P.buffs && P.buffs.def) || P._r666hm > 0);
      if (SWJ && willBlock) { setTgt(s7, P); s7.st = 'lock'; s7.t = nowS(); await wait(500); }
      else if (SWJ) await dropSword(s7, P);
      else { const p = swordPos(6); s7.fall = { t0: nowS(), x0: p.x, y0: p.y, x1: P ? P.x : p.x, y1: P ? P.y - P.h * .55 : p.y + 300 }; await wait(360); s7.fall = null; } S.shake = 16;
      const r = P ? hitHero(P, P.hp + P.maxhp, { def: true, block: true, hm: true }) : 'none';
      if (r === 'blocked' || r === 'saved') { if (s7.st !== 'lock') { s7.st = 'lock'; s7.t = nowS(); } line('ywsm_wsblk'); } else { if (!SWJ) s7.st = 'gone'; if (P) burst(P.x, P.y - P.h * .55, ['#ff5a4a', '#fff'], 60); }
      LOG.push(['sw7', P && P.name, r]); await wait(900); return doMerge(e, b, M); }
    // 照常出招
    const res = await orig.apply(this, arguments);
    if (B() !== b || !b._r666 || b._r666.mode !== 'sword') return res;
    if (S2.n % ORACLE_EVERY === 0 && S2.next <= 5) issueOracle(b, M);
    else if (S2.next > 5 && S2.pend == null && s7.st === 'idle') { s7.st = 'lit'; setTgt(s7, lowest(b)); s7.t = nowS(); line('ywsm_ws'); LOG.push(['ws', s7.tgt && s7.tgt.name]); }
    return res;
  })(enemyAct);

  // 暴怒：台词 + 全团大招（全队血设为 20）→ r651 t1 变身进持剑
  async function doRage(e, b, M) { M.rage = false; const said = M.rageSaid; M.rageSaid = 0; try { if (window.R722T) R722T.stopBody(); } catch (er) {}
    if (BJ) { if (!said) line('ywsm_rage_1', 3.2); playBody(M, 'rage', true); preClip('b', BJ, 'draw_e'); await wait(26 / 24 * 1000); if (B() !== b) return;
      for (const P of alive(b)) { let loss = Math.max(0, P.hp - RAGE_HP); if (P.buffs && P.buffs.def) { delete P.buffs.def; loss = Math.round(loss * .4); ft(P, '格挡', '#9fd3ff', 36); } P.hp = Math.max(1, P.hp - loss); P.hurt = 1; try { floatText(P.x, P.y - P.h * .7, String(loss), '#ff6a5a', 56); } catch (er) {} }
      S.shake = 20; await wait(14 / 24 * 1000); const d = playBody(M, 'draw_e'); await wait(d * 1000 - 40); if (B() !== b) return; enterSword(b, M, false); M.body = null; LOG.push(['rage']); return; }
    if (!said) line('ywsm_rage_1', 3.2); await wait(1200);
    try { if (typeof dimTo === 'function') await dimTo(.6, 250); } catch (er) {}
    try { floatText(W / 2, 220, '天子一怒', '#ff9a7a', 76, 1.3, BRUSH); } catch (er) {}
    try { if (typeof playSnd === 'function') playSnd('sfx_ult', .7); } catch (er) {} await wait(500);
    for (const P of alive(b)) { try { fx('fx3_burst_violet', { x: P.x, y: P.y - P.h * .5, scale: 1.3, alpha: 1.4 }); } catch (er) {}
      let loss = Math.max(0, P.hp - RAGE_HP); if (P.buffs && P.buffs.def) { delete P.buffs.def; loss = Math.round(loss * .4); ft(P, '格挡', '#9fd3ff', 36); }
      P.hp = Math.max(1, P.hp - loss); P.hurt = 1; try { floatText(P.x, P.y - P.h * .7, String(loss), '#ff6a5a', 56); } catch (er) {} }
    S.shake = 20; try { S.flash = .5; S.flashColor = '#ff2a2a'; } catch (er) {} await wait(700); try { if (typeof dimTo === 'function') await dimTo(0, 250); } catch (er) {}
    enterSword(b, M, true); LOG.push(['rage']); }

  function startEnrage(M) { if (M.enT0) return; M.enT0 = nowS(); LOG.push(['enrageStart', +(performance.now() / 1000).toFixed(2)]); }
  // P1+P2 超时：全队扣 PRE_PEN（必中），收剑 / 收玺直接进 P3（同七剑归一后的解锁流程，变身时照常再扣 10%）
  async function preCap(e, b, M) { M.preCapped = true; LOG.push(['preCap', M.mode]); const pc0 = nowS(); line('ywsm_precap', 3.6);
    try { floatText(e.x + 40, e.y - 360, '帝君不耐', '#ff9a7a', 56, 1.3, BRUSH); } catch (er) {}
    // 扣血 / 震屏落在「跪」字上：等配音真正开口（r657 前面有别的台词在念会排队，最多等 4 秒），再等 2.95 秒；关了声音就按 2.95 秒走
    try { const A = window.R657, on = () => A && A.LOG && A.LOG.some(x => x[0] === 'vo+' && x[1] === 'ywsm_precap' && x[2] >= pc0 - .05);
      if (A && A.D && A.D.vo && A.D.vo.ywsm_precap) for (let n = 0; n < 80 && !on(); n++) await wait(50); } catch (er) {}
    await wait(2950); if (B() !== b) return;
    S.shake = 18; try { S.flash = .5; S.flashColor = '#e6d0ff'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#e6d0ff', '#fff', '#9a7acc'], 40); hitHero(P, P.maxhp * PRE_PEN, {}); }
    if (M.sw) for (const s of M.sw.arr) s.st = 'gone';
    try { const s = window.R651 && R651.st(e); if (s && s.form < 1 && !s.trans) { s.form = 1; s.clip = 'idle'; s.t0 = nowS(); s.pend = 0; s.last = null; } } catch (er) {}   // 托玺开局：别补放 t1，直接 t2
    M.form = 1; M.body = null; M.seal = null; M.mode = 'free'; M.lock = false; M.rage = false; M.stagger = 0; M.noheal = false; M.caps.clear(); clearMinion(b, M); M.sw = null; M.extra = true; M.mergeFx = null;
    e.hp = Math.max(1, Math.floor(e.maxhp * LOCK) - 1); startEnrage(M); await wait(800); }
  // 狂暴技「帝君敕·万魂归朝」：全屏冥光，我方全员直接死亡（无视防御 / 护命 / 复活），战斗失败
  async function enrage(b, M) { M.enraged = true; M.enCast = nowS(); b.state = 'yws666'; LOG.push(['enrage']); line('ywsm_enrage', 3);
    try { floatText(W / 2, 230, '帝君有旨 · 万魂归朝', '#ff8a7a', 72, 2, BRUSH); if (typeof playSnd === 'function') playSnd('sfx_ult', .8); } catch (e) {}
    if (BJ && BJ.clips.en_back) { preClip('b', BJ, 'en_back'); preClip('b', BJ, 'en_front'); M.enFx = nowS() + .05; await wait(53 / 24 * 1000); } else await wait(1500);
    if (B() !== b) return; S.shake = 26; try { S.flash = M.enFx ? .4 : 1; S.flashColor = '#5a0010'; } catch (e) {}
    for (const P of heroes(b)) { P._r666dead = 1; if (P.alive) { P._r666hm = 0; P.hp = 0; P.alive = false; burst(P.x, P.y - P.h * .5, ['#9a2030', '#fff', '#3a0010'], 50); } }
    await wait(1400); if (B() !== b) return; b.state = 'run'; try { await endBattle(false); } catch (e) { console.warn('R666 enrage end', e); } }
  function drawEnrage(M) { if (!M.enT0) return; const left = ENRAGE - (nowS() - M.enT0); if (left > ENRAGE_WARN) return;
    const k = M.enraged ? Math.min(1, .6 + (nowS() - M.enCast) * .4) : Math.max(0, Math.min(1, 1 - left / ENRAGE_WARN)) * (.75 + .25 * Math.sin(nowS() * 2.4));
    const vg = aimg('ui/vignette.webp'); if (vg) { ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.drawImage(vg, 0, 0, W, H); if (M.enraged) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(160,40,90,${.25 * k})`; ctx.fillRect(0, 0, W, H); } ctx.restore(); return; }
    ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); g.addColorStop(0, 'rgba(90,0,16,0)'); g.addColorStop(1, `rgba(90,0,16,${.75 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (M.enraged) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(160,40,90,${.25 * k})`; ctx.fillRect(0, 0, W, H); } ctx.restore(); }
  if (typeof drawBattle === 'function') drawBattle = (orig => function () { const r = orig.apply(this, arguments); try { const b = B(), M = b && b._r666; if (M) drawEnrage(M); } catch (e) {} return r; })(drawBattle);

  // 七剑归一
  async function doMerge(e, b, M) { const S2 = M.sw, N = S2.arr.slice(1).filter(s => s.st === 'lock').length, row = MERGE.find(r => N <= r.max);
    LOG.push(['merge', N, row.fail ? 'fail' : row.pct]);
    try { floatText(e.x + 40, e.y - 360, '七剑归一', '#ffe08a', 60, 1.4, BRUSH); } catch (er) {}
    const kept = S2.arr.filter(s => s.st === 'lock'), t0 = nowS() + .05;
    if (SWJ) { const st = SWJ.return_start_frames[String(Math.min(7, kept.length))] || []; kept.forEach((s, j) => { s.ret = t0 + ((st[j] || 1) - 1) / 24; preClip('sw', SWJ, 'S' + (s.i + 1) + '_return'); });
      const mk = row.fail ? 'merge_' + Math.min(1, N) : 'merge_' + Math.min(4, Math.max(2, N - 1)); preClip('sw', SWJ, mk); M.mergeFx = { t0, k: mk };   // merge_0/1 = 失败收剑，merge_2/3/4 = 成功（3 / 4 / ≥5 把）
      const c = SWJ.clips[mk]; if (row.fail) { line('ywsm_mfail'); await wait(((c && c.n) || 24) / 24 * 1000 + 600); } else { line(row.pct >= 1 ? 'ywsm_mwipe' : 'ywsm_mok', 3.4); await wait((((c && c.hit) || 34) - 1) / 24 * 1000); } }
    else { for (const s of kept) s.absorb = { t0: nowS() }; await wait(900); }
    if (row.fail) { if (!SWJ) { line('ywsm_mfail'); await wait(1600); } M.mergeFx = null; for (const s of S2.arr) s.st = 'gone'; enterTide(b, M, true, 'sheathe_e'); return; }
    if (!SWJ) line(row.pct >= 1 ? 'ywsm_mwipe' : 'ywsm_mok', 3.4); S.shake = 22; try { S.flash = .7; S.flashColor = '#e6d0ff'; } catch (er) {}
    for (const P of alive(b)) { burst(P.x, P.y - P.h * .5, ['#e6d0ff', '#fff', '#9a7acc'], 50); hitHero(P, row.wipe ? P.hp + P.maxhp : P.maxhp * row.pct, {}); }   // 必中：无视防御、护命挡不住；≥6 把 = 团灭
    for (const s of S2.arr) s.st = 'gone';
    if (row.wipe) { M.mergeFx = null; return; }   // 团灭：不进 P3（战斗失败由原有全灭判定处理）
    // 进 P3：解除锁血，血压到 60% 下 → r651 t2 变身；变身开始时再扣 10%
    M.mode = 'free'; M.lock = false; M.noheal = false; M.caps.clear(); clearMinion(b, M); M.sw = null; M.extra = true;   // 3–5 把：变身时照常再扣 10%
    e.hp = Math.max(1, Math.floor(e.maxhp * LOCK) - 1); startEnrage(M); await wait(800); setTimeout(() => { M.mergeFx = null; }, 1200); }

  // ---------- 我方出手：分类 + 判定 ----------
  let CUR = null;
  const CTRL_K = new Set(['bingfeng', 'duopo', 'fb_fuyao', 'shikong']), ULT_CTRL = new Set(['daxue', 'jiutian']);
  function tagOf(P, k) { try { const X = SK4 && SK4.X, w = who(P); if (X && X[w] && X[w][k]) return X[w][k]; } catch (e) {} return null; }
  function classify(rec, b) { const T = new Set(), k = rec.k, P = rec.P;
    let tag = ''; try { tag = (window.SK4 && SK4.TAG && SK4.TAG[k]) || ''; } catch (e) {} const xd = tagOf(P, k); if (xd && xd.tag) tag = xd.tag;
    if (k === 'atk' || tag === '单体') T.add('dan'); if (tag === '单体' && k !== 'atk') T.add('heavy');
    if (tag === '群攻') T.add('qun'); if (tag === '控制' || CTRL_K.has(k)) T.add('kong');
    if (k === 'ult') { T.add('qun'); try { const un = P.ally && PARTY_DB[P.ally] && PARTY_DB[P.ally].ult; if (ULT_CTRL.has(un)) T.add('kong'); } catch (e) {} }
    if ((xd && xd.kind === 'aux') || k === 'r666_hm' || /减伤|增攻|加攻|加速|狂攻|护盾|回灵|解控|回血/.test(tag)) T.add('zeng');
    // 运行时：打到两个以上敌人 = 群攻；对敌人尝试控制（首领免疫也算）= 控制；我方多了状态 / 护盾 / 速度 = 增益
    if (rec.dmg.size > 1) T.add('qun'); if (rec.dmg.size === 1 && !T.has('qun') && k !== 'ult') T.add('dan');
    if (rec.ctrl.size) T.add('kong');
    try { for (const u of heroes(b)) { const s0 = rec.snap.get(u); if (!s0) continue; const bx = Object.keys(u.bx || {}).filter(x => u.bx[x].n > 0).join(',');
        if (bx !== s0.bx && bx.length > s0.bx.length || (u.shield || 0) > s0.sh || (u._r666hm || 0) > s0.hm) T.add('zeng'); } } catch (e) {}
    // 12-10 修（五行误判）：只有「刻意用相克属性单体出手、只打中阴兵」才算答五行——出手者五行克阴兵 + 这一招只伤到阴兵一个 + 不是群攻招 / 大招；群攻顺带扫到阴兵不算
    try { const mn = b._r666 && b._r666.minion; if (rec.wx && mn && rec.dmg.size === 1 && rec.dmg.has(mn) && !T.has('qun') && k !== 'ult' && tag !== '群攻') T.add('wx'); } catch (e) {}
    return T; }
  function snap(b) { const m = new Map(); for (const u of heroes(b)) m.set(u, { bx: Object.keys(u.bx || {}).filter(x => u.bx[x].n > 0).join(','), sh: u.shield || 0, hm: u._r666hm || 0 });
    for (const u of b.enemies) m.set(u, { g: u.gauge, st: (u.buffs && (u.buffs.stun || u.buffs.frozen)) || 0 }); return m; }
  doHeroAction = (orig => async function (k) {
    const b = B(); if (k === 'r666_hm' && b) return huming(b);
    const M = b && b._r666; if (!M || !M.lock || b.state === 'pick') return orig.apply(this, arguments);
    const rec = { k, P: b.P, dmg: new Set(), ctrl: new Set(), wx: false, snap: snap(b), eact: EACT }; const prev = CUR; CUR = rec; let r;
    try { r = await orig.apply(this, arguments); } finally { CUR = prev; }
    try { if (B() !== b || b.state === 'pick' || b._r666 !== M) return r;
      // 12-10 修：只比「我方结算那一瞬间」（afterAct 入口的快照 rec.post）前后，不比外层包装返回时——那时首领可能已经自己出手把气条清零了
      const s1 = rec.post || (EACT === rec.eact ? snap(b) : null);
      // 12-10 修（林雪普攻 / 群星被算控制）：不再按「气条掉 25 以上 / 冰封眩晕层数变多」推断控制——林雪被动「冰缓 + 连中两次冻结」、洛尘大招推气条都会误中。
      //   控制只认：招式本身是控制招（classify 里的 TAG / CTRL_K / 控制大招），或这一招主动调用了 SK4.freeze / SK4.stun / SK4.immune（见下方挂点，首领免疫也算）。
      void s1;
      judge(b, M, rec); } catch (e) { console.warn('R666 judge', e); }
    return r; })(doHeroAction);
  // 我方结算那一刻（afterAct 入口，状态还没回 run、首领还没机会出手）记下敌人气条 / 控制快照；之后 CUR 不再记伤害 / 控制
  let EACT = 0; enemyAct = (o => function () { EACT++; return o.apply(this, arguments); })(enemyAct);
  afterAct = (o => async function () { try { const b = B(); if (CUR && !CUR.post && b) { CUR.post = snap(b); CUR.tide = b._r666 && b._r666.tide; } } catch (e) {} return o.apply(this, arguments); })(afterAct);
  // 作者 12-12：能打断灵潮的技能白名单（其余一律不打断：普攻、防御、吃药、点星、群星、星罗、星陨、大雪纷飞、追魂、辅助…）。云霆大招九天神雷 = 唯一的群体打断。
  const BREAK_K = { hero: ['duopo', 'jueying'], yunting: ['shaxing', 'ult'], linxue: ['shaxing', 'bingfeng'] };
  const canBreak = (P, k) => (BREAK_K[who(P)] || []).includes(k);
  //   技能图标上的「断」字在 r722_tide.js 里画（要画在所有菜单层之上）
  const NO_TIDE = new Set(['atk', 'def', 'item']);   // 普攻 / 防御 / 吃药永不算打断，也永不反冲
  function judge(b, M, rec) { const T = classify(rec, b), e = M.e; rec.T = [...T]; LOG.push(['act', who(rec.P), rec.k, rec.T.join('+')]); R666.last = rec;
    if (M.mode === 'tide') { if (M.rage || NO_TIDE.has(rec.k)) return; const onBoss = rec.dmg.has(e) || rec.ctrl.has(e); if (!onBoss || !canBreak(rec.P, rec.k)) return;   // 作者 12-12：改白名单 BREAK_K
      const tv = rec.tide != null ? rec.tide : M.tide; if (tv >= WIN[0] && tv <= WIN[1]) tideBreak(b, M, tv); else tideBacklash(b, M, tv); return; }
    if (M.mode === 'sword' && M.sw && M.sw.pend != null) { const s = M.sw.arr[M.sw.pend]; if (s.st === 'lit' && T.has(s.type)) lockSword(b, M, s.i); } }
  // 涨满 100%：殷无赦回满血 + 全屏最大浪（每人扣 CRASH.full = 90% 最大血）
  function tideFull(b, M) { setBossHp(M, M.e, M.e.maxhp); burst(M.e.x, M.e.y - 200, ['#9dffb0', '#fff', '#ffe08a'], 60); tideCrash(b, M, CRASH.full, { pow: 1, boost: CRASH.fullBoost, body: true, why: 'full' }); }
  function tideBreak(b, M, tv) { const e = M.e; M.tide = 0; M.ints++; const T = window.R722T, art = T && !T.OFF() && T.shatter();
    if (!art) { if (BJ) { playBody(M, 'brk', false, 'stag'); preClip('b', BJ, 'stag'); } burst(e.x, e.y - 330, ['#ffe08a', '#fff', '#c9a35a'], 70); S.shake = 12; }
    M.seal = { t0: nowS(), broke: nowS() }; tideCrash(b, M, crashDmg(tv == null ? WIN[0] : tv), { why: 'win' });   // 窗口内打断：玺碎 + 潮水轻砸
    try { floatText(e.x + 40, e.y - 360, '玺碎', '#ffe08a', 56, 1.2, BRUSH); } catch (er) {}
    LOG.push(['break', M.ints, +(tv || 0).toFixed(2), +(M.clk || 0).toFixed(1), Math.round(M.p1dmg || 0)]); if (M.ints >= INT_RAGE) { M.ints = 0; M.rage = true; M.stagger = 0; M.rageSaid = 1; line('ywsm_rage_2', 4.4); } else { M.stagger = 1; line(M.ints === 1 ? 'ywsm_break_1' : 'ywsm_break_2'); } }   // 作者 12-12：第 1 / 2 / 3 次各一句
  // 窗口外打断（早 / 晚）：灵潮提前崩下，越早越重；首领放 A5 怒举玉玺
  function tideBacklash(b, M, tv) { if (tv == null) tv = M.tide; line(tv < .4 ? 'ywsm_vearly' : 'ywsm_early'); M.tide = 0; LOG.push(['backlash', +tv.toFixed(2)]);   // 作者 12-12：<40% 极早专用台词，40%–80% 用 early；太早：不计入、也不清零进 P2 的次数
    if (tv < WIN[0]) { const pz = CRASH.dz[0] + (CRASH.dz[1] - CRASH.dz[0]) * Math.max(0, tv) / WIN[0], P9 = b._r689;   // 越早越可能下一手全团禁仙术
      if (P9 && Math.random() < pz) { P9.dzNext = 1; LOG.push(['dzNext', +pz.toFixed(2)]); } }
    const T = window.R722T; if (T && !T.OFF()) { tideCrash(b, M, crashDmg(tv), { body: true, why: 'early' }); return; }
    const d = crashDmg(tv), hit = () => tideCrash(b, M, d, { why: 'early' }); if (playBody(M, 'back', true)) setTimeout(hit, 17 / 24 * 1000); else hit(); }

  // ---------- 秘传「护命」----------
  const HM_WHO = new Set(['hero', 'yunting', 'linxue']);
  if (typeof window.MIZHUAN_LIST === 'function') window.MIZHUAN_LIST = MIZHUAN_LIST = (o => function () { const L = o.apply(this, arguments); try { const b = B(), P = b && b.P;
      if (P && HM_WHO.has(who(P))) { const i = L.findIndex(x => x.k === 'none'); if (i >= 0) L.splice(i, 1);
        L.push({ k: 'r666_hm', name: '护命', cost: HM_COST, tag: '护命', desc: '给一名队友挂护命 ' + HM_TURNS + ' 回合：受致命伤时保留 1 血，触发一次即消失（不算治疗）', disabled: P.mp < HM_COST, why: '灵力不足' }); } } catch (e) {} return L; })(window.MIZHUAN_LIST);
  function hmTarget(b) { const M = b._r666; if (M && M.sw) { const s = M.sw.arr.find(s => s.st === 'lit' && s.tgt && s.tgt.alive); if (s) return s.tgt; }
    return alive(b).sort((a, c) => a.hp / a.maxhp - c.hp / c.maxhp)[0]; }
  async function huming(b) { const P = b.P; b.state = 'act'; b.menu = null; const M = b._r666; const rec = M && M.lock ? { k: 'r666_hm', P, dmg: new Set(), ctrl: new Set(), wx: false, snap: snap(b) } : null;
    try { P.mp = Math.max(0, P.mp - HM_COST); P.pose = 'cast'; if (typeof portraitPop === 'function') await portraitPop(P); try { skillBanner('护 命', '#ffd86a', '一线命火，护在身前'); } catch (e) {}
      const u = hmTarget(b); if (u) { u._r666hm = HM_TURNS; u._r666hmFx = { k: 'cast', t0: nowS() }; if (HMJ) for (const k of ['cast', 'idle', 'trigger']) preClip('hm', HMJ, k); burst(u.x, u.y - u.h * .5, ['#ffd86a', '#fff7c0'], 40); ft(u, '护命', '#ffd86a', 44); try { if (typeof playSnd === 'function') playSnd('sfx_buff'); } catch (e) {} LOG.push(['hm', u.name]); }
      await wait(800); P.pose = null; } catch (e) { console.warn('R666 huming', e); }
    if (rec) { try { judge(b, M, rec); } catch (e) {} }
    await afterAct(); }

  // ---------- 伤害：首领锁血、护命保 1 血、记录我方出手打到谁 ----------
  applyDamage = (orig => function (t, d) {
    const b = B(), M = b && b._r666;
    if (t && t.side === 'enemy' && CUR && !CUR.post) { CUR.dmg.add(t); try { const X = WXN(), att = (b.active && b.active.side === 'hero') ? b.active : CUR.P; if (X && t._r666m && t.alive && X.rel(X.unitWx(att), t._wx) >= 1) CUR.wx = true; } catch (e) {} }
    const hm = t && t.side === 'hero' && t.alive && t._r666hm > 0;
    if (M && M.lock && t === M.e && t.alive) { const fl = lockHp(t); if (t.hp - d < fl) arguments[1] = Math.max(0, t.hp - fl); }
    // R738：P1 我方打首领 / 阴兵的伤害推灵潮（按原始伤害算，不受锁血截断），推到 TIDE_DMG_CAP 为止
    try { if (M && M.mode === 'tide' && M.lock && !M.rage && t && t.side === 'enemy' && t.alive && d > 0 && !t._r731sw && b.active && b.active.side === 'hero') {
        const x = +d || 0; M.p1dmg = (M.p1dmg || 0) + x;
        const cap = R666.TIDE_DMG_CAP != null ? R666.TIDE_DMG_CAP : TIDE_DMG_CAP; if (M.tide < cap) M.tide = Math.min(cap, M.tide + x / (M.e.maxhp * (R666.TIDE_DMG || TIDE_DMG))); } } catch (er) {}
    const r = orig.apply(this, arguments);
    try { if (M && M.lock && t === M.e) { const fl = lockHp(t); if (t.hp < fl || !t.alive) { t.hp = Math.max(t.hp, fl); t.alive = true; } M.bhp = Math.min(M.bhp, t.hp); }
      if (hm && !t.alive) { t.alive = true; t.hp = 1; t._r666hm = 0; t._r666hmFx = { k: 'trigger', t0: nowS() }; t.pose = null; ft(t, '护命', '#ffd86a', 50); burst(t.x, t.y - t.h * .5, ['#ffd86a', '#fff7c0'], 50); } } catch (e) {}
    return r; })(applyDamage);
  // 对敌人尝试控制（首领一律免疫，也算「用了控制」）
  // 12-10 修：原来挂在 CTRL_RESIST 上——林雪被动「连中两次冻结」走的是 index.html 里的内部 freeze → immune → CTRL_RESIST，于是她每两下普攻 / 群星就被算成控制。
  //   改挂 SK4.freeze / SK4.stun / SK4.immune 这三个对外接口：冰封、摄魂印、大雪纷飞等控制招都经它们；林雪被动用的是内部函数，不经过这里，不再算控制。
  if (window.SK4) for (const fn of ['freeze', 'stun', 'immune']) { const o = SK4[fn]; if (typeof o !== 'function') continue;
    SK4[fn] = function (u) { try { if (CUR && !CUR.post && u && u.side !== 'hero') CUR.ctrl.add(u); } catch (e) {} return o.apply(this, arguments); }; }

  // ---------- 每帧：开战初始化、灵潮按 ATB 涨、禁疗 / 不可复活、首领不回血、护命回合数 ----------
  updateBattle = (orig => function (dt) {
    const b = B(); if (b && OFF()) { if (b._r666) delete b._r666; return orig.apply(this, arguments); }
    if (b && !b._r666 && b.enemies && b.enemies.some(isYws)) init(b);
    const M = b && b._r666, e = M && M.e, st0 = b && b.state, g0 = e ? e.gauge : 0, act0 = b && b.active;
    const brz = M && e && M.breath > 0 && e.spd > 0 ? e.spd : 0; if (brz) e.spd = 0;   // R738 喘息：首领行动条不涨
    let r; try { r = orig.apply(this, arguments); } finally { if (brz && e.spd === 0) e.spd = brz; }
    try { if (!M || battle !== b || b.state === 'end') return r;
      // 12-10 修：我方全员倒下（例如死于灵潮反冲——它是延时结算，不走 afterAct）→ 立即走正常团灭流程，别让首领出手找不到目标卡住
      if ((b.state === 'run' || b.state === 'menu' || b.state === 'pick') && !alive(b).length) { b.state = 'act'; b.active = null; b.menu = null; afterAct().catch(er => console.warn('R666 wipe', er)); return r; }
      // R738：战斗时钟（只在行动条在走 / 有人出手时走；对话、面板、暂停时 updateBattle 根本不跑，选招菜单也不算）
      const live = (st0 === 'run' || st0 === 'act') && (typeof dialog === 'undefined' || !dialog) && (typeof sysPanel === 'undefined' || !sysPanel), dts = live ? Math.min(.1, Math.max(0, +dt || 0)) : 0;
      M.clk = (M.clk || 0) + dts;
      // R738：P2 开场喘息：按战斗时钟数（我方出手也算时间）
      if (M.breath > 0 && dts > 0) { M.breath -= dts; if (M.breath <= 0) { M.breath = 0; LOG.push(['breathEnd', +M.clk.toFixed(1)]); } }
      // 灵潮：按战斗时间涨（TIDE_SEC 秒涨满）；我方出手动画中最多涨到 98.5%（不会在自己打断的动作里被涨满）
      if (M.mode === 'tide' && M.lock && dts > 0 && !M.rage && e.alive) { const inc = dts / (M.tide < WIN[0] ? (R666.TIDE_PRE || TIDE_PRE) : (R666.TIDE_SEC || TIDE_SEC)) * (R666.TIDE_MUL || 1);
        const heroAct = st0 === 'act' && b.active && b.active.side === 'hero';
        M.tide = heroAct ? Math.min(M.tide + inc, Math.max(M.tide, .985)) : M.tide + inc; if (M.tide >= 1) { M.tide = 0; M.ints = 0; M.flashT = nowS(); line('ywsm_full_1'); tideFull(b, M); try { floatText(e.x, e.y - 300, '灵潮回满', '#9dffb0', 46, 1.2, BRUSH); } catch (er) {} LOG.push(['full']); } }
      // 锁血期间首领不回血（灵潮回满 / 剑落回 5% 走 setBossHp）
      if (M.lock && e.alive) { if (e.hp > M.bhp) e.hp = M.bhp; else M.bhp = e.hp; }
      // 禁疗：血只降不升；禁疗期间倒下的人本场不能复活
      for (const u of heroes(b)) { if (u._r666dead && u.alive) { u.alive = false; u.hp = 0; ft(u, '无法复活', '#ff7a7a', 36); }
        if (!M.noheal) continue; if (!u.alive) { u._r666dead = 1; continue; }
        const c = M.caps.has(u) ? M.caps.get(u) : u.hp; if (u.hp > c) { u.hp = c; if (!u._r666nt || nowS() - u._r666nt > 1.2) { u._r666nt = nowS(); ft(u, '禁疗', '#ff7a7a', 36); } } M.caps.set(u, Math.min(c, u.hp)); }
      // 狂暴
      // R737b：首领已倒（或场上敌人全灭）就不再走狂暴计时——实测首领死后计时照走、把全队杀了判负
      if (M.enT0 && !M.enraged && e.alive && !(b && b.enemies && !b.enemies.some(x => x && x.alive))) { const left = ENRAGE - (nowS() - M.enT0); if (left <= ENRAGE_WARN && !M.enWarn) { M.enWarn = true; line('ywsm_enrage_warn'); LOG.push(['enrageWarn']); if (!M.soft) { M.soft = { spd: e.spd, atk: e.atk }; e.spd = e.spd * SOFT_SPD; e.atk = Math.round(e.atk * SOFT_ATK); try { floatText(e.x + 40, e.y - 360, '狂暴', '#ff7a6a', 56, 1.3, BRUSH); } catch (er) {} } } if (left <= 0) enrage(b, M); }
      // 护命：被保护的人自己的回合开始时减一
      if (b.state === 'menu' && b.active && b.active !== act0 && b.active._r666hm > 0) b.active._r666hm--;
      // P2→P3 变身开始那一刻：固定再扣全队 10%（必中）
      if (M.extra && window.R651) { const s = R651.st(e); if (s && s.trans) { M.extra = false; for (const P of alive(b)) hitHero(P, P.maxhp * TRANS_EXTRA, {}); LOG.push(['transExtra']); } }
    } catch (er) { console.warn('R666 tick', er); }
    return r; })(updateBattle);

  // ---------- 形态：P1/P2 由这里决定，不按血量（r651 按血量算形态；这里每帧在它画完后改回）----------
  function bodyQ(M) { if (!BJ || !M.e.alive) return null; const s = window.R651 && R651.st(M.e);
    if (M.body) { const q = clipAt(BJ, M.body.k, M.body.t0); if (q) return { q, front: M.body.front }; const nx = M.body.next; M.body = null; if (nx) { M.body = { k: nx, t0: nowS(), front: false }; return { q: clipAt(BJ, nx, M.body.t0), front: false }; } }
    if (M.mode === 'tide' && M.lock && s && !s.trans && (s.clip === 'idle' || s.clip === 'hit')) { const k = M.tide >= WIN[0] ? 'tide_gold' : M.tide >= .5 ? 'tide_mid' : 'tide_lo'; preClip('b', BJ, k); return { q: clipAt(BJ, k, M.loopT0 || 0), front: false }; }
    return null; }
  // R698：这几段一次性动作是按原站位（脚底 360,565）整屏画的 → 跟着首领实际脚底走（P1 挪到六芒星阵心），front = 在 drawFx 里画时另按 P1 本体缩放（drawUnit 里画时 r695 已整笔缩放）
  function relXf(e, front) { const dx = e.x - 360, dy = e.y - 565, k = front ? (e._r695k || 1) : 1; if (k !== 1) { ctx.translate(e.x, e.y); ctx.scale(k, k); ctx.translate(-e.x, -e.y); } return [dx, dy]; }
  function drawBody(M, Q, front) { if (!Q || !Q.q) return false; const q = Q.q, im = aimg('b/' + q.k + '/' + pad3(q.f + 1) + '.webp'); let L = im ? { im, x: q.c.x, y: q.c.y, w: q.c.w, h: q.c.h } : M._bl; if (!L) return false; M._bl = L;
    const e = M.e; ctx.save(); const [dx, dy] = relXf(e, front); if (e.hurt > .5) ctx.filter = 'brightness(1.5)'; ctx.drawImage(L.im, L.x + dx + (e.ox || 0), L.y + dy + (e.oy || 0), L.w, L.h); ctx.restore(); return true; }
  drawUnit = (orig => function (u) { let r; const b0 = B(), M0 = b0 && b0._r666;
    if (M0 && u === M0.e && BJ && M0.e.alive) { const Q = bodyQ(M0); M0._bq = Q; if (Q && (M0._bl || (Q.q && aimg('b/' + Q.q.k + '/' + pad3(Q.q.f + 1) + '.webp')))) { const a = ctx.globalAlpha; ctx.globalAlpha = 0; try { r = orig.apply(this, arguments); } finally { ctx.globalAlpha = a; } if (!Q.front) drawBody(M0, Q); }
      else { M0._bq = null; r = orig.apply(this, arguments); } }
    else r = orig.apply(this, arguments);
    try { const b = B(), M = b && b._r666; if (M && M.lock && u === M.e && window.R651) { const s = R651.st(u);
        if (s && !s.trans) { if (s.form !== M.form) { if (M.viaTrans && M.form === s.form + 1) s.pend = M.form; else { s.form = M.form; s.clip = 'idle'; s.t0 = nowS(); s.pend = 0; s.last = null; S.shake = 8; try { S.flash = .35; S.flashColor = '#e6c2ff'; } catch (e) {} } }
          else { s.pend = 0; if (M.viaTrans) M.viaTrans = false; } } } } catch (e) {}
    return r; })(drawUnit);

  // ---------- 画：灵潮条 + 玉玺（首领头顶）、七剑（我方头顶）、护命 / 禁疗标记（占位，等 R665）----------
  function headAnchor(e) { try { if (window.R655 && e._r655) { const bx = R655.boxOf(e); let pb = 0; try { const p = R655.plateXf && R655.plateXf(); if (p) pb = p.y + 96 * p.s; } catch (er2) {} if (bx) return { x: (bx.x0 + bx.x1) / 2, y: Math.max(pb + 40, bx.y0 - 4, 150) }; } } catch (er) {}
    return { x: e.x, y: Math.max(150, e.y - (e.h || 380) - 22) }; }
  const UI = n => aimg('ui/' + n + '.png');
  function drawTideArt(M) { const e = M.e, a = headAnchor(e), sc = .72, X = a.x - 180 * sc, Y = a.y + 14 - 72 * sc - 8 * sc, v = Math.max(0, Math.min(1, M.tide)), L0 = 44, R0 = 304, Wt = R0 - L0;
    const base = UI('bar_base'); if (!base) return false; const seg = (im, x0, x1) => { if (!im || x1 <= x0) return; ctx.drawImage(im, x0, 0, x1 - x0, 72, X + x0 * sc, Y, (x1 - x0) * sc, 72 * sc); };
    ctx.save(); ctx.drawImage(base, X, Y, 360 * sc, 72 * sc);
    const g0 = Math.round(L0 + Wt * WIN[0]), g1 = Math.round(L0 + Wt * WIN[1]), pv = Math.round(L0 + Wt * v);
    seg(UI('bar_fill'), L0, Math.min(pv, g0)); seg(UI('bar_gold'), g0, g1); if (pv > g0) seg(UI('bar_fill_gold'), g0, Math.min(pv, g1)); if (pv > g1) seg(UI('bar_fill'), g1, pv);
    const gs = UI('bar_gold_start'); if (gs) ctx.drawImage(gs, X + Math.round(Wt * WIN[0]) * sc, Y, 360 * sc, 72 * sc);
    if (M.flashT && nowS() - M.flashT < .6) { const fl = UI('bar_flash'); if (fl) { ctx.globalAlpha = 1 - (nowS() - M.flashT) / .6; ctx.drawImage(fl, X, Y, 360 * sc, 72 * sc); ctx.globalAlpha = 1; } }
    const ic = UI('ic_tide'); if (ic) { const br = M.seal && M.seal.broke && nowS() - M.seal.broke < .6; ctx.globalAlpha = br ? .35 : 1; ctx.drawImage(ic, X + 4, Y + 18 * sc, 34, 34); }
    ctx.restore(); return true; }
  // 作者 12-12：灵潮条雏形（代码画，等美术）——首领血条下一条：按伤害梯度从深红（早打断 = 近团灭）渐变到 80%–99% 亮金窗口（有效打断），最后 1% 红闪（涨满 = 回满血 + 大浪）。
  //   已涨到的部分亮、没涨到的部分暗；白色细线 = 当前灵潮。R666.BAR2 = false 换回 R665 旧条。
  function dmgCol(d) { const k = Math.max(0, Math.min(1, (d - .3) / .7)); return [Math.round(235 - 140 * k), Math.round(120 - 105 * k), Math.round(45 - 20 * k)]; }   // 30% 橙红 → 100% 深红
  function drawTideBar2(M) { const e = M.e, a = headAnchor(e), w = 200, h = 11, x = Math.round(a.x - 100), y = Math.round(a.y - 24), v = Math.max(0, Math.min(1, M.tide)), t = nowS();
    ctx.save(); ctx.fillStyle = 'rgba(12,6,10,.85)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    const N = 50; for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, um = (u0 + u1) / 2; let c;
      if (um >= WIN[1]) { const f = .5 + .5 * Math.sin(t * 14); c = [255, Math.round(40 + 60 * f), 40]; }
      else if (um >= WIN[0]) c = [255, 214, 92]; else c = dmgCol(crashDmg(um));
      const lit = um <= v; ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${lit ? 1 : .32})`; ctx.fillRect(x + w * u0, y, w * (u1 - u0) + .6, h); }
    // 窗口亮金描边 + 当前位置
    ctx.globalCompositeOperation = 'lighter'; const gw = v >= WIN[0] && v < WIN[1]; ctx.strokeStyle = `rgba(255,226,130,${gw ? .75 + .25 * Math.sin(t * 10) : .55})`; ctx.lineWidth = gw ? 2.4 : 1.4; ctx.strokeRect(x + w * WIN[0], y - 1, w * (WIN[1] - WIN[0]), h + 2);
    if (v >= WIN[1]) { ctx.fillStyle = `rgba(255,60,40,${.25 + .25 * Math.sin(t * 16)})`; ctx.fillRect(x - 4, y - 4, w + 8, h + 8); }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff'; ctx.fillRect(x + w * v - 1, y - 3, 2, h + 6);
    ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 1.2; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
    const ic = UI('ic_tide'); if (ic) { const br = M.seal && M.seal.broke && t - M.seal.broke < .6; ctx.globalAlpha = br ? .35 : 1; ctx.drawImage(ic, x - 34, y - 11, 30, 30); }
    ctx.restore(); }
  function drawTide(M) { const e = M.e; if (!e.alive) return; if (R666.BAR2 !== false) return drawTideBar2(M); if (drawTideArt(M)) return; const a = headAnchor(e), w = 220, h = 12, x = a.x - w / 2, y = a.y, t = nowS(), v = Math.max(0, Math.min(1, M.tide)), gold = v >= WIN[0] && v <= WIN[1];
    ctx.save(); ctx.globalAlpha = .92;
    ctx.fillStyle = 'rgba(16,8,24,.78)'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = 'rgba(201,163,90,.28)'; ctx.fillRect(x + w * WIN[0], y, w * (WIN[1] - WIN[0]), h);   // 金色窗口（底色）
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#3a2a7a'); g.addColorStop(.8, '#8a6ad8'); g.addColorStop(1, '#e8d8ff');
    ctx.fillStyle = gold ? '#ffd86a' : g; ctx.fillRect(x, y, w * v, h);
    if (gold) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,216,106,${.25 + .25 * Math.sin(t * 12)})`; ctx.fillRect(x - 4, y - 4, w + 8, h + 8); ctx.globalCompositeOperation = 'source-over'; }
    ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#fff2c0'; for (const q of WIN) ctx.fillRect(x + w * q - 1, y - 4, 2, h + 8);
    // 玉玺（占位：金色方印），随灵潮升高
    const sy = y - 26 - v * 14 + Math.sin(t * 2.2) * 3, sx = x + w + 22, br = M.seal && M.seal.broke && t - M.seal.broke < .8 ? t - M.seal.broke : -1;
    if (br < 0) { ctx.shadowColor = '#ffd86a'; ctx.shadowBlur = 10 + v * 18; ctx.fillStyle = '#c9a35a'; ctx.fillRect(sx - 14, sy - 14, 28, 28); ctx.shadowBlur = 0; ctx.fillStyle = '#3a2200'; ctx.font = `20px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('玺', sx, sy + 1); }
    else { ctx.fillStyle = '#c9a35a'; ctx.globalAlpha = 1 - br / .8; for (let i = 0; i < 4; i++) { const an = i * 1.57 + .7, d = br * 60; ctx.fillRect(sx + Math.cos(an) * d - 7, sy + Math.sin(an) * d - 7, 14, 14); } }
    ctx.restore(); }
  // 正式七剑（R665 07）：先画脚下红印（T 层），再画剑；每把剑记上一帧，没解码好就顶上一帧
  function swordClip(s, S2) { const n = 'S' + (s.i + 1), t = nowS(), T = s.T || 1;
    if (s.st === 'idle') return [null, clipAt(SWJ, n + '_idle', S2.born)];
    if (s.st === 'lit') { const a = SWJ.clips[n + '_T' + T + '_aim'], el = (t - s.t) * 24; if (a && el < a.n) return [clipAt(SWJ, 'T' + T + '_aim', s.t), clipAt(SWJ, n + '_T' + T + '_aim', s.t)];
      const t1 = s.t + (a ? a.n : 12) / 24; return [clipAt(SWJ, 'T' + T + '_red', t1), clipAt(SWJ, n + '_T' + T + '_red', t1)]; }
    if (s.st === 'lock') { if (s.ret && t >= s.ret) return [null, clipAt(SWJ, n + '_return', s.ret)];
      const bd = SWJ.clips[n + '_T' + T + '_bind'], el = (t - s.t) * 24; if (bd && el < bd.n) return [clipAt(SWJ, 'T' + T + '_bind', s.t), clipAt(SWJ, n + '_T' + T + '_bind', s.t)];
      return [null, clipAt(SWJ, n + '_gold', s.t)]; }
    if (s.st === 'fall') return [clipAt(SWJ, 'T' + T + '_fall', s.t), clipAt(SWJ, n + '_T' + T + '_fall', s.t)];
    return [null, null]; }
  function drawSwordsArt(b, M) { const S2 = M.sw; if (S2) { if (!S2.pre) { S2.pre = 1; for (let i = 1; i <= 7; i++) { preClip('sw', SWJ, 'S' + i + '_idle'); preClip('sw', SWJ, 'S' + i + '_gold'); } }
      const L = S2.arr.map(s => swordClip(s, S2)), fin = Math.min(1, (nowS() - S2.born) / .6); ctx.save(); ctx.globalAlpha *= fin;
      S2.arr.forEach((s, i) => { if (L[i][0]) s._lm = drawAt('sw', L[i][0], s._lm); });
      // 悬剑整体下移 SW_DY：Codex 剑位上半截被右上三张状态卡挡住；落剑在命中前回到原落点
      S2.arr.forEach((s, i) => { const q = L[i][1]; if (!q) return; let dy = SW_DY; if (/_fall$/.test(q.k)) dy = SW_DY * Math.max(0, 1 - q.f / Math.max(1, (q.c.hit || 14) - 1)); else if (/_return$/.test(q.k)) dy = SW_DY * (1 - q.f / q.c.n); s._ls = drawAt('sw', q, s._ls, dy); }); ctx.restore(); }
    if (M.mergeFx) { const q = clipAt(SWJ, M.mergeFx.k, M.mergeFx.t0); if (q) M.mergeFx._l = drawAt('sw', q, M.mergeFx._l); } }
  function drawSwords(b, M) { if (SWJ) return drawSwordsArt(b, M); const S2 = M.sw; if (!S2) return; const t = nowS(), fin = Math.min(1, (t - S2.born) / .8);
    for (const s of S2.arr) { if (s.st === 'gone' && !s.fall) continue; const p = swordPos(s.i); let x = p.x, y = p.y + Math.sin(t * 1.6 + s.i) * 4, ang = Math.PI / 2, col = '#9aaccc', gl = .55, len = 80;
      if (s.absorb) { const k = Math.min(1, (t - s.absorb.t0) / .9), e = M.e; x += (e.x - x) * k * k; y += (e.y - 300 - y) * k * k; gl = 1 - k * .7; }
      if (s.st === 'lit') { const tg = s.tgt && s.tgt.alive ? s.tgt : null; col = (s.i === 0 || s.i === 6) ? '#ff6a5a' : '#dff0ff'; gl = .8 + .2 * Math.sin(t * 8); len = 92;
        if (tg) { ang = Math.atan2(tg.y - tg.h * .55 - y, tg.x - x); ctx.save(); ctx.globalAlpha = .25 + .15 * Math.sin(t * 8); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tg.x, tg.y - tg.h * .55); ctx.stroke(); ctx.restore(); } }
      if (s.st === 'lock') { col = '#9a7a34'; gl = .5; }
      if (s.fall) { const k = Math.min(1, (t - s.fall.t0) / .36); x = s.fall.x0 + (s.fall.x1 - s.fall.x0) * k * k; y = s.fall.y0 + (s.fall.y1 - s.fall.y0) * k * k; ang = Math.atan2(s.fall.y1 - s.fall.y0, s.fall.x1 - s.fall.x0); gl = 1; len = 100; col = '#fff2c0'; }
      try { sword(x, y, ang, len, col, s.st === 'idle' ? 0 : gl, fin * (s.st === 'idle' ? .75 : 1)); } catch (e) {} } }
  function drawHmFx(u) { const F = u._r666hmFx; if (!HMJ) return false; let q = F ? clipAt(HMJ, F.k, F.t0) : null;
    if (!q && F && F.k === 'cast' && u._r666hm > 0) { u._r666hmFx = { k: 'idle', t0: nowS() }; q = clipAt(HMJ, 'idle', u._r666hmFx.t0); }
    if (!q && u._r666hm > 0) { u._r666hmFx = { k: 'idle', t0: nowS() }; q = clipAt(HMJ, 'idle', u._r666hmFx.t0); }
    if (!q) { if (F && F.k !== 'idle') u._r666hmFx = null; return u._r666hm > 0; }
    const im = aimg('hm/' + q.k + '/' + pad3(q.f + 1) + '.webp') || (u._hmL && u._hmL.k === q.k ? u._hmL.im : null); if (!im) return true; u._hmL = { k: q.k, im };
    const k = ((u.h || 230) * .55) / (HMJ.anchor[1] - 286), fx0 = u.x + (u.ox || 0), fy0 = u.y + (u.oy || 0);
    ctx.drawImage(im, fx0 + (q.c.x - HMJ.anchor[0]) * k, fy0 + (q.c.y - HMJ.anchor[1]) * k, q.c.w * k, q.c.h * k); return true; }
  function drawMarks(b, M) { const t = nowS(); for (const u of heroes(b)) { if (u.alive || (u._r666hmFx && u._r666hmFx.k === 'trigger')) drawHmFx(u); }
    if (UI('ic_hm') && UI('ic_noheal')) { for (const u of heroes(b)) { if (!u.alive) continue; const x = u.x + (u.ox || 0), y = u.y + (u.oy || 0) - Math.min(u.h || 220, 320) - 6; let i = 0;
        if (u._r666hm > 0) ctx.drawImage(UI('ic_hm'), x + 34 + (i++) * 34, y, 32, 32); if (M && M.noheal) ctx.drawImage(UI('ic_noheal'), x + 34 + (i++) * 34, y, 32, 32); } return; }
    for (const u of heroes(b)) { if (!u.alive) continue; const x = u.x + (u.ox || 0), y = u.y + (u.oy || 0);
      if (u._r666hm > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .5 + .2 * Math.sin(t * 3); ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y - 4, 70, 22, 0, 0, 7); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.font = `22px ${BRUSH}`; ctx.textAlign = 'center'; textOutline('护', x + 58, y - (u.h || 220) + 10, '#ffd86a', '#3a2200', 4); ctx.restore(); }
      if (M && M.noheal) { ctx.save(); ctx.font = `20px ${BRUSH}`; ctx.textAlign = 'center'; ctx.globalAlpha = .85; textOutline('禁', x - 58, y - (u.h || 220) + 10, '#ff8a7a', '#2a0000', 4); ctx.restore(); } } }
  function enLayer(M, k) { const q = clipAt(BJ, k, M.enFx); if (!q) return; const im = aimg('b/' + k + '/' + pad3(q.f + 1) + '.webp') || (M['_e' + k]); if (!im) return; M['_e' + k] = im; ctx.drawImage(im, q.c.x, q.c.y, q.c.w, q.c.h); }
  drawFx = (orig => function (layer) { try { const b = B(), M = b && b._r666; if (!(layer || 0) && M && M.enFx && BJ) enLayer(M, 'en_back'); } catch (e) {}
    const r = orig.apply(this, arguments); try { const b = B(), M = b && b._r666; if ((layer || 0) === 1 && M && M.enFx && BJ) enLayer(M, 'en_front'); } catch (e) {} return r; })(drawFx);
  drawUnit = (orig => function (u) { const b = B(), M = b && b._r666; if (!(M && M.enFx && u && u.side === 'hero')) return orig.apply(this, arguments);
    const f = (nowS() - M.enFx) * 24, a = Math.max(0, Math.min(1, 1 - (f - 34) / 19)); ctx.save(); ctx.globalAlpha *= a; try { return orig.apply(this, arguments); } finally { ctx.restore(); } })(drawUnit);
  drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    try { const b = B(); if ((layer || 0) === 1 && b && b.state !== 'end') { const M = b._r666; if (M && M._bq && M._bq.front) drawBody(M, M._bq, true);
        if (M && M._bq && M._bq.q && BJ.clips[M._bq.q.k + '_fx']) { const q = M._bq.q, k = q.k + '_fx', c = BJ.clips[k], f = Math.min(q.f, c.n - 1), im = aimg('b/' + k + '/' + pad3(f + 1) + '.webp') || (M._fxl && M._fxl.k === k ? M._fxl.im : null);
          if (im) { M._fxl = { k, im }; ctx.save(); const [dx, dy] = relXf(M.e, true); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(im, c.x + dx, c.y + dy, c.w, c.h); ctx.restore(); } } if (M) { if (M.mode === 'tide' && M.lock) drawTide(M); if (!wxOn()) drawSwords(b, M); }
        if (heroes(b).some(u => u._r666hm > 0 || u._r666hmFx) || (M && M.noheal)) drawMarks(b, M); } } catch (e) {}
    return r; })(drawFx);

  // ---------- 首领测试条（r640）上的按钮：只测试版 ----------
  function forceMode(m) { const b = B(), M = b && b._r666; if (!M) { R666.next = m; try { toast('下一场殷无赦开战进' + (m === 'tide' ? '托玺' : '持剑'), 1600); } catch (e) {} return; }
    if (!M.lock) { try { toast('已进 P3，不再锁血'); } catch (e) {} return; } clearMinion(b, M);
    if (m === 'tide') { if (M.mode === 'tide') return; enterTide(b, M, true, M.sw && M.sw.arr.some(s => s.st !== 'gone') ? 'sheathe' : 'sheathe_e'); }
    else { if (M.mode === 'sword') return; const d = M.mode === 'tide' ? playBody(M, 'draw') : 0; if (d) { M.mode = 'switch'; setTimeout(() => { if (B() === b && b._r666 === M) { enterSword(b, M, false); M.body = null; } }, d * 1000 - 40); } else enterSword(b, M, false); } }
  function tideGold() { const M = B() && B()._r666; if (!M || M.mode !== 'tide') { try { toast('现在不是托玺'); } catch (e) {} return; } M.tide = .87; }
  function answer() { const M = B() && B()._r666; let s = '没有待答的口谕';
    if (M && M.mode === 'tide') s = '托玺 · 灵潮 ' + Math.round(M.tide * 100) + '% · 已连续打断 ' + M.ints;
    else if (M && M.sw) { const p = M.sw.pend != null ? M.sw.arr[M.sw.pend] : null; const L = M.sw.arr.map(x => x.st === 'lock' ? '镇' : x.st === 'gone' ? '落' : x.st === 'lit' ? '亮' : '·').join('');
      s = (p ? '第 ' + (p.i + 1) + ' 把口谕答案：' + TYPE_N[p.type] + (p.type === 'wx' && M.minion ? '（阴兵属' + WXN().WX[M.minion._wx].n + '，用' + WXN().WX[Object.keys(WXN().KE).find(k => WXN().KE[k] === M.minion._wx)].n + '打）' : '') : '当前无口谕') + ' · 七剑 ' + L; }
    try { toast(s, 4200); } catch (e) {} return s; }
  function enrageSoon() { const M = B() && B()._r666; if (!M) { try { toast('先进殷无赦的战斗'); } catch (e) {} return; } M.enT0 = nowS() - (ENRAGE - 10); }
  function mountBar() { const bar = document.getElementById('r640bar'); if (!bar) return false; if (bar.querySelector('[data-r666]')) return true;
    for (const [t, f] of [['托玺', () => forceMode('tide')], ['持剑', () => forceMode('sword')], ['灵潮→金', tideGold], ['口谕答案', answer], ['狂暴前10秒', enrageSoon]]) { const x = document.createElement('button'); x.textContent = t; x.dataset.r666 = 1; x.onclick = f; bar.insertBefore(x, bar.firstChild); }
    // 12-11 修：r640「下一形态」只把血压到门槛，但 P1/P2 锁血期间形态由这里定（每帧把 r651 的 pend 清掉）→ 殷无赦一直停在 P2、血却一路掉到「第 5 / 5 形态」。
    //   锁血中改走正式流程：P1 托玺 → 直接触发暴怒（R698 五拍转 P2）；P2 持剑 → 按「七剑归一成功」解锁（不扣血）→ r651 t2 变身进 P3；P3 起照旧按血量换形态。
    const nb = [...bar.querySelectorAll('button')].find(x => x.textContent === '下一形态' && !x.dataset.r666n);
    if (nb) { nb.dataset.r666n = 1; const o = nb.onclick; nb.onclick = function () { const b = B(), M = b && b._r666;
        // 12-11 修：P3 / P4 要点两次——r640 按血量推算「现在第几形态」，首领蜕鳞 / 再生把血回到门槛以上时，点一次只把血压回本形态。
        //   解锁后先把血对齐到当前实际形态的范围（形态以 r651 为准），再交给 r640 压到下一形态门槛 → 点一次必进下一形态（照常走 r651 变身流程）。
        if (M && !M.lock && M.e && M.e.alive && !OFF()) { try { const e = M.e, s = window.R651 && R651.st(e); if (s) { if (s.trans) { try { toast('等这次变身演完再换'); } catch (er) {} return; }
              if (s.form < 4) { const top = Math.max(1, Math.floor(e.maxhp * (1 - s.form / 5)) - 1); if (Math.floor((1 - Math.max(0, e.hp) / e.maxhp) * 5) !== s.form) e.hp = top; } } } catch (er) {} return o && o.apply(this, arguments); }
        if (!M || !M.lock || !M.e || !M.e.alive || OFF()) return o && o.apply(this, arguments);
        const e = M.e, s = window.R651 && R651.st(e); if (s && s.trans) { try { toast('等这次变身演完再换'); } catch (er) {} return; }
        if (M.mode === 'tide') { M.ints = Math.max(M.ints, INT_RAGE - 1); M.rage = true; M.stagger = 0; e.gauge = Math.max(e.gauge || 0, 100); LOG.push(['test', 'p1→p2']); try { toast('第 2 / 5 形态（暴怒 → 御驾·亲征）', 1600); } catch (er) {} return; }
        if (M.mode === 'sword') { clearMinion(b, M); M.mode = 'free'; M.lock = false; M.noheal = false; M.caps.clear(); M.sw = null; M.extra = false; M.mergeFx = null; M.body = null;
          e.hp = Math.max(1, Math.floor(e.maxhp * LOCK) - 1); M.bhp = e.hp; startEnrage(M); LOG.push(['test', 'p2→p3']); try { toast('第 3 / 5 形态', 1600); } catch (er) {} return; }
        try { toast('正在换架势，稍等再点'); } catch (er) {} }; }
    return true; }
  { let n = 0; const iv = setInterval(() => { if (mountBar() || ++n > 60) clearInterval(iv); }, 500); }

  // P2 显示名
  { let n = 0; const iv = setInterval(() => { try { const ix = window.R651 && R651.ix(); if (ix && ix.forms && ix.forms[1]) { if (!OFF()) ix.forms[1].name = P2_NAME; clearInterval(iv); } } catch (e) {} if (++n > 120) clearInterval(iv); }, 500); }

  // R665 素材到了要换的占位：
  //   ART.tideBar / ART.seal（灵潮条框、玉玺、玺碎）→ drawTide；ART.sword_idle / lit / lock / fall → drawSwords（现为 drawSword 代码画）；
  //   ART.minion（点卯阴兵，现借 tw_bingjia 冰甲残兵）→ spawnMinion；ART.huming（护命金环 / 图标）、禁疗标记 → drawMarks；暴怒全团大招（现借 fx3_burst_violet）→ doRage；七剑归一吸剑 → doMerge。
  const R666 = window.R666 = { OFF, next: null, LINES, LOG, MERGE, CONST: { LOCK, TIDE_ACTS, TIDE_PRE, TIDE_SEC, TIDE_DMG, TIDE_DMG_CAP, BREATH, WIN, BACKLASH, CRASH, INT_RAGE, RAGE_HP, SW1_DMG, FALL_DMG, FALL_HEAL, ORACLE_EVERY, TRANS_EXTRA, HM_TURNS, HM_COST, ENRAGE, ENRAGE_WARN, PRE_CAP, PRE_PEN, SOFT_SPD, SOFT_ATK, P2_NAME },
    st: () => { const b = B(); return b && b._r666; }, _: { line, hitHero, burst, ft, heroes, alive, isYws, wait, nowS, headAnchor }, enrageSoon, forceMode, tideGold, answer, line, classify, last: null,
    tideBreak: () => { const b = B(), M = b && b._r666; if (M && M.mode === 'tide') tideBreak(b, M); },   // R698 测试 / 录屏：直接算一次「打断砸玺」（同玩家在金色窗口里用控制 / 重击打中）
    CRASH, crashDmg, BREAK_K, canBreak, TIDE_MUL: 1, KEEP1: false, BAR2: true,
    WX5: true, _wx: { enterTide, startEnrage, clearMinion, setBossHp, lowBias, lowest } };   // R731：P2 五行剑（r731_ywsp2wx.js）用的内部接口；WX5 = false → 回到口谕猜谜旧版   // R698 测试 / 录屏：直接算一次「打断砸玺」（同玩家在金色窗口里用控制 / 重击打中）
})();
