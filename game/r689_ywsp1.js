// ================= R689 · 殷无赦 第一形态「临朝·托玺」重做（作者 12-10 定 P1 新玩法，只进测试版）=================
// 不改 r651 / r666 / r666b / r684：全部外挂（包装首领自己的 ai、enemyAct / applyDamage / updateBattle / doHeroAction / handleMenuTap / drawUnit / drawBattle / drawBattleMenu）。
// 「P1」= r666 托玺架势（battle._r666.mode === 'tide' 且锁血中）；原有灵潮条 / 85–95% 打断 / 反冲 / 回满 / 连续三次打断暴怒全部照旧（仍是主要伤害来源）。
// 首领在 P1 永不普攻我方：每次出手（r684 主轨 + 副轨都算）只放下面三招之一：
//   ① 召阴兵：召 1 个随机阴兵，场上最多 5 个。阴卒（单体）/ 阴骑（打后排）/ 冥判（弱群攻）/ 巫祝（给首领回血或护持）/ 锁魂使（短控一人）/ 校尉（肉盾）。
//      首领受伤减免：每个活着的阴兵 −5%、每个活着的校尉 −20%（巫祝护持再 −10%），最多 −60%；首领身上挂小牌「护驾 -25%」。
//   ② 圣旨谕令：点一名我方，两回合（他自己的两个回合）不能用「仙术」；普攻 / 防御 / 道具照常。仙术令牌变灰 + 「圣旨禁」，人头顶悬一道圣旨。不会连放两次。
//   ③ 御赐兵符：场上 ≥2 个阴兵且没有兵符生效时才能放：全体阴兵攻击 ×2、速度 +50%，持续首领接下来的 2 次出手，阴兵身上金焰。
//   场上不满 5 个时权重 召兵 50 / 圣旨 25 / 兵符 25（不合法的剔掉后按比例重分）。
//   满 5 个：满员后第一次出手 → 字幕「满朝文武在此——灵潮，起！」+ 圣旨或兵符；下一次出手时仍是 5 个 → 强制「灵潮崩」：
//     我方每人扣最大血 80%，最少留 1 血（不团灭），不可打断（首领硬直中也照放），阴兵不死，灵潮条归零重涨。
//   离开 P1（暴怒进持剑 / 超时进 P3 等）：阴兵退朝消失，圣旨 / 兵符解除。
// 占位特效（等正式素材）：召兵 = 首领「点卯」动作 + fx3_burst_violet；圣旨 = 首领「朕言即律」动作 + 借 r651/fx/p1_skill 第 22 帧里那道金色圣旨（裁出来飞到目标头顶）；
//   兵符 = 首领「冥印镇压」动作 + fx3_burst_gold + 阴兵身上 r410/body_aura_5 金焰；灵潮崩 = 首领「退朝」动作 + fx3_sun_gold / fx3_burst_gold。
//   TODO(美术)：冥判 / 巫祝 / 锁魂使 还没有专属阴兵图，暂借 r666/e 的阴卒 / 阴骑 / 校尉加色相滤镜（见 TYPES.tint），出图后换 art。
// R692（12-11 作者定）：P1 随机池加第四招「大圣旨·朕言即律」——全队各自 2 个回合不得施展仙术（同单体圣旨的封印界面）；出手那一刻身上有免控（林雪「冰心」= bx.ctrlImm）的人不受，飘「免」。
//   权重 10（低）；距上次大圣旨至少 4 次首领出手；不与单体圣旨前后相连（两边都挡）。喊话专用旧版「朕言即律」原配音 yws_p1_skill；单体圣旨不变（仍是新配两句）。
// R695（12-11）：阴兵换 Codex R687F v2 六类正式图（升起 / 待机 / 普攻 / 三职技能 / 受击 / 消散，光层 lighter），站到 Codex R687A「六芒星灵潮阵」的五个角上（首领挪到阵心，
//   阴兵永远画在首领之上、点选热区放大、与首领重叠先选阴兵）；灵潮视觉换六芒星阵（哪几个角有兵亮哪几角 + 回玺灵脉；满员警告 = 第六角蓄满；灵潮崩 = 强制爆发，第 60 帧落光柱结算）。画和素材在 r695_ywsol.js。
//   普攻：阴卒「阴枪突刺」/ 阴骑「冥骑冲阵」（打后排）/ 校尉「斩旗刀」/ 冥判「判笔点魂」/ 巫祝「铃杖」/ 锁魂使「钩链」；
//   三职技能（和普攻轮流，先放技能）：冥判「生死簿·勾名」弱群攻 + 勾名（被勾的人再挨阴兵 2 下各 +20%）；巫祝「招魂铃」回首领 2.5% + 回在场阴兵 15%（首领满血则改「巫祝护持」）；锁魂使「锁魂」控一人（行动条压回）。
// 测试：window.R689.log（每次出手 / 关键事件都记），R689.stats() 汇总，R689.CFG 可调；R689_OFF = true 或网址带 ?r689off 整个停用。
(function () {
  const OFF = () => { try { return !!window.R689_OFF || /[?&]r689off\b/.test(location.search); } catch (e) { return false; } };
  if (window.R689 || typeof enemyAct !== 'function' || typeof updateBattle !== 'function' || typeof applyDamage !== 'function') return;

  const CFG = { MAX: 5, W: { zhao: 50, zhi: 25, fu: 25 }, RED_SOL: .05, RED_XW: .2, RED_WZ: .1, RED_CAP: .6, SEAL_TURNS: 2, FU_ACTS: 2, FU_ATK: 2, FU_SPD: 1.5, BURST: .8, WZ_HEAL: .025, LOCK_GAUGE: -45, DZ_EVERY: 4 };
  CFG.W.dzhi = 10;   // R692：大圣旨「朕言即律」进 P1 随机池（权重低；距上次大圣旨至少 4 次首领出手；不与单体圣旨相连）
  // R722（作者 12-12 灵潮最终机制）：圣旨·禁仙术不再随机放——开场第一手固定放一次全团「朕言即律」，之后只在我方「太早打断」灵潮时按概率放（r666 置 P.dzNext）；单体圣旨也退出随机池
  CFG.W.zhi = 0; CFG.W.dzhi = 0; CFG.OPEN_DZ = true;
  // 阴兵：art = r666/e 下现成的图（zu 阴卒 / qi 阴骑 / xiaowei 校尉）；tint = 没有专属图的暂借色相滤镜（TODO 美术）
  const TYPES = {
    zu: { n: '阴卒', art: 'zu', ct: 'zu', w: 22, hp: 1.2, h: 240, sk: ['阴枪突刺'], m: 1 },
    qi: { n: '阴骑', art: 'qi', ct: 'qi', w: 18, hp: 1.2, h: 245, sk: ['冥骑冲阵'], m: 1.1 },
    pan: { n: '冥判', art: 'zu', ct: 'mingpan', tint: 'hue-rotate(150deg) saturate(1.5)', w: 15, hp: .9, h: 240, sk: ['判笔点魂', '生死簿·勾名'], m: .6 },   // tint = 旧占位（R695 素材没到时才用）
    wu: { n: '巫祝', art: 'zu', ct: 'wuzhu', tint: 'hue-rotate(75deg) saturate(1.3) brightness(1.08)', w: 15, hp: .9, h: 232, sk: ['铃杖', '招魂铃'], m: .5 },
    suo: { n: '锁魂使', art: 'qi', ct: 'suohun', tint: 'hue-rotate(215deg) saturate(1.6)', w: 15, hp: 1.0, h: 245, sk: ['钩链', '锁魂'], m: .6 },
    xw: { n: '校尉', art: 'xiaowei', ct: 'xiaowei', w: 15, hp: 2.4, h: 300, sk: ['斩旗刀'], m: .8 },
  };
  Object.assign(CFG, { MARK: 2, MARK_MUL: 1.2, WZ_SOL: .15, BOSS_P1: [205, 495] });   // R699：实际站位由 R695.hex.bossFoot() 给（R695 LAY.foot：画面左后方，阵在他身前偏右），这里只是素材没到时的后备   // R695：勾名 2 下 ×1.2；招魂铃回阴兵 15%；P1 首领脚点挪到六芒星阵心（玉玺对上 Codex 阵的玺心 512,187）
  const R6 = () => (window.R695 && R695.meta() && R695.hex.meta()) ? window.R695 : null;
  const slotXY = i => { const A = R6(), p = A && A.hex.pos(i); return p ? p : SLOT[i]; };
  const SLOT = [[520, 642], [548, 516], [150, 616], [175, 470], [455, 455]];   // 首领（脚下约 330,555）两侧列班；右缘不压我方出手圆盘（圆盘左缘约 590）
  const LN = {
    zhao: ['来人——护驾。', '朕的臣子，都给朕站出来。', '点卯。上殿。'],
    zhi: ['圣旨到——此人仙术，朕不准。', '朕言即律。你，不得施法。'],
    dzhi: ['朕说的话，便是此间的天理。'],   // R692：大圣旨专用 = 旧版「朕言即律」原配音（yws_p1_skill）；单体圣旨不用
    fu: ['御赐兵符——阴兵听令，给朕杀！', '兵符在此，众卿还等什么？'],
    warn: '满朝文武在此——灵潮，起！',
    burst: ['灵潮——崩！', '朝堂之上，跪下。'],
  };

  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const nowS = () => performance.now() / 1000;
  const R = a => a[Math.floor(Math.random() * a.length)];
  const heroes = b => ((b && (b.heroes || [b.P])) || []).filter(Boolean);
  const aliveH = b => heroes(b).filter(u => u.alive);
  const wait = ms => (typeof sleep === 'function' ? sleep(ms) : new Promise(r => setTimeout(r, ms)));
  const ft = (x, y, t, c, s, l) => { try { floatText(x, y, t, c, s || 40, l || 1.1, typeof BRUSH !== 'undefined' ? BRUSH : undefined); } catch (e) {} };
  const pfx = (k, o) => { try { if (typeof fx === 'function') fx(k, o); } catch (e) {} };
  const LOG = [];
  const log = (a, o) => { const r = Object.assign({ t: +nowS().toFixed(2), a }, o || {}); LOG.push(r); if (LOG.length > 2000) LOG.shift(); return r; };
  function say(text, dur) { try { const A = window.R657; if (A && A.SUB) { Object.assign(A.SUB, { who: '殷无赦', text, t0: nowS(), dur: dur || Math.max(2.4, text.length * .28 + 1) }); return; } } catch (e) {} try { toast('殷无赦：' + text, 2600); } catch (e) {} }
  // ---------- 配音（12-11 小云雀 Seed Audio 1.5，挂 ref_yinwushe 参考音 = P1 人形帝王声线，干声，响度 -16 LUFS 同 ywsm_tide_*）----------
  // 每句台词 3 个候选：r657/vo/<键>_c1..c3.mp3，游戏默认用 VOPICK 那一个（复制成 r657/vo/<键>.mp3）；其余候选进声音测试（VOICE_LAB）。
  // 走 R657.vo 单声道排队：殷无赦自己的话永不叠；字幕随配音一起出（R657 画）。召兵 / 圣旨 / 兵符 = yws_p1n_*（排队超 1.2 秒作废）；满员警告 / 灵潮崩 = ywsm_p1n_*（必念）。
  const VO = { zhao: ['yws_p1n_zhao_1', 'yws_p1n_zhao_2', 'yws_p1n_zhao_3'], zhi: ['yws_p1n_zhi_1', 'yws_p1n_zhi_2'], dzhi: ['yws_p1_skill'], fu: ['yws_p1n_fu_1', 'yws_p1n_fu_2'], warn: 'ywsm_p1n_warn', burst: ['ywsm_p1n_burst_1', 'ywsm_p1n_burst_2'] };
  const VODUR = { "yws_p1n_zhao_1": 2.53, "yws_p1n_zhao_2": 3.76, "yws_p1n_zhao_3": 2.46, "yws_p1n_zhi_1": 5.25, "yws_p1n_zhi_2": 4.0, "yws_p1n_fu_1": 4.78, "yws_p1n_fu_2": 3.32, "ywsm_p1n_warn": 4.55, "ywsm_p1n_burst_1": 1.96, "ywsm_p1n_burst_2": 2.64 };   // 键 → 秒（默认候选的时长）
  const VOPICK = { "yws_p1n_zhao_1": 1, "yws_p1n_zhao_2": 3, "yws_p1n_zhao_3": 3, "yws_p1n_zhi_1": 1, "yws_p1n_zhi_2": 3, "yws_p1n_fu_1": 4, "yws_p1n_fu_2": 1, "ywsm_p1n_warn": 2, "ywsm_p1n_burst_1": 2, "ywsm_p1n_burst_2": 3 };   // 键 → 默认用第几个候选
  const VODESC = { "yws_p1n_zhao_1": ["沉声召唤，来人拉长、威严地向殿外传唤，停顿，护驾冷硬下令，不慌不忙", "从容傲慢，来人声音洪亮传遍大殿，护驾两个字压低、斩钉截铁", "冷冷开口，像随手一挥袖，护驾带一丝轻蔑的笑意"], "yws_p1n_zhao_2": ["傲然下令，声音浑厚洪亮，都给朕站出来一字一顿", "居高临下，像对满殿阴魂发号施令，后半句加重", "缓慢威严，前半句平静，后半句骤然加重喝令"], "yws_p1n_zhao_3": ["冷淡简短，点卯之后停顿，上殿干脆有力", "慢条斯理，像在金殿上例行点名，带一点不耐烦", "低沉威压，两个词都一字一顿，掷地有声"], "yws_p1n_zhi_1": ["宣旨般拖长圣旨到，停顿，后半句冷冷宣判，朕不准重重落下", "庄严高声宣圣旨到，后半句转为轻蔑的冷声", "圣旨到气势磅礴，后半句低沉缓慢、不容置疑"], "yws_p1n_zhi_2": ["平静冷傲，朕言即律一字一顿，你之后停顿，像点名罪臣，末句冷冷落下", "淡然，带一丝讥诮，你字加重，不得施法轻描淡写却不容违抗", "低沉威压，慢慢地说，最后四个字咬得很重"], "yws_p1n_fu_1": ["高举兵符号令三军，御赐兵符庄严有力，阴兵听令洪亮，给朕杀暴喝", "先沉声宣令，越说越激昂，最后给朕杀怒吼而出", "威严冷厉，节奏紧凑，给朕杀短促狠绝", "12-12 音色统一重录（原候选1 音色偏离 P1 主流）：威严下令，破折号处顿一下，「给朕杀」重音落下去，不吼"], "yws_p1n_fu_2": ["傲然，后半句带不耐烦的讥诮催促", "缓慢冷笑，众卿还等什么像在斥责群臣迟缓", "低沉威压，兵符在此掷地有声，后半句陡然加重"], "ywsm_p1n_warn": ["气势磅礴，由沉到扬，满朝文武在此威严宣告，停顿，灵潮，起如施法号令，越来越响", "缓慢而骄傲，像在展示满殿臣子，最后起字拉长、气势冲天", "低沉开口，逐渐蓄力，灵潮之后停顿，起字爆发"], "ywsm_p1n_burst_1": ["灵潮拉长蓄力，停顿，崩字暴喝炸开", "灵潮低沉压迫，崩字斩钉截铁、短促有力的怒喝", "声如雷霆，灵潮——崩一气呵成，崩字最响"], "ywsm_p1n_burst_2": ["低沉威压，朝堂之上缓慢，跪下重重落下，不容反抗", "冷冷开口，跪下两个字带着怒意喝出", "居高临下，平静而冷酷，跪下轻声却令人胆寒"] };   // 键 → [候选1语气, 候选2语气, 候选3语气]（小云雀提示词原话）
  function voReg() { try { const A = window.R657, D = A && A.D && A.D.vo; if (!D) return false; for (const g in VO) { const ks = [].concat(VO[g]), ts = [].concat(LN[g]); ks.forEach((k, i) => { if (!D[k] && VODUR[k]) D[k] = ['殷无赦', ts[i], VODUR[k]]; }); } return true; } catch (e) { return false; } }
  voReg();
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []); for (const g in VO) { const ks = [].concat(VO[g]), ts = [].concat(LN[g]); ks.forEach((k, i) => (VODESC[k] || []).forEach((d, j) => L.push({ group: '殷无赦·P1 新招喊话 配音候选（小云雀 12-11）', name: ts[i].slice(0, 10) + ' 候选' + (j + 1) + (VOPICK[k] === j + 1 ? '（游戏默认）' : ''), desc: '“' + ts[i] + '” ' + d, src: 'r657/vo/' + k + '_c' + (j + 1) + '.mp3' }))); } } catch (e) {}
  // 喊一句：g = 招名；返回实际说的台词。有配音 → R657.vo（字幕跟着配音出）；没有 → 只出字幕（旧做法）
  function shout(g, dur) { const ks = [].concat(VO[g]), ts = [].concat(LN[g]), i = Math.floor(Math.random() * ts.length);
    try { const A = window.R657; if (voReg() && A.D.vo[ks[i]] && typeof A.vo === 'function') { A.vo(ks[i]); log('vo', { k: ks[i] }); return ts[i]; } } catch (e) {}
    say(ts[i], dur); return ts[i]; }
  // 殷无赦正在说话（或队里有他的话）就先等着，最多 ms 毫秒——出招喊话不被排队作废，也不和上一句叠
  async function vIdle(ms) { const t0 = performance.now(); try { while (window.R657 && R657.busy && R657.busy() && performance.now() - t0 < ms) await wait(80); } catch (e) {} }

  // ---------- 状态 ----------
  // b._r689 = { e, sol: [], last, warned, fu: null | { n }, wz: 0, acts }
  const M6 = b => b && b._r666;
  function p1(b) { const M = M6(b); return !!(M && M.e && M.e.alive && M.lock && M.mode === 'tide' && !M.enraged && !OFF()); }
  const solAlive = P => P.sol.filter(u => u.alive);
  function st(b) { const M = M6(b); if (!M || !M.e) return null; let P = b._r689; if (!P || P.e !== M.e) P = b._r689 = { e: M.e, sol: [], last: null, warned: false, fu: null, wz: 0, acts: 0, bigAt: -99, hex: window.R695 ? R695.hex.make() : null }; return P; }
  function reduction(P) { let r = 0; for (const u of solAlive(P)) r += u._r689.t === 'xw' ? CFG.RED_XW : CFG.RED_SOL; if (P.wz > 0) r += CFG.RED_WZ; return Math.min(CFG.RED_CAP, r); }

  // ---------- 素材 ----------
  const IM = {}, img = p => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = p; } return im.complete && im.naturalWidth ? im : null; };
  const eimg = p => img('r666/e/' + p + '.webp?v=1');   // 与 r666b 同一网址（共用缓存）
  let EJ = null; fetch('r666/e.json?v=1').then(r => r.json()).then(j => { EJ = j; }).catch(() => {});
  const SCROLL = 'r651/fx/p1_skill/022.jpg', SC_CROP = [600, 130, 650, 260];   // 借「朕言即律」第 22 帧里那道金色圣旨（黑底，滤色叠加）
  const AURA = 'r410/body_aura_5.webp';   // 金焰
  function preload() { img(SCROLL); img(AURA); if (window.R695) return; for (const a of ['zu', 'qi', 'xiaowei']) for (const c of ['idle', 'attack', 'hit', 'death']) eimg(a + '/' + c); }

  // ---------- 阴兵 ----------
  function pickType() { const ks = Object.keys(TYPES), tot = ks.reduce((s, k) => s + TYPES[k].w, 0); let r = Math.random() * tot; for (const k of ks) { r -= TYPES[k].w; if (r <= 0) return k; } return ks[0]; }
  function spawn(b, P, t) { const used = new Set(solAlive(P).map(u => u._r689.slot)), busy = new Set(P.sol.map(u => u._r689.slot)), ord = R6() ? [0, 1, 2, 3, 4] : t === 'xw' ? [2, 0, 1, 3, 4] : [0, 1, 2, 3, 4], slot = ord.find(i => !busy.has(i)) ?? ord.find(i => !used.has(i));   // 正在消散的那一角先不占
    if (slot == null) return null;   // R695：六芒星按 Codex 召兵次序 1→5 占角（旧版：校尉先站前排）
    let m; try { m = makeEnemy('tw_bingjia', 6); } catch (e) { return null; }
    const T = TYPES[t], hp = Math.round(m.maxhp * T.hp), spd = m.spd || 9;
    const xy = slotXY(slot), u = unit(Object.assign({}, m, { side: 'enemy', name: T.n, key: 'r689_' + t, x: xy[0], y: xy[1], hp, maxhp: hp, h: T.h, gauge: 45 + Math.random() * 30,   /* R739：升起后很快先放一招技能（原 0–30） */ spd,
      def: t === 'xw' ? Math.round((m.def || 0) * 1.6) : m.def, _r689: { t, slot, art: T.art, spd0: spd, clip: t === 'xw' ? 'skill' : 'idle', t0: nowS() } }));
    u.ai = async (en, bb) => { try { await solAct(en, bb); } catch (er) { console.warn('R689 sol', er); } return true; };
    if (P.fu) applyFu(u, true);
    b.enemies.push(u); b.units.push(u); P.sol.push(u);
    const A = R6(); if (A) { A.attach(u, 'n', T.ct); A.pre('n', T.ct); if (P.hex) A.hex.light(P.hex, slot); ft(u.x, u.y - u.h - 40, T.n, '#d9b8ff', 40); }   // R695：Codex 升起（自带紫焰光层）+ 这一角点亮
    else { try { particleBurst(u.x, u.y - 120, 40, ['#9a7acc', '#fff', '#5a3a8a'], 380, .8, 7); } catch (e) {} pfx('fx3_burst_violet', { x: u.x, y: u.y - 110, scale: .9, alpha: 1.3 }); ft(u.x, u.y - u.h - 60, T.n, '#d9b8ff', 40); }
    return u; }
  function removeLater(b, P, u, ms) { setTimeout(() => { try { for (const L of [b.enemies, b.units]) { const i = L.indexOf(u); if (i >= 0) L.splice(i, 1); } const i = P.sol.indexOf(u); if (i >= 0) P.sol.splice(i, 1); } catch (e) {} }, ms); }
  function dismiss(b, P, why) { const n = solAlive(P).length; for (const u of solAlive(P)) { u.alive = false; u.hp = 0; if (!u._r695) { try { particleBurst(u.x, u.y - 120, 24, ['#9a7acc', '#fff'], 300, .7, 6); } catch (e) {} } u._r689.gone = 1; removeLater(b, P, u, u._r695 ? 1600 : 900); }
    if (P.hex) { P.hex.on = false; for (let i = 0; i < 5; i++) P.hex.tgt[i] = 0; P.hex.hold = false; P.hex.ch = null; }
    P.fu = null; P.wz = 0; P.warned = false; for (const h of heroes(b)) { h._r689seal = 0; h._r689cur = false; } if (n) log('dismiss', { why, n }); }
  function applyFu(u, on) { u._r689.fu = !!on; u.spd = u._r689.spd0 * (on ? CFG.FU_SPD : 1); }

  // 阴兵出手：R695 = Codex 动作（按动作事件帧结算、播完收手）；素材没到 = 旧占位（第 14 帧结算）
  function hurt(u, H, mult) { if (!H || !H.alive) return; let { d, crit } = dmgCalc(u, H, mult, .05);
    if (H._r695mark > 0) { d = Math.round(d * CFG.MARK_MUL); H._r695mark--; }
    if (H.buffs && H.buffs.def) { d = Math.round(d * .4); delete H.buffs.def; ft(H.x, H.y - H.h - 10, '格挡', '#9fd3ff', 34); } else if (H.buffs && H.buffs.shield) d = Math.round(d * .5);
    applyDamage(H, d, crit); }
  const CASTER = new Set(['pan', 'wu', 'suo']);
  const SK2 = { zu: '破阵连刺', qi: '踏阵冲锋', xw: '军旗号令' };
  async function solAct(u, b) { const P = b._r689; if (!P || !p1(b) || !u.alive) return; const S5 = u._r689, t = S5.t, T = TYPES[t], hs = aliveH(b); if (!hs.length) return;
    const k = (P.fu ? CFG.FU_ATK : 1) * (u._r739buff > 0 ? 1.5 : 1), e = P.e, M = M6(b), hasSk = CASTER.has(t) || !!(u._r695 && u._r695.g), sk = hasSk && ((S5.n = (S5.n || 0) + 1) % 2 === 1);   // 三职：技能 / 普攻轮流（先放技能）
    // R739（12-13 作者：「鬼兵技能完全看不到」）：阴卒 / 阴骑 / 校尉原来只会普攻——R729 鬼兵新素材三类都有技能动作 + 光层（连刺 / 冲阵 / 军旗号令），现在六类都「先放技能、再和普攻轮流」
    if (u._r739buff > 0) u._r739buff--;
    let tl = [], tl2 = [], tgt = null;
    if (sk) { if (t === 'pan') tl = hs; else if (t === 'wu') { tl = [e]; tl2 = solAlive(P).filter(x => x !== u); } else if (t === 'xw') { tl = solAlive(P).filter(x => x !== u).slice(0, 2); if (!tl.length) tl = [u]; } else if (t === 'qi') { tgt = hs.slice().sort((a, c) => c.x - a.x)[0]; tl = [tgt]; } else { tgt = R(hs); tl = [tgt]; } }
    else { tgt = t === 'qi' ? hs.slice().sort((a, c) => c.x - a.x)[0] : R(hs); tl = [tgt]; }
    const A = window.R695 && u._r695 ? R695.play(u, sk ? 'skill' : 'attack', { tl, tl2, dir: tgt || tl[0] }) : null, name = sk && !CASTER.has(t) ? SK2[t] : T.sk[sk ? 1 : 0];
    ft(u.x, u.y - (u.h || 240) - 46, name, sk ? '#f0d8ff' : '#d9b8ff', sk ? 36 : 30, 1.2);
    if (!A) { S5.clip = 'attack'; S5.t0 = nowS(); } u.pose = 'atk'; const t0 = performance.now(); await wait(((A ? A.ev[0] : 14) - 1) / 24 * 1000); if (B() !== b || !u.alive) { u.pose = null; return; }
    if (sk && !CASTER.has(t)) {   // R739：阴卒「破阵连刺」三刺 / 阴骑「踏阵冲锋」打后排 / 校尉「军旗号令」友军攻 ×1.5（各自下 2 次出手）——按技能动作事件帧结算
      const ev = A ? A.ev : [14]; if (t === 'zu') { for (let i = 0; i < ev.length; i++) { if (i) await wait(Math.max(0, (ev[i] - 1) / 24 * 1000 - (performance.now() - t0))); if (B() !== b || !u.alive) break; hurt(u, tgt, .5 * T.m * k); } }
      else if (t === 'qi') { hurt(u, tgt, 1.5 * T.m * k); S.shake = 8; ft(tgt.x, tgt.y - tgt.h - 40, '后排', '#d9b8ff', 30); }
      else if (t === 'xw') for (const x of tl) if (x !== u && x.alive) { x._r739buff = 2; ft(x.x, x.y - (x.h || 240) - 20, '攻×1.5', '#ffd86a', 28); }
      log('sol', { t, k, act: name, sk: 1 }); }
    else if (!sk) { const H = tgt; if (H && H.alive) { if (!A) pfx(t === 'xw' ? 'fx3_slash_gold' : t === 'qi' ? 'fx3_slash_violet' : 'fx3_claw_red', { x: H.x, y: H.y - H.h * .5, scale: .6, rot: -.25 });
        if (t === 'qi') ft(H.x, H.y - H.h - 40, '后排', '#d9b8ff', 30); hurt(u, H, T.m * k); } log('sol', { t, k, act: name, tgt: H && H.name }); }
    else if (t === 'pan') { for (const H of hs) { if (!A) pfx('fx3_burst_violet', { x: H.x, y: H.y - H.h * .5, scale: .7, alpha: 1.1 }); hurt(u, H, .35 * k); if (H.alive) { H._r695mark = CFG.MARK; ft(H.x, H.y - H.h - 70, '勾名', '#e6b8ff', 34); } } S.shake = 6; log('sol', { t, k, act: name, n: hs.length }); }
    else if (t === 'wu') { const sols = solAlive(P).filter(x => x !== u); let hv = 0;
      if (e.hp < e.maxhp && M) { const v = Math.round(e.maxhp * CFG.WZ_HEAL * (P.fu ? 2 : 1)); e.hp = Math.min(e.maxhp, e.hp + v); M.bhp = e.hp; hv = v; ft(e.x, e.y - 300, '+' + v, '#9dffb0', 40); if (!A) pfx('fx3_burst_green', { x: e.x, y: e.y - 200, scale: 1, alpha: 1.2 }); }
      else { P.wz = 1; ft(e.x, e.y - 320, '巫祝护持', '#c9ffb0', 40); if (!A) pfx('fx3_orb_gold', { x: e.x, y: e.y - 200, scale: .8, alpha: 1 }); }
      for (const x of sols) { if (x.hp >= x.maxhp) continue; const v = Math.round(x.maxhp * CFG.WZ_SOL); x.hp = Math.min(x.maxhp, x.hp + v); ft(x.x, x.y - (x.h || 240) - 20, '+' + v, '#9dffb0', 30); }
      log('sol', { t, act: name, heal: hv, buff: hv ? null : 'wz', sol: sols.length }); }
    else if (t === 'suo') { const H = tgt, imm = H.bx && H.bx.ctrlImm && H.bx.ctrlImm.n > 0; if (!A) pfx('fx3_orb_violet', { x: H.x, y: H.y - H.h * .5, scale: .7, alpha: 1.2 }); hurt(u, H, .4 * k);
      if (!imm && H.alive) { H.gauge = Math.min(H.gauge || 0, CFG.LOCK_GAUGE); ft(H.x, H.y - H.h - 40, '锁魂', '#c9a6ff', 36); } else if (imm) ft(H.x, H.y - H.h - 40, '免', '#dff8ff', 36); log('sol', { t, k, act: name, tgt: H.name, ctrl: !imm }); }
    await wait(Math.max(0, (A ? A.sec * 1000 : 10 / 24 * 1000 + 200 + 14 / 24 * 1000) - (performance.now() - t0))); u.pose = null; }

  // ---------- 首领三招 + 灵潮崩 ----------
  function clipN(k) { try { const c = R651.ix().forms[0].anim.clips[k]; return c ? { n: c.n, hit: c.hit || Math.round(c.n * .6) } : null; } catch (e) { return null; } }
  // R690：P1 新本体动作（召阴兵 / 圣旨谕令 / 御赐兵符 / 满员警告）——按新动作的事件帧结算、播完即收手（从起播算绝对时刻，中间的特效等待不再往后加）
  const R690K = { skill2: 'summon', skill: 'edict', attack: 'tally', warn: 'warn', skill3: 'tide' };   // v4：灵潮崩换 06_灵潮爆发
  function newClip(e, k) { try { return R690K[k] && window.R690 && R690.on(e) ? R690.play(e, R690K[k]) : null; } catch (er) { return null; } }
  async function bodyClip(e, k, label, col) { const A = newClip(e, k);
    if (A) { const t0 = performance.now(); e.pose = 'cast'; if (label) ft(e.x + 40, e.y - 345, label, col || '#d9b8ff', 54, 1.3);
      try { if (typeof playSnd === 'function') playSnd('sfx_ult', .55); } catch (er) {}
      const hitMs = (A.ev - 1) / 24 * 1000, endMs = A.n / 24 * 1000; await wait(hitMs);
      return async () => { await wait(Math.max(0, endMs - (performance.now() - t0))); e.pose = null; }; }
    const c = clipN(k); try { if (c && window.R651) { R651.play(e, k); e.pose = 'cast'; } } catch (er) {} ft(e.x + 40, e.y - 345, label, col || '#d9b8ff', 54, 1.3);
    try { if (typeof playSnd === 'function') playSnd('sfx_ult', .55); } catch (er) {}
    const hitMs = c ? (c.hit - 1) / 24 * 1000 : 600, endMs = c ? c.n / 24 * 1000 : 1000; await wait(hitMs); return async () => { await wait(Math.max(0, endMs - hitMs)); e.pose = null; await wait(120); }; }

  async function doZhao(b, P, e) { shout('zhao'); const done = await bodyClip(e, 'skill2', '召阴兵'); if (B() !== b) return; const t = pickType(), u = spawn(b, P, t); log('zhao', { type: t, n: solAlive(P).length, red: +reduction(P).toFixed(2) }); await done(); return u; }
  function zhiTarget(b) { const hs = aliveH(b).filter(h => !(h._r689seal > 0)); if (!hs.length) return null; return hs.slice().sort((a, c) => (c.mp || 0) - (a.mp || 0))[Math.random() < .6 ? 0 : Math.floor(Math.random() * hs.length)]; }
  async function doZhi(b, P, e) { const H = zhiTarget(b); if (!H) return; shout('zhi'); const done = await bodyClip(e, 'skill', '圣旨谕令', '#ffe08a'); if (B() !== b) return;
    P.fly = { t0: nowS(), x0: e.x + 40, y0: e.y - 360, H }; await wait(700); if (B() !== b) return;
    H._r689seal = CFG.SEAL_TURNS; H._r689cur = false; ft(H.x, H.y - H.h - 70, '圣旨·禁仙术', '#ffe08a', 38, 1.4); pfx('fx3_burst_gold', { x: H.x, y: H.y - H.h * .6, scale: .8, alpha: 1.2 });
    log('zhi', { tgt: H.name, n: solAlive(P).length }); await done(); }
  // ---------- R692 · 大圣旨「朕言即律」：全队封仙术（各自 2 个回合）；身上有免控（林雪「冰心」等 = bx.ctrlImm）的不受，飘「免」----------
  // 首领「圣旨谕令」本体动作 + 旧版 r651/fx/p1_skill 整屏特效（48 帧，滤色叠加，按三人站位平移，同 r651 画法）；降旨事件帧起播特效，特效命中帧（31）落封印。
  const BIGFX = { n: 48, hit: 31, url: f => 'r651/fx/p1_skill/' + String(f + 1).padStart(3, '0') + '.jpg?v=12', FEET: [[975, 615], [1115, 490], [1180, 640]] };   // 与 r651 同一网址（共用缓存）
  let BIGQ = null;
  function preBig() { for (let f = 0; f < BIGFX.n; f++) img(BIGFX.url(f)); }
  const ctrlImm = H => !!(H && ((H.bx && H.bx.ctrlImm && H.bx.ctrlImm.n > 0) || H.ctrlImm > 0));
  function startBig(b) { const hs = aliveH(b); let dx = 0, dy = 0;
    if (hs.length === 3) { const H2 = hs.map(h => [h.x, h.y]).sort((a, c) => a[0] - c[0]); for (let i = 0; i < 3; i++) { dx += (H2[i][0] - BIGFX.FEET[i][0]) / 3; dy += (H2[i][1] - BIGFX.FEET[i][1]) / 3; } }
    BIGQ = { t0: nowS(), dx, dy, b }; }
  async function doDzhi(b, P, e) { const open = !P.bigOnce; P.bigOnce = true; preBig(); shout('dzhi'); const done = await bodyClip(e, 'skill', '朕言即律', '#ffe08a'); if (B() !== b) return;
    startBig(b); await wait((BIGFX.hit - 1) / 24 * 1000); if (B() !== b) return;
    const sealed = [], res = [];
    for (const H of aliveH(b)) { if (ctrlImm(H)) { res.push(H.name); ft(H.x, H.y - H.h - 70, '免', '#dff8ff', 40, 1.2); try { particleBurst(H.x, H.y - H.h * .6, 22, ['#dff8ff', '#fff', '#9fd3ff'], 260, .6, 6); } catch (er) {} continue; }
      H._r689seal = CFG.SEAL_TURNS; H._r689cur = false; sealed.push(H.name); ft(H.x, H.y - H.h - 70, '圣旨·禁仙术', '#ffe08a', 38, 1.4); pfx('fx3_burst_gold', { x: H.x, y: H.y - H.h * .6, scale: .8, alpha: 1.2 }); }
    S.shake = 10; P.bigAt = P.acts; log('dzhi', { open, sealed, resist: res, n: solAlive(P).length });
    await done(); const left = BIGFX.n / 24 - (nowS() - (BIGQ ? BIGQ.t0 : 0)); if (left > 0 && BIGQ) await wait(left * 1000); }
  if (typeof drawFx === 'function') drawFx = (o => function (layer) { const r = o.apply(this, arguments);
    try { const q = BIGQ; if ((layer || 0) === 1 && q) { const b = B(); if (!b || b !== q.b) BIGQ = null; else { const f = Math.floor((nowS() - q.t0) * 24 + 1e-6);
        if (f >= BIGFX.n) BIGQ = null; else if (f >= 0) { const im = img(BIGFX.url(f)) || q.lim; if (im) { q.lim = im; const k = W / 1280; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, q.dx * k, q.dy * k, W, H); ctx.restore(); } } } } } catch (e) {}
    return r; })(drawFx);
  // R695：阴兵由 r695 画（旧 drawUnit 分支不走）→ 兵符金焰、勾名改在 drawFx(1) 画
  if (typeof drawFx === 'function') drawFx = (o => function (layer) { const r = o.apply(this, arguments);
    try { const b = B(), P = b && b._r689; if ((layer || 0) === 1 && P && p1(b)) { const now = nowS(), au = img(AURA);
        if (au && P.fu) for (const u of solAlive(P)) { if (!u._r695) continue; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .45 + .15 * Math.sin(now * 7 + u._r689.slot); const ah = u.h * 1.2, aw = ah * .75; ctx.drawImage(au, u.x - aw / 2, u.y - ah + 14 + Math.sin(now * 5) * 3, aw, ah); ctx.restore(); }
        for (const H of heroes(b)) { if (!H.alive || !(H._r695mark > 0)) continue; ctx.save(); ctx.font = `${window.R711 && !window.R711_OFF ? 21 : 26}px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.textAlign = 'center'; textOutline('名×' + H._r695mark, H.x - 54, H.y - (H.h || 220) - 18 + Math.sin(now * 3) * 3, '#e6b8ff', '#24062e', 4); ctx.restore(); } } } catch (e) {}
    return r; })(drawFx);
  async function doFu(b, P, e) { shout('fu'); const done = await bodyClip(e, 'attack', '御赐兵符', '#ffd86a'); if (B() !== b) return;
    P.fu = { n: CFG.FU_ACTS }; for (const u of solAlive(P)) { applyFu(u, true); pfx('fx3_burst_gold', { x: u.x, y: u.y - u.h * .5, scale: 1, alpha: 1.3 }); ft(u.x, u.y - u.h - 50, '攻×2 速+50%', '#ffd86a', 28); }
    S.shake = 8; log('fu', { n: solAlive(P).length }); await done(); }
  // R695：灵潮崩 = Codex「强制爆发」96 帧（浪墙压顶 → 第 60 帧三道光柱落在我方 → 回潮）；首领「灵潮爆发」本体动作晚 28 帧起播，让它的下镇帧（32）正好对上第 60 帧
  async function doBurst(b, P, e) { const M = M6(b), A6 = R6() && P.hex; shout('burst', 2.6);
    // R722（12-12）：灵潮崩改放 Codex R722「灵潮崩散」A 段（殷无赦 A5 怒举玉玺 + 潮水从天而降砸全场，每人被砸中那一刻扣 80%、最少留 1 血）；素材没加载 / R722T_OFF 时照旧走六芒星强制爆发
    { const T = window.R722T; if (T && !T.OFF() && T.ready && T.ready()) { const hp = [];
        if (A6) { try { R695.hex.calm(P.hex); } catch (er) {} }
        const pr = T.crash({ pow: CFG.BURST / .9, boost: .2, body: true, onHit: u => { if (B() !== b || !u.alive) return; const h0 = u.hp, d = Math.round(u.maxhp * CFG.BURST); u.hp = Math.max(1, u.hp - d); u.hurt = 1; hp.push([u.name, h0, u.hp, u.maxhp]); try { floatText(u.x, u.y - u.h * .7, String(h0 - u.hp), '#ff6a5a', 56); } catch (er) {} } });
        if (pr) { if (M) { M.tide = 0; M.flashT = nowS(); } try { const R = window.R666; if (R && R.LOG) R.LOG.push(['crash', 'burst689', CFG.BURST]); } catch (er) {}
          await wait(50 / 24 * 1000); log('burst', { hp, sol: solAlive(P).length, r722: 1 }); return; } } }
    if (A6) { R695.hex.burst(P.hex); log('hexBurst'); await wait((R695.hex.hit() - 32) / 24 * 1000); if (B() !== b) return; }
    const pr = bodyClip(e, 'skill3', '灵潮 · 崩', '#ffe08a'); if (A6) { try { if (e._r690) e._r690.td = null; } catch (er) {} }   // 不叠 R690 的灵潮落地层（换 Codex 爆发）
    const done = await pr; if (B() !== b) return;
    S.shake = 22; try { S.flash = A6 ? .25 : .6; S.flashColor = '#ffd080'; } catch (er) {}
    if (!A6) pfx('fx3_sun_gold', { x: W * .72, y: H * .55, scale: 1.4, alpha: 1.2, layer: 2 });
    const hp = []; for (const u of aliveH(b)) { const h0 = u.hp, d = Math.round(u.maxhp * CFG.BURST); u.hp = Math.max(1, u.hp - d); u.hurt = 1; hp.push([u.name, h0, u.hp, u.maxhp]);
      if (!A6) pfx('fx3_burst_gold', { x: u.x, y: u.y - u.h * .5, scale: 1.3, alpha: 1.4 }); try { floatText(u.x, u.y - u.h * .7, String(h0 - u.hp), '#ff6a5a', 56); } catch (er) {} }
    if (M) { M.tide = 0; M.flashT = nowS(); }
    log('burst', { hp, sol: solAlive(P).length }); await done(); }

  function legal(b, P, a) { const n = solAlive(P).length;
    if (a === 'zhao') return n < CFG.MAX;
    if (a === 'zhi') return P.last !== 'zhi' && P.last !== 'dzhi' && !!zhiTarget(b);
    if (a === 'dzhi') return P.last !== 'zhi' && P.last !== 'dzhi' && P.acts - P.bigAt >= CFG.DZ_EVERY && !!zhiTarget(b);
    if (a === 'fu') return n >= 2 && !P.fu; return false; }
  function pickAct(b, P, list) { const L = list.filter(a => (CFG.W[a] || 0) > 0 && legal(b, P, a)); if (!L.length) return null; const tot = L.reduce((s, a) => s + CFG.W[a], 0); let r = Math.random() * tot; for (const a of L) { r -= CFG.W[a]; if (r <= 0) return a; } return L[L.length - 1]; }
  const RUN = { zhao: doZhao, zhi: doZhi, fu: doFu, dzhi: doDzhi };
  async function bossAct(e, b) { const P = st(b); if (!P) return null; P.acts++;
    await vIdle(8000); if (B() !== b) return null;   // 上一句（r666 灵潮 / 打断 / 开场台词等，开场可能连着两句）念完再出招喊话
    // 兵符 / 巫祝护持：按首领出手计
    if (P.fu && --P.fu.n <= 0) { P.fu = null; for (const u of P.sol) applyFu(u, false); log('fuEnd'); }
    if (P.wz > 0) P.wz--;   // 巫祝护持只管到首领下一次出手
    if ((CFG.OPEN_DZ && !P.openDz) || P.dzNext) { const why = P.openDz ? 'early' : 'open'; P.openDz = 1; P.dzNext = 0; if (zhiTarget(b)) { log('dzForce', { why }); await doDzhi(b, P, e); P.last = 'dzhi'; return 'dzhi'; } }   // R722：开场 / 太早打断后的全团禁仙术
    const n = solAlive(P).length; let a = null;
    if (n >= CFG.MAX) {
      if (P.warned) { P.warned = false; await doBurst(b, P, e); P.last = 'burst'; return 'burst'; }
      P.warned = true; shout('warn', 3.2); log('warn', { n }); if (R6() && P.hex) R695.hex.charge(P.hex);   // R695：第六角蓄满
      { const A = newClip(e, 'warn'); if (A) { const t0 = performance.now(); await wait((A.ev - 1) / 24 * 1000); ft(e.x + 40, e.y - 400, '满朝文武', '#ffe08a', 58, 1.6); await wait(Math.max(0, A.n / 24 * 1000 - (performance.now() - t0))); }
        else { ft(e.x + 40, e.y - 400, '满朝文武', '#ffe08a', 58, 1.6); await wait(900); } } await vIdle(4500); if (B() !== b) return 'warn'; a = pickAct(b, P, ['zhi', 'fu']);
      if (!a) { log('warnOnly'); await wait(600); P.last = 'warn'; return 'warn'; }
    } else { P.warned = false; a = pickAct(b, P, ['zhao', 'zhi', 'fu', 'dzhi']); }   // R692：大圣旨随机（见 legal）
    if (!a) return null; await RUN[a](b, P, e); P.last = a; return a; }

  // 包装首领自己的 ai（r684 主轨经 enemyAct → e.ai、副轨直接调 e.ai，两路都经过这里）
  function wrapAi(e) { if (!e || !e.ai || e.ai.__r689) return; const inner = e.ai;
    const w = async function (en, bb) { const b = bb || B();
      if (b && p1(b) && b._r666.e === en) { let a = null; try { if (window.R651 && R651.force) R651.force.length = 0; preload(); a = await bossAct(en, b); } catch (er) { console.warn('R689 boss', er); }
        try { if (en._r684) en._r684.cur = { kind: 'sk', k: 'r689_' + (a || 'none'), name: a || '', big: a === 'burst' }; } catch (er) {}
        if (a) return true; }
      return inner.apply(this, arguments); };
    w.__r689 = 1; if (inner.__r684) { w.__r684 = inner.__r684; w.__o = inner.__o; } e.ai = w; }

  // 灵潮崩不可打断：首领被打断硬直的那一手也照放（硬直留到下一手）
  enemyAct = (o => async function (e) { const b = B(), P = b && b._r689, M = M6(b);
    if (P && M && p1(b) && M.e === e && P.warned && M.stagger && !M.rage && solAlive(P).length >= CFG.MAX) { try { await bossAct(e, b); } catch (er) { console.warn('R689 burst', er); } return; }
    return o.apply(this, arguments); })(enemyAct);

  // ---------- 首领减伤 ----------
  applyDamage = (o => function (t, d) { try { const b = B(), P = b && b._r689;
      if (P && t && t === P.e && t.alive && p1(b) && typeof d === 'number') { const r = reduction(P); if (r > 0) { arguments[1] = Math.max(1, Math.round(d * (1 - r))); const k = Math.round(r * 100); if (P._lastRed !== k) { P._lastRed = k; log('red', { pct: k, n: solAlive(P).length, xw: solAlive(P).filter(u => u._r689.t === 'xw').length }); } } } } catch (e) {}
    return o.apply(this, arguments); })(applyDamage);

  // ---------- 圣旨：禁仙术 ----------
  const blocked = u => !!(u && u.side === 'hero' && u._r689cur && p1(B()));
  const NOT_SPELL = new Set(['atk', 'def', 'item', 'flee', 'ult', 'r666_hm', 'none']);
  function isSpell(k) { if (NOT_SPELL.has(k)) return false; try { const L = typeof heroSkills === 'function' ? heroSkills() : []; return L.some(s => s.k === k); } catch (e) { return false; } }
  function sealToast(u) { try { toast('圣旨在身：' + (u.name || '') + ' 本回合不得施展仙术（普攻 / 防御 / 道具照常）', 2200); } catch (e) {} }
  doHeroAction = (o => async function (k) { const b = B(), u = b && b.P;
    if (u && blocked(u) && isSpell(k)) { sealToast(u); log('blockAct', { hero: u.name, k }); b.state = 'menu'; b.menu = { sel: null, sub: null }; return; }
    return o.apply(this, arguments); })(doHeroAction);
  const skillRect = () => { try { return window.BM2 && BM2.layout().find(r => r.k === 'skill'); } catch (e) { return null; } };
  const ringOn = () => { try { return !!(window.R86_RING && R86_RING.on && R86_RING.on()); } catch (e) { return false; } };
  function spellList(L) { try { const K = new Set((typeof heroSkills === 'function' ? heroSkills() : []).map(s => s.k)); return !!(L && L.length && L.every(s => K.has(s.k)) && L.some(s => !NOT_SPELL.has(s.k))); } catch (e) { return false; } }
  // 点「仙术」：各套菜单（R86 圆盘 / BM2 令牌 / 原十字）坐标换算不同 → 不比坐标，放行后看打开的是不是仙术列表，是就关掉
  if (typeof handleMenuTap === 'function') handleMenuTap = (o => function (tap) { const b = B(), s0 = b && b.menu && b.menu.sub; const r = o.apply(this, arguments);
    try { if (b && b.menu && b.menu.sub && b.menu.sub !== s0 && !s0 && blocked(b.P) && spellList(b.menu.sub)) { b.menu.sub = null; sealToast(b.P); log('blockTap', { hero: b.P.name }); } } catch (e) {}
    return r; })(handleMenuTap);
  // 令牌状态（R86 圆盘按 BM2.state 画灰章）：仙术变不可用
  if (window.BM2 && typeof BM2.state === 'function') BM2.state = (o => function (it) { const r = o.apply(this, arguments); try { if (it && it.k === 'skill' && blocked(B() && B().P)) return Object.assign({}, r, { on: false, glow: false, note: '圣旨禁 · 不得施展仙术' }); } catch (e) {} return r; })(BM2.state);
  function stamp(x, y, sc) { ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(150,20,14,.92)'; ctx.fillRect(-54, -17, 108, 34); ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.strokeRect(-54, -17, 108, 34);
    ctx.font = `26px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('圣旨禁', 0, 1, '#fff2c0', '#3a0800', 4); ctx.restore(); }
  if (typeof drawBattleMenu === 'function') drawBattleMenu = (o => function () { const r0 = o.apply(this, arguments);
    try { const b = B(); if (b && b.menu && !b.menu.sub && blocked(b.P)) { const p = ringOn() && R86_RING.pos('skill'), r = !p && skillRect();
        if (p) { const rr = (R86_RING.r || 37) + 4; ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(10,8,6,.35)'; ctx.fill(); ctx.restore();
          drawScroll(p.x, p.y - rr - 14, 110, .95); stamp(p.x, p.y + 6, .8); }
        if (r) { ctx.save();
          ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = 'rgba(10,8,6,.5)'; ctx.fillRect(r.x, r.y, r.w, r.h);
          const sc = img(SCROLL); if (sc) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .85; ctx.drawImage(sc, SC_CROP[0], SC_CROP[1], SC_CROP[2], SC_CROP[3], r.x + r.w - 150, r.y + r.h / 2 - 26, 130, 52); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
          ctx.restore(); stamp(r.x + r.w - 86, r.y + r.h / 2, 1); } } } catch (e) {}
    return r0; })(drawBattleMenu);

  // ---------- 每帧：认首领、包 ai、离开 P1 收兵、我方回合开始扣圣旨回合 ----------
  // R695：P1 首领挪到六芒星阵心（进 P1 平滑过去，离开 P1 平滑回原位）
  function glide(b, P) { const e = P.e; if (!e) return; const on = p1(b) && !!R6(); if (on && !e._r695home) e._r695home = [e.x, e.y]; if (!e._r695home) return;
    const tg = on ? ((window.R695 && R695.hex.bossFoot && R695.hex.bossFoot()) || CFG.BOSS_P1) : e._r695home, t = nowS(), dt = Math.min(.1, t - (P._gt || t)); P._gt = t; const k = (P._gi ? Math.min(1, dt * 5) : 1); P._gi = 1;
    e.x += (tg[0] - e.x) * k; e.y += (tg[1] - e.y) * k; if (Math.abs(tg[0] - e.x) < .5 && Math.abs(tg[1] - e.y) < .5) { e.x = tg[0]; e.y = tg[1]; if (!on) delete e._r695home; } }
  // R695：选目标时阴兵热区放大，与首领重叠先选阴兵（确认 / 返回按钮照旧）
  const GC = [488, 146, .8, 350, 564], XF = r => ({ x: GC[0] + (r.x - GC[3]) * GC[2], y: GC[1] + (r.y - GC[4]) * GC[2], w: r.w * GC[2], h: r.h * GC[2] }), BTN = [XF({ x: 376, y: 584, w: 96, h: 40 }), XF({ x: 677, y: 582, w: 215, h: 47 })], INR = (p, r) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;
  function tapSol(b) { const P = b._r689, t = typeof input !== 'undefined' && input.tapped; if (!t || !P || !p1(b) || !window.R695 || b.state !== 'pick') return false;
    const R86on = !!(window.R86 && R86.READY && R86.READY()); if (R86on && BTN.some(r => INR(t, r))) return false;
    const u = R695.hitSol(t, P.sol); if (!u) return false; input.tapped = null; if (performance.now() - (b.pickT0 || 0) < 150) return true; log('tapSol', { t: u._r689.t });
    if (R86on && b.pickSel !== u) { try { playSnd('ui_click'); } catch (e) {} b.pickSel = u; return true; }
    try { playSnd('ui_confirm'); } catch (e) {} b.__picked = u; const k = b.pickK; b.state = 'act'; doHeroAction(k); return true; }
  updateBattle = (o => function (dt) { const b = B(), act0 = b && b.active; try { if (b && tapSol(b)) return; } catch (er) { console.warn('R689 tap', er); } const r = o.apply(this, arguments);
    try { if (!b || battle !== b || b.state === 'end') return r; const M = M6(b); if (!M || !M.e) return r; const P = st(b); if (!P) return r;
      glide(b, P);
      if (!p1(b)) { if (P.sol.some(u => u.alive)) dismiss(b, P, 'leaveP1'); if (P.hex) { P.hex.on = false; if (P.hex.a < .01 && P.hex.bu == null && window.R695) R695.hex.set(null); } return r; }
      wrapAi(M.e); if (!P._pre) { P._pre = 1; preBig(); }
      if (P.hex && R6()) { P.hex.on = true; R695.hex.set(P.hex); if (!P._pre6) { P._pre6 = 1; R695.hex.pre(); for (const k in TYPES) R695.pre('n', TYPES[k].ct, ['rise', 'idle']); } if (!P.warned && P.hex.hold) R695.hex.calm(P.hex); }
      if (b.state === 'menu' && b.active && b.active !== act0 && b.active.side === 'hero') { const u = b.active; if (u._r689seal > 0) { u._r689cur = true; u._r689seal--; log('sealTurn', { hero: u.name, left: u._r689seal }); } else u._r689cur = false; }
      for (const u of P.sol) if (!u.alive && !u._r689.gone) { u._r689.gone = 1; removeLater(b, P, u, 1600); if (P.hex && window.R695) R695.hex.unlight(P.hex, u._r689.slot); log('solDie', { t: u._r689.t, n: solAlive(P).length, slot: u._r689.slot }); }
    } catch (er) { console.warn('R689 tick', er); }
    return r; })(updateBattle);

  // ---------- 画：阴兵（含借图滤镜 / 兵符金焰）----------
  drawUnit = (o => function (u) { const S5 = u && u._r689; if (!S5 || u._r695 || !EJ || !EJ[S5.art]) return o.apply(this, arguments);
    const m = EJ[S5.art], now = nowS(), cell = m._cell;
    if (!u.alive && S5.clip !== 'death') { S5.clip = 'death'; S5.t0 = now; } else if (u.alive && u.hurt > .6 && S5.clip === 'idle') { S5.clip = 'hit'; S5.t0 = now; }
    let c = m[S5.clip] || m.idle, f = Math.floor((now - S5.t0) * 24); if (f >= c.n) { if (S5.clip === 'idle') f %= c.n; else if (S5.clip === 'death') f = c.n - 1; else { S5.clip = 'idle'; S5.t0 = now; c = m.idle; f = 0; } }
    const im = eimg(S5.art + '/' + (m[S5.clip] ? S5.clip : 'idle')); if (!im) return o.apply(this, arguments);
    if (u.alive) { const keep = u.key; u.key = '__r627m_none'; try { o.apply(this, arguments); } finally { u.key = keep; } }
    const sc = (u.h || 240) / 250, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0), fade = u.alive ? 1 : Math.max(0, 1 - Math.max(0, now - S5.t0 - .8) * 1.5);
    if (fade <= 0) return;
    const au = S5.fu && u.alive && img(AURA);
    if (au) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 + .2 * Math.sin(now * 7 + S5.slot); const ah = u.h * 1.25, aw = ah * .75; ctx.drawImage(au, x - aw / 2, y - ah + 10 + Math.sin(now * 5) * 3, aw, ah); ctx.restore(); }
    ctx.save(); ctx.globalAlpha *= fade; const fl = [S5.tint || TYPES[S5.t].tint, u.hurt > .5 ? 'brightness(1.7)' : ''].filter(Boolean).join(' '); if (fl) ctx.filter = fl;
    ctx.drawImage(im, (f % 6) * cell[0], Math.floor(f / 6) * cell[1], cell[0], cell[1], x - cell[2] * sc, y - cell[3] * sc, cell[0] * sc, cell[1] * sc); ctx.restore();
    if (au) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .22 + .1 * Math.sin(now * 9 + S5.slot); const ah = u.h * 1.1, aw = ah * .7; ctx.drawImage(au, x - aw / 2, y - ah + 20, aw, ah); ctx.restore(); }
  })(drawUnit);

  // ---------- 画：首领「护驾」小牌、我方头顶圣旨、圣旨飞行 ----------
  function drawScroll(x, y, w, a) { const sc = img(SCROLL); if (!sc) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); const h = w * SC_CROP[3] / SC_CROP[2]; for (let i = 0; i < 2; i++) ctx.drawImage(sc, SC_CROP[0], SC_CROP[1], SC_CROP[2], SC_CROP[3], x - w / 2, y - h / 2, w, h); ctx.restore(); }
  if (typeof drawBattle === 'function') drawBattle = (o => function () { const r0 = o.apply(this, arguments);
    const c7 = window.R711 && R711.push(); try { const b = B(), P = b && b._r689; if (!P || !p1(b)) return r0; const e = P.e, now = nowS(), red = reduction(P);
      if (red > 0 && e.alive) { const txt = '护驾 -' + Math.round(red * 100) + '%', x = e.x + 20, y = Math.max(140, e.y - (e.h || 380) - 18);
        ctx.save(); ctx.font = `24px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; const w = ctx.measureText(txt).width + 26; ctx.fillStyle = 'rgba(28,12,30,.82)'; ctx.fillRect(x - w / 2, y - 17, w, 34); ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - 17, w, 34);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(txt, x, y + 1, red >= CFG.RED_CAP ? '#ffb08a' : '#ffe08a', '#1a0800', 4); ctx.restore(); }
      for (const H of heroes(b)) { if (!H.alive || !(H._r689seal > 0 || H._r689cur)) continue; if (P.fly && P.fly.H === H && now - P.fly.t0 < .7) continue;
        const y = H.y - (H.h || 220) - 78 + Math.sin(now * 2.4 + H.x) * 4; drawScroll(H.x, y, 140, .85 + .15 * Math.sin(now * 4));
        ctx.save(); ctx.font = `600 16px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.textAlign = 'center'; textOutline('禁仙术 ' + (H._r689seal + (H._r689cur ? 1 : 0)), H.x, y + 34, '#ffe08a', '#1a0800', 4); ctx.restore(); }
      if (P.fly) { const k = (now - P.fly.t0) / .7; if (k >= 1) P.fly = null; else { const H = P.fly.H, ez = k * k * (3 - 2 * k), x = P.fly.x0 + (H.x - P.fly.x0) * ez, y = P.fly.y0 + (H.y - (H.h || 220) - 78 - P.fly.y0) * ez - Math.sin(k * Math.PI) * 80; drawScroll(x, y, 360 - 240 * ez, 1); } }
    } catch (e) {} finally { if (c7) R711.pop(); }
    return r0; })(drawBattle);

  // ---------- 测试 ----------
  function stats() { const c = {}; for (const r of LOG) c[r.a] = (c[r.a] || 0) + 1; let maxSol = 0; for (const r of LOG) if (typeof r.n === 'number' && /zhao|warn|fu|zhi/.test(r.a)) maxSol = Math.max(maxSol, r.n);
    return { counts: c, maxSol, reds: [...new Set(LOG.filter(r => r.a === 'red').map(r => r.pct))].sort((a, b) => a - b), seq: LOG.filter(r => /zhao|zhi|fu|warn|burst/.test(r.a)).map(r => r.a) }; }   // seq 里 dzhi = 大圣旨
  window.R689 = { CFG, TYPES, solAct: (u) => solAct(u, B()), log: LOG, stats, reduction: () => { const b = B(); return b && b._r689 ? reduction(b._r689) : 0; }, spawn: t => { const b = B(), P = b && st(b); return P ? spawn(b, P, t || pickType()) : null; }, p1: () => p1(B()) };
})();
